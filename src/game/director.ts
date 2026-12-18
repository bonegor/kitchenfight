/**
 * Wave director: spawns the crimes according to the stage script, runs timed
 * events (rings, walls, stampedes, elites, toasts) and the boss schedule.
 */
import type { Run } from './run';
import { dmgFactor, HP_RAMP, speedFactor, type StageDef, type WaveMinute } from './stages';
import { ENEMIES, SWARM_CLUMP } from './enemies';
import { ENCOUNTERS } from './bosses/encounters';
import { TAU } from '../core/math';
import { audio } from '../audio/audio';

export class Director {
  private acc = 0;
  private opened = false;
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
    const m = Math.floor(this.run.time / (this.stage.tasting ? this.stage.bosses[0].at / (this.stage.waves.length - 1) : 60));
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

  /** Introduce the featured intruders from this minute's pool within view.
   * Their starting distance gives a stationary chef time to react, even on a phone. */
  private openKitchen(wave: WaveMinute) {
    const run = this.run;
    const v = run.view;
    const cx = run.player.x, cy = run.player.y;
    const rx = Math.min(345, (v.x1 - v.x0) * 0.38);
    const ry = Math.min(230, (v.y1 - v.y0) * 0.34);
    const pool = wave.pool.filter(([id]) => !run.recipe?.extras.includes(id));
    if (!pool.length) return;
    for (const [i, angle] of [-0.12, 2.9, 0.94, 3.95].entries()) {
      const def = ENEMIES[pool[i % pool.length][0]];
      for (let j = 0; j < 12; j++) {
        const a = angle + (j ? run.rng.range(-0.49, 0.49) : 0);
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        if ((x-cx) ** 2 + (y-cy) ** 2 < 174 ** 2 || !run.world.free(x, y, def.radius + 3)) continue;
        if (run.world.covered(x-15, y-32, x+15, y+8, y)) continue;
        run.spawnEnemy(def, x, y);
        break;
      }
    }
  }

  update(dt: number) {
    const run = this.run;
    const t = run.time;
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
    const cappuccinoOk = t >= 660;
    let rate = w.rate * run.stats.curse * bossCalm;
    if (alive < crowdLimit * 0.3 && t > 20) rate *= 1.8; // keep the pressure up
    if (alive < crowdLimit) this.acc += rate * dt;
    let guard = 0;
    while (this.acc >= 1 && guard++ < 20) {
      this.acc -= 1;
      const pool = w.pool.filter(([id]) => id !== 'cappuccino' || cappuccinoOk).map(([id, weight]) => ({ id, weight }));
      const pick = run.rng.weighted(pool);
      if (!pick) break;
      const def = ENEMIES[pick.id];
      if (!def) continue;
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
    run.sfx('boss_roar');
    // Tie every boast to a specific mistake in the current dish.
    const taunt = ENCOUNTERS[this.stage.recipe]?.[id]?.taunt ?? def.boss?.taunt ?? '!!!';
    run.fx.bubble(e, taunt, -e.r * 2.3, '#ffe1d6', 2.6, true);
    // the taunt is spoken once the roar (1.0-1.4 s) has had its moment: boss speech cuts the roar
    // A very fast defeat can return this actor to the pool before the
    // voice cue. Only the opponent still on the health bar gets to speak.
    const arrival = e.id;
    run.schedule(1.2, () => {
      if (e.id === arrival && run.leadBoss === e && !run.muted) audio.voice(taunt, 'boss', id);
    });
    run.schedule(3.4, () => {
      if (e.id === arrival && run.leadBoss === e) run.say(run.char.lines.retort, true, '#ffd0c8');
    });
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
