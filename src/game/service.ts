/**
 * Servizio! Collecting an ingredient sends out a wave of the foods that
 * belong on THIS plate. Once cooking has begun, defeating that recipe's
 * intruders refills the plate. Full plates serve automatically.
 */
import type { Run } from './run';
import type { Enemy } from './entities';
import { TAU } from '../core/math';
import { intruderIn } from './recipes';

export class Service {
  charge = 0;
  wave?: { x: number; y: number; at: number; radius: number; full: boolean };
  count = 0;
  first = 0;
  damage = 0;
  kills = 0;
  private servings = 0;
  private next = 0;
  private serving = false;

  /** Extras are lessons about technique. Only listed intruders feed the meter. */
  onKill(run: Run, e: Enemy) {
    const r = run.recipe;
    if (this.serving || !r || !this.servings || this.charge >= 1 || e.boss) return;
    if (!intruderIn(run.director.order, e.def.id)) return;
    const cost = Math.min(155, 12 + run.time * 0.16);
    this.charge = Math.min(1, this.charge + (e.elite ? 6 : 1) / cost);
  }

  update(run: Run) {
    if (this.charge < 1 || run.time < this.next || run.state !== 'playing' || run.finalBossDefeated) return;
    const p = run.player;
    // A charged plate waits for company, so the player always sees the payoff.
    if (!run.enemies.some((e) => e.alive && e.spawnT <= 0.1 && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < 185 ** 2)) return;
    this.charge = 0;
    this.serve(run);
  }

  serve(run: Run, ingredient?: number) {
    const r = run.recipe;
    if (!r || run.finalBossDefeated) return;
    this.serving = true;
    if (!this.count) this.first = run.time;
    const { x, y } = run.player;
    const collected = r.ingredients.filter((_, i) => run.recipeGot[i]);
    this.servings = collected.length;
    if (!this.servings) {
      this.serving = false;
      return;
    }
    // The relay keeps the strength of every badge. Only throw food that
    // belongs on the current plate, even when the previous plate is charged.
    const order = run.director.order!;
    const garnish = order === r ? collected : collected.filter(item => order.ingredients.some(i => i.id === item.id));
    const progress = this.servings / r.ingredients.length;
    const pickup = ingredient !== undefined;
    const radius = 175 + progress * 92 + (pickup ? 38 : 0);
    const strength = (13 + progress * 9) * run.director.hpScale() * run.stats.might;
    // Do not feed the meter with the wave itself, or hit the adds created by a split.
    for (let i = run.enemies.length - 1; i >= 0; i--) {
      const e = run.enemies[i];
      if (!e.alive || e.spawnT > 0.25 || (e.x - x) ** 2 + ((e.y - y) / 0.85) ** 2 > (radius + e.r) ** 2) continue;
      const target = e.boss || !!intruderIn(order, e.def.id);
      const hp = e.hp;
      if (run.hitEnemy(e, strength * (target ? 1 : 0.35), null, e.x - x, e.y - y, { knock: 1.8, silent: true })) this.kills++;
      this.damage += Math.max(0, hp - Math.max(0, e.hp));
    }
    for (const s of run.shots) {
      if (!s.alive || (s.x - x) ** 2 + ((s.y - y) / 0.85) ** 2 > radius ** 2) continue;
      s.alive = false;
      run.fx.sprite(s.x, s.y - s.z, 'fx.spark', { life: 0.36, size: 1.4, size1: 0, additive: true });
    }
    this.serving = false;
    this.wave = { x, y, at: run.time, radius, full: progress === 1 };
    this.count++;
    this.next = run.time + 8;
    const color = ingredient === undefined ? run.stage.accent : r.ingredients[ingredient].color;
    run.fx.ring(x, y, 24, radius, 0.48, '#fff0b0', 11);
    run.fx.ring(x, y, 15, radius * 0.93, 0.52, color, 6, false);
    run.fx.ring(x, y, 5, radius * 0.8, 0.55, '#fff8d9', 3);
    const n = Math.max(10, this.servings * 3);
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + this.count * 0.49;
      const vx = Math.cos(a), vy = Math.sin(a) * 0.8;
      const sprite = garnish.length ? garnish[i % garnish.length].sprite : order.sprite;
      run.fx.sprite(x + vx * 35, y + vy * 35, sprite, {
        vx: vx * radius * 3, vy: vy * radius * 3, drag: 2.25, life: 0.63, layer: 0,
        size: 1.45, size1: 0.36, rot: a * 0.33, vr: i % 2 ? 3.8 : -3.8,
      });
    }
    run.fx.shake(0.13);
    if (!pickup) {
      run.fx.bubble(run.player, 'Servizio!', -90, '#fff0ab', 1.15, true);
      run.sfx('servizio');
    }
  }
}
