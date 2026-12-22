/** Validate the local upload guide without touching the system clipboard or an itch.io account. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { join, resolve, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(process.argv[2] || 'dist-itch');
const shots = process.env.KF_KIT_SHOTS;
if (shots) await mkdir(shots, { recursive: true });

const listed = new Set();
const manifest = await readFile(join(root, 'SHA256SUMS'), 'utf8');
for (const row of manifest.trimEnd().split(/\r?\n/)) {
  const match = row.match(/^([0-9a-f]{64})  (.+)$/);
  assert.ok(match, row);
  const [, want, name] = match;
  const path = resolve(root, name);
  assert.equal(relative(root, path).split(sep).join('/'), name);
  assert.ok(path.startsWith(root + sep) && !listed.has(name));
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  assert.equal(hash.digest('hex'), want, name);
  listed.add(name);
}

const errors = [];
const browser = await chromium.launch({ channel: process.env.KF_CHROME || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 935 } });
  const snap = async name => {
    if (shots) await page.screenshot({ path: join(shots, name + '.png') });
  };
  page.setDefaultTimeout(45000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/^https?:/, route => {
    errors.push(route.request().url());
    return route.abort();
  });
  await page.addInitScript(() => {
    window.clips = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(text) {
          window.clips.push({ text });
        },
        async write(items) {
          const [item] = items;
          window.clips.push({
            text: await (await item.getType('text/plain')).text(),
            html: await (await item.getType('text/html')).text(),
          });
        },
      },
    });
  });
  const doc = file => pathToFileURL(join(root, file)).href;
  await page.goto(doc('Start here.html'));
  await snap('top');
  const files = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('a[href^="#"]')].map(a => a.hash.slice(1));
    for (const id of ids) if (!document.getElementById(id)) throw Error('Missing target ' + id);
    return [...document.querySelectorAll('a[href], img, video')]
      .map(e => e.href || e.src)
      .filter(s => s.startsWith('file:') && !s.includes('#'));
  });
  const linked = new Set(files.map(u => relative(root, fileURLToPath(u)).split(sep).join('/')));
  linked.add('Start here.html');
  linked.delete('SHA256SUMS');
  assert.deepEqual(linked, listed);
  const bad = await page
    .locator('img')
    .evaluateAll(imgs =>
      imgs
        .filter(
          i =>
            !i.complete ||
            !i.naturalWidth ||
            i.naturalWidth !== +i.getAttribute('width') ||
            i.naturalHeight !== +i.getAttribute('height'),
        )
        .map(i => i.alt),
    );
  assert.deepEqual(bad, []);
  assert.equal(await page.locator('.gallery img').count(), 5);
  const loops = page.locator('details .art img');
  assert.equal(await loops.count(), 2);
  assert.equal(await loops.first().isVisible(), false);
  const summary = page.locator('details summary');
  await summary.click();
  for (const img of await loops.all()) {
    assert.equal(await img.isVisible(), true);
    await img.evaluate(i => i.decode());
  }
  await summary.evaluate(e => e.scrollIntoView({ block: 'center' }));
  await snap('motion');
  await summary.click();
  assert.equal(await loops.last().isVisible(), false);
  assert.equal(await page.locator('#uploads .row').count(), 4);
  const buttons = page.locator('button[data-id]');
  assert.equal(await buttons.count(), 8);
  const post = await readFile(join(root, 'page/Launch-post.txt'), 'utf8');
  assert.equal(post.trim(), (await page.locator('#headline').innerText()) + '\n\n' + (await page.locator('#announcement').innerText()));
  for (const button of await buttons.all()) {
    await button.click();
    await page.waitForFunction(() => window.clips.length > 0);
    const clip = await page.evaluate(() => window.clips.pop());
    const id = await button.getAttribute('data-id');
    assert.equal(clip.text, await page.locator('#' + id).innerText());
    if (id === 'body') assert.match(clip.html, /<h2>.+<\/h2>/);
    if (id === 'tags') assert.ok(clip.text.split(',').length <= 10);
  }
  for (const el of await page.locator('input').all()) await el.check();
  assert.equal(await page.locator('output').innerText(), '6 / 6 done');
  await snap('checks');
  for (const width of [320, 390, 620, 960, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'Page too wide at ' + width);
    for (const id of ['uploads', 'copy', 'art', 'film', 'checks']) {
      await page.locator('nav a[href="#' + id + '"]').click();
      const bounds = await page.locator('#' + id + ' .eyebrow').boundingBox();
      assert.ok(bounds.y >= 48 && bounds.y < 610, 'Missing section ' + id + ' at ' + width);
      if (width === 390 || width === 1280) await snap(id + width);
    }
  }
  const media = await page.locator('video').evaluate(async v => {
    const timeout = label => new Promise((_, no) => setTimeout(() => no(Error(label)), 25000));
    const captions = v.querySelector('track');
    const pending = new Promise((yes, no) => {
      captions.addEventListener('load', yes, { once: true });
      captions.addEventListener('error', () => no(Error('WebVTT could not be opened offline')), { once: true });
    });
    captions.track.mode = 'hidden';
    if (captions.readyState !== 2) await Promise.race([pending, timeout('Captions did not load')]);
    const cues = [...captions.track.cues];
    if (
      !cues.length ||
      !cues.every(
        (c, i) => c.text.length && c.startTime < c.endTime && c.endTime <= 41.5 && (!i || c.startTime >= cues[i - 1].endTime),
      )
    )
      throw Error('Incorrect caption timing');
    const result = { captions: cues.length, duration: null };
    if (!v.canPlayType('video/mp4; codecs="avc1.64002A, mp4a.40.2"')) return result;
    v.muted = true;
    await Promise.race([v.play(), timeout('Cannot play the trailer')]);
    result.duration = v.duration;
    v.currentTime = 41;
    await Promise.race([new Promise(resolve => (v.onended = resolve)), timeout('Cannot seek to last frame')]);
    return result;
  });
  if (media.duration !== null) assert.ok(Math.abs(media.duration - 41.5) < 0.017);
  else assert.ok(!process.env.KF_CHROME, 'System browser missing H.264 playback');
  const srt = await readFile(join(root, 'page/Kitchen-Fight-Trailer.en.srt'), 'utf8');
  assert.equal(srt.match(/^\d\d:\d\d:\d\d,\d{3} --> \d\d:\d\d:\d\d,\d{3}$/gm)?.length, media.captions);
  await page.goto(doc('page/Description.html'));
  assert.ok((await page.locator('body').innerText()).includes('Nonna’s'));
  assert.equal(await page.evaluate(() => document.characterSet), 'UTF-8');
  assert.deepEqual(errors, []);
  console.log(
    listed.size +
      ' files verified · 8 copy fields · 2 animations · 5 layouts · ' +
      media.captions +
      ' captions · ' +
      (media.duration === null
        ? 'no H.264 in this browser (checked with FFmpeg by reel.mjs)'
        : media.duration + ' s video played and seeked'),
  );
} finally {
  await browser.close();
}
