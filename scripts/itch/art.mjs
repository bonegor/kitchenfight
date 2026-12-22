// Make the page assets with the game's own lettering and local fonts.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const out = process.argv[2] || 'dist-itch/page';
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
try {
  for (const scale of [1, 0.5]) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
    const errors = [];
    page.on('requestfailed', request => errors.push(request.url()));
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(new URL('./art.html', import.meta.url).href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      if (!document.fonts.check('60px Lobster')) throw Error('Missing cover type');
    });
    const shots =
      scale === 1
        ? [
            ['cover', 'Cover-1260x1000.jpg'],
            ['banner', 'Banner-1920x636.jpg'],
            ['social', 'Social-1200x630.jpg'],
            ['play', 'Player-1920x1080.jpg'],
            ['tile', 'Background-tile.png'],
            ['logo', 'Logo.png'],
          ]
        : [['cover', 'Cover-630x500.jpg']];
    for (const [id, file] of shots) {
      const box = page.locator('#' + id);
      await box.screenshot({ path: join(out, file), ...(file.endsWith('.jpg') ? { quality: 96 } : { omitBackground: true }) });
      console.log(file);
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
