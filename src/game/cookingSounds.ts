import type { IngredientCategory, IngredientDef } from './recipes';
import type { PrepSound } from '../audio/audio';

const BY_CATEGORY: Record<IngredientCategory, PrepSound> = {
  pasta: 'prep_boil',
  rice: 'prep_pan',
  tomato: 'prep_pour',
  oil: 'prep_pour',
  aroma: 'prep_chop',
  herb: 'prep_scatter',
  meat: 'prep_pan',
  egg: 'prep_whisk',
  cheese: 'prep_grate',
  spice: 'prep_grind',
  fat: 'prep_whisk',
  water: 'prep_pour',
  wine: 'prep_pour',
  veg: 'prep_chop',
  nut: 'prep_grind',
  sea: 'prep_boil',
  dough: 'prep_dough',
  sweet: 'prep_scatter',
  fruit: 'prep_scatter',
  leaven: 'prep_dough',
  coffee: 'prep_coffee',
};

const BY_INGREDIENT: Partial<Record<string, PrepSound>> = {
  crudo: 'prep_chop',
  limone: 'prep_pour',
  sfoglia_verde: 'prep_boil',
  sugo: 'prep_pour',
  besciamella: 'prep_pour',
  zafferano: 'prep_scatter',
  gelato: 'prep_whisk',
  fondente: 'prep_pour',
  midollo: 'prep_pan',
  origano: 'prep_scatter',
  salame: 'prep_chop',
  aglio: 'prep_chop',
  peperoncino: 'prep_chop',
  prezzemolo: 'prep_chop',
  mozzarella: 'prep_chop',
  canditi: 'prep_chop',
  ricotta: 'prep_whisk',
  mascarpone: 'prep_whisk',
  savoiardi: 'prep_pour',
  cacao: 'prep_scatter',
  farina: 'prep_scatter',
  scorza: 'prep_scatter',
  passata: 'prep_pour',
};

/** Play the action for this ingredient in this kitchen. For example, basil
 * is torn over the spaghetti but crushed with a pestle in Genoa. */
export function prepSound(dish: string, ingredient: IngredientDef): PrepSound {
  const { id, category } = ingredient;
  if (dish === 'caprese' && id === 'pomodoro') return 'prep_chop';
  if (dish === 'granita' && id === 'zucchero') return 'prep_whisk';
  if (dish === 'baci' && id === 'burro') return 'prep_dough';
  if (dish === 'norma' && id === 'olio') return 'prep_pan';
  if (dish === 'saltimbocca' && (id === 'burro' || id === 'olio')) return 'prep_pan';
  if (dish === 'zabaione' && id === 'zucchero') return 'prep_whisk';
  if (dish === 'pesto' && (id === 'basilico' || id === 'aglio')) return 'prep_grind';
  if ((dish === 'pomodoro' || dish === 'vongole') && (id === 'olio' || id === 'aglio')) return 'prep_pan';
  if (dish === 'diavola' && id === 'peperoncino') return 'prep_scatter';
  if (dish === 'tiramisu' && id === 'zucchero') return 'prep_whisk';
  if (dish === 'panettone' && id === 'burro') return 'prep_dough';
  return BY_INGREDIENT[id] ?? BY_CATEGORY[category];
}
