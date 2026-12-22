import type { SaveData } from '../core/save';
import { SWEETS } from '../game/stages';
import { recipeById } from '../game/recipes';
import { glyph, miniature } from './art';
import { h } from './dom';

/** The same four spaces on the menu and the counter receipt. Earned
 * stamps show a coloured plate and a tick, including in monochrome. */
export function stampCard(save: SaveData, earned?: string) {
  return h(
    'span',
    { class: 'stamp-card', role: 'group', 'aria-label': 'Dessert stamps' },
    SWEETS.map(stage => {
      const won = !!save.records[stage.id]?.wins;
      const label = stage.name + (won ? ' · Stamped' : ' · Still to serve');
      const fresh = save.settings.shake && stage.id === earned;
      return h(
        'span',
        {
          class: 'dessert-stamp' + (won ? ' stamped' : '') + (fresh ? ' fresh-stamp' : ''),
          role: 'img',
          'aria-label': label,
          title: label,
        },
        miniature(recipeById(stage.id)!.sprite),
        won && glyph('check'),
      );
    }),
  );
}
