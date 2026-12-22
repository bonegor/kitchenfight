/**
 * A tavola! — the closing toast.
 *
 * A new song for six cooks and a cat. The call from "L’ultimo caffè"
 * shifts the pulse from 6/8 to 3/4 without changing the eighth note.
 * The steel strings pick up the first meal's "Sugo in fuga" and the full
 * family comes in for the last verse. A pair of glasses clink after the
 * last chord. This scene has an ending, so the music does too.
 */
import { arp, bass, comp, cresc, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const pause = (n: number) => 'r:12 | '.repeat(n);
const INVITE = `
 F4!:6 A4:3 G4:1 F4:2 | E4:4 G4:2 C5:4 Bb4:2 |
 A4!:3 G4:1 F4:2 D4:4 F4:2 | {F4}A4:6 C5:4 A4:2 |
 Bb4:6 D5:3 C5:1 Bb4:2 | A4:4 F4:2 C4:4 D4:2 |
 E4:2 F4:2 G4:2 A4!:3 G4:1 F4:2 | G4:8 r:2 C4:2 |
`;
const INVITE_CH = 'F:12 | C7/E:12 | Dm:12 | F7/C:12 | Bb:12 | F/A:12 | Gm7:6 C7:6 | C7:12 | ';
const DINNER = `
 F4!:6 A4:3 G4:1 F4:2 | E4:4 A4:2 {B4}C#5:6 |
 D5:4 E5:2 F5:3 E5:1 D5:2 | C5:6 A4:4 F4:2 |
 Bb4:4 C5:2 D5:2 C5:2 Bb4:2 | A4:4 F4:2 A4:4 C5:2 |
 {E5}D5:3 C5:1 Bb4:2 A4:2 G4:2 E4:2 | F4:8 r:4 |
`;
const DINNER_CH = 'F:12 | A7:12 | Dm:12 | F7/C:12 | Bb:12 | F/A:12 | Gm7:6 C7:6 | F:12 |';
const BREAD = `
 A3:4 C4:2 F4:6 | G3:4 C4:2 E4:6 |
 F3:4 A3:2 D4:4 A3:2 | C4:4 Eb4:2 F4:6 |
 D4:4 Bb3:2 F3:4 G3:2 | C4:8 A3:2 F3:2 |
 Bb3:4 D4:2 C4:4 Bb3:2 | E4:6 D4:4 C4:2 |
`;
const ECHO = `
 r:6 C6:2 D6:2 C6:2 | r:6 Bb5:2 A5:2 G5:2 |
 r:8 A5:2 D6:2 | C6:4 Bb5:2 A5:4 r:2 |
 F5:4 D5:2 G5:6 | F5:3 E5:1 D5:2 C5:6 |
 r:6 G5:2 E5:2 Bb4:2 | C5:6 r:6 |
`;
const COFFEE = `
 D4!:4 A4:3 Bb4:1 A4:2 G4:2 | F4:6 D4:2 F4:2 A4:2 |
 Bb4:6 A4:2 G4:2 D4:2 | E4:4 {D4}C#4:4 r:2 A3:2 |
 D4:4 F4:3 E4:1 D4:2 E4:2 | F4:4 A4:4 C5!:4 |
 B4:4 A4:2 G#4:2 F4:4 | E4:6 r:2 B3:2 E4:2 |
`;
const SUGO = `
 A4!:3 C5:1 E5:2 D5:2 C5:2 B4:2 | C5:4 A4:2 E4':2 r:2 E4:2 |
 F4:3 A4:1 D5:2 C5:2 B4:2 A4:2 | {A4}G#4:4 B4:2 E5:4 D5:2 |
 C5:2 B4:2 A4:2 E5:3 C5:1 A4:2 | F5:3 E5:1 D5:2 C5:4 A4:2 |
 B4:2 D5:2 C5:2 B4:2 A4:2 G4:2 | C5!:6 r:2 G4:2 B4:2 |
`;
const BAY = `
 C5:6 G4:4 E4:2 | A4:4 G4:2 E4:6 |
 A4:6 Bb4:3 A4:1 G4:2 | {G4}E4:4 D4:2 C4:6 |
 F4:6 A4:3 G4:1 F4:2 | E4:4 G4:2 Bb4:4 A4:2 |
 G4:2 Bb4:2 D5:2 F5:3 E5:1 D5:2 | E5!:6 C5:4 C5':2 |
`;
const LIGHTS = `
 F5!:6 A5:3 G5:1 F5:2 | E5:4 A4:2 C#5:6 |
 D5:4 E5:2 F5:3 E5:1 D5:2 | C5:6 A4:4 F4:2 |
 Bb4:3 C5:1 D5:2 F5:4 D5:2 | A4:4 C5:2 F5:4 G5:2 |
 A5:3 G5:1 F5:2 E5:2 D5:2 C5:2 | F5!:6 r:2 C5:2 A4:2 |
`;
const up = 'r:4 c:2 r:2 c:2 c?:2 | r:4 c:2 r:4 c:2';
const bassRange = { lo: 'E2', hi: 'B3', gate: 0.87, vel: 0.8 };
const strings = { lo: 'G3', hi: 'A4', n: 3, vel: 0.53 };
const nylon = { lo: 'E3', hi: 'G4', n: 3, strum: 0.014, gate: 0.8, vel: 0.66 };
const salt = { X: { v: 0.83, vr: [0, 1] }, x: { v: 0.6, vr: [0, 1] }, s: { v: 0.5, vr: [2, 3] } };
function sway(full: boolean): Part[] {
  return [
    bass('bass', '1:6 5-:4 3:2 | 1:6 5:4 a:2 | 1:6 5-:4 3:2 | 1:6 r:4 a:2', bassRange),
    comp('nylon', up, nylon),
    arp('harp', '0:4 1:2 2:4 3:2 | 2:4 1:2 0:6', { lo: 'C3', hi: 'D5', vel: 0.63 }),
    comp('pizz', "r:4 c':2 r:4 c':2 | r:6 c':2 r:4", { lo: 'C4', hi: 'F5', n: 2, vel: 0.63, from: full ? 0 : 4, to: 15 }),
    drums('tamb', 'X...x.s.x.s. | x.s.x.X.....', salt, { vel: full ? 0.97 : 0.75, from: full ? 0 : 8, to: 15 }),
    pad('strings', { ...strings, from: full ? 0 : 8, to: 15 }),
    hits('cup', [
      [0, 60, 0.61],
      [96, 60, 0.7],
      [168, 60, 0.57],
    ]),
  ];
}

export const tavola: SongDef = {
  id: 'tavola',
  bpm: 92,
  stepsPerBeat: 6,
  barSteps: 12,
  scale: 'F major',
  humanize: 0.005,
  gainDb: -1.4,
  tail: 3.85,
  reverb: { rt60: 1.55, size: 0.97, damp: 0.48, predelay: 0.023, er: 0.32, hp: 195, lp: 8100, wet: 1.36 },
  channels: {
    clar: { inst: 'clarinet', gain: -3.24, pan: 0.1, send: 0.23 },
    acc: { inst: 'accordionDry', gain: -4.4, pan: -0.1, send: 0.2 },
    violin: { inst: 'violin', gain: -5.32, pan: -0.16, send: 0.24 },
    brass: { inst: 'horn', gain: -4.6, pan: 0.05, send: 0.24 },
    flute: { inst: 'flute', gain: -6.6, pan: 0.29, send: 0.27 },
    cello: { inst: 'cello', gain: -6.68, pan: 0.15, send: 0.22 },
    mand: { inst: 'mandolin', gain: -4.06, pan: -0.17, send: 0.24, tremSwell: 0.46 },
    strings: { inst: 'strings', gain: -10.28, pan: -0.08, send: 0.26 },
    bass: { inst: 'uprightBass', gain: -2.62, pan: 0, send: 0.085, hum: 0.41 },
    pizz: { inst: 'pizz', gain: -7.9, pan: 0.35, send: 0.17, hum: 0.61 },
    nylon: { inst: 'guitar', gain: -6.46, pan: -0.29, send: 0.13, hum: 0.74 },
    harp: { inst: 'harp', gain: -7.62, pan: 0.18, send: 0.3 },
    star: { inst: 'celesta', gain: -7.52, pan: -0.32, send: 0.29 },
    cup: { inst: 'triangle', gain: -9.75, pan: 0.37, send: 0.24, hum: 0.37 },
    drum: { inst: 'timpani', gain: -8.5, pan: -0.25, send: 0.24, hum: 0.31 },
    tamb: { inst: 'tamb', gain: -4.82, pan: -0.37, send: 0.12, hum: 0.4 },
  },
  sections: {
    toast: {
      bars: 4,
      chords: 'F:12 | C7/E:12 | Bb/D:6 Gm7:6 | C7:12 |',
      parts: [
        mel('brass', 'F4!:6 C4:3 F4:1 A4:2 | G4:6 E4:4 G4:2 | Bb4:4 A4:2 G4:4 F4:2 | E4:6 r:6 |', { vel: 0.92 }),
        mel('violin', 'A4:6 F4:3 A4:1 C5:2 | C5:6 Bb4:4 E5:2 | D5:4 C5:2 Bb4:4 A4:2 | G4:6 r:6 |', { vel: 0.82 }),
        mel('clar', pause(3) + 'r:6 C4:2 D4:2 E4:2 |', { vel: 0.88 }),
        mel('harp', 'F3:2 A3:2 C4:2 F4:2 A4:2 C5:2 | E5:2 C5:2 G4:2 E4:2 C4:2 G3:2 | Bb3:2 D4:2 F4:2 G4:2 D4:2 Bb3:2 | C4:6 r:6 |', {
          vel: 0.79,
        }),
        mel('drum', 'F2:6 C3:4 F2:2 | C3:10 r:2 | Bb2:6 G2:6 | C3:8 r:4 |', { vel: 0.89 }),
        mel('bass', 'F2:12 | E2:12 | D3:6 G2:6 | C3:6 r:6 |', { vel: 0.87 }),
        pad('strings', { ...strings, to: 3, vel: 0.63 }),
        hits('cup', [
          [0, 60, 0.75],
          [24, 60, 0.65],
        ]),
      ],
    },
    invite: {
      bars: 16,
      chords: INVITE_CH + DINNER_CH,
      parts: [
        ...sway(false),
        mel('clar', INVITE, { vel: 0.91 }),
        mel('cello', BREAD, { vel: 0.71 }),
        mel('acc', DINNER, { vel: 0.89, at: 96 }),
        mel('flute', ECHO, { vel: 0.7, at: 96 }),
        mel('mand', pause(3) + 'C5:4 A4:2 C5:4 A4:2 | Bb4:6 r:6 | A4:3 G4:1 F4:2 r:6 | Bb4:4 D5:2 C5:6 | E5:6 G5:4 C5:2 |', {
          vel: 0.61,
          tremMin: 6,
        }),
        mel('star', 'r:6 A5:3 G5:1 F5:2 | r:6 C6:4 Bb5:2 | r:6 D5:4 F5:2 | A5:6 r:6 |', { vel: 0.6 }),
        mel('clar', pause(14) + 'Bb3:6 E4:6 | A4:4 G4:2 F4:4 E4:2 |', { vel: 0.72 }),
      ],
    },
    dessert: {
      bars: 8,
      chords: 'Dm:12 | Bb:12 | Gm:12 | A7:12 | Dm:12 | F/A:12 | Bm7b5:6 E7:6 | E7:12 |',
      parts: [
        mel('cello', COFFEE, { vel: 0.89 }),
        mel('star', COFFEE, { vel: 0.72, oct: 1, plain: true, minDur: 3 }),
        arp('harp', '0:4 1:2 2:2 3:2 2:2', { lo: 'D3', hi: 'F4', vel: 0.73 }),
        comp('pizz', "r:4 c':4 c?':4 | r:4 c':4 r:4", { lo: 'C3', hi: 'D4', vel: 0.68, n: 3 }),
        bass('bass', '1:8 r:4', { ...bassRange, vel: 0.74 }),
        mel('clar', pause(4) + 'F4:6 A4:2 D5:4 | C5:4 r:4 A4:2 C5:2 | D5:4 B4:4 G#4:4 | B4:4 G#4:2 E4:2 G#4:2 B4:2 |', { vel: 0.73 }),
        hits('cup', [
          [12, 60, 0.61],
          [16, 60, 0.54],
          [60, 60, 0.67],
          [64, 60, 0.58],
        ]),
      ],
    },
    firstPlate: {
      bars: 8,
      chords: 'Am:12 | Am/C:12 | Dm:12 | E7:12 | Am:12 | F:12 | G7:12 | C:6 G7:6 |',
      parts: [
        mel('mand', SUGO, { vel: 0.92, tremMin: 4 }),
        mel('clar', SUGO.split('|').slice(4).join('|'), { vel: 0.8, at: 48 }),
        mel(
          'acc',
          'C4:4 E4:2 B3:6 | A3:4 C4:2 E4:6 | D4:8 F4:4 | E4:6 B3:4 G#3:2 | A3:6 C4:4 E4:2 | F4:6 A4:6 | B3:4 F4:2 D4:4 B3:2 | E4:6 r:6 |',
          { vel: 0.68 },
        ),
        bass('bass', '1:4 r:2 5-:6 | 1:4 3:2 5:4 a:2', bassRange),
        comp('nylon', up, { ...nylon, vel: 0.72 }),
        drums('tamb', 'X.s.x.X.s.x. | X...s.x...s.', salt, { vel: 0.91, to: 7 }),
        hits('cup', [
          [0, 60, 0.65],
          [48, 60, 0.6],
        ]),
      ],
    },
    bay: {
      bars: 8,
      chords: 'C:12 | Am:12 | Dm:6 Gm:6 | C7:12 | Bb:12 | C7:12 | Gm7:12 | C7:12 |',
      parts: [
        mel('violin', BAY, { vel: 0.91 }),
        mel(
          'cello',
          'E3:6 G3:6 | C4:4 B3:2 A3:4 G3:2 | F3:6 Bb3:6 | G3:6 E3:6 | D3:6 F3:6 | G3:6 C4:4 A3:2 | Bb3:4 A3:2 G3:4 Bb3:2 | C4:6 r:6 |',
          { vel: 0.75 },
        ),
        cresc(mel('brass', pause(4) + 'Bb3:6 F4:6 | C4:6 E4:6 | G4:4 F4:2 D4:4 F4:2 | G4:6 r:2 C4:2 E4:2 |', { vel: 0.81 }), 0.44, 1),
        arp('harp', '0:2 1:2 2:2 3:2 2:2 1:2', { lo: 'G3', hi: 'G5', vel: 0.78 }),
        bass('bass', '1:8 r:4', { ...bassRange, from: 3 }),
        cresc(pad('strings', { ...strings, vel: 0.65 }), 0.55, 1),
        mel('drum', pause(6) + 'G2:6 D3:4 G2:2 | C3!:8 r:4 |', { vel: 0.77 }),
        mel('flute', pause(7) + 'r:6 C5:2 D5:2 E5:2 |', { vel: 0.84 }),
      ],
    },
    family: {
      bars: 16,
      chords: INVITE_CH + DINNER_CH,
      parts: [
        ...sway(true),
        mel('acc', INVITE, { vel: 0.87 }),
        mel('violin', INVITE, { vel: 0.76, oct: 1, plain: true }),
        mel('brass', BREAD, { vel: 0.74 }),
        mel('clar', DINNER, { vel: 0.86, at: 96 }),
        mel('flute', LIGHTS, { vel: 0.82, at: 96 }),
        mel('mand', LIGHTS, { vel: 0.74, at: 96, tremMin: 6 }),
        mel(
          'cello',
          pause(8) +
            'F3:6 C4:6 | A3:4 E3:2 G3:6 | F3:4 A3:2 D4:6 | C4:6 Eb4:6 | D4:4 Bb3:2 F3:6 | C4:4 F4:2 A3:4 C4:2 | D4:4 A3:2 Bb3:4 E3:2 | F3:8 r:4 |',
          { vel: 0.79 },
        ),
        mel(
          'drum',
          'F2!:6 r:6 | ' + pause(7) + 'F2:6 C3:6 | A2:12 | D3:6 r:6 | F2:6 C3:6 | Bb2:6 F2:6 | F2:6 C3:6 | G2:6 C3:4 C3:2 | F2!:6 r:6 |',
          { vel: 0.77 },
        ),
        hits('cup', [
          [48, 60, 0.53],
          [144, 60, 0.71],
          [180, 60, 0.62],
        ]),
      ],
    },
    afterglow: {
      bars: 8,
      chords: 'Bb:12 | Bbm:12 | F/A:12 | Gm:6 C7:6 | F:12 | C7:12 | F:12 | F:12 |',
      parts: [
        mel(
          'clar',
          'Bb4:4 D5:2 F5:6 | F5:4 Db5:2 Bb4:4 G4:2 | A4:6 G4:3 F4:1 E4:2 | D4:4 G4:2 E4:6 | F4:6 A4:3 G4:1 F4:2 | E4:4 G4:2 C5:6 | A4:10 r:2 | r:12 |',
          { vel: 0.87 },
        ),
        mel('violin', 'F5:6 D5:6 | Db5:6 Bb4:6 | C5:4 F5:2 E5:4 C5:2 | Bb4:6 C5:6 | A4:12 | G4:10 r:2 | F4:12 | r:12 |', { vel: 0.69 }),
        mel('brass', pause(4) + 'F3:8 r:4 | C4:10 r:2 | F3:12 | r:12 |', { vel: 0.76 }),
        mel('cello', 'D4:4 Bb3:2 F3:6 | Db4:4 Bb3:2 F3:6 | C4:6 A3:6 | Bb3:4 A3:2 G3:4 E3:2 | F3:12 | Bb3:6 E3:6 | F3:12 | r:12 |', {
          vel: 0.77,
        }),
        bass('bass', '1:8 r:4', { ...bassRange, to: 7 }),
        comp('nylon', 'C:6 r:6 | c:6 r:6', { ...nylon, to: 7, strum: 0.024 }),
        arp('harp', '0:4 1:2 2:4 3:2', { lo: 'C3', hi: 'F5', vel: 0.72, to: 6 }),
        mel('harp', pause(6) + 'F3:1 A3:1 C4:1 F4:1 A4:1 C5:1 F5:6 | r:12 |', { vel: 0.78 }),
        mel('star', pause(6) + 'r:6 F5:6 | A5:2 C6:2 F6:4 r:4 |', { vel: 0.66 }),
        hits('cup', [
          [87, 60, 0.58],
          [91, 60, 0.48],
        ]),
      ].map((p) => cresc(p, 1.06, 0.76)),
    },
  },
  form: ['toast', 'invite', 'dessert', 'firstPlate', 'bay', 'family', 'afterglow'],
  loopFrom: null,
};
