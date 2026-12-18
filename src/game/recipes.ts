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
import type { StatMod } from './types';

export type Course = 'Le Basi' | 'Primi Romani' | 'Le Pizze' | 'Dal Nord' | 'Dal Sud e dal Mare' | 'I Dolci' | 'Il Gran Finale' | 'Fuori menù';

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

export type IngredientCategory = 'pasta' | 'tomato' | 'oil' | 'aroma' | 'herb' | 'meat' | 'egg' | 'cheese' | 'spice' | 'fat' | 'water' | 'wine' | 'veg' | 'nut' | 'sea' | 'dough' | 'sweet' | 'fruit' | 'leaven' | 'coffee';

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
  /** why Italians object (Ricettario detail) */
  why: string;
  /** one-liner (first-sighting toast, cards) */
  line: string;
  /** 1..5: how loudly Italians complain (editorial estimate from the research) */
  popularity: number;
  /** Italians genuinely disagree, or the item has real historical roots */
  contested: boolean;
  /** the other side / nuance (always present when contested) */
  note?: string;
  /** best source for the claim */
  source: RecipeSource;
  /** Italian chef credited by that source (credit only) */
  chef?: string;
  /** finale only: the dish this crime comes from */
  fromDish?: string;
}

export interface RecipeQuote {
  /** verbatim (verified against a search snippet) */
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
]) INGREDIENTS[d.id] = d;

function ingr(id: string, step: string, note?: string): RecipeIngredient {
  const d = INGREDIENTS[id];
  if (!d) throw new Error('unknown ingredient ' + id);
  return { ...d, step, note };
}

// ---------------------------------------------------------------------------
// The menu
// ---------------------------------------------------------------------------

const BECCHERIE: RecipeSource = {
  name: "La ricetta originale del Tiramisù (Le Beccherie)",
  url: "https://www.lebeccherietiramisu.it/ricetta-tiramisu-originale",
  lang: "it",
};
const TREVISO_INTRUDERS: RecipeIntruder[] = [
  {
    enemy: "panna", it: "Panna montata", en: "Whipped cream",
    why: "The Treviso restaurant builds a dense, silky cream from yolks, sugar and mascarpone. Whipped cream changes the texture.",
    line: "Mascarpone gives it body.",
    popularity: 4, contested: true, note: "Other cooks deliberately use whipped cream for a lighter filling.",
    source: BECCHERIE,
  },
  {
    enemy: "albume", it: "Albumi a neve", en: "Whipped egg whites",
    why: "For this particular tiramisù the yolks are whipped with sugar. The whites stay out, so the filling holds a clean edge when sliced.",
    line: "Here only the yolks go in.",
    popularity: 3, contested: true, note: "Folding in beaten whites is a familiar home variation.",
    source: BECCHERIE,
  },
  {
    enemy: "liquore", it: "Liquore", en: "Liqueur",
    why: "The savoiardi at Le Beccherie are dipped in cooled coffee alone. That bitterness balances the sweet mascarpone.",
    line: "Dip in plain, cooled coffee.",
    popularity: 2, contested: true, note: "A splash of Marsala or rum belongs to other versions of the dessert.",
    source: BECCHERIE,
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
    blurb: "Italy's everyday classic: good tomatoes, olive oil, garlic or onion, and basil. So simple that every shortcut shows.",
    method: "Warm garlic in olive oil, add crushed tomatoes and cook them down gently. Salt to taste. Finish al dente spaghetti in the pan with the sauce and a little pasta water. Add fresh basil off the heat.",
    ingredients: [
      ingr("olio", "Warm the olive oil in a wide pan."),
      ingr("aglio", "Soften the garlic gently in the oil.", "Or onion, spring onion or chili: a free choice"),
      ingr("pomodoro", "Crush the tomatoes and simmer until thick.", "Fresh, peeled San Marzano or passata"),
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
        source: { name: "You're doing Italian food all wrong, say Italians (YouGov)", url: "https://business.yougov.com/content/40810-italian-food-crimes", lang: "en", year: "2022" },
      },
      {
        enemy: "polpetta",
        it: "Polpette",
        en: "Meatballs (piled on the spaghetti)",
        why: "Big meatballs change the balance of this simple plate. Try them as a second course in the same tomato sauce, with bread to catch the last spoonful.",
        line: "Just tomato, garlic and basil.",
        popularity: 2,
        contested: true,
        note: "Italy does have pasta with tiny meatballs, such as Abruzzo's chitarra con le pallottine. The complaint is about big American-style meatballs piled on a plate of spaghetti.",
        source: { name: "Why You Shouldn't Expect To Find Spaghetti And Meatballs In Italy (Tasting Table)", url: "https://www.tastingtable.com/1190751/why-you-shouldnt-expect-to-find-spaghetti-and-meatballs-in-italy", lang: "en" },
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken",
        why: "Here the spaghetti finishes in tomato sauce so each strand picks up its flavour. A sliced chicken breast can have a plate of its own.",
        line: "Serve the chicken separately.",
        popularity: 2,
        contested: false,
        source: { name: "Group protests at the Trevi Fountain against food crimes (Italianismo)", url: "https://italianismo.com.br/en/grupo-protesta-na-fontana-di-trevi-contra-crimes-alimentares/", lang: "en", year: "2023" },
      },
    ],
    extras: ["spezzato", "forbici", "scotta", "scotta_mini", "pentola"],
    sources: [
      { name: "Sughi di pomodoro sciuè sciuè: 5 errori che facciamo spesso (Dissapore)", url: "https://www.dissapore.com/grande-notizia/sughi-al-pomodoro-veloci-5-errori/", lang: "it" },
      { name: "La ricetta perfetta dello chef: spaghetti alla Don Alfonso (Scatti di Gusto)", url: "https://www.scattidigusto.it/la-ricetta-perfetta-dello-chef-spaghetti-alla-don-alfonso", lang: "it", year: "2014" },
      { name: "Spaghetti al pomodoro (Giallo Zafferano blog, Amici in cucina)", url: "https://blog.giallozafferano.it/amicincucina/spaghetti-al-pomodoro/", lang: "it" },
      { name: "Angry chef reacts to the 11 worst crimes committed against Italian food (Euronews)", url: "https://www.euronews.com/culture/2022/02/18/angry-chef-reacts-to-the-11-worst-crimes-committed-against-italian-food", lang: "en", year: "2022", chef: "Vincenzo's Plate (Vincenzo Prosperi)" },
    ],
    quote: { text: "fate appassire nell'olio quel che preferite fra cipolla, cipollotto, aglio, peperoncino", translation: "Soften in the oil whichever you prefer: onion, spring onion, garlic or chili.", by: "Dissapore", source: { name: "Sughi di pomodoro sciuè sciuè: 5 errori che facciamo spesso (Dissapore)", url: "https://www.dissapore.com/grande-notizia/sughi-al-pomodoro-veloci-5-errori/", lang: "it" } },
    funFact: "Garlic versus onion is a free choice in Italy, and grated Parmigiano on spaghetti al pomodoro is perfectly accepted (unlike on seafood pasta).",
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
    blurb: "Rome's most argued-over pasta: guanciale, egg yolk, Pecorino Romano and black pepper. Its silky sauce comes from technique, not cream.",
    method: "Render guanciale until crisp. Whisk pasteurised yolks with grated Pecorino and black pepper. Toss hot spaghetti with the rendered fat. Off the heat, stir in the egg mixture and a splash of pasta water until glossy. Top with the crisp guanciale.",
    ingredients: [
      ingr("guanciale", "Render the guanciale until crisp. Save the fat.", "Cured pork cheek, rendered until crisp"),
      ingr("tuorli", "Whisk pasteurised yolks in a bowl.", "Yolks only, or yolks plus some whole eggs: both are accepted"),
      ingr("pecorino", "Grate Pecorino into the yolks.", "Pecorino Romano DOP. A little Parmigiano blended in is fine; a full swap is not"),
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
        note: "Cream did appear in Italian cookbook carbonaras in past decades, but Italy has abandoned the habit: it is not a living regional variant.",
        source: { name: "Vincenzo's Plate, spaghetti alla carbonara recipe page (author reply in the comments)", url: "https://www.vincenzosplate.com/spaghetti-alla-carbonara-recipe/comment-page-5/", lang: "en", year: "2025", publisher: "vincenzosplate.com (comments)" },
        chef: "Vincenzo's Plate (Vincenzo Prosperi)",
      },
      {
        enemy: "cipolla",
        it: "Cipolla",
        en: "Onion",
        why: "Many pasta sauces start with an onion. For this Carbonara, start with the guanciale on its own. Heat it gently to release its fat, then let the edges crisp.",
        line: "Start with strips of guanciale in a cold pan.",
        popularity: 4,
        contested: false,
        note: "A few chefs' twists and old cookbooks used onion, but it is not part of the Roman classic.",
        source: { name: "Pasta alla carbonara: 5 errori da non fare (Dissapore)", url: "https://www.dissapore.com/ricette/carbonara-5-errori-da-non-fare/", lang: "it" },
      },
      {
        enemy: "bacon",
        it: "Bacon affumicato",
        en: "Smoked bacon",
        why: "Smoked bacon brings a pronounced smoky flavour. Guanciale gives us crisp edges, a softer centre and the rendered pork fat we toss through the pasta.",
        line: "Use guanciale, cured pork cheek.",
        popularity: 4,
        contested: false,
        source: { name: "Carbonara Day: Coldiretti, ricette taroccate in 6 ristoranti stranieri su 10 (AGI)", url: "https://www.agi.it/economia/news/2024-04-06/carbonara-day-coldiretti-tarocc-ristoranti-stranieri-25934192/", lang: "it", year: "2024" },
      },
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "Garlic has appeared in older versions. In this pan, freshly crushed black pepper seasons the egg and cheese, and the guanciale flavours the fat.",
        line: "Let the guanciale and pepper speak.",
        popularity: 3,
        contested: true,
        note: "The first carbonara printed in Italy (La Cucina Italiana, 1954) used a clove of garlic, and some classic cookbooks kept it. Purists ban it today.",
        source: { name: "Pasta alla carbonara: 5 errori da non fare (Dissapore)", url: "https://www.dissapore.com/ricette/carbonara-5-errori-da-non-fare/", lang: "it" },
      },
      {
        enemy: "parmesan",
        it: "Parmigiano (al posto del pecorino)",
        en: "Parmesan instead of Pecorino",
        why: "The sharp, salty sheep’s cheese gives the sauce its bite. Replacing all of it with Parmigiano makes a milder dish. Taste before you salt the pasta water.",
        line: "Keep Pecorino Romano in the mix.",
        popularity: 3,
        contested: true,
        note: "Blending some Parmigiano or Grana Padano into the Pecorino is widely accepted, even by Rome's best-known carbonara chefs. Only a full swap draws complaints.",
        source: { name: "Italy marks Carbonara Day (ANSA English)", url: "https://www.ansa.it/amp/english/news/lifestyle/food_wine/2017/04/06/italy-marks-carbonara-day_86fa411f-4b1c-49e8-b788-ed80d2f1d089.html", lang: "en", year: "2017" },
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken",
        why: "The guanciale does two jobs. Its fat goes into the sauce and its crisp strips go back at the very end. Chicken breast cannot do both.",
        line: "The only meat here is crisp guanciale.",
        popularity: 3,
        contested: false,
        source: { name: "La pasta che mangiano gli americani (Il Post)", url: "https://www.ilpost.it/2021/02/28/pasta-stati-uniti/", lang: "it", year: "2021" },
      },
      {
        enemy: "piselli",
        it: "Piselli",
        en: "Peas",
        why: "Sweet peas work well in other pasta dishes. Here, all the contrast to that silky sauce comes from crunchy pork and coarsely cracked pepper.",
        line: "Top it with crisp guanciale and pepper.",
        popularity: 2,
        contested: false,
        note: "Peas are fine in other Italian pastas, such as pasta panna, prosciutto e piselli: the complaint is only about carbonara.",
        source: { name: "La Carbonara? Con panna, piselli, burro e basilico (Il Nordest)", url: "https://www.ilnordest.it/economia/la-carbonara-con-panna-piselli-burro-e-basilico-tz2dlxce", lang: "it", year: "2024" },
      },
      {
        enemy: "funghi",
        it: "Funghi",
        en: "Mushrooms",
        why: "Mushrooms release water as they cook. We want the guanciale to render in its own fat and the edges of each strip to crisp up.",
        line: "Keep the pan for the guanciale.",
        popularity: 2,
        contested: false,
        source: { name: "Gordon's Carbonara in Under 10 Minutes (official recipe)", url: "https://gordonramsay.com/gr/recipes/gordons-carbonara-in-under-10-minutes/amp", lang: "en" },
      },
      {
        enemy: "prosciutto",
        it: "Prosciutto cotto",
        en: "Cooked ham",
        why: "Thin slices of cooked ham give little fat back to the pan. Cut the guanciale into thicker strips so they can brown outside and stay tender in the middle.",
        line: "Use guanciale for its fat and crunch.",
        popularity: 2,
        contested: false,
        source: { name: "Food52: We can't stop laughing at this old British TV clip (Gino D'Acampo, This Morning)", url: "https://vercel.food52.com/story/20529-we-can-t-stop-laughing-at-this-old-british-tv-clip", lang: "en", year: "2010", publisher: "Food52" },
        chef: "Gino D'Acampo",
      },
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "As the pan warms, clear fat collects around the guanciale. Save some for tossing the pasta and you can leave the butter in the fridge.",
        line: "The guanciale makes its own cooking fat.",
        popularity: 2,
        contested: false,
        note: "Some top chefs brown the guanciale in a little butter; purists say the guanciale fat is enough.",
        source: { name: "Carbonara Day: Coldiretti (AGI)", url: "https://www.agi.it/economia/news/2024-04-06/carbonara-day-coldiretti-tarocc-ristoranti-stranieri-25934192/", lang: "it", year: "2024" },
      },
    ],
    extras: ["scatoletta", "pentolaunica"],
    sources: [
      { name: "La carbonara del 1954: the first printed Italian recipe, from La Cucina Italiana (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/la-carbonara-del-1954-la-prima-ricetta-del-piatto-icona-di-roma-che-viene-da-milano-ed-e-fatta-con-laglio", lang: "it", year: "2024" },
      { name: "Carbonara Day, la ricetta perfetta (AGI)", url: "https://www.agi.it/cronaca/news/2023-04-06/carbonara_day_ricetta_perfetta-20835887/", lang: "it", year: "2023" },
      { name: "Italy marks Carbonara Day (ANSA English)", url: "https://www.ansa.it/amp/english/news/lifestyle/food_wine/2017/04/06/italy-marks-carbonara-day_86fa411f-4b1c-49e8-b788-ed80d2f1d089.html", lang: "en", year: "2017" },
      { name: "Pasta alla carbonara: 5 errori da non fare (Dissapore)", url: "https://www.dissapore.com/ricette/carbonara-5-errori-da-non-fare/", lang: "it" },
      { name: "Carbonara, la vera ricetta originale (Sky TG24)", url: "https://tg24.sky.it/salute-e-benessere/approfondimenti/carbonara-ricetta-originale", lang: "it" },
      { name: "History of Carbonara (Vincenzo's Plate)", url: "https://www.vincenzosplate.com/history-of-carbonara/", lang: "en" },
      { name: "Luciano Monosilio interview with his carbonara recipe (Il Fatto Quotidiano, 2016)", url: "https://www.ilfattoquotidiano.it/2016/03/31/luciano-monosilio-la-cucina-e-lavoro-la-parte-spettacolare-ce-ma-non-e-tutto/2597245/", lang: "it", year: "2016", chef: "Luciano Monosilio", publisher: "Il Fatto Quotidiano" },
      { name: "Pasta alla Carbonara di Luciano Monosilio (Italia Squisita video recipe)", url: "https://italiasquisita.net/it/video-ricette/pasta-alla-carbonara-di-luciano-monosilio", lang: "it", chef: "Luciano Monosilio; Italia Squisita", publisher: "Italia Squisita" },
      { name: "Carbonara, la ricetta perfetta di Luciano Monosilio (Scatti di Gusto)", url: "https://www.scattidigusto.it/2018/04/05/carbonara-ricetta-perfetta-luciano-monosilio/", lang: "it", year: "2018", chef: "Luciano Monosilio" },
      { name: "King of carbonara Luciano Monosilio reveals secrets behind his dish (SCMP)", url: "https://www.scmp.com/magazines/post-magazine/article/1862632/king-carbonara-luciano-monosilio-reveals-secrets-behind-his", lang: "en", chef: "Luciano Monosilio" },
      { name: "Spaghetti alla Carbonara recipe (Vincenzo's Plate, Italian YouTube cook who campaigns for 'no cream in carbonara')", url: "https://www.vincenzosplate.com/spaghetti-alla-carbonara-recipe/", lang: "en", chef: "Vincenzo's Plate (Vincenzo Prosperi)" },
      { name: "Videoricette: la carbonara di Max Mariola (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/videoricette-la-carbonara-di-max-mariola/", lang: "it", chef: "Max Mariola" },
    ],
    quote: { text: "NO CREAM IN CARBONARA!", by: "Vincenzo's Plate (Vincenzo Prosperi), Italian YouTube cook", source: { name: "Vincenzo's Plate, spaghetti alla carbonara recipe page (author reply in the comments)", url: "https://www.vincenzosplate.com/spaghetti-alla-carbonara-recipe/comment-page-5/", lang: "en", year: "2025" } },
    funFact: "The first carbonara recipe printed in Italy (La Cucina Italiana, August 1954) used pancetta, Gruyère and garlic. Carbonara Day is celebrated on 6 April.",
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
    origin: "Rome, created in a Roman restaurant in the early 1900s (sources date it between about 1907 and 1914)",
    shape: "Fresh egg fettuccine, rolled very thin",
    inDish: "nelle Fettuccine Alfredo",
    blurb: "Born in a Roman restaurant in the early 1900s: fresh fettuccine, lots of butter and Parmigiano, emulsified with pasta water. Not a drop of cream.",
    method: "Cook thin fresh egg fettuccine briefly. Toss them hard with soft butter, finely grated Parmigiano Reggiano and a little pasta water until butter and cheese melt into a silky coating. Restaurants traditionally finish it at the table.",
    ingredients: [
      ingr("fettuccine", "Cook the thin egg ribbons briefly. Save some water.", "Fresh egg fettuccine, rolled very thin"),
      ingr("burro", "Lift the hot pasta onto soft butter.", "Lots of it: the family calls it \"al triplo burro\""),
      ingr("parmigiano", "Shower the ribbons with finely grated cheese.", "Parmigiano Reggiano: correct here, unlike in carbonara"),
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
        source: { name: "The biggest misconception about Alfredo sauce, according to The Pasta Queen (The Daily Meal)", url: "https://www.thedailymeal.com/1761698/biggest-misconception-alfredo-pasta-queen", lang: "en" },
        chef: "The Pasta Queen (Nadia Caterina Munno)",
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken",
        why: "Chicken Alfredo has a following of its own. In the Roman version we’re cooking, the point is the way butter and Parmigiano coat each fresh egg ribbon.",
        line: "Serve these ribbons on their own.",
        popularity: 5,
        contested: false,
        source: { name: "The Pasta Queen on Alfredo misconceptions (Nordot)", url: "https://nordot.app/1169279368201650965", lang: "en" },
        chef: "The Pasta Queen (Nadia Caterina Munno)",
      },
      {
        enemy: "alfredo",
        it: "Panna e pollo",
        en: "Creamy chicken 'Alfredo'",
        why: "Leave the jar closed. A few brisk turns in a warm dish bind the butter, cheese and a splash of pasta water. Serve as soon as the ribbons look glossy.",
        line: "Toss the sauce together as you serve.",
        popularity: 5,
        contested: false,
        source: { name: "The biggest misconception about Alfredo sauce, according to The Pasta Queen (The Daily Meal)", url: "https://www.thedailymeal.com/1761698/biggest-misconception-alfredo-pasta-queen", lang: "en" },
        chef: "The Pasta Queen (Nadia Caterina Munno)",
      },
      {
        enemy: "broccoli",
        it: "Broccoli",
        en: "Broccoli",
        why: "The ribbons need room to move as you toss them through butter and grated cheese. Save the florets for a plate of orecchiette with broccoli.",
        line: "Give the egg ribbons room to tumble.",
        popularity: 2,
        contested: false,
        note: "Broccoli with pasta is normal in Italy in other dishes (for example pasta e broccoli); the complaint is only about Alfredo.",
        source: { name: "La pasta che mangiano gli americani (Il Post)", url: "https://www.ilpost.it/2021/02/28/pasta-stati-uniti/", lang: "it", year: "2021" },
      },
      {
        enemy: "gamberi",
        it: "Gamberi",
        en: "Shrimp",
        why: "Shrimp in a cream sauce is another variation. Our short list is fresh egg fettuccine, butter, Parmigiano and a little of the water from the pot.",
        line: "Toss with butter and Parmigiano.",
        popularity: 2,
        contested: false,
        source: { name: "La pasta che mangiano gli americani (Il Post)", url: "https://www.ilpost.it/2021/02/28/pasta-stati-uniti/", lang: "it", year: "2021" },
      },
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "There’s no frying pan of garlic butter here. The heat of the fettuccine itself softens the butter the rest of the way as you toss.",
        line: "Use plain softened butter.",
        popularity: 2,
        contested: false,
        source: { name: "Fettuccine Alfredo, la ricetta originale della pasta cremosa che piace agli americani (Dissapore)", url: "https://www.dissapore.com/ricette/fettuccine-alfredo/", lang: "it" },
      },
      {
        enemy: "parmesan",
        it: "Parmesan finto",
        en: "Imitation 'Parmesan' in a shaker",
        why: "That shaker is the impostor. Grate Parmigiano Reggiano finely just before serving and add it in stages, so it spreads evenly over the ribbons.",
        line: "Finely grate a wedge of Parmigiano.",
        popularity: 1,
        contested: false,
        note: "Only the imitation is the target: real Parmigiano is correct in Alfredo, unlike in carbonara.",
        source: { name: "MeteoWeb: Coldiretti 'Pizzeria degli Orrori'", url: "https://www.meteoweb.eu/2023/12/dallananas-ai-grilli-ecco-la-pizzeria-degli-orrori/1001335834/", lang: "it", year: "2023" },
      },
    ],
    extras: ["scotta", "scotta_mini"],
    sources: [
      { name: "La storia delle fettuccine Alfredo (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/la-storia-delle-fettuccine-alfredo", lang: "it" },
      { name: "Vi racconto la storia di mio nonno Alfredo di Lelio (Gambero Rosso, Ines Di Lelio)", url: "https://www.gamberorosso.it/rubriche/storie/vi-racconto-la-storia-di-mio-nonno-alfredo-di-lelio-inventore-delle-note-fettuccine-allalfredo/", lang: "it" },
      { name: "Our history (Il Vero Alfredo, Rome)", url: "https://ilveroalfredo.it/en/?p=770", lang: "en" },
      { name: "Fettuccine Alfredo (Turismo Roma, City of Rome)", url: "https://www.turismoroma.it/it/page/fettuccine-alfredo", lang: "it" },
      { name: "The Real Alfredo (Saveur)", url: "https://www.saveur.com/article/Kitchen/The-Real-Alfredo/", lang: "en" },
      { name: "Fettuccine Alfredo (Wikipedia)", url: "https://en.wikipedia.org/wiki/Fettuccine_Alfredo", lang: "en" },
    ],
    quote: { text: "Chicken alfredo really rubs me the wrong way", by: "The Pasta Queen (Nadia Caterina Munno), Italian-born creator", source: { name: "The Pasta Queen on Alfredo misconceptions (Nordot)", url: "https://nordot.app/1169279368201650965", lang: "en" } },
    funFact: "In Italy the dish is usually just 'fettuccine al burro', the plain comfort food for anyone feeling unwell. Hollywood stars tasted it on their 1920 honeymoon in Rome and made it famous in America.",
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
    origin: "Amatrice (province of Rieti, Lazio); popularised in Rome",
    shape: "Spaghetti in Amatrice's own municipal (De.C.O.) recipe; bucatini is the Roman favourite; rigatoni and mezze maniche are common in Roman trattorie.",
    inDish: "nell'Amatriciana",
    blurb: "Amatrice's pride and an EU-protected speciality since 2020: guanciale, tomato, pecorino and chili. No garlic, no onion, no pancetta.",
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
        source: { name: "MIPAAF 2020 STG disciplinare", url: "https://unionalimentari.com/wp-content/uploads/2024/09/MIPAAF-provv-13.3.2020-Amatriciana-Tradizionale-STGCOMPL.pdf", lang: "it", year: "2020" },
      },
      {
        enemy: "cipolla",
        it: "Cipolla",
        en: "Onion",
        why: "Onion is part of the argument between different schools of Amatriciana. We follow the Amatrice version here and let the tomatoes bring the sweetness.",
        line: "Our Amatrice pan starts with guanciale.",
        popularity: 5,
        contested: true,
        note: "The liveliest debate in this dish: onion was a constant in Roman recipes until the mid-1960s and many trattorie still use it. Amatrice's own recipe (2015) and the EU STG (2020) exclude it.",
        source: { name: "Amatriciana con cipolla o senza? La diatriba (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/storie/amatriciana-con-cipolla-o-senza-diatriba/", lang: "it" },
      },
      {
        enemy: "bacon",
        it: "Pancetta o bacon",
        en: "Pancetta (or bacon)",
        why: "Pancetta comes from the belly. For this version, cut guanciale from the cheek into strips, render it and return the crisp pieces to the sauce near the end.",
        line: "Choose guanciale, cured pork cheek.",
        popularity: 4,
        contested: true,
        note: "Pancetta replaced guanciale in some recipes up to the mid-1960s and is a common home fallback, but the STG excludes it today. Smoked bacon is even further away.",
        source: { name: "MIPAAF 2020 STG disciplinare", url: "https://unionalimentari.com/wp-content/uploads/2024/09/MIPAAF-provv-13.3.2020-Amatriciana-Tradizionale-STGCOMPL.pdf", lang: "it", year: "2020" },
      },
      {
        enemy: "parmesan",
        it: "Parmigiano",
        en: "Parmesan",
        why: "The sharpness of Pecorino balances the rich guanciale and sweet tomato. Scatter it over the sauced bucatini just before serving.",
        line: "Finish with grated Pecorino.",
        popularity: 2,
        contested: true,
        note: "Some recipes before the mid-1960s used Parmigiano instead of pecorino.",
        source: { name: "Disciplinare Amatriciana Tradizionale STG (Regione Veneto copy)", url: "https://elezioni2020.regione.veneto.it/documents/10701/3259398/disciplinare_amatriciana_tradizionale_stg.pdf/63e210c6-6444-4ed9-8629-4fc20cab7345", lang: "it", year: "2020" },
      },
    ],
    extras: ["spezzato", "scotta", "scotta_mini"],
    sources: [
      { name: "MIPAAF provvedimento 13 marzo 2020: Amatriciana Tradizionale STG, disciplinare (Italian publication of the specification)", url: "https://unionalimentari.com/wp-content/uploads/2024/09/MIPAAF-provv-13.3.2020-Amatriciana-Tradizionale-STGCOMPL.pdf", lang: "it", year: "2020" },
      { name: "Disciplinare Amatriciana Tradizionale STG (copy hosted by Regione Veneto)", url: "https://elezioni2020.regione.veneto.it/documents/10701/3259398/disciplinare_amatriciana_tradizionale_stg.pdf/63e210c6-6444-4ed9-8629-4fc20cab7345", lang: "it", year: "2020" },
      { name: "Commission Implementing Regulation (EU) 2020/395 registering 'Amatriciana Tradizionale' as a TSG (copy at ARSIAL)", url: "https://www.arsial.it/app/uploads/Reg_2020_395_STG-AmatricianaTradizionale.pdf", lang: "it", year: "2020" },
      { name: "L'Amatriciana Tradizionale è STG: l'Europa tutela la salsa dei pastori di Amatrice (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/lamatriciana-tradizionale-e-stg-leuropa-tutela-la-salsa-dei-pastori-di-amatrice", lang: "it", year: "2020" },
      { name: "Giornata internazionale dell'Amatriciana: storia e ricetta originale (Sky TG24)", url: "https://tg24.sky.it/lifestyle/2026/03/06/giornata-amatriciana-storia-ricetta-originale", lang: "it", year: "2026" },
      { name: "Storia e ricetta originale dell'amatriciana: the Amatrice De.C.O., delibera n. 27/2015 (Gazzetta del Gusto)", url: "https://gazzettadelgusto.it/ricette/salse-sughi/storia-e-ricetta-originale-dellamatriciana/?print=pdf", lang: "it" },
      { name: "Amatrice contro Carlo Cracco: niente aglio nell'amatriciana (Blitz Quotidiano)", url: "https://archivio.blitzquotidiano.it/foto-notizie/amatrice-contro-carlo-cracco-niente-aglio-nellamatriciana-foto-2096529", lang: "it", year: "2015" },
      { name: "Carlo Cracco: chi tocca l'Amatriciana, mettendoci l'aglio in camicia, muore (Dissapore)", url: "https://www.dissapore.com/grande-notizia/carlo-cracco-aglio-in-camicia-nellamatriciana/", lang: "it", year: "2015" },
    ],
    quote: { text: "La \"Amatriciana Tradizionale\" a differenza di altre salse analoghe non prevede l'impiego di ingredienti quali aglio cipolla o pancetta.", translation: "Unlike other similar sauces, 'Amatriciana Tradizionale' does not use ingredients such as garlic, onion or pancetta.", by: "The EU Amatriciana Tradizionale STG specification (2020)", source: { name: "MIPAAF provvedimento 13 marzo 2020: Amatriciana Tradizionale STG, disciplinare (Italian publication of the specification)", url: "https://unionalimentari.com/wp-content/uploads/2024/09/MIPAAF-provv-13.3.2020-Amatriciana-Tradizionale-STGCOMPL.pdf", lang: "it", year: "2020" } },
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
    blurb: "Three ingredients and nowhere to hide: Pecorino Romano, black pepper and starchy pasta water whipped into a cream. A Roman shepherds' dish.",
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
        source: { name: "Caso cacio e pepe BBC (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/attualita/caso-cacio-pepe-bbc/", lang: "it", year: "2025" },
      },
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "If the cheese clumps, start by checking the heat. Let the pan cool a little and whisk the cheese with lukewarm pasta water before tossing.",
        line: "Starch helps the Pecorino stay smooth.",
        popularity: 4,
        contested: false,
        source: { name: "La ricetta vera della cacio e pepe (Gambero Rosso)", url: "https://www.gamberorosso.it/attualita/ricetta-vera-cacio-pepe/", lang: "it" },
      },
      {
        enemy: "parmesan",
        it: "Parmigiano",
        en: "Parmesan",
        why: "Here cacio means the sheep’s cheese Pecorino Romano. Its salt and sharpness stand up to a generous grinding of toasted pepper.",
        line: "Our cacio is Pecorino Romano.",
        popularity: 4,
        contested: true,
        note: "Some well-known Italian chefs blend Parmigiano with the Pecorino. Replacing the Pecorino entirely is what draws outrage.",
        source: { name: "Caso cacio e pepe BBC (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/attualita/caso-cacio-pepe-bbc/", lang: "it", year: "2025" },
      },
      {
        enemy: "olio",
        it: "Olio d'oliva",
        en: "Olive oil",
        why: "For this version the cracked pepper goes straight into a dry pan. When you can smell it, add a little of the starchy water from the pot.",
        line: "Toast the pepper in a dry pan.",
        popularity: 3,
        contested: true,
        note: "Even Rome is split: a famous Roman trattoria reportedly adds oil to its cacio e pepe.",
        source: { name: "Atrocità, onta, ripulsa: l'olio nella Cacio e Pepe non va (Dissapore)", url: "https://www.dissapore.com/cucina/atrocita-onta-ripulsa-lolio-nella-cacio-e-pepe-non-va/", lang: "it" },
      },
    ],
    extras: ["scotta", "scotta_mini", "pentola"],
    sources: [
      { name: "Caso cacio e pepe BBC: ricette scorrette (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/attualita/caso-cacio-pepe-bbc/", lang: "it", year: "2025" },
      { name: "La ricetta vera della cacio e pepe (Gambero Rosso)", url: "https://www.gamberorosso.it/attualita/ricetta-vera-cacio-pepe/", lang: "it" },
      { name: "Cacio e pepe: 5 errori da non fare (Dissapore)", url: "https://www.dissapore.com/ricette/cacio-e-pepe-5-errori-da-non-fare/", lang: "it" },
      { name: "Max cucina l'Italia: Cacio e pepe (Sky TG24, Max Mariola)", url: "https://tg24.sky.it/lifestyle/ricette/cacio-e-pepe-ricetta", lang: "it" },
      { name: "Cacio e pepe: traditional or gourmet? Italia Squisita video with Claudio Gargioli (Armando al Pantheon) and Cristina Bowerman (Life in Italy)", url: "https://lifeinitaly.com/?p=55289", lang: "en" },
      { name: "Gambero Rosso: Videoricette, spaghetti cacio e pepe di Max Mariola", url: "https://www.gamberorosso.it/notizie/videoricette-spaghetti-cacio-e-pepe-di-max-mariola/", lang: "it", chef: "Max Mariola" },
    ],
    funFact: "In 2025 Italian physicists won the Ig Nobel Prize for Physics with the paper 'Phase behavior of Cacio and Pepe sauce'.",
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
    origin: "Naples, Campania. Tradition dates it to 1889 and a royal visit, but that date is legend: tomato-mozzarella-basil pizzas existed earlier",
    shape: "Neapolitan dough of wheat flour, water, salt and brewer's yeast (the AVPN also allows a natural starter). It is stretched by hand, never with a rolling pin or press, into a soft disc no wider than 35 cm with a raised rim (cornicione), then baked 60-90 s in a wood-fired oven at about 485 °C (EU STG figures).",
    inDish: "sulla Margherita",
    blurb: "Naples' red, white and green icon, protected as an EU STG: raw tomato, mozzarella or fior di latte, basil and olive oil on hand-stretched dough.",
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
        note: "A few star pizzaioli now serve pineapple creations, and a famous Naples pizzaiolo's 2023 pineapple Margherita split the city. For most Italians it is still THE pizza crime.",
        source: { name: "ANSA: Famed Naples pizza maker adds pineapple, spurring row", url: "https://ansa.it/amp/english/news/lifestyle/food_wine/2023/12/30/famed-naples-pizza-maker-adds-pineapple-spurring-row_1717aa08-bf5e-4cc7-8a36-faf3e42e72fd.html", lang: "en", year: "2023" },
      },
      {
        enemy: "hawaiana",
        it: "Prosciutto e ananas",
        en: "Ham & pineapple 'Hawaiian'",
        why: "Ham and pineapple make a Hawaiian. For this Margherita, leave space between the pieces of mozzarella so you can still see the tomato underneath.",
        line: "That table ordered a Hawaiian!",
        popularity: 5,
        contested: true,
        note: "Cooked ham is a classic Italian pizza topping: the complaint is the pineapple.",
        source: { name: "YouGov: You're doing Italian food all wrong, say Italians (pineapple on pizza: -63 net among Italians)", url: "https://yougov.co.uk/international/articles/40810-italian-food-crimes", lang: "en", year: "2022" },
      },
      {
        enemy: "macchiata",
        it: "Ketchup",
        en: "Ketchup on pizza",
        why: "Crush the tomatoes by hand, season lightly and spread a thin layer inside the rim. They will cook in the oven. Ketchup would make the base much sweeter.",
        line: "Spread raw crushed tomatoes.",
        popularity: 3,
        contested: false,
        source: { name: "MeteoWeb: From pineapple to crickets, here is the 'Pizzeria degli Orrori' (Coldiretti/Ipsos)", url: "https://www.meteoweb.eu/2023/12/dallananas-ai-grilli-ecco-la-pizzeria-degli-orrori/1001335834/", lang: "it", year: "2023" },
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken on pizza",
        why: "The hand-stretched centre is thin. A few pieces of mozzarella and basil are enough to dress it without piling on a heavy topping.",
        line: "Keep the centre light and thin.",
        popularity: 3,
        contested: false,
        source: { name: "Il Post: Le pizze degli altri", url: "https://www.ilpost.it/2022/02/18/pizze-straniere-ingredienti/", lang: "it", year: "2022" },
      },
      {
        enemy: "bbq",
        it: "Salsa barbecue",
        en: "BBQ sauce",
        why: "The sweet, smoky flavour of barbecue sauce would dominate the mild mozzarella. Our base is simply crushed tomatoes with a little salt.",
        line: "Use a thin layer of crushed tomatoes.",
        popularity: 2,
        contested: false,
        source: { name: "Il Post: Le pizze degli altri", url: "https://www.ilpost.it/2022/02/18/pizze-straniere-ingredienti/", lang: "it", year: "2022" },
      },
      {
        enemy: "cheddar",
        it: "Cheddar",
        en: "Cheddar",
        why: "Choose fior di latte or buffalo mozzarella. Drain it and dot small pieces across the sauce so the cheese melts in soft white islands.",
        line: "Tear mozzarella into small pieces.",
        popularity: 1,
        contested: false,
        source: { name: "MeteoWeb: Coldiretti 'Pizzeria degli Orrori'", url: "https://www.meteoweb.eu/2023/12/dallananas-ai-grilli-ecco-la-pizzeria-degli-orrori/1001335834/", lang: "it", year: "2023" },
      },
      {
        enemy: "pepperoni",
        it: "\"Pepperoni\"",
        en: "'Pepperoni' (the American salami, and the word)",
        why: "Two orders have crossed. In Italian, peperoni are peppers. If you want spicy salami try a Diavola. This Margherita gets mozzarella and basil.",
        line: "Save the spicy salami for a Diavola.",
        popularity: 2,
        contested: true,
        note: "American pepperoni is a close cousin of southern Italian spicy salami, and the diavola is Italy's equivalent. Italians mostly joke about the name and dislike the industrial product; they do not object to spicy salami on pizza.",
        source: { name: "Ooni: Why Italians don't eat pepperoni", url: "https://uk.ooni.com/blogs/ooni-insights/why-italians-dont-eat-pepperoni", lang: "en" },
      },
    ],
    extras: [],
    sources: [
      { name: "AVPN (Associazione Verace Pizza Napoletana) International Regulations 2024 (English)", url: "https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ENG.pdf", lang: "en", year: "2024" },
      { name: "AVPN Disciplinare 2022 (Italian)", url: "https://www.pizzanapoletana.org/public/pdf/Disciplinare_AVPN_2022.pdf", lang: "it", year: "2022" },
      { name: "Commission Regulation (EU) No 97/2010 entering 'Pizza Napoletana' in the register of Traditional Specialities Guaranteed (STG/TSG)", url: "https://eur-lex.europa.eu/eli/reg/2010/97/oj", lang: "en", year: "2010" },
      { name: "Pizza Napoletana STG: disciplinare (copy of the Gazzetta Ufficiale text), Horecanews", url: "https://horecanews.it/wp-content/uploads/2022/11/pizza-napoletana-stg.pdf", lang: "it", year: "2010" },
      { name: "Dissapore: Pizza Napoletana, the EU removes from menus pizza that does not follow the disciplinare (Reg. 2022/2313)", url: "https://www.dissapore.com/notizie/pizza-napoletana-lue-elimina-dai-menu-quella-che-non-rispetta-il-disciplinare-di-produzione/", lang: "it", year: "2022" },
      { name: "Dissapore: Pizza napoletana STG, the disciplinare changes (hand stretching only: no rolling pin, no mechanical press)", url: "https://www.dissapore.com/alimentazione/pizza-napoletana-stg-cambia-il-disciplinare-e-si-conferma-unassurdita/", lang: "it" },
      { name: "Scatti di Gusto: Mozzarella vs fiordilatte on pizza", url: "https://www.scattidigusto.it/2012/07/05/bufala-vieni-a-vedere-se-sulla-pizza-ci-va-mozzarella-o-fiordilatte/", lang: "it", year: "2012" },
      { name: "Sorbillo pizza ananas, la reazione degli utenti (Open)", url: "https://www.open.online/2023/12/31/sorbillo-pizza-ananas-reazione-utenti-video/", lang: "it", year: "2023" },
      { name: "Pineapple pizza at MasterChef, Cannavacciuolo (Gambero Rosso)", url: "https://www.gamberorosso.it/attualita/pizza-ananas-cannavacciuolo-masterchef/", lang: "it", year: "2024", chef: "Antonino Cannavacciuolo" },
      { name: "Franco Pepe's pineapple pizza (Gambero Rosso)", url: "https://www.gamberorosso.it/ristoranti/ananas-pizza-franco-pepe/", lang: "it", year: "2019" },
      { name: "Angry chef reacts to the 11 worst crimes committed against Italian food (Euronews)", url: "https://www.euronews.com/culture/2022/02/18/angry-chef-reacts-to-the-11-worst-crimes-committed-against-italian-food", lang: "en", year: "2022", chef: "Vincenzo's Plate (Vincenzo Prosperi)" },
    ],
    funFact: "The Margherita and the Marinara are the only pizzas codified by the EU 'Pizza Napoletana' STG, and since 2022 the name 'Pizza Napoletana' itself is reserved for pizza made to that specification.",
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
    blurb: "The oldest classic Neapolitan pizza: tomato, garlic, oregano and olive oil. No cheese, and no seafood, whatever the name suggests.",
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
        source: { name: "AVPN International Regulations 2024", url: "https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ENG.pdf", lang: "en", year: "2024" },
      },
      {
        enemy: "gamberi",
        it: "Gamberi",
        en: "Prawns (seafood)",
        why: "The seafaring name is a clue to the story of this pizza. The toppings are tomato, garlic, oregano and olive oil, even on a table right by the water.",
        line: "This sailors’ pizza carries no seafood.",
        popularity: 2,
        contested: false,
        source: { name: "Wikipedia: Pizza marinara", url: "https://en.wikipedia.org/wiki/Pizza_marinara", lang: "en" },
      },
      {
        enemy: "vongola",
        it: "Vongole",
        en: "Clams (seafood)",
        why: "A pizza with clams is a different order. For this Marinara, spread crushed tomatoes inside the rim and scatter thin slices of garlic over them.",
        line: "Keep the clams for spaghetti.",
        popularity: 2,
        contested: false,
        source: { name: "Napolike: History of Neapolitan pizza", url: "https://www.napolike.it/storia-della-pizza-napoletana-unesco", lang: "it" },
      },
      {
        enemy: "parmesan",
        it: "Formaggio grattugiato",
        en: "Grated cheese",
        why: "Skip the grated cheese on this pizza. A pinch of dried oregano, crushed between your fingers, perfumes the whole pie.",
        line: "Scatter oregano over the tomatoes.",
        popularity: 1,
        contested: false,
        source: { name: "AVPN International Regulations 2024", url: "https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ENG.pdf", lang: "en", year: "2024" },
      },
      {
        enemy: "cheddar",
        it: "Cheddar",
        en: "Cheddar",
        why: "The Marinara goes into the oven with a drizzle of extra-virgin olive oil over the garlic, oregano and tomatoes. No layer of melted cheese covers them.",
        line: "There’s no cheese on this one.",
        popularity: 2,
        contested: false,
        source: { name: "MeteoWeb: Coldiretti 'Pizzeria degli Orrori'", url: "https://www.meteoweb.eu/2023/12/dallananas-ai-grilli-ecco-la-pizzeria-degli-orrori/1001335834/", lang: "it", year: "2023" },
      },
    ],
    extras: [],
    sources: [
      { name: "AVPN International Regulations 2024 (English)", url: "https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ENG.pdf", lang: "en", year: "2024" },
      { name: "Commission Regulation (EU) No 97/2010, Pizza Napoletana STG", url: "https://eur-lex.europa.eu/eli/reg/2010/97/oj", lang: "en", year: "2010" },
      { name: "Wikipedia: Pizza marinara", url: "https://en.wikipedia.org/wiki/Pizza_marinara", lang: "en" },
      { name: "Napolike: History of Neapolitan pizza, from food of the poor to UNESCO heritage", url: "https://www.napolike.it/storia-della-pizza-napoletana-unesco", lang: "it" },
      { name: "Scatti di Gusto: The best marinara pizzas in Naples", url: "https://www.scattidigusto.it/pizzerie/migliori-pizze-marinara-napoli", lang: "it" },
    ],
    funFact: "Abroad, 'marinara' can mean a cooked tomato sauce or even a seafood pizza; in Naples it means tomato, garlic, oregano and oil. A basil leaf or anchovies are accepted variations.",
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
        note: "American pepperoni is a close cousin of southern Italian spicy salami, and Italian explainers treat it with curiosity, not fury. Italians mostly joke about the name and the industrial product; spicy salami on pizza is the norm.",
        source: { name: "Pizza pepperoni: cos'è, da dove nasce e perché non c'entra nulla con i peperoni (Cookist)", url: "https://www.cookist.it/pizza-pepperoni-cos-e/", lang: "it" },
      },
      {
        enemy: "pepperoni",
        it: "Peperoni",
        en: "Bell peppers (the 'pepperoni' mix-up)",
        why: "A single extra P makes for a confusing order. Italian peperoni are peppers. The Diavola here gets its heat from salame piccante and a pinch of chilli.",
        line: "Peperoni are peppers. We want hot salami.",
        popularity: 2,
        contested: false,
        note: "A language trap, not an Italian outrage: bell peppers are a normal topping on other Italian pizzas, even with spicy salami. They are only the wrong answer to a 'pepperoni' order.",
        source: { name: "Tasting Table: Why you might be confused buying pepperoni in Italy", url: "https://tastingtable.com/1015040/why-you-might-be-confused-buying-pepperoni-in-italy", lang: "en" },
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
        note: "Since about 2017 some top Italian pizzaioli have broken the taboo with pineapple creations, and food sites have published pro-pineapple pieces. Most Italians still reject it.",
        source: { name: "YouGov: You're doing Italian food all wrong, say Italians (pineapple on pizza: -63 net among Italians)", url: "https://yougov.co.uk/international/articles/40810-italian-food-crimes", lang: "en", year: "2022" },
      },
      {
        enemy: "bbq",
        it: "Salsa barbecue",
        en: "BBQ sauce",
        why: "Our base is crushed tomato. As the salami heats up, its red oil seasons the sauce without any help from a sweet barbecue glaze.",
        line: "Spread crushed tomatoes under the salami.",
        popularity: 2,
        contested: false,
        source: { name: "Il Post: Le pizze degli altri", url: "https://www.ilpost.it/2022/02/18/pizze-straniere-ingredienti/", lang: "it", year: "2022" },
      },
      {
        enemy: "cheddar",
        it: "Cheddar",
        en: "Cheddar",
        why: "Fior di latte melts around the spicy salami. Drain it first so the centre of the pizza stays light as it bakes.",
        line: "Use fior di latte to balance the heat.",
        popularity: 2,
        contested: false,
        source: { name: "Pizza, i condimenti horror nel mondo, da carne zebra a yogurt. L'analisi Coldiretti-Ipsos (Sky TG24)", url: "https://tg24.sky.it/lifestyle/2023/12/07/pizza-zebra-yogurt-dati", lang: "it", year: "2023" },
      },
    ],
    extras: [],
    sources: [
      { name: "Le migliori pizze diavola in Campania (Scatti di Gusto)", url: "https://www.scattidigusto.it/migliori-pizze-diavola-in-campania", lang: "it" },
      { name: "Pizza pepperoni: cos'è, da dove nasce e perché non c'entra nulla con i peperoni (Cookist)", url: "https://www.cookist.it/pizza-pepperoni-cos-e/", lang: "it" },
      { name: "Pepperoni: cosa sono e perché stanno sulla pizza (Agrodolce)", url: "https://www.agrodolce.it/pepperoni-salame", lang: "it" },
      { name: "Pepperoni pizza, la regina americana che confonde gli italiani (La Voce di New York)", url: "https://lavocedinewyork.com/food/2026/11/02/pepperoni-pizza-la-regina-americana-che-confonde-gli-italiani/", lang: "it", year: "2026" },
      { name: "Ooni: Why Italians don't eat pepperoni on their pizza (or at all)", url: "https://uk.ooni.com/blogs/ooni-insights/why-italians-dont-eat-pepperoni", lang: "en" },
      { name: "Tasting Table: Why you shouldn't expect pepperoni pizza on menus in Italy", url: "https://www.tastingtable.com/2041004/why-no-pepperoni-pizza-italy/", lang: "en" },
      { name: "Mashed: The difference between pepperoni in Italy and the US", url: "https://www.mashed.com/438182/the-difference-between-pepperoni-in-italy-and-the-us", lang: "en" },
      { name: "Gambero Rosso International: how the classic pizzas most loved by Italians were born", url: "https://www.gamberorossointernational.com/?p=398165", lang: "en" },
      { name: "Dall'ananas ai grilli, ecco la 'Pizzeria degli Orrori' (MeteoWeb, Coldiretti)", url: "https://www.meteoweb.eu/2023/12/dallananas-ai-grilli-ecco-la-pizzeria-degli-orrori/1001335834/", lang: "it", year: "2023" },
    ],
    quote: { text: "pepperoni pizza is indeed reminiscent of diavola, which traditionally calls for spicy Neapolitan salami", by: "Cookist", source: { name: "The history of pepperoni pizza, the U.S.-born adaptation of Neapolitan pizza (Cookist)", url: "https://www.cookist.com/the-history-of-pepperoni-pizza-the-u-s-born-adaptation-of-neapolitan-pizza", lang: "en" } },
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
        note: "Bolognese custom does put ragù on dry pasta such as maccheroni, and most Italians in a 2022 YouGov survey rated ragù on spaghetti acceptable (net +81). The loudest objection comes from Bologna itself.",
        source: { name: "CBC: Mayor of Bologna, Italy, on crusade to expose fake spaghetti Bolognese", url: "https://www.cbc.ca/lite/story/1.5041024", lang: "en", year: "2019" },
      },
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "The soffritto in this version has three vegetables. Chop the onion, carrot and celery finely and let them soften slowly alongside the pancetta.",
        line: "Soften onion, carrot and celery.",
        popularity: 4,
        contested: false,
        note: "Garlic is common in home meat sauces elsewhere in Italy. The exclusion is specific to the Bolognese recipe.",
        source: { name: "LaPresse: Cambia la ricetta del ragù bolognese: eccola", url: "https://www.lapresse.it/cronaca/2023/04/20/cambia-la-ricetta-del-ragu-bolognese-eccola/", lang: "it", year: "2023" },
      },
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "Fresh egg tagliatelle pick up the sauce as it is. If you like a softer edge to the ragù, a little whole milk can go in during the simmer.",
        line: "Let the meat sauce coat the ribbons.",
        popularity: 3,
        contested: true,
        note: "Bolognese custom allows stirring cream into finished ragù when it dresses dry pasta, never tagliatelle: the rule is 'no cream with tagliatelle', not 'no cream ever'.",
        source: { name: "Bologna city heritage sheet: Tagliatella al ragù (PDF)", url: "https://assets.culturabologna.it/ddbb8840-5178-4a44-b17b-de32ecf6f74e-2022-tagliatella-al-ragu.pdf", lang: "it", year: "2022" },
      },
      {
        enemy: "bacon",
        it: "Pancetta affumicata",
        en: "Smoked pancetta (or bacon)",
        why: "Fresh pancetta releases the fat that helps cook the vegetables. Smoky bacon would change the flavour of the entire pot over a long simmer.",
        line: "Use fresh, unsmoked pancetta.",
        popularity: 2,
        contested: false,
        source: { name: "LaPresse: Cambia la ricetta del ragù bolognese: eccola", url: "https://www.lapresse.it/cronaca/2023/04/20/cambia-la-ricetta-del-ragu-bolognese-eccola/", lang: "it", year: "2023" },
      },
    ],
    extras: ["timer", "polpetta"],
    sources: [
      { name: "Accademia Italiana della Cucina: Ragù alla bolognese, ricetta aggiornata 20 aprile 2023 (PDF)", url: "https://accademiaitalianadellacucina.it/sites/default/files/Rag%C3%B9%20alla%20bolognese%20-%20ricetta%20aggiornata%2020%20aprile%202023.pdf", lang: "it", year: "2023" },
      { name: "Accademia Italiana della Cucina: Ragù alla bolognese, updated recipe 20 April 2023 (PDF, English)", url: "https://www.accademiaitalianadellacucina.it/sites/default/files/Rag%C3%B9%20alla%20bolognese%20-%20updated%20recipe_20%20April%202023.pdf", lang: "en", year: "2023" },
      { name: "Accademia Italiana della Cucina: announcement of the updated ragù recipe", url: "https://accademiaitalianadellacucina.it/en/node/62013", lang: "en", year: "2023" },
      { name: "Camera di Commercio di Bologna: press release on depositing the renewed ragù recipe (20 April 2023, PDF)", url: "https://www.bo.camcom.gov.it/sites/default/files/comunicazione/comunicati/2023/comunicato%20stampa%20deposito%20rinnovata%20ricetta%20vero%20Rag%C3%B9%20alla%20bolognese%2020%20aprile%202023.pdf", lang: "it", year: "2023" },
      { name: "LaPresse: Cambia la ricetta del ragù bolognese: eccola", url: "https://www.lapresse.it/cronaca/2023/04/20/cambia-la-ricetta-del-ragu-bolognese-eccola/", lang: "it", year: "2023" },
      { name: "Bologna city heritage sheet: Tagliatella al ragù (PDF)", url: "https://assets.culturabologna.it/ddbb8840-5178-4a44-b17b-de32ecf6f74e-2022-tagliatella-al-ragu.pdf", lang: "it", year: "2022" },
      { name: "Dissapore: Ragù alla bolognese, aggiornata la ricetta ufficiale: pancetta e manzo al posto della 'cartella'", url: "https://www.dissapore.com/notizie/ragu-alla-bolognese-aggiornata-la-ricetta-ufficiale-pancetta-e-manzo-al-posto-della-cartella/", lang: "it", year: "2023" },
      { name: "Sky TG24: Ragù alla bolognese, la nuova ricetta depositata ha qualche piccola variazione", url: "https://tg24.sky.it/lifestyle/2023/04/20/ragu-alla-bolognese-ricetta-originale", lang: "it", year: "2023" },
      { name: "The secret to authentic Bolognese sauce (Vincenzo's Plate)", url: "https://www.vincenzosplate.com/the-secret-to-authentic-bolognese-sauce/", lang: "en", chef: "Vincenzo's Plate (Vincenzo Prosperi)" },
      { name: "The New York Times white Bolognese and Bruno Barbieri's reply (Travel Emilia-Romagna)", url: "https://www.travelemiliaromagna.it/en/?p=44632", lang: "en", year: "2016", chef: "Bruno Barbieri" },
    ],
    quote: { text: "Quando il ragù è pronto, secondo l'uso bolognese, si usa aggiungere la panna se si tratta di condire paste secche. Per le tagliatelle il suo uso è da escludere.", translation: "When the ragù is ready, by Bolognese custom, cream is added if it is to dress dry pasta. For tagliatelle its use is to be ruled out.", by: "The City of Bologna's heritage sheet on tagliatella al ragù", source: { name: "Bologna city heritage sheet: Tagliatella al ragù (PDF)", url: "https://assets.culturabologna.it/ddbb8840-5178-4a44-b17b-de32ecf6f74e-2022-tagliatella-al-ragu.pdf", lang: "it", year: "2022" } },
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
        note: "Cream-enriched pesto was a common restaurant and home shortcut, so some Italians do eat it, but no Genoese authority accepts it.",
        source: { name: "Gambero Rosso: classifica dei 10 pesti genovesi (the seven-ingredient rule)", url: "https://www.gamberorosso.it/notizie/rubriche/classifiche/10-pesti-genovesi-classifica-gambero-rosso/", lang: "it" },
      },
      {
        enemy: "anacardo",
        it: "Anacardi",
        en: "Cashews",
        why: "The mortar recipe here calls for pine nuts. Work them into the garlic until the mixture is smooth, then add a handful of basil at a time.",
        line: "Pound pine nuts with the garlic.",
        popularity: 3,
        contested: false,
        source: { name: "Dissapore: Il pesto migliore: oli vegetali, addensanti e anacardi che vi risparmiate", url: "https://www.dissapore.com/spesa/il-migliore-pesto-genovese-in-barattolo/", lang: "it" },
      },
      {
        enemy: "olio",
        it: "Olio di semi (girasole)",
        en: "Seed oil (sunflower oil)",
        why: "Sunflower oil is a common jar substitution. Choose a gentle extra-virgin olive oil and work it into the paste a little at a time.",
        line: "Use extra-virgin olive oil.",
        popularity: 3,
        contested: false,
        source: { name: "Dissapore: Il pesto migliore: oli vegetali, addensanti e anacardi che vi risparmiate", url: "https://www.dissapore.com/spesa/il-migliore-pesto-genovese-in-barattolo/", lang: "it" },
      },
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "Extra-virgin olive oil loosens this pesto at room temperature. Toss the trofie away from the stove so the leaves keep their fresh aroma.",
        line: "Add olive oil in a thin stream.",
        popularity: 3,
        contested: true,
        note: "The first printed Genoese pesto (1863), as usually quoted, used a little butter. Today's Genoese tradition and the seven-ingredient rule exclude it.",
        source: { name: "Internazionale: Caccia al pesto perfetto", url: "https://www.internazionale.it/essenziale/notizie/tom-landolfi/2023/01/04/caccia-pesto-perfetto", lang: "it", year: "2023" },
      },
      {
        enemy: "parmesan",
        it: "Formaggio generico",
        en: "Generic or non-Italian cheese",
        why: "We use two cheeses. Grate the Parmigiano and the sharper Pecorino separately and work them into the green paste before the oil goes in.",
        line: "Grate Parmigiano and Pecorino.",
        popularity: 1,
        contested: true,
        note: "The first printed Genoese recipe, as usually quoted, mixed a Dutch cheese with Parmigiano. Modern Genoese pesto uses only Italian cheeses.",
        source: { name: "Scatti di Gusto: Diversamente pesto. La tabella dei 18 ingredienti alternativi che Roberto Panizza non consiglierebbe", url: "https://www.scattidigusto.it/ricetta-pesto-ingredienti-alternativi", lang: "it", year: "2016" },
        chef: "Roberto Panizza",
      },
    ],
    extras: ["lama"],
    sources: [
      { name: "Gambero Rosso: classifica dei 10 pesti genovesi (describes the Consorzio's 7-ingredient rule)", url: "https://www.gamberorosso.it/notizie/rubriche/classifiche/10-pesti-genovesi-classifica-gambero-rosso/", lang: "it" },
      { name: "Visit Italy: Pesto genovese, ricetta", url: "https://www.visititaly.eu/it/cibo-e-sapori/pesto-genovese-ricetta", lang: "it" },
      { name: "Italia.it (official tourism portal): Pesto alla genovese", url: "https://www.italia.it/it/liguria/cosa-fare/pesto-alla-genovese", lang: "it" },
      { name: "Dissapore: Il pesto è una delle salse italiane più vendute al mondo, ma non ha ancora un disciplinare", url: "https://www.dissapore.com/notizie/il-pesto-e-una-delle-salse-italiane-piu-vendute-al-mondo-ma-non-ha-ancora-un-disciplinare/", lang: "it" },
      { name: "Scatti di Gusto: Pesto al mortaio, la ricetta di Roberto Panizza (Genoese restaurateur behind the World Pesto Championship)", url: "https://www.scattidigusto.it/pesto-al-mortaio-la-ricetta-di-roberto-panizza-da-fare-a-casa/", lang: "it", year: "2019" },
      { name: "Gambero Rosso: 85-year-old Genoese woman wins the 2026 World Pesto al Mortaio Championship", url: "https://www.gamberorosso.it/notizie/attualita/donna-genovese-85-anni-vincitrice-campionato-mondiale-pesto-mortaio-2026/", lang: "it", year: "2026" },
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
        note: "A custom, not a law: a 19th-century Florentine recipe for small clams used butter and Parmigiano, and some Italian writers point to traditional fish-and-cheese dishes. For Neapolitan spaghetti alle vongole, though, the no-cheese rule is close to universal.",
        source: { name: "Italian food mistakes Americans make (Vincenzo's Plate, Italian-born YouTube cook)", url: "https://www.vincenzosplate.com/italian-food-mistakes-americans-make/", lang: "en" },
        chef: "Vincenzo's Plate (Vincenzo Prosperi)",
      },
      {
        enemy: "parmesan",
        it: "Parmigiano grattugiato",
        en: "Grated Parmesan",
        why: "Grated Parmigiano is a familiar way to finish many plates of pasta. Here we reach for parsley, so the first taste is still the salty sweetness of the clams.",
        line: "Finish with chopped parsley.",
        popularity: 5,
        contested: true,
        note: "A strong custom rather than a law, but for Neapolitan vongole it is close to universal.",
        source: { name: "Gambero Rosso: New York Times, cacio e pepe con tonno", url: "https://www.gamberorosso.it/notizie/attualita/new-york-times-cacio-pepe-tonno/", lang: "it" },
      },
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "For this version the pan starts with extra-virgin olive oil, garlic and chilli. A vigorous toss with the clam juices and starchy pasta brings the sauce together.",
        line: "Warm the garlic in olive oil.",
        popularity: 4,
        contested: true,
        note: "Food critics pointed to a 19th-century recipe with butter, so the debate is genuine, but butter is not part of the Neapolitan classic.",
        source: { name: "Bruno Barbieri mette il burro negli spaghetti con le vongole e scatena il panico (Dissapore)", url: "https://www.dissapore.com/notizie/bruno-barbieri-mette-il-burro-negli-spaghetti-con-le-vongole-e-scatena-il-panico/", lang: "it" },
      },
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "Finish the spaghetti in the strained clam juices. The starch on the pasta helps the oil and juices form a glossy coating that still tastes of the sea.",
        line: "Clam juices and starch make the sauce.",
        popularity: 3,
        contested: false,
        source: { name: "Spaghetti alle vongole (Wikipedia)", url: "https://en.wikipedia.org/wiki/Spaghetti_alle_vongole", lang: "en" },
      },
    ],
    extras: [],
    sources: [
      { name: "In cucina: spaghetto a vongole (Italy Segreta)", url: "https://italysegreta.com/it/in-cucina-spaghetto-a-vongole/", lang: "it" },
      { name: "Spaghetti alle vongole (Wikipedia)", url: "https://en.wikipedia.org/wiki/Spaghetti_alle_vongole", lang: "en" },
      { name: "I 7 errori più frequenti che non vanno commessi quando si preparano gli spaghetti alle vongole (Centro Meteo Italiano / Il Messaggero network)", url: "https://www.centrometeoitaliano.it/attualita/i-7-errori-piu-frequenti-che-non-vanno-commessi-quando-si-preparano-gli-spaghetti-alle-vongole-175750/", lang: "it" },
      { name: "Spaghetti alle vongole, 4 errori da evitare se volete un piatto perfetto (Dissapore)", url: "https://www.dissapore.com/cucina/spaghetti-alle-vongole-4-errori-da-evitare-se-volete-un-piatto-perfetto/", lang: "it" },
    ],
    quote: { text: "If you order spaghetti alle vongole in Italy and ask for cheese on top, your waiter will look at you with an expression you will not forget.", by: "Vincenzo's Plate (Vincenzo Prosperi), Italian-born YouTube cook", source: { name: "Italian food mistakes Americans make (Vincenzo's Plate, Italian-born YouTube cook)", url: "https://www.vincenzosplate.com/italian-food-mistakes-americans-make/", lang: "en" } },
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
        note: "Some Sicilian pastry shops make cannoli alla crema with pastry cream, and they are never an intruder here. Whipped cream in place of the ricotta is defended by no one.",
        source: { name: "C'è anche il cannolo 'tarocco': turisti gabbati a Venezia (LiveSicilia)", url: "https://livesicilia.it/?p=202358", lang: "it" },
      },
      {
        enemy: "sfoglia",
        it: "Pasta sfoglia",
        en: "Puff pastry instead of the fried shell",
        why: "The scorza is a thin sheet of dough wrapped around a metal tube and fried until blistered. Baked puff pastry makes a different sort of cream horn.",
        line: "Fry the shell until crisp.",
        popularity: 2,
        contested: false,
        note: "Puff-pastry cream horns (cannoncini) are a pastry of their own in Italy. The crime is selling them as Sicilian cannoli.",
        source: { name: "Working Against Fakes: The Case of the Cannolo Siciliano (Italy Magazine)", url: "https://www.italymagazine.com/featured-story/working-against-fakes-case-cannolo-siciliano", lang: "en", year: "2013" },
      },
      {
        enemy: "fluo",
        it: "Ripieni colorati",
        en: "Neon-coloured fillings (artificial colours)",
        why: "In this version, the pale ricotta shows off the filling. Chopped pistachios and candied orange peel add bright colour and a different texture at each end.",
        line: "Use pistachios and orange peel.",
        popularity: 2,
        contested: true,
        note: "Pistachio, chocolate-ricotta and other flavoured fillings exist in Sicily too. The complaint is about flashy artificial colours and tourist-trap products, and Gambero Rosso itself says the look worries it more than the trend.",
        source: { name: "Perché Venezia è invasa da una marea di cannoli siciliani colorati (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/perche-venezia-e-invasa-da-una-marea-di-cannoli-siciliani-colorati/", lang: "it" },
      },
    ],
    extras: ["ammuddato"],
    sources: [
      { name: "Cannolo siciliano, ricetta perfetta (Scatti di Gusto)", url: "https://www.scattidigusto.it/2015/04/02/cannolo-siciliano-ricetta-perfetta", lang: "it", year: "2015" },
      { name: "Storia del cannolo siciliano (Gazzetta del Gusto)", url: "https://gazzettadelgusto.it/cibo/storia-del-cannolo-siciliano/?print=pdf", lang: "it" },
      { name: "I cannoli siciliani (Sale&Pepe)", url: "https://www.salepepe.it/ricette/dolci-dessert/pasticceria/dolcetti/cannoli-siciliani/", lang: "it" },
      { name: "Cannoli siciliani di ricotta, ricetta tradizionale (GialloZafferano blog)", url: "https://blog.giallozafferano.it/mastercheffa/cannoli-siciliani-di-ricotta/", lang: "it" },
      { name: "Working Against Fakes: The Case of the Cannolo Siciliano (Italy Magazine)", url: "https://www.italymagazine.com/featured-story/working-against-fakes-case-cannolo-siciliano", lang: "en", year: "2013" },
      { name: "Cannoli siciliani fatti in casa: la guida con 5 errori da evitare (Mado Pasticceria)", url: "https://madopasticceria.com/cannoli-siciliani-fatti-in-casa-la-guida-con-5-errori-da-evitare-secondo-corrado-assenza/", lang: "it", chef: "Corrado Assenza (attributed by the guide)" },
      { name: "3 dolci di Corrado Assenza per ricordare il bar di Noto (Scatti di Gusto)", url: "https://www.scattidigusto.it/caffe-sicilia-chiuso-3-dolci-di-corrado-assenza-per-ricordare-il-bar-di-noto", lang: "it", chef: "Corrado Assenza" },
      { name: "Cannoli siciliani fatti in casa: ricetta tradizionale vs quella di Ciccio Sultano (Scatti di Gusto)", url: "https://www.scattidigusto.it/cannoli-siciliani-fatti-in-casa-ricetta-tradizionale-vs-quella-di-ciccio-sultano", lang: "it", chef: "Ciccio Sultano" },
      { name: "I migliori cannoli siciliani di Palermo (Dissapore)", url: "https://www.dissapore.com/locali/palermo-cannoli-siciliani-migliori/", lang: "it" },
    ],
    quote: { text: "La spettacolarità del cannolo comincia dalla sua scorza o \"scorcia\" in dialetto.", translation: "The cannolo's spectacle begins with its shell, the scorza, or \"scorcia\" in dialect.", by: "Gazzetta del Gusto", source: { name: "Storia del cannolo siciliano (Gazzetta del Gusto)", url: "https://gazzettadelgusto.it/cibo/storia-del-cannolo-siciliano/?print=pdf", lang: "it" } },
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
    origin: "Milan, Lombardy. Since 2005 an Italian ministerial decree (amended in 2017) says what may be sold as 'panettone'",
    shape: "A tall dome of soft sweet bread leavened with sourdough, baked in a paper mould and cooled hanging upside down.",
    inDish: "nel Panettone",
    blurb: "Milan's Christmas giant: a sourdough bread rich in butter, yolks, raisins and candied peel. In Italy the law itself says what a panettone must contain.",
    method: "Feed the lievito madre, knead flour, sugar, yolks and plenty of butter in long stages, fold in raisins and candied peel, let it rise for hours, bake, then hang it upside down to cool.",
    ingredients: [
      ingr("lievito_madre", "Refresh the sourdough starter.", "Mandatory. Baker's yeast is allowed only as an extra, up to 1 %"),
      ingr("farina", "Knead flour and starter into the first dough.", "Wheat flour"),
      ingr("zucchero", "Mix in the sugar gradually."),
      ingr("tuorli", "Add the yolks in stages, kneading between additions.", "Eggs or egg yolks"),
      ingr("burro", "Knead in soft butter and give the dough time to rise.", "By law the only fat in the dough"),
      ingr("uvetta", "Fold in plump raisins.", "Raisins, and plenty of them: with the peel, the decree sets a minimum"),
      ingr("canditi", "Add candied peel. Proof, bake and cool upside down.", "Candied orange and citron peel; chocolate and filled variants are allowed too"),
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
        note: "Not a matter of taste but a legal definition: cakes made with margarine must be sold under another name.",
        source: { name: "Il Fatto Alimentare on the 2005 panettone rule", url: "https://ilfattoalimentare.it/?p=93243", lang: "it" },
      },
      {
        enemy: "palma",
        it: "Olio di palma",
        en: "Palm oil and vegetable fats",
        why: "Butter flavours both stages of the dough. Save some for the second mix and let the dough become smooth again before folding in the fruit.",
        line: "Butter gives this dough its aroma.",
        popularity: 3,
        contested: false,
        note: "The creams of filled panettoni are a grey area; the rule for the dough is clear.",
        source: { name: "Panettoni e pandori farciti e olio di palma (Il Fatto Alimentare)", url: "https://ilfattoalimentare.it/panettone-pandoro-farciti-olio-di-palma.html", lang: "it" },
      },
      {
        enemy: "lievito",
        it: "Lievito di birra",
        en: "Baker's yeast instead of sourdough",
        why: "A lively sourdough starter is the heart of this version. Feed it before you begin and judge the first rise by how much the dough has grown.",
        line: "Let the sourdough rise slowly.",
        popularity: 1,
        contested: true,
        note: "Contested in degree: up to 1% baker's yeast IS legal alongside sourdough. Only a sourdough-free product is an intruder.",
        source: { name: "DM 22 luglio 2005 (text of the decree on panettone, pandoro and colomba; hosted by Frareg)", url: "https://www.frareg.com/cms/wp-content/uploads/DM_22072005.pdf", lang: "it", year: "2005" },
      },
      {
        enemy: "conservante",
        it: "Conservanti",
        en: "Preservatives",
        why: "We’re baking for the table. Give the dough its long rises, cool the loaf upside down and wait until it has cooled completely before wrapping.",
        line: "Start with a lively sourdough.",
        popularity: 1,
        contested: true,
        note: "Industrial panettoni use permitted additives such as emulsifiers, and whether preservatives are strictly excluded was read from summaries of the decree, not its full text. Treat it as the purists' complaint.",
        source: { name: "Il decalogo del panettone perfetto secondo l'Accademia dei Maestri del Lievito Madre e del Panettone Italiano (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/il-decalogo-del-panettone-perfetto-secondo-laccademia-dei-maestri-del-lievito-madre-e-del-panettone-italiano/", lang: "it", publisher: "gamberorosso.it" },
        chef: "Accademia dei Maestri del Lievito Madre e del Panettone Italiano",
      },
    ],
    extras: [],
    sources: [
      { name: "DM 22 luglio 2005 (text of the decree on panettone, pandoro and colomba; hosted by Frareg)", url: "https://www.frareg.com/cms/wp-content/uploads/DM_22072005.pdf", lang: "it", year: "2005" },
      { name: "Decreto 16/05/2017: modifiche alle norme su panettone, pandoro e colombe (InformaImpresa)", url: "https://informaimpresa.it/item/alimentazione-decreto-16-05-2017-modifiche-alle-norme-su-panettone-pandoro-e-colombe", lang: "it", year: "2017" },
      { name: "Il panettone potrebbe cambiare legge (Dissapore)", url: "https://www.dissapore.com/spesa/il-panettone-potrebbe-cambiare-legge-scollandosi-di-dosso-tutta-questa-tradizione/", lang: "it", year: "2026" },
      { name: "Il Fatto Alimentare on the 2005 panettone rule", url: "https://ilfattoalimentare.it/?p=93243", lang: "it" },
      { name: "Panettoni e pandori farciti e olio di palma (Il Fatto Alimentare)", url: "https://ilfattoalimentare.it/panettone-pandoro-farciti-olio-di-palma.html", lang: "it" },
      { name: "Il decalogo del panettone perfetto (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/il-decalogo-del-panettone-perfetto-secondo-laccademia-dei-maestri-del-lievito-madre-e-del-panettone-italiano/", lang: "it", chef: "Accademia dei Maestri del Lievito Madre e del Panettone Italiano", publisher: "gamberorosso.it" },
      { name: "Appello di Conpait e Federcuochi: diamo un nuovo nome al panettone (ItaliaOggi)", url: "https://www.italiaoggi.it/news/alimentare-appello-di-conpait-e-federcuochi-diamo-un-nuovo-nome-al-panettone-202212231804265492", lang: "it", year: "2022", chef: "Conpait; Federcuochi" },
      { name: "Prodotti da forno (Camera di Commercio di Torino guide)", url: "https://www.to.camcom.it/sites/default/files/export-internazionalizzazione/Prodotti_da_forno.pdf", lang: "it" },
    ],
    quote: { text: "Grazie a questa norma nessuno può commercializzare panettoni preparati con margarina al posto del burro o con altri ingredienti di minor pregio.", translation: "Thanks to this rule nobody can sell panettoni made with margarine instead of butter or with other lower-grade ingredients.", by: "Il Fatto Alimentare", source: { name: "Il Fatto Alimentare on the 2005 panettone rule", url: "https://ilfattoalimentare.it/?p=93243", lang: "it" } },
    funFact: "Panettone is one of the few desserts whose recipe is fixed by an Italian ministerial decree, and it is cooled hanging upside down so the soft dome does not sink.",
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
      BECCHERIE,
      { name: "The history and recipe of Tiramesù (Le Beccherie)", url: "https://www.lebeccherie.it/allegati/ricetta-storia-tiramisu-en.pdf", lang: "en" },
      { name: "Tiramisù originale (La Cucina Italiana)", url: "https://www.lacucinaitaliana.it/ricetta/tiramisu-originale/", lang: "it", year: "2025", chef: "Manuel Gobbo & Beatrice Simonetti" },
      { name: "Tiramisù recipe (Accademia del Tiramisù)", url: "https://www.accademiadeltiramisu.com/en/tiramisu-recipe/", lang: "en" },
    ],
    funFact: "The restaurant’s tiramisù was round. The waiter would cut each guest a wedge, like a slice of cake.",
    sprite: "dish.tiramisu",
  },
];

// Re-use the same entry in the bonus stage. In particular, keep the short
// sighting, variations and source in sync with the dish people can play.
function fromDish(fromDish: string, enemy: string): RecipeIntruder {
  const intruder = dishes.find(d => d.id === fromDish)?.intruders.find(i => i.enemy === enemy);
  if (!intruder) throw new Error('Unlisted intruder ' + fromDish + '/' + enemy);
  return { ...intruder, fromDish };
}

export const RECIPES: RecipeDef[] = [
  ...dishes,
  {
    id: "foodcourt",
    mission: "Rescue the pantry from a little bit of everything.",
    featured: null,
    finished: "The last order is out. Even the ketchup found its way to the fries.",
    it: "Il Menù degli Orrori",
    en: "The Menu of Horrors",
    course: "Fuori menù",
    origin: "The food court: where every crime is born",
    shape: "Nonna's pantry: one sacred ingredient from each corner of Italy",
    inDish: "nel Menù degli Orrori",
    blurb: "A bonus survival challenge. Rescue Nonna’s pantry from a stampede of every intruder on the menu.",
    method: "Rome's guanciale, Emilia's Parmigiano, Genoa's basil, Naples' clams, Campania's tomatoes and Italy's olive oil. Keep them away from ketchup, cream and pineapple, and cook something proper.",
    ingredients: [
      ingr("guanciale", "Save the pork cheek for a Roman carbonara.", "From Rome"),
      ingr("parmigiano", "Grate this wedge over fettuccine Alfredo.", "From Emilia"),
      ingr("basilico", "Pack the Genoese basil for pesto.", "From Genoa"),
      ingr("vongole", "Keep these clams for spaghetti alle vongole.", "From Naples' sea"),
      ingr("pomodoro", "Save these tomatoes for a Neapolitan pizza.", "From the Campania sun"),
      ingr("olio", "Stock the pantry with extra-virgin olive oil.", "From every corner of Italy"),
    ],
    intruders: [
      fromDish("carbonara", "panna"),
      fromDish("pomodoro", "ketchup"),
      fromDish("margherita", "ananas"),
      fromDish("carbonara", "bacon"),
      fromDish("carbonara", "cipolla"),
      fromDish("cacioepepe", "burro"),
      fromDish("amatriciana", "aglio"),
      fromDish("carbonara", "parmesan"),
      fromDish("ragu", "fantasma"),
      fromDish("alfredo", "pollo"),
      fromDish("vongole", "vongola"),
      fromDish("carbonara", "piselli"),
      fromDish("carbonara", "funghi"),
      fromDish("carbonara", "prosciutto"),
      fromDish("alfredo", "broccoli"),
      fromDish("alfredo", "gamberi"),
      fromDish("pesto", "anacardo"),
      fromDish("pesto", "olio"),
      fromDish("marinara", "filante"),
      fromDish("margherita", "cheddar"),
      fromDish("margherita", "bbq"),
      fromDish("diavola", "salame_usa"),
      fromDish("cannoli", "sfoglia"),
      fromDish("cannoli", "fluo"),
      fromDish("panettone", "palma"),
      fromDish("panettone", "lievito"),
      fromDish("panettone", "conservante"),
      fromDish("panettone", "margarina"),
      fromDish("tiramisu", "albume"),
      fromDish("tiramisu", "liquore"),
    ],
    extras: ["spezzato", "forbici", "scotta", "scotta_mini", "pentola", "pentolaunica", "scatoletta", "surgelata", "ammuddato", "inzuppato", "timer", "lama", "cappuccino", "frappe", "smartphone", "glassa", "pastachips", "alfredo", "macchiata", "hawaiana", "pepperoni", "polpetta"],
    sources: [
      { name: "You're doing Italian food all wrong, say Italians (YouGov)", url: "https://business.yougov.com/content/40810-italian-food-crimes", lang: "en", year: "2022" },
    ],
    funFact: "In a 2022 YouGov survey, Italians rated ketchup on pasta at −82, pineapple on pizza at −63 and cream in carbonara at −45. They were far kinder to ragù on spaghetti: +81.",
    sprite: "dish.foodcourt",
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
    ingredient: 'burro', enemy: 'burro', friendIn: ['alfredo', 'panettone'], foeIn: ['cacioepepe', 'vongole', 'pesto', 'carbonara'],
    friendLine: 'Burro! Toss it with Alfredo. Let Pecorino do the work in Cacio e Pepe.',
    friendLines: { panettone: 'Burro! Soft butter enriches both doughs in our panettone.' },
    foeLine: 'Butter? Save it for the Fettuccine Alfredo!',
    foeLines: {
      pesto: 'Butter? Keep it for Alfredo. Loosen pesto with olive oil.',
      vongole: 'Butter? Keep it for Alfredo. Our clams start with garlic and olive oil.',
    },
  },
  {
    ingredient: 'aglio', enemy: 'aglio', friendIn: ['pomodoro', 'marinara', 'pesto', 'vongole'], foeIn: ['amatriciana', 'carbonara', 'ragu', 'alfredo'],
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
    ingredient: 'parmigiano', enemy: 'parmesan', friendIn: ['alfredo', 'pesto'], foeIn: ['carbonara', 'amatriciana', 'cacioepepe', 'vongole'],
    friendLine: 'Parmigiano! In Alfredo and pesto it belongs. On clams, by custom, no cheese.',
    foeLine: 'Parmigiano? In Alfredo and pesto, sì. Here the cheese is Pecorino!',
    foeLines: {
      carbonara: 'Parmigiano? Great in Alfredo and pesto. Here Pecorino takes the lead.',
      cacioepepe: 'Parmigiano? Great in Alfredo and pesto. Here Pecorino takes the lead.',
      vongole: 'Parmigiano? In Alfredo and pesto, sì. On clams, no cheese!',
    },
  },
  {
    ingredient: 'mozzarella', enemy: 'filante', friendIn: ['margherita', 'diavola'], foeIn: ['marinara'],
    friendLine: 'Mozzarella! On a Margherita it belongs. The Marinara has no cheese at all.',
    friendLines: { diavola: 'Mozzarella! On a diavola it belongs. The Marinara has no cheese at all.' },
    foeLine: 'Cheese? On a Margherita, sì. The Marinara has none!',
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
