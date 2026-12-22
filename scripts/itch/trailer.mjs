/**
 * Render real combat, chef selection and the dessert board at 60 fps.
 * Run with a dev server. The first pass makes stills for reviewing the cuts.
 * Add --film to write short lossless clips for the final edit.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { setup } from './scenes.mjs';

export const edit = [
  {
    id: 'challenge',
    length: 4,
    action: {
      dish: 'carbonara',
      chef: 'nonna',
      at: 909,
      number: 48175,
      count: 13,
      gear: ['ciabatta', 'mattarello'],
      rank: 5,
      bossPlace: [153, 54],
      rival: 1,
      openAttack: 0,
      noBanner: true,
      heading: 1.04,
      turn: 0.044,
      telephoto: 1.77,
    },
  },
  {
    id: 'yolks',
    length: 4,
    action: {
      dish: 'carbonara',
      chef: 'enzo',
      gear: ['mattarello', 'forchette', 'moka'],
      at: 271,
      step: 1,
      pickup: [156, 34],
      heading: 0.8,
      turn: -0.021,
      count: 36,
    },
  },
  { id: 'method', length: 2.5 },
  { id: 'roster', length: 2, card: 'Seven chefs' },
  {
    id: 'coast',
    length: 2.5,
    action: {
      dish: 'vongole',
      chef: 'sofia',
      gear: ['tridente', 'spaghetti', 'olive_oro'],
      number: 5188,
      step: 1,
      turn: 0.024,
      heading: 1.6,
    },
  },
  { id: 'kitchens', length: 2.5, card: '24 Italian recipes' },
  {
    id: 'pizza',
    length: 2.5,
    action: {
      dish: 'margherita',
      chef: 'peppe',
      gear: ['pizza', 'coltelli', 'peperoncino', 'forchette'],
      at: 907,
      rival: 2,
      number: 55091,
      openAttack: 0,
    },
  },
  { id: 'sweets', length: 2.5, card: 'Four quick dessert missions' },
  {
    id: 'ice',
    length: 2.5,
    action: {
      dish: 'granita',
      chef: 'sofia',
      gear: ['tridente', 'peperoncino', 'olive'],
      number: 6159,
      at: 94,
      rank: 4,
      count: 22,
      rival: 2,
      openAttack: 0,
    },
  },
  {
    id: 'chocolate',
    length: 3,
    action: {
      dish: 'baci',
      chef: 'enzo',
      gear: ['mattarello', 'spaghetti'],
      number: 6466,
      at: 94,
      rank: 5,
      count: 24,
      rival: 1,
      openAttack: 0,
    },
  },
  {
    id: 'saffron',
    length: 2.5,
    action: {
      dish: 'risotto',
      chef: 'tommaso',
      gear: ['forma', 'olive', 'pesto', 'peperoncino'],
      number: 5792,
      at: 903,
      rival: 2,
      openAttack: 1,
    },
  },
  {
    id: 'leap',
    length: 2.5,
    action: {
      dish: 'saltimbocca',
      chef: 'concetta',
      gear: ['peperoncino', 'coltelli', 'olive', 'spaghetti'],
      number: 815,
      at: 904,
      count: 32,
      rival: 2,
      openAttack: 0,
    },
  },
  {
    id: 'win',
    length: 3,
    action: {
      dish: 'carbonara',
      chef: 'nonna',
      gear: ['ciabatta', 'pizza', 'mattarello_nonna', 'olive_oro'],
      number: 7921,
      at: 935,
      count: 19,
      bossPlace: [189, 52],
      rival: 2,
      remaining: 80,
      noBanner: true,
      openAttack: 2,
      turn: -0.029,
    },
  },
  { id: 'curtain', length: 5.5 },
];
const rate = 60;
const out = resolve(process.env.CUTS || 'dist-check/itch/cuts');
const port = process.env.PORT || 5175;
const entry = new URL('./trailer.mjs', import.meta.url);
const errors = [];

async function stage(scene) {
  const k = window.__kf;
  const ui = k.ui;
  document.body.classList.add(scene.id);
  const title = document.createElement('div');
  title.id = 'trailer';
  document.body.append(title);
  const node = (cls, text, parent = title) => {
    const n = document.createElement('div');
    n.className = cls;
    n.textContent = text;
    parent.append(n);
    return n;
  };
  let paintStep;
  if (scene.id === 'method') {
    // Keep the illustrated recipe on the exact same clock as the action.
    const raf = window.requestAnimationFrame.bind(window);
    let tick,
      last = performance.now();
    window.requestAnimationFrame = fn => {
      if (fn.name === 'tick') {
        tick = fn;
        return -1;
      }
      return raf(fn);
    };
    ui.showCollection('recipes', 'carbonara');
    document.querySelector('.open-demo').click();
    document.querySelectorAll('.demo-marker')[1].click();
    let n = 0;
    last = performance.now();
    paintStep = frame => {
      while (n < frame + 18) tick(last + (1000 * ++n) / 60);
    };
  } else if (scene.action) {
    window.stageDemo({ ...scene.action, trace: true });
  } else if (scene.id === 'roster') {
    ui.showCharSelect();
  } else if (scene.id === 'kitchens') {
    ui.showStageSelect();
  } else if (scene.id === 'sweets') {
    k.save.records.granita = { wins: 1, bestTime: 120, bestLevel: 9, bestKills: 220, perfect: true };
    k.save.records.zabaione = { wins: 1, bestTime: 125, bestLevel: 10, bestKills: 247, perfect: true };
    ui.showStageSelect('affogato', false, true);
  }
  const cue = scene.card ? node('card', scene.card) : null;
  let question, answer, invitation;
  if (scene.id === 'challenge') {
    question = node('question', 'Cream in Carbonara?');
    question.innerHTML = '<em>Cream</em> in Carbonara?';
    answer = node('answer', 'Get the rolling pin!');
  }
  if (scene.id === 'curtain') {
    invitation = node('invitation', 'Play in your browser', document.querySelector('.poster-stack'));
  }
  const sweep = node('sweep', '');
  await Promise.all([document.fonts.ready, ...Array.from(document.images, img => img.decode().catch(() => {}))]);
  const starts = new WeakMap();
  let active = -1;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => 1 - Math.pow(1 - clamp(x), 3);
  const cos = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
  const grow = x => {
    const v = clamp(x) - 1;
    return 1 + 2.18 * v * v * v + 1.18 * v * v;
  };
  window.shoot = async frame => {
    const t = frame / 60,
      end = scene.length - t;
    if (scene.action) window.advanceDemo(frame + 1);
    if (paintStep) paintStep(frame);
    if (scene.id === 'challenge') {
      question.style.transform = 'rotate(-3deg) scale(' + (0.86 + 0.14 * grow(t * 5)) + ')';
      answer.style.opacity = String(ease((t - 1.9) / 0.17));
      answer.style.transform = 'rotate(-4deg) scale(' + (0.72 + 0.28 * grow((t - 1.9) * 3.8)) + ')';
    }
    if (cue) {
      cue.style.opacity = String(ease(t * 7) * ease(end * 9));
      cue.style.transform = 'translate(-50%,' + (1 - grow(t * 3.6)) * 105 + 'px) rotate(-1.5deg)';
    }
    if (scene.id === 'roster') {
      const i = [0, 1, 3, 6][Math.min(3, Math.floor(t / 0.5))];
      if (active !== i) {
        active = i;
        ui.nav.focus(document.querySelectorAll('.char-card')[active]);
      }
    }
    if (scene.id === 'kitchens') {
      const panel = document.querySelector('.menu-scroll');
      panel.scrollTop = cos((t - 0.35) / 1.82) * Math.min(830, panel.scrollHeight - panel.clientHeight);
    }
    if (scene.id === 'sweets') {
      const i = Math.min(3, Math.floor(t / 0.667));
      if (active !== i) {
        active = i;
        ui.nav.focus(document.querySelectorAll('.dish-card')[active]);
      }
    }
    if (scene.id === 'curtain') {
      const stack = document.querySelector('.poster-stack');
      stack.style.transform = 'scale(' + (0.84 + 0.16 * grow(t * 1.9)) + ')';
      invitation.style.opacity = String(ease((t - 1) * 4));
      invitation.style.transform = 'scale(' + (0.8 + 0.2 * grow((t - 1) * 2.8)) + ')';
      title.style.background = 'rgba(6,23,24,' + cos(1 - end / 0.67) + ')';
    }
    const wipeIn = ['curtain', 'method', 'yolks', 'sweets', 'saffron'].includes(scene.id);
    const wipeOut = ['win', 'challenge', 'yolks', 'pizza', 'chocolate'].includes(scene.id);
    const wipe = wipeIn && t < 0.1334 ? t / 0.1334 : wipeOut && end < 0.1334 ? -end / 0.1334 : null;
    sweep.style.display = wipe === null ? 'none' : 'block';
    sweep.style.transform = 'translateX(' + wipe * 108 + '%) skew(-15deg)';
    for (const a of document.getAnimations()) {
      if (!starts.has(a)) starts.set(a, t);
      a.currentTime = (t - starts.get(a)) * 1000;
    }
    // Let the game paint the miniature cooking demonstration at this exact time.
    await new Promise(resolve => requestAnimationFrame(resolve));
  };
}

function encoder(path) {
  // Retain full RGB until the final conversion to YUV 4:2:0 for delivery.
  const child = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-v',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(rate),
      '-c:v',
      'png',
      '-i',
      'pipe:0',
      '-an',
      '-c:v',
      'libx264rgb',
      '-crf',
      '0',
      '-threads',
      '3',
      '-preset',
      'veryfast',
      '-pix_fmt',
      'rgb24',
      path,
    ],
    { windowsHide: true, stdio: ['pipe', 'ignore', 'inherit'] },
  );
  const done = once(child, 'exit');
  return {
    async frame(data) {
      if (!child.stdin.write(data)) await once(child.stdin, 'drain');
    },
    async finish() {
      child.stdin.end();
      assert.equal((await done)[0], 0);
    },
  };
}

export async function setupScene(page, scene) {
  await page.goto('http://localhost:' + port + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.press-start');
  await page.addStyleTag({ path: fileURLToPath(new URL('./trailer.css', entry)) });
  await page.evaluate(setup);
  await page.evaluate(stage, scene);
}

async function render(browser, scene, film) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: film ? 1.5 : 1 });
  page.setDefaultTimeout(90000);
  page.on('pageerror', e => errors.push(e.message));
  const n = scene.length * rate;
  const capture = film ? encoder(join(out, scene.id + '.mkv')) : undefined;
  const frames = film ? Array.from({ length: n }, (_, i) => i) : [0, 12, Math.floor(n * 0.31), Math.floor(n * 0.58), n - 18];
  try {
    await setupScene(page, scene);
    for (const frame of frames) {
      await page.evaluate(f => window.shoot(f), frame);
      if (!film && frame === 0) continue;
      const data = await page.screenshot(
        capture ? { type: 'png' } : { type: 'jpeg', quality: 94, path: join(out, scene.id + '-' + frames.indexOf(frame) + '.jpg') },
      );
      if (capture) await capture.frame(data);
      if (film && frame % 60 === 59) console.log(scene.id, frame + 1, '/', n);
    }
    assert.deepEqual(errors, []);
    const stats = await page.evaluate(() => ({
      events: window.events ?? [],
      victory: window.__kf.run?.finalBossDefeated ?? false,
      remaining: window.__kf.run?.bosses.map(b => Math.round(b.hp)),
    }));
    await writeFile(join(out, scene.id + '.json'), JSON.stringify(stats.events));
    console.log(scene.id, stats.events.length, 'cues', stats.victory ? 'victory' : (stats.remaining ?? ''));
  } finally {
    await page.close();
    if (capture) await capture.finish();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(entry)) {
  const film = process.argv.includes('--film');
  const ids = process.argv.slice(2).filter(s => !s.startsWith('--'));
  const selected = ids.length ? edit.filter(c => ids.includes(c.id)) : edit;
  assert.ok(!ids.length || selected.length === ids.length, 'Unknown cut');
  await mkdir(out, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const scene of selected) await render(browser, scene, film);
  } finally {
    await browser.close();
  }
}
