/**
 * MENU — "Santa Lucia" (canzone napoletana, published by Teodoro Cottrau, Naples 1849; public
 * domain everywhere, see docs/music/menu.md): a barcarolle for the menus (character select,
 * stage select, shop, encyclopedia). A boat rocking in the bay of Naples at dusk.
 * C major (the reference is in B♭). One bar = one bar of the reference's 3/4 (the song is also
 * printed in 3/8), ♩ = 96 (1 bar = 1.875 s); one step = an eighth note of the reference. The
 * melody is verified against the score in the Italian Wikipedia's article on the song
 * (docs/music/menu.md).
 *
 * Form (reference bars in brackets); the whole form loops (61.9 s):
 *   intro    1 bar           harp G7 arpeggio, bass: the opening, and on every later pass the
 *                            turnaround from the refrain's final C back into the verse
 *   verse    8 bars [1-8]    "Sul mare luccica": plucked mandolin, nylon guitar arpeggios in
 *                            eighths (the rocking of the barcarolle), upright bass
 *   verse2   8 bars [1-8]    clarinet lead, mandolin answers, soft accordion; harp gliss into refrain
 *   chorus   8 bars [9-16]   "Venite all'agile… Santa Lucia!": mandolin, guitar, light strings
 *                            pad, harp; first ending
 *   chorus2  8 bars [9-14, 17-18]  the refrain again, varied: violin lead, mandolin second voice,
 *                            harp arpeggios, accordion after-beats; second ending, while the bass
 *                            walks down to the intro's G7
 */
import { arp, comp, hits, mel, pad, type Ev, type Part, type SongDef } from '../sequencer';
import { noteToMidi } from '../theory';

// ---------------------------------------------------------------------------------------------
// Melody (one step = an eighth note of the reference)
// ---------------------------------------------------------------------------------------------

/**
 * verse, reference bars 1-8. A note repeated across a syllable or a bar line ("Sul ma-", "l'a-stro",
 * "l'on-da | pro-", "ven-to" into the repeat) is lifted for a sixteenth and struck again, as a
 * mandolinist plays a repeated note. Only the longer notes use tremolo. @ = phrasing:
 * lean on the top C, relax into the half cadence.
 */
const VERSE = `
  G4:1.75 r:0.25 G4:3 C5:1@0.9 | C5:1 B4 B4:4 | F4:1.75 r:0.25 F4:3 A4:1 | A4:1 G4 G4:4 |
  E4:2 A4:3@0.88 G4:1 | G4:1 F#4 F4:3.75 r:0.25 | F4:2 E4 D4 | A4:2@0.8 G4:3.75@0.76 r:0.25 |`;

/** Leave the clarinet the first word of each phrase. Answer its long notes
 * on the courses above the guitar, then fall silent before the harp gliss. */
const ANSWER = `
  r:6 | r:3 D5:1 B4 G4 | r:6 | r:3 C5:1 G4 E4 |
  r:6 | r:3 A4:1 D5:1@0.88 A4:1 | B4:2@0.86 G4:2 F4:2 | E4:2@0.75 r:4 |`;

/** refrain, reference bars 9-16 (first ending): the long D of "bar-chet-ta" is lifted before
 *  "mi-a" repeats it, and the one before the first "San-ta Lu-ci-a" cadence likewise */
const REFRAIN = `
  E5:2@0.95 D5 C5 | B4:1 A4 D5~:3.75 r:0.25 | D5:2 C5 A4 | F#4:1 G4 C5:4 |
  E5:1@0.95 C5 C5 G4 G4 E4 | F4:1 D5 D5~:3.75 r:0.25 | D5:2 A4:3 B4:1 | D5:2@0.84 C5:2@0.8 r:2 |`;

/** the refrain on the violin, with the second ending (reference bars 17-18) */
const REFRAIN_VLN = `
  E5:2 D5 C5 | B4:1 A4 D5:4 | D5:2 C5 A4 | F#4:1 G4 C5:4 |
  E5:1 C5 C5 G4 G4 E4 | F4:1 D5 D5:4 | D5:2 E5:3 D5:1 | D5:2 C5:2 r:2 |`;

/** mandolin second voice under the violin: sixths and thirds below; it rests while the violin
 *  runs down the arpeggio of "San-ta Lu-", and the last bar's 7th–6th resolves F–E under D–C */
const SECONDA = `
  G4:2 F4 E4 | G4:1 F4 B4:4 | F4:2 E4 F4 | D#4:1 E4 E4:4 |
  r:6 | D4:1 F4 F4:4 | B4:2 C5:3 B4:1 | F4:2 E4:2 r:2 |`;

// ---------------------------------------------------------------------------------------------
// Harmony and bass lines
// ---------------------------------------------------------------------------------------------

/** the tune's plain harmony: tonic and dominant, with A7–Dm for "placida è l'onda" (the tune's
 *  chromatic G–F♯–F runs over the Dm) and ii–V–I into each "Santa Lucia" */
const V_CH = 'C:6 | G7:6 | G7:6 | C:6 | A7:6 | Dm:6 | G7:6 | C:6';
const R_CH = 'C:6 | G7:6 | Dm:4 G7:2 | C:6 | C:6 | Dm:6 | G7:6 | C:6';

/** upright bass: the bar's root, then its fifth or third on the last beat (a barcarolle's
 *  long–short); inversions keep the line moving by step where the harmony stays */
const V_BASS = `
  C2:4 G2:2 | G2:4 D3:2 | G2:4 B2:2 | C3:4 G2:2 |
  A2:4 C#3:2 | D3:4 A2:2 | G2:4 B2:2 | C3:4 G2:2 |`;
const R_BASS = `
  C3:4 G2:2 | G2:4 B2:2 | D3:4 G2:2 | C3:4 E2:2 |
  C2:4 E2:2 | D2:4 F2:2 | G2:4 B2:2 | C3:4 G2:2 |`;
/** second refrain: the last bar walks down C–B–A to the G of the intro, which turns the loop
 *  round into the verse */
const R_BASS2 = `
  C3:4 G2:2 | G2:4 B2:2 | D3:4 G2:2 | C3:4 E2:2 |
  C2:4 E2:2 | D2:4 F2:2 | G2:4 B2:2 | C3:2 B2 A2 |`;

const bassV = mel('bass', V_BASS, { vel: 0.72 });
const bassR = mel('bass', R_BASS, { vel: 0.75 });
const bassR2 = mel('bass', R_BASS2, { vel: 0.75 });

// ---------------------------------------------------------------------------------------------
// Helpers: plucked notes that ring like a held chord shape, harp glissando and rolled chords
// ---------------------------------------------------------------------------------------------

/** let each note ring until the next chord change (at most maxSteps), like a fingerpicked chord;
 *  with `bass`, a string is damped where the bass moves above it, so the bass stays the lowest
 *  sounding note */
const ringOn =
  (p: Part, maxSteps: number, bass?: Part): Part =>
  (ctx) => {
    const changes = ctx.chords.map((c) => c.s + c.d);
    const bs = bass ? bass(ctx) : [];
    return p(ctx).map((e) => {
      const next = changes.find((x) => x > e.s + 1e-9) ?? ctx.steps;
      let end = Math.max(e.s + e.d, Math.min(next, e.s + maxSteps));
      for (const b of bs) if (b.s > e.s + 1e-9 && b.s < end - 1e-9 && b.m > e.m) end = b.s;
      return { ...e, d: end - e.s };
    });
  };

/** arp() on fixed chord shapes: `shapes` gives each chord symbol's notes, low → high; pattern
 *  digits index the shape and wrap up an octave (for a 3-note shape, 3 = its lowest note an
 *  octave up); durations are sticky, 'r' rests */
const shapeArp =
  (ch: string, pattern: string, shapes: Record<string, string>, vel: number): Part =>
  (ctx) => {
    const toks = pattern.trim().split(/\s+/);
    const out: Ev[] = [];
    let d = 1;
    for (let t = 0, i = 0; t < ctx.steps - 1e-9; t += d, i++) {
      const [sym, ds] = toks[i % toks.length].split(':');
      if (ds) d = parseFloat(ds);
      if (sym === 'r') continue;
      const chord = ctx.chordAt(t).sym;
      const shape = shapes[chord]?.split(' ').map(noteToMidi);
      if (!shape) {
        ctx.warn(`${ch}: no shape for ${chord}`);
        continue;
      }
      const k = parseInt(sym, 10);
      out.push({ s: t, d, m: shape[k % shape.length] + 12 * Math.floor(k / shape.length), v: vel, ch });
    }
    return out;
  };

/** pitch classes of a harp pedal setting, from note names ('G A B D E' = G pentatonic) */
const pedals = (names: string): number[] => names.split(' ').map((n) => noteToMidi(n + '4') % 12);
/** harp glissando with the pedals set to `pcs`, from → to over `dur` steps starting at step `at`,
 *  velocity v0 → v1; every string rings on for `ringSteps` */
const gliss =
  (ch: string, pcs: number[], at: number, from: string, to: string, dur: number, v0: number, v1: number, ringSteps = 3): Part =>
  () => {
    const a = noteToMidi(from);
    const b = noteToMidi(to);
    const dir = b >= a ? 1 : -1;
    const notes: number[] = [];
    for (let m = a; dir > 0 ? m <= b : m >= b; m += dir) if (pcs.includes(((m % 12) + 12) % 12)) notes.push(m);
    const dt = dur / notes.length;
    return notes.map((m, i) => ({ s: at + i * dt, d: ringSteps, m, v: v0 + ((v1 - v0) * i) / Math.max(1, notes.length - 1), ch }));
  };
/** glissandi over the C chord: pentatonic pedal setting (no F/B rubbing against the held C/E) */
const C_PENTA = pedals('C D E G A');

/** rolled chord: notes one after another every `dt` steps, all held until step `until` */
const roll = (ch: string, at: number, notes: string[], dt: number, until: number, v: number): Part =>
  hits(
    ch,
    notes.map((n, i): [number, string, number, number] => [at + i * dt, n, v * (0.85 + (0.15 * i) / notes.length), until - (at + i * dt)]),
  );

// ---------------------------------------------------------------------------------------------
// Accompaniment patterns (6 steps per bar; the bass plays the first and the last beat)
// ---------------------------------------------------------------------------------------------

/** nylon guitar: chord tones rocking up and back in eighths after the bass note (with its own low
 *  note in the refrain, voiced from D3 up so it never sits under the bass) */
const GTR_V = 'r:1 1 2 3 2 1';
const GTR_C = '0:1 1 2 3 2 1';
/** harp: one sweep up and back per bar */
const HARP_C = '0:1 1 2 3 2 1';
/** harp hand shapes in the second refrain (low → high), none under the bass's D3 */
const HARP_SHAPES: Record<string, string> = { C: 'E3 G3 C4', G7: 'D3 F3 B3', Dm: 'D3 F3 A3' };
/** accordion after-beats: the second and third beats of the bar */
const ACC_PA = "r:2 c':2 c':2";

export const menu: SongDef = {
  id: 'menu',
  bpm: 96,
  stepsPerBeat: 2,
  barSteps: 6,
  scale: 'C major',
  gainDb: 3.45,
  humanize: 0.007,
  reverb: { rt60: 1.9, size: 1.15, damp: 0.45, predelay: 0.024, er: 0.3, hp: 240, lp: 6500, wet: 1.6 },
  channels: {
    mand: { inst: 'mandolin', gain: -4.1, pan: -0.1, send: 0.25, hum: 0.6, tremSwell: 0.42 },
    clar: { inst: 'clarinet', gain: -4.4, pan: 0.08, send: 0.27, hum: 0.58 },
    vln: { inst: 'violin', gain: -7.5, pan: 0.08, send: 0.28 },
    mandH: { inst: 'mandolin', gain: -8.2, pan: -0.23, send: 0.24, tremSwell: 0.34 },
    gtr: { inst: 'guitar', gain: -5.6, pan: 0.3, send: 0.18 },
    harp: { inst: 'harp', gain: -6.6, pan: -0.32, send: 0.3 },
    bass: { inst: 'uprightBass', gain: -3.5, pan: 0.02, send: 0.06 },
    acc: { inst: 'accordionDry', gain: -14.2, pan: -0.22, send: 0.25, hum: 0 },
    accC: { inst: 'accChord', gain: -11.9, pan: 0.22, send: 0.16, hum: 0.5 },
    str: { inst: 'strings', gain: -12.7, pan: 0, send: 0.32, hum: 0 },
  },
  sections: {
    intro: {
      bars: 1,
      chords: 'G7:6',
      parts: [roll('harp', 0, ['G3', 'B3', 'D4', 'F4', 'G4', 'B4', 'D5', 'F5'], 0.75, 6, 0.75), mel('bass', 'G2:4 B2:2 |', { vel: 0.7 })],
    },
    verse: {
      bars: 8,
      chords: V_CH,
      parts: [
        mel('mand', VERSE, { vel: 0.8, tremMin: 3.5 }),
        ringOn(arp('gtr', GTR_V, { lo: 'B2', hi: 'A3', n: 3, vel: 0.55 }), 3, bassV),
        bassV,
      ],
    },
    verse2: {
      bars: 8,
      chords: V_CH,
      parts: [
        mel('clar', VERSE, { vel: 0.78 }),
        mel('mandH', ANSWER, { vel: 0.64 }),
        ringOn(arp('gtr', GTR_V, { lo: 'B2', hi: 'A3', n: 3, vel: 0.55 }), 3, bassV),
        bassV,
        pad('acc', { lo: 'D3', hi: 'C4', n: 3, vel: 0.45 }),
        gliss('harp', C_PENTA, 7 * 6 + 3, 'G3', 'G5', 3, 0.35, 0.65),
      ],
    },
    chorus: {
      bars: 8,
      chords: R_CH,
      parts: [
        mel('mand', REFRAIN, { vel: 0.88, tremMin: 3.5 }),
        ringOn(arp('gtr', GTR_C, { lo: 'D3', hi: 'D4', n: 3, vel: 0.55 }), 3, bassR),
        bassR,
        pad('str', { lo: 'A3', hi: 'G4', n: 3, vel: 0.4 }),
        roll('harp', 0, ['C4', 'G4', 'C5', 'E5'], 0.125, 6, 0.6),
        roll('harp', 4 * 6, ['C3', 'G3', 'E4', 'G4'], 0.125, 5 * 6, 0.55),
        gliss('harp', C_PENTA, 7 * 6 + 4, 'C4', 'C6', 2, 0.35, 0.65),
      ],
    },
    chorus2: {
      bars: 8,
      chords: R_CH,
      parts: [
        mel('vln', REFRAIN_VLN, { vel: 0.85 }),
        mel('mandH', SECONDA, { vel: 0.62, tremMin: 4 }),
        ringOn(shapeArp('harp', HARP_C, HARP_SHAPES, 0.55), 6, bassR2),
        comp('accC', ACC_PA, { lo: 'E3', hi: 'D4', n: 3, vel: 0.5 }),
        bassR2,
        pad('str', { lo: 'A3', hi: 'G4', n: 3, vel: 0.3 }),
      ],
    },
  },
  form: ['intro', 'verse', 'verse2', 'chorus', 'chorus2'],
  loopFrom: 0,
};
