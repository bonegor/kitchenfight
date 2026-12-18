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
};
export type RivalMusicId = keyof typeof RIVAL_SONGS;
