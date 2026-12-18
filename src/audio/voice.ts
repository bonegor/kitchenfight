/**
 * Comic speech for thought bubbles. The sound follows vowel groups and
 * the cadence of the line without trying to pronounce every letter.
 * These are intentionally non-verbal, short enough for overlapping action.
 */
import type { VoiceMood } from './audio';
import { CAST, type Part } from './cast';
import { clamp, hashStr, Rng, Svf, TAU } from './dsp';

const VOWELS: Record<string, [number, number, number]> = {
  a: [800, 1300, 2550],
  e: [480, 1850, 2550],
  i: [300, 2300, 3000],
  o: [500, 880, 2450],
  u: [330, 750, 2400],
};

type Cons = 'none' | 'plosiveLo' | 'plosiveHi' | 'plosiveMid' | 'nasal' | 'tap' | 'liquid' | 'fric' | 'sh';
function consType(c: string): Cons {
  if ('pb'.includes(c)) return 'plosiveLo';
  if ('td'.includes(c)) return 'plosiveHi';
  if ('kgcq'.includes(c)) return 'plosiveMid';
  if ('mn'.includes(c)) return 'nasal';
  if (c === 'r') return 'tap';
  if (c === 'l') return 'liquid';
  if ('szx'.includes(c)) return 'fric';
  if ('fvhjwy'.includes(c)) return 'sh';
  return 'none';
}

interface MoodCfg {
  f0: number; // base pitch Hz
  tract: number; // formant scale
  syl: number; // syllable seconds
  gap: number; // gap between syllables
  breath: number;
  jitter: number;
  drive: number;
  vib: number; // vibrato depth (semitones)
  vibRate: number;
  defaultVowel: string;
}
const MOODS: Record<VoiceMood, MoodCfg> = {
  angry: { f0: 155, tract: 0.95, syl: 0.075, gap: 0.014, breath: 0.05, jitter: 0.02, drive: 1.2, vib: 0, vibRate: 0, defaultVowel: 'a' },
  happy: { f0: 235, tract: 1.06, syl: 0.08, gap: 0.016, breath: 0.04, jitter: 0.005, drive: 0, vib: 0.15, vibRate: 6, defaultVowel: 'e' },
  surprised: {
    f0: 245,
    tract: 1.06,
    syl: 0.085,
    gap: 0.016,
    breath: 0.05,
    jitter: 0.005,
    drive: 0,
    vib: 0.1,
    vibRate: 6,
    defaultVowel: 'o',
  },
  nonna: { f0: 285, tract: 1.12, syl: 0.1, gap: 0.022, breath: 0.12, jitter: 0.012, drive: 0, vib: 0.7, vibRate: 6.5, defaultVowel: 'a' },
  boss: { f0: 82, tract: 0.78, syl: 0.12, gap: 0.02, breath: 0.08, jitter: 0.028, drive: 0.97, vib: 0.2, vibRate: 4, defaultVowel: 'o' },
  cat: { f0: 520, tract: 1.35, syl: 0.15, gap: 0.03, breath: 0.03, jitter: 0.004, drive: 0, vib: 0.2, vibRate: 7, defaultVowel: 'a' },
};

interface Syl {
  cons: Cons;
  vowel: string;
  stress: boolean;
  pause: number;
}

function syllables(text: string, mood: VoiceMood): Syl[] {
  const cfg = MOODS[mood];
  const out: Syl[] = [];
  if (mood === 'cat') {
    // Meow once or twice, even if a human would need ten syllables.
    for (let i = 0; i < (text.length < 6 ? 1 : 2); i++) {
      out.push({ cons: 'nasal', vowel: 'a', stress: !i, pause: 0 });
    }
    return out;
  }
  for (const word of text.toLowerCase().match(/[a-zàèéìòù]+[,!?….:]*/g) ?? []) {
    const start = out.length;
    const letters = word
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ch|gh/g, 'k')
      .replace(/gn/g, 'n')
      .replace(/gli/g, 'li')
      .replace(/(ci|gi)(?=[aeou])/g, 'j')
      .replace(/uo/g, 'o');
    for (const nucleus of letters.matchAll(/([bcdfghjklmnpqrstvwxyz]*)([aeiou])/g)) {
      const attack = nucleus[1];
      out.push({ cons: attack ? consType(attack[attack.length - 1]) : 'none', vowel: nucleus[2], stress: false, pause: 0 });
    }
    if (out.length === start) continue;
    const stressed = /[àèéìòù][,!?….:]*$/.test(word) ? out.length - 1 : Math.max(start, out.length - 2);
    out[stressed].stress = true;
    out[out.length - 1].pause = /[,!?….:]$/.test(word) ? 0.072 : 0.021;
  }
  if (!out.length) out.push({ cons: 'none', vowel: cfg.defaultVowel, stress: true, pause: 0 });
  // Keep the cadence of the punch line on the long taunts.
  return out.length <= 11 ? out : [...out.slice(0, 7), ...out.slice(-4)];
}

/** Render a voice line (mono). */
export function renderVoice(sr: number, text: string, mood: VoiceMood, speaker?: string): Float32Array {
  const part = speaker ? CAST[speaker] : undefined;
  const cfg = part ? { ...MOODS[mood], ...part } : MOODS[mood];
  const syls = syllables(text, mood);
  const rng = new Rng(hashStr(text + mood));
  if (mood === 'cat' && /^[pg]r+/i.test(text)) return purr(sr, text[0].toLowerCase() === 'g', rng);
  const n = syls.length;
  // timing
  const starts: number[] = [];
  const durs: number[] = [];
  let t = 0.01;
  for (let k = 0; k < n; k++) {
    const d = cfg.syl * (0.91 + 0.18 * rng.next()) * (syls[k].stress ? 1.16 : 0.89) * (k === n - 1 ? 1.17 : 1);
    starts.push(t);
    durs.push(d);
    t += d + cfg.gap * (0.7 + 0.6 * rng.next()) + (k === n - 1 ? 0 : syls[k].pause);
  }
  const speed = Math.min(1, (mood === 'boss' ? 1.44 : 1.25) / t);
  for (let k = 0; k < n; k++) {
    starts[k] *= speed;
    durs[k] *= speed;
  }
  const total = t * speed + 0.09;
  const len = Math.round(total * sr);
  const out = new Float32Array(len);
  // per-syllable pitch targets (semitones relative to base)
  const semis: number[] = [];
  for (let k = 0; k < n; k++) {
    const x = n === 1 ? 1 : k / (n - 1);
    let s = 0;
    switch (mood) {
      case 'angry':
        s = 2 - 6 * x + (rng.next() - 0.5) * 1.5;
        break;
      case 'happy':
        s = (k % 2 ? -2.5 : 2) + 4 * x * x + (rng.next() - 0.5);
        break;
      case 'surprised':
        s = -1 + 9 * x * x + (rng.next() - 0.5);
        break;
      case 'nonna':
        s = 1.5 - 3 * x + (k % 2 ? -1 : 1) + (rng.next() - 0.5);
        break;
      case 'boss':
        s = 1 - 5 * x + (rng.next() - 0.5) * 2;
        break;
      case 'cat':
        s = (rng.next() - 0.5) * 4 + (k === n - 1 ? -2 : 0);
        break;
    }
    if (part) s += part.contour[k % part.contour.length];
    s += syls[k].stress ? 1.35 : -0.75;
    if (k === n - 1 && text.includes('?')) s += 4.5;
    semis.push(s);
  }
  // source + formant filters
  const f1 = new Svf(sr, 700, 6);
  const f2 = new Svf(sr, 1200, 8);
  const f3 = new Svf(sr, 2600, 10);
  const nasal = new Svf(sr, 260, 4);
  const fric = new Svf(sr, 5000, 1.2);
  let ph = 0;
  let focus = 0;
  const opening = mood === 'cat' ? 0.53 : 0.46 + rng.bi() * 0.039;
  let jit = 1;
  const BLK = 16;
  for (let b = 0; b < len; b += BLK) {
    const tb = b / sr;
    // which syllable are we in (or between)
    let k = 0;
    while (k < n - 1 && tb >= starts[k + 1]) k++;
    const local = tb - starts[k];
    const d = durs[k];
    const prog = clamp(local / d, 0, 1);
    const syl = syls[k];
    // formants: glide from previous vowel over the first 25 ms (cat: i→a→u meow glide)
    let F = VOWELS[syl.vowel];
    if (mood === 'cat') {
      const a = VOWELS.i;
      const m = VOWELS.a;
      const u = VOWELS.u;
      F = prog < 0.45 ? mixF(a, m, prog / 0.45) : mixF(m, u, (prog - 0.45) / 0.55);
    } else if (k > 0 && local < 0.025) {
      F = mixF(VOWELS[syls[k - 1].vowel], F, local / 0.025);
    }
    const sc = cfg.tract * (1 + (0.023 + cfg.breath * 0.26) * Math.sin(Math.PI * prog));
    f1.set(F[0] * sc, 5);
    f2.set(F[1] * sc, 7);
    f3.set(F[2] * sc, 9);
    // pitch
    let semi = semis[k];
    if (mood === 'angry') semi -= 3 * prog;
    else if (mood === 'surprised' && k === n - 1) semi += 5 * prog;
    else if (mood === 'happy') semi += 1.5 * Math.sin(Math.PI * prog);
    else if (mood === 'cat') semi += 5 * Math.sin(Math.PI * Math.min(1, prog * 1.2)) - 2 * prog;
    else if (mood === 'boss') semi -= 1.5 * prog;
    if (syl.stress) semi += 1.64 * Math.sin(Math.PI * prog);
    if (k > 0 && syls[k - 1].pause === 0 && prog < 0.18) {
      semi += (semis[k - 1] - semi) * (1 - prog / 0.18);
    }
    const vib = cfg.vib * Math.sin(TAU * cfg.vibRate * tb);
    const aim = cfg.f0 * Math.pow(2, (semi + vib) / 12);
    // Keep pitch continuous through the voiced part of a word.
    if (!focus || local < 0 || !k) focus = aim;
    focus += (aim - focus) * (1 - Math.exp(-BLK / (sr * 0.009)));
    // amplitude envelope (syllable) + consonant shaping
    const inSyl = local >= 0 && local <= d;
    const att = syl.cons.startsWith('plosive') ? 0.004 : 0.009;
    let env = inSyl ? 1 : 0;
    let consNoise = 0;
    let nasalAmt = 0;
    const cl = local; // consonant time
    switch (syl.cons) {
      case 'plosiveLo':
      case 'plosiveHi':
      case 'plosiveMid':
        // short closure then burst
        if (cl < 0.012) env *= 0.05;
        else if (cl < 0.02) consNoise = 0.9;
        break;
      case 'nasal':
        if (cl < 0.03) {
          nasalAmt = 1;
          env *= 0.35;
        }
        break;
      case 'tap':
        if (cl > 0.006 && cl < 0.02) env *= 0.25;
        break;
      case 'liquid':
        if (cl < 0.02) {
          f2.set(1100 * sc, 6);
        }
        break;
      case 'fric':
        if (cl < 0.035) {
          consNoise = 0.6;
          env *= 0.2;
        }
        break;
      case 'sh':
        if (cl < 0.028) {
          consNoise = 0.45;
          env *= 0.35;
        }
        break;
    }
    if (syl.cons === 'plosiveLo') fric.set(900, 0.9);
    else if (syl.cons === 'plosiveHi' || syl.cons === 'fric') fric.set(5200, 1.1);
    else fric.set(2400, 1.0);
    const be = Math.min(len, b + BLK);
    for (let i = b; i < be; i++) {
      ph += (focus * jit) / sr;
      if (ph >= 1) {
        ph -= 1;
        if (cfg.jitter) jit = 1 + rng.bi() * cfg.jitter;
      }
      // A rounded opening and a faster closing pulse provide upper
      // partials to the vowel filters, especially for the low registers.
      const rise = opening * 0.73;
      const src =
        ph < rise ? 0.37 * Math.sin((Math.PI * ph) / rise) : ph < opening ? -Math.sin((Math.PI * (ph - rise)) / (opening - rise)) : 0;
      const nz = rng.bi();
      const x = src + nz * cfg.breath * (0.54 + 0.6 * Math.abs(src));
      f1.lp(x);
      f2.lp(x);
      f3.lp(x);
      let v = (f1.bp * 0.78 + f2.bp * 0.41 + f3.bp * 0.16 + 0.28 * Math.sin(TAU * ph)) * env;
      nasal.lp(src);
      if (nasalAmt) v += nasal.bp * 0.6 * nasalAmt;
      if (consNoise) {
        const lpOut = fric.lp(nz);
        v += (syl.cons === 'plosiveLo' ? lpOut * 0.4 : fric.bp) * consNoise * 0.5;
      }
      if (cfg.drive) v = Math.tanh(v * (1 + cfg.drive)) / Math.tanh(1 + cfg.drive);
      const pos = i / sr - starts[k];
      const fade = Math.max(0, Math.min(1, pos / att, (d - pos) / 0.022));
      out[i] = v * fade * (0.78 + 0.22 * Math.sin(Math.PI * prog)) * (syl.stress ? 1 : 0.78);
    }
  }
  if (mood === 'boss') colour(out, sr, cfg.f0, part?.effect);
  // Limit peaks and match active speech energy across the cast. This
  // second bound keeps a sustained growl from drowning out the score.
  let pk = 1e-9,
    energy = 0;
  for (const sample of out) {
    pk = Math.max(pk, Math.abs(sample));
    energy += sample * sample;
  }
  const g = Math.min(0.89 / pk, 0.233 / Math.sqrt(energy / len + 1e-10));
  const nf = Math.round(0.01 * sr);
  for (let i = 0; i < len; i++) {
    const f = Math.min(1, i / 32, (len - 1 - i) / nf);
    out[i] *= g * f;
  }
  return out;
}

function purr(sr: number, irate: boolean, rng: Rng) {
  const len = Math.round(sr * (irate ? 0.41 : 0.67));
  const out = new Float32Array(len);
  let p = 0,
    motor = 0;
  const throat = new Svf(sr, irate ? 675 : 385, 2.4);
  for (let i = 0; i < len; ++i) {
    const k = i / len;
    const swell = Math.sin(Math.PI * k);
    p += (irate ? 181 + 38 * swell - k * 76 : 137 + 14 * swell - k * 20) / sr;
    motor += (irate ? 31 - k * 8 : 24 + swell * 2.5) / sr;
    const pulse = 0.45 + Math.sin(TAU * motor + Math.sin(17 * k) * 0.29) * 0.45;
    throat.lp(rng.bi());
    const breath = throat.bp * (irate ? 0.74 : 0.58);
    const chest = Math.sin(TAU * p) * 0.41 + Math.sin(2 * TAU * p) * 0.14;
    const rustle = Math.tanh((breath + chest) * (0.18 + pulse * pulse)) * (0.85 + swell * 0.15);
    out[i] = 0.83 * rustle * Math.min(1, k * 19, ((len - 1 - i) / len) * 5);
  }
  return out;
}

function colour(out: Float32Array, sr: number, f0: number, effect?: Part['effect']) {
  // A little ceramic resonance for the coffee cup, metallic ringing for tins.
  const metal = effect === 'can' || effect === 'china';
  const resonator = new Svf(sr, effect === 'can' ? 724 : 1449, 22);
  const slap = Math.round(sr * (effect === 'ghost' ? 0.066 : 0.016));
  const growl = f0 < 145 ? 0.046 : 0.013;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    let v = out[i];
    v += Math.sin(TAU * f0 * 0.5 * t) * growl * Math.min(1, Math.abs(v) * 5);
    if (metal) {
      resonator.lp(v);
      v += resonator.bp * 0.084;
    } else if (effect === 'digital' || effect === 'motor') {
      const hz = effect === 'motor' ? 46 : 284;
      v *= 0.77 + 0.29 * Math.sin(TAU * hz * t);
    } else if (effect === 'ghost' || effect === 'chorus') {
      const lag = slap + Math.round(0.0024 * sr * Math.sin(TAU * t * 3.6));
      if (i >= lag) v += out[i - lag] * (effect === 'ghost' ? 0.39 : 0.26);
    }
    out[i] = v;
  }
}

function mixF(a: [number, number, number], b: [number, number, number], x: number): [number, number, number] {
  const y = clamp(x, 0, 1);
  return [a[0] + (b[0] - a[0]) * y, a[1] + (b[1] - a[1]) * y, a[2] + (b[2] - a[2]) * y];
}
