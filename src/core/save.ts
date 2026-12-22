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
  /** Longest survival for a service, fastest completed order for a small dessert. */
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
  /** The field guide shows these too. Campaign totals and boss medals stay separate. */
  dessertKills: Record<string, number>;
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
    dessertKills: {},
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

type Fields = Record<string, unknown>;

/** Copy only known fields. One bad setting or record should not lose a career. */
function fields(v: unknown): Fields {
  return v && typeof v === 'object' && !Array.isArray(v) ? v as Fields : {};
}
function amount(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(Number.MAX_SAFE_INTEGER, v) : 0;
}
function id(v: unknown): v is string {
  return typeof v === 'string' && /^[a-z][a-z0-9_:-]{0,80}$/i.test(v) && !Object.hasOwn(Object.prototype, v);
}
function ids(v: unknown): string[] {
  return Array.isArray(v) ? [...new Set(v.filter(id))] : [];
}

function readProgress(raw: unknown): SaveData {
  const d = fields(raw);
  const out = defaultSave();
  out.version = Math.floor(amount(d.version)) || 1;
  for (const key of ['coins', 'spent', 'totalCoins', 'totalKills', 'runs', 'wins'] as const) {
    out[key] = Math.floor(amount(d[key]));
  }
  out.bestTime = amount(d.bestTime);
  for (const key of ['kills', 'dessertKills', 'powerups'] as const) {
    for (const [k,v] of Object.entries(fields(d[key]))) {
      if (id(k)) out[key][k] = Math.floor(amount(v));
    }
  }
  for (const [k,v] of Object.entries(fields(d.records))) {
    if (!id(k) || !v || typeof v !== 'object' || Array.isArray(v)) continue;
    const r = fields(v);
    out.records[k] = {
      bestTime: amount(r.bestTime), bestKills: Math.floor(amount(r.bestKills)),
      bestLevel: Math.floor(amount(r.bestLevel)), wins: Math.floor(amount(r.wins)),
      ...(r.perfect === true && { perfect: true }),
    };
  }
  out.seen = ids(d.seen);
  out.achievements = ids(d.achievements);
  out.unlockedChars = [...new Set(['enzo', ...ids(d.unlockedChars)])];
  out.unlockedStages = [...new Set(['pomodoro', ...ids(d.unlockedStages)])];
  if (id(d.lastChar)) out.lastChar = d.lastChar;
  if (id(d.lastStage)) out.lastStage = d.lastStage;

  const s = fields(d.settings);
  for (const key of ['shake', 'damageNumbers', 'flashes', 'bubbles', 'qualityLocked', 'showFps'] as const) {
    if (typeof s[key] === 'boolean') out.settings[key] = s[key];
  }
  if (s.quality === 'low') out.settings.quality = 'low';
  for (const key of ['master', 'music', 'sfx', 'speech'] as const) {
    // Voice and effect volume used to share one slider, including its mute.
    const n = key === 'speech' ? s.speech ?? s.sfx : s[key];
    if (typeof n === 'number' && Number.isFinite(n)) out.settings[key] = Math.min(1, Math.max(0, n));
  }
  return migrateSave(out);
}

const BACKUP_FORMAT = 'kitchenfight.progress';

export function backupData(save: SaveData): string {
  return JSON.stringify({ format: BACKUP_FORMAT, saved: new Date().toISOString(), progress: save }, null, 2);
}

/** Browser storage can be recovered field by field. A file imported over a
 * working save needs a valid envelope and all its progression sections. */
export function readBackup(source: string): SaveData {
  const file = fields(JSON.parse(source));
  const d = fields(file.progress);
  if (file.format !== BACKUP_FORMAT || (d.version !== 1 && d.version !== SAVE_VERSION) ||
      !['coins', 'wins', 'runs'].every(k => Number.isSafeInteger(d[k]) && Number(d[k]) >= 0) ||
      !['unlockedStages', 'unlockedChars', 'achievements', 'seen'].every(k => Array.isArray(d[k]) && d[k].every(id)) ||
      !['settings', 'records', 'kills', 'powerups'].every(k => fields(d[k]) === d[k])) {
    throw new Error('Unrecognised Kitchen Fight save');
  }
  return readProgress(d);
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
    return readProgress(JSON.parse(raw));
  } catch {
    return defaultSave();
  }
}

export function writeSave(s: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false; // storage unavailable, progress lives only for this session
  }
}

/** Check for a writable browser store without disturbing existing saves. */
export function storageWritable(): boolean {
  try {
    const key = KEY + '.probe';
    localStorage.setItem(key, '1');
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
