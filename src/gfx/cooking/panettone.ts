import type { Ctx, Sequence } from './studio';
import { sin, tau, group, oval, pin, rect, stroke, glaze, ease, path, scatter, arc, shadow, steam, spark, ramp, rain } from './studio';
import { bowl } from './vessels';
import { cut, butter } from './pasta';
import { palms, salt } from './ingredients';
import { mix } from '../painter';

function starter(c: Ctx, t: number) {
  shadow(c, 132, 153, 71, 13);
  rect(c, 74, 29, 112, 128, 20, glaze(c, 73, 186, ['#7996a7', '#e7f2eb', '#fffef1', '#94c7d0']), 3.4);
  rect(c, 79, 22, 102, 18, 8, '#92bec9', 2.5);
  oval(c, 130, 23, 53, 10, '#f3ffff', 3.3);
  oval(c, 130, 23, 45, 5, '#71919a', 2);
  const a = ease(t, 0.06, 0.94);
  const top = 103 - 54 * a;
  rect(c, 81, top, 98, 151 - top, 14, '#f1cb85', 1.8, '#ad722d');
  oval(c, 130, top + 7, 49, 10, '#fff2bb', 1.6, '#a76529');
  scatter(
    22,
    130,
    (top + 151) * 0.5,
    43,
    (142 - top) * 0.48,
    (x, y, i, v) => {
      const r = (2.7 + a * 2.7) * (1 + 0.4 * v);
      oval(c, x, y, r, r * 0.79, '#d58c45');
      oval(c, x + 1, y + 1, 0.73 * r, 0.61 * r, '#ffecb3');
    },
    927,
  );
  path(c, 'M76 100Q131 111 184 100', null, 7, '#994126');
  path(c, 'M76 100Q131 111 184 100', null, 4, '#e84428');
  path(c, 'M84 136L84 93M84 70L84 52Q84 47 90 45', null, 4, '#ffffffa6');
  for (let i = 0; i < 5; i++) {
    const u = (t * 2 + 0.31 * i) % 1;
    pin(c, 95 + 17 * i, top - 23 * u, 4.2 * sin(Math.PI * u), '#f8e6ab', 1.3);
  }
  if (t > 0.72) spark(c, 197, 58, t);
}

function ball(c: Ctx, k: number, rich: number) {
  group(
    c,
    130,
    93,
    0,
    () => {
      path(
        c,
        'M-63 2 C-65 -23 -40 -34 -13 -30 Q4 -40 27 -30 Q61 -29 65 3 C68 24 -61 29 -63 2Z',
        glaze(c, -64, 58, [
          mix('#e8ac62', '#cc7425', rich),
          mix('#ffebbb', '#ffcb47', rich),
          mix('#fff9dc', '#ffc53e', rich),
          mix('#d89851', '#a65619', rich),
        ]),
        2.6,
        '#9f5322',
      );
      path(c, 'M-45 3Q-34 7 -26 -7Q-11 -27 13 -15Q33 -6 33 -21 M-13 9Q14 2 32 -13', null, 2.1, '#c48034');
      path(c, 'M-54 -5Q-50 -17 -34 -21M-29 -22L-19 -22M1 -26Q9 -31 17 -25', null, 4, '#fff4be');
    },
    0.9 + 0.1 * k,
    1.14 - 0.21 * k,
  );
}
function knead(c: Ctx, t: number) {
  const pulse = sin(t * tau * 2.5) ** 2;
  bowl(c, () => {
    ball(c, pulse, 0.06);
    scatter(29, 130, 78, 53, 16, (x, y, i) => oval(c, x, y, 2, 1.65, '#fffdec'));
    for (const s of [-1, 1]) palms(c, 130 + s * (28 + pulse * 10), 64 + 18 * pulse, s, pulse);
  });
}
function yolks(c: Ctx, t: number) {
  bowl(c, () => {
    ball(c, 0.45 + 0.44 * sin(17 * t), ease(t, 0.02, 0.95));
    for (let i = 0; i < 3; i++) {
      const u = ramp(t, 0.28 * i, 0.28 * i + 0.44);
      if (u <= 0 || u >= 1) continue;
      const x = 94 + i * 37,
        y = 23 + 67 * ramp(u, 0, 0.62) ** 2;
      const r = 14 * ease(u, 1, 0.65);
      oval(c, x, y, r, r * (1 - 0.41 * ease(u, 0.47, 0.77)), '#fa9310', 2.2, '#ac4913');
      oval(c, x - r * 0.28, y - r * 0.36, r * 0.47, r * 0.21, '#fff5b4');
    }
  });
}
function proof(c: Ctx, t: number) {
  const grow = ease(t, 0.36, 0.95);
  bowl(c, () => {
    group(
      c,
      130,
      93 - grow * 10,
      0,
      () => {
        c.translate(-130, -93);
        ball(c, 0.6, 1);
      },
      0.94 + 0.23 * grow,
      0.85 + grow * 0.84,
    );
    if (t < 0.5) {
      const k = ease(t, 0.53, 0.26);
      butter(c, 101, 70 - 47 * ease(t, 0.19, 0.01), k);
      butter(c, 151, 72 - 46 * ease(t, 0.34, 0.14), k);
    }
    const a = arc(t, 0.3, 0.71);
    if (a > 0) for (const s of [-1, 1]) palms(c, 130 + s * (35 + 6 * a), 74 - 15 * (1 - a), s, a);
  });
  if (t > 0.7) spark(c, 192, 42, t);
}

function raisin(c: Ctx, x: number, y: number, a: number, k = 1) {
  group(
    c,
    x,
    y,
    a,
    () => {
      oval(c, 0, 0, 6.6, 4.8, '#4e1f29', 1.7, '#2c121c');
      stroke(
        c,
        [
          [-3, 0],
          [-1, -3],
          [2, -1],
        ],
        1.6,
        '#b56345',
      );
    },
    k,
  );
}
function fruit(c: Ctx, x: number, y: number, a: number, k = 1) {
  group(
    c,
    x,
    y,
    a,
    () => {
      rect(c, -5, -5, 10, 10, 2, '#fb6511', 1.75, '#9a2c0f');
      stroke(
        c,
        [
          [-2, -3],
          [1, -3],
        ],
        2,
        '#ffc946',
      );
    },
    k,
  );
}
function raisins(c: Ctx, t: number, candied = false) {
  bowl(c, () => {
    ball(c, 0.45 + 0.33 * sin(t * 24), 1);
    if (candied) {
      scatter(17, 130, 86, 57, 20, (x, y, i, a) => raisin(c, x, y, a * 4), 983);
      rain(t, 21, [122, 17], [130, 86], 54, 21, (x, y, i, a, u) => fruit(c, x, y, a * 6 + 5 * u), 57);
    } else {
      rain(
        t * 1.7,
        23,
        [136, 16],
        [130, 86],
        54,
        21,
        (x, y, i, a, u) => raisin(c, x + 8 * arc(t, 0.55, 1) * sin(i), y, a * 5 + u * 5),
        62,
        983,
      );
      if (t > 0.46) {
        const a = arc(t, 0.46, 1);
        for (const s of [-1, 1]) palms(c, 130 + s * (51 - 23 * a), 65 + 13 * a, s, a);
      }
    }
  });
}

function loaf(c: Ctx, t: number) {
  const rise = ease(t, 0, 0.68);
  const heat = ease(t, 0.29, 0.93);
  group(c, 130, 76, 0, () => {
    group(
      c,
      0,
      0,
      0,
      () => {
        path(
          c,
          'M-60 0C-66 -80 67 -76 60 0Q49 36 -60 15Z',
          glaze(c, -57, 8, [mix('#ffde82', '#a8360e', heat), mix('#ffda5c', '#ee8122', heat), mix('#ffb337', '#ae3510', heat)], true),
          3.6,
          '#6b280e',
        );
        scatter(23, 0, -24, 52, 24, (x, y, i, a) => {
          if (i % 3 === 0) fruit(c, x, y, a * 3, 0.83);
          else raisin(c, x, y, a * 3, 0.8);
        });
        if (t > 0.36) {
          path(c, 'M-27 -45L22 -31M25 -46L-20 -30', null, 6.4, '#872a0a');
          path(c, 'M-27 -45L22 -31M25 -46L-20 -30', null, 3.8, '#ffd055');
        }
      },
      1,
      0.26 + 0.74 * rise,
    );
    path(c, 'M-61 -1 Q0 16 61 -1L58 65Q5 88 -58 65Z', glaze(c, -61, 62, ['#632514', '#af5025', '#dc8437', '#862d16', '#4e1c10']), 3.2);
    for (let i = -5; i <= 5; i++) {
      const a = i / 5;
      const x = a * 51;
      stroke(
        c,
        [
          [x, 12 - 6 * a * a],
          [x, 70 - 7 * a * a],
        ],
        2.2,
        '#762610',
      );
      for (const y of [26, 54]) {
        group(c, x + 4.4, y - 8 * a * a, 0, () => path(c, 'M0 -4L3 0L0 4L-3 0Z', '#f3c079', 0.75, '#c4762b'));
      }
    }
    path(c, 'M-56 12 Q0 27 58 11 M-52 57 Q0 73 52 57', null, 1.9, '#feae53');
  });
}
function bake(c: Ctx, t: number) {
  shadow(c, 130, 150, 81, 15);
  loaf(c, t);
  steam(c, t, 53, 87, 0.66);
}
function cool(c: Ctx, t: number) {
  shadow(c, 130, 156, 98, 13);
  for (const s of [-1, 1]) {
    const x = 130 + 90 * s;
    rect(c, x - 7, 35, 14, 124, 5, '#9b4e29', 3.2);
    rect(c, x - 14, 148, 28, 12, 4, '#e1924c', 3.1);
  }
  // Swing very lightly about the line of the skewers through the base.
  group(c, 130, 32, 0.06 * ease(t, 0.95, 0) * sin(11 * t), () => {
    for (const y of [1, 11])
      stroke(
        c,
        [
          [-111, y],
          [111, y],
        ],
        4.6,
        '#ced4dd',
        2.2,
      );
    group(
      c,
      0,
      0,
      Math.PI,
      () => {
        c.translate(-130, -140);
        loaf(c, 1);
      },
      0.94,
    );
  });
  if (t < 0.75) steam(c, t, 90, 120, 0.58);
  else spark(c, 177, 128, t);
}
export const panettone: Sequence = {
  lievito_madre: starter,
  farina: knead,
  zucchero: (c, t) =>
    bowl(c, () => {
      ball(c, 0.5, ease(t, 0.05, 0.97) * 0.28);
      salt(c, t, 130, 78, 85);
    }),
  tuorli: yolks,
  burro: proof,
  uvetta: (c, t) => raisins(c, t),
  canditi: (c, t) =>
    cut(
      c,
      t,
      (c, t) => raisins(c, t, true),
      (c, t) => cut(c, t, bake, cool, 0.55),
      0.32,
    ),
};
