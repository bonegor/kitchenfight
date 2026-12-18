/** La neve sul mare • Il Sacco del Grattugiato
 * The Grater buries Vento di mare under a blizzard.
 * Those same four tilting bars come back a fifth lower in G minor.
 * Flute and plucked strings leave descending trails behind them. */
import { arp, bass, comp, cresc, mel, pad, type Part, type SongDef } from '../../sequencer';
import { theatre, ensemble, meter, play } from './desk';

const bar = meter(12);
const SEA = 'Gm Cm+D7 Am7b5 D7 Gm Eb Cm+D7 Gm+D7';
const WIND = 'Gm F Eb D7 Eb Cm Gm/D D7';
const SHORE = 'Bb F/A Gm Dm/F Eb Bb/D Cm D7';
const TIDE = `
  Bb4!:4 A4:1 G4 D4:3 Bb3:2 D4:1 | Eb4:4 G4:2 F#4:3 D4:3 |
  Eb4:2 D4:1 C4:2 Eb4:1 A4!:3 G4:2 Eb4:1 | F#4*:6 r:3 D4:2 Eb4:1 |
  G4!:3 A4:2 Bb4:1 D5:3 Bb4:2 G4:1 | Eb4:1 F4 G4 Bb4:2 Eb5:1 D5:4 Bb4:2 |
  C5:3 G4:2 Eb4:1 F#4:2 A4:1 D5:2 C5:1 | Bb4:2 A4:1 G4:3 F#4:2 E4:1 D4:2 F#4:1 |
`;
const FALL = `
  D6!:1 C6 Bb5 A5 G5 F5 Eb5 D5 C5 Bb4 A4 G4 | A4:1 C5 F5 A5:3 G5:1 F5 Eb5 D5 C5 A4 |
  G4:1 Bb4 Eb5 G5:3 F5:1 Eb5 D5 C5 Bb4 G4 | F#4:1 A4 D5 F#5:2 A5:1 G5:1 F#5 Eb5 D5 C5 A4 |
  Bb4:1 C5 D5 Eb5:1 F5 G5 Bb5:3 G5:3 | Eb5:1 D5 C5 G4:3 G5:1 F5 Eb5 D5 C5 Bb4 |
  A4:1 Bb4 C5 D5:1 Eb5 F5 G5:1 A5 Bb5 D6:3 | A5!:2 G5:1 F#5:2 D5:1 C5:1 Bb4 A4 G4 F#4 Eb4 |
`;
const SUN = `
  D5:3 F5:2 D5:1 Bb4:4 A4:1 G4 | A4:3 C5:3 F5:2 E5:1 D5:2 C5:1 |
  Bb4:3 D5:3 G5:3 D5:2 Bb4:1 | A4:4 F4:2 D4:4 F4:2 |
  G4:2 Bb4:1 Eb5:3 Bb4:3 G4:3 | F4:2 Bb4:1 D5:3 F5:3 D5:3 |
  Eb5:3 D5:2 C5:1 G5:3 Eb5:2 C5:1 | D5!:3 A4:3 F#4:3 D4:2 r:1 |
`;
const FOAM = `
  D4!:3 G4:3 Bb4:3 G4:3 | G4:3 Eb4:3 A4:3 F#4:3 |
  C4:3 Eb4:3 G4:3 C5:3 | A4!:4 F#4:2 D4:3 r:3 |
  D4:2 Eb4:1 G4:2 A4:1 Bb4:3 G4:3 | G4:2 F4:1 Eb4:3 Bb4:3 G4:3 |
  Eb4:3 G4:3 A4:3 F#4:3 | G4:3 D4:3 A3:3 D4:3 |
`;
const LO = { lo: 'D2', hi: 'E3', vel: 0.84, gate: 0.83 };
const HI = { lo: 'B3', hi: 'D5', n: 3, vel: 0.7 };
function storm(loud = false): Part[] {
  return [
    bass('contrabass', loud ? 'b!:2 5:1 8!:2 5:1 b!:2 3:1 5:2 a:1' : 'b!:3 5:3 8!:3 5:2 a:1', LO),
    arp('pizz', '4:1 3 2 3 2 1 2 1 0 3 2 1', { ...HI, vel: 0.75 }),
    play('triangle', 'X.....o.....|...x.....o..', 0.76),
    play('bassDrum', loud ? 'X....oX..x..|X..x..X..o.o' : 'X.....x.....|X.....o..o..', 0.82),
    play('snare', loud ? 'x..X.o..xX.o|x..X.ox.oxso' : '...x.....x..|...x.....x.o', 0.79),
  ];
}

export const grattugiato: SongDef = {
  id: 'b_grattugiato',
  bpm: 132,
  stepsPerBeat: 3,
  barSteps: 12,
  scale: 'G minor',
  gainDb: -1.25,
  humanize: 0.0036,
  reverb: theatre,
  channels: ensemble({
    violin: -7.53,
    cello: -6.82,
    oboe: -4.68,
    flute: -6.25,
    strings: -12.25,
    contrabass: -7.36,
    horn: -7.83,
    strStab: -9.28,
    pizz: -7.68,
    harp: -8.07,
    celesta: -9.14,
    triangle: -7.86,
    cymbal: -8.32,
    bassDrum: -7.45,
    snare: -9.32,
  }),
  sections: {
    gust: bar(
      'Gm D7',
      mel('violin', 'D6!:1 C6 Bb5 A5 G5 F5 Eb5 D5 C5 Bb4 A4 G4 | F#4!:2 A4:1 D5:2 F#5:1 A5!:3 r:3 |'),
      mel('horn', 'G3!:3 D4:3 G4!:3 Bb3:3 | A3!:3 D4:3 F#4!:3 r:3 |'),
      play('cymbal', 'X...........', 0.76, 0, 1),
      play('bassDrum', 'X.....x.....', 0.79),
      play('snare', 'x..x..X..x..|x..x..X.soxX', 0.87),
    ),
    coast: bar(
      SEA,
      mel('oboe', TIDE, { vel: 0.87 }),
      mel('cello', TIDE, { oct: -1, vel: 0.8 }),
      ...storm(),
      comp('strStab', "c!:2 r:1 r:3 c':2 r:1 r:3", { ...HI, vel: 0.57 }),
    ),
    snow: bar(
      WIND,
      mel('flute', FALL, { vel: 0.86 }),
      mel('celesta', FALL, { vel: 0.65 }),
      ...storm(true),
      bass('horn', 'b!:4 3:2 5!:4 3:2', { lo: 'C3', hi: 'Bb3', vel: 0.76, gate: 0.88 }),
      play('cymbal', 'X...........', 0.73, 0, 1),
    ),
    light: bar(
      SHORE,
      mel('violin', SUN, { vel: 0.8 }),
      mel('oboe', SUN, { minDur: 3, vel: 0.63 }),
      bass('cello', 'b!:3 3:3 5:3 8:2 5:1', { ...LO, vel: 0.79 }),
      pad('strings', { ...HI, vel: 0.64, gate: 0.95 }),
      arp('harp', '0:1 1 2 3 4 5 4 3 2 3 2 1', { ...HI, vel: 0.76 }),
      cresc(play('snare', 'sosoxoxoxoxX', 0.84, 6), 0.5, 1.1),
    ),
    squall: bar(
      SEA,
      mel('violin', TIDE, { vel: 0.77, oct: 1 }),
      mel('cello', TIDE, { vel: 0.78, oct: -1 }),
      mel('horn', FOAM, { vel: 0.69, oct: -1 }),
      ...storm(true),
      arp('celesta', '5:1 4 3 4 3 2 3 2 1 2 1 0', { ...HI, vel: 0.66 }),
      play('cymbal', 'X...........', 0.77, 0, 1),
    ),
    flurry: bar(
      'Eb D7',
      mel('flute', 'Bb5!:1 Ab5 G5 F5 Eb5 D5 C5 Bb4 A4 Bb4 C5 Eb5 | D5:1 C5 Bb4 A4 G4 F#4 D4!:3 r:3 |'),
      mel('horn', 'Eb4:3 Bb3:3 G3:3 Eb3:3 | F#3:3 A3:3 D4!:3 r:3 |'),
      bass('contrabass', 'b!:3 5:3 8!:3 5:3', LO),
      play('snare', 'x..x..x..x..|x.ox.oX.soxX', 0.8),
      play('triangle', 'X.....x.....', 0.7),
    ),
  },
  form: ['gust', 'coast', 'snow', 'light', 'squall', 'flurry'],
  loopFrom: 1,
};
