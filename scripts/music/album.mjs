/**
 * Build the five volumes of the soundtrack from the game scores. Uses the same samples,
 * mixer, seam trim, dither and fade as Save WAV in Il giradischi.
 * npm run soundtrack -- [destination] [--all | --recipes | --rivals | --classics | --caffe | --bis] [--sleeve-only]
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { installSamples, loadAudio, ROOT } from './lib/bundle.mjs';

const args = process.argv.slice(2);
const sleeveOnly = args.includes('--sleeve-only');
// Keep the original album sequence and track numbers when adding the two new records.
const caffe = new Set('caprese gricia saltimbocca lasagne norma risotto affogato granita zabaione baci'.split(' '));
const bis = new Set('b_cipolla b_avocado b_glassa b_bacon b_pollo b_zucchina b_bocconcino b_ricotta_fresca b_polpetta b_piselli b_funghi b_curcuma b_nocciola b_limoncello b_albume b_spalma'.split(' '));
const volumes = [
  {
    key: 'recipes',
    title: 'La musica in cucina',
    subtitle: 'Original Game Soundtrack',
    count: 15,
    select: (p) => (p.dish && !caffe.has(p.dish)) || p.id === 'tavola',
    closer: 'tavola',
    cover: '../../src/artwork/maestro.webp',
    byline: '15 original instrumentals · Kitchen Fight! · 2026',
    footer: '14 recipes · 15 original themes',
    notes: 'Tracks 1–14 accompany the fourteen recipes, each played once with a short fade at the repeat. Track 15 closes the story.',
  },
  {
    key: 'rivals',
    title: 'I rivali',
    subtitle: 'I rivali',
    count: 19,
    select: (p) => p.rival && !bis.has(p.rival),
    closer: 'finalboss',
    cover: './rivali.webp',
    byline: '17 original themes and two arrangements · Kitchen Fight! · 2026',
    footer: '19 rivals · 19 duels',
    notes:
      'The Ketchup Baron takes the podium. Rossini opens for the giant tin can and Verdi closes for the food court. In between are seventeen new battle themes.',
  },
  {
    key: 'classics',
    title: 'Cartoline d’Italia',
    subtitle: 'Cartoline d’Italia',
    count: 8,
    select: (p) => !p.rival && p.composer !== 'Kitchen Fight',
    cover: '../../src/artwork/tavola.webp',
    byline: 'Eight instrumental arrangements · Kitchen Fight! · 2026',
    footer: 'Overture, interludes and curtain calls',
    notes:
      'The title, menus, four kitchens and two curtain calls. The other two classical arrangements, for the first and last rivals, are on I rivali.',
  },
  {
    key: 'caffe',
    title: 'Al caffè con Nonna',
    subtitle: 'Al caffè con Nonna',
    count: 10,
    select: (p) => caffe.has(p.dish),
    cover: './caffe.webp',
    byline: 'Ten original pieces · Kitchen Fight! · 2026',
    footer: 'Six kitchens and four little desserts',
    notes: 'From a terrace in Capri to a tram in Milan. The last four tracks accompany espresso, lemon ice, Marsala custard and two little almond biscuits.',
  },
  {
    key: 'bis',
    title: 'Un altro bis!',
    subtitle: 'Un altro bis!',
    count: 16,
    select: (p) => bis.has(p.rival),
    cover: './bis.webp',
    byline: 'Sixteen original battle themes · Kitchen Fight! · 2026',
    footer: 'From the onion diva to the duke',
    notes: 'Donna Cipolla takes the stage. Listen for the pods in three-part harmony, a meatball rolling down the bass strings and a pirate jig on the way to Sicily.',
  },
];
const all = args.includes('--all');
const choice = volumes.filter((v) => args.includes('--' + v.key));
assert.ok(choice.length + Number(all) <= 1, 'Select one volume or --all');
const selected = all ? volumes : [choice[0] ?? volumes[0]];
const output = args.find((a) => !a.startsWith('--'));
const root = path.resolve(
  output || (all ? 'dist-album/complete' : selected[0] === volumes[0] ? 'dist-album' : 'dist-album/' + selected[0].key),
);
const rate = 48000;
const artist = 'Kitchen Fight!';
const pad = (n) => String(n).padStart(2, '0');

async function jackets(tracks, volume, number, dir, cover) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1254, height: 1254 } });
    await page.goto(new URL('./sleeve.html', import.meta.url).href);
    await page.evaluate(
      async ({ list, sleeve, disc }) => {
        const add = (host, el, str) => {
          const child = document.createElement(el);
          if (str) child.textContent = str;
          host.append(child);
          return child;
        };
        const length = (pieces) => Math.round(pieces.reduce((t, p) => t + p.seconds, 0));
        const time = (t) => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
        document.querySelector('#total').textContent = time(length(list));
        document.body.className = sleeve.key;
        const front = document.querySelector('#front');
        const art = document.querySelector('header img');
        art.src = sleeve.cover;
        await art.decode();
        front.style.setProperty('--cover', 'url("' + art.src + '")');
        document.querySelector('.deck').textContent = sleeve.subtitle;
        document.querySelector('h2').textContent = sleeve.title;
        document.querySelector('aside small:last-child').textContent = 'KF · ' + disc;
        document.querySelector('footer').firstChild.textContent = sleeve.footer;
        const main = list.filter((p) => p.id !== sleeve.closer);
        const finale = list.find((p) => p.id === sleeve.closer);
        const split = Math.ceil(main.length / 2);
        for (const [i, side] of [main.slice(0, split), main.slice(split)].entries()) {
          const el = add(document.querySelector('#sides'), 'div');
          const head = add(el, 'h3', i ? 'Lato B' : 'Lato A');
          add(head, 'span', time(length(side)));
          const ol = add(el, 'ol');
          for (const track of side) {
            const row = add(ol, 'li');
            add(row, 'i', track.n);
            const title = add(row, 'div');
            add(title, 'b', track.id === 'boss' ? 'William Tell · Galop' : track.piece);
            add(title, 'small', track.where + ' · ' + track.by);
            add(row, 'time', time(Math.round(track.seconds)));
          }
        }
        const end = document.querySelector('#bonus');
        if (finale) {
          add(end, 'i', finale.n);
          add(end, 'b', finale.piece);
          add(end, 'small', finale.where + ' · ' + finale.by);
          add(end, 'time', time(Math.round(finale.seconds)));
        } else end.remove();
        await document.fonts.load('30px Lilita');
        await document.fonts.load('90px Lobster');
        await document.fonts.ready;
        if ([...document.fonts].some((font) => font.status !== 'loaded')) throw Error('Missing cover fonts');
        const overflow = [...document.querySelectorAll('li, section, #bonus')].filter(
          (el) => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight,
        );
        if (overflow.length) {
          const failures = overflow.map(
            (el) =>
              (el.id || el.innerText.replace(/\s+/g, ' ')) +
              ' +' +
              (el.scrollWidth - el.clientWidth) +
              'x' +
              (el.scrollHeight - el.clientHeight),
          );
          throw Error('The ' + sleeve.key + ' sleeve overflows at ' + failures.join(', '));
        }
        if (
          document.querySelector('footer').getBoundingClientRect().bottom >
          document.querySelector('#reverse').getBoundingClientRect().bottom - 40
        )
          throw Error('Track list overlaps the lower border');
      },
      { list: tracks, sleeve: { ...volume, select: undefined }, disc: number },
    );
    await page.locator('#front').screenshot({ path: cover, quality: 97 });
    await page.locator('#reverse').screenshot({ path: path.join(dir, 'Track list.jpg'), quality: 96 });
  } finally {
    await browser.close();
  }
}

async function makeAlbum(modules, bank, encodeRecording, volume, dir) {
  const { MUSIC_PIECES, INSTRUMENT_CREDITS } = modules.user;
  const number = pad(volumes.indexOf(volume) + 1);
  const name = artist + ' - ' + volume.subtitle;
  const cover = path.join(dir, 'Cover.jpg');
  const tracks = MUSIC_PIECES.filter(volume.select).map((p, i) => {
    const s = modules.SONGS[p.id];
    const steps = s.form.reduce((n, k) => n + s.sections[k].bars * s.barSteps, 0);
    const tail = s.loopFrom === null ? (s.tail ?? 2.5) : 0;
    return { ...p, n: pad(i + 1), by: p.note || p.composer, seconds: (60 * steps) / s.stepsPerBeat / s.bpm + tail };
  });
  assert.equal(tracks.length, volume.count, 'Check the number of tracks on the reverse sleeve');
  if (volume.closer) assert.equal(tracks.at(-1).id, volume.closer);
  await fs.mkdir(dir, { recursive: true });
  await jackets(tracks, volume, number, dir, cover);
  if (sleeveOnly) return;
  assert.ok(bank?.sets, 'Missing recorded instruments');
  const { renderSong, LOOP_PAD } = modules.render;
  const credits = INSTRUMENT_CREDITS.join('\n');
  const order = ['#EXTM3U'];
  for (const track of tracks) {
    const { piece, where, n, id, by } = track;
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
    const tags = {
      title: piece,
      album: name,
      artist,
      album_artist: artist,
      composer: track.composer,
      track: n + '/' + tracks.length,
      date: track.year,
      genre: 'Soundtrack',
      comment: where + ' · ' + by + '\n' + credits,
    };
    execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-i',
        'pipe:0',
        '-i',
        cover,
        '-map',
        '0:a:0',
        '-map',
        '1:v:0',
        '-map_metadata',
        '-1',
        '-c:a',
        'libmp3lame',
        '-b:a',
        '256k',
        '-c:v',
        'copy',
        '-disposition:v',
        'attached_pic',
        '-id3v2_version',
        '3',
        ...Object.entries(tags).flatMap(([k, v]) => ['-metadata', k + '=' + v]),
        '-metadata:s:v',
        'title=Album cover',
        '-metadata:s:v',
        'comment=Cover (front)',
        dest,
      ],
      { input: Buffer.from(await blob.arrayBuffer()), windowsHide: true },
    );
    order.push('#EXTINF:' + Math.round(track.seconds) + ',' + artist + ' - ' + piece, filename);
    console.log(n + '  ' + piece + ' · ' + where);
  }
  await fs.writeFile(path.join(dir, 'Kitchen Fight.m3u8'), order.join('\n') + '\n');
  await fs.writeFile(
    path.join(dir, 'Credits.txt'),
    [
      name,
      volume.byline,
      'https://github.com/bonegor/kitchenfight/tree/main',
      '',
      volume.notes,
      'Cover illustration made with OpenAI ImageGen. Type set in Lobster and Lilita One.',
      '',
      ...tracks.map(
        (t) => t.n + '  ' + t.piece + '  /  ' + t.where + '  /  ' + t.by + (t.composer === 'Kitchen Fight' ? '' : ' · ' + t.year),
      ),
      '',
      'Instruments in the game',
      '',
      credits,
      '',
      'Full source notes and licences',
      'https://github.com/bonegor/kitchenfight/blob/main/docs/credits/music-samples.md',
      '',
    ].join('\n'),
  );
  console.log('Album written to ' + dir);
  return order.slice(1).map((s) => (s.startsWith('#') ? s : path.basename(dir) + '/' + s));
}

const modules = await loadAudio({
  songFile: path.join(ROOT, 'src/audio/musiccredits.ts'),
  render: true,
  samples: true,
});
const bank = !sleeveOnly && installSamples(modules);
const {
  user: { encodeRecording },
} = await loadAudio({ songFile: path.join(ROOT, 'src/audio/recording.ts') });
const playlist = ['#EXTM3U'];
for (const track of modules.user.MUSIC_PIECES)
  assert.equal(volumes.filter((v) => v.select(track)).length, 1, 'A piece must appear on exactly one volume: ' + track.id);
for (const volume of selected) {
  const folder = pad(volumes.indexOf(volume) + 1) + ' - ' + volume.title;
  const rows = await makeAlbum(modules, bank, encodeRecording, volume, all ? path.join(root, folder) : root);
  if (rows) playlist.push(...rows);
}
if (all && !sleeveOnly) await fs.writeFile(path.join(root, 'Kitchen Fight - Complete.m3u8'), playlist.join('\n') + '\n');
