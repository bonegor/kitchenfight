/**
 * IL MENÙ — every level is a recipe.
 *
 * The proper recipe of each dish, its real ingredients (collectible pickups that
 * buff the chef) and its intruders (the enemies that do not belong in it).
 *
 * Source credits, regional notes and historical context started with the
 * research in docs/RECIPES.md. Each short line and cooking explanation is
 * about the recipe played here. The house quantities, detailed notes and
 * references for the actual method are in batches.ts. A family variation
 * can be perfectly good cooking and still be the wrong order in this game.
 */
import { houseRecipes } from './specials';
import { EXAMPLES, HOUSE } from './recipeSources';
import type { StatMod } from './types';

export type Course = 'Le Basi' | 'Primi Romani' | 'Le Pizze' | 'Secondi' | 'Dal Nord' | 'Dal Sud e dal Mare' | 'I Dolci' | 'Il Gran Finale' | 'Piccoli dolci' | 'Fuori menù';

/** The menu, book, printed page numbers and progress strip follow the same course order. */
export const COURSES: Course[] = ['Le Basi', 'Primi Romani', 'Le Pizze', 'Secondi', 'Dal Nord', 'Dal Sud e dal Mare', 'I Dolci', 'Il Gran Finale', 'Piccoli dolci', 'Fuori menù'];

/** A cited source (article, official text, chef's recipe). */
export interface RecipeSource {
  name: string;
  url: string;
  lang?: string;
  year?: string;
  /** an Italian chef / creator behind this source (credit only) */
  chef?: string;
  /** label of the link under 'Gli chef' when the name does not end with its publisher in brackets */
  publisher?: string;
}

export type IngredientCategory = 'rice' | 'pasta' | 'tomato' | 'oil' | 'aroma' | 'herb' | 'meat' | 'egg' | 'cheese' | 'spice' | 'fat' | 'water' | 'wine' | 'veg' | 'nut' | 'sea' | 'dough' | 'sweet' | 'fruit' | 'leaven' | 'coffee';

/** A real ingredient (collectible): registry entry. */
export interface IngredientDef {
  id: string;
  /** Italian name (banner: "<it> ✓ n/m") */
  it: string;
  en: string;
  /** sprite id: 'ingr.<id>' (24×24 world units, anchor centre) */
  sprite: string;
  category: IngredientCategory;
  /** stat bonus for the rest of the run once collected */
  mods: StatMod[];
  /** readable buff text, e.g. '+5% Might' */
  buff: string;
  /** dominant colour (placeholders, UI accents) */
  color: string;
}

/** An ingredient as used in one recipe (registry entry + the dish-specific note). */
export interface RecipeIngredient extends IngredientDef {
  /** One short action the chef takes as this pickup goes into the dish. */
  step: string;
  /** A relay badge takes its film, sound and ingredient advice from this order. */
  fromDish?: string;
  note?: string;
}

/** An intruder: an enemy that does not belong in this dish. */
export interface RecipeIntruder {
  /** ENEMIES id */
  enemy: string;
  /** other enemy ids that count as this intruder (e.g. pineapple chunks) */
  alias?: string[];
  it: string;
  en: string;
  /** Why this ticket leaves it out. */
  why: string;
  /** one-liner (first-sighting toast, cards) */
  line: string;
  /** 1..5 on Nonna’s outrage scale. An editorial choice. */
  popularity: number;
  /** A disputed inclusion or a recognised variation. */
  contested: boolean;
  /** the other side / nuance (always present when contested) */
  note: string;
  /** Actual published use of this ingredient in a different version. */
  variation: RecipeSource;
  /** best source for the claim */
  source: RecipeSource;
  /** Italian chef credited by that source (credit only) */
  chef?: string;
  /** finale only: the dish this crime comes from */
  fromDish?: string;
}

export interface RecipeQuote {
  /** Short excerpt from the linked publication. */
  text: string;
  translation?: string;
  /** who said / wrote it (a chef, an official text, a newspaper) */
  by: string;
  source: RecipeSource;
}

export interface RecipeDef {
  id: string;
  it: string;
  en: string;
  course: Course;
  origin: string;
  /** pasta shape / base */
  shape: string;
  /** Italian preposition + dish for toasts: "Panna nella Carbonara? NO!" */
  inDish: string;
  blurb: string;
  /** Short instruction shown as the doors open. */
  mission: string;
  /** Put the culprit named in the mission on screen as service begins. */
  featured: string | null;
  /** What to look, smell or listen for when the plate is ready. */
  finished: string;
  method: string;
  /** real ingredients in collection order */
  ingredients: RecipeIngredient[];
  intruders: RecipeIntruder[];
  /** dish-relevant extras (method crimes) allowed in the waves (≤ 20 % of weight) */
  extras: string[];
  /** authority sources + Italian chefs */
  sources: RecipeSource[];
  quote?: RecipeQuote;
  funFact: string;
  /** plated dish illustration: 'dish.<id>' (~120×80 world units) */
  sprite: string;
}

// ---------------------------------------------------------------------------
// The ingredients and their individual bonuses
// ---------------------------------------------------------------------------

const ING = (id: string, it: string, en: string, category: IngredientCategory, color: string): IngredientDef => {
  const b = BUFFS[category];
  return { id, it, en, sprite: 'ingr.' + id, category, mods: b.mods, buff: b.text, color };
};

/** Buffs by category (small and readable; they stack for the rest of the run). */
export const BUFFS: Record<IngredientCategory, { mods: StatMod[]; text: string }> = {
  rice: { mods: [{ stat: 'duration', add: 0.08 }], text: '+8% Duration' },
  pasta: { mods: [{ stat: 'duration', add: 0.08 }], text: '+8% Duration' },
  dough: { mods: [{ stat: 'duration', add: 0.08 }], text: '+8% Duration' },
  tomato: { mods: [{ stat: 'maxHp', mul: 1.1 }], text: '+10% Max HP' },
  oil: { mods: [{ stat: 'might', add: 0.05 }], text: '+5% Might' },
  aroma: { mods: [{ stat: 'area', add: 0.05 }], text: '+5% Area' },
  herb: { mods: [{ stat: 'recovery', add: 0.2 }], text: '+0.2 HP/s' },
  meat: { mods: [{ stat: 'might', add: 0.06 }], text: '+6% Might' },
  egg: { mods: [{ stat: 'maxHp', mul: 1.1 }], text: '+10% Max HP' },
  cheese: { mods: [{ stat: 'armor', add: 1 }], text: '+1 Armor' },
  spice: { mods: [{ stat: 'cooldown', add: -0.05 }], text: '−5% Cooldown' },
  fat: { mods: [{ stat: 'magnet', add: 0.15 }], text: '+15% Magnet' },
  water: { mods: [{ stat: 'area', add: 0.08 }], text: '+8% Area' },
  wine: { mods: [{ stat: 'luck', add: 0.08 }], text: '+8% Luck' },
  veg: { mods: [{ stat: 'moveSpeed', add: 0.05 }], text: '+5% Move speed' },
  nut: { mods: [{ stat: 'growth', add: 0.08 }], text: '+8% Growth' },
  sea: { mods: [{ stat: 'speed', add: 0.1 }], text: '+10% Projectile speed' },
  sweet: { mods: [{ stat: 'greed', add: 0.1 }], text: '+10% Coins' },
  fruit: { mods: [{ stat: 'luck', add: 0.08 }], text: '+8% Luck' },
  coffee: { mods: [{ stat: 'cooldown', add: -0.05 }], text: '−5% Cooldown' },
  leaven: { mods: [{ stat: 'growth', add: 0.08 }], text: '+8% Growth' },
};

/** Reward for collecting every real ingredient of the dish. */
export const RECIPE_COMPLETE = { mods: [{ stat: 'might', add: 0.1 }] as StatMod[], coins: 50, text: 'Full heal, +10% Might, +50 coins' };

export const INGREDIENTS: Record<string, IngredientDef> = {};
for (const d of [
  ING('spaghetti', 'Spaghetti', 'Spaghetti', 'pasta', '#f2d27a'),
  ING('bucatini', 'Bucatini', 'Hollow pasta strands', 'pasta', '#e7aa3a'),
  ING('trofie', 'Trofie', 'Twisted Ligurian pasta', 'pasta', '#f4d28a'),
  ING('fettuccine', "Fettuccine all'uovo", 'Fresh egg fettuccine', 'pasta', '#f0c860'),
  ING('tonnarelli', 'Tonnarelli', 'Tonnarelli (square egg spaghetti)', 'pasta', '#e8c25a'),
  ING('tagliatelle', "Tagliatelle all'uovo", 'Fresh egg tagliatelle', 'pasta', '#f3cf6a'),
  ING('pomodoro', 'Pomodoro', 'Tomatoes', 'tomato', '#e8382c'),
  ING('passata', 'Passata di pomodoro', 'Tomato passata', 'tomato', '#c8281f'),
  ING('olio', 'Olio extravergine', 'Extra-virgin olive oil', 'oil', '#c9b23a'),
  ING('aglio', 'Aglio', 'Garlic', 'aroma', '#f4ecd6'),
  ING('basilico', 'Basilico', 'Basil', 'herb', '#3f9a3a'),
  ING('guanciale', 'Guanciale', 'Guanciale (cured pork cheek)', 'meat', '#e8b4a0'),
  ING('tuorli', "Tuorli d'uovo", 'Egg yolks', 'egg', '#ffb21c'),
  ING('pecorino', 'Pecorino', 'Pecorino cheese', 'cheese', '#f3ead2'),
  ING('parmigiano', 'Parmigiano Reggiano', 'Parmigiano Reggiano', 'cheese', '#f2d48a'),
  ING('pepe', 'Pepe nero', 'Black pepper', 'spice', '#3a2e28'),
  ING('burro', 'Burro', 'Butter', 'fat', '#fbe58a'),
  ING('acqua', 'Acqua di cottura', 'Starchy pasta water', 'water', '#bfe3f2'),
  ING('vino', 'Vino', 'Dry wine', 'wine', '#f1e6a8'),
  ING('peperoncino', 'Peperoncino', 'Chili', 'spice', '#d8261c'),
  ING('manzo', 'Manzo macinato', 'Coarse-ground beef', 'meat', '#8a3a2a'),
  ING('pancetta', 'Pancetta', 'Fresh pancetta', 'meat', '#f0a8a0'),
  ING('soffritto', 'Soffritto', 'Onion, carrot and celery', 'veg', '#e88a3a'),
  ING('pinoli', 'Pinoli', 'Pine nuts', 'nut', '#ecd7a8'),
  ING('vongole', 'Vongole veraci', 'Clams', 'sea', '#c9b8a0'),
  ING('prezzemolo', 'Prezzemolo', 'Parsley', 'herb', '#4caa3e'),
  ING('impasto', 'Impasto napoletano', 'Neapolitan dough', 'dough', '#f3e3c0'),
  ING('mozzarella', 'Mozzarella', 'Mozzarella (fior di latte or bufala)', 'cheese', '#fbfbf4'),
  ING('origano', 'Origano', 'Oregano', 'aroma', '#6f8a3a'),
  // Pizza Diavola and the dolci (research extension)
  ING('salame', 'Salame piccante', 'Spicy Italian salami', 'meat', '#c2321c'),
  ING('scorza', 'Scorza', 'The fried cannolo shell', 'dough', '#d08a40'),
  ING('ricotta', 'Ricotta di pecora', "Sheep's milk ricotta", 'cheese', '#fbf8ee'),
  ING('cioccolato', 'Gocce di cioccolato', 'Chocolate chips', 'sweet', '#5a2e1a'),
  ING('canditi', 'Canditi', 'Candied orange and citrus peel', 'fruit', '#f68a1a'),
  ING('pistacchio', 'Pistacchio', 'Chopped pistachio', 'nut', '#7ec04a'),
  ING('farina', 'Farina di frumento', 'Wheat flour', 'dough', '#f6ead0'),
  ING('uvetta', 'Uvetta', 'Raisins', 'fruit', '#8a4a24'),
  ING('caffe', 'Caffè', 'Strong coffee', 'coffee', '#a76443'),
  ING('zucchero', 'Zucchero', 'Sugar', 'sweet', '#fdf9f0'),
  ING('mascarpone', 'Mascarpone', 'Mascarpone', 'cheese', '#ffedb9'),
  ING('savoiardi', 'Savoiardi', 'Ladyfingers', 'dough', '#f1b347'),
  ING('cacao', 'Cacao amaro', 'Unsweetened cocoa', 'spice', '#964732'),
  ING('lievito_madre', 'Lievito madre', 'Sourdough starter', 'leaven', '#efdfba'),
  ING('rigatoni', 'Rigatoni', 'Ridged pasta tubes', 'pasta', '#eeb75c'),
  ING('vitello', 'Vitello', 'Thin veal cutlets', 'meat', '#c26d55'),
  ING('crudo', 'Prosciutto crudo', 'Dry-cured ham', 'meat', '#d74d4c'),
  ING('salvia', 'Salvia', 'Sage', 'herb', '#60985c'),
  ING('sfoglia_verde', 'Sfoglia verde', 'Spinach pasta sheets', 'pasta', '#9db84c'),
  ING('sugo', 'Ragù bolognese', 'Bolognese meat sauce', 'meat', '#bb4b2d'),
  ING('besciamella', 'Besciamella', 'Béchamel', 'fat', '#ffefbe'),
  ING('melanzana', 'Melanzana', 'Aubergine', 'veg', '#9747ae'),
  ING('maccheroni', 'Maccheroni', 'Short pasta tubes', 'pasta', '#e8ac49'),
  ING('ricotta_salata', 'Ricotta salata', 'Salted ricotta', 'cheese', '#fff9e1'),
  ING('midollo', 'Midollo', 'Veal marrow', 'fat', '#ebac76'),
  ING('cipolla', 'Cipolla', 'Onion', 'veg', '#e1b458'),
  ING('riso', 'Riso Carnaroli', 'Carnaroli rice', 'rice', '#f8dea0'),
  ING('brodo', 'Brodo di carne', 'Beef broth', 'water', '#de9121'),
  ING('zafferano', 'Zafferano', 'Saffron threads', 'spice', '#ed6822'),
  ING('gelato', 'Gelato alla vaniglia', 'Vanilla gelato', 'sweet', '#fff0c4'),
  ING('acqua_fresca', 'Acqua', 'Fresh water', 'water', '#91d0ee'),
  ING('limone', 'Limone', 'Lemon', 'fruit', '#fbd22c'),
  ING('marsala', 'Marsala', 'Marsala wine', 'wine', '#ce701e'),
  ING('mandorle', 'Mandorle', 'Almonds', 'nut', '#c98031'),
  ING('fondente', 'Cioccolato fondente', 'Dark chocolate', 'sweet', '#743b28'),
]) INGREDIENTS[d.id] = d;

function ingr(id: string, step: string, note?: string): RecipeIngredient {
  const d = INGREDIENTS[id];
  if (!d) throw new Error('unknown ingredient ' + id);
  return { ...d, step, note };
}

// ---------------------------------------------------------------------------
// The menu
// ---------------------------------------------------------------------------

const TREVISO_INTRUDERS: RecipeIntruder[] = [
  {
    enemy: "panna", it: "Panna montata", en: "Whipped cream",
    why: "The Treviso restaurant builds a dense, silky cream from yolks, sugar and mascarpone. Whipped cream changes the texture.",
    line: "Mascarpone gives it body.",
    popularity: 4, contested: true,
    note: "Epicurious folds whipped cream into the mascarpone mixture for a lighter filling.",
    source: HOUSE.tiramisu, variation: EXAMPLES.tiramisu,
  },
  {
    enemy: "albume", it: "Albumi a neve", en: "Whipped egg whites",
    why: "For this particular tiramisù the yolks are whipped with sugar. The whites stay out, so the filling holds a clean edge when sliced.",
    line: "Here only the yolks go in.",
    popularity: 3, contested: true,
    note: "Esplosione di gusto whips pasteurised whites separately and folds them into the cream.",
    source: HOUSE.tiramisu, variation: EXAMPLES.whites,
  },
  {
    enemy: "liquore", it: "Liquore", en: "Liqueur",
    why: "The savoiardi at Le Beccherie are dipped in cooled coffee alone. That bitterness balances the sweet mascarpone.",
    line: "Dip in plain, cooled coffee.",
    popularity: 2, contested: true,
    note: "Tastes Better From Scratch offers coffee liqueur in the espresso dip.",
    source: HOUSE.tiramisu, variation: EXAMPLES.coffeeLiqueur,
  },
];

const dishes: RecipeDef[] = [
  {
    id: "pomodoro",
    mission: "Stop the ketchup. Crush tomatoes for the sauce.",
    featured: 'ketchup',
    finished: "Long strands to twirl, bright tomato sauce and the scent of fresh basil.",
    it: "Spaghetti al Pomodoro",
    en: "Spaghetti with tomato sauce",
    course: "Le Basi",
    origin: "Southern Italy (Naples and Campania), now eaten everywhere in Italy",
    shape: "Spaghetti (any shape works)",
    inDish: "negli Spaghetti al Pomodoro",
    blurb: "Tomatoes, olive oil, a clove of garlic and fresh basil. The ketchup bottle is already eyeing the pan.",
    method: "Warm garlic in olive oil, add crushed tomatoes and cook them down gently. Salt to taste. Finish al dente spaghetti in the pan with the sauce and a little pasta water. Add fresh basil off the heat.",
    ingredients: [
      ingr("olio", "Warm the olive oil in a wide pan."),
      ingr("aglio", "Soften the garlic gently in the oil.", "Or onion, spring onion or chili: a free choice"),
      ingr("pomodoro", "Crush the tomatoes and simmer until thick.", "Ripe peeled plum tomatoes"),
      ingr("spaghetti", "Finish the spaghetti in the sauce with pasta water.", "Any shape works"),
      ingr("basilico", "Take the pan off the heat and tear in the basil.", "Fresh, added off the heat"),
    ],
    intruders: [
      {
        enemy: "ketchup",
        it: "Ketchup",
        en: "Ketchup",
        why: "Tomatoes, garlic and olive oil cook down into a sauce that clings to the strands. Ketchup brings sugar and vinegar to a pan where we want to taste the tomatoes and fresh basil.",
        line: "Simmer crushed tomatoes with olive oil.",
        popularity: 5,
        contested: false,
        note: "Japanese Napolitan gets its tang from ketchup. Here the tomatoes have time to simmer.",
        source: HOUSE.pomodoro, variation: EXAMPLES.napolitan,
      },
      {
        enemy: "polpetta",
        it: "Polpette",
        en: "Meatballs (piled on the spaghetti)",
        why: "Big meatballs change the balance of this simple plate. Try them as a second course in the same tomato sauce, with bread to catch the last spoonful.",
        line: "Just tomato, garlic and basil.",
        popularity: 2,
        contested: true,
        note: "Lidia Bastianich serves the meatballs with spaghetti. Try them as a separate course after this plate.",
        source: HOUSE.pomodoro, variation: EXAMPLES.meatballs,
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken",
        why: "Here the spaghetti finishes in tomato sauce so each strand picks up its flavour. A sliced chicken breast can have a plate of its own.",
        line: "Serve the chicken separately.",
        popularity: 2,
        contested: false,
        note: "Marlene Koch mixes sliced chicken breast with a fresh pomodoro sauce.",
        source: HOUSE.pomodoro, variation: EXAMPLES.pomodoroChicken,
      },
    ],
    extras: ["spezzato", "forbici", "scotta", "scotta_mini", "pentola"],
    sources: [
      { name: "Gennarino Esposito on spaghetti al pomodoro", url: "https://www.lacucinaitaliana.it/article/spaghetti-pomodoro-regole-gennarino-esposito/", lang: "it", chef: "Gennarino Esposito", publisher: "La Cucina Italiana" },
      { name: "Sughi di pomodoro sciuè sciuè: 5 errori che facciamo spesso (Dissapore)", url: "https://www.dissapore.com/grande-notizia/sughi-al-pomodoro-veloci-5-errori/", lang: "it" },
      { name: "La ricetta perfetta dello chef: spaghetti alla Don Alfonso (Scatti di Gusto)", url: "https://www.scattidigusto.it/la-ricetta-perfetta-dello-chef-spaghetti-alla-don-alfonso", lang: "it", year: "2014" },
      { name: "Spaghetti al pomodoro (Giallo Zafferano blog, Amici in cucina)", url: "https://blog.giallozafferano.it/amicincucina/spaghetti-al-pomodoro/", lang: "it" },
      { name: "Angry chef reacts to the 11 worst crimes committed against Italian food (Euronews)", url: "https://www.euronews.com/culture/2022/02/18/angry-chef-reacts-to-the-11-worst-crimes-committed-against-italian-food", lang: "en", year: "2022", chef: "Vincenzo's Plate (Vincenzo Prosperi)" },
    ],
    quote: { text: "fate appassire nell'olio quel che preferite fra cipolla, cipollotto, aglio, peperoncino", translation: "Soften in the oil whichever you prefer: onion, spring onion, garlic or chili.", by: "Dissapore", source: { name: "Sughi di pomodoro sciuè sciuè: 5 errori che facciamo spesso (Dissapore)", url: "https://www.dissapore.com/grande-notizia/sughi-al-pomodoro-veloci-5-errori/", lang: "it" } },
    funFact: "Chef Gennarino Esposito uses basil twice, once in the sauce and again to finish the spaghetti.",
    sprite: "dish.pomodoro",
  },
  {
    id: "carbonara",
    mission: "Fend off the cream. Stir in the yolks off the heat.",
    featured: 'panna',
    finished: "The yolks coat every strand. Listen to the crunch of guanciale.",
    it: "Spaghetti alla Carbonara",
    en: "Spaghetti carbonara",
    course: "Primi Romani",
    origin: "Rome, Lazio. The first recipes were printed in the 1950s, and where the dish began is still argued over",
    shape: "Spaghetti or spaghettoni. Rigatoni and mezze maniche are common and accepted in Roman trattorie.",
    inDish: "nella Carbonara",
    blurb: "Guanciale, yolks, Pecorino Romano and pepper. Keep the bowl away from the stove to get that Roman silk.",
    method: "Render guanciale until crisp. Whisk pasteurised yolks with grated Pecorino and black pepper. Toss hot spaghetti with the rendered fat. Off the heat, stir in the egg mixture and a splash of pasta water until glossy. Top with the crisp guanciale.",
    ingredients: [
      ingr("guanciale", "Render the guanciale until crisp. Save the fat.", "Cured pork cheek, rendered until crisp"),
      ingr("tuorli", "Whisk pasteurised yolks in a bowl.", "Use pasteurised yolks for this off-heat sauce"),
      ingr("pecorino", "Grate Pecorino into the yolks.", "Grate the Pecorino Romano very finely"),
      ingr("pepe", "Grind black pepper into the mixture.", "Freshly ground, and plenty of it"),
      ingr("spaghetti", "Toss the hot pasta with the fat. Stir in the eggs off the heat.", "Rigatoni and mezze maniche are accepted in Roman trattorie"),
    ],
    intruders: [
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream (and crème fraîche)",
        why: "Beat the yolks with Pecorino. Toss with the hot pasta, rendered fat and a little cooking water off the heat. The sauce should coat the strands without a drop of cream.",
        line: "Yolks, Pecorino and pasta water make it creamy.",
        popularity: 5,
        contested: false,
        note: "Chef Gabriele keeps the sauce to yolks, Pecorino and pepper with the guanciale. The Schwartz version uses double cream.",
        source: HOUSE.carbonara, variation: EXAMPLES.garlicCream,
      },
      {
        enemy: "cipolla",
        it: "Cipolla",
        en: "Onion",
        why: "Many pasta sauces start with an onion. For this Carbonara, start with the guanciale on its own. Heat it gently to release its fat, then let the edges crisp.",
        line: "Start with strips of guanciale in a cold pan.",
        popularity: 4,
        contested: false,
        note: "The Schwartz recipe cooks a chopped onion with the other vegetables.",
        source: HOUSE.carbonara, variation: EXAMPLES.garlicCream,
      },
      {
        enemy: "bacon",
        it: "Bacon affumicato",
        en: "Smoked bacon",
        why: "Smoked bacon brings a pronounced smoky flavour. Guanciale gives us crisp edges, a softer centre and the rendered pork fat we toss through the pasta.",
        line: "Use guanciale, cured pork cheek.",
        popularity: 4,
        contested: false,
        note: "Gordon Ramsay offers streaky bacon or pancetta in his quick version.",
        source: HOUSE.carbonara, variation: EXAMPLES.ramsay,
      },
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "Garlic has appeared in older versions. In this pan, freshly crushed black pepper seasons the egg and cheese, and the guanciale flavours the fat.",
        line: "Let the guanciale and pepper speak.",
        popularity: 3,
        contested: true,
        note: "Ramsay slices garlic into the pan with the bacon.",
        source: HOUSE.carbonara, variation: EXAMPLES.ramsay,
      },
      {
        enemy: "parmesan",
        it: "Parmigiano (al posto del pecorino)",
        en: "Parmesan instead of Pecorino",
        why: "The sharp, salty sheep’s cheese gives the sauce its bite. Replacing all of it with Parmigiano makes a milder dish. Taste before you salt the pasta water.",
        line: "Keep Pecorino Romano in the mix.",
        popularity: 3,
        contested: true,
        note: "Ramsay uses Grana Padano or Parmesan. Some Roman cooks blend cheeses. Our ticket asks for Pecorino alone.",
        source: HOUSE.carbonara, variation: EXAMPLES.ramsay,
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken",
        why: "The guanciale does two jobs. Its fat goes into the sauce and its crisp strips go back at the very end. Chicken breast cannot do both.",
        line: "The only meat here is crisp guanciale.",
        popularity: 3,
        contested: false,
        note: "Leggo’s makes a chicken and pea version using seasoned chicken sausages.",
        source: HOUSE.carbonara, variation: EXAMPLES.chickenPea,
      },
      {
        enemy: "piselli",
        it: "Piselli",
        en: "Peas",
        why: "Sweet peas work well in other pasta dishes. Here, all the contrast to that silky sauce comes from crunchy pork and coarsely cracked pepper.",
        line: "Top it with crisp guanciale and pepper.",
        popularity: 2,
        contested: false,
        note: "The frozen peas in Ramsay’s version go in near the end.",
        source: HOUSE.carbonara, variation: EXAMPLES.ramsay,
      },
      {
        enemy: "funghi",
        it: "Funghi",
        en: "Mushrooms",
        why: "Mushrooms release water as they cook. We want the guanciale to render in its own fat and the edges of each strip to crisp up.",
        line: "Keep the pan for the guanciale.",
        popularity: 2,
        contested: false,
        note: "Ramsay slices two mushrooms for his quick carbonara.",
        source: HOUSE.carbonara, variation: EXAMPLES.ramsay,
      },
      {
        enemy: "prosciutto",
        it: "Prosciutto cotto",
        en: "Cooked ham",
        why: "Thin slices of cooked ham give little fat back to the pan. Cut the guanciale into thicker strips so they can brown outside and stay tender in the middle.",
        line: "Use guanciale for its fat and crunch.",
        popularity: 2,
        contested: false,
        note: "The Schwartz recipe uses slices of cooked ham.",
        source: HOUSE.carbonara, variation: EXAMPLES.garlicCream,
      },
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "As the pan warms, clear fat collects around the guanciale. Save some for tossing the pasta and you can leave the butter in the fridge.",
        line: "The guanciale makes its own cooking fat.",
        popularity: 2,
        contested: false,
        note: "The DVO version sautés the meat and onion in butter. Here we render the fat from the cheek.",
        source: HOUSE.carbonara, variation: EXAMPLES.hamButter,
      },
    ],
    extras: ["scatoletta", "pentolaunica"],
    sources: [
      { ...HOUSE.carbonara, chef: "Chef Gabriele", publisher: "In Cucina con Chef Gabriele" },
      { name: "Carbonara, la vera ricetta originale (Sky TG24)", url: "https://tg24.sky.it/salute-e-benessere/approfondimenti/carbonara-ricetta-originale", lang: "it" },
      { name: "History of Carbonara (Vincenzo's Plate)", url: "https://www.vincenzosplate.com/history-of-carbonara/", lang: "en" },
      { name: "Pasta alla Carbonara di Luciano Monosilio (Italia Squisita video recipe)", url: "https://italiasquisita.net/it/video-ricette/pasta-alla-carbonara-di-luciano-monosilio", lang: "it", chef: "Luciano Monosilio; Italia Squisita", publisher: "Italia Squisita" },
      { name: "Carbonara, la ricetta perfetta di Luciano Monosilio (Scatti di Gusto)", url: "https://www.scattidigusto.it/2018/04/05/carbonara-ricetta-perfetta-luciano-monosilio/", lang: "it", year: "2018", chef: "Luciano Monosilio" },
      { name: "Spaghetti alla Carbonara recipe (Vincenzo's Plate, Italian YouTube cook who campaigns for 'no cream in carbonara')", url: "https://www.vincenzosplate.com/spaghetti-alla-carbonara-recipe/", lang: "en", chef: "Vincenzo's Plate (Vincenzo Prosperi)" },
      { name: "Videoricette: la carbonara di Max Mariola (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/videoricette-la-carbonara-di-max-mariola/", lang: "it", chef: "Max Mariola" },
    ],
    quote: { text: "No cream, no garlic, no onion.", by: "Vincenzo’s Plate", source: { name: "Spaghetti alla Carbonara", url: "https://www.vincenzosplate.com/spaghetti-alla-carbonara-recipe/comment-page-5/", lang: "en" } },
    funFact: "Long spaghetti and short rigatoni both work. With rigatoni you can tuck a piece of guanciale inside a tube.",
    sprite: "dish.carbonara",
  },
  {
    id: "alfredo",
    mission: "Keep the chicken out. Toss butter and cheese until silky.",
    featured: 'pollo',
    finished: "Butter and Parmigiano melt into a glossy coat on each ribbon.",
    it: "Fettuccine Alfredo",
    en: "Fettuccine Alfredo (fettuccine al burro)",
    course: "Primi Romani",
    origin: "Rome, Lazio",
    shape: "Fresh egg fettuccine, rolled very thin",
    inDish: "nelle Fettuccine Alfredo",
    blurb: "Fresh egg ribbons, butter and Parmigiano. Toss them at the table before the sauce has time to cool.",
    method: "Cook thin fresh egg fettuccine briefly. Toss them hard with soft butter, finely grated Parmigiano Reggiano and a little pasta water until butter and cheese melt into a silky coating. Restaurants traditionally finish it at the table.",
    ingredients: [
      ingr("fettuccine", "Cook the thin egg ribbons briefly. Save some water.", "Fresh egg fettuccine, rolled very thin"),
      ingr("burro", "Lift the hot pasta onto soft butter.", "Lots of it: the family calls it \"al triplo burro\""),
      ingr("parmigiano", "Shower the ribbons with finely grated cheese.", "In Alfredo the cheese is Parmigiano. Our Carbonara uses Pecorino."),
      ingr("acqua", "Toss with a splash of pasta water until glossy.", "Starchy pasta water emulsifies butter and cheese"),
    ],
    intruders: [
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "Scoop the fettuccine straight from the pot onto soft butter. Add finely grated Parmigiano and toss. The water clinging to the ribbons helps turn the two into a sauce.",
        line: "Butter and Parmigiano make the sauce.",
        popularity: 5,
        contested: false,
        note: "The Kitchn makes a richer shrimp sauce with heavy cream.",
        source: HOUSE.alfredo, variation: EXAMPLES.shrimp,
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken",
        why: "Chicken Alfredo has a following of its own. In the Roman version we’re cooking, the point is the way butter and Parmigiano coat each fresh egg ribbon.",
        line: "Serve these ribbons on their own.",
        popularity: 5,
        contested: false,
        note: "Betty Crocker adds cooked chicken breast to fettuccine with broccoli.",
        source: HOUSE.alfredo, variation: EXAMPLES.broccoli,
      },
      {
        enemy: "alfredo",
        it: "Panna e pollo",
        en: "Creamy chicken 'Alfredo'",
        why: "Leave the jar closed. A few brisk turns in a warm dish bind the butter, cheese and a splash of pasta water. Serve as soon as the ribbons look glossy.",
        line: "Toss the sauce together as you serve.",
        popularity: 5,
        contested: false,
        note: "The chicken and broccoli version makes a separate sauce with cream and garlic.",
        source: HOUSE.alfredo, variation: EXAMPLES.broccoli,
      },
      {
        enemy: "broccoli",
        it: "Broccoli",
        en: "Broccoli",
        why: "The ribbons need room to move as you toss them through butter and grated cheese. Save the florets for a plate of orecchiette with broccoli.",
        line: "Give the egg ribbons room to tumble.",
        popularity: 2,
        contested: false,
        note: "In the Betty Crocker recipe, the florets join the pasta for the last few minutes of boiling.",
        source: HOUSE.alfredo, variation: EXAMPLES.broccoli,
      },
      {
        enemy: "gamberi",
        it: "Gamberi",
        en: "Shrimp",
        why: "Shrimp in a cream sauce is another variation. Our short list is fresh egg fettuccine, butter, Parmigiano and a little of the water from the pot.",
        line: "Toss with butter and Parmigiano.",
        popularity: 2,
        contested: false,
        note: "The Kitchn serves pan-seared shrimp on noodles in a Parmesan cream sauce.",
        source: HOUSE.alfredo, variation: EXAMPLES.shrimp,
      },
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "There’s no frying pan of garlic butter here. The heat of the fettuccine itself softens the butter the rest of the way as you toss.",
        line: "Use plain softened butter.",
        popularity: 2,
        contested: false,
        note: "Betty Crocker calls for minced garlic and a little garlic powder.",
        source: HOUSE.alfredo, variation: EXAMPLES.broccoli,
      },
      {
        enemy: "parmesan",
        it: "Formaggio in barattolo",
        en: "Pre-grated cheese in a shaker",
        why: "Keep the shaker closed. Grate Parmigiano Reggiano finely just before serving and add it in stages, so it spreads evenly over the ribbons.",
        line: "Grate fresh Parmigiano.",
        popularity: 1,
        contested: false,
        note: "The cook at Common Sense Home tried cheese from a green can and preferred the flavour of freshly grated cheese.",
        source: HOUSE.alfredo, variation: EXAMPLES.shaker,
      },
    ],
    extras: ["scotta", "scotta_mini"],
    sources: [
      HOUSE.alfredo,
      { name: "Vi racconto la storia di mio nonno Alfredo di Lelio (Gambero Rosso, Ines Di Lelio)", url: "https://www.gamberorosso.it/rubriche/storie/vi-racconto-la-storia-di-mio-nonno-alfredo-di-lelio-inventore-delle-note-fettuccine-allalfredo/", lang: "it" },
      { name: "Fettuccine Alfredo (Turismo Roma, City of Rome)", url: "https://www.turismoroma.it/it/page/fettuccine-alfredo", lang: "it" },
      { name: "The Real Alfredo (Saveur)", url: "https://www.saveur.com/article/Kitchen/The-Real-Alfredo/", lang: "en" },
    ],
    quote: { text: "seguendo un ritmo ternario, come fosse un Valzer", translation: "Follow a three-beat rhythm, like a waltz.", by: "Alfredo alla Scrofa, on tossing the pasta", source: HOUSE.alfredo },
    funFact: "At Alfredo alla Scrofa the mantecatore mixes the pasta in a three-beat rhythm at the table. Watch those forks dance.",
    sprite: "dish.alfredo",
  },
  {
    id: "amatriciana",
    mission: "Turn away the garlic. Render the guanciale until crisp.",
    featured: 'aglio',
    finished: "The rendered guanciale gives the tomatoes a deep, savoury finish.",
    it: "Bucatini all'Amatriciana",
    en: "Bucatini all'amatriciana",
    course: "Primi Romani",
    origin: "Amatrice, Lazio",
    shape: "Spaghetti in Amatrice's own municipal (De.C.O.) recipe; bucatini is the Roman favourite; rigatoni and mezze maniche are common in Roman trattorie.",
    inDish: "nell'Amatriciana",
    blurb: "The table wants the Amatrice version. Render the guanciale, add tomato and chilli, then grate the Pecorino.",
    method: "Render guanciale strips, splash in dry white wine, then add tomatoes and chili and cook briefly. Many cooks lift the guanciale out and return it at the end so it stays crisp. Toss with spaghetti or bucatini and finish with grated pecorino.",
    ingredients: [
      ingr("guanciale", "Render strips of guanciale. Set the crisp bits aside.", "Guanciale tipo Amatriciano"),
      ingr("vino", "Deglaze the pan with dry white wine.", "A splash of dry white wine"),
      ingr("pomodoro", "Add the tomatoes to the pan.", "San Marzano, peeled or fresh"),
      ingr("peperoncino", "Add a little chili and simmer briefly.", "Chili and/or black pepper: the STG allows both"),
      ingr("bucatini", "Toss the bucatini with the sauce and crisp guanciale.", "The Roman pairing. In Amatrice, try spaghetti."),
      ingr("pecorino", "Finish with a snowfall of grated pecorino.", "Amatrice's own pecorino or Pecorino Romano"),
    ],
    intruders: [
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "The Amatrice version starts with guanciale. A splash of dry wine lifts the browned bits from the pan and the tomatoes pick up all that flavour.",
        line: "Flavour the tomatoes with guanciale.",
        popularity: 5,
        contested: false,
        note: "The Amatrice specification explicitly leaves garlic out. Share the Pasta minces three cloves into the sauce.",
        source: HOUSE.amatriciana, variation: EXAMPLES.pancetta,
      },
      {
        enemy: "cipolla",
        it: "Cipolla",
        en: "Onion",
        why: "Onion is part of the argument between different schools of Amatriciana. We follow the Amatrice version here and let the tomatoes bring the sweetness.",
        line: "Our Amatrice pan starts with guanciale.",
        popularity: 5,
        contested: true,
        note: "Share the Pasta softens a diced onion in the rendered fat.",
        source: HOUSE.amatriciana, variation: EXAMPLES.pancetta,
      },
      {
        enemy: "bacon",
        it: "Pancetta o bacon",
        en: "Pancetta (or bacon)",
        why: "Pancetta comes from the belly. For this version, cut guanciale from the cheek into strips, render it and return the crisp pieces to the sauce near the end.",
        line: "Choose guanciale, cured pork cheek.",
        popularity: 4,
        contested: true,
        note: "Share the Pasta starts with thick-cut pancetta. This order calls for guanciale.",
        source: HOUSE.amatriciana, variation: EXAMPLES.pancetta,
      },
      {
        enemy: "parmesan",
        it: "Parmigiano",
        en: "Parmesan",
        why: "The sharpness of Pecorino balances the rich guanciale and sweet tomato. Scatter it over the sauced bucatini just before serving.",
        line: "Finish with grated Pecorino.",
        popularity: 2,
        contested: true,
        note: "The other sauce finishes with grated Parmigiano Reggiano.",
        source: HOUSE.amatriciana, variation: EXAMPLES.pancetta,
      },
    ],
    extras: ["spezzato", "scotta", "scotta_mini"],
    sources: [
      { name: "Disciplinare Amatriciana Tradizionale STG (copy hosted by Regione Veneto)", url: "https://elezioni2020.regione.veneto.it/documents/10701/3259398/disciplinare_amatriciana_tradizionale_stg.pdf/63e210c6-6444-4ed9-8629-4fc20cab7345", lang: "it", year: "2020" },
      { name: "Giornata internazionale dell'Amatriciana: storia e ricetta originale (Sky TG24)", url: "https://tg24.sky.it/lifestyle/2026/03/06/giornata-amatriciana-storia-ricetta-originale", lang: "it", year: "2026" },
      { name: "Carlo Cracco: chi tocca l'Amatriciana, mettendoci l'aglio in camicia, muore (Dissapore)", url: "https://www.dissapore.com/grande-notizia/carlo-cracco-aglio-in-camicia-nellamatriciana/", lang: "it", year: "2015" },
    ],
    quote: { text: "non prevede l’impiego di ingredienti quali aglio cipolla o pancetta", translation: "It leaves out ingredients such as garlic, onion and pancetta.", by: "Amatriciana Tradizionale, recipe specification", source: HOUSE.amatriciana },
    funFact: "Amatriciana has been an EU 'Traditional Speciality Guaranteed' since March 2020. After the 2016 earthquake, restaurants everywhere served 'amatriciana solidale' to help the town.",
    sprite: "dish.amatriciana",
  },
  {
    id: "cacioepepe",
    mission: "Keep butter away. Bind the cheese with pasta water.",
    featured: 'burro',
    finished: "There’s black pepper in every bite and not a clump of cheese in sight.",
    it: "Tonnarelli Cacio e Pepe",
    en: "Cacio e pepe",
    course: "Primi Romani",
    origin: "Rome and the Lazio countryside (shepherds' cooking)",
    shape: "Tonnarelli (fresh square-cut egg spaghetti, the Roman classic) or dried spaghetti; short shapes such as mezze maniche are also seen in Rome.",
    inDish: "nella Cacio e Pepe",
    blurb: "Tonnarelli, Pecorino Romano and black pepper. The trick is in the starchy water you save from the pot.",
    method: "Toast cracked pepper and loosen it with pasta water. Whisk grated Pecorino with lukewarm (not boiling) pasta water into a paste. Finish tonnarelli in the pepper water, then off the heat toss in the cheese cream, adding water until it coats.",
    ingredients: [
      ingr("tonnarelli", "Boil the tonnarelli. Save some starchy water.", "Or dried spaghetti"),
      ingr("pepe", "Toast cracked pepper in a dry pan.", "Toasted and cracked"),
      ingr("acqua", "Loosen the pepper with pasta water. Finish the pasta in it.", "Lukewarm and starchy: it makes the cream"),
      ingr("pecorino", "Mix cheese with lukewarm pasta water. Toss off the heat.", "Pecorino Romano DOP: 'cacio' is the old word for cheese"),
    ],
    intruders: [
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "Finely grated Pecorino already carries the fat for this sauce. Bring it together with lukewarm pasta water and toss it through the tonnarelli off the heat.",
        line: "Whisk Pecorino with starchy water.",
        popularity: 5,
        contested: false,
        note: "Bon Appétit uses butter to help bring the sauce together.",
        source: HOUSE.cacioepepe, variation: EXAMPLES.butter,
      },
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "If the cheese clumps, start by checking the heat. Let the pan cool a little and whisk the cheese with lukewarm pasta water before tossing.",
        line: "Starch helps the Pecorino stay smooth.",
        popularity: 4,
        contested: false,
        note: "The James Beard Foundation recipe whisks heavy cream into the Pecorino mixture.",
        source: HOUSE.cacioepepe, variation: EXAMPLES.cream,
      },
      {
        enemy: "parmesan",
        it: "Parmigiano",
        en: "Parmesan",
        why: "Here cacio means the sheep’s cheese Pecorino Romano. Its salt and sharpness stand up to a generous grinding of toasted pepper.",
        line: "Our cacio is Pecorino Romano.",
        popularity: 4,
        contested: true,
        note: "Damn Delicious seasons the sauce with Parmesan. Our three-ingredient version calls for Pecorino Romano.",
        source: HOUSE.cacioepepe, variation: EXAMPLES.parmesan,
      },
      {
        enemy: "olio",
        it: "Olio d'oliva",
        en: "Olive oil",
        why: "For this version the cracked pepper goes straight into a dry pan. When you can smell it, add a little of the starchy water from the pot.",
        line: "Toast the pepper in a dry pan.",
        popularity: 3,
        contested: true,
        note: "The James Beard Foundation recipe whisks extra-virgin olive oil into the sauce.",
        source: HOUSE.cacioepepe, variation: EXAMPLES.cream,
      },
    ],
    extras: ["scotta", "scotta_mini", "pentola"],
    sources: [
      { name: "Caso cacio e pepe BBC: ricette scorrette (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/attualita/caso-cacio-pepe-bbc/", lang: "it", year: "2025" },
      { name: "La ricetta vera della cacio e pepe (Gambero Rosso)", url: "https://www.gamberorosso.it/attualita/ricetta-vera-cacio-pepe/", lang: "it" },
      { name: "Cacio e pepe: 5 errori da non fare (Dissapore)", url: "https://www.dissapore.com/ricette/cacio-e-pepe-5-errori-da-non-fare/", lang: "it" },
      { name: "Max cucina l'Italia: Cacio e pepe (Sky TG24, Max Mariola)", url: "https://tg24.sky.it/lifestyle/ricette/cacio-e-pepe-ricetta", lang: "it" },
      { name: "Gambero Rosso: Videoricette, spaghetti cacio e pepe di Max Mariola", url: "https://www.gamberorosso.it/notizie/videoricette-spaghetti-cacio-e-pepe-di-max-mariola/", lang: "it", chef: "Max Mariola" },
    ],
    funFact: "Tonnarelli have a square cross-section. Try rolling one between your fingers before it goes into the pot.",
    sprite: "dish.cacioepepe",
  },
  {
    id: "margherita",
    mission: "Repel the pineapple. Leave a puffy rim on the dough.",
    featured: 'ananas_pezzo',
    finished: "A light, puffy rim frames little pools of mozzarella and tomato.",
    it: "Pizza Margherita",
    en: "Margherita pizza",
    course: "Le Pizze",
    origin: "Naples, Campania",
    shape: "Neapolitan dough of wheat flour, water, salt and brewer's yeast (the AVPN also allows a natural starter). It is stretched by hand, never with a rolling pin or press, into a soft disc no wider than 35 cm with a raised rim (cornicione), then baked 60-90 s in a wood-fired oven at about 485 °C (EU STG figures).",
    inDish: "sulla Margherita",
    blurb: "A hand-stretched base, crushed tomato, soft mozzarella and fresh basil. Keep the pineapple off this order.",
    method: "Stretch the dough by hand into a disc no wider than 35 cm with a puffy rim. Spread raw crushed tomatoes, add torn fior di latte or buffalo mozzarella, a few basil leaves and olive oil. Bake 60-90 seconds in a wood-fired oven at about 485 °C.",
    ingredients: [
      ingr("impasto", "Stretch the dough by hand. Keep the rim puffy.", "Stretched by hand, never with a rolling pin, no wider than 35 cm"),
      ingr("pomodoro", "Spread raw crushed tomatoes in a spiral.", "Raw crushed peeled tomatoes"),
      ingr("mozzarella", "Tear the mozzarella and scatter it over the sauce.", "Fior di latte or buffalo mozzarella"),
      ingr("basilico", "Lay a few fresh basil leaves on top.", "A few fresh leaves"),
      ingr("olio", "Drizzle with olive oil and bake in a blazing hot oven.", "A drizzle before the oven"),
    ],
    intruders: [
      {
        enemy: "ananas",
        alias: ["ananas_pezzo"],
        it: "Ananas",
        en: "Pineapple",
        why: "Pineapple is a different order. This pizza keeps its topping light so the crushed tomatoes, soft mozzarella and fresh basil all come through.",
        line: "Top with mozzarella and fresh basil.",
        popularity: 5,
        contested: true,
        note: "Neapolitan pizzaiolo Gino Sorbillo serves a pineapple creation of his own. This is a Margherita order.",
        source: HOUSE.napoli, variation: EXAMPLES.sorbillo,
      },
      {
        enemy: "hawaiana",
        it: "Prosciutto e ananas",
        en: "Ham & pineapple 'Hawaiian'",
        why: "Ham and pineapple make a Hawaiian. For this Margherita, leave space between the pieces of mozzarella so you can still see the tomato underneath.",
        line: "That table ordered a Hawaiian!",
        popularity: 5,
        contested: true,
        note: "Sally’s Hawaiian pizza pairs cooked ham with pineapple. Both toppings belong to that order.",
        source: HOUSE.napoli, variation: EXAMPLES.hawaiian,
      },
      {
        enemy: "macchiata",
        it: "Ketchup",
        en: "Ketchup on pizza",
        why: "Crush the tomatoes by hand, season lightly and spread a thin layer inside the rim. They will cook in the oven. Ketchup would make the base much sweeter.",
        line: "Spread raw crushed tomatoes.",
        popularity: 3,
        contested: false,
        note: "Gino Sorbillo even created a pizza with ketchup. This dough gets crushed tomatoes.",
        source: HOUSE.napoli, variation: EXAMPLES.sorbillo,
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken on pizza",
        why: "The hand-stretched centre is thin. A few pieces of mozzarella and basil are enough to dress it without piling on a heavy topping.",
        line: "Keep the centre light and thin.",
        popularity: 3,
        contested: false,
        note: "Simply Stacie starts with pieces of cooked chicken for a barbecue pizza.",
        source: HOUSE.napoli, variation: EXAMPLES.barbecue,
      },
      {
        enemy: "bbq",
        it: "Salsa barbecue",
        en: "BBQ sauce",
        why: "The sweet, smoky flavour of barbecue sauce would dominate the mild mozzarella. Our base is simply crushed tomatoes with a little salt.",
        line: "Use a thin layer of crushed tomatoes.",
        popularity: 2,
        contested: false,
        note: "The barbecue pizza uses smoky sauce as its base.",
        source: HOUSE.napoli, variation: EXAMPLES.barbecue,
      },
      {
        enemy: "cheddar",
        it: "Cheddar",
        en: "Cheddar",
        why: "Choose fior di latte or buffalo mozzarella. Drain it and dot small pieces across the sauce so the cheese melts in soft white islands.",
        line: "Tear mozzarella into small pieces.",
        popularity: 1,
        contested: false,
        note: "Simply Stacie melts cheddar over chicken and bacon.",
        source: HOUSE.napoli, variation: EXAMPLES.barbecue,
      },
      {
        enemy: "pepperoni",
        it: "Peperoni",
        en: "Bell peppers (the 'pepperoni' mix-up)",
        why: "Two orders have crossed. In Italian, peperoni are peppers. If you want spicy salami try a Diavola. This Margherita gets mozzarella and basil.",
        line: "Just tomato, basil, mozzarella and oil.",
        popularity: 2,
        contested: true,
        note: "The American pepperoni and peppers pizza has both sausage and strips of sweet pepper.",
        source: HOUSE.napoli, variation: EXAMPLES.peppers,
      },
    ],
    extras: [],
    sources: [
      { name: "AVPN (Associazione Verace Pizza Napoletana) International Regulations 2024 (English)", url: "https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ENG.pdf", lang: "en", year: "2024" },
      { name: "AVPN Disciplinare 2022 (Italian)", url: "https://www.pizzanapoletana.org/public/pdf/Disciplinare_AVPN_2022.pdf", lang: "it", year: "2022" },
      { name: "Commission Regulation (EU) No 97/2010 entering 'Pizza Napoletana' in the register of Traditional Specialities Guaranteed (STG/TSG)", url: "https://eur-lex.europa.eu/eli/reg/2010/97/oj", lang: "en", year: "2010" },
      { name: "Dissapore: Pizza napoletana STG, the disciplinare changes (hand stretching only: no rolling pin, no mechanical press)", url: "https://www.dissapore.com/alimentazione/pizza-napoletana-stg-cambia-il-disciplinare-e-si-conferma-unassurdita/", lang: "it" },
      { name: "Scatti di Gusto: Mozzarella vs fiordilatte on pizza", url: "https://www.scattidigusto.it/2012/07/05/bufala-vieni-a-vedere-se-sulla-pizza-ci-va-mozzarella-o-fiordilatte/", lang: "it", year: "2012" },
      { name: "Sorbillo pizza ananas, la reazione degli utenti (Open)", url: "https://www.open.online/2023/12/31/sorbillo-pizza-ananas-reazione-utenti-video/", lang: "it", year: "2023" },
      { name: "Pineapple pizza at MasterChef, Cannavacciuolo (Gambero Rosso)", url: "https://www.gamberorosso.it/attualita/pizza-ananas-cannavacciuolo-masterchef/", lang: "it", year: "2024", chef: "Antonino Cannavacciuolo" },
      { name: "Franco Pepe's pineapple pizza (Gambero Rosso)", url: "https://www.gamberorosso.it/ristoranti/ananas-pizza-franco-pepe/", lang: "it", year: "2019" },
      { name: "Angry chef reacts to the 11 worst crimes committed against Italian food (Euronews)", url: "https://www.euronews.com/culture/2022/02/18/angry-chef-reacts-to-the-11-worst-crimes-committed-against-italian-food", lang: "en", year: "2022", chef: "Vincenzo's Plate (Vincenzo Prosperi)" },
      { ...EXAMPLES.sorbillo, chef: "Gino Sorbillo", publisher: "Gambero Rosso" },
    ],
    funFact: "The Naples pizza association lists both Margherita and Marinara. Compare the toppings before you let the mozzarella through.",
    sprite: "dish.margherita",
  },
  {
    id: "marinara",
    mission: "Guard the garlic and oregano from runaway mozzarella.",
    featured: 'filante',
    finished: "Garlic and oregano come through as soon as the pizza leaves the oven.",
    it: "Pizza Marinara",
    en: "Marinara pizza",
    course: "Le Pizze",
    origin: "Naples, Campania. It is considered the oldest of the classic Neapolitan pizzas",
    shape: "The same Neapolitan dough and wood-fired bake as the Margherita (hand-stretched, max 35 cm, raised rim).",
    inDish: "sulla Marinara",
    blurb: "A sailor’s pizza with tomato, garlic, oregano and olive oil. The seafood has come to the wrong oven.",
    method: "Stretch the Neapolitan dough by hand. Top with raw crushed tomatoes, slices of peeled garlic, a generous pinch of dried oregano and a drizzle of olive oil. Bake for about a minute in a wood-fired oven. No cheese of any kind.",
    ingredients: [
      ingr("impasto", "Stretch the dough by hand, leaving a raised rim.", "The same hand-stretched Neapolitan dough"),
      ingr("pomodoro", "Spread crushed raw tomatoes inside the rim.", "Raw crushed peeled tomatoes"),
      ingr("aglio", "Peel the garlic and slice it thinly over the sauce.", "Sliced peeled garlic"),
      ingr("origano", "Rub dried oregano between your fingers over the pizza.", "A generous pinch, dried"),
      ingr("olio", "Drizzle with olive oil. Bake until the rim blisters.", "A drizzle of extra-virgin olive oil"),
    ],
    intruders: [
      {
        enemy: "filante",
        alias: ["bocconcino"],
        it: "Mozzarella",
        en: "Mozzarella (any cheese)",
        why: "The sauce stays in full view on a Marinara. Slice the garlic thinly, rub oregano between your fingers and drizzle oil over the tomatoes. Leave the mozzarella for the Margherita.",
        line: "This pizza gets garlic and oregano.",
        popularity: 2,
        contested: false,
        note: "Millie’s recipe tops a marinara sauce with three cheeses. Naples gives the name Marinara to the whole pizza.",
        source: HOUSE.napoli, variation: EXAMPLES.threeCheese,
      },
      {
        enemy: "gamberi",
        it: "Gamberi",
        en: "Prawns (seafood)",
        why: "The seafaring name is a clue to the story of this pizza. The toppings are tomato, garlic, oregano and olive oil, even on a table right by the water.",
        line: "This sailors’ pizza carries no seafood.",
        popularity: 2,
        contested: false,
        note: "The Australian Sports Commission’s seafood pizza includes prawns, scallops and mussels.",
        source: HOUSE.napoli, variation: EXAMPLES.prawns,
      },
      {
        enemy: "vongola",
        it: "Vongole",
        en: "Clams (seafood)",
        why: "A pizza with clams is a different order. For this Marinara, spread crushed tomatoes inside the rim and scatter thin slices of garlic over them.",
        line: "Keep the clams for spaghetti.",
        popularity: 2,
        contested: false,
        note: "Forno Bravo’s white pizza uses shucked clams. Save those for the seafood counter.",
        source: HOUSE.napoli, variation: EXAMPLES.clams,
      },
      {
        enemy: "parmesan",
        it: "Formaggio grattugiato",
        en: "Grated cheese",
        why: "Skip the grated cheese on this pizza. A pinch of dried oregano, crushed between your fingers, perfumes the whole pie.",
        line: "Scatter oregano over the tomatoes.",
        popularity: 1,
        contested: false,
        note: "In the three-cheese recipe, grated Parmesan joins cheddar and mozzarella over a marinara sauce.",
        source: HOUSE.napoli, variation: EXAMPLES.threeCheese,
      },
      {
        enemy: "cheddar",
        it: "Cheddar",
        en: "Cheddar",
        why: "The Marinara goes into the oven with a drizzle of extra-virgin olive oil over the garlic, oregano and tomatoes. No layer of melted cheese covers them.",
        line: "There’s no cheese on this one.",
        popularity: 2,
        contested: false,
        note: "Cheddar is one of three cheeses scattered over Millie’s pizza.",
        source: HOUSE.napoli, variation: EXAMPLES.threeCheese,
      },
    ],
    extras: [],
    sources: [
      { name: "AVPN International Regulations 2024 (English)", url: "https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ENG.pdf", lang: "en", year: "2024" },
      { name: "Commission Regulation (EU) No 97/2010, Pizza Napoletana STG", url: "https://eur-lex.europa.eu/eli/reg/2010/97/oj", lang: "en", year: "2010" },
      { name: "Scatti di Gusto: The best marinara pizzas in Naples", url: "https://www.scattidigusto.it/pizzerie/migliori-pizze-marinara-napoli", lang: "it" },
    ],
    funFact: "Marinara can mean a tomato sauce or a seafood mix on other menus. Here the name belongs to a whole pizza.",
    sprite: "dish.marinara",
  },
  {
    id: "diavola",
    mission: "Chase off the bell peppers. Slice the spicy salami thin.",
    featured: 'pepperoni',
    finished: "The spicy salami has curled at the edges and stained the cheese red.",
    it: "Pizza Diavola",
    en: "Spicy salami pizza (Italy's 'pepperoni pizza')",
    course: "Le Pizze",
    origin: "No documented birthplace: a standard on pizzeria menus all over Italy. Its spicy salami recalls Neapolitan and Calabrian cured meats",
    shape: "Standard Italian pizzeria dough (Neapolitan-style or thinner regional styles), baked in a hot oven.",
    inDish: "sulla Diavola",
    blurb: "Italy's spicy salami pizza, the 'she-devil'. Abroad they call it 'pepperoni pizza', but in Italy 'peperoni' are bell peppers: the heat comes from salame piccante and chilli.",
    method: "Spread crushed tomatoes on the stretched dough and add mozzarella or fior di latte. Lay on thin slices of spicy Italian salami and bake until they curl and release their red fat. Finish with chilli oil or chilli flakes for more heat.",
    ingredients: [
      ingr("impasto", "Stretch a disc of dough by hand.", "Neapolitan-style or a thinner regional dough"),
      ingr("pomodoro", "Spread the tomatoes up to the rim.", "Crushed peeled tomatoes, such as San Marzano"),
      ingr("mozzarella", "Scatter torn mozzarella over the sauce.", "Fior di latte or mozzarella"),
      ingr("salame", "Layer thin slices of spicy Italian salami.", "Salamino piccante, spianata calabra or salame napoletano; some Campania pizzerias use spreadable 'nduja"),
      ingr("olio", "Drizzle with oil. Bake until the salami curls.", "Plain, or as chilli oil"),
      ingr("peperoncino", "For extra heat, finish with chili flakes.", "Optional: flakes or chilli oil, for extra heat"),
    ],
    intruders: [
      {
        enemy: "salame_usa",
        it: "\"Pepperoni\"",
        en: "Pepperoni (the American sausage, and the word)",
        why: "American pepperoni is a close cousin. In this pizzeria the slices are salame piccante. Cut them thin so the edges curl and a little of the spicy fat runs across the cheese.",
        line: "Ask for salame piccante.",
        popularity: 4,
        contested: true,
        note: "The American recipe takes sliced pepperoni. Here the pizzaiolo reaches for salame piccante.",
        source: HOUSE.diavola, variation: EXAMPLES.peppers,
      },
      {
        enemy: "pepperoni",
        it: "Peperoni",
        en: "Bell peppers (the 'pepperoni' mix-up)",
        why: "A single extra P makes for a confusing order. Italian peperoni are peppers. The Diavola here gets its heat from salame piccante and a pinch of chilli.",
        line: "Peperoni are peppers. We want hot salami.",
        popularity: 2,
        contested: false,
        note: "In Italian, peperoni are peppers. In the linked American recipe the cook uses both sausage and peppers.",
        source: HOUSE.diavola, variation: EXAMPLES.peppers,
      },
      {
        enemy: "ananas",
        alias: ["ananas_pezzo"],
        it: "Ananas",
        en: "Pineapple (the 'pepperoni & pineapple' combo)",
        why: "The house Diavola puts the heat of spicy salami against the mildness of fior di latte. Pineapple would take that combination in a sweet direction.",
        line: "Let the hot salami bring the fire.",
        popularity: 4,
        contested: true,
        note: "Emily Bites puts pineapple and turkey pepperoni together on one pizza.",
        source: HOUSE.diavola, variation: EXAMPLES.pineapple,
      },
      {
        enemy: "bbq",
        it: "Salsa barbecue",
        en: "BBQ sauce",
        why: "Our base is crushed tomato. As the salami heats up, its red oil seasons the sauce without any help from a sweet barbecue glaze.",
        line: "Spread crushed tomatoes under the salami.",
        popularity: 2,
        contested: false,
        note: "Barbecue sauce gives Simply Stacie’s chicken pizza a smoky sweetness. Our heat comes from salami.",
        source: HOUSE.diavola, variation: EXAMPLES.barbecue,
      },
      {
        enemy: "cheddar",
        it: "Cheddar",
        en: "Cheddar",
        why: "Fior di latte melts around the spicy salami. Drain it first so the centre of the pizza stays light as it bakes.",
        line: "Use fior di latte to balance the heat.",
        popularity: 2,
        contested: false,
        note: "In the barbecue version, the cook melts cheddar across the whole pizza.",
        source: HOUSE.diavola, variation: EXAMPLES.barbecue,
      },
    ],
    extras: [],
    sources: [
      HOUSE.diavola,
      { name: "Le migliori pizze diavola in Campania (Scatti di Gusto)", url: "https://www.scattidigusto.it/migliori-pizze-diavola-in-campania", lang: "it" },
      { name: "Pizza pepperoni: cos'è, da dove nasce e perché non c'entra nulla con i peperoni (Cookist)", url: "https://www.cookist.it/pizza-pepperoni-cos-e/", lang: "it" },
      { name: "Pepperoni: cosa sono e perché stanno sulla pizza (Agrodolce)", url: "https://www.agrodolce.it/pepperoni-salame", lang: "it" },
      { name: "Ooni: Why Italians don't eat pepperoni on their pizza (or at all)", url: "https://uk.ooni.com/blogs/ooni-insights/why-italians-dont-eat-pepperoni", lang: "en" },
      { name: "Tasting Table: Why you shouldn't expect pepperoni pizza on menus in Italy", url: "https://www.tastingtable.com/2041004/why-no-pepperoni-pizza-italy/", lang: "en" },
      { name: "Gambero Rosso International: how the classic pizzas most loved by Italians were born", url: "https://www.gamberorossointernational.com/?p=398165", lang: "en" },
    ],
    funFact: "'Diavola' means 'she-devil', for the heat. To get something like a pepperoni pizza in Italy, ask for a diavola or a pizza al salame piccante: 'peperoni' are bell peppers.",
    sprite: "dish.diavola",
  },
  {
    id: "ragu",
    mission: "Send the spaghetti packing. Serve ribbons of egg pasta.",
    featured: 'fantasma',
    finished: "The sauce has cooked down just enough to cling to the tagliatelle.",
    it: "Tagliatelle al Ragù",
    en: "Tagliatelle with Bolognese meat ragù",
    course: "Dal Nord",
    origin: "Bologna, Emilia-Romagna. The recipe was registered by the Accademia Italiana della Cucina in 1982 and updated in 2023",
    shape: "Fresh egg tagliatelle (the Bologna pairing). The same ragù also goes into lasagne verdi, and Bolognese custom allows it on dry pasta such as rigatoni or maccheroni. Spaghetti is the classic complaint.",
    inDish: "nel Ragù",
    blurb: "Bologna's slow-cooked meat sauce, registered by the Accademia Italiana della Cucina (1982, updated 2023) and served on fresh egg tagliatelle.",
    method: "Soften onion, carrot and celery in oil with fresh pancetta. Brown coarse ground beef, add wine, then passata and a little concentrate. Simmer 2-3 hours, adding light broth and, if you like, milk. Toss with egg tagliatelle; Parmigiano at the table.",
    ingredients: [
      ingr("pancetta", "Render the fresh pancetta with a little oil.", "Fresh pork pancetta, never smoked"),
      ingr("soffritto", "Slowly soften onion, carrot and celery in the fat.", "Onion, carrot and celery"),
      ingr("manzo", "Brown the coarsely ground beef.", "Coarse-ground beef; some pork is allowed"),
      ingr("vino", "Add wine and let it evaporate.", "Red or dry white"),
      ingr("passata", "Simmer with passata, concentrate and broth for 2–3 hours.", "Plus a little double concentrate"),
      ingr("tagliatelle", "Toss the egg ribbons with the slow-cooked sauce.", "Fresh egg tagliatelle"),
    ],
    intruders: [
      {
        enemy: "fantasma",
        it: "Spaghetti",
        en: "Spaghetti bolognese",
        why: "Spaghetti Bolognese is famous around the world. In our Bologna kitchen, coarse pieces of beef and pancetta cling to wide ribbons of fresh egg tagliatelle.",
        line: "Use broad ribbons of egg tagliatelle.",
        popularity: 5,
        contested: true,
        note: "Irish Beef spoons the sauce over spaghetti. Look for wide ribbons of fresh egg pasta on this ticket.",
        source: HOUSE.ragu, variation: EXAMPLES.bolognese,
      },
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "The soffritto in this version has three vegetables. Chop the onion, carrot and celery finely and let them soften slowly alongside the pancetta.",
        line: "Soften onion, carrot and celery.",
        popularity: 4,
        contested: false,
        note: "The Irish Beef version uses two cloves of garlic. Bologna’s published version lists garlic among the ingredients to leave out.",
        source: HOUSE.ragu, variation: EXAMPLES.bolognese,
      },
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "Fresh egg tagliatelle pick up the sauce as it is. If you like a softer edge to the ragù, a little whole milk can go in during the simmer.",
        line: "Let the meat sauce coat the ribbons.",
        popularity: 3,
        contested: true,
        note: "Plays Well With Butter finishes the sauce with heavy cream. We keep the tagliatelle version to a long reduction.",
        source: HOUSE.ragu, variation: EXAMPLES.creamRagu,
      },
      {
        enemy: "bacon",
        it: "Pancetta affumicata",
        en: "Smoked pancetta (or bacon)",
        why: "Fresh pancetta releases the fat that helps cook the vegetables. Smoky bacon would change the flavour of the entire pot over a long simmer.",
        line: "Use fresh, unsmoked pancetta.",
        popularity: 2,
        contested: false,
        note: "Irish Beef offers smoked bacon lardons as an alternative to pancetta.",
        source: HOUSE.ragu, variation: EXAMPLES.bolognese,
      },
      {
        enemy: "polpetta",
        it: "Polpette",
        en: "Meatballs",
        why: "Brown the coarsely ground beef in the pan with the pancetta and vegetables. The little morsels will catch in the folds of the egg pasta.",
        line: "Break up the beef as it browns.",
        popularity: 1,
        contested: true,
        note: "Chef Diego Bongiovanni rolls the mince into little meatballs and serves them in tomato sauce on fresh tagliatelle. Same ribbons, different order.",
        source: HOUSE.ragu, variation: EXAMPLES.meatballTagliatelle,
      },
    ],
    extras: ["timer"],
    sources: [
      HOUSE.ragu,
      { name: "Accademia Italiana della Cucina: Ragù alla bolognese, ricetta aggiornata 20 aprile 2023 (PDF)", url: "https://accademiaitalianadellacucina.it/sites/default/files/Rag%C3%B9%20alla%20bolognese%20-%20ricetta%20aggiornata%2020%20aprile%202023.pdf", lang: "it", year: "2023" },
      { name: "Accademia Italiana della Cucina: announcement of the updated ragù recipe", url: "https://accademiaitalianadellacucina.it/en/node/62013", lang: "en", year: "2023" },
      { name: "Camera di Commercio di Bologna: press release on depositing the renewed ragù recipe (20 April 2023, PDF)", url: "https://www.bo.camcom.gov.it/sites/default/files/comunicazione/comunicati/2023/comunicato%20stampa%20deposito%20rinnovata%20ricetta%20vero%20Rag%C3%B9%20alla%20bolognese%2020%20aprile%202023.pdf", lang: "it", year: "2023" },
      { name: "Bologna city heritage sheet: Tagliatella al ragù (PDF)", url: "https://assets.culturabologna.it/ddbb8840-5178-4a44-b17b-de32ecf6f74e-2022-tagliatella-al-ragu.pdf", lang: "it", year: "2022" },
      { name: "Dissapore: Ragù alla bolognese, aggiornata la ricetta ufficiale: pancetta e manzo al posto della 'cartella'", url: "https://www.dissapore.com/notizie/ragu-alla-bolognese-aggiornata-la-ricetta-ufficiale-pancetta-e-manzo-al-posto-della-cartella/", lang: "it", year: "2023" },
      { name: "The secret to authentic Bolognese sauce (Vincenzo's Plate)", url: "https://www.vincenzosplate.com/the-secret-to-authentic-bolognese-sauce/", lang: "en", chef: "Vincenzo's Plate (Vincenzo Prosperi)" },
    ],
    quote: { text: "Per le tagliatelle il suo uso è da escludere.", translation: "For tagliatelle, leave it out.", by: "Bologna, on finishing ragù with cream", source: { name: "Tagliatella al ragù", url: "https://assets.culturabologna.it/ddbb8840-5178-4a44-b17b-de32ecf6f74e-2022-tagliatella-al-ragu.pdf", lang: "it" } },
    funFact: "Whole milk is an official, optional ingredient of the registered recipe, and so are olive oil and a light broth. Thickening with flour is forbidden, and so is brandy.",
    sprite: "dish.ragu",
  },
  {
    id: "pesto",
    mission: "Swap the cashews for pine nuts. Keep the basil cool.",
    featured: 'anacardo',
    finished: "There’s a little bright green pesto tucked into every twist of trofie.",
    it: "Trofie al Pesto Genovese",
    en: "Trofie with Genoese basil pesto",
    course: "Dal Nord",
    origin: "Genoa, Liguria",
    shape: "Trofie, trenette (often 'avvantaggiate' with potatoes and green beans), and also mandilli de sea (thin silk-handkerchief sheets), testaroli and gnocchi",
    inDish: "nel Pesto",
    blurb: "Genoa's raw green sauce: Genoese basil, olive oil, pine nuts, garlic, salt, Parmigiano and Sardinian pecorino, pounded in a marble mortar.",
    method: "Crush garlic and pine nuts in a marble mortar. Work in the basil and coarse salt, then the grated cheeses. Loosen with olive oil. Toss off the heat with trofie or trenette, sometimes boiled with potato and green beans.",
    ingredients: [
      ingr("aglio", "Crush the garlic in a marble mortar.", "Ideally from Vessalico"),
      ingr("pinoli", "Pound the pine nuts into the garlic."),
      ingr("basilico", "Grind basil with coarse salt, a few leaves at a time.", "Basilico Genovese DOP"),
      ingr("parmigiano", "Work in finely grated Parmigiano.", "Or Grana Padano"),
      ingr("pecorino", "Add grated Sardinian pecorino.", "Fiore Sardo or another Sardinian pecorino"),
      ingr("olio", "Loosen the pesto with a thin stream of olive oil.", "Extra-virgin, ideally Ligurian"),
      ingr("trofie", "Toss the hot trofie with the pesto off the heat.", "Or trenette, often cooked with potato and green beans"),
    ],
    intruders: [
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "Basil should be the first thing you smell. Pound the leaves with the other ingredients, add oil in a thin stream and use a little pasta water if the pesto is too thick.",
        line: "Loosen the paste with olive oil.",
        popularity: 4,
        contested: false,
        note: "RicettaSprint combines pesto with cooking cream. Here a few drops from the pasta pot help the pesto spread.",
        source: HOUSE.pesto, variation: EXAMPLES.creamPesto,
      },
      {
        enemy: "anacardo",
        it: "Anacardi",
        en: "Cashews",
        why: "The mortar recipe here calls for pine nuts. Work them into the garlic until the mixture is smooth, then add a handful of basil at a time.",
        line: "Pound pine nuts with the garlic.",
        popularity: 3,
        contested: false,
        note: "The jarred pesto lists cashews. The Genoa competition specifies pine nuts.",
        source: HOUSE.pesto, variation: EXAMPLES.jar,
      },
      {
        enemy: "olio",
        it: "Olio di semi (girasole)",
        en: "Seed oil (sunflower oil)",
        why: "Sunflower oil is a common jar substitution. Choose a gentle extra-virgin olive oil and work it into the paste a little at a time.",
        line: "Use extra-virgin olive oil.",
        popularity: 3,
        contested: false,
        note: "Sunflower oil is the first ingredient on this commercial label. In the mortar we use extra-virgin olive oil.",
        source: HOUSE.pesto, variation: EXAMPLES.jar,
      },
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "Extra-virgin olive oil loosens this pesto at room temperature. Toss the trofie away from the stove so the leaves keep their fresh aroma.",
        line: "Add olive oil in a thin stream.",
        popularity: 3,
        contested: true,
        note: "La Cucina Italiana traces butter to an early printed recipe. Our kitchen follows the current Genoa competition recipe.",
        source: HOUSE.pesto, variation: EXAMPLES.mortar,
      },
      {
        enemy: "cheddar",
        it: "Cheddar",
        en: "Cheddar in place of Parmigiano and Pecorino",
        why: "We use two cheeses. Grate the Parmigiano and the sharper Pecorino separately and work them into the green paste before the oil goes in.",
        line: "Grate Parmigiano and Pecorino.",
        popularity: 1,
        contested: true,
        note: "Somebody Feed Seb pairs cheddar with walnuts for a different basil pesto.",
        source: HOUSE.pesto, variation: EXAMPLES.cheddar,
      },
    ],
    extras: ["lama"],
    sources: [
      HOUSE.pesto,
      { name: "Visit Italy: Pesto genovese, ricetta", url: "https://www.visititaly.eu/it/cibo-e-sapori/pesto-genovese-ricetta", lang: "it" },
      { name: "Italia.it (official tourism portal): Pesto alla genovese", url: "https://www.italia.it/it/liguria/cosa-fare/pesto-alla-genovese", lang: "it" },
      { name: "Scatti di Gusto: Pesto al mortaio, la ricetta di Roberto Panizza (Genoese restaurateur behind the World Pesto Championship)", url: "https://www.scattidigusto.it/pesto-al-mortaio-la-ricetta-di-roberto-panizza-da-fare-a-casa/", lang: "it", year: "2019" },
      { name: "Associazione Palatifini: World Pesto Championship, who we are", url: "https://www.pestochampionship.it/who-we-are/?lang=en", lang: "en" },
    ],
    quote: { text: "Il burro no, è reato, non scherziamo. Sarebbe come mettere la panna nella carbonara", translation: "Butter, no, that's a crime, let's not joke. It would be like putting cream in carbonara.", by: "A waitress at a Genoa pesto restaurant, to Internazionale (2023)", source: { name: "Internazionale: Caccia al pesto perfetto", url: "https://www.internazionale.it/essenziale/notizie/tom-landolfi/2023/01/04/caccia-pesto-perfetto", lang: "it", year: "2023" } },
    funFact: "Potatoes and green beans boiled with the pasta are traditional ('trenette avvantaggiate'). Genoa even hosts a World Pesto al Mortaio Championship.",
    sprite: "dish.pesto",
  },
  {
    id: "vongole",
    mission: "Block the cheese. Save every drop of clam juice.",
    featured: 'parmesan',
    finished: "The last toss brings the clam juices and olive oil together.",
    it: "Spaghetti alle Vongole",
    en: "Spaghetti with clams",
    course: "Dal Sud e dal Mare",
    origin: "Naples, Campania",
    shape: "Spaghetti (also vermicelli or linguine)",
    inDish: "nelle Vongole",
    blurb: "Naples on a plate: clams, olive oil, garlic, parsley and the sea's own juices clinging to spaghetti. No cheese, no cream, no butter.",
    method: "Warm garlic and chilli in olive oil. Steam the clams with a splash of white wine until fully cooked, then drain and filter the liquid. Finish very al dente spaghetti in the juices, tossing until glossy. Add parsley off the heat.",
    ingredients: [
      ingr("olio", "Warm extra-virgin olive oil in a wide pan.", "Extra-virgin olive oil: the only fat"),
      ingr("aglio", "Let garlic perfume the oil over low heat.", "Warmed gently in the oil"),
      ingr("peperoncino", "Add a little chili.", "A little chili"),
      ingr("vongole", "Scrub the clams and discard any open or broken shells.", "Vongole veraci"),
      ingr("vino", "Steam thoroughly in wine. Discard unopened clams and strain the juices.", "A splash of white wine"),
      ingr("spaghetti", "Finish the spaghetti in the clam juices.", "Or vermicelli or linguine"),
      ingr("prezzemolo", "Take the pan off the heat and add chopped parsley.", "Added off the heat"),
    ],
    intruders: [
      {
        enemy: "vongola",
        it: "Formaggio",
        en: "Cheese on clams",
        why: "The liquid in the shells is the heart of this dish. Strain it carefully, then toss it with the spaghetti and olive oil so it coats the strands.",
        line: "Keep the clam juices front and centre.",
        popularity: 5,
        contested: true,
        note: "Progresso serves its clam linguine under a crust of breadcrumbs and shredded Parmesan.",
        source: HOUSE.vongole, variation: EXAMPLES.clamSauce,
      },
      {
        enemy: "parmesan",
        it: "Parmigiano grattugiato",
        en: "Grated Parmesan",
        why: "Grated Parmigiano is a familiar way to finish many plates of pasta. Here we reach for parsley, so the first taste is still the salty sweetness of the clams.",
        line: "Finish with chopped parsley.",
        popularity: 5,
        contested: true,
        note: "Epicurious offers grated Parmesan with its white clam sauce. This order gets fresh parsley.",
        source: HOUSE.vongole, variation: EXAMPLES.whiteClam,
      },
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "For this version the pan starts with extra-virgin olive oil, garlic and chilli. A vigorous toss with the clam juices and starchy pasta brings the sauce together.",
        line: "Warm the garlic in olive oil.",
        popularity: 4,
        contested: true,
        note: "The River Café cooks the clams in oil and butter, then tosses in more butter with the spaghetti.",
        source: HOUSE.vongole, variation: EXAMPLES.butteryClams,
      },
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "Finish the spaghetti in the strained clam juices. The starch on the pasta helps the oil and juices form a glossy coating that still tastes of the sea.",
        line: "Clam juices and starch make the sauce.",
        popularity: 3,
        contested: false,
        note: "The Epicurious recipe adds whipping cream to the clam juices. We let the starch from the pasta bind them.",
        source: HOUSE.vongole, variation: EXAMPLES.whiteClam,
      },
    ],
    extras: [],
    sources: [
      HOUSE.vongole,
      { name: "In cucina: spaghetto a vongole (Italy Segreta)", url: "https://italysegreta.com/it/in-cucina-spaghetto-a-vongole/", lang: "it" },
      { name: "I 7 errori più frequenti che non vanno commessi quando si preparano gli spaghetti alle vongole (Centro Meteo Italiano / Il Messaggero network)", url: "https://www.centrometeoitaliano.it/attualita/i-7-errori-piu-frequenti-che-non-vanno-commessi-quando-si-preparano-gli-spaghetti-alle-vongole-175750/", lang: "it" },
      { name: "Spaghetti alle vongole, 4 errori da evitare se volete un piatto perfetto (Dissapore)", url: "https://www.dissapore.com/cucina/spaghetti-alle-vongole-4-errori-da-evitare-se-volete-un-piatto-perfetto/", lang: "it" },
    ],
    quote: { text: "your waiter will look at you with an expression you will not forget", by: "Vincenzo’s Plate, on asking for cheese on clams", source: { name: "Five Italian food mistakes", url: "https://www.vincenzosplate.com/italian-food-mistakes-americans-make/", lang: "en" } },
    funFact: "Naples has 'spaghetti con le vongole fujute' ('with the escaped clams'): cherry tomatoes, garlic, chili and olive oil, and no clams at all.",
    sprite: "dish.vongole",
  },
  {
    id: "cannoli",
    mission: "Hold off the whipped cream. Fill crisp shells with ricotta.",
    featured: 'panna',
    finished: "The shell snaps at the first bite. The ricotta inside is still cool.",
    it: "Cannoli Siciliani",
    en: "Sicilian cannoli",
    course: "I Dolci",
    origin: "Sicily, traditionally Palermo and Carnival. Listed among Italy's traditional agri-food products (PAT)",
    shape: "A thin dough of flour, lard, sugar and Marsala or wine, wrapped round metal tubes and fried until bubbly and crisp: the scorza. Never puff pastry.",
    inDish: "nei Cannoli",
    blurb: "Sicily's crunchy tube: a fried scorza filled at the last moment with sweet sheep's ricotta, chocolate chips and candied orange.",
    method: "Fry thin dough round metal tubes until crisp. Sieve drained sheep's ricotta with sugar and chocolate chips. Fill just before serving and garnish with candied orange and pistachio.",
    ingredients: [
      ingr("scorza", "Wrap thin dough around tubes and fry until crisp.", "Fried, never puff pastry; the dough varies from town to town"),
      ingr("ricotta", "Drain the sheep’s ricotta until thick.", "Cow’s milk ricotta is a common substitute outside Sicily"),
      ingr("zucchero", "Sweeten the ricotta, then sieve until smooth."),
      ingr("cioccolato", "Fold chocolate chips into the filling.", "Traditional in the filling, though not mandatory"),
      ingr("canditi", "Fill the shells just before serving. Add candied peel.", "Candied orange peel or a candied cherry at the ends"),
      ingr("pistacchio", "Dip the ends in chopped pistachios.", "Chopped, at the ends: optional"),
    ],
    intruders: [
      {
        enemy: "panna",
        it: "Panna montata",
        en: "Whipped cream filling",
        why: "Drain sheep’s milk ricotta, then sweeten it and press it through a sieve. That gives the filling a smooth texture and a little tang, even before the chocolate chips go in.",
        line: "Fill the shell with sweet ricotta.",
        popularity: 4,
        contested: false,
        note: "Afelia fills the shells with whipped double cream. Here the tang comes from smooth sheep’s ricotta.",
        source: HOUSE.cannoli, variation: EXAMPLES.whipped,
      },
      {
        enemy: "sfoglia",
        it: "Pasta sfoglia",
        en: "Puff pastry instead of the fried shell",
        why: "The scorza is a thin sheet of dough wrapped around a metal tube and fried until blistered. Baked puff pastry makes a different sort of cream horn.",
        line: "Fry the shell until crisp.",
        popularity: 2,
        contested: false,
        note: "Cookist wraps strips of puff pastry into horns for baking. Our shells are fried.",
        source: HOUSE.cannoli, variation: EXAMPLES.horns,
      },
      {
        enemy: "fluo",
        it: "Ripieni colorati",
        en: "Neon-coloured fillings (artificial colours)",
        why: "The ricotta stays pale inside our shell. Chopped pistachios and candied orange peel add bright colour and a different texture at each end.",
        line: "Use pistachios and orange peel.",
        popularity: 2,
        contested: true,
        note: "David Venable suggests red or green food colouring for a festive filling. Our colour comes from fruit and pistachios.",
        source: HOUSE.cannoli, variation: EXAMPLES.candy,
      },
    ],
    extras: ["ammuddato"],
    sources: [
      HOUSE.cannoli,
      { name: "I cannoli siciliani (Sale&Pepe)", url: "https://www.salepepe.it/ricette/dolci-dessert/pasticceria/dolcetti/cannoli-siciliani/", lang: "it" },
      { name: "Cannoli siciliani di ricotta, ricetta tradizionale (GialloZafferano blog)", url: "https://blog.giallozafferano.it/mastercheffa/cannoli-siciliani-di-ricotta/", lang: "it" },
      { name: "Working Against Fakes: The Case of the Cannolo Siciliano (Italy Magazine)", url: "https://www.italymagazine.com/featured-story/working-against-fakes-case-cannolo-siciliano", lang: "en", year: "2013" },
      { name: "3 dolci di Corrado Assenza per ricordare il bar di Noto (Scatti di Gusto)", url: "https://www.scattidigusto.it/caffe-sicilia-chiuso-3-dolci-di-corrado-assenza-per-ricordare-il-bar-di-noto", lang: "it", chef: "Corrado Assenza" },
      { name: "Cannoli siciliani fatti in casa: ricetta tradizionale vs quella di Ciccio Sultano (Scatti di Gusto)", url: "https://www.scattidigusto.it/cannoli-siciliani-fatti-in-casa-ricetta-tradizionale-vs-quella-di-ciccio-sultano", lang: "it", chef: "Ciccio Sultano" },
      { name: "I migliori cannoli siciliani di Palermo (Dissapore)", url: "https://www.dissapore.com/locali/palermo-cannoli-siciliani-migliori/", lang: "it" },
    ],
    funFact: "Cannoli were originally a Carnival pastry. Sicilian shops fill them to order so the shell stays crunchy.",
    sprite: "dish.cannoli",
  },
  {
    id: "panettone",
    mission: "Fight the margarine. Give the sourdough time to rise.",
    featured: 'margarina',
    finished: "Pull a slice apart and the golden crumb comes away in soft strands.",
    it: "Panettone",
    en: "Panettone (Milanese Christmas bread)",
    course: "I Dolci",
    origin: "Milan, Lombardy",
    shape: "A tall dome of soft sweet bread leavened with sourdough, baked in a paper mould and cooled hanging upside down.",
    inDish: "nel Panettone",
    blurb: "Give Milan’s Christmas bread two long rises. Keep the dough rich with butter and yolks and fold in the fruit at the end.",
    method: "Feed the lievito madre, knead flour, sugar, yolks and plenty of butter in long stages, fold in raisins and candied peel, let it rise for hours, bake, then hang it upside down to cool.",
    ingredients: [
      ingr("lievito_madre", "Refresh the sourdough starter.", "Give the starter several refreshments"),
      ingr("farina", "Knead flour and starter into the first dough.", "Wheat flour"),
      ingr("zucchero", "Mix in the sugar gradually."),
      ingr("tuorli", "Add the yolks in stages, kneading between additions.", "Eggs or egg yolks"),
      ingr("burro", "Knead in soft butter and give the dough time to rise.", "Soft enough to knead into the dough in stages"),
      ingr("uvetta", "Fold in plump raisins.", "Soak and dry them before folding them in"),
      ingr("canditi", "Add candied peel. Proof, bake and cool upside down.", "Candied orange and citron peel"),
    ],
    intruders: [
      {
        enemy: "margarina",
        it: "Margarina",
        en: "Margarine instead of butter",
        why: "Our Milanese dough gets its richness from butter. Work it in gradually, giving the dough time to absorb each piece before you add the next.",
        line: "Knead in softened butter in stages.",
        popularity: 3,
        contested: false,
        note: "Chef Enza Arena offers margarine for her vegan version. This ticket follows a butter-rich Milanese dough.",
        source: HOUSE.panettone, variation: EXAMPLES.vegan,
      },
      {
        enemy: "palma",
        it: "Olio di palma",
        en: "Palm oil and vegetable fats",
        why: "Butter flavours both stages of the dough. Save some for the second mix and let the dough become smooth again before folding in the fruit.",
        line: "Butter gives this dough its aroma.",
        popularity: 3,
        contested: false,
        note: "Bistefani lists palm oil in a gianduia filling. The butter in that loaf is a separate ingredient. We are baking a plain fruit loaf.",
        source: HOUSE.panettone, variation: EXAMPLES.gianduia,
      },
      {
        enemy: "lievito",
        it: "Lievito di birra",
        en: "Baker's yeast instead of sourdough",
        why: "A lively sourdough starter is the heart of this version. Feed it before you begin and judge the first rise by how much the dough has grown.",
        line: "Let the sourdough rise slowly.",
        popularity: 1,
        contested: true,
        note: "Il Cucchiaio d’Argento offers a home recipe leavened with baker’s yeast. Ours starts with lievito madre.",
        source: HOUSE.panettone, variation: EXAMPLES.yeast,
      },
      {
        enemy: "conservante",
        it: "Conservanti",
        en: "Preservatives",
        why: "At this table you should see fruit in every slice. We have no chocolate filling to preserve. Cool the loaf completely before wrapping.",
        line: "Start with a lively sourdough.",
        popularity: 1,
        contested: true,
        note: "Balocco lists potassium sorbate in a chocolate cream filling. Our unfilled panettone follows a different ingredient list.",
        source: HOUSE.panettone, variation: EXAMPLES.maxi,
      },
    ],
    extras: [],
    sources: [
      HOUSE.panettone,
      { name: "Il panettone potrebbe cambiare legge (Dissapore)", url: "https://www.dissapore.com/spesa/il-panettone-potrebbe-cambiare-legge-scollandosi-di-dosso-tutta-questa-tradizione/", lang: "it", year: "2026" },
      { name: "Il decalogo del panettone perfetto (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/il-decalogo-del-panettone-perfetto-secondo-laccademia-dei-maestri-del-lievito-madre-e-del-panettone-italiano/", lang: "it", chef: "Accademia dei Maestri del Lievito Madre e del Panettone Italiano", publisher: "gamberorosso.it" },
    ],
    funFact: "The loaf cools hanging upside down for hours. This protects the soft dome while the crumb sets.",
    sprite: "dish.panettone",
  },
  {
    id: "tiramisu",
    mission: "Dodge the liqueur. Dip each biscuit briefly in coffee.",
    featured: 'liquore',
    finished: "Coffee runs through the biscuits. The layers still hold when you slice.",
    it: "Tiramisù di Treviso",
    en: "Treviso-style tiramisù",
    course: "Il Gran Finale",
    origin: "Le Beccherie in Treviso, Veneto. This level follows the restaurant’s six-ingredient version.",
    shape: "Two layers of coffee-dipped savoiardi and mascarpone cream, served in wedges",
    inDish: "nel Tiramisù di Treviso",
    blurb: "Six ingredients, two layers and one very quick dip. Keep the coffee bitter and the savoiardi firm enough to slice.",
    method: "Brew strong coffee and leave it to cool. Beat pasteurised yolks with sugar until pale, then work in the mascarpone until smooth. Briefly dip the savoiardi in coffee. Alternate two layers of biscuits and cream, starting with biscuits. Chill and sift unsweetened cocoa over the top just before serving.",
    ingredients: [
      ingr("caffe", "Brew strong coffee and let it cool.", "Moka coffee, left unsweetened"),
      ingr("tuorli", "Whisk the pasteurised yolks for the cream.", "Use pasteurised yolks for this uncooked filling"),
      ingr("zucchero", "Beat the sugar and yolks until thick and pale."),
      ingr("mascarpone", "Mix in the mascarpone until smooth."),
      ingr("savoiardi", "Dip briefly in coffee. Layer biscuits and cream twice.", "Keep the centres firm enough to support the cream"),
      ingr("cacao", "Chill the dessert. Dust with cocoa just before serving.", "Unsweetened"),
    ],
    intruders: TREVISO_INTRUDERS,
    extras: ["inzuppato"],
    sources: [
      HOUSE.tiramisu,
      { name: "The history and recipe of Tiramesù (Le Beccherie)", url: "https://www.lebeccherie.it/allegati/ricetta-storia-tiramisu-en.pdf", lang: "en" },
      { name: "Tiramisù originale (La Cucina Italiana)", url: "https://www.lacucinaitaliana.it/ricetta/tiramisu-originale/", lang: "it", year: "2025", chef: "Manuel Gobbo & Beatrice Simonetti" },
      { name: "Tiramisù recipe (Accademia del Tiramisù)", url: "https://www.accademiadeltiramisu.com/en/tiramisu-recipe/", lang: "en" },
    ],
    funFact: "The restaurant’s tiramisù was round. The waiter would cut each guest a wedge, like a slice of cake.",
    sprite: "dish.tiramisu",
  },
  ...houseRecipes(ingr),
];
dishes.sort((a, b) => COURSES.indexOf(a.course) - COURSES.indexOf(b.course));

// Re-use the same entry in the bonus stage. In particular, keep the short
// sighting, variations and source in sync with the dish people can play.
function fromDish(fromDish: string, enemy: string): RecipeIntruder {
  const intruder = dishes.find(d => d.id === fromDish)?.intruders.find(i => i.enemy === enemy);
  if (!intruder) throw new Error('Unlisted intruder ' + fromDish + '/' + enemy);
  return { ...intruder, fromDish };
}

// Every stop names a playable recipe. The pickup and rivals are checked
// against the same entry used by that dish in the Ricettario.
export const RELAY = [
  { at: 0, dish: 'caprese', name: 'Caprese', collect: 'olio', rivals: ['glassa', 'avocado', 'cipolla'] },
  { at: 120, dish: 'carbonara', name: 'Carbonara', collect: 'guanciale', rivals: ['panna', 'bacon', 'piselli', 'cipolla', 'pollo'] },
  { at: 360, dish: 'alfredo', name: 'Alfredo', collect: 'parmigiano', rivals: ['broccoli', 'gamberi', 'alfredo', 'aglio'] },
  { at: 480, dish: 'vongole', name: 'Vongole', collect: 'vongole', rivals: ['vongola', 'parmesan', 'burro', 'panna'] },
  { at: 660, dish: 'pesto', name: 'Pesto', collect: 'basilico', rivals: ['anacardo', 'olio', 'burro', 'cheddar'] },
  { at: 780, dish: 'margherita', name: 'Margherita', collect: 'pomodoro', rivals: ['ananas', 'hawaiana', 'macchiata', 'pollo', 'cheddar', 'bbq'] },
];

export function relayIndex(seconds: number): number {
  for (let i = RELAY.length - 1; i > 0; i--) if (seconds >= RELAY[i].at) return i;
  return 0;
}

export const RECIPES: RecipeDef[] = [
  ...dishes,
  {
    id: 'foodcourt',
    mission: 'Six orders. Collect the badge for each ticket.',
    featured: 'glassa',
    finished: 'Six plates on the pass. Each ingredient reached the right kitchen.',
    it: 'La Staffetta',
    en: 'The Food Court relay',
    course: 'Fuori menù',
    origin: 'Six kitchens, one counter',
    shape: 'A relay of six orders',
    inDish: 'nella Staffetta',
    blurb: 'Switch kitchens mid-service. Rescue one ingredient per ticket and take on three bosses.',
    method: 'Follow the active ticket. Collect its badge and clear any boss before the next order starts. The kitchen clock waits if you are still busy at the bell.',
    ingredients: RELAY.map(({ dish, name, collect }) => {
      const item = dishes.find(d => d.id === dish)!.ingredients.find(i => i.id === collect)!;
      return { ...item, fromDish: dish, step: name + ' · ' + item.step, note: 'For ' + name };
    }),
    intruders: RELAY.flatMap(({dish, rivals}) => rivals.map(enemy => fromDish(dish, enemy))),
    extras: [],
    sources: RELAY.map(({ dish }) => dishes.find(d => d.id === dish)!.sources[0]),
    funFact: 'The same wedge of Parmigiano is a pickup for Alfredo and an intruder at the clam counter. Watch the order above the stove.',
    sprite: 'dish.foodcourt',
  },
];

export function recipeById(id: string): RecipeDef | undefined {
  return RECIPES.find((r) => r.id === id);
}

/** The intruder entry for an enemy in a dish (aliases included), if it is one. */
export function intruderIn(recipe: RecipeDef | null | undefined, enemyId: string): RecipeIntruder | undefined {
  if (!recipe) return undefined;
  return recipe.intruders.find((i) => i.enemy === enemyId || (i.alias?.includes(enemyId) ?? false));
}

/** Every dish an enemy does not belong in (for 'Non appartiene a:' chips). */
export function dishesForIntruder(enemyId: string): RecipeDef[] {
  return RECIPES.filter((r) => r.id !== 'foodcourt' && !!intruderIn(r, enemyId));
}

// ---------------------------------------------------------------------------
// Friend or foe: the same ingredient is sacred in one dish and a crime in another
// ---------------------------------------------------------------------------

export interface FriendOrFoe {
  /** INGREDIENTS id (the friend) */
  ingredient: string;
  /** ENEMIES id (the foe) */
  enemy: string;
  /** dishes where the ingredient belongs */
  friendIn: string[];
  /** dishes where it is an intruder */
  foeIn: string[];
  /** toast when the ingredient is collected (it is a crime elsewhere) */
  friendLine: string;
  /** per-dish friend toast where the plain one names the wrong dish */
  friendLines?: Record<string, string>;
  /** toast when the intruder is met in a dish where it is a foe */
  foeLine: string;
  /** per-dish foe toast where the plain one would be too absolute (the item is contested there) */
  foeLines?: Record<string, string>;
}

/** The friend toast for this ingredient in this dish. */
export function friendLineFor(f: FriendOrFoe, dishId: string): string {
  return f.friendLines?.[dishId] ?? f.friendLine;
}

/** The foe toast for this intruder in this dish. */
export function foeLineFor(f: FriendOrFoe, dishId: string): string {
  return f.foeLines?.[dishId] ?? f.foeLine;
}

export const FRIEND_OR_FOE: FriendOrFoe[] = [
  {
    ingredient: 'burro', enemy: 'burro', friendIn: ['alfredo', 'panettone', 'risotto', 'lasagne', 'saltimbocca', 'baci'], foeIn: ['cacioepepe', 'vongole', 'pesto', 'carbonara'],
    friendLine: 'Burro! Toss it with Alfredo. Let Pecorino do the work in Cacio e Pepe.',
    friendLines: {
      risotto: 'Burro! Beat it into the rice off the heat for a soft wave.',
      lasagne: 'Burro! Dot the corners with butter to crisp the edges.',
      saltimbocca: 'Burro! Clarified butter and olive oil for browning the veal.',
      baci: 'Burro! Chilled butter helps our almond biscuits hold their shape.',
      panettone: 'Burro! Soft butter enriches both doughs in our panettone.' },
    foeLine: 'Butter? Save it for the Fettuccine Alfredo!',
    foeLines: {
      pesto: 'Butter? Keep it for Alfredo. Loosen pesto with olive oil.',
      vongole: 'Butter? Keep it for Alfredo. Our clams start with garlic and olive oil.',
    },
  },
  {
    ingredient: 'aglio', enemy: 'aglio', friendIn: ['pomodoro', 'marinara', 'pesto', 'vongole', 'norma'], foeIn: ['amatriciana', 'carbonara', 'ragu', 'alfredo', 'gricia'],
    friendLine: 'Aglio! Enjoy it here. Leave it out of the Amatriciana.',
    foeLine: 'Aglio! Send this clove over to the pesto station!',
    foeLines: {
      carbonara: 'Garlic? A welcome guest in pesto. Our Carbonara wants black pepper.',
    },
  },
  {
    // carbonara's 'bacon' is SMOKED bacon (a crime); pancetta there is a contested fallback, not a foe
    ingredient: 'pancetta', enemy: 'bacon', friendIn: ['ragu'], foeIn: ['amatriciana'],
    friendLine: 'Fresh pancetta for ragù! In an Amatriciana we reach for guanciale.',
    foeLine: 'Pancetta for ragù, guanciale for Amatriciana.',
  },
  {
    ingredient: 'parmigiano', enemy: 'parmesan', friendIn: ['alfredo', 'pesto', 'risotto', 'lasagne'], foeIn: ['carbonara', 'amatriciana', 'cacioepepe', 'vongole', 'gricia', 'norma'],
    friendLine: 'Parmigiano! In Alfredo and pesto it belongs. On clams, by custom, no cheese.',
    foeLine: 'Parmigiano? In Alfredo and pesto, sì. Here the cheese is Pecorino!',
    foeLines: {
      norma: 'Parmigiano? Save it for the risotto. Grate ricotta salata here.',
      carbonara: 'Parmigiano? Great in Alfredo and pesto. Here Pecorino takes the lead.',
      cacioepepe: 'Parmigiano? Great in Alfredo and pesto. Here Pecorino takes the lead.',
      vongole: 'Parmigiano? In Alfredo and pesto, sì. On clams, no cheese!',
    },
  },
  {
    ingredient: 'mozzarella', enemy: 'filante', friendIn: ['margherita', 'diavola', 'caprese'], foeIn: ['marinara'],
    friendLine: 'Mozzarella! On a Margherita it belongs. The Marinara has no cheese at all.',
    friendLines: { caprese: 'Mozzarella! Ripe tomato on one side and fresh basil on the other.', diavola: 'Mozzarella! On a diavola it belongs. The Marinara has no cheese at all.' },
    foeLine: 'Cheese? On a Margherita, sì. The Marinara has none!',
  },
  {
    ingredient: 'mascarpone', enemy: 'mascarpone', friendIn: ['tiramisu'], foeIn: ['zabaione'],
    friendLine: 'Mascarpone! For warm zabaione we stop at yolks, sugar and Marsala.',
    foeLine: 'Mascarpone? Take it to Treviso for the tiramisù!',
  },
  {
    ingredient: 'cipolla', enemy: 'cipolla', friendIn: ['risotto'], foeIn: ['caprese', 'gricia'],
    friendLine: 'Cipolla! Soften it for the risotto. Leave it out of the gricia.',
    foeLine: 'Cipolla? Save it for our Milanese rice!',
  },
  {
    ingredient: 'soffritto', enemy: 'cipolla', friendIn: ['ragu'], foeIn: ['carbonara', 'amatriciana'],
    friendLine: 'Soffritto! Where did that onion go in Carbonara? Into the ragù!',
    foeLine: 'Onion? Take it to Bologna for the soffritto!',
    foeLines: {
      amatriciana: 'Onion? The Bolognese soffritto needs it. Amatrice can spare it.',
    },
  },
  {
    // brewer's yeast is in the Neapolitan pizza dough (the AVPN rules); a panettone must rise on sourdough
    ingredient: 'impasto', enemy: 'lievito', friendIn: ['margherita', 'marinara'], foeIn: ['panettone'],
    friendLine: "Impasto! Brewer's yeast suits pizza dough. Panettone rises on lievito madre.",
    foeLine: "Baker's yeast? In pizza dough, sì. A panettone rises on lievito madre!",
  },
];
