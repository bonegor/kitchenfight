// Browser-side check, called by scripts/validate.mjs through Vite. Compare the
// real worker against the synchronous fallback using the same phrase for each role.
import { CHARACTERS, NONNA_INTRO } from '../../src/game/passives.ts';
import { ENEMIES } from '../../src/game/enemies.ts';
import { ENCOUNTERS, SECOND_ACT } from '../../src/game/bosses/encounters.ts';
import { CAST } from '../../src/audio/cast.ts';
import { renderVoice } from '../../src/audio/voice.ts';
import RenderWorker from '../../src/audio/worker.ts?worker&inline';

export async function inspectVoices(problems) {
  const voices = [
    ...CHARACTERS.map((ch) => [ch.id, ch.voice, [...ch.lines.open, ...ch.lines.retort, ch.lines.plated, ...(ch.id === 'nonna' ? [NONNA_INTRO] : [])]]),
    ...Object.values(ENEMIES)
      .filter((e) => e.boss)
      .map((e) => [
        e.id,
        'boss',
        Object.values(ENCOUNTERS)
          .map((table) => table[e.id]?.taunt)
          .concat(SECOND_ACT[e.id])
          .filter(Boolean),
      ]),
  ];
  const signatures = new Set();
  const worker = new RenderWorker();
  const request = (params) =>
    new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Voice worker timeout')), 15000);
      worker.onmessage = ({ data }) => {
        clearTimeout(timeout);
        data.ok ? resolve(data.data) : reject(new Error(data.error));
      };
      worker.onerror = (e) => {
        clearTimeout(timeout);
        reject(new Error(e.message));
      };
      worker.postMessage(params);
    });
  let count = 0;
  let min = Infinity,
    max = -Infinity,
    longest = 0;
  try {
    for (const [speaker, mood, lines] of voices) {
      if (!CAST[speaker] || !lines.length) problems.push(speaker + ': missing voice or lines');
      const text = 'Buon appetito!';
      const a = renderVoice(48000, text, mood, speaker);
      const b = await request({ type: 'voice', sr: 48000, seq: count, text, mood, speaker });
      if (a.length !== b.length || a.some((v, i) => Math.abs(v - b[i]) > 1e-6)) problems.push(speaker + ': worker / fallback mismatch');
      signatures.add(a.slice(1450, 1550).join(','));
      for (const line of lines) {
        count++;
        for (const sr of [44100, 48000]) {
          const pcm = renderVoice(sr, line, mood, speaker);
          let energy = 0,
            peak = 0;
          for (const sample of pcm) {
            peak = Math.max(peak, Math.abs(sample));
            energy += sample * sample;
          }
          const rms = 10 * Math.log10(energy / pcm.length);
          min = Math.min(min, rms);
          max = Math.max(max, rms);
          longest = Math.max(longest, pcm.length / sr);
          if (!(rms > -22 && rms < -10 && peak <= 0.9 && pcm[0] === 0 && pcm.at(-1) === 0 && pcm.length < 1.55 * sr))
            problems.push(speaker + ' · ' + line + ': voice level or duration @ ' + sr + ' Hz, ' + rms.toFixed(2) + ' dB RMS');
        }
      }
    }
  } finally {
    worker.terminate();
  }
  if (signatures.size !== voices.length) problems.push('Two characters share a voice');
  return { roles: voices.length, lines: count, rmsDb: [min, max].map((v) => +v.toFixed(2)), longest: +longest.toFixed(2) };
}
