/** Each evolution has a different action, material or scale. Keep short
 * transients near the centre, and spread only the quieter details. Three
 * deterministic performances per cue are rendered in the audio worker. */
import type { Gen, SfxDef } from './sfx';
import { hit, board, bubble, stream, rim } from './foley';

const turn = Math.PI * 2;
function attack(len: number, gain: number, minGap: number, maxVoices: number, gen: (g: Gen) => void, pitchVar = 0.045): SfxDef {
  return {
    stereo: true,
    variants: 3,
    minGap,
    maxVoices,
    pitchVar,
    volVar: 0.045,
    len,
    gain,
    gen,
  };
}

/** A moving resonant band with a sharper front and a turbulent tail. */
function sweep(g: Gen, at: number, length: number, a: number, b: number, gain: number, pan = 0, q = 1.18) {
  g.noise(
    at,
    length,
    (t) => gain * Math.sin(Math.PI * (t / length) ** 0.68) ** 1.5,
    'bp',
    (t) => a * Math.exp((Math.log(b / a) * t) / length),
    q,
    pan,
  );
}

/** Upper partials of a struck blade outlive its short percussive edge. */
function steel(g: Gen, at: number, f: number, volume: number, t60: number, pan: number) {
  const pitch = f * (1 + g.rng.bi() * 0.012);
  g.noise(at, 0.059, hit(volume * 1.35, 0.007), 'bp', () => 4100, 0.74, pan);
  g.bell(
    at,
    [
      { f: pitch, amp: 0.58, t60 },
      { f: pitch * 1.024, amp: 0.39, t60: t60 * 0.8 },
      { f: pitch * 2.88, amp: 0.19, t60: t60 * 0.54 },
      { f: pitch * 4.97, amp: 0.113, t60: t60 * 0.38 },
    ],
    volume,
    pan,
  );
}

function impact(g: Gen, at: number, f: number, vol: number, tau: number) {
  g.tone(at, tau * 6, (t) => f * (0.83 + 2.7 * Math.exp(-t * 134) + 0.31 * Math.exp(-t * 22)), hit(vol, tau));
  g.noise(at, tau * 5, hit(vol * 1.3, tau * 0.61), 'lp', (t) => f * 5 + 1370 * Math.exp(-t * 46), 0.64);
}

function splinters(g: Gen, begin: number, count: number, dur: number, size: number, force: number) {
  for (let i = 0; i < count; i++) {
    const k = g.rng.next();
    const t = begin + dur * (1 - Math.sqrt(k));
    const f = size * (0.68 + g.rng.next() * 1.08);
    const v = force * k * (0.3 + 0.7 * g.rng.next());
    const pan = g.rng.bi() * 0.63;
    g.noise(t, 0.052, hit(v, 0.008), 'bp', () => f, 0.95, pan);
    g.tone(t, 0.061, () => f * 0.73, hit(v * 0.36, 0.007), 'sine', pan);
  }
}

/** A single wet lash. Keep it shorter and lighter than the pepper storm. */
export const NOODLE_LASH = attack(
  0.269,
  -12.7,
  0.05,
  3,
  (g) => {
    const snap = 0.038 + g.rng.bi() * 0.004;
    const f = 780 + g.rng.bi() * 110;
    g.noise(0, 0.044, hit(0.56, 0.006), 'hp', () => 2100, 0.85);
    sweep(g, 0, snap + 0.037, f, 3610, 0.85, -0.22, 0.96);
    g.noise(snap, 0.093, hit(1.69, 0.012, 0.00024), 'bp', (t) => 1530 + 2910 * Math.exp(-t * 82), 0.94, 0.17);
    impact(g, snap, 283, 0.65, 0.023);
    sweep(g, snap, 0.093, 1910, 510, 0.46, 0.3, 0.86);
    bubble(g, snap + 0.016, 466 + g.rng.bi() * 60, 0.48);
    bubble(g, snap + 0.053, 846 + g.rng.bi() * 110, 0.24);
  },
  0.07,
);

export const EVOLUTIONS = {
  // A full rotation of the pin. The two wooden handles pass the ear
  // separately, with the return crossing a little higher and farther back.
  w_mattarello_nonna: attack(0.41, -12, 0.16, 2, (g) => {
    board(g, 0, 0.51, false);
    for (const [at, pan, strength] of [
      [0, -0.26, 1],
      [0.137, 0.35, 0.72],
    ]) {
      const rate = 1 + g.rng.bi() * 0.1;
      sweep(g, at, 0.186, 1580 * rate, 118 * rate, strength, pan, 0.83);
      sweep(g, at, 0.15, 2960, 680, 0.26 * strength, pan);
      g.tone(
        at,
        0.166,
        (t) => 232 * rate * Math.exp(-6 * t),
        (t) => Math.sin((t / 0.166) * Math.PI) ** 2 * 0.36 * strength,
        'sine',
        pan,
      );
      board(g, at + 0.051, 0.22 * strength, true);
    }
  }),

  // A slipper snapping back on its sole. Felt, a sharp rubber slap
  // and a little spring squeak come in tight succession.
  w_ira_nonna: attack(
    0.31,
    -10.6,
    0.097,
    3,
    (g) => {
      g.noise(0, 0.068, hit(0.56, 0.008), 'bp', () => 2220, 0.87);
      sweep(g, 0, 0.129, 760, 3100, 0.67, -0.18, 0.79);
      const t = 0.042 + 0.006 * g.rng.bi();
      impact(g, t, 198, 0.74, 0.032);
      g.noise(t, 0.097, hit(1.38, 0.014), 'bp', () => 1780, 0.74);
      g.noise(t + 0.028, 0.08, hit(0.85, 0.016), 'hp', () => 3500, 0.72, 0.27);
      const tip = 690 + 95 * g.rng.bi();
      g.tone(t + 0.014, 0.102, (u) => tip * (1 + 0.39 * Math.sin(40 * u)), hit(0.16, 0.036, 0.007), 'sine', 0.25);
    },
    0.068,
  ),

  // Three knives cut across one another like a fan. High, short and
  // restrained so an entire volley doesn't mask the next ingredient.
  w_mille_coltelli: attack(0.302, -15.1, 0.092, 2, (g) => {
    for (let i = 0; i < 3; i++) {
      const pan = (i - 1) * 0.52,
        at = 0.039 * i;
      sweep(g, at, 0.096, 5100 - 410 * i, 1050, 0.43, pan, 0.95);
      steel(g, at, 1490 - 184 * i, 0.46 * (1 - i * 0.17), 0.246, pan);
    }
  }),

  // A seed flicks out of a wet olive and ricochets off the gold saucer.
  w_olive_oro: attack(
    0.19,
    -12.3,
    0.056,
    3,
    (g) => {
      const f = 527 + 82 * g.rng.bi();
      bubble(g, 0, f, 0.87);
      bubble(g, 0.024, f * 1.61, 0.39);
      steel(g, 0.012, 2280, 0.31, 0.155, 0.14);
      g.noise(0, 0.055, hit(0.64, 0.007), 'bp', () => 2960, 0.8, -0.25);
    },
    0.07,
  ),

  // Three forged tines over a low bronze bowl, fanning out into surf.
  w_tridente: attack(
    0.88,
    -10.5,
    0.29,
    1,
    (g) => {
      impact(g, 0, 168, 0.38, 0.045);
      g.bell(0, [
        { f: 301, amp: 0.28, t60: 0.92 },
        { f: 1272, amp: 0.09, t60: 0.65 },
        { f: 2412, amp: 0.04, t60: 0.39 },
      ]);
      for (let i = 0; i < 3; i++) {
        const pan = (i - 1) * 0.38;
        steel(g, 0.023 * i, [602, 893, 1206][i], 0.74 - i * 0.078, 0.95 - i * 0.074, pan);
        sweep(g, 0.026 * i, 0.42 + i * 0.076, 2800, 320, 0.2, pan, 0.84);
      }
      splinters(g, 0.08, 29, 0.28, 1930, 0.19);
    },
    0.018,
  ),

  // A dough slap, two soft wingbeats and a distant glass halo.
  w_pizza_celeste: attack(0.56, -9.6, 0.13, 2, (g) => {
    impact(g, 0, 136, 1.08, 0.044);
    g.noise(0, 0.22, hit(1.45, 0.026), 'bp', (t) => 790 + 3100 * Math.exp(-110 * t), 0.78);
    for (const sign of [-1, 1]) {
      sweep(g, 0, 0.19, 620, 2670, 0.52, sign * 0.56, 0.73);
      sweep(g, 0.118, 0.24, 2700, 340, 0.38, sign * 0.46, 0.74);
      g.bell(
        0.022,
        [
          { f: 1386 * (1 + sign * 0.003), amp: 0.31, t60: 0.58 },
          { f: 2086 * (1 - sign * 0.004), amp: 0.16, t60: 0.43 },
        ],
        1,
        sign * 0.53,
      );
    }
  }),
  // The wheel chatters against a marble counter, each tick a little
  // later and quieter. A steel ping follows the rotating edge.
  w_ruota_fortuna: attack(0.49, -10.3, 0.16, 2, (g) => {
    sweep(g, 0, 0.344, 3260, 610, 0.37, 0, 0.98);
    steel(g, 0, 1177, 0.26, 0.409, 0);
    for (let i = 0; i < 10; i++) {
      const pan = 0.4 * Math.sin(i * 0.72),
        t = 0.018 * i + 0.0021 * i * i;
      const v = 0.79 * Math.exp(-0.091 * i);
      g.noise(t, 0.036, hit(v, 0.005), 'bp', () => 2630, 0.93, pan);
      g.tone(t, 0.053, () => 780 * (1 + i * 0.047), hit(0.49 * v, 0.008), 'sine', pan);
    }
  }),

  // An accelerating burst of gas and a spit of seeds from the flame.
  w_inferno: attack(0.55, -10.0, 0.14, 2, (g) => {
    impact(g, 0, 86, 0.74, 0.05);
    for (const dir of [-1, 1]) {
      g.noise(0, 0.35, hit(0.92, 0.094, 0.008), 'lp', (t) => 610 + 3200 * Math.exp(-t * 18), 0.88, dir * 0.41);
      sweep(g, 0.026, 0.29, 362, 1570, 0.42, dir * 0.43, 0.87);
      g.crackle(0.016, 0.44, (t) => 150 * Math.exp(-t * 8), 0.19, 2790, dir * 0.47);
    }
    splinters(g, 0.015, 22, 0.34, 2110, 0.31);
  }),

  // Pressure valve, hot metal, coffee jet and the lower glug after it.
  w_moka_turbo: attack(0.69, -8.5, 0.16, 2, (g) => {
    impact(g, 0, 104, 0.82, 0.078);
    steel(g, 0, 1020, 0.43, 0.239, -0.24);
    const f = 1030 + g.rng.bi() * 170;
    g.tone(0.015, 0.16, (t) => f * (0.65 + 0.54 * Math.exp(-t * 11)), hit(0.16, 0.046, 0.006));
    sweep(g, 0.018, 0.31, 4100, 700, 0.57, 0.13, 0.68);
    stream(g, 0.052, 0.21, 482, 1.22);
    stream(g, 0.141, 0.205, 750, 0.54);
    for (let i = 0; i < 4; i++) bubble(g, 0.19 + i * 0.068, 317 + g.rng.next() * 391, 0.31 - 0.048 * i);
  }),

  // A fork swipes the plate. A spiral of air with a rising rotation rate
  // carries peppercorns, coarse at first and finer as the funnel narrows.
  w_cacio_pepe: attack(0.57, -13.1, 0.23, 2, (g) => {
    rim(g, 0, 0.39, 914 + g.rng.bi() * 42);
    sweep(g, 0, 0.184, 2670, 389, 0.69, -0.21, 0.82);
    for (const dir of [-1, 1]) {
      const wind = (t: number) => Math.sin(turn * (t * 4.4 + t * t * 6.7)) * dir;
      g.noise(
        0.015,
        0.478,
        (t) => 0.84 * (0.71 + 0.29 * wind(t)) * Math.sin(Math.PI * (t / 0.478) ** 0.66),
        'bp',
        (t) => 590 + 720 * t + 265 * wind(t),
        2.11,
        dir * 0.54,
      );
    }
    splinters(g, 0.044, 16, 0.21, 1050, 0.45);
    splinters(g, 0.176, 22, 0.29, 2170, 0.29);
  }),

  // One solid impact carries the volley. A short shower of brick follows it.
  w_pompei: attack(0.764, -5.7, 0.138, 2, (g) => {
    impact(g, 0, 73, 0.97, 0.086);
    g.noise(0, 0.54, hit(1.7, 0.1), 'lp', (t) => 240 + 1350 * Math.exp(-t * 31), 0.71);
    g.noise(0, 0.28, hit(0.94, 0.037), 'bp', (t) => 1540 + 2310 * Math.exp(-t * 81), 0.81);
    for (const dir of [-1, 1]) {
      g.noise(0.018, 0.68, hit(0.93, 0.18, 0.042), 'lp', (t) => 395 - 285 * t, 0.76, 0.58 * dir);
    }
    splinters(g, 0.035, 61, 0.38, 742, 0.39);
    splinters(g, 0.12, 29, 0.46, 2120, 0.24);
  }),

  // Uneven rind rolling on stone. A loose gold coin bounces down in
  // smaller hops as the heavy wheel picks up speed.
  w_forma_oro: attack(0.79, -9.6, 0.36, 1, (g) => {
    for (let i = 0; i < 8; i++) {
      const t = i * 0.102 - 0.0036 * i * i;
      board(g, t, 0.57 - i * 0.045, false);
      g.noise(t, 0.078, hit(0.83 - i * 0.05, 0.023), 'lp', () => 865, 0.72);
    }
    for (const [index, t] of [0.029, 0.218, 0.348, 0.439, 0.503, 0.547].entries()) {
      steel(g, t, 2068 + g.rng.bi() * 89, 0.3 * Math.exp(-index * 0.27), 0.21, Math.sin(index * 1.65) * 0.32);
    }
    splinters(g, 0.004, 72, 0.72, 730, 0.38);
  }),

  // A marble mortar hit, the brush of basil leaves and pine nuts
  // scattering onto cool stone.
  w_pesto: attack(0.376, -9.5, 0.092, 2, (g) => {
    rim(g, 0, 0.53, 742 + g.rng.bi() * 65);
    board(g, 0, 0.38, false);
    for (let i = 0; i < 3; i++) {
      const k = 0.029 + i * 0.053;
      sweep(g, k, 0.128, 2870, 660, 0.37 - i * 0.062, (i - 1) * 0.52, 0.68);
      g.crackle(k, 0.093, (t) => 286 - 1800 * t, 0.051, 2480, (i - 1) * 0.56);
    }
    splinters(g, 0.035, 27, 0.237, 1640, 0.41);
  }),

  // The door is already open. Use a short updraft, a dull wooden shift
  // and a different pattern of ember pops on every pulse.
  w_forno_legna: attack(0.57, -4.7, 0.22, 2, (g) => {
    board(g, 0, 0.36, false);
    for (const pan of [-0.47, 0.47]) {
      g.noise(0, 0.47, hit(1.88, 0.105, 0.006), 'lp', (t) => 290 + 370 * Math.exp(-t * 20), 0.77, pan);
      sweep(g, 0, 0.31, 462, 169, 0.77, pan, 0.68);
      g.crackle(0, 0.49, (t) => 220 * Math.exp(-t * 5), 0.11, 2300, pan);
    }
    splinters(g, 0.013, 33, 0.43, 1320, 0.39);
  }),
} satisfies Record<string, SfxDef>;

export type EvolutionSound = keyof typeof EVOLUTIONS;

/** Mix a little of the original utensil into each new gesture. The
 * recorded sounds stay in memory once. No asset is fetched twice. */
export const EVOLUTION_MIX: Record<EvolutionSound, [base: import('./audio').SfxId, baseDb: number, layerDb: number]> = {
  w_mattarello_nonna: ['w_mattarello', -7, -1],
  w_ira_nonna: ['w_ciabatta', -5.5, -1.3],
  w_mille_coltelli: ['w_coltelli', -5, -1.5],
  w_olive_oro: ['w_olive', -5, -0.88],
  w_tridente: ['w_forchette', -5, -1.4],
  w_pizza_celeste: ['w_pizza', -7, -0.9],
  w_ruota_fortuna: ['w_rotella', -6.3, -1.2],
  w_inferno: ['w_peperoncino', -5, -1.43],
  w_moka_turbo: ['w_moka', -5.5, -1.5],
  w_cacio_pepe: ['w_spaghetti', -3.4, -0.7],
  w_pompei: ['w_vesuvio', -6.8, -1.2],
  w_forma_oro: ['w_forma', -5.8, -1.4],
  w_pesto: ['w_basilico', -5, -1.1],
  w_forno_legna: ['w_forno', -5.5, -1.5],
};
