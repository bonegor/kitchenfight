/** La notte del Conte • Il Conte Inzuppone
 * The Count steals the five-note invitation from L'ultimo
 * caffè. The bass descends a chromatic staircase. Piano and choir
 * waltz in the empty café until the orchestra bursts back in. */
import { arp, bass, comp, cresc, mel, pad, type Part, type SongDef } from '../../sequencer';
import { theatre, ensemble, meter, play } from './desk';

const bar = meter(12);
const ROOM = 'Dm A7/C# Dm/C G/B Bb Dm/A E7 A7';
const CUP = 'Dm A7/C# Dm/C G/B Bb Dm/A A7 Dm';
const RING = 'Gm D7/F# Gm/F C/E Eb Bb/D Em7b5 A7';
const MOON = 'F C/E Dm Am/C Bb F/A Gm C7';
const SUGAR = 'F C/E Dm A7/C# Dm G/B Bb A7';
const COUNT = `
  D4!:4 A4:3 Bb4:1 A4:2 G4:2 | E4:4 C#4:2 E4:2 A3:4 |
  F4!:4 A4:3 C5:1 A4:2 F4:2 | D4:4 B3:2 D4:2 G3:4 |
  D4!:3 Eb4:1 F4:2 Bb4:2 D5:2 C5:2 | A4:6 F4:2 D4:2 A3:2 |
  B3:2 D4:2 E4:2 G#4:2 B4:2 D5:2 | C#5*:6 A4:2 G4:2 E4:2 |
`;
const POUR = `
  D4!:2 F4:2 A4:2 D5:2 F5:3 E5:1 | E5!:2 C#5:2 A4:2 E4:2 C#4:4 |
  D4!:2 F4:2 A4:2 C5:2 D5:3 C5:1 | B4:2 G4:2 D4:2 B3:2 G3:4 |
  F4:2 G4:2 Bb4:2 D5:2 F5:2 G5:2 | A5!:4 F5:2 D5:2 A4:2 F4:2 |
  E4!:3 F4:1 G4:2 Bb4:2 A4:2 C#5:2 | D5!:6 r:2 D4:2 F4:2 |
`;
const BISCUIT = `
  G4!:3 D5:1 G5:4 F5:2 Eb5:2 | D5:3 A4:1 F#4:4 D4:4 |
  G4!:3 Bb4:1 D5:4 Bb4:2 G4:2 | E4:4 G4:2 C5:2 E5:4 |
  G5:3 F5:1 Eb5:2 D5:2 C5:2 Bb4:2 | D5!:3 C5:1 Bb4:2 F4:2 D4:4 |
  E4:2 G4:2 Bb4:2 D5:2 E5:2 G5:2 | A5!:4 E5:4 C#5:4 |
`;
const VELVET = `
  F4:4 C5:3 D5:1 C5:2 Bb4:2 | G4:6 E4:2 G4:2 C5:2 |
  A4:4 F4:3 A4:1 D5:2 F5:2 | E5:6 C5:2 A4:2 G4:2 |
  F4:3 G4:1 Bb4:4 D5:4 | C5:4 A4:4 F4:2 C4:2 |
  D4:2 F4:2 G4:2 Bb4:2 D5:2 G5:2 | E5*:6 G4:2 A4:2 Bb4:2 |
`;
const DAWN = `
  C5:3 F5:1 A5:2 G5:2 F5:2 E5:2 | C5:3 G4:1 E4:2 G4:2 C5:4 |
  D5:3 E5:1 F5:2 D5:2 A4:2 F4:2 | E4:2 A4:2 C#5:2 E5:2 A5!:4 |
  F5:3 E5:1 D5:2 A4:2 F4:2 D4:2 | G4:2 B4:2 D5:2 G5:2 B5:4 |
  Bb5!:2 A5:2 G5:2 F5:2 D5:2 Bb4:2 | A4!:3 G4:1 F4:2 E4:2 D4:2 C#4:2 |
`;
const STEPS = `
  A3:4 F3:4 D3:4 | G3:4 E3:4 A3:4 |
  F3:4 A3:4 D4:4 | B3:4 G3:4 D3:4 |
  F3:4 Bb3:4 D4:4 | D4:4 A3:4 F3:4 |
  E3:4 G#3:4 B3:4 | A3!:6 E3:2 G3:2 A3:2 |
`;
const LAST = `
  D4:3 A4:1 F4:4 D4:4 | E4:3 A4:1 G4:4 C#4:4 |
  F4:4 D4:4 A3:4 | B3:4 D4:4 G4:4 |
  F4:3 Bb4:1 D5:4 Bb4:4 | A4:4 F4:4 D4:4 |
  C#4!:2 D4:2 E4:2 G4:2 Bb4:2 A4:2 | D4!:6 r:2 A3:2 D4:2 |
`;
const LO = { lo: 'D2', hi: 'D3', vel: 0.84, gate: 0.84 };
const HI = { lo: 'A3', hi: 'C5', n: 3, vel: 0.67 };
function waltz(loud = false): Part[] {
  return [
    bass('contrabass', loud ? 'b!:5 5:1 8!:2 5:2 a:2 | b!:6 3:2 5!:2 a:2' : 'b!:6 5:2 3:2 5:2 | b!:6 5:2 b!:4', LO),
    comp('strStab', "r:4 c':4 c':4 | r:4 c':2 r:2 c':4", { ...HI, vel: 0.71 }),
    arp('piano', '0:2 2 3 2 4 2', { ...HI, vel: loud ? 0.72 : 0.64, gate: 0.86 }),
    play('bassDrum', loud ? 'X.......o.x.|X.....o.x.o.' : 'X.......o...|x...........', 0.83),
    play('snare', loud ? '....x.o.X.os|....x.soX.ox' : '....o...o...|....o...x..o', 0.74),
  ];
}

export const inzuppone: SongDef = {
  id: 'b_inzuppone',
  bpm: 174,
  stepsPerBeat: 4,
  barSteps: 12,
  scale: 'D minor',
  gainDb: -1.55,
  humanize: 0.0037,
  reverb: { ...theatre, rt60: 1.93, wet: 1.27 },
  channels: ensemble({
    piano: -6.13,
    violin: -7.9,
    horn: -7.24,
    cello: -7.28,
    oboe: -4.13,
    strings: -12.85,
    strStab: -10.56,
    contrabass: -7.62,
    choirO: -6.45,
    brass: -11.98,
    harp: -8.76,
    celesta: -8.51,
    timpani: -7.35,
    tamtam: -6.71,
    cymbal: -8.17,
    bassDrum: -7.1,
    snare: -7.84,
  }),
  sections: {
    door: bar(
      'Dm Bb A7 A7',
      mel('piano', 'D2+D3!:4 A3:3 Bb3:1 A3:2 G3:2 | F3:4 D4:4 F4:4 | E4:1 A4 C#5 E5 A5 E5 C#5 A4 E4 C#4 A3 E3 | A2+A3!:4 r:4 r:4 |'),
      mel('horn', 'D3!:4 A3:3 Bb3:1 A3:2 G3:2 | F3:4 D4:4 F4:4 | E4:6 C#4:2 G3:2 E3:2 | A3!:4 r:8 |', { vel: 0.83 }),
      mel('timpani', 'D2!:8 A2:4 | D2!:8 D2:4 | A2!:4 A2:4 A2:4 | A2!:4 r:8 |', { vel: 0.84 }),
      play('tamtam', 'X...........', 0.76, 0, 1),
      cresc(play('snare', '....sososoxX', 0.86, 3), 0.67, 1.08),
    ),
    count: bar(
      ROOM,
      mel('cello', COUNT, { oct: -1, vel: 0.94 }),
      mel('oboe', COUNT, { vel: 0.76 }),
      ...waltz(),
      pad('choirO', { ...HI, vel: 0.57, gate: 0.94, from: 4 }),
    ),
    pour: bar(
      CUP,
      mel('violin', POUR, { vel: 0.82 }),
      mel('horn', LAST, { oct: -1, vel: 0.76 }),
      ...waltz(),
      arp('harp', '0:2 1 2 4 3 2', { ...HI, vel: 0.7 }),
    ),
    ring: bar(
      RING,
      mel('oboe', BISCUIT, { vel: 0.83 }),
      mel('cello', BISCUIT, { oct: -1, vel: 0.84 }),
      ...waltz(true),
      comp('brass', "c!:4 r:4 c':4 | c!:4 r:8", { ...HI, vel: 0.59, lo: 'E3', hi: 'F4' }),
      play('cymbal', 'X...........', 0.72, 0, 1),
    ),
    window: bar(
      MOON,
      mel('piano', VELVET, { vel: 0.89 }),
      mel('celesta', VELVET, { vel: 0.66, minDur: 3, oct: 1 }),
      bass('cello', 'b!:6 5:2 8:4', { ...LO, vel: 0.84 }),
      pad('choirO', { ...HI, vel: 0.58, gate: 0.96 }),
      arp('harp', '0:2 1 2 4 3 2', { ...HI, vel: 0.69 }),
    ),
    dawn: bar(
      SUGAR,
      mel('violin', DAWN, { vel: 0.83 }),
      bass('cello', 'b!:4 3:2 5:2 8!:2 5:2', { ...LO, vel: 0.84 }),
      arp('piano', '0:2 1 2 4 3 2', { ...HI, vel: 0.77 }),
      pad('strings', { ...HI, vel: 0.71, gate: 0.97 }),
      cresc(
        mel('timpani', 'D2:4 A2:4 D2:4 | A2:4 A2:4 A2:4 | D2:4 D2:2 D2 D2:4 | A2:2 A2 A2 A2 A2 A2 |', { at: 48, vel: 0.84 }),
        0.54,
        1.08,
      ),
    ),
    staircase: bar(
      ROOM,
      mel('violin', COUNT, { vel: 0.74, oct: 1 }),
      mel('horn', STEPS, { vel: 0.78 }),
      mel('cello', COUNT, { vel: 0.87, oct: -1 }),
      ...waltz(true),
      pad('choirO', { ...HI, vel: 0.6, gate: 0.95 }),
      play('tamtam', 'X...........', 0.73, 0, 1),
    ),
    turn: bar(
      CUP,
      mel('violin', POUR, { vel: 0.84 }),
      mel('cello', LAST, { vel: 0.8, oct: -1 }),
      ...waltz(true),
      arp('harp', '0:2 1 2 4 3 2', { ...HI, vel: 0.74 }),
      comp('brass', "c!:4 r:8 | r:4 c':4 c':4", { ...HI, vel: 0.6, lo: 'D3', hi: 'A4' }),
      play('cymbal', 'X...........', 0.73, 6, 7),
    ),
    eclipse: bar(
      RING,
      mel('oboe', BISCUIT, { vel: 0.78 }),
      mel('violin', BISCUIT, { vel: 0.69 }),
      mel('horn', BISCUIT, { vel: 0.77, oct: -1 }),
      ...waltz(true),
      pad('choirO', { ...HI, vel: 0.59, gate: 0.88 }),
      play('cymbal', 'X...........', 0.74, 0, 1),
    ),
    midnight: bar(
      'Dm Bb Em7b5 A7',
      mel(
        'piano',
        'D6!:1 A5 F5 D5 A4 F4 D4 A3 F3 D3 A2 F2 | Bb2!:1 D3 F3 Bb3 D4 F4 Bb4 D5 F5 Bb5 D6 F6 | E6:2 D6:2 Bb5:2 G5:2 E5:2 D5:2 | C#5!:4 A4!:4 r:4 |',
      ),
      mel('cello', 'D3!:4 F3:4 A3:4 | Bb3!:4 D4:4 F4:4 | E4:4 D4:4 Bb3:4 | A3!:4 A2!:4 r:4 |', { vel: 0.87 }),
      mel('timpani', 'D2!:4 A2:4 D2:4 | D2!:4 D2:4 D2:4 | A2:2 A2 A2 A2 A2 A2 | A2!:4 A2!:4 r:4 |'),
      play('snare', '....x...x...|....x...x...|x.x.x.x.x.x.|X...X...sosX', 0.74),
    ),
  },
  form: ['door', 'count', 'pour', 'ring', 'window', 'dawn', 'staircase', 'turn', 'eclipse', 'midnight'],
  loopFrom: 1,
};
