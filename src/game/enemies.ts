/**
 * THE CRIMES — ingredient swaps, kitchen mishaps and food-court jokes.
 * See docs/RESEARCH.md for background. The director scales these base stats.
 */

export type BehaviorKind =
  | 'chase'
  | 'swarm'
  | 'charger'
  | 'ranged'
  | 'lobber'
  | 'hopper'
  | 'slither'
  | 'roller'
  | 'orbiter'
  | 'puddler'
  | 'kamikaze'
  | 'support'
  | 'strafe'
  | 'leaper'
  | 'summoner'
  | 'burster'
  | 'aura'
  | 'devourer'
  | 'ghost'
  | 'boss';

export interface EnemyInfo {
  /** the crime, short */
  crime: string;
  /** the house version and the joke behind the character */
  why: string;
  /** 1..5 */
  severity: number;
}

export interface BossDef {
  title: string;
  /** what it shouts on arrival */
  taunt: string;
  /** informational: whether a stage's final boss is decided by StageDef.finalBoss */
  final?: boolean;
  /** AI pattern id (ai.ts) */
  pattern: string;
}

export interface EnemyDef {
  id: string;
  name: string; // Italian enemy name
  en: string; // English gloss
  sprite: string;
  radius: number;
  hp: number;
  speed: number;
  damage: number;
  xp: number;
  behavior: BehaviorKind;
  params?: Record<string, any>;
  knockResist?: number;
  /** splat decal colour: red | cream | yellow | green | brown | orange | pink */
  color?: string;
  /** particle colour for juice */
  juice?: string;
  /** debris chunk sprite suffix (fx.chunk.<chunk>) */
  chunk?: string;
  flying?: boolean;
  scale?: number;
  shadow?: number;
  /** onion layers */
  layers?: number;
  boss?: BossDef;
  info: EnemyInfo;
  /** split on death */
  split?: { into: string; count: number };
  /**
   * A big, slow body (the frozen lasagne and its like): its touch may cost more of the chef's bar than an
   * ordinary walker's, because it can be seen coming and walked away from. See the hit-size rule in stages.ts.
   */
  heavy?: boolean;
}

/**
 * What an enemy's own shot does, as a share of its touch (ai.ts). A lobber's direct hit counts like any
 * other shot; the cloud its lob leaves ticks for LOB_CLOUD_DMG of the touch.
 */
export const SHOT_DMG: Partial<Record<BehaviorKind, number>> = { ranged: 0.5, burster: 0.7, lobber: 0.5 };
export const LOB_CLOUD_DMG = 0.2;
/** An elite hits this much harder than the plain crime (Run.spawnEnemy). */
export const ELITE_DMG = 1.5;
/** The garlic's aura: everything near it acts this much faster (walks, shoots, leaps). */
export const GARLIC_BUFF = 1.35;

/**
 * The devourer (La Pentola Unica) grows with every crime it swallows: ×scale in size up to maxScale,
 * ×hp in health, ×dmg in damage. Its touch does not grow (dmg 1): it is a heavy body, and a heavy
 * body needs five touches to bring down a chef with no pantry at any size (the hit-size rule in
 * stages.ts checks touchGrowth); a fed pot is wider and tougher, not harder-hitting.
 */
export const DEVOUR = { scale: 1.1, maxScale: 1.9, hp: 1.25, dmg: 1 };
/** A swarm pick spawns this many of its kind at once (min, max; Director.update). */
export const SWARM_CLUMP: [number, number] = [2, 3];
/**
 * How many heads one spawn pick of this enemy brings on average: the mean clump of a swarm type, else 1.
 * (The pieces an enemy splits into when it dies are not spawns: the mushy pasta counts as one.)
 */
export function meanClump(def: EnemyDef | undefined): number {
  return def?.behavior === 'swarm' ? (SWARM_CLUMP[0] + SWARM_CLUMP[1]) / 2 : 1;
}

/** Every enemy's walk speed is spread by ± this share when it spawns (Run.spawnEnemy); the speed caps in stages.ts leave room for it. */
export const SPEED_JITTER = 0.08;

/** The most a touch can grow after spawning: a fully fed devourer (DEVOUR.dmg a meal); 1 for everything else. */
export function touchGrowth(def: EnemyDef): number {
  if (def.behavior !== 'devourer') return 1;
  // it hunts while its scale is below maxScale, so the last meal may take it past the cap
  const meals = Math.ceil(Math.log(DEVOUR.maxScale) / Math.log(DEVOUR.scale) - 1e-9);
  return Math.pow(DEVOUR.dmg, meals);
}

export const ENEMIES: Record<string, EnemyDef> = {};
function E(d: EnemyDef) {
  ENEMIES[d.id] = d;
}

// ---------------------------------------------------------------------------
// Regular crimes (names, reasons and quotes from docs/RESEARCH.md)
// ---------------------------------------------------------------------------

E({
  id: 'spezzato', name: 'Lo Spezzaspaghetti', en: 'The Spaghetti-Snapper', sprite: 'enemy.spezzato',
  radius: 10, hp: 7, speed: 78, damage: 4, xp: 1, behavior: 'swarm', params: { wobble: 0.6 },
  color: 'yellow', juice: '#f3d27a', chunk: 'bread',
  info: { crime: "Snapping long pasta", why: "Feed the pasta into plenty of boiling water. As the submerged ends soften, gently ease the rest under with a fork or tongs. The long strands are much more fun to twirl.", severity: 4 },
});
E({
  id: 'ketchup', name: 'Spruzzatore Rosso', en: 'The Red Squirter', sprite: 'enemy.ketchup',
  radius: 14, hp: 13, speed: 52, damage: 6, xp: 2, behavior: 'ranged', params: { min: 150, max: 260, cd: 3.4, shot: 'proj.e_ketchup', shotSpeed: 140, count: 1, spread: 0, muzzle: [4.6, -35] },
  color: 'red', juice: '#d8231f', chunk: 'plastic',
  info: { crime: "Ketchup on pasta", why: "Sugar and vinegar make a fine condiment for fries. For our Pomodoro, soften garlic in olive oil, add crushed tomatoes and let them simmer until thick.", severity: 5 },
});
E({
  id: 'panna', name: 'Panna Invasora', en: 'Invading Cream', sprite: 'enemy.panna',
  radius: 15, hp: 16, speed: 46, damage: 7, xp: 2, behavior: 'puddler', params: { puddle: 'cream', interval: 2.4, r: 26, life: 5, slow: 0.35 },
  color: 'cream', juice: '#fff4dc', chunk: 'plastic',
  info: { crime: "Reaching for the cream carton", why: "A sauce can be creamy without added cream. Carbonara gets its silky texture from yolks and cheese. Cacio e pepe gets there with Pecorino and starchy pasta water.", severity: 5 },
});
E({
  id: 'forbici', name: 'Forbici Furiose', en: 'Furious Scissors', sprite: 'enemy.forbici',
  radius: 13, hp: 15, speed: 62, damage: 8, xp: 2, behavior: 'charger', params: { range: 230, windup: 0.65, dash: 360, dashTime: 0.42, cd: 2.2 },
  color: 'pink', juice: '#c9d3e0', chunk: 'glass',
  info: { crime: "Cutting the spaghetti", why: "Leave these strands long. Gather a few at a time against the side of your plate and twirl them around your fork.", severity: 4 },
});
E({
  id: 'scotta', name: 'Pasta Scotta', en: 'Mushy Pasta', sprite: 'enemy.scotta',
  radius: 16, hp: 20, speed: 58, damage: 6, xp: 2, behavior: 'hopper', params: { rest: 0.7, hop: 0.45, hopSpeed: 150, height: 18 },
  color: 'yellow', juice: '#f0dc9a', chunk: 'bread', split: { into: 'scotta_mini', count: 2 },
  info: { crime: "Overcooked pasta", why: "Al dente pasta still has a little bite. Taste a strand early and remember it will keep cooking as you toss it with the hot sauce.", severity: 4 },
});
E({
  id: 'scotta_mini', name: 'Lo Sciacquapasta', en: 'The Pasta-Rinser', sprite: 'enemy.scotta_mini',
  radius: 10, hp: 7, speed: 70, damage: 4, xp: 1, behavior: 'hopper', params: { rest: 0.45, hop: 0.35, hopSpeed: 170, height: 12 },
  color: 'yellow', juice: '#f0dc9a', chunk: 'bread',
  info: { crime: 'Rinsing cooked pasta', why: 'The starch on freshly drained pasta is what makes the sauce cling. Rinsing washes it away and chills the pasta — only pasta salad gets rinsed.', severity: 3 },
});
E({
  id: 'cipolla', name: 'Cipolla Clandestina', en: 'Stowaway Onion', sprite: 'enemy.cipolla',
  radius: 15, hp: 34, speed: 44, damage: 8, xp: 3, behavior: 'chase', layers: 3, knockResist: 0.3,
  color: 'pink', juice: '#e8c9e8', chunk: 'cheese',
  info: { crime: 'Onion in carbonara or amatriciana', why: "Roman carbonara is guanciale, egg, Pecorino and pepper, and the 2020 EU Amatriciana STG excludes onion too (though old Roman amatriciane often used it). The onions in a viral 2016 French \"carbonara\" were among its most mocked ingredients. In Bologna, mind you, onion belongs in the soffritto of a ragù.", severity: 4 },
});
E({
  id: 'aglio', name: 'Aglio in Camicia', en: 'Garlic in Its Shirt', sprite: 'enemy.aglio',
  radius: 14, hp: 22, speed: 40, damage: 6, xp: 3, behavior: 'support', params: { r: 110, every: 1.2 },
  color: 'cream', juice: '#f4ecd6', chunk: 'cheese',
  info: { crime: "Garlic in the wrong pan", why: "Garlic stars in Genoese pesto and on Marinara. At our Amatrice stove we put the guanciale in charge of flavouring the tomatoes.", severity: 4 },
});
E({
  id: 'bacon', name: 'Bacon Abusivo', en: 'Unlicensed Bacon', sprite: 'enemy.bacon',
  radius: 13, hp: 14, speed: 66, damage: 6, xp: 2, behavior: 'slither', params: { amp: 1.0, freq: 5 },
  color: 'pink', juice: '#e57a7a', chunk: 'tomato',
  info: { crime: "Swapping in smoked bacon", why: "Carbonara and Amatriciana both start with guanciale, cured pork cheek. The ragù in Bologna needs fresh pancetta. A smoky strip of bacon changes all three.", severity: 3 },
});
E({
  id: 'piselli', name: 'Piselli Ribelli', en: 'Rebel Peas', sprite: 'enemy.piselli',
  radius: 8, hp: 4, speed: 88, damage: 3, xp: 1, behavior: 'swarm', params: { wobble: 0.9 },
  color: 'green', juice: '#7cc443', chunk: 'tomato',
  info: { crime: 'Peas in carbonara', why: 'Peas are not part of carbonara: Coldiretti lists frozen peas among the distortions found in restaurants abroad. They are fine in other Italian pastas (and even in a Bolognese ragù), just not here.', severity: 3 },
});
E({
  id: 'ananas', name: 'Ananas Corazzato', en: 'Armoured Pineapple', sprite: 'enemy.ananas',
  radius: 22, hp: 60, speed: 38, damage: 10, xp: 5, behavior: 'chase', knockResist: 0.6, heavy: true,
  color: 'yellow', juice: '#ffd23f', chunk: 'pineapple', split: { into: 'ananas_pezzo', count: 4 },
  info: { crime: "Pineapple on a classic pizza", why: "Sweet pineapple changes the balance of a Margherita. It can have a pizza of its own. This one has an order ticket for tomatoes, mozzarella, basil and olive oil.", severity: 5 },
});
E({
  id: 'ananas_pezzo', name: "Pezzo d'Ananas", en: 'Pineapple Chunk', sprite: 'enemy.ananas_pezzo',
  radius: 9, hp: 8, speed: 92, damage: 4, xp: 1, behavior: 'chase',
  color: 'yellow', juice: '#ffd23f', chunk: 'pineapple',
  info: { crime: 'Tinned pineapple chunks', why: 'Even in small pieces. Especially in small pieces.', severity: 4 },
});
E({
  id: 'pollo', name: 'Pollo Infiltrato', en: 'Undercover Chicken', sprite: 'enemy.pollo',
  radius: 13, hp: 16, speed: 92, damage: 7, xp: 2, behavior: 'leaper', params: { range: 210, time: 0.6, cd: 2.4, height: 40 },
  color: 'orange', juice: '#e9a54b', chunk: 'bread',
  info: { crime: "Chicken on the wrong plate", why: "Grilled chicken has plenty of fans with creamy pasta. Our Roman fettuccine are about the ribbons, butter and Parmigiano. Save the chicken for a second course.", severity: 4 },
});
E({
  id: 'pepperoni', name: 'Peperone Equivoco', en: 'The Misunderstood Pepper', sprite: 'enemy.pepperoni',
  radius: 11, hp: 10, speed: 120, damage: 6, xp: 2, behavior: 'orbiter', params: { r: 150, shrink: 14 }, flying: true,
  color: 'red', juice: '#c8321e', chunk: 'tomato',
  info: { crime: '"Pepperoni" pizza', why: 'In Italian, peperoni are bell peppers. Order a pepperoni pizza in Rome and you get peppers — the spicy salami is salame piccante, on a pizza diavola.', severity: 2 },
});
E({
  id: 'polpetta', name: 'Polpetta Rotolante', en: 'Rolling Meatball', sprite: 'enemy.polpetta',
  radius: 14, hp: 22, speed: 118, damage: 7, xp: 3, behavior: 'roller', params: { accel: 150, turn: 2.2 }, knockResist: 0.4,
  color: 'brown', juice: '#8a4a2a', chunk: 'bread',
  info: { crime: "Meatballs on plain spaghetti al pomodoro", why: "Small meatballs belong in a number of regional dishes. These great rolling polpette have chased us into the wrong kitchen. Serve them separately or break the meat up for ragù.", severity: 2 },
});
E({
  id: 'hawaiana', name: 'Fetta Hawaiana', en: 'Hawaiian Slice', sprite: 'enemy.hawaiana',
  radius: 15, hp: 22, speed: 56, damage: 8, xp: 2, behavior: 'chase',
  color: 'orange', juice: '#f2a33a', chunk: 'pineapple',
  info: { crime: 'Ham & pineapple "Hawaiian" pizza', why: 'Born in Ontario, Canada, in 1962 and named after a tin of pineapple. Naples has filed a formal complaint with the universe.', severity: 4 },
});
E({
  id: 'cappuccino', name: 'Cappuccino Ritardatario', en: 'Latecomer Cappuccino', sprite: 'enemy.cappuccino',
  radius: 14, hp: 30, speed: 70, damage: 8, xp: 4, behavior: 'chase',
  color: 'brown', juice: '#a8714a', chunk: 'glass',
  info: { crime: "Milky coffee with lunch", why: "Nonna takes a cappuccino with breakfast and a short espresso after lunch. The clock tower takes her personal routine far too seriously.", severity: 3 },
});
E({
  id: 'alfredo', name: 'Alfredo il Colloso', en: 'Alfredo the Gluey', sprite: 'enemy.alfredo',
  radius: 17, hp: 40, speed: 42, damage: 10, xp: 4, behavior: 'puddler', params: { puddle: 'cream', interval: 3, r: 30, life: 5, slow: 0.4 }, knockResist: 0.4, heavy: true,
  color: 'cream', juice: '#fff1cf', chunk: 'bread',
  info: { crime: "A jar of chicken Alfredo", why: "On this Roman order the sauce comes together while the waiter tosses the fettuccine with soft butter, Parmigiano and a little cooking water. A jar would spoil the show.", severity: 3 },
});
E({
  id: 'parmesan', name: 'Spargipolvere', en: 'The Dust-Sprinkler', sprite: 'enemy.parmesan',
  radius: 14, hp: 20, speed: 46, damage: 3, xp: 3, behavior: 'lobber', params: { min: 140, max: 250, cd: 6, shot: 'proj.e_cheese', muzzle: [6, -23], area: 'cheese', r: 22, slow: 0.25 },
  color: 'cream', juice: '#f5ecc8', chunk: 'plastic',
  info: { crime: 'Powdered "parmesan", or Parmigiano where it does not belong', why: 'Parmigiano Reggiano is a protected cheese aged at least 12 months, and it is the hero of Alfredo and pesto. But Rome\'s carbonara, amatriciana and cacio e pepe want Pecorino Romano, seafood pasta wants no cheese at all, and some shelf-stable "parmesan" isn\'t even the same cheese: US lab tests in 2016 found up to 8.8% cellulose (wood pulp) in "100% parmesan".', severity: 4 },
});
E({
  id: 'macchiata', name: 'Margherita Macchiata', en: 'Stained Margherita', sprite: 'enemy.macchiata',
  radius: 14, hp: 22, speed: 46, damage: 6, xp: 3, behavior: 'burster', params: { cd: 3, count: 8, shot: 'proj.e_ketchup', shotSpeed: 150, min: 150, max: 250 }, flying: true,
  color: 'red', juice: '#d8231f', chunk: 'bread',
  info: { crime: "Ketchup on pizza", why: "On a Margherita we spread raw crushed tomatoes over the stretched dough. Those bright red dots are a squeeze bottle trying to pass for tomato sauce.", severity: 5 },
});
E({
  id: 'frappe', name: 'Frappè Zuccheroso', en: 'Sugar-Rush Frappé', sprite: 'enemy.frappe',
  radius: 14, hp: 22, speed: 62, damage: 8, xp: 3, behavior: 'charger', params: { range: 250, windup: 0.62, dash: 380, dashTime: 0.4, cd: 2.4 },
  color: 'pink', juice: '#f5b8c8', chunk: 'plastic',
  info: { crime: "Turning an espresso into a dessert", why: "A tower of whipped cream, ice and syrup comes charging out of the food court. Someone at the bar is still waiting for a single espresso.", severity: 2 },
});
E({
  id: 'smartphone', name: 'Il Telefonino Virale', en: 'The Viral Phone', sprite: 'enemy.smartphone',
  radius: 13, hp: 18, speed: 50, damage: 6, xp: 3, behavior: 'ranged', params: { min: 180, max: 280, cd: 3.4, shot: 'proj.e_viral', shotSpeed: 160, count: 2, spread: 0.24, muzzle: [0, -12] },
  color: 'pink', juice: '#9ad7ff', chunk: 'glass',
  info: { crime: "Following every viral recipe", why: "A sped-up video can make a sauce look instantaneous. Watch the pan as well as the clock. A trail left by a spoon tells you more about a tomato sauce than a timer can.", severity: 4 },
});
E({
  id: 'pentola', name: 'Pentola Fredda', en: 'The Cold Pot', sprite: 'enemy.pentola',
  radius: 15, hp: 30, speed: 40, damage: 7, xp: 3, behavior: 'aura', params: { r: 95, slow: 0.3 }, knockResist: 0.4,
  color: 'cream', juice: '#cfefff', chunk: 'glass',
  info: { crime: "Dropping long pasta into a cold pot", why: "For these dishes bring salted water to a boil, then add the pasta. Stir as the strands soften and save a little of the cloudy water for the sauce.", severity: 4 },
});
E({
  id: 'vongola', name: 'Vongola Formaggiosa', en: 'The Cheesy Clam', sprite: 'enemy.vongola',
  radius: 13, hp: 18, speed: 76, damage: 7, xp: 2, behavior: 'strafe', params: { period: 0.9 },
  color: 'cream', juice: '#f5ecc8', chunk: 'cheese',
  info: { crime: "Cheese on clams and clams on a Marinara", why: "The clam is welcome in spaghetti alle vongole if it leaves its cheesy hat at the door. On Pizza Marinara, even the clam has to go.", severity: 3 },
});
E({
  id: 'surgelata', name: 'Lasagna Surgelata', en: 'Frozen Lasagna', sprite: 'enemy.surgelata',
  radius: 23, hp: 110, speed: 32, damage: 10, xp: 6, behavior: 'chase', knockResist: 0.75, heavy: true,
  color: 'red', juice: '#d9532e', chunk: 'glass',
  info: { crime: "Microwaving Sunday lunch", why: "There is nothing wrong with keeping a slice for later. This brick wants to skip the slow ragù and all the care of laying pasta sheets between the sauces.", severity: 2 },
});
E({
  id: 'pentolaunica', name: 'La Pentola Unica', en: 'The Single Pot', sprite: 'enemy.pentolaunica',
  radius: 17, hp: 44, speed: 50, damage: 10, xp: 5, behavior: 'devourer', params: { range: 320 }, knockResist: 0.5, heavy: true,
  color: 'cream', juice: '#f3e2b5', chunk: 'bread',
  info: { crime: "Boiling the eggs with the pasta", why: "This pot wants to swallow every ingredient at once. For Carbonara, crisp the pork, boil the pasta separately and add the yolk mixture off the heat.", severity: 4 },
});
E({
  id: 'glassa', name: 'Glassa Balsamica', en: 'Balsamic Glaze', sprite: 'enemy.glassa',
  radius: 13, hp: 20, speed: 54, damage: 6, xp: 3, behavior: 'puddler', params: { puddle: 'ketchup', interval: 1.6, r: 20, life: 4, slow: 0.25, puddleAt: [-13, 14] },
  color: 'brown', juice: '#4a1f1f', chunk: 'glass',
  info: { crime: "Balsamic glaze on every dish", why: "A little acidity can brighten a plate. A blanket of sweet glaze makes every order taste the same.", severity: 2 },
});
E({
  id: 'pastachips', name: 'Patatine di Pasta', en: 'Pasta Crisps', sprite: 'enemy.pastachips',
  radius: 9, hp: 6, speed: 96, damage: 3, xp: 1, behavior: 'swarm', params: { wobble: 1.1 },
  color: 'yellow', juice: '#f0c25a', chunk: 'bread',
  info: { crime: 'Air-fried "pasta chips"', why: 'A 2021 trend: boil pasta, then air-fry it into crisps. By Italian standards a minor crime — fried pasta already exists in Italian home cooking.', severity: 2 },
});
E({
  id: 'scatoletta', name: 'Scatoletta Maledetta', en: 'The Cursed Little Can', sprite: 'enemy.scatoletta',
  radius: 14, hp: 16, speed: 80, damage: 16, xp: 3, behavior: 'kamikaze', params: { trigger: 62, fuse: 0.8, blast: 72 },
  color: 'cream', juice: '#f3e2b5', chunk: 'glass',
  info: { crime: 'Canned carbonara', why: 'Carbonara is an emulsion made to order. A shelf-stable tin is its exact opposite — yet one launched in the UK in 2024.', severity: 4 },
});
E({
  id: 'fantasma', name: 'Spaghetti Fantasma', en: 'Ghost Spaghetti', sprite: 'enemy.fantasma',
  radius: 15, hp: 26, speed: 58, damage: 8, xp: 3, behavior: 'ghost', params: { period: 1.6 }, flying: true,
  color: 'red', juice: '#c8421e', chunk: 'bread',
  info: { crime: "Spaghetti in place of tagliatelle", why: "Spaghetti Bolognese is a familiar dish in many places. In this Bologna kitchen the ragù is waiting for broad ribbons of fresh egg pasta.", severity: 3 },
});

// ---------------------------------------------------------------------------
// Il Menù: intruders that do not belong in a dish (texts from the recipe research,
// see src/game/recipes.ts and docs/RECIPES.md). Art: src/gfx/art/recipes_enemies_{a,b}.ts
// ---------------------------------------------------------------------------

E({
  id: 'burro', name: 'Burro Furbetto', en: 'Sneaky Butter', sprite: 'enemy.burro',
  radius: 14, hp: 16, speed: 48, damage: 7, xp: 2, behavior: 'puddler', params: { puddle: 'butter', interval: 2.8, r: 26, life: 5, slow: 0.3 },
  color: 'yellow', juice: '#fbe58a', chunk: 'cheese',
  info: { crime: "Butter in the wrong dish", why: "Warm fettuccine and butter make excellent partners. With tonnarelli for Cacio e Pepe, use Pecorino and a little starchy pasta water instead.", severity: 4 },
});
E({
  id: 'funghi', name: 'Funghi Abusivi', en: 'Bootleg Mushrooms', sprite: 'enemy.funghi',
  radius: 13, hp: 20, speed: 48, damage: 6, xp: 3, behavior: 'burster', params: { cd: 3.8, count: 6, shot: 'proj.e_spore', shotSpeed: 135, min: 150, max: 250 },
  color: 'brown', juice: '#d9c3a0', chunk: 'bread',
  flying: true, // it hovers (rootlets dangle under the clump), like the Stained Margherita
  info: { crime: "Mushrooms in this Carbonara", why: "Keep the pan free for the guanciale so it crisps up. Mushrooms give off water as they cook and would change the texture and flavour of this version.", severity: 2 },
});
E({
  id: 'prosciutto', name: 'Prosciutto Impostore', en: 'Impostor Ham', sprite: 'enemy.prosciutto',
  radius: 14, hp: 20, speed: 58, damage: 7, xp: 2, behavior: 'chase', knockResist: 0.3,
  color: 'pink', juice: '#f2a8a8', chunk: 'tomato',
  info: { crime: 'Cooked ham instead of guanciale', why: 'Cooked ham in place of guanciale is a British-style shortcut. Italian food media list ham carbonara among the common recipe "horrors", and an Italian TV chef rejected it on live British TV.', severity: 2 },
});
E({
  id: 'broccoli', name: 'Broccolo Americano', en: 'American Broccoli', sprite: 'enemy.broccoli',
  radius: 15, hp: 22, speed: 44, damage: 4, xp: 3, behavior: 'lobber', params: { min: 150, max: 240, cd: 4.2, shot: 'proj.e_floret', muzzle: [19, -20], area: 'floret', r: 20, slow: 0.2 },
  color: 'green', juice: '#4f9a3a', chunk: 'tomato',
  info: { crime: "Broccoli in Fettuccine Alfredo", why: "Broccoli has a fine place at the pasta table, especially with orecchiette. In our Alfredo, the fresh egg ribbons get a simple glossy sauce of butter and Parmigiano.", severity: 2 },
});
E({
  id: 'gamberi', name: 'Gambero Saltatore', en: 'Hopping Shrimp', sprite: 'enemy.gamberi',
  radius: 12, hp: 13, speed: 86, damage: 6, xp: 2, behavior: 'leaper', params: { range: 195, time: 0.55, cd: 2.6, height: 30 },
  color: 'orange', juice: '#ff9a7a', chunk: 'tomato',
  info: { crime: 'Shrimp in Alfredo (and seafood on the Marinara)', why: 'Shrimp in Alfredo is a popular variation. The Roman version here pairs fresh fettuccine with butter and Parmigiano. Even the seafaring name of pizza Marinara promises no seafood.', severity: 2 },
});
E({
  id: 'anacardo', name: 'Anacardo Abusivo', en: 'Bootleg Cashew', sprite: 'enemy.anacardo',
  radius: 8, hp: 5, speed: 84, damage: 3, xp: 2, behavior: 'swarm', params: { wobble: 0.8 },
  color: 'yellow', juice: '#e9d3a2', chunk: 'bread',
  info: { crime: 'Cashews in pesto', why: 'Pesto genovese is made with pine nuts. Cheap industrial jars often replace them with cashews, and Italian food media treat that as the mark of an imitation "alla genovese" pesto.', severity: 3 },
});
E({
  id: 'olio', name: 'Olio Sbagliato', en: 'Wrong Oil', sprite: 'enemy.olio',
  radius: 13, hp: 18, speed: 50, damage: 6, xp: 2, behavior: 'puddler', params: { puddle: 'oil', interval: 2.2, r: 24, life: 4.5, slow: 0.25 },
  color: 'yellow', juice: '#f3e27a', chunk: 'plastic',
  info: { crime: 'The wrong oil', why: 'Pesto genovese wants extra-virgin olive oil, ideally Ligurian, yet many commercial pestos swap in sunflower or other seed oils. And in cacio e pepe the fat comes from the cheese: purists call any oil there a misstep (even if Rome is split).', severity: 3 },
});
E({
  id: 'filante', name: 'La Filante Abusiva', en: 'Rogue Cheese Pull', sprite: 'enemy.filante',
  radius: 14, hp: 18, speed: 62, damage: 7, xp: 2, behavior: 'slither', params: { amp: 1.1, freq: 4 },
  color: 'cream', juice: '#fff6dc', chunk: 'cheese',
  info: { crime: 'Cheese on a Marinara', why: 'The pizza marinara is defined with no cheese at all: tomato, garlic, oregano and olive oil, the oldest classic Neapolitan pizza. Adding mozzarella makes it a different pizza.', severity: 2 },
});
E({
  id: 'cheddar', name: 'Cheddar Arancione', en: 'Orange Cheddar', sprite: 'enemy.cheddar',
  radius: 13, hp: 18, speed: 68, damage: 7, xp: 2, behavior: 'strafe', params: { period: 1.0 },
  color: 'orange', juice: '#ffa62b', chunk: 'cheese',
  info: { crime: 'Cheddar on pizza', why: 'Italian pizza uses mozzarella or fior di latte (and the Marinara no cheese at all). Coldiretti, the Italian farmers\' association, singles out "Anglo-Saxon cheddar" among the wrong cheeses used on pizza abroad.', severity: 2 },
});
E({
  id: 'bbq', name: 'Salsa Barbecue', en: 'BBQ Sauce', sprite: 'enemy.bbq',
  radius: 14, hp: 14, speed: 50, damage: 6, xp: 2, behavior: 'ranged', params: { min: 150, max: 260, cd: 3.2, shot: 'proj.e_bbq', shotSpeed: 145, count: 1, spread: 0, muzzle: [4, -30] },
  color: 'brown', juice: '#5a2a18', chunk: 'plastic',
  info: { crime: "Barbecue sauce on this pizza", why: "The sweet smoke of barbecue sauce would overpower delicate mozzarella. This pizzeria starts both Margherita and Diavola with crushed tomatoes.", severity: 2 },
});

// ---------------------------------------------------------------------------
// The crimes of the Pizza Diavola and of the dolci (reasons from the research extension, docs/RECIPES.md)
// ---------------------------------------------------------------------------

E({
  id: 'salame_usa', name: 'Pepperoni Industriale', en: 'Factory Pepperoni', sprite: 'enemy.salame_usa',
  radius: 13, hp: 14, speed: 58, damage: 6, xp: 2, behavior: 'charger', params: { range: 210, windup: 0.8, dash: 320, dashTime: 0.4, cd: 2.8 },
  color: 'red', juice: '#c8321e', chunk: 'tomato',
  info: { crime: "Mixing up two pizza orders", why: "American pepperoni looks like a close relative of Italian salame piccante. Ask for the latter on a Diavola. Peperoni, with one P in the middle, are peppers.", severity: 3 },
});
E({
  id: 'sfoglia', name: 'Cannolo di Sfoglia', en: 'The Puff-Pastry Fake', sprite: 'enemy.sfoglia',
  radius: 14, hp: 18, speed: 42, damage: 6, xp: 3, behavior: 'chase', layers: 3, knockResist: 0.3, params: { peel: '#fbdc96' },
  color: 'cream', juice: '#efb35a', chunk: 'bread',
  info: { crime: 'Puff pastry passed off as a cannolo', why: 'A cannolo\'s shell, the scorza, is a thin dough fried until it blisters and crunches. The "Sicilian" cannoli reported in a Venice shop window were puff-pastry horns filled with cream. Puff-pastry horns are a pastry of their own: the crime is selling them as Sicilian cannoli.', severity: 3 },
});
E({
  id: 'fluo', name: 'Cannolo Fluo', en: 'The Neon Cannolo', sprite: 'enemy.fluo',
  radius: 13, hp: 14, speed: 46, damage: 5, xp: 2, behavior: 'burster', params: { cd: 4, count: 5, shot: 'proj.e_neon', shotSpeed: 135, min: 150, max: 250 },
  color: 'pink', juice: '#ff3fb8', chunk: 'bread',
  info: { crime: 'Neon-coloured cannoli fillings', why: 'Gambero Rosso described Venice flooded with "Sicilian" cannoli whose colourful, flashy fillings have little to do with the authentic ones. A real cannolo gets its colours from ricotta, chocolate, candied fruit and pistachio. (Pistachio and other flavoured fillings exist in Sicily too: the complaint is the artificial colours.)', severity: 2 },
});
E({
  id: 'ammuddato', name: 'Cannolo Ammuddato', en: 'The Soggy Cannolo', sprite: 'enemy.ammuddato',
  radius: 15, hp: 22, speed: 56, damage: 6, xp: 2, behavior: 'hopper', params: { rest: 0.75, hop: 0.45, hopSpeed: 140, height: 14 },
  color: 'cream', juice: '#fbf6ea', chunk: 'bread',
  info: { crime: "Filling cannoli hours ahead", why: "The shell absorbs moisture from the ricotta and loses its crunch. Keep the filling chilled and the fried shells dry, then bring them together at the counter.", severity: 2 },
});
E({
  id: 'margarina', name: 'Margarina Travestita', en: 'Margarine in Disguise', sprite: 'enemy.margarina',
  radius: 14, hp: 16, speed: 48, damage: 7, xp: 2, behavior: 'puddler', params: { puddle: 'butter', interval: 2.8, r: 26, life: 5, slow: 0.3 },
  color: 'yellow', juice: '#ffe36a', chunk: 'plastic',
  info: { crime: "Replacing butter with margarine", why: "Butter gives the panettone both aroma and tenderness. Add it gradually and give the dough a chance to smooth out between additions.", severity: 3 },
});
E({
  id: 'palma', name: 'Grasso di Palma', en: 'Palm Fat', sprite: 'enemy.palma',
  radius: 14, hp: 20, speed: 46, damage: 3, xp: 3, behavior: 'lobber', params: { min: 150, max: 250, cd: 5.5, shot: 'proj.e_palm', muzzle: [19, -23], area: 'oil', r: 22, slow: 0.25 },
  color: 'orange', juice: '#f08a32', chunk: 'cheese',
  info: { crime: "Adding palm oil to the dough", why: "For this rich dough the butter goes in across two mixes. Take the time to work it in a little at a time.", severity: 3 },
});
E({
  id: 'lievito', name: 'Lievito di Birra', en: "Baker's Yeast", sprite: 'enemy.lievito',
  radius: 9, hp: 5, speed: 82, damage: 3, xp: 2, behavior: 'swarm', params: { wobble: 0.8 },
  color: 'cream', juice: '#dccb9c', chunk: 'bread',
  info: { crime: "Raising a panettone on baker’s yeast alone", why: "Baker’s yeast is welcome in our pizza dough. For this panettone, a lively lievito madre gives the dough its long, slow fermentation.", severity: 2 },
});
E({
  id: 'conservante', name: 'Il Conservante', en: 'The Preservative', sprite: 'enemy.conservante',
  radius: 14, hp: 26, speed: 42, damage: 6, xp: 3, behavior: 'aura', params: { r: 90, slow: 0.25, colors: ['#e2ffb8', '#a6f070'] }, knockResist: 0.3,
  color: 'green', juice: '#8ef03a', chunk: 'glass',
  info: { crime: "Preservatives in a homemade panettone", why: "This bottle wants to make the loaf last forever. We’re baking for Christmas. Cool the loaf upside down, let it cool all the way through and wrap it ready for the table.", severity: 2 },
});

// ---------------------------------------------------------------------------
// Technique and toppings
// ---------------------------------------------------------------------------

E({
  id: 'bocconcino', name: 'Bocconcino in Fuga', en: 'Runaway Mozzarella', sprite: 'enemy.bocconcino',
  radius: 9, hp: 8, speed: 92, damage: 4, xp: 1, behavior: 'chase',
  color: 'cream', juice: '#fff8df', chunk: 'cheese',
  info: { crime: 'Sneaking mozzarella onto the Marinara', why: 'These little balls of mozzarella are headed for the wrong oven. Leave the Marinara to tomato, garlic, oregano and olive oil.', severity: 3 },
});
E({
  id: 'timer', name: 'Il Timer Impaziente', en: 'The Impatient Timer', sprite: 'enemy.timer',
  radius: 21, hp: 72, speed: 36, damage: 9, xp: 5, behavior: 'chase', knockResist: 0.55, heavy: true,
  color: 'red', juice: '#d9532e', chunk: 'glass',
  info: { crime: 'Rushing the ragù', why: 'The timer wants dinner in ten minutes. Brown the beef, let the wine evaporate and give the sauce a long, gentle simmer. Stir and top up the liquid as needed.', severity: 4 },
});
E({
  id: 'lama', name: 'La Lama Rovente', en: 'The Overheated Blade', sprite: 'enemy.lama',
  radius: 13, hp: 18, speed: 50, damage: 6, xp: 3, behavior: 'ranged',
  params: { min: 180, max: 280, cd: 3.4, shot: 'proj.e_basilico', shotSpeed: 160, count: 2, spread: 0.24, muzzle: [0, -23] },
  color: 'green', juice: '#6ab640', chunk: 'glass',
  info: { crime: 'Heating the basil as you blend it', why: 'Friction from fast blades heats the leaves. Keep the basil fresh and aromatic by working small handfuls into the paste with a pestle, turning it against the wall of the mortar.', severity: 3 },
});

// ---------------------------------------------------------------------------
// Treviso
// ---------------------------------------------------------------------------

E({
  id: 'albume', name: 'Albume a Neve', en: 'The Snowy Egg White', sprite: 'enemy.albume',
  radius: 11, hp: 6, speed: 73, damage: 4, xp: 1, behavior: 'swarm', params: { wobble: 0.95 },
  color: 'cream', juice: '#e3f7ff', chunk: 'cheese',
  info: { crime: 'Whipped whites in the Treviso recipe', why: 'At Le Beccherie only the yolks go into the mascarpone cream. Beaten egg whites make it airier, the way some families prefer it at home.', severity: 2 },
});
E({
  id: 'liquore', name: 'Liquore di Troppo', en: 'One Splash Too Many', sprite: 'enemy.liquore',
  radius: 15, hp: 18, speed: 46, damage: 5, xp: 3, behavior: 'ranged',
  params: { min: 168, max: 260, cd: 4.3, shot: 'proj.e_liquore', shotSpeed: 155, count: 2, spread: 0.38, muzzle: [4, -37] },
  color: 'pink', juice: '#bf63b7', chunk: 'glass',
  info: { crime: 'Spiking the coffee at Le Beccherie', why: 'Some versions of tiramisù use spirits or a sweet wine. In this restaurant’s recipe the savoiardi take a quick dip in plain coffee.', severity: 2 },
});
E({
  id: 'inzuppato', name: 'Savoiardo Subacqueo', en: 'The Diving Ladyfinger', sprite: 'enemy.inzuppato',
  radius: 13, hp: 19, speed: 58, damage: 6, xp: 2, behavior: 'hopper', params: { rest: 0.67, hop: 0.52, hopSpeed: 160, height: 23 },
  color: 'yellow', juice: '#994e27', chunk: 'bread',
  info: { crime: 'Drowning the savoiardi', why: 'A quick dip leaves enough structure to hold up the layers of cream. Leave the biscuits in the coffee too long and they fall apart.', severity: 3 },
});

// ---------------------------------------------------------------------------
// Bosses
// ---------------------------------------------------------------------------

E({
  id: 'b_ketchup', name: 'Il Barone del Ketchup', en: 'The Ketchup Baron', sprite: 'boss.ketchup',
  radius: 46, hp: 1400, speed: 48, damage: 14, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'red', juice: '#d8231f', chunk: 'plastic', shadow: 1.1,
  boss: { title: 'Il Barone del Ketchup', taunt: 'Ketchup goes on EVERYTHING!', pattern: 'ketchup' },
  info: { crime: "Ketchup on spaghetti", why: "The Baron has never waited for a tomato to simmer. Put the bottle down and let olive oil, garlic and tomatoes do their work.", severity: 5 },
});
E({
  id: 'b_alfredo', name: 'Il Barattolo Alfredo', en: 'The Alfredo Jar', sprite: 'boss.alfredo',
  radius: 54, hp: 2300, speed: 42, damage: 16, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'cream', juice: '#fff1cf', chunk: 'glass', shadow: 1.1,
  boss: { title: 'Il Barattolo Alfredo', taunt: 'More cream! MORE GARLIC!', pattern: 'alfredo' },
  info: { crime: 'Jarred "Alfredo" sauce', why: 'The Roman original is butter, Parmigiano and a splash of pasta water tossed at the table — not a jar of thickened cream and garlic powder.', severity: 4 },
});
E({
  id: 'b_panna', name: 'Il Colosso di Panna', en: 'The Cream Colossus', sprite: 'boss.panna',
  radius: 58, hp: 3600, speed: 40, damage: 18, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'cream', juice: '#fff4dc', chunk: 'plastic', shadow: 1.15,
  boss: { title: 'Il Colosso di Panna', taunt: 'Carbonara needs CREAM!', final: true, pattern: 'panna' },
  info: { crime: 'Cream in carbonara — the original sin', why: 'Guanciale, Pecorino Romano, eggs, black pepper. That is the recipe. The Colossus disagrees, loudly.', severity: 5 },
});
E({
  id: 'b_scatolone', name: 'Lo Scatolone', en: 'The Big Can', sprite: 'boss.scatolone',
  radius: 54, hp: 3000, speed: 44, damage: 16, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'orange', juice: '#e8742a', chunk: 'glass', shadow: 1.1,
  boss: { title: 'Lo Scatolone', taunt: 'Pasta… in a CAN!', pattern: 'scatolone' },
  info: { crime: "Dinner straight from a tin", why: "The big tin promises a shortcut at every stove. He wants to shorten long pasta, skip the simmer on the ragù and put the Christmas loaf on the shelf for years.", severity: 4 },
});
E({
  id: 'b_deepdish', name: 'Il Pizzone Abissale', en: 'The Abyssal Deep-Dish', sprite: 'boss.deepdish',
  radius: 74, hp: 5200, speed: 30, damage: 21, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'red', juice: '#c8321e', chunk: 'bread', shadow: 1.2,
  boss: { title: 'Il Pizzone Abissale', taunt: 'I AM pizza! Five centimetres of pizza!', pattern: 'deepdish' },
  info: { crime: 'Chicago deep-dish "pizza"', why: 'Italian pizza is thin and blisters in ninety seconds. Deep dish is a tall crust filled with cheese and topped with sauce — closer to a pie.', severity: 3 },
});
E({
  id: 'b_ananas', name: 'Il Re Ananas', en: 'The Pineapple King', sprite: 'boss.ananas',
  radius: 60, hp: 6200, speed: 40, damage: 19, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'yellow', juice: '#ffd23f', chunk: 'pineapple', shadow: 1.15,
  boss: { title: 'Il Re Ananas', taunt: 'Pineapple belongs on pizza!!', final: true, pattern: 'ananas' },
  info: { crime: 'The King of all pizza crimes', why: 'Crowned by the internet, hated by Naples (mostly). Defeat him and the Margherita sleeps soundly again.', severity: 5 },
});
E({
  id: 'b_campanile', name: 'Il Campanile del Cappuccino', en: 'The Cappuccino Clock Tower', sprite: 'boss.campanile',
  radius: 52, hp: 5000, speed: 40, damage: 18, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'brown', juice: '#a8714a', chunk: 'glass', shadow: 1.1,
  boss: { title: 'Il Campanile del Cappuccino', taunt: 'DONG! It is always 11 o\'clock somewhere!', pattern: 'campanile' },
  info: { crime: "Letting the clock run the kitchen", why: "The bell rings for a cappuccino, for filling the cannoli and even for soaking ladyfingers. Nonna watches the food. The tower only watches the clock.", severity: 3 },
});
E({
  id: 'b_influencer', name: "L'Influencer della Padella Unica", en: 'The One-Pan Influencer', sprite: 'boss.influencer',
  radius: 52, hp: 8400, speed: 46, damage: 19, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'pink', juice: '#9ad7ff', chunk: 'glass', shadow: 1.1,
  boss: { title: "L'Influencer della Padella Unica", taunt: 'Smash that like! One-pan carbonara with cream!', final: true, pattern: 'influencer' },
  info: { crime: "Cooking for the camera", why: "A ring light and a phone cannot tell you when the guanciale is crisp. Before the camera starts rolling, get the order of the ingredients right.", severity: 5 },
});
E({
  id: 'b_microonde', name: 'Il Microonde Maledetto', en: 'The Cursed Microwave', sprite: 'boss.microonde',
  radius: 56, hp: 7600, speed: 40, damage: 19, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'orange', juice: '#ffcf6a', chunk: 'glass', shadow: 1.15,
  boss: { title: 'Il Microonde Maledetto', taunt: 'DING! Your pasta is ready in 90 seconds!', pattern: 'microonde' },
  info: { crime: 'Microwaving pasta', why: 'Leftover pasta becomes a crispy frittata di pasta in a pan. The microwave turns it into rubber.', severity: 3 },
});
E({
  id: 'b_fusione', name: 'Il Mostro della Fusione', en: 'The Fusion Abomination', sprite: 'boss.fusione',
  radius: 70, hp: 14000, speed: 44, damage: 24, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'pink', juice: '#ff5a8a', chunk: 'pineapple', shadow: 1.25,
  boss: { title: 'Il Mostro della Fusione', taunt: 'Pineapple-ketchup-cream carbonara PIZZA!', final: true, pattern: 'fusione' },
  info: { crime: 'Every crime at once', why: 'Pineapple, ketchup, cream, chicken and a stuffed crust, served on snapped spaghetti. The final boss of bad cooking.', severity: 5 },
});

// Il Menù bosses (patterns in src/game/bosses/, art in src/gfx/art/recipes_bosses_{a,b}.ts)
E({
  id: 'b_aglio', name: "Il Re dell'Aglio", en: 'The Garlic King', sprite: 'boss.aglio',
  radius: 56, hp: 5600, speed: 42, damage: 18, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'cream', juice: '#f4ecd6', chunk: 'cheese', shadow: 1.1,
  boss: { title: "Il Re dell'Aglio", taunt: 'Solo uno spicchio… in camicia!', final: true, pattern: 'aglio' },
  info: { crime: 'Garlic in amatriciana', why: 'The EU specification says Amatriciana Tradizionale, unlike similar sauces, uses no garlic, onion or pancetta. When a celebrity chef revealed on Italian TV in 2015 that he adds a clove "in its shirt", Amatrice\'s town council answered with a formal statement and the chef apologised.', severity: 5 },
});
E({
  id: 'b_burro', name: 'Il Panetto Supremo', en: 'The Supreme Butter Block', sprite: 'boss.burro',
  radius: 54, hp: 5200, speed: 44, damage: 18, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'yellow', juice: '#fbe58a', chunk: 'cheese', shadow: 1.15,
  boss: { title: 'Il Panetto Supremo', taunt: 'Un pochino di burro, per la cremosità!', final: true, pattern: 'burro' },
  info: { crime: 'Butter in cacio e pepe', why: 'Cacio e pepe is only Pecorino Romano, black pepper and pasta water whipped into a cream. In 2025 Rome\'s restaurateurs protested a British food website\'s recipe with butter and Parmesan, all the way to a complaint to an embassy, until it was rewritten.', severity: 5 },
});
E({
  id: 'b_bolognese', name: "Lo Spaghettone alla Bolognese", en: 'The Great Spaghetti Bolognese', sprite: 'boss.bolognese',
  radius: 62, hp: 8400, speed: 40, damage: 19, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'red', juice: '#c8421e', chunk: 'bread', shadow: 1.2,
  boss: { title: "Lo Spaghettone alla Bolognese", taunt: 'Io esisto! I EXIST!', final: true, pattern: 'bolognese' },
  info: { crime: "The disappearing tagliatelle", why: "Somehow the tagliatelle have vanished from a famous Bologna order. Bring them back. Their wide, rough surface carries the bits of meat in the ragù.", severity: 4 },
});
E({
  id: 'b_frullatore', name: 'Il Frullatore Rovente', en: 'The Red-Hot Blender', sprite: 'boss.frullatore',
  radius: 56, hp: 8400, speed: 42, damage: 19, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'green', juice: '#4fa82e', chunk: 'glass', shadow: 1.1,
  boss: { title: 'Il Frullatore Rovente', taunt: 'Pesto in trenta secondi! Con anacardi e panna!', final: true, pattern: 'frullatore' },
  info: { crime: 'Instant pesto with cream and cashews', why: 'Genoese pesto is a raw sauce pounded in a marble mortar from basil, olive oil, pine nuts, garlic, salt, Parmigiano and Sardinian pecorino. Cream drowns the basil, cheap seed oil replaces the olive oil, and cashews are the mark of an imitation jar.', severity: 4 },
});
E({
  id: 'b_grattugiato', name: 'Il Sacco del Grattugiato', en: 'The Bag of Pre-Grated Cheese', sprite: 'boss.grattugiato',
  radius: 58, hp: 8400, speed: 40, damage: 19, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'cream', juice: '#f5ecc8', chunk: 'plastic', shadow: 1.15,
  boss: { title: 'Il Sacco del Grattugiato', taunt: 'Formaggio sulle vongole? Abbondante!', final: true, pattern: 'grattugiato' },
  info: { crime: "Grating cheese over everything", why: "The grater will cover a whole plate if you let it. On spaghetti alle vongole leave the clam juices in the spotlight. A Marinara also goes to the table without cheese.", severity: 5 },
});
E({
  id: 'b_pepperoni', name: 'Il Salamone Americano', en: 'The Great American Pepperoni', sprite: 'boss.pepperoni',
  radius: 56, hp: 8000, speed: 40, damage: 19, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'red', juice: '#c8321e', chunk: 'tomato', shadow: 1.1,
  boss: { title: 'Il Salamone Americano', taunt: 'Pepperoni! Not peppers… PEPPERONI!', final: true, pattern: 'pepperoni' },
  info: { crime: 'The "pepperoni pizza"', why: 'Abroad the diavola is sold as "pepperoni pizza", but in Italian "peperoni" are bell peppers, and American pepperoni is an industrial salami born in the US. The diavola gets its heat from salame piccante and chilli. Italians mostly laugh about it: this is the light-hearted crime of the menu.', severity: 3 },
});
E({
  id: 'b_cannolo', name: 'Il Cannolone Tarocco', en: 'The Fake Mega-Cannolo', sprite: 'boss.cannolo',
  radius: 56, hp: 8000, speed: 40, damage: 19, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'cream', juice: '#fffdf6', chunk: 'bread', shadow: 1.1,
  boss: { title: 'Il Cannolone Tarocco', taunt: 'Cannolo siciliano? Certo… made in Venezia!', final: true, pattern: 'cannolo' },
  info: { crime: 'Fake "Sicilian" cannoli', why: 'A real cannolo is a crunchy fried scorza filled at the last moment with sweetened sheep\'s ricotta. The "Sicilian" cannoli in a Venice shop window were puff-pastry horns filled with whipped cream: Sicilian media called them fakes, and a pastry association suggested calling them "Venetian cannoli".', severity: 4 },
});
E({
  id: 'b_panettone', name: 'Il Panettone Industriale', en: 'The Factory Panettone', sprite: 'boss.panettone',
  radius: 58, hp: 8400, speed: 38, damage: 19, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'yellow', juice: '#f2c24a', chunk: 'bread', shadow: 1.15,
  boss: { title: 'Il Panettone Industriale', taunt: 'Panettone in due ore! Chi ha bisogno del lievito madre?', final: true, pattern: 'panettone' },
  info: { crime: "Two-hour panettone", why: "A factory on legs wants the whole batch boxed by lunchtime. The dough still needs two mixes, a long rise and a spell hanging upside down to cool.", severity: 4 },
});

E({
  id: 'b_inzuppone', name: 'Il Conte Inzuppone', en: 'The Count of Soggy Biscuits', sprite: 'boss.inzuppone',
  radius: 58, hp: 8500, speed: 42, damage: 18, xp: 0, behavior: 'boss', knockResist: 1,
  color: 'yellow', juice: '#aa5942', chunk: 'bread', shadow: 1.1,
  boss: { title: 'Il Conte Inzuppone', taunt: 'Una piscina di caffè per i miei savoiardi!', final: true, pattern: 'inzuppone' },
  info: { crime: 'A swimming pool of coffee', why: 'This count wants to flood the whole dessert. Dip the savoiardi briefly in cooled coffee so a wedge of tiramisù can still stand on its own.', severity: 5 },
});

export const REGULAR_ENEMY_IDS = Object.values(ENEMIES)
  .filter((e) => e.behavior !== 'boss')
  .map((e) => e.id);
export const BOSS_IDS = Object.values(ENEMIES)
  .filter((e) => e.behavior === 'boss')
  .map((e) => e.id);
