/** Rondò piccante • Il Salamone Americano
 * The salami adds a ninth step to the Diavola's tango.
 * A kick on 2+2+2+3 turns into 3+3+3 in the couplets. Each time the
 * refrain comes back a different player tries to hold on to the reins. */
import { arp, bass, comp, mel, pad, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(9);
const A = 'Fm C7 Fm Eb7 Ab Bbm C7 Fm';
const B = 'C7 Db C7 Fm Eb Db G7 C7';
const C = 'Ab Eb/G Fm C7/E Db Ab/C Bbm C7';
const WHEEL = `
  C5!:2 F4':2 Ab4!:2 C5:2 Db5:1 | E5!:2 Db5:1 C5 B4 C5 Bb4!:2 G4:1 |
  F4!:2 Ab4':2 C5!:2 F5:2 C5:1 | Eb5:1 F5 Eb5 Db5 C5 Bb4 G4!:2 Bb4:1 |
  C5!:2 Eb5':2 Ab5!:2 G5:1 F5 Eb5 | Db5!:2 Bb4':2 F4!:2 Bb4:1 C5 Db5 |
  C5!:1 Db5 C5 Bb4 G4 E4 C4!:2 E4:1 | F4!:2 Ab4':2 C5!:2 F5':2 r:1 |
`;
const SPOKES = `
  Ab3!:2 C4:2 F4!:2 Ab4:2 F4:1 | G4:3 E4:3 C4!:3 |
  C4!:2 F4:2 Ab4!:2 C5:2 Ab4:1 | Bb4:3 G4:3 Eb4!:3 |
  Eb4!:2 Ab4:2 C5!:2 Eb5:2 C5:1 | Bb4:2 F4:2 Db4!:2 F4:3 |
  E4!:3 C4:3 G3:3 | Ab3!:2 C4':2 F4!:2 Ab4':2 r:1 |
`;
const SLICE = `
  E5:1 F5 G5 C5!:2 Bb4:1 G4:2 E4:1 | F4:1 Ab4 Db5 F5!:2 Eb5:1 Db5:2 Ab4:1 |
  G4:1 Bb4 C5 E5!:2 Db5:1 C5:2 Bb4:1 | Ab4:1 Bb4 C5 F5!:3 r:2 E5:1 |
  Eb5!:1 F5 G5 Bb5!:2 G5:1 Eb5:2 C5:1 | Db5!:1 Eb5 F5 Ab5!:2 F5:1 Db5:2 Bb4:1 |
  G4:1 A4 B4 D5:1 E5 F5 G5!:2 F5:1 | E5!:3 G4:3 C5!:2 r:1 |
`;
const FLAME = `
  Eb5~:4 C5:2 Ab4:2 C5:1 | Eb5:3 F5:1 G5 F5 Eb5:2 Db5:1 |
  C5~:4 Ab4:2 F4:1 G4 Ab4 | G4:2 Bb4:1 C5:2 Db5:1 E5:2 C5:1 |
  F5:3 Db5:3 Ab4:3 | Eb5~:4 C5:2 Ab4:2 Eb4:1 |
  F4:1 G4 Ab4 Bb4 C5 Db5 F5:2 Db5:1 | E5!:2 Db5:2 C5!:2 Bb4:1 G4 E4 |
`;
const LOW = { lo: 'D2', hi: 'F3', vel: 0.84, gate: 0.77 };
const HIGH = { lo: 'Ab3', hi: 'Db5', n: 3, vel: 0.68 };
function spin(triplets = false): Part[] {
  return [
    bass('contrabass', triplets ? 'b!:3 5!:2 3:1 5!:2 a:1' : 'b!:2 5:2 b!:2 3:2 a:1', LOW),
    comp('guitar', triplets ? "c:2 c':1 r:1 c':1 c':1 c:2 c':1" : "r:1 c':1 r:1 c':1 r:1 c':1 c!:2 c':1", {
      ...HIGH,
      vel: 0.76,
      gate: 0.77,
      strum: 0.012,
    }),
    play('castanets', triplets ? 'Xoox.oxox|X.oxoxX..' : 'X.x.x.Xoo|X.x.X.X.o', 0.82),
    play('tamb', triplets ? 'x.oo.ox.o' : 'x.o.o.X.o', 0.77),
    play('bassDrum', triplets ? 'X..x..x..' : 'X...x.X..', 0.76),
  ];
}

export const pepperoni: SongDef = {
  id: 'b_pepperoni',
  bpm: 132,
  stepsPerBeat: 3,
  barSteps: 9,
  scale: 'F minor',
  gainDb: -2.42,
  humanize: 0.0037,
  reverb: chamber,
  channels: ensemble({
    accordionDry: -5.15,
    accChord: -10.46,
    violin: -6.94,
    strings: -13.08,
    strStab: -10.74,
    cello: -7.42,
    contrabass: -7.01,
    mandolin: -3.86,
    guitar: -8.65,
    clarinet: -4.38,
    castanets: -5.85,
    tamb: -0.26,
    bassDrum: -6.85,
    snare: -8.43,
    slapstick: 0.24,
  }),
  sections: {
    spark: bar(
      'Fm C7',
      mel('violin', "C5!:2 F4':2 Ab4!:2 C5:2 Db5:1 | E5!:1 F5 G5 C6!:3 r:3 |"),
      mel('accordionDry', "C4!:2 F3':2 Ab3!:2 C4:2 Db4:1 | E4!:1 F4 G4 C5!:3 r:3 |"),
      play('castanets', 'X.X.X.Xoo|XooX.oXoX', 0.86),
      play('bassDrum', 'X.X.X.X..|X..X.....', 0.86),
      play('slapstick', '...X.....', 0.75, 1),
    ),
    rondo: bar(
      A,
      mel('accordionDry', WHEEL, { vel: 0.87 }),
      mel('cello', SPOKES, { vel: 0.74, oct: -1 }),
      ...spin(),
      comp('strStab', "c':2 r:4 c!:2 r:1", { ...HIGH, vel: 0.62 }),
    ),
    blade: bar(
      B,
      mel('clarinet', SLICE, { vel: 0.86 }),
      mel('violin', SLICE, { vel: 0.65, gate: 0.71 }),
      ...spin(true),
      arp('mandolin', '0:1 1 2 3 2 1 0 2 1', { ...HIGH, vel: 0.72 }),
      play('snare', '...x.oX.o|x.ox.oxox', 0.76, 4),
      play('slapstick', '......X..', 0.75, 7),
    ),
    round2: bar(
      A,
      mel('violin', WHEEL, { vel: 0.84 }),
      mel('accordionDry', SPOKES, { vel: 0.8 }),
      ...spin(),
      comp('accChord', "r:2 c':2 c':2 c':2 r:1", { ...HIGH, vel: 0.6 }),
    ),
    ember: bar(
      C,
      mel('mandolin', FLAME, { vel: 0.85 }),
      mel('clarinet', FLAME, { vel: 0.68, oct: -1 }),
      pad('strings', { ...HIGH, vel: 0.62, gate: 0.96 }),
      bass('cello', 'b!:3 5:2 3:1 5:2 a:1', { ...LOW, vel: 0.82 }),
      arp('guitar', '0:1 1 2 3 2 1 0 1 2', { ...HIGH, vel: 0.78 }),
      play('castanets', 'x.ox.ox.o', 0.65),
      play('snare', 'sosoxoxox', 0.71, 7),
    ),
    round3: bar(
      A,
      mel('accordionDry', WHEEL, { vel: 0.78 }),
      mel('violin', WHEEL, { vel: 0.74 }),
      mel('cello', SPOKES, { vel: 0.78, oct: -1 }),
      ...spin(),
      comp('strStab', "c!:2 c':2 c!:2 c':2 r:1", { ...HIGH, vel: 0.66 }),
      play('snare', 'x.o.x.X.o|x.s.x.Xoo', 0.74),
      play('slapstick', '......X..', 0.71, 7),
    ),
    turn: bar(
      'Db C7',
      mel('violin', 'Ab5:1 G5 F5 Eb5 Db5 C5 Bb4 Ab4 F4 | E4!:2 G4!:2 Bb4!:2 C5!:2 r:1 |'),
      mel('cello', 'Db3!:2 F3!:2 Ab3!:2 Db4!:3 | C4!:2 Bb3!:2 G3!:2 E3!:2 r:1 |'),
      play('snare', 'x..x..x..|X.X.X.Xox', 0.84),
      play('bassDrum', 'X..x..x..|X.X.X.X..', 0.76),
    ),
  },
  form: ['spark', 'rondo', 'blade', 'round2', 'ember', 'round3', 'turn'],
  loopFrom: 1,
};
