/** Milan. Three peas in a band, a conjuror with a very broad hat and
 * the spice merchant who tried to sell yellow powder for gold. */
import { type Ctx, INK, face, glint, inkLine, rng, shade } from '../painter';
import { band, bead, etch, leaf, mask, oval, paint, pose, star, tile } from './maiolica';
import { bow, brooch, fist, gold, ice, jade, metal, milk, mug, plum, role, ruby, sleeve, step, tails, twirl } from './palco';

function cap(c: Ctx, x: number, y: number, tilt: number, col: string) {
  pose(c, x, y, tilt, () => {
    paint(c, 'M-17 1L-21 -15Q0 -21 19 -15L16 1Z', band(c, col, shade(col, 0.3), -16, 16), 2.45);
    etch(c, 'M-16 -10Q0 -14 15 -10', 2, gold);
    oval(c, 3, 0, 20, 3.5, '#46405a', 2.25, 0.02);
    bead(c, 2, -8, 4.8, gold, 1.6);
  });
}

role('piselli', 244, 132, 66, (c, a) => {
  const { hit, wind, b, s, rage } = a;
  const uniform = rage ? ruby : '#275b91';
  step(c, a, uniform, 41, 52);
  pose(c, 0, b * 2 + (wind ? 6 : 0), s * 0.055, () => {
    const back = 'M-85 -19Q-68 -30 -42 -26Q9 -55 67 -29Q94 -17 87 -5Q66 32 9 31Q-52 35 -85 -19Z';
    paint(c, back, '#1c6b3e', 3.2);
    // Bass drum to the left, right pea blows the trumpet.
    for (const d of [-1, 1]) {
      const px = d * 48,
        py = (hit ? -26 : -11) + b * 6 * d;
      pose(c, px, py, d * 0.14 - s * 0.12, () => {
        bead(c, 0, 0, 25.5, '#a5db2d', 2.8);
        cap(c, 0, -21, -0.16 * d, uniform);
        face(c, d * 3, -0.5, {
          mood: hit || b * d > 0 ? 'happy' : 'angry',
          iris: '#488714',
          eyeR: 6.35,
          spacing: 13.2,
          mouthY: 9.4,
          mouthW: 15,
          look: [0.4, 0.19],
        });
      });
      if (rage)
        pose(c, px, py - 39, 0.21 * d, () => {
          leaf(c, 0, 0, 0.32 * d, 1.7, '#ec5539');
          leaf(c, 0, -3, 0.04, 1.9, '#ffc227');
        });
    }
    const green = 'M-88 -10Q-32 19 9 7Q56 11 89 -13Q62 44 -1 39Q-57 43 -88 -10Z';
    paint(c, green, band(c, '#7bcf36', '#0b7546', 0, 39), 3.7);
    etch(c, 'M-77 -1Q2 36 78 0', 3.4, '#dfef4e');
    etch(c, 'M-40 24Q0 41 36 26', 2.4, '#4fab47');
    inkLine(
      c,
      [
        [-78, -4],
        [-94, -12],
        [-91, -25],
        [-83, -22],
        [-86, -18],
      ],
      3.7,
      '#71bf36',
      true,
      1.8,
    );
    pose(c, -55, 17, 0.03 * s, () => {
      tile(c, -22, -9, 44, 27, 3, band(c, uniform, '#3c203e', -9, 27), 2.5);
      oval(c, 0, -9, 22, 6, milk, 2.45);
      etch(c, 'M-21 -6L-14 14L-5 -3L3 15L12 -3L20 12M-20 15H20', 1.9, gold);
      inkLine(
        c,
        [
          [-32, -13],
          [-12, -17 - b * 6],
        ],
        3.5,
        gold,
        false,
        1.75,
      );
      bead(c, -12, -17 - b * 6, 5, ruby, 1.8);
      fist(c, -32, -13);
    });
    pose(c, 51, a.hit ? -20 : -1 + 5 * b, -0.18 + s * 0.14, () => {
      paint(c, 'M0 -3C24 -1 32 -9 43 -18L45 18Q25 4 0 3Z', metal(c, -12, 28), 2.5);
      oval(c, 44, 0, 6.8, 19, '#ca5d18', 2.4);
      oval(c, 45, 0, 3.3, 12, '#7a3120');
      etch(c, 'M23 -5Q34 -9 39 -12', 2, milk);
      if (hit) etch(c, 'M55 0H63M53 -9L59 -12M53 8L59 11', 2.6);
      fist(c, 18, 5);
    });
    // The band leader conducts in the centre.
    pose(c, 0, hit ? -38 : -23 + 2 * b, -0.05 * s, () => {
      bead(c, 0, 0, 34, '#8bca23', 3.4);
      pose(
        c,
        0,
        -27,
        0.07 * s,
        () => {
          cap(c, 0, 0, 0, uniform);
          if (rage) {
            leaf(c, 1, -19, -0.26, 1.3, '#fc9639');
            leaf(c, 2, -19, 0.32, 1.22, '#f83b2c');
          }
          brooch(c, 2, -10, 7, ice);
        },
        1.44,
      );
      mug(c, 1, -4, a, 'sport', '#307d45', 0.89);
      bow(c, 1, 33, uniform, 0.91);
    });
  });
});

role(
  'funghi',
  237,
  139,
  61,
  (c, a) => {
    const { hit, wind, s, b, rage } = a;
    const silk = rage ? ruby : plum;
    tails(c, silk, a);
    step(c, a, '#873e24', 43);
    pose(c, 0, wind ? 9 : b * 2, hit ? 0.095 : s * 0.043, () => {
      const x = hit ? 83 : 67,
        y = wind ? -8 : hit ? -9 : 14 + b * 6;
      sleeve(c, x, y, silk);
      pose(c, x, y, hit ? 0.48 : wind ? -0.23 : s * 0.11, () => {
        tile(c, -4, -59, 8, 81, 3, '#45435c', 2.45);
        tile(c, -5, -63, 10, 14, 3, milk, 2.35);
        star(c, 0, -65, hit ? 16 : 9, gold, 1.45);
        if (rage) {
          star(c, 13, -56, 8, ice, 1.4);
          star(c, -15, -73, 7, milk, 1.2);
        }
      });
      fist(c, x, y);
      const stem = 'M-27 -45Q-22 -16 -37 1Q-53 40 4 39C62 38 38 4 35 -5Q28 -22 29 -41Z';
      paint(c, stem, band(c, '#fff0d4', '#d2a374', -45, 86), 3.45);
      etch(c, 'M-33 10Q-36 18 -29 25M32 14L32 19M-28 12L-27 21', 1.8, '#b67f51');
      const hx = -53,
        hy = s * 6 + 5;
      sleeve(c, hx, hy, silk);
      // A fan of playing cards with mushrooms as the suit.
      pose(c, hx, hy, -0.47 + 0.13 * s, () => {
        for (let i = -1; i <= 1; i++)
          pose(c, 0, 0, i * (wind ? 0.13 : 0.4), () => {
            tile(c, -10, -33, 22, 31, 2, milk, 2.05);
            paint(c, 'M-5 -19Q1 -32 7 -19H3V-15H-1V-19Z', i === 0 ? INK : ruby, 1.1);
            star(c, -6, -29, 2.3, ruby);
          });
      });
      fist(c, hx, hy);
      pose(c, -2, -37 + (hit ? -5 : 0), s * 0.07, () => {
        const cap = 'M-68 1C-69 -20 -41 -60 -1 -55C41 -59 66 -32 70 -4Q68 13 0 7Q-57 16 -68 1Z';
        paint(c, cap, band(c, '#b8612b', '#752c1d', -56, 63), 3.85);
        mask(c, cap, () => {
          const r = rng(65);
          for (let i = 0; i < 115; i++) {
            const x = r() * 143 - 70,
              y = r() * 62 - 54;
            oval(c, x, y, 1 + r() * 2, 0.5 + r() * 1.7, i % 3 ? '#c97c47' : '#873b25', 0, -0.4);
          }
        });
        glint(c, -32, -40, 15, 5.2, -0.57);
        glint(c, -10, -46, 4, 2.6);
        oval(c, 1, 2, 67, 13.5, '#ffcea0', 2.8);
        for (let i = -9; i <= 9; i++) {
          const x = i * 6.8;
          etch(c, `M${x} 3L${x * 0.64} 10`, 2, '#c17f57');
        }
        paint(c, 'M-64 -14Q1 -36 66 -18L69 -5Q4 -20 -66 -1Z', silk, 2.65);
        for (let j = -3; j <= 3; j++) star(c, j * 17, -19 + j * j * 0.78, 4.8, gold);
        brooch(c, -33, -16, 10, '#44d9c7');
        if (rage) {
          for (const side of [-1, 1])
            pose(c, side * 47, -38, side * 0.53, () => {
              tile(c, -7, -15, 14, 21, 5, milk, 2.25);
              oval(c, 0, -15, 17, 11, '#b03619', 2.65);
              glint(c, -7, -18, 5, 2.6);
            });
        }
      });
      mug(c, 4, -10, a, 'sleepy', '#8e3617', 1, 5);
      twirl(c, 4, 4, a, '#57221a', 0.9);
      bow(c, 1, 30, silk, 1.03, gold);
    });
  },
  17,
);

role(
  'curcuma',
  228,
  149,
  70,
  (c, a) => {
    const { hit, wind, b, s, rage } = a;
    const silk = rage ? '#9a1741' : '#1a616f';
    step(c, a, silk, 43);
    pose(c, 0, wind ? 7 : b * 2, hit ? 0.105 : wind ? -0.085 : s * 0.038, () => {
      // Mound of turmeric with separate drifting grains.
      const powder = 'M-42 -45Q-38 -53 -21 -65Q-2 -95 13 -78L39 -49Z';
      paint(c, powder, band(c, gold, '#f2710b', -78, 35), 3.4);
      const r = rng(241);
      for (let i = 0; i < 42; i++) {
        const t = (r() + a.f * 0.25) % 1,
          x = (r() - 0.53) * 72;
        const y = -71 + Math.abs(x) * 0.53 - t * 40;
        oval(c, x, y, (1 - t) * 3.1, (1 - t) * 2.5, i % 2 ? '#f8940e' : '#ffd952');
      }
      etch(c, 'M-26 -58Q-13 -65 -6 -76L3 -78M-11 -64L-7 -67', 3.5, '#fff399');
      if (rage) {
        for (let i = -1; i <= 1; i++) {
          pose(c, i * 28, -85 + Math.abs(i) * 11 + 6 * s * i, 0.4 * i, () => {
            oval(c, 0, 0, 10, 14, metal(c, -14, 28), 2.45);
            star(c, 0, 0, 8, milk, 1.3);
          });
        }
      }
      paint(c, 'M-42 -42Q-36 -30 -48 -8C-59 35 -27 43 2 38Q55 46 48 -5Q36 -28 42 -43Z', band(c, '#f49a15', '#a34311', -35, 75), 3.65);
      paint(c, 'M-45 -46Q0 -53 45 -46Q52 -38 42 -35Q1 -29 -44 -37Q-51 -41 -45 -46Z', band(c, silk, '#351635', -51, 20), 3.15);
      for (let i = -3; i <= 3; i++) bead(c, i * 11, -41, 4.1, gold, 1.55);
      brooch(c, 2, -40, 10, ruby);
      paint(c, 'M-45 -31Q-3 -18 44 -32L44 -8L16 2L5 -2L-10 2L-45 -6Z', silk, 2.4);
      mug(c, 3, -13, a, 'crook', '#6b2613', 1.1, 3);
      for (let i = -6; i <= 6; i++) bead(c, i * 6.6, 28 - i * i * 0.41, 4.2, gold, 1.8);
      brooch(c, 1, 29, 11.6, jade);
      const x = hit ? 79 : 60,
        y = wind ? -24 : -4 + s * 8;
      sleeve(c, x, y, silk, 5, 40);
      // Spice scoop, with golden dust flying off the lip.
      pose(c, x, y, hit ? 0.51 : -0.15 + s * 0.16, () => {
        tile(c, -4, -40, 8, 61, 4, '#a35b22', 2.6);
        oval(c, 0, -43, 16, 22, metal(c, -61, 42), 3.15);
        oval(c, 0, -44, 11, 16, '#a4470c', 1.85);
        paint(c, 'M-11 -41Q-4 -46 0 -58Q10 -47 11 -39Q2 -19 -11 -41Z', band(c, gold, '#ed6416', -56, 23), 1.6);
        star(c, -9, -52, 7.6, '#fff9ae');
      });
      fist(c, x, y);
      const fx = -62 + s * 7,
        fy = wind ? -28 : hit ? 14 : -4 + b * 9;
      sleeve(c, fx, fy, silk, 5, 40);
      bead(c, fx, fy - 13, 17.5, gold, 3.1);
      star(c, fx, fy - 13, 11, '#fff28e', 1.6, 5);
      fist(c, fx, fy);
    });
  },
  18,
);
