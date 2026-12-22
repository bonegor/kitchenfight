/**
 * Run all chefs through each order with seeded movement and upgrade picks.
 * PORT=5175 node scripts/balance.mjs [service|tasting|desserts|all] [seed] [stage,stage]
 * Each line is a JSON object. The in-game bot collects ingredients and plays
 * at 30 simulation ticks per second. It has no access to the user's save.
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const [mode = 'all', initial = '7239', filter] = process.argv.slice(2);
const groups = mode === 'all' ? ['service', 'tasting', 'desserts'] : [mode];
assert.ok(groups.every(g => ['service', 'tasting', 'desserts'].includes(g)));
assert.ok(Number.isInteger(+initial));
const middle = { might: 2, armor: 1, maxhp: 1, recovery: 2, area: 1, move: 1, magnet: 1, greed: 1 };
const late = {
  might: 4,
  armor: 2,
  maxhp: 2,
  recovery: 3,
  area: 2,
  move: 2,
  magnet: 2,
  cooldown: 1,
  speed: 1,
  duration: 1,
  luck: 1,
  growth: 1,
  greed: 2,
};
const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1140, height: 662 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:' + (process.env.PORT || 5175) + '/');
  await page.waitForSelector('.press-start', { timeout: 120000 });
  const { stages, chefs, limits } = await page.evaluate(async () => {
    const { STAGES } = await import('/src/game/stages.ts');
    const { CHARACTERS, POWERUPS } = await import('/src/game/passives.ts');
    const { withFreshEntityIds } = await import('/src/game/entities.ts');
    window.isolatePlay = withFreshEntityIds;
    return {
      stages: STAGES.map(s => ({ id: s.id, tier: s.tier, sweet: !!s.sweet })),
      chefs: CHARACTERS.map(c => c.id),
      limits: Object.fromEntries(POWERUPS.map(p => [p.id, p.maxRank])),
    };
  });
  const targets = filter?.split(',') ?? stages.map(s => s.id);
  for (const id of targets)
    assert.ok(
      stages.some(s => s.id === id),
      'Unknown service ' + id,
    );
  for (const [k, v] of Object.entries(late)) assert.ok(v <= limits[k], 'Invalid upgrade ' + k);
  for (const group of groups) {
    const results = [];
    for (const [j, s] of stages.entries()) {
      if (!targets.includes(s.id) || s.sweet !== (group === 'desserts') || (group === 'tasting' && s.id === 'foodcourt')) continue;
      const profile = group !== 'service' || s.tier <= 'T2' ? {} : s.tier <= 'T4' ? middle : late;
      const duration = group === 'service' ? 1250 : group === 'tasting' ? 410 : 270;
      const summary = { id: s.id, won: 0, failed: 0, timeout: 0, recipes: 0 };
      for (const [i, chef] of chefs.entries()) {
        const seed = (+initial + 1234567 * i + j * 19) >>> 0;
        const result = await page.evaluate(
          ({ id, chef, profile, seed, duration, tasting }) => {
            const k = window.__kf;
            const original = Math.random;
            k.save.powerups = profile;
            Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
            try {
              return window.isolatePlay(() => k.simulate(id, chef, duration, 1, tasting));
            } finally {
              Math.random = original;
            }
          },
          { id: s.id, chef, profile, seed, duration, tasting: group === 'tasting' },
        );
        assert.deepEqual(errors, []);
        assert.ok(Number.isFinite(result.time + result.level + result.kills + result.dmgTaken));
        assert.ok(!result.won || !s.sweet || result.recipeComplete);
        summary[result.won ? 'won' : result.dead ? 'failed' : 'timeout']++;
        if (result.recipeComplete) summary.recipes++;
        console.log(JSON.stringify({ group, seed, ...result }));
      }
      results.push(summary);
    }
    if (!results.length && mode === 'all') continue;
    assert.ok(results.length, 'No matching stages');
    console.log(JSON.stringify({ group, summary: results }));
    assert.ok(results.every(item => item.won + item.failed + item.timeout === chefs.length));
  }
} finally {
  await browser.close();
}
