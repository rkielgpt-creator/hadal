// CHROME=/path/to/chromium node tests/lost.mjs      the phone takes the graphics card away while he plays: he taps, the page loads again, and he goes on where he was
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => { const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://localhost').pathname)); if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end(); r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), slow = { timeout: 240000 };
try {
  const page = await browser.newPage({ viewport: { width: 393, height: 700 }, hasTouch: true, isMobile: true });
  await page.addInitScript(() => { window.FORCE_Q = 0; });
  await page.addInitScript(() => addEventListener('DOMContentLoaded', () => { QUALITY[0].px = 2e4; Snd.init = () => {}; }));
  await page.goto(`http://127.0.0.1:${server.address().port}/dev.html`);
  const up = m => page.waitForFunction(m => typeof App !== 'undefined' && App.ready && G.mode === m, m, slow);
  await up('title');
  assert.equal(await page.evaluate(() => (UI.start(true), G.mode)), 'play');
  await page.evaluate(() => { for (let i = 0; i < 540; i++) G.update(1 / 60); G.kindle(G.beacons[0]); G.put({ p: [1, 0, 9], yaw: 1 }); G.update(1 / 60); });
  await page.evaluate(() => { gl.getExtension('WEBGL_lose_context').loseContext(); });
  await page.waitForSelector('#oops', slow);
  assert.match(await page.textContent('#oops'), /dive again/);
  await Promise.all([page.waitForEvent('load', slow), page.evaluate(() => document.querySelector('#oops').click())]);
  await up('play');
  const at = await page.evaluate(() => [G.player.pos.map(v => +v.toFixed(1)), !!G.lit['shoal.first'], Layer.stack.length]);
  assert.ok(Math.abs(at[0][2] - 9) < 1.5 && at[1] && !at[2], 'not where he was: ' + JSON.stringify(at));
  console.log('lost ok, goes on at ' + at[0]);
} finally { await browser.close(); server.close(); }
