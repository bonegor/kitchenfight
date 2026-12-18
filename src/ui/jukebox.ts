/** A listening room backed by the game's actual worker-rendered soundtrack. */
import { audio, type MusicId } from '../audio/audio';
import { MUSIC_PIECES, type PieceCredit } from '../audio/musiccredits';
import { formatTime } from '../core/math';
import { glyph, recordPainting } from './art';
import { h } from './dom';

const num = (i: number) => String(i + 1).padStart(2, '0');

const shelves = ['All', 'Recipes', 'Rivals', 'Classics'] as const;
export type Shelf = typeof shelves[number];

function belongs(track: PieceCredit, shelf: Shelf) {
  switch (shelf) {
    case 'All': return true;
    case 'Recipes': return !!track.dish;
    case 'Rivals': return !!track.rival;
    case 'Classics': return track.composer !== 'Kitchen Fight';
  }
}

export function jukebox(back: () => void, muted: boolean, settings: (index: number, shelf: Shelf) => void, first = 0, shelf: Shelf = 'All') {
  let index = MUSIC_PIECES[first] ? first : 0;
  const catalog = MUSIC_PIECES.map((_, i) => i);
  let queue = catalog;
  let position = 0;
  let duration = 0;
  let scrubbing = false;
  let paused = false;
  let last = -Infinity;
  let started = false;
  let autoNext = false;
  let preloaded: MusicId | null = null;
  const label = h('div', { class: 'record-label', 'aria-hidden': 'true' });
  const title = h('h3');
  const credit = h('span');
  const place = h('span');
  const play = h('button', { type: 'button', class: 'transport play-toggle', 'data-nav': '' });
  const elapsed = h('time');
  const length = h('time');
  const slider = h('input', { type: 'range', 'aria-label': 'Seek in track', min: '0', max: '1', step: '1', value: '0', 'data-nav': '' });
  const record = h('div', { class: 'vinyl' }, label);
  const album = h('div', { class: 'album' });
  const status = h('div', { class: 'record-status', role: 'status' });
  const action = h('span', { class: 'save-word' }, 'Save ');
  const save = h('button', { type: 'button', class: 'btn green small save-score', 'data-nav': '',
    title: 'Save the selected track as a stereo WAV file' }, glyph('download'), h('span', {}, action, 'WAV'));
  const message = h('div', { class: 'record-export', role: 'status' });
  const autoplay = h('button', { type: 'button', class: 'btn small cream autoplay', 'data-nav': '',
    'aria-pressed': 'false', 'aria-label': 'Play all', title: 'Play through the selected list',
    onClick: () => {
      autoNext = !autoNext;
      autoplay.setAttribute('aria-pressed', String(autoNext));
      if (autoNext && !queue.includes(index)) step(1);
      else if (autoNext && paused) play.click();
    },
  }, glyph('playlist'), h('span', {}, 'Play all'));
  const rows = MUSIC_PIECES.map((track, i) => h('button', {
    class: 'track', type: 'button', 'data-nav': '', 'data-id': track.id, 'data-nav-default': i === index,
    'aria-label': num(i) + ' · ' + track.piece + ' · ' + track.where,
    onClick: () => select(i),
  },
    h('span', { class: 'track-num' }, num(i)), recordPainting(track), h('span', { class: 'track-name' }, track.piece),
    h('span', { class: 'track-scene' }, track.where)));
  const list = h('div', { class: 'track-list' }, rows);
  // Browsing another shelf leaves the current record playing. Next and
  // Previous enter that shelf at its first and last track respectively.
  const filters = shelves.map(name => {
    const count = MUSIC_PIECES.filter(track => belongs(track, name)).length;
    return h('button', { type: 'button', class: 'record-filter', 'data-nav': '', 'data-shelf': name,
      'aria-label': name + ' · ' + count + ' tracks',
      onClick: () => {
        if (shelf === name) return;
        audio.sfx('ui_click');
        browse(name);
        if (!rows[index].hidden) rows[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      },
    }, name, h('span', {}, count));
  });
  const catalogView = h('div', { class: 'record-catalog' },
    h('div', { class: 'record-filters', role: 'group', 'aria-label': 'Filter music' }, filters), list);
  function browse(name: Shelf) {
    shelf = name;
    queue = catalog.filter(i => belongs(MUSIC_PIECES[i], shelf));
    preloaded = null;
    filters.forEach((f, i) => f.setAttribute('aria-pressed', String(shelves[i] === shelf)));
    rows.forEach((row, i) => { row.hidden = !queue.includes(i); });
    list.scrollTop = 0;
  }
  function nextIndex(d: number) {
    const at = queue.indexOf(index);
    if (at < 0) return d > 0 ? queue[0] : queue[queue.length - 1];
    return queue[(at + d + queue.length) % queue.length];
  }
  const step = (d: number, automatic = false) => {
    select(nextIndex(d), false, automatic);
    rows[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  const button = (d: number) => h('button', {
    type: 'button', class: 'transport', 'aria-label': d < 0 ? 'Previous track' : 'Next track',
    'data-nav': '', onClick: () => step(d),
  }, glyph(d < 0 ? 'back' : 'next'));
  const player = h('div', { class: 'turntable' },
    h('div', { class: 'sleeve' }, record, album),
    h('div', { class: 'now-playing', 'aria-live': 'polite' }, place, title, credit),
    audio.supported && h('div', { class: 'timeline' }, elapsed, slider, length),
    h('div', { class: 'transport-row' }, button(-1), audio.supported && play, button(1)),
    !audio.supported ? h('div', { class: 'record-status offline-score' }, 'Web Audio unavailable here. Save a WAV to listen.')
      : muted ? h('button', { type: 'button', class: 'record-status muted', 'data-nav': '', onClick: () => settings(index, shelf) }, 'Muted · Open settings') : status);
  const screen = h('div', { class: 'screen dim jukebox' },
    h('div', { class: 'paper panel record-panel' },
      h('div', { class: 'checker checker-strip' }),
      h('div', { class: 'panel-head' }, h('h2', {}, 'Il giradischi'),
        h('span', { class: 'sub' }, MUSIC_PIECES.length + ' tracks'),
        audio.supported && autoplay,
        save, h('button', { class: 'btn cream small', type: 'button', 'aria-label': 'Back', 'data-nav': '',
          onClick: () => { audio.sfx('ui_back'); back(); } }, glyph('back'), h('span', {}, 'Back'))),
      message,
      h('div', { class: 'player-body' }, player, catalogView),
    ));
  let clear: ReturnType<typeof setTimeout>;
  save.addEventListener('click', async () => {
    if (save.getAttribute('aria-busy') === 'true') return;
    clearTimeout(clear);
    const track = MUSIC_PIECES[index];
    const name = 'Kitchen Fight - ' + num(index) + ' - ' + track.piece;
    save.setAttribute('aria-busy', 'true');
    message.textContent = 'Preparing ' + track.piece + '…';
    try {
      const file = await audio.recording(track.id);
      if (!screen.isConnected) return;
      if (!file) throw new Error('No recording');
      const url = URL.createObjectURL(file);
      const link = h('a', { href: url, download: name + '.wav' });
      document.body.appendChild(link);
      try { link.click(); } finally {
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
      message.textContent = 'Download started · ' + track.piece;
    } catch {
      message.textContent = 'Could not save this recording. Try again.';
    } finally {
      save.removeAttribute('aria-busy');
      clear = setTimeout(() => { message.textContent = ''; }, 3500);
    }
  });
  function state(isPaused: boolean) {
    paused = isPaused;
    play.replaceChildren(glyph(paused ? 'play' : 'pause'));
    play.setAttribute('aria-label', paused ? 'Play' : 'Pause');
    last = -Infinity;
  }
  function select(i: number, opening = false, automatic = false) {
    index = i;
    preloaded = null;
    const track = MUSIC_PIECES[index];
    rows.forEach((row, j) => row.setAttribute('aria-pressed', String(j === index)));
    position = duration = 0;
    scrubbing = started = false;
    title.textContent = track.piece;
    save.setAttribute('aria-label', 'Save ' + track.piece + ' as WAV');
    credit.textContent = track.composer + ' · ' + track.year;
    place.textContent = num(i) + '  /  ' + track.where;
    label.textContent = num(i);
    album.replaceChildren(recordPainting(track), h('b', {}, 'Kitchen Fight!'));
    if (!audio.supported) return;
    if (!opening && !automatic && audio.musicStatus()?.id !== track.id) audio.stopMusic(0.23);
    audio.playMusic(track.id, { fade: automatic ? 0.35 : 0.18, restart: !opening });
    state(false);
    update();
  }
  function update() {
    if (!audio.supported) return;
    // The audio clock survives crossfades and tab suspension. A DOM timer would drift.
    const now = performance.now();
    if (now - last < 120 || scrubbing) return;
    last = now;
    const info = audio.musicStatus();
    const active = !paused && info?.id === MUSIC_PIECES[index].id;
    const ready = active && info.loading === null;
    if (ready) {
      // Prepare just one successor. A slow frame can skip the very end
      // of a loop, in which case the wrapped clock tells us to advance.
      const wrapped = started && info.position + 1 < position;
      started = true;
      position = info.position;
      duration = info.duration;
      if (autoNext && (wrapped || position >= duration - 0.26)) {
        step(1, true);
        return;
      }
      const next = MUSIC_PIECES[nextIndex(1)].id;
      if (autoNext && duration - position < 14 && preloaded !== next) {
        preloaded = next;
        void audio.preload([next]);
      }
    } else if (!paused && !active) {
      if (autoNext && started && !info) {
        step(1, true);
        return;
      }
      if (started) position = 0;
      state(true);
    }
    const message = !audio.ready ? 'Press a key or tap to enable audio' : paused ? (started ? position ? 'Paused' : 'Play again' : 'Press play to start')
      : ready ? MUSIC_PIECES[index].note ?? 'Orchestral arrangement' : 'Preparing track ' + Math.round((info?.loading ?? 0) * 100) + '%';
    if (status.textContent !== message) status.textContent = message;
    record.classList.toggle('rotating', !!ready);
    const clock = formatTime(position);
    const total = duration ? formatTime(duration) : '–:––';
    if (clock !== elapsed.textContent || total !== length.textContent) {
      slider.disabled = duration === 0;
      slider.max = String(Math.max(1, Math.ceil(duration)));
      slider.value = String(Math.floor(position));
      elapsed.textContent = clock;
      length.textContent = total;
      slider.setAttribute('aria-valuetext', clock + ' of ' + total);
    }
  }
  play.addEventListener('click', () => {
    // A one-shot can finish between two UI updates. A click in that gap replays it.
    if (!paused && !audio.musicStatus()) {
      position = 0;
      paused = true;
    }
    if (paused) audio.playMusic(MUSIC_PIECES[index].id, { offset: position, fade: 0.045, restart: true });
    else {
      position = audio.musicStatus()?.position ?? 0;
      audio.stopMusic(0.06);
    }
    state(!paused);
    update();
  });
  slider.addEventListener('input', () => {
    scrubbing = true;
    elapsed.textContent = formatTime(slider.valueAsNumber);
  });
  slider.addEventListener('change', () => {
    position = Math.min(slider.valueAsNumber, duration - 0.1);
    if (!paused) audio.playMusic(MUSIC_PIECES[index].id, { offset: position, fade: 0.045, restart: true });
    scrubbing = false;
    elapsed.textContent = '';
    last = -Infinity;
    update();
  });
  slider.addEventListener('pointercancel', () => { scrubbing = false; });
  // If audio settings were opened while browsing a different shelf, keep
  // the current song visible for keyboard focus on return.
  browse(belongs(MUSIC_PIECES[index], shelf) ? shelf : 'All');
  select(index, true);
  return { screen, update };
}
