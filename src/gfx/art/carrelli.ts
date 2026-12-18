/** Dining-room trolleys. Same soft footprint as the dessert cart. */
import { type Ctx, glint, inkLine, line, volume, speckle } from '../painter';
import { defineSprite } from '../sprites';
import { oval, box, poly, curve, transform, brass, steel, leaf, formaggio } from './tableware';

const cream = '#fff4d2',
  olive = '#486e41',
  marmalade = '#ee9732',
  claret = '#973639';

function trolley(name: string, enamel: string, paint: (c: Ctx) => void) {
  defineSprite({
    id: 'prop.trattoria.' + name,
    w: 100,
    h: 104,
    ax: 48,
    ay: 94,
    draw(c) {
      oval(c, 1, -3, 43, 9.5, 'rgba(63,32,28,.26)', 0);
      for (const x of [-31, 31]) {
        oval(c, x, -5, 6, 6, '#442c29', 1.8);
        oval(c, x, -5, 3.2, 3.2, brass(c, x - 3, 6), 1.1);
        box(c, x - 2, -48, 4, 39, 2, '#c59239');
      }
      inkLine(
        c,
        [
          [30, -46],
          [37, -53],
          [37, -64],
          [44, -67],
        ],
        2.8,
        '#d9993a',
        true,
        1.5,
      );
      box(c, -36, -19, 72, 10, 3, enamel, 1.8);
      box(c, -36, -20.5, 72, 5, 2, brass(c, -36, 72), 1);
      // The folded linen on the lower shelf is picked out at game scale.
      for (let i = 0; i < 3; i++) {
        const y = -24 - i * 4;
        box(c, -26 + (i % 2), y, 34, 5, 2, cream, 1);
        box(c, -20, y + 0.25, 4, 3, 0, enamel, 0);
      }
      for (let i = 0; i < 5; i++) oval(c, 18, -20.5 - i * 2.6, 9, 2.2, '#f4e3bf', 0.8);
      box(c, -39, -49, 78, 13, 3, enamel, 1.8);
      for (const x of [-30, 30]) oval(c, x, -40, 1.7, 1.6, '#ffdc7f', 0.75);
      box(c, -14, -43, 28, 4.7, 2, brass(c, -14, 28), 0.95);
      box(c, -41, -56, 82, 12, 4, '#af5e2e', 1.8);
      line(
        c,
        [
          [-38, -48],
          [38, -48],
        ],
        1.4,
        '#efae51',
      );
      paint(c);
    },
  });
}

function bunch(c: Ctx, x: number, y: number) {
  leaf(c, x - 1, y - 5, -0.8, 0.72);
  for (const [dx, dy] of [
    [-5, -3],
    [4, -2],
    [-1, -5],
    [-5, 2],
    [5, 4],
    [-1, 1],
    [0, 7],
  ]) {
    oval(c, x + dx, y + dy, 3.6, 3.6, volume(c, x + dx, y + dy, 4, '#873656'), 0.95);
    glint(c, x + dx - 1, y + dy - 1, 0.95, 0.7);
  }
}
trolley('formaggi', '#875229', (c) => {
  formaggio(c, -14, -60, 0.98);
  // A short cheese knife lodged in the rind.
  transform(c, -20, -75, 0.48, 1, () => {
    poly(
      c,
      [
        [-3, -5],
        [2, -4],
        [3, 3],
        [-3, 4],
      ],
      steel(c, -3, 6),
      1.15,
    );
    box(c, -2.6, -13, 5.2, 10, 2, '#823722', 1.4);
    oval(c, -0.5, -10.5, 1, 1, '#ffc763', 0.5);
  });
  poly(
    c,
    [
      [9, -57],
      [9, -67],
      [26, -70],
      [32, -64],
      [32, -54],
      [19, -52],
    ],
    '#ffeca7',
  );
  poly(
    c,
    [
      [9, -67],
      [25, -70],
      [32, -64],
      [18, -62],
    ],
    '#f6bc49',
    1.1,
  );
  bunch(c, 6, -53);
});

function fiasco(c: Ctx, x: number, y: number, k: number, wine: string) {
  transform(c, x, y, 0, k, () => {
    curve(
      c,
      [
        [-7, 0],
        [-10, -10],
        [-7, -18],
        [-4, -21],
        [-3, -33],
        [3, -33],
        [4, -21],
        [8, -16],
        [10, -10],
        [7, 0],
      ],
      wine,
      1.7,
    );
    box(c, -4, -36, 8, 7, 1.3, claret, 1.2);
    line(
      c,
      [
        [-3, -32],
        [3, -32],
      ],
      1.25,
      '#ffc450',
    );
    line(
      c,
      [
        [-1, -26],
        [-1, -22],
        [-4, -18],
      ],
      1.5,
      '#c7e595',
      true,
    );
    curve(
      c,
      [
        [-10, -10],
        [0, -9],
        [10, -10],
        [8, 0],
        [0, 2],
        [-8, 0],
      ],
      '#ce843c',
      1.2,
    );
    for (let i = -8; i <= 8; i += 3.8)
      line(
        c,
        [
          [i, -8],
          [i * 0.85, -1],
        ],
        1.4,
        '#ffdc82',
      );
    oval(c, 1, -13, 6.2, 4.4, cream, 1);
    oval(c, 1, -13, 2.1, 2.3, claret, 0.45);
  });
}
trolley('vini', '#1d5951', (c) => {
  fiasco(c, -23, -54, 0.9, '#432036');
  fiasco(c, -8, -51, 1.03, olive);
  // Curved crystal with the bright rim kept transparent.
  for (const x of [13, 26]) {
    oval(c, x, -51, 5, 1.65, cream, 0.92);
    inkLine(
      c,
      [
        [x, -52],
        [x, -60],
      ],
      1.25,
      cream,
      false,
      0.68,
    );
    curve(
      c,
      [
        [x - 5, -73],
        [x + 5, -73],
        [x + 6, -65],
        [x, -59],
        [x - 6, -65],
      ],
      'rgba(219,237,254,.53)',
      1.2,
    );
    curve(
      c,
      [
        [x - 4.9, -68],
        [x + 4.9, -68],
        [x + 4.3, -63],
        [x, -61],
        [x - 4.3, -63],
      ],
      claret,
      0.6,
    );
    glint(c, x - 3, -68, 2.35, 0.8, -1.47);
  }
  bunch(c, 0, -52);
});

trolley('dessert_cart', '#67303c', (c) => {
  // A cut from the tray, with a pair of freshly filled cannoli.
  oval(c, 0, -51, 37, 5.3, cream, 1.3);
  box(c, -34, -70, 38, 19, 3, '#f1bc72');
  for (const y of [-67, -60]) {
    box(c, -33, y, 36, 5, 1.6, '#a4542b', 0);
    for (let i = 0; i < 5; i++) box(c, -32 + i * 7, y + 0.6, 5.6, 3.8, 2, '#eea049', 0);
    box(c, -33, y + 4, 36, 3.5, 1, cream, 0.5);
  }
  box(c, -34, -74, 38, 10, 3, '#703222', 1.45);
  line(
    c,
    [
      [-32, -66],
      [1, -66],
    ],
    1.35,
    '#f1d89b',
  );
  speckle(c, -15, -70, 17, 3.2, 38, '#d58b61', 0.8, 3, 0.8);
  inkLine(
    c,
    [
      [-10, -75],
      [-14, -82],
      [-21, -83],
    ],
    1.4,
    '#cfa358',
    true,
    0.65,
  );
  oval(c, -19, -74, 4.4, 4, volume(c, -19, -74, 4.5, '#c42a29'), 1);
  leaf(c, -19, -78, 0.96, 0.53);
  for (const [x, y, a] of [
    [15, -60, -0.32],
    [26, -57, -0.56],
    [20, -69, -0.74],
  ]) {
    transform(c, x, y, a, 1, () => {
      box(c, -5, -9, 10, 18, 4, '#eeaa47', 1.2);
      line(
        c,
        [
          [-4, -3],
          [4, 2],
        ],
        1,
        '#a95326',
      );
      for (const end of [-1, 1]) {
        oval(c, 0, end * 8.6, 4.8, 3, cream, 1);
        oval(c, -0.3, end * 9, 2, 1.6, end === -1 ? olive : claret, 0.45);
      }
    });
  }
});
trolley('cassata', claret, (c) => {
  oval(c, -4, -51, 31, 6, cream, 1.4);
  // Candied orange peel, pistachio marzipan and piped icing under a bell jar.
  box(c, -24, -66, 40, 14, 4, '#76a441', 1);
  for (let i = 0; i < 5; i++) {
    const x = -23 + i * 8;
    poly(
      c,
      [
        [x, -63],
        [x + 4, -54],
        [x + 7, -63],
      ],
      cream,
      0.4,
    );
  }
  oval(c, -4, -66, 20, 5.1, cream, 0.9);
  for (let i = -1; i <= 1; i++) oval(c, -4 + i * 10, -66.5, 4.4, 1.85, marmalade, 0.7, i * 0.4);
  for (const x of [-11, 2]) oval(c, x, -70, 3.8, 3.3, '#c71d29', 0.9);
  leaf(c, -5, -70, -0.31, 0.48);
  oval(c, -4, -86, 4.5, 4.5, brass(c, -8, 8), 1.25);
  curve(
    c,
    [
      [-30, -53],
      [-29, -68],
      [-20, -79],
      [-4, -83],
      [12, -79],
      [21, -68],
      [22, -53],
      [0, -51],
    ],
    'rgba(206,240,255,.17)',
    1.65,
  );
  line(
    c,
    [
      [-25, -65],
      [-22, -72],
      [-15, -76],
    ],
    3,
    '#fffada',
    true,
    0.86,
  );
  line(
    c,
    [
      [-31, -53],
      [-13, -50],
      [10, -50],
      [24, -53],
    ],
    1.7,
    '#fff6b8',
    true,
  );
  inkLine(
    c,
    [
      [26, -51],
      [32, -65],
    ],
    1.9,
    '#ddb55b',
    true,
    1.05,
  );
  oval(c, 32, -66, 3.7, 5.4, steel(c, 29, 7), 1, 0.38);
});
