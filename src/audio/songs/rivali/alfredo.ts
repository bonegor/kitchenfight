/** Sua Maestà il barattolo • Il Barattolo Alfredo
 * A little French overture for a jar acting above its station.
 * Dotted chords frame the running subject. The oboe enters two bars
 * behind the violin on the dominant. The cello sneaks in below both. */
import { arp, bass, comp, mel, pad, type Part, type SongDef } from '../../sequencer';
import { theatre, ensemble, meter, play } from './desk';

const bar = meter(16);
const H = 'Gm D7/F# Gm/Bb Cm+A7 D D7 Gm/Eb Cm+D7';
const K = 'Gm Cm F7 Bb Eb Am7b5+D7 Gm+D7 Gm';
const PROCLAMATION = `
  G4!:3 A4:1 Bb4:3 C5:1 D5:6 Eb5:1 D5 |
  C5:3 Bb4:1 A4:3 G4:1 F#4:4 D4:3 A4:1 |
  Bb4!:3 C5:1 D5:3 Eb5:1 G5:4 F5:3 D5:1 |
  Eb5:6 G5:2 E5:2 C#5:2 A4:3 C#5:1 |
  D5!:3 E5:1 F#5:3 G5:1 A5:4 F#5:3 D5:1 |
  C5:3 D5:1 Eb5:3 D5:1 C5:2 A4:2 F#4:3 A4:1 |
  G4:3 A4:1 Bb4:2 C5:2 D5:3 Eb5:1 G5:2 D5:2 |
  Eb5:3 D5:1 C5:2 Bb4:2 A4:3 G4:1 F#4:3 D4:1 |
`;
const RUN = `
  G4!:2 D5:1 C5 Bb4 A4 G4 F#4 G4:2 Bb4:2 D5:2 G5:2 |
  Eb5:2 C5:1 D5 Eb5 F5 Eb5 D5 C5:2 G4:2 Eb4:2 C4:2 |
`;
const TAIL = `
  A4:1 Bb4 C5 D5 Eb5:2 D5:1 C5 F5:2 C5:2 A4:2 F4:2 |
  Bb4:1 C5 D5 Eb5 F5:2 Eb5:1 D5 Bb4:2 F4:2 Bb4:2 D5:2 |
  Eb5:2 D5:1 C5 Bb4 Ab4 G4 F4 G4:1 Ab4 Bb4 C5 D5:2 Eb5:2 |
  C5:1 D5 Eb5 F5 Eb5:2 C5:2 D5:1 Eb5 D5 C5 A4:2 F#4:2 |
  G4:1 A4 Bb4 C5 D5 Eb5 D5 C5 Bb4:2 A4:1 G4 F#4:2 D4:2 |
  G4!:3 A4:1 Bb4:2 D5:2 G5!:4 r:4 |
`;
const REPLY = `
  D4!:2 A4:1 G4 F4 Eb4 D4 C4 D4:2 F4:2 A4:2 C5:2 |
  Bb4:2 F4:1 G4 A4 Bb4 C5 Bb4 D5:2 Bb4:2 F4:2 D4:2 |
  Bb3:2 G4:1 F4 Eb4 D4 C4 Bb3 Eb4:2 G4:2 Bb4:2 G4:2 |
  A4:2 Bb4:1 A4 G4:2 Eb4:2 F#4:2 A4:2 C5:2 F#4:2 |
  Bb4:3 A4:1 G4:2 Bb4:2 A4:2 D4:2 F#4:2 D4:2 |
  D4:2 F#4:2 G4:4 Bb4:4 A4:2 G4:2 |
`;
const BASS = `
  Eb3!:2 Bb3:1 Ab3 G3 F3 Eb3 D3 Eb3:2 G3:2 Bb3:2 G3:2 |
  A3:2 Eb4:2 C4:2 A3:2 D3:2 A3:2 C4:2 D3:2 |
  G3:2 D3:2 Bb2:2 G2:2 D3:2 F#3:2 A3:2 D3:2 |
  G2!:4 Bb2:2 D3:2 G3:4 G2:4 |
`;
const LO = { lo: 'D2', hi: 'D4', vel: 0.73, gate: 0.8 };
const HI = { lo: 'G3', hi: 'G5', vel: 0.67, n: 3 };
function court(): Part[] {
  return [
    bass('contrabass', 'b:3 5:1 b:2 3:2 b:4 5:2 a:2', LO),
    comp('harpsi', "C:3 c':1 c:2 r:2 c:3 c':1 r:2 c:2", { ...HI, strum: 0.011, gate: 0.72 }),
    comp('strStab', "C':3 r:5 c':2 r:2 c':2 r:2", { ...HI, vel: 0.58, lo: 'G3', hi: 'Bb4' }),
    play('bassDrum', 'X.......o.......|x...........o...', 0.88),
  ];
}
function chase(): Part[] {
  return [
    arp('harpsi', '0:1 1 2 3 2 1 2 0 1 2 3 4 3 1 2 1', { ...HI, vel: 0.58, gate: 0.8 }),
    bass('pizz', 'b:4 5:2 3:2 b:4 5:4', { ...LO, vel: 0.88 }),
  ];
}

export const alfredo: SongDef = {
  id: 'b_alfredo',
  bpm: 116,
  barSteps: 16,
  stepsPerBeat: 4,
  scale: 'G minor',
  gainDb: -0.28,
  humanize: 0.0032,
  reverb: theatre,
  channels: ensemble({
    violin: -6.75,
    oboe: -3.45,
    cello: -5.2,
    contrabass: -6.7,
    pizz: -7.9,
    strStab: -10.25,
    strings: -13.65,
    harpsi: -8.5,
    bassoon: -5.45,
    horn: -7.6,
    timpani: -8.5,
    bassDrum: -9,
    crash: -10.95,
    organ: -6.95,
  }),
  sections: {
    bow: bar(
      'Gm D7',
      mel('horn', 'G3!:3 A3:1 Bb3:3 C4:1 D4:6 A3:2 | D4:3 C4:1 A3:3 F#3:1 D3:2 D4:2 A3:2 F#3:2 |'),
      mel('timpani', 'G2:4 D2:2 G2:2 D2:4 G2:4 | D2:2 D2 D2 D2 D2:1 D2 D2 D2 D2:4 |', { vel: 0.79 }),
      ...court(),
      play('crash', 'X...............', 0.75, 0, 1),
    ),
    crown: bar(
      H,
      mel('oboe', PROCLAMATION, { vel: 0.83, gate: 0.87 }),
      mel('cello', PROCLAMATION, { oct: -1, vel: 0.71 }),
      pad('strings', { ...HI, vel: 0.53 }),
      ...court(),
    ),
    weave: bar(
      K,
      mel('violin', RUN + TAIL, { vel: 0.82 }),
      mel('oboe', REPLY, { at: 32, vel: 0.74 }),
      mel('cello', BASS, { at: 64, vel: 0.8 }),
      ...chase(),
      play('bassDrum', 'x.......o.......', 0.7, 4),
    ),
    pomp: bar(
      'Cm G7 Cm F7 Bb Gm A7 D7',
      mel(
        'bassoon',
        `C3!:2 G3:1 F3 Eb3 D3 C3 B2 C3:2 Eb3:2 G3:2 C4:2 |
        B3:2 G3:1 A3 B3 C4 B3 A3 G3:2 F3:2 D3:2 B2:2 |
        C3:2 G3:2 C4:4 Eb4:3 D4:1 C4:2 G3:2 |
        A3:2 C4:2 F4:4 Eb4:2 C4:2 A3:2 F3:2 |
        Bb3:3 C4:1 D4:2 F4:2 D4:2 C4:2 Bb3:2 F3:2 |
        G3:2 A3:2 Bb3:2 D4:2 G4:3 F4:1 Eb4:2 D4:2 |
        C#4:3 D4:1 E4:2 C#4:2 Bb3:2 A3:2 G3:2 E3:2 |
        F#3:2 A3:2 C4:2 D4:2 A3:2 F#3:2 D3:4 |`,
        { vel: 0.87 },
      ),
      mel('oboe', 'C5!:2 G5:1 F5 Eb5 D5 C5 B4 C5:2 Eb5:2 G5:2 C6:2 | A5:2 F5:1 G5 A5 Bb5 A5 G5 F5:2 C5:2 A4:2 F4:2 |', {
        at: 32,
        vel: 0.65,
      }),
      mel(
        'violin',
        'D5:3 C5:1 Bb4:2 F4:2 Bb4:3 C5:1 D5:2 F5:2 | G5:6 D5:2 Bb4:3 C5:1 D5:4 | E5:3 D5:1 C#5:3 D5:1 E5:4 G5:4 | F#5:3 G5:1 A5:4 D5:4 C5:4 |',
        { at: 64, vel: 0.72 },
      ),
      ...chase(),
      pad('organ', { ...HI, vel: 0.47, from: 4 }),
    ),
    ceremony: bar(
      H,
      mel('violin', PROCLAMATION, { vel: 0.79 }),
      mel('horn', PROCLAMATION, { vel: 0.78, oct: -1 }),
      pad('organ', { lo: 'D3', hi: 'D5', vel: 0.49 }),
      mel('timpani', 'G2:4 D2 G2 D2 | D2:8 D2:4 D2 | G2:4 D2 G2:8 | C3:4 G2 A2:8 |', { vel: 0.73 }),
      play('crash', 'X...............', 0.78, 0, 1),
      ...court(),
    ),
  },
  form: ['bow', 'crown', 'weave', 'pomp', 'ceremony'],
  loopFrom: 1,
};
