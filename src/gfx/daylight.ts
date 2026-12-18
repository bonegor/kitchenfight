/**
 * Soft light cast on the ground, behind the actors and hit warnings.
 * Keep just one translucent half-resolution texture for the current room.
 * Its repeat is deliberately larger than the repeat of the underlying tile.
 */
import { type Ctx, rgba, rng } from './painter';

const W = 1440,
  H = 1056;

function pool(c: Ctx, x: number, y: number, w: number, h: number, col: string, alpha: number, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(w, h);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, rgba(col, alpha));
  g.addColorStop(0.52, rgba(col, alpha * 0.56));
  g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

function leaves(c: Ctx, x: number, y: number, angle: number, seed: number) {
  const r = rng(seed);
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  pool(c, 0, 0, 260, 184, '#132d36', 0.17);
  for (let branch = 0; branch < 6; branch++) {
    c.save();
    c.rotate(branch * 1.04 + r() * 0.32);
    c.scale(0.72 + r() * 0.39, 0.72 + r() * 0.28);
    c.strokeStyle = 'rgba(25,49,42,.14)';
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(-5, -4);
    c.quadraticCurveTo(100, -30, 171, 2);
    c.stroke();
    for (let i = 0; i < 9; i++) {
      c.save();
      const p = i / 9;
      c.translate(25 + p * 147, -23 * Math.sin(p * 2.9));
      c.rotate((i % 2 === 0 ? 1 : -1) * (0.35 + r() * 1.04));
      c.scale(0.65 + r() * 0.5, 0.65 + r() * 0.47);
      c.fillStyle = rgba('#173939', 0.09 + r() * 0.12);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(17, -24, 42, -20, 65, -3);
      c.bezierCurveTo(45, 13, 16, 24, 0, 0);
      c.fill();
      c.restore();
    }
    c.restore();
  }
  for (let i = 0; i < 16; i++) {
    pool(c, (r() - 0.5) * 376, (r() - 0.5) * 254, 24 + r() * 36, 15 + r() * 19, '#fff6bb', r() * 0.26 + 0.12, r());
  }
  c.restore();
}

function windowLight(c: Ctx, x: number, y: number, angle: number, warm: boolean) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.transform(1, 0, 0.48, 1, 0, 0);
  const light = warm ? '#ffd282' : '#fff4bf';
  pool(c, 0, 0, 282, 209, light, 0.13);
  const grad = c.createLinearGradient(0, -131, 0, 131);
  grad.addColorStop(0, rgba(light, 0.05));
  grad.addColorStop(0.38, rgba(light, 0.21));
  grad.addColorStop(1, rgba(light, 0));
  c.fillStyle = grad;
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 4; i++) {
      c.fillRect(-162 + 83 * i, -131 + 132 * j, 76, 122);
    }
  c.restore();
}

// Reflections taper at the edge of each patch. Distorted facets and the
// broken highlights on their crests are drawn in a single pass at load time.
function reflections(c: Ctx, x: number, y: number, seed: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.2);
  const r = rng(seed);
  pool(c, 0, 0, 325, 212, '#66e2f9', 0.32);
  pool(c, -47, -26, 214, 129, '#fff9d6', 0.24);
  const vertex = (i: number, j: number): [number, number] => [
    i * 69 + Math.sin(j * 1.7 + i * 2.4 + seed) * 23 + Math.cos(i * 1.3) * 15,
    j * 36 + Math.cos(j * 2.51 - i * 2.31) * 9 + Math.sin(i * 1.85 + seed) * 8,
  ];
  for (let j = -4; j <= 4; j++)
    for (let i = -4; i <= 4; i++) {
      const [u, v] = vertex(i, j);
      const alpha = 0.36 * (1 - (u / 300) ** 2 - (v / 179) ** 2);
      if (alpha <= 0) continue;
      for (const [a, b] of [vertex(i + 1, j), vertex(i, j + 1)]) {
        c.lineWidth = 2 + r() * 4;
        c.strokeStyle = rgba('#ffffe9', alpha * (0.6 + r() * 0.4));
        c.beginPath();
        c.moveTo(u, v);
        c.quadraticCurveTo((u + a) / 2 + 11, (v + b) / 2 - 12, a, b);
        c.stroke();
      }
      pool(c, u, v, 26 + r() * 12, 7, '#fffae5', alpha);
    }
  c.restore();
}

const gardens = new Set(['margherita', 'pesto']);
const windows = new Set(['alfredo', 'cannoli', 'ragu', 'tiramisu', 'cacioepepe']);
const arcades = new Set(['diavola', 'marinara']);

export function lightMap(id: string): HTMLCanvasElement | null {
  if (!gardens.has(id) && !windows.has(id) && !arcades.has(id) && id !== 'vongole') return null;
  const canvas = document.createElement('canvas');
  canvas.width = W / 2;
  canvas.height = H / 2;
  const c = canvas.getContext('2d')!;
  c.scale(0.5, 0.5);
  if (gardens.has(id)) {
    const dark = id === 'pesto' ? '#0c5042' : '#4c2835';
    pool(c, 484, 390, 420, 338, dark, 0.15);
    pool(c, 957, 637, 450, 339, '#fff2b0', 0.27, -0.36);
    pool(c, 647, 293, 468, 120, '#fff7bd', 0.18, -0.55);
    leaves(c, 341, 335, -0.57, 9);
    leaves(c, 1129, 738, -0.55, 136);
    leaves(c, 1025, 260, 0.21, 78);
    leaves(c, 511, 748, 0.78, 812);
  } else if (id === 'vongole') {
    pool(c, 986, 423, 400, 282, '#3576ac', 0.16);
    pool(c, 600, 483, 490, 360, '#faf0ce', 0.18);
    reflections(c, 454, 709, 11);
    reflections(c, 1023, 285, 87);
  } else if (arcades.has(id)) {
    const fire = id === 'diavola';
    pool(c, 445, 638, 381, 335, fire ? '#fe7625' : '#ffd78b', fire ? 0.34 : 0.22);
    pool(c, 1033, 294, 363, 260, fire ? '#ff8b38' : '#ffb44d', 0.29);
    pool(c, 875, 714, 522, 312, fire ? '#291236' : '#18133d', 0.34, -0.32);
    pool(c, 677, 332, 328, 288, fire ? '#342144' : '#487ab5', 0.28);
  } else {
    const noon = id === 'alfredo' || id === 'cannoli';
    pool(c, 744, 505, 610, 418, noon ? '#784c53' : '#261238', noon ? 0.12 : 0.23);
    pool(c, 1060, 328, 308, 299, '#ffe894', 0.2);
    pool(c, 567, 723, 329, 264, '#ffb95d', noon ? 0.12 : 0.22);
    windowLight(c, 431, 371, -0.3, !noon);
    windowLight(c, 1004, 683, -0.3, !noon);
  }
  return canvas;
}

export function paintLight(c: Ctx, map: HTMLCanvasElement, id: string, t: number, x0: number, y0: number, x1: number, y1: number) {
  const sea = id === 'vongole';
  const dx = sea ? 7 * Math.sin(t * 0.84) : gardens.has(id) ? 3.4 * Math.sin(t * 0.64) : 0;
  const dy = sea ? 4.6 * Math.cos(t * 0.64) : 0;
  const xStart = Math.floor((x0 - dx) / W + 0.5) * W - W / 2 + dx;
  const yStart = Math.floor((y0 - dy) / H + 0.5) * H - H / 2 + dy;
  for (let y = yStart; y < y1; y += H)
    for (let x = xStart; x < x1; x += W) {
      c.drawImage(map, x, y, W, H);
    }
}
