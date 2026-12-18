import type { Choice, ChestReward, Run } from '../game/run';
import { WEAPONS } from '../game/weapons';
import { PASSIVES } from '../game/passives';
import { spriteURL } from '../gfx/sprites';
import { glyph } from './art';
import { h, img } from './dom';

/** Show the matching item and whether this choice puts an evolution in reach.
 * When several recipes share a passive, prefer a weapon already in this kit. */
function pairing(run: Run, choice: Choice) {
  const weapon = choice.type === 'weapon';
  if (!weapon && choice.type !== 'passive') return null;
  const w = weapon ? WEAPONS[choice.id]
    : run.weapons.find(w => w.def.evolve?.passive === choice.id)?.def
      ?? Object.values(WEAPONS).find(w => w.evolve?.passive === choice.id);
  if (!w?.evolve) return null;
  const passive = PASSIVES[w.evolve.passive];
  const evolution = WEAPONS[w.evolve.into];
  const level = weapon ? choice.level : run.hasWeapon(w.id)?.level ?? 0;
  const partner = weapon ? passive : w;
  const matched = weapon ? run.passiveLevel(passive.id) > 0 : level > 0;
  const ready = matched && level >= w.maxLevel;
  const need = weapon ? 'Needs ' : 'Pairs with ';
  return h('span', { class: 'pairing' + (ready ? ' ready' : matched ? ' matched' : '') },
    h('span', { class: 'pair-condition' },
      matched && glyph('check'),
      ready ? 'Next basket' : matched ? 'In kit' : need,
      img(spriteURL(ready ? 'pickup.chest' : partner.icon)),
      !ready && partner.name),
    h('span', { class: 'pair-reward' }, glyph('next'), evolution.name));
}

export function choiceCard(run: Run, c: Choice, index: number) {
  const weapon = c.type === 'weapon';
  const gear = weapon || c.type === 'passive';
  const d = weapon ? WEAPONS[c.id] : c.type === 'passive' ? PASSIVES[c.id] : null;
  const coin = c.type === 'coins';
  const name = d ? d.name : coin ? 'Mancia' : 'Pranzo della Nonna';
  const icon = d ? d.icon : coin ? 'icon.coin' : 'pickup.lasagna';
  const cap = d?.maxLevel ?? 0;
  const kind = gear ? (weapon ? 'Weapon' : 'Passive') : (coin ? 'Tip' : 'Heal');
  const desc = weapon ? (c.isNew ? WEAPONS[c.id].desc : WEAPONS[c.id].levels[c.level - 2]?.text ?? WEAPONS[c.id].desc)
    : d ? (c.isNew ? d.desc : 'Increase this bonus by another rank.')
    : coin ? '+' + run.coinsFor(25) + ' coins for your pantry.' : 'Recover 30 HP.';
  const rank = c.isNew ? 'New' : c.level === cap ? 'Max' : 'Lv ' + c.level;
  return h('button', { type: 'button', class: 'paper choice ' + c.type, 'data-nav': '', 'data-choice': index + 1,
      'aria-keyshortcuts': String(index + 1), 'data-nav-default': index === 0 },
    h('span', { class: 'card-type' }, kind, gear && h('b', {}, rank)),
    h('span', { class: 'ico' }, img(spriteURL(icon))),
    h('span', { class: 'card-info' },
      h('span', { class: 'nm' }, name),
      gear && h('span', { class: 'rank' },
        h('span', { class: 'pips', 'aria-label': 'Level ' + c.level + ' of ' + cap },
          Array.from({length: cap}, (_,i) => h('i', { class: i < c.level - 1 ? 'on' : i === c.level - 1 ? 'up' : '' }))),
        c.type === 'passive' && h('b', {}, PASSIVES[c.id].short)),
      h('span', { class: 'desc' }, desc)),
    pairing(run, c),
    h('span', { class: 'select-key', 'aria-hidden': 'true' }, index + 1),
  );
}

/** Combine repeated upgrades and coin drops, so a five-reward basket never
 * hides the evolution or the continue button on a narrow phone. */
export function basketCards(rewards: ChestReward[]) {
  const items = new Map<string, ChestReward>();
  for (const r of rewards) {
    const prev = items.get(r.id);
    if (r.kind === 'coins') items.set(r.id, { ...r, amount: (prev?.amount ?? 0) + (r.amount ?? 0) });
    else items.set(r.id, r);
  }
  return [...items.values()].map(r => {
    const evo = r.kind === 'evolution';
    const coin = r.kind === 'coins';
    const def = coin ? null : WEAPONS[r.id] ?? PASSIVES[r.id];
    const label = coin ? '+' + r.amount + ' coins' : def!.name;
    const sub = evo ? 'Evoluzione!' : coin ? 'Mancia' : 'Level ' + r.level;
    const card = h('div', { class: 'chest-item' + (evo ? ' evo' : coin ? ' cash' : '') },
      img(spriteURL(def?.icon ?? 'icon.coin')),
      h('div', {}, h('span', {}, sub), h('strong', { class: 'nm' }, label),
        evo && h('p', {}, WEAPONS[r.id].desc)));
    return { card, evo };
  });
}
