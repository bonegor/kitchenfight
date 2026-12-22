/** Woodwind trio • La Banda del Baccello
 * Three players pass a single phrase around the pod. They only agree on the downbeat of the final chorus. */
import { comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(12);
const POD = 'Ab Eb7 Fm Cm Db Ab/Eb Bbm7 Eb7';
const PEA = `
  Eb4:1 F4 G4 Ab4!:2 C5:1 Eb5:3 C5:3 | Bb4:1 C5 Db5 Eb5:2 G5:1 Eb5:3 r:3 |
  C5:2 Ab4:1 F4:3 C5:2 F5:1 Ab5:3 | G5:1 F5 Eb5 D5:2 C5:1 G4:4 r:2 |
  F4:1 G4 Ab4 Db5:2 F5:1 Ab5:3 F5:3 | Eb5:2 C5:1 Ab4:3 C5:2 Eb5:1 G5:3 |
  Ab5:1 G5 F5 Db5:2 F5:1 Bb4:2 C5:1 Db5:3 | Eb5!:3 G4:3 Eb4:4 r:2 |
`;
const LOW = `
  Ab3:3 Eb3:3 r:3 C4:2 Ab3:1 | G3:3 Bb3:3 Db4:1 C4 Bb3 G3:3 |
  F3:3 C4:3 r:3 Ab3:2 F3:1 | G3:3 Eb3:3 C3:1 D3 Eb3 G3:3 |
  Db3:3 F3:3 Ab3:2 F3:1 Db3:3 | Eb3:1 Ab3 C4 Eb4:3 C4:2 Ab3:1 G3:3 |
  F3:3 Bb3:3 r:3 F3:2 Bb3:1 | G3:3 Eb3:3 Bb3:1 Db4 C4 Bb3:3 |
`;
const JUMP = `
  Ab4!:2 C5:1 F5:2 Eb5:1 C5:2 Ab4:1 F4:3 | G4:2 C5:1 E5:2 D5:1 C5:3 G4:3 |
  F4:2 Ab4:1 C5:2 F5:1 Ab5:2 G5:1 F5:3 | Eb5:1 F5 G5 Bb5:2 G5:1 Eb5:3 Db5:3 |
  C5:2 Eb5:1 Ab5:2 G5:1 Eb5:3 C5:3 | F5:1 Eb5 Db5 Ab4:2 F4:1 Db4:3 F4:3 |
  G4:2 Bb4:1 Db5:2 F5:1 G5:3 Bb5:3 | Eb5:3 Bb4:3 G4:3 r:3 |
`;
function taps():Part[] {
  return [
    comp('pizz',"c':3 r:3 c':2 r:1 c':3",{lo:'C3',hi:'G4',vel:.78}),
    play('woodblock','X..o..x..o..|X..o..x.o.ox',.76),
    play('tamb','...X.....x.o|...X..o..x.o',.7),
    play('kick','X.....x.....',.62),
  ];
}

export const piselli: SongDef = {
  id: 'b_piselli',bpm:110,stepsPerBeat:6,barSteps:12,scale:'Ab major',gainDb: -0.4,reverb:chamber,
  channels:ensemble({
    flute:-5.5,clarinet:-5.4,bassoon:-5,pizz:-6.3,woodblock:-7.9,tamb:-3,kick:-10.3,triangle:-6,
  }),
  sections:{
    count:bar('Ab Eb7',mel('bassoon','Ab3!:2 C4:1 Eb4!:3 r:6 | r:9 Eb3:3 |'),
      mel('clarinet','r:6 Ab4!:2 C5:1 Eb5!:3 | r:6 Bb4:3 G4:3 |'),mel('flute','r:12 | G5!:2 Bb5:1 Eb6!:3 r:6 |')),
    one:bar(POD,mel('clarinet',PEA,{vel:.92}),mel('bassoon',LOW,{vel:.85}),...taps()),
    two:bar(POD,mel('flute',PEA,{vel:.92}),harm('clarinet',PEA,{vel:.72}),mel('bassoon',LOW,{vel:.83}), ...taps()),
    three:bar('Fm C7 Fm Eb7 Ab Db Eb7 Eb7',mel('bassoon',JUMP,{vel:.9,oct:-1}),mel('flute',JUMP,{vel:.72,minDur:3}),
      comp('pizz',"r:3 c':3 r:3 c':3",{vel:.79}),play('triangle','X..o.....s..',.64),play('kick','X.....o.....',.6)),
    all:bar(POD,mel('flute',PEA,{vel:.82}),mel('clarinet',PEA,{vel:.78}),mel('bassoon',LOW,{vel:.87}),...taps()),
    split:bar('Db Ab/Eb Bbm7 Eb7',mel('clarinet','F4:1 G4 Ab4 Db5:2 F5:1 Ab5:3 F5:3 | r:12 | Db5:3 F5:3 Bb5:3 Ab5:3 | G5!:6 r:6 |'),
      mel('bassoon','r:12 | Eb3:1 Ab3 C4 Eb4:3 C4:2 Ab3:1 G3:3 | F3:3 Bb3:3 F3:3 Bb3:3 | Eb3!:6 r:6 |'),play('woodblock','X..o..x..o..',.72)),
  },
  form:['count','one','two','three','all','split'],loopFrom:1,
};
