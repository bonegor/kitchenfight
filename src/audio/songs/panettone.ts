/**
 * La notte dei canditi • Panettone.
 * The tower bell sounds F, C, A, G. Each time it rings it finds another
 * colour in the orchestra, finally returning under a canopy of high strings.
 * 52 bars of 4/4 in F major, with a quiet D-minor middle.
 */
import { arp, bass, comp, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const BELLS = `
 F4:3 C5:1 A4:2 G4:2 | F4:2 A4:1 Bb4 C5:3 F5:1 |
 D5:2 Bb4:1 G4 A4:2 F4:2 | G4:4 r:2 C4:2 |
 F4:3 C5:1 A4:2 G4:2 | A4:1 Bb4 C5 D5 F5:2 D5:2 |
 C5:2 A4:1 Bb4 G4:2 E4:2 | F4:6 r:2 |
`;
const TOWER = `
 F4:3 C5:1 A4:2 G4:2 | F4:1 G4 A4 Bb4 C5:3 A4:1 |
 D5:3 F5:1 Bb5:2 A5:1 G5 | E5:4 C5:2 r:2 |
 F5:3 G5:1 A5:2 F5:2 | G5:2 F5:1 D5 C5:2 Bb4:2 |
 A4:3 G4:1 E4:2 G4:2 | F4:4 r:2 A4:2 |
`;
const LIGHTS = 'F:8 F/A:8 Bb:4 F/A:4 C7:8 F:8 Dm:8 F/C:4 C7:4 F:8 ';
const ABOVE = 'F:8 F/A:8 Bb:8 C7:8 F:8 Bb:8 F/C:4 C7:4 F:4 A7:4 ';
const LATE = `
 D4:2 E4:1 F4 A4:2 G4:1 F4 | E4:3 F4:1 G4:2 E4:2 |
 D4:2 F4:1 A4 Bb4:2 A4:1 G4 | A4:4 r:2 D4:2 |
 G4:3 A4:1 Bb4:2 G4:2 | F4:2 E4:1 D4 A3:2 D4:2 |
 E4:2 F4:1 G4 E4:2 C#4:2 | D4:4 A3:2 C4:2 |
`;
const NIGHT = 'Dm:8 A7:8 Bb:4 Gm:4 Dm/A:8 Gm:8 Dm/F:8 A7:8 Dm:4 F7:4 ';
const ARCH = `
 Bb4:3 C5:1 D5:2 F5:2 | C5:3 D5:1 A4:2 F4:2 |
 G4:1 A4 Bb4 C5 D5:2 Eb5:2 | F5:4 D5:2 r:2 |
 Eb5:3 D5:1 C5:2 Bb4:2 | D5:2 Bb4:1 G4 F4:2 Bb4:2 |
 G4:2 A4:1 Bb4 A4:2 C5:2 | Bb4:4 F4:2 A4:2 |
`;
const WARMTH = 'Bb:8 F/A:8 Gm:4 Eb:4 Bb/D:8 Eb:8 Bb/D:8 Cm:4 F7:4 Bb:4 F7:4 ';
const HOMES = `
 D5:3 F5:1 Bb5:2 A5:2 | G5:2 F5:1 D5 C5:2 F5:2 |
 D5:2 Bb4:1 G4 C5:2 Eb5:2 | D5:4 Bb4:2 r:2 |
 A4:1 Bb4 C5 D5 E5:2 G5:2 | F5:3 E5:1 D5:2 F5:2 |
 G5:2 A5:1 G5 Bb5:2 A5:1 G5 | F5:2 E5:2 C5:2 r:2 |
`;
const STARS = 'Bb:8 F/A:8 Gm:4 Cm:4 Bb:8 C:8 Dm:8 G7:8 C7:8 ';
const CHORUS = `
 A4:3 E5:1 C5:2 Bb4:2 | A4:2 C5:1 D5 E5:3 A5:1 |
 F5:2 D5:1 Bb4 C5:2 A4:2 | E5:4 C5:2 r:2 |
 A4:3 E5:1 C5:2 Bb4:2 | D5:1 C5 Bb4 A4 D5:2 F5:2 |
 E5:2 C5:1 D5 Bb4:2 G4:2 | A4:4 F4:2 r:2 |
`;
const room = (n: number) => 'r:8 | '.repeat(n);
const PULSE = { X: { v: 0.72, vr: [4, 5] }, x: { v: 0.55, vr: [0, 1] }, s: { v: 0.38, vr: [2, 3] } };
const LOW = { lo: 'D2', hi: 'Bb3', vel: 0.76, gate: 0.75 };
const PAD = { lo: 'F3', hi: 'F4', n: 3, vel: 0.51 };
const ICE = { lo: 'C4', hi: 'E5', gate: 1.75, vel: 0.68 };
const CHIMES = { vel: 0.64, gate: 1.12 };
function sleigh(forte = false): Part[] {
  return [
    bass('bass', forte ? 'b:2 5:2 8:2 5:1 a:1 | b:3 5:1 b:2 5:2' : 'b:3 5:1 b:2 5:2 | b:2 5:2 8:2 a:2', LOW),
    comp('pizz', "r:2 c':2 r:2 c':2 | r:2 c':1 c':1 r:2 c':2", { lo: 'C3', hi: 'E4', n: 3, vel: forte ? 0.68 : 0.6 }),
    drums('tamb', 'X.sxx.sx|X.sxx.sx|X.sxx.sx|X.sxxsxs', PULSE, { vel: forte ? 0.77 : 0.66 }),
    drums('glass', 'x...s...|x.....s.', { x: { v: 0.56 }, s: { v: 0.41 } }, { vel: forte ? 0.93 : 0.72 }),
  ];
}
export const panettone: SongDef = {
  id: 'panettone',
  bpm: 132,
  stepsPerBeat: 2,
  barSteps: 8,
  scale: 'F major',
  gainDb: 0.13,
  humanize: 0.0048,
  reverb: { rt60: 1.92, size: 1.14, damp: 0.45, predelay: 0.026, er: 0.32, hp: 245, lp: 7800, wet: 1.31 },
  channels: {
    bell: { inst: 'bell', gain: -3.6, pan: -0.07, send: 0.34 },
    star: { inst: 'glock', gain: -9.32, pan: 0.25, send: 0.31 },
    snow: { inst: 'celesta', gain: -7.08, pan: -0.26, send: 0.25, hum: 0.66 },
    brass: { inst: 'horn', gain: -4.66, pan: 0.05, send: 0.26 },
    bow: { inst: 'violin', gain: -6.4, pan: -0.06, send: 0.26 },
    reed: { inst: 'clarinet', gain: -3.4, pan: -0.09, send: 0.22 },
    air: { inst: 'flute', gain: -5.38, pan: 0.14, send: 0.24 },
    choir: { inst: 'choirO', gain: -8.2, pan: -0.13, send: 0.34, hum: 0.3 },
    sky: { inst: 'strings', gain: -10.52, pan: 0.27, send: 0.29 },
    pizz: { inst: 'pizz', gain: -7.86, pan: 0.3, send: 0.16, hum: 0.54 },
    bass: { inst: 'uprightBass', gain: -2.23, pan: 0, send: 0.084, hum: 0.42 },
    tamb: { inst: 'tamb', gain: -2.33, pan: -0.37, send: 0.16, hum: 0.4 },
    glass: { inst: 'triangle', gain: -9.56, pan: 0.32, send: 0.24, hum: 0.41 },
    drum: { inst: 'timpani', gain: -8.1, pan: -0.21, send: 0.23, hum: 0.28 },
  },
  sections: {
    hour: {
      bars: 4,
      chords: 'F:8 F:8 Bb:8 C7:8',
      parts: [
        mel('bell', 'F4:3 C5:1 A4:2 G4:2 | F4:6 r:2 | Bb4:3 F5:1 D5:2 C5:2 | G4:4 C4:4 |', CHIMES),
        mel(
          'snow',
          'F5:1 C5 A4 C5 F5:1 C5 A4 C5 | F5:1 G5 A5 C6 A5:1 G5 F5 C5 | D5:1 F5 Bb5 D6 C6:1 Bb5 F5 D5 | C5:1 E5 G5 C6 Bb5:1 G5 E5 C5 |',
          { vel: 0.74, gate: 1.36 },
        ),
        pad('choir', { ...PAD, from: 1, vel: 0.46 }),
        mel('brass', 'r:8 | r:4 A3:2 C4:2 | D4:4 Bb3:4 | C4:4 G3:2 C4:2 |', { vel: 0.61 }),
        drums('tamb', 'x..sx.sx', PULSE, { from: 2, vel: 0.7 }),
      ],
    },
    lights: {
      bars: 8,
      chords: LIGHTS,
      parts: [
        mel('reed', BELLS, { vel: 0.82 }),
        mel(
          'star',
          'F5:3 C6:1 A5:2 G5:2 | F5:4 r:4 | ' + room(2) + 'F5:3 C6:1 A5:2 G5:2 | r:4 F6:2 D6:2 | C6:4 Bb5:2 G5:2 | A5:3 C6:1 F6:4 |',
          CHIMES,
        ),
        arp('snow', '0:1 1 2 3 4 3 2 1 | 0 2 1 3 2 4 3 2', ICE),
        ...sleigh(),
      ],
    },
    tower: {
      bars: 8,
      chords: ABOVE,
      parts: [
        mel('bow', TOWER, { vel: 0.8 }),
        mel(
          'brass',
          'F3:4 C4:4 | A3:4 F3:4 | Bb3:3 D4:1 F4:2 D4:2 | C4:4 G3:2 C4:2 | A3:4 C4:4 | D4:3 F4:1 D4:2 Bb3:2 | F3:4 G3:4 | A3:6 C#4:2 |',
          { vel: 0.65 },
        ),
        mel('bell', 'F4:3 C5:1 A4:2 G4:2 | F4:6 r:2 | ' + room(2) + 'F5:2 E5:2 C5:2 A4:2 | Bb4:4 D5:4 | C5:4 G4:4 | F4:4 E4:4 |', {
          vel: 0.58,
        }),
        pad('sky', PAD),
        ...sleigh(true),
        hits('drum', [
          [0, 'F2', 0.71, 2],
          [24, 'C3', 0.6, 2],
          [30, 'C3', 0.58, 2],
          [32, 'F2', 0.66, 2],
          [56, 'F2', 0.65, 2],
          [60, 'A2', 0.68, 2],
        ]),
      ],
    },
    night: {
      bars: 8,
      chords: NIGHT,
      parts: [
        mel('brass', LATE, { vel: 0.79 }),
        mel(
          'air',
          room(1) +
            'r:4 E5:2 A5:2 | F5:3 D5:1 G5:3 F5:1 | E5:2 D5:2 r:4 | Bb5:3 A5:1 G5:2 D5:2 | A5:4 F5:2 D5:2 | C#5:2 E5:1 G5 A5:2 E5:2 | F5:4 C5:2 Eb5:2 |',
          { vel: 0.64 },
        ),
        pad('choir', { ...PAD, lo: 'A3', hi: 'A4', vel: 0.54 }),
        arp('snow', '0:1 1 2 3 4 3 2 1 | 0 1 2 4 3 2 1 2', { ...ICE, lo: 'A3', vel: 0.75 }),
        bass('bass', 'b:4 5:4', { ...LOW, gate: 0.92 }),
        hits('star', [
          [0, 'D6', 0.57, 2],
          [16, 'Bb5', 0.61, 2],
          [32, 'G5', 0.58, 2],
          [56, 'D6', 0.56, 2],
          [60, 'C6', 0.61, 2],
        ]),
      ],
    },
    arch: {
      bars: 8,
      chords: WARMTH,
      parts: [
        mel('reed', ARCH, { vel: 0.82 }),
        mel(
          'bow',
          'F4:2 Bb4:2 F4:2 Bb4:2 | A4:4 C5:2 A4:2 | Bb4:2 G4:2 Eb4:2 G4:2 | D4:2 F4:1 Bb4 D5:2 F5:2 | G5:3 F5:1 Eb5:2 D5:2 | F5:4 r:2 D5:2 | Eb5:2 C5:2 F5:2 Eb5:2 | D5:4 C5:2 r:2 |',
          { vel: 0.63 },
        ),
        arp('snow', '0:1 1 2 4 3 2 1 2 | 0 1 2 3 2 1 2 1', ICE),
        ...sleigh(),
      ],
    },
    homes: {
      bars: 8,
      chords: STARS,
      parts: [
        mel('air', HOMES, { vel: 0.78 }),
        mel(
          'brass',
          'Bb3:3 F4:1 D4:2 C4:2 | A3:2 Bb3:2 C4:2 A3:2 | G3:4 Eb4:4 | F4:4 D4:2 r:2 | G3:4 C4:4 | A3:3 C4:1 D4:2 A3:2 | B3:2 D4:2 F4:2 D4:2 | C4:4 G3:2 C4:2 |',
          { vel: 0.68 },
        ),
        pad('sky', { ...PAD, vel: 0.56 }),
        hits('bell', [
          [0, 'Bb4', 0.59, 3],
          [8, 'C5', 0.58, 3],
          [16, 'D5', 0.61, 3],
          [24, 'F5', 0.65, 3],
          [48, 'G4', 0.64, 4],
          [56, 'C5', 0.65, 4],
        ]),
        hits('drum', [
          [0, 'Bb2', 0.66, 3],
          [48, 'G2', 0.61, 3],
          [56, 'C3', 0.7, 3],
          [62, 'C3', 0.54, 1],
          [63, 'C3', 0.64, 1],
        ]),
        ...sleigh(true),
      ],
    },
    dawn: {
      bars: 8,
      chords: LIGHTS,
      parts: [
        mel('bow', BELLS, { vel: 0.79, oct: 1 }),
        mel('reed', CHORUS, { vel: 0.62 }),
        mel('bell', BELLS, { ...CHIMES, vel: 0.63, minDur: 2 }),
        pad('choir', { ...PAD, vel: 0.49 }),
        arp('snow', '0:1 1 2 3 4 3 2 1 | 0 2 1 3 2 4 3 2', { ...ICE, vel: 0.61 }),
        hits('star', [
          [0, 'F6', 0.66, 3],
          [3, 'C7', 0.57, 2],
          [4, 'A6', 0.61, 2],
          [6, 'G6', 0.6, 2],
          [8, 'F6', 0.63, 2],
          [48, 'C6', 0.59, 2],
          [52, 'G5', 0.59, 2],
          [56, 'F5', 0.61, 4],
        ]),
        ...sleigh(true),
        hits('drum', [
          [0, 'F2', 0.69, 2],
          [24, 'C3', 0.62, 3],
          [32, 'F2', 0.71, 3],
          [52, 'C3', 0.65, 3],
          [56, 'F2', 0.72, 3],
        ]),
      ],
    },
  },
  form: ['hour', 'lights', 'tower', 'night', 'arch', 'homes', 'dawn'],
  loopFrom: 1,
};
