import { type Ctx, INK, glint, rng, shade } from '../painter';
import { ingr } from './recipes_ingredients';
import { band, etch, leaf, mask, oval, paint, pose, star, tile } from './maiolica';

/** A short cut tube, seen into the near end. The ridges catch a line of butter. */
export function tube(c: Ctx, tomato = false, ridges = true) {
  const rim = tomato ? '#ffae4e' : '#ffe995';
  const base = tomato ? '#e95119' : '#f5b940';
  const shade = tomato ? '#c12f10' : '#d77920';
  paint(c, 'M-7 -4.4H7C11 -4 11 4 7 4.4H-7Z', band(c, base, shade, -4.5, 9), 1.15);
  etch(c, 'M-7 -2.6L6 -2.6', 1.1, rim);
  if (ridges) etch(c, 'M-7 -.9H7M-7 .8H7M-7 2.4H6', 0.58, shade);
  oval(c, -7, 0, 3.2, 4.4, rim, 1.2);
  oval(c, -7.2, 0, 1.8, 2.9, '#823616', 0.6);
  glint(c, 5, -2.8, 1.7, 0.5, 0);
}

/** Veal and prosciutto share scale, so the pair can be pinned in the cooking film. */
export function veal(c: Ctx, cooked = false) {
  paint(
    c,
    'M-11 0Q-10 -6 -3 -7Q3 -10 8 -6Q13 -2 9 2Q7 7 2 6Q-3 10 -8 6Q-12 5 -11 0Z',
    band(c, cooked ? '#eab55c' : '#fa9274', cooked ? '#a64b18' : '#b64942', -7, 14),
    1.45,
  );
  etch(c, 'M-9 0Q-8 -5 -1 -5Q2 -7 5 -6M-7 1L-2 2L3 -1M-3 -5L-2 -2', 1.26, '#ffdcc0');
  etch(c, 'M-4 5Q2 3 6 3M5 0L8 -2', 1.1, cooked ? '#963515' : '#c54946');
  glint(c, -6, -2.8, 2, 0.75);
}
export function crudo(c: Ctx) {
  paint(c, 'M-9 -5Q-4 -9 2 -6Q7 -6 9 -3Q11 2 8 5L4 7L-1 5Q-7 8 -10 5Q-13 1 -9 -5Z', '#ffead2', 1.5);
  paint(
    c,
    'M-9 -3Q-6 -6 -2 -5Q1 -3 5 -4Q10 -3 8 2L4 4L-1 3Q-7 6 -9 3Q-11 1 -9 -3Z',
    band(c, '#e34b4f', '#982337', -6, 11),
    0.46,
    '#922437',
  );
  etch(c, 'M-9 0L-3 -1Q2 3 7 2M0 0L2 -4M-2 1L-3 3', 1, '#ffa389');
  glint(c, -6, -3, 2.2, 0.7, -0.22);
}

function sage(c: Ctx) {
  for (const [a, s] of [
    [-0.94, 0.86],
    [0.8, 0.87],
    [-0.04, 1.1],
  ]) {
    pose(
      c,
      0,
      6,
      a,
      () => {
        paint(c, 'M0 0C-2 -2 -5 -9 -4 -13Q-5 -18 0 -18Q6 -16 4 -11Q5 -8 0 0Z', band(c, '#6aa675', '#378359', -18, 19, 0.45), 1.26);
        etch(c, 'M0 1V-16M0 -5L-2 -7M0 -7L2 -9M0 -10L-2 -12M0 -12L2 -14', 0.8, '#d7eaba');
      },
      s,
    );
  }
  etch(c, 'M0 5V11', 2.6);
  etch(c, 'M0 5V11', 1, '#9abf5c');
}

export function almond(c: Ctx, bare = false) {
  paint(
    c,
    'M0 -10C3 -6 7 -2 6 4Q5 10 0 10Q-6 10 -6 4Q-7 -2 0 -10Z',
    band(c, bare ? '#fff1be' : '#e59a50', bare ? '#dba74a' : '#9d4c22', -10, 20),
    1.4,
  );
  etch(c, 'M0 -6Q-4 0 -3 5M1 -4Q4 2 2 6', 0.8, bare ? '#ecbe74' : '#a04d23');
  glint(c, -2.8, -2.5, 2.7, 0.84, -1.14);
}

export function scoop(c: Ctx) {
  const ice = paint(
    c,
    'M-10 3Q-10 -6 -5 -8Q0 -12 7 -7Q10 -4 10 3Q13 7 8 8Q6 10 2 8Q-4 11 -7 8Q-13 8 -10 3Z',
    band(c, '#fff3c1', '#edb76b', -10, 19),
    1.48,
  );
  mask(c, ice, () => {
    etch(c, 'M-8 -2Q-4 -9 3 -6M-6 -1Q-1 -5 5 -4M-6 4Q0 0 7 1', 1.1, '#fffef3');
    etch(c, 'M-1 -2Q4 -4 8 -1M-9 4Q-7 2 -5 2M2 5Q5 3 8 4', 0.87, '#d69957');
    for (const [x, y] of [
      [2, -5],
      [-5, 1],
      [6, 0],
      [-2, 5],
      [1, -1],
    ])
      oval(c, x, y, 0.32, 0.54, '#96613b');
  });
  glint(c, -4.9, -5.3, 2.4, 0.94);
}

export function chocolate(c: Ctx) {
  tile(c, -10, -8, 20, 17.5, 1.1, '#6b3627', 1.5);
  for (const x of [-9, 0])
    for (const y of [-7, 0.3]) {
      tile(c, x, y, 8.6, 6.8, 0.62, band(c, '#9b5340', '#56221c', y, 7), 0.76);
      tile(c, x + 1.67, y + 1.36, 5.25, 3.8, 0.45, '#723426', 0.31);
      glint(c, x + 3, y + 0.95, 1.96, 0.38, 0, 0.62);
    }
}

export function aubergine(c: Ctx) {
  paint(c, 'M-2 -9Q6 -11 6 -5Q5 -3 8 3Q11 12 0 12Q-10 11 -8 3Q-6 -1 -2 -9Z', band(c, '#9541bf', '#50177a', -10, 23, 0.4), 1.6);
  paint(c, 'M-6 -3Q-6 -8 0 -9L0 -13L4 -13L3 -9Q9 -9 9 -3L5 -5L4 -2L1 -6Z', '#77b733', 1.31);
  glint(c, -4.5, 3.2, 4, 1.2, -1.2);
  glint(c, -4.43, 7.55, 0.88, 0.61);
  etch(c, 'M7 3Q8 9 2 10', 0.75, '#bf5ac3');
}

export function lemon(c: Ctx) {
  paint(
    c,
    'M-10 -2Q-8 -8 -2 -8Q5 -9 9 -4Q15 -4 11 1Q9 8 2 8Q-5 10 -10 3Q-15 2 -10 -2Z',
    band(c, '#ffe939', '#efa019', -8, 16, 0.47),
    1.52,
  );
  leaf(c, -7, -5, 0.93, 0.63);
  glint(c, -4, -3, 3, 1.1, -0.28);
  for (const [x, y] of [
    [7, 1],
    [2, 5],
    [5, 4],
    [-7, 1],
    [-1, 4],
    [8, -1],
  ])
    oval(c, x, y, 0.51, 0.58, '#dc7e14');
}

function cheese(c: Ctx) {
  const d = paint(c, 'M-10 0L-9 -5Q0 -11 9 -6L11 5Q2 10 -10 6Z', band(c, '#ffffee', '#d7cfa7', -8, 15), 1.47);
  mask(c, d, () => {
    etch(c, 'M-7 -3L-7 6M-4 -3L-4 7M-1 -3V7M2 -3L3 7M5 -4L6 7M8 -5L9 6', 0.72, '#b19e75');
    etch(c, 'M-10 -1Q0 3 10 -1M-10 2Q0 6 10 2', 0.74, '#b89f76');
  });
  oval(c, 0, -5, 9.3, 3.55, '#fffdf3', 1.16);
  star(c, 4, -3, 3.1, '#fff');
  for (const [x, y] of [
    [3, 7],
    [7, 10],
    [-6, 9],
    [10, 8],
  ])
    oval(c, x, y, 1.58, 0.95, '#fff9e3', 0.78, x);
}

function crock(c: Ctx, kind: 'sugo' | 'brodo' | 'cream') {
  const red = kind === 'sugo',
    stock = kind === 'brodo';
  const edge = stock ? '#507c92' : red ? '#9d3823' : '#477ad8';
  if (stock) for (const side of [-1, 1]) oval(c, side * 10, -1, 3.6, 2.4, '#a4ced9', 1.7, side * -0.3);
  paint(c, 'M-11 -3Q-10 5 -6 8Q0 11 6 8Q10 5 11 -3Z', band(c, edge, shade(edge, 0.32), -4, 14), 1.55);
  etch(c, 'M-8 1Q-2 5 8 1', 1.35, '#ffd583');
  oval(c, 0, -3, 11.4, 5.2, '#fffbe1', 1.4);
  const surface = oval(c, 0, -2.5, 9.8, 3.95, red ? '#c94116' : stock ? '#b65914' : '#ffedbc', 0.86);
  mask(c, surface, () => {
    const r = rng(413);
    for (let i = 0; i < 34; i++)
      oval(
        c,
        r() * 19 - 9.5,
        r() * 8 - 6.5,
        red ? 1.32 : 1,
        0.77,
        (red ? ['#7c210b', '#f07024', '#922312'] : stock ? ['#ec9322', '#feb82a', '#6e260d'] : ['#fff5cd', '#ebcc86', '#fff8e4'])[
          i % 3
        ],
      );
    glint(c, -5, -4, 3, 0.83, -0.27);
  });
  if (!red) etch(c, 'M-4 -7Q-8 -10 -4 -13M2 -7Q6 -11 2 -14', 1.7, '#fff7dd');
  if (!stock) {
    etch(c, 'M4 -2L11 -11', 3.3, INK);
    etch(c, 'M4 -2L11 -11', 1.5, '#e6ac58');
  }
}

function pitcher(c: Ctx) {
  oval(c, 7, 0, 5, 6, '#a0e3fa', 1.6);
  oval(c, 8, 0, 2.1, 3.1, '#edffff', 0.7);
  const d = paint(c, 'M-10 -10L6 -10L5 -5Q11 0 8 7Q5 12 -5 10Q-11 9 -9 2L-6 -5Z', band(c, '#ddfbff', '#89cbe6', -10, 20), 1.5);
  mask(c, d, () => {
    paint(c, 'M-11 -2Q-6 -5 -2 -2T11 -2V12H-11Z', band(c, '#4de3ff', '#128ad2', -3, 13), 0.71, '#146ba6');
    etch(c, 'M-5 -1Q-8 6 -4 7', 1.54, '#ecffff');
  });
  oval(c, -2, -10, 8, 1.79, '#75c5df', 1);
  star(c, 4, 3, 3.2, '#eeffff');
}

function wine(c: Ctx) {
  tile(c, -4, -12, 8, 4, 1, '#ebcc7f');
  paint(c, 'M-4 -8H4V-4Q10 -1 9 4V10Q1 13 -9 10V4Q-10 -1 -4 -4Z', band(c, '#bc581b', '#703122', -7, 18), 1.55);
  tile(c, -5, -10, 10, 3.3, 0.8, '#be1f34', 1);
  etch(c, 'M-3 -5L-3 -3L-7 1', 1.3, '#ffb559');
  tile(c, -7, 2, 14, 7, 0.6, '#fff2c6', 1);
  oval(c, 0, 5.5, 3, 2.5, '#8e2536', 0.67);
  star(c, 0, 5.4, 1.94, '#ffda79');
}

function saffron(c: Ctx) {
  for (const a of [-1.03, 1.03, -0.52, 0.52, 0]) {
    pose(c, 0, 6, a, () => {
      paint(c, 'M0 0Q-8 -8 0 -18Q8 -6 0 0Z', band(c, '#b896f4', '#773ea4', -18, 18), 1.23);
      etch(c, 'M0 -2V-12', 0.89, '#74408f');
    });
  }
  etch(c, 'M-5 -6L0 5L5 -5M0 5L1 -8', 2, '#a6291c');
  for (const [x, y] of [
    [-5, -6],
    [5, -5],
    [1, -8],
  ])
    oval(c, x, y, 1, 1.95, '#ff9b0e', 0.43, x * 0.1);
  for (const a of [-0.54, -0.26, 0.04, 0.48])
    pose(c, 0, 7, a, () => {
      etch(c, 'M-8 -1Q-2 3 9 0', 2.45, '#762717');
      etch(c, 'M-8 -1Q-2 3 9 0', 1.19, '#ff4a14');
    });
}

function onion(c: Ctx) {
  paint(c, 'M-1 -10Q0 -7 -6 -5C-14 -1 -10 10 0 10C10 10 14 -1 6 -5Q2 -7 2 -11L0 -9Z', band(c, '#ffca69', '#cd7025', -9, 19), 1.54);
  etch(c, 'M-1 -7Q-11 4 -2 9M1 -7Q11 4 2 9M0 -6L0 8', 1, '#b66632');
  etch(c, 'M-2 9L-4 12M0 9L0 13M2 9L5 12', 1.11);
  glint(c, -5.7, -1.8, 2.49, 0.89, -0.82);
}

function rice(c: Ctx) {
  const r = rng(638);
  const grains = (count: number, y: number, w: number) => {
    for (let i = 0; i < count; i++)
      oval(c, r() * w * 2 - w, y + r() * 3, 2.94, 1.56, i % 3 ? '#fff9db' : '#f3d9a6', 0.75, r() * 2 - 1);
  };
  grains(9, -9, 4);
  grains(14, -6, 7.5);
  grains(18, -3, 9);
  paint(c, 'M-12 0Q-9 8 -4 8V10H4V8Q10 7 12 0Q0 3 -12 0Z', band(c, '#4392d8', '#204a94', 0, 10), 1.5);
  etch(c, 'M-8 3Q0 6 8 3', 1.21, '#fff6b8');
}

function marrow(c: Ctx) {
  pose(c, 0, 0, 0.68, () => {
    paint(c, 'M-7 -6L-7 6Q-10 11 -3 11H4Q10 10 7 6L7 -6Z', band(c, '#f1d094', '#b47a3e', -4, 14, 0.48), 1.6);
    etch(c, 'M-5 -2L-5 7M-2 2L-2 4', 1.4, '#ffe7b0');
    oval(c, 0, -6, 8.5, 5.75, '#fff2cd', 1.62);
    oval(c, 0, -6, 5.63, 3.8, '#ad5042', 0.87);
    oval(c, -0.37, -6, 4.35, 2.77, '#f9b37f');
    glint(c, -2, -7, 1.66, 0.72);
  });
}

function greenSheets(c: Ctx) {
  for (const [x, y, a] of [
    [-1, 3, -0.24],
    [2, -0.4, 0.13],
    [-2, -3.7, -0.06],
  ])
    pose(c, x, y, a, () => {
      paint(c, 'M-10 -4Q-4 -1 0 -3T10 -5L10 4Q6 2 0 4T-10 5Z', band(c, '#a8cd4c', '#569635', -5, 10), 1.43);
      etch(c, 'M-8 -2Q-4 0 1 -2T8 -3', 1, '#e3f483');
      for (const [x, y] of [
        [4, -0.4],
        [-7, 2],
        [-1, 1],
        [7, 2],
      ])
        oval(c, x, y, 0.73, 0.43, '#508938');
    });
}

ingr('rigatoni', c => {
  pose(c, -2, -3, -0.75, () => tube(c));
  pose(c, 2, 4, -0.35, () => tube(c));
});
ingr('maccheroni', c => {
  for (const [x, y, a] of [
    [0, -6, 0.05],
    [-3, 1, -1.07],
    [4, 4, -0.19],
  ])
    pose(c, x, y, a, () => tube(c, false, false), 0.79);
});
ingr('vitello', c => pose(c, 0, 0, -0.52, () => veal(c)));
ingr('crudo', c => {
  pose(c, 0, -4, 0.32, () => crudo(c), 0.9);
  pose(c, 0, 3, -0.26, () => crudo(c));
});
ingr('salvia', sage);
ingr('sfoglia_verde', greenSheets);
ingr('sugo', c => crock(c, 'sugo'));
ingr('besciamella', c => crock(c, 'cream'));
ingr('melanzana', c => pose(c, 0, 0, 0.56, () => aubergine(c)));
ingr('ricotta_salata', cheese);
ingr('midollo', marrow, 20.5);
ingr('cipolla', onion);
ingr('riso', rice);
ingr('brodo', c => crock(c, 'brodo'));
ingr('zafferano', c => pose(c, 0, 0, 0, () => saffron(c), 0.83, 0.96), 20.5);
ingr('gelato', c => {
  pose(c, 0, -3, 0, () => scoop(c));
  paint(c, 'M-11 0Q-10 7 -2 8L-5 11H5L2 8Q10 7 11 0Q0 3 -11 0Z', band(c, '#9beafd', '#467cd0', 0, 10), 1.44);
  glint(c, -6, 3, 2, 0.75, 0.66);
});
ingr('acqua_fresca', pitcher);
ingr('limone', c => pose(c, 0, 0, -0.48, () => lemon(c)));
ingr('marsala', wine);
ingr(
  'mandorle',
  c => {
    pose(c, -4, -1, -0.38, () => almond(c));
    pose(c, 5, -1, 0.4, () => almond(c), 0.9);
    pose(c, 0, 6, 1.43, () => almond(c, true), 0.76);
  },
  20.5,
);
ingr('fondente', c => pose(c, 0, 0, -0.43, () => chocolate(c)));
