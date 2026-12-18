/** Il fantasma di Bologna • Lo Spaghettone alla Bolognese
 * The head of the little swing number in Ragù comes back
 * after midnight. Under the arches a bass descends a semitone per
 * bar and the last sound of each phrase hangs in the vibraphone. */
import { arp, bass, comp, mel, pad, type Part, type SongDef } from '../../sequencer';
import { theatre, ensemble, meter, play } from './desk';

const bar = meter(12);
const PORTICO = 'Cm CmM7/B Cm7/Bb Cm6/A Abmaj7 G7 Fm7 G7b9';
const SMOKE = 'Fm7 Bb7 Ebmaj7 Abmaj7 Dm7b5 G7 Cm7 C7';
const ROAD = 'Fm7 Bb7 Ebmaj7 Cm7 Ab7 G7 Cm7 G7b9';
const GHOST = `
  r:2 G4:1 Bb4:3 C5:2 Bb4:1 G4:2 Gb4:1 | G4:5 Eb4:1 r:3 C4:2 B3:1 |
  Bb3:2 D4:1 Eb4:2 F4:1 G4:3 C5:2 G4:1 | A4:3 Eb4:2 C4:1 r:3 r:2 G3:1 |
  Ab3:2 C4:1 Eb4:2 G4:1 C5:3 Bb4:2 Ab4:1 | G4:2 F4:1 D4:3 B3:2 D4:1 G4:2 B4:1 |
  C5:1 Db5 C5 Ab4:2 F4:1 Eb4:3 F4:2 Ab4:1 | Ab4!:3 G4:2 F4:1 D4:2 B3:1 r:3 |
`;
const DUST = `
  Ab4:2 F4:1 Ab4:3 C5!:4 r:2 | D5:2 F5:1 Ab5:2 G5:1 F5:3 D5:2 Bb4:1 |
  G4:3 Bb4:2 D5:1 Eb5:2 D5:1 Bb4:2 G4:1 | Eb4:3 C4:3 G4:3 r:2 C4:1 |
  D4!:2 F4:1 Ab4:2 C5:1 D5:2 Eb5:1 D5:2 C5:1 | B4:3 G4:2 F4:1 D4:3 B3:2 D4:1 |
  Eb4:2 G4:1 Bb4:3 G4:2 Eb4:1 C4:2 Eb4:1 | E4!:3 Bb4!:3 C5!:3 r:3 |
`;
const SHADOW = `
  C4!:3 Eb4:3 r:6 | r:3 D4:2 Eb4:1 G4!:2 Ab4:1 B4:3 |
  G4:3 Eb4:3 r:6 | r:3 C4:2 D4:1 Eb4:2 G4:1 A4!:3 |
  Eb4:3 G4:3 r:6 | D4:3 B3:3 r:6 |
  C4!:2 F4:1 Ab4:3 C5:2 Ab4:1 F4:2 Eb4:1 | D4!:3 B3!:3 G3!:3 r:3 |
`;
const CHASE = `
  F4:1 G4 Ab4 C5:1 Eb5 D5 C5:2 Ab4:1 F4:2 Eb4:1 | D4:2 F4:1 Ab4:2 Bb4:1 D5:3 F5:3 |
  G5!:2 F5:1 Eb5:1 D5 C5 Bb4:2 G4:1 F4:2 Eb4:1 | D4:1 Eb4 F4 G4:1 Ab4 A4 Bb4!:3 G4:3 |
  Gb4!:2 Eb4:1 C4:2 Ab3:1 C4:2 Eb4:1 Gb4:2 Ab4:1 | G4:2 B4:1 D5:2 F5:1 G5!:3 r:3 |
  G4:3 Bb4:2 C5:1 r:3 Eb5:2 C5:1 | B4:1 C5 D5 F5:2 Ab5:1 G5!:3 r:3 |
`;
const HI = { lo: 'B3', hi: 'Eb5', n: 4, vel: 0.63, gate: 0.8 };
const LOW = { lo: 'F1', hi: 'F3', vel: 0.87, gate: 0.94 };
function steps(walk = false): Part[] {
  return [
    bass('uprightBass', walk ? 'b:3 3:3 5:3 a:3 | b!:3 5:2 3:1 7:3 a:3' : 'b!:5 b:1 5:3 b:3 | b!:6 5:2 3:1 b:3', LOW),
    comp('piano', "r:2 c':1 r:3 r:2 c!:3 c':1 | r:3 c':2 c!:3 r:4", HI),
    play('hatC', 'x..x.ox..x.o|x..x.ox..x.o', 0.73),
    play('snare', walk ? '...X.s..oX.o|...x.s..oXox' : '...x.....o.s|...x.s...x..', 0.78),
    play('kick', walk ? 'x....oX.....|x.....X....o' : 'x.....o.....', 0.77),
  ];
}

export const bolognese: SongDef = {
  id: 'b_bolognese',
  bpm: 134,
  stepsPerBeat: 3,
  barSteps: 12,
  scale: 'C minor',
  gainDb: 0.12,
  humanize: 0.0041,
  reverb: { ...theatre, damp: 0.56, lp: 6500 },
  channels: ensemble({
    clarinet: -3.87,
    bassoon: -5.94,
    violin: -7.68,
    piano: -5.78,
    vibes: -5.57,
    epiano: -7.82,
    choirO: -6.18,
    pizz: -7.63,
    uprightBass: -3.75,
    hatC: -3.28,
    snare: -7.68,
    kick: -12.5,
    cymbal: -9.75,
  }),
  sections: {
    knock: bar(
      'Cm G7b9',
      mel('vibes', 'C5!:3 G4:2 Eb4:1 B3:3 r:3 | D4:3 F4:2 Ab4:1 B4!:3 r:3 |'),
      mel('clarinet', 'C4!:3 G3:2 Eb3:1 B3:3 r:3 | D4:3 F4:2 Ab4:1 B4!:3 r:3 |', { vel: 0.73 }),
      play('kick', 'X.....o.....', 0.82),
      play('snare', '...x.....x..|...x..x.soxX', 0.86),
    ),
    first: bar(
      PORTICO,
      mel('clarinet', GHOST, { vel: 0.87 }),
      mel('vibes', GHOST, { vel: 0.65, minDur: 3, oct: 1 }),
      ...steps(),
      pad('choirO', { ...HI, vel: 0.47, n: 3, gate: 0.93 }),
    ),
    mist: bar(
      SMOKE,
      mel('violin', DUST, { vel: 0.85 }),
      mel('vibes', DUST, { vel: 0.68 }),
      ...steps(true),
      comp('pizz', "c':2 r:4 c':2 r:4", { ...HI, n: 3, vel: 0.73 }),
    ),
    second: bar(
      PORTICO,
      mel('bassoon', GHOST, { vel: 0.87, oct: -1 }),
      mel('epiano', SHADOW, { vel: 0.85 }),
      arp('vibes', '0:2 1:1 2:2 3:1 4:3 3:3', { ...HI, n: 4, vel: 0.66 }),
      pad('choirO', { ...HI, n: 3, vel: 0.54, gate: 0.96 }),
      bass('pizz', 'b!:3 5:3 b!:3 5:3', { ...LOW, lo: 'D2', vel: 0.87 }),
      play('hatC', 'x..x.ox..x.o', 0.64),
      play('snare', '...x..x.oxox', 0.76, 6),
    ),
    third: bar(
      ROAD,
      mel('clarinet', CHASE, { vel: 0.79 }),
      mel('violin', CHASE, { vel: 0.71 }),
      ...steps(true),
      comp('epiano', "c':2 r:1 c!:3 r:6 | r:6 c!:2 c':1 r:3", { ...HI, vel: 0.66 }),
      play('cymbal', 'X...........', 0.76, 0, 1),
    ),
    vanish: bar(
      'Cm G7b9',
      mel('vibes', 'G5!:3 Bb5:2 C6:1 G5:3 Eb5:3 | D5:3 B4:3 Ab4:3 r:3 |'),
      mel('bassoon', 'G3!:3 Bb3:2 C4:1 G3:3 Eb3:3 | D3:3 B2:3 G2:3 r:3 |'),
      bass('uprightBass', 'b:3 r:3 5:3 r:3', LOW),
      play('snare', '...x.....x..|......x.osox', 0.79),
    ),
  },
  form: ['knock', 'first', 'mist', 'second', 'third', 'vanish'],
  loopFrom: 1,
};
