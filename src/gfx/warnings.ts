/** Boss attack previews. Keep the outline legible without colour or a
 * flashing floor. Stripes identify a strike, chevrons a moving body, and
 * small arrows mark the shots of the next volley. */
import type { Enemy } from '../game/entities';
import { fanOffset, sweepAngle, type BossSignal } from '../game/bosses/signals';
import { clamp, TAU } from '../core/math';
import { drawSprite } from './sprites';

type Cover = (x: number, y: number, radius: number) => void;
type Ctx = CanvasRenderingContext2D;

function edge(c: Ctx, paused: boolean, dashed = false) {
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = paused ? '#21425a' : '#731b24';
  c.lineWidth = 4;
  c.stroke();
  if (dashed) c.setLineDash([8, 6]);
  c.strokeStyle = paused ? '#bdeeff' : '#fff1c4';
  c.lineWidth = 1.65;
  c.stroke();
  if (dashed) c.setLineDash([]);
}

function arrow(c: Ctx, x: number, y: number, angle: number, scale: number, paused: boolean, bright: boolean) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  c.beginPath();
  c.moveTo(7, 0);
  c.lineTo(-5, 6);
  c.lineTo(-2, 0);
  c.lineTo(-5, -6);
  c.closePath();
  edge(c, paused);
  c.fillStyle = paused ? '#55cdf5' : bright ? '#ffe678' : '#fc4c31';
  c.fill();
  c.restore();
}

/** One continuous footprint, with exactly the same round ends as contact
 * damage. The untravelled portion shortens behind the charging boss. */
function lane(
  c: Ctx,
  x: number,
  y: number,
  angle: number,
  distance: number,
  radius: number,
  k: number,
  lash: boolean,
  steering: boolean,
  paused: boolean,
  protect: Cover,
) {
  const u = Math.cos(angle),
    v = Math.sin(angle);
  const count = Math.max(1, Math.ceil(distance / (radius * 1.4)));
  for (let i = 0; i <= count; i++) {
    const d = (distance * i) / count;
    protect(x + u * d, y + v * d, radius + 3);
  }
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const half = Math.PI / 2;
  c.beginPath();
  c.arc(0, 0, radius, half, -half);
  c.arc(distance, 0, radius, -half, half);
  c.closePath();
  c.fillStyle = paused ? 'rgba(25,107,169,.25)' : 'rgba(143,14,30,.24)';
  c.fill();
  edge(c, paused, steering || lash);
  c.clip();

  const end = distance + radius;
  const front = k * (distance + 2 * radius) - radius;
  c.fillStyle = paused ? 'rgba(74,203,255,.32)' : 'rgba(252,49,20,.36)';
  c.fillRect(-radius, -radius, front + radius, 2 * radius);
  // A small bright leading edge advances during the wind-up.
  if (k < 1) {
    c.fillStyle = paused ? '#dffbff' : '#ffffc9';
    c.fillRect(front - 1.5, -radius, 3, 2 * radius);
  }
  if (lash) {
    c.beginPath();
    for (let d = -2 * radius; d < end + radius; d += 24) {
      c.moveTo(d - radius, radius);
      c.lineTo(d + radius, -radius);
    }
    c.strokeStyle = paused ? 'rgba(198,244,255,.31)' : 'rgba(255,215,123,.31)';
    c.lineWidth = 7;
    c.stroke();
    // Two strands of spaghetti run along the centre of each lane.
    for (const sign of [-1, 1]) {
      c.beginPath();
      for (let d = 0; d <= distance; d += 4) {
        const yy = Math.sin(d * 0.097) * 4.1 * sign;
        if (!d) c.moveTo(d, yy);
        else c.lineTo(d, yy);
      }
      c.lineWidth = 3.8;
      c.strokeStyle = paused ? '#22657e' : '#962530';
      c.stroke();
      c.lineWidth = 1.9;
      c.strokeStyle = paused ? '#d8f6ff' : '#ffd76d';
      c.stroke();
    }
    c.beginPath();
    c.arc(distance, 0, radius * 0.57, 0, TAU);
    c.fillStyle = paused ? '#2b729c' : '#99172e';
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = paused ? '#cfefff' : '#fff4bd';
    c.stroke();
    // Impact, not a lane to run down.
    c.fillStyle = '#fff8d8';
    c.fillRect(distance - 1.7, -6, 3.4, 7.5);
    c.fillRect(distance - 1.7, 3.4, 3.4, 3.4);
  } else {
    // Anchor the chevrons at the destination. They don't swim with the boss.
    for (let d = distance - 14; d > 0; d -= 42) {
      c.beginPath();
      c.moveTo(d - 12, -radius * 0.55);
      c.lineTo(d + 4, 0);
      c.lineTo(d - 12, radius * 0.55);
      c.lineWidth = 8;
      c.strokeStyle = paused ? '#164369' : '#781724';
      c.stroke();
      c.lineWidth = 4.4;
      c.strokeStyle = paused ? '#acf2ff' : d <= front ? '#fff1bb' : '#ffae56';
      c.stroke();
    }
  }
  c.restore();
}

type Spray = Extract<BossSignal, { kind: 'fan' | 'sweep' }>;

/** The spout is the origin. Fade the far edge, since projectiles travel
 * beyond the range of this preview. A sweep shows the moving jet itself.
 * For a volley, indicate the actual gaps between successive projectiles. */
function spray(c: Ctx, e: Enemy, signal: Spray, paused: boolean, protect: Cover) {
  const x = e.x + signal.ox,
    y = e.y + signal.oy;
  const fan = signal.kind === 'fan';
  const elapsed = e.bossT - signal.wind;
  const volley = fan ? signal.fired : 0;
  if (fan && volley >= signal.volleys) return;
  const half = signal.spread * 0.5 * (fan ? 1 + (volley & 1) / (signal.count - 1) : 1);
  const lip = half + 0.04;
  const k = clamp(volley && fan ? 1 + (elapsed - volley * signal.gap) / signal.gap : e.bossT / signal.wind, 0, 1);
  const reach = fan ? 266 : 322;
  const marker = fan ? 165 + 47 * k : 270;
  c.save();
  c.translate(x, y);
  c.rotate(e.ax);
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, reach, -lip, lip);
  c.closePath();
  const g = c.createRadialGradient(0, 0, 0, 0, 0, reach);
  const rgb = paused ? '63,186,239' : '218,34,32';
  g.addColorStop(0, 'rgba(' + rgb + ',.06)');
  g.addColorStop(0.52, 'rgba(' + rgb + ',.23)');
  g.addColorStop(0.82, 'rgba(' + rgb + ',.17)');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  c.fillStyle = g;
  c.fill();
  const u = Math.cos(lip),
    v = Math.sin(lip);
  c.beginPath();
  c.moveTo(reach * u, -reach * v);
  c.lineTo(0, 0);
  c.lineTo(reach * u, reach * v);
  edge(c, paused, true);

  const ripples = fan ? 1 : 2;
  for (let i = 0; i < ripples; i++) {
    c.beginPath();
    c.arc(0, 0, marker - i * 95, -lip, lip);
    c.setLineDash([6, 7]);
    c.lineWidth = 2.5;
    c.strokeStyle = paused ? '#2b7c98' : '#9d2630';
    c.stroke();
    c.setLineDash([]);
  }
  const n = fan ? signal.count + (volley & 1) : signal.twin ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const a = fan
      ? fanOffset(i, signal.count, signal.spread, volley)
      : sweepAngle(i ? -signal.side : signal.side, elapsed, signal.duration, signal.spread);
    const dx = Math.cos(a),
      dy = Math.sin(a);
    const hot = k >= 0.67;
    c.beginPath();
    const start = fan ? marker - 68 : 18;
    c.moveTo(start * dx, start * dy);
    c.lineTo(marker * dx, marker * dy);
    c.strokeStyle = paused ? '#185777' : '#922530';
    c.lineWidth = fan ? 2.75 : 6.5;
    c.stroke();
    c.strokeStyle = paused ? '#bcefff' : hot ? '#ffe19c' : '#ff8659';
    c.lineWidth = fan ? 1.4 : 3.2;
    c.stroke();
    arrow(c, marker * dx, marker * dy, a, fan ? 1 : 1.36, paused, hot);
    if (!fan) arrow(c, marker * dx * 0.56, marker * dy * 0.56, a, 1.1, paused, hot);
    for (const d of [marker * 0.67, marker]) protect(x + d * Math.cos(a + e.ax), y + d * Math.sin(a + e.ax), 15);
  }
  c.restore();
}

/** Four tips close on the edge of a slam, distinct from a puddle or a
 * small lobbed shot. The centre of the circle is where the boss lands. */
export function paintSlam(c: Ctx, e: Enemy, k: number) {
  const d = e.slamR * (1.1 + (1 - k) * 0.28);
  const paused = e.freeze > 0;
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) * Math.PI) / 2;
    arrow(c, e.ax + d * Math.cos(a), e.ay + d * 0.8 * Math.sin(a), a + Math.PI, 1.36, paused, k > 0.65);
  }
  c.save();
  c.translate(e.ax, e.ay);
  c.scale(1, 0.8);
  c.beginPath();
  c.arc(0, 0, e.slamR * 0.23, 0, TAU);
  edge(c, paused);
  c.fillStyle = paused ? '#275b83' : '#9d1227';
  c.fill();
  c.fillStyle = '#fff4cf';
  c.scale(e.slamR / 90, e.slamR / 90);
  c.fillRect(-2.6, -12, 5.2, 14);
  c.fillRect(-2.6, 6, 5.2, 5);
  c.restore();
}

export function paintBossSignal(c: Ctx, e: Enemy, playerRadius: number, protect: Cover) {
  const signal = e.signal;
  if (!signal || !e.alive) return;
  const k = clamp(1 - e.telegraph / signal.wind, 0, 1);
  const paused = e.freeze > 0;
  switch (signal.kind) {
    case 'salvo': {
      const row = signal.rows[signal.fired];
      if (!row) return;
      const progress = clamp(signal.fired ? (e.bossT - signal.wind) / signal.gap : k, 0, 1);
      const reach = 95 + progress * 66;
      c.save();
      for (const { x, y, angle } of row) {
        const u = Math.cos(angle), v = Math.sin(angle);
        const tx = x + u * reach, ty = y + v * reach;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(tx, ty);
        edge(c, paused, true);
        arrow(c, tx, ty, angle, 1.14, paused, progress > .65);
        protect(x, y, 13);
        protect(tx, ty, 15);
      }
      c.restore();
      return;
    }
    case 'lash':
      for (const l of signal.lanes) {
        lane(c, l.x, l.y, l.angle, l.length, l.radius, k, true, false, paused, protect);
        if (signal.stamp && !paused) drawSprite(c, signal.stamp, 0, l.x, l.y, 1.32, 1.32, l.angle);
      }
      return;
    case 'dash': {
      // The can steers. Promise only its immediate heading, not a fixed destination.
      const distance = signal.steering ? Math.min(signal.remaining, 166) : signal.remaining;
      lane(c, e.x, e.y, Math.atan2(e.ay, e.ax), distance, e.contactRange(playerRadius), k, false, signal.steering, paused, protect);
      return;
    }
    default:
      spray(c, e, signal, paused, protect);
  }
}
