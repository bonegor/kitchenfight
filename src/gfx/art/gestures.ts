import type { Ctx } from '../painter';
import { defineSprite } from '../sprites';

/** A chef's signature attack. The hands, props and secondary motion are
 * articulated by each painter, with shared timing for the planted step. */
export interface Gesture {
  wind: number;
  reach: number;
  lift: number;
  follow: number;
  evolved?: boolean;
}

export const REST: Gesture = { wind: 0, reach: 0, lift: 0, follow: 0 };

const poses = [
  { foot: 7, lean: -0.07, wind: 0.48, reach: 0, lift: 0, follow: 0 },
  { foot: 6, lean: -0.14, wind: 1, reach: 0, lift: 0, follow: 0 },
  { foot: 0, lean: 0.035, wind: 0, reach: 0.82, lift: 1, follow: 0 },
  { foot: 1, lean: 0.13, wind: 0, reach: 1, lift: 0.34, follow: 1 },
  { foot: 2, lean: 0.082, wind: 0, reach: 0.6, lift: 0, follow: 0.75 },
  { foot: 3, lean: 0.022, wind: 0, reach: 0.18, lift: 0, follow: 0.3 },
];

/** Two beats of anticipation, then four after release. Use simulation
 * seconds so pausing, a slow frame or a new cooldown cannot shift the hit. */
export function gestureFrame(until: number, since: number): number {
  if (until >= 0 && until < 0.135) return until > 0.072 ? 0 : 1;
  if (since < 0 || since >= 0.24) return -1;
  return 2 + Math.floor(since / 0.06);
}

export function registerGesture(id: string, draw: (ctx: Ctx, f: number, gesture: Gesture) => void) {
  // The heel of the lifted rolling pin and the tines of Sofia's fork both
  // travel well outside the ordinary walk box. Preserve the feet's anchor.
  const box = id === 'enzo' ? { w: 118, h: 116, ax: 68, ay: 86 } : { w: 108, h: 96, ax: 44, ay: 66 };
  // Only the two frames before release need the upgraded prop.
  for (const evolved of [false, true])
    defineSprite({
      id: 'chef.' + id + (evolved ? '.charge' : '.attack'),
      ...box,
      frames: evolved ? 2 : poses.length,
      res: 3,
      draw(ctx, f) {
        const pose = poses[f];
        ctx.save();
        ctx.translate(0, 10);
        ctx.rotate(pose.lean);
        ctx.translate(0, -10);
        draw(ctx, pose.foot, { ...pose, evolved });
        ctx.restore();
      },
    });
}
