/**
 * Sprite registry + high-resolution cache.
 *
 * Art modules call `defineSprite({...})` at import time. Nothing is rendered
 * until first use (or `prerenderAll()` during loading). Each frame is painted
 * once into an offscreen canvas at RES pixels per world unit and then blitted.
 */
import type { Ctx } from './painter';

/** Pixels per world unit used for cached sprites. */
export const RES = 2;

export interface SpriteSpec {
  /** Namespaced id, e.g. 'enemy.pineapple', 'chef.enzo', 'prop.kitchen.stove' */
  id: string;
  /** Drawing box size in world units. Anything outside is clipped. */
  w: number;
  h: number;
  /** Anchor (origin of draw()) measured from the box's top-left, world units. Default: box centre. */
  ax?: number;
  ay?: number;
  /** Number of animation frames (draw() receives 0..frames-1). Default 1. */
  frames?: number;
  /** Generate a white hit-flash silhouette of frame 0. Default false. */
  flash?: boolean;
  /** Override cache resolution (pixels per world unit). */
  res?: number;
  /** Paint the sprite. Origin (0,0) = anchor. World units. */
  draw(ctx: Ctx, frame: number): void;
}

export interface Sprite {
  id: string;
  w: number;
  h: number;
  ax: number;
  ay: number;
  res: number;
  frames: HTMLCanvasElement[];
  flash: HTMLCanvasElement | null;
}

const specs = new Map<string, SpriteSpec>();
const cache = new Map<string, Sprite>();
// A thumbnail or the idle loader may paint just one frame. Reuse those
// canvases whether the animation is finished in the background or up front.
const partial = new Map<string, HTMLCanvasElement[]>();
const tintCache = new Map<string, HTMLCanvasElement>();

export function defineSprite(spec: SpriteSpec): void {
  if (specs.has(spec.id)) console.warn('[sprites] duplicate sprite id', spec.id);
  // Frames are painted around the artist's anchor. A reserved transparent
  // gutter keeps the outline whole without scaling or moving the character.
  if (/^(chef|boss|enemy)\./.test(spec.id)) {
    const pad = 2;
    spec = {
      ...spec, w: spec.w + 2 * pad, h: spec.h + 2 * pad,
      ax: (spec.ax ?? spec.w / 2) + pad, ay: (spec.ay ?? spec.h / 2) + pad,
    };
  }
  specs.set(spec.id, spec);
  cache.delete(spec.id);
  partial.delete(spec.id);
}

export function hasSprite(id: string): boolean {
  return specs.has(id);
}

export function spriteIds(prefix = ''): string[] {
  return [...specs.keys()].filter((k) => k.startsWith(prefix));
}

export function spriteSpec(id: string): SpriteSpec | undefined {
  return specs.get(id);
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

function renderFrame(spec: SpriteSpec, frame: number, res: number): HTMLCanvasElement {
  const c = makeCanvas(spec.w * res, spec.h * res);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(res, res);
  ctx.translate(spec.ax ?? spec.w / 2, spec.ay ?? spec.h / 2);
  try {
    spec.draw(ctx, frame);
    // Warm cut-paper edges separate actors from patterned tile and deep
    // shadow. Baked once at sprite resolution, never filtered per frame.
    const hero = spec.id.startsWith('chef.');
    const boss = spec.id.startsWith('boss.');
    if (hero || boss || spec.id.startsWith('enemy.')) {
      const rim = silhouette(c, hero ? '#fff1be' : '#fff5db');
      ctx.resetTransform();
      ctx.globalCompositeOperation = 'destination-over';
      ctx.globalAlpha = hero ? 0.94 : boss ? 0.56 : 0.63;
      const radius = res * (hero ? 1.8 : boss ? 1.25 : 1.02);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        ctx.drawImage(rim, Math.cos(a) * radius, Math.sin(a) * radius);
      }
    }
  } catch (e) {
    console.error('[sprites] draw failed for', spec.id, e);
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(-4, -4, 8, 8);
  }
  return c;
}

function silhouette(src: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const c = makeCanvas(src.width, src.height);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

const MISSING: SpriteSpec = {
  id: '__missing',
  w: 24,
  h: 24,
  draw(ctx) {
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(-10, -10, 20, 20);
    ctx.fillStyle = '#000';
    ctx.fillRect(-10, -10, 10, 10);
    ctx.fillRect(0, 0, 10, 10);
  },
};

export function getSprite(id: string): Sprite {
  let s = cache.get(id);
  if (s) return s;
  let spec = specs.get(id);
  if (!spec) {
    console.warn('[sprites] missing sprite', id);
    spec = { ...MISSING, id };
    specs.set(id, spec);
  }
  const res = spec.res ?? RES;
  const n = Math.max(1, spec.frames ?? 1);
  const frames = partial.get(id) ?? [];
  for (let i = 0; i < n; i++) frames[i] ??= renderFrame(spec, i, res);
  partial.delete(id);
  s = {
    id,
    w: spec.w,
    h: spec.h,
    ax: spec.ax ?? spec.w / 2,
    ay: spec.ay ?? spec.h / 2,
    res,
    frames,
    // Only the gallery reads this shortcut. Reuse the game's tint on demand.
    get flash() { return spec.flash ? getTinted(id, '#ffffff') : null; },
  };
  cache.set(id, s);
  return s;
}

/** Coloured silhouette of a sprite frame (cached) — used for elite glows, freeze tint, etc. */
export function getTinted(id: string, color: string, frame = 0): HTMLCanvasElement {
  const key = id + '|' + color + '|' + frame;
  let c = tintCache.get(key);
  if (!c) {
    const s = getSprite(id);
    c = silhouette(s.frames[frame % s.frames.length], color);
    tintCache.set(key, c);
  }
  return c;
}

/** Telegraph an attack with an amber edge and a hot red silhouette
 * behind the original artwork. Raise opacity to a power before expanding
 * the mask so soft glows and steam don't turn into featureless red discs. */
const ALERT_PAD = 8;
export function warningOutline(s: Sprite, frame: number): HTMLCanvasElement {
  const key = s.id + '|signal|' + frame;
  const old = tintCache.get(key);
  if (old) return old;
  const src = s.frames[frame];
  // Only the halo is at 1×. Preserve the 2× picture in front of it.
  const pad = ALERT_PAD;
  const edge = makeCanvas(s.w + 2 * pad, s.h + 2 * pad);
  const c = edge.getContext('2d')!;
  const mask = makeCanvas(s.w, s.h);
  const m = mask.getContext('2d')!;
  m.drawImage(src, 0, 0, s.w, s.h);
  m.globalCompositeOperation = 'destination-in';
  // Squaring alpha three times rejects the soft aura around ghosts.
  for (let i = 0; i < 3; i++) m.drawImage(mask, 0, 0);
  m.globalCompositeOperation = 'source-in';
  m.fillStyle = '#ec2723';
  m.fillRect(0, 0, mask.width, mask.height);
  const ring = (radius: number, steps: number) => {
    for (let i = 0; i < steps; i++) {
      const t = i * 2 * Math.PI / steps;
      c.drawImage(mask, pad + Math.round(Math.cos(t) * radius), pad + Math.round(Math.sin(t) * radius));
    }
  };
  const small = s.id.startsWith('enemy.');
  ring(small ? 3.2 : 5.5, small ? 12 : 16);
  m.globalCompositeOperation = 'source-in';
  m.fillStyle = '#ffed91';
  m.fillRect(0, 0, mask.width, mask.height);
  ring(small ? 1.4 : 2.6, 8);
  tintCache.set(key, edge);
  return edge;
}

export function drawWarningOutline(ctx: Ctx, s: Sprite, frame: number, x: number, y: number, sx: number, sy: number, tilt: number) {
  const edge = warningOutline(s, frame);
  ctx.save();
  ctx.translate(x, y);
  if (tilt) ctx.rotate(tilt);
  ctx.scale(sx, sy);
  ctx.drawImage(edge, -s.ax - ALERT_PAD, -s.ay - ALERT_PAD, s.w + 2 * ALERT_PAD, s.h + 2 * ALERT_PAD);
  ctx.restore();
}

function frameCanvas(id: string, frame: number): HTMLCanvasElement {
  const spec = specs.get(id);
  if (!spec) return getSprite(id).frames[0];
  const i = frame % (spec.frames ?? 1);
  const ready = cache.get(id);
  if (ready) return ready.frames[i];
  let frames = partial.get(id);
  if (!frames) partial.set(id, frames = []);
  return frames[i] ??= renderFrame(spec, i, spec.res ?? RES);
}

/**
 * Give idle time to the likely first kitchen and to the next rival. Spread
 * work in combat across frames so a full animation never blocks one turn.
 */
export function warmSprites(icons: Iterable<string>, prefixes: string[], paceMs = 0): () => void {
  const queue: (() => void)[] = [];
  for (const id of new Set(icons)) {
    if (specs.has(id)) queue.push(() => { if (id.startsWith('enemy.')) spriteIconURL(id); else spriteURL(id); });
  }
  for (const [id, spec] of specs) {
    if (!prefixes.some(p => id.startsWith(p))) continue;
    if (!cache.has(id)) {
      const n = spec.frames ?? 1;
      for (let i = 0; i < n; i++) {
        if (!partial.get(id)?.[i]) queue.push(() => { frameCanvas(id, i); });
      }
      queue.push(() => { getSprite(id); });
    }
    if (id.startsWith('boss.') && id.endsWith('.attack')) queue.push(() => { warningOutline(getSprite(id), 0); });
  }
  let active = true;
  let index = 0;
  const schedule = () => {
    if (!active || index >= queue.length) return;
    if ('requestIdleCallback' in window) window.requestIdleCallback(work, { timeout: 250 });
    else setTimeout(work, 24);
  };
  function work(deadline?: IdleDeadline) {
    if (!active || index >= queue.length) return;
    const until = performance.now() + Math.min(5, deadline?.timeRemaining() ?? 5);
    do queue[index++](); while (!paceMs && index < queue.length && performance.now() < until);
    if (paceMs) setTimeout(schedule, paceMs);
    else schedule();
  }
  schedule();
  return () => { active = false; };
}

/** A long tour should not keep every kitchen and every pose in memory.
 * Release the previous scenery and casts between runs, including their
 * tints. The small PNGs for recipe icons stay available to the menu. */
export function keepStageSprites(prefixes: string[]): void {
  const unused = (id: string) => /^(boss|chef|enemy|tile|prop)\./.test(id) && !prefixes.some(p => id.startsWith(p));
  for (const id of cache.keys()) if (unused(id)) cache.delete(id);
  for (const id of partial.keys()) if (unused(id)) partial.delete(id);
  for (const key of tintCache.keys()) if (unused(key.slice(0, key.indexOf('|')))) tintCache.delete(key);
}

/** Render all (or some) sprites up-front, yielding to the browser between batches. */
export async function prerenderAll(prefixes: string[] | null, onProgress?: (p: number) => void): Promise<void> {
  const ids = [...specs.keys()].filter((id) => !cache.has(id) && (!prefixes || prefixes.some((p) => id.startsWith(p))));
  let i = 0;
  let last = performance.now();
  for (const id of ids) {
    // A single walking cycle can itself exceed a frame on mobile. Reuse
    // the same partial frames as the idle warmer and let the bar paint.
    const count = specs.get(id)?.frames ?? 1;
    for (let frame = 0; frame < count; frame++) {
      frameCanvas(id, frame);
      if (performance.now() - last > 12) {
        onProgress?.((i + (frame + 1) / count) / ids.length);
        await new Promise(r => setTimeout(r, 0));
        last = performance.now();
      }
    }
    getSprite(id);
    i++;
  }
  onProgress?.(1);
}

/**
 * Fast-path transform: when the renderer declares the context's current
 * transform as a pure uniform scale + translation (the camera), sprite draws
 * compose their own matrix with setTransform instead of save/restore.
 */
let fastZ = 0, fastX = 0, fastY = 0, fastOn = false;
export function setFastBase(z: number, ox: number, oy: number) {
  fastZ = z; fastX = ox; fastY = oy; fastOn = true;
}
export function clearFastBase() {
  fastOn = false;
}

function place(ctx: Ctx, s: Sprite, img: HTMLCanvasElement, x: number, y: number, scaleX: number, scaleY: number, rot: number) {
  if (rot === 0 && scaleX === 1 && scaleY === 1) {
    ctx.drawImage(img, x - s.ax, y - s.ay, s.w, s.h);
    return;
  }
  if (fastOn) {
    const z = fastZ;
    if (rot === 0) ctx.setTransform(z * scaleX, 0, 0, z * scaleY, z * x + fastX, z * y + fastY);
    else {
      const c = Math.cos(rot), sn = Math.sin(rot);
      ctx.setTransform(z * c * scaleX, z * sn * scaleX, -z * sn * scaleY, z * c * scaleY, z * x + fastX, z * y + fastY);
    }
    ctx.drawImage(img, -s.ax, -s.ay, s.w, s.h);
    ctx.setTransform(z, 0, 0, z, fastX, fastY);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);
  ctx.drawImage(img, -s.ax, -s.ay, s.w, s.h);
  ctx.restore();
}

/**
 * Draw a sprite into a context whose transform is in WORLD UNITS.
 */
export function drawSprite(
  ctx: Ctx,
  id: string,
  frame: number,
  x: number,
  y: number,
  scaleX = 1,
  scaleY = 1,
  rot = 0,
): void {
  const s = getSprite(id);
  const n = s.frames.length;
  place(ctx, s, s.frames[((frame % n) + n) % n], x, y, scaleX, scaleY, rot);
}

/** Draw an arbitrary cached canvas belonging to sprite `s` (flash/tint) with the sprite's geometry. */
export function drawSpriteCanvas(ctx: Ctx, s: Sprite, img: HTMLCanvasElement, x: number, y: number, scaleX = 1, scaleY = 1, rot = 0) {
  place(ctx, s, img, x, y, scaleX, scaleY, rot);
}

/** Draw a small character again at portrait resolution. Don't fill the world
 * sprite cache with oversized animation frames when browsing the recipe book. */
export function portraitFrame(id: string, index = 0, side = 0): HTMLCanvasElement {
  if (!side) return frameCanvas(id, index);
  const spec = specs.get(id) ?? MISSING;
  const res = side / Math.max(spec.w, spec.h);
  if (res <= (spec.res ?? RES)) {
    const frame = cache.get(id)?.frames[index] ?? partial.get(id)?.[index];
    if (frame) return frame;
  }
  return renderFrame(spec, index, res);
}

/** PNG data URL of a sprite frame (for DOM <img> icons/portraits). Cached. */
const urlCache = new Map<string, string>();
export function spriteURL(id: string, frame = 0, pad = 0): string {
  const key = id + '#' + frame + '#' + pad;
  let u = urlCache.get(key);
  if (u) return u;
  const src = frameCanvas(id, frame);
  if (pad) {
    const c = makeCanvas(src.width + pad * 2, src.height + pad * 2);
    c.getContext('2d')!.drawImage(src, pad, pad);
    u = c.toDataURL('image/png');
  } else {
    u = src.toDataURL('image/png');
  }
  urlCache.set(key, u);
  return u;
}

/**
 * PNG data URL of a sprite frame cropped to what is actually painted (plus a small margin), for DOM
 * icons. A sprite's box also holds room for its attack poses (a boss's sceptre swing, a knife slash),
 * so the plain frame would sit small and off centre in a square icon. Cached.
 */
export function spriteIconURL(id: string, frame = 0): string {
  const key = id + '#' + frame + '#trim';
  let u = urlCache.get(key);
  if (u) return u;
  const src = frameCanvas(id, frame);
  const w = src.width, h = src.height;
  const data = src.getContext('2d')?.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  if (data) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 24) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
  }
  if (x1 < 0) {
    u = spriteURL(id, frame);
  } else {
    const m = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04) + 1;
    x0 = Math.max(0, x0 - m);
    y0 = Math.max(0, y0 - m);
    x1 = Math.min(w - 1, x1 + m);
    y1 = Math.min(h - 1, y1 + m);
    const c = makeCanvas(x1 - x0 + 1, y1 - y0 + 1);
    c.getContext('2d')!.drawImage(src, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    u = c.toDataURL('image/png');
  }
  urlCache.set(key, u);
  return u;
}
