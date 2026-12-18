/** Drawings for the recipe book and the little ingredient films. All follow a
 * 260 × 180 stage. A gesture runs once, from t=0 to t=1, and ends on the dish.
 * Geometry and seeded crumbs belong to the illustration, never to the game RNG. */
import { INK, rng, type Ctx, type Fill, type Pt } from '../painter';

export type { Ctx, Pt, Fill };
export type Drawing = (c: Ctx, t: number) => void;
export type Sequence = Readonly<Record<string, Drawing>>;
export const W = 260;
export const H = 180;
export const tau = 2 * Math.PI;
export const { sin, cos, abs, sqrt } = Math;

export function ramp(t: number, a: number, b: number) {
  return Math.min(1, Math.max(0, (t - a) / (b - a)));
}
export function ease(t: number, a = 0, b = 1) {
  const x = ramp(t, a, b);
  return x * x * (3 - 2 * x);
}
export function arc(t: number, start: number, end: number) {
  const s = ramp(t, start, end);
  return 4 * s * (1 - s);
}

export function group(c: Ctx, x: number, y: number, angle: number, draw: () => void, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  if (angle) c.rotate(angle);
  if (sx !== 1 || sy !== 1) c.scale(sx, sy);
  draw();
  c.restore();
}

export function fade(c: Ctx, opacity: number, draw: () => void) {
  if (opacity <= 0) return;
  c.save();
  c.globalAlpha *= Math.min(opacity, 1);
  draw();
  c.restore();
}

export function glaze(c: Ctx, start: number, end: number, colors: readonly string[], vertical = false) {
  const f = vertical ? c.createLinearGradient(0, start, 0, end) : c.createLinearGradient(start, 0, end, 0);
  colors.forEach((value, i) => f.addColorStop(i / (colors.length - 1), value));
  return f;
}

function finish(c: Ctx, fill: Fill | null, ink: number, stroke: Fill, p?: Path2D) {
  if (fill) {
    c.fillStyle = fill;
    if (p) c.fill(p);
    else c.fill();
  }
  if (ink > 0) {
    c.strokeStyle = stroke;
    c.lineWidth = ink;
    if (p) c.stroke(p);
    else c.stroke();
  }
}

export function oval(c: Ctx, x: number, y: number, rx: number, ry: number, col: Fill | null, ink = 0, stroke: Fill = INK, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, tau);
  finish(c, col, ink, stroke);
}
export function rect(c: Ctx, x: number, y: number, w: number, h: number, r: number, col: Fill, ink = 2.5, stroke = INK) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  finish(c, col, ink, stroke);
}

// Only constant artwork goes through this helper. Use native curves for the
// moving geometry. Reuse the compiled paths across frames and book pages.
const details = new Map<string, Path2D>();
export function path(c: Ctx, d: string, fill: Fill | null, ink = 2.5, stroke: Fill = INK) {
  let p = details.get(d);
  if (!p) {
    p = new Path2D(d);
    details.set(d, p);
  }
  finish(c, fill, ink, stroke, p);
}

export function stroke(c: Ctx, pts: Pt[], size: number, colour: Fill, edge = 0, edgeColour: Fill = INK) {
  c.beginPath();
  c.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
  if (edge) finish(c, null, size + 2 * edge, edgeColour);
  finish(c, null, size, colour);
}
export function pin(c: Ctx, x: number, y: number, r: number, fill: Fill, ink = 1.6) {
  oval(c, x, y, r, r, fill, ink);
  oval(c, x - r * 0.28, y - r * 0.38, r * 0.36, r * 0.23, '#fffedecc', 0, INK, -0.55);
}

export function shadow(c: Ctx, x = 133, y = 156, rx = 90, ry = 12) {
  oval(c, x + 3, y + 1, rx, ry, '#763b2126');
  oval(c, x, y, rx * 0.74, ry * 0.68, '#54292138');
}

/** Fixed distribution on an elliptical surface. Longitude, altitude and
 * the variation seed stay put as the contents of the dish change. */
export function scatter(
  n: number,
  ax: number,
  ay: number,
  rx: number,
  ry: number,
  draw: (x: number, y: number, i: number, a: number) => void,
  seed = 421,
) {
  const rand = rng(seed);
  const twist = rand() * tau;
  for (let i = 0; i < n; i++) {
    const theta = twist + i * 2.39996323;
    const r = sqrt((i + 0.6) / n);
    draw(ax + rx * cos(theta) * r, ay + ry * sin(theta) * r, i, rand() - 0.5);
  }
}

/** A shower has a short stagger and accelerates, then settles on the surface.
 * Individual particles can be oriented in flight or rolled after contact. */
export function rain(
  t: number,
  amount: number,
  from: Pt,
  to: Pt,
  rx: number,
  ry: number,
  draw: (x: number, y: number, i: number, variation: number, flight: number) => void,
  spread = 16,
  seed = 721,
) {
  scatter(
    amount,
    ...to,
    rx,
    ry,
    (x, y, i, a) => {
      const start = 0.01 + (0.69 * i) / amount;
      if (t < start) return;
      const s = ramp(t, start, start + 0.24);
      const sx = from[0] + spread * a;
      draw(sx + (x - sx) * s, from[1] + (y - from[1]) * s * s, i, a, s);
    },
    seed,
  );
}

export function spark(c: Ctx, x: number, y: number, t: number, size = 10) {
  const k = 0.48 + 0.52 * sin(Math.PI * t);
  group(
    c,
    x,
    y,
    0.11 * cos(t * tau),
    () => {
      path(c, 'M0 -11 Q1 -1 8 0 Q1 1 0 11 Q-1 1 -8 0 Q-1 -1 0 -11Z', '#fffbe2', 1.8, '#d58c20');
    },
    k * size * 0.1,
  );
}

export function steam(c: Ctx, t: number, x = 92, y = 77, scale = 1) {
  group(
    c,
    x,
    y,
    0,
    () => {
      for (let i = 0; i < 3; i++) {
        const a = (t * 1.55 + i / 3) % 1;
        const n = 4 * cos(a * tau + i);
        fade(c, sin(a * Math.PI) * 0.82, () => {
          group(
            c,
            12 + (i - 1) * 32 + n,
            -5 - 35 * a,
            n * 0.055,
            () => {
              path(c, 'M-2 5 C9 -7 -12 -12 1 -25', null, 7, '#b586603b');
              path(c, 'M-2 5 C9 -7 -12 -12 1 -25', null, 4.6, '#fffdf1');
            },
            0.6 + a * 0.48,
          );
        });
      }
    },
    scale,
  );
}
