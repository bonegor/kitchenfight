/**
 * Nastro di seta • Fettuccine Alfredo. Original chamber waltz, B♭, 64 bars.
 * The cello unwinds the ribbon first. Violin and flute pick it up at
 * different heights, with a much darker middle eight in G minor.
 * Grid: six eighths. The piano keeps the two light offbeats, never the bass.
 */
import { arp, bass, comp, cresc, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const SILK = `
  D5:3 F5:1 D5 C5 | A4:2 C5:1 D5 C5 A4 | Bb4:3 D5:1 A4 G4 | F#4:2 A4 D5 |
  Bb4:2 A4:1 G4 Bb4 D5 | {Eb5}E5:3 D5:1 C5 Bb4 | G4:2 Eb5:3 D5:1 | C5:4 r:1 F4 |
`;
const TURN = `
  D5:3 F5:1 D5 C5 | A4:2 C5:1 D5 C5 A4 | Bb4:1 D5 F5:2 D5 | F#5:3 Eb5:1 D5 C5 |
  Bb4:3 C5:1 D5 Eb5 | F5:2 C5 A4 | Bb4:3 r:1 D5 C5 | A4:2 F#4:3 A4:1 |
`;
const MAIN = 'Bb6:6 F/A:6 Gm7:6 D7/F#:6 Gm:6 C7/E:6 Cm7:6 F7:6 ';
const LIFT = 'Bb6:6 F/A:6 Gm7:6 D7/F#:6 Gm:6 F/A:6 Bb:6 D7:6 ';
const REED = `
  G4:1 D5 Bb4 A4 G4 D4 | F4:3 A4:1 Bb4 C5 | D5:2 C5:1 Bb4 A4 G4 | F#4:4 r:1 D4 |
  G4:1 D5 Bb4 A4 G4 D4 | Eb4:3 G4:1 A4 Bb4 | C5:2 A4:1 G4 F#4 A4 | G4:4 r:2 |
`;
const LOWER = 'Gm:6 Dm/F:6 Ebmaj7:6 D7:6 Gm:6 Cm7/Eb:6 D7:6 Gm:6 ';
const BRIDGE = `
  G3:2 Bb3:1 D4 Eb4 D4 | C4:3 Bb3:1 A3 G3 | A3:2 F3 C4 | D4:4 r:1 C4 |
  Bb3:2 G3 Eb4 | D4:2 A3 F#3 | G3:3 A3:1 Bb3 C4 | A3:2 C4:2 F4:2 |
`;
const RISE = 'Gm:6 Cm7:6 F7:6 Bb:6 Eb:6 D7:6 Cm7:6 F7:6 ';
const SKY = `
  F5:2 D5:3 Bb4:1 | C5:1 D5 Eb5 C5 A4 C5 | Bb4:2 D5:3 F5:1 | G5:4 F5:2 |
  Eb5:2 G5:3 F5:1 | D5:2 C5 Bb4 | C5:2 F5:1 Eb5 D5 C5 | D5:4 r:2 |
`;
const FOLD = `
  F5:2 D5:3 Bb4:1 | C5:1 D5 Eb5 C5 A4 C5 | D5:2 F5:3 G5:1 | A5:3 G5:1 F5 Eb5 |
  D5:3 Bb4:1 G4 Bb4 | C5:1 D5 Eb5:2 G5 | F5:2 C5:1 A4 Bb4 C5 | Bb4:4 r:1 F4 |
`;
const HIGH = 'Bb:6 F7/A:6 Gm7:6 Ebmaj7:6 Cm7:6 Bb/D:6 F7:6 Bb:6 ';
const CLOSE = 'Bb:6 F7/A:6 Bb:6 F7:6 Gm:6 Cm7:6 F7:6 Bb:6 ';
const BACK = `
  D4:3 F4:1 D4 C4 | A3:2 C4:1 D4 C4 A3 | Bb3:2 D4 F4 | Eb4:3 D4:1 C4 Bb3 |
  G3:2 Eb4 C4 | Bb3:3 A3:1 G3 F3 | A3:2 Eb4 C4 | Bb3:4 r:2 |
`;
const SOFT = { n: 3, lo: 'C3', hi: 'Eb4', vel: 0.53, strum: 0.009 };
const waltz = (full = false): Part[] => [
  bass('bass', 'b:3 r:1 5:2 | b:3 r:1 a:2', { lo: 'F2', hi: 'C4', gate: 0.74, vel: 0.77 }),
  comp('keys', "r:2 c:2 c':2 | r:2 c:1 c?:1 c':2", SOFT),
  arp('harp', '0:1 1 2 3 2 1 | 0:2 r:1 2:1 3 4', { ...SOFT, lo: 'Eb3', hi: 'G4', gate: 1.65, from: full ? 0 : 4, vel: full ? 0.65 : 0.52 }),
];
const sparkle = (step: number) => hits('triangle', [[step, 60, 0.5, 2]]);
const space = (bars: number) => 'r:6 | '.repeat(bars);

export const alfredo: SongDef = {
  id: 'alfredo',
  bpm: 111,
  stepsPerBeat: 2,
  barSteps: 6,
  scale: 'Bb major',
  gainDb: 0.86,
  humanize: 0.006,
  reverb: { rt60: 1.63, size: 1, damp: 0.47, predelay: 0.021, er: 0.37, hp: 255, lp: 7000, wet: 1.45 },
  channels: {
    cello: { inst: 'cello', gain: -5, pan: -0.08, send: 0.21 },
    vln: { inst: 'violin', gain: -6.46, pan: 0.09, send: 0.26 },
    flute: { inst: 'flute', gain: -4.55, pan: -0.13, send: 0.26 },
    keys: { inst: 'piano', gain: -5.25, pan: 0.24, send: 0.18, hum: 0.76 },
    bass: { inst: 'uprightBass', gain: -3.8, pan: 0, send: 0.075, hum: 0.5 },
    harp: { inst: 'harp', gain: -6.12, pan: -0.33, send: 0.21, hum: 0.63 },
    pizz: { inst: 'pizz', gain: -7.8, pan: 0.31, send: 0.19 },
    strings: { inst: 'strings', gain: -11.43, pan: 0, send: 0.29, hum: 0 },
    triangle: { inst: 'triangle', gain: -8.5, pan: 0.34, send: 0.26 },
  },
  sections: {
    silk: {
      bars: 4,
      chords: 'Bbmaj7:6 Gm7:6 Cm7:6 F7:6',
      parts: [
        mel('harp', 'Bb3:1 D4 F4 A4 Bb4 D5 | F5:3 D5:1 Bb4 G4 | Eb4:1 G4 Bb4 C5 Eb5 G5 | F5:3 Eb5:1 C5 A4 |', { vel: 0.82, gate: 2 }),
        mel('keys', 'Bb2+F3:6 | G2+D3:6 | C3+G3:6 | F2+C3:4 r:2 |', { vel: 0.76 }),
        cresc(pad('strings', { lo: 'D3', hi: 'E4', n: 3, vel: 0.54 }), 0.6, 1.1),
        sparkle(12),
      ],
    },
    ribbon: {
      bars: 16,
      chords: MAIN + LIFT,
      parts: [
        mel('cello', SILK, { oct: -1, vel: 0.85 }),
        mel('cello', space(12) + 'G3:3 A3:1 Bb3 C4 | C4:2 A3 F3 | D3:2 F3 Bb3 | C4:4 A3:2 |', { vel: 0.65 }),
        mel('vln', space(8) + TURN, { vel: 0.79 }),
        mel('flute', space(3) + 'r:4 A4:1 D5 | G5:3 F5:1 D5 Bb4 | C5:4 r:2 | r:3 G4:1 C5 Eb5 | F5:4 r:2 |', { vel: 0.6 }),
        ...waltz(),
        sparkle(48),
      ],
    },
    shade: {
      bars: 16,
      chords: LOWER + RISE,
      parts: [
        mel('flute', REED, { vel: 0.83 }),
        mel('cello', space(8) + BRIDGE, { vel: 0.89 }),
        mel('vln', space(8) + 'D5:4 Bb4:2 | Eb5:4 G5:2 | F5:4 Eb5:2 | D5:4 r:2 | G5:4 Bb4:2 | A4:4 C5:2 | Eb5:2 D5 C5 | F5:6 |', {
          vel: 0.59,
        }),
        arp('keys', '0:1 2 1 3 2 4 | 0:1 2 4 3 2 1', { lo: 'C3', hi: 'D4', vel: 0.61, gate: 1.45 }),
        bass('bass', 'b:4 5:2 | b:4 r:2', { lo: 'F2', hi: 'C4', vel: 0.79 }),
        comp('pizz', "r:2 c':2 c':2 | r:2 c':2 r:2", { ...SOFT, vel: 0.68 }),
        cresc(pad('strings', { lo: 'F3', hi: 'D5', n: 3, from: 12, vel: 0.56 }), 0.62, 1.08),
      ],
    },
    airborne: {
      bars: 16,
      chords: HIGH + CLOSE,
      parts: [
        sparkle(0),
        sparkle(48),
        mel('vln', SKY + FOLD, { vel: 0.85 }),
        mel('cello', BACK, { vel: 0.69 }),
        mel(
          'flute',
          space(8) + 'Bb4:4 D5:2 | A4:2 C5 F5 | F5:2 D5 Bb4 | C5:3 D5:1 Eb5 F5 | Bb4:3 D5:1 Bb4 G4 | Eb5:4 C5:2 | A4:2 C5 Eb5 | D5:4 r:2 |',
          { vel: 0.7 },
        ),
        pad('strings', { lo: 'F3', hi: 'D5', n: 3, vel: 0.46 }),
        ...waltz(true),
      ],
    },
    last: {
      bars: 8,
      chords: MAIN,
      parts: [
        mel('flute', SILK, { vel: 0.79 }),
        mel(
          'cello',
          'Bb3:4 F3:2 | C4:3 Bb3:1 A3 F3 | G3:2 D3 G3 | A3:4 D3:2 | G3:2 D4 G3 | E3:2 G3 Bb3 | C4:2 G3:1 Bb3 C4 G3 | A3:4 r:2 |',
          { vel: 0.65 },
        ),
        comp('pizz', "r:2 c':2 c':2", { ...SOFT, vel: 0.72 }),
        ...waltz(true),
      ],
    },
    bow: {
      bars: 4,
      chords: 'Bb:6 Eb:6 Cm7:6 F7:6',
      parts: [
        mel('keys', 'F4+D5:3 F5:1 D5 C5 | G4+Bb4:3 Eb5:1 D5 Bb4 | G4+Eb5:3 C5:1 Bb4 G4 | F4+A4:2 Eb4+C5:2 r:2 |', { vel: 0.86 }),
        mel('cello', 'Bb2:6 | Eb3:6 | C3:6 | F3:4 r:2 |', { vel: 0.64 }),
        arp('harp', '0:1 1 2 3 4 5', { lo: 'D3', hi: 'D4', vel: 0.53, gate: 1.8, to: 3 }),
        mel('vln', 'r:6 | r:6 | r:6 | r:3 F4:1 A4 C5 |', { vel: 0.67 }),
      ],
    },
  },
  form: ['silk', 'ribbon', 'shade', 'airborne', 'last', 'bow'],
  loopFrom: 1,
};
