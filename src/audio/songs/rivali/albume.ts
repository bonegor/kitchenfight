/** Ice ballet • La Regina di Neve
 * A celesta pirouette lands on the third beat. The queen skates through the violins as the floor breaks into hands of six. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { ensemble, meter, play, theatre } from './desk';

const bar = meter(12);
const RINK = 'Em B7 Em D7 G Am B7 B7';
const STAR = `
  E5:2 B4:1 E5 G5:2 F#5:2 E5!:2 r:2 | D#5:2 B4:1 D#5 F#5:2 E5:2 D#5!:2 r:2 |
  E5:1 F#5 G5 B5 E6:2 D6:2 B5:2 G5:2 | A5:3 F#5:1 D5:2 C5:2 A4!:4 |
  B4:2 D5:1 G5 B5:2 A5:2 G5!:2 r:2 | C5:2 E5:1 A5 C6:2 B5:2 A5!:2 r:2 |
  F#5:2 A5:1 C6 B5:2 A5:2 F#5:2 D#5:2 | B4:2 D#5:2 F#5:2 A5:2 B5!:2 r:2 |`;
const ICE = `
  G5:6 E5:4 G5:2 | A5:6 F#5:6 |
  B5:2 A5:2 G5:2 D5:2 B4:4 | E5:6 B4:6 |
  C5:2 D5:2 E5:2 F#5:2 G5:2 A5:2 | B5:6 G5:4 E5:2 |
  C6:3 B5:1 A5:4 F#5:4 | D#5:2 E5:2 F#5:2 A5:2 G5:2 F#5:2 |`;
function frost(): Part[] {
  return [
    bass('cello','b!:4 5:4 3:4',{vel:.85,lo:'C2',hi:'G3'}),
    comp('pizz',"r:4 c':2 r:2 c':2 r:2",{vel:.79,lo:'G3',hi:'E5'}),
    play('triangle','........x...|........o.o.',.64),play('bassDrum','x...........',.65),
  ];
}
export const albume: SongDef = {
  id: 'b_albume',bpm:156,stepsPerBeat:4,barSteps:12,scale:'E minor',gainDb: -2.4,reverb:theatre,
  channels:ensemble({
    celesta:-4.7,flute:-6,choirO:-8.1,violin:-6.6,pizz:-5.2,cello:-5.6,harp:-4.8,glock:-8,
    bassDrum:-9.7,triangle:-5.5,cymbal:-7.9,
  }),
  sections:{
    flurry:bar('Em Am F#7 B7',arp('harp','0:1 1 2 3 4 5 4 3 2 1 0 r',{lo:'C4',hi:'G5',vel:.87}),
      mel('glock','B5:2 r:6 G5:4 | A5:2 r:6 E5:4 | F#5:4 A#5:4 C#6:4 | B5!:6 r:6 |'),play('cymbal','X...........',.73,0,1)),
    star:bar(RINK,mel('celesta',STAR,{vel:.96}),...frost()),
    snow:bar(RINK,mel('flute',STAR,{vel:.92}),harm('violin',STAR,{vel:.75}),
      arp('harp','0:2 2 3 4 2 1',{lo:'C3',hi:'F4',vel:.64}),...frost()),
    ice:bar('C D7 G Em Am Em F#7 B7',mel('violin',ICE,{vel:.9}),mel('choirO',ICE,{oct:-1,vel:.81}),
      arp('celesta','0:1 1 2 3 4 3 2 3 1 2 0 1',{lo:'D4',hi:'G5',vel:.68}),
      bass('cello','b:6 5:6',{vel:.86,lo:'G2',hi:'E4'}),play('triangle','x.....o.....',.64)),
    turn:bar('C Am F#7 B7',mel('harp','C4:1 E4 G4 C5 E5 G5 E5 C5 G4 E4 C4 r | A3:1 C4 E4 A4 C5 E5 C5 A4 E4 C4 A3 r | F#3:1 A#3 C#4 F#4 A#4 C#5 E5 F#5 A#5 C#6 E6 r | D#6:2 B5:2 A5:2 F#5:2 D#5:2 B4:2 |'),
      play('bassDrum','x.....o.....',.68),play('triangle','......x...o.',.57)),
    storm:bar(RINK,mel('celesta',STAR,{vel:.9}),mel('violin',STAR,{vel:.85}),harm('flute',STAR,{vel:.72}),
      play('cymbal','X...........',.73,0,1),...frost()),
    crack:bar('Em Am Em B7',mel('celesta','E5:1 F#5 G5 B5 E6:2 r:2 B5!:4 | A5:1 B5 C6 E6 C6:2 r:2 A5!:4 | G5:1 A5 B5 E6 B5:2 r:2 G5!:4 | F#5:2 A5:2 F#5:2 D#5:2 B4!:2 r:2 |'),
      play('triangle','........x...',.63),play('bassDrum','x.......x...',.63)),
  },
  form:['flurry','star','snow','ice','turn','storm','crack'],loopFrom:1,
};
