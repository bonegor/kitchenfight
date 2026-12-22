/** Forty bars for the trailer. The Saltimbocca dance at two beats to the
 * second, with replies from the rival band and a new four-bar button. */
import { bass, comp, mel, type SongDef } from '../../src/audio/sequencer';
import { saltimbocca } from '../../src/audio/songs/specials/saltimbocca';
import { ensemble, meter, play } from '../../src/audio/songs/rivali/desk';
export { renderSfx, SFX } from '../../src/audio/sfx';
export { renderVoice } from '../../src/audio/voice';

const bar = meter(12);
const { hop, steps, fly, jump, whirl } = saltimbocca.sections;
export default {
  ...saltimbocca,
  id: 'premiere',
  bpm: 120,
  channels: {
    ...saltimbocca.channels,
    ...ensemble({
      trumpet: -6.5,
      brass: -9.2,
      timpani: -6.1,
      crash: -10.5,
      snare: -10.5,
      trombone: -6.8,
      glock: -8.7,
      panClang: -10,
      bassDrum: -8.2,
    }),
  },
  sections: {
    question: {
      ...hop,
      parts: [
        ...hop.parts,
        play('panClang', 'X...........|x...........', 0.61, 0, 2),
        mel('trombone', 'r:9 G3:3 | r:9 B3:3 | r:6 D3!:3 F#3:3 | A3!:3 r:3 D3:6 |', { vel: 0.79 }),
      ],
    },
    knives: {
      ...steps,
      parts: [
        ...steps.parts,
        play('snare', '...x.o...xoo|...x.....x..', 0.65, 4),
        mel('trumpet', 'r:6 E5!:3 G5:3 | r:6 D5:2 B4:1 G4:3 | A4:3 C5:3 r:3 A4:3 | F#4:3 A4:3 D5!:3 r:3 |', { vel: 0.74, at: 48 }),
      ],
    },
    whirl,
    whisk: {
      ...jump,
      parts: [
        ...jump.parts,
        mel('glock', 'B5!:3 r:3 G5:3 r:3 | r:6 F#5:6 | B5:3 r:3 G5:3 r:3 | A5!:6 r:6 |', { vel: 0.75 }),
        play('snare', '...x.....x..|...x..x.oxoo', 0.62, 6),
      ],
    },
    fight: {
      ...fly,
      parts: [
        ...fly.parts,
        play('crash', 'X...........', 0.7, 0, 1),
        bass('timpani', 'b!:3 r:3 5:3 r:3 | b!:6 r:3 5:3', { lo: 'D2', hi: 'D3', vel: 0.72 }),
        comp('brass', "c!:3 r:3 r:3 c':3 | r:6 c!:3 c!:3", { lo: 'C3', hi: 'B4', vel: 0.67 }),
        play('snare', 'x..o.ox..X.o|x..x..X.oxox', 0.76),
      ],
    },
    cheers: bar(
      'G C D7 G',
      mel('trumpet', 'G4!:2 B4:1 D5:3 G5!:3 D5:3 | E5:2 D5:1 C5:3 E5!:3 G5:3 | F#5!:2 G5:1 A5:3 D5!:3 r:3 | G5!:7 r:5 |', {
        vel: 0.92,
      }),
      mel('trombone', 'G3:3 B3:3 D4:3 B3:3 | C4:3 G3:3 C4!:3 E4:3 | D4:3 F#4:3 A3!:3 r:3 | G3!:7 r:5 |', { vel: 0.9 }),
      mel(
        'mandolin',
        'D5:1 G5 B5 G5 D5 B4 G4 B4 D5 G5 B5 G5 | E5:1 G5 C6 G5 E5 C5 E5 G5 C6 G5 E5 C5 | F#5!:2 G5:1 A5:3 D5:3 r:3 | G4+B4+D5+G5!:6 r:6 |',
        { vel: 0.8 },
      ),
      comp('brass', "c!:3 r:3 c':3 r:3 | c!:3 r:3 c!:3 r:3 | c!:3 c!:3 c!:3 r:3 | c!:7 r:5", { lo: 'D3', hi: 'A4', vel: 0.83 }),
      bass('uprightBass', 'b!:3 3:3 5:3 b:3 | b:3 5:3 8:3 3:3 | b!:3 5:3 b!:3 r:3 | b!:8 r:4', { lo: 'E1', hi: 'C3', vel: 0.97 }),
      play('tamb', 'X.ox..X.oxox|X.ox..X.ox.o|X..X..X.....|X...........'),
      play('timpani', 'X.....x.....|X.....x.....|X..X..X.....|X...........', 0.74),
      play('bassDrum', 'X.....x.....|x.....x.....|X..X..X.....|X...........', 0.64),
      play('crash', 'X...........', 0.83, 3),
      mel('glock', 'G6!:6 r:6 |', { at: 36, vel: 0.86 }),
    ),
  },
  form: ['question', 'knives', 'whirl', 'whisk', 'fight', 'cheers'],
  loopFrom: null,
  tail: 1.5,
} satisfies SongDef;
