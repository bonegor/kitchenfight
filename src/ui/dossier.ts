import type { EnemyDef } from '../game/enemies';
import { dishesForIntruder, FRIEND_OR_FOE, intruderIn, RECIPES } from '../game/recipes';
import { ENCOUNTERS } from '../game/bosses/encounters';
import { dodgeTip } from '../game/tactics';
import { shortIntruderName } from '../game/sightings';
import { portraitFrame, spriteSpec, spriteURL } from '../gfx/sprites';
import { shortDishName } from './recipetext';
import { h, img } from './dom';
import { glyph } from './art';

/** Show the index art immediately. Only the page still open on the next
 * frame paints an animated portrait, one pose at a time. Never repaint a
 * detached page or keep a timer alive after the strip is ready. */
function portrait(d: EnemyDef, known: boolean) {
  const box = h('div', { class: 'foe-portrait' + (!known ? ' concealed' : ''), 'aria-hidden': 'true' });
  const still = !known || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size = 300;
  const thumb = h('canvas', { width: size, height: size, style: { width: '100%', animation: 'none' } });
  const idle = spriteSpec(d.sprite)!;
  const acting = !still && (d.behavior === 'ranged' || d.behavior === 'lobber' || d.behavior === 'leaper');
  // Arms and caps reach outside the idle box. Use one scale and align
  // both sets of frames at the feet, so the actor never shrinks to jump or fire.
  const k = size / (Math.max(idle.w, idle.h) + (acting ? 14 : 0));
  const baseline = (size + (acting ? 10 : 0) * k) * 0.5;
  const draw = (strip: HTMLCanvasElement, frame: HTMLCanvasElement, index: number, id = d.sprite) => {
    const c = strip.getContext('2d')!;
    c.imageSmoothingQuality = 'high';
    const spec = spriteSpec(id)!;
    const w = Math.round(spec.w*k), h = Math.round(spec.h*k);
    const dy = (idle.ay ?? idle.h/2) - (spec.ay ?? spec.h/2);
    const y = Math.round(baseline + (dy - idle.h/2) * k);
    c.clearRect(size*index, 0, size, size);
    c.drawImage(frame, size*index + Math.round((size-w)/2), y, w, h);
  };
  draw(thumb, portraitFrame(d.sprite), 0);
  box.append(thumb);
  if (!known) return box;
  const poses = (id: string) => Array.from({length: spriteSpec(id)?.frames ?? 0}, (_, i) => ({id, i}));
  const stand = poses(d.sprite);
  const attack = d.boss || acting ? poses(d.sprite + '.attack') : [];
  const order = acting ? [...stand, ...stand, ...attack] : attack.length ? [...stand, ...stand, ...attack, ...attack] : stand;
  const unique = [...stand, ...attack];
  let at = 0;
  let strip: HTMLCanvasElement;
  const paint = () => {
    if (!box.isConnected) return;
    if (still || order.length < 2) {
      draw(thumb, portraitFrame(d.sprite, 0, size), 0);
      return;
    }
    strip ??= h('canvas', {width: size*order.length, height: size});
    const pose = unique[at++];
    const frame = portraitFrame(pose.id, pose.i, size);
    if (at === 1) draw(thumb, frame, 0);
    order.forEach((p, index) => { if (p === pose) draw(strip, frame, index, pose.id); });
    if (at < unique.length) requestAnimationFrame(paint);
    else {
      strip.style.width = order.length * 100 + '%';
      strip.style.animationTimingFunction = 'steps(' + order.length + ')';
      strip.style.animationDuration = order.length * (d.boss ? 170 : 145) + 'ms';
      box.replaceChildren(strip);
    }
  };
  requestAnimationFrame(paint);
  return box;
}

/** All encounters point back at the dish they accompany, including method
 * enemies, bosses and the few guests exclusive to the bonus stage. */
export function crimePage(d: EnemyDef, known: boolean, defeats: number, index: number, open: (id: string) => void) {
  const intruders = dishesForIntruder(d.id);
  const homes = RECIPES.filter(r => r.id !== 'foodcourt' && (intruders.includes(r) || r.extras.includes(d.id) || ENCOUNTERS[r.id]?.[d.id]));
  if (!homes.length) homes.push(RECIPES.find(r => r.id === 'foodcourt')!);
  const friends = FRIEND_OR_FOE.find(f => f.enemy === d.id)?.friendIn ?? [];
  const count = String(index + 1).padStart(2, '0');
  return h('div', { class: 'foe-page' },
    h('div', { class: 'foe-bio' },
      portrait(d, known),
      h('div', {},
        h('div', { class: 'foe-number' }, d.boss ? 'Boss' : 'Intruso', ' · N° ', count),
        h('h3', {}, known ? d.name : 'Chi è?'),
        h('div', { class: 'en' }, known ? d.en : 'Still at large'),
        known && h('div', { class: 'foe-facts' },
          h('span', { class: 'sev', 'aria-label': 'Severity ' + d.info.severity + ' of 5', title: 'Severity · ' + d.info.severity + '/5' },
            [1,2,3,4,5].map(i => h('i', { class: i <= d.info.severity ? '' : 'off' }))),
          h('span', {}, defeats.toLocaleString(), ' defeated')))),
    h('div', { class: 'crime' }, known ? d.info.crime : 'Find this intruder in a full service.'),
    known && h('p', { class: 'why' }, d.info.why),
    known && h('div', { class: 'foe-tactic' }, glyph('heart'), h('div', {}, h('b', {}, 'How to dodge'), dodgeTip(d))),
    h('div', { class: 'not-in' },
      h('span', { class: 'lbl' }, known ? 'Found in' : 'Where to look'),
      homes.map(r => {
        const intr = known && friends.includes(r.id) ? intruderIn(r, d.id) : undefined;
        const name = shortDishName(r) + (intr ? ' · ' + shortIntruderName(intr, r) : '');
        return h('button', { type:'button', class: 'dish-chip', 'data-nav': '', title: 'Open ' + r.it, onclick: () => open(r.id) },
          img(spriteURL(r.sprite)), name);
      })),
  );
}
