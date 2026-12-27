// a browser with the game in it that stays up. node lab.mjs PORT; then: curl -s localhost:PORT/run -d /path/script.mjs
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/')('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const base = process.env.ROOT || '/home/user/hadal', PORT = +process.argv[2] || 9333;
const srv = http.createServer((q, r) => { const f = path.join(base, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return r.writeHead(404).end(); r.setHeader('Cache-Control', 'no-store'); r.setHeader('Content-Type', { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, r));
let b, p, logs = [];
async function boot() {
  if (b) await b.close();
  b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  p = await b.newPage({ viewport: { width: 852, height: 393 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => logs.push('PAGE ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
  p.on('console', m => (m.type() === 'error' || m.text().startsWith('LAB')) && logs.push(m.text().slice(0, 600)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/dev.html?manual`);
  await p.evaluate(async () => { Opt.v.q = 1; window.FORCE_Q = 1; Snd.init = () => {}; await App.boot(); window.stepFrame = n => { for (let i = 0; i < n; i++) G.update(1 / 60); }; G.pause = async () => {}; window.STRICT = true; });
}
await boot();
const shot = async (n, o = {}) => { await p.evaluate(() => R.render(G.focus || G.player.pos)); await p.screenshot({ path: n.startsWith('/') ? n : `/tmp/brk/out/${n}.png`, ...o }); };
http.createServer(async (q, r) => {
  let body = ''; for await (const c of q) body += c;
  logs = [];
  try {
    if (q.url === '/reboot') { await boot(); return r.end('up\n'); }
    if (q.url === '/stop') { r.end('bye\n'); await b.close(); process.exit(0); }
    const [file, ...args] = body.trim().split(' ');
    const fn = (await import(pathToFileURL(file).href + '?t=' + Date.now())).default;
    const out = await fn({ p, shot, ev: (f, a) => p.evaluate(f, a), args, log: s => logs.push(s) });
    r.end((out === undefined ? '' : typeof out === 'string' ? out : JSON.stringify(out)) + '\n' + logs.join('\n') + '\n');
  } catch (e) { r.end('FAILED ' + (e.stack || e).toString().slice(0, 1500) + '\n' + logs.join('\n') + '\n'); }
}).listen(PORT);
console.log('lab on', PORT);
setTimeout(() => process.exit(0), 3 * 3600e3);
