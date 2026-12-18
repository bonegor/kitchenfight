// Controlled CPU / Canvas submission benchmark. This measures the game loop
// without vsync. GPU composition and screen refresh are not included.
// PORT=5175 node scripts/perf.mjs [enemies=300] [high|low] [1280x720]
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const n = Number(process.argv[2] || 300);
const quality = process.argv[3] || 'high';
const [width, height] = (process.argv[4] || '1280x720').split('x').map(Number);
const port = process.env.PORT || '5175';
assert.ok(['high', 'low'].includes(quality) && Number.isInteger(n) && n > 0);
const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', e => errors.push(e.stack ?? e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.press-start', { timeout: 120000 });
  await page.evaluate(quality => {
    const k = window.__kf;
    Object.assign(k.save.settings, { master:0, quality, qualityLocked:true });
    k.applySettings();
    k.startRun('enzo', 'alfredo');
  }, quality);
  await page.waitForFunction(() => window.__kf.run?.time > 0, null, {timeout: 60000});
  const result = await page.evaluate(async ({ n }) => {
    const k = window.__kf;
    const run = k.run, r = k.renderer;
    k.mode = 'perf';
    run.muted = true;
    const ids = ['spezzato', 'hawaiana', 'pollo', 'pepperoni', 'ananas', 'polpetta'];
    const { ENEMIES } = await import('/src/game/enemies.ts');
    const { RNG } = await import('/src/core/math.ts');
    const random = new RNG(19900129);
    const rand = () => random.next();
    Math.random = rand;
    run.rng = new RNG(62011);
    for (const id of ['olive', 'forchette', 'rotella', 'basilico', 'moka']) run.addWeapon(id);
    for (const w of run.weapons) w.level = w.def.maxLevel;
    run.hooks.onLevelUp = () => { run.pendingLevels = 0; run.state = 'playing'; };
    run.hooks.onChest = () => { run.state = 'playing'; };
    run.hooks.onBoss = () => {};
    // Hold the crowd steady. The director's timed spawns are covered in soak.mjs.
    run.director.update = () => {};
    run.time = 600;
    run.enemies.length = 0;
    run.fx.reset();
    const update = [], render = [], ui = [], elapsed = [];
    const frames = 180, warmup = 48;
    const tick = 1 / 60;
    for (let f = -warmup; f < frames; f++) {
      if (f === 0) { r.profile = true; r.prof = {}; }
      run.player.hp = run.stats.maxHp;
      run.player.iframes = 0.1;
      while (run.enemies.length < n) {
        const a = rand() * Math.PI * 2, d = (f === -warmup ? 100 : 350) + rand() * (f === -warmup ? 460 : 230);
        const e = run.spawnEnemy(ENEMIES[ids[run.enemies.length % ids.length]],
          run.player.x + Math.cos(a) * d, run.player.y + Math.sin(a) * d * 0.67);
        e.spawnT = 0;
      }
      const start = performance.now();
      r.updateCamera(run, tick);
      run.update(tick);
      const middle = performance.now();
      r.render(run, tick, null, k.ui.hudCover);
      const drawn = performance.now();
      k.ui.updateHud(run, 60);
      const end = performance.now();
      if (f >= 0) {
        update.push(middle - start);
        render.push(drawn - middle);
        ui.push(end - drawn);
        elapsed.push(end - start);
      }
    }
    function stats(a) {
      const ms = v => Math.round(v * 100) / 100;
      a.sort((a,b) => a - b);
      return { average: ms(a.reduce((s,n) => s + n, 0) / frames), median: ms(a[Math.floor(frames * 0.5)]), p95: ms(a[Math.floor(frames * 0.95)]) };
    }
    return {
      frames, ms: { total:stats(elapsed), update:stats(update), render:stats(render), ui:stats(ui) },
      draw: Object.fromEntries(Object.entries(r.prof).map(([k, v]) => [k, Math.round(v / frames * 100) / 100])),
      enemies: run.enemies.length, projectiles: run.projectiles.length, particles: run.fx.particles.length,
    };
  }, { n });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ n, quality, width, height, ...result }));
} finally {
  await browser.close();
}
