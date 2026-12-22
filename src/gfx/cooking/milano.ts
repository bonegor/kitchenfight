/** Layered pasta and two quite different stovetop meals. */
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
  stroke,
  tau,
} from './studio';
import { bottle, clove, grate, herbs, salt } from './ingredients';
import { boilingPot, butter, cut, ladle } from './pasta';
import { bubbles, pan } from './vessels';
import { oil, stir } from './sugo';
import { glint, mix } from '../painter';
import { etch, mask, paint } from '../art/maiolica';
import { aubergine } from '../art/market';
import { fried, lasagna, ricePool } from '../art/specialPlates';
import { plate } from '../art/recipes_dishes';
import { board, chop, tubes } from './romano';

const milk = '#fff4c4',
  sauce = '#bd3517';
function sheet(c: Ctx, x: number, y: number, a: number, scale = 1) {
  group(
    c,
    x,
    y,
    a,
    () => {
      path(
        c,
        'M-71 13L-64 -19Q-56 -26 -45 -22L59 -22L68 -16L73 19L-65 20Z',
        glaze(c, -73, 70, ['#467237', '#afbd4c', '#8abe53', '#426a2f']),
        2.8,
      );
      path(c, 'M-64 8L-60 -14Q-41 -18 -27 -14M-12 -14H2', null, 2.4, '#e1eb80');
      scatter(54, 0, 0, 67, 17, (x, y, i) => oval(c, x, y, 1.8, 1, i % 2 ? '#4c711d' : '#c6da65'));
    },
    scale,
  );
}

function teglia(c: Ctx, layers = 0) {
  shadow(c, 131, 150, 106, 13);
  for (const x of [30, 230]) {
    oval(c, x, 110, 21, 10, '#274c88', 2.4);
    oval(c, x, 110, 15, 5.2, '#fff6d8', 1.45);
  }
  path(c, 'M34 93L52 65H210L228 93V142Q128 165 34 142Z', '#3768a7', 3.3);
  path(c, 'M34 119L50 64H210L228 119Q127 138 34 119Z', '#fff1d2', 3.14);
  path(c, 'M43 115L55 70H205L218 115Z', '#cdb799', 1.9);
  path(c, 'M45 138Q126 153 212 138', null, 3.8, '#e7ca7b');
  if (layers) group(c, 130, 81, 0, () => lasagna(c, layers, false), 2.37, 1.65);
}

function spread(c: Ctx, t: number, top: number, white = false) {
  const x = 70 + 119 * t;
  const y = top + sin(t * tau * 2.7) * 11;
  const fill = white ? milk : sauce;
  const blob = new Path2D('M50 0Q49 -20 81 -17Q119 -23 146 -19Q184 -24 204 -11L211 9Q207 20 163 16Q134 24 61 19Q49 13 50 0Z');
  group(c, 0, top, 0, () => {
    mask(c, `M0 -40H${Math.round(x + 24)}V40H0Z`, () => {
      paint(c, blob, fill, 2.2, white ? '#bd8443' : '#7f2711');
      scatter(78, 128, 0, 75, 18, (x, y, i) => oval(c, x, y, 2 + (i % 4), 2, white ? '#efce93' : i % 3 ? '#852b19' : '#f8963f'));
      path(c, 'M61 -3Q89 -12 107 -11M145 -11L174 -12', null, 3, white ? '#ffffff' : '#ffb054');
    });
  });
  if (t >= 1) return;
  group(c, x, y, 0.43, () => {
    rect(c, -5, -63, 10, 63, 5, '#bd6f33', 2.1);
    oval(c, 0, 0, 15, 18, '#c18346', 2.55);
    oval(c, 0, 3, 12, 12, fill, 1.6);
    glint(c, -6, -3, 5, 2);
  });
}

export const lasagne: Sequence = {
  sfoglia_verde(c, t) {
    cut(
      c,
      t,
      (c, t) => {
        boilingPot(c, t, () => {
          group(c, 130, 45 + 29 * ease(t, 0.1, 0.79), 0, () => sheet(c, 0, 0, 0.1, 0.86), 1, 1.56 - 0.7 * t);
        });
      },
      (c, t) => {
        board(c);
        rect(c, 32, 63, 193, 78, 4, '#fff7dd', 2.1);
        path(c, 'M44 65V138M52 65V138M204 65V138M212 65V138', null, 3, '#d94a3b');
        sheet(c, 126, 113, 0.03);
        sheet(c, 128, 47 + 43 * ease(t, 0.12, 0.87), -0.05);
        fade(c, ease(t, 0.73, 0.11), () => scatter(9, 123, 97, 51, 13, (x, y) => pin(c, x, y, 2.85, '#a5e1f4', 0.85)));
      },
      0.46,
    );
  },
  burro(c, t) {
    teglia(c);
    group(c, 63, 96, 0, () => {
      const k = ease(t, 0, 0.9);
      rect(c, -7, -13, 15 + 132 * k, 29, 6, '#ffe182', 1.2, '#e5a84b');
      etch(c, `M2 5h${Math.round(126 * k)}`, 3, '#fff8c7');
      butter(c, 129 * k, sin(t * tau * 3) * 7, 1.32 - 0.55 * k);
    });
  },
  sugo(c, t) {
    teglia(c);
    sheet(c, 129, 94, 0.01);
    spread(c, t, 94);
  },
  besciamella(c, t) {
    const order = Math.min(2, Math.floor(t * 3));
    const k = t * 3 - order;
    teglia(c, order + 1);
    const y = 97 - order * 9;
    if (k < 0.34) sheet(c, 130, y - 47 * (1 - ease(k, 0, 0.33)), 0, 1.07);
    else {
      sheet(c, 130, y, 0, 1.07);
      spread(c, ramp(k, 0.34, 0.69), y);
      if (k > 0.69) spread(c, ramp(k, 0.69, 1), y, true);
    }
  },
  parmigiano(c, t) {
    cut(
      c,
      t,
      (c, t) => {
        teglia(c, 5);
        grate(c, t, [131, 69], 68);
      },
      (c, t) => {
        shadow(c, 129, 150, 102, 12);
        plate(c, 130, 123, 108, 38, { wide: '#397552', well: 0.75, th: 6, ink: 3 });
        group(c, 130, 82 + 10 * ease(t, 0, 0.44), 0, () => lasagna(c), 2.39);
        steam(c, t, 78, 64, 0.77);
        if (t > 0.46) spark(c, 188, 42, ramp(t, 0.46, 1));
      },
      0.59,
    );
  },
};

function round(c: Ctx, x: number, y: number, a: number, gold = 0) {
  group(c, x, y, a, () => {
    oval(c, 0, 3, 24, 14, '#48224c', 2.3);
    oval(c, 0, -1, 24, 14, '#66235d', 2.2);
    oval(c, 0, -1, 21, 11, mix('#fff4bc', '#db7924', gold), 1.2, '#bd873a');
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * tau;
      oval(c, 10 * cos(a), 5 * sin(a), 2.5, 1.2, '#a77528', 0, undefined, a);
    }
    glint(c, -7, -6, 8, 2, -0.26);
  });
}

function passata(c: Ctx, amount = 1) {
  oval(c, 117, 99, 70, 21, glaze(c, 78, 117, ['#a3290f', '#ff6517', '#cf3017'], true), 2, '#812311');
  group(c, 117, 98, 0, () => {
    path(c, 'M-51 -6Q-47 -13 -14 -15 M8 14Q39 14 53 5', null, 3.5, '#ffa33c');
    scatter(Math.floor(30 * amount), 0, 0, 62, 17, (x, y, i) => oval(c, x, y, 4.7, 2.2, i % 2 ? '#a8230e' : '#ff8b21'));
  });
}

export const norma: Sequence = {
  melanzana(c, t) {
    board(c);
    group(c, 61, 97, -0.66, () => aubergine(c), 2.78);
    for (let i = 0; i < 6; i++) {
      const k = ease(t, i * 0.063, 0.19 + i * 0.063);
      round(c, 91 + i * 20 * k, 106 - 6 * cos(i) * k, -0.29 * k);
    }
    if (t < 0.54) chop(c, 100 + 78 * t, 77, t * 7);
    else if (t < 0.77) salt(c, ramp(t, 0.54, 0.77), 149, 104, 40);
    else
      group(c, 122 + 58 * ease(t, 0.77, 1), 97, -0.11, () => {
        rect(c, -30, -24, 60, 55, 4, '#fff6e3', 2.4);
        rect(c, -24, -18, 48, 42, 1, '#fbedd5', 1, '#edc48b');
      });
  },
  aglio(c, t) {
    pan(c, t, () => {
      oil(c, 1);
      clove(c, 115 + 15 * cos(t * tau), 94 - 55 * ease(t, 0.4, 0), t * 2.1, 1.88);
      if (t > 0.46) bubbles(c, t);
    });
  },
  passata(c, t) {
    pan(c, t, () => {
      oil(c, 1);
      clove(c, 121, 96, -0.49, 1.55);
      const k = ease(t, 0, 0.52);
      group(c, 117, 99, 0, () => group(c, -117, -99, 0, () => passata(c, t)), 0.1 + 0.9 * k);
      if (t < 0.53) {
        const w = 15 * arc(t, 0, 0.53);
        stroke(
          c,
          [
            [111, 49],
            [117, 99],
          ],
          w,
          '#dc3618',
          1.2,
          '#962d17',
        );
        group(c, 111, 43, -0.28, () => {
          rect(c, -27, -29, 54, 33, 5, '#bd3723', 2.75);
          oval(c, 0, 1, 27, 8, '#ee6329', 2.5);
          rect(c, -26, -31, 51, 8, 3, '#ffc079', 2.12);
        });
      } else stir(c, ramp(t, 0.53, 1));
      bubbles(c, t);
    });
  },
  basilico(c, t) {
    pan(c, t, () => {
      passata(c);
      herbs(c, t, 117, 93);
      bubbles(c, t);
    });
  },
  olio(c, t) {
    pan(c, t, () => {
      oil(c, 1);
      for (let i = 0; i < 5; i++) {
        const k = ease(t, i * 0.102, 0.39 + i * 0.102);
        round(c, 63 + 27 * i, 98 + (i % 2) * 11 - 51 * (1 - k), -0.37 + 0.08 * i, ease(t, 0.34, 1));
      }
      bubbles(c, t, 115, 98, 64, 15, 25);
      steam(c, t, 78, 73, 0.72);
    });
  },
  maccheroni(c, t) {
    const lift = arc(t, 0.08, 0.88);
    pan(
      c,
      t,
      () => {
        passata(c);
        tubes(c, t, t > 0.32, lift);
        if (t > 0.49)
          for (let i = 0; i < 3; i++) {
            const k = ease(t, 0.5 + i * 0.1, 0.71 + i * 0.1);
            group(c, 78 + i * 36, 96 - 57 * (1 - k), -0.67 + 0.33 * i, () => fried(c), 1.52);
          }
      },
      1,
      t,
    );
  },
  ricotta_salata(c, t) {
    pan(
      c,
      t,
      () => {
        passata(c);
        tubes(c, t, true);
        for (let i = 0; i < 4; i++) group(c, 69 + i * 32, 97 + sin(i) * 5, -0.51 + 0.25 * i, () => fried(c), 1.52);
        herbs(c, 1, 128, 97);
        grate(c, t, [117, 87], 71);
      },
      0,
    );
  },
};

function rice(c: Ctx, saffron = 0, wave = 0, wet = 0) {
  const yellow = mix('#fff0c1', '#ffbc0a', saffron);
  const dark = mix('#be8b49', '#a85609', saffron);
  oval(c, 117, 99, 69, 20, mix(yellow, '#cc7420', 0.52 * wet), 1.85, dark);
  scatter(142, 117, 97, 62, 18, (x, y, i, a) => {
    const z = wave * 19 * (0.95 + sin(x * 0.057 + a * 0.52));
    oval(c, x + z * 0.37, y - z, 5.3, 2.38, i % 3 ? yellow : '#fff3b7', 0.91, dark, a * 3 + z * 0.04);
  });
  if (saffron)
    fade(c, saffron, () => {
      path(c, 'M85 95Q106 81 110 102M135 87Q126 94 128 99M123 94L145 108', null, 2.2, '#b1220b');
    });
}

function mirepoix(c: Ctx, t: number) {
  oil(c, 1);
  rain(
    t,
    50,
    [110, 21],
    [117, 99],
    57,
    14,
    (x, y, i, a, s) => {
      group(c, x, y, 2 * s + a * 4, () => {
        rect(c, -5, -4, 10, 8, 1.9, mix('#fff8e4', '#f4be5c', s * t), 1.5, '#b77830');
        path(c, 'M-3 -1H1', null, 1.5, milk);
      });
    },
    71,
  );
  bubbles(c, t);
}

export const risotto: Sequence = {
  midollo(c, t) {
    pan(
      c,
      t,
      () => {
        oil(c, t);
        for (let i = 0; i < 5; i++) {
          const k = 1 - ease(t, 0.27 + i * 0.06, 0.84 + i * 0.04);
          if (k <= 0) continue;
          group(
            c,
            69 + i * 24,
            93 + 13 * (i % 2) + 5 * sin(t * tau + i),
            i * 0.33,
            () => {
              path(c, 'M-13 3Q-16 -7 -8 -9Q8 -13 13 -4L10 6Q-8 12 -13 3Z', '#fedfb5', 2.45);
              oval(c, 0, 0, 9, 5, '#de9870');
              oval(c, 2, 1, 6, 3, '#ffb896');
              glint(c, -5, -4, 5, 1.75);
            },
            k,
          );
        }
        bubbles(c, t);
      },
      0.68,
    );
  },
  cipolla: (c, t) => pan(c, t, () => mirepoix(c, t), 0.79),
  riso(c, t) {
    pan(c, t, () => {
      mirepoix(c, 1);
      if (t < 0.55)
        rain(
          ramp(t, 0, 0.54),
          128,
          [129, 18],
          [117, 98],
          62,
          14,
          (x, y, i, a, f) => {
            oval(c, x, y, 5.3, 2.4, milk, 1, '#b88048', f * 2 + a * 3);
          },
          79,
        );
      else {
        rice(c);
        stir(c, ramp(t, 0.55, 1));
        if (t > 0.72) spark(c, 77, 85, ramp(t, 0.72, 1));
      }
    });
  },
  vino(c, t) {
    pan(c, t, () => {
      rice(c, 0, 0, arc(t, 0, 0.9));
      bubbles(c, t);
      fade(c, ease(t, 0.84, 0.72), () => bottle(c, ramp(t, 0, 0.81), [113, 92], 'vino', 18));
      steam(c, t, 106, 82, 0.96);
    });
  },
  brodo(c, t) {
    pan(c, t, () => {
      rice(c, 0, 0, arc(t, 0, 1));
      ladle(c, t, 119, 91, true);
      bubbles(c, t, 117, 98, 57, 15, 23);
      steam(c, t, 69, 74, 0.65);
    });
  },
  zafferano(c, t) {
    pan(c, t, () => {
      const k = ease(t, 0.23, 0.9);
      rice(c, k);
      if (t < 0.53) {
        ladle(c, ramp(t, 0, 0.53), 113, 92, true);
        rain(ramp(t, 0, 0.48), 12, [103, 39], [117, 98], 29, 8, (x, y, i, a, f) => {
          group(c, x, y, a * 3 + f, () => etch(c, 'M-6 2Q-4 -5 5 -1', 2.25, '#cc290b'));
        });
      } else stir(c, ramp(t, 0.53, 1));
      bubbles(c, t);
    });
  },
  burro(c, t) {
    const k = arc(t, 0.27, 0.87);
    pan(
      c,
      t,
      () => {
        rice(c, 1, k);
        for (const d of [-1, 1]) {
          const u = ease(t, 0.6, 0.91);
          if (u < 1) butter(c, 114 + d * 26 + 9 * k, 86 - 47 * ease(t, 0.26, 0) - k * 38, 1.1 * (1 - u));
        }
      },
      0,
      ramp(t, 0.27, 0.87),
    );
  },
  parmigiano(c, t) {
    cut(
      c,
      t,
      (c, t) => {
        const u = ramp(t, 0.53, 1);
        pan(
          c,
          t,
          () => {
            rice(c, 1, arc(u, 0, 1));
            grate(c, ramp(t, 0, 0.49), [116, 95], 49, t < 0.53);
          },
          0,
          u,
        );
      },
      (c, t) => {
        shadow(c, 126, 150, 90, 9);
        plate(c, 128, 112, 107, 42, { wide: '#1e4379', well: 0.74, th: 6, ink: 3 });
        group(c, 128, 109, 0.04, () => ricePool(c, true), 1.77, 1.8);
        steam(c, t, 93, 76, 0.94);
        spark(c, 176, 91, t);
      },
      0.72,
    );
  },
};
