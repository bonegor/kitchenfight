# La musica in cucina

**Fourteen recipe themes and a closing toast · 23 minutes and 35 seconds**

The score lives in [the song files](../../src/audio/songs). At the start of a service you hear
the theme for the recipe on your plate. The first two bosses interrupt the music with a battle cue.
After the fight, the next piece in the [dish’s three-part playlist](../../src/game/stages.ts)
takes over. A tasting goes straight from the first piece to the final boss.

## Lato A

**01 · [Sugo in fuga](../../src/audio/songs/pomodoro.ts)**<br>
Pomodoro · 6/8 · 1:29<br>
The mandolin launches a tarantella. A kitchen percussion break leaves room for the returning pickup.

**02 · [Fuori dal fuoco](../../src/audio/songs/romano.ts)**<br>
Carbonara · 2/4 · 1:37<br>
Two falling thirds call the cook away from the heat. The bassoon tries to take over from the clarinet.

**03 · [Nastro di seta](../../src/audio/songs/alfredo.ts)**<br>
Alfredo · 3/4 · 1:44<br>
The cello unrolls the tune. Violin and flute lift it into a chamber waltz, with a detour into G minor.

**04 · [La padella rossa](../../src/audio/songs/amatriciana.ts)**<br>
Amatriciana · 6/8 · 1:27<br>
A hot pan starts the dance. Oboe, accordion and trumpet take turns skipping over the beat.

**05 · [Tre grani di pepe](../../src/audio/songs/cacioepepe.ts)**<br>
Cacio e pepe · 5/8 · 1:34<br>
The five eighth notes divide into three plus two. In the middle they turn the other way, like the pepper mill.

**06 · [Sotto il Vesuvio](../../src/audio/songs/margherita.ts)**<br>
Margherita · 4/4 · 1:34<br>
A street parade follows a brass call up into the high woodwinds, then steps aside for a mandolin trio.

**07 · [Origano al sole](../../src/audio/songs/marinara.ts)**<br>
Marinara · 4/4 · 1:39<br>
Listen for two guitars trading groups of three, three and two over an open E string.

## Lato B

**08 · [Rosso vivo](../../src/audio/songs/diavola.ts)**<br>
Diavola · 2/4 · 1:21<br>
The dry accordion plays the part of a bandoneon. The violin smooths out its sharp tango accents.

**09 · [Quattro ore a Bologna](../../src/audio/songs/ragu.ts)**<br>
Ragù · 4/4 · 1:33<br>
The bass counts out the cooking time. Clarinet, vibraphone and a late-arriving violin each play a chorus.

**10 · [Verde mortaio](../../src/audio/songs/pesto.ts)**<br>
Pesto · 6/8 · 1:35<br>
The pestle sounds twice while the mortar answers three times. The winds exchange the rhythms.

**11 · [Vento di mare](../../src/audio/songs/mare.ts)**<br>
Vongole · 12/8 · 1:52<br>
The boat rocks in four dotted beats. The flute phrases across them in threes, with a rising cello line.

**12 · [Festa di ricotta](../../src/audio/songs/cannoli.ts)**<br>
Cannoli · 6/8 · 1:33<br>
An opening Siciliana in F♯ minor gives way to an A-major dance. The cello remembers the first phrase.

**13 · [La notte dei canditi](../../src/audio/songs/panettone.ts)**<br>
Panettone · 4/4 · 1:35<br>
Four bell notes pass through the orchestra. A quiet choir, horn and celesta accompany the night scene.

**14 · [L’ultimo caffè](../../src/audio/songs/dolci.ts)**<br>
Tiramisù · 3/4 · 1:29<br>
The five notes of the café waltz return upside down in the left hand of the piano, like a reflection in a cup.

**15 · [A tavola!](../../src/audio/songs/tavola.ts)**<br>
Giro d’Italia · 6/8 · 1:33<br>
Nonna calls everyone to the table. The melody of the Tiramisù waltz slips between the beats,
then guitar brings back the Pomodoro tarantella. Listen for two glasses touching after the last chord.

The closing piece plays when you win your fourteenth different dish in full service. You can
replay the scene from **Ricettario → Record** and save a postcard with your own totals.

## Listening

Select **Music** on the title screen. **Recipes** has the fourteen dish themes.
**Rivals** has nineteen tracks. **Classics** includes all ten arrangements, two
of which also accompany bosses. **All** includes the closing toast.
Pick a record to hear its loop, or turn on **Play all** to play through the selected shelf.
Browsing another shelf leaves the current record playing. The player prepares the next cue near the end of the current
one. The timer follows the audio clock. It excludes the six seconds of overlapping audio that
keep reverb tails continuous. **Save WAV** produces a stereo recording of one pass and includes
the composer and instrument credits. It also works when a browser lacks Web Audio, using the
synthesised instruments.

## Making an album

With the project dependencies, Playwright Chromium and FFmpeg installed, run the following
from the repository root.

```sh
npm run soundtrack
```

[The album builder](../../scripts/music/album.mjs) writes the 15 originals to `dist-album/`
in menu order, ending with *A tavola!*. They are stereo MP3s at 48 kHz and 256 kb/s with ID3 cover art, titles,
credits and track numbers. It also creates a UTF-8 playlist, separate front and back jackets
and a credits file. An optional output directory can follow `npm run soundtrack --`.

```sh
npm run soundtrack -- --all
```

This writes the 42 pieces to `dist-album/complete/` with one master playlist and three
individual playlists. The first volume is the album above. [I rivali](rivali.md) adds
nineteen battle tracks. *Cartoline d’Italia* collects the eight remaining arrangements.
No piece appears on two volumes. Use `--rivals` or `--classics` instead of `--all` for one
of the other records. Add `--sleeve-only` to print the jackets without rendering audio.

The game and album use the same [recording code](../../src/audio/recording.ts), with triangular
dither and a 2.5-second cosine fade into the repeat on looping pieces. Pressing **Save WAV** in the game keeps
the uncompressed audio at the game renderer’s sample rate.

[Instrument sources](../credits/music-samples.md) · [Illustrations and prompts](../credits/illustration.md) ·
[Menu arrangement](menu.md) · [Naples arrangement](streets.md) · [Defeat cue](gameover.md)

## Listening and render checks

The game has 32 original pieces and 10 arrangements. All 42 played in Chromium and compiled
without timing or range warnings. The instrumental parts and the fallback mix were measured
separately. The three volumes run for 52 minutes and 49 seconds. After decoding, the
42 MP3s measured −17.0 to −15.9 LUFS integrated with a maximum true peak of −1.1 dBTP.

The numbers below come from the game renderer. Time is one pass to the nearest second.
Levels describe the loop body, or the whole cue for a one-shot. The fourth and fifth
columns are the sampled 48 kHz mix and the synthesised 44.1 kHz mix in LUFS. Peak is the
sampled file’s sample peak. Seam is the mismatch between the two sides of the sampled
loop, measured in dBFS. The renderer compares matching tails before the repeat.

| Track | Time | Note events | Sampled | Synth | Peak dBFS | Seam dBFS |
|---|---:|---:|---:|---:|---:|---:|
| `pomodoro` | 1:29 | 2,960 | -16.46 | -16.52 | -2.37 | -150.5 |
| `romano` | 1:37 | 3,019 | -16.48 | -16.06 | -2.20 | -150.5 |
| `alfredo` | 1:44 | 1,302 | -16.62 | -16.36 | -2.66 | -150.5 |
| `amatriciana` | 1:27 | 2,481 | -16.63 | -15.31 | -3.94 | -150.5 |
| `cacioepepe` | 1:34 | 1,972 | -16.48 | -16.46 | -4.53 | -150.5 |
| `margherita` | 1:34 | 1,785 | -16.34 | -16.51 | -2.79 | -144.5 |
| `marinara` | 1:39 | 1,855 | -16.67 | -16.70 | -1.81 | -144.5 |
| `diavola` | 1:21 | 2,333 | -16.32 | -15.81 | -2.05 | -150.5 |
| `ragu` | 1:33 | 2,039 | -16.15 | -16.21 | -2.66 | -144.5 |
| `pesto` | 1:35 | 2,466 | -16.39 | -15.40 | -2.45 | -144.5 |
| `mare` | 1:52 | 2,118 | -16.45 | -16.44 | -2.78 | -150.5 |
| `cannoli` | 1:33 | 1,823 | -16.42 | -16.59 | -2.62 | -150.5 |
| `panettone` | 1:35 | 1,748 | -16.46 | -16.55 | -3.71 | -144.5 |
| `dolci` | 1:29 | 1,705 | -16.51 | -16.48 | -2.29 | -150.5 |
| `tavola` | 1:33 | 1,779 | -16.48 | -16.34 | -4.07 | one-shot |
| `title` | 1:09 | 3,264 | -16.35 | -16.19 | -2.04 | -150.5 |
| `menu` | 1:02 | 706 | -16.90 | -17.22 | -2.60 | -144.5 |
| `kitchen` | 1:32 | 1,684 | -16.28 | -16.22 | -2.46 | -150.5 |
| `trattoria` | 1:31 | 2,580 | -16.46 | -16.55 | -2.70 | -150.5 |
| `streets` | 1:30 | 4,852 | -16.46 | -16.47 | -2.68 | -150.5 |
| `foodcourt` | 1:29 | 1,881 | -16.26 | -16.12 | -3.52 | -150.5 |
| `boss` | 0:49 | 2,358 | -16.36 | -16.47 | -2.81 | -150.5 |
| `b_microonde` | 1:03 | 1,460 | -16.68 | -16.72 | -3.28 | -150.5 |
| `b_ketchup` | 0:58 | 1,839 | -16.47 | -16.58 | -3.48 | -150.5 |
| `b_influencer` | 1:02 | 2,361 | -16.54 | -16.67 | -2.83 | -150.5 |
| `b_alfredo` | 1:10 | 1,764 | -16.71 | -15.88 | -3.85 | -150.5 |
| `b_panna` | 0:55 | 1,290 | -16.58 | -16.20 | -3.31 | -144.5 |
| `b_aglio` | 1:00 | 2,302 | -16.61 | -15.86 | -3.88 | -150.5 |
| `b_burro` | 0:59 | 1,917 | -16.32 | -16.93 | -3.73 | -150.5 |
| `b_deepdish` | 1:08 | 1,666 | -16.46 | -16.54 | -1.21 | -150.5 |
| `b_ananas` | 1:09 | 2,083 | -16.53 | -16.48 | -1.90 | -150.5 |
| `b_campanile` | 1:06 | 1,269 | -16.62 | -15.63 | -1.85 | -150.5 |
| `b_grattugiato` | 1:05 | 1,772 | -16.56 | -16.12 | -4.24 | -150.5 |
| `b_pepperoni` | 1:00 | 2,461 | -16.38 | -16.63 | -2.68 | -150.5 |
| `b_bolognese` | 1:04 | 1,453 | -16.51 | -16.72 | -2.70 | -150.5 |
| `b_frullatore` | 1:04 | 2,440 | -16.44 | -16.76 | -2.67 | -144.5 |
| `b_cannolo` | 1:04 | 2,602 | -16.40 | -16.26 | -2.78 | -150.5 |
| `b_panettone` | 1:09 | 1,507 | -16.42 | -16.43 | -3.41 | -150.5 |
| `b_inzuppone` | 1:14 | 2,473 | -16.63 | -16.07 | -4.09 | -144.5 |
| `finalboss` | 1:06 | 2,523 | -16.29 | -16.11 | -1.63 | -131.4 |
| `victory` | 0:41 | 903 | -16.59 | -16.92 | -2.29 | -150.5 |
| `gameover` | 0:14 | 70 | -16.34 | -15.84 | -1.43 | one-shot |

To repeat these checks, render the complete game score twice. The first command also
renders channels individually to check the balance.

```sh
node scripts/music/render-song.mjs --all dist-album/measure --sr 48000
node scripts/music/render-song.mjs --all dist-album/fallback --sr 44100 --synth --no-channels
```
