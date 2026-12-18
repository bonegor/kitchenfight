# `menu` — "Santa Lucia" (barcarolle at dusk)

A Neapolitan barcarolle for the character, dish, pantry and recipe menus. A harp opens on
G7. The mandolin plays the first verse in single strokes, saving tremolo for notes lasting
at least 3½ eighths. The pick pressure rises and falls in a shallow arc over each roll. A
clarinet takes the repeat while the mandolin answers in the gaps. The refrain passes from
mandolin to violin. A bass walk into the opening harp figure closes the 61.875 s loop.

[Score and orchestration](../../src/audio/songs/menu.ts) · [Tremolo](../../src/audio/sequencer.ts)

## Current recording

The original paired-string mandolin brought the repeated notes too far forward. The new
mix brings the guitar to within 4.7 LU of the mandolin, up from a 10.1 LU gap. The verse
and refrain retain the original melody and durations. The new answer descends through a
G7 and a C triad, responds to the D minor phrase, and leaves room for the harp pickup.
The final mix was auditioned through the loop point. The 48 kHz renderer reports 706
events and no warnings in either playback mode.

| Render | Integrated | Sample peak | Soft clipping | Loop mismatch |
| --- | ---: | ---: | ---: | ---: |
| Sample bank | −16.90 LUFS | −2.60 dBFS | 0.00080% | −144.49 dBFS |
| Synth fallback | −17.20 LUFS | −2.73 dBFS | 0.00061% | −150.51 dBFS |

Run `node scripts/music/render-song.mjs menu menu.wav --json` to reproduce the measurements.
The 67.875 s file includes six seconds of overlapping material for the loop. The game plays
each bar once per pass.

## Earlier arrangement notes

The original transcription notes and reference measurements below predate the new mandolin,
clarinet verse and revised mix. The measurements above supersede the earlier mix notes.

**It replaces "'O sole mio"** (Eduardo di Capua, 1898), which the menus played until this version.
An Italian court reportedly recognised Alfredo Mazzucchi (1878–1972) as co-composer of that music,
which would keep it protected in life + 70 countries (Italy, the EU) until the end of 2042: it could
not go into a release. The instrumentation, the channel gains, the reverb and the loudness target
are those of that arrangement, so the menus sound like the same band playing another song.

## The piece

| | |
|---|---|
| Piece | "Santa Lucia", canzone napoletana, a barcarolle ("Sul mare luccica l'astro d'argento…", refrain "Venite all'agile barchetta mia! Santa Lucia!") |
| Composer | Teodoro Cottrau (1827–1879), music. Words in Neapolitan by Michele Zezza ("Lo varcaiuolo de Santa Lucia") and in Italian by Enrico Cossovich (1822–1911), not used |
| Year | 1849 (Naples) |
| Status | Public domain everywhere: published in 1849, and the composer died in 1879, so every life + 70 (and life + 100) term ended long ago. The article used as the reference also mentions Theo Marzials (1850–1920), an English translator sometimes credited with the tune: his term has ended too. Only the melody is used. The reference transcription is not committed. |

## How the game plays it

`src/ui/ui.ts` calls `audio.playMusic('menu')` on the chef select, the shop and the collection
("Il Ricettario"). The stage select does not change the music, so the track keeps playing there, and
moving between these screens never restarts it (`playMusic` with the current id continues).
`src/main.ts` preloads it with `title` at boot. Players can sit in these screens for minutes, so
the loop is gentle, without percussion, has four textures, and never stops on a final cadence:
every pass runs through the G7 turnaround into the next verse.

## Reference and melody proof

Reference (grade B− in [`REFERENCES.md`](REFERENCES.md): a single source): the melody in the
`<score>` block of the Italian Wikipedia's article "Santa Lucia (brano musicale)", a LilyPond
excerpt in B♭ major, 3/4, with the Italian and Neapolitan words under it. It was copied by hand
to ABC (`itwiki_santalucia.abc`: `\relative c'`, `\language "deutsch"`, so `b` = B♭, `es` = E♭,
`e` = E♮). **Verse bars 1–8** and **refrain bars 9–16** (both under repeat signs; bars 15–16 are
the first ending, **17–18 the second**). It agrees with the tune as it is generally sung; no second
machine-readable source was found (John Chambers' tune finder and Mutopia have none, the English
Wikipedia's article has no score).

```bash
PY=…/python                                  # Python with music21
REF=…/itwiki_santalucia.abc
$PY scripts/music/abc2notes.py $REF --text   # bars
```

| Theme | Command | Result |
|---|---|---|
| Verse "Sul mare luccica" (mandolin) | `$PY scripts/music/compare.py --abc $REF --ref-bars 1-8 --song menu --channel mand --section verse` | **PASS** 100.0 % pitch (23/23), 100.0 % rhythm, no broken bar |
| The verse's repeat (mandolin) | `… --ref-bars 1-8 --song menu --channel mand --section verse2` | **PASS** 100.0 % (23/23), 100.0 % |
| Refrain "Venite all'agile… Santa Lucia!", first ending (mandolin) | `… --ref-bars 9-16 --song menu --channel mand --section chorus` | **PASS** 100.0 % (26/26), 100.0 % |
| The refrain's repeat, second ending (violin) | `… --ref-bars 9-14,17-18 --song menu --channel vln --section chorus2` | **PASS** 100.0 % (26/26), 100.0 % |

compare.py finds "candidate = reference + 2 semitones" (C major against B♭) and "1 candidate beat
= 1 reference quarter". No `--allow-bars` or `--resync`, and no stated liberty in the notes.

**Articulation of the repeated notes.** The tune repeats a note across a syllable or a bar line:
"Sul ma-" and "l'a-stro" (ref bars 1 and 3), "l'on-da | pro-" (6 into 7), "ven-to" into the
repeat (8), "bar-chet-ta | mi-a" (10 into 11) and the D held before the first "Santa Lucia"
cadence (14 into 15). In tremolo two such notes would run together as one, so the first is
written `G4~:1.75 r:0.25` (a sixteenth's lift; `~` keeps the shortened note in tremolo), as a
mandolinist lifts and re-strikes. compare.py counts this as articulation: the scores above are
with the lifts. The lifts have not been measured on a solo render, as the old arrangement's were.

Other liberties: a few phrasing velocities (`@`) on the mandolin; the repeat signs are played as
written, with the verse's repeat a little fuller.

## Tempo, meter and key

- **Meter and tempo.** The song is printed in 3/8 and, as in the reference, in 3/4. One bar of the
  song file is one bar of the reference; one step is its eighth note (`stepsPerBeat: 2`,
  `barSteps: 6`). At **♩ = 96** (`bpm: 96`) a bar lasts 1.875 s: the reference's own mark is
  ♩ = 90, and the old menu track's bar was 1.5 s. Intro + verse + repeat + refrain + varied
  refrain take 33 bars, 61.9 s.
- **Tremolo rate.** The engine re-plucks tremolo notes `round(13.5 × step)` times per step. With
  this step (0.3125 s) that is 4 strokes per step = 12.8 Hz, a relaxed serenade tremolo (the old
  track's was 13.3 Hz). Tremolo starts at a quarter note (`tremMin: 2`, 0.625 s); eighths are
  single strokes.
- **Key: C major**, a tone above the reference. The verse lies D4–C5 and the refrain E4–E5, the
  mandolin's singing middle register and the range the old track's verse used; in B♭ the verse
  would go down to C4. The violin restatement lies E4–E5.

## Form

1 bar = 1.875 s. Song bars are counted from the start of the form; the reference bars are in brackets.

| Section | Song bars | Time | Ref. bars | Lead | Texture |
|---|---|---|---|---|---|
| `intro` | 1 | 0.0–1.9 s | — | harp | rolled G7 harp arpeggio G3→F5, bass G–B. It opens the track, and on every later pass it is the turnaround from the refrain's final C into the verse |
| `verse` | 2–9 | 1.9–16.9 s | 1–8 | mandolin (tremolo on ♩ and longer) | nylon guitar rocking up and back in eighths after the bass note, upright bass (the bar's root, then its fifth or third on the last beat) |
| `verse2` | 10–17 | 16.9–31.9 s | 1–8 | mandolin, a little fuller | the same, with soft sustained accordion chords; harp glissando G3→G5 on the last beat and a half into the refrain |
| `chorus` | 18–25 | 31.9–46.9 s | 9–16 | mandolin | guitar (now with its own low note on the downbeat, voiced from D3 up), bass, light strings pad (A3–G4); the harp lands the glissando with a rolled C chord, rolls another under "San-ta Lu-", and a C4→C6 glissando leads into the second refrain over the tune's rest |
| `chorus2` | 26–33 | 46.9–61.9 s | 9–14, 17–18 | violin | mandolin second voice (tremolo; sixths and thirds below, resting while the violin runs down the arpeggio of "San-ta Lu-"), harp arpeggios on fixed shapes (a sweep up and back per bar, ringing), accordion after-beats on 2 and 3, strings pad very soft. The last bar's bass walks C–B–A down to the turnaround's G |

**Loop.** `loopFrom: 0`: the whole form loops, 33 bars = 61.875 s. Playback runs 0 → 67.875 s, then
repeats 6.0 → 67.875 s (the renderer's 6 s seam pad). The refrain ends on the song's own tonic
cadence; the G7 bar then turns that tonic into a dominant at once, and the bass walk (C–B–A → G)
leads there. So the seam reads as a turnaround into the next verse, not as the piece ending and
starting over. Seam mismatch: −150.5 dBFS.

## Harmony and bass

The reference has no chord symbols. The harmony is the plain one the tune implies:

- verse: C | G7 | G7 | C | A7 | Dm | G7 | C. The A7–Dm of "placida è l'onda" carries the tune's
  chromatic G–F♯–F, and the phrase ends on the fifth of the tonic, as the tune does;
- refrain: C | G7 | Dm G7 | C | C | Dm | G7 | C: ii–V–I into each "Santa Lucia".

The upright bass is written out: the root for two beats, then the chord's fifth or third on the
third (C/E, G7/B, G7/D, A7/C♯, Dm/A, Dm/F), which keeps the line moving where the harmony stays.

**Voice-leading check** (a scratch script over the events of `export-song.mjs menu`; overlaps by
written length):

- **Nothing below the bass.** No accompaniment note sounds under a bass note at any moment (0
  found). The guitar of the refrain is voiced from D3 up and the harp's shapes are C = E3 G3 C4,
  G7 = D3 F3 B3, Dm = D3 F3 A3; a ringing low string is damped where the bass moves above it
  (`ringOn`).
- **No low seconds.** No m2 or M2 with its lower note below E♭3 (0 found).
- **Outer voices.** No parallel octaves or fifths between the lead and the bass on consecutive
  onsets of either voice (0 found).
- **Semitone rubs** between the lead and a sustained accompaniment note, a step or longer. All
  eight are the tune's own non-chord tones against the harmony:
  - the C5 appoggiatura over G7 (ref bar 2) against the accordion's B3, one step;
  - the passing F♯4 over Dm (ref bar 6) against F3, one step;
  - the E4 of F–E–D over G7 (ref bar 7) against the chord's seventh F3, two steps: a dominant
    thirteenth;
  - the F♯4 lower neighbour of ref bar 12 against the strings' G4, one step, in both refrains;
  - the violin's E5 of the second ending (ref bar 17, D–E–D over G7) against the seventh F in the
    strings and the accordion, three steps: again the thirteenth. It is the one to listen for.

## Instrumentation

| Channel | Instrument id | Role | Range | Gain dB |
|---|---|---|---|---|
| `mand` | `mandolin` | lead in the verse, its repeat and the refrain; tremolo on notes ≥ ♩ (12.8 Hz), single strokes on eighths; lifts before re-struck repeated notes | D4–E5 | −2.4 (hum 0.6) |
| `vln` | `violin` | lead of the second refrain | E4–E5 | −6.4 |
| `mandH` | `mandolin` | second voice under the violin, tremolo | D4–C5 | −8.2 |
| `gtr` | `guitar` (nylon) | arpeggios in eighths; notes ring until the chord changes (3 steps at most) | E3–F4 | −8 |
| `harp` | `harp` | intro arpeggio, glissandi (pedals set to C pentatonic), rolled chords, arpeggios on fixed shapes in the second refrain | C3–C6 | −8 |
| `bass` | `uprightBass` | bass, long–short | C2–D3 | −4.5 |
| `acc` | `accordionDry` | soft sustained chords in the verse's repeat | D3–G4 | −14.2 |
| `accC` | `accChord` | after-beats (staccato) in the second refrain | E3–D4 | −11.9 |
| `str` | `strings` | light pad in the refrains | A3–G4 | −14 |

All ids are contract instruments and render with recorded samples. The gains are the old
arrangement's except the violin's (−4.9 there): in this key its refrain came out 1.7 dB above the
mandolin's loudest three seconds, and is now level with it. Reverb: rt60 1.9 s, wet 1.6 (a warm
evening room), unchanged.

## Measurements (sample render)

`node scripts/music/render-song.mjs menu out.wav` (recorded bank, 54 sets):

```
menu: 67.88 s @ 48000 Hz, 1082 events
  loop: plays 0 → 67.875 s, then repeats 6.000 → 67.875 s (body 61.875 s = bars 1-33 from section "intro"; seam mismatch -150.5 dBFS)
  form: intro@0.00s verse@1.88s verse2@16.88s chorus@31.88s chorus2@46.88s
  loop body: integrated -17.4 LUFS (whole file -17.5), short-term max -15.9 LUFS, RMS -20.8 dBFS, sample peak -5.64 dBFS
  soft clipper: 0 samples (0.000 %), DC 0.00000, first sound at 0.000 s
  spectral balance: <250 Hz -7.7 dB, 250 Hz-4 kHz -1.0 dB, >4 kHz -14.2 dB (share of total energy)
  channel      instrument      notes  gain   solo LUFS  vs mix  loudest 3s  peak dBFS
  mand         mandolin           72   -2.4      -18.3    -0.9       -16.9       -6.5
  vln          violin             26   -6.4      -18.2    -0.8       -16.7       -7.9
  mandH        mandolin           20   -8.2      -28.8   -11.4       -28.4      -16.9
  gtr          guitar            128     -8      -28.3   -10.9       -27.2      -13.6
  harp         harp               86     -8      -27.8   -10.4       -26.0      -10.2
  bass         uprightBass        67   -4.5      -27.1    -9.7       -26.2      -12.4
  acc          accordionDry       16  -14.2      -31.3   -13.9       -31.0      -20.9
  accC         accChord           48  -11.9      -31.1   -13.7       -31.7      -17.0
  str          strings            36    -14      -32.9   -15.5       -31.0      -20.0
  warnings: none
```

- **Loudness**: −17.4 LUFS over the loop body at `gainDb` 1.6, the menu target (−17.4 ± 0.5) and
  what the old track measured.
- **Peak** −5.64 dBFS, 1.4 dB under the soft clipper's knee (0.62 = −4.2 dBFS): the clipper rounds
  no sample.
- **Lead on top**: the mandolin is −0.9 LU and the violin −0.8 LU against the whole mix (−1.6 and
  −0.6 in the old track); every accompaniment channel is 10–16 LU under it, as it was there.
- **Arc** (section RMS of the mix; not K-weighted):

  | Section | RMS |
  |---|---|
  | G7 intro / turnaround | −25.7 dBFS |
  | verse | −22.0 dBFS |
  | the verse's repeat | −21.3 dBFS |
  | refrain | −20.3 dBFS |
  | varied refrain | −20.6 dBFS |

  It builds gently, and the turnaround is a breath before the next strophe: the last bar of the
  form is at −21.9 dBFS, the turnaround at −25.7 and the first verse bar at −21.8. The loudest bar
  is song bar 22 (−19.4 dBFS, "San-ta Lu-" of the first refrain).
- `npx tsc --noEmit` clean; `node scripts/music/export-song.mjs menu --form`: no sequencer
  warnings; `node scripts/music/selftest/formcheck.mjs`: `ok menu`.
- The first arrangement was checked by measurement only. See the current recording above.
