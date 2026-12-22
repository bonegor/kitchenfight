/**
 * The visiting ingredients share a set of moves. Each has a different order,
 * shot, crew, rhythm and second act. Aim once before the signal, then use
 * exactly that geometry, even if an upgrade, freeze or enrage intervenes.
 */
import type { Run } from '../run';
import type { Enemy } from '../entities';
import { brain, leap, shoot, hazard, lobShot, summonCrew, toPlayer, type Pattern } from '../ai';
import { beginDash, beginSalvo, dashStep, fanOffset, nearestOnLane, sweepAngle } from './signals';
import { CONTENDER_BY_ID } from './cast';
import { TAU } from '../../core/math';

function windDash(run: Run, e: Enemy, sprint: boolean) {
  const { dx, dy, d } = toPlayer(run, e);
  e.ax = dx;
  e.ay = dy;
  const speed = sprint ? 482 : 388;
  beginDash(e, sprint ? 0.72 : 0.85, speed, Math.min(484, Math.max(168, d + 102)) / speed);
  run.sfx('enemy_dash', { volume: 0.55, pitch: sprint ? 0.84 : 0.66 }, e.x);
}

function windStripes(run: Run, e: Enemy, crossed: boolean, fast: boolean) {
  const { dx, dy, d } = toPlayer(run, e);
  const a = Math.atan2(dy, dx);
  const wind = fast ? 0.83 : 0.98;
  const x = e.x + dx * Math.min(350, d);
  const y = e.y + dy * Math.min(350, d);
  const lanes = (crossed ? [0, Math.PI / 2] : fast ? [0, -104, 104] : [0, 115]).map(offset => {
    const angle = crossed ? a + offset : a;
    const shift = crossed ? 0 : offset;
    return {
      x: x - Math.cos(angle) * 231 - Math.sin(angle) * shift,
      y: y - Math.sin(angle) * 231 + Math.cos(angle) * shift,
      length: 462,
      radius: 21,
      angle,
    };
  });
  e.signal = { kind: 'lash', wind, lanes, stamp: CONTENDER_BY_ID[e.def.id].shot };
  e.telegraph = wind;
  e.attackPose = wind + 0.32;
  run.sfx('enemy_dash', { volume: 0.48, pitch: 0.76 }, e.x);
}

function strike(run: Run, e: Enemy) {
  const color = e.def.juice!;
  if (e.signal?.kind !== 'lash') return;
  for (const lane of e.signal.lanes) {
    const { x, y, angle, length, radius } = lane;
    const p = run.player;
    const q = nearestOnLane(lane, p.x, p.y);
    if ((q.x - p.x) ** 2 + (q.y - p.y) ** 2 <= radius ** 2) run.hurtPlayer(e.damage * 0.62, q.x, q.y, 'lash:' + e.def.id);
    for (let i = 0; i <= 14; i++) {
      const px = x + (Math.cos(angle) * i * length) / 14;
      const py = y + (Math.sin(angle) * i * length) / 14;
      run.fx.ring(px, py, 6, 24, 0.24, color, 11, false);
      run.fx.burst(px, py, 3, { colors: [color, '#fff3bb'], speed: 90, size: 5, life: 0.38 });
      if (e.def.id === 'b_glassa' && i % 4 === 1) hazard(run, 'glaze', px, py, 24, 2.5, 0.23);
    }
  }
  run.sfx('boss_slam', { volume: 0.66, pitch: 1.15 }, e.x);
}

function arc(run: Run, e: Enemy, fast: boolean, shot: string) {
  const s = e.signal;
  if (!s || (s.kind !== 'fan' && s.kind !== 'sweep')) return true;
  const time = e.bossT - s.wind;
  if (time < 0) return false;
  function launch(offset: number) {
    const bullet = shoot(run, e, e.ax + offset, fast ? 183 : 159, shot, e.damage * 0.41, 7);
    bullet.spin = 4;
  }
  if (s.kind === 'fan') {
    while (s.fired < s.volleys && time >= s.fired * s.gap) {
      for (let i = 0; i < s.count + (s.fired & 1); i++) launch(fanOffset(i, s.count, s.spread, s.fired));
      run.sfx('boss_shoot', { volume: 0.42, pitch: 0.94 + s.fired * 0.11 }, e.x);
      s.fired++;
    }
    return e.bossT >= s.end;
  }
  const beat = 0.123;
  while (s.fired * beat <= Math.min(s.duration, time)) {
    const a = sweepAngle(s.side, s.fired * beat, s.duration, s.spread);
    launch(a);
    if (s.twin) launch(-a);
    if (s.fired % 3 === 0) run.sfx('boss_shoot', { volume: 0.31, pitch: 1 + 0.26 * a }, e.x);
    s.fired++;
  }
  return time >= s.duration;
}

export const contender: Pattern = (run, e, dt) => {
  const c = CONTENDER_BY_ID[e.def.id];
  const [signature, reply, finale] = c.figures;
  brain(run, e, dt, [signature, reply, 'crew', finale], 1, (a, t, first) => {
    const p = run.player;
    if (first) {
      e.vx = e.vy = 0;
      e.face = p.x >= e.x ? 1 : -1;
      e.ax = Math.atan2(p.y - e.y + e.r * 0.5, p.x - e.x);
      e.ay = 0;
      e.aux = e.bossPhase;
    }
    const fast = e.aux === 1;
    const crossed = (at: number) => t >= at && t - dt < at;
    if (a === 'crew') {
      if (first) {
        e.attackPose = 0.83;
        run.fx.ring(e.x, e.y, e.r, 143, 0.48, c.juice, 9);
        run.sfx('boss_roar', { volume: 0.4, pitch: 1.2 }, e.x);
      }
      if (crossed(0.35)) summonCrew(run, e);
      return t >= 0.81;
    }
    if (a === 'hop' || a === 'bounce') {
      const again = a === 'bounce' && fast;
      leap(e, p.x, p.y, 1.02, e.r * 1.47);
      if (again) e.onLand = () => leap(e, p.x, p.y, 0.9, e.r * 1.27);
      run.sfx('enemy_dash', { volume: 0.46, pitch: 1.24 }, e.x);
      return true;
    }
    if (a === 'rush' || a === 'double' || a === 'trail') {
      if (first) windDash(run, e, fast);
      if (e.telegraph > 0) return false;
      const done = dashStep(e, dt);
      run.fx.streak(e.x, e.y - 0.48 * e.r, -e.ax * 190, -e.ay * 190, c.juice, 0.21, 6);
      if (a === 'trail' && Math.floor((t - dt) * 7) !== Math.floor(t * 7)) hazard(run, 'glaze', e.x, e.y, 29, 3.2, 0.28);
      if (!done) return false;
      e.vx = e.vy = 0;
      if (a === 'double' && fast) {
        e.aux = 2;
        windDash(run, e, true);
        return false;
      }
      return true;
    }
    if (a === 'strips' || a === 'cross') {
      if (first) windStripes(run, e, a === 'cross', fast);
      if (e.telegraph > 0) return false;
      strike(run, e);
      return true;
    }
    if (a === 'sweep' || a === 'fan') {
      if (first) {
        const wind = 0.73;
        const origin = { wind, ox: 0, oy: -e.r * 0.5, fired: 0 };
        e.telegraph = wind - t;
        if (a === 'fan') {
          const volleys = fast ? 3 : 2;
          const gap = 0.38;
          const end = wind + gap * volleys;
          e.signal = { ...origin, kind: 'fan', gap, spread: 1.12, count: fast ? 7 : 5, volleys, end };
          e.attackPose = end;
        } else {
          e.signal = { ...origin, kind: 'sweep', spread: 1.66, side: e.face, duration: 1.53, twin: fast };
          e.attackPose = wind + 1.53;
        }
      }
      return arc(run, e, fast, c.shot);
    }
    if (a === 'curtain' || a === 'rings') {
      if (first) beginSalvo(e, a === 'curtain', fast);
      const plan = e.signal;
      if (plan?.kind !== 'salvo') return true;
      if (t >= plan.wind + plan.fired * plan.gap && plan.fired < plan.rows.length) {
        for (const path of plan.rows[plan.fired++]) {
          const s = shoot(run, e, path.angle, path.speed, c.shot, e.damage * 0.4, 7);
          s.x = path.x;
          s.y = path.y;
          s.spin = plan.fired === 1 ? 3 : -3;
        }
        run.sfx('boss_shoot', { volume: 0.47, pitch: plan.fired === 1 ? 0.91 : 1.13 }, e.x);
      }
      return plan.fired >= plan.rows.length;
    }
    if (first) {
      e.telegraph = 0.49;
      e.attackPose = 1.68;
      run.fx.ring(e.x, e.y - e.r * 0.5, e.r * 1.4, e.r * 0.35, 0.63, c.juice, 6);
    }
    // Lobbed attacks paint their individual landing circles as they leave the hand.
    if (a === 'pits' || a === 'rain') {
      const n = fast ? 5 : 4;
      for (let i = 0; i < n; i++) {
        if (!crossed(0.5 + i * (a === 'rain' ? 0.26 : 0.12))) continue;
        const angle = e.ax + (i * TAU) / (n - 1);
        const dist = a === 'rain' || i === 0 ? 0 : 112;
        const r = a === 'rain' ? 45 : 56;
        lobShot(run, e, p.x + Math.cos(angle) * dist, p.y + Math.sin(angle) * dist, 0.93, r, c.shot, e.damage * 0.46, (x, y) => {
          run.fx.burst(x, y, 14, { colors: [c.juice, '#fff3cd'], speed: 130, size: 6, life: 0.45 });
          if (c.ingredient === 'ricotta_fresca' || c.ingredient === 'limoncello')
            hazard(run, c.ingredient === 'ricotta_fresca' ? 'ricotta' : 'oil', x, y, r * 0.8, 2.4, 0.18);
        });
        run.sfx('enemy_shoot', { volume: 0.33, pitch: 1 + i * 0.06 }, e.x);
      }
      return t >= 1.78;
    }
    return true;
  });
};
