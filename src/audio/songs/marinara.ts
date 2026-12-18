/**
 * Origano al sole • Pizza Marinara.
 * Two guitars trading three-three-two figures above an open E string.
 * The same little sequence sounds in the cracks between the violin's
 * notes later on, with one quiet bar for the castanets at the turn.
 * E major / C♯ minor. 48 bars of 4/4, one step = a sixteenth.
 */
import { arp, bass, comp, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const SUN = `
 B3:3 E4:3 G#4:2 B4:3 G#4:3 E4:2 | D#4:2 E4 F#4 G#4 F#4:4 r:2 B3:2 |
 C#4:3 E4:3 A4:2 C#5:3 B4:3 A4:2 | G#4:4 B4:3 E5:1 _:4 B4:2 G#4:2 |
 F#4:3 G#4:3 A4:2 C#5:3 A4:3 F#4:2 | G#4:2 E4 B3 E4 G#4:3 B4:3 C#5:2 |
 B4:3 A4:3 F#4:2 D#4:2 E4 F#4 D#4 | E4:6 B3:2 E4:4 r:4 |
`;
const ROAST = `
 B3:3 E4:3 G#4:2 B4:3 G#4:3 E4:2 | D#4:2 E4 F#4 G#4 F#4:4 r:2 B3:2 |
 C#4:2 E4 F#4 A4 C#5:3 E5:3 C#5:2 | B4:6 G#4:2 E4:4 B3:4 |
 A3:2 C#4 E4 G#4 A4:3 G#4:3 E4:2 | F#4:2 A4 C#5 E5 F#5:3 E5:3 C#5:2 |
 D#5:2 B4 A4 F#4 D#4:3 F#4:3 B4:2 | G#4:8 r:4 B4:2 C5:2 |
`;
const A = 'E:16 B7/D#:16 A:16 E/G#:16 F#m7:16 E:16 B7:16 E:16 ';
const B = 'E:16 B7/D#:16 A:16 E/G#:16 Amaj7:16 F#m7:16 B7:16 E:16 ';
const CURRENT = `
 C#5:6 E5:2 G#5:4 E5:2 C#5:2 | B#4:4 G#4:3 B#4:1 _:4 D#5:2 C#5:2 |
 A4:6 E5:2 C#5:4 A4:4 | G#4:4 B4:3 E5:1 _:6 r:2 |
 C#5:6 A4:2 F#4:4 A4:2 C#5:2 | D#5:4 B4:3 F#4:1 _:4 G#4:2 A4:2 |
 B4:3 G#4:3 C#5:2 B4:4 F#4:2 G#4:2 | E4:8 r:4 E4:2 G#4:2 |
`;
const PASS = 'C#m:16 G#7:16 Amaj7:16 E:16 F#m:16 B7:16 E:8 B7:8 E:16 ';
const WINDOW = `
 A4:3 B4:3 C#5:2 E5:3 F#5:3 E5:2 | D#5:4 B4:4 G#4:6 B4:2 |
 C#5:3 B4:3 A4:2 F#4:3 E4:3 F#4:2 | G#4:6 E4:2 C#4:4 E4:4 |
 F#4:4 A4:3 B4:1 C#5:4 A4:2 F#4:2 | E4:4 G#4:3 B4:1 _:6 D5:2 |
 C#5:3 E5:3 C#5:2 A4:2 B4 G#4 E4 | F#4:6 D#4:2 B3:4 r:4 |
`;
const VIEW = 'A:16 E/G#:16 F#m7:16 C#m:16 F#m:16 E7:16 A:16 B7:16 ';
const ECHO = `
 G#3:3 B3:3 E4:2 G#4:4 r:4 | r:8 B3:2 D#4 F#4 B4 |
 A3:3 C#4:3 E4:2 A4:4 r:4 | r:8 E4:2 F#4 G#4 B4 |
 C#4:3 E4:3 F#4:2 A4:3 F#4:3 C#4:2 | E4:6 B3:2 E4:4 r:4 |
 A4:3 F#4:3 D#4:2 B3:4 B3:4 | G#3:8 r:4 G#3:2 B3:2 |
`;
const room = (n: number) => 'r:16 | '.repeat(n);
const HANDS = { X: { v: 0.79 }, x: { v: 0.56 }, s: { v: 0.34 } };
const LOW = { lo: 'F2', hi: 'C4', gate: 0.78, vel: 0.8 };
const STRINGS = { lo: 'B2', hi: 'D4', n: 3, vel: 0.65, strum: 0.013 };
function roll(loud = false): Part[] {
  return [
    bass('low', 'b:5 r:1 5:2 8:3 5:3 a:2 | b:6 5:2 8:3 r:1 5:4', LOW),
    comp('rhythm', "r:3 c':3 c':2 r:3 c:3 c':2 | r:3 c':3 c':2 r:2 c':2 c':2 r:2", STRINGS),
    drums('seeds', 'X..x..s.X..s..x. | X.sx..x.X.x.x.s.', HANDS, { vel: loud ? 1 : 0.85 }),
    drums('sticks', 'X.....x...x..... | X.....x....x..s.', HANDS, { vel: 0.72 }),
    drums('hands', loud ? '..x...xs..x.sxx. | ...x..xx...sxsx.' : '......x.......x. | ......x.....sxs.', HANDS, {
      vel: loud ? 0.85 : 0.67,
    }),
  ];
}

export const marinara: SongDef = {
  id: 'marinara',
  bpm: 116,
  stepsPerBeat: 4,
  barSteps: 16,
  scale: 'E major',
  swing: 0.033,
  gainDb: 0.77,
  humanize: 0.0048,
  reverb: { rt60: 1.33, size: 0.98, damp: 0.47, predelay: 0.018, er: 0.31, hp: 260, lp: 7600, wet: 1.25 },
  channels: {
    steel: { inst: 'steelGuitar', gain: -4, pan: -0.07, send: 0.22, hum: 0.72 },
    nylon: { inst: 'guitar', gain: -5.05, pan: 0.12, send: 0.21, hum: 0.77 },
    rhythm: { inst: 'guitar', gain: -8.06, pan: -0.33, send: 0.15, hum: 0.55 },
    vln: { inst: 'violin', gain: -5.95, pan: -0.08, send: 0.25 },
    reed: { inst: 'accordionDry', gain: -5.32, pan: 0.06, send: 0.21 },
    low: { inst: 'uprightBass', gain: -3.2, pan: 0, send: 0.07, hum: 0.42 },
    piano: { inst: 'piano', gain: -5.8, pan: 0.27, send: 0.18 },
    strings: { inst: 'strings', gain: -11.8, pan: 0.29, send: 0.27 },
    seeds: { inst: 'shaker', gain: -4.9, pan: 0.28, send: 0.14 },
    sticks: { inst: 'claves', gain: -10.2, pan: -0.18, send: 0.14 },
    hands: { inst: 'castanets', gain: -7.5, pan: 0.14, send: 0.19 },
    glint: { inst: 'vibes', gain: -8.05, pan: -0.15, send: 0.22 },
  },
  sections: {
    strings: {
      bars: 4,
      chords: 'E:16 E:16 A:16 B7:16',
      parts: [
        mel(
          'nylon',
          'E3:3 B3:3 G#3:2 E4:3 B3:3 G#3:2 | E3:3 B3:3 G#3:2 E4:3 B3:3 G#3:2 | A2:3 E3:3 C#4:2 A3:3 E4:3 A3:2 | B2:3 F#3:3 D#4:2 A3:3 F#3:3 D#3:2 |',
          { vel: 0.8, gate: 1.8 },
        ),
        mel('steel', 'r:8 B3:3 E4:3 G#4:2 | B4:6 r:2 E5:3 B4:3 G#4:2 | A4:3 C#5:3 E5:2 C#5:3 B4:3 A4:2 | F#4:8 r:4 B3:2 D#4:2 |', {
          vel: 0.74,
        }),
        drums('seeds', 'X..x..s.X..s..x.', HANDS, { from: 1, vel: 0.75 }),
        drums('hands', 'x..s..x...xsxsx.', HANDS, { from: 3 }),
      ],
    },
    sun: {
      bars: 8,
      chords: A,
      parts: [
        mel('steel', SUN, { vel: 0.84, gate: 1.1 }),
        mel('glint', room(3) + 'r:8 E5:2 B4 G#4 E4 | r:16 | r:8 G#4:3 B4:3 C#5:2 | B4:4 A4:4 F#4:4 D#4:4 | E4:4 r:12 |', { vel: 0.55 }),
        ...roll(),
      ],
    },
    fire: {
      bars: 8,
      chords: B,
      parts: [
        mel('nylon', ROAST, { vel: 0.86, gate: 1.1 }),
        mel('steel', room(3) + 'r:10 B4:2 E5 G#5 | E5:6 C#5:2 B4:4 A4:4 | C#5:4 A4:4 F#4:4 A4:4 | F#4:4 B4:4 A4:4 F#4:4 | E4:6 r:10 |', {
          vel: 0.58,
        }),
        comp('piano', "c:6 r:2 r:3 c':3 r:2 | r:6 c':2 c:6 r:2", { ...STRINGS, lo: 'G3', hi: 'A4', vel: 0.52 }),
        ...roll(true),
      ],
    },
    cove: {
      bars: 8,
      chords: PASS,
      parts: [
        mel('vln', CURRENT, { vel: 0.81 }),
        mel(
          'nylon',
          room(2) +
            'r:8 A3:3 C#4:3 E4:2 | G#4:4 r:4 E4:4 B3:4 | F#3:4 C#4:4 A3:3 B3:3 C#4:2 | B3:4 F#3:4 B3:3 D#4:3 F#4:2 | G#4:6 E4:2 D#4:4 B3:4 | E4:8 r:8 |',
          { vel: 0.66 },
        ),
        arp('piano', '0:2 1 2 3 4 3 2 1 | 0 2 1 3 2 4 3 2', { lo: 'C3', hi: 'F4', gate: 2, vel: 0.63 }),
        pad('strings', { lo: 'E3', hi: 'C5', vel: 0.52, n: 3 }),
        bass('low', 'b:6 5:2 b:6 a:2', { ...LOW, vel: 0.72 }),
        drums('seeds', 'X..s..x.X..s..x.', HANDS, { vel: 0.72 }),
        hits('glint', [
          [0, 'E5', 0.61, 4],
          [6, 'G#5', 0.53, 4],
          [8, 'C#6', 0.64, 4],
        ]),
      ],
    },
    window: {
      bars: 8,
      chords: VIEW,
      parts: [
        mel('reed', WINDOW, { vel: 0.83 }),
        mel(
          'vln',
          'E5:6 A4:2 C#5:6 A4:2 | B4:4 G#4:4 E4:6 G#4:2 | A4:8 C#5:6 A4:2 | G#4:8 r:8 | A4:4 C#5:4 E5:4 C#5:4 | B4:4 E5:4 G#5:4 E5:4 | E5:2 C#5 B4 A4 C#5:4 B4:4 | A4:6 F#4:2 D#4:4 r:4 |',
          { vel: 0.6 },
        ),
        ...roll(),
        arp('piano', '0:3 2:3 4:2 3:3 1:3 2:2', { lo: 'B2', hi: 'D4', vel: 0.62, gate: 1.26 }),
      ],
    },
    return: {
      bars: 8,
      chords: A,
      parts: [
        mel('steel', SUN, { vel: 0.87 }),
        mel('nylon', ECHO, { vel: 0.69 }),
        mel('vln', room(4) + 'F#5:6 E5:2 C#5:4 A4:4 | B4:6 G#4:2 E4:4 G#4:4 | F#4:6 D#4:2 B3:4 D#4:4 | E4:8 r:8 |', { vel: 0.59 }),
        ...roll(true),
      ],
    },
    peel: {
      bars: 4,
      chords: 'A:16 E/G#:16 F#m:16 B7:16',
      parts: [
        mel(
          'nylon',
          'A3:3 C#4:3 E4:2 C#4:3 A3:3 E3:2 | G#3:3 B3:3 E4:2 B3:3 G#3:3 E3:2 | F#3:3 A3:3 C#4:2 F#4:3 C#4:3 A3:2 | B3+D#4:4@0.59 r:12 |',
          { vel: 0.85 },
        ),
        mel('steel', 'C#5:6 E5:2 C#5:4 B4:2 A4:2 | B4:6 G#4:2 E4:4 G#4:4 | A4:6 F#4:2 C#4:4 A3:4 | D#4+F#4:4@0.58 r:12 |', { vel: 0.78 }),
        drums('hands', 'X..s..X..xsxsxx.', HANDS, { from: 3 }),
        drums('sticks', 'X.....x.....x...', HANDS),
      ],
    },
  },
  form: ['strings', 'sun', 'fire', 'cove', 'window', 'return', 'peel'],
  loopFrom: 1,
};
