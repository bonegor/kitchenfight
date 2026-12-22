import { h } from './dom';
import { CONTENDERS } from '../game/bosses/cast';
import type { PieceCredit } from '../audio/musiccredits';
import supper from '../artwork/tavola.webp';
import sheet from '../artwork/miniature.json';

/**
 * Hundreds of menu thumbnails, without canvas readback on the first click.
 * The full-size art and animated frames are still drawn by the game. Run
 * npm run miniatures after editing a sprite used here.
 */
export function miniature(sprite: string, title = '', cls = '') {
  const { w, h: height, unit, cols, top, dishes, icons } = sheet;
  const plate = sprite.startsWith('dish.');
  const index = (plate ? dishes : icons).indexOf(sprite);
  const columns = plate ? cols / 2 : cols;
  const width = plate ? unit * 2 : unit;
  const row = plate ? unit * 4 / 3 : unit;
  const x = (index % columns) * width;
  const y = Math.floor(index / columns) * row + (plate ? top : 0);
  return h('span', {
    class: 'miniature ' + cls, role: title ? 'img' : null,
    title: title || null, 'aria-label': title || null, 'aria-hidden': title ? null : 'true',
    style: {
      backgroundSize: (100 * w / width) + '% ' + (100 * height / row) + '%',
      backgroundPosition: (100 * x / (w - width)) + '% ' + (100 * y / (height - row)) + '%',
    },
  });
}

/** In-menu paintings are atlases. Crop inside each cell to keep neighbouring paint
 * out of the picture at fractional CSS zoom and on high density displays. */
function panel(sheet: string, index: number, cols: number, rows: number, label: string) {
  const x = index % cols, y = Math.floor(index / cols);
  return h('span', { class: 'painting ' + sheet, role: 'img', 'aria-label': label },
    h('i', { style: {
      backgroundSize: cols * 100 + '% ' + rows * 100 + '%',
      backgroundPosition: (x / (cols - 1) * 100) + '% ' + (y / (rows - 1) * 100) + '%',
    } }),
  );
}

const courses: Record<string, string[]> = {
  primi: ['pomodoro', 'carbonara', 'alfredo', 'amatriciana', 'cacioepepe', 'ragu'],
  secondi: ['margherita', 'marinara', 'diavola', 'pesto', 'vongole', 'foodcourt'],
  piazze: ['caprese', 'gricia', 'saltimbocca', 'lasagne', 'norma', 'risotto'],
  mignon: ['affogato', 'granita', 'zabaione', 'baci'],
  dolci: ['cannoli', 'panettone', 'tiramisu', 'ricettario'],
};
export function dishPainting(id: string, name: string) {
  if (id === 'foodcourt') return panel('plate rivali-quarto', 7, 3, 3, name);
  if (id === 'pasticceria') return panel('plate rivali-quarto', 8, 3, 3, name);
  for (const [sheet, ids] of Object.entries(courses)) {
    const i = ids.indexOf(id);
    if (i !== -1) return panel('plate ' + sheet, i, 2, ids.length / 2, name);
  }
  return panel('plate dolci', 3, 2, 2, name);
}

const scenes = ['menu', 'kitchen', 'trattoria', 'streets', 'foodcourt', 'boss', 'finalboss', 'victory', 'gameover'];
const rivals = [
  'b_scatolone', 'b_microonde', 'b_ketchup',
  'b_influencer', 'b_alfredo', 'b_panna',
  'b_aglio', 'b_burro', 'b_deepdish',
  'b_fusione', 'b_campanile', 'b_grattugiato',
  'b_pepperoni', 'b_bolognese', 'b_frullatore',
  'b_cannolo', 'b_panettone', 'b_inzuppone',
];

/** The Baron conducts his own march. In the kitchen he carries a cane. */
export function rivalPainting(id: string, name: string, conducting = false) {
  if (id === 'b_ananas') return panel('canzoni', 6, 3, 3, name);
  if (id === 'b_ketchup' && !conducting) return panel('canzoni', 5, 3, 3, name);
  const newcomer = CONTENDERS.findIndex(c => 'b_' + c.ingredient === id);
  if (newcomer >= 0) return panel(newcomer < 9 ? 'rivali-terzo' : 'rivali-quarto', newcomer % 9, 3, 3, name);
  const cell = rivals.indexOf(id);
  if (cell < 0) return panel('canzoni', 5, 3, 3, name);
  return panel(cell < 9 ? 'rivali-primo' : 'rivali-secondo', cell % 9, 3, 3, name);
}

/** One jacket for each track, shared with the cookbook and cast. */
export function recordPainting(track: PieceCredit) {
  if (track.id === 'tavola') return h('span', { class: 'painting tavola-sleeve', role: 'img', 'aria-label': 'Lights on the Bay of Naples' },
    h('i', { style: { backgroundImage: 'url("' + supper + '")' } }));
  if (track.rival) return rivalPainting(track.rival, track.where, true);
  if (track.dish) return dishPainting(track.dish, track.where);
  const scene = scenes.indexOf(track.id);
  if (scene >= 0) return panel('canzoni', scene, 3, 3, track.where);
  return h('span', { class: 'painting maestro', role: 'img', 'aria-label': 'Chef Enzo conducting the band' }, h('i'));
}

const cast = ['enzo', 'nonna', 'peppe', 'sofia', 'tommaso', 'concetta', 'micio', 'ketchup'];
export function portrait(id: string, name: string) {
  return panel('brigata', Math.max(0, cast.indexOf(id)), 4, 2, name);
}

// One warm-ink icon set for all platforms. Paths are authored on a 24-unit grid.
const paths = {
  dessert: 'M3 11h18c-.3 4-4.1 7-9 7s-8.7-3-9-7zM12 18v3M7 21h10M5 10a4 4 0 1 1 8 0M12 8a3.75 3.75 0 0 1 7 2M8 5a2 2 0 1 1 4-2l3-2',
  play: 'M6 4 Q6 2 8 3 L21 11 Q22.5 12 21 13 L8 21 Q6 22 6 20 Z',
  gear: 'M9.8 2h4.4l.5 2.8 1.8 1.1 2.8-.9 2.2 3.8-2.1 2v2.4l2.1 2-2.2 3.8-2.8-.9-1.8 1.1-.5 2.8H9.8l-.5-2.8-1.8-1.1-2.8.9-2.2-3.8 2.1-2v-2.4l-2.1-2L4.7 5l2.8.9 1.8-1.1z M15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M10.5 11H12v6m-2 0h4m-2-10v.5',
  music: 'M10 17V5l11-2v12 M10 9l11-2 M10 17a3.6 3.1 0 1 1-7.2 0 3.6 3.1 0 1 1 7.2 0 M21 15a3.6 3.1 0 1 1-7.2 0 3.6 3.1 0 1 1 7.2 0',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3 M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2 M12 14v3',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
  cup: 'M6 3h12v5c0 9-12 9-12 0z M6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v4m-5 2h10m-8 0 3-3 3 3',
  heart: 'M12 21Q2 14 2 8a5.4 5.4 0 0 1 10-2.5A5.4 5.4 0 0 1 22 8q0 6-10 13z',
  star: 'm12 2 3 6.6 7 .9-5.2 4.9 1.4 7.2L12 18l-6.2 3.6 1.4-7.2L2 9.5l7-.9z',
  check: 'm4 12 5 5L20 6',
  cross: 'm5 5 14 14m0-14L5 19',
  back: 'M20 12H4m7-7-7 7 7 7',
  next: 'M4 12h16m-7-7 7 7-7 7',
  playlist: 'M3 5h17M3 11h9M3 17h7m5-5v10l7-5z',
  pause: 'M6 4h3v16H6zm9 0h3v16h-3z',
  print: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1',
  download: 'M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5',
  book: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15 M6 9l2 .5M6 13l2 .5M18 9l-2 .5M18 13l-2 .5',
};
export type SymbolName = keyof typeof paths;
export function glyph(name: SymbolName) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'glyph ' + name);
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', paths[name]);
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', name === 'check' || name === 'cross' ? '3' : '2');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('fill', ['play', 'star', 'heart', 'pause'].includes(name) ? 'currentColor' : 'none');
  svg.appendChild(path);
  return svg;
}

export function wordmark() {
  return h('div', { class: 'title-wrap' },
    h('h1', { class: 'logo', 'aria-label': 'Kitchen Fight!' },
      h('span', { class: 'k', 'data-print': 'Kitchen' }, 'Kitchen'),
      h('span', { class: 'f', 'data-print': 'Fight!' }, 'Fight!'),
    ),
    h('div', { class: 'tagline', lang: 'it' }, 'Difendi la tradizione!'),
  );
}
