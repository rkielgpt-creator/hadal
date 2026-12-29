// node tests/page.mjs [shoal kelp …] [--upright] [--secs 5] [--report] [--shot name]
// What the page above the picture costs in a fight (docs/PERF.md, "The page"): a real browser at an iPhone's size, five foes, a thumb that walks and one that strikes.
// Nothing reaches the card, so what is left of the main thread's time is script, style, layout and paint. Chrome's own trace counts them.
//   changes   to the DOM a picture, by whom (small sheets of ui/marks.js that only move are told apart)      style, layout, paint…   how often a hundred pictures, and ms a picture      layers   that the compositor lays over the canvas
// Fails when the page changes in a steady fight (--report only prints).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const A = process.argv.slice(2), flag = k => A.includes('--' + k) && A.splice(A.indexOf('--' + k), 1).length > 0, opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; };
const up = flag('upright'), report = flag('report'), secs = +opt('secs', 5), base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'))), want = A.length ? A : ['shoal', 'kelp'];
const { chromium } = createRequire(import.meta.url)('playwright'), types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let bad = 0;
for (const region of want) {
  const page = await browser.newPage({ viewport: up ? { width: 393, height: 852 } : { width: 852, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
  page.on('pageerror', e => (bad++, console.error(region, 'page error:', e.message)));
  await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
  await page.evaluate(STAGE, region);
  const cdp = await page.context().newCDPSession(page);
  let layers = [];
  cdp.on('LayerTree.layerTreeDidChange', e => e.layers && (layers = e.layers));
  await cdp.send('DOM.enable');
  await cdp.send('LayerTree.enable');
  const events = [], over = new Promise(r => cdp.once('Tracing.tracingComplete', r));
  cdp.on('Tracing.dataCollected', e => events.push(...e.value));
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] } });
  const got = await page.evaluate(RUN, Math.round(secs * 60));
  await cdp.send('Tracing.end');
  await over;
  const sum = {};
  for (const e of events) if (e.ph === 'X' && /^(UpdateLayoutTree|Layout|PrePaint|Paint|Layerize|Commit|UpdateLayer|RasterTask|HitTest)$/.test(e.name)) { const s = (sum[e.name] ||= [0, 0]); s[0]++; s[1] += e.dur / 1000; }
  const n = got.n, big = layers.filter(l => l.drawsContent);
  console.log(`${region}: changes ${(got.dom / n).toFixed(2)} a picture, most ${got.most}, and ${(got.moved / n).toFixed(2)} small sheets moved; ${Object.entries(sum).map(([k, [c, ms]]) => `${k} ${((c / n) * 100).toFixed(0)}/100 ${(ms / n).toFixed(3)} ms`).join(', ')}; layers ${big.length}, ${(big.reduce((a, l) => a + l.width * l.height, 0) / (852 * 393)).toFixed(1)} screens`);
  console.log('  ' + Object.entries(got.who).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k} ${v}`).join('; '));
  console.log('  layers: ' + big.map(l => `${Math.round(l.width)}x${Math.round(l.height)}`).join(' '));
  if (!report && got.dom / n > 0.05) (bad++, console.log(`${region}: the page changes ${(got.dom / n).toFixed(2)} times a picture in a fight, the limit is 0.05`));
  await page.close();
}
await browser.close();
server.close();
process.exit(bad && !report ? 1 : 0);

async function STAGE(region) {
  const P = WebGL2RenderingContext.prototype, rest = ms => new Promise(r => setTimeout(r, ms)), step = n => { for (let i = 0; i < n; i++) G.update(1 / 60); };
  Snd.init = () => {};
  await App.boot();
  for (const k of ['drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced']) gl[k] = () => {};
  if (caps.multi) caps.multi.multiDrawElementsWEBGL = () => {};
  step(30);
  Input.device('touch');
  UI.start(true, 0, 112);
  await World.regrowing;
  step(520);
  G.pause = async () => {};
  if (region !== G.region) { if (!(await G.travel(region, { seed: 351, quiet: true }))) throw Error('no way to ' + region); await App.follow; }
  while (Work.q.length || Work.waiting || World.jobs.size) await rest(4);
  step(60);
  const p = G.player, yaw = p.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw), F = (window.FOES = []);
  G.clearFoes();
  step(2);
  for (const [i, [x, z]] of [[-2.5, 4], [2.5, 4], [-1, 6], [2, 5.5], [-4, 5]].entries()) {
    const sp = G.spawnFoe(['hollow', 'chorister', 'hollow', 'chorister', 'mourner'][i], { x: p.pos[0] + x * c + z * s, z: p.pos[2] - x * s + z * c, yaw: yaw + Math.PI, trait: false });
    await sp.ready;
    if (sp.foe) F.push(sp.foe);
  }
  while (Work.q.length || Work.waiting) await rest(4);
  step(60);
  for (const f of F) (f.dormant = false), (f.hp = f.maxHp = 9000);
  p.hp = p.maxHp = 150;
}
async function RUN(N) {
  const p = G.player, T = UI.el.touch, L = UI.el.sl.getBoundingClientRect(), who = {}, next = () => new Promise(r => requestAnimationFrame(r));
  const ev = (k, id, x, y, on = T) => on.dispatchEvent(new PointerEvent(k, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }));
  let moved = 0, dom = 0, most = 0, was = 0;
  const x0 = L.x + L.width / 2, y0 = L.y + L.height / 2, atk = T.querySelector('.atk'), B = atk.getBoundingClientRect(), q = [B.x + 9, B.y + 9];
  // a second of it first: whatever the start of a fight changes is not a steady fight
  ev('pointerdown', 1, x0, y0);
  const turn = async i => {
    await next();
    ev('pointermove', 1, x0 + 30 * Math.sin(i / 9), y0 - 25 * Math.cos(i / 13));
    ev('pointermove', 1, x0 + 31 * Math.sin(i / 9), y0 - 26 * Math.cos(i / 13));
    if (i % 45 === 0) ev('pointerdown', 2, ...q, atk);
    if (i % 45 === 8) ev('pointerup', 2, ...q, atk);
    p.hp = Math.max(60, p.hp);
    G.update(1 / 60);
    R.render(G.focus || p.pos);
  };
  for (let i = 0; i < 60; i++) await turn(i);
  const mo = new MutationObserver(l => { for (const m of l) { if (m.target.parentElement && /^(plates|glow)$/.test(m.target.parentElement.id)) { moved++; continue; } dom++; const t = m.target.nodeType === 1 ? m.target : m.target.parentElement, k = (t.id ? '#' + t.id : (t.parentElement.id || t.parentElement.className) + '>' + t.nodeName + '.' + (t.getAttribute('class') || '')) + ' ' + (m.attributeName || m.type); who[k] = (who[k] || 0) + 1; } });
  mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  for (let i = 60; i < N + 60; i++) { await turn(i); most = Math.max(most, dom - was); was = dom; }
  await next();
  mo.disconnect();
  return { n: N, dom, most, who, moved };
}
