// The menu can show hundreds of icons on its first frame. Build its sheet
// directly from the artwork used in play, including the cropped foe poses.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const server = await createServer({
  configFile: resolve('scripts/vite.agent.config.ts'),
  server: { host: '127.0.0.1', port: 0 },
  logLevel: 'error',
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch();
  const errors = [];
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text());
  });
  const url = server.resolvedUrls.local[0];
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.press-start', { timeout: 90000 });
  const { url: data, sheet } = await page.evaluate(async () => {
    const { INGREDIENTS, RECIPES } = await import('/src/game/recipes.ts');
    const { ENEMIES } = await import('/src/game/enemies.ts');
    const { spriteURL, spriteIconURL, hasSprite } = await import('/src/gfx/sprites.ts');
    const ids = list => [...new Set(list.map(item => item.sprite))].sort();
    const icons = ids([...Object.values(INGREDIENTS), ...Object.values(ENEMIES)]);
    const dishes = ids(RECIPES);
    // Two bands in one image. Plates have the same aspect as the 480 × 320 original.
    const unit = 72,
      cols = 16;
    const top = Math.ceil(icons.length / cols) * unit;
    const w = unit * cols;
    const h = top + Math.ceil(dishes.length / (cols / 2)) * ((unit * 4) / 3);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    c.imageSmoothingQuality = 'high';
    for (const [list, y0, cellWidth, cellHeight] of [
      [icons, 0, unit, unit],
      [dishes, top, unit * 2, (unit * 4) / 3],
    ]) {
      const columns = w / cellWidth;
      for (const [index, id] of list.entries()) {
        if (!hasSprite(id)) throw Error('Missing ' + id);
        const pic = new Image();
        pic.src = /^(boss|enemy)\./.test(id) ? spriteIconURL(id) : spriteURL(id);
        await pic.decode();
        const scale = Math.min((cellWidth - 4) / pic.width, (cellHeight - 4) / pic.height);
        const dw = Math.round(pic.width * scale),
          dh = Math.round(pic.height * scale);
        const x = (index % columns) * cellWidth + Math.floor((cellWidth - dw) / 2);
        const y = y0 + Math.floor(index / columns) * cellHeight + Math.floor((cellHeight - dh) / 2);
        c.drawImage(pic, x, y, dw, dh);
      }
    }
    return { url: canvas.toDataURL('image/webp', 0.88), sheet: { unit, cols, w, h, top, icons, dishes } };
  });
  assert.deepEqual(errors, []);
  assert.ok(data.startsWith('data:image/webp;base64,'));
  const pixels = Buffer.from(data.split(',')[1], 'base64');
  const path = resolve('src/artwork/miniature');
  await writeFile(path + '.json', JSON.stringify(sheet, null, 2) + '\n');
  await writeFile(path + '.webp', pixels);
  console.log(sheet.icons.length + ' icons and ' + sheet.dishes.length + ' plates · ' + pixels.length + ' bytes');
} finally {
  await browser?.close();
  await server.close();
}
