/**
 * L’ultimo caffè — an original café waltz for Tiramisù in Treviso.
 * A five-note call (D, A, B♭, A, G) leans into the flat sixth. After the
 * turn into F it comes back upside down in the left hand of the piano.
 * The celesta and triangle play the clinks of two espresso cups. Every
 * fourth turn, the dancers get a little space where the third beat was.
 */
import { arp, bass, comp, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const rest = (bars: number) => 'r:12 | '.repeat(bars);
const CALL = `
 D4!:4 A4:3 Bb4:1 A4:2 G4:2 | F4:6 D4:2 F4:2 A4:2 |
 Bb4:6 A4:2 G4:2 D4:2 | E4:4 {D4}C#4:4 r:2 A3:2 |
 D4:4 F4:3 E4:1 D4:2 E4:2 | F4:4 A4:4 C5!:4 |
 Bb4:3 A4:1 G4:4 C#4:4 | D4:6 r:2 A3:2 C#4:2 |
`;
const CALL_CH = 'Dm:12 | Bb:12 | Gm:12 | A7:12 | Dm:12 | F/A:12 | Em7b5:4 A7:8 | Dm:12 | ';
const REPLY = `
 D4!:4 A4:3 Bb4:1 A4:2 G4:2 | {F4}A4:6 D5:2 C5:2 A4:2 |
 Bb4:4 D5:4 F5:3 E5:1 | E5:4 C#5:6 A4:2 |
 D5:6 C5:2 Bb4:2 A4:2 | G4:6 A4:2 Bb4:2 D5:2 |
 C5:4 Bb4:4 E4:4 | F4!:6 r:2 C4:2 E4:2 |
`;
const REPLY_CH = 'Dm:12 | Dm/C:12 | Bb:12 | A7:12 | Dm:12 | Gm:12 | C7:12 | F:8 C7:4 | ';
const CLOSE = `
 D4!:4 A4:3 Bb4:1 A4:2 G4:2 | F4:4 A4:2 D5:2 C5:2 A4:2 |
 Bb4:4 D5:4 F5:3 E5:1 | E5:6 C#5:2 A4:2 G4:2 |
 F4:4 D4:4 F4:2 A4:2 | Bb4:6 A4:2 G4:2 F4:2 |
 E4:4 G4:4 {D4}C#4:4 | D4:8 r:4 |
`;
const CLOSE_CH = 'Dm:12 | Dm/C:12 | Bb:12 | A7:12 | Dm/F:12 | Gm:12 | A7:12 | Dm:12 | ';

const TERRACE = `
 F4:2 G4:2 A4:4 C5:4 | F5!:6 E5:2 D5:2 C5:2 |
 Bb4:3 A4:1 G4:4 D5:4 | C5:6 A4:2 F4:4 |
 {G4}A4:4 C5:4 F5:4 | E5:6 A4:2 C#5:4 |
 D5:4 F5:3 E5:1 D5:2 C5:2 | C5:4 Bb4:4 r:2 E4:2 |
`;
const TERRACE_CH = 'F:12 | Dm:12 | Gm:12 | F/A:12 | F:12 | A7:12 | Dm:12 | C7:12 | ';
const DANCE = `
 F4:2 G4:2 A4:4 C5:4 | {E5}F5!:4 A5:3 G5:1 F5:2 E5:2 |
 D5:4 Bb4:4 F4:4 | A4:6 C5:2 F5:4 |
 G5:4 F5:4 E5:4 | D5:4 C5:4 Bb4:2 A4:2 |
 G4:4 Bb4:4 D5:3 C#5:1 | C#5:6 r:2 E4:2 A4:2 |
`;
const DANCE_CH = 'F:12 | F/A:12 | Bb:12 | F/A:12 | C7:12 | Bb:12 | Em7b5:8 A7:4 | A7:12 | ';
// Invert the opening contour against the right hand, then walk into the dominant.
const LEFT = `
 A3:4 D3:3 C3:1 D3:2 E3:2 | F3:4 A3:4 F3:4 |
 G3:4 Bb3:4 G3:4 | A3:4 C4:4 A3:4 |
 C4:4 F3:3 E3:1 F3:2 G3:2 | A3:4 E3:4 G3:4 |
 F3:4 A3:4 D4:4 | E3:4 G3:4 C4:4 |
`;
const ECHO = `
 r:12 | r:4 D5':2 F5':2 A5:4 |
 r:12 | r:4 E5':2 G5':2 A5:4 |
 r:12 | r:12 |
 r:12 | r:4 F5':2 E5':2 D5:4 |
`;
const LOW = `
 D3:6 F3:2 A3:2 C4:2 | Bb3:4 A3:4 F3:4 |
 G3:2 A3:2 Bb3:4 D4:4 | C#4:6 G3:2 E3:4 |
 F3:4 A3:4 D4:4 | Bb3:6 A3:2 G3:4 |
 E3:4 G3:4 Bb3:2 D4:2 | C#4:4 A3:4 r:4 |
`;
const CUPS = [
  [12, 60, 0.64],
  [16, 60, 0.51],
  [60, 60, 0.6],
  [64, 60, 0.48],
  [108, 60, 0.62],
  [112, 60, 0.52],
  [180, 60, 0.69],
] as [number, number, number][];
const PULSE = 'X.....s.x.s. | X...s.x...s. | X.....s.x.s. | X...x.s.....';
const BRUSH = { X: { v: 0.72, vr: [0, 1] }, x: { v: 0.56, vr: [1, 2] }, s: { v: 0.41, vr: [2, 3] } };
const BASS = { lo: 'E2', hi: 'B3', gate: 0.8, vel: 0.82 };
const KEYS = { lo: 'C3', hi: 'E4', vel: 0.66, n: 3, strum: 0.013, gate: 0.65 };
const STRINGS = { lo: 'F3', hi: 'F4', n: 3, vel: 0.48 };
const WALTZ = "r:4 c:4 c?':4 | r:4 c:4 c?':4 | r:4 c:4 c?':4 | r:4 c:4 r:4";
function turning(full: boolean): Part[] {
  return [
    bass('bass', "1:8 5-':4 | 1:6 r:2 a:4 | 1:8 5-':4 | 1:8 r:4", BASS),
    comp('piano', WALTZ, { ...KEYS, vel: full ? 0.68 : 0.61 }),
    comp('pizz', "c':4 r:6 c?':2 | r:4 c':4 r:4", { lo: 'C4', hi: 'D5', n: 2, vel: 0.66, from: full ? 0 : 4 }),
    drums('shaker', PULSE, BRUSH, { vel: full ? 0.91 : 0.77 }),
    hits('cup', CUPS),
    pad('strings', { ...STRINGS, from: full ? 4 : 8, to: 15 }),
  ];
}
function outside(full: boolean): Part[] {
  return [
    bass('bass', '1:6 5-:2 3:4 | 1:8 5:4', BASS),
    comp('pizz', WALTZ, { lo: 'F3', hi: 'C5', n: 3, vel: 0.71 }),
    mel('piano', LEFT, { vel: 0.71, gate: 0.8 }),
    arp('piano', '0:4 1:2 2:2 3:2 2:2', { lo: 'C3', hi: 'E4', from: 8, vel: 0.65 }),
    drums('shaker', PULSE, BRUSH, { vel: 0.97, to: 15 }),
    hits('cup', [
      [0, 60, 0.69],
      [48, 60, 0.68],
      [96, 60, 0.75],
      [144, 60, 0.63],
      [172, 60, 0.6],
    ]),
    pad('strings', { ...STRINGS, from: full ? 0 : 8, to: 15, vel: 0.5 }),
  ];
}
export const dolci: SongDef = {
  id: 'dolci',
  bpm: 162,
  stepsPerBeat: 4,
  barSteps: 12,
  scale: 'D minor',
  humanize: 0.0055,
  gainDb: 0.8,
  reverb: { rt60: 1.55, size: 0.91, damp: 0.48, predelay: 0.018, er: 0.38, hp: 255, lp: 7500, wet: 1.26 },
  channels: {
    clar: { inst: 'clarinet', gain: -3.3, pan: 0.12, send: 0.23 },
    acc: { inst: 'accordionDry', gain: -4.8, pan: -0.17, send: 0.21 },
    bells: { inst: 'celesta', gain: -7.9, pan: 0.22, send: 0.29 },
    piano: { inst: 'piano', gain: -6.6, pan: -0.25, send: 0.15, hum: 0.74 },
    cello: { inst: 'cello', gain: -3.9, pan: 0.09, send: 0.19 },
    strings: { inst: 'strings', gain: -10.3, pan: -0.05, send: 0.23 },
    pizz: { inst: 'pizz', gain: -8.5, pan: 0.36, send: 0.16, hum: 0.66 },
    bass: { inst: 'uprightBass', gain: -3.7, pan: 0, send: 0.06, hum: 0.5 },
    shaker: { inst: 'shaker', gain: -4.7, pan: -0.39, send: 0.11, hum: 0.47 },
    cup: { inst: 'triangle', gain: -9.9, pan: 0.38, send: 0.25, hum: 0.42 },
  },
  sections: {
    pour: {
      bars: 4,
      chords: 'Dm:12 | Bb:12 | Em7b5:12 | A7:12 |',
      parts: [
        mel('bells', 'D5:4 A5:3 Bb5:1 A5:2 G5:2 | F5:6 D5:2 F5:2 A5:2 | Bb5:4 E5:4 G5:4 | C#5:4 r:8 |', { vel: 0.78 }),
        arp('piano', '0:4 1:2 2:2 3:4', { lo: 'D3', hi: 'F4', vel: 0.74 }),
        mel('bass', 'D3:8 r:4 | Bb2:8 r:4 | E2:8 r:4 | A2!:4 r:8 |', { vel: 0.82 }),
        mel('clar', rest(3) + 'r:4 E4:3 D4:1 C#4:2 A3:2 |', { vel: 0.78 }),
        hits('cup', [
          [0, 60, 0.7],
          [12, 60, 0.6],
          [16, 60, 0.46],
          [36, 60, 0.65],
        ]),
      ],
    },
    tables: {
      bars: 16,
      chords: CALL_CH + REPLY_CH,
      parts: [
        ...turning(false),
        mel('clar', CALL, { vel: 0.88, gate: 0.95 }),
        mel('acc', rest(8) + REPLY, { vel: 0.85 }),
        mel('bells', ECHO, { vel: 0.68 }),
        mel(
          'cello',
          rest(8) +
            'F3:8 A3:4 | F3:6 E3:2 D3:4 | D3:4 F3:4 Bb3:4 | A3:6 G3:2 E3:4 | F3:8 A3:4 | D4:6 C4:2 Bb3:4 | E3:6 G3:2 Bb3:4 | A3:6 r:6 |',
          { vel: 0.62 },
        ),
      ],
    },
    terrace: {
      bars: 16,
      chords: TERRACE_CH + DANCE_CH,
      parts: [
        ...outside(false),
        mel('acc', TERRACE, { vel: 0.83 }),
        mel('clar', rest(8) + DANCE, { vel: 0.83 }),
        mel('bells', rest(4) + "r:8 A5':2 C6':2 | E6:6 r:6 | r:12 | G5:4 E5:4 C5:4 |", { vel: 0.71 }),
        mel(
          'acc',
          rest(8) +
            'A3:4 C4:4 F4:4 | C4:6 A3:2 C4:4 | D4:4 F4:4 Bb4:4 | C4:8 A3:4 | E4:6 G4:2 C5:4 | Bb4:6 F4:2 D4:4 | E4:4 G4:4 A4:4 | E4:6 r:6 |',
          { vel: 0.59 },
        ),
      ],
    },
    moon: {
      bars: 8,
      chords: 'Dm:12 | Bb:12 | Gm:12 | A7:12 | Dm:12 | Gm:12 | Em7b5:12 | A7:12',
      parts: [
        mel('cello', LOW, { vel: 0.89 }),
        arp('piano', '0:4 1:2 2:2 3:2 2:2', { lo: 'F3', hi: 'Bb4', vel: 0.65 }),
        mel('bells', ECHO, { vel: 0.74 }),
        bass('bass', '1:6 r:6', { ...BASS, vel: 0.73, from: 4 }),
        mel('clar', rest(4) + 'A4:8 F4:4 | D4:4 F4:4 G4:4 | Bb4:6 A4:2 G4:4 | E4:4 r:2 A3:2 B3:2 C#4:2 |', { vel: 0.72 }),
        drums('shaker', PULSE, BRUSH, { from: 4, vel: 0.72 }),
      ],
    },
    velvet: {
      bars: 16,
      chords: CALL_CH + CLOSE_CH,
      parts: [
        ...turning(true),
        mel('acc', CALL, { vel: 0.84 }),
        mel('clar', rest(8) + CLOSE, { vel: 0.87 }),
        mel('bells', CALL, { oct: 1, vel: 0.58, plain: true, minDur: 3 }),
        mel('cello', rest(8) + LOW.split('|').slice(0, 6).join('|') + ' | G3:6 E3:2 A3:4 | D3:8 r:4 |', { vel: 0.64 }),
      ],
    },
    window: {
      bars: 4,
      chords: 'Dm:12 | Gm:12 | C7:12 | C7:12',
      parts: [
        mel('piano', 'D4:4 A4:3 Bb4:1 A4:2 G4:2 | G4:6 D4:2 F4:2 G4:2 | E4:4 G4:3 A4:1 Bb4:4 | G4:4 r:8 |', { vel: 0.9 }),
        mel('bells', "r:12 | r:12 | r:12 | C5:4 E5':2 G5':2 Bb5:4 |", { vel: 0.78 }),
        bass('bass', '1:8 r:4', BASS),
        comp('pizz', WALTZ, { lo: 'C3', hi: 'F4', n: 3, vel: 0.74 }),
        hits('cup', [[36, 60, 0.73]]),
      ],
    },
    dancers: {
      bars: 16,
      chords: TERRACE_CH + DANCE_CH,
      parts: [
        ...outside(true),
        mel('clar', TERRACE, { vel: 0.86 }),
        mel('acc', rest(8) + DANCE, { vel: 0.85 }),
        mel('bells', TERRACE, { oct: 1, plain: true, minDur: 4, vel: 0.56 }),
        mel(
          'cello',
          rest(8) +
            'A3:8 C4:4 | F4:4 E4:4 C4:4 | D4:6 C4:2 Bb3:4 | A3:4 C4:4 F4:4 | E4:6 D4:2 C4:4 | D4:4 F4:4 Bb3:4 | E3:6 G3:2 A3:4 | A3:6 r:6 |',
          { vel: 0.71 },
        ),
        mel('clar', rest(14) + 'E4:4 G4:4 Bb4:4 | A4:4 G4:2 E4:2 C#4:2 A3:2 |', { vel: 0.75 }),
      ],
    },
  },
  form: ['pour', 'tables', 'terrace', 'moon', 'velvet', 'window', 'dancers'],
  loopFrom: 1,
};
