/**
 * Il Menù boss patterns, one file per boss. ai.ts looks them up by `boss.pattern`
 * (lazily: these modules import ai.ts's helpers).
 */
import { CONTENDERS } from './cast';
import { contender } from './contender';
import type { Pattern } from '../ai';
import { aglio } from './b_aglio';
import { burro } from './b_burro';
import { bolognese } from './b_bolognese';
import { frullatore } from './b_frullatore';
import { grattugiato } from './b_grattugiato';
import { pepperoni } from './b_pepperoni';
import { cannolo } from './b_cannolo';
import { inzuppone } from './b_inzuppone';
import { panettone } from './b_panettone';

export const BOSS_PATTERNS: Record<string, Pattern> = {
  aglio, burro, bolognese, frullatore, grattugiato, pepperoni, cannolo, panettone, inzuppone,
  ...Object.fromEntries(CONTENDERS.map(c => [c.ingredient, contender])),
};

/** Projectile sprites these bosses fire (scripts/validate.mjs requires them). */
export const BOSS_PROJECTILES = [
  ...CONTENDERS.map(c => c.shot),
  'proj.e_clove', 'proj.e_butterpat', 'proj.e_meatball', 'proj.e_pesto', 'proj.e_cheese', 'proj.e_pepperoni',
  'proj.e_palm', 'proj.e_cream', 'proj.e_flake', 'proj.e_raisin', 'proj.e_caffe', 'proj.e_ketchup', 'proj.e_seed',
  'proj.e_linguetta', 'proj.e_viral', 'proj.e_scarica',
];
