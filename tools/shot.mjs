// node tools/shot.mjs page.html out.png WxH "js to run (async, may return value)" [--touch] [--dpr N]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { slot, away } from './slot.mjs'; import { fileURLToPath } from 'url'; const HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
away(import.meta.url);
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const [page, out, size, code, ...rest] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
const root = HOME; const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'content-length': d.length }); r.end(d); } }); }).listen(0);
const port = srv.address().port; const touch = rest.includes('--touch'); const dpr = rest.includes('--dpr') ? +rest[rest.indexOf('--dpr') + 1] : 1;
(await import('child_process')).execFileSync('python3', [HOME + '/tools/manifest.py']); await slot('gpu'); const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling'] });
const cx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dpr }); const p = await cx.newPage(); p.setDefaultTimeout(600000);
p.on('console', m => { const t = m.text(); if (!/GPU stall|swiftshader|Automatic fallback/i.test(t)) console.log('[' + m.type() + ']', t.slice(0, 1500)); }); p.on('pageerror', e => console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')));
const t0 = Date.now(); await p.goto(`http://127.0.0.1:${port}/${page}`); 
try { const src = fs.existsSync(code) ? fs.readFileSync(code, 'utf8') : code; const r = await p.evaluate(src => (async () => { return await eval('(async()=>{' + src + '})()'); })(), src);
  if (r && r.frames) { r.frames.forEach((f, i) => fs.writeFileSync(out.replace(/\.(png|jpg)$/, '_' + String(i).padStart(3, '0') + '.jpg'), Buffer.from(f.split(',')[1], 'base64'))); console.log('frames', r.frames.length); }
  else if (typeof r === 'string' && r.startsWith('data:')) fs.writeFileSync(out, Buffer.from(r.split(',')[1], 'base64')); else { if (r !== undefined) console.log('=>', typeof r === 'string' ? r : JSON.stringify(r)); if (out !== '-') await p.screenshot({ path: out, timeout: 600000 }); }
} catch (e) { console.log('ERR', e.message.slice(0, 2500)); } console.log('time', ((Date.now() - t0) / 1000).toFixed(1) + 's'); await b.close(); srv.close(); process.exit(0);
