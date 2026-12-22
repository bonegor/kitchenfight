/**
 * Wave director: spawns the crimes according to the stage script, runs timed
 * events (rings, walls, stampedes, elites, toasts) and the boss schedule.
 */
import type { Run } from './run';
import { dmgFactor, HP_RAMP, speedFactor, type StageDef, type WaveMinute } from './stages';
import { ENEMIES, SWARM_CLUMP } from './enemies';
import { ENCOUNTERS } from './bosses/encounters';
import { RELAY, recipeById } from './recipes';
import { TAU } from '../core/math';

export class Director {
  private acc = 0;
  private opened = false;
  private overtime = 0;
  private reminder = 0;
  ticket = 0;
  waiting = false;

  /** Service time can pause between tickets without pausing animation,
   * enemy patterns, the player's abilities or the record of elapsed time. */
  get clock() { return this.run.time - this.overtime; }

  get order() {
    return this.stage.id === 'foodcourt' ? recipeById(RELAY[this.ticket].dish)! : this.run.recipe;
  }

  private advanceTicket() {
    const { run, stage } = this;
    const relay = stage.id === 'foodcourt';
    if (!relay && !stage.sweet) return;
    const next = relay ? RELAY[this.ticket + 1] : undefined;
    // Leave the three-second boss warning intact even for a very late pickup.
    const bell = next ? next.at : stage.bosses[stage.bosses.length - 1].at - 3;
    if (this.clock < bell || this.finalSpawned) return;
    const missing = relay ? !run.recipeGot[this.ticket] : !run.recipeComplete;
    if (missing || (next && run.bosses.some(b => b.alive))) {
      this.overtime = run.time - (bell - .001);
      if (!this.waiting || run.time >= this.reminder) {
        this.reminder = run.time + 9;
        const item = run.recipe?.ingredients[run.recipeGot.indexOf(false)];
        if (missing && item) run.hooks.onToast('Collect ' + item.it + ' to continue. Follow the green arrow.', 'good', item.sprite);
        else run.hooks.onToast('Defeat the boss to start the next order.', 'warn');
      }
      this.waiting = true;
      return;
    }
    this.waiting = false;
    if (next) {
      this.ticket++;
      this.acc = 0;
      run.changeOrder(this.ticket);
    }
  }
  private eventIdx = 0;
  private bossIdx = 0;
  private bossWarn = -1;
  bossActive = false;
  finalSpawned = false;
  /** ingredient indices waiting for the previous ingredient to be collected (one at a time) */
  private ingredientQueue: number[] = [];

  constructor(private run: Run, private stage: StageDef) {}

  /** the HP ramp: a dish's extra toughness (hpBase) phases in over the first 7 minutes */
  private ramp() {
    return Math.min(1, this.run.time / HP_RAMP);
  }

  hpScale() {
    const t = this.run.time / 60;
    const base = 1 + (this.stage.hpBase - 1) * this.ramp();
    return base * (1 + t * this.stage.hpGrowth + Math.max(0, t - 10) * this.stage.hpGrowth * 0.6);
  }

  /**
   * Enemy damage now (see dmgFactor in stages.ts, which the hit-size rule checks).
   * @param base the stage's damage factor: dmgBase for the waves (the default), bossDmg for a boss and its adds
   */
  dmgScale(base = this.stage.dmgBase) {
    return dmgFactor(base, this.run.time);
  }

  /** The dish's walk-speed factor now (phased in: see speedFactor in stages.ts). */
  speedScale() {
    return speedFactor(this.stage.speed, this.run.time);
  }

  wave(): WaveMinute {
    const m = Math.floor(this.clock / (this.stage.tasting || this.stage.sweet ? this.stage.bosses[0].at / (this.stage.waves.length - 1) : 60));
    return this.stage.waves[Math.min(m, this.stage.waves.length - 1)];
  }

  /** Random point just outside the visible area, preferring free ground. */
  spawnPos(r = 14, side?: number): { x: number; y: number } {
    const v = this.run.view;
    const rng = this.run.rng;
    const m = 50 + r;
    for (let tries = 0; tries < 8; tries++) {
      const s = side ?? rng.int(0, 3);
      let x = 0, y = 0;
      const w = v.x1 - v.x0, h = v.y1 - v.y0;
      if (s === 0) { x = v.x0 + rng.next() * w; y = v.y0 - m; }
      else if (s === 1) { x = v.x1 + m; y = v.y0 + rng.next() * h; }
      else if (s === 2) { x = v.x0 + rng.next() * w; y = v.y1 + m; }
      else { x = v.x0 - m; y = v.y0 + rng.next() * h; }
      // bias slightly toward the direction the player is heading
      // (projected onto the view rectangle grown by m, so it's off-screen in any aspect ratio)
      const p = this.run.player;
      if (rng.next() < 0.35 && (p.vx || p.vy)) {
        const a = Math.atan2(p.vy, p.vx) + (rng.next() - 0.5) * 1.2;
        const cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const k = 1 / Math.max(Math.abs(ca) / (w / 2 + m), Math.abs(sa) / (h / 2 + m), 1e-6);
        x = cx + ca * k;
        y = cy + sa * k;
      }
      if (this.run.world.free(x, y, r)) return { x, y };
    }
    const a = rng.next() * TAU;
    return { x: this.run.player.x + Math.cos(a) * 700, y: this.run.player.y + Math.sin(a) * 500 };
  }

  /** The briefing names a particular misconception. Let that one meet the
   * chef first, even when it normally joins a later minute's wave. */
  private openKitchen(wave: WaveMinute) {
    const run = this.run, v = run.view;
    // On a fresh run the first paint (and therefore the first scenery stream)
    // is still ahead of us. Test against the actual furniture before spawning.
    run.world.update(v.x0, v.y0, v.x1, v.y1, 0);
    const pool = wave.pool.map(([id]) => id).filter(id => !run.recipe?.extras.includes(id));
    const featured = run.recipe?.featured;
    if (!pool.length) return;
    // Keep the rest of the cast in the opening pool. Give the mission a
    // single guest appearance if it would otherwise arrive a minute later.
    const first = featured ? pool.indexOf(featured) : 0;
    const cx = run.player.x, cy = run.player.y;
    const rx = Math.min(356, (v.x1 - v.x0) * 0.39);
    const ry = Math.min(248, (v.y1 - v.y0) * 0.233);
    for (let i = 0; i < 4; i++) {
      const def = ENEMIES[i === 0 && featured ? featured : pool[(first + i) % pool.length]];
      const r = def.radius;
      let spot: { x: number; y: number } | undefined;
      // Opposite corners first. If a counter occupies that part of the view,
      // try the next quadrant. A last pass samples the full ellipse at smaller
      // spacings, needed on particularly narrow phones.
      for (let j = 0; j < 84; j++) {
        const wide = j < 42;
        let dx: number, dy: number;
        if (wide) {
          const corner = (i + Math.floor(j / 14)) % 4;
          // Coprime strides visit the whole patch without consuming game RNG.
          const u = ((j * 7 + i * 5 + 9) % 13) / 12;
          const v = ((j * 5 + i * 3 + 7) % 11) / 10;
          dx = (corner % 2 ? -rx : rx) * (0.65 + 0.35 * u);
          dy = (corner === 0 || corner === 3 ? -ry : ry) * (0.42 + 0.58 * v);
        } else {
          const angle = j * 0.618034 * TAU;
          dx = Math.cos(angle) * rx;
          dy = Math.sin(angle) * ry;
        }
        const d = Math.hypot(dx, dy), x = cx + dx, y = cy + dy;
        if (d < (wide ? 218 : 186) || run.enemies.some(e => (x - e.x) ** 2 + (y - e.y) ** 2 < (wide ? 94 : 67) ** 2)) continue;
        if (!run.world.free(x, y, r + 4) || run.world.covered(x - r - 6, y - r * 2 - 5, x + r + 6, y + r, y)) continue;
        spot ??= { x, y };
        // Prefer a clear approach too. The actor moves before its first
        // full-opacity frame. Peas can cover a whole tile during the greeting.
        const nx = x - dx / d * 74, ny = y - dy / d * 74;
        if (run.world.covered(Math.min(x, nx) - r - 3, Math.min(y, ny) - 2 * r,
            Math.max(x, nx) + r + 3, Math.max(y, ny) + r, Math.min(y, ny))) continue;
        spot = { x, y };
        break;
      }
      if (!spot) continue;
      const e = run.spawnEnemy(def, spot.x, spot.y);
      // Avoid simultaneous opening leaps, e.g. chicken and shrimp in Alfredo.
      if (def.behavior === 'leaper') e.timer = 1.21 + i * 0.39;
    }
  }

  update(dt: number) {
    const run = this.run;
    this.advanceTicket();
    const t = this.clock;
    if (run.finalBossDefeated) {
      // the crimes flee: everything still alive panics and runs away
      for (const e of run.enemies) if (e.alive && !e.boss && e.state !== 99) {
        e.state = 99;
        const a = Math.atan2(e.y - run.player.y, e.x - run.player.x);
        e.ax = Math.cos(a) * 320;
        e.ay = Math.sin(a) * 320;
        e.timer = 5;
      }
      return;
    }
    const w = this.wave();
    if (!this.opened) {
      this.opened = true;
      if (t < 1) this.openKitchen(w);
    }
    let alive = 0;
    for (const e of run.enemies) if (e.alive && !e.boss) alive++;

    // continuous spawning
    // Let the crowd thin out around a boss. A rate reduction alone used
    // to leave a full room blocking the attack tells on tougher dishes.
    const bossCalm = this.bossActive ? 0.48 : 1;
    const crowdLimit = this.bossActive ? Math.ceil(w.max * 0.65) : w.max;
    let rate = w.rate * run.stats.curse * bossCalm * (this.waiting ? .47 : 1);
    if (alive < crowdLimit * 0.3 && t > 20) rate *= 1.8; // keep the pressure up
    if (alive < crowdLimit) this.acc += rate * dt;
    let guard = 0;
    while (this.acc >= 1 && guard++ < 20) {
      this.acc -= 1;
      const pool = w.pool.map(([id, weight]) => ({ id, weight }));
      const pick = run.rng.weighted(pool);
      if (!pick) break;
      const def = ENEMIES[pick.id];
      if (!def) continue;
      // Avoid stacking a carpet of overlapping volleys or charges. Leave
      // breathing space instead of replacing that enemy with a different one.
      const limit = this.stage.limits?.[pick.id];
      if (limit !== undefined) {
        let n = 0;
        for (const e of run.enemies) if (e.alive && e.def === def && ++n >= limit) break;
        if (n >= limit) continue;
      }
      // swarm types come in small clumps
      const clump = def.behavior === 'swarm' ? run.rng.int(SWARM_CLUMP[0], SWARM_CLUMP[1]) : 1;
      this.acc -= (clump - 1) * 0.5;
      const pos = this.spawnPos(def.radius);
      for (let i = 0; i < clump; i++) run.spawnEnemy(def, pos.x + run.rng.range(-18, 18), pos.y + run.rng.range(-18, 18));
    }

    // scripted events
    const ev = this.stage.events;
    while (this.eventIdx < ev.length && t >= ev[this.eventIdx].at) {
      this.fire(ev[this.eventIdx]);
      this.eventIdx++;
    }

    // real ingredients: one on the map at a time
    if (this.ingredientQueue.length && !run.pickups.some((q) => q.alive && q.kind === 'ingredient')) {
      run.spawnIngredient(this.ingredientQueue.shift()!);
    }

    // bosses (warning 3 s before)
    const b = this.stage.bosses[this.bossIdx];
    if (b) {
      if (t >= b.at - 3 && this.bossWarn !== this.bossIdx) {
        this.bossWarn = this.bossIdx;
        run.sfx('boss_warning');
        run.hooks.onToast('⚠ ' + (ENEMIES[b.id]?.boss?.title ?? 'Boss') + ' is coming!', 'warn');
      }
      if (t >= b.at) {
        this.spawnBoss(b.id, b.hp, this.bossIdx === this.stage.bosses.length - 1);
        this.bossIdx++;
      }
    }
    this.bossActive = run.bosses.some((e) => e.alive);
  }

  /**
   * @param slotHp the stage's boss base HP for this slot (Il Menù reuses bosses across tiers)
   * @param lastSlot this is the stage's 15:00 boss
   */
  spawnBoss(id: string, slotHp?: number, lastSlot = false) {
    const run = this.run;
    const def = ENEMIES[id];
    if (!def) return;
    const pos = this.spawnPos(def.radius, run.rng.int(0, 3));
    const lvlMul = 1 + (run.level - 1) * 0.035;
    const slot = slotHp ? slotHp / def.hp : 1;
    const e = run.spawnEnemy(def, pos.x, pos.y, { boss: true, hpMul: lvlMul / this.hpScale() * this.stage.hpBase * (1 + (run.time / 60) * 0.03) * slot });
    // a boss hits by its tier's bossDmg, not by the waves' dmgBase: its own attacks set its threat.
    // The slot's own factor (StageSpec.bossDmgMul) is looked up here, not passed in, so every caller gets it
    const slotDmg = this.stage.bosses.find((b) => b.id === id && b.hp === slotHp)?.dmg ?? 1;
    e.damage = def.damage * this.dmgScale(this.stage.bossDmg) * slotDmg;
    e.spawnT = 0.6;
    const final = lastSlot && id === this.stage.finalBoss;
    e.isFinal = final;
    if (final) this.finalSpawned = true;
    run.fx.shake(0.5);
    // Tie every boast to a specific mistake in the current dish.
    const taunt = ENCOUNTERS[this.stage.recipe]?.[id]?.taunt ?? def.boss?.taunt ?? '!!!';
    run.bossLine(e, taunt);
    run.hooks.onBoss(e, final);
  }

  private fire(ev: import('./stages').StageEvent) {
    const run = this.run;
    const p = run.player;
    const def = ev.enemy ? ENEMIES[ev.enemy] : undefined;
    const v = run.view;
    const halfDiag = Math.hypot(v.x1 - v.x0, v.y1 - v.y0) / 2;
    switch (ev.kind) {
      case 'toast':
        if (ev.text) run.hooks.onToast(ev.text, ev.tone ?? (ev.text.includes('ILLEGAL') ? 'warn' : 'info'));
        break;
      case 'ingredient':
        if (ev.index !== undefined && run.recipe && ev.index < run.recipe.ingredients.length && !run.recipeGot[ev.index]) this.ingredientQueue.push(ev.index);
        break;
      case 'ring': {
        if (!def) return;
        const n = ev.count ?? 20;
        const R = halfDiag * 0.82;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU;
          run.spawnEnemy(def, p.x + Math.cos(a) * R, p.y + Math.sin(a) * R * 0.85);
        }
        run.hooks.onToast('Surrounded!', 'warn');
        break;
      }
      case 'wall': {
        if (!def) return;
        const n = ev.count ?? 16;
        const side = run.rng.sign();
        const x = p.x + side * ((v.x1 - v.x0) / 2 + 60);
        for (let i = 0; i < n; i++) run.spawnEnemy(def, x + run.rng.range(-10, 10), p.y + (i / (n - 1) - 0.5) * (v.y1 - v.y0) * 1.1);
        break;
      }
      case 'stampede': {
        if (!def) return;
        const n = ev.count ?? 20;
        const side = run.rng.sign();
        const x0 = p.x - side * ((v.x1 - v.x0) / 2 + 80);
        const speed = Math.max(220, def.speed * 2.2);
        for (let i = 0; i < n; i++) {
          const e = run.spawnEnemy(def, x0 - side * run.rng.range(0, 220), p.y + run.rng.range(-1, 1) * (v.y1 - v.y0) * 0.45);
          e.state = 99;
          e.ax = side * speed;
          e.ay = run.rng.range(-20, 20);
          e.timer = ((v.x1 - v.x0) + 600) / speed;
        }
        run.hooks.onToast('Stampede!', 'warn');
        run.sfx('elite_spawn', { volume: 0.6, pitch: 1.3 });
        break;
      }
      case 'swarm': {
        if (!def) return;
        const pos = this.spawnPos(def.radius);
        for (let i = 0; i < (ev.count ?? 12); i++) run.spawnEnemy(def, pos.x + run.rng.range(-40, 40), pos.y + run.rng.range(-40, 40));
        break;
      }
      case 'elite': {
        if (!def) return;
        const pos = this.spawnPos(def.radius * 1.5);
        const e = run.spawnEnemy(def, pos.x, pos.y, { elite: true });
        e.spawnT = 0.5;
        run.sfx('elite_spawn');
        run.hooks.onToast('An elite ' + def.name + ' appears — it carries a picnic basket!', 'info');
        break;
      }
    }
  }
}
