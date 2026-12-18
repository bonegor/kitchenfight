"""An original double-course mandolin for the music bank and three reward cues.

A pluck excites two steel strings at slightly different times. Their partials
bend upward with string stiffness, then relax from the pick's initial pull.
Two coupled modes per partial give a quick initial decay followed by a quieter
ring. The bridge drives a shared set of air, top and bowl resonances. There is
no source audio. The note, dynamic and stroke direction determine every take.
"""
from __future__ import annotations

import math
import os
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
# Densest near the change of course, then two or three frets per sampled root.
ROOTS = (55, 58, 61, 62, 65, 68, 69, 72, 75, 76, 79, 82, 85, 88, 91, 93)


def name(note: int, loud: bool, up: bool) -> str:
    return f"mandolino-{note:02d}-{'f' if loud else 'p'}-{'up' if up else 'down'}.wav"


def body(bridge: np.ndarray) -> np.ndarray:
    """Direct sound plus the shared resonances of a small carved body."""
    sound = bridge * 0.63
    for hz, q, weight in (
        (254, 8, 0.51), (409, 10, 0.65), (534, 13, 0.76), (711, 9, 0.37),
        (962, 14, 0.45), (1170, 10, 0.36), (1560, 8, 0.57), (1977, 9, 0.56),
        (2490, 8, 0.74), (3190, 6, 0.57), (4080, 9, 0.53), (5410, 6, 0.32),
    ):
        b, a = signal.iirpeak(hz, q, fs=SR)
        sound += weight * signal.lfilter(b, a, bridge)
    band = signal.butter(2, [153, 11700], 'bandpass', fs=SR, output='sos')
    return signal.sosfilt(band, sound)


def pluck(note: int, loud: bool, up: bool) -> np.ndarray:
    rng = np.random.default_rng(20261218 + 4 * note + 2 * loud + up)
    f = 440 * 2 ** ((note - 69) / 12)
    course = max(i for i, root in enumerate((55, 62, 69, 76)) if root <= note)
    fret = note - (55 + 7 * course)
    # As a fret shortens the string, the same pick position is further along it.
    distance = min(0.23, (0.117 if up else 0.095) * (1 + 0.038 * fret)) + rng.uniform(-0.006, 0.006)
    stiffness = (0.000041, 0.000028, 0.000021, 0.000015)[course] * 2 ** (fret / 14)
    width = rng.uniform(0.36, 0.93) * (440 / f) ** 0.4  # cents each side of the nominal pitch
    span = 2.0
    bridge = np.zeros(round(span * SR))
    for j in range(2):
        second = bool(j)
        direction = 1 if up == second else -1
        fundamental = f * 2 ** (direction * width / 1200)
        # Clear the second string a few ms later. A stroke towards the floor
        # catches slightly more of the paired string than an upstroke does.
        gap = (0.0037 if up else 0.0026) * (1.0 if loud else 1.18)
        delay = (round(gap * f) + rng.uniform(-0.15, 0.15)) / f if second else 0
        start = round((0.006 + delay) * SR)
        pick = distance + (0.009 if second else 0)
        slash = (0.63 if up else 0.77) if second else 1
        # Pick contact: a scraping edge that grows brighter as the pick slips
        # and a shorter knock conducted through the bridge.
        t = np.arange(round(0.028 * SR)) / SR
        rough = rng.standard_normal(t.size)
        scrape = signal.sosfilt(signal.butter(2, (1120, 9200), 'bandpass', fs=SR, output='sos'), rough)
        env = (1 - np.exp(-t / 0.00048)) * np.exp(-t / 0.0029)
        k = start - round(0.0011 * SR)
        bridge[k:k + t.size] += slash * (0.35 if loud else 0.22) * env * scrape
        bridge[start:start + t.size] += slash * 0.21 * np.sin(2 * np.pi * 705 * t) * np.exp(-t / 0.0028)
        clock = np.arange(bridge.size - start) / SR
        rise = 0.00044 if loud else 0.00087
        attack = 1 - np.exp(-clock / rise)
        bend = (5.4 if loud else 2.6) * (1 - np.exp(-clock / 0.026)) * 0.026 * math.log(2) / 1200
        # The force on the bridge has a sin(n*pi*x)/n spectrum. Shorter pick
        # contact at forte lets through more of the upper harmonics.
        for n in range(1, min(55, math.floor(14500 / f)) + 1):
            hz = fundamental * n * math.sqrt(1 + stiffness * (n * n - 1))
            amp = slash * math.sin(n * math.pi * pick) / (n * math.sin(math.pi * pick))
            amp *= rng.uniform(0.93, 1.07) / math.sqrt(1 + (hz / (9050 if loud else 5410)) ** 4)
            # Radiation becomes more efficient above the first body modes.
            amp *= 1 + (2.95 if loud else 1.72) / (1 + (3600 / hz) ** 3)
            tau = 1.08 * (350 / f) ** 0.26 / (1 + 0.137 * (n - 1) + (hz / 3460) ** 1.95)
            # Unequal damping in two planes. The quieter mode is less lossy.
            count = min(bridge.size - start, round((tau * 11 + 0.02) * SR))
            t = clock[:count]
            phase = 2 * np.pi * hz * (t + bend[:count]) + rng.uniform(-0.09, 0.09)
            a = (0.64 * np.exp(-t / (tau * 0.68))) * np.sin(phase)
            a += 0.36 * np.exp(-t / (tau * 1.44)) * np.sin(phase + 2 * np.pi * hz * 0.00031 * t + 0.3)
            bridge[start:start + count] += amp * attack[:count] * a
    x = body(bridge)
    edge = round(0.055 * SR)
    x[-edge:] *= np.cos(np.linspace(0, math.pi / 2, edge)) ** 2
    return (x * (0.85 / np.max(np.abs(x)))).astype(np.float32)


def write(target: str | Path, note: int, loud: bool, up: bool) -> None:
    target = Path(target)
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_suffix('.tmp.wav')
    wavfile.write(tmp, SR, pluck(note, loud, up))
    os.replace(tmp, target)


def source(cache: str, rel: str) -> str:
    """Resolve a generated note named by the sound effects build."""
    path = Path(cache) / 'mandolin' / rel
    _, pitch, dyn, stroke = path.stem.split('-')
    if not path.is_file() or path.stat().st_mtime < os.stat(__file__).st_mtime:
        write(path, int(pitch), dyn == 'f', stroke == 'up')
    return str(path)
