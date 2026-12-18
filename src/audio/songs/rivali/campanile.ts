/** Rintocchi al vento • Il Campanile del Cappuccino
 * Eleven chimes for eleven o'clock. The second player enters
 * four bars late. In the last eight bars every sound in the tower
 * divides the same six beats a different way. */
import { arp, bass, comp, cresc, mel, pad, type Part, type SongDef } from '../../sequencer';
import { theatre, ensemble, meter, play } from './desk';

const bar = meter(12);
const CYCLE = 'Dm C Bb A7';
const TOWER = CYCLE + ' ' + CYCLE;
const BELLS = `
  D4!:4 A4:4 F4:4 | E4!:4 G4:4 C5:4 |
  Bb4!:4 F4:4 D4:4 | E4:6 A4!:6 |
`;
const HANDS = `
  A4:2 D5:2 F5:2 E5:1 D5 C5:2 A4:2 | G4:1 A4 Bb4 C5 E5:4 D5:2 C5:2 |
  D5:1 C5 Bb4 A4 F4:3 G4:1 A4:2 Bb4:2 | A4:2 C#5:2 E5:2 A5!:3 G5:1 F5 E5 |
`;
const HOURS = `
  D5:3 F5:1 A5:2 F5:3 G5:1 F5 E5 | C5:2 G5:2 E5:2 C5:1 D5 E5 D5 C5 G4 |
  Bb4:3 C5:1 D5:2 F5:3 E5:1 D5 C5 | C#5:2 A4:2 G4:2 E4:2 A4:2 C#5:2 |
`;
const FLY = `
  D5!:3 A4:1 F4:2 D4:1 E4 F4 G4 A4 Bb4 | C5:2 E5:2 G5:2 E5:2 C5:2 G4:2 |
  Bb4:2 F4:1 G4 A4 Bb4 D5!:2 C5:2 Bb4:2 | A4!:4 r:2 E4:1 F4 G4 A4 Bb4 C#5 |
  D5!:2 C5:2 Bb4:2 F5!:2 Eb5:2 D5:2 | D5:2 Bb4:2 G4:2 D4:2 G4:2 Bb4:2 |
  A4:1 B4 C5 D5 F5:2 A5!:2 G5:2 F5:2 | E5*:4 D5:2 C#5!:3 B4:1 A4 G4 |
`;
const DESCENT = `
  A4!:3 F4:1 D4:2 D5:3 A4:1 F4:2 | G4:3 E4:1 C4:2 C5:3 G4:1 E4:2 |
  F4:2 D4:2 Bb3:2 D4:2 F4:2 Bb4:2 | A4!:2 E4:2 C#4:2 A3!:6 |
`;
const LO = { lo: 'D2', hi: 'E3', vel: 0.84, gate: 0.92 };
const HI = { lo: 'G3', hi: 'Bb4', n: 3, vel: 0.64 };
function wheel(loud = false): Part[] {
  return [
    bass('contrabass', loud ? 'b!:4 5:2 b!:4 a:2' : 'b!:6 5:4 a:2', LO),
    arp('harpsi', '0:1 2 3 2 1 3 4 3 2 4 3 1', { ...HI, vel: 0.7, gate: 0.73 }),
    play('woodblock', 'x..o..x..o..|x..o..x.x.x.', 0.73),
    play('bassDrum', loud ? 'X...x...x...|X.....X...o.' : 'X.....o.....', 0.76),
  ];
}

export const campanile: SongDef = {
  id: 'b_campanile',
  bpm: 174,
  stepsPerBeat: 2,
  barSteps: 12,
  scale: 'D minor',
  gainDb: -1.08,
  humanize: 0.0035,
  reverb: { ...theatre, rt60: 1.88, wet: 1.31 },
  channels: ensemble({
    bell: -1.24,
    horn: -6.46,
    violin: -7.45,
    cello: -6.61,
    oboe: -4.8,
    strings: -12.85,
    contrabass: -7.04,
    choirO: -6.15,
    organ: -4.7,
    harpsi: -9.14,
    harp: -8.05,
    pizz: -8.95,
    woodblock: -7.65,
    bassDrum: -7.22,
    snare: -9.35,
    tamtam: -6.6,
  }),
  sections: {
    gear: bar(
      'Dm A7',
      arp('harpsi', '0:1 2 3 2 1 3 4 3 2 4 3 1', { ...HI, vel: 0.82 }),
      play('woodblock', 'X..x..X..x..', 0.83),
      mel('cello', 'D3!:3 A3:1 D4:2 F4:3 E4:1 D4 C4 | C#4!:3 A3:1 E3:2 A2!:4 r:2 |'),
      play('tamtam', 'X...........', 0.64, 0, 1),
      play('bassDrum', 'X.....x.....', 0.74),
    ),
    eleven: bar(
      TOWER,
      mel('bell', BELLS, { vel: 0.88 }),
      mel('horn', BELLS, { oct: -1, vel: 0.84 }),
      mel('violin', HANDS + HOURS, { vel: 0.85 }),
      mel('cello', HANDS, { oct: -1, at: 48, vel: 0.88 }),
      ...wheel(),
      pad('choirO', { ...HI, vel: 0.58, gate: 0.86, from: 4 }),
    ),
    balcony: bar(
      'Dm C Bb A7 Bb Gm Dm/A A7',
      mel('oboe', FLY, { vel: 0.83 }),
      mel('cello', HOURS, { oct: -1, vel: 0.78 }),
      pad('strings', { ...HI, vel: 0.68, gate: 0.91 }),
      arp('harp', '0:1 1 2 3 4 3 2 1 0 1 2 1', { ...HI, vel: 0.73 }),
      bass('pizz', 'b!:3 5:3 8!:3 5:3', { ...LO, vel: 0.86 }),
      play('woodblock', 'x...x...x...', 0.62),
      play('snare', 'x.o.x.o.x.o.|x..o..x.osox', 0.76, 6),
    ),
    stair: bar(
      CYCLE,
      mel('organ', DESCENT, { vel: 0.79 }),
      mel('cello', DESCENT, { vel: 0.73, oct: -1 }),
      cresc(comp('pizz', "c':2 c':2 c':2 c':2 c':2 c':2", { ...HI, vel: 0.74 }), 0.77, 1.1),
      play('woodblock', 'x..o..x..o..|x..o..x.x.x.', 0.77),
      play('snare', 'x..o..x..o..|x..o..x.oxox', 0.73, 2),
    ),
    belfry: bar(
      TOWER,
      mel('violin', HANDS + HOURS, { vel: 0.81 }),
      mel('cello', DESCENT + HANDS, { vel: 0.8, oct: -1 }),
      mel('bell', BELLS, { at: 48, vel: 0.86 }),
      mel('horn', BELLS, { at: 48, vel: 0.74, oct: -1 }),
      ...wheel(true),
      pad('choirO', { ...HI, vel: 0.62, gate: 0.92 }),
      play('snare', '......x...o.|....x...x.oo', 0.77),
      play('tamtam', 'X...........', 0.64, 0, 1),
    ),
    spring: bar(
      'Dm A7',
      mel('oboe', 'F4:1 G4 A4 Bb4 C5 D5 A4:1 Bb4 C5 D5 E5 F5 | E5:2 D5:2 C#5:2 B4:2 A4:2 r:2 |'),
      mel('horn', 'D4:4 A3:4 F3:4 | E3!:6 A3!:4 r:2 |'),
      bass('contrabass', 'b!:6 5:6', LO),
      play('snare', 'x...x...x...|X.....oooxxX', 0.86),
      play('bassDrum', 'X.....x.....', 0.84),
    ),
  },
  form: ['gear', 'eleven', 'balcony', 'stair', 'belfry', 'spring'],
  loopFrom: 1,
};
