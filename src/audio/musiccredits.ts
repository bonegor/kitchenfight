/**
 * Credits for the original compositions, public-domain arrangements (src/audio/songs/*, documented with
 * their reference transcriptions in docs/music/*.md) and the recorded instrument samples it plays
 * (src/audio/assets/inst, sources and licenses in docs/credits/music-samples.md).
 */

import type { MusicId } from './audio';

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
  { id: 'tavola', where: 'Giro d’Italia', piece: 'A tavola!', composer: 'Kitchen Fight', year: 2026, note: 'Finale' },
  { id: 'kitchen', where: 'La Cucina', piece: 'Anvil Chorus (Il trovatore)', composer: 'Giuseppe Verdi', year: 1853 },
  { id: 'trattoria', where: 'La Trattoria', piece: "Brindisi “Libiamo ne' lieti calici” (La traviata)", composer: 'Giuseppe Verdi', year: 1853 },
  { id: 'streets', where: 'I Vicoli di Napoli', piece: 'La Danza, with the traditional Tarantella Napoletana', composer: 'Gioachino Rossini', year: 1835 },
  { id: 'foodcourt', where: 'La Food Court', piece: 'Torna a Surriento', composer: 'Ernesto De Curtis', year: 1902 },
  { id: 'boss', where: 'Lo Scatolone', piece: 'Galop from the William Tell Overture', composer: 'Gioachino Rossini', year: 1829 },
  { id: 'b_microonde', where: 'Il Microonde Maledetto', piece: 'Sette secondi', composer: 'Kitchen Fight', year: 2026, note: 'Clockwork scherzo' },
  { id: 'b_ketchup', where: 'Il Barone del Ketchup', piece: 'La marcia del Barone', composer: 'Kitchen Fight', year: 2026, note: 'Brass march' },
  { id: 'b_influencer', where: 'L\'Influencer della Padella Unica', piece: 'Ancora un like', composer: 'Kitchen Fight', year: 2026, note: 'Disco funk' },
  { id: 'b_alfredo', where: 'Il Barattolo Alfredo', piece: 'Sua Maestà il barattolo', composer: 'Kitchen Fight', year: 2026, note: 'French overture' },
  { id: 'b_panna', where: 'Il Colosso di Panna', piece: 'Una nuvola in fuga', composer: 'Kitchen Fight', year: 2026, note: 'Alpine waltz' },
  { id: 'b_aglio', where: 'Il Re dell\'Aglio', piece: 'Lo scettro e lo spicchio', composer: 'Kitchen Fight', year: 2026, note: 'Saltarello' },
  { id: 'b_burro', where: 'Il Panetto Supremo', piece: 'La pista di burro', composer: 'Kitchen Fight', year: 2026, note: 'Skating polka' },
  { id: 'b_deepdish', where: 'Il Pizzone Abissale', piece: 'Fuori misura', composer: 'Kitchen Fight', year: 2026, note: 'Big band stomp' },
  { id: 'b_ananas', where: 'Il Re Ananas', piece: 'Con i guantoni', composer: 'Kitchen Fight', year: 2026, note: 'Rumba' },
  { id: 'b_campanile', where: 'Il Campanile del Cappuccino', piece: 'Rintocchi al vento', composer: 'Kitchen Fight', year: 2026, note: 'Bell canon' },
  { id: 'b_grattugiato', where: 'Il Sacco del Grattugiato', piece: 'La neve sul mare', composer: 'Kitchen Fight', year: 2026, note: 'Winter storm' },
  { id: 'b_pepperoni', where: 'Il Salamone Americano', piece: 'Rondò piccante', composer: 'Kitchen Fight', year: 2026, note: 'Dance in 9/8' },
  { id: 'b_bolognese', where: 'Lo Spaghettone alla Bolognese', piece: 'Il fantasma di Bologna', composer: 'Kitchen Fight', year: 2026, note: 'Midnight swing' },
  { id: 'b_frullatore', where: 'Il Frullatore Rovente', piece: 'A tutta lama', composer: 'Kitchen Fight', year: 2026, note: 'Motor toccata' },
  { id: 'b_cannolo', where: 'Il Cannolone Tarocco', piece: 'Ricotta a pressione', composer: 'Kitchen Fight', year: 2026, note: 'Carnival parade' },
  { id: 'b_panettone', where: 'Il Panettone Industriale', piece: 'Sottosopra', composer: 'Kitchen Fight', year: 2026, note: 'Toy ballet' },
  { id: 'b_inzuppone', where: 'Il Conte Inzuppone', piece: 'La notte del Conte', composer: 'Kitchen Fight', year: 2026, note: 'Grand waltz' },
  { id: 'finalboss', where: 'Il Mostro della Fusione', piece: 'Dies irae (Messa da Requiem)', composer: 'Giuseppe Verdi', year: 1874 },
  { id: 'victory', where: 'Victory', piece: 'Triumphal March (Aida)', composer: 'Giuseppe Verdi', year: 1871 },
  { id: 'gameover', where: 'Game over', piece: '“Vesti la giubba” (Pagliacci)', composer: 'Ruggero Leoncavallo', year: 1892 },
];

/** Attribution for the recorded instruments (required by CC BY-SA 3.0 and CC Sampling Plus 1.0). */
export const INSTRUMENT_CREDITS: readonly string[] = [
  'Accordion: “Button Accordion HN”, FreePats project (Hohner accordion recorded by Jeff Stauffer; bank by michael02022), CC0 1.0.',
  'Mandolin. Original Kitchen Fight model of paired steel strings, pick and resonant body.',
  'Piano, nylon and steel guitar: “Meta Open Sound” by Meta (Creative Audio team), CC0 1.0.',
  'Orchestra (strings, brass, woodwinds, chorus, organ, harp, mallets, timpani, tam-tam, suspended-cymbal roll): “Sonatina Symphonic Orchestra” by Mattias Westlund and Peter Eastman (https://github.com/peastman/sso), CC Sampling Plus 1.0 (https://creativecommons.org/licenses/sampling+/1.0/); horn section sustains by Mattias Westlund, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/); pipe organ “St. Stephen\'s Anglican” recorded by Nicholas Appleton, CC Sampling Plus 1.0; celesta by stamperadam (freesound.org), CC0 1.0; the cymbal roll is from SSO, whose README lists “davidjwoll cymbal rolls” (freesound.org) among its sources, CC Sampling Plus 1.0.',
  'Harpsichord and percussion (tambourine, snare, clash cymbals, suspended-cymbal strokes, bass drums, triangle, shaker, brake drum, anvil, slapstick, woodblock, vibraslap, flexatone, claves, ratchet, toy whistle): “Versilian Community Sample Library” by Versilian Studios, CC0 1.0.',
  'Castanets: “World Percussion”, FreePats project, CC0 1.0.',
  'Orchestra hit: “Musyng Kite” soundfont via midi-js-soundfonts (Benjamin Gleitzman), CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/).',
  'All samples are edited (trimmed, pitched, looped, level-matched and re-encoded as MP3). The files under CC BY-SA 3.0 are shared under the same license.',
];
