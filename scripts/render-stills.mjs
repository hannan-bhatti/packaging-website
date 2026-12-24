// Renders the product models to transparent WebP images. Needs `npm run dev` on port 4330 and Google Chrome.
// Run: node scripts/render-stills.mjs [name]   (playwright-core and sharp must be installed)
import { chromium } from 'playwright-core';
import sharp from 'sharp';
const only = process.argv[2];
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto('http://127.0.0.1:4330/');
const names = only ? [only] : await p.evaluate(async () => Object.keys((await import('/src/scene/products.js')).MODELS));
for (const n of names) {
  const url = await p.evaluate(async (n) => (await import('/src/scene/products.js')).still(n), n);
  const png = Buffer.from(url.split(',')[1], 'base64');
  await sharp(png).webp({ quality: 84, alphaQuality: 88 }).toFile(`public/img/${n}.webp`);
}
await b.close(); console.log('done', names.join(', '));
