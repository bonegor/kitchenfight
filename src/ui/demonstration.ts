import type { Batch } from '../game/batches';
import type { RecipeDef, RecipeIngredient } from '../game/recipes';
import { prepSound } from '../game/cookingSounds';
import { FILMS } from '../gfx/cooking';
import { W, H, type Drawing, ramp } from '../gfx/cooking/studio';
import { spriteURL } from '../gfx/sprites';
import { audio } from '../audio/audio';
import { h, img } from './dom';
import { dishPainting, glyph } from './art';

/** Still frames show the action instead of an empty bowl or the end of a
 * gesture. The recipe book can play a sequence on an explicit request. */
function still(r: RecipeDef, item: RecipeIngredient) {
  if (item.id === 'spaghetti' || item.id === 'bucatini' || item.id === 'trofie' || item.id === 'tagliatelle') return 0.9;
  if (item.id === 'caffe') return 0.35;
  if (item.id === 'savoiardi') return 0.23;
  if (item.id === 'canditi') return r.id === 'panettone' ? 0.88 : 0.61;
  if (item.id === 'vino' && r.id === 'vongole') return 0.38;
  if (item.id === 'mascarpone') return 0.21;
  if (item.id === 'cacao') return 0.84;
  if (item.id === 'pistacchio') return 0.62;
  return 0.59;
}
function reduced() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function drawingSurface(scale: number) {
  const canvas = h('canvas', { width: W * scale, height: H * scale, 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.lineCap = ctx.lineJoin = 'round';
  let last: Drawing | undefined;
  let frame = -1;
  function paint(draw: Drawing, fraction: number, frames = 72) {
    const number = Math.floor(fraction * frames);
    if (last === draw && number === frame) return;
    frame = number;
    last = draw;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    draw(ctx, number / frames);
    ctx.restore();
  }
  return { canvas, paint };
}

/** Uses the HUD's game-time clock so pausing, opening a basket or levelling up
 * suspends the film. The completed recipe dissolves to the plated dish. */
export function pickupScene(r: RecipeDef, item: RecipeIngredient, done: boolean, clock: () => number, high: boolean) {
  const draw = FILMS[item.fromDish ?? r.id]?.[item.id];
  const poster = done ? dishPainting(r.id, r.it) : null;
  if (!draw) return poster ?? img(spriteURL(item.sprite), 'ingr-icon', item.it);
  const fixed = reduced();
  if (poster && fixed) return poster;
  const { canvas, paint } = drawingSurface(1);
  const tile = h('span', { class: 'prep-mini' }, canvas, poster);
  if (fixed) {
    paint(draw, still(r, item));
    return tile;
  }
  const start = clock();
  const animate = () => {
    if (!canvas.isConnected) return;
    const age = clock() - start;
    const t = ramp(age, 0.06, 2.77);
    paint(draw, t, high ? 55 : 33);
    if (poster && t === 1) tile.classList.add('plated');
    if (t < 1) requestAnimationFrame(animate);
  };
  paint(draw, 0);
  requestAnimationFrame(animate);
  return tile;
}

const LENGTH = 4.2;
const FILM_TIME = 3.2;
export function demonstration(r: RecipeDef, batch: Batch, close: () => void) {
  const { canvas, paint } = drawingSurface(3);
  const ingredients = r.ingredients;
  const n = ingredients.length;
  const title = h('h3');
  const label = h('div', { class: 'demo-count' });
  const en = h('span', { class: 'demo-english' });
  const amount = h('strong');
  const step = h('p', { class: 'demo-step' });
  const timeline = h('div', { class: 'demo-time', 'aria-hidden': 'true' });
  const fill = h('div');
  timeline.appendChild(fill);

  const controls = (cls: string, label: string, click: () => void) =>
    h('button', {
      type: 'button',
      'data-nav': '',
      class: 'demo-' + cls,
      'aria-label': label,
      onclick: click,
    });
  const back = controls('back', 'Back to recipe', () => {
    audio.sfx('ui_back');
    close();
  });
  back.append(glyph('back'), h('span', {}, 'Back'));
  const prev = controls('prev', 'Previous step', () => select((current + n - 1) % n));
  prev.append(glyph('back'), h('span', {}, 'Prev'));
  const next = controls('next', 'Next step', () => select((current + 1) % n));
  next.append(h('span', {}, 'Next'), glyph('next'));

  let current = 0,
    age = 0,
    last = 0,
    raf = 0;
  let playing = !reduced(),
    ended = false;
  const toggle = controls('play', 'Pause', () => {
    if (playing) {
      playing = false;
      cancelAnimationFrame(raf);
      sync();
      audio.sfx('ui_back');
    } else {
      playing = true;
      if (ended) select(0);
      else {
        if (age === 0) foley();
        else audio.sfx('ui_click');
        sync();
        start();
      }
    }
  });
  toggle.setAttribute('data-nav-default', '');
  const markers = ingredients.map((ing, i) => {
    const text = 'Step ' + (i + 1) + ' · ' + ing.it;
    const b = controls('marker', text, () => select(i));
    b.title = text;
    b.append(img(spriteURL(ing.sprite)));
    return b;
  });
  const box = h(
    'div',
    { class: 'screen dim demonstration', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'demo-title' },
    h(
      'section',
      { class: 'demo-theatre paper' },
      h('div', { class: 'checker checker-strip' }),
      h('header', {}, h('h2', { id: 'demo-title' }, r.it), back),
      h(
        'div',
        { class: 'demo-feature' },
        h('div', { class: 'demo-frame' }, canvas, timeline),
        h(
          'div',
          { class: 'demo-caption', role: 'status', 'aria-atomic': 'true' },
          label,
          title,
          h('div', { class: 'demo-meta' }, en, amount),
          step,
        ),
      ),
      h('div', { class: 'demo-chapters', role: 'group', 'aria-label': 'Choose a step' }, markers),
      h('div', { class: 'demo-controls' }, prev, toggle, next),
    ),
  );

  function foley() {
    audio.sfx(prepSound(r.id, ingredients[current]), { volume: 0.86 });
  }
  function sync() {
    const text = playing ? 'Pause' : ended ? 'Replay' : 'Play';
    toggle.setAttribute('aria-label', text);
    toggle.replaceChildren(glyph(playing ? 'pause' : 'play'), h('span', {}, text));
  }
  function render() {
    const item = ingredients[current];
    const fraction = age === 0 && !playing ? still(r, item) : ramp(age, 0, FILM_TIME);
    paint(FILMS[r.id][item.id], fraction);
    fill.style.transform = 'scaleX(' + Math.min(1, age / LENGTH) + ')';
  }
  function select(index: number) {
    current = index;
    age = 0;
    ended = false;
    const item = ingredients[index];
    title.textContent = item.it;
    label.textContent = 'Step ' + (index + 1) + ' / ' + n;
    en.textContent = item.en;
    en.hidden = item.en.toLowerCase() === item.it.toLowerCase();
    amount.textContent = batch.amount[item.id];
    step.textContent = item.step;
    markers.forEach((b, i) => b.setAttribute('aria-current', String(i === current)));
    sync();
    render();
    if (playing) {
      foley();
      start();
    }
  }
  function start() {
    cancelAnimationFrame(raf);
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    if (!playing || !canvas.isConnected) return;
    if (!document.hidden) age += Math.min(0.1, Math.max(0, now - last) / 1000);
    last = now;
    if (age >= LENGTH) {
      if (current + 1 < n) select(current + 1);
      else {
        ended = true;
        playing = false;
        sync();
        render();
        audio.sfx('recipe_complete', { volume: 0.72 });
      }
      return;
    }
    render();
    raf = requestAnimationFrame(tick);
  }
  select(0);
  return box;
}
