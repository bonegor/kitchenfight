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
  steps: string[];
  sources: RecipeSource[];
}

const source = (name: string, url: string): RecipeSource => ({ name, url });
const eggs = source('FDA · pasteurised eggs', 'https://www.fda.gov/food/buy-store-serve-safe-food/what-you-need-know-about-egg-safety');
const fridge = source('FDA · cold storage', 'https://www.fda.gov/consumers/consumer-updates/are-you-storing-food-safely');
const napoli = source('AVPN · Neapolitan pizza', 'https://www.pizzanapoletana.org/public/pdf/Disciplinare_AVPN_2022_en.pdf#page=11');
const forno = source('Ciro Salvo · pizza at home', 'https://www.cucchiaio.it/articolo/la-ricetta-della-pizza-fatta-in-casa-di-ciro-salvo/');
const pizza = {
  makes: '1 pizza',
  pantry: 'Flour for shaping and salt for seasoning. For two homemade dough balls, use 290 g “00” flour, 200 ml cool water, 2.4 g fresh yeast and 8 g salt. Use one ball per pizza.',
  sources: [napoli, forno],
};

const pizzaDough = 'For homemade dough, dissolve the yeast in the water. Mix in two thirds of the flour, the salt and then the rest of the flour. Knead until smooth. Cover at room temperature for 7–8 hours. Divide, round and cover for another 7–8 hours.';
const pizzaPrep = 'For a home oven, preheat to 250°C. Stretch the risen dough on a lightly floured surface. Keep the centre thin and the rim puffy. Transfer to a pizza tray.';
const pizzaFinish = 'Allow about 12–14 minutes in all. Check for a browned base and a cooked, springy rim before serving.';

export const BATCHES: Partial<Record<string, Batch>> = {
  pomodoro: {
    makes: 'Serves 2',
    amount: { olio: '2 tbsp', aglio: '1 clove', pomodoro: '400 g', spaghetti: '180 g', basilico: '6 leaves' },
    pantry: 'Salt for the pasta water and sauce. Use ripe peeled plum tomatoes, fresh or tinned.',
    steps: [
      'Warm the oil in a wide pan. Lightly crush the peeled garlic and let it perfume the oil over low heat. Keep it pale.',
      'Crush the tomatoes, add them to the pan and season with salt. Simmer gently for 25–40 minutes. A spoon should leave a trail in the sauce. Remove the garlic.',
      'Cook the spaghetti in boiling salted water. Taste it early and lift it out while it still has a little bite. Save a cup of the water.',
      'Toss the strands in the sauce, adding a splash of the water if needed. Take the pan off the heat and tear the basil over the pasta.',
    ],
    sources: [source('Il Cucchiaio d’Argento · spaghetti al pomodoro', 'https://www.cucchiaio.it/ricetta/spaghetti-al-pomodoro/')],
  },
  carbonara: {
    makes: 'Serves 2',
    amount: { guanciale: '90 g', tuorli: '3 yolks', pecorino: '60 g', pepe: '½ tsp', spaghetti: '180 g' },
    pantry: 'Lightly salted pasta water and pasteurised egg yolks. The cheese and guanciale bring plenty of salt.',
    steps: [
      'Cut the guanciale into strips. Put them into a cold pan and raise the heat slowly. When crisp, lift them out and save the rendered fat.',
      'Whisk the pasteurised yolks with finely grated Pecorino and freshly cracked black pepper in a warm bowl.',
      'Cook the spaghetti al dente in boiling water. Save a cup of the cloudy cooking water. Stir a spoonful into the yolk mixture.',
      'Toss the drained spaghetti with a little of the rendered fat. Transfer to the bowl away from the stove and toss briskly. Loosen with more water as needed.',
      'Divide between two plates. Scatter the crisp guanciale over the glossy strands and serve straight away.',
    ],
    sources: [source('La Cucina Italiana · carbonara romana', 'https://www.lacucinaitaliana.it/storie/piatti-tipici/la-ricetta-della-carbonara-romana-originale/'), eggs],
  },
  alfredo: {
    makes: 'Serves 2',
    amount: { fettuccine: '250 g fresh', burro: '60 g', parmigiano: '100 g', acqua: 'As needed' },
    pantry: 'Salt the pasta water lightly. Use a wide warm platter, very finely grated Parmigiano Reggiano and room-temperature unsalted butter.',
    steps: [
      'Spread the softened butter over a warm serving platter. Grate the cheese very finely so it will melt evenly.',
      'Slip the fresh egg ribbons into boiling water. Thin fettuccine cook quickly, so start tasting after 30 seconds. Save a cup of the cooking water.',
      'Lift the pasta straight onto the butter while it is still wet. Sprinkle over some Parmigiano and begin turning and lifting the ribbons with two forks.',
      'Work in the rest of the cheese in stages. Add cooking water a spoonful at a time until the sauce coats each ribbon. Take the platter straight to the table.',
    ],
    sources: [source('Alfredo alla Scrofa · the tableside toss', 'https://alfredoallascrofa.com/fettuccine/')],
  },
  amatriciana: {
    makes: 'Serves 2',
    amount: { guanciale: '60 g', vino: '30 ml', pomodoro: '200 g', peperoncino: '½ small chilli', bucatini: '200 g', pecorino: '55 g' },
    pantry: 'Salt for the cooking water. A teaspoon of olive oil helps a lean piece of guanciale get started.',
    steps: [
      'Cut the guanciale into short strips. Heat gently in a wide pan until the fat turns clear and the edges begin to brown.',
      'Pour in the dry white wine and let it reduce. Lift the pork out of the pan, leaving the fat and juices behind.',
      'Crush the peeled tomatoes and add them with the chopped chilli. Simmer for 10–15 minutes. Return the guanciale near the end so it keeps a little crunch.',
      'Cook the bucatini al dente in boiling salted water. Drain, then toss in the sauce. Finish with grated Pecorino. Spaghetti are also a classic choice in Amatrice.',
    ],
    sources: [source('Visit Lazio · Amatriciana tradizionale', 'https://www.visitlazio.com/en/the-traditional-amatriciana-sauce-stg/')],
  },
  cacioepepe: {
    makes: 'Serves 2',
    amount: { tonnarelli: '180 g', pepe: '1 tsp', acqua: 'Reserve 1 cup', pecorino: '90 g' },
    pantry: 'Go easy on the salt in the pasta water. Finely grate the Pecorino Romano before you start.',
    steps: [
      'Boil the tonnarelli in just enough lightly salted water for the pasta to move freely. Stir often so the strands stay separate.',
      'Crack the pepper coarsely. Toast it in a dry pan just until fragrant, then add a small ladle of the starchy cooking water.',
      'Save a cup of pasta water. Let a little cool to lukewarm, then whisk it into the grated cheese a spoonful at a time to make a smooth paste.',
      'Lift the pasta into the pepper pan while still firm and finish cooking it there. Take the pan off the heat and let the bubbling subside.',
      'Fold in the cheese paste, tossing briskly. Add a spoonful of the reserved water if the sauce tightens. Serve immediately.',
    ],
    sources: [source('Il Cucchiaio d’Argento · cacio e pepe', 'https://www.cucchiaio.it/ricetta/cacio-e-pepe/')],
  },
  margherita: {
    ...pizza,
    amount: { impasto: '250 g', pomodoro: '70 g', mozzarella: '90 g', basilico: '4 leaves', olio: '6 g' },
    steps: [
      pizzaDough, pizzaPrep,
      'Drain the fior di latte, pat it dry and tear it into small pieces. Crush the tomatoes by hand and season lightly.',
      'Spread the tomatoes inside the rim and drizzle with olive oil. Bake on a low shelf for 5–6 minutes.',
      'Scatter the mozzarella over the hot base and move the tray to the middle shelf. Add the basil for the final minute.',
      pizzaFinish,
    ],
  },
  marinara: {
    ...pizza,
    amount: { impasto: '250 g', pomodoro: '90 g', aglio: '1 clove', origano: '1 pinch', olio: '7 g' },
    steps: [
      pizzaDough, pizzaPrep,
      'Crush the peeled tomatoes and season lightly. Spread them in a thin layer inside the rim.',
      'Peel the garlic and slice it thinly over the sauce. Rub the oregano between your fingers, scatter it over the pizza and drizzle with olive oil.',
      'Bake on a low shelf for 5–6 minutes. Move the tray to the middle shelf for the rest of the bake.',
      pizzaFinish,
    ],
  },
  diavola: {
    ...pizza,
    amount: { impasto: '250 g', pomodoro: '80 g', mozzarella: '90 g', salame: '40 g', olio: '6 g', peperoncino: '1 pinch' },
    steps: [
      pizzaDough, pizzaPrep,
      'Drain the fior di latte and tear it into small pieces. Thinly slice the cured salame piccante. Crush the tomatoes and season lightly.',
      'Spread the tomato inside the rim and drizzle with oil. Bake on a low shelf for 5–6 minutes.',
      'Add the mozzarella and salami. Move the tray to the middle shelf. Watch for the edges of the salami to curl and finish with the chilli flakes.',
      pizzaFinish,
    ],
    sources: [source('Chefacademy · pizza alla diavola', 'https://chefacademy.it/ricette/pizza-napoletana-alla-diavola/'), forno],
  },
  ragu: {
    makes: 'Serves 6',
    amount: { pancetta: '150 g', soffritto: '180 g', manzo: '400 g', vino: '150 ml', passata: '200 g', tagliatelle: '600 g fresh' },
    pantry: '3 tbsp olive oil, 1 tbsp double tomato concentrate, hot light stock, salt and black pepper. For the soffritto, finely dice 60 g each of onion, carrot and celery.',
    steps: [
      'Finely chop the fresh pancetta. Let it render in the olive oil in a heavy pot. Add the onion, carrot and celery and soften slowly, stirring often.',
      'Raise the heat and add the beef. Break it up as you stir and give it room to brown. Pour in the wine and let it evaporate.',
      'Stir in the passata, tomato concentrate and a ladle of stock. Cover and simmer gently for 2–3 hours. Stir and top up with hot stock as needed. Cook the meat through to at least 71°C.',
      'Taste and season. The ragù should be thick enough to cling to a ribbon of pasta. Boil fresh egg tagliatelle in salted water until just tender. Drain and toss with the hot ragù.',
    ],
    sources: [source('Accademia Italiana della Cucina · 2023 ragù', 'https://www.accademiaitalianadellacucina.it/sites/default/files/CS_Deposito%20della%20rinnovata%20ricetta%20del%20rag%C3%B9%20alla%20bolognese_20_04_23.pdf'),
      source('FoodSafety.gov · cooking temperatures', 'https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures')],
  },
  pesto: {
    makes: 'Serves 4',
    amount: { aglio: '1 clove', pinoli: '30 g', basilico: '60 g leaves', parmigiano: '50 g', pecorino: '25 g', olio: '70 ml', trofie: '400 g fresh' },
    pantry: '3 g coarse sea salt, plus salt for cooking the pasta. Use tender basil leaves and Fiore Sardo for the sheep’s cheese.',
    steps: [
      'Wash the basil and gently pat the leaves dry. In a marble mortar, crush the peeled garlic and pine nuts into a smooth paste.',
      'Add a few leaves at a time with the coarse salt. Rotate the pestle against the side of the mortar, keeping the leaves cool.',
      'Work in the finely grated cheeses. Add extra-virgin olive oil in a thin stream, mixing until the paste is smooth and fragrant.',
      'Boil the trofie in salted water until al dente. Save a cup of the water, then drain. Toss with the pesto in a bowl off the heat. Loosen with a spoonful of the water if needed.',
    ],
    sources: [source('Genoa · World Pesto Championship', 'https://www.pestochampionship.it/la-ricetta-del-pesto-genovese-al-mortaio/')],
  },
  vongole: {
    makes: 'Serves 2',
    amount: { olio: '2 tbsp', aglio: '1 clove', peperoncino: '1 pinch', vongole: '500 g in shell', vino: '60 ml', spaghetti: '160 g', prezzemolo: '1 tbsp' },
    pantry: 'Lightly salted pasta water and fresh, cleaned clams from a seafood supplier. Scrub and rinse them. Discard cracked or open clams before cooking.',
    steps: [
      'Warm the olive oil with the peeled garlic and chilli. Add the white wine and bring to a vigorous steam.',
      'Add the cleaned clams and cover the pan. Steam for 4–9 minutes until fully cooked. Discard any clams that stay shut.',
      'Remove the cooked clams and keep them warm. Strain the pan juices through a fine, lined sieve to catch any sand. Return the juices to the pan.',
      'Boil the spaghetti in lightly salted water. Lift it out while still firm and finish cooking in the clam juices. Toss until glossy, then return the clams and finish with chopped parsley.',
    ],
    sources: [source('Il Cucchiaio d’Argento · spaghetti alle vongole', 'https://www.cucchiaio.it/ricetta/spaghetti-vongole/'), source('CDC · cooking shellfish', 'https://www.cdc.gov/vibrio/prevention/index.html')],
  },
  cannoli: {
    makes: '8 cannoli',
    amount: { scorza: '8 shells', ricotta: '400 g drained', zucchero: '140 g', cioccolato: '45 g', canditi: '8 strips', pistacchio: '25 g' },
    pantry: 'For the filling, choose sheep’s milk ricotta, icing sugar, small dark chocolate chips and candied orange peel. Use crisp, ready-fried shells or make the shells in the linked recipe.',
    steps: [
      'Drain the ricotta in the refrigerator until it holds its shape. Weigh out 400 g of the drained cheese.',
      'Mix in the icing sugar and press the sweetened ricotta through a fine sieve. Fold in the chocolate chips.',
      'Spoon the filling into a piping bag with an opening wide enough for the chips. Keep chilled at 4°C or below. Leave the shells dry and empty until serving.',
      'Pipe into each shell from both ends so the filling meets in the middle. Finish with strips of candied orange and chopped pistachios. Serve while the shells are crisp.',
    ],
    sources: [source('Il Cucchiaio d’Argento · shells and filling', 'https://www.cucchiaio.it/ricetta/cannoli-siciliani/'), fridge],
  },
  panettone: {
    makes: '1 large loaf',
    amount: { lievito_madre: '65 g', farina: '288 g', zucchero: '134 g', tuorli: '144 g', burro: '198 g', uvetta: '130 g', canditi: '90 g' },
    pantry: 'Two doughs, a strong flour (W350), 114 g water, 4 g salt, 1.8 g malt and 15 g honey scented with vanilla and orange and lemon zest. Prepare a 1 kg paper mould and cooling skewers.',
    steps: [
      'Start with a vigorous, refreshed stiff starter. For the first dough, mix it with the water and 230 g flour. Work in 71 g sugar, 52 g yolks, 0.5 g salt and 68 g soft butter in stages.',
      'Knead until elastic. Cover and leave warm overnight until the dough triples. Start the second mix only once it has risen fully.',
      'Knead in the remaining flour and malt. Work in the remaining sugar, yolks and salt, then the scented honey and 120 g soft butter. Add 10 g melted butter, raisins and diced citrus peel.',
      'Rest, round and place about 1.1 kg in the mould. Let it rise almost to the rim. Score the top and bake at 165°C for roughly 50–55 minutes, until the centre reaches 94°C.',
      'Skewer the base and suspend the loaf upside down to cool for 10 hours. See the full technique below for the mixing temperatures and proofing schedule.',
    ],
    sources: [source('Lievito Naturale · Giorilli’s two-dough method', 'https://www.lievitonaturale.org/dolci_panettone_Giorilli.php')],
  },
  tiramisu: {
    makes: 'Serves 6–8',
    amount: { caffe: '250 ml', tuorli: '6 yolks', zucchero: '250 g', mascarpone: '500 g', savoiardi: '30 biscuits', cacao: '2 tbsp' },
    pantry: 'Use pasteurised yolks for the uncooked cream. Have a shallow dish ready for dipping the biscuits and a sieve for the unsweetened cocoa.',
    steps: [
      'Brew strong coffee, pour it into a shallow dish and let it cool. Leave it unsweetened.',
      'Beat the pasteurised yolks with the sugar until thick and pale. Work in the mascarpone until the cream is smooth.',
      'Briefly dip 15 savoiardi in the coffee one at a time. Arrange them in a single layer. Spread half the cream over the biscuits.',
      'Repeat with the other 15 biscuits and the remaining cream. Smooth the top. Cover and chill for at least 4 hours at 4°C or below.',
      'Sift a fine layer of unsweetened cocoa over the top just before serving. This makes half the original restaurant batch of cream and biscuits.',
    ],
    sources: [source('Le Beccherie · original formula', 'https://www.lebeccherie.it/allegati/ricetta-storia-tiramisu-it.pdf'),
      source('Le Beccherie · technique', 'https://www.lebeccherietiramisu.it/ricetta-tiramisu-originale'), eggs, fridge],
  },
};
