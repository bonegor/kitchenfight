/** Il tram del mattino • Risotto
 * A tram bell on two and four. The bass walks through a rhythm change as the trumpet hands the line to the clarinet. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from '../rivali/desk';

const bar = meter(8);
const TRAM = 'Fmaj7 D7 Gm7 C7 Am7 D7 Gm7 C7';
const RAILS = `
  r F4 A4 C5 E5!:2 C5:1 A4 | F#4:1 A4 C5 D5 F#5:2 r:1 D5 |
  Bb4:1 G4 Bb4 D5 F5!:2 D5:1 Bb4 | r:1 G4 A4 Bb4 G4:2 E4:2 |
  E4:1 G4 C5 B4 A4:2 C5:1 E5 | F#5:2 E5:1 D5 C5:2 A4:2 |
  G4:1 A4 Bb4 D5 F5:1 E5 D5 Bb4 | C5!:3 G4:1 E4:2 r:1 G4 |
`;
const STOPS = `
  A4!:2 C5:1 D5 E5:1 G5 E5 C5 | A4:1 F#4 A4 B4 C5:3 F#4:1 |
  G4:2 D5:1 Bb4 G4:1 A4 Bb4 D5 | C5:1 Bb4 A4 G4 E4:2 r:2 |
  C5!:1 E5 G5 E5 C5:2 B4:1 A4 | F#4:1 A4 D5 C5 A4:3 F#4:1 |
  G4:2 F5:2 r:1 E5 D5 Bb4 | G4:1 E4 G4 Bb4 C5!:3 r:1 |
`;
const CANAL = 'Bbmaj7 Bbm7 F/A D7 G7 Gm7 C7 C7';
const GOLD = `
  F5:3 D5:1 A4:2 Bb4:2 | Db5:1 Eb5 F5 Ab5 F5:2 Db5:2 |
  C5:3 A4:1 G4:2 F4:1 A4 | D5:2 F#5:1 E5 C5:2 A4:2 |
  B4:1 D5 F5 G5 B5:2 A5:1 G5 | Bb5:2 G5:1 F5 D5:2 Bb4:2 |
  r:1 G4 C5 E5 G5:3 E5:1 | Bb4:1 A4 G4 E4 C4!:2 r:2 |
`;
function walk(fast=false):Part[] {
  return [
    bass('uprightBass','b:2 3:2 5:2 a:2 | b!:2 5:2 3:2 a:2',{lo:'G1',hi:'D3',vel:.87,gate:.92}),
    comp('piano',"r:1 c!:2 r:2 c':1 r:1 c':1 | r:2 c':1 r:1 c!:2 r:2",{lo:'C3',hi:'A4',n:4,vel:.64,strum:.013}),
    play('hatC',fast?'x.Xxx.Xo|x.Xox.Xo':'o.x.o.xs|o.xso.xs',.66),
    play('snare','..o...x.|..o..sx.',.63),
    play('kick','x...o...|x..so...',.53),
  ];
}

export const risotto: SongDef = {
  id:'risotto', bpm:147, stepsPerBeat:2, barSteps:8, swing:.27, scale:'F major',
  gainDb: 0.5, reverb:chamber, humanize:.0036,
  channels:ensemble({
    uprightBass:-2.7, piano:-6.3, trumpet:-6.4, clarinet:-5.5, vibes:-4.7, trombone:-6.7,
    guitar:-6.6, snare:-11.1, hatC:-10.3, kick:-10.4, triangle:-5.7, woodblock:-7.9,
  }),
  sections:{
    signal:bar('Fmaj7 D7 Gm7 C7',mel('vibes','r:2 C5!:1 A4 r:2 C5!:1 A4 | r:2 D5!:1 A4 r:2 D5!:1 A4 | G4:1 Bb4 D5 F5 A5:2 G5:1 F5 | E5:2 C5:2 G4:2 r:2 |'),
      bass('uprightBass','b:2 5:2 3:2 a:2',{lo:'G1',hi:'D3'}),play('triangle','..x...x.',.62),play('snare','..s...ox',.58,2)),
    out:bar(TRAM,mel('trumpet',RAILS,{vel:.87}), ...walk()),
    tickets:bar(TRAM,mel('clarinet',STOPS,{vel:.9}),harm('trombone',STOPS,{vel:.66,oct:-1}),
      comp('guitar',"r:2 c':2 r:2 c':2",{lo:'E3',hi:'B4',vel:.64,strum:.009}),...walk(true)),
    canal:bar(CANAL,mel('vibes',GOLD,{vel:.9}),harm('clarinet',GOLD,{vel:.73}), ...walk()),
    dusk:bar(TRAM,mel('guitar',STOPS,{vel:.96}),bass('uprightBass','b:2 5:3 3:1 5:2',{lo:'G1',hi:'D3'}),
      comp('vibes',"r:2 c':2 r:2 c:2",{vel:.63,n:3,lo:'G3',hi:'D5'}),play('woodblock','..x...o.|..o...xs',.64)),
    lights:bar(TRAM,mel('trombone',RAILS,{oct:-1,vel:.92}),mel('vibes',RAILS,{vel:.68}),
      play('triangle','..x...o.|..o.....',.48), ...walk(true)),
    gold:bar(CANAL,mel('trumpet',GOLD,{vel:.86}),mel('clarinet',GOLD,{vel:.76,oct:-1}),
      arp('guitar','0:1 1 2 3 2 1 3 2',{lo:'F3',hi:'A4',vel:.68}),...walk(true)),
    home:bar(TRAM,mel('clarinet',RAILS,{vel:.88}),harm('trumpet',RAILS,{vel:.72}),
      comp('guitar',"c':2 c':2 c':2 c':2",{lo:'E3',hi:'C5',vel:.58,strum:.006}),...walk(true)),
    last:bar('Fmaj7 D7 Gm7 C7',mel('vibes','r:2 C5!:1 A4 r:2 C5!:1 A4 | r:2 D5!:1 A4 r:2 D5!:1 A4 | G4:2 Bb4:1 D5 F5:2 D5:2 | Bb4:2 G4:2 C5!:2 r:2 |'),
      bass('uprightBass','b:2 5:2 3:2 a:2',{lo:'G1',hi:'D3'}),play('triangle','..x...x.',.57),play('snare','..o..sx.|..x.soxx',.62)),
  },
  form:['signal','out','tickets','canal','dusk','lights','gold','home','last'],loopFrom:1,
};
