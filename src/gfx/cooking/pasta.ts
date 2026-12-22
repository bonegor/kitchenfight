import {
  type Ctx,
  type Pt,
  type Drawing,
  sqrt,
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
} from './studio';
import { bowl, bubbles, pan, whisk } from './vessels';
import { grate, lardons, mill } from './ingredients';
import { mix } from '../painter';

type Cut = 'spaghetti' | 'bucatini' | 'tonnarelli' | 'ribbon' | 'trofie';
type Sauce = 'gold' | 'egg' | 'red' | 'cream' | 'pesto';
const colours: Record<Sauce, [string, string, string]> = {
  gold: ['#ffc145', '#833b13', '#fff5a8'],
  egg: ['#ffaf16', '#9d4c09', '#ffec77'],
  red: ['#ff8730', '#801d0e', '#ffcc57'],
  cream: ['#ffe28a', '#ac6428', '#fff9cd'],
  pesto: ['#a8cd39', '#305125', '#f5fb81'],
};

/** A ribbon or an extruded noodle. The offset ridge follows the full curve,
 * including its return behind the next strand. */
function strand(c: Ctx, p: Pt[], size: number, sauce: Sauce) {
  const [col, dark, high] = colours[sauce];
  const curve = new Path2D();
  curve.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++)
    curve.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) * 0.5, (p[i][1] + p[i + 1][1]) * 0.5);
  curve.lineTo(...p[p.length - 1]);
  c.lineWidth = size + 3.1;
  c.strokeStyle = dark;
  c.stroke(curve);
  c.lineWidth = size;
  c.strokeStyle = col;
  c.stroke(curve);
  c.save();
  c.translate(0, -size * 0.24);
  c.lineWidth = Math.max(1.35, size * 0.32);
  c.strokeStyle = high;
  c.stroke(curve);
  c.restore();
}

/** The pasta travels on its own arc and uncoils a little in flight. */
export function nest(c: Ctx, x: number, y: number, cut: Cut, sauce: Sauce, lift = 0, k = 1) {
  group(
    c,
    x,
    y,
    0,
    () => {
      if (cut === 'trofie') {
        scatter(
          36,
          0,
          -8,
          59,
          20,
          (dx, dy, i, a) => {
            group(c, dx + lift * 6, dy - lift * (42 + a * 29), a * 4 + lift, () => {
              path(
                c,
                'M-15 2Q-8 -3 -5 -3Q-2 -5 1 -3Q4 -6 6 -4L14 -5Q10 -1 4 2Q1 5 -2 3Q-7 6 -15 2Z',
                i % 3 ? '#e7e66b' : '#fbe283',
                1.7,
                '#3b5318',
              );
              path(c, 'M-7 3Q-3 1 -4 -3M-1 3Q3 1 1 -3M5 2L6 -3', null, 1.5, '#819732');
            });
          },
          503,
        );
        return;
      }
      const wide = cut === 'ribbon',
        size = wide ? 10 : cut === 'spaghetti' ? 4.5 : 6;
      const count = wide ? 7 : 10;
      for (let i = 0; i < count; i++) {
        const row = i / count;
        const cy = -13 + row * 26;
        const f = 1 - row * 0.15;
        const pts: Pt[] = [];
        const phase = tau * row * 3.1;
        for (let j = 0; j <= 19; j++) {
          const a = j * 0.34 + phase;
          const u = (sin(a + phase * 0.6) + 1) * 0.5;
          const px = cos(a) * (54 + sin(phase + a * 3) * 6) * f + sin(phase) * 5;
          const py = cy + sin(a) * 10 + cos(phase + a * 2) * 4 + (wide ? 4 : 3) * sin(phase + a * 1.6);
          pts.push([px + lift * (4 + sin(a) * 7), py - lift * (28 + 26 * u + 9 * (1 - row))]);
        }
        strand(c, pts, size, sauce);
        if (cut === 'bucatini' && i % 2 === 0) {
          const end = pts[pts.length - 1];
          oval(c, ...end, 3.8, 3.4, '#ffc450', 1, '#792705');
          oval(c, ...end, 1.9, 1.8, '#903128');
        }
      }
    },
    k,
  );
}

export function butter(c: Ctx, x: number, y: number, k = 1) {
  group(
    c,
    x,
    y,
    -0.17,
    () => {
      path(c, 'M-17 2L5 -8L18 0L17 10L-5 16L-17 11Z', '#eda82a', 2.4, '#9b4e14');
      path(c, 'M-17 2L-5 9L18 0L3 -5Z', '#fff290', 1.7, '#ad7625');
      stroke(
        c,
        [
          [-14, 2],
          [-5, 7],
          [13, 1],
        ],
        2,
        '#fffbe0',
      );
    },
    k,
  );
}

function platter(c: Ctx) {
  shadow(c, 132, 147, 97, 15);
  oval(c, 130, 113, 106, 46, '#748ca5', 3.4);
  oval(c, 130, 106, 108, 46, '#ecffff', 3.4);
  oval(c, 130, 106, 101, 41, glaze(c, 73, 137, ['#bddee3', '#fffff3', '#b2ddec'], true), 2.6, '#105594');
  oval(c, 130, 106, 94, 37, '#ffffee', 2.3, '#e1a34d');
  oval(c, 130, 106, 83, 29, '#ffeece', 1.6, '#d7ad63');
  for (const a of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const theta = 0.15 * (i - 2);
      oval(c, 130 + a * 92 * cos(theta), 106 + 32 * sin(theta), 3.7, 1.6, '#386496', 0, undefined, theta);
    }
  }
}

export function boilingPot(c: Ctx, t: number, contents: () => void) {
  shadow(c, 130, 159, 85, 11);
  for (let s = -1; s <= 1; s += 2) {
    group(
      c,
      130,
      0,
      0,
      () => {
        path(c, 'M72 85Q111 69 111 92Q111 105 74 105L70 97Q103 98 102 91Q102 84 73 94Z', '#6e6c6d', 3);
        rect(c, 91, 78, 17, 11, 5, '#893a2f');
      },
      s,
      1,
    );
  }
  path(
    c,
    'M50 72 V134C50 170 210 170 210 134V72Z',
    glaze(c, 50, 210, ['#586176', '#b4c7cd', '#f5fffa', '#a4b0ba', '#7c8ca0', '#37536b', '#a1b3b1']),
    3.4,
  );
  oval(c, 130, 72, 80, 30, '#f9fcff', 3.4);
  oval(c, 130, 72, 74, 25, '#4e8d9f', 2);
  oval(c, 130, 76, 71, 20, '#9ddce0');
  contents();
  oval(c, 130, 82, 60, 14, '#b4edec5a');
  bubbles(c, t, 130, 74, 61, 14, 19);
  path(
    c,
    'M50 72C50 112 210 112 210 72V134C210 170 50 170 50 134Z',
    glaze(c, 50, 210, ['#5a6674', '#c5cfd1', '#fffdf3', '#a0afbb', '#76869c', '#38566a', '#a1b3b1']),
    3,
  );
  path(c, 'M51 79 C56 119 207 119 209 79M51 125C50 162 210 162 209 125', null, 2.1, '#435c6e');
  path(c, 'M56 119C76 140 171 146 205 119', null, 6, '#963627');
  for (const x of [68, 190]) pin(c, x, 106, 4, '#9aaebe', 1.6);
  steam(c, t, 85, 61, 0.64);
}

export function boil(c: Ctx, t: number, cut: Cut) {
  boilingPot(c, t, () => {
    const wide = cut === 'ribbon';
    const bend = ease(t, 0.06, 0.65);
    group(c, 130, 76, 0, () => {
      for (let i = 0; i < 8; i++) {
        const x = -27 + i * 8;
        const h = 57 - 43 * bend;
        strand(
          c,
          [
            [x - h * 0.28, -h - 2 * cos(i)],
            [x - 11, -h * 0.48],
            [x + cos(i + t * tau) * 3, 0],
            [x + 22, 6],
          ],
          wide ? 8 : 5,
          'gold',
        );
      }
      fade(c, ease(t, 0.26, 0.69), () => nest(c, 0, 0, cut, 'gold', 0, 0.82));
    });
  });
}

/** Two forks for the tableside toss. */
function fork(c: Ctx, x: number, y: number, tilt: number) {
  group(c, x, y, tilt, () => {
    rect(c, -5, -99, 10, 57, 4, glaze(c, -5, 5, ['#76869c', '#f0ffff', '#748ca4']), 2);
    path(
      c,
      'M-3 -42Q-3 -31 -10 -27L-9 -5Q-9 -1 -6 -3L-5 -19L-2 -20L-2 -2H2L2 -20L5 -19L6 -3Q9 0 9 -4L10 -27Q4 -31 3 -42Z',
      '#ccdfea',
      2.3,
      '#223247',
    );
    stroke(
      c,
      [
        [-6, -27],
        [0, -30],
      ],
      2,
      '#fffefa',
    );
  });
}

export function ladle(c: Ctx, t: number, x: number, y: number, broth = false) {
  const q = ease(t, 0.05, 0.22) * ease(t, 0.86, 0.54);
  const a = arc(t, 0, 0.7);
  const tilt = 0.07 + 0.35 * a;
  const px = x + 12,
    py = 36 + 7 * a;
  if (q > 0) {
    stroke(
      c,
      [
        [px - 14, py - 2],
        [px - 20, py + 12],
        [x - 5, y],
      ],
      6 * q,
      broth ? '#da8d2b' : '#bce3ee',
      1.1,
      '#5d7a8b',
    );
    stroke(
      c,
      [
        [px - 17, py - 2],
        [px - 21, py + 12],
        [x - 6, y],
      ],
      2.2 * q,
      '#fffff0',
    );
    oval(c, x - 4, y, 23 * q, 5 * q, '#e8ffffba');
  }
  group(c, px, py, -tilt, () => {
    stroke(
      c,
      [
        [15, 2],
        [36, -2],
        [78, 5],
      ],
      7.4,
      '#b0c1c6',
      2,
    );
    path(c, 'M-24 0C-17 30 16 28 24 0Z', glaze(c, -22, 22, ['#668599', '#fffcf0', '#819ab3']), 2.7);
    oval(c, 0, 0, 24, 8, '#4c6372', 2);
    oval(c, 0, 2, 20, 5, broth ? '#f5ae47' : '#cae9ec', 1.4, '#fffde0');
  });
}

export const onButter: Drawing = (c, t) => {
  platter(c);
  const down = ease(t, 0.07, 0.63);
  oval(c, 126, 108, 56, 15, '#fbd551');
  butter(c, 87, 94);
  butter(c, 148, 106, 1.1);
  nest(c, 131, 55 + 48 * down, 'ribbon', 'gold');
  const out = 1 - ease(t, 0.55, 0.95);
  for (const s of [-1, 1]) fork(c, 130 + s * (68 - 31 * out), 73 + 37 * down, s * (0.55 + 0.48 * out));
  steam(c, t, 118, 63, 0.7);
};

export function cheeseRibbons(c: Ctx, t: number) {
  platter(c);
  nest(c, 130, 104, 'ribbon', 'cream');
  grate(c, t, [130, 101]);
}

export function butterToss(c: Ctx, t: number) {
  platter(c);
  const q = ramp(t, 0.38, 0.95);
  const a = arc(q, 0, 1);
  nest(c, 130, 104, 'ribbon', 'cream', a * 0.7);
  if (t < 0.43) ladle(c, t * 2.15, 122, 93);
  else {
    for (const s of [-1, 1]) fork(c, 130 + s * (51 - 36 * a), 108 - 49 * a, s * (0.56 + 0.61 * a));
  }
  if (t > 0.77) spark(c, 81, 73, ramp(t, 0.77, 1));
}

function pepper(c: Ctx, x: number, y: number, lift = 0) {
  scatter(
    27,
    x,
    y,
    55,
    17,
    (dx, dy, i, a) => {
      oval(c, dx, dy - lift * (38 + 26 * a), 2.1, 1.5, '#3f2a1e', 0.7, undefined, a * 4);
    },
    314,
  );
}

/** The view changes with the cook. There are no flames under the egg bowl. */
export function cut(c: Ctx, t: number, first: Drawing, second: Drawing, at = 0.39) {
  // A direct cut keeps both scenes readable even at reduced frame rates.
  if (t < at) first(c, ramp(t, 0, at));
  else second(c, ramp(t, at, 1));
}

function guancialePasta(c: Ctx, t: number) {
  const q = arc(t, 0.1, 0.91);
  pan(
    c,
    t,
    () => {
      nest(c, 117, 99, 'spaghetti', 'gold', q);
      steam(c, t, 132, 75, 0.7);
    },
    1,
    t,
  );
}

export function carbonara(c: Ctx, t: number) {
  cut(
    c,
    t,
    guancialePasta,
    (c, t) => {
      const a = sin(Math.PI * ramp(t, 0.05, 0.73));
      bowl(c, () => {
        yolkBase(c, 1);
        nest(c, 130, 86, 'spaghetti', 'egg', a * 0.6);
        pepper(c, 127, 81, a);
        if (t < 0.78) fork(c, 130 + 32 * cos(t * tau * 2), 100 - 27 * a, 0.55 + 0.43 * a);
        fade(c, ease(t, 0.62, 0.86), () => lardons(c, t, 1, 132, 87, 0.66, 9));
      });
      if (t > 0.7) spark(c, 84, 53, ramp(t, 0.7, 1));
    },
    0.36,
  );
}

export function cacio(c: Ctx, t: number) {
  cut(
    c,
    t,
    (c, t) => {
      bowl(c, () => {
        oval(c, 130, 88, 67, 20, '#fff7ca', 1.9, '#cd9752');
        scatter(34, 130, 85, 55, 17, (x, y, i) => oval(c, x, y, 5, 3, i % 2 ? '#f0ca80' : '#ffffe9', 0));
        if (t < 0.58) ladle(c, t * 1.4, 109, 91);
        whisk(c, 162 - 63 * ease(t, 0.45, 0.95), 93, 0.46 + 0.26 * ease(t));
      });
    },
    (c, t) => {
      const a = arc(t, 0.08, 0.92);
      pan(
        c,
        t,
        () => {
          nest(c, 117, 98, 'tonnarelli', 'cream', a);
          pepper(c, 117, 89, a);
        },
        0,
        t,
      );
      if (t > 0.7) spark(c, 80, 56, ramp(t, 0.7, 1));
    },
    0.44,
  );
}

export function cacioWater(c: Ctx, t: number) {
  pan(c, t, () => {
    const r = ease(t, 0.04, 0.48);
    oval(c, 117, 99, 66 * r, 19 * r, '#d2dee1', 1.4, '#5f8596');
    pepper(c, 117, 97);
    if (t < 0.49) ladle(c, t * 1.91, 117, 94);
    if (t > 0.49)
      group(c, 0, -39 * ease(t, 0.83, 0.49), 0, () =>
        fade(c, ease(t, 0.5, 0.6), () => {
          nest(c, 117, 96, 'tonnarelli', 'gold');
          pepper(c, 117, 93);
        }),
      );
    bubbles(c, t);
  });
}

export function yolkBase(c: Ctx, fraction: number) {
  oval(c, 130, 91, 70, 21, '#e9880a', 2.1, '#934112');
  oval(c, 130, 88, 66, 19, '#ffb720');
  const y = 1 - fraction;
  if (y > 0) {
    for (const [x, dy] of [
      [97, 86],
      [133, 93],
      [158, 79],
    ]) {
      oval(c, x, dy, 18 * sqrt(y), 13 * y, '#ff8811', 1.9 * y, '#a84310');
      oval(c, x - 5, dy - 5, 6 * y, 3 * y, '#fff8c6');
    }
  }
}

export function whiskEggs(c: Ctx, t: number, start = '#ffb720', end = '#ffbd25', whole = false) {
  const q = ease(t, 0.04, 0.89);
  const a = t * tau * 4;
  const x = 130 + sin(a) * 31;
  const y = 93 + cos(a) * 8;
  yolkBase(c, whole ? q : 1);
  const col = mix(start, end, q);
  fade(c, whole ? q : 1, () => oval(c, 130, 89, 67, 20, col));
  whisk(c, x, y, 0.53 + sin(a + 0.18) * 0.14);
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(130, 87, 31 + i * 12, 8 + i * 5, 0, a + i * 2.7, a + i * 2.7 + 2.55);
    c.lineWidth = 3.6;
    c.strokeStyle = i === 1 ? '#ffc857' : '#fff9c9';
    c.stroke();
  }
}

export function eggCheese(c: Ctx, t: number) {
  bowl(c, () => {
    yolkBase(c, 1);
    grate(c, t, [130, 89]);
  });
}
export function eggPepper(c: Ctx, t: number) {
  bowl(c, () => {
    yolkBase(c, 1);
    grateCrumbs(c, 130, 89);
    mill(c, t, [130, 89]);
  });
}
function grateCrumbs(c: Ctx, x: number, y: number) {
  scatter(48, x, y, 54, 17, (dx, dy, i, a) => oval(c, dx, dy, 4.2, 1.7, i % 3 ? '#fffade' : '#ffdfa1', 0, undefined, 4 * a));
}
