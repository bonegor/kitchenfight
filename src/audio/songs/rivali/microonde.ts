/** Sette secondi • Il Microonde Maledetto
 * Four bars make exactly seven seconds on the microwave clock.
 * The door goes off in the wrong place when the second strain switches
 * from 3+2+2 to 2+2+3. Half a turn before the repeat, the lamp goes out. */
import { arp, bass, comp, mel, pad, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(7);
const A = 'Bm G Em F#7 Bm/D G C#7 F#7';
const SPARK = `
  F#5!:1 G5 F#5 D5':2 B4':2 | E5:1 D5 B4 G4:2 B4:1 D5 |
  C#5:1 B4 G4 E4:2 B4:1 A4 | A#4:3 F#4':2 r:1 C#5 |
  F#5!:1 G5 F#5 D5':2 B4':2 | D5:1 E5 D5 B4:2 G4:2 |
  C#5:1 D5 C#5 B4 G#4 F4 G#4 | A#4:3 C#5:1 B4 A#4 F#4 |
`;
const WIRE = `
  B3:3 A3:2 F#3:2 | G3:2 B3:1 D4:2 B3:2 |
  E3:3 G3:2 B3:2 | C#4:1 B3 A#3 C#4:2 F#3:2 |
  D4:2 C#4:1 B3:2 D4:2 | B3:3 A3:2 G3:2 |
  G#3:3 C#4:2 B3:2 | F#3:2 C#4:1 F#4:2 A#3:2 |
`;
const B = 'D A7 D Bm G Em C#7 F#7';
const BEEP = `
  A4':2 D5':2 F#5:1 E5 D5 | C#5':2 B4':2 A4:3 |
  A4':2 D5':2 F#5:1 G5 A5 | F#5:3 B4:2 D5:2 |
  G5:2 F#5:2 E5:1 D5 B4 | E5:2 D5:2 B4:1 A4 G4 |
  G#4:2 C#5:2 F5:1 D5 C#5 | A#4:1 C#5 F#5 E5 C#5 A#4 F#4 |
`;
const k = { lo: 'F#2', hi: 'D4', vel: 0.78, gate: 0.68 };
const lamp = { lo: 'F#3', hi: 'F#5', vel: 0.71, gate: 0.55 };
function motor(shifted = false): Part[] {
  return [
    bass('synthBass', shifted ? 'b:2 5:2 b:2 a:1' : "b:2 r:1 5':2 b:1 a", k),
    comp('pizz', shifted ? "r:1 c' r c' r c':2" : "r:1 c' r c':2 r:1 c'", lamp),
    play('woodblock', shifted ? 'X.x.X..|X...X.o' : 'X..x.x.|X..x.os'),
    play('hatC', shifted ? 's.osoXs' : '..s.o.s|..o.oXs', 0.78),
  ];
}

export const microonde: SongDef = {
  id: 'b_microonde',
  bpm: 120,
  barSteps: 7,
  stepsPerBeat: 2,
  scale: 'B minor',
  gainDb: 0,
  humanize: 0.0023,
  reverb: chamber,
  channels: ensemble({
    xylophone: -8.5,
    clarinet: -3.2,
    bassoon: -4,
    epiano: -6.6,
    pizz: -7.9,
    synthBass: -7,
    flute: -5.5,
    timer: { inst: 'roboArp', gain: -5.1, pan: 0.28, send: 0.09, hum: 0 },
    strStab: -9,
    woodblock: -9.15,
    glock: -10.5,
    panClang: -5.4,
    hatC: -6.9,
    snare: -11.2,
    kick: -10.25,
  }),
  sections: {
    dial: bar(
      'Bm Bm G F#7',
      mel('xylophone', "F#5!:1 G5 F#5 r:2 B4':2 | F#5!:1 G5 F#5 r:2 B4':2 | D5!:1 E5 D5 B4':2 G4':2 | F#4:1 G4 A#4 B4 C#5 E5 F#5 |"),
      bass('synthBass', 'b:2 5:1 8:2 r:2', k),
      comp('strStab', "C':2 r:1 c':2 r:2", lamp),
      play('woodblock', 'X..x.x.'),
      play('panClang', 'X......|.......', 0.8),
      mel('timer', "r:4 C#6':1 C#6' C#6' |", { at: 21, vel: 0.51 }),
      play('snare', '...soxX', 0.87, 3),
    ),
    sparks: bar(
      A,
      mel('clarinet', SPARK, { vel: 0.87, gate: 0.77 }),
      mel('bassoon', WIRE, { vel: 0.76 }),
      mel('xylophone', "r:3 D5':1 r B4' r | r:5 B4:1 D5 | r:3 E5':2 r:2 | A#5':1 r A#5' r F#5' r:2 |", { vel: 0.63 }),
      arp('epiano', '0:1 1 2 3:2 1:2', lamp),
      ...motor(),
      play('kick', 'X..o.x.', 0.87),
    ),
    signals: bar(
      B,
      mel('flute', BEEP, { vel: 0.89 }),
      mel('xylophone', BEEP, { vel: 0.57, minDur: 2 }),
      mel(
        'clarinet',
        `F#4:2 E4:2 D4:3 | A3:2 E4:2 G4:3 | F#4:4 A4:3 | D4:2 C#4:2 B3:3 |
        D4:2 G4:2 B4:3 | G4:2 B4:2 E5:3 | C#5:2 G#4:2 F4:3 | F#4:2 E4:2 C#4:3 |`,
        { vel: 0.71 },
      ),
      comp('epiano', "c:2 c':2 r:1 c':2", lamp),
      ...motor(true),
      play('snare', '..x...o|..x..so', 0.87),
      mel('glock', "r:4 F#6':1 r:2 | r:4 A5':1 r:2 | r:4 F#6':1 r:2 | r:4 D6':1 r:2 |", { vel: 0.46 }),
    ),
    dark: bar(
      'Bm Em G F#7',
      mel('bassoon', "B2!:1 D3 F#3 B3':2 F#3':2 | E3!:1 G3 B3 E4':2 B3':2 | G3!:1 B3 D4 G4':2 D4':2 | C#4:1 B3 A#3 F#3:2 r:2 |"),
      mel('glock', "B5':1 r:6 | B5':1 r:6 | B5':1 r:6 | A#5':1 r:6 |", { vel: 0.53 }),
      mel('timer', "B5':1 r:6 | B5':1 r:6 | B5':1 r:6 | A#5':1 r:6 |", { vel: 0.42 }),
      pad('epiano', { lo: 'D3', hi: 'B4', vel: 0.48 }),
      play('woodblock', 'X..x.x.|X..x..s', 0.85),
      play('kick', 'X......'),
    ),
    current: bar(
      A,
      mel('xylophone', SPARK, { vel: 0.76 }),
      mel('flute', SPARK, { vel: 0.71, gate: 0.84 }),
      mel('bassoon', WIRE, { vel: 0.85 }),
      ...motor(),
      comp('strStab', "r:3 C':2 c':2", lamp),
      play('snare', '...x..o|...x.so'),
      play('kick', 'X..o.x.'),
      play('panClang', 'x......', 0.61, 4, 5),
    ),
    sparkGap: bar(
      'G Em Bm/F# F#7',
      mel('clarinet', 'D5:1 E5 D5 B4:2 G4:2 | E4:1 G4 B4 E5:2 G5:2 | F#5:1 D5 B4 F#4:2 D4:2 | C#4:1 A#3 C#4 E4 F#4 A#4 C#5 |'),
      mel('glock', "B5':1 r:6 | B5':1 r:6 | B5':1 r:2 B5':1 r A#5' r | A#5':1 r:6 |", { vel: 0.54 }),
      mel('timer', "r:4 C#6':1 C#6' C#6' |", { at: 21, vel: 0.49 }),
      ...motor(),
      play('snare', '...sosx|ssssoxX', 0.9, 2),
      play('panClang', 'X......', 0.66, 3),
    ),
  },
  form: ['dial', 'sparks', 'signals', 'dark', 'current', 'sparkGap'],
  loopFrom: 1,
};
