import type { Ctx, Sequence } from './studio';
import {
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
  scatter,
  arc,
  shadow,
  steam,
  spark,
  ramp,
  rain,
} from './studio';
import { palms, bottle, clove, leaf, shakeChilli } from './ingredients';
import { cut } from './pasta';
import { mix } from '../painter';

type Pie = 'margherita' | 'marinara' | 'diavola';

function board(c: Ctx) {
  shadow(c, 130, 148, 104, 21);
  oval(c, 130, 111, 113, 54, glaze(c, 17, 243, ['#c67831', '#ffcd74', '#bc5d27', '#843820']), 3.4);
  oval(c, 130, 103, 114, 52, '#d68a3a', 3.3);
  oval(c, 130, 102, 108, 49, '#ffc471', 1.9, '#984516');
  oval(c, 130, 102, 104, 46, '#e39848', 1.5, '#a74e1d');
  for (let i = 0; i < 8; i++) {
    const a = sin(i * 1.6);
    const w = 55 + 40 * cos(i * 2);
    oval(c, 130 + a * 10, 74 + 8 * i, w, 2, '#bc6828');
  }
  path(c, 'M34 137 Q58 152 98 155 M124 157L153 157', null, 2.4, '#ffecad');
}
function dough(c: Ctx, h = 0) {
  const edge = mix('#ba692a', '#7f3015', h);
  const gold = mix('#fff1bd', '#f39a2e', h);
  const crust = mix('#efb666', '#b04b18', h);
  path(c, 'M31 98 C34 39 218 30 228 97 C241 170 21 164 31 98Z', crust, 3.2, edge);
  path(
    c,
    'M31 96Q32 72 69 60Q89 48 129 51Q166 47 198 65Q226 76 228 94Q233 112 202 124Q175 143 149 140Q105 147 73 135Q33 129 31 96Z',
    gold,
    3.4,
    edge,
  );
  oval(c, 130, 97, 82, 35, mix('#efd18c', '#ec8b38', h), 2, crust);
  oval(c, 130, 97, 75, 31, mix('#fff0b4', '#ffc44a', h));
  path(c, 'M41 94Q43 76 76 67M88 61Q102 56 119 58M134 56Q152 54 168 60M59 120Q73 129 90 130', null, 4.2, mix('#fffce5', '#ffdc7f', h));
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * tau;
    const dx = 130 + 90 * cos(a),
      dy = 96 + 39.4 * sin(a);
    const r = 1.6 + 1.1 * cos(i * 3);
    oval(c, dx, dy, r * (1 + h * 1.65), r * (0.64 + h * 0.51), mix('#e9b873', '#66200c', h), 0, undefined, 0.31 * cos(a));
    if (i % 4 === 0) oval(c, dx + 5, dy - 1, 1.8 + h, 1.5, mix('#ffc87b', '#8b2814', h));
  }
}

function stretch(c: Ctx, t: number) {
  board(c);
  const k = ease(t, 0.04, 0.86);
  const press = sin(t * tau * 2) ** 2;
  const rx = 0.58 + 0.41 * k + 0.016 * press;
  group(
    c,
    130,
    107 - 6 * k,
    0,
    () => {
      c.translate(-130, -98);
      dough(c);
    },
    rx,
    0.75 + 0.25 * k,
  );
  for (const s of [-1, 1]) {
    palms(c, 130 + s * (30 + 42 * k), 83 + 11 * press - 20 * ease(t, 0.83, 1), s, press);
  }
  scatter(32, 130, 110, 101, 39, (x, y, i) => {
    if (Math.abs(x - 130) > 96 * rx || y > 136) oval(c, x, y, i % 2 ? 1.8 : 2.6, 1.4, '#fff9d8');
  });
}

function salsa(c: Ctx, t = 1) {
  const a = ease(t, 0.04, 0.91);
  const end = tau * 2.35 * a;
  oval(c, 130, 97, 13 + a * 65, 7 + a * 27, '#c92514', 1.8, '#932412');
  c.beginPath();
  c.moveTo(130, 97);
  const pt = (angle: number): [number, number] => [130 + cos(angle) * angle * 4.4, 97 + sin(angle) * angle * 1.7];
  for (let i = 0; i <= end; i += 0.13) c.lineTo(...pt(i));
  c.lineWidth = 11;
  c.strokeStyle = '#ee4921';
  c.stroke();
  c.lineWidth = 1.9;
  c.strokeStyle = '#ff892c';
  c.stroke();
  scatter(34, 130, 97, 65 * a, 27 * a, (x, y, i) => oval(c, x, y, 3.1, 1.5, i % 3 ? '#a92012' : '#ffb03a'));
  if (t < 1) {
    const [x, y] = pt(end);
    group(
      c,
      x,
      y,
      0.59 + 0.14 * sin(end),
      () => {
        // Back of the spoon moves the raw crushed tomatoes from the centre out.
        rect(c, -5, -81, 10, 71, 5, '#ac632d', 2.6);
        stroke(
          c,
          [
            [-2, -72],
            [-2, -32],
          ],
          2.5,
          '#ffca73',
        );
        oval(c, 0, -8, 15, 20, glaze(c, -15, 15, ['#4a6070', '#f9fcff', '#aec1c5', '#607989']), 2.8);
        oval(c, 0, -9, 10, 15, '#aa271c', 1.9, '#6b230c');
        oval(c, -3, -12, 5, 3, '#ff7341');
      },
      0.89,
    );
  }
}
function spreadTomato(c: Ctx, t: number) {
  board(c);
  dough(c);
  salsa(c, t);
}

function mozzarella(c: Ctx, t: number, heat = 0) {
  rain(
    t,
    10,
    [130, 21],
    [130, 96],
    69,
    27,
    (x, y, i, a, u) => {
      group(
        c,
        x,
        y,
        a * 0.91 + arc(u, 0, 1) * 1.47,
        () => {
          path(c, 'M-14 3Q-14 -6 -7 -6Q0 -11 9 -5Q15 -5 13 3Q10 10 -3 8Q-12 9 -14 3Z', mix('#fffff2', '#fff4bd', heat), 1.85, '#a44120');
          path(c, 'M-11 2Q-8 9 5 5', null, 2.3, '#ecc98f');
          if (heat > 0.66) {
            oval(c, 4, -3, 3.9, 1.8, '#dd8136');
            oval(c, -1, 2, 1.8, 1.6, '#e0a756');
          }
        },
        0.89 + 0.31 * heat + a * 0.3,
        1 - 0.23 * heat,
      );
    },
    65,
    645,
  );
}
function salami(c: Ctx, t: number, heat = 0) {
  rain(
    t,
    8,
    [130, 20],
    [130, 96],
    73,
    29,
    (x, y, i, a, u) => {
      group(
        c,
        x,
        y,
        arc(u, 0, 1) * 3 + 0.29 * a,
        () => {
          oval(c, 0, 0, 15, 8.4 + heat, '#aa2616', 2, '#7c1d08');
          oval(c, 0, -1, 12, 6.1, '#da371a', 1.7, mix('#fa9566', '#611605', heat));
          for (const [x, y] of [
            [-8, 0],
            [1, -4],
            [6, 1],
            [-2, 2],
          ]) {
            oval(c, x, y, 2.1, 1.45, '#ffd7a0');
          }
          if (heat > 0) fade(c, heat, () => path(c, 'M-14 1Q0 8 15 -1', null, 2.9, '#792314'));
        },
        1 + 0.15 * a,
      );
    },
    27,
    101,
  );
}
function basil(c: Ctx, t: number) {
  rain(
    t,
    4,
    [128, 26],
    [130, 95],
    77,
    32,
    (x, y, i, a, u) => {
      leaf(c, x, y, 5 * a + arc(u, 0, 1) * 3, 1.08);
    },
    73,
    368,
  );
}
function garlic(c: Ctx, t: number) {
  rain(
    t,
    14,
    [123, 50],
    [130, 96],
    72,
    29,
    (x, y, i, a, u) => {
      oval(c, x, y, 9, 4.7, '#fff5cd', 1.7, '#a74e19', 3 * a + u * 5);
      oval(c, x, y, 3.1, 1.9, '#ebc780');
    },
    29,
  );
  if (t < 1) {
    const x = 117 + 30 * sin(t * tau);
    clove(c, x, 32, -0.25, 1.48 - 0.32 * t);
    group(c, x + 3, 45 + 5 * cos(30 * t), -0.22, () => {
      path(c, 'M-32 0L42 -7V3Q-17 19 -32 0Z', '#bccbd2', 2.5);
      stroke(
        c,
        [
          [-14, 4],
          [32, 2],
        ],
        2.5,
        '#fffbef',
      );
      rect(c, 40, -11, 48, 17, 7, '#75361f', 2.8);
      for (const x of [51, 76]) pin(c, x, -3, 3, '#fad379', 1.5);
    });
  }
}
function oregano(c: Ctx, t: number) {
  rain(
    t,
    69,
    [124 + 16 * sin(t * tau * 2), 44],
    [130, 96],
    70,
    30,
    (x, y, i, a, s) => {
      oval(c, x, y, 3.2, 1.8, i % 2 ? '#7d9728' : '#3e6422', 1, '#32471c', s * 4 + a * 6);
    },
    41,
  );
  if (t < 1) {
    group(c, 126 + 16 * sin(t * tau * 2), 38, -0.16, () => {
      const k = sin(28 * t);
      path(c, 'M7 -10 Q-2 -25 30 -25L52 -20L61 5L36 8Q18 20 9 10Z', '#ffbc80', 2.4);
      rect(c, 42, -23, 18, 34, 6, '#fff8df', 3);
      stroke(
        c,
        [
          [54, -19],
          [54, 7],
        ],
        3.1,
        '#0e8e67',
      );
      stroke(
        c,
        [
          [47, -19],
          [47, 7],
        ],
        3.1,
        '#cc402d',
      );
      for (const i of [1, 2, 3]) {
        group(c, 25 + i * 4, -2 + i * 4, 0.21, () => rect(c, -9, -5, 18, 10, 5, '#ef915e', 1.9));
      }
      group(c, 3 + k * 3, 0, 0, () => {
        path(c, 'M19 11 L-5 9Q-19 8 -14 0L6 -6L16 -4', '#ffbf83', 2.5);
        path(c, 'M-12 1L0 -3', null, 2.1, '#ffecb3');
      });
      stroke(
        c,
        [
          [-14, 7],
          [-2, -3],
          [7, -6],
        ],
        6.5,
        '#729030',
        1.1,
        '#314517',
      );
      group(c, k * 6, 0, 0, () => {
        path(c, 'M25 -18 L-11 -18Q-19 -16 -18 -9Q-18 -1 -11 -1L10 -3L21 5', '#ffbf83', 2.6);
        path(c, 'M-14 -14 Q-9 -16 -7 -12L-7 -8Q-12 -6 -16 -9Z', '#ffdfb4', 1.4, '#c9693f');
        stroke(
          c,
          [
            [0, -14],
            [17, -14],
          ],
          2.6,
          '#ffdfb4',
        );
      });
    });
  }
}
function topped(c: Ctx, pie: Pie, heat = 0) {
  dough(c, heat);
  salsa(c);
  if (pie === 'marinara') {
    garlic(c, 1);
    oregano(c, 1);
  } else {
    mozzarella(c, 1, heat);
    if (pie === 'diavola') salami(c, 1, heat);
    else basil(c, 1);
  }
}

/** A wood-fired oven in three-quarter view. A glowing ceiling, sparks and
 * the reflected heat on the hearth leave the crust easy to read. */
function oven(c: Ctx, t: number, pie: Pie) {
  shadow(c, 130, 156, 103, 12);
  rect(c, 14, 97, 232, 60, 8, '#923919', 3.5);
  path(c, 'M15 111L15 91C15 -15 245 -15 245 91L245 111Z', '#c65027', 3.8);
  path(c, 'M24 89C24 -6 236 -6 236 89', null, 4, '#ffae43');
  for (let i = 0; i <= 12; i++) {
    const a = (i * Math.PI) / 12;
    stroke(
      c,
      [
        [130 + 110 * cos(a), 95 - 84 * sin(a)],
        [130 + 91 * cos(a), 95 - 59 * sin(a)],
      ],
      3,
      '#7a311c',
    );
  }
  path(c, 'M33 114V93C33 10 227 10 227 93V114Z', glaze(c, 34, 113, ['#451327', '#6d2023', '#ee5512', '#ffb627'], true), 4.4);
  for (let i = 0; i < 10; i++) {
    const a = sin(i * 4.8 + t * 26);
    group(
      c,
      56 + 16 * i,
      104,
      a * 0.16,
      () => {
        path(c, 'M-10 -2Q-19 -15 -8 -34Q-1 -24 -2 -39Q4 -47 1 -58Q18 -44 12 -27Q23 -14 8 -2Z', '#ff7a0c', 1.9, '#e3340a');
        path(c, 'M-9 -4 Q-14 -17 -6 -25Q-3 -21 -2 -16L5 -32Q11 -15 9 -6Z', '#ffea58', 0);
      },
      0.86,
      0.55 + 0.23 * a,
    );
  }
  rect(c, 9, 106, 242, 41, 7, glaze(c, 107, 149, ['#ffc44d', '#dd7734', '#7d361c'], true), 3.7);
  for (const x of [39, 86, 174, 221])
    stroke(
      c,
      [
        [x, 112],
        [x + (x - 130) * 0.14, 146],
      ],
      2.8,
      '#923919',
    );
  rect(c, 17, 143, 225, 12, 4, '#ba4d26', 2.8);
  const h = ease(t, 0.15, 0.86);
  const a = 0.94 - 0.21 * arc(t, 0, 0.99);
  group(
    c,
    130,
    117 + 8 * cos(tau * t),
    0,
    () => {
      c.translate(-130, -98);
      oval(c, 130, 108, 102, 45, '#23223945');
      topped(c, pie, h);
    },
    a,
    a * 0.66,
  );
  if (t > 0.73) steam(c, t, 136, 104, 0.76);
  if (t > 0.88) spark(c, 58, 98, t);
}

function drizzle(c: Ctx, t: number, pie: Pie) {
  cut(
    c,
    t,
    (c, t) => {
      board(c);
      topped(c, pie);
      const phi = ramp(t, 0.1, 0.86) * 1.76 * tau;
      c.beginPath();
      for (let i = 0; i <= phi; i += 0.1) c.lineTo(130 + 4.5 * i * cos(i), 96 + 1.8 * i * sin(i));
      c.lineWidth = 3.8;
      c.strokeStyle = '#ffd31b';
      c.stroke();
      bottle(c, t, [130 + 4.5 * phi * cos(phi), 96 + 1.8 * phi * sin(phi)], 'oil');
    },
    (c, t) => oven(c, t, pie),
    0.38,
  );
}

const base = { impasto: stretch, pomodoro: spreadTomato };
const formaggio: Sequence = {
  mozzarella: (c, t) => {
    board(c);
    dough(c);
    salsa(c);
    mozzarella(c, t);
  },
};
export const margherita: Sequence = {
  ...base,
  ...formaggio,
  basilico: (c, t) => {
    board(c);
    dough(c);
    salsa(c);
    mozzarella(c, 1);
    basil(c, t);
  },
  olio: (c, t) => drizzle(c, t, 'margherita'),
};
export const marinara: Sequence = {
  ...base,
  aglio: (c, t) => {
    board(c);
    dough(c);
    salsa(c);
    garlic(c, t);
  },
  origano: (c, t) => {
    board(c);
    dough(c);
    salsa(c);
    garlic(c, 1);
    oregano(c, t);
  },
  olio: (c, t) => drizzle(c, t, 'marinara'),
};
export const diavola: Sequence = {
  ...base,
  ...formaggio,
  salame: (c, t) => {
    board(c);
    dough(c);
    salsa(c);
    mozzarella(c, 1);
    salami(c, t);
  },
  olio: (c, t) => drizzle(c, t, 'diavola'),
  peperoncino: (c, t) => {
    board(c);
    topped(c, 'diavola', 1);
    shakeChilli(c, t, 130, 94, 12);
  },
};
