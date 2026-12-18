/**
 * La padella rossa • Bucatini all’Amatriciana.
 * A hot pan starts a 6/8 dance. Listen for the dotted skipping figure
 * that migrates from the oboe to the bellows and then the trumpeter.
 * G minor opens out into B♭, with a G-major finish. 88 bars.
 */
import { arp, bass, comp, cresc, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const FIRE = `
 G4!:1 Bb4 D5 C5:2 A4:1 | F#4:1 G4 A4 D4':2 r:1 |
 G4:1 Bb4 D5 F5:2 D5:1 | Eb5:1 D5 C5 G4:2 r:1 |
 Bb4:1 A4 G4 D5:2 Bb4:1 | A4:1 G4 F#4 D4':2 D4':1 |
 Eb4:1 G4 Bb4 G4:2 Eb4:1 | F#4:2 G4:1 A4:2 D4:1 |
`;
const SMOKE = `
 G4!:1 Bb4 D5 C5:2 A4:1 | F#4:1 G4 A4 D4':2 r:1 |
 G4:1 A4 Bb4 D5:2 Bb4:1 | {D5}Eb5:2 G5:1 Eb5:2 C5:1 |
 D5:1 C5 Bb4 A4 G4 F#4 | G4:1 C5 Eb5 D5 C5 Bb4 |
 A4!:1 D5 C5 A4 G4 F#4 | G4!:3 r:2 D4:1 |
`;
const A = 'Gm:6 D7:6 Gm/Bb:6 Cm:6 Gm/D:6 D7:6 Eb:6 D7:6 ';
const B = 'Gm:6 D7:6 Gm/Bb:6 Cm:6 Gm:3 D7:3 Cm:6 D7:6 Gm:6 ';
const FLIP = `
 Bb4:2 F5:1 D5:2 Bb4:1 | C5:1 F5 Eb5 C5 A4 F4 | G4:2 Eb5:1 C5:2 G4:1 | F4:1 G4 A4 Bb4:2 D5:1 |
 F5:2 F5':1 G5:2 F5:1 | Eb5:1 D5 C5 A4 Bb4 C5 | D5:1 C5 Bb4 F4:2 G4:1 | A4:3 r:2 F4:1 |
`;
const LAND = `
 Bb4:2 F5:1 D5:2 Bb4:1 | C5:1 F5 Eb5 C5 A4 F4 | G4:1 Bb4 C5 Eb5:2 G5:1 | F5:3 D5:2 Bb4:1 |
 C5:1 Bb4 A4 G4 F#4 A4 | Bb4:2 A4:1 G4:2 F4:1 | Eb4:1 G4 C5 Bb4 A4 G4 | F#4:2 A4:1 D5:2 C5:1 |
`;
const C = 'Bb:6 F7/A:6 Cm7:6 Bb/D:6 Eb:6 F7:6 Bb:6 F7:6 ';
const D = 'Bb:6 F7/A:6 Cm7:6 Bb/D:6 D7:6 Gm:6 Cm:6 D7:6 ';
const JUMP = `
 B4!:2 D5':1 D5:1 B4 G4 | A4:2 C5':1 C5:1 A4 F#4 | G4:1 A4 B4 D5:2 B4:1 | C5:3 E5:2 D5:1 |
 B4:2 G4:1 A4:1 B4 C5 | D5:2 F#5:1 E5 D5 C5 | B4:1 D5 G5 D5 B4 A4 | G4!:3 r:3 |
`;
const E = 'G:6 D7:6 G/B:6 C:6 G:6 D7:6 G:3 D7:3 G:6 ';
const BREATH = `
 G3:2 D4:1 Bb3:2 G3:1 | A3:1 G3 F#3 D3:2 r:1 | G3:2 D4:1 Bb3:2 G3:1 | C4:2 Eb4:1 G4:2 Eb4:1 |
 D4:3 Bb3:2 G3:1 | A3:3 F#3:2 D3:1 | Eb3:1 G3 Bb3 Eb4 D4 C4 | A3:2 F#3:1 D3:2 r:1 |
`;
const room = (n: number) => 'r:6 | '.repeat(n);
const PATS = { X: { v: 0.81 }, x: { v: 0.54 }, s: { v: 0.34 } };
const RIM = { X: { v: 0.8, vr: [4, 5] }, x: { v: 0.64, vr: [0, 1] }, s: { v: 0.4, vr: [2, 3] } };
const BASS = { lo: 'F2', hi: 'C4', gate: 0.77, vel: 0.86 };
const STRUM = { lo: 'D3', hi: 'F4', n: 3, vel: 0.68, strum: 0.009 };
const snap = (at: number) =>
  hits('pan', [
    [at, 60, 0.56],
    [at + 2, 60, 0.4],
  ]);
function drive(hot = false): Part[] {
  return [
    bass('bass', 'b:2 r:1 5:2 r:1 | b:2 r:1 5:2 a:1', BASS),
    comp('guitar', "r:1 c':1 c' r c:2 | C':1 r:1 c' r c' c'", STRUM),
    drums('tamb', hot ? 'X.sx.s | Xsxxsx' : 'X..x.s | X.sxs.', RIM, { vel: hot ? 0.94 : 0.78 }),
    drums('snare', 'x..s.. | ..sX.s', PATS, { vel: hot ? 0.84 : 0.56 }),
  ];
}

export const amatriciana: SongDef = {
  id: 'amatriciana',
  bpm: 122,
  stepsPerBeat: 3,
  barSteps: 6,
  scale: 'G minor',
  gainDb: -0.15,
  humanize: 0.0058,
  reverb: { rt60: 1.16, size: 0.82, damp: 0.46, predelay: 0.019, er: 0.31, hp: 275, lp: 8100, wet: 1.2 },
  channels: {
    oboe: { inst: 'oboe', gain: -2.75, pan: 0.06, send: 0.19 },
    bassoon: { inst: 'bassoon', gain: -3.2, pan: -0.13, send: 0.19 },
    accordion: { inst: 'accordionDry', gain: -5.15, pan: -0.08, send: 0.21 },
    trumpet: { inst: 'trumpet', gain: -4.3, pan: 0.17, send: 0.24 },
    strings: { inst: 'strings', gain: -11.35, pan: 0.04, send: 0.24, hum: 0 },
    fiddles: { inst: 'strStab', gain: -8.7, pan: 0.23, send: 0.15 },
    bass: { inst: 'uprightBass', gain: -4.25, pan: 0, send: 0.07, hum: 0.49 },
    guitar: { inst: 'guitar', gain: -9.5, pan: -0.28, send: 0.14, hum: 0.66 },
    snare: { inst: 'snare', gain: -6.6, pan: -0.22, send: 0.17, hum: 0.39 },
    tamb: { inst: 'tamb', gain: -1.8, pan: 0.3, send: 0.12, hum: 0.47 },
    pan: { inst: 'panClang', gain: -5.4, pan: -0.18, send: 0.15 },
  },
  sections: {
    spark: {
      bars: 4,
      chords: 'Gm:6 Eb:6 D7:6 D7:6',
      parts: [
        snap(0),
        snap(6),
        mel('bassoon', 'G3:1 Bb3 D4 G3:2 r:1 | G3:1 Bb3 Eb4 G3:2 r:1 | F#3:1 A3 C4 D4:2 C4:1 | A3:2 F#3:1 D3:2 r:1 |', { vel: 0.86 }),
        comp('guitar', "C':2 r:1 c':2 r:1", STRUM),
        cresc(drums('snare', 'X..x.s | X..x.s | X.sx.s | xsxsxx', PATS), 0.53, 1.13),
      ],
    },
    red: {
      bars: 16,
      chords: A + B,
      parts: [
        mel('oboe', FIRE + SMOKE, { vel: 0.85 }),
        mel('bassoon', spaceForRiff(), { vel: 0.72 }),
        comp('fiddles', "r:3 c':2 r:1 | C':2 r:4", { ...STRUM, from: 8, vel: 0.59 }),
        ...drive(),
      ],
    },
    lift: {
      bars: 16,
      chords: C + D,
      parts: [
        mel('accordion', FLIP + LAND, { vel: 0.84 }),
        mel(
          'oboe',
          room(8) + 'D5:3 F5:2 D5:1 | Eb5:3 C5:3 | Eb5:2 D5:1 C5:3 | D5:4 r:2 | A4:3 F#4:3 | G4:3 D4:3 | G4:2 C5:1 Eb5:2 C5:1 | D5:4 r:2 |',
          { vel: 0.58 },
        ),
        bass('bass', 'b:3 5:2 r:1 | b:3 5:2 a:1', BASS),
        arp('guitar', '0:1 1 2 3 2 1 | 0 2 1 3 1 2', { ...STRUM, gate: 1.5, vel: 0.74 }),
        pad('strings', { lo: 'D3', hi: 'D5', n: 3, vel: 0.5 }),
        drums('tamb', 'X..x.. | X.sxxs', RIM, { vel: 0.89 }),
        snap(6 * 15 + 3),
      ],
    },
    gold: {
      bars: 16,
      chords: E + E,
      parts: [
        mel('trumpet', JUMP, { vel: 0.87 }),
        mel('accordion', room(8) + JUMP, { vel: 0.82 }),
        mel('bassoon', 'G3:3 B3:3 | F#3:3 A3:3 | B3:2 D4:1 G3:3 | E3:3 G3:3 | B3:3 G3:3 | A3:3 F#3:3 | G3:2 B3:1 A3:2 F#3:1 | G3:3 r:3 |', {
          vel: 0.73,
        }),
        mel(
          'oboe',
          room(8) +
            'G4:2 B4:1 B4:1 G4 D4 | F#4:2 A4:1 A4:1 F#4 D4 | D4:1 F#4 G4 B4:2 G4:1 | G4:3 C5:2 B4:1 | G4:2 E4:1 F#4 G4 A4 | B4:2 D5:1 C5 B4 A4 | G4:1 B4 D5 B4 G4 F#4 | G4:3 r:3 |',
          { vel: 0.7 },
        ),
        comp('fiddles', "C':2 r:1 r:3 | r:3 C':2 r:1", { ...STRUM, lo: 'F3', hi: 'E5', vel: 0.65 }),
        ...drive(true),
      ],
    },
    scatter: {
      bars: 8,
      chords: A,
      parts: [
        mel('bassoon', BREATH, { vel: 0.89 }),
        comp('guitar', "r:1 c':2 r:1 c':2", { ...STRUM, vel: 0.61 }),
        mel('trumpet', room(4) + "r:3 D5':1 Bb4' G4' | r:3 F#4':1 A4' D5' | r:3 G4':1 Bb4' Eb5' | D5:4 r:2 |", { vel: 0.63 }),
        snap(0),
        snap(12),
        snap(36),
        cresc(drums('snare', 'X..xs. | XsxsXs', PATS, { from: 4 }), 0.35, 0.99),
      ],
    },
    toss: {
      bars: 16,
      chords: A + B,
      parts: [
        mel('accordion', FIRE, { vel: 0.86 }),
        mel('oboe', room(8) + SMOKE, { vel: 0.86 }),
        mel('bassoon', BREATH, { vel: 0.7 }),
        mel(
          'trumpet',
          room(8) + 'G4:3 D4:3 | r:3 F#4:2 r:1 | Bb4:3 D5:3 | C5:3 G4:3 | Bb4:3 F#4:3 | G4:3 Eb4:3 | F#4:1 G4 A4 D5:2 C5:1 | Bb4:3 r:3 |',
          { vel: 0.71 },
        ),
        comp('fiddles', "c':2 r:1 c':2 r:1 | C':1 r:2 c':1 r:2", { ...STRUM, vel: 0.62 }),
        ...drive(true),
      ],
    },
    serve: {
      bars: 12,
      chords: E + 'G:6 Eb:6 D7:6 D7:6',
      parts: [
        mel('trumpet', JUMP, { vel: 0.85 }),
        mel('accordion', JUMP + 'B4:1 D5 G5 B4:2 r:1 | Bb4:1 Eb5 G5 Bb4:2 r:1 | A4:1 D5 F#5 D5 C5 A4 | F#4:2 A4:1 D5:1 r:1 D4:1 |', {
          vel: 0.7,
        }),
        pad('strings', { lo: 'D3', hi: 'F4', n: 3, vel: 0.49, to: 8 }),
        snap(48),
        snap(54),
        ...drive(true),
      ],
    },
  },
  form: ['spark', 'red', 'lift', 'gold', 'scatter', 'toss', 'serve'],
  loopFrom: 1,
};

function spaceForRiff() {
  return (
    room(4) +
    'G3:2 D4:1 Bb3:2 G3:1 | A3:3 F#3:2 D3:1 | G3:3 Bb3:3 | D4:2 C4:1 A3:3 |' +
    room(4) +
    'Bb3:3 A3:3 | G3:2 Eb3:1 G3:2 C4:1 | F#3:2 A3:1 D4:2 F#3:1 | G3:4 r:2 |'
  );
}
