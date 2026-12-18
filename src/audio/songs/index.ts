/** Registry of all music tracks. */
import type { MusicId } from '../audio';
import type { SongDef } from '../sequencer';
import { RIVAL_SONGS, type RivalMusicId } from './rivali';
import { title } from './title';
import { menu } from './menu';
import { pomodoro } from './pomodoro';
import { dolci } from './dolci';
import { romano } from './romano';
import { mare } from './mare';
import { alfredo } from './alfredo';
import { amatriciana } from './amatriciana';
import { cacioepepe } from './cacioepepe';
import { margherita } from './margherita';
import { marinara } from './marinara';
import { diavola } from './diavola';
import { ragu } from './ragu';
import { pesto } from './pesto';
import { cannoli } from './cannoli';
import { panettone } from './panettone';
import { kitchen } from './kitchen';
import { trattoria } from './trattoria';
import { streets } from './streets';
import { foodcourt } from './foodcourt';
import { boss } from './boss';
import { finalboss } from './finalboss';
import { victory } from './victory';
import { gameover } from './gameover';
import { tavola } from './tavola';

export const SONGS: Record<MusicId, SongDef> = {
  title,
  menu,
  pomodoro,
  dolci,
  romano,
  mare,
  alfredo,
  amatriciana,
  cacioepepe,
  margherita,
  marinara,
  diavola,
  ragu,
  pesto,
  cannoli,
  panettone,
  kitchen,
  trattoria,
  streets,
  foodcourt,
  boss,
  ...RIVAL_SONGS,
  finalboss,
  victory,
  gameover,
  tavola,
};

export function battleScore(enemy: string, final: boolean): MusicId {
  if (Object.hasOwn(RIVAL_SONGS, enemy)) return enemy as RivalMusicId;
  return final ? 'finalboss' : 'boss';
}
