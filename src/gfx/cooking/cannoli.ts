import type { Ctx, Sequence } from './studio';
import { sin, cos, tau, group, oval, pin, rect, stroke, glaze, ease, path, scatter, arc, shadow, spark, ramp, rain } from './studio';
import { bowl, bubbles, pan, sieve } from './vessels';
import { cut } from './pasta';
import { salt } from './ingredients';
import { dollop } from './tiramisu';
import { mix } from '../painter';

function pastry(c: Ctx, brown: number) {
  const edge = mix('#ba692a', '#783317', brown);
  path(
    c,
    'M-49 -22Q-42 -27 -36 -22L32 -24Q53 -28 54 -4Q55 19 44 24L-39 24Q-61 24 -61 0Q-61 -17 -49 -22Z',
    glaze(c, -23, 22, [mix('#ffefb9', '#d58131', brown), mix('#ffdf9a', '#f7a839', brown), mix('#da8c43', '#9c4014', brown)], true),
    2.8,
    edge,
  );
  path(c, 'M-22 -23 Q0 -15 5 -11Q12 12 33 23 M-15 -20Q10 -17 14 2', null, 2.4, edge);
  path(c, 'M-41 -17L-21 -18M-47 8L-35 16', null, 3.8, '#ffe294');
  scatter(
    43,
    0,
    0,
    46,
    22,
    (x, y, i, a) => {
      const r = (2.7 + 2 * a) * brown;
      if (r > 0) {
        oval(c, x, y, r, r * 0.79, i % 3 ? '#d57c2c' : '#ad4e19', 0.85, edge);
        oval(c, x - 0.5, y - 0.95, r * 0.72, r * 0.3, '#ffd768');
      }
    },
    543,
  );
  oval(c, 48, 1, 11, 23, edge, 2.6, '#6a2910');
  path(c, 'M41 -11Q48 -25 52 -17', null, 3, '#ffb448');
}
function tube(c: Ctx) {
  rect(c, -83, -15, 163, 30, 7, glaze(c, -14, 15, ['#65798b', '#fdffff', '#96aeb8', '#40516a'], true), 2.4);
  oval(c, 78, 0, 7.3, 15, '#2d3449', 3.3, '#94b1c8');
  oval(c, 78, 0, 5, 12, '#273752');
}
function wrap(c: Ctx, t: number) {
  shadow(c, 130, 132, 90, 16);
  const a = ease(t, 0.06, 0.92);
  group(c, 130, 82 + 24 * a, -0.14, () => {
    group(
      c,
      0,
      0,
      0,
      () => {
        path(c, 'M-63 7L-12 -37Q0 -46 15 -37L63 7L15 51Q0 62 -13 51Z', '#ffe0a2', 2.4, '#a95920');
        path(c, 'M-48 12L-11 45Q0 54 13 43', null, 4, '#ffefb5');
      },
      1,
      1 - a * 0.79,
    );
    tube(c);
    group(c, 0, 0, 0, () => pastry(c, 0), 1, 0.25 + 0.75 * a);
    oval(c, 49, 1, 9, 16, '#9bacc1', 1.8);
    rect(c, 47, -13, 28, 26, 6, glaze(c, -13, 13, ['#536373', '#f5fcf3', '#8d9eb0'], true), 0);
    oval(c, 75, 0, 4.2, 12, '#263143', 1.6);
  });
}
function fry(c: Ctx, t: number) {
  pan(c, t, () => {
    oval(c, 117, 99, 77, 24, '#ed991e', 1.9, '#a64313');
    for (let i = 0; i < 2; i++) {
      const px = 110 + i * 16,
        py = 79 + i * 25;
      group(
        c,
        px,
        py + 3 * sin(i + t * 21),
        -0.06 + 0.055 * i,
        () => {
          tube(c);
          pastry(c, ease(t, 0.03, 0.87));
          oval(c, 49, 1, 8, 15, '#8e9ba8', 1.7);
        },
        0.72,
      );
    }
    bubbles(c, t, 117, 100, 64, 16, 24);
  });
}

function drain(c: Ctx, t: number, sweeten = false) {
  shadow(c, 130, 150, 78, 13);
  path(c, 'M58 115Q65 166 130 158Q195 166 202 115Z', glaze(c, 60, 200, ['#6090b3', '#e5f7ea', '#9abee1', '#447ba0']), 3);
  oval(c, 130, 115, 72, 24, '#fff2d6', 3);
  oval(c, 130, 115, 65, 18, '#305589', 2);
  oval(c, 130, 118, 60 * ease(t, 0.01, 0.75), 13 * ease(t, 0.01, 0.75), sweeten ? '#fff5cd' : '#fff3ac');
  for (let i = 0; i < 3; i++) {
    const u = (t * 2 + i * 0.45) % 1;
    const px = 113 + 17 * i;
    if (sweeten)
      stroke(
        c,
        [
          [px, 100],
          [px, 112 + u * 7],
        ],
        6.5,
        '#fffadc',
        1.4,
        '#b48443',
      );
    else pin(c, px, 98 + 22 * u * u, 3.6, '#fffbc4', 1.2);
  }
  sieve(
    c,
    127,
    62,
    () => {
      const k = 1 - ease(t, 0, 0.98) * (sweeten ? 0.45 : 0.21);
      for (let i = 0; i < 3; i++) dollop(c, -27 + 27 * i, 5, (i === 1 ? 1.18 : 0.91) * k);
      if (sweeten) salt(c, t * 1.7, 0, -12, 48, 39, -53);
    },
    1.04,
  );
}
function chips(c: Ctx, t: number) {
  bowl(c, () => {
    dollop(c, 99, 94, 1.3);
    dollop(c, 152, 91, 1.4);
    oval(c, 128, 95, 67, 13, '#fff8df');
    rain(
      t * 1.69,
      23,
      [100, 18],
      [130, 85],
      55,
      16,
      (x, y, i, a) => {
        const fold = arc(t, 0.4, 1);
        const dir = cos(i * 4.18);
        group(c, x + fold * dir * 13, y + fold * dir * 7, a * 4 + fold * 1.45, () => {
          path(c, 'M-5 3L-2 -5L4 -3L5 3L0 6Z', '#54251b', 1.6, '#270e0a');
          stroke(
            c,
            [
              [-2, -1],
              [0, -3],
            ],
            1.9,
            '#ab6544',
          );
        });
      },
      53,
    );
    if (t > 0.36) {
      const q = ramp(t, 0.36, 1);
      const x = 130 + 38 * cos(q * tau);
      group(
        c,
        x,
        93 + 9 * sin(q * tau),
        0.65 + 0.26 * sin(tau * q),
        () => {
          rect(c, -5, -89, 10, 75, 5, '#cf8034', 2.6);
          rect(c, -16, -36, 32, 38, 7, '#e73527', 2.6);
          path(c, 'M-15 -13Q-5 -3 13 -15L16 0Q-10 12 -15 -3Z', '#fff2c6', 1.6, '#bd824c');
          oval(c, -5, -5, 4, 3.3, '#43211b');
          stroke(
            c,
            [
              [-10, -29],
              [6, -29],
            ],
            2,
            '#ffaf84',
          );
        },
        0.91,
      );
    }
  });
}

function nuts(c: Ctx, x: number, y: number, n: number) {
  scatter(
    n,
    x,
    y,
    13,
    16,
    (x, y, i, a) => {
      group(c, x, y, 5 * a, () => rect(c, -3.6, -2.5, 7.2, 5, 1.3, i % 2 ? '#75a32f' : '#c3d44a', 1.2, '#475816'));
    },
    13,
  );
}
function filling(c: Ctx, x: number, k: number, pistachio = false) {
  if (k <= 0) return;
  group(
    c,
    x,
    0,
    0,
    () => {
      oval(c, 0, 0, 17, 17, '#fff9e9', 2.3, '#8f5924');
      for (let i = 0; i < 6; i++) oval(c, 10 * sin(i * 1.04), 11 * cos(i * 1.04), 7, 8, i % 2 ? '#ffe5b6' : '#fffcec');
      for (const [x, y] of [
        [-11, 4],
        [4, -9],
        [6, 8],
      ])
        oval(c, x, y, 3.6, 3.2, '#533027', 1.3);
      if (pistachio) nuts(c, 0, 0, 17);
    },
    k,
  );
}
function peel(c: Ctx, t: number) {
  if (t > 0)
    group(c, 0, -29 * ease(t, 0.88, 0), 0, () => {
      path(c, 'M-26 -21Q-13 -45 15 -29L27 -24L27 -18Q-1 -33 -23 -16Z', '#f46714', 2.2, '#a73a09');
      path(c, 'M-20 -24Q-4 -36 16 -25', null, 2.45, '#ffc549');
    });
}
function pipingBag(c: Ctx, x: number, side: number, squeeze: number) {
  group(
    c,
    x,
    -3,
    -1.16 * side,
    () => {
      path(c, 'M6 -5L62 -23L76 -17Q87 -4 75 13L62 21L6 5Z', glaze(c, -20, 17, ['#adc4d0', '#ffffe9', '#d7ecdf', '#86acbc'], true), 2.8);
      path(c, 'M72 -6L93 -18Q99 -10 95 14L74 7Z', '#e7faef', 2.4);
      rect(c, 72, -10, 8, 19, 3, '#c52b27', 2);
      path(c, 'M-1 -3L17 -10L17 10L-1 3Z', '#9fb3be', 2.5);
      stroke(
        c,
        [
          [23, -5],
          [61, -14],
        ],
        3.1,
        '#ffffff',
      );
    },
    side * 0.7,
    0.7 - 0.14 * squeeze,
  );
}
function pipe(c: Ctx, t: number) {
  shadow(c, 130, 142, 92, 13);
  const side = t < 0.44 ? -1 : 1;
  const q = ramp(t, side === -1 ? 0 : 0.44, side === -1 ? 0.42 : 0.82);
  group(
    c,
    130,
    107,
    -0.08,
    () => {
      filling(c, -55, ease(t, 0.06, 0.4));
      pastry(c, 1);
      filling(c, 54, ease(t, 0.44, 0.74));
      if (t < 0.82) pipingBag(c, (66 - 10 * arc(q, 0, 1)) * side, side, q);
      peel(c, ramp(t, 0.77, 0.99));
    },
    1.16,
  );
}
function finish(c: Ctx, t: number) {
  shadow(c, 130, 149, 97, 11);
  const u = ramp(t, 0, 0.82);
  const flip = -0.71 * sin(u * tau);
  for (const s of [-1, 1]) {
    const x = 130 + 67 * s;
    oval(c, x, 141, 42, 12, '#de9d37', 2.7);
    oval(c, x, 137, 42, 11, '#ffd37e', 2.5);
    scatter(32, x, 133, 35, 8, (x, y, i, a) => rect(c, x, y, 7, 4, 1.3, i % 2 ? '#75a32f' : '#bbdf45', 1.04, '#374f21'));
  }
  group(
    c,
    130,
    74 + 16 * sin(u * tau) ** 2,
    flip,
    () => {
      filling(c, -55, 1, u > 0.23);
      pastry(c, 1);
      filling(c, 54, 1, u > 0.73);
      peel(c, 1);
    },
    1.14,
  );
  if (t > 0.84) spark(c, 194, 41, ramp(t, 0.84, 1));
}
export const cannoli: Sequence = {
  scorza: (c, t) => cut(c, t, wrap, fry, 0.46),
  ricotta: (c, t) => drain(c, t),
  zucchero: (c, t) => drain(c, t, true),
  cioccolato: chips,
  canditi: pipe,
  pistacchio: finish,
};
