/** Free practice in the training kitchen. It owns a disposable save and a
 * single implement. Swapping the implement starts a fresh comparison. */
import { RNG } from '../core/math';
import { defaultSave, type Settings } from '../core/save';
import { ENEMIES, type EnemyDef } from './enemies';
import { CHARACTERS } from './passives';
import { Renderer } from './render';
import { Run, type RunHooks } from './run';
import { STAGES } from './stages';
import { WEAPONS, type WeaponDef } from './weapons';

export type Rank = 'first' | 'max' | 'evolved';

export function pairFor(item: WeaponDef) {
  const base = item.from ? WEAPONS[item.from] : item;
  return { base, next: WEAPONS[base.evolve!.into], passive: base.evolve!.passive };
}

const silent: RunHooks = {
  onLevelUp() {},
  onChest() {},
  onBoss() {},
  onBossDefeated() {},
  onGameOver() {},
  onVictory() {},
  onRevive() {},
  onToast() {},
  onIngredient() {},
};

// Give the same cast to every weapon, with identical health. No projectiles,
// drops of XP, splits, damage or special attacks in a comparison.
const targets: EnemyDef[] = ['ketchup', 'piselli', 'polpetta', 'ananas', 'panna'].map((id) => ({
  ...ENEMIES[id],
  behavior: 'chase',
  damage: 0,
  speed: 37,
  xp: 0,
  hp: 32,
  split: undefined,
  knockResist: 0.22,
  heavy: false,
  params: undefined,
}));

export class Practice {
  readonly run: Run;
  readonly item: WeaponDef;
  private spawnIn = 0.65;
  private placed = 0;
  private readonly picture: boolean;

  constructor(
    weapon: WeaponDef,
    readonly rank: Rank,
    settings: Settings,
    picture = false,
  ) {
    const { base, next } = pairFor(weapon);
    this.item = rank === 'evolved' ? next : base;
    const owner = CHARACTERS.find((chef) => chef.weapon === base.id) ?? CHARACTERS[0];
    const chef = { ...owner, weapon: this.item.id, mods: [] };
    const save = defaultSave();
    save.settings = { ...settings, shake: false, damageNumbers: !picture && settings.damageNumbers, flashes: false };
    const r = new Run({ ...STAGES[0], tasting: true }, chef, save, silent, new RNG(picture ? 2519 : 849));
    this.run = r;
    this.picture = picture;
    r.muted = picture;
    r.recipe = null;
    const w = r.weapons[0];
    if (rank === 'max') w.level = base.maxLevel;
    if (picture) {
      // Keep the frame clear of scenery and centre the first strike.
      r.world.env = { ...r.world.env, populate: () => [] };
      w.cd = 0.08;
      for (const [x, y] of [
        [86, 4],
        [-116, -17],
        [153, 47],
        [-148, 51],
        [135, -45],
      ])
        this.place(x, y);
    } else {
      r.world.update(-400, -400, 400, 400, 0);
      for (const [x, y] of [
        [74, 2],
        [-129, -52],
        [131, 66],
        [-170, 68],
        [206, -68],
        [180, 0],
        [-88, 99],
        [36, -142],
      ])
        this.place(x, y);
    }
    for (const e of r.enemies) r.grid.insert(e);
  }

  private place(x: number, y: number) {
    const r = this.run;
    const def = targets[this.placed++ % targets.length];
    const e = r.spawnEnemy(def, x, y);
    e.hp = e.maxHp = def.hp;
    e.speed = this.picture ? 13 : def.speed;
    e.spawnT = !this.picture && r.time > 0 ? 0.36 : 0;
    e.face = x < r.player.x ? 1 : -1;
    r.world.resolve(e, e.r);
  }

  update(dt: number) {
    const r = this.run;
    const p = r.player;
    if (!this.picture) {
      // Retire stragglers when the player walks away. The next arrivals
      // close in from different sides, even on a narrow phone.
      for (const e of r.enemies) {
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d > 470) e.alive = false;
        if (d < e.r + p.r + 7) {
          const a = Math.atan2(e.y - p.y, e.x - p.x);
          e.kx = Math.cos(a) * 220;
          e.ky = Math.sin(a) * 220;
        }
      }
      this.spawnIn -= dt;
      if (r.enemies.length < 14 && this.spawnIn <= 0) {
        const a = this.placed * 2.399963;
        const radius = r.enemies.length < 4 ? 148 : 244;
        this.place(p.x + Math.cos(a) * radius, p.y + Math.sin(a) * radius * 0.76);
        this.spawnIn = r.enemies.length < 7 ? 0.17 : 0.38;
      }
    }
    r.realTime += dt;
    r.fx.update(dt);
    r.updateCombat(dt, null);
  }
}

// Pick a moment from the real attack. Lobs and meteors have to travel
// before they reach the crop. An orbit needs room to turn.
const moment: Record<string, number> = {
  mattarello: 0.11,
  mattarello_nonna: 0.115,
  ciabatta: 0.11,
  ira_nonna: 0.36,
  coltelli: 0.065,
  mille_coltelli: 0.19,
  olive: 0.135,
  olive_oro: 0.16,
  forchette: 0.29,
  tridente: 0.56,
  pizza: 0.94,
  pizza_celeste: 0.68,
  rotella: 0.52,
  ruota_fortuna: 0.31,
  peperoncino: 0.3,
  inferno: 0.985,
  moka: 0.62,
  moka_turbo: 0.65,
  spaghetti: 0.105,
  cacio_pepe: 1.12,
  vesuvio: 0.36,
  pompei: 0.63,
  forma: 0.19,
  forma_oro: 0.5,
  basilico: 0.19,
  pesto: 0.36,
  forno: 0.12,
  forno_legna: 0.12,
};

let painter: Renderer | undefined;
export function gearPicture(canvas: HTMLCanvasElement, item: WeaponDef, settings: Settings) {
  const camera = (painter ??= new Renderer(document.createElement('canvas'), { w: 400, h: 190 }));
  const field = new Practice(item, item.evolution ? 'evolved' : 'first', settings, true);
  camera.zoom = ({ tridente: 0.74, cacio_pepe: 0.82, forno_legna: 0.65 } as Record<string, number>)[item.id] ?? 1;
  camera.updateCamera(field.run, 0, true);
  const frames = Math.round(((moment[item.id] ?? 0.22) + 0.08) * 60);
  for (let i = 0; i < frames; i++) field.update(1 / 60);
  camera.render(field.run, 0, null);
  canvas.width = camera.canvas.width;
  canvas.height = camera.canvas.height;
  canvas.getContext('2d', { alpha: false })!.drawImage(camera.canvas, 0, 0);
}
