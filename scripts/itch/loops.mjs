/** Two optional listing images. The cover and fight stay still until opened in the guide. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { edit, setupScene } from './trailer.mjs';

const out = process.argv[2] || 'dist-itch/page';
const rate = 20;
const opts = { windowsHide: true };

async function encode(name, frames, widths, ratio) {
  // A single colour table and ordered dithering leave unchanging pixels alone.
  const path = join(out, name + '.gif');
  const input = Buffer.concat(frames);
  for (const width of widths) {
    const filter = [
      'scale=' + width + ':-2:flags=lanczos,split[a][b]',
      '[a]palettegen=reserve_transparent=1[p]',
      '[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle',
    ].join(';');
    const data = execFileSync(
      'ffmpeg',
      [
        '-v', 'error', '-xerror', '-threads', '3', '-f', 'image2pipe', '-framerate', String(rate), '-c:v', 'png',
        '-i', 'pipe:0', '-filter_threads', '3', '-vf', filter, '-loop', '0', '-f', 'gif', 'pipe:1',
      ],
      { ...opts, input, maxBuffer: 32 * 1024 * 1024 },
    );
    if (data.length >= 3000000) continue;
    assert.ok(data.includes(Buffer.from('NETSCAPE2.0\x03\x01\x00\x00')), 'Missing infinite loop');
    await writeFile(path, data);
    const [video] = JSON.parse(execFileSync(
      'ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', path], opts,
    )).streams;
    assert.equal(video.codec_name, 'gif');
    assert.equal(video.width, width);
    assert.equal(video.height, Math.round(width / ratio));
    assert.equal(+video.nb_read_frames, frames.length);
    assert.equal(+video.duration, frames.length / rate);
    console.log(path, video.width + ' × ' + video.height, video.nb_read_frames, 'frames ·', data.length, 'bytes');
    return;
  }
  throw Error('Could not fit ' + name + ' into 3 MB');
}

async function duel(browser) {
  // A stationary chef keeps the view still and the detail intact in a small GIF.
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.setDefaultTimeout(90000);
  const { action } = edit.find(c => c.id === 'pizza');
  const scene = { id: 'pineapple', length: 2.5, action: { ...action, count: 18, stationary: true } };
  await setupScene(page, scene);
  await page.evaluate(() => {
    window.__kf.run.fx.flashesEnabled = false;
    return window.shoot(0);
  });
  const frames = [];
  for (let i = 0; i < scene.length * rate; ++i) {
    await page.evaluate(f => window.shoot(f), i * (60 / rate) + 20);
    frames.push(await page.screenshot({ type: 'png' }));
  }
  assert.deepEqual(errors, []);
  assert.ok(await page.evaluate(() => window.events.length > 10));
  await page.close();
  await encode('Pineapple-King', frames, [768, 704, 640, 576, 512], 16 / 9);
}

// Draw separate ribbons and hand-shaped glints above the original, still illustration.
// Time is a fraction of one cycle, so even the last → first transition is one frame.
function steam(t) {
  const img = document.images[0];
  const canvas = document.querySelector('canvas');
  const g = canvas.getContext('2d');
  const pi = Math.PI;
  const tau = 2 * pi;
  g.drawImage(img, 0, 0);
  for (const [x, y, delay, lean] of [
    [241, 349, 0.01, 11],
    [283, 311, 0.32, -19],
    [322, 310, 0.67, -25],
    [372, 333, 0.47, 8],
  ]) {
    const age = (2 * t + delay) % 1;
    const rise = 83 + 13 * Math.sin(tau * (t + delay));
    const trail = new Path2D();
    for (const edge of [1, -1]) {
      for (let i = 0; i <= 25; i++) {
        const f = edge === 1 ? i / 25 : 1 - i / 25;
        const u = 0.83 * f + 0.67 * age;
        const offset = (5 + 7 * u) * Math.sin(tau * (1.33 * u + delay - age * 0.47));
        const radius = (2.3 + 4.7 * u) * Math.sin(pi * f);
        trail.lineTo(x + lean * u + offset + edge * radius, y - rise * u);
      }
    }
    trail.closePath();
    g.save();
    g.globalAlpha = Math.sin(pi * age) ** 1.25 * 0.78;
    g.fillStyle = '#fff8de';
    g.shadowColor = '#ffdb91';
    g.shadowBlur = 7;
    g.fill(trail);
    g.restore();
  }

  for (const [x, y, peak, r] of [
    [86, 66, 0.01, 20],
    [227, 105, 0.15, 14],
    [516, 27, 0.23, 24],
    [424, 204, 0.35, 12],
    [396, 403, 0.47, 23],
    [559, 339, 0.59, 18],
    [119, 257, 0.73, 21],
    [283, 371, 0.86, 14],
  ]) {
    const phase = ((1.5 + t - peak) % 1) - 0.5;
    if (Math.abs(phase) >= 0.105) continue;
    const size = r * Math.cos(phase * pi / 0.21) ** 2;
    g.save();
    g.translate(x, y);
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, size * 1.42);
    glow.addColorStop(0, '#fffac1');
    glow.addColorStop(1, '#ffc04000');
    g.fillStyle = glow;
    g.fillRect(-2 * size, -2 * size, 4 * size, 4 * size);
    g.scale(size * 0.81, size);
    g.rotate(phase * 9 + 0.2);
    g.fillStyle = '#fffffc';
    g.beginPath();
    g.moveTo(1, 0);
    for (let j = 0; j < 4; j++) {
      g.quadraticCurveTo(0.095, 0.095, 0, 1);
      g.rotate(pi / 2);
    }
    g.fill();
    g.restore();
  }
  return canvas.toDataURL('image/png').split(',')[1];
}

async function cover(browser) {
  const page = await browser.newPage();
  const jpg = await readFile(join(out, 'Cover-630x500.jpg'));
  await page.setContent('<img src="data:image/jpeg;base64,' + jpg.toString('base64') + '"><canvas width="630" height="500"></canvas>');
  await page.evaluate(() => document.images[0].decode());
  const frames = [];
  const n = rate * 4;
  for (let i = 0; i < n; i++) {
    frames.push(Buffer.from(await page.evaluate(steam, i / n), 'base64'));
  }
  await page.close();
  await encode('Cover-630x500', frames, [630], 630 / 500);
}

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
try {
  if (process.argv[3] !== '--cover-only') await duel(browser);
  if (process.argv[3] !== '--duel-only') await cover(browser);
} finally {
  await browser.close();
}
