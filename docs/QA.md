# Release checks

## Reproduce the checks

Use the repository root. The web build and the portable game have separate entry points.

```sh
npm ci
npx playwright install chromium firefox webkit
npm test
npm run build
npm run test:preview
npm run build:play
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
The record player test verifies the exported WAV, cue selection, transport controls
and return links. On Windows the Playwright WebKit build used here exposed no
Web Audio API. The WAV fallback was tested there. Chromium and Firefox also ran
the real-time audio checks. These are browser-engine tests, not physical-device tests.

## Publishing

The [CI and GitHub Pages workflow](../.github/workflows/ci.yml) runs the Chromium
checks against development, the built site and the freshly built standalone file.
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
node scripts/screens.mjs dist-check 1280 720
node scripts/screens.mjs dist-phone 390 844
node scripts/readme-shots.mjs
```

The last command updates the checked-in JPEGs. Set `OUT` to a scratch directory to
inspect a new set first. The scenes use seeded encounters, actual sprites and chosen
loadouts to put particular attacks and lessons in view.

- [Validation](../scripts/validate.mjs) checks the 14 dishes, all ingredient steps
  and kitchen sounds, 79 cooking films, 28 attacks, 54 ordinary enemies, 19 bosses,
  the 45 encounter scripts and boss summons. It checks the painted bounds, portraits,
  attack poses, room layouts, safe opening positions and pooled-object resets.
- [Attack tests](../scripts/attacks.mjs) check warnings and impacts at 24, 30, 60 and
  144 updates per second. A telegraph must still be correct if the enemy is slowed
  or frozen, turns around or changes phase.
- [The soak test](../scripts/soak.mjs) advances each of the 15 services past the
  last boss entrance, checking the simulation every tick and drawing at intervals.
  The protected test chef lets every event run. This checks stability, not difficulty.
- For art changes, examine `/gallery.html?prefix=enemy.&zoom=1` and repeat at 2× and
  3×. Check the actual fight in both phone orientations, with flashes off, a long boss
  title, and fast projectiles passing in front of props.
- The [performance script](../scripts/perf.mjs) exercises heavy scenes. Record the
  renderer, resolution, enemy count and graphics setting with any timing. A software
  canvas and a GPU-backed browser can have very different frame rates.

During tuning, 98 fresh automated tastings covered all seven chefs on all 14 recipes.
The bot won 91 of them. One full-service tuning pass with different pantry budgets
won 46 of 105 runs across all stages, including the bonus. These are development
samples with scripted movement. They do not predict a human player’s win rate.

## Music and effects

For the isolated audio harness, start a separate server with
`npx vite --port 5183 --strictPort --config scripts/vite.agent.config.ts`.

```sh
node scripts/audio/sfx_measure.mjs --port 5183 --out dist-check/sfx
node scripts/music/render-song.mjs --all dist-check/songs --json --sr 48000
node scripts/music/render-song.mjs --all dist-check/fallback --json --synth --no-channels --sr 44100
```

The [effects report](credits/sfx.md) covers 83 effects with 113 recorded assets and
the modeled layers. Its stress mix fires every weapon, switches to every evolution
at ten seconds and overlaps hits, drops and rare cues. The measured pass delivered
29 of 29 priority cues with no clipped samples. The separate saturation test checks
voice cleanup and priority handling at the voice limit.

The [recipe music](music/ricettario.md) and [rival music](music/rivali.md) tables
document the renders. The full score has 42 tracks. Listen to the samples and the
fallback, a repeat boundary, a service with layered weapons and the handoff into a
boss. Numerical checks alone cannot tell whether an ingredient cue reads over a busy mix.
