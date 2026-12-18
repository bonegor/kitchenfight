import type { Ctx, Sequence } from './studio';
import { sin, cos, tau, group, oval, glaze, ease, fade, path, scatter, arc, spark, rain } from './studio';
import { bowl } from './vessels';
import { nest } from './pasta';
import { grate, clove, leaf, bottle, salt } from './ingredients';
import { mix } from '../painter';

function pestle(c: Ctx, t: number, grind = false) {
  const phi = t * tau * (grind ? 2 : 3);
  const x = 130 + sin(phi) * (grind ? 44 : 23);
  const y = grind ? 90 + cos(phi) * 11 : 94 - 17 * (1 - cos(phi)) * 0.5;
  group(
    c,
    x,
    y,
    0.55 - 0.2 * sin(phi),
    () => {
      path(
        c,
        'M-20 -6Q-20 -15 -10 -28L-9 -69Q-13 -87 -1 -91Q14 -90 10 -68L12 -28Q23 -14 20 -5Q18 7 0 7Q-16 7 -20 -6Z',
        glaze(c, -18, 18, ['#9d5328', '#ffca68', '#dc873f', '#a84e27', '#713619']),
        3.4,
      );
      path(c, 'M-10 -67 Q0 -62 10 -67 M-10 -61Q0 -56 10 -61M-10 -33Q0 -29 10 -33', null, 2.4, '#814221');
      path(c, 'M-13 -7Q-13 -16 -7 -23M-4 -46L-4 -55M-4 -77Q-3 -84 1 -84', null, 3.2, '#ffecaa');
      path(c, 'M-16 -9 Q-3 -4 9 -10', null, 2, '#a95928');
      if (grind) path(c, 'M-17 0Q-12 5 -10 -2Q-4 -7 0 -3Q7 -9 12 -5L18 -2Q10 10 -17 0Z', '#45912a', 1.2, '#2c570e');
    },
    0.78,
  );
}
function paste(c: Ctx, basil: number, to = 1) {
  const green = ease(basil, 0.05, 1);
  oval(c, 130, 91, 67 * to, 20 * to, mix('#edbf78', '#286c20', green), 1.8, mix('#b37539', '#23461b', green));
  oval(c, 130, 87, 64 * to, 19 * to, mix('#fff4cf', '#79b920', green));
  scatter(
    35,
    130,
    88,
    60 * to,
    15 * to,
    (x, y, i, a) => {
      oval(c, x, y, 6 * to, 2.2 * to, mix(i % 2 ? '#fad498' : '#fffbea', i % 2 ? '#338029' : '#c6eb43', green), 0, undefined, a * 4);
    },
    8335,
  );
}
function cheese(c: Ctx, t: number, second: boolean) {
  bowl(
    c,
    () => {
      paste(c, 1);
      if (second) scatter(23, 130, 90, 54, 16, (x, y, i, a) => oval(c, x, y, 5, 1.9, '#fcedbb', 0, undefined, a * 4), 633);
      grate(c, t, [130, 87], second ? 33 : 61);
    },
    'marble',
  );
}
export const pesto: Sequence = {
  aglio: (c, t) =>
    bowl(
      c,
      () => {
        const k = ease(t, 0.06, 0.77);
        paste(c, 0, 0.06 + 0.69 * k);
        clove(c, 121, 88, 0.13, 1.62 * (1 - k));
        pestle(c, t);
      },
      'marble',
    ),
  pinoli: (c, t) =>
    bowl(
      c,
      () => {
        const k = ease(t, 0.26, 0.95);
        paste(c, 0, 0.75 + 0.25 * k);
        fade(c, 1 - k, () =>
          rain(
            t * 2.9,
            19,
            [118, 19],
            [130, 88],
            53,
            16,
            (x, y, i, a) => {
              oval(c, x, y, 9, 4.2, '#ffdc90', 1.8, '#763c1b', a * 5);
              oval(c, x - 1, y - 1, 4, 1.6, '#fff5ba', 0, undefined, a * 5);
            },
            44,
          ),
        );
        pestle(c, t);
      },
      'marble',
    ),
  basilico: (c, t) =>
    bowl(
      c,
      () => {
        const b = ease(t, 0.23, 0.99);
        paste(c, b);
        for (let i = 0; i < 6; i++) {
          const px = 130 + cos(i * 2.3) * 42,
            py = 86 + sin(i * 2.3) * 13;
          const down = ease(t, 0.09 * i, 0.16 + 0.09 * i);
          const k = ease(t, 0.52 + i * 0.096, 0.23 + i * 0.07);
          if (down > 0 && k > 0) leaf(c, px, py - 52 * (1 - down), i + down * 2, k * 1.1);
        }
        salt(c, t * 1.7, 130, 86, 17);
        pestle(c, t, true);
      },
      'marble',
    ),
  parmigiano: (c, t) => cheese(c, t, false),
  pecorino: (c, t) => cheese(c, t, true),
  olio: (c, t) =>
    bowl(
      c,
      () => {
        paste(c, 1);
        fade(c, ease(t, 0.1, 0.79), () => {
          path(c, 'M74 89Q81 100 115 102M168 77Q191 82 182 91M142 90Q115 85 104 89', null, 4.4, '#f8dd20');
          path(c, 'M76 89L87 96M133 89L119 87', null, 2, '#fffab5');
        });
        bottle(c, t, [120, 86], 'oil', 29);
      },
      'marble',
    ),
  trofie: (c, t) => {
    bowl(c, () => {
      paste(c, 1);
      const a = arc(t, 0.08, 0.91);
      nest(c, 130, 92, 'trofie', 'pesto', a * 0.8);
      scatter(22, 130, 81, 58, 18, (x, y, i, v) => oval(c, x, y - a * (33 + v * 22), 4, 2.5, '#488c1f', 0, undefined, v * 5));
    });
    if (t > 0.75) spark(c, 75, 60, t);
  },
};
