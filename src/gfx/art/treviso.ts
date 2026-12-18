/** Tiramisù di Treviso. Coffee, powdered sugar and a very short swim. */
import { thrower, windUp } from './throws';
import { defineSprite } from '../sprites';
import {
  type Ctx,
  type Pt,
  type Fill,
  INK,
  shape,
  circlePath,
  ellipsePath,
  roundRectPath,
  polyPath,
  smoothPath,
  starPath,
  line,
  inkLine,
  glint,
  face,
  eye,
  brow,
  mouth,
  legs,
  arm,
  rng,
  glow,
  vgrad,
} from '../painter';
import { ingr } from './recipes_ingredients';
import { bead, fountain, sparks } from './secondAct';
import { registerBoss } from './bosses_a';

const SUGAR = '#fff9e7',
  STEAM = '#fffef9',
  COFFEE = '#6f3022',
  HONEY = '#ffae30';
const GOLD = '#ffe05a',
  PORT = '#9b2046',
  GLAZE = '#40e3ea',
  BLUE = '#134686';
const PI = Math.PI;
function oval(c: Ctx, x: number, y: number, w: number, h: number, fill: Fill, ink = 1.6, rot = 0) {
  shape(c, (p) => ellipsePath(p, x, y, w, h, rot), { fill, ink, shadow: 'none' });
}
function rect(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: Fill, ink = 1.6) {
  shape(c, (p) => roundRectPath(p, x, y, w, h, r), { fill, ink, shadowOffset: [-1.6, -2.0] });
}
function detail(c: Ctx, pts: Pt[], fill: Fill, ink = 0) {
  shape(c, (p) => polyPath(p, pts), { fill, ink, shadow: 'none' });
}
function place(c: Ctx, x: number, y: number, scale: number, a: number, draw: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(scale, scale);
  draw();
  c.restore();
}

/** White china, a blue stripe and crema. */
function demitasse(c: Ctx) {
  oval(c, 0, 5.2, 10.4, 3.9, '#c6e7ff');
  oval(c, 0, 5, 7.3, 2.3, BLUE, 0);
  oval(c, 7.2, -1.6, 3, 2.9, '#ffffff', 1.5);
  oval(c, 7.3, -1.6, 1.3, 1.2, '#76472d', 0);
  shape(
    c,
    (p) => {
      p.moveTo(-8, -5);
      p.quadraticCurveTo(-7.3, 6, -1, 6);
      p.quadraticCurveTo(6, 6, 6.5, -5);
      p.closePath();
    },
    { fill: STEAM, shadow: '#a8bbeb', ink: 1.6 },
  );
  line(
    c,
    [
      [-6.5, 0],
      [-1, 1.6],
      [5, 0],
    ],
    1,
    BLUE,
    true,
  );
  oval(c, -0.75, -5, 7.25, 2.9, '#fffdf8', 1.3);
  oval(c, -0.7, -4.7, 6.2, 2.0, '#d38038', 0);
  oval(c, 0, -4.35, 4.8, 1.55, '#4e2318', 0);
  glint(c, -3.1, -5.3, 1.7, 0.52, -0.12);
}
ingr('caffe', demitasse);

ingr('zucchero', (c) => {
  function cube(x: number, y: number, a: number) {
    place(c, x, y, 1, a, () => {
      const corners: Pt[] = [
        [-5, -3],
        [0, -5.7],
        [5, -3],
        [5, 3],
        [0, 5.5],
        [-5, 3],
      ];
      detail(c, corners, STEAM, 1.6);
      detail(
        c,
        [
          [0, -0.5],
          [4.5, -2.8],
          [4.5, 2.7],
          [0, 4.7],
        ],
        '#99bde1',
      );
      detail(
        c,
        [
          [0, -0.5],
          [-4.5, -2.8],
          [-4.5, 2.7],
          [0, 4.7],
        ],
        '#d8edf8',
      );
      line(
        c,
        [
          [-4.5, -2.7],
          [0, -0.5],
          [4.5, -2.7],
        ],
        0.6,
        '#758bc4',
      );
      for (const [px, py] of [
        [-2, 1],
        [1.8, 1.8],
        [3, 0],
      ])
        oval(c, px, py, 0.55, 0.55, '#fff', 0);
    });
  }
  cube(0, -5, -0.12);
  cube(5, 3, 0.07);
  cube(-5, 4, -0.1);
});

ingr('mascarpone', (c) => {
  rect(c, -9.1, -3, 18.2, 12.2, 3.8, '#219a80');
  line(
    c,
    [
      [-8.6, 3.8],
      [0, 5.9],
      [8.6, 3.8],
    ],
    2.4,
    SUGAR,
    true,
  );
  oval(c, 0, -3, 10, 4.1, SUGAR);
  shape(
    c,
    (p) => {
      p.moveTo(-8, -3);
      p.bezierCurveTo(-8, -7, 0, -6, 0.5, -10);
      p.bezierCurveTo(2, -7, 7, -8, 8, -3);
      p.bezierCurveTo(6, 0.2, -6, 0.4, -8, -3);
    },
    { fill: '#fff6d0', ink: 1.3, shadow: '#f3c281' },
  );
  line(
    c,
    [
      [-6, -3.6],
      [-1, -5.1],
      [1, -6.8],
    ],
    1.2,
    STEAM,
    true,
  );
  oval(c, 0, 5, 2.7, 2.9, '#e84134', 0.95);
  glint(c, -1, 3.7, 1);
});

function biscuit(c: Ctx) {
  rect(c, -3.6, -10, 7.2, 20, 3.6, '#cf7626', 1.45);
  rect(c, -3, -9.6, 5.5, 18.3, 2.8, '#ffc460', 0);
  line(
    c,
    [
      [-1.6, -6.2],
      [-1.6, 5.3],
    ],
    0.85,
    '#ffe693',
  );
  const random = rng(1637);
  for (let i = 0; i < 18; i++) {
    oval(c, random() * 4 - 2, random() * 15 - 7.5, 0.4, 0.48, i % 5 ? STEAM : '#aa531c', 0);
  }
}
ingr('savoiardi', (c) => {
  for (let i = -1; i <= 1; i++) place(c, i * 5.2, i * 1.7, 0.92, 0.46 - i * 0.1, () => biscuit(c));
});

ingr('cacao', (c) => {
  rect(c, -7.8, -7.4, 15.6, 16.9, 3.2, '#b72e32');
  oval(c, 0, -6.7, 7.9, 3.1, GOLD);
  oval(c, 0, -6.7, 6.2, 2.2, COFFEE, 0);
  line(
    c,
    [
      [-7.6, 6.2],
      [0, 7.2],
      [7.6, 6.2],
    ],
    1.4,
    HONEY,
    true,
  );
  oval(c, 0, 1.7, 6.2, 4.1, '#ffeeaf', 0.8);
  oval(c, 0, 1.5, 2.6, 3.6, COFFEE, 0.8, 0.7);
  line(
    c,
    [
      [2, -1],
      [0.2, 1.4],
      [-1.9, 4.1],
    ],
    0.85,
    '#f3a965',
    true,
  );
  inkLine(
    c,
    [
      [-3, -7],
      [9.2, -10.5],
    ],
    1.5,
    SUGAR,
    false,
    0.85,
  );
  oval(c, -4, -7.5, 4, 2.1, '#bf7446', 0.9, -0.15);
  oval(c, -4, -8.5, 3.6, 1.8, COFFEE, 0.75, -0.15);
});

defineSprite({
  id: 'dish.tiramisu',
  w: 120,
  h: 80,
  res: 4,
  draw(c) {
    oval(c, 0, 13, 56, 23, '#9bacc9', 2.2);
    oval(c, 0, 10, 56, 23, STEAM, 2.2);
    oval(c, 0, 10, 51, 19, '#fff6d7', 1.6);
    oval(c, 0, 10, 45, 16, '#e1d3c3', 1);
    line(
      c,
      [
        [-48, 15],
        [-38, 21],
        [-17, 26],
        [4, 27],
        [24, 25],
        [40, 20],
      ],
      1.7,
      BLUE,
      true,
    );
    place(c, 35, -13, 1.95, 0.02, () => demitasse(c));
    // A wedge cut from a round mould. Each stripe recedes along the cut face.
    const sides: Pt[] = [
      [-38, -21],
      [-16, -30],
      [23, -9],
      [23, 14],
      [-12, 23],
      [-38, 10],
    ];
    detail(c, sides, '#fbe7b4', 2.7);
    for (const top of [0, -13]) {
      detail(
        c,
        [
          [-38, top - 5],
          [-12, top + 7],
          [23, top - 1],
          [23, top + 6],
          [-12, top + 15],
          [-38, top + 2],
        ],
        '#a25932',
      );
      for (let i = 0; i < 4; i++) oval(c, -7.5 + i * 8.15, top + 10.2 - i * 1.99, 3.5, 2.65, '#efab52', 0, -0.22);
      line(
        c,
        [
          [-37, top - 6],
          [-12, top + 6],
          [22, top - 2],
        ],
        1.2,
        STEAM,
      );
    }
    detail(
      c,
      [
        [-38, -21],
        [-12, -8],
        [-12, 22],
        [-38, 10],
      ],
      'rgba(94,31,20,0.26)',
    );
    const top: Pt[] = [
      [-38, -21],
      [-16, -30],
      [23, -9],
      [-12, 0],
    ];
    detail(c, top, '#6a301e', 1.9);
    c.save();
    c.beginPath();
    polyPath(c, top);
    c.clip();
    const random = rng(314);
    for (let i = 0; i < 400; i++) oval(c, random() * 64 - 39, random() * 32 - 30, 0.55, 0.42, i % 2 ? '#a84e24' : '#401509', 0);
    c.restore();
    line(
      c,
      [
        [-38, -20],
        [-12, -2],
        [23, -9],
      ],
      1.3,
      '#e59444',
    );
    for (const [x, y, a] of [
      [25, 20, 0.35],
      [34, 15, -0.4],
      [36, 21, -0.85],
    ]) {
      oval(c, x, y, 4.3, 2.8, '#763c29', 1.1, a);
      line(
        c,
        [
          [x - 3 * Math.cos(a), y - 3 * Math.sin(a)],
          [x, y + 0.65],
          [x + 3 * Math.cos(a), y + 3 * Math.sin(a)],
        ],
        0.8,
        '#f9b46b',
        true,
      );
    }
  },
});

/** Ceramics on an occasional table for the evening service. */
defineSprite({
  id: 'prop.trattoria.espresso',
  w: 94,
  h: 112,
  ax: 47,
  ay: 94,
  draw(c) {
    oval(c, 0, 0, 34, 10, 'rgba(61,20,22,.26)', 0);
    for (const side of [-1, 1]) {
      inkLine(
        c,
        [
          [0, -35],
          [0, -9],
          [side * 22, -4],
          [side * 25, 1],
        ],
        5.6,
        '#694137',
        true,
        1.6,
      );
    }
    oval(c, 0, -40, 37, 14, '#5e271f', 2.4);
    oval(c, 0, -45, 37, 14.4, '#ba6331', 2);
    oval(c, 0, -45, 32, 12, '#fff1c5', 1.2);
    line(
      c,
      [
        [-29, -43],
        [-17, -38],
        [2, -36],
        [18, -38],
        [29, -43],
      ],
      1.6,
      '#d74740',
      true,
    );
    place(c, 9, -49, 1.21, 0, () => demitasse(c));
    for (const x of [-18, -11]) place(c, x, -47, 0.79, -0.72, () => biscuit(c));
    for (const dx of [-5, 3])
      line(
        c,
        [
          [9 + dx, -63],
          [11 + dx, -70],
          [8 + dx, -77],
          [10 + dx, -83],
        ],
        2.6,
        STEAM,
        true,
        0.52,
      );
  },
});

const bob = (f: number) => (f % 2 === 0 ? 0 : 1.5);
const swing = (f: number) => Math.sin((f * PI) / 2);

defineSprite({
  id: 'enemy.albume',
  w: 40,
  h: 43,
  ax: 20,
  ay: 31,
  frames: 4,
  flash: true,
  res: 3,
  draw(c, f) {
    legs(c, 0, 1, f, { len: 4, spread: 9, shoe: BLUE, thick: 3.2, stride: 7 });
    c.translate(0, -bob(f));
    c.rotate(0.08 * swing(f));
    shape(
      c,
      (p) => {
        p.moveTo(-11, 1);
        p.bezierCurveTo(-17, -6, -12, -12, -8, -13);
        p.bezierCurveTo(-10, -19, 0, -19, -1 + swing(f) * 2, -26);
        p.bezierCurveTo(2, -25, 7, -20, 7, -16);
        p.bezierCurveTo(14, -16, 11, -11, 13, -8);
        p.bezierCurveTo(18, 2, 6, 6, -3, 4);
        p.closePath();
      },
      { fill: STEAM, shadow: '#8dc5f2', shadowOffset: [-3, -4], ink: 2.1, rim: '#fff' },
    );
    line(
      c,
      [
        [-9, -12],
        [-4, -13],
        [0, -16],
      ],
      1.4,
      '#9acee8',
      true,
    );
    line(
      c,
      [
        [-1, 1],
        [7, 1],
        [11, -2],
      ],
      1.2,
      SUGAR,
      true,
    );
    face(c, 1, -7.1, { eyeR: 3.7, spacing: 8.2, mouthW: 6, mouthY: 5.7, mood: 'angry', iris: '#4286bc', look: [0.5, 0] });
  },
});

thrower(
  'liquore',
  55,
  64,
  49,
  (c, f, pose) => {
    legs(c, 0, 1, f, { len: 6, spread: 12, shoe: PORT, stride: 7, thick: 3.8 });
    c.translate(0, -bob(f));
    c.rotate(pose ? [0, -0.07, 0.11, 0.055][pose] : 0.045 * swing(f));
    for (const s of [-1, 1]) {
      const y = pose ? [0, -14, -20, -8][pose] : -7 + s * 4 * swing(f);
      arm(c, 9 * s, -9, 19 * s, y, { hand: '#ffdf9a', handR: 3.6, thick: 3.2 });
    }
    const bottle = (p: Ctx) => {
      p.moveTo(-5, -36);
      p.lineTo(5, -36);
      p.lineTo(5, -25);
      p.bezierCurveTo(20, -19, 16, 3, 9, 4);
      p.lineTo(-9, 4);
      p.bezierCurveTo(-16, 3, -20, -19, -5, -25);
      p.closePath();
    };
    shape(c, bottle, { fill: '#ecb8ff', shadow: '#af60cb', ink: 2.25, rim: '#fff' });
    c.save();
    c.beginPath();
    bottle(c);
    c.clip();
    shape(
      c,
      (p) =>
        smoothPath(p, [
          [-19, -19],
          [-6, -20 + swing(f) * 2],
          [8, -18 - swing(f) * 2],
          [19, -20],
          [16, 5],
          [-20, 6],
        ]),
      { fill: '#912574', shadow: '#5e154d', ink: 1.1 },
    );
    oval(c, 0, -2, 18.5, 4.2, HONEY, 0);
    c.restore();
    // The cork jumps as pressure builds. A spray of syrup follows.
    c.save();
    c.translate(pose === 3 ? -12 : 0, [0, -39, -43, -49][pose]);
    c.rotate([0, -0.21, 0.11, -0.62][pose]);
    rect(c, -4.1, -3, 8.2, 7.7, 2.2, '#d58444', 1.8);
    c.restore();
    rect(c, -6.8, -37.4, 13.6, 5.2, 2.1, GOLD, 1.8);
    rect(c, -6.8, -29, 13.6, 4.6, 1.8, '#f84552', 1.5);
    detail(
      c,
      [
        [0, -31],
        [4, -27],
        [0, -23],
        [-4, -27],
      ],
      GLAZE,
      1,
    );
    windUp(c, 0, -37, pose, '#f235bd');
    if (pose === 3) {
      for (const sign of [-1, 1]) {
        oval(c, sign * 11, -40, 2.1, 3, '#d3269f', 1);
        oval(c, sign * 15, -33, 1.35, 1.5, '#d3269f', 0.7);
      }
    }
    glint(c, -8, -20.4, 3.4, 1.8, -0.7);
    line(
      c,
      [
        [-12, -15],
        [-13, -11],
        [-12.5, -7],
      ],
      1.35,
      '#ffd9fc',
      true,
    );
    face(c, 1, -12.2, { eyeR: 4.7, spacing: 9.6, mouthW: 10, mouthY: 7.8, mood: 'evil', teeth: true, iris: '#fab02a', look: [0.7, 0] });
  },
  27,
  3,
);

defineSprite({
  id: 'enemy.inzuppato',
  w: 59,
  h: 62,
  ax: 27,
  ay: 46,
  frames: 4,
  flash: true,
  res: 3,
  draw(c, f) {
    for (const s of [-1, 1]) {
      const lift = swing(f) * s * 2;
      inkLine(
        c,
        [
          [s * 6, 0],
          [s * 7, 6 + lift],
        ],
        3,
        '#af6028',
      );
      detail(
        c,
        [
          [s * 5, 5 + lift],
          [s * 11, 4 + lift],
          [s * 17, 8 + lift],
          [s * 6, 10 + lift],
        ],
        GLAZE,
        1.8,
      );
    }
    c.translate(0, -bob(f));
    c.rotate(0.11 + 0.065 * swing(f));
    rect(c, -11.2, -35, 22.4, 39, 10.8, '#f49e38', 2.2);
    line(
      c,
      [
        [-7, -27],
        [-3, -31],
        [2, -31],
      ],
      2.4,
      '#ffe696',
      true,
    );
    const random = rng(785);
    for (let i = 0; i < 22; i++) oval(c, random() * 16 - 8, random() * 25 - 29, 0.82, 0.7, i % 2 ? '#aa581b' : SUGAR, 0);
    // The coffee creeps upward while the fins kick.
    shape(
      c,
      (p) =>
        smoothPath(p, [
          [-11, -8],
          [-5, -6],
          [2, -9],
          [10, -7],
          [9, 0],
          [6, 2.7],
          [1, 6],
          [-6, 4],
          [-10, 1],
        ]),
      { fill: COFFEE, ink: 1.8, shadow: '#461d19' },
    );
    glint(c, -6.5, -3.7, 2, 0.8, 0.16);
    inkLine(
      c,
      [
        [6, -5],
        [15, -8],
        [15, -27],
        [18, -31],
        [18, -37],
      ],
      4.1,
      GLAZE,
      true,
      1.5,
    );
    rect(c, 15, -38, 6, 5, 1.4, '#f54632', 1.5);
    rect(c, -13.6, -24.4, 27.2, 14.6, 6.7, '#31c8e8', 2.1);
    for (const s of [-1, 1]) {
      eye(c, s * 5.7, -17.3, 4.7, { look: [0.68, 0] });
      brow(c, s * 5.5, -21.5, 8, -s * 0.39, 2.3);
    }
    glint(c, -9, -18.4, 2.6, 0.9, -0.7);
    oval(c, 3, -5.8, 3.9, 3.9, GLAZE, 1.6);
    oval(c, 3, -5.8, 1.9, 1.9, BLUE, 0);
  },
});

for (const [id, base, rim] of [
  ['caffe', COFFEE, HONEY],
  ['liquore', '#ae2579', '#ff89ff'],
]) {
  defineSprite({
    id: 'proj.e_' + id,
    w: 26,
    h: 24,
    res: 3,
    draw(c) {
      glow(c, 0, 0, 12, rim, 0.52);
      shape(
        c,
        (p) =>
          smoothPath(p, [
            [-10, 0],
            [-2, -7],
            [6, -6],
            [9, 0],
            [5, 7],
            [-2, 7],
          ]),
        { fill: base, ink: 2.4, inkColor: '#fff1af', shadow: '#44142e', rim },
      );
      oval(c, 1, 0, 6.75, 6.35, rim, 1.3);
      oval(c, 2, 0, 5.55, 5.6, base, 0);
      glint(c, 0, -3, 3, 1.7, -0.25);
    },
  });
}

// ---------------------------------------------------------------------------
// Il Conte Inzuppone. His finery is coming apart in the coffee.
// ---------------------------------------------------------------------------

function moka(c: Ctx) {
  // Octagonal pot with dark bakelite handle and articulated lid.
  inkLine(
    c,
    [
      [-11, -18],
      [-22, -19],
      [-21, -9],
      [-16, 1],
    ],
    5.8,
    '#37405c',
    true,
    1.8,
  );
  const a: Pt[] = [
    [-15, -24],
    [13, -24],
    [21, -28],
    [15, -14],
    [10, -5],
    [8, 1],
    [14, 15],
    [11, 19],
    [-12, 19],
    [-15, 15],
    [-9, -2],
  ];
  detail(c, a, '#9babc9', 2.6);
  detail(
    c,
    [
      [-12, -22],
      [-4, -23],
      [-3, -4],
      [-8, -4],
    ],
    '#fffbe9',
  );
  detail(
    c,
    [
      [-8, 2],
      [-3, 2],
      [-5, 17],
      [-12, 16],
    ],
    '#fffbe9',
  );
  detail(
    c,
    [
      [6, -23],
      [13, -22],
      [8, -3],
      [4, -3],
    ],
    '#63769d',
  );
  detail(
    c,
    [
      [4, 2],
      [8, 2],
      [12, 16],
      [6, 17],
    ],
    '#63769d',
  );
  rect(c, -11, -4, 22, 6, 2, '#303453', 1.8);
  oval(c, 0, -23, 14, 4, SUGAR, 2.1);
  rect(c, -3.4, -32, 7, 9, 2.6, '#32344c', 1.9);
  oval(c, 2, 10, 3.8, 3.8, '#f14538', 1.4);
  glint(c, 1, 8.5, 1.6);
}

function glove(c: Ctx, x: number, y: number, a: number) {
  place(c, x, y, 1, a, () => {
    rect(c, -17, -9, 12, 21, 5, GOLD, 2.7);
    shape(
      c,
      (p) =>
        smoothPath(p, [
          [-9, -9],
          [-2, -16],
          [7, -14],
          [15, -9],
          [16, 3],
          [8, 11],
          [-3, 10],
          [-10, 7],
        ]),
      { fill: SUGAR, shadow: '#d59f8b', ink: 2.8, shadowOffset: [-3, -5] },
    );
    for (let i = 0; i < 2; i++)
      line(
        c,
        [
          [3 + i * 6, -12],
          [4 + i * 6, -5],
        ],
        1.6,
        '#9e6750',
      );
    oval(c, 0, 1.4, 8.4, 5.1, '#fffaee', 2, -0.5);
    glint(c, -2, 0.3, 3.3);
  });
}

function crown(c: Ctx) {
  detail(
    c,
    [
      [-33, -1],
      [-42, -32],
      [-22, -19],
      [-15, -37],
      [-2, -20],
      [10, -40],
      [21, -20],
      [38, -33],
      [31, -1],
    ],
    HONEY,
    3,
  );
  detail(
    c,
    [
      [-32, -11],
      [-35, -23],
      [-19, -15],
      [-14, -28],
      [-1, -13],
      [9, -30],
      [20, -14],
      [32, -23],
      [29, -11],
    ],
    GOLD,
  );
  line(
    c,
    [
      [-31, -8],
      [-1, -6],
      [29, -9],
    ],
    4.6,
    '#ffed86',
    true,
  );
  rect(c, -33, -7, 65, 10, 4.2, HONEY, 2.6);
  for (const [x, y] of [
    [-42, -32],
    [-15, -37],
    [10, -40],
    [38, -33],
  ]) {
    oval(c, x, y, 4.9, 4.9, GOLD, 2.2);
    glint(c, x - 1, y - 2, 2);
  }
  for (const i of [-1, 0, 1]) {
    const x = i * 21;
    const h = i ? 6.5 : 10.4;
    detail(
      c,
      [
        [x, -4 - h],
        [x + 0.74 * h, -4],
        [x, -4 + h],
        [x - 0.74 * h, -4],
      ],
      i ? GLAZE : '#ff2546',
      2,
    );
    glint(c, x - 1.6, -7.2, 2);
  }
}

function layer(c: Ctx, y: number, w: number) {
  rect(c, -w, y - 18, 2 * w, 27, 9, '#b36327', 2.8);
  for (let i = -2; i <= 2; i++) {
    const x = i * w * 0.39;
    rect(c, x - w * 0.185, y - 16.5, w * 0.37, 22, 7.8, '#e3923f', 1.4);
    glint(c, x - 3, y - 11, 4.8, 1.7, -0.3, 0.5);
  }
  const edge: Pt[] = [
    [-w - 1, y - 17],
    [-w + 2, y - 30],
    [-w * 0.55, y - 34],
    [0, y - 33],
    [w * 0.55, y - 34],
    [w - 1, y - 30],
    [w + 1, y - 14],
  ];
  for (let i = 0; i <= 6; i++) edge.push([w * (0.9 - 0.3 * i), y - (i % 2 ? 10 : 15)]);
  shape(c, (p) => smoothPath(p, edge), { fill: '#fff2bd', ink: 2.7, shadow: '#f5ba66', shadowOffset: [-3, -5] });
}

registerBoss('inzuppone', 326, 268, 129, 217, (c, f, pose, rage) => {
  const up = pose === 'windup',
    pour = pose === 'attack',
    step = pose === 'idle' ? swing(f) : 0;
  const lift = up ? 7 : pour ? -4 : -bob(f) * 2.5;
  for (const s of [-1, 1]) {
    const x = s * 25 + s * step * 7;
    const y = 11 - Math.max(0, step * s) * 9;
    inkLine(
      c,
      [
        [s * 24, -17],
        [s * 28 + step * 6, -5],
        [x, y],
      ],
      13,
      '#442449',
      true,
      2.6,
    );
    rect(c, x - 11, y - 9, 24, 17, 5, PORT, 2.8);
    oval(c, x + 6, y + 5, 20, 10, '#4e2236', 2.7);
    line(
      c,
      [
        [x - 11, y + 9],
        [x + 5, y + 11],
        [x + 23, y + 8],
      ],
      3.2,
      HONEY,
      true,
    );
    glint(c, x + 14, y + 1, 6, 2, -0.1, 0.5);
  }
  c.translate(pour ? 4 : 0, lift);
  c.rotate(up ? -0.07 : pour ? 0.065 : step * 0.028);
  // Velvet cape, with a second hem trailing behind the body.
  const flap = -93 + step * 6;
  shape(
    c,
    (p) =>
      smoothPath(p, [
        [-34, -100],
        [-64, -85],
        [-76, -34],
        [flap, -5],
        [-48, 1],
        [-8, -16],
        [29, -3],
        [63, 0],
        [54, -56],
        [45, -92],
      ]),
    { fill: PORT, shadow: '#561539', ink: 3.3, shadowOffset: [-14, -12] },
  );
  line(
    c,
    [
      [flap + 4, -7],
      [-53, -3],
      [-25, -13],
    ],
    3.8,
    GOLD,
    true,
  );
  line(
    c,
    [
      [-50, -82],
      [-60, -49],
      [-71, -26],
    ],
    4,
    '#ff5355',
    true,
  );
  const fistX = up ? 70 : pour ? 99 : 81;
  const fistY = up ? -126 : pour ? -69 : -44 + step * 8;
  const tilt = up ? -0.45 : pour ? 0.93 : step * 0.09 + 0.23;
  inkLine(
    c,
    [
      [36, -63],
      [62, up ? -74 : -42],
      [fistX, fistY],
    ],
    16,
    '#ba3048',
    true,
    2.8,
  );
  // The coffee pot is a sceptre, gripped by its stem.
  place(c, fistX, fistY, 1, tilt, () => {
    inkLine(
      c,
      [
        [0, 24],
        [0, -39],
      ],
      7,
      GOLD,
      false,
      2,
    );
    if (up) glow(c, 0, -50, 37, '#ffce32', 0.79);
    place(c, 0, -49, 1.1, 0, () => moka(c));
    if (rage) {
      // Pressure builds in the pot even as he brings it up for a pour.
      fountain(c, 21, -77, up ? .94 : .62, pour ? .54 : .65, f, '#ac5128', COFFEE);
      bead(c, 31, -59 + step * 6, 3.8, COFFEE, .19);
    }
  });
  glove(c, fistX, fistY, up ? -0.95 : 0);
  // The layers lean in opposite directions and threaten to slide apart.
  place(c, 0, 0, 1, 0, () => layer(c, -16, 53));
  place(c, -step * (rage ? 8 : 3), 0, 1, rage ? -.11 : -.05, () => layer(c, -50, 56));
  place(c, step * (rage ? 6 : 2.7), 0, 1, rage ? .09 : .04, () => layer(c, -84, 54));
  const top = vgrad(c, -136, -86, [
    [0, '#a65230'],
    [0.7, '#6a241e'],
    [1, '#351524'],
  ]);
  shape(
    c,
    (p) =>
      smoothPath(p, [
        [-55, -115],
        [-34, -128],
        [8, -130],
        [47, -123],
        [55, -112],
        [52, -77],
        [44, -81],
        [39, -102],
        [3, -98],
        [-27, -102],
        [-35, -87],
        [-41, -97],
        [-47, -58],
        [-55, -66],
      ]),
    { fill: top, ink: 3.2, shadow: 'none' },
  );
  oval(c, 0, -117, 54.8, 14.4, '#84391e', 2.8);
  const grains = rng(2789);
  for (let i = 0; i < 95; i++) {
    const angle = grains() * PI * 2,
      d = Math.sqrt(grains());
    oval(c, Math.cos(angle) * 51 * d, -117 + Math.sin(angle) * 12 * d, 1.55, 0.88, i % 3 ? '#4f1d1b' : '#dd8142', 0);
  }
  glint(c, -48, -101, 5.8, 2, -1.3, 0.69);
  if (rage) {
    // Foam lifts the crown. The two sides of the dessert collapse in
    // opposite directions, trailing coffee under the outer biscuits.
    fountain(c, -14, -119, -.15 + step * .14, 1.06, f, SUGAR, '#eab675');
    place(c, -26 + step * 6, -151 - bob(f) * 4, 1, -.32 + step * .26, () => crown(c));
    sparks(c, 30, -157 + step * 3, 7.6, f, GOLD);
    for (const dir of [-1, 1]) {
      const px = dir * 49, lower = -38 + step * dir * 6;
      inkLine(c, [[px, -86], [px - dir*1.6,-71], [px,lower]], 7, COFFEE, true, 2.2);
      bead(c, px, lower - 2, 4.5, COFFEE);
      bead(c, px + dir * 2, lower + 14, 3.2, COFFEE);
    }
  } else place(c, -10, -121, 1, up ? -0.32 : -0.14 + step * 0.08, () => crown(c));
  // Blood-orange stare, gilded monocle and its little hanging chain.
  for (const s of [-1, 1]) {
    const x = 6 + s * 19;
    eye(c, x, -80, 15, {
      iris: rage || pour ? '#ff4a26' : '#f18b18',
      look: [0.18, 0.14],
      pupil: 0.48,
      lid: s === 1 ? 'angry-r' : 'angry-l',
      ink: 2.6,
    });
    brow(c, x, -99, 32, -s * (up ? 0.55 : 0.38), 7, INK);
  }
  c.beginPath();
  circlePath(c, -13, -80, 17.4);
  c.strokeStyle = INK;
  c.lineWidth = 5.8;
  c.stroke();
  c.strokeStyle = GOLD;
  c.lineWidth = 3.1;
  c.stroke();
  glint(c, -24, -84, 6, 2, -1);
  for (let i = 0; i < 10; i++) oval(c, -30 - 4 * Math.sin(i / 2), -77 + i * 5.7, i % 2 ? 2 : 3.2, 3.2, GOLD, 1.05);
  mouth(c, 8, -40, 42, pour || (rage && !up) ? 'shout' : up ? 'snarl' : 'grin', { teeth: true, tongue: pour || rage });
  for (const s of [-1, 1]) {
    c.save();
    c.translate(5, -62);
    c.scale(s, 1);
    if (rage) {
      c.rotate(-.16 + s * step * .045);
      c.scale(1.26, 1.26);
    }
    shape(
      c,
      (p) =>
        smoothPath(p, [
          [-2, 2],
          [9, -4],
          [32, 2],
          [40, -5],
          [36, 9],
          [20, 12],
          [5, 7],
        ]),
      { fill: '#4e1f24', shadow: '#27101a', ink: 2.4, shadowOffset: [-4, -4] },
    );
    line(
      c,
      [
        [4, 1],
        [12, -1],
        [23, 3],
      ],
      1.95,
      '#a84b35',
      true,
    );
    c.restore();
  }
  oval(c, 5, -63, 9.3, 7.9, '#c64739', 2.1);
  glint(c, 2, -66, 4, 1.8, -0.2);
  const left = up ? -103 : pour ? -55 : -36 - step * 7;
  inkLine(
    c,
    [
      [-51, -58],
      [-72, -50],
      [-79, left],
    ],
    15,
    '#cb3344',
    true,
    2.8,
  );
  glove(c, -79, left, up ? -1.92 : -2.86);
  if (up) {
    for (const [x, y] of [
      [-80, -134],
      [33, -148],
      [46, -128],
    ]) {
      shape(c, (p) => starPath(p, x, y, 10, 3, 4), { fill: '#ffffe5', ink: 1.9, inkColor: HONEY, shadow: 'none' });
    }
  }
  if (pour)
    for (const [x, y, r] of [
      [123, -76, 4.8],
      [133, -66, 3.8],
      [116, -58, 3.4],
    ]) {
      oval(c, x, y, r, r * 1.35, COFFEE, 1.6, 0.64);
      glint(c, x - 1, y - 1.5, r * 0.55);
    }
});
