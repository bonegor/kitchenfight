/** Floor spills are drawn once at the same aspect ratio as their collision
 * ellipse. Only the texture inside flips. The edge never turns on its side. */
import { HAZARD_Y, type AreaKind } from '../../game/entities';
import { TAU } from '../../core/math';
import { type Ctx, ellipsePath, glint, line, roundRectPath, shape, speckle } from '../painter';
import { spriteSpec } from '../sprites';
import { fx, puddle } from './fx';

fx(
  'fx.glaze_puddle',
  66,
  48,
  (c) => {
    puddle(c, 27, 17, 91, { base: '#4b1f26', rim: '#290f1b', glossA: 0.88, satellites: 2 });
    for (const [x, y, w] of [
      [-7, 5, 15],
      [2, -3, 21],
      [6, -8, 11],
    ]) {
      line(
        c,
        [
          [x - w * 0.54, y - 1],
          [x, y + 1.6],
          [x + w * 0.64, y - 2],
        ],
        2,
        '#24121a',
        true,
      );
      line(
        c,
        [
          [x - w * 0.53, y - 1.6],
          [x, y + 0.7],
          [x + w * 0.62, y - 2.6],
        ],
        1.15,
        '#cf7462',
        true,
      );
      glint(c, x - w * 0.36, y - 0.3, 2.8, 0.53, 0.24, 0.93);
    }
    glint(c, 6, 8, 3.2, 1, -0.3);
  },
  { res: 2 },
);

// Leave the savoury sauce to Alfredo. The cannolo drops sweet curds with
// citrus, chopped pistachios and dark chocolate.
fx(
  'fx.ricotta_puddle',
  76,
  56,
  (c) => {
    puddle(c, 31, 20, 85, { base: '#fffae5', rim: '#dc9670', glossA: 0.83, satellites: 4 });
    speckle(c, 0, 0, 23, 15, 58, '#fffefa', 1.5, 19, 0.96);
    for (const [x, y, a, color] of [
      [-15, 4, 0.3, '#ec7812'],
      [-6, -8, -0.4, '#532734'],
      [11, -6, -0.65, '#87a719'],
      [15, 7, 1.1, '#481c28'],
      [-6, 9, 0.7, '#86a720'],
      [2, 2, 0.19, '#f59613'],
    ] as const) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      shape(c, (p) => roundRectPath(p, -2.4, -1.6, 4.8, 3.2, 0.8), { fill: color, ink: 0.54, shadow: 'none' });
      glint(c, 0, -0.7, 1.6, 0.35, 0, 0.7);
      c.restore();
    }
  },
  { res: 2 },
);

export const SPILL_RADIUS = 36;
const rx = SPILL_RADIUS;
const ry = rx * HAZARD_Y;
function oval(c: Ctx, x: number, y: number, weight: number, color: string) {
  c.beginPath();
  ellipsePath(c, 0, 0, x, y);
  c.lineWidth = weight;
  c.strokeStyle = color;
  c.stroke();
}

function hotRim(c: Ctx) {
  oval(c, rx, ry, 4.8, '#641315');
  oval(c, rx, ry, 3.4, '#fa3825');
  for (let i = 0; i < 10; i++) {
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, (i * TAU) / 10, (i * TAU) / 10 + 0.28);
    c.lineWidth = 2;
    c.strokeStyle = '#fff9cf';
    c.stroke();
  }
}

// For continuous streams, put *all* the rims down first. The bodies
// cover one another's inner seams and leave one scalloped edge.
fx('fx.hot_rim', 82, 66, hotRim, { res: 2 });
fx(
  'fx.slip_rim',
  82,
  66,
  (c) => {
    oval(c, rx, ry, 2.45, '#64351ee8');
    oval(c, rx - 0.78, ry - 0.78, 1.65, '#ffdc7f');
    c.beginPath();
    c.ellipse(0, 0, rx - 0.4, ry - 0.4, 0, 3.61, 4.42);
    c.strokeStyle = '#fffce0';
    c.lineWidth = 1.64;
    c.stroke();
  },
  { res: 2 },
);

export const SPILLS: Partial<Record<AreaKind, string>> = {};
function spill(kind: AreaKind, source: string, w: number, h: number, base: string, shade: string) {
  const sprite = 'fx.spill.' + kind;
  SPILLS[kind] = sprite;
  fx(
    sprite,
    82,
    66,
    (c, f) => {
      c.beginPath();
      ellipsePath(c, 0, 0, rx - 1.46, ry - 1.46);
      c.fillStyle = f ? shade : base;
      c.fill();
      c.save();
      c.clip();
      if (f === 0) {
        c.scale((rx * 0.93) / w, (ry * 0.93) / h);
        spriteSpec(source)!.draw(c, 0);
      } else {
        // Smooth pools between the garnishes on long butter and sauce trails.
        const depth = c.createLinearGradient(0, -ry, 0, ry);
        depth.addColorStop(0, '#fff3ce54');
        depth.addColorStop(0.47, '#fff3ce00');
        depth.addColorStop(1, '#420e0c30');
        c.fillStyle = depth;
        c.fillRect(-rx, -ry, rx * 2, ry * 2);
        glint(c, -14, -17, 7, 1.55, -0.3, 0.57);
        glint(c, -3, -19, 1.9, 1, 0, 0.68);
        glint(c, 18, 13, 4, 0.9, -0.41, 0.39);
      }
      c.restore();
    },
    { frames: 2, res: 2 },
  );
}
spill('cream', 'fx.cream_puddle', 31, 20, '#edcfa2', '#faeabe');
spill('ricotta', 'fx.ricotta_puddle', 31, 20, '#ffd6aa', '#fffce0');
spill('glaze', 'fx.glaze_puddle', 27, 17, '#763023', '#4b1f26');
spill('ketchup', 'fx.ketchup_puddle', 27, 17, '#b61413', '#dd3225');
spill('seedoil', 'fx.seedoil_puddle', 27, 17, '#dbbb48', '#f7e989');
spill('butter', 'fx.butter_puddle', 29, 22, '#efbc53', '#fbe08a');
spill('floret', 'fx.floret_patch', 29, 20, '#70823d', '#a8bb59');

// Curds keep the dust cloud visible in daylight, even on a white floor.
fx(
  'fx.cheese_dust',
  82,
  66,
  (c) => {
    c.beginPath();
    ellipsePath(c, 0, 0, rx - 1, ry - 1);
    c.fillStyle = '#cb760970';
    c.fill();
    speckle(c, 0, 0, 30, 23, 45, '#fffba3', 1.54, 9, 0.88);
    for (const [x, y, a] of [
      [-19, 4, -0.54],
      [18, -11, 0.35],
      [12, 12, 0.84],
      [-6, -7, -0.3],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      shape(c, (p) => roundRectPath(p, -5, -2.35, 10, 4.7, 1.26), {
        fill: '#fff7a4',
        ink: 1.04,
        inkColor: '#9d5a12',
        shadow: '#f3b937',
        shadowOffset: [-1, -1.7],
      });
      c.restore();
    }
  },
  { res: 2 },
);
