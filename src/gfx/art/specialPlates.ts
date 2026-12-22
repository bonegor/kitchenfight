import { type Ctx, glint, rng, shade, light } from '../painter';
import { defineSprite } from '../sprites';
import { band, etch, leaf, mask, oval, paint, pose, star, tile } from './maiolica';
import { almond, crudo, lemon, scoop, tube, veal } from './market';
import { plate } from './recipes_dishes';

const tau = Math.PI * 2;
const deep = '#123b75',
  teal = '#187169';
const green = '#6e9a43',
  cream = '#fff6db',
  chocolate = '#5c281a';

function china(c: Ctx, color: string) {
  plate(c, 0, 6, 54, 24, { wide: color, well: 0.71, th: 3.2, ink: 2.4 });
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * tau;
    const x = Math.cos(a) * 47,
      y = 6 + Math.sin(a) * 20.3;
    if (i % 2) oval(c, x, y, 1.3, 1.12, '#ffc347');
    else star(c, x, y, 1.86, cream);
  }
  oval(c, 0, 10, 40, 15, '#75371323');
}

function herbs(c: Ctx, x: number, y: number, s = 1) {
  for (const a of [-1.77, -0.32, 1, 1.97]) leaf(c, x, y, a, s * (a > 1 ? 0.77 : 1));
}

export function tomatoSlice(c: Ctx) {
  oval(c, 0, 1.8, 13, 8, '#b41918', 1.33);
  oval(c, 0, 0, 13, 8, '#ff5532', 1.19);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * tau + 0.4,
      x = Math.cos(a) * 6,
      y = Math.sin(a) * 3.65;
    oval(c, x, y, 4.52, 2.4, '#ba140f', 0, -a * 0.5);
    for (let n = -1; n <= 1; n++) oval(c, x + n * 1.52, y + n * 0.38, 0.6, 0.51, '#ffd174');
  }
  oval(c, 0, 0, 3.8, 1.6, '#ff9956');
  glint(c, -6, -5, 3.5, 0.9, -0.35);
}

export function latteSlice(c: Ctx) {
  oval(c, 0, 1.8, 12.5, 8, '#e6c6a9', 1.28);
  oval(c, 0, 0, 12.5, 8, '#fffdf0', 1.23);
  etch(c, 'M-8 -4Q0 -7 5 -4', 1, '#eee0ca');
  glint(c, -4, -1, 6.6, 2, -0.33);
}

function caprese(c: Ctx) {
  china(c, deep);
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    pose(c, 28 * Math.cos(a), 3 + 12 * Math.sin(a), 0.31 * Math.sin(a * 2), () => (i % 2 ? latteSlice(c) : tomatoSlice(c)), 1, 1.27);
  }
  pose(c, 24, -3, -0.31, () => tomatoSlice(c), 0.96, 1.11);
  etch(c, 'M-33 -5Q-46 6 -23 10T19 11T28 -5', 1.41, '#dea810bc');
  for (const [x, y] of [
    [-25, 17],
    [16, 8],
    [33, -1],
    [-29, -7],
    [25, -4],
  ])
    oval(c, x, y, 1.3, 0.74, '#b1aa23');
  herbs(c, 0, -1, 1.18);
}

/** Thin ribbons of aubergine with a dark strip of skin. */
export function fried(c: Ctx) {
  paint(c, 'M-14 -4Q0 3 12 -5L14 0Q2 13 -15 3Z', '#551d54', 1.35);
  paint(c, 'M-15 -4Q-4 -1 11 -7Q16 -5 11 -2Q-4 8 -14 1Z', band(c, '#f4af48', '#a4401e', -5, 8), 1);
  etch(c, 'M-10 -2Q-4 1 4 -3', 0.9, '#ffdf76');
  etch(c, 'M-10 3L-2 4', 0.9, '#cf73bc');
}

export function pastaMound(c: Ctx, norma: boolean, finish = true) {
  const rand = rng(norma ? 97 : 92);
  oval(c, 0, 5, 39, 14, norma ? '#bd3314' : '#df8426', 1.52);
  // Individual tubes are tucked into four overlapping courses.
  for (let row = 0; row < 4; row++) {
    const n = 7 - row,
      y = 7 - row * 6;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 10;
      pose(c, x, y + rand() * 6, (rand() - 0.5) * 2.5, () => tube(c, norma, !norma), rand() > 0.5 ? 1.06 : -1.07, 1.05);
    }
    for (let i = 0; i < (norma ? 3 : 2); i++) {
      const x = ((i - (norma ? 1 : 0.5)) * 9 * (n - 2)) / 2,
        yy = y + rand() * 4;
      pose(
        c,
        x,
        yy,
        rand() - 0.5,
        () => {
          if (norma) fried(c);
          else {
            tile(c, -6, -3, 13, 7, 1.96, band(c, '#bf5322', '#762116', -3, 7), 1.2);
            etch(c, 'M-4 -1Q-1 2 4 -1', 1.58, '#fac482');
          }
        },
        norma ? 0.72 : 0.85,
      );
    }
  }
  if (!finish) return;
  for (let i = 0; i < 46; i++) {
    const a = rand() * tau,
      d = rand(),
      x = Math.cos(a) * 31 * d,
      y = -7 + Math.sin(a) * 16 * d;
    pose(c, x, y, rand() * tau, () => {
      if (norma || i % 4 === 0) etch(c, 'M-2.6 -1Q0 1 2.6 0', 1.21, '#fffde5');
      else oval(c, 0, 0, 0.84, 0.65, '#311625');
    });
  }
  if (norma) herbs(c, 0, -15, 0.94);
}

export function cutlet(c: Ctx) {
  veal(c, true);
  pose(c, 0, -1, 0.14, () => crudo(c), 0.88, 0.75);
  leaf(c, -6, 2, 1.1, 0.64, '#458352', 1);
  etch(c, 'M1 4L-1 -5', 0.97, '#582713');
  etch(c, 'M1 4L-1 -5', 0.51, '#ffc858');
}

function saltimbocca(c: Ctx) {
  china(c, '#a9371f');
  oval(c, 0, 5, 40, 14, '#dc771d', 0.87);
  oval(c, 0, 4, 36, 13, '#faa733');
  for (const [x, y, a] of [
    [-12, -6, -0.39],
    [12, 0, -0.23],
    [-9, 9, -0.13],
  ]) {
    pose(c, x, y, a, () => cutlet(c), 2.27, 1.64);
  }
  glint(c, 27, 10, 6, 0.86, -0.4);
}

export function lasagna(c: Ctx, layers = 6, top = true) {
  const r = rng(14);
  // Lay each irregular green edge over the layer below. The narrow end
  // is in shadow. Bright béchamel drips into the crumbled ragù.
  for (let i = 0; i < layers; i++) {
    pose(c, 0, 16 - i * 5.36, 0, () => {
      paint(c, 'M-33 -8L14 -15L34 -5L34 2L-15 10L-33 2Z', '#ad431b', 0.96);
      paint(c, 'M-33 -7L-15 2L-15 10L-33 2Z', '#892e16', 0.76);
      paint(c, 'M-33 -6L-15 3L34 -4V-1Q28 3 21 2T7 5Q2 7 -4 5L-15 8L-33 -2Z', '#ffe9ac', 0.26, '#c1641e');
      for (let j = 0; j < 20; j++) {
        const x = r() * 63 - 31.5,
          y = x < -15 ? (x + 15) * 0.45 : (x + 15) * -0.16;
        oval(c, x, y + 6.6 + r(), r() * 1.8 + 1, 1.14, j % 3 ? '#ac3b13' : '#f28825', 0.46, r() - 0.5, '#651d10');
      }
      paint(c, 'M-34 -8L13 -15L34 -5L35 -2Q29 1 24 0L9 3Q4 5 -4 5L-15 7L-34 -2Z', green, 0.85);
      etch(c, 'M-15 5L2 2M8 1L33 -3M-30 -3L-16 4', 1.33, '#c4da6d');
    });
  }
  if (!top) return;
  pose(c, 0, 16 - (layers - 1) * 5.36, 0, () => {
    const crust = paint(c, 'M-34 -8L13 -15L34 -5L-15 2Z', band(c, '#ffce65', '#ed8517', -12, 13), 1.37);
    mask(c, crust, () => {
      for (let i = 0; i < 98; i++) {
        const x = r() * 67 - 34,
          y = r() * 17 - 15;
        oval(c, x, y, 1 + r() * 4, 1 + r(), ['#ffef9d', '#cf5216', '#aa3111', '#ffbc38'][i % 4], 0, r() - 0.5);
      }
      etch(c, 'M-27 -8L-11 -10M-16 -2L7 -6M12 -12L25 -7', 1.24, '#fff5b8');
    });
  });
}

export function ricePool(c: Ctx, yellow: boolean) {
  const r = rng(919);
  const base = yellow ? '#ffbf04' : '#fff4cf';
  oval(c, 0, 2, 43, 17, shade(base, 0.29), 1.7);
  oval(c, 0, 0.36, 42, 17, base, 1);
  for (let i = 0; i < 272; i++) {
    const a = r() * tau,
      d = Math.sqrt(r()),
      x = Math.cos(a) * 39 * d,
      y = Math.sin(a) * 14.5 * d - 3 * (1 - d);
    oval(c, x, y, 2.43, 1.07, [light(base, 0.4), base, light(base, 0.18)][i % 3], 0.47, r() * 1.9 - 0.94, shade(base, 0.31));
  }
  if (yellow) {
    etch(c, 'M-12 -6Q-8 -2 6 -1M-6 2Q-5 -3 1 -7M-2 -4Q5 -2 12 -8M5 4Q1 2 -1 -4', 1.1, '#b82311');
    glint(c, -21, -8, 5.63, 0.93, -0.33);
  }
}

export function bacio(c: Ctx, joined = true) {
  const d = 'M-12 0C-12 -13 10 -16 12 -1Q12 3 1 3Q-12 3 -12 0Z';
  const half = () => {
    const p = paint(c, d, band(c, '#ffcb71', '#c46a26', -11, 13), 1.44);
    const r = rng(71);
    mask(c, p, () => {
      for (let i = 0; i < 33; i++) oval(c, r() * 24 - 12, r() * 14 - 11, 0.33 + r() * 0.64, 0.6, i % 2 ? '#ffeba2' : '#c67126');
      glint(c, -5, -7, 3.44, 1.22, -0.43);
    });
  };
  if (joined) {
    pose(c, 0, 2, 0, half, 1, -1);
    oval(c, 0, 1, 12.48, 3.17, chocolate, 1.3);
    glint(c, -5, 2, 3.4, 0.51, 0, 0.64);
    pose(c, 0, -2.36, 0, half);
  } else half();
}

function biscuits(c: Ctx) {
  china(c, teal);
  for (const [x, y, a] of [
    [-11, -4, -0.17],
    [14, -3, 0.1],
    [-23, 8, -0.25],
    [23, 8, 0.27],
    [0, 11, -0.06],
    [0, -17, 0.16],
  ])
    pose(c, x, y, a, () => bacio(c), 1.05);
  pose(c, -35, -5, -0.83, () => almond(c, true), 0.63);
  pose(c, -38, 3, -0.56, () => almond(c, true), 0.53);
}

export function fluted(c: Ctx, kind: 'affogato' | 'granita' | 'zabaione', full = true) {
  const shot = kind === 'affogato';
  const ice = kind === 'granita';
  const x = shot ? 23 : 32,
    y = shot ? 12 : 9,
    w = shot ? 19 : 8;
  oval(c, 0, 23, 22, 6, '#7aa7bb', 1.66);
  oval(c, 0, 22, 21, 5, '#c9eeff', 0.91);
  tile(c, -4, 1, 8, 22, 3, band(c, '#e1faff', '#79b6ce', 1, 22), 1.51);
  const rim = shot ? 'M-24 -10L-19 20Q0 30 19 20L24 -10Z' : 'M-32 -11C-31 21 29 24 32 -11Z';
  paint(c, rim, band(c, '#deffff', '#86bece', -12, 30), 2.26);
  if (full) {
    mask(c, rim, () => {
      pose(
        c,
        0,
        0,
        0,
        () =>
          paint(
            c,
            rim,
            band(c, shot ? '#ad5721' : ice ? '#fff5a8' : '#ffc432', shot ? chocolate : ice ? '#ffcc2b' : '#e68019', -12, 31),
            1,
          ),
        0.93,
        0.84,
      );
      for (let i = -2; i <= 2; i++) etch(c, `M${i * x * 0.38} -8L${i * w * 0.41} ${shot ? 21 : 10}`, 1.5, '#ffffff45');
      etch(c, shot ? 'M-20 -6L-15 18' : 'M-26 -8Q-21 7 -8 9', 2.8, '#ffffffad');
    });
  }
  oval(c, 0, -10, x, y, '#d7f7ff', 1.94);
  if (!full) return;
  oval(c, 0, -10, x - 2, y - 1.42, shot ? '#69251a' : ice ? '#fff37c' : '#ffce57', 1);
  if (shot) {
    oval(c, 0, -9, 20, 8, '#ad591f', 0.91);
    pose(c, -1, -17, 0.06, () => scoop(c), 1.62, 1.66);
    etch(c, 'M-16 -7Q-8 0 11 -4T14 -9', 1.9, '#f4bc6b');
    glint(c, -12, -5.7, 3, 0.8, 0.14);
  } else if (ice) {
    const r = rng(177);
    paint(c, 'M-25 -9Q-22 -19 -15 -19Q-7 -29 -3 -28Q3 -34 11 -23Q19 -21 25 -10Z', '#ffde4f', 1.62);
    for (let i = 0; i < 150; i++) {
      const dz = r(),
        x = (r() - 0.5) * 50 * (1 - 0.83 * dz);
      oval(c, x, -11 - 19 * dz, 2.84, 2.39, ['#fffaca', '#ffda1b', '#fff7a4', '#fffefa'][i % 4], 0.38, 0.46, '#e9ab3a');
    }
    for (const [x, y] of [
      [-18, -18],
      [4, -27],
      [19, -15],
    ])
      star(c, x, y, 5, '#ffffff');
  } else {
    paint(
      c,
      'M-28 -10Q-27 -17 -11 -18Q2 -19 3 -26Q13 -21 14 -19Q25 -18 28 -12Q24 -2 1 -3Q-20 -3 -28 -10Z',
      band(c, '#ffe082', '#f7a930', -23, 19),
      1.4,
    );
    etch(c, 'M-21 -10Q-12 -6 10 -11T7 -20M-7 -16Q12 -17 6 -22', 1.68, '#fff1c1');
    const r = rng(438);
    for (let i = 0; i < 23; i++) oval(c, r() * 38 - 18, -6 - r() * 9, r() * 0.68 + 0.21, 0.6, '#fff3b3', 0.31, 0, '#a86521');
  }
  star(c, -x + 3, -5, 4.87, '#fffdfa');
}

function glass(c: Ctx, kind: 'affogato' | 'granita' | 'zabaione') {
  plate(c, 0, 20, 42, 12, { wide: kind === 'granita' ? deep : kind === 'affogato' ? teal : '#9c2940', ink: 2, th: 2.4 });
  fluted(c, kind);
  if (kind === 'granita') pose(c, -30, 10, -0.5, () => lemon(c), 1.23);
  if (kind === 'affogato') {
    for (const [x, y, a] of [
      [26, 9, -1],
      [32, 17, 0.14],
      [-27, 14, 0.62],
    ])
      pose(c, x, y, a, () => {
        oval(c, 0, 0, 7, 4.42, '#9b4c23', 1.25);
        etch(c, 'M-6 0Q-3 -2 0 0T6 0', 1.6, chocolate);
        glint(c, -3, -2, 2, 0.61, 0);
      });
  }
}

const food: Record<string, (c: Ctx) => void> = {
  caprese,
  saltimbocca,
  baci: biscuits,
  lasagne: c => {
    china(c, deep);
    lasagna(c);
  },
  gricia: c => {
    china(c, teal);
    pastaMound(c, false);
  },
  norma: c => {
    china(c, '#542b62');
    pastaMound(c, true);
  },
  risotto: c => {
    china(c, deep);
    ricePool(c, true);
  },
  affogato: c => glass(c, 'affogato'),
  granita: c => glass(c, 'granita'),
  zabaione: c => glass(c, 'zabaione'),
};

for (const [id, draw] of Object.entries(food)) defineSprite({ id: 'dish.' + id, w: 120, h: 80, ax: 60, ay: 40, res: 4, draw });
