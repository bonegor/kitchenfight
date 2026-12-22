/** Giri di frusta • Zabaione
 * The whisk circles in three. The melody starts at the bottom of the bowl and rises an octave as the cream thickens. */
import { arp, bass, comp, harm, mel, pad, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from '../rivali/desk';

const bar = meter(12);
const BOWL = 'Em B7 Em E7 Am Em/B F#7 B7';
const GOLD = `
  E4!:3 F#4:1 G4:2 B4:2 E5:4 | D#5:2 B4:2 A4:2 F#4:2 B3:4 |
  G4:3 A4:1 B4:2 E5:2 G5:4 | F5:3 E5:1 D5:2 B4:2 G#4:4 |
  A4:3 B4:1 C5:2 E5:2 A5:2 G5:2 | E5:6 B4:2 G4:2 E4:2 |
  F#4:3 G4:1 A#4:2 C#5:2 E5:4 | D#5:4 B4:4 r:2 F#4:2 |
`;
const WINE = 'G D7 Em Bm C G/B Am7 B7';
const RIBBON = `
  G5:3 D5:1 B4:2 G4:2 B4:2 D5:2 | A5:4 F#5:4 D5:4 |
  B4:2 E5:2 G5:3 F#5:1 E5:4 | F#5:3 E5:1 D5:2 C#5:2 B4:4 |
  C5:3 D5:1 E5:2 G5:2 C6:4 | B5:2 G5:2 D5:2 B4:2 G4:4 |
  A4:3 C5:1 E5:2 C5:2 A4:2 G4:2 | F#4:2 A4:2 B4:2 D#5:2 F#5:4 |
`;
function whisk(thick=false):Part[] {
  return [
    bass('cello','b!:4 5:4 8:2 5:2 | b:6 5:2 3:2 a:2',{lo:'C3',hi:'B3',vel:.73}),
    comp('piano',"r:4 c!:3 c':1 c':4 | r:4 c':4 c:4",{lo:'A3',hi:'E5',vel:.68}),
    arp('harp',thick?'0:1 1 2 3 4 3 2 1 0 1 2 3':'0:2 1 2 3 2 1',{lo:'G3',hi:'B4',vel:.67}),
    play('shaker','X.oxx.oxx.so|x.oxx.oxxoxo',.65),
    play('triangle','X...........|........o...',.49),
  ];
}

export const zabaione: SongDef = {
  id:'zabaione', bpm:129, stepsPerBeat:4, barSteps:12, scale:'E minor', gainDb: -0.9, reverb:chamber,
  channels:ensemble({
    piano:-6.1, cello:-6.3, violin:-6.4, clarinet:-5.5, accordion:-5.9, celesta:-4.8, harp:-6,
    pizz:-6, strings:-11.8, shaker:-4.4, triangle:-5.6,
  }),
  sections:{
    whisk:bar('Em Am F#7 B7',
      arp('celesta','0!:2 1 2 3 4 5 | 4:2 3 2 1 0 1',{lo:'B3',hi:'C5',vel:.86}),
      bass('pizz','b:4 5:4 8:4',{lo:'C3',hi:'D4'}),play('shaker','x..ox..ox.ox',.75)),
    yolk:bar(BOWL,mel('clarinet',GOLD,{vel:.87}),...whisk()),
    steam:bar(BOWL,mel('accordion',GOLD,{vel:.86}),harm('celesta',GOLD,{vel:.66,oct:1}), ...whisk(true)),
    wine:bar(WINE,mel('violin',RIBBON,{vel:.93}),pad('strings',{lo:'G3',hi:'B4',vel:.58}), ...whisk()),
    foam:bar(WINE,mel('celesta',RIBBON,{vel:.89}),mel('clarinet',RIBBON,{oct:-1,vel:.78}),
      arp('piano','0:2 2 3 4 3 2',{lo:'E3',hi:'G4',vel:.77}),
      bass('pizz','b:4 5:4 8:4',{lo:'G2',hi:'F4'}),play('triangle','....x.......|........o...',.57)),
    toast:bar(BOWL,mel('accordion',GOLD,{vel:.81}),mel('celesta',GOLD,{vel:.68,oct:1}),
      harm('violin',GOLD,{vel:.66}),...whisk(true)),
    ribbon:bar(WINE,mel('violin',RIBBON,{vel:.87}),harm('clarinet',RIBBON,{vel:.77}),
      pad('strings',{vel:.57}),...whisk(true)),
  },
  form:['whisk','yolk','steam','wine','foam','toast','ribbon'],loopFrom:1,
};
