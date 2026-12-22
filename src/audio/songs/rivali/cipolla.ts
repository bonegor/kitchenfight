/** Aria in 6/8 • Donna Cipolla
 * The diva begins with a sob on the leading tone. The orchestra echoes her in increasingly close thirds until the onion gets the last word. */
import { arp, bass, comp, harm, mel, pad, type Part, type SongDef } from '../../sequencer';
import { ensemble, meter, play, theatre } from './desk';

const bar = meter(12);
const RING = 'Dm A7 Dm D7 Gm Dm/A Bb A7';
const CRY = `
  A4!:3 Bb4:1 A4:2 F5:3 E5:1 D5:2 | C#5:2 B4:1 A4:3 E5:4 C#5:2 |
  D5:2 E5:1 F5:2 A5:1 F5:3 D5:3 | A4:2 D5:1 F#5:3 A5:2 G5:1 F#5:3 |
  G5:3 F5:1 Eb5:2 D5:3 Bb4:1 G4:2 | A4:3 D5:1 F5:2 A5!:6 |
  Bb5:3 A5:1 G5:2 F5:2 D5:2 Bb4:2 | {D5}C#5:4 E5:2 A4!:3 r:3 |
`;
const TEARS = `
  F5:2 C5:1 A4:3 C5:2 F5:1 A5:3 | G5:3 F5:1 E5:2 C5:3 G4:1 Bb4:2 |
  A4:2 D5:1 F5:3 D5:2 F5:1 A5:3 | G5:2 F5:1 E5:3 E5!:2 C#5:1 A4:3 |
  G4:2 Bb4:1 D5:3 Bb4:2 D5:1 G5:3 | F5:3 D5:1 A4:2 D5:4 F5:2 |
  E5:2 C5:1 A4:2 C5:1 G5:3 E5:3 | E5:3 D5:1 C#5:2 A4!:4 r:2 |
`;
function pit(heavy=false):Part[] {
  return [
    bass('cello','b!:3 5:2 3:1 8!:3 5:3',{lo:'C3',hi:'C4',vel:.8}),
    comp('strStab',"r:3 c':2 c':1 r:3 c!:3",{lo:'G3',hi:'D5',vel:.7}),
    play('tamb','X.ox..X.oxo.|X..x.oX.oxox',.76),
    play('snare','x..o.sx..o.o|x..o.ox..oxx',heavy ? .7 : .45),
    bass('timpani','b:4 r:2 5:3 5:3 | b!:6 r:6',{lo:'G2',hi:'F3',vel:.71,from:heavy?0:4}),
  ];
}
export const cipolla: SongDef = {
  id:'b_cipolla', bpm:112, stepsPerBeat:6, barSteps:12, scale:'D minor', gainDb: -1.9,reverb:theatre,
  channels:ensemble({
    oboe:-5, violin:-6, choir:-10.7, cello:-5.8, strStab:-8.3, trumpet:-6.6, harp:-5.7,
    tamb:-2.8, snare:-11.6, timpani:-7, crash:-8.7,
  }),
  sections:{
    sob:bar('Dm A7',mel('oboe','A5!:3 G5:1 F5:2 E5:2 D5:4 | {D5}C#5!:6 r:3 A4:3 |'),
      pad('choir',{vel:.61}),play('crash','X...........',.65,0,1),bass('timpani','b:3 5:3 b!:3 r:3',{lo:'G2',hi:'F3'})),
    ring:bar(RING,mel('oboe',CRY,{vel:.91}),pad('choir',{vel:.51,from:4}),...pit()),
    duet:bar(RING,mel('violin',CRY,{vel:.94}),harm('trumpet',CRY,{vel:.66}),...pit(true)),
    tear:bar('F C7 Dm A7 Gm Dm/F Am A7',mel('oboe',TEARS,{vel:.86}),mel('violin',TEARS,{oct:-1,vel:.67}),
      arp('harp','0:1 1 2 3 2 1 0 1 2 3 4 5',{vel:.71,lo:'G3',hi:'A4'}),pad('choir',{vel:.56}),play('tamb','X.....o..x.o',.7)),
    finale:bar(RING,mel('trumpet',CRY,{vel:.81}),mel('violin',CRY,{vel:.77}),harm('oboe',CRY,{vel:.63}),...pit(true),play('crash','X...........',.65,0,1)),
    bow:bar('Gm Dm/A Bb A7',mel('oboe','G5!:4 F5:2 D5:4 Bb4:2 | A4:2 D5:2 F5:2 A5!:6 | Bb5:3 A5:1 G5:2 F5:2 D5:2 Bb4:2 | C#5:3 E5:3 A5!:3 r:3 |'),
      comp('strStab',"c!:3 r:3 c!:3 r:3"),play('snare','x..o..x.oxox',.7)),
  },
  form:['sob','ring','duet','tear','finale','bow'],loopFrom:1,
};
