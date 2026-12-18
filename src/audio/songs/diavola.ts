/**
 * Rosso vivo • Pizza Diavola. A rather theatrical tango in F minor.
 * The bass drags the dotted figure forward. The bandoneon part is voiced
 * on the dry accordion, with a much smoother violin on the other side.
 * 80 bars, 2/4, one step = a sixteenth note.
 */
import { arp, bass, comp, cresc, drums, hits, mel, pad, type Part, type SongDef } from '../sequencer';

const FIRE = `
 C5!:3 F4:1 Ab4:2 C5 | Db5:1 C5 B4 C5 Eb5:2 C5 |
 F5!:3 Eb5:1 Db5:2 C5 | Bb4:4 r:2 F4:1 G4 |
 Ab4:2 C5:3 F5:1 Eb5 Db5 | C5:3 Ab4:1 F4:2 Ab4 |
 G4:2 Bb4:2 Db5:3 C5:1 | E4:4 r:2 C4:1 E4 |
`;
const PEPPERS = `
 C5!:3 F4:1 Ab4:2 C5 | Db5:1 C5 B4 C5 Eb5:2 C5 |
 F5:3 G5:1 Ab5:2 F5 | E5:2 Db5:1 C5 Bb4:2 G4 |
 Ab4:2 Bb4:1 C5 Db5:2 F5 | C5:3 Bb4:1 Ab4:2 F4 |
 G4:1 Ab4 G4 F4 E4:2 G4 | F4!:4 r:2 F4:1 G4 |
`;
const A = 'Fm:8 Fm/Eb:8 Db:8 Bbm:8 Fm/C:8 Fm:8 Gm7b5:8 C7b9:8 ';
const B = 'Fm:8 Fm/Eb:8 Db:8 C7b9:8 Bbm:8 Fm/C:8 C7:8 Fm:8 ';
const KNIFE = `
 Ab4:1 G4 Ab4 Bb4 C5:2 Ab4 | Bb4:1 A4 Bb4 C5 Db5:2 Bb4 |
 G4:1 F#4 G4 Ab4 Bb4:2 G4 | Ab4:4 C5:2 r:2 |
 F4:1 E4 F4 G4 Ab4:2 F4 | G4:1 F#4 G4 Ab4 Bb4:2 G4 |
 Ab4:1 C5 F5 Eb5 Db5 C5 Bb4 Ab4 | G4:3 E4:1 C4:2 r:2 |
`;
const FLASH = 'Ab:8 Bbm:8 Eb7:8 Ab:8 Fm:8 C7:8 Fm:4 Bbm:4 C7:8 ';
const EMBER = `
 F5:6 Eb5:1 Db5 | C5:3 Eb5:1 Ab4:4 | Bb4:2 Db5:4 C5:2 | G4:6 Ab4:2 |
 Db5:3 C5:1 Bb4:2 F4 | G4:2 Ab4:3 Bb4:1 C5 Db5 | C5:4 Bb4:2 G4 | Ab4:4 r:2 C5:2 |
`;
const GLOW = `
 F5:6 Eb5:1 Db5 | C5:3 Eb5:1 Ab4:4 | Bb4:2 Db5:4 F5:2 | Eb5:6 C5:2 |
 Ab5:3 G5:1 F5:2 Eb5 | Db5:2 Bb4:3 Ab4:1 G4 F4 | G4:2 C5:2 Bb4 G4 | E4:4 r:3 E4:1 |
`;
const MOON = 'Db:8 Ab/C:8 Bbm7:8 Eb7:8 Db:8 Ab/C:8 Eb7:8 Ab:8 ';
const SECOND = 'Db:8 Ab/C:8 Bbm7:8 Ab/Eb:8 Fm:8 Bbm:8 C7:8 C7:8 ';
const ASH = `
 F3:3 C4:1 Ab3:2 F3 | E3:3 C4:1 G3:2 E3 | Eb3:3 C4:1 G3:2 Eb3 | D3:2 F3 Ab3 C4 |
 Db4:3 C4:1 Bb3:2 Ab3 | C4:3 Bb3:1 Ab3:2 F3 | G3:2 E3 C3 E3 | G3:4 r:4 |
`;
const LOW = 'Fm:8 C/E:8 Fm7/Eb:8 Fm6/D:8 Bbm/Db:8 Fm/C:8 C7:8 C7:8 ';
const BEHIND = `
 F3:2 Ab3:2 C4:2 Ab3 | Eb3:2 Ab3 C4 Ab3 |
 Db3:2 F3 Ab3 F3 | F3:2 Bb3 Db4 Bb3 |
 C3:2 F3 Ab3 F3 | F3:2 C4 Ab3 F3 |
 G3:2 Bb3 Db4 Bb3 | C3:2 G3 E3 C3 |
`;
const room = (n: number) => 'r:8 | '.repeat(n);
const PIANO = { lo: 'C3', hi: 'F4', n: 3, vel: 0.73, strum: 0.004 };
const BASS = { lo: 'E2', hi: 'B3', gate: 0.78, vel: 0.87 };
const RHYTHM = { X: { v: 0.84 }, x: { v: 0.62 }, s: { v: 0.4 } };
const crack = (at: number) => hits('snap', [[at, 60, 0.64]]);
function tango(big = false): Part[] {
  return [
    bass('bass', "b!:3 5':1 b:2 5':2 | b!:3 5':1 8:2 a:2", BASS),
    comp('piano', "C':2 r:1 c':1 r:2 c':2 | c':2 r:1 c':1 c':2 c':2", PIANO),
    comp('cuts', big ? "c':2 r:2 c':2 r:2 | C':2 r:4 c':2" : "r:4 c':2 r:2 | r:4 r:2 c':2", {
      ...PIANO,
      lo: 'Ab3',
      hi: 'Bb4',
      vel: big ? 0.72 : 0.61,
    }),
    drums('kick', 'X...x... | X..s..x.', RHYTHM, { vel: big ? 0.88 : 0.72 }),
    drums('cast', '...xx..s | ...x..xx', RHYTHM, { vel: big ? 1 : 0.8 }),
  ];
}

export const diavola: SongDef = {
  id: 'diavola',
  bpm: 118,
  stepsPerBeat: 4,
  barSteps: 8,
  scale: 'F minor',
  gainDb: -0.15,
  humanize: 0.004,
  reverb: { rt60: 1.24, size: 0.89, damp: 0.41, predelay: 0.014, er: 0.32, hp: 245, lp: 8100, wet: 1.19 },
  channels: {
    acc: { inst: 'accordionDry', gain: -4.85, pan: -0.07, send: 0.2 },
    solo: { inst: 'violin', gain: -6.8, pan: 0.1, send: 0.27 },
    heat: { inst: 'trumpet', gain: -5.5, pan: 0.2, send: 0.22 },
    cuts: { inst: 'strStab', gain: -9.1, pan: -0.23, send: 0.19 },
    cello: { inst: 'cello', gain: -6.9, pan: -0.15, send: 0.22 },
    strings: { inst: 'strings', gain: -12, pan: -0.16, send: 0.28, hum: 0 },
    piano: { inst: 'piano', gain: -6.65, pan: 0.24, send: 0.18, hum: 0.59 },
    bass: { inst: 'uprightBass', gain: -5.4, pan: 0, send: 0.07, hum: 0.47 },
    kick: { inst: 'kick', gain: -9.2, pan: 0, send: 0.08 },
    cast: { inst: 'castanets', gain: -7.25, pan: 0.31, send: 0.13 },
    snap: { inst: 'slapstick', gain: -4.3, pan: 0.12, send: 0.16 },
    roll: { inst: 'cymbal', gain: -7.55, pan: 0.32, send: 0.25 },
  },
  sections: {
    strike: {
      bars: 4,
      chords: 'Fm:8 Fm:8 Db:8 C7:8',
      parts: [
        mel('piano', 'F2+C3+F3:3 C3:1 Ab3:2 F3 | F2+C3+F3:3 C3:1 Ab3:2 F3 | Db2+Ab2+Db3:3 Ab2:1 F3:2 Db3 | C2+G2+C3:3 G2:1 C3:2 r:2 |', {
          vel: 0.86,
        }),
        mel('acc', 'r:8 | C5:3 F4:1 Ab4:2 C5 | Db5:3 F4:1 Ab4:2 Db5 | E5:2 Db5:1 C5 Bb4:2 r:2 |', { vel: 0.84 }),
        drums('cast', '...x..x. | X..s..xx', RHYTHM),
        crack(28),
      ],
    },
    flame: {
      bars: 16,
      chords: A + B,
      parts: [
        mel('acc', FIRE + PEPPERS, { vel: 0.86 }),
        mel('cello', BEHIND, { vel: 0.64, gate: 0.66 }),
        mel(
          'solo',
          room(8) +
            'Ab4:4 C5:2 r:2 | G4:4 Ab4:2 r:2 | F5:4 Db5:2 Ab4 | G4:4 r:4 | Db5:4 F5:2 Db5 | Ab4:4 C5:2 Ab4 | E4:2 F4 E4 C4 | F4:4 r:4 |',
          { vel: 0.65 },
        ),
        ...tango(),
      ],
    },
    flash: {
      bars: 8,
      chords: FLASH,
      parts: [
        mel('heat', KNIFE, { vel: 0.82 }),
        mel('acc', room(4) + KNIFE.split('|').slice(4).join('|'), { vel: 0.62 }),
        ...tango(true),
        crack(28),
        crack(60),
      ],
    },
    embers: {
      bars: 16,
      chords: MOON + SECOND,
      parts: [
        mel('solo', EMBER + GLOW, { vel: 0.86 }),
        mel(
          'cello',
          room(8) +
            'Db3:4 F3:4 | Ab3:4 C4:4 | F3:4 Db4:4 | C4:3 Bb3:1 Ab3:4 | C4:4 Ab3:4 | Bb3:2 F3 Db3 F3 | G3:2 E3 G3 C4 | Bb3:2 G3 E3 C3 |',
          { vel: 0.63 },
        ),
        arp('piano', '0:2 1:1 2 3:2 1 | 0:2 1:1 3 2:2 1', { lo: 'C3', hi: 'E4', vel: 0.68, gate: 1.5 }),
        pad('strings', { lo: 'Ab3', hi: 'C5', n: 3, vel: 0.45 }),
        bass('bass', 'b:3 5:1 b:2 5:2 | b:3 5:1 8:2 a:2', { ...BASS, vel: 0.7 }),
        comp('acc', "r:4 c':2 c':2 | r:3 c':1 c:2 r:2", { ...PIANO, vel: 0.42, from: 4 }),
        drums('cast', '...s..x. | ...x..xs', RHYTHM, { from: 8, vel: 0.78 }),
      ],
    },
    ash: {
      bars: 8,
      chords: LOW,
      parts: [
        mel('cello', ASH, { vel: 0.86 }),
        cresc(comp('piano', "r:3 c':1 c':2 r:2", { ...PIANO, lo: 'F3', hi: 'G4', vel: 0.72 }), 0.61, 1),
        mel('acc', room(4) + 'Db5:3 C5:1 Bb4:2 Ab4 | C5:3 Bb4:1 Ab4:2 F4 | G4:2 E4 C4 E4 | G4:4 r:4 |', { vel: 0.75 }),
        drums('kick', 'X....... | X...x...', RHYTHM, { vel: 0.65 }),
        hits('roll', [[44, 60, 0.6, 18]], 1),
        crack(60),
      ],
    },
    coal: {
      bars: 16,
      chords: A + B,
      parts: [
        mel('solo', FIRE, { vel: 0.84 }),
        mel('acc', room(8) + PEPPERS, { vel: 0.88 }),
        mel('cello', BEHIND, { vel: 0.68 }),
        mel(
          'heat',
          room(8) +
            'Ab4:2 r:2 F4:2 Ab4 | C5:2 r:2 C5:2 Ab4 | Db5:3 Eb5:1 F5:2 Db5 | C5:2 Bb4:2 G4:2 E4 | F4:3 G4:1 Ab4:2 Db5 | Ab4:3 G4:1 F4:2 C4 | E4:1 F4 E4 D4 C4:2 E4 | F4:4 r:4 |',
          { vel: 0.73 },
        ),
        ...tango(true),
      ],
    },
    red: {
      bars: 8,
      chords: FLASH,
      parts: [
        mel('acc', KNIFE, { vel: 0.84 }),
        mel(
          'solo',
          'C5:4 Eb5:2 C5 | Db5:4 F5:2 Db5 | Bb4:4 Db5:2 Bb4 | C5:3 Db5:1 Eb5:2 r:2 | Ab4:4 C5:2 Ab4 | Bb4:4 E5:2 Bb4 | C5:2 F5 Db5 F5 | E5:4 r:4 |',
          { vel: 0.72 },
        ),
        ...tango(true),
        crack(60),
      ],
    },
    snap: {
      bars: 4,
      chords: 'Fm:8 Bbm:8 C7b9:8 C7:8',
      parts: [
        mel('piano', 'F3+Ab3+C4:3 C3:1 F3:2 C4 | Bb2+Db3+F3:3 F3:1 Bb3:2 Db4 | C3+E3+G3:3 G3:1 Bb3:2 Db4 | C3+E3+Bb3:4 r:4 |', {
          vel: 0.81,
        }),
        mel('heat', 'F4:3 Ab4:1 C5:2 F5 | Db5:3 Bb4:1 F4:2 Db4 | E4:1 G4 Bb4 Db5 C5:2 G4 | C5:4 r:4 |', { vel: 0.8 }),
        bass('bass', 'b:3 5:1 b:2 r:2', BASS),
        crack(24),
        drums('cast', 'X..sx..s | X..xxsxx', RHYTHM, { from: 2 }),
      ],
    },
  },
  form: ['strike', 'flame', 'flash', 'embers', 'ash', 'coal', 'red', 'snap'],
  loopFrom: 1,
};
