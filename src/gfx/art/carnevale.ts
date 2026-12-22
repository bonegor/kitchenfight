/** A travelling carnival from Naples has taken over the lasagne counter. */
import { type Ctx, glint, inkLine, rng, shade } from '../painter';
import { band, bead, etch, leaf, mask, oval, paint, pose, star, tile } from './maiolica';
import { basket } from './bancarella';
import { bow, brooch, fist, gold, ice, jade, metal, milk, mug, plum, role, ruby, sleeve, step, tails, twirl } from './palco';

role('bocconcino', 212, 107, 71, (c, a) => {
  const { hit, wind, b, s, rage } = a;
  const silk = rage ? '#314c9b' : '#c12240';
  step(c, a, silk, 42, 33);
  pose(c, 0, wind ? 4 : b * 2, wind ? -0.045 : s * 0.04, () => {
    paint(c, 'M-44 -53Q-38 -79 -12 -62Q-4 -80 27 -67C45 -63 42 -36 32 -33L-33 -27Z', band(c, silk, '#5c1440', -71, 45), 3.3);
    tile(c, -37, -56, 73, 16, 5, metal(c, -56, 16), 3.2);
    // Commedia cap with a pearl tassel.
    pose(c, -25, -64, -0.21 + s * 0.16, () => {
      paint(c, 'M0 10Q-31 -5 -32 23Q-42 -12 -23 -16Q-2 -23 9 2Z', silk, 3.3);
      bead(c, -31, 24, 8, gold, 2.4);
      if (rage) {
        for (let i = 0; i < 3; i++) {
          bead(c, 3 + 14 * i, -17 - (i % 2) * 4, 9.2, milk, 2.3);
          star(c, 5 + 14 * i, -19 - (i % 2) * 4, 4);
        }
      }
    });
    const blob = 'M-44 -24C-13 -76 42 -52 47 -18C54 6 46 35 20 34Q7 42 -12 35C-37 40 -58 2 -44 -24Z';
    paint(c, blob, band(c, '#fffeeb', '#f0d7b4', -45, 80), 3.8);
    etch(c, 'M-38 -14Q-31 -33 -11 -37M-42 -4Q-43 0 -41 4', 4.1, '#e8d2b1');
    glint(c, -28, -29, 11, 4);
    if (rage) {
      paint(c, 'M-39 -34L-6 -26L8 -29L47 -38L37 -5Q27 11 5 -4Q-6 10 -30 -4Z', '#544073', 2.8);
      etch(c, 'M-29 -19L-34 -25M31 -20L39 -28', 2.4, gold);
    }
    mug(c, 4, -15, a, 'arch', '#7b9933', 1.05, 6);
    twirl(c, 4, 0, a);
    bow(c, 3, 29, silk, 0.95);
    // He pulls hanging pearls out of his own two elastic arms.
    for (const d of [-1, 1]) {
      const x = d * (wind ? 48 : hit ? 83 : 67 + 3 * b),
        y = wind ? 1 : hit ? -51 : -23 + d * 12 * s;
      inkLine(
        c,
        [
          [d * 34, 3],
          [d * 53, Math.min(14, y + 32)],
          [x, y],
        ],
        10,
        milk,
        true,
        2.7,
      );
      const tx = x + d * (a.hit ? -12 : b * 7),
        ty = y + (hit ? 82 : wind ? 42 : 50 + d * b * 7);
      const string = `M${x - 4} ${y}Q${x - 3} ${y + 28} ${tx - 2} ${ty}L${tx + 3} ${ty}Q${x + 2} ${y + 26} ${x + 6} ${y}Z`;
      paint(c, string, '#fff3cd', 1.9);
      etch(c, `M${x + 12} ${y}Q${x + 11} ${y + 21} ${tx + 4} ${ty - 5}`, 2.6, '#ffd564');
      tile(c, x - 16, y - 3, 32, 7, 3, metal(c, y - 3, 7), 2.65);
      fist(c, x, y, silk);
      bead(c, tx, ty, 11.6, '#fff7de', 2.7);
      if (rage) bead(c, tx + d * 4, ty - 19, 7.8, milk, 2.2);
    }
  });
});

role('ricotta_fresca', 201, 130, 59, (c, a) => {
  const { rage, hit, wind, s, b } = a;
  const cloth = rage ? jade : '#c52766';
  step(c, a, cloth, 44);
  tails(c, cloth, a);
  pose(c, 0, b * 2, wind ? -0.075 : hit ? 0.04 : s * 0.03, () => {
    for (const d of [-1, 1]) {
      const x = d * (wind ? 41 : hit ? 74 : 62);
      const y = wind ? 11 : hit ? -42 : -12 + 7 * b * d;
      sleeve(c, x, y, cloth);
      if (d < 0) {
        // A carnival wand with two curling ribbons.
        pose(c, x, y, -0.21 + s * 0.11, () => {
          tile(c, -3, -45, 6, 62, 3, gold, 2.25);
          etch(c, 'M-5 -43Q-28 -27 -14 -23Q-5 -21 -16 -12M2 -44Q19 -38 12 -23Q9 -19 20 -22', 4, '#a7eaff');
          star(c, 0, -42, 16, gold, 2.6, 6);
          bead(c, 0, -42, 7, ruby, 2);
        });
      } else {
        for (let j = 0; j < 3; j++) {
          const u = (a.f + j * 1.25) % 4;
          pose(c, x + 12 * Math.sin(2 * u), y - 15 - u * 11, 1.1 * u, () => tile(c, -3, -6, 6, 12, 1, [ruby, ice, gold][j], 1.45));
        }
      }
      fist(c, x, y, milk);
    }
    const block = 'M-44 13L-40 -37Q-38 -54 -26 -51Q-20 -66 -4 -60Q9 -71 18 -59Q42 -62 39 -45L46 5Z';
    paint(c, block, band(c, '#fffdf1', '#e3b697', -62, 74), 3.85);
    mask(c, block, () => {
      const r = rng(65);
      for (let i = 0; i < 84; i++) {
        const x = r() * 97 - 48,
          y = r() * 80 - 63;
        if (Math.abs(x) < 28 && y > -34) continue;
        oval(c, x, y, 1 + r() * 2, 1.8, i % 3 ? '#f6dfc7' : '#dfb795');
      }
    });
    // Ostrich plumes, warm gold filigree mask and earrings.
    pose(c, -8, -56, 0.11 * s, () => {
      for (let i = -2; i <= 2; i++) {
        pose(
          c,
          0,
          0,
          i * 0.51,
          () => {
            const fill = i % 2 ? plum : cloth;
            paint(c, 'M0 0C-5 -14 -22 -12 -12 -39Q0 -30 11 -24L7 -20L12 -21Q11 -6 0 0Z', band(c, fill, '#52244a', -34, 37), 2);
            etch(c, 'M0 -1Q3 -15 -8 -31M0 -10L6 -16M0 -16L-7 -20', 1.8, gold);
            if (rage) bead(c, -10, -35, 4.5, ice, 1.9);
          },
          rage ? 1.42 : 1,
        );
      }
      for (let j = -3; j <= 3; j++) bead(c, 10 * j, 0.6 * j * j, 5.2, gold, 1.8);
      brooch(c, 0, -3, 12, ice);
    });
    paint(
      c,
      'M-43 -43Q-12 -41 1 -34Q10 -42 48 -46L42 -22Q37 -9 24 -8L4 -16Q-19 2 -32 -12Z',
      band(c, cloth, shade(cloth, 0.27), -45, 45),
      2.8,
    );
    for (const d of [-1, 1]) {
      const x = d * 40 + 2;
      brooch(c, x, -7 + d * b * 3, 8, jade);
      bead(c, x - d * 4, -36, 4.2, gold, 1.5);
    }
    mug(c, 3, -24, a, 'diva', plum, 1.05);
    pose(c, 0, 14, 0, () => basket(c), 3.12, 2.54);
    bow(c, 2, 16, cloth, 1.21, milk);
  });
});

function flaming(c: Ctx, scale: number, f: number, hot: boolean) {
  pose(
    c,
    0,
    0,
    0.04 * f,
    () => {
      const flame = 'M-42 -27Q-74 -50 -83 -106Q-57 -78 -40 -85L-49 -119Q-22 -88 -3 -79L-2 -95Q22 -68 27 -31Z';
      paint(c, flame, band(c, hot ? '#40e8ed' : '#f55819', hot ? '#192d8f' : '#b32722', -105, 78), 3.2);
      paint(c, 'M-27 -34L-63 -83L-26 -63L-34 -88L5 -50L7 -63L17 -33Z', hot ? '#cafaff' : '#ffda25', 0);
      for (let i = 0; i < 4; i++) star(c, -18 * i + 3, -105 + i * 4 + 5 * f, 4 + i, hot ? ice : gold);
    },
    scale,
  );
}

role(
  'polpetta',
  222,
  169,
  65,
  (c, a) => {
    const { hit, wind, b, s, rage } = a;
    pose(c, 0, b * 3, wind ? -0.23 : hit ? 0.12 : s * 0.07, () => {
      flaming(c, hit ? 1.21 : wind ? 0.67 : 1 + 0.08 * b, s, rage);
      const ball = 'M-48 12Q-59 -7 -41 -30Q-32 -54 -1 -48Q28 -56 42 -29Q59 -11 49 17Q44 45 14 46Q-14 59 -38 33Q-50 30 -48 12Z';
      paint(c, ball, band(c, '#c35b2a', '#772317', -50, 98), 3.8);
      mask(c, ball, () => {
        pose(c, 0, 0, (a.f * Math.PI) / 2, () => {
          const r = rng(832);
          for (let i = 0; i < 100; i++) {
            const x = r() * 120 - 60,
              y = r() * 120 - 60;
            const tint = i % 5 === 0 ? '#ffc057' : i % 2 ? '#f48939' : '#792211';
            oval(c, x, y, r() * 4 + 1, 1 + r() * 3, tint, i % 3 ? 0 : 0.9, r() * 3);
          }
          for (const t of [-1.4, -0.3, 1.7]) pose(c, 0, 0, t, () => leaf(c, -11, -32, 0.94, 1.03));
        });
      });
      const scarf = rage ? '#1695b0' : ruby;
      paint(c, 'M-48 -22Q-33 -56 -6 -47Q25 -50 46 -25L43 -17Q1 -39 -48 -11Z', band(c, scarf, shade(scarf, 0.43), -51, 35), 2.9);
      star(c, 1, -39, 10, gold, 1.7, 5);
      if (rage) {
        paint(c, 'M-48 -30L-25 -26L-8 -31L9 -23L35 -28L50 -21L43 11Q28 22 5 7Q-8 22 -41 13Z', '#2f394f', 3.3);
        etch(c, 'M-34 7L-29 10M32 6L37 1', 3.1, ice);
      }
      mug(c, 5, -6, a, 'sport', '#cd581a', 1.19);
      for (const d of [-1, 1]) {
        const x = d * (hit ? 72 : 59),
          y = wind ? -18 : hit ? 26 : 9 + s * 9 * d;
        sleeve(c, x, y, scarf, 12, 42);
        pose(c, x, y, 0.5 * d, () => {
          bead(c, 0, 0, 17, scarf, 3.15);
          star(c, -1, -1, 9.5, '#fff1aa', 1.6, 5);
          bead(c, -11 * d, 9, 6.7, scarf, 2.1);
        });
      }
    });
  },
  -11,
);
