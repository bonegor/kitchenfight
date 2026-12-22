/** Masked waltz • La Fuscella
 * A masked ball. The basket revolves in a circle of fifths, then the masks are lifted by a pair of flutes and strings. */
import { arp, bass, comp, harm, mel, pad, type Part, type SongDef } from '../../sequencer';
import { ensemble, meter, play, theatre } from './desk';

const bar = meter(12);
const MASK = 'Cm Fm Bb7 Eb Ab Dm7b5 G7 Cm';
const DANCE = `
  Eb5!:6 D5:2 C5:2 G4:2 | Ab4:3 C5:1 F5:4 G5:2 Ab5:2 |
  D5:4 F5:2 D5:2 Bb4:4 | G4:3 Bb4:1 Eb5:2 F5:2 G5:4 |
  Ab5!:6 G5:2 F5:2 Eb5:2 | D5:3 F5:1 Ab5:2 F5:2 D5:4 |
  G5:3 F5:1 D5:2 B4:2 G4:4 | C5!:6 G4:2 Eb4:2 C4:2 |
`;
const FACE = `
  G4:2 Bb4:2 Eb5:2 F5:2 G5:4 | F5:4 D5:3 Eb5:1 F5:4 |
  G5:2 F5:2 Eb5:2 D5:2 C5:4 | Bb4:3 G4:1 Eb4:4 G4:4 |
  Ab4:2 Bb4:2 C5:3 Eb5:1 Ab5:4 | G5:3 F5:1 Eb5:2 Bb4:2 G4:4 |
  F4:2 Ab4:2 C5:2 F5:2 Ab5:2 F5:2 | G5!:6 D5:2 B4:4 |
`;
function revolve():Part[] {
  return [
    bass('uprightBass','b!:4 5:4 3:2 a:2',{lo:'F1',hi:'C3',vel:.86}),
    comp('piano',"r:4 c':4 c':4 | r:4 c!:3 c':1 c':4",{lo:'C3',hi:'A4',vel:.7,strum:.012}),
    arp('harp','0:2 2 3 2 4 3',{lo:'C4',hi:'Eb5',vel:.68}),
    play('tamb','X...x...x...|X...o..sx..o',.74),play('snare','....x...o...|....o...o.ox',.64),
  ];
}

export const ricotta_fresca: SongDef = {
  id: 'b_ricotta_fresca',bpm:151,stepsPerBeat:4,barSteps:12,scale:'C minor',gainDb: -1.16,reverb:theatre,
  channels:ensemble({
    violin:-6.4,clarinet:-5.6,piano:-6.6,harp:-7.5,flute:-6.7,strings:-11.4,
    tamb:-2.6,snare:-11.5,uprightBass:-3,celesta:-5.3,triangle:-5.3,
  }),
  sections:{
    silk:bar('Cm G7 Cm G7',mel('celesta','C6!:3 G5:1 Eb5:2 C5:2 G4:4 | B4:3 D5:1 G5:2 B5:2 D6:4 | C6:4 G5:2 Eb5:2 C5:4 | B4:4 D5:4 G5!:4 |'),
      pad('strings',{vel:.61}),play('triangle','X...........',.57)),
    mask:bar(MASK,mel('violin',DANCE,{vel:.92}),...revolve()),
    twirl:bar(MASK,mel('clarinet',DANCE,{vel:.86}),harm('violin',DANCE,{vel:.73}), ...revolve()),
    face:bar('Eb Bb7 Cm Eb Ab Eb/G Fm G7',mel('flute',FACE,{vel:.93}),mel('celesta',FACE,{vel:.75,oct:1,minDur:3}),
      pad('strings',{lo:'G3',hi:'B4',vel:.61}),bass('uprightBass','b:4 5:4 8:4',{lo:'G1',hi:'C3'}),
      play('triangle','....x.......|........o...',.64),arp('piano','0:2 1 2 3 2 1',{vel:.8})),
    round:bar(MASK,mel('violin',DANCE,{vel:.88}),mel('clarinet',DANCE,{vel:.71,oct:-1}),
      mel('celesta',DANCE,{oct:1,minDur:4,vel:.63}),...revolve()),
    wheel:bar('Ab Fm G7 G7',mel('clarinet','Ab4:2 C5:2 Eb5:2 Ab5:2 G5:2 F5:2 | Ab5:2 F5:2 C5:2 Ab4:2 G4:2 F4:2 | G4:2 B4:2 D5:2 F5:2 G5:2 B5:2 | D5!:3 B4:1 G4:4 r:4 |'),
      play('snare','X...x.o.o.ox',.69),pad('strings',{vel:.57})),
  },
  form:['silk','mask','twirl','face','round','wheel'],loopFrom:1,
};
