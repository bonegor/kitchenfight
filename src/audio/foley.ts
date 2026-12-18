/** Short, directional kitchen sounds. These mark the appearance of an
 * ingredient. Catching it has a separate, pitched musical answer.
 * The worker renders these layers into a single buffer per variant. */
import type { PrepSound } from './audio';
import type { Gen, SfxDef } from './sfx';

function cue(len: number, gain: number, gen: (g: Gen) => void): SfxDef {
  return { synthOnly: true, priority: true, variants: 3, minGap: 0.1, maxVoices: 1, pitchVar: 0.025, volVar: 0.03, len, gain, gen };
}

export function hit(gain: number, decay: number, attack = 0.0007) {
  return (t: number) => gain * Math.min(1, t / attack) * Math.exp(-t / decay);
}

/** Short damped modes. Hard blows excite the board's upper modes and the
 * metal blade. Dough damps both and leaves the low wooden knock. */
export function board(g: Gen, at: number, force: number, hard: boolean) {
  const scale = 1 + g.rng.bi() * 0.064;
  const modes = hard
    ? [
        [237, 1, 0.026],
        [539, 0.61, 0.022],
        [1012, 0.34, 0.018],
        [2790, 0.11, 0.038],
      ]
    : [
        [137, 1.1, 0.03],
        [278, 0.41, 0.036],
        [454, 0.26, 0.012],
      ];
  for (const [f, a, tau] of modes) {
    g.tone(at, tau * 6, () => f * scale, hit(a * force, tau));
  }
  g.noise(at, 0.065, hit(1.3 * force, hard ? 0.006 : 0.012), 'bp', () => (hard ? 3300 : 780), 0.65);
}

/** Individual air bubbles chirp upwards as they collapse. The smaller
 * ones ring higher and decay sooner. */
export function bubble(g: Gen, at: number, f: number, gain: number) {
  const tau = 0.0038 + 5.2 / f;
  const bend = 0.16 + 0.32 * g.rng.next();
  g.tone(at, tau * 6, (t) => f * (1 + bend * (1 - Math.exp(-t / tau))), hit(gain, tau, 0.0015));
}

export function stream(g: Gen, at: number, duration: number, pitch: number, volume: number) {
  g.noise(
    at,
    duration,
    (t) => volume * 0.38 * Math.sin((Math.PI * t) / duration),
    'bp',
    (t) => pitch * (1.8 + (0.5 * t) / duration),
    0.9,
  );
  for (let t = 0; t < duration; t += 0.002 + g.rng.next() * 0.01) {
    const f = pitch * (0.65 + 1.55 * g.rng.next()) * (1 + (0.28 * t) / duration);
    const gain = (0.12 + 0.35 * g.rng.next()) * (1 - t / duration) ** 0.42;
    bubble(g, at + t, f, gain * volume);
  }
}

/** A thin bowl, struck on the rim and damped with a free hand. */
export function rim(g: Gen, at: number, force: number, base: number) {
  g.bell(
    at,
    [
      { f: base, amp: 0.52, t60: 0.31 },
      { f: base * 1.052, amp: 0.31, t60: 0.22 },
      { f: base * 2.67, amp: 0.26, t60: 0.19 },
      { f: base * 4.86, amp: 0.16, t60: 0.11 },
    ],
    force,
  );
  g.noise(at, 0.028, hit(force * 0.31, 0.005), 'hp', () => 2700);
}

export const KITCHEN_FOLEY: Record<PrepSound, SfxDef> = {
  prep_chop: cue(0.52, -5.6, (g) => {
    const beat = [0, 0.137 + g.rng.bi() * 0.013, 0.305 + g.rng.bi() * 0.015];
    beat.forEach((at, i) => {
      const effort = [1, 0.68, 0.92][i];
      board(g, at, effort, true);
      g.crackle(at + 0.001, 0.05, (t) => 1350 * Math.exp(-t / 0.014), 0.49 * effort, 3100);
      if (i < 2) g.noise(at + 0.071, 0.059, hit(0.24, 0.018, 0.012), 'bp', (t) => 2800 - 20000 * t, 0.84);
    });
  }),

  prep_pan: cue(0.84, -12, (g) => {
    rim(g, 0, 0.46, 605);
    // Cold oil meets the hot pan. Fine spray gives way to separate pops.
    g.noise(0.003, 0.78, hit(0.69, 0.185, 0.018), 'bp', (t) => 2150 + 2400 * Math.exp(-t / 0.17), 0.69);
    g.crackle(0.006, 0.71, (t) => 2450 * Math.exp(-t / 0.136), 0.22, 3700);
    for (let i = 0; i < 34; i++) {
      const at = 0.018 + 0.65 * g.rng.next() ** 2;
      const hz = 1050 + 2300 * g.rng.next();
      g.noise(at, 0.012, hit(0.43 * (1 - at), 0.002), 'bp', () => hz, 1.5);
    }
  }),

  prep_pour: cue(0.8, -10.9, (g) => {
    bubble(g, 0, 474, 0.65);
    stream(g, 0.009, 0.54, 685 + g.rng.bi() * 40, 0.85);
    bubble(g, 0.581, 820, 0.26);
    bubble(g, 0.666, 1143, 0.18);
  }),

  prep_boil: cue(0.78, -8.7, (g) => {
    rim(g, 0, 0.41, 493);
    g.noise(0, 0.73, hit(0.58, 0.23, 0.028), 'lp', () => 1050);
    g.noise(0.01, 0.7, hit(0.088, 0.2, 0.07), 'bp', () => 3650);
    for (let i = 0; i < 29; i++) {
      const at = g.rng.next() * 0.61;
      bubble(g, at, 255 + 670 * g.rng.next(), (1 - at) * (0.19 + g.rng.next() * 0.32));
    }
  }),

  prep_whisk: cue(0.82, -6.9, (g) => {
    for (let i = 0; i < 4; i++) {
      const at = i * 0.132 + (i ? g.rng.bi() * 0.009 : 0);
      // The whisk brushes the bowl between the wet strokes.
      rim(g, at, 0.39 + 0.17 * g.rng.next(), 1271);
      g.noise(at, 0.129, hit(0.72, 0.042, 0.029), 'bp', (t) => 640 + 830 * Math.sin(t * 24), 0.93);
      g.noise(at + 0.043, 0.074, hit(0.16, 0.036, 0.025), 'bp', (t) => 3100 + 14000 * t, 0.64);
    }
    rim(g, 0.51, 0.62, 1271);
  }),

  prep_grind: cue(0.65, -9.7, (g) => {
    // Two twists in a mortar, with a different grain pattern on each.
    for (const at of [0, 0.279 + g.rng.bi() * 0.019]) {
      g.noise(at, 0.208, hit(0.81, 0.08, 0.019), 'bp', (t) => 531 + 240 * Math.sin(22 * t), 1.13);
      g.crackle(at, 0.197, (t) => 720 * (1 - t / 0.2), 0.22, 1630);
      for (let i = 0; i < 9; i++) {
        const f = 1140 + g.rng.bi() * 641;
        g.tone(at + 0.021 * i + g.rng.next() * 0.007, 0.035, () => f, hit(0.22, 0.0045));
      }
    }
  }),

  prep_dough: cue(0.64, -5.3, (g) => {
    for (const at of [0, 0.303 + g.rng.bi() * 0.022]) {
      board(g, at, at ? 1 : 0.72, false);
      g.tone(at, 0.146, (t) => 90 + 128 * Math.exp(-t / 0.019), hit(0.65, 0.036));
      g.noise(at, 0.218, hit(1.05, 0.048, 0.006), 'bp', (t) => 1870 - 5150 * t, 0.84);
      g.noise(at + 0.05, 0.181, hit(0.16, 0.063, 0.03), 'hp', () => 3400);
    }
  }),

  prep_grate: cue(0.68, -9.8, (g) => {
    // A soft metallic ring, then three strokes along a row of teeth.
    rim(g, 0, 0.42, 1559);
    for (let n = 0; n < 3; n++) {
      const at = n * 0.183;
      const rate = 104 + 24 * g.rng.next();
      g.noise(
        at,
        0.15,
        (t) => 0.5 * Math.sin((Math.PI * t) / 0.15) * (0.6 + 0.4 * Math.cos(2 * Math.PI * rate * (t + t * t * 2.7))),
        'bp',
        (t) => 2900 - 9700 * t,
        0.91,
      );
      g.crackle(at, 0.136, (t) => 225 + 550 * Math.sin((Math.PI * t) / 0.14), 0.109, 2450);
    }
  }),

  prep_scatter: cue(0.57, -11.4, (g) => {
    // Soft dry rustle plus the points of contact on a plate.
    g.noise(0, 0.49, hit(0.27, 0.112, 0.005), 'bp', (t) => 3450 - t * 4900, 0.85);
    g.crackle(0.003, 0.37, (t) => 851 * Math.exp(-t / 0.118), 0.162, 3530);
    for (let i = 0; i < 31; i++) {
      const at = g.rng.next() ** 2 * 0.36;
      const hz = 956 + g.rng.next() * 2800;
      g.tone(at, 0.042, () => hz, hit((1 - at) * 0.066, 0.006));
    }
  }),

  prep_coffee: cue(1.01, -9.2, (g) => {
    // The last two surges of the moka, then the cup meeting its saucer.
    bubble(g, 0, 324, 0.47);
    stream(g, 0.012, 0.245, 372, 0.7);
    stream(g, 0.28, 0.198, 480, 0.56);
    g.noise(0, 0.587, hit(0.124, 0.17, 0.095), 'bp', () => 3080);
    rim(g, 0.541, 0.86, 1705);
    rim(g, 0.574, 0.42, 2233);
  }),
};
