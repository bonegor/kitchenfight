# Kitchen Fight! · Difendi la Tradizione!

[**Play in your browser**](https://bonegor.github.io/kitchenfight/) · [**Download the offline game (ZIP)**](https://bonegor.github.io/kitchenfight/Kitchen-Fight.zip) · [**Read the cookbook (PDF)**](https://bonegor.github.io/kitchenfight/Kitchen-Fight-Ricettario.pdf) · [Build from source](#build-and-test)

[![Play Kitchen Fight! Chef Enzo defends a plate of spaghetti from a bottle of ketchup by the Bay of Naples](docs/screenshots/title.jpg)](https://bonegor.github.io/kitchenfight/)

The table is booked. The pasta is nearly ready. Someone has brought ketchup.

Steer an Italian chef through a crowded kitchen. Your weapons fire automatically. Each of the **14 dishes** has a recipe to follow and opponents drawn from the ingredients, shortcuts and techniques that can change that particular dish. In Carbonara, dodge the cream and collect the yolks. In Tiramisù, face a Count whose biscuits have spent far too long in the coffee.

The recipes describe the versions served in this kitchen. The joke is on the intruders. Family and regional variations are welcome at the table.

## Play

[Open the game](https://bonegor.github.io/kitchenfight/) on your phone or computer. For a quick first round, choose **Gioca!**, pick a chef and select **Tasting** on the menu.

To play offline, [download the ZIP](https://bonegor.github.io/kitchenfight/Kitchen-Fight.zip), extract it and open `kitchenfight.html` in a desktop browser. It includes all the art, fonts, music and sounds. The cookbook and credits are in the same folder. If you cloned this repository, open [`play/kitchenfight.html`](play/kitchenfight.html) directly.

| Pick a service | What happens |
| --- | --- |
| **Full service** | Bosses arrive at 5, 10 and 15 minutes. Defeat the last one to win. Complete the recipe for a star on the menu. Earn coins, chefs, discoveries, medals and more dishes. |
| **Assaggio · Tasting** | Try any of the 14 dishes from the start. The first ingredient arrives at six seconds and the final boss at three minutes. Keep your coins. Campaign progress stays separate. |
| **Free practice** | Open **Il Ricettario → Armi → Try it**. Compare a weapon at level one, at its maximum and after evolution against harmless opponents. Practice never writes to the save. |

<p>
  <img src="docs/screenshots/menu.jpg" width="49%" alt="Choose a recipe and switch between Full service and Tasting">
  <img src="docs/screenshots/carbonara.jpg" width="49%" alt="Enzo collects egg yolks in the Carbonara kitchen">
  <img src="docs/screenshots/vongole.jpg" width="49%" alt="Sofia sends out a Servizio wave by the sea">
  <img src="docs/screenshots/tiramisu.jpg" width="49%" alt="The Count arrives during Tiramisù service">
</p>

### A first service

1. Follow the green arrow to the next ingredient. A sound points towards it. Collect it for a permanent bonus during that run, some health and an illustrated cooking step.
2. Watch the plate fill as you defeat the dish’s intruders. **Servizio!** sends a wave through nearby enemies and clears incoming shots. Completing the dish restores your health and adds a bonus.
3. Pick up XP, choose upgrades and collect baskets from elites and bosses. Max out a weapon and take one level of its matching passive. The next basket can evolve it.
4. Read the red warning marks and step outside the landing areas. Red striped spills hurt. Gold spills slow you down. At half health each boss changes appearance and tactics.
5. Pause to check the method, the next pickup, enemy tactics or your build. After a run, inspect the damage report or visit **La Dispensa** for permanent upgrades.

Win a full service on all 14 dishes for the **Giro d’Italia** supper and a downloadable postcard. The Food Court is a separate bonus challenge.

### Controls

| Action | Keyboard | Gamepad | Mouse, pen or touch |
| --- | --- | --- | --- |
| Move | WASD or arrows | Left stick or D-pad | Drag on the playfield |
| Pick an upgrade | 1–4 or arrows and Enter | Select and press A | Click or tap a card |
| Reroll, skip, banish | R, X, B | X, Y, RB | Use the buttons below the cards |
| Pause | Esc or P | Start | Tap pause |
| Navigate, select, back | Arrows, Enter, Esc | Stick or D-pad, A, B | Click, tap or scroll |
| Compare practice levels | 1–3 or Space | A | Choose a rank |

**Settings** includes separate music, effects and voice levels, camera shake, flashes, damage numbers, speech bubbles and quality. Progress is local to your browser. Export a backup from **Settings → Save data** before moving the game to a different file, host or device.

<p>
  <img src="docs/screenshots/chefs.jpg" width="49%" alt="Seven playable chefs in La Brigata">
  <img src="docs/screenshots/levelup.jpg" width="49%" alt="A level-up choice with useful pairings">
  <img src="docs/screenshots/weapons.jpg" width="49%" alt="Weapon practice and the Cacio e Pepe evolution">
  <img src="docs/screenshots/margherita.jpg" width="49%" alt="The Pineapple King in his second phase">
</p>

## Cook and listen

**Il Ricettario** contains shopping quantities, preparation steps and linked references for every dish. **Watch steps** plays 79 short demonstrations across the menu. **Cook along** gives you checklists for ingredients and steps, plus a clean page to print. The [16-page cookbook](play/Kitchen-Fight-Ricettario.pdf) includes a linked index, illustrated recipe cards and a glossary.

**Il giradischi** plays 42 tracks. Choose a dish or rival in the book to hear its theme. The player can queue a selection, loop, seek and save a track as a stereo WAV. The full album export includes three volumes of MP3s, sleeve artwork, playlists and credits.

<p>
  <img src="docs/screenshots/recipe.jpg" width="49%" alt="The recipe, quantities and tasting for Tiramisù di Treviso">
  <img src="docs/screenshots/ricettario.jpg" width="49%" alt="The Ketchup Baron’s culinary and combat advice">
  <img src="docs/screenshots/alfredo.jpg" width="49%" alt="Nonna Pina serving Fettuccine Alfredo">
  <img src="docs/screenshots/foodcourt.jpg" width="49%" alt="Zia Concetta in the optional Food Court">
</p>

## Build and test

Use Node.js 22.12 or newer and npm. Run `npm ci`, then `npm run dev` and open the localhost URL Vite prints. For tests and exports, install the browser with `npx playwright install chromium`.

| Command | Output |
| --- | --- |
| `npm test` | TypeScript, content and combat checks, then browser tests for the campaign, touch controls, practice, music, saves and finale |
| `npm run build` | Web build in `dist/` |
| `npm run test:preview` | Play through the web build at the same path used by GitHub Pages |
| `npm run build:single` | Self-contained `dist-single/index.html` |
| `npm run build:play` | Refresh the checked-in offline game |
| `npm run test:offline` | Exercise that game under `file://` and fail on network requests |
| `npm run cookbook` | Rebuild the cookbook. First run `python -m pip install -r scripts/cookbook/requirements.txt`. |
| `npm run soundtrack -- --all` | Export the 42-track album using FFmpeg. Omit `--all` for the recipe themes and closing toast. |
| `/gallery.html?prefix=enemy.&zoom=2` | Inspect the live sprite gallery on the dev server |

See the [release checks](docs/QA.md) for cross-browser, balance, rendering and audio tests. The [GitHub Actions workflow](.github/workflows/ci.yml) tests the game and publishes successful builds of `main` to GitHub Pages.

## Inside the kitchen

- [Recipes](docs/RECIPES.md) and [research](docs/RESEARCH.md) give the background. [Recipes](src/game/recipes.ts), [kitchen instructions](src/game/batches.ts), [waves](src/game/stages.ts) and [boss encounters](src/game/bosses/encounters.ts) are the live data.
- The [simulation](src/game/run.ts) uses spatial hashing and object pools. The [renderer](src/game/render.ts) layers floor lighting, shadows, attack warnings, animated actors and particles. [Design notes](docs/DESIGN.md) describe the systems.
- [Gameplay sprites](src/gfx/art) and [cooking demonstrations](src/gfx/cooking) are drawn in TypeScript. The [art guide](docs/ART_GUIDE.md) covers the painter. The [illustration credits](docs/credits/illustration.md) list the painted menus, portraits, dishes, record sleeves and their prompts.
- The [audio engine](src/audio) sequences the score in a worker. It combines recorded instruments with synthesized fallbacks, 83 sound effects and 26 character voices. [Music notes](docs/MUSIC.md) cover the instruments and arrangements.

![Il giradischi showing the soundtrack and its illustrated record sleeve](docs/screenshots/jukebox.jpg)

## Credits

The original repository credits Claude (Anthropic) for the initial design, implementation, art, arrangements and research. The expanded game, original scores, new gameplay art, interface, audio work and tests were developed with OpenAI Codex. The illustrated key art and atlas sheets were made with OpenAI ImageGen. Lobster, Lilita One and Playfair Display use the SIL Open Font License.

The 32 new pieces include [14 dish themes and a closing toast](docs/music/ricettario.md) and [17 character pieces](docs/music/rivali.md). The ten classical arrangements draw on these works.

| Cue | Work |
| --- | --- |
| Title | *Funiculì, Funiculà*, Luigi Denza (1880) |
| Menus | *Santa Lucia*, Teodoro Cottrau (1849) |
| La Cucina | Anvil Chorus from *Il trovatore*, Giuseppe Verdi (1853) |
| La Trattoria | Brindisi from *La traviata*, Giuseppe Verdi (1853) |
| I Vicoli di Napoli | *La danza*, Gioachino Rossini (1835), and the traditional Tarantella Napoletana |
| Food Court | *Torna a Surriento*, Ernesto De Curtis (1902) |
| Lo Scatolone | Galop from the *William Tell* overture, Gioachino Rossini (1829) |
| Food Court finale | *Dies irae* from *Messa da Requiem*, Giuseppe Verdi (1874) |
| Victory | Triumphal March from *Aida*, Giuseppe Verdi (1871) |
| Game over | “Vesti la giubba” from *Pagliacci*, Ruggero Leoncavallo (1892) |

**Recorded instruments** (edited: trimmed, pitched, looped, level-matched, re-encoded as MP3; details in
[docs/credits/music-samples.md](docs/credits/music-samples.md)):
- Accordion: "Button Accordion HN", FreePats project (Hohner accordion recorded by Jeff Stauffer; bank by michael02022), CC0 1.0.
- The mandolin uses an [original paired-string model](scripts/audio/mandolino.py) with two dynamics and distinct up- and downstrokes.
- Piano, nylon and steel guitar: "Meta Open Sound" by Meta (Creative Audio team), CC0 1.0.
- Orchestra (strings, brass, woodwinds, chorus, organ, harp, mallets, timpani, tam-tam, suspended-cymbal roll):
  "Sonatina Symphonic Orchestra" by Mattias Westlund and Peter Eastman, CC Sampling Plus 1.0; horn section sustains by
  Mattias Westlund, CC BY-SA 3.0; pipe organ "St. Stephen's Anglican" by Nicholas Appleton, CC Sampling Plus 1.0; celesta
  by stamperadam (freesound.org), CC0 1.0; the cymbal roll is from SSO, whose README lists "davidjwoll cymbal rolls"
  (freesound.org) among its sources, CC Sampling Plus 1.0.
- Harpsichord and percussion (tambourine, snare, clash cymbals, suspended-cymbal strokes, bass drums, triangle, shaker,
  brake drum, anvil, slapstick, woodblock, vibraslap, flexatone, claves, ratchet, toy whistle): "Versilian Community
  Sample Library" by Versilian Studios, CC0 1.0.
- Castanets: "World Percussion", FreePats project, CC0 1.0.
- Orchestra hit: "Musyng Kite" soundfont via midi-js-soundfonts (Benjamin Gleitzman), CC BY-SA 3.0.
- The edited files under CC BY-SA 3.0 (`src/audio/assets/inst/horns`, `src/audio/assets/inst/orchhit`) are shared under the same license.

**Sound effects** are recordings (and a few synthesized layers) from these collections, edited and mixed for
this game; details per sound in [docs/credits/sfx.md](docs/credits/sfx.md):
- "Oculus Audio Pack 01" by Oculus VR, LLC (https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Files renamed to the UCS naming convention; OGG previews transcoded from the original WAVs. Modified: trimmed, re-pitched, filtered, layered and re-encoded as MP3.
- Sonatina Symphonic Orchestra by Mattias Westlund (https://github.com/peastman/sso), licensed under CC Sampling Plus 1.0 (https://creativecommons.org/licenses/sampling+/1.0/). Modified: trimmed, re-pitched, filtered, layered and re-encoded as MP3.
- The menu confirmation, level-up and basket fanfares use the same paired-string model as the soundtrack.
- VCSL (Versilian Community Sample Library) by Versilian Studios (https://github.com/sgossner/VCSL), CC0 1.0.
- FreePats World Percussion by Xavimart, Gonzalo and Roberto (http://freepats.zenvoid.org/), CC0 1.0.
- SFX Kit by Wyzowl (https://huggingface.co/datasets/wyzowl/sfx-kit), CC0 1.0.

### Sample licences

Keep the attribution and licence files with any redistribution. Review [the instrument-by-instrument notices](docs/credits/music-samples.md) before sharing samples separately or planning a commercial release. In particular, the inherited Sonatina material includes CC Sampling Plus 1.0 sources. The horn section and orchestra hit retain CC BY-SA 3.0.

No pineapples were harmed. Several were deeply offended.
