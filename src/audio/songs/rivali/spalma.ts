/** Velvet tango • Il Duca Spalmabile
 * The duke steps in on the upbeat. The bass circles his heels in a habanera under an argument between accordion and violin. */
import { arp, bass, comp, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(16);
const COCOA = 'Am E7 E7 Am Dm Am B7 E7';
const DUKE = `
  r:2 E4:1 F4 E4!:3 C4:1 A3:4 C4:2 E4:2 | D4:3 C4:1 B3:4 r:2 B3:2 D4:2 F4:2 |
  E4!:3 D4:1 G#3:4 B3:2 C4:1 D4 E4:2 G#4:2 | A4:3 G4:1 F4:2 E4:2 C4!:4 r:4 |
  r:2 A4:1 Bb4 A4!:3 F4:1 D4:4 F4:2 A4:2 | G4:3 F4:1 E4:4 C4:2 D4:2 E4:2 A4:2 |
  F#4:3 E4:1 D#4:2 B3:2 D#4:2 F#4:2 A4:2 B4:2 | G#4!:3 F4:1 E4:4 B3!:2 r:2 E4!:2 r:2 |`;
const SILK = `
  A4:2 C5:2 F5:6 E5:2 D5:2 C5:2 | B4:3 C5:1 D5:4 G#5:6 F5:2 |
  E5:4 C5:3 B4:1 A4:4 E5:4 | G5:2 E5:2 C5:4 A4:6 C#5:2 |
  D5:3 E5:1 F5:2 A5:2 G5:4 F5:4 | E5:6 A4:2 C5:2 B4:2 C5:2 E5:2 |
  F5:3 E5:1 D5:2 F5:2 E5:2 D5:2 C5:2 B4:2 | B4:3 G#4:1 E4:4 G#4:2 B4:2 D5:2 F5:2 |`;
function dance(): Part[] {
  return [
    bass('uprightBass','b!:3 5:1 8:2 5:2 b!:3 5:1 8:2 a:2',{lo:'E1',hi:'B2',vel:.92}),
    comp('piano',"c'!:3 r:1 r:2 c':2 r:4 c':2 r:2",{lo:'A2',hi:'E4',vel:.76}),
    play('castanets','X..x..x...o.x.x.|X..x..X...x.xxx.',.72),
    play('bassDrum','x.......x.....o.',.74),
  ];
}
export const spalma: SongDef = {
  id: 'b_spalma',bpm:128,stepsPerBeat:4,barSteps:16,scale:'A minor',gainDb: -1.3,reverb:chamber,
  channels:ensemble({
    accordionDry:-4.4,violin:-6.2,guitar:-4.6,piano:-6.3,clarinet:-5.5,uprightBass:-4.2,
    castanets:-6.4,bassDrum:-9.2,slapstick:-8.5,
  }),
  sections:{
    cloak:bar('Am E7',mel('piano','A2!:3 E3:1 A3:2 C4:2 E4:1 F4 E4 D4 C4:2 A3:2 | E3!:3 G#3:1 B3:2 D4:2 E4!:2 r:2 E5!:2 r:2 |'),
      play('castanets','X..x..x.....X...|X..x..x.X...X...',.8),play('slapstick','............X...',.66,1,2)),
    duke:bar(COCOA,mel('accordionDry',DUKE,{vel:.93}),...dance()),
    velvet:bar('F E7 Am A7 Dm Am Dm E7',mel('violin',SILK,{vel:.92}),
      arp('guitar','0:2 2 3 2 1 3 2 1',{lo:'A2',hi:'G4',vel:.86}),
      bass('uprightBass','b:4 5:4 3:4 5:4',{lo:'F1',hi:'C3',vel:.87}),
      play('castanets','...o..x.....x...',.63)),
    twist:bar('Dm Am E7 E7',mel('clarinet','F4:1 E4 D4 A3 D4:2 F4:2 A4!:3 G4:1 F4:4 | E4:1 D4 C4 A3 C4:2 E4:2 A4!:3 B4:1 C5:4 | B4:1 C5 B4 A4 G#4:2 F4:2 E4:1 F4 E4 D4 B3:2 G#3:2 | E3!:3 G#3:1 B3:2 D4:2 G#4!:2 r:2 B4!:2 r:2 |'),
      ...dance(),play('slapstick','............X...',.62,3,4)),
    kiss:bar(COCOA,mel('accordionDry',DUKE,{vel:.88}),mel('violin',DUKE,{vel:.83,oct:1}),...dance()),
  },
  form:['cloak','duke','velvet','twist','kiss'],loopFrom:1,
};
