/** Persistent save data (localStorage, fault-tolerant). */

export interface Settings {
  master: number;
  music: number;
  sfx: number;
  speech: number;
  shake: boolean;
  damageNumbers: boolean;
  flashes: boolean;
  bubbles: boolean;
  quality: 'high' | 'low';
  /** the quality is settled: the player set it by hand, or the automatic switch to low was tried and
   *  did not help (a screen capped at 30 fps). The automatic switch leaves it alone from then on. */
  qualityLocked: boolean;
  showFps: boolean;
}

export interface StageRecord {
  bestTime: number;
  wins: number;
  bestKills: number;
  bestLevel: number;
  /** Il Menù: every real ingredient of the dish was collected in one run, won or lost ("★ Ricetta
   *  completa" on the menu card; the 'Il Quaderno della Nonna' medal counts these). NOT the
   *  'Ricetta Perfetta' medal, which also needs the win. */
  perfect?: boolean;
}

export interface SaveData {
  version: number;
  coins: number;
  totalCoins: number;
  /** Exact price paid for the current ranks, including the rising shop costs. */
  spent: number;
  totalKills: number;
  runs: number;
  wins: number;
  bestTime: number;
  kills: Record<string, number>;
  seen: string[];
  unlockedChars: string[];
  unlockedStages: string[];
  records: Record<string, StageRecord>;
  powerups: Record<string, number>;
  achievements: string[];
  lastChar: string;
  lastStage: string;
  settings: Settings;
}

/**
 * Each save format has a storage key of its own. The build before Il Menù reads and writes only
 * the v1 key and cannot play a v2 save (it would show all of its stages locked), so this build
 * keeps its saves under the v2 key and treats the v1 key as the old build's: read to carry a
 * player's progress over, never written, never removed.
 */
const KEY = 'kitchenfight.save.v2';
const LEGACY_KEY = 'kitchenfight.save.v1';
/** Save format version: 2 = Il Menù (dishes replace the four stages). */
export const SAVE_VERSION = 2;

/**
 * Legacy stage ids (v1) → the dishes whose records/wins they carry over to (v2).
 * Kept here (not in game data) so the save loads without the game modules.
 */
const LEGACY_TO_DISHES: Record<string, string[]> = {
  kitchen: ['pomodoro', 'carbonara'],
  trattoria: ['margherita'],
  streets: ['marinara'],
  foodcourt: ['foodcourt'],
};
const LEGACY_LAST: Record<string, string> = { kitchen: 'carbonara', trattoria: 'margherita', streets: 'marinara', foodcourt: 'foodcourt' };

function prefersReducedMotion(): boolean {
  try {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function defaultSave(): SaveData {
  const calm = prefersReducedMotion();
  return {
    version: SAVE_VERSION,
    coins: 0,
    totalCoins: 0,
    spent: 0,
    totalKills: 0,
    runs: 0,
    wins: 0,
    bestTime: 0,
    kills: {},
    seen: [],
    unlockedChars: ['enzo'],
    unlockedStages: ['pomodoro'],
    records: {},
    powerups: {},
    achievements: [],
    lastChar: 'enzo',
    lastStage: 'pomodoro',
    settings: {
      master: 0.8,
      music: 0.7,
      sfx: 0.8,
      speech: 0.7,
      shake: !calm,
      damageNumbers: true,
      flashes: !calm,
      bubbles: true,
      quality: 'high',
      qualityLocked: false,
      showFps: false,
    },
  };
}

function merge<T extends object>(base: T, loaded: Partial<T>): T {
  const out: any = { ...base };
  for (const k of Object.keys(loaded) as (keyof T)[]) {
    const v = loaded[k];
    if (v === undefined || v === null) continue;
    const b = (base as any)[k];
    if (b && typeof b === 'object' && !Array.isArray(b) && typeof v === 'object' && !Array.isArray(v)) out[k] = merge(b, v as any);
    else out[k] = v;
  }
  return out;
}

/**
 * v1 → v2 (Il Menù): legacy stage records are copied to the dishes they map to (the
 * legacy entries stay, so 'legacy record ids also count' checks keep working), the
 * unlocked list restarts from the first dish (+ the finale if it was already open: it
 * is never taken away), and lastStage moves to the mapped dish. The caller then adds
 * every dish whose unlock rule the carried-over wins satisfy (stages.ts refreshUnlocks).
 * The 'giro' medal is handed back: it meant "all four stages" and now means all the dishes,
 * and a v1 save carries wins for five of them at most. It is earned again on the full menu.
 */
export function migrateSave(s: SaveData): SaveData {
  if ((s.version ?? 1) >= SAVE_VERSION) return s;
  for (const [legacy, dishes] of Object.entries(LEGACY_TO_DISHES)) {
    const rec = s.records[legacy];
    if (!rec) continue;
    for (const id of dishes) {
      if (id === legacy) continue;
      const cur = s.records[id];
      s.records[id] = cur
        ? { bestTime: Math.max(cur.bestTime, rec.bestTime), wins: Math.max(cur.wins, rec.wins), bestKills: Math.max(cur.bestKills, rec.bestKills), bestLevel: Math.max(cur.bestLevel, rec.bestLevel), perfect: cur.perfect }
        : { bestTime: rec.bestTime, wins: rec.wins, bestKills: rec.bestKills, bestLevel: rec.bestLevel };
    }
  }
  const hadFinale = s.unlockedStages.includes('foodcourt');
  s.unlockedStages = ['pomodoro', ...(hadFinale ? ['foodcourt'] : [])];
  if (LEGACY_LAST[s.lastStage]) s.lastStage = LEGACY_LAST[s.lastStage];
  if (Array.isArray(s.achievements)) s.achievements = s.achievements.filter((id) => id !== 'giro');
  s.version = SAVE_VERSION;
  return s;
}

export function loadSave(): SaveData {
  try {
    // no v2 save yet: carry over the old build's save (it is migrated below and stays as it is;
    // the first write puts the result under the v2 key)
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw);
    // Voices used to share the effects slider. Preserve existing mixes and mutes.
    if (typeof parsed.settings?.sfx === 'number' && parsed.settings.speech === undefined) parsed.settings.speech = parsed.settings.sfx;
    // a v1 save has no 'version' 2: the defaults must not mask its legacy fields
    if (!parsed.version || parsed.version < SAVE_VERSION) {
      parsed.version = parsed.version ?? 1;
      return migrateSave(merge({ ...defaultSave(), version: parsed.version, unlockedStages: [], lastStage: '' }, parsed));
    }
    return merge(defaultSave(), parsed);
  } catch {
    return defaultSave();
  }
}

export function writeSave(s: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable — progress lives only for this session */
  }
}

/**
 * Start over. The fresh save is written at once: with the v2 key present, an old v1 save is not
 * carried over again on the next load. The v1 key itself is left alone: it is the old build's
 * save, and that build may still be played in this browser.
 */
export function resetSave(): SaveData {
  const s = defaultSave();
  writeSave(s);
  return s;
}
