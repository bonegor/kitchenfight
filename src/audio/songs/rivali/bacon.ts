/** Smoky blues • Il Fumaiolo
 * A twelve-bar blues. Listen for the chromatic climb of the trombone and the two rims after every puff. */
import { bass, comp, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(8);
const STOVE = 'E7 A7 E7 E7 A7 A7 E7 E7 B7 A7 E7 B7';
const SMOKE = `
  E3!:1 G3 G#3 B3 D4:2 B3:1 G#3 | A3:1 C4 C#4 E4 G4!:2 r:2 |
  E4!:3 D4:1 B3:2 G#3:2 | G3:1 G#3 B3 G#3 E3:2 r:2 |
  A3!:1 C4 C#4 E4 G4:2 E4:1 C#4 | A3:2 G3:2 E3:2 r:2 |
  G#3:1 B3 D4 E4 B3:2 G#3:2 | E3!:4 r:2 B2:1 Bb2 |
  B2:1 D3 D#3 F#3 A3:2 F#3:2 | A2:1 C3 C#3 E3 G3:2 E3:2 |
  E3:2 G3:1 G#3 B3:1 D4 E4 F4 | F#4!:2 A3:2 D#4:2 r:2 |
`;
const FIRE = `
  E5!:2 G5:1 G#5 B5:2 G#5:1 E5 | C#5:2 G4:2 r:1 A4 C5 C#5 |
  B4:1 D5 E5 F#5 G5:2 G#5:2 | B5:2 G#5:1 E5 D5:2 B4:2 |
  A4:1 A4 C5 C#5 E5:2 G5:2 | A5:3 G5:1 E5:1 C#5 A4 G4 |
  G#4:2 B4:1 D5 E5:2 G#5:2 | B5:1 A5 G#5 E5 D5:2 r:2 |
  F#5:1 D#5 B4 A4 F#4:2 A4:2 | C#5:2 G5:2 E5:1 C#5 A4 G4 |
  E4:1 G4 G#4 B4 D5:2 E5:2 | F#5!:2 D#5:2 B4:2 r:2 |
`;
function stomp(rolling=false):Part[] {
  return [
    bass('uprightBass',rolling?'b:2 3:2 5:2 a:2':'b:2 5:1 b:1 7:2 5:2',{lo:'E1',hi:'B2',vel:.87}),
    comp('epiano',"r:1 c!:2 c':1 r:2 c':2 | r:2 c':1 r:2 c!:2 r:1",{n:4,lo:'D3',hi:'A4',vel:.68}),
    play('kick','X...x..o|X..ox...',.77),play('snare','..X...x.|..X..oXo',.72),
    play('hatC','x.oxx.ox|x.xox.xo',.69),play('woodblock','......ox|......ox',.64),
  ];
}

export const bacon: SongDef = {
  id: 'b_bacon',bpm:144,stepsPerBeat:2,barSteps:8,swing:.32,scale:'E major',gainDb: 0.07,reverb:chamber,
  channels:ensemble({
    trombone:-4.3,clarinet:-5.7,epiano:-7.9,steelGuitar:-4.7, uprightBass:-2.8,
    kick:-10.3,snare:-11.6,hatC:-10.2,woodblock:-7.9,panClang:-8.4,
  }),
  sections:{
    spark:bar('E7 B7',mel('trombone','E3!:1 G3 G#3 B3 D4:2 E4:2 | D#4:2 B3:2 r:4 |'),
      play('kick','X...x...',.77),play('panClang','......ox',.69,1)),
    puff:bar(STOVE,mel('trombone',SMOKE,{vel:.88}), ...stomp()),
    flame:bar(STOVE,mel('clarinet',FIRE,{vel:.9}),mel('steelGuitar',FIRE,{vel:.77,oct:-1}), ...stomp(true)),
    blow:bar('B7 A7 E7 B7',mel('epiano','F#4:1 D#4 B3 A3 F#3:2 r:2 | E4:1 C#4 A3 G3 E3:2 r:2 | E3:1 G3 G#3 B3 D4:1 E4 G4 G#4 | F#4!:2 D#4:2 B3:2 r:2 |'),
      play('kick','X..ox...',.74),play('panClang','......ox',.58)),
    stack:bar(STOVE,mel('trombone',SMOKE,{vel:.85}),mel('clarinet',SMOKE,{oct:1,vel:.76}),
      comp('steelGuitar',"r:2 c':2 r:2 c':2",{lo:'C4',hi:'C5',vel:.62,strum:.012}),...stomp(true)),
  },
  form:['spark','puff','flame','blow','stack'],loopFrom:1,
};
