/**
 * Re-score the cut, render synth foley from actual in-game hits and give
 * Nonna and the villains their vocal cues. No browser audio capture.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAudio, installSamples } from '../music/lib/bundle.mjs';
import { edit } from './trailer.mjs';

const root = resolve(process.env.CUTS || 'dist-check/itch/cuts');
const modules = await loadAudio({ samples: true, render: true, songFile: fileURLToPath(new URL('./trailer.ts', import.meta.url)) });
const bank = await installSamples(modules);
assert.ok(bank?.sets);
const rate = 48000;
const frames = Math.round(edit.reduce((v, s) => s.length + v, 0) * rate);
const { SFX, renderSfx, renderVoice } = modules.user;
const music = await modules.render.renderSong(modules.user.default, rate, { slicer: new modules.dsp.Slicer(Infinity) });
assert.deepEqual(music.stats.warnings, []);
assert.equal(music.length, frames);
const pcm = new Float32Array(frames * 2);
const hits = new Float32Array(frames * 2);
const voices = new Float32Array(frames * 2);
const db = d => 10 ** (d / 20);
const count = new Map(),
  samples = new Map();
const delay = t => Math.round(t * rate);
function add(bus, time, a, level, pan = 0, pitch = 1) {
  const offset = delay(time);
  const end = Math.min(frames - offset, Math.floor((a.l.length - 1) / pitch));
  const l = db(level) * Math.sqrt(1 - pan);
  const r = db(level) * Math.sqrt(1 + pan);
  const right = a.r ?? a.l;
  for (let i = 0; i < end; i++) {
    const n = i * pitch,
      j = Math.floor(n),
      t = n - j;
    const k = (i + offset) * 2;
    bus[k] += l * (a.l[j] + t * (a.l[j + 1] - a.l[j]));
    bus[k + 1] += r * (right[j] + t * (right[j + 1] - right[j]));
  }
}
function sfx(name, when, gain, pan = 0, pitch = 1) {
  const n = count.get(name) ?? 0;
  count.set(name, n + 1);
  const variant = n % (SFX[name].variants ?? 1);
  const key = name + ':' + variant;
  if (!samples.has(key)) samples.set(key, renderSfx(name, rate, variant));
  add(hits, when, samples.get(key), gain, pan, pitch);
}
const trim = {
  hit: -10,
  hit_crit: -12,
  burn: -14,
  player_hurt: -15,
  pickup_xp: -10,
  levelup: -17,
  enemy_shoot: -8,
  enemy_death: -13,
  enemy_dash: -8,
  enemy_death_big: -15,
  boss_death: -9,
  boss_roar: -16,
  boss_slam: -5,
  boss_shoot: -5,
  ingredient: -4,
  prop_break: -9,
};
let time = 0;
for (const scene of edit) {
  const events = JSON.parse(await fs.readFile(join(root, scene.id + '.json'), 'utf8'));
  const last = new Map();
  for (const { frame, name, volume = 1, pitch = 1, pan = 0 } of events) {
    if (frame >= scene.length * 60 || !volume) continue;
    if (name === 'boss_roar' && !['pizza', 'leap'].includes(scene.id)) continue;
    const interval = name === 'boss_roar' ? 3 : name.startsWith('enemy_') || name === 'hit' ? 0.15 : 0.1;
    if (frame - (last.get(name) ?? -Infinity) < Math.max(interval, SFX[name].minGap || 0) * 60) continue;
    last.set(name, frame);
    sfx(name, time + frame / 60, (trim[name] ?? -8) + 20 * Math.log10(volume), pan * 0.36, pitch);
  }
  if (scene.id === 'win') assert.ok(events.some(e => e.name === 'boss_death'));
  if (scene.id === 'yolks') assert.ok(events.some(e => e.name === 'ingredient'));
  time += scene.length;
}
// The spoon on the rim, change of chef, stamp, final plate and title.
sfx('prep_whisk', 8.02, -1, 0.12);
sfx('prep_whisk', 8.58, -2, 0.13, 1.04);
sfx('prep_whisk', 9.17, -2.5, 0.1, 0.97);
sfx('prep_whisk', 9.8, -3, 0.12, 1.03);
for (const [i, t] of [10.5, 11, 11.5, 12, 20.05, 20.72, 21.39, 22.06].entries()) sfx('ui_hover', t, -3, 0, 1 + (i % 4) * 0.06);
sfx('ui_confirm', 15, -5);
sfx('servizio', 12.5, -8);
sfx('servizio', 28, -9);
sfx('recipe_complete', 34.2, -8);
sfx('ui_unlock', 37, -10);
const lines = [
  [0.32, 'Carbonara needs cream!', 'boss', 'b_panna', -8.6, 0.18],
  [2.03, 'Get the rolling pin!', 'nonna', 'nonna', -8, -0.14],
  [12.03, 'Prrr!', 'cat', 'micio', -9, -0.08],
  [17.9, 'Secondo round!', 'boss', 'b_ananas', -11, 0.15],
  [22.65, 'All’arrembaggio!', 'boss', 'b_limoncello', -10, 0.2],
  [31.02, 'Chicchirichì!', 'boss', 'b_pollo', -11, 0.17],
  [34.43, 'A tavola!', 'nonna', 'nonna', -8, -0.08],
];
const envelope = new Float32Array(frames).fill(1);
for (const [t, line, mood, speaker, gain, pan] of lines) {
  const l = renderVoice(rate, line, mood, speaker);
  add(voices, t, { l }, gain, pan);
  const pause = delay(t),
    resume = pause + l.length;
  for (let i = Math.max(0, pause - 3000); i < Math.min(frames, resume + 13500); i++)
    envelope[i] = Math.min(envelope[i], 1 - 0.22 * Math.min(1, (i - pause + 3000) / 3000, (resume + 13500 - i) / 13500));
}
let peak = 0;
for (let i = 0; i < frames; i++) {
  for (let s = 0; s < 2; s++) {
    const j = i * 2 + s;
    const value = (s ? music.right[i] : music.left[i]) * envelope[i] + hits[j] + voices[j];
    pcm[j] = value;
    peak = Math.max(peak, Math.abs(value));
  }
}
const gain = Math.min(db(-0.15), db(-2.2) / peak);
for (let i = 0; i < pcm.length; i++) pcm[i] *= gain;
console.log(
  time +
    ' seconds · ' +
    count.size +
    ' effect types · ' +
    lines.length +
    ' voices · ' +
    (20 * Math.log10(gain)).toFixed(2) +
    ' dB master trim',
);
execFileSync(
  'ffmpeg',
  [
    '-hide_banner',
    '-v',
    'error',
    '-y',
    '-f',
    'f32le',
    '-ar',
    String(rate),
    '-ac',
    '2',
    '-i',
    'pipe:0',
    '-c:a',
    'pcm_s24le',
    join(root, 'mix.wav'),
  ],
  { input: Buffer.from(pcm.buffer), windowsHide: true },
);
