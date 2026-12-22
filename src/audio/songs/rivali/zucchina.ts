/** Patter song • La Prima Zucchina
 * The green understudy steals one eighth-note out of each bar. The singers change from four plus three to three plus four in the audition. */
import { bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(7);
const WINGS = 'Am E7 Am A7 Dm Am E7 Am';
const PATTER = `
  A4!:1 B4 C5 E5 A5:2 E5:1 | G#5:1 E5 D5 B4 G#4:2 E4:1 |
  A4:1 C5 B4 A4 E5!:2 C5:1 | C#5:1 E5 A5 G5 E5:2 C#5:1 |
  D5:1 F5 E5 D5 A4:1 F4 A4 | C5:1 B4 C5 D5 E5:1 C5 A4 |
  G#4:1 B4 D5 F5 E5:1 D5 B4 | A4!:3 E4:1 A4!:2 r:1 |
`;
const BIS = `
  C5!:2 G4:1 E4:1 G4 C5 E5 | D5:2 B4:1 G4:1 A4 B4 D5 |
  E5:2 C5:1 A4:1 C5 E5 A5 | G5:2 E5:1 B4:1 G4 A4 B4 |
  A4:2 C5:1 F5:1 E5 C5 A4 | G4:2 B4:1 D5:1 B4 G4 F4 |
  E4:1 G4 C5 E5:2 C5:1 G4 | B4:2 G#4:1 E4!:2 r:2 |
`;
function rush(swap=false):Part[] {
  return [
    bass('bassoon',swap?'b!:2 3:1 5!:2 8:2':'b!:2 5:2 8!:2 3:1',{lo:'C3',hi:'D4',vel:.87}),
    comp('pizz',swap?"r:1 c':2 r:2 c':2":"r:2 c':2 r:1 c':2",{lo:'C3',hi:'A4',vel:.76}),
    play('tamb',swap?'X..X.ox':'X.oxX.o',.82),play('woodblock',swap?'x.ox..o':'x..ox.o',.67),
    play('kick',swap?'X..x..o':'X..oX..',.72),
  ];
}

export const zucchina: SongDef = {
  id: 'b_zucchina',bpm:151,stepsPerBeat:2,barSteps:7,scale:'A minor',gainDb: -0.83,reverb:chamber,
  channels:ensemble({
    clarinet:-5.5,flute:-6.2,violin:-6.6,bassoon:-5.4,pizz:-6.7,mandolin:-4.7,
    kick:-8.8,woodblock:-8.1,tamb:-3.3,slapstick:-7.9,
  }),
  sections:{
    prompt:bar('Am E7',mel('bassoon','A3!:1 C4 B3 A3 E4!:2 C4:1 | B3!:1 D4 C4 B3 E3:3 |'),
      play('slapstick','....X..|X..X...',.67)),
    verse:bar(WINGS,mel('clarinet',PATTER,{vel:.94}),...rush()),
    audition:bar('C G7 Am Em F G7 C E7',mel('mandolin',BIS,{vel:.94}),harm('violin',BIS,{vel:.71}),...rush(true)),
    whisper:bar(WINGS,mel('pizz',PATTER,{oct:-1,vel:.89}),mel('flute',PATTER,{vel:.82,minDur:2}),
      play('woodblock','x...o.x|x..ox.o',.75),play('tamb','...s..o',.72)),
    encore:bar(WINGS,mel('flute',PATTER,{vel:.88}),harm('clarinet',PATTER,{vel:.75}),
      mel('mandolin',PATTER,{vel:.74}),...rush(),play('slapstick','X......',.61,7)),
    exit:bar('Dm Am E7 E7',mel('violin','F5:2 D5:1 A4:1 F4 A4 D5 | C5:2 A4:1 E4:1 G4 A4 C5 | B4:1 D5 F5 E5:2 D5:1 B4 | E5!:3 r:4 |'),...rush(true)),
  },
  form:['prompt','verse','audition','whisper','encore','exit'],loopFrom:1,
};
