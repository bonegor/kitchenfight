import type { EnemyDef } from '../game/enemies';
import { dishesForIntruder, FRIEND_OR_FOE, intruderIn, RECIPES } from '../game/recipes';
import { ENCOUNTERS } from '../game/bosses/encounters';
import { dodgeTip } from '../game/tactics';
import { shortIntruderName } from '../game/sightings';
import { portraitFrame, spriteSpec, spriteURL } from '../gfx/sprites';
import { paintPortrait, portraitCircle, type PortraitCircle, type PortraitPose } from '../gfx/portrait';
import { shortDishName } from './recipetext';
import { h, img } from './dom';
import { glyph } from './art';

const crops = new Map<string, PortraitCircle>();

/** One new pose per animation frame while an entry is open. Keep only the
 * crop for subsequent visits. Scrolling past an entry cancels the painting. */
function portrait(d: EnemyDef, known: boolean) {
  const box = h('div', { class: 'foe-portrait' + (!known ? ' concealed' : ''), 'aria-hidden': 'true' });
  const still = !known || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const key = d.sprite + (still ? '.still' : '');
  const size = 300;
  const thumb = h('canvas', { width: size, height: size, style: { width: '100%', animation: 'none' } });
  const c = thumb.getContext('2d')!;
  const idle = spriteSpec(d.sprite)!;
  const first = { spec: idle, image: portraitFrame(d.sprite) };
  paintPortrait(c, first, crops.get(key) ?? {
    x: idle.w / 2 - (idle.ax ?? idle.w / 2), y: idle.h / 2 - (idle.ay ?? idle.h / 2),
    radius: Math.max(idle.w, idle.h) * .63,
  });
  box.append(thumb);
  const frames = (id: string) => Array.from({length: spriteSpec(id)?.frames ?? 0}, (_, i) => ({id, i}));
  const stand = still ? [{ id: d.sprite, i: 0 }] : frames(d.sprite);
  const attack = still ? [] : frames(d.sprite + '.attack');
  // Four walk frames and the tell/release pair for each costume. Both
  // halves share one crop so a hat flying off never shifts the body.
  const second = !still && d.boss ? [...frames(d.sprite + '.rage'), ...frames(d.sprite + '.rage.attack')] : [];
  const unique = [...stand, ...attack, ...second];
  const order = second.length || !attack.length ? unique : [...stand, ...stand, ...attack];
  const prepared = new Map<(typeof unique)[number], PortraitPose>();
  const paint = () => {
    if (!box.isConnected) return;
    const pose = unique[prepared.size];
    const image = known ? portraitFrame(pose.id, pose.i, size) : first.image;
    prepared.set(pose, { spec: spriteSpec(pose.id)!, image });
    if (prepared.size < unique.length) {
      requestAnimationFrame(paint);
      return;
    }
    const circle = crops.get(key) ?? portraitCircle([...prepared.values()]);
    crops.set(key, circle);
    if (order.length === 1) {
      paintPortrait(c, prepared.get(pose)!, circle);
      return;
    }
    const strip = h('canvas', { width: size * order.length, height: size });
    const ctx = strip.getContext('2d')!;
    order.forEach((p, index) => paintPortrait(ctx, prepared.get(p)!, circle, index));
    strip.style.width = order.length * 100 + '%';
    strip.style.animationTimingFunction = 'steps(' + order.length + ')';
    strip.style.animationDuration = order.length * (d.boss ? 190 : 145) + 'ms';
    box.replaceChildren(strip);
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
