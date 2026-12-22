/** All’ombra del teatro • Pasta alla Norma
 * A curtain call above Catania. The oboe’s falling sixth becomes a rising answer in the major scene, then reappears in the final tutti. */
import { arp, bass, comp, harm, mel, pad, type Part, type SongDef } from '../../sequencer';
import { ensemble, meter, play, theatre } from '../rivali/desk';

const bar = meter(16);
const SCENE = 'Gm D7 Gm G7 Cm Gm/D Eb D7';
const ARIA = `
  D5!:6 F4:2 G4:4 Bb4:4 | A4:3 G4:1 F#4:2 A4:2 D5:6 r:2 |
  G5:4 F5:3 Eb5:1 D5:2 Bb4:2 G4:4 | B4:4 C5:2 D5:2 G5:4 F5:4 |
  Eb5:6 G4:2 C5:2 D5:2 Eb5:2 G5:2 | D5:4 Bb4:4 G4:2 A4:2 Bb4:2 D5:2 |
  G5:3 F5:1 Eb5:2 Bb4:2 C5:4 Bb4:2 G4:2 | A4:4 F#4:2 D4:2 D5:6 C5:2 |
`;
const PIT = `
  G3:4 D4:4 Bb3:4 r:4 | r:4 A3:4 F#3:4 A3:4 |
  G3:6 Bb3:2 D4:4 G4:4 | F4:2 G4:2 F4:2 D4:2 B3:6 G3:2 |
  C4:6 Eb4:2 G4:4 C4:4 | D4:4 F4:4 G4:4 r:4 |
  Bb3:4 G3:4 Eb3:4 G3:4 | F#3:6 A3:2 D4:4 F#4:4 |
`;
const BALCONY = 'Bb F7 Gm Dm Eb Bb/D Cm7 F7';
const AIR = `
  F4:2 D5!:6 Bb4:3 C5:1 D5:2 F5:2 | A5:3 G5:1 F5:2 Eb5:2 C5:4 A4:4 |
  G4:2 D5:4 C5:2 Bb4:3 A4:1 G4:2 Bb4:2 | A4:4 D5:4 F5:6 r:2 |
  Bb4:2 G5:6 Eb5:3 F5:1 G5:2 F5:2 | D5:2 C5:2 Bb4:2 D5:2 F5:4 Bb5:4 |
  G5:3 F5:1 Eb5:2 C5:2 Bb4:2 G4:2 C5:4 | A4:2 C5:2 F5:4 Eb5:4 C5:4 |
`;
const FINALE = `
  G4:1 A4 Bb4 C5 D5!:2 G5:2 D5:2 Bb4:2 G4:4 | F#4:1 G4 A4 Bb4 C5:2 A4:2 D5!:4 F#5:4 |
  G5:3 F5:1 D5:2 Bb4:2 G4:2 Bb4:2 D5:2 G5:2 | F5:1 E5 D5 C5 B4:4 D5:2 F5:2 G5:4 |
  Eb5:1 F5 G5 Ab5 G5:4 C5:2 Eb5:2 G5:2 Eb5:2 | D5:2 C5:2 Bb4:2 A4:2 G4:2 Bb4:2 D5:4 |
  Bb4:1 C5 D5 Eb5 G5:4 Eb5:3 D5:1 Bb4:2 G4:2 | F#4:2 A4:2 C5:2 D5:2 A5!:4 r:4 |
`;
function pit(full=false):Part[] {
  return [
    bass('contrabass','b!:4 5:2 b:2 8:4 5:4 | b:6 5:2 b:4 3:2 5:2',{lo:'F1',hi:'B2',vel:.74}),
    comp('pizz',"r:2 c':2 r:2 c':2 r:2 c!:3 c':1 r:2",{lo:'E3',hi:'G4',vel:.76}),
    arp('harp','0:2 1 2 3 4 3 2 1 | 0:2 2 3 4 3 1 2 1',{lo:'D3',hi:'F4',vel:.74}),
    ...(full ? [
      play('snare','x..s..o.x...o.o.|x...s.o.x..ooxox',.7),
      bass('timpani','b!:4 r:4 5:4 r:4 | b:4 r:8 5:4',{lo:'G2',hi:'F3',vel:.65}),
      play('crash','X...............',.57,0,1),
    ] : [play('triangle','o...........s...|................',.54)]),
  ];
}

export const norma: SongDef = {
  id:'norma', bpm:126, stepsPerBeat:4, barSteps:16, scale:'G minor', gainDb: -1.4, reverb:theatre,
  channels:ensemble({
    violin:-6.6, oboe:-5.5, flute:-6, cello:-7.9, clarinet:-6.1, trumpet:-6.2,
    harp:-5.6, strings:-11.6, pizz:-7.1, contrabass:-4.3, timpani:-8.3, snare:-11.8,
    triangle:-5, crash:-8.1, brassSoft:-10.3,
  }),
  sections:{
    curtain:bar('Gm Eb Cm D7',
      mel('trumpet','D5!:6 F4:2 G4:4 r:4 | G5!:6 Bb4:2 Eb5:4 r:4 | C5:2 Eb5:2 G5:4 C5:2 Eb5:2 G5:4 | A5!:2 G5:2 F#5:2 E5:2 D5:4 r:4 |'),
      pad('brassSoft',{lo:'G3',hi:'E5',vel:.62}),bass('timpani','b:4 5:4 b!:4 r:4',{lo:'G2',hi:'D3',vel:.68}),
      play('crash','X...............',.64,0,1),play('snare','o.o.oxoxxoxoxxxx',.64,3)),
    silhouette:bar(SCENE,mel('oboe',ARIA,{vel:.87}),mel('cello',PIT,{vel:.79}),...pit()),
    duet:bar(SCENE,mel('violin',ARIA,{vel:.93}),mel('clarinet',PIT,{vel:.73}),pad('strings',{vel:.48,from:4}), ...pit(true)),
    square:bar(BALCONY,mel('flute',AIR,{vel:.92}),harm('clarinet',AIR,{vel:.69}), ...pit()),
    aria:bar(BALCONY,mel('violin',AIR,{vel:.89}),mel('trumpet',AIR,{vel:.65,minDur:4}),pad('brassSoft',{vel:.57}),...pit(true)),
    dark:bar(SCENE,mel('cello',ARIA,{vel:.97,oct:-1}),mel('oboe',PIT,{vel:.68,oct:1}),
      arp('harp','0:2 2 3 2 1 2 3 4',{lo:'C3',hi:'E4',vel:.79}),pad('strings',{lo:'F3',hi:'C5',vel:.57})),
    fire:bar(SCENE,mel('violin',FINALE,{vel:.89}),harm('flute',FINALE,{vel:.63}),...pit(true)),
    bows:bar(SCENE,mel('trumpet',ARIA,{vel:.85}),mel('violin',FINALE,{vel:.79}),mel('cello',PIT,{vel:.72}),
      pad('strings',{vel:.53}),...pit(true)),
    wait:bar('Gm Cm D7 D7',mel('clarinet','G4:2 Bb4:2 D5:4 Bb4:4 G4:4 | Eb4:2 G4:2 C5:4 G4:4 Eb4:4 | D4:2 F#4:2 A4:2 C5:2 D5!:4 r:4 | A4:4 F#4:4 D4:4 r:4 |'),
      bass('pizz','b:4 5:4 8:4 r:4',{lo:'D3',hi:'E4'}),play('snare','o.o.o.o.ooooxxox',.57,3)),
  },
  form:['curtain','silhouette','duet','square','aria','dark','fire','bows','wait'],loopFrom:1,
};
