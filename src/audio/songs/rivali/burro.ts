/** La pista di burro • Il Panetto Supremo
 * A skating polka in A major. The flute slips down in semitones.
 * Harp and glock catch it on their way up. Four bars of tiptoeing
 * precede the return in double strings. */
import { arp, bass, comp, cresc, mel, pad, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(8);
const A = 'A A E7 E7 Bm E7 A E7';
const B = 'A A E7 E7 Bm E7 A A7';
const LEFT = `
  E5!:2 C#5':1 E5 A5:2 G#5:1 G5 | F#5:1 F5 E5 D#5 E5:2 A4':2 |
  B4!:2 G#4':1 B4 D5:2 C#5:1 C5 | B4:1 A4 G#4 G4 G#4:2 E4':2 |
  F#4:2 B4:2 D5:1 C#5 B4 A4 | G#4:2 B4:2 E5:1 D5 C#5 B4 |
  A4:1 B4 C#5 D5 E5:2 A5':2 | G#5:1 G5 F#5 F5 E5':2 r:2 |
`;
const RIGHT = `
  E5!:2 C#5':1 E5 A5:2 G#5:1 G5 | F#5:1 F5 E5 D#5 E5:2 A4':2 |
  B4!:2 G#4':1 B4 D5:2 C#5:1 C5 | B4:1 A4 G#4 G4 G#4:2 E4':2 |
  D5:3 F#4:1 B4!:2 D5:2 | E5:2 D5:1 B4 G#4:2 E4:2 |
  A4!:1 B4 C#5 D5 E5 F#5 G#5 A5 | G5!:2 E5':2 C#5':2 A4':2 |
`;
const EDGES = `
  A4:2 E4':2 C#4:4 | r:4 A3:2 C#4':2 |
  D4:2 B3':2 G#3:4 | r:4 E4:2 D4':2 |
  D4:2 F#4:2 B3:4 | D4:2 E4:2 G#3:4 |
  C#4:4 B3:2 C#4:2 | D4:2 B3:2 G#3:2 E3:2 |
`;
const MIRROR = `
  A4:2 D5:4 A4:2 | G#4:2 A4:1 B4 A4:2 F#4:2 |
  G4:2 A4:2 B4:2 E5:2 | C#5:3 B4:1 A4:2 G4:2 |
  F#4:1 G4 A4 B4 A4:2 D4:2 | D#4:1 E4 F#4 G4 F#4:2 B3:2 |
  E4:2 F#4:2 G4:2 C#5:2 | D5:4 r:2 D4':2 |
`;
const CRACK = `
  F#4!:2 B4':2 D5!:3 E5:1 | F5:2 C#5':2 A#4!:2 F#4':2 |
  B4:1 C#5 D5 C#5 B4 A#4 B4 C#5 | D5:4 A4:2 D5':2 |
  B4:2 E5:1 D5 C#5:2 G#4:2 | A4:1 B4 C#5 D5 E5:2 F#5:2 |
  E5:1 D#5 D5 C#5 C5 B4 Bb4 A4 | G#4!:2 B4!:2 E5!:2 r:2 |
`;
const LO = { lo: 'D2', hi: 'F#3', vel: 0.81, gate: 0.71 };
const HI = { lo: 'B3', hi: 'E5', n: 3, vel: 0.63, gate: 0.58 };
function skate(fast = false): Part[] {
  return [
    bass('cello', fast ? "b!:2 5':2 8:2 a':2" : "b!:3 r:1 5:3 r:1 | b!:2 3':2 5:2 a':2", LO),
    comp('pizz', "r:2 c':2 r:2 c':2 | r:2 c':2 r:1 c':1 c':2", { ...HI, vel: 0.85 }),
    play('triangle', 'X.....o.|....x...', 0.73),
    play('snare', fast ? 'x.o.X.sx|x.o.X.xo' : '....x...|..o.x..o', 0.72),
  ];
}

export const burro: SongDef = {
  id: 'b_burro',
  bpm: 146,
  stepsPerBeat: 4,
  barSteps: 8,
  scale: 'A major',
  gainDb: -0.43,
  humanize: 0.0029,
  reverb: chamber,
  channels: ensemble({
    flute: -6.55,
    clarinet: -4.15,
    violin: -7.68,
    cello: -6.35,
    strings: -13.34,
    pizz: -6.9,
    harp: -7.35,
    glock: -10.25,
    celesta: -8.32,
    triangle: -9.35,
    snare: -8.82,
    bassDrum: -8.75,
    slapstick: -0.49,
  }),
  sections: {
    push: bar(
      'A A E7 E7',
      mel('pizz', 'A3!:2 C#4:2 E4:2 A4:2 | C#5:2 A4:2 E4:2 C#4:2 | E4:2 G#4:2 B4:2 D5:2 | E5!:2 r:2 r:4 |'),
      cresc(arp('harp', '0:1 1 2 3 4 5 4 3', { ...HI, vel: 0.76 }), 0.74, 1.12),
      mel('flute', 'r:2 E6:1 D#6 D6 C#6 C6 B5 |', { at: 24, vel: 0.81 }),
      play('slapstick', 'X.......', 0.74, 3),
    ),
    glide: bar(
      A,
      mel('flute', LEFT, { vel: 0.92 }),
      mel('clarinet', EDGES, { vel: 0.68 }),
      ...skate(),
      play('bassDrum', 'X.......|x.......', 0.66),
    ),
    turn: bar(
      B,
      mel('violin', RIGHT, { vel: 0.84 }),
      mel('celesta', RIGHT, { vel: 0.63, minDur: 2 }),
      ...skate(),
      arp('harp', '0:1 1 2 3 2 1 2 1', { ...HI, vel: 0.68 }),
      play('slapstick', '......x.', 0.63, 7),
    ),
    ice: bar(
      'D D Em A7 D Bm Em+A7 D',
      mel('clarinet', MIRROR, { vel: 0.89 }),
      mel('harp', MIRROR, { vel: 0.8, oct: 1 }),
      bass('pizz', 'b:2 5:2 8!:2 5:2', { ...LO, vel: 0.91 }),
      pad('strings', { ...HI, vel: 0.58, gate: 0.97 }),
      play('triangle', 'X.......|......x.', 0.69),
    ),
    splinter: bar(
      'Bm F#7 Bm Bm/A E/G# A E7 E7',
      mel('violin', CRACK, { vel: 0.86 }),
      mel('celesta', CRACK, { vel: 0.68 }),
      ...skate(true),
      play('bassDrum', 'X.....o.|X...x...', 0.77),
      play('slapstick', 'X.......', 0.67, 7),
    ),
    ripple: bar(
      A,
      mel('celesta', LEFT, { vel: 0.82 }),
      mel('glock', LEFT, { vel: 0.64, minDur: 2, oct: 1 }),
      mel('cello', EDGES, { vel: 0.84 }),
      arp('harp', '0:1 1 2 3 4 3 2 1', { ...HI, vel: 0.73 }),
      play('triangle', 'X...x...', 0.7),
    ),
    duck: bar(
      'F#m C#7 D E7',
      mel('clarinet', "A4!:2 r:2 F#4':2 r:2 | G#4!:2 r:2 F4':2 r:2 | F#4!:2 E4':2 D4':2 C#4':2 | B3:2 G#3':2 E3:2 r:2 |"),
      mel('flute', "r:2 F#5':2 r:2 A5!:2 | r:2 F5':2 r:2 G#5!:2 | A5!:2 B5':2 C#6':2 D6':2 | E6:2 D6:1 C#6 C6 B5 Bb5 A5 |"),
      play('snare', 'x.......|x.......|x.x.x.x.|X..sxsoX', 0.86),
    ),
    race: bar(
      A,
      mel('violin', LEFT, { vel: 0.79 }),
      mel('flute', LEFT, { vel: 0.74 }),
      mel('clarinet', EDGES, { vel: 0.71 }),
      ...skate(true),
      play('bassDrum', 'X...x...', 0.69),
    ),
    jump: bar(
      B,
      mel('violin', RIGHT, { vel: 0.82 }),
      mel('glock', RIGHT, { vel: 0.63, minDur: 2, oct: 1 }),
      ...skate(true),
      arp('harp', '0:1 1 2 3 4 3 2 1', { ...HI, vel: 0.72 }),
      play('slapstick', '......x.', 0.62, 7),
    ),
    drift: bar(
      'D Dm A/E A/E B7 B7 E7 E7',
      mel('clarinet', 'F#4:2 D4:2 A4:2 F#4:2 | F4:2 D4:2 A4:2 F4:2 | E4:2 C#4:2 A4:2 E4:2 | C#4:2 E4:2 A4:4 |'),
      mel('flute', 'F#5:1 E5 D#5 C#5 B4 A4 G#4 F#4 | D#4:2 F#4:2 A4:2 B4:2 | D5:2 B4:2 G#4:2 E4:2 | B4:1 C#5 D5 D#5 E5:2 r:2 |', {
        at: 32,
      }),
      cresc(arp('celesta', '0:1 1 2 3 4 3 2 1', { ...HI, vel: 0.65 }), 0.87, 1.2),
      bass('pizz', 'b:2 5:2 3:2 a:2', { ...LO, vel: 0.82 }),
      play('snare', 'x...xsox|x...X...', 0.86, 6),
    ),
  },
  form: ['push', 'glide', 'turn', 'ice', 'splinter', 'ripple', 'duck', 'race', 'jump', 'drift'],
  loopFrom: 1,
};
