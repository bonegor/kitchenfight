/**
 * The same villain can make a different mistake at each stove. Each entry
 * pairs its boast with a short correction from this recipe, plus the enemies
 * it can call when it visits more than one dish. Unique bosses can still
 * choreograph their own reinforcements, e.g. garlic courtiers or cashews.
 */
interface Encounter {
  taunt: string;
  lesson: string;
  crew: [enemy: string, count: number][];
}

function duel(taunt: string, lesson: string, ...crew: Encounter['crew']): Encounter {
  return { taunt, lesson, crew };
}

export const ENCOUNTERS: Record<string, Record<string, Encounter>> = {
  pomodoro: {
    b_scatolone: duel('Spaghetti in a tin. Just pull the tab!', 'Cook the spaghetti al dente and finish it in the pan.', ['spezzato', 5], ['forbici', 1]),
    b_microonde: duel('DING! Tomato sauce in ten seconds!', 'Simmer the crushed tomatoes until the sauce thickens.', ['scotta', 3], ['polpetta', 2]),
    b_ketchup: duel('Why simmer? Just squeeze!', 'Tomatoes, garlic, olive oil and a last handful of basil.'),
  },
  carbonara: {
    b_influencer: duel('One pan! Throw the eggs in first!', 'Toss the hot pasta with the eggs off the heat.', ['piselli', 3], ['bacon', 2], ['panna', 1]),
    b_alfredo: duel('A jar of white sauce fixes everything!', 'Whisk yolks with Pecorino and freshly ground pepper.', ['panna', 3], ['pollo', 2]),
    b_panna: duel('Carbonara needs CREAM!', 'Yolks, cheese and a splash of pasta water make it creamy.', ['panna', 4], ['cipolla', 1]),
  },
  alfredo: {
    b_microonde: duel('Nuke the whole bowl until it bubbles!', 'Lift the hot ribbons straight onto soft butter.', ['alfredo', 2], ['pollo', 3]),
    b_panna: duel('Alfredo needs CREAM!', 'Starchy water helps the butter and cheese bind.', ['panna', 4], ['alfredo', 1]),
    b_alfredo: duel('My secret? Twist off the lid!', 'Toss fettuccine with butter and Parmigiano until glossy.', ['panna', 3], ['pollo', 2]),
  },
  amatriciana: {
    b_scatolone: duel('Chop the bucatini to fit the tin!', 'Keep the bucatini long and finish them in the sauce.', ['spezzato', 5], ['bacon', 1]),
    b_influencer: duel('Viral Amatriciana! Start with an onion!', 'Render the guanciale first. Its fat flavours the sauce.', ['bacon', 2], ['cipolla', 1], ['scotta_mini', 3]),
    b_aglio: duel('Solo uno spicchio… in camicia!', 'In our Amatrice pan the guanciale takes the lead.'),
  },
  cacioepepe: {
    b_influencer: duel('Life hack! Boil the cheese!', 'Mix Pecorino with lukewarm water to keep it smooth.', ['parmesan', 2], ['scotta_mini', 2], ['olio', 2]),
    b_alfredo: duel('Add a generous splash of cream!', 'Toss the pasta with Pecorino off the heat.', ['panna', 3], ['parmesan', 2]),
    b_burro: duel('Un pochino di burro, per la cremosità!', 'Pecorino and starchy pasta water make the sauce.'),
  },
  margherita: {
    b_ketchup: duel('One big spiral of ketchup!', 'Spread crushed raw tomatoes inside the rim.'),
    b_deepdish: duel('Five centimetres of crust!', 'Stretch the centre thin by hand. Keep the rim puffy.', ['hawaiana', 3], ['cheddar', 2]),
    b_ananas: duel('Pineapple belongs on every pizza!', 'For Margherita, top the tomato with mozzarella and basil.', ['ananas', 2], ['hawaiana', 3]),
  },
  marinara: {
    b_grattugiato: duel('Formaggio sulla Marinara? Abbondante!', 'Marinara gets its punch from garlic and oregano.'),
    b_campanile: duel('DONG! Time to add the seafood!', 'Top Marinara with tomato, garlic, oregano and olive oil.', ['vongola', 3], ['gamberi', 3]),
    b_deepdish: duel('Stuff the crust with cheese!', 'Keep the rim airy. Drizzle olive oil over the tomatoes.', ['filante', 3], ['cheddar', 2]),
  },
  diavola: {
    b_deepdish: duel('Smother it in cheddar!', 'Tear mozzarella into small pieces and scatter them.', ['cheddar', 3], ['bbq', 2]),
    b_ananas: duel('Too spicy? Have some pineapple!', 'Let the hot salami curl at the edges in the oven.', ['ananas', 2], ['ananas_pezzo', 3]),
    b_pepperoni: duel('Pepperoni! Or did I say peperoni?', 'Peperoni are peppers. Ask for salame piccante.'),
  },
  ragu: {
    b_scatolone: duel('Open my tin of spaghetti bolognese!', 'Toss the sauce with ribbons of fresh egg pasta.', ['bacon', 3], ['polpetta', 1]),
    b_microonde: duel('DING! Slow cooking is over!', 'After browning the beef, give the ragù hours to simmer.', ['timer', 1], ['polpetta', 2]),
    b_bolognese: duel('Io esisto! I EXIST!', 'Broad tagliatelle hold the coarse meat sauce.'),
  },
  pesto: {
    b_burro: duel('Melt me over the basil!', 'Loosen the paste with a thin stream of olive oil.'),
    b_influencer: duel('One pan! Fry all that basil!', 'Grind a few leaves at a time and keep them cool.', ['anacardo', 4], ['panna', 1], ['lama', 1]),
    b_frullatore: duel('Pesto in trenta secondi! Anacardi e panna!', 'Pound pine nuts and garlic in a mortar before the basil.'),
  },
  vongole: {
    b_burro: duel('Clams swimming in butter!', 'Perfume olive oil with garlic over low heat.'),
    b_panna: duel('Clams need CREAM!', 'Strain the clam juices and finish the spaghetti in them.', ['panna', 4], ['burro', 2]),
    b_grattugiato: duel('Formaggio sulle vongole? Abbondante!', 'Finish with parsley so you can still taste the clams.'),
  },
  cannoli: {
    b_panna: duel('Cannoli need WHIPPED CREAM!', 'Drain and sieve sweetened sheep’s ricotta.', ['panna', 4], ['sfoglia', 2]),
    b_campanile: duel('Fill them at dawn, sell them at dusk!', 'Fill the shells at the last moment to keep the crunch.', ['ammuddato', 3], ['sfoglia', 3]),
    b_cannolo: duel('Puff pastry. Nobody will notice!', 'Wrap thin dough around tubes and fry the shells crisp.'),
  },
  panettone: {
    b_scatolone: duel('More preservatives! It will last for years!', 'Give the first dough time to rise with a lively starter.', ['lievito', 6], ['conservante', 1]),
    b_influencer: duel('Swap the butter for margarine!', 'Knead in soft butter in stages.', ['lievito', 4], ['margarina', 2], ['palma', 1]),
    b_panettone: duel('Panettone in due ore! Chi vuole aspettare?', 'Refresh the lievito madre and let the dough rise slowly.'),
  },
  tiramisu: {
    b_panna: duel('Whipped cream makes it lighter!', 'For the Treviso recipe, beat yolks, sugar and mascarpone.', ['panna', 3], ['albume', 5]),
    b_campanile: duel('Five more minutes in the coffee!', 'A quick dip leaves enough structure for two layers.', ['inzuppato', 4], ['liquore', 2]),
    b_inzuppone: duel('Una piscina di caffè per i miei savoiardi!', 'Cool the coffee and dip each savoiardo briefly.'),
  },
  // An encore made of all the dishes. No invented recipe for a shopping mall.
  foodcourt: {
    b_campanile: duel('DONG! Breakfast all day!', 'Save the coffee for a quick dip in the Treviso dessert.', ['cappuccino', 4], ['frappe', 2]),
    b_influencer: duel('Every recipe! One pan!', 'Follow the ingredient badges to rescue the pantry.', ['pastachips', 2], ['frappe', 2], ['smartphone', 2]),
    b_fusione: duel('Pineapple-ketchup-cream carbonara PIZZA!', 'Keep the recipes straight and clear the food court.', ['ananas', 2], ['panna', 2], ['pollo', 2]),
  },
};

/** Half health. The corresponding change in costume is visible with speech off. */
export const SECOND_ACT: Record<string, string> = {
  b_scatolone: 'Salta il coperchio!',
  b_microonde: 'Altri sette secondi!',
  b_ketchup: 'Il mio cilindro!',
  b_influencer: 'Il mio schermo!',
  b_alfredo: 'Giù le mani dalla corona!',
  b_panna: 'È scoppiato il cartone!',
  b_aglio: 'Via la buccia!',
  b_burro: 'Mi sciolgo!',
  b_deepdish: 'Ancora più formaggio!',
  b_ananas: 'Secondo round!',
  b_grattugiato: 'Nevica formaggio!',
  b_campanile: 'È già mezzogiorno?!',
  b_pepperoni: 'Ancora un giro!',
  b_bolognese: 'Mi sto sfilacciando!',
  b_frullatore: 'A tutta lama!',
  b_cannolo: 'Troppa pressione!',
  b_panettone: 'Addio, fiocco!',
  b_inzuppone: 'Doppio espresso!',
  b_fusione: 'Tutto insieme!',
};

/** A single readable tactic for the pause screen. */
export const BOSS_TACTICS: Record<string, string> = {
  b_scatolone: 'Sidestep the can. Its dashed lane can turn.',
  b_microonde: 'Look for clear ground between the red circles.',
  b_ketchup: 'Circle the spray. Step sideways when the Baron charges.',
  b_influencer: 'Keep moving across the aimed stream after the flash.',
  b_alfredo: 'Leave the landing circle before the jar comes down.',
  b_panna: 'Keep a path open between the puddles for the next leap.',
  b_aglio: 'Watch the sceptre. Move across the fans of cloves.',
  b_burro: 'Step out of the sliding lane and steer clear of the pats.',
  b_deepdish: 'Sidestep the slam. More circles follow in waves.',
  b_ananas: 'Keep moving when seeds rain down on your last position.',
  b_grattugiato: 'Leave the marked cone sideways before the cheese flies.',
  b_campanile: 'Find a gap in the foam. Save room to dodge a dash.',
  b_pepperoni: 'Leave the lane. Watch for a return roll in round two.',
  b_bolognese: 'Step back into the first lanes as the second set lights up.',
  b_frullatore: 'Pull away when the green rings start contracting.',
  b_cannolo: 'Get outside the marked cone before the bursts of cream.',
  b_panettone: 'Dodge each fan of raisins. Step out from under the flip.',
  b_inzuppone: 'Pass through the gap in the coffee ring. Watch for a second pour.',
  b_fusione: 'Weave through the spiral and leave room for a leap.',
};
