// node tools/probe.mjs [--px 60000] [--tier 1] [--shot shots/probe.png] [--short] [--size 852x393]
// … --webkit      in WebKit, the engine of the phone's browser: on the remote machine only, which fetches it first (tools/webkit.sh)
// Runs the phone test (src/sys/probe.js) in a headless browser and prints what the phone would show. A software card: only the test itself is tested, its numbers mean nothing.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const wk = process.argv.includes('--webkit');
const { chromium, webkit } = createRequire(wk ? '/tmp/wk/x.js' : import.meta.url)('playwright');
const A = process.argv.slice(2), opt = (k, d) => (A.includes('--' + k) ? A[A.indexOf('--' + k) + 1] : d);
const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = wk ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const [width, height] = opt('size', '852x393').split('x').map(Number);
const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
let bad = false;
page.on('pageerror', e => ((bad = true), console.error('page error:', e.message)));
page.on('console', m => ((m.type() === 'error' && !/404/.test(m.text())) || /GL_INVALID|WebGL: INVALID/.test(m.text())) && ((bad = true), console.error(m.text().slice(0, 400))));
await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual&probe');
const text = await page.evaluate(async o => {
  window.FORCE_Q = o.tier;
  window.WARM = 1;
  QUALITY[o.tier].px = o.px;
  Probe.short = o.short;
  await App.boot();
  while (!Probe.ended) await new Promise(r => setTimeout(r, 200));
  return Probe.text;
}, { tier: +opt('tier', 1), px: +opt('px', 60000), short: A.includes('--short') });
console.log(text);
if (opt('shot', '')) await page.screenshot({ path: opt('shot', '') });
await browser.close();
server.close();
if (bad || /stopped:|error \d/.test(text)) process.exit(1);
