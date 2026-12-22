"""Kitchen Fight's original celesta, vowel ensemble and tutti sample models.

Render once at production time. No recordings, external presets or random
state shared between zones. The game treats them like the acoustic sources.
"""
from pathlib import Path

import numpy as np
from scipy import signal

from instrument_dsp import mtof, write_wav

SR = 32000
TAU = np.pi * 2


def noise(rng, n, low, high):
    sos = signal.butter(2, (low, high), btype='bandpass', fs=SR, output='sos')
    return signal.sosfilt(sos, rng.normal(size=n))


def celesta(midi, hard, rng):
    """Two velocities of a felt hammer on a steel bar over a wooden resonator."""
    f = mtof(midi)
    t = np.arange(round(SR * 1.15)) / SR
    u = t * (f / 510) ** .23
    bell = np.zeros_like(t)
    # The hammer rebounds before the resonator reaches its maximum.
    for ratio, level, decay, contact in [
        (1, 1, 2.8, .0014), (1.0016, .18, 3.8, .002),
        (2.756, .32 if hard else .17, 7, .0007),
        (5.389, .21 if hard else .065, 15, .0005),
        (8.942, .07 if hard else .018, 29, .00035),
        (13.35, .038 if hard else .009, 48, .0002),
        (.9989, .45, 2.5, .012),
    ]:
        if f * ratio < SR * .44:
            bell += (np.sin(TAU * f * ratio * t) * level *
                     (1 - np.exp(-t / contact)) * np.exp(-decay * u))
    key = noise(rng, len(t), 160, 1850)
    bell += (.28 if hard else .17) * key * np.exp(-t * 93)
    bell += .055 * np.sin(TAU * (183 + f * .035) * t) * np.exp(-t * 45)
    return bell


def choir(midi, rng):
    """A small unison choir. Each throat has its own formants, timing and vibrato."""
    t = np.arange(round(SR * 2.35)) / SR
    f = mtof(midi)
    chorale = np.zeros_like(t)
    register = np.clip((midi - 49) / 29, 0, 1)
    for detune in (-10, 4, -5, 12, 0, -2, 1):
        skew = rng.uniform(.955, 1.045) * (1 + .21 * register)
        amplitude = rng.uniform(.8, 1)
        speed = rng.uniform(4.65, 5.9)
        wait = rng.uniform(.003, .051)
        # Tighter soprano entrances keep their shorter wavelengths together in mono.
        age = np.maximum(0, t - wait * (1 - .5 * np.clip((midi - 66) / 9, 0, 1)))
        vibrato = np.sin(TAU * speed * age + .38 * np.sin(TAU * 1.8 * age) + rng.uniform(0, TAU))
        cents = detune + rng.uniform(12, 20) * vibrato * (1 - np.exp(-age * 6)) - 36 * np.exp(-age * 28)
        phi = np.cumsum(TAU * f / SR * np.exp2(cents / 1200)) + rng.uniform(0, TAU)
        voice = np.zeros_like(t)
        for h in range(1, int(6100 / f) + 1):
            # Approximate an open Italian A, allowing the lowest formant
            # to rise to meet the soprano's fundamental.
            hz = f * h / skew
            vowel = .17 + sum(a / (1 + ((hz - c) / width) ** 2) for c, width, a in (
                (max(742, f / skew), 101, 2.9), (1140, 132, 2.7), (2590, 195, 1.3),
                (3160, 201, 1.2), (3540, 234, .43)))
            voice += vowel / h ** 1.12 * np.sin(h * phi)
        breath = noise(rng, len(t), 700, 5000) * (.009 + .085 * np.exp(-age * 26))
        swell = (1 - np.exp(-age * rng.uniform(15, 23))) ** 2 * (1 + vibrato * .045)
        chorale += amplitude * (voice + breath) * swell
    return chorale


def tutti(midi, rng):
    """An octave fanfare stab with two bows, four brass attacks and a small drum."""
    f = mtof(midi)
    t = np.arange(round(1.05 * SR)) / SR
    out = np.zeros_like(t)
    for octaves, cents, brightness, length, delay in [
        (-1, -6, 780, .16, .006), (0, 2, 1670, .13, 0), (0, -7, 1470, .16, .011),
        (1, 3, 2020, .21, .018), (0, 8, 3340, .35, .014), (1, -5, 2830, .29, .032),
    ]:
        age = np.maximum(t - delay, 0)
        pitch = f * 2 ** (octaves + cents / 1200)
        phase = np.cumsum(TAU * pitch / SR * (1 - .037 * np.exp(-age * 94)))
        tone = np.zeros_like(t)
        for h in range(1, min(32, int(12500 / pitch)) + 1):
            peak = np.exp(-.5 * ((pitch * h - brightness) / 870) ** 2)
            tone += np.sin(h * phase) * (.32 + peak) / h ** .81 * np.exp(-age * h * .87)
        out += tone * (1 - np.exp(-age * 160)) * np.exp(-age / length)
    out += .27 * noise(rng, len(t), 2800, 12900) * (1 - np.exp(-t * 770)) * np.exp(-t * 10)
    out += 1.3 * np.sin(TAU * (f / 4 * t + .74 * (1 - np.exp(-t * 54)))) * np.exp(-t * 16)
    # One short, diffuse room to glue the individual attacks together.
    ir = rng.normal(size=round(.51 * SR)) * np.exp(-t[:round(.51 * SR)] * 10)
    ir[:750] = 0
    return out + .37 * signal.fftconvolve(out, ir / np.linalg.norm(ir))[:len(t)]


def source(cache: str, instrument: str, midi: int, layer: int) -> str:
    name = f'{instrument}-{midi}-{layer}.wav'
    path = Path(cache, 'celeste', name)
    path.parent.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(midi * 37 + layer)
    if instrument == 'choir':
        x = choir(midi, rng)
    elif instrument == 'celesta':
        x = celesta(midi, layer, rng)
    else:
        assert instrument == 'orchhit'
        x = tutti(midi, rng)
    write_wav(str(path), x * (.88 / np.max(np.abs(x))), SR, bits=32)
    return name
