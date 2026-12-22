# Kitchen Fight! on itch.io

The [packager](../scripts/itch/package.py) builds local files. The [launch kit](../scripts/itch/kit.py)
adds the artwork, screenshots, trailer, store text and an offline guide with copy buttons.
No script uploads to itch.io. GitHub Pages has its own [deployment](QA.md#publishing).

## What to upload

Open **Start here.html** in the finished `dist-itch/` folder for the visual guide.
Upload individual files from that folder. Keep the browser ZIP intact.
For a portable copy of everything, `npm run kit:itch -- --bundle` also creates
`Kitchen-Fight-2.0.0-Launch-Kit.zip` at the top level. Extract this outer archive
on the computer you use to edit the itch.io page.

| File | Where it goes |
| --- | --- |
| `uploads/Kitchen-Fight-HTML5.zip` | Select **HTML** as the project kind. Mark this ZIP as the game that runs in the browser. |
| `uploads/Kitchen-Fight-Offline.zip` | Separate download with the standalone browser game, instructions, book and credits. Leave native executable platform flags empty. |
| `pdf/Kitchen-Fight-Ricettario.pdf` | Illustrated cookbook for people who only need the book. |
| `uploads/Kitchen-Fight-Soundtrack.zip` | Soundtrack download with all five volumes and playlists. |
| `page/Cover-1260x1000.jpg` | Listing cover. A smaller 630 × 500 copy is provided too. |
| `page/Cover-630x500.gif` | Optional animated cover with rising steam. |
| `page/screenshots/` | Five 1920 × 1080 screenshots in the suggested order. |
| `page/Pineapple-King.gif` | Optional gameplay loop for the first screenshot slot. |
| `page/Banner-1920x636.jpg` | Wide page banner. |
| `page/Social-1200x630.jpg` | Social preview, also used for links to GitHub Pages. |
| `page/Logo.png` | Transparent title lettering. |
| `page/Player-1920x1080.jpg` | Background for Click to play. The centre is left open for the button. |
| `page/Background-tile.png` | Optional repeating background. |
| `page/Kitchen-Fight-Trailer.mp4` | Local 1080p60 video. If you choose to host the trailer, use its video URL on the project page. |
| `page/Kitchen-Fight-Trailer.en.srt` | English captions for the hosted video. The offline guide includes the same captions. |
| `page/Trailer-transcript.txt` | Timed description of the trailer. |
| `page/Store-copy.txt`, `page/Description.html` | Listing fields in plain text and the formatted body. The guide can copy the body into a rich text editor. |
| `page/Launch-post.txt` | Optional launch announcement for the devlog. Use it when the public page and all three downloads are live. |
| `SHA256SUMS` | Local integrity check for the finished files. |

Choose **Game**, **Action**, **Released**, **English** and keep visibility at
**Draft** for review. Try an in-page 960 × 540 player with Click to play, fullscreen
and mobile support enabled. Leave scrollbars off. The game adapts to larger screens
and both orientations. The first interaction in the game starts audio. Review the
[HTML5 upload guide](https://itch.io/docs/creators/html5),
[project setup](https://itch.io/docs/creators/getting-started) and
[listing guidelines](https://itch.io/docs/creators/quality-guidelines).

For [generative AI disclosure](https://itch.io/t/4309690/generative-ai-disclosure-tagging),
choose Yes and include graphics, sound, text and dialogue, and code. OpenAI ImageGen
made the illustrations. AI-assisted development includes the code, recipe text, scores
and sound design. The action sprites and step demonstrations are drawn in code.
The music uses the game’s sequencer, sampled instruments and synthesis. Voices use
synthesised syllables. Keep the [illustration](credits/illustration.md),
[instrument](credits/music-samples.md) and [sound effect](credits/sfx.md) credits.

The suggested copy describes all three downloads. Adjust it if you omit any of them.
Choose the page URL, payment options, comments and visibility in your own account.
Preview the draft on desktop and a phone. Check audio, pause, rotation, saves, one
dessert and the downloads on the real host. Browser storage is tied to the origin.
Transfer progress between sites and the offline game using **Settings → Save data**.

## Rebuild the release

The complete kit needs Node.js 22.12 or later, Python 3.11 or later, FFmpeg and
ffprobe on PATH. Use a build of FFmpeg with libx264 and libx264rgb. Install
dependencies in a clean checkout and use a Python environment for the cookbook.

```sh
npm ci
npx playwright install chromium firefox webkit
python -m pip install -r scripts/cookbook/requirements.txt
npm test
npm run cookbook
npm run build
npm run build:play
npm run soundtrack -- --all
npm run pack:itch -- dist-itch --album dist-album/complete
npm run test:itch -- --greeting
npm run test:itch -- --browser=firefox
npm run test:itch -- --browser=webkit
npm run art:itch
```

If you change the social artwork, copy `dist-itch/page/Social-1200x630.jpg`
to `docs/screenshots/share.jpg` for the Pages build.

For just the two game ZIPs and cookbook, run `npm run pack:itch` after both builds.
The checked-in cookbook can be used unchanged. Pack the browser game **before**
running `python scripts/package-pages.py`, which adds canonical and social links
specific to GitHub Pages. The browser package uses relative URLs and checks the
archive size, paths, files and CRCs. The [embed test](../scripts/itch/test.mjs)
extracts that exact archive under a nested URL on a second origin, checks assets,
plays with keyboard and touch, and exercises save export with storage unavailable.

## Capture footage and finish the kit

Start the local game in a separate terminal. Keep this server running for the
three capture commands.

```sh
npx vite --port 5175 --strictPort --config scripts/vite.agent.config.ts
```

Then run the following from the project root.

```sh
npm run stills:itch
npm run trailer:itch
npm run loops:itch
npm run kit:itch -- --bundle
npm run test:kit
```

The [stills](../scripts/readme-shots.mjs) and [trailer](../scripts/itch/trailer.mjs)
use the game’s renderer, real menus and seeded encounters in a fresh browser.
The trailer captures 2,490 frames. Allow several GB of temporary space for the
lossless clips in `dist-check/itch/cuts`. The [mix](../scripts/itch/dub.mjs)
combines the [trailer score](../scripts/itch/trailer.ts) and effects timed from
the game. The [edit](../scripts/itch/reel.mjs) checks each clip, encodes H.264
and AAC, verifies frame counts and audio duration and decodes the final file.
The [GIFs](../scripts/itch/loops.mjs) use the 630 × 500 cover and a separate
in-game capture with screen flashes off. The encoder checks their frame counts,
duration and size. Both are under 3 MB. Open the optional preview in the launch
guide to see them in motion.
The [kit test](../scripts/itch/test-kit.mjs) verifies checksums, links, screenshots,
copy fields, captions and five viewport sizes offline. To require an additional
H.264 playback check, set `KF_CHROME=chrome` or `KF_CHROME=msedge` when running
it on a computer with that browser installed.

To redo a single scene, run `node scripts/itch/trailer.mjs --film pizza` with
its scene name, then `node scripts/itch/dub.mjs`, `node scripts/itch/reel.mjs`
and `npm run kit:itch -- --bundle`. For a quicker visual review without full capture, omit
`--film`. The finished guide links only the release files, so the build and
capture directories can stay outside the kit.
