// One-shot smoke test: launch the built Electron app, screenshot the window.
import { _electron as electron } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const APP_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOT_DIR = '/tmp/zpl-shots';
fs.mkdirSync(SHOT_DIR, { recursive: true });

const electronBin = path.join(
  APP_DIR,
  'node_modules/electron/dist/Electron.app/Contents/MacOS/Electron',
);

const app = await electron.launch({
  executablePath: electronBin,
  args: [APP_DIR],
  timeout: 30_000,
});

const page = await app.firstWindow();
page.on('dialog', (d) => d.accept(process.env.DIALOG_TEXT || 'ok'));
await page.waitForSelector('.canvas-container canvas', { timeout: 15_000 });
await page.waitForTimeout(800);

const name = process.argv[2] || 'app';

// Optional interaction script passed as JSON via argv[3]
const actions = process.argv[3] ? JSON.parse(process.argv[3]) : [];
for (const a of actions) {
  if (a.click) await page.evaluate((sel) => document.querySelector(sel)?.click(), a.click);
  if (a.clickText)
    await page.evaluate((t) => {
      const els = [...document.querySelectorAll('button')];
      const el =
        els.find((e) => e.textContent.trim() === t) ??
        els.find((e) => e.textContent.includes(t));
      el?.click();
    }, a.clickText);
  if (a.select)
    await page.selectOption(a.select, a.value);
  if (a.fill) await page.fill(a.fill, String(a.value));
  if (a.wait) await page.waitForTimeout(a.wait);
}
await page.waitForTimeout(400);

const file = path.join(SHOT_DIR, `${name}.png`);
await page.screenshot({ path: file });
console.log('screenshot:', file);
console.log('status bar:', await page.evaluate(() => document.querySelector('.status-bar')?.innerText));
await app.close();
