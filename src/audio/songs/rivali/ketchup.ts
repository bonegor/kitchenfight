/** La marcia del Barone • Il Barone del Ketchup
 * The Baron pinches the opening A-C-E of Sugo in fuga, forcing its
 * lilting 6/8 into parade time. A bassoon and tuba dispute his title.
 * In F the band changes sides, with the chef's tune in the woodwinds. */
import { arp, bass, comp, cresc, mel, pad, type Part, type SongDef } from '../../sequencer';
import { theatre, ensemble, meter, play } from './desk';

const bar = meter(8);
const A = 'Am Am Dm Am/C F Dm/F B7 E7';
const B = 'Am Am Dm Am/C F Dm Bm7b5+E7 Am';
const C = 'F C7 F Am Bb F/C G7 C7';
const D = 'F C7 F F7 Bb Dm B7 E7';
const COAT = `
  A4!:3 C5:1 E5':2 E5':2 | E5!:2 D5:1 C5 B4:2 A4':2 |
  F5:3 E5:1 D5':2 F5':2 | E5:4 C5:2 r:1 A4 |
  A5!:3 G5:1 F5:2 E5:2 | D5:2 C5:1 B4 A4:2 F4:2 |
  B4:3 C5:1 D#5:2 F#5:2 | E5!:3 D5:1 B4:2 G#4':2 |
`;
const HAT = `
  A4!:3 C5:1 E5':2 E5':2 | E5!:2 D5:1 C5 B4:2 A4':2 |
  F5:2 E5:1 D5 C5:2 D5:2 | E5!:2 C5':2 A4:3 C5:1 |
  F5!:2 G5:1 A5 G5:2 F5:2 | D5!:3 C5:1 B4:2 A4:2 |
  F4:2 B4:2 G#4:2 E4:2 | A4!:4 r:2 E4:2 |
`;
const MUSTACHE = `
  F4:2 A4:2 C5:3 Bb4:1 | A4:2 G4:2 E4:4 |
  A4:2 G4:2 F4:2 C4:2 | E4:4 C4:2 r:2 |
  D4!:2 F4:1 A4 Bb4:2 D5:2 | C5:3 A4:1 F4:2 A4:2 |
  B4:4 A4:2 G4:2 | E4:2 G4:1 A4 Bb4:2 C5:2 |
`;
const BEARD = `
  F5:2 E5:2 C5:3 Bb4:1 | A4:2 G4:2 E4:4 |
  A4:2 G4:1 A4 C5:2 F5:2 | Eb5:2 C5:1 A4 F4:2 G4:2 |
  Bb4!:2 C5:1 D5 F5:3 D5:1 | A4:2 D5:2 A5:3 F5:1 |
  F#5':2 D#5':2 B4':2 A4':2 | G#4:3 B4:1 E5:2 r:2 |
`;
const ANSWER = `
  C4:2 E4:2 A3:2 C4:2 | E4:3 F4:1 E4:2 C4:2 |
  D4:2 A3:2 F3:3 A3:1 | C4:2 E4:2 A4:2 E4:2 |
  F4:2 C4:2 A3:2 C4:2 | F3:2 A3:2 D4:2 F4:2 |
  D#4:2 F#4:2 A3:4 | B3:2 E4:2 D4:2 B3:2 |
`;
const LOW = { lo: 'E2', hi: 'B3', gate: 0.73, vel: 0.86 };
const MID = { lo: 'B3', hi: 'B4', vel: 0.63, gate: 0.61 };
function step(weight = 1): Part[] {
  return [
    bass('tuba', "b!:3 r:1 5':2 r:2 | b!:2 5':2 b:2 a:2", LOW),
    comp('strStab', "r:2 c':2 r:2 c':2 | r:2 c':2 r:2 c':1 c'", MID),
    play('bassDrum', 'X...x...|X.....o.', weight * 0.81),
    play('snare', 'x..oX.ox|x.xoX.os', weight),
  ];
}

export const ketchup: SongDef = {
  id: 'b_ketchup',
  bpm: 132,
  stepsPerBeat: 4,
  barSteps: 8,
  scale: 'A minor',
  humanize: 0.0037,
  gainDb: -0.6,
  reverb: theatre,
  channels: ensemble({
    trumpet: -5.5,
    horn: -6,
    bassoon: -3.7,
    clarinet: -4.8,
    flute: -5.65,
    violin: -7.1,
    pizz: -7.9,
    strStab: -10.4,
    strings: -12.25,
    brass: -10.1,
    tuba: -8.35,
    snare: -7.25,
    bassDrum: -8.5,
    timpani: -8.5,
    crash: -11.5,
    panClang: -6,
  }),
  sections: {
    arrival: bar(
      'Am Am F E7',
      mel('horn', "A3:3 C4:1 E4':2 E4':2 | A4:4 E4:2 C4:2 | F4:2 C4:2 A3:2 F3:2 | E3!:4 r:2 E4:2 |"),
      mel('trumpet', "r:4 E4':2 E4':2 | A4:2 C5:2 E5!:4 | F5:2 E5:2 C5:2 A4:2 | B4:3 A4:1 G#4:2 E4:2 |"),
      mel('timpani', 'A2:4 E2 | A2 E2 | F2 C3 | E2 E2 |', { vel: 0.76 }),
      cresc(play('snare', 'xosoXoxo|X.x.Xsos'), 0.58, 1.1),
      play('crash', 'X.......', 0.74, 2, 3),
    ),
    march: bar(
      A,
      mel('trumpet', COAT, { vel: 0.83, gate: 0.8 }),
      mel('bassoon', ANSWER, { vel: 0.7 }),
      ...step(),
      comp('brass', "C':2 r:6", { ...MID, lo: 'G3', from: 4, vel: 0.55 }),
      play('crash', 'x.......', 0.72, 0, 1),
    ),
    tails: bar(
      B,
      mel('clarinet', HAT, { vel: 0.86 }),
      mel('horn', HAT, { vel: 0.72, oct: -1, minDur: 2 }),
      ...step(0.85),
      mel('violin', 'r:4 A4:1 B4 C5 D5 | C5:2 B4 A4 E5 | A4:3 B4:1 C5:2 A4:2 | G#4:4 A4:2 r:2 |', { at: 32, vel: 0.63 }),
      play('panClang', 'X.......', 0.71, 7),
    ),
    sneak: bar(
      A,
      mel('bassoon', COAT, { oct: -1, gate: 0.71, vel: 0.95 }),
      bass('pizz', 'b:2 3:2 5:2 8:2', { ...LOW, lo: 'A2', hi: 'E4', vel: 0.84 }),
      comp('clarinet', "r:2 c':2 r:2 c':2", { ...MID, n: 2, vel: 0.52 }),
      play('snare', '..s.x.s.|s...x.oo', 0.58),
    ),
    plume: bar(
      C,
      mel('clarinet', MUSTACHE, { vel: 0.84, gate: 0.91 }),
      mel('flute', MUSTACHE, { oct: 1, vel: 0.59, minDur: 3 }),
      arp('pizz', '0:2 1:1 2 3:2 1:2', MID),
      pad('strings', { lo: 'A3', hi: 'D5', vel: 0.68 }),
      bass('tuba', 'b:3 r:1 5:2 a:2', { ...LOW, vel: 0.67 }),
    ),
    ribbon: bar(
      D,
      mel('violin', BEARD, { vel: 0.84 }),
      mel('flute', BEARD, { vel: 0.66, gate: 0.71 }),
      mel('horn', 'C4:4 A3:4 | C4:4 E4:4 | F4:3 E4:1 C4:4 | A3:6 C4:2 | D4:4 F4:4 | F4:4 A3:4 | B3:6 D#4:2 | E4:8 |', { vel: 0.63 }),
      ...step(0.72),
      cresc(mel('timpani', 'B2:2 B2 F#2 F#2 | E2 E2 B2 B2 |', { at: 48 }), 0.34, 0.95),
    ),
    procession: bar(
      A,
      mel('violin', COAT, { vel: 0.84 }),
      mel('trumpet', COAT, { vel: 0.69 }),
      mel('horn', ANSWER, { vel: 0.78 }),
      arp('pizz', '0:1 1 2 3 2 1 0 1', { ...MID, vel: 0.75 }),
      ...step(),
      play('crash', 'X.......', 0.82, 0, 1),
    ),
    salute: bar(
      B,
      mel('trumpet', HAT),
      mel('clarinet', HAT, { vel: 0.8 }),
      mel('bassoon', HAT, { oct: -1, vel: 0.79 }),
      ...step(),
      comp('brass', "C':2 r:6 | r:4 c':2 c':2", { ...MID, lo: 'F3', vel: 0.67 }),
      play('panClang', 'X.......', 0.81, 7),
    ),
    wobble: bar(
      'Am F B7 E7',
      mel('bassoon', 'A3:1 C4 E4 A4 E4:2 C4:2 | F3:1 A3 C4 F4 C4:2 A3:2 | B2:1 D#3 F#3 B3 D#4:2 F#4:2 | E4:3 D4:1 B3:2 G#3:2 |'),
      mel('trumpet', "r:4 A4':2 C5':2 | r:4 A4':2 C5':2 | D#5:4 F#5:4 | E5!:3 B4:1 G#4:2 E4:2 |", { vel: 0.69 }),
      mel('timpani', 'A2:4 E2 | F2 C3 | B2 F#2 | E2 B2 |', { vel: 0.78 }),
      play('snare', 'X..oxoXs|X...Xoss'),
    ),
  },
  form: ['arrival', 'march', 'tails', 'sneak', 'plume', 'ribbon', 'procession', 'salute', 'wobble'],
  loopFrom: 1,
};
