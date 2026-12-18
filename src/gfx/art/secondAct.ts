/** Boss costumes after the halfway cue. Both act and attack poses are
 * painted into ordinary sprite frames. Physics and draw-time cost stay put. */
import { defineSprite, type SpriteSpec } from '../sprites';
import { type Ctx, type Pt, INK, shape, flat, ellipsePath, starPath, line, glint, polyPath } from '../painter';

type BossPart = Omit<SpriteSpec, 'draw'> & { draw(c: Ctx, frame: number, rage: boolean): void };

// Additional space to each side, above, and below the normal body box.
// Measured with each animation painted at 2× on an oversized canvas.
const CLEARANCE: Record<string, [number, number, number]> = {
  ketchup: [4, 24, 4],
  alfredo: [6, 10, 0],
  panna: [12, 0, 4],
  scatolone: [0, 20, 0],
  deepdish: [0, 12, 0],
  ananas: [2, 6, 0],
  campanile: [6, 0, 2],
  microonde: [0, 6, 0],
  aglio: [8, 0, 0],
  burro: [0, 0, 6],
  bolognese: [0, 8, 4],
  frullatore: [2, 24, 0],
  grattugiato: [10, 8, 2],
  pepperoni: [0, 16, 0],
  cannolo: [0, 22, 0],
  panettone: [0, 4, 0],
  inzuppone: [18, 20, 0],
};

/** Keep the same world anchor and fill extra space only where a prop flies
 * out of the original box. All poses of an act have the same dimensions. */
export function defineBossPart(part: BossPart) {
  const name = part.id.replace(/\.attack$/, '');
  const suffix = part.id.slice(name.length);
  const [side, top, bottom] = CLEARANCE[name.split('.')[1]] ?? [0, 0, 0];
  defineSprite({ ...part, draw: (c, f) => part.draw(c, f, false) });
  defineSprite({
    ...part,
    id: name + '.rage' + suffix,
    w: part.w + 2 * side,
    h: part.h + top + bottom,
    ax: (part.ax ?? part.w / 2) + side,
    ay: (part.ay ?? part.h / 2) + top,
    draw: (c, f) => part.draw(c, f, true),
  });
}

/** A free drop of sauce, long axis upright. */
export function bead(c: Ctx, x: number, y: number, r: number, fill: string, a = 0, shadow?: string) {
  shape(c, (p) => ellipsePath(p, x, y, r, r * 1.28, a), {
    fill,
    shadow,
    shadowOffset: [-r * 0.34, -r * 0.42],
    ink: Math.min(2.2, r * 0.42),
    gloss: [{ x: x - r * 0.35, y: y - r * 0.46, rx: r * 0.37, ry: r * 0.24, rot: -0.6 }],
  });
}

/** Fat jet at the breach, two thin jets bending away at the lip. */
export function fountain(c: Ctx, x: number, y: number, a: number, scale: number, f: number, fill: string, shadow: string) {
  const s = Math.sin((f * Math.PI) / 2),
    k = Math.cos((f * Math.PI) / 2);
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(scale, scale * (1 + k * 0.11));
  shape(
    c,
    (p) => {
      p.moveTo(-6, 1);
      p.bezierCurveTo(-6, -7, -9, -17, -19, -16 + s * 3);
      p.bezierCurveTo(-33, -14 + s * 3, -27, -36, -10, -24);
      p.quadraticCurveTo(-3, -17, -7 + s * 4, -35);
      p.bezierCurveTo(-11 + s * 4, -52, 12 + s * 4, -50, 8 + s * 4, -35);
      p.quadraticCurveTo(3, -14, 12, -24);
      p.bezierCurveTo(30, -40 - s * 5, 37, -17 - s * 5, 25, -19 - s * 3);
      p.bezierCurveTo(14, -21, 6, -8, 6, 1);
      p.quadraticCurveTo(0, 5, -6, 1);
      p.closePath();
    },
    { fill, shadow, shadowOffset: [-2.4, -3.4], ink: 2.45 },
  );
  glint(c, -2 + s * 4, -38, 4.1, 2.2, -0.84);
  glint(c, -19, -23 + s * 1.2, 3.5, 1.65, -0.46);
  line(
    c,
    [
      [-3, -15],
      [-1, -6],
    ],
    1.9,
    '#fff8dd',
    true,
    0.76,
  );
  bead(c, -32 - s * 3, -33 + k * 5, 3.6, fill, -0.71, shadow);
  bead(c, 21 + k * 5, -43 - s * 4, 3.9, fill, 0.59, shadow);
  bead(c, 37 - k * 3, -14 - s * 4, 2.5, fill, 1.13, shadow);
  c.restore();
}

/** A fracture has a dark edge and a narrow strip where light catches it. */
export function fracture(c: Ctx, points: Pt[], w = 2.4, colour = INK) {
  c.save();
  c.translate(1, 1.4);
  line(c, points, w + 0.6, '#fff9d6', false, 0.92);
  c.restore();
  line(c, points, w, colour);
}

export function sparks(c: Ctx, x: number, y: number, size: number, f: number, colour = '#ffdb35') {
  const a = (f * Math.PI) / 2;
  for (let i = 0; i < 3; i++) {
    const t = i * 2.1 + a * 0.15;
    const px = x + Math.cos(t) * size * 1.5,
      py = y + Math.sin(t) * size * 1.5;
    const r = size * (0.66 + 0.27 * Math.cos(a - i * 1.7));
    flat(c, (p) => starPath(p, px, py, r, r * 0.4, 4, i + a * 0.26), colour, 1.4);
    glint(c, px, py, r * 0.25);
  }
}

/** A flare of flame behind a silhouette with a pale centre. */
export function flare(c: Ctx, x: number, y: number, a: number, scale: number, f: number, fill = '#ff5726', core = '#ffdc39') {
  const s = Math.sin((f * Math.PI) / 2);
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(scale, scale * (1 + 0.14 * Math.cos((f * Math.PI) / 2)));
  shape(
    c,
    (p) => {
      p.moveTo(-8, 0);
      p.bezierCurveTo(-24, -10, -10, -24, -13 + s * 2, -30 + s * 4);
      p.quadraticCurveTo(-7, -27, -6, -19);
      p.bezierCurveTo(-3, -25, -6, -36, 7 + s * 5, -48);
      p.bezierCurveTo(3, -34, 15, -33, 9, -18);
      p.quadraticCurveTo(14, -20, 16, -26 - s * 4);
      p.bezierCurveTo(18, -12, 16, 5, -8, 0);
      p.closePath();
    },
    { fill, shadow: 'none', ink: 2.6 },
  );
  flat(
    c,
    (p) =>
      polyPath(p, [
        [-6, -1],
        [-9, -14],
        [-4, -10],
        [s * 4, -29],
        [5, -12],
        [10, -15],
        [6, -1],
      ]),
    core,
    0,
  );
  flat(c, (p) => ellipsePath(p, 0, -6, 3.2, 5), '#fff4af', 0);
  c.restore();
}
