import scene from '../artwork/tavola.webp';
import { audio } from '../audio/audio';
import type { SaveData } from '../core/save';
import { TAU } from '../core/math';
import { DISHES, dishesWon, dishWon } from '../game/stages';
import { glyph } from './art';
import { h, img } from './dom';

const stars = (s: SaveData) => DISHES.filter((d) => s.records[d.id]?.perfect).length;

/** Players who finished the original fourteen can still open their supper. */
function originalTour(s: SaveData) {
  return ['pomodoro', 'carbonara', 'alfredo', 'amatriciana', 'cacioepepe', 'margherita', 'marinara',
    'diavola', 'ragu', 'pesto', 'vongole', 'cannoli', 'panettone', 'tiramisu'].every(id => dishWon(s, id));
}

/** Progress is derived from real full-service records, not an old medal.
 * The bonus challenge and unranked tastings never fill a place setting. */
export function tourProgress(s: SaveData, replay: () => void) {
  const wins = dishesWon(s);
  const complete = wins === DISHES.length;
  const replayable = complete || (s.achievements.includes('giro') && originalTour(s));
  return h(
    'div',
    { class: 'tour-progress' + (complete ? ' complete' : '') },
    h('div', { class: 'tour-heading' }, glyph('cup'), h('h3', { lang: 'it' }, 'Giro d’Italia')),
    h(
      'div',
      { class: 'tour-meter' },
      h(
        'div',
        { class: 'tour-counter' },
        h('span', {}, wins + ' / ' + DISHES.length + ' dishes won'),
        h('span', {}, glyph('star'), stars(s) + ' / ' + DISHES.length + ' recipes complete'),
      ),
      h(
        'div',
        { class: 'tour-marks', 'aria-hidden': 'true' },
        DISHES.map((d) => h('i', { title: d.name, class: dishWon(s, d.id) ? 'won' : '' })),
      ),
      !complete && h('p', {}, 'Win every dish in full service to join Nonna for dinner.'),
    ),
    replayable &&
      h(
        'button',
        { type: 'button', 'data-nav': '', class: 'btn gold small replay-ending', onclick: replay },
        glyph('play'),
        complete ? ' Replay ending' : ' Original supper',
      ),
  );
}

/** A few hand-placed golden fireworks over Vesuvius. SVG paths describe
 * individual trails, gravity pulling the outside ends towards the water. */
function fireworks() {
  const ns = 'http://www.w3.org/2000/svg';
  const sky = document.createElementNS(ns, 'svg');
  sky.setAttribute('viewBox', '0 0 1672 941');
  sky.setAttribute('aria-hidden', 'true');
  for (const [x, y, r, color] of [
    [1218, 77, 46, '#ffec9a'],
    [1295, 88, 38, '#ffbc68'],
    [995, 108, 52, '#fff6bc'],
    [1390, 75, 47, '#ffe7ba'],
  ] as const) {
    const burst = document.createElementNS(ns, 'g');
    burst.setAttribute('transform', 'translate(' + x + ',' + y + ')');
    burst.setAttribute('stroke', color);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const d = r * (i % 2 ? 0.76 : 1);
      const dx = Math.round(d * Math.cos(a)),
        dy = Math.round(d * Math.sin(a));
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', 'M0 0 Q ' + dx * 0.66 + ' ' + dy * 0.66 + ' ' + dx + ' ' + (dy + 15));
      p.setAttribute('pathLength', '100');
      burst.append(p);
    }
    sky.append(burst);
  }
  return sky;
}

/** Compose a keepsake from the same artwork and the player's local
 * statistics. Full-resolution output, independent of screen size and DPR. */
async function postcard(picture: HTMLImageElement, s: SaveData) {
  await Promise.all([picture.decode(), document.fonts.load('64px "Lobster"'), document.fonts.load('32px "Lilita One"')]);
  const paper = h('canvas', { width: 1800, height: 1200 });
  const c = paper.getContext('2d', { alpha: false })!;
  const ink = '#421f18',
    red = '#af301d',
    green = '#0b5544',
    gold = '#b77937';
  const g = c.createLinearGradient(0, 0, 1800, 1200);
  g.addColorStop(0, '#fff3d4');
  g.addColorStop(0.55, '#fff8e6');
  g.addColorStop(1, '#f1dab0');
  c.fillStyle = g;
  c.fillRect(0, 0, 1800, 1200);
  c.save();
  c.translate(-50, -50);
  c.transform(1, 0, -0.55, 1, 0, 0);
  for (let i = 0; i < 65; i++) {
    c.fillStyle = i % 3 === 0 ? red : i % 3 === 1 ? green : '#f9edcf';
    c.fillRect(i * 42, 0, 32, 1400);
  }
  c.restore();
  c.fillStyle = g;
  c.fillRect(16, 16, 1768, 1168);
  c.lineWidth = 2;
  c.strokeStyle = gold;
  c.strokeRect(29, 29, 1742, 1142);
  c.lineWidth = 3;
  c.strokeStyle = ink;
  c.strokeRect(50, 49, 1700, 957);
  c.drawImage(picture, 50, 49, 1700, 957);
  const text = (x: number, y: number, face: string, size: number, value: string, fill: string, w: number) => {
    c.font = size + 'px "' + face + '"';
    c.fillStyle = fill;
    c.fillText(value, x, y, w);
  };
  c.textAlign = 'left';
  text(69, 1109, 'Lobster', 88, 'Kitchen Fight!', red, 505);
  text(615, 1093, 'Lobster', 61, 'A tavola!', green, 248);
  text(617, 1134, 'Lilita One', 27, 'GIRO D’ITALIA', ink, 246);
  const metric = (x: number, n: string, label: string) => {
    c.strokeStyle = gold;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 134, 1041);
    c.lineTo(x - 134, 1136);
    c.stroke();
    c.textAlign = 'center';
    text(x, 1095, 'Lilita One', 61, n, green, 238);
    text(x, 1135, 'Lilita One', 26, label, ink, 248);
  };
  metric(1055, dishesWon(s) + ' / ' + DISHES.length, 'DISHES WON');
  metric(1325, stars(s) + ' / ' + DISHES.length, 'RECIPE STARS');
  metric(1595, s.totalKills.toLocaleString(), 'FOES DEFEATED');
  return new Promise<Blob>((resolve, reject) => paper.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG unavailable'))), 'image/png'));
}

export function lastSupper(s: SaveData, exit: () => void, replay = false) {
  const picture = img(
    scene,
    'supper-photo',
    'The seven chefs are together in Naples. Nonna Pina has made a special cone of fries for the ketchup bottle.',
  );
  const message = h('span', { role: 'status', class: 'souvenir-status' });
  const souvenir = h('button', { class: 'btn cream save-postcard', type: 'button', 'data-nav': '' }, glyph('download'), ' Save postcard');
  const next = h(
    'button',
    {
      class: 'btn green end-tour',
      type: 'button',
      'data-nav': '',
      'data-nav-default': '',
      onclick: () => {
        audio.sfx('ui_confirm');
        exit();
      },
    },
    replay ? 'Records' : 'Continue',
    glyph('next'),
  );
  let timer: ReturnType<typeof setTimeout>;
  const el = h(
    'div',
    {
      class: 'screen supper' + (s.settings.shake && s.settings.flashes ? ' twinkle' : ''),
      role: 'region',
      'aria-labelledby': 'supper-title',
    },
    h(
      'figure',
      { class: 'postcard' },
      h('div', { class: 'postcard-image' }, picture, fireworks()),
      h(
        'figcaption',
        {},
        h(
          'div',
          { class: 'postcard-title' },
          h('div', { class: 'end-kicker' }, 'Giro d’Italia · ' + dishesWon(s) + ' dishes won'),
          h('h2', { lang: 'it', id: 'supper-title' }, 'A tavola!'),
        ),
        h('blockquote', {}, '“Put that rolling pin away, Enzo. Ketchup’s here for the fries.”', h('cite', {}, 'Nonna Pina')),
      ),
    ),
    h('div', { class: 'postcard-actions' }, souvenir, next, message),
  );
  souvenir.addEventListener('click', async () => {
    if (souvenir.getAttribute('aria-busy') === 'true') return;
    clearTimeout(timer);
    souvenir.setAttribute('aria-busy', 'true');
    message.textContent = 'Saving…';
    try {
      const file = await postcard(picture, s);
      if (!el.isConnected) return;
      const url = URL.createObjectURL(file);
      const link = h('a', { href: url, download: 'Kitchen Fight - Giro d’Italia.png' });
      el.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
      audio.sfx('ui_unlock');
      message.textContent = 'Postcard ready';
    } catch {
      message.textContent = 'Could not save. Try again.';
    } finally {
      souvenir.removeAttribute('aria-busy');
      timer = setTimeout(() => {
        message.textContent = '';
      }, 2800);
    }
  });
  return el;
}
