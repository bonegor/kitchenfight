/** A small book of painted movement strokes. The anchor of a straight
 * stroke is the projectile itself, nose to the right. Kept in the same
 * sprite cache as the weapons, one stamp regardless of travel distance. */
import { TAU } from '../../core/math';
import { type Ctx, rng } from '../painter';
import { defineSprite } from '../sprites';
import { linear, radial, sparkle } from './items_kit';

function wake(name: string, w: number, h: number, paint: (c: Ctx) => void) {
  defineSprite({ id: 'fx.wake.' + name, w, h, ax: w - 2, draw: paint });
}

function drop(c: Ctx, x: number, y: number, rx: number, ry: number, color: string, tilt = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, tilt, 0, TAU);
  c.fillStyle = color;
  c.fill();
}

function cut(c: Ctx, start: number, end: number, y: number, width: number, bend: number, color: string) {
  c.beginPath();
  const cx = (start + end) * 0.5;
  c.moveTo(start, y);
  c.quadraticCurveTo(cx, y - bend, end, y - width);
  c.lineTo(end, y + width);
  c.quadraticCurveTo(cx, y - bend + width * 0.62, start, y);
  c.fillStyle = color;
  c.fill();
}

wake('steel', 78, 24, (c) => {
  cut(c, -72, -5, 0.5, 4.2, 0, 'rgba(49,135,194,.9)');
  cut(c, -67, -10, 0.25, 2.4, -0.9, '#b3ecff');
  cut(c, -64, -9, 0.2, 1.3, 1, '#ffffff');
  cut(c, -54, -16, -4, 1, 1, '#e3ffff');
  cut(c, -46, -22, 4, 0.9, -2, 'rgba(60,163,227,.8)');
  sparkle(c, -26, -4.5, 4, '#fff', 1, 0.17, '#7ae4ff');
});

wake('oil', 59, 24, (c) => {
  drop(c, -13, 0, 11, 3.8, '#ce8727');
  drop(c, -14, -0.3, 10, 3.3, '#ffcb32');
  cut(c, -40, -8, 0.5, 3.1, -0.8, '#fdb31f');
  cut(c, -34, -10, -1, 1.1, 0.5, '#fffbb0');
  for (const [x, y, s] of [
    [-32, 3, 2.1],
    [-45, -2, 2.5],
    [-51, 4, 1.2],
    [-39, -6, 1],
  ]) {
    drop(c, x, y, s * 1.35, s, '#bd7621');
    drop(c, x, y - 0.3, s * 1.26, s * 0.78, '#ffc822');
    drop(c, x - 0.7, y - 0.9, s * 0.6, s * 0.23, '#fffbc1');
  }
});

wake('leaf', 58, 30, (c) => {
  c.beginPath();
  c.moveTo(-53, 7);
  c.bezierCurveTo(-31, -22, -25, 8, -4, -4);
  c.quadraticCurveTo(-12, 10, -23, 4);
  c.quadraticCurveTo(-38, -6, -53, 7);
  c.fillStyle = linear(c, -49, 0, -6, 0, [
    [0, 'rgba(124,255,162,0)'],
    [0.47, '#59bd54'],
    [1, '#d7f45d'],
  ]);
  c.fill();
  c.beginPath();
  c.moveTo(-41, -1);
  c.bezierCurveTo(-28, -7, -19, 8, -9, -0.6);
  c.strokeStyle = '#e2ffc5';
  c.lineWidth = 1.5;
  c.stroke();
  // Toasted pine nuts caught in the slipstream.
  for (const [x, y, s, a] of [
    [-34, 6, 3, -0.48],
    [-20, -7, 3.4, 0.28],
    [-48, -3, 1.8, -1],
  ]) {
    drop(c, x, y, s, s * 0.59, '#986027', a);
    drop(c, x, y - 0.5, s * 0.9, s * 0.46, '#fff2b0', a);
  }
  sparkle(c, -14, 5, 3.6, '#efffd1', 0.93, 0.35, '#93ff52');
});

wake('spin', 84, 40, (c) => {
  cut(c, -67, -12, 6, 4, -3, '#bc6a1e');
  cut(c, -61, -11, 5, 2.6, -5, '#ffe673');
  cut(c, -80, -4, -3, 7, 6, '#ffac29');
  cut(c, -69, -7, -4, 4.3, 7, '#fff7b2');
  cut(c, -48, -8, -11, 1.5, 1.9, '#fffce2');
  cut(c, -62, -13, 12, 1, 1.6, '#ffeccb');
  sparkle(c, -39, -9, 5);
  sparkle(c, -27, 10, 3.7);
});

wake('flour', 82, 44, (c) => {
  cut(c, -72, -10, 5, 7, -4, '#ffdeb0');
  cut(c, -65, -9, 4, 4, -4, '#fff9e6');
  cut(c, -61, -9, -3, 5, 7, '#fff6d7');
  const R = rng(4113);
  for (let i = 0; i < 35; i++) {
    const s = 0.4 + R() ** 2 * 1.85;
    drop(c, -74 + R() * 54, (R() - 0.5) * 34, s * 1.35, s, i % 4 === 0 ? '#ebaf69' : '#fffdf3');
  }
});

wake('espresso', 66, 36, (c) => {
  // A double curl of steam off the valve.
  for (let i = 0; i < 2; i++) {
    c.save();
    c.translate(i * 8, i * 7 - 4);
    c.beginPath();
    c.moveTo(-61, 2);
    c.bezierCurveTo(-52, -8, -42, -7, -35, -1);
    c.bezierCurveTo(-26, 6, -23, -10, -8, -3);
    c.lineTo(-8, 2);
    c.bezierCurveTo(-21, -2, -26, 9, -38, 0);
    c.quadraticCurveTo(-50, -6, -61, 2);
    c.fillStyle = i ? '#ffd59f' : '#fff4d8';
    c.fill();
    c.restore();
  }
  for (const [x, y, s] of [
    [-36, 10, 2.4],
    [-44, 7, 1.5],
    [-35, -10, 1.9],
  ]) {
    drop(c, x, y, s * 1.28, s, '#854925');
    drop(c, x, y - 0.6, s * 0.52, s * 0.26, '#ffe9b9');
  }
});

wake('kiln', 106, 42, (c) => {
  c.beginPath();
  c.moveTo(-7, -12);
  c.quadraticCurveTo(-35, -15, -67, -17);
  c.lineTo(-45, -8);
  c.quadraticCurveTo(-66, -6, -100, 0.5);
  c.quadraticCurveTo(-55, 0, -38, 6);
  c.lineTo(-70, 12);
  c.lineTo(-31, 11);
  c.lineTo(-39, 17);
  c.lineTo(-4, 10);
  c.closePath();
  c.fillStyle = linear(c, -100, 0, -5, 0, [
    [0, 'rgba(255,131,12,.09)'],
    [0.52, '#f87d16'],
    [1, '#ffd341'],
  ]);
  c.fill();
  cut(c, -74, -4, -1, 8, 2, '#ffec6e');
  cut(c, -50, -6, -4, 3.4, 1, '#ffffda');
  cut(c, -63, -9, 6, 1.4, -1, '#ffffc6');
  for (const [x, y, s] of [
    [-83, 9, 3],
    [-59, -12, 2],
    [-39, 15, 2],
    [-75, -6, 1.7],
    [-92, -12, 2.4],
  ]) {
    drop(c, x, y, s, s * 0.45, '#ffd655', -0.08);
  }
});

wake('celeste', 138, 60, (c) => {
  c.fillStyle = linear(c, -132, 0, -8, 0, [
    [0, 'rgba(255,236,163,0)'],
    [0.55, 'rgba(255,241,172,.52)'],
    [1, '#fffadd'],
  ]);
  c.fillRect(-132, -18, 124, 36);
  // A descending green, ivory and tomato-red streamer behind the pizza.
  for (const [y, col] of [
    [-16, '#f9673b'],
    [0, '#fffce7'],
    [16, '#29bd6e'],
  ] as const) {
    const x = y === 0 ? -126 : y > 0 ? -101 : -86;
    cut(c, x, -16, y, 3.1, 0, col);
    cut(c, x + 22, -16, y + 2, 0.85, 0, '#fff4c4');
  }
  sparkle(c, -68, 12, 5);
  sparkle(c, -45, -18, 7);
  sparkle(c, -99, -10, 3.5);
});

// A sector ending at (100,0). Frame 0 is steel and frame 1 is the gold
// trident, with blue highlights borrowed from its three enamel stones.
defineSprite({
  id: 'fx.forkArc',
  w: 112,
  h: 92,
  ax: 0,
  ay: 81,
  frames: 2,
  draw: (c, f) => {
    const gold = f === 1;
    for (const [r, a, w, col] of [
      [100, -0.8, 5, gold ? '#ffbf2f' : '#9bbece'],
      [100, -0.72, 2, gold ? '#fff5b3' : '#f6ffff'],
      [106, -0.59, 1.3, gold ? '#29b9dc' : '#99deff'],
      [95, -0.43, 1, gold ? '#ffb934' : '#f6ffff'],
    ] as const) {
      c.beginPath();
      c.arc(0, 0, r, a, -0.045);
      c.arc(0, 0, r - w, -0.045, a, true);
      c.closePath();
      c.fillStyle = linear(c, 0, -r * Math.sin(-a), 0, -5, [
        [0, col + '00'],
        [0.7, col],
        [1, col],
      ]);
      c.fill();
    }
    if (gold) {
      sparkle(c, 96, -18, 5);
      sparkle(c, 83, -55, 3.8, '#daffff', 1, 0.36, '#74faff');
    }
  },
});

// A full turn of Nonna's mattarello: a broad flour fan, two sharp edges,
// a few loose stars and little toasted crumbs flung off the leading edge.
defineSprite({
  id: 'fx.nonnaSpin',
  w: 178,
  h: 142,
  ax: 61,
  ay: 124,
  draw: (c) => {
    c.beginPath();
    c.moveTo(-44, -83);
    c.bezierCurveTo(22, -123, 91, -78, 100, -5);
    c.lineTo(43, 2);
    c.bezierCurveTo(51, -59, 9, -91, -44, -83);
    c.fillStyle = radial(c, 0, 0, 101, [
      [0, 'rgba(255,244,167,0)'],
      [0.45, 'rgba(255,240,136,.24)'],
      [0.77, 'rgba(255,187,45,.42)'],
      [1, '#fffbd7'],
    ]);
    c.fill();
    for (const [r, a, w, col] of [
      [100, -1.92, 3.1, '#fffbe8'],
      [103, -1.6, 1.5, '#dc7a22'],
      [94, -1.7, 2.4, '#ffb52e'],
      [88, -1.32, 1.4, '#fffef3'],
      [59, -0.84, 1.4, '#fff2a1'],
    ] as const) {
      c.beginPath();
      c.arc(0, 0, r, a, -0.11);
      c.lineWidth = w;
      c.lineCap = 'round';
      c.strokeStyle = col;
      c.stroke();
    }
    const R = rng(6216);
    for (let i = 0; i < 32; i++) {
      const a = -R() * 1.97;
      const r = 94 + R() * 15;
      const s = R() * 1.8 + 0.28;
      drop(c, Math.cos(a) * r, Math.sin(a) * r, s * 1.1, s, i % 4 === 0 ? '#d57f22' : '#fff9c6', a);
    }
    for (const [x, y, r] of [
      [98, -35, 7],
      [37, -78, 4],
      [-14, -102, 6],
      [66, -39, 5],
      [74, -69, 3],
    ])
      sparkle(c, x, y, r);
  },
});
