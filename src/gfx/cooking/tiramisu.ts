import type { Ctx, Sequence } from './studio';
import { sin, cos, tau, group, oval, pin, rect, stroke, glaze, ease, fade, path, scatter, arc, shadow, steam, spark, ramp } from './studio';
import { bowl, sieve } from './vessels';
import { cut, whiskEggs } from './pasta';
import { salt } from './ingredients';
import { mix } from '../painter';

function moka(c: Ctx, t: number) {
  shadow(c, 132, 151, 108, 16);
  // A screw-together, eight-sided pot, with a lid, valve and insulated handle.
  const tilt = ease(t, 0.04, 0.24) * ease(t, 0.78, 0.54);
  const x = 80 + 40 * tilt,
    y = 86 - 17 * tilt;
  const scale = 0.94 - 0.18 * tilt;
  const angle = 0.76 * tilt;
  group(
    c,
    x,
    y,
    angle,
    () => {
      c.translate(-80, -81);
      path(c, 'M49 32L19 30Q11 31 16 53L25 84L34 82L28 50Q26 42 46 45Z', '#533028', 3.4);
      path(c, 'M20 50Q17 36 25 36L40 36', null, 2.4, '#a86438');
      path(c, 'M104 40L142 33L111 64Z', '#aab4ba', 3.2);
      path(c, 'M116 46L135 37', null, 3, '#ecf7f0');
      path(
        c,
        'M49 25L122 25 L105 85 L121 137Q77 155 32 137L51 85L37 29Z',
        glaze(c, 32, 122, ['#626576', '#e2f2ef', '#bbc4c9', '#727f8f', '#425368']),
        3.4,
      );
      path(c, 'M53 33L73 33L74 79L62 79Z M61 89L73 89L69 143L47 139Z', '#fffce4', 0);
      path(c, 'M56 33L63 81L49 138 M94 33L88 82L101 141 M108 34L98 83L114 136', null, 1.9, '#516073');
      rect(c, 47, 78, 62, 12, 4, '#3f2a27', 3.2);
      rect(c, 58, 80, 9, 7, 3, '#a78d6a', 0);
      pin(c, 83, 105, 6, '#ffb83b', 2.4);
      path(c, 'M33 31L74 12L84 12L126 31Z', '#cbd7d1', 3);
      stroke(
        c,
        [
          [55, 26],
          [71, 19],
        ],
        3,
        '#fffefe',
      );
      rect(c, 70, 6, 18, 11, 5, '#2d2726', 2.4);
    },
    scale,
  );
  const a = ease(t, 0.2, 0.63);
  oval(c, 185, 142, 58, 13, '#fff9e6', 2.8);
  oval(c, 185, 140, 51, 9, '#a0d4dd', 2, '#28629b');
  path(c, 'M205 102Q236 89 236 109Q238 128 206 130L207 122Q228 121 227 110Q226 101 207 111Z', '#e7f2ef', 2.8);
  path(c, 'M146 99Q146 146 181 144Q214 145 216 99Z', glaze(c, 146, 216, ['#8ab1c5', '#ffffff', '#cce6e9', '#79a6b0']), 3);
  path(c, 'M150 117Q178 132 212 117', null, 4.7, '#2763a1');
  path(c, 'M152 124Q180 140 210 124', null, 2.8, '#faa81f');
  oval(c, 181, 99, 35, 13, '#fff9de', 3);
  oval(
    c,
    181,
    99,
    30,
    9,
    glaze(c, 90, 105, [mix('#7792ad', '#5c2512', a), mix('#b1c5ce', '#301317', a), mix('#eee9dd', '#b05c29', a)], true),
    1.8,
  );
  oval(c, 173, 96, 12 * a, 2.2, '#d58c40');
  const q = ease(t, 0.15, 0.25) * ease(t, 0.66, 0.54);
  if (q > 0) {
    const sx = x + (61 * cos(angle) + 48 * sin(angle)) * scale;
    const sy = y + (61 * sin(angle) - 48 * cos(angle)) * scale;
    stroke(
      c,
      [
        [sx, sy],
        [sx + 6, sy + 6],
        [181, 97],
      ],
      6 * q,
      '#743019',
      0.9,
      '#3b1715',
    );
    stroke(
      c,
      [
        [sx, sy],
        [sx + 5, sy + 5],
        [180, 97],
      ],
      1.8 * q,
      '#eca14b',
    );
    oval(c, 181, 99, 16 * q, 4 * q, null, 1.35, '#f9b552');
    pin(c, 172, 90 - arc((t * 8) % 1, 0, 1) * 6, 2.2 * q, '#713115', 1);
  }
  if (t < 0.92) fade(c, a, () => steam(c, t, 171, 96 - 5 * a, 0.91));
  else spark(c, 210, 88, t, 8);
}

export function dollop(c: Ctx, x: number, y: number, k = 1) {
  group(
    c,
    x,
    y,
    0,
    () => {
      path(
        c,
        'M-24 0Q-28 -7 -18 -14Q-22 -19 -7 -26Q5 -30 -1 -43Q17 -34 13 -25Q25 -22 20 -13Q29 -3 23 3C17 12 -23 10 -24 0Z',
        glaze(c, -18, 23, ['#f9d99d', '#fffceb', '#fff8dc', '#f3bf80']),
        2.2,
        '#865027',
      );
      path(c, 'M-18 -14Q-11 -7 5 -10M13 -25Q13 -21 -3 -20M21 -11Q16 -3 3 -5', null, 2.5, '#dd9e53');
      path(c, 'M-15 -4Q-9 0 -3 0 M-12 -17L-8 -21', null, 3, '#fffefa');
    },
    k,
  );
}

function beatCream(c: Ctx, t: number) {
  bowl(c, () => {
    whiskEggs(c, t, '#ffd56d', '#fff2c4');
    const k = ease(t, 0.86, 0.27);
    if (k > 0) {
      dollop(c, 99, 91, k * 0.95);
      dollop(c, 147, 98, k * 0.71);
    }
  });
}

function dip(c: Ctx, t: number) {
  shadow(c, 131, 149, 94, 15);
  path(c, 'M32 113Q35 162 131 160Q225 162 228 113Z', glaze(c, 32, 224, ['#315a8c', '#9fc6d7', '#fcfff7', '#6c93b1', '#275787']), 3);
  oval(c, 130, 113, 98, 36, '#fff7e2', 3.1);
  oval(c, 130, 113, 89, 29, '#896849', 2.2, '#153e79');
  oval(c, 130, 116, 85, 25, '#4e2118', 2, '#2b1517');
  path(c, 'M63 110Q77 97 120 98M177 131Q202 125 205 114', null, 3.8, '#b86a28');
  const down = ease(t, 0.08, 0.42) * ease(t, 0.81, 0.52);
  const brown = ease(t, 0.31, 0.64);
  const lift = ease(t, 0.55, 0.88);
  const by = 54 + 61 * down;
  if (lift > 0.05) {
    for (let i = 0; i < 4; i++) {
      const u = (t * 4 + 0.77 * i) % 1;
      pin(c, 85 + i * 24, by + 9 + (98 - by) * u * u, 3.2 * (1 - u), '#783411', 1.1);
    }
  }
  group(c, 130, by, 0.14 - 0.23 * lift, () => {
    rect(c, -68, -14, 136, 35, 17, mix('#bd6227', '#782f18', brown), 3.1);
    rect(c, -68, -19, 136, 32, 16, mix('#ffc259', '#ad5725', brown), 2, '#7c3a17');
    rect(c, -59, -13, 118, 17, 9, mix('#ffd983', '#bc6a30', brown), 0);
    scatter(36, 0, -6, 57, 9, (x, y, i) => oval(c, x, y, 2, 1.3, i % 2 ? '#fff5ce' : '#eb9440'), 873);
    stroke(
      c,
      [
        [-45, -13],
        [-24, -13],
      ],
      2.5,
      '#ffebb0',
    );
  });
  fade(c, ease(t, 0.29, 0.45) * ease(t, 0.67, 0.54), () => {
    path(c, 'M49 113Q102 108 148 116Q196 122 210 110Q206 134 136 139Q56 137 49 113Z', '#552416', 0);
    path(c, 'M64 114Q102 111 145 117Q182 121 195 116', null, 3, '#c87c39');
    oval(c, 130, 114, 80, 23, null, 2.6, '#f8aa5b');
  });
}

/** Read the rounds as two courses of biscuits, each followed by cream. */
function cake(c: Ctx, t: number, dust = 0) {
  shadow(c, 133, 145, 98, 18);
  oval(c, 130, 141, 107, 27, '#618595', 3.2);
  oval(c, 130, 137, 108, 26, '#f9f9e9', 3.2);
  oval(c, 130, 137, 101, 21, null, 2.7, '#2a619c');
  oval(c, 130, 136, 93, 17, null, 1.8, '#d6932b');
  for (let i = 0; i < 2; i++) {
    const y = 118 - 35 * i,
      arrive = ramp(t, 0.04 + 0.43 * i, 0.21 + 0.43 * i);
    if (arrive === 0) break;
    const cream = ease(t, 0.25 + i * 0.43, 0.42 + i * 0.43);
    group(c, 0, y - (1 - arrive * arrive) * 38, 0, () => {
      path(c, 'M47 0V15C47 40 213 40 213 15V0Z', '#813811', 2.4);
      oval(c, 130, 0, 83, 20, '#b8571d', 2.2);
      for (let j = 0; j < 7; j++) {
        const dx = (j - 3) * 22,
          dy = 14 - 0.00185 * dx * dx;
        rect(c, 119 + dx, dy - 5, 22, 18, 8, '#d88943', 1.75, '#60280e');
        oval(c, 129 + dx, dy, 7, 3.3, '#f9b468');
        oval(c, 127 + dx, dy - 1, 2.9, 1.6, '#ffdf92');
      }
      group(
        c,
        130,
        -3,
        0,
        () => {
          if (cream <= 0) return;
          path(c, 'M-84 -12L-84 3 C-84 23 84 23 84 3V-12Z', '#ffd87e', 2.5, '#884324');
          oval(c, 0, -12, 84, 20, glaze(c, -75, 75, ['#ffe0a2', '#fff8d2', '#ffecae']), 2.2, '#9b4a1b');
          path(c, 'M-71 -18Q-50 -28 -6 -27', null, 3.4, '#fffce9');
          if (i === 1 && dust > 0) {
            oval(c, 0, -12, 82 * dust, 18.3 * dust, '#8a401e', 1.6, '#722b10');
            scatter(70, 0, -12, 75 * dust, 16 * dust, (x, y, j) => oval(c, x, y, 1.8, 1.2, j % 2 ? '#602614' : '#a85e24'));
          }
        },
        cream,
        0.4 + 0.6 * cream,
      );
    });
  }
}
function cocoa(c: Ctx, t: number) {
  const x = 126 + sin(t * tau * 2.15) * 23;
  cake(c, 1, ease(t, 0.15, 0.95));
  scatter(55, 130, 69, 67, 13, (px, py, i, a) => {
    const u = (t * 3 + i * 0.37) % 1;
    const dx = x + (px - x) * u + a * 28 * (1 - u);
    oval(c, dx, 42 + (py - 42) * u, 1.55, 1.42, i % 2 ? '#873617' : '#562713');
  });
  sieve(
    c,
    x,
    22 + 3 * cos(t * 43),
    () => {
      oval(c, 0, -3, 52, 15, '#70331c', 1.7);
      scatter(20, 0, -6, 43, 9, (x, y, i, a) => oval(c, x, y, 4, 2, i % 2 ? '#9c5017' : '#4b2314', 0, undefined, a * 2));
    },
    0.52,
  );
}

export const tiramisu: Sequence = {
  caffe: moka,
  tuorli: (c, t) => bowl(c, () => whiskEggs(c, t, undefined, undefined, true)),
  zucchero: (c, t) =>
    bowl(c, () => {
      whiskEggs(c, t, '#ffb720', '#ffdd88');
      if (t < 0.62) salt(c, t * 1.6, 94, 90, 50, 24);
    }),
  mascarpone: beatCream,
  savoiardi: (c, t) => cut(c, t, dip, cake, 0.5),
  cacao: cocoa,
};
