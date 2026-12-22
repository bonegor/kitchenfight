/** Sottosopra • Il Panettone Industriale
 * La notte dei canditi begins F C A G. The factory springs
 * shut and sends those four bells back down the belt as G A C F.
 * A toy ballet in six with the odd lost step. */
import { arp, bass, comp, cresc, mel, pad, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(6);
const A = 'F F/C C7 C7/E F Dm Gm C7';
const B = 'F F/C C7 C7/E Dm Gm C7 F';
const C = 'Fm C7 Db Ab/Eb Bbm Fm/C G7 C7';
const D = 'F A7 Dm D7 Gm F/A G7 C7';
const FLIP = `
  G4':1 A4 C5!:2 F4':2 | r:1 A4 C5 E5 F5':2 |
  E5:2 D5:1 C5 G4':2 | Bb4:1 G4 E4 C4 r:2 |
  G4':1 A4 C5!:2 F4':2 | F5:1 E5 D5 A4 F4':2 |
  G4:2 Bb4:1 D5 F5:2 | E5*:2 D5:1 C5 r:2 |
`;
const TWIRL = `
  G4':1 A4 C5!:2 F4':2 | r:1 A4 C5 E5 F5':2 |
  E5:2 D5:1 C5 G4':2 | Bb4:1 G4 E4 C4 r:2 |
  D4!:2 F4:1 A4 D5:2 | F5:1 E5 D5 Bb4 G4:2 |
  G5:1 F5 E5 D5 C5 Bb4 | A4:2 F4':2 r:2 |
`;
const FALL = `
  C5!:2 Ab4:1 G4 F4:2 | E4:1 G4 C5 G4 E4:2 |
  Db4:2 F4:1 Ab4 Db5:2 | C5:3 Bb4:1 Ab4 G4 |
  F4:2 Bb4:1 Db5 F5:2 | Eb5:1 Db5 C5 Ab4 F4:2 |
  B3!:1 D4 F4 G4 B4 D5 | C5:2 E5:2 G5!:2 |
`;
const SPRING = `
  F5:2 E5:1 D5 C5:2 | A4:1 C#5 E5 G5 E5 C#5 |
  D5:2 F5:1 A5 F5 D5 | C5:2 A4:2 F#4:2 |
  Bb4!:1 A4 G4 A4 Bb4 D5 | C5:2 A4:1 G4 F4:2 |
  G4:1 A4 B4 D5 F5 G5 | E5!:2 G4':2 C4':2 |
`;
const BOX = `
  F3!:2 C4:2 A3:1 G3 | F3:3 A3:1 C4 A3 |
  G3:2 C4:2 E3:2 | C4:2 Bb3:2 G3:2 |
  A3:1 G3 F3 G3 A3 C4 | D4:2 A3:2 F3:2 |
  D3!:2 G3:2 Bb3:2 | C4:2 G3:2 E3:2 |
`;
const LOW = { lo: 'D2', hi: 'F3', vel: 0.86, gate: 0.8 };
const HI = { lo: 'A3', hi: 'C5', n: 3, vel: 0.71 };
function toys(rush = false): Part[] {
  return [
    bass('pizz', rush ? "b!:2 5':1 8 3:1 a" : "b!:3 r:1 5':2 | b!:2 5':2 a:2", LOW),
    comp('harp', "r:2 c':2 c':2 | r:1 c':1 r:2 c':2", { ...HI, vel: 0.74, gate: 0.81, strum: 0.012 }),
    play('woodblock', rush ? 'X.x.ox|x.x.ox' : 'X...x.|x.o...', 0.69),
    play('triangle', 'X.....|....x.', 0.63),
    play('bassDrum', rush ? 'X...o.|x..o.x' : 'x.....|o.....', 0.74),
  ];
}

export const panettone: SongDef = {
  id: 'b_panettone',
  bpm: 156,
  stepsPerBeat: 2,
  barSteps: 6,
  scale: 'F major',
  gainDb: 0.5,
  humanize: 0.0033,
  reverb: chamber,
  channels: ensemble({
    celesta: -6.84,
    flute: -7.35,
    oboe: -4.7,
    bassoon: -5.28,
    violin: -8.32,
    strings: -12.13,
    pizz: -6.83,
    harp: -7.62,
    bell: -3.67,
    glock: -9.34,
    woodblock: -9.38,
    triangle: -8.14,
    bassDrum: -7.35,
    snare: -7.96,
    ratchet: -14.8,
  }),
  sections: {
    wind: bar(
      'F F C7 C7',
      mel('bell', 'F4:2 C5:2 A4:1 G4 | r:6 | G4:1 A4 C5:2 F4:2 | r:6 |', { vel: 0.79 }),
      mel('pizz', 'F3!:2 C4:2 A3:1 G3 | F3!:2 r:4 | G3:2 Bb3:2 C4:2 | E4!:2 D4:1 C4 Bb3 G3 |'),
      play('ratchet', 'X.....|x.x.x.', 0.68),
      play('woodblock', 'X.x.xo|X.....', 0.83),
    ),
    box: bar(
      A,
      mel('celesta', FLIP, { vel: 0.87 }),
      mel('bassoon', BOX, { vel: 0.81 }),
      ...toys(),
      mel('glock', FLIP, { minDur: 2, oct: 1, vel: 0.6 }),
    ),
    reel: bar(
      B,
      mel('flute', TWIRL, { vel: 0.88 }),
      mel('violin', TWIRL, { vel: 0.66, gate: 0.62 }),
      ...toys(),
      play('snare', '..x.o.|..o.xo', 0.72, 4),
    ),
    dark: bar(
      C,
      mel('oboe', FALL, { vel: 0.8 }),
      mel('bassoon', FALL, { vel: 0.76, oct: -1 }),
      pad('strings', { ...HI, vel: 0.63, gate: 0.95 }),
      arp('celesta', '0:1 3 2 1 4 3', { ...HI, vel: 0.63 }),
      play('triangle', 'X.....|....x.', 0.69),
      play('bassDrum', 'x.....|....o.', 0.73),
    ),
    leap: bar(
      D,
      mel('violin', SPRING, { vel: 0.87 }),
      mel('celesta', SPRING, { vel: 0.76 }),
      ...toys(true),
      cresc(play('snare', 'x.o.xo|x.oxox', 0.75, 4), 0.81, 1.08),
    ),
    pin: bar(
      'F Fm C7 C7',
      mel('bell', 'G4:1 A4 C5:2 F4:2 | G4:1 Ab4 C5:2 F4:2 | G4:1 Bb4 C5:2 E4:2 | r:6 |', { vel: 0.82 }),
      mel('flute', 'F5:2 C6:2 A5:1 G5 | F5:2 C6:2 Ab5:1 G5 | E5:2 C6:2 Bb5:1 G5 | E5:2 D5:1 C5 Bb4 G4 |', { vel: 0.75 }),
      play('woodblock', 'X.x.x.|X.....', 0.86),
      play('ratchet', 'X.x.x.', 0.7, 3),
    ),
    flips: bar(
      A,
      mel('violin', FLIP, { vel: 0.82 }),
      mel('celesta', FLIP, { oct: 1, vel: 0.69 }),
      mel('bassoon', BOX, { vel: 0.84 }),
      ...toys(true),
      play('snare', '..x..o|..o.x.', 0.69),
    ),
    landing: bar(
      B,
      mel('oboe', TWIRL, { vel: 0.81 }),
      mel('flute', TWIRL, { vel: 0.69 }),
      mel('glock', TWIRL, { oct: 1, minDur: 2, vel: 0.62 }),
      ...toys(true),
      play('snare', 'x..o.x|x.oxos', 0.7),
    ),
    crank: bar(
      'Bb F/A Gm C7',
      mel('bassoon', "F3:2 Bb3:2 D4:2 | C4:2 A3:2 F3:2 | G3:1 A3 Bb3 D4 F4 D4 | C4:2 G3':2 r:2 |"),
      mel('celesta', 'F5:2 D5:1 C5 Bb4:2 | A4:2 C5:1 F5 A5:2 | Bb5:1 A5 G5 F5 E5 D5 | C5!:1 D5 E5 G5 r:2 |'),
      play('woodblock', 'X.x.xo|X.x.ox', 0.77),
      play('ratchet', 'X.....', 0.73, 3),
    ),
  },
  form: ['wind', 'box', 'reel', 'dark', 'leap', 'pin', 'flips', 'landing', 'crank'],
  loopFrom: 1,
};
