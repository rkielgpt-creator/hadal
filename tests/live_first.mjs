// node tests/live_first.mjs [folder that holds index.html and v/]    The published files as a new visitor gets them: the front page, the title, the first half minute of play, with sound.
// Prints what was fetched, how long each step took, and every error. Pictures in shots/live_*.jpg
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), base = path.resolve(process.argv[2] || '.');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
let bytes = 0, files = 0; const missing = [];
const server = http.createServer((q, r) => { let f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f += '/index.html'; if (!f.startsWith(base) || !fs.existsSync(f)) { missing.push(q.url); return void r.writeHead(404).end(); } const b = fs.readFileSync(f); bytes += b.length; files++; r.setHeader('Content-Type', T[path.extname(f)] || 'application/octet-stream'); r.end(b); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1' }), page = await ctx.newPage(), bad = [];
page.on('pageerror', e => bad.push('error: ' + (e.stack || e.message).slice(0, 400))); page.on('console', m => m.type() === 'error' && bad.push('console: ' + m.text().slice(0, 200)));
const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s', shot = async n => { fs.mkdirSync('shots', { recursive: true }); await page.screenshot({ path: `shots/live_${n}.jpg`, type: 'jpeg', quality: 80, timeout: 120000 }); };
await page.goto('http://127.0.0.1:' + server.address().port + '/', { timeout: 120000 });
await page.waitForFunction(() => { try { return App.ready && G.mode === 'title'; } catch { return false; } }, null, { timeout: 400000 });
console.log(`title after ${at()}, ${files} files, ${(bytes / 1e6).toFixed(1)} MB`); await shot('title');
await page.evaluate(() => { Snd.wake && Snd.wake(); UI.start(true, 0, 112); });
await page.waitForFunction(() => G.mode === 'play' && G.time > 9, null, { timeout: 400000 }); await shot('play');
const s = await page.evaluate(() => ({ version: Update && (Update.version || Update.name), region: G.region, err: App.err || 0, open: Object.values(Snd.buf || {}).filter(b => b && b.duration > 0).length, level: LEVEL[App.q], live: Snd.live ? Snd.live.size : '?', ctx: Snd.ctx ? Snd.ctx.state : '?' }));
console.log(`in play after ${at()}, ${files} files, ${(bytes / 1e6).toFixed(1)} MB: ${JSON.stringify(s)}`);
if (missing.length) console.log('missing: ' + [...new Set(missing)].slice(0, 12).join(' ')); if (bad.length) console.log(bad.slice(0, 8).join('\n'));
await browser.close(); server.close(); process.exit(bad.some(b => b.startsWith('error')) || s.err || !s.open ? 1 : 0);
