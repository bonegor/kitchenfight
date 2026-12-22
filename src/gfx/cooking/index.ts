import type { Sequence } from './studio';
import { boil, butterToss, cacio, cacioWater, carbonara, cheeseRibbons, eggCheese, eggPepper, onButter, whiskEggs } from './pasta';
import { bowl, pan } from './vessels';
import { pesto } from './pesto';
import { vongole } from './vongole';
import { margherita, marinara, diavola } from './pizza';
import { tiramisu } from './tiramisu';
import { cannoli } from './cannoli';
import { panettone } from './panettone';
import { caprese, gricia, saltimbocca } from './romano';
import { lasagne, norma, risotto } from './milano';
import { affogato, granita, zabaione, baci } from './mignon';
import { mill } from './ingredients';
import { renderGuanciale, pomodoro, amatriciana, ragu } from './sugo';

export const FILMS: Record<string, Sequence> = {
  caprese, gricia, saltimbocca, lasagne, norma, risotto,
  affogato, granita, zabaione, baci,
  pomodoro,
  carbonara: {
    guanciale: renderGuanciale,
    tuorli: (c, t) => bowl(c, () => whiskEggs(c, t, undefined, undefined, true)),
    pecorino: eggCheese,
    pepe: eggPepper,
    spaghetti: carbonara,
  },
  alfredo: { fettuccine: (c, t) => boil(c, t, 'ribbon'), burro: onButter, parmigiano: cheeseRibbons, acqua: butterToss },
  amatriciana,
  margherita,
  marinara,
  diavola,
  ragu,
  pesto,
  vongole,
  cannoli,
  panettone,
  tiramisu,
  cacioepepe: {
    tonnarelli: (c, t) => boil(c, t, 'tonnarelli'),
    pepe: (c, t) => pan(c, t, () => mill(c, t, [117, 96])),
    acqua: cacioWater,
    pecorino: cacio,
  },
};
