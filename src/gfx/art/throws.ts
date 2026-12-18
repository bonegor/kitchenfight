/** Pose 0 is the walking cycle, 1 takes aim, 2 holds the shot and 3 releases.
 * Raised arms and flying lids get extra room only on the attack frames. */
import { defineSprite } from '../sprites';
import { type Ctx, shape, circlePath, starPath, inkLine } from '../painter';

export type ThrowPose = 0 | 1 | 2 | 3;
type Painter = (ctx: Ctx, frame: number, pose: ThrowPose) => void;

export function thrower(id: string, w: number, h: number, ay: number, draw: Painter, ax = w / 2, res?: number) {
  const sprite = 'enemy.' + id;
  defineSprite({ id: sprite, w, h, ax, ay, res, frames: 4, flash: true, draw: (c, f) => draw(c, f, 0) });
  defineSprite({
    id: sprite + '.attack',
    w: w + 32,
    h: h + 24,
    ax: ax + 16,
    ay: ay + 18,
    res,
    frames: 3,
    flash: true,
    draw: (c, f) => draw(c, [0, 3, 1][f], ([1, 2, 3] as const)[f]),
  });
}

/** A common visual cue, painted at each enemy's hand or spout. The
 * three little marks converge, then spring apart to reveal the shot. */
export function windUp(c: Ctx, x: number, y: number, pose: ThrowPose, color: string, scale = 1) {
  if (!pose) return;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const close = pose === 2,
    open = pose === 3;
  const r = close ? 6.2 : 3.8;
  if (!open) {
    shape(c, (p) => circlePath(p, 0, 0, r), { fill: color, ink: 1.4, shadow: 'none' });
    shape(c, (p) => starPath(p, -0.5, -0.5, r * 0.94, r * 0.32, 4), { fill: '#fffbd8', ink: 0, shadow: 'none' });
  }
  for (const side of [-1, 0, 1]) {
    const a = side * (open ? 1.17 : 0.95) - Math.PI / 2;
    const d = open ? 9 : close ? 8.5 : 6.4;
    const end = d + (open ? 5.2 : close ? 4.4 : 2.8);
    inkLine(
      c,
      [
        [d * Math.cos(a), d * Math.sin(a)],
        [end * Math.cos(a), end * Math.sin(a)],
      ],
      close ? 2.2 : 1.65,
      open ? '#fffde8' : '#ffcc3b',
      false,
      1.2,
    );
  }
  c.restore();
}
