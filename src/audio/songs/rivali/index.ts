/** The original battle themes are keyed by actor so a returning rival
 * keeps the same musical identity across dishes and tastings. */
import { microonde } from './microonde';
import { ketchup } from './ketchup';
import { influencer } from './influencer';
import { alfredo } from './alfredo';

export const RIVAL_SONGS = {
  b_microonde: microonde,
  b_ketchup: ketchup,
  b_influencer: influencer,
  b_alfredo: alfredo,
};
export type RivalMusicId = keyof typeof RIVAL_SONGS;
