/**
 * Tre grani di pepe • Tonnarelli Cacio e Pepe.
 * 80 bars in 5/8. A little clockwork trio drops three notes into two
 * offbeats. The G-major middle section turns the mill the other way (2+3).
 */
import { arp, bass, comp, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const pause = (n: number) => 'r:5 | '.repeat(n);
const GRIND = `
  E4!:1 B4 G4 E4':1 r | D#4:1 F#4 A4 B4':2 |
  E4!:1 B4 G4 E4':1 r | C5:2 B4:1 A4 G4 |
  A4:1 C5 E5 D5':1 C5' | B4:2 G4:1 E4 B3 |
  C4:1 E4 G4 F#4 E4 | D#4:3 B3:1 D#4 |
`;
const CORNS = `
  E4:1 B4 G4 E4':1 r | D#4:1 F#4 A4 B4':2 |
  G4:1 B4 E5 D5:2 | C5:2 A4:1 F#4 A4 |
  B4:2 G4:1 E4 G4 | A4:1 C5 E5 C5 A4 |
  F#4:1 A4 B4 D#5:2 | E5!:2 r:1 B4' G4' |
`;
const SPIN = `
  G4:2 D5:2 B4:1 | A4:2 C5:1 A4 F#4 |
  G4:2 B4:2 D5:1 | E5:2 G5:1 F#5 E5 |
  D5:2 B4:1 G4 D4 | E4:2 G4:1 B4 C5 |
  A4:2 E5:1 D5 C5 | B4:3 A4:1 F#4 |
`;
const SPRINKLE = `
  G4:2 D5:2 B4:1 | A4:2 C5:1 A4 F#4 |
  B4:2 D5:1 G5 F#5 | E5:2 C5:1 A4 G4 |
  F#4:2 B4:1 D5 F#5 | E5:2 C5:1 B4 A4 |
  G4:2 E4:1 F#4 G4 | F#4:2 D#4:2 B3:1 |
`;
const MELT = `
  B3:2 G4:2 E4:1 | C4:3 E4:1 G4 | A4:2 E4:1 C4 A3 | B3:3 G3:2 |
  F#3:2 A3:1 D4 C4 | B3:3 D4:2 | C4:2 A3:1 F#3 A3 | B3:2 D#4:2 r:1 |
`;
const CROWN = `
  E5:1 B4 G4 E4:2 | F#4:1 A4 B4 D#5:2 | E5:1 D5 B4 G4:2 | A4:1 C5 E5 G5:2 |
  F#5:2 B4:1 C5 D5 | C5:1 A4 F#4 E4 D#4 | E4:1 G4 B4 E5:2 | D#5:1 B4 A4 F#4:2 |
`;
const BOTTOM = `
  E3:2 G3:1 B3:2 | F#3:1 D#3 F#3 B3:2 | E3:2 B3:1 G3:2 | E3:1 G3 C4 B3 G3 |
  C4:2 E4:1 C4 A3 | G3:3 B3:2 | E3:1 C3 E3 G3:2 | F#3:3 B2:2 |
`;
const A = 'Em:5 B7:5 Em:5 C:5 Am:5 Em/G:5 C:5 B7:5 ';
const B = 'Em:5 B7:5 Em:5 D7:5 Em/G:5 Am:5 B7:5 Em:5 ';
const C = 'G:5 D7:5 G/B:5 C:5 G:5 C:5 D7:5 G:5 ';
const D = 'G:5 D7:5 G:5 Am:5 Bm:5 Am:5 Em/G:5 B7:5 ';
const E = 'Em:5 C:5 Am:5 Em/G:5 D7:5 G:5 F#m7b5:5 B7:5 ';
const F = 'Em:5 B7:5 Em/G:5 C:5 Bm:5 B7:5 Em:5 B7:5 ';
const PIZZ = { lo: 'F3', hi: 'G4', vel: 0.72, n: 3 };
const LOW = { lo: 'F2', hi: 'C4', gate: 0.68, vel: 0.78 };
const TAPS = { X: { v: 0.78 }, x: { v: 0.52 }, s: { v: 0.35 } };
const turn = (step: number, fast = false) => hits('mill', [[step, 60, fast ? 0.54 : 0.44]], fast ? 1 : 0);

function ticks(reverse = false): Part[] {
  return [
    bass('tuba', reverse ? 'b:2 5:2 r:1 | b:2 5:2 a:1' : "b:2 r:1 5':2 | b:2 r:1 5:1 a", LOW),
    comp('pizz', reverse ? "r:1 c':1 r c' c' | r:1 c':1 r c':2" : "r:1 c':1 c' r c' | r:1 c':2 r:1 c'", PIZZ),
    drums('wood', reverse ? 'X.x.s | x..sx' : 'X..x. | ss.xs', TAPS, { vel: 0.84 }),
    drums('shaker', reverse ? 'x.X.s | xsXsx' : 'X.sx. | Xsxxs', TAPS, { vel: 0.86 }),
  ];
}

export const cacioepepe: SongDef = {
  id: 'cacioepepe',
  bpm: 127,
  stepsPerBeat: 2,
  barSteps: 5,
  scale: 'E minor',
  gainDb: 0.24,
  humanize: 0.004,
  reverb: { rt60: 1.05, size: 0.81, damp: 0.5, predelay: 0.013, er: 0.36, hp: 275, lp: 8000, wet: 1.14 },
  channels: {
    xyl: { inst: 'xylophone', gain: -8.95, pan: -0.09, send: 0.21, hum: 0.63 },
    bassoon: { inst: 'bassoon', gain: -3.1, pan: -0.13, send: 0.2 },
    clar: { inst: 'clarinet', gain: -4, pan: 0.13, send: 0.22 },
    flute: { inst: 'flute', gain: -5.3, pan: 0.17, send: 0.24 },
    tuba: { inst: 'tuba', gain: -6.6, pan: 0, send: 0.08, hum: 0.5 },
    keys: { inst: 'harpsi', gain: -9.9, pan: 0.31, send: 0.13, hum: 0.42 },
    strings: { inst: 'strings', gain: -12.8, pan: -0.29, send: 0.26, hum: 0 },
    pizz: { inst: 'pizz', gain: -6.75, pan: -0.25, send: 0.14, hum: 0.53 },
    wood: { inst: 'woodblock', gain: -8.35, pan: -0.19, send: 0.17, hum: 0.36 },
    shaker: { inst: 'shaker', gain: -4.1, pan: 0.35, send: 0.15, hum: 0.6 },
    mill: { inst: 'ratchet', gain: -10.5, pan: 0.28, send: 0.17 },
  },
  sections: {
    crank: {
      bars: 4,
      chords: 'Em:5 Em:5 C:5 B7:5',
      parts: [
        mel('xyl', "E5:1 B5 G5 E5':1 r | E5:1 B5 G5 E5':1 r | C5:1 E5 G5 C6:2 | B5:1 A5 F#5 D#5:2 |", { vel: 0.83 }),
        mel('bassoon', 'r:3 B3:1 G3 | r:3 B3:1 G3 | C3:3 E3:2 | B2:3 F#3:2 |'),
        turn(0),
        turn(5),
        drums('wood', 'sssX. | ...Xx', TAPS),
      ],
    },
    three: {
      bars: 16,
      chords: A + B,
      parts: [
        mel('clar', GRIND + CORNS, { vel: 0.85, gate: 0.82 }),
        mel('bassoon', BOTTOM, { vel: 0.72 }),
        mel(
          'xyl',
          pause(8) + 'E5:1 B5 G5 r:2 | r:3 B5:2 | G5:1 B5 E6 r:2 | C6:2 r:3 | r:2 G5:1 E5 G5 | r:3 C6:1 A5 | F#5:1 A5 B5 r:2 | E6:2 r:3 |',
          { vel: 0.61 },
        ),
        ...ticks(),
      ],
    },
    two: {
      bars: 16,
      chords: C + D,
      parts: [
        mel('flute', SPIN + SPRINKLE, { vel: 0.83 }),
        mel(
          'clar',
          pause(8) +
            'B3:2 G4:2 D4:1 | F#4:2 A4:1 F#4 D4 | G4:2 B4:1 D5 C5 | C5:2 A4:1 E4 C4 | D4:2 F#4:1 B4 D5 | C5:2 A4:1 G4 E4 | E4:2 B3:1 D4 E4 | D#4:2 B3:2 F#3:1 |',
          { vel: 0.7 },
        ),
        arp('keys', '0:1 2 3 2 1 | 0 2 4 2 3', { ...PIZZ, lo: 'C3', hi: 'D4', vel: 0.62, gate: 1.4 }),
        ...ticks(true),
        turn(38),
        turn(78, true),
      ],
    },
    hush: {
      bars: 8,
      chords: E,
      parts: [
        mel('bassoon', MELT, { vel: 0.88 }),
        arp('pizz', '0:2 1:1 2 3 | 2:2 1:1 0:2', { ...PIZZ, vel: 0.9 }),
        pad('strings', { lo: 'B3', hi: 'A4', vel: 0.45, n: 3 }),
        mel(
          'xyl',
          'r:3 G5:1 B5 | r:3 C6:1 G5 | r:3 A5:1 E5 | r:3 B5:1 G5 | r:2 A5:1 D6 C6 | B5:2 r:3 | C6:2 r:1 F#5:2 | B5:1 A5 F#5 D#5:2 |',
          { vel: 0.63 },
        ),
        turn(39),
      ],
    },
    shower: {
      bars: 16,
      chords: F + B,
      parts: [
        mel('clar', CROWN, { vel: 0.87 }),
        mel('xyl', pause(8) + CORNS, { oct: 1, vel: 0.82 }),
        mel(
          'bassoon',
          BOTTOM +
            'G3:2 E3:1 G3:2 | F#3:2 B2:1 F#3:2 | E3:2 G3:1 B3:2 | A3:2 F#3:1 D3:2 | E3:2 B3:1 G3:2 | C4:2 A3:1 E3:2 | D#3:1 F#3 A3 B3:2 | G3:2 r:3 |',
          { vel: 0.71 },
        ),
        arp('keys', '0:1 1 3 2 1 | 0 2 1 3 4', { ...PIZZ, lo: 'C3', hi: 'C4', vel: 0.66 }),
        ...ticks(),
      ],
    },
    return: {
      bars: 16,
      chords: A + B,
      parts: [
        mel('bassoon', GRIND, { oct: -1, vel: 0.89 }),
        mel('clar', pause(8) + CORNS, { vel: 0.88 }),
        mel(
          'flute',
          'B4:2 r:1 G5:2 | A4:2 r:1 F#5:2 | G4:2 r:1 B4:2 | E5:3 F#5:1 G5 | E5:3 C5:2 | B4:2 r:1 G4:2 | C5:1 E5 G5 E5 C5 | B4:3 r:2 |',
          { vel: 0.62 },
        ),
        mel(
          'xyl',
          pause(8) +
            "B4:1 E5 B5 G5':1 r | F#5:1 A5 F#5 D#5:2 | B4:1 E5 G5 B5:2 | A5:2 F#5:1 D5 F#5 | G5:2 E5:1 B4 E5 | E5:1 A5 C6 A5 E5 | D#5:1 F#5 A5 B5:2 | G5:2 r:3 |",
          { vel: 0.7 },
        ),
        ...ticks(),
        turn(35),
        turn(75, true),
      ],
    },
    blink: {
      bars: 4,
      chords: 'Em:5 C:5 F#m7b5:5 B7:5',
      parts: [
        mel('keys', 'E4:1 B4 G4 E4:1 B3 | E4:1 C5 G4 E4:1 C4 | F#4:1 A4 C5 E5:1 A4 | B4:1 A4 F#4 D#4:1 B3 |', { vel: 0.89 }),
        bass('tuba', 'b:2 r:3', LOW),
        comp('pizz', "r:3 c':2", PIZZ),
        turn(13),
        turn(18),
      ],
    },
  },
  form: ['crank', 'three', 'two', 'hush', 'shower', 'return', 'blink'],
  loopFrom: 1,
};
