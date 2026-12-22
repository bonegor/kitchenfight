/**
 * The enemies are a wrong order at this stove. A short play on the Italian
 * name and an English correction fit above the chef, including on phones.
 * Each recipe owns the cooking advice (its intruder's line and why fields).
 */
import { ENEMIES } from './enemies';
import type { RecipeDef, RecipeIntruder } from './recipes';

const GLOSS: Record<string, Record<string, string>> = {
  pomodoro: { polpetta: 'meatballs', pollo: 'chicken' },
  carbonara: { panna: 'cream', cipolla: 'onion', aglio: 'garlic', pollo: 'chicken', piselli: 'peas', funghi: 'mushrooms', prosciutto: 'ham', burro: 'butter' },
  alfredo: { panna: 'cream', pollo: 'chicken', gamberi: 'shrimp', aglio: 'garlic' },
  amatriciana: { aglio: 'garlic', cipolla: 'onion' },
  cacioepepe: { burro: 'butter', panna: 'cream', olio: 'oil' },
  margherita: { ananas: 'pineapple', pollo: 'chicken', pepperoni: 'peppers' },
  marinara: { gamberi: 'prawns', vongola: 'clams' },
  diavola: { ananas: 'pineapple' },
  ragu: { aglio: 'garlic', panna: 'cream', bacon: 'smoked', polpetta: 'meatballs' },
  pesto: { anacardo: 'cashews', olio: 'seed oil', burro: 'butter', panna: 'cream' },
  vongole: { vongola: 'cheese', burro: 'butter', panna: 'cream' },
  cannoli: { panna: 'cream', sfoglia: 'puff pastry', fluo: 'neon fillings' },
  tiramisu: { panna: 'cream', albume: 'egg whites', liquore: 'liqueur' },
  caprese: { glassa: 'glaze', cipolla: 'onion' },
  gricia: { bacon: 'smoked belly', aglio: 'garlic', cipolla: 'onion' },
  saltimbocca: { pollo: 'chicken', filante: 'cheese', zucchina: 'courgette' },
  lasagne: { polpetta: 'meatballs', bocconcino: 'mozzarella' },
  norma: { zucchina: 'courgette' },
  risotto: { curcuma: 'turmeric', piselli: 'peas', funghi: 'mushrooms' },
  affogato: { nocciola: 'hazelnuts', panna: 'cream', liquore: 'liqueur' },
  granita: { albume: 'egg white', menta: 'mint' },
  zabaione: { albume: 'egg white', panna: 'cream' },
  baci: { nocciola: 'hazelnuts', uovo: 'egg', spalma: 'spread' },
  panettone: { palma: 'palm oil', lievito: "baker’s yeast", conservante: 'preservatives' },
};

/**
 * Toast-sized names, where dropping the explanation would change the meaning: the crime in a
 * carbonara is Parmigiano *instead of* pecorino (a little in the blend is fine).
 */
const SHORT_NAME: Record<string, Record<string, string>> = {
  carbonara: { parmesan: 'Solo Parmigiano' },
};

/** The intruder's Italian name without its explanation: "Panna (crema)" → "Panna". */
export function shortIntruderName(i: RecipeIntruder, home?: RecipeDef): string {
  return (home && SHORT_NAME[home.id]?.[i.enemy]) ?? i.it.replace(/\s*\(.*\)\s*$/, '');
}

/**
 * First-sighting toast: "Panna nella Carbonara? NO! Yolk, Pecorino and pasta water make it creamy."
 * `home` is the dish the crime is about (the finale's intruders come from other dishes).
 */
export function sightingToast(home: RecipeDef, i: RecipeIntruder): string {
  const gloss = GLOSS[home.id]?.[i.enemy];
  const head = `${shortIntruderName(i, home)}${gloss ? ` (${gloss})` : ''} ${home.inDish}? NO!`;
  return head + ' ' + i.line;
}

/** Mistakes of technique and other orders in the food court. */
const EXTRA: Record<string, [it: string, reason: string]> = {
  spezzato: ['Spezzare la pasta', 'Ease long strands into the pot as they soften.'],
  forbici: ['Tagliare gli spaghetti', 'Keep them long and twirl a few on your fork.'],
  scotta: ['Pasta scotta', 'Taste a strand early. Keep a little bite.'],
  scotta_mini: ['Sciacquare la pasta', 'Rinsing washes off the starch that helps sauce cling.'],
  pentola: ['Pasta in acqua fredda', 'For this method, bring the salted water to a boil.'],
  pentolaunica: ['Tutto in una pentola', 'Whisk the yolks separately and toss off the heat.'],
  scatoletta: ['Carbonara in scatola', 'Toss the sauce together as you serve.'],
  surgelata: ['Lasagna surgelata', 'Layer the pasta, ragù and béchamel at home.'],
  timer: ['Ragù in dieci minuti', 'Brown the beef, then simmer gently for hours.'],
  lama: ['Lame roventi', 'Keep the basil cool. Pound a few leaves at a time.'],
  smartphone: ['Ricette virali', 'Taste before you follow the next viral tip.'],
  cappuccino: ['Cappuccino a pranzo', 'Nonna saves her milky coffee for breakfast.'],
  frappe: ['Frappè gigante', 'Nonna ordered a short espresso.'],
  glassa: ['Glassa balsamica', 'A few drops of aged balsamic go a long way.'],
  pastachips: ['Patatine di pasta', 'Someone put the pasta in the air fryer!'],
  alfredo: ['Salsa Alfredo in barattolo', 'Toss butter and Parmigiano with hot pasta.'],
  macchiata: ['Ketchup sulla pizza', 'Spread crushed tomatoes right up to the rim.'],
  hawaiana: ['Pizza hawaiana', 'Watch out for flying ham and pineapple.'],
  pepperoni: ['Pizza “pepperoni”', 'In Italian, peperoni are peppers. Try a Diavola.'],
  inzuppato: ['Savoiardi fradici', 'A quick dip keeps the layers standing.'],
  ammuddato: ['Cannoli farciti in anticipo', 'Filled ahead, the crunchy shell goes soggy.'],
};

/** Extras that are crimes of method: how the dish is cooked or eaten, not what is put in it. */
const METHOD = new Set(['spezzato', 'forbici', 'scotta', 'scotta_mini', 'pentola', 'pentolaunica', 'scatoletta', 'surgelata', 'timer', 'lama', 'ammuddato', 'inzuppato']);

/** Are all of these extras crimes of method ("Crimini di metodo"), or a mixed lot ("Altri crimini")? */
export function allMethodCrimes(extras: string[]): boolean {
  return extras.every((id) => METHOD.has(id));
}

/** An extra's crime in Italian, as its toast names it: "Spezzare gli spaghetti" (else the enemy's name). */
export function extraName(enemyId: string): string {
  return EXTRA[enemyId]?.[0] ?? ENEMIES[enemyId]?.name ?? enemyId;
}

/** Show the corresponding method in the pause menu and the cookbook too. */
export function extraReason(enemyId: string): string {
  return EXTRA[enemyId]?.[1] ?? ENEMIES[enemyId]?.info.why ?? '';
}

export function extraToast(enemyId: string): string {
  const x = EXTRA[enemyId];
  return x ? `${x[0]}? NO! ${x[1]}` : `${ENEMIES[enemyId]?.info.crime ?? extraName(enemyId)}? NO!`;
}
