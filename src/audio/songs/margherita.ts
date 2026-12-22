/**
 * Sotto il Vesuvio • Pizza Margherita. A neighbourhood band in C.
 * 48 bars, 4/4 at 122. The opening fourth goes from a muted-sounding
 * brass call to high woodwind replies and a much quieter mandolin trio.
 */
import { arp, bass, comp, cresc, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const WALK = `
 G4:1 C5:2 E5:1 G5:2 E5:1 C5 | D5:2 B4:1 G4 F4:2 G4 |
 A4:1 B4 C5 D5 E5:3 D5:1 | C5!:4 r:2 E5:1 G5 |
 A5:3 F5:1 D5:2 C5:1 A4 | G4:1 C5 E5 G5 E5:2 C5 |
 D5:1 C5 A4 D5 B4:1 A4 G4 B4 | C5:3 G4':1 C5':2 r:2 |
`;
const ROOFS = `
 G4:1 C5:2 E5:1 G5:2 E5:1 C5 | D5:2 B4:1 G4 F4:2 G4 |
 A4:1 B4 C5 D5 E5:1 F5 G5 E5 | A5:3 F5:1 C5:2 A4 |
 G4:1 B4 D5 F5 E5:2 D5 | C5:1 E5 G5 C6 G5:2 E5 |
 F5:2 A5:1 F5 D5:1 B4 G4 A4 | B4:4 r:2 D5:1 E5 |
`;
const BAND = 'C:8 G7/B:8 Dm7:4 G7:4 C:8 F:8 C/G:8 Dm7:4 G7:4 C:8 ';
const FLAGS = 'C:8 G7/B:8 Dm7:4 C/E:4 F:8 G7:8 C:8 Dm7:4 G7:4 G7:8 ';
const REPLY = `
 E4:1 G4:2 C5:1 E5:2 C5:1 G4 | B4:2 G4:1 D4 D4:2 B3 |
 F4:1 G4 A4 B4 C5:3 B4:1 | G4:4 r:2 C5:1 E5 |
 F5:3 D5:1 A4:2 A4:1 F4 | E4:1 G4 C5 E5 C5:2 G4 |
 A4:1 A4 F4 A4 G4:1 F4 D4 F4 | E4:3 E4':1 G4':2 r:2 |
`;
const TRIO = `
 A4:3 C5:1 F5:2 E5:1 D5 | C5:2 A4 F4:3 A4:1 |
 Bb4:1 A4 G4 Bb4 D5:2 G5 | E5~:4 r:1 C5:1 D5 E5 |
 F5:2 C5:1 A4 G4 A4 C5 F5 | E5:2 A5:1 G5 E5:2 C#5 |
 D5~:3 E5:1 F5:2 A4 | G4:2 C5:2 E5~:4 |
`;
const COURT = 'F:8 F/A:8 Gm7:8 C7:8 F:8 A7:8 Dm:8 C7:8 ';
const DUSK = `
 A4:2 E5:1 C5 A4:2 G4 | F4:1 A4 C5 D5 F5:3 E5:1 |
 D5:2 B4:1 G4 F4 G4 A4 B4 | C5:4 G4:2 E4 |
 F4:1 A4 C5 A4 D5:2 A4 | G4:1 C5 E5 C5 G5:2 E5 |
 F#5:1 E5 D5 A4 F#4:1 A4 D5 C5 | B4:4 r:1 D4:1 E4 F4 |
`;
const MINOR = 'Am:8 Dm:8 G7:8 C:8 Dm7:8 C/E:8 D7:8 G7:8 ';
const COUNTER = `
 C4:2 A3 E4 C4 | A3:2 D4 A3 F3 | G3:2 B3 D4 B3 | E4:3 C4:1 G3:2 C4 |
 A3:2 F3 C4 D4 | E4:2 C4 G3 C4 | D4:2 F#3 A3 F#3 | G3:4 r:2 D4:2 |
`;
const END = `
 G4:1 C5:2 E5:1 G5:2 E5:1 C5 | D5:2 B4:1 G4 F4:2 G4 |
 A4:1 B4 C5 D5 E5:3 D5:1 | C5!:4 r:2 E5:1 G5 |
 A5:3 F5:1 D5:2 C5:1 A4 | G4:1 C5 E5 G5 E5:2 C5 |
 D5:1 C5 A4 D5 B4:1 A4 G4 B4 | C5:4 r:1 E5:1 F5 G5 |
`;
const pause = (n: number) => 'r:8 | '.repeat(n);
const LO = { lo: 'F2', hi: 'C4', gate: 0.75, vel: 0.83 };
const COLOUR = { lo: 'F3', hi: 'G4', n: 3, vel: 0.66, strum: 0.008 };
const STICKS = { X: { v: 0.83 }, x: { v: 0.61 }, s: { v: 0.37 } };
const RIM = { X: { v: 0.76, vr: [4, 5] }, x: { v: 0.65, vr: [0, 1] }, s: { v: 0.42, vr: [2, 3] } };
const crash = (s: number) => hits('cym', [[s, 60, 0.58, 2]]);
function march(full = false): Part[] {
  return [
    bass('tuba', "b:2 5':2 b:2 5':2 | b:2 5':2 b:2 a:2", LO),
    comp('chop', "r:1 c':1 r c' r c' r c' | r:1 c':1 r c' r c':2 r:1 | r:1 c':1 r c' r c' c' r | r:1 c':1 r c' r c':2 c':1", COLOUR),
    drums('snare', 's.xs..X. | s.X...xs', STICKS, { vel: full ? 1 : 0.8 }),
    drums('kick', 'x...X... | x...x..s', STICKS, { vel: 0.85 }),
    drums('tamb', full ? 'X.sxs.xs | Xsx.X.xs' : 'X..sx.s. | x.xs..xs', RIM, { vel: 0.82 }),
  ];
}

export const margherita: SongDef = {
  id: 'margherita',
  bpm: 122,
  stepsPerBeat: 2,
  barSteps: 8,
  scale: 'C major',
  gainDb: 0.26,
  humanize: 0.0054,
  reverb: { rt60: 1.35, size: 1.06, damp: 0.48, predelay: 0.017, er: 0.36, hp: 255, lp: 7950, wet: 1.3 },
  channels: {
    cornet: { inst: 'trumpet', gain: -4.7, pan: 0.07, send: 0.25 },
    reed: { inst: 'clarinet', gain: -3.26, pan: -0.12, send: 0.23 },
    bones: { inst: 'trombone', gain: -6.45, pan: 0.21, send: 0.18 },
    piccolo: { inst: 'piccolo', gain: -5.8, pan: 0.18, send: 0.23 },
    mand: { inst: 'mandolin', gain: -3.75, pan: -0.14, send: 0.19, tremSwell: 0.39 },
    guitar: { inst: 'guitar', gain: -7.3, pan: 0.31, send: 0.17 },
    tuba: { inst: 'tuba', gain: -6.85, pan: 0, send: 0.08, hum: 0.5 },
    chop: { inst: 'accChord', gain: -11.9, pan: -0.21, send: 0.16, hum: 0.5 },
    horn: { inst: 'horn', gain: -9.45, pan: -0.29, send: 0.28 },
    kick: { inst: 'kick', gain: -7.7, pan: 0, send: 0.08 },
    tamb: { inst: 'tamb', gain: -3.1, pan: 0.32, send: 0.14 },
    snare: { inst: 'snare', gain: -5.38, pan: -0.32, send: 0.19, hum: 0.4 },
    cym: { inst: 'crash', gain: -9.7, pan: 0.27, send: 0.29 },
  },
  sections: {
    call: {
      bars: 4,
      chords: 'C:8 F:8 D7:8 G7:8',
      parts: [
        mel('cornet', "r:2 G4':1 G4' C5:3 G4:1 | A4:2 r:1 C5:1 F5:2 C5 | D5:2 A4 D5 F#5 | G5:3 D5:1 B4:2 r:2 |", { vel: 0.81 }),
        mel('bones', 'C3:2 r:2 G3:2 E3 | F3:2 r:2 C4:2 A3 | D3:2 A3 F#3 D3 | G3:2 D3 G3:1 r:3 |', { vel: 0.81 }),
        bass('tuba', 'b:3 r:1 5:2 r:2', LO),
        cresc(drums('snare', 'x.Xss.xs | X.xxxsXs', STICKS), 0.57, 1.05),
        crash(24),
      ],
    },
    street: {
      bars: 8,
      chords: BAND,
      parts: [
        mel('cornet', WALK, { vel: 0.86 }),
        mel('bones', REPLY, { oct: -1, vel: 0.71 }),
        mel('piccolo', pause(3) + 'r:4 E6:1 F6 G6 E6 | F6:2 r:6 | r:4 E6:1 D6 C6 G5 | A5:2 r:2 B5:2 r:2 | C6:3 r:5 |', { vel: 0.55 }),
        ...march(),
      ],
    },
    roofs: {
      bars: 8,
      chords: FLAGS,
      parts: [
        mel('reed', ROOFS, { vel: 0.85 }),
        mel(
          'cornet',
          "r:4 E5':2 C5' | r:4 B4':2 D5' | F5:2 D5 E5 G5 | F5:4 r:4 | B4:2 G4 B4 D5 | E5:2 C5 G4 C5 | D5:2 F5 D5 B4 | G4:4 r:4 |",
          { vel: 0.66 },
        ),
        arp('guitar', '0:1 1 2 3 2 1 2 1', { ...COLOUR, lo: 'C3', hi: 'D4', vel: 0.62, gate: 1.32 }),
        ...march(true),
      ],
    },
    balcony: {
      bars: 8,
      chords: COURT,
      parts: [
        mel('mand', TRIO, { vel: 0.82 }),
        mel('reed', 'r:8 | F4:2 A4 C5:3 A4:1 | Bb4:2 D5 Bb4 G4 | C5:3 G4:1 E4:2 G4 | A4:2 r:6 | r:4 A4:2 E4 | F4:4 A4:2 F4 | E4:4 r:4 |', {
          vel: 0.59,
        }),
        arp('guitar', '0:1 1 2 1 3 2 1 0 | 0 1 2 3 4 2 1 0', { lo: 'C3', hi: 'E4', vel: 0.74, gate: 1.53 }),
        bass('tuba', 'b:3 r:1 5:2 r:2', { ...LO, vel: 0.62 }),
        drums('tamb', '..xs..x. | ..x.X.s.', RIM, { vel: 0.66 }),
        comp('chop', "r:2 c':2 r:2 c':2", { ...COLOUR, vel: 0.53 }),
      ],
    },
    dusk: {
      bars: 8,
      chords: MINOR,
      parts: [
        mel('reed', DUSK, { vel: 0.83 }),
        mel('horn', COUNTER, { vel: 0.74 }),
        mel('mand', pause(4) + 'A5:2 F5:1 C5 D5:2 F5 | E5:1 G5 C6 G5 E5:2 C5 | D5:2 F#5:2 A4:2 D5 | G5~:4 r:4 |', { vel: 0.63 }),
        comp('guitar', "r:1 c':1 r c' r c' r c'", { ...COLOUR, lo: 'D3', hi: 'E4', vel: 0.59 }),
        bass('tuba', 'b:2 r:2 5:2 r:1 a:1', { ...LO, vel: 0.74 }),
        cresc(drums('snare', 's.xs..Xs | x.x.Xsxs', STICKS, { from: 4 }), 0.48, 1.02),
        crash(62),
      ],
    },
    parade: {
      bars: 8,
      chords: BAND,
      parts: [
        mel('cornet', END, { vel: 0.87 }),
        mel('reed', REPLY, { vel: 0.76 }),
        mel(
          'bones',
          'C3:2 G3 C4:3 G3:1 | B3:2 G3 D3 F3 | A3:2 F3 G3 B3 | C4:4 r:4 | A3:3 F3:1 A3:2 C4 | C4:2 G3 E3:3 C3:1 | D3:2 A3 G3 F3 | E3:3 G3:1 C4:2 r:2 |',
          { vel: 0.66 },
        ),
        mel('piccolo', pause(4) + 'C6:2 r:1 A5:1 C6:2 F6 | E6:4 r:2 C6:1 G5 | A5:2 C6:1 D6 F6:2 D6 | C6:3 G5:1 C6:2 r:2 |', { vel: 0.52 }),
        ...march(true),
      ],
    },
    corner: {
      bars: 4,
      chords: 'F:8 C:8 D7:8 G7:8',
      parts: [
        mel('cornet', 'A5:3 G5:1 F5:2 C5 | E5:2 D5 C5 G4 | F#4:1 A4 D5 A4 F#4 A4 D5 F#5 | G5:3 D5:1 B4:2 r:2 |', { vel: 0.79 }),
        mel('reed', 'F5:3 E5:1 C5:2 A4 | C5:2 B4 G4 E4 | D4:2 F#4 A4 D5 | B4:2 r:1 D4:1 F4:2 r:2 |', { vel: 0.69 }),
        pad('horn', { lo: 'C3', hi: 'F4', n: 2, vel: 0.61 }),
        comp('guitar', "c:2 c':2 c:2 r:2", { ...COLOUR, vel: 0.6 }),
        bass('tuba', 'b:2 5:2 b:3 r:1', LO),
        drums('snare', 'x...Xs.. | x.Xss.Xs | XssxXsxs | XsxsX...', STICKS),
        crash(24),
      ],
    },
  },
  form: ['call', 'street', 'roofs', 'balcony', 'dusk', 'parade', 'corner'],
  loopFrom: 1,
};
