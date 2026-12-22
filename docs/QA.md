# Release checks

## Reproduce the checks

Use the repository root. The web build and the portable game have separate entry points.

```sh
npm ci
npx playwright install chromium firefox webkit
npm test
npm run build
npm run build:play
npm run pack:itch
npm run test:itch -- --greeting
npm run test:itch -- --browser=firefox
npm run test:itch -- --browser=webkit
python scripts/package-pages.py
npm run test:preview
npm run test:offline
node scripts/check.mjs --browser=firefox --offline play/kitchenfight.html
node scripts/check.mjs --browser=webkit --offline play/kitchenfight.html
node scripts/audio/sfx_game_check.mjs --file play/kitchenfight.html --secs 25
```

The development test starts its own Vite server. The preview test serves the built
site at `/kitchenfight/` and catches missing assets and requests outside that path.
The offline checks refuse HTTP requests and
check the embedded icons, fonts, media and scripts. Each browser context gets disposable
storage. The tests export a save, reject invalid data, import a backup and reload it.
They also cover legacy records, menu navigation, controller input, pointer movement,
touch, pause, upgrades, evolution, the shop, the Giro ending and a postcard download.

The tasting test checks a locked dish, the illustrated lesson player, the cooking
checklist and a final encounter. The practice test switches levels, pauses, rotates
the screen and returns to the same entry. Both check that progress stays isolated.
The dessert tests cover late badges, stamps, replays, fastest wins and campaign
selection. Defeats in the four quick missions update the field guide without
changing the main totals. The five retired characters stay outside the target of 93.
The relay test holds a boss past the bell and checks that the current order
determines the menu, rivals, cooking cues, floor lighting and music. It checks
the ingredients in the chef’s special attack on every ticket. Old saves retain
their supper even if they only contain the original fourteen full services.

The [embed tests](../scripts/itch/test.mjs) use the actual HTML5 ZIP under a
nested path on a second origin. They cover startup, permissions, a 960 × 540
player, losing focus, a phone in both orientations and save export with local
storage disabled. See the [launch kit](ITCH.md) for the video and store checks.
The optional `--greeting` check needs Web Audio. It starts with a fresh player
and verifies that the samples for Nonna’s first line reach a playing source
while the worker is preparing sound effects.

The record player test verifies the exported WAV, cue selection, transport controls
and return links. On Windows the Playwright WebKit build used here exposed no
Web Audio API. The WAV fallback was tested there. Chromium and Firefox also ran
the real-time audio checks. Simulated failures check that a transient audio request
gets one retry and a missing or persistently offline asset gives way to the
software instruments. Phone sizes and touch input are emulated.

## Publishing

The [CI and GitHub Pages workflow](../.github/workflows/ci.yml) runs the Chromium
checks against development, the embedded game, the built site and the freshly
built standalone file.
Run `npm run build:play` and commit the updated `play/kitchenfight.html` with game
changes to keep the repository's copy current.

After both builds, `python scripts/package-pages.py` adds the link preview,
cookbook and ZIP to `dist/`. The ZIP includes the standalone game, cookbook, audio
credits and font licences. Packaging uses only the Python 3 standard library.

Only `main` can publish. In the repository's Pages settings the source is
**GitHub Actions**. The `github-pages` environment accepts the `main` branch,
and the Actions repository variable `PAGES_ENABLED` is set to `true`. Set it to
`false` to pause deployment while continuing tests. To republish, run **CI and
GitHub Pages** from the Actions tab with `main` selected and publishing enabled.

## Gameplay and visual checks

Start Vite with `npm run dev -- --port 5175 --strictPort`. Run these in a second shell.

```sh
node scripts/soak.mjs
npm run balance -- all 7239
node scripts/screens.mjs dist-check/desktop 1280 720
node scripts/screens.mjs dist-check/phone 390 844
node scripts/readme-shots.mjs
```

The last command updates the checked-in JPEGs. Set `OUT` to a scratch directory to
inspect a new set first. The scenes use seeded encounters, actual sprites and chosen
loadouts to put particular attacks and lessons in view.

- [Validation](../scripts/validate.mjs) checks 24 dishes and two different sources
  for each of the 101 ingredient matchups. It exercises 127 cooking films and
  their sound cues, 28 weapons, 63 ordinary enemies, 35 bosses, 67 encounters
  and their summons. It checks painted bounds, portraits, attack poses, room
  layouts, all 187 thumbnail cells, 450 opening positions and pooled-object resets.
  Rebuild the [miniatures](ART_GUIDE.md) with `npm run miniatures` after art changes.
- [Attack tests](../scripts/attacks.mjs) check 440 cases at 24, 30, 60 and
  144 updates per second. A telegraph must still be correct if the enemy is slowed
  or frozen, turns around or changes phase.
- [The soak test](../scripts/soak.mjs) advances each of the 25 services past the
  last boss entrance, checking the simulation every tick and drawing at intervals.
  The protected test chef lets every event run, including long second phases.
- For art changes, examine `/gallery.html?prefix=enemy.&zoom=1` and repeat at 2× and
  3×. Check the actual fight in both phone orientations, with flashes off, a long boss
  title, and fast projectiles passing in front of props.
- The [performance script](../scripts/perf.mjs) exercises heavy scenes. Record the
  renderer, resolution, enemy count and graphics setting with any timing. A software
  canvas and a GPU-backed browser can have very different frame rates.

## Balance

[The simulator](../scripts/balance.mjs) runs each chef at 30 updates per second,
resetting the seed and actor IDs between services. Its JSON lines include kills,
time, damage by enemy, pickup times, evolutions, serving waves and the outcome.
Choose `service`, `tasting` or `desserts` for one group, then a numeric seed
and an optional comma-separated list of stage IDs. For example, run
`npm run balance -- service 7239 pesto,foodcourt` to check two kitchens.

Each complete pass covers 315 runs. The seven chefs start with an empty pantry
for tastings, side orders and the first two tiers. Tiers three and four receive
a middle set of upgrades. Tiers five and six get the larger set listed in the
script. The limits of 1,250, 410 and 270 seconds allow time to fight the last
boss after the bell. The report counts unfinished runs separately.

Use repeated seeds and inspect which enemies caused the losses. The target is a
welcoming start and enough room to evade later attacks. Scripted movement gives
a repeatable tuning exercise. It cannot predict a human player’s chance of winning.

### Version 2.0.0 playthroughs

Two full passes exercised every combination of chef and order. For each cell
we kept the last run with the shipping rules. We reran the first relay after
tuning the last boss and both sets of Ragù after making defeated meatballs
recharge Servizio. Each number below counts wins against total
starts. All 630 runs ended in a win or a defeat before their time limit.

| Starting seed | Full service including relay | Tasting | Desserts |
| --- | ---: | ---: | ---: |
| 7239 | 85 / 147 | 130 / 140 | 27 / 28 |
| 91567 | 75 / 147 | 135 / 140 | 26 / 28 |
| Both | 160 / 294 | 265 / 280 | 53 / 56 |

The first two kitchens, Pomodoro and Caprese, returned 26 wins in 28 full
services. Later adjustments limited groups of charging courgettes in Norma
and ranged mushrooms in Risotto, opened gaps in the cheese and sausage waves
in Cacio e pepe and Diavola, and lowered the final relay boss's health and
damage. A separate set of 28 Pesto runs produced 13 wins. The same test with
additional spawn limits produced 14, so the existing waves stay.

## Music and effects

For the isolated audio harness, start a separate server with
`npx vite --port 5183 --strictPort --config scripts/vite.agent.config.ts`.

```sh
node scripts/audio/test_instrument_semantics.mjs
node scripts/audio/sfx_measure.mjs --port 5183 --out dist-check/sfx
node scripts/music/render-song.mjs --all dist-check/songs --json --sr 48000
node scripts/music/render-song.mjs --all dist-check/fallback --json --synth --no-channels --sr 44100
```

The [effects report](credits/sfx.md) covers 83 effects with 113 recorded assets and
the modeled layers. Its stress mix fires every weapon, switches to every evolution
at ten seconds and overlaps hits, drops and rare cues. The measured pass delivered
29 of 29 priority cues with no clipped samples. The separate saturation test checks
voice cleanup and priority handling at the voice limit.

The [mix table](music/ricettario.md) and [rival](music/rivali.md) and
[encore](music/bis.md) notes document the 68-track score. Listen to the samples and the
fallback, a repeat boundary, a service with layered weapons and the handoff into a
boss. Numerical checks alone cannot tell whether an ingredient cue reads over a busy mix.
