/** Common tableware, produce and materials on the counters and dining carts. */
import {
  type Ctx,
  type Fill,
  type Pt,
  shape,
  flat,
  line,
  ellipsePath,
  roundRectPath,
  polyPath,
  smoothPath,
  starPath,
  glint,
  volume,
} from '../painter';

export function oval(c: Ctx, x: number, y: number, rx: number, ry: number, f: Fill, ink = 1.5, a = 0) {
  flat(c, (p) => ellipsePath(p, x, y, rx, ry, a), f, ink);
}
export function box(c: Ctx, x: number, y: number, w: number, h: number, r: number, f: Fill, ink = 1.5) {
  flat(c, (p) => roundRectPath(p, x, y, w, h, r), f, ink);
}
export function poly(c: Ctx, pts: Pt[], f: Fill, ink = 1.5) {
  flat(c, (p) => polyPath(p, pts), f, ink);
}
export function curve(c: Ctx, pts: Pt[], f: Fill, ink = 1.5) {
  shape(c, (p) => smoothPath(p, pts), {
    fill: f,
    ink,
    shadow: typeof f === 'string' ? 'rgba(75,26,36,0.22)' : 'none',
    shadowOffset: [-1.6, -2.8],
  });
}
export function transform(c: Ctx, x: number, y: number, a: number, k: number, fn: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(k, k);
  fn();
  c.restore();
}
/** The narrow pair of bright stops makes a polished rim even on a small object. */
export function band(c: Ctx, x: number, w: number, colors: string[]) {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  [0, 0.21, 0.29, 0.66, 0.92, 1].forEach((t, i) => g.addColorStop(t, colors[i]));
  return g;
}
export function brass(c: Ctx, x: number, w: number) {
  return band(c, x, w, ['#ac5223', '#ffd16b', '#fff7a4', '#ed9c39', '#9b4825', '#ef9340']);
}
export function steel(c: Ctx, x: number, w: number) {
  return band(c, x, w, ['#6d696e', '#c3d6d3', '#fffbdf', '#d3c7b9', '#726d7a', '#bcb7ad']);
}

export function leaf(c: Ctx, x: number, y: number, a: number, k = 1) {
  transform(c, x, y, a, k, () => {
    curve(
      c,
      [
        [0, 0],
        [-5, -6],
        [-4, -13],
        [0, -18],
        [5, -12],
        [5, -6],
      ],
      '#5ba334',
      1.25,
    );
    line(
      c,
      [
        [0, 0],
        [-0.4, -7],
        [0, -14],
      ],
      1.3,
      '#d9ed79',
      true,
    );
  });
}
export function herbs(c: Ctx, x: number, y: number, k = 1) {
  [-1.5, -0.4, 0.75, -0.97, 0.2, 1.51].forEach((a, i) => leaf(c, x, y + (i >= 3 ? 3 : 0), a, k * (i < 3 ? 1.2 : 0.88)));
}
export function tomato(c: Ctx, x: number, y: number, k = 1) {
  transform(c, x, y, 0, k, () => {
    oval(c, 0, 0, 10, 9, volume(c, 0, 0, 10, '#ee3422', 0.4));
    flat(c, (p) => starPath(p, 0, -6, 5.6, 2.1, 5), '#779d2f', 0.75);
    glint(c, -5, -3, 2.2, 1.4);
  });
}
/** A wheel of cheese, missing one wedge. */
export function formaggio(c: Ctx, x: number, y: number, k = 1) {
  transform(c, x, y, 0, k, () => {
    curve(
      c,
      [
        [-21, -8],
        [0, -15],
        [21, -8],
        [21, 4],
        [12, 9],
        [-8, 10],
        [-21, 6],
      ],
      '#d9942d',
      1.8,
    );
    line(
      c,
      [
        [-21, 0],
        [-11, 4],
        [9, 4],
        [20, 0],
      ],
      1.7,
      '#874830',
      true,
    );
    oval(c, 0, -9, 21, 7, '#ffde87', 1.6);
    poly(
      c,
      [
        [2, -9],
        [14, -3],
        [20, -6],
        [2, -9],
      ],
      '#ad581e',
      1,
    );
    poly(
      c,
      [
        [2, -9],
        [14, -3],
        [14, 9],
        [2, 3],
      ],
      '#fff4b6',
      1,
    );
    for (let i = 0; i < 5; i++) oval(c, i * 3 - 16, 3 + (i % 2), 0.65, 1.2, '#ffdb76', 0);
  });
}
