/**
 * AUDIO — public API used by the game. (Implementation lives in src/audio/*.)
 *
 * Built on the Web Audio API:
 *   - music: arranged tracks (src/audio/songs) rendered offline in a worker into loopable buffers, played
 *            on recorded instrument samples (src/audio/assets/inst, see docs/credits/music-samples.md)
 *            with synthesized instruments as the fallback
 *   - sfx:   recorded MP3 variants (src/audio/assets/sfx, see docs/credits/sfx.md) layered with
 *            synthesized sounds, which are also the fallback; voice-limited and rate-limited
 *   - voice: short synthesized speech for the speech bubbles
 *
 * The game calls ONLY what is exported here.
 */

import type { EvolutionSound } from './evolved';
import type { RivalMusicId } from './songs/rivali';

export type MusicId =
  | RivalMusicId
  | 'caprese' | 'gricia' | 'saltimbocca' | 'lasagne' | 'risotto' | 'norma'
  | 'affogato' | 'granita' | 'zabaione' | 'baci'
  | 'title' // title screen theme (catchy main theme)
  | 'menu' // shops / character select / collection (relaxed trattoria waltz)
  | 'pomodoro' // Sugo in fuga
  | 'dolci' // L’ultimo caffè
  | 'romano' // Fuori dal fuoco
  | 'mare' // Vento di mare
  | 'alfredo' // Nastro di seta
  | 'amatriciana' // La padella rossa
  | 'cacioepepe' // Tre grani di pepe
  | 'margherita' // Sotto il Vesuvio
  | 'marinara' // Origano al sole
  | 'diavola' // Rosso vivo
  | 'ragu' // Quattro ore a Bologna
  | 'pesto' // Verde mortaio
  | 'cannoli' // Festa di ricotta
  | 'panettone' // La notte dei canditi
  | 'kitchen' // La Cucina
  | 'trattoria' // La Trattoria
  | 'streets' // I Vicoli di Napoli
  | 'foodcourt' // La Food Court
  | 'boss' // Lo Scatolone
  | 'finalboss' // Il Mostro della Fusione
  | 'tavola' // A tavola! · Giro d’Italia
  | 'victory' // victory (short, may loop softly)
  | 'gameover'; // defeat (short, sad-comic)

export type PrepSound =
  | 'prep_chop' | 'prep_pan' | 'prep_pour' | 'prep_boil' | 'prep_whisk'
  | 'prep_grind' | 'prep_dough' | 'prep_grate' | 'prep_scatter' | 'prep_coffee';

export type SfxId =
  | EvolutionSound
  | PrepSound
  // UI
  | 'ui_hover' | 'ui_click' | 'ui_back' | 'ui_confirm' | 'ui_buy' | 'ui_error' | 'ui_unlock' | 'ui_tick'
  // progression
  | 'levelup' | 'chest_drop' | 'chest_open' | 'chest_reward' | 'evolution' | 'new_weapon'
  // cooking
  | 'ingredient' | 'servizio' | 'recipe_complete'
  // pickups
  | 'pickup_xp' | 'pickup_coin' | 'pickup_heal' | 'pickup_bell' | 'pickup_spumante' | 'pickup_gelato'
  // player
  | 'player_hurt' | 'player_death' | 'player_revive' | 'low_hp'
  // enemies
  | 'hit' | 'hit_crit' | 'enemy_death' | 'enemy_death_big' | 'enemy_shoot' | 'enemy_dash' | 'enemy_split'
  | 'elite_spawn' | 'enemy_fuse' | 'prop_break'
  // bosses
  | 'boss_warning' | 'boss_roar' | 'boss_slam' | 'boss_shoot' | 'boss_death'
  // weapons
  | 'w_mattarello' | 'w_ciabatta' | 'w_coltelli' | 'w_olive' | 'w_forchette' | 'w_pizza' | 'w_rotella'
  | 'w_peperoncino' | 'w_moka' | 'w_spaghetti' | 'w_vesuvio' | 'w_forma' | 'w_basilico' | 'w_forno'
  | 'explosion' | 'burn' | 'freeze';

export interface SfxOpts {
  /** 0..1 multiplier (default 1) */
  volume?: number;
  /** playback-rate multiplier (default 1); e.g. pickup_xp combo uses 1 → 2 */
  pitch?: number;
  /** -1..1 stereo pan */
  pan?: number;
}

export type VoiceMood = 'angry' | 'happy' | 'surprised' | 'nonna' | 'boss' | 'cat';

export interface MusicStatus {
  id: MusicId;
  position: number;
  duration: number;
  /** Fraction rendered while the track is pending, null once it's playing. */
  loading: number | null;
}

export interface MusicOptions {
  fade?: number;
  restart?: boolean;
  offset?: number;
}

export interface AudioAPI {
  /** Call from any user gesture; creates/resumes the AudioContext. Idempotent. */
  unlock(): void;
  /** False in web views without Web Audio. Offline recording still works. */
  readonly supported: boolean;
  /** True once the AudioContext is running. */
  readonly ready: boolean;
  /** Pre-render music tracks (optional — playMusic renders on demand). */
  preload(ids: MusicId[], onProgress?: (p: number) => void): Promise<void>;
  /** Start a track (crossfades from the current one). No-op if already playing that id unless restart. */
  playMusic(id: MusicId, opts?: MusicOptions): void;
  musicStatus(): MusicStatus | null;
  /** One full pass of the selected score, without game sounds or playback gain. */
  recording(id: MusicId): Promise<Blob | null>;
  stopMusic(fade?: number): void;
  /** Low-pass "muffle" on the music bus (paused / level-up menu). */
  setMusicMuffled(on: boolean): void;
  /** Duck music for `seconds` (e.g. under a level-up fanfare). */
  duckMusic(amount: number, seconds: number): void;
  /** Fire a sound effect. Must be cheap to call many times per frame (internally rate-limited). */
  sfx(id: SfxId, opts?: SfxOpts): void;
  /** Gibberish "speech" for comic speech bubbles (formant babble), ~syllables from text. */
  voice(text: string, mood: VoiceMood, speaker?: string): void;
  /** 0..1 volumes */
  setVolumes(master: number, music: number, sfx: number, speech?: number): void;
}

/** Stub used until the real engine is plugged in (keeps the game runnable). */
class SilentAudio implements AudioAPI {
  supported = false;
  ready = false;
  unlock() {}
  async preload() {}
  playMusic() {}
  musicStatus() { return null; }
  async recording() { return null; }
  stopMusic() {}
  setMusicMuffled() {}
  duckMusic() {}
  sfx() {}
  voice() {}
  setVolumes() {}
}

export let audio: AudioAPI = new SilentAudio();

/** The implementation module calls this at import time. */
export function installAudio(impl: AudioAPI) {
  audio = impl;
}
