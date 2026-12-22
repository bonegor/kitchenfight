/** Sette sfoglie • Lasagne
 * A mazurka with seven layers. Each new strain adds a voice, and a dry accordion moves the accent to beat two. */
import { arp, bass, comp, harm, mel, pad, type Part, type SongDef } from '../../sequencer';
import { ensemble, meter, play, theatre } from '../rivali/desk';

const bar = meter(12);
const GREEN = 'Bb F7 F7 Bb Eb Bb/F Cm7+F7 Bb';
const SHEET = `
  F4:3 G4:1 Bb4!:3 A4:1 Bb4:2 D5:2 | C5:3 Bb4:1 A4!:3 G4:1 F4:4 |
  A4:2 C5:2 F5!:3 E5:1 F5:2 Eb5:2 | D5:3 C5:1 Bb4:6 r:2 |
  G4:3 Bb4:1 Eb5!:4 G5:2 F5:2 | D5:3 C5:1 Bb4!:2 A4:2 Bb4:2 D5:2 |
  C5:2 Eb5:2 G5:2 F5:2 C5:2 A4:2 | Bb4!:6 r:2 F4:2 D4:2 |
`;
const THREAD = `
  D4:4 F4:4 G4:2 F4:2 | Eb4:6 F4:2 C4:4 |
  C4:4 Eb4:4 A4:4 | F4:4 D4:2 F4:2 Bb4:4 |
  Eb4:4 G4:4 Bb4:4 | F4:6 D4:2 F4:4 |
  G4:4 Eb4:2 A4:4 F4:2 | D4:6 F4:2 r:4 |
`;
const RED = 'Gm D7 Gm G7 Cm Gm/D Am7b5+D7 Gm';
const RAGU = `
  G4!:3 A4:1 Bb4:2 D5:2 G5:4 | F#5:2 E5:2 D5:3 C5:1 A4:4 |
  Bb4:2 D5:2 G5:2 F5:2 Eb5:2 D5:2 | B4:4 G4!:3 A4:1 B4:2 D5:2 |
  Eb5:4 G5:2 F5:2 Eb5:2 C5:2 | D5:6 Bb4:2 G4:2 Bb4:2 |
  C5:2 Eb5:2 C5:2 A4:2 F#4:2 D4:2 | G4:4 Bb4:4 D5:4 |
`;
const WHITE = 'Eb Bb/D Cm7 Gm/Bb Ab Eb/Bb F7 Bb7';
const SILK = `
  Bb4:6 G4:2 Bb4:2 Eb5:2 | D5:6 F5:2 D5:2 Bb4:2 |
  C5:3 D5:1 Eb5:4 G5:4 | Bb5:3 A5:1 G5:2 D5:2 Bb4:4 |
  C5:2 Eb5:2 Ab5:4 G5:2 F5:2 | G5:6 Eb5:2 Bb4:4 |
  A4:2 C5:2 Eb5:2 F5:2 Eb5:2 C5:2 | D5:4 Bb4:4 Ab4:4 |
`;
function dance(turn=false):Part[] {
  return [
    bass('uprightBass','b!:4 5:3 r:1 5:4 | b:6 5:2 3:2 a:2',{lo:'F1',hi:'C3',vel:.84}),
    comp('accChord',"r:4 c!:3 c':1 c':4 | r:4 c!:4 c':2 c':2",{lo:'F3',hi:'D5',vel:.67,strum:.012}),
    play('tamb','x...X...o...|x...X..o..s.',.62),
    play('triangle','....x.......|........s...',.56,turn?0:4),
    play('snare','....x..s..o.|....x...o.ox',.54,turn?0:6),
  ];
}

export const lasagne: SongDef = {
  id:'lasagne', bpm:142, stepsPerBeat:4, barSteps:12, scale:'Bb major',
  gainDb: -1.03, reverb:theatre,humanize:.004,
  channels:ensemble({
    accordion:-5.5, accChord:-10.4, uprightBass:-3.2, clarinet:-5.5, violin:-6, strings:-10.3, oboe:-5.3,
    guitar:-5.5, piano:-5.9, pizz:-6.4, tamb:-2.2, triangle:-5.5, snare:-11.1,
  }),
  sections:{
    roll:bar('Bb Eb Bb/F F7',
      mel('piano','D4:2 F4:2 Bb4!:4 D5:4 | Eb5:3 D5:1 Bb4!:4 G4:4 | F4:3 G4:1 Bb4:2 D5:2 F5:4 | A5!:4 F5:2 Eb5:2 C5:2 A4:2 |'),
      bass('pizz','b:4 5:4 8:4',{lo:'D3',hi:'D4'}),play('triangle','....o.......',.54)),
    first:bar(GREEN,mel('accordion',SHEET,{vel:.87}),...dance()),
    second:bar(GREEN,mel('violin',SHEET,{vel:.9}),mel('clarinet',THREAD,{vel:.72}), ...dance(true)),
    third:bar(RED,mel('oboe',RAGU,{vel:.89}),harm('violin',RAGU,{vel:.67}),
      arp('piano','0:2 1 2 3 2 1',{lo:'G3',hi:'A4',vel:.66}),...dance()),
    fourth:bar(WHITE,mel('clarinet',SILK,{vel:.84}),pad('strings',{lo:'C4',hi:'E5',vel:.61}),
      arp('guitar','0:3 1:1 2!:2 3:2 2:2 1:2',{lo:'F3',hi:'Bb4',vel:.87}),
      bass('pizz','b:4 8:3 5:1 b:4',{lo:'C3',hi:'D4'}),play('triangle','....x.......|........o...',.51)),
    fifth:bar(WHITE,mel('accordion',SILK,{vel:.85}),harm('oboe',SILK,{vel:.62}),
      arp('piano','0:2 1 2 3 4 2',{lo:'C4',hi:'D5',vel:.63}),...dance(true)),
    sixth:bar(RED,mel('violin',RAGU,{vel:.9}),mel('clarinet',RAGU,{vel:.69,oct:-1}),
      comp('pizz',"c':4 r:4 c':2 c':2",{lo:'F3',hi:'C5',vel:.63}), ...dance(true)),
    seventh:bar(GREEN,mel('accordion',SHEET,{vel:.87}),mel('violin',SHEET,{vel:.8}),mel('clarinet',THREAD,{vel:.74}),
      pad('strings',{lo:'A3',hi:'E5',vel:.53,from:4}), ...dance(true)),
    oven:bar('Eb Bb/D Cm7 F7',
      mel('piano','Eb5:3 D5:1 Bb4:4 G4:4 | D5:3 C5:1 Bb4:4 F4:4 | C5:3 Bb4:1 G4:4 Eb4:4 | F4!:4 r:2 C4:2 Eb4:2 A4:2 |'),
      comp('accChord',"r:4 c!:4 c':4",{vel:.71}),play('snare','....o.......|....x...o.ox',.63)),
  },
  form:['roll','first','second','third','fourth','fifth','sixth','seventh','oven'],loopFrom:1,
};
