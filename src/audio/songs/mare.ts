/**
 * Vento di mare — a 12/8 song for the two coastal kitchens.
 * The skiff rocks in fours. The flute phrases across it in threes, to the
 * long line of the returning tide, with the cello climbing underneath.
 * The second time around a brass horn takes the lower answer.
 */
import { arp, bass, comp, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const rest = (bars: number) => 'r:12 | '.repeat(bars);
const TIDE = `
 F#5:4 E5:1 D5:1 A4:3 F#4:2 A4:1 | B4:4 D5:2 C#5:3 A4:3 |
 B4:2 A4:1 G4:2 B4:1 E5:3 D5:2 B4:1 | C#5:6 r:3 A4:2 B4:1 |
 D5:4 E5:1 F#5:1 A5:3 F#5:2 D5:1 | {B4}C#5:3 B4:2 A4:1 F#4:4 A4:2 |
 B4:3 D5:2 B4:1 G4:2 A4:1 C#5:2 B4:1 | A4:6 r:2 A4:1 D5:2 E5:1 |
`;
const TIDE_CH = 'D:12 | Gmaj7:6 A:6 | Em7:12 | A7:12 | D:12 | F#m7:12 | G:6 A7:6 | D:9 A7:3 | ';
const OARS = `
 D3:3 A2:3 F#3:3 A3:2 F#3:1 | G3:4 B3:2 A3:3 E3:3 |
 E3:3 B2:3 D3:2 E3:1 G3:3 | A3:3 G3:3 E3:3 C#3:3 |
 D3:3 F#3:3 A3:3 D4:2 A3:1 | C#4:3 B3:2 A3:1 F#3:4 D3:2 |
 G3:3 B3:3 A3:3 C#3:3 | D3:4 A3:2 F#3:3 E3:3 |
`;
const GULLS = `
 A4:3 D5:2 A4:1 F#4:3 E4:3 | D4:2 G4:1 B4:3 A4:3 E4:3 |
 G4:3 B4:2 G4:1 D4:3 E4:3 | A4:2 G4:1 E4:3 C#4:3 E4:3 |
 F#4:3 A4:2 D5:1 F#5:3 D5:3 | A4:3 F#4:2 E4:1 C#4:3 A3:3 |
 G3:3 B3:3 E4:3 G4:3 | F#4:3 A4:3 D4:3 r:3 |
`;
const SAIL = `
 F#5:3 D5:3 E5:2 D5:1 A4:2 D5:1 | B4:6 r:2 B4:1 D5:2 F#5:1 |
 A5!:3 G5:2 F#5:1 E5:3 D5:3 | C#5:4 A4:2 E5:2 D5:1 C#5:2 A4:1 |
 B4:6 {A4}B4:2 D5:1 G5:3 | F#5:2 E5:1 D5:3 A4:3 D5:3 |
 C#5:3 E5:2 C#5:1 F#5:2 E5:1 D5:2 C#5:1 | F#4!:6 r:3 F#4:2 A#4:1 |
`;
const SAIL_CH = 'D:12 | Bm:12 | G:6 Em7:6 | A:12 | Gmaj7:12 | D/F#:12 | C#m7b5:6 F#7:6 | F#7:12 | ';
const STORM = `
 B4:2 F#4:1 D4:3 F#4:3 B4:2 C#5:1 | D5:4 C#5:2 B4:2 G4:1 D4:3 |
 E4:2 G4:1 B4:3 E5:3 D5:2 B4:1 | A#4:4 F#4:2 C#5:3 A#4:3 |
 B4:2 D5:1 F#5:3 D5:2 C#5:1 B4:3 | G5:3 F#5:2 E5:1 D5:2 B4:1 G4:3 |
 F#4:2 G4:1 A4:2 B4:1 D5:2 C#5:1 B4:2 A4:1 | E5:4 C#5:2 A4:3 r:3 |
`;
const STORM_CH = 'Bm:12 | G:12 | Em:12 | F#7:12 | Bm:12 | G:12 | D:6 Em7:6 | A7:12 | ';
const DEEP = `
 B2:3 D3:3 F#3:2 G3:1 F#3:3 | G3:3 A3:3 B3:4 A3:2 |
 G3:3 E3:3 B2:3 D3:2 E3:1 | F#3:6 C#3:3 A#2:3 |
 B2:2 C#3:1 D3:3 F#3:3 B3:3 | D4:3 B3:3 G3:3 B3:2 A3:1 |
 F#3:3 D3:3 E3:2 G3:1 B3:3 | A3:2 B3:1 C#4:3 E4:2 D4:1 C#4:3 |
`;
const QUAY = `
 D5:3 A4:2 F#4:1 E4:3 F#4:3 | B4:2 A4:1 B4:2 D5:1 E5:6 |
 F#5:3 E5:3 C#5:3 A4:2 C#5:1 | D5:6 r:3 D5:2 F#5:1 |
 G5:4 F#5:1 E5:1 B4:2 D5:1 E5:3 | F#5:2 E5:1 D5:3 B4:2 A4:1 F#4:3 |
 G4:3 A4:2 B4:1 D5:3 E5:3 | A4:3 C#5:2 E5:1 A5!:4 G5:2 |
`;
const QUAY_CH = 'D:6 Dmaj7:6 | Em:12 | A:12 | D:12 | Em7:12 | Bm7:12 | G:6 Em7:6 | A7:12 | ';
const LAST = `
 F#5:4 E5:1 D5:1 A4:3 F#4:2 A4:1 | B4:3 D5:2 F#5:1 E5:6 |
 E5:2 D5:1 B4:2 G4:1 A4:3 C#5:2 B4:1 | D5!:6 r:2 D4:1 F#4:2 A4:1 |
 B4:3 G4:3 D5:3 B4:2 G4:1 | A4:3 D4:2 F#4:1 A4:6 |
 B4:2 G4:1 E4:2 G4:1 A4:2 C#5:1 E5:2 D5:1 | C#5:4 A4:2 r:3 A4:2 C#5:1 |
`;
const LAST_CH = 'D:12 | Gmaj7:6 A:6 | Em7:6 A7:6 | D:12 | G:12 | D/F#:12 | Em:6 A:6 | A7:12 | ';
const strings = { lo: 'G3', hi: 'D5', n: 3, vel: 0.52 };
const brush = { X: { v: 0.89, vr: [0, 1] }, x: { v: 0.62, vr: [2, 3] }, a: { v: 0.41, vr: [1, 3] } };
const keys = { x: { v: 0.79 }, a: { v: 0.52 } };
const guitar = { lo: 'A2', hi: 'B3', vel: 0.71, gate: 0.93 };
const bassPart = { lo: 'D2', hi: 'F#3', vel: 0.78, gate: 0.78 };

function current(swell: boolean): Part[] {
  return [
    arp('nylon', '0:2 2:1 1:2 2:1 3:2 2:1 1:2 2:1 | 0:2 1:1 2:3 0:2 1:1 2:2 3:1', guitar),
    bass('bass', '1:4 r:2 5:3 1:3 | 1:3 3:3 1:3 5:3', bassPart),
    drums('shaker', swell ? 'X.ax.ax.aa.x | X.ax.ax.Xa.x' : 'X..x.ax..x.a | X.ax..x.ax..', brush, { vel: swell ? 1 : 0.86 }),
    drums('claves', '...a.x....x. | ..x.....a.x.', keys, { vel: swell ? 0.98 : 0.75 }),
    comp('pizz', "r:3 c':2 r:1 r:3 c':3", { lo: 'A3', hi: 'F#5', n: 2, vel: 0.69, from: swell ? 0 : 4 }),
    hits('bell', [
      [0, 60, 0.68],
      [35, 60, 0.51],
      [48, 60, 0.6],
      [84, 60, 0.67],
    ]),
  ];
}

export const mare: SongDef = {
  id: 'mare',
  bpm: 116,
  stepsPerBeat: 3,
  barSteps: 12,
  scale: 'D major',
  humanize: 0.0058,
  gainDb: -1.915,
  reverb: { rt60: 1.55, size: 0.96, damp: 0.52, predelay: 0.02, er: 0.35, hp: 248, lp: 8500, wet: 1.36 },
  channels: {
    flute: { inst: 'flute', gain: -3.7, pan: -0.1, send: 0.26 },
    violin: { inst: 'violin', gain: -5.5, pan: 0.09, send: 0.24 },
    cello: { inst: 'cello', gain: -4.7, pan: 0.15, send: 0.17 },
    horn: { inst: 'horn', gain: -5.1, pan: -0.19, send: 0.22 },
    strings: { inst: 'strings', gain: -11.5, pan: -0.06, send: 0.24 },
    harp: { inst: 'harp', gain: -7.9, pan: -0.32, send: 0.31 },
    nylon: { inst: 'guitar', gain: -6.6, pan: -0.23, send: 0.13 },
    steel: { inst: 'steelGuitar', gain: -5.05, pan: 0.19, send: 0.2 },
    pizz: { inst: 'pizz', gain: -6.55, pan: 0.34, send: 0.17, hum: 0.58 },
    bass: { inst: 'uprightBass', gain: -3.6, pan: 0, send: 0.065, hum: 0.4 },
    shaker: { inst: 'shaker', gain: -4.2, pan: -0.37, send: 0.1, hum: 0.42 },
    claves: { inst: 'claves', gain: -9.8, pan: 0.32, send: 0.15, hum: 0.5 },
    bell: { inst: 'triangle', gain: -8.5, pan: 0.38, send: 0.29 },
  },
  sections: {
    harbour: {
      bars: 2,
      chords: 'D:6 G:6 | Em7:6 A7:6 |',
      parts: [
        arp('nylon', '0:2 2:1 1:2 2:1 3:2 2:1 1:2 2:1', guitar),
        mel('steel', 'F#4:4 E4:1 D4:1 B3:3 D4:3 | E4:3 B4:2 G4:1 E4:3 C#4:3 |', { vel: 0.8 }),
        mel('flute', 'r:6 B5:3 A5:2 G5:1 | E5:6 r:3 A4:2 C#5:1 |', { vel: 0.7 }),
        hits('bell', [
          [0, 60, 0.73],
          [18, 60, 0.63],
        ]),
      ],
    },
    morning: {
      bars: 8,
      chords: TIDE_CH,
      parts: [
        ...current(false),
        mel('flute', TIDE, { vel: 0.86 }),
        mel('cello', OARS, { vel: 0.68 }),
        mel('steel', rest(3) + 'r:6 A4:2 B4:1 C#5:2 E5:1 | D5:3 A4:3 F#4:6 | r:12 | D4:3 E4:3 G4:3 E4:3 | F#4:6 D4:6 |', { vel: 0.73 }),
      ],
    },
    sail: {
      bars: 8,
      chords: SAIL_CH,
      parts: [
        ...current(true),
        mel('violin', SAIL, { vel: 0.91 }),
        mel('steel', SAIL, { oct: -1, vel: 0.63 }),
        mel(
          'flute',
          'r:12 | D5:2 B4:1 D5:2 F#5:1 B5:3 A5:3 | G5:3 D5:3 B4:3 G4:3 | A4:6 r:6 | D5:2 E5:1 F#5:3 G5:3 D5:3 | A4:2 G4:1 F#4:3 A4:6 | G4:3 B4:3 A#4:3 C#5:3 | F#5:6 r:6 |',
          { vel: 0.7 },
        ),
        pad('strings', { ...strings, from: 4 }),
      ],
    },
    storm: {
      bars: 8,
      chords: STORM_CH,
      parts: [
        mel('cello', DEEP, { vel: 0.83 }),
        mel('horn', STORM, { vel: 0.82, oct: -1 }),
        mel('violin', STORM, { vel: 0.81 }),
        arp('harp', '0:2 1:1 2:1 3:1 2:1 1:3 2:3', { lo: 'B2', hi: 'C5', vel: 0.76 }),
        bass('bass', '1:3 r:3 5:3 r:3', bassPart),
        drums('claves', 'x..a.x..x.a.', keys, { vel: 0.87 }),
        drums('shaker', 'X.ax.ax.aa.x', brush, { from: 2, vel: 0.8 }),
        pad('strings', { ...strings, vel: 0.59, from: 4, to: 7 }),
      ],
    },
    still: {
      bars: 4,
      chords: 'Dmaj7:12 | G:12 | Em:6 G:6 | A7sus4:6 A7:6 |',
      parts: [
        arp('nylon', '0:2 2:1 1:3 3:2 2:1 1:3', guitar),
        mel('steel', 'F#4:4 E4:1 D4:1 A3:3 F#3:3 | B3:6 G3:3 D4:3 | E4:2 G4:1 B4:6 A4:3 | G4:3 E4:3 C#4:3 r:3 |', { vel: 0.81 }),
        mel('flute', 'r:12 | B5:2 A5:1 G5:6 r:3 | E5:6 D5:3 B4:3 | A4:4 B4:2 C#5:3 E5:3 |', { vel: 0.74 }),
        hits('bell', [
          [0, 60, 0.54],
          [45, 60, 0.72],
        ]),
      ],
    },
    return: {
      bars: 8,
      chords: TIDE_CH,
      parts: [
        ...current(true),
        mel('violin', TIDE, { vel: 0.9 }),
        mel('flute', GULLS, { vel: 0.77 }),
        mel('cello', OARS, { vel: 0.68 }),
        pad('strings', { ...strings, from: 4 }),
      ],
    },
    quay: {
      bars: 8,
      chords: QUAY_CH,
      parts: [
        ...current(true),
        mel('flute', QUAY, { vel: 0.91 }),
        mel('horn', QUAY, { vel: 0.78, oct: -1 }),
        comp('steel', "C:3 r:3 r:2 c':1 c:3 | r:3 c:2 r:1 C:3 r:3", { lo: 'F#3', hi: 'D5', n: 3, strum: 0.012, vel: 0.68 }),
        pad('strings', { ...strings, vel: 0.61 }),
        hits('bell', [[93, 60, 0.81]]),
      ],
    },
    sunset: {
      bars: 8,
      chords: LAST_CH,
      parts: [
        ...current(false),
        mel('violin', LAST, { vel: 0.87 }),
        mel('steel', LAST, { oct: -1, vel: 0.72 }),
        mel(
          'flute',
          'A4:3 D5:2 A4:1 F#4:3 D4:3 | D5:3 B4:3 C#5:6 | B4:3 G4:3 E4:3 A4:3 | F#4:6 r:6 | D5:2 E5:1 F#5:3 G5:2 F#5:1 D5:3 | F#5:6 D5:3 A4:3 | G4:2 B4:1 E5:3 E5:3 C#5:3 | A4:6 r:6 |',
          { vel: 0.69 },
        ),
        arp('harp', '0:1 1:1 2:1 3:3 2:1 1:1 0:1 2:3', { lo: 'C3', hi: 'D5', vel: 0.74, from: 4, to: 7 }),
        pad('strings', { ...strings, to: 4 }),
      ],
    },
  },
  form: ['harbour', 'morning', 'sail', 'storm', 'still', 'return', 'quay', 'sunset'],
  loopFrom: 1,
};
