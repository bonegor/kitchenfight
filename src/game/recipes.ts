/**
 * IL MENÙ — every level is a recipe.
 *
 * The proper recipe of each dish, its real ingredients (collectible pickups that
 * buff the chef) and its intruders (the enemies that do not belong in it).
 *
 * ALL facts, reasons ('why'), one-liners ('line'), sources and quotes come from the
 * recipe research dataset (see docs/RECIPES.md). Rules kept from that research:
 *  - real people appear only as cited sources (`chef` credits, `quote.by`), never in
 *    the in-game texts (`why`, `line`, `note`, `blurb`, `method`);
 *  - `quote` is present only where the exact wording was verified against a search
 *    snippet (the research could not open the live pages; see docs/RECIPES.md);
 *  - contested items carry `contested: true` and a `note` with the other side;
 *  - things Italians accept (cream, corn or würstel on pizza, cheese on tomato pasta,
 *    garlic in pesto…) are never intruders.
 *
 * Editorial calls where the spec left a choice:
 *  - the Pomodoro has no sugar intruder: the research supports "Zucchero" (contested), but no
 *    enemy fits it. Its page says nothing about sugar in the sauce, so its `sources` hold no
 *    article on that either, as a chef credit or as a plain source (they are in docs/RECIPES.md);
 *  - Alfredo's 'parmesan' (imitation 'Parmesan') and the Marinara's 'cheddar' are required by
 *    the spec, but the research has no dish-specific evidence for them: their texts are adapted
 *    from its pizza entries (Coldiretti on imitation 'Parmesan' and 'Anglo-Saxon cheddar') and
 *    cite that pizza source;
 *  - two research lines are softened in the Carbonara (and its copies in the finale): guanciale
 *    'never smoked' was too absolute, and mushrooms 'sparked a Roman revolt' cited an article about
 *    another video (see the Carbonara caveats in docs/RECIPES.md).
 *
 * GENERATED from the research dataset by the foundation tooling, then kept by hand.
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
    line: "Mascarpone and yolks give this cream all the body it needs.",
    popularity: 4, contested: true, note: "Other cooks deliberately use whipped cream for a lighter filling.",
    source: BECCHERIE,
  },
  {
    enemy: "albume", it: "Albumi a neve", en: "Whipped egg whites",
    why: "For this particular tiramisù the yolks are whipped with sugar. The whites stay out, so the filling holds a clean edge when sliced.",
    line: "In this version the yolks do all the work.",
    popularity: 3, contested: true, note: "Folding in beaten whites is a familiar home variation.",
    source: BECCHERIE,
  },
  {
    enemy: "liquore", it: "Liquore", en: "Liqueur",
    why: "The savoiardi at Le Beccherie are dipped in cooled coffee alone. That bitterness balances the sweet mascarpone.",
    line: "Just coffee in the dip at Le Beccherie.",
    popularity: 2, contested: true, note: "A splash of Marsala or rum belongs to other versions of the dessert.",
    source: BECCHERIE,
  },
];

export const RECIPES: RecipeDef[] = [
  {
    id: "pomodoro",
    mission: "Stop the ketchup. Crush fresh tomatoes for the sauce.",
    it: "Spaghetti al Pomodoro",
    en: "Spaghetti with tomato sauce",
    course: "Le Basi",
    origin: "Southern Italy (Naples and Campania), now eaten everywhere in Italy",
    shape: "Spaghetti (any shape works)",
    inDish: "negli Spaghetti al Pomodoro",
    blurb: "Italy's everyday classic: good tomatoes, olive oil, garlic or onion, and basil. So simple that every shortcut shows.",
    method: "Soften garlic or onion (or chili) in olive oil, add the tomatoes and cook them down briefly, then salt. Finish al dente spaghetti in the pan with the sauce and a little pasta water. Add fresh basil off the heat; grated cheese at the table is optional.",
    ingredients: [
      ingr("olio", "Warm the olive oil in a wide pan."),
      ingr("aglio", "Soften the garlic gently in the oil.", "Or onion, spring onion or chili: a free choice"),
      ingr("pomodoro", "Crush the tomatoes and simmer briefly.", "Fresh, peeled San Marzano or passata"),
      ingr("spaghetti", "Finish the spaghetti in the sauce with pasta water.", "Any shape works"),
      ingr("basilico", "Take the pan off the heat and tear in the basil.", "Fresh, added off the heat"),
    ],
    intruders: [
      {
        enemy: "ketchup",
        it: "Ketchup",
        en: "Ketchup",
        why: "Ketchup is a sweetened, vinegared industrial sauce, not a tomato sauce. In a 17-country YouGov survey, Italians rated ketchup on pasta the single worst crime against Italian food (net score -82), worse even than starting pasta in cold water.",
        line: "Italians in a YouGov poll rated ketchup on pasta the worst food crime of all: -82.",
        popularity: 5,
        contested: false,
        source: { name: "You're doing Italian food all wrong, say Italians (YouGov)", url: "https://business.yougov.com/content/40810-italian-food-crimes", lang: "en", year: "2022" },
      },
      {
        enemy: "polpetta",
        it: "Polpette",
        en: "Meatballs (piled on the spaghetti)",
        why: "Spaghetti and meatballs is an Italian-American dish. In Italy meatballs (polpette) are a second course eaten on their own; the tomato sauce they cook in may dress the pasta, but big meatballs are not served on top of the spaghetti.",
        line: "In Italy meatballs are a second course. Spaghetti and meatballs is Italian-American.",
        popularity: 2,
        contested: true,
        note: "Italy does have pasta with tiny meatballs, such as Abruzzo's chitarra con le pallottine. The complaint is about big American-style meatballs piled on a plate of spaghetti.",
        source: { name: "Why You Shouldn't Expect To Find Spaghetti And Meatballs In Italy (Tasting Table)", url: "https://www.tastingtable.com/1190751/why-you-shouldnt-expect-to-find-spaghetti-and-meatballs-in-italy", lang: "en" },
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken",
        why: "In an Italian meal pasta is the first course and chicken the second. A sign at a 2023 Trevi Fountain protest against foreign 'food crimes' said putting chicken on pasta is a crime in Italy.",
        line: "A 2023 Trevi Fountain protest sign said it plainly: chicken on pasta is a crime in Italy.",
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
    it: "Spaghetti alla Carbonara",
    en: "Spaghetti carbonara",
    course: "Primi Romani",
    origin: "Rome, Lazio. The first recipes were printed in the 1950s, and where the dish began is still argued over",
    shape: "Spaghetti or spaghettoni. Rigatoni and mezze maniche are common and accepted in Roman trattorie.",
    inDish: "nella Carbonara",
    blurb: "Rome's most argued-over pasta: guanciale, egg yolk, Pecorino Romano and black pepper. Its silky sauce comes from technique, not cream.",
    method: "Render guanciale until crisp. Whisk yolks with grated Pecorino and plenty of black pepper. Toss hot spaghetti with the guanciale and its fat, then, off the heat, stir in the egg mix with a splash of pasta water until glossy, not scrambled.",
    ingredients: [
      ingr("guanciale", "Render the guanciale until crisp. Save the fat.", "Cured pork cheek, rendered until crisp"),
      ingr("tuorli", "Whisk the yolks in a bowl.", "Yolks only, or yolks plus some whole eggs: both are accepted"),
      ingr("pecorino", "Grate Pecorino into the yolks.", "Pecorino Romano DOP. A little Parmigiano blended in is fine; a full swap is not"),
      ingr("pepe", "Grind black pepper into the mixture.", "Freshly ground, and plenty of it"),
      ingr("spaghetti", "Toss the hot pasta with the fat. Stir in the eggs off the heat.", "Rigatoni and mezze maniche are accepted in Roman trattorie"),
    ],
    intruders: [
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream (and crème fraîche)",
        why: "In carbonara the creaminess comes from egg yolks, Pecorino, guanciale fat and starchy pasta water. Italian chefs say added cream makes the dish greasier and flattens its flavor. It is the most common complaint about carbonara made outside Italy.",
        line: "Carbonara gets its cream from egg yolk, Pecorino and pasta water — never from a carton.",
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
        why: "Roman carbonara is guanciale, egg, Pecorino and pepper, and onion is not part of it. In 2016 a French one-pot video that boiled onion with the pasta caused an outcry in Italy.",
        line: "Roman carbonara is guanciale, egg, Pecorino and pepper. Onion was the star of a 2016 French video scandal.",
        popularity: 4,
        contested: false,
        note: "A few chefs' twists and old cookbooks used onion, but it is not part of the Roman classic.",
        source: { name: "Pasta alla carbonara: 5 errori da non fare (Dissapore)", url: "https://www.dissapore.com/ricette/carbonara-5-errori-da-non-fare/", lang: "it" },
      },
      {
        enemy: "bacon",
        it: "Bacon affumicato",
        en: "Smoked bacon",
        why: "Carbonara uses guanciale, cured pork cheek, not smoked bacon. Bacon in place of guanciale is the swap Italians spot most often in foreign carbonara, and Coldiretti, the Italian farmers' association, names it among the typical 'fake carbonara' errors abroad.",
        line: "Guanciale is cured pork cheek, not smoked bacon. Coldiretti names bacon a classic fake-carbonara swap.",
        popularity: 4,
        contested: false,
        source: { name: "Carbonara Day: Coldiretti, ricette taroccate in 6 ristoranti stranieri su 10 (AGI)", url: "https://www.agi.it/economia/news/2024-04-06/carbonara-day-coldiretti-tarocc-ristoranti-stranieri-25934192/", lang: "it", year: "2024" },
      },
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "Purists say garlic's sharpness has no place in carbonara, and Roman rules lists ban it outright. Its flavor competes with the guanciale and pepper.",
        line: "Purists ban garlic from carbonara, though the first recipe printed in Italy, in 1954, used a clove.",
        popularity: 3,
        contested: true,
        note: "The first carbonara printed in Italy (La Cucina Italiana, 1954) used a clove of garlic, and some classic cookbooks kept it. Purists ban it today.",
        source: { name: "Pasta alla carbonara: 5 errori da non fare (Dissapore)", url: "https://www.dissapore.com/ricette/carbonara-5-errori-da-non-fare/", lang: "it" },
      },
      {
        enemy: "parmesan",
        it: "Parmigiano (al posto del pecorino)",
        en: "Parmesan instead of Pecorino",
        why: "The cheese of Roman carbonara is Pecorino Romano, which is sharp and salty. Using only Parmigiano is a listed purist sin.",
        line: "Carbonara's cheese is Pecorino Romano. A little Parmigiano mixed in is fine; a full swap is not.",
        popularity: 3,
        contested: true,
        note: "Blending some Parmigiano or Grana Padano into the Pecorino is widely accepted, even by Rome's best-known carbonara chefs. Only a full swap draws complaints.",
        source: { name: "Italy marks Carbonara Day (ANSA English)", url: "https://www.ansa.it/amp/english/news/lifestyle/food_wine/2017/04/06/italy-marks-carbonara-day_86fa411f-4b1c-49e8-b788-ed80d2f1d089.html", lang: "en", year: "2017" },
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken",
        why: "Carbonara has no meat other than guanciale. Chicken carbonara is a foreign variation: Italian coverage of American pasta lists chicken among the typical US additions, and a 2023 Trevi Fountain protest sign called chicken on pasta a crime in Italy.",
        line: "The only meat in carbonara is guanciale. Chicken carbonara is a foreign invention.",
        popularity: 3,
        contested: false,
        source: { name: "La pasta che mangiano gli americani (Il Post)", url: "https://www.ilpost.it/2021/02/28/pasta-stati-uniti/", lang: "it", year: "2021" },
      },
      {
        enemy: "piselli",
        it: "Piselli",
        en: "Peas",
        why: "Peas are not part of carbonara. Coldiretti lists frozen peas among the distortions found in restaurants abroad.",
        line: "Coldiretti lists frozen peas among the fake carbonaras served abroad. Peas belong in other pastas.",
        popularity: 2,
        contested: false,
        note: "Peas are fine in other Italian pastas, such as pasta panna, prosciutto e piselli: the complaint is only about carbonara.",
        source: { name: "La Carbonara? Con panna, piselli, burro e basilico (Il Nordest)", url: "https://www.ilnordest.it/economia/la-carbonara-con-panna-piselli-burro-e-basilico-tz2dlxce", lang: "it", year: "2024" },
      },
      {
        enemy: "funghi",
        it: "Funghi",
        en: "Mushrooms",
        why: "Mushrooms are a frequent foreign addition with no place in the Roman dish. A celebrity chef's ten-minute carbonara recipe adds mushrooms, peas and crème fraîche.",
        line: "Mushrooms are a frequent foreign add-on with no place in the Roman dish.",
        popularity: 2,
        contested: false,
        source: { name: "Gordon's Carbonara in Under 10 Minutes (official recipe)", url: "https://gordonramsay.com/gr/recipes/gordons-carbonara-in-under-10-minutes/amp", lang: "en" },
      },
      {
        enemy: "prosciutto",
        it: "Prosciutto cotto",
        en: "Cooked ham",
        why: "Cooked ham in place of guanciale is a British-style shortcut. Italian food media list ham carbonara among the common recipe 'horrors', and an Italian TV chef rejected it on live British TV.",
        line: "Cooked ham is not guanciale. Italian food media list ham carbonara among recipe 'horrors'.",
        popularity: 2,
        contested: false,
        source: { name: "Food52: We can't stop laughing at this old British TV clip (Gino D'Acampo, This Morning)", url: "https://vercel.food52.com/story/20529-we-can-t-stop-laughing-at-this-old-british-tv-clip", lang: "en", year: "2010", publisher: "Food52" },
        chef: "Gino D'Acampo",
      },
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "The fat in carbonara comes from the rendered guanciale. Coldiretti names butter among the additions found in fake carbonaras abroad.",
        line: "Carbonara's fat is rendered guanciale. Coldiretti lists butter among the add-ons of fake carbonara.",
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
        why: "The original is only egg fettuccine, butter and Parmigiano, and its creaminess comes from emulsifying them with pasta water. Heavy cream is the American addition that defines 'Alfredo sauce' abroad and is foreign to the Roman recipe.",
        line: "Real Alfredo is fettuccine, butter and Parmigiano. The cream sauce is a later American addition.",
        popularity: 5,
        contested: false,
        source: { name: "The biggest misconception about Alfredo sauce, according to The Pasta Queen (The Daily Meal)", url: "https://www.thedailymeal.com/1761698/biggest-misconception-alfredo-pasta-queen", lang: "en" },
        chef: "The Pasta Queen (Nadia Caterina Munno)",
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken",
        why: "In Italy chicken is normally a main course, rarely a pasta topping, and 'chicken Alfredo' is unknown there. It is the US chain-restaurant version Italian creators mock most.",
        line: "In Italy chicken is a main course, not a pasta topping. 'Chicken Alfredo' is unknown in Rome.",
        popularity: 5,
        contested: false,
        source: { name: "The Pasta Queen on Alfredo misconceptions (Nordot)", url: "https://nordot.app/1169279368201650965", lang: "en" },
        chef: "The Pasta Queen (Nadia Caterina Munno)",
      },
      {
        enemy: "alfredo",
        it: "Panna e pollo",
        en: "Creamy chicken 'Alfredo'",
        why: "The 'Alfredo' served abroad piles heavy cream and chicken onto the pasta. The Roman original is only egg fettuccine, butter and Parmigiano emulsified with pasta water; in Italy it is simply 'fettuccine al burro'.",
        line: "Cream AND chicken: the US chain-restaurant 'Alfredo' is the version Italian creators mock most.",
        popularity: 5,
        contested: false,
        source: { name: "The biggest misconception about Alfredo sauce, according to The Pasta Queen (The Daily Meal)", url: "https://www.thedailymeal.com/1761698/biggest-misconception-alfredo-pasta-queen", lang: "en" },
        chef: "The Pasta Queen (Nadia Caterina Munno)",
      },
      {
        enemy: "broccoli",
        it: "Broccoli",
        en: "Broccoli",
        why: "Broccoli is a common American add-on to 'Alfredo' and is unknown in the Roman dish.",
        line: "Italians love pasta with broccoli, just not in Alfredo, which is only butter and Parmigiano.",
        popularity: 2,
        contested: false,
        note: "Broccoli with pasta is normal in Italy in other dishes (for example pasta e broccoli); the complaint is only about Alfredo.",
        source: { name: "La pasta che mangiano gli americani (Il Post)", url: "https://www.ilpost.it/2021/02/28/pasta-stati-uniti/", lang: "it", year: "2021" },
      },
      {
        enemy: "gamberi",
        it: "Gamberi",
        en: "Shrimp",
        why: "Seafood is a US add-on. The original has no protein and is a plain butter-and-cheese pasta.",
        line: "Fettuccine Alfredo has no protein at all. Shrimp is a US restaurant add-on.",
        popularity: 2,
        contested: false,
        source: { name: "La pasta che mangiano gli americani (Il Post)", url: "https://www.ilpost.it/2021/02/28/pasta-stati-uniti/", lang: "it", year: "2021" },
      },
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "The Roman original is just butter and Parmigiano on egg pasta. Garlic belongs to the American cream-sauce version.",
        line: "The Roman original is butter and Parmigiano on egg pasta. Garlic came with the US cream version.",
        popularity: 2,
        contested: false,
        source: { name: "Fettuccine Alfredo, la ricetta originale della pasta cremosa che piace agli americani (Dissapore)", url: "https://www.dissapore.com/ricette/fettuccine-alfredo/", lang: "it" },
      },
      {
        enemy: "parmesan",
        it: "Parmesan finto",
        en: "Imitation 'Parmesan' in a shaker",
        why: "Fettuccine Alfredo is real Parmigiano Reggiano, butter and pasta water: here Parmigiano is the hero. Coldiretti calls US-made 'Parmesan' a fake of real Parmigiano and Grana.",
        line: "Alfredo's soul is real Parmigiano Reggiano. A shaker of imitation 'Parmesan' is not.",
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
        why: "The official STG specification explicitly excludes garlic. When a celebrity chef said on Italian TV in 2015 that he adds a garlic clove, Amatrice's town council answered with a formal statement and the chef apologised.",
        line: "The EU's Amatriciana STG rules out garlic. Amatrice protested when a TV chef added a clove in 2015.",
        popularity: 5,
        contested: false,
        source: { name: "MIPAAF 2020 STG disciplinare", url: "https://unionalimentari.com/wp-content/uploads/2024/09/MIPAAF-provv-13.3.2020-Amatriciana-Tradizionale-STGCOMPL.pdf", lang: "it", year: "2020" },
      },
      {
        enemy: "cipolla",
        it: "Cipolla",
        en: "Onion",
        why: "The STG specification and the Amatrice recipe exclude onion. Its sweetness softens the sharp balance of guanciale, tomato and pecorino. In 2020 an amatriciana with onion on a national TV cooking show set off a public row.",
        line: "The 2020 EU STG excludes onion, though many old Roman recipes used it. The row still simmers.",
        popularity: 5,
        contested: true,
        note: "The liveliest debate in this dish: onion was a constant in Roman recipes until the mid-1960s and many trattorie still use it. Amatrice's own recipe (2015) and the EU STG (2020) exclude it.",
        source: { name: "Amatriciana con cipolla o senza? La diatriba (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/storie/amatriciana-con-cipolla-o-senza-diatriba/", lang: "it" },
      },
      {
        enemy: "bacon",
        it: "Pancetta o bacon",
        en: "Pancetta (or bacon)",
        why: "Amatriciana is made with guanciale, cured pork cheek, and the STG specification names pancetta among the excluded ingredients. Bacon, which is smoked, is even further from the recipe.",
        line: "Guanciale or nothing: the Amatriciana STG names pancetta among its excluded ingredients.",
        popularity: 4,
        contested: true,
        note: "Pancetta replaced guanciale in some recipes up to the mid-1960s and is a common home fallback, but the STG excludes it today. Smoked bacon is even further away.",
        source: { name: "MIPAAF 2020 STG disciplinare", url: "https://unionalimentari.com/wp-content/uploads/2024/09/MIPAAF-provv-13.3.2020-Amatriciana-Tradizionale-STGCOMPL.pdf", lang: "it", year: "2020" },
      },
      {
        enemy: "parmesan",
        it: "Parmigiano",
        en: "Parmesan",
        why: "Amatriciana is finished with pecorino: Amatrice pecorino or Pecorino Romano, the cheeses the specification allows. Parmigiano is milder and comes from another region.",
        line: "Amatriciana is finished with pecorino, Amatrice's own or Romano. Parmigiano is milder and from up north.",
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
        why: "Cacio e pepe is only Pecorino, pepper and pasta water, and the creaminess comes from the cheese emulsion. In 2025 Rome's restaurateurs protested a British food website's recipe with butter and Parmesan until it was rewritten.",
        line: "Cacio e pepe is Pecorino, pepper and pasta water. A 2025 butter recipe drew a protest to an embassy.",
        popularity: 5,
        contested: false,
        source: { name: "Caso cacio e pepe BBC (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/attualita/caso-cacio-pepe-bbc/", lang: "it", year: "2025" },
      },
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "Cream is a shortcut that hides a failed emulsion. In 2025 even the corrected British recipe was criticised for suggesting double cream to rescue a split sauce.",
        line: "Cacio e pepe's cream is Pecorino whipped with starchy water. Dairy cream only hides a broken sauce.",
        popularity: 4,
        contested: false,
        source: { name: "La ricetta vera della cacio e pepe (Gambero Rosso)", url: "https://www.gamberorosso.it/attualita/ricetta-vera-cacio-pepe/", lang: "it" },
      },
      {
        enemy: "parmesan",
        it: "Parmigiano",
        en: "Parmesan",
        why: "'Cacio' here means Pecorino Romano. Parmigiano in place of Pecorino was half of the 2025 British recipe scandal.",
        line: "'Cacio' here means Pecorino Romano. Swapping in Parmigiano was half of the 2025 recipe row.",
        popularity: 4,
        contested: true,
        note: "Some well-known Italian chefs blend Parmigiano with the Pecorino. Replacing the Pecorino entirely is what draws outrage.",
        source: { name: "Caso cacio e pepe BBC (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/attualita/caso-cacio-pepe-bbc/", lang: "it", year: "2025" },
      },
      {
        enemy: "olio",
        it: "Olio d'oliva",
        en: "Olive oil",
        why: "The fat in cacio e pepe comes from the cheese, so oil is unnecessary and can split the sauce. Dissapore ran a headline calling oil in cacio e pepe an 'atrocity'.",
        line: "The fat comes from the cheese. Even Rome is split, but purists call oil in cacio e pepe a misstep.",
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
        why: "Pineapple appears in neither the EU STG nor the AVPN rules for a Margherita. Many Italians say its sweetness clashes with the acidic tomato. When a famous Naples pizzaiolo put a 'Margherita with pineapple' on his menu at the end of 2023, it caused a national row.",
        line: "Neither the EU STG nor the AVPN rules allow pineapple on a Margherita. Most Italians agree.",
        popularity: 5,
        contested: true,
        note: "A few star pizzaioli now serve pineapple creations, and a famous Naples pizzaiolo's 2023 pineapple Margherita split the city. For most Italians it is still THE pizza crime.",
        source: { name: "ANSA: Famed Naples pizza maker adds pineapple, spurring row", url: "https://ansa.it/amp/english/news/lifestyle/food_wine/2023/12/30/famed-naples-pizza-maker-adds-pineapple-spurring-row_1717aa08-bf5e-4cc7-8a36-faf3e42e72fd.html", lang: "en", year: "2023" },
      },
      {
        enemy: "hawaiana",
        it: "Prosciutto e ananas",
        en: "Ham & pineapple 'Hawaiian'",
        why: "Pineapple is the most famous 'crime' against pizza in Italian eyes: a sweet fruit on a savoury pizza. The 'Hawaiian' pizza was invented in Canada in 1962, not in Hawaii and not in Italy.",
        line: "The 'Hawaiian' was invented in Canada in 1962. Italians rated pineapple on pizza -63 in a YouGov poll.",
        popularity: 5,
        contested: true,
        note: "Cooked ham is a classic Italian pizza topping: the complaint is the pineapple.",
        source: { name: "YouGov: You're doing Italian food all wrong, say Italians (pineapple on pizza: -63 net among Italians)", url: "https://yougov.co.uk/international/articles/40810-italian-food-crimes", lang: "en", year: "2022" },
      },
      {
        enemy: "macchiata",
        it: "Ketchup",
        en: "Ketchup on pizza",
        why: "The Margherita's tomato is plain peeled tomato crushed raw. Ketchup is a cooked, sweetened, vinegary sauce. Coldiretti, the Italian farmers' association, lists using ketchup instead of tomato sauce among foreign pizza 'horrors'.",
        line: "A Margherita's tomato is raw crushed tomato. Coldiretti lists ketchup among foreign pizza horrors.",
        popularity: 3,
        contested: false,
        source: { name: "MeteoWeb: From pineapple to crickets, here is the 'Pizzeria degli Orrori' (Coldiretti/Ipsos)", url: "https://www.meteoweb.eu/2023/12/dallananas-ai-grilli-ecco-la-pizzeria-degli-orrori/1001335834/", lang: "it", year: "2023" },
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken on pizza",
        why: "Chicken is popular on pizza in many countries but almost never seen in Italian pizzerias. Coldiretti lists chicken pizzas abroad among its pizza 'horrors', and a fried-chicken-base 'pizza' sold by a fast-food chain was reported in Italy as a pizza that makes Italians angry.",
        line: "Chicken is everywhere on pizza abroad and almost nowhere in Italian pizzerias.",
        popularity: 3,
        contested: false,
        source: { name: "Il Post: Le pizze degli altri", url: "https://www.ilpost.it/2022/02/18/pizze-straniere-ingredienti/", lang: "it", year: "2022" },
      },
      {
        enemy: "bbq",
        it: "Salsa barbecue",
        en: "BBQ sauce",
        why: "Barbecue sauce, usually with chicken, is a foreign topping that Italian pizzerias simply do not use. In early 2022 Il Post noted that the only pizzeria chain in Italy offering barbecue chicken pizza was an American one, which left Italy that August.",
        line: "In 2022 the only pizza chain offering BBQ chicken in Italy was American. It left that summer.",
        popularity: 2,
        contested: false,
        source: { name: "Il Post: Le pizze degli altri", url: "https://www.ilpost.it/2022/02/18/pizze-straniere-ingredienti/", lang: "it", year: "2022" },
      },
      {
        enemy: "cheddar",
        it: "Cheddar",
        en: "Cheddar",
        why: "A Margherita's cheese is mozzarella or fior di latte, optionally with a little grated hard cheese. Coldiretti singles out 'Anglo-Saxon cheddar' among the wrong cheeses used on pizza abroad.",
        line: "Mozzarella or fior di latte only. Coldiretti singles out 'Anglo-Saxon cheddar' on pizza abroad.",
        popularity: 1,
        contested: false,
        source: { name: "MeteoWeb: Coldiretti 'Pizzeria degli Orrori'", url: "https://www.meteoweb.eu/2023/12/dallananas-ai-grilli-ecco-la-pizzeria-degli-orrori/1001335834/", lang: "it", year: "2023" },
      },
      {
        enemy: "pepperoni",
        it: "\"Pepperoni\"",
        en: "'Pepperoni' (the American salami, and the word)",
        why: "There is no 'pepperoni' in Italy: the word sounds like 'peperoni', which means bell peppers. Italians order a diavola with salame piccante (spicy salami), and they find it funny that abroad the diavola is sold as 'pepperoni pizza'.",
        line: "Ask for 'pepperoni' in Italy and you may get bell peppers. A diavola uses salame piccante.",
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
        it: "Mozzarella",
        en: "Mozzarella (any cheese)",
        why: "The marinara is defined with no cheese at all: tomato, garlic, oregano and olive oil. Its ingredients are the kind that keep well, which is why the pizza is linked to Naples' sailors. Adding mozzarella makes it a different pizza.",
        line: "The marinara has no cheese at all: tomato, garlic, oregano and olive oil.",
        popularity: 2,
        contested: false,
        source: { name: "AVPN International Regulations 2024", url: "https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ENG.pdf", lang: "en", year: "2024" },
      },
      {
        enemy: "gamberi",
        it: "Gamberi",
        en: "Prawns (seafood)",
        why: "Despite the name, there is no fish or seafood on a pizza marinara. 'Marinara' refers to sailors ('marinai'), who could carry its long-lasting ingredients on board, not to food from the sea.",
        line: "'Marinara' means the sailors' pizza, not seafood. There is no fish on it.",
        popularity: 2,
        contested: false,
        source: { name: "Wikipedia: Pizza marinara", url: "https://en.wikipedia.org/wiki/Pizza_marinara", lang: "en" },
      },
      {
        enemy: "vongola",
        it: "Vongole",
        en: "Clams (seafood)",
        why: "Despite the name, there is no fish or seafood on a pizza marinara. 'Marinara' refers to sailors ('marinai'), who could carry its long-lasting ingredients on board, not to food from the sea.",
        line: "'Marinara' refers to the sailors who could carry its long-lasting ingredients on board, not to food from the sea.",
        popularity: 2,
        contested: false,
        source: { name: "Napolike: History of Neapolitan pizza", url: "https://www.napolike.it/storia-della-pizza-napoletana-unesco", lang: "it" },
      },
      {
        enemy: "parmesan",
        it: "Formaggio grattugiato",
        en: "Grated cheese",
        why: "The AVPN rules give grated cheese to the Margherita, not to the Marinara, which has no cheese.",
        line: "The AVPN rules give grated cheese to the Margherita, not to the cheese-free Marinara.",
        popularity: 1,
        contested: false,
        source: { name: "AVPN International Regulations 2024", url: "https://www.pizzanapoletana.org/public/pdf/Disciplinare-2024-ENG.pdf", lang: "en", year: "2024" },
      },
      {
        enemy: "cheddar",
        it: "Cheddar",
        en: "Cheddar",
        why: "The Marinara is tomato, garlic, oregano and olive oil, with no cheese of any kind. Italian pizza cheese is mozzarella or fior di latte, and Coldiretti singles out 'Anglo-Saxon cheddar' among the wrong cheeses used on pizza abroad.",
        line: "The Marinara has no cheese at all, least of all the 'Anglo-Saxon cheddar' Coldiretti calls out abroad.",
        popularity: 2,
        contested: false,
        source: { name: "MeteoWeb: Coldiretti 'Pizzeria degli Orrori'", url: "https://www.meteoweb.eu/2023/12/dallananas-ai-grilli-ecco-la-pizzeria-degli-orrori/1001335834/", lang: "it", year: "2023" },
      },
    ],
    extras: ["ananas_pezzo"],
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
        why: "There is no 'pepperoni' in Italy. The American topping is an industrial pork-and-beef sausage seasoned with paprika, born among Italian immigrants in the US. Italians put salame piccante on a diavola instead.",
        line: "'Pepperoni' was born in America. In Italy the diavola wears salame piccante.",
        popularity: 4,
        contested: true,
        note: "American pepperoni is a close cousin of southern Italian spicy salami, and Italian explainers treat it with curiosity, not fury. Italians mostly joke about the name and the industrial product; spicy salami on pizza is the norm.",
        source: { name: "Pizza pepperoni: cos'è, da dove nasce e perché non c'entra nulla con i peperoni (Cookist)", url: "https://www.cookist.it/pizza-pepperoni-cos-e/", lang: "it" },
      },
      {
        enemy: "pepperoni",
        it: "Peperoni",
        en: "Bell peppers (the 'pepperoni' mix-up)",
        why: "'Peperoni' is Italian for bell peppers. Tourists who order a 'pepperoni pizza' in Italy can be served sweet peppers. A diavola gets its heat from spicy salami and chilli, never from peppers.",
        line: "Order 'pepperoni' in Italy and you may get bell peppers. The diavola's fire is salami and chilli.",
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
        why: "Pineapple is the most famous 'crime' against pizza in Italian eyes: a sweet fruit on a savoury pizza. The 'Hawaiian' pizza was invented in Canada in 1962. Italian TV chefs, pizzaioli and social media have mocked it for years.",
        line: "Pineapple on pizza is Italy's most famous food crime. A diavola wants fire, not fruit.",
        popularity: 4,
        contested: true,
        note: "Since about 2017 some top Italian pizzaioli have broken the taboo with pineapple creations, and food sites have published pro-pineapple pieces. Most Italians still reject it.",
        source: { name: "YouGov: You're doing Italian food all wrong, say Italians (pineapple on pizza: -63 net among Italians)", url: "https://yougov.co.uk/international/articles/40810-italian-food-crimes", lang: "en", year: "2022" },
      },
      {
        enemy: "bbq",
        it: "Salsa barbecue",
        en: "BBQ sauce",
        why: "Barbecue sauce, usually with chicken, is a foreign topping that Italian pizzerias simply do not use. In early 2022 Il Post noted that the only pizzeria chain in Italy offering barbecue chicken pizza was an American one, which left Italy that August.",
        line: "BBQ sauce is an American pizza base. Italian pizzerias simply don't use it.",
        popularity: 2,
        contested: false,
        source: { name: "Il Post: Le pizze degli altri", url: "https://www.ilpost.it/2022/02/18/pizze-straniere-ingredienti/", lang: "it", year: "2022" },
      },
      {
        enemy: "cheddar",
        it: "Cheddar",
        en: "Cheddar",
        why: "Italian pizza uses mozzarella or fior di latte. Coldiretti singles out 'Anglo-Saxon cheddar', together with fake Italian cheeses, as wrong cheeses used on pizza abroad.",
        line: "A diavola melts fior di latte. Coldiretti puts 'Anglo-Saxon cheddar' among foreign pizza horrors.",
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
        why: "In Bologna, ragù goes on fresh egg tagliatelle, whose wide, porous surface holds the meat sauce. In 2019 Bologna's mayor asked people to send him photos of 'spaghetti bolognese' from around the world, calling it a dish that does not exist.",
        line: "In Bologna, ragù goes on fresh egg tagliatelle. Spaghetti bolognese is the dish Bologna never serves.",
        popularity: 5,
        contested: true,
        note: "Bolognese custom does put ragù on dry pasta such as maccheroni, and most Italians in a 2022 YouGov survey rated ragù on spaghetti acceptable (net +81). The loudest objection comes from Bologna itself.",
        source: { name: "CBC: Mayor of Bologna, Italy, on crusade to expose fake spaghetti Bolognese", url: "https://www.cbc.ca/lite/story/1.5041024", lang: "en", year: "2019" },
      },
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "The Accademia Italiana della Cucina's registered recipe names garlic among the ingredients that are not allowed. The aromatic base of Bolognese ragù is only onion, carrot and celery.",
        line: "Bologna's registered ragù lists garlic as not allowed: the base is onion, carrot and celery only.",
        popularity: 4,
        contested: false,
        note: "Garlic is common in home meat sauces elsewhere in Italy. The exclusion is specific to the Bolognese recipe.",
        source: { name: "LaPresse: Cambia la ricetta del ragù bolognese: eccola", url: "https://www.lapresse.it/cronaca/2023/04/20/cambia-la-ricetta-del-ragu-bolognese-eccola/", lang: "it", year: "2023" },
      },
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "Bologna's own heritage text says cream is ruled out for tagliatelle al ragù, and the optional softener in the registered recipe is whole milk. When a major US newspaper shared a creamy 'white Bolognese' in 2016, Italian readers protested.",
        line: "Bologna's rule: no cream on tagliatelle al ragù. Whole milk is the optional softener.",
        popularity: 3,
        contested: true,
        note: "Bolognese custom allows stirring cream into finished ragù when it dresses dry pasta, never tagliatelle: the rule is 'no cream with tagliatelle', not 'no cream ever'.",
        source: { name: "Bologna city heritage sheet: Tagliatella al ragù (PDF)", url: "https://assets.culturabologna.it/ddbb8840-5178-4a44-b17b-de32ecf6f74e-2022-tagliatella-al-ragu.pdf", lang: "it", year: "2022" },
      },
      {
        enemy: "bacon",
        it: "Pancetta affumicata",
        en: "Smoked pancetta (or bacon)",
        why: "The registered recipe uses fresh, unsmoked pork belly. Cured flat or rolled pancetta is allowed, but smoked pancetta is explicitly not, and foreign recipes often use bacon.",
        line: "The registered ragù uses fresh pancetta. Smoked pancetta, let alone bacon, is explicitly not allowed.",
        popularity: 2,
        contested: false,
        source: { name: "LaPresse: Cambia la ricetta del ragù bolognese: eccola", url: "https://www.lapresse.it/cronaca/2023/04/20/cambia-la-ricetta-del-ragu-bolognese-eccola/", lang: "it", year: "2023" },
      },
    ],
    extras: ["surgelata", "polpetta"],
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
    it: "Trofie al Pesto Genovese",
    en: "Trofie with Genoese basil pesto",
    course: "Dal Nord",
    origin: "Genoa, Liguria",
    shape: "Trofie, trenette (often 'avvantaggiate' with potatoes and green beans), and also mandilli de sea (thin silk-handkerchief sheets), testaroli and gnocchi",
    inDish: "nel Pesto",
    blurb: "Genoa's raw green sauce: Genoese basil, olive oil, pine nuts, garlic, salt, Parmigiano and Sardinian pecorino, pounded in a marble mortar.",
    method: "Crush garlic with coarse salt in a marble mortar, then grind in basil leaves with a rotating pestle. Work in pine nuts and grated cheeses, then loosen with olive oil. Never cook it: toss off the heat with trofie or trenette, often boiled with potato and green beans.",
    ingredients: [
      ingr("aglio", "Pound garlic and coarse salt in a marble mortar.", "Essential, ideally from Vessalico"),
      ingr("basilico", "Turn the pestle gently to crush the basil leaves.", "Basilico Genovese DOP"),
      ingr("pinoli", "Grind in the pine nuts.", "Pine nuts: the canonical nut"),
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
        why: "Genoese pesto is a raw sauce of basil, olive oil, cheese, pine nuts, garlic and salt. Cream is not among those seven ingredients, and it dulls the basil. Cream against tradition is a long-running pesto argument in Italian food writing.",
        line: "Genoese pesto is seven raw ingredients, and cream is not one of them. It drowns the basil.",
        popularity: 4,
        contested: false,
        note: "Cream-enriched pesto was a common restaurant and home shortcut, so some Italians do eat it, but no Genoese authority accepts it.",
        source: { name: "Gambero Rosso: classifica dei 10 pesti genovesi (the seven-ingredient rule)", url: "https://www.gamberorosso.it/notizie/rubriche/classifiche/10-pesti-genovesi-classifica-gambero-rosso/", lang: "it" },
      },
      {
        enemy: "anacardo",
        it: "Anacardi",
        en: "Cashews",
        why: "Cheap industrial jars often replace pine nuts with cashews. Italian food media treat this as the mark of an imitation 'alla genovese' pesto.",
        line: "Pine nuts, not cashews. Italian food media call cashews the mark of an imitation pesto jar.",
        popularity: 3,
        contested: false,
        source: { name: "Dissapore: Il pesto migliore: oli vegetali, addensanti e anacardi che vi risparmiate", url: "https://www.dissapore.com/spesa/il-migliore-pesto-genovese-in-barattolo/", lang: "it" },
      },
      {
        enemy: "olio",
        it: "Olio di semi (girasole)",
        en: "Seed oil (sunflower oil)",
        why: "The recipe calls for extra-virgin olive oil, ideally Ligurian. Many commercial pestos swap in sunflower or other seed oils, which Italian food media call out.",
        line: "Pesto genovese wants extra-virgin olive oil, ideally Ligurian, not cheap seed oil.",
        popularity: 3,
        contested: false,
        source: { name: "Dissapore: Il pesto migliore: oli vegetali, addensanti e anacardi che vi risparmiate", url: "https://www.dissapore.com/spesa/il-migliore-pesto-genovese-in-barattolo/", lang: "it" },
      },
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "Butter is not among the seven ingredients of today's Genoese pesto. A waitress at a Genoa pesto restaurant called butter in pesto 'a crime', like cream in carbonara, and when a Milan-area star chef defended butter in 2015, Genoa dismissed it as 'stuff for the Milanese'.",
        line: "Today's Genoese pesto uses olive oil only. Genoa called butter pesto 'stuff for the Milanese'.",
        popularity: 3,
        contested: true,
        note: "The first printed Genoese pesto (1863), as usually quoted, used a little butter. Today's Genoese tradition and the seven-ingredient rule exclude it.",
        source: { name: "Internazionale: Caccia al pesto perfetto", url: "https://www.internazionale.it/essenziale/notizie/tom-landolfi/2023/01/04/caccia-pesto-perfetto", lang: "it", year: "2023" },
      },
      {
        enemy: "parmesan",
        it: "Formaggio generico",
        en: "Generic or non-Italian cheese",
        why: "The cheeses of pesto genovese are Parmigiano Reggiano (or Grana Padano) and Sardinian pecorino. Genoese purists insist both be authentic and reject Gouda-based versions, and Coldiretti's lists of dishes distorted abroad complain about generic cheese in pesto.",
        line: "Pesto's cheeses are Parmigiano and Sardinian pecorino. Coldiretti decries generic cheese swaps.",
        popularity: 1,
        contested: true,
        note: "The first printed Genoese recipe, as usually quoted, mixed a Dutch cheese with Parmigiano. Modern Genoese pesto uses only Italian cheeses.",
        source: { name: "Scatti di Gusto: Diversamente pesto. La tabella dei 18 ingredienti alternativi che Roberto Panizza non consiglierebbe", url: "https://www.scattidigusto.it/ricetta-pesto-ingredienti-alternativi", lang: "it", year: "2016" },
        chef: "Roberto Panizza",
      },
    ],
    extras: ["smartphone"],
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
    it: "Spaghetti alle Vongole",
    en: "Spaghetti with clams",
    course: "Dal Sud e dal Mare",
    origin: "Naples, Campania",
    shape: "Spaghetti (also vermicelli or linguine)",
    inDish: "nelle Vongole",
    blurb: "Naples on a plate: clams, olive oil, garlic, parsley and the sea's own juices clinging to spaghetti. No cheese, no cream, no butter.",
    method: "Warm garlic (and chili) in olive oil, add the clams with a splash of white wine and cover until they open. Keep and filter the liquid. Finish very al dente spaghetti in the pan with that juice until creamy from starch alone; add parsley off the heat.",
    ingredients: [
      ingr("olio", "Warm extra-virgin olive oil in a wide pan.", "Extra-virgin olive oil: the only fat"),
      ingr("aglio", "Let garlic perfume the oil over low heat.", "Warmed gently in the oil"),
      ingr("peperoncino", "Add a little chili.", "A little chili"),
      ingr("vongole", "Add the prepared clams to the fragrant oil.", "Vongole veraci"),
      ingr("vino", "Steam with wine until the clams open. Strain the juices.", "A splash of white wine"),
      ingr("spaghetti", "Finish the spaghetti in the clam juices.", "Or vermicelli or linguine"),
      ingr("prezzemolo", "Take the pan off the heat and add chopped parsley.", "Added off the heat"),
    ],
    intruders: [
      {
        enemy: "vongola",
        it: "Formaggio",
        en: "Cheese on clams",
        why: "Italians widely follow an unwritten rule: no grated aged cheese such as Parmigiano or Pecorino on fish and shellfish pasta, because it covers the delicate taste of the clams. In a 2022 YouGov survey, Italians gave cheese on seafood pasta a net score of -39. Asking for cheese on spaghetti alle vongole is the classic tourist mistake in Italian restaurants.",
        line: "No cheese on clams: in a YouGov poll Italians rated cheese on seafood pasta -39.",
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
        why: "Italians widely follow an unwritten rule: no grated aged cheese such as Parmigiano or Pecorino on fish and shellfish pasta, because it covers the delicate taste of the clams. In a 2022 YouGov survey, Italians gave cheese on seafood pasta a net score of -39. Asking for cheese on spaghetti alle vongole is the classic tourist mistake in Italian restaurants.",
        line: "Grated Parmigiano on clams? Asking for it is the classic tourist mistake in Italian restaurants.",
        popularity: 5,
        contested: true,
        note: "A strong custom rather than a law, but for Neapolitan vongole it is close to universal.",
        source: { name: "Gambero Rosso: New York Times, cacio e pepe con tonno", url: "https://www.gamberorosso.it/notizie/attualita/new-york-times-cacio-pepe-tonno/", lang: "it" },
      },
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "The Neapolitan recipe uses only extra-virgin olive oil. In December 2023 a famous TV chef posted spaghetti alle vongole finished with a knob of butter, and Italian social media erupted.",
        line: "Neapolitan vongole use only olive oil. A TV chef's butter version in 2023 set Italy arguing.",
        popularity: 4,
        contested: true,
        note: "Food critics pointed to a 19th-century recipe with butter, so the debate is genuine, but butter is not part of the Neapolitan classic.",
        source: { name: "Bruno Barbieri mette il burro negli spaghetti con le vongole e scatena il panico (Dissapore)", url: "https://www.dissapore.com/notizie/bruno-barbieri-mette-il-burro-negli-spaghetti-con-le-vongole-e-scatena-il-panico/", lang: "it" },
      },
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream",
        why: "The creamy sauce in spaghetti alle vongole comes only from clam juice, olive oil and pasta starch tossed together in the pan. Dairy cream is an Italian-American or foreign addition that smothers the taste of the sea.",
        line: "The creaminess comes from clam juice, olive oil and pasta starch. Cream smothers the sea.",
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
        why: "A cannolo is filled with sweetened sheep's ricotta. 'Sicilian' cannoli filled with whipped cream, sold to tourists in Venice, became a news story in Sicily, and Italian recipe guides rule out whipped cream and other creams.",
        line: "A cannolo holds sweet ricotta. Whipped cream is the Venice tourist fake.",
        popularity: 4,
        contested: false,
        note: "Some Sicilian pastry shops make cannoli alla crema with pastry cream, and they are never an intruder here. Whipped cream in place of the ricotta is defended by no one.",
        source: { name: "C'è anche il cannolo 'tarocco': turisti gabbati a Venezia (LiveSicilia)", url: "https://livesicilia.it/?p=202358", lang: "it" },
      },
      {
        enemy: "sfoglia",
        it: "Pasta sfoglia",
        en: "Puff pastry instead of the fried shell",
        why: "The cannolo's shell is a thin dough fried until it blisters and crunches. The fake 'Sicilian' cannoli reported in Venice were puff-pastry horns, not even the right shape.",
        line: "The scorza is fried and crunchy. A puff-pastry horn is not a cannolo.",
        popularity: 2,
        contested: false,
        note: "Puff-pastry cream horns (cannoncini) are a pastry of their own in Italy. The crime is selling them as Sicilian cannoli.",
        source: { name: "Working Against Fakes: The Case of the Cannolo Siciliano (Italy Magazine)", url: "https://www.italymagazine.com/featured-story/working-against-fakes-case-cannolo-siciliano", lang: "en", year: "2013" },
      },
      {
        enemy: "fluo",
        it: "Ripieni colorati",
        en: "Neon-coloured fillings (artificial colours)",
        why: "Gambero Rosso describes a flood of 'Sicilian' cannoli in Venice with colourful, flashy fillings that have little to do with the authentic ricotta. A cannolo's colour comes from ricotta, chocolate, candied fruit and pistachio.",
        line: "Real cannoli are ricotta-white with green pistachio. Neon fillings are a tourist trick.",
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
      ingr("tuorli", "Work in the yolks in stages.", "Eggs or egg yolks"),
      ingr("burro", "Knead in soft butter and give the dough time to rise.", "By law the only fat in the dough"),
      ingr("uvetta", "Fold in plump raisins.", "Raisins, and plenty of them: with the peel, the decree sets a minimum"),
      ingr("canditi", "Add candied peel. Proof, bake and cool upside down.", "Candied orange and citron peel; chocolate and filled variants are allowed too"),
    ],
    intruders: [
      {
        enemy: "margarina",
        it: "Margarina",
        en: "Margarine instead of butter",
        why: "By Italian law the only fat in a panettone dough is butter. Il Fatto Alimentare says no one may sell as 'panettone' a cake made with margarine, and called out discount-store 'fake panettoni'.",
        line: "The law says butter. Margarine makes it a 'fake panettone'.",
        popularity: 3,
        contested: false,
        note: "Not a matter of taste but a legal definition: cakes made with margarine must be sold under another name.",
        source: { name: "Il Fatto Alimentare on the 2005 panettone rule", url: "https://ilfattoalimentare.it/?p=93243", lang: "it" },
      },
      {
        enemy: "palma",
        it: "Olio di palma",
        en: "Palm oil and vegetable fats",
        why: "Palm and other vegetable fats are not allowed in the panettone dough. Italian consumer media flagged even 'artisanal' panettoni and filled panettoni whose creams used palm fat.",
        line: "Butter, not palm oil. Italian law is clear on that.",
        popularity: 3,
        contested: false,
        note: "The creams of filled panettoni are a grey area; the rule for the dough is clear.",
        source: { name: "Panettoni e pandori farciti e olio di palma (Il Fatto Alimentare)", url: "https://ilfattoalimentare.it/panettone-pandoro-farciti-olio-di-palma.html", lang: "it" },
      },
      {
        enemy: "lievito",
        it: "Lievito di birra",
        en: "Baker's yeast instead of sourdough",
        why: "Panettone must be naturally fermented with sourdough (pasta acida). Baker's yeast is allowed only as a small extra, up to 1%: a yeast-only 'panettone' breaks the legal definition.",
        line: "Panettone rises on lievito madre. Yeast alone is a shortcut the law forbids.",
        popularity: 1,
        contested: true,
        note: "Contested in degree: up to 1% baker's yeast IS legal alongside sourdough. Only a sourdough-free product is an intruder.",
        source: { name: "DM 22 luglio 2005 (text of the decree on panettone, pandoro and colomba; hosted by Frareg)", url: "https://www.frareg.com/cms/wp-content/uploads/DM_22072005.pdf", lang: "it", year: "2005" },
      },
      {
        enemy: "conservante",
        it: "Conservanti",
        en: "Preservatives",
        why: "Preservatives are not in the decree's list of permitted optional ingredients, and the pastry chefs' Academy of the Mother Yeast bans them outright: sourdough, butter and sugar keep a panettone fresh.",
        line: "Sourdough keeps panettone fresh. Preservatives are not on the list.",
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
      ingr("tuorli", "Separate the yolks for the cream.", "Use pasteurised yolks for this uncooked filling"),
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
  {
    id: "foodcourt",
    mission: "Rescue the pantry from a little bit of everything.",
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
      {
        enemy: "panna",
        it: "Panna",
        en: "Cream (and crème fraîche)",
        why: "In carbonara the creaminess comes from egg yolks, Pecorino, guanciale fat and starchy pasta water. Italian chefs say added cream makes the dish greasier and flattens its flavor. It is the most common complaint about carbonara made outside Italy.",
        line: "Carbonara gets its cream from egg yolk, Pecorino and pasta water — never from a carton.",
        popularity: 5,
        contested: false,
        source: { name: "Vincenzo's Plate, spaghetti alla carbonara recipe page (author reply in the comments)", url: "https://www.vincenzosplate.com/spaghetti-alla-carbonara-recipe/comment-page-5/", lang: "en", year: "2025", publisher: "vincenzosplate.com (comments)" },
        chef: "Vincenzo's Plate (Vincenzo Prosperi)",
        fromDish: "carbonara",
      },
      {
        enemy: "ketchup",
        it: "Ketchup",
        en: "Ketchup",
        why: "Ketchup is a sweetened, vinegared industrial sauce, not a tomato sauce. In a 17-country YouGov survey, Italians rated ketchup on pasta the single worst crime against Italian food (net score -82), worse even than starting pasta in cold water.",
        line: "Italians in a YouGov poll rated ketchup on pasta the worst food crime of all: -82.",
        popularity: 5,
        contested: false,
        source: { name: "You're doing Italian food all wrong, say Italians (YouGov)", url: "https://business.yougov.com/content/40810-italian-food-crimes", lang: "en", year: "2022" },
        fromDish: "pomodoro",
      },
      {
        enemy: "ananas",
        alias: ["ananas_pezzo"],
        it: "Ananas",
        en: "Pineapple",
        why: "Pineapple is the most famous 'crime' against pizza in Italian eyes: a sweet fruit on a savoury pizza. The 'Hawaiian' pizza was invented in Canada in 1962. Italian TV chefs, pizzaioli and social media have mocked it for years.",
        line: "The 'Hawaiian' was invented in Canada in 1962. Italians rated pineapple on pizza -63 in a YouGov poll.",
        popularity: 5,
        contested: true,
        note: "Since about 2017 some top Italian pizzaioli have broken the taboo, but most Italians still reject it.",
        source: { name: "YouGov: You're doing Italian food all wrong, say Italians (pineapple on pizza: -63 net among Italians)", url: "https://yougov.co.uk/international/articles/40810-italian-food-crimes", lang: "en", year: "2022" },
        fromDish: "margherita",
      },
      {
        enemy: "bacon",
        it: "Bacon affumicato",
        en: "Smoked bacon",
        why: "Carbonara uses guanciale, cured pork cheek, not smoked bacon. Bacon in place of guanciale is the swap Italians spot most often in foreign carbonara, and Coldiretti, the Italian farmers' association, names it among the typical 'fake carbonara' errors abroad.",
        line: "Guanciale is cured pork cheek, not smoked bacon. Coldiretti names bacon a classic fake-carbonara swap.",
        popularity: 4,
        contested: false,
        source: { name: "Carbonara Day: Coldiretti, ricette taroccate in 6 ristoranti stranieri su 10 (AGI)", url: "https://www.agi.it/economia/news/2024-04-06/carbonara-day-coldiretti-tarocc-ristoranti-stranieri-25934192/", lang: "it", year: "2024" },
        fromDish: "carbonara",
      },
      {
        enemy: "cipolla",
        it: "Cipolla",
        en: "Onion",
        why: "Roman carbonara is guanciale, egg, Pecorino and pepper, and onion is not part of it. In 2016 a French one-pot video that boiled onion with the pasta caused an outcry in Italy.",
        line: "Roman carbonara is guanciale, egg, Pecorino and pepper. Onion was the star of a 2016 French video scandal.",
        popularity: 4,
        contested: false,
        source: { name: "Pasta alla carbonara: 5 errori da non fare (Dissapore)", url: "https://www.dissapore.com/ricette/carbonara-5-errori-da-non-fare/", lang: "it" },
        fromDish: "carbonara",
      },
      {
        enemy: "burro",
        it: "Burro",
        en: "Butter",
        why: "Cacio e pepe is only Pecorino, pepper and pasta water, and the creaminess comes from the cheese emulsion. In 2025 Rome's restaurateurs protested a British food website's recipe with butter and Parmesan until it was rewritten.",
        line: "Cacio e pepe is Pecorino, pepper and pasta water. A 2025 butter recipe drew a protest to an embassy.",
        popularity: 5,
        contested: false,
        source: { name: "Caso cacio e pepe BBC (Gambero Rosso)", url: "https://www.gamberorosso.it/notizie/attualita/caso-cacio-pepe-bbc/", lang: "it", year: "2025" },
        fromDish: "cacioepepe",
      },
      {
        enemy: "aglio",
        it: "Aglio",
        en: "Garlic",
        why: "The official STG specification explicitly excludes garlic. When a celebrity chef said on Italian TV in 2015 that he adds a garlic clove, Amatrice's town council answered with a formal statement and the chef apologised.",
        line: "The EU's Amatriciana STG rules out garlic. Amatrice protested when a TV chef added a clove in 2015.",
        popularity: 5,
        contested: false,
        source: { name: "MIPAAF 2020 STG disciplinare", url: "https://unionalimentari.com/wp-content/uploads/2024/09/MIPAAF-provv-13.3.2020-Amatriciana-Tradizionale-STGCOMPL.pdf", lang: "it", year: "2020" },
        fromDish: "amatriciana",
      },
      {
        enemy: "parmesan",
        it: "Parmigiano (al posto del pecorino)",
        en: "Parmesan instead of Pecorino",
        why: "The cheese of Roman carbonara is Pecorino Romano, which is sharp and salty. Using only Parmigiano is a listed purist sin.",
        line: "Carbonara's cheese is Pecorino Romano. A little Parmigiano mixed in is fine; a full swap is not.",
        popularity: 3,
        contested: true,
        note: "Blending some Parmigiano into the Pecorino is widely accepted. Only a full swap draws complaints.",
        source: { name: "Italy marks Carbonara Day (ANSA English)", url: "https://www.ansa.it/amp/english/news/lifestyle/food_wine/2017/04/06/italy-marks-carbonara-day_86fa411f-4b1c-49e8-b788-ed80d2f1d089.html", lang: "en", year: "2017" },
        fromDish: "carbonara",
      },
      {
        enemy: "fantasma",
        it: "Spaghetti",
        en: "Spaghetti bolognese",
        why: "In Bologna, ragù goes on fresh egg tagliatelle, whose wide, porous surface holds the meat sauce. Bologna's mayor once called spaghetti bolognese a dish that does not exist.",
        line: "In Bologna, ragù goes on fresh egg tagliatelle. Spaghetti bolognese is the dish Bologna never serves.",
        popularity: 5,
        contested: true,
        note: "Most Italians in a 2022 YouGov survey actually rated ragù on spaghetti acceptable (net +81). The loudest objection comes from Bologna.",
        source: { name: "CBC: Mayor of Bologna, Italy, on crusade to expose fake spaghetti Bolognese", url: "https://www.cbc.ca/lite/story/1.5041024", lang: "en", year: "2019" },
        fromDish: "ragu",
      },
      {
        enemy: "pollo",
        it: "Pollo",
        en: "Chicken",
        why: "In Italy chicken is normally a main course, rarely a pasta topping, and 'chicken Alfredo' is unknown there. It is the US chain-restaurant version Italian creators mock most.",
        line: "In Italy chicken is a main course, not a pasta topping. 'Chicken Alfredo' is unknown in Rome.",
        popularity: 5,
        contested: false,
        source: { name: "The Pasta Queen on Alfredo misconceptions (Nordot)", url: "https://nordot.app/1169279368201650965", lang: "en" },
        chef: "The Pasta Queen (Nadia Caterina Munno)",
        fromDish: "alfredo",
      },
      {
        enemy: "vongola",
        it: "Formaggio",
        en: "Cheese on clams",
        why: "Italians widely follow an unwritten rule: no grated aged cheese such as Parmigiano or Pecorino on fish and shellfish pasta, because it covers the delicate taste of the clams. In a 2022 YouGov survey, Italians gave cheese on seafood pasta a net score of -39. Asking for cheese on spaghetti alle vongole is the classic tourist mistake in Italian restaurants.",
        line: "No cheese on clams: in a YouGov poll Italians rated cheese on seafood pasta -39.",
        popularity: 5,
        contested: true,
        note: "A custom, not a law, but for Neapolitan vongole it is close to universal.",
        source: { name: "Italian food mistakes Americans make (Vincenzo's Plate, Italian-born YouTube cook)", url: "https://www.vincenzosplate.com/italian-food-mistakes-americans-make/", lang: "en" },
        chef: "Vincenzo's Plate (Vincenzo Prosperi)",
        fromDish: "vongole",
      },
      {
        enemy: "piselli",
        it: "Piselli",
        en: "Peas",
        why: "Peas are not part of carbonara. Coldiretti lists frozen peas among the distortions found in restaurants abroad.",
        line: "Coldiretti lists frozen peas among the fake carbonaras served abroad. Peas belong in other pastas.",
        popularity: 2,
        contested: false,
        source: { name: "La Carbonara? Con panna, piselli, burro e basilico (Il Nordest)", url: "https://www.ilnordest.it/economia/la-carbonara-con-panna-piselli-burro-e-basilico-tz2dlxce", lang: "it", year: "2024" },
        fromDish: "carbonara",
      },
      {
        enemy: "funghi",
        it: "Funghi",
        en: "Mushrooms",
        why: "Mushrooms are a frequent foreign addition with no place in the Roman dish. A celebrity chef's ten-minute carbonara recipe adds mushrooms, peas and crème fraîche.",
        line: "Mushrooms are a frequent foreign add-on with no place in the Roman dish.",
        popularity: 2,
        contested: false,
        source: { name: "Gordon's Carbonara in Under 10 Minutes (official recipe)", url: "https://gordonramsay.com/gr/recipes/gordons-carbonara-in-under-10-minutes/amp", lang: "en" },
        fromDish: "carbonara",
      },
      {
        enemy: "salame_usa",
        it: "\"Pepperoni\"",
        en: "Pepperoni (the American sausage, and the word)",
        why: "There is no 'pepperoni' in Italy. The American topping is an industrial pork-and-beef sausage seasoned with paprika, born among Italian immigrants in the US. Italians put salame piccante on a diavola instead.",
        line: "'Pepperoni' was born in America. In Italy the diavola wears salame piccante.",
        popularity: 4,
        contested: true,
        note: "American pepperoni is a close cousin of southern Italian spicy salami. Italians mostly joke about the name and the industrial product.",
        source: { name: "Pizza pepperoni: cos'è, da dove nasce e perché non c'entra nulla con i peperoni (Cookist)", url: "https://www.cookist.it/pizza-pepperoni-cos-e/", lang: "it" },
        fromDish: "diavola",
      },
      {
        enemy: "sfoglia",
        it: "Pasta sfoglia",
        en: "Puff pastry instead of the fried shell",
        why: "The cannolo's shell is a thin dough fried until it blisters and crunches. The fake 'Sicilian' cannoli reported in Venice were puff-pastry horns, not even the right shape.",
        line: "The scorza is fried and crunchy. A puff-pastry horn is not a cannolo.",
        popularity: 2,
        contested: false,
        source: { name: "Working Against Fakes: The Case of the Cannolo Siciliano (Italy Magazine)", url: "https://www.italymagazine.com/featured-story/working-against-fakes-case-cannolo-siciliano", lang: "en", year: "2013" },
        fromDish: "cannoli",
      },
      {
        enemy: "margarina",
        it: "Margarina",
        en: "Margarine instead of butter",
        why: "By Italian law the only fat in a panettone dough is butter. Il Fatto Alimentare says no one may sell as 'panettone' a cake made with margarine, and called out discount-store 'fake panettoni'.",
        line: "The law says butter. Margarine makes it a 'fake panettone'.",
        popularity: 3,
        contested: false,
        source: { name: "Il Fatto Alimentare on the 2005 panettone rule", url: "https://ilfattoalimentare.it/?p=93243", lang: "it" },
        fromDish: "panettone",
      },
      ...TREVISO_INTRUDERS.slice(1).map((i) => ({ ...i, fromDish: "tiramisu" })),
    ],
    extras: ["spezzato", "forbici", "scotta", "scotta_mini", "pentola", "pentolaunica", "scatoletta", "surgelata", "ammuddato", "inzuppato", "cappuccino", "frappe", "smartphone", "glassa", "pastachips", "alfredo", "macchiata", "hawaiana", "pepperoni", "polpetta"],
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
    friendLine: 'Burro! In Fettuccine Alfredo it IS the sauce. In cacio e pepe it would be a crime.',
    friendLines: { panettone: 'Burro! By law the only fat in a panettone. In cacio e pepe it would be a crime.' },
    foeLine: 'Butter? In Fettuccine Alfredo it belongs. Not here!',
    foeLines: {
      pesto: 'Butter? In Fettuccine Alfredo it belongs. Today\'s Genoese pesto uses olive oil only.',
      vongole: 'Butter? In Fettuccine Alfredo it belongs. Neapolitan vongole use olive oil only.',
    },
  },
  {
    ingredient: 'aglio', enemy: 'aglio', friendIn: ['pomodoro', 'marinara', 'pesto', 'vongole'], foeIn: ['amatriciana', 'carbonara', 'ragu', 'alfredo'],
    friendLine: 'Aglio! Here it belongs. In amatriciana it would be a crime.',
    foeLine: 'Garlic! In pesto it belongs. Not here!',
    foeLines: {
      carbonara: 'Garlic? In pesto it belongs. In carbonara, purists ban it today.',
    },
  },
  {
    // carbonara's 'bacon' is SMOKED bacon (a crime); pancetta there is a contested fallback, not a foe
    ingredient: 'pancetta', enemy: 'bacon', friendIn: ['ragu'], foeIn: ['amatriciana'],
    friendLine: 'Pancetta! Fresh, in a Bolognese ragù, it belongs. The Amatriciana rules want guanciale.',
    foeLine: 'Pancetta? Fresh, in a Bolognese ragù, sì. The Amatriciana rules want guanciale.',
  },
  {
    ingredient: 'parmigiano', enemy: 'parmesan', friendIn: ['alfredo', 'pesto'], foeIn: ['carbonara', 'amatriciana', 'cacioepepe', 'vongole'],
    friendLine: 'Parmigiano! In Alfredo and pesto it belongs. On clams, by custom, no cheese.',
    foeLine: 'Parmigiano? In Alfredo and pesto, sì. Here the cheese is Pecorino!',
    foeLines: {
      carbonara: 'Parmigiano? In Alfredo and pesto, sì. Here Pecorino leads: a little blended in, at most.',
      cacioepepe: 'Parmigiano? In Alfredo and pesto, sì. Here Pecorino leads: a little blended in, at most.',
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
    friendLine: 'Soffritto! Onion belongs in a Bolognese ragù. Never in carbonara.',
    foeLine: 'Onion? In a Bolognese soffritto, sì. Not here!',
    foeLines: {
      amatriciana: 'Onion? In a Bolognese soffritto, sì. The Amatriciana rules leave it out.',
    },
  },
  {
    // brewer's yeast is in the Neapolitan pizza dough (the AVPN rules); a panettone must rise on sourdough
    ingredient: 'impasto', enemy: 'lievito', friendIn: ['margherita', 'marinara'], foeIn: ['panettone'],
    friendLine: "Impasto! Brewer's yeast suits pizza dough. Panettone rises on lievito madre.",
    foeLine: "Baker's yeast? In pizza dough, sì. A panettone rises on lievito madre!",
  },
];

// ---------------------------------------------------------------------------
// Bosses away from home
// ---------------------------------------------------------------------------

/**
 * What a boss shouts (bubble and voice) when it visits a dish other than its own:
 * dish id → boss id → line. Without an entry it uses its own taunt (enemies.ts), which names
 * its home dish. Every line claims a crime that is an intruder of the dish it is said in:
 * cream in the Alfredo, the Vongole, the Cacio e Pepe and the Pesto, grated cheese on the
 * Marinara, onion in the Amatriciana; pepperoni on the Diavola, whipped cream and the cannolo filled
 * hours ahead (its method crime) in the Cannoli, preservatives and a yeast-only dough in the Panettone.
 */
export const BOSS_LINES: Record<string, Record<string, string>> = {
  alfredo: { b_panna: 'Alfredo needs CREAM!' },
  vongole: { b_panna: 'Clams need CREAM!' },
  marinara: { b_grattugiato: 'Formaggio sulla Marinara? Abbondante!' },
  amatriciana: { b_influencer: 'Smash that like! One-pan amatriciana with onion!' },
  cacioepepe: { b_influencer: 'Smash that like! One-pan cacio e pepe with cream!' },
  pesto: { b_influencer: 'Smash that like! One-pan pesto with cream!' },
  diavola: { b_deepdish: 'I AM pizza! Five centimetres of PEPPERONI!' },
  cannoli: { b_panna: 'Cannoli need WHIPPED CREAM!', b_campanile: 'DONG! Fill them at dawn, sell them at dusk!' },
  tiramisu: { b_panna: 'Let me lighten that mascarpone for you!', b_campanile: 'Five more minutes in the coffee, per favore!' },
  panettone: { b_scatolone: 'Panettone… with PRESERVATIVES! It keeps for years!', b_influencer: 'Smash that like! Panettone in two hours, no lievito madre!' },
};
