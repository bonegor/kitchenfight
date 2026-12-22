/** Ink, enamel and hard colour breaks shared by the market, the little
 * cooking films and the new table settings. All dimensions in world units. */
import { type Ctx, type Fill, INK, light, shade, glint } from '../painter';

export function pose(c: Ctx, x: number, y: number, angle: number, draw: () => void, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  if (angle) c.rotate(angle);
  if (sx !== 1 || sy !== 1) c.scale(sx, sy);
  draw();
  c.restore();
}

export function paint(c: Ctx, d: Path2D | string, fill: Fill | null, ink = 1.4, edge = INK) {
  const shape = typeof d === 'string' ? new Path2D(d) : d;
  if (fill) {
    c.fillStyle = fill;
    c.fill(shape);
  }
  if (ink) {
    c.strokeStyle = edge;
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = ink;
    c.stroke(shape);
  }
  return shape;
}

export function mask(c: Ctx, d: Path2D | string, draw: () => void) {
  c.save();
  c.clip(typeof d === 'string' ? new Path2D(d) : d);
  draw();
  c.restore();
}

export function etch(c: Ctx, d: string, w: number, color = INK) {
  paint(c, d, null, w, color);
}

export function oval(c: Ctx, x: number, y: number, rx: number, ry: number, fill: Fill, ink = 0, rot = 0, edge = INK) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, rot, 0, 2 * Math.PI);
  return paint(c, p, fill, ink, edge);
}

export function tile(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: Fill, ink = 1.4, edge = INK) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return paint(c, p, fill, ink, edge);
}

export function band(c: Ctx, a: string, b: string, y: number, h: number, tilt = 0.25) {
  const g = c.createLinearGradient(-h * tilt, y, h * tilt, y + h);
  g.addColorStop(0, light(a, 0.34));
  g.addColorStop(0.24, a);
  g.addColorStop(0.68, a);
  g.addColorStop(0.69, b);
  g.addColorStop(1, shade(b, 0.18));
  return g;
}

/** One bead of reflected window light in a round form. */
export function bead(c: Ctx, x: number, y: number, r: number, tint: string, ink = 1.2) {
  const g = c.createRadialGradient(x - 0.29 * r, y - 0.4 * r, 0, x, y, r);
  g.addColorStop(0, light(tint, 0.46));
  g.addColorStop(0.58, tint);
  g.addColorStop(0.79, shade(tint, 0.12));
  g.addColorStop(0.8, shade(tint, 0.29));
  g.addColorStop(1, shade(tint, 0.17));
  oval(c, x, y, r, r, g, ink);
  glint(c, x - 0.4 * r, y - 0.47 * r, r * 0.31, r * 0.14);
}

export function leaf(c: Ctx, x: number, y: number, a: number, s = 1, color = '#5caf39', edge = 1.5) {
  pose(
    c,
    x,
    y,
    a,
    () => {
      paint(c, 'M0 0Q-10 -10 1 -18Q13 -6 0 0Z', band(c, color, shade(color, 0.32), -18, 19, 0.45), edge);
      etch(c, 'M0 0Q2 -9 1 -15 M1 -6L-2 -9M1 -9L4 -11', 1, light(color, 0.5));
      glint(c, -1.7, -11.8, 1.7, 0.69, -1);
    },
    s,
  );
}

export function star(c: Ctx, x: number, y: number, r: number, fill: Fill = '#fff8c4', ink = 0, rays = 4) {
  const p = new Path2D();
  for (let i = 0; i < rays * 2; i++) {
    const a = (i * Math.PI) / rays;
    const k = i % 2 ? r * (rays === 4 ? 0.33 : 0.54) : r;
    p.lineTo(x + Math.sin(a) * k, y - Math.cos(a) * k);
  }
  p.closePath();
  paint(c, p, fill, ink);
}
