import type { Run } from '../game/run';
import { ENEMIES } from '../game/enemies';
import { dodgeTip } from '../game/tactics';
import { ENCOUNTERS } from '../game/bosses/encounters';
import { PASSIVES } from '../game/passives';
import { RECIPE_COMPLETE, recipeById } from '../game/recipes';
import { shortIntruderName, extraReason, allMethodCrimes } from '../game/sightings';
import { WEAPONS } from '../game/weapons';
import { formatTime } from '../core/math';
import { spriteIconURL, spriteURL } from '../gfx/sprites';
import { audio } from '../audio/audio';
import { MUSIC_PIECES } from '../audio/musiccredits';
import { dishPainting, glyph, portrait, rivalPainting } from './art';
import { h, img } from './dom';

type Page = 'recipe' | 'foes' | 'gear';

function recipePage(run: Run) {
  const r = run.recipe!;
  const times = run.stage.events.filter(e => e.kind === 'ingredient');
  const next = run.recipeGot.findIndex(got => !got);
  const served = run.service.count;
  const charge = Math.floor(run.service.charge * 100);
  return [
    h('div', { class: 'pause-overview' },
      dishPainting(r.id, r.it),
      h('div', {}, h('h3', {}, r.it),
        h('div', { class: 'pause-line' }, r.id === 'foodcourt' ? 'Order ' + (run.director.ticket + 1) + ' · ' + run.director.order!.it + ' · ' + run.director.order!.mission
          : run.stage.sweet ? r.mission + ' Collect every badge for the boss.' : r.mission),
        h('span', { class: 'pause-note' }, run.recipeComplete ? 'Ricetta completa!' : run.ingredientsGot() + ' of ' + r.ingredients.length + ' collected'),
      )),
    h('div', { class: 'service-note' },
      h('b', {}, 'Servizio! ', served ? ' · ' + charge + '% charged · ' + served + (served === 1 ? ' wave' : ' waves') : ''),
      h('span', {}, !served
        ? 'Collect the first gold ingredient to launch a wave. Follow the green arrow if you lose sight of it.'
        : 'Defeat intruders to refill the plate. A full plate knocks nearby enemies back and clears their shots.')),
    h('div', { class: 'steps' }, r.ingredients.map((ing, i) => {
      const time = times.find(e => e.index === i)?.at ?? 0;
      const got = run.recipeGot[i];
      const active = i === next && time <= run.director.clock;
      return h('div', { class: 'cooking-step' + (got ? ' gathered' : i === next ? ' up-next' : '') },
        img(spriteURL(ing.sprite)),
        h('div', {}, h('div', { class: 'step-top' }, h('b', {}, (i + 1) + '. ' + ing.it),
          h('span', {}, got ? glyph('check') : active ? 'On the map' : i > next && time <= run.director.clock ? 'Queued' : formatTime(time))),
          h('div', { class: 'step-text' }, ing.step), h('span', { class: 'step-buff' }, ing.buff)));
    })),
    h('div', { class: 'pause-note' }, 'Each step heals 12% of your health. Tips earned · ' + run.tips + ' / ' + run.tipAt(r.ingredients.length) + ' coins'),
    h('div', { class: 'pause-note completion' }, glyph(run.stage.tasting || run.stage.sweet ? 'check' : 'star'), ' All ingredients · ', RECIPE_COMPLETE.text),
  ];
}

function foesPage(run: Run) {
  const r = run.recipe!;
  return [
    h('h3', {}, 'The bosses'),
    h('div', { class: 'boss-lineup' }, run.stage.bosses.map(b => {
      const d = ENEMIES[b.id];
      const faced = run.director.clock >= b.at;
      const defeated = faced && !run.bosses.some(live => live.alive && live.def.id === b.id);
      const encounter = ENCOUNTERS[r.id]?.[b.id];
      return h('div', { class: 'lineup-foe' + (defeated ? ' beaten' : faced ? ' present' : '') },
        rivalPainting(d.id, d.name),
        h('div', {},
          h('div', { class: 'rival-title' },
            h('b', {}, d.boss?.title ?? d.name),
            h('span', {}, defeated ? 'Defeated' : faced ? 'In the arena' : formatTime(b.at))),
          h('div', { class: 'step-text' }, encounter?.lesson ?? d.info.crime),
          h('div', { class: 'duel-tip' }, dodgeTip(d))));
    })),
    h('div', { class: 'spill-key' },
      h('span', {}, img(spriteURL('fx.hot_rim')), 'Striped spills hurt'),
      h('span', {}, img(spriteURL('fx.slip_rim')), 'Gold rims slow you')),
    h('h3', {}, r.id === 'foodcourt' ? run.director.order!.it + ' · Gli intrusi' : 'Gli intrusi'),
    h('div', { class: 'intruder-list' }, r.intruders.filter(i => !i.fromDish || i.fromDish === run.director.order?.id).map(i => {
      const home = i.fromDish ? recipeById(i.fromDish) ?? r : r;
      return h('div', { class: 'lineup-foe' }, img(spriteIconURL(ENEMIES[i.enemy].sprite)),
        h('div', {}, h('b', {}, shortIntruderName(i, home)),
          h('span', {}, ' · ' + i.en), h('div', { class: 'step-text' }, i.line),
          h('div', { class: 'duel-tip' }, dodgeTip(ENEMIES[i.enemy]))));
    })),
    r.extras.length > 0 ? h('h3', {}, allMethodCrimes(r.extras) ? 'Technique' : 'Other intruders') : null,
    h('div', { class: 'intruder-list' }, r.extras.map(id => {
      const d = ENEMIES[id];
      return h('div', { class: 'lineup-foe' }, img(spriteIconURL(d.sprite)), h('div', {}, h('b', {}, d.name), h('span', {}, ' · ' + d.info.crime), h('div', { class: 'step-text' }, extraReason(id)),
        h('div', { class: 'duel-tip' }, dodgeTip(d))));
    })),
  ];
}

function equipmentPage(run: Run) {
  const track = audio.musicStatus();
  const cue = MUSIC_PIECES.find(p => p.id === track?.id);
  const st = run.stats;
  const percent = (n: number) => {
    const v = Math.round((n - 1) * 100);
    return (v > 0 ? '+' : '') + v + '%';
  };
  const stats: [string, string | number][] = [
    ['Max HP', Math.round(st.maxHp)], ['Recovery', st.recovery.toFixed(2) + '/s'], ['Armor', st.armor],
    ['Might', percent(st.might)], ['Area', percent(st.area)], ['Speed', percent(st.speed)],
    ['Duration', percent(st.duration)], ['Amount', '+' + st.amount], ['Cooldown', percent(st.cooldown)],
    ['Move', percent(st.moveSpeed)], ['Magnet', percent(st.magnet)], ['Luck', percent(st.luck)],
    ['Growth', percent(st.growth)], ['Greed', percent(st.greed)], ['Revivals', run.revivals],
  ];
  return [
    h('div', { class: 'pause-overview' }, portrait(run.char.id, run.char.name),
      h('div', {}, h('h3', {}, run.char.name), h('div', { class: 'pause-line' }, run.char.bonusText),
        h('span', { class: 'pause-note' }, `${run.rerolls} rerolls · ${run.skips} skips · ${run.banishes} banishes`))),
    h('div', { class: 'service-note' }, h('b', {}, 'Evolutions'), 'Max a weapon and find its paired passive. Open a picnic basket to evolve the pair.'),
    h('div', { class: 'kit-grid' }, run.weapons.map(w => {
      const e = w.def.evolve;
      const has = e && run.passives.some(p => p.id === e.passive);
      return h('div', { class: 'kit-piece' }, img(spriteURL(w.def.icon)), h('div', {},
        h('b', {}, w.def.name), ' · ', w.def.evolution ? 'Evolved' : w.level + '/' + w.def.maxLevel,
        e ? h('div', { class: 'pair' + (has ? ' has' : '') }, img(spriteURL(PASSIVES[e.passive].icon)),
          (has ? '✓ ' : '') + PASSIVES[e.passive].name + ' → ' + WEAPONS[e.into].name) : null));
    }), run.passives.map(p => {
      const d = PASSIVES[p.id];
      return h('div', { class: 'kit-piece' }, img(spriteURL(d.icon)), h('div', {}, h('b', {}, d.name), ' · ', p.level + '/' + d.maxLevel,
        h('div', { class: 'pair' }, d.short + ' per level')));
    })),
    cue ? h('div', { class: 'pause-note' }, glyph('music'), ' Now playing · ', cue.piece, ' · ', cue.composer) : null,
    h('div', { class: 'pause-stats' }, stats.map(([k, v]) => h('div', {}, h('span', {}, k), h('b', {}, v)))),
  ];
}

/** Pages are built on demand. No timers or live references in the game loop. */
export function pauseBook(run: Run) {
  const content = h('div', { class: 'panel-body pause-page', 'data-nav': '', tabindex: '0', role: 'region' });
  const tabs = h('div', { class: 'pause-tabs' });
  const pages = { recipe: recipePage, foes: foesPage, gear: equipmentPage };
  function open(id: Page) {
    for (const tab of tabs.children) tab.setAttribute('aria-pressed', String((tab as HTMLElement).dataset.page === id));
    content.replaceChildren(...pages[id](run).filter((n): n is NonNullable<typeof n> => !!n));
    content.setAttribute('aria-label', tabs.querySelector('[aria-pressed="true"]')?.textContent ?? '');
    content.scrollTop = 0;
  }
  const add = (id: Page, name: string, art: Node) => {
    tabs.append(h('button', { type: 'button', class: 'tab', 'data-nav': '', 'data-page': id,
      onClick: () => { audio.sfx('ui_click'); open(id); } }, art, name));
  };
  if (run.recipe) {
    add('recipe', 'Recipe', glyph('book'));
    add('foes', 'Enemies', img(spriteIconURL(ENEMIES[run.recipe.intruders[0].enemy].sprite)));
  }
  add('gear', 'Chef & kit', img(spriteURL(run.weapons[0].def.icon)));
  open(run.recipe ? 'recipe' : 'gear');
  return [tabs, content];
}
