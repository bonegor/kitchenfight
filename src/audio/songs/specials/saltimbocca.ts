/** Un salto e via • Saltimbocca
 * A two-note leap changes hands on each half of the bar. The middle strain puts the drum on the opposite foot. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from '../rivali/desk';

const bar = meter(12);
const CUT = 'G D7 G G7 C G/B Am7 D7';
const LEAP = `
  D4!:2 G4:1 B4:3 G4!:2 B4:1 D5:3 | A4:2 F#4:1 D4:2 F#4:1 A4!:3 C5:3 |
  B4:2 A4:1 G4:3 D5:2 C5:1 B4:3 | G4:1 A4 B4 C5 D5 E5 F5!:3 D5:3 |
  E5:2 G5:1 C5:3 E5:2 G5:1 C5:3 | B4:2 D5:1 G4:3 D4:2 G4:1 B4:3 |
  A4:2 B4:1 C5:2 D5:1 E5!:2 C5:1 A4:3 | F#4:2 A4:1 D5!:3 r:3 D5:2 C5:1 |
`;
const CHATTER = `
  B4!:1 A4 G4 D5:2 B4:1 G4:2 D4:1 G4:3 | F#4:1 G4 A4 C5:2 A4:1 F#4:2 A4:1 D5:3 |
  G5:3 D5:2 B4:1 G4:3 B4:3 | D5:2 G5:1 F5:3 D5:2 B4:1 G4:3 |
  G4:2 C5:1 E5:2 G5:1 A5:3 G5:2 E5:1 | D5:2 C5:1 B4:2 A4:1 G4:1 A4 B4 C5 D5 B4 |
  A4:3 E5:3 C5:2 B4:1 A4:3 | D5:2 C5:1 A4:2 F#4:1 D4!:3 r:3 |
`;
const GREEN = 'Em B7 Em D7 G Am A7 D7';
const SAGE = `
  E5:2 B4:1 G4:2 B4:1 E5:2 F#5:1 G5:3 | F#5:4 E5:2 D#5:2 C5:1 B4:3 |
  G4:2 B4:1 E5:3 B4:2 E5:1 G5:3 | F#5:2 E5:1 D5:3 C5:2 A4:1 F#4:3 |
  G4:3 D5:3 B4:3 G4:3 | A4:2 C5:1 E5:2 G5:1 A5:4 G5:2 |
  E5:2 C#5:1 A4:2 C#5:1 E5:2 G5:1 E5:3 | D5!:4 A4:2 F#4:2 A4:1 C5:3 |
`;
function skip(turn=false):Part[] {
  return [
    bass('uprightBass','b!:3 5:2 r:1 b:2 3:1 5:3 | b!:3 5:3 8:2 5:1 3:2 a:1',{vel:.85,lo:'E1',hi:'B2'}),
    comp('guitar',"r:3 c':2 c':1 r:3 c!:3 | r:2 c':1 c!:3 r:2 c':1 c':2 c':1",{lo:'A3',hi:'C5',strum:.007,vel:.67}),
    play('tamb',turn?'o..X.oo..Xo.|o..X..o..Xox':'X.ox..X.ox.o|X..x.oX.oxo.',.8),
    play('castanets',turn?'..x..o..x.o.|..x..o..xox.':'...o.o...x..|...o.o...xox',.67),
    play('kick','x.....o.....|x.....o..s..',.53),
  ];
}

export const saltimbocca: SongDef = {
  id:'saltimbocca', bpm:123, stepsPerBeat:6, barSteps:12, scale:'G major',
  gainDb: -2.29, reverb:chamber, humanize:.0034,
  channels:ensemble({
    clarinet:-5.2, accordion:-5.6, violin:-6.2, mandolin:-3.8, flute:-5.9, pizz:-6.3, strStab:-9.3,
    guitar:-7.45, uprightBass:-2.7, kick:-10.2, tamb:-3.7, castanets:-7.9, triangle:-5.2,
  }),
  sections:{
    hop:bar('G G D7 D7',
      mel('pizz','G3!:2 B3:1 D4:3 r:6 | G3!:2 D4:1 B3:3 r:6 | F#3:2 A3:1 D4:2 F#4:1 A4:3 F#4:3 | D4!:3 A3:3 D3:6 |'),
      mel('clarinet','r:6 G4!:2 B4:1 D5:3 | r:6 G4:2 D5:1 B4:3 | r:6 D5:2 A4:1 F#4:3 | D4!:3 r:3 D5:2 C5:1 A4:3 |'),
      play('castanets','X..o..x..o..|X..o..x.oxox',.78)),
    leaf:bar(CUT,mel('clarinet',LEAP,{vel:.92}), ...skip()),
    steps:bar(CUT,mel('mandolin',CHATTER,{vel:1}),harm('violin',CHATTER,{vel:.69}),
      comp('pizz',"c':3 r:3 c':3 r:3",{vel:.72}), ...skip()),
    salt:bar(GREEN,mel('violin',SAGE,{vel:.9}),arp('mandolin','0:2 1:1 2:3 3:2 2:1 1:3',{lo:'G3',hi:'A4',vel:.73}), ...skip(true)),
    turn:bar(GREEN,mel('accordion',SAGE,{vel:.89}),harm('clarinet',SAGE,{vel:.71}), ...skip(true),
      play('triangle','X...........|.........o..',.5)),
    dip:bar(CUT,mel('pizz',LEAP,{oct:-1,vel:.93}),mel('flute',LEAP,{vel:.7,minDur:3}),
      arp('guitar','0:2 1:1 2:2 1:1 3:2 2:1 1:3',{vel:.84,lo:'E3',hi:'A4'}),
      play('castanets','...x.o...x.o|...x.o...xox',.62)),
    whirl:bar(CUT,mel('accordion',CHATTER,{vel:.86}),mel('mandolin',CHATTER,{vel:.84}),
      harm('violin',CHATTER,{vel:.68}),...skip(true)),
    jump:bar(GREEN,mel('flute',SAGE,{vel:.9}),mel('clarinet',SAGE,{oct:-1,vel:.78}),
      comp('strStab',"r:3 c!:2 r:1 r:3 c':3",{vel:.62}),...skip()),
    fly:bar(CUT, mel('violin',LEAP,{vel:.87}),harm('accordion',LEAP,{vel:.76}),mel('mandolin',LEAP,{vel:.8}),
      ...skip(),play('triangle','X...........',.54,6)),
    land:bar('C G Am D7',mel('clarinet','E5!:2 G5:1 C5:3 G4:3 E4:3 | D4:2 G4:1 B4:3 D5:3 G5:3 | E5:2 D5:1 C5:2 B4:1 A4:3 C5:3 | D5!:3 D4:3 r:6 |'),
      bass('pizz','b!:3 5:3 8:3 5:3',{lo:'C3',hi:'C4'}),play('tamb','X..x..x..x.o|X..x..o.o.ox',.87)),
  },
  form:['hop','leaf','steps','salt','turn','dip','whirl','jump','fly','land'],loopFrom:1,
};
