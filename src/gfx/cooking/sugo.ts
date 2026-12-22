import {
  type Ctx,
  type Drawing,
  type Sequence,
  ramp,
  sin,
  cos,
  tau,
  group,
  oval,
  pin,
  rect,
  stroke,
  glaze,
  ease,
  fade,
  path,
  scatter,
  arc,
  steam,
  spark,
  rain,
} from './studio';
import { bubbles, pan } from './vessels';
import { ladle, nest } from './pasta';
import { grate, lardons, clove, herbs, bottle, tomatoes, shakeChilli } from './ingredients';
import { mix } from '../painter';

export function oil(c: Ctx, t: number, x = 117, y = 99) {
  const grow = ease(t, 0.1, 0.76);
  group(
    c,
    x,
    y,
    0,
    () => {
      path(
        c,
        'M-63 -1C-51 -29 -15 -10 12 -18Q51 -25 64 -2Q64 21 5 17Q-60 24 -63 -1Z',
        glaze(c, -55, 55, ['#f0aa10', '#f5cd24', '#eea619', '#b57113']),
        2,
        '#733313',
      );
      path(c, 'M-51 -4Q-45 -12 -20 -10M38 10Q54 7 55 -2', null, 4, '#fff686');
      oval(c, -13, -10, 3.8, 1.8, '#fff6b0');
    },
    0.04 + 0.95 * grow,
  );
}
export const warmOil: Drawing = (c, t) =>
  pan(c, t, () => {
    oil(c, t);
    bottle(c, t, [117, 95], 'oil', 35);
    if (t > 0.85) spark(c, 81, 83, ramp(t, 0.85, 1), 8);
  });

export function garlic(c: Ctx, t: number) {
  oil(c, 1);
  clove(c, 91 + sin(t * tau) * 2, 95 - 45 * ease(t, 0.29, 0), -0.27 - ease(t, 0.32, 0) * 2, 1.2);
  clove(c, 137, 102 - 61 * ease(t, 0.56, 0.17), 0.52 + ease(t, 0.56, 0.17) * 3, 1.25);
  if (t > 0.31) bubbles(c, t, 117, 99, 42, 12, 10);
}

export function stir(c: Ctx, t: number, x = 117, y = 99) {
  const z = t * tau * 2;
  const dx = x + 41 * sin(z),
    dy = y + 11 * cos(z);
  group(
    c,
    dx,
    dy,
    0.56 + 0.13 * cos(z),
    () => {
      rect(c, -5, -92, 10, 87, 5, '#c47936', 2.4);
      stroke(
        c,
        [
          [-1, -31],
          [-1, -79],
        ],
        2.6,
        '#ffd382',
      );
      oval(c, 0, -8, 13, 20, '#cf7637', 2.4);
      oval(c, 0, -8, 9, 15, '#97461e');
      oval(c, 0, -5, 9, 12, '#dc4617', 1.8, '#a73716');
      oval(c, -4, -12, 3, 2, '#ffa838');
    },
    0.95,
  );
}

function pomodori(c: Ctx, t: number) {
  const crush = ease(t, 0.24, 0.63);
  oil(c, 1);
  tomatoes(c, ramp(t, 0.18, 0.69), 117, 99);
  if (t < 0.67) {
    for (let i = 0; i < 3; i++) {
      const px = 78 + i * 35,
        py = 96 - 55 * (1 - ramp(t, 0.02 + 0.12 * i, 0.21 + 0.12 * i) ** 2);
      group(
        c,
        px,
        py,
        (i - 1) * 0.52 + 2 * ease(t, 0.42, 0),
        () => {
          oval(c, 0, 0, 18, 14, '#dc2f19', 2.1, '#981d15');
          oval(c, -6, -6, 8, 2.7, '#ffb45c', 0, undefined, -0.3);
          oval(c, 4, -8, 2.8, 2, '#fff0c1');
        },
        1 + 0.15 * crush,
        1 - 0.94 * crush,
      );
    }
  }
  if (t > 0.35) stir(c, ramp(t, 0.35, 1));
  if (t > 0.52) bubbles(c, t);
}
const simmerTomatoes: Drawing = (c, t) => pan(c, t, () => pomodori(c, t));

export const renderGuanciale: Drawing = (c, t) =>
  pan(c, t, () => {
    fade(c, ease(t, 0.06, 0.65), () => oil(c, 1));
    lardons(c, t, ease(t, 0.1, 0.81));
    bubbles(c, t, 118, 98, 61, 17, 7);
    if (t > 0.31) steam(c, t, 93, 76, 0.86);
  });

export const pomodoro: Sequence = {
  olio: warmOil,
  aglio: (c, t) => pan(c, t, () => garlic(c, t)),
  pomodoro: simmerTomatoes,
  spaghetti: (c, t) => {
    pan(
      c,
      t,
      () => {
        tomatoes(c, 1, 117, 99);
        const u = ease(t, 0.27, 0.54);
        nest(c, 117, 99, 'spaghetti', t > 0.35 ? 'red' : 'gold', ease(t, 0.27, 0) * 0.72 + arc(t, 0.51, 0.99) * 0.83);
        if (t > 0.165 && t < 0.51) ladle(c, ramp(t, 0.165, 0.51), 129, 94);
        if (u > 0.39) bubbles(c, t);
      },
      1,
      ramp(t, 0.46, 0.99),
    );
  },
  basilico: (c, t) => {
    const heat = ease(t, 0.18, 0.02);
    pan(
      c,
      t,
      () => {
        tomatoes(c, 1, 117, 99);
        nest(c, 117, 96, 'spaghetti', 'red');
        herbs(c, ramp(t, 0.1, 0.98), 117, 93);
      },
      heat,
    );
  },
};

export const amatriciana: Sequence = {
  guanciale: renderGuanciale,
  vino: (c, t) =>
    pan(c, t, () => {
      oil(c, 1);
      oval(c, 117, 99, 66 * arc(t, 0, 0.98), 18 * arc(t, 0, 0.98), '#ffdf89bc');
      bottle(c, t, [117, 99], 'vino');
      bubbles(c, t);
      steam(c, t, 73, 71, 0.91);
    }),
  pomodoro: simmerTomatoes,
  peperoncino: (c, t) =>
    pan(c, t, () => {
      tomatoes(c, 1, 117, 99);
      shakeChilli(c, t);
      bubbles(c, t);
    }),
  bucatini: (c, t) => {
    const a = arc(t, 0.12, 0.87);
    pan(
      c,
      t,
      () => {
        tomatoes(c, 1, 117, 99);
        nest(c, 117, 96, 'bucatini', 'red', 0.86 * a);
        lardons(c, t, 1, 117, 97 - 37 * a, 0.66, 9);
      },
      1,
      t,
    );
  },
  pecorino: (c, t) =>
    pan(
      c,
      t,
      () => {
        tomatoes(c, 1, 117, 99);
        nest(c, 117, 96, 'bucatini', 'red');
        lardons(c, t, 1, 117, 92, 0.68, 9);
        grate(c, t, [117, 91]);
      },
      0,
    ),
};

function dice(c: Ctx, x: number, y: number, a: number, side: number, col: string) {
  group(c, x, y, 3 * a, () => {
    rect(c, -side / 2, -side / 2, side, side, 2, col, 1.5, '#75340f');
    stroke(
      c,
      [
        [-side * 0.29, -side * 0.16],
        [0, -side * 0.23],
      ],
      1.8,
      '#fff3bbbc',
    );
  });
}
function pancetta(c: Ctx, t: number) {
  oil(c, 1);
  const brown = mix('#fd9080', '#bd4925', t);
  scatter(
    22,
    117,
    99,
    58,
    18,
    (x, y, i, a) => {
      dice(c, x, y - arc((t * 3 + i * 0.27) % 1, 0, 0.41) * 3, a, 12, i % 3 ? brown : '#ffbd67');
    },
    119,
  );
}
function mince(c: Ctx, t: number, wet = false, lift = 0, n = 81) {
  const col = mix('#ff8776', '#8c381a', ease(t, 0.16, 0.71));
  scatter(
    n,
    117,
    96,
    59,
    19,
    (x, y, i, a) => {
      const k = wet ? 0.69 : 0.96;
      const dx = x + lift * sin(i) * 6,
        dy = y - lift * (41 + 23 * a);
      oval(c, dx, dy, (7.9 + a) * k, (5 + a) * k, wet ? (i % 3 ? '#a03416' : '#de541e') : i % 4 ? col : '#f29e59', 1.3, '#752316', a * 2);
      oval(c, dx - 2, dy - 1, 2.5, 1.3, '#ffd9899c');
    },
    573,
  );
}
function timepiece(c: Ctx, t: number) {
  group(c, 123, 36, 0, () => {
    pin(c, 0, -25, 5.4, '#f8b339');
    oval(c, 0, 0, 24, 24, '#c74329', 2.7);
    oval(c, 0, 0, 19.5, 19.5, '#ffffed', 2);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * tau;
      oval(c, 16 * cos(a), 16 * sin(a), 1.2, 1.2, '#6d311e');
    }
    const a = tau * (t * 2.39);
    stroke(
      c,
      [
        [0, 0],
        [12 * sin(a), -12 * cos(a)],
      ],
      2.65,
      '#8e2921',
    );
    stroke(
      c,
      [
        [0, 0],
        [8 * sin(a / 12), -8 * cos(a / 12)],
      ],
      3.4,
      '#2b1712',
    );
    pin(c, 0, 0, 2.8, '#f2ab26', 1);
  });
}
export const ragu: Sequence = {
  pancetta: (c, t) =>
    pan(c, t, () => {
      pancetta(c, t);
      bubbles(c, t);
    }),
  soffritto: (c, t) =>
    pan(c, t, () => {
      pancetta(c, 1);
      rain(t, 49, [95, 14], [117, 99], 61, 17, (x, y, i, a) => dice(c, x, y, a, 9, ['#ff7728', '#a7d440', '#fff4d8'][i % 3]), 60);
      bubbles(c, t);
    }),
  manzo: (c, t) =>
    pan(c, t, () => {
      pancetta(c, 1);
      mince(c, t);
      stir(c, t);
      steam(c, t, 57, 79, 0.7);
    }),
  vino: (c, t) =>
    pan(c, t, () => {
      mince(c, 1);
      oval(c, 117, 97, 57 * arc(t, 0.17, 0.89), 15 * arc(t, 0.17, 0.89), '#b03157be');
      bottle(c, t, [117, 99], 'red');
      bubbles(c, t);
      steam(c, t, 62, 70, 0.83);
    }),
  passata: (c, t) =>
    pan(c, t, () => {
      mince(c, 1);
      tomatoes(c, ramp(t, 0, 0.32), 117, 99);
      if (t > 0.19) mince(c, 1, true, 0, 45);
      if (t < 0.39) stir(c, t);
      else timepiece(c, ramp(t, 0.39, 1));
      bubbles(c, t);
      steam(c, t, 155, 80, 0.73);
    }),
  tagliatelle: (c, t) => {
    const q = arc(t, 0.06, 0.87);
    pan(
      c,
      t,
      () => {
        tomatoes(c, 1, 117, 99);
        nest(c, 117, 95, 'ribbon', 'red', 0.8 * q);
        mince(c, 1, true, 0.83 * q, 43);
      },
      1,
      t,
    );
  },
};
