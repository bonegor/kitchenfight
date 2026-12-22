/** Imports every art module (they self-register sprites / stage envs). */
import './hero';
import './extra';
import './chefs';
import './enemies_a';
import './enemies_b';
import './bosses_a';
import './bosses_b';
import './items';
import './projectiles';
import './fx';
import './auras';
import './trails';
import './cucina';
import './env_common';
import './env_kitchen';
import './env_trattoria';
import './env_streets';
import './env_foodcourt';
// Il Menù art (each file fills in its own sprites; see the contract in its header)
import './recipes_enemies_a';
import './recipes_enemies_b';
import './recipes_bosses_a';
import './recipes_bosses_b';
import './recipes_ingredients';
import './recipes_dishes';
import './market';
import './specialPlates';
import './bancarella';
import './capri';
import './ribalta';
import './carnevale';
import './milano';
import './dopocena';
import './salvo';
import './recipes_enemies_c';
import './recipes_bosses_c';
import './treviso';
import './technique';
import './stations';
import './botteghe';
import './carrelli';
import './servizio';
import './pavements';
import './spills';
// MUST stay last: stand-ins for every Il Menù sprite no module above has defined yet
import './placeholders';

export { STAGE_ENVS, registerStageEnv } from '../stageenv';
