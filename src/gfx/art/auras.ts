/** Heat and frost painted in local polar coordinates, at the true action radius.
 * All gradients and details are baked once at sprite load. */
import { TAU } from '../../core/math';
import { type Ctx, line, rng } from '../painter';
import { fx } from './fx';
import { radial, sparklePath } from './items_kit';

export const HEARTH_RADIUS = 128;

function band(c: Ctx, inner: number, outer: number, a: number, b: number, color: string) {
  c.beginPath();
  c.arc(0, 0, outer, a, b);
  c.arc(0, 0, inner, b, a, true);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

function oven(c: Ctx, wood: boolean) {
  const R = rng(wood ? 189 : 368);
  const r = HEARTH_RADIUS;
  c.fillStyle = radial(c, 0, 0, r + 6, [
    [0, 'rgba(255,154,56,0)'],
    [0.42, 'rgba(255,154,56,0)'],
    [0.74, 'rgba(255,112,37,.15)'],
    [0.89, wood ? 'rgba(255,88,11,.46)' : 'rgba(255,122,40,.34)'],
    [0.96, 'rgba(255,112,37,.63)'],
    [1, 'rgba(255,145,54,0)'],
  ]);
  c.fillRect(-134, -134, 268, 268);

  // The staggered terracotta courses run inside the bright attack edge.
  const n = wood ? 34 : 24;
  const span = TAU / n;
  const height = wood ? 10 : 7;
  for (let i = 0; i < n; i++) {
    const a = span * i,
      b = a + span;
    band(c, r - height, r - 1, a + 0.005, b - 0.006, 'rgba(124,48,20,.62)');
    const col = i % 4 === 0 ? '#ffa73b' : R() > 0.5 ? '#f57924' : '#f9541a';
    band(c, r - height + 0.8, r - 2, a + 0.012, b - 0.012, col);
    band(c, r - height + 0.7, r - height + 2.6, a + 0.012, b - 0.024, '#ffd85e');
    band(c, r - height + 0.8, r - 2, a + 0.011, a + 0.024, '#ffb541');
    if (i % 3 === 0) band(c, r - 4, r - 3, a + 0.034, b - 0.055, '#ffb654');
    if (wood) {
      const t = a - span * 0.5;
      band(c, r - height - 6, r - height - 1, t + 0.012, t + span - 0.012, 'rgba(145,52,15,.41)');
      band(c, r - height - 4, r - height - 1, t + 0.018, t + span - 0.024, 'rgba(247,133,33,.93)');
      band(c, r - height - 6, r - height - 4, t + 0.02, t + span - 0.03, 'rgba(255,220,82,.92)');
    }
  }
  band(c, r - 1.6, r, 0, TAU, '#fff0a0');
  band(c, r + 0.1, r + 1.6, 0, TAU, '#a94e12');
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    band(c, r + 1.5, r + 2.5, a + 0.1, a + 0.43, '#fff4c0');
    // White-hot flecks raggedly interrupt the inner course.
    for (let j = 0; j < 7; j++) {
      const radius = r - height - (wood ? 7 : 2) - R() * 16;
      const start = a + R() * 0.77;
      band(c, radius - 1.2, radius + R() * 1.7, start, start + 0.012 + R() * 0.065, R() > 0.4 ? '#ffe383' : '#ffb345');
    }
  }
}
fx('fx.oven', 276, 276, (c) => oven(c, false), { res: 1.75 });
fx('fx.woodoven', 276, 276, (c) => oven(c, true), { res: 1.75 });

fx(
  'fx.chill',
  276,
  276,
  (c) => {
    const r = HEARTH_RADIUS;
    const R = rng(623);
    c.fillStyle = radial(c, 0, 0, r, [
      [0, 'rgba(100,190,255,.03)'],
      [0.7, 'rgba(102,186,255,.15)'],
      [0.94, 'rgba(103,201,255,.37)'],
      [1, 'rgba(205,241,255,.57)'],
    ]);
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fill();
    band(c, r - 1, r + 1, 0, TAU, '#255887');
    band(c, r - 3, r - 0.3, 0, TAU, '#acffff');
    for (let i = 0; i < 12; i++) {
      c.rotate(TAU / 12);
      band(c, r - 0.8, r + 1.4, -0.23, -0.12, 'white');
      for (let j = 0; j < 6; j++) {
        const x = -27 + j * 10 + R() * 4;
        const y = -Math.sqrt((r - 2) ** 2 - x * x);
        const h = 4 + R() * 14;
        c.beginPath();
        c.moveTo(x - 3, y + 1);
        c.lineTo(x + 3, y + 1);
        c.lineTo(x + h * 0.2, y + h);
        c.closePath();
        c.fillStyle = j % 2 ? 'rgba(115,206,255,.75)' : 'rgba(227,254,255,.71)';
        c.fill();
      }
      if (i % 2 === 0) {
        c.save();
        c.translate(0, -r + 6);
        c.lineCap = 'round';
        for (const [w, col] of [
          [4, '#2778ab'],
          [1.9, '#efffff'],
        ] as const) {
          for (let k = 0; k < 6; k++) {
            c.rotate(TAU / 6);
            line(
              c,
              [
                [0, 0],
                [0, -9],
              ],
              w,
              col,
            );
            line(
              c,
              [
                [-3, -7],
                [0, -4],
                [3, -7],
              ],
              w,
              col,
            );
          }
        }
        c.restore();
      } else {
        c.fillStyle = '#edffff';
        c.beginPath();
        sparklePath(c, 0, -r + 23, 4);
        c.fill();
      }
    }
  },
  { res: 1.5 },
);

// Il Conservante has a sticky green syrup rather than frost.
fx(
  'fx.syrup',
  276,
  276,
  (c) => {
    const r = HEARTH_RADIUS,
      R = rng(84);
    c.fillStyle = radial(c, 0, 0, r, [
      [0, 'rgba(163,222,70,0.07)'],
      [0.83, 'rgba(155,226,76,0.22)'],
      [0.985, 'rgba(202,249,84,0.56)'],
      [1, 'rgba(107,177,70,.34)'],
    ]);
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fill();
    band(c, r - 3, r + 1, 0, TAU, '#4e732d');
    band(c, r - 2, r, 0, TAU, '#dbff70');
    for (let i = 0; i < 24; i++) {
      c.rotate(TAU / 24);
      const s = 2 + R() * 5;
      c.beginPath();
      c.arc(0, -r + s * 0.42, s, 0, TAU);
      c.strokeStyle = '#4b831b';
      c.lineWidth = 2.2;
      c.stroke();
      c.fillStyle = '#beee44';
      c.fill();
      c.beginPath();
      c.arc(0, -r + s * 0.42, 0.63 * s, 3.55, 5);
      c.lineWidth = 1.6;
      c.strokeStyle = '#f9ffd9';
      c.stroke();
      band(c, r - 6, r - 4, 0.06, 0.12 + R() * 0.05, 'rgba(239,255,194,.86)');
      c.beginPath();
      c.arc(9, -r + 11 + R() * 18, R() * 2.6 + 1, 0, TAU);
      c.fill();
      c.strokeStyle = '#e2ff9f';
      c.lineWidth = 1.2;
      c.stroke();
    }
  },
  { res: 1.5 },
);
