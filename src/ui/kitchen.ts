import type { Batch } from '../game/batches';
import type { RecipeDef } from '../game/recipes';
import { ENEMIES } from '../game/enemies';
import { prepSound } from '../game/cookingSounds';
import { spriteURL, spriteIconURL } from '../gfx/sprites';
import { audio } from '../audio/audio';
import { h, img } from './dom';
import { dishPainting, glyph } from './art';
import { shortOrigin } from './recipetext';

/** A cooking checklist lives only for this session. It is separate from the
 * ingredient drops and the save file. Closing and re-opening keeps your place. */
export function kitchenPage(r: RecipeDef, batch: Batch, number: number, done: Set<string>, close: () => void) {
  const count = h('span', { class: 'kitchen-count', role: 'status' });
  const checks = new Map<string, HTMLButtonElement>();
  const reset = h('button', { type: 'button', 'data-nav': '', class: 'kitchen-reset' }, 'Reset');
  const update = () => {
    for (const [id, el] of checks) el.setAttribute('aria-pressed', String(done.has(id)));
    count.textContent = done.size === checks.size ? 'Buon appetito!' : done.size + ' / ' + checks.size;
    reset.disabled = done.size === 0;
  };
  reset.addEventListener('click', () => {
    done.clear();
    update();
    audio.sfx('ui_back');
  });
  const entry = (key: string, marker: string, body: HTMLElement) => {
    const el = h(
      'button',
      {
        type: 'button',
        class: 'kitchen-check',
        'data-nav': '',
        onclick: () => {
          if (done.has(key)) done.delete(key);
          else done.add(key);
          update();
          const item = done.has(key) && r.ingredients.find((i) => i.id === key);
          if (done.size === checks.size) audio.sfx('recipe_complete');
          else if (item) audio.sfx(prepSound(r.id, item), { volume: 0.86 });
          else audio.sfx('ui_click');
        },
      },
      h('span', { class: 'kitchen-mark', 'aria-hidden': 'true' }, h('span', {}, marker), glyph('check')),
      body,
    );
    checks.set(key, el);
    return el;
  };
  const villain = r.intruders[0];
  const heading = (it: string, en: string) => h('h3', {}, it, h('small', {}, en));
  const card = h(
    'article',
    { class: 'kitchen-card scroll', 'aria-label': r.it },
    h(
      'header',
      { class: 'kitchen-mast' },
      dishPainting(r.id, r.it),
      h(
        'div',
        {},
        h('div', { class: 'kitchen-region' }, 'Kitchen Fight · ', String(number).padStart(2, '0'), ' · ', shortOrigin(r)),
        h('h2', { id: 'cook-title' }, r.it),
        h('p', {}, r.en),
        h('strong', {}, batch.makes),
      ),
    ),
    h(
      'div',
      { class: 'kitchen-columns' },
      h(
        'section',
        { class: 'kitchen-ingredients' },
        heading('Ingredienti', 'Ingredients'),
        r.ingredients.map((i) =>
          entry(
            i.id,
            '',
            h(
              'span',
              { class: 'kitchen-item' },
              img(spriteURL(i.sprite)),
              h('span', {}, i.it, h('small', {}, i.en)),
              h('strong', {}, batch.amount[i.id]),
            ),
          ),
        ),
        h('p', { class: 'kitchen-staples' }, batch.pantry),
      ),
      h(
        'section',
        { class: 'kitchen-method' },
        heading('Preparazione', 'Method'),
        batch.steps.map((text, i) => entry('step-' + i, String(i + 1), h('span', {}, text))),
      ),
    ),
    h(
      'aside',
      { class: 'kitchen-reminder' },
      img(spriteIconURL(ENEMIES[villain.enemy].sprite)),
      h('div', {}, h('b', {}, 'Nonna’s tip'), villain.why),
    ),
    h(
      'footer',
      { class: 'kitchen-links' },
      h('b', {}, 'Further reading'),
      batch.sources.map((s) => h('a', { href: s.url, rel: 'noopener noreferrer', target: '_blank', 'data-nav': '' }, s.name, ' ↗')),
    ),
  );
  update();
  return h(
    'div',
    { class: 'screen dim kitchen-view', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'cook-title' },
    h(
      'div',
      { class: 'paper kitchen-sheet' },
      h('div', { class: 'checker checker-strip' }),
      h(
        'div',
        { class: 'kitchen-tools' },
        h(
          'button',
          { type: 'button', class: 'kitchen-back', 'data-nav': '', 'data-nav-default': '', onclick: close },
          glyph('back'),
          'Back',
        ),
        h('div', { class: 'kitchen-meter' }, count, reset),
        h('button', { type: 'button', class: 'kitchen-print', 'data-nav': '', onclick: () => window.print() }, glyph('print'), 'Print'),
      ),
      card,
    ),
  );
}
