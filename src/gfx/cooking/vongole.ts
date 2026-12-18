import type { Ctx, Sequence } from './studio';
import { sin, cos, tau, group, oval, pin, rect, stroke, glaze, ease, fade, path, scatter, arc, shadow, steam, spark, ramp } from './studio';
import { bubbles, pan, sieve } from './vessels';
import { nest, cut } from './pasta';
import { herbs, bottle, shakeChilli } from './ingredients';
import { oil, garlic, warmOil } from './sugo';

function clam(c: Ctx, x: number, y: number, angle: number, scale: number, open = 0) {
  group(
    c,
    x,
    y,
    angle,
    () => {
      path(c, 'M-27 1Q-29 -12 -15 -15Q0 -20 17 -16Q33 -11 27 3 C20 25 -17 24 -27 1Z', '#867969', 2.7);
      oval(c, 0, 0, 26, 13, '#fff0d9', 2.5);
      oval(c, 0, -1, 22, 10, '#604252', 1.8);
      oval(c, 0, -1, 17, 7.6, '#ffb059', 1.6, '#783715');
      oval(c, 3, -4, 10, 3.8, '#fff396');
      group(
        c,
        0,
        -open * 15,
        0,
        () => {
          path(
            c,
            'M-27 2C-27 -20 -6 -24 7 -22Q24 -21 29 1C28 19 -23 20 -27 2Z',
            glaze(c, -20, 26, ['#513c47', '#c5b8a4', '#fff4d2', '#908679', '#55424c']),
            2.8,
          );
          path(c, 'M-24 4 Q0 16 26 3 M-23 -1Q3 10 25 -1M-19 -9Q0 2 22 -6', null, 2.4, '#745357');
          for (const i of [-2, -1, 0, 1, 2]) {
            stroke(
              c,
              [
                [i * 3, -18],
                [i * 10, 9 - i * i * 1.6],
              ],
              1.25,
              '#4e4442',
            );
          }
          stroke(
            c,
            [
              [-17, -10],
              [-13, -14],
              [-8, -16],
            ],
            3.8,
            '#fff9e0',
          );
          if (open > 0) {
            fade(c, open, () => {
              path(c, 'M-24 2Q-22 -13 1 -16Q22 -14 26 2Q3 15 -24 2Z', '#faf1de', 1.8);
              path(c, 'M-20 1Q-17 -10 1 -11Q15 -11 20 1Q5 -3 0 3Z', '#af9aa1', 0);
            });
          }
        },
        1,
        1 - 0.38 * open,
      );
    },
    scale,
  );
}
function brush(c: Ctx, t: number) {
  shadow(c, 132, 142, 88, 18);
  oval(c, 130, 133, 85, 24, '#81d8ec', 2.9, '#27688f');
  oval(c, 130, 130, 78, 22, '#bbf2f5');
  for (let i = 0; i < 5; i++) {
    const u = (t * 2 + i * 0.46) % 1;
    const px = 130 + (i - 2) * 31;
    pin(c, px, 130 - arc(u, 0, 1) * (i % 2 ? 75 : 65), 4.3 * sin(Math.PI * u), '#8ed8eb', 1.3);
  }
  clam(c, 130, 106, -0.08, 2.22);
  group(c, 128 + sin(t * tau * 3) * 37, 51, 0.24 * sin(t * tau * 3), () => {
    for (let i = -5; i <= 5; i++) {
      stroke(
        c,
        [
          [i * 6, -2],
          [i * 6 - 4 * cos(t * tau * 3), 19],
        ],
        4,
        '#f8e394',
        1.1,
        '#915425',
      );
    }
    rect(c, -38, -14, 76, 19, 7, '#eb8331', 3);
    stroke(
      c,
      [
        [-26, -8],
        [13, -8],
      ],
      3,
      '#ffdb85',
    );
    rect(c, -27, -25, 54, 13, 6, '#714233', 2.5);
  });
  const clean = ease(t, 0.05, 0.79);
  fade(c, 1 - clean, () => scatter(18, 130, 113, 50, 21, (x, y, i) => oval(c, x, y, 3, 2, i % 2 ? '#966b46' : '#504034'), 733));
  if (t > 0.6) spark(c, 81, 75, t);
}
function shells(c: Ctx, open: number, a = 0) {
  for (const [x, y, theta] of [
    [74, 84, -0.31],
    [128, 80, 0.11],
    [166, 87, 0.3],
    [103, 106, -0.08],
    [145, 107, 0.26],
  ]) {
    clam(c, x + a * sin(y) * 7, y - a * (33 + 8 * cos(x)), theta + 0.17 * a, 0.66, open);
  }
}
function coveredClams(c: Ctx, t: number) {
  pan(c, t, () => {
    oil(c, 1);
    if (t < 0.34) bottle(c, t / 0.34, [117, 96], 'vino');
    if (t > 0.29) {
      shells(c, ease(t, 0.57, 0.79));
      const lid = ease(t, 0.31, 0.52) * ease(t, 0.97, 0.72);
      fade(c, ease(t, 0.33, 0.41) * ease(t, 0.92, 0.79), () =>
        group(c, 117, 95 - (1 - lid) * 20, 0, () => {
          path(
            c,
            'M-85 0Q-75 -48 0 -49Q75 -48 85 0Q75 29 0 29Q-75 29 -85 0Z',
            glaze(c, -76, 70, ['#687579', '#e7fff7', '#96aeb8', '#657788']),
            3,
          );
          path(c, 'M-81 2Q-62 19 0 20Q62 19 82 2', null, 3, '#304852');
          rect(c, -11, -62, 22, 16, 6, '#51313c', 2.8);
          oval(c, 0, -60, 14, 6, '#ae4238', 2.4);
          path(c, 'M-68 -11Q-58 -30 -25 -34', null, 5.1, '#f7ffff');
        }),
      );
    }
    if (t > 0.37) steam(c, t, 45, 68, 0.76);
  });
}

function strain(c: Ctx, t: number) {
  pan(
    c,
    t,
    () => {
      oval(c, 117, 100, 67 * ease(t, 0.03, 0.87), 18 * ease(t, 0.03, 0.87), '#dcb760', 1, '#986024');
      for (let i = 0; i < 6; i++) {
        const q = (t * 2.7 + i * 0.42) % 1;
        pin(c, 83 + i * 13, 63 + 34 * q * q, 3.5 * (1 - q * 0.5), '#ffd77f', 1.2);
      }
      sieve(
        c,
        117,
        34,
        () => {
          oval(c, 0, 2, 56, 11, '#e7bf74');
          scatter(23, 0, 0, 41, 9, (x, y, i) => oval(c, x, y, 2, 1.8, '#8a521d'));
        },
        0.77,
      );
    },
    0,
  );
}
export const vongole: Sequence = {
  olio: warmOil,
  aglio: (c, t) => pan(c, t, () => garlic(c, t)),
  peperoncino: (c, t) =>
    pan(c, t, () => {
      garlic(c, 1);
      shakeChilli(c, t, 117, 96, 7);
    }),
  vongole: brush,
  vino: (c, t) => cut(c, t, coveredClams, strain, 0.68),
  spaghetti: (c, t) => {
    const a = arc(t, 0.08, 0.88);
    pan(
      c,
      t,
      () => {
        oval(c, 117, 99, 66, 21, '#dfa63c');
        nest(c, 117, 98, 'spaghetti', 'gold', a * 0.8);
        bubbles(c, t);
        fade(c, ease(t, 0.62, 0.86), () => shells(c, 1, a * 0.75));
      },
      1,
      t,
    );
  },
  prezzemolo: (c, t) => {
    pan(
      c,
      t,
      () => {
        nest(c, 117, 99, 'spaghetti', 'gold');
        shells(c, 1);
        herbs(c, ramp(t, 0.07, 0.94), 117, 97, true);
      },
      ease(t, 0.11, 0),
    );
  },
};
