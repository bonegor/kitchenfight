// Run every service through the opening of its final boss. This exercises the
// actual AI, collisions and Canvas renderer. It isn't a difficulty benchmark.
// PORT=5175 node scripts/soak.mjs [pomodoro,diavola,...] [frames between draws]
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const port = process.env.PORT || '5175';
const every = Number(process.argv[3] || 60);
assert.ok(Number.isInteger(every) && every > 0);
const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => errors.push(e.stack ?? e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.press-start', { timeout: 120000 });
  const all = await page.evaluate(async () => (await import('/src/game/stages.ts')).STAGES.map(s => s.id));
  const stages = process.argv[2] ? process.argv[2].split(',') : all;
  for (const id of stages) {
    assert.ok(all.includes(id), 'Unknown dish ' + id);
    const res = await page.evaluate(async ({ id, every }) => {
      const { Run } = await import('/src/game/run.ts');
      const { stageById } = await import('/src/game/stages.ts');
      const { charById } = await import('/src/game/passives.ts');
      const kf = window.__kf;
      kf.stopWarmup?.();
      kf.ui.clearScreen();
      const stage = stageById(id);
      // Each dish gets the same seed even when requested on its own.
      const random = Math.random;
      let seed = 0xCAFFE + stage.num;
      Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
      try {
        const noop = () => {};
        const bosses = [];
        let paint = false;
        const r = new Run(stage, charById('enzo'), structuredClone(kf.save), {
          onBoss: b => { bosses.push(b.def.id); paint = true; },
          onLevelUp: () => {
            while (r.pendingLevels > 0) {
              const cs = r.rollChoices(r.choiceCount());
              r.applyChoice(cs.find(c => c.type === 'weapon') ?? cs[0]);
              r.finishLevelUp();
            }
          },
          onChest: () => { r.state = 'playing'; },
          onIngredient: () => { paint = true; },
          onToast: noop, onBossDefeated: noop, onRevive: noop,
          onVictory: noop, onGameOver: () => { throw new Error('Unexpected game over'); },
        });
        r.muted = true;
        const dt = 1 / 30;
        const end = stage.bosses.at(-1).at + 12;
        let steps = 0, rendered = 0, maxEnemies = 0, maxShots = 0;
        const t0 = performance.now();
        const view = kf.renderer;
        // A missing badge or active relay rival can hold the kitchen bell.
        while (r.director.clock < end && r.state !== 'victory' && steps < 40000) {
          const p = r.player;
          p.hp = r.stats.maxHp;
          p.iframes = 0.1;
          const food = r.pickups.find(q => q.kind === 'ingredient' && q.alive);
          const angle = food ? Math.atan2(food.y - p.y, food.x - p.x) : r.time * 0.67;
          r.input = { moveX: Math.cos(angle), moveY: Math.sin(angle) };
          view.updateCamera(r, dt, !steps);
          r.update(dt);
          if (paint || steps % every === 0 || r.director.clock >= end || r.state === 'victory') {
            view.render(r, dt, null);
            rendered++;
            paint = false;
            if (![p.x, p.y, p.hp, r.time].every(Number.isFinite) || r.enemies.some(e => !Number.isFinite(e.x + e.y + e.hp))) {
              throw new Error(id + ' has non-finite coordinates or health at ' + r.time);
            }
          } else {
            const v = r.view;
            r.world.update(v.x0, v.y0, v.x1, v.y1, dt);
          }
          maxEnemies = Math.max(maxEnemies, r.enemies.length);
          maxShots = Math.max(maxShots, r.projectiles.length + r.shots.length);
          if (++steps % 3000 === 0) await new Promise(resolve => setTimeout(resolve, 0));
        }
        if (steps === 40000) throw new Error(id + ' stalled at ' + r.director.clock + ' after ' + r.time + ' s');
        if ((stage.sweet || id === 'foodcourt') && !r.recipeComplete) throw new Error(id + ' served with badges missing');
        if (bosses.join() !== stage.bosses.map(b => b.id).join()) throw new Error(id + ' missed a boss: ' + bosses.join());
        return { id, time: Math.round(r.time), level: r.level, kills: r.kills, steps, rendered, maxEnemies, maxShots,
          ingredients: r.ingredientsGot() + '/' + r.recipeGot.length, bosses, ms: Math.round(performance.now() - t0) };
      } finally {
        Math.random = random;
      }
    }, { id, every });
    console.log(JSON.stringify(res));
    assert.deepEqual(errors, [], 'Browser errors on ' + id);
  }
  console.log(stages.length + ' stages passed.');
} finally {
  await browser.close();
}
