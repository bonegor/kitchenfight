/**
 * Unified input: keyboard, gamepad and a floating touch joystick.
 * - Continuous movement vector (analog, length ≤ 1).
 * - Edge-triggered UI actions consumed once per frame.
 */

export type Action = 'up' | 'down' | 'left' | 'right' | 'confirm' | 'back' | 'pause' | 'reroll' | 'skip' | 'banish' | 'pick1' | 'pick2' | 'pick3' | 'pick4';
export type Device = 'keyboard' | 'gamepad' | 'touch' | 'mouse';

const KEYMAP: Record<string, Action[]> = {
  ArrowUp: ['up'], KeyW: ['up'], KeyZ: ['up'],
  ArrowDown: ['down'], KeyS: ['down'],
  ArrowLeft: ['left'], KeyA: ['left'], KeyQ: ['left'],
  ArrowRight: ['right'], KeyD: ['right'],
  Enter: ['confirm'], Space: ['confirm'], NumpadEnter: ['confirm'],
  Escape: ['back', 'pause'], Backspace: ['back'], KeyP: ['pause'],
  KeyR: ['reroll'], KeyX: ['skip'], KeyB: ['banish'],
  Digit1: ['pick1'], Digit2: ['pick2'], Digit3: ['pick3'], Digit4: ['pick4'],
  Numpad1: ['pick1'], Numpad2: ['pick2'], Numpad3: ['pick3'], Numpad4: ['pick4'],
};

const PAD_KEYS: [number, Action][] = [
  [0, 'confirm'], [1, 'back'], [9, 'pause'], [8, 'back'],
  [2, 'reroll'], [3, 'skip'], [5, 'banish'],
  [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right'],
];

const MOVE_KEYS = {
  up: ['ArrowUp', 'KeyW', 'KeyZ'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA', 'KeyQ'],
  right: ['ArrowRight', 'KeyD'],
};

export class Input {
  moveX = 0;
  moveY = 0;
  device: Device = 'keyboard';
  private keys = new Set<string>();
  private pressedQ = new Set<Action>();
  private padPrev: boolean[] = [];
  private padRepeat = new Map<Action, number>();
  private padFromGame: boolean[] = [];
  // touch joystick
  touchActive = false;
  touchId: number | null = null;
  private pointerId: number | null = null;
  touchOX = 0;
  touchOY = 0;
  touchX = 0;
  touchY = 0;
  readonly touchRadius = 56;
  /** true while gameplay accepts joystick touches (UI screens disable it) */
  joystickEnabled = false;
  onDeviceChange?: (d: Device) => void;

  constructor(touchSurface: HTMLElement) {
    window.addEventListener('keydown', (e) => this.onKey(e, true));
    window.addEventListener('keyup', (e) => this.onKey(e, false));
    window.addEventListener('gamepaddisconnected', () => {
      this.padPrev.length = 0;
      this.padFromGame.length = 0;
      this.padRepeat.clear();
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.heldFromGame.clear();
      this.pressedQ.clear();
      // an app switch or a system gesture can take a finger without ever sending its touchend
      this.releaseTouch();
    });
    window.addEventListener('mousemove', () => this.setDevice('mouse'), { passive: true });
    window.addEventListener('mousedown', () => this.setDevice('mouse'), { passive: true });
    const ts = touchSurface;
    ts.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: false });
    ts.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: false });
    ts.addEventListener('touchend', (e) => this.onTouchEnd(e), { passive: false });
    ts.addEventListener('touchcancel', (e) => this.onTouchEnd(e), { passive: false });
    // Mouse and pen can steer with one hand too. Native touch keeps the
    // thumb handoff and two-finger taps. Don't also adopt its pointer events.
    ts.addEventListener('pointerdown', (ev) => {
      if (!this.joystickEnabled || ev.pointerType === 'touch' || ev.button !== 0 || this.touchActive) return;
      ts.setPointerCapture(ev.pointerId);
      this.setDevice('mouse');
      this.pointerId = ev.pointerId;
      this.touchActive = true;
      this.touchOX = this.touchX = ev.clientX;
      this.touchOY = this.touchY = ev.clientY;
    });
    ts.addEventListener('pointermove', (ev) => {
      if (ev.pointerId !== this.pointerId) return;
      if (!(ev.buttons & 1)) this.releaseTouch();
      else this.steer(ev.clientX, ev.clientY);
    });
    const lift = (ev: PointerEvent) => { if (ev.pointerId === this.pointerId) this.releaseTouch(); };
    ts.addEventListener('pointerup', lift);
    ts.addEventListener('pointercancel', lift);
    ts.addEventListener('lostpointercapture', lift);
  }

  private setDevice(d: Device) {
    if (this.device !== d) {
      this.device = d;
      this.onDeviceChange?.(d);
    }
  }

  /** keys held at some point during gameplay: their auto-repeat must not drive menus until released */
  private heldFromGame = new Set<string>();

  private onKey(e: KeyboardEvent, down: boolean) {
    // Give browser shortcuts such as Ctrl+R, Cmd+1 and Alt+Left priority.
    // Always release the key on keyup, even if a modifier was pressed later.
    if (down && (e.ctrlKey || e.metaKey || e.altKey || e.isComposing)) return;
    const t = e.target as HTMLElement | null;
    // only real text fields keep the keyboard (range sliders etc. still navigate)
    if (t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && !['range', 'checkbox', 'radio', 'button'].includes((t as HTMLInputElement).type)))) return;
    if (down) {
      if (!e.repeat) {
        if (this.joystickEnabled) this.heldFromGame.add(e.code);
        else this.heldFromGame.delete(e.code);
      }
      const navKey = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code);
      if (!e.repeat || (navKey && !this.heldFromGame.has(e.code))) {
        const acts = KEYMAP[e.code];
        if (acts) for (const a of acts) this.pressedQ.add(a);
      }
      this.keys.add(e.code);
      this.setDevice('keyboard');
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'NumpadEnter'].includes(e.code)) e.preventDefault();
    } else {
      this.keys.delete(e.code);
      this.heldFromGame.delete(e.code);
    }
  }

  private onTouchStart(e: TouchEvent) {
    this.setDevice('touch');
    if (!this.joystickEnabled || this.pointerId !== null) return;
    e.preventDefault();
    // the stick's finger is no longer on the glass (its touchend was lost): the new one takes over
    if (this.touchId !== null && !Array.from(e.touches).some((t) => t.identifier === this.touchId)) this.releaseTouch();
    if (this.touchId !== null) return;
    this.adoptTouch(e.changedTouches[0]);
  }
  private adoptTouch(t: Touch) {
    this.touchId = t.identifier;
    this.touchActive = true;
    this.touchOX = this.touchX = t.clientX;
    this.touchOY = this.touchY = t.clientY;
  }
  private onTouchMove(e: TouchEvent) {
    if (this.touchId === null) return;
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier !== this.touchId) continue;
      this.steer(t.clientX, t.clientY);
      break;
    }
  }

  private steer(x: number, y: number) {
    this.touchX = x;
    this.touchY = y;
    const dx = x - this.touchOX, dy = y - this.touchOY;
    const d = Math.hypot(dx, dy), max = this.touchRadius * 1.25;
    if (d > max) {
      this.touchOX = x - (dx / d) * max;
      this.touchOY = y - (dy / d) * max;
    }
  }

  private onTouchEnd(e: TouchEvent) {
    let lifted = false;
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier === this.touchId) {
        this.touchId = null;
        this.touchActive = false;
        lifted = true;
      }
    }
    // switching thumbs: a finger already resting on the play field takes the stick over, centred
    // where it is (targetTouches: a finger on a button is not steering)
    if (lifted && this.joystickEnabled && e.targetTouches.length) this.adoptTouch(e.targetTouches[0]);
  }

  releaseTouch() {
    this.pointerId = null;
    this.touchId = null;
    this.touchActive = false;
  }

  private key(codes: string[]) {
    for (const c of codes) if (this.keys.has(c)) return true;
    return false;
  }

  /** Poll devices; call once per frame before reading. */
  update(dt: number) {
    let mx = 0, my = 0;
    if (this.key(MOVE_KEYS.left)) mx -= 1;
    if (this.key(MOVE_KEYS.right)) mx += 1;
    if (this.key(MOVE_KEYS.up)) my -= 1;
    if (this.key(MOVE_KEYS.down)) my += 1;
    // anything held while gameplay runs counts as a movement hold from now on
    if (this.joystickEnabled) for (const c of this.keys) this.heldFromGame.add(c);
    if (mx || my) {
      const l = Math.hypot(mx, my);
      mx /= l; my /= l;
    }
    // gamepad
    let pads: (Gamepad | null)[] = [];
    try {
      pads = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
    } catch {
      pads = []; // blocked by permissions policy (e.g. sandboxed iframe)
    }
    for (const p of pads) {
      if (!p || !p.connected) continue;
      const ax = p.axes[0] ?? 0, ay = p.axes[1] ?? 0;
      const mag = Math.hypot(ax, ay);
      const dead = 0.22;
      if (mag > dead) {
        const k = Math.min(1, (mag - dead) / (1 - dead)) / mag;
        mx = ax * k; my = ay * k;
        this.setDevice('gamepad');
      }
      const b = (i: number) => !!p.buttons[i]?.pressed;
      const dpadX = (b(15) ? 1 : 0) - (b(14) ? 1 : 0);
      const dpadY = (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
      if ((dpadX || dpadY) && !(mag > dead)) {
        const l = Math.hypot(dpadX, dpadY);
        mx = dpadX / l; my = dpadY / l;
      }
      // Stick and D-pad share menu repeat timing. Use the dominant axis
      // so crossing the diagonal doesn't move the highlight twice. A held
      // movement must be released before it can move a level-up choice.
      const horizontal = Math.abs(ax) >= Math.abs(ay);
      const stick = Math.max(Math.abs(ax), Math.abs(ay)) < 0.6 ? -1
        : horizontal ? (ax > 0 ? 15 : 14) : ay > 0 ? 13 : 12;
      for (const [i, a] of PAD_KEYS) {
        const now = b(i) || i === stick;
        if (now && this.joystickEnabled) this.padFromGame[i] = true;
        const was = this.padPrev[i] ?? false;
        if (now && !was) {
          this.pressedQ.add(a);
          this.setDevice('gamepad');
          this.padRepeat.set(a, 0.38);
          this.padFromGame[i] = this.joystickEnabled;
        } else if (now && !this.padFromGame[i] && (a === 'up' || a === 'down' || a === 'left' || a === 'right')) {
          const r = (this.padRepeat.get(a) ?? 0.38) - dt;
          if (r <= 0) { this.pressedQ.add(a); this.padRepeat.set(a, 0.12); } else this.padRepeat.set(a, r);
        }
        this.padPrev[i] = now;
      }
      break;
    }
    // touch joystick
    if (this.touchActive) {
      const dx = this.touchX - this.touchOX, dy = this.touchY - this.touchOY;
      const d = Math.hypot(dx, dy);
      if (d > 6) {
        const k = Math.min(1, d / this.touchRadius) / d;
        mx = dx * k; my = dy * k;
      }
    }
    this.moveX = mx;
    this.moveY = my;
  }

  /** Was the action pressed since last endFrame()? */
  pressed(a: Action): boolean {
    return this.pressedQ.has(a);
  }
  consume(a: Action): boolean {
    if (this.pressedQ.has(a)) {
      this.pressedQ.delete(a);
      return true;
    }
    return false;
  }
  endFrame() {
    this.pressedQ.clear();
  }
  get hasGamepad() {
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const p of pads) if (p && p.connected) return true;
    } catch {
      /* not allowed here */
    }
    return false;
  }
}
