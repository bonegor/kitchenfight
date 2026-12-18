/**
 * Local stone, terracotta, mosaic and wood. Each 3 × 3 repeat follows the
 * street / dining room tile grid. Every brush stroke is baked into the
 * sprite once. Borders and motifs use world coordinates, even left of zero.
 */
import { defineSprite } from '../sprites';
import { type Ctx, circlePath, ellipsePath, line, mix, rgba, rng, roundRectPath } from '../painter';
import { grain, lgrad, mod } from './env_common';

const TS = 256;
type Brush = () => number;
type TilePainter = (c: Ctx, x: number, y: number, r: Brush) => void;

function scatter(c: Ctx, r: Brush, w: number, h: number, n: number, light = 0.19) {
  for (let k = 0; k < n; k++) {
    c.fillStyle = r() < 0.6 ? rgba('#2a1322', 0.035 + r() * 0.061) : rgba('#fff3c9', r() * light);
    const s = 0.5 + r() * 1.7;
    c.fillRect(r() * w, r() * h, s + 0.2, s * 0.68);
  }
}

/** Small diagonal light catch, shaded lower lip and a little variation in the cut. */
function stone(c: Ctx, r: Brush, x: number, y: number, w: number, h: number, base: string, rolled = 3, gap = 1.6) {
  c.save();
  c.translate(x + gap / 2, y + gap / 2);
  w -= gap;
  h -= gap;
  c.beginPath();
  roundRectPath(c, 0, 0, w, h, rolled);
  c.clip();
  const g = lgrad(c, 0, 0, w * 0.3, h, [
    [0, mix(base, '#fff2c4', 0.17)],
    [0.2, mix(base, '#ffeece', 0.055)],
    [0.54, base],
    [1, mix(base, '#3f1e2c', 0.11)],
  ]);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,244,204,.27)';
  c.fillRect(0, 0, w, 1.3);
  c.fillRect(0, 1.2, 1.25, h - 2);
  c.fillStyle = 'rgba(35,19,32,.20)';
  c.fillRect(w - 1.6, 0, 1.6, h);
  c.fillRect(0, h - 2, w, 2);
  scatter(c, r, w, h, Math.floor(w * h * 0.006));
  if (r() < 0.3) {
    const sx = w * (0.14 + r() * 0.52),
      sy = h * (0.15 + r() * 0.68);
    line(
      c,
      [
        [sx, sy],
        [sx + 6, sy - 1.4],
        [sx + 15, sy - 1.9],
      ],
      0.77,
      '#fff3d4',
      true,
      0.31,
    );
    line(
      c,
      [
        [sx + 1, sy + 0.7],
        [sx + 5, sy - 0.8],
        [sx + 11, sy - 1.1],
      ],
      0.9,
      '#432d36',
      true,
      0.18,
    );
  }
  c.restore();
}

function medallion(c: Ctx, x: number, y: number, r: number, color: string, rim: string) {
  c.save();
  c.translate(x, y);
  c.scale(r / 100, r / 100);
  for (const [radius, width, col] of [
    [98, 2.4, rim],
    [93, 5, color],
    [85, 1.6, color],
  ] as const) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.beginPath();
    circlePath(c, 0, 0, radius);
    c.stroke();
  }
  for (let i = 0; i < 16; i++) {
    c.rotate(Math.PI / 8);
    const big = i % 2 === 0;
    const length = big ? 81 : 53;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -length);
    c.lineTo(12, -10);
    c.lineTo(0, 0);
    c.closePath();
    c.fill();
    c.fillStyle = rim;
    c.beginPath();
    c.moveTo(0, -length);
    c.lineTo(-12, -10);
    c.lineTo(0, 0);
    c.closePath();
    c.fill();
    if (!big) {
      c.fillStyle = color;
      c.beginPath();
      ellipsePath(c, 0, -68, 4.7, 7.6);
      c.fill();
    }
  }
  c.fillStyle = rim;
  c.beginPath();
  circlePath(c, 0, 0, 14);
  c.fill();
  c.fillStyle = color;
  c.beginPath();
  circlePath(c, 0, 0, 8.5);
  c.fill();
  c.restore();
}

// The square under the pizzeria. Big warm slabs and a set of lighter
// limestone arcs in the paving, like the spokes of a setting sun.
const piazza: TilePainter = (c, tx, ty, r) => {
  c.fillStyle = '#956951';
  c.fillRect(0, 0, TS, TS);
  const x = tx * TS,
    y = ty * TS;
  const colors = ['#c68f6e', '#c99876', '#bd8b6f', '#d6a584', '#c39171', '#bd8d73', '#d29a76'];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const dx = i * 64,
        dy = j * 64;
      const X = x + dx + 32,
        Y = y + dy + 32;
      const d = Math.hypot(X - 384, Y - 384);
      const col = colors[Math.floor(r() * colors.length)];
      stone(c, r, dx, dy, 64, 64, d > 240 && d < 292 ? mix(col, '#ece0b9', 0.51) : col, 4);
    }
  c.save();
  c.translate(384 - x, 384 - y);
  c.globalAlpha = 0.56;
  for (let j = 0; j < 2; j++) {
    const radius = 239 + j * 58;
    c.strokeStyle = '#734b43';
    c.lineWidth = 3.5;
    c.beginPath();
    circlePath(c, 0, 0, radius);
    c.stroke();
    c.strokeStyle = '#f8dab3';
    c.lineWidth = 2;
    c.beginPath();
    circlePath(c, 0, 0, radius - 3);
    c.stroke();
  }
  medallion(c, 0, 0, 165, '#984f3a', '#f7d8a6');
  c.restore();
};

// Large paired leaves in a pavement of rounded green and ivory pebbles.
// Joints stay soft so the small paving stones don't compete with the crew.
const garden: TilePainter = (c, tx, ty, r) => {
  c.fillStyle = '#829084';
  c.fillRect(0, 0, TS, TS);
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 16; i++) {
      const x = i * 16 + 8 + (r() - 0.5) * 1.5,
        y = j * 16 + 8 + (r() - 0.5) * 1.2;
      const X = x + tx * TS - 384,
        Y = y + ty * TS - 384;
      const d = Math.hypot(X, Y),
        a = Math.atan2(Y, X);
      const edgeDistance = Math.min(384 - Math.abs(X), 384 - Math.abs(Y));
      const petal = d < 186 + 59 * Math.cos(8 * a) && d > 93 + 32 * Math.cos(8 * a);
      const band = (d > 274 && d < 293) || d < 54 || edgeDistance < 16;
      const gold = (d > 320 && d < 339) || d < 25;
      const base = gold ? '#ccb589' : petal ? '#7b9d91' : band ? '#668c86' : '#bfc4ae';
      const color = mix(base, r() < 0.45 ? '#3f605f' : '#e9ebd3', r() * 0.17);
      c.fillStyle = color;
      const rx = 7.6 + r() * 0.8,
        ry = 7.3 + r() * 0.85;
      c.beginPath();
      roundRectPath(c, x - rx, y - ry, 2 * rx, 2 * ry, [3 + r() * 4, 4 + r() * 3, 2 + r() * 4, 3 + r() * 4]);
      c.fill();
      c.strokeStyle = 'rgba(61,62,47,.23)';
      c.lineWidth = 0.88;
      c.stroke();
      c.beginPath();
      c.moveTo(x - rx + 1.6, y - 2);
      c.quadraticCurveTo(x - rx + 1.5, y - ry + 1, x + 2, y - ry + 1.6);
      c.lineWidth = 1.35;
      c.strokeStyle = 'rgba(255,250,207,.32)';
      c.stroke();
      if (r() < 0.3) {
        c.fillStyle = 'rgba(43,65,57,.10)';
        c.beginPath();
        ellipsePath(c, x + r() * 4, y + 1.7, 1 + r(), 1, a);
        c.fill();
      }
    }
  c.save();
  c.globalAlpha = 0.29;
  c.translate(384 - tx * TS, 384 - ty * TS);
  for (let j = 0; j < 8; j++) {
    c.rotate(Math.PI / 4);
    c.strokeStyle = '#476b55';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, -62);
    c.quadraticCurveTo(-15, -166, 0, -241);
    c.stroke();
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(-7, -146);
    c.quadraticCurveTo(8, -154, 31, -191);
    c.stroke();
  }
  c.restore();
};

function shell(c: Ctx, x: number, y: number) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#f5ecd0';
  c.strokeStyle = '#62878f';
  c.lineWidth = 2.6;
  c.beginPath();
  c.moveTo(0, 16);
  c.lineTo(-23, -4);
  c.bezierCurveTo(-22, -25, 22, -25, 23, -4);
  c.closePath();
  c.fill();
  c.stroke();
  for (let k = -2; k <= 2; k++) {
    c.beginPath();
    c.moveTo(k * 1.3, 12);
    c.lineTo(k * 7, -14 + 1.15 * k * k);
    c.stroke();
  }
  c.fillRect(-6, 13, 12, 4);
  c.restore();
}

// The quay. A mosaic frieze of breaking waves and scallop shells crosses
// the worn limestone. The two rows run continuously across the screen.
const harbor: TilePainter = (c, tx, ty, r) => {
  c.fillStyle = '#82969a';
  c.fillRect(0, 0, TS, TS);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 3; i++) {
      const dx = i * 128 - (j % 2) * 64;
      const color = mix('#b7c8c9', r() < 0.5 ? '#679aaa' : '#efdabc', r() * 0.31);
      stone(c, r, dx, j * 64, 128, 64, color, 3.8, 1.4);
    }
  if (ty === 1) {
    c.save();
    c.globalAlpha = 0.69;
    for (const [y, h, col] of [
      [62, 4, '#64929a'],
      [67, 6, '#f3d9ae'],
      [74, 3, '#628b8e'],
      [179, 3, '#628b8e'],
      [183, 6, '#f3d9ae'],
      [190, 4, '#64929a'],
    ] as const) {
      c.fillStyle = col;
      c.fillRect(0, y, TS, h);
    }
    for (let i = 0; i <= 2; i++) {
      const x = 128 * i;
      c.fillStyle = '#6598a3';
      c.beginPath();
      c.moveTo(x, 154);
      c.bezierCurveTo(x + 53, 152, x + 31, 84, x + 91, 94);
      c.bezierCurveTo(x + 123, 99, x + 119, 138, x + 95, 137);
      c.bezierCurveTo(x + 77, 135, x + 85, 110, x + 98, 118);
      c.bezierCurveTo(x + 96, 104, x + 77, 114, x + 80, 133);
      c.quadraticCurveTo(x + 85, 155, x + 128, 154);
      c.lineTo(x + 128, 176);
      c.lineTo(x, 176);
      c.closePath();
      c.fill();
      c.strokeStyle = '#e7e9d8';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x, 164);
      c.bezierCurveTo(x + 35, 164, x + 46, 146, x + 63, 122);
      c.stroke();
      shell(c, x + 12, 109);
    }
    c.globalAlpha = 0.23;
    c.fillStyle = '#f5ebd7';
    for (let i = 0; i < 32; i++) c.fillRect(i * 8, 62, 1, 132);
    for (let i = 8; i < 25; i++) c.fillRect(0, i * 8, TS, 1);
    c.restore();
  } else if ((tx === 0 && ty === 2) || (tx === 2 && ty === 0)) {
    c.globalAlpha = 0.4;
    medallion(c, 128, 128, 91, '#518497', '#fff2d6');
    c.globalAlpha = 1;
  }
};

// Red-fired stones fitted to scalloped courses around the wood oven.
// Project the rows onto one continuous curve so pairs of tiles interlock.
const kiln: TilePainter = (c, tx, ty, r) => {
  c.fillStyle = '#452e30';
  c.fillRect(0, 0, TS, TS);
  const h = 32,
    w = 42 + 2 / 3;
  const wave = (x: number, y: number) => y + 18 * Math.cos((x * Math.PI) / 128);
  const colors = ['#734b4b', '#694346', '#754b48', '#684347', '#75494b', '#644049', '#795143'];
  for (let j = -2; j < 10; j++) {
    const y = h * j;
    for (let i = -1; i < 6; i++) {
      const x = w * (i + 0.5 * mod(j, 2));
      if (x + w <= 0 || x >= 256) continue;
      c.beginPath();
      for (let k = 0; k <= 7; k++) {
        const a = x + (k * w) / 7;
        c.lineTo(a, wave(a, y));
      }
      for (let k = 7; k >= 0; k--) {
        const a = x + (k * w) / 7;
        c.lineTo(a, wave(a, y + h));
      }
      c.closePath();
      const cx = x + w / 2,
        cy = wave(cx, y);
      const color = mod(ty * 8 + j, 6) === 0 ? '#8c594a' : colors[Math.floor(r() * colors.length)];
      c.fillStyle = lgrad(c, x, cy - 5, x + w * 0.68, cy + h, [
        [0, mix(color, '#ffb26d', 0.2)],
        [0.44, color],
        [1, mix(color, '#361c28', 0.19)],
      ]);
      c.fill();
      c.strokeStyle = '#4b2f30';
      c.lineWidth = 2;
      c.stroke();
      c.beginPath();
      for (let k = 1; k <= 6; k++) {
        const a = x + (k * w) / 7;
        c.lineTo(a, wave(a, y) + 2);
      }
      c.lineWidth = 1.35;
      c.strokeStyle = 'rgba(255,199,139,.37)';
      c.stroke();
    }
  }
  scatter(c, r, TS, TS, 565);
  if (tx === ty) {
    // A small fire-brand around the kiln, recessed into the paving.
    c.save();
    c.translate(128, 128);
    c.globalAlpha = 0.28;
    c.lineWidth = 3;
    c.strokeStyle = '#db9866';
    c.beginPath();
    circlePath(c, 0, 0, 60);
    c.stroke();
    c.beginPath();
    circlePath(c, 0, 0, 54);
    c.stroke();
    c.fillStyle = '#efa468';
    c.beginPath();
    c.moveTo(-2, 42);
    c.bezierCurveTo(-40, 40, -36, 8, -24, -9);
    c.quadraticCurveTo(-20, 7, -16, 8);
    c.bezierCurveTo(-22, -19, 3, -18, -2, -45);
    c.bezierCurveTo(22, -29, 12, -15, 17, -4);
    c.quadraticCurveTo(24, -7, 26, -18);
    c.bezierCurveTo(37, 5, 40, 36, -2, 42);
    c.fill();
    c.fillStyle = '#542633';
    c.beginPath();
    c.moveTo(1, -14);
    c.bezierCurveTo(33, 50, -32, 45, 1, -14);
    c.fill();
    c.restore();
  }
};

function blossom(c: Ctx, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 42, r / 42);
  for (let j = 0; j < 4; j++) {
    c.rotate(Math.PI * 0.5);
    c.fillStyle = '#4b826c';
    c.beginPath();
    c.moveTo(8, -7);
    c.quadraticCurveTo(8, -25, 27, -28);
    c.quadraticCurveTo(28, -11, 8, -7);
    c.fill();
    c.strokeStyle = '#f5cb6c';
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(11, -11);
    c.lineTo(22, -22);
    c.stroke();
    c.fillStyle = '#3d5f86';
    c.beginPath();
    ellipsePath(c, 0, -24, 8.5, 17.5);
    c.fill();
    c.fillStyle = '#f3dfb1';
    c.beginPath();
    ellipsePath(c, 0, -25, 4, 10);
    c.fill();
    c.fillStyle = '#b04340';
    c.beginPath();
    circlePath(c, 0, -33, 3.8);
    c.fill();
    c.fillStyle = '#3d5f86';
    c.beginPath();
    circlePath(c, 26, -32, 1.9);
    c.fill();
  }
  c.fillStyle = '#ae4b42';
  c.beginPath();
  circlePath(c, 0, 0, 13);
  c.fill();
  c.fillStyle = '#f2b741';
  c.beginPath();
  circlePath(c, 0, 0, 8.75);
  c.fill();
  c.restore();
}

// Palermo, four glazed tiles to a hand-painted flower.
const pasticceria: TilePainter = (c, tx, ty, r) => {
  c.fillStyle = '#af8a76';
  c.fillRect(0, 0, TS, TS);
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      const alt = (x + y) % 2;
      const base = alt ? '#e1b5a3' : '#f1dbc0';
      stone(c, r, x * 64, y * 64, 64, 64, mix(base, '#d7a28d', r() * 0.22), 2);
    }
  c.globalAlpha = 0.66;
  for (let y = 0; y <= 4; y += 2)
    for (let x = 0; x <= 4; x += 2) {
      c.save();
      c.translate(x * 64, y * 64);
      c.rotate(Math.PI / 4);
      c.fillStyle = '#778396';
      c.fillRect(-18, -18, 36, 36);
      c.fillStyle = '#f3d9ae';
      c.fillRect(-14, -14, 28, 28);
      c.fillStyle = '#bf644e';
      c.fillRect(-10, -10, 20, 20);
      c.fillStyle = '#efd695';
      c.beginPath();
      circlePath(c, 0, 0, 6);
      c.fill();
      c.restore();
    }
  for (const x of [64, 192])
    for (const y of [64, 192]) {
      if (x !== y) {
        c.globalAlpha = 0.47;
        blossom(c, x, y, 18);
        continue;
      }
      c.globalAlpha = 0.61;
      blossom(c, x, y, 38);
      c.globalAlpha = 0.36;
      c.lineWidth = 2;
      c.strokeStyle = '#ae634e';
      c.beginPath();
      circlePath(c, x, y, 47);
      c.stroke();
      c.lineWidth = 2;
      c.strokeStyle = '#fff9d6';
      c.beginPath();
      circlePath(c, x, y, 44);
      c.stroke();
    }
  c.fillStyle = '#745451';
  c.globalAlpha = 0.5;
  for (let i = 0; i < 5; i++) {
    c.fillRect(i * 64 - 0.7, 0, 1.4, TS);
    c.fillRect(0, i * 64 - 0.7, TS, 1.4);
  }
  c.globalAlpha = 1;
};

// A pale Roman floor with a few veins across each marble slab. Small green
// marble cabochons and a thin brass border are inlaid into the joints.
const marble: TilePainter = (c, tx, ty, r) => {
  c.fillStyle = '#948576';
  c.fillRect(0, 0, TS, TS);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 2; i++) {
      const x = i * 128,
        y = j * 128;
      const base = mix('#dcccb5', '#b4b8aa', r() * 0.52);
      stone(c, r, x, y, 128, 128, base, 3, 1.7);
      c.save();
      c.beginPath();
      c.rect(x + 2, y + 2, 124, 124);
      c.clip();
      for (let k = 0; k < 6; k++) {
        const ax = x - 120 + r() * 200,
          ay = y - 10;
        const pts: [number, number][] = [];
        let u = ax;
        for (let f = 0; f <= 16; f++) {
          u += r() * 19 - 1;
          pts.push([u, ay + f * 10]);
        }
        line(c, pts, 7, '#fdf7e5', true, 0.12);
        line(c, pts, 1.1, '#655244', true, 0.13);
        if (r() < 0.4) {
          const [px, py] = pts[6];
          line(
            c,
            [
              [px, py],
              [px + 12, py + 16],
              [px + 6, py + 29],
              [px + 26, py + 64],
            ],
            1,
            '#957d71',
            false,
            0.18,
          );
        }
      }
      c.restore();
    }
  for (let y = 0; y <= 2; y++)
    for (let x = 0; x <= 2; x++) {
      c.save();
      c.translate(x * 128, y * 128);
      c.rotate(Math.PI / 4);
      for (const [w, col] of [
        [22, '#ac8c68'],
        [20, '#f8e6bf'],
        [18, '#80766a'],
        [16, '#566862'],
        [12, '#63746a'],
      ] as const) {
        c.fillStyle = col;
        c.fillRect(-w, -w, w * 2, w * 2);
      }
      c.restore();
    }
  if (mod(tx + ty, 3) === 0) {
    c.save();
    c.translate(128, 128);
    c.globalAlpha = 0.55;
    for (let k = 0; k < 4; k++) {
      c.rotate(Math.PI * 0.5);
      c.strokeStyle = '#7c7454';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(0, -37);
      c.lineTo(37, 0);
      c.stroke();
      c.fillStyle = '#99835e';
      c.beginPath();
      circlePath(c, 0, -36, 3.8);
      c.fill();
    }
    c.restore();
  }
};

// Octagonal cotto from the dining room under the portico.
const bologna: TilePainter = (c, tx, ty, r) => {
  c.fillStyle = '#885239';
  c.fillRect(0, 0, TS, TS);
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 3; x++) {
      const s = 256 / 3;
      c.save();
      c.translate(x * s, y * s);
      const col = mix('#c8815a', r() < 0.64 ? '#e2af7b' : '#883438', r() * 0.44);
      stone(c, r, 0, 0, s, s, col, 1.5, 1.4);
      if (r() < 0.16) {
        c.strokeStyle = 'rgba(102,49,39,.2)';
        c.lineWidth = 1.4;
        c.beginPath();
        c.arc(s / 2, s / 2, 12, -2, 3.2);
        c.stroke();
        c.beginPath();
        c.arc(s / 2, s / 2, 8.6, 0.4, 5);
        c.stroke();
      }
      c.restore();
    }
  for (let y = 0; y <= 3; y++)
    for (let x = 0; x <= 3; x++) {
      c.save();
      c.translate((x * 256) / 3, (y * 256) / 3);
      c.rotate(Math.PI / 4);
      c.fillStyle = '#82412e';
      c.fillRect(-13.5, -13.5, 27, 27);
      c.fillStyle = '#dca36b';
      c.fillRect(-12.2, -12.2, 24.4, 24.4);
      c.fillStyle = '#916048';
      c.fillRect(-10, -10, 20, 20);
      c.fillStyle = '#6b4634';
      c.fillRect(-9.5, -9.5, 18, 18);
      c.fillStyle = '#d0a578';
      c.beginPath();
      circlePath(c, 0, 0, 2.1);
      c.fill();
      c.restore();
    }
};

// Treviso. A walnut and cherry basket weave, with a brass line in the frame.
const cafe: TilePainter = (c, tx, ty, r) => {
  c.fillStyle = '#493031';
  c.fillRect(0, 0, TS, TS);
  const woods = ['#8c5947', '#805347', '#9e6d50', '#96644c', '#8b5644'];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(i * 64 + 32, j * 64 + 32);
      if ((i + j) % 2 === 0) c.rotate(Math.PI / 2);
      c.translate(-32, -32);
      for (let k = 0; k < 3; k++) {
        const y = (k * 64) / 3;
        const base = woods[Math.floor(r() * woods.length)];
        stone(c, r, 0, y, 64, 64 / 3, base, 1, 1);
        grain(c, 1, y + 1, 61, 19, '#421d24', Math.floor(r() * 9e5), 0, 1.55, 0.32);
        grain(c, 1, y + 1, 61, 19, '#ffc980', Math.floor(r() * 9e5), 0, 0.7, 0.2);
      }
      c.restore();
    }
  c.save();
  c.strokeStyle = '#573236';
  c.lineWidth = 26;
  c.strokeRect(0, 0, 256, 256);
  c.strokeStyle = 'rgba(210,144,75,.38)';
  c.lineWidth = 22;
  c.strokeRect(0, 0, 256, 256);
  c.strokeStyle = 'rgba(254,219,141,.59)';
  c.lineWidth = 1.6;
  c.strokeRect(7, 7, 242, 242);
  for (const x of [0, 256])
    for (const y of [0, 256]) {
      c.save();
      c.translate(x, y);
      c.rotate(Math.PI / 4);
      c.fillStyle = '#512d2b';
      c.fillRect(-18, -18, 36, 36);
      c.fillStyle = '#d09563';
      c.fillRect(-14, -14, 28, 28);
      c.fillStyle = '#784132';
      c.fillRect(-12, -12, 24, 24);
      c.fillStyle = '#e2ac71';
      c.beginPath();
      circlePath(c, 0, 0, 4);
      c.fill();
      c.restore();
    }
  if ((tx + ty * 2) % 3 === 1) {
    c.globalAlpha = 0.39;
    c.translate(128, 128);
    c.rotate(-0.54);
    for (const a of [-1, 1]) {
      c.save();
      c.scale(a, 1);
      c.strokeStyle = '#ecb17c';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, 81, -1.26, 1.26);
      c.stroke();
      for (let k = 0; k < 6; k++) {
        c.fillStyle = '#e2aa6c';
        c.beginPath();
        ellipsePath(c, 58, -26, 4.2, 12, -0.45);
        c.fill();
        c.rotate(0.23);
      }
      c.restore();
    }
    c.fillStyle = '#4b1e20';
    c.beginPath();
    ellipsePath(c, 0, 0, 31, 43);
    c.fill();
    c.strokeStyle = '#ffc87e';
    c.lineWidth = 3.5;
    c.stroke();
    c.beginPath();
    c.moveTo(1, -43);
    c.bezierCurveTo(25, -17, -22, 14, -1, 43);
    c.stroke();
  }
  c.restore();
};

const ATELIERS: Record<string, TilePainter> = {
  margherita: piazza,
  pesto: garden,
  vongole: harbor,
  diavola: kiln,
  cannoli: pasticceria,
  alfredo: marble,
  ragu: bologna,
  tiramisu: cafe,
};

export const LOCAL_PAVEMENTS = new Set(Object.keys(ATELIERS));

for (const [id, paint] of Object.entries(ATELIERS)) {
  for (let n = 0; n < 9; n++)
    defineSprite({
      id: 'tile.' + id + '.' + n,
      w: TS,
      h: TS,
      ax: 0,
      ay: 0,
      res: 1.25,
      draw(c) {
        paint(c, n % 3, Math.floor(n / 3), rng(1571 + n * 41));
      },
    });
}
