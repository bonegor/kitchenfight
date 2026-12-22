// PORT=5175 node scripts/screens.mjs <outdir> [width] [height]
// Capture the UI in an isolated browser context. Wait for the game itself to
// reach each state. A fixed delay can photograph a second level-up as a basket.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const [out = '.', w = '1280', h = '720'] = process.argv.slice(2);
const port = process.env.PORT ?? '5175';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
page.setDefaultTimeout(75000);
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const screen = name => page.waitForFunction(id => window.__kf.ui.current === id, name);
const shot = async (name, state) => {
  if (state) await screen(state);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(document.getAnimations().filter(a => {
      const timing = a.effect?.getTiming();
      return timing && timing.iterations === 1 && timing.duration <= 600 && a.playState === 'running';
    }).map(a => a.finished.catch(() => {})));
  });
  await page.screenshot({path: out + '/' + name + '.png'});
  console.log(name);
};

try {
  await page.goto('http://localhost:' + port + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.press-start');
  await page.evaluate(() => {
    let seed = 16474;
    Math.random = () => ((seed = Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
    Object.assign(window.__kf.save, {
      runs: 4, coins: 4321, unlockedChars: ['enzo','nonna','peppe','sofia','tommaso','concetta','micio'],
      unlockedStages: [...new Set([...window.__kf.save.unlockedStages, 'carbonara','alfredo','amatriciana','margherita'])],
      seen: ['e:spezzato','e:ketchup','e:panna','e:ananas','e:b_ketchup','w:mattarello','w:coltelli','p:olio'],
    });
    window.__kf.ui.showTitle();
  });
  await shot('s1-title','title');
  await page.evaluate(() => window.__kf.ui.showCharSelect());
  await shot('s2-chars','charselect');
  await page.evaluate(() => window.__kf.ui.showStageSelect());
  await shot('s3-stages','stageselect');
  await page.evaluate(() => window.__kf.ui.showStageSelect('affogato', false, true));
  await shot('s3b-desserts','stageselect');
  await page.evaluate(() => window.__kf.ui.showShop());
  await shot('s4-shop','shop');
  await page.evaluate(() => window.__kf.ui.showCollection('crimes','b_ketchup'));
  await shot('s5-collection','collection');
  await page.evaluate(() => window.__kf.ui.showSettings(() => window.__kf.ui.showTitle()));
  await shot('s6-settings','settings');

  await page.evaluate(() => window.__kf.startRun('enzo', 'carbonara'));
  await page.waitForFunction(() => window.__kf.run?.time > 0.6 && window.__kf.ui.current === 'game');
  await shot('s7-game','game');
  await page.evaluate(() => {
    const r = window.__kf.run;
    r.rerolls = r.skips = r.banishes = 1;
    r.gainXp(r.xpNext - r.xp);
  });
  await shot('s8-levelup','levelup');
  await page.locator('.choice').first().click();
  await screen('game');
  await page.evaluate(() => {
    const r = window.__kf.run, w = r.weapons[0];
    w.level = w.def.maxLevel;
    if (!r.passiveLevel(w.def.evolve.passive)) r.passives.push({ id: w.def.evolve.passive, level:1 });
    r.chestQueue.push({gold:true});
  });
  await screen('chest');
  await page.locator('.chest-item.evo').waitFor();
  await shot('s9-chest','chest');
  await page.locator('.chest-stage .btn.green').click();
  await screen('game');
  await page.evaluate(() => window.__kf.ui.showPause());
  await shot('s10-pause','pause');
  await page.evaluate(() => window.__kf.quitRun());
  await shot('s11-results','results');

  await page.evaluate(() => window.__kf.ui.showCollection('recipes','tiramisu'));
  await shot('s12-recipe','collection');
  await page.locator('.open-kitchen').click();
  await shot('s13-kitchen','kitchen');
  await page.locator('.kitchen-back').click();
  await page.locator('.open-demo').click();
  await screen('demonstration');
  await page.locator('.demo-marker').last().click();
  await shot('s14-demonstration','demonstration');
  await page.locator('.demo-back').click();
  await page.evaluate(() => window.__kf.ui.showJukebox());
  await shot('s15-music','music');
  await page.evaluate(() => window.__kf.ui.showCollection('records'));
  await shot('s16-records','collection');
  await page.evaluate(() => window.__kf.ui.showCredits());
  await shot('s17-credits','credits');
  await page.evaluate(() => window.__kf.ui.showProgress(() => window.__kf.ui.showTitle()));
  await shot('s18-save','progress');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
