/**
 * Reference sprite: CHEF ENZO — the hero. This file doubles as the quality
 * bar / example for every other painter in the project.
 */
import { defineSprite } from '../sprites';
import { rollingPin } from './items_objects';
import { registerGesture, REST } from './gestures';
import {
  Ctx,
  shape,
  group,
  ellipsePath,
  circlePath,
  line,
  inkLine,
  eye,
  brow,
  glint,
  smoothPath,
  roundRectPath,
  polyPath,
  INK,
} from '../painter';

const SKIN = '#ffbb81';
const SKIN_SH = '#de7558';
const WHITE = '#fff9e7';
const WHITE_SH = '#acaecf';
const GREEN = '#14855a';
const RED = '#f33423';
const HAIR = '#3d2418';

/** Classic tall toque. (x,y) = bottom centre of the hat band. */
export function toque(ctx: Ctx, x: number, y: number, s = 1, tilt = -0.08) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  group(ctx, [
    // puffy top
    {
      build: (c) => {
        circlePath(c, -8, -21, 7.5);
        circlePath(c, 0, -24, 9);
        circlePath(c, 8, -21, 7.5);
        ellipsePath(c, 0, -17, 13, 6);
      },
      style: {
        fill: WHITE,
        shadow: WHITE_SH,
        shadowOffset: [-2.4, -2.4],
        gloss: [{ x: -5, y: -27, rx: 4, ry: 2.2, rot: -0.4, alpha: 0.9 }],
      },
    },
    // pleated cylinder
    {
      build: (c) => {
        c.moveTo(-9.5, 0);
        c.lineTo(-11, -15);
        c.quadraticCurveTo(0, -18, 11, -15);
        c.lineTo(9.5, 0);
        c.quadraticCurveTo(0, 2, -9.5, 0);
        c.closePath();
      },
      style: { fill: WHITE, shadow: WHITE_SH, shadowOffset: [-2.6, -1] },
    },
  ]);
  // pleats
  for (let i = -2; i <= 2; i++) {
    line(
      ctx,
      [
        [i * 3.6, -1],
        [i * 4.2, -14.5],
      ],
      0.9,
      '#b9bfd0',
      false,
      0.9,
    );
  }
  // band
  shape(
    ctx,
    (c) => {
      c.moveTo(-9.8, -4.5);
      c.quadraticCurveTo(0, -2.6, 9.8, -4.5);
      c.lineTo(9.6, 0.4);
      c.quadraticCurveTo(0, 2.2, -9.6, 0.4);
      c.closePath();
    },
    { fill: '#efe8d8', ink: 1.6, shadow: '#cdc6b6', shadowOffset: [-1.5, -1] },
  );
  ctx.restore();
}

/** Big handlebar moustache centred at (x,y). */
export function moustache(ctx: Ctx, x: number, y: number, w: number, color = HAIR) {
  shape(
    ctx,
    (c) => {
      // left lobe
      c.moveTo(x, y - w * 0.12);
      c.bezierCurveTo(x - w * 0.25, y - w * 0.32, x - w * 0.55, y - w * 0.18, x - w * 0.62, y + w * 0.02);
      c.bezierCurveTo(x - w * 0.72, y - w * 0.12, x - w * 0.82, y - w * 0.22, x - w * 0.74, y - w * 0.34);
      c.bezierCurveTo(x - w * 0.98, y - w * 0.2, x - w * 0.86, y + w * 0.2, x - w * 0.58, y + w * 0.2);
      c.bezierCurveTo(x - w * 0.36, y + w * 0.2, x - w * 0.14, y + w * 0.08, x, y + w * 0.04);
      // right lobe
      c.bezierCurveTo(x + w * 0.14, y + w * 0.08, x + w * 0.36, y + w * 0.2, x + w * 0.58, y + w * 0.2);
      c.bezierCurveTo(x + w * 0.86, y + w * 0.2, x + w * 0.98, y - w * 0.2, x + w * 0.74, y - w * 0.34);
      c.bezierCurveTo(x + w * 0.82, y - w * 0.22, x + w * 0.72, y - w * 0.12, x + w * 0.62, y + w * 0.02);
      c.bezierCurveTo(x + w * 0.55, y - w * 0.18, x + w * 0.25, y - w * 0.32, x, y - w * 0.12);
      c.closePath();
    },
    {
      fill: color,
      ink: 1.5,
      shadow: '#1e100a',
      shadowOffset: [-0.8, -1.2],
      gloss: [
        { x: x - w * 0.35, y: y - w * 0.08, rx: w * 0.14, ry: w * 0.05, rot: -0.3, alpha: 0.35 },
        { x: x + w * 0.3, y: y - w * 0.08, rx: w * 0.14, ry: w * 0.05, rot: 0.3, alpha: 0.35 },
      ],
    },
  );
}

/** A shorter, broad three-lobed toque with a stitched band. */
function chefHat(c: Ctx, swing: number) {
  c.save();
  c.translate(-2.2, -15.1);
  c.rotate(-0.065 + 0.04 * swing);
  shape(
    c,
    (p) => {
      p.moveTo(-14, 2);
      p.lineTo(-16, -6);
      p.bezierCurveTo(-29, -7, -25, -24, -12, -21);
      p.bezierCurveTo(-10, -33, 8, -31, 10, -22);
      p.bezierCurveTo(23, -26, 28, -10, 16, -7);
      p.lineTo(14, 2);
      p.quadraticCurveTo(1, -2, -14, 2);
    },
    { fill: WHITE, shadow: '#c4c0db', ink: 2.45, shadowOffset: [-2.4, -4.1], rim: '#fffdf8' },
  );
  // Rounded folds turn into pleats as the linen meets the band.
  line(
    c,
    [
      [-19, -9],
      [-15, -8],
      [-11, -10],
      [-8, -5],
    ],
    1.65,
    '#d4ae99',
    true,
  );
  line(
    c,
    [
      [-10, -20],
      [-7, -23],
      [-4, -25],
    ],
    2.1,
    '#ffffff',
    true,
  );
  line(
    c,
    [
      [4, -6],
      [8, -13],
      [12, -15],
    ],
    1.55,
    '#cab5b7',
    true,
  );
  line(
    c,
    [
      [-1, -5],
      [-3, -11],
      [-3, -15],
    ],
    1.2,
    '#c6b7c8',
    true,
  );
  shape(
    c,
    (p) => {
      p.moveTo(-15.5, -4);
      p.quadraticCurveTo(-1, -9, 15.3, -4.8);
      p.lineTo(15, 2.8);
      p.quadraticCurveTo(1, 0, -13.6, 4.2);
      p.closePath();
    },
    { fill: '#fff6db', shadow: '#dfb597', ink: 1.7, shadowOffset: [-3.1, -1.7] },
  );
  for (let i = 0; i < 3; i++) {
    line(
      c,
      [
        [-12 + i * 2.7, -3.3 - i * 0.46],
        [-11.3 + i * 2.7, 1.9 - i * 0.48],
      ],
      2.6,
      [GREEN, '#ffffff', RED][i],
    );
  }
  c.restore();
}

function shoe(c: Ctx, side: number, swing: number, lift: number) {
  const x = side * 8.2 + swing * 5.2;
  const y = 16.4 + (side < 0 ? 1 : -0.5) - lift * 4.2;
  inkLine(
    c,
    [
      [side * 6, 2],
      [side * 7 + swing * 5, 9 - lift * 2],
      [x, y],
    ],
    8.6,
    '#2b3347',
    true,
    2,
  );
  c.save();
  c.translate(x, y);
  c.rotate(-swing * 0.18 + lift * 0.26);
  shape(
    c,
    (p) =>
      smoothPath(p, [
        [-6.2, -4],
        [-1, -5.7],
        [8, -4.7],
        [11.3, 1],
        [9, 4],
        [-4, 4],
        [-6.4, 2],
      ]),
    {
      fill: '#53312a',
      shadow: '#28171a',
      shadowOffset: [-3, -3],
      ink: 2.1,
    },
  );
  line(
    c,
    [
      [-5, 1.5],
      [1, 2.1],
      [9.3, 1.6],
    ],
    1.65,
    '#d79654',
    true,
  );
  glint(c, 5, -2.3, 2.6, 1, 0.2, 0.58);
  c.restore();
}

function fist(c: Ctx, x: number, y: number, tilt: number) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  shape(
    c,
    (p) =>
      smoothPath(p, [
        [-6.9, -1],
        [-5.7, -5.5],
        [-2, -6.8],
        [2, -6.6],
        [5.4, -5.1],
        [7.2, -1],
        [6, 3.8],
        [0, 6],
        [-5.4, 4.8],
      ]),
    { fill: SKIN, shadow: SKIN_SH, ink: 2, shadowOffset: [-1.6, -2.7] },
  );
  for (let i = 0; i < 2; i++)
    line(
      c,
      [
        [-1 + i * 3, -6.3],
        [-1 + i * 3, -3],
      ],
      0.96,
      '#a75038',
    );
  shape(c, (p) => ellipsePath(p, -2.6, -0.5, 4, 2.6, -0.5), { fill: SKIN, shadow: '#f29262', ink: 1.15, shadowOffset: [0, -1] });
  glint(c, -3.1, -1.5, 1.85, 0.7, -0.55, 0.5);
  c.restore();
}

function scarf(c: Ctx, swing: number, wave: number) {
  const y = -16 - swing * 5;
  shape(
    c,
    (p) => {
      p.moveTo(-9, -16);
      p.bezierCurveTo(-23, -20, -26, y - 11, -38, y - 4);
      p.quadraticCurveTo(-39, y + 2, -43, y + 4);
      p.bezierCurveTo(-32, y + 3, -29, y - 1, -24, y + 3);
      p.quadraticCurveTo(-29, -9 + wave * 3, -34, -5 + wave * 3);
      p.quadraticCurveTo(-19, 0, -9, -16);
      p.closePath();
    },
    { fill: RED, shadow: '#af1226', ink: 1.85, shadowOffset: [2, -3] },
  );
  line(
    c,
    [
      [-36, y - 2],
      [-29, y - 4],
      [-20, y],
    ],
    1.45,
    '#ffb749',
    true,
  );
}

function drawEnzo(c: Ctx, f: number, pose = REST) {
  const { wind, reach, lift, follow } = pose;
  const phase = (f * Math.PI) / 4;
  const swing = Math.sin(phase),
    wave = Math.sin(phase - 0.9);
  shoe(c, 1, -swing, f === 0 ? 0 : Math.max(0, -Math.cos(phase)));
  shoe(c, -1, swing, f === 0 ? 0 : Math.max(0, Math.cos(phase)));
  c.translate(0, -Math.abs(swing) * 1.3);
  scarf(c, swing - follow * 0.48, wave + wind * 0.6);
  // Far arm. The shoulder turns in opposition to the advancing foot.
  const rightX = 21 + swing * 5 + wind * 10 - reach * 9,
    rightY = -4 - swing * 5 - wind * 11 + follow * 3;
  inkLine(
    c,
    [
      [9, -13],
      [17, -7],
      [rightX, rightY],
    ],
    10.4,
    WHITE,
    true,
    2.1,
  );
  fist(c, rightX, rightY, swing * 0.5);
  shape(
    c,
    (p) =>
      smoothPath(p, [
        [-14, -12],
        [-9, -18],
        [9, -19],
        [16, -11],
        [17, 0],
        [12, 7],
        [-8, 8.7],
        [-17, 4],
      ]),
    { fill: WHITE, shadow: WHITE_SH, ink: 2.25, shadowOffset: [-3, -3] },
  );
  line(
    c,
    [
      [-6, -16],
      [-8, -11],
      [-9, -4],
    ],
    4.1,
    GREEN,
    true,
  );
  line(
    c,
    [
      [9, -16],
      [11, -11],
      [13, -4],
    ],
    3.8,
    GREEN,
    true,
  );
  shape(
    c,
    (p) => {
      p.moveTo(-15, -4);
      p.quadraticCurveTo(4, -2, 16, -7);
      p.lineTo(18, 6);
      p.quadraticCurveTo(2, 13, -16, 8);
      p.closePath();
    },
    { fill: GREEN, shadow: '#065043', ink: 1.9, shadowOffset: [-3, -3] },
  );
  line(
    c,
    [
      [-12, 6],
      [1, 7],
      [14, 5],
    ],
    1,
    '#80da81',
    true,
  );
  for (const x of [-7, 11]) shape(c, (p) => circlePath(p, x, x < 0 ? -2 : -3.8, 1.6), { fill: '#ffd350', ink: 0.9, shadow: 'none' });
  shape(c, (p) => roundRectPath(p, -12, 0, 6.6, 10, 1.2), { fill: WHITE, shadow: WHITE_SH, ink: 1.1 });
  line(
    c,
    [
      [-11.5, 6.6],
      [-6, 6.6],
    ],
    1.7,
    RED,
  );
  // Neckerchief knot and short folded tail over the coat.
  shape(
    c,
    (p) =>
      smoothPath(p, [
        [-13, -19],
        [10, -17],
        [14, -12],
        [9, -10],
        [2, -8],
        [-12, -11],
      ]),
    { fill: RED, shadow: '#ad1322', ink: 1.7 },
  );
  shape(
    c,
    (p) =>
      polyPath(p, [
        [8, -13],
        [13, -12],
        [17, -5],
        [9, -7],
        [6, -10],
      ]),
    { fill: RED, ink: 1.2 },
  );
  glint(c, 10, -10.7, 2.3, 1.3, 0.1, 0.5);

  // The head and the hat have separate follow-through.
  c.save();
  c.translate(1 + swing * 0.65, -28.5);
  c.rotate(-0.08 + wave * 0.035 + wind * 0.09 - lift * 0.11);
  shape(
    c,
    (p) =>
      smoothPath(p, [
        [-17, -10],
        [-9, -16],
        [9, -16],
        [16, -10],
        [15, 5],
        [6, 12],
        [-12, 12],
        [-20, 6],
      ]),
    { fill: HAIR, shadow: INK, ink: 2.3 },
  );
  shape(
    c,
    (p) =>
      smoothPath(p, [
        [-13, -12],
        [2, -17],
        [15, -13],
        [17, -2],
        [19, 4],
        [13, 12],
        [2, 15],
        [-9, 12],
        [-15, 5],
      ]),
    { fill: SKIN, shadow: SKIN_SH, ink: 1.95, shadowOffset: [-2.7, -3.8] },
  );
  shape(c, (p) => ellipsePath(p, -14, 2, 5.9, 6.2, -0.4), { fill: SKIN, shadow: SKIN_SH, ink: 1.7 });
  line(
    c,
    [
      [-16.1, 1.8],
      [-14, 0],
      [-12, 3],
    ],
    1.35,
    '#c45c45',
    true,
  );
  shape(
    c,
    (p) =>
      smoothPath(p, [
        [-15, -12],
        [-5, -14],
        [-3, -11],
        [-8, -10],
        [-11, -2],
        [-13, -6],
      ]),
    { fill: '#4b2821', ink: 1.5 },
  );
  line(
    c,
    [
      [-17, -6],
      [-15, -10],
      [-8, -12],
    ],
    1.6,
    '#a45137',
    true,
  );
  chefHat(c, wave);
  for (const s of [-1, 1]) {
    const x = s < 0 ? -2.1 : 11.5;
    eye(c, x, -3.6, s < 0 ? 5.25 : 4.95, { look: [0.26, 0.03], iris: '#994b24', pupil: 0.48, ink: 1.14, squash: 1.04 });
    brow(c, x, -9.15, s < 0 ? 10 : 8.6, -s * 0.34, 2.55, INK);
  }
  // Smile with a visible row of teeth under the swept moustache.
  shape(
    c,
    (p) => {
      p.moveTo(-2, 6);
      p.quadraticCurveTo(5, 9, 13, 5);
      p.quadraticCurveTo(9, 15, 2, 11);
      p.closePath();
    },
    { fill: '#762321', shadow: 'none', ink: 1.4 },
  );
  line(
    c,
    [
      [0, 7.8],
      [5.2, 9.3],
      [10.6, 7.7],
    ],
    1.9,
    '#fffcdd',
    true,
  );
  shape(c, (p) => ellipsePath(p, -6, 4.2, 3.7, 1.8, 0.08), { fill: '#ff7a56', ink: 0, shadow: 'none' });
  moustache(c, 5.8, 6.1, 14.4, '#46201c');
  shape(c, (p) => ellipsePath(p, 7.8, 2.6, 5.8, 4.0, -0.14), {
    fill: '#ff925b',
    shadow: '#df493f',
    ink: 1.55,
    shadowOffset: [-1.25, -2.2],
    gloss: [{ x: 6.4, y: 1, rx: 2.35, ry: 1, rot: -0.28, alpha: 0.76 }],
  });
  c.restore();

  // Rolled cuff and front fist. Draw last so the hand reads against the apron.
  const handX = -16 - swing * 6 - wind * 17 + reach * 33,
    handY = -1 + swing * 4 - wind * 16 - reach * 7 - lift * 6;
  shape(c, (p) => ellipsePath(p, -14, -8, 7.45, 8.45, 0.28), { fill: WHITE, shadow: WHITE_SH, ink: 2.25, shadowOffset: [-2.2, -2.4] });
  shape(c, (p) => ellipsePath(p, -15, -5, 7.7, 3.35, 0.13 + swing * 0.3), {
    fill: WHITE,
    shadow: '#e4c4a0',
    ink: 1.8,
    shadowOffset: [-1, -1.8],
  });
  inkLine(
    c,
    [
      [-15, -4],
      [-16 - wind * 6 + reach * 13, -2 - wind * 4 - reach * 4],
      [handX, handY],
    ],
    6.8,
    SKIN,
    true,
    1.5,
  );
  if (wind) {
    // The hand holds the same beechwood prop that flies out on release.
    c.save();
    c.translate(handX, handY);
    c.rotate(-1.92 + wind * 0.42);
    c.translate(15.7, 0);
    rollingPin(c, 40, { ink: 1.8, gold: pose.evolved });
    c.restore();
  }
  fist(c, handX, handY, 0.22 - swing * 0.68 + reach * 1.34);
}

const bounds = { w: 86, h: 111, ax: 47, ay: 84 };
defineSprite({ id: 'chef.enzo', ...bounds, res: 3, frames: 8, flash: true, draw: drawEnzo });
registerGesture('enzo', drawEnzo);
defineSprite({ id: 'portrait.enzo', ...bounds, res: 5, draw: (ctx) => drawEnzo(ctx, 0) });
