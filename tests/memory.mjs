// node tests/memory.mjs [shoal kelp parish vents] [--seed 112] [--tier 1] [--secs 25] [--top 26] [--each] [--json out.json] [--root dir] [--report]
// What the game holds, in MB, on the real page at an iPhone's size: pictures and shapes on the card, sound that is unfolded, canvases, and what script holds itself with all
// its raw bytes. The regions are visited one after the other as in a descent, with some play in each (tests/kit/hands.js); "at rest" is after that and after a collection,
// "peak" is the most that was held at once since the region before was left. Counted, not measured: a card may round up, and neither what the browser needs for itself nor
// what lies about until it is swept up is in it (it is swept up all the time here).
// Fails when a region holds more than tests/budget.json allows (memory: rest, peak).
//   --each   names the owners of what lies on the card in every region, not only in the last
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const A = process.argv.slice(2), flag = k => A.includes('--' + k) && A.splice(A.indexOf('--' + k), 1).length > 0, opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; };
const each = flag('each'), report = flag('report'), seed = +opt('seed', 112), tier = +opt('tier', 1), secs = +opt('secs', 25), top = +opt('top', 26), out = opt('json', '');
const base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'))), want = A.length ? A : ['shoal', 'kelp', 'parish', 'vents'];
const { chromium } = createRequire(import.meta.url)('playwright');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--autoplay-policy=no-user-gesture-required', '--js-flags=--expose-gc'] });
const page = await browser.newPage({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
let bad = 0;
page.on('pageerror', e => (bad++, console.error('page error:', (e.stack || e.message).slice(0, 600))));
page.on('console', m => (m.type() === 'error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) && !/404/.test(m.text()) && (bad++, console.error(m.text().slice(0, 400))));
await page.addInitScript(COUNT);
await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
const rows = {}, limits = JSON.parse(fs.readFileSync(path.join(base, 'tests/budget.json'), 'utf8')).memory, F = x => (x < 10 ? x.toFixed(1) : x.toFixed(0)).padStart(8);
console.log('MB'.padEnd(10) + ['pictures', 'targets', 'shapes', 'sound', 'canvas', 'script', 'all', 'peak'].map(x => x.padStart(8)).join('') + '  the peak came with');
const tell = (k, m) => {
  rows[k] = m;
  console.log(k.padEnd(10) + ['tex', 'rb', 'buf', 'snd', 'can', 'js', 'all', 'peak'].map(x => F(m[x])).join('') + '  ' + ['tex', 'rb', 'buf', 'snd', 'can', 'js'].map(x => x + ' ' + m.at[x].toFixed(0)).join(', '));
  if (each) own(m);
};
const own = m => { for (const [k, n, x] of m.owners.slice(0, top)) console.log(`    ${x.toFixed(1).padStart(6)} MB in ${String(n).padStart(4)}  ${k}`); };
tell('title', await page.evaluate(BOOT, { seed, tier }));
let last;
for (const r of want) tell(r, (last = await page.evaluate(VISIT, { r, secs, seed })));
if (!each) own(last);
await browser.close();
server.close();
if (out) fs.writeFileSync(out, JSON.stringify(rows, null, 1));
if (limits && tier === 1) for (const r of want) for (const k of ['rest', 'peak']) { const v = rows[r][k === 'rest' ? 'all' : 'peak'], l = limits[k][r] || limits[k]; if (v > l) bad++, console.log(`${r}: ${v.toFixed(0)} MB ${k === 'rest' ? 'at rest' : 'at its peak'}, allowed are ${l}`); }
process.exit(bad && !report ? 1 : 0);

function COUNT() {
  const M = (window.MEM = { tex: 0, rb: 0, buf: 0, snd: 0, peak: 0, at: null, own: new Map(), can: new Set() }), P = WebGL2RenderingContext.prototype, MB = 1048576;
  const mm = window.matchMedia;
  window.matchMedia = q => (/pointer: *coarse/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm.call(window, q));
  let s = 351;
  Math.random = () => { let x = (s = (s + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const who = () => { const l = new Error().stack.split('\n').filter(x => /\/src\//.test(x) && !/core\/gl\.js/.test(x)).slice(0, 2).map(x => { const m = /at (?:new )?(?:async )?([\w.$ ]*?) ?\(?http[^)]*\/src\/([\w/]+)\.js:(\d+)/.exec(x); return m ? `${m[1] || '-'} ${m[2]}:${m[3]}` : x.trim(); }); return l.join(' < '); };
  const G2 = WebGL2RenderingContext, B = { [G2.RGBA8]: 4, [G2.SRGB8_ALPHA8]: 4, [G2.RGB8]: 3, [G2.RGBA4]: 2, [G2.RGB565]: 2, [G2.R8]: 1, [G2.RG8]: 2, [G2.R16F]: 2, [G2.RG16F]: 4, [G2.RGBA16F]: 8, [G2.R32F]: 4, [G2.RG32F]: 8, [G2.RGBA32F]: 16, [G2.R11F_G11F_B10F]: 4, [G2.RGB10_A2]: 4, [G2.DEPTH_COMPONENT16]: 2, [G2.DEPTH_COMPONENT24]: 4, [G2.DEPTH_COMPONENT32F]: 4, [G2.DEPTH24_STENCIL8]: 4, [G2.R16UI]: 2, [G2.R8UI]: 1, [G2.RGBA8UI]: 4, [G2.R32UI]: 4, [G2.RG8_SNORM]: 2, [G2.RGBA8_SNORM]: 4, [G2.R8_SNORM]: 1 };
  // compressed ones: [bytes a block, its width, its height]
  const C = { 0x9274: [8, 4, 4], 0x9275: [8, 4, 4], 0x9276: [8, 4, 4], 0x9277: [8, 4, 4], 0x9278: [16, 4, 4], 0x9279: [16, 4, 4], 0x9270: [8, 4, 4], 0x9272: [16, 4, 4] };
  [[4, 4], [5, 4], [5, 5], [6, 5], [6, 6], [8, 5], [8, 6], [8, 8], [10, 5], [10, 6], [10, 8], [10, 10], [12, 10], [12, 12]].forEach((q, i) => (C[0x93b0 + i] = C[0x93d0 + i] = [16, ...q]));
  const size = (f, w, h, d) => { const c = C[f]; if (c) return Math.ceil(w / c[1]) * Math.ceil(h / c[2]) * d * c[0]; if (!B[f]) console.error('memory: what is format ' + f.toString(16)); return w * h * d * (B[f] || 4); };
  const bound = new Map(), info = new Map(), js = () => performance.memory.usedJSHeapSize;
  M.look = () => { const t = M.now(); if (t.all > M.peak) (M.peak = t.all), (M.at = t); };
  M.canvases = () => { let n = 0; for (const r of M.can) { const c = r.deref(); c ? (n += c.width * c.height * 4) : M.can.delete(r); } return n; };
  M.now = () => { const t = { tex: M.tex / MB, rb: M.rb / MB, buf: M.buf / MB, snd: M.snd / MB, can: M.canvases() / MB, js: js() / MB }; t.all = t.tex + t.rb + t.buf + t.snd + t.can + t.js; return t; };
  const put = (o, kind, bytes) => { let q = info.get(o); if (!q) info.set(o, (q = { kind, bytes: 0, by: who() })); M[kind] += bytes - q.bytes; q.bytes = bytes; if (bytes > 65536) M.look(); }, drop = o => { const q = info.get(o); if (q) (M[q.kind] -= q.bytes), info.delete(o); };
  M.owners = () => { const by = new Map(); for (const q of info.values()) { const k = q.kind + '  ' + q.by, e = by.get(k) || by.set(k, [k, 0, 0]).get(k); e[1]++; e[2] += q.bytes / MB; } return [...by.values()].sort((a, b) => b[2] - a[2]).slice(0, 60); };
  // unfolded sounds by the pack they came from, and the long pieces by name
  M.sounds = () => {
    const by = new Map(), add = (k, b) => { const e = by.get(k) || by.set(k, [k, 0, 0]).get(k); e[1]++; e[2] += (b.length * b.numberOfChannels * 4) / MB; };
    if (typeof Snd !== 'undefined') { for (const n in Snd.buf) add('snd  takes of ' + Snd.buf[n].from, Snd.buf[n].b); for (const n in Snd.cells) if (Snd.cells[n].b) add('snd  ' + n, Snd.cells[n].b); for (const n in Snd.answers) add('snd  the answer of ' + n, Snd.answers[n].v.buffer); }
    return [...by.values()];
  };
  const on = (k, f) => { const o = P[k]; P[k] = function (...a) { const r = o.apply(this, a); f.call(this, a, r); return r; }; };
  let unit = 0;
  on('activeTexture', a => (unit = a[0]));
  on('bindTexture', a => bound.set(unit + ',' + (a[0] === G2.TEXTURE_CUBE_MAP ? 'c' : a[0]), a[1]));
  const at = t => bound.get(unit + ',' + (t === G2.TEXTURE_CUBE_MAP || (t >= 0x8515 && t <= 0x851a) ? 'c' : t));
  on('texStorage2D', ([t, n, f, w, h]) => { let b = 0; for (let i = 0; i < n; i++) b += size(f, Math.max(1, w >> i), Math.max(1, h >> i), t === G2.TEXTURE_CUBE_MAP ? 6 : 1); put(at(t), 'tex', b); });
  on('texStorage3D', ([t, n, f, w, h, d]) => { let b = 0; for (let i = 0; i < n; i++) b += size(f, Math.max(1, w >> i), Math.max(1, h >> i), t === G2.TEXTURE_3D ? Math.max(1, d >> i) : d); put(at(t), 'tex', b); });
  on('texImage2D', a => { const [t, l, f, w, h] = a; if (a.length > 6 && !l) put(at(t), 'tex', size(f, w, h, t === 0x0de1 ? 1 : 6)); });
  on('deleteTexture', a => drop(a[0]));
  let rb = null;
  on('bindRenderbuffer', a => (rb = a[1]));
  on('renderbufferStorage', ([, f, w, h]) => put(rb, 'rb', size(f, w, h, 1)));
  on('renderbufferStorageMultisample', ([, n, f, w, h]) => put(rb, 'rb', size(f, w, h, Math.max(1, n))));
  on('deleteRenderbuffer', a => drop(a[0]));
  const vb = new Map(), els = new Map();
  let vao = null;
  on('bindVertexArray', a => (vao = a[0]));
  on('bindBuffer', a => (a[0] === G2.ELEMENT_ARRAY_BUFFER ? els.set(vao, a[1]) : vb.set(a[0], a[1])));
  on('bufferData', a => put(a[0] === G2.ELEMENT_ARRAY_BUFFER ? els.get(vao) : vb.get(a[0]), 'buf', typeof a[1] === 'number' ? a[1] : a.length > 3 ? (a[4] || a[1].length - (a[3] || 0)) * (a[1].BYTES_PER_ELEMENT || 1) : a[1] ? a[1].byteLength : 0));
  on('deleteBuffer', a => drop(a[0]));
  on('deleteVertexArray', a => els.delete(a[0]));
  // sound: let go of when it is collected
  const reg = new FinalizationRegistry(b => (M.snd -= b)), hear = b => { if (b && !b.seen_) { b.seen_ = 1; const n = b.length * b.numberOfChannels * 4; M.snd += n; reg.register(b, n); M.look(); } return b; };
  const X = BaseAudioContext.prototype, dec = X.decodeAudioData, cb = X.createBuffer;
  X.decodeAudioData = function (u, ok, no) { return dec.call(this, u, ok && (b => ok(hear(b))), no).then(hear); };
  X.createBuffer = function (...a) { return hear(cb.apply(this, a)); };
  const sr = OfflineAudioContext.prototype.startRendering;
  OfflineAudioContext.prototype.startRendering = function () { return sr.call(this).then(hear); };
  const gc2 = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (k, ...a) { const c = gc2.call(this, k, ...a); if (k === '2d' && !this.seen_) { this.seen_ = 1; M.can.add(new WeakRef(this)); } return c; };
  setInterval(M.look, 20);
  setInterval(gc, 400); // what is held, not what some engine has not got round to sweep up
  M.rest = async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    // sound goes by the clock and not by the game's steps: as if he had stood about for forty seconds
    if (typeof Snd !== 'undefined' && Snd.ix) { for (const n in Snd.buf) Snd.buf[n].used -= 40; for (const n in Snd.asked) Snd.asked[n] -= 40; Snd.tidy(); }
    for (let i = 0; i < 3; i++) { gc(); await wait(60); }
    const t = M.now(), p = M.peak, a = M.at;
    M.peak = 0;
    M.look();
    return { ...t, peak: Math.max(p, t.all), at: p > t.all ? a : t, owners: [...M.sounds(), ...M.owners()].sort((x, y) => y[2] - x[2]) };
  };
}
async function BOOT(o) {
  window.FORCE_Q = o.tier;
  Opt.v.q = o.tier;
  await App.boot();
  const P = WebGL2RenderingContext.prototype;
  for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (typeof d.value === 'function' && /^(draw(?!ingBuffer|Buffers)|clear(?!Color|Depth|Stencil)|blit|copyTex|generateMipmap|fenceSync)/.test(k)) (typeof Many === 'undefined' ? gl : Many.door(k))[k] = k === 'fenceSync' ? () => null : () => {}; }
  if (caps.multi) caps.multi.multiDrawElementsWEBGL = caps.multi.multiDrawElementsInstancedWEBGL = () => {};
  gl.canvas.style.display = 'none';
  App.qmode = o.tier;
  App.ready = true;
  Input.device('touch');
  G.pause = async () => {};
  for (let i = 0; i < 60; i++) App.frame(1 / 60);
  return MEM.rest();
}
async function VISIT(o) {
  const wait = ms => new Promise(r => setTimeout(r, ms)), settle = async () => { while (Work.q.length || Work.waiting || World.jobs.size) await wait(4); };
  if (!window.HANDS) {
    window.HANDS = (0, eval)(await (await fetch('tests/kit/hands.js')).text())({ skill: 0.6, clumsy: 0.3, seed: o.seed, size: null });
    UI.start(true, 0, o.seed);
    await World.regrowing;
    for (let i = 0; i < 520; i++) G.update(1 / 60);
    await App.follow;
  }
  if (o.r === 'shoal') G.kindle(G.beacons.find(b => b.id === 'shoal.first')), await G.followCurrent();
  else if (!(await G.travel(o.r, { land: true, seed: o.seed }))) throw Error('no way to ' + o.r);
  await App.follow;
  await settle();
  for (let i = 0; i < o.secs * 60; i++) {
    HANDS.frame();
    if (G.player.hp < 40 && !G.player.dead) G.player.hp = G.player.maxHp;
    if (App.paused && !Layer.top) App.paused = false;
    if (!App.paused) App.frame(1 / 60);
    if (i % 2) await wait(0);
  }
  await settle();
  return MEM.rest();
}
