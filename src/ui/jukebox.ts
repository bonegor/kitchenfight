/** A listening room backed by the game's actual worker-rendered soundtrack. */
import { audio, type MusicId } from '../audio/audio';
import { MUSIC_PIECES } from '../audio/musiccredits';
import { formatTime } from '../core/math';
import { dishPainting, glyph } from './art';
import { h } from './dom';

const SLEEVES: Record<MusicId, string> = {
  title: 'margherita', menu: 'ricettario', pomodoro: 'pomodoro', dolci: 'tiramisu',
  romano: 'cacioepepe',
  mare: 'vongole',
  kitchen: 'carbonara', trattoria: 'ragu', streets: 'vongole', foodcourt: 'foodcourt',
  boss: 'diavola', finalboss: 'amatriciana', victory: 'panettone', gameover: 'cannoli',
};
const num = (i: number) => String(i + 1).padStart(2, '0');

export function jukebox(back: () => void, muted: boolean, settings: (index: number) => void, first = 0) {
  let index = MUSIC_PIECES[first] ? first : 0;
  let position = 0;
  let duration = 0;
  let scrubbing = false;
  let paused = false;
  let last = -Infinity;
  let started = false;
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
  const rows = MUSIC_PIECES.map((track, i) => h('button', {
    class: 'track', type: 'button', 'data-nav': '', 'data-id': track.id, 'data-nav-default': i === index,
    onClick: () => select(i),
  },
    h('span', { class: 'track-num' }, num(i)), h('span', { class: 'track-name' }, track.piece),
    h('span', { class: 'track-scene' }, track.where)));
  const list = h('div', { class: 'track-list' }, rows);
  const step = (d: number) => {
    select((index + d + rows.length) % rows.length);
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
      : muted ? h('button', { type: 'button', class: 'record-status muted', 'data-nav': '', onClick: () => settings(index) }, 'Muted · Open settings') : status);
  const screen = h('div', { class: 'screen dim jukebox' },
    h('div', { class: 'paper panel record-panel' },
      h('div', { class: 'checker checker-strip' }),
      h('div', { class: 'panel-head' }, h('h2', {}, 'Il giradischi'),
        h('span', { class: 'sub' }, MUSIC_PIECES.length + ' tracks'),
        save, h('button', { class: 'btn cream small', type: 'button', 'aria-label': 'Back', 'data-nav': '',
          onClick: () => { audio.sfx('ui_back'); back(); } }, glyph('back'), h('span', {}, 'Back'))),
      message,
      h('div', { class: 'player-body' }, player, list),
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
  function select(i: number, opening = false) {
    index = i;
    const track = MUSIC_PIECES[index];
    rows.forEach((row, j) => row.setAttribute('aria-pressed', String(j === index)));
    position = duration = 0;
    scrubbing = started = false;
    title.textContent = track.piece;
    save.setAttribute('aria-label', 'Save ' + track.piece + ' as WAV');
    credit.textContent = track.composer + ' · ' + track.year;
    place.textContent = num(i) + '  /  ' + track.where;
    label.textContent = num(i);
    album.replaceChildren(dishPainting(SLEEVES[track.id], track.where), h('b', {}, 'Kitchen Fight!'));
    if (!audio.supported) return;
    if (!opening && audio.musicStatus()?.id !== track.id) audio.stopMusic(0.23);
    audio.playMusic(track.id, { fade: 0.18, restart: !opening });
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
      started = true;
      position = info.position;
      duration = info.duration;
    } else if (!paused && !active) {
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
  select(index, true);
  return { screen, update };
}
