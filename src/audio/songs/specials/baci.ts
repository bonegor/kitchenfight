/** Due metà • Baci di dama
 * Two pianists start a register apart. The halves touch on the third beat, leaving a gap for the chocolate before they play together. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from '../rivali/desk';

const bar = meter(16);
const HALF = 'Eb Cm7 Fm7 Bb7 Gm7 C7 Fm7 Bb7';
const TOP = `
  G4!:3 Bb4:1 Eb5:2 G5:2 r:4 Bb4:2 G4:2 | C5:3 Eb5:1 G5:2 Bb5:2 G5:4 r:4 |
  Ab5:3 G5:1 F5:2 Eb5:2 r:4 C5:2 Ab4:2 | D5:2 F5:2 Eb5:2 D5:2 Bb4:4 r:4 |
  G4:3 Bb4:1 D5:2 F5:2 r:4 D5:2 Bb4:2 | E5:2 G5:2 Bb5:2 G5:2 E5:4 r:4 |
  F5:3 Eb5:1 C5:2 Ab4:2 r:4 Bb4:2 C5:2 | D5:3 C5:1 Bb4:2 Ab4:2 F4:6 r:2 |
`;
const BASE = `
  r:6 Bb3:2 G3!:2 Bb3:2 Eb4:4 | r:8 G3:2 Eb4:2 C4:2 G3:2 |
  r:6 C4:2 Ab3:2 C4:2 F4:4 | r:8 F4:2 D4:2 Bb3:2 Ab3:2 |
  r:6 D4:2 Bb3:2 D4:2 G4:4 | r:8 C4:2 E4:2 G4:2 Bb4:2 |
  r:6 Ab3:2 C4:2 F4:2 Eb4:4 | Bb3:4 F3:4 D3:4 Bb3:4 |
`;
const FILL = 'Ab Eb/G Fm7 Cm Db Ab/C F7 Bb7';
const KISS = `
  C5:4 Eb5:2 F5:2 Ab5:4 G5:2 F5:2 | G5:3 Eb5:1 Bb4:4 G4:6 r:2 |
  Ab4:4 C5:2 Eb5:2 F5:4 C5:2 Ab4:2 | G4:3 C5:1 Eb5:4 G5:6 r:2 |
  Ab5:3 F5:1 Db5:4 F5:4 Ab5:4 | C6:3 Bb5:1 Ab5:2 G5:2 Eb5:4 C5:4 |
  A4:2 C5:2 Eb5:2 F5:2 G5:3 F5:1 Eb5:2 C5:2 | D5:4 Bb4:4 F4:4 Ab4:4 |
`;
function pairs():Part[] {
  return [
    bass('uprightBass','b:4 5:3 r:1 8:4 3:2 a:2',{lo:'G1',hi:'D3',vel:.84}),
    comp('pizz',"r:4 c':2 r:2 r:4 c':3 c':1",{lo:'C3',hi:'A4',n:3,vel:.77}),
    play('woodblock','....o.......x..s|....o....s..x...',.63),
    play('shaker','x..ox.oxx.oxo.ox|x.oxx.osx.oxo.o.',.67),
  ];
}

const ivory = {inst:'piano',gain:-4.6,pan:-.27,send:.18,hum:.49};
export const baci: SongDef = {
  id:'baci', bpm:123, stepsPerBeat:4, barSteps:16, swing:.14, scale:'Eb major', gainDb: 0.7,reverb:chamber,
  channels:ensemble({
    prima:ivory, seconda:{...ivory,pan:.28,gain:-5.5}, uprightBass:-3.1, pizz:-6.6, clarinet:-5.7, violin:-6.6,
    mandolin:-3.6, celesta:-6.4, woodblock:-7.9, shaker:-4.6, triangle:-5.4,
  }),
  sections:{
    two:bar('Eb Bb7',mel('prima','G4!:3 Bb4:1 Eb5:2 G5:2 r:8 | D5:2 F5:2 Bb5!:4 r:8 |'),
      mel('seconda','r:8 G3:3 Bb3:1 Eb4:2 G4:2 | r:8 D4:2 F4:2 Bb4!:2 r:2 |'),play('triangle','X...............',.56)),
    halves:bar(HALF,mel('prima',TOP,{vel:.91}),mel('seconda',BASE,{vel:.88}), ...pairs()),
    sugar:bar(HALF,mel('mandolin',TOP,{vel:.96}),mel('clarinet',BASE,{vel:.86}), ...pairs()),
    seam:bar(FILL,mel('violin',KISS,{vel:.91}),harm('prima',KISS,{vel:.76}),
      arp('seconda','0:2 2 3 2 1 2 3 4',{lo:'Bb2',hi:'C4',vel:.73}),play('triangle','o...........s...',.62),...pairs()),
    kiss:bar(FILL,mel('prima',KISS,{vel:.9}),harm('clarinet',KISS,{vel:.83}),mel('celesta',KISS,{vel:.68,minDur:4}),...pairs()),
    plate:bar(HALF,mel('prima',TOP,{vel:.85}),mel('seconda',BASE,{vel:.86}),mel('mandolin',TOP,{vel:.76}),
      play('triangle','X...........o...|........s.......',.55), ...pairs()),
  },
  form:['two','halves','sugar','seam','kiss','plate'],loopFrom:1,
};
