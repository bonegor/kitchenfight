/** Ten working counters. Food is shared with the pickup and cooking film
 * where appropriate. Size, feet, rails and wheels match the other rooms. */
import { type Ctx, glint, inkLine, shade } from '../painter';
import { formaggio, herbs, tomato, steel, brass } from './tableware';
import { band, bead, etch, leaf, oval, paint, pose, star, tile } from './maiolica';
import { almond, aubergine, chocolate, crudo, lemon, tube } from './market';
import { bacio, cutlet, fluted, lasagna, latteSlice, ricePool, tomatoSlice } from './specialPlates';
import { bench, bowl, jar, rack, station } from './stations';

const bay = '#116f6a',
  blue = '#214b83',
  red = '#b42b20',
  cream = '#fff6db',
  gold = '#ffbf32',
  plum = '#693260';

/** Enamel market cart with a striped scalloped canopy. */
function shadeCart(c: Ctx, col: string) {
  for (const x of [-43, 43]) {
    tile(c, x - 2.8, -124, 5.6, 79, 2, '#ad632a', 1.8);
    bead(c, x, -123, 5.2, gold, 1.6);
  }
  for (let i = 0; i < 7; i++) {
    const x = -56 + i * 16,
      top = -45 + (i * 90) / 7;
    const silk = i % 2 ? cream : col;
    paint(c, `M${x} -108L${top} -123h12.9L${x + 16} -108Z`, band(c, silk, shade(silk, 0.25), -124, 16, 0), 1.3);
    tile(c, x, -109, 16, 11, 5.3, band(c, silk, shade(silk, 0.18), -109, 11, 0), 1.6);
  }
  bench(c, col, true);
}

function burner(c: Ctx, x: number, y: number) {
  tile(c, x - 37, y - 18, 74, 22, 4, '#323545', 2);
  for (let i = -1; i <= 1; i++) bead(c, x + i * 19, y - 3, 3.2, i ? gold : red, 1.25);
  for (let i = -3; i <= 3; i++) {
    pose(c, x + i * 8, y - 10, 0, () => {
      paint(c, 'M-4 0Q-5 -3 0 -12Q6 -4 3 0Z', '#3cb7ec', 1.2);
      star(c, 0, -4, 3.1, cream);
    });
  }
}

function pan(c: Ctx, x: number, y: number, col: string, food: () => void) {
  pose(c, x, y, 0, () => {
    inkLine(
      c,
      [
        [29, -2],
        [57, -19],
      ],
      5,
      '#ab7a43',
      false,
      1.85,
    );
    inkLine(
      c,
      [
        [42, -10],
        [64, -23],
      ],
      8,
      '#5e3428',
      false,
      1.85,
    );
    paint(c, 'M-34 -1L-30 9Q0 24 31 9L34 -1Z', steel(c, -33, 64), 1.95);
    oval(c, 0, -1, 34, 11, col, 2.45);
    food();
    etch(c, 'M-24 9Q-16 12 -9 12', 1.8, '#ffffff');
  });
}

function paddle(c: Ctx, x: number, y: number, angle: number, w = 1) {
  pose(
    c,
    x,
    y,
    angle,
    () => {
      tile(c, -3, -44, 6, 50, 2.3, '#d58a48', 1.8);
      oval(c, 0, -47, 7.6, 11, band(c, '#eab56f', '#c57d42', -55, 19), 1.9);
      glint(c, -3, -50, 4, 1.2, -1.26);
    },
    w,
  );
}

// Capri. White marble board, soft slices and the spout of a green oil can.
station('caprese', c => {
  shadeCart(c, blue);
  pose(c, -29, -70, 0, () => {
    oval(c, 10, -5, 6, 10, gold, 1.7);
    oval(c, 11, -5, 3, 6, '#803c18', 1.1);
    paint(c, 'M-8 -8L-11 -8L-24 -22L-16 -23L-6 -15Z', brass(c, -23, 18), 1.55);
    tile(c, -10, -17, 21, 22, 5, band(c, '#539354', '#174e3c', -17, 22), 2);
    tile(c, -11, -20, 23, 5, 2.5, brass(c, -9, 21), 1.5);
    star(c, 0, -7, 5, gold);
  });
  herbs(c, 25, -73, 1.3);
  tomato(c, 12, -67, 1);
  tomato(c, 31, -67, 0.88);
  tile(c, -45, -58, 88, 14, 5, '#fce5cc', 1.8);
  for (let i = 0; i < 7; i++)
    pose(c, -34 + i * 11, -55 + Math.sin(i * 0.8) * 3, -0.33, () => (i % 2 ? latteSlice(c) : tomatoSlice(c)), 0.93, 1.15);
  leaf(c, 4, -56, -0.92, 0.93);
  leaf(c, 2, -56, 0.36, 1.2);
  leaf(c, 2, -56, 1.36, 0.98);
});

// Gricia. A guanciale cheek tied up at the larder's brass hooks.
station('gricia', c => {
  rack(c, '#964321');
  pose(c, -21, -83, 0.14, () => {
    paint(c, 'M-7 0L8 0Q25 37 20 48Q3 56 -18 50Q-23 37 -7 0Z', band(c, '#aa4933', '#7b261c', 1, 55), 2);
    etch(c, 'M-7 1H9M-10 9H11M-15 19L16 25M-12 30L15 14M-17 42L18 31M-17 34L19 40', 1.55, '#ffdda0');
    oval(c, 1, 47, 19.5, 7.3, '#ffefe0', 1.8);
    etch(c, 'M-14 47Q-9 44 -1 46T14 45M-9 50L0 49L9 50', 2.16, '#c1342a');
  });
  formaggio(c, 19, -35, 0.91);
  pose(c, 23, -60, -0.18, () => {
    tile(c, -9, -18, 18, 33, 5, '#fcaf3c', 2);
    tile(c, -9, -13, 18, 22, 3, '#fff6de', 1.4);
    for (let i = 0; i < 3; i++) pose(c, 0, -8 + i * 5, 0.08, () => tube(c), 0.68);
    star(c, 5, -12, 3, gold);
  });
  for (let i = 0; i < 6; i++) bead(c, i * 5 - 15, -24 + (i % 2) * 2, 2.5, '#653427', 1.1);
});

station('saltimbocca', c => {
  bench(c, '#5d8747');
  pose(c, 36, -65, 0, () => {
    paint(c, 'M-8 8V-17Q-8 -22 -4 -24V-40H4V-24Q8 -22 8 -17V8Z', band(c, '#a5c69c', '#427149', -35, 40), 1.85);
    tile(c, -4, -43, 8, 7, 2, '#deac59', 1.45);
    tile(c, -8, -14, 16, 16, 2, cream, 1.42);
    leaf(c, -4, -1, 0.54, 0.64, '#94ac43');
    etch(c, 'M-4 -28V-35', 1.65, '#deffcc');
  });
  burner(c, -10, -53);
  pan(c, -10, -78, '#dd9b47', () => {
    for (const i of [-1, 0, 1]) pose(c, i * 17, -3 + Math.abs(i) * 2, -0.26, () => cutlet(c), 1.16, 0.94);
  });
  pose(c, 32, -53, 0.2, () => crudo(c), 1.52, 1.37);
  leaf(c, 28, -48, -0.56, 0.84, '#739b4a');
  leaf(c, 29, -48, 1.5, 0.9, '#42764d');
});

station('lasagne', c => {
  bench(c, '#285940');
  // Drying rack for the spinach sheets. Each fold follows the top rail.
  for (const x of [-42, 42]) tile(c, x - 3, -113, 6, 56, 1, '#984824', 1.9);
  tile(c, -52, -119, 104, 11, 5, '#a25222', 1.95);
  for (const x of [-29, 0, 29]) {
    pose(c, x, -113, 0, () => {
      paint(c, 'M-11 0Q-10 -9 4 -8Q12 -7 11 1L12 36Q-1 40 -12 37Z', band(c, '#90b22e', '#407237', -8, 43), 1.9);
      etch(c, 'M-9 -3Q-3 -8 6 -4M-8 1V29', 2, '#deea78');
      etch(c, 'M-3 -2V33M5 5V31', 1.4, '#59863b');
    });
  }
  tile(c, -47, -76, 94, 29, 6, blue, 1.95);
  tile(c, -44, -75, 88, 22, 4, '#ffe9ba', 1.42);
  pose(c, 0, -74, 0, () => lasagna(c), 1.14, 0.91);
  for (let i = -4; i <= 4; i++) star(c, i * 10, -50, 2.38, cream);
});

station('norma', c => {
  shadeCart(c, plum);
  jar(c, -35, -62, 0.86);
  jar(c, -19, -65, 1.02);
  for (const [x, y, a] of [
    [5, -73, 0.7],
    [24, -76, -0.26],
    [37, -64, 0.5],
    [12, -54, 1.16],
    [-16, -54, 0.26],
  ]) {
    pose(c, x, y, a, () => aubergine(c), 1.39);
  }
  tomato(c, -34, -51, 0.91);
  herbs(c, 34, -47, 0.93);
});

// Saffron threads and copper simmering pots on the pass.
station('risotto', c => {
  bench(c, '#c67419');
  burner(c, -9, -53);
  tile(c, -6, -99, 18, 23, 4, band(c, '#e4fbff', '#6999af', -99, 21), 1.65);
  etch(c, 'M3 -85L4 -114', 3.2, '#4d872f');
  oval(c, 3, -97, 9.5, 2.4, '#abd4db', 1.1);
  pose(c, 1, -111, 0.24, () => {
    for (let i = 0; i < 4; i++) {
      pose(c, i * 3, 0, 0.34 * i, () => paint(c, 'M0 16Q-15 -1 -4 -16Q12 -6 0 16Z', band(c, '#ca70df', '#773f93', -17, 33), 1.6));
    }
    etch(c, 'M0 6L-7 -16M2 5L4 -17M3 9L11 -11', 2.45, red);
  });
  bowl(c, 26, -67, 0.9, '#b85022', '#ffbc3d');
  pan(c, -9, -77, '#f88808', () => pose(c, 0, -1, 0, () => ricePool(c, true), 0.76, 0.62));
  paddle(c, -23, -79, -0.56, 0.92);
  for (let i = 0; i < 3; i++) etch(c, `M${24 + i * 6} -52q-3 -4 7 -8`, 1.6, red);
});

station('affogato', c => {
  bench(c, bay, true);
  // Lever espresso machine with gauge and a waiting cup.
  tile(c, -45, -111, 56, 60, 8, band(c, bay, '#133f4c', -110, 61), 2.3);
  tile(c, -38, -113, 43, 9, 3, steel(c, -40, 48), 2.1);
  tile(c, -38, -89, 43, 33, 3, '#38241e', 1.8);
  tile(c, -34, -93, 33, 13, 5, steel(c, -32, 37), 2.1);
  tile(c, -27, -83, 19, 6, 2, gold, 1.35);
  inkLine(
    c,
    [
      [-28, -89],
      [-54, -81],
    ],
    4.6,
    '#51312a',
    false,
    1.6,
  );
  inkLine(
    c,
    [
      [-30, -93],
      [-23, -127],
    ],
    3.6,
    '#a8c7d7',
    false,
    1.65,
  );
  bead(c, -22, -127, 5.4, '#602315', 1.7);
  bead(c, -7, -100, 9, gold, 1.6);
  oval(c, -7, -100, 6.1, 6.1, cream, 0.8);
  etch(c, 'M-7 -99L-3 -102', 1.5, red);
  oval(c, -18, -56, 16, 4, cream, 1.34);
  oval(c, -5, -65, 5, 4, cream, 1.51);
  tile(c, -28, -70, 21, 13, 5, cream, 1.6);
  oval(c, -17, -69, 10, 3, '#61341a', 1.3);
  etch(c, 'M-19 -78V-68', 2.45, '#ad5919');
  pose(c, 28, -76, 0, () => fluted(c, 'affogato'), 1.03);
  for (let i = 0; i < 4; i++)
    pose(c, 4 + i * 6, -51 + (i % 2) * 3, 0.45 + i * 0.67, () => {
      oval(c, 0, 0, 5.2, 3.8, '#74341b', 1.4);
      etch(c, 'M-3 -1Q-1 1 4 0', 1, '#e9985d');
    });
});

station('granita', c => {
  shadeCart(c, bay);
  for (let i = 0; i < 5; i++) pose(c, -35 + i * 14, -77 + Math.sin(i) * 7, 0.17 * i, () => lemon(c), 0.9);
  // Ice shaver and chilled footed glass.
  pose(c, -23, -58, 0, () => {
    tile(c, -21, -19, 42, 27, 6, steel(c, -19, 41), 1.85);
    oval(c, 0, -18, 21, 6, '#9cc6d7', 1.8);
    for (const [x, y, a] of [
      [-8, -20, 0.1],
      [6, -24, 0.54],
      [0, -30, -0.31],
    ]) {
      pose(c, x, y, a, () => {
        tile(c, -8, -6, 16, 14, 2, '#d7faff', 1.6);
        etch(c, 'M-4 -1L-2 -3M-4 4L3 -3', 2, '#ffffff');
      });
    }
    star(c, -2, 0, 7, '#f3ffff', 0.88, 6);
  });
  pose(c, 21, -67, 0, () => fluted(c, 'granita'), 0.93);
  pose(c, 33, -47, -0.5, () => lemon(c), 0.88);
});

station('zabaione', c => {
  bench(c, '#913a32', true);
  // A whisk in a copper bowl, set in a larger pan over gentle steam.
  tile(c, -43, -72, 59, 24, 7, steel(c, -45, 60), 2.3);
  oval(c, -13, -71, 32, 8, '#8dc6dd', 1.9);
  bowl(c, -14, -77, 1.27, '#c86426', '#ffc73d');
  pose(c, -12, -84, -0.43, () => {
    tile(c, -4, -57, 8, 29, 4, '#91452c', 1.9);
    glint(c, -2, -50, 4, 1, -1.59);
    for (const width of [11, 5]) oval(c, 0, -14, width, 17, '#ffffee3d', 1.7);
    etch(c, 'M0 -31V0', 1.7);
    tile(c, -5, -34, 10, 6, 2, steel(c, -5, 10), 1.4);
  });
  pose(c, 30, -68, 0, () => fluted(c, 'zabaione'), 0.87);
  oval(c, -5, -52, 8, 6.2, '#eeaa5a', 1.6, -0.36);
  glint(c, -7, -55, 2.4, 1);
});

station('baci', c => {
  bench(c, red);
  // A free-standing display with a second tier of almond domes.
  tile(c, -51, -73, 102, 17, 5, band(c, cream, '#d29755', -74, 18), 1.95);
  tile(c, -50, -65, 100, 6, 3, bay, 1.35);
  tile(c, -6, -105, 12, 34, 4, brass(c, -6, 12), 2);
  tile(c, -35, -101, 70, 8, 3, brass(c, -35, 70), 1.8);
  bead(c, 0, -123, 6, gold, 1.9);
  for (const [x, y, s] of [
    [-22, -111, 0.87],
    [0, -111, 0.87],
    [22, -111, 0.87],
    [-35, -81, 0.98],
    [-12, -81, 0.97],
    [11, -81, 0.96],
    [34, -81, 0.97],
  ]) {
    pose(c, x, y, x * 0.003, () => bacio(c), s);
  }
  pose(c, 30, -54, 0.26, () => chocolate(c), 1.19);
  for (const i of [-1, 0, 1]) pose(c, i * 10 - 16, -53 - (i % 2) * 3, 0.93 * i, () => almond(c, true), 0.67);
});
