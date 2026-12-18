/** Hand-painted attack cycles. Gradients, thin pasta strands and liquid
 * highlights are baked at sprite load, never tessellated by the game loop. */
import { TAU } from '../../core/math';
import { type Ctx, rng } from '../painter';
import { defineSprite } from '../sprites';
import { linear, sparkle } from './items_kit';

function oval(c: Ctx, x: number, y: number, rx: number, ry: number, color: string, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, TAU);
  c.fillStyle = color;
  c.fill();
}

function pepper(c: Ctx, x: number, y: number, r: number) {
  oval(c, x, y, r, r * 0.94, '#361d18');
  oval(c, x - r * 0.04, y - r * 0.15, r * 0.75, r * 0.64, '#54362b');
  oval(c, x - r * 0.28, y - r * 0.42, r * 0.31, r * 0.21, '#c89567');
}

/** A continuous helix. The two sides of each turn use different values
 * and weights. Peppercorns and pecorino follow separate rising orbits. */
function tornado(c: Ctx, f: number) {
  const phase = (TAU * f) / 12;
  const point = (u: number, twist: number, offset: number) => {
    const a = phase - TAU * 4.85 * u + twist;
    const r = 11 + 38 * u ** 1.25;
    const x = Math.sin(phase - 3.2 * u) * 7 * u + Math.cos(a) * r;
    const y = -u * 84 + Math.sin(a) * r * 0.245 + offset;
    return { x, y, front: Math.sin(a) > 0 };
  };
  c.lineCap = c.lineJoin = 'round';
  for (const front of [false, true]) {
    c.globalAlpha = front ? 0.93 : 0.53;
    for (const [twist, offset, s] of [
      [0.85, -3, 0.46],
      [0, 0, 1],
    ] as const) {
      const strand = new Path2D();
      const p = point(0, twist, offset);
      strand.moveTo(p.x, p.y);
      for (let j = 1; j <= 188; j++) {
        const q = point(j / 188, twist, offset);
        if (q.front === front) strand.lineTo(q.x, q.y);
        else strand.moveTo(q.x, q.y);
      }
      c.lineWidth = (front ? 7.2 : 5.7) * s;
      c.strokeStyle = front ? '#824015' : '#925324';
      c.stroke(strand);
      c.lineWidth = (front ? 5.15 : 4) * s;
      c.strokeStyle = front ? '#f7be45' : '#ffce60';
      c.stroke(strand);
      c.save();
      c.translate(0, -1.23 * s);
      c.lineWidth = (front ? 2.45 : 1.75) * s;
      c.strokeStyle = front ? '#fff5b0' : '#ffe796';
      c.stroke(strand);
      c.restore();
    }
    for (let j = 0; j < 20; j++) {
      const u = (j + 0.5) / 20;
      const a = phase + j * 2.39;
      if (Math.sin(a) > 0 !== front) continue;
      const r = 14 + u * 43;
      const x = Math.cos(a) * r + Math.sin(phase - u * 3) * u * 6;
      const y = -u * 86 + Math.sin(a) * r * 0.27 - 2;
      if (j % 3) pepper(c, x, y, 1.8 + u * 1.1);
      else {
        c.save();
        c.translate(x, y);
        c.rotate(a * 2);
        c.fillStyle = '#be872d';
        c.fillRect(-3, -2, 7, 5);
        c.fillStyle = '#fff7c0';
        c.fillRect(-3, -2, 6, 4);
        c.restore();
      }
    }
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 5; i++) {
    const u = (i + f / 12) / 5;
    const a = u * TAU * 2;
    sparkle(c, Math.cos(a) * (18 + 36 * u), -u * 91 - 3, Math.sin(u * Math.PI) * 4 + 0.4);
  }
}
defineSprite({ id: 'fx.cacio', w: 140, h: 130, ax: 70, ay: 110, frames: 12, res: 1.6, draw: tornado });

// A moka breaks the surface. The crown opens, droplets overshoot it on
// ballistic arcs and the crema settles. Every frame uses the same drops.
function splash(c: Ctx, f: number) {
  const t = (f + 0.28) / 8;
  const r = 8 + 25 * (1 - (1 - t) ** 2);
  const height = Math.sin(Math.PI * Math.pow(t, 0.63)) * 14;
  const R = rng(182);
  c.lineJoin = c.lineCap = 'round';
  oval(c, 0, 0, r * 0.98, r * 0.55, 'rgba(81,35,17,.32)');
  // The crown has two faces, darker on the inside. Draw the back first.
  for (const front of [false, true]) {
    const k = front ? 1 : -1;
    const n = 7;
    const xs: number[] = [],
      ys: number[] = [];
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (1 - i / n);
      const h = height * (0.45 + R() * 0.68);
      xs.push(Math.cos(a) * (r + h * 0.4));
      ys.push(k * r * Math.sin(a) * 0.56 - h);
    }
    c.beginPath();
    c.moveTo(-r * 0.89, 0);
    c.lineTo(xs[0], ys[0]);
    for (let i = 1; i <= n; i++) {
      const a = xs[i - 1],
        b = xs[i];
      const m = (ys[i - 1] + ys[i]) * 0.5 + 0.7 * height;
      c.bezierCurveTo(a + (b - a) * 0.31, m, b - (b - a) * 0.28, m, xs[i], ys[i]);
    }
    c.lineTo(r * 0.89, 0);
    c.ellipse(0, 0, r * 0.89, r * 0.52, 0, 0, Math.PI, !front);
    c.closePath();
    c.fillStyle = linear(c, 0, -height + (front ? 0.44 : -0.36) * r, 0, (front ? 0.59 : 0) * r, [
      [0, '#ffdea0'],
      [0.28, front ? '#d4772e' : '#c9753b'],
      [0.76, front ? '#7b351d' : '#63220f'],
      [1, '#441d14'],
    ]);
    c.lineWidth = 1.6;
    c.strokeStyle = '#4b2111';
    c.stroke();
    c.fill();
    c.lineWidth = 0.88;
    c.strokeStyle = '#ffcb84';
    c.stroke();
    if (!front) {
      c.beginPath();
      c.ellipse(0, 0, 0.8 * r, 0.42 * r, 0, 0, TAU);
      c.lineWidth = 1.3;
      c.strokeStyle = '#f8b872';
      c.stroke();
      c.beginPath();
      c.ellipse(0, 0, 0.64 * r, 0.31 * r, 0, Math.PI * 0.95, Math.PI * 1.74);
      c.lineWidth = 1.6;
      c.strokeStyle = '#fff2c2';
      c.stroke();
    }
    for (let i = 0; i <= n; i++) {
      const x = xs[i],
        y = ys[i];
      const b = 1 + R() * 1.25;
      oval(c, x, y, b, b * 0.98, '#9b4726');
      oval(c, x - b * 0.15, y - b * 0.28, b * 0.9, b * 0.6, '#ffce7f');
      oval(c, x - b * 0.34, y - b * 0.55, b * 0.52, b * 0.3, '#fff0c8');
    }
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * R();
      const d = (0.5 + t * 1.08 + R() * 0.3) * 24;
      const h = 4 * t * (1 - t) * (10 + R() * 17);
      const x = Math.cos(a) * d;
      const y = k * Math.sin(a) * d * 0.57 - h;
      const s = (1 - 0.42 * t) * (0.8 + R() * 1.3);
      oval(c, x, y, s, s * 1.32, '#71351a', a);
      oval(c, x - 0.25 * s, y - 0.38 * s, s * 0.61, s * 0.43, '#ffbd73');
    }
  }
}
defineSprite({ id: 'fx.espresso', w: 102, h: 92, ay: 58, frames: 8, res: 2, draw: splash });
