/** Rolling tarantella • Il Bolide
 * The meatball rolls across the bass strings. Four bars of two become three against two as the orbit tightens. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { ensemble, meter, play, theatre } from './desk';

const bar = meter(12);
const ORBIT = 'Cm G7 Cm Bb7 Eb Fm G7 G7';
const ROLL = `
  C4!:1 D4 Eb4 G4 Eb4 D4 C4:2 G3:1 C4:3 | B3:1 C4 D4 F4 D4 C4 B3:2 G3:1 D4:3 |
  Eb4:1 D4 C4 Eb4 G4 C5 G4:2 Eb4:1 C4:3 | D4:2 Bb3:1 F3:3 Ab3:2 Bb3:1 D4:3 |
  Eb4:1 F4 G4 Bb4 G4 F4 Eb4!:3 Bb3:3 | Ab3:2 C4:1 F4:2 G4:1 Ab4:2 G4:1 F4:3 |
  D4!:2 G4:1 F4:2 D4:1 B3:2 G3:1 D4:3 | G3!:2 B3:1 D4:2 F4:1 G4!:3 r:3 |
`;
const FALL = `
  G4!:2 C5:2 Eb5:2 G5:2 Eb5:2 C5:2 | D5:2 F5:2 Ab5:2 G5:2 F5:2 D5:2 |
  Eb5:2 G5:2 Bb5:2 G5:2 Eb5:2 Bb4:2 | D5:2 F5:2 G5:2 F5:2 D5:2 Bb4:2 |
  C5:2 Eb5:2 Ab5:2 G5:2 Eb5:2 C5:2 | G4:2 C5:2 Eb5:2 G5:2 Eb5:2 C5:2 |
  F5:1 G5 Ab5 F5 D5 C5 B4:2 D5:2 F5:2 | G5!:4 D5:4 B4:4 |
`;
function orbit():Part[] {
  return [
    bass('contrabass','b!:3 5:2 3:1 b!:2 5:1 8:3',{lo:'F1',hi:'B2',vel:.81}),
    comp('brass',"r:3 c':3 r:3 c':3",{lo:'D3',hi:'A4',vel:.63}),
    play('bassDrum','X.....x.....|X..o..x....o',.74),
    play('snare','x.ox.ox.ox.o|x.ox.ox.oxox',.76),
    play('tamb','X...x...x...',.75),
  ];
}

export const polpetta: SongDef = {
  id: 'b_polpetta',bpm:131,stepsPerBeat:6,barSteps:12,scale:'C minor',gainDb: -2.5,reverb:theatre,
  channels:ensemble({
    piano:-6,bassoon:-5.5,contrabass:-4.3,brass:-8,trumpet:-6.3,mandolin:-4.1,violin:-6.3,
    bassDrum:-9.3,snare:-11.6,tamb:-3.2,crash:-8,
  }),
  sections:{
    launch:bar('Cm G7 Cm G7',mel('piano','C3!:1 D3 Eb3 G3 C4 D4 Eb4 G4 C5 Eb5 G5 C6 | B5:1 G5 F5 D5 B4 G4 F4 D4 B3 G3 F3 D3 | C3!:3 G3:3 C4:3 G4:3 | B4:2 D5:1 G5!:3 r:6 |'),
      play('bassDrum','X.....o..x..',.81),play('crash','X...........',.65,0,1)),
    roll:bar(ORBIT,mel('bassoon',ROLL,{vel:.94}),mel('piano',ROLL,{vel:.75}),...orbit()),
    speed:bar(ORBIT,mel('violin',ROLL,{vel:.92,oct:1}),mel('mandolin',ROLL,{vel:.75,oct:1}),...orbit()),
    fall:bar('Cm Dm7b5 Eb Bb Ab Cm/G Dm7b5 G7',mel('trumpet',FALL,{vel:.88}),
      arp('piano','0:1 1 2 3 2 1 0 1 2 3 4 5',{vel:.77,lo:'C3',hi:'G4'}),
      bass('contrabass','b!:4 5:4 8:4',{lo:'F1',hi:'C3'}),play('tamb','X...x...x...',.81),play('snare','x..o..x..x.o',.67)),
    return:bar(ORBIT,mel('violin',ROLL,{oct:1,vel:.86}),mel('bassoon',ROLL,{vel:.87}),harm('trumpet',ROLL,{vel:.68,oct:1}), ...orbit()),
    spin:bar('Cm Fm Cm G7',mel('mandolin','C5:1 D5 Eb5 G5 Eb5 D5 C5:3 G4:3 | Ab4:1 C5 F5 Ab5 F5 C5 Ab4:3 F4:3 | G4:1 C5 Eb5 G5 Eb5 C5 G4!:3 C4:3 | B3:1 D4 G4 B4 D5 F5 G5!:3 r:3 |'),
      play('snare','X.....x..o.o|X..o..x.oxox',.77),play('bassDrum','X.....o.....',.8)),
  },
  form:['launch','roll','speed','fall','return','spin'],loopFrom:1,
};
