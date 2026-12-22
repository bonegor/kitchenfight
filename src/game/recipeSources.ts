/**
 * Reading links shared by the kitchen sheets and rival entries of the
 * original fourteen orders. The recipe and the comparison are always
 * separate publications. A comparison can be another dish entirely.
 * See docs/ORDERS.md for the distinctions. The ten new orders carry
 * both references with their ingredient lists in specials.ts.
 */
import type { RecipeSource } from './recipes';

export const HOUSE = {
  pomodoro: {
    name: 'Il Cucchiaio d’Argento · spaghetti al pomodoro',
    url: 'https://www.cucchiaio.it/ricetta/spaghetti-al-pomodoro/',
    lang: 'it',
  },
  carbonara: {
    name: 'Chef Gabriele · Spaghetti alla carbonara',
    url: 'https://blog.giallozafferano.it/chefgabriele1/spaghetti-alla-carbonara/',
    lang: 'it',
  },
  alfredo: { name: 'Alfredo alla Scrofa · the tableside toss', url: 'https://alfredoallascrofa.com/fettuccine/', lang: 'it' },
  amatriciana: {
    name: 'Amatriciana tradizionale · Specification',
    url: 'https://elezioni2020.regione.veneto.it/documents/10701/3259398/disciplinare_amatriciana_tradizionale_stg.pdf/63e210c6-6444-4ed9-8629-4fc20cab7345',
    lang: 'it',
  },
  cacioepepe: { name: 'Il Cucchiaio d’Argento · cacio e pepe', url: 'https://www.cucchiaio.it/ricetta/cacio-e-pepe/', lang: 'it' },
  napoli: {
    name: 'AVPN · Neapolitan pizza',
    url: 'https://www.pizzanapoletana.org/public/pdf/Disciplinare_AVPN_2022_en.pdf#page=11',
    lang: 'en',
  },
  diavola: {
    name: 'Chefacademy · pizza alla diavola',
    url: 'https://chefacademy.it/ricette/pizza-napoletana-alla-diavola/',
    lang: 'it',
  },
  ragu: {
    name: 'Accademia Italiana della Cucina · 2023 ragù',
    url: 'https://www.accademiaitalianadellacucina.it/sites/default/files/CS_Deposito%20della%20rinnovata%20ricetta%20del%20rag%C3%B9%20alla%20bolognese_20_04_23.pdf',
    lang: 'it',
  },
  pesto: {
    name: 'Genoa · World Pesto Championship',
    url: 'https://www.pestochampionship.it/la-ricetta-del-pesto-genovese-al-mortaio/',
    lang: 'it',
  },
  vongole: {
    name: 'La Cucina Italiana · Spaghetti alle vongole',
    url: 'https://www.lacucinaitaliana.it/ricetta/primi/gli-spaghetti-con-le-vongole/',
    lang: 'it',
  },
  cannoli: {
    name: 'Il Cucchiaio d’Argento · shells and filling',
    url: 'https://www.cucchiaio.it/ricetta/cannoli-siciliani/',
    lang: 'it',
  },
  panettone: {
    name: 'Lievito Naturale · Giorilli’s two-dough method',
    url: 'https://www.lievitonaturale.org/dolci_panettone_Giorilli.php',
    lang: 'it',
  },
  tiramisu: {
    name: 'Le Beccherie · original formula',
    url: 'https://www.lebeccherie.it/allegati/ricetta-storia-tiramisu-it.pdf',
    lang: 'it',
  },
} satisfies Record<string, RecipeSource>;

export const EXAMPLES = {
  napolitan: { name: 'Just One Cookbook · Napolitan', url: 'https://www.justonecookbook.com/ketchup-spaghetti-recipe/', lang: 'en' },
  meatballs: {
    name: 'Lidia Bastianich · Spaghetti and meatballs',
    url: 'https://lidiasitaly.com/recipes/spaghetti-and-meatballs-2/',
    lang: 'en',
  },
  pomodoroChicken: {
    name: 'Marlene Koch · Chicken pomodoro',
    url: 'https://marlenekoch.com/pasta-chicken-fresh-pomodoro-sauce/',
    lang: 'en',
  },
  garlicCream: {
    name: 'Schwartz · Carbonara with double cream',
    url: 'https://www.schwartz.co.uk/blogs/recipes/garlic-italian-carbonara',
    lang: 'en',
  },
  ramsay: {
    name: 'Gordon Ramsay · Ten-minute carbonara',
    url: 'https://www.gordonramsay.com/gr/recipes/gordons-carbonara-in-under-10-minutes/',
    lang: 'en',
  },
  chickenPea: {
    name: 'Leggo’s · Chicken and pea carbonara',
    url: 'https://leggos.co.nz/recipe/chicken-and-pea-carbonara/2549',
    lang: 'en',
  },
  hamButter: { name: 'DVO · Spaghetti carbonara', url: 'https://www.dvo.com/recipe_pages/hof/Spaghetti_Carbonara.php', lang: 'en' },
  shrimp: { name: 'The Kitchn · Shrimp Alfredo', url: 'https://www.thekitchn.com/shrimp-alfredo-22943660', lang: 'en' },
  broccoli: {
    name: 'Betty Crocker · Chicken broccoli Alfredo',
    url: 'https://www.bettycrocker.com/recipes/chicken-broccoli-alfredo/acc6f2db-a150-4b3e-abbf-4a58c00184cd',
    lang: 'en',
  },
  shaker: {
    name: 'Common Sense Home · Shaker cheese test',
    url: 'https://commonsensehome.com/easy-homemade-alfredo-sauce/',
    lang: 'en',
  },
  pancetta: {
    name: 'Share the Pasta · Spaghetti amatriciana',
    url: 'https://sharethepasta.org/recipes/classic-spaghetti-amatriciana/',
    lang: 'en',
  },
  butter: { name: 'Bon Appétit · Cacio e pepe', url: 'https://www.bonappetit.com/recipe/cacio-e-pepe', lang: 'en' },
  cream: { name: 'James Beard Foundation · Cacio e pepe', url: 'https://www.jamesbeard.org/recipes/cacio-e-pepe', lang: 'en' },
  parmesan: { name: 'Damn Delicious · Cacio e pepe', url: 'https://damndelicious.net/2017/10/24/cacio-e-pepe/', lang: 'en' },
  sorbillo: {
    name: 'Gambero Rosso · Gino Sorbillo',
    url: 'https://www.gamberorosso.it/rubriche/interviste/gino-sorbillo-pizza-ananas-pizza-ketchup-intervista/',
    lang: 'it',
  },
  hawaiian: { name: 'Sally’s Baking · Hawaiian pizza', url: 'https://sallysbakingaddiction.com/hawaiian-pizza/', lang: 'en' },
  barbecue: { name: 'Simply Stacie · BBQ chicken pizza', url: 'https://www.simplystacie.net/bbq-chicken-pizza/', lang: 'en' },
  peppers: {
    name: 'Tyson · Pepperoni and peppers',
    url: 'https://www.tysonfoodservice.com/recipes/by-meal-type/pepperoni-and-peppers-pizza-recipe',
    lang: 'en',
  },
  threeCheese: {
    name: 'Millie’s · Three-cheese pizza',
    url: 'https://milliessippingbroth.com/blogs/recipes/three-cheese-tomato-and-onion-pizza-with-spicy-marinara-sauce',
    lang: 'en',
  },
  prawns: {
    name: 'Australian Sports Commission · Seafood pizza',
    url: 'https://www.ausport.gov.au/nutrition/recipes/seafood_pizza',
    lang: 'en',
  },
  clams: { name: 'Forno Bravo · White clam pizza', url: 'https://www.fornobravo.com/blog/recipe/white-clam-pizza/', lang: 'en' },
  pineapple: {
    name: 'Emily Bites · Pepperoni and pineapple',
    url: 'https://emilybites.com/2011/06/pepperoni-pineapple-pizza.html',
    lang: 'en',
  },
  bolognese: { name: 'Irish Beef · Spaghetti Bolognese', url: 'https://www.irishbeef.co.uk/recipe/spaghetti-bolognese/', lang: 'en' },
  creamRagu: {
    name: 'Plays Well With Butter · Bolognese',
    url: 'https://playswellwithbutter.com/bolognese-sauce-recipe/',
    lang: 'en',
  },
  meatballTagliatelle: {
    name: 'Diego Bongiovanni · Tagliatelle con polpettine',
    url: 'https://www.cucinaintv.it/prova-del-cuoco-tagliatelle-polpettine-al-sugo-ricetta-bongiovanni/',
    lang: 'it',
  },
  creamPesto: {
    name: 'RicettaSprint · Pasta al pesto con panna',
    url: 'https://www.ricettasprint.it/pasta-pesto-panna-primo-magnifico/',
    lang: 'it',
  },
  jar: {
    name: 'Barilla · Pesto alla genovese',
    url: 'https://www.barilla.com/it-it/prodotti/pesti/pesti/pesto-alla-genovese',
    lang: 'it',
  },
  mortar: {
    name: 'La Cucina Italiana · Early pesto recipes',
    url: 'https://www.lacucinaitaliana.it/news/in-primo-piano/pesto-ricetta-origini-benvenuti-nella-repubblica-del-pesto/',
    lang: 'it',
  },
  cheddar: { name: 'Somebody Feed Seb · Cheddar pesto', url: 'https://somebodyfeedseb.com/pesto/', lang: 'en' },
  clamSauce: {
    name: 'Progresso · Creamy clam sauce',
    url: 'https://www.progresso.com/recipes/linguine-in-creamy-clam-sauce/cc7da2ad-a063-406f-abd8-992515214393',
    lang: 'en',
  },
  whiteClam: {
    name: 'Epicurious · White clam sauce',
    url: 'https://www.epicurious.com/recipes/food/views/linguine-with-white-clam-sauce-529',
    lang: 'en',
  },
  whipped: { name: 'Afelia’s Kitchen · Cannoli', url: 'https://afeliaskitchen.com/afelias-cannoli/', lang: 'en' },
  horns: {
    name: 'Cookist · Puff pastry cream horns',
    url: 'https://www.cookist.com/puff-pastry-cream-horns-a-sweet-treat-for-the-whole-family/',
    lang: 'en',
  },
  candy: {
    name: 'David Venable · Candy cane cannoli',
    url: 'https://www.hallmarkchannel.com/home-and-family/recipes/david-venable-candy-cane-cannolis',
    lang: 'en',
  },
  vegan: {
    name: 'Enza Arena · Vegan panettone',
    url: 'https://newsicilia.it/sicilia/ricette/panettone-per-vegani-e-vegetariani-la-ricetta-della-chef-enza-arena-ingredienti-e-procediment/627686/',
    lang: 'it',
  },
  gianduia: { name: 'Bistefani · Gianduia filling', url: 'https://www.bistefani.it/panettone-gianduia', lang: 'it' },
  yeast: { name: 'Il Cucchiaio d’Argento · Baker’s yeast', url: 'https://www.cucchiaio.it/ricetta/ricetta-panettone/', lang: 'it' },
  maxi: {
    name: 'Balocco · Chocolate filling',
    url: 'https://www.balocco.it/en/products/christmas/maxiciok-line/maxiciok-panettone',
    lang: 'en',
  },
  tiramisu: { name: 'Epicurious · Tiramisù', url: 'https://www.epicurious.com/recipes/food/views/tiramisu', lang: 'en' },
  whites: {
    name: 'Esplosione di gusto · Tiramisù',
    url: 'https://blog.giallozafferano.it/esplosionedigusto/ricetta-tiramisu-ricetta-tradizionale/',
    lang: 'it',
  },
  butteryClams: {
    name: 'Gourmet Traveller · Clams with butter',
    url: 'https://www.gourmettraveller.com.au/recipe/chefs-recipes/spaghetti-with-clams-and-butter-8235/',
    lang: 'en',
  },
  coffeeLiqueur: {
    name: 'Tastes Better From Scratch · Tiramisù',
    url: 'https://tastesbetterfromscratch.com/easy-tiramisu/',
    lang: 'en',
  },
} satisfies Record<string, RecipeSource>;
