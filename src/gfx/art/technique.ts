/** Three kitchen mishaps. Character origins are the centres of their hit circles. */
import { thrower, windUp } from './throws';
import {
  type Ctx,
  type Fill,
  type Pt,
  INK,
  shape,
  circlePath,
  ellipsePath,
  roundRectPath,
  polyPath,
  smoothPath,
  line,
  inkLine,
  glint,
  face,
  legs,
  glow,
  vgrad,
} from '../painter';
import { enemySprite, cyc, hoseArm, GLOVE, LIMB, steamCurl, TAU, twinkle } from './enemies_b_kit';
import { danger } from './projectiles';
import { radial } from './items_kit';

function disc(c: Ctx, x: number, y: number, r: number, fill: Fill, ink = 1.2) {
  shape(c, (p) => circlePath(p, x, y, r), { fill, ink, shadow: 'none' });
}
function oval(c: Ctx, x: number, y: number, rx: number, ry: number, fill: Fill, ink = 1.2, tilt = 0) {
  shape(c, (p) => ellipsePath(p, x, y, rx, ry, tilt), { fill, ink, shadow: 'none' });
}
function plate(c: Ctx, points: Pt[], fill: Fill, ink = 0) {
  shape(c, (p) => polyPath(p, points), { fill, ink, shadow: 'none' });
}

const RED = '#ed332a',
  SKY = '#36cecc',
  MILK = '#fffdf1',
  GOLD = '#ffc645';
const brass = (c: Ctx, y: number, h: number) =>
  vgrad(c, y, y + h, [
    [0, '#fff3a2'],
    [0.26, '#ffd544'],
    [0.8, '#eb8b19'],
    [1, '#ac4014'],
  ]);

// A little knot of mozzarella outrunning its own cheese pull. The green
// track band and red trainers read even against the Marinara's night sky.
enemySprite('bocconcino', 42, 37, 24, (c, f) => {
  const { s, c: step } = cyc(f);
  legs(c, 0, 0.5, f, { len: 5.2, stride: 8.5, spread: 10, thick: 3.2, shoe: RED });
  c.translate(0, -Math.abs(s) * 1.6);
  c.rotate(s * 0.095);
  const trail = 2.4 * step;
  shape(
    c,
    (p) => {
      p.moveTo(-7, -9);
      p.quadraticCurveTo(-12, -9, -15.8, -14 + trail);
      p.bezierCurveTo(-17.4, -15 + trail, -18.3, -11 + trail, -15, -10 + trail);
      p.quadraticCurveTo(-12, -7, -8, -5);
      p.closePath();
    },
    { fill: MILK, ink: 1.15, shadowOffset: [-0.8, -1.2], shadow: '#f3b767' },
  );
  hoseArm(c, 6, -2, 12.6, -1.6 - step * 3, { bend: 0.3, hand: MILK, handR: 2.8 });
  shape(
    c,
    (p) =>
      smoothPath(p, [
        [-10, -4],
        [-8, -10],
        [-3.4, -12.5],
        [-3.8, -15.3],
        [-1.3, -17.4],
        [2.5, -17.1],
        [4.4, -14.5],
        [3.3, -12.5],
        [8.9, -9.6],
        [10.6, -4.8],
        [9.1, 1.9],
        [3.5, 4.7],
        [-4.8, 4.5],
        [-9.4, 1.7],
      ]),
    {
      fill: MILK,
      ink: 1.85,
      shadow: '#f1bb77',
      shadowOffset: [-2.7, -2.8],
      gloss: [{ x: -1, y: -15.7, rx: 2, ry: 0.87, alpha: 0.87 }],
    },
  );
  line(
    c,
    [
      [-1, -13.1],
      [-1.4, -14.9],
    ],
    0.85,
    '#d39251',
  );
  shape(
    c,
    (p) => {
      p.moveTo(-9.9, -8.8);
      p.quadraticCurveTo(-5, -15.3, 8.5, -11.2);
      p.lineTo(9.9, -8.25);
      p.quadraticCurveTo(-2.2, -11, -10.1, -6.1);
      p.closePath();
    },
    { fill: '#08785f', ink: 1.15, shadow: 'none' },
  );
  line(
    c,
    [
      [-8.3, -8.9],
      [-4.3, -11],
      [0, -11.47],
    ],
    1.1,
    SKY,
    true,
  );
  glint(c, -7, 0, 1.4, 0.75, 0.5, 0.97);
  face(c, 1.65, -4.4, { mood: 'angry', eyeR: 3.1, iris: '#177060', spacing: 6.95, look: [0.6, 0.05], mouthW: 5, mouthY: 4.7, teeth: true });
  hoseArm(c, -7, -3.3, -12.2, 0.3 + step * 2.9, { bend: 0.26, hand: GLOVE, handR: 3.05 });
});

// A tomato-shaped kitchen timer with two brass bells, a swinging clapper,
// an enamel dial and a red sweep hand forever about to ring.
enemySprite('timer', 84, 83, 55, (c, f) => {
  const { s, c: step } = cyc(f);
  legs(c, 0, 9.5, f, { len: 8.4, spread: 21, stride: 13, thick: 6.2, color: LIMB, shoe: '#342b47' });
  c.translate(0, -Math.abs(s) * 2.1);
  c.rotate(s * 0.055);
  for (const k of [-1, 1]) {
    const x = k * 25;
    hoseArm(c, k * 19, -6, x + k * 6, -3.2 - k * step * 6, { bend: 0.36 * k, thick: 4.6, handR: 5.7, hand: GLOVE, ink: 1.6 });
    const y = -3.2 - k * step * 6;
    for (let n = 0; n < 2; n++)
      line(
        c,
        [
          [x + k * (6 + n * 2.7), y - 1.6],
          [x + k * (6 + n * 2.4), y - 4.1],
        ],
        0.96,
        '#ba9497',
      );
    oval(c, x + k * 2.45, y + 2.55, 3.04, 2.2, GLOVE, 1.3, 0.4 * k);
  }
  c.save();
  c.translate(0, -29);
  c.rotate(step * 0.56);
  inkLine(
    c,
    [
      [0, 0],
      [0, -12.8],
    ],
    2.3,
    '#9b7890',
    false,
    1.4,
  );
  shape(c, (p) => roundRectPath(p, -5.1, -14.8, 10.2, 4.9, 1.5), { fill: brass(c, -14.8, 5), ink: 1.45, shadow: 'none' });
  c.restore();
  for (const k of [-1, 1]) {
    c.save();
    c.translate(k * 14, -31);
    c.rotate(k * 0.6 + 0.12 * step);
    inkLine(
      c,
      [
        [0, -6],
        [0, 9],
      ],
      2.6,
      '#a88376',
      false,
      1.4,
    );
    disc(c, 0, -8, 2.1, GOLD, 1.2);
    shape(
      c,
      (p) => {
        p.moveTo(-9, 0);
        p.bezierCurveTo(-8.3, -10.8, 8.3, -10.8, 9, 0);
        p.lineTo(10, 2.2);
        p.quadraticCurveTo(0, 4.6, -10, 2.2);
        p.closePath();
      },
      { fill: brass(c, -8, 12), shadow: '#c26410', shadowOffset: [-3, -1], ink: 1.8 },
    );
    line(
      c,
      [
        [-8, 0],
        [0, 1],
        [8, 0],
      ],
      1.1,
      '#ac400f',
      true,
    );
    glint(c, -3.3, -4.7, 2.6, 1, -0.5, 0.95);
    c.restore();
  }
  shape(c, (p) => ellipsePath(p, 0, -7.3, 24.2, 23.2), {
    fill: radial(c, -8, -20, 36, [
      [0, '#ffb04c'],
      [0.4, '#ff3b18'],
      [0.8, RED],
      [1, '#9b0d2f'],
    ]),
    ink: 2.35,
    shadow: '#92112a',
    shadowOffset: [-3, -4],
    gloss: [{ x: -18.5, y: -19.7, rx: 4.7, ry: 1.3, rot: -0.89, alpha: 0.82 }],
  });
  plate(
    c,
    [
      [-11.3, -27],
      [-7.5, -30],
      [-8, -34],
      [-2.2, -32.2],
      [0, -36],
      [2.8, -31.2],
      [8.6, -33],
      [7, -29],
      [11, -27.5],
      [5, -26],
      [1, -23],
      [-3, -26.5],
    ],
    '#369849',
    1.45,
  );
  line(
    c,
    [
      [-5, -29],
      [0, -29.4],
      [4, -27.6],
    ],
    1.5,
    '#b4e23f',
    true,
  );
  const x = 1.7,
    y = -6.6;
  disc(c, x, y, 18.55, brass(c, -24, 36), 1.7);
  disc(c, x, y, 16.3, '#fff0c8', 1.3);
  for (let i = 0; i < 24; i++) {
    const a = (TAU * i) / 24;
    const dx = Math.cos(a),
      dy = Math.sin(a);
    const length = i % 2 ? 1.2 : 2.6;
    line(
      c,
      [
        [x + dx * 15.3, y + dy * 15.3],
        [x + dx * (15.3 - length), y + dy * (15.3 - length)],
      ],
      i % 2 ? 0.72 : 1.45,
      i > 14 && i < 19 ? RED : INK,
    );
  }
  const a = -1.57 + s * 0.77;
  inkLine(
    c,
    [
      [x, y - 4.3],
      [x + Math.cos(a) * 13.2, y + Math.sin(a) * 13.2],
    ],
    2.2,
    RED,
    false,
    0.78,
  );
  disc(c, x, y - 4.5, 1.8, '#743340');
  face(c, x + 0.5, y - 0.3, {
    mood: 'angry',
    eyeR: 5.25,
    iris: '#b33b0b',
    spacing: 11.35,
    look: [0.55, 0.1],
    mouthW: 12,
    mouthY: 8,
    teeth: true,
    blush: '#ff886a',
  });
  if (step > 0) twinkle(c, -19, -37, 3.8);
  if (step < 0) twinkle(c, 15, -38, 3.8);
});

// The little motor carries a spinning, red-hot steel blade. The turning
// highlight and alternate upper/lower surfaces sell rotation in four poses.
thrower('lama', 70, 65, 48, (c, f, pose) => {
  const { s, c: step, ph } = cyc(f);
  legs(c, 0, 3.3, f, { len: 5.5, spread: 14, stride: 8.7, thick: 3.9, shoe: '#092d33' });
  c.translate(0, -Math.abs(s) * 1.6);
  c.rotate(pose ? (pose === 3 ? -0.14 : 0) : s * 0.082);
  steamCurl(c, -9, -28, 11, ph, 1.65, 0.85, '#fff7d1');
  steamCurl(c, 8, -27, 10, ph + 1.3, 1.4, 0.86, '#fff4d8');
  glow(c, 0, -20, 21, '#ff7218', 0.5);
  for (const k of [-1, 1]) {
    hoseArm(c, k * 10, -6, k * 19, -4 + step * k * 4, { bend: 0.45 * k, handR: 3.4, hand: '#ade277', thick: 3 });
    c.save();
    c.translate(k * 14, -21);
    c.rotate(k * 0.26);
    oval(c, 0, 0, 13, 2.1, 'rgba(255,200,75,.35)', 0);
    c.restore();
  }
  shape(c, (p) => roundRectPath(p, -12.5, -19.8, 25, 26, 6.6), {
    fill: vgrad(c, -19.8, 6, [
      [0, '#066855'],
      [0.47, '#27b962'],
      [1, '#b2d436'],
    ]),
    shadow: '#005449',
    shadowOffset: [-3, -3],
    ink: 1.9,
  });
  shape(c, (p) => roundRectPath(p, -13.7, -18.7, 27.4, 4.5, 2.1), {
    fill: '#8bc5c8',
    ink: 1.25,
    shadow: '#4b566c',
    shadowOffset: [-0.9, -1.5],
  });
  glint(c, -7, -17.4, 4.1, 0.54, 0, 1);
  line(
    c,
    [
      [-8, 2],
      [-2.6, 3],
      [6, 2.7],
    ],
    1.3,
    '#fce965',
    true,
  );
  face(c, 1, -7.5, { eyeR: 4.1, spacing: 9.1, iris: '#d22a21', mood: 'evil', look: [0.35, 0], mouthY: 6.8, mouthW: 7.6, teeth: true });
  inkLine(
    c,
    [
      [0, -18],
      [0, -25],
    ],
    4.1,
    '#83adc7',
    false,
    1.7,
  );
  // Jump from a hovering idle to two luminous arcs as the blades
  // spin up. A pair of bruised basil leaves ride the slipstream.
  if (pose) {
    for (const dir of [-1, 1]) {
      c.save();
      c.translate(0, -23);
      c.scale(dir, dir);
      c.strokeStyle = pose === 2 ? '#ffffb9' : '#ffb737';
      c.lineWidth = pose === 2 ? 3.55 : 2;
      c.beginPath();
      c.ellipse(0, 0, 28, 8, 0, -1.32, 1.13);
      c.stroke();
      const xx = pose === 1 ? 21 : pose === 2 ? 9 : 27;
      const yy = pose === 1 ? -5 : pose === 2 ? -7 : -4;
      oval(c, xx, yy, 5.3, 2.7, '#63be35', 1.1);
      glint(c, xx, yy - 1, 2.2, 0.48, 0.03);
      c.restore();
    }
  }
  // Four poses in a half-turn: the two tips are interchangeable.
  const a = ((f + 0.15) * Math.PI) / 4;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(0, -23);
    const reach = side * Math.cos(a);
    const depth = side * Math.sin(a);
    c.scale(reach < 0 ? -1 : 1, 1);
    const tip = 5.5 + 22.4 * Math.abs(reach);
    const lift = depth * 5.2;
    shape(
      c,
      (p) => {
        p.moveTo(0, -1.4);
        p.lineTo(tip * 0.55, lift - 3);
        p.lineTo(tip, lift - 7.9);
        p.quadraticCurveTo(tip - 0.8, lift + 2, tip * 0.76, lift + 2.6);
        p.lineTo(0, 1.7);
        p.closePath();
      },
      {
        fill: vgrad(c, lift - 6, lift + 3, [
          [0, '#fff8c6'],
          [0.5, '#ffae22'],
          [0.78, '#f5361e'],
          [1, '#9e1120'],
        ]),
        ink: 1.55,
        shadow: 'none',
      },
    );
    line(
      c,
      [
        [tip * 0.5, lift - 1.6],
        [tip * 0.8, lift - 3.8],
      ],
      1.25,
      '#ffffff',
    );
    c.restore();
  }
  disc(c, 0, -23, 4.3, brass(c, -27, 8), 1.4);
  line(
    c,
    [
      [-1.6, -24.3],
      [1.6, -21.7],
    ],
    1.1,
    INK,
  );
  windUp(c, 0, -23, pose, '#f73619');
  if (f % 2 === 0) twinkle(c, 12 * step, -24, 3.1, '#fffadc');
});

danger('proj.e_basilico', 14, (c) => {
  shape(
    c,
    (p) => {
      p.moveTo(-7, 2);
      p.quadraticCurveTo(-7.3, -7.5, 7.5, -2.7);
      p.quadraticCurveTo(3.2, 8.7, -7, 2);
      p.closePath();
    },
    { fill: '#aada32', ink: 1.05, shadow: '#147744', shadowOffset: [-1, -2.8] },
  );
  line(
    c,
    [
      [-7.5, 2.5],
      [-1, 0],
      [4.6, -1.5],
    ],
    1.05,
    '#fff287',
    true,
  );
  line(
    c,
    [
      [-1, 0],
      [-2.8, -2.2],
    ],
    0.84,
    '#488238',
  );
  line(
    c,
    [
      [1, -0.42],
      [0, 2.5],
    ],
    0.76,
    '#e6f38b',
  );
  glint(c, -3, -2.1, 1.5, 0.58, -0.38, 0.9);
});
