/**
 * Package the original dish themes in menu order, then the finale. Uses the same samples,
 * mixer, seam trim, dither and fade as Save WAV in Il giradischi.
 * npm run soundtrack -- [destination] [--sleeve-only]
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { installSamples, loadAudio, ROOT } from './lib/bundle.mjs';

const args = process.argv.slice(2);
const sleeveOnly = args.includes('--sleeve-only');
const dir = path.resolve(args.find(a => !a.startsWith('--')) || 'dist-album');
const name = 'Kitchen Fight! - Original Game Soundtrack';
const rate = 48000;
const artist = 'Kitchen Fight!';
const cover = path.join(dir, 'Cover.jpg');
const pad = n => String(n).padStart(2, '0');

async function jackets(tracks) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1254, height: 1254 } });
    await page.goto(new URL('./sleeve.html', import.meta.url).href);
    await page.evaluate(async list => {
      const add = (host, el, str) => {
        const child = document.createElement(el);
        if (str) child.textContent = str;
        host.append(child);
        return child;
      };
      const length = pieces => Math.round(pieces.reduce((t, p) => t + p.seconds, 0));
      const time = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
      document.querySelector('#total').textContent = time(length(list));
      const dishes = list.filter(p => p.dish);
      const finale = list.find(p => p.id === 'tavola');
      const split = Math.ceil(dishes.length / 2);
      for (const [i, side] of [dishes.slice(0, split), dishes.slice(split)].entries()) {
        const el = add(document.querySelector('#sides'), 'div');
        const head = add(el, 'h3', i ? 'Lato B' : 'Lato A');
        add(head, 'span', time(length(side)));
        const ol = add(el, 'ol');
        for (const track of side) {
          const row = add(ol, 'li');
          add(row, 'i', track.n);
          const title = add(row, 'div');
          add(title, 'b', track.piece);
          add(title, 'small', track.where + ' · ' + track.note);
          add(row, 'time', time(Math.round(track.seconds)));
        }
      }
      const end = document.querySelector('#bonus');
      add(end, 'i', finale.n);
      add(end, 'b', finale.piece);
      add(end, 'small', finale.where + ' · ' + finale.note);
      add(end, 'time', time(Math.round(finale.seconds)));
      await document.fonts.ready;
      if ([...document.fonts].some(font => font.status !== 'loaded')) throw Error('Missing cover fonts');
      if ([...document.querySelectorAll('li, section')].some(el => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight))
        throw Error('The sleeve no longer fits the track list');
      if (document.querySelector('footer').getBoundingClientRect().bottom > document.querySelector('#reverse').getBoundingClientRect().bottom - 40)
        throw Error('Track list overlaps the lower border');
    }, tracks);
    await page.locator('#front').screenshot({ path: cover, quality: 97 });
    await page.locator('#reverse').screenshot({ path: path.join(dir, 'Track list.jpg'), quality: 96 });
  } finally {
    await browser.close();
  }
}

async function makeAlbum() {
  const modules = await loadAudio({
    songFile: path.join(ROOT, 'src/audio/musiccredits.ts'), render: true, samples: true,
  });
  const { MUSIC_PIECES, INSTRUMENT_CREDITS } = modules.user;
  const tracks = MUSIC_PIECES.filter(p => p.dish || p.id === 'tavola').map((p, i) => {
    const s = modules.SONGS[p.id];
    const steps = s.form.reduce((n, k) => n + s.sections[k].bars * s.barSteps, 0);
    const tail = s.loopFrom === null ? (s.tail ?? 2.5) : 0;
    return { ...p, n: pad(i + 1), seconds: 60 * steps / s.stepsPerBeat / s.bpm + tail };
  });
  assert.equal(tracks.length, 15, 'Check the number of tracks on the reverse sleeve');
  await fs.mkdir(dir, { recursive: true });
  await jackets(tracks);
  if (sleeveOnly) return;
  const bank = installSamples(modules);
  assert.ok(bank?.sets, 'Missing recorded instruments');
  const { user: { encodeRecording } } = await loadAudio({ songFile: path.join(ROOT, 'src/audio/recording.ts') });
  const { renderSong, LOOP_PAD } = modules.render;
  const credits = INSTRUMENT_CREDITS.join('\n');
  const order = ['#EXTM3U'];
  for (const track of tracks) {
    const { piece, where, n, id, note } = track;
    const filename = n + ' - ' + piece.replace(/[<>:"/\\|?*]/g, '-') + '.mp3';
    const dest = path.join(dir, filename);
    // Node can work uninterrupted. The browser's shared MessageChannel
    // would otherwise keep this CLI alive after the last file was saved.
    const slicer = new modules.dsp.Slicer(Infinity);
    const mix = await renderSong(modules.SONGS[id], rate, { slicer });
    assert.deepEqual(mix.stats.warnings, [], piece + ' has renderer warnings');
    const frames = mix.loop ? mix.loopEnd - LOOP_PAD * rate : mix.length;
    assert.ok(Math.abs(frames / rate - track.seconds) < 0.001);
    const blob = await encodeRecording(id, { ...mix, frames, rate, sampled: true }, slicer);
    const tags = { title: piece, album: name, artist, album_artist: artist, composer: track.composer,
      track: n + '/' + tracks.length, date: track.year, genre: 'Soundtrack', comment: where + ' · ' + note + '\n' + credits };
    execFileSync('ffmpeg', [
      '-v','error','-y','-i','pipe:0','-i',cover,'-map','0:a:0','-map','1:v:0','-map_metadata','-1',
      '-c:a','libmp3lame','-b:a','256k','-c:v','copy','-disposition:v','attached_pic','-id3v2_version','3',
      ...Object.entries(tags).flatMap(([k, v]) => ['-metadata', k + '=' + v]),
      '-metadata:s:v','title=Album cover','-metadata:s:v','comment=Cover (front)',dest,
    ], { input: Buffer.from(await blob.arrayBuffer()), windowsHide: true });
    order.push('#EXTINF:' + Math.round(track.seconds) + ',' + artist + ' - ' + piece, filename);
    console.log(n + '  ' + piece + ' · ' + where);
  }
  await fs.writeFile(path.join(dir, 'Kitchen Fight.m3u8'), order.join('\n') + '\n');
  await fs.writeFile(path.join(dir, 'Credits.txt'), [
    name, '15 original instrumentals · Kitchen Fight! · 2026', 'https://github.com/bonegor/kitchenfight/tree/main',
    '', 'Tracks 1–14 accompany the fourteen recipes, each played once with a short fade at the repeat. Track 15 closes the story.',
    'Cover illustration made with OpenAI ImageGen. Type set in Lobster and Lilita One.', '',
    ...tracks.map(t => t.n + '  ' + t.piece + '  /  ' + t.where + '  /  ' + t.note),
    '', 'Instruments in the game', '', credits,
    '', 'Full source notes and licences', 'https://github.com/bonegor/kitchenfight/blob/main/docs/credits/music-samples.md', '',
  ].join('\n'));
  console.log('Album written to ' + dir);
}

await makeAlbum();
