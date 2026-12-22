import {
  type Ctx,
  type Pt,
  abs,
  sin,
  cos,
  tau,
  group,
  oval,
  pin,
  rect,
  stroke,
  glaze,
  ease,
  fade,
  path,
  rain,
  scatter,
  arc,
} from './studio';
import { mix } from '../painter';

export function palms(c: Ctx, x: number, y: number, side: number, squeeze: number) {
  group(
    c,
    x,
    y,
    0.2 * side,
    () => {
      path(c, 'M-12 -14Q-29 -32 -23 -40L-5 -54Q15 -56 21 -27L13 -12Z', '#fffbea', 3);
      stroke(
        c,
        [
          [-25, -40],
          [13, -48],
        ],
        6,
        '#168260',
      );
      stroke(
        c,
        [
          [-22, -31],
          [17, -40],
        ],
        5,
        '#dc4529',
      );
      rect(c, -17, -32, 37, 14, 5, '#fdf5db', 2.8);
      path(c, 'M-14 -18Q-19 -3 -20 11L-11 20L11 18Q25 6 16 -18Q7 -23 -14 -18Z', '#ffbf83', 2.8);
      path(c, 'M14 -10Q23 -5 16 15L1 14L-5 -1Z', '#ec8c55', 0);
      for (let i = 0; i < 4; i++) {
        group(c, 12 - 9 * i, 4, 0.02 * i, () => {
          rect(c, -5, -6, 10, 20 + 6 * sin(1.05 * i) - squeeze * 4, 5, '#ffbf83', 2.3);
          stroke(
            c,
            [
              [-2, 1],
              [-2, 7],
            ],
            2,
            '#ffdfaa',
          );
        });
      }
      path(c, 'M-13 -13 Q-33 -5 -35 9 Q-31 16 -24 11L-13 3', '#ffbf83', 2.7);
      stroke(
        c,
        [
          [-14, -9],
          [11, -8],
        ],
        6,
        '#ffbf83',
      );
      stroke(
        c,
        [
          [-21, -2],
          [-29, 6],
        ],
        2.6,
        '#ffe4be',
      );
    },
    side * 0.89,
    0.89,
  );
}

export function leaf(c: Ctx, x: number, y: number, a: number, k = 1) {
  group(
    c,
    x,
    y,
    a,
    () => {
      path(c, 'M-15 3 C-12 -11 0 -12 16 -5 Q6 13 -15 3Z', '#279347', 2.4, '#193d20');
      path(c, 'M-14 3Q-7 -10 8 -6Q-3 -5 -14 3Z', '#97d93b', 0);
      path(c, 'M-17 5Q-4 -1 9 -3M-5 0L-3 -5M-2 -1L4 3', null, 1.9, '#b4e860');
    },
    k,
  );
}

export function clove(c: Ctx, x: number, y: number, a: number, k = 1) {
  group(
    c,
    x,
    y,
    a,
    () => {
      path(c, 'M-13 0Q-12 -8 -2 -6Q6 -4 13 -8Q11 2 3 6Q-11 13 -13 0Z', '#fff2c4', 2.4);
      path(c, 'M-11 2Q-9 10 3 4L9 -2 Q-2 2 -11 2Z', '#e7b266', 0);
      oval(c, -4, -3, 6, 1.8, '#fffef2');
      stroke(
        c,
        [
          [-13, -2],
          [-11, 4],
        ],
        3,
        '#c0763d',
        1,
      );
    },
    k,
  );
}

export function shakeChilli(c: Ctx, t: number, x = 117, y = 99, n = 15) {
  rain(
    t,
    n,
    [x - 25, 17],
    [x, y],
    58,
    19,
    (dx, dy, i, a, u) => {
      group(
        c,
        dx,
        dy,
        6 * a + u * 5,
        () => {
          oval(c, 0, 0, 6, 3.8, '#f44721', 1.8, '#812014');
          oval(c, 0, 0, 2.1, 1.7, '#ffb735');
          if (i % 2 === 0) oval(c, -2, 1, 1.2, 0.9, '#fff4aa');
        },
        0.9 + a * 0.28,
      );
    },
    23,
  );
}

export function lardons(c: Ctx, t: number, crisp: number, x = 117, y = 99, k = 1, n = 13) {
  const warm = mix('#ec8e76', '#b83814', crisp);
  const fat = mix('#ffe0bd', '#ffad54', crisp);
  scatter(
    n,
    x,
    y,
    60,
    17,
    (dx, dy, i, a) => {
      const b = arc((3 * t + i * 0.37) % 1, 0, 0.53);
      group(
        c,
        dx,
        dy - b * 3,
        a * 2.7 + 0.05 * b,
        () => {
          rect(c, -12, -4.5, 24, 10, 3.2, warm, 2.1, '#812d18');
          stroke(
            c,
            [
              [-10, -2],
              [3, -1],
              [9, -1.7],
            ],
            3,
            fat,
          );
          stroke(
            c,
            [
              [-6, 2],
              [8, 3],
            ],
            1.2,
            '#802619',
          );
          oval(c, -4, -2, 3, 1.3, '#ffefad');
        },
        k * (0.95 + 0.16 * a),
      );
    },
    75,
  );
}

/** There is no text in the films. Vessel colour, bottle label and the
 * visible liquid distinguish olive oil from wine, sugared coffee etc. */
export function bottle(c: Ctx, t: number, to: Pt, kind: 'oil' | 'vino' | 'red', sweep = 0) {
  const [x, y] = to;
  const oil = kind === 'oil';
  const red = kind === 'red';
  const shine = oil ? '#fff9a6' : red ? '#fc8072' : '#fffee6';
  const liquid = oil ? '#ffcd26' : red ? '#b13138' : '#ffdf87';
  const active = ease(t, 0, 0.16) * ease(t, 1, 0.84);
  const move = sweep * 0.6 * sin((t - 0.1) * tau);
  const px = x + move + 20 * (1 - active),
    py = 62 - 14 * active - 3 * sin(t * 9);
  const flow = ease(t, 0.1, 0.22) * ease(t, 0.93, 0.8);
  const ax = x + sweep * sin((t - 0.14) * tau);
  const ay = y + sweep * 0.14 * sin(t * tau * 2);
  if (flow > 0) {
    oval(c, ax, ay, 12 * flow, 5 * flow, shine);
    stroke(
      c,
      [
        [px, py],
        [px - 4, py + 10],
        [ax, ay],
      ],
      5.8 * flow,
      liquid,
      1,
      '#874211',
    );
    stroke(
      c,
      [
        [px - 2, py],
        [px - 5, py + 10],
        [ax - 1, ay],
      ],
      1.8 * flow,
      shine,
    );
    for (let i = 0; i < 5; i++) {
      const u = (t * 4 + 0.41 * i) % 1;
      pin(c, ax + (i - 2) * 9 * u, ay - arc(u, 0, 1) * 11, 1.8 * flow, liquid, 0.6);
    }
  }
  group(
    c,
    px,
    py,
    -0.51 + 0.25 * active,
    () => {
      const glass = red ? ['#391730', '#a83a4b', '#591530'] : oil ? ['#264119', '#96b729', '#3c5a1f'] : ['#164f41', '#a1b955', '#336355'];
      path(
        c,
        'M2 -6L22 -6Q28 -6 33 -13Q38 -19 47 -19L80 -19Q86 -19 86 -14L86 14Q86 19 80 19L47 19Q37 19 33 13Q28 6 22 6L2 6Z',
        glaze(c, -18, 18, glass, true),
        3,
      );
      rect(c, -2, -7.5, 7, 15, 2, '#f3bb52', 1.9);
      rect(c, 43, -18.5, 31, 37, 2, '#fff4cb', 2.1);
      stroke(
        c,
        [
          [47, -5],
          [47, 7],
        ],
        2,
        '#d7a24f',
      );
      if (oil) {
        leaf(c, 58, -4, 0.56, 0.63);
        oval(c, 60, 5, 7, 4.6, '#4e7e22', 1.5);
      } else {
        for (const [u, v] of [
          [56, -5],
          [56, 5],
          [63, 0],
          [64, -7],
          [69, 0],
        ])
          pin(c, u, v, 4, '#984269', 0.9);
      }
      stroke(
        c,
        [
          [9, -3],
          [25, -3],
          [38, -14],
        ],
        2.6,
        '#eeffb59c',
      );
      stroke(
        c,
        [
          [50, -14],
          [73, -14],
        ],
        2.6,
        '#ffffffcd',
      );
    },
    0.94,
  );
}

export function mill(c: Ctx, t: number, to: Pt) {
  const x = to[0] + sin(12 * t) * 9;
  const twist = sin(t * tau * 4);
  rain(
    t,
    44,
    [x, 55],
    to,
    56,
    17,
    (dx, dy, i, a) => {
      oval(c, dx, dy, 2.85 + a, 2.25, '#392521', 1.25, '#140c08', a * 6);
      oval(c, dx - 0.88, dy - 1, 1.18, 0.86, '#ab8374');
    },
    13,
  );
  group(
    c,
    x,
    48,
    0.2 + 0.13 * twist,
    () => {
      const wood = glaze(c, -15, 15, ['#6d311e', '#fac478', '#cd673b', '#7b321c']);
      path(c, 'M-15 0Q-15 -8 -11 -12Q-5 -19 -12 -30H12Q5 -19 11 -12Q15 -8 15 0Z', wood, 2.7);
      rect(c, -16, -6, 32, 8, 4, wood);
      rect(c, -13, -31, 26, 7, 3, '#ffc460', 1.9);
      group(c, 0, -36, -0.09 * twist, () => {
        oval(c, 0, 0, 16, 11, wood, 2.7);
        pin(c, 0, -10, 3.8, '#ffc457');
        oval(c, -5 + twist * 7, -2, 4, 5, '#fff4b286');
        stroke(
          c,
          [
            [twist * 10, -10],
            [twist * 11 + 2, 8],
          ],
          1.8,
          '#51221d',
        );
      });
    },
    0.79,
  );
}

export function grate(c: Ctx, t: number, to: Pt, amount = 58, tool = true) {
  const [x] = to;
  const row = abs(sin(t * tau * 2));
  rain(
    t,
    amount,
    [x, 44],
    to,
    61,
    17,
    (dx, dy, i, a, q) => {
      const h = a * 5 + q * 6;
      stroke(
        c,
        [
          [dx - 3 * cos(h), dy - 2 * sin(h)],
          [dx + 3 * cos(h), dy + 2 * sin(h)],
        ],
        2.65,
        i % 3 ? '#fffade' : '#ffdfa1',
        0.58,
        '#b58449',
      );
    },
    47,
  );
  if (!tool) return;
  group(c, x, 40, -0.28, () => {
    rect(c, 28, -5, 50, 12, 5, '#842d1b', 2.5);
    stroke(
      c,
      [
        [47, -1],
        [70, -1],
      ],
      2.5,
      '#d06c30',
    );
    rect(c, -43, -9, 91, 21, 5, glaze(c, -8, 12, ['#849597', '#f4f7ed', '#8096a7'], true), 2.6);
    for (let p = -36; p < 40; p += 9) {
      oval(c, p, -3, 2.7, 1.5, '#455467');
      oval(c, p + 3, 4, 2.7, 1.5, '#455467');
    }
    group(c, 13 - 35 * row, -11, -0.07, () => {
      path(c, 'M-25 0Q-23 -22 -12 -24L21 -17L24 0Z', '#ffe693', 2.6);
      path(c, 'M-25 0Q-22 -23 -12 -24L-7 -23Q-15 -16 -14 0Z', '#df9339', 1.7, '#9b521e');
      stroke(
        c,
        [
          [-9, -19],
          [15, -14],
        ],
        2.8,
        '#fffad0',
      );
      oval(c, 3, -8, 3, 2.4, '#e3ac47');
      oval(c, 13, -4, 2, 1.7, '#e3ac47');
    });
  });
}

export function salt(c: Ctx, t: number, x: number, y: number, n = 50, rx = 47, fromY = 12) {
  rain(
    t,
    n,
    [x - 15, fromY],
    [x, y],
    rx,
    17,
    (dx, dy, i, a) => {
      group(c, dx, dy, 3 * a, () => rect(c, -1.8, -1.5, 3.6, 3, 0.6, '#fffde9', 0.8, '#b79566'));
    },
    35,
  );
}

export function herbs(c: Ctx, t: number, x: number, y: number, parsley = false) {
  rain(
    t,
    parsley ? 22 : 6,
    [x + 7, 24],
    [x, y],
    58,
    17,
    (dx, dy, i, a, s) => {
      const spin = a * 5 + sin(Math.PI * s) * 2.5;
      if (!parsley) leaf(c, dx, dy, spin, 0.96 + a * 0.28);
      else
        group(
          c,
          dx,
          dy,
          spin,
          () => {
            path(c, 'M-6 2Q-7 -5 -3 -4L-1 -2L0 -6Q5 -7 4 -1Q10 -2 6 3L1 3L-2 6Z', i % 2 ? '#4ca22d' : '#80c52b', 1.7, '#25491e');
          },
          0.85,
        );
    },
    60,
  );
}

export function tomatoes(c: Ctx, t: number, x: number, y: number, k = 1) {
  const sauce = ease(t, 0.04, 0.86);
  if (!sauce) return;
  fade(c, 0.85 + sauce * 0.15, () => {
    oval(c, x, y, (22 + 49 * sauce) * k, (5 + 16 * sauce) * k, '#d7321e', 1.5, '#921e14');
    scatter(
      30,
      x,
      y,
      61 * sauce * k,
      16 * sauce * k,
      (dx, dy, i, a) => {
        group(c, dx, dy, a * 3, () => {
          rect(c, -7, -3.5, 14, 7, 3, i % 2 ? '#f85e27' : '#af1c10', 0);
          oval(c, -3, -1, 2.6, 1, '#ffab3a');
        });
      },
      507,
    );
  });
}
