/**
 * Festa di ricotta • Cannoli siciliani.
 * Siciliana in F# minor. A dotted rocking figure, first over open fifths,
 * blossoms into an A-major street dance. The cello remembers the first
 * phrase under the returning clarinet. 68 bars of 6/8 on a sixteenth grid.
 */
import { arp, bass, comp, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const ROCK = `
 C#5:3 B4:1 A4:2 G#4:2 A4 B4 | A4:6 F#4:4 r:2 |
 B4:3 A4:1 G#4:2 F#4:2 G#4 A4 | G#4:4 C#4:2 E#4:3 F#4:1 G#4:2 |
 A4:3 G#4:1 F#4:2 B4:3 A4:1 G#4:2 | F#4:4 D4:2 A4:4 F#4:2 |
 G#4:3 A4:1 B4:2 G#4:2 E#4 C#4 | F#4:8@0.75 r:4 |
`;
const SHELL = `
 C#5:3 B4:1 A4:2 G#4:2 A4 B4 | A4:4 C#5:2 F#5:3 E5:1 D5:2 |
 C#5:3 D5:1 C#5:2 B4:2 A4 G#4 | {G#4}A4:6 E4:2 F#4 G#4 |
 A4:3 B4:1 C#5:2 D5:3 C#5:1 B4:2 | A4:4 F#4:2 D4:2 E4 F#4 |
 G#4:3 A4:1 B4:2 C#5:3 B4:1 G#4:2 | A4:8 r:4 |
`;
const A = 'F#m:12 D:12 Bm:12 C#7:12 F#m:6 Bm:6 D:12 C#7:12 F#m:12 ';
const B = 'F#m:12 D:12 A:6 E7:6 A:12 A:6 Bm:6 D:12 E7:12 A:12 ';
const GOLD = `
 E5:2 A4 C#5 E5:3 D5:1 C#5:2 | B4:2 G#4 B4 E5:3 F#5:1 E5:2 |
 D5:2 B4 D5 F#5:2 E5 D5 | C#5:6 A4:4 E5:2 |
 F#5:2 E5 D5 C#5:2 B4 A4 | G#4:4 B4:2 E5:4 G#4:2 |
 A4:2 C#5 E5 D5:2 B4 G#4 | A4:8 E4:2 G#4 |
`;
const C = 'A:12 E:12 Bm:12 A:12 D:12 E7:12 A:6 E7:6 A:12 ';
const STREET = `
 A4:3 C#5:1 E5:2 C#5:3 A4:1 E4:2 | F#4:4 A4:2 D5:3 C#5:1 B4:2 |
 E5:2 D5 C#5 B4:2 A4 G#4 | A4:6 r:4 E5:2 |
 F#5:3 E5:1 D5:2 A5:3 G#5:1 F#5:2 | E5:4 C#5:2 A4:4 B4:2 |
 C#5:2 A4 F#4 G#4:2 E4 G#4 | A4:6 E5:3 D5:1 C#5:2 |
`;
const D = 'A:12 D:12 E7:12 A:12 D:12 A:12 F#m:6 E7:6 A:6 A7:6 ';
const SUNSET = `
 D4:6 F#4:4 A4:2 | C#5:4 A4:2 E4:6 |
 G4:3 F#4:1 E4:2 B4:3 A4:1 G4:2 | F#4:6 D4:3 E4:1 F#4:2 |
 G4:4 B4:2 D5:4 B4:2 | A4:3 B4:1 A4:2 F#4:3 E4:1 D4:2 |
 E4:3 F#4:1 G4:2 E4:2 C#4 A3 | D4:8 r:4 |
`;
const E = 'D:12 A/C#:12 Em:12 D/F#:12 G:12 D:12 A7:12 D:12 ';
const CALL = `
 F#5:3 A5:1 F#5:2 D5:2 C#5 B4 | E5:3 G#5:1 E5:2 C#5:2 B4 A4 |
 D5:3 F#5:1 D5:2 B4:2 A4 G#4 | C#5:6 E5:6 |
 D5:4 A4:2 F#4:2 G#4 A4 | B4:4 D5:2 F#5:4 D5:2 |
 C#5:3 D5:1 C#5:2 B4:2 A4 G#4 | C#5:4 G#4:2 E#4:2 F#4 G#4 |
`;
const G = 'D:12 A:12 Bm:12 A:12 D:12 Bm:12 F#m:6 C#7:6 C#7:12 ';
const room = (n: number) => 'r:12 | '.repeat(n);
const HAND = { X: { v: 0.81, vr: [4, 5] }, x: { v: 0.55, vr: [0, 1] }, s: { v: 0.35, vr: [2, 3] } };
const LOW = { lo: 'E2', hi: 'B3', gate: 0.83, vel: 0.79 };
const FRAME = { lo: 'D3', hi: 'A4', n: 3, vel: 0.66, strum: 0.015 };
const DRIFT = { lo: 'B2', hi: 'E4', vel: 0.72, gate: 1.75 };
function rock(firm = false): Part[] {
  return [
    bass('low', firm ? 'b:4 5:2 8:4 a:2 | b:6 5:4 8:2' : 'b:5 r:1 5:4 a:2 | b:6 5:4 r:2', LOW),
    arp('gtr', firm ? '0:2 1 2 3 2 1 | 0 2 1 3 2 1' : '0:3 1:1 2:2 3:2 2 1 | 0:2 1 2 3:3 2:1 1:2', DRIFT),
    drums('tamb', firm ? 'X..sx.x.s.x.|X.x.s.x..ssx' : 'X...s.x...s.|x..ss.X...s.', HAND, { vel: firm ? 0.83 : 0.69 }),
  ];
}

export const cannoli: SongDef = {
  id: 'cannoli',
  bpm: 88,
  stepsPerBeat: 6,
  barSteps: 12,
  scale: 'F# minor',
  gainDb: 0.18,
  humanize: 0.0048,
  reverb: { rt60: 1.52, size: 1.05, damp: 0.48, predelay: 0.021, er: 0.32, hp: 247, lp: 7350, wet: 1.24 },
  channels: {
    reed: { inst: 'clarinet', gain: -2.92, pan: -0.07, send: 0.22 },
    fiddle: { inst: 'violin', gain: -6.26, pan: 0.09, send: 0.24 },
    acc: { inst: 'accordion', gain: -5.75, pan: -0.11, send: 0.19 },
    mand: { inst: 'mandolin', gain: -4.25, pan: 0.16, send: 0.21, tremSwell: 0.44 },
    gtr: { inst: 'guitar', gain: -7.35, pan: -0.28, send: 0.15, hum: 0.66 },
    harp: { inst: 'harp', gain: -7.32, pan: 0.34, send: 0.28 },
    cello: { inst: 'cello', gain: -4.6, pan: -0.04, send: 0.16 },
    air: { inst: 'strings', gain: -11.2, pan: 0.18, send: 0.29 },
    low: { inst: 'uprightBass', gain: -2.81, pan: 0, send: 0.06, hum: 0.43 },
    tamb: { inst: 'tamb', gain: -2.95, pan: 0.31, send: 0.16, hum: 0.48 },
    bell: { inst: 'triangle', gain: -9.32, pan: -0.33, send: 0.23 },
  },
  sections: {
    garden: {
      bars: 4,
      chords: 'F#m:12 F#m:12 D:12 C#7:12',
      parts: [
        mel(
          'gtr',
          'F#2:3 C#3:1 F#3:2 C#4:2 F#3 C#3 | F#2:3 C#3:1 F#3:2 C#4:2 F#3 C#3 | D3:2 A3 D4 F#4:3 D4:1 A3:2 | C#3:2 G#3 B3 E#4:3 B3:1 G#3:2 |',
          { vel: 0.8, gate: 1.85 },
        ),
        mel('mand', 'r:6 C#5:3 B4:1 A4:2 | G#4:3 A4:1 B4:2 A4~:6 | F#4:3 A4:1 D5:2 F#5~:6 | G#5:2 E#5 C#5 B4:2 G#4 E#4 |', { vel: 0.79 }),
        mel('cello', 'r:12 | F#3:6 C#3:6 | D3:6 A3:6 | G#3:4 E#3:2 C#3:6 |', { vel: 0.71 }),
        hits('bell', [[24, 60, 0.65, 4]]),
      ],
    },
    rock: {
      bars: 8,
      chords: A,
      parts: [
        mel('reed', ROCK, { vel: 0.84 }),
        mel(
          'mand',
          room(1) +
            'r:6 A4:3 C#5:1 D5:2 | ' +
            room(1) +
            'r:6 E#4:2 G#4 B4 | C#5:3 B4:1 A4:2 D5:3 C#5:1 B4:2 | A4~:6 r:6 | r:6 B4:2 G#4 E#4 | F#4:4 A4:2 C#5:3 B4:1 A4:2 |',
          { vel: 0.65 },
        ),
        ...rock(),
      ],
    },
    shell: {
      bars: 8,
      chords: B,
      parts: [
        mel('fiddle', SHELL, { vel: 0.81 }),
        mel(
          'cello',
          'A3:6 F#3:6 | D3:4 F#3:2 A3:6 | E3:6 G#3:6 | A3:6 r:6 | E3:6 F#3:6 | A3:6 F#3:6 | B3:6 G#3:6 | E3:4 A3:2 C#4:2 B3 A3 |',
          { vel: 0.61 },
        ),
        comp('harp', 'r:4 c:2 r:4 c:2', { ...FRAME, lo: 'A3', hi: 'B4', vel: 0.62 }),
        ...rock(),
      ],
    },
    gold: {
      bars: 8,
      chords: C,
      parts: [
        mel('mand', GOLD, { vel: 0.91, tremMin: 6 }),
        mel(
          'reed',
          'C#4:6 A3:6 | G#3:6 B3:6 | B3:6 D4:6 | E4:4 C#4:2 A3:4 C#4:2 | D4:3 E4:1 F#4:2 E4:3 D4:1 C#4:2 | B3:4 E4:2 G#4:4 B4:2 | C#5:4 A4:2 G#4:4 E4:2 | C#4:3 E4:1 A4:2 E4:4 r:2 |',
          { vel: 0.64 },
        ),
        hits('bell', [
          [0, 60, 0.69, 4],
          [42, 60, 0.54, 4],
          [48, 60, 0.65, 4],
          [84, 60, 0.61, 4],
        ]),
        ...rock(true),
      ],
    },
    street: {
      bars: 8,
      chords: D,
      parts: [
        mel('acc', STREET, { vel: 0.8 }),
        mel(
          'fiddle',
          room(2) + 'B4:2 G#4 E4 D4:2 E4 G#4 | A4:4 C#5:2 E5:2 A5 G#5 | A5:6 F#5:6 | C#5:4 E5:2 C#5:4 G#4:2 | A4:6 B4:6 | C#5:6 G4:6 |',
          { vel: 0.6 },
        ),
        comp('mand', "r:4 c':2 r:2 c':2 c':2 | r:4 c':2 r:4 c':2", { ...FRAME, lo: 'G3', hi: 'D5', vel: 0.53 }),
        ...rock(true),
      ],
    },
    sunset: {
      bars: 8,
      chords: E,
      parts: [
        mel('cello', SUNSET, { vel: 0.78 }),
        arp('harp', '0:2 1 2 3 4 2 | 0:2 1 2 4:3 3:1 2:2', { ...DRIFT, lo: 'D3', hi: 'D5', vel: 0.75 }),
        pad('air', { lo: 'D3', hi: 'F#4', n: 3, vel: 0.52 }),
        bass('low', 'b:6 5:6', { ...LOW, vel: 0.68 }),
        mel('mand', room(3) + 'r:6 A4:2 D5 F#5 | G5~:6 r:6 | F#5:3 E5:1 D5:2 A4:6 | C#5:3 D5:1 E5:2 G5:2 E5 A4 | D5~:6 F#5:2 E5 D5 |', {
          vel: 0.64,
        }),
      ],
    },
    call: {
      bars: 8,
      chords: G,
      parts: [
        mel('fiddle', CALL, { vel: 0.8 }),
        mel(
          'reed',
          'D4:4 A4:2 F#4:6 | C#4:4 E4:2 A4:6 | B3:4 F#4:2 D4:6 | E4:6 A4:2 G#4 A4 | F#4:3 A4:1 F#4:2 D4:4 r:2 | D4:4 F#4:2 B4:4 F#4:2 | A4:4 F#4:2 E#4:4 G#4:2 | E#4:6 r:6 |',
          { vel: 0.64 },
        ),
        arp('harp', '0:3 2:1 3:2 2:2 1 3', { lo: 'A3', hi: 'D5', vel: 0.6, gate: 1.65 }),
        ...rock(true),
      ],
    },
    fill: {
      bars: 8,
      chords: A,
      parts: [
        mel('reed', ROCK, { vel: 0.82 }),
        mel(
          'cello',
          'F#3:6 C#3:6 | r:6 C#4:3 B3:1 A3:2 | F#3:2 G#3 A3 B3:4 F#3:2 | E#3:6 C#3:6 | A3:6 D4:6 | D3:2 E3 F#3 A3:6 | C#4:3 B3:1 G#3:2 E#3:6 | F#3:6 C#3:6 |',
          { vel: 0.63 },
        ),
        mel('fiddle', room(4) + 'C#5:3 B4:1 A4:2 D5:3 C#5:1 B4:2 | A4:6 F#4:4 A4:2 | E#5:6 C#5:6 | A4:4 F#4:2 r:6 |', { vel: 0.6 }),
        ...rock(),
      ],
    },
    feast: {
      bars: 8,
      chords: A,
      parts: [
        mel(
          'acc',
          'F#4:2 A4 C#5 A4:3 B4:1 C#5:2 | D5:4 C#5:2 A4:4 F#4:2 | F#5:2 D5 B4 D5:3 C#5:1 B4:2 | G#4:6 E#4:3 F#4:1 G#4:2 | A4:3 B4:1 C#5:2 D5:3 C#5:1 B4:2 | A4:2 F#4 D4 A4:3 B4:1 C#5:2 | B4:3 A4:1 G#4:2 E#4:2 C#4 G#4 | F#4:8 r:4 |',
          { vel: 0.8 },
        ),
        mel('mand', ROCK, { vel: 0.61, tremMin: 6 }),
        hits('bell', [
          [0, 60, 0.62, 4],
          [36, 60, 0.58, 4],
          [84, 60, 0.69, 4],
        ]),
        ...rock(true),
      ],
    },
  },
  form: ['garden', 'rock', 'shell', 'gold', 'street', 'sunset', 'call', 'fill', 'feast'],
  loopFrom: 1,
};
