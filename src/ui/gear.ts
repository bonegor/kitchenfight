/** The cabinet stays readable before the first full service. Green checks
 * are earned in the campaign. Practice and previews never set them. */
import type { Settings } from '../core/save';
import { spriteURL } from '../gfx/sprites';
import { PASSIVES } from '../game/passives';
import { WEAPONS, type WeaponDef } from '../game/weapons';
import { applyMod, baseStats, type PassiveDef } from '../game/types';
import { gearPicture, pairFor } from '../game/practice';
import { h, img } from './dom';
import { glyph } from './art';

export type GearTab = 'weapons' | 'passives';
type Gear = WeaponDef | PassiveDef;
type Open = (tab: GearTab, id: string) => void;

const notes: Record<string, string> = {
  mattarello: 'Keep the crowd on one side. Extra swings alternate left and right.',
  mattarello_nonna: 'Step inside the pack as the pin swings round, then slip through the gap.',
  ciabatta: 'Move sideways after the throw to sweep a fresh path on the return.',
  ira_nonna: 'Slip through the group as the slippers stun the front row.',
  coltelli: 'Face a clear lane before each volley. Keep moving along that line.',
  mille_coltelli: 'Turn as you run to sweep the stream of knives across the crowd.',
  olive: 'Edge towards a target to make it the next one in line.',
  olive_oro: 'Line up a row, then lead the survivors back through the oil.',
  forchette: 'Walk beside a crowd so the forks pass through it. Watch the gap between orbits.',
  tridente: 'Keep the ring on the front line. Anything inside the tines is too close.',
  pizza: 'Leave room for the dough to come back down. It travels to one side as it rises.',
  pizza_celeste: 'Pull the crowd into a tight group so each landing catches several foes.',
  rotella: 'Lead enemies towards the edge of the screen to catch the rebound.',
  ruota_fortuna: 'Circle a tight pack. Each rebound gives the wheels another shot at a critical hit.',
  peperoncino: 'Circle the flames to keep enemies walking across them.',
  inferno: 'Keep moving to lay a trail. Loop around and make the crowd cross it twice.',
  moka: 'Build a tight group while the pressure rises. Let the pot land in the middle.',
  moka_turbo: 'Leave a ring of targets around the first blast for the smaller pots.',
  spaghetti: 'Aim for a tightly spaced line. Each link needs a neighbour to reach the next one.',
  cacio_pepe: 'Skirt the crowd so the spinning pasta can drag targets together.',
  vesuvio: 'Let the crowd bunch up under the falling stones. Your own blasts are safe.',
  pompei: 'Circle back across the craters to draw the next wave through the fire.',
  forma: 'Face a long row before the wheel rolls. It can flatten every target in its path.',
  forma_oro: 'Bring the crowd together so each wheel can hit several targets on one pass.',
  basilico: 'Stay close enough for the leaves to find targets while you dodge.',
  pesto: 'Move around the green pools. Let the next wave cross the pesto.',
  forno: 'Brush the edge of a group with the rim. Keep some space between you and the middle.',
  forno_legna: 'Bring the pack just inside the ring, then back away while the flames keep burning.',
};

function badge(item: Gear, tab: GearTab, known: boolean) {
  const sub = tab === 'passives' ? 'Passive' : 'evolution' in item && item.evolution ? 'Evolution' : 'Weapon';
  return h(
    'header',
    { class: 'gear-heading' },
    img(spriteURL(item.icon)),
    h('div', {}, h('span', {}, sub, item.maxLevel > 1 ? ' · ' + item.maxLevel + ' levels' : ''), h('h3', {}, item.name)),
    h(
      'small',
      { class: known ? 'found' : '', title: known ? 'Collected in full service' : 'Collect this in a full service to earn a check.' },
      known ? glyph('check') : null,
      known ? 'Collected' : 'Preview',
    ),
  );
}

export function gearIndexItem(tab: GearTab, item: Gear, known: boolean, selected: boolean) {
  const evo = tab === 'weapons' && 'evolution' in item && item.evolution;
  return h(
    'button',
    {
      type: 'button',
      class: 'coll-item gear-item' + (evo ? ' is-evo' : '') + (known ? ' found' : ''),
      title: item.name,
      'aria-label': item.name + (known ? ' · Collected' : ' · Preview'),
      'data-gear': item.id,
      'data-nav': '',
      'data-nav-default': selected,
    },
    img(spriteURL(item.icon)),
    known ? glyph('check') : null,
  );
}

function formula(item: Gear, weapon: WeaponDef, open: Open) {
  const { base, next, passive } = pairFor(weapon);
  const partner = PASSIVES[passive];
  const chip = (tab: GearTab, d: Gear, label: string) => {
    const text = [img(spriteURL(d.icon)), h('span', {}, h('small', {}, label), d.name)];
    return d === item
      ? h('div', { class: 'gear-chip active' }, ...text)
      : h('button', { class: 'gear-chip', type: 'button', 'data-nav': '', 'data-pair': d.id, onclick: () => open(tab, d.id) }, ...text);
  };
  return h(
    'section',
    { class: 'gear-recipe' },
    h('h4', {}, 'Evoluzione'),
    h(
      'div',
      { class: 'gear-equation' },
      chip('weapons', base, 'Lv ' + base.maxLevel),
      h('i', {}, '+'),
      chip('passives', partner, 'Any level'),
      glyph('next'),
      chip('weapons', next, 'Evolution'),
    ),
    h('p', {}, 'Max out the weapon and take its partner. Open a basket to evolve.'),
  );
}

function weaponPage(weapon: WeaponDef, settings: Settings, tryIt: (el: HTMLElement) => void) {
  const canvas = h('canvas', { 'aria-hidden': 'true', width: 800, height: 380 });
  requestAnimationFrame(() => {
    if (canvas.isConnected) gearPicture(canvas, weapon, settings);
  });
  const play = h(
    'button',
    { class: 'practice-peek', type: 'button', 'data-nav': '', 'aria-label': 'Practise with ' + weapon.name },
    canvas,
    h('span', {}, glyph('play'), 'Try it', h('small', {}, 'Free practice')),
  );
  play.addEventListener('click', () => tryIt(play));
  const stats = weapon.base;
  const stat = (value: string, label: string) => h('div', {}, h('b', {}, value), h('small', {}, label));
  return h(
    'section',
    { class: 'gear-body' },
    play,
    h(
      'div',
      { class: 'gear-notes' },
      h('p', {}, weapon.desc),
      h(
        'div',
        { class: 'gear-stats' },
        stat(String(stats.damage), 'Base damage'),
        stat(weapon.id === 'tridente' ? 'Always' : stats.cooldown + ' s', weapon.id === 'tridente' ? 'Orbit' : 'Cooldown'),
      ),
      h('div', { class: 'gear-tip' }, glyph('info'), h('span', {}, notes[weapon.id])),
    ),
  );
}

// These values use the same modifiers, including compounding, as Run.
function passivePage(d: PassiveDef) {
  const st = baseStats(),
    key = d.mods[0].stat;
  const name = {
    greed: 'Coin value',
    armor: 'Armor',
    cooldown: 'Cooldown',
    might: 'Might',
    growth: 'XP gain',
    magnet: 'Pickup range',
    duration: 'Duration',
    area: 'Area',
    moveSpeed: 'Move speed',
    speed: 'Shot speed',
    amount: 'Extra shots',
    recovery: 'Healing per second',
    maxHp: 'Max HP',
    luck: 'Luck',
    revival: 'Revivals',
    curse: 'Curse',
  }[key];
  const last = baseStats();
  for (const m of d.mods) applyMod(last, m, d.maxLevel);
  const ceiling = Math.max(last[key], st[key]);
  const levels = Array.from({ length: d.maxLevel }, (_, i) => {
    for (const m of d.mods) applyMod(st, m);
    const v = st[key];
    const value =
      key === 'maxHp'
        ? String(Math.round(v))
        : key === 'recovery'
          ? String(+v.toFixed(2))
          : key === 'armor' || key === 'amount'
            ? '+' + v
            : Math.round(v * 100) + '%';
    return h(
      'li',
      {},
      h('b', {}, value),
      h('i', { style: { height: Math.max(3, Math.round((70 * v) / ceiling)) + 'px' } }),
      h('small', {}, 'Lv ' + (i + 1)),
    );
  });
  return h(
    'section',
    { class: 'gear-body passive-body' },
    h('div', { class: 'gear-chart' }, h('b', {}, name), h('ol', {}, ...levels)),
    h(
      'div',
      { class: 'gear-notes' },
      h('p', {}, d.desc),
      h('strong', {}, d.short, ' per level'),
      h(
        'div',
        { class: 'gear-tip' },
        glyph('info'),
        h(
          'span',
          {},
          'Values start from a chef with no other bonuses. ',
          key === 'maxHp' ? 'Each level multiplies the previous health total.' : 'One level is enough to complete the pairing below.',
        ),
      ),
    ),
  );
}

export function gearPage(
  tab: GearTab,
  id: string,
  known: boolean,
  settings: Settings,
  open: Open,
  practice: (d: WeaponDef, el: HTMLElement) => void,
) {
  const d = tab === 'weapons' ? WEAPONS[id] : PASSIVES[id];
  const weapon = tab === 'weapons' ? WEAPONS[id] : Object.values(WEAPONS).find((w) => w.evolve?.passive === id)!;
  return h(
    'div',
    { class: 'gear-page' },
    badge(d, tab, known),
    tab === 'weapons' ? weaponPage(weapon, settings, (el) => practice(weapon, el)) : passivePage(PASSIVES[id]),
    formula(d, weapon, open),
  );
}
