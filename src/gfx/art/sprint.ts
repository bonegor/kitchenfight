/** Two planting poses followed by the push and the flying stride.
 * The toe stays on the floor when a runner drops its hips. */
import { type Ctx, type Pt, inkLine, line, shape, ellipsePath } from '../painter';

export function sprint(ctx: Ctx, f: number, x: number, y: number, foot: number, shoe: string, stride: number) {
  const feet: [Pt, Pt][] = [
    [[-9, 0], [7, 0]],
    [[-13, 0], [8, 0]],
    [[-16, -5], [2, 0]],
    [[-11, -1], [11, -3]],
  ];
  for (const i of [0, 1]) {
    const [u, v] = feet[f][i];
    const px = x + u * stride, py = foot + v;
    const hip = x + (i ? 3 : -3);
    const bend = f === 1 ? 3.6 : f === 2 ? 1 : 2;
    inkLine(ctx, [[hip, y], [(px + hip) * .5 + bend, (py + y) * .5], [px, py]], 2.5, '#713721', true, 1.15);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(f === 2 && !i ? .84 : f === 3 && i ? -.36 : 0);
    shape(ctx, c => ellipsePath(c, .5, 0, 4.1, 2.3), {
      fill: shoe, ink: 1.3, shadow: 'none',
      gloss: [{ x: 1.3, y: -.9, rx: 1.5, ry: .7, alpha: .58 }],
    });
    line(ctx, [[-2.6,.8],[.2,1.4],[3.6,.8]], .95, '#ffe4ae', true);
    ctx.restore();
  }
}
