/** Four after-dinner encores. The small orders each have one featured soloist. */
import { type Ctx, glint, shade } from '../painter';
import { band, bead, etch, leaf, mask, oval, paint, pose, star, tile } from './maiolica';
import { bow, brooch, fist, gold, ice, jade, metal, milk, mug, role, ruby, sleeve, step, tails, twirl } from './palco';

role('nocciola', 224, 123, 80, (c, a) => {
  const { rage, hit, wind, b, s } = a;
  const silk = rage ? ruby : '#3256a3';
  // Airborne acrobat passes through her own hoop.
  const hoop = (front: boolean) => {
    pose(
      c,
      0,
      -4,
      s * 0.24,
      () => {
        const curve = front ? 'M73 -3C64 76 -68 65 -73 -3' : 'M-73 -3C-67 -84 68 -87 73 -3';
        etch(c, curve, 10.4);
        etch(c, curve, 5, gold);
        etch(c, curve, 1.4, milk);
      },
      hit ? 1.09 : 1,
      wind ? 0.83 : 1.05,
    );
  };
  hoop(false);
  step(c, a, silk, 36, 36);
  pose(c, wind ? -5 : 0, wind ? 3 : hit ? -10 : b * 4, hit ? 0.34 : wind ? -0.31 : 0.12 * s, () => {
    // Stretch of the trailing sash follows the tumbling motion.
    paint(
      c,
      'M-14 -36C-39 -87 -60 -31 -78 -63L-74 -39L-84 -32C-55 -13 -39 -57 -23 -25Z',
      band(c, silk, shade(silk, 0.45), -68, 43),
      3.1,
    );
    etch(c, 'M-77 -37Q-50 -26 -44 -47', 2.45, gold);
    if (rage) {
      for (const d of [-1, 1])
        pose(
          c,
          d * 26,
          -21,
          0.1 * d,
          () => {
            paint(c, 'M0 0Q15 -16 46 -35Q51 -23 38 -21Q51 -12 32 -10Q44 -4 23 0L7 9Z', milk, 2.65);
            etch(c, 'M10 0L37 -21M18 -3L30 -8', 2.5, '#d89946');
          },
          d,
          1,
        );
    }
    const nut = 'M-43 -8Q-45 -34 -19 -44L-2 -58Q18 -49 22 -41C57 -25 51 24 24 30C-2 42 -40 32 -43 -8Z';
    paint(c, nut, band(c, '#bd6934', '#783624', -55, 96), 3.65);
    mask(c, nut, () => {
      for (let i = -3; i <= 3; i++) {
        etch(c, `M0 -57Q${i * 17} -28 ${i * 12} 19`, 2.1, '#e8904e');
      }
    });
    glint(c, -31, -23, 8, 3.6, -1.02);
    paint(c, 'M-33 18Q0 24 35 15C24 41 -25 44 -33 18Z', '#f4bd6d', 2.7);
    for (let i = -2; i <= 2; i++) etch(c, `M${9 * i} 24l4 4`, 2.1, '#b76727');
    paint(c, 'M-36 -30Q0 -53 39 -33L36 -24Q-2 -38 -39 -19Z', silk, 2.7);
    star(c, 3, -37, 11, gold, 1.7, 5);
    mug(c, 4, -10, a, 'diva', '#2561aa', 1.01);
    for (const d of [-1, 1]) {
      const x = d * (wind ? 43 : hit ? 63 : 56),
        y = wind ? 12 : hit ? -33 : -6 + d * (18 * s);
      sleeve(c, x, y, silk, 3, 35);
      fist(c, x, y);
    }
  });
  hoop(true);
  for (const d of [-1, 1]) {
    const x = d * (hit ? 82 : 73),
      y = s * d * 17 - 4;
    brooch(c, x, y, 10.4, silk);
    if (rage) {
      star(c, x, y - 18, 8.3, gold, 1.7);
      star(c, x + 12 * d, y + 10, 6, '#ffee92', 1.35);
    }
  }
});

role(
  'limoncello',
  231,
  140,
  66,
  (c, a) => {
    const { rage, hit, wind, b, s } = a;
    const cloth = rage ? '#982135' : '#173e62';
    step(c, a, cloth, 43);
    pose(c, 0, wind ? 4 : b * 2, hit ? 0.14 : wind ? -0.16 : 0.04 * s, () => {
      // Frosted bottle with cork, gold earring and a lemon cockade.
      tile(c, -14, -116, 28, 47, 6, '#cb8343', 3.25);
      etch(c, 'M-8 -111L-9 -101M3 -105H6', 3, '#944514');
      tile(c, -21, -104, 42, 59, 6, band(c, '#fff3bb', '#e7aa32', -83, 41), 3.6);
      tile(c, -25, -107, 50, 11, 4, '#ffeea2', 2.8);
      const bottle = 'M-23 -62Q-19 -41 -35 -37Q-49 -30 -45 -8L-42 31Q-43 41 2 41Q44 41 43 27L46 -12Q48 -36 32 -38Q21 -43 23 -62Z';
      paint(c, bottle, band(c, '#ffe83b', '#e8881a', -54, 91), 3.8);
      etch(c, 'M-39 -17L-37 14M-32 -30L-30 -32M4 35L23 34', 4.5, '#fff7b2');
      glint(c, -37, -23, 6.8, 2.7, -0.85);
      paint(c, 'M-46 6Q-37 8 -21 35L-40 36ZM46 4Q38 5 28 36L41 34Z', cloth, 2.55);
      paint(c, 'M-44 20Q1 28 43 17L45 30Q-3 40 -44 30Z', ruby, 2.7);
      tile(c, -9, 20, 25, 16, 3, gold, 2.1);
      oval(c, 4, 28, 8.2, 5.3, '#ffef5c', 1.9, -0.31);
      leaf(c, 9, 25, 0.6, 0.55);
      mug(c, 3, -12, a, 'crook', jade, 1.05);
      etch(c, 'M-41 -32L-9 -10L33 -35', 5.3);
      oval(c, -11, -11, 15, 13, '#362c38', 3.1, 0.2);
      etch(c, 'M-18 -14Q-9 -19 -5 -14', 2.7, '#887a81');
      star(c, -10, -9, 6.7, gold);
      oval(c, -38, -1, 5.7, 8, '#eb9018', 3.4, 0.26);
      oval(c, -38, -1, 3.4, 5.4, '#653723', 1);
      pose(c, 1, -48, 0.075 * s, () => {
        if (rage) {
          for (let i = 0; i < 3; i++) leaf(c, 24, -23, 0.6 + i * 0.4, 2.8, i % 2 ? ruby : '#ef9725', 1.15);
        }
        paint(
          c,
          'M-53 -21L-30 -15Q-15 -57 6 -51Q20 -51 34 -15L53 -25Q50 -8 42 5Q-4 -1 -43 8Z',
          band(c, cloth, '#302039', -45, 54),
          3.7,
        );
        etch(c, 'M-47 -12L-27 -9Q1 -22 31 -10L46 -16M-40 4Q5 -5 41 1', 2.9, gold);
        oval(c, 3, -24, 11, 8, '#ffdc17', 2.2, -0.55);
        leaf(c, 9, -29, 0.89, 0.74);
        glint(c, -1, -27, 4, 1.56);
      });
      // Cutlass peeling a long ribbon of zest.
      const x = hit ? 61 : 57,
        y = wind ? -18 : 7 + b * 6;
      sleeve(c, x, y, cloth, 4, 39);
      pose(
        c,
        x,
        y,
        hit ? 1.02 : 0.05 + s * 0.13,
        () => {
          paint(c, 'M-6 -12L-5 -59L4 -83Q18 -68 6 -10Z', band(c, '#e5f4ff', '#81abc5', -72, 57), 3);
          etch(c, 'M3 -73L1 -24', 2, '#ffffff');
          etch(c, 'M-6 -52Q27 -44 -2 -39Q-25 -37 2 -26', 6.5);
          etch(c, 'M-6 -52Q27 -44 -2 -39Q-25 -37 2 -26', 3.6, gold);
          tile(c, -15, -15, 32, 8, 4, gold, 2.55);
          oval(c, 6, 2, 14, 16, metal(c, -12, 24), 2.5);
        },
        hit ? 0.75 : 1,
      );
      fist(c, x, y);
      const px = -57 + s * 3,
        py = 2 + b * 8;
      sleeve(c, px, py, cloth, 5, 37);
      pose(c, px, py, 0.22 * s, () => {
        const hook = 'M0 -4C-32 -16 -12 -48 3 -33Q-9 -34 -7 -22Q-3 -17 5 -11Z';
        paint(c, hook, '#bedeee', 2.95);
        tile(c, -12, -9, 24, 17, 7, metal(c, -9, 17), 2.5);
        star(c, 5, -33, rage ? 10 : 5);
      });
    });
  },
  17,
);

function crystal(c: Ctx, x: number, y: number, scale: number, spin: number) {
  pose(
    c,
    x,
    y,
    spin,
    () => {
      for (const w of [5.7, 2.9])
        for (let i = 0; i < 6; i++) {
          pose(c, 0, 0, (i * Math.PI) / 3, () => {
            etch(c, 'M0 0V-18M-5 -14L0 -9L5 -14', w, w > 3 ? '#284273' : '#bdf7ff');
          });
        }
      bead(c, 0, 0, 5.3, ice, 1.8);
    },
    scale,
  );
}

role(
  'albume',
  257,
  143,
  63,
  (c, a) => {
    const { hit, wind, b, s, rage } = a;
    const silk = rage ? '#683dc5' : '#2c75bd';
    tails(c, silk, a);
    pose(c, 0, wind ? 7 : hit ? -10 : b * 3, s * 0.07, () => {
      for (const d of [-1, 1]) {
        const x = d * (hit ? 78 : 57),
          y = wind ? 1 : hit ? -25 : -9 + 8 * d * s;
        sleeve(c, x, y, silk);
        if (d > 0) {
          pose(c, x, y, hit ? 0.53 : 0.11 * s, () => {
            tile(c, -3.2, -57, 7, 83, 3, ice, 2.6);
            crystal(c, 0, -57, rage ? 1.27 : 0.98, s * 0.32);
          });
        } else {
          for (let i = 0; i < (rage ? 3 : 1); i++) {
            crystal(c, x - 10 + i * 13, y - 27 - (i % 2) * 18 + 3 * b, 0.59, a.f * 0.6);
          }
        }
        fist(c, x, y);
      }
      const peak =
        'M-48 21Q-61 8 -43 -13C-54 -34 -19 -44 -18 -49C9 -63 5 -72 -1 -84Q25 -78 32 -47Q50 -35 41 -18Q58 -4 48 13Q56 28 36 35Q21 39 5 35C-18 50 -52 38 -48 21Z';
      paint(c, peak, band(c, '#ffffff', '#b3d4ed', -65, 103), 3.8);
      etch(
        c,
        'M-43 -13Q-40 -19 -35 -20M-33 -34Q-18 -38 -11 -47M-48 21Q-38 17 -31 17M33 8Q46 3 48 -3M11 -71Q22 -58 12 -52',
        4.1,
        '#a7c7e9',
      );
      etch(c, 'M-36 25Q-24 34 -2 29M21 25L29 20', 3.5, '#ffffff');
      // Translucent tiara on a peak of whipped egg white.
      pose(c, 0, -45, b * 0.045, () => {
        for (let i = -2; i <= 2; i++) {
          const h = (rage ? 46 : 36) - Math.abs(i) * 6;
          pose(c, i * 13, 0, i * 0.23, () => {
            paint(c, `M-8 0L-10 -17L0 ${-h}L10 -17L8 0Z`, band(c, '#d6f7ff', silk, -h, h), 2.65);
            etch(c, `M-4 -9L-4 -16L0 ${8 - h}`, 2.1, '#ffffff');
            if (rage) star(c, 1, -h, 6, '#fffdee', 1.15);
          });
        }
        for (let i = -3; i <= 3; i++) bead(c, 11 * i, -3 + 0.8 * i * i, 6.1, milk, 2.1);
        brooch(c, 1, -6, 12, silk);
      });
      mug(c, 4, -15, a, 'diva', '#2086bb', 1.18);
      for (const d of [-1, 1]) {
        const x = d * 40 + 2;
        bead(c, x, 0, 5.5, gold, 1.8);
        crystal(c, x + s * 2, 12 + b * 2 * d, 0.5, s * 0.25);
      }
      bow(c, 4, 29, silk, 1.18, '#bde7f5');
    });
  },
  19,
);

role(
  'spalma',
  234,
  138,
  72,
  (c, a) => {
    const { hit, wind, s, b, rage } = a;
    const cloth = rage ? '#a31a36' : '#512465';
    step(c, a, cloth, 44);
    tails(c, cloth, a);
    pose(c, 0, wind ? 5 : hit ? -4 : b * 2, wind ? -0.1 : hit ? 0.06 : 0.04 * s, () => {
      // The cap becomes a ducal coronet. The spread boils over in act II.
      tile(c, -46, -56, 92, 96, 20, band(c, '#833d23', '#481d20', -56, 99), 3.75);
      tile(c, -46, -35, 92, 60, 9, band(c, '#fff8d8', '#ebb97f', -28, 57), 3);
      etch(c, 'M-39 -32V11M-34 -43H-27', 3.25, '#fffdeb');
      const stamp = 'M-44 -52L-49 -85L-30 -72L-19 -95L0 -74L19 -96L30 -74L47 -86L42 -50Z';
      pose(c, 0, -2, 0.07 * s, () => {
        paint(c, stamp, metal(c, -91, 47), 3.5);
        for (const x of [-47, -19, 19, 47]) bead(c, x, Math.abs(x) === 47 ? -85 : -95, 6.3, gold, 2.2);
        tile(c, -47, -60, 94, 15, 6, band(c, ruby, '#961930', -60, 15), 3.05);
        for (let i = -4; i <= 4; i++) etch(c, `M${10 * i} -56v6`, 2.1, '#ff964b');
        brooch(c, 0, -63, 13, jade);
      });
      if (rage) {
        paint(
          c,
          'M-43 -45C-50 -54 -29 -64 -24 -54C-12 -51 6 -46 15 -47C32 -54 55 -55 46 -30L44 -8C35 1 36 -21 33 -27Q23 -24 22 -33Q0 -41 -23 -33Q-29 -22 -32 -27C-31 -5 -44 -12 -42 -26Z',
          band(c, '#8e4129', '#542226', -53, 38),
          2.6,
        );
        etch(c, 'M-38 -28L-38 -18M-29 -49Q-20 -44 -12 -44M34 -44L38 -42', 2.5, '#fbb78b');
      }
      mug(c, 2, -14, a, 'arch', '#9c4a16', 1.05, 6);
      twirl(c, 3, 0, a, '#612419');
      oval(c, -12, -16, 16, 17, '#ffdb4f25', 3, 0, '#d58611');
      for (let i = 0; i < 8; i++) bead(c, -29 - Math.sin((Math.PI * i) / 7) * 7, -15 + i * 5, 2.65, gold, 1.15);
      star(c, -23, -26, 7.3);
      // Ermine ruff.
      for (let i = -5; i <= 5; i++) bead(c, i * 8, 33 - i * i * 0.48, 7.8, milk, 1.75);
      brooch(c, 0, 34, 11, ruby);
      const x = hit ? 69 : 61,
        y = wind ? -24 : 9 + 8 * b;
      sleeve(c, x, y, cloth, 3, 38);
      pose(
        c,
        x,
        y,
        hit ? 0.71 : -0.1 + 0.16 * s,
        () => {
          tile(c, -5, -37, 10, 52, 4, gold, 2.7);
          tile(c, -11, -74, 22, 53, 9, band(c, '#ecf8ff', '#a8bdd9', -71, 51), 2.8);
          paint(
            c,
            'M-10 -69C-8 -86 13 -81 15 -72L14 -46Q10 -38 6 -48L5 -55Q1 -59 -2 -51Q-10 -41 -11 -52Z',
            band(c, '#8b4526', '#5c2618', -74, 26),
            2.8,
          );
          glint(c, -4, -70, 5, 2);
          tile(c, -8, -24, 16, 8, 4, '#a55120', 2.1);
        },
        hit ? 0.8 : 1,
      );
      fist(c, x, y);
      sleeve(c, -53, 9 + s * 6, cloth, 3, 38);
      fist(c, -53, 9 + s * 6);
    });
  },
  25,
);
