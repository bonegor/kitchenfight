// Validate that every sprite referenced by game data exists: node scripts/validate.mjs
// Also checks the Il Menù rules (≥ 80 % intruders per wave minute, 16 minutes, event enemies)
// and lists the sprites that are still placeholders (art not delivered yet).
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const port = process.env.PORT || '5175';
const browser = await chromium.launch();
const page = await browser.newPage();
const logs = [];
page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.press-start', { timeout: 120000 });
const res = await page.evaluate(async () => {
  const S = await import('/src/gfx/sprites.ts');
  const { hash2, seededRandom } = await import('/src/core/math.ts');
  const { ENEMIES } = await import('/src/game/enemies.ts');
  const { WEAPONS } = await import('/src/game/weapons.ts');
  const { PASSIVES, POWERUPS, CHARACTERS } = await import('/src/game/passives.ts');
  const { MEDALS } = await import('/src/game/medals.ts');
  const { STAGE_ENVS } = await import('/src/gfx/stageenv.ts');
  const { STAGES, DISHES, ORDERS, SWEETS, SWEET_SECONDS, stageRuleProblems, tastingStage, TASTING_SECONDS } = await import('/src/game/stages.ts');
  const { RECIPES, INGREDIENTS, intruderIn, RELAY, relayIndex } = await import('/src/game/recipes.ts');
  const { sightingToast, extraToast, extraReason, allMethodCrimes } = await import('/src/game/sightings.ts');
  const { ENCOUNTERS, BOSS_TACTICS, SECOND_ACT } = await import('/src/game/bosses/encounters.ts');
  const { Run } = await import('/src/game/run.ts');
  const { updateEnemy, shoot, lobShot, hazard, danger } = await import('/src/game/ai.ts');
  const { dodgeTip } = await import('/src/game/tactics.ts');
  const { BATCHES } = await import('/src/game/batches.ts');
  const { houseBatches } = await import('/src/game/specials.ts');
  const { FILMS } = await import('/src/gfx/cooking/index.ts');
  const { W, H } = await import('/src/gfx/cooking/studio.ts');
  const { prepSound } = await import('/src/game/cookingSounds.ts');
  const { KITCHEN_FOLEY } = await import('/src/audio/foley.ts');
  const { SFX, renderSfx } = await import('/src/audio/sfx.ts');
  const { EVOLUTION_MIX, EVOLUTIONS, NOODLE_LASH } = await import('/src/audio/evolved.ts');
  const { audio } = await import('/src/audio/audio.ts');
  const { SONGS } = await import('/src/audio/songs/index.ts');
  const { MUSIC_PIECES, battleScore } = await import('/src/audio/musiccredits.ts');
  const { compileSong } = await import('/src/audio/sequencer.ts');
  const { INSTRUMENTS } = await import('/src/audio/instruments.ts');
  const { BOSS_PROJECTILES } = await import('/src/game/bosses/index.ts');
  const { envForStage, variantSprites } = await import('/src/gfx/envvariants.ts');
  const { PLACEHOLDER_IDS } = await import('/src/gfx/art/placeholders.ts');
  const need = new Set();
  const problems = [];
  // A single lost network response can recover. Definite errors and a
  // completely unavailable bank must still hand off to synthesis promptly.
  {
    const { readUrl } = await import('/src/audio/readurl.ts');
    for (const [status, succeeds, attempts] of [[0, true, 2], [503, true, 2], [404, false, 1], [429, false, 1], [502, false, 2]]) {
      let n = 0;
      const bytes = await readUrl('sample.mp3', async (_, init) => {
        if (!init.signal) throw Error('Missing audio request timeout');
        if (++n > 1 && succeeds) return new Response(new Uint8Array([37]));
        if (!status) throw new TypeError('Connection dropped');
        return new Response('', { status });
      }).catch(() => null);
      if (n !== attempts || (succeeds ? new Uint8Array(bytes)[0] !== 37 : bytes !== null))
        problems.push('Audio request recovery ' + status);
    }
  }
  // The effects worker must leave space for speech even if every MP3 is
  // still outstanding. Decode almost all the effects during its first job,
  // then keep one layered and one missing cue. Exercise a failed job too.
  {
    const { AudioEngine } = await import('/src/audio/engine.ts');
    for (const fail of [false, true]) {
      let decoded = false;
      const sent = [], fallback = [];
      const engine = Object.create(AudioEngine.prototype);
      const buffers = new Map();
      const key = (id, variant) => id + '#' + variant;
      Object.assign(engine, {
        ctx: { sampleRate: 48000 },
        rec: {
          load() {},
          whenDone: Promise.resolve(),
          get: id => !decoded || id === 'ingredient' ? null : { synth: id === 'pickup_xp' ? 1 : 0 },
        },
        sfxBufs: buffers,
        storeSfx: (id, v) => buffers.set(key(id, v), true),
        makeSfxBuffer: (id, v) => fallback.push(key(id, v)),
        fxWorker: {
          request({ list }, reply) {
            if (sent.length && list.some(([id]) => !engine.needsSynth(id))) problems.push('Synthesised a replaced effect');
            sent.push(list);
            decoded = true;
            if (fail) return false;
            for (const [sfx, v] of list) reply({ sfx, v });
            reply({ ok: true });
            return true;
          },
        },
      });
      await engine.prerenderSfx();
      if (!sent.length || sent.some(list => list.length > 4) || (!fail && (sent.length < 2 || fallback.length)))
        problems.push('Sound effects can block the opening line');
      const needed = ['ingredient', 'pickup_xp'].flatMap(id =>
        Array.from({ length: SFX[id].variants ?? 1 }, (_, v) => key(id, v)));
      if (needed.some(k => !(fail ? fallback.includes(k) : buffers.has(k))) ||
          (fail && fallback.length !== needed.length)) problems.push('Missing sound effect after worker handoff');
    }
  }
  // Match the menu's cached miniatures to the live cast and dishes. Treat
  // an empty cell or a shifted band as missing art even when the file loads.
  {
    const { default: sheet } = await import('/src/artwork/miniature.json');
    const image = new Image();
    image.src = '/src/artwork/miniature.webp';
    await image.decode();
    const { w, h, icons, dishes, top, unit } = sheet;
    if (image.width !== w || image.height !== h) problems.push('Menu sheet has changed size');
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.drawImage(image, 0, 0);
    const pixels = g.getImageData(0, 0, w, h).data;
    const check = (entries, cells, row, dw, dh) => {
      const expected = [...new Set(entries.map(o => o.sprite))].sort();
      if (expected.join() !== cells.join()) problems.push('Menu icons out of date. Run npm run miniatures.');
      for (const [j, id] of cells.entries()) {
        const x = j * dw % w, y = row + Math.floor(j * dw / w) * dh;
        let ink = 0;
        for (let b = y; b < y + dh; b++) for (let a = x; a < x + dw; a++) {
          if (pixels[4 * (b * w + a) + 3] > 30) ink++;
        }
        if (ink < dw * dh * .025) problems.push('Empty menu icon ' + id);
      }
    };
    check([...Object.values(INGREDIENTS), ...Object.values(ENEMIES)], icons, 0, unit, unit);
    check(RECIPES, dishes, top, unit * 2, unit * 4 / 3);
  }
  const { inspectVoices } = await import('/scripts/audio/voice_check.mjs');
  const voices = await inspectVoices(problems);
  const responses = Object.values(ENEMIES).filter(e => e.boss).map(e => SECOND_ACT[e.id]);
  if (responses.some(text => !text) || new Set(responses).size !== responses.length)
    problems.push('Missing or repeated second-phase dialogue');
  for (const e of Object.values(ENEMIES)) {
    need.add(e.sprite);
    if (e.boss) for (const suffix of ['', '.attack', '.rage', '.rage.attack']) {
      need.add(e.sprite + suffix);
      if (e.id === 'b_panna') need.add(e.sprite + '.left' + suffix);
    }
    if (!dodgeTip(e) || dodgeTip(e).length > 96) problems.push(e.id + ': missing or overlong dodge hint');
    need.add('fx.splat.' + (e.color ?? 'red'));
    need.add('fx.chunk.' + (e.chunk ?? 'tomato'));
    if (e.params?.shot) need.add(e.params.shot);
    if (e.split && !ENEMIES[e.split.into]) problems.push(`${e.id}: splits into unknown ${e.split.into}`);
  }
  for (const w of Object.values(WEAPONS)) need.add(w.icon);
  for (const p of Object.values(PASSIVES)) need.add(p.icon);
  for (const p of POWERUPS) need.add(p.icon);
  for (const c of CHARACTERS) {
    need.add(c.sprite);
    need.add(c.portrait);
    need.add(c.sprite + '.attack');
    need.add(c.sprite + '.charge');
    if (S.getSprite(c.sprite + '.attack').frames.length !== 6 || S.getSprite(c.sprite + '.charge').frames.length !== 2)
      problems.push(c.id + ': incomplete chef gesture');
  }
  for (const m of MEDALS) need.add(m.icon);
  for (const id of BOSS_PROJECTILES) need.add(id);
  // Il Menù: ingredients, dishes, intruders, hazards
  const unusedSounds = new Set(Object.keys(KITCHEN_FOLEY));
  for (const d of Object.values(INGREDIENTS)) need.add(d.sprite);
  for (const r of RECIPES) {
    need.add(r.sprite);
    for (const i of r.ingredients) {
      need.add(i.sprite);
      const cue = prepSound(i.fromDish ?? r.id, i);
      if (!KITCHEN_FOLEY[cue]) problems.push(r.id + ': missing kitchen sound for ' + i.id);
      unusedSounds.delete(cue);
    }
    for (const i of r.intruders) {
      const home = i.fromDish ? RECIPES.find(d => d.id === i.fromDish) : r;
      const toast = home && sightingToast(home, i);
      if (!toast || toast.length > 84 || !i.line || !i.why || !i.source?.url || (i.contested && !i.note)) {
        problems.push(r.id + ': incomplete or overlong advice for ' + i.enemy + ' ' + toast);
      }
      if (!ENEMIES[i.enemy]) problems.push(`${r.id}: intruder enemy ${i.enemy} unknown`);
      for (const a of i.alias ?? []) if (!ENEMIES[a]) problems.push(`${r.id}: alias ${a} unknown`);
    }
    for (const x of r.extras) {
      if (!allMethodCrimes([x])) problems.push(r.id + ': ingredient ' + x + ' must have its own recipe comparison');
      if (!ENEMIES[x] || !extraReason(x) || !extraToast(x).endsWith(extraReason(x)) || extraToast(x).length > 84)
        problems.push(r.id + ': missing or overlong instructions for ' + x);
    }
  }
  for (const id of unusedSounds) problems.push('Unused kitchen sound ' + id);
  // Match every film to its exact dish and ingredient. Render representative
  // points on a padded stage. A sleeve, a tossed noodle or a handle that leaves
  // the safe frame draws in the margin. A static drawing can't pass as a film.
  let films = 0;
  {
    const canvas = document.createElement('canvas');
    const pad = 12, w = canvas.width = W + pad * 2, h = canvas.height = H + pad * 2;
    const c = canvas.getContext('2d', { willReadFrequently:true });
    c.translate(pad,pad);
    c.lineCap = c.lineJoin = 'round';
    const unused = new Set(Object.keys(FILMS));
    for (const dish of ORDERS) {
      const r = RECIPES.find(r => r.id === dish.recipe);
      unused.delete(r.id);
      if (Object.keys(FILMS[r.id] ?? {}).length !== r.ingredients.length) problems.push(r.id + ': step count mismatch');
      for (const i of r.ingredients) {
        const name = r.id + '.' + i.id, draw = FILMS[r.id]?.[i.id];
        if (!draw) {
          problems.push(name + ': missing cooking demonstration');
          continue;
        }
        const hashes = new Set();
        for (const t of [0,.16,.28,.41,.53,.66,.79,.92,1]) {
          c.clearRect(-pad,-pad,w,h);
          c.save();
          draw(c,t);
          c.restore();
          const pixels = c.getImageData(0,0,w,h).data;
          let count = 0, hash = 0, clipped = false;
          for (let p = 3; p < pixels.length; p += 4) {
            if (pixels[p] < 16) continue;
            const x = (p >> 2) % w - pad, y = Math.floor((p >> 2) / w) - pad;
            if (x < 0 || x >= W || y < 0 || y >= H) clipped = true;
            hash = Math.imul(hash ^ pixels[p-1], 16777619) + p | 0;
            count++;
          }
          if (clipped || count < 3200) problems.push(name + ': clipped or empty film at ' + t);
          hashes.add(hash);
        }
        if (hashes.size < 4) problems.push(name + ': cooking demonstration has too little movement');
        films++;
      }
    }
    for (const id of unused) problems.push('Unused cooking demonstrations for ' + id);
  }
  // Both browser sample rates, all strokes. The directional cue belongs to the
  // ingredient entering the arena, including when its position had to be adjusted.
  for (const [id, cue] of Object.entries({ ...KITCHEN_FOLEY, w_spaghetti: NOODLE_LASH, ...EVOLUTIONS })) {
    for (const sr of [44100, 48000]) {
      const signatures = new Set();
      for (let variant = 0; variant < cue.variants; ++variant) {
        const { l, r } = renderSfx(id, sr, variant);
        if (cue.stereo && (!r || r.length !== l.length || !l.some((v,i) => v !== r[i]))) problems.push(id + ': missing stereo field');
        for (const pcm of [l,r]) {
          if (!pcm) continue;
          let energy = 0, peak = 0;
          for (const v of pcm) {
            energy += v * v;
            peak = Math.max(peak, Math.abs(v));
          }
          if (pcm === l) signatures.add(energy);
          if (!(peak > 0.06 && peak < 0.95 && energy / pcm.length > 1e-5 && pcm.at(-1) === 0))
            problems.push(id + ': invalid kitchen sound @ ' + sr + ' Hz, variant ' + variant);
        }
      }
      if (signatures.size !== 3) problems.push(id + ': repeated kitchen sound @ ' + sr + ' Hz');
    }
  }
  {
    const original = audio.sfx;
    const heard = [];
    try {
      audio.sfx = (name, opts) => heard.push([name, opts.pan]);
      for (const stage of STAGES) {
        const r = new Run(stage, CHARACTERS[0], structuredClone(window.__kf.save), { onToast() {} });
        const items = r.recipe.ingredients;
        for (let i = 0; i < items.length; ++i) {
          heard.length = 0;
          r.spawnIngredient(i);
          const ing = r.pickups.at(-1);
          const [name, pan] = heard[0] ?? [];
          const dish = stage.id === 'foodcourt' ? RELAY[i].dish : stage.recipe;
          if (!FILMS[dish]?.[items[i].id] || (items[i].fromDish ?? stage.recipe) !== dish)
            problems.push(stage.id + ': step missing from ' + dish + ' for ' + items[i].id);
          if (heard.length !== 1 || name !== prepSound(dish, items[i]) || ing?.kind !== 'ingredient' ||
              Math.sign(pan) !== Math.sign(ing.x - (r.view.x0 + r.view.x1) / 2) || Math.abs(pan) > 0.6)
            problems.push(stage.id + ': missing or misdirected audio cue for ' + items[i].id);
        }
      }
    } finally { audio.sfx = original; }
  }
  for (const [id, song] of Object.entries(SONGS)) {
    if (MUSIC_PIECES.filter(p => p.id === id).length !== 1) problems.push(`Invalid music credits for ${id}`);
    if (song.id !== id) problems.push(`Mismatched song id for ${id}`);
    for (const channel of Object.values(song.channels)) {
      if (!INSTRUMENTS[channel.inst]) problems.push(id + ': unknown instrument ' + channel.inst);
    }
    // Validate the written score, including rests and bar lines, without
    // having to synthesise the entire soundtrack in a browser smoke test.
    const part = ch => INSTRUMENTS[song.channels[ch].inst];
    const score = compileSong(song, {
      gate: ch => part(ch)?.gate ?? 0.9,
      plucked: ch => ['pluck', 'perc'].includes(part(ch)?.kind),
    });
    problems.push(...score.warnings);
    if (!score.events.length || score.events.some(e => !Number.isFinite(e.t + e.d + e.m + e.v) || e.d <= 0))
      problems.push(id + ': missing or invalid musical notes');
    if (song.loopFrom !== null && !(score.loopEnd > score.loopStart && score.loopStart >= 0))
      problems.push(id + ': invalid repeat points');
  }
  for (const p of MUSIC_PIECES) {
    if (!SONGS[p.id]) problems.push(`Missing track ${p.id}`);
    if (p.rival && (!ENEMIES[p.rival]?.boss || p.where !== ENEMIES[p.rival].name))
      problems.push('Wrong rival on the sleeve of ' + p.id);
    if (p.dish && !ORDERS.some(dish => dish.id === p.dish)) problems.push('Missing sleeve for ' + p.id);
  }
  for (const foe of Object.values(ENEMIES).filter(e => e.boss)) {
    const pieces = MUSIC_PIECES.filter(p => p.rival === foe.id);
    if (pieces.length !== 1 || pieces[0].id !== battleScore(foe.id) || SONGS[pieces[0].id]?.loopFrom == null)
      problems.push('Missing, duplicate or unlooped battle theme for ' + foe.id);
  }
  // Keep the new drop local when the room fills up. Collecting something
  // else in the same update can leave a dead pickup in the array until sweep.
  {
    const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
    r.muted = true;
    const flying = r.dropPickup('xp', 31, 0, 7, false);
    flying.magnet = true;
    const gone = r.dropPickup('xp', 30, 0, 9600, false);
    gone.alive = false;
    const chest = r.dropPickup('chest', 31, 0, 1, false);
    for (let i = 0; i < 418; ++i) r.dropPickup('xp', -1000 - 20 * i, 0, 1, false);
    const fresh = r.dropPickup('xp', 30, 0, 4, false);
    const stack = r.dropPickup('xp', 32, 0, 1, false);
    if (!fresh.alive || fresh.x !== 30 || stack !== fresh || stack.value !== 5 || stack.sprite !== 'pickup.xp2')
      problems.push('XP disappeared or moved out of reach');
    let expected = 418 + 7 + 5;
    for (let i = 0; i < 2000; ++i) {
      r.player.x += 50;
      const p = r.dropPickup('xp', r.player.x, 100, i % 9 + 1, false);
      if (p.x !== r.player.x || p.y !== 100) { problems.push('New XP left the current room'); break; }
      expected += i % 9 + 1;
    }
    const total = r.pickups.reduce((sum,p) => sum + (p.alive && p.kind === 'xp' ? p.value : 0), 0);
    if (r.pickups.length !== 421 || new Set(r.pickups).size !== r.pickups.length || total !== expected ||
        gone.value !== 9600 || gone.alive || !flying.magnet || flying.value !== 7 || chest.kind !== 'chest' || !chest.alive)
      problems.push('XP merging leaked value or changed a protected pickup');
  }
  // A wind-up pauses when its owner does. Compare at 24 to 144 Hz
  // and ensure a final partial frame cannot carry a dash beyond the lane.
  for (const def of Object.values(ENEMIES).filter(e => ['charger', 'kamikaze'].includes(e.behavior))) {
    const id = def.sprite + '.attack';
    need.add(id);
    if (S.getSprite(id).frames.length !== 4) problems.push(def.id + ': missing sprint or fuse poses');
    for (const hz of [24, 30, 60, 144]) {
      const dt = 1 / hz;
      const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
      r.muted = true;
      const charger = def.behavior === 'charger';
      const dir = hz === 30 || hz === 144 ? 1 : -1;
      const e = r.spawnEnemy(def, dir * (charger ? -152 : -48), 0);
      e.spawnT = e.timer = 0;
      r.player.iframes = 4;
      r.world.resolve = () => {}; // exercise an unobstructed dash
      r.updateEnemies(dt);
      const duration = charger ? def.params.windup : def.params.fuse;
      if (e.state !== 1 || e.telegraph !== duration) problems.push(def.id + ': missing wind-up');
      for (const hold of ['freeze','stun']) {
        e[hold] = 2;
        for (let i=0; i<hz; i++) r.updateEnemies(dt);
        if (e.timer !== duration || e.telegraph !== duration) problems.push(def.id + ': lost warning during ' + hold);
        e[hold] = 0;
      }
      e.slow = 5;
      e.slowAmt = 0.4;
      for (let i=0; i<2*hz && e.alive && e.state === 1; i++) {
        if (charger && e.face !== dir) { problems.push(def.id + ': aimed away from lane'); break; }
        if (Math.abs(e.timer - e.telegraph) > 1e-6) { problems.push(def.id + ': warning drifted'); break; }
        r.updateEnemies(dt);
      }
      if (!charger && e.alive) problems.push(def.id + ': fuse did not fire');
      if (charger) {
        const {x,y} = e;
        e.slow = 0;
        e.slowAmt = 0;
        e.buff = 2;
        e.buffMul = 1.18;
        for (let i=0; i<hz && e.state === 2; i++) r.updateEnemies(dt);
        const length = Math.hypot(e.x-x, e.y-y);
        if (Math.abs(length - def.params.dash * def.params.dashTime) > 1e-5)
          problems.push(def.id + ': dash distance at ' + hz + ' Hz ' + length);
      }
    }
  }
  // A jumper locks onto the current position. Only touchdown can hit,
  // and a shove must displace the warning and the actor by the same amount.
  for (const def of Object.values(ENEMIES).filter(e => e.behavior === 'leaper')) {
    need.add(def.sprite + '.attack');
    if (S.getSprite(def.sprite + '.attack').frames.length !== 4) problems.push(def.id + ': missing jump poses');
    for (const hz of [24, 30, 60, 144]) for (const inside of [false, true]) {
      const dt = 1 / hz;
      const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
      r.muted = true;
      const p = r.player;
      const e = r.spawnEnemy(def, p.x - 144, p.y);
      r.world.resolve = () => {};
      e.spawnT = e.timer = 0;
      r.view.x0 = p.x - 90;
      r.updateEnemies(dt);
      if (e.pouncing) problems.push(def.id + ': jumped from outside the screen');
      r.view.x0 = p.x - 320;
      r.updateEnemies(dt);
      if (!e.pouncing || e.ax !== p.x || e.ay !== p.y || e.timer <= def.params.time)
        problems.push(def.id + ': missing crouch or target');
      const clock = e.timer;
      e.freeze = 2;
      e.kx = 90;
      r.updateEnemies(dt);
      if (e.timer !== clock || Math.abs(e.ax - p.x - 90 * dt) > 1e-6) problems.push(def.id + ': knockback lost during freeze');
      e.freeze = e.kx = 0;
      e.slow = 5;
      e.slowAmt = .32;
      const { ax, ay } = e;
      let apex = 0;
      for (let frame=0; frame<2*hz && e.pouncing; frame++) {
        // The player can walk under the jumper, right up to the last frame.
        const last = e.timer <= dt * (1 - e.slowAmt) + 1e-8;
        p.x = last ? ax + e.contactRange(p.r) + (inside ? -.1 : .1) : e.x;
        p.y = e.y;
        r.updateEnemies(dt);
        if (e.pouncing && r.damageTaken) { problems.push(def.id + ': touched the chef before landing'); break; }
        apex = Math.max(apex,e.z);
      }
      if (e.pouncing || e.z || Math.abs(apex - def.params.height) > .2 || Math.hypot(e.x-ax,e.y-ay) > 1e-5 ||
          Boolean(r.damageTaken) !== inside) problems.push(def.id + ': jump failed at ' + hz + ' Hz, inside=' + inside);
    }
  }
  // Exercise the real attack code for each normal and evolved weapon.
  // The target stays alive so a close-range burst cannot suppress a chain.
  {
    const drawer = window.__kf.renderer;
    const c = drawer.ctx;
    const gear = Object.values(WEAPONS);
    if (new Set(gear.map(w => w.sfx)).size !== gear.length) problems.push('Two weapons share an attack cue');
    if (Object.keys(EVOLUTION_MIX).length !== gear.filter(w => w.evolution).length) problems.push('Missing evolution mix');
    c.save();
    try {
      for (const def of gear) {
        if (!SFX[def.sfx]) problems.push(def.id + ': missing attack cue');
        if (def.evolution && (SFX[def.sfx] !== EVOLUTIONS[def.sfx] || EVOLUTION_MIX[def.sfx]?.[0] !== WEAPONS[def.from]?.sfx))
          problems.push(def.id + ': wrong base recording or model');
        const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
        r.muted = true;
        r.weapons.length = 0;
        r.addWeapon(def.id);
        const w = r.weapons[0];
        w.level = def.maxLevel;
        w.cd = 0;
        const cues = [];
        r.sfx = id => cues.push(id);
        const {x,y} = r.player;
        Object.assign(r.view,{x0:x-500,y0:y-720,x1:x+500,y1:y+500});
        const target = r.spawnEnemy(ENEMIES.ketchup,x+52,y);
        target.spawnT = 0;
        target.hp = target.maxHp = 10000;
        r.grid.insert(target);
        r.updateWeapons(1/30);
        r.updateProjectiles(1/30);
        if (!w.state.r && !r.projectiles.length) problems.push(def.id + ': no attack');
        if (def.id === 'tridente') {
          const first = w.state.list[0], a = first.angle;
          r.updateWeapons(1/30);
          if (!first.alive || w.state.list[0] !== first || cues.filter(id => id === def.sfx).length !== 1)
            problems.push('tridente: interrupted orbit or missing activation cue');
          r.stats.amount++;
          r.updateWeapons(1/30);
          if (w.state.list[0].angle !== a || w.state.list.length !== w.stats(r).amount)
            problems.push('tridente: lost phase while adding a fork');
          r.compact();
        }
        c.setTransform(1,0,0,1,212-x,212-y);
        drawer.drawAuras(r);
        for (const p of r.projectiles) {
          if (p.sprite) need.add(p.sprite);
          drawer.drawProjectile(r,p);
          const m = c.getTransform();
          if (c.globalAlpha !== 1 || c.globalCompositeOperation !== 'source-over' ||
              m.a !== 1 || m.b || m.c || m.d !== 1 || m.e !== 212-x || m.f !== 212-y)
            problems.push(def.id + ': leaked canvas state');
        }
        // Bombs, falling pizzas and meteorites sound on landing.
        for (let frame=0; frame<90 && !cues.includes(def.sfx); ++frame) {
          r.time += 1/60;
          r.updateProjectiles(1/60);
          r.updateAreas(1/60);
        }
        if (!cues.includes(def.sfx) || cues.some(id => id.startsWith('w_') && id !== def.sfx))
          problems.push(def.id + ': bad attack sound (' + cues.join(', ') + ')');
      }
    } finally { c.restore(); }
  }
  // Multi-hit totals stay with a particular spawn, even in a tight crowd.
  {
    const { FX } = await import('/src/game/fx.ts');
    const fx = new FX();
    fx.number(44, 44, 5.2, false, 11);
    fx.number(44, 44, 6, false, 12);
    fx.number(44, 44, 18, false, 0);
    fx.update(0.1);
    fx.number(44, 44, 8.4, true, 11);
    if (fx.texts.map(t => t.text).join() !== '14,6,−18' || fx.texts[0].size !== 17)
      problems.push('Damage labels mixed two targets or lost a crit');
    fx.update(0.1);
    fx.number(44, 44, 5, false, 11);
    if (fx.texts.length !== 4) problems.push('Damage total did not expire');
    fx.reduced = true;
    for (let i = 13; i < 50; i++) fx.number(44, 44, 5, false, i);
    fx.number(44, 44, 4, false, 0);
    if (fx.texts.at(-1).text !== '−4') problems.push('Personal damage lost in a crowd');
  }
  // All three types of shooter face the chef during the wind-up,
  // even when moving away. An off-screen cooldown cannot skip the tell.
  for (const def of Object.values(ENEMIES)) {
    if (!['ranged', 'lobber', 'burster'].includes(def.behavior)) continue;
    need.add(def.sprite + '.attack');
    if (S.getSprite(def.sprite + '.attack').frames.length !== 3) problems.push(def.id + ': missing throw poses');
    for (const side of [-1, 1]) {
      const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
      r.muted = true;
      const {x,y} = r.player;
      r.world.resolve = () => {};
      Object.assign(r.view,{x0:x-500,y0:y-400,x1:x+500,y1:y+400});
      const e = r.spawnEnemy(def,x+side*110,y);
      e.spawnT = e.timer = 0;
      r.updateEnemies(1/30);
      const wind = e.telegraph;
      if (wind < 0.3 || r.shots.length || e.face !== -side) problems.push(def.id + ': unannounced throw');
      e.freeze = 1;
      for (let i=0;i<15;i++) r.updateEnemies(1/30);
      if (e.telegraph !== wind) problems.push(def.id + ': changed aim clock while frozen');
      e.freeze = 0;
      r.view.x0 = x - 30;
      r.view.x1 = x + 30;
      for (let i=0;i<24;i++) r.updateEnemies(1/30);
      if (e.telegraph || r.shots.length) problems.push(def.id + ': fired outside the frame');
      r.view.x0 = x - 500;
      r.view.x1 = x + 500;
      const angles = Array.from({length: def.params.count ?? 1}, (_,i) => e.burstAngle(i));
      for (let i=0;i<45 && !r.shots.length;i++) {
        r.updateEnemies(1/60);
        if (!i && e.telegraph !== wind) problems.push(def.id + ': did not re-arm');
      }
      if (e.telegraph || !e.attackPose || r.shots.length !== (def.params.count ?? 1)) problems.push(def.id + ': wrong release');
      for (const [i,s] of r.shots.entries()) {
        if (def.behavior === 'burster') {
          const dx = Math.cos(angles[i]), dy = Math.sin(angles[i]);
          const error = Math.hypot(s.vx - dx*def.params.shotSpeed, s.vy - dy*def.params.shotSpeed);
          const origin = Math.hypot(s.x - e.x - dx*e.r*.6, s.y - e.y + e.z + e.r*.5 - dy*e.r*.6);
          if (error + origin > 1e-5 || angles[i] === e.burstAngle(i))
            problems.push(def.id + ': shot did not follow its arrow or pattern did not rotate');
          continue;
        }
        const [mx,my] = def.params.muzzle;
        if (s.x !== e.x - side*mx*e.scale || s.y !== e.y + my*e.scale || s.vx*side >= 0)
          problems.push(def.id + ': wrong shot origin or direction');
        if (def.behavior === 'lobber' && (s.splashRadius !== def.params.r || !s.flight))
          problems.push(def.id + ': missing landing warning');
      }
    }
  }
  // Every lob owns the footprint of its impact. Follow a non-integral
  // number of frames and check both the apex and the marked centre.
  for (const hz of [30, 59, 60, 120]) {
    const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
    r.muted = true;
    const foe = r.spawnEnemy(ENEMIES.broccoli, 240, 136);
    const land = [];
    const time = 0.83;
    const arc = () => lobShot(r, foe, -120, 145, time, 20, 'proj.e_floret', 7, (...p) => land.push(p));
    const s = arc();
    if (s.tx !== -120 || s.ty !== 145 || s.splashRadius !== 20 || s.remaining !== time)
      problems.push('Missing shot footprint');
    let peak = 0;
    for (let i=1; i < time * hz; i++) {
      r.updateShots(1/hz);
      peak = Math.max(peak, s.z);
    }
    if (land.length || Math.abs(peak - 900 * time * time / 8) > 0.13) problems.push('Bad lob arc at ' + hz + ' Hz');
    r.updateShots(1/hz);
    if (s.alive || s.z || land.length !== 1 || land[0].join() !== '-120,145,broccoli')
      problems.push('Missed marked landing at ' + hz + ' Hz');
    r.compact();
    const straight = shoot(r, foe, 0, 100, 'proj.e_ketchup', 7);
    if (straight !== s || straight.flight || straight.splashRadius || straight.onLand)
      problems.push('Landing mark survived pooled shot');
    const cleared = arc();
    cleared.alive = false;
    r.updateShots(time);
    if (land.length !== 1) problems.push('Cleared projectile still landed');
  }
  // Throws of oil, cream and glaze, the garlic rally and a pot's bite
  // follow the simulation clock. Verify the gameplay event on the same
  // frame as contact and keep only a snapshot of a swallowed opponent.
  for (const def of Object.values(ENEMIES).filter(e => ['puddler','support','devourer'].includes(e.behavior))) {
    const id = def.sprite+'.attack';
    need.add(id);
    if (S.getSprite(id).frames.length !== 4) problems.push(def.id + ': missing kitchen action');
    for (const hz of [24,60,144]) {
      const dt = 1/hz;
      const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
      r.muted = true;
      const e = r.spawnEnemy(def, -110,0);
      const snack = r.spawnEnemy(ENEMIES.piselli,-101,1);
      const xp = e.xp + snack.xp;
      const originalSize = e.scale;
      r.grid.insert(snack);
      e.timer = .48;
      e.state = 99;
      if (e.kitchenPose() !== -1) problems.push(def.id + ': gesture during stampede');
      e.state = 0;
      e.spawnT = snack.spawnT = 0;
      const frames = new Set();
      for (let i=0; i<hz*.88; i++) {
        const previous = e.kitchenPose();
        updateEnemy(r,e,dt);
        const frame = e.kitchenPose();
        if (frame >= 0) frames.add(frame);
        if (def.behavior === 'devourer' && i === 0) {
          r.compact();
          const replacement = r.spawnEnemy(ENEMIES.bacon, 400,400);
          r.grid.clear();
          if (e.meal?.sprite !== ENEMIES.piselli.sprite || e.meal?.x !== -101 || e.xp !== xp || e.scale <= originalSize ||
            frame !== 0 || replacement !== snack) problems.push('Pot lost its victim or swallowed a reused sprite');
        }
        if (frame === 2 && previous !== 2) {
          if (def.behavior === 'puddler' && (r.areas.length !== 1 || r.areas[0].attacker !== def.id || r.areas[0].life !== def.params.life))
            problems.push(def.id + ': no spill at contact');
          if (def.behavior === 'support' && !snack.buff) problems.push('Garlic pulse out of sync');
        }
        if (def.behavior === 'puddler' && frame === 1 && r.areas.length) problems.push(def.id + ': early spill');
        if (frame === 1 && previous !== 1) {
          e.freeze = 1;
          const before = e.attackPose + e.timer;
          r.world.resolve = () => {};
          r.updateEnemies(dt);
          if (e.kitchenPose() !== frame || before !== e.attackPose + e.timer) problems.push(def.id + ': frozen action advanced');
          e.freeze = 0;
        }
      }
      if ([...frames].join() !== '0,1,2,3' || e.kitchenPose() !== -1 || e.meal) problems.push(def.id + ': unfinished action at ' + hz + ' Hz');
    }
  }
  // Paint each ground hazard and probe the same ellipse in the physics.
  // Random decal rotations must never turn the collision edge on its side.
  {
    const { HAZARD_Y } = await import('/src/game/entities.ts');
    const { SPILL_RADIUS, SPILLS } = await import('/src/gfx/art/spills.ts');
    const view = Object.create(window.__kf.renderer);
    const c = document.createElement('canvas');
    c.width = c.height = 192;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    view.ctx = ctx;
    for (const id of ['fx.slip_rim','fx.hot_rim','fx.cheese_dust', ...Object.values(SPILLS)]) need.add(id);
    for (const [kind, damage] of [['glaze',0],['ricotta',0],['cream',0],['butter',0],['oil',0],['ketchup',3],
      ['cream',3],['oil',3],['fire',3],['floret',3],['cheese',3],['stink',3]]) {
      const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
      r.muted = true;
      const a = hazard(r,kind,96,96,SPILL_RADIUS * 2,5,.3,damage,'b_ketchup');
      const p = r.player;
      // Spot check a fresh spill, full strength, and the final fraction of a second.
      for (const life of [5, 2.5, .01]) {
        a.rot = life;
        a.life = life;
        ctx.clearRect(0,0,c.width,c.height);
        view.drawSpills([a], damage ? 'fx.hot_rim' : 'fx.slip_rim');
        const data = ctx.getImageData(0,0,c.width,c.height).data;
        for (let i=0; i<24; i++) {
          const t = Math.PI*i/12;
          const dx=Math.cos(t), dy=Math.sin(t)*HAZARD_Y;
          const sample = length => data[(Math.floor(96+dx*length) + 192*Math.floor(96+dy*length))*4+3];
          if (sample(a.r) < 40) { problems.push(kind + ': gap at painted edge ' + i + ', life ' + life); break; }
          if (SPILLS[a.kind] && sample(a.r+7) > 30) { problems.push(kind + ': oversize puddle'); break; }
        }
        if (ctx.globalAlpha !== 1 || ctx.globalCompositeOperation !== 'source-over')
          problems.push(kind + ': leaked canvas state');
      }
      a.life = 2;
      for (const sign of [-1,1]) for (let i=0; i<8; i++) {
        const angle = Math.PI*i/4;
        const d = a.r + sign*.05;
        p.x = a.x + Math.cos(angle)*d;
        p.y = a.y + Math.sin(angle)*d*HAZARD_Y;
        p.iframes = p.hazardT = p.slowT = p.slowPend = 0;
        const hp=p.hp;
        r.updateAreas(1/60);
        if ((sign<0) !== (p.slowT>0) || (p.hp<hp) !== (sign<0 && !!damage))
          problems.push(kind + ': wrong contact at ' + i + ', ' + sign);
      }
    }
  }
  // A shot or an area can outlive its owner, and both are pooled.
  // Check real impact, ignored hits, and a clean slot on reuse.
  {
    const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
    r.muted = true;
    const p = r.player;
    const foe = r.spawnEnemy(ENEMIES.ketchup, p.x - 20, p.y);
    const shot = shoot(r, foe, 0, 0, 'proj.e_ketchup', 4);
    shot.x = p.x;
    shot.y = p.y-8;
    foe.alive = false;
    r.compact();
    r.spawnEnemy(ENEMIES.pollo, p.x+40, p.y);
    p.iframes = 0;
    r.updateShots(1/60);
    r.hurtPlayer(3, 0, 0, 'pollo');
    if (r.lastAttacker !== 'ketchup' || r.lastDamageSource !== 'shot:proj.e_ketchup') problems.push('Lost the original shooter');
    p.iframes = 0;
    const patch = hazard(r, 'ketchup', p.x, p.y, 20, 1, 0.1, 2, 'b_ketchup');
    r.updateAreas(1/60);
    if (r.lastAttacker !== 'b_ketchup') problems.push('Lost the spill owner');
    patch.alive = false;
    r.compact();
    if (r.spawnShot().attacker || r.addArea('fire',0,0,10,1).attacker) problems.push('Attacker leaked through a pooled object');
    danger(r, p.x, p.y, 70, 0.01, 4, 'b_microonde');
    r.updateAreas(1/30);
    if (r.lastAttacker !== 'b_microonde') problems.push('Lost the warning owner');
  }
  // A second boss taking over the score must not permanently steal the
  // first opponent's place. A final guest takes priority until victory.
  {
    const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), { onBoss: () => {} });
    r.muted = true;
    const slots = r.stage.bosses;
    const check = (boss, name) => {
      if (r.leadBoss !== boss || battleScore(r.leadBoss.def.id) !== name)
        problems.push('Overlapping duels lost ' + name);
    };
    r.director.spawnBoss(slots[0].id);
    const can = r.leadBoss;
    r.director.spawnBoss(slots[1].id);
    const oven = r.leadBoss;
    check(oven, 'b_microonde');
    oven.alive = false;
    check(can, 'boss');
    r.director.spawnBoss(slots[2].id,slots[2].hp,true);
    const last = r.leadBoss;
    check(last, 'b_ketchup');
    r.finalBossDefeated = true;
    if (r.leadBoss) problems.push('Victory left an old contender on the HUD');
  }
  const { inspectSignals } = await import('/scripts/attacks.mjs');
  const signals = await inspectSignals(problems);
  let duels = 0, helpers = 0;
  for (const st of STAGES) {
    if (new Set(st.score).size !== 3 || st.score.some(id => !SONGS[id])) problems.push(`${st.id}: invalid score`);
    variantSprites(st).forEach(id => need.add(id));
    for (const w of st.waves) for (const [id] of w.pool) if (!ENEMIES[id]) problems.push(`${st.id}: wave enemy ${id} unknown`);
    for (const slot of st.bosses) {
      const id = slot.id;
      const label = st.id + '/' + id;
      const duel = ENCOUNTERS[st.recipe]?.[id];
      if (!ENEMIES[id]?.boss || !duel?.taunt || !duel.lesson || !BOSS_TACTICS[id]) {
        problems.push(label + ': missing boss, encounter or tactic');
        continue;
      }
      // Run the boss brain in isolation. Advancing the boss alone lets it
      // complete the whole attack rotation without dying first. This also
      // exercises reinforcements created inside a custom pattern.
      const r = new Run(st, CHARACTERS[0], structuredClone(window.__kf.save), {});
      r.muted = true;
      r.time = slot.at;
      const boss = r.spawnEnemy(ENEMIES[id], 140, 0);
      boss.spawnT = 0;
      r.fx.bubblesEnabled = true;
      const dt = 1/30;
      for (let k = 0; k < 1500; k++) {
        r.time += dt;
        if (k === 720) boss.hp = boss.maxHp * 0.45;
        r.fx.update(dt);
        updateEnemy(r, boss, dt);
        if (k === 720) {
          r.fx.bubble(boss, 'Test attack');
          if (!r.fx.bubbles.some(b => b.target === boss && b.text === SECOND_ACT[id]))
            problems.push(label + ': lost second-phase reaction');
        }
        // Keep the body on screen for attacks with visual cues.
        if (boss.state !== 50 && !boss.bossAttack) { boss.x = 140; boss.y = 0; }
      }
      if (r.shots.some(s => s.attacker !== id) || r.areas.some(a => a.damage > 0 && a.attacker !== id))
        problems.push(label + ': lost attack attribution');
      for (const id of new Set(r.shots.map(s => s.sprite))) {
        if (!BOSS_PROJECTILES.includes(id)) problems.push(label + ': unregistered boss projectile ' + id);
      }
      const spawned = r.enemies.filter(e => e.add);
      for (const [type, count] of duel.crew) {
        if (count < 1 || spawned.filter(e => e.def.id === type).length < count) problems.push(label + ': missing help from ' + type);
      }
      if (st.id === 'foodcourt') {
        const ticket = RELAY[relayIndex(slot.at)];
        const home = RECIPES.find(d => d.id === ticket.dish);
        for (const e of spawned) {
          const wrong = intruderIn(home, e.def.id);
          if (!wrong || !ticket.rivals.includes(wrong.enemy))
            problems.push(label + ': assistant belongs to a different order ' + e.def.id);
        }
      } else {
        const ids = new Set([...spawned.map(e => e.def.id), ...st.waves.flatMap(w => w.pool.map(([id]) => id))]);
        for (const type of ids) {
          const into = ENEMIES[type]?.split?.into;
          if (into) ids.add(into);
          if (!intruderIn(r.recipe, type) && !r.recipe.extras.includes(type)) problems.push(label + ': unrelated enemy ' + type);
        }
      }
      r.fx.bubble(boss, 'Afterwards');
      if (!r.fx.bubbles.some(b => b.target === boss && b.text === 'Afterwards'))
        problems.push(label + ': boss dialogue stalled');
      if (!boss.bossStep || !boss.bossPhase) problems.push(label + ': boss did not attack or enrage');
      helpers += spawned.length;
      duels++;
    }
    for (const ev of st.events) if (ev.enemy && !ENEMIES[ev.enemy]) problems.push(`${st.id}: event enemy ${ev.enemy} unknown`);
    if (!envForStage(st)) problems.push(`${st.id}: env ${st.env} missing`);
  }
  // Any dish can be the last one. The old Giro medal, a recipe star
  // without a win, and a Food Court record must never trigger the end.
  const bonus = STAGES.find(s => s.id === 'foodcourt');
  for (const last of DISHES) {
    const save = structuredClone(window.__kf.save);
    save.achievements.push('giro');
    for (const stage of STAGES) save.records[stage.id] = { wins: Number(last !== stage), perfect: true };
    const finals = st => new Run(st, CHARACTERS[0], save, {}).tourFinale;
    const repeat = DISHES.find(d => d !== last);
    if (!finals(last) || finals(repeat) || finals(tastingStage(last)) || finals(bonus))
      problems.push(last.id + ': incorrect tour finale qualification');
    save.records[last.id].wins++;
    if (finals(last)) problems.push(last.id + ': repeated the ending on a replay');
  }
  for (const dish of ORDERS) {
    const theme = MUSIC_PIECES.filter(p => p.dish === dish.id);
    if (theme.length !== 1 || theme[0].id !== dish.score[0] || !theme[0].piece?.trim())
      problems.push(dish.id + ': must open with its own credited theme');
    const r = RECIPES.find(r => r.id === dish.recipe);
    const batch = BATCHES[dish.recipe];
    if (!r || !batch?.makes || !batch.sources?.length || !batch.pantry || batch.steps.length < 3 || batch.steps.some(s => s.length < 20)) {
      problems.push(dish.id + ': missing recipe, yield or reference');
      continue;
    }
    const drops = dish.events.filter(e => e.kind === 'ingredient');
    if (drops.length !== r.ingredients.length || drops.some((d, i) => d.index !== i || d.at >= 900 || d.at <= (drops[i-1]?.at || 0))) {
      problems.push(dish.id + ': ingredients out of sequence');
    }
    const tasting = tastingStage(dish);
    const samples = tasting.events.filter(e => e.kind === 'ingredient');
    if (dish.sweet) {
      if (!SWEETS.includes(dish) || dish.unlock || dish.tasting || dish !== tasting || dish.bosses.length !== 1 ||
          dish.bosses[0].at !== SWEET_SECONDS || dish.bosses[0].id !== dish.finalBoss || drops.at(-1)?.at >= SWEET_SECONDS - 3)
        problems.push(dish.id + ': invalid dessert sequence');
    } else if (!tasting.tasting || tasting.unlock || tasting === dish || tasting.waves.length !== dish.waves.length ||
        tasting.bosses.length !== 1 || tasting.bosses[0].at !== TASTING_SECONDS || tasting.bosses[0].id !== dish.finalBoss ||
        samples.length !== drops.length || samples.some((d, i) => d.index !== i || d.at >= TASTING_SECONDS || d.at <= (samples[i - 1]?.at || 0))) {
      problems.push(dish.id + ': invalid tasting sequence');
    }
    for (const entry of r.intruders) {
      if (!entry.variation?.url?.startsWith('https://') || !entry.source?.url?.startsWith('https://') ||
          !entry.variation.name?.trim() || !entry.source.name?.trim() || entry.source.url === entry.variation.url || !entry.note?.trim())
        problems.push(dish.id + ': missing reference for ' + entry.enemy);
    }
    if ((dish.sweet || houseBatches[dish.id]) && r.extras.length)
      problems.push(dish.id + ': use only documented ingredient intruders');
    const amounts = Object.keys(batch.amount);
    if (amounts.length !== r.ingredients.length) problems.push(dish.id + ': wrong number of quantities');
    for (const ing of r.ingredients) {
      if (!ing.step?.trim() || !batch.amount[ing.id]?.trim()) problems.push(dish.id + ': missing instruction or amount for ' + ing.id);
    }
    const station = 'prop.dish.' + dish.id;
    need.add(station);
    const env = envForStage(dish);
    if (!env) continue;
    for (let i = 0; i < 200; i++) {
      const room = env.populate(0, 0, seededRandom(hash2(0, 0, 977 + 17 * i)));
      const worktops = room.filter(p => p.sprite === station);
      const p = worktops[0];
      if (worktops.length !== 1 || p.collider || p.x > 218 || p.y > 235 || p.y < 120) {
        problems.push(dish.id + ': missing, obstructive or out-of-shot station in starting layout ' + i);
        break;
      }
    }
  }
  problems.push(...stageRuleProblems());

  // A real first frame streams no scenery in advance. Verify the briefing
  // against the first bodies on both phone orientations and desktop.
  let openings = 0;
  {
    const saved = Math.random;
    try {
      Math.random = seededRandom(90344);
      const data = structuredClone(window.__kf.save);
      for (const stage of STAGES) for (const [width, height] of [[1280,720],[320,568],[568,320]]) {
        const z = Math.max(.62, Math.sqrt(width * height / (1100 * 620)));
        const hw = width / (2*z), hh = height / (2*z);
        for (let i=0; i<6; i++) {
          const r = new Run(stage, CHARACTERS[0], data, {onToast(){}});
          r.muted = true;
          r.view = {x0:-hw, y0:-hh-14, x1:hw, y1:hh-14};
          r.director.update(1/60);
          const prefix = stage.id + ' ' + width + '×' + height + ' opening ' + i;
          if (!r.world.visible.length || r.world.covered(-72,-80,72,32,-Infinity))
            problems.push(prefix + ': scenery in the chef’s way');
          if (r.enemies.length !== 4 || (r.recipe.featured && r.enemies[0]?.def.id !== r.recipe.featured))
            problems.push(prefix + ': missing opening intruder');
          for (const e of r.enemies) {
            if (!intruderIn(r.recipe,e.def.id) || !r.world.free(e.x,e.y,e.r) ||
                r.world.covered(e.x-e.r,e.y-2*e.r,e.x+e.r,e.y+e.r,e.y) ||
                Math.hypot(e.x,e.y)<185 || Math.abs(e.x)+e.r>=hw || Math.abs(e.y)>hh*.5)
              problems.push(prefix + ': hidden, misplaced or unrelated ' + e.def.id);
          }
          openings++;
        }
      }
    } finally { Math.random = saved; }
  }
  ['fx.servizio', 'fx.butter_puddle', 'fx.seedoil_puddle', 'fx.floret_patch'].forEach((i) => need.add(i));
  ['pickup.xp1','pickup.xp2','pickup.xp3','pickup.xp4','pickup.coin','pickup.coinbag','pickup.cannolo','pickup.lasagna','pickup.bell','pickup.spumante','pickup.gelato','pickup.chest','pickup.chest_gold','ui.chest','ui.emblem','icon.coin','icon.kill','icon.star','fx.puff','fx.steam','fx.spark','fx.heart','fx.confetti','fx.feather','fx.espresso','fx.cacio','fx.lava_crater','fx.fire_patch','fx.oil_slick','fx.pesto','fx.cream_puddle','fx.ketchup_puddle','proj.e_cream','proj.e_seed','proj.e_pepperoni','proj.e_generic','proj.e_ketchup','proj.mattarello','proj.mattarello_nonna','proj.ciabatta','proj.ciabatta_oro','proj.coltello','proj.coltello_mille','proj.olive','proj.olive_oro','proj.forchetta','proj.tridente','proj.pizza','proj.pizza_celeste','proj.rotella','proj.rotella_oro','proj.peperoncino','proj.moka','proj.moka_turbo','proj.vesuvio','proj.meteor','proj.forma','proj.forma_oro','proj.basilico','fx.pigeon_fly'].forEach((i) => need.add(i));
  // stage env props (base envs + every dish's variant with its decor)
  for (const st of STAGES) envForStage(st);
  for (const env of Object.values(STAGE_ENVS)) {
    for (let cy = -3; cy <= 3; cy++) for (let cx = -3; cx <= 3; cx++) {
      let seed = (cx * 73856093) ^ (cy * 19349663);
      const R = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      for (const p of env.populate(cx, cy, R)) need.add(p.sprite);
      need.add(env.tile(cx, cy));
    }
  }
  const motion = ['oven','woodoven','chill','syrup','cacio','espresso','forkArc','nonnaSpin',
    ...['steel','oil','leaf','spin','flour','espresso','kiln','celeste'].map(s => 'wake.' + s)].map(s => 'fx.' + s);
  for (const id of motion) need.add(id);
  const missing = [...need].filter((id) => !S.hasSprite(id));
  // Check all walk cycles and special attacks, including the baked rim. A
  // still of frame zero alone misses swinging hands, flying hats and feet.
  let poses = 0, effects = 0;
  for (const id of S.spriteIds().filter(id => /^(chef|boss|enemy)\./.test(id) || motion.includes(id))) {
    const { frames } = S.getSprite(id);
    for (const [i, canvas] of frames.entries()) {
      const w = canvas.width, h = canvas.height;
      const pixels = canvas.getContext('2d').getImageData(0, 0, w, h).data;
      const ink = (x, y) => pixels[(y * w + x) * 4 + 3] > 128;
      let cropped = false;
      for (let x = 0; x < w; x++) cropped ||= ink(x, 0) || ink(x, h - 1);
      for (let y = 0; y < h; y++) cropped ||= ink(0, y) || ink(w - 1, y);
      if (cropped) problems.push(id + ' touches the edge of frame ' + i);
      if (motion.includes(id)) effects++; else poses++;
    }
  }
  // Compare the actual drawings in world coordinates. Larger transparent
  // margins alone cannot pass this check for a different second costume.
  const preview = document.createElement('canvas');
  preview.width = preview.height = 192;
  const inkLayer = preview.getContext('2d', { willReadFrequently:true });
  const stamp = (s, i) => {
    inkLayer.clearRect(0,0,192,192);
    inkLayer.drawImage(s.frames[i], 78-s.ax/2,135-s.ay/2, s.w/2, s.h/2);
    return inkLayer.getImageData(0,0,192,192).data;
  };
  let costumes = 0;
  for (const id of S.spriteIds('boss.').filter(id => id.includes('.rage'))) {
    const first = S.getSprite(id.replace('.rage','')), second = S.getSprite(id);
    if (first.frames.length !== second.frames.length || second.frames.length !== (id.endsWith('.attack') ? 2 : 4)) {
      problems.push(id + ': mismatched pose count');
      continue;
    }
    for (let i=0; i<first.frames.length; i++) {
      const a = stamp(first, i), b = stamp(second, i);
      let painted = 0, changed = 0;
      for (let j=0; j<a.length; j+=4) if (a[j+3] > 80 || b[j+3] > 80) {
        painted++;
        if (Math.abs(a[j+3]-b[j+3]) + Math.abs(a[j]-b[j]) + Math.abs(a[j+1]-b[j+1]) + Math.abs(a[j+2]-b[j+2]) > 75) changed++;
      }
      if (!painted || changed < painted*.03) problems.push(id + ': indistinct second phase in pose ' + i);
      costumes++;
    }
  }
  // A rectangular sprite can pass the previous check and lose its hat
  // inside the circular bestiary frame. Fit all poses to the same disc.
  const { portraitCircle, paintPortrait } = await import('/src/gfx/portrait.ts');
  const disc = document.createElement('canvas');
  disc.width = disc.height = 120;
  const c = disc.getContext('2d', { willReadFrequently: true });
  let portraits = 0;
  for (const def of Object.values(ENEMIES)) {
    const poses = [def.sprite, def.sprite+'.attack', def.sprite+'.rage', def.sprite+'.rage.attack'].filter(id => S.hasSprite(id)).flatMap(id =>
      S.getSprite(id).frames.map(image => ({spec:S.spriteSpec(id),image})));
    const circle = portraitCircle(poses);
    for (const pose of poses) {
      paintPortrait(c, pose, circle);
      const alpha = c.getImageData(0,0,120,120).data;
      let inside = 0, outside = 0;
      for (let i=0; i<120*120; i++) if (alpha[i*4+3] > 45) {
        const d2 = (i%120 - 59.5)**2 + (Math.floor(i/120) - 59.5)**2;
        if (d2 > 59*59) outside++; else inside++;
      }
      if (!inside || outside) problems.push(def.id + ': blank or cropped portrait');
    }
    portraits++;
  }
  {
    const warnings = S.spriteIds('boss.').filter(id => id.endsWith('.attack'));
    for (const e of Object.values(ENEMIES)) {
      if (['charger','kamikaze'].includes(e.behavior)) warnings.push(e.sprite + '.attack');
    }
    for (const id of warnings) {
      const actor = S.getSprite(id);
      const outline = S.warningOutline(actor, 0), w = outline.width, h = outline.height;
      const pixels = outline.getContext('2d').getImageData(0,0,w,h).data;
      let red = 0, amber = 0, clipped = false;
      for (let i=0; i<w*h; i++) if (pixels[i*4+3]>100) {
        clipped ||= i<w || i>=w*(h-1) || i%w===0 || i%w===w-1;
        if (pixels[i*4+1] < 90) red++;
        if (pixels[i*4+1] > 170) amber++;
      }
      const min = id.startsWith('enemy.') ? 40 : 100;
      if (red < min || amber < min || clipped || outline !== S.warningOutline(actor,0))
        problems.push(id + ': missing, uncached or clipped warning light');
    }
    const keep = 'boss.ketchup', drop = 'boss.deepdish', color = '#ff00df';
    const baron = S.getSprite(keep), pan = S.getSprite(drop);
    const keepTint = S.getTinted(keep,color), dropTint = S.getTinted(drop,color);
    if (pan.flash !== S.getTinted(drop,'#ffffff')) problems.push('Duplicated hit flash');
    S.keepStageSprites([keep]);
    if (baron !== S.getSprite(keep) || keepTint !== S.getTinted(keep,color) ||
        pan === S.getSprite(drop) || dropTint === S.getTinted(drop,color))
      problems.push('Stage sprite or tint kept for the wrong kitchen');

    // Take one idle slot, cancel it, and request the rest immediately.
    // The borrowed pose should be reused exactly once, even mid-strip.
    const pose = 'boss.inzuppone.rage', spec = S.spriteSpec(pose);
    const paint = spec.draw, saved = window.requestIdleCallback;
    const queue = [], visits = [];
    try {
      window.requestIdleCallback = cb => queue.push(cb);
      spec.draw = (c, i) => { visits.push(i); paint(c, i); };
      const stop = S.warmSprites([], [pose]);
      const slot = () => queue.shift()?.({timeRemaining:()=>0, didTimeout:false});
      slot();
      stop();
      slot();
      const borrowed = S.portraitFrame(pose, 0);
      if (visits.join() !== '0' || borrowed !== S.getSprite(pose).frames[0] || visits.join() !== '0,1,2,3')
        problems.push('Background painting ignored cancellation or repainted a frame');
    } finally {
      spec.draw = paint;
      if (saved) window.requestIdleCallback = saved;
      else delete window.requestIdleCallback;
    }
  }
  return { poses, costumes, portraits, effects, films, openings, weapons: Object.keys(WEAPONS).length, duels, helpers, signals, voices, recipes: ORDERS.length, steps: ORDERS.reduce((n, d) => n + RECIPES.find(r => r.id === d.recipe).ingredients.length, 0),
    enemies: Object.values(ENEMIES).filter(e => !e.boss).length, bosses: Object.values(ENEMIES).filter(e => e.boss).length,
    ingredients: Object.keys(INGREDIENTS).length, medals: MEDALS.length, checked: need.size, missing, problems, placeholders: PLACEHOLDER_IDS, envs: Object.keys(STAGE_ENVS), total: S.spriteIds('').length };
});
console.log(JSON.stringify(res, null, 1));
console.log(logs.join('\n'));
await browser.close();
if (res.missing.length || res.problems.length || res.placeholders.length || logs.length) process.exitCode = 1;
