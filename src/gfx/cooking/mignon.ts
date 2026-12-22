/** A small pastry counter. Each action plays once and comes to rest at
 * the step that a reader with motion disabled will see in the book. */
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
import { bottle, salt } from './ingredients';
import { butter, cut, whiskEggs } from './pasta';
import { bowl, bubbles, pan, sieve, whisk } from './vessels';
import { glint, mix } from '../painter';
import { etch, mask } from '../art/maiolica';
import { almond, lemon, scoop } from '../art/market';
import { bacio, fluted } from '../art/specialPlates';
import { plate } from '../art/recipes_dishes';

const coffee = '#682916',
  milk = '#fff6d8',
  blue = '#29659a';
function glass(c: Ctx, x: number, t: number, k: number) {
  shadow(c, x, 151, 73, 11);
  group(
    c,
    x,
    99,
    0,
    () => {
      fluted(c, 'affogato', false);
      if (k > 0) {
        const y = 16 - 25 * k;
        mask(c, 'M-23 -10L-18 20Q0 28 18 20L23 -10Z', () => {
          rect(c, -23, y, 46, 27 - y, 2, glaze(c, -23, 23, ['#83421d', '#bd712a', '#622718', '#51241a']), 0);
          oval(c, 0, y, 22, 6, coffee, 1.2);
          etch(c, 'M-17 1L-14 17M-9 5L-7 22', 1.22, '#fff3ccad');
        });
      }
      const drop = ease(t, 0.06, 0.65);
      const y = -29 + (15 + 9 * (1 - k)) * drop;
      group(c, -3, y, 0, () => scoop(c), 1.62, 1.52);
      if (k > 0.12) {
        const curve = 'M-19 -9Q-14 1 4 -3T17 -8';
        fade(c, ease(k, 0.12, 0.87), () => {
          etch(c, curve, 3.8, coffee);
          etch(c, curve, 1.58, '#eba457');
        });
      }
      etch(c, 'M-23 -8Q-15 4 9 2Q21 0 23 -8', 1.45, '#fbfff7');
    },
    2.1,
  );
}

export const affogato: Sequence = {
  gelato(c, t) {
    const k = ease(t, 0.04, 0.57);
    fade(c, ease(t, 0.82, 0.59), () => {
      group(c, 120 + 34 * ease(t, 0.47, 0.79), 41 + 47 * k, -0.24 + 0.34 * k, () => {
        rect(c, 12, -7, 84, 12, 5, glaze(c, 20, 86, ['#758ea7', '#f7ffff', '#748ca4']), 2.8);
        oval(c, 0, 5, 33, 23, '#bed1d7', 2.45);
      });
    });
    glass(c, 125, t, 0);
    if (t > 0.62) spark(c, 75, 79, ramp(t, 0.62, 0.97), 12);
  },
  caffe(c, t) {
    const k = ease(t, 0.16, 0.79),
      tip = ease(t, 0.02, 0.28) * ease(t, 0.92, 0.72);
    const x = 184 - 12 * tip,
      y = 53 + 3 * tip,
      a = -tip * 0.94;
    glass(c, 100 + 29 * ease(t, 0.83, 1), 1, k);
    const flow = ease(t, 0.15, 0.25) * ease(t, 0.79, 0.69);
    if (flow > 0) {
      const px = x - 31 * cos(a) + 16 * sin(a),
        py = y - 31 * sin(a) - 16 * cos(a);
      stroke(
        c,
        [
          [px, py],
          [px - 6, py + 12],
          [114, 92],
        ],
        7 * flow,
        coffee,
        1,
      );
      stroke(
        c,
        [
          [px, py],
          [px - 7, py + 11],
          [113, 90],
        ],
        2 * flow,
        '#f1a04e',
      );
      pin(c, 125, 82 - arc((t * 5) % 1, 0, 1) * 5, 3.5 * flow, '#97461e');
    }
    fade(c, ease(t, 0.94, 0.75), () =>
      group(c, x, y, a, () => {
        oval(c, 28, 2, 11, 13, milk, 2.4);
        oval(c, 28, 2, 6, 8, '#934b31', 1.5);
        path(c, 'M-31 -16L-22 13Q-18 32 19 21Q26 19 31 -16Z', glaze(c, -31, 31, ['#96b7bf', '#fffbec', '#fbecd5', '#7f9ca8']), 3);
        path(c, 'M-27 4Q0 19 27 4', null, 4, blue);
        oval(c, 0, -16, 31, 9, milk, 2.56);
        oval(c, 0, -16, 27, 6, mix(coffee, '#d7c3b0', k), 1.2, '#63351a');
      }),
    );
    fade(c, k, () => steam(c, t, 98, 68, 0.76));
    if (t > 0.7) spark(c, 75, 82, ramp(t, 0.7, 0.98));
  },
};

function syrup(c: Ctx, t: number, sugar: boolean) {
  pan(
    c,
    t,
    () => {
      const k = sugar ? 1 : 0.16 + 0.84 * ease(t, 0.04, 0.69);
      oval(
        c,
        117,
        99,
        72 * k,
        22 * k,
        glaze(c, 80, 119, sugar ? ['#efda80', '#fff2c0', '#ffc44c'] : ['#82c4de', '#b1e6e9', '#76add1'], true),
        1.9,
      );
      if (sugar) {
        fade(c, ease(t, 0.82, 0.52), () => salt(c, ramp(t, 0, 0.58), 115, 94, 105, 46));
        group(c, 117, 100, 0, () => {
          const x = 44 * sin(t * tau * 2),
            y = 8 * cos(t * tau * 2);
          path(c, 'M-44 1Q-32 19 -8 12M-6 -12Q6 -16 35 -7', null, 3, '#fffdec');
          group(c, x, y, 0.55, () => {
            rect(c, -4, -93, 8, 90, 4, '#b3cbd3', 2);
            oval(c, 0, 0, 12, 15, '#cbdee9', 2.2);
            glint(c, -6, -2, 7, 2, -1.23);
          });
        });
      } else {
        const f = arc(t, 0, 0.73);
        const a = 1.21 * f;
        const x = 77 + 31 * cos(a) + 17 * sin(a),
          y = 41 + 31 * sin(a) - 17 * cos(a);
        fade(c, ease(t, 0.83, 0.68), () =>
          group(c, 77, 41, a, () => {
            path(c, 'M-28 -18H31L22 19Q3 35 -26 18Z', '#d2f3ff', 2.4);
            path(c, 'M-23 -9L-19 15Q0 27 19 16L22 -8Z', '#91c7db', 1.5);
            etch(c, 'M-15 -4L-13 12', 3.3, '#ffffff');
            oval(c, 1, -17, 30, 7, '#aadce6', 2.6);
          }),
        );
        if (f > 0.28)
          stroke(
            c,
            [
              [x, y],
              [x + 5, y + 7],
              [114, 96],
            ],
            10 * f,
            '#98e2e8',
            1.8,
            '#3f779e',
          );
      }
      bubbles(c, t, 117, 98, 54 * k, 15 * k);
      fade(c, ease(t, 0.55, 0.88), () => steam(c, t, 88, 78, 0.81));
    },
    0.52,
  );
}

function scrape(c: Ctx, t: number) {
  shadow(c);
  rect(c, 26, 71, 206, 81, 12, glaze(c, 24, 235, ['#7088a5', '#cde9ef', '#5c769f']), 3);
  rect(c, 26, 54, 206, 86, 11, '#e2eef2', 3.14);
  rect(c, 35, 62, 188, 70, 6, '#ffe792', 2.1);
  const x = 54 + 147 * t;
  scatter(330, 129, 97, 86, 31, (px, py, i, a) => {
    if (px > x) return;
    const k = arc(ramp(t, (px - 54) / 147, (px - 54) / 147 + 0.14), 0, 1);
    pin(c, px, py - 6 - 21 * k, 3.4 + a * 1.7, ['#fffdf2', '#ffdb70', '#fff5a6'][i % 3], 0.66);
  });
  group(c, x, 91 + sin(t * tau * 4) * 8, 0.23, () => {
    rect(c, -6, -78, 12, 58, 4, glaze(c, -5, 5, ['#6686ad', '#ffffff', '#7190af']), 2.3);
    path(c, 'M-6 -22L-15 -13H15L6 -22Z', '#aac4d6', 2.4);
    for (let i = 0; i < 4; i++) rect(c, -15 + i * 8, -13, 5.6, 32, 2.8, '#b4d2ec', 1.7);
  });
}

export const granita: Sequence = {
  acqua_fresca: (c, t) => syrup(c, t, false),
  zucchero: (c, t) => syrup(c, t, true),
  limone(c, t) {
    if (t < 0.44) {
      const k = ramp(t, 0, 0.44);
      bowl(c, () => {
        oval(c, 130, 94, 64, 17, '#ffe675', 2.2);
        for (let i = -1; i <= 1; i++) {
          const y = 84 - 37 * ((k * 4 + i * 0.31 + 1) % 1);
          pin(c, 130 + 16 * i, y, 3, '#ffb714', 1);
        }
        sieve(c, 130, 47, () => oval(c, 0, 0, 53, 11, '#ffdb3c', 1.5), 0.64);
        group(c, 120, 23, -0.27, () => lemon(c), 1.81, 1.4 - arc(k, 0, 1) * 0.52);
      });
    } else if (t < 0.83) scrape(c, ramp(t, 0.44, 0.83));
    else {
      shadow(c, 130, 151, 71, 11);
      group(c, 130, 99, 0, () => fluted(c, 'granita'), 2.21);
      spark(c, 167, 42, ramp(t, 0.83, 1), 14);
    }
  },
};

function mixingBowl(c: Ctx, t: number, steamBath: boolean, inside: () => void) {
  shadow(c, 128, 157, 86, 9);
  if (steamBath) {
    rect(c, 63, 108, 133, 52, 10, glaze(c, 61, 195, ['#393951', '#96abbb', '#e3edf3', '#758190', '#3c4259']), 3);
    for (const x of [65, 194]) oval(c, x, 123, 24, 4.6, '#738eaa', 2.4);
    steam(c, t, 36, 113, 0.61);
    steam(c, t, 202, 105, 0.57);
  }
  path(c, 'M42 84Q48 150 130 153Q214 149 218 84Z', glaze(c, 42, 217, ['#8195ad', '#dbf5ff', '#f9fffc', '#9ab0b9', '#455b77']), 3.1);
  oval(c, 130, 84, 88, 28, '#effaff', 3.1);
  oval(c, 130, 85, 81, 23, '#768b9b', 2.1);
  inside();
  path(c, 'M42 84C42 118 218 118 218 84C218 129 42 129 42 84Z', '#8aa0b8', 1.7);
  path(c, 'M62 112Q68 125 86 136', null, 4.6, '#f5fbff');
}

export const zabaione: Sequence = {
  tuorli: (c, t) => mixingBowl(c, t, false, () => whiskEggs(c, t, '#ffa215', '#ffc92b', true)),
  zucchero(c, t) {
    mixingBowl(c, t, false, () => {
      whiskEggs(c, t, '#ffc125', '#ffe795');
      fade(c, ease(t, 0.92, 0.42), () => salt(c, t * 1.38, 91, 90, 71, 32, 22));
    });
  },
  marsala(c, t) {
    if (t < 0.38) {
      const k = ramp(t, 0, 0.38);
      mixingBowl(c, t, false, () => {
        oval(c, 130, 89, 72, 19, '#ffde72', 1.4);
        oval(c, 130, 89, 48 * k, 9 * k, '#bf5a20', 1);
        bottle(c, k, [132, 84], 'vino', 18);
        whisk(c, 83 + sin(k * 12) * 18, 98 + cos(k * 12) * 5, -0.38);
      });
    } else if (t < 0.81) {
      const k = ramp(t, 0.38, 0.81);
      mixingBowl(c, k, true, () => {
        whiskEggs(c, k, '#ffbf3b', '#ffe493');
        scatter(50, 130, 93, 64, 13, (px, py, i, a) => pin(c, px, py, (a + 1) * k * 2.7, '#fff2bd', 0.72));
      });
    } else {
      shadow(c, 130, 145, 99, 11);
      for (const x of [74, 187]) group(c, x, 104, 0, () => fluted(c, 'zabaione'), 1.64);
      steam(c, t * 2, 76, 73, 0.8);
      steam(c, t * 2, 170, 73, 0.8);
      spark(c, 128, 91, ramp(t, 0.81, 1));
    }
  },
};

function meal(c: Ctx, x: number, y: number, k: number) {
  oval(c, x, y, 66 * k, 21 * k, '#ebc48a', 1.8, '#914522');
  scatter(86, x, y, 62 * k, 18 * k, (x, y, i, a) => {
    oval(c, x, y, (4 + a) * k, (2 + a) * k, i % 3 ? '#ffedae' : '#d99d57', 0.8, '#c38b4c', a);
  });
}

function mill(c: Ctx, t: number, sugar: boolean) {
  const pulse = arc((t * 3) % 1, 0, 0.7);
  shadow(c);
  group(c, sin(t * tau * 18) * pulse * 1.25, 0, 0, () => {
    rect(c, 50, 112, 160, 50, 13, glaze(c, 51, 212, ['#721831', '#f45334', '#c32726', '#821a23']), 3.4);
    rect(c, 74, 130, 110, 24, 7, '#632e25', 2.3);
    for (let i = 0; i < 4; i++) pin(c, 96 + 22 * i, 142, 7, i ? '#ffd363' : pulse > 0.61 ? '#a1eb42' : '#8cb978', 1.75);
    path(c, 'M42 41L52 114Q128 142 208 114L218 41Z', '#c6edf5', 3);
    oval(c, 130, 107, 78, 18, '#8fb3c1', 1.9);
    mask(c, 'M42 41L52 114Q128 142 208 114L218 41Z', () => {
      meal(c, 129, 111, sugar ? 1 : 0.15 + t * 0.85);
      scatter(15, 129, 94, 58, 14, (x, y, i, a) => {
        const lift = (i % 2 ? 31 : 48) * pulse;
        const k = sugar ? 0.27 : 1 - 0.82 * t;
        group(c, x + 3 * lift * a, y - lift, a * 4 + lift * 0.28, () => almond(c, true), k);
      });
      if (sugar)
        rain(ramp(t, 0, 0.57), 110, [133, 44], [130, 103], 69, 11, (x, y, i, a) =>
          pin(c, x, y - pulse * a * 11, 2.4, '#fff9e6', 0.72),
        );
      rect(c, 125, 77, 12, 34, 4, '#7896ad', 2.2);
      group(c, 131, 102, 0, () => {
        const x = 54 * cos(t * tau * 8),
          y = 8 * sin(t * tau * 8);
        stroke(
          c,
          [
            [-x, -y],
            [x, y],
          ],
          5.8,
          '#eef5ff',
          1.8,
        );
        pin(c, 0, 0, 7, '#6e8899');
      });
      etch(c, 'M58 54L63 92M187 64L185 91', 6, '#ffffff8a');
    });
    rect(c, 35, 27, 190, 20, 7, '#843221', 2.86);
    oval(c, 130, 28, 95, 12, '#b74529', 2.61);
    rect(c, 103, 10, 54, 23, 5, '#473643', 2.3);
    etch(c, 'M110 15V26M44 38H97', 3, '#f99e68');
  });
}

function shape(c: Ctx, t: number) {
  shadow(c, 132, 147, 90, 12);
  rect(c, 23, 60, 214, 89, 13, '#6d8396', 3);
  rect(c, 27, 54, 206, 82, 9, '#fffae7', 2.45);
  for (let i = 0; i < 10; i++) {
    const y = 77 + 40 * (i % 2),
      x = 50 + (i >> 1) * 40;
    const k = ease(t, 0.04 * i, 0.22 + 0.04 * i);
    fade(c, k, () => group(c, x, y - 33 * (1 - k), 0, () => bacio(c, false), 1.37, 1.58 - 0.36 * t));
  }
  fade(c, ease(t, 0.96, 0.6), () => steam(c, t, 116, 75, 0.8));
}

function join(c: Ctx, t: number) {
  shadow(c, 130, 146, 101, 14);
  plate(c, 130, 125, 107, 36, { wide: '#0b6962', well: 0.72, th: 5, ink: 3 });
  for (let i = 0; i < 3; i++) {
    const x = 68 + i * 62,
      y = 113 + 11 * (i % 2);
    const k = ease(t, 0.04 + i * 0.12, 0.34 + i * 0.12);
    const v = ease(t, 0.34 + i * 0.11, 0.74 + i * 0.11);
    group(c, x, y, 0, () => bacio(c, false), 2.26, -2.36);
    if (k > 0) oval(c, x, y - 1, 26 * k, 6 * k, '#612614', 2.2);
    if (k > 0 && v < 0.4) glint(c, x - 4, y - 4, 9 * k, 1.68);
    group(c, x - 9 * (1 - v), y - 6 - (1 - v) * 58, 0.15 * (1 - v), () => bacio(c, false), 2.26, 2.37);
  }
  if (t > 0.72) spark(c, 81, 75, ramp(t, 0.72, 1));
}

export const baci: Sequence = {
  mandorle: (c, t) => mill(c, t, false),
  zucchero: (c, t) => mill(c, t, true),
  farina(c, t) {
    bowl(c, () => {
      meal(c, 129, 89, 1);
      const x = 117 + sin(t * tau * 3) * 31;
      rain(t, 174, [x, 55], [129, 89], 62, 19, (x, y) => pin(c, x, y, 2.6, '#fffbe8', 0.36), 39);
      sieve(
        c,
        x,
        25,
        () => {
          oval(c, 0, 0, 51, 10, '#fffce7', 1.4);
          oval(c, 2, -5, 38, 10, '#fff8cd');
        },
        0.69,
      );
    });
  },
  burro(c, t) {
    cut(
      c,
      t,
      (c, t) => {
        bowl(c, () => {
          meal(c, 130, 94, 1 - 0.94 * ease(t, 0.18, 0.79));
          const k = ease(t, 0, 0.81);
          for (let i = -1; i <= 1; i++) butter(c, 130 + 39 * i, 91 - 42 * (1 - k), 1 - 0.76 * k);
          const q = ease(t, 0.36, 0.91);
          if (q > 0) {
            oval(c, 130, 87, 63 * q, 31 * q, '#edbb75', 2.8);
            oval(c, 125, 82, 57 * q, 24 * q, '#ffdc90');
            scatter(32, 130, 81, 46 * q, 19 * q, (x, y) => pin(c, x, y, 1.69, '#e1ae65', 0.36));
          }
        });
      },
      shape,
      0.43,
    );
  },
  fondente(c, t) {
    cut(
      c,
      t,
      (c, t) => {
        mixingBowl(c, t, true, () => {
          oval(c, 130, 89, 70, 19, coffee, 1.9);
          scatter(13, 130, 86, 52, 13, (x, y, i, a) => {
            const s = 0.26 + 1.03 * ease(t, 1, 0.05);
            group(c, x, y, a, () => rect(c, -11, -7, 22, 14, 2, '#763b24', 1.6), s);
          });
          glint(c, 91, 93, 15, 2.5);
          whisk(c, 129 + 34 * cos(t * tau), 88 + 9 * sin(t * tau), 0.6);
        });
      },
      join,
      0.26,
    );
  },
};
