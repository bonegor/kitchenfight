/** Blank walnut cutting board, four cuts of veal and a pasta pan.
 * Every scene has its own finishing pose for the reduced-motion book. */
import {
  type Ctx,
  type Sequence,
  arc,
  cos,
  ease,
  fade,
  glaze,
  group,
  oval,
  path,
  pin,
  rain,
  ramp,
  rect,
  scatter,
  shadow,
  sin,
  spark,
  steam,
  tau,
} from './studio';
import { bottle, grate, herbs, lardons, mill } from './ingredients';
import { boilingPot, butter, ladle } from './pasta';
import { bubbles, pan } from './vessels';
import { oil, renderGuanciale } from './sugo';
import { glint, mix } from '../painter';
import { etch, leaf } from '../art/maiolica';
import { crudo, tube, veal } from '../art/market';
import { cutlet, latteSlice, tomatoSlice } from '../art/specialPlates';
import { plate } from '../art/recipes_dishes';

export function board(c: Ctx) {
  shadow(c, 130, 149, 106, 16);
  rect(c, 19, 66, 221, 94, 15, '#a24f26', 3.3);
  rect(c, 19, 55, 221, 93, 15, glaze(c, 20, 232, ['#d69043', '#ffd184', '#ebb168', '#d5833f']), 3);
  rect(c, 26, 62, 207, 78, 11, '#f9d0914f', 2.2, '#b4662c');
  for (let i = 0; i < 6; i++) {
    group(c, 40 + i * 32, 71, 0, () => {
      path(c, 'M-3 -5Q-11 20 -4 57 M-9 10Q-14 40 -11 54 M8 8Q3 48 10 62', null, 1.3, '#884e2037');
    });
  }
  path(c, 'M33 145H164', null, 2, '#ffe9a7');
}

export function chop(c: Ctx, x: number, y: number, t: number) {
  group(c, x - 6 * cos(t * tau), y + 23 * cos(t * tau), -0.46 + 0.22 * cos(t * tau), () => {
    path(c, 'M-44 0L17 -16L22 7C-6 10 -36 16 -44 0Z', glaze(c, -10, 11, ['#7d92ac', '#e9fcff', '#adc4d4'], true), 2.6);
    path(c, 'M-31 6L17 -2', null, 3, '#fcfff8');
    rect(c, 16, -14, 44, 16, 6, '#813b23', 2.6);
    pin(c, 24, -6, 2.4, '#ffb342', 1.2);
    pin(c, 51, -6, 2.4, '#ffb342', 1.2);
  });
}

function slice(c: Ctx, t: number, cheese: boolean) {
  board(c);
  const x = 132 + 41 * t,
    y = 99;
  fade(c, ease(t, 1, 0.8), () =>
    group(c, x, y, 0, () => {
      const r = 30 - 16 * ease(t, 0.28, 1);
      oval(c, 0, 6, r + 4, 27, '#63341640');
      oval(c, 0, -9, r, 30, cheese ? '#fffade' : '#f64123', 3);
      oval(c, -r * 0.55, -9, r * 0.65, 26, cheese ? '#fffef3' : '#ffa13e', 2.5);
      glint(c, 2, -26, 9, 3, -0.48);
      if (!cheese) for (let d = -1; d <= 1; d++) leaf(c, 3, -33, d * 0.94, 0.92);
    }),
  );
  for (let i = 0; i < 5; i++) {
    const u = ease(t, i * 0.175, 0.28 + i * 0.175);
    if (!u) continue;
    group(
      c,
      120 + i * 6 - (59 - i * 11) * u,
      92 + i * 3 + 12 * u,
      -0.81 + 0.7 * u,
      () => (cheese ? latteSlice(c) : tomatoSlice(c)),
      2.1,
      2.57,
    );
  }
  if (t < 0.94) fade(c, ease(t, 0.94, 0.83), () => chop(c, x - 16, 75, 5 * t));
  else spark(c, 78, 77, ramp(t, 0.94, 1));
}

function lineUp(c: Ctx) {
  shadow(c, 127, 144, 106, 12);
  plate(c, 128, 112, 107, 43, { wide: '#275ea3', well: 0.72, th: 6, ink: 3 });
  for (let i = 0; i < 12; i++) {
    const a = 3.45 + i * 0.51;
    group(c, 128 + 58 * cos(a), 109 + 22 * sin(a), 0.22 * sin(a * 2), () => (i % 2 ? latteSlice(c) : tomatoSlice(c)), 2.1, 2.47);
  }
}

export const caprese: Sequence = {
  mozzarella: (c, t) => slice(c, t, true),
  pomodoro: (c, t) => slice(c, t, false),
  basilico(c, t) {
    lineUp(c);
    herbs(c, t, 129, 109);
  },
  olio(c, t) {
    lineUp(c);
    herbs(c, 1, 129, 109);
    const k = ease(t, 0.11, 0.84);
    if (k > 0) {
      c.beginPath();
      c.ellipse(128, 111, 61, 23, 0.09, -0.72, -0.72 + k * tau);
      c.strokeStyle = '#d1990bcf';
      c.lineWidth = 4.75;
      c.stroke();
      c.strokeStyle = '#fff199ce';
      c.lineWidth = 1.6;
      c.stroke();
    }
    fade(c, ease(t, 1, 0.84), () => bottle(c, t, [120, 108], 'oil', 37));
    if (t > 0.72) spark(c, 82, 87, ramp(t, 0.72, 1));
  },
};

/** Airborne tubes turn and settle by rows. Keep the rendered guanciale
 * separate from the pan sauce until the very last toss. */
export function tubes(c: Ctx, t: number, red = false, lift = 0, x = 117, y = 97) {
  scatter(
    15,
    x,
    y,
    57,
    15,
    (px, py, i, a) => {
      const up = lift * (38 + a * 28);
      group(c, px + lift * 11 * a, py - up + (i > 10 ? -7 : 0), a * 2.15 + lift * (a * 3 + 1), () => tube(c, red, !red), 1.49);
    },
    13,
  );
}

function rigatoni(c: Ctx, t: number) {
  boilingPot(c, t, () => {
    rain(
      t,
      16,
      [138, 23],
      [130, 74],
      54,
      14,
      (x, y, i, a, f) => {
        group(c, x, y + 3 * cos(i + t * tau * 2), a * 2 + f * 4, () => tube(c), 1.41);
      },
      72,
    );
  });
}

export const gricia: Sequence = {
  guanciale: renderGuanciale,
  rigatoni,
  acqua(c, t) {
    const u = ramp(t, 0.52, 0.99);
    pan(
      c,
      t,
      () => {
        oil(c, 1);
        oval(c, 117, 99, 66, 19, mix('#edbf34', '#ffe59b', t));
        tubes(c, t, false, arc(u, 0, 1));
        if (t < 0.72) fade(c, ease(t, 0.72, 0.56), () => ladle(c, ramp(t, 0, 0.68), 123, 96));
        bubbles(c, t);
      },
      1,
      u,
    );
  },
  pepe(c, t) {
    pan(c, t, () => {
      tubes(c, t);
      mill(c, t, [118, 95]);
    });
  },
  pecorino(c, t) {
    const u = ramp(t, 0.58, 0.99);
    pan(
      c,
      t,
      () => {
        const k = arc(u, 0, 1);
        tubes(c, t, false, k);
        scatter(24, 118, 92 - k * 31, 57, 16, (x, y) => pin(c, x, y, 1.6, '#58301e', 0.7));
        grate(c, ramp(t, 0, 0.56), [117, 88 - k * 32], 42, t < 0.58);
        fade(c, ease(t, 0.68, 0.87), () => lardons(c, t, 1, 117, 94, 0.76, 9));
      },
      0,
      u,
    );
  },
};

function cutlets(c: Ctx, t: number, state: 'dry' | 'ham' | 'sage') {
  board(c);
  for (let i = 0; i < 4; i++) {
    const x = 53 + i * 49,
      y = 94 + (i % 2) * 18;
    const k = ease(t, i * 0.19, 0.28 + i * 0.19);
    group(
      c,
      x,
      y,
      -0.15,
      () => {
        veal(c);
        if (state === 'dry') return;
        const ham = state === 'ham' ? k : 1;
        group(c, 0, -1 - 24 * (1 - ham), 0.07 + (1 - ham) * 0.35, () => crudo(c), 0.9, 0.86);
        if (state === 'ham') return;
        group(c, -6, 3 - (1 - k) * 23, 1.04, () => leaf(c, 0, 0, 0.12, 0.79, '#578742', 0.94));
        const z = 5 + (1 - ease(k, 0.58, 1)) * 23;
        etch(c, `M-1 ${8 - z}L1 ${-4 - z}`, 1.5);
        etch(c, `M-1 ${8 - z}L1 ${-4 - z}`, 0.74, '#ffcf6a');
      },
      2.49,
      2.37,
    );
  }
  if (state === 'dry') {
    group(c, 55 + t * 145, 86 - 10 * cos(t * tau * 4), -0.14, () => {
      rect(c, -34, -22, 65, 58, 4, '#fffdf3', 2.4);
      rect(c, -28, -17, 53, 47, 3, '#fff8dd', 1.1, '#cda084');
      for (let i = -1; i <= 1; i++) etch(c, `M-20 ${i * 10}h40`, 1.7, '#e1c49f');
    });
  }
}

export function melt(c: Ctx, t: number) {
  const grow = ease(t, 0.13, 0.92);
  oil(c, grow);
  for (const d of [-1, 1]) {
    const y = 95 + d * 4;
    group(c, 117 + d * 23, y - 47 * ease(t, 0.34, 0), d * 0.23, () => butter(c, 0, 0, 1.11 - grow * 0.91));
  }
  fade(c, grow, () => bubbles(c, t));
}

export const saltimbocca: Sequence = {
  vitello: (c, t) => cutlets(c, t, 'dry'),
  crudo: (c, t) => cutlets(c, t, 'ham'),
  salvia: (c, t) => cutlets(c, t, 'sage'),
  burro: (c, t) => pan(c, t, () => melt(c, t)),
  olio(c, t) {
    pan(c, t, () => {
      oil(c, 1);
      bubbles(c, t);
      if (t < 0.41) fade(c, ease(t, 0.41, 0.35), () => bottle(c, ramp(t, 0, 0.4), [114, 98], 'oil', 13));
      if (t < 0.32) return;
      fade(c, ease(t, 0.32, 0.4), () => {
        for (let i = 0; i < 4; i++) {
          const k = ramp(t, 0.33 + i * 0.04, 0.84 + i * 0.04),
            flip = ease(k, 0.53, 0.9);
          const x = 70 + (i % 2) * 75 + i * 5,
            y = 88 + (i > 1 ? 20 : 0);
          group(
            c,
            x,
            y - 37 * (1 - ease(k, 0, 0.32)) - 40 * arc(k, 0.41, 0.95),
            0.39 - i * 0.23,
            () => {
              if (flip < 0.5) veal(c, k > 0.24);
              else cutlet(c);
            },
            2.32,
            1.69 * cos(flip * Math.PI),
          );
        }
      });
    });
  },
  vino(c, t) {
    pan(c, t, () => {
      const k = arc(t, 0, 1);
      oval(c, 117, 100, 55 + 16 * k, 11 + 9 * k, glaze(c, 72, 177, ['#d27a2a', '#ffb43c', '#c07616']), 1.7);
      scatter(15, 117, 99, 44, 10, (x, y, i) => pin(c, x + k * 6 * sin(i), y, 2, '#b5572a', 0.6));
      bubbles(c, t);
      fade(c, ease(t, 0.93, 0.8), () => bottle(c, t, [117, 96], 'vino', 15));
      steam(c, t, 90, 81, 0.8);
    });
  },
};
