/**
 * KITCHEN FIGHT — app shell: boot, main loop, screen flow and balance simulation.
 */
import '@fontsource/lobster/latin-400.css';
import '@fontsource/lilita-one/latin-400.css';
import '@fontsource/playfair-display/latin-400.css';
import '@fontsource/playfair-display/latin-400-italic.css';
import './styles/main.css';
import './styles/poster.css';
import './styles/menu.css';
import './styles/book.css';
import './styles/gear.css';
import './styles/hud.css';
import './styles/pause.css';
import './styles/rewards.css';
import './styles/results.css';
import './styles/jukebox.css';
import './styles/kitchen.css';
import './styles/demonstration.css';
import './styles/credits.css';
import './styles/finale.css';
import './gfx/art/index';
// the audio engine registers itself (optional at dev time)
import.meta.glob('./audio/index.ts', { eager: true });
import { audio } from './audio/audio';
import { battleScore } from './audio/musiccredits';
import { keepStageSprites, prerenderAll, spriteIds, warmSprites } from './gfx/sprites';
import { floorPrefix, variantSprites } from './gfx/envvariants';
import { Input } from './core/input';
import { allowedInPlayer } from './core/platform';
import { loadSave, writeSave, defaultSave, storageWritable, SaveData } from './core/save';
import { Run, RunHooks } from './game/run';
import { Renderer } from './game/render';
import { UI } from './ui/ui';
import { installMultiTouchTaps } from './ui/dom';
import { stageById, STAGES, isDishUnlocked, refreshUnlocks, tastingStage, type StageDef } from './game/stages';
import { charById, refreshChefs, POWERUPS, CHARACTERS } from './game/passives';
import type { Enemy } from './game/entities';
import { awardMedals, awardSaveMedals } from './game/medals';
import { RELAY, recipeById } from './game/recipes';
import { ENEMIES } from './game/enemies';
import { ENCOUNTERS } from './game/bosses/encounters';
import { CONTENDER_BY_ID } from './game/bosses/cast';
import type { CharacterDef } from './game/types';

/** A run needs its own actors and scenery, regardless of which menu the player came from. */
function stageArt(st: StageDef, chef: CharacterDef): string[] {
  const actors = new Set(st.waves.flatMap(w => w.pool.map(([id]) => id)));
  for (const e of st.events) if (e.enemy) actors.add(e.enemy);
  for (const b of st.bosses) {
    for (const [member] of ENCOUNTERS[st.recipe]?.[b.id]?.crew ?? []) actors.add(member);
  }
  const recipe = recipeById(st.recipe);
  if (recipe?.featured) actors.add(recipe.featured);
  // The starting weapon and common hit effects must be ready on frame one.
  // Save the other loadouts and evolved attacks for the first quiet moments.
  const weapon = chef.weapon === 'forchette' ? 'forchetta' : chef.weapon;
  return [
    chef.sprite, floorPrefix(st), 'prop.' + st.env, 'prop.common', 'pickup.', 'ui.chest',
    'proj.' + weapon, 'proj.e_', 'fx.wake.', 'fx.puff', 'fx.spark', 'fx.steam',
    'fx.star', 'fx.splat.', 'fx.chunk.', 'fx.servizio', 'fx.hot_rim', 'fx.slip_rim',
    ...variantSprites(st),
    ...[...actors].map(id => ENEMIES[id].sprite),
    ...(recipe ? [recipe.sprite, ...recipe.ingredients.map(i => i.sprite)] : []),
  ];
}

/** Unlock every dish the save's wins allow (also completes a v1 → v2 migration) and keep lastStage valid. */
function prepareSave(s: SaveData): SaveData {
  s.powerups = Object.fromEntries(POWERUPS
    .filter(p => s.powerups[p.id] > 0)
    .map(p => [p.id, Math.min(p.maxRank, s.powerups[p.id])]));
  refreshUnlocks(s);
  if (!isDishUnlocked(s, s.lastStage)) s.lastStage = STAGES[0].id;
  // The same for the chefs and the medals the save alone has earned (a migrated save's carried-over
  // wins count), so the chef picker and the Record tab agree with the menu from the first screen
  // on. Quietly: these are not this session's doing, and no results screen should announce them.
  refreshChefs(s);
  awardSaveMedals(s);
  if (!s.unlockedChars.includes(s.lastChar) || !CHARACTERS.some(c => c.id === s.lastChar)) s.lastChar = 'enzo';
  return s;
}

class App {
  save: SaveData = prepareSave(loadSave());
  canSave = storageWritable();
  canvas = document.getElementById('game') as HTMLCanvasElement;
  input = new Input(this.canvas);
  renderer = new Renderer(this.canvas);
  ui = new UI(this);
  run: Run | null = null;
  mode: 'boot' | 'menu' | 'game' = 'boot';
  private stopWarmup?: () => void;
  private taughtTips = new Set<number>();
  private last = performance.now();
  private fps = 60;
  private slowT = 0;
  private autoLowDone = false;
  /** the frame rate at high quality when the low quality went on trial (0: no trial running) */
  private trialFps = 0;
  private wakeLock: { release(): Promise<void> } | null = null;

  constructor() {
    (window as any).__kf = this; // handy for debugging & automated playtests
    this.applySettings();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.ui.practice?.pause();
      if (document.hidden && this.run && this.run.state === 'playing') this.ui.showPause();
      if (!document.hidden) this.keepAwake(); // the browser drops a wake lock when the tab is hidden
    });
    // a controller that runs flat or falls asleep mid-run must not leave the chef standing in the crowd
    window.addEventListener('gamepaddisconnected', () => {
      if (this.input.device === 'gamepad') this.ui.practice?.pause();
      if (this.run && this.run.state === 'playing' && this.input.device === 'gamepad') this.ui.showPause();
    });
    // Esc in fullscreen belongs to the browser: it leaves fullscreen and no key event arrives. Pause all the same
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) this.ui.practice?.pause();
      if (!document.fullscreenElement && this.run && this.run.state === 'playing') this.ui.showPause();
    });
    window.addEventListener('blur', () => {
      this.ui.practice?.pause();
      if (this.run && this.run.state === 'playing') this.ui.showPause();
    });
    // the canvas swallows touches for the joystick; UI elements sit above it
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    // ...and a button tapped while the steering thumb is still down must answer (once: #ui outlives a save reset)
    installMultiTouchTaps(document.getElementById('ui')!);
    // (re)unlock audio on any user gesture — iOS Safari needs touchend/click
    for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) document.addEventListener(ev, () => audio.unlock(), { passive: true });
    requestAnimationFrame((t) => this.frame(t));
    this.boot();
  }

  async boot() {
    const loading = this.ui.showLoading();
    document.getElementById('arrival')?.remove();
    // Keep the poster interactive without waiting for hundreds of unrelated battle frames.
    const icons = prerenderAll(['icon.p.profumo', 'icon.p.ricettario', 'icon.coin']);
    loading.set(0.35);
    audio.preload(['title', 'menu']).catch(() => undefined);
    try {
      // all of it against the clock: a font request that stalls must not hold the loading bar at 0 %
      const fonts = async () => {
        await Promise.all([
          document.fonts.load("20px 'Lilita One'"),
          document.fonts.load("20px 'Lobster'"),
        ]);
      };
      await Promise.race([fonts().catch(() => undefined), new Promise((r) => setTimeout(r, 2500))]);
    } catch {
      /* fonts are optional */
    }
    await icons;
    loading.set(1);
    this.mode = 'menu';
    this.input.endFrame();
    // The title itself is interactive immediately. The engine remembers the
    // requested track until the first gesture unlocks the audio context.
    this.ui.showTitle();
    const st = STAGES.find((x) => x.id === this.save.lastStage && isDishUnlocked(this.save, x.id)) ?? STAGES[0];
    audio.preload([st.score[0]]).catch(() => undefined);
    const chef = charById(this.save.lastChar);
    this.stopWarmup = warmSprites([chef.portrait, 'icon.star'], stageArt(st, chef));
  }

  persist() {
    this.canSave = writeSave(this.save);
  }

  applySettings() {
    const s = this.save.settings;
    audio.setVolumes(s.master, s.music, s.sfx, s.speech);
    if (this.renderer.quality !== s.quality) {
      this.renderer.quality = s.quality;
      this.renderer.resize();
    }
    const r = this.run;
    if (r) {
      r.fx.reduced = s.quality === 'low';
      r.fx.shakeEnabled = s.shake;
      r.fx.flashesEnabled = s.flashes;
      if (!s.flashes) r.fx.flash = 0;
      if (!s.shake) r.fx.trauma = 0;
      r.fx.numbersEnabled = s.damageNumbers;
      r.fx.bubblesEnabled = s.bubbles;
    }
  }

  /** Keep the screen on during a run: a controller is not a touch or a key, and a display that sleeps mid-run ends it. */
  private keepAwake() {
    if (this.wakeLock || !this.run || document.hidden) return;
    const wl = (navigator as any).wakeLock;
    if (!wl?.request || !allowedInPlayer('screen-wake-lock')) return;
    Promise.resolve()
      .then(() => wl.request('screen'))
      .then((lock: any) => {
        if (!this.run) return void lock.release().catch(() => undefined);
        this.wakeLock = lock;
        lock.addEventListener?.('release', () => {
          if (this.wakeLock === lock) this.wakeLock = null;
        });
      })
      .catch(() => undefined); // not allowed here (battery saver, an iframe without the permission): play on
  }

  private letSleep() {
    this.wakeLock?.release().catch(() => undefined);
    this.wakeLock = null;
  }

  /**
   * Performance mode on slow devices: when the frame rate stays low, try the low quality, and keep
   * it only if it helps. A screen capped at 30 fps (a phone saving power, a 30 Hz display) is not
   * slow: lower quality cannot lift a cap, it would only blur the picture. A quality the player
   * set by hand, or one this trial has settled, is left alone (Settings.qualityLocked).
   */
  private autoQuality(run: Run, dt: number) {
    const s = this.save.settings;
    if (this.autoLowDone || s.qualityLocked || run.state !== 'playing') return;
    if (this.trialFps === 0) {
      if (s.quality !== 'high') return;
      this.slowT = this.fps < 36 ? this.slowT + dt : Math.max(0, this.slowT - dt * 2);
      if (this.slowT <= 5) return;
      this.trialFps = this.fps;
      this.slowT = 0;
      s.quality = 'low';
      this.applySettings();
      return;
    }
    // on trial: four seconds at low quality, then the verdict
    this.slowT += dt;
    if (this.slowT < 4) return;
    this.autoLowDone = true;
    const helped = this.fps > this.trialFps * 1.15;
    if (helped) this.ui.toast('Graphics set to low for a smoother game. Change it in Settings.', 'info');
    else {
      s.quality = 'high';
      s.qualityLocked = true; // tried, no gain: not again in the next session
    }
    this.applySettings();
    this.persist();
  }

  toggleFullscreen() {
    const d = document as any;
    const root = document.documentElement as any;
    const exit = !!(d.fullscreenElement || d.webkitFullscreenElement);
    const change = exit ? d.exitFullscreen ?? d.webkitExitFullscreen : root.requestFullscreen ?? root.webkitRequestFullscreen;
    try {
      change?.call(exit ? d : root)?.catch?.(() => undefined);
    } catch {
      // Some embeds reserve fullscreen control for the enclosing page.
    }
  }

  replaceSave(progress: SaveData = defaultSave()) {
    this.save = prepareSave(progress);
    this.persist();
    this.taughtTips.clear();
    // tear down everything the old UI put on screen before replacing it
    this.ui.closeOverlay();
    this.ui.clearScreen();
    this.ui.removeHud();
    this.ui.dispose();
    document.getElementById('ui')!.replaceChildren();
    this.ui = new UI(this);
    this.applySettings();
    this.toTitle();
  }

  // ------------------------------------------------------------------ runs

  startRun(charId: string, stageId: string, tasting = false) {
    const full = stageById(stageId);
    const st = tasting ? tastingStage(full) : full;
    const ch = charById(charId);
    const loading = this.ui.showLoading(st.name);
    // Prepare the room and standard waves up front. Each boss is minutes
    // away and can be painted in small pieces during quiet frames.
    this.stopWarmup?.();
    this.stopWarmup = undefined;
    const art = stageArt(st, ch);
    keepStageSprites([...art, ...st.bosses.map(b => ENEMIES[b.id].sprite)]);
    prerenderAll(art, loading.set).then(() => {
      let movement = 0;
      // The relay opens with its own overture and follows each subsequent
      // kitchen's theme. Only the current ticket may hand off to a battle.
      const relay = st.id === 'foodcourt';
      const orderScore = (i: number) => i === 0 ? st.score[0] : stageById(RELAY[i].dish).score[0];
      const hooks: RunHooks = {
        onOrder: i => audio.playMusic(orderScore(i), { fade: 1.15 }),
        onLevelUp: () => this.ui.showLevelUp(run),
        onChest: (rewards, gold) => this.ui.showChest(run, rewards, gold),
        onBoss: (e: Enemy, final: boolean) => {
          const lead = run.leadBoss ?? e;
          audio.playMusic(battleScore(lead.def.id), { fade: 0.6 });
          this.ui.bossBanner(run, e, final);
        },
        onBossDefeated: (e: Enemy, final: boolean) => {
          this.ui.toast((e.def.boss?.title ?? e.def.name) + ' defeated! Perfetto!', 'good');
          if (!final) {
            movement = Math.min(movement + 1, st.score.length - 1);
            const lead = run.leadBoss;
            if (lead) audio.playMusic(battleScore(lead.def.id), { fade: 0.6 });
            else if (!run.finalBossDefeated) {
              // If the bell was already waiting for this boss, changeOrder
              // starts the next theme on the next tick.
              const ticket = run.director.ticket;
              if (!relay || !run.director.waiting || !run.recipeGot[ticket])
                audio.playMusic(relay ? orderScore(ticket) : st.score[movement], { fade: 1.2 });
            }
          } else {
            this.ui.victoryBanner(run);
          }
        },
        onGameOver: () => this.finishRun(false),
        onVictory: () => this.finishRun(true),
        onRevive: () => this.ui.toast('Bis! A second helping of life.', 'good'),
        onToast: (t, k, ico) => this.ui.toast(t, k, ico),
        onIngredient: (index: number, complete: boolean) => {
          // the HUD recipe strip pops its ✓ by itself (it watches run.recipeGot)
          const r = run.recipe;
          if (!r) return;
          const ing = r.ingredients[index];
          this.ui.ingredientBanner(run, ing, complete);
        },
      };
      const run = new Run(st, ch, this.save, hooks);
      audio.setMusicMuffled(false);
      this.run = run;
      this.mode = 'game';
      this.ui.closeOverlay();
      this.ui.buildHud(run);
      this.renderer.needsFrame = true;
      this.renderer.updateCamera(run, 0, true);
      // Draw at most one spare pose at a time. A fast pickup can always
      // request its sprite immediately. Boss shots follow their own cues.
      const equipment = spriteIds('proj.').filter(id => !id.startsWith('proj.ticket.'));
      this.stopWarmup = warmSprites([], ['fx.', ...equipment], 20);
      audio.playMusic(st.score[0], { fade: 0.8 });
      void audio.preload(['gameover']);
      // A missed pickup or long duel pauses the kitchen clock. Keep
      // preloading close to the upcoming cue, even after an extended wait.
      const before = (at: number, prepare: () => void) => {
        const check = () => {
          if (this.run !== run) return;
          const left = at - run.director.clock;
          if (left > 0) run.schedule(left, check);
          else prepare();
        };
        check();
      };
      if (relay) RELAY.forEach(({ at }, i) => {
        if (i) before(at - 30, () => { void audio.preload([orderScore(i)]); });
      });
      // Even at one frame every 120 ms we can prepare a rival before
      // the next music cue, including a left-facing carton and its label.
      st.bosses.forEach(({ at, id }) => before(at - 75, () => {
        this.stopWarmup?.();
        const shot = CONTENDER_BY_ID[id]?.shot;
        this.stopWarmup = warmSprites([], [ENEMIES[id].sprite, ...(shot ? [shot] : [])], 120);
      }));
      // Stage the next pair of cues close to the encounter. Loading the whole
      // suite at the start would evict tracks from the audio cache before use.
      st.bosses.forEach(({ at, id }, i) => before(at - 45, () => {
        const final = i === st.bosses.length - 1;
        const after = final ? (run.tourFinale ? 'tavola' : 'victory') : relay ? orderScore(run.director.ticket) : st.score[i + 1];
        void audio.preload(['gameover', battleScore(id), after]);
      }));
      // Use game time so a paused kitchen never starts talking in a menu.
      run.schedule(0.4, () => {
        if (this.run !== run) return;
        const line = ch.lines.open[Math.floor(Math.random() * ch.lines.open.length)];
        run.fx.bubble(run.player, line, -78, '#fff3d6', 1.8);
        if (!run.muted) audio.voice(line, ch.voice, ch.id);
      });
      // the dish, plated, with its real ingredients (held: nothing cuts it short but a boss)
      this.ui.dishBanner(run);
      if (this.save.wins === 0 && this.save.runs < 3) {
        // (a touch-screen laptop reports a fine pointer: what the player used to get here counts too)
        const touch = this.input.device === 'touch' || matchMedia('(pointer: coarse)').matches;
        // One thing at a time, each when it is of use: the first half minute also names the dish's
        // first intruders, and the tip about baskets waits for the first elite that carries one (2:30).
        const tips: [number, string][] = [
          [2.6, touch ? 'Drag anywhere to move. Your weapons fire on their own!' : 'Move with WASD, arrows or a mouse drag. Weapons fire automatically.'],
          [15, 'Collect basil leaves and other food drops to level up.'],
          [27, 'Defeat recipe intruders to refill the dish. A full dish releases a wave of ingredients!'],
          [34, 'Smash crates and flour sacks — they hide food and coins.'],
          [st.tasting || st.sweet ? 46 : 140, 'Max a weapon + own its passive, then open a picnic basket to EVOLVE it.'],
        ];
        // on the run's own clock: a tip does not come up behind a level-up or the pause screen
        tips.forEach(([t, msg], i) => {
          if (!this.taughtTips.has(i)) run.schedule(t, () => {
            if (this.run !== run || run.state === 'dead') return;
            this.taughtTips.add(i);
            this.ui.toast(msg, 'info');
          });
        });
      }
      if (document.hidden) this.ui.showPause();
      this.keepAwake();
    }).catch((err) => {
      // the menu is already gone: never leave the player on an empty screen
      console.error(err);
      this.run = null;
      this.toTitle();
    });
  }

  resumeRun() {
    if (this.run && this.run.state === 'paused') this.run.state = 'playing';
  }

  quitRun() {
    if (!this.run) return;
    this.finishRun(false, true);
  }

  finishRun(victory: boolean, retired = false) {
    const run = this.run;
    if (!run) return;
    this.stopWarmup?.();
    this.stopWarmup = undefined;
    run.state = victory ? 'victory' : 'dead';
    if (retired) run.lastDamageSource = '';
    const prev = this.save.records[run.stage.id];
    const newRecord = !run.stage.tasting && !run.stage.sweet && (!prev || run.time > prev.bestTime + 0.5);
    const wasPerfect = !!prev?.perfect; // commitResults sets perfect on this same record
    run.commitResults(victory);
    const unlocks: { icon: string; text: string }[] = [];
    const fresh = run.stage.tasting || run.stage.sweet ? [] : refreshUnlocks(this.save);
    if (run.stage.sweet) {
      for (const m of awardMedals(this.save, run, victory)) unlocks.push({ icon: m.icon, text: m.name + ' · ' + m.desc });
    } else if (!run.stage.tasting) {
      // Only a full service can put a star or a new dish on the menu.
      if (run.recipeComplete && !wasPerfect) unlocks.push({ icon: run.recipe?.sprite ?? 'icon.star', text: `First star · ${run.stage.name}` });
      for (const s of fresh) unlocks.push({ icon: recipeById(s.recipe)?.sprite ?? 'icon.star', text: `New dish · ${s.name}` });
      if (fresh.length) {
        this.save.lastStage = fresh[0].id;
        this.ui.selectedStage = fresh[0].id;
      }
      for (const c of refreshChefs(this.save)) unlocks.push({ icon: c.sprite, text: `New chef · ${c.name}, ${c.title}` });
      for (const m of awardMedals(this.save, run, victory)) unlocks.push({ icon: m.icon, text: `${m.name} · ${m.desc}` });
    }
    this.persist();
    audio.setMusicMuffled(false);
    const ending = run.tourFinale ? 'tavola' : 'victory';
    audio.playMusic(victory ? ending : 'gameover', { fade: 0.3, restart: true });
    // the run's tracks pushed the title out of the music cache: render it again while the results
    // are on screen, so 'back to the title' does not wait (and the title is not silent after a game over)
    // (with a new dish unlocked the results lead to Il Menù first: its music too)
    audio.preload(fresh.length || run.stage.tasting ? ['menu', 'title'] : ['title']).catch(() => undefined);
    this.ui.showResults(run, victory, unlocks, newRecord && run.time > 30, fresh[0], retired);
    this.mode = 'menu';
    this.run = null;
    this.letSleep();
  }

  toTitle() {
    this.stopWarmup?.();
    this.stopWarmup = undefined;
    audio.setMusicMuffled(false);
    this.ui.closeOverlay();
    this.ui.removeHud();
    this.run = null;
    this.letSleep();
    this.mode = 'menu';
    this.ui.showTitle();
  }

  // ------------------------------------------------------------------ headless balance simulation (dev)

  /** Simulate a run with a bot (no rendering). Returns per-minute stats. */
  simulate(stageId: string, charId: string, seconds = 900, skill = 1, tasting = false) {
    const full = stageById(stageId);
    const st = tasting ? tastingStage(full) : full;
    const ch = charById(charId);
    const save: SaveData = JSON.parse(JSON.stringify(this.save));
    let r!: Run;
    let dead = false, won = false;
    const collected: number[] = [];
    const pick = () => {
      const cs = r.rollChoices(r.choiceCount());
      const score = (c: import('./game/run').Choice) => {
        let v = Math.random();
        if (c.type === 'weapon') v += c.isNew ? (r.weapons.length < 4 ? 6 : -5) : 7.5;
        if (c.type === 'passive') {
          v += r.weapons.some((w) => w.def.evolve?.passive === c.id) ? 8 : 2;
          if (['olio', 'espresso', 'sanmarzano', 'grembiule', 'macinapepe', 'minestrone'].includes(c.id)) v += 2.5;
        }
        return v;
      };
      cs.sort((a, b) => score(b) - score(a));
      r.applyChoice(cs[0]);
    };
    const hooks: RunHooks = {
      onLevelUp: () => {
        while (r.pendingLevels > 0) { pick(); r.pendingLevels--; }
        r.state = 'playing';
      },
      onChest: () => { r.state = 'playing'; },
      onBoss: () => undefined,
      onBossDefeated: () => undefined,
      onGameOver: () => { dead = true; },
      onVictory: () => { won = true; },
      onRevive: () => undefined,
      onToast: () => undefined,
      onIngredient: () => { collected.push(Math.round(r.time)); },
    };
    r = new Run(st, ch, save, hooks);
    r.muted = true;
    r.fx.numbersEnabled = false;
    r.autopilot = (rr) => {
      const a = autopilot(rr);
      return skill >= 1 ? a : { x: a.x * skill, y: a.y * skill };
    };
    const dt = 1 / 30;
    const snaps: any[] = [];
    let nextSnap = 60;
    const t0 = performance.now();
    while (!dead && !won && r.time < seconds) {
      const p = r.player;
      r.view.x0 = p.x - 550; r.view.x1 = p.x + 550; r.view.y0 = p.y - 310; r.view.y1 = p.y + 310;
      r.world.update(r.view.x0, r.view.y0, r.view.x1, r.view.y1, dt);
      r.update(dt);
      if (r.state === 'dying') { for (let i = 0; i < 100 && r.state === 'dying'; i++) r.update(0.05); }
      if (r.time >= nextSnap) {
        nextSnap += 60;
        snaps.push({ m: Math.round(r.time / 60), lvl: r.level, hp: Math.round(p.hp), maxHp: Math.round(r.stats.maxHp), kills: r.kills, alive: r.enemies.length, weapons: r.weapons.map((w) => w.def.id + ':' + w.level).join(' '), passives: r.passives.map((q) => q.id + ':' + q.level).join(' '), bosses: r.bosses.filter((b) => b.alive).map((b) => b.def.id + ' ' + Math.round((b.hp / b.maxHp) * 100) + '%').join(',') });
      }
    }
    return { stage: stageId, char: charId, time: Math.round(r.time), dead, won, level: r.level, kills: r.kills, coins: r.coins, ingredients: r.ingredientsGot() + '/' + r.recipeGot.length, collected, services: r.service.count, recipeComplete: r.recipeComplete, evolutions: r.evolutionsDone, ms: Math.round(performance.now() - t0), snaps, dmgTaken: Math.round(r.damageTaken), dmgBy: Object.fromEntries(Object.entries(r.dmgBy).map(([k, v]) => [k, Math.round(v)])), wdmg: r.weapons.map((w) => w.def.id + ':' + Math.round(w.damageDealt)).join(' ') };
  }

  // ------------------------------------------------------------------ loop

  frame(now: number) {
    let dt = (now - this.last) / 1000;
    this.last = now;
    if (dt > 0.1) dt = 0.1;
    // Smooth frame duration, not its reciprocal. A short frame after a
    // stall must not hide the stall from the automatic quality test.
    if (dt > 0) this.fps = 1 / (0.95 / this.fps + dt * 0.05);
    const inp = this.input;
    inp.update(dt);
    const run = this.run;
    if (this.ui.practice) {
      this.ui.practice.tick(dt, this.renderer);
    } else if (this.mode === 'game' && run) {
      const overlay = !!this.ui.overlay;
      inp.joystickEnabled = !overlay && run.state === 'playing';
      if (overlay) this.ui.handleInput(inp);
      else if (inp.consume('pause') && run.state === 'playing') this.ui.showPause();
      run.input = inp;
      // The canvas retains the last frame behind an overlay. Redraw it on
      // rotation/resize, without advancing combat, particles or the camera.
      const active = run.state === 'playing' || run.state === 'dying';
      if (this.run === run && (active || this.renderer.needsFrame)) {
        if (active) this.autoQuality(run, dt);
        // Subdivide long frames. At 20 Hz the old cap lost one third of
        // the clock, so a three-minute tasting could take 4½ minutes.
        let elapsed = 0;
        if (active) {
          const steps = Math.max(1, Math.ceil(dt * 30 - 0.001));
          const slice = Math.max(0, dt) / steps;
          for (let i = 0; i < steps; i++) {
            this.renderer.updateCamera(run, slice);
            run.update(slice);
            elapsed += slice;
            if (this.run !== run || (run.state !== 'playing' && run.state !== 'dying')) break;
          }
        } else this.renderer.updateCamera(run, 0);
        if (this.run === run) this.renderer.render(run, elapsed, inp, this.ui.hudCover);
        this.ui.updateHud(run, this.fps);
      }
    } else {
      inp.joystickEnabled = false;
      this.ui.handleInput(inp);
      // Menus paint their own illustrated backdrop. No hidden game simulation
      // or full-screen canvas clear while someone is reading a recipe.
    }
    inp.endFrame();
    requestAnimationFrame((t) => this.frame(t));
  }
}

/** Autopilot (balance sims): circle-strafe crowds, dodge, grab ingredients. */
function autopilot(r: Run): { x: number; y: number } {
  const p = r.player;
  let ax = 0, ay = 0;
  let cx = 0, cy = 0, n = 0;
  for (const e of r.enemies) {
    if (!e.alive) continue;
    const dx = p.x - e.x, dy = p.y - e.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < 380 * 380) { cx += e.x; cy += e.y; n++; }
    const danger = e.boss ? 170 : 75 + e.r;
    if (d2 > danger * danger || d2 < 1) continue;
    const d = Math.sqrt(d2);
    const w = (danger - d) / danger;
    ax += (dx / d) * w * 3.2;
    ay += (dy / d) * w * 3.2;
  }
  for (const s of r.shots) {
    if (!s.alive) continue;
    const dx = p.x - s.x, dy = p.y - s.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > 160 * 160 || d2 < 1) continue;
    // will it hit? closest approach along its path
    const sv = Math.hypot(s.vx, s.vy) || 1;
    const ux = s.vx / sv, uy = s.vy / sv;
    const along = dx * ux + dy * uy;
    if (along < 0) continue;
    const px = dx - ux * along, py = dy - uy * along; // perpendicular offset from the path
    const miss = Math.hypot(px, py);
    if (miss > 34) continue;
    const k = (34 - miss) / 34 * 2.6;
    const pl = miss > 0.5 ? 1 / miss : 0;
    ax += (px * pl || -uy) * k;
    ay += (py * pl || ux) * k;
  }
  for (const e of r.enemies) {
    if (!e.alive || e.telegraph <= 0 || e.def.behavior !== 'charger') continue;
    const dx = p.x - e.x, dy = p.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > 320) continue;
    ax += (-dy / d) * 2.2;
    ay += (dx / d) * 2.2;
  }
  if (n) {
    cx /= n; cy /= n;
    const dx = p.x - cx, dy = p.y - cy;
    const d = Math.hypot(dx, dy) || 1;
    const want = 150;
    const radial = (want - d) / want;
    ax += (dx / d) * radial * 1.2 + (-dy / d) * 0.9;
    ay += (dy / d) * radial * 1.2 + (dx / d) * 0.9;
  }
  let best = 1e12, tx = 0, ty = 0;
  const hurt = p.hp < r.stats.maxHp * 0.6;
  for (const q of r.pickups) {
    if (!q.alive) continue;
    let d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
    if (hurt && (q.kind === 'cannolo' || q.kind === 'lasagna')) d *= 0.1;
    if (q.kind === 'chest') d *= 0.3;
    if (q.kind === 'ingredient') d = Math.min(d * 0.02, 250 * 250 - 1); // a real ingredient is worth the detour
    if (d < best && d < 260 * 260) { best = d; tx = q.x; ty = q.y; }
  }
  if (hurt && best > 120 * 120) {
    for (const pr of r.world.visible) {
      if (!pr.breakable || pr.hp <= 0) continue;
      const d = ((pr.x - p.x) ** 2 + (pr.y - p.y) ** 2) * 0.5;
      if (d < best) { best = d; tx = pr.x; ty = pr.y; }
    }
  }
  if (best < 1e12) {
    const d = Math.sqrt(best) || 1;
    ax += ((tx - p.x) / d) * 0.8;
    ay += ((ty - p.y) / d) * 0.8;
  }
  if (!n) {
    const wa = r.realTime * 0.25;
    ax += Math.cos(wa) * 0.5;
    ay += Math.sin(wa * 1.3) * 0.5;
  }
  const l = Math.hypot(ax, ay);
  if (l < 0.05) return { x: 0, y: 0 };
  return { x: ax / l, y: ay / l };
}

new App();
