/** Forest dance in 5/4 • Il Gran Porcino
 * A forest dance in pairs of three and two. The low reeds imitate a heavy cap tipping over, and the same figure comes back upside down. */
import { arp, bass, comp, harm, mel, pad, type Part, type SongDef } from '../../sequencer';
import { ensemble, meter, play, theatre } from './desk';

const bar = meter(10);
const GROVE = 'Em Am B7 Em C Am F#7 B7';
const CAP = `
  E3!:2 G3:1 B3 C4:2 B3:1 G3 E3:2 | A3:1 C4 B3 A3 E3:2 r:1 E3 G3:2 |
  F#3:2 A3:1 B3 D#4:2 B3:1 A3 F#3:2 | E3!:3 F#3:1 G3:2 B3:4 |
  C4!:1 B3 A3 G3 E3:2 G3:2 C4:2 | E4:1 D4 C4 B3 A3:2 C4:2 E3:2 |
  F#3:1 A#3 C#4 E4 F#4:2 E4:1 C#4 A#3:2 | B3!:2 F#3:2 D#3:2 B2:2 r:2 |
`;
const SPORES = `
  B4:1 G4 E4 D4 E4:2 G4:2 B4:2 | C5!:2 G4:2 E4:2 r:1 E4 G4:2 |
  D5:1 B4 G4 F#4 G4:2 B4:2 D5:2 | E5:2 C5:1 B4 A4:2 C5:4 |
  G5:2 E5:1 D5 C5:2 G4:2 C5:2 | F#5:1 D5 A4 D5 F#5:2 G5:2 A5:2 |
  G5:1 E5 C5 A4 F#4:2 A4:2 C5:2 | D#5!:3 E5:1 F#5:2 B4:2 r:2 |
`;
function heavy():Part[] {
  return [
    bass('contrabass','b!:4 5:2 b!:2 5:2',{lo:'G1',hi:'B2',vel:.84}),
    comp('pizz',"r:2 c':2 c':2 r:2 c!:2",{lo:'C3',hi:'Bb4',vel:.81}),
    play('bassDrum','X.....x...|X...o.X...',.75),play('woodblock','..o.x...xo|..o.x..oxo',.71),
  ];
}

export const funghi: SongDef = {
  id: 'b_funghi',bpm:163,stepsPerBeat:2,barSteps:10,scale:'E minor',gainDb: -1.2,reverb:theatre,
  channels:ensemble({
    bassoon:-5.5,contrabass:-4.3,pizz:-6.6,bassDrum:-9,woodblock:-7.9,
    clarinet:-5.9,oboe:-5.3,harpsi:-5.9,strings:-11.7,tamtam:-9.6,
  }),
  sections:{
    grow:bar('Em B7',mel('bassoon','E3!:2 G3:1 B3 C4:2 B3:2 G3:2 | F#3:2 A3:1 B3 D#4:2 B3!:2 r:2 |'),play('tamtam','X.........',.56,0,1)),
    cap:bar(GROVE,mel('bassoon',CAP,{vel:.92}),mel('harpsi',CAP,{vel:.72,oct:1}), ...heavy()),
    air:bar('Em C G Am C D F#m7b5 B7',mel('oboe',SPORES,{vel:.9}),harm('clarinet',SPORES,{vel:.69}),
      arp('harpsi','0:1 2 3 2 1 2 0 1 2 3',{lo:'E3',hi:'B4',vel:.69}), ...heavy()),
    ground:bar('Em C Am B7',mel('clarinet','E4!:2 G4:2 B4:2 C5:2 B4:2 | C5:1 B4 A4 G4 E4:2 G4:2 C5:2 | A4:2 C5:2 E5:2 C5:2 A4:2 | B4:1 D#5 F#5 A5 F#5:2 B4:4 |'),
      pad('strings',{vel:.61}),play('woodblock','x...x...x.',.74),play('bassDrum','X.....x...',.79)),
    fall:bar(GROVE,mel('clarinet',CAP,{vel:.85,oct:1}),mel('bassoon',CAP,{vel:.9}),pad('strings',{vel:.58,from:4}),...heavy()),
  },
  form:['grow','cap','air','ground','fall'],loopFrom:1,
};
