// Capture the README plates at 1280 × 720. Run against a Vite dev server.
// PORT chooses the server, OUT chooses a different destination for review.
// Gameplay is staged in a disposable browser context with the real renderer,
// opponents, timers and weapons. No changes are written to the player's save.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { setup } from './itch/scenes.mjs';

const hd = process.argv.includes('--itch');
const out = process.env.OUT || (hd ? 'dist-check/itch/stills' : 'docs/screenshots');
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const scale = Number(process.env.SCALE || (hd ? 1.5 : 1));
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: scale });
page.setDefaultTimeout(90000);
const errors = [];
page.on('pageerror', e => errors.push(e.message));

async function shot(name) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await Promise.all(
      document
        .getAnimations()
        .filter(a => {
          const t = a.effect?.getTiming();
          return t?.iterations === 1 && t.duration <= 600 && a.playState === 'running';
        })
        .map(a => a.finished.catch(() => {})),
    );
  });
  await page.screenshot({ path: join(out, name + '.jpg'), quality: scale > 1 ? 96 : 92 });
  console.log(name);
}

const play = async (scene, frame) => {
  await page.evaluate(
    ([scene, to]) => {
      window.stageDemo(scene);
      window.advanceDemo(to);
    },
    [scene, frame],
  );
  await shot(scene.dish);
};

try {
  await page.goto('http://localhost:' + (process.env.PORT || 5175) + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.press-start');
  await page.evaluate(setup);
  await shot('title');
  await page.evaluate(() => window.__kf.ui.showCharSelect());
  await shot('chefs');
  await page.evaluate(() => window.__kf.ui.showStageSelect());
  await shot('menu');
  await page.evaluate(() => window.__kf.ui.showStageSelect('affogato', false, true));
  await shot('desserts');
  await page.evaluate(() => window.__kf.ui.showCollection('crimes', 'b_ketchup'));
  await shot('ricettario');
  await page.evaluate(() => window.__kf.ui.showCollection('weapons', 'cacio_pepe'));
  await shot('weapons');
  await page.evaluate(() => window.__kf.ui.showCollection('recipes', 'tiramisu'));
  await shot('recipe');
  await page.evaluate(() => window.__kf.ui.showCollection('recipes', 'granita'));
  await shot('granita-recipe');
  await page.evaluate(() => window.__kf.ui.showJukebox());
  await shot('jukebox');
  await play(
    {
      dish: 'carbonara',
      chef: 'enzo',
      gear: ['mattarello', 'forchette', 'moka'],
      at: 271,
      step: 1,
      number: 83910,
      count: 46,
      heading: 1.04,
      turn: 0.024,
    },
    29,
  );
  await page.evaluate(() => {
    const r = window.__kf.run;
    r.rerolls = r.skips = r.banishes = 1;
    r.state = 'levelup';
    window.__kf.ui.showLevelUp(r);
  });
  await shot('levelup');
  await play({ dish: 'alfredo', chef: 'nonna', gear: ['ciabatta', 'olive', 'basilico'], number: 1847 }, 38);
  await play(
    { dish: 'margherita', chef: 'peppe', gear: ['pizza', 'coltelli', 'peperoncino', 'forchette'], at: 907, rival: 2, number: 55091 },
    59,
  );
  await play({ dish: 'vongole', chef: 'sofia', gear: ['tridente', 'spaghetti', 'olive_oro'], number: 5188, step: 1 }, 29);
  await play(
    { dish: 'tiramisu', chef: 'micio', gear: ['pesto', 'moka_turbo', 'ciabatta', 'spaghetti'], at: 902, rival: 1, number: 4913 },
    48,
  );
  await play(
    { dish: 'foodcourt', chef: 'concetta', gear: ['inferno', 'pizza', 'basilico', 'forno_legna'], number: 7189, at: 554 },
    66,
  );
  await play(
    {
      dish: 'caprese',
      chef: 'enzo',
      gear: ['mattarello', 'moka', 'spaghetti'],
      number: 705,
      at: 146,
      count: 21,
      intro: true,
      rank: 4,
    },
    50,
  );
  await play(
    {
      dish: 'gricia',
      chef: 'peppe',
      gear: ['pizza', 'moka', 'forchette', 'olive'],
      number: 14198,
      at: 318,
      count: 28,
      rival: 1,
      bossIndex: 0,
    },
    56,
  );
  await play(
    {
      dish: 'saltimbocca',
      chef: 'sofia',
      gear: ['tridente', 'coltelli', 'peperoncino', 'spaghetti'],
      number: 815,
      at: 904,
      count: 32,
      rival: 2,
    },
    71,
  );
  await play(
    {
      dish: 'lasagne',
      chef: 'nonna',
      gear: ['ciabatta', 'coltelli', 'peperoncino', 'spaghetti'],
      number: 727,
      at: 902,
      count: 41,
      rival: 1,
    },
    39,
  );
  await play(
    { dish: 'norma', chef: 'concetta', gear: ['peperoncino', 'mattarello', 'pizza'], number: 4018, at: 264, count: 31, step: 1 },
    49,
  );
  await play(
    { dish: 'risotto', chef: 'tommaso', gear: ['forma', 'olive', 'pesto', 'peperoncino'], number: 5792, at: 903, rival: 2 },
    36,
  );
  await play(
    { dish: 'affogato', chef: 'nonna', gear: ['ciabatta', 'forchette'], number: 7656, at: 72, rank: 4, count: 18, step: 1 },
    56,
  );
  await play(
    {
      dish: 'granita',
      chef: 'sofia',
      gear: ['tridente', 'peperoncino', 'olive'],
      number: 6159,
      at: 94,
      rank: 4,
      count: 20,
      rival: 2,
    },
    53,
  );
  await play({ dish: 'zabaione', chef: 'micio', gear: ['pesto', 'moka'], number: 3679, at: 48, rank: 3, count: 20, step: 1 }, 54);
  await play(
    { dish: 'baci', chef: 'enzo', gear: ['mattarello', 'spaghetti'], number: 6466, at: 94, rank: 5, count: 24, rival: 1 },
    52,
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
