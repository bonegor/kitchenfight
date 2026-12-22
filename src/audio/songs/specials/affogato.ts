/** Un caffè per due • Affogato
 * Two café tables. Vibraphone and steel guitar swap the same falling figure across a quiet two-bar bossa groove. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from '../rivali/desk';

const bar = meter(16);
const COFFEE = 'Dmaj7 B7 Em7 A7 F#m7 B7 Em7 A7';
const POUR = `
  r:2 A4:3 F#4:1 E4:2 F#4:3 A4:1 C#5:4 | B4:3 A4:1 F#4:4 r:2 D#4:2 F#4:2 A4:2 |
  G4:3 B4:1 D5:2 F#5:2 E5:4 B4:2 G4:2 | E4:2 C#4:2 r:2 A4:2 G4:6 r:2 |
  A4:3 C#5:1 E5:2 C#5:2 r:2 A4:2 E4:4 | F#4:2 A4:2 B4:3 C#5:1 D#5:4 F#5:4 |
  G5:3 F#5:1 E5:4 D5:2 B4:2 A4:2 G4:2 | C#5:3 B4:1 A4:4 r:2 G4:2 E4:4 |
`;
const CREAM = 'Gmaj7 Gm7 F#m7 B7 Em7 G/A Dmaj7 A7';
const MELT = `
  B4:4 D5:2 F#5:2 A5:3 G5:1 F#5:4 | Bb4:3 D5:1 F5:2 G5:2 D5:4 Bb4:4 |
  A4:4 C#5:2 E5:2 G#5:3 F#5:1 E5:4 | D#5:3 C#5:1 B4:4 A4:6 F#4:2 |
  G4:2 A4:2 B4:2 D5:2 E5:3 D5:1 B4:4 | A4:4 B4:2 D5:2 G5:4 F#5:2 E5:2 |
  F#5:3 E5:1 C#5:2 A4:2 D5:6 r:2 | E5:2 C#5:2 A4:2 G4:2 F#4:4 E4:4 |
`;
function bossa(light=false):Part[] {
  return [
    comp('guitar',"c:3 c':2 r:1 c:2 r:2 c':2 c:4 | r:2 c:3 c':1 r:2 c:3 c':1 r:2 c':2",
      {lo:'G3',hi:'B4',n:4,vel:.67,strum:.012,gate:.84}),
    bass('uprightBass','b:6 5:2 5:6 b:2',{lo:'G1',hi:'D3',vel:.87}),
    play('shaker','xoxo.oxox.oxo.sx|x.oxosxoxoxos.xo',.72),
    play('claves','x.....o.....x...|....x...o.......',.68),
    ...(light?[]:[play('kick','x.....o.x.....o.',.48)]),
  ];
}

export const affogato: SongDef = {
  id:'affogato', bpm:112, stepsPerBeat:4, barSteps:16, scale:'D major', gainDb: -0.2, reverb:chamber,
  channels:ensemble({
    guitar:-6, uprightBass:-3.3, vibes:-4.7, steelGuitar:-4.6, flute:-5.5, epiano:-6.3, clarinet:-6.7,
    kick:-10.1, shaker:-4.7, claves:-7.9,
  }),
  sections:{
    cups:bar('Em7 A7',mel('vibes','B4:3 G4:1 E4:2 r:2 B4:3 G4:1 E4:4 | A4:2 C#5:2 E5:2 G5:2 E5:4 r:4 |'), ...bossa(true)),
    coffee:bar(COFFEE,mel('steelGuitar',POUR,{vel:.96}),...bossa()),
    ice:bar(CREAM,mel('flute',MELT,{vel:.89}),harm('vibes',MELT,{vel:.67}),...bossa()),
    dusk:bar(COFFEE,mel('vibes',POUR,{vel:.9}),comp('epiano','r:2 c:4 r:4 c:4 r:2',{lo:'C3',hi:'G4',vel:.6,n:4}),...bossa(true)),
    last:bar(CREAM,mel('steelGuitar',MELT,{vel:.89}),harm('clarinet',MELT,{vel:.75}),
      mel('vibes',MELT,{vel:.6,minDur:4}), ...bossa()),
    spoon:bar('F#m7 B7 Em7 A7',mel('epiano','A4:3 C#5:1 E5:4 C#5:4 A4:4 | A4:3 B4:1 D#5:4 B4:4 A4:4 | G4:3 B4:1 D5:4 B4:4 G4:4 | E4:3 A4:1 C#5:4 E5:4 r:4 |'),
      arp('guitar','0:2 1 2 3 2 1 2 3',{lo:'D3',hi:'G4',n:4,vel:.78}), play('shaker','x.oxx.oxx.oxx.o.',.67)),
  },
  form:['cups','coffee','ice','dusk','last','spoon'],loopFrom:1,
};
