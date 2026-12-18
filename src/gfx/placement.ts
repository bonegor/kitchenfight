import type { PropPlacement } from './stageenv';
import { spriteSpec } from './sprites';

export function overlaps(p: PropPlacement, x: number, y: number, w: number, h: number): boolean {
  if (p.layer === 'floor' || p.layer === 'overhead') return false;
  const s = spriteSpec(p.sprite);
  if (!s) return false;
  const ax = s.ax ?? s.w / 2;
  const left = p.x - (p.flip ? s.w - ax : ax);
  const top = p.y - (s.ay ?? s.h / 2);
  return left < x + w && left + s.w > x - w && top < y + 9 && top + s.h > y - h;
}

/** A standing object can occlude the chef's face while its footprint
 * is well clear of the chef's feet. Include the art above the anchor. */
export function crowdsChef(p: PropPlacement): boolean {
  return !p.collider && overlaps(p, 0, 23, 72, 103);
}

/** Move small furnishings, including their drops and attached lights, to
 * the nearest unoccupied spot in the same chunk. Never move a collider
 * or consume a random number. A room will rebuild the same way after
 * unloading, preserving stable breakable IDs. */
export function rearrange(out: PropPlacement[], move: PropPlacement[], cx: number, cy: number, cs: number) {
  const x0 = cx * cs, y0 = cy * cs;
  for (const p of move) {
    const s = spriteSpec(p.sprite)!;
    const hw = Math.max(s.ax ?? 0, s.w - (s.ax ?? s.w / 2));
    const h = s.ay ?? s.h / 2;
    const ox = p.x, oy = p.y;
    let dist = Infinity;
    for (let tx = x0 + hw + 12; tx < x0 + cs - hw - 12; tx += 48) {
      for (let ty = y0 + h + 8; ty < y0 + cs - 28; ty += 48) {
        const d = (tx - ox) ** 2 + (ty - oy) ** 2;
        if (d >= dist || (Math.abs(tx) < 72 + hw && ty > -98 && ty < 42 + h) || out.some(q => q !== p && overlaps(q, tx, ty, hw, h))) continue;
        dist = d;
        p.x = tx;
        p.y = ty;
      }
    }
    if (!Number.isFinite(dist)) out.splice(out.indexOf(p), 1);
  }
}
