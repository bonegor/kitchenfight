/**
 * Renderer: draws a Run (world, entities, effects, lighting, post).
 */
import type { Run } from './run';
import { DEVOUR } from './enemies';
import { HAZARD_Y, type Enemy, type Projectile, type Pickup, type Area, type AreaKind } from './entities';
import { SPILLS, SPILL_RADIUS } from '../gfx/art/spills';
import type { PropInst } from './world';
import { getSprite, spriteSpec, drawSprite, getTinted, drawWarningOutline, hasSprite, drawSpriteCanvas, setFastBase, clearFastBase } from '../gfx/sprites';
import { TAU, clamp } from '../core/math';
import { rgba, roundRectPath } from '../gfx/painter';
import { lightMap, paintLight } from '../gfx/daylight';
import { HEARTH_RADIUS } from '../gfx/art/auras';
import { drawArc, drawTrail } from '../gfx/trails';
import { gestureFrame } from '../gfx/art/gestures';
import { paintBossSignal, paintSlam } from '../gfx/warnings';
import type { Input } from '../core/input';

export const FONT = "'Lilita One', 'Trebuchet MS', system-ui, sans-serif";

const PATCHES: Partial<Record<AreaKind, string>> = { fire: 'fx.fire_patch', oil: 'fx.oil_slick', pesto: 'fx.pesto' };

/** A hazard is active as soon as it lands and until it expires. Never
 * let the artwork vanish while the slow or burn can still apply. */
function hazardOpacity(a: Area) {
  return .48 + .52 * Math.min(clamp((a.max - a.life) / .12, 0, 1), clamp(a.life / .46, 0, 1));
}

/**
 * What the DOM HUD covers, in CSS px from the top left of the screen. `top`: where its fixed top band ends (XP
 * bar, timer, recipe strip, slots, counters, boss bar). `toastTop`…`toastBottom`, `toastLeft`…`toastRight`: the
 * toasts showing now; they sit under the band, or at the bottom edge on a short screen. `bannerTop`…
 * `bannerBottom`: the big banner across the middle. All 0 when there is none.
 */
export interface HudCover {
  top: number;
  toastTop: number;
  toastBottom: number;
  toastLeft: number;
  toastRight: number;
  bannerTop: number;
  bannerBottom: number;
}
const NO_HUD: HudCover = { top: 0, toastTop: 0, toastBottom: 0, toastLeft: 0, toastRight: 0, bannerTop: 0, bannerBottom: 0 };
/** x0, y0, x1, y1 */
type Box = [number, number, number, number];

interface DrawItem {
  y: number;
  k: 0 | 1 | 2; // prop, enemy, projectile
  ref: any;
}

/** Bounds of a character or pickup that must stay legible through scenery. */
interface Sightline {
  left: number; right: number; top: number; bottom: number; depth: number;
}

interface Mote {
  x: number; y: number; vx: number; vy: number; s: number; a: number; t: number;
}

/** Ground contact. A dense warm core, flat centre and soft outer edge are
 * stamped under every foot. No per-frame tessellation of the entire crowd. */
function contactShadow() {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 96;
  const g = c.getContext('2d')!;
  g.scale(1, 0.5);
  const ramp = g.createRadialGradient(87, 94, 0, 96, 96, 96);
  ramp.addColorStop(0, 'rgba(39, 15, 21, .46)');
  ramp.addColorStop(0.52, 'rgba(46, 19, 25, .34)');
  ramp.addColorStop(0.76, 'rgba(52, 23, 30, .27)');
  ramp.addColorStop(0.83, 'rgba(53, 26, 34, .18)');
  ramp.addColorStop(1, 'rgba(54, 25, 30, 0)');
  g.fillStyle = ramp;
  g.fillRect(0, 0, 192, 192);
  return c;
}

/** A split jade and ivory rim stays visible either side of the boots.
 * Unlike a red warning or the gold ingredient badge it has an open front. */
function footlight() {
  const c = document.createElement('canvas');
  c.width = 186;
  c.height = 72;
  const g = c.getContext('2d')!;
  g.scale(3, 3);
  g.translate(31, 12);
  for (const flip of [-1, 1]) {
    g.save();
    g.scale(flip, 1);
    g.beginPath();
    g.moveTo(6, -8);
    g.bezierCurveTo(32, -8, 39, 8, 6, 9.5);
    g.bezierCurveTo(30, 5, 29, -4, 6, -8);
    g.fillStyle = '#b2ffbb';
    g.strokeStyle = '#135442';
    g.lineWidth = 2.2;
    g.stroke();
    g.fill();
    g.strokeStyle = '#fff8d7';
    g.lineWidth = 0.9;
    g.stroke();
    g.restore();
  }
  return c;
}

const glowCache = new Map<string, HTMLCanvasElement>();
function glowSprite(color: string): HTMLCanvasElement {
  let c = glowCache.get(color);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, rgba(color, 0.9));
  gr.addColorStop(0.35, rgba(color, 0.4));
  gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  glowCache.set(color, c);
  return c;
}

/**
 * Enemy shots drawn with a short trail: slow, dull ones that fill the screen by the dozen (the mushrooms'
 * spores in the Carbonara drift among brown debris and green XP leaves).
 */
const SHOT_TRAIL = new Set(['proj.e_spore']);

let lightBrush: HTMLCanvasElement | null = null;
function getLightBrush() {
  if (lightBrush) return lightBrush;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.45, 'rgba(255,255,255,0.75)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  lightBrush = c;
  return c;
}

/** Carnival confetti colours (the Cannoli's ambient particles). */
const CONFETTI = ['rgba(255,90,140,', 'rgba(255,214,60,', 'rgba(80,200,255,', 'rgba(120,220,110,', 'rgba(200,120,255,'];

export class Renderer {
  private readonly groundShadow = contactShadow();
  private readonly chefMark = footlight();
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  dpr = 1;
  W = 800; // css px
  H = 600;
  zoom = 1;
  private items: DrawItem[] = [];
  private pickups: Pickup[] = [];
  private slicks: Area[] = [];
  private burns: Area[] = [];
  private sightlines: Sightline[] = [];
  private sightlineCount = 0;
  private tileImages = new Map<string, HTMLCanvasElement>();
  private tileRoom = '';
  private daylight?: HTMLCanvasElement | null;
  private lightTicket = -1;
  private light: HTMLCanvasElement;
  private lctx: CanvasRenderingContext2D;
  private vignette: HTMLCanvasElement | null = null;
  private motes: Mote[] = [];
  private t = 0;
  /** Which side of the chef an edge arrow takes when it is pushed down onto him (1 right, -1 left). */
  private arrowSide = 1;
  quality: 'high' | 'low' = 'high';
  profile = false;
  prof: Record<string, number> = {};
  private pt = 0;
  private mark(name: string) {
    if (!this.profile) return;
    const now = performance.now();
    this.prof[name] = (this.prof[name] ?? 0) + (now - this.pt);
    this.pt = now;
  }
  camX = 0;
  camY = 0;
  needsFrame = true;

  constructor(canvas: HTMLCanvasElement, picture?: { w: number; h: number }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.light = document.createElement('canvas');
    this.lctx = this.light.getContext('2d')!;
    // The equipment pages share a single fixed-size picture renderer. It
    // has no viewport listener and never resizes the main playfield.
    if (picture) {
      this.W = picture.w;
      this.H = picture.h;
      this.dpr = 2;
      canvas.width = this.W * this.dpr;
      canvas.height = this.H * this.dpr;
      this.light.width = Math.ceil(this.W / 2);
      this.light.height = Math.ceil(this.H / 2);
    } else {
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }
  }

  resize() {
    this.needsFrame = true;
    this.W = Math.max(1, window.innerWidth);
    this.H = Math.max(1, window.innerHeight);
    // Keep the text, menus and timers at native resolution. On battery
    // mode a large monitor need only paint a 720p playfield.
    const dprCap = this.quality === 'low' ? Math.min(1, Math.sqrt(921600 / (this.W * this.H))) : 2;
    this.dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.canvas.width = Math.round(this.W * this.dpr);
    this.canvas.height = Math.round(this.H * this.dpr);
    this.canvas.style.width = this.W + 'px';
    this.canvas.style.height = this.H + 'px';
    // area-based zoom: ~1100x620 world units on a 16:9 screen
    this.zoom = clamp(Math.sqrt((this.W * this.H) / (1100 * 620)), 0.62, 2.6);
    this.light.width = Math.ceil(this.W / 2);
    this.light.height = Math.ceil(this.H / 2);
    this.vignette = null;
  }

  private buildVignette() {
    const c = document.createElement('canvas');
    c.width = Math.ceil(this.W / 2);
    c.height = Math.ceil(this.H / 2);
    const g = c.getContext('2d')!;
    const r = Math.hypot(c.width, c.height) / 2;
    const gr = g.createRadialGradient(c.width / 2, c.height / 2, r * 0.45, c.width / 2, c.height / 2, r);
    gr.addColorStop(0, 'rgba(20,8,4,0)');
    gr.addColorStop(1, 'rgba(20,8,4,0.55)');
    g.fillStyle = gr;
    g.fillRect(0, 0, c.width, c.height);
    this.vignette = c;
  }

  /** The glaze belongs to the floor. Bake it once per tile for the one
   * active room instead of multiplying an entire screen on every frame. */
  private paintedTile(id: string, tint: string) {
    const cached = this.tileImages.get(id);
    if (cached) return cached;
    const source = getSprite(id).frames[0];
    if (!tint || tint === '#ffffff') {
      this.tileImages.set(id, source);
      return source;
    }
    const c = document.createElement('canvas');
    c.width = source.width;
    c.height = source.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(source, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.68;
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, c.width, c.height);
    this.tileImages.set(id, c);
    return c;
  }

  /** Update camera + run.view (call before run.update so spawns use current view). */
  updateCamera(run: Run, dt: number, snap = false) {
    const p = run.player;
    const lead = 0.18;
    const tx = p.x + p.vx * lead;
    const ty = p.y - 14 + p.vy * lead;
    const k = snap ? 1 : 1 - Math.exp(-6 * dt);
    this.camX += (tx - this.camX) * k;
    this.camY += (ty - this.camY) * k;
    const hw = this.W / this.zoom / 2, hh = this.H / this.zoom / 2;
    run.view.x0 = this.camX - hw;
    run.view.x1 = this.camX + hw;
    run.view.y0 = this.camY - hh;
    run.view.y1 = this.camY + hh;
    run.camX = this.camX;
    run.camY = this.camY;
  }

  /** @param hud what the DOM HUD covers: boss taunts and edge arrows keep out of it */
  render(run: Run, dt: number, input: Input | null, hud: HudCover = NO_HUD) {
    this.needsFrame = false;
    this.t += dt;
    const ctx = this.ctx;
    const env = run.world.env;
    const z = this.zoom * this.dpr;
    const sx = run.fx.shakeX, sy = run.fx.shakeY;
    const ox = Math.round((this.W / 2 - this.camX * this.zoom + sx) * this.dpr);
    const oy = Math.round((this.H / 2 - this.camY * this.zoom + sy) * this.dpr);
    ctx.setTransform(z, 0, 0, z, ox, oy);
    setFastBase(z, ox, oy);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'low';
    const v = run.view;
    const x0 = v.x0 - 8, y0 = v.y0 - 8, x1 = v.x1 + 8, y1 = v.y1 + 8;
    if (this.profile) this.pt = performance.now();

    // ------------------------------------------------ floor
    if (env.id !== this.tileRoom) {
      this.tileRoom = env.id;
      this.tileImages.clear();
      this.daylight = undefined;
    }
    const ts = env.tileSize;
    const ov = 1 / z;
    for (let ty = Math.floor(y0 / ts); ty * ts < y1; ty++) {
      for (let tx = Math.floor(x0 / ts); tx * ts < x1; tx++) {
        const tile = this.paintedTile(env.tile(tx, ty), env.ambient.tint ?? '#ffffff');
        ctx.drawImage(tile, tx * ts, ty * ts, ts + ov, ts + ov);
      }
    }
    this.mark('tiles');
    // floor props
    run.world.update(v.x0, v.y0, v.x1, v.y1, dt);
    const vis = run.world.visible;
    for (const p of vis) if (p.layer === 'floor') this.drawProp(p);
    if (this.quality === 'high') {
      if (this.daylight === undefined || this.lightTicket !== run.director.ticket) {
        this.lightTicket = run.director.ticket;
        this.daylight = lightMap(run.stage.id, this.lightTicket);
      }
      if (this.daylight) paintLight(ctx, this.daylight, run.stage.id, run.fx.shakeEnabled ? this.t : 0, x0, y0, x1, y1);
      this.castShadows(vis, z, ox, oy);
    }
    // decals
    run.fx.drawDecals(ctx, x0, y0, x1, y1);
    if (run.service.wave) this.drawService(run);
    // Keep an enemy burn above even the chef's own flames. A late slick
    // must not cover an earlier hazard that still deals damage.
    this.sightlineCount = 0;
    const pl = run.player;
    this.slicks.length = this.burns.length = 0;
    for (const a of run.areas) {
      if (!a.alive || (a.enemy && a.kind === 'warning')) continue;
      const pad = a.r * 2;
      if (a.x < x0 - pad || a.x > x1 + pad || a.y < y0 - pad || a.y > y1 + pad) continue;
      if (!a.enemy) this.drawArea(a);
      else if (a.damage) {
        this.burns.push(a);
        this.protectWarning(a.x, a.y, a.r);
      } else this.slicks.push(a);
    }
    this.drawAuras(run);
    this.drawSpills(this.slicks, 'fx.slip_rim');
    this.drawSpills(this.burns, 'fx.hot_rim');
    // pickups
    this.pickups.length = 0;
    this.protect(pl.x, pl.y, 22, 59, 21, pl.y + 18);
    ctx.globalAlpha = 0.6;
    for (const p of run.pickups) {
      if (!p.alive || p.x < x0 - 30 || p.x > x1 + 30 || p.y < y0 - 30 || p.y > y1 + 40) continue;
      this.pickups.push(p);
      // Ingredients already have a floating badge. Reveal the ring on the
      // ground too, so the exact pickup position remains clear under awnings.
      if (p.kind === 'ingredient' || p.kind === 'chest') this.protect(p.x, p.y - p.z, 18, 19, 13, -Infinity);
      if (p.kind === 'xp' && this.quality === 'low') continue;
      ctx.drawImage(this.groundShadow, p.x - p.r, p.y + p.r * 0.31, p.r * 2, p.r * 0.78);
    }
    ctx.globalAlpha = 1;
    // XP may cover the whole floor. One additive pass keeps overlapping
    // halos behind the food, without switching blend modes twice per leaf.
    if (this.pickups.length && this.quality === 'high') {
      ctx.globalCompositeOperation = 'lighter';
      for (const p of this.pickups) {
        if (p.kind !== 'xp' || p.value >= 25) continue;
        ctx.globalAlpha = 0.32 + Math.sin(p.t * 6 + p.x) * 0.1;
        const r = p.value >= 5 ? 15 : 12;
        ctx.drawImage(glowSprite(p.value >= 5 ? '#ff9a7a' : '#d6ffb0'), p.x - r, p.y - p.z - 2 - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    for (const p of this.pickups) this.drawPickup(p);
    // ground particles
    run.fx.drawParticles(ctx, 0, x0, y0, x1, y1);
    this.mark('ground');

    // ------------------------------------------------ shadows
    for (const e of run.enemies) {
      if (!e.alive || e.x < x0 - 80 || e.x > x1 + 80 || e.y < y0 - 80 || e.y > y1 + 120) continue;
      const sh = (e.def.shadow ?? 1) * e.r * (1 - Math.min(0.5, e.z / 120));
      if (e.fade > 0) ctx.globalAlpha = clamp(1 - e.fade, 0, 1);
      ctx.drawImage(this.groundShadow, e.x - sh * 1.24, e.y + e.r * 0.92 - sh * 0.51, sh * 2.62, sh * 1.02);
      if (e.fade > 0) ctx.globalAlpha = 1;
    }
    ctx.drawImage(this.groundShadow, pl.x - 25, pl.y + 9.5, 53, 19);

    // Ground warnings sit over floor effects, flames, and shadows. Always
    // show the exact footprint, even during a service wave or a fire trail.
    for (const a of run.areas) if (a.alive && a.enemy && a.kind === 'warning') this.drawArea(a);
    for (const s of run.shots) {
      if (s.alive && s.flight) this.warningRing(s.tx, s.ty, s.splashRadius, s.splashRadius * 0.8, 1 - s.remaining / s.flight);
    }
    for (const e of run.bosses) {
      if (!e.alive) continue;
      if (e.signal) paintBossSignal(ctx, e, pl.r, this.protectWarning);
      if (e.state === 50) {
        const k = 1 - e.leapT / e.leapDur;
        this.warningRing(e.ax, e.ay, e.slamR, e.slamR * .8, k, e.freeze > 0);
        paintSlam(ctx, e, k);
      }
    }
    for (const e of run.enemies) {
      if (!e.alive || e.state !== 1 || (!e.pouncing && e.telegraph <= 0)) continue;
      const paused = (run.freezeT > 0 && !e.boss) || e.freeze > 0 || e.stun > 0;
      if (e.pouncing) {
        const radius = e.contactRange(pl.r);
        this.warningRing(e.ax, e.ay, radius, radius, 1 - e.timer / e.aux, paused);
      }
      if (e.def.behavior === 'burster') this.burstDirections(e, paused);
      if (e.def.behavior === 'charger') this.chargeLane(e, paused);
      if (e.def.behavior === 'kamikaze') {
        const k = clamp(1 - e.timer / (e.def.params?.fuse ?? 0.8), 0, 1);
        const r = e.def.params?.blast ?? 70;
        this.warningRing(e.x, e.y, r, r, k, paused);
      }
    }
    // ------------------------------------------------ y-sorted
    const items = this.items;
    items.length = 0;
    for (const p of vis) if (!p.layer || p.layer === 'sorted') items.push({ y: p.y + (p.sortOffset ?? 0), k: 0, ref: p });
    for (const e of run.enemies) {
      if (!e.alive) continue;
      const margin = e.boss ? 188 : e.elite ? 80 : 54;
      const y = e.y - e.z;
      if (e.x < x0 - margin || e.x > x1 + margin || y < y0 - margin || y > y1 + margin * 1.8) continue;
      const depth = e.y + e.r * 0.9;
      items.push({ y: depth, k: 1, ref: e });
      // Keep the opening cast easy to identify through the greeting. Later,
      // only fade scenery over a nearby threat or a committed attack.
      const close = Math.abs(e.x - pl.x) < 112 && Math.abs(e.y - pl.y) < 105;
      if (e.fade < 0.5 && (close || run.time < 3.65 || e.boss || e.elite || e.telegraph > 0 ||
          e.pouncing || (e.def.behavior === 'charger' && e.state === 2))) {
        this.protect(e.x, y, e.r * 1.15, e.r * 1.9, e.r, depth);
      }
    }
    for (const p of run.projectiles) if (p.alive && p.layer === 0) items.push({ y: p.y + p.r * 0.9, k: 2, ref: p });
    items.sort((a, b) => a.y - b.y);
    this.mark('shadows+sort');
    for (const it of items) {
      if (it.k === 0) this.drawProp(it.ref, false, run);
      else if (it.k === 1) this.drawEnemy(run, it.ref);
      else this.drawProjectile(run, it.ref);
    }

    this.mark('sorted');
    // ------------------------------------------------ air layer
    for (const p of run.projectiles) if (p.alive && p.layer === 1) this.drawProjectile(run, p);
    run.fx.drawParticles(ctx, 1, x0, y0, x1, y1);
    for (const p of vis) if (p.layer === 'overhead') this.drawProp(p, true, run);
    // Let the chef's silhouette mask outgoing attacks and debris. A returning
    // pizza cutter used to cover the chef's face for several frames.
    this.drawPlayer(run);
    // real ingredients float above every prop: a shelf, a tree or an awning never hides the one thing to find
    for (const p of this.pickups) if (p.kind === 'ingredient') this.drawIngredient(p);
    if (dt > 0) this.emitPropFx(run, vis, dt);

    this.mark('air');
    // ------------------------------------------------ lighting
    let darkness = env.ambient.darkness;
    const ramp = run.stage.nightRamp;
    if (ramp) {
      const duration = run.stage.bosses[run.stage.bosses.length - 1].at;
      darkness = ramp[0] + (ramp[1] - ramp[0]) * clamp(run.time / duration, 0, 1);
    }
    run.darkness = darkness;
    clearFastBase();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (darkness > 0.01 && (this.quality === 'high' || darkness > 0.08)) this.drawLighting(run, vis, darkness * 0.84, env.ambient.darkColor);

    this.mark('lighting');
    // texts & bubbles (world space, above lighting)
    ctx.setTransform(z, 0, 0, z, ox, oy);
    setFastBase(z, ox, oy);
    run.fx.drawTexts(ctx, FONT, pl);
    // the HUD's cover in world units. An arrow stops at the fixed top band, above toasts at the bottom edge (short
    // screens) and under toasts at the top that leave it no room below the band. A boss's taunt keeps out of the
    // band and finds a place clear of the toasts and the banner.
    const band = hud.top / this.zoom;
    const below = Math.max(
      hud.toastTop > this.H / 2 ? this.H - hud.toastTop : 0,
      hud.bannerTop > this.H / 2 ? this.H - hud.bannerTop : 0,
    ) / this.zoom;
    const busy: Box[] = [];
    if (hud.toastBottom > hud.toastTop) busy.push([v.x0 + hud.toastLeft / this.zoom, v.y0 + hud.toastTop / this.zoom, v.x0 + hud.toastRight / this.zoom, v.y0 + hud.toastBottom / this.zoom]);
    this.drawIndicators(run, band, below, below ? undefined : busy[0]);
    if (hud.bannerBottom > hud.bannerTop) busy.push([v.x0, v.y0 + hud.bannerTop / this.zoom, v.x1, v.y0 + hud.bannerBottom / this.zoom]);
    // A broken lid can fly much higher than the collision circle. Leave
    // room for the current costume, including during jumps or a charge.
    if (run.fx.bubbles.length) for (const e of run.bosses) {
      if (!e.alive) continue;
      const y = e.y - e.z;
      const spec = spriteSpec(e.def.sprite + (e.bossPhase ? '.rage' : ''));
      const above = Math.max(e.r * 2.15, (spec?.ay ?? 0) * e.scale);
      busy.push([e.x - e.r * 1.5, y - above, e.x + e.r * 1.5, y + e.r]);
    }
    run.fx.drawBubbles(ctx, FONT, { x0: v.x0, y0: v.y0 + band, x1: v.x1, y1: v.y1 }, busy, pl, this.zoom);

    // Incoming shots get the last word, including during a taunt or crit.
    this.drawShots(run);
    this.mark('texts');
    // ------------------------------------------------ screen space post
    clearFastBase();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.drawMotes(run, env.ambient.particles ?? 'none', dt);
    if (!this.vignette) this.buildVignette();
    ctx.globalAlpha = clamp(env.ambient.vignette ?? 0.6, 0, 1) + 0.15;
    ctx.drawImage(this.vignette!, 0, 0, this.canvas.width, this.canvas.height);
    ctx.globalAlpha = 1;
    // freeze tint
    if (run.freezeT > 0) {
      ctx.fillStyle = `rgba(150,215,255,${Math.min(0.22, run.freezeT * 0.1)})`;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    // hurt + low hp
    const lowHp = run.player.hp < run.stats.maxHp * 0.3 && run.state !== 'dead';
    const hurt = run.fx.flashesEnabled
      ? Math.max(run.fx.hurt, lowHp ? 0.25 + 0.15 * Math.sin(this.t * 5) : 0)
      : lowHp ? 0.24 : 0;
    if (hurt > 0.01) {
      const g = ctx.createRadialGradient(this.canvas.width / 2, this.canvas.height / 2, Math.min(this.canvas.width, this.canvas.height) * 0.42, this.canvas.width / 2, this.canvas.height / 2, Math.hypot(this.canvas.width, this.canvas.height) / 2);
      g.addColorStop(0, 'rgba(200,20,10,0)');
      g.addColorStop(1, `rgba(200,20,10,${Math.min(0.5, hurt * 0.45)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    if (run.fx.flash > 0.01) {
      ctx.fillStyle = rgba(run.fx.flashColor, Math.min(0.85, run.fx.flash * 0.75));
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    if (input && input.touchActive) this.drawJoystick(input);
    this.mark('post');
  }

  // =====================================================================

  /** Project standing props down and to the right from their actual footprint.
   * Each silhouette is cached, including for props with an animated flame. */
  private castShadows(vis: PropInst[], z: number, ox: number, oy: number) {
    const ctx = this.ctx;
    ctx.globalAlpha = 0.17;
    for (const p of vis) {
      if (p.layer && p.layer !== 'sorted') continue;
      const s = getSprite(p.sprite);
      if (s.ay < 26) continue;
      const x = p.x + (p.flip ? -2 : 2);
      ctx.setTransform(p.flip ? -z : z, 0, -z * 0.34, -z * 0.19, ox + x * z, oy + (p.y - 4) * z);
      ctx.drawImage(getTinted(p.sprite, '#412338'), -s.ax, -s.ay, s.w, s.h);
    }
    ctx.setTransform(z, 0, 0, z, ox, oy);
    ctx.globalAlpha = 1;
  }

  private protectWarning = (x: number, y: number, r: number) => this.protect(x, y, r, r, r, -Infinity);

  private protect(x: number, y: number, radius: number, above: number, below: number, depth: number) {
    const i = this.sightlineCount++;
    const box = this.sightlines[i] ??= { left: 0, right: 0, top: 0, bottom: 0, depth: 0 };
    box.left = x - radius;
    box.right = x + radius;
    box.top = y - above;
    box.bottom = y + below;
    box.depth = depth;
  }

  /** Feather the frontmost furniture over 16 world pixels. Scenery behind
   * an actor never has to fade, even when their silhouettes intersect. */
  private propOpacity(p: PropInst, overhead: boolean) {
    const s = getSprite(p.sprite);
    const left = p.x - (p.flip ? s.w - s.ax : s.ax), right = left + s.w;
    const top = p.y - s.ay, bottom = top + s.h;
    const depth = overhead ? Infinity : p.y + (p.sortOffset ?? 0);
    let overlap = 0;
    for (let i = 0; i < this.sightlineCount; i++) {
      const box = this.sightlines[i];
      if (depth <= box.depth || box.right <= left || box.left >= right) continue;
      overlap = Math.max(overlap, Math.min(box.right - left, right - box.left, box.bottom - top, bottom - box.top));
      if (overlap >= 16) return 0.26;
    }
    const base = overhead ? 0.92 : 1;
    return base - (base - 0.26) * overlap / 16;
  }

  private drawProp(p: PropInst, overhead = false, run?: Run) {
    const ctx = this.ctx;
    let frame = p.frame ?? 0;
    if (p.animFps) frame = Math.floor(this.t * p.animFps + Math.abs(p.x * 0.013)) + frame;
    const shake = p.shake > 0 && run?.fx.shakeEnabled !== false ? Math.sin(this.t * 70) * p.shake * 2.5 : 0;
    if (run) ctx.globalAlpha = this.propOpacity(p, overhead);
    drawSprite(ctx, p.sprite, frame, p.x + shake, p.y, p.flip ? -1 : 1, 1);
    if (p.hitFlash > 0 && run?.fx.flashesEnabled !== false) {
      const s = getSprite(p.sprite);
      ctx.globalAlpha *= 0.6;
      drawSpriteCanvas(ctx, s, getTinted(p.sprite, '#ffffff', frame % s.frames.length), p.x + shake, p.y, p.flip ? -1 : 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  /** The dashed edge shows the full footprint from frame one. The solid
   * arc and inner fill travel the distance remaining on the actual timer. */
  private warningRing(x: number, y: number, radiusX: number, radiusY: number, elapsed: number, paused = false) {
    const c = this.ctx;
    this.protect(x, y, radiusX + 2, radiusY + 2, radiusY + 2, -Infinity);
    c.beginPath();
    c.ellipse(x, y, radiusX, radiusY, 0, 0, TAU);
    c.strokeStyle = paused ? '#264756' : 'rgba(80,10,26,0.84)';
    c.lineWidth = 5;
    c.stroke();
    c.fillStyle = paused ? 'rgba(87,197,247,0.14)' : 'rgba(255,60,35,0.12)';
    c.fill();
    c.strokeStyle = paused ? '#d0f8ff' : '#ffdad4';
    c.lineWidth = 2.5;
    c.setLineDash([7, 5]);
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = paused ? '#70cff5' : '#ff4528';
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(x, y, radiusX, radiusY, 0, -Math.PI / 2, TAU * elapsed - Math.PI / 2);
    c.stroke();
    c.fillStyle = rgba(paused ? '#70cff5' : '#ff3b2f', 0.12 + elapsed * 0.25);
    c.beginPath();
    c.ellipse(x, y, radiusX * elapsed, radiusY * elapsed, 0, 0, TAU);
    c.fill();
  }

  /** An arrow for each spore, sauce drop or sprinkle about to fly. */
  private burstDirections(e: Enemy, paused: boolean) {
    const c = this.ctx;
    const k = clamp(1 - e.timer / e.aux, 0, 1);
    const reach = 2 * e.r + 10 + k * 11;
    const length = 6 + k * 5;
    this.protect(e.x, e.y - e.z - e.r * .5, reach, reach, reach, -Infinity);
    c.save();
    c.translate(e.x, e.y - e.z - e.r * .5);
    c.beginPath();
    for (let i = 0; i < (e.def.params?.count ?? 8); i++) {
      const a = e.burstAngle(i);
      const u = Math.cos(a), v = Math.sin(a);
      const x = u * (reach - length), y = v * (reach - length);
      c.moveTo(u * reach, v * reach);
      c.lineTo(x - v * 4.7, y + u * 4.7);
      c.lineTo(x + u * 2.4, y + v * 2.4);
      c.lineTo(x + v * 4.7, y - u * 4.7);
      c.closePath();
    }
    c.lineJoin = 'round';
    c.lineWidth = 4;
    c.strokeStyle = paused ? '#123548' : '#611323';
    c.stroke();
    c.lineWidth = 1.65;
    c.strokeStyle = paused ? '#c1f7ff' : '#fff3d4';
    c.stroke();
    c.fillStyle = paused ? '#4dcbee' : k > .65 ? '#ff4427' : '#ffa52c';
    c.fill();
    c.restore();
  }

  /** A locked direction with a visible end. Chevrons count down on the
   * attack clock, so this is readable without colour, sound or flashing. */
  private chargeLane(e: Enemy, paused: boolean) {
    const c = this.ctx;
    const p = e.def.params;
    const track = (p?.dash ?? 400) * (p?.dashTime ?? 0.4);
    const half = e.r * 0.85;
    const len = track + half;
    // A diagonal lane should only fade furniture on the route itself.
    const spacing = Math.max(12, half * 1.65);
    for (let d = 0; d < len; d += spacing) this.protect(e.x + e.ax*d, e.y + e.ay*d, half, half, half, -Infinity);
    const k = clamp(1 - e.timer / (p?.windup ?? 0.5), 0, 1);
    c.save();
    c.translate(e.x, e.y);
    c.rotate(Math.atan2(e.ay, e.ax));
    c.beginPath();
    c.moveTo(0, -half);
    c.lineTo(track, -half);
    c.lineTo(len, 0);
    c.lineTo(track, half);
    c.lineTo(0, half);
    c.closePath();
    c.fillStyle = paused ? 'rgba(40,100,150,.52)' : 'rgba(128,18,24,.47)';
    c.fill();
    c.lineJoin = 'round';
    c.strokeStyle = paused ? '#254957' : '#732321';
    c.lineWidth = 3;
    c.stroke();
    c.strokeStyle = paused ? '#cff5ff' : '#ffe3b0';
    c.lineWidth = 1.4;
    c.stroke();
    c.clip();
    c.fillStyle = paused ? 'rgba(95,208,255,.55)' : 'rgba(255,62,32,.65)';
    c.fillRect(0, -half, len * k, half * 2);
    const start = half + 12;
    const count = Math.max(2, Math.round((track - start) / 23));
    for (let n = 0; n < count; ++n) {
      const t = (n + 0.55) / count;
      const x = start + (track - start) * t;
      const r = Math.min(7, half * 0.6);
      c.beginPath();
      c.moveTo(x - r * 0.5, -r);
      c.lineTo(x + r * 0.52, 0);
      c.lineTo(x - r * 0.5, r);
      c.strokeStyle = paused ? '#204054' : '#6a1318';
      c.lineWidth = 5;
      c.stroke();
      c.strokeStyle = t <= k ? '#fffdea' : paused ? '#a4e7fd' : '#ffb269';
      c.lineWidth = t <= k ? 3.4 : 1.9;
      c.stroke();
    }
    c.restore();
  }

  private drawEnemy(run: Run, e: Enemy) {
    const ctx = this.ctx;
    const def = e.def;
    let sid = def.sprite;
    // Some packaging needs a counter-mirrored print when the actor turns.
    if (e.boss && e.face < 0 && hasSprite(sid + '.left')) sid += '.left';
    if (e.boss && e.bossPhase) sid += '.rage';
    let frame = e.boss ? Math.floor(this.t * 7 + e.id) & 3 : Math.floor(e.anim) & 3;
    // behaviour-specific key frames (the art has poses for these)
    const charging = def.behavior === 'charger' && (e.state === 1 || e.state === 2);
    const boiling = def.behavior === 'kamikaze' && e.state === 1;
    const gesture = e.kitchenPose();
    if (gesture >= 0) {
      sid += '.attack';
      frame = gesture;
    } else if (charging) {
      sid += '.attack';
      frame = e.state === 1 ? (e.timer > (def.params?.windup ?? .5) * .55 ? 0 : 1)
        : e.timer > (def.params?.dashTime ?? .4) * .51 ? 2 : 3;
    } else if (def.behavior === 'hopper') {
      frame = e.state === 1 ? 3 : e.squash > 0.3 ? 1 : 0;
    } else if (def.behavior === 'burster' || def.behavior === 'ghost') {
      frame = Math.floor(this.t * 11 + e.id) & 3; // spin / waving hem play on a timer
    } else if (boiling) {
      sid += '.attack';
      frame = Math.floor(clamp(1 - e.timer / (def.params?.fuse ?? .8), 0, .999) * 4);
    } else if (e.pouncing) {
      sid += '.attack';
      frame = e.leapT === e.leapDur ? 0 : e.leapT > e.leapDur * .64 ? 1 : e.leapT > e.leapDur * .32 ? 2 : 3;
    }
    if (e.boss && e.attackPose > 0 && hasSprite(sid + '.attack')) {
      sid = sid + '.attack';
      frame = e.telegraph > 0 ? 0 : 1;
    }
    const throwing = (def.behavior === 'ranged' || def.behavior === 'lobber' || def.behavior === 'burster') && (e.telegraph > 0 || e.attackPose > 0);
    if (throwing) {
      sid += '.attack';
      frame = e.telegraph > 0 ? (e.telegraph > e.aux * 0.46 ? 0 : 1) : 2;
    }
    if (def.layers && e.layers < def.layers) {
      const lost = def.layers - e.layers;
      const peeled = def.sprite + (lost === 1 ? '_peel1' : '_peel2');
      if (hasSprite(peeled)) sid = peeled;
    }
    if (!hasSprite(sid)) sid = def.sprite;
    const s = getSprite(sid);
    // A little extra screen space for the smallest intruders, particularly
    // on touch screens. Their collision circles stay in world units.
    const size = e.scale * (e.boss ? 1 : this.zoom < 0.85 ? 1.15 : 1.08);
    let scx = size * e.face;
    let scy = size;
    // spawn pop
    let alpha = 1;
    if (e.spawnT > 0) {
      const k = clamp(1 - e.spawnT / (e.boss ? 0.6 : e.elite ? 0.5 : 0.35), 0, 1);
      const b = k < 1 ? 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2) : 1;
      scx *= Math.max(0.05, b);
      scy *= Math.max(0.05, b);
      alpha = Math.min(1, k * 2);
    }
    // squash & stretch
    if (e.squash > 0) {
      scx *= 1 + e.squash * 0.22;
      scy *= 1 - e.squash * 0.18;
    }
    const moving = !throwing && !charging && !boiling && gesture < 0 && Math.abs(e.vx) + Math.abs(e.vy) > 8;
    const bob = moving && e.z === 0 ? -Math.abs(Math.sin(e.anim * Math.PI * 0.5)) * 1.6 : 0;
    let tilt = moving && !e.boss ? Math.sin(e.anim * Math.PI * 0.5) * 0.06 : 0;
    if (e.pouncing && e.leapT < e.leapDur) {
      // mid-leap: stretched at take-off and landing, nose up on the way up and down on the way down
      // (the ground shadow already shrinks with the height)
      const k = 1 - e.leapT / e.leapDur;
      const air = Math.sin(k * Math.PI);
      scx *= 1 - 0.08 * (1 - air);
      scy *= 1 + 0.1 * (1 - air);
      tilt = -e.face * (0.5 - k) * 0.7;
    }
    let x = e.x, y = e.y - e.z + bob;
    if (e.boss && e.state === 50) {
      const k = 1 - e.leapT / e.leapDur;
      if (def.id !== 'b_aglio') frame = k < .52 ? 0 : 1;
      if (run.fx.shakeEnabled) {
        // Turn about the body, not the feet. Panettone is hung upside
        // down to cool, so its special attack is a complete somersault.
        const speed = 1 - 2 * k;
        const reach = speed * speed;
        scx *= 1 - reach * .07;
        scy *= 1 + reach * .09;
        tilt = def.id === 'b_panettone' ? e.face * TAU * k * k * (3 - 2 * k)
          : -e.face * speed * Math.sin(k * Math.PI) * .52;
        // Flying accessories can extend the art box. Keep the pivot on the body.
        const body = e.bossPhase ? getSprite(def.sprite) : s;
        const cy = (body.h * .5 - body.ay) * scy;
        x += cy * Math.sin(tilt);
        y += cy * (1 - Math.cos(tilt));
      }
    }
    // telegraph shake
    if (e.telegraph > 0 && !throwing && run.fx.shakeEnabled && e.freeze <= 0 && (e.boss || run.freezeT <= 0) && e.stun <= 0) x += Math.sin(this.t * 80) * 1.5;
    const ghost = def.behavior === 'ghost' && e.state === 1;
    if (ghost) alpha *= 0.32 + Math.sin(this.t * 10) * 0.06;
    // phased out of existence (invulnerable boss): translucent and shimmering
    if (e.fade > 0) alpha *= 1 - e.fade * (0.74 + Math.sin(this.t * 9 + e.id) * 0.06);
    // elite glow
    if (e.elite) {
      const pulse = 0.55 + Math.sin(this.t * 5 + e.id) * 0.25;
      ctx.globalAlpha = pulse * alpha;
      ctx.globalCompositeOperation = 'lighter';
      drawSpriteCanvas(ctx, s, getTinted(sid, '#ffc83a', frame % s.frames.length), x, y - 2, scx * 1.14, scy * 1.12, tilt);
      ctx.globalCompositeOperation = 'source-over';
    }
    const frozen = (run.freezeT > 0 && !e.boss) || e.freeze > 0;
    const warning = e.telegraph > 0 && !throwing && !frozen && (e.boss || e.stun <= 0);
    if (warning) {
      ctx.globalAlpha = alpha * (run.fx.flashesEnabled ? .81 + .18 * Math.sin(this.t * 14) : .93);
      drawWarningOutline(ctx, s, frame % s.frames.length, x, y, scx, scy, tilt);
      ctx.globalAlpha = alpha;
    } else if (alpha !== 1 || e.elite) ctx.globalAlpha = alpha;
    drawSpriteCanvas(ctx, s, s.frames[frame % s.frames.length], x, y, scx, scy, tilt);
    // A flurry of rapid hits used to hide a boss's face and attack pose
    // under near-continuous white. Keep windups particularly readable.
    let tint: string | null = null;
    let ta = 0;
    if (e.flash > 0 && run.fx.flashesEnabled) {
      tint = '#ffffff';
      ta = Math.min(warning ? .19 : e.boss ? .31 : .6, e.flash / (e.boss ? .22 : .1));
    }
    else if (frozen) { tint = '#8fd4ff'; ta = 0.55; }
    else if (e.burn > 0) { tint = '#ff7a1a'; ta = 0.18 + 0.12 * Math.sin(this.t * 20 + e.id); }
    else if (e.buff > 0) { tint = '#b5f05a'; ta = 0.22; }
    else if (e.slow > 0 && e.slowAmt > 0.2) { tint = '#7de38a'; ta = 0.2; }
    if (tint) {
      ctx.globalAlpha = ta * alpha;
      const img = getTinted(sid, tint, frame % s.frames.length);
      drawSpriteCanvas(ctx, s, img, x, y, scx, scy, tilt);
    }
    if (tint || alpha !== 1) ctx.globalAlpha = 1;
    // Let the player see exactly what just fed the pot, even after its
    // victim has left the simulation. The bite lands as the jaws close.
    if (e.meal && gesture >= 0 && gesture < 2 && run.fx.shakeEnabled) {
      const m = e.meal;
      const t = clamp(2 * (1 - e.attackPose / DEVOUR.bite), 0, 1);
      const pull = t * t * (3 - 2 * t);
      const bite = 1 - t * t;
      const bx = m.x + (x + 2 * scx - m.x) * pull;
      const by = m.y + (y + 6 * scy - m.y) * pull - Math.sin(Math.PI * t) * 11;
      drawSprite(ctx, m.sprite, m.frame, bx, by, m.sx * bite, m.sy * bite, e.face * t * 1.6);
    }
    // A gingham basket identifies its carrier before the first hit. A
    // short gauge underneath reads independently of the shape of the food.
    if (e.elite && e.spawnT < 0.18) {
      const hy = y - s.ay * size - 12 + Math.sin(this.t * 4 + e.id) * 2;
      ctx.fillStyle = '#532722';
      ctx.beginPath();
      ctx.arc(x, hy, 12.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffdb69';
      ctx.beginPath();
      ctx.arc(x, hy, 10.8, 0, TAU);
      ctx.fill();
      drawSprite(ctx, 'pickup.chest', 0, x, hy + 0.5, 0.52, 0.52);
    }
    if ((e.elite || e.layers > 0) && e.hp < e.maxHp) {
      const w = e.r * 1.6;
      const hy = e.elite ? y + e.r * 0.95 : y - e.r * 2.1 * e.scale / Math.max(1, e.scale) - 8;
      ctx.fillStyle = 'rgba(30,14,10,0.75)';
      ctx.fillRect(x - w / 2 - 1, hy - 1, w + 2, 5);
      ctx.fillStyle = e.elite ? '#ffc83a' : '#d98ad9';
      ctx.fillRect(x - w / 2, hy, w * clamp(e.hp / e.maxHp, 0, 1), 3);
    }
  }

  /** A plate opens at the exact centre and radius of the attack. It sits
   * behind enemy warnings, heroes and props, even when the arena is full. */
  private drawService(run: Run) {
    const wave = run.service.wave!;
    const t = (run.time - wave.at) / (wave.full ? 1.05 : 0.82);
    if (t < 0 || t >= 1) return;
    const c = this.ctx;
    const k = Math.min(1, t / 0.78);
    const size = wave.radius / 238 * (1 - 0.82 * (1 - k) ** 3);
    const alpha = Math.min(1, (t + 0.05) * 10, (1 - t) * 1.95);
    c.save();
    c.translate(wave.x, wave.y);
    c.scale(size, size * 0.85);
    if (run.fx.shakeEnabled) c.rotate(0.23 * (1 - k) ** 2 + 0.08 * (run.service.count % 3));
    c.globalAlpha = alpha * (run.fx.flashesEnabled ? 0.92 : 0.5);
    c.drawImage(getSprite('fx.servizio').frames[0], -256, -256, 512, 512);
    c.restore();
  }

  private drawPlayer(run: Run) {
    const ctx = this.ctx;
    const p = run.player;
    const primary = run.weapons[0];
    const down = run.state === 'dying' || run.state === 'dead';
    const pose = primary && !down ? gestureFrame(primary.cd, run.time - p.attackAt) : -1;
    const windup = pose === 0 || pose === 1;
    const sid = run.char.sprite + (pose < 0 ? '' : windup && primary.def.evolution ? '.charge' : '.attack');
    if (!hasSprite(sid)) return;
    const s = getSprite(sid);
    const face = pose >= 2 ? p.attackFace : p.face;
    const frame = pose >= 0 ? pose : p.moving ? Math.floor(p.anim * s.frames.length / 4) % s.frames.length : 0;
    const breathe = p.moving ? 0 : Math.sin(this.t * 3) * 0.015;
    const bob = p.moving ? -Math.abs(Math.sin(p.anim * Math.PI * 0.5)) * 2 : 0;
    const tilt = p.moving ? Math.sin(p.anim * Math.PI * 0.5) * 0.04 + p.vx * 0.0003 : 0;
    let alpha = 1;
    if (p.iframes > 0 && run.state === 'playing' && !run.autopilot) alpha = run.fx.flashesEnabled ? 0.75 + 0.25 * Math.cos(this.t * 16) : 0.76;
    if (down) {
      const k = clamp(1 - run.deathT / 2.2, 0, 1);
      ctx.globalAlpha = 1;
      drawSpriteCanvas(ctx, s, s.frames[0], p.x, p.y + k * 6, p.face * (1 + k * 0.2), 1 - k * 0.45, p.face * k * 1.4);
      return;
    }
    ctx.drawImage(this.chefMark, p.x - 31, p.y + 3, 62, 24);
    if (p.slowT > 0) {
      // The pot, syrup and spilled sauces all impede movement. Keep this
      // visible under the feet and independent of the cause or floor tint.
      const y = p.y + (run.fx.shakeEnabled ? 1.5 * Math.sin(this.t * 7) : 0);
      ctx.beginPath();
      for (let side = -1; side <= 1; side += 2) {
        const x = p.x + side * 27;
        for (let j = 0; j < 2; j++) {
          const top = y + j * 6;
          ctx.moveTo(x - 4.5, top);
          ctx.lineTo(x, top + 3);
          ctx.lineTo(x + 4.5, top);
        }
      }
      ctx.lineJoin = 'round';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#283b60';
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#9bfbff';
      ctx.stroke();
    }
    ctx.globalAlpha = alpha;
    drawSpriteCanvas(ctx, s, s.frames[frame % s.frames.length], p.x, p.y + bob, face, 1 + breathe, tilt);
    if (p.hurtT > 0 && run.fx.flashesEnabled) {
      ctx.globalAlpha = clamp(p.hurtT / 0.3, 0, 1) * 0.5;
      drawSpriteCanvas(ctx, s, getTinted(sid, '#ff3b2f', frame % s.frames.length), p.x, p.y + bob, face, 1 + breathe, tilt);
    }
    ctx.globalAlpha = 1;
    if (p.hp >= run.stats.maxHp) return;
    // The HUD carries exact numbers. Show a short local gauge while hurt.
    const w = 42;
    const hpk = clamp(p.hp / run.stats.maxHp, 0, 1);
    ctx.fillStyle = '#2c1a21';
    ctx.beginPath();
    roundRectPath(ctx, p.x - w / 2 - 2, p.y + 25, w + 4, 8, 4);
    ctx.fill();
    ctx.fillStyle = hpk > 0.5 ? '#91e967' : hpk > 0.25 ? '#ffc23a' : '#ff4b3e';
    ctx.beginPath();
    roundRectPath(ctx, p.x - w / 2, p.y + 27, Math.max(2, w * hpk), 4, 2);
    ctx.fill();
  }

  private drawPickup(p: Pickup) {
    const ctx = this.ctx;
    if (!hasSprite(p.sprite)) return;
    const bob = Math.sin(p.t * 4 + p.x * 0.1) * 1.8 - 2;
    if (p.kind === 'chest') {
      // light beam
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(p.x, p.y - 120, p.x, p.y);
      const col = p.gold ? '255,210,80' : '255,240,200';
      g.addColorStop(0, `rgba(${col},0)`);
      g.addColorStop(1, `rgba(${col},${0.35 + Math.sin(p.t * 3) * 0.1})`);
      ctx.fillStyle = g;
      ctx.fillRect(p.x - 14, p.y - 120, 28, 120);
      ctx.globalCompositeOperation = 'source-over';
    }
    let frame = 0;
    if (p.kind === 'coin') frame = Math.floor(p.t * 10) & 3;
    if (p.kind === 'ingredient') {
      this.drawIngredientRing(p); // the badge itself floats in the air layer
      return;
    }
    const big = p.kind === 'xp' && p.value >= 25;
    if (big || p.kind === 'chest' || p.kind === 'bell' || p.kind === 'spumante' || p.kind === 'gelato') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.45 + Math.sin(p.t * 5) * 0.15;
      const gs = glowSprite(p.kind === 'gelato' ? '#9fdcff' : p.kind === 'xp' && p.value < 100 ? '#ffffff' : '#ffd34d');
      const r = p.r * 2.6;
      ctx.drawImage(gs, p.x - r, p.y - p.z + bob - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    const sp = p.kind === 'chest' && p.gold ? 'pickup.chest_gold' : p.sprite;
    drawSprite(ctx, hasSprite(sp) ? sp : p.sprite, frame, p.x, p.y - p.z + bob);
    const g = (p.t * 0.7 + (p.x * 0.013 + p.y * 0.007)) % 2.2;
    if (g >= 0 && g < 0.25 && (this.quality === 'high' || p.kind !== 'xp')) {
      const k = Math.sin((g / 0.25) * Math.PI);
      const sx = p.x + p.r * 0.35, sy = p.y - p.z + bob - p.r * 0.45;
      ctx.fillStyle = `rgba(255,255,255,${0.9 * k})`;
      ctx.beginPath();
      const L = 5 * k + 1;
      ctx.moveTo(sx, sy - L); ctx.lineTo(sx + 1.2, sy - 1.2); ctx.lineTo(sx + L, sy); ctx.lineTo(sx + 1.2, sy + 1.2);
      ctx.lineTo(sx, sy + L); ctx.lineTo(sx - 1.2, sy + 1.2); ctx.lineTo(sx - L, sy); ctx.lineTo(sx - 1.2, sy - 1.2);
      ctx.closePath();
      ctx.fill();
    }
  }

  /** A real ingredient's mark on the floor (drawn with the other pickups, under props and characters): a pulsing ring. */
  private drawIngredientRing(p: Pickup) {
    const ctx = this.ctx;
    const k = (p.t * 0.8) % 1;
    ctx.strokeStyle = `rgba(255,214,90,${0.7 * (1 - k)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 6, 14 + k * 26, (14 + k * 26) * 0.42, 0, 0, TAU);
    ctx.stroke();
  }

  /** A real ingredient (air layer, above every prop): golden glow, gold-rimmed badge, bobbing sprite. */
  private drawIngredient(p: Pickup) {
    const ctx = this.ctx;
    const bob = Math.sin(p.t * 3.2) * 3 - 6;
    const y = p.y - p.z + bob - 8;
    // golden glow
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.55 + Math.sin(p.t * 5) * 0.15;
    const g = glowSprite('#ffd34d');
    ctx.drawImage(g, p.x - 40, y - 40, 80, 80);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    // gold-rimmed badge
    ctx.fillStyle = '#fff8e6';
    ctx.strokeStyle = '#2b1712';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(p.x, y, 17, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#e8b030';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(p.x, y, 15.2, 0, TAU);
    ctx.stroke();
    if (hasSprite(p.sprite)) drawSprite(ctx, p.sprite, 0, p.x, y, 1.1, 1.1);
    // twinkle
    const tw = (p.t * 1.3) % 1.6;
    if (tw < 0.3) {
      const s = Math.sin((tw / 0.3) * Math.PI) * 7;
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.moveTo(p.x + 11, y - 12 - s); ctx.lineTo(p.x + 12.2, y - 13.2); ctx.lineTo(p.x + 11 + s, y - 12); ctx.lineTo(p.x + 12.2, y - 10.8);
      ctx.lineTo(p.x + 11, y - 12 + s); ctx.lineTo(p.x + 9.8, y - 10.8); ctx.lineTo(p.x + 11 - s, y - 12); ctx.lineTo(p.x + 9.8, y - 13.2);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawSpills(list: Area[], rim: string) {
    if (!list.length) return;
    const ctx = this.ctx;
    for (const a of list) if (SPILLS[a.kind]) {
      ctx.globalAlpha = hazardOpacity(a);
      const scale = a.r / SPILL_RADIUS;
      drawSprite(ctx, rim, 0, a.x, a.y, scale, scale);
    }
    let prev: Area | undefined;
    for (const a of list) {
      const sprite = SPILLS[a.kind];
      if (sprite) {
        const scale = a.r / SPILL_RADIUS;
        const join = prev && a.kind === prev.kind && a.frame && (prev.x - a.x) ** 2 + (prev.y - a.y) ** 2 < 2 * a.r * a.r;
        ctx.globalAlpha = hazardOpacity(a) * .98;
        drawSprite(ctx, sprite, join ? 1 : 0, a.x, a.y, a.rot < Math.PI ? scale : -scale, scale);
        prev = a;
      } else {
        ctx.globalAlpha = 1;
        this.drawArea(a);
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawArea(a: Area) {
    const ctx = this.ctx;
    const k = a.life / a.max;
    const fadeIn = clamp((a.max - a.life) / 0.2, 0, 1);
    const fade = a.enemy ? hazardOpacity(a) : Math.min(fadeIn, clamp(a.life / .5, 0, 1));
    if (a.kind === 'warning') {
      if (a.enemy) this.warningRing(a.x, a.y, a.r, a.r * 0.8, 1 - k);
      else {
        ctx.beginPath();
        ctx.ellipse(a.x, a.y, a.r, a.r * 0.8, 0, 0, TAU);
        ctx.strokeStyle = 'rgba(255,155,61,0.85)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = rgba('#ff9b3d', 0.12 + (1 - k) * 0.25);
        ctx.beginPath();
        ctx.ellipse(a.x, a.y, a.r * (1 - k), a.r * 0.8 * (1 - k), 0, 0, TAU);
        ctx.fill();
      }
      return;
    }
    if (a.kind === 'cheese' || a.kind === 'stink') {
      const stink = a.kind === 'stink';
      if (stink) {
        // the green glow alone is a faint wash with no edge on a dark floor: a murky pool lies under it,
        // exactly where the cloud slows and hurts
        ctx.fillStyle = rgba('#5c9c12', 0.32 * fade);
        ctx.beginPath();
        ctx.ellipse(a.x, a.y, a.r, a.r * HAZARD_Y, 0, 0, TAU);
        ctx.fill();
      }
      // clouds: soft glow (cheese dust, garlic stink)
      ctx.globalAlpha = (stink ? 0.8 + Math.sin(this.t * 4 + a.rot) * 0.08 : 0.55) * fade;
      const gs = glowSprite(stink ? '#a8d84a' : '#f6ecc4');
      ctx.drawImage(gs, a.x - a.r * 1.3, a.y - a.r, a.r * 2.6, a.r * 2);
      ctx.globalAlpha = 1;
      if (stink) {
        // …and a rim of bright dashes crawls round its edge (dark under-stroke: it reads on pale floors too)
        ctx.beginPath();
        ctx.ellipse(a.x, a.y, a.r, a.r * HAZARD_Y, 0, 0, TAU);
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = rgba('#24400a', 0.5 * fade);
        ctx.stroke();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = rgba('#c4ff45', (0.88 + Math.sin(this.t * 4 + a.rot) * 0.1) * fade);
        ctx.setLineDash([10, 6]);
        ctx.lineDashOffset = -(this.t * 12 + a.rot * 16);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;
      }
      if (a.kind === 'cheese') {
        const sc = a.r / SPILL_RADIUS;
        ctx.globalAlpha = fade;
        drawSprite(ctx, 'fx.cheese_dust', 0, a.x, a.y, sc, sc);
        ctx.globalAlpha = 1;
        // the pale glow alone vanishes on light floors, so every cheese cloud gets an amber rim where it
        // slows, and a cream ring swells out to it every 0.42 s
        ctx.lineWidth = 3;
        ctx.strokeStyle = rgba('#c9973a', 0.7 * fade);
        ctx.beginPath();
        ctx.ellipse(a.x, a.y, a.r, a.r * HAZARD_Y, 0, 0, TAU);
        ctx.stroke();
        const ph = ((this.t + a.rot) % 0.42) / 0.42;
        const rr = a.r * (0.8 + 0.18 * ph);
        ctx.lineWidth = 2.2 * (1 - ph) + 0.6;
        ctx.strokeStyle = rgba('#fff3c8', 0.85 * (1 - ph) * fade);
        ctx.beginPath();
        ctx.ellipse(a.x, a.y, rr, rr * HAZARD_Y, 0, 0, TAU);
        ctx.stroke();
      }
      if (a.damage) this.hotRim(a, fade);
      return;
    }
    const sid = PATCHES[a.kind];
    if (sid && hasSprite(sid)) {
      const s = getSprite(sid);
      const scale = (a.r * 2) / s.w;
      ctx.globalAlpha = fade * (a.kind === 'fire' ? 1 : 0.92);
      const frame = s.frames.length > 1 ? Math.floor(this.t * 10 + a.rot * 3) % s.frames.length : a.frame;
      drawSprite(ctx, sid, frame, a.x, a.y, scale, scale * 0.8, a.kind === 'fire' ? 0 : a.rot * 0.2);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = rgba(a.kind === 'fire' ? '#ff6a1f' : '#fff4dc', 0.4 * fade);
      ctx.beginPath();
      ctx.ellipse(a.x, a.y, a.r, a.r * 0.8, 0, 0, TAU);
      ctx.fill();
    }
    if (a.kind === 'fire') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.35 * fade * (0.8 + Math.sin(this.t * 13 + a.rot) * 0.2);
      const gs = glowSprite('#ff7b2e');
      ctx.drawImage(gs, a.x - a.r * 1.4, a.y - a.r * 1.2, a.r * 2.8, a.r * 2.4);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (a.enemy && a.damage) this.hotRim(a, fade);
    }
  }

  private hotRim(a: Area, fade: number) {
    this.ctx.globalAlpha = fade;
    const scale = a.r / SPILL_RADIUS;
    drawSprite(this.ctx, 'fx.hot_rim', 0, a.x, a.y, scale, scale);
    this.ctx.globalAlpha = 1;
  }

  private drawAuras(run: Run) {
    const ctx = this.ctx;
    const p = run.player;
    for (const w of run.weapons) {
      const evo = w.def.id === 'forno_legna';
      if ((!evo && w.def.id !== 'forno') || !w.state.r) continue;
      const r = w.state.r as number;
      const pulse = run.fx.flashesEnabled ? (w.state.pulse as number) || 0 : 0.4;
      const sc = r / HEARTH_RADIUS;
      ctx.globalAlpha = (evo ? 0.65 : 0.55) + pulse * 0.22;
      drawSprite(ctx, evo ? 'fx.woodoven' : 'fx.oven', 0, p.x, p.y, sc, sc);
      if (evo && this.quality === 'high') {
        // Each lick has a fixed hearth position and a different phase.
        // No camera jitter, particles, or per-frame randomness.
        const t = run.fx.shakeEnabled ? this.t : 0;
        for (let i = 0; i < 9; i++) {
          const a = i * (TAU / 9) + 0.28;
          const s = (0.53 + 0.15 * Math.sin(t * 5 + i * 2.4) + pulse * 0.15) * Math.min(sc, 1.28);
          ctx.globalAlpha = 0.78;
          drawSprite(ctx, 'fx.flame', Math.floor(t * 9) + i, p.x + Math.cos(a) * r * 0.94, p.y + Math.sin(a) * r * 0.94 - s * 9, s, s);
        }
      }
      ctx.globalAlpha = 1;
    }
    // Both slow the chef on entry. The outer line is the actual distance
    // test, with icicles for the cold pot and syrup bubbles for the bottle.
    for (const e of run.enemies) {
      if (!e.alive || e.def.behavior !== 'aura' || !run.onScreen(e.x, e.y, 120)) continue;
      const r = e.def.params?.r ?? 95;
      const active = (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < r * r;
      ctx.globalAlpha = active ? 0.96 : 0.63;
      drawSprite(ctx, e.def.id === 'conservante' ? 'fx.syrup' : 'fx.chill', 0, e.x, e.y, r / HEARTH_RADIUS, r / HEARTH_RADIUS);
    }
    ctx.globalAlpha = 1;
  }

  private drawProjectile(run: Run, p: Projectile) {
    const ctx = this.ctx;
    if (p.draw) {
      p.draw(ctx, p);
      return;
    }
    // Ease the drawing out of the throwing hand. The short hand-off is
    // visual only, preserving point-blank hits and exact landing markers.
    let x = p.x, y = p.y;
    if (p.t < 0.18) {
      const travel = 1 - (p.t / 0.18) ** 2;
      if (p.kind === 'arc') {
        x += Math.sign(p.vx) * 32 * travel * travel;
      } else if (p.kind === 'lob' && p.sprite === 'proj.peperoncino') {
        x += Math.sign(p.tx - p.ox) * 23 * travel * travel;
      } else if (p.kind === 'boomerang') {
        x += Math.sign(p.vx) * 16 * travel * travel;
        y -= 8 * travel * travel;
      }
    }
    const v = run.view;
    if (p.kind !== 'sweep' && p.kind !== 'tornado') {
      const margin = 52 + p.r + (this.quality === 'high' ? 100 : 0);
      if (x < v.x0 - margin || x > v.x1 + margin || y - p.z < v.y0 - margin || y - p.z > v.y1 + margin) return;
    }
    switch (p.kind) {
      case 'sweep':
        this.drawSweep(run, p);
        return;
      case 'tornado':
        this.drawTornado(p);
        return;
      case 'lob':
      case 'rain': {
        // shadow
        const k = p.kind === 'rain' ? clamp(1 - p.z / 600, 0.1, 1) : 1;
        ctx.fillStyle = `rgba(30,16,10,${0.25 * k})`;
        ctx.beginPath();
        const sr = (p.kind === 'rain' ? Math.max(8, p.r * 0.6) : 10) * k;
        ctx.ellipse(x, y, sr, sr * 0.4, 0, 0, TAU);
        ctx.fill();
        if (this.quality === 'high') drawTrail(ctx, p, x, y - p.z, run.player, 1);
        if (p.glow) this.glow(x, y - p.z, 26 * p.scale, p.glow, 0.7);
        if (p.sprite) drawSprite(ctx, p.sprite, 0, x, y - p.z, p.scale, p.scale, p.rot);
        return;
      }
      default:
        break;
    }
    if (!p.sprite) return;
    if (p.kind === 'roller') {
      ctx.fillStyle = 'rgba(30,16,10,0.25)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + p.r * 0.85, p.r * 0.9, p.r * 0.3, 0, 0, TAU);
      ctx.fill();
    }
    let alpha = 1;
    if (p.kind === 'orbit' && p.life < 0.3) alpha = p.life / 0.3;
    if (p.kind === 'bounce' && p.life < 0.25) alpha = p.life / 0.25;
    if (this.quality === 'high') drawTrail(ctx, p, x, y, run.player, alpha);
    if (p.glow) this.glow(x, y, Math.max(16, p.r * 2.2) * p.scale, p.glow, 0.5 * alpha);
    ctx.globalAlpha = alpha;
    const sy = p.kind === 'arc' && p.t < 0.1 ? 0.55 + p.t * 4.5 : 1;
    drawSprite(ctx, p.sprite, p.frame, x, y, p.scale, p.scale * sy, p.rot);
    ctx.globalAlpha = 1;
  }

  private glow(x: number, y: number, r: number, color: string, a: number) {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a;
    ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  private drawSweep(run: Run, p: Projectile) {
    const ctx = this.ctx;
    const pl = run.player;
    const k = clamp(p.t / p.max, 0, 1);
    const fade = 1 - Math.pow(k, 3);
    const px = pl.x, py = pl.y - 12;
    if (p.arc) {
      // Nonna sweeps twice, left or right according to the chef's facing.
      const a = k * TAU * 2 * p.dir;
      const r = p.radius;
      drawArc(ctx, 'fx.nonnaSpin', 0, px, py, r, 0.85, a, p.dir, fade * 0.93);
      const tipX = px + Math.cos(a) * r * 0.79;
      const tipY = py + Math.sin(a) * r * 0.67;
      if (p.glow) this.glow(tipX, tipY, 34, p.glow, 0.54 * fade);
      drawSprite(ctx, p.sprite, 0, tipX, tipY, 1.15, 1.15, a + Math.PI / 2);
      return;
    }
    const dir = p.dir;
    const reach = p.w * 0.95;
    const a0 = -1.25, a1 = 1.15;
    const ease = 1 - Math.pow(1 - Math.min(1, k * 1.6), 3);
    const ang = a0 + (a1 - a0) * ease;
    const baseY = py + p.oy;
    // smear (crescent)
    ctx.save();
    ctx.translate(px, baseY);
    ctx.scale(dir, 1);
    ctx.globalAlpha = 0.55 * fade;
    const grad = ctx.createRadialGradient(0, 0, reach * 0.25, 0, 0, reach);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.6, 'rgba(255,199,62,0.38)');
    grad.addColorStop(0.92, 'rgba(255,241,185,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,0.95)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, reach, reach * 0.55, 0, a0, ang);
    ctx.ellipse(0, 0, reach * 0.42, reach * 0.24, 0, ang, a0, true);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.92 * fade;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const r = reach * (1.01 - i * 0.074);
      ctx.strokeStyle = i === 1 ? '#ffb52e' : '#fffcde';
      ctx.lineWidth = i === 0 ? 2.8 : 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.55, 0, a0 + (ang-a0) * (i === 0 ? 0.07 : i === 1 ? 0.42 : 0.24), ang);
      ctx.stroke();
    }
    ctx.restore();
    // rolling pin at the swing tip
    const tipX = px + dir * Math.cos(ang) * reach * 0.62;
    const tipY = baseY + Math.sin(ang) * reach * 0.34;
    drawSprite(ctx, p.sprite, 0, tipX, tipY, dir * (0.95 + p.w / 300), 0.95 + p.w / 300, dir * (ang + Math.PI / 2) * 0.9);
  }

  private drawTornado(p: Projectile) {
    const s = p.r / 54;
    const frame = Math.floor(p.t * 15) + p.id;
    this.ctx.globalAlpha = 0.88;
    drawSprite(this.ctx, 'fx.cacio', frame, p.x, p.y, s, s);
    this.ctx.globalAlpha = 1;
  }

  private drawShots(run: Run) {
    const ctx = this.ctx;
    for (const s of run.shots) {
      if (!s.alive) continue;
      const py = s.y - s.z;
      const v = run.view;
      if (s.x < v.x0 - 54 || s.x > v.x1 + 54 || py < v.y0 - 54 || py > v.y1 + 54) continue;
      if (s.flight) {
        ctx.fillStyle = 'rgba(40,10,10,0.25)';
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, 7, 3, 0, 0, TAU);
        ctx.fill();
      }
      this.glow(s.x, py, 18, '#ff4a2a', 0.53);
      if (s.z < 14) {
        // A red rim and a pale leading edge distinguish dangerous food from
        // drops. The leading edge points along the actual velocity vector.
        const angle = Math.atan2(s.vy, s.vx);
        const size = Math.max(6, s.r * 0.9 + 1.5);
        ctx.beginPath();
        ctx.arc(s.x, py, size, 0, TAU);
        ctx.strokeStyle = '#7d1220';
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.strokeStyle = '#ff5231';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s.x, py, size + 0.8, angle - 1.26, angle + 1.26);
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = '#fff6b8';
        ctx.stroke();
      }
      if (SHOT_TRAIL.has(s.sprite)) {
        // two fading puffs behind it: the shot reads as moving, and shows where it is heading
        ctx.globalAlpha = 0.3;
        drawSprite(ctx, s.sprite, 0, s.x - s.vx * 0.13, s.y - s.z - s.vy * 0.13, s.scale * 0.62, s.scale * 0.62, s.rot);
        ctx.globalAlpha = 0.56;
        drawSprite(ctx, s.sprite, 0, s.x - s.vx * 0.065, s.y - s.z - s.vy * 0.065, s.scale * 0.82, s.scale * 0.82, s.rot);
        ctx.globalAlpha = 1;
      }
      if (hasSprite(s.sprite)) drawSprite(ctx, s.sprite, 0, s.x, s.y - s.z, s.scale, s.scale, s.rot);
      else {
        ctx.fillStyle = '#e8312a';
        ctx.beginPath();
        ctx.arc(s.x, s.y - s.z, s.r, 0, TAU);
        ctx.fill();
      }
    }
  }

  private emitPropFx(run: Run, vis: PropInst[], dt: number) {
    // pigeons take off when the chef gets close
    const pl = run.player;
    for (let i = vis.length - 1; i >= 0; i--) {
      const p = vis[i];
      if (!p.sprite.includes('pigeon')) continue;
      const dx = p.x - pl.x, dy = p.y - pl.y;
      if (dx * dx + dy * dy > 120 * 120) continue;
      run.world.destroy(p);
      vis.splice(i, 1);
      const dir = dx >= 0 ? 1 : -1;
      run.fx.sprite(p.x, p.y - 6, 'fx.pigeon_fly', { vx: dir * (120 + Math.random() * 60), vy: -60 - Math.random() * 40, vz: 140, life: 1.6, size: dir, size1: dir * 0.75, fps: 12, frame: 0 });
      run.fx.burst(p.x, p.y - 4, 3, { sprite: 'fx.feather', speed: 60, size: 1, life: 1.4, gravity: 30, up: 40, shrink: false, spin: 4 });
    }
    if (this.quality === 'low') return;
    for (const p of vis) {
      if (!p.fx) continue;
      p.fxT -= dt * (p.fx.rate ?? 1);
      if (p.fxT > 0) continue;
      const x = p.x + (p.fx.ox ?? 0), y = p.y + (p.fx.oy ?? 0);
      switch (p.fx.kind) {
        case 'steam':
          p.fxT = 0.35;
          run.fx.sprite(x + (Math.random() - 0.5) * 10, y, 'fx.steam', { vy: -26, vx: (Math.random() - 0.5) * 8, life: 1.6, size: 0.6, size1: 1.3, alpha: 0.5 });
          break;
        case 'smoke':
          p.fxT = 0.5;
          run.fx.sprite(x, y, 'fx.puff', { vy: -20, vx: 6, life: 2, size: 0.4, size1: 1.1, alpha: 0.35 });
          break;
        case 'flame':
          p.fxT = 0.08;
          run.fx.burst(x + (Math.random() - 0.5) * 16, y, 1, { colors: ['#ffd34d', '#ff8a2a', '#ff4b1f'], speed: 20, size: 3, life: 0.5, additive: true, angle: -Math.PI / 2, spread: 0.5 });
          break;
        case 'sparkle':
          p.fxT = 0.6;
          run.fx.sprite(x + (Math.random() - 0.5) * 20, y + (Math.random() - 0.5) * 12, 'fx.spark', { life: 0.6, size: 0.5, size1: 0, additive: true, vr: 3 });
          break;
        case 'drip':
          p.fxT = 0.9;
          run.fx.burst(x, y, 1, { color: '#9fd0ff', speed: 0, size: 1.6, life: 0.6, gravity: 300, layer: 1 });
          break;
        case 'bubbles':
          p.fxT = 0.25;
          run.fx.burst(x + (Math.random() - 0.5) * 14, y, 1, { color: 'rgba(255,255,255,0.7)', speed: 10, size: 2, life: 0.6, angle: -Math.PI / 2, spread: 0.3 });
          break;
        case 'fountain':
          p.fxT = 0.05;
          run.fx.burst(x, y, 1, { colors: ['#cdeeff', '#9fd6ff', '#ffffff'], speed: 70, size: 2.2, life: 0.8, gravity: 260, up: 180, angle: -Math.PI / 2, spread: 2.4 });
          break;
        case 'leaves':
          p.fxT = 1.2;
          run.fx.burst(x + (Math.random() - 0.5) * 30, y, 1, { colors: ['#5fae4a', '#8ccf5a'], speed: 18, size: 2.4, life: 2.2, gravity: 30 });
          break;
        case 'pigeons':
          p.fxT = 2.5;
          if (Math.hypot(run.player.x - x, run.player.y - y) < 160) {
            run.fx.burst(x, y, 4, { sprite: 'fx.feather', speed: 90, size: 1, life: 1.6, gravity: 40, up: 60, shrink: false, spin: 4 });
          }
          break;
      }
    }
  }

  private drawLighting(run: Run, vis: PropInst[], darkness: number, darkColor: string) {
    const lc = this.lctx;
    const L = this.light;
    const scale = 0.5; // light map at half css resolution
    lc.globalCompositeOperation = 'source-over';
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.clearRect(0, 0, L.width, L.height);
    lc.fillStyle = rgba(darkColor, clamp(darkness, 0, 0.92));
    lc.fillRect(0, 0, L.width, L.height);
    lc.globalCompositeOperation = 'destination-out';
    const brush = getLightBrush();
    const toSX = (x: number) => ((x - this.camX) * this.zoom + this.W / 2) * scale;
    const toSY = (y: number) => ((y - this.camY) * this.zoom + this.H / 2) * scale;
    const put = (x: number, y: number, r: number, a: number) => {
      const sx = toSX(x), sy = toSY(y), sr = r * this.zoom * scale;
      if (sx < -sr || sy < -sr || sx > L.width + sr || sy > L.height + sr) return;
      lc.globalAlpha = clamp(a, 0, 1);
      lc.drawImage(brush, sx - sr, sy - sr, sr * 2, sr * 2);
    };
    // player light
    put(run.player.x, run.player.y - 10, 230, 0.95);
    const glowList: { x: number; y: number; r: number; c: string; a: number }[] = [];
    for (const p of vis) {
      if (!p.light) continue;
      const fl = p.light.flicker ? 1 - p.light.flicker * 0.5 * (0.5 + 0.5 * Math.sin(this.t * 13 + p.x)) * (0.6 + 0.4 * Math.sin(this.t * 7.7 + p.y)) : 1;
      const I = (p.light.intensity ?? 1) * fl;
      const lx = p.x + (p.light.ox ?? 0), ly = p.y + (p.light.oy ?? 0);
      put(lx, ly, p.light.r, I);
      glowList.push({ x: lx, y: ly, r: p.light.r * 0.6, c: p.light.color, a: 0.22 * I });
    }
    for (const a of run.areas) if (a.alive && a.kind === 'fire') put(a.x, a.y, a.r * 2.2, 0.8);
    // Warnings and hazard clouds glow in the dark. They are drawn on the floor, so the darkness of a night arena
    // dims them with it: a slide lane or a cheese cloud had half its daylight contrast there. The darkness is
    // lifted along their rim and, more softly, over their floor. A lit kitchen has no darkness to lift: no change.
    lc.strokeStyle = '#fff';
    lc.lineWidth = 9 * this.zoom * scale;
    for (const a of run.areas) {
      if (!a.alive || (a.kind !== 'warning' && !(a.enemy && a.damage))) continue;
      const sx = toSX(a.x), sy = toSY(a.y), sr = a.r * this.zoom * scale;
      if (sx < -sr * 2 || sy < -sr * 2 || sx > L.width + sr * 2 || sy > L.height + sr * 2) continue;
      // a cloud fades in and out like its rim (drawArea); a warning is there at once
      const f = a.kind === 'warning' ? 1 : hazardOpacity(a);
      put(a.x, a.y, a.r * 1.5, (a.kind === 'warning' ? 0.45 : 0.3) * f);
      lc.globalAlpha = 0.7 * f;
      lc.beginPath();
      lc.ellipse(sx, sy, sr, sr * (a.kind === 'warning' ? .8 : HAZARD_Y), 0, 0, TAU);
      lc.stroke();
    }
    for (const pr of run.projectiles) if (pr.alive && pr.glow) put(pr.x, pr.y - pr.z, 70, 0.6);
    for (const e of run.enemies) if (e.alive && (e.elite || e.boss)) put(e.x, e.y, e.r * 2.5, 0.35);
    for (const p of run.pickups) if (p.alive && (p.kind === 'chest' || p.kind === 'ingredient')) put(p.x, p.y, p.kind === 'ingredient' ? 110 : 90, 0.75);
    lc.globalAlpha = 1;
    lc.globalCompositeOperation = 'source-over';
    const ctx = this.ctx;
    ctx.drawImage(L, 0, 0, this.canvas.width, this.canvas.height);
    // warm additive glows
    if (this.quality === 'high' && glowList.length) {
      const z = this.zoom * this.dpr;
      ctx.setTransform(z, 0, 0, z, (this.W / 2 - this.camX * this.zoom) * this.dpr, (this.H / 2 - this.camY * this.zoom) * this.dpr);
      ctx.globalCompositeOperation = 'lighter';
      for (const g of glowList) {
        ctx.globalAlpha = g.a * darkness * 1.4;
        ctx.drawImage(glowSprite(g.c), g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
  }

  /**
   * Arrows at the screen edge towards what is off screen.
   * @param top, bottom what the HUD covers there (world units)
   * @param toasts the toasts under the top band, if any (world box)
   */
  private drawIndicators(run: Run, top: number, bottom: number, toasts?: Box) {
    const ctx = this.ctx;
    const v = run.view;
    const cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2;
    const targets: { x: number; y: number; c: string; big: boolean; size?: number; gap?: number }[] = [];
    for (const b of run.bosses) if (b.alive && !run.onScreen(b.x, b.y, -10)) targets.push({ x: b.x, y: b.y, c: '#ff3b2f', big: true });
    for (const p of run.pickups) if (p.alive && p.kind === 'chest' && !run.onScreen(p.x, p.y, -10)) targets.push({ x: p.x, y: p.y, c: '#ffd34d', big: false });
    // real ingredients: the biggest arrow on screen; it stays while the badge is in view but under the HUD's
    // top band, and then points at the badge from just below it
    for (const p of run.pickups) if (p.alive && p.kind === 'ingredient' && (!run.onScreen(p.x, p.y, -10) || p.y - 31 < v.y0 + top || p.y > v.y1 - bottom)) targets.push({ x: p.x, y: p.y - 14, c: '#7cff8a', big: true, size: 16, gap: 17 });
    for (const t of targets) {
      const a = Math.atan2(t.y - cy, t.x - cx);
      const ca = Math.cos(a), sa = Math.sin(a);
      const size = t.size ?? (t.big ? 13 : 10);
      const hw = (v.x1 - v.x0) / 2 - 26;
      let hh = (v.y1 - v.y0) / 2 - 26;
      // the arrow stops clear of the HUD (the XP bar, timer, recipe strip, slots and boss bar on top; toasts at the
      // bottom of a short screen), not under it
      const len = size * 1.1 + 3;
      if (sa < 0) hh = Math.min(hh, Math.max((v.y1 - v.y0) / 2 - top - len, 0));
      else if (bottom > 0) hh = Math.min(hh, Math.max((v.y1 - v.y0) / 2 - bottom - len, 45 + len));
      let k = Math.min(hw / Math.abs(ca || 1e-6), hh / Math.abs(sa || 1e-6));
      if (t.gap) k = Math.min(k, Math.hypot(t.x - cx, t.y - cy) - t.gap - len);
      let x = cx + ca * k, y = cy + sa * k;
      // toasts lying right under the band (the boss bar is up) leave the arrow no room there: it stops under them
      // (+ 6: their shadow)
      if (toasts && sa < 0 && x + len > toasts[0] && x - len < toasts[2] && y + len > toasts[1] && y - len < toasts[3] + 6) {
        k = Math.max((cy - toasts[3] - 6 - len) / -sa, 0);
        x = cx + ca * k;
        y = cy + sa * k;
      }
      // pushed down onto the chef (a tall band on a short screen, a stack of toasts): it steps to his side - the
      // side it is on, and right above him the side it had
      const p = run.player, side = 18 + len;
      if (Math.abs(x - p.x) < side && y + len > p.y - 64 && y - len < p.y + 24) {
        if (Math.abs(x - p.x) > 5) this.arrowSide = x > p.x ? 1 : -1;
        x = p.x + side * this.arrowSide;
      }
      const s = size * (1 + Math.sin(this.t * 6) * 0.1);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.fillStyle = t.c;
      ctx.strokeStyle = '#2b1712';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s, 0);
      ctx.lineTo(-s * 0.7, s * 0.75);
      ctx.lineTo(-s * 0.35, 0);
      ctx.lineTo(-s * 0.7, -s * 0.75);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }
  }

  private drawMotes(run: Run, kind: string, dt: number) {
    if (kind === 'none' || this.quality === 'low') return;
    const ctx = this.ctx;
    const W = this.canvas.width, H = this.canvas.height;
    const want = kind === 'rain' ? 120 : 46;
    while (this.motes.length < want) this.motes.push({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, s: 0.5 + Math.random(), a: Math.random(), t: Math.random() * 10 });
    const camDX = (run.player.vx || 0) * dt * this.zoom * this.dpr * 0.35;
    const camDY = (run.player.vy || 0) * dt * this.zoom * this.dpr * 0.35;
    for (const m of this.motes) {
      m.t += dt;
      let col = 'rgba(255,248,230,';
      let size = 1.6 * m.s * this.dpr;
      let vx = 6, vy = -4;
      if (kind === 'flour') { vx = 10 + Math.sin(m.t * 0.7) * 8; vy = 6 + Math.cos(m.t * 0.5) * 5; col = 'rgba(255,255,255,'; size = 1.8 * m.s * this.dpr; }
      else if (kind === 'dust') { vx = 5 + Math.sin(m.t * 0.6) * 5; vy = -3 + Math.cos(m.t * 0.4) * 4; col = 'rgba(255,228,170,'; }
      else if (kind === 'fireflies') { vx = Math.sin(m.t * 0.9 + m.s * 5) * 14; vy = Math.cos(m.t * 0.7 + m.s * 3) * 10; col = 'rgba(255,230,120,'; size = 2.2 * m.s * this.dpr; }
      else if (kind === 'embers') { vx = Math.sin(m.t) * 8; vy = -22; col = 'rgba(255,150,60,'; }
      else if (kind === 'petals') { vx = 18 + Math.sin(m.t * 1.3) * 10; vy = 12; col = 'rgba(255,200,215,'; size = 2.4 * m.s * this.dpr; }
      else if (kind === 'rain') { vx = -40; vy = 520; col = 'rgba(190,210,255,'; }
      else if (kind === 'snow') { vx = 8 + Math.sin(m.t * 0.8 + m.a * 6) * 12; vy = 30; col = 'rgba(255,255,255,'; size = 2.2 * m.s * this.dpr; }
      else if (kind === 'confetti') { vx = 14 + Math.sin(m.t * 1.6 + m.a * 6) * 12; vy = 24; col = CONFETTI[Math.floor(m.a * CONFETTI.length) % CONFETTI.length]; size = 2.2 * m.s * this.dpr; }
      m.x += vx * dt * this.dpr * m.s - camDX;
      m.y += vy * dt * this.dpr * m.s - camDY;
      if (m.x < -10) m.x += W + 20;
      if (m.x > W + 10) m.x -= W + 20;
      if (m.y < -10) m.y += H + 20;
      if (m.y > H + 10) m.y -= H + 20;
      const alpha = (0.25 + 0.35 * Math.abs(Math.sin(m.t * 0.8 + m.a * 6))) * (kind === 'fireflies' ? 1.4 : kind === 'snow' || kind === 'confetti' ? 1.3 : 1);
      ctx.fillStyle = col + alpha.toFixed(3) + ')';
      if (kind === 'rain') {
        ctx.fillRect(m.x, m.y, 1 * this.dpr, 10 * this.dpr);
      } else if (kind === 'confetti') {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.t * 3 + m.a * 6);
        ctx.fillRect(-size, -size * 0.45, size * 2, size * 0.9);
        ctx.restore();
      } else if (kind === 'petals') {
        ctx.beginPath();
        ctx.ellipse(m.x, m.y, size, size * 0.55, m.t * 2, 0, TAU);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(m.x, m.y, size, 0, TAU);
        ctx.fill();
      }
    }
  }

  private drawJoystick(input: Input) {
    const ctx = this.ctx;
    const d = this.dpr;
    const r = input.touchRadius * d;
    const ox = input.touchOX * d, oy = input.touchOY * d;
    let dx = (input.touchX - input.touchOX) * d, dy = (input.touchY - input.touchOY) * d;
    const l = Math.hypot(dx, dy);
    if (l > r) { dx = (dx / l) * r; dy = (dy / l) * r; }
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#fff6e6';
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 3 * d;
    ctx.strokeStyle = '#2b1712';
    ctx.fillStyle = '#e8442f';
    ctx.beginPath();
    ctx.arc(ox + dx, oy + dy, r * 0.42, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
