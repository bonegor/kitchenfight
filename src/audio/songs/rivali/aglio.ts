/** Lo scettro e lo spicchio • Il Re dell'Aglio
 * A court saltarello in D. The bright B natural in the call turns
 * into B flat over the dominant. Each time the King tries to finish his
 * proclamation the little pipes answer a step faster. */
import { arp, bass, comp, cresc, mel, pad, type Part, type SongDef } from '../../sequencer';
import { theatre, ensemble, meter, play } from './desk';

const bar = meter(6);
const A = 'Dm C Dm G Dm/A C/G Em7b5 A7';
const B = 'Dm C Dm G Gm Dm/A A7 Dm';
const C = 'F C/E Dm Am/C Bb F/A Gm C7';
const D = 'F C/E Dm A7/C# Dm G/B Bb A7';
const CALL = `
  D4!:2 A4':1 A4!:2 F4:1 | E4:1 F4 G4 C4!:2 E4:1 |
  D4!:2 A4:1 {C5}D5:2 A4:1 | B4:1 A4 G4 D4!:2 G4:1 |
  F4*:3 A4:2 F4:1 | E4:1 D4 C4 G4!:2 E4:1 |
  Bb4:1 G4 E4 D4:2 E4:1 | C#4!:2 E4:1 A4:2 G4:1 |
`;
const ANSWER = `
  F4!:2 A4:1 D5!:2 C5:1 | B4:1 C5 B4 G4:2 E4:1 |
  F4!:2 A4:1 D5!:2 F5:1 | E5:1 D5 C5 B4:2 G4:1 |
  Bb4:1 A4 G4 D5:2 Bb4:1 | A4:1 G4 F4 D4:2 F4:1 |
  E4!:1 F4 E4 {D4}C#4:2 A3:1 | D4!:3 D4':2 r:1 |
`;
const SEAL = `
  F3:3 D4:2 A3:1 | G3:3 E3:3 | A3:2 D4:1 F4:3 | G3:3 B3:3 |
  A3:3 D4:2 A3:1 | G3:3 C4:3 | G3:2 E3:1 Bb3:2 G3:1 | A3!:3 E3:3 |
`;
const EDICT = `
  C5:3 F5:2 E5:1 | D5:2 E5:1 C5:2 A4:1 |
  A4:3 D5:2 C5:1 | B4:1 C5 D5 E5:2 C5:1 |
  D5:1 C5 Bb4 F4:2 D4:1 | C4:2 F4:1 A4:2 F4:1 |
  G4:2 D5:1 Bb4:2 G4:1 | C5*:3 Bb4:2 G4:1 |
`;
const PEEL = `
  A4:1 Bb4 C5 F5 E5 D5 | C5:1 D5 E5 G5 E5 C5 |
  A4:1 Bb4 A4 F4 A4 D5 | E5:1 F5 E5 C#5 D5 E5 |
  F5:1 E5 D5 A4 D5 F5 | G5:1 D5 B4 G4 B4 D5 |
  F5!:2 D5!:2 Bb4!:2 | A4!:1 Bb4 A4 G4 F4 E4 |
`;
const BANNER = `
  D4:2 r:1 A3':2 r:1 | E4:2 r:1 G3':2 r:1 |
  A3:3 F4:3 | G4:2 D4:1 B3:3 |
  D4:3 G4:3 | F4:3 A3:3 | A3:3 E3:3 | F3:3 D3:2 r:1 |
`;
const LO = { lo: 'D2', hi: 'D3', vel: 0.84, gate: 0.8 };
const HI = { lo: 'G3', hi: 'C5', n: 3, vel: 0.67 };
function dance(heavy = false): Part[] {
  return [
    bass('contrabass', heavy ? 'b!:2 5:1 b!:2 a:1 | b:3 5!:2 b:1' : 'b!:3 5:2 3:1 | b:3 5:2 a:1', LO),
    comp('guitar', "c!:1 r:1 c':1 r:1 c':1 c':1 | c:2 c':1 c!:2 c':1", { ...HI, vel: 0.77, gate: 0.7, strum: 0.012 }),
    play('tamb', 'X.ox.x|x.oxoo', 0.86),
    play('bassDrum', heavy ? 'X..x..|X..x.o' : 'X.....|x..o..', 0.76),
    play('snare', heavy ? 'x.sX.o|x.oxxo' : '...x..|...xso', 0.74),
  ];
}

export const aglio: SongDef = {
  id: 'b_aglio',
  bpm: 129,
  stepsPerBeat: 3,
  barSteps: 6,
  scale: 'D minor',
  gainDb: -1.84,
  humanize: 0.0037,
  reverb: theatre,
  channels: ensemble({
    trumpet: -5.65,
    oboe: -3.86,
    flute: -6.5,
    horn: -6.82,
    brass: -11.9,
    contrabass: -7.1,
    cello: -6.7,
    mandolin: -6.3,
    violin: -8.32,
    strings: -12.25,
    guitar: -9.75,
    snare: -8.8,
    bassDrum: -7.15,
    tamb: -0.54,
    tamtam: -6.3,
    castanets: -7.66,
  }),
  sections: {
    crown: bar(
      'Dm Dm G A7',
      mel('trumpet', "D4!:2 A4':1 D5!:3 | r:3 A4!:1 A4 A4 | B4!:2 G4:1 D5!:2 B4:1 | {D5}C#5:3 A4!:2 r:1 |", { vel: 0.92 }),
      mel('horn', 'D3!:3 A3!:2 r:1 | D4:1 C4 B3 A3:3 | G3:3 B3:3 | A3:2 E4:1 A3:2 r:1 |'),
      play('tamtam', 'X.....', 0.83, 0, 1),
      play('snare', '...x..|oooX..|x..x.o|X..oxX', 0.87),
    ),
    king: bar(
      A,
      mel('trumpet', CALL, { vel: 0.83 }),
      mel('horn', SEAL, { vel: 0.75 }),
      ...dance(),
      comp('brass', "r:3 c':2 r:1 | c':2 r:4", HI),
    ),
    pages: bar(
      B,
      mel('oboe', ANSWER, { vel: 0.89 }),
      mel('flute', ANSWER, { vel: 0.63, oct: 1, gate: 0.67 }),
      ...dance(),
      arp('mandolin', '0:1 2 1 0 2 1', { ...HI, vel: 0.75 }),
    ),
    counter: bar(
      A,
      mel('violin', CALL, { vel: 0.92 }),
      mel('trumpet', CALL, { vel: 0.68, minDur: 2 }),
      mel('cello', SEAL, { vel: 0.79 }),
      ...dance(true),
      play('castanets', 'x.oxoo|X.ox..', 0.79),
    ),
    law: bar(
      C,
      mel('oboe', EDICT, { vel: 0.81 }),
      mel('cello', EDICT, { oct: -1, vel: 0.86 }),
      pad('strings', { ...HI, vel: 0.62, gate: 0.96 }),
      arp('guitar', '0:1 1 2 4 2 1', { ...HI, vel: 0.78 }),
      play('tamb', 'x..o.o|x.x.x.', 0.77),
    ),
    peel: bar(
      D,
      mel('violin', PEEL, { vel: 0.86 }),
      mel('mandolin', PEEL, { vel: 0.78 }),
      bass('cello', 'b:2 5:1 8!:2 5:1', { ...LO, lo: 'A2', hi: 'G3', vel: 0.86 }),
      cresc(comp('brass', "c':2 c':2 c':2", HI), 0.65, 1),
      play('castanets', 'xoxX.o|xoxX..', 0.82),
      play('bassDrum', 'X..x..|X.x.x.', 0.71),
      play('snare', 'X.x.x.|X..oxX', 0.86, 6),
    ),
    kingAgain: bar(
      A,
      mel('trumpet', CALL, { vel: 0.89 }),
      mel('horn', SEAL, { vel: 0.78 }),
      mel('violin', CALL, { vel: 0.55, oct: 1, gate: 0.79 }),
      ...dance(true),
      play('tamtam', 'X.....', 0.7, 0, 1),
    ),
    court: bar(
      B,
      mel('oboe', ANSWER, { vel: 0.85 }),
      mel('trumpet', ANSWER, { vel: 0.75 }),
      mel('horn', BANNER, { vel: 0.78 }),
      ...dance(true),
      arp('mandolin', '0:1 1 2 3 2 1', { ...HI, vel: 0.77 }),
    ),
    final: bar(
      'G Gm Bb A7',
      mel('trumpet', 'B4!:2 G4:1 D5!:2 B4:1 | Bb4!:2 G4:1 D5!:2 G4:1 | F4!:2 Bb4!:2 D5!:2 | C#5!:1 D5 E5 A4:2 r:1 |'),
      comp('brass', 'c:2 r:1 c:2 r:1', HI),
      bass('contrabass', 'b!:3 5:3', LO),
      play('bassDrum', 'X..x..|X..x..|X.X.X.|X..X..', 0.77),
      play('snare', 'x.ox..|x.ox.o|X.X.X.|X..oxX', 0.77),
    ),
  },
  form: ['crown', 'king', 'pages', 'counter', 'law', 'peel', 'kingAgain', 'court', 'final'],
  loopFrom: 1,
};
