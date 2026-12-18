/** Ancora un like • L'Influencer della Padella Unica
 * The little rising arpeggio is a notification. A clipped version
 * interrupts every other answer. The kitchen steals it for the bridge
 * on real mandolin and pizzicato strings before the backbeat returns. */
import { arp, bass, comp, mel, pad, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(16);
const A = 'F#m7 B7 Dmaj7 C#7';
const B = 'Amaj7 G#m7+C#7 F#m7 Em7+A7 Dmaj7 C#m7 Bm7 C#7';
const LINK = `
  r:2 F#4':1 A4 C#5:3 B4:1 r:2 A4':1 r C#5:3 E5:1 |
  D#5:3 C#5:1 B4:2 F#4:2 r:3 B4:1 A4:2 F#4:2 |
  r:2 F#4':1 A4 C#5:3 A4:1 r:2 F#5:3 E5:1 C#5 A4 |
  G#4:3 F4:1 G#4:2 B4':2 r:1 G#4:1 B4 C#5 r:4 |
`;
const TAP = `
  F#5:2 r:1 E5 C#5:3 B4:1 r:2 A4:2 C#5 E5 |
  D#5!:3 C#5:1 B4:2 A4:2 F#4:1 A4 B4 D#5 r:2 C#5:2 |
  D5!:3 C#5:1 A4:2 r:1 F#4 A4:2 C#5:1 D5 r:2 E5:2 |
  F5:3 D5:1 C#5:2 G#4:2 F4:2 G#4:1 B4 C#5:2 r:2 |
`;
const BRIDGE = `
  E5:4 G#5:3 E5:1 C#5:2 E5:1 B4 C#5:4 |
  B4:3 A4:1 G#4:2 B4:2 C#5:1 D5 C#5 B4 G#4:2 F4:2 |
  F#4:2 A4:2 E5:3 C#5:1 B4:2 A4:2 C#5:3 E5:1 |
  G5:2 B4:2 D5:3 E5:1 C#5:3 B4:1 A4:4 |
  F#5:3 E5:1 D5:2 C#5:2 A4:2 F#4:1 A4 C#5:4 |
  E5:3 D5:1 C#5:2 B4:2 G#4:2 E4:1 G#4 B4:4 |
  D5:3 C#5:1 B4:2 A4:2 D4:2 F#4:2 B4:2 D5:2 |
  C#5:4 G#4:3 B4:1 F4:2 G#4 B4 C#5 |
`;
const RING = "r:8 r:2 F#5':1 A5 C#6':2 r:2 | r:10 D#5:1 F#5 A5':2 r:2 | r:10 D5:1 F#5 A5':2 r:2 | G#5':2 r:8 C#5:1 F5 G#5':2 r:2 |";
const KEY = { lo: 'E3', hi: 'B4', n: 4, vel: 0.62, gate: 0.52 };
function beat(turn = false): Part[] {
  return [
    bass('synthBass', turn ? 'b:2 r:1 5 8:2 b:2 r:1 5 8:2 7:1 5 3 a' : 'b!:3 r:1 8:2 5:1 8 r:2 b:1 3 5:2 7:1 a', {
      lo: 'E2',
      hi: 'D4',
      vel: 0.86,
      gate: 0.8,
    }),
    comp('guitar', "r:2 c':1 r r:2 c':2 r:2 c':1 c' r:2 c':2", { ...KEY, lo: 'B3', n: 3, strum: 0.012 }),
    play('kick', turn ? 'X...x..oX...x..o' : 'X...x...X...x.o.', 0.9),
    play('snare', '....X..s....X...|....X......sX.o.', 0.95),
    play('hatC', 'x.ssx.Xsx.soX.Xs', 0.89),
    play('hatO', '..X.......x.....', 0.78),
  ];
}

export const influencer: SongDef = {
  id: 'b_influencer',
  bpm: 124,
  barSteps: 16,
  stepsPerBeat: 4,
  swing: 0.044,
  scale: 'F# minor',
  gainDb: -0.46,
  humanize: 0.0023,
  reverb: { ...chamber, rt60: 0.92, wet: 0.9 },
  channels: ensemble({
    synthBass: -6.25,
    kick: -10.3,
    snare: -6.4,
    hatC: -5,
    hatO: -9.6,
    epiano: -7.9,
    guitar: -6.2,
    chime: { inst: 'roboArp', gain: -5.95, pan: 0.29, send: 0.23, hum: 0 },
    keys: { inst: 'epiano', gain: -4.5, pan: 0.08, send: 0.2, hum: 0.41 },
    flute: -5.8,
    violin: -6.85,
    strings: -13.2,
    brass: -11.15,
    slapstick: -4.7,
    mandolin: -3.5,
    pizz: -6.9,
    shaker: -5.1,
  }),
  sections: {
    scroll: bar(
      'F#m7 C#7',
      mel('chime', 'F#4:1 A4 C#5 E5 F#5:2 r:2 F#4:1 A4 C#5 E5 F#5:2 r:2 | C#5:1 F5 G#5 B5 C#6:2 r:2 C#5:1 F5 G#5 B5 C#6:2 r:2 |', {
        vel: 0.64,
      }),
      comp('epiano', 'C:6 r:2 c:3 r:1 c:2 r:2', KEY),
      play('kick', 'X.......X...x.x.'),
      play('snare', '....x.......x.ox'),
    ),
    likes: bar(
      A,
      mel('keys', LINK, { vel: 0.92 }),
      mel('chime', RING, { vel: 0.64 }),
      comp('epiano', "C:3 r:1 r:2 c':2 r:3 c':1 r:2 c':2", KEY),
      ...beat(),
    ),
    again: bar(
      A,
      mel('flute', TAP, { vel: 0.84, gate: 0.78 }),
      mel('keys', TAP, { vel: 0.76, oct: -1 }),
      comp('brass', "r:3 c':1 r:2 c':2 r:4 c':2 r:2", { ...KEY, vel: 0.58, n: 3 }),
      play('slapstick', '....x.......x...', 0.69),
      ...beat(true),
    ),
    reels: bar(
      B,
      mel('violin', BRIDGE, { vel: 0.83 }),
      mel('flute', BRIDGE, { at: 0, vel: 0.58, minDur: 3 }),
      mel('chime', 'r:12 E5:1 G#5 A5 C#6 | r:14 C#5:1 G#5 | r:14 A5:1 C#6 | r:12 E5:1 C#5 A4 E4 |', { vel: 0.52 }),
      pad('strings', { ...KEY, vel: 0.53, gate: 0.91 }),
      comp('epiano', "r:4 c:3 r:1 c:2 c':1 r r:2 c':2", KEY),
      ...beat(),
    ),
    unplug: bar(
      A,
      mel('mandolin', LINK, { vel: 0.9 }),
      bass('pizz', 'b:4 5:3 8:1 b:2 3:2 5:3 a:1', { lo: 'G2', hi: 'E4', vel: 0.9 }),
      arp('guitar', '0:2 r:1 2 3:2 1:2 0:2 r:1 2 3:2 1:2', { ...KEY, vel: 0.79 }),
      play('shaker', 'X.sxx.sxX.sxx.ox'),
      play('slapstick', '....x.......x...', 0.75),
    ),
    repeat: bar(
      A,
      mel('keys', LINK, { vel: 0.86 }),
      mel('violin', LINK, { vel: 0.73 }),
      mel('chime', RING, { vel: 0.62 }),
      comp('epiano', "C:3 r:1 r:2 c':2 r:3 c':1 r:2 c':2", KEY),
      ...beat(true),
    ),
    loop: bar(
      A,
      mel('flute', TAP, { vel: 0.82 }),
      mel('mandolin', TAP, { vel: 0.72 }),
      mel('keys', TAP, { oct: -1, vel: 0.62 }),
      comp('brass', "C':2 r:4 c':2 r:3 c':1 r:2 c':2", { ...KEY, n: 3 }),
      ...beat(),
    ),
    cut: bar(
      'Bm7 C#7',
      mel('chime', 'B4:1 D5 F#5 A5 B5:2 r:2 B4:1 D5 F#5 A5 B5:2 r:2 | C#5:1 F5 G#5 B5 C#6:2 r:2 C#6:1 B5 G#5 F5 C#5:2 r:2 |', {
        vel: 0.65,
      }),
      bass('synthBass', 'b:4 8:4 b:2 5:2 8:2 5:2', { lo: 'E2', hi: 'B3', vel: 0.81 }),
      play('kick', 'X...x...X...x...|X...x...X.x.....'),
      play('snare', '....X.......X.ox|....X...xoxoxx..'),
    ),
  },
  form: ['scroll', 'likes', 'again', 'reels', 'unplug', 'repeat', 'loop', 'cut'],
  loopFrom: 1,
};
