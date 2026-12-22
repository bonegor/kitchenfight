/** Sea jig • Il Limoncello Pirata
 * The pirate calls in a growling accordion. Three fiddles answer at the waterline and a high whistle sights the coast. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { ensemble, meter, play, theatre } from './desk';

const bar = meter(12);
const SURF = 'Dm C Dm A7 Dm Bb A7 Dm';
const HOOK = `
  D4!:2 A3:1 D4:2 F4:1 A4:2 G4:1 F4:2 D4:1 | E4:1 F4 G4 E4:2 C4:1 G3:3 C4:3 |
  D4!:2 A3:1 D4:2 F4:1 A4:1 Bb4 A4 G4:2 F4:1 | E4!:3 C#4:2 D4:1 E4:2 F4:1 E4:3 |
  D4:1 E4 F4 A4:2 D5:1 C5:1 Bb4 A4 F4:2 D4:1 | Bb3:2 D4:1 F4:2 Bb4:1 A4:2 G4:1 F4:3 |
  E4!:2 A3:1 A3:2 C#4:1 E4:1 F4 E4 D4:2 C#4:1 | D4!:3 A3:3 D4!:3 r:3 |`;
const LEMON = `
  C5:2 D5:1 F5:3 F5:2 E5:1 D5:2 C5:1 | G4:3 E5:3 D5:1 E5 D5 C5:3 |
  D5:2 F5:1 A5:3 G5:2 F5:1 E5:2 D5:1 | F5!:3 D5:3 Bb4:3 D5:3 |
  C5:1 D5 E5 F5:2 A5:1 G5:2 F5:1 E5:3 | D5:2 G5:1 F5:2 D5:1 Bb4:2 A4:1 G4:3 |
  A4:2 C#5:1 E5:2 A5:1 G5:2 F5:1 E5:3 | C#5:3 E5:2 F5:1 E5:3 A4!:3 |`;
function sail():Part[] {
  return [
    bass('cello','b!:3 5:2 8:1 b!:3 5:3',{lo:'C2',hi:'G3',vel:.87}),
    comp('steelGuitar',"r:3 c':2 c':1 r:3 c':3",{vel:.81,lo:'G3',hi:'F5'}),
    play('bassDrum','X.....x.....|X.....x..o..',.8),
    play('tamb','x.ox.ox.ox.o|x.ox.ox.xoxo',.81),play('snare','...x.....x..|...x....ox.o',.67),
  ];
}
export const limoncello: SongDef = {
  id: 'b_limoncello',bpm:115,stepsPerBeat:6,barSteps:12,scale:'D minor',gainDb: -3.3,reverb:theatre,
  channels:ensemble({
    accordion:-6.3,steelGuitar:-5.5,cello:-6.1,flute:-6.2,violin:-6.4,strings:-8,brass:-7.9,horn:-6,
    bassDrum:-9.8,snare:-11.6,tamb:-3.5,crash:-8,
  }),
  sections:{
    flag:bar('Dm C Bb A7',mel('horn','D4!:6 A3:3 F4:3 | E4:3 G4:2 E4:1 C4:3 G3:3 | D4:3 F4:3 Bb4:3 F4:3 | E4:2 F4:1 G4:3 A4!:3 r:3 |'),
      play('snare','X.....x..o.o|X.....x..o.o|X..x..x..x..|xoxoX.X.....',.77),play('bassDrum','X.....x.....',.84)),
    bottle:bar(SURF,mel('accordion',HOOK,{vel:.93}),...sail()),
    mast:bar(SURF,mel('violin',HOOK,{vel:.91,oct:1}),harm('violin',HOOK,{vel:.62,oct:1}),
      mel('strings',HOOK,{vel:.67}),...sail()),
    wake:bar('F C Dm Bb F Gm A7 A7',mel('flute',LEMON,{vel:.93}),
      arp('steelGuitar','0:1 1 2 3 2 1 0 1 2 3 2 1',{lo:'G3',hi:'D5',vel:.76}),
      bass('cello','b:6 5:3 8:3',{lo:'D2',hi:'F3',vel:.75}),play('tamb','x..x.ox..x.o',.71)),
    deck:bar('Bb F Gm A7',mel('horn','F4!:3 D4:2 F4:1 Bb4:3 A4:3 | A4:2 F4:1 C4:3 F4:6 | G4!:3 D4:2 G4:1 Bb4:3 G4:3 | A4:2 Bb4:1 A4:2 G4:1 E4:3 C#4!:3 |'),
      comp('brass',"c':3 r:3 c':3 r:3",{lo:'C3',hi:'G4',vel:.64}),...sail()),
    chase:bar(SURF,mel('accordion',HOOK,{vel:.93}),mel('violin',HOOK,{vel:.86,oct:1}),mel('flute',HOOK,{vel:.66,oct:1}),
      play('crash','X...........',.65,0,1),...sail()),
    foam:bar('Dm C Bb A7',mel('accordion','D4:1 E4 F4 G4 A4 Bb4 A4:2 G4:1 F4:3 | E4:1 F4 G4 A4 G4 F4 E4:2 D4:1 C4:3 | D4:2 F4:1 Bb4:3 F4:3 D4:3 | A3:1 B3 C#4 D4 E4 F4 E4!:3 r:3 |'),
      play('snare','X..x..x.o.o.|x..o..x....o|x.ox.ox.ox.o|X..X..X..ooo',.8),play('bassDrum','X.....o.....',.76)),
  },
  form:['flag','bottle','mast','wake','deck','chase','foam'],loopFrom:1,
};
