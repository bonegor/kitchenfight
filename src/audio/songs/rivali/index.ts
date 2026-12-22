/** The original battle themes are keyed by actor so a returning rival
 * keeps the same musical identity across dishes and tastings. */
import { microonde } from './microonde';
import { ketchup } from './ketchup';
import { influencer } from './influencer';
import { alfredo } from './alfredo';
import { panna } from './panna';
import { aglio } from './aglio';
import { burro } from './burro';
import { deepdish } from './deepdish';
import { ananas } from './ananas';
import { campanile } from './campanile';
import { grattugiato } from './grattugiato';
import { pepperoni } from './pepperoni';
import { bolognese } from './bolognese';
import { frullatore } from './frullatore';
import { cannolo } from './cannolo';
import { panettone } from './panettone';
import { inzuppone } from './inzuppone';

import { cipolla } from './cipolla';
import { avocado } from './avocado';
import { glassa } from './glassa';
import { bacon } from './bacon';

import { pollo } from './pollo';
import { zucchina } from './zucchina';
import { bocconcino } from './bocconcino';
import { ricotta_fresca } from './ricotta_fresca';

import { polpetta } from './polpetta';
import { piselli } from './piselli';
import { funghi } from './funghi';
import { curcuma } from './curcuma';

import { nocciola } from './nocciola';
import { limoncello } from './limoncello';
import { albume } from './albume';
import { spalma } from './spalma';

export const RIVAL_SONGS = {
  b_microonde: microonde,
  b_ketchup: ketchup,
  b_influencer: influencer,
  b_alfredo: alfredo,
  b_panna: panna,
  b_aglio: aglio,
  b_burro: burro,
  b_deepdish: deepdish,
  b_ananas: ananas,
  b_campanile: campanile,
  b_grattugiato: grattugiato,
  b_pepperoni: pepperoni,
  b_bolognese: bolognese,
  b_frullatore: frullatore,
  b_cannolo: cannolo,
  b_panettone: panettone,
  b_inzuppone: inzuppone,
  b_cipolla: cipolla,
  b_avocado: avocado,
  b_glassa: glassa,
  b_bacon: bacon,
  b_pollo: pollo,
  b_zucchina: zucchina,
  b_bocconcino: bocconcino,
  b_ricotta_fresca: ricotta_fresca,
  b_polpetta: polpetta,
  b_piselli: piselli,
  b_funghi: funghi,
  b_curcuma: curcuma,
  b_nocciola: nocciola,
  b_limoncello: limoncello,
  b_albume: albume,
  b_spalma: spalma,
};
export type RivalMusicId = keyof typeof RIVAL_SONGS;
