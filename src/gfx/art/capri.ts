/** Capri. An onion on stage, a baseball pitcher and a balsamic marchioness. */
import { type Ctx, INK, glint, inkLine, shade } from '../painter';
import { band, bead, etch, leaf, mask, oval, paint, pose, star, tile } from './maiolica';
import { bow, brooch, fist, gold, ice, jade, metal, milk, mug, plum, role, ruby, sleeve, step, tails } from './palco';

function teardrop(c: Ctx, x: number, y: number, r: number, a: number) {
  pose(
    c,
    x,
    y,
    a,
    () => {
      paint(c, 'M0 -11Q11 3 0 6Q-11 3 0 -11Z', band(c, '#e1fdff', '#589acf', -10, 16), 1.65);
      glint(c, -2, -0.5, 2.4, 1, -1.32);
    },
    r,
  );
}

role(
  'cipolla',
  214,
  106,
  56,
  (c, a) => {
    const { rage, wind, hit, b, s } = a;
    const silk = rage ? '#186dbc' : '#ba235d';
    step(c, a, plum);
    tails(c, silk, a);
    pose(c, 0, wind ? 5 : hit ? -7 : b * 2, wind ? -0.08 : hit ? 0.04 : s * 0.035, () => {
      // Layered onion gown with a pearl petticoat.
      paint(c, 'M-19 -3Q-34 2 -47 31C-22 52 33 47 48 30Q38 3 20 -4Z', band(c, silk, shade(silk, 0.33), 0, 41), 3.4);
      for (let i = -5; i <= 5; i++) bead(c, i * 8.6, 40 - i * i * 0.4, 4.65, milk, 1.7);
      for (const d of [-1, 1]) {
        const x = d * (wind ? 44 : hit ? 63 : 55 + s * d * 4);
        const y = wind ? 6 : hit ? -37 : -12 + d * b * 9;
        sleeve(c, x, y, silk);
        if (d > 0) {
          // Old-fashioned stage microphone, with articulated lead.
          inkLine(
            c,
            [
              [31, 30],
              [54, 29],
              [x + 5, y + 20],
              [x, y + 8],
            ],
            2.8,
            plum,
            true,
            1.4,
          );
          pose(c, x, y, wind ? -0.7 : hit ? 0.43 : 0.15, () => {
            tile(c, -4, -26, 8, 39, 3.7, metal(c, -16, 28), 2.6);
            tile(c, -11.2, -42, 22.4, 25, 8, band(c, '#9ccfe4', '#38608a', -40, 23), 2.8);
            for (let i = 0; i < 4; i++) {
              etch(c, `M-8 ${i * 4 - 36}h5m5 0h5`, 2.3);
            }
            glint(c, -5, -39, 3, 1.6);
            if (wind || hit) star(c, 8, -40, hit ? 12 : 7, '#fff6a6', 1.1);
          });
        } else {
          pose(c, x + 1, y + 1, s * 0.24, () => {
            paint(c, 'M0 -6L-13 22L2 17L11 21Z', milk, 2.4);
            etch(c, 'M-10 18L1 14L7 16', 2, ice);
          });
        }
        fist(c, x, y);
      }
      const skin = 'M-45 -16C-44 -46 -13 -47 -3 -72Q11 -55 24 -49C66 -22 43 23 0 24C-28 25 -45 11 -45 -16Z';
      paint(c, skin, band(c, '#e758a0', '#941454', -60, 86), 3.8);
      mask(c, skin, () => {
        for (const d of [-1, 1])
          pose(
            c,
            0,
            0,
            0,
            () => {
              etch(c, 'M-3 -69C8 -54 65 -9 12 23 M0 -54Q33 -1 8 25', 2.8, '#ffa2c8');
              etch(c, 'M-1 -63C14 -44 45 -6 15 21', 2.3, '#97174c');
            },
            d,
            1,
          );
      });
      glint(c, -32, -29, 9.5, 4.3, -0.93);
      paint(c, 'M-5 -59L-17 -77L-4 -74L-1 -84L9 -79L6 -62Z', '#78b838', 3.4);
      pose(c, 0, -53, 0.07 * b, () => {
        if (rage) {
          paint(c, 'M-27 4L-37 -24L-16 -12L-7 -32L5 -12L30 -26L24 0Z', metal(c, -26, 29), 3.1);
          for (const x of [-36, -7, 30]) bead(c, x, x === -7 ? -32 : -25, 5, ice, 2.2);
        } else {
          leaf(c, -9, -1, -1.04 + s * 0.05, 2.2);
          leaf(c, 2, -2, 0.8 + s * 0.12, 1.83);
        }
        for (let i = -3; i <= 3; i++) bead(c, i * 8.8, -6 + i * i, 5, milk, 1.75);
        brooch(c, 0, -5, 10.1, ice);
      });
      mug(c, 3, -18, a, 'diva', '#4b84b3', 1.1);
      for (const d of [-1, 1]) {
        const e = d * 26 + 3;
        teardrop(c, e, 2 + b * d * 2, hit ? 1.3 : 0.94, -0.3 * d);
        if (rage || hit) {
          teardrop(c, d * (49 + 3 * b), -3 + s * 8, 1.17, -d * 0.6);
          teardrop(c, d * 61, 8 - s * 7, 0.82, -d * 0.72);
        }
      }
      bow(c, 3, 25, silk, 1, '#5ec2ff');
    });
  },
  12,
);

role(
  'avocado',
  212,
  114,
  55,
  (c, a) => {
    const { rage, wind, hit, s, b } = a;
    const cloth = rage ? '#124982' : ruby;
    step(c, a, cloth, 40, 48);
    pose(c, wind ? -7 : hit ? 7 : s * 2, b * 2, wind ? -0.22 : hit ? 0.16 : 0.04 * s, () => {
      const bx = wind ? 43 : hit ? 77 : 61,
        by = wind ? -55 : hit ? -21 : -4 + b * 8;
      sleeve(c, bx, by, cloth);
      const skin = 'M-44 -10Q-43 -27 -29 -48C-23 -86 23 -83 28 -49C34 -27 52 -26 46 3C41 54 -54 49 -44 -10Z';
      paint(c, skin, band(c, '#427133', '#11383c', -53, 89), 3.7);
      paint(
        c,
        'M-35 -7C-32 -30 -21 -33 -20 -51C-17 -77 21 -73 23 -48C24 -36 32 -32 38 -12C55 40 -40 53 -35 -7Z',
        band(c, '#dbeb65', '#90b522', -49, 83),
        2.2,
      );
      etch(c, 'M-29 -6Q-27 -17 -21 -26M26 -22L29 -16', 4.2, '#fff69d');
      oval(c, 4, 11, 20, 19, '#93a331', 2);
      bead(c, 4, 10, 17.4, '#a95826', 2.4);
      etch(c, 'M-6 18Q3 26 15 15', 2, '#e5944b');
      for (let i = 0; i < 5; i++) etch(c, `M${-6 + i * 5} ${17 - (i - 2) ** 2}l1 5`, 1.6, milk);
      // Protective cap. In act II the peak turns into a catcher's visor.
      pose(c, -1, -55, -0.08 + s * 0.09, () => {
        paint(c, 'M-34 2C-32 -39 24 -38 32 -5L23 2Q-8 -3 -34 9Z', band(c, cloth, shade(cloth, 0.32), -27, 35), 3.55);
        etch(c, 'M-24 0Q-20 -21 0 -27Q13 -21 15 -2', 2, milk);
        bead(c, -2, -27, 5, gold, 2);
        paint(c, 'M-12 0C0 -10 46 -11 48 -2Q50 7 28 8Z', band(c, cloth, '#342235', -10, 18), 3.2);
        star(c, 1, -14, 11, gold, 1.8, 5);
        glint(c, 31, -3, 10, 1.7, -0.1);
      });
      mug(c, 4, -29, a, 'sport', '#24783e', 0.97);
      if (rage) {
        etch(c, 'M-28 -29V-14Q-2 2 34 -14V-29M-32 -22Q2 -9 37 -22', 6.6);
        etch(c, 'M-28 -29V-14Q-2 2 34 -14V-29M-32 -22Q2 -9 37 -22', 3.2, '#a7cff2');
        bead(c, -30, -29, 5, gold, 2.2);
        bead(c, 35, -29, 5, gold, 2.2);
      }
      const gx = wind ? -35 : -53,
        gy = wind ? -11 : 9 + s * 6;
      sleeve(c, gx, gy, cloth);
      pose(c, gx, gy, -0.45 + b * 0.08, () => {
        paint(
          c,
          'M-14 3Q-19 -7 -16 -18Q-12 -26 -7 -20Q-5 -27 2 -22Q11 -27 12 -18L14 -6Q20 -17 23 -10Q27 0 12 15Q-7 24 -14 3Z',
          band(c, '#d97d32', '#834323', -19, 38),
          3.4,
        );
        etch(c, 'M-8 -20V-9M2 -21V-10M11 -18V-6Q5 -5 3 4', 2.4);
        etch(c, 'M-15 -4Q0 4 14 -5M-10 7Q-5 15 9 10', 2.5, '#ffc86b');
        etch(c, 'M-12 -6V-1M-6 -4V2M0 -3V3M6 -4V2', 1.8);
      });
      if (!hit) {
        bead(c, bx, by - 17, 15, '#b36230', 2.8);
        etch(c, `M${bx + 9} ${by - 26}q9 9 -3 19`, 1.6, '#edb06f');
      } else {
        etch(c, 'M75 -26L83 -45M78 -23L94 -30M79 -19L97 -18', 3.1);
      }
      fist(c, bx, by, milk, 0.18);
    });
  },
  5,
);

role(
  'glassa',
  237,
  135,
  55,
  (c, a) => {
    const { rage, wind, hit, b, s } = a;
    const silk = rage ? '#bd1b4e' : jade;
    step(c, a, plum, 43);
    tails(c, silk, a);
    pose(c, 0, wind ? 4 : b * 2, wind ? -0.086 : hit ? 0.095 : s * 0.035, () => {
      // Loop of syrup with a gold handle.
      const hx = hit ? 69 : 55 + s * 5,
        hy = hit ? -10 : wind ? -48 : -6 + b * 6;
      sleeve(c, hx, hy, silk);
      pose(c, hx, hy, hit ? 0.45 : -0.15, () => {
        const curve = 'M0 -12C-18 -62 36 -72 23 -25C19 -10 14 -5 25 7';
        etch(c, curve, 10);
        etch(c, curve, 5, '#713744');
        etch(c, 'M-2 -28Q-4 -46 14 -51', 1.65, '#ffbe9d');
        bead(c, 25, 8, 6, '#773345', 2.4);
        tile(c, -5, -21, 10, 36, 4, metal(c, -20, 33), 2.65);
        brooch(c, 0, -21, 7, silk);
      });
      fist(c, hx, hy);
      paint(
        c,
        'M-46 -28Q-45 -44 -22 -55V-77H19V-55Q46 -47 46 -20L43 24C43 44 -42 44 -43 23Z',
        band(c, '#7b374c', '#321a32', -60, 99),
        3.8,
      );
      etch(c, 'M-38 -21Q-38 -36 -25 -44M-36 12L-34 23', 4.7, '#c47c7b');
      glint(c, -33, -36, 8, 2.2, -0.97);
      // Filigree label.
      paint(c, 'M-31 -28L-17 -33L0 -47L18 -33L35 -28L38 8L24 15L5 29L-16 18L-29 12Z', '#ffe4aa', 5, '#eca322');
      etch(c, 'M-31 -28L-17 -33L0 -47L18 -33L35 -28L38 8L24 15L5 29L-16 18L-29 12Z', 2.2);
      mug(c, 3, -13, a, 'diva', plum, 0.98);
      oval(c, 18, 8, 2.2, 2.2, INK);
      // A silk cap around the pouring nozzle.
      pose(c, 0, -67, 0.065 * b, () => {
        tile(c, -26, -14, 52, 23, 8, metal(c, -14, 23), 3.5);
        for (let i = -3; i <= 3; i++) etch(c, `M${6 * i} -11V5`, 1.8, '#b45319');
        paint(c, 'M-14 -13L-8 -39H6L10 -13Z', '#ffca48', 3.3);
        if (rage) {
          const jet = 'M-1 -39C-8 -52 -20 -45 -16 -37C-9 -37 -6 -37 0 -43C10 -57 28 -50 24 -34';
          etch(c, jet, 10);
          etch(c, jet, 6, '#75223e');
          bead(c, 24, -33 + 2 * s, 6.6, '#863056', 2.3);
        }
        oval(c, 0, 7, 42, 9.5, band(c, silk, shade(silk, 0.29), 1, 15), 3.2);
        for (let i = 0; i < 3; i++) leaf(c, -22, 4, -1.32 + i * 0.34 + s * 0.06, 2.3, rage ? '#f65b63' : '#3fcabb', 1);
        brooch(c, -17, 7, 11, plum);
      });
      const ly = wind ? -6 : hit ? 13 : 7 + 4 * b;
      sleeve(c, -49, ly, silk);
      // Folding fan with a repeating lace edge.
      pose(c, -49, ly, wind ? -0.1 : -0.88 + s * 0.14, () => {
        for (let i = -2; i <= 2; i++)
          pose(c, 0, 0, i * (wind ? 0.165 : 0.36), () => {
            paint(c, 'M0 0L-8 -33Q0 -46 8 -33Z', i % 2 ? silk : milk, 1.6);
            etch(c, 'M0 0V-24', 1.55, gold);
            bead(c, 0, -32, 2.3, i % 2 ? milk : ruby, 1);
          });
      });
      fist(c, -49, ly);
      bow(c, 4, 27, silk, 0.88);
      if (rage) {
        paint(c, 'M-38 -41Q-32 -36 -22 -38L-22 -15Q-27 -9 -30 -18L-30 -29Q-42 -24 -38 -41Z', '#732041', 2.6);
        glint(c, -27, -21, 4, 1.7, 1.45);
      }
    });
  },
  19,
);
