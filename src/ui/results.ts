import type { Run } from '../game/run';
import { ENEMIES } from '../game/enemies';
import { ENCOUNTERS } from '../game/bosses/encounters';
import { extraReason } from '../game/sightings';
import { dodgeTip } from '../game/tactics';
import { intruderIn } from '../game/recipes';
import { formatTime } from '../core/math';
import { spriteURL, spriteIconURL } from '../gfx/sprites';
import { dishPainting, glyph, portrait } from './art';
import { h, img } from './dom';
import { audio } from '../audio/audio';
import { stampCard } from './stamps';
import { SWEETS } from '../game/stages';

type Unlock = { icon: string; text: string };

function ending(run: Run, victory: boolean, retired: boolean) {
  if (run.stage.tasting) return 'Assaggio · Coins saved. Play the full service for stars and unlocks.';
  if (run.stage.sweet && victory)
    return run.firstWinBonus ? 'New stamp! First win bonus earned.' : 'Dessert served again. Coins saved.';
  if (retired) return 'You left the kitchen. Your coins are safe.';
  if (victory) return run.recipeComplete ? 'A complete dish and the final boss defeated!' : 'Final boss defeated! Find every ingredient for a star.';
  const damage = run.lastDamageSource;
  const [type, source] = damage.split(':');
  if (type === 'area') return 'A spill caught you. Move out of the puddles to stop taking damage.';
  if (type === 'shot') return 'Hit by a flying ingredient. A full plate clears nearby shots.';
  if (type === 'danger') return 'Caught in a marked area. Dodge before the circle fills.';
  const foe = ENEMIES[source ?? type];
  return foe ? 'Stopped by ' + foe.name + '.' : 'The intruders took over the kitchen.';
}

function recipeRecap(run: Run, cook?: () => void) {
  const recipe = run.recipe!;
  const remaining = recipe.ingredients.find((_,i) => !run.recipeGot[i]);
  return h('div', { class: 'report-dish' },
    cook ? h('button', { type: 'button', 'data-nav': '', class: 'report-cover', onclick: cook, 'aria-label': 'Recipe card · ' + recipe.it },
      dishPainting(recipe.id, recipe.it), h('span', { class: 'report-open' }, glyph('book'), 'Recipe')) : dishPainting(recipe.id, recipe.it),
    h('div', { class: 'report-recipe' },
      h('div', { class: 'report-kicker' }, run.recipeComplete ? glyph(run.stage.tasting || run.stage.sweet ? 'check' : 'star') : glyph('book'),
        run.recipeComplete ? 'Ricetta completa!' : run.ingredientsGot() + '/' + recipe.ingredients.length + ' ingredients'),
      h('h3', {}, recipe.it),
      h('div', { class: 'report-ings' }, recipe.ingredients.map((ing,i) => {
        const got = run.recipeGot[i];
        const label = ing.it + (got ? ' collected' : ' missed');
        return h('span', { class: got ? 'got' : '', title: label }, img(spriteURL(ing.sprite), '', label), got && glyph('check'));
      })),
      h('div', { class: 'report-advice' }, remaining
        ? h('span', {}, h('b', {}, 'Next · ' + remaining.it + ' '), remaining.step) : recipe.finished)),
  );
}

function totals(run: Run, high: boolean) {
  const item = (name: string, value: string, cls = '') => h('div', { class: cls }, h('strong', {}, value), h('span', {}, name));
  return h('div', { class: 'report-totals' },
    item(high ? 'New record!' : 'Time', formatTime(run.time), high ? 'record' : ''),
    item('Level', String(run.level)), item('Defeated', run.kills.toLocaleString()),
    item('Servizio!', String(run.service.count)), item('Coins', '+' + run.coins.toLocaleString(), 'earnings'));
}

function coinLine(r: Run) {
  const part = (label: string, value: number) => h('span', {}, label, ' ', h('b', {}, '+' + value.toLocaleString()));
  return h('div', { class: 'report-coins' }, img(spriteURL('icon.coin')),
    part('In play', r.coins - r.tips - r.firstWinBonus),
    r.tips > 0 && part('Tips', r.tips),
    r.firstWinBonus > 0 && part('First win', r.firstWinBonus));
}

function recap(run: Run, unlocks: Unlock[], high: boolean, cook?: () => void, offer?: HTMLElement) {
  const id = run.lastAttacker || run.lastDamageSource.split(':').pop()!;
  const attacker = ENEMIES[id];
  const advice = ENCOUNTERS[run.stage.recipe]?.[id]?.lesson ?? intruderIn(run.director.order, id)?.line ?? extraReason(id);
  return [
    recipeRecap(run, cook),
    run.stage.sweet && run.state === 'victory' ? h('div', { class: 'report-stamps' },
      h('span', {}, 'Piccoli dolci', h('small', {}, SWEETS.filter(s => run.save.records[s.id]?.wins).length + ' / ' + SWEETS.length + ' stamps')),
      stampCard(run.save, run.firstWinBonus ? run.stage.id : undefined)) : offer ?? null,
    totals(run, high),
    coinLine(run),
    run.state === 'dead' && run.lastDamageSource && attacker
      ? h('div', { class: 'report-lesson' }, img(spriteIconURL(attacker.sprite)),
        h('div', {}, h('b', {}, attacker.name), h('span', {}, advice),
          h('div', { class: 'duel-tip' }, dodgeTip(attacker)))) : null,
    unlocks.length ? h('div', { class: 'report-unlocks' }, unlocks.slice(0, 2).map(u =>
      h('div', { class: 'report-unlock' }, img(spriteIconURL(u.icon)), h('span', {}, u.text)))) : null,
  ];
}

/** A long first service can earn a dozen medals and orders. Keep the two
 * main announcements on the receipt and pin the full list to its header. */
function rewards(unlocks: Unlock[]) {
  return h('div', { class: 'report-unlocks report-rewards', role: 'list' }, unlocks.map(u => {
    const [label, ...lines] = u.text.split(' · ');
    return h('div', { class: 'report-unlock', role: 'listitem' }, img(spriteIconURL(u.icon)),
      h('div', {}, h('b', {}, label), lines.join(' · ')));
  }));
}

function analysis(run: Run) {
  const rows = run.weapons.map(w => ({
    icon: w.def.icon, name: w.def.name, level: w.def.evolution ? '★' : String(w.level),
    damage: w.damageDealt, kills: w.kills, start: w.acquired,
  }));
  const s = run.service;
  if (s.count && run.recipe) rows.push({
    icon: run.recipe.sprite, name: 'Servizio!', level: '—', damage: s.damage, kills: s.kills, start: s.first,
  });
  rows.sort((a,b) => b.damage - a.damage);
  const max = Math.max(1, rows[0]?.damage ?? 0);
  return [
    h('div', { class: 'report-performance' },
      h('span', {}, portrait(run.char.id, run.char.name), run.char.name + ' · Lv ' + run.level),
      h('span', {}, glyph('heart'), Math.round(run.damageTaken).toLocaleString() + ' taken'),
      h('span', {}, glyph('cup'), run.evolutionsDone.length + (run.evolutionsDone.length === 1 ? ' evolution' : ' evolutions'))),
    h('table', { class: 'report-table' },
      h('thead', {}, h('tr', {}, ['Weapon', 'Lv', 'Damage', 'Kills', 'DPS'].map(t => h('th', {}, t)))),
      h('tbody', {}, rows.map(w => h('tr', {},
        h('td', {}, h('div', { class: 'report-weapon' }, img(spriteURL(w.icon)), h('span', {}, w.name))),
        h('td', {}, w.level),
        h('td', {}, h('div', { class: 'report-damage' }, Math.round(w.damage).toLocaleString(),
          h('i', { style: { width: w.damage * 100 / max + '%' } }))),
        h('td', {}, w.kills.toLocaleString()), h('td', {}, (w.damage / Math.max(1, run.time - w.start)).toFixed(1)))))),
    h('div', { class: 'report-legend' }, 'DPS measures damage per second since you acquired each weapon.'),
  ];
}

/** A short shower of paper slips behind the receipt. The middle stays
 * clear, regardless of the viewport or how many medals have been earned. */
function confetti() {
  const slips = Array.from({length: 36}, (_,i) => {
    const side = i % 2 ? 'right' : 'left';
    const pos = (i * 13 + 5) % 31;
    const piece = h('i', { style: {
      [side]: pos + '%',
      animationDelay: 0.036 * ((19 * i) % 29) + 's',
      animationDuration: (1.72 + (i % 7) * 0.21) + 's',
    } });
    piece.style.setProperty('--drift', (i % 2 ? -1 : 1) * (12 + pos * 2.4) + 'px');
    return piece;
  });
  return h('div', { class: 'report-confetti', 'aria-hidden': 'true' }, slips);
}

/** Results use the frozen combat numbers, so visiting the pantry from here
 * never commits a second time or changes what the player earned. */
export function reportSheet(run: Run, victory: boolean, retired: boolean, unlocks: Unlock[], high: boolean, actions: HTMLElement, cook?: () => void, offer?: HTMLElement, canSave = true) {
  const body = h('div', { class: 'report-body scroll', 'data-nav-scroll': '', 'data-nav': '', role:'region', tabindex: '0' });
  const button = (id: string, text: string) => h('button', { type:'button', 'data-nav':'', 'data-report':id }, text);
  const summary = button('summary','Summary');
  const stats = button('stats','Damage');
  const earned = button('rewards', 'Rewards');
  earned.append(h('span', { class: 'reward-count' }, unlocks.length));
  const tabs = unlocks.length ? [summary, stats, earned] : [summary, stats];
  const select = (tab: HTMLButtonElement) => {
    for (const t of tabs) t.setAttribute('aria-pressed', String(t === tab));
    body.setAttribute('aria-label', tab === stats ? 'Weapon statistics' : tab === earned ? 'New rewards' : 'Service summary');
    const children = tab === stats ? analysis(run) : tab === earned ? [rewards(unlocks)] : recap(run, unlocks, high, cook, offer);
    body.replaceChildren(...children.filter(e => e != null));
    body.scrollTop = 0;
  };
  for (const t of tabs) t.addEventListener('click', () => { audio.sfx('ui_click'); select(t); });
  select(summary);
  return h('div', { class: 'screen dim results' + (victory ? ' victory' : '') },
    victory && run.save.settings.shake && run.save.settings.flashes && confetti(),
    h('div', { class: 'paper report-sheet' },
      h('div', { class: 'report-head' },
        h('div', { class: 'chef-seal' }, portrait(run.char.id, run.char.name),
          victory && h('span', { class: 'seal-ribbon' }, glyph('cup'))),
        h('h2', { class:'res-title' }, victory ? run.stage.sweet ? 'Servito!' : 'Vittoria!' : retired ? 'Fine servizio' : 'Mamma mia!'),
        h('div', { class: 'report-status' }, canSave ? ending(run,victory,retired) : 'Session only. Export your progress from the title before leaving.'),
        h('div', { class: 'report-tabs' }, tabs)),
      body, actions),
  );
}
