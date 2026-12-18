import type { CharacterDef } from '../game/types';
import { portraitFrame, spriteSpec } from '../gfx/sprites';
import { h } from './dom';

/** The selected chef shows a short walk and their signature gesture.
 * Use the painter's real foot anchor throughout. A large hat or a longer
 * weapon changes the frame bounds, never the character's position. */
export function chefPortrait(chef: CharacterDef) {
  const box = h('canvas', { width: 396, height: 336, class: 'port', role: 'img', 'aria-label': chef.name });
  const ctx = box.getContext('2d')!;
  const scale = chef.id === 'enzo' ? 1 : chef.id === 'micio' ? 1.53 : 1.22;
  const frames = new Map<number, HTMLCanvasElement>();
  const draw = (index: number) => {
    const id = chef.sprite + (index < 8 ? '' : '.attack');
    const spec = spriteSpec(id)!;
    let image = frames.get(index);
    if (!image) {
      image = portraitFrame(id, index % 8, Math.ceil(Math.max(spec.w, spec.h) * 3 * scale));
      frames.set(index, image);
    }
    const step = index > 0 && index < 8 ? Math.abs(Math.sin((index * Math.PI) / 4)) * 1.6 : 0;
    ctx.clearRect(0, 0, box.width, box.height);
    const x = 66 - (spec.ax ?? spec.w / 2) * scale;
    const y = 100 - (19 + (spec.ay ?? spec.h / 2) + step) * scale;
    ctx.drawImage(image, Math.round(x * 3), Math.round(y * 3), Math.round(spec.w * scale * 3), Math.round(spec.h * scale * 3));
  };

  draw(0);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduce.matches) {
    const start = performance.now();
    let last = 0;
    const tick = (now: number) => {
      if (!box.isConnected) return;
      if (reduce.matches) {
        draw(0);
        return;
      }
      const t = (now - start) % 3100;
      // Idle, two strides, load, release and recover.
      const next =
        t < 480 || t >= 2300
          ? 0
          : t < 1680
            ? Math.floor((t - 480) / 75) % 8
            : t < 1970
              ? 8 + Math.floor((t - 1680) / 145)
              : 10 + Math.floor((t - 1970) / 82.5);
      if (last !== next) {
        draw(next);
        last = next;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  return box;
}
