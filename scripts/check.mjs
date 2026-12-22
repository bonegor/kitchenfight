// End-to-end contract for development, the Pages build and the downloadable game.
// All plays and saves live in disposable Playwright browser contexts.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';
import { createServer, preview } from 'vite';

const offline = process.argv.includes('--offline');
const built = process.argv.includes('--preview');
assert.ok(!(offline && built), 'Choose one of --offline and --preview');
const file = process.argv.find(arg => arg.endsWith('.html')) ?? 'dist-single/index.html';
const engine = process.argv.find(arg => arg.startsWith('--browser='))?.split('=')[1] ?? 'chromium';
const driver = { chromium, firefox, webkit }[engine];
if (!driver) throw new Error('Use --browser=chromium, --browser=firefox or --browser=webkit');
const errors = [];
const startingOrders = ['pomodoro', 'caprese', 'affogato', 'granita', 'zabaione', 'baci'];
let server, browser, url;

async function session(options = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, ...options });
  page.setDefaultTimeout(45000);
  page.on('pageerror', e => errors.push(e.stack ?? e.message));
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 400));
  });
  const external = [];
  if (built) {
    // Pages serves this project below /kitchenfight/. Root-relative assets
    // can work on localhost at / and still fail on the published site.
    page.on('request', request => {
      const target = request.url();
      if (/^https?:/.test(target) && !target.startsWith(url)) errors.push('Outside project path: ' + target);
    });
    page.on('response', response => {
      if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
    });
  }
  if (offline) {
    await page.route(/^https?:/, route => {
      external.push(route.request().url());
      return route.abort();
    });
  }
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.press-start');
  if (offline) {
    // Browsers need not request the favicon in headless mode. Check the linked
    // resources directly, including local file URLs the HTTP route cannot see.
    const assets = await page.evaluate(() => Array.from(
      document.querySelectorAll('head link[href], script[src], img[src]'),
      el => el.href || el.src,
    ).filter(url => !/^(data:|blob:)/.test(url)).map(url => url.slice(0, 100)));
    assert.deepEqual(assets, [], 'file requires a separate asset');
  }
  return {
    page,
    screen: name => page.waitForFunction(n => window.__kf?.ui.current === n, name),
    playing: () => page.waitForFunction(() => window.__kf?.mode === 'game' && window.__kf.run?.state === 'playing' && window.__kf.run.time > 0),
    async close() {
      assert.deepEqual(external, [], 'offline play requested external data');
      await page.context().close();
    },
  };
}

// Check the actual layout while the game is still in combat. Use the
// longest boss title and large totals, then restore the live values.
function installHudCheck() {
  window.checkFightHud = () => {
    const k = window.__kf;
    k.ui.updateHud(k.run, 60);
    const hud = document.querySelector('#hud.boss-active');
    if (!hud) throw new Error('Missing fight HUD');
    const text = [...hud.querySelectorAll('.boss-title .nm, .hud-stat span')];
    const original = text.map(el => el.textContent);
    for (const el of text) el.textContent = el.matches('.nm') ? 'Lo Spaghettone alla Bolognese' : '12542';
    const panels = [...hud.querySelectorAll('.chef-health, .recipe-strip, .boss-bar, .hud-timer, .hud-counters, .hud-pause')];
    if (panels.length !== 6) throw new Error('Missing fight controls');
    if (hud.querySelector('.recipe-strip').dataset.got !== k.run.recipeGot.length + '/' + k.run.recipeGot.length)
      throw new Error('Hidden progress in the narrow HUD');
    const rows = innerWidth >= 540 ? 1 : 2;
    for (const a of panels) {
      const x = a.getBoundingClientRect();
      if (!x.width || x.left < 0 || x.right > innerWidth || x.top < 0 || x.bottom > 72 * rows)
        throw new Error('Fight HUD out of bounds: ' + a.className + ' at ' + innerWidth);
      for (const b of panels) if (b !== a) {
        const y = b.getBoundingClientRect();
        if (Math.min(x.right, y.right) > Math.max(x.left, y.left) && Math.min(x.bottom, y.bottom) > Math.max(x.top, y.top))
          throw new Error(a.className + ' covered ' + b.className + ' at ' + innerWidth);
      }
    }
    text.forEach((el,i) => { el.textContent = original[i]; });
  };
}

async function playCampaign() {
  const { page, screen, playing, close } = await session();
  assert.equal(await page.locator('.press-start').count(), 1);
  for (const stage of ['story', 'charselect', 'stageselect']) {
    await page.keyboard.press('Enter');
    await screen(stage);
  }
  assert.equal(await page.locator('.char-card').count(), 0);
  assert.equal(await page.locator('.dish-card').count(), 21);
  for (const [key, focus] of [
    ['ArrowRight', '[data-dish=caprese]'],
    ['ArrowUp', '[data-service=full]'],
    ['ArrowRight', '[data-service=tasting]'],
    ['Enter', '[data-dish=caprese]'],
  ]) {
    await page.keyboard.press(key);
    await page.locator(focus + '.focus').waitFor();
  }
  assert.equal(await page.locator('.dish-card').count(), 20);
  assert.equal(await page.locator('.dish-card.locked, [data-dish=foodcourt]').count(), 0);
  await page.keyboard.press('ArrowUp');
  await page.locator('[data-service=tasting].focus').waitFor();
  await page.keyboard.press('ArrowDown');
  await page.locator('[data-dish=caprese].focus').waitFor();
  await page.locator('[data-service=full]').click();
  await page.locator('[data-dish=caprese].focus').waitFor();
  // A locked card is a preview, with Back returning to the same dish.
  await page.locator('[data-dish=carbonara].locked').click();
  await screen('collection');
  assert.match(await page.locator('.rc-head').innerText(), /Carbonara/i);
  await page.keyboard.press('Escape');
  await screen('stageselect');
  assert.match(await page.locator('.dish-card.focus').innerText(), /Carbonara/i);
  await page.locator('.dish-card').first().click();
  await playing();
  await page.keyboard.down('d');
  await page.waitForFunction(() => window.__kf.run.player.x > 8);
  await page.keyboard.up('d');
  await page.mouse.move(388, 438);
  await page.mouse.down();
  await page.mouse.move(286, 430, { steps: 4 });
  await page.waitForFunction(() => window.__kf.input.moveX < -0.5);
  await page.mouse.up();
  await page.waitForFunction(() => !window.__kf.input.touchActive);

  // Drive the real input polling code with a standard gamepad. Use a
  // controlled clock for one frame so the result is independent of CI speed.
  const slow = await page.evaluate(() => {
    const k = window.__kf, r = k.run;
    const pad = window.testPad = { axes: [1, 0], buttons: Array.from({length:16}, () => ({ pressed:false })), connected:true };
    Object.defineProperty(navigator, 'getGamepads', { configurable:true, value: () => [pad] });
    const raf = window.requestAnimationFrame, update = r.update, last = k.last;
    const intervals = [];
    try {
      window.requestAnimationFrame = () => 0;
      r.update = function(dt) { intervals.push(dt); update.call(r,dt); };
      k.frame(last + 50);
    } finally {
      k.last = last;
      window.requestAnimationFrame = raf;
      r.update = update;
    }
    return { intervals, axis:k.input.moveX, device:k.input.device };
  });
  assert.equal(slow.device, 'gamepad');
  assert.equal(slow.axis, 1);
  assert.deepEqual(slow.intervals, [0.025,0.025]);
  await page.evaluate(() => {
    window.testPad.axes[0] = 0;
    window.testPad.connected = false;
    window.dispatchEvent(new Event('gamepaddisconnected'));
  });
  await screen('pause');
  await page.evaluate(() => {
    window.testPad.connected = true;
    window.testPad.buttons[9].pressed = true;
  });
  await playing();
  await page.evaluate(() => {
    window.testPad.buttons[9].pressed = false;
    delete navigator.getGamepads;
    delete window.testPad;
  });

  await page.keyboard.press('Escape');
  await screen('pause');
  const frozen = await page.evaluate(() => window.__kf.run.time);
  for (const id of ['foes', 'gear', 'recipe']) await page.locator('[data-page="' + id + '"]').click();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForFunction(() => !window.__kf.renderer.needsFrame);
  assert.equal(await page.evaluate(() => window.__kf.run.time), frozen, 'pause advanced the game');
  await page.keyboard.press('Escape');
  await playing();
  await page.evaluate(() => {
    const r = window.__kf.run;
    r.rerolls = r.skips = r.banishes = 1;
    r.gainXp(r.xpNext - r.xp);
  });
  await screen('levelup');
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code:'Digit1', ctrlKey:true }));
    window.dispatchEvent(new KeyboardEvent('keydown', { code:'KeyR', metaKey:true }));
  });
  await page.waitForFunction(() => window.__kf.ui.current === 'levelup' && !window.__kf.input.pressed('reroll'));
  assert.equal(await page.evaluate(() => window.__kf.run.rerolls), 1);
  await page.keyboard.press('r');
  await page.waitForFunction(() => window.__kf.run.rerolls === 0);
  await page.keyboard.press('b');
  await page.waitForSelector('.banish-mode');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.banish-mode', { state: 'detached' });
  await page.waitForTimeout(300);
  await page.keyboard.press('1');
  await playing();
  await page.evaluate(() => {
    const r = window.__kf.run;
    const w = r.weapons[0];
    w.level = w.def.maxLevel;
    if (!r.passiveLevel(w.def.evolve.passive)) r.passives.push({ id: w.def.evolve.passive, level: 1 });
    r.chestQueue.push({ gold: true });
  });
  await screen('chest');
  await page.locator('.chest-item.evo').waitFor();
  await page.keyboard.press('Enter');
  await playing();

  // The actual game receives these items. Duplicate pickups must pay once.
  await page.evaluate(installHudCheck);
  const record = await page.evaluate(() => {
    const k = window.__kf, r = k.run, p = r.player;
    const shot = { x: p.x, y: p.y, z: 0, alive: true };
    r.shots.push(shot);
    r.collectIngredient(0);
    const count = r.service.count, coins = r.coins;
    r.collectIngredient(0);
    if (r.service.count !== count || r.coins !== coins) throw new Error('Duplicate ingredient was credited twice');
    for (let i=1;i<r.recipeGot.length;i++) r.collectIngredient(i);
    const result = { cleared: !shot.alive, complete: r.recipeComplete, waves: r.service.count,
      ingredients: r.recipeGot.length, tips: r.tips, health: p.hp === r.stats.maxHp, evolved: r.evolutionsDone.length };
    // Real director and combat callbacks must hand back the score at a new
    // movement. Test the request, independent of how fast the worker renders.
    const live = !!(window.AudioContext || window.webkitAudioContext);
    const cue = () => live ? window.__kfSampler.status().requested : window.__kfSampler?.status().playing ?? null;
    const music = [cue()];
    for (const [i, slot] of r.stage.bosses.entries()) {
      r.director.spawnBoss(slot.id, slot.hp, i === r.stage.bosses.length - 1);
      const b = r.bosses.at(-1);
      music.push(cue());
      if (b.isFinal) break;
      b.spawnT = b.invuln = 0;
      r.hitEnemy(b, b.maxHp * 10, null, 0, 0);
      if (r.bosses.length) throw new Error('Unresolved boss ' + b.def.id);
      music.push(cue());
    }
    const expected = ['pomodoro', 'boss', 'trattoria', 'b_microonde', 'kitchen', 'b_ketchup'];
    if (live ? music.join() !== expected.join() : music.some(Boolean))
      throw new Error('Unexpected service score ' + music.join());
    window.checkFightHud();
    r.time = 937;
    k.finishRun(true);
    return result;
  });
  assert.deepEqual(record, { cleared:true, complete:true, waves:5, ingredients:5, tips:180, health:true, evolved:1 });
  await screen('results');
  // A short landscape screen needs all three rows reachable by stick or keys,
  // even when a long list of earned medals pushes the recipe button offscreen.
  await page.setViewportSize({ width: 568, height: 320 });
  await page.keyboard.press('ArrowUp');
  const receipt = page.locator('.report-body');
  await page.locator('.report-body.focus').waitFor();
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction(() => document.querySelector('.report-body').scrollTop > 5);
  await page.keyboard.press('ArrowUp');
  await page.waitForFunction(() => document.querySelector('.report-body').scrollTop <= 1);
  assert.ok(await receipt.evaluate(el => el.scrollHeight > el.clientHeight));
  await page.keyboard.press('ArrowUp');
  await page.locator('.dessert-offer.focus').waitFor();
  assert.match(await page.locator('.dessert-offer').innerText(), /Affogato/);
  await page.keyboard.press('ArrowUp');
  await page.locator('.report-cover.focus').waitFor();
  await page.keyboard.press('ArrowRight');
  await page.locator('[data-report="stats"].focus').waitFor();
  await page.keyboard.press('Enter');
  await page.locator('.report-table').waitFor();
  assert.match(await page.locator('.report-table').innerText(), /Servizio!/);
  await page.keyboard.press('ArrowRight');
  await page.locator('[data-report="rewards"].focus').waitFor();
  await page.keyboard.press('Enter');
  const rewards = page.locator('.report-rewards');
  await rewards.waitFor();
  assert.match(await rewards.innerText(), /Spaghetti alla Carbonara/);
  const count = Number(await page.locator('.reward-count').innerText());
  assert.ok(count > 2);
  assert.equal(await rewards.getByRole('listitem').count(), count);
  await page.keyboard.press('ArrowRight');
  await page.locator('[data-report="summary"].focus').waitFor();
  await page.keyboard.press('Enter');
  await page.setViewportSize({ width: 844, height: 390 });
  assert.match(await page.locator('.report-coins').innerText(), /First win/);
  const win = await page.evaluate(() => window.__kf.save);
  assert.ok(win.records.pomodoro.perfect && win.records.pomodoro.wins === 1);
  assert.ok(win.unlockedStages.includes('carbonara'));
  // The card is a session checklist. Returning from a recipe must keep
  // both the parent report and the checklist intact, without paying twice.
  await page.locator('.report-cover').click();
  await screen('kitchen');
  assert.equal(await page.locator('.kitchen-ingredients button').count(), 5);
  await page.locator('.kitchen-check').first().click();
  assert.equal(await page.locator('.kitchen-check[aria-pressed=true]').count(), 1);
  await page.locator('.kitchen-back').click();
  await screen('results');
  await page.locator('.report-cover').click();
  await screen('kitchen');
  assert.match(await page.locator('.kitchen-count').innerText(), /^1 \/ /);
  await page.locator('.kitchen-reset').click();
  assert.equal(await page.locator('.kitchen-check[aria-pressed=true]').count(), 0);
  assert.ok(await page.locator('.kitchen-reset').isDisabled());
  await page.keyboard.press('Escape');
  await screen('results');
  assert.equal(await page.locator('.report-cover.focus').count(), 1);
  assert.deepEqual(await page.evaluate(() => window.__kf.save), win);
  await page.locator('.res-actions .btn').filter({ hasText: 'Power-ups' }).click();
  await screen('shop');
  await page.locator('.pu').first().click();
  assert.ok(await page.evaluate(() => window.__kf.save.spent > 0));
  const refund = page.locator('.panel-foot .btn').filter({ hasText: 'Refund' });
  await refund.click();
  await screen('confirm');
  await page.keyboard.press('Escape');
  await screen('shop');
  await refund.click();
  await page.locator('.confirm-box .red').click();
  await screen('shop');
  assert.equal(await page.evaluate(() => window.__kf.save.coins), win.coins);
  await page.keyboard.press('Escape');
  await screen('results');
  await page.reload();
  await screen('title');
  assert.equal(await page.evaluate(() => window.__kf.save.wins), 1);
  assert.equal(await page.evaluate(() => window.__kf.save.spent), 0);
  // A full service uncovers the boss. The bestiary offers a counter
  // and a link back to the recipe, even in the file:// edition.
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('.cookbook').click();
  await page.locator('[data-tab="crimes"]').click();
  await page.locator('.boss-entry[aria-label="Il Barone del Ketchup"]').click();
  await page.waitForFunction(() => document.querySelector('.foe-portrait canvas')?.width > 300);
  assert.match(await page.locator('.foe-tactic').innerText(), /sid[e]?ways|spray/);
  await page.locator('.dish-chip').filter({hasText:'Pomodoro'}).click();
  assert.match(await page.locator('.rc-head h3').innerText(), /Pomodoro/);
  await page.locator('.coll-panel .panel-head .btn').click();
  assert.match(await page.locator('.foe-page h3').innerText(), /Ketchup/);
  await close();
  console.log('Campaign · gamepad, keyboard, mouse, frame timing, pause, upgrades, evolution, rewards and pantry passed');
}

async function playDesserts() {
  const { page, screen, playing, close } = await session({ viewport: { width: 390, height: 844 } });
  // A full win offers one optional order. Returning home after dessert must
  // remember the unlocked campaign dish, even after reloading the save.
  await page.evaluate(() => window.__kf.startRun('enzo', 'pomodoro'));
  await playing();
  const original = await page.evaluate(() => {
    const k = window.__kf;
    k.run.time = 920;
    k.finishRun(true);
    return k.save;
  });
  assert.equal(original.lastStage, 'carbonara');
  await screen('results');
  await page.locator('.dessert-offer').click();
  const menu = [
    ['affogato', 'b_nocciola'], ['granita', 'b_limoncello'], ['zabaione', 'b_albume'], ['baci', 'b_spalma'], ['affogato', 'b_nocciola'],
  ];
  let coins = original.coins;
  for (const [j, [dish, rival]] of menu.entries()) {
    if (j) {
      await page.locator('.res-actions button').filter({ hasText: 'Dishes' }).click();
      await screen('stageselect');
      assert.equal(await page.locator('.dish-card').count(), 4);
      assert.equal(await page.locator('.dish-card.locked').count(), 0);
      assert.match(await page.locator('.sweet-note').innerText(), new RegExp(j + ' / 4 stamps'));
      if (j < 4) await page.locator('[data-dish=' + dish + '].focus').waitFor();
      assert.equal(await page.locator('.stamp-card .stamped').count(), j);
      await page.locator('[data-dish=' + dish + ']').click();
    }
    await playing();
    const outcome = await page.evaluate(replay => {
      const k = window.__kf, r = k.run, d = r.director;
      if (!r.stage.sweet || r.stage.tasting || r.tourFinale) throw Error('Wrong service mode');
      // Keep the first ingredient uncollected beyond closing. The clock
      // waits and every pickup must still appear one at a time, in order.
      r.time = replay ? 165 : 105;
      d.update(1/60);
      if (r.bosses.length || !d.waiting || Math.abs(d.clock - 87) > .01) throw Error('Missing badge did not hold the bell');
      for (let i=0; i<r.recipeGot.length; i++) {
        r.time += .02;
        d.update(1/60);
        const items = r.pickups.filter(q => q.kind === 'ingredient' && q.alive);
        if (items.length !== 1 || items[0].value !== i) throw Error('Dessert ingredient order');
        items[0].alive = false;
        r.collectIngredient(i);
      }
      r.time += .05;
      d.update(1/60);
      if (d.waiting || r.bosses.length) throw Error('Missing boss warning window');
      r.time += 3;
      d.update(1/60);
      const b = r.bosses[0];
      if (!b?.isFinal || r.bosses.length !== 1) throw Error('Missing dessert rival');
      const live = !!(window.AudioContext || window.webkitAudioContext);
      if (live && window.__kfSampler.status().requested !== b.def.id) throw Error('Wrong dessert music');
      b.spawnT = b.invuln = 0;
      r.hitEnemy(b, b.maxHp * 10, null, 0, 0);
      if (!r.finalBossDefeated) throw Error('Dessert boss survived');
      r.victoryT = .01;
      r.update(1/30);
      return [r.stage.id, b.def.id, r.tips, r.firstWinBonus, r.coins];
    }, j === 4);
    await screen('results');
    assert.deepEqual(outcome.slice(0,4), [dish, rival, 25, j === 4 ? 0 : 90]);
    coins += outcome[4];
    const s = await page.evaluate(() => window.__kf.save);
    assert.equal(s.coins, coins);
    for (const key of ['wins','totalCoins','totalKills','kills','runs','bestTime','lastStage','unlockedStages','unlockedChars'])
      assert.deepEqual(s[key], original[key], 'Side order changed ' + key);
    assert.equal(s.dessertKills[rival], j === 4 ? 2 : 1);
    assert.equal(Math.floor(s.records[dish].bestTime), 108);
    assert.equal(s.records[dish].wins, j === 4 ? 2 : 1);
    assert.equal(await page.locator('.report-stamps .stamped').count(), Math.min(4, 1 + j));
    assert.equal(await page.locator('.fresh-stamp').count(), +(j < 4 && s.settings.shake));
    if (j < 3) await page.locator('.res-actions button.focus').filter({ hasText: 'Dishes' }).waitFor();
    assert.equal(s.achievements.filter(id => id === 'pasticciere').length, j < 3 ? 0 : 1);
    assert.equal(await page.locator('.dessert-offer').count(), 0);
  }
  await page.reload();
  await screen('title');
  await page.evaluate(() => window.__kf.ui.showStageSelect());
  await page.locator('[data-service=full][aria-pressed=true]').waitFor();
  await page.locator('[data-dish=carbonara].focus').waitFor();
  await page.locator('[data-service=sweets]').click();
  assert.match(await page.locator('.sweet-note').innerText(), /4 \/ 4 stamps/);
  await page.evaluate(() => window.__kf.ui.showCollection('crimes', 'b_nocciola'));
  assert.match(await page.locator('.foe-facts').innerText(), /2 defeated/);
  await page.locator('[data-tab=records]').click();
  assert.equal(await page.locator('.dessert-records .stamped').count(), 4);
  assert.match(await page.locator('[data-record=affogato]').innerText(), /01:48/);
  assert.match(await page.locator('.catalogue-totals').innerText(), /\/ 93 · Backstage 5/);
  await close();
  console.log('Desserts · four stamps, late orders, first wins, score, replays and saved campaign selection passed');
}

async function playRelay() {
  const { page, screen, playing, close } = await session();
  await page.evaluate(() => window.__kf.startRun('nonna','foodcourt'));
  await playing();
  const result = await page.evaluate(() => {
    const k = window.__kf, r = k.run, d = r.director;
    const stops = [], score = [], items = [], bosses = [], targets = [], served = [];
    const maps = new Set();
    k.renderer.quality = 'high';
    const sprite = r.fx.sprite.bind(r.fx);
    const garnish = new Set();
    r.fx.sprite = (x, y, id, ...opts) => {
      if (/^(ingr|dish)\./.test(id)) garnish.add(id);
      return sprite(x, y, id, ...opts);
    };
    const hud = () => {
      k.ui.updateHud(r, 60);
      return document.querySelector('.recipe-target').textContent;
    };
    const live = !!(window.AudioContext || window.webkitAudioContext);
    const listen = () => { if (live) score.push(window.__kfSampler.status().requested); };
    const advance = (to) => {
      r.time += to - d.clock + .01;
      d.update(1/60);
    };
    listen();
    for (const [j, end] of [120,360,480,660,780,897].entries()) {
      if (j !== d.ticket) throw Error('Order missing at ' + d.clock);
      stops.push(d.order.id);
      if (j) listen();
      advance(d.clock + 10);
      const item = r.pickups.find(q => q.kind === 'ingredient' && q.alive);
      if (!item || item.value !== j) throw Error('Relay badge missing on ticket ' + j);
      const ingredient = r.recipe.ingredients[item.value];
      items.push(ingredient.id);
      if (!hud().includes(ingredient.it)) throw Error('Missing current ingredient on ' + d.order.id);
      k.renderer.render(r, 0, null, k.ui.hudCover);
      const light = k.renderer.daylight;
      maps.add(String(light.getContext('2d').getImageData(1, 1, 1, 1).data));
      if (j === 1) {
        // The olive oil from Caprese is no longer on the menu.
        garnish.clear();
        r.service.serve(r);
        if (!garnish.has('dish.carbonara') || garnish.size !== 1) throw Error('Wrong plating on a fresh order');
      }
      if (j === 0 || j === 5) {
        advance(end + 1);
        if (!d.waiting || j !== d.ticket || d.clock >= end) throw Error('Relay ignored an unfinished ticket');
      }
      garnish.clear();
      r.collectIngredient(item.value);
      item.alive = false;
      const correct = d.order.ingredients.map(i => i.sprite);
      if (!garnish.has(ingredient.sprite) || [...garnish].some(id => !correct.includes(id)))
        throw Error('Wrong ingredients served on ' + d.order.id + ' ' + [...garnish]);
      served.push([...garnish]);
      targets.push(hud());
      if (j === 1 || j === 3 || j === 5) {
        advance([0,300,0,600,0,900][j]);
        const b = r.bosses[0];
        bosses.push(b.def.id);
        listen();
        if (j < 5) {
          advance(end + 8);
          if (!d.waiting || d.ticket !== j || d.clock >= end) throw Error('Relay changed order during a duel');
        }
        b.spawnT = b.invuln = 0;
        r.hitEnemy(b, b.maxHp * 10, null, 0, 0);
        // A late boss hands off directly to the next dish.
      }
      if (j < 5) {
        // Process all remaining scripted events on their own order, then
        // change kitchens. Clearing a table must never earn points.
        advance(end - .03);
        const prior = r.enemies.filter(e => e.alive), kills = r.kills;
        advance(end);
        if (prior.some(e => e.alive) || r.kills !== kills || d.waiting) throw Error('Previous order leaked into ' + d.order.id);
      }
    }
    if (!r.recipeComplete || !r.finalBossDefeated) throw Error('Unfinished relay');
    r.victoryT = .01;
    r.update(1/30);
    return { stops, score, items, bosses, live, targets, served, lights: maps.size };
  });
  assert.deepEqual(result.stops, ['caprese', 'carbonara', 'alfredo', 'vongole', 'pesto', 'margherita']);
  assert.deepEqual(result.items, ['olio', 'guanciale', 'parmigiano', 'vongole', 'basilico', 'pomodoro']);
  assert.deepEqual(result.targets, ['1/6 Caprese → Carbonara', '2/6 Carbonara → Alfredo', '3/6 Alfredo → Vongole',
    '4/6 Vongole → Pesto', '5/6 Pesto → Margherita', '6/6 Margherita · Finale']);
  assert.deepEqual(result.served[3], ['ingr.olio', 'ingr.vongole']);
  assert.equal(result.lights, 6);
  assert.deepEqual(result.bosses, ['b_panna', 'b_grattugiato', 'b_fusione']);
  if (result.live) assert.deepEqual(result.score, ['foodcourt', 'romano', 'b_panna', 'alfredo', 'mare', 'b_grattugiato', 'pesto', 'margherita', 'finalboss']);
  await screen('results');
  assert.ok(await page.evaluate(() => window.__kf.save.achievements.includes('dispensa')));
  await close();
  console.log('Relay · six kitchens, lights, HUD, serving, late pickups, boss gates, cues and medal passed');
}

async function finishTour() {
  const { page, screen, playing, close } = await session({ viewport: { width: 568, height: 320 } });
  // A returning player can replay the supper earned in the original game.
  await page.evaluate(() => {
    const s = window.__kf.save;
    for (const id of 'pomodoro carbonara alfredo amatriciana cacioepepe margherita marinara diavola ragu pesto vongole cannoli panettone tiramisu'.split(' '))
      s.records[id] = { wins:1, bestTime:960, bestLevel:33, bestKills:2300, perfect:true };
    Object.assign(s, { wins:14, runs:26, achievements:['giro'] });
    localStorage.setItem('kitchenfight.save.v2', JSON.stringify(s));
  });
  await page.reload();
  await screen('title');
  await page.locator('.cookbook').click();
  await page.locator('[data-tab="records"]').click();
  assert.equal(await page.locator('.tour-marks .won').count(), 14);
  await page.locator('.replay-ending', { hasText: 'Original supper' }).click();
  await screen('finale');
  assert.match(await page.locator('.end-kicker').innerText(), /14 dishes won/i);
  await page.locator('.end-tour').click();
  await screen('collection');
  // A v2 save with one main course still to win. A legacy medal and
  // a relay win must not count towards the required dishes.
  await page.evaluate(() => {
    const s = window.__kf.save;
    delete s.records.tiramisu;
    for (const id of 'caprese gricia saltimbocca lasagne norma risotto foodcourt'.split(' ')) {
      s.records[id] = { wins:1, bestTime:925, bestLevel:36, bestKills:1340, perfect:true };
    }
    Object.assign(s, { wins:20, runs:29, achievements:['giro'], totalKills:21789 });
    localStorage.setItem('kitchenfight.save.v2', JSON.stringify(s));
  });
  await page.reload();
  await screen('title');
  await page.locator('.cookbook').click();
  await page.locator('[data-tab="records"]').click();
  assert.equal(await page.locator('.tour-marks .won').count(), 19);
  assert.equal(await page.locator('.replay-ending').count(), 0);
  await page.evaluate(() => window.__kf.startRun('enzo', 'tiramisu'));
  await playing();
  await page.evaluate(() => {
    const k = window.__kf;
    if (!k.run.tourFinale) throw new Error('Missing tour finale');
    k.run.time = 935;
    k.finishRun(true);
  });
  await screen('finale');
  if (await page.evaluate(() => !!(window.AudioContext || window.webkitAudioContext)))
    assert.equal(await page.evaluate(() => window.__kfSampler.status().requested), 'tavola');
  const winner = await page.evaluate(() => window.__kf.save);
  assert.equal(winner.wins, 21);
  assert.equal(winner.achievements.filter(id => id === 'giro').length, 1);
  assert.equal(winner.records.tiramisu.wins, 1);
  const [photo] = await Promise.all([page.waitForEvent('download'), page.locator('.save-postcard').click()]);
  const png = await readFile(await photo.path());
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), 1800);
  assert.equal(png.readUInt32BE(20), 1200);
  await page.locator('.end-tour').click();
  await screen('results');
  // The replay point must also work in a new session, without a Run.
  await page.reload();
  await screen('title');
  await page.setViewportSize({ width:390, height:844 });
  await page.locator('.cookbook').click();
  await page.locator('[data-tab="records"]').click();
  assert.equal(await page.locator('.tour-marks .won').count(), 20);
  assert.match(await page.locator('.tour-counter').innerText(), /19 \/ 20 recipes complete/);
  await page.keyboard.press('ArrowDown');
  await page.locator('.replay-ending.focus').waitFor();
  await page.keyboard.press('Enter');
  await screen('finale');
  await page.keyboard.press('Escape');
  await screen('collection');
  await page.locator('.replay-ending.focus').waitFor();
  const saved = await page.evaluate(() => window.__kf.save);
  for (const key of ['wins','totalCoins','coins','totalKills','runs','records','achievements'])
    assert.deepEqual(saved[key], winner[key], 'replay changed ' + key);
  await close();
  console.log('Finale · legacy Giro medal, bonus, full-size postcard and replay passed');
}

async function tryEquipment() {
  const { page, screen, close } = await session({ hasTouch: true });
  const save = () => page.evaluate(() => JSON.stringify(window.__kf.save));
  const baseline = await save();
  await page.locator('.cookbook').tap();
  await page.locator('[data-tab=weapons]').tap();
  assert.equal(await page.locator('[data-gear]').count(), 28);
  assert.equal(await page.locator('[data-gear].found').count(), 0);
  await page.locator('[data-pair=grembiule]').tap();
  assert.equal(await page.locator('[data-gear]').count(), 14);
  assert.equal(await page.locator('.gear-chart li b').last().textContent(), '+5');
  await page.locator('[data-gear=sanmarzano]').tap();
  assert.equal(await page.locator('.gear-chart li b').last().textContent(), String(Math.round(120 * 1.2**5)));
  await page.locator('[data-pair=pizza_celeste]').tap();
  await page.locator('.practice-peek').tap();
  await screen('practice');
  await page.waitForFunction(() => window.__kf.ui.practice?.field.run.kills > 0);
  assert.equal(await page.locator('[data-rank=evolved]').getAttribute('aria-pressed'),'true');
  await page.keyboard.press('2');
  await page.waitForFunction(() => window.__kf.ui.practice.field.rank === 'max');
  assert.ok(await page.evaluate(() => {
    const k=window.__kf, r=k.ui.practice.field.run, w=r.weapons[0];
    return !k.run && k.save !== r.save && w.def.id === 'pizza' && w.level === w.def.maxLevel;
  }));
  await page.keyboard.down('d');
  await page.waitForFunction(() => window.__kf.ui.practice.field.run.player.x > 20);
  await page.keyboard.up('d');
  await page.locator('.pause-drill').tap();
  const clock = () => page.evaluate(() => window.__kf.ui.practice.field.run.time);
  const paused = await clock();
  await page.setViewportSize({width:568,height:320});
  await page.waitForTimeout(100);
  assert.equal(await clock(), paused);
  await page.locator('.practice-intermission button').tap();
  await page.locator('[data-rank=first]').tap();
  await page.waitForFunction(() => window.__kf.ui.practice.field.run.weapons[0].level === 1);
  await page.keyboard.press('Escape');
  await screen('collection');
  await page.locator('.practice-peek.focus').waitFor();
  assert.equal(await page.locator('.gear-heading h3').textContent(),'Pizza Celeste');
  assert.equal(await save(),baseline,'Practice must leave discoveries, money and records untouched');
  await close();
  console.log('Practice · equipment pairings, compounding, three weapon ranks, pause, controls, return and save isolation passed');
}

async function touchTasting() {
  const { page, screen, playing, close } = await session({ hasTouch: true, isMobile: engine !== 'firefox', viewport: { width: 390, height: 844 } });
  await page.locator('.cookbook').tap();
  await screen('collection');
  await page.locator('.coll-item.dish').filter({ hasText: 'Tiramisù' }).tap();
  await page.locator('.rc-head h3').filter({ hasText: 'Treviso' }).waitFor();
  assert.equal(await page.locator('.rc-amount').count(), 6);
  // Playback offers a still for reduced motion until Play is explicitly
  // requested. Chapter changes work without modifying the checklist.
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.locator('.open-demo').tap();
  await screen('demonstration');
  const markers = page.locator('.demo-marker'), player = page.locator('.demo-play');
  assert.equal(await markers.count(), 6);
  assert.equal(await player.getAttribute('aria-label'), 'Play');
  assert.equal(await page.locator('.demo-caption h3').innerText(), 'Caffè');
  await markers.nth(4).tap();
  assert.match(await page.locator('.demo-step').innerText(), /Dip briefly/);
  assert.equal(await page.locator('.demo-meta strong').innerText(), '30 biscuits');
  await page.locator('.demo-prev').tap();
  assert.equal(await page.locator('.demo-caption h3').innerText(), 'Mascarpone');
  await page.locator('.demo-next').tap();
  await player.tap();
  await page.waitForFunction(() => parseFloat(document.querySelector('.demo-time div').style.transform.slice(7)) > .06);
  await player.tap();
  const time = () => page.locator('.demo-time div').evaluate(el => el.style.transform);
  const frozen = await time();
  await page.waitForTimeout(100);
  assert.equal(await time(), frozen);
  await player.tap();
  await page.locator('.demo-caption h3').filter({ hasText:'Cacao' }).waitFor();
  await page.locator('.demo-play[aria-label=Replay]').waitFor();
  await player.tap();
  assert.equal(await markers.first().getAttribute('aria-current'),'true');
  await page.locator('.demo-back').tap();
  await screen('collection');
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await page.locator('.open-kitchen').tap();
  await screen('kitchen');
  assert.equal(await page.locator('.kitchen-ingredients button').count(), 6);
  assert.equal(await page.locator('.kitchen-method button').count(), 5);
  assert.equal(await page.locator('.kitchen-check[aria-pressed=true]').count(), 0);
  for (const check of await page.locator('.kitchen-check').all()) await check.tap();
  assert.equal(await page.locator('.kitchen-count').innerText(), 'Buon appetito!');
  await page.evaluate(() => { window.print = () => window.printCount = (window.printCount || 0) + 1; });
  await page.locator('.kitchen-print').tap();
  assert.equal(await page.evaluate(() => window.printCount), 1);
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('.kitchen-tools').isVisible(), false);
  assert.equal(await page.locator('.kitchen-method .kitchen-mark span').first().isVisible(), true);
  assert.equal(await page.locator('.kitchen-check .glyph').first().isVisible(), false);
  assert.equal(await page.locator('.tasting-button').isVisible(), false);
  await page.emulateMedia({media:'screen'});
  await page.locator('.kitchen-back').tap();
  await screen('collection');
  await page.locator('.tasting-button').tap();
  await playing();
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    await touch('touchStart', [{x: 134, y: 430, id: 1}]);
    await touch('touchMove', [{x: 204, y: 430, id: 1}]);
    await page.waitForFunction(() => window.__kf.input.moveX > 0.6);
    await touch('touchEnd', []);
  } else {
    // Playwright supports native taps in all three engines. Without CDP, dispatch the
    // continuous finger drag through the same canvas listeners the stick uses.
    const drag = (type, x) => page.locator('#game').evaluate((canvas, { type, x }) => {
      const point = { identifier: 1, clientX: x, clientY: 430 };
      const e = new Event(type, { cancelable: true, bubbles: true });
      const touches = type === 'touchend' ? [] : [point];
      Object.assign(e, { touches, targetTouches: touches, changedTouches: [point] });
      canvas.dispatchEvent(e);
    }, { type, x });
    await drag('touchstart', 134);
    await drag('touchmove', 204);
    await page.waitForFunction(() => window.__kf.input.moveX > 0.6);
    await drag('touchend', 204);
  }
  await page.waitForFunction(() => !window.__kf.input.touchActive);
  await page.locator('.hud-pause').tap();
  await screen('pause');
  await page.locator('.pause-panel .btn.green').tap();
  await playing();

  // Fast forward only the clock. The director must create the right boss
  // and a real hit on its final phase must finish the short service.
  await page.evaluate(installHudCheck);
  const outcome = await page.evaluate(() => {
    const k = window.__kf, r = k.run;
    if (!r.stage.tasting) throw new Error('Cookbook started a full service');
    for (let i=0;i<r.recipeGot.length;i++) r.collectIngredient(i);
    k.save.totalCoins = 999;
    r.time = 180.1;
    r.director.update(1/60);
    const b = r.bosses[0];
    if (!b?.isFinal) throw new Error('Tasting has no final boss');
    window.checkFightHud();
    const boss = b.def.id;
    if (!document.querySelector('.big-banner.boss .db-lesson')?.textContent.includes('coffee')) throw new Error('Wrong boss lesson');
    b.spawnT = b.invuln = 0;
    const icon = () => document.querySelector('.boss-medallion img')?.src;
    const original = icon();
    b.hp = b.maxHp * .4999;
    r.updateEnemies(1/60);
    window.checkFightHud();
    if (!b.bossPhase || !document.querySelector('.boss-bar.enraged') || !original || !icon() || icon() === original)
      throw new Error('Second-phase portrait out of sync');
    r.hitEnemy(b, b.maxHp * 10, null, 0, 0);
    if (!r.finalBossDefeated) throw new Error('Final boss did not trigger victory');
    if (!document.querySelector('.victory-banner')?.textContent.includes('Ricetta completa')) throw new Error('Missing complete-dish celebration');
    r.victoryT = 0.01;
    r.update(1/30);
    return { boss, tips:r.tips, coins:r.coins };
  });
  await screen('results');
  assert.equal(outcome.boss, 'b_inzuppone');
  assert.equal(outcome.tips, 40);
  const save = await page.evaluate(() => window.__kf.save);
  assert.equal(save.coins, outcome.coins);
  assert.equal(save.runs, 0);
  assert.equal(save.totalCoins, 999, 'a tasting counted towards a campaign unlock');
  assert.deepEqual(save.records, {});
  assert.deepEqual(save.unlockedStages, startingOrders);
  await page.locator('.res-actions button').filter({ hasText: 'Cookbook' }).tap();
  await screen('collection');
  assert.match(await page.locator('.rc-head h3').innerText(), /Treviso/);
  await page.reload();
  await screen('title');
  assert.deepEqual(await page.evaluate(() => window.__kf.save.unlockedChars), ['enzo']);
  // The menu can also start a tasting on a locked dish. Campaign selection stays put.
  await page.evaluate(() => window.__kf.ui.showStageSelect());
  await page.locator('[data-service=tasting]').tap();
  await page.locator('[data-dish=carbonara]').tap();
  await playing();
  assert.deepEqual(await page.evaluate(() => {
    const { run, save } = window.__kf;
    return [run.stage.id, run.stage.tasting, save.lastStage, save.unlockedStages];
  }), ['carbonara', true, 'pomodoro', startingOrders]);
  await close();
  console.log('Mobile · touch controls, illustrated steps, cooking checklist, print, tasting, final boss and save isolation passed');
}

async function creditsAndMusic() {
  const { page, screen, close } = await session({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  await page.evaluate(() => {
    window.__kf.save.settings.music = 0;
    window.__kf.applySettings();
  });
  await page.getByRole('button', { name: 'Credits' }).click();
  await page.getByRole('button', { name: 'Audio sources' }).click();
  const sources = await page.locator('.credit-sources').innerText();
  assert.match(sources, /Versilian Studios Chamber Orchestra/);
  assert.match(sources, /Oculus Audio Pack/);
  await page.getByRole('button', { name: 'Music' }).click();
  assert.equal(await page.locator('[data-piece]').count(), 68);
  await page.locator('[data-piece=mare]').click();
  await screen('music');
  const live = await page.evaluate(() => !!(window.AudioContext || window.webkitAudioContext));
  if (live) {
    await page.locator('.record-status.muted').click();
    await screen('settings');
    await page.getByRole('slider', { name: 'Music' }).fill('0.5');
    await page.locator('.settings .btn.green').click();
    await screen('music');
    await page.waitForFunction(() => window.__kfSampler?.status().playing === 'mare');
  } else {
    await page.locator('.offline-score').waitFor();
    assert.equal(await page.locator('.play-toggle').count(), 0);
  }
  await page.locator('.track[data-id=mare][aria-pressed=true]').waitFor();
  assert.equal(await page.locator('.now-playing h3').innerText(), 'Vento di mare');
  const sleeves = await page.locator('.track .painting > i').evaluateAll(nodes => {
    const covers = new Set();
    for (const node of nodes) {
      const css = getComputedStyle(node);
      if (css.backgroundImage !== 'none') covers.add(node.parentElement.className + css.backgroundPosition);
    }
    return covers.size;
  });
  assert.equal(sleeves, await page.locator('[data-id].track').count(), 'one sleeve for each piece');
  // Verify a complete stereo recording, even in a web view without Web Audio.
  const [recording] = await Promise.all([page.waitForEvent('download'), page.locator('.save-score').click()]);
  assert.match(recording.suggestedFilename(), /Vento di mare\.wav/);
  const wav = await readFile(await recording.path());
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.readUInt32LE(4), wav.length - 8);
  assert.equal(wav.toString('ascii', 8, 16), 'WAVEfmt ');
  assert.equal(wav.readUInt16LE(22), 2);
  const rate = wav.readUInt32LE(24);
  const bytes = wav.readUInt32LE(40);
  assert.ok(Math.abs(bytes / (4 * rate) - 111.72414) < 0.001, 'loop overlap in recording');
  assert.match(wav.toString('utf8', 44 + bytes), /Vento di mare[\s\S]+Versilian Studios Chamber Orchestra/);
  let peak = 0, stereo = 0;
  for (let i = 44; i < 44 + bytes; i += 4 * 19) {
    peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
    stereo = Math.max(stereo, Math.abs(wav.readInt16LE(i) - wav.readInt16LE(i + 2)));
  }
  assert.ok(peak > 1500 && stereo > 300, 'missing music or stereo image');
  if (live) {
    assert.equal(await page.evaluate(() => window.__kfSampler.status().playing), 'mare');
    assert.equal(await page.locator('.timeline time').last().innerText(), '01:51');
    await page.locator('.play-toggle').click();
    await page.locator('.play-toggle[aria-label=Play]').waitFor();
    await page.locator('.timeline input').fill('111');
    await page.locator('.autoplay').click();
    await page.locator('.track[data-id=cannoli][aria-pressed=true]').waitFor();
    await page.waitForFunction(() => window.__kfSampler.status().playing === 'cannoli');
    await page.locator('.autoplay').click();
    assert.equal(await page.locator('.autoplay').getAttribute('aria-pressed'), 'false');
    await page.locator('.play-toggle').click();
    await page.locator('.play-toggle[aria-label=Play]').waitFor();
  }
  await page.keyboard.press('Escape');
  await screen('credits');
  await page.locator('[data-piece=mare].focus').waitFor();
  await page.keyboard.press('Escape');
  await screen('title');

  // Change the book selection before listening. Back must restore the
  // selected card, not the one that was open when we entered the book.
  await page.evaluate(() => {
    const { save, ui } = window.__kf;
    save.seen.push('e:b_panna', 'e:b_ketchup');
    ui.showCollection('crimes', 'b_panna');
  });
  await page.locator('.coll-item[aria-label="Il Barone del Ketchup"]').click();
  await page.locator('.book-song[data-song=b_ketchup]').click();
  await screen('music');
  await page.locator('[data-shelf=Rivals][aria-pressed=true]').waitFor();
  await page.locator('.track[data-id=b_ketchup][aria-pressed=true]').waitFor();
  if (live) await page.waitForFunction(() => window.__kfSampler.status().playing === 'b_ketchup');
  const visible = page.locator('.track:visible');
  assert.equal(await visible.count(), 35);
  for (const [shelf, count] of [['All', 68], ['Classics', 10], ['Recipes', 24]]) {
    await page.locator('[data-shelf=' + shelf + ']').click();
    assert.equal(await visible.count(), count);
  }
  assert.equal(await page.locator('.now-playing h3').innerText(), 'La marcia del Barone');
  await page.locator('[aria-label="Next track"]').click();
  await page.locator('.track[data-id=pomodoro][aria-pressed=true]').waitFor();
  await page.locator('[aria-label="Previous track"]').click();
  await page.locator('.track[data-id=baci][aria-pressed=true]').waitFor();
  await page.locator('[data-shelf=Rivals]').click();
  if (live) await page.locator('.autoplay').click();
  else await page.locator('[aria-label="Next track"]').click();
  await page.locator('.track[data-id=boss][aria-pressed=true]').waitFor();
  await page.keyboard.press('Escape');
  await screen('collection');
  await page.locator('.book-song[data-song=b_ketchup].focus').waitFor();
  await page.locator('.foe-page .dish-chip').first().click();
  await page.locator('.book-song[data-song=pomodoro]').click();
  await screen('music');
  await page.locator('[data-shelf=Recipes][aria-pressed=true]').waitFor();
  await page.locator('.track[data-id=pomodoro][aria-pressed=true]').waitFor();
  await page.keyboard.press('Escape');
  await screen('collection');
  await page.locator('.book-song[data-song=pomodoro].focus').waitFor();
  await close();
  console.log('Music · credits, sources, WAV, playlists, book links and return passed · ' + (live ? 'live playback and settings passed' : 'no Web Audio · synthesized export passed'));
}

async function oldSave() {
  const { page, screen, close } = await session({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    localStorage.removeItem('kitchenfight.save.v2');
    localStorage.setItem('kitchenfight.save.v1', JSON.stringify({
      version:1, lastStage:'kitchen', unlockedStages:['kitchen', 'foodcourt'], coins:417,
      records:{ kitchen:{ bestTime:925, wins:2, bestKills:500, bestLevel:25 } }, settings:{ sfx:0 },
    }));
  });
  await page.reload();
  await screen('title');
  const s = await page.evaluate(() => window.__kf.save);
  assert.equal(s.version,2);
  assert.equal(s.coins,417);
  assert.equal(s.settings.speech,0);
  assert.equal(s.records.pomodoro.wins,2);
  assert.ok(s.unlockedStages.includes('foodcourt'));
  assert.ok(s.unlockedStages.includes('carbonara'));
  assert.equal(s.lastStage,'carbonara');
  // Back up an actual migrated save, replace it in this isolated browser
  // context, and verify validation, cancel and restore after a reload.
  const data = async () => {
    await page.locator('.utility').filter({ hasText: 'Settings' }).click();
    await page.locator('[data-progress]').click();
    await screen('progress');
  };
  await data();
  const [backup] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export]').click()]);
  assert.match(backup.suggestedFilename(), /^kitchen-fight-.*\.json$/);
  const buffer = await readFile(await backup.path());
  const exported = JSON.parse(buffer.toString('utf8'));
  assert.equal(exported.progress.coins, 417);
  await page.locator('.progress .btn', { hasText: 'Reset save' }).click();
  await screen('confirm');
  assert.equal(await page.locator('.progress').evaluate(el => el.inert), true);
  await page.locator('.confirm-box .red').click();
  await screen('title');
  assert.equal(await page.evaluate(() => window.__kf.save.coins), 0);
  await data();
  const input = page.locator('.progress input[type=file]');
  const file = buffer => ({ name:'progress.json', mimeType:'application/json', buffer });
  await input.setInputFiles(file(Buffer.from('{"format":"unrelated"}')));
  await page.locator('.save-status', { hasText: 'unchanged' }).waitFor();
  await input.setInputFiles(file(buffer));
  await screen('confirm');
  assert.match(await page.locator('.confirm-box').innerText(), /417 coins/);
  await page.keyboard.press('Escape');
  await screen('progress');
  assert.equal(await page.evaluate(() => window.__kf.save.coins), 0);
  await input.setInputFiles(file(buffer));
  await screen('confirm');
  await page.locator('.confirm-box .red').click();
  await screen('title');
  await page.reload();
  await screen('title');
  assert.deepEqual(await page.evaluate(() => window.__kf.save), s);
  await page.evaluate(() => localStorage.setItem('kitchenfight.save.v2', JSON.stringify({
    version:2, coins:417, records:{ mangled:null, pomodoro:{wins:1} }, powerups:{luck:99},
    unlockedStages:'oops', unlockedChars:42, settings:{speech:-3, quality:4}, seen:{}, achievements:7,
  })));
  await page.reload();
  await screen('title');
  const recovered = await page.evaluate(() => window.__kf.save);
  assert.equal(recovered.coins, 417);
  assert.equal(recovered.settings.speech, 0);
  assert.equal(recovered.powerups.luck, 3);
  assert.ok(recovered.unlockedStages.includes('carbonara'));
  assert.deepEqual(recovered.seen, []);
  await close();
  console.log('Saves · migration, voice preference, backup, cancel, restore and recovery passed');
}

try {
  if (offline) {
    url = pathToFileURL(resolve(file)).href;
  } else if (built) {
    server = await preview({ base: '/kitchenfight/', preview: { host: '127.0.0.1' }, logLevel: 'error' });
    url = server.resolvedUrls.local[0];
    assert.equal(new URL(url).pathname, '/kitchenfight/');
  } else {
    server = await createServer({ configFile: resolve('scripts/vite.agent.config.ts'),
      server: { host: 'localhost' }, logLevel: 'error' });
    await server.listen();
    url = server.resolvedUrls.local[0];
    process.env.PORT = String(new URL(url).port);
    if (engine === 'chromium') await import('./validate.mjs');
    assert.ok(!process.exitCode, 'Data checks failed');
  }
  browser = await driver.launch();
  console.log(`Testing ${engine} ${browser.version()} with ${offline ? 'file' : built ? 'Pages preview' : 'HTTP'} loading`);
  await playCampaign();
  await playDesserts();
  await playRelay();
  await finishTour();
  await touchTasting();
  await tryEquipment();
  await creditsAndMusic();
  await oldSave();
  assert.deepEqual(errors, [], 'Unexpected browser errors');
  console.log(offline ? 'Offline release passed without network requests.' : 'Game checks passed.');
} finally {
  if (errors.length) console.error(errors.slice(0, 4));
  await browser?.close();
  await server?.close();
}
