// The real game on a phone-sized touch screen, played by a script, photographed as the player sees it: picture, HUD, words and buttons.
//   node tools/play.mjs script.js [--where parish] [--size 393x852] [--safe 59,34,0] [--tier 1] [--px 260000] [--out shots/play] [--cols 4] [--each 220] [--seed 112] [--dpr 2] [--single]
// The script runs in the page after boot, with the game's own globals and these helpers:
//   step(n)            n frames of the game, no picture        run(n, every)  n frames with a picture every so many, for what lives in the picture
//   await snap('words')  a photograph of the page: they come together as one sheet (--out .jpg), or one by one with --single
//   await tap(x, y | element | 'selector')   await press(x, y) → id   await move(id, x, y)   await lift(id)     real touches, through the browser
//   await real(ms)     the page's own clock, for what waits on it        hands(o), watch(o), looks(o)   the player, the watcher and the reader of tests/kit
// --safe: the notch above, the bar below and the sides, in points. Whatever the script returns is printed.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; }, flag = k => { const i = A.indexOf('--' + k); return i >= 0 && !!A.splice(i, 1); };
const base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')));
const [width, height] = opt('size', '393x852').split('x').map(Number), safe = opt('safe', width < height ? '59,34,0' : '0,21,59').split(',').map(Number);
const where = opt('where', ''), tier = +opt('tier', 1), px = +opt('px', 260000), out = opt('out', 'shots/play'), cols = +opt('cols', width < height ? 4 : 2), each = +opt('each', width < height ? 220 : 440), seed = +opt('seed', 112), dpr = +opt('dpr', 2), single = flag('single');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const file = path.resolve(base, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(base + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return void res.writeHead(404).end();
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
try {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: dpr }), cdp = await page.context().newCDPSession(page);
  page.on('pageerror', e => { failed = 1; console.log('page error:', (e.stack || e.message).slice(0, 600)); });
  page.on('console', m => { if (/GL_INVALID|WebGL: INVALID/.test(m.text())) failed = 1; if (m.type() === 'error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) console.log('console:', m.text().slice(0, 500)); });
  await page.addInitScript(w => (window.WHERE = w), where); // for the script: a region
  await page.addInitScript(s => {
    let seed = s;
    Math.random = () => { let x = (seed = (seed + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }, seed);
  const shots = [], down = new Map(); let nid = 1;
  const touch = async type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...down].map(([id, p]) => ({ x: p[0], y: p[1], id })) });
  await page.exposeFunction('__snap', async (name, o = {}) => { shots.push([name, await page.screenshot({ timeout: 180000, type: 'jpeg', quality: 88, scale: single ? 'device' : 'css', ...(o.clip ? { clip: o.clip } : {}) })]); });
  await page.exposeFunction('__touch', async (what, id, x, y) => {
    if (what === 'down') { id = nid++; down.set(id, [x, y]); await touch('touchStart'); }
    else if (what === 'move') { down.set(id, [x, y]); await touch('touchMove'); }
    else { down.delete(id); await touch(down.size ? 'touchMove' : 'touchEnd'); }
    return id;
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
  await page.evaluate(async ({ tier, px, safe }) => {
    window.FORCE_Q = tier; Opt.v.q = tier; Snd.init = () => {}; QUALITY[tier].px = px;
    for (const [k, v] of Object.entries({ it: safe[0], ib: safe[1], il: safe[2], ir: safe[2] })) document.body.style.setProperty('--' + k, v + 'px');
    await App.boot(); App.qmode = tier; Input.device('touch');
    // (new ground sets out of the silt picture by picture: without pictures it has to be told of the time)
    window.step = (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) { G.update(dt); if (R.stepTiles) R.stepTiles(dt); } };
    window.pic = () => { if (G.mode !== 'away') R.render(G.focus || G.player.pos); };
    window.run = (n, every = 6) => { for (let i = 0; i < n; i++) { G.update(1 / 60); if (i % every === every - 1) pic(); } };
    window.real = ms => new Promise(r => setTimeout(r, ms));
    // whatever fades or slides on the page is over
    window.settle = () => { for (const a of document.getAnimations()) { const t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime)) a.finish(); } };
    window.snap = async (name, o = {}) => { for (let i = 0; i < (o.pics || 3); i++) { G.update(1 / 60); pic(); } if (!o.live) settle(); await __snap(name, o); };
    const at = (a, b) => { if (typeof a === 'number') return [a, b]; const q = (typeof a === 'string' ? document.querySelector(a) : a).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; };
    window.press = (a, b) => __touch('down', 0, ...at(a, b));
    window.move = (id, x, y) => __touch('move', id, x, y);
    window.lift = id => __touch('up', id);
    window.tap = async (a, b) => lift(await press(a, b));
  }, { tier, px, safe });
  const src = A[0] && fs.existsSync(A[0]) ? fs.readFileSync(A[0], 'utf8') : A[0] || "step(30); await snap('title');";
  // hands({ … }) is a player for this page, watch() somebody who writes down what cannot be (tests/kit)
  await page.evaluate(([h, w, l]) => { window.hands = o => (0, eval)(h)({ size: null, ...o }); window.watch = o => (0, eval)(w)(o); window.looks = o => (0, eval)(l)(o); }, ['hands', 'watch', 'looks'].map(k => fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../tests/kit/' + k + '.js'), 'utf8')));
  try { const r = await page.evaluate(`(async () => { ${src}\n })()`); if (r !== undefined) console.log(typeof r === 'string' ? r : JSON.stringify(r)); } catch (e) { failed = 1; console.log('script:', (e.stack || String(e)).slice(0, 900)); }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (single) for (const [n, b] of shots) fs.writeFileSync(`${out}_${n.replace(/\W+/g, '_')}.jpg`, b);
  else if (shots.length) {
    const p2 = await browser.newPage(), eh = Math.round(each * height / width);
    const url = await p2.evaluate(async ({ L, cols, each }) => {
      const im = await Promise.all(L.map(([n, d]) => new Promise(r => { const i = new Image(); i.onload = () => r([n, i]); i.src = d; }))), C = Math.min(cols, im.length), hs = im.map(([, i]) => Math.round(each * i.height / i.width)), h = Math.max(...hs) + 15, c = document.createElement('canvas');
      c.width = C * (each + 4); c.height = Math.ceil(im.length / C) * h; const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height); g.font = '12px sans-serif'; g.imageSmoothingQuality = 'high';
      im.forEach(([n, i], k) => { const x = k % C * (each + 4), y = Math.floor(k / C) * h; g.drawImage(i, x, y + 14, each, hs[k]); g.fillStyle = '#ff8'; g.fillText(n, x + 2, y + 11); });
      return c.toDataURL('image/jpeg', .84);
    }, { L: shots.map(([n, b]) => [n, 'data:image/jpeg;base64,' + b.toString('base64')]), cols, each, eh });
    fs.writeFileSync(out + '.jpg', Buffer.from(url.split(',')[1], 'base64'));
  }
} finally { await browser.close(); server.close(); }
process.exit(failed);
