/** Dance of the coins • Il Falso Oro
 * The magician makes a gold coin vanish on the fourth beat. A bright celesta shadows the mandolin until the real saffron returns. */
import { arp, bass, comp, harm, mel, type Part, type SongDef } from '../../sequencer';
import { chamber, ensemble, meter, play } from './desk';

const bar = meter(16);
const GOLD = 'Dm Eb Dm A7 Gm Dm/F Bb A7';
const COIN = `
  D5!:3 A4:1 F4:2 A4:2 D5:2 Eb5:2 r:4 | G5:2 F5:2 Eb5:3 D5:1 Bb4:4 r:4 |
  A4:1 Bb4 A4 G4 F4:2 A4:2 D5!:4 r:4 | C#5:2 E5:2 A5!:3 G5:1 E5:4 r:4 |
  D5:2 Bb4:2 G4:2 Bb4:2 D5:2 G5:2 r:4 | F5:2 E5:2 D5:2 A4:2 F4:4 r:4 |
  Bb4:1 C5 D5 Eb5 F5:2 Bb5:2 A5:2 F5:2 r:4 | E5:2 C#5:2 A4:2 C#5:2 E5!:4 r:4 |
`;
const DUST = `
  F5:4 C5:2 A4:2 F4:1 G4 A4 Bb4 C5:4 | Bb4:2 C5:2 D5:2 F5:2 Bb5:3 A5:1 G5:4 |
  A5:2 F5:2 E5:2 C5:2 A4:2 C5:2 F5:4 | E5:3 D5:1 C#5:2 B4:2 A4!:4 r:4 |
  G4:2 A4:2 Bb4:2 C5:2 D5:2 Eb5:2 D5:4 | A4:3 D5:1 F5:2 A5:2 D5:4 F5:4 |
  G5:1 A5 Bb5 A5 G5:2 E5:2 D5:2 Bb4:2 G4:4 | A4:2 C#5:2 E5:2 G5:2 A5!:4 r:4 |
`;
function magic():Part[] {
  return [
    bass('uprightBass','b!:3 r:1 5:2 3:2 8!:4 5:2 a:2',{lo:'G1',hi:'D3',vel:.87}),
    comp('piano',"r:3 c':1 r:2 c':2 c!:3 c':1 r:4",{lo:'C3',hi:'G4',vel:.68}),
    arp('celesta','r:12 4:1 3 2 1 | r:12 0:1 2 3 4',{lo:'C5',hi:'G6',vel:.78}),
    play('kick','X.....o.x.....o.',.74),play('castanets','....x..o....xoxo',.76),
    play('shaker','xosox.oxx.oxxoso',.67),
  ];
}

export const curcuma: SongDef = {
  id: 'b_curcuma',bpm:132,stepsPerBeat:4,barSteps:16,scale:'D minor',gainDb: -1,reverb:chamber,
  channels:ensemble({
    piano:-6.3,oboe:-5.5,celesta:-6.5,mandolin:-4.7,violin:-6.4,uprightBass:-3,
    kick:-10.1,castanets:-7.9,shaker:-4.8,triangle:-6,
  }),
  sections:{
    gold:bar('Dm A7',mel('celesta','D5:1 F5 A5 D6 F6!:4 r:2 A5:2 F5:4 | E5:1 A5 C#6 E6 A6!:4 r:8 |'),
      play('triangle','X...........o...',.64),play('kick','X...x...x.......',.74)),
    coin:bar(GOLD,mel('mandolin',COIN,{vel:.95}),harm('violin',COIN,{vel:.72}), ...magic()),
    dust:bar('F Bb F A7 Gm Dm Em7b5 A7',mel('oboe',DUST,{vel:.88}),mel('violin',DUST,{oct:-1,vel:.67}),
      arp('piano','0:2 1 2 3 2 1 0 2',{lo:'F3',hi:'Bb4',vel:.78}),bass('uprightBass','b!:6 5:2 b!:4 a:4',{vel:.86}),
      play('castanets','x.ox..o.x..ooxox',.76),play('kick','X......oX.......',.74)),
    trick:bar('Gm Dm/F Eb A7',mel('celesta','G5:1 A5 Bb5 D6 G6:4 Bb5:1 D6 G6 Bb6 G6:4 | F6:2 D6:2 A5:2 F5:2 D5:4 r:4 | Eb5:1 F5 G5 Bb5 Eb6:4 G5:1 Bb5 Eb6 G6 Eb6:4 | E6:2 C#6:2 A5:2 E5:2 C#5:4 r:4 |'),
      comp('piano',"c!:4 r:4 c':4 r:4",{vel:.79}),play('triangle','X.......o.......',.66)),
    reveal:bar(GOLD,mel('oboe',COIN,{vel:.87}),mel('mandolin',COIN,{vel:.77}),harm('violin',COIN,{vel:.69}), ...magic()),
  },
  form:['gold','coin','dust','trick','reveal'],loopFrom:1,
};
