// A studio kept warm, so a turntable picture takes seconds instead of half a minute. tools/look.py talks to it and starts it when needed.
// One browser, one page per version of the renderer (src/core + studio.html), one picture at a time.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright'); const PORT = 4790;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' }; const roots = {};
const files = http.createServer((q, r) => { const [, k, ...rest] = decodeURIComponent(q.url.split('?')[0]).split('/'); const f = path.join(roots[k] || '/nowhere', rest.join('/')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'content-length': d.length, 'cache-control': 'no-store' }); r.end(d); } }); }).listen(0);
let br = null, last = Date.now(); const pages = new Map();
const key = root => { const h = crypto.createHash('sha1'); const d = root + '/src/core'; for (const f of fs.readdirSync(d).sort()) if (/\.js$/.test(f)) h.update(f).update(fs.readFileSync(d + '/' + f)); h.update(fs.readFileSync(root + '/studio.html')); return h.digest('hex').slice(0, 10); };
const launch = async () => br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-networking', '--disable-component-update', '--no-first-run'] });
async function page(root) {
  const k = key(root); let o = pages.get(k); if (o && o.n < 60) { pages.delete(k); pages.set(k, o); return o; } if (o) { await o.p.close().catch(() => { }); pages.delete(k); }
  while (pages.size >= 2) { const [k0, o0] = pages.entries().next().value; await o0.p.close().catch(() => { }); pages.delete(k0); }
  if (!br || !br.isConnected()) await launch(); const p = await br.newPage({ viewport: { width: 600, height: 600 } }); p.setDefaultTimeout(600000); roots[k] = root; o = { p, n: 0, log: [] };
  p.on('console', m => { const t = m.text(); if (!/GPU stall|swiftshader|Automatic fallback|404/i.test(t)) o.log.push('[' + m.type() + '] ' + t.slice(0, 1500)); }); p.on('pageerror', e => o.log.push('[pageerror] ' + e.message));
  await p.goto(`http://127.0.0.1:${files.address().port}/${k}/studio.html`);
  // packs are kept while their file has not changed
  await p.evaluate(() => { const P0 = pack, kept = {}; window.pack = async (n, stamp) => { stamp = window.STAMPS[n] || 0; const c = kept[n]; if (c && c.stamp === stamp) return c.o; if (c) { for (const m of Object.values(c.o)) if (m && m.free) m.free(); delete kept[n]; } const o = await P0(n); kept[n] = { o, stamp }; return o; }; });
  pages.set(k, o); return o;
}
async function run({ root, code, packs }) {
  const o = await page(root); o.n++; o.log.length = 0; const st = {}; for (const n of fs.readdirSync(root + '/build')) if (/\.bin$/.test(n)) st[n.slice(0, -4)] = fs.statSync(root + '/build/' + n).mtimeMs;
  try { const r = await o.p.evaluate(([src, st]) => { window.STAMPS = st; return eval('(async()=>{' + src + '\n})()'); }, [code, st]); return { ok: true, r, log: o.log }; } catch (e) { o.n = 99; return { ok: false, err: String(e.message).slice(0, 2500), log: o.log }; }
}
let chain = Promise.resolve();
http.createServer((q, r) => { let b = ''; q.on('data', d => b += d); q.on('end', () => { if (q.method !== 'POST') { r.end('warm'); return; } last = Date.now(); chain = chain.then(async () => { const t = Date.now(); let a; try { a = await run(JSON.parse(b)); } catch (e) { a = { ok: false, err: String(e.stack || e).slice(0, 2500), log: [] }; if (br) { await br.close().catch(() => { }); br = null; pages.clear(); } } a.time = (Date.now() - t) / 1000; r.end(JSON.stringify(a)); last = Date.now(); }); }); }).listen(PORT, '127.0.0.1');
setInterval(() => { if (Date.now() - last > 30 * 6e4) process.exit(0); }, 6e4);
