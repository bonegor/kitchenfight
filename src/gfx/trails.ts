import type { Projectile } from '../game/entities';
import type { Ctx } from './painter';
import { drawSprite, getSprite } from './sprites';

/** Keep the projected orbit elliptical as the blade goes around the chef.
 * Rotating an already flattened arc would miss the fork on the side of
 * the ellipse. The pivot of each drawing is the centre of its orbit. */
export function drawArc(
  c: Ctx,
  id: 'fx.forkArc' | 'fx.nonnaSpin',
  frame: number,
  x: number,
  y: number,
  radius: number,
  depth: number,
  angle: number,
  direction: number,
  alpha: number,
) {
  const sprite = getSprite(id);
  const sx = radius * 0.01;
  const sy = sx * depth;
  const cos = Math.cos(angle),
    sin = Math.sin(angle);
  c.save();
  c.globalAlpha = alpha;
  c.transform(sx * cos, sy * sin, -sx * sin * direction, sy * cos * direction, x, y);
  c.drawImage(sprite.frames[frame], -sprite.ax, -sprite.ay, sprite.w, sprite.h);
  c.restore();
}

/** One cached brush stroke, independent of frame rate. A trail follows
 * velocity, never the rotating face of a wheel or the handle of a moka. */
export function drawTrail(c: Ctx, p: Projectile, x: number, y: number, chef: { x: number; y: number }, alpha: number) {
  const evo = !!p.weapon?.def.evolution;
  let stroke: string;
  let angle = p.rot;
  let width = 1;
  let stretch = 1;
  // Grow out of the hand. The tail never starts behind the chef.
  const born = Math.min(1, p.t * 13);
  switch (p.kind) {
    case 'orbit':
      drawArc(c, 'fx.forkArc', evo ? 1 : 0, chef.x, chef.y - 10, p.radius, 0.82, p.angle, 1, alpha * born * (evo ? 0.86 : 0.68));
      return;
    case 'lob': {
      // Vertical component of the lob is sinusoidal. Follow its tangent
      // and shorten the steam as the pot hangs at the top of the arc.
      const dx = p.tx - p.ox;
      const dy = p.ty - p.oy;
      const dz = Math.PI * Math.cos(Math.PI * (1 - p.life / p.max)) * (60 + Math.hypot(dx, dy) * 0.25);
      angle = Math.atan2(dy - dz, dx);
      stretch = Math.min(1, Math.hypot(dx, dy - dz) / (p.max * 420));
      stroke = p.sprite === 'proj.peperoncino' ? 'fx.wake.kiln' : 'fx.wake.espresso';
      if (p.sprite === 'proj.peperoncino') {
        stretch *= 0.75;
        width = 0.61;
      }
      break;
    }
    case 'rain':
      stroke = p.sprite === 'proj.pizza_celeste' ? 'fx.wake.celeste' : 'fx.wake.kiln';
      angle = Math.PI / 2;
      stretch = evo ? 1 : 0.85;
      break;
    case 'straight':
      stroke = p.sprite === 'proj.olive' || p.sprite === 'proj.olive_oro' ? 'fx.wake.oil' : 'fx.wake.steel';
      break;
    case 'homing':
      angle = Math.atan2(p.vy, p.vx);
      stroke = p.sprite === 'proj.basilico' ? 'fx.wake.leaf' : 'fx.wake.spin';
      width = 0.78;
      break;
    case 'boomerang': {
      const returning = p.t >= 0.5;
      angle = returning ? Math.atan2(chef.y - 14 - y, chef.x - x) : Math.atan2(p.vy, p.vx);
      stretch = Math.min(1, Math.abs(0.5 - p.t) * 2.6);
      stroke = 'fx.wake.flour';
      break;
    }
    case 'bounce':
      stroke = evo ? 'fx.wake.spin' : 'fx.wake.steel';
      angle = Math.atan2(p.vy, p.vx);
      width = evo ? 1 : 1.55;
      break;
    case 'arc':
    case 'roller':
      stroke = 'fx.wake.flour';
      angle = Math.atan2(p.vy, p.vx);
      if (p.kind === 'arc') stretch = Math.min(1, Math.hypot(p.vx, p.vy) / 430);
      else width = 1.36;
      break;
    default:
      return;
  }
  if (stretch * born < 0.16) return;
  c.globalAlpha = alpha * born * (evo ? 0.83 : 0.55);
  const size = Math.min(1.45, p.scale) * (evo ? 1 : 0.8);
  drawSprite(c, stroke, 0, x, y, size * stretch * born, size * width, angle);
  c.globalAlpha = 1;
}

/** Two flexible strands threaded through the exact impact points. The
 * recoil is larger on long spans. A second strand curls the other way. */
export function drawLash(c: Ctx, p: Projectile) {
  const { pts, color, seed } = p.data as { pts: { x: number; y: number }[]; color: string; seed: number };
  const k = p.life / p.max;
  c.save();
  c.lineCap = c.lineJoin = 'round';
  for (let strand = 0; strand < 2; strand++) {
    c.beginPath();
    c.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i];
      const dx = b.x - a.x,
        dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const tension = Math.min(24, len * 0.29) * (0.8 + 0.24 * k);
      const sway = seed + i * 1.83 + p.t * 21;
      const bend = (strand ? -0.91 : 1) * tension * (0.86 + Math.cos(sway) * 0.3);
      const tail = Math.sin(sway) * tension * 0.75;
      const u = (bend + tail) / len;
      const v = (-bend + tail) / len;
      c.bezierCurveTo(a.x + dx * 0.32 - dy * u, a.y + dy * 0.32 + dx * u, b.x - dx * 0.29 - dy * v, b.y - dy * 0.29 + dx * v, b.x, b.y);
    }
    const width = (strand ? 3.2 : 1.55) * k + 1.1;
    c.globalAlpha = Math.min(1, k * 2.7) * (strand ? 1 : 0.86);
    c.strokeStyle = '#6b3718';
    c.lineWidth = width + 1.85;
    c.stroke();
    c.strokeStyle = strand ? color : '#eaaa30';
    c.lineWidth = width;
    c.stroke();
    if (strand) {
      c.strokeStyle = '#fff5b9';
      c.lineWidth = width * 0.43;
      c.stroke();
    }
  }
  c.restore();
}
