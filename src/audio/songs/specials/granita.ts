/** Ghiaccio al sole • Granita
 * Cool notes against the rattle of the market. A mandolin and a whistle trade sixes, breaking into groups of three at the end. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from '../rivali/desk';

const bar = meter(12);
const LEMON = 'A E7 F#m C#m D A/E Bm7 E7';
const CUT = `
  E5!:2 C#5:1 A4:2 C#5:1 E5:2 F#5:1 G#5:3 | A5:2 G#5:1 F#5:2 E5:1 D5:2 B4:1 G#4:3 |
  A4:2 C#5:1 F#5:3 C#5:2 E5:1 F#5:3 | G#5:2 E5:1 C#5:3 B4:3 G#4:3 |
  F#4:2 A4:1 D5:3 F#5:2 E5:1 D5:3 | C#5:3 A4:2 C#5:1 E5:4 C#5:2 |
  D5:2 C#5:1 B4:2 A4:1 F#4:2 A4:1 B4:3 | G#4:2 B4:1 D5:2 E5:1 E5!:4 r:2 |
`;
const ICE = 'F#m D A C#7 F#m B7 Bm7 E7';
const ZEST = `
  C#5:4 E5:2 F#5:2 E5:2 C#5:2 | D5:3 F#5:1 A5:2 F#5:2 E5:2 D5:2 |
  E5:4 C#5:2 A4:2 B4:2 C#5:2 | G#4:2 C#5:2 F5:2 G#5:4 B4:2 |
  A4:3 B4:1 C#5:2 E5:2 C#5:2 A4:2 | F#4:2 B4:2 D#5:2 F#5:4 A5:2 |
  B5:2 A5:2 F#5:2 D5:2 C#5:2 B4:2 | E5!:3 B4:3 G#4:4 r:2 |
`;
function wheel(tilt=false):Part[] {
  return [
    bass('uprightBass','b!:4 5:2 b:3 3:1 5:2',{lo:'E1',hi:'B2',vel:.85}),
    arp('guitar',tilt?'0:2 2 3 4 3 1':'0:2 1:1 2:3 3:2 2:1 1:3',{lo:'G3',hi:'C5',vel:.76}),
    play('tamb',tilt?'X...x...x...|X..o..x..o.x':'X..o..x.ox.o|X..o..x.oxox',.71),
    play('shaker','x.ox.ox.ox.o|x.ox.ox.ooso',.64),
    play('triangle','X...........|......s.....',.5,4),
  ];
}

export const granita: SongDef = {
  id:'granita', bpm:103, stepsPerBeat:6, barSteps:12, scale:'A major', gainDb: -1.28, reverb:chamber,
  channels:ensemble({
    guitar:-5.5, uprightBass:-3, mandolin:-4.65, flute:-5.9, accordion:-5.8, clarinet:-5.5, celesta:-6.2,
    pizz:-6.2, tamb:-3, shaker:-4.6, triangle:-5.1,
  }),
  sections:{
    open:bar('A D A/E E7',mel('celesta','A5!:2 E5:1 C#5:3 A4:3 r:3 | D5:2 F#5:1 A5:3 D6:4 A5:2 | E5:2 A5:1 C#6:3 A5:2 E5:1 C#5:3 | D5:2 B4:1 G#4:3 E5!:3 r:3 |'),
      comp('pizz',"c':3 r:3 c':3 r:3",{vel:.79}), play('tamb','X.....o..x..',.64)),
    lemon:bar(LEMON,mel('mandolin',CUT,{vel:.95}),harm('clarinet',CUT,{vel:.66}),...wheel()),
    ice:bar(ICE,mel('flute',ZEST,{vel:.9}),mel('celesta',ZEST,{minDur:3,vel:.63}), ...wheel(true)),
    market:bar(LEMON,mel('accordion',CUT,{vel:.88}),comp('pizz',"r:3 c':3 r:3 c':3",{vel:.7}), ...wheel()),
    shade:bar(ICE,mel('clarinet',ZEST,{vel:.86,oct:-1}),mel('mandolin',ZEST,{vel:.82,tremMin:4}),
      arp('guitar','0:2 1 2 3 2 1',{vel:.79}),play('shaker','x.oo..x.oo..',.64)),
    press:bar(ICE,mel('accordion',ZEST,{vel:.84}),harm('flute',ZEST,{vel:.7}),mel('celesta',ZEST,{vel:.66,minDur:2}), ...wheel(true)),
    lift:bar(LEMON,mel('flute',CUT,{vel:.81}),mel('mandolin',CUT,{vel:.85}),harm('clarinet',CUT,{vel:.73}), ...wheel()),
    sun:bar('D A Bm7 E7',mel('celesta','F#5:2 E5:2 D5:2 A4:2 D5:2 F#5:2 | E5:3 C#5:3 A4:4 r:2 | D5:2 B4:2 F#4:2 B4:2 D5:2 F#5:2 | E5!:3 D5:3 B4:3 G#4:3 |'),
      bass('pizz','b:4 5:4 8:4',{lo:'C3',hi:'E4'}),play('triangle','x...o...s...',.53)),
  },
  form:['open','lemon','ice','market','shade','press','lift','sun'],loopFrom:1,
};
