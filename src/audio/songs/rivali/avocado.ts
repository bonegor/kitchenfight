/** Stadium shuffle • Il Lanciatore
 * An organ calls the count. The pitcher breaks the swing for three short brass throws, then the crowd stomps it back in time. */
import { bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(8);
const PARK = 'C7 F7 C7 C7 F7 F7 C7 G7';
const PITCH = `
  G4!:1 A4 Bb4 G4 C5!:2 G4:1 E4 | F4:1 A4 C5 Eb5 F5!:2 r:2 |
  E5:2 G5:1 E5 C5:1 Bb4 G4 E4 | G4:2 r:1 G4 Bb4:1 B4 C5 E5 |
  F5!:2 C5:1 Eb5 F5:1 A5 G5 F5 | Eb5:2 C5:1 A4 F4:2 r:2 |
  E4:1 G4 Bb4 C5 E5:2 D5:1 C5 | B4:1 D5 F5 D5 G5!:2 r:2 |
`;
const RUN = `
  D5:2 G5:1 F5 D5:1 B4 G4 F4 | A4:2 C5:1 Eb5 F5:2 r:2 |
  C5:1 E5 G5 E5 C5:2 Bb4:2 | A4:1 C#5 E5 G5 A5:3 G5:1 |
  F5:2 D5:1 C5 A4:2 F4:2 | G4:1 A4 B4 D5 F5:2 D5:2 |
  E5!:2 r:1 G4 C5:1 E5 G5 E5 | D5:1 F5 D5 B4 G4!:2 r:2 |
`;
function crowd():Part[] {
  return [
    bass('uprightBass','b:2 3:2 5:2 a:2',{lo:'E1',hi:'B2',vel:.9}),
    comp('piano',"r:2 c':1 r:2 c':1 c!:2 | r:1 c!:2 c':1 r:2 c':2",{n:4,lo:'E3',hi:'Bb4',vel:.66}),
    play('kick','X...x...|X..ox...',.69),play('snare','..X...x.|..X..oxo',.75),
    play('hatC','x.Xox.Xo|x.Xox.xo',.72),
  ];
}

export const avocado: SongDef = {
  id: 'b_avocado',bpm:164,stepsPerBeat:2,barSteps:8,swing:.29,scale:'C major',gainDb: 0.8,reverb:chamber,
  channels:ensemble({
    organ:-6, trumpet:-6.2, trombone:-6.1, piano:-6.5, uprightBass:-3, kick:-10.3, snare:-11.5,
    hatC:-10.3,claves:-6.5,slapstick:-8,
  }),
  sections:{
    count:bar('C C G7 G7',mel('organ','G4!:1 C5 E5 G5 G5!:2 E5:2 | C5!:3 r:1 C5!:2 E5!:2 | D5!:3 B4:1 G4:2 F4:2 | G4!:2 B4!:2 D5!:2 r:2 |'),
      play('claves','X...x...|X.x.X.x.',.87),play('slapstick','......X.',.78,3)),
    pitch:bar(PARK,mel('trumpet',PITCH,{vel:.87}),...crowd()),
    run:bar('G7 F7 C7 A7 Dm7 G7 C7 G7',mel('organ',RUN,{vel:.92}),harm('trombone',RUN,{oct:-1,vel:.75}),...crowd()),
    stop:bar('C7 C7 F7 F7 C7 A7 D7 G7',
      mel('trombone','C4!:2 r:1 G3 Bb3:1 C4 Eb4 E4 | G4!:2 r:2 E4!:2 r:2 | F4!:2 r:1 C4 Eb4:1 F4 A4 F4 | C4!:2 r:2 A3!:2 r:2 | G3:2 C4:2 E4:2 G4:2 | A4:1 G4 E4 C#4 A3:2 C#4:2 | D4:2 F#4:2 A4!:3 r:1 | G4!:2 r:6 |'),
      comp('piano',"c!:2 r:6",{vel:.79}),play('slapstick','X.......|....X...',.75),play('claves','..x...o.|..x..x.x',.8)),
    steal:bar(PARK,mel('organ',PITCH,{vel:.86}),harm('trumpet',PITCH,{vel:.77}),mel('trombone',PITCH,{oct:-1,vel:.65,minDur:2}), ...crowd()),
  },
  form:['count','pitch','run','stop','steal'],loopFrom:1,
};
