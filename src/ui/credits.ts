import { audio } from '../audio/audio';
import { version } from '../../package.json';
import { INSTRUMENT_CREDITS, MUSIC_PIECES } from '../audio/musiccredits';
import { SFX_CREDITS } from '../audio/sfxsamples';
import { CHARACTERS } from '../game/passives';
import { dishPainting, glyph, portrait } from './art';
import { h } from './dom';

function kitchen() {
  const piece = (id: string, label: string, title: string, text: string) =>
    h('section', {}, dishPainting(id, label), h('div', {}, h('h3', {}, title), h('p', {}, text)));
  return h('div', { class: 'credit-kitchen' },
    h('div', { class: 'credit-cast' },
      h('div', {}, h('h3', { lang: 'it' }, 'Grazie!'), 'Kitchen Fight! · v' + version),
      h('div', { class: 'credit-chefs' }, CHARACTERS.map(c => portrait(c.id, c.name)))),
    h('div', { class: 'credit-notes' },
      piece('ricettario', 'Open cookbook', 'The recipes',
        'Each dish follows one Italian recipe. Families and regions have their own versions. Find our sources in Il Ricettario.'),
      piece('margherita', 'Pizza Margherita', 'Art & lettering',
        'Sprites drawn in code. Menu illustrations by OpenAI ImageGen. Lobster, Lilita One and Playfair Display use the SIL Open Font License.'),
      piece('tiramisu', 'Tiramisù and a cup of coffee', 'From the kitchen',
        'Your browser plays the score and makes the voices and kitchen sounds, from a knife on a board to the bubbling moka pot.')),
    h('p', { class: 'credit-quip' }, 'No pineapples were harmed. Several were deeply offended.'));
}

function soundtrack(play: (i: number, button: HTMLButtonElement) => void) {
  const originals = MUSIC_PIECES.filter(p => p.composer === 'Kitchen Fight').length;
  return h('div', { class: 'credit-score' },
    h('p', {}, originals + ' original pieces and ' + (MUSIC_PIECES.length - originals) + ' arrangements. Pick a record to listen.'),
    h('div', { class: 'credit-tracks' }, MUSIC_PIECES.map((track, i) => {
      const row = h('button', { type: 'button', 'data-nav': '', 'data-piece': track.id,
        'aria-label': 'Play ' + track.piece + ' by ' + track.composer },
        h('span', { class: 'credit-disc' }, h('span', {}, String(i + 1).padStart(2, '0')), glyph('play')),
        h('span', { class: 'credit-song' },
          h('small', {}, track.where, track.note && ' · ' + track.note),
          h('b', {}, track.piece), h('span', {}, track.composer + ' · ' + track.year)));
      row.addEventListener('click', () => play(i, row));
      return row;
    })));
}

function recordings() {
  const line = (s: string) => h('p', {}, s);
  return h('div', { class: 'credit-sources' },
    h('h3', {}, 'Instruments'),
    INSTRUMENT_CREDITS.map(line),
    h('h3', {}, 'Kitchen & combat'),
    SFX_CREDITS.map(line));
}

/** The credits stay mounted as a single page in memory while the player listens.
 * Returning to the booklet can then restore the exact row and reading position. */
export function credits(back: () => void, play: (i: number, button: HTMLButtonElement) => void) {
  const body = h('div', { class: 'panel-body', id: 'credit-page', 'data-nav-scroll': '' });
  const pages = [kitchen, () => soundtrack(play), recordings];
  const tabs = ['The game', 'Music', 'Audio sources'].map((title, i) => h('button', {
    type: 'button', 'data-nav': '', 'data-nav-default': i === 0, 'aria-controls': body.id,
    onClick: () => { audio.sfx('ui_click'); select(i); },
  }, title));
  function select(index: number) {
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === index)));
    body.replaceChildren(pages[index]());
    body.scrollTop = 0;
  }
  select(0);
  const screen = h('div', { class: 'screen dim credits' },
    h('div', { class: 'paper panel credit-panel' },
      h('div', { class: 'checker checker-strip' }),
      h('div', { class: 'panel-head' }, h('h2', {}, 'Crediti'), h('i', { class: 'tricolore' }),
        h('button', { type: 'button', class: 'btn small cream', 'data-nav': '',
          onClick: () => { audio.sfx('ui_back'); back(); } }, glyph('back'), 'Back')),
      h('div', { class: 'credit-tabs', role: 'group', 'aria-label': 'Credits' }, tabs),
      body));
  return { screen, body };
}
