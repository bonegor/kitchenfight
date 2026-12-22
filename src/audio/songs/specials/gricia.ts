/** Il vicolo del pepe • Gricia
 * Two street singers trade rhyming lines. The second verse turns the last three notes of the call into a bassoon reply. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from '../rivali/desk';

const bar = meter(16);
const ROME = 'Am E7 E7 Am A7 Dm B7 E7';
const CALL = `
  E4!:2 A4:3 B4:1 C5:2 B4:2 A4:2 E4:4 | G#4:2 B4:2 D5:2 C5:1 B4 G#4:4 E4:2 r:2 |
  B4:2 D5:3 E5:1 F5:2 E5:4 D5:2 B4:2 | C5!:4 A4:6 r:2 E4:2 G4:2 |
  A4:2 C#5:3 D5:1 E5:2 G5:2 E5:2 C#5:4 | F5:3 E5:1 D5:2 A4:2 F4:4 A4:4 |
  B4:2 F#5:3 E5:1 D#5:2 C5:2 B4:2 A4:4 | G#4:2 B4:2 E5:4 r:2 D5:2 B4:2 G#4:2 |
`;
const REPLY = `
  A4:2 C5:2 E5!:3 D5:1 C5:2 A4:2 C5:2 E5:2 | D5:4 B4:2 G#4:2 E4:6 r:2 |
  G#4:2 A4:2 B4:2 C5:2 D5:3 F5:1 E5:2 D5:2 | C5:4 B4:2 A4:2 E4:2 A4:2 r:4 |
  E5:2 G5:2 A5!:3 G5:1 E5:2 C#5:2 A4:4 | D5:2 A4:2 F5:2 E5:2 D5:6 r:2 |
  F#5:4 D#5:2 B4:2 F#4:2 A4:2 D#5:2 F#5:2 | E5:6 G#4:2 B4:4 r:4 |
`;
const FEAST = 'C G7 Am Em F C/E Dm7 E7';
const SPARK = `
  G4!:3 C5:1 E5:2 G5:2 E5:4 C5:2 D5:2 | B4:2 G4:2 F4:2 G4:2 B4:4 D5:4 |
  E5!:3 C5:1 A4:2 E5:2 C5:4 E5:2 A5:2 | G5:3 F#5:1 E5:2 D5:2 B4:4 r:4 |
  A4:2 C5:2 F5:2 E5:2 D5:2 C5:2 A4:4 | G4:2 E4:2 G4:2 C5:2 E5:2 D5:2 C5:4 |
  D5:3 C5:1 A4:2 F4:2 D4:2 F4:2 A4:2 D5:2 | B4:3 G#4:1 E4:2 G#4:2 B4:2 D5:2 E5:4 |
`;
const BELOW = `
  A3:4 E4:4 r:4 C4:2 A3:2 | B3:6 r:4 D4:2 B3:2 G#3:2 |
  E3:4 G#3:4 B3:4 r:4 | r:6 C4:2 B3:2 A3:2 E3:4 |
  C#4:4 A3:4 E3:4 G3:4 | F3:6 A3:2 D4:4 r:4 |
  F#3:2 A3:2 B3:4 D#4:4 r:4 | E4:6 r:2 D4:2 B3:2 G#3:4 |
`;
function stride(loud=false): Part[] {
  return [
    bass('uprightBass','b!:3 r:1 5:2 3:2 b!:4 5:2 a:2 | b:3 r:1 5:4 b!:2 3:2 5:3 a:1',{lo:'E1',hi:'B2',vel:.87}),
    comp('guitar',"r:2 c':2 c!:3 c':1 r:2 c':2 c!:4 | r:2 c':2 c:3 c':1 r:2 c':2 c':2 c':2",
      {lo:'G3',hi:'B4',vel:.68,strum:.016,gate:.77}),
    play('tamb',loud?'X..ox.oxX..oxoo.|x.oxx.oxX..oxo.x':'x...o..sx...o...|x...o...x..so.s.',.72),
    play('woodblock','....x.......o...|....x......so.o.',.64),
    play('snare','....o....s..o...|....x......so.ox',.58,loud?0:6),
  ];
}

export const gricia: SongDef = {
  id: 'gricia', bpm:126, stepsPerBeat:4, barSteps:16, scale:'A minor', swing:.07,
  gainDb: -0.57, reverb:chamber, humanize:.0037,
  channels:ensemble({
    accordion:-6.1, mandolin:-3.5, guitar:-7.7, clarinet:-5.5, bassoon:-6.9,
    uprightBass:-3.1, steelGuitar:-4.9, pizz:-7.9, tamb:-2, woodblock:-7.3, snare:-11.3,
  }),
  sections:{
    corner:bar('Am E7',mel('mandolin','A4!:2 C5:2 E5:2 r:2 E5!:3 C5:1 B4:2 A4:2 | G#4:2 B4:2 D5:2 B4:2 E5!:4 r:4 |'),
      mel('bassoon','r:6 A3:2 E3:4 C4:4 | B3:2 G#3:2 E3:4 r:8 |'),play('tamb','X...x...x.......|X...x...x..ox.ox',.86)),
    solo:bar(ROME,mel('accordion',CALL,{vel:.88}), ...stride()),
    reply:bar(ROME,mel('clarinet',REPLY,{vel:.91}),mel('bassoon',BELOW,{vel:.7}), ...stride(true)),
    terrace:bar(FEAST,mel('mandolin',SPARK,{vel:.97,tremMin:4}),harm('accordion',SPARK,{vel:.68}),
      arp('pizz','0:4 1:2 2:2 3:4 1:4',{lo:'C3',hi:'A4',vel:.69}), ...stride()),
    night:bar(ROME,mel('steelGuitar',CALL,{vel:.88}),mel('bassoon',BELOW,{vel:.78}),
      arp('guitar','0:2 1 2 3 2 1 3 2',{lo:'F3',hi:'A4',vel:.76}), bass('uprightBass','b:6 5:2 b:4 3:2 5:2'),
      play('woodblock','x...o.....o.x...|x.....o.....x...',.54)),
    chorus:bar(FEAST,mel('accordion',SPARK,{vel:.9}),mel('mandolin',SPARK,{vel:.8}),harm('clarinet',SPARK,{vel:.7}), ...stride(true)),
    both:bar(ROME,mel('mandolin',REPLY,{vel:.85}),mel('clarinet',REPLY,{vel:.84}),mel('bassoon',BELOW),
      ...stride(true)),
    cornerAgain:bar('Am G F E7',mel('steelGuitar', 'E5!:4 C5:2 A4:2 r:8 | D5!:4 B4:2 G4:2 r:8 | C5!:4 A4:2 F4:2 r:8 | B4:3 A4:1 G#4:2 E4:2 B4:4 E5:4 |'),
      mel('bassoon','r:8 C4!:3 B3:1 A3:2 E3:2 | r:8 B3:3 A3:1 G3:2 D3:2 | r:8 A3:3 G3:1 F3:2 C3:2 | E3!:4 r:4 D4:2 B3:2 G#3:4 |'),
      comp('pizz',"c!:4 r:4 c':4 r:4",{lo:'G3',hi:'C5',vel:.74}),play('snare','....o.......x..s|....o...o.o.xoox',.71)),
  },
  form:['corner','solo','reply','terrace','night','chorus','both','cornerAgain'],
  loopFrom:1,
};
