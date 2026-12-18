/**
 * Sugo in fuga — original tarantella for the first service.
 *
 * In 6/8, each line below is two bars. The three-note pickup and the
 * long-short snap of A cross from accordion to clarinet in the reprise.
 * In C major the tune opens out over a walking bass. The cooks answer
 * with the pan and wooden spoon, then the band falls away for the trio.
 * No generated sequence in the melody and no randomness at the loop.
 */
import { arp, bass, comp, drums, harm, hits, mel, type Part, type SongDef } from '../sequencer';

const rest = (n: number) => 'r:12 | '.repeat(n);
const VERSE = `
 A4!:3 C5:1 E5:2 D5:2 C5:2 B4:2 | C5:4 A4:2 E4':2 r:2 E4:2 |
 F4:3 A4:1 D5:2 C5:2 B4:2 A4:2 | {A4}G#4:4 B4:2 E5:4 D5:2 |
 C5:2 B4:2 A4:2 E5:3 C5:1 A4:2 | F5:3 E5:1 D5:2 C5:4 A4:2 |
 B4:2 D5:2 C5:2 B4:2 A4:2 G#4:2 | A4!:4 E4':2 A4':2 r:2 E4:2 |
`;
const ANSWER = `
 A4:3 C5:1 E5:2 A5:3 G5:1 F5:2 | E5:4 C5:2 A4':2 r:2 E5:2 |
 F5:2 D5:2 F5:2 E5:2 D5:2 C5:2 | B4:4 G#4:2 E4:2 F#4:2 G#4:2 |
 A4!:4 B4:2 C5:2 D5:2 E5:2 | {G5}F5:3 E5:1 D5:2 B4:4 G4:2 |
 E5:2 D5:2 C5:2 B4:2 A4:2 G4:2 | C5:6 r:2 G4:2 B4:2 |
`;
const TURN = `
 A4:3 C5:1 E5:2 A5:2 G5:2 F5:2 | E5:4 C5:2 A4':4 r:2 |
 F5:2 E5:2 D5:2 A4:2 B4:2 C5:2 | D5:4 F5:2 E5:2 D5:2 B4:2 |
 {B4}C5:4 A4:2 E5:4 C5:2 | F5:3 E5:1 D5:2 C5:2 B4:2 A4:2 |
 G#4:2 B4:2 D5:2 F5:2 E5:2 B4:2 | A4!:6 r:4 E4:2 |
`;
const VERSE_CH = 'Am:12 | Am/C:12 | Dm:12 | E7:12 | Am:12 | F:12 | E7:12 | Am:12 | ';
const ANSWER_CH = 'Am:12 | Am/C:12 | Dm:12 | E7:12 | Am:12 | Dm7:6 G7:6 | C:6 G7:6 | C:6 G7:6 |';
const TURN_CH = 'Am:12 | Am/C:12 | Dm:12 | Bm7b5:6 E7:6 | Am:12 | Dm:12 | E7:12 | Am:12 |';
const SUN = `
 C5:6 {D5}E5:4 G5:2 | G5:3 F5:1 E5:2 D5:4 B4:2 |
 B4:6 D5:3 B4:1 G4:2 | C5!:4 E4:2 G4:2 A4:2 B4:2 |
 C5:6 E5:4 C5:2 | A4:2 G4:2 A4:2 F5*:4 E5:2 |
 D5:4 C5:2 B4:4 A4:2 | G4:6 r:2 G4':2 B4':2 |
`;
const SHADE = `
 C5:6 E5:4 G5:2 | A5!:4 G5:2 E5:4 C5:2 |
 D5:3 E5:1 F5:2 A5:2 G5:2 F5:2 | E5:4 C5:2 G4:2 C5:2 E5:2 |
 F5:4 A4:2 D5:3 E5:1 F5:2 | G5:2 F5:2 E5:2 D5:4 C5:2 |
 B4:4 D5:2 G#4:4 B4:2 | E5!:4 r:2 E4:2 G#4:2 B4:2 |
`;
const SUN_CH = 'C:12 | G7/B:12 | G7:12 | C:12 | Am:12 | F:12 | Dm7:6 G7:6 | G7:12 | ';
const SHADE_CH = 'C:12 | Am:12 | Dm:12 | C:12 | Dm:12 | C:6 Dm:6 | E7:12 | E7:12 |';
const WALK = `
 C3:4 E3:2 G3:4 E3:2 | B2:4 D3:2 F3:4 D3:2 |
 G2:4 A2:2 B2:4 D3:2 | C3:4 G2:2 C3:4 B2:2 |
 A2:4 C3:2 E3:4 G3:2 | F3:4 E3:2 D3:4 C3:2 |
 D3:4 A2:2 G2:4 F2:2 | G2:4 D3:2 G3:4 B2:2 |
 C3:4 G2:2 C3:4 B2:2 | A2:4 C3:2 E3:4 A2:2 |
 D3:4 F3:2 A2:4 B2:2 | C3:4 E3:2 G3:4 E3:2 |
 D3:4 F3:2 A2:4 B2:2 | C3:4 G2:2 D3:4 F3:2 |
 E3:4 D3:2 B2:4 G#2:2 | E2!:4 r:2 E3':2 r:4 |
`;
// Contrary motion under the held notes, with rests for the syncopated answers.
const COUNTER = `
 E4:2 G4:2 C5:2 G4:4 E4:2 | D4:6 r:2 B3:2 D4:2 |
 F4:2 G4:2 B4:2 G4:4 D4:2 | E4:6 r:6 |
 A3:2 C4:2 E4:2 A4:4 E4:2 | F4:4 C4:2 A4:4 C5:2 |
 A4:4 F4:2 D4:4 F4:2 | B3:2 D4:2 G4:2 B4':2 r:4 |
`;
const TRIO = `
 D5:4 C5:2 A4:6 | {G#4}A4:2 C5:2 E5:2 C5:4 A4:2 |
 F4:4 A4:2 C5:2 B4:2 A4:2 | G#4:6 r:2 E4:2 G#4:2 |
 A4:4 C5:2 F5:6 | E5:2 D5:2 C5:2 B4:4 A4:2 |
 D5:4 C5:2 B4:4 A4:2 | G#4:4 B4:2 E5!:4 r:2 |
`;

const TAMB = {
  X: { v: 0.87, vr: [4, 5] },
  x: { v: 0.51, vr: [0, 1] },
  s: { v: 0.4, vr: [2, 3] },
  R: { v: 0.68, vr: [6, 7] },
};
const COMP = "r:2 c':2 c?':2 r:2 c':2 c?':2";
const STEPS = 'X.s.x.x.s.x. | X...s.x...sx';
const CHORDS = { lo: 'C3', hi: 'E4', n: 3, strum: 0.011, gate: 0.61 };
const BASS = { lo: 'E2', hi: 'A3', gate: 0.72, vel: 0.85 };
function kitchen(repeat: boolean): Part[] {
  return [
    bass('bass', "1:4 r:2 5:4 r:2 | 1:4 r:2 5:4 3':2", BASS),
    comp('guitar', COMP, { ...CHORDS, vel: repeat ? 0.64 : 0.59 }),
    comp('pizz', "c':4 r:2 r:4 c?':2", { lo: 'F3', hi: 'G4', n: 2, vel: 0.64, from: 4 }),
    drums('tamb', STEPS, TAMB, { vel: repeat ? 1 : 0.86 }),
    drums('wood', '....x...x... | ........x..t', { x: { v: 0.68 }, t: { v: 0.44 } }),
    hits('pan', [
      [42, 60, 0.64],
      [90, 60, 0.52],
      [94, 60, 0.74],
      [138, 60, 0.68],
      [180, 60, 0.68],
    ]),
  ];
}
function sun(repeat: boolean): Part[] {
  return [
    mel('bass', WALK, { vel: 0.79, gate: 0.74 }),
    comp('guitar', "C:4 r:2 c:4 r:2 | C:4 c?':2 r:2 c':2 c?':2", { ...CHORDS, vel: 0.63, to: 15 }),
    comp('pizz', COMP, { lo: 'C4', hi: 'D5', n: 2, vel: 0.65, to: 15 }),
    drums('tamb', repeat ? 'X.s.x.X.s.xs | X.s.x.x.s.R.' : STEPS, TAMB, { vel: 0.93, to: 15 }),
    drums('cast', '..c.C.....c. | ..c.C...c.cc', { C: { v: 0.79 }, c: { v: 0.59 } }, { from: repeat ? 0 : 8, to: 15 }),
    hits('pan', [
      [0, 60, 0.78],
      [48, 60, 0.64],
      [96, 60, 0.72],
      [180, 60, 0.83],
    ]),
  ];
}
export const pomodoro: SongDef = {
  id: 'pomodoro',
  bpm: 118,
  stepsPerBeat: 6,
  barSteps: 12,
  scale: 'A harmonic minor',
  humanize: 0.0045,
  gainDb: -0.5,
  reverb: { rt60: 1.16, size: 0.87, damp: 0.54, predelay: 0.014, er: 0.33, hp: 245, lp: 8100, wet: 1.3 },
  channels: {
    acc: { inst: 'accordion', gain: -4.8, pan: -0.11, send: 0.17 },
    clar: { inst: 'clarinet', gain: -3.3, pan: 0.15, send: 0.21 },
    vln: { inst: 'violin', gain: -5.2, pan: -0.21, send: 0.24 },
    tpt: { inst: 'trumpet', gain: -2.7, pan: 0.04, send: 0.19 },
    pizz: { inst: 'pizz', gain: -8.9, pan: 0.35, send: 0.15, hum: 0.55 },
    guitar: { inst: 'guitar', gain: -7.9, pan: -0.31, send: 0.12, hum: 0.68 },
    bass: { inst: 'uprightBass', gain: -3.6, pan: 0, send: 0.055, hum: 0.4 },
    tamb: { inst: 'tamb', gain: -3.8, pan: 0.35, send: 0.12, hum: 0.54 },
    cast: { inst: 'castanets', gain: -10, pan: -0.33, send: 0.14, hum: 0.6 },
    pan: { inst: 'panClang', gain: -9.1, pan: -0.21, send: 0.19, hum: 0.35 },
    wood: { inst: 'woodblock', gain: -11, pan: 0.41, send: 0.14, hum: 0.4 },
  },
  sections: {
    pickup: {
      bars: 4,
      chords: 'Am:12 | Dm:12 | E7:12 | E7:12',
      parts: [
        mel('bass', 'A2!:4 r:2 E3:4 r:2 | D3:4 r:2 A2:4 r:2 | E2:4 r:2 B2:4 r:2 | E2!:4 r:8 |', { vel: 0.82 }),
        comp('guitar', "C:4 r:2 c':2 r:4", { ...CHORDS, vel: 0.8 }),
        mel('clar', "A4!:3 C5:1 E5:2 r:6 | r:6 D5':2 F5':2 A5':2 | G#5:2 E5:2 D5:2 B4:2 A4:2 G#4:2 | E4:4 r:2 E4':2 G#4':2 B4':2 |", {
          vel: 0.78,
        }),
        hits('pan', [
          [6, 60, 0.82],
          [10, 60, 0.62],
          [12, 60, 0.76],
          [36, 60, 0.82],
        ]),
        drums('tamb', 'X.s.x.x.s.s.', TAMB, { from: 1 }),
      ],
    },
    A: {
      bars: 16,
      chords: VERSE_CH + ANSWER_CH,
      parts: [
        ...kitchen(false),
        mel('acc', VERSE, { vel: 0.84 }),
        mel('clar', rest(8) + ANSWER, { vel: 0.85 }),
        mel('pizz', "r:12 | r:6 C5':2 B4':2 A4':2 | r:12 | B3:4 r:2 G#4:4 r:2 |", { vel: 0.7 }),
        mel(
          'acc',
          rest(8) + 'A3:6 C4:6 | E4:6 r:6 | D4:6 F4:6 | E4:4 D4:2 B3:4 r:2 | E4:4 A4:2 A4:6 | A4:4 F4:2 D4:6 | G4:6 F4:6 | E4:6 r:6 |',
          { vel: 0.55 },
        ),
      ],
    },
    B: {
      bars: 16,
      chords: SUN_CH + SHADE_CH,
      parts: [
        ...sun(false),
        mel('clar', SUN, { vel: 0.85 }),
        mel('acc', COUNTER, { vel: 0.61 }),
        mel('acc', rest(8) + SHADE, { vel: 0.85 }),
        harm('vln', rest(8) + SHADE, { vel: 0.58, plain: true }),
      ],
    },
    trio: {
      bars: 8,
      chords: 'Dm:12 | Am:12 | F:12 | E7:12 | Dm:12 | Am:12 | Bm7b5:12 | E7:12',
      parts: [
        mel('vln', TRIO, { vel: 0.82 }),
        arp('guitar', '0:2 1:2 2:2 3:2 2:2 1:2', { lo: 'C3', hi: 'D4', vel: 0.77 }),
        bass('bass', '1:6 5:4 r:2', BASS),
        mel('clar', rest(4) + 'F4:6 A4:6 | A4:4 E4:2 C4:6 | F4:6 D4:6 | E4:4 D4:2 B3:4 r:2 |', { vel: 0.67 }),
        drums('tamb', 'x...s.x...s.', TAMB, { from: 3 }),
        hits('wood', [
          [90, 60, 0.8],
          [92, 60, 0.5],
          [94, 60, 0.8],
        ]),
      ],
    },
    return: {
      bars: 16,
      chords: VERSE_CH + TURN_CH,
      parts: [
        ...kitchen(true),
        mel('clar', VERSE, { vel: 0.85, gate: 0.86 }),
        mel('acc', rest(8) + TURN, { vel: 0.87 }),
        harm('vln', VERSE + TURN, { vel: 0.6, plain: true }),
        mel('tpt', rest(8) + "A4!:4 r:2 C5!:4 r:2 | E5:4 C5:2 A4':4 r:2 | r:12 | r:12 | r:12 | r:12 | G#4:4 B4:2 E5:6 | A4!:6 r:6 |", {
          vel: 0.56,
        }),
      ],
    },
    pans: {
      bars: 4,
      chords: 'Am:12 | F:12 | Dm:6 G7:6 | G7:12',
      parts: [
        bass('bass', '1:4 r:2 1:4 r:2', BASS),
        comp('guitar', "C:2 r:4 r:4 c?':2", { ...CHORDS, vel: 0.74 }),
        drums('wood', '..xx..x...x. | ..x.x...x.xx', { x: { v: 0.78 } }),
        hits('pan', [
          [0, 60, 0.89],
          [6, 60, 0.81],
          [16, 60, 0.86],
          [24, 60, 0.83],
          [36, 60, 0.9],
        ]),
        mel('clar', rest(2) + 'F4:4 A4:2 B4:2 C5:2 D5:2 | G5:4 F5:2 D5:2 B4:2 G4:2 |', { vel: 0.81 }),
      ],
    },
    tutti: {
      bars: 16,
      chords: SUN_CH + SHADE_CH,
      parts: [
        ...sun(true),
        mel('tpt', SUN, { vel: 0.79 }),
        mel('clar', COUNTER, { vel: 0.79 }),
        mel('acc', rest(8) + SHADE, { vel: 0.89 }),
        mel('vln', SUN + SHADE, { vel: 0.62, plain: true }),
        harm('clar', rest(8) + SHADE, { vel: 0.61, plain: true }),
      ],
    },
    turn: {
      bars: 8,
      chords: 'Am:12 | Am/C:12 | Dm:12 | E7:12 | Am:12 | F:12 | Bm7b5:6 E7:6 | E7:12',
      parts: [
        mel('acc', VERSE.split('|').slice(0, 6).join('|') + '| D5:4 C5:2 B4:4 A4:2 | G#4:4 r:2 E4:2 G#4:2 B4:2 |', { vel: 0.83 }),
        bass('bass', '1:4 r:2 5:4 r:2', BASS),
        comp('guitar', COMP, { ...CHORDS, vel: 0.68, to: 7 }),
        drums('tamb', STEPS, TAMB, { vel: 0.94, to: 7 }),
        hits('cast', [
          [78, 60, 0.72],
          [80, 60, 0.6],
          [82, 60, 0.62],
          [84, 60, 0.82],
        ]),
      ],
    },
  },
  form: ['pickup', 'A', 'B', 'trio', 'return', 'pans', 'tutti', 'turn'],
  loopFrom: 1,
};
