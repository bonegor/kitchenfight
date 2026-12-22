/**
 * Verde mortaio • Trofie al pesto.
 * Six eighths, two different ways of hearing them. The pestle turns twice,
 * the bowl answers three times. The winds exchange the two rhythms at the
 * halfway point. Bb major • G minor • Eb major. 84 bars.
 */
import { arp, bass, comp, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const LEAF = `
 D5:2 F5:1 G5:2 F5:1 | {Eb5}D5:3 Bb4:2 F4:1 | G4:1 Bb4 D5 C5:2 Bb4:1 | A4:3 F4:1 G4 A4 |
 Bb4:2 D5:1 F5:2 D5:1 | G5:3 Eb5:2 Bb4:1 | C5:1 D5 Eb5 D5 C5 A4 | Bb4:4 r:2 |
`;
const TURN = `
 D5:2 F5:1 G5:2 F5:1 | D5:1 Eb5 F5 D5:2 Bb4:1 | G4:2 D5:1 C5:2 Bb4:1 | A4:3 C5:2 F5:1 |
 D5:2 F5:2 G5:2 | Eb5:2 G5:2 Bb5:2 | A5:2 G5:2 F5:2 | D5:4 r:2 |
`;
const A = 'Bb:6 Bb/D:6 Gm:6 F:6 Bb:6 Eb:6 F7:6 Bb:6 ';
const B = 'Bb:6 Bb/D:6 Gm:6 F:6 Bb/D:6 Eb:6 F:6 D7:6 ';
const NUT = `
 G4:2 Bb4:2 D5:2 | A4:2 F#4:2 D4:2 | Eb4:2 G4:2 Bb4:2 | F4:4 r:2 |
 G4:2 Eb4:2 C4:2 | Bb3:2 D4:2 G4:2 | A4:1 G4 F#4 D4 F#4 A4 | Bb4:3 G4:3 |
`;
const SHADE = `
 Bb4:3 D5:2 G5:1 | F#5:2 D5:1 A4:2 F#4:1 | G4:2 Bb4:1 Eb5:2 D5:1 | C5:3 A4:1 Bb4 C5 |
 D5:3 Bb4:2 G4:1 | Eb5:3 C5:1 Bb4 A4 | A4:1 Bb4 C5 A4 F#4 D4 | G4:3 r:3 |
`;
const C = 'Gm:6 D7:6 Eb:6 Bb/D:6 Cm:6 Gm/Bb:6 D7:6 Gm:6 ';
const D = 'Gm:6 D7:6 Eb:6 F7:6 Gm:6 Cm:6 D7:6 Gm:6 ';
const SUN = `
 Bb4:2 C5:1 G5:3 | F5:2 Eb5:1 D5:3 | C5:2 D5:1 Eb5:2 G5:1 | Bb5:4 G5:1 F5 |
 Eb5:3 C5:2 G4:1 | Ab4:1 C5 Eb5 G5:2 F5:1 | Eb5:2 D5:1 C5:2 D5:1 | Eb5:4 r:2 |
`;
const SEA = `
 G4:3 Eb4:2 Bb3:1 | F4:3 D4:2 Bb3:1 | Eb4:3 C4:3 | G4:2 Bb4:1 G4:1 F4 Eb4 |
 C4:2 Eb4:1 Ab4:2 G4:1 | F4:2 C4:1 F4:1 G4 Ab4 | Bb4:2 G4:1 F4:2 D4:1 | Eb4:3 Bb3:3 |
`;
const E = 'Eb:6 Bb/D:6 Cm:6 Eb/Bb:6 Ab:6 Fm7:6 Bb7:6 Eb:6 ';
const FRESH = `
 F5:2 D5:1 Bb4:2 F4:1 | G4:2 Bb4:1 G5:3 | Eb5:2 C5:1 A4:2 F4:1 | D5:4 Bb4:2 |
 G5:2 Eb5:2 Bb4:2 | A4:2 C5:2 F5:2 | G5:1 F5 Eb5 D5 C5 A4 | Bb4:4 r:2 |
`;
const LAST = 'Bb:6 Gm:6 F7:6 Bb:6 Eb:6 F:6 F7:6 Bb:6 ';
const room = (n: number) => 'r:6 | '.repeat(n);
const HAND = { X: { v: 0.83 }, x: { v: 0.61 }, s: { v: 0.42 } };
const WEIGHT = { lo: 'Eb2', hi: 'Bb3', vel: 0.76, gate: 0.8 };
const PLUCK = { lo: 'D3', hi: 'G4', vel: 0.65, n: 3, strum: 0.007 };
const LIFT = { lo: 'Bb3', hi: 'D5', gate: 1.55, vel: 0.63 };

function grind(swap = false, vol = 1): Part[] {
  const two = 'X..x..|X..x.s|X..x..|X..xxs';
  const three = 'x.s.x.|x.s.x.|x.s.x.|x.x.x.';
  return [
    drums('stone', swap ? three : two, HAND, { vel: vol }),
    drums('pestle', swap ? two : three, HAND, { vel: vol * 0.81 }),
    drums('seeds', 'X..s.x|x.sx.s', HAND, { vel: vol * 0.72 }),
  ];
}
function dance(swap = false): Part[] {
  return [
    ...grind(swap),
    bass('bass', swap ? 'b:2 5:2 8:2 | b:2 5:2 a:2' : 'b:3 5:2 a:1 | b:3 5:3', WEIGHT),
    comp('pizz', swap ? "r:1 c':1 r:1 c':1 r:1 c':1" : "r:2 c':1 r:2 c':1 | r:1 c':1 c':1 r:2 c':1", PLUCK),
  ];
}

export const pesto: SongDef = {
  id: 'pesto',
  bpm: 106,
  stepsPerBeat: 3,
  barSteps: 6,
  scale: 'Bb major',
  humanize: 0.004,
  gainDb: -0.01,
  reverb: { rt60: 1.4, size: 1.04, damp: 0.45, predelay: 0.02, er: 0.34, hp: 255, lp: 8100, wet: 1.23 },
  channels: {
    air: { inst: 'flute', gain: -4.17, pan: -0.07, send: 0.22 },
    pipe: { inst: 'oboe', gain: -3.5, pan: 0.08, send: 0.21 },
    green: { inst: 'violin', gain: -6.04, pan: -0.02, send: 0.23 },
    cello: { inst: 'cello', gain: -5.8, pan: -0.15, send: 0.19 },
    strings: { inst: 'strings', gain: -11.9, pan: 0.2, send: 0.27 },
    harp: { inst: 'harp', gain: -6.1, pan: 0.31, send: 0.29 },
    bass: { inst: 'uprightBass', gain: -2.32, pan: 0, send: 0.07, hum: 0.45 },
    pizz: { inst: 'pizz', gain: -6.75, pan: -0.29, send: 0.13, hum: 0.52 },
    light: { inst: 'glock', gain: -9.18, pan: -0.25, send: 0.21 },
    stone: { inst: 'woodblock', gain: -8.75, pan: 0.17, send: 0.16, hum: 0.48 },
    pestle: { inst: 'claves', gain: -7.95, pan: -0.26, send: 0.14, hum: 0.5 },
    seeds: { inst: 'shaker', gain: -5.54, pan: 0.38, send: 0.13, hum: 0.45 },
  },
  sections: {
    table: {
      bars: 4,
      chords: 'Bb:6 Bb:6 Eb:6 F7:6',
      parts: [
        ...grind(),
        mel('pizz', 'Bb2:2 F3:2 D4:2 | Bb3:2 D4:2 F4:2 | Eb3:2 Bb3:2 G4:2 | F3:2 C4:2 A4:2 |', { vel: 0.78 }),
        mel('air', 'r:6 | r:3 D5:1 F5 G5 | Bb5:2 G5:1 Eb5:2 Bb4:1 | A4:2 F4:1 A4:1 Bb4 C5 |', { vel: 0.76 }),
        hits('light', [
          [12, 'Bb5', 0.6, 3],
          [15, 'Eb6', 0.49, 3],
          [18, 'C6', 0.6, 3],
        ]),
      ],
    },
    basil: {
      bars: 8,
      chords: A,
      parts: [
        mel('air', LEAF, { vel: 0.84 }),
        mel('pipe', room(1) + 'r:3 D4:1 F4 Bb4 | G4:3 r:3 | r:3 F4:1 G4 A4 | D4:3 F4:3 | Eb4:3 G4:3 | A4:3 F4:3 | D4:2 F4:2 Bb4:2 |', {
          vel: 0.6,
        }),
        arp('harp', '0:2 1:2 2:2 | 3:2 2:2 1:2', LIFT),
        ...dance(),
      ],
    },
    salt: {
      bars: 8,
      chords: B,
      parts: [
        mel('green', TURN, { vel: 0.79 }),
        mel('air', room(3) + 'r:3 A5:2 C6:1 | F5:2 D5:2 Bb4:2 | Bb5:2 Eb5:2 G5:2 | F5:2 C5:2 A4:2 | A4:3 D5:1 C5 A4 |', { vel: 0.64 }),
        arp('harp', '0:1 1 2 3 2 1', { ...LIFT, lo: 'G3' }),
        hits('light', [
          [24, 'Bb5', 0.59, 2],
          [26, 'D6', 0.51, 2],
          [28, 'F6', 0.58, 2],
          [36, 'C6', 0.52, 2],
          [38, 'A5', 0.51, 2],
          [40, 'F5', 0.57, 2],
        ]),
        ...dance(),
      ],
    },
    nuts: {
      bars: 8,
      chords: C,
      parts: [
        mel('pipe', NUT, { vel: 0.8 }),
        mel('cello', 'G3:3 D3:3 | F#3:3 A3:3 | G3:3 Eb3:3 | D3:3 Bb2:1 C3 D3 | Eb3:3 G3:3 | D3:3 Bb2:1 C3 D3 | F#3:3 A3:3 | G3:4 r:2 |', {
          vel: 0.63,
        }),
        ...dance(true),
      ],
    },
    shade: {
      bars: 8,
      chords: D,
      parts: [
        mel('air', SHADE, { vel: 0.83 }),
        mel(
          'green',
          'G4:2 Bb4:2 D5:2 | A4:2 F#4:2 D4:2 | Eb4:2 G4:2 Bb4:2 | F4:2 A4:2 F4:2 | G4:4 D4:2 | G4:2 Eb4:2 C4:2 | D4:3 F#4:3 | G4:4 r:2 |',
          { vel: 0.65 },
        ),
        comp('harp', 'c:2 r:1 c:2 r:1', { ...PLUCK, vel: 0.72, strum: 0.026 }),
        ...dance(true),
      ],
    },
    grind: {
      bars: 8,
      chords: 'Gm:6 D7:6 Gm:6 D7:6 Gm:6 Cm:6 Fm:6 Bb7:6',
      parts: [
        ...grind(true, 1.08),
        mel(
          'pizz',
          'G2:3 D3:3 | F#2:3 D3:3 | G2:2 Bb2:2 D3:2 | F#2:2 A2:2 D3:2 | G2:3 D3:3 | C3:2 Eb3:2 G3:2 | F3:3 C4:3 | Bb2:2 F3:2 Bb3:2 |',
          { vel: 0.82 },
        ),
        mel('light', room(2) + 'Bb5:2 G5:2 D5:2 | A5:2 F#5:2 D5:2 | G5:3 r:3 | Eb5:2 G5:2 C6:2 | Ab5:3 F5:3 | F5:3 D5:3 |', { vel: 0.6 }),
        mel('pipe', room(4) + 'D4:3 G4:3 | G4:2 C5:2 G4:2 | Ab4:3 F4:3 | D4:2 F4:2 Ab4:2 |', { vel: 0.79 }),
        arp('harp', '0:1 1 2 3 4 5 | 4 3 2 1 2 3', { ...LIFT, from: 6 }),
      ],
    },
    sea: {
      bars: 8,
      chords: E,
      parts: [
        mel('cello', SEA, { vel: 0.79 }),
        mel('air', room(1) + 'r:3 Bb5:1 Ab5 F5 | G5:4 r:2 | r:3 Eb5:1 F5 G5 | Ab5:4 G5:2 | F5:3 Eb5:2 C5:1 | D5:3 F5:3 | G5:4 r:2 |', {
          vel: 0.64,
        }),
        arp('harp', '0:1 1 2 3 2 1 | 0 1 2 4 3 2', { ...LIFT, lo: 'C3', vel: 0.7 }),
        bass('bass', 'b:4 5:2', { ...WEIGHT, vel: 0.68 }),
        pad('strings', { lo: 'Eb3', hi: 'Bb4', n: 3, vel: 0.52 }),
        ...grind(false, 0.61),
      ],
    },
    sun: {
      bars: 8,
      chords: E,
      parts: [
        mel('green', SUN, { vel: 0.81 }),
        mel('pipe', SEA, { vel: 0.62 }),
        arp('harp', '0:1 1 2 3 4 3 | 2 3 2 1 2 1', { ...LIFT, lo: 'Eb3', vel: 0.64 }),
        ...dance(),
      ],
    },
    oil: {
      bars: 8,
      chords: 'Eb:6 Gm:6 F:6 Bb:6 Gm:6 Cm:6 C7:6 F7:6',
      parts: [
        mel(
          'pipe',
          'G4:3 Bb4:3 | D5:2 Bb4:1 G4:3 | F4:3 A4:3 | Bb4:4 r:2 | D5:3 Bb4:2 G4:1 | C5:2 Eb5:1 G5:3 | E5:2 C5:2 G4:2 | A4:2 F4:1 G4:1 A4 C5 |',
          { vel: 0.77 },
        ),
        mel(
          'air',
          'Bb5:2 G5:2 Eb5:2 | G5:2 D5:2 Bb4:2 | C5:2 A4:2 F4:2 | D5:2 F5:2 Bb5:2 | G5:2 D5:2 Bb4:2 | Eb5:3 C5:3 | C5:2 G4:2 E4:2 | F4:3 r:3 |',
          { vel: 0.72 },
        ),
        ...dance(true),
      ],
    },
    return: {
      bars: 8,
      chords: A,
      parts: [
        mel('green', LEAF, { vel: 0.77 }),
        mel(
          'pipe',
          'Bb4:2 D5:1 Eb5:2 D5:1 | Bb4:3 F4:2 D4:1 | Eb4:1 G4 Bb4 A4:2 G4:1 | F4:3 C4:1 D4 F4 | D4:2 F4:1 D5:2 Bb4:1 | Bb4:3 G4:2 Eb4:1 | A4:1 Bb4 C5 Bb4 A4 F4 | F4:4 r:2 |',
          { vel: 0.65 },
        ),
        arp('harp', '0:2 1:2 3:2 | 2:2 1:2 0:2', LIFT),
        ...dance(),
      ],
    },
    trofie: {
      bars: 8,
      chords: LAST,
      parts: [
        mel('air', FRESH, { vel: 0.83 }),
        mel(
          'cello',
          'Bb3:3 D4:3 | Bb3:2 G3:1 D3:3 | A3:3 C4:3 | Bb3:4 r:2 | Eb4:2 Bb3:2 G3:2 | F3:2 A3:2 C4:2 | A3:2 Bb3:1 A3:2 F3:1 | D3:3 F3:3 |',
          { vel: 0.65 },
        ),
        mel('light', room(4) + 'G5:2 Eb5:2 Bb4:2 | C5:2 F5:2 A5:2 | F5:3 C6:3 | Bb5:4 r:2 |', { vel: 0.59 }),
        ...dance(),
        comp('harp', 'c:2 r:1 c:2 r:1', { ...PLUCK, strum: 0.023, vel: 0.63 }),
      ],
    },
  },
  form: ['table', 'basil', 'salt', 'nuts', 'shade', 'grind', 'sea', 'sun', 'oil', 'return', 'trofie'],
  loopFrom: 1,
};
