/** The same rim as the kitchen hazards, with the filling matched to the
 * ingredient. Most shots rotate. The readable silhouette is 14–16 units. */
import { type Ctx, glint } from '../painter';
import { CONTENDERS } from '../../game/bosses/cast';
import { danger } from './projectiles';
import { band, bead, etch, oval, paint, pose, star, tile } from './maiolica';

const paintShot: Record<string, (c: Ctx) => void> = {
  cipolla(c) {
    bead(c, 0, 0, 7.6, '#ba2672', 1.65);
    oval(c, 0, 0, 5.3, 5.3, '#ffd9ea', 0);
    oval(c, 0, 0, 3.9, 3.9, '#bd2863');
    oval(c, 0, 0, 1.9, 1.9, '#fff6db');
  },
  avocado(c) {
    bead(c, 0, 0, 7.5, '#a95826', 1.6);
    etch(c, 'M-3 5Q2 7 6 1M-1 4L0 6M2 3L4 5', 1.2, '#fff2b6');
  },
  glassa(c) {
    paint(c, 'M-9 0Q-1 -8 3 -7C12 -5 10 8 1 7Q-8 5 -9 0Z', band(c, '#7b374c', '#321a32', -7, 14), 1.6);
    glint(c, 1, -4, 3.8, 1.3, -0.24);
    etch(c, 'M4 4L5 2', 1.3, '#f1888e');
  },
  bacon(c) {
    paint(c, 'M-9 -3Q-6 -7 0 -5Q4 -2 8 -6L9 4Q4 7 0 5Q-4 3 -8 6Z', '#d72829', 1.65);
    etch(c, 'M-7 0Q-2 -3 1 0Q4 2 7 -1', 2.45, '#ffe090');
    glint(c, -3, -3, 3, 1, -0.1);
  },
  pollo(c) {
    paint(c, 'M-7 3L-9 -2L-1 -1L-5 -4Q0 -9 9 -5Q7 6 -4 6Z', '#f98a22', 1.65);
    etch(c, 'M-8 6L5 -3', 1.75, '#fff4bd');
    glint(c, 1, -4, 2.7, 1, -0.2);
  },
  zucchina(c) {
    bead(c, 0, 0, 7.6, '#289249', 1.8);
    oval(c, 0, 0, 5.5, 5.5, '#ffefab');
    for (let i = 0; i < 5; i++) pose(c, 0, 0, i * Math.PI * 0.4, () => oval(c, 0, -3, 0.81, 1.5, '#994915'));
  },
  bocconcino(c) {
    bead(c, -5, -2, 4.1, '#fff5ce', 1.5);
    bead(c, 1.6, 1, 6.8, '#fff6db', 1.7);
  },
  ricotta_fresca(c) {
    paint(c, 'M-8 -3Q-7 -9 -2 -7Q4 -9 5 -5Q11 -2 7 3Q7 8 2 7Q-3 10 -6 5Q-11 5 -8 -3Z', band(c, '#fff3da', '#f2b770', -7, 14), 1.65);
    for (const [x, y] of [
      [-5, -2],
      [2, -3],
      [-1, 2],
      [4, 2],
    ])
      oval(c, x, y, 1.55, 1.15, '#cb7439');
    glint(c, -2, -5, 2.1, 1);
  },
  polpetta(c) {
    bead(c, 0, 0, 7.7, '#c14819', 1.8);
    etch(c, 'M-4 2L-3 4M3 -3L4 -1M2 3L3 3', 1.65, '#ffe397');
  },
  piselli(c) {
    bead(c, 0, 0, 7.6, '#9ed031', 1.8);
    glint(c, -3, -4, 3.2, 1.46);
  },
  funghi(c) {
    tile(c, -4, 0, 8, 8, 3.9, '#ffedca', 1.55);
    paint(c, 'M-8 0C-8 -9 6 -12 8 0Q3 6 -8 0Z', band(c, '#a25325', '#733119', -7, 10), 1.65);
    glint(c, -3, -4, 2.74, 1.32);
  },
  curcuma(c) {
    bead(c, 0, 0, 7.8, '#ff9d02', 1.6);
    star(c, 0, 0, 6, '#fff4a8', 1.15, 5);
  },
  nocciola(c) {
    paint(c, 'M-1 -9Q8 -6 7 1C7 11 -7 11 -7 2Q-8 -5 -1 -9Z', band(c, '#bc632d', '#732914', -9, 16), 1.75);
    oval(c, 0, 5, 5.3, 2.2, '#eab459', 1.1);
    glint(c, -3, -3, 2.35, 1.1);
  },
  limoncello(c) {
    paint(c, 'M-9 0Q-4 -8 3 -7C12 -5 10 8 1 7Q-4 6 -9 0Z', band(c, '#ffdd16', '#f27508', -7, 14), 1.8);
    glint(c, 1, -4, 3.8, 1.7, -0.26);
  },
  albume(c) {
    star(c, 0, 0, 9.5, '#aeebff', 1.6, 6);
    star(c, 0, 0, 6, '#ffffff');
  },
  spalma(c) {
    tile(c, -7, -7, 14, 14, 4, '#753e28', 1.6);
    tile(c, -5, -5, 9, 9, 2, '#a96432', 1.1);
    glint(c, -2, -3, 2.4, 1.3, -0.1);
  },
};

for (const { ingredient, shot } of CONTENDERS) {
  danger(shot, 18, paintShot[ingredient], { color: '#ffcb54', w: 1.26 });
}
