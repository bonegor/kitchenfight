/**
 * Fuori dal fuoco — a two-step in G for the Roman pasta dishes.
 * The cook calls "fuo-ri, fuo-ri" on two short falling thirds. A bassoon
 * tries to take the lead in the minor strain. Only the rattle of the pan
 * is left at the break, with the original call tucked into its rhythm.
 */
import { arp, bass, comp, drums, hits, mel, type Part, type SongDef } from '../sequencer';

const rest = (bars: number) => 'r:8 | '.repeat(bars);
const CALL = `
 B4!':2 G4':2 D5:3 B4:1 | A4:2 G4:2 F#4':2 D4':2 |
 A4!:2 F#4:1 A4:1 C5:3 B4:1 | G4:4 r:2 D4:2 |
 B4!':2 G4':2 D5:2 B4:2 | E5:3 D5:1 C5:2 E4:2 |
 F#4:1 A4:1 C5:2 B4:2 A4:2 | G4!:4 r:2 D4':2 |
`;
const CALL_CH = 'G:8 | D7/F#:8 | D7:8 | G:8 | G:8 | C:8 | D7:8 | G:8 | ';
const REPLY = `
 D5:3 B4:1 G4:2 B4:2 | F#5:2 E5:2 D5:2 B4:2 |
 C5:1 B4:1 C5:1 D5:1 E5:2 C5:2 | {B4}A4!:4 r:2 D4:2 |
 G4':2 G4':2 B4:2 D5:2 | F#5:3 E5:1 D#5:2 F#5:2 |
 B4:1 C5:1 B4:1 A4:1 G4:2 F#4:2 | B4!:4 r:2 B3:2 |
`;
const REPLY_CH = 'G:8 | Bm:8 | Am7:8 | D7:8 | G:8 | B7:8 | Em:4 Am:4 | B7:8 | ';
const WHISK = `
 E4:3 F#4:1 G4:2 B4:2 | D#5!:3 B4:1 F#4':2 B4':2 |
 C5:2 B4:1 A4:1 G4:2 F#4:2 | E4:4 r:2 B3:2 |
 E4:2 G4:2 B4:2 A4:2 | G4:1 F#4:1 E4:2 C5:2 A4:2 |
 F#4:2 A4:2 C5:2 B4:1 A4:1 | D#4:4 r:2 B3:2 |
`;
const WHISK_CH = 'Em:8 | B7:8 | Am:4 B7:4 | Em:8 | Em:8 | C:8 | F#m7b5:8 | B7:8 | ';
const CHASE = `
 E4:2 G4:2 B4:3 A4:1 | G4:2 F#4:1 E4:1 B4:2 D5:2 |
 E5:2 G5:2 F#5:2 E5:2 | D5:4 r:2 B4:2 |
 C5:2 D5:2 E5:3 C5:1 | A4:2 C5:2 B4:2 A4:2 |
 F#4:1 G4:1 A4:1 B4:1 C5:2 E5:2 | D5':2 C5':2 A4':2 F#4':2 |
`;
const CHASE_CH = 'Em:8 | Em/G:8 | Am7:8 | G/B:8 | C:8 | Am:8 | D7:8 | D7:8 | ';
const SOLE = `
 G5!:4 E5:2 C5:2 | D5:2 E5:2 F5:3 B4:1 |
 G4:2 B4:2 D5:2 F5:2 | E5:4 r:2 C5:2 |
 A4:2 C5:2 E5!:3 G5:1 | F5:2 E5:2 D5:2 C5:2 |
 D5:1 C5:1 B4:2 A4:2 B4:2 | C5!:4 r:2 G4:2 |
`;
const SOLE_CH = 'C:8 | G7:8 | G7:8 | C/E:8 | Am:8 | Dm7:8 | G7:8 | C:8 | ';
const ROTONDA = `
 E5:3 D5:1 E5:2 G5:2 | A5!:4 G5:2 E5:2 |
 F#5:2 E5:2 D5:2 C5:2 | B4:4 D5:2 G4:2 |
 E5:2 C5:2 A4:2 F#4:2 | A4:1 B4:1 C5:2 E5:2 F#5:2 |
 G5!:3 F#5:1 E5:2 D5:2 | C5:2 A4:2 F#4:2 D4:2 |
`;
const ROTONDA_CH = 'C:8 | Am:8 | D7:8 | G:8 | F#m7b5:8 | D7:8 | G:4 Em:4 | D7:8 | ';
const LOW = `
 E3!:2 G3:2 B3:2 G3:2 | D#3:2 F#3:2 B3:2 F#3:2 |
 E3:2 A3:2 F#3:2 B3:2 | G3:1 F#3:1 E3:2 B2:2 G3:2 |
 E3:2 G3:1 B3:1 E4:2 G3:2 | E3:2 G3:2 A3:2 E3:2 |
 F#3:2 A3:2 C4:2 A3:2 | B3:2 A3:2 F#3:2 D#3:2 |
`;
const COUNTER = `
 G4:2 D4:2 B3:4 | D4:4 C4:4 |
 D4:2 F#4:4 D4:2 | B3:2 D4:2 G4:4 |
 B3:4 D4:2 G4:2 | C4:2 E4:4 G4:2 |
 A3:2 C4:2 D4:2 F#4:2 | G4!:3 A4:1 B4:2 D5:2 |
`;
const BASS = { lo: 'G2', hi: 'D4', vel: 0.83, gate: 0.7 };
const PIZZ = { lo: 'D3', hi: 'G4', vel: 0.72, n: 3, gate: 0.55 };
const TAP = { X: { v: 0.81 }, x: { v: 0.56 }, s: { v: 0.37 } };
const RIM = { X: { v: 0.81, vr: [4, 5] }, x: { v: 0.59, vr: [0, 1] }, s: { v: 0.34, vr: [2, 3] } };
function step(bright: boolean): Part[] {
  return [
    bass('tuba', "1:3 r:1 5':2 r:2 | 1:3 r:1 5:2 3':2", BASS),
    comp('pizz', "r:2 c':2 r:2 c':2", PIZZ),
    comp('guitar', "C:3 c':1 r:2 c':2 | r:2 c':2 C:2 r:2", { ...PIZZ, vel: 0.64, strum: 0.009 }),
    drums('tamb', bright ? 'X.xs..xs | X.x.Xsxs' : 'X..s..x. | X.x...xs', RIM, { vel: bright ? 0.98 : 0.82 }),
    drums('wood', '..x...X. | ..x....s', TAP, { vel: 0.75 }),
    hits('pan', [
      [30, 60, 0.65],
      [52, 60, 0.68],
      [58, 60, 0.48],
      [60, 60, 0.77],
      [96, 60, 0.72],
      [120, 60, 0.83],
    ]),
  ];
}

export const romano: SongDef = {
  id: 'romano',
  bpm: 129,
  stepsPerBeat: 4,
  barSteps: 8,
  swing: 0.066,
  scale: 'G major',
  humanize: 0.0045,
  gainDb: -0.63,
  reverb: { rt60: 1.04, size: 0.83, damp: 0.48, predelay: 0.013, er: 0.33, hp: 245, lp: 8300, wet: 1.21 },
  channels: {
    clar: { inst: 'clarinet', gain: -3.3, pan: 0.09, send: 0.19 },
    bsn: { inst: 'bassoon', gain: -2.8, pan: -0.17, send: 0.16 },
    tpt: { inst: 'trumpet', gain: -2.8, pan: 0.18, send: 0.17 },
    acc: { inst: 'accordionDry', gain: -5.85, pan: -0.04, send: 0.18 },
    tuba: { inst: 'tuba', gain: -6.6, pan: 0, send: 0.06, hum: 0.46 },
    guitar: { inst: 'guitar', gain: -7.9, pan: -0.32, send: 0.12, hum: 0.69 },
    pizz: { inst: 'pizz', gain: -6.9, pan: 0.33, send: 0.16, hum: 0.54 },
    tamb: { inst: 'tamb', gain: -3.35, pan: -0.28, send: 0.14, hum: 0.64 },
    wood: { inst: 'woodblock', gain: -11.3, pan: 0.26, send: 0.1, hum: 0.43 },
    pan: { inst: 'panClang', gain: -10.3, pan: -0.21, send: 0.19, hum: 0.37 },
    sn: { inst: 'snare', gain: -9.2, pan: 0.25, send: 0.16, hum: 0.34 },
  },
  sections: {
    count: {
      bars: 4,
      chords: 'G:8 | G/B:8 | Am:4 D7:4 | D7:8 |',
      parts: [
        mel('bsn', "G3!:2 D3':2 G3!:2 D3':2 | B3:2 G3:2 D4':2 B3':2 | C4:1 B3:1 A3:2 F#3:2 D3:2 | D4!:2 r:6 |", { vel: 0.86 }),
        comp('guitar', "C':2 r:2 C':2 r:2", { ...PIZZ, strum: 0.014, to: 3 }),
        hits('pan', [
          [2, 60, 0.82],
          [6, 60, 0.59],
          [14, 60, 0.78],
          [20, 60, 0.63],
          [22, 60, 0.72],
          [24, 60, 0.91],
        ]),
        mel('clar', 'r:8 | r:8 | r:4 A4:2 C5:2 | D5!:3 C5:1 A4:2 F#4:2 |', { vel: 0.83 }),
      ],
    },
    pasta: {
      bars: 16,
      chords: CALL_CH + REPLY_CH,
      parts: [
        ...step(false),
        mel('clar', CALL, { vel: 0.88 }),
        mel('acc', rest(8) + REPLY, { vel: 0.9 }),
        mel('bsn', "r:8 | F#3':2 r:2 A3':2 r:2 | r:8 | r:2 D3:2 G3:2 B3:2 | r:8 | C3:2 E3:2 G3:2 E3:2 | D3:4 F#3:4 | G3:4 r:4 |", {
          vel: 0.68,
        }),
        mel('clar', rest(9) + "r:4 D4':2 F#4':2 | E4:2 A4:2 C5:4 | A4:4 F#4':2 D4':2 | r:8 | B4:4 A4:4 | G4:4 F#4:2 E4:2 | D#4:4 r:4 |", {
          vel: 0.62,
        }),
      ],
    },
    whisk: {
      bars: 16,
      chords: WHISK_CH + CHASE_CH,
      parts: [
        mel('bsn', LOW, { vel: 0.92, gate: 0.77 }),
        mel('clar', WHISK, { vel: 0.65, gate: 0.78 }),
        mel('tpt', rest(8) + CHASE, { vel: 0.8 }),
        bass('tuba', '1:4 r:4 | 1:2 r:2 5:2 r:2', { ...BASS, vel: 0.68 }),
        arp('guitar', '0:2 2:2 1:2 3:2', { lo: 'C3', hi: 'G4', vel: 0.72 }),
        comp('pizz', "r:2 c':2 c':2 r:2 | r:2 c':2 r:2 c':2", PIZZ),
        drums('wood', 'X...x..s | ..x...xs', TAP),
        drums('tamb', 'X...s.x. | X.x.X..s', RIM, { from: 8 }),
        drums('sn', 'x..sx.s. | x.x.X.xs', TAP, { from: 12 }),
      ],
    },
    plaza: {
      bars: 16,
      chords: SOLE_CH + ROTONDA_CH,
      parts: [
        ...step(true),
        mel('acc', SOLE, { vel: 0.89 }),
        mel('clar', rest(8) + ROTONDA, { vel: 0.88 }),
        mel('tpt', "r:8 | r:6 D4':2 | G4':2 r:2 B4':2 r:2 | C5!:2 G4:2 E4:4 | r:8 | F4:4 A4:4 | G4:2 r:2 F4:2 D4:2 | E4:4 r:4 |", {
          vel: 0.68,
        }),
        mel(
          'bsn',
          rest(8) +
            'G3:4 E3:4 | A3:2 B3:2 C4:4 | D3:4 F#3:4 | G3:2 B3:2 D4:4 | C4:2 A3:2 F#3:4 | A3:2 G3:2 F#3:2 E3:2 | D3:4 E3:4 | F#3:2 A3:2 C4:2 D4:2 |',
          { vel: 0.75 },
        ),
      ],
    },
    callBack: {
      bars: 16,
      chords: CALL_CH + REPLY_CH,
      parts: [
        ...step(false),
        mel('tpt', CALL, { vel: 0.83 }),
        mel('acc', COUNTER, { vel: 0.79 }),
        mel('clar', rest(8) + REPLY, { vel: 0.9 }),
        mel('bsn', rest(8) + REPLY, { oct: -1, vel: 0.64 }),
        drums('sn', 'x.....x. | ..x.X..s', TAP, { from: 8, vel: 0.73 }),
      ],
    },
    twoCooks: {
      bars: 16,
      chords: WHISK_CH + CHASE_CH,
      parts: [
        mel('bsn', LOW, { vel: 0.9 }),
        mel('acc', WHISK, { vel: 0.78 }),
        mel('clar', rest(8) + CHASE, { vel: 0.9 }),
        mel('tpt', rest(12) + 'E4:4 G4:4 | A4:2 E4:2 G4:2 E4:2 | D4:4 F#4:4 | A4:2 F#4:2 D4:4 |', { vel: 0.79 }),
        comp('pizz', "c':2 r:2 c':2 r:2", { ...PIZZ, vel: 0.76 }),
        comp('guitar', "r:2 c':2 r:2 c':2", { ...PIZZ, vel: 0.72, strum: 0.011 }),
        bass('tuba', '1:3 r:1 5:3 r:1', { ...BASS, vel: 0.83, from: 4 }),
        drums('wood', 'x...X..x | ..x...X.', TAP),
        drums('tamb', 'X.xs..x. | X.x.Xsxs', RIM, { from: 4, vel: 0.91 }),
      ],
    },
    break: {
      bars: 4,
      chords: 'G:8 | C:8 | Am:8 | D7:8 |',
      parts: [
        bass('tuba', '1:4 r:4', { ...BASS, to: 3 }),
        hits('pan', [
          [0, 60, 0.86],
          [2, 60, 0.66],
          [4, 60, 0.91],
          [7, 60, 0.68],
          [10, 60, 0.76],
          [14, 60, 0.82],
          [16, 60, 0.88],
          [24, 60, 0.87],
        ]),
        drums('wood', '...s..xs | X..x.X.. | ..X..sxs | X.......', TAP),
        mel('clar', rest(2) + 'r:4 A4:2 C5:2 | D5:3 C5:1 A4:2 F#4:2 |', { vel: 0.85 }),
      ],
    },
    tutti: {
      bars: 16,
      chords: CALL_CH + ROTONDA_CH,
      parts: [
        ...step(true),
        mel('acc', CALL + ROTONDA, { vel: 0.88 }),
        mel('clar', COUNTER + ROTONDA, { vel: 0.76 }),
        mel('tpt', CALL, { vel: 0.78 }),
        drums('sn', 'X..s..x. | ..x.X.xx', TAP, { from: 8, to: 15 }),
        hits('wood', [
          [120, 60, 0.78],
          [122, 60, 0.58],
          [124, 60, 0.67],
          [126, 60, 0.82],
        ]),
      ],
    },
  },
  form: ['count', 'pasta', 'whisk', 'plaza', 'callBack', 'twoCooks', 'break', 'tutti'],
  loopFrom: 1,
};
