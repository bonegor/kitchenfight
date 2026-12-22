/** Backstage at the opera. Shared gesture timing and tailoring for the
 * visiting bosses. Props move with poses, missiles use simulation positions. */
import { type Ctx, type Fill, brow, eye, glint, inkLine, legs, light, shade } from '../painter';
import { registerBoss } from './bosses_a';
import { band, bead, etch, mask, oval, paint, pose, star } from './maiolica';

export interface Act {
  f: number;
  s: number;
  b: number;
  rage: boolean;
  wind: boolean;
  hit: boolean;
}

export function role(id: string, w: number, top: number, bottom: number, draw: (c: Ctx, a: Act) => void, off = 0) {
  registerBoss(id, w, top + bottom, w / 2 - off, top, (c, f, action, rage) => {
    const wind = action === 'windup',
      hit = action === 'attack';
    const s = wind ? -0.8 : hit ? 1 : [0, 1, 0, -1][f];
    const b = wind ? 1 : hit ? -1 : [-1, 0, 1, 0][f];
    draw(c, { f, s, b, rage, wind, hit });
  });
}

export const gold = '#ffbf20',
  ruby = '#d62339',
  milk = '#fff3d8',
  ice = '#78def9',
  plum = '#713665',
  jade = '#128074';
export function metal(c: Ctx, y: number, h: number) {
  return band(c, '#ffce37', '#dc720f', y, h, 0.4);
}

export function brooch(c: Ctx, x: number, y: number, r: number, gem: string) {
  bead(c, x, y, r, gold, 2.4);
  const p = new Path2D();
  p.moveTo(x, y - 0.78 * r);
  p.lineTo(x + 0.58 * r, y);
  p.lineTo(x, y + 0.78 * r);
  p.lineTo(x - 0.58 * r, y);
  p.closePath();
  paint(c, p, band(c, gem, shade(gem, 0.44), y - r, 2 * r), 1.65);
  star(c, x - 0.14 * r, y - 0.24 * r, 0.35 * r);
}

export function step(c: Ctx, a: Act, shoe: string, base = 41, spread = 38) {
  legs(c, 0, base - 21, a.hit ? 1 : a.wind ? 0 : a.f, {
    len: 20,
    spread,
    stride: a.hit ? 22 : 12,
    thick: 8,
    color: shade(shoe, 0.33),
    shoe,
  });
}

export function sleeve(c: Ctx, x: number, y: number, color: string, startY = 3, startX = 29) {
  const d = Math.sign(x);
  inkLine(
    c,
    [
      [d * startX, startY],
      [x * 0.91, (y + startY) * 0.5 + 10],
      [x, y],
    ],
    8,
    color,
    true,
    2.8,
  );
  pose(c, x - d * 3, y + 5, d * 0.54, () => {
    oval(c, 0, 0, 10.1, 5.3, metal(c, -5, 10), 2.4);
  });
}

export function fist(c: Ctx, x: number, y: number, color = milk, angle = 0) {
  const side = Math.sign(x);
  pose(
    c,
    x,
    y,
    angle,
    () => {
      paint(c, 'M-10 -2Q-10 -9 -5 -9H6Q12 -9 11 1Q11 10 5 10H-4Q-12 9 -10 -2Z', band(c, color, shade(color, 0.2), -8, 18), 2.7);
      etch(c, 'M2 3Q4 6 3 8M7 2V6', 1.45, shade(color, 0.56));
      oval(c, -6.5, -2, 6, 4.7, color, 2.2, -0.55);
      glint(c, 2, -5, 3, 1.2);
    },
    side,
    1,
  );
}

export function bow(c: Ctx, x: number, y: number, color: string, r = 1, gem = gold) {
  pose(
    c,
    x,
    y,
    0,
    () => {
      for (const d of [-1, 1])
        pose(
          c,
          0,
          0,
          0,
          () => {
            paint(c, 'M0 0L6 19L12 16L18 17L6 0Z', shade(color, 0.09), 2);
            paint(c, 'M2 0Q19 -17 24 -7Q30 14 2 4Z', band(c, color, shade(color, 0.33), -9, 17), 2.3);
            etch(c, 'M7 0L17 -2', 1.9, shade(color, 0.4));
            glint(c, 18, -6, 3, 1, -0.3);
          },
          d,
          1,
        );
      bead(c, 0, 0, 6.4, gem, 2);
    },
    r,
  );
}

export function twirl(c: Ctx, x: number, y: number, a: Act, color = '#5c2316', scale = 1) {
  for (const d of [-1, 1])
    pose(
      c,
      x,
      y,
      (a.hit ? -0.22 : a.wind ? 0.12 : a.b * 0.049) * d,
      () => {
        paint(
          c,
          'M-1 0C11 -17 17 10 28 -5Q30 -11 24 -9C32 -17 36 -8 30 -1C23 10 5 8 -1 0Z',
          band(c, color, shade(color, 0.28), -9, 17),
          2.2,
        );
        etch(c, 'M4 -2Q9 -5 16 0', 1.5, light(color, 0.33));
      },
      d * scale,
      scale,
    );
}

type Look = 'diva' | 'crook' | 'sport' | 'arch' | 'sleepy';
/** Expressive eyes. The conductor opens her mouth on the downbeat. */
export function mug(c: Ctx, x: number, y: number, a: Act, style: Look, iris: string, scale = 1, lower = 0) {
  const diva = style === 'diva',
    sport = style === 'sport',
    arch = style === 'arch';
  const sleepy = style === 'sleepy' && !a.hit && !a.rage;
  pose(
    c,
    x,
    y,
    0,
    () => {
      for (const d of [-1, 1]) {
        const px = d * 13,
          py = arch && d < 0 ? -2 : 0;
        const r = arch && d < 0 ? 12.3 : 11.1;
        const slant = diva ? 0.22 : arch && d < 0 ? -0.14 : sport ? 0.5 : 0.31;
        const lid = sleepy ? 'half' : a.hit || (arch && d < 0 && !a.wind) ? 'none' : d < 0 ? 'angry-l' : 'angry-r';
        eye(c, px, py, r, {
          lid,
          look: [a.wind ? 0.12 : 0.32, a.wind ? -0.1 : 0.15],
          iris: a.rage ? '#fa5724' : iris,
          pupil: a.hit ? 0.32 : 0.45,
          sclera: a.rage ? '#fff1aa' : '#fffdf5',
          ink: 2.6,
        });
        if (diva) {
          pose(c, px, py, 0, () => etch(c, 'M6 -8Q12 -8 16 -14 M8 -4Q14 -4 17 -8', 3), d, 1);
          oval(c, d * 25, 10, 6, 3.2, '#f3726b');
        }
        brow(c, px, py - (a.hit ? 18 : a.wind ? 11 : 14), 20.5, -d * (slant + (a.rage ? 0.17 : 0)), diva ? 4.8 : 6.4);
        if (a.rage && !a.wind) star(c, px + 3, py + 1, 4.8, '#fffba5');
      }
      pose(
        c,
        1,
        21 + lower,
        a.hit ? 0.04 : -0.08,
        () => {
          const m = a.hit
            ? 'M-16 -5C-9 -14 15 -14 16 -5Q16 15 0 15Q-16 15 -16 -5Z'
            : a.wind
              ? 'M-17 1Q-7 -10 15 -3L17 4Q6 1 -12 7Z'
              : diva
                ? 'M-14 -4Q-4 -1 0 -4Q4 -2 14 -6Q6 19 -14 -4Z'
                : 'M-20 -7Q-2 -2 20 -7Q1 23 -20 -7Z';
          paint(c, m, '#57172c', 3.9);
          mask(c, m, () => {
            paint(c, a.wind ? 'M-19 -12H20V10H-19Z' : 'M-21 -12H21V-1Q1 3 -21 -1Z', milk, 1.2);
            for (let i = -2; i < 3; i++) pose(c, i * 7, 0, -0.07, () => etch(c, 'M0 -8V0', 0.9, '#ac8066'));
            if (a.wind) etch(c, 'M-17 2Q-4 -2 17 0', 1.4);
            else oval(c, 3, a.hit ? 12 : 9, 10, 5, '#fd6b79');
          });
          if (diva) etch(c, 'M-7 5Q-1 10 6 4', 2.5, ruby);
        },
        sport ? 1.06 : 1,
      );
    },
    scale,
  );
}

export function tails(c: Ctx, col: string, a: Act) {
  // Cape is cut in panels to leave a moving inner shadow.
  pose(
    c,
    -3,
    -13,
    a.s * 0.047,
    () => {
      const bright: Fill = band(c, col, shade(col, 0.3), -24, 76);
      paint(c, 'M-32 -22Q-60 -9 -67 49Q0 68 64 46Q61 -6 33 -23Z', bright, 3.6);
      paint(c, 'M-49 51Q-46 -1 -26 -7H19Q46 1 50 51Q0 69 -49 51Z', shade(col, 0.55), 2.6);
      etch(c, 'M-60 39L-56 16M52 24L54 37M-64 44Q0 63 61 42', 3, gold);
    },
    a.hit || a.rage ? 1.12 : 1,
    a.wind ? 0.94 : 1,
  );
}
