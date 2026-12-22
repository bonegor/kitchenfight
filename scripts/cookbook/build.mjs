// Run from the repository root with npm run cookbook. No browser path,
// home directory or running dev server is assumed.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const filename = 'Kitchen-Fight-Ricettario.pdf';
const scratch = await mkdtemp(join(resolve(tmpdir()), 'kitchen-fight-book-'));
async function printCards() {
  const server = await createServer({
    configFile: resolve('scripts/vite.agent.config.ts'),
    server: { host: 'localhost', port: 0 },
    logLevel: 'error',
  });
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(server.resolvedUrls.local[0]);
    await page.waitForSelector('.press-start', { timeout: 60_000 });
    await page.emulateMedia({ media: 'print' });

    // Reuse the game's own markup, translations, art and measured instructions.
    const book = await page.evaluate(async () => {
      const { ORDERS } = await import('/src/game/stages.ts');
      const { recipeById, intruderIn } = await import('/src/game/recipes.ts');
      const { portraitFrame } = await import('/src/gfx/sprites.ts');
      const { ENEMIES } = await import('/src/game/enemies.ts');
      const { dodgeTip } = await import('/src/game/tactics.ts');
      const { BATCHES } = await import('/src/game/batches.ts');
      const { kitchenPage } = await import('/src/ui/kitchen.ts');
      const articles = [],
        index = [];
      let view;
      for (const dish of ORDERS) {
        const r = recipeById(dish.recipe);
        const batch = BATCHES[r.id];
        const entry = kitchenPage(r, batch, dish.num, new Set(), () => {});
        const card = entry.querySelector('.kitchen-card');
        card.querySelector('h2').id = r.id;
        card.querySelectorAll('.kitchen-check').forEach((button) => button.removeAttribute('aria-pressed'));
        articles.push(card);
        const rival = intruderIn(r, r.featured);
        const enemy = ENEMIES[rival.enemy];
        const tip = dodgeTip(enemy);
        const picture = portraitFrame(enemy.sprite, 0, 340).toDataURL('image/png');
        index.push({ id: r.id, name: r.it, en: r.en, course: r.course, batch, rival, tip, foe: enemy.name, picture });
        view ??= entry;
      }
      view.setAttribute('role', 'document');
      view.removeAttribute('aria-labelledby');
      view.removeAttribute('aria-modal');
      view.querySelector('.kitchen-sheet').replaceChildren(...articles);
      document.querySelector('#ui').replaceChildren(view);
      await Promise.all([...view.querySelectorAll('img')].map((img) => img.decode()));
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return index;
    });
    for (const card of book) {
      assert.match(card.picture, /^data:image\/png;base64,/);
      await writeFile(join(scratch, card.id + '.png'), Buffer.from(card.picture.split(',')[1], 'base64'));
      delete card.picture;
    }
    await writeFile(join(scratch, 'index.json'), JSON.stringify(book));
    for (const format of ['A4', 'Letter']) {
      await page.pdf({ path: join(scratch, format + '.pdf'), format, printBackground: true, tagged: true });
    }
    assert.deepEqual(errors, [], 'Browser error while printing');
  } finally {
    await browser?.close();
    await server.close();
  }
}

try {
  await printCards();
  const result = spawnSync(process.env.PYTHON || 'python', ['scripts/cookbook/bind.py', scratch], {
    stdio: 'inherit',
    env: { ...process.env, PYTHONUTF8: '1' },
    windowsHide: true,
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, 'Book binding failed. See scripts/cookbook/requirements.txt.');
  await mkdir('play', { recursive: true });
  await copyFile(join(scratch, filename), join('play', filename));
  console.log('Created play/' + filename);
} finally {
  if (dirname(scratch) === resolve(tmpdir()) && basename(scratch).startsWith('kitchen-fight-book-')) {
    await rm(scratch, { recursive: true, force: true });
  }
}
