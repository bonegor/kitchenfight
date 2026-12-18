/** A practice session takes over the playfield, never the active campaign
 * run. The same chef, stats, controls and harmless opponents return on
 * each rank change. No progress hooks run in this screen. */
import { audio } from '../audio/audio';
import type { Input } from '../core/input';
import type { Settings } from '../core/save';
import type { Renderer } from '../game/render';
import { Practice, pairFor, type Rank } from '../game/practice';
import type { WeaponDef } from '../game/weapons';
import { spriteURL } from '../gfx/sprites';
import { glyph } from './art';
import { h, img } from './dom';

const ranks: Rank[] = ['first', 'max', 'evolved'];

export class PracticeRoom {
  readonly element: HTMLElement;
  field: Practice;
  private readonly name = h('b', { 'aria-live': 'polite' });
  private readonly tally = h('span');
  private readonly hint = h('div', { class: 'practice-tip' });
  private readonly levels: HTMLButtonElement[];
  private readonly rest: HTMLElement;
  private readonly pauseButton: HTMLButtonElement;
  private lastCount = -1;
  private snap = true;
  private paused = false;
  private device = '';
  private elapsed = 0;

  constructor(
    private readonly item: WeaponDef,
    private readonly settings: Settings,
    private readonly input: Input,
    private readonly done: () => void,
  ) {
    const { base, next } = pairFor(item);
    const back = h('button', { type: 'button', class: 'leave-drill', onclick: () => this.leave() }, glyph('back'), 'Back');
    this.field = new Practice(item, item.evolution ? 'evolved' : 'first', settings);
    this.levels = ranks.map((rank, i) => {
      const title = ['Lv 1', 'Lv ' + base.maxLevel, 'Evolved'][i];
      const d = rank === 'evolved' ? next : base;
      return h(
        'button',
        { type: 'button', 'aria-label': d.name + ' · ' + title, 'data-rank': rank, onclick: () => this.switchTo(rank) },
        h('kbd', {}, String(i + 1)),
        img(spriteURL(d.icon)),
        h('span', {}, title),
      );
    });
    this.pauseButton = h(
      'button',
      { type: 'button', 'aria-label': 'Pause practice', class: 'pause-drill', onclick: () => this.pause() },
      glyph('pause'),
    );
    this.rest = h(
      'div',
      { class: 'practice-intermission', hidden: true },
      h('button', { type: 'button', class: 'btn gold', onclick: () => this.resume() }, glyph('play'), 'Resume'),
    );
    this.element = h(
      'div',
      { class: 'practice', role: 'region', 'aria-label': 'Weapon practice' },
      h(
        'div',
        { class: 'practice-top' },
        h('div', { class: 'practice-title' }, h('small', {}, 'Free practice'), this.name),
        h('div', { class: 'practice-count' }, this.tally, h('small', {}, 'Stopped')),
        this.pauseButton,
        back,
      ),
      h(
        'div',
        { class: 'practice-bottom' },
        this.hint,
        h('div', { class: 'practice-ranks', role: 'group', 'aria-label': 'Compare weapon levels' }, ...this.levels),
      ),
      this.rest,
    );
    this.label();
    this.controls();
    audio.playMusic('kitchen', { fade: 0.6 });
  }

  private label() {
    this.name.textContent = this.field.item.name;
    this.levels.forEach((b, i) => b.setAttribute('aria-pressed', String(ranks[i] === this.field.rank)));
    this.tally.textContent = '0';
    this.lastCount = 0;
  }
  private controls() {
    this.device = this.input.device;
    const touch = this.device === 'touch' || this.device === 'mouse';
    this.element.dataset.device = this.device;
    this.hint.textContent =
      this.device === 'gamepad'
        ? 'Move with the stick · A changes level · B returns'
        : touch
          ? 'Drag to move · Attacks fire automatically'
          : 'Move with WASD or arrows · Space changes level · Esc returns';
  }

  private switchTo(rank: Rank) {
    if (this.paused) {
      this.resume();
      if (this.field.rank === rank) return;
    }
    if (this.field.rank === rank) return;
    this.field = new Practice(this.item, rank, this.settings);
    this.label();
    this.snap = true;
    audio.sfx('ui_click');
  }

  pause() {
    if (this.paused) return;
    this.paused = true;
    this.input.joystickEnabled = false;
    this.input.releaseTouch();
    this.pauseButton.hidden = true;
    this.rest.hidden = false;
    this.rest.querySelector('button')!.focus({ preventScroll: true });
  }
  private resume() {
    this.paused = false;
    this.pauseButton.hidden = false;
    this.rest.hidden = true;
    this.input.releaseTouch();
    audio.sfx('ui_click');
  }
  private leave() {
    if (!this.element.isConnected) return;
    this.input.joystickEnabled = false;
    this.input.releaseTouch();
    this.element.remove();
    audio.sfx('ui_back');
    this.done();
  }

  tick(dt: number, camera: Renderer) {
    const input = this.input;
    if (input.consume('back')) {
      this.leave();
      return;
    }
    if (input.consume('pause')) {
      if (this.paused) this.resume();
      else this.pause();
    } else if (input.consume('confirm')) {
      if (this.paused) this.resume();
      else this.switchTo(ranks[(ranks.indexOf(this.field.rank) + 1) % ranks.length]);
    } else if (input.consume('pick1')) this.switchTo('first');
    else if (input.consume('pick2')) this.switchTo('max');
    else if (input.consume('pick3')) this.switchTo('evolved');
    if (this.device !== input.device) this.controls();
    input.joystickEnabled = !this.paused;

    const r = this.field.run;
    r.input = input;
    if (this.paused && !camera.needsFrame && !this.snap) return;
    if (this.snap || this.paused) {
      camera.updateCamera(r, 0, true);
      this.snap = false;
    }
    const elapsed = this.paused ? 0 : Math.max(0, dt);
    if (elapsed > 0) {
      const n = Math.max(1, Math.ceil(elapsed * 30 - 0.001));
      for (let i = 0; i < n; ++i) {
        camera.updateCamera(r, elapsed / n);
        this.field.update(elapsed / n);
      }
      this.elapsed += elapsed;
      this.hint.hidden = this.elapsed > 7;
      if (r.kills !== this.lastCount) {
        this.lastCount = r.kills;
        this.tally.textContent = r.kills.toLocaleString();
      }
    }
    camera.render(r, elapsed, input);
  }
}
