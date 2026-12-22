/** Nine small gatecrashers. The hoppers have a landing squash and
 * airborne stretch. The sprinter and the jar anticipate their own attacks. */
import { type Ctx, arm, face, glint, legs, rng } from '../painter';
import { defineSprite } from '../sprites';
import { band, bead, etch, leaf, mask, oval, paint, pose, star, tile } from './maiolica';

type Pose = (c: Ctx, frame: number, swing: number, bounce: number, attack: boolean) => void;

function visitor(id: string, w: number, y: number, base: number, draw: Pose, gesture = false) {
  // Centre the collision circle on the lower half of the body.
  const lift = id === 'spalma' ? 0 : id === 'menta' ? 3 : 6;
  for (const attack of gesture ? [false, true] : [false]) {
    defineSprite({
      // Leave four clear pixels for the ends of the whisk, leaves and flailing feet.
      id: 'enemy.' + id + (attack ? '.attack' : ''),
      w: w + 8,
      h: y + base + 8,
      ay: y - lift + 4,
      frames: 4,
      flash: true,
      draw(c, f) {
        draw(c, f, [0, 1, 0, -1][f], [-1, 0, 1, 0][f], attack);
      },
    });
  }
}

const cream = '#fff6d5',
  red = '#d93528',
  blue = '#225291';
function mitten(c: Ctx, side: number, x: number, y: number, hand = cream) {
  arm(c, side * 8, 0, side * x, y, { thick: 2, hand, handR: 3.1 });
}

visitor('avocado', 48, 44, 11, (c, f, s, b) => {
  const leap = f === 3;
  legs(c, 0, -4, f, { spread: leap ? 18 : 10, shoe: red, len: leap ? 3 : 7 });
  pose(
    c,
    0,
    -11 + 2 * s,
    -0.09 + 0.08 * b,
    () => {
      for (const d of [-1, 1]) mitten(c, d, 16, leap ? -10 + 3 * d : b * d * 4);
      paint(
        c,
        'M-13 1C-13 -6 -8 -9 -8 -13C-7 -25 6 -23 8 -14C9 -8 14 -6 14 2C14 17 -13 17 -13 1Z',
        band(c, '#478337', '#235842', -20, 33),
        2,
      );
      paint(
        c,
        'M-9 1Q-9 -4 -5 -11C-3 -23 6 -20 7 -12Q11 -3 11 1C10 13 -10 12 -9 1Z',
        band(c, '#eafd72', '#95bd38', -18, 30),
        1.1,
        '#1b5832',
      );
      bead(c, 0.5, 5, 6, '#bd592c', 1.35);
      etch(c, 'M3 9L5 7', 1.2, '#ffa647');
      face(c, 1, -7, {
        mood: leap ? 'surprised' : 'evil',
        look: [0.37, 0.1],
        iris: '#6f2d13',
        eyeR: 3.75,
        spacing: 7.6,
        mouthW: 6.8,
        mouthY: 4.7,
      });
      pose(c, -1, -17.5, b * 0.2, () => {
        paint(c, 'M-7 1Q-7 -6 0 -7Q7 -7 8 0L3 1Z', band(c, '#ff4637', '#942135', -6, 8), 1.7);
        oval(c, 6, 0.2, 7.2, 1.8, red, 1.2);
        star(c, 1, -3, 2.5);
      });
    },
    1 + 0.14 * s,
    1 - 0.1 * s,
  );
});

visitor(
  'zucchina',
  60,
  33,
  12,
  (c, f, s, b, attack) => {
    const dash = attack && f >= 2;
    const wind = attack && !dash;
    const x = wind ? -2 * f : 0;
    if (dash) etch(c, 'M-27 -12H-16M-24 -7H-8M-26 -3H-12', 1.7, '#ec7d16');
    legs(c, x, -5, f, { shoe: red, len: dash ? 6 : 8, spread: wind ? 15 : 10, stride: dash ? 14 : 6 });
    pose(
      c,
      x,
      -9 + (wind ? 3 : b),
      dash ? 0.23 : wind ? -0.6 : -0.29 - 0.08 * s,
      () => {
        // The stalk acts as a little rocket tail.
        paint(c, 'M-11 -7L-17 -5L-22 -8L-23 0L-18 -1L-14 3Z', '#a5be3a', 1.65);
        const pod = 'M-15 -6C-7 -10 -4 -12 7 -10C19 -8 19 6 8 9Q-3 12 -15 2Q-18 -2 -15 -6Z';
        paint(c, pod, band(c, '#3c963c', '#125442', -10, 20), 2.1);
        etch(c, 'M-14 -4Q-7 -8 -1 -7M-14 0Q-7 4 0 5', 1.35, '#badd41');
        for (const [px, py] of [
          [-9, -1],
          [-7, -4],
          [-4, 1],
          [-11, -2],
        ])
          oval(c, px, py, 0.6, 0.48, '#ffeb97');
        paint(c, 'M-4 -5Q0 -11 8 -10Q16 -9 17 -3Q9 -5 -4 -1Z', red, 1.5);
        etch(c, 'M-2 -5Q7 -10 14 -6', 1.25, cream);
        face(c, 7, -0.7, {
          mood: wind ? 'angry' : dash ? 'evil' : 'focused',
          look: [0.6, 0.2],
          iris: '#c92819',
          eyeR: 3.8,
          spacing: 7.4,
          mouthW: 7.2,
          mouthY: 5.2,
        });
        mitten(c, -1, dash ? 16 : 9 + s * 3, dash ? 0.2 : 5 - 2 * s);
        if (wind) star(c, 16, -9, 4.6, '#ffde43', 1);
      },
      dash ? 1.13 : wind ? 0.93 : 1,
      wind ? 0.95 : 1,
    );
  },
  true,
);

/** A woven mould. The broken rim and close weave at the base read even at 1×. */
export function basket(c: Ctx) {
  const weave = 'M-14 -2L-10 7Q0 11 10 7L14 -2Z';
  paint(c, weave, '#bd6223', 1.8);
  mask(c, weave, () => {
    for (let i = -4; i <= 4; i++) {
      pose(c, i * 3.6, 0, 0.085 * i, () => etch(c, 'M0 -3V10', 2, '#ffc364'));
    }
    etch(c, 'M-14 2Q0 5 14 2 M-13 5Q0 8 13 5', 1.2, '#804021');
  });
  paint(c, 'M-14 -4Q0 -1 14 -4Q17 -2 14 -.5Q0 2 -14 -.5Q-17 -2 -14 -4Z', '#ffcc75', 1.5);
}

visitor('ricotta_fresca', 52, 38, 12, (c, f, s, b) => {
  const float = f === 3;
  legs(c, 0, -2, f, { shoe: blue, spread: float ? 16 : 10, len: 6 });
  pose(
    c,
    0,
    -8 + 1.4 * s,
    -0.045 * b,
    () => {
      for (const d of [-1, 1]) mitten(c, d, 17, float ? -12 : -5 + b * d * 4, cream);
      paint(
        c,
        'M-12 -1Q-16 -6 -13 -10Q-13 -16 -8 -16Q-5 -22 0 -20Q4 -23 8 -17Q13 -16 13 -12Q17 -8 13 -4L10 1Z',
        band(c, '#ffffec', '#edcc98', -22, 23),
        2,
      );
      for (const [x, y] of [
        [-9, -11],
        [-7, -14],
        [4, -17],
        [-2, -16],
        [11, -8],
        [-1, -18],
      ])
        oval(c, x, y, 1.1, 0.9, '#e7ccae');
      face(c, 1, -11, {
        mood: float ? 'happy' : 'smug',
        eyeR: 4,
        spacing: 8.5,
        iris: '#89365d',
        blush: '#ff9387',
        look: [0.4, -0.1],
        mouthY: 5.7,
        mouthW: 6.8,
      });
      basket(c);
      // Ribbon from a Carnival float
      paint(c, 'M-7 -16Q-14 -12 -15 -18Q-16 -22 -8 -19Q-3 -25 0 -21Q3 -15 -7 -16Z', '#e23562', 1.5);
      bead(c, -7.5, -17.4, 2.3, '#ffbe3a');
      if (float) {
        bead(c, 12, -20, 1.6, cream);
        bead(c, 17, -17, 1.2, cream);
      }
    },
    1 + 0.12 * s,
    1 - 0.1 * s,
  );
});

visitor('curcuma', 52, 40, 13, (c, f, s, b) => {
  legs(c, 0, -4, f, { shoe: '#732240', len: 8, spread: 13, stride: 6 });
  pose(c, 0, -9 + b, 0.09 * s, () => {
    for (const d of [-1, 1]) mitten(c, d, 17 - s * d, -4 - b * d * 5, '#ffb030');
    const dust = rng(94);
    for (let i = 0; i < 13; i++) {
      const t = (dust() + f * 0.25) % 1;
      const x = (dust() - 0.5) * 31,
        y = -14 - t * 15;
      oval(c, x, y, (1 - t) * 2.1, (1 - t) * 2, '#ffa411');
    }
    const peak = 'M-12 -13Q-10 -18 -7 -18Q-1 -26 2 -23Q8 -21 12 -14Q11 -7 -12 -13Z';
    paint(c, peak, band(c, '#ffba13', '#ef6908', -23, 12), 1.8);
    etch(c, 'M-8 -16L-2 -21M1 -20L2 -20', 1.6, '#ffee88');
    etch(c, 'M1 -17H2M4 -16H5', 1.4, '#af4005');
    paint(c, 'M-11 -13Q-16 -5 -12 3Q-7 11 8 7Q18 4 11 -13Z', band(c, '#ffa60c', '#d55215', -14, 23), 2);
    paint(c, 'M-11 -12Q-15 -13 -14 -10Q-13 -6 -11 -4Q-4 -8 3 -6Q11 -4 13 -7V-11Z', '#553162', 1.25);
    paint(c, 'M-13 -10L-21 -12L-17 -15L-20 -19Q-10 -18 -10 -12Z', '#853468', 1.6);
    paint(c, 'M-12 -15Q0 -12 11 -15Q16 -14 12 -10Q0 -7 -12 -10Q-16 -12 -12 -15Z', '#ffdda5', 1.65);
    face(c, 1, -5, {
      mood: 'evil',
      eyeR: 4.55,
      spacing: 9,
      look: [0.35, 0.28],
      iris: '#982616',
      mouthW: 9.5,
      mouthY: 6.4,
      teeth: true,
    });
    star(c, -12, -12, 3.25);
  });
});

visitor('nocciola', 36, 24, 13, (c, f) => {
  pose(c, 0, -6, 0.18 + (f * Math.PI) / 2, () => {
    paint(c, 'M-11 0Q-10 -8 -2 -10L0 -13L2 -10Q13 -7 11 3C10 15 -13 14 -11 0Z', band(c, '#c67337', '#91391d', -12, 24), 1.9);
    etch(c, 'M-9 1Q-9 -5 -4 -8M-5 -5L-2 -9M6 -6L3 -9M8 3L8 4', 1.18, '#ffc368');
    paint(c, 'M-9 6Q0 3 10 6Q7 11 1 11Q-6 11 -9 6Z', '#e9b568', 1.2);
    etch(c, 'M-3 7L-1 8M3 7L5 7', 1, '#ac5f30');
    glint(c, -5.8, -6.4, 2.2, 1);
    face(c, 0.8, -0.7, { mood: 'angry', iris: '#b8411b', look: [0.46, 0.06], eyeR: 3.6, spacing: 7.5, mouthY: 4, mouthW: 6.8 });
  });
});

function mint(c: Ctx) {
  paint(
    c,
    'M0 0Q-8 -3 -7 -7L-9 -10L-7 -10L-8 -15L-6 -15L-5 -19L-4 -18L0 -24L5 -18L6 -18L6 -15L8 -15L7 -11L9 -10L7 -8Q9 -3 0 0Z',
    band(c, '#65e588', '#0b8863', -24, 25),
    1.85,
  );
  etch(c, 'M0 1V-20M0 -7L-5 -12M0 -11L4 -16M0 -14L-4 -17M0 -4L5 -9', 1.13, '#d7ffa7');
}
visitor('menta', 50, 27, 12, (c, f, s, b) => {
  // A pair of flapping leaves and a smaller tail wing.
  pose(c, -2, -3, -1.87 + s * 0.35, () => leaf(c, 0, 0, 0, 0.92, '#28ab68'));
  pose(c, 0, -1, 0.6 + b * 0.38, () => mint(c), 0.78);
  pose(c, -2, -2, -1.1 + s * 0.62, () => mint(c), 0.9);
  bead(c, 0, -4, 8.8, '#52c75b', 1.8);
  face(c, 1.8, -5, {
    mood: 'smug',
    eyeR: 3.55,
    spacing: 7.2,
    mouthY: 4.7,
    look: [0.55, 0.4],
    iris: '#23725e',
    mouthW: 6.3,
    brows: true,
  });
  glint(c, -5, -9, 2.1, 1.15);
});

visitor('mascarpone', 62, 40, 14, (c, f, s, b) => {
  legs(c, 0, -2, f, { spread: 17, stride: 6, thick: 4.3, len: 8, shoe: blue });
  pose(c, 0, -10 + b, 0.067 * s, () => {
    paint(c, 'M-17 -12L-14 10Q0 15 14 10L17 -12Z', band(c, '#fffaea', '#cabfa8', -12, 24), 2.2);
    paint(c, 'M-16 -9L-14 5Q0 10 14 5L16 -9Z', band(c, '#367bd1', '#1d336a', -10, 18), 1.6);
    etch(c, 'M-14 5Q0 10 14 5', 1.4, '#ffd453');
    oval(c, 0, -13, 18, 5.7, '#cde4ff', 2);
    paint(
      c,
      'M-15 -13Q-13 -21 -7 -19Q-3 -19 0 -25Q6 -21 5 -19Q14 -21 15 -13Q0 -7 -15 -13Z',
      band(c, '#fffde8', '#f4c27a', -24, 14),
      1.8,
    );
    etch(c, 'M-12 -14Q-5 -14 0 -19M1 -13L5 -16', 1.8, '#d99647');
    face(c, 1, -3, {
      mood: 'angry',
      iris: '#245589',
      eyeR: 5.55,
      spacing: 11.6,
      look: [0.37, 0.1],
      mouthY: 7.4,
      mouthW: 12,
      teeth: true,
    });
    for (const d of [-1, 1]) {
      const x = d * 20,
        y = 1 - s * d * 5;
      arm(c, d * 13, -4, x, y, { thick: 5, color: blue });
      bead(c, x, y, 6, '#f35436', 1.8);
      bead(c, x - 3.8 * d, y + 3, 2.3, red);
    }
  });
});

visitor(
  'spalma',
  58,
  38,
  20,
  (c, f, s, b, attack) => {
    const pour = attack ? [0.22, 0.71, 1.1, 0.6][f] : 0;
    legs(c, 0, -4, f, { shoe: red, len: 8, spread: 12 });
    if (pour) {
      // Match the fall line to the hazard at (-11, 12) on release.
      const bottom = [-7, 3, 13, 8][f];
      etch(c, `M-12 -13Q-17 -4 -11 ${bottom}`, 6.4);
      etch(c, `M-12 -13Q-17 -4 -11 ${bottom}`, 4, '#8a3c22');
      glint(c, -15.5, -4, 2.6, 0.65, 1.55);
      if (f >= 2) {
        oval(c, -11, 12, 6, 2.8, '#83361e', 1.3);
        bead(c, -19, 9 + s, 2, '#8c3d28');
      }
    }
    pose(c, 0, -11 + b, 0.08 * s - pour, () => {
      for (const d of [-1, 1]) mitten(c, d, 17, 1 + d * b * 4);
      tile(c, -13, -13, 26, 25, 6, band(c, '#773220', '#4a2421', -13, 25), 2);
      tile(c, -12.5, -8, 25, 16, 2, band(c, '#fffaf1', '#e3b577', -8, 16), 1.5);
      tile(c, -12, -16 - pour * 2, 24, 6, 2, band(c, '#fc4234', '#b31c23', -16, 6), 1.8);
      etch(c, 'M-8 -14L-5 -14M-3 -14L-2 -14', 1.5, '#ffa078');
      paint(c, 'M-11 -10Q-9 -14 -5 -11C-1 -9 -6 -5 -7 -8Q-10 -2 -12 -5Z', '#8e3924', 1.3);
      glint(c, -9, -9, 1.76, 0.9);
      face(c, 1, -2, {
        mood: pour > 0.7 ? 'happy' : 'evil',
        eyeR: 4.35,
        spacing: 8.9,
        look: [0.42, 0.24],
        mouthY: 6.2,
        mouthW: 8.3,
        iris: '#914018',
      });
    });
  },
  true,
);

visitor('uovo', 36, 27, 11, (c, f, s, b) => {
  pose(
    c,
    b * 2,
    -6,
    0.23 * s,
    () => {
      const egg = 'M-11 0C-11 -7 -5 -16 0 -16C6 -16 11 -7 11 0C11 13 -11 13 -11 0Z';
      paint(c, egg, band(c, '#fff7de', '#f5bb78', -16, 26), 1.85);
      mask(c, egg, () => {
        paint(c, 'M-12 -6L-7 -10L-5 -7L1 -10L4 -7L10 -10L12 -8V4H-12Z', '#ffbc19', 1.45);
        paint(c, 'M-13 1L-7 4L-4 2L1 6L5 2L8 4L13 0V12H-13Z', '#ffebc1', 1.35);
        etch(c, 'M-7 7Q0 11 9 5', 1.75, '#ecad6c');
      });
      face(c, 1, -3, { mood: 'evil', eyeR: 3.55, spacing: 7.3, look: [0.5, 0.15], mouthY: 4.12, mouthW: 6.2, iris: '#c33915' });
      glint(c, -3, -12, 2.3, 0.92);
    },
    1 + 0.08 * s,
    1 - 0.08 * s,
  );
});
