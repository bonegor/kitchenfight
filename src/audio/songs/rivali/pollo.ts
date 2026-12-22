/** Bugle march • Il Gallo Rampante
 * A rooster crows a fourth above a lopsided military band. The piccolo steals the second call while the tuba refuses to march. */
import { bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { ensemble, meter, play, theatre } from './desk';

const bar = meter(8);
const ROAD = 'D A7 D D7 G D/A A7 D';
const CALL = `
  A4!:1 A4 D5:2 F#5!:3 E5:1 | C#5:1 E5 A5:2 G5:2 E5:2 |
  D5:1 F#5 A5:2 F#5:1 D5 A4 D5 | C5!:3 B4:1 A4:2 F#4:2 |
  G4:1 B4 D5 G5 B5!:2 G5:2 | A5:1 F#5 D5 A4 F#4:2 A4:2 |
  E5:1 C#5 A4 E5 G5:2 C#5:2 | D5!:3 A4:1 D5!:2 r:2 |
`;
const FEATHER = `
  B4:1 C5 D5 E5 G5:2 D5:2 | A5:1 G5 F#5 E5 D5:2 r:2 |
  C5:1 D5 E5 G5 A5!:2 G5:1 E5 | G5:2 D5:2 G5:3 F#5:1 |
  E5:1 G5 A5 G5 E5:2 B4:2 | C#5:1 E5 A5 E5 C#5:2 A4:2 |
  D5:1 E5 F#5 G5 A5!:2 F#5:2 | E5:2 C#5:2 A4!:2 r:2 |
`;
function march():Part[] {
  return [
    bass('tuba','b!:2 5:2 b!:2 5:2 | b!:2 5:2 3:1 5 8:2',{lo:'A1',hi:'D3',vel:.84}),
    comp('brassSoft',"r:1 c':1 r:1 c':1 r:1 c':1 r:1 c':1",{lo:'D3',hi:'A4',vel:.63}),
    play('bassDrum','X...x...|X...x..o',.74),play('snare','x.oxX.o.|x.xxXoxx',.76),
  ];
}

export const pollo: SongDef = {
  id: 'b_pollo',bpm:132,stepsPerBeat:2,barSteps:8,scale:'D major',gainDb: -0.9,reverb:theatre,
  channels:ensemble({
    trumpet:-6.2,piccolo:-9.1,clarinet:-5.5,tuba:-5.6,brassSoft:-9.4,trombone:-6.6,
    snare:-11.3,bassDrum:-8.6,crash:-8.5,woodblock:-7.1,
  }),
  sections:{
    crow:bar('D A7',mel('trumpet','A4!:1 A4 D5!:2 F#5!:3 E5:1 | C#5!:2 A4!:2 r:4 |'),play('snare','X...X..o|X.x.oxox',.89)),
    dawn:bar(ROAD,mel('trumpet',CALL,{vel:.87}), ...march()),
    plume:bar('G D7 C G Em A7 D A7',mel('piccolo',FEATHER,{vel:.81,oct:1}),mel('clarinet',FEATHER,{vel:.84}), ...march()),
    strut:bar(ROAD,mel('tuba',CALL,{oct:-2,vel:.86}),harm('trombone',CALL,{oct:-1,vel:.72}),
      comp('clarinet',"r:2 c':2 r:2 c':2",{n:2,vel:.61}),play('woodblock','x..ox.o.|x.o.xoxo',.78),play('snare','..x...o.',.6)),
    sunrise:bar(ROAD,mel('trumpet',CALL,{vel:.84}),mel('piccolo',CALL,{vel:.67,oct:1,minDur:2}),harm('trombone',CALL,{oct:-1,vel:.71}),...march(),play('crash','X.......',.56,0,1)),
    salute:bar('G D/A A7 A7',mel('clarinet','G4:1 B4 D5 G5 B5:2 G5:2 | F#5:1 A5 F#5 D5 A4:2 F#4:2 | E4:1 A4 C#5 E5 A5!:2 G5:2 | E5!:2 C#5!:2 r:4 |'),
      play('snare','XoXoXoXo|X...x.ox',.8),play('bassDrum','X.......',.77)),
  },
  form:['crow','dawn','plume','strut','sunrise','salute'],loopFrom:1,
};
