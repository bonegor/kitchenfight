// Used in fresh Playwright contexts by the screenshot and trailer tools.
// Runs inside page.evaluate. Every attack and camera move is rendered by the game.
export async function setup() {
  const { relayIndex } = await import('/src/game/recipes.ts');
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
    unlockedChars: CHARACTERS.map(c => c.id),
    unlockedStages: STAGES.map(s => s.id),
    seen: ['w:mattarello', 'w:spaghetti', 'p:olio', ...Object.keys(ENEMIES).map(id => 'e:' + id)],
  });
  const seed = value => {
    Math.random = () => ((value = Math.imul(value, 1664525) + 1013904223) >>> 0) / 4294967296;
  };
  seed(14973);
  ui.showTitle();
  const camera = k.renderer;
  const noop = () => {};
  window.stageDemo = ({
    dish,
    chef,
    gear,
    at = 226,
    count = 34,
    number = 22553,
    step = 0,
    pickup,
    rival = false,
    intro = false,
    rank = 6,
    bossIndex = -1,
    bossPlace = [232, 8],
    trace = false,
    turn = 0.031,
    heading = 0,
    stationary = false,
    telephoto = 1,
    remaining,
    openAttack,
    noBanner = false,
  }) => {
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
      onBossDefeated: (_, final) => {
        if (final) ui.victoryBanner(run);
      },
      onToast: noop,
      onIngredient: noop,
      onRevive: noop,
      onVictory: noop,
      onGameOver: noop,
    }));
    run.muted = true;
    run.time = at;
    if (dish === 'foodcourt') run.director.ticket = relayIndex(at);
    run.level = Math.round(5 + at * 0.042);
    run.kills = Math.round(at * 1.35);
    run.coins = Math.round(at * 0.66);
    run.xp = run.xpNext * 0.55;
    run.director.bossIdx = st.bosses.filter(b => b.at <= at).length;
    run.director.eventIdx = st.events.filter(e => e.at <= at).length;
    run.director.opened = true;
    run.weapons.length = 0;
    for (const id of gear) {
      run.addWeapon(id);
      const w = run.weapons.at(-1);
      w.level = Math.min(rank, w.def.maxLevel);
      w.cd = 0.12 + run.weapons.length * 0.045;
    }
    const p = run.player;
    const steps = st.events.filter(e => e.kind === 'ingredient' && e.at <= at);
    for (let i = 0; i < Math.max(0, steps.length - (step ? 1 : 0)); i++) run.collectIngredient(i);
    run.service.wave = undefined;
    run.fx.update(3);
    run.fx.bubbles.length = 0;
    run.fx.shakeEnabled = false;
    run.service.charge = 0.36;
    camera.resize();
    camera.zoom *= telephoto;
    camera.t = 0;
    camera.updateCamera(run, 0, true);
    ui.buildHud(run);
    ui.updateHud(run, 60);
    camera.render(run, 0, null, ui.hudCover);
    ui.hudClock = 6;
    ui.updateHud(run, 60);
    const actors = run.director.order.intruders.map(i => i.enemy);
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996,
        d = 128 + ((i * 83) % 354);
      const x = Math.cos(a) * d,
        y = Math.sin(a) * d * 0.65;
      if (!run.world.free(x, y, 18)) continue;
      const e = run.spawnEnemy(ENEMIES[actors[i % actors.length]], x, y);
      e.spawnT = 0;
    }
    if (intro) ui.dishBanner(run);
    let frame = 0;
    window.events = [];
    if (trace) {
      run.sfx = (name, opts, x) => {
        window.events.push({ frame, name, ...opts, pan: x == null ? 0 : Math.max(-1, Math.min(1, (x - p.x) / 500)) });
      };
    }
    if (rival) {
      const b = st.bosses.at(bossIndex);
      run.director.spawnBoss(b.id, b.hp, b.id === st.finalBoss);
      const boss = run.bosses[0];
      boss.spawnT = 0;
      [boss.x, boss.y] = bossPlace;
      if (rival === 2) boss.hp = boss.maxHp * 0.43;
      if (remaining) boss.hp = remaining;
      if (openAttack != null) {
        boss.born = at - 5;
        boss.timer = 0.18;
        boss.bossStep = openAttack;
      }
      if (!noBanner) ui.bossBanner(run, boss, b.id === st.finalBoss);
      run.fx.bubbles.length = 0;
    }
    if (step && steps.length) {
      const index = steps.length - 1;
      if (pickup) {
        run.hooks.onIngredient = (i, complete) => ui.ingredientBanner(run, run.recipe.ingredients[i], complete);
        run.dropPickup('ingredient', pickup[0], pickup[1], index, false);
      } else {
        run.collectIngredient(index);
        ui.ingredientBanner(run, run.recipe.ingredients[index], run.recipeComplete);
      }
    }
    window.advanceDemo = to => {
      const dt = 1 / 60;
      for (; frame < to; ++frame) {
        const a = heading + frame * turn;
        run.input = stationary ? { moveX: 0, moveY: 0 } : { moveX: Math.cos(a), moveY: Math.sin(a) };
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
