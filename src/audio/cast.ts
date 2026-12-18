/** Voices for the speech bubbles. A phrase has its own pitch register,
 * vowel colour, syllable timing, and a short repeating pitch contour.
 * No recording, speech service or platform voice is involved. */
export interface Part {
  f0: number; // Hz
  tract: number; // scales all three vowel resonances
  syl: number; // seconds
  contour: number[]; // pitch deviations in semitones
  effect?: 'can' | 'motor' | 'digital' | 'ghost' | 'chorus' | 'china';
  breath?: number;
  jitter?: number;
  drive?: number;
  vib?: number;
  vibRate?: number;
  gap?: number;
}

export const CAST: Readonly<Record<string, Part>> = {
  // Enzo barks out orders. Sofia is quick and precise. Concetta winds up
  // to a high note. Tommaso prefers a long, low, almost sung reply.
  enzo: { f0: 164, tract: 0.96, syl: 0.111, contour: [0, -1.5, 1, -0.5], drive: 0.86, jitter: 0.014 },
  nonna: { f0: 272, tract: 1.12, syl: 0.134, contour: [1, -2, 0, 1], breath: 0.104, vib: 0.97, vibRate: 6.4 },
  peppe: { f0: 188, tract: 0.97, syl: 0.097, contour: [-0.5, 0, 1.5, 0], gap: 0.008, jitter: 0.01, drive: 0.35 },
  sofia: { f0: 239, tract: 1.13, syl: 0.094, contour: [0, 1.5, 2.5, 0.5, 1.5], gap: 0.008, jitter: 0.004, drive: 0.18, breath: 0.03 },
  tommaso: { f0: 124, tract: 0.88, syl: 0.148, contour: [-1, 2.5, -4, 1.5], gap: 0.01, breath: 0.054, vib: 0.46, vibRate: 4.9 },
  concetta: { f0: 204, tract: 1.055, syl: 0.115, contour: [0.5, 2, 6, 3.5, 1], jitter: 0.014, drive: 0.51, vib: 0.56, vibRate: 7.3 },
  micio: { f0: 496, tract: 1.27, syl: 0.21, contour: [1, -2.5], gap: 0.021 },

  // A hollow box, a microwave and a blender colour the vowels with their
  // own resonances. The royal pineapple and Count keep a theatrical vibrato.
  b_scatolone: { f0: 115, tract: 0.88, syl: 0.123, contour: [2, -1, 2], effect: 'can' },
  b_microonde: { f0: 188, tract: 1.02, syl: 0.104, contour: [0, 0, 4, 4], jitter: 0, breath: 0.032, drive: 0.55, effect: 'digital' },
  b_ketchup: { f0: 143, tract: 0.91, syl: 0.108, contour: [1, 3, 0, -2], vib: 0.42, vibRate: 7 },
  b_influencer: { f0: 236, tract: 1.12, syl: 0.084, contour: [-1, 2, -1, 5], drive: 0.4, jitter: 0.006, effect: 'digital' },
  b_alfredo: { f0: 101, tract: 0.85, syl: 0.136, contour: [1, -4, -1, 2], breath: 0.043, effect: 'can' },
  b_panna: { f0: 186, tract: 1.1, syl: 0.127, contour: [0, -3, 0, 1], breath: 0.119, drive: 0.65, vib: 0.7, vibRate: 4.5 },
  b_aglio: { f0: 91, tract: 0.81, syl: 0.127, contour: [1, 4, 3, 0], drive: 1.7 },
  b_burro: { f0: 130, tract: 0.82, syl: 0.121, contour: [1, 0, -3, -5], vib: 0.8, vibRate: 5.2 },
  b_deepdish: { f0: 76, tract: 0.79, syl: 0.144, contour: [1.5, -1, -4], drive: 1.9 },
  b_ananas: { f0: 152, tract: 0.96, syl: 0.125, contour: [-2, 2, 4, 0], vib: 1.02, vibRate: 5.7 },
  b_grattugiato: { f0: 155, tract: 1.04, syl: 0.094, contour: [0, 2, -4], jitter: 0.048, effect: 'can' },
  b_campanile: { f0: 104, tract: 0.87, syl: 0.138, contour: [1, -4, 1, -4], effect: 'china' },
  b_pepperoni: { f0: 172, tract: 1.02, syl: 0.086, contour: [2, -2, 1], gap: 0.01 },
  b_bolognese: { f0: 112, tract: 0.97, syl: 0.151, contour: [2, 1, 0, 3], drive: 0.24, breath: 0.15, effect: 'ghost' },
  b_frullatore: { f0: 118, tract: 0.89, syl: 0.096, contour: [-1, 2, 0], vib: 1.57, vibRate: 30, effect: 'motor' },
  b_cannolo: { f0: 127, tract: 0.94, syl: 0.109, contour: [0, -4, 0, 3], drive: 0.9, jitter: 0.02 },
  b_panettone: { f0: 86, tract: 0.89, syl: 0.143, contour: [-2, 1, 1, 0], drive: 1.14, effect: 'chorus' },
  b_inzuppone: { f0: 122, tract: 0.905, syl: 0.13, contour: [0, 1.5, 4, -2], jitter: 0.018, vib: 0.7, vibRate: 5.7, effect: 'china' },
  b_fusione: { f0: 93, tract: 0.83, syl: 0.119, contour: [4, -3, 2, -2, 0], effect: 'chorus' },
};
