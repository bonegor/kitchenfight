// Capture the README plates at 1280 × 720. Run against a Vite dev server.
// PORT chooses the server, OUT chooses a different destination for review.
// Gameplay is staged in a disposable browser context with the real renderer,
// opponents, timers and weapons. No changes are written to the player's save.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const out = process.env.OUT || 'docs/screenshots';
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.setDefaultTimeout(90000);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

async function shot(name) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => {
          const t = a.effect?.getTiming();
          return t?.iterations === 1 && t.duration <= 600 && a.playState === 'running';
        })
        .map((a) => a.finished.catch(() => {})),
    );
  });
  await page.screenshot({ path: join(out, name + '.jpg'), quality: 92 });
  console.log(name);
}

async function setup() {
  const { Run } = await import('/src/game/run.ts');
  const { STAGES, stageById } = await import('/src/game/stages.ts');
  const { CHARACTERS, charById } = await import('/src/game/passives.ts');
  const { ENEMIES } = await import('/src/game/enemies.ts');
  const k = window.__kf;
  const ui = k.ui;
  k.stopWarmup?.();
  Object.assign(k.save, {
    runs: 18,
    wins: 10,
    coins: 3275,
    unlockedChars: CHARACTERS.map((c) => c.id),
    unlockedStages: STAGES.map((s) => s.id),
    seen: ['w:mattarello', 'w:spaghetti', 'p:olio', ...Object.keys(ENEMIES).map((id) => 'e:' + id)],
  });
  const seed = (value) => {
    Math.random = () => ((value = Math.imul(value, 1664525) + 1013904223) >>> 0) / 4294967296;
  };
  seed(14973);
  ui.showTitle();
  const camera = k.renderer;
  const noop = () => {};
  window.stageDemo = ({ dish, chef, gear, at = 226, count = 34, number = 22553, step = 0, rival = false }) => {
    ui.closeOverlay();
    ui.removeHud();
    ui.clearScreen();
    k.mode = 'capture';
    seed(number);
    const st = stageById(dish);
    const run = (k.run = new Run(st, charById(chef), structuredClone(k.save), {
      onLevelUp: () => {
        run.pendingLevels = 0;
        run.state = 'playing';
      },
      onChest: () => {
        run.state = 'playing';
      },
      onBoss: noop,
      onBossDefeated: noop,
      onToast: noop,
      onIngredient: noop,
      onRevive: noop,
      onVictory: noop,
      onGameOver: noop,
    }));
    run.muted = true;
    run.time = at;
    run.level = Math.round(5 + at * 0.042);
    run.kills = Math.round(at * 1.35);
    run.coins = Math.round(at * 0.66);
    run.xp = run.xpNext * 0.55;
    run.director.bossIdx = st.bosses.filter((b) => b.at <= at).length;
    run.director.eventIdx = st.events.filter((e) => e.at <= at).length;
    run.director.opened = true;
    run.weapons.length = 0;
    for (const id of gear) {
      run.addWeapon(id);
      const w = run.weapons.at(-1);
      w.level = Math.min(6, w.def.maxLevel);
      w.cd = 0.12 + run.weapons.length * 0.045;
    }
    const p = run.player;
    const steps = st.events.filter((e) => e.kind === 'ingredient' && e.at <= at);
    for (let i = 0; i < Math.max(0, steps.length - (step ? 1 : 0)); i++) run.collectIngredient(i);
    run.service.wave = undefined;
    run.fx.update(3);
    run.fx.bubbles.length = 0;
    run.fx.shakeEnabled = false;
    run.service.charge = 0.36;
    camera.resize();
    camera.t = 0;
    camera.updateCamera(run, 0, true);
    ui.buildHud(run);
    ui.updateHud(run, 60);
    camera.render(run, 0, null, ui.hudCover);
    ui.hudClock = 6;
    ui.updateHud(run, 60);
    const actors = run.recipe.intruders.map((i) => i.enemy);
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996,
        d = 128 + ((i * 83) % 354);
      const x = Math.cos(a) * d,
        y = Math.sin(a) * d * 0.65;
      if (!run.world.free(x, y, 18)) continue;
      const e = run.spawnEnemy(ENEMIES[actors[i % actors.length]], x, y);
      e.spawnT = 0;
    }
    if (rival) {
      run.director.spawnBoss(st.finalBoss, st.bosses.at(-1).hp, true);
      const boss = run.bosses[0];
      boss.spawnT = 0;
      boss.x = 232;
      boss.y = 8;
      if (rival === 2) boss.hp = boss.maxHp * 0.43;
      ui.bossBanner(run, boss, true);
      run.fx.bubbles.length = 0;
    }
    if (step && steps.length) {
      const index = steps.length - 1;
      run.collectIngredient(index);
      ui.ingredientBanner(run, run.recipe.ingredients[index], run.recipeComplete);
    }
    let frame = 0;
    window.advanceDemo = (to) => {
      const dt = 1 / 60;
      for (; frame < to; ++frame) {
        const a = frame * 0.031;
        run.input = { moveX: Math.cos(a), moveY: Math.sin(a) };
        p.hp = run.stats.maxHp;
        camera.updateCamera(run, dt);
        run.world.update(run.view.x0, run.view.y0, run.view.x1, run.view.y1, dt);
        run.update(dt);
        camera.t += dt;
      }
      ui.hudClock = 6 + frame / 60;
      ui.hudLastT = performance.now();
      ui.updateHud(run, 60);
      camera.render(run, 0, null, ui.hudCover);
    };
  };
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
  await page.evaluate(() => window.__kf.ui.showCollection('crimes', 'b_ketchup'));
  await shot('ricettario');
  await page.evaluate(() => window.__kf.ui.showCollection('weapons', 'cacio_pepe'));
  await shot('weapons');
  await page.evaluate(() => window.__kf.ui.showCollection('recipes', 'tiramisu'));
  await shot('recipe');
  await page.evaluate(() => window.__kf.ui.showJukebox());
  await shot('jukebox');
  await play({ dish: 'carbonara', chef: 'enzo', gear: ['mattarello', 'forchette', 'moka'], at: 271, step: 1 }, 57);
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
  await play({ dish: 'foodcourt', chef: 'concetta', gear: ['inferno', 'pizza', 'basilico', 'forno_legna'], number: 7189, at: 554 }, 66);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
