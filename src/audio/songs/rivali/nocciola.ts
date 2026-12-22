/** Circus galop • La Nocciola Acrobata
 * A short xylophone vault over the oom-pah. The flute takes a second lap while the brass catches its breath. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(8);
const LOOP = 'F C7 F F Bb F C7 F';
const NUT = `
  F5!:1 A5 C6 A5 F5:2 C5:2 | E5!:1 G5 Bb5 G5 E5:2 C5:2 |
  F5:1 G5 A5 Bb5 C6:2 A5:2 | F5!:1 r:1 F5!:2 C5:4 |
  D5:1 F5 Bb5 F5 D5:2 Bb4:2 | C5:1 F5 A5 F5 C5:2 A4:2 |
  G4:1 Bb4 E5 G5 Bb5:2 G5:2 | A5!:1 r:1 F5!:2 r:4 |`;
const WIRE = `
  D5:3 F5:1 A5:2 C6:2 | Bb5:2 A5:2 G5:2 F5:2 |
  E5:2 C5:1 D5 E5:2 G5:2 | A5:3 G5:1 F5:2 C5:2 |
  D5:1 F5 A5 C6 Bb5:2 A5:2 | G5:3 F5:1 E5:2 D5:2 |
  C5:2 E5:1 G5 C6:2 Bb5:2 | A5:2 G5:2 E5:2 C5!:2 |`;
function hop():Part[] {
  return [
    bass('tuba','b!:2 r:2 5:2 r:2',{lo:'C2',hi:'F3',vel:.87}),
    comp('accChord',"r:2 c':2 r:2 c':2",{lo:'C4',hi:'A5',vel:.68}),
    play('snare','x.o.x.oo|x.o.xxx.',.68),play('bassDrum','X...x...',.73),
    play('woodblock','..x...x.|..x...oo',.77),
  ];
}
export const nocciola: SongDef = {
  id: 'b_nocciola',bpm:144,stepsPerBeat:4,barSteps:8,scale:'F major',gainDb: -1.85,reverb:chamber,
  channels:ensemble({
    xylophone:-6.6,flute:-5.5,clarinet:-5,trumpet:-7.9,tuba:-5,accChord:-8,
    piano:-6.3,violin:-6.2,snare:-11.7,bassDrum:-9,woodblock:-6.3,slapstick:-8,crash:-8,
  }),
  sections:{
    mount:bar('F Bb G7 C7',mel('piano','F3!:1 A3 C4 F4 A4 C5 F5 A5 | Bb5:1 F5 D5 Bb4 F4 D4 Bb3 F3 | G3:1 B3 D4 F4 G4 B4 D5 F5 | E5!:2 G5!:2 C6!:2 r:2 |'),
      play('snare','xoxoxoxo|xoxoxoxo|xoxoxoxo|X.X.X...',.88),play('slapstick','....X...',.82,3,4)),
    turn:bar(LOOP,mel('xylophone',NUT,{vel:.84}),mel('clarinet',NUT,{vel:.87,oct:-1}),...hop()),
    flip:bar(LOOP,mel('flute',NUT,{vel:.86}),harm('trumpet',NUT,{vel:.7,oct:-1}),...hop()),
    wire:bar('Dm Gm7 C7 F Bb Gm C7 C7',mel('violin',WIRE,{vel:.91}),
      arp('piano','0:1 2 1 2 0 2 1 2',{lo:'Bb2',hi:'C4',vel:.78}),
      bass('tuba','b:4 5:4',{lo:'F2',hi:'A3',vel:.73}),play('woodblock','x...x...',.71)),
    leap:bar('F D7 Gm C7',mel('clarinet','F4:1 E4 F4 G4 A4 Bb4 C5 A4 | F#4:1 A4 C5 D5 F#5:2 D5:2 | G5!:2 F5!:2 D5!:2 G4!:2 | C5:2 E5:2 G5:2 Bb5:2 |'),
      play('snare','X.....o.|X...o.o.|X.o.x.ox|xoxoxxxx',.88),play('slapstick','......X.',.74,2,3)),
    catch:bar(LOOP,mel('xylophone',NUT,{vel:.74}),mel('trumpet',NUT,{vel:.94,oct:-1}),mel('flute',NUT,{vel:.75}),
      play('crash','X.......',.72,0,1),...hop()),
    bow:bar('F D7 G7 C7',mel('tuba','F2!:2 A2:2 C3:2 A2:2 | D3:2 C3:2 A2:2 F#2:2 | G2:1 A2 B2 C3 D3:2 B2:2 | C3!:1 r:1 C3!:2 r:4 |'),
      play('snare','x..ox.o.|x..ox.o.|xoxoxoxo|X.X.....',.8),play('slapstick','......X.',.72,3,4)),
  },
  form:['mount','turn','flip','wire','leap','catch','bow','catch','bow'],loopFrom:1,
};
