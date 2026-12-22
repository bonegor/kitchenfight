/** Fuori misura • Il Pizzone Abissale
 * Every time the heavy pan lands the band misses a beat. Swing in
 * twelve steps to a bar. The trombone starts on the floor, then the
 * clarinet takes one long running jump to the top of the band. */
import { bass, comp, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(12);
const A = 'Bb7 Eb7 Bb7 Bb7 Eb7 Edim7 Bb7/F G7';
const B = 'Cm7 F7 Bb7 G7 C7 C7 F7 F7';
const M = 'Dm7 G7 Cm7 F7 Dm7 G7 C7 F7';
const PAN = `
  Bb2!:3 r:2 D3:1 F3!:3 Ab3':2 F3:1 | Gb3:2 G3:1 Bb3!:3 r:3 r:2 G3:1 |
  F3!:3 D3:2 Db3:1 Bb2!:3 r:2 Ab2:1 | Bb2!:5 r:1 r:6 |
  Eb3!:3 r:2 G3:1 Bb3!:3 Db4':2 Bb3:1 | A3:1 Bb3 B3 Db4!:3 Bb3:3 G3:3 |
  F3!:2 G3:1 Ab3:3 Bb3:3 Ab3:2 F3:1 | G3!:5 r:1 D3:3 B2:3 |
`;
const FIRE = `
  G4!:3 r:2 Eb4:1 G4!:3 Bb4':2 G4:1 | A4:2 C5:1 Eb5:3 C5:3 r:2 Ab4:1 |
  A4:1 Bb4 B4 C5!:2 Bb4:1 F4!:2 D4:1 Db4:2 Bb3:1 | B3:3 D4:2 G4:1 B4!:3 r:2 B4:1 |
  C5!:3 G4':2 E4:1 C4!:3 r:2 E4:1 | G4:1 A4 Bb4 G4:2 E4:1 G4:3 Bb4:2 G4:1 |
  A4:1 Bb4 C5 A4:2 F4:1 C4:3 Eb4:2 F4:1 | F4!:3 r:3 F4':2 r:1 r:3 |
`;
const RUN = `
  F4:1 G4 A4 C5:2 D5:1 E5!:2 F5:1 E5:2 D5:1 | B4:2 G4:1 D4:3 r:3 B3:1 D4 G4 |
  C5:1 D5 Eb5 G5!:3 r:2 Eb5:1 D5:2 C5:1 | A4:2 C5:1 Eb5:2 C5:1 A4:2 F4:1 Eb4:2 C4:1 |
  D4!:2 F4:1 A4:1 Bb4 B4 C5:2 D5:1 F5:2 A5:1 | G5!:5 E5:1 D5:2 B4:1 G4:2 F4:1 |
  E4!:1 F4 G4 Bb4:1 C5 D5 E5:1 F5 G5 Bb5!:3 | A5!:3 C6!:3 F5!:3 r:3 |
`;
const REPLY = `
  r:6 r:5 Bb4:1 | Eb5!:2 Db5:1 Bb4!:3 r:6 |
  r:12 | F4:2 G4:1 Ab4!:2 Bb4:1 Ab4':2 F4:1 D4!:3 |
  r:6 G4:3 Bb4:3 | A4:2 Bb4:1 Db5:3 r:3 E5':3 |
  D5:2 C5:1 Bb4:3 F4:3 D4:3 | B3!:3 D4!:3 G4!:3 r:3 |
`;
const BRASS = { lo: 'F3', hi: 'G4', n: 3, vel: 0.72, gate: 0.66 };
const KEYS = { lo: 'A3', hi: 'D5', n: 4, vel: 0.64, gate: 0.79 };
const LOW = { lo: 'E1', hi: 'F3', vel: 0.84, gate: 0.86 };
function walk(hard = false): Part[] {
  return [
    bass('uprightBass', 'b!:3 3:3 5!:3 a:3 | b!:3 5:3 7:2 5:1 a:3', LOW),
    play('hatC', 'x..x.ox..X.o|x..x.ox....o', 0.74),
    play('hatO', '............|.........x..', 0.76),
    play('snare', hard ? '...X.s..oX..|...X.o..xXox' : '...x.....x.s|...x.s...x..', 0.81),
    play('kick', hard ? 'X....ox..x..|X..X..X....x' : 'X.....x....o|x....oX.....', 0.79),
    comp('piano', "r:3 c':2 c!:3 c':1 r:3 | r:2 c':1 r:3 c:2 r:1 c':3", KEYS),
  ];
}

export const deepdish: SongDef = {
  id: 'b_deepdish',
  bpm: 142,
  stepsPerBeat: 3,
  barSteps: 12,
  scale: 'Bb major',
  gainDb: -0.52,
  humanize: 0.0048,
  reverb: chamber,
  channels: ensemble({
    trombone: -4.6,
    tuba: -8.9,
    brass: -11.98,
    brassSoft: -10.81,
    clarinet: -4.6,
    trumpet: -6.55,
    piano: -6.12,
    uprightBass: -3.35,
    snare: -7.9,
    kick: -11.06,
    hatC: -4.94,
    hatO: -6.45,
    panClang: -3.86,
    cymbal: -9.75,
  }),
  sections: {
    thump: bar(
      'Bb7 Eb7 Bb/F F7',
      mel(
        'trombone',
        'Bb2!:3 r:2 F3:1 Bb3!:3 r:3 | Eb3!:3 r:2 G3:1 Bb3!:3 r:3 | F3:2 Ab3:1 Bb3:3 D4!:2 Bb3:1 Ab3:2 G3:1 | F3!:3 r:3 r:6 |',
      ),
      bass('tuba', 'b!:3 r:3 5!:3 r:3', { lo: 'E2', hi: 'A3', vel: 0.77 }),
      comp('brass', 'c!:3 r:3 c!:3 r:3', BRASS),
      play('panClang', 'X.....x.....', 0.73, 0, 2),
      play('kick', 'X.....X.....', 0.9),
      play('snare', '...x.....x..|...x.....x..|x..x..X..x..|X....sosoxxX', 0.87),
    ),
    iron: bar(
      A,
      mel('trombone', PAN, { vel: 0.93 }),
      mel('trumpet', REPLY, { vel: 0.8 }),
      ...walk(),
      play('cymbal', 'X...........', 0.65, 0, 1),
    ),
    oven: bar(
      B,
      mel('trumpet', FIRE, { vel: 0.85 }),
      ...walk(),
      comp('brassSoft', "r:5 c':1 r:2 c!:3 r:1 | c!:3 r:6 c':3", BRASS),
      play('panClang', 'X.....X.....', 0.69, 7),
    ),
    fireEscape: bar(
      M,
      mel('clarinet', RUN, { vel: 0.86 }),
      ...walk(),
      comp('brass', "c':2 r:1 r:3 c':2 r:4 | r:3 c!:2 c':1 r:6", { ...BRASS, vel: 0.6 }),
      play('cymbal', 'X...........', 0.68, 0, 1),
    ),
    heavy: bar(
      A,
      mel('trombone', PAN, { vel: 0.9 }),
      mel('trumpet', PAN, { oct: 1, vel: 0.75 }),
      mel('clarinet', REPLY, { vel: 0.75 }),
      ...walk(true),
      comp('brass', "c':3 r:3 c':3 r:3 | r:3 c':3 r:2 c!:3 r:1", BRASS),
      play('panClang', 'X.....x.....', 0.65, 6),
    ),
    spill: bar(
      'Cm7 F7 Bb7 F7',
      mel('trumpet', 'G4!:2 F4:1 Eb4:3 G4:2 Ab4:1 A4:2 Bb4:1 | C5!:3 Eb5!:3 F5!:3 r:3 | F5!:3 D5!:3 Bb4!:3 F4!:3 | Eb4!:3 r:3 r:6 |'),
      mel(
        'trombone',
        'C3:3 Eb3:3 G3:2 Ab3:1 A3:2 Bb3:1 | C4!:3 A3!:3 F3!:3 r:3 | Bb3!:3 F3!:3 D3!:3 Bb2!:3 | A2!:3 r:3 F3:2 Eb3:1 C3:2 A2:1 |',
      ),
      comp('brass', 'c!:3 c!:3 c!:3 r:3', BRASS),
      bass('uprightBass', 'b!:3 3:3 5:3 a:3', LOW),
      play('kick', 'X..x..X.....', 0.87),
      play('snare', '...X.....X..|...X..x.....|X..X..X..X..|X....sosoxxX', 0.88),
      play('cymbal', 'X...........', 0.86, 2, 3),
    ),
  },
  form: ['thump', 'iron', 'oven', 'fireEscape', 'heavy', 'spill'],
  loopFrom: 1,
};
