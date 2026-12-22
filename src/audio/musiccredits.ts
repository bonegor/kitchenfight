/**
 * Credits for the original compositions, public-domain arrangements (src/audio/songs/*, documented with
 * their reference transcriptions in docs/music/*.md) and the recorded instrument samples it plays
 * (src/audio/assets/inst, sources and licenses in docs/credits/music-samples.md).
 */

import type { MusicId } from './audio';
import type { RivalMusicId } from './songs/rivali';

export interface PieceCredit {
  id: MusicId;
  /** where the game plays it */
  where: string;
  piece: string;
  composer: string;
  year: number;
  /** A description or caveat shown with the credit. */
  note?: string;
  /** The recipe this music was written for, also painted on the sleeve. */
  dish?: string;
  /** The actor who brings this track into the kitchen. */
  rival?: string;
}

function rival(id: RivalMusicId, where: string, piece: string, note: string): PieceCredit {
  return { id, where, piece, composer: 'Kitchen Fight', year: 2026, note, rival: id };
}

export const MUSIC_PIECES: readonly PieceCredit[] = [
  { id: 'title', where: 'Title', piece: 'Funiculì, Funiculà', composer: 'Luigi Denza', year: 1880 },
  { id: 'menu', where: 'Menus', piece: 'Santa Lucia', composer: 'Teodoro Cottrau', year: 1849 },
  { id: 'pomodoro', where: 'Pomodoro', piece: 'Sugo in fuga', composer: 'Kitchen Fight', year: 2026, note: 'Tarantella', dish: 'pomodoro' },
  { id: 'romano', where: 'Carbonara', piece: 'Fuori dal fuoco', composer: 'Kitchen Fight', year: 2026, note: 'Roman two-step', dish: 'carbonara' },
  { id: 'alfredo', where: 'Alfredo', piece: 'Nastro di seta', composer: 'Kitchen Fight', year: 2026, note: 'Chamber waltz', dish: 'alfredo' },
  { id: 'amatriciana', where: 'Amatriciana', piece: 'La padella rossa', composer: 'Kitchen Fight', year: 2026, note: 'Dance in 6/8', dish: 'amatriciana' },
  { id: 'cacioepepe', where: 'Cacio e pepe', piece: 'Tre grani di pepe', composer: 'Kitchen Fight', year: 2026, note: 'Scherzo in 5/8', dish: 'cacioepepe' },
  { id: 'margherita', where: 'Margherita', piece: 'Sotto il Vesuvio', composer: 'Kitchen Fight', year: 2026, note: 'Street parade', dish: 'margherita' },
  { id: 'marinara', where: 'Marinara', piece: 'Origano al sole', composer: 'Kitchen Fight', year: 2026, note: 'Guitar duet', dish: 'marinara' },
  { id: 'diavola', where: 'Diavola', piece: 'Rosso vivo', composer: 'Kitchen Fight', year: 2026, note: 'Tango', dish: 'diavola' },
  { id: 'ragu', where: 'Ragù', piece: 'Quattro ore a Bologna', composer: 'Kitchen Fight', year: 2026, note: 'Bistro swing', dish: 'ragu' },
  { id: 'pesto', where: 'Pesto', piece: 'Verde mortaio', composer: 'Kitchen Fight', year: 2026, note: 'Mortar dance', dish: 'pesto' },
  { id: 'mare', where: 'Vongole', piece: 'Vento di mare', composer: 'Kitchen Fight', year: 2026, note: 'Sea air in 12/8', dish: 'vongole' },
  { id: 'cannoli', where: 'Cannoli', piece: 'Festa di ricotta', composer: 'Kitchen Fight', year: 2026, note: 'Siciliana', dish: 'cannoli' },
  { id: 'panettone', where: 'Panettone', piece: 'La notte dei canditi', composer: 'Kitchen Fight', year: 2026, note: 'Festive carillon', dish: 'panettone' },
  { id: 'dolci', where: 'Tiramisù', piece: 'L’ultimo caffè', composer: 'Kitchen Fight', year: 2026, note: 'Café waltz', dish: 'tiramisu' },
  { id: 'caprese', where: 'Caprese', piece: 'La terrazza blu', composer: 'Kitchen Fight', year: 2026, note: 'Island barcarola', dish: 'caprese' },
  { id: 'gricia', where: 'Gricia', piece: 'Il vicolo del pepe', composer: 'Kitchen Fight', year: 2026, note: 'Roman stornello', dish: 'gricia' },
  { id: 'saltimbocca', where: 'Saltimbocca', piece: 'Un salto e via', composer: 'Kitchen Fight', year: 2026, note: 'Saltarello', dish: 'saltimbocca' },
  { id: 'lasagne', where: 'Lasagne', piece: 'Sette sfoglie', composer: 'Kitchen Fight', year: 2026, note: 'Bolognese mazurka', dish: 'lasagne' },
  { id: 'norma', where: 'Pasta alla Norma', piece: 'All’ombra del teatro', composer: 'Kitchen Fight', year: 2026, note: 'Overture in two scenes', dish: 'norma' },
  { id: 'risotto', where: 'Risotto', piece: 'Il tram del mattino', composer: 'Kitchen Fight', year: 2026, note: 'Milanese swing', dish: 'risotto' },
  { id: 'affogato', where: 'Affogato', piece: 'Un caffè per due', composer: 'Kitchen Fight', year: 2026, note: 'Late-night bossa', dish: 'affogato' },
  { id: 'granita', where: 'Granita', piece: 'Ghiaccio al sole', composer: 'Kitchen Fight', year: 2026, note: 'Sicilian morning dance', dish: 'granita' },
  { id: 'zabaione', where: 'Zabaione', piece: 'Giri di frusta', composer: 'Kitchen Fight', year: 2026, note: 'Whisk waltz', dish: 'zabaione' },
  { id: 'baci', where: 'Baci di dama', piece: 'Due metà', composer: 'Kitchen Fight', year: 2026, note: 'Piano duet', dish: 'baci' },
  { id: 'tavola', where: 'Giro d’Italia', piece: 'A tavola!', composer: 'Kitchen Fight', year: 2026, note: 'Finale' },
  { id: 'kitchen', where: 'La Cucina', piece: 'Anvil Chorus (Il trovatore)', composer: 'Giuseppe Verdi', year: 1853 },
  { id: 'trattoria', where: 'La Trattoria', piece: "Brindisi “Libiamo ne' lieti calici” (La traviata)", composer: 'Giuseppe Verdi', year: 1853 },
  { id: 'streets', where: 'I Vicoli di Napoli', piece: 'La Danza, with the traditional Tarantella Napoletana', composer: 'Gioachino Rossini', year: 1835 },
  { id: 'foodcourt', where: 'La Food Court', piece: 'Torna a Surriento', composer: 'Ernesto De Curtis', year: 1902 },
  { id: 'boss', rival: 'b_scatolone', where: 'Lo Scatolone', piece: 'Galop from the William Tell Overture', composer: 'Gioachino Rossini', year: 1829 },
  rival('b_microonde', 'Il Microonde Maledetto', 'Sette secondi', 'Clockwork scherzo'),
  rival('b_ketchup', 'Il Barone del Ketchup', 'La marcia del Barone', 'Brass march'),
  rival('b_influencer', 'L\'Influencer della Padella Unica', 'Ancora un like', 'Disco funk'),
  rival('b_alfredo', 'Il Barattolo Alfredo', 'Sua Maestà il barattolo', 'French overture'),
  rival('b_panna', 'Il Colosso di Panna', 'Una nuvola in fuga', 'Alpine waltz'),
  rival('b_aglio', 'Il Re dell\'Aglio', 'Lo scettro e lo spicchio', 'Saltarello'),
  rival('b_burro', 'Il Panetto Supremo', 'La pista di burro', 'Skating polka'),
  rival('b_deepdish', 'Il Pizzone Abissale', 'Fuori misura', 'Big band stomp'),
  rival('b_ananas', 'Il Re Ananas', 'Con i guantoni', 'Rumba'),
  rival('b_campanile', 'Il Campanile del Cappuccino', 'Rintocchi al vento', 'Bell canon'),
  rival('b_grattugiato', 'Il Sacco del Grattugiato', 'La neve sul mare', 'Winter storm'),
  rival('b_pepperoni', 'Il Salamone Americano', 'Rondò piccante', 'Dance in 9/8'),
  rival('b_bolognese', 'Lo Spaghettone alla Bolognese', 'Il fantasma di Bologna', 'Midnight swing'),
  rival('b_frullatore', 'Il Frullatore Rovente', 'A tutta lama', 'Motor toccata'),
  rival('b_cannolo', 'Il Cannolone Tarocco', 'Ricotta a pressione', 'Carnival parade'),
  rival('b_panettone', 'Il Panettone Industriale', 'Sottosopra', 'Toy ballet'),
  rival('b_inzuppone', 'Il Conte Inzuppone', 'La notte del Conte', 'Grand waltz'),
  rival('b_cipolla', 'Donna Cipolla', 'Lacrime in platea', 'Aria in 6/8'),
  rival('b_avocado', 'Il Lanciatore', 'Palla al centro', 'Stadium shuffle'),
  rival('b_glassa', 'La Marchesa di Modena', 'Nero lucido', 'Court gavotte'),
  rival('b_bacon', 'Il Fumaiolo', 'Fumo sui tetti', 'Smoky blues'),
  rival('b_pollo', 'Il Gallo Rampante', 'Sveglia, Roma!', 'Bugle march'),
  rival('b_zucchina', 'La Prima Zucchina', 'In verde', 'Patter song'),
  rival('b_bocconcino', 'Il Filante', 'Fili lunghi', 'Slide polka'),
  rival('b_ricotta_fresca', 'La Fuscella', 'Il ballo dei cestini', 'Masked waltz'),
  rival('b_polpetta', 'Il Bolide', 'Fuori orbita', 'Rolling tarantella'),
  rival('b_piselli', 'La Banda del Baccello', 'In tre sul palco', 'Woodwind trio'),
  rival('b_funghi', 'Il Gran Porcino', 'Sotto il cappello', 'Forest dance in 5/4'),
  rival('b_curcuma', 'Il Falso Oro', 'L’oro del prestigiatore', 'Dance of the coins'),
  rival('b_nocciola', 'La Nocciola Acrobata', 'Salto mortale', 'Circus galop'),
  rival('b_limoncello', 'Il Limoncello Pirata', 'La vela gialla', 'Sea jig'),
  rival('b_albume', 'La Regina di Neve', 'Fiocchi in fuga', 'Ice ballet'),
  rival('b_spalma', 'Il Duca Spalmabile', 'Cioccolato a corte', 'Velvet tango'),
  { id: 'finalboss', rival: 'b_fusione', where: 'Il Mostro della Fusione', piece: 'Dies irae (Messa da Requiem)', composer: 'Giuseppe Verdi', year: 1874 },
  { id: 'victory', where: 'Victory', piece: 'Triumphal March (Aida)', composer: 'Giuseppe Verdi', year: 1871 },
  { id: 'gameover', where: 'Game over', piece: '“Vesti la giubba” (Pagliacci)', composer: 'Ruggero Leoncavallo', year: 1892 },
];

/** The same character plays the same score on every stage and in the book. */
export function battleScore(enemy: string): MusicId {
  return MUSIC_PIECES.find(p => p.rival === enemy)?.id ?? 'boss';
}

/** Credits for the recorded instruments and original physical and modal models. */
export const INSTRUMENT_CREDITS: readonly string[] = [
  'Accordion: “Button Accordion HN”, FreePats project (Hohner accordion recorded by Jeff Stauffer; bank by michael02022), CC0 1.0.',
  'Mandolin. Original Kitchen Fight model of paired steel strings, pick and resonant body.',
  'Piano, nylon and steel guitar: “Meta Open Sound” by Meta (Creative Audio team), CC0 1.0.',
  'Strings, brass, winds, organ, harp, timpani and gong. Versilian Studios Chamber Orchestra 2 Community Edition by Versilian Studios / Sam Gossner (https://github.com/sgossner/VSCO-2-CE), CC0 1.0.',
  'Harpsichord, mallets, bells and percussion. Versilian Community Sample Library by Versilian Studios (https://github.com/sgossner/VCSL), CC0 1.0.',
  'Choir, celesta and octave fanfare. Original models by Kitchen Fight.',
  'Castanets: “World Percussion”, FreePats project, CC0 1.0.',
  'Samples have been trimmed, pitched, looped, level-matched and encoded as MP3.',
];
