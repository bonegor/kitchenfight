/** Court gavotte • La Marchesa di Modena
 * A gavotte in black lacquer. A courtly harpsichord picks out the glaze in long stripes, with quick replies from the bows. */
import { arp, bass, comp, harm, mel, pad, type Part, type SongDef } from '../../sequencer';
import { ensemble, meter, play, theatre } from './desk';

const bar = meter(16);
const HALL = 'Bm F#7 Bm A7 D Em F#7 F#7';
const LINE = `
  F#5!:4 D5:2 B4:2 C#5:2 D5:2 E5:2 F#5:2 | E5:3 D5:1 C#5:2 B4:2 A#4:4 F#4:4 |
  B4:1 C#5 D5 E5 F#5:2 D5:2 B4:4 D5:4 | C#5:2 E5:2 A5!:4 G5:2 F#5:2 E5:4 |
  F#5:2 D5:2 A4:2 D5:2 F#5:4 A5:4 | G5:2 E5:2 B4:2 E5:2 G5:4 B5:4 |
  A#5:3 G5:1 F#5:2 E5:2 D5:4 C#5:4 | F#5:1 E5 D5 C#5 A#4:4 F#4!:4 r:4 |
`;
const DRIP = `
  A4:4 F#4:2 A4:2 D5:4 F#5:4 | E5:2 C#5:2 A4:4 G4:2 A4:2 C#5:4 |
  B4:1 A4 G4 F#4 G4:2 B4:2 D5:2 G5:2 F#5:2 E5:2 | D5:6 B4:2 F#4:4 r:4 |
  G4:4 B4:2 E5:2 G5:4 F#5:4 | E5:2 C#5:2 B4:2 A#4:2 F#4:4 C#5:4 |
  D5:4 F#5:4 B5:3 A5:1 F#5:2 D5:2 | C#5:2 F#4:2 A#4:2 C#5:2 F#5!:4 r:4 |
`;
function court():Part[] {
  return [
    bass('cello','b!:4 3:2 5:2 8:4 5:2 a:2',{lo:'G2',hi:'E4',vel:.84}),
    arp('harpsi','0:2 1 2 3 2 1 0 2 | 0:2 2 1 3 2 4 3 1',{lo:'D3',hi:'A4',vel:.73}),
    comp('strStab',"c!:3 r:1 r:4 c':2 r:2 c':4",{lo:'G3',hi:'C5',vel:.73}),
    play('tamb','X...x...X..o..x.|X...x..oX...o..o',.72),
  ];
}

export const glassa: SongDef = {
  id: 'b_glassa',bpm:132,stepsPerBeat:4,barSteps:16,scale:'B minor',gainDb: -0.84,reverb:theatre,
  channels:ensemble({
    harpsi:-7.9, oboe:-5, violin:-6.5, cello:-6.8, strStab:-8.4, strings:-11.7, flute:-6.2,
    tamb:-2.3, timpani:-7, triangle:-5.5,
  }),
  sections:{
    bow:bar('Bm F#7',mel('harpsi','B3:1 D4 F#4 B4 D5:1 F#5 B5 F#5 D5:4 B4:4 | C#5:2 A#4:2 F#4:4 r:4 C#5:2 E5:2 |'),
      bass('timpani','b!:4 r:4 5:4 b!:4',{lo:'G2',hi:'E3'}),play('triangle','X...............',.65)),
    line:bar(HALL,mel('oboe',LINE,{vel:.88}), ...court()),
    trace:bar('D A7 G Bm Em F#7 Bm F#7',mel('violin',DRIP,{vel:.92}),harm('flute',DRIP,{vel:.64}),
      pad('strings',{lo:'F#3',hi:'B4',vel:.55}),...court()),
    glass:bar('Bm G Em F#7',mel('harpsi','B5:2 F#5:2 D5:2 B4:2 A4:2 F#4:2 D4:2 B3:2 | G3:2 B3:2 D4:2 G4:2 B4:2 D5:2 G5:2 B5:2 | B5:2 G5:2 E5:2 B4:2 G4:2 E4:2 B3:2 G3:2 | F#3:2 A#3:2 C#4:2 F#4:2 A#4:2 C#5:2 E5:2 F#5:2 |'),
      pad('strings',{vel:.61}),play('triangle','....x.......o...',.58)),
    court:bar(HALL,mel('violin',LINE,{vel:.83}),harm('oboe',LINE,{vel:.71}),...court(),
      bass('timpani','b!:4 r:4 5:4 r:4',{lo:'A2',hi:'F3',vel:.68})),
  },
  form:['bow','line','trace','glass','court'],loopFrom:1,
};
