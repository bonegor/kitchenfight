/**
 * Il Conte Inzuppone. Shoot through an open ring, dodge a line of falling
 * coffee drops, then break the siege of soggy biscuits. The second layer
 * adds a second pour. A safe wedge always opens along the original aim.
 */
import { brain, danger, shoot, steer, summon, toPlayer, type Pattern } from '../ai';

const COFFEE = ['#713423', '#bd5d27', '#ffd877', '#fffdea'];

export const inzuppone: Pattern = (run, e, dt) => {
  brain(run, e, dt, ['pour', 'dip', 'divers', 'dip', 'pour'], 1.05, (attack, t, first) => {
    steer(e, 0, 0, dt, 8);
    if (first) {
      const { dx, dy } = toPlayer(run, e);
      e.face = dx < 0 ? -1 : 1;
      e.ax = Math.atan2(dy, dx);
      e.telegraph = 0.65;
      e.attackPose = 1.48;
    }
    if (attack === 'pour') {
      // The centre of the gap is locked at the start of the wind-up.
      for (let k = 0; k <= e.bossPhase; k++) {
        const at = 0.65 + k * 0.58;
        if (t < at || t - dt >= at) continue;
        const count = e.bossPhase ? 22 : 17;
        for (let i = 1; i < count; i++) {
          const a = e.ax + ((i + k * 0.33) / count) * Math.PI * 2;
          shoot(run, e, a, 163 + k * 22, 'proj.e_caffe', e.damage * 0.42, 8);
        }
        run.sfx('boss_shoot', { volume: 0.6, pitch: 0.84 + k * 0.2 }, e.x);
        run.fx.burst(e.x, e.y - 36, 16, { colors: COFFEE, speed: 175, size: 5, life: 0.5 });
      }
      return t >= 1.52;
    }
    if (attack === 'dip') {
      if (first) {
        const p = run.player;
        const n = e.bossPhase ? 3 : 2;
        const x = p.x + 0.22 * p.vx, y = p.y + 0.22 * p.vy;
        // A single row across the chef's path. Step toward or away from the count to dodge.
        for (let i = -n; i <= n; i++) {
          const tx = x - Math.sin(e.ax) * i * 76;
          const ty = y + Math.cos(e.ax) * i * 76;
          danger(run, tx, ty, 49, 1 + Math.abs(i) * 0.14, e.damage * 0.68, e.def.id, () => {
            run.fx.burst(tx, ty, 16, { colors: COFFEE, speed: 185, up: 170, gravity: 420, size: 6, life: 0.67 });
            if (i === 0) run.sfx('boss_shoot', { pitch: 0.62 }, tx);
          });
        }
        run.fx.bubble(e, 'Tutti a mollo!', -e.r * 2.7, '#fff3bd', 1.0, true);
      }
      return t >= 1.5;
    }
    if (t >= 0.65 && t - dt < 0.65) {
      summon(run, e, 'inzuppato', e.bossPhase ? 9 : 6);
      run.fx.bubble(e, 'In piscina!', -e.r * 2.7, '#ffefbf', 1.1, true);
      run.sfx('enemy_split', { volume: 0.7 }, e.x);
    }
    return t >= 1.16;
  });
};
