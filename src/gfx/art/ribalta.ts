/** Rome and Catania. A bacon engine, a strutting rooster and an operatic courgette. */
import { type Ctx, INK, glint, inkLine, rng } from '../painter';
import { band, bead, etch, leaf, mask, oval, paint, pose, star, tile } from './maiolica';
import { bow, brooch, fist, gold, ice, jade, metal, milk, mug, plum, role, ruby, sleeve, twirl } from './palco';

function chimney(c: Ctx, x: number, y: number, f: number, hot: boolean) {
  pose(c, x, y, x * 0.004, () => {
    const stack = hot ? '#84251d' : '#36425b';
    tile(c, -11, -32, 22, 38, 4, band(c, stack, '#29223a', -35, 38), 3);
    etch(c, 'M-6 -23V-3', 4, hot ? '#ed6933' : '#8490a6');
    for (const t of [-30, -6]) tile(c, -15, t, 30, 7.5, 3.5, metal(c, t, 8), 2.45);
    oval(c, 0, -31, 14.8, 4.1, INK, 2.2);
    if (hot) oval(c, 0, -31, 12, 3, '#ff750f');
    for (let i = 0; i < 5; i++) {
      const t = (i * 0.2 + f * 0.25) % 1;
      const r = 3 + t * 8,
        px = 5 * Math.cos(t * 9) - 5,
        py = -31 - t * 33;
      c.globalAlpha = 1 - 0.92 * t;
      oval(c, px, py, r, r * 1.14, hot ? (i % 2 ? '#f7531f' : gold) : '#cbb5ae', 1.65);
      glint(c, px - 2, py - 2, r * 0.4, r * 0.25);
    }
    c.globalAlpha = 1;
  });
}

role('bacon', 186, 142, 59, (c, a) => {
  const { s, b, rage, wind, hit } = a;
  const steel = rage ? '#b83813' : '#353455';
  pose(c, 0, 0, 0, () => {
    for (const d of [-1, 1]) {
      const x = d * 29 - s * 3,
        y = 31 + d * 2 * b;
      bead(c, x, y, 18, steel, 3.3);
      pose(c, x, y, (a.f * Math.PI) / 2, () => {
        for (let i = 0; i < 5; i++) pose(c, 0, 0, i * Math.PI * 0.4, () => etch(c, 'M0 -14V-6', 3.6, '#d2ced6'));
        bead(c, 0, 0, 7, gold, 2);
      });
    }
    const y = 33 + 6 * b;
    inkLine(
      c,
      [
        [-27, y],
        [0, y + 1],
        [29, y],
      ],
      4,
      '#aeb7c2',
      false,
      2.3,
    );
    for (const x of [-27, 29]) bead(c, x, y, 4.6, gold, 1.8);
  });
  pose(c, hit ? 2 : 0, wind ? 9 : -4 + b * 2, hit ? 0.16 : wind ? -0.11 : 0.04 * s, () => {
    chimney(c, -27, -55, a.f, rage);
    chimney(c, 23, -52, (a.f + 2) % 4, rage);
    // A tall stack of wavy rashers, finished with a band from the engine room.
    const meat = 'M-42 -60C-17 -78 19 -43 43 -61L47 10Q50 29 30 27H-33Q-51 26 -49 8Z';
    paint(c, meat, band(c, '#f26259', '#ad2839', -58, 89), 3.7);
    mask(c, meat, () => {
      for (let i = 0; i < 5; i++)
        pose(c, 0, i * 21 - 54, 0, () => {
          etch(c, 'M-51 -1C-18 -14 22 17 51 -2', 6.5, '#ffdec0');
          etch(c, 'M-51 2C-18 -11 22 20 51 1', 1.55, '#bb4339');
          etch(c, 'M-51 9C-18 -4 22 27 51 8', 2, '#c52a38');
        });
      etch(c, 'M-38 -44L-41 3', 4.8, '#ffad87');
    });
    glint(c, -30, -58, 9.5, 3, 0);
    tile(c, -46, -47, 92, 12, 5, band(c, steel, '#231934', -47, 12), 3);
    for (let i = 0; i < 5; i++) bead(c, -37 + i * 18, -41, 3.1, '#eab472', 1.1);
    mug(c, 3, -18, a, 'crook', '#cd581a', 1.05, 8);
    twirl(c, 4, -2, a, '#4b1f26', 1.15);
    tile(c, -50, 19, 100, 12, 5, band(c, steel, '#312a42', 18, 12), 3.2);
    // Headlamp, flaring on the charge.
    bead(c, 2, 26, 13, gold, 2.8);
    bead(c, 2, 26, 9, rage ? '#ff3619' : '#ffeb97', 1.6);
    star(c, 1, 25, hit ? 19 : wind ? 13 : 7, '#fffdd9');
    for (const d of [-1, 1]) {
      const x = d * (hit ? 68 : 59 + s * 4 * d),
        y = hit ? 14 : wind ? -24 : -4 + 8 * b * d;
      sleeve(c, x, y, steel);
      bead(c, x, y, rage ? 15 : 12.6, steel, 2.9);
      if (rage) {
        for (let i = -1; i <= 1; i++)
          pose(c, x, y, i * 0.7 + d * 0.45, () => {
            paint(c, 'M-5 -12L0 -23L6 -11Z', metal(c, -21, 12), 2.2);
          });
      }
      etch(c, `M${x - 6} ${y + 4}h12`, 2.7, gold);
    }
  });
});

role(
  'pollo',
  215,
  128,
  59,
  (c, a) => {
    const { hit, wind, rage, b, s } = a;
    const sea = rage ? '#bd1c2b' : '#236478';
    for (const d of [-1, 1]) {
      const x = d * 22 - s * d * 6,
        y = 41 + b * d * 5;
      inkLine(
        c,
        [
          [d * 14, 19],
          [d * 20, 34],
          [x, y],
        ],
        6,
        '#f5810a',
        false,
        2.5,
      );
      for (const z of [-1, 0, 1])
        inkLine(
          c,
          [
            [x, y],
            [x + 5 + 11 * z, y + 6 - 3 * z * z],
          ],
          5,
          gold,
          false,
          2,
        );
    }
    pose(c, 0, wind ? 7 : hit ? -8 : b * 2, wind ? -0.09 : hit ? 0.08 : 0.034 * s, () => {
      // Layered iridescent tail feathers.
      for (let i = 0; i < 4; i++)
        pose(c, -26, 13 - i * 4, -i * 0.39 - 0.27 + 0.09 * b, () => {
          paint(c, 'M0 0Q-48 -2 -43 -50C-26 -34 -13 -50 0 0Z', band(c, i % 2 ? jade : sea, '#1e3352', -48, 47), 3.1);
          etch(c, 'M-6 -5Q-23 -16 -35 -36', 2.6, i % 2 ? '#5be3be' : ice);
        });
      oval(c, 0, -6, 48, 44, band(c, '#e38a2c', '#a43e1d', -46, 83), 3.6);
      paint(
        c,
        'M-34 -11Q-44 -58 -4 -66Q45 -68 43 -12L55 -3L42 -2L45 14L30 8L24 25L12 18L4 29L-9 12L-17 20L-24 4L-37 12L-35 -1L-45 -3Z',
        band(c, '#fff5ce', '#eea848', -51, 71),
        3.55,
      );
      pose(c, 7, -58, 0.12 * s, () => {
        paint(
          c,
          'M-26 5C-56 -27 -22 -23 -16 -14C-42 -52 5 -51 6 -29C18 -60 40 -27 22 3Q8 -6 -26 5Z',
          band(c, '#ff4326', '#ba102a', -46, 48),
          3.4,
        );
        glint(c, -12, -32, 8, 3.3, 0.46);
        if (rage) {
          paint(c, 'M-39 4L-48 -27L-28 -18L-21 -31L-8 -15L7 -32L19 -15L37 -21L35 2Z', metal(c, -32, 34), 3.6);
          for (const x of [-34, -15, 6, 25]) brooch(c, x, -7, 7, sea);
        }
      });
      mug(c, 7, -29, a, 'sport', '#d26313');
      oval(c, 10, 4, 9.1, 13 + s * 2, ruby, 2.65);
      const beak = wind ? 'M-2 -8L24 -10L13 -4Z' : hit ? 'M-2 -8L29 3L13 6Z' : 'M-2 -8L31 -9L10 0Z';
      paint(c, beak, '#ff8b18', 2.6);
      paint(c, 'M-7 -10Q0 -24 13 -21Q27 -19 36 -11L11 -7Z', band(c, '#ffe04b', '#ef8314', -21, 15), 2.9);
      oval(c, 14, -17, 2.5, 1.45, INK, 0, 0.35);
      glint(c, 1, -16, 5, 1.8);
      // A white paper frill on his drumstick lance.
      const x = hit ? 64 : 57,
        y = wind ? -25 : 4 + b * 5;
      sleeve(c, x, y, sea);
      pose(
        c,
        x,
        y,
        hit ? 1.1 : 0.12 * s,
        () => {
          tile(c, -4.5, -63, 9, 87, 4, metal(c, -59, 83), 2.5);
          paint(c, 'M-9 -32Q-32 -62 -7 -76C17 -86 32 -59 10 -32Z', band(c, '#ec8c2f', '#9c351a', -69, 37), 3.3);
          glint(c, -10, -63, 7, 3, -0.92);
          paint(c, 'M-11 -34L-18 -23L-6 -25L0 -20L8 -26L17 -23L10 -34Z', milk, 2.3);
        },
        hit ? 0.64 : 0.86,
      );
      fist(c, x, y);
      pose(c, -36, 8 + s * 4, s * 0.24, () => {
        paint(c, 'M8 -19C-28 -40 -34 -4 -22 13Q-18 17 -16 12Q-10 26 -4 17Q4 20 8 -19Z', band(c, '#ffb822', '#c34515', -20, 39), 3.25);
        etch(c, 'M-16 12V0M-4 17L-6 7', 2.3);
      });
      bow(c, 2, 22, sea, 0.86);
    });
  },
  10,
);

role('zucchina', 196, 132, 82, (c, a) => {
  const { hit, wind, rage, b, s } = a;
  const silk = rage ? ruby : plum;
  const thigh = hit ? 30 : wind ? 16 : 27 + 8 * b;
  for (const d of [-1, 1]) {
    const x = d * thigh,
      y = 44 + s * d * 5;
    inkLine(
      c,
      [
        [d * 14, 14],
        [x - 8, 28],
        [x, y],
      ],
      8.5,
      milk,
      false,
      2.4,
    );
    etch(c, `M${x - 12} 31l11 1l-6 7l9 -2`, 2.1, silk);
    oval(c, x + 5, y, 13.5, 6.5, silk, 2.55, -0.2 * d);
  }
  pose(c, 0, wind ? 9 : b * 2, hit ? 0.36 : wind ? -0.28 : 0.06 * s, () => {
    const pod = 'M-34 -7C-39 -24 -54 -40 -37 -65Q-15 -96 3 -77C31 -56 49 -6 33 12C13 40 -27 35 -34 -7Z';
    paint(c, pod, band(c, '#70bb31', '#176044', -64, 87), 3.8);
    mask(c, pod, () => {
      for (let i = 0; i < 5; i++)
        pose(c, i * 14 - 31, 0, 0, () => {
          etch(c, 'M4 23Q12 -17 -11 -53L-11 -79', 4.1, '#468931');
          etch(c, 'M8 24Q16 -18 -7 -53L-7 -79', 1.8, '#d6e347');
        });
      const r = rng(892);
      for (let i = 0; i < 50; i++) oval(c, r() * 83 - 44, r() * 91 - 70, 1.42, 1.93, '#e6ff73');
    });
    glint(c, -33, -50, 11, 3.3, -1.32);
    // A cocked courgette flower opens fully in act II.
    pose(c, -22, -63, -0.38 + s * 0.08, () => {
      for (let i = 0; i < 5; i++)
        pose(
          c,
          0,
          0,
          (i - 2) * (rage ? 0.67 : 0.4),
          () => {
            paint(c, 'M0 0Q-16 -23 -6 -37L0 -47L7 -38Q15 -23 0 0Z', band(c, i % 2 ? '#f89722' : '#ffcb26', '#f77516', -40, 35), 2.3);
            etch(c, 'M0 -7L0 -33', 2.3, milk);
          },
          rage ? 1.18 : 0.86,
        );
      brooch(c, 0, 0, 11, silk);
      leaf(c, 12, 0, 1.26, 1.68);
    });
    for (const d of [-1, 1]) {
      const x = d * (wind ? 44 : hit ? 65 : 59),
        y = wind ? 11 : hit ? -15 : -23 + d * (22 + 7 * b);
      sleeve(c, x, y, jade, -4, 23);
      if (rage) {
        for (let j = 0; j < 2; j++) {
          const col = j ? silk : gold;
          inkLine(
            c,
            [
              [x, y],
              [x + 10 * d, y + 14],
              [x - d * 1, y + 26],
              [x + d * (12 + j * 4 + b * 7), y + 37],
            ],
            4,
            col,
            true,
            1.4,
          );
        }
      }
      fist(c, x, y);
    }
    // A skirt of slices, each with a pale seeded centre.
    for (let i = -3; i <= 3; i++) {
      pose(c, 0, 8, i * 0.46 + s * 0.04, () => {
        paint(c, 'M-8 0L-11 20Q0 33 11 20L8 0Z', band(c, silk, '#632039', 1, 25), 2.3);
        oval(c, 0, 20, 10.4, 7.6, '#2b7e3c', 2.2);
        oval(c, 0, 19, 8, 5.2, '#ecf6a4');
        for (const px of [-4, 0, 4]) oval(c, px, 19, 0.9, 2.1, '#a78c35', 0, px * 0.23);
      });
    }
    paint(c, 'M-32 -4Q-4 5 35 -6L30 7Q0 16 -29 7Z', silk, 2.7);
    brooch(c, 5, 6, 9.8, ice);
    mug(c, -2, -30, a, 'diva', '#578925', 1.02);
  });
});
