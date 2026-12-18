import { type Ctx, type Pt, shape, inkLine, line, ellipsePath } from '../painter';

/** Draw a stream from the actual moving lip. Before impact it thickens
 * at the leading end, then breaks into drops to leave the floor visible. */
export function trickle(c: Ctx, path: Pt[], color: string, width: number) {
  inkLine(c, path, width, color, true, 0.94);
  line(
    c,
    path.map(([x, y]) => [x - width * 0.23, y - 0.26] as Pt),
    width * 0.22,
    '#fffce0',
    true,
    0.73,
  );
  const [x, y] = path[path.length - 1];
  shape(c, (p) => ellipsePath(p, x, y, width * 0.81, width), {
    fill: color,
    ink: 0.92,
    shadow: 'none',
    gloss: [{ x: x - width * 0.28, y: y - width * 0.28, rx: width * 0.19, ry: width * 0.38, rot: 0.31, alpha: 0.9 }],
  });
}

/** Frame 2 hits the floor. The crown falls back on 3, with a few
 * individual drops still bouncing away. */
export function splatter(c: Ctx, f: number, x: number, y: number, color: string, width = 1) {
  if (f < 2) return;
  c.save();
  c.translate(x, y);
  c.scale(width, width);
  const rising = f === 2;
  for (const sign of [-1, 1]) {
    const dx = (rising ? 5.4 : 9.6) * sign;
    const dy = rising ? -6.6 : -8.1;
    shape(c, (p) => ellipsePath(p, dx, dy + sign, 1.24, 2.3, sign * 0.76), {
      fill: color,
      ink: 0.84,
      shadow: 'none',
      gloss: [{ x: dx - 0.5, y: dy + sign - 0.3, rx: 0.46, ry: 0.5, alpha: 0.86 }],
    });
    shape(c, (p) => ellipsePath(p, dx * 1.2, dy * 0.4, 1.3, 1.1), { fill: color, ink: 0.72, shadow: 'none' });
  }
  if (rising) {
    shape(
      c,
      (p) => {
        p.moveTo(-6, 0);
        p.quadraticCurveTo(-3, -0.5, -4.4, -4.1);
        p.quadraticCurveTo(0, -1.3, 2.1, -6.3);
        p.quadraticCurveTo(2.4, -1.4, 6, 0);
        p.quadraticCurveTo(0, 3.2, -6, 0);
      },
      { fill: color, ink: 1.04, shadow: 'none' },
    );
    line(
      c,
      [
        [-3, 0],
        [-1.3, 0.48],
        [0.2, 0.15],
      ],
      0.8,
      '#fff',
    );
  }
  c.restore();
}
