/** Con i guantoni • Il Re Ananas
 * The first four notes of Sotto il Vesuvio in the minor,
 * jabbed off the beat. A three-two rumba clave runs under the bout.
 * The corner briefly borrows the major third from the pizza band. */
import { arp, bass, comp, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(16);
const RING = 'Cm G7 Cm C7 Fm Cm/G Dm7b5 G7';
const JAB = `
  G4!:3 C5!:3 Eb5':2 G5!:4 r:2 Eb5:2 | D5:2 B4':2 r:2 G4!:3 B4:1 D5:2 F5':2 D5:2 |
  Eb5!:3 G5:3 C5!:4 r:2 G4:2 C5:2 | E5!:2 G5':2 r:2 Bb4:3 G4:1 E4:2 G4:2 E4:2 |
  F4:2 Ab4:2 C5:2 F5!:3 Eb5:1 D5:2 C5':2 Ab4:2 | G4:2 C5:2 Eb5:2 G5!:4 Eb5:2 C5:2 G4:2 |
  Ab4!:3 F4:3 D4!:4 r:2 F4:1 G4 Ab4 A4 | B4!:2 D5':2 r:2 G5!:3 F5:1 D5:2 B4:2 G4:2 |
`;
const FEINT = `
  C5!:2 r:2 G4:2 Eb4:2 r:2 G4:2 C5:2 D5:2 | F5:3 Eb5:3 D5:4 r:2 B4:2 G4:2 |
  C5:1 D5 Eb5 F5 G5!:2 r:2 Eb5:2 D5:2 C5:2 Bb4:2 | G4:2 Bb4:2 E5:2 G5!:4 Bb5':2 G5:2 E5:2 |
  F5:2 Eb5:2 C5:2 Ab4:2 r:2 F4:2 Ab4:2 F5:2 | Eb5:1 D5 C5 B4 C5!:2 r:2 G4!:3 C5:1 D5:2 Eb5:2 |
  F5!:2 Ab5:2 F5:2 D5!:3 C5:1 Ab4:2 F4:2 Ab4:2 | G4:1 A4 B4 C5 D5!:2 r:2 B4:2 G4:2 D4:2 B3:2 |
`;
const COUNTER = `
  r:8 C4!:3 Eb4:1 G4:2 C5:2 | B4:4 G4:2 r:2 r:8 |
  r:10 C4:2 G4:2 Eb4:2 | E4:4 Bb3:2 r:2 r:8 |
  Ab3:3 C4:3 F4:4 r:2 Ab3:2 C4:2 | Eb4:6 G4:4 r:2 Eb4:2 C4:2 |
  D4!:3 F4!:3 Ab4:4 r:2 F4:2 D4:2 | G4!:4 r:2 D4':2 r:2 B3':2 r:2 G3':2 |
`;
const REST = `
  G4:2 C5:4 E5:2 G5~:4 E5:2 C5:2 | D5:4 B4:2 G4:2 F4:4 G4:4 |
  A4:2 B4:2 C5:2 D5:2 E5~:6 D5:2 | C5!:6 r:2 G4:2 Bb4:2 G4:2 E4:2 |
  F4:2 A4:2 C5:2 E5~:4 D5:2 C5:2 A4:2 | Ab4:2 C5:2 F5:2 Ab5~:4 F5:2 C5:2 Ab4:2 |
  G4:2 C5:2 Eb5:2 G5:3 Eb5:1 D5:2 C5:2 Ab4:2 | F5!:3 D5!:3 B4!:4 r:6 |
`;
const LO = { lo: 'E1', hi: 'B2', vel: 0.87, gate: 0.84 };
const HI = { lo: 'B3', hi: 'E5', n: 3, vel: 0.67 };
function feet(heavy = false): Part[] {
  return [
    play('claves', 'X.....x.......x.|....X...x.......', 0.88),
    play('shaker', 'x.osx.oxo.oso.ox|x.oso.oxx.oxo.oo', 0.77),
    play('kick', heavy ? 'X.....o.x.....x.|X...o...x...x...' : 'x.....o.....x...|x.......o...x...', 0.77),
    play('woodblock', '....o....sx.x...|..o...x...sox.x.', 0.66),
    bass('uprightBass', 'b!:4 r:2 5:4 3:2 b!:3 a:1 | b:3 r:3 5!:4 3:2 5:2 a:2', LO),
    comp('guitar', "c:2 r:1 c':1 r:2 c!:3 c':1 r:2 c':2 c':2 | r:2 c':2 c':2 r:2 c!:3 c':1 r:2 c':2", {
      ...HI,
      vel: 0.74,
      gate: 0.74,
      strum: 0.008,
    }),
  ];
}

export const ananas: SongDef = {
  id: 'b_ananas',
  bpm: 126,
  stepsPerBeat: 4,
  barSteps: 16,
  scale: 'C minor',
  gainDb: -0.61,
  humanize: 0.0034,
  reverb: chamber,
  channels: ensemble({
    trumpet: -5.86,
    trombone: -5.72,
    flute: -7.68,
    mandolin: -4.6,
    guitar: -8.81,
    steelGuitar: -7.32,
    piano: -6.75,
    uprightBass: -2.98,
    claves: -6.35,
    woodblock: -8.7,
    shaker: -4.3,
    kick: -10.63,
    bell: -1.85,
    panClang: -4.68,
  }),
  sections: {
    bell: bar(
      'Cm G7',
      mel('bell', 'G4!:6 G4!:6 G4!:4 | r:16 |', { vel: 0.73 }),
      play('claves', 'X.....x.......x.|....X...x.......', 0.96),
      play('kick', 'X.....x.......x.', 0.81),
      mel('trombone', 'G3!:3 C4!:3 Eb4!:3 r:1 C4:2 G3:2 Eb3:2 | D3:2 r:2 G3!:2 r:2 B3!:2 r:2 D4!:2 r:2 |'),
    ),
    round1: bar(
      RING,
      mel('trumpet', JAB, { vel: 0.83 }),
      mel('trombone', COUNTER, { vel: 0.73 }),
      ...feet(),
      play('panClang', 'X.............x.', 0.62, 6),
    ),
    round2: bar(
      RING,
      mel('flute', FEINT, { vel: 0.91 }),
      mel('steelGuitar', FEINT, { vel: 0.87, oct: -1 }),
      ...feet(),
      comp('piano', "r:4 c':2 c!:3 c':1 r:2 c':2 r:2 | r:6 c!:2 r:2 c':2 c!:4", { ...HI, vel: 0.58 }),
    ),
    corner: bar(
      'C G7 Dm7+G7 C7 F Fm Cm/G G7',
      mel('mandolin', REST, { vel: 0.88 }),
      arp('guitar', '0:2 3:2 2:2 1:2 3:2 2:2 1:2 2:2', { ...HI, vel: 0.83 }),
      bass('uprightBass', 'b:4 r:2 5!:4 r:2 b:2 a:2', LO),
      play('claves', 'X.....x.......x.|....X...x.......', 0.69),
      play('shaker', 'x.oso.oso.oso.ox', 0.67),
      mel('bell', 'G4!:6 r:10 |', { at: 112, vel: 0.64 }),
    ),
    round3: bar(
      RING,
      mel('trumpet', JAB, { vel: 0.81 }),
      mel('flute', JAB, { vel: 0.72, minDur: 2 }),
      mel('trombone', COUNTER, { vel: 0.78 }),
      ...feet(true),
      arp('piano', '0:2 2:2 3:2 1:2 2:2 0:2 1:2 2:2', { ...HI, vel: 0.56, gate: 0.65 }),
      play('panClang', 'X.......x....x..', 0.64, 4, 6),
    ),
    ropes: bar(
      'Cm G7',
      mel('trumpet', 'G4!:3 C5!:3 Eb5!:2 G5!:3 Eb5:1 C5:2 Eb5:2 | D5!:4 G4!:4 B4!:2 r:6 |'),
      bass('uprightBass', 'b!:3 5!:3 8!:2 r:2 5:2 b:2 5:2', LO),
      play('kick', 'X.....X.x.......|X...X...X.......', 0.86),
      play('claves', 'X.....x.......x.|....X...x.......', 0.93),
      play('woodblock', 'x.....o.......x.|....x...o.xoXoxX', 0.86),
      mel('bell', 'G4!:6 r:10 |', { at: 16, vel: 0.65 }),
    ),
  },
  form: ['bell', 'round1', 'round2', 'corner', 'round3', 'ropes'],
  loopFrom: 1,
};
