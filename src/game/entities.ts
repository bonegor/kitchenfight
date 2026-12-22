/** Runtime entity classes (pooled where it matters). */
import { DEVOUR, POUR, type EnemyDef } from './enemies';
import type { BossSignal } from './bosses/signals';
import type { WeaponInstance } from './weapons';

let nextId = 1;
export function newId() {
  return nextId++;
}

/** Some movement patterns use actor IDs for the direction or phase of a turn.
 * Give an isolated, synchronous playtest the same IDs as a first run on a fresh page. */
export function withFreshEntityIds<T>(simulate: () => T): T {
  const saved = nextId;
  nextId = 1;
  try {
    return simulate();
  } finally {
    nextId = saved;
  }
}

export class Enemy {
  id = newId();
  def!: EnemyDef;
  alive = false;
  x = 0;
  y = 0;
  r = 10;
  qs = 0;
  hp = 1;
  maxHp = 1;
  speed = 50;
  damage = 5;
  xp = 1;
  /** knockback velocity */
  kx = 0;
  ky = 0;
  /** steering velocity (smoothed) */
  vx = 0;
  vy = 0;
  face = 1;
  anim = 0;
  flash = 0;
  squash = 0;
  slow = 0;
  slowAmt = 0;
  freeze = 0;
  burn = 0;
  burnDps = 0;
  burnTick = 0;
  stun = 0;
  state = 0;
  timer = 0;
  aux = 0;
  ax = 0;
  ay = 0;
  elite = false;
  boss = false;
  scale = 1;
  spawnT = 0;
  layers = 0;
  z = 0; // hop/leap height
  contactCD = 0;
  hpMul = 1;
  bossPhase = 0;
  bossT = 0;
  bossAttack = '';
  signal: BossSignal | null = null;
  attackPose = 0; // >0 shows attack sprite
  telegraph = 0; // seconds of warning left
  // The target may be back in the pool by the time the pot chews.
  meal?: { sprite: string; frame: number; x: number; y: number; sx: number; sy: number };
  buff = 0; // speed buff timer (garlic aura)
  /** how much faster it acts while buffed: GARLIC_BUFF, less where the dish's speed factor has used up the room (Run.spawnEnemy) */
  buffMul = 1;
  /** how much quicker than its own pace it walks in this dish (the dish's speed factor after the cap; Run.spawnEnemy). A hopper rests that much less */
  pace = 1;
  slamR = 0; // boss leap impact radius
  bossStep = 0; // index into the boss attack rotation
  /** run time of the spawn (Run.spawnEnemy): a boss's entrance gate counts from it (brain) */
  born = 0;
  /** boss: seconds a slow would have cost the running attack, owed to the pause after it (Run.updateEnemies) */
  slowDebt = 0;
  leapT = 0; // remaining flight time
  leapDur = 0; // total flight time, excluding the crouch

  /** Preview and fire the same radial pattern. Each volley rotates by
   * 0.4 radians, so the gap from the previous volley is no longer safe. */
  burstAngle(index: number) {
    return this.bossT + .4 + index * (2 * Math.PI / (this.def.params?.count ?? 8));
  }

  /** A regular jumper has committed to a landing at (ax, ay). */
  get pouncing() { return this.state === 1 && this.def.behavior === 'leaper'; }
  /** -1 uses the ordinary walk. All poses follow simulation time, including slow, stun and freeze. */
  kitchenPose() {
    if (this.state === 99) return -1; // stampede
    const b = this.def.behavior;
    if (b === 'devourer') return this.attackPose > 0 ? Math.min(3, Math.floor(4 * (1 - this.attackPose / DEVOUR.bite))) : -1;
    if (b === 'puddler' || b === 'support') {
      if (this.attackPose > 0) return this.attackPose > POUR.follow * .5 ? 2 : 3;
      if (this.timer <= POUR.wind) return this.timer > POUR.wind * .5 ? 0 : 1;
    }
    return -1;
  }
  /** Distance between the two centres that counts as a touch. */
  contactRange(radius: number) { return this.r * 0.85 + radius; }
  /** fired once when the current boss leap lands (cleared by every new leap) */
  onLand: (() => void) | null = null;
  /** seconds of invulnerability left (a phased-out boss): no hits, no contact, not targeted */
  invuln = 0;
  /** 0..1 how faded/translucent the sprite is drawn (phase-out) */
  fade = 0;
  /** spawned as this stage's final boss */
  isFinal = false;
  /** called by a boss (summon): it hits by the dish's bossDmg, not by the waves' dmgBase */
  add = false;
  /** last time hit per weapon slot (for persistent hitboxes) */
  lastHit: Record<number, number> = {};
}

export type ProjKind =
  | 'straight'
  | 'homing'
  | 'boomerang'
  | 'orbit'
  | 'bounce'
  | 'arc'
  | 'lob'
  | 'roller'
  | 'sweep'
  | 'strike'
  | 'aura'
  | 'tornado'
  | 'rain';

export class Projectile {
  id = newId();
  alive = false;
  kind: ProjKind = 'straight';
  weapon: WeaponInstance | null = null;
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  r = 6;
  sprite = '';
  frame = 0;
  scale = 1;
  rot = 0;
  spin = 0;
  alpha = 1;
  /** rotate sprite to face velocity */
  faceVel = true;
  damage = 10;
  pierce = 1;
  life = 1;
  max = 1;
  knock = 1;
  crit = 0;
  critMul = 2;
  hitDelay = 0; // 0 = each enemy only once
  hits: number[] = [];
  hitTimes: number[] = [];
  t = 0;
  // behaviour params
  ox = 0;
  oy = 0;
  angle = 0;
  radius = 0;
  angVel = 0;
  speed = 0;
  target: { x: number; y: number; alive: boolean; id: number } | null = null;
  state = 0;
  z = 0;
  vz = 0;
  tx = 0;
  ty = 0;
  bounces = 0;
  turn = 0;
  glow = '';
  trail = '';
  trailT = 0;
  layer: 0 | 1 = 1; // 0 = drawn with ground/sorted, 1 = above characters
  /** sweep (melee) params */
  arc = 0;
  dir = 0;
  w = 0;
  h = 0;
  data: any = null;
  onExpire: ((p: Projectile) => void) | null = null;
  onHit: ((p: Projectile, e: Enemy) => void) | null = null;
  onUpdate: ((p: Projectile, dt: number) => void) | null = null;
  draw: ((ctx: CanvasRenderingContext2D, p: Projectile) => void) | null = null;

  reset() {
    this.alive = true;
    this.weapon = null;
    this.r = 6;
    this.kind = 'straight';
    this.sprite = '';
    this.vx = this.vy = 0;
    this.frame = 0;
    this.scale = 1;
    this.rot = 0;
    this.spin = 0;
    this.alpha = 1;
    this.faceVel = true;
    this.pierce = 1;
    this.knock = 1;
    this.crit = 0;
    this.critMul = 2;
    this.hitDelay = 0;
    this.hits.length = 0;
    this.hitTimes.length = 0;
    this.t = 0;
    this.ox = this.oy = 0;
    this.angle = this.radius = this.angVel = this.speed = 0;
    this.target = null;
    this.state = 0;
    this.z = this.vz = 0;
    this.tx = this.ty = 0;
    this.bounces = 0;
    this.turn = 0;
    this.glow = '';
    this.trail = '';
    this.trailT = 0;
    this.layer = 1;
    this.arc = this.dir = this.w = this.h = 0;
    this.data = null;
    this.onExpire = null;
    this.onHit = null;
    this.onUpdate = null;
    this.draw = null;
  }
}

export class EnemyShot {
  alive = false;
  /** Copy the ID at launch. The shooter can despawn or be re-used before impact. */
  attacker = '';
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  r = 6;
  damage = 8;
  life = 4;
  sprite = 'proj.e_generic';
  rot = 0;
  spin = 0;
  scale = 1;
  /** Arcing shots own their landing mark. Clearing one clears the warning too. */
  z = 0;
  flight = 0;
  remaining = 0;
  tx = 0;
  ty = 0;
  splashRadius = 0;
  onLand: ((s: EnemyShot) => void) | null = null;
}

export type PickupKind = 'xp' | 'coin' | 'coinbag' | 'cannolo' | 'lasagna' | 'bell' | 'spumante' | 'gelato' | 'chest' | 'ingredient';

export class Pickup {
  alive = false;
  kind: PickupKind = 'xp';
  value = 1;
  x = 0;
  y = 0;
  r = 8;
  vx = 0;
  vy = 0;
  z = 0;
  vz = 0;
  t = 0;
  magnet = false;
  speed = 0;
  sprite = '';
  frame = 0;
  gold = false; // golden chest
  /** Ingredient lifetime. After a minute it starts drifting back toward the chef. */
  age = 0;
}

/** Ground hazards share one footprint, from the damage test to the edge of the artwork. */
export const HAZARD_Y = Math.sqrt(.6);
/** 'oil' is the chef's olive-oil slick. The intruder leaves 'seedoil'. */
export type AreaKind = 'fire' | 'oil' | 'pesto' | 'cream' | 'ketchup' | 'cheese' | 'warning' | 'crater' | 'steam'
  | 'butter' | 'seedoil' | 'stink' | 'floret' | 'glaze' | 'ricotta';

export class Area {
  alive = false;
  kind: AreaKind = 'fire';
  x = 0;
  y = 0;
  r = 30;
  life = 3;
  max = 3;
  damage = 0;
  tick = 0.5;
  tickT = 0;
  slow = 0;
  enemy = false; // hazard for the player
  attacker = '';
  weapon: WeaponInstance | null = null;
  sprite = '';
  frame = 0;
  rot = 0;
  /** for warnings: called when life hits 0 */
  onEnd: ((a: Area) => void) | null = null;
}
