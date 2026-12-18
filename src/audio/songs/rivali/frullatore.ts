/** A tutta lama • Il Frullatore Rovente
 * The blender spins up on a single E. The motor divides three
 * quarter notes into two unequal blades of seven and five sixteenths.
 * In the middle they trade sides and almost come to a stop. */
import { arp, bass, comp, cresc, mel, pad, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(12);
const A = 'Em Em/D C B7 Em Am F#7 B7';
const B = 'Em G/D C B7 Am Em/B B7 Em';
const C = 'C G/B Am Em/G F#dim7 Am/C F#7 B7';
const CUT = `
  E4!:3 B4:2 G4:2 E5!:3 D5:2 | B4!:2 G4:2 E4:3 F#4!:2 G4:1 B4:2 |
  C5!:3 G4:2 E4:2 C5!:3 G4:2 | B4!:2 C5:2 B4:3 F#4!:2 D#4:1 F#4:2 |
  E4!:3 B4:2 G4:2 E5!:3 F#5:2 | G5!:1 F#5 E5 D5 C5:3 E5!:2 C5:1 A4:2 |
  A#4!:3 F#4:2 C#5:2 E5!:3 C#5:2 | D#5!:1 E5 D#5 C#5 B4:3 F#4!:3 r:2 |
`;
const REV = `
  E5!:3 G4:2 B4!:3 G4:2 E4:2 | B3!:2 G4:1 F#4:2 E4!:3 D4:2 B3:2 |
  C4!:3 E4:2 G4!:3 C5:2 E5:2 | D#5!:2 B4:1 A4:2 F#4!:3 B4:2 D#5:2 |
  E5!:3 C5:2 A4!:3 E4:2 C4:2 | B3!:2 E4:1 F#4:2 G4!:3 B4:2 G4:2 |
  F#4!:2 A4:1 B4:2 A4!:2 F#4:2 D#4:3 | E4!:3 B4:2 E5!:3 r:4 |
`;
const HERB = `
  E4:4 G4:2 A4:2 G4:4 | {A4}G4:6 D4:4 G4:2 |
  A4:2 G4:2 E4:2 A4:2 C5:4 | B4:4 G4:4 E4:2 B3:2 |
  C4:2 D#4:2 F#4:2 A4:2 C5:4 | A4:3 C5:1 E5:4 C5:2 A4:2 |
  A#4:3 B4:1 C#5:2 E5:2 G5:2 E5:2 | D#5!:2 C#5:2 B4:2 A4:2 F#4:2 D#4:2 |
`;
const ROTOR = `
  E5!:1 D5 B4 G4 F#4 G4 B4 E5!:1 B4 G4 F#4 G4 | B4!:1 A4 G4 F#4 E4 F#4 G4 D5!:1 B4 A4 G4 F#4 |
  E4!:1 G4 C5 E5 G5 E5 C5 E4!:1 G4 C5 E5 C5 | D#5!:1 B4 A4 F#4 D#4 F#4 A4 B4!:1 C5 B4 F#4 D#4 |
  E4!:1 F#4 G4 B4 E5 D5 B4 E5!:1 F#5 E5 D5 B4 | C5!:1 D5 E5 G5 A5 G5 E5 C5!:1 B4 A4 E4 C4 |
  F#4!:1 G4 A#4 C#5 E5 C#5 A#4 F#4!:1 A#4 C#5 E5 F#5 | B5!:1 A5 F#5 D#5 B4 A4 F#4 B3!:3 r:2 |
`;
const LOW = { lo: 'D2', hi: 'B2', vel: 0.84, gate: 0.77 };
const HIGH = { lo: 'A3', hi: 'D5', n: 3, vel: 0.67 };
function turn(reverse = false): Part[] {
  return [
    bass('contrabass', reverse ? 'b!:3 5:2 b!:3 5:2 a:2' : 'b!:3 5:2 3:2 b!:3 a:2', LOW),
    arp('piano', reverse ? '0!:1 1 2 3 2 0!:1 1 2 3 2 1 2' : '0!:1 1 2 3 2 1 2 0!:1 1 2 3 2', {
      ...HIGH,
      lo: 'G3',
      hi: 'Bb4',
      vel: 0.67,
      gate: 0.62,
    }),
    play('woodblock', reverse ? 'X..o.X..x.o.' : 'X..o.o.X..x.', 0.77),
    play('bassDrum', reverse ? 'X....X..o...' : 'X...o..X....', 0.86),
    play('snare', reverse ? '...x....o.xo' : '...o.x....xo', 0.78),
  ];
}

export const frullatore: SongDef = {
  id: 'b_frullatore',
  bpm: 151,
  stepsPerBeat: 4,
  barSteps: 12,
  scale: 'E minor',
  gainDb: -1.74,
  humanize: 0.0023,
  reverb: chamber,
  channels: ensemble({
    piano: -6.85,
    xylophone: -6.74,
    violin: -7.68,
    strings: -12.67,
    strStab: -10.44,
    cello: -6.72,
    contrabass: -7.32,
    clarinet: -4.41,
    harpsi: -9.03,
    mandolin: -5.11,
    woodblock: -9.22,
    ratchet: -14.33,
    anvil: -7.37,
    snare: -8.83,
    bassDrum: -6.76,
  }),
  sections: {
    switch: bar(
      'Em Em Em B7',
      cresc(
        mel('piano', 'E3!:6 E3!:6 | E3!:3 E3:3 E3!:3 E3:3 | E3!:2 E3 E3 E3! E3 E3 | B2!:1 B2 D#3 F#3 B3 D#4 F#4 B4!:1 A4 F#4 D#4 B3 |'),
        0.79,
        1.09,
      ),
      play('ratchet', 'X.....x.....|X..x..X..x..|X.x.x.X.x.x.|X......X....', 0.77),
      play('snare', 'x..o.o.X.sox', 0.76, 3),
      play('bassDrum', 'X......x....', 0.81),
    ),
    chop: bar(
      A,
      mel('cello', CUT, { vel: 0.83, oct: -1 }),
      mel('xylophone', CUT, { vel: 0.77 }),
      ...turn(),
      comp('strStab', 'c!:3 r:4 c!:3 r:2', { ...HIGH, vel: 0.64 }),
      play('anvil', 'X......x....', 0.64, 6),
    ),
    cross: bar(
      B,
      mel('violin', REV, { vel: 0.86 }),
      mel('clarinet', REV, { vel: 0.72 }),
      ...turn(true),
      play('ratchet', 'X....x......|.....X....x.', 0.77, 4),
    ),
    grind: bar(
      A,
      mel('violin', ROTOR, { vel: 0.82 }),
      mel('harpsi', ROTOR, { vel: 0.79 }),
      bass('cello', 'b!:3 5:2 8:2 b!:3 a:2', { ...LOW, lo: 'G2', hi: 'E3', vel: 0.87 }),
      comp('strStab', 'c!:3 r:4 c!:3 r:2', HIGH),
      play('anvil', 'X......x....', 0.66),
      play('bassDrum', 'X...x..X..x.', 0.84),
      play('snare', '...x.x....ox|o.oxo.oX.sox', 0.74),
    ),
    leaf: bar(
      C,
      mel('clarinet', HERB, { vel: 0.84 }),
      mel('mandolin', HERB, { vel: 0.82, oct: 1 }),
      pad('strings', { ...HIGH, vel: 0.62, gate: 0.94 }),
      bass('cello', 'b!:6 5:6', { ...LOW, vel: 0.79 }),
      arp('piano', '0:2 1 2 3 2 1', { ...HIGH, vel: 0.63 }),
      play('woodblock', 'x.....o.....', 0.63),
      play('ratchet', 'X.....X.....|X..x..X..x..|X.x.x.X.x.x.|X......X....', 0.75, 4),
    ),
    run: bar(
      A,
      mel('violin', ROTOR, { vel: 0.76 }),
      mel('xylophone', CUT, { vel: 0.79 }),
      mel('cello', CUT, { vel: 0.83, oct: -1 }),
      ...turn(),
      play('anvil', 'X......x....', 0.73),
    ),
    reverse: bar(
      B,
      mel('clarinet', REV, { vel: 0.72 }),
      mel('violin', REV, { vel: 0.81 }),
      mel('harpsi', REV, { vel: 0.76, oct: 1 }),
      ...turn(true),
      comp('strStab', 'c!:3 r:2 c!:3 r:4', HIGH),
      play('ratchet', 'X....x......|.....X....x.', 0.76, 4),
    ),
    jam: bar(
      'F B7',
      mel('piano', 'F4!:1 C5 F5 E5 D5 C5 A4 F4!:1 E4 D4 C4 A3 | B2!:3 B2:2 B2!:3 r:4 |'),
      bass('contrabass', 'b!:3 5:2 b!:3 r:4', LOW),
      play('bassDrum', 'X....X......', 0.85),
      play('snare', 'X..o.X..x.xo|X....X..osox', 0.81),
    ),
  },
  form: ['switch', 'chop', 'cross', 'grind', 'leaf', 'run', 'reverse', 'jam'],
  loopFrom: 1,
};
