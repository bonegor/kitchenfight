import type { SpriteSpec } from './sprites';

/** World-space crop shared by all the poses of an animated portrait. */
export interface PortraitCircle {
  x: number;
  y: number;
  radius: number;
}

export interface PortraitPose {
  spec: SpriteSpec;
  image: HTMLCanvasElement;
}

/** Stamp a small silhouette of the whole cycle. Spec rectangles include
 * empty space for weapons, so fitting the largest rectangle either leaves
 * the face too small or loses a corner to the circular frame. */
export function portraitCircle(poses: PortraitPose[]): PortraitCircle {
  const size = 160;
  const half = size / 2;
  const mask = document.createElement('canvas');
  mask.width = mask.height = size;
  const c = mask.getContext('2d', { willReadFrequently: true })!;
  let reach = 1;
  for (const { spec } of poses) {
    const { w, h, ax = w / 2, ay = h / 2 } = spec;
    reach = Math.max(reach, ax, w - ax, ay, h - ay);
  }
  const scale = half / reach;
  for (const { spec, image } of poses) {
    const { w, h, ax = w / 2, ay = h / 2 } = spec;
    c.drawImage(image, half - ax * scale, half - ay * scale, w * scale, h * scale);
  }

  const rgba = c.getImageData(0, 0, size, size).data;
  let left = size, right = -1, top = size, bottom = -1;
  // Only the two ends of each row can be furthest from the centre.
  const ends: number[] = [];
  for (let y = 0; y < size; y++) {
    const offset = y * size * 4 + 3;
    let a = 0, b = size - 1;
    while (a <= b && rgba[offset + 4 * a] < 12) a++;
    if (a > b) continue;
    while (rgba[offset + 4 * b] < 12) b--;
    ends.push(a, b + 1, y + .5);
    left = Math.min(left, a);
    right = Math.max(right, b + 1);
    top = Math.min(top, y);
    bottom = y + 1;
  }
  if (!ends.length) return { x: 0, y: 0, radius: reach };
  const x = (left + right) * .5, y = (top + bottom) * .5;
  let r = 0;
  for (let i = 0; i < ends.length; i += 3) {
    const dx = Math.max(x - ends[i], ends[i + 1] - x);
    const dy = ends[i + 2] - y;
    r = Math.max(r, dx * dx + dy * dy);
  }
  return { x: (x - half) / scale, y: (y - half) / scale, radius: (Math.sqrt(r) + 1) / scale };
}

/** Place the anchor, not the canvas centre. An arm winding up to throw
 * can extend the art in just one direction. Keep the gold trim visible. */
export function paintPortrait(c: CanvasRenderingContext2D, pose: PortraitPose, circle: PortraitCircle, index = 0) {
  const size = c.canvas.height;
  const scale = size * .465 / circle.radius;
  const { w, h, ax = w / 2, ay = h / 2 } = pose.spec;
  const x = Math.round(size / 2 - (ax + circle.x) * scale);
  const y = Math.round(size / 2 - (ay + circle.y) * scale);
  c.save();
  c.translate(size * index, 0);
  c.beginPath();
  c.rect(0, 0, size, size);
  c.clip();
  c.clearRect(0, 0, size, size);
  c.imageSmoothingQuality = 'high';
  c.drawImage(pose.image, x, y, Math.round(w * scale), Math.round(h * scale));
  c.restore();
}
