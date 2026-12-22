/** Slide polka • Il Filante
 * An elastic polka. The clarinet races up to the bar line and the trombone pulls the last three notes back down. */
import { bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(8);
const STRING = 'F C7 C7 F Bb F/C G7 C7';
const PULL = `
  F4:1 G4 A4 Bb4 C5!:2 F5:2 | E5:1 Eb5 D5 Db5 C5:2 G4:2 |
  E4:1 G4 Bb4 C5 E5:2 G5:2 | F5!:3 E5:1 D5:1 C5 B4 Bb4 |
  A4:1 Bb4 B4 C5 D5:2 F5:2 | A5!:2 G5:1 F5 C5:2 A4:2 |
  B4:1 D5 F5 G5 B5!:2 G5:2 | G5:1 Gb5 F5 E5 C5!:2 r:2 |
`;
const TUG = `
  C4:2 A3:2 F3:2 r:2 | r:4 Bb3:1 A3 Ab3 G3 |
  C3:2 E3:2 G3:2 C4:2 | A3:1 Bb3 B3 C4 F4:2 r:2 |
  D4:2 Bb3:2 F3:2 D3:2 | C3:2 r:2 C4:1 B3 Bb3 A3 |
  G3:2 B3:2 D4:2 F4:2 | E4:2 C4:2 G3:2 E3:2 |
`;
const STRETCH = `
  A4!:3 Bb4:1 C5:1 D5 E5 F5 | G5:2 E5:2 C5:3 Bb4:1 |
  A4:2 C5:2 F5:2 A5:2 | G5:2 F5:2 Eb5:2 C5:2 |
  D5:1 F5 G5 A5 Bb5!:3 A5:1 | G5:2 F5:2 D5:2 Bb4:2 |
  C5:1 D5 E5 F5 G5:2 Bb5:2 | A5:2 G5:1 F5 F5!:2 r:2 |
`;
function polka():Part[] {
  return [
    bass('tuba','b!:2 5:2 8:2 5:2 | b!:2 5:2 3:2 5:2',{lo:'A1',hi:'C3',vel:.84,gate:.77}),
    comp('accChord',"r:1 c':1 r:1 c':1 r:1 c':1 r:1 c':1",{lo:'G3',hi:'C5',vel:.62}),
    play('snare','..X...xo|..X..oXo',.72),play('bassDrum','X...x...',.73),
  ];
}

export const bocconcino: SongDef = {
  id: 'b_bocconcino',bpm:156,stepsPerBeat:2,barSteps:8,scale:'F major',gainDb: -1.43,reverb:chamber,
  channels:ensemble({
    clarinet:-5.5,trombone:-6.5,accordion:-5.8,violin:-6.1,accChord:-9.8,tuba:-5.8,
    bassDrum:-9.1,snare:-11.3,slapstick:-8.7,triangle:-6,
  }),
  sections:{
    tug:bar('F C7 F C7',mel('trombone','F3:1 G3 A3 Bb3 C4!:2 F4:2 | E4:1 Eb4 D4 Db4 C4!:2 r:2 | F3:1 G3 A3 Bb3 C4:1 D4 E4 F4 | G4:1 Gb4 F4 E4 C4!:2 r:2 |'),
      play('slapstick','X.......|....X...',.69),play('snare','..x...o.',.63)),
    pull:bar(STRING,mel('clarinet',PULL,{vel:.91}),mel('trombone',TUG,{vel:.76}),...polka()),
    stretch:bar('F C7 F F7 Bb Gm C7 F',mel('violin',STRETCH,{vel:.92}),harm('accordion',STRETCH,{vel:.74}),
      play('triangle','X.......|......o.',.6),...polka()),
    half:bar(STRING,mel('accordion',PULL,{vel:.86,oct:-1}),mel('trombone',TUG,{vel:.8}),
      bass('tuba','b!:4 5:4',{lo:'A1',hi:'D3'}),play('snare','....X...|....X.oo',.76)),
    string:bar(STRING,mel('clarinet',PULL,{vel:.89}),harm('violin',PULL,{vel:.7}),mel('trombone',TUG,{vel:.73}), ...polka()),
    snap:bar('Bb F/C C7 C7',mel('violin','F5:1 G5 A5 Bb5 D5:2 F5:2 | A5:2 G5:1 F5 C5:2 A4:2 | G4:1 A4 Bb4 B4 C5!:2 E5:2 | G5!:2 r:6 |'),
      play('slapstick','..X.....',.79,3),play('snare','..x.xoox',.66,0,3)),
  },
  form:['tug','pull','stretch','half','string','snap'],loopFrom:1,
};
