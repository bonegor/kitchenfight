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

The closing piece plays when you have won all 20 full dishes. Returning players with a completed
fourteen-dish tour keep their invitation. You can
replay the scene from **Ricettario → Record** and save a postcard with your own totals.

## Listening

Select **Music** on the title screen. **Recipes** has all 24 dish themes.
**Rivals** has 35 tracks. **Classics** includes all ten arrangements, two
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

This writes all 68 pieces to `dist-album/complete/` with one master playlist and five
individual playlists. The first volume is the album above. [I rivali](rivali.md) adds
nineteen battle tracks. *Cartoline d’Italia* collects the eight remaining arrangements.
[Al caffè con Nonna and Un altro bis!](bis.md) add ten more recipes and sixteen rivals.
No piece appears on two volumes. Choose `--rivals`, `--classics`, `--caffe` or `--bis`
instead of `--all` for one of the other records. Add `--sleeve-only` to print the jackets without rendering audio.

The game and album use the same [recording code](../../src/audio/recording.ts), with triangular
dither and a 2.5-second cosine fade into the repeat on looping pieces. Pressing **Save WAV** in the game keeps
the uncompressed audio at the game renderer’s sample rate.

[Instrument sources](../credits/music-samples.md) · [Illustrations and prompts](../credits/illustration.md) ·
[Menu arrangement](menu.md) · [Naples arrangement](streets.md) · [Defeat cue](gameover.md)

## Listening and render checks

The game has 58 original pieces and 10 arrangements. All 68 compiled and rendered
without timing or range warnings. We measured the sampled and fallback mixes separately.
The five volumes run for 81 minutes and 6 seconds. After decoding, the 68 MP3s
measured −16.8 to −15.7 LUFS integrated with a maximum true peak of −1.3 dBTP.

The numbers below come from the game renderer. Time is one pass to the nearest second.
Levels describe the loop body, or the whole cue for a one-shot. The fourth and fifth
columns are the sampled 48 kHz mix and the synthesised 44.1 kHz mix in LUFS. Peak is the
sampled file’s sample peak. Seam is the mismatch between the two sides of the sampled
loop, measured in dBFS. The renderer compares matching tails before the repeat.

| Track | Time | Note events | Sampled | Synth | Peak dBFS | Seam dBFS |
|---|---:|---:|---:|---:|---:|---:|
| `pomodoro` | 1:29 | 2,960 | -16.4 | -16.2 | -2.30 | -150.5 |
| `romano` | 1:37 | 3,019 | -16.4 | -16.7 | -2.34 | -150.5 |
| `alfredo` | 1:44 | 1,302 | -16.4 | -16.0 | -3.31 | -150.5 |
| `amatriciana` | 1:27 | 2,481 | -16.4 | -15.5 | -4.01 | -150.5 |
| `cacioepepe` | 1:34 | 1,972 | -16.4 | -17.2 | -3.97 | -150.5 |
| `margherita` | 1:34 | 1,785 | -16.4 | -16.7 | -3.55 | -144.5 |
| `marinara` | 1:39 | 1,855 | -16.4 | -16.4 | -1.80 | -144.5 |
| `diavola` | 1:21 | 2,333 | -16.3 | -15.8 | -1.58 | -150.5 |
| `ragu` | 1:33 | 2,039 | -16.4 | -16.4 | -1.98 | -144.5 |
| `pesto` | 1:35 | 2,466 | -16.3 | -15.6 | -3.49 | -150.5 |
| `mare` | 1:52 | 2,118 | -16.3 | -16.4 | -2.89 | -150.5 |
| `cannoli` | 1:33 | 1,823 | -16.3 | -16.2 | -2.75 | -150.5 |
| `panettone` | 1:35 | 1,748 | -16.4 | -16.6 | -4.68 | -125.9 |
| `dolci` | 1:29 | 1,705 | -16.3 | -15.7 | -1.99 | -150.5 |
| `tavola` | 1:33 | 1,779 | -16.3 | -16.1 | -2.79 | one-shot |
| `boss` | 0:49 | 2,358 | -16.4 | -16.5 | -2.83 | -150.5 |
| `b_microonde` | 1:03 | 1,460 | -16.4 | -16.7 | -3.62 | -150.5 |
| `b_ketchup` | 0:58 | 1,839 | -16.4 | -17.2 | -2.32 | -150.5 |
| `b_influencer` | 1:02 | 2,361 | -16.5 | -16.7 | -2.56 | -150.5 |
| `b_alfredo` | 1:10 | 1,764 | -16.4 | -15.9 | -4.08 | -150.5 |
| `b_panna` | 0:55 | 1,290 | -16.4 | -17.3 | -3.70 | -150.5 |
| `b_aglio` | 1:00 | 2,302 | -16.5 | -15.9 | -4.02 | -150.5 |
| `b_burro` | 0:59 | 1,917 | -16.4 | -16.9 | -3.75 | -150.5 |
| `b_deepdish` | 1:08 | 1,666 | -16.4 | -16.7 | -1.26 | -144.5 |
| `b_ananas` | 1:09 | 2,083 | -16.4 | -16.3 | -2.37 | -150.5 |
| `b_campanile` | 1:06 | 1,269 | -16.3 | -15.6 | -2.22 | -144.5 |
| `b_grattugiato` | 1:05 | 1,772 | -16.5 | -16.1 | -3.17 | -150.5 |
| `b_pepperoni` | 1:00 | 2,461 | -16.4 | -16.4 | -2.26 | -150.5 |
| `b_bolognese` | 1:04 | 1,453 | -16.5 | -16.7 | -2.80 | -150.5 |
| `b_frullatore` | 1:04 | 2,440 | -16.4 | -16.8 | -2.13 | -150.5 |
| `b_cannolo` | 1:04 | 2,602 | -16.5 | -17.2 | -2.40 | -150.5 |
| `b_panettone` | 1:09 | 1,507 | -16.4 | -16.7 | -2.94 | -144.5 |
| `b_inzuppone` | 1:14 | 2,473 | -16.3 | -15.7 | -4.62 | -150.5 |
| `finalboss` | 1:06 | 2,523 | -16.4 | -15.9 | -1.67 | -130.1 |
| `title` | 1:09 | 3,264 | -16.3 | -16.2 | -2.54 | -150.5 |
| `menu` | 1:02 | 706 | -16.4 | -16.8 | -2.12 | -150.5 |
| `kitchen` | 1:32 | 1,684 | -16.4 | -16.4 | -2.63 | -150.5 |
| `trattoria` | 1:31 | 2,580 | -16.4 | -16.5 | -2.79 | -150.5 |
| `streets` | 1:30 | 4,852 | -16.4 | -16.3 | -2.79 | -150.5 |
| `foodcourt` | 1:29 | 1,881 | -16.4 | -16.4 | -4.03 | -150.5 |
| `victory` | 0:41 | 903 | -16.4 | -16.7 | -2.67 | -150.5 |
| `gameover` | 0:14 | 70 | -16.4 | -15.8 | -3.97 | one-shot |
| `caprese` | 1:18 | 2,173 | -16.4 | -16.7 | -2.88 | -150.5 |
| `gricia` | 1:43 | 2,651 | -16.3 | -16.3 | -2.01 | -150.5 |
| `saltimbocca` | 1:10 | 3,230 | -16.4 | -16.5 | -2.65 | -150.5 |
| `lasagne` | 1:21 | 1,953 | -16.3 | -16.4 | -2.42 | -150.5 |
| `norma` | 2:02 | 2,582 | -16.4 | -15.9 | -2.57 | -150.5 |
| `risotto` | 1:44 | 2,334 | -16.4 | -16.2 | -1.66 | -150.5 |
| `affogato` | 1:21 | 2,068 | -16.5 | -16.8 | -2.50 | -150.5 |
| `granita` | 1:05 | 2,031 | -16.5 | -16.4 | -3.23 | -150.5 |
| `zabaione` | 1:13 | 2,073 | -16.3 | -16.3 | -3.48 | -150.5 |
| `baci` | 1:22 | 1,807 | -16.4 | -16.4 | -2.05 | -150.5 |
| `b_cipolla` | 0:41 | 1,544 | -16.4 | -15.8 | -4.23 | -150.5 |
| `b_avocado` | 0:53 | 1,161 | -16.4 | -16.0 | -3.39 | -144.5 |
| `b_glassa` | 0:55 | 1,192 | -16.3 | -15.8 | -2.98 | -150.5 |
| `b_bacon` | 1:10 | 1,617 | -16.4 | -16.2 | -1.86 | -150.5 |
| `b_pollo` | 1:09 | 1,206 | -16.4 | -17.9 | -2.74 | -150.5 |
| `b_zucchina` | 0:53 | 1,168 | -16.4 | -17.4 | -3.23 | -150.5 |
| `b_bocconcino` | 1:02 | 1,163 | -16.4 | -17.5 | -2.75 | -150.5 |
| `b_ricotta_fresca` | 0:48 | 1,180 | -16.4 | -16.7 | -3.87 | -150.5 |
| `b_polpetta` | 0:37 | 1,708 | -16.4 | -16.4 | -3.01 | -150.5 |
| `b_piselli` | 0:41 | 1,256 | -16.4 | -17.0 | -3.69 | -150.5 |
| `b_funghi` | 0:55 | 1,071 | -16.4 | -15.0 | -3.82 | -150.5 |
| `b_curcuma` | 0:55 | 1,574 | -16.4 | -15.9 | -2.86 | -150.5 |
| `b_nocciola` | 0:47 | 1,502 | -16.4 | -17.5 | -2.34 | -150.5 |
| `b_limoncello` | 0:46 | 1,803 | -16.4 | -16.5 | -2.35 | -150.5 |
| `b_albume` | 0:51 | 1,073 | -16.4 | -16.6 | -3.20 | -150.5 |
| `b_spalma` | 0:56 | 1,068 | -16.4 | -16.1 | -2.42 | -150.5 |

To repeat these checks, render the complete game score twice. The first command also
renders channels individually to check the balance.

```sh
node scripts/music/render-song.mjs --all dist-album/measure --sr 48000
node scripts/music/render-song.mjs --all dist-album/fallback --sr 44100 --synth --no-channels
```
