import type { Enemy } from '../entities';

/** The renderer and the attack share one plan. It lives on the attacker,
 * so killing or recycling one boss can't leave another boss's marks behind. */
export type BossSignal =
  | { kind: 'dash'; wind: number; speed: number; remaining: number; steering: boolean }
  | {
      kind: 'fan';
      wind: number;
      ox: number;
      oy: number;
      spread: number;
      count: number;
      volleys: number;
      gap: number;
      fired: number;
      end: number;
    }
  | { kind: 'sweep'; wind: number; ox: number; oy: number; spread: number; duration: number; side: number; twin: boolean; fired: number }
  | { kind: 'salvo'; wind: number; gap: number; fired: number; rows: ShotLine[][] }
  | { kind: 'lash'; wind: number; lanes: StrikeLane[]; stamp?: string };

interface ShotLine {
  x: number;
  y: number;
  angle: number;
  speed: number;
}

/** Two waves share one announced aim. The empty slot moves to the
 * opposite side for the second row, while each individual shot flies
 * straight. Markers and projectiles read the same world coordinates. */
export function beginSalvo(e: Enemy, curtain: boolean, fast: boolean) {
  const angle = e.ax;
  const u = Math.cos(angle), v = Math.sin(angle);
  const x = e.x, y = e.y - .5*e.r;
  const rows: ShotLine[][] = [];
  for (const sign of [1,-1]) {
    const row: ShotLine[] = [];
    const speed = (fast ? 155 : 132) + (sign < 0 ? 9 : 0);
    if (curtain) {
      const n = fast ? 6 : 5;
      for (let i=-n; i<=n; i++) {
        if (i === sign) continue;
        const offset = i * (fast ? 38 : 43);
        row.push({ x: x - v*offset, y: y + u*offset, angle, speed });
      }
    } else {
      const n = fast ? 15 : 12;
      for (let i=1; i<n; i++) {
        const a = angle + (i + sign) * Math.PI * 2 / n;
        row.push({ x: x + .6*e.r*Math.cos(a), y: y + .6*e.r*Math.sin(a), angle: a, speed });
      }
    }
    rows.push(row);
  }
  const wind = .8, gap = curtain ? .97 : .8;
  e.signal = { kind: 'salvo', wind, gap, fired: 0, rows };
  e.telegraph = wind - e.bossT;
  e.attackPose = wind + gap + .25;
}

export interface StrikeLane {
  x: number;
  y: number;
  angle: number;
  length: number;
  radius: number;
}

/** Direction is set by the pattern in ax,ay. Stop the old walking velocity
 * so the sight line doesn't slide sideways while winding up. */
export function beginDash(e: Enemy, wind: number, speed: number, duration: number, steering = false) {
  e.vx = e.vy = 0;
  e.telegraph = wind;
  e.attackPose = wind + duration + 0.15;
  if (!e.ax && !e.ay) e.ax = e.face;
  e.face = e.ax >= 0 ? 1 : -1;
  e.signal = { kind: 'dash', wind, speed, remaining: speed * duration, steering };
}

/** Consume the very same distance that is drawn on the floor. */
export function dashStep(e: Enemy, dt: number): boolean {
  const d = e.signal;
  if (d?.kind !== 'dash') return true;
  const norm = Math.hypot(e.ax, e.ay) || 1;
  const step = Math.min(d.remaining, d.speed * dt);
  // Preserve the rolling can's momentum as it steers. If it passes
  // over the chef, the direction can't shrink to zero and snap back.
  e.ax /= norm;
  e.ay /= norm;
  e.x += e.ax * step;
  e.y += e.ay * step;
  e.vx = e.ax * d.speed;
  e.vy = e.ay * d.speed;
  d.remaining -= step;
  return d.remaining < 1e-6;
}

/** A fan commits to one spout, cadence and number of volleys even
 * when the enrage threshold is crossed halfway through an attack. */
export function beginFan(e: Enemy, ox: number, oy: number) {
  const count = e.bossPhase ? 9 : 7,
    volleys = e.bossPhase ? 4 : 3;
  const wind = 0.55,
    gap = 0.35,
    end = wind + 0.1 + gap * volleys;
  e.telegraph = wind - e.bossT;
  e.attackPose = end - e.bossT;
  e.vx = e.vy = 0;
  e.signal = { kind: 'fan', wind, gap, ox: ox - e.x, oy: oy - e.y, spread: 1, count, volleys, fired: 0, end };
}

/** Alternate volleys send one more shot through the previous gaps. */
export function fanOffset(index: number, count: number, spread: number, volley: number) {
  return (index - (count - 1 + (volley & 1)) / 2) * (spread / (count - 1));
}

export function sweepAngle(side: number, time: number, duration: number, spread: number) {
  const k = Math.max(0, Math.min(1, time / duration));
  return side * Math.cos(k * Math.PI) * spread * 0.5;
}

/** Closest point on the centre line of a rounded lane. */
export function nearestOnLane(lane: StrikeLane, x: number, y: number) {
  const u = Math.cos(lane.angle),
    v = Math.sin(lane.angle);
  const t = Math.max(0, Math.min(lane.length, (x - lane.x) * u + (y - lane.y) * v));
  return { x: lane.x + u * t, y: lane.y + v * t };
}
