/** Una nuvola in fuga • Il Colosso di Panna
 * A cowbell call, an accordion echo and a very round tuba. The
 * big leaps imitate a yodel. Every fourth bar skips a downbeat until
 * the cream goes over the top and the whole band joins in. */
import { arp, bass, comp, mel, pad, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(6);
const A = 'Eb Eb Bb7 Bb7 Ab Eb/Bb F7 Bb7';
const B = 'Eb Eb Bb7 Bb7 Ab Eb/Bb Bb7 Eb';
const C = 'Cm G7 Cm Cm/Bb Fm Cm/G D7 G7';
const D = 'Cm G7 Cm Eb7 Ab Eb/G Fm Bb7';
const YODEL = `
  G4!:1 Bb4 Eb5:2 G5':2 | Eb5:2 Bb4:1 G4 Eb4':2 |
  D4!:1 F4 Bb4:2 D5':2 | F5:1 Eb5 D5 C5 Bb4':2 |
  C5!:1 Eb5 Ab5:2 C5':2 | Bb4:1 Eb5 G5:2 Bb4':2 |
  A4:1 C5 Eb5:2 F5:2 | D5:3 F5:1 D5 Bb4 |
`;
const ECHO = `
  G4!:1 Bb4 Eb5:2 G5':2 | Eb5:2 Bb4:1 G4 Eb4':2 |
  D4!:1 F4 Bb4:2 D5':2 | F5:1 Eb5 D5 C5 Bb4':2 |
  Ab4:2 C5:1 Eb5 Ab5:2 | G5:2 Eb5:1 D5 Bb4:2 |
  F5:1 D5 Bb4 F4 Ab4 Bb4 | G4:2 Eb4':2 r:2 |
`;
const SIGH = `
  G4:3 F4:1 Eb4 D4 | B3:2 D4:2 G4:2 |
  Eb4:1 D4 C4 D4 Eb4 F4 | G4:2 C5:2 G4:2 |
  Ab4:3 G4:1 F4 Eb4 | G4:2 Eb4:2 C4:2 |
  D4:1 F#4 A4 C5 A4 F#4 | G4:4 G3':2 |
`;
const POUR = `
  C4:1 Eb4 G4 C5 G4 Eb4 | D4:1 G4 B4 D5 B4 G4 |
  G4:2 Eb4:1 G4 C5:2 | Bb4:2 Db5:1 Bb4 G4 Eb4 |
  Ab4:3 Bb4:1 C5 Eb5 | D5:1 Eb5 Bb4 G4 Eb4 G4 |
  F4:2 Ab4:1 C5 F5:2 | D5:1 F5 Eb5 D5 C5 Bb4 |
`;
const PEAK = `
  G3:2 Eb4:2 Bb3:2 | Eb4:2 Bb3:2 G3:2 |
  F3:2 Ab3:2 D4:2 | Bb3:2 D4:2 F4:2 |
  Eb4:2 C4:2 Ab3:2 | G3:2 Bb3:2 Eb4:2 |
  C4:3 F4:1 Eb4 C4 | Bb3:4 r:2 |
`;
const LOW = { lo: 'E2', hi: 'Bb3', vel: 0.84, gate: 0.69 };
const HIGH = { lo: 'Ab3', hi: 'C5', n: 3, vel: 0.61, gate: 0.65 };
function dance(tutti = false): Part[] {
  return [
    bass('tuba', tutti ? 'b!:2 5:2 a:2 | b!:3 3:1 5:2' : 'b!:3 r:1 5:2 | b!:2 5:2 a:2 | b!:3 r:1 5:2 | r:2 b!:2 5:2', LOW),
    comp('accChord', "r:2 c':2 c':2 | r:2 c':1 r c':2", HIGH),
    play('bassDrum', tutti ? 'X...o.|X...x.' : 'X.....|x.....|X.....|..x...', 0.79),
    play('tamb', '..x.o.|..x.so', 0.83),
  ];
}

export const panna: SongDef = {
  id: 'b_panna',
  bpm: 182,
  stepsPerBeat: 2,
  barSteps: 6,
  scale: 'Eb major',
  gainDb: -0.06,
  humanize: 0.004,
  reverb: chamber,
  channels: ensemble({
    accordion: -5.75,
    accChord: -9.75,
    clarinet: -3.96,
    horn: -6.75,
    tuba: -8.05,
    bassoon: -5.4,
    violin: -6.9,
    strings: -13.2,
    pizz: -7.7,
    flute: -6.3,
    bassDrum: -7.65,
    tamb: -1.3,
    panClang: -4.25,
    snare: -7.25,
    triangle: -9.5,
  }),
  sections: {
    bell: bar(
      'Eb Ab Bb7 Bb7',
      mel('horn', "Eb4!:2 Bb3:2 Eb4':2 | C4:2 Ab3:2 C4':2 | Bb3:1 D4 F4 Ab4 G4 F4 | D4:3 C4:1 Bb3 Ab3 |"),
      bass('tuba', 'b:4 5:2', LOW),
      play('panClang', 'X...x.|x.....', 0.81),
      play('snare', 'x.oxsX', 0.86, 2),
    ),
    call: bar(
      A,
      mel('clarinet', YODEL, { vel: 0.88 }),
      mel('horn', PEAK, { vel: 0.71 }),
      ...dance(),
      play('panClang', 'X.....|......|....x.|......', 0.61),
    ),
    valley: bar(
      B,
      mel('accordion', ECHO, { vel: 0.85 }),
      mel('flute', ECHO, { vel: 0.61, gate: 0.57, minDur: 2 }),
      ...dance(),
      arp('pizz', '0:1 1 2 3 2 1', { ...HIGH, vel: 0.67 }),
    ),
    shadow: bar(
      C,
      mel('bassoon', SIGH, { vel: 0.92 }),
      mel('violin', SIGH, { oct: 1, vel: 0.57, minDur: 3 }),
      pad('strings', { ...HIGH, gate: 0.88, vel: 0.6 }),
      bass('pizz', 'b:2 5:2 8:2', { ...LOW, vel: 0.88 }),
      play('triangle', 'X.....|......', 0.81),
      play('tamb', '..o.o.', 0.64),
    ),
    climb: bar(
      D,
      mel('accordion', POUR, { vel: 0.79 }),
      mel('clarinet', POUR, { oct: 1, vel: 0.55 }),
      ...dance(),
      play('snare', 'x...os|x.o.ox', 0.76, 4),
      play('panClang', '....x.', 0.62, 6),
    ),
    milk: bar(
      A,
      mel('violin', YODEL, { vel: 0.81 }),
      mel('accordion', YODEL, { vel: 0.65, gate: 0.62 }),
      mel('horn', PEAK, { vel: 0.85 }),
      ...dance(true),
      play('panClang', 'X...x.|......', 0.58),
      play('snare', '..x..s|..x.o.', 0.73),
    ),
    spill: bar(
      B,
      mel('clarinet', ECHO, { vel: 0.84 }),
      mel('bassoon', ECHO, { oct: -1, vel: 0.85 }),
      ...dance(true),
      arp('pizz', '0:1 1 2 3 2 1', { ...HIGH, vel: 0.68 }),
      play('snare', 'x.o..o|..x.ox', 0.78),
      play('triangle', 'X.....', 0.64, 4, 6),
    ),
    drop: bar(
      'Ab Eb/G Fm Bb7',
      mel('horn', "Ab3:2 C4':2 Eb4':2 | G3:2 Bb3':2 Eb4':2 | F3:2 Ab3:1 C4 Eb4:2 | D4:2 Bb3':2 r:2 |"),
      mel('clarinet', 'Ab5:2 r:4 | G5:2 r:4 | F5:2 r:4 | F5:1 Eb5 D5 C5 Bb4 Ab4 |', { vel: 0.79 }),
      play('panClang', 'X.....', 0.7),
      play('snare', 'sosoxX', 0.77, 3),
    ),
  },
  form: ['bell', 'call', 'valley', 'shadow', 'climb', 'milk', 'spill', 'drop'],
  loopFrom: 1,
};
