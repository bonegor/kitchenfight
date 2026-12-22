/** Survival records and dessert speed runs reward different things. */
import { formatTime } from '../core/math';
import type { SaveData } from '../core/save';
import { recipeById } from '../game/recipes';
import { STAGES, SWEETS } from '../game/stages';
import { REGULAR_ENEMY_IDS, BOSS_IDS } from '../game/enemies';
import { WEAPONS } from '../game/weapons';
import { miniature } from './art';
import { h } from './dom';
import { CAMEOS } from './dossier';
import { shortDishName } from './recipetext';
import { stampCard } from './stamps';

export function recordTables(save: SaveData) {
  function table(desserts: boolean) {
    const rows = desserts ? SWEETS : STAGES.filter(s => !s.sweet);
    const mark = desserts ? '✓' : '★';
    const title = desserts ? 'Dessert stamp' : 'All real ingredients collected';
    return h(
      'table',
      {
        class: 'dmg records' + (desserts ? ' sweet-records' : ''),
        'aria-label': desserts ? 'Quick desserts' : 'Full services and relay',
      },
      h(
        'thead',
        {},
        h(
          'tr',
          {},
          h('th', {}, desserts ? 'Dessert' : 'Dish'),
          h('th', { class: 'star', title, 'aria-label': title }, mark),
          h('th', { class: 'num' }, desserts ? 'Fastest win' : 'Longest'),
          h('th', { class: 'num' }, 'Wins'),
          h('th', { class: 'num opt' }, 'Best kills'),
          h('th', { class: 'num opt' }, 'Best level'),
        ),
      ),
      h(
        'tbody',
        {},
        rows.map(st => {
          const r = save.records[st.id];
          const dish = recipeById(st.recipe)!;
          return h(
            'tr',
            { 'data-record': st.id },
            h(
              'td',
              { class: 'dish-td', title: st.name },
              miniature(dish.sprite, '', 'td-dish'),
              h('span', { class: 'long' }, st.name),
              h('span', { class: 'short' }, shortDishName(dish)),
            ),
            h('td', { class: 'star' }, r?.perfect ? mark : ''),
            h('td', { class: 'num' }, r?.bestTime && (!desserts || r.wins) ? formatTime(r.bestTime) : '—'),
            h('td', { class: 'num' }, String(r?.wins ?? 0)),
            h('td', { class: 'num opt' }, String(r?.bestKills ?? 0)),
            h('td', { class: 'num opt' }, String(r?.bestLevel ?? 0)),
          );
        }),
      ),
    );
  }

  return h(
    'div',
    {},
    table(false),
    h('div', { class: 'dessert-records' }, h('h3', { lang: 'it' }, 'Piccoli dolci'), stampCard(save)),
    table(true),
  );
}

export function catalogueTotals(seen: Set<string>) {
  const cast = [...REGULAR_ENEMY_IDS, ...BOSS_IDS].filter(id => !CAMEOS.has(id));
  const foes = cast.filter(id => seen.has('e:' + id)).length;
  const weapons = Object.keys(WEAPONS);
  const known = weapons.filter(id => seen.has('w:' + id)).length;
  return h(
    'p',
    { class: 'controls-help catalogue-totals' },
    `Intruders found ${foes} / ${cast.length} · Backstage ${CAMEOS.size} · Weapons discovered ${known} / ${weapons.length}`,
  );
}
