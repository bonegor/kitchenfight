/** Travelling kitchen stations. Nothing here is a wall or a collectible.
 * Each has a different silhouette, and depicts a particular step in its dish.
 * As on the larger counters, the origin is the centre of the feet. */
import { defineSprite } from '../sprites';
import {
  type Ctx,
  type Fill,
  type Pt,
  INK,
  shape,
  flat,
  line,
  inkLine,
  ellipsePath,
  roundRectPath,
  polyPath,
  smoothPath,
  starPath,
  glint,
  glow,
  rng,
  volume,
} from '../painter';

const gold = '#f5b844',
  white = '#fff7dd',
  copper = '#c66a30',
  bay = '#177167',
  red = '#d53225',
  wood = '#964725';
function oval(c: Ctx, x: number, y: number, rx: number, ry: number, f: Fill, ink = 1.5, a = 0) {
  flat(c, (p) => ellipsePath(p, x, y, rx, ry, a), f, ink);
}
function box(c: Ctx, x: number, y: number, w: number, h: number, r: number, f: Fill, ink = 1.5) {
  flat(c, (p) => roundRectPath(p, x, y, w, h, r), f, ink);
}
function poly(c: Ctx, pts: Pt[], f: Fill, ink = 1.5) {
  flat(c, (p) => polyPath(p, pts), f, ink);
}
function curve(c: Ctx, pts: Pt[], f: Fill, ink = 1.5) {
  shape(c, (p) => smoothPath(p, pts), {
    fill: f,
    ink,
    shadow: typeof f === 'string' ? 'rgba(75,26,36,0.22)' : 'none',
    shadowOffset: [-1.6, -2.8],
  });
}
function transform(c: Ctx, x: number, y: number, a: number, k: number, fn: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(k, k);
  fn();
  c.restore();
}
/** The narrow pair of bright stops makes a polished rim even on a small object. */
function band(c: Ctx, x: number, w: number, colors: string[]) {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  [0, 0.21, 0.29, 0.66, 0.92, 1].forEach((t, i) => g.addColorStop(t, colors[i]));
  return g;
}
function brass(c: Ctx, x: number, w: number) {
  return band(c, x, w, ['#ac5223', '#ffd16b', '#fff7a4', '#ed9c39', '#9b4825', '#ef9340']);
}
function steel(c: Ctx, x: number, w: number) {
  return band(c, x, w, ['#6d696e', '#c3d6d3', '#fffbdf', '#d3c7b9', '#726d7a', '#bcb7ad']);
}
function station(id: string, paint: (c: Ctx) => void) {
  defineSprite({
    id: 'prop.dish.' + id,
    w: 142,
    h: 160,
    ax: 71,
    ay: 145,
    draw(c) {
      oval(c, 1, 1, 53, 9, 'rgba(61,30,29,.26)', 0);
      paint(c);
    },
  });
}
function leaf(c: Ctx, x: number, y: number, a: number, k = 1) {
  transform(c, x, y, a, k, () => {
    curve(
      c,
      [
        [0, 0],
        [-5, -6],
        [-4, -13],
        [0, -18],
        [5, -12],
        [5, -6],
      ],
      '#5ba334',
      1.25,
    );
    line(
      c,
      [
        [0, 0],
        [-0.4, -7],
        [0, -14],
      ],
      1.3,
      '#d9ed79',
      true,
    );
  });
}
function herbs(c: Ctx, x: number, y: number, k = 1) {
  [-1.5, -0.4, 0.75, -0.97, 0.2, 1.51].forEach((a, i) => leaf(c, x, y + (i >= 3 ? 3 : 0), a, k * (i < 3 ? 1.2 : 0.88)));
}
function tomato(c: Ctx, x: number, y: number, k = 1) {
  transform(c, x, y, 0, k, () => {
    oval(c, 0, 0, 10, 9, volume(c, 0, 0, 10, '#ee3422', 0.4));
    flat(c, (p) => starPath(p, 0, -6, 5.6, 2.1, 5), '#779d2f', 0.75);
    glint(c, -5, -3, 2.2, 1.4);
  });
}
/** A wheel of cheese, missing one wedge. */
function formaggio(c: Ctx, x: number, y: number, k = 1) {
  transform(c, x, y, 0, k, () => {
    curve(
      c,
      [
        [-21, -8],
        [0, -15],
        [21, -8],
        [21, 4],
        [12, 9],
        [-8, 10],
        [-21, 6],
      ],
      '#d9942d',
      1.8,
    );
    line(
      c,
      [
        [-21, 0],
        [-11, 4],
        [9, 4],
        [20, 0],
      ],
      1.7,
      '#874830',
      true,
    );
    oval(c, 0, -9, 21, 7, '#ffde87', 1.6);
    poly(
      c,
      [
        [2, -9],
        [14, -3],
        [20, -6],
        [2, -9],
      ],
      '#ad581e',
      1,
    );
    poly(
      c,
      [
        [2, -9],
        [14, -3],
        [14, 9],
        [2, 3],
      ],
      '#fff4b6',
      1,
    );
    for (let i = 0; i < 5; i++) oval(c, i * 3 - 16, 3 + (i % 2), 0.65, 1.2, '#ffdb76', 0);
  });
}
function bench(c: Ctx, color: string, cart = false) {
  for (const s of [-1, 1]) {
    const x = s * 40;
    box(c, x - 4, -35, 8, 35, 2, wood, 1.8);
    box(c, x - 2, -30, 2, 27, 1, '#ed984a', 0);
    if (cart) {
      oval(c, x, -4, 9, 10, '#50383a', 1.8);
      oval(c, x - 1, -5, 5, 6, brass(c, x - 6, 10), 1.2);
      oval(c, x - 1, -5, 1.4, 1.6, INK, 0);
    }
  }
  box(c, -44, -16, 88, 5, 1, wood, 1.8);
  box(c, -45, -40, 90, 19, 3, color, 1.8);
  box(c, -24, -36, 48, 12, 2, '#673227', 1);
  box(c, -22, -35, 44, 10, 1, wood, 0);
  oval(c, 0, -29, 3.8, 2.3, gold, 1);
  for (const s of [-1, 1]) flat(c, (p) => starPath(p, 35 * s, -29, 5.4, 2.2, 4), gold, 0.5);
  box(c, -52, -53, 104, 17, 4, wood, 2.2);
  poly(
    c,
    [
      [-52, -43],
      [-45, -64],
      [45, -64],
      [52, -43],
    ],
    '#d89554',
    1.8,
  );
  line(
    c,
    [
      [-47, -55],
      [48, -55],
    ],
    1.1,
    '#8e4d32',
  );
  line(
    c,
    [
      [-49, -45],
      [49, -45],
    ],
    1.6,
    '#ffe395',
  );
  box(c, -47, -40, 94, 1.6, 0.8, '#de9350', 0);
  // A checked tea towel draped over the front.
  poly(
    c,
    [
      [12, -56],
      [30, -56],
      [34, -44],
      [34, -19],
      [14, -19],
      [14, -44],
    ],
    white,
    1.25,
  );
  c.save();
  c.globalAlpha = 0.6;
  for (let i = 0; i < 3; i++)
    line(
      c,
      [
        [15 + i * 6, -55],
        [17 + i * 6, -44],
        [17 + i * 6, -20],
      ],
      3.1,
      color,
    );
  for (let i = 0; i < 6; i++)
    line(
      c,
      [
        [i < 2 ? 14 : 15, -53 + i * 6],
        [i === 0 ? 30 : 33, -53 + i * 6],
      ],
      3.2,
      color,
    );
  c.restore();
  line(
    c,
    [
      [15, -44],
      [33, -44],
    ],
    1.3,
    '#fffae9',
  );
}
function pot(c: Ctx, x: number, y: number, k: number, sauce: string) {
  transform(c, x, y, 0, k, () => {
    for (const s of [-1, 1]) oval(c, s * 25, -12, 8, 5, brass(c, s * 25 - 8, 16), 1.8, s * -0.34);
    curve(
      c,
      [
        [-24, -20],
        [-22, 0],
        [-12, 6],
        [9, 6],
        [22, 1],
        [24, -20],
      ],
      band(c, -24, 48, ['#7b2c19', '#e58943', '#ffda7c', '#dc6425', '#89321c', '#e99948']),
      2.2,
    );
    oval(c, 0, -20, 25, 9, brass(c, -25, 50), 2);
    oval(c, 0, -20, 21, 6.6, sauce, 1);
    for (let i = 0; i < 8; i++) oval(c, Math.sin(i * 2.9) * 14, -20 + Math.cos(i * 2.9) * 3, 1.5, 1, i % 3 ? '#fb9c49' : '#7d2130', 0);
    inkLine(
      c,
      [
        [6, -20],
        [21, -43],
      ],
      3.4,
      '#e4914c',
      false,
      1.5,
    );
    oval(c, 21, -43, 3.3, 4, '#f1b062', 1, 0.5);
    line(
      c,
      [
        [-17, -9],
        [-15, -3],
      ],
      2.2,
      white,
      false,
      0.72,
    );
    line(
      c,
      [
        [-19, -2],
        [-10, 1],
        [10, 1],
        [20, -3],
      ],
      1.4,
      '#872319',
      true,
    );
  });
}
function jar(c: Ctx, x: number, y: number, k: number) {
  transform(c, x, y, 0, k, () => {
    box(c, -9, -28, 18, 31, 5, '#981d24', 1.6);
    box(c, -7, -24, 9, 24, 3, '#d83a28', 0);
    box(c, -8, -16, 16, 10, 1, white, 1);
    tomato(c, 0, -11, 0.46);
    box(c, -9, -32, 18, 7, 2, brass(c, -9, 18), 1.5);
    line(
      c,
      [
        [-6, -22],
        [-6, -18],
      ],
      2,
      white,
      false,
      0.7,
    );
    line(
      c,
      [
        [-5, -28],
        [2, -28],
      ],
      1,
      white,
    );
  });
}
station('pomodoro', (c) => {
  bench(c, bay);
  jar(c, 30, -66, 0.82);
  jar(c, 17, -61, 1.05);
  pot(c, -14, -56, 1.1, '#de3522');
  herbs(c, 33, -48, 0.86);
  tomato(c, 17, -50, 0.79);
  tomato(c, 30, -47, 0.62);
});
station('ragu', (c) => {
  bench(c, '#a72f2b');
  // Wide casserole on a cast iron portable stove, carrot and celery.
  box(c, -42, -67, 64, 21, 5, '#3b4b50', 1.8);
  for (const x of [-32, -10, 12]) oval(c, x, -52, 3.4, 2.7, '#e0ad5d', 1);
  pot(c, -10, -71, 1.25, '#8e291c');
  for (const x of [25, 31, 36]) {
    inkLine(
      c,
      [
        [x, -65],
        [x + 5, -93],
      ],
      3.6,
      '#c2d857',
      true,
      1.1,
    );
    herbs(c, x + 3, -90, 0.47);
  }
  transform(c, 29, -56, 0.91, 0.89, () => {
    curve(
      c,
      [
        [-6, -6],
        [0, -11],
        [7, -5],
        [2, 21],
        [-2, 21],
      ],
      '#ff8922',
    );
    line(
      c,
      [
        [-4, -4],
        [2, -3],
      ],
      1,
      '#ffe885',
    );
    herbs(c, 0, -10, 0.46);
  });
});
function bowl(c: Ctx, x: number, y: number, k: number, color: string, inside: string) {
  transform(c, x, y, 0, k, () => {
    box(c, -11, 0, 22, 6, 2, color, 1.6);
    curve(
      c,
      [
        [-22, -15],
        [22, -15],
        [19, -5],
        [10, 1],
        [-9, 1],
        [-18, -4],
      ],
      color,
      2,
    );
    line(
      c,
      [
        [-18, -8],
        [-10, -5],
        [11, -5],
        [18, -8],
      ],
      1.65,
      '#efaa39',
      true,
    );
    oval(c, 0, -15, 23, 7, white, 1.6);
    oval(c, 0, -15, 19, 5, inside, 1);
    glint(c, -15, -9, 2, 1.3);
  });
}
station('carbonara', (c) => {
  bench(c, '#386685');
  formaggio(c, 22, -71, 1.02);
  formaggio(c, 25, -61, 0.95);
  for (const i of [0, 1, 2, 3]) {
    const x = -35 + i * 10;
    oval(c, x, -78 + Math.sin(i * 2) * 4, 7, 10, volume(c, x, -78, 9, '#fed296'), 1.4, i % 2 ? -0.23 : 0.22);
  }
  box(c, -44, -74, 44, 12, 3, '#b67e59', 1.6);
  bowl(c, -9, -50, 1, '#27658a', '#fff2c3');
  for (const x of [-19, -8, 3]) oval(c, x, -66, 4.7, 3.7, volume(c, x, -66, 5, '#ff9907'), 0.6);
  // Strips of cured cheek on the chopping board.
  for (let i = 0; i < 4; i++) {
    const y = -59 + i * 3;
    poly(
      c,
      [
        [17, y],
        [38, y - 4],
        [41, y],
        [20, y + 4],
      ],
      i % 2 ? '#a84439' : white,
      1.1,
    );
  }
});
station('cacioepepe', (c) => {
  bench(c, '#8e293e', true);
  // Turned walnut pepper mill, with a gilt setting nut.
  const g = band(c, -33, 33, ['#53211c', '#b9592b', '#dd8945', '#9a3e26', '#4a2421', '#733323']);
  transform(c, -18, -58, 0, 1, () => {
    box(c, -4, -70, 8, 6, 2, gold, 1.5);
    oval(c, 0, -55, 14, 12, g, 2.1);
    curve(
      c,
      [
        [-12, -45],
        [-7, -31],
        [-15, -9],
        [-10, -3],
        [13, -3],
        [15, -9],
        [8, -31],
        [12, -45],
      ],
      g,
      1.8,
    );
    for (const y of [-46, -39, -9, -4]) box(c, -15, y, 30, 5, 2, brass(c, -15, 30), 1.4);
    glint(c, -7, -60, 3, 1.55);
  });
  formaggio(c, 21, -56, 1.08);
  for (let i = 0; i < 8; i++) oval(c, -26 + 3.9 * i, -49 + 2 * Math.cos(i * 3), 2, 1.9, '#563c3b', 1);
});
station('alfredo', (c) => {
  bench(c, '#276a70', true);
  // A silver service dome opened at the table.
  transform(c, -19, -74, -0.45, 1, () => {
    oval(c, 0, -22, 5, 5, brass(c, -5, 10), 1.6);
    curve(
      c,
      [
        [-24, 2],
        [-17, -10],
        [0, -19],
        [17, -10],
        [24, 2],
      ],
      steel(c, -24, 48),
      2,
    );
    oval(c, 0, 3, 26, 7, '#665661', 1.6);
    oval(c, 0, 4, 21, 4, '#3e2e32', 0.8);
    glint(c, -10, -11, 4, 1.5);
  });
  formaggio(c, 24, -65, 0.94);
  oval(c, -11, -53, 30, 7, steel(c, -41, 60), 1.7);
  for (let i = 0; i < 3; i++) box(c, -27 + 5 * i, -61 - i * 5, 25, 8, 1.6, i === 2 ? '#ffeb8e' : '#f3c658', 1.1);
  for (let i = 0; i < 4; i++)
    line(
      c,
      [
        [16 + 4 * i, -55],
        [18 + 4 * i, -53],
        [21 + 4 * i, -57],
      ],
      2.6,
      white,
      true,
    );
});

function rack(c: Ctx, tone: string) {
  for (const s of [-1, 1]) {
    const x = 42 * s;
    box(c, x - 4, -105, 8, 105, 3, wood, 1.9);
    box(c, x - 3, -97, 2, 94, 1, '#e5a450', 0);
    oval(c, x, -109, 6, 6, brass(c, x - 6, 12), 1.6);
    box(c, x - 11, -5, 22, 6, 2, wood, 1.8);
  }
  box(c, -52, -103, 104, 11, 3, tone, 2);
  box(c, -51, -102, 102, 2, 1, '#ffd989', 0);
  for (const x of [-42, 42]) oval(c, x, -97, 2, 2, gold, 0.5);
  for (const x of [-24, 0, 24])
    inkLine(
      c,
      [
        [x, -101],
        [x - 3, -87],
        [x + 2, -84],
        [x + 4, -90],
      ],
      1.8,
      gold,
      true,
      0.85,
    );
  box(c, -46, -22, 92, 9, 2, wood, 1.8);
  box(c, -43, -21, 86, 2, 1, '#f3a356', 0);
}
function chilli(c: Ctx, x: number, y: number, a: number, k = 1) {
  transform(c, x, y, a, k, () => {
    curve(
      c,
      [
        [-5, 1],
        [0, -4],
        [6, 1],
        [5, 11],
        [1, 17],
        [-7, 21],
        [-2, 14],
      ],
      '#e83316',
      1.25,
    );
    inkLine(
      c,
      [
        [-1, -1],
        [-1, -6],
        [2, -9],
      ],
      2.6,
      '#80a331',
      true,
      1.1,
    );
    line(
      c,
      [
        [-2, 2],
        [-2, 6],
      ],
      1.7,
      '#ffb039',
      true,
    );
  });
}
station('amatriciana', (c) => {
  rack(c, '#80402a');
  // Broad triangular cuts of guanciale with a white ribbon of fat.
  for (const x of [-22, 3]) {
    transform(c, x, -83, x < 0 ? 0.11 : -0.12, x < 0 ? 1 : 0.89, () => {
      curve(
        c,
        [
          [0, -2],
          [-10, 9],
          [-11, 30],
          [-5, 41],
          [4, 43],
          [10, 37],
          [12, 16],
          [7, 4],
        ],
        '#8f3430',
        1.8,
      );
      curve(
        c,
        [
          [-3, 3],
          [-8, 13],
          [-8, 27],
          [0, 38],
          [8, 37],
          [7, 25],
          [6, 11],
        ],
        '#ffd4aa',
        1,
      );
      curve(
        c,
        [
          [-1, 13],
          [-5, 23],
          [-1, 31],
          [4, 34],
          [4, 22],
        ],
        '#c5584a',
        0.6,
      );
      line(
        c,
        [
          [-9, 9],
          [9, 9],
        ],
        2,
        white,
      );
      for (let j = 0; j < 7; j++) oval(c, Math.sin(j) * 7, 9 + j * 4, 0.72, 0.72, INK, 0);
    });
  }
  for (let i = 0; i < 5; i++) chilli(c, 25, -78 + i * 6, i % 2 ? -0.49 : 0.68, 0.85);
  jar(c, 24, -24, 0.72);
  tomato(c, -28, -29, 0.76);
  tomato(c, -14, -30, 0.86);
  tomato(c, -2, -27, 0.58);
});
station('marinara', (c) => {
  rack(c, bay);
  for (const x of [-23, 3]) {
    for (let i = 0; i < 5; i++) {
      const px = x + (i % 2 ? 3 : -3),
        py = -76 + i * 8;
      curve(
        c,
        [
          [px, py - 10],
          [px + 3, py - 5],
          [px + 7, py + 1],
          [px + 4, py + 6],
          [px - 5, py + 6],
          [px - 8, py],
          [px - 3, py - 5],
        ],
        '#fff4dc',
        1.2,
      );
      line(
        c,
        [
          [px, py - 5],
          [px + 2, py + 1],
          [px + 1, py + 5],
        ],
        1.1,
        '#b47f8d',
        true,
      );
      line(
        c,
        [
          [px - 2, py - 3],
          [px - 4, py + 1],
          [px - 3, py + 5],
        ],
        1.1,
        '#ba9193',
        true,
      );
    }
  }
  // Dry oregano and bottles of passata.
  for (let i = -1; i <= 1; i++)
    inkLine(
      c,
      [
        [25, -83],
        [25 + i * 6, -60],
      ],
      1.6,
      '#91a645',
      false,
      0.8,
    );
  transform(c, 25, -67, Math.PI, 0.85, () => {
    herbs(c, 0, -1, 0.87);
    herbs(c, 0, -10, 0.74);
  });
  jar(c, 30, -23, 0.9);
  jar(c, 14, -23, 0.7);
  for (let i = 0; i < 3; i++) tomato(c, -27 + i * 14, -30, 0.76);
});
station('diavola', (c) => {
  rack(c, '#ac221d');
  for (const x of [-24, -2]) {
    const y = x === -2 ? -59 : -63;
    box(c, x - 8, -85, 16, y + 104, 8, '#9b342e', 2);
    for (let i = 0; i < 4; i++) {
      const dy = -81 + i * 9;
      line(
        c,
        [
          [x - 7, dy],
          [x + 7, dy + 7],
        ],
        1.2,
        '#ebc893',
      );
      line(
        c,
        [
          [x + 7, dy],
          [x - 7, dy + 7],
        ],
        1.2,
        '#c59c6c',
      );
    }
    oval(c, x, y + 18, 7.8, 5.1, '#ce4535', 1.6);
    for (let i = 0; i < 5; i++) oval(c, x + Math.cos(i * 2.7) * 4, y + 18 + 2 * Math.sin(i * 2.7), 1.2, 0.9, white, 0);
  }
  for (let i = 0; i < 7; i++) chilli(c, 24, -79 + i * 5, i % 2 ? -0.56 : 0.65, 0.9);
  for (let i = 0; i < 5; i++) chilli(c, -31 + i * 12, -28, -1.7 + i * 0.12, 0.79);
});
station('margherita', (c) => {
  // A pizzeria's hanging enamel sign, shaped like a pizza peel.
  for (const x of [-41, 41]) {
    box(c, x - 4, -98, 8, 98, 2, wood, 1.8);
    box(c, x - 10, -5, 20, 6, 1, wood, 1.6);
  }
  box(c, -52, -108, 104, 12, 4, '#186955', 2.1);
  box(c, -46, -106, 92, 2, 1, gold, 0);
  for (const x of [-37, -24, -11, 11, 24, 37]) {
    box(c, x - 6, -96, 12, 11, 4, Math.abs(x) == 24 ? white : Math.abs(x) == 11 ? red : bay, 1.25);
  }
  box(c, -7, -130, 14, 72, 5, '#dfa258', 1.9);
  oval(c, 0, -125, 2.4, 2.4, INK, 0);
  curve(
    c,
    [
      [-7, -87],
      [-32, -72],
      [-34, -26],
      [0, -15],
      [33, -26],
      [33, -72],
      [7, -87],
    ],
    '#cf783e',
    2.1,
  );
  oval(c, 0, -51, 31, 31, '#ffd58c', 2);
  oval(c, 0, -51, 25, 25, '#d53e24', 1.2);
  for (let i = 0; i < 10; i++) {
    const a = (2 * Math.PI * i) / 10;
    oval(c, 28 * Math.cos(a), -51 + 28 * Math.sin(a), 1.7, 0.95, '#824324', 0, a - 1.6);
    if (i % 2 === 0) oval(c, 16 * Math.cos(a), -51 + 16 * Math.sin(a), 6.6, 6.1, white, 0.7);
  }
  for (const a of [-1.6, 0.48, 2.5]) leaf(c, 0, -52, a, 0.89);
  herbs(c, -33, -8, 0.88);
  tomato(c, 32, -10, 0.77);
});
station('pesto', (c) => {
  bench(c, bay);
  herbs(c, -29, -75, 1.22);
  herbs(c, -14, -76, 1);
  poly(
    c,
    [
      [-41, -76],
      [-11, -76],
      [-16, -53],
      [-36, -53],
    ],
    copper,
    1.6,
  );
  box(c, -45, -78, 37, 8, 2, '#ec9046', 1.6);
  // Four ears on a marble mortar, with a wooden pestle.
  transform(c, 11, -52, 0, 1.1, () => {
    box(c, -18, -3, 36, 7, 3, '#9fbbbd', 1.8);
    curve(
      c,
      [
        [-21, -24],
        [-19, -7],
        [-8, -2],
        [12, -2],
        [21, -8],
        [22, -23],
      ],
      steel(c, -21, 43),
      1.9,
    );
    oval(c, 0, -23, 25, 9, '#ebf3e7', 1.6);
    for (const s of [-1, 1]) box(c, s * 24 - 4, -25, 8, 9, 2, '#dde3d8', 1.2);
    box(c, -5, -17, 10, 9, 2, white, 1.2);
    oval(c, 0, -23, 19, 6, '#41781e', 1);
    herbs(c, -6, -23, 0.72);
    inkLine(
      c,
      [
        [9, -23],
        [26, -53],
      ],
      8,
      '#c68b4a',
      false,
      1.8,
    );
    oval(c, 26, -53, 4.2, 3.8, '#f3bd75', 1);
    line(
      c,
      [
        [10, -29],
        [22, -50],
      ],
      1.6,
      '#ffe398',
    );
  });
  for (let i = 0; i < 6; i++) oval(c, -36 + i * 4, -48 - 2 * (i % 2), 2.6, 1.4, '#fbdf9a', 0.6, i * 0.7);
});
station('vongole', (c) => {
  // A striped mooring post, cork floats, fishing net and a box of live clams.
  box(c, -41, -105, 18, 98, 5, '#f5eede', 1.9);
  for (let i = 0; i < 4; i++) {
    const y = -95 + i * 21;
    poly(
      c,
      [
        [-40, y + 6],
        [-24, y],
        [-24, y + 10],
        [-40, y + 16],
      ],
      '#2277a7',
      0.5,
    );
  }
  oval(c, -32, -103, 9.5, 4, '#d08a50', 1.6);
  for (let i = 0; i < 3; i++) box(c, -44, -84 + 5 * i, 25, 5, 2, '#f4c77c', 1);
  inkLine(
    c,
    [
      [-28, -75],
      [-9, -72],
      [9, -57],
      [31, -59],
      [41, -78],
    ],
    3,
    '#ecc582',
    true,
    1.1,
  );
  for (let i = 0; i < 6; i++) {
    const x = -19 + i * 11;
    line(
      c,
      [
        [x, -65 + Math.sin(i * 0.65) * 8],
        [x + 14, -26],
      ],
      1.2,
      '#764124',
    );
    line(
      c,
      [
        [x + 10, -65 + Math.sin(i * 0.65) * 8],
        [x - 5, -26],
      ],
      1.2,
      '#764124',
    );
    oval(c, x, -66 + Math.sin(i * 0.68) * 9, 5, 6, i % 2 ? white : '#ef5d36', 1.3);
  }
  poly(
    c,
    [
      [-52, -23],
      [-44, -43],
      [43, -43],
      [52, -23],
    ],
    '#325269',
    2,
  );
  const rand = rng(48);
  for (let i = 0; i < 16; i++) {
    transform(c, -36 + (i % 6) * 14 + rand() * 6, -43 + Math.floor(i / 6) * 9 + rand() * 4, -0.9 + rand() * 1.8, 0.85 + rand() * 0.21, () => {
      curve(
        c,
        [
          [-8, 1],
          [-5, -6],
          [2, -7],
          [9, 0],
          [6, 6],
          [-4, 6],
        ],
        i % 2 ? '#b3b0a7' : '#828b9c',
        1.4,
      );
      for (let k = -1; k <= 1; k++)
        line(
          c,
          [
            [0, 5],
            [k * 5, -3],
          ],
          1,
          '#534553',
        );
      glint(c, -2, -4, 1.6, 1);
    });
  }
  box(c, -53, -23, 106, 22, 3, '#286b86', 2);
  for (const x of [-47, 47]) box(c, x - 4, -23, 8, 22, 1, '#c68444', 1.2);
  line(
    c,
    [
      [-40, -19],
      [40, -19],
    ],
    1.6,
    '#98ded4',
  );
  for (let i = -1; i <= 1; i++)
    line(
      c,
      [
        [i * 18 - 9, -11],
        [i * 18, -14],
        [i * 18 + 9, -11],
      ],
      2,
      white,
      true,
    );
});

station('cannoli', (c) => {
  bench(c, '#635195', true);
  // A Sicilian bakery tray piled with crisp shells.
  oval(c, 0, -55, 44, 10, steel(c, -44, 88), 1.8);
  const rand = rng(14);
  for (let i = 0; i < 6; i++) {
    const row = i < 3 ? 0 : i < 5 ? 1 : 2;
    const x = row === 0 ? i * 25 - 25 : row === 1 ? (i - 3) * 26 - 13 : 0;
    transform(c, x, -57 - row * 14, -0.96, 0.97, () => {
      box(c, -15, -7, 31, 14, 6, '#ac5d29', 1.8);
      oval(c, -14, 0, 6, 7, white, 1.3);
      oval(c, 14, 0, 5, 6, white, 1.2);
      poly(
        c,
        [
          [-11, -7],
          [7, -7],
          [12, 7],
          [-2, 7],
        ],
        '#d6984e',
        1.1,
      );
      for (let j = 0; j < 7; j++) oval(c, rand() * 17 - 8, rand() * 10 - 5, 0.8, 0.75, j % 2 ? '#935229' : white, 0);
      for (let j = 0; j < 6; j++) oval(c, -14 + rand() * 5 - 3, rand() * 9 - 4, 1.4, 1, j % 2 ? '#49711e' : '#8baa39', 0.35);
      oval(c, 15, -1, 3, 3, '#da272c', 0.75);
    });
  }
  for (const s of [-1, 1]) {
    inkLine(
      c,
      [
        [s * 46, -56],
        [s * 46, -106],
      ],
      3.3,
      '#ce8830',
      false,
      1,
    );
    oval(c, s * 46, -108, 4, 4, gold, 1);
  }
  const arc: Pt[] = [
    [-46, -105],
    [-25, -100],
    [0, -98],
    [25, -100],
    [46, -105],
  ];
  line(c, arc, 2.1, INK, true);
  for (let i = 0; i < 7; i++) {
    const x = -39 + i * 13,
      y = -98 - x * x * 0.0036;
    poly(
      c,
      [
        [x - 5, y],
        [x, y + 8],
        [x + 5, y],
      ],
      [bay, gold, red][i % 3],
      1,
    );
  }
});
station('panettone', (c) => {
  rack(c, '#225841');
  // Skewered at the base and cooled upside down so the dome keeps its height.
  inkLine(
    c,
    [
      [-47, -73],
      [47, -73],
    ],
    2.3,
    '#dfad62',
    false,
    1.1,
  );
  const rand = rng(90);
  for (const x of [-19, 19]) {
    curve(
      c,
      [
        [x - 15, -55],
        [x + 15, -55],
        [x + 16, -43],
        [x + 9, -34],
        [x - 8, -34],
        [x - 16, -43],
      ],
      '#bc5826',
      1.8,
    );
    for (let i = 0; i < 18; i++) oval(c, x + rand() * 24 - 12, -48 + rand() * 12, 1, 1.3, i % 3 ? '#713629' : '#ffb438', 0);
    box(c, x - 15, -76, 30, 25, 2, '#733930', 1.6);
    for (let i = 0; i < 7; i++)
      line(
        c,
        [
          [x - 12 + i * 4, -75],
          [x - 12 + i * 4, -52],
        ],
        1,
        '#aa5c3c',
      );
    for (let i = -1; i <= 1; i++) flat(c, (p) => starPath(p, x + 8 * i, -63, 3.8, 1.2, 4), gold, 0);
    line(
      c,
      [
        [x - 14, -53],
        [x + 15, -53],
      ],
      2,
      gold,
    );
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 12,
      y = -95 + Math.cos(i * 0.9) * 4;
    const f = i % 3 === 0 ? '#eb5329' : i % 3 === 1 ? '#53bf85' : '#ffca50';
    line(
      c,
      [
        [x, -101],
        [x, y],
      ],
      2,
      INK,
    );
    glow(c, x, y, 14, f, 0.48);
    oval(c, x, y, 3.6, 4.7, f, 1.2);
    glint(c, x - 1, y - 1, 1.7);
  }
  herbs(c, -23, -24, 0.72);
  for (let i = 0; i < 3; i++) oval(c, -26 + i * 5, -27 + (i % 2) * 4, 3.4, 3.4, '#de2b21', 1);
});
station('tiramisu', (c) => {
  bench(c, '#22616b', true);
  // A big copper moka and the rings for a round Treviso cake.
  transform(c, -12, -59, 0, 1.05, () => {
    inkLine(
      c,
      [
        [17, -51],
        [30, -55],
        [36, -49],
        [31, -28],
      ],
      5,
      '#4e2d31',
      true,
      1.7,
    );
    poly(
      c,
      [
        [-19, -1],
        [-13, -28],
        [13, -28],
        [19, -1],
        [9, 1],
        [-9, 1],
      ],
      steel(c, -19, 38),
      1.9,
    );
    poly(
      c,
      [
        [-13, -26],
        [-23, -56],
        [-31, -58],
        [-33, -64],
        [-19, -61],
        [19, -61],
        [13, -26],
      ],
      brass(c, -30, 49),
      2,
    );
    poly(
      c,
      [
        [-10, -26],
        [-13, -57],
        [-3, -57],
        [-2, -26],
      ],
      '#fff3bd',
      0.65,
    );
    poly(
      c,
      [
        [8, -26],
        [13, -59],
        [18, -59],
        [12, -26],
      ],
      '#c8752a',
      0.6,
    );
    poly(
      c,
      [
        [-20, -61],
        [-2, -68],
        [19, -61],
      ],
      steel(c, -20, 39),
      1.4,
    );
    box(c, -5, -72, 9, 6, 2, '#47232a', 1.2);
    box(c, -16, -28, 32, 5, 1, '#432330', 1.2);
    oval(c, 0, -14, 2.8, 2.5, gold, 1);
    line(
      c,
      [
        [-7, -22],
        [-10, -1],
      ],
      1.2,
      '#674b48',
    );
    line(
      c,
      [
        [8, -23],
        [11, -1],
      ],
      1.2,
      '#674b48',
    );
  });
  box(c, 7, -66, 36, 13, 4, steel(c, 7, 36), 1.5);
  oval(c, 25, -67, 18, 6, '#643421', 1.8);
  oval(c, 25, -66, 14, 4, '#995129', 0);
  for (let i = 0; i < 5; i++) {
    const dx = i * 5 - 27;
    transform(c, dx, -52, -0.65, 0.85, () => {
      box(c, -3, -12, 6, 21, 3, '#e89b41', 1.2);
      line(
        c,
        [
          [-1, -10],
          [-1, 4],
        ],
        1.35,
        white,
      );
    });
  }
});
