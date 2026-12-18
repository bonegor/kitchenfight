/**
 * Measured kitchen versions of the fourteen campaign dishes. These are house
 * portions, with the key technique(s) and a direct reading link, not claims
 * that every cook in the region weighs out the same quantities. The keys
 * match the actual pickups. Salt, stock and similar staples are listed once.
 */
import type { RecipeSource } from './recipes';

export interface Batch {
  makes: string;
  amount: Record<string, string>;
  pantry: string;
  notes: string[];
  sources: RecipeSource[];
}

const source = (name: string, url: string): RecipeSource => ({ name, url });
const eggs = source('FDA · pasteurised eggs', 'https://www.fda.gov/food/buy-store-serve-safe-food/what-you-need-know-about-egg-safety');
const fridge = source('FDA · cold storage', 'https://www.fda.gov/consumers/consumer-updates/are-you-storing-food-safely');
const napoli = source('AVPN · Neapolitan pizza', 'https://www.pizzanapoletana.org/public/pdf/Disciplinare_AVPN_2022_en.pdf#page=11');
const forno = source('Ciro Salvo · pizza at home', 'https://www.cucchiaio.it/articolo/la-ricetta-della-pizza-fatta-in-casa-di-ciro-salvo/');
const pizza = {
  makes: '1 pizza',
  pantry: 'A little flour for shaping and a pinch of salt for the crushed tomatoes. Start with a risen ball of pizza dough.',
  notes: ['For a home oven, preheat to 250°C. Stretch the dough on a lightly floured surface, then transfer to a pizza tray. Press the centre thin and keep the air in the edge.',
    'Spread the sauce, add the toppings and bake low in the oven. Move up to the middle after 5–6 minutes. Allow roughly 12–14 minutes in all, checking for a browned base and a cooked, springy rim.'],
  sources: [napoli, forno],
};

export const BATCHES: Partial<Record<string, Batch>> = {
  pomodoro: {
    makes: 'Serves 2',
    amount: { olio: '2 tbsp', aglio: '1 clove', pomodoro: '400 g', spaghetti: '180 g', basilico: '6 leaves' },
    pantry: 'Salt for the pasta water and sauce. Use ripe peeled plum tomatoes, fresh or tinned.',
    notes: ['Keep the garlic pale. Let the tomatoes bubble gently for 25–40 minutes, until a spoon leaves a trail across the bottom of the pan. Fish out the garlic. Save a cup of the cooking water before draining the spaghetti.'],
    sources: [source('Il Cucchiaio d’Argento · spaghetti al pomodoro', 'https://www.cucchiaio.it/ricetta/spaghetti-al-pomodoro/')],
  },
  carbonara: {
    makes: 'Serves 2',
    amount: { guanciale: '90 g', tuorli: '3 yolks', pecorino: '60 g', pepe: '½ tsp', spaghetti: '180 g' },
    pantry: 'Lightly salted pasta water and pasteurised egg yolks. The cheese and guanciale bring plenty of salt.',
    notes: ['Start the strips in a cold pan and slowly turn up the heat. Reserve the crisp pieces. Loosen the yolk mixture with a spoonful of the pasta water. Toss with the spaghetti in a warm bowl away from the stove, then scatter the guanciale over each plate.'],
    sources: [source('La Cucina Italiana · carbonara romana', 'https://www.lacucinaitaliana.it/storie/piatti-tipici/la-ricetta-della-carbonara-romana-originale/'), eggs],
  },
  alfredo: {
    makes: 'Serves 2',
    amount: { fettuccine: '250 g fresh', burro: '60 g', parmigiano: '100 g', acqua: 'As needed' },
    pantry: 'Salt the pasta water lightly. Use a wide warm platter, very finely grated Parmigiano Reggiano and room-temperature unsalted butter.',
    notes: ['Fresh, delicate ribbons cook fast. Start checking them after 30 seconds. Lift the pasta straight from the pot while still wet, then turn and lift the ribbons with two forks. Add the water a spoonful at a time so the sauce coats each strand.'],
    sources: [source('Alfredo alla Scrofa · the tableside toss', 'https://alfredoallascrofa.com/fettuccine/')],
  },
  amatriciana: {
    makes: 'Serves 2',
    amount: { guanciale: '60 g', vino: '30 ml', pomodoro: '200 g', peperoncino: '½ small chilli', bucatini: '200 g', pecorino: '55 g' },
    pantry: 'Salt for the cooking water. A teaspoon of olive oil helps a lean piece of guanciale get started.',
    notes: ['The Amatrice sauce is often served with spaghetti. This level uses Rome’s hollow bucatini. Reduce the wine before adding the crushed peeled tomatoes. Simmer for 10–15 minutes, then return the pork so it keeps a little crunch.'],
    sources: [source('Visit Lazio · Amatriciana tradizionale', 'https://www.visitlazio.com/en/the-traditional-amatriciana-sauce-stg/')],
  },
  cacioepepe: {
    makes: 'Serves 2',
    amount: { tonnarelli: '180 g', pepe: '1 tsp', acqua: 'Reserve 1 cup', pecorino: '90 g' },
    pantry: 'Go easy on the salt in the pasta water. Finely grate the Pecorino Romano before you start.',
    notes: ['Use just enough water to cook the pasta freely. The starch it releases helps bind the sauce. Make the cheese paste separately, then turn the heat off before adding it. If the sauce tightens, loosen it with a spoonful of the reserved water.'],
    sources: [source('Il Cucchiaio d’Argento · cacio e pepe', 'https://www.cucchiaio.it/ricetta/cacio-e-pepe/')],
  },
  margherita: {
    ...pizza,
    amount: { impasto: '250 g', pomodoro: '70 g', mozzarella: '90 g', basilico: '4 leaves', olio: '6 g' },
    notes: [pizza.notes[0], 'Drain the fior di latte and pat it dry. In a slower home oven, add it halfway through the bake and save the basil for the final minute.', pizza.notes[1]],
  },
  marinara: {
    ...pizza,
    amount: { impasto: '250 g', pomodoro: '90 g', aglio: '1 clove', origano: '1 pinch', olio: '7 g' },
  },
  diavola: {
    ...pizza,
    amount: { impasto: '250 g', pomodoro: '80 g', mozzarella: '90 g', salame: '40 g', olio: '6 g', peperoncino: '1 pinch' },
    notes: [pizza.notes[0], 'Drain the cheese. Use a thinly sliced cured salame piccante. Add the cheese and salami halfway through a longer bake so the salami edges curl without burning.', pizza.notes[1]],
    sources: [source('Chefacademy · pizza alla diavola', 'https://chefacademy.it/ricette/pizza-napoletana-alla-diavola/'), forno],
  },
  ragu: {
    makes: 'Serves 6',
    amount: { pancetta: '150 g', soffritto: '180 g', manzo: '400 g', vino: '150 ml', passata: '200 g', tagliatelle: '600 g fresh' },
    pantry: '3 tbsp olive oil, 1 tbsp double tomato concentrate, hot light stock, salt and black pepper. For the soffritto, finely dice 60 g each of onion, carrot and celery.',
    notes: ['Use a heavy pot. Give the meat enough space to brown. When the wine has cooked off, add the tomatoes and a ladle of stock. Keep a low simmer and top up as needed. The beef and pork must cook through to at least 71°C. The finished sauce should cling to the ribbons.'],
    sources: [source('Accademia Italiana della Cucina · 2023 ragù', 'https://www.accademiaitalianadellacucina.it/sites/default/files/CS_Deposito%20della%20rinnovata%20ricetta%20del%20rag%C3%B9%20alla%20bolognese_20_04_23.pdf'),
      source('FoodSafety.gov · cooking temperatures', 'https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures')],
  },
  pesto: {
    makes: 'Serves 4',
    amount: { aglio: '1 clove', pinoli: '30 g', basilico: '60 g leaves', parmigiano: '50 g', pecorino: '25 g', olio: '70 ml', trofie: '400 g fresh' },
    pantry: '3 g coarse sea salt, plus salt for cooking the pasta. Use tender basil leaves and Fiore Sardo for the sheep’s cheese.',
    notes: ['Pat the basil dry. Grind the garlic and nuts to a paste before adding the leaves a few at a time with the salt. Rotate the pestle against the side of the mortar to release their oils. Thin with a spoonful of pasta water if needed.'],
    sources: [source('Genoa · World Pesto Championship', 'https://www.pestochampionship.it/la-ricetta-del-pesto-genovese-al-mortaio/')],
  },
  vongole: {
    makes: 'Serves 2',
    amount: { olio: '2 tbsp', aglio: '1 clove', peperoncino: '1 pinch', vongole: '500 g in shell', vino: '60 ml', spaghetti: '160 g', prezzemolo: '1 tbsp' },
    pantry: 'Lightly salted pasta water and fresh, cleaned clams from a seafood supplier. Scrub and rinse them. Discard cracked or open clams before cooking.',
    notes: ['Bring the wine and aromatics to a good steam. Steam the clams covered for 4–9 minutes, until fully cooked. Discard any that stay shut. Filter the pan juices through a fine, lined sieve. Add the cooked clams back at the very end.'],
    sources: [source('Il Cucchiaio d’Argento · spaghetti alle vongole', 'https://www.cucchiaio.it/ricetta/spaghetti-vongole/'), source('CDC · cooking shellfish', 'https://www.cdc.gov/vibrio/prevention/index.html')],
  },
  cannoli: {
    makes: '8 cannoli',
    amount: { scorza: '8 shells', ricotta: '400 g drained', zucchero: '140 g', cioccolato: '45 g', canditi: '8 strips', pistacchio: '25 g' },
    pantry: 'For the filling, choose sheep’s milk ricotta, icing sugar, small dark chocolate chips and candied orange peel. Use crisp, ready-fried shells or make the shells in the linked recipe.',
    notes: ['Drain the ricotta in the fridge. Chill the sweetened filling at 4°C or below. Just before dessert, pipe from both ends of each shell so there is no gap in the middle. Garnish and serve straight away.'],
    sources: [source('Il Cucchiaio d’Argento · shells and filling', 'https://www.cucchiaio.it/ricetta/cannoli-siciliani/'), fridge],
  },
  panettone: {
    makes: '1 large loaf',
    amount: { lievito_madre: '65 g', farina: '288 g', zucchero: '134 g', tuorli: '144 g', burro: '198 g', uvetta: '130 g', canditi: '90 g' },
    pantry: 'Two doughs, a strong flour (W350), 114 g water, 4 g salt, 1.8 g malt and 15 g honey scented with vanilla and orange and lemon zest. Prepare a 1 kg paper mould and cooling skewers.',
    notes: ['First dough · Use a vigorous, refreshed stiff starter. Mix it with the water and 230 g flour. Work in 71 g sugar, 52 g yolks, 0.5 g salt and 68 g soft butter in stages. Knead until elastic and leave warm overnight until tripled.',
      'Second dough · Knead in the remaining flour and malt. Incorporate the remaining sugar, yolks and salt, then the scented honey and 120 g soft butter. Add 10 g melted butter, raisins and diced orange and citron peel. Rest, round and place about 1.1 kg in the mould.',
      'Proof near the rim, score the top and bake at 165°C for roughly 50–55 minutes, until the centre reaches 94°C. Skewer the base and suspend upside down to cool for 10 hours. See the full technique for dough temperatures and timing.'],
    sources: [source('Lievito Naturale · Giorilli’s two-dough method', 'https://www.lievitonaturale.org/dolci_panettone_Giorilli.php')],
  },
  tiramisu: {
    makes: 'Serves 6–8',
    amount: { caffe: '250 ml', tuorli: '6 yolks', zucchero: '250 g', mascarpone: '500 g', savoiardi: '30 biscuits', cacao: '2 tbsp' },
    pantry: 'Use pasteurised yolks for the uncooked cream. Have a shallow dish ready for dipping the biscuits and a sieve for the unsweetened cocoa.',
    notes: ['The filling and biscuit quantities are half the original restaurant batch. Divide them evenly between two layers. Chill for at least 4 hours at 4°C or below. The biscuit should soften as it rests while keeping a distinct layer.'],
    sources: [source('Le Beccherie · original formula', 'https://www.lebeccherie.it/allegati/ricetta-storia-tiramisu-it.pdf'),
      source('Le Beccherie · technique', 'https://www.lebeccherietiramisu.it/ricetta-tiramisu-originale'), eggs, fridge],
  },
};
