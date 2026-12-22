/**
 * Sampled instruments: recorded sample sets (src/audio/assets/inst, built by
 * scripts/audio/build_instruments.py) played back as InstDefs for the song renderer.
 *
 * Worker- and Node-safe: no asset imports here. The main thread decodes the MP3 sprites
 * (samplebank.ts) and hands the PCM over; installSampleBank() aligns each sprite on its marker
 * impulse (MP3 decoder delay differs between browsers), stores it as Int16 and registers one
 * InstDef per id in SAMPLED_SPECS, replacing the synthesized version of that id.
 *
 * Playback of one (pitch, variant, layer) sample:
 *   zone = velocity layer → round robin → key range (octave fold beyond the playable range)
 *   1. unroll the zone at its own rate (loop wrap; decaying loops keep decaying at the measured
 *      rate; a slow swell entered late fades in; band-limit with a zero-phase 63-tap FIR if the
 *      shift up would alias)
 *   2. resample with a 16-tap Kaiser-windowed sinc (4096-phase table) to the output rate/pitch
 *   3. zone gain (even loudness) × instrument gain, optional tone filter, attack ramp
 * The returned Sample carries `pre` (output samples before the onset) so the mixer can start
 * the note early and the attack lands on the beat: the zone's beat (the build puts it on the
 * perceptual onset), mapped through the playback ratio — for two takes summed (`width`, started on
 * their beats, a fraction of a period apart where their coherent sum would stall) the perceptual
 * onset of their sum, for a tone-filtered voicing the rule applied to what it plays — and for a
 * short note its own on the same rule (`preAt`, continuous in the note's length, never ending a
 * longer note earlier). Two takes summed also carry the gains that keep each note's stereo and mid
 * (reverb send) energy as with the takes on their gate anchors (`gainAt`, `sendAt`). What a sustained note's
 * analysis works out besides its audio (that shift, the beat, the short notes' onsets, those gains) is kept
 * across renders (NoteAnalysis): only its audio is made again.
 */
import { Biquad, clamp } from './dsp';
import { MAX_PRE_SEC, type InstDef, type Sample } from './instruments';

// ---------------------------------------------------------------------------------------------
// Data types (the generated manifest uses SampleSetDef)
// ---------------------------------------------------------------------------------------------

export interface ZoneDef {
  /** measured sounding pitch (fractional MIDI) */
  p: number;
  /** key range (inclusive) */
  lo: number;
  hi: number;
  /** velocity layer (0 = softest) */
  l: number;
  /** round robin / articulation */
  r: number;
  /** offset / length in the sprite (samples at the set rate) */
  o: number;
  n: number;
  /** onset position inside the zone */
  pre: number;
  /** linear gain to the common loudness */
  g: number;
  /** loop inside the zone */
  ls?: number;
  le?: number;
  /** decay after the loop start (dB/s, negative), decaying loops */
  dec?: number;
  /** fade-in from the zone start (samples, raised cosine): a slow swell entered late — sustained
   *  zones keep at most 80 ms of a quiet build-up before the beat (the build's SUS_MAX_PRE; a louder one
   *  keeps the recording's start) */
  fi?: number;
  /** gate anchor (sustained zones whose beat `pre` is not their attack model's beat): a note's gate
   *  counts from here — the point the songs' note lengths and the loudness calibration were made
   *  against — while `pre`, its perceptual onset, is what goes on the beat (default `pre`) */
  ga?: number;
  /** dwell weight (sustained zones): how far the beat moved onto the real attack of an envelope that
   *  dwells below -10 dB (the build's perceptual_onset `w`, 0..1; default 0) — two takes summed with such a
   *  take keep their aligned beats (renderZone) */
  dw?: number;
  /** crescendo roll: swell length (samples from the beat to the peak the roll holds, its loop start) and
   *  depth (dB at the beat re that peak). A roll note is made for its length (InstDef.swellOf): a note
   *  shorter than the swell is entered that much before the peak that its gate ends on it (renderOne), a
   *  longer one plays the whole swell under a gain ramp, growing more slowly, and ends in the zone's own
   *  last 0.2 s before the peak (swellLong). Either way the roll ends as every roll does, at its loudest
   *  when its gate ends, on the downbeat it swells into */
  sw?: number;
  sd?: number;
}

export interface SampleSetDef {
  name: string;
  file: string;
  sr: number;
  ch: number;
  /** alignment impulse position and the window to search it in */
  marker: number;
  win: number;
  zones: ZoneDef[];
}

/** Decoded PCM of one set (channel data exactly as the decoder returned it). */
export interface SetPcm {
  name: string;
  sr: number;
  data: Float32Array[];
}

export interface BankData {
  sets: SampleSetDef[];
  pcm: SetPcm[];
}

export interface BankReport {
  ok: boolean;
  sets: number;
  instruments: string[];
  /** per set: detected decoder shift (samples) */
  shifts: Record<string, number>;
  /** resident PCM bytes (Int16) */
  bytes: number;
  warnings: string[];
}

// ---------------------------------------------------------------------------------------------
// Instrument specs (id → sample set + playback behaviour)
// ---------------------------------------------------------------------------------------------

export interface SampledSpec {
  id: string;
  set: string;
  kind: 'pluck' | 'sustain' | 'perc';
  /** release time constant (s) at note-off */
  release: number;
  ring?: boolean;
  gate?: number;
  /** round robins (render.ts cycles variants); 'neighbor' = borrow the next zone when the set has none */
  variants?: number;
  rr?: 'set' | 'neighbor' | 'art';
  /** the variants a note without an explicit variant cycles through (InstDef.rrCycle; default: all
   *  variants, but only variant 0 for 'art' sets — rolls / shakes / fast takes are asked for) */
  rrCycle?: number[];
  /** 'set' sets: variant → round robin (take) index, when variants carry semantics beyond the
   *  takes (the timpani: variant 1 = the soft stroke on the second take) */
  takes?: number[];
  /** velocity thresholds between layers, ascending (layer = number of thresholds <= v) */
  layers?: number[];
  /** ignore the requested pitch (unpitched percussion) */
  unpitched?: boolean;
  /** gain trim (dB) — calibrated against the synth instrument so song mixes keep their balance */
  gainDb?: number;
  /** tone shaping */
  lp?: number;
  hp?: number;
  /** extra fade-in (s) on top of the recorded attack */
  attack?: number;
  /** a new note on the same channel + pitch stops the previous one (plucked strings) */
  choke?: boolean;
  /** natural length cap (s) for ringing samples (a longer recording gets a long fade-out, not a cut) */
  maxLen?: number;
  /** variant → articulation (round robin index in the set) for 'art' sets, e.g. tambourine */
  art?: number[][];
  /** per-variant gain (dB, indexed by variant): keeps the synth's variant semantics where the
   *  recordings are loudness-normalised (tambourine accents / shakes, the soft timpani stroke) */
  vg?: number[];
  /** stereo width for mono sets: target L/R correlation of a centred note (ensembles: the right
   *  channel plays another take / neighbouring recording, so sections sound like sections) */
  width?: number;
  /** Use a gentle unison in the high register where a second section masks the attack in mono. */
  unisonFrom?: number;
  /** width sets with spread (section) attacks: the beat goes where the SUM of the two takes — what
   *  is heard — reaches -10 dB of its peak (5 ms RMS), not where each take alone does: two spread
   *  attacks of different shapes sum to an attack whose -10 dB point can sit 13 ms off either one */
  sumOnset?: boolean;
  /** chord voicings (sustained, tone-filtered: their beat is the rule applied to what they play): a climb from -15 to
   *  -10 dB slower than RISE_MAX goes on the beat RISE_MAX / 2 after the mean time it crosses those levels — halfway
   *  between its -10 dB point and RISE_MAX after its -15 dB point on a steady climb — so a chord's slow and fast tones
   *  are staggered evenly at -15, -10 and -6 dB (the dry accordion's low reeds climb 25-35 ms, its high ones 6-15 ms:
   *  with their -15 dB points kept together, the low tones reach -10 / -6 dB 13-15 / 20-25 ms after the others) */
  balance?: boolean;
  /** sustained instruments with a slow recorded attack: notes whose gate is at most this many
   *  seconds play the short articulation (the recording entered in its sustain, at the loop start,
   *  with a fast fade-in to keep the attack clear on short notes) */
  short?: number;
}

const S = (id: string, set: string, kind: SampledSpec['kind'], release: number, o: Partial<SampledSpec> = {}): SampledSpec => ({ id, set, kind, release, ...o });

/**
 * Ids keep the synth names (aliases in the brief's long names too). Gains (gainDb) are measured
 * by scripts/audio/calibrate_instruments.mjs (synth vs sampled loudness at equal velocity).
 */
export const SAMPLED_SPECS: SampledSpec[] = [
  // accordion family (one recorded instrument, three voicings): the lead plays the musette (two reeds
  // beating), the dry and chord voicings its lower reed alone ('accdry', derived by the build)
  S('accordion', 'accordion', 'sustain', 0.06, { gate: 0.92, width: 0.65, gainDb: 6.7 }),
  // (mono: a second recording on the right channel would beat against the first)
  S('accordionDry', 'accdry', 'sustain', 0.05, { gate: 0.92, lp: 4200, balance: true, gainDb: 5.4 }),
  S('accChord', 'accdry', 'sustain', 0.035, { gate: 0.92, lp: 5200, hp: 160, balance: true, gainDb: 6.7 }),
  // plucked
  S('mandolin', 'mandolin', 'pluck', 0.05, { gate: 1, choke: true, variants: 2, rr: 'set', layers: [0.5], gainDb: 2.45 }),
  S('guitar', 'guitar', 'pluck', 0.12, { gate: 1, choke: true, variants: 2, rr: 'neighbor', layers: [0.7], gainDb: 3.4 }),
  S('steelGuitar', 'steelguitar', 'pluck', 0.12, { gate: 1, choke: true, variants: 2, rr: 'neighbor', gainDb: 5 }),
  S('piano', 'piano', 'pluck', 0.25, { gate: 1, layers: [0.72], gainDb: 0.6 }),
  S('harpsi', 'harpsichord', 'pluck', 0.05, { gate: 1, choke: true, variants: 2, rr: 'neighbor', gainDb: 2.2 }),
  S('harp', 'harp', 'pluck', 0.3, { gate: 1, choke: true, variants: 2, rr: 'neighbor', gainDb: 2.7 }),
  // strings
  S('violin', 'violin', 'sustain', 0.14, { gate: 0.96, short: 0.3, gainDb: 6.3 }),
  S('strings', 'strings', 'sustain', 0.3, { gate: 0.97, width: 0.65, unisonFrom: 75, short: 0.3, gainDb: 6 }),
  S('strStab', 'strstab', 'pluck', 0.06, { gate: 0.6, variants: 2, rr: 'set', width: 0.65, sumOnset: true, gainDb: 6.1 }),
  S('pizz', 'pizz', 'pluck', 0.08, { gate: 1, choke: true, variants: 2, rr: 'set', gainDb: 1.5 }),
  S('ubass', 'ubass', 'pluck', 0.08, { gate: 0.9, choke: true, variants: 2, rr: 'neighbor', gainDb: 1.2 }),
  S('cello', 'cello', 'sustain', 0.16, { gate: 0.96, short: 0.3, gainDb: 4.8 }),
  S('contrabass', 'contrabass', 'sustain', 0.18, { gate: 0.95, short: 0.3, gainDb: 4.9 }),
  // brass
  S('brass', 'brass', 'sustain', 0.09, { gate: 0.92, width: 0.88, gainDb: 2.7 }),
  S('brassSoft', 'horns', 'sustain', 0.14, { gate: 0.92, width: 0.88, gainDb: 6 }),
  S('tuba', 'tuba', 'sustain', 0.07, { gate: 0.85, gainDb: 5.6 }),
  S('trumpet', 'trumpet', 'sustain', 0.09, { gate: 0.92, gainDb: 4.8 }),
  S('trombone', 'trombone', 'sustain', 0.1, { gate: 0.92, gainDb: 4.4 }),
  S('horn', 'horn', 'sustain', 0.12, { gate: 0.92, gainDb: 4.8 }),
  // woodwinds
  S('flute', 'flute', 'sustain', 0.08, { gate: 0.9, short: 0.2, gainDb: 6.3 }),
  S('piccolo', 'piccolo', 'sustain', 0.07, { gate: 0.9, gainDb: 4.8 }),
  S('clarinet', 'clarinet', 'sustain', 0.08, { gate: 0.9, gainDb: 4.6 }),
  S('oboe', 'oboe', 'sustain', 0.08, { gate: 0.9, gainDb: 4.4 }),
  S('bassoon', 'bassoon', 'sustain', 0.08, { gate: 0.9, gainDb: 4.4 }),
  // voices / organ
  S('choir', 'choir', 'sustain', 0.4, { gate: 0.98, width: 0.65, short: 0.3, gainDb: 4.6 }),
  S('choirO', 'choir', 'sustain', 0.4, { gate: 0.98, lp: 1550, width: 0.65, unisonFrom: 72, short: 0.3, gainDb: 5.4 }),
  // The open manual already combines several ranks. Doubling these stable
  // pipes cancels their high attacks in mono, so leave the width to the room.
  S('organ', 'organ', 'sustain', 0.08, { gate: 0.95, gainDb: 3.9 }),
  // mallets / bells
  S('glock', 'glock', 'pluck', 0.4, { ring: true, maxLen: 2.2, gainDb: 3.1 }),
  S('xylophone', 'xylophone', 'pluck', 0.1, { ring: true, gainDb: 6.2 }),
  S('vibes', 'vibes', 'pluck', 0.3, { gate: 1, gainDb: 2.4 }),
  S('celesta', 'celesta', 'pluck', 0.3, { gate: 1, layers: [0.7], gainDb: 5 }),
  S('bell', 'chimes', 'pluck', 1, { ring: true, maxLen: 4, gainDb: -2.5 }),
  // timpani: variant 0 = stroke (take 1), 1 = the synth's soft stroke (take 2, -4.5 dB), 2 = take 2 at
  // full level — notes without a variant alternate the two takes at the same level
  S('timp', 'timpani', 'pluck', 0.6, { ring: true, maxLen: 3.2, variants: 3, rr: 'set', takes: [0, 1, 1], rrCycle: [0, 2], layers: [0.55], vg: [0, -4.5, 0], gainDb: 2.8 }),
  // percussion (unpitched; variants keep the synth semantics)
  S('tamb', 'tamb', 'perc', 0.03, { ring: true, unpitched: true, variants: 8, rr: 'art', rrCycle: [0, 1], vg: [0, 0, -3.5, -3.5, 2, 2, -2, -2], gainDb: -8.7 }),
  S('snare', 'snare', 'perc', 0.05, { ring: true, unpitched: true, variants: 2, rr: 'set', layers: [0.45, 0.65, 0.85], gainDb: 4.8 }),
  S('crash', 'crash', 'perc', 0.5, { ring: true, unpitched: true, maxLen: 3, variants: 2, rr: 'set', layers: [0.75], width: 0.3, gainDb: 4 }),
  S('kick', 'kick', 'perc', 0.05, { ring: true, unpitched: true, variants: 2, rr: 'set', layers: [0.5, 0.85], gainDb: 9.6 }),
  S('triangle', 'triangle', 'perc', 0.3, { ring: true, unpitched: true, maxLen: 2.5, variants: 2, rr: 'set', layers: [0.7], gainDb: 0 }),
  S('shaker', 'shaker', 'perc', 0.02, { ring: true, unpitched: true, variants: 4, rr: 'art', art: [[0], [1], [2], [3]], rrCycle: [0, 1, 2, 3], gainDb: 0 }),
  S('pan', 'panclang', 'perc', 0.1, { ring: true, unpitched: true, maxLen: 1.6, variants: 2, rr: 'set', layers: [0.8], gainDb: -0.9 }),
  S('anvil', 'anvil', 'perc', 0.1, { ring: true, unpitched: true, maxLen: 2, variants: 2, rr: 'set', layers: [0.45, 0.8], gainDb: 0.1 }),
  S('castanets', 'castanets', 'perc', 0.02, { ring: true, unpitched: true, variants: 4, rr: 'set', gainDb: 0.2 }),
  S('slapstick', 'slapstick', 'perc', 0.03, { ring: true, unpitched: true, variants: 2, rr: 'set', layers: [0.6], gainDb: 0.2 }),
  S('woodblock', 'woodblock', 'perc', 0.03, { ring: true, unpitched: true, variants: 2, rr: 'set', layers: [0.6], gainDb: 5.2 }),
  S('vibraslap', 'vibraslap', 'perc', 0.1, { ring: true, unpitched: true, variants: 2, rr: 'set', gainDb: 1.8 }),
  S('flexatone', 'flexatone', 'perc', 0.1, { ring: true, unpitched: true, variants: 4, rr: 'art', rrCycle: [0, 1], gainDb: 4.5 }),
  // (gate 1: a roll, variant 1, swells into its written end, the downbeat — its peak is there, not 10 %
  // of the note earlier with the release under way)
  S('cymbal', 'cymbal', 'perc', 0.6, { gate: 1, unpitched: true, variants: 2, rr: 'art', layers: [0.7], gainDb: 5.1 }),
  S('bassDrum', 'bassdrum', 'perc', 0.4, { unpitched: true, variants: 2, rr: 'art', layers: [0.5, 0.85], gainDb: 0.4 }),
  S('tamtam', 'tamtam', 'perc', 1.2, { ring: true, unpitched: true, maxLen: 6, variants: 2, rr: 'set', width: 0.4, gainDb: 4.4 }),
  S('claves', 'claves', 'perc', 0.02, { ring: true, unpitched: true, variants: 2, rr: 'set', layers: [0.7], gainDb: 3.9 }),
  S('ratchet', 'ratchet', 'perc', 0.1, { ring: true, unpitched: true, variants: 3, rr: 'art', gainDb: 2.6 }),
  S('toyWhistle', 'toywhistle', 'perc', 0.1, { ring: true, unpitched: true, variants: 4, rr: 'art', gainDb: 2.1 }),
  S('orchHit', 'orchhit', 'pluck', 0.2, { ring: true, gainDb: 5.4 }),
];

/** Long names from the Audio 2.0 brief → registry ids (both resolve to the same instrument). */
export const INSTRUMENT_ALIASES: Record<string, string> = {
  harpsichord: 'harpsi',
  uprightBass: 'ubass',
  tubularBell: 'bell',
  timpani: 'timp',
  panClang: 'pan',
  triangleInst: 'triangle',
};

// ---------------------------------------------------------------------------------------------
// Bank storage + alignment
// ---------------------------------------------------------------------------------------------

interface StoredSet {
  def: SampleSetDef;
  sr: number;
  /** Int16 PCM per channel, already shifted so zone offsets are exact */
  ch: Int16Array[];
  /** int16 → float scale */
  k: number;
  /** which storing of a set this is (the analyses kept of its notes are of this PCM: analysisKey) */
  gen: number;
}

const bank = new Map<string, StoredSet>();

/** Find the alignment impulse: strongest sample in [0, win). Returns the shift (or 0 + warning). */
export function findMarker(data: Float32Array, def: SampleSetDef): { shift: number; ok: boolean } {
  const n = Math.min(data.length, def.win);
  let best = 0;
  let at = -1;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(data[i]);
    sum += a * a;
    if (a > best) {
      best = a;
      at = i;
    }
  }
  const rms = Math.sqrt(sum / Math.max(1, n));
  const ok = at >= 0 && best > 0.25 && best > 20 * rms;
  return { shift: ok ? at - def.marker : 0, ok };
}

let pendingWarnings: string[] = [];
let pendingShifts: Record<string, number> = {};

/**
 * Align one decoded sprite on its marker, convert it to Int16 and keep it (worker / Node).
 * Sets can arrive one by one (keeps the main thread's decoded memory small).
 */
export function addSampleSet(def: SampleSetDef, pcm: SetPcm): boolean {
  try {
    if (!pcm || !pcm.data.length || !pcm.data[0].length) {
      pendingWarnings.push(`set ${def.name}: no PCM`);
      return false;
    }
    // decoded at another rate (decode-context fallback): back to the set's own rate, so the resident
    // bank keeps its native size (a 44.1 / 48 kHz copy of the 24 / 32 kHz sets is 40-50 % larger)
    // and every manifest position stays exact
    let data = pcm.data;
    if (pcm.sr !== def.sr) {
      pendingWarnings.push(`set ${def.name}: decoded at ${pcm.sr} Hz, resampled to its ${def.sr} Hz`);
      data = pcm.data.map((c) => resampleChannel(c, pcm.sr, def.sr));
    }
    const mk = findMarker(data[0], def);
    if (!mk.ok) pendingWarnings.push(`set ${def.name}: alignment marker not found, assuming no decoder delay`);
    pendingShifts[def.name] = mk.shift;
    let peak = 1;
    for (const c of data) for (let i = 0; i < c.length; i++) if (Math.abs(c[i]) > peak) peak = Math.abs(c[i]);
    const k = peak / 32767;
    const inv = 1 / k;
    const chs: Int16Array[] = [];
    for (let c = 0; c < def.ch; c++) {
      const src = data[Math.min(c, data.length - 1)];
      const len = Math.max(0, src.length - mk.shift);
      const out = new Int16Array(len);
      for (let i = 0; i < len; i++) {
        const j = i + mk.shift;
        const v = j >= 0 && j < src.length ? src[j] * inv : 0;
        out[i] = v > 32767 ? 32767 : v < -32768 ? -32768 : Math.round(v);
      }
      chs.push(out);
    }
    // smooth MP3 coding error at loop seams: crossfade the material before le into the
    // material before ls (equal in the source after the build's loop crossfade, so this only
    // removes codec noise)
    for (const z of def.zones) if (z.ls !== undefined && z.le !== undefined) for (const c of chs) seamFix(c, z.o + z.ls, z.o + z.le);
    // (a set stored again: what was kept of the notes of its earlier PCM goes)
    const before = bank.get(def.name);
    if (before) clearAnalysisCache(before.gen);
    bank.set(def.name, { def, sr: def.sr, ch: chs, k, gen: ++setGen });
    return true;
  } catch (e) {
    pendingWarnings.push(`set ${def.name}: ${String(e)}`);
    return false;
  }
}

const registered = new Set<string>();

/** InstDefs (plus the brief's long-name aliases) for every spec whose set is in the bank and
 *  that was not registered yet; `all` re-creates every one. */
function pendingDefs(all: boolean): { defs: InstDef[]; ids: string[] } {
  const defs: InstDef[] = [];
  const ids: string[] = [];
  for (const spec of SAMPLED_SPECS) {
    const set = bank.get(spec.set);
    if (!set || !set.def.zones.length || (!all && registered.has(spec.id))) continue;
    const d = makeSampledInst(spec, set);
    defs.push(d);
    ids.push(spec.id);
    registered.add(spec.id);
    for (const [alias, id] of Object.entries(INSTRUMENT_ALIASES)) if (id === spec.id) defs.push({ ...d, id: alias });
  }
  return { defs, ids };
}

/** Register the instruments whose sets have arrived since the last call (incremental install:
 *  a track can render as soon as its own sets are in). Returns the newly registered ids. */
export function registerArrivedSets(register: (defs: InstDef[]) => void): string[] {
  const { defs, ids } = pendingDefs(false);
  if (defs.length) {
    try {
      register(defs);
    } catch (e) {
      pendingWarnings.push('register failed: ' + String(e));
    }
  }
  return ids;
}

/** Register every sampled instrument whose set arrived; final report of the bank. */
export function finishSampleBank(register: (defs: InstDef[]) => void): BankReport {
  registerArrivedSets(register);
  const instruments = SAMPLED_SPECS.filter((s) => registered.has(s.id)).map((s) => s.id);
  const rep: BankReport = { ok: instruments.length > 0, sets: bank.size, instruments, shifts: pendingShifts, bytes: sampleBankBytes(), warnings: pendingWarnings };
  pendingWarnings = [];
  pendingShifts = {};
  return rep;
}

/** Sets stored so far (names). */
export function bankSetNames(): string[] {
  return [...bank.keys()];
}

/** Sample sets an instrument id plays (empty for synthesized-only ids). */
export function setsOfInstrument(id: string): string[] {
  const real = INSTRUMENT_ALIASES[id] ?? id;
  return SAMPLED_SPECS.filter((s) => s.id === real).map((s) => s.set);
}

/** Align, convert and store every set, then register the sampled instruments. */
export function installSampleBank(data: BankData, register: (defs: InstDef[]) => void): BankReport {
  const byName = new Map(data.pcm.map((p) => [p.name, p]));
  for (const def of data.sets) {
    const p = byName.get(def.name);
    if (p) addSampleSet(def, p);
    else pendingWarnings.push(`set ${def.name}: no PCM`);
  }
  return finishSampleBank(register);
}

function seamFix(c: Int16Array, ls: number, le: number): void {
  const L = le - ls;
  // up to 512 samples: MP3 coding noise differs on the two sides of the seam (pre-echo spreads up
  // to a granule), the build made the material before le equal to the material before ls
  const n = Math.min(512, Math.floor(L / 4), ls);
  if (n < 4 || le > c.length) return;
  for (let i = 0; i < n; i++) {
    const w = (i + 1) / (n + 1);
    const a = le - n + i;
    c[a] = Math.round(c[a] * (1 - w) + c[a - L] * w);
  }
}

export function sampleBankBytes(): number {
  let b = 0;
  for (const s of bank.values()) for (const c of s.ch) b += c.byteLength;
  return b;
}

// ---------------------------------------------------------------------------------------------
// Resampling kernel: 16-tap Kaiser-windowed sinc (β 7, cutoff 0.95 × source Nyquist),
// 4096 phases (nearest phase: ≤ 1/8192 sample timing error)
// ---------------------------------------------------------------------------------------------

const TAPS = 16;
const HALF = TAPS / 2;
const PHASES = 4096;
let KERNEL: Float32Array | null = null;

function bessel0(x: number): number {
  let sum = 1;
  let t = 1;
  for (let k = 1; k < 30; k++) {
    t *= (x / (2 * k)) * (x / (2 * k));
    sum += t;
    if (t < 1e-12 * sum) break;
  }
  return sum;
}

function kernel(): Float32Array {
  if (KERNEL) return KERNEL;
  const k = new Float32Array((PHASES + 1) * TAPS);
  const beta = 7;
  const cutoff = 0.95; // of the source Nyquist
  const i0b = bessel0(beta);
  for (let p = 0; p <= PHASES; p++) {
    const frac = p / PHASES;
    let sum = 0;
    for (let t = 0; t < TAPS; t++) {
      // tap t sits at x = (t - HALF + 1) - frac relative to the interpolation point
      const x = t - HALF + 1 - frac;
      const sinc = x === 0 ? 1 : Math.sin(Math.PI * cutoff * x) / (Math.PI * cutoff * x);
      const r = x / HALF;
      const w = Math.abs(r) >= 1 ? 0 : bessel0(beta * Math.sqrt(1 - r * r)) / i0b;
      const v = cutoff * sinc * w;
      k[p * TAPS + t] = v;
      sum += v;
    }
    for (let t = 0; t < TAPS; t++) k[p * TAPS + t] /= sum; // unity DC gain per phase
  }
  KERNEL = k;
  return k;
}

/** A whole decoded channel from rate `from` to rate `to` (same kernel; the decoded sprites of the
 *  24 / 32 kHz MP3s hold nothing above their own Nyquist, so no extra low-pass is needed). */
function resampleChannel(x: Float32Array, from: number, to: number): Float32Array {
  const inc = from / to;
  const n = Math.max(1, Math.floor((x.length - 1) / inc) + 1);
  const padded = new Float32Array(x.length + TAPS);
  padded.set(x, HALF - 1);
  const out = new Float32Array(n);
  resampleInto(padded, out, inc, 1);
  return out;
}

/** out[i] = src(pos0 + i·inc) with sinc interpolation; src must hold HALF samples of margin. */
function resampleInto(src: Float32Array, out: Float32Array, inc: number, gain: number): void {
  const K = kernel();
  const n = out.length;
  const slen = src.length;
  let pos = HALF - 1; // src index of tap 0 for position 0 is pos - (HALF - 1)
  for (let i = 0; i < n; i++) {
    const ip = Math.floor(pos);
    const frac = pos - ip;
    const base = ip - (HALF - 1);
    const kp = ((frac * PHASES + 0.5) | 0) * TAPS;
    let acc = 0;
    if (base >= 0 && base + TAPS <= slen) {
      acc =
        src[base] * K[kp] +
        src[base + 1] * K[kp + 1] +
        src[base + 2] * K[kp + 2] +
        src[base + 3] * K[kp + 3] +
        src[base + 4] * K[kp + 4] +
        src[base + 5] * K[kp + 5] +
        src[base + 6] * K[kp + 6] +
        src[base + 7] * K[kp + 7] +
        src[base + 8] * K[kp + 8] +
        src[base + 9] * K[kp + 9] +
        src[base + 10] * K[kp + 10] +
        src[base + 11] * K[kp + 11] +
        src[base + 12] * K[kp + 12] +
        src[base + 13] * K[kp + 13] +
        src[base + 14] * K[kp + 14] +
        src[base + 15] * K[kp + 15];
    } else {
      for (let t = 0; t < TAPS; t++) {
        const j = base + t;
        if (j >= 0 && j < slen) acc += src[j] * K[kp + t];
      }
    }
    out[i] = acc * gain;
    pos += inc;
  }
}

// ---------------------------------------------------------------------------------------------
// Zone choice
// ---------------------------------------------------------------------------------------------

interface Choice {
  zone: ZoneDef;
  /** target pitch after octave folding */
  midi: number;
  /** extra detune (cents) and gain for alternate takes / variant semantics */
  cents: number;
  gain: number;
  /** octaves the requested pitch was folded by (0 = played at pitch) */
  fold: number;
}

/** zones of the velocity layer nearest to `layer` */
function nearestLayer(pool: ZoneDef[], layer: number): ZoneDef[] {
  let lay = pool[0].l;
  for (const z of pool) if (Math.abs(z.l - layer) < Math.abs(lay - layer) || (Math.abs(z.l - layer) === Math.abs(lay - layer) && z.l < lay)) lay = z.l;
  return pool.filter((z) => z.l === lay);
}

/** furthest a borrowed neighbouring recording may be from the target pitch (semitones) */
const NEIGHBOR_MAX = 3.5;
/** micro-variation of a repeated take when no other recording exists (cents, linear gain) */
const MICRO_CENTS = 3;
const MICRO_GAIN = Math.pow(10, -0.4 / 20);

function chooseZone(spec: SampledSpec, set: StoredSet, midiIn: number, variant: number, layer: number): Choice | null {
  const zones = set.def.zones;
  if (!zones.length) return null;
  let pool: ZoneDef[];
  let micro = false;
  if (spec.rr === 'art') {
    // articulations (roll vs hit, shake vs accent): the articulation decides first, the velocity
    // layer only within it (a roll recorded at one dynamic stays a roll at every velocity)
    const alts = spec.art ? spec.art[variant % spec.art.length] : [variant];
    pool = zones.filter((z) => alts.includes(z.r));
    if (!pool.length) pool = zones.filter((z) => z.r === 0);
    if (!pool.length) pool = zones;
    pool = nearestLayer(pool, layer);
  } else {
    // round robins: the velocity layer decides first, the take within it; a layer without the
    // requested take repeats its first take with a micro-variation (never sample-identical)
    pool = nearestLayer(zones, layer);
    const want = spec.rr === 'set' ? (spec.takes ? spec.takes[variant % spec.takes.length] ?? 0 : variant) : 0;
    const rr = pool.filter((z) => z.r === want);
    if (rr.length) pool = rr;
    else {
      const r0 = pool.filter((z) => z.r === 0);
      if (r0.length) pool = r0;
      micro = want % 2 === 1;
    }
  }
  const vgDb = spec.vg ? spec.vg[variant % spec.vg.length] ?? 0 : 0;
  const vg = vgDb ? Math.pow(10, vgDb / 20) : 1;
  if (spec.unpitched) {
    const z = pool[0];
    return { zone: z, midi: z.p, cents: micro ? MICRO_CENTS : 0, gain: vg * (micro ? MICRO_GAIN : 1), fold: 0 };
  }
  // fold into the playable range by octaves (the build extends the outermost zones' key ranges
  // by a fourth: no note is shifted further than that from its recording)
  let lo = Infinity;
  let hi = -Infinity;
  for (const z of pool) {
    lo = Math.min(lo, z.lo);
    hi = Math.max(hi, z.hi);
  }
  let m = midiIn;
  while (m < lo) m += 12;
  while (m > hi) m -= 12;
  if (m < lo) m = lo; // range narrower than an octave
  // nearest zone (prefer the one whose key range contains m; ties → shift down)
  let zone = pool[0];
  let bestD = Infinity;
  for (const z of pool) {
    const inRange = m >= z.lo && m <= z.hi;
    const d = Math.abs(m - z.p) + (inRange ? 0 : 50) + (z.p < m ? 0.01 : 0);
    if (d < bestD) {
      bestD = d;
      zone = z;
    }
  }
  let cents = 0;
  let gain = vg;
  if (spec.rr === 'neighbor' && variant % 2 === 1) {
    // alternate take: borrow the nearest other recording (<= NEIGHBOR_MAX semitones away)
    const alt = neighborZone(pool, zone, m, NEIGHBOR_MAX);
    if (alt) zone = alt;
    else micro = true;
  }
  if (micro) {
    cents += MICRO_CENTS;
    gain *= MICRO_GAIN;
  }
  return { zone, midi: m, cents, gain, fold: Math.round((m - midiIn) / 12) };
}

/** nearest zone to pitch m other than `not` within maxD semitones (same pool), or null */
function neighborZone(pool: ZoneDef[], not: ZoneDef, m: number, maxD: number): ZoneDef | null {
  let alt: ZoneDef | null = null;
  let altD = Infinity;
  for (const z of pool) {
    if (z === not || z.o === not.o) continue;
    const d = Math.abs(m - z.p);
    if (d <= maxD && d < altD) {
      altD = d;
      alt = z;
    }
  }
  return alt;
}

/**
 * The recording the right channel plays for `width` instruments: another take of the same
 * velocity layer (two-take sets), else the nearest other recording within 4 semitones, else null
 * (the same zone, detuned a few cents).
 */
function partnerZone(spec: SampledSpec, set: StoredSet, c: Choice, layer: number): ZoneDef | null {
  const zones = set.def.zones;
  const sameLayer = zones.filter((z) => z.l === c.zone.l);
  if (spec.rr === 'set') {
    const other = sameLayer.filter((z) => z.r !== c.zone.r);
    const alt = neighborZone(other, c.zone, c.midi, 1.5);
    if (alt) return alt;
  }
  const pool = sameLayer.filter((z) => z.r === c.zone.r && c.midi >= z.lo - 4 && c.midi <= z.hi + 4);
  void layer;
  // The neighbouring A3 has a prominent bow scrape on the leading tone.
  // Take the second violin from above B3 to match the first violin's attack.
  if (spec.id === 'strings' && c.midi === 59) return neighborZone(pool.filter(z => z.p > c.midi), c.zone, c.midi, 4);
  return neighborZone(pool, c.zone, c.midi, 4);
}

// ---------------------------------------------------------------------------------------------
// Rendering one sample
// ---------------------------------------------------------------------------------------------

/** Unroll n samples of a zone at the set rate from zone position `from` (0 = its start): copies,
 *  wraps the loop, applies the loop decay. */
function unroll(set: StoredSet, z: ZoneDef, c: number, n: number, from = 0): Float32Array {
  const src = set.ch[Math.min(c, set.ch.length - 1)];
  const out = new Float32Array(n);
  const k = set.k;
  const o = z.o + from;
  const looped = z.ls !== undefined && z.le !== undefined && z.le - z.ls > 16;
  if (!looped) {
    const m = Math.min(n, z.n - from, src.length - o);
    for (let i = 0; i < m; i++) out[i] = src[o + i] * k;
    return out;
  }
  // positions below relative to the read start (from <= ls)
  const ls = (z.ls as number) - from;
  const le = (z.le as number) - from;
  const L = le - ls;
  const head = Math.min(n, le);
  for (let i = 0; i < head; i++) out[i] = src[o + i] * k;
  // decaying loop: per-sample factor (dB/s at the set rate)
  const dk = z.dec ? Math.pow(10, z.dec / 20 / set.sr) : 1;
  if (dk !== 1) {
    let g = 1;
    for (let i = ls; i < head; i++) {
      out[i] *= g;
      g *= dk;
    }
    let p = ls;
    for (let i = head; i < n; i++) {
      out[i] = src[o + p] * k * g;
      g *= dk;
      if (++p >= le) p = ls;
      if (g < 1e-4) break; // -80 dB: silence
    }
  } else {
    let p = ls;
    for (let i = head; i < n; i++) {
      out[i] = src[o + p] * k;
      if (++p >= le) p = ls;
    }
    void L;
  }
  return out;
}

/** natural length of a zone in seconds at its own rate (decaying loops: until -60 dB) */
function naturalSec(z: ZoneDef, sr: number): number {
  if (z.ls !== undefined && z.le !== undefined && z.dec) return z.ls / sr + 60 / -z.dec;
  if (z.ls !== undefined && z.le !== undefined) return z.n / sr + 2;
  return z.n / sr;
}

/**
 * Zero-phase anti-alias low-pass for large upward shifts: 63-tap Kaiser-windowed sinc (β 8,
 * stopband ≈ -80 dB). `fc` is the cutoff as a fraction of the sample rate (0..0.5).
 */
const FIR_N = 63;
const firCache = new Map<number, Float32Array>();
function firLowpassInPlace(x: Float32Array, fc: number): void {
  const key = Math.round(fc * 1e5);
  let h = firCache.get(key);
  if (!h) {
    h = new Float32Array(FIR_N);
    const M = (FIR_N - 1) / 2;
    const i0b = bessel0(8);
    let sum = 0;
    for (let k = 0; k < FIR_N; k++) {
      const x0 = k - M;
      const sinc = x0 === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * x0) / (Math.PI * x0);
      const r = x0 / M;
      const v = sinc * (bessel0(8 * Math.sqrt(Math.max(0, 1 - r * r))) / i0b);
      h[k] = v;
      sum += v;
    }
    for (let k = 0; k < FIR_N; k++) h[k] /= sum;
    firCache.set(key, h);
  }
  const n = x.length;
  const M = (FIR_N - 1) / 2;
  const src = x.slice();
  for (let i = 0; i < n; i++) {
    let acc = 0;
    const k0 = Math.max(0, M - i);
    const k1 = Math.min(FIR_N, n - i + M);
    for (let k = k0; k < k1; k++) acc += h[k] * src[i + k - M];
    x[i] = acc;
  }
}

function makeSampledInst(spec: SampledSpec, set: StoredSet): InstDef {
  const gain = Math.pow(10, (spec.gainDb ?? 0) / 20);
  const thresholds = spec.layers ?? [];
  // (only a set with a crescendo roll makes samples per note length)
  const swells = set.def.zones.some(isSwell);
  const def: InstDef & { layerOf(v: number): number } = {
    id: spec.id,
    kind: spec.kind,
    variants: spec.variants ?? 1,
    rrCycle: spec.rrCycle ?? (spec.rr === 'art' ? [0] : undefined),
    release: spec.release,
    ring: spec.ring,
    gate: spec.gate,
    choke: spec.choke,
    shortArt: spec.kind === 'sustain' && spec.short ? spec.short : undefined,
    layerOf(v: number): number {
      let l = 0;
      for (const t of thresholds) if (v >= t) l++;
      return l;
    },
    noteInfo(midi: number, layer: number): { fold: number; shift: number } | null {
      if (spec.unpitched) return null;
      const c = chooseZone(spec, set, midi, 0, layer);
      return c ? { fold: c.fold, shift: c.midi - c.zone.p } : null;
    },
    swellOf(midi: number, variant: number, layer: number): boolean {
      if (!swells) return false;
      const c = chooseZone(spec, set, midi, variant, layer);
      return !!c && isSwell(c.zone);
    },
    make(sr: number, midi: number, variant: number, lenSec: number, layer = 0, art = 0, gateSec = 0): Sample {
      try {
        return renderZone(spec, set, sr, midi, variant, lenSec, layer, gain, art === 1 && !!spec.short, gateSec);
      } catch {
        return { l: new Float32Array(Math.max(1, Math.round(0.05 * sr))), r: null };
      }
    },
  };
  return def;
}

/** a crescendo roll zone (ZoneDef.sw / sd): looped on its peak, the swell before it */
const isSwell = (z: ZoneDef): boolean =>
  z.sw !== undefined && z.sw > 0 && z.sd !== undefined && z.sd < 0 && z.ls !== undefined && z.le !== undefined && z.le - z.ls > 16 && z.sw <= z.ls;

/** fade-in of a roll note entered mid-swell (s): the zone's own entry fade (the build's Cand.fade_in) */
const SWELL_FADE = 0.03;
/** a roll note longer than the swell ends as a shorter one does: its last SWELL_END (s) before the gate end are the
 *  zone's own last SWELL_END before its peak, crossfaded in over the SWELL_XF (s) before them (swellLong) */
const SWELL_END = 0.2;
const SWELL_XF = 0.05;
/** the window (s, centred) the two parts of a longer roll note are matched in loudness over (the build's even_crescendo
 *  measures its swell so) */
const SWELL_WIN = 0.15;

/** The mean K-weighted power (BS.1770: the high shelf, then the RLB high-pass, at `fs`) of `chans` summed over [a, b),
 *  filtered from 0.05 s before a */
function kPower(chans: Float32Array[], a: number, b: number, fs: number): number {
  let K = Math.tan((Math.PI * 1681.974450955533) / fs);
  const Q1 = 0.7071752369554196;
  const vh = Math.pow(10, 3.999843853973347 / 20);
  const vb = Math.pow(vh, 0.4996667741545416);
  let a0 = 1 + K / Q1 + K * K;
  const s0 = (vh + (vb * K) / Q1 + K * K) / a0;
  const s1 = (2 * (K * K - vh)) / a0;
  const s2 = (vh - (vb * K) / Q1 + K * K) / a0;
  const p1 = (2 * (K * K - 1)) / a0;
  const p2 = (1 - K / Q1 + K * K) / a0;
  K = Math.tan((Math.PI * 38.13547087602444) / fs);
  const Q2 = 0.5003270373238773;
  a0 = 1 + K / Q2 + K * K;
  const q1 = (2 * (K * K - 1)) / a0;
  const q2 = (1 - K / Q2 + K * K) / a0;
  const i0 = Math.max(0, a - Math.round(0.05 * fs));
  let acc = 0;
  for (const x of chans) {
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    let u1 = 0;
    let u2 = 0;
    let v1 = 0;
    let v2 = 0;
    for (let i = i0; i < b && i < x.length; i++) {
      const x0 = x[i];
      const u = s0 * x0 + s1 * x1 + s2 * x2 - p1 * y1 - p2 * y2;
      x2 = x1;
      x1 = x0;
      y2 = y1;
      y1 = u;
      const v = u - 2 * u1 + u2 - q1 * v1 - q2 * v2;
      u2 = u1;
      u1 = u;
      v2 = v1;
      v1 = v;
      if (i >= a) acc += v * v;
    }
  }
  return b > a ? acc / (b - a) : 0;
}

/**
 * A roll note longer than the swell (`gSrc` zone samples from its beat to its gate end; `tmps`: the zone unrolled from
 * its start, per channel, changed in place). Played on from its start, the zone would reach its peak (the loop start)
 * gSrc - sw before the gate end and then hold it, its level swinging by about 1.5 dB over the loop: wherever the gate
 * ended in that loop, a note would end louder or softer than a shorter one, and be louder before its end. So the zone
 * delayed by d = gSrc - sw, whose peak lands on the gate end, takes over, crossfaded in over the SWELL_XF that end
 * SWELL_END before the gate end (at constant power for the two parts' correlation there): the note's last SWELL_END,
 * its peak and the release after it are those of every shorter note. In front of them a gain ramp slows the swell, and
 * the held peak it goes on into: the line (dB) from sd at the beat to the later part's level at the middle of the
 * crossfade, less the zone's own even growth (sd·(1 - t/sw) up to the peak, 0 dB in the held peak), the earlier part
 * there at the later one's loudness (K-weighted over SWELL_WIN, centred), then held through the crossfade.
 */
function swellLong(set: StoredSet, z: ZoneDef, tmps: Float32Array[], gSrc: number, pitchRatio: number): void {
  const sw = z.sw as number;
  const sd = z.sd as number;
  const ls = z.ls as number;
  const pre = z.pre;
  const d = Math.round(gSrc - sw);
  const fs = set.sr * pitchRatio; // zone samples per second as played
  let s = Math.round(SWELL_END * fs);
  let xf = Math.max(8, Math.round(SWELL_XF * fs));
  // (a swell too short for them: both shortened alike)
  const room = ls - pre - 1;
  if (s + xf > room) {
    const f = room / (s + xf);
    s = Math.floor(s * f);
    xf = Math.max(1, Math.floor(xf * f));
  }
  const b0 = ls - s - xf; // zone position the later part's crossfade starts at
  const c0 = b0 + d; // ... and its read index
  const n = tmps[0].length;
  if (d < 1 || b0 <= pre || c0 >= n) return;
  // the two parts' loudness where the crossfade is half way (K-weighted, over SWELL_WIN centred there), before anything
  // changes: up to the peak the later part is the zone itself (from b0 on)
  const h = Math.max(1, Math.round((SWELL_WIN / 2) * fs));
  const xh = xf >> 1;
  const cm = c0 + xh;
  const bm = b0 + xh;
  const m = Math.min(c0 + xf, n);
  const ea = kPower(tmps, cm - h, cm + h, fs);
  const eb = kPower(tmps, bm - h, bm + h, fs);
  // the ramp (dB by zone sample after the beat t): the line from sd at the beat to where the later part is at the
  // crossfade's middle, less the zone's own even growth (sd·(1 - t/sw) up to the peak, 0 dB in the held peak) — the two
  // parts there at the same loudness (K-weighted over SWELL_WIN, centred) — then held through the crossfade
  const own = (t: number): number => (t < sw ? sd * (1 - t / sw) : 0);
  const end = ea > 0 && eb > 0 ? 10 * Math.log10(eb / ea) : 0;
  const um = cm - pre;
  const top = own(um) + end;
  for (let i = pre + 1; i < m; i++) {
    const g = Math.pow(10, (i < cm ? sd + ((top - sd) * (i - pre)) / um - own(i - pre) : end) / 20);
    for (const a of tmps) a[i] *= g;
  }
  const bs = tmps.map((_, c) => unroll(set, z, c, n - c0, b0));
  const nx = m - c0;
  let pa = 0;
  let pb = 0;
  let pab = 0;
  for (let c = 0; c < tmps.length; c++)
    for (let j = 0; j < nx; j++) {
      const x = tmps[c][c0 + j];
      const y = bs[c][j];
      pa += x * x;
      pb += y * y;
      pab += x * y;
    }
  const rho = pa > 0 && pb > 0 ? clamp(pab / Math.sqrt(pa * pb), -1, 1) : 0;
  for (let c = 0; c < tmps.length; c++) {
    const a = tmps[c];
    const b = bs[c];
    for (let j = 0; j < nx; j++) {
      const gi = Math.sin((0.5 * Math.PI * (j + 0.5)) / xf);
      const go = -rho * gi + Math.sqrt(Math.max(0, 1 - gi * gi * (1 - rho * rho)));
      a[c0 + j] = go * a[c0 + j] + gi * b[j];
    }
    if (nx === xf) a.set(b.subarray(xf), c0 + xf);
  }
}

interface Rendered {
  chans: Float32Array[];
  /** output samples before the onset */
  pre: number;
  /** output sample the gate counts from (ZoneDef.ga) */
  ga: number;
  /** output sample where the primary take's zone starts (two takes summed) */
  take0?: number;
  /** the ringing recording was longer than maxLen (gets a long fade instead of a cut) */
  truncated: boolean;
}

/** Resample one zone to the output rate/pitch: unroll (loop/decay), band-limit, sinc-resample.
 *  short: the short articulation (sustained zones): enter at the loop start with a fast fade-in.
 *  gateSec: a crescendo roll (ZoneDef.sw) made for a note of that gate, so that its gate ends on the roll's peak: a
 *  note no longer than the swell entered sw - gate after the zone's start (the zone's pre-roll and a SWELL_FADE fade-in
 *  in front of its beat, as at the zone's own start), a longer one played from the start and spliced (swellLong);
 *  0 = the whole zone as built. */
function renderOne(spec: SampledSpec, set: StoredSet, z: ZoneDef, midi: number, cents: number, sr: number, lenSec: number, g: number, short = false, gateSec = 0): Rendered {
  const shift = (spec.unpitched ? 0 : midi - z.p) + cents / 100;
  const pitchRatio = Math.pow(2, shift / 12);
  const inc = (pitchRatio * set.sr) / sr; // source samples per output sample
  const looped = z.ls !== undefined && z.le !== undefined && z.le - z.ls > 16;
  if (short && looped) return renderShort(set, z, midi, pitchRatio, inc, sr, lenSec, g);
  // (the gate in zone samples: output samples × inc)
  const gSrc = gateSec > 0 && isSwell(z) ? gateSec * sr * inc : 0;
  const long = gSrc > 0 && gSrc >= (z.sw as number) + 0.5;
  const from = gSrc > 0 && !long ? Math.max(0, Math.round((z.sw as number) - gSrc)) : 0;
  const nFin = from > 0 ? Math.max(8, Math.round(SWELL_FADE * set.sr * pitchRatio)) : 0;
  const preOut = Math.round(z.pre / inc);
  // output length: requested (plus the pre-roll), or the natural ring capped by maxLen
  const natural = naturalSec(z, set.sr) / pitchRatio;
  let sec = lenSec > 0 ? lenSec : natural;
  let truncated = false;
  if (spec.maxLen && sec > spec.maxLen) {
    sec = spec.maxLen;
    truncated = natural > spec.maxLen;
  }
  if (lenSec <= 0 && z.ls === undefined) sec = Math.min(sec, natural);
  const nOut = Math.max(16, preOut + Math.round(sec * sr));
  const nSrc = Math.ceil(nOut * inc) + TAPS + 2;
  const chans: Float32Array[] = [];
  // a roll note longer than the swell: every channel at once (its splice matches their power together)
  const spliced = long ? set.ch.map((_, c) => unroll(set, z, c, nSrc, 0)) : null;
  if (spliced) swellLong(set, z, spliced, gSrc, pitchRatio);
  for (let c = 0; c < set.ch.length; c++) {
    const tmp = spliced ? spliced[c] : unroll(set, z, c, nSrc, from);
    // a slow swell entered late (sustained pre-roll cap): its kept build-up fades in
    if (z.fi && !from) for (let i = 0; i < z.fi && i < tmp.length; i++) tmp[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (i + 0.5)) / z.fi);
    // a roll note entered mid-swell: fades in like the zone's own start (its beat z.pre into the read)
    for (let i = 0; i < nFin && i < tmp.length; i++) tmp[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (i + 0.5)) / nFin);
    // shifting up so far that source content would land above the output Nyquist: band-limit first
    if (inc > 0.98) firLowpassInPlace(tmp, 0.46 / inc);
    // margin of HALF-1 zeros before the data so tap 0 can reach index -3
    const padded = new Float32Array(tmp.length + TAPS);
    padded.set(tmp, HALF - 1);
    const out = new Float32Array(nOut);
    resampleInto(padded, out, inc, g);
    chans.push(out);
  }
  return { chans, pre: preOut, ga: z.ga !== undefined ? Math.round(z.ga / inc) : preOut, truncated };
}

/** The short articulation of a sustained zone: the recording entered at its loop start — the steady
 *  sustain the zone was normalised on, so a short note sits at the level of a long note's sustain —
 *  with a raised-cosine fade-in of max(10 ms, one period) <= 25 ms; the beat sits 30 % into the fade
 *  (where it reaches about -10 dB). */
function renderShort(set: StoredSet, z: ZoneDef, midi: number, pitchRatio: number, inc: number, sr: number, lenSec: number, g: number): Rendered {
  const from = z.ls as number;
  const fadeSec = Math.min(0.025, Math.max(0.01, 1 / (440 * Math.pow(2, (midi - 69) / 12))));
  const nFade = Math.max(8, Math.round(fadeSec * set.sr * pitchRatio)); // source samples
  const preOut = Math.round((0.3 * nFade) / inc);
  const nOut = Math.max(16, preOut + Math.round(Math.max(lenSec, 0.1) * sr));
  const nSrc = Math.ceil(nOut * inc) + TAPS + 2;
  const chans: Float32Array[] = [];
  for (let c = 0; c < set.ch.length; c++) {
    const tmp = unroll(set, z, c, nSrc, from);
    for (let i = 0; i < nFade && i < tmp.length; i++) tmp[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (i + 0.5)) / nFade);
    if (inc > 0.98) firLowpassInPlace(tmp, 0.46 / inc);
    const padded = new Float32Array(tmp.length + TAPS);
    padded.set(tmp, HALF - 1);
    const out = new Float32Array(nOut);
    resampleInto(padded, out, inc, g);
    chans.push(out);
  }
  return { chans, pre: preOut, ga: preOut, truncated: false };
}

/** Where two takes summed for `width` start (output samples) and the beat and gate anchor of their sum. */
interface TakesAlign {
  offA: number;
  offB: number;
  pre: number;
  ga: number;
}

/**
 * Two takes summed for `width`, aligned on their beats — each take's perceptual onset (one ensemble attack: two takes
 * of one note started 15 ms apart are a flam) — and take b then moved `d` output samples later (takesShift: a fraction
 * of a period, so their attacks do not cancel). The sum's beat is the mean of the takes' (renderZone places it on the
 * sum's onset), its gate anchor the mean of theirs (a note keeps the length the songs were written against; sustained
 * notes keep the loudness they were balanced with, takesLoudness).
 */
function alignTakes(a: Rendered, b: Rendered, d = 0): TakesAlign {
  const rel = a.pre - b.pre + d; // where b starts re a
  const offA = Math.max(0, -rel);
  const offB = Math.max(0, rel);
  return { offA, offB, pre: Math.round((offA + a.pre + offB + b.pre) / 2), ga: Math.round((offA + a.ga + offB + b.ga) / 2) };
}

/** Reusable buffers for the analysis of one note, by slot (it runs synchronously: what a slot holds is never kept
 *  past the call that took it, nor read before that call wrote it); one longer than SCRATCH_MAX elements is made for
 *  the call alone. They grow to about 1.5 MB over a render and are let go once its samples are made (releaseScratch) */
const SCRATCH_MAX = 1 << 15;
const scratch64: Float64Array[] = [];
const scratch32: Float32Array[] = [];
const scratchI32: Int32Array[] = [];

/** Let the analysis buffers go (render.ts, once a render's samples are made): between renders a worker keeps only the
 *  note analyses (NoteAnalysis); the next render makes its buffers anew (2-3 MB of allocations, against the tens of
 *  MB of samples it makes) */
export function releaseScratch(): void {
  scratch64.length = 0;
  scratch32.length = 0;
  scratchI32.length = 0;
}
function f64(slot: number, n: number): Float64Array {
  const b = scratch64[slot];
  if (b && b.length >= n) return b;
  if (n > SCRATCH_MAX) return new Float64Array(n);
  const c = new Float64Array(Math.min(SCRATCH_MAX, Math.max(n, b ? Math.ceil(b.length * 1.25) : 0)));
  scratch64[slot] = c;
  return c;
}
function f32(slot: number, n: number): Float32Array {
  const b = scratch32[slot];
  if (b && b.length >= n) return b;
  if (n > SCRATCH_MAX) return new Float32Array(n);
  const c = new Float32Array(Math.min(SCRATCH_MAX, Math.max(n, b ? Math.ceil(b.length * 1.25) : 0)));
  scratch32[slot] = c;
  return c;
}
function i32(slot: number, n: number): Int32Array {
  const b = scratchI32[slot];
  if (b && b.length >= n) return b;
  if (n > SCRATCH_MAX) return new Int32Array(n);
  const c = new Int32Array(Math.min(SCRATCH_MAX, Math.max(n, b ? Math.ceil(b.length * 1.25) : 0)));
  scratchI32[slot] = c;
  return c;
}

/** furthest two takes of a sustained `width` note are moved apart from their beats (s; and at most half a period) */
const TAKES_SHIFT_MAX = 0.003;
/** the stretch around the beat (s before, s after) over which the takes' sum must rise with their power sum, and the
 *  body after it (to s after the beat) where a hole counts this much (a notch 80 ms into a swell is heard too) */
const TAKES_FROM = 0.01;
const TAKES_ATTACK = 0.05;
const TAKES_BODY = 0.15;
const TAKES_BODY_W = 0.5;
/** (only where the power sum is within this of its maximum, dB) */
const TAKES_FLOOR_DB = -25;

/**
 * Two recordings of one note played at one pitch are coherent through their attack: what a centred note plays — their
 * sum — rises with their power sum (the takes' own envelopes added) only where their partials meet near quadrature; in
 * phase it overshoots by up to 3 dB, in anti-phase it stalls up to 10 dB under it for tens of ms (a note heard 20-30 ms
 * late, a notch in its attack). The relative phase is set by how far apart the takes start: within half a period every
 * relation of the partials occurs once. Returns the shift d of take b (output samples, |d| <= min(half a period,
 * TAKES_SHIFT_MAX); 0 = on their beats) at which the sum's envelope (trailing max(5 ms, one period), 1 ms steps) from
 * TAKES_FROM before the beat to TAKES_ATTACK after it — and, at half weight, on to TAKES_BODY — stays closest to their
 * power sum's, each in dB re its own maximum over the onset rule's window (the first 0.5 s after the beat): the
 * largest difference, where the power sum is within TAKES_FLOOR_DB of its maximum; the smaller shift where two are
 * within 0.05 dB.
 */
function takesShift(a: Rendered, b: Rendered, period: number, sr: number): number {
  if (!(period > 0)) return 0;
  const D = Math.min(Math.round(TAKES_SHIFT_MAX * sr), Math.floor(period / 2));
  if (D < 1) return 0;
  const step = Math.max(1, Math.floor(period / 64));
  const nd = Math.floor(D / step);
  const xa = a.chans[0];
  const xb = b.chans[0];
  const al = alignTakes(a, b, 0);
  const blk = Math.max(1, Math.round(0.001 * sr));
  const wb = Math.max(1, Math.round(Math.max(0.005 * sr, period) / blk));
  // the frame: a starts at FA, b (on the beats) at FB, both D samples into it (b moves by -D..D)
  const FA = al.offA + D;
  const FB = al.offB + D;
  const beat = al.pre + D;
  const lookB = Math.round((ONSET_LOOK * sr) / blk);
  const qBeat = Math.floor(beat / blk);
  const nb = qBeat + lookB + 1;
  const n = nb * blk;
  // b matched to a's power over the frame (as measuredTakes matches them)
  const nbx = Math.min(xb.length, n);
  const cb = f64(0, nbx + 1);
  cb[0] = 0;
  for (let i = 0; i < nbx; i++) cb[i + 1] = cb[i] + xb[i] * xb[i];
  const pa = f64(1, nb);
  let sa = 0;
  for (let q = 0; q < nb; q++) {
    let acc = 0;
    for (let i = Math.max(q * blk, FA), e = Math.min((q + 1) * blk, FA + xa.length); i < e; i++) acc += xa[i - FA] * xa[i - FA];
    pa[q] = acc;
    sa += acc;
  }
  const sb = cb[Math.max(0, Math.min(nbx, n - FB))] - cb[Math.max(0, Math.min(nbx, -FB))];
  if (!(sa > 0) || !(sb > 0)) return 0;
  const k = Math.sqrt(sa / sb);
  const k2 = k * k;
  const from = Math.max(0, qBeat - Math.round((TAKES_FROM * sr) / blk));
  const to = Math.min(nb - 1, qBeat + Math.round((TAKES_ATTACK * sr) / blk));
  const to2 = Math.min(nb - 1, qBeat + Math.round((TAKES_BODY * sr) / blk));
  const floor = Math.pow(10, TAKES_FLOOR_DB / 10);
  // the shifts in the order 0, +s, -s, +2s, ..: a larger one only where it is better by more than 0.05 dB
  const nc = 2 * nd + 1;
  const obs = new Int32Array(nc); // b's start in the frame, per shift
  for (let j = 0; j < nc; j++) obs[j] = FB + (j & 1 ? (j + 1) >> 1 : -(j >> 1)) * step;
  // the cross term of a and b per 1 ms block and shift: X[j * nb + q] = the sum of a·b over the block (past the body
  // window, of which only the maximum is read, every 4th product, times 4) — four shifts per pass over a block, each
  // summed in the same order as alone
  const X = f64(2, nc * nb);
  const aEnd = FA + xa.length;
  for (let q = 0; q < nb; q++) {
    const q0 = q * blk;
    const q1 = q0 + blk;
    const dec = q > to2 ? 4 : 1;
    let j = 0;
    if (q0 >= FA && q1 <= aEnd)
      for (; j + 3 < nc; j += 4) {
        const o0 = obs[j];
        const o1 = obs[j + 1];
        const o2 = obs[j + 2];
        const o3 = obs[j + 3];
        // (the four shifts read b over the whole block: else each alone below)
        if (q0 < Math.max(o0, o1, o2, o3) || q1 > Math.min(o0, o1, o2, o3) + xb.length) break;
        let s0 = 0;
        let s1 = 0;
        let s2 = 0;
        let s3 = 0;
        for (let i = q0; i < q1; i += dec) {
          const v = xa[i - FA];
          s0 += v * xb[i - o0];
          s1 += v * xb[i - o1];
          s2 += v * xb[i - o2];
          s3 += v * xb[i - o3];
        }
        X[j * nb + q] = s0 * dec;
        X[(j + 1) * nb + q] = s1 * dec;
        X[(j + 2) * nb + q] = s2 * dec;
        X[(j + 3) * nb + q] = s3 * dec;
      }
    for (; j < nc; j++) {
      const ob = obs[j];
      let x = 0;
      for (let i = Math.max(q0, FA, ob), e = Math.min(q1, aEnd, ob + xb.length); i < e; i += dec) x += xa[i - FA] * xb[i - ob];
      X[j * nb + q] = x * dec;
    }
  }
  const coh = f64(3, nb);
  const pow = f64(4, nb);
  const cq = f64(5, nb);
  const pq = f64(6, nb);
  let best = 0;
  let bestDev = Infinity;
  for (let j = 0; j < nc; j++) {
    const ob = obs[j];
    const xj = j * nb;
    // per 1 ms block: the power sum and the coherent sum (a + k b)^2, then their trailing windows
    let cw = 0;
    let pw = 0;
    for (let q = 0; q < nb; q++) {
      const q0 = q * blk;
      const p = pa[q] + k2 * (cb[Math.max(0, Math.min(nbx, q0 + blk - ob))] - cb[Math.max(0, Math.min(nbx, q0 - ob))]);
      pq[q] = p;
      cq[q] = p + 2 * k * X[xj + q];
      pw += p;
      cw += cq[q];
      if (q >= wb) {
        pw -= pq[q - wb];
        cw -= cq[q - wb];
      }
      pow[q] = pw;
      coh[q] = cw;
    }
    let mc = 0;
    let mp = 0;
    for (let q = qBeat; q < nb; q++) {
      if (coh[q] > mc) mc = coh[q];
      if (pow[q] > mp) mp = pow[q];
    }
    if (!(mc > 0) || !(mp > 0)) continue;
    let dev = 0;
    // (the ratio of a block whose difference cannot reach dev — well inside the band it gives, by a margin far above
    // the rounding of log10 and pow — needs no log10: the band, for either weight, is renewed as dev grows)
    let r1lo = 1;
    let r1hi = 1;
    let r2lo = 1;
    let r2hi = 1;
    for (let q = from; q <= Math.max(to, to2); q++) {
      if (pow[q] < mp * floor) continue;
      const r = (Math.max(coh[q], mc * 1e-6) * mp) / (pow[q] * mc);
      if (q > to ? r > r2lo && r < r2hi : r > r1lo && r < r1hi) continue;
      const x = Math.abs(10 * Math.log10(r)) * (q > to ? TAKES_BODY_W : 1);
      if (x > dev) {
        dev = x;
        r1hi = Math.pow(10, dev / 10) * (1 - 1e-9);
        r1lo = 1 / r1hi;
        r2hi = Math.pow(10, dev / (10 * TAKES_BODY_W)) * (1 - 1e-9);
        r2lo = 1 / r2hi;
      }
    }
    if (dev < bestDev - 0.05) {
      best = ob - FB;
      bestDev = dev;
    }
  }
  return best;
}

/**
 * Mono sets with `width`: the left channel plays the chosen recording, the right one another take
 * or the neighbouring recording at the same pitch (where alignTakes puts them); rotated to the target
 * correlation and normalised to the power of one channel (a centred note keeps its loudness).
 */
function widen(a: Rendered, b: Rendered, width: number, al: TakesAlign): Rendered {
  const n = Math.max(a.chans[0].length + al.offA, b.chans[0].length + al.offB);
  const xl = f32(1, n);
  const xr = f32(2, n);
  xl.fill(0, 0, al.offA);
  xl.set(a.chans[0], al.offA);
  xl.fill(0, al.offA + a.chans[0].length, n);
  xr.fill(0, 0, al.offB);
  xr.set(b.chans[0], al.offB);
  xr.fill(0, al.offB + b.chans[0].length, n);
  const th = Math.asin(clamp(width, 0, 1)) / 2;
  const c = Math.cos(th);
  const s = Math.sin(th);
  // keep the power of the primary take: correlated takes (the detuned fallback) sum louder
  let pl = 0;
  let pr = 0;
  let plr = 0;
  for (let i = 0; i < n; i += 4) {
    pl += xl[i] * xl[i];
    pr += xr[i] * xr[i];
    plr += xl[i] * xr[i];
  }
  const kr = pr > 0 ? Math.sqrt(pl / pr) : 0; // right take scaled to the left one's power
  const rho = pl > 0 && pr > 0 ? plr / Math.sqrt(pl * pr) : 0;
  const norm = 1 / Math.sqrt(Math.max(1e-6, c * c + s * s + 2 * c * s * rho));
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const cl = c * norm;
  const sl = s * norm;
  for (let i = 0; i < n; i++) {
    const l = xl[i];
    const r = xr[i] * kr;
    L[i] = cl * l + sl * r;
    R[i] = cl * r + sl * l;
  }
  return { chans: [L, R], pre: al.pre, ga: al.ga, take0: al.offA, truncated: a.truncated || b.truncated };
}

/** furthest the loudness of two takes summed is corrected (dB) */
const TAKES_GAIN_MAX = 6;
/** the note energies takesLoudness keeps: every this many output samples (linear in between — the energy of a note
 *  cut at t changes by about the local power per sample, so the gain is exact to far below 0.01 dB) */
const GAIN_GRID = 64;

/**
 * The energy of a note cut at t (everything before it, then the release decay: power factor k2 per sample) for t on
 * a grid of GAIN_GRID samples up to the end n (the last point at n: the whole note), from its power p[0..n): E[q] =
 * the release tail from qG on (k2·(p[i] + the tail after it), summed back from the end) plus everything before qG
 * (summed from the start), E[Q] = the whole note's. takesEnergies makes four at once.
 */
/** A grid of note energies (takesEnergies) read at `cut` (linear between its grid points) */
function energyAt(E: Float64Array, n: number, cut: number): number {
  const j = Math.max(0, Math.min(n, cut));
  const q = Math.min(E.length - 2, Math.floor(j / GAIN_GRID));
  const x0 = q * GAIN_GRID;
  const x1 = Math.min(n, x0 + GAIN_GRID);
  return x1 > x0 ? E[q] + ((j - x0) / (x1 - x0)) * (E[q + 1] - E[q]) : E[q];
}

/** The energies of a note cut anywhere: the pair as widen() plays it, and the reference — the takes aligned on their
 *  gate anchors, normalised as widen() normalises them (takesLoudness) — each as its stereo power (what the dry mix
 *  carries) and as its mid ((L + R) / 2: what the reverb send carries). The four powers are made sample by sample as a
 *  Float32Array would hold them (rounded to float32), each summed on its own exactly as alone, the four side by side;
 *  past the end of the shorter of the two notes its powers are 0 (its sums unchanged there) */
function takesEnergies(a: Rendered, b: Rendered, w: Rendered, width: number, k2: number): { En: Float64Array; Mn: Float64Array; n: number; Ea: Float64Array; Ma: Float64Array; m: number; A0: number } {
  const th = Math.asin(clamp(width, 0, 1)) / 2;
  const c = Math.cos(th);
  const s = Math.sin(th);
  const L = w.chans[0];
  const R = w.chans[1];
  const n = L.length;
  const A0 = Math.max(a.ga, b.ga);
  const oA = A0 - a.ga;
  const oB = A0 - b.ga;
  const xa = a.chans[0];
  const xb = b.chans[0];
  const aEnd = oA + xa.length;
  const bEnd = oB + xb.length;
  const m = Math.max(aEnd, bEnd);
  // the takes on their gate anchors: a from oA, b from oB (zero outside)
  let pl = 0;
  let pr = 0;
  let plr = 0;
  for (let i = 0; i < m; i += 4) {
    const u = i >= oA && i < aEnd ? xa[i - oA] : 0;
    const v = i >= oB && i < bEnd ? xb[i - oB] : 0;
    pl += u * u;
    pr += v * v;
    plr += u * v;
  }
  const kr = pr > 0 ? Math.sqrt(pl / pr) : 0;
  const rho = pl > 0 && pr > 0 ? plr / Math.sqrt(pl * pr) : 0;
  const nn = 1 / Math.max(1e-6, c * c + s * s + 2 * c * s * rho);
  const cs2 = c * c + s * s;
  const cs4 = 4 * c * s;
  const hm = 0.25 * (c + s) * (c + s) * nn;
  const G = GAIN_GRID;
  const N = Math.max(n, m);
  const Qn = Math.ceil(n / G);
  const Qm = Math.ceil(m / G);
  const QN = Math.ceil(N / G);
  const En = new Float64Array(Qn + 1);
  const Mn = new Float64Array(Qn + 1);
  const Ea = new Float64Array(Qm + 1);
  const Ma = new Float64Array(Qm + 1);
  const fr = Math.fround;
  // (where both notes and both takes are there: blocks wholly inside need no checks)
  const lo = Math.max(oA, oB);
  const hi = Math.min(n, m, aEnd, bEnd);
  // the release tails, summed back from the end
  let t1 = 0;
  let t2 = 0;
  let t3 = 0;
  let t4 = 0;
  for (let q = QN - 1; q >= 0; q--) {
    const e = q * G;
    const top = Math.min(N, e + G);
    if (e >= lo && top <= hi) {
      for (let i = top - 1; i >= e; i--) {
        const l = L[i];
        const r = R[i];
        const u = xa[i - oA];
        const v = xb[i - oB] * kr;
        const t = u + v;
        t1 = k2 * (fr(l * l + r * r) + t1);
        t2 = k2 * (fr(0.25 * (l + r) * (l + r)) + t2);
        t3 = k2 * (fr(nn * (cs2 * (u * u + v * v) + cs4 * u * v)) + t3);
        t4 = k2 * (fr(hm * t * t) + t4);
      }
    } else {
      for (let i = top - 1; i >= e; i--) {
        let p1 = 0;
        let p2 = 0;
        let p3 = 0;
        let p4 = 0;
        if (i < n) {
          const l = L[i];
          const r = R[i];
          p1 = fr(l * l + r * r);
          p2 = fr(0.25 * (l + r) * (l + r));
        }
        if (i < m) {
          const u = i >= oA && i < aEnd ? xa[i - oA] : 0;
          const v = (i >= oB && i < bEnd ? xb[i - oB] : 0) * kr;
          p3 = fr(nn * (cs2 * (u * u + v * v) + cs4 * u * v));
          const t = u + v;
          p4 = fr(hm * t * t);
        }
        t1 = k2 * (p1 + t1);
        t2 = k2 * (p2 + t2);
        t3 = k2 * (p3 + t3);
        t4 = k2 * (p4 + t4);
      }
    }
    if (q < Qn) {
      En[q] = t1;
      Mn[q] = t2;
    }
    if (q < Qm) {
      Ea[q] = t3;
      Ma[q] = t4;
    }
  }
  // everything before each grid point, summed from the start
  let h1 = 0;
  let h2 = 0;
  let h3 = 0;
  let h4 = 0;
  for (let q = 0; q < QN; q++) {
    if (q < Qn) {
      En[q] += h1;
      Mn[q] += h2;
    }
    if (q < Qm) {
      Ea[q] += h3;
      Ma[q] += h4;
    }
    const b0 = q * G;
    const top = Math.min(N, b0 + G);
    if (b0 >= lo && top <= hi) {
      for (let i = b0; i < top; i++) {
        const l = L[i];
        const r = R[i];
        const u = xa[i - oA];
        const v = xb[i - oB] * kr;
        const t = u + v;
        h1 += fr(l * l + r * r);
        h2 += fr(0.25 * (l + r) * (l + r));
        h3 += fr(nn * (cs2 * (u * u + v * v) + cs4 * u * v));
        h4 += fr(hm * t * t);
      }
      continue;
    }
    for (let i = b0; i < top; i++) {
      if (i < n) {
        const l = L[i];
        const r = R[i];
        h1 += fr(l * l + r * r);
        h2 += fr(0.25 * (l + r) * (l + r));
      }
      if (i < m) {
        const u = i >= oA && i < aEnd ? xa[i - oA] : 0;
        const v = (i >= oB && i < bEnd ? xb[i - oB] : 0) * kr;
        h3 += fr(nn * (cs2 * (u * u + v * v) + cs4 * u * v));
        const t = u + v;
        h4 += fr(hm * t * t);
      }
    }
  }
  En[Qn] = h1;
  Mn[Qn] = h2;
  Ea[Qm] = h3;
  Ma[Qm] = h4;
  return { En, Mn, n, Ea, Ma, m, A0 };
}

/**
 * Two takes summed for a sustained `width` set (widen(): on their beats, takesShift apart): the loudness the songs were
 * balanced with is that of the takes aligned on their gate anchors — two coherent recordings sum louder or softer by
 * up to ~3 dB with their relative offset (the attack's partial cancellation or reinforcement), note by note.
 * Returns gate (output samples) → the gains that give a note gated there (then released, time constant `release`)
 * the energy it has with the takes aligned on their anchors, both counted from their gate anchors: `dry` its stereo
 * energy, `send` (the reverb send: the mid) its mid's — one gain each per note, so the envelope — the attack where
 * the takes now start together — is kept. Keeps only the energies on their grid (takesEnergies).
 */
function takesLoudness(a: Rendered, b: Rendered, w: Rendered, width: number, release: number, sr: number): Gains {
  const k2 = Math.exp(-2 / (Math.max(0.001, release) * sr));
  const { En, Mn, n, Ea, Ma, m, A0 } = takesEnergies(a, b, w, width, k2);
  return { dry: gainOfEnergies(En, n, Ea, m, w.ga, A0), send: gainOfEnergies(Mn, n, Ma, m, w.ga, A0), bytes: En.byteLength + Mn.byteLength + Ea.byteLength + Ma.byteLength + 512 };
}

function gainOfEnergies(En: Float64Array, n: number, Ea: Float64Array, m: number, wga: number, A0: number): (gate: number) => number {
  const gmax = Math.pow(10, TAKES_GAIN_MAX / 20);
  // (two readings of the grids per note: nothing to keep per gate — kept across renders with the note's analysis, the
  // function holds the grids alone)
  return (gate: number): number => {
    const g0 = Math.max(1, Math.round(gate));
    const e1 = energyAt(En, n, wga + g0);
    const e0 = energyAt(Ea, m, A0 + g0);
    return e1 > 0 && e0 > 0 ? Math.min(gmax, Math.max(1 / gmax, Math.sqrt(e0 / e1))) : 1;
  };
}

/** furthest the summed takes' onset may move the beat from the takes' own (s): spread attacks (strStab) */
const SUM_ONSET_MAX = 0.025;
/** furthest a short note's own onset may sit from the whole note's (s): a take whose bow noise
 *  builds up for 30-40 ms before its main rise sounds, cut short, mostly that build-up */
const SHORT_ONSET_MAX = 0.045;
/** release tail the mixer plays after the gate, in time constants (render.ts TAIL_TAU) */
const MIX_TAIL_TAU = 3.6;

/**
 * Onset (sample index) of what a centred note plays — the mono sum of the channels — as the mixer
 * plays it: full level up to `cut` (the gate end; Infinity = the whole sample), then the release
 * decay (factor k per sample) for `tail` samples. The onset is the first point where the RMS over
 * the preceding 5 ms comes within 10 dB of its maximum over the note (at most 0.5 s after `pre`):
 * the perceptual onset of a spread attack (strStab), measured on what is heard.
 */
function heardOnset(chans: Float32Array[], sr: number, pre: number, cut = Infinity, k = 1, tail = 0): number {
  const n = Math.min(chans[0].length, pre + Math.round(0.5 * sr), cut + tail);
  const W = Math.max(1, Math.round(0.005 * sr));
  const cs = new Float64Array(n + 1);
  const inv = 1 / chans.length;
  let env = 1;
  for (let i = 0; i < n; i++) {
    if (i >= cut) env *= k;
    let v = 0;
    for (const c of chans) v += c[i];
    v *= inv * env;
    cs[i + 1] = cs[i] + v * v;
  }
  // trailing window [t - W, t): the onset is the first t where it reaches the threshold
  let pk = 0;
  for (let t = 1; t <= n; t++) pk = Math.max(pk, cs[t] - cs[Math.max(0, t - W)]);
  if (pk <= 0) return pre;
  const thr = pk * 0.1; // power: -10 dB
  let t = 1;
  while (t < n && cs[t] - cs[Math.max(0, t - W)] < thr) t++;
  return t;
}

// Perceptual onset of a sustained note: the same criterion as the bank build (scripts/audio/instrument_dsp.py
// perceptual_onset, build_instruments.sustain_beat), here for what a note plays where that differs from the bank's
// single take — two takes summed for `width`, a voicing's tone filters, a short note — and for the checks.
const ONSET_DB = -10;
const ONSET_LOOK = 0.5;
/** a beat never sits lower than this (dB re the note's maximum) on a climb */
const FLOOR_DB = -15;
/** the beat at most this long (s) after the -15 dB point (a slow climb, a creep below -10 dB) */
const RISE_MAX = 0.015;
/** dB per ms: an envelope that climbs its last X dB below the threshold slower than this dwells */
const DWELL_SLOPE = 0.1;
const DWELL_X = [1.5, 2, 3, 4, 5, 6, 8, 10];
const DWELL_BLEND0 = 0.75;
const DWELL_BLEND1 = 1.5;
/** a real attack onto a plateau: looked for from where the envelope first gets within this of its maximum
 *  (dB), it climbed ATTACK_RISE0..1 dB over the ATTACK_WIN (s) before its climb stalls (less than
 *  ATTACK_SETTLE dB over the next ATTACK_WIN); it crosses -15 dB — or, stalling lower, ATTACK_TOP below where
 *  it stalls — ATTACK_LEAD (s) before the beat */
const ATTACK_FROM = -20;
const ATTACK_WIN = 0.015;
const ATTACK_SETTLE = 3;
const ATTACK_RISE0 = 6;
const ATTACK_RISE1 = 10;
const ATTACK_TOP = 1.5;
const ATTACK_LEAD = RISE_MAX / 2;

/**
 * Power envelope for the perceptual onset of what a centred note plays (the mono sum of `chans`, first
 * `n` samples): e[t - 1] = mean square over max(5 ms, one pitch period) centred where a trailing 5 ms
 * window ending at t is centred (the attack suite's att10 window), silence outside. A window of at
 * least one period reads the envelope of a low note rather than its waveform.
 */
export function onsetPower(chans: Float32Array[], sr: number, n: number, period: number): Float64Array {
  const w5 = Math.max(1, Math.round(0.005 * sr));
  const w = Math.max(w5, Math.round(period));
  const cs = f64(7, n + 1);
  cs[0] = 0;
  const inv = 1 / chans.length;
  if (chans.length === 2) {
    // (what follows, for the two takes summed: each sample as the general loop sums it)
    const [c0, c1] = chans;
    for (let i = 0; i < n; i++) {
      let v = 0;
      if (i < c0.length) v += c0[i];
      if (i < c1.length) v += c1[i];
      v *= inv;
      cs[i + 1] = cs[i] + v * v;
    }
  } else
    for (let i = 0; i < n; i++) {
      let v = 0;
      for (const c of chans) if (i < c.length) v += c[i];
      v *= inv;
      cs[i + 1] = cs[i] + v * v;
    }
  const e = new Float64Array(n);
  const off = (w5 + w) >> 1;
  for (let t = 1; t <= n; t++) {
    const a = Math.min(n, Math.max(0, t - off));
    const b = Math.min(n, Math.max(0, t - off + w));
    e[t - 1] = (cs[b] - cs[a]) / w;
  }
  return e;
}

/**
 * The perceptual onset (sample index: the end of the trailing 5 ms window that reaches it) on the power
 * envelope `e` (onsetPower), from a first guess `pre`: the first point within 10 dB of the maximum over the
 * next 0.5 s (the attack suite's att10 = 0; `top` = a fixed end of the window for the maximum instead, so the
 * result does not depend on how long the sample is), at most RISE_MAX after the -15 dB point — or, for a note
 * that dwells below -10 dB after a real attack (its last X dB, X = 1.5..10, climbed slower than DWELL_SLOPE;
 * the climb out of the build-up rose ATTACK_RISE dB within ATTACK_WIN before it stalled), that attack:
 * ATTACK_LEAD after its -15 dB point (or its top, for an attack that stalls lower), blended in over the dwell
 * ratios DWELL_BLEND0..1 and the rises ATTACK_RISE0..1 (instrument_dsp.perceptual_onset documents the
 * criterion). `w`: how far the beat moved onto the attack (the bank's ZoneDef.dw). `balanced` (SampledSpec.balance):
 * a slow climb's beat at most RISE_MAX / 2 after the mean time it crosses -15..-10 dB instead of RISE_MAX after -15 dB.
 */
export function perceptualOnset(e: Float64Array, sr: number, pre: number, top = 0, balanced = false): { p: number; p10: number; p15: number; dwell: number; w: number } {
  const N = e.length;
  if (N < 2) return { p: pre, p10: pre, p15: pre, dwell: 0, w: 0 };
  const look = Math.round(ONSET_LOOK * sr);
  const firstGe = (thr: number, end: number): number => {
    for (let i = 0; i < end; i++) if (e[i] >= thr) return i + 1;
    return end;
  };
  const maxTo = (end: number): number => {
    let m = 0;
    for (let i = 0; i < end; i++) if (e[i] > m) m = e[i];
    return m;
  };
  let p = Math.max(1, Math.min(Math.round(pre), N));
  // (a fixed window: one maximum, one threshold crossing)
  const fixedM = top > 0 ? maxTo(Math.min(N, top)) : 0;
  let M = 0;
  for (let it = 0; it < 32; it++) {
    const n = top > 0 ? Math.min(N, top) : Math.min(N, p + look);
    M = top > 0 ? fixedM : maxTo(n);
    if (M <= 0) return { p: pre, p10: pre, p15: pre, dwell: 0, w: 0 };
    const q = firstGe(M * Math.pow(10, ONSET_DB / 10), n);
    if (q === p || top > 0) {
      p = q;
      break;
    }
    p = q;
  }
  M = top > 0 ? fixedM : maxTo(Math.min(N, p + look));
  const k = Math.round(ATTACK_WIN * sr);
  const nd = Math.min(N, p + k);
  const dB = new Float64Array(nd);
  for (let i = 0; i < nd; i++) dB[i] = 10 * Math.log10(e[i] / M + 1e-20);
  const firstDb = (thr: number): number => {
    for (let i = 0; i < p; i++) if (dB[i] >= thr) return i + 1;
    return p;
  };
  const p15 = Math.min(p, firstDb(FLOOR_DB));
  let base = Math.min(p, p15 + Math.round(RISE_MAX * sr));
  if (balanced) {
    // (SampledSpec.balance) at most RISE_MAX / 2 after the mean time the climb first reaches the levels -15..-10 dB
    let acc = 0;
    let rmx = -Infinity;
    for (let i = 0; i < p; i++)
      if (dB[i] > rmx) {
        acc += (Math.max(FLOOR_DB, Math.min(ONSET_DB, dB[i])) - Math.max(FLOOR_DB, Math.min(ONSET_DB, rmx))) * (i + 1);
        rmx = dB[i];
      }
    base = Math.min(p, Math.round(acc / (ONSET_DB - FLOOR_DB) + (RISE_MAX / 2) * sr));
  }
  let ratio = 0;
  for (const X of DWELL_X) {
    const tx = firstDb(ONSET_DB - X);
    if (tx < p) ratio = Math.max(ratio, (p - tx) / (((X / DWELL_SLOPE) * sr) / 1000));
  }
  const w = Math.min(1, Math.max(0, (ratio - DWELL_BLEND0) / (DWELL_BLEND1 - DWELL_BLEND0)));
  const out = { p: base, p10: p, p15, dwell: ratio, w: 0 };
  if (w <= 0) return out;
  // the attack: from where the envelope first gets within 20 dB of its maximum, the first point after which
  // it climbs less than ATTACK_SETTLE dB over ATTACK_WIN; how much it climbed over the ATTACK_WIN before it
  const i0 = firstDb(ATTACK_FROM) - 1;
  if (i0 >= p - 1) return out;
  let i1 = p - 1;
  for (let i = i0; i < p; i++)
    if (dB[Math.min(i + k, nd - 1)] - dB[i] < ATTACK_SETTLE) {
      i1 = i;
      break;
    }
  const at = dB[i1];
  const rise = at - dB[Math.max(0, i1 - k)];
  const a = at < ONSET_DB ? Math.min(1, Math.max(0, (rise - ATTACK_RISE0) / (ATTACK_RISE1 - ATTACK_RISE0))) : 0;
  const q = Math.min(base, firstDb(Math.min(FLOOR_DB, at - ATTACK_TOP)) + Math.round(ATTACK_LEAD * sr));
  if (w * a <= 0 || q >= base) return out;
  out.w = w * a;
  out.p = Math.round(base - w * a * (base - q));
  return out;
}

/** a short sustained note's onset blends into the whole note's beat over the last this many dB below the whole
 *  note's peak */
const SHORT_BLEND_DB = 1;
/** half width (dB) of the level bands a short note's onset is the mean crossing time of */
const SHORT_BAND_DB = 2;

/** the first-crossing table a short note's onset is read from: its level step (dB) and how far below the whole note's
 *  peak it reaches (dB) */
const LEVEL_STEP = 0.02;
const LEVEL_SPAN = 60;
/** a short note's gated peak is kept every this many output samples (linear in between: it changes by far less than
 *  0.1 dB over that) */
const PEAK_GRID = 8;

/** First crossings of an onset envelope's levels (its first `n` samples) as a table: T[k] = the first index (the end
 *  of the window, as perceptualOnset counts) at which it reaches lo + k·LEVEL_STEP dB, lo = its maximum - LEVEL_SPAN */
interface LevelTable {
  T: Float32Array;
  /** its integral over the levels: C[k] = the integral of T (linear between its levels) from level 0 to level k */
  C: Float64Array;
  lo: number;
  top: number;
  /** the samples of the envelope it covers */
  n: number;
}

function levelTable(e: Float64Array, n: number): LevelTable {
  let m = 0;
  for (let i = 0; i < n; i++) if (e[i] > m) m = e[i];
  const top = m > 0 ? 10 * Math.log10(m) : -Infinity;
  const K = Math.round(LEVEL_SPAN / LEVEL_STEP);
  const T = new Float32Array(K + 1);
  const lo = top - LEVEL_SPAN;
  // the running maximum: every level up to it not reached before is first reached here
  let k = 0;
  let rm = 0;
  for (let i = 0; i < n && k <= K; i++)
    if (e[i] > rm) {
      rm = e[i];
      const d = 10 * Math.log10(rm) + 1e-9;
      while (k <= K && lo + k * LEVEL_STEP <= d) T[k++] = i + 1;
    }
  while (k <= K) T[k++] = n;
  const C = new Float64Array(K + 1);
  for (let j = 1; j <= K; j++) C[j] = C[j - 1] + 0.5 * (T[j - 1] + T[j]);
  return { T, C, lo, top, n };
}

/** The first index at which the envelope reaches `level` (dB; levelTable, linear between its levels) */
function crossingOf(t: LevelTable, level: number): number {
  const K = t.T.length - 1;
  const x = (level - t.lo) / LEVEL_STEP;
  if (x <= 0) return t.T[0];
  if (x >= K) return t.T[K];
  const k = Math.floor(x);
  return Math.round(t.T[k] + (x - k) * (t.T[k + 1] - t.T[k]));
}

/** The mean first-crossing index over the levels [a, b] (dB; the table linear between its levels): a band, not a
 *  level, so it slides over a plateau as the band moves instead of jumping across it (continuous in a and b) */
function bandMean(t: LevelTable, a: number, b: number): number {
  const K = t.T.length - 1;
  // the integral of the interpolated table from level 0 to x (constant outside the table)
  const I = (x: number): number => {
    if (x <= 0) return x * t.T[0];
    if (x >= K) return t.C[K] + (x - K) * t.T[K];
    const k = Math.floor(x);
    const f = x - k;
    return t.C[k] + f * t.T[k] + 0.5 * f * f * (t.T[k + 1] - t.T[k]);
  };
  const xa = (a - t.lo) / LEVEL_STEP;
  const xb = (b - t.lo) / LEVEL_STEP;
  return (I(xb) - I(xa)) / (xb - xa);
}

/**
 * The peak of a note cut at `cut` (e at full level before it, then times the release decay — power factor k2 per
 * sample — for `tail` samples, within the first n samples) for cut = 0, PEAK_GRID, 2·PEAK_GRID, .., in dB, up to the
 * first cut whose note reaches the whole peak (sliding maximum of dB(e[t]) + t·dB(k2): O(n)).
 */
function gatedPeaks(e: Float64Array, n: number, k2: number, tail: number, top: number): Float32Array {
  // (linear: f[t] = e[t]·k2^t, renormalised every RENORM samples so the decay never underflows)
  const RENORM = 4096;
  const f = f64(0, n); // in block j = t / RENORM: e[t]·k2^(t - RENORM·j)
  for (let t0 = 0; t0 < n; t0 += RENORM) {
    let g = 1;
    for (let t = t0, t1 = Math.min(n, t0 + RENORM); t < t1; t++) {
      f[t] = e[t] * g;
      g *= k2;
    }
  }
  const kb = Math.pow(k2, RENORM);
  // value of f[t] re block jr: f[t]·kb^(jt - jr) (t in block jt) — the powers of kb it needs, made once
  const nB = Math.ceil(n / RENORM);
  const kbp = new Float64Array(2 * nB + 1);
  for (let x = -nB; x <= nB; x++) kbp[x + nB] = Math.pow(kb, x);
  // (the monotone queue of the sliding maximum: index, value f and block of each entry)
  const qu = i32(0, n);
  const qj = i32(1, n);
  const qf = f64(1, n);
  let h = 0;
  let qt = 0;
  let right = 0;
  let run = 0;
  const topLin = Math.pow(10, top / 10);
  const out = f32(1, Math.ceil(n / PEAK_GRID) + 1);
  let no = 0;
  for (let cut = 0; cut < n; cut += PEAK_GRID) {
    const end = Math.min(n, cut + tail);
    while (right < end) {
      const jr = (right / RENORM) | 0;
      const fr = f[right];
      while (qt > h && qf[qt - 1] * kbp[qj[qt - 1] - jr + nB] <= fr) qt--;
      qu[qt] = right;
      qj[qt] = jr;
      qf[qt++] = fr;
      right++;
    }
    while (h < qt && qu[h] < cut) h++;
    // the decayed peak after the cut: f[t] re the cut's own block, then divided by k2^(cut - block start)
    const jc = (cut / RENORM) | 0;
    const q = h < qt ? (qf[h] * kbp[qj[h] - jc + nB]) / k2Pow(k2, cut - jc * RENORM) : 0;
    const mg = Math.max(run, q);
    out[no++] = mg > 0 ? 10 * Math.log10(mg) : -300;
    if (mg >= topLin * (1 - 1e-9)) break;
    for (let t = cut, t1 = Math.min(n, cut + PEAK_GRID); t < t1; t++) if (e[t] > run) run = e[t];
  }
  return out.slice(0, no);
}

/** Math.pow(k2, x) for x on the PEAK_GRID grid below gatedPeaks' RENORM, kept per release decay k2 */
const k2Pows = new Map<number, Float64Array>();
function k2Pow(k2: number, x: number): number {
  let t = k2Pows.get(k2);
  if (!t) {
    if (k2Pows.size > 64) k2Pows.clear();
    k2Pows.set(k2, (t = new Float64Array(4096 / PEAK_GRID).fill(NaN)));
  }
  const j = x / PEAK_GRID;
  let v = t[j];
  if (v !== v) v = t[j] = Math.pow(k2, x);
  return v;
}

/**
 * Short notes of sustained instruments (Sample.preAt; `anchor`: their gate counts from Sample.ga): a note
 * gated while its attack still rises peaks lower, so it is heard earlier in the sample than a whole note —
 * on the same criterion, relative to its own peak. `e`: the power envelope of what the note plays (ungated);
 * a gate g (output samples) cuts it at anchor + g, then the release decays it (time constant `release`):
 *   M(g)    the gated note's peak: the maximum of e up to the cut, then of e times the release decay, within
 *           the whole note's window (its first 0.5 s after `pre`; gatedPeaks)
 *   s(g)    the mean time at which e first reaches the levels of a 4 dB band around -10 dB re M(g) — and at
 *           most RISE_MAX after the same band around -15 dB (the whole note's rule; bandMean)
 *   preAt   pre - u * max(0, pre - s), u = (dB the gated peak is under the whole note's) / SHORT_BLEND_DB,
 *           at most 1 — `pre` itself from the gate whose note reaches the whole note's peak on
 * then at most as much later in the sample as the gate is longer (a longer note never ends earlier: its sample starts
 * that much earlier; a slow attack's band climbs faster than its gated peak). Continuous and non-decreasing in the
 * gate, never later than `pre` (a short note does not start later in the sample than a long one); it does not depend
 * on how long the sample is rendered. Kept as a table of gates (GATE_GRID apart, linear in between: a few kB).
 */
function sustainedOnsets(e: Float64Array, sr: number, pre: number, anchor: number, release: number, balanced = false, made: LevelTable | null = null): GateFn {
  const n = Math.min(e.length, pre + Math.round(ONSET_LOOK * sr));
  if (n < 2) return () => pre;
  // (`made`: the table renderZone already made of this envelope, if over the same samples)
  const lt = made && made.n === n ? made : levelTable(e, n);
  if (!Number.isFinite(lt.top)) return () => pre;
  const rel = Math.max(0.001, release);
  const k2 = Math.exp(-2 / (rel * sr));
  const peaks = gatedPeaks(e, n, k2, Math.round(MIX_TAIL_TAU * rel * sr), lt.top);
  return shortOnsetsOf(lt, peaks, n, pre, anchor, Math.round(RISE_MAX * sr), balanced);
}

/** a short note's onset is kept every this many output samples of its gate (linear in between) */
const GATE_GRID = 48;

function shortOnsetsOf(lt: LevelTable, peaks: Float32Array, n: number, pre: number, anchor: number, rise: number, balanced: boolean): GateFn {
  const mlDb = lt.top;
  const last = peaks.length - 1;
  // the grid ends where a cut note reaches the whole peak, or at n (every later cut: the whole note)
  const xEnd = peaks[last] >= mlDb - 1e-4 ? last * PEAK_GRID : n;
  const peakAt = (cut: number): number => {
    if (cut >= xEnd) return mlDb;
    const q = Math.floor(cut / PEAK_GRID);
    const x0 = q * PEAK_GRID;
    if (q < last) return peaks[q] + ((cut - x0) / PEAK_GRID) * (peaks[q + 1] - peaks[q]);
    return peaks[last] + ((cut - x0) / Math.max(1, xEnd - x0)) * (mlDb - peaks[last]);
  };
  const ruleAt = (g: number): number => {
    const gDb = peakAt(Math.max(0, anchor + g));
    if (!(gDb > mlDb - 300) || gDb >= mlDb - 1e-4) return pre;
    const u = Math.min(1, (mlDb - gDb) / SHORT_BLEND_DB);
    const s10 = bandMean(lt, gDb + ONSET_DB - SHORT_BAND_DB, gDb + ONSET_DB + SHORT_BAND_DB);
    const s15 = balanced ? bandMean(lt, gDb + FLOOR_DB, gDb + ONSET_DB) + rise / 2 : bandMean(lt, gDb + FLOOR_DB - SHORT_BAND_DB, gDb + FLOOR_DB + SHORT_BAND_DB) + rise;
    return Math.max(0, Math.min(pre, pre - u * Math.max(0, pre - Math.min(s10, s15))));
  };
  // on a grid of gates up to the one whose note reaches the whole peak, a note GATE_GRID longer at most GATE_GRID later
  // in the sample (the sample then starts that much earlier: a longer note never ends earlier)
  const gEnd = Math.max(1, xEnd - anchor);
  const K = Math.ceil(gEnd / GATE_GRID);
  const P = new Float32Array(K + 1);
  P[0] = ruleAt(1);
  for (let k = 1; k <= K; k++) P[k] = Math.min(ruleAt(k * GATE_GRID), P[k - 1] + GATE_GRID);
  return onsetOfGate(P, pre);
}

/** Sample.preAt of a short-note table (shortOnsetsOf; its own scope: the tables it was made from are not kept) */
function onsetOfGate(P: Float32Array, pre: number): GateFn {
  const K = P.length - 1;
  const f: GateFn = (gate: number): number => {
    const g = Math.max(1, gate);
    const x = g / GATE_GRID;
    if (x >= K) return Math.round(Math.min(pre, P[K] + (g - K * GATE_GRID)));
    const k = Math.floor(x);
    return Math.round(P[k] + (x - k) * (P[k + 1] - P[k]));
  };
  f.bytes = P.byteLength;
  return f;
}

/**
 * Short notes of spread attacks (strStab, two takes summed): a note gated while its attack is still rising
 * peaks lower, so its own onset sits earlier in the sample than the whole note's. Returns gate (output
 * samples) → onset index (memoised; within [lo, hi]: SHORT_ONSET_MAX around `pre`): the note is cut `gate`
 * samples after the onset it starts on — the fixed point p = onset(the note cut at p + gate), on the 5 ms RMS
 * -10 dB point.
 */
function shortOnsets(chans: Float32Array[], sr: number, pre: number, release: number): (gate: number) => number {
  const lo = pre - Math.round(SHORT_ONSET_MAX * sr);
  const hi = pre + Math.round(SHORT_ONSET_MAX * sr);
  const rel = Math.max(0.001, release);
  const k = Math.exp(-1 / (rel * sr));
  const tail = Math.round(MIX_TAIL_TAU * rel * sr);
  const whole = Math.round(0.5 * sr);
  const memo = new Map<number, number>();
  return (gate: number): number => {
    const g = Math.max(1, Math.round(gate));
    if (!(g < whole)) return pre;
    let p = memo.get(g);
    if (p === undefined) {
      p = pre;
      for (let it = 0; it < 12; it++) {
        const q = Math.max(lo, Math.min(hi, heardOnset(chans, sr, p, p + g, k, tail)));
        if (q === p) break;
        p = q;
      }
      memo.set(g, p);
    }
    return p;
  };
}

/** A low-passed voicing (spec.lp) loses its notes' fundamentals near and above the cutoff: the gain
 *  that keeps its loudness even across the range (1 / |H(f0)| of the 2-pole low-pass, <= +6 dB). */
function lpCompensation(lp: number | undefined, midi: number): number {
  if (!lp) return 1;
  const r = (440 * Math.pow(2, (midi - 69) / 12)) / lp;
  return Math.min(2, Math.sqrt(1 + r * r * r * r));
}

/** furthest a voicing's tone filters may move a sustained note's beat (s) */
const FILTER_ONSET_MAX = 0.035;

/** Where the whole-note rule puts the beat on an envelope's crossings, smoothed over level bands (as a short note's
 *  onset is, sustainedOnsets): the mean crossing of the 4 dB around -10 dB re its maximum, at most RISE_MAX after
 *  that of the 4 dB around -15 dB — continuous in the envelope, so a plateau near either level cannot flip it;
 *  `balanced` (SampledSpec.balance): at most RISE_MAX / 2 after the mean crossing of -15..-10 dB */
function bandOnset(t: LevelTable, sr: number, balanced = false): number {
  const m = t.top;
  const at10 = bandMean(t, m + ONSET_DB - SHORT_BAND_DB, m + ONSET_DB + SHORT_BAND_DB);
  if (balanced) return Math.min(at10, bandMean(t, m + FLOOR_DB, m + ONSET_DB) + Math.round((RISE_MAX / 2) * sr));
  return Math.min(at10, bandMean(t, m + FLOOR_DB - SHORT_BAND_DB, m + FLOOR_DB + SHORT_BAND_DB) + Math.round(RISE_MAX * sr));
}

/**
 * The takes of a sustained note as it plays them, for measuring its onset: the primary take alone, or two takes
 * summed for `width` where widen() puts them (`al`), the second matched to the first's power over the pre-roll
 * and the first 0.5 s after their beat — a fixed window every rendering of the note holds, so its onset does not
 * depend on the rendered length (widen() matches them over the whole rendering, as it always has: the
 * loudness). Returns that window only.
 */
function measuredTakes(a: Rendered, b: Rendered | null, sr: number, al: TakesAlign | null = null): Float32Array[] {
  if (!b || !al) {
    const n = Math.min(a.chans[0].length, a.pre + Math.round(ONSET_LOOK * sr));
    if (a.chans.length === 1) return [a.chans[0].slice(0, n)];
    const x = new Float32Array(n);
    const inv = 1 / a.chans.length;
    for (const c of a.chans) for (let i = 0; i < n; i++) x[i] += c[i] * inv;
    return [x];
  }
  const n = al.pre + Math.round(ONSET_LOOK * sr);
  const xa = new Float32Array(n);
  const xb = new Float32Array(n);
  xa.set(a.chans[0].subarray(0, Math.max(0, Math.min(a.chans[0].length, n - al.offA))), al.offA);
  xb.set(b.chans[0].subarray(0, Math.max(0, Math.min(b.chans[0].length, n - al.offB))), al.offB);
  let pa = 0;
  let pb = 0;
  for (let i = 0; i < n; i += 4) {
    pa += xa[i] * xa[i];
    pb += xb[i] * xb[i];
  }
  const kb = pb > 0 ? Math.sqrt(pa / pb) : 0;
  for (let i = 0; i < n; i++) xb[i] *= kb;
  return [xa, xb];
}

/** test hook (debugTakes): the two takes of a sustained `width` note as its centred note plays them — A + B = the
 *  mid (L + R) / 2 of the finished sample — and the shift takesShift chose */
let takesProbe: ((t: { A: Float32Array; B: Float32Array; shift: number; offA: number; offB: number; beat: number; meas: Float32Array[] | null }) => void) | null = null;

/** widen()'s mid, split into the two takes' parts (A + B = (L + R) / 2) */
function widenParts(a: Rendered, b: Rendered, width: number, al: TakesAlign, w: Rendered): Float32Array[] {
  const n = w.chans[0].length;
  const xl = new Float32Array(n);
  const xr = new Float32Array(n);
  xl.set(a.chans[0], al.offA);
  xr.set(b.chans[0], al.offB);
  const th = Math.asin(clamp(width, 0, 1)) / 2;
  const c = Math.cos(th);
  const s = Math.sin(th);
  let pl = 0;
  let pr = 0;
  let plr = 0;
  for (let i = 0; i < n; i += 4) {
    pl += xl[i] * xl[i];
    pr += xr[i] * xr[i];
    plr += xl[i] * xr[i];
  }
  const kr = pr > 0 ? Math.sqrt(pl / pr) : 0;
  const rho = pl > 0 && pr > 0 ? plr / Math.sqrt(pl * pr) : 0;
  const norm = 1 / Math.sqrt(Math.max(1e-6, c * c + s * s + 2 * c * s * rho));
  const h = 0.5 * (c + s) * norm;
  for (let i = 0; i < n; i++) {
    xl[i] *= h;
    xr[i] *= h * kr;
  }
  return [xl, xr];
}

// ---------------------------------------------------------------------------------------------
// The analysis of a sustained note, kept across renders
// ---------------------------------------------------------------------------------------------

/** a gate → value function of a Sample (preAt), with the bytes of the table it reads */
type GateFn = ((gate: number) => number) & { bytes?: number };

/** What renderZone works out about a sustained note besides its audio: the shift of its second take (takesShift), the
 *  beat it places it on, its short notes' onsets (Sample.preAt) and, for two takes summed, their loudness gains
 *  (Sample.gainAt / sendAt). The same every time the note is made — and render.ts makes sustained samples anew for
 *  every render (the title after every run, a track again once the whole bank is in) — so kept, keyed by everything
 *  they depend on (analysisKey), least recently used dropped first. The gains' energy grids, the larger part (a few
 *  songs' worth would not fit), are kept only while they fit, and those kept last make way first for the rest: a
 *  track rendered again finds the ones kept when it was first made (the title, after every run), instead of each
 *  note's pushing out the next one's (the others are made again from the takes, as before). */
interface NoteAnalysis {
  shift: number;
  pre: number;
  preAt: GateFn | undefined;
  gains: Gains | null;
  /** bytes without the gains */
  bytes: number;
}
type Gains = { dry: GateFn; send: GateFn; bytes: number };
/** what the kept analyses may take (bytes: tables, grids, keys; all ten songs' analyses without their gains take about
 *  1.2 MB) */
const ANALYSIS_MAX_BYTES = 2 * 1024 * 1024;
const analyses = new Map<string, NoteAnalysis>();
/** the keys given gains, in that order (some no longer hold them: skipped, compacted now and then) */
let gainsOrder: string[] = [];
let analysisBytes = 0;
let setGen = 0;

/** The key of a note's analysis: the set's PCM (its storing), the instrument (its spec: zones, takes, filters, gain), the
 *  note as asked for (key, variant, layer: the zones and takes it plays), the output rate, the rendered length (the
 *  takes' normalisation spans it) and the articulation */
const analysisKey = (set: StoredSet, spec: SampledSpec, sr: number, midi: number, variant: number, lenSec: number, layer: number, short: boolean): string =>
  `${set.gen}|${spec.id}|${midi}|${variant}|${layer}|${sr}|${lenSec}|${short ? 1 : 0}`;

function analysisGet(key: string): NoteAnalysis | undefined {
  const a = analyses.get(key);
  if (a) {
    analyses.delete(key);
    analyses.set(key, a);
  }
  return a;
}

function analysisPut(key: string, a: NoteAnalysis): void {
  const old = analyses.get(key);
  if (old) analysisDrop(key, old);
  const g = a.gains;
  a.gains = null;
  analyses.set(key, a);
  analysisBytes += a.bytes;
  analysisTrim();
  if (g) analysisGains(key, a, g);
}

/** gains kept with an analysis, if they fit (those kept first stay: a track rendered again finds its own) */
function analysisGains(key: string, a: NoteAnalysis, g: Gains): void {
  if (a.gains || analyses.get(key) !== a || analysisBytes + g.bytes > ANALYSIS_MAX_BYTES) return;
  a.gains = g;
  analysisBytes += g.bytes;
  gainsOrder.push(key);
  if (gainsOrder.length > 2 * analyses.size + 64) {
    // (each key once, where it last got its gains, if it still holds them)
    const seen = new Set<string>();
    const kept: string[] = [];
    for (let i = gainsOrder.length - 1; i >= 0; i--) {
      const k = gainsOrder[i];
      if (!seen.has(k) && analyses.get(k)?.gains) kept.push(k);
      seen.add(k);
    }
    gainsOrder = kept.reverse();
  }
}

function analysisDrop(key: string, a: NoteAnalysis): void {
  analyses.delete(key);
  analysisBytes -= a.bytes + (a.gains ? a.gains.bytes : 0);
  a.gains = null;
}

/** over the bytes: the gains kept last make way for the analyses, then the least recently used analyses go */
function analysisTrim(): void {
  while (analysisBytes > ANALYSIS_MAX_BYTES && gainsOrder.length) {
    const a = analyses.get(gainsOrder.pop() as string);
    if (a && a.gains) {
      analysisBytes -= a.gains.bytes;
      a.gains = null;
    }
  }
  while (analysisBytes > ANALYSIS_MAX_BYTES && analyses.size > 1) {
    const [k, a] = analyses.entries().next().value as [string, NoteAnalysis];
    analysisDrop(k, a);
  }
}

/** Drop the kept note analyses: all, or those of one storing of a set (StoredSet.gen) */
export function clearAnalysisCache(gen?: number): void {
  if (gen === undefined) {
    analyses.clear();
    gainsOrder = [];
    analysisBytes = 0;
    return;
  }
  const pre = `${gen}|`;
  for (const [k, a] of [...analyses]) if (k.startsWith(pre)) analysisDrop(k, a);
}

/** bytes the kept note analyses take (and how many) */
export function analysisCacheBytes(): { bytes: number; notes: number } {
  return { bytes: analysisBytes, notes: analyses.size };
}

function renderZone(spec: SampledSpec, set: StoredSet, sr: number, midi: number, variant: number, lenSec: number, layer: number, gain: number, short = false, gateSec = 0): Sample {
  const ch = chooseZone(spec, set, midi, variant, layer);
  if (!ch) return { l: new Float32Array(1), r: null };
  const z = ch.zone;
  gain *= lpCompensation(spec.lp, ch.midi);
  let r = renderOne(spec, set, z, ch.midi, ch.cents, sr, lenSec, z.g * gain * ch.gain, short, gateSec);
  const sustain = spec.kind === 'sustain';
  // a sustained note made before (this set's PCM, the same note, rate and length): its analysis as kept (NoteAnalysis)
  // — the takes' shift, the beat, the short notes' onsets — so only its audio is made again (not with the test hook,
  // which reports what the analysis measures)
  const ak = sustain && !takesProbe && !(gateSec > 0) ? analysisKey(set, spec, sr, midi, variant, lenSec, layer, short) : '';
  const kept = ak ? analysisGet(ak) : undefined;
  // spread attacks (strStab) summed from two takes: the beat on the onset of their sum
  let summed = false;
  // sustained notes: the takes as the note plays them (two for `width` sets, aligned on their beats) — what its
  // onset is measured on: its short notes' (Sample.preAt), the beat of two takes summed and of a tone-filtered
  // voicing; `takesDw`: how far the takes' beats sit on the attack of a dwell (ZoneDef.dw, their mean)
  let meas: Float32Array[] | null = null;
  let takesDw = 0;
  let gainAt: ((gate: number) => number) | undefined;
  let sendAt: ((gate: number) => number) | undefined;
  // (gains made here, to keep)
  let gains: Gains | null = null;
  const period = spec.unpitched ? 0 : sr / (440 * Math.pow(2, (ch.midi + ch.cents / 100 - 69) / 12));
  // (test hook: the two takes' parts of the mid, processed as the output channels are)
  let parts: Float32Array[] = [];
  let shift = 0;
  let offs = [0, 0, 0];
  if (spec.width !== undefined && set.ch.length === 1) {
    const unison = spec.unisonFrom !== undefined && ch.midi >= spec.unisonFrom;
    const pz = unison ? null : partnerZone(spec, set, ch, layer);
    // Keep beat frequency below 1.1 Hz on the high strings and rounded vowels.
    const cents = unison ? 1200 * Math.log2(1 + 1.1 * period / sr) : 6;
    const b = pz
      ? renderOne(spec, set, pz, ch.midi, ch.cents, sr, lenSec, pz.g * gain * ch.gain, short)
      : renderOne(spec, set, z, ch.midi, ch.cents + cents, sr, lenSec, z.g * gain * ch.gain, short);
    // sustained: two recordings of one note, coherent in their attack — started together on their beats, a fraction
    // of a period apart where their sum would otherwise cancel (takesShift); the detuned copy of the same recording
    // starts in phase with it by construction (no other recording: its sum is the take doubled, then beating)
    const coherent = sustain && !spec.sumOnset;
    shift = coherent && pz ? (kept ? kept.shift : takesShift(r, b, period, sr)) : 0;
    const al = alignTakes(r, b, shift);
    offs = [al.offA, al.offB, al.pre];
    if (coherent && !kept) {
      meas = measuredTakes(r, b, sr, al);
      takesDw = ((z.dw ?? 0) + ((pz ?? z).dw ?? 0)) / 2;
    }
    const primary = r;
    r = widen(r, b, spec.width, al);
    if (takesProbe) parts = widenParts(primary, b, spec.width, al, r);
    if (coherent) {
      if (kept && kept.gains) ({ dry: gainAt, send: sendAt } = kept.gains);
      else ({ dry: gainAt, send: sendAt } = gains = takesLoudness(primary, b, r, spec.width, spec.release, sr));
    }
    if (spec.sumOnset) {
      // the beat on the onset of the takes' sum (what is heard), at most SUM_ONSET_MAX from theirs
      const lim = Math.round(SUM_ONSET_MAX * sr);
      r.pre = Math.max(r.pre - lim, Math.min(r.pre + lim, heardOnset(r.chans, sr, r.pre)));
      summed = true;
    }
  } else if (sustain && !kept) meas = measuredTakes(r, null, sr);
  const outs = r.chans;
  // the pre-roll before the attack starts from silence: fade in its first <= 1.5 ms (only ever the
  // pre-roll, never the attack), so MP3 pre-echo of an attack right after the zone start cannot step in
  const nPre = Math.min(r.pre, Math.round(0.0015 * sr));
  const shaped = [...outs, ...(meas ?? []), ...parts];
  for (const o of shaped) for (let i = 0; i < nPre && i < o.length; i++) o[i] *= (i + 0.5) / nPre;
  // A sustained note's beat: the bank's (its perceptual onset, mapped through the playback ratio: a note shifted
  // from its recording plays the same attack faster or slower); two takes summed are aligned on theirs.
  // - A tone-filtered voicing (accChord's high-pass takes the fundamental out of its low notes' attack) is heard
  //   where its filtered attack is: one take on the whole-note rule applied to what it plays (its filtered
  //   envelope, band-smoothed; the dry accordion's chord voicings balanced across -15..-10 dB, SampledSpec.balance);
  //   two takes summed moved by what the filters move the band-smoothed rule (bandOnset: a plateau cannot flip it;
  //   the same window before and after them) before their sum is placed — at most FILTER_ONSET_MAX.
  // - Two takes summed are heard together and interfere in the attack (two reeds beating): the beat goes on the
  //   perceptual onset of what a centred note plays — their sum, after the tone filters — within SUM_ONSET_MAX and
  //   the pre-roll a Sample may carry, earlier never below where the sum comes within 15 dB of its maximum; less, by
  //   their mean dwell weight, for takes whose beats sit on the attack of a dwell: a sum with such a take is heard
  //   where that attack is, not where its level crossings fall (they swing by tens of ms with the takes'
  //   interference and plateau levels).
  const maxPre = Math.round(MAX_PRE_SEC * sr);
  let e: Float64Array | null = null;
  // (the level table of e as it ends up, over its whole length, once made)
  let et: LevelTable | null = null;
  let preOut = kept ? kept.pre : r.pre;
  if (meas) {
    const n = meas[0].length;
    e = onsetPower(meas, sr, n, period);
    if (spec.lp || spec.hp) {
      const t0 = levelTable(e, n);
      for (const o of meas) {
        if (spec.lp) Biquad.lp(sr, spec.lp, 0.7071).run(o);
        if (spec.hp) Biquad.hp(sr, spec.hp, 0.7071).run(o);
      }
      e = onsetPower(meas, sr, n, period);
      et = levelTable(e, n);
      const b1 = bandOnset(et, sr, !!spec.balance && meas.length === 1);
      // one take: on the rule applied to what it plays (band-smoothed: neighbouring notes' filtered attacks differ a
      // little, their beats too); a beat on the attack of a dwell kept by its weight. Two takes: moved by what the
      // filters move the rule, then placed as a sum below
      const to = meas.length > 1 ? r.pre + b1 - bandOnset(t0, sr) : r.pre + (1 - (z.dw ?? 0)) * (b1 - r.pre);
      const lim = Math.round(FILTER_ONSET_MAX * sr);
      if (Number.isFinite(to)) preOut = Math.max(0, Math.min(Math.max(r.pre, maxPre), Math.round(Math.max(r.pre - lim, Math.min(r.pre + lim, to)))));
    }
    if (meas.length > 1 && takesDw < 1) {
      // the sum on the band-smoothed rule (bandOnset: a plateau of the sum near -10 dB, its dwell, cannot flip it
      // between neighbouring notes), earlier never below its -15 dB point
      const lim = Math.round(SUM_ONSET_MAX * sr);
      const lt = et ?? (et = levelTable(e, n));
      const on = bandOnset(lt, sr);
      const p15 = crossingOf(lt, lt.top + FLOOR_DB);
      if (Number.isFinite(on)) {
        let move = Math.round((1 - takesDw) * Math.max(-lim, Math.min(lim, on - preOut)));
        if (move < 0) move = Math.max(move, Math.min(0, p15 - preOut));
        preOut = Math.max(0, Math.min(Math.max(preOut, maxPre), preOut + move));
      }
    }
  }
  // tone shaping
  const toned = [...outs, ...parts];
  if (spec.lp) for (const o of toned) Biquad.lp(sr, spec.lp, 0.7071).run(o);
  if (spec.hp) for (const o of toned) Biquad.hp(sr, spec.hp, 0.7071).run(o);
  // optional extra attack ramp (after the onset) and a click-free end; a ringing recording cut at
  // maxLen fades out over its last 0.3 s (a 6 ms cut of a bell still at -20 dB is a click)
  const nA = spec.attack ? Math.round(spec.attack * sr) : 0;
  for (const o of toned) {
    for (let i = 0; i < nA && preOut + i < o.length; i++) o[preOut + i] *= i / nA;
    const nf = r.truncated ? Math.min(o.length >> 2, Math.round(0.3 * sr)) : Math.min(o.length >> 2, Math.round(0.006 * sr));
    if (r.truncated) for (let i = 0; i < nf; i++) o[o.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / nf);
    else for (let i = 0; i < nf; i++) o[o.length - 1 - i] *= i / nf;
  }
  if (takesProbe && parts.length === 2) takesProbe({ A: parts[0], B: parts[1], shift, offA: offs[0], offB: offs[1], beat: offs[2], meas });
  // short notes of summed spread attacks: their own onsets (read from the finished channels); short notes of
  // sustained instruments on the same criterion as a whole note, relative to their own peak (sustainedOnsets)
  // (sustained notes keep the gate anchor of their audio wherever their beat is placed)
  const ga = sustain ? Math.max(0, r.ga) : undefined;
  const preAt = summed && !spec.ring ? shortOnsets(outs, sr, preOut, spec.release) : kept ? kept.preAt : e && ga !== undefined ? sustainedOnsets(e, sr, preOut, ga, spec.release, !!spec.balance, et) : undefined;
  // (what it takes: the onset table, the key, the record)
  if (ak && !kept) analysisPut(ak, { shift, pre: preOut, preAt, gains, bytes: 256 + 2 * ak.length + ((preAt as GateFn | undefined)?.bytes ?? 0) });
  else if (kept && gains) analysisGains(ak, kept, gains);
  return { l: outs[0], r: outs.length > 1 ? outs[1] : null, pre: preOut, preAt, ga, take0: r.take0 ?? 0, gainAt, sendAt };
}

/** test hook: the zone a note would use (measurement scripts) */
export function debugChoice(
  id: string,
  midi: number,
  variant: number,
  layer: number,
): { set: string; zone: ZoneDef; midi: number; cents: number; gain: number; fold: number; partner: ZoneDef | null } | null {
  const real = INSTRUMENT_ALIASES[id] ?? id;
  const spec = SAMPLED_SPECS.find((s) => s.id === real);
  if (!spec) return null;
  const set = bank.get(spec.set);
  if (!set) return null;
  const c = chooseZone(spec, set, midi, variant, layer);
  if (!c) return null;
  const partner = spec.width !== undefined && set.ch.length === 1 ? partnerZone(spec, set, c, layer) : null;
  return { set: spec.set, zone: c.zone, midi: c.midi, cents: c.cents, gain: c.gain, fold: c.fold, partner };
}

/** test hook: a two-take note (sustained `width` sets) as Sample + the parts of its mid each take plays (A + B =
 *  (L + R) / 2, tone filters and fades included), the shift takesShift chose and the takes' beat before the sum is
 *  placed (output samples), or null */
export function debugTakes(
  id: string,
  sr: number,
  midi: number,
  variant: number,
  lenSec: number,
  layer = 0,
  art = 0,
): { sample: Sample; A: Float32Array; B: Float32Array; shift: number; offA: number; offB: number; beat: number; meas: Float32Array[] | null } | null {
  const real = INSTRUMENT_ALIASES[id] ?? id;
  const spec = SAMPLED_SPECS.find((s) => s.id === real);
  if (!spec) return null;
  const set = bank.get(spec.set);
  if (!set) return null;
  let got: { A: Float32Array; B: Float32Array; shift: number; offA: number; offB: number; beat: number; meas: Float32Array[] | null } | null = null;
  takesProbe = (t) => {
    got = t;
  };
  try {
    const sample = renderZone(spec, set, sr, midi, variant, lenSec, layer, Math.pow(10, (spec.gainDb ?? 0) / 20), art === 1 && !!spec.short);
    const g = got as { A: Float32Array; B: Float32Array; shift: number; offA: number; offB: number; beat: number; meas: Float32Array[] | null } | null;
    return g ? { sample, ...g } : null;
  } finally {
    takesProbe = null;
  }
}

export const SAMPLED_IDS = (): string[] => SAMPLED_SPECS.map((s) => s.id);
void clamp;
