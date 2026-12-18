/**
 * Quattro ore a Bologna • Ragù alla bolognese.
 * A little swing quintet under the portico. The recurring four falling
 * quarters in the bass mark time on the stove. A sixth player sneaks
 * in for the minor section and stays for the final chorus.
 * Eb major / C minor. 44 bars, swung eighths.
 */
import { bass, comp, drums, hits, mel, type Part, type SongDef } from '../sequencer';

const walk = (turn: string) => `
 Eb2:2 G2 Bb2 B2 | C3:2 Bb2 G2 Gb2 | F2:2 Ab2 C3 B2 | Bb2:2 Ab2 F2 D2 |
 Eb2:2 G2 Bb2 Ab2 | G2:2 Bb2 C3 E2 | F2:2 C3 Bb2 D2 | Eb2:2 G2 ${turn} |
`;
const HEAD = `
 r:1 G4:1 Bb4:2 C5:1 Bb4 G4 Gb4 | G4:3 Eb4:1 r:2 C4:1 Eb4 |
 F4:2 Ab4:1 C5 _:1 Ab4 F4 Eb4 | D4:2 F4:1 Ab4 _:2 r:1 D4:1 |
 Eb4:3 G4:1 Bb4:3 C5:1 | D5:2 Bb4:1 G4 {Gb4}G4:2 E4:1 C4 |
 Ab4:3 G4:1 F4:1 Eb4 D4 F4 | G4:4 r:2 G4:1 Bb4 |
`;
const old = (dominant: string) => 'Eb6:8 Cm7:8 Fm7:8 Bb9:8 Ebmaj7:4 Ab6:4 Gm7:4 C7:4 Fm7:4 Bb7:4 Eb6:4 ' + dominant + ':4 ';
const TWIST = `
 C5:2 Bb4:1 G4 _:1 Bb4 G4 Eb4 | C4:2 r:1 Eb4:1 G4:3 Gb4:1 |
 F4:2 Ab4:1 C5 Eb5:1 C5 Ab4 F4 | D4:2 F4:1 Ab4 _:1 A4 Bb4 D5 |
 {Db5}D5:3 Bb4:1 C5:2 Eb5:1 C5 | Bb4:3 G4:1 E4:2 G4:1 C5 |
 Ab4:2 F4:1 C4 D4:1 F4 Ab4 Bb4 | G4:4 r:1 G4:1 Ab4 A4 |
`;
const STEAM = `
 Bb4:3 C5:1 D5:2 Eb5:1 D5 | C5:4 G4:2 r:1 Eb5:1 |
 D5:1 Db5 C5 Ab4 _:2 F4:1 Eb4 | D4:4 r:1 D4:1 F4 Ab4 |
 G4:3 F4:1 Eb4:2 G4:1 C5 | B4:3 G4:1 F4:2 D4:1 B3 |
 C4:3 G4:1 C5:2 G4:1 Eb4 | D4:2 r:1 F4:1 Ab4:1 B4 D5 F5 |
`;
const MINOR = 'Gm7:8 Cm7:8 Fm6:8 Bb7:8 Ebmaj7:4 Cm7:4 G7:8 Cm:8 Dm7b5:4 G7:4 ';
const IVORY = `
 Eb5:1 D5 C5 G4 r:1 G4 Ab4 A4 | Bb4:2 G4:1 E4 C4:2 E4:1 G4 |
 Ab4:3 C5:1 Eb5:2 C5:1 Bb4 | Ab4:2 F4:1 D4 r:1 D4 E4 F4 |
 G4:1 Bb4 Eb5 G5 Gb5 F5 E5 Eb5 | D5:2 G4:1 D5 E5:2 G5:1 E5 |
 Eb5:2 C5:1 Ab4 D5:1 C5 Bb4 Ab4 | G4:3 Bb4:1 r:1 F4:1 D4 F4 |
`;
const NEW = 'Cm7:8 C7:8 Fm7:8 Bb7:8 Ebmaj7:8 Gm7:4 C7:4 Fm7:4 Bb7:4 Eb6:4 Bb7:4 ';
const room = (n: number) => 'r:8 | '.repeat(n);
const HAND = { X: { v: 0.75 }, x: { v: 0.52 }, s: { v: 0.34 }, t: { v: 0.22 } };
const STRUM = { lo: 'C3', hi: 'Eb4', n: 4, vel: 0.56, strum: 0.009 };
const KEYS = { lo: 'G3', hi: 'F4', n: 3, vel: 0.61, strum: 0.005 };
function brushes(hot = false): Part[] {
  return [
    drums('sh', 'x.Xsx.Xs|x.Xsx.sx', HAND, { vel: hot ? 0.91 : 0.77 }),
    drums('brush', hot ? '..xs..xt | .ts...xs' : '..s...s. | ..s..tst', HAND, { vel: 0.66 }),
    comp('chop', hot ? "c':2 c':2 c':2 c':1 c':1 | c':2 c':2 c':2 c':2" : "c':2 c':2 c':2 c':2 | c':2 c':2 r:1 c':1 c':2", STRUM),
  ];
}

export const ragu: SongDef = {
  id: 'ragu',
  bpm: 113,
  stepsPerBeat: 2,
  barSteps: 8,
  swing: 0.249,
  scale: 'Eb major',
  gainDb: 1.42,
  humanize: 0.007,
  reverb: { rt60: 1.28, size: 0.91, damp: 0.51, predelay: 0.014, er: 0.32, hp: 245, lp: 7320, wet: 1.18 },
  channels: {
    reed: { inst: 'clarinet', gain: -3.4, pan: -0.07, send: 0.2 },
    keys: { inst: 'piano', gain: -3.75, pan: 0.12, send: 0.18, hum: 0.8 },
    left: { inst: 'piano', gain: -6.5, pan: 0.21, send: 0.13, hum: 0.7 },
    vibes: { inst: 'vibes', gain: -4.4, pan: -0.19, send: 0.21, hum: 0.73 },
    solo: { inst: 'violin', gain: -7.2, pan: 0.03, send: 0.23 },
    chop: { inst: 'guitar', gain: -7.65, pan: -0.33, send: 0.14, hum: 0.6 },
    walk: { inst: 'uprightBass', gain: -2.25, pan: 0, send: 0.06, hum: 0.39 },
    brush: { inst: 'snare', gain: -3.02, pan: 0.35, send: 0.13, hum: 0.43 },
    sh: { inst: 'shaker', gain: -3.75, pan: 0.3, send: 0.16, hum: 0.45 },
  },
  sections: {
    clock: {
      bars: 2,
      chords: 'Eb6:4 C7:4 Fm7:4 Bb7:4 ',
      parts: [
        mel('walk', 'Eb3:2 D3 C3 Bb2 | Ab2:2 F2 Bb2 D2 |', { vel: 0.83, gate: 0.91 }),
        mel('keys', 'Eb4+G4+C5:1 r:1 r:1 Bb4:1 E4+G4+C5:2 r:1 Bb4:1 | Eb4+Ab4+C5:3 F4:1 D4+Ab4+Bb4:2 r:2 |', { vel: 0.76 }),
        mel('reed', 'r:8 | r:5 D4:1 F4 Ab4 |', { vel: 0.79 }),
        drums('brush', '......s...s...sx', HAND),
      ],
    },
    head: {
      bars: 8,
      chords: old('Bb7'),
      parts: [
        mel('reed', HEAD, { vel: 0.83, gate: 0.9 }),
        mel('walk', walk('Bb2 D2'), { vel: 0.82, gate: 0.88 }),
        comp('left', "r:3 c':1 r:2 c:2 | r:1 c:2 r:1 r:3 c':1", KEYS),
        mel('vibes', room(1) + 'r:3 G5:1 Eb5:2 C5:2 | r:8 | r:4 Bb4:1 D5 F5 Ab5 | ' + room(2) + 'r:8 | r:3 G5:1 D5:2 Bb4:2 |', {
          vel: 0.56,
        }),
        ...brushes(),
      ],
    },
    second: {
      bars: 8,
      chords: old('D7'),
      parts: [
        mel('vibes', TWIST, { vel: 0.81, gate: 1.03 }),
        mel('walk', walk('D2 F#2'), { vel: 0.8, gate: 0.9 }),
        mel(
          'reed',
          room(1) +
            'r:4 Eb4:2 G4:2 | Ab4:4 F4:2 r:2 | Bb3:2 D4:2 F4:3 r:1 | G4:2 Eb4:2 Ab4:2 Eb4:2 | D4:2 Bb3:2 C4:3 E4:1 | F4:2 C4:2 D4:2 F4:2 | Eb4:4 F#4:2 r:2 |',
          { vel: 0.59 },
        ),
        comp('left', "c':1 r:2 c':1 r:3 c:1 | r:3 c':1 c:2 r:2", KEYS),
        ...brushes(true),
      ],
    },
    steam: {
      bars: 8,
      chords: MINOR,
      parts: [
        mel('solo', STEAM, { vel: 0.83 }),
        mel(
          'walk',
          'G2:2 A2 Bb2 B2 | C3:2 Bb2 G2 Gb2 | F2:2 Ab2 C3 B2 | Bb2:2 Ab2 F2 D2 | Eb2:2 G2 C3 Bb2 | G2:2 F2 D2 B1 | C2:2 Eb2 G2 C3 | D3:2 Ab2 G2 B2 |',
          { vel: 0.8, gate: 0.87 },
        ),
        mel(
          'keys',
          room(1) +
            'r:5 G4:1 C5 Eb5 | ' +
            room(1) +
            'r:3 D5:1 C5:1 Bb4 Ab4 F4 | r:3 Bb4:1 G4:2 Eb4:2 | D4:3 G4:1 F4:2 r:2 | r:5 C5:1 G4 Eb4 | D4:2 F4:2 G4:2 B4:2 |',
          { vel: 0.66 },
        ),
        comp('left', "c:2 r:1 c':1 r:2 c:2 | r:1 c:2 r:1 c':2 r:2", { ...KEYS, lo: 'B2', hi: 'G3' }),
        ...brushes(),
      ],
    },
    break: {
      bars: 8,
      chords: NEW,
      parts: [
        mel('keys', IVORY, { vel: 0.88, gate: 0.99 }),
        comp('left', "c:3 r:1 r:2 c:2 | r:2 c':1 r:2 c':1 c':2", { ...KEYS, lo: 'C3', hi: 'Ab3', vel: 0.64 }),
        mel(
          'walk',
          'C3:2 G2 Eb2 D2 | C2:2 E2 G2 Gb2 | F2:2 C3 Ab2 A2 | Bb2:2 Ab2 G2 F2 | Eb2:2 F2 Gb2 G2 | G2:2 D2 C2 E2 | F2:2 Ab2 Bb2 D2 | Eb2:2 G2 Bb2 D2 |',
          { vel: 0.81, gate: 0.9 },
        ),
        mel('reed', room(4) + 'Eb4:4 Bb4:4 | G4:3 Bb4:1 C5:3 Bb4:1 | Ab4:3 G4:1 F4:2 D4:2 | Eb4:3 D4:1 r:4 |', { vel: 0.58 }),
        ...brushes(true),
      ],
    },
    portico: {
      bars: 8,
      chords: old('C7'),
      parts: [
        mel('reed', HEAD, { vel: 0.79 }),
        mel(
          'solo',
          'r:1 Eb5:1 G5:2 Ab5:1 G5 Eb5 D5 | Eb5:3 C5:1 r:2 Bb4:1 G4 | Ab4:2 C5:1 Eb5 _:1 C5 Ab4 G4 | F4:3 D5:1 r:3 Bb4:1 | Bb4:3 Eb5:1 G5:3 Ab5:1 | Bb5:2 G5:1 D5 E5:2 C5:1 G4 | C5:3 Bb4:1 Ab4:1 G4 F4 Ab4 | Bb4:4 G4:1 E4 C4 Bb3 |',
          { vel: 0.64 },
        ),
        mel('walk', walk('C3 E2'), { vel: 0.82, gate: 0.89 }),
        comp('left', "r:3 c':1 c:2 r:2 | r:1 c:2 r:2 c':1 r:2", KEYS),
        hits('vibes', [
          [12, 'Eb5', 0.66, 2],
          [13, 'G5', 0.6, 2],
          [14, 'C6', 0.6, 2],
          [30, 'D5', 0.66, 2],
          [31, 'F5', 0.61, 2],
          [32, 'G5', 0.66, 3],
        ]),
        ...brushes(true),
      ],
    },
    turn: {
      bars: 2,
      chords: 'Fm7:4 Bb9:4 Eb6:4 Bb7:4',
      parts: [
        bass('walk', 'b:2 5:2 b:2 3:2', { lo: 'C2', hi: 'Bb3', vel: 0.81, gate: 0.9 }),
        mel('keys', 'Ab4:1 G4 F4 Eb4 D4:1 F4 Ab4 C5 | Eb4+G4+Bb4:2 r:2 r:1 Bb3:1 D4 F4 |', { vel: 0.78 }),
        mel('reed', 'C5:3 Ab4:1 F4:3 D4:1 | Eb4:3 r:2 D4:1 F4 Ab4 |', { vel: 0.75 }),
        comp('chop', "c':2 c':2 c':2 c':2 | c:3 r:5", STRUM),
        drums('brush', '..s...st|s.....sx', HAND),
      ],
    },
  },
  form: ['clock', 'head', 'second', 'steam', 'break', 'portico', 'turn'],
  loopFrom: 1,
};
