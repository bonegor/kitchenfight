/** Ricotta a pressione • Il Cannolone Tarocco
 * A carnival procession in A. The piccolo points up the
 * street, the bassoon spills ricotta on the cobbles and the band
 * answers in three little spurts. Halfway along we pass the Siciliana. */
import { arp, bass, comp, mel, pad, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(6);
const A = 'A A E7 E7 Bm E7 A E7';
const B = 'A A E7 E7 Bm E7 A A7';
const C = 'D G D/A A7 D Bm E7 E7';
const D = 'F#m F#m Bm C#7 D Bm C#7 F#m';
const E = 'Bm F#m/C# C#7 F#m B7 E E7 E7';
const STREET = `
  E5!:2 C#5:1 A4!:1 B4 C#5 | E5!:1 F#5 E5 C#5':2 E5:1 |
  D5!:2 B4:1 G#4!:1 A4 B4 | D5!:1 E5 D5 B4':2 G#4:1 |
  F#4:1 B4 D5 F#5:2 D5:1 | E5!:1 D5 B4 G#4:2 E4:1 |
  A4!:2 C#5:1 E5:2 A5:1 | G#5!:1 F#5 E5 D5 B4 G#4 |
`;
const CORNER = `
  A4!:1 B4 C#5 E5!:2 C#5:1 | A4:2 E5:1 C#5:2 A4:1 |
  B4!:1 C#5 D5 E5!:2 D5:1 | G#4:2 D5:1 B4:2 E4:1 |
  D4!:2 F#4:1 B4:1 D5 F#5 | E5!:2 B4:1 G#4:2 E4:1 |
  A4!:2 E5:1 C#5:1 E5 A5 | G5!:2 E5':2 A4':2 |
`;
const RICO = `
  F#4!:3 r:3 | G4!:3 B3':2 D4:1 |
  F#4!:2 A3:1 D4:2 F#4:1 | E4!:3 C#4':2 A3:1 |
  F#4!:1 G4 F#4 D4:2 F#4:1 | F#4:1 D4 B3 D4:2 F#4:1 |
  E4!:2 B3:1 G#3!:2 E3:1 | E4!:3 r:3 |
`;
const SPURT = `
  r:3 A4!:1 D5 F#5 | r:3 B4!:1 D5 G5 |
  r:3 A4!:1 D5 F#5 | r:3 E5!:1 C#5 A4 |
  A5!:2 F#5:1 D5:2 A4:1 | B4:1 C#5 D5 F#5:2 D5:1 |
  E5!:2 B4:1 G#4:2 E4:1 | r:3 B4!:1 D5 E5 |
`;
const ROCK = `
  C#5!:2 A4:1 G#4:1 A4 B4 | A4:3 F#4:2 r:1 |
  B4:2 G#4:1 F#4:1 G#4 A4 | G#4:2 C#4:1 E#4 F#4 G#4 |
  A4!:2 F#4:1 D4:2 A4:1 | B4:1 A4 F#4 D4:2 B3:1 |
  C#4!:1 E#4 G#4 B4 G#4 E#4 | F#4!:3 C#5:2 r:1 |
`;
const ROCKET = `
  D5!:1 C#5 B4 F#5!:2 D5:1 | C#5:1 B4 A4 F#4 A4 C#5 |
  G#4!:1 B4 C#5 E#5 G#5 E#5 | F#5:1 E5 C#5 A4:2 F#4:1 |
  D#4:1 F#4 B4 D#5:2 F#5:1 | E5:3 B4:1 G#4 E4 |
  B4!:1 D5 E5 G#5 F#5 E5 | D5!:1 B4 G#4 E4!:2 r:1 |
`;
const LO = { lo: 'D2', hi: 'B3', vel: 0.84, gate: 0.8 };
const HI = { lo: 'G3', hi: 'D5', n: 3, vel: 0.64 };
function band(loud = false): Part[] {
  return [
    bass('tuba', loud ? 'b!:2 5:1 8!:2 a:1 | b!:2 3:1 5!:2 a:1' : 'b!:3 5!:2 a:1 | b!:2 3:1 5!:2 3:1', LO),
    comp('accChord', "r:1 c':1 c':1 r:1 c':1 c':1 | c!:2 c':1 r:1 c':1 c':1", { ...HI, vel: 0.65, gate: 0.67 }),
    play('tamb', 'Xoox.o|x.oxoo', 0.84),
    play('bassDrum', loud ? 'X..x.o|X..X.o' : 'X..o..|X..x..', 0.76),
    play('snare', loud ? 'x.oXox|X.oxox' : '..oX.s|.sox.o', 0.78),
  ];
}

export const cannolo: SongDef = {
  id: 'b_cannolo',
  bpm: 127,
  stepsPerBeat: 3,
  barSteps: 6,
  scale: 'A major',
  gainDb: -0.84,
  humanize: 0.0042,
  reverb: chamber,
  channels: ensemble({
    accordion: -6.16,
    accChord: -10.64,
    clarinet: -4.68,
    piccolo: -6.34,
    bassoon: -5.51,
    trumpet: -6.62,
    tuba: -8.14,
    mandolin: -4.9,
    guitar: -9.05,
    strings: -12.61,
    snare: -8.93,
    bassDrum: -7.45,
    tamb: -0.72,
    triangle: -7.95,
    cymbal: -8.2,
    woodblock: -9.83,
  }),
  sections: {
    fuse: bar(
      'A A E7 E7',
      mel('trumpet', "A4!:2 E4':1 A4!:3 | r:3 C#5:1 B4 A4 | G#4:2 B4:1 E5!:3 | r:3 B4:1 C#5 D5 |"),
      mel('piccolo', 'r:3 A5:1 B5 C#6 | E6!:3 r:3 | r:3 G#5:1 B5 E6 | D6!:3 r:3 |', { vel: 0.73 }),
      play('snare', 'x.oX.o|ossX.o|x.oxoo|Xsosox', 0.89),
      play('bassDrum', 'X..x..', 0.8),
    ),
    parade: bar(
      A,
      mel('clarinet', STREET, { vel: 0.86 }),
      mel('piccolo', STREET, { vel: 0.58, oct: 1, minDur: 2 }),
      ...band(),
      play('triangle', 'X.....|...x..', 0.69),
    ),
    ricotta: bar(
      B,
      mel('accordion', CORNER, { vel: 0.88 }),
      mel('bassoon', CORNER, { vel: 0.8, oct: -1 }),
      ...band(),
      arp('mandolin', '0:1 1 2 3 2 1', { ...HI, vel: 0.73, gate: 0.74 }),
    ),
    fire: bar(
      C,
      mel('bassoon', RICO, { vel: 0.95 }),
      mel('trumpet', SPURT, { vel: 0.84 }),
      ...band(true),
      play('woodblock', '...Xxx|...xox', 0.82, 0, 4),
    ),
    rocking: bar(
      D,
      mel('mandolin', ROCK, { vel: 0.93 }),
      mel('clarinet', ROCK, { vel: 0.73 }),
      pad('strings', { ...HI, vel: 0.61, gate: 0.94 }),
      arp('guitar', '0:1 1 2 3 2 1', { ...HI, vel: 0.85 }),
      play('tamb', 'x.ox.o', 0.77),
    ),
    rocket: bar(
      E,
      mel('accordion', ROCKET, { vel: 0.85 }),
      mel('piccolo', ROCKET, { vel: 0.58, oct: 1 }),
      ...band(),
      play('triangle', 'X..o..', 0.76, 4),
      play('cymbal', 'X.....', 0.69, 7),
    ),
    finale: bar(
      A,
      mel('trumpet', STREET, { vel: 0.82 }),
      mel('bassoon', STREET, { vel: 0.85, oct: -1 }),
      ...band(true),
      play('cymbal', 'X.....', 0.67, 0, 1),
    ),
    ricottaAgain: bar(
      B,
      mel('clarinet', CORNER, { vel: 0.88 }),
      mel('accordion', CORNER, { vel: 0.74 }),
      ...band(true),
      arp('mandolin', '0:1 1 2 3 2 1', { ...HI, vel: 0.75, gate: 0.8 }),
    ),
    fireAgain: bar(
      C,
      mel('bassoon', RICO, { vel: 0.9 }),
      mel('trumpet', SPURT, { vel: 0.79 }),
      mel('piccolo', SPURT, { vel: 0.58, oct: 1 }),
      ...band(true),
      play('woodblock', '...Xxx|...xox', 0.77, 0, 4),
      play('cymbal', 'X.....', 0.68, 6, 7),
    ),
  },
  form: ['fuse', 'parade', 'ricotta', 'fire', 'rocking', 'rocket', 'finale', 'ricottaAgain', 'fireAgain'],
  loopFrom: 1,
};
