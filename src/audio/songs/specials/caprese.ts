/** La terrazza blu • Caprese
 * The oars keep a lilting six. A descending second travels from the reeds to a pair of steel strings and returns on the quay. */
import { arp, bass, comp, harm, mel, pad, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from '../rivali/desk';

const bar = meter(12);
const BAY = 'D A7/C# Bm F#m/A G D/F# Em7 A7';
const SAIL = `
  F#5!:3 E5:1 D5:2 A4:3 F#4:1 A4:2 | E5:3 D5:1 C#5:2 B4:2 C#5:2 A4:2 |
  D5:4 B4:2 F#5:2 E5:2 D5:2 | C#5:3 B4:1 A4:2 C#5:4 r:2 |
  B4:3 D5:1 G5:2 F#5:2 E5:2 D5:2 | {B4}A4:4 F#4:2 A4:2 D5:2 F#5:2 |
  G5:3 F#5:1 E5:2 D5:2 B4:2 G4:2 | A4:3 B4:1 C#5:2 E5:4 r:2 |
`;
const WAKE = `
  r:6 F#4:4 A4:2 | G4:4 E4:2 C#4:4 E4:2 |
  F#4:6 D4:4 E4:2 | F#4:4 G#4:2 A4:2 G#4:2 F#4:2 |
  G4:6 B4:3 A4:1 G4:2 | F#4:6 D4:6 |
  B3:4 E4:2 G4:4 B4:2 | C#5:2 A4:2 G4:2 E4:4 A4:2 |
`;
const PIAZZA = 'G D/F# Em7 A7 F#7 Bm E7 A7';
const VOICES = `
  B4!:2 A4:1 B4 D5:2 G5:3 F#5:1 E5:2 | F#5:4 D5:2 A4:6 |
  G4:2 F#4:1 G4 B4:2 E5:3 D5:1 B4:2 | C#5:2 E5:2 A5:2 G5:4 E5:2 |
  F#5:2 C#5:2 A#4:2 F#4:2 A#4:2 C#5:2 | D5:3 C#5:1 D5:2 F#5:4 B5:2 |
  G#5:3 F#5:1 E5:2 D5:2 B4:2 G#4:2 | A4!:3 C#5:1 E5:2 G5:3 E5:1 C#5:2 |
`;
const MOON = `
  D5:6 A4:4 D5:2 | F5:3 E5:1 D5:2 C5:2 A4:2 F4:2 |
  G4:4 Bb4:2 D5:2 F5:2 E5:2 | C#5:4 A4:2 E5:4 r:2 |
  F5:3 E5:1 D5:2 A5:4 G5:2 | F5:4 D5:2 Bb4:6 |
  A4:2 G4:2 E4:2 G4:3 A4:1 Bb4:2 | A4:4 C#5:2 E5:4 G5:2 |
`;
function oars(strong = false): Part[] {
  return [
    bass('uprightBass', 'b!:4 r:2 5:3 3:1 5:2 | b:4 5:2 8:4 a:2', { lo: 'F1', hi: 'C3', vel: .84 }),
    arp('guitar', '0!:2 1 2 3:3 2:1 1:2 | 0:2 2 1 3:2 2:2 1:2', { lo: 'A3', hi: 'C5', vel: .76, gate: .93 }),
    play('shaker', 'x.so.ox.sox.|x.so.ox..o.x', .71),
    play('tamb', strong ? 'X..o..x.o.x.|X..o..x...ox' : 'x.....o.....|x.....o..s..', .59),
    play('triangle', 'x...........|.........s..', .56, 4),
  ];
}

export const caprese: SongDef = {
  id: 'caprese', bpm: 98, stepsPerBeat: 6, barSteps: 12, scale: 'D major',
  gainDb: -1.3, humanize: .004, reverb: chamber,
  channels: ensemble({
    mandolin: -3.4, accordion: -6, flute: -5.7, violin: -6.8, clarinet: -6,
    guitar: -5.8, uprightBass: -3, harp: -6.8, strings: -12, pizz: -7.3,
    shaker: -4.5, tamb: -2.5, triangle: -5.7, glock: -8.7,
  }),
  sections: {
    quay: bar('D A7 D A7',
      mel('mandolin', 'F#5!:3 E5:1 D5:2 A4:4 r:2 | E5:3 D5:1 C#5:2 A4:4 r:2 | D5:2 A4:2 F#4:2 D4:2 F#4:2 A4:2 | C#5:2 D5:2 E5:2 G5!:4 r:2 |'),
      arp('harp', '0:2 1 2 3 2 1', { lo: 'D3', hi: 'G4' }), play('triangle', 'X...........', .65, 2)),
    bay: bar(BAY, mel('accordion', SAIL, { vel: .89 }), mel('clarinet', WAKE, { vel: .66 }), ...oars()),
    breeze: bar(BAY, mel('mandolin', SAIL, { vel: .95, tremMin: 4 }), harm('violin', SAIL, { vel: .66 }),
      mel('glock','D6:4 r:8 | r:6 A5:4 r:2 |',{vel:.49}), ...oars(true)),
    square: bar(PIAZZA, mel('flute', VOICES, { vel: .88 }), mel('clarinet', VOICES, { oct: -1, vel: .61 }),
      comp('pizz', "r:3 c':3 r:3 c':3", { lo: 'B3', hi: 'E5', vel: .64 }), ...oars(true)),
    fountain: bar(PIAZZA, mel('violin', VOICES, {vel:.91}), harm('accordion', VOICES, {vel:.62}),
      arp('harp','0:2 1 2 3 4 5', {lo:'G3', hi:'B4',vel:.63}), ...oars()),
    moon: bar('Dm F/A Gm7 A7 Dm Bb Em7b5 A7',
      mel('clarinet', MOON, {vel:.86}), mel('flute', MOON, {vel:.58,minDur:4}),
      arp('harp','0:2 2 3 4 3 2', {lo:'D3',hi:'G4',vel:.81}), pad('strings',{lo:'A3',hi:'C5',vel:.56}),
      bass('pizz','b:4 5:2 8:4 5:2',{lo:'C3',hi:'C4'}), play('triangle','o...........|............',.57)),
    toast: bar(PIAZZA, mel('accordion', VOICES, {vel:.9}), mel('mandolin', VOICES, {vel:.75}),
      harm('violin', VOICES, {vel:.68}), ...oars(true)),
    return: bar(BAY, mel('violin', SAIL, {vel:.87}), mel('clarinet', WAKE), mel('mandolin', SAIL,{vel:.78}),
      pad('strings', { lo: 'G3', hi: 'B4', vel: .54, from: 4 }), ...oars(true)),
    fade: bar('G D/F# Em7 A7',
      mel('flute','B4:2 D5:2 G5:2 F#5:2 E5:2 D5:2 | A4:6 F#4:6 | G4:2 B4:2 D5:2 E5:4 F#5:2 | G5:2 E5:2 C#5:2 A4:4 r:2 |'),
      arp('guitar','0:2 1 2 3:4 1:2',{lo:'A3',hi:'D5'}),play('shaker','x..o..x..o..',.68)),
  },
  form: ['quay', 'bay', 'breeze', 'square', 'fountain', 'moon', 'toast', 'return', 'fade'],
  loopFrom: 1,
};
