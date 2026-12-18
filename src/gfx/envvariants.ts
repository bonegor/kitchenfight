/**
 * Environment VARIANTS for Il Menù: each dish plays in one of the four base environments
 * (kitchen / trattoria / streets / foodcourt) with its own light and a little extra decor
 * and a bespoke cooking station. A variant is a wrapper StageEnv registered as '<env>:<dishId>':
 * matching footprints with local glazes, light and a few decor props per chunk (no
 * colliders, so the spawn area and paths stay exactly as in the base environment).
 */
import { STAGE_ENVS, registerStageEnv, type StageEnv, type PropPlacement, type PropLight } from './stageenv';
import { spriteSpec } from './sprites';
import { LOCAL_PAVEMENTS } from './art/pavements';
import type { StageDef, StageVariant } from '../game/stages';

/** Decor sets: [sprite, weight, layer, breakable hp?, debris?] — all existing props. */
type Decor = [string, number, 'floor' | 'sorted' | 'overhead', number?, string?];
const DECOR: Record<NonNullable<StageVariant['decor']>, Decor[]> = {
  // Pomodoro: morning sun through the windows, basil on the sills (the base kitchen has a sun patch in about one chunk in three)
  morning: [['prop.kitchen.sunpatch', 2.2, 'floor'], ['prop.common.basil_pot', 1.4, 'sorted'], ['prop.common.puddle_small', 0.6, 'floor']],
  // Ragù: a Bolognese dining room, candles lit for the afternoon, sauce on the floor
  bologna: [['prop.trattoria.candelabra', 1.2, 'sorted', 2, 'glass'], ['prop.trattoria.amphora', 1.2, 'sorted', 2, 'wood'], ['prop.trattoria.bread_basket', 1, 'sorted', 2, 'straw'], ['prop.kitchen.sauce_b', 1.2, 'floor']],
  tomatoes: [['prop.common.crate_tomato', 2, 'sorted', 2, 'tomato'], ['prop.kitchen.sauce_a', 1.5, 'floor'], ['prop.kitchen.sauce_b', 1, 'floor'], ['prop.kitchen.basil_leaves', 1.2, 'floor']],
  basil: [['prop.common.basil_pot', 2, 'sorted'], ['prop.kitchen.basil_leaves', 2, 'floor'], ['prop.streets.leaves', 1, 'floor']],
  lemons: [['prop.common.crate_lemon', 2, 'sorted', 2, 'wood'], ['prop.trattoria.flower_vase', 1.2, 'sorted', 1, 'glass'], ['prop.trattoria.petals', 1.5, 'floor']],
  sea: [['prop.common.crate_lemon', 1.5, 'sorted', 2, 'wood'], ['prop.common.puddle', 1.5, 'floor'], ['prop.common.puddle_small', 1.5, 'floor'], ['prop.streets.petals', 0.6, 'floor']],
  osteria: [['prop.trattoria.wine_crate', 1.6, 'sorted', 2, 'glass'], ['prop.trattoria.wine_stain', 1.5, 'floor'], ['prop.trattoria.crumbs', 1, 'floor'], ['prop.trattoria.napkin_drop', 0.8, 'floor']],
  embers: [['prop.common.crate_tomato', 1.5, 'sorted', 2, 'tomato'], ['prop.kitchen.peels', 1.4, 'floor'], ['prop.kitchen.sauce_b', 1, 'floor'], ['prop.common.crumbs', 1, 'floor']],
  // Carbonara: the larder, wheels of cheese and stacked crates (both rare in the base kitchen)
  pantry: [['prop.kitchen.parmigiano', 1.5, 'sorted'], ['prop.common.crate_stack', 1, 'sorted', 3, 'wood'], ['prop.kitchen.flour_a', 1.2, 'floor']],
  // Diavola: a hot night outside the pizzeria, tomato crates, chilli-oil and sauce stains on the cobbles
  diavola: [['prop.common.crate_tomato', 1.4, 'sorted', 2, 'tomato'], ['prop.streets.oil', 1.4, 'floor'], ['prop.kitchen.sauce_b', 1.2, 'floor'], ['prop.common.barrel', 0.7, 'sorted', 3, 'wood']],
  // Cannoli: a Palermo pasticceria at Carnival: dessert carts, Sicilian lemons, flowers, petals
  pasticceria: [['prop.trattoria.dessert_cart', 1.6, 'sorted', 2, 'wood'], ['prop.common.crate_lemon', 1, 'sorted', 2, 'wood'], ['prop.trattoria.flower_vase', 1, 'sorted', 1, 'glass'], ['prop.trattoria.petals', 1.3, 'floor']],
  treviso: [['prop.trattoria.espresso', 1.8, 'sorted', 2, 'glass'], ['prop.trattoria.candelabra', 1.2, 'sorted', 2, 'glass'], ['prop.trattoria.dessert_cart', 1, 'sorted', 2, 'wood'], ['prop.trattoria.crumbs', 1, 'floor']],
  // Panettone: a Milanese bakery on Christmas Eve: flour on the floor, sacks, strings of lights overhead
  natale: [['prop.kitchen.flour_a', 1.4, 'floor'], ['prop.kitchen.flour_b', 1.2, 'floor'], ['prop.kitchen.sacks', 0.8, 'sorted'], ['prop.streets.festoon_0', 0.7, 'overhead'], ['prop.streets.festoon_1', 0.7, 'overhead']],
};
/** Decor that is a light where the base environment places it lights the dark the same way here. */
const DECOR_LIGHT: Record<string, PropLight> = {
  'prop.trattoria.candelabra': { r: 190, color: '#ffb35a', intensity: 0.9, flicker: 0.45, oy: -118 },
  'prop.streets.festoon_0': { r: 300, color: '#ffc874', intensity: 0.85, flicker: 0.08, oy: 0 },
  'prop.streets.festoon_1': { r: 300, color: '#ffc874', intensity: 0.85, flicker: 0.08, oy: 0 },
};

function pick(list: Decor[], r: number): Decor {
  const tot = list.reduce((a, d) => a + d[1], 0);
  let x = r * tot;
  for (const d of list) {
    x -= d[1];
    if (x <= 0) return d;
  }
  return list[list.length - 1];
}

const TROLLEYS = ['dessert_cart', 'vini', 'cassata', 'formaggi'].map(id => 'prop.trattoria.' + id);
const BAKERY = 'prop.forno.bakery';
const VERDE = 'prop.forno.verde';
const FLOORS = new Set(['carbonara', 'amatriciana', 'panettone', ...LOCAL_PAVEMENTS]);

export function floorPrefix(st: StageDef): string {
  return 'tile.' + (FLOORS.has(st.id) ? st.id : st.env) + '.';
}

/** A variant borrows props from other environments. Cache those before the first frame too. */
export function variantSprites(st: StageDef): string[] {
  const key = st.variant?.decor;
  const ovens = st.env !== 'kitchen' ? [] : [st.id === 'panettone' ? BAKERY : VERDE];
  return key ? ['prop.dish.' + st.id, ...ovens, ...DECOR[key].map(([sprite]) => sprite)] : [];
}

// Stations occupy a single clear patch in the starting view. Further out they
// turn up every few rooms, never in the middle of a base counter or wall.
const STATION_FX: Record<string, PropPlacement['fx']> = {
  pomodoro: { kind: 'steam', ox: -14, oy: -81 },
  ragu: { kind: 'steam', ox: -10, oy: -96, rate: 1.5 },
  tiramisu: { kind: 'steam', ox: -45, oy: -125, rate: 0.62 },
  pesto: { kind: 'leaves', ox: -23, oy: -98, rate: 0.45 },
  vongole: { kind: 'drip', ox: 41, oy: -24, rate: 0.65 },
};

// The first station should be in shot even on a narrow phone. The base layouts
// reserve a square around the chef for movement, but may put lamps, baskets
// and breakables there. Keep those, with their drops, wherever possible.
const START_POINTS = [
  [161, 168], [130, 152], [171, 137], [112, 195], [168, 205], [93, 150],
  [143, 226], [98, 229], [62, 207], [207, 165], [20, 200],
];

function overlaps(p: PropPlacement, x: number, y: number, w: number, h: number): boolean {
  if (p.layer === 'floor' || p.layer === 'overhead') return false;
  const s = spriteSpec(p.sprite);
  if (!s) return false;
  const ax = s.ax ?? s.w / 2;
  const left = p.x - (p.flip ? s.w - ax : ax);
  const top = p.y - (s.ay ?? s.h / 2);
  return left < x + w && left + s.w > x - w && top < y + 9 && top + s.h > y - h;
}

function placeStation(out: PropPlacement[], id: string, cx: number, cy: number, cs: number, rnd: () => number) {
  const start = cx === 0 && cy === 0;
  if (!start && (((cx === 0 || cx === -1) && (cy === 0 || cy === -1)) || rnd() > 0.4)) return;
  const sprite = 'prop.dish.' + id;
  if (!spriteSpec(sprite)) return;
  const candidates = start ? START_POINTS : Array.from({ length: 10 }, () => [
    (cx + 0.14 + 0.72 * rnd()) * cs, (cy + 0.2 + 0.67 * rnd()) * cs,
  ]);
  let best: { x: number; y: number; cost: number; move: PropPlacement[] } | undefined;
  for (const [x, y] of candidates) {
    const move = out.filter(p => overlaps(p, x, y, 61, 136));
    if (move.length && (!start || move.some(p => p.collider))) continue;
    const cost = move.reduce((n, p) => n + (p.breakable ? 4 : 1), 0);
    if (!best || cost < best.cost) best = { x, y, cost, move };
    if (!cost) break;
  }
  if (!best) return;
  const { x, y, move } = best;
  const station: PropPlacement = { x, y, sprite, fx: STATION_FX[id] };
  if (id === 'panettone' || id === 'margherita' || id === 'cannoli') {
    station.light = { r: 138, color: '#ffc467', oy: -84, intensity: 0.6, flicker: 0.08 };
  }
  out.push(station);
  // Only for a crowded starting room. Search a small deterministic grid for
  // a clear spot, never moving a collider or changing another chunk's RNG.
  for (const p of move) {
    const s = spriteSpec(p.sprite)!;
    const hw = Math.max(s.ax ?? 0, s.w - (s.ax ?? s.w / 2));
    const h = s.ay ?? s.h / 2;
    const ox = p.x, oy = p.y;
    let dist = Infinity;
    for (let tx = hw + 12; tx < cs - hw - 12; tx += 48) {
      for (let ty = h + 8; ty < cs - 28; ty += 48) {
        const d = (tx - ox) ** 2 + (ty - oy) ** 2;
        if (d >= dist || (tx < 140 && ty < 140) || out.some(q => q !== p && overlaps(q, tx, ty, hw, h))) continue;
        dist = d;
        p.x = tx;
        p.y = ty;
      }
    }
    if (!Number.isFinite(dist)) out.splice(out.indexOf(p), 1);
  }
}

/**
 * Would decor standing at (x, y) stick in or through this base prop? True within 24 units of its collider
 * (a crate in the oven wall, a basil pot on the fountain rim) and, for decor that stands up, anywhere inside
 * the picture of a y-sorted prop from its top down to its foot (a crate through a market stall or a café table).
 */
function embedded(p: PropPlacement, x: number, y: number, upright: boolean): boolean {
  const c = p.collider;
  if (c) {
    const dx = x - p.x - (c.ox ?? 0), dy = y - p.y - (c.oy ?? 0);
    if (c.kind === 'circle' ? dx * dx + dy * dy < (c.r + 24) ** 2 : Math.abs(dx) < c.w / 2 + 24 && Math.abs(dy) < c.h / 2 + 24) return true;
  }
  if (!upright || (p.layer && p.layer !== 'sorted')) return false;
  const s = spriteSpec(p.sprite);
  if (!s) return false;
  const ax = s.ax ?? s.w / 2;
  const left = p.x - (p.flip ? s.w - ax : ax);
  return x > left && x < left + s.w && y > p.y - (s.ay ?? s.h / 2) && y < p.y + 8;
}

function makeVariant(base: StageEnv, st: StageDef): StageEnv {
  const v = st.variant!;
  const localFloor = FLOORS.has(st.id) ? floorPrefix(st) : undefined;
  // Offset large inlaid designs from the chef's spawn. They can be seen
  // immediately without putting the chef directly on a patterned centre.
  const shift = st.id === 'pesto' || st.id === 'margherita' || st.id === 'vongole';
  const basePrefix = 'tile.' + base.id + '.';
  const decor = v.decor ? DECOR[v.decor].filter((d) => STAGE_ENVS[base.id] && d[0]) : [];
  return {
    id: `${base.id}:${st.id}`,
    tileSize: base.tileSize,
    tile: localFloor
      ? (tx, ty) => base.tile(tx + (shift ? 1 : 0), ty + (shift ? 1 : 0)).replace(basePrefix, localFloor)
      : (tx, ty) => base.tile(tx, ty),
    chunkSize: base.chunkSize,
    populate(cx, cy, rnd) {
      const out: PropPlacement[] = base.populate(cx, cy, rnd);
      if (base.id === 'kitchen') {
        for (const p of out) {
          if (p.sprite !== 'prop.kitchen.oven') continue;
          if (st.id === 'panettone') p.sprite = BAKERY;
          else if ((cx + st.num) % 2 === 0) p.sprite = VERDE;
        }
      }
      if (!decor.length) return out;
      const cs = base.chunkSize;
      const nb = out.length; // the base props come first
      // decor left out because it stuck in a base prop: it still keeps the later decor at a distance and takes
      // its random numbers, so everything else in the chunk stays exactly where it was
      const dropped: [number, number][] = [];
      const n = 2 + Math.floor(rnd() * 3);
      for (let i = 0; i < n; i++) {
        const x = (cx + 0.08 + rnd() * 0.84) * cs;
        const y = (cy + 0.08 + rnd() * 0.84) * cs;
        const d = pick(decor, rnd());
        // keep clear of the base props (and of the spawn spot for anything solid-looking)
        if (out.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 56 * 56)) continue;
        if (dropped.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < 56 * 56)) continue;
        if (d[2] === 'sorted' && Math.abs(x) < 120 && Math.abs(y) < 120) continue;
        const flip = rnd() < 0.5;
        // that distance is between anchor points: a counter, the oven, a stall or the fountain reaches further
        let stuck = false;
        for (let j = 0; j < nb && !stuck; j++) stuck = embedded(out[j], x, y, d[2] === 'sorted');
        if (stuck) {
          dropped.push([x, y]);
          continue;
        }
        const p: PropPlacement = { sprite: d[0], x, y, flip };
        if (d[2] !== 'sorted') p.layer = d[2];
        if (d[3]) p.breakable = { hp: d[3], debris: d[4] ?? 'wood' };
        if (DECOR_LIGHT[d[0]]) p.light = { ...DECOR_LIGHT[d[0]] };
        out.push(p);
      }
      if (base.id === 'trattoria') {
        // Neighbouring rooms meet at the chef. Give the four corners a
        // different trolley each, retaining the cart's breakable state.
        let cart = (cx & 1) + 2 * (cy & 1) + st.num;
        for (const p of out) if (p.sprite === TROLLEYS[0]) p.sprite = TROLLEYS[cart++ % TROLLEYS.length];
      }
      placeStation(out, st.id, cx, cy, cs, rnd);
      return out;
    },
    ambient: {
      ...base.ambient,
      ...(v.tint !== undefined ? { tint: v.tint } : {}),
      ...(v.darkness !== undefined ? { darkness: v.darkness } : {}),
      ...(v.darkColor !== undefined ? { darkColor: v.darkColor } : {}),
      ...(v.vignette !== undefined ? { vignette: v.vignette } : {}),
      ...(v.particles !== undefined ? { particles: v.particles } : {}),
    },
  };
}

/**
 * The environment a stage plays in: its variant wrapper ('<env>:<dishId>', built and
 * registered on first use) or the base environment.
 */
export function envForStage(st: StageDef): StageEnv | undefined {
  const base = STAGE_ENVS[st.env];
  if (!base) return undefined;
  if (!st.variant) return base;
  const id = `${st.env}:${st.id}`;
  let env = STAGE_ENVS[id];
  if (!env) {
    env = makeVariant(base, st);
    registerStageEnv(env);
  }
  return env;
}
