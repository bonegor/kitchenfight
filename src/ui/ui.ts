/**
 * All DOM screens: title, character & stage select, HUD, level-up, chest,
 * pause, results, pantry shop, collection, settings, credits.
 */
import { h, img, Nav } from './dom';
import { jukebox, type Shelf } from './jukebox';
import { pauseBook } from './pause';
import { basketCards, choiceCard } from './rewards';
import { reportSheet } from './results';
import { stampCard } from './stamps';
import { catalogueTotals, recordTables } from './records';
import { lastSupper, tourProgress } from './finale';
import { BATCHES } from '../game/batches';
import { kitchenPage } from './kitchen';
import { demonstration, pickupScene } from './demonstration';
import { CAMEOS, crimePage } from './dossier';
import { chefPortrait } from './brigata';
import { ENCOUNTERS } from '../game/bosses/encounters';
import { dishPainting, glyph, miniature, portrait, recordPainting, rivalPainting, wordmark } from './art';
import { credits } from './credits';
import { spriteURL, spriteIconURL, hasSprite } from '../gfx/sprites';
import { audio } from '../audio/audio';
import { MUSIC_PIECES } from '../audio/musiccredits';
import { WEAPONS, type WeaponDef } from '../game/weapons';
import { gearIndexItem, gearPage } from './gear';
import { PracticeRoom } from './practice';
import { PASSIVES, POWERUPS, CHARACTERS, NONNA_INTRO, powerupCost, charById } from '../game/passives';
import { ENEMIES, REGULAR_ENEMY_IDS, BOSS_IDS } from '../game/enemies';
import { STAGES, DISHES, SWEETS, COURSES, stageById, isDishUnlocked, unlockText, dishesWon, type StageDef } from '../game/stages';
import { RECIPES, RELAY, RECIPE_COMPLETE, recipeById, type RecipeDef, type RecipeIngredient, type RecipeIntruder, type RecipeSource } from '../game/recipes';
import { extraName, extraReason, allMethodCrimes } from '../game/sightings';
import { shortOrigin, COURSE_EN, hostOf, shortDishName } from './recipetext';
import type { Run, Choice, ChestReward } from '../game/run';
import type { Enemy } from '../game/entities';
import type { HudCover } from '../game/render';
import { backupData, readBackup, type SaveData } from '../core/save';
import { formatTime, clamp } from '../core/math';
import { MEDALS } from '../game/medals';
import type { Input } from '../core/input';

export interface AppAPI {
  save: SaveData;
  canSave: boolean;
  run: Run | null;
  input: Input;
  persist(): void;
  applySettings(): void;
  startRun(charId: string, stageId: string, tasting?: boolean): void;
  resumeRun(): void;
  quitRun(): void;
  toTitle(): void;
  replaceSave(progress?: SaveData): void;
  toggleFullscreen(): void;
}

function icon(id: string): string {
  if (hasSprite(id)) return spriteURL(id);
  return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="%23e8d5b0" stroke="%232b1712" stroke-width="3"/><text x="20" y="27" font-size="20" text-anchor="middle" fill="%232b1712">?</text></svg>');
}

/** An enemy or boss as an icon: cropped to the painted figure, so a boss whose box has room for its attack fills the cell. */
function foeIcon(id: string): string {
  return hasSprite(id) ? spriteIconURL(id) : icon(id);
}

const COIN = () => icon('icon.coin');

/** A section heading of a recipe page: Italian, with the English beside it. */
const sec = (it: string, en: string) => h('h4', { class: 'rc-sec' }, it, h('span', {}, en));

type CollTab = 'recipes' | 'crimes' | 'weapons' | 'passives' | 'records';

/** Strip case, accents and punctuation: names compare the way a reader sees them. */
const norm = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * The English line under an Italian name, or null when it would only repeat it
 * ("Spaghetti / Spaghetti", "Tonnarelli Cacio e Pepe / Cacio e pepe"). When the English is the
 * Italian plus a gloss in brackets, only the gloss is kept ("Guanciale" → "cured pork cheek").
 */
export function enLine(it: string, en: string): string | null {
  const a = new Set(norm(it).split(' ')), b = norm(en).split(' ').filter(Boolean);
  // every English word is already in the Italian name ("Margherita pizza", "Cacio e pepe")
  if (!b.length || b.every((w) => a.has(w))) return null;
  const m = /^(.*?)\s*\((.+)\)\s*$/.exec(en);
  if (m && norm(m[1]) === norm(it)) return m[2];
  return en;
}

export class UI {
  root: HTMLElement;
  nav = new Nav();
  screen: HTMLElement | null = null;
  overlay: HTMLElement | null = null; // modal over game
  hud: HTMLElement | null = null;
  private hudRefs: any = {};
  private toastsEl: HTMLElement | null = null;
  private lastHud: Record<string, any> = {};
  private selectedChar = 'enzo';
  selectedStage = STAGES[0].id;
  private levelBanish = false;
  private levelShownAt = 0;
  private bossTracked: Enemy | null = null;
  /** What the HUD covers at the top and bottom of the screen right now (see HudCover): the renderer keeps edge arrows and boss taunts out of it. */
  hudCover: HudCover = { top: 0, toastTop: 0, toastBottom: 0, toastLeft: 0, toastRight: 0, bannerTop: 0, bannerBottom: 0 };
  current = '';
  private updateRecord?: () => void;
  practice: PracticeRoom | null = null;

  constructor(public app: AppAPI) {
    this.root = document.getElementById('ui')!;
    this.selectedChar = app.save.lastChar;
    this.selectedStage = app.save.lastStage;
    this.applyScale();
    window.addEventListener('resize', this.onResize);
  }

  private onResize = () => {
    this.applyScale();
    if (this.current === 'stageselect' || this.current === 'charselect') this.revealFocus();
    if (this.current === 'music') {
      this.screen?.querySelector('.track[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  /** Detach from the window and the document (the app builds a new UI after a save reset). */
  dispose() {
    window.removeEventListener('resize', this.onResize);
    this.nav.dispose();
  }

  /**
   * Big windows (1440p, 4K at 100 %): scale the whole DOM UI with CSS zoom, so menus and HUD
   * don't shrink to a corner of the screen. Up to 1080p the UI keeps its own size (z = 1);
   * above that it grows gently (1440p ≈ 1.55, 4K 2.5). A browser zoomed out (devicePixelRatio
   * below 1) is the player's choice, so it is left alone. main.css divides its viewport
   * units by --z, so they still mean "a share of the window".
   */
  private applyScale() {
    const k = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    let z = k <= 1.5 ? 1 : Math.min(2.5, Math.round((1 + (k - 1.5) * 1.1) * 20) / 20);
    if (window.devicePixelRatio < 0.95) z = 1;
    if (typeof CSS === 'undefined' || !CSS.supports?.('zoom', '2')) z = 1;
    this.root.style.setProperty('--z', String(z));
  }

  // ------------------------------------------------------------------ infra

  private show(el: HTMLElement, name: string, onBack: (() => void) | null = null, focusFirst = true) {
    this.screen?.remove();
    this.overlay?.remove();
    this.overlay = null;
    this.screen = el;
    this.updateRecord = undefined;
    this.app.input.releaseTouch();
    this.root.classList.add('in-menu');
    this.root.classList.toggle('at-table', name !== 'title' && name !== 'loading' && name !== 'finale');
    this.current = name;
    this.root.appendChild(el);
    this.nav.setRoot(el, onBack, focusFirst);
  }

  private showOverlay(el: HTMLElement, name: string, onBack: (() => void) | null = null) {
    this.overlay?.remove();
    this.overlay = el;
    if (this.screen) this.screen.inert = true;
    if (this.hud) this.hud.inert = true;
    this.current = name;
    this.root.appendChild(el);
    this.nav.setRoot(el, onBack);
  }

  closeOverlay() {
    this.overlay?.remove();
    this.overlay = null;
    if (this.screen) this.screen.inert = false;
    if (this.hud) this.hud.inert = false;
    this.current = 'game';
    this.nav.setRoot(null);
  }

  clearScreen() {
    this.screen?.remove();
    this.screen = null;
    this.root.classList.remove('in-menu', 'at-table');
  }

  /** route edge-triggered input to the active screen */
  handleInput(inp: Input) {
    if (this.current === 'loading') return;
    this.updateRecord?.();
    if (this.current === 'pause' && inp.consume('pause')) {
      audio.sfx('ui_back');
      this.nav.onBack?.();
      inp.consume('back');
      return;
    }
    const move = (dx: number, dy: number) => {
      if (dx && this.nav.adjust(dx)) return;
      const cur = this.nav.cur;
      if (dy && cur?.matches('.pause-page, .report-body') && this.canScroll(cur, dy)) {
        this.scrollBox(cur, dy);
        return;
      }
      if (this.reportMove(dx, dy) || this.menuMove(dx, dy) || this.collMove(dx, dy)) return;
      this.nav.move(dx, dy);
    };
    if (inp.consume('up')) move(0, -1);
    if (inp.consume('down')) move(0, 1);
    if (inp.consume('left')) move(-1, 0);
    if (inp.consume('right')) move(1, 0);
    if (inp.consume('confirm')) this.nav.activate();
    if (inp.consume('back')) {
      if (this.nav.onBack) {
        audio.sfx('ui_back');
        this.nav.onBack();
      }
    }
    if (this.current === 'levelup') {
      const keys = ['pick1', 'pick2', 'pick3', 'pick4'] as const;
      for (let i = 0; i < keys.length; i++) {
        if (inp.consume(keys[i])) {
          this.overlay?.querySelector<HTMLElement>('[data-choice="' + (i + 1) + '"]')?.click();
          return;
        }
      }
      if (inp.consume('reroll')) (this.overlay?.querySelector('[data-act=reroll]') as HTMLElement | null)?.click();
      if (inp.consume('skip')) (this.overlay?.querySelector('[data-act=skip]') as HTMLElement | null)?.click();
      if (inp.consume('banish')) (this.overlay?.querySelector('[data-act=banish]') as HTMLElement | null)?.click();
    }
  }

  /**
   * Il Menù: up / down go to the dish card straight above / below (the one whose column
   * overlaps), so the wide finale card and the next course are not skipped for the Back
   * button. Left / right go to the card beside it on the same row, else to the previous /
   * next card in reading order (never to a faraway card or the Back button).
   * Up from the top row reaches the service switch. Down returns to that same dish.
   * False = not on a card, or no card below: the normal spatial move takes over (the Back button).
   */
  private menuMove(dx: number, dy: number): boolean {
    const cur = this.nav.cur;
    if (this.current !== 'stageselect' || !cur || !this.screen) return false;
    if (cur.hasAttribute('data-service')) {
      const modes = Array.from(this.screen.querySelectorAll<HTMLElement>('[data-service]'));
      const next = dy > 0 ? this.screen.querySelector<HTMLElement>('.dish-card[data-nav-default]')
        : dx ? modes[modes.indexOf(cur) + dx] : null;
      if (next && next !== cur) this.nav.focus(next);
      return true;
    }
    if (!cur.classList.contains('dish-card')) return false;
    const cards = Array.from(this.screen.querySelectorAll<HTMLElement>('.dish-card'));
    const r0 = cur.getBoundingClientRect();
    const cx0 = (r0.left + r0.right) / 2;
    let best: HTMLElement | null = null, bestD = Infinity;
    for (const el of cards) {
      if (el === cur) continue;
      const r = el.getBoundingClientRect();
      let d: number;
      if (dy) {
        const along = dy > 0 ? r.top - r0.bottom : r0.top - r.bottom;
        if (along < -6) continue;
        const overlap = Math.min(r.right, r0.right) - Math.max(r.left, r0.left);
        d = along + Math.max(0, -overlap) * 3 + Math.abs((r.left + r.right) / 2 - cx0) * 0.1;
      } else {
        // same row: the two cards share most of their height
        const vOverlap = Math.min(r.bottom, r0.bottom) - Math.max(r.top, r0.top);
        if (vOverlap < Math.min(r.height, r0.height) * 0.5) continue;
        const along = dx > 0 ? r.left - r0.right : r0.left - r.right;
        if (along < -6) continue;
        d = along;
      }
      if (d < bestD) {
        bestD = d;
        best = el;
      }
    }
    if (!best && dx) best = cards[cards.indexOf(cur) + dx] ?? null;
    if (!best && dy < 0) best = this.screen.querySelector<HTMLElement>('[data-service][aria-pressed=true]');
    if (best) this.nav.focus(best);
    return !!best || !!dx || dy < 0;
  }

  /** The scroll box an element scrolls in (the nearest ancestor that actually scrolls). */
  private scrollerOf(el: HTMLElement): HTMLElement | null {
    let sc = el.parentElement;
    while (sc && sc !== this.root && !(/(auto|scroll)/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight + 1)) sc = sc.parentElement;
    return sc && sc !== this.root ? sc : null;
  }

  /** Fraction (0..1) of an element's height that is inside its scroll box and the window. */
  private visibleShare(el: HTMLElement): number {
    const r = el.getBoundingClientRect();
    if (!r.height) return 0;
    const sc = this.scrollerOf(el);
    const b = sc ? sc.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
    const vy = Math.min(r.bottom, b.bottom, window.innerHeight) - Math.max(r.top, b.top, 0);
    return Math.max(0, vy) / Math.min(r.height, Math.max(1, b.bottom - b.top));
  }

  /** Centre the focused element in its scroll box (a screen opening on a card further down). */
  private revealFocus() {
    const el = this.nav.cur;
    if (el && this.visibleShare(el) < 0.98) el.scrollIntoView({ block: 'center', inline: 'nearest' });
  }

  /** Spatial pick among candidates (the same scoring as Nav.move). */
  private pick(cur: HTMLElement, items: HTMLElement[], dx: number, dy: number): HTMLElement | null {
    const r0 = cur.getBoundingClientRect();
    const cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
    let best: HTMLElement | null = null, bestScore = Infinity;
    for (const el of items) {
      if (el === cur) continue;
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      const vx = r.left + r.width / 2 - cx, vy = r.top + r.height / 2 - cy;
      const along = vx * dx + vy * dy;
      if (along <= 4) continue;
      const score = along + Math.abs(vx * dy - vy * dx) * 2.2;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }
    return best;
  }

  /** Top-level [data-nav] blocks of a Ricettario entry, in reading order (links inside a block excluded). */
  private detailItems(detail: HTMLElement): HTMLElement[] {
    return Array.from(detail.querySelectorAll<HTMLElement>('[data-nav]')).filter((el) => !el.parentElement?.closest('[data-nav]') || !detail.contains(el.parentElement!.closest('[data-nav]')));
  }

  /** The links inside a block (an intruder's source and crime card, a chef's links, the quote's source). */
  private innerItems(block: HTMLElement): HTMLElement[] {
    return Array.from(block.querySelectorAll<HTMLElement>('[data-nav]'));
  }

  private scrollAim: { el: HTMLElement; top: number; at: number } | null = null;

  /** Where a box's scroll is heading: the target of a key scroll still running, else where it is. */
  private scrollBase(sc: HTMLElement): number {
    return this.scrollAim && this.scrollAim.el === sc && performance.now() - this.scrollAim.at < 450 ? this.scrollAim.top : sc.scrollTop;
  }

  /** Is there more of a box to scroll up / down? */
  private canScroll(sc: HTMLElement, dy: number): boolean {
    const base = this.scrollBase(sc);
    return dy > 0 ? base < sc.scrollHeight - sc.clientHeight - 1 : base > 1;
  }

  /** Scroll a box by about 60 % of its height (a held key keeps going from where the last press was heading). */
  private scrollBox(sc: HTMLElement, dy: number) {
    const now = performance.now();
    const base = this.scrollBase(sc);
    const top = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, base + dy * Math.max(80, sc.clientHeight * 0.6)));
    this.scrollAim = { el: sc, top, at: now };
    sc.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /**
   * Il Ricettario: keyboard / gamepad moves that stay predictable.
   * - In the list: arrows move between entries; Right (Down on phones, where the list is a strip)
   *   steps into the entry; other moves only reach things that are on screen (tabs, Back).
   * - In an entry: Up / Down walk its blocks in reading order (a block taller than the box is
   *   scrolled through first); Left, or Up from the first block, goes back to the list entry.
   *   Left / Right move along a row of chips, or into / along the links inside a block.
   * - Never onto a list entry or block that is scrolled out of view (except the list's own
   *   neighbours, which scroll in).
   * - A tab without a list (Record): Up / Down scroll the page to its end first, then move
   *   between the tabs and Back.
   */
  private collMove(dx: number, dy: number): boolean {
    const cur = this.nav.cur;
    if (this.current !== 'collection' || !cur || !this.screen) return false;
    const list = this.screen.querySelector<HTMLElement>('.coll-list');
    const detail = this.screen.querySelector<HTMLElement>('.coll-detail');
    const stacked = matchMedia('(max-width: 720px)').matches;
    const selItem = () => list?.querySelector<HTMLElement>('.coll-item.sel') ?? null;
    if (detail && detail.contains(cur)) {
      const tops = this.detailItems(detail);
      const row = tops.includes(cur) ? cur : tops.find((t) => t.contains(cur)) ?? cur;
      const inner = row !== cur;
      if (dx) {
        if (inner) {
          const sibs = this.innerItems(row);
          const next = sibs[sibs.indexOf(cur) + dx];
          this.nav.focus(next ?? (dx < 0 ? row : cur));
          return true;
        }
        // chips on one row (crimes: "Non appartiene a:"): the neighbour on the same line
        const r0 = row.getBoundingClientRect();
        const side = tops[tops.indexOf(row) + dx];
        if (side) {
          const r = side.getBoundingClientRect();
          if (Math.min(r.bottom, r0.bottom) - Math.max(r.top, r0.top) > Math.min(r.height, r0.height) * 0.5) {
            this.nav.focus(side);
            return true;
          }
        }
        if (dx < 0) {
          const s = selItem();
          if (s) this.nav.focus(s);
        } else {
          const first = this.innerItems(row)[0];
          if (first) this.nav.focus(first);
        }
        return true;
      }
      // Up / Down: read a tall block through before moving on
      const sc = this.scrollerOf(row);
      if (sc) {
        const r = row.getBoundingClientRect(), b = sc.getBoundingClientRect();
        const bottom = Math.min(b.bottom, window.innerHeight), top = Math.max(b.top, 0);
        if ((dy > 0 && r.bottom > bottom + 4 && r.top < bottom - 24) || (dy < 0 && r.top < top - 4 && r.bottom > top + 24)) {
          this.scrollBox(sc, dy);
          return true;
        }
      }
      // the next block below / above (chips on the current line are skipped: they are Left / Right)
      const r0 = row.getBoundingClientRect();
      let j = tops.indexOf(row) + dy;
      while (tops[j]) {
        const r = tops[j].getBoundingClientRect();
        if (Math.min(r.bottom, r0.bottom) - Math.max(r.top, r0.top) < Math.min(r.height, r0.height) * 0.5) break;
        j += dy;
      }
      const next = tops[j];
      // a smooth scroll still running (a held key) would carry the new block out of view again
      if (sc && this.scrollAim?.el === sc) {
        sc.scrollTo({ top: sc.scrollTop, behavior: 'instant' as ScrollBehavior });
        this.scrollAim = null;
      }
      if (next) this.nav.focus(next);
      else if (dy < 0) {
        const s = selItem();
        if (s) this.nav.focus(s);
      } else if (sc && sc.scrollTop < sc.scrollHeight - sc.clientHeight - 1) this.scrollBox(sc, 1);
      return true;
    }
    const visible = (el: HTMLElement) => this.visibleShare(el) > 0.3;
    const all = Array.from(this.screen.querySelectorAll<HTMLElement>('[data-nav]'));
    if (list && list.contains(cur)) {
      const items = Array.from(list.querySelectorAll<HTMLElement>('[data-nav]'));
      const best = this.pick(cur, items, dx, dy);
      if (best) {
        this.nav.focus(best);
        return true;
      }
      if (detail && ((dx > 0 && !stacked) || (dy > 0 && stacked))) {
        const first = this.detailItems(detail).find(visible) ?? this.detailItems(detail)[0];
        if (first) {
          this.nav.focus(first);
          return true;
        }
      }
      const out = this.pick(cur, all.filter((el) => !list.contains(el) && !detail?.contains(el) && visible(el)), dx, dy);
      if (out) this.nav.focus(out);
      return true;
    }
    if (!list && dy) {
      const page = this.screen.querySelector<HTMLElement>('.panel-body');
      const replay = page?.querySelector<HTMLElement>('.replay-ending');
      if (dy > 0 && replay && cur !== replay && page?.scrollTop === 0) {
        this.nav.focus(replay);
        return true;
      }
      if (page && this.canScroll(page, dy)) {
        this.scrollBox(page, dy);
        return true;
      }
    }
    // tabs and the Back button: anything on screen, never a hidden list entry or block
    const best = this.pick(cur, all.filter((el) => (!list?.contains(el) && !detail?.contains(el)) || visible(el)), dx, dy);
    if (best) {
      // into the list: land on the selected entry when it is the one that way
      const s = selItem();
      this.nav.focus(s && list?.contains(best) && visible(s) && dy > 0 ? s : best);
    }
    return true;
  }

  private btn(label: string | Node, cls: string, onClick: () => void, sub?: string, attrs: Record<string, any> = {}) {
    const b = h('button', { class: 'btn ' + cls, 'data-nav': '', ...attrs }, label);
    if (sub) b.appendChild(h('div', { style: { fontSize: '12px', opacity: '0.8', marginTop: '1px' } }, sub));
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      if (b.hasAttribute('disabled')) {
        audio.sfx('ui_error');
        return;
      }
      audio.sfx('ui_click');
      onClick();
    });
    return b;
  }

  private coinsPill() {
    return h('div', { class: 'coins-pill corner-tr' }, img(COIN()), String(this.app.save.coins));
  }

  // ------------------------------------------------------------------ loading

  showLoading(dish?: string) {
    const fill = h('i');
    const label = h('div', { class: 'msg', role: 'status' }, dish ?? 'Preheating the oven…');
    const el = h('div', { class: 'screen loading' },
      h('div', { class: 'poster-stack' }, wordmark(),
        h('div', { class: 'oven' }, h('div', { class: 'bar' }, fill), label)),
    );
    this.show(el, 'loading');
    const lines = ['Preheating the oven…', 'Grating the Parmigiano…', 'Hiding the pineapple…', 'Salting the pasta water…', 'Confiscating the ketchup…', 'Waking up Nonna…'];
    return {
      set: (p: number) => {
        fill.style.transform = 'scaleX(' + p + ')';
        if (!dish) label.textContent = lines[Math.min(lines.length - 1, Math.floor(p * lines.length))];
      },
    };
  }

  // ------------------------------------------------------------------ title

  showTitle() {
    this.bookReturn = undefined;
    if (this.tastingMenu || this.sweetMenu || stageById(this.selectedStage).sweet) this.selectedStage = this.app.save.lastStage;
    this.tastingMenu = false;
    this.sweetMenu = false;
    const menuButton = (cls: string, art: Node, title: string, sub: string, go: () => void) =>
      this.btn(h('span', { class: 'poster-action' }, art,
        h('span', {}, h('span', { lang: 'it' }, title), h('small', {}, sub))),
      cls, go, undefined, cls.includes('press-start') ? { 'data-nav-default': '' } : {});
    const el = h('div', { class: 'screen title' },
      h('div', { class: 'sun-motes', 'aria-hidden': 'true' },
        Array.from({ length: 14 }, (_, i) => h('i', { style: {
          left: (34 + (i * 17) % 64) + '%', top: (10 + (i * 23) % 79) + '%',
          animationDelay: -(i * 2.37) + 's', animationDuration: (6 + i % 5) + 's',
        } }))),
      this.coinsPill(),
      !this.app.canSave && this.btn('Session only · Export save', 'session-only', () => this.showProgress(() => this.showTitle())),
      h('div', { class: 'poster-stack' }, wordmark(),
        h('div', { class: 'menu-col' },
          menuButton('press-start', glyph('play'), 'Gioca!', 'Play', () => this.showCharSelect()),
          menuButton('pantry', img(icon('icon.p.profumo')), 'La Dispensa', 'Power-ups', () => this.showShop()),
          menuButton('cookbook', img(icon('icon.p.ricettario')), 'Il Ricettario', 'Recipes & tastings', () => this.showCollection()),
          h('div', { class: 'utilities' },
            this.btn(h('span', {}, glyph('gear'), 'Settings'), 'utility', () => this.showSettings(() => this.showTitle())),
            this.btn(h('span', {}, glyph('music'), 'Music'), 'utility', () => this.showJukebox()),
            this.btn(h('span', {}, glyph('info'), 'Credits'), 'utility', () => this.showCredits()),
          ),
        ),
      ),
    );
    this.show(el, 'title');
    audio.playMusic('title');
    if (audio.supported && !audio.ready && this.app.input.device === 'gamepad') this.soundHint();
  }

  showJukebox(back: () => void = () => this.showTitle(), first = 0, shelf: Shelf = 'All') {
    const settings = (i: number, group: Shelf) => this.showSettings(() => this.showJukebox(back, i, group));
    const { music, master } = this.app.save.settings;
    const player = jukebox(back, !music || !master, settings, first, shelf);
    this.show(player.screen, 'music', back);
    this.revealFocus();
    this.updateRecord = player.update;
  }

  // ------------------------------------------------------------------ character select

  isCharUnlocked(id: string) {
    return this.app.save.unlockedChars.includes(id);
  }

  private storySeen = false;

  showStory(next: () => void) {
    this.storySeen = true;
    const device = this.app.input.device;
    const move = device === 'gamepad' ? 'Steer with the stick or D-pad.'
      : device === 'touch' || matchMedia('(pointer: coarse)').matches ? 'Drag anywhere to move.'
        : 'Move with WASD, arrows or a mouse drag.';
    const step = (sprite: string, title: string, line: string) =>
      h('li', {}, h('span', {}, img(foeIcon(sprite))), h('div', {}, h('strong', {}, title), line));
    const el = h('div', { class: 'screen dim' },
      h('div', { class: 'paper panel story' },
        h('div', { class: 'checker checker-strip' }),
        h('div', { class: 'panel-body', 'data-nav-scroll': '' },
          h('div', { class: 'comic' },
            portrait('nonna', 'Nonna Pina'), portrait('ketchup', 'Ketchup'),
            h('span', {}, NONNA_INTRO)),
          h('h2', {}, 'A message from Nonna'),
          h('p', {}, '“Ketchup on my spaghetti? In my kitchen? Enzo, get the rolling pin!”'),
          h('ol', {},
            step('proj.mattarello', 'Fight off the impostors', move + ' Your weapons fire automatically.'),
            step('ingr.pomodoro', 'Cook the recipe', 'Follow the green arrow. A full recipe heals you and earns a star in full service.'),
            step('boss.ketchup', 'Defend the dish', 'Gather XP. The last boss arrives at 15:00 in full service, 3:00 in Tasting or 1:30 in Desserts.')),
        ),
        h('div', { class: 'panel-foot' }, this.btn('Andiamo!', 'big green', next, "Let’s go", { 'data-nav-default': '' })),
      ),
    );
    this.show(el, 'story', () => this.showTitle());
    audio.playMusic('menu');
    setTimeout(() => {
      if (this.screen === el && !document.hidden) audio.voice(NONNA_INTRO, 'nonna', 'nonna');
    }, 250);
  }

  showCharSelect() {
    if (this.app.save.runs === 0 && !this.storySeen) {
      this.showStory(() => this.showCharSelect());
      return;
    }
    if (!this.isCharUnlocked(this.selectedChar)) this.selectedChar = 'enzo';
    const detail = h('div', { class: 'char-detail', 'aria-live': 'polite', 'aria-atomic': 'true' });
    const grid = h('div', { class: 'char-grid' });
    const nextBtn = this.btn('Avanti', 'big green', () => {
      if (!this.isCharUnlocked(this.selectedChar)) {
        audio.sfx('ui_error');
        return;
      }
      this.showStageSelect();
    }, 'Choose your dish');
    const renderDetail = (id: string) => {
      const c = charById(id);
      const unlocked = this.isCharUnlocked(id);
      const w = WEAPONS[c.weapon];
      // Always show the cook's personality. A lock and a single, specific
      // unlock requirement replace the old silhouette and duplicate warning.
      detail.replaceChildren(
        h('div', { class: 'chef-spot' }, chefPortrait(c)),
        h('div', { class: 'chef-bio' },
          h('div', { class: 'chef-name' }, h('h3', {}, c.name), h('span', {}, c.title)),
          h('p', { class: 'bio' }, c.bio),
          h('div', { class: 'chef-skills' },
            h('div', {}, img(icon(w.icon)), h('span', {}, h('small', {}, 'Weapon'), w.name)),
            h('div', {}, img(icon('icon.star')), h('span', {}, h('small', {}, 'Bonus'), c.bonusText))),
          ...(!unlocked && c.unlock ? [h('div', { class: 'lock-note' }, glyph('lock'), c.unlock.text)] : [])),
      );
      nextBtn.toggleAttribute('disabled', !unlocked);
    };
    for (const c of CHARACTERS) {
      const unlocked = this.isCharUnlocked(c.id);
      const card = h('button', { type: 'button', class: 'char-card' + (unlocked ? '' : ' locked') + (c.id === this.selectedChar ? ' selected' : ''),
        'data-nav': '', 'aria-label': c.name + (unlocked ? '' : ' · Locked. ' + c.unlock?.text),
        ...(c.id === this.selectedChar ? { 'data-nav-default': '' } : {}) },
        portrait(c.id, c.name),
        h('span', { class: 'nm' }, c.name),
        !unlocked ? h('span', { class: 'lock-coin' }, glyph('lock')) : null,
      );
      const select = () => {
        if (this.selectedChar === c.id && detail.childElementCount) return;
        this.selectedChar = c.id;
        grid.querySelectorAll('.char-card').forEach((x) => x.classList.remove('selected'));
        card.classList.add('selected');
        renderDetail(c.id);
      };
      card.addEventListener('navfocus', select);
      card.addEventListener('click', () => {
        select();
        if (unlocked) {
          audio.sfx('ui_confirm');
          this.showStageSelect();
        } else audio.sfx('ui_error');
      });
      grid.appendChild(card);
    }
    renderDetail(this.selectedChar);
    const el = h('div', { class: 'screen dim' },
      h('div', { class: 'paper panel chefs-panel' },
        h('div', { class: 'checker checker-strip' }),
        h('div', { class: 'panel-head' },
          h('div', {}, h('h2', {}, 'La Brigata'), h('div', { class: 'sub' }, 'Choose your chef')),
          h('span', { class: 'crew-count' }, CHARACTERS.filter((c) => this.isCharUnlocked(c.id)).length + ' / ' + CHARACTERS.length + ' chefs')),
        h('div', { class: 'panel-body' }, grid, detail),
        h('div', { class: 'panel-foot' }, this.btn('Indietro', 'cream', () => this.showTitle(), 'Back'), nextBtn),
      ),
    );
    this.show(el, 'charselect', () => this.showTitle());
    audio.playMusic('menu');
    // the stage picker comes next: start rendering its default stage's music now
    const st = this.isStageUnlocked(this.selectedStage) ? this.selectedStage : STAGES[0].id;
    audio.preload([stageById(st).score[0]]).catch(() => undefined);
  }

  // ------------------------------------------------------------------ stage select

  isStageUnlocked(id: string) {
    return isDishUnlocked(this.app.save, id);
  }

  private tastingMenu = false;
  private sweetMenu = false;

  showStageSelect(focusDish?: string, tasting = this.tastingMenu, sweets = !tasting && (this.sweetMenu || !!stageById(focusDish ?? this.selectedStage).sweet)) {
    this.tastingMenu = tasting;
    this.sweetMenu = sweets;
    const save = this.app.save;
    const menu = sweets ? SWEETS : tasting ? DISHES : STAGES.filter(s => !s.sweet);
    const stamps = SWEETS.filter(s => save.records[s.id]?.wins).length;
    if (!tasting && !this.isStageUnlocked(this.selectedStage)) this.selectedStage = STAGES[0].id;
    // The bonus gauntlet has no tasting. Its neighbour is the last recipe on the menu.
    let highlighted = focusDish ?? this.selectedStage;
    if (!menu.some(st => st.id === highlighted)) {
      if (sweets) highlighted = SWEETS.find(s => !save.records[s.id]?.wins)?.id ?? SWEETS[0].id;
      else if (highlighted === 'foodcourt') highlighted = 'tiramisu';
      else highlighted = menu.find(s => s.id === save.lastStage)?.id ?? menu[0].id;
    }
    audio.preload([stageById(highlighted).score[0]]).catch(() => undefined);
    // Warm the music of the stage the player is looking at. Debounced: the render worker can't
    // cancel a track, so browsing across cards must not queue a ~100 s render per card.
    let warmT = 0;
    const warm = (id: string) => {
      clearTimeout(warmT);
      warmT = window.setTimeout(() => {
        if (this.screen === el) audio.preload([stageById(id).score[0]]).catch(() => undefined);
      }, 300);
    };
    const char = charById(this.selectedChar);
    const won = dishesWon(save);
    const perfect = DISHES.filter((st) => save.records[st.id]?.perfect).length;
    const read = () => {
      clearTimeout(warmT);
      this.bookReturn = highlighted;
      this.showCollection('recipes', highlighted);
    };
    const scroll = h('div', { class: 'panel-body menu-scroll' });
    const switchMode = (mode: 'tasting' | 'full' | 'sweets') => {
      const short = mode === 'tasting', dessert = mode === 'sweets';
      const active = mode === (sweets ? 'sweets' : tasting ? 'tasting' : 'full');
      return h('button', { type: 'button', 'data-nav': '', 'data-service': mode,
        'aria-pressed': String(active), onclick: () => {
          const current = scroll.querySelector<HTMLElement>('.dish-card[data-nav-default]');
          if (active) {
            if (current) this.nav.focus(current);
            return;
          }
          clearTimeout(warmT);
          audio.sfx('ui_click');
          // A wheel or touch scroll need not move focus. In that case stay near the visible dishes.
          const anchor = current && this.visibleShare(current) > .3 ? current
            : Array.from(scroll.querySelectorAll<HTMLElement>('.dish-card')).find(node => this.visibleShare(node) > .5);
          const offset = anchor && anchor.getBoundingClientRect().top - scroll.getBoundingClientRect().top;
          this.showStageSelect(anchor?.dataset.dish ?? highlighted, short, dessert);
          const target = this.screen?.querySelector<HTMLElement>('.dish-card[data-nav-default]');
          const box = this.screen?.querySelector<HTMLElement>('.menu-scroll');
          if (target && box && offset !== null && offset !== undefined && target.dataset.dish === anchor?.dataset.dish) {
            box.scrollTop += target.getBoundingClientRect().top - box.getBoundingClientRect().top - offset;
          }
        } },
        glyph(dessert ? 'dessert' : short ? 'clock' : 'cup'),
        h('span', {}, dessert ? 'Desserts' : short ? 'Tasting' : 'Full service',
          h('small', {}, dessert ? '90 s · Stamps' : short ? '3 min · Coins' : '15 min · Stars')));
    };
    const courses = h('div', { class: 'menu-courses' + (sweets ? ' sweet-menu' : '') });
    if (sweets) courses.appendChild(h('div', { class: 'sweet-note' },
      dishPainting('pasticceria', 'The four desserts at the pastry counter'),
      h('b', {}, stamps + ' / ' + SWEETS.length + ' stamps'),
      h('span', { class: 'sweet-rule' }, stamps === SWEETS.length ? 'Every dessert served! You earned the Pasticciere medal.' : 'Collect every ingredient, then beat the boss. The bell rings at 1:30.'),
      stampCard(save)));
    scroll.appendChild(courses);
    for (const course of COURSES) {
      const stages = menu.filter((st) => st.course === course);
      if (!stages.length) continue;
      const cards = h('div', { class: 'course-cards' });
      courses.appendChild(h('section', { class: 'course' + (stages.length === 1 ? ' single' : ''), style: `--n:${stages.length}` },
        !sweets && h('div', { class: 'course-head' }, h('h3', {}, course), h('span', { class: 'en' }, COURSE_EN[course] ?? '')),
        cards,
      ));
      for (const st of stages) {
        const unlocked = tasting || this.isStageUnlocked(st.id);
        const card = this.dishCard(st, won, tasting);
        card.toggleAttribute('data-nav-default', st.id === highlighted);
        card.addEventListener('navfocus', () => {
          if (highlighted !== st.id) {
            scroll.querySelector('[data-nav-default]')?.removeAttribute('data-nav-default');
            card.setAttribute('data-nav-default', '');
          }
          highlighted = st.id;
          // only a dish that can be played is remembered: a locked one would reopen the menu on dish 1
          if (!unlocked) return;
          this.selectedStage = st.id;
          warm(st.id);
        });
        card.addEventListener('click', () => {
          if (!unlocked) {
            audio.sfx('ui_click');
            highlighted = st.id;
            read();
            return;
          }
          clearTimeout(warmT);
          audio.preload([st.score[0]]).catch(() => undefined); // renders while the run loads
          audio.sfx('ui_confirm');
          this.selectedStage = st.id;
          if (!tasting && !sweets) {
            save.lastChar = this.selectedChar;
            save.lastStage = st.id;
            this.app.persist();
          } else if (tasting) this.bookReturn = st.id;
          this.app.startRun(this.selectedChar, st.id, tasting);
        });
        cards.appendChild(card);
      }
    }
    const el = h('div', { class: 'screen dim menu-screen' },
      h('div', { class: 'paper panel menu-panel' },
        h('div', { class: 'checker checker-strip' }),
        h('div', { class: 'panel-head' },
          h('div', {}, h('h2', {}, sweets ? 'Piccoli dolci' : 'Il Menù'), h('div', { class: 'sub' }, sweets ? 'Optional side orders' : tasting ? 'All ' + DISHES.length + ' dishes open' : 'Choose your dish')),
          h('div', { class: 'service-switch', role: 'group', 'aria-label': 'Game mode' }, switchMode('full'), switchMode('tasting'), switchMode('sweets')),
          h('div', { class: 'menu-meta' },
            h('span', { class: 'chef-chip' }, portrait(char.id, char.name), char.name),
            h('span', { class: 'tag green', title: 'Dishes won' }, glyph('cup'), ' ' + won + '/' + DISHES.length),
            h('span', { class: 'tag gold', title: 'Recipes completed' }, glyph('star'), ' ' + perfect),
          ),
        ),
        scroll,
        h('div', { class: 'panel-foot' },
          this.btn('Indietro', 'cream', () => this.showCharSelect(), 'Back'),
          this.btn(h('span', {}, glyph('book'), ' Ricetta'), 'green', read, 'Read recipe')),
      ),
    );
    this.show(el, 'stageselect', () => this.showCharSelect());
    // after a win the default card is the newly unlocked dish, often further down: show it
    this.revealFocus();
  }

  /** Menu cards use a shared plate atlas, without building every stage's scenery up front. */
  private dishCard(st: StageDef, won: number, tasting: boolean): HTMLElement {
    const save = this.app.save;
    const r = recipeById(st.recipe);
    const unlocked = tasting || this.isStageUnlocked(st.id);
    const rec = tasting ? undefined : save.records[st.id];
    const pic = h('div', { class: 'dish-pic' },
      dishPainting(st.id, st.name),
      !unlocked ? h('span', { class: 'lock-coin' }, glyph('lock')) : null,
      h('span', { class: 'dish-num' }, st.sweet ? glyph('dessert') : st.id === 'foodcourt' ? glyph('cup') : String(st.num)),
      rec?.perfect ? h('span', { class: 'perfect-badge', title: st.sweet ? 'Stamped' : 'Ricetta completa' }, st.sweet ? glyph('check') : '★') : null,
    );
    // up to 6 intruders fit a menu card; beyond that 5 + "+N" (a wide card shows them all, via CSS)
    const MAXI = 6;
    const intr = r?.intruders ?? [];
    const cut = intr.length > MAXI ? MAXI - 1 : intr.length;
    const rows = r ? [
      h('div', { class: 'icon-row ok', title: 'Ingredienti veri: the real ingredients' },
        h('span', { class: 'lbl' }, glyph('check')),
        r.ingredients.map(i => miniature(i.sprite, i.it, 'ing')),
      ),
      h('div', { class: 'icon-row no', title: 'Intrusi: mix-ups and shortcuts to avoid' },
        h('span', { class: 'lbl' }, glyph('cross')),
        intr.map((i, k) => miniature(ENEMIES[i.enemy].sprite, i.it, k < cut ? 'foe' : 'foe x')),
        cut < intr.length ? h('span', { class: 'more' }, '+' + (intr.length - cut)) : null,
      ),
    ] : [];
    let foot: HTMLElement;
    if (!unlocked) {
      const u = st.unlock;
      // how far along: dishes won of those asked for, or the best time so far against the one to last
      let progress = '';
      if (u && 'wins' in u) progress = ` (${Math.min(won, u.wins)}/${u.wins})`;
      else if (u && u.survive !== undefined) {
        const best = Math.max(0, ...u.anyOf.map((id) => this.app.save.records[id]?.bestTime ?? 0));
        if (best > 0) progress = ` (best ${formatTime(best)})`;
      }
      foot = h('div', { class: 'lock-note' }, unlockText(st) + progress);
    } else if (st.sweet) {
      foot = h('div', { class: 'rec' },
        h('span', { class: 'tag ' + (rec?.wins ? 'green' : 'new') }, glyph(rec?.wins ? 'check' : 'clock'), rec?.wins ? ' Stamped' : ' 90 s'),
        h('span', { class: 'tag gold' }, rec?.wins ? rec.wins + (rec.wins === 1 ? ' win' : ' wins') : 'First win +90'));
    } else if (!rec) {
      foot = h('div', { class: 'rec' }, h('span', { class: 'tag new' }, glyph('play'), tasting ? ' Play tasting' : ' Ready to cook'));
    } else {
      foot = h('div', { class: 'rec' },
        h('span', { class: 'tag', title: 'Best time' }, glyph('clock'), ' ' + formatTime(rec.bestTime ?? 0)),
        h('span', { class: 'tag green', title: 'Wins' }, glyph('cup'), ' ' + (rec.wins ?? 0)),
        h('span', { class: 'tag red', title: 'Best kills' }, img(icon('icon.kill')), ' ' + (rec.bestKills ?? 0)),
        rec.perfect ? h('span', { class: 'tag gold', title: 'Every real ingredient collected' }, '★ Ricetta completa') : null,
      );
    }
    // the card is the size container (container queries pick a vertical or a side-by-side layout)
    const action = st.sweet ? '. Play sweet side order. Boss at 90 seconds.' : tasting ? '. Play tasting' : unlocked ? '. Play full service' : '. Locked. ' + unlockText(st) + '. Open recipe';
    return h('button', { type: 'button', 'aria-label': st.name + action, class: 'dish-card' + (unlocked ? '' : ' locked') + (st.id === 'tiramisu' ? ' finale' : ''), 'data-nav': '', 'data-dish': st.id },
      h('div', { class: 'dc' },
        pic,
        h('div', { class: 'dish-info' },
          h('h4', {}, st.name),
          enLine(st.name, st.subtitle) ? h('div', { class: 'en' }, enLine(st.name, st.subtitle)) : null,
          r ? h('div', { class: 'origin' }, glyph('pin'), ' ' + shortOrigin(r)) : null,
          rows,
          foot,
        ),
      ),
    );
  }

  // ------------------------------------------------------------------ HUD

  buildHud(run: Run) {
    this.clearScreen();
    this.hud?.remove();
    const xpFill = h('div', { class: 'fill' });
    const lv = h('div', { class: 'lv' }, 'LV 1');
    const hpFill = h('i');
    const hp = h('span');
    const timer = h('span', {}, '00:00');
    const nextBoss = h('span', { class: 'next-boss' });
    const charge = h('span', { class: 'charge', role: 'meter', 'aria-label': 'Servizio charge', 'aria-valuemin': '0', 'aria-valuemax': '100' });
    const target = h('span', { class: 'recipe-target' });
    const kills = h('span', {}, '0');
    const coins = h('span', {}, '0');
    const wslots = h('div', { class: 'slots' });
    const pslots = h('div', { class: 'slots' });
    const bossName = h('div', { class: 'nm' }, '');
    const bossFill = h('i');
    const bossPct = h('span');
    const bossMedallion = h('div', { class: 'boss-medallion' });
    const boss = h('div', { class: 'boss-bar hidden', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100' },
      bossMedallion,
      h('div', { class: 'boss-vitals' },
        h('div', { class: 'boss-title' }, bossName, bossPct), h('div', { class: 'bar' }, bossFill)),
    );
    const toasts = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });
    const fps = h('div', { class: 'fps hidden' }, '');
    const pause = h('button', { type: 'button', class: 'hud-pause', title: 'Pause and read the recipe (Esc)', 'aria-label': 'Pause and read the recipe' }, glyph('pause'));
    pause.addEventListener('click', (e) => {
      e.stopPropagation();
      this.app.input.releaseTouch();
      this.showPause();
    });
    pause.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    // The plate fills from the kills of this recipe's intruders.
    const recipe = run.recipe;
    const ingSlots = recipe ? recipe.ingredients.map((ing) => h('span', { class: 'ri' }, img(icon(ing.sprite), '', ing.it), h('b', { class: 'ck' }, '✓'))) : [];
    const strip = recipe
      ? h('div', { class: 'recipe-strip' },
          h('span', { class: 'dish-charge' }, charge, img(icon(recipe.sprite), 'rs-dish', recipe.it)),
          h('div', { class: 'rs-body' },
            h('div', { class: 'rs-row' }, ingSlots, h('span', { class: 'rs-star' }, glyph(run.stage.sweet || run.stage.tasting ? 'check' : 'star'))),
            target,
          ),
        )
      : null;
    const hud = h('div', { id: 'hud' },
      h('div', { class: 'hud-left' },
        h('div', { class: 'chef-health' },
          portrait(run.char.id, run.char.name),
          h('div', { class: 'vitals' },
            h('div', { class: 'health-name' }, glyph('heart'), hp, lv),
            h('span', { class: 'hpbar' }, hpFill),
            h('span', { class: 'xpbar' }, xpFill),
          ),
        ),
        wslots, pslots,
      ),
      h('div', { class: 'hud-center' },
        h('div', { class: 'hud-timer' }, glyph('clock'), timer, nextBoss),
        boss,
        strip,
      ),
      h('div', { class: 'hud-right' },
        h('div', { class: 'hud-counters' },
          h('div', { class: 'hud-stat', title: 'Intruders defeated' }, img(icon('icon.kill')), kills),
          h('div', { class: 'hud-stat', title: 'Coins earned' }, img(COIN()), coins),
        ),
        pause,
      ),
      toasts,
      fps,
    );
    // a touch screen anywhere (a laptop with one reports a fine pointer), or touches already used to get here
    if (matchMedia('(any-pointer: coarse)').matches || this.app.input.device === 'touch') hud.classList.add('touch');
    this.root.appendChild(hud);
    this.hud = hud;
    this.toastsEl = toasts;
    this.hudRefs = { xpFill, lv, hp, hpFill, timer, nextBoss, target, charge, bossPct, kills, coins, wslots, pslots, boss, bossName, bossMedallion, bossFill, fps, strip, ingSlots };
    this.lastHud = {};
    this.bossTracked = null;
    this.bannerQ = [];
    this.bannerHeldUntil = 0;
    this.bannerCur = null;
    this.hudClock = 0;
    this.hudLastT = performance.now();
    this.toastList = [];
    this.toastWait = [];
    this.toastHoldUntil = 0;
    this.nextToastAt = 0;
    this.measureHud();
  }

  removeHud() {
    this.hud?.remove();
    this.hud = null;
    this.measureHud();
  }

  /**
   * Where the HUD's top band ends (XP bar, timer, recipe strip, slots, counters, the boss bar while it shows)
   * and where the toasts and the big banner lie across the screen.
   */
  private measureHud() {
    const c = this.hudCover;
    c.top = c.toastTop = c.toastBottom = c.toastLeft = c.toastRight = c.bannerTop = c.bannerBottom = 0;
    const hud = this.hud;
    if (!hud) return;
    for (const el of hud.querySelectorAll('.xpbar, .hud-timer, .recipe-strip, .hud-left, .hud-right, .boss-bar')) c.top = Math.max(c.top, el.getBoundingClientRect().bottom);
    // layout sizes times the HUD's zoom: a toast pops in small and the banner zooms in at a tilt, which would
    // shrink or blow up their bounding boxes
    const box = hud.getBoundingClientRect();
    const z = box.height / (hud.offsetHeight || 1) || 1;
    if (this.toastsEl?.childElementCount) {
      const b = this.toastsEl.getBoundingClientRect();
      c.toastTop = b.top;
      c.toastBottom = b.bottom;
      // the column is as wide as its widest toast, centred
      let w = 0;
      for (const t of this.toastsEl.children) w = Math.max(w, (t as HTMLElement).offsetWidth * z);
      c.toastLeft = (b.left + b.right - w) / 2;
      c.toastRight = c.toastLeft + w;
    }
    const ban = this.bannerCur?.el;
    if (ban) {
      c.bannerTop = box.top + ban.offsetTop * z;
      // + 12: it sits at a tilt, the left end of its second line hangs that much lower
      c.bannerBottom = c.bannerTop + (ban.offsetHeight + 12) * z;
    }
  }

  updateHud(run: Run, fps: number) {
    const r = this.hudRefs;
    if (!this.hud) return;
    const L = this.lastHud;
    // banners and toasts run on game time: they wait behind a level-up, a chest or the pause menu
    const now = performance.now();
    const live = run.state === 'playing';
    if (live) this.hudClock += Math.min(0.1, Math.max(0, (now - this.hudLastT) / 1000));
    this.hudLastT = now;
    if (L.live !== live) {
      L.live = live;
      this.hud.classList.toggle('frozen', !live);
    }
    this.tickMessages();
    const hp = Math.ceil(Math.max(0, run.player.hp));
    if (L.hp !== hp || L.maxHp !== run.stats.maxHp) {
      L.hp = hp;
      L.maxHp = run.stats.maxHp;
      r.hp.textContent = hp + ' / ' + Math.round(run.stats.maxHp);
      r.hpFill.style.transform = 'scaleX(' + clamp(hp / run.stats.maxHp, 0, 1) + ')';
      this.hud.classList.toggle('wounded', hp < run.stats.maxHp * 0.25);
    }
    const charge = Math.floor(run.service.charge * 100);
    if (charge !== L.charge) {
      r.charge.style.setProperty('--served', charge + '%');
      r.charge.setAttribute('aria-valuenow', String(charge));
      L.charge = charge;
    }
    const xpk = clamp(run.xp / run.xpNext, 0, 1);
    const xpPct = Math.round(xpk * 1000) / 10;
    if (L.xp !== xpPct) { r.xpFill.style.width = xpPct + '%'; L.xp = xpPct; }
    if (L.lv !== run.level) { r.lv.textContent = 'LV ' + run.level; L.lv = run.level; }
    const clock = run.director.clock;
    const ts = formatTime(clock);
    const relay = run.stage.id === 'foodcourt' ? RELAY[run.director.ticket] : null;
    if (L.t !== ts || L.waiting !== run.director.waiting) {
      L.waiting = run.director.waiting;
      r.timer.textContent = ts;
      L.t = ts;
      const next = run.stage.bosses.find((b) => b.at > clock);
      r.timer.classList.toggle('urgent', !!next && next.at - clock <= 10);
      r.nextBoss.textContent = run.director.waiting ? (run.leadBoss ? 'Boss active' : 'Find badge') : next ? 'Boss ' + formatTime(next.at) : 'Finale';
      if (relay && L.order !== relay.dish) {
        L.order = relay.dish;
        const plate = r.strip?.querySelector('.rs-dish') as HTMLImageElement | null;
        if (plate) {
          plate.src = icon('dish.' + relay.dish);
          plate.alt = relay.name;
        }
      }
    }
    if (L.k !== run.kills) { r.kills.textContent = String(run.kills); L.k = run.kills; }
    if (L.c !== run.coins) { r.coins.textContent = String(run.coins); L.c = run.coins; }
    const wsig = run.weapons.map((w) => w.def.id + w.level).join(',') + '|' + run.passives.map((p) => p.id + p.level).join(',');
    if (L.w !== wsig) {
      L.w = wsig;
      r.wslots.innerHTML = '';
      for (let i = 0; i < run.maxWeapons; i++) {
        const w = run.weapons[i];
        r.wslots.appendChild(w
          ? h('div', { class: 'slot' + (w.def.evolution ? ' evo' : ''), title: w.def.name }, img(icon(w.def.icon)), h('span', { class: 'lvl' }, w.def.evolution ? '★' : String(w.level)))
          : h('div', { class: 'slot empty' }));
      }
      r.pslots.innerHTML = '';
      for (let i = 0; i < run.maxPassives; i++) {
        const p = run.passives[i];
        r.pslots.appendChild(p
          ? h('div', { class: 'slot passive', title: PASSIVES[p.id].name }, img(icon(PASSIVES[p.id].icon)), h('span', { class: 'lvl' }, String(p.level)))
          : h('div', { class: 'slot passive empty' }));
      }
    }
    // recipe strip: ✓ pops on collect, a green pulse on the ingredient that is on the map now
    if (r.strip) {
      const got = run.recipeGot.map((g) => (g ? 1 : 0)).join('') + (run.recipeComplete ? '*' : '');
      if (L.rg !== got) {
        const first = L.rg === undefined;
        L.rg = got;
        run.recipeGot.forEach((g, i) => {
          const el = r.ingSlots[i] as HTMLElement | undefined;
          if (!el || el.classList.contains('got') === g) return;
          el.classList.toggle('got', g);
          if (g && !first) {
            el.classList.remove('pop');
            void el.offsetWidth; // restart the animation
            el.classList.add('pop');
          }
        });
        r.strip.classList.toggle('complete', run.recipeComplete);
        r.strip.dataset.got = run.ingredientsGot() + '/' + run.recipeGot.length;
      }
      if (run.recipe && (L.targetTime !== ts || L.targetGot !== got)) {
        L.targetTime = ts;
        L.targetGot = got;
        const i = run.recipeGot.findIndex((g) => !g);
        const ingredient = run.recipe.ingredients[i];
        const at = run.stage.events.find((e) => e.kind === 'ingredient' && e.index === i)?.at ?? 0;
        if (relay) {
          const index = run.director.ticket;
          const name = run.recipe.ingredients[index].it;
          const next = RELAY[index + 1];
          const target = run.recipeGot[index]
            ? relay.name + (next ? ' → ' + next.name : ' · Finale')
            : name.startsWith(relay.name) ? name : relay.name + ' · ' + name;
          r.target.textContent = (index + 1) + '/' + RELAY.length + ' ' + target;
        } else {
          r.target.textContent = ingredient ? (at > clock ? 'Next ' + formatTime(at) : 'Collect') + ' · ' + ingredient.it : 'Ricetta completa!';
        }
        r.target.classList.toggle('ready', !!ingredient && at <= clock);
      }
      if ((L.mapT = (L.mapT ?? 0) + 1) % 12 === 1) {
        let onMap = -1;
        for (const p of run.pickups) if (p.alive && p.kind === 'ingredient') { onMap = p.value; break; }
        if (L.onMap !== onMap) {
          L.onMap = onMap;
          r.strip.classList.toggle('ready', onMap >= 0);
          (r.ingSlots as HTMLElement[]).forEach((el, i) => el.classList.toggle('onmap', i === onMap));
        }
      }
    }
    // The final boss is the win condition even when a previous visitor
    // remains in the kitchen. Make its identity and its health unambiguous.
    const b = run.leadBoss;
    if (b !== this.bossTracked) {
      this.bossTracked = b;
      r.boss.classList.toggle('hidden', !b);
      this.hud.classList.toggle('boss-active', !!b);
      if (b) {
        const name = b.def.boss?.title ?? b.def.name;
        r.bossName.textContent = name;
        r.boss.setAttribute('aria-label', name + ' health');
        L.phase = undefined;
        L.b = undefined;
      }
      L.coverT = 0; // the top band just grew or shrank: measure it now
    }
    // the band also moves with the window size and the fonts: look again every half second
    if ((L.coverT = (L.coverT ?? 0) + 1) % 30 === 1) this.measureHud();
    if (b) {
      if (L.phase !== b.bossPhase) {
        L.phase = b.bossPhase;
        r.boss.classList.toggle('enraged', !!b.bossPhase);
        r.bossMedallion.replaceChildren(img(foeIcon(b.def.sprite + (b.bossPhase ? '.rage' : ''))));
      }
      const pct = Math.ceil(clamp(b.hp / b.maxHp, 0, 1) * 1000) / 10;
      if (L.b !== pct) {
        r.bossFill.style.width = pct + '%';
        r.bossPct.textContent = Math.ceil(pct) + '%';
        r.boss.setAttribute('aria-valuenow', String(pct));
        L.b = pct;
      }
    }
    if (this.app.save.settings.showFps) {
      r.fps.classList.remove('hidden');
      if ((L.fpsT = (L.fpsT ?? 0) + 1) % 20 === 0) r.fps.textContent = `${fps.toFixed(0)} fps · ${run.enemies.length} crimes · ${run.projectiles.length} proj`;
    } else r.fps.classList.add('hidden');
  }

  /** @param ico a sprite shown beside the text: the intruder just sighted, the ingredient on the map */
  toast(text: string, kind: 'info' | 'warn' | 'good' = 'info', ico?: string) {
    if (!this.toastsEl) return;
    // the run-start dish banner covers the toast area: wait for it (then one every 0.7 s)
    if (this.hudClock < this.toastHoldUntil || this.toastWait.length) {
      if (this.toastWait.length < 6) this.toastWait.push({ text, kind, ico });
      return;
    }
    this.putToast(text, kind, ico);
  }

  private putToast(text: string, kind: 'info' | 'warn' | 'good', ico?: string) {
    if (!this.toastsEl) return;
    // first sightings: "Panna nella Carbonara? NO!" in bold, the reason after it
    const m = /^(.{2,60}\? NO!)\s+(.+)$/.exec(text);
    const body = m ? [h('b', {}, m[1]), ' ', m[2]] : text;
    // …and the enemy itself beside the sentence (the same icon as on the menu card's ✗ row), so the name is
    // tied to a sprite on screen; an ingredient's toast shows its badge
    const ingr = !!ico && ico.startsWith('ingr.');
    const pic = ico && hasSprite(ico) ? img(ingr ? icon(ico) : foeIcon(ico), ingr ? 'ingr' : '') : null;
    const t = h('div', { class: 'toast ' + kind + (pic ? ' pic' : '') }, pic ? [pic, h('span', {}, body)] : body);
    this.toastsEl.appendChild(t);
    // A second toast would cover the chef on a short screen.
    const max = this.shortScreen() ? 1 : 2;
    while (this.toastsEl.children.length > max) this.toastsEl.firstChild?.remove();
    this.toastList.push({ el: t, endT: this.hudClock + 3.7 });
    this.lastHud.coverT = 0;
  }

  /** A landscape phone (main.css `max-height: 520px`): the toasts are at the bottom edge there. */
  private shortScreen(): boolean {
    return window.innerHeight / (parseFloat(this.root.style.getPropertyValue('--z')) || 1) <= 520;
  }

  /** Expire toasts and banners, show the next waiting ones (game time, see updateHud). */
  private tickMessages() {
    const c = this.hudClock;
    if (this.toastList.length && this.toastList[0].endT <= c) {
      for (const t of this.toastList) if (t.endT <= c) t.el.remove();
      this.toastList = this.toastList.filter((t) => t.endT > c);
      this.lastHud.coverT = 0;
    }
    if (this.toastWait.length && c >= this.toastHoldUntil && c >= this.nextToastAt) {
      const t = this.toastWait.shift()!;
      this.putToast(t.text, t.kind, t.ico);
      this.nextToastAt = c + 0.7;
    }
    if (this.bannerCur && c >= this.bannerCur.endT) {
      this.bannerCur.el.remove();
      this.bannerCur = null;
      this.lastHud.coverT = 0;
    }
    if (this.bannerQ.length && c >= this.bannerHeldUntil) {
      const next = this.bannerQ.shift()!;
      this.putBanner(next.make, next.ms, next.kind);
    }
  }

  /** Shown when audio is still locked (e.g. gamepad-only start); goes away once sound runs. */
  soundHint() {
    if (document.querySelector('.sound-hint')) return;
    const el = h('div', { class: 'sound-hint' }, '🔇 Click, tap or press any key to turn the sound on');
    document.body.appendChild(el);
    const evs = ['pointerdown', 'keydown', 'touchend'];
    const done = () => {
      clearInterval(iv);
      el.remove();
      for (const ev of evs) document.removeEventListener(ev, onGesture);
    };
    const iv = window.setInterval(() => {
      if (audio.ready) done();
    }, 300);
    // a gesture unlocks audio; if this browser still can't play sound, stop nagging
    const onGesture = () => setTimeout(done, 1500);
    for (const ev of evs) document.addEventListener(ev, onGesture, { passive: true });
  }

  /** The boss makes a claim in the arena. The recipe answers on the rail. */
  bossBanner(run: Run, e: Enemy, final: boolean) {
    const name = e.def.boss?.title ?? e.def.name;
    const rival = rivalPainting(e.def.id, name);
    rival.classList.add('rival');
    const lesson = ENCOUNTERS[run.stage.recipe]?.[e.def.id]?.lesson ?? e.def.info.crime;
    const index = run.stage.bosses.findIndex(b => b.id === e.def.id) + 1;
    const label = final ? 'Final boss · Defeat to win' : 'Boss ' + index + ' of ' + run.stage.bosses.length;
    const make = () => h('div', { class: 'big-banner boss', role: 'status' },
      rival,
      h('div', { class: 'db-txt' },
        h('div', { class: 'db-lbl' }, label),
        h('div', { class: 'db-name' }, name),
        h('div', { class: 'db-lesson' }, lesson)),
    );
    this.showBanner(make, 3450, 'boss');
  }

  victoryBanner(run: Run) {
    const complete = run.recipeComplete;
    const make = () => h('div', { class: 'big-banner victory-banner', role: 'status' },
      dishPainting(run.stage.id, run.stage.name),
      h('div', { class: 'db-txt' },
        h('div', { class: 'db-lbl' }, glyph('cup'), run.stage.sweet ? 'Dolce servito!' : run.stage.tasting ? 'Assaggio' : 'Vittoria!'),
        h('div', { class: 'db-name' }, run.stage.name),
        h('div', { class: 'db-lesson' }, complete ? [glyph(run.stage.sweet || run.stage.tasting ? 'check' : 'star'), ' Ricetta completa!'] : 'Final boss defeated!')),
    );
    this.bannerQ.length = this.toastWait.length = 0;
    this.showBanner(make, 4200, 'victory');
  }

  /** Keep the centre of the arena clear while naming the dish and its chief intruder. */
  dishBanner(run: Run) {
    const r = run.recipe;
    if (!r) return;
    const featured = r.featured && ENEMIES[r.featured];
    const make = () => h('div', { class: 'big-banner dish-banner', role: 'status' },
      dishPainting(r.id, r.it),
      featured && h('span', { class: 'mission-foe' }, img(foeIcon(featured.sprite), '', featured.name)),
      h('div', { class: 'db-txt' },
        h('div', { class: 'db-lbl' }, shortOrigin(r), ' · ', r.id === 'foodcourt' ? 'Relay · 6 orders' : r.ingredients.length + ' ingredients · ' + (run.stage.sweet ? 'Dessert · 90 s' : run.stage.tasting ? 'Assaggio · 3 min' : '15 min')),
        h('div', { class: 'db-name' }, r.it),
        h('div', { class: 'db-lesson' }, r.mission),
      ),
    );
    this.showBanner(make, 3650, 'hold');
  }

  ingredientBanner(run: Run, ing: RecipeIngredient, complete: boolean) {
    const recipe = run.recipe!;
    const label = complete ? 'Ricetta completa!' : ing.it;
    const n = run.ingredientsGot();
    const tip = run.tipAt(n) - run.tipAt(n - 1);
    const progress = n + '/' + recipe.ingredients.length;
    const make = () => h('div', { class: 'big-banner ingredient-banner' + (complete ? ' complete' : ''), role: 'status' },
      pickupScene(recipe, ing, complete, () => this.hudClock, this.app.save.settings.quality === 'high'),
      h('div', { class: 'db-txt' },
        h('div', { class: 'db-lbl' }, progress + ' · ' + (complete
          ? 'Full heal, +10% Might, +' + (RECIPE_COMPLETE.coins + tip) + ' coins'
          : ing.buff + (tip ? ' · +' + tip + ' coins' : ''))),
        h('div', { class: 'db-name' }, label),
        h('div', { class: 'db-lesson' }, complete ? h('b', {}, ing.it + ' · ') : null, ing.step),
      ),
    );
    this.showBanner(make, complete ? 4200 : 3600, 'hold');
  }

  private showBanner(make: () => HTMLElement, ms: number, kind: 'hold' | 'boss' | 'victory') {
    if (!this.hud) return;
    if (kind === 'boss' && this.bannerCur?.kind === 'hold' && this.bannerCur.endT - this.hudClock > 1.2) {
      // A late ingredient may coincide with the entrance. Resume its cooking step afterwards.
      this.bannerQ.unshift({ make: this.bannerCur.make, ms: 3100, kind: 'hold' });
    }
    if (kind !== 'hold' || (this.hudClock >= this.bannerHeldUntil && !this.bannerQ.length)) this.putBanner(make, ms, kind);
    else this.bannerQ.push({ make, ms, kind }); // tickMessages shows it when the held one is done
  }

  private putBanner(make: () => HTMLElement, ms: number, kind: 'hold' | 'boss' | 'victory') {
    const hud = this.hud;
    if (!hud) return;
    hud.querySelectorAll('.big-banner').forEach((el) => el.remove());
    this.bannerHeldUntil = this.hudClock + ms / 1000;
    const b = make();
    b.style.animationDuration = (ms - 100) / 1000 + 's';
    hud.appendChild(b);
    // The bottom rail belongs to one message at a time. A stale pickup hint
    // should never follow a banner saying we already collected that item.
    this.toastHoldUntil = this.hudClock + ms / 1000;
    this.toastWait = this.toastWait.filter((t) => !t.ico?.startsWith('ingr.'));
    this.toastsEl?.replaceChildren();
    this.toastList = [];
    this.bannerCur = { el: b, make, kind, endT: this.bannerHeldUntil };
    this.lastHud.coverT = 0;
  }
  // banner and toast timing, in seconds of game time (hudClock only runs while playing)
  private hudClock = 0;
  private hudLastT = 0;
  private bannerHeldUntil = 0;
  private bannerQ: { make: () => HTMLElement; ms: number; kind: 'hold' | 'boss' | 'victory' }[] = [];
  private bannerCur: { el: HTMLElement; make: () => HTMLElement; kind: 'hold' | 'boss' | 'victory'; endT: number } | null = null;
  private toastList: { el: HTMLElement; endT: number }[] = [];
  private toastWait: { text: string; kind: 'info' | 'warn' | 'good'; ico?: string }[] = [];
  private toastHoldUntil = 0;
  private nextToastAt = 0;

  // ------------------------------------------------------------------ level up

  showLevelUp(run: Run) {
    audio.setMusicMuffled(true);
    this.levelBanish = false;
    const choices = run.rollChoices(run.choiceCount());
    this.renderLevelUp(run, choices);
  }

  private renderLevelUp(run: Run, choices: Choice[]) {
    this.levelBanish = false;
    this.levelShownAt = performance.now();
    const wrap = h('div', { class: 'choices', 'data-count': choices.length });
    choices.forEach((c, i) => {
      const card = choiceCard(run, c, i);
      card.addEventListener('click', () => {
        if (!card.isConnected || performance.now() - this.levelShownAt < 220) return; // guard against a held pointer
        if (this.levelBanish && c.type !== 'coins' && c.type !== 'heal') {
          run.banished.add(c.id);
          run.banishes--;
          audio.sfx('ui_back');
          this.levelBanish = false;
          this.renderLevelUp(run, run.rollChoices(run.choiceCount()));
          return;
        }
        audio.sfx('ui_confirm');
        run.applyChoice(c);
        this.afterLevelChoice(run);
      });
      wrap.appendChild(card);
    });
    const help = h('div', { class: 'level-help', 'aria-live': 'polite' }, 'Choose one upgrade');
    const actions = h('div', { class: 'lvl-actions' });
    const buttonName = (key: string) => this.app.input.device !== 'gamepad' ? key : key === 'R' ? 'X' : key === 'X' ? 'Y' : 'RB';
    const action = (act: string, label: string, count: number, key: string, go: () => void) =>
      this.btn(h('span', {}, img(icon('icon.' + act)), label, h('kbd', {}, buttonName(key)), h('b', {}, count)),
        'cream small', go, undefined, { 'data-act': act, 'aria-keyshortcuts': key, 'disabled': count < 1 });
    const reroll = action('reroll', 'Reroll', run.rerolls, 'R', () => {
      run.rerolls--;
      this.renderLevelUp(run, run.rollChoices(choices.length));
    });
    const skip = action('skip', 'Skip', run.skips, 'X', () => {
      run.skips--;
      this.afterLevelChoice(run);
    });
    const banishable = choices.some(c => c.type === 'weapon' || c.type === 'passive');
    const banish = action('banish', 'Banish', run.banishes, 'B', () => {
      this.levelBanish = !this.levelBanish;
      wrap.classList.toggle('banish-mode', this.levelBanish);
      banish.setAttribute('aria-pressed', String(this.levelBanish));
      help.textContent = this.levelBanish ? 'Remove one item for this run' : 'Choose one upgrade';
      if (this.levelBanish) this.nav.focus(wrap.firstElementChild as HTMLElement, false);
    });
    banish.setAttribute('aria-pressed', 'false');
    banish.disabled ||= !banishable;
    actions.append(reroll, skip, banish);
    const el = h('div', { class: 'screen dim levelup', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Level up' },
      h('div', { class: 'level-head' }, h('h2', { class: 'lvl-title' }, 'Livello ' + run.level + '!'), help),
      wrap,
      (run.rerolls || run.skips || run.banishes) && banishable ? actions : null,
      banishable && h('div', { class: 'level-foot' }, img(icon('pickup.chest')), 'Max a weapon and pair it with its passive. A basket will evolve it.'),
    );
    this.showOverlay(el, 'levelup', () => { if (this.levelBanish) banish.click(); });
  }

  private afterLevelChoice(run: Run) {
    run.finishLevelUp();
    if (run.pendingLevels > 0) {
      run.state = 'levelup';
      this.renderLevelUp(run, run.rollChoices(run.choiceCount()));
      run.onLevelFx();
    } else {
      this.closeOverlay();
      audio.setMusicMuffled(false);
    }
  }

  // ------------------------------------------------------------------ chest

  showChest(run: Run, rewards: ChestReward[], gold: boolean) {
    audio.setMusicMuffled(true);
    const title = gold ? 'Cesta d’Oro!' : 'Cesta da Picnic!';
    const rays = h('div', { class: 'chest-rays' });
    const basket = img(spriteURL('ui.chest', 0), 'chest-img');
    const cards = basketCards(rewards);
    const items = h('div', { class: 'chest-items', 'aria-live': 'polite' });
    const panel = h('div', { class: 'chest-stage' + (gold ? ' gold' : '') },
      h('h2', { class: 'chest-title' }, title),
      h('div', { class: 'chest-picture' }, rays, basket),
      items,
    );
    const el = h('div', { class: 'screen dim basket', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, panel);
    const open = this.btn('Apri', 'gold open-basket', () => reveal(), 'Open basket', { 'data-nav-default': '' });
    panel.append(open);
    const cont = this.btn('Continua', 'green', () => {
      if (!cont.isConnected) return;
      this.closeOverlay();
      audio.setMusicMuffled(false);
      run.state = 'playing';
    }, 'Continue');
    const reveal = () => {
      if (!open.isConnected || this.overlay !== el) return;
      basket.src = spriteURL('ui.chest', 1);
      panel.classList.add('revealed');
      cards.forEach(({ card, evo }, i) => {
        card.style.setProperty('--delay', i * 75 + 'ms');
        items.appendChild(card);
        setTimeout(() => {
          if (this.overlay !== el) return;
          if (evo || !cards[0].evo) audio.sfx(evo ? 'evolution' : 'chest_reward', { pitch: 1 + i * 0.08 });
        }, 85 * i);
      });
      open.replaceWith(cont);
      this.nav.refresh();
      this.nav.focus(cont, false);
    };
    this.showOverlay(el, 'chest', null);
    audio.sfx('chest_open');
    el.addEventListener('click', reveal);
    setTimeout(reveal, 880);
  }

  // ------------------------------------------------------------------ pause

  showPause() {
    this.app.input.releaseTouch();
    const run = this.app.run;
    if (!run || run.state !== 'playing') return;
    run.state = 'paused';
    audio.setMusicMuffled(true);
    const resume = () => {
      this.closeOverlay();
      audio.setMusicMuffled(false);
      this.app.resumeRun();
    };
    const el = h('div', { class: 'screen dim' },
      h('div', { class: 'paper panel pause-panel' },
        h('div', { class: 'checker checker-strip' }),
        h('div', { class: 'panel-head' }, h('h2', {}, run.stage.sweet ? 'Dolce' : run.stage.tasting ? 'Assaggio' : 'Pausa'), h('span', { class: 'sub' }, glyph('clock'), ` ${formatTime(run.director.clock)} · LV ${run.level}`)),
        pauseBook(run),
        h('div', { class: 'panel-foot' },
          this.btn('Riprendi', 'green', resume, 'Resume', { 'data-nav-default': '' }),
          this.btn('Opzioni', 'cream', () => this.showSettings(() => { run.state = 'playing'; this.showPause(); }, true), 'Settings'),
          this.btn('Esci', 'dark', () => this.confirm('Abandon this service? You keep the coins you earned.', () => this.app.quitRun(), () => { run.state = 'playing'; this.showPause(); }), 'Quit'),
        ),
      ),
    );
    this.showOverlay(el, 'pause', resume);
  }

  confirm(text: string, yes: () => void, no: () => void) {
    const el = h('div', { class: 'screen dim' },
      h('div', { class: 'paper confirm-box', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': text },
        h('p', {}, text),
        h('div', { style: { display: 'flex', gap: '12px', justifyContent: 'center' } },
          this.btn('Sì', 'red', yes, 'Yes'),
          this.btn('No', 'cream', no, 'No', { 'data-nav-default': '' }),
        ),
      ),
    );
    this.showOverlay(el, 'confirm', no);
  }

  // ------------------------------------------------------------------ results

  /** Keep each row together. A long receipt can put the recipe button far above
   * the visible area, and the two tabs stack on portrait phones. */
  private reportMove(dx: number, dy: number): boolean {
    const cur = this.nav.cur, screen = this.screen;
    if (this.current !== 'results' || !cur || !screen) return false;
    const body = screen.querySelector<HTMLElement>('.report-body')!;
    const cover = body.querySelector<HTMLElement>('.report-cover');
    const offer = body.querySelector<HTMLElement>('.dessert-offer');
    const actions = Array.from(screen.querySelectorAll<HTMLElement>('.res-actions button'));
    const tabs = Array.from(screen.querySelectorAll<HTMLElement>('[data-report]'));
    const selected = tabs.find((b) => b.getAttribute('aria-pressed') === 'true') ?? tabs[0];
    const scrollable = body.scrollHeight > body.clientHeight + 1;
    const first = cover ?? (scrollable ? body : actions[0]);
    const action = actions.indexOf(cur), tab = tabs.indexOf(cur);
    let next: HTMLElement;
    if (action >= 0) {
      if (dx) next = actions[(action + dx + actions.length) % actions.length];
      else if (dy > 0) next = selected;
      else next = scrollable ? body : offer ?? cover ?? selected;
    } else if (tab >= 0) {
      const stacked = tabs[0].offsetTop !== tabs[1].offsetTop;
      if (dx) next = tabs[(tab + dx + tabs.length) % tabs.length];
      else if (stacked && tabs[tab + dy]) next = tabs[tab + dy];
      else if (dy < 0) next = actions[0];
      else next = scrollable && this.canScroll(body, -1) ? body : first;
    } else if (cur === body || cur === cover || cur === offer) {
      if (dy > 0 && cur === cover && offer) next = offer;
      else if (dy < 0 && cur === offer && cover) next = cover;
      else if (dy < 0 && cur === body && offer) next = offer;
      else if (dx > 0) next = tabs[1];
      else if (dx < 0) next = cur === body && cover ? cover : tabs[0];
      else if (dy < 0) next = cur === body && cover ? cover : selected;
      else if ((cur === cover || cur === offer) && this.canScroll(body, 1)) {
        this.nav.focus(body);
        this.scrollBox(body, 1);
        return true;
      } else next = actions[0];
    } else return false;
    this.scrollAim = null;
    this.nav.focus(next);
    return true;
  }

  /** @param newDish a dish this service unlocked: the results then lead straight to it on Il Menù */
  showResults(run: Run, victory: boolean, unlocks: { icon: string; text: string }[], newRecord = false, newDish?: StageDef, retired = false) {
    this.removeHud();
    this.overlay?.remove();
    this.overlay = null;
    const mainMenu = () => this.app.toTitle();
    const results = () => this.show(el, 'results', mainMenu);
    const nextSweet = run.stage.sweet && victory ? SWEETS.find(s => !run.save.records[s.id]?.wins) : undefined;
    const pantry = () => this.showShop(results);
    const next = () => {
      this.selectedChar = run.char.id;
      this.selectedStage = newDish?.id ?? nextSweet?.id ?? run.stage.id;
      audio.playMusic('menu');
      this.showStageSelect(this.selectedStage, !!run.stage.tasting, !!run.stage.sweet);
    };
    const again = () => this.app.startRun(run.char.id, run.stage.id, run.stage.tasting);
    const recipes = () => this.showCollection('recipes', run.stage.id);
    const actions = h('div', { class: 'res-actions' },
      nextSweet ? this.btn('Dolci', 'green', next, 'Dishes', { 'data-nav-default': '' })
        : newDish ? this.btn('Il Menù', 'green', next, 'Next dish', { 'data-nav-default': '' })
        : this.btn('Ancora', 'green', again, 'Play again', { 'data-nav-default': '' }),
      run.stage.tasting ? this.btn('Ricette', 'cream', recipes, 'Cookbook')
        : newDish || nextSweet ? this.btn('Ancora', 'cream', again, 'Replay') : this.btn('Il Menù', 'cream', next, 'Dishes'),
      this.btn('Dispensa', 'cream', pantry, 'Power-ups'),
      this.btn('Titolo', 'dark', mainMenu, 'Title'),
    );
    const recipe = run.recipe;
    const offer = victory && !run.stage.sweet && !run.stage.tasting ? this.dessertOffer(run) : undefined;
    const el = reportSheet(run, victory, retired, unlocks, newRecord, actions,
      recipe && BATCHES[recipe.id] ? () => this.showKitchen(recipe) : undefined, offer, this.app.canSave);
    if (victory && run.tourFinale) {
      this.show(lastSupper(this.app.save, results), 'finale', results);
    } else {
      results();
      if (unlocks.length || (run.stage.sweet && run.firstWinBonus)) setTimeout(() => { if (this.screen === el) audio.sfx('ui_unlock'); }, 600);
    }
  }

  /** Offer a regional pairing first, then fill missing stamps. A side
   * order never changes which full service is selected on the next visit. */
  private dessertOffer(run: Run) {
    const pool = SWEETS.filter(s => !run.save.records[s.id]?.wins);
    if (!pool.length) return undefined;
    const pair = ['margherita', 'caprese', 'norma', 'cannoli', 'vongole'].includes(run.stage.id) ? 'granita'
      : ['risotto', 'pesto', 'ragu', 'lasagne'].includes(run.stage.id) ? 'baci'
      : ['gricia', 'panettone', 'saltimbocca', 'cacioepepe'].includes(run.stage.id) ? 'zabaione'
      : 'affogato';
    const st = pool.find(s => s.id === pair) ?? pool[0];
    const play = () => {
      audio.sfx('ui_confirm');
      this.app.startRun(run.char.id, st.id);
    };
    return h('button', { type: 'button', 'data-nav': '', class: 'dessert-offer', onclick: play },
      dishPainting(st.id, st.name),
      h('span', {}, h('small', {}, 'Optional dessert · 90 s'), h('b', {}, st.name)),
      h('span', { class: 'play-sweet' }, glyph('play'), ' Play'));
  }

  // ------------------------------------------------------------------ shop

  showShop(back: () => void = () => this.showTitle()) {
    const s = this.app.save;
    const grid = h('div', { class: 'shop-grid' });
    const totalBought = () => Object.values(s.powerups).reduce((a, b) => a + b, 0);
    const pill = h('div', { class: 'coins-pill', 'aria-live': 'polite' }, img(COIN()), String(s.coins));
    const refund = this.btn('Rimborso', 'dark small', () => {
      if (!s.spent) return;
      this.confirm(`Refund all power-ups for ${s.spent} coins?`, () => {
        s.coins += s.spent;
        s.spent = 0;
        s.powerups = {};
        this.app.persist();
        audio.sfx('ui_buy');
        this.showShop(back);
      }, () => {
        this.closeOverlay();
        this.current = 'shop';
        this.nav.setRoot(this.screen, back, false);
        this.nav.focus(refund, false);
      });
    }, 'Refund all');
    const render = () => {
      refund.disabled = !s.spent;
      refund.title = s.spent ? `Refund ${s.spent} coins` : 'Buy a power-up to enable refunds';
      grid.innerHTML = '';
      pill.lastChild!.textContent = String(s.coins);
      for (const p of POWERUPS) {
        const rank = s.powerups[p.id] ?? 0;
        const maxed = rank >= p.maxRank;
        const cost = powerupCost(p, rank, totalBought());
        const poor = !maxed && s.coins < cost;
        const pips = h('div', { class: 'pips' });
        for (let i = 0; i < p.maxRank; i++) pips.appendChild(h('i', { class: i < rank ? 'on' : '' }));
        const card = h('button', { type: 'button', class: 'pu' + (maxed ? ' maxed' : '') + (poor ? ' poor' : ''), 'data-nav': '',
          'aria-disabled': String(maxed || poor), 'aria-label': `${p.name}, ${p.desc}. Rank ${rank} of ${p.maxRank}. ${maxed ? 'Complete' : cost + ' coins'}` },
          img(icon(p.icon)),
          h('div', { class: 'nm' }, p.name),
          pips,
          h('div', { class: 'ds' }, p.id === 'revival' ? 'Revive once per run' : p.desc.replace(' per rank', '')),
          maxed ? h('div', { class: 'cost' }, glyph('check'), ' Max') : h('div', { class: 'cost' }, img(COIN()), String(cost)),
        );
        card.addEventListener('click', () => {
          if (maxed || s.coins < cost) {
            audio.sfx('ui_error');
            return;
          }
          s.coins -= cost;
          s.spent += cost;
          s.powerups[p.id] = rank + 1;
          this.app.persist();
          audio.sfx('ui_buy');
          const focusIdx = POWERUPS.indexOf(p);
          render();
          this.nav.refresh();
          const el = grid.children[focusIdx] as HTMLElement;
          if (el) this.nav.focus(el, false);
        });
        grid.appendChild(card);
      }
      this.nav.refresh();
    };
    render();
    const el = h('div', { class: 'screen dim' },
      h('div', { class: 'paper panel shop-panel' },
        h('div', { class: 'checker checker-strip' }),
        h('div', { class: 'panel-head' }, h('div', {}, h('h2', {}, 'La Dispensa'),
          h('div', { class: 'sub' }, 'Permanent upgrades for every chef. Each rank adds the bonus shown.')), pill),
        h('div', { class: 'panel-body' }, grid),
        h('div', { class: 'panel-foot' }, this.btn('Indietro', 'cream', back, 'Back'), refund),
      ),
    );
    this.show(el, 'shop', back);
    audio.playMusic('menu');
  }

  // ------------------------------------------------------------------ collection

  /** Remember the card the cookbook was opened from, even across internal links. */
  private bookReturn?: string;

  /**
   * @param focus the dish, enemy, weapon or passive to open on
   * @param back where Back / Esc returns to (a crime's dish chip → the recipe → back to the crime)
   */
  showCollection(tab: CollTab = 'recipes', focus?: string, back?: { tab: CollTab; focus?: string }) {
    const s = this.app.save;
    const seen = new Set(s.seen);
    const list = h('div', { class: 'coll-list' });
    const detail = h('div', { class: 'coll-detail' });
    const tabs = h('div', { class: 'tabs' });
    const mk = (id: CollTab, label: string, art: Node) => {
      const t = h('button', { type: 'button', class: 'tab' + (tab === id ? ' on' : ''), 'data-nav': '',
        'aria-pressed': String(tab === id), 'data-tab': id, 'data-nav-default': tab === 'records' && tab === id }, art, label);
      t.addEventListener('click', () => { audio.sfx('ui_click'); this.showCollection(id); });
      tabs.appendChild(t);
    };
    mk('recipes', 'Ricette', glyph('book'));
    mk('crimes', 'Crimini', img(foeIcon('enemy.ketchup')));
    mk('weapons', 'Armi', img(icon('icon.w.mattarello')));
    mk('passives', 'Rinforzi', img(icon('icon.p.sale')));
    mk('records', 'Record', glyph('cup'));
    // single-column (phone) layout: bring the entry into view when it's tapped
    const revealDetail = () => {
      if (!matchMedia('(max-width: 720px)').matches) return;
      let sc: HTMLElement | null = detail.parentElement;
      while (sc && !(/(auto|scroll)/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight + 1)) sc = sc.parentElement;
      if (!sc) return;
      // keep the item strip in view: only scroll when too little of the entry is on screen
      const sr = sc.getBoundingClientRect(), dr = detail.getBoundingClientRect();
      const want = Math.min(dr.height, sr.height * 0.5);
      const shown = sr.bottom - Math.max(dr.top, sr.top);
      if (shown < want) sc.scrollBy({ top: want - shown, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    let body: HTMLElement;
    const leave = () => {
      if (back) this.showCollection(back.tab, back.focus);
      else if (this.bookReturn) this.showStageSelect(this.bookReturn);
      else this.showTitle();
    };
    // Esc: from a link inside a block to the block, from an entry to its list item, then out
    const onBack = () => {
      const cur = this.nav.cur;
      if (cur && detail.contains(cur)) {
        const tops = this.detailItems(detail);
        const row = tops.includes(cur) ? null : tops.find((t) => t.contains(cur));
        const to = row ?? list.querySelector<HTMLElement>('.coll-item.sel');
        if (to) {
          this.nav.focus(to, false);
          return;
        }
      }
      leave();
    };
    // keyboard / gamepad Enter on a list entry (an untrusted click) steps into the entry
    const stepIn = (e: Event, to: HTMLElement | null | undefined) => {
      if (!e.isTrusted && to) this.nav.focus(to, false);
    };
    // A list entry opens on a click and on keyboard / gamepad focus. A pointer passing over it only
    // highlights it: it may be on its way to the open entry's page, links and chips.
    const onPick = (it: HTMLElement, open: () => void) => it.addEventListener('navfocus', (e) => {
      if (!(e as CustomEvent).detail?.hover) open();
    });
    // the open entry carries .sel (the pointer's highlight can be on another one)
    const mark = (it: Element | null) => {
      list.querySelector('.coll-item.sel')?.classList.remove('sel');
      it?.classList.add('sel');
    };
    if (tab === 'recipes') {
      // dish list → the proper recipe (the detail scrolls on its own; Enter walks into it)
      list.classList.add('dishes');
      detail.classList.add('recipe');
      detail.setAttribute('data-nav-scroll', '');
      const start = recipeById(focus ?? '') ? focus! : recipeById(this.selectedStage) ? this.selectedStage : RECIPES[0].id;
      let selItem: HTMLElement | null = null;
      for (const r of RECIPES) {
        const it = h('button', { type: 'button', class: 'coll-item dish', 'aria-label': r.it, 'data-nav': '', ...(r.id === start ? { 'data-nav-default': '' } : {}) },
          miniature(r.sprite, r.it),
          h('span', { class: 'cap' }, shortDishName(r)),
          s.records[r.id]?.perfect ? h('span', { class: 'star' }, r.course === 'Piccoli dolci' ? '✓' : '★') : null,
        );
        it.title = r.it;
        const select = () => {
          if (selItem === it) return;
          selItem?.classList.remove('sel');
          selItem = it;
          it.classList.add('sel');
          this.renderRecipe(detail, r);
        };
        onPick(it, select);
        it.addEventListener('click', (e) => {
          select();
          if (e.isTrusted) revealDetail();
          // keyboard / gamepad: step into the recipe (down then walks through it)
          stepIn(e, this.detailItems(detail)[0]);
        });
        list.appendChild(it);
        if (r.id === start) {
          selItem = it;
          it.classList.add('sel');
        }
      }
      this.renderRecipe(detail, recipeById(start)!, false);
      body = h('div', { class: 'coll recipes' }, list, detail);
    } else if (tab === 'crimes') {
      const ids = [...REGULAR_ENEMY_IDS, ...BOSS_IDS];
      const showE = (id: string) => {
        mark(list.children[ids.indexOf(id)]);
        if (detail.dataset.enemy === id) return;
        detail.dataset.enemy = id;
        const known = CAMEOS.has(id) || seen.has('e:' + id);
        const defeats = (s.kills[id] ?? 0) + (s.dessertKills[id] ?? 0);
        const entry = crimePage(ENEMIES[id], known, defeats, ids.indexOf(id), dish => {
          audio.sfx('ui_click');
          this.showCollection('recipes', dish, { tab: 'crimes', focus: id });
        });
        if (known && ENEMIES[id].boss) {
          const song = this.bookSong(id);
          if (song) entry.append(song);
        }
        detail.replaceChildren(entry);
        detail.scrollTop = 0;
        this.nav.refresh();
      };
      const start = focus && ids.includes(focus) ? focus : ids.find(id => seen.has('e:' + id)) ?? ids[0];
      ids.forEach((id, i) => {
        const d = ENEMIES[id];
        const known = CAMEOS.has(id) || seen.has('e:' + id);
        const it = h('button', { type: 'button', class: 'coll-item' + (known ? '' : ' unseen') + (d.boss ? ' boss-entry' : ''), 'aria-label': known ? d.name : 'Undiscovered intruder ' + (i + 1), 'data-nav': '', ...(id === start ? { 'data-nav-default': '' } : {}) }, miniature(d.sprite));
        onPick(it, () => showE(id));
        it.addEventListener('click', (e) => {
          showE(id);
          if (e.isTrusted) revealDetail();
          stepIn(e, detail.querySelector<HTMLElement>('.dish-chip'));
        });
        list.appendChild(it);
      });
      showE(start);
      body = h('div', { class: 'coll' }, list, detail);
    } else if (tab === 'weapons' || tab === 'passives') {
      const inventory = tab === 'weapons' ? WEAPONS : PASSIVES;
      const prefix = tab === 'weapons' ? 'w:' : 'p:';
      const ids = Object.keys(inventory);
      const start = focus && ids.includes(focus) ? focus : ids.find(id => seen.has(prefix + id)) ?? ids[0];
      let selected = '';
      list.classList.add('gear-index');
      detail.classList.add('gear-detail');
      const practice = (d: WeaponDef, trigger: HTMLElement) => {
        if (!this.screen || this.practice) return;
        const book = this.screen;
        audio.sfx('ui_confirm');
        this.clearScreen();
        this.nav.setRoot(null);
        this.current = 'practice';
        this.app.input.releaseTouch();
        this.practice = new PracticeRoom(d, s.settings, this.app.input, () => {
          this.practice = null;
          this.show(book, 'collection', onBack, false);
          this.nav.focus(trigger, false);
          audio.playMusic('menu');
        });
        this.root.appendChild(this.practice.element);
      };
      for (const id of ids) {
        const known = seen.has(prefix + id);
        const it = gearIndexItem(tab, inventory[id], known, id === start);
        const open = () => {
          if (selected === id) return;
          selected = id;
          mark(it);
          detail.replaceChildren(gearPage(tab, id, known, s.settings, (to, key) => {
            audio.sfx('ui_click');
            this.showCollection(to, key, {tab, focus:id});
          }, practice));
          detail.scrollTop = 0;
        };
        onPick(it, open);
        it.addEventListener('click', e => {
          open();
          if (e.isTrusted) revealDetail();
          stepIn(e, this.detailItems(detail)[0]);
        });
        list.appendChild(it);
        if (id === start) open();
      }
      body = h('div', { class: 'coll' }, list, detail);
    } else {
      body = h('div', {},
        h('div', { class: 'stats-row' },
          h('div', { class: 'stat-box' }, h('div', { class: 'v' }, String(s.runs)), h('div', { class: 'k' }, 'Services (runs)')),
          h('div', { class: 'stat-box' }, h('div', { class: 'v' }, String(s.wins)), h('div', { class: 'k' }, 'Victories')),
          h('div', { class: 'stat-box' }, h('div', { class: 'v' }, s.totalKills.toLocaleString()), h('div', { class: 'k' }, 'Crimes stopped')),
          h('div', { class: 'stat-box' }, h('div', { class: 'v' }, s.totalCoins.toLocaleString()), h('div', { class: 'k' }, 'Service coins')),
        ),
        tourProgress(s, () => {
          const close = () => {
            this.showCollection('records');
            const replay = this.screen?.querySelector<HTMLElement>('.replay-ending');
            if (replay) this.nav.focus(replay, false);
            audio.playMusic(this.bookReturn ? 'menu' : 'title');
          };
          audio.playMusic('tavola', { fade: 0.4, restart: true });
          this.show(lastSupper(s, close, true), 'finale', close);
        }),
        recordTables(s),
        h('h3', { class: 'medals-h' }, 'Medaglie'),
        h('div', { class: 'medals' }, MEDALS.map((m) => {
          const got = s.achievements.includes(m.id);
          return h('div', { class: 'medal' + (got ? ' got' : '') }, img(icon(m.icon)), h('div', {}, h('b', {}, m.name), h('div', { class: 'sub' }, m.desc)));
        })),
        catalogueTotals(seen),
      );
    }
    const el = h('div', { class: 'screen dim' },
      h('div', { class: 'paper panel coll-panel' },
        h('div', { class: 'checker checker-strip' }),
        h('div', { class: 'panel-head' }, h('h2', {}, 'Il Ricettario'), tabs,
          this.btn(h('span', {}, glyph('back'), ' Back'), 'cream small', leave)),
        h('div', { class: 'panel-body' + (tab === 'records' ? ' book-records' : ' book-body') }, body),
      ),
    );
    this.show(el, 'collection', onBack);
    // Open with the selected entry in view, in the middle of its list (a sideways strip on phones),
    // wherever the screen was opened from. Only the list scrolls, not the page around it.
    const sel = list.querySelector<HTMLElement>('.coll-item.sel');
    if (sel) {
      const a = sel.getBoundingClientRect(), b = list.getBoundingClientRect();
      list.scrollBy({ left: (a.left + a.right - b.left - b.right) / 2, top: (a.top + a.bottom - b.top - b.bottom) / 2, behavior: 'instant' as ScrollBehavior });
    }
    if (focus) this.revealFocus();
    audio.playMusic('menu');
  }

  /** Keep the page itself, including the selected entry, its scroll position
   * and the route back to the original recipe, while a record is playing. */
  private bookSong(id: string) {
    const index = MUSIC_PIECES.findIndex(p => p.dish === id || p.rival === id);
    if (index < 0) return null;
    const track = MUSIC_PIECES[index];
    const button = h('button', { type: 'button', class: 'book-song', 'data-nav': '', 'data-song': track.id,
      'aria-label': 'Open ' + track.piece + ' in the music player' },
      recordPainting(track),
      h('span', {}, h('small', {}, track.rival ? 'Boss theme' : 'Recipe theme', ' · ', track.note ?? track.composer),
        h('b', {}, track.piece)),
      glyph('music'));
    button.addEventListener('click', () => {
      const book = this.screen;
      if (!book) return;
      const back = this.nav.onBack;
      const offsets = Array.from(book.querySelectorAll<HTMLElement>('.panel-body,.coll-list,.coll-detail'),
        el => ({ el, top: el.scrollTop, left: el.scrollLeft }));
      audio.sfx('ui_click');
      this.showJukebox(() => {
        audio.playMusic('menu');
        this.show(book, 'collection', back, false);
        for (const { el, top, left } of offsets) el.scrollTo({ top, left, behavior: 'instant' });
        this.nav.focus(button, false, false);
        this.revealFocus();
      }, index, track.rival ? 'Rivals' : 'Recipes');
    });
    return button;
  }

  private prep = new Map<string, Set<string>>();

  /** Open the same sheet from an order, a win or a loss. Keep the underlying
   * scroll position, report tab and exact button to return to on dismissal. */
  private showKitchen(r: RecipeDef, watch = false) {
    const batch = BATCHES[r.id];
    const st = STAGES.find(s => s.id === r.id);
    if (!batch || !st || !this.screen || this.overlay) return;
    const prev = this.current, back = this.nav.onBack, focus = this.nav.cur;
    const close = () => {
      this.closeOverlay();
      this.current = prev;
      this.nav.setRoot(this.screen, back, !focus);
      if (focus?.isConnected) this.nav.focus(focus, false, false);
    };
    if (watch) {
      this.showOverlay(demonstration(r, batch, close), 'demonstration', close);
      return;
    }
    const done = this.prep.get(r.id) ?? new Set<string>();
    this.prep.set(r.id, done);
    audio.sfx('ui_click');
    this.showOverlay(kitchenPage(r, batch, st.num, done, () => { audio.sfx('ui_back'); close(); }), 'kitchen', close);
  }

  /** The recipe page of a dish (Ricettario → Ricette). */
  private renderRecipe(detail: HTMLElement, r: RecipeDef, refresh = true) {
    const st = STAGES.find((x) => x.id === r.id);
    const rec = this.app.save.records[r.id];
    const batch = BATCHES[r.id];
    const chef = charById(this.isCharUnlocked(this.selectedChar) ? this.selectedChar : 'enzo');
    const taste = () => {
      audio.sfx('ui_confirm');
      this.app.startRun(chef.id, r.id, !st?.sweet);
    };
    const link = (src: { url: string; name: string }, text = src.name, nav = false) =>
      h('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer', title: src.name, ...(nav ? { 'data-nav': '' } : {}) }, text);
    // the Italian chefs and creators behind the sources (recipe + intruder sources), one row each
    const chefs = new Map<string, RecipeSource[]>();
    const credit = (who: string, src: RecipeSource) => {
      for (const c of who.split(';').map((x) => x.trim()).filter(Boolean)) {
        const l = chefs.get(c) ?? [];
        if (!l.some((x) => x.url === src.url)) l.push(src);
        chefs.set(c, l);
      }
    };
    for (const s of r.sources) if (s.chef) credit(s.chef, s);
    for (const i of r.intruders) if (i.chef) credit(i.chef, i.source);
    // a chef's link reads as its publisher: the source's own label, else "(Scatti di Gusto)" at the
    // end of the name, else the site
    const publisher = (src: RecipeSource) => {
      const m = /\(([^()]{2,30})\)\s*$/.exec(src.name);
      return src.publisher ?? (m ? m[1] : hostOf(src.url) || src.name);
    };
    const meta = (s: { lang?: string; year?: string; url: string }) => h('span', { class: 'meta' }, [s.lang?.toUpperCase(), s.year, hostOf(s.url)].filter(Boolean).join(' · '));
    const q = r.quote;
    const quote = q
      ? h('blockquote', { class: 'rc-quote', 'data-nav': '' },
          h('div', { class: 'q' }, '«' + q.text + '»'),
          q.translation ? h('div', { class: 'tr' }, q.translation) : null,
          h('div', { class: 'by' }, '— ' + q.by + ' · ', link(q.source, 'source ↗', true)),
        )
      : null;
    if (quote) this.innerOnActivate(quote);
    const en = enLine(r.it, r.en);
    detail.innerHTML = '';
    detail.scrollTop = 0;
    detail.appendChild(h('div', { class: 'rc-page' },
      h('div', { class: 'rc-head', 'data-nav': '' },
        h('div', { class: 'rc-art' }, dishPainting(r.id, r.it)),
        h('div', { class: 'rc-title' },
          h('div', { class: 'rc-kicker' }, (st ? st.num + ' · ' : '') + r.course + ' · ' + shortOrigin(r)),
          h('h3', {}, r.it),
          en ? h('div', { class: 'en' }, en) : null,
          st && !this.isStageUnlocked(st.id) ? h('div', { class: 'rc-lock' }, glyph('lock'), ' ', unlockText(st)) : null,
          rec?.perfect ? h('span', { class: 'tag gold' }, st?.sweet ? '✓ Stamped' : '★ Ricetta completa') : null,
        ),
      ),
      batch && h('button', { type: 'button', class: 'tasting-button', 'data-nav': '', onclick: taste },
        portrait(chef.id, chef.name),
        h('span', {}, h('b', {}, (st?.sweet ? 'Dessert · Play with ' : 'Assaggio · Try with ') + chef.name), h('small', {}, st?.sweet ? 'Boss at 1:30 · Win a stamp and coins.' : 'Boss at 3:00 · Earn coins. No stars or unlocks.')),
        h('span', { class: 'tasting-play' }, glyph('play'), 'Play')),
      h('p', { class: 'rc-blurb' }, r.blurb),
      h('div', { class: 'rc-facts' },
        h('div', {}, h('b', {}, 'Origine '), r.origin),
        h('div', {}, h('b', {}, r.course === 'Le Pizze' ? 'Impasto ' : r.id === 'foodcourt' ? 'Ordini ' : 'Forma '), r.shape),
      ),
      batch ? h('div', { class: 'rc-kitchen-head' },
        sec('Gli ingredienti', 'House recipe · ' + batch.makes),
        h('div', { class: 'rc-cook-tools' },
          h('button', { type: 'button', 'data-nav': '', class: 'open-demo', onclick: () => this.showKitchen(r, true) },
            glyph('play'), 'Watch steps'),
          h('button', { type: 'button', 'data-nav': '', class: 'open-kitchen', onclick: () => this.showKitchen(r) },
            glyph('book'), 'Cook along'))) : sec('La dispensa', 'Bonus pickups'),
      batch && h('p', { class: 'rc-pantry', 'data-nav': '' }, batch.pantry),
      h('div', { class: 'rc-ings', 'data-nav': '' }, r.ingredients.map((i, index) => {
        const ie = enLine(i.it, i.en);
        return h('div', { class: 'rc-ing' },
          h('span', { class: 'badge' }, img(icon(i.sprite), '', i.it)),
          h('div', {}, h('b', {}, String(index + 1) + '. ' + i.it, batch && h('small', { class: 'rc-amount' }, batch.amount[i.id])),
            ie ? h('span', { class: 'en' }, ie) : null,
            h('div', { class: 'rc-step' }, i.step), i.note ? h('div', { class: 'note' }, i.note) : null),
        );
      })),
      sec('Il metodo', 'Method'),
      h('p', { class: 'rc-method', 'data-nav': '' }, r.method),
      batch && h('div', { class: 'rc-kitchen' },
        h('h5', {}, 'In the kitchen'),
        h('ol', {}, batch.steps.map(step => h('li', { 'data-nav': '' }, step))),
        h('div', { class: 'rc-guides' }, batch.sources.map(src => link(src, src.name + ' ↗', true)))),
      this.bookSong(r.id),
      sec('Gli intrusi', 'Why they’re here'),
      r.intruders.map((i) => this.intruderRow(i, r)),
      this.extrasRow(r),
      quote,
      h('div', { class: 'rc-fact', 'data-nav': '' }, h('b', {}, 'Lo sapevi? '), r.funFact),
      chefs.size
        ? [sec('Gli chef', 'Italian chefs and creators'),
           h('ul', { class: 'rc-sources chefs' }, [...chefs].map(([who, srcs]) => {
             const li = h('li', { 'data-nav': '' },
               h('b', { class: 'chef' }, who),
               h('span', { class: 'links' }, srcs.map((src) => link(src, publisher(src) + ' ↗', true))),
             );
             this.innerOnActivate(li);
             return li;
           }))]
        : null,
      sec('Fonti', 'Sources (open in a new tab)'),
      h('ul', { class: 'rc-sources' }, r.sources.filter((s) => !s.chef).map((s) => h('li', {}, link(s, s.name + ' ↗', true), meta(s)))),
    ));
    if (refresh) this.nav.refresh();
  }

  /** An intruder in a recipe: enemy, why, the chef’s reaction, alternatives, background reading, its crime card. */
  private intruderRow(i: RecipeIntruder, r: RecipeDef): HTMLElement {
    const d = ENEMIES[i.enemy];
    const from = i.fromDish ? recipeById(i.fromDish) : undefined;
    const en = enLine(i.it, i.en);
    // the enemy's own card in the crimes tab (once it has been met), and back here from it
    let card: HTMLElement | null = null;
    if (d && this.app.save.seen.includes('e:' + i.enemy)) {
      card = h('span', { class: 'tag crime-link', 'data-nav': '', title: 'Open its card in Crimini' }, 'Crimine ›');
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        audio.sfx('ui_click');
        this.showCollection('crimes', i.enemy, { tab: 'recipes', focus: r.id });
      });
    }
    const row = h('div', { class: 'rc-intr', 'data-nav': '' },
      img(foeIcon(d?.sprite ?? ''), 'foe', i.it),
      h('div', { class: 'body' },
        h('div', { class: 'top' }, h('b', {}, i.it), en ? h('span', { class: 'en' }, en) : null),
        h('div', { class: 'meta' },
          h('span', { class: 'pop', title: `Nonna’s outrage · ${i.popularity}/5` }, 'Indignazione ', [1, 2, 3, 4, 5].map((n) => h('i', { class: n <= i.popularity ? 'on' : '' }))),
          i.contested ? h('span', { class: 'tag contested', title: 'Italians genuinely disagree, or it has real historical roots' }, 'Discusso') : null,
          from ? h('span', { class: 'tag from' }, from.inDish.replace(/^(ne|su)/, 'da')) : null,
          card,
        ),
        h('p', { class: 'why' }, i.why),
        i.note ? h('p', { class: 'note' }, h('b', {}, 'L’altra campana · '), i.note) : null,
        h('div', { class: 'src' }, i.variation ? 'House recipe · ' : 'Background · ', h('a', { href: i.source.url, target: '_blank', rel: 'noopener noreferrer', title: i.source.name, 'data-nav': '' }, i.source.name + ' ↗'), i.chef ? h('span', { class: 'chef' }, ' · ' + i.chef) : null),
        i.variation && h('div', { class: 'src' }, 'Variation · ',
          h('a', { href: i.variation.url, target: '_blank', rel: 'noopener noreferrer', 'data-nav': '' }, i.variation.name + ' ↗')),
      ),
    );
    this.innerOnActivate(row);
    return row;
  }

  /**
   * The dish's extras, the other enemies of its waves: crimes of method (snapped spaghetti, the cold pot),
   * not ingredients that do not belong. A small row of their own: the enemy, the crime in Italian and in
   * English (its card's words), and its crime card once it has been met.
   */
  private extrasRow(r: RecipeDef): HTMLElement[] {
    const extras = r.extras.filter((id) => ENEMIES[id]);
    if (!extras.length) return [];
    const row = h('div', { class: 'rc-ings rc-extras', 'data-nav': '' }, extras.map((id) => {
      const d = ENEMIES[id];
      let card: HTMLElement | null = null;
      if (this.app.save.seen.includes('e:' + id)) {
        card = h('span', { class: 'tag crime-link', 'data-nav': '', title: 'Open its card in Crimini' }, 'Crimine ›');
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          audio.sfx('ui_click');
          this.showCollection('crimes', id, { tab: 'recipes', focus: r.id });
        });
      }
      return h('div', { class: 'rc-ing' },
        img(foeIcon(d.sprite), 'foe', d.name),
        h('div', {}, h('b', {}, extraName(id)), h('span', { class: 'en' }, d.info.crime), h('div', { class: 'rc-step' }, extraReason(id)), card),
      );
    }));
    this.innerOnActivate(row);
    const method = allMethodCrimes(extras);
    return [sec(method ? 'Crimini di metodo' : 'Altri crimini', method ? 'Not ingredients: how not to cook it' : 'Other crimes that turn up in the waves'), row];
  }

  /**
   * Enter / A on a block with links inside (an intruder, the quote, a chef) selects its first
   * link instead of leaving the game for a website: a second press opens it, Left / Right pick
   * another, Esc goes back to the block. A mouse click on the block's text does nothing.
   */
  private innerOnActivate(el: HTMLElement) {
    el.addEventListener('click', (e) => {
      if (e.isTrusted || (e.target as HTMLElement) !== el) return;
      const first = this.innerItems(el)[0];
      if (first) this.nav.focus(first, false);
    });
  }

  // ------------------------------------------------------------------ settings

  private showProgress(back: () => void) {
    const s = this.app.save;
    const reopen = () => this.showProgress(back);
    const status = h('p', { class: 'save-status', role: 'status' },
      this.app.canSave
        ? 'Progress saves automatically in this browser. Export a copy for a new device or a new download.'
        : 'Storage is unavailable here. Export before closing the game to keep your progress.');
    const download = () => {
      const file = new Blob([backupData(s)], { type: 'application/json' });
      const url = URL.createObjectURL(file);
      const link = h('a', { href: url, download: 'kitchen-fight-' + new Date().toISOString().slice(0, 10) + '.json' });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    };
    const picker = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
    picker.addEventListener('change', async () => {
      const file = picker.files?.[0];
      if (!file) return;
      picker.value = '';
      try {
        if (file.size > 1024 * 1024) throw new Error('Save is too large');
        const next = readBackup(await file.text());
        if (!picker.isConnected || this.overlay) return;
        const count = (n: number, unit: string) => n.toLocaleString() + ' ' + unit + (n === 1 ? '' : 's');
        const preview = count(next.wins, 'win') + ' and ' + count(next.coins, 'coin');
        this.confirm('Replace this progress and settings with the backup containing ' + preview + '?',
          () => this.app.replaceSave(next), reopen);
      } catch {
        audio.sfx('ui_error');
        status.textContent = 'Could not open this file. Choose a Kitchen Fight JSON backup. Your progress is unchanged.';
      }
    });
    const stars = DISHES.filter(d => s.records[d.id]?.perfect).length;
    const metric = (label: string, value: string) => h('div', {}, h('strong', {}, value), label);
    const el = h('div', { class: 'screen dim progress' },
      h('div', { class: 'paper panel progress-panel' },
        h('div', { class: 'checker checker-strip' }),
        h('div', { class: 'panel-head' }, h('h2', {}, 'Salvataggio'), h('span', { class: 'sub' }, 'Save data')),
        h('div', { class: 'panel-body' },
          h('div', { class: 'progress-stats' },
            metric('Coins', s.coins.toLocaleString()), metric('Wins', s.wins.toLocaleString()),
            metric('Recipe stars', stars + '/' + DISHES.length)),
          status, picker,
          h('div', { class: 'progress-transfer' },
            this.btn('Export', 'gold', download, 'Download JSON', { 'data-export': '' }),
            this.btn('Import', 'cream', () => picker.click(), 'Choose backup', { 'data-import': '' }))),
        h('div', { class: 'panel-foot' },
          this.btn('Indietro', 'green', back, 'Back', { 'data-nav-default': '' }),
          this.btn('Reset save', 'dark small', () => this.confirm('Erase all coins, unlocks and records? This cannot be undone.',
            () => this.app.replaceSave(), reopen)))));
    this.show(el, 'progress', back);
  }

  showSettings(back: () => void, asOverlay = false) {
    const s = this.app.save.settings;
    const slider = (key: 'master' | 'music' | 'sfx' | 'speech', label: string) => {
      const percent = () => Math.round(s[key] * 100) + '%';
      const out = h('output', { 'aria-hidden': 'true' }, percent());
      const inp = h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(s[key]), 'aria-label': label, 'aria-valuetext': percent(), 'data-nav': '' });
      inp.addEventListener('input', () => {
        s[key] = inp.valueAsNumber;
        out.textContent = percent();
        inp.setAttribute('aria-valuetext', percent());
        this.app.applySettings();
      });
      inp.addEventListener('change', () => {
        this.app.persist();
        if (key === 'speech') audio.voice('Buon appetito!', 'happy');
        else if (key === 'sfx') audio.sfx('ingredient', { volume: 0.6 });
        else audio.sfx('ui_tick');
      });
      return h('label', { class: 'fader' }, h('span', {}, label), out, inp);
    };
    const toggle = (key: 'shake' | 'damageNumbers' | 'flashes' | 'bubbles' | 'showFps' | 'quality', label: string) => {
      const active = () => key === 'quality' ? s.quality === 'high' : s[key];
      const control = h('button', { type: 'button', role: 'switch', class: 'setting-switch', 'aria-checked': String(active()), 'data-nav': '' },
        h('span', {}, label), h('i', { 'aria-hidden': 'true' }));
      control.addEventListener('click', () => {
        if (key === 'quality') {
          s.quality = s.quality === 'high' ? 'low' : 'high';
          s.qualityLocked = true;
        } else s[key] = !s[key];
        control.setAttribute('aria-checked', String(active()));
        this.app.applySettings();
        this.app.persist();
        audio.sfx('ui_click');
      });
      return control;
    };
    const el = h('div', { class: 'screen dim settings' },
      h('div', { class: 'paper panel settings-panel' },
        h('div', { class: 'checker checker-strip' }),
        h('div', { class: 'panel-head' }, h('h2', {}, 'Opzioni'), h('span', { class: 'sub' }, 'Settings')),
        h('div', { class: 'panel-body' },
          h('div', { class: 'settings-grid' },
            h('section', { class: 'mix' },
              h('h3', {}, glyph('music'), 'Sound'),
              slider('master', 'Master volume'), slider('music', 'Music'),
              slider('sfx', 'Sound effects'), slider('speech', 'Voices')),
            h('section', { class: 'prefs' },
              h('h3', {}, glyph('gear'), 'Display'),
              toggle('quality', 'High quality'), toggle('shake', 'Screen shake'),
              toggle('flashes', 'Screen flashes'), toggle('damageNumbers', 'Damage numbers'),
              toggle('bubbles', 'Speech bubbles'), toggle('showFps', 'Frame rate'))),
          h('div', { class: 'controls-help' },
            h('p', {}, h('b', {}, 'Move '), 'Drag anywhere in the arena, use WASD, the arrow keys or a controller stick. Weapons fire automatically.'),
            h('p', {}, h('b', {}, 'Pause '), 'Esc, P, Start or the pause button. ', h('b', {}, 'Level up '), this.app.input.device === 'gamepad' ? 'A to choose, X to reroll, Y to skip and RB to banish.' : '1–4 to choose, R to reroll, X to skip and B to banish.')),
        ),
        h('div', { class: 'panel-foot' },
          this.btn('Fatto', 'green', back, 'Done', { 'data-nav-default': '' }),
          document.fullscreenEnabled || (document as any).webkitFullscreenEnabled ? this.btn('Fullscreen', 'cream small', () => this.app.toggleFullscreen()) : null,
          !asOverlay ? this.btn('Save data', 'dark small', () => this.showProgress(() => this.showSettings(back)), undefined, { 'data-progress': '' }) : null,
        ),
      ),
    );
    if (asOverlay) this.showOverlay(el, 'settings', back);
    else this.show(el, 'settings', back);
  }

  // ------------------------------------------------------------------ credits

  showCredits() {
    const back = () => this.showTitle();
    const page = credits(back, (i, button) => {
      const offset = page.body.scrollTop;
      this.showJukebox(() => {
        audio.playMusic('title');
        this.show(page.screen, 'credits', back);
        page.body.scrollTop = offset;
        this.nav.focus(button, false, false);
        this.revealFocus();
      }, i);
    });
    this.show(page.screen, 'credits', back);
  }
}
