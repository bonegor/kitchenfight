// Exercise a real unzipped release under a nested, cross-site HTML5 game frame.
// Playwright intercepts both origins. No credentials, uploads or network calls.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, readdir, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';

const argv = process.argv.slice(2);
const engine = argv.find(s => s.startsWith('--browser='))?.split('=')[1] ?? 'chromium';
const file = resolve(argv.find(s => s.endsWith('.zip')) ?? 'dist-itch/uploads/Kitchen-Fight-HTML5.zip');
const shots = process.env.KF_EMBED_SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const temp = await realpath(tmpdir());
const root = await mkdtemp(join(temp, 'kitchen-embed-'));
const host = 'https://kitchen-store.test/game/';
const cdn = 'https://html-game.test/html/3756/itch/';
const width = 960;
const height = 540;
let browser;

async function session({ restricted = false, touch = false } = {}) {
  const page = await browser.newPage({
    viewport: touch ? { width: 390, height: 844 } : { width, height: height + 60 },
    hasTouch: touch,
    isMobile: touch && engine !== 'firefox',
    acceptDownloads: true,
  });
  const errors = [];
  page.setDefaultTimeout(45000);
  const files = new Set((await readdir(join(root, 'assets'))).map(f => 'assets/' + f));
  const requests = new Set();
  const blocked = [];
  if (restricted)
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Storage blocked by browser', 'SecurityError');
        },
      });
    });
  page.on('pageerror', e => errors.push(e.stack ?? e.message));
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 240));
    if (/gamepad.*(denied|allow|policy)/i.test(m.text())) blocked.push(m.type());
  });
  let release;
  const gate = new Promise(r => {
    release = r;
  });
  const permissions = restricted ? 'fullscreen' : 'autoplay; gamepad; fullscreen';
  const markup = `<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">
    <style>body{margin:0;background:#0c3034}iframe{display:block;width:100%;height:${touch ? '100vh' : height + 'px'};border:0}</style>
    <button id="launch">Launch game</button>
    <iframe title="Kitchen Fight!" allow="${permissions}" sandbox="allow-scripts allow-same-origin allow-downloads allow-popups allow-forms allow-modals"></iframe>
    <button id="outside">Outside game</button>
    <script>launch.onclick = () => { launch.remove(); document.querySelector("iframe").src = "${cdn}index.html" }</script>`;
  await page.route('**/*', async route => {
    const url = route.request().url();
    if (url === host) return route.fulfill({ contentType: 'text/html', body: markup });
    const asset = decodeURIComponent(url.slice(cdn.length));
    if (!url.startsWith(cdn) || !(asset === 'index.html' || files.has(asset))) {
      errors.push('Off-site or missing resource · ' + url.slice(0, 160));
      return route.abort();
    }
    if (asset.endsWith('.js')) await gate;
    requests.add(asset);
    return route.fulfill({ path: join(root, asset) });
  });
  await page.goto(host);
  const loading = page.waitForEvent('framenavigated', f => f.url() === cdn + 'index.html');
  await page.locator('#launch').click();
  const frame = await loading;
  const shot = async label => {
    if (shots) {
      if (label !== 'boot')
        await frame.evaluate(async () => {
          await document.fonts.ready;
          // A paused fight freezes any toast in flight. Its finish promise
          // will only resolve after Resume, which comes after this picture.
          const transitions = document.getAnimations().filter(a => {
            const timing = a.effect?.getComputedTiming();
            return a.playState === 'running' && timing?.iterations === 1 && timing.endTime < 600;
          });
          await Promise.race([
            Promise.all(transitions.map(a => a.finished.catch(() => {}))),
            new Promise(resolve => setTimeout(resolve, 1200)),
          ]);
        });
      await page.locator('iframe').screenshot({ path: join(shots, engine + '-' + label + '.png') });
    }
  };
  try {
    await frame.locator('#arrival').waitFor();
    assert.equal(await frame.locator('#arrival img').evaluate(img => img.complete && !!img.naturalWidth), true);
    if (!touch) await shot('boot');
  } finally {
    release();
  }
  await frame.waitForSelector('.press-start');
  assert.equal(await frame.locator('#arrival').count(), 0);
  assert.equal(await frame.locator('link[rel=canonical]').count(), 0);
  assert.equal(await frame.locator('link[rel=preload]').count(), 3);
  assert.equal(await frame.evaluate(() => document.fonts.check("1em 'Lilita One'")), true);
  const autosave = await frame.evaluate(() => window.__kf.canSave);
  if (restricted) assert.equal(autosave, false);
  assert.equal(await frame.locator('.session-only').count(), Number(!autosave));
  const screen = name => frame.waitForFunction(t => window.__kf?.ui.current === t, name);
  const game = () => frame.waitForFunction(() => window.__kf?.run?.state === 'playing' && window.__kf.run.time > 0);
  const finish = async () => {
    await page.context().close();
    assert.deepEqual(errors, []);
    assert.ok(blocked.length < 4, 'Gamepad policy retried every frame');
    console.log(
      engine,
      restricted ? 'restricted' : 'standard',
      touch ? 'phone' : 'desktop',
      requests.size + ' resources · ' + (autosave ? 'autosave' : 'session only') + ' · no asset or page errors',
    );
  };
  return { page, frame, screen, game, finish, shot, autosave };
}

// Optional real-time test in a fresh player. Match the first speech buffer
// to the PCM sent back by the worker. A generated line can arrive too late
// for its bubble, so receiving a reply alone does not count as hearing it.
async function greeting() {
  const { frame, screen, finish } = await session();
  await frame.evaluate(() => {
    const sounds = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const result = start.apply(this, args);
      if (this.buffer?.numberOfChannels === 1) sounds.push(this.buffer);
      return result;
    };
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (message, ...args) {
      if (message?.type === 'voice' && message.speaker === 'nonna') {
        const asked = performance.now();
        const reply = event => {
          if (event.data.seq !== message.seq) return;
          this.removeEventListener('message', reply);
          const pcm = event.data.data;
          if (!(pcm instanceof Float32Array) || !pcm.some(sample => Math.abs(sample) > 0.02)) return;
          const lag = Math.round(performance.now() - asked);
          window.greeting = () => {
            const played = sounds.some(buffer => {
              if (buffer.length !== pcm.length) return false;
              const samples = buffer.getChannelData(0);
              return samples.every((sample, i) => sample === pcm[i]);
            });
            return { played, lag };
          };
        };
        this.addEventListener('message', reply);
      }
      return post.call(this, message, ...args);
    };
  });
  await frame.locator('.press-start').click();
  await screen('story');
  await frame.waitForFunction(() => !!window.greeting);
  const { played, lag } = await frame.evaluate(() => window.greeting());
  assert.ok(played, 'Nonna’s opening voice missed the speech bubble at ' + lag + ' ms');
  console.log('Nonna’s opening line played · ' + lag + ' ms after request');
  await finish();
}

async function desktop() {
  const { page, frame: f, screen, game, finish, shot, autosave } = await session();
  console.log('Checking embedded play, audio, focus changes and progress');
  await f.locator('.title .utility').filter({ hasText: 'Settings' }).click();
  const fullscreen = f.locator('.settings .btn').filter({ hasText: 'Fullscreen' });
  if (engine === 'chromium') {
    await fullscreen.click();
    await f.waitForFunction(() => !!document.fullscreenElement);
    await fullscreen.click();
    await f.waitForFunction(() => !document.fullscreenElement);
  }
  const numbers = f.getByRole('switch', { name: 'Damage numbers' });
  const previous = await numbers.getAttribute('aria-checked');
  await numbers.click();
  const next = await numbers.getAttribute('aria-checked');
  assert.notEqual(next, previous);
  await f.locator('.settings .btn.green').click();
  await f.locator('.press-start').click();
  await screen('story');
  await page.keyboard.press('Enter');
  await screen('charselect');
  await page.keyboard.press('Enter');
  await screen('stageselect');
  await f.locator('[data-service=sweets]').click();
  await shot('sweets');
  assert.equal(await f.locator('.sweet-menu .dish-card').count(), 4);
  assert.ok(
    await f.locator('.menu-scroll').evaluate(el => el.scrollHeight - el.clientHeight <= 2),
    'The stamp card and four desserts should fit in the default embed',
  );
  await f.locator('[data-dish=granita]').click();
  await game();
  await page.keyboard.down('d');
  await f.waitForFunction(() => window.__kf.run.player.x > 8);
  await page.keyboard.up('d');
  await page.locator('#outside').click();
  await screen('pause');
  await shot('paused');
  const available = await f.evaluate(() => !!(window.AudioContext || window.webkitAudioContext));
  if (available) {
    await f.waitForFunction(
      () => {
        const s = window.__kfSampler.status();
        return s.ctx === 'running' && s.bankReady && s.tracks.granita && s.playing === 'granita';
      },
      undefined,
      { timeout: 75000 },
    );
  }
  await f.locator('.pause-panel .btn.green').click();
  await game();
  await page.keyboard.press('p');
  await screen('pause');
  await page.reload();
  await page.locator('#launch').click();
  const refreshed = page.frameLocator('iframe');
  await refreshed.locator('.press-start').waitFor();
  if (autosave) {
    assert.equal(await refreshed.locator('.title').evaluate(() => String(window.__kf.save.settings.damageNumbers)), next);
  }
  await finish();
}

async function phone() {
  const { page, frame: f, screen, game, finish, shot } = await session({ restricted: true, touch: true });
  console.log('Checking mobile embeds with storage disabled');
  await shot('session');
  await f.locator('.session-only').tap();
  await f.locator('.save-status', { hasText: 'unavailable' }).waitFor();
  const [backup] = await Promise.all([page.waitForEvent('download'), f.locator('[data-export]').tap()]);
  assert.equal(await backup.failure(), null);
  const save = JSON.parse(await readFile(await backup.path(), 'utf8'));
  assert.equal(save.format, 'kitchenfight.progress');
  await f.locator('.progress .btn.green').tap();
  await f.locator('.press-start').tap();
  await f.locator('.story .btn.green').tap();
  await screen('charselect');
  await f.locator('.btn.green').tap();
  await f.locator('[data-service=tasting]').tap();
  await f.locator('[data-dish=caprese]').tap();
  await game();
  await f.locator('.hud-pause').tap();
  await screen('pause');
  await page.setViewportSize({ width: 844, height: 390 });
  await f.waitForFunction(() => window.innerWidth > window.innerHeight && !window.__kf.renderer.needsFrame);
  await shot('rotated');
  await f.locator('.pause-panel .btn.green').tap();
  await shot('resumed');
  await game();
  await f.evaluate(() => window.__kf.quitRun());
  await f.locator('.report-status', { hasText: 'Session only' }).waitFor();
  await shot('no-store');
  await finish();
}

try {
  execFileSync(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'), ['-m', 'zipfile', '-e', file, root], {
    windowsHide: true,
  });
  browser = await { chromium, firefox, webkit }[engine].launch();
  if (argv.includes('--greeting')) await greeting();
  await desktop();
  await phone();
  console.log('Embedded release passed · ' + basename(file));
} finally {
  await browser?.close();
  const check = await realpath(root);
  if (dirname(check) === temp && relative(temp, check).startsWith('kitchen-embed-') && !relative(temp, check).includes(sep))
    await rm(check, { recursive: true, force: true });
}
