// node tests/sound_cost.mjs [shoal kelp parish vents] [--secs 14] [--webkit] [--desk] [--heard out.json] [--against old.json] [--who]
// What sound takes from a picture in a fight, at a phone's size and with a phone's sounds. Nothing is drawn.
//   first    the first second of a fight whose creatures have only just come: ms of the page's own thread a picture, the mean, the 99th of a hundred, the most
//   then     the rest of it
//   opened   takes unfolded a second, and MB of them;  made: nodes made a second;  alive: sounds and loops, the most at once
//   thread   what the sound thread takes of a second, in ms: the same fight again, mixed as fast as the machine can
// --heard keeps the loudness of every 0.4 s and the spectrum of that fight, --against holds this one against it
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const A = process.argv.slice(2), flag = k => A.includes('--' + k) && A.splice(A.indexOf('--' + k), 1).length > 0,
  opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; };
const wk = flag('webkit'), desk = flag('desk'), who = flag('who'), report = flag('report'), secs = +opt('secs', 14), keep = opt('heard', ''), against = opt('against', '');
// limits: ms of the page's thread a picture, on average and ever
const MEAN = 0.3, MOST = 2;
const base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')));
const want = A.length ? A : ['shoal', 'kelp', 'parish', 'vents'];
const { chromium, webkit } = createRequire(wk ? '/tmp/wk/x.js' : import.meta.url)('playwright');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  // (a page that is alone gets a clock that counts in millionths)
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' });
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const args = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];
let bad = 0;
const heard = {}, old = against ? JSON.parse(fs.readFileSync(against, 'utf8')) : null, f2 = v => v.toFixed(2);
for (const region of want) {
  const row = {};
  for (const mode of ['live', 'mixed']) {
    const browser = wk ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROME, args });
    const page = await browser.newPage({ viewport: { width: 852, height: 393 }, hasTouch: !desk, isMobile: !wk && !desk, deviceScaleFactor: 3 });
    page.on('pageerror', e => (bad++, console.error(region, 'page error:', e.message)));
    page.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && (bad++, console.error(region, m.text().slice(0, 300))));
    await page.addInitScript(d => {
      window.RNG = 351;
      Math.random = () => { let x = (window.RNG = (window.RNG + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
      const m = window.matchMedia;
      window.matchMedia = q => (/pointer: coarse/.test(q) ? { matches: !d, addEventListener() {}, addListener() {} } : m.call(window, q));
    }, desk);
    await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
    if (wk && mode === 'live') await page.mouse.click(400, 200);
    try { row[mode] = await page.evaluate(COST, { region, secs, mode, who, fake: wk }); } catch (e) { bad++; console.error(region, mode, e.message.slice(0, 600)); }
    await browser.close();
  }
  const a = row.live, b = row.mixed;
  if (a) {
    console.log(`${region.padEnd(7)} first ${a.first.map(f2).join('/')}  then ${a.then.map(f2).join('/')}  opened ${f2(a.opened)}/s ${f2(a.mb)} MB  made ${a.made.toFixed(0)}/s  alive ${a.alive}+${a.held}  ctx ${a.state} ${a.rate}` + (b ? `  thread ${b.thread.toFixed(1)} ms/s` : ''));
    for (const l of a.long) console.log('   ' + l);
    if (who) for (const l of a.by) console.log('      ' + l);
    if (!report && (Math.max(a.first[0], a.then[0]) > MEAN || Math.max(a.first[2], a.then[2]) > MOST)) bad++, console.log(`   over ${MEAN} on average or ${MOST} at most`);
  }
  if (b) {
    heard[region] = b.heard;
    const o = old && old[region];
    if (o) {
      const db = x => 10 * Math.log10(x + 1e-12), n = Math.min(o.loud.length, b.heard.loud.length), d = [];
      for (let i = 0; i < n; i++) if (Math.max(o.loud[i], b.heard.loud[i]) > 1e-6) d.push(Math.abs(db(o.loud[i]) - db(b.heard.loud[i])));
      d.sort((x, y) => x - y);
      console.log(`   against before: loudness ${f2(db(b.heard.loud.reduce((x, y) => x + y)) - db(o.loud.reduce((x, y) => x + y)))} dB; each 0.4 s differs by ${f2(d[d.length >> 1])} dB usually, ${f2(d[Math.floor(d.length * 0.95)])} at the 95th; thirds of octaves: ${o.bands.map((x, i) => (db(b.heard.bands[i]) - db(x)).toFixed(1)).join(' ')}; sounds ${o.n} then, ${b.heard.n} now`);
    }
  }
}
server.close();
if (keep) fs.mkdirSync(path.dirname(path.resolve(keep)), { recursive: true }), fs.writeFileSync(keep, JSON.stringify(heard));
process.exit(bad && !report ? 1 : 0);

async function COST(o) {
  window.FORCE_Q = 1;
  Opt.v.q = 1;
  const rest = ms => new Promise(r => setTimeout(r, ms));
  const init = Snd.init;
  Snd.init = () => {};
  await App.boot();
  R.render = () => {};
  const p0 = WebGL2RenderingContext.prototype;
  for (const k of ['drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced']) gl[k] = () => {};
  const DT = 0.016, step = n => { for (let i = 0; i < n; i++) G.update(DT); };
  const settle = async () => { while (Work.q.length || Work.waiting || World.jobs.size) await rest(4); };
  step(30);
  UI.start(true, 0, 112);
  await World.regrowing;
  step(520);
  G.pause = async () => {};
  if (o.region !== G.region) { if (!(await G.travel(o.region, { seed: 351, quiet: true }))) throw Error('no way to ' + o.region); await App.follow; }
  await settle();
  step(60);
  const p = G.player, I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 };
  Input.read = () => I;
  Input.take = () => [];
  const FIGHT = { shoal: ['chorister', 'chorister', 'hermit', 'mourner', 'chorister'], kelp: ['hollow', 'hollow', 'chorister', 'chorister', 'mourner'], parish: ['mourner', 'mourner', 'chorister', 'chorister', 'hollow'], vents: ['hollow', 'chorister', 'mourner', 'chorister', 'hollow'] }[o.region],
    PLACE = [[-2.5, 4], [2.5, 4], [-1, 6], [2, 5.5], [-4, 5]], fs = [], yaw = p.yaw || 0;
  G.clearFoes();
  step(2);
  // ── the measure: whatever of sound is entered from outside, until it is left again
  let deep = 0, sum = 0, nodes = 0, bytes = 0, opened = 0, by = new Map(), all = new Map();
  const count = (f, n) => function (...a) {
    if (deep) return f.apply(this, a);
    deep++;
    const t = performance.now();
    try { return f.apply(this, a); } finally { deep--; const w = performance.now() - t; sum += w; by.set(n, (by.get(n) || 0) + w); all.set(n, (all.get(n) || 0) + w); }
  };
  const wrap = (x, on) => {
    for (const k of Object.getOwnPropertyNames(x)) {
      const d = Object.getOwnPropertyDescriptor(x, k);
      if (!d || !d.configurable || k === 'constructor' || k === 'thread') continue;
      if (d.set && d.get && on !== 'Snd') Object.defineProperty(x, k, { ...d, set: count(d.set, on + '.' + k + '=') });
      else if (typeof d.value === 'function' && d.writable && !/^class|^\*|^async/.test(Function.prototype.toString.call(d.value).slice(0, 7))) x[k] = count(d.value, on + '.' + k);
    }
  };
  if (o.mode === 'live') {
    wrap(Snd, 'Snd');
    wrap(Opus, 'Opus');
    for (const n of ['BaseAudioContext', 'AudioContext', 'OfflineAudioContext', 'AudioNode', 'AudioScheduledSourceNode', 'AudioBufferSourceNode', 'AudioParam', 'AudioBuffer', 'ConvolverNode']) if (window[n]) wrap(window[n].prototype, n);
    for (const n of ['OfflineAudioContext', 'Worker']) { const K = window[n]; window[n] = class extends K { constructor(...a) { const t = performance.now(); super(...a); if (!deep) { const w = performance.now() - t; sum += w; by.set('new ' + n, w); } } }; }
    const pm = Worker.prototype.postMessage; Worker.prototype.postMessage = count(pm, 'postMessage');
    const om = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Worker.prototype), 'onmessage') || Object.getOwnPropertyDescriptor(Worker.prototype, 'onmessage');
    if (om) Object.defineProperty(Worker.prototype, 'onmessage', { ...om, set(f) { om.set.call(this, count(f, 'onmessage')); } });
    // the pieces that sound puts in the queue of heavy work
    const un = Snd.unfold;
    Snd.unfold = function (g) { const nx = g.next.bind(g), c = count(nx, 'unfold'); return un.call(this, { next: c, throw: g.throw.bind(g), [Symbol.iterator]() { return this; } }); };
  }
  const B = (window.BaseAudioContext || AudioContext).prototype;
  for (const k of ['createGain', 'createBufferSource', 'createBiquadFilter', 'createStereoPanner']) { const f = B[k]; B[k] = function () { nodes++; return f.call(this); }; }
  const cb = B.createBuffer; B.createBuffer = function (c, n, r) { bytes += c * n * 4; return cb.call(this, c, n, r); };
  let ctx = null;
  if (o.mode === 'mixed') ctx = new OfflineAudioContext(2, Math.ceil((o.secs + 3) * 32000), 32000);
  init.call(Snd, ctx ? { ctx } : undefined);
  if (o.mode === 'live' && Snd.ctx.state !== 'running') await Promise.race([Snd.ctx.resume(), rest(500)]);
  if (o.mode === 'live' && Snd.ctx.state !== 'running') Snd.offline = 0, Object.defineProperty(Snd, 'on', { value: () => true });
  let n = 0;
  const hands = () => {
    n++;
    p.hp = 1e6;
    if (n % 45 === 0) p.press(n % 180 === 0 ? 'heavy' : 'atk');
    if (n % 210 === 100) p.press('roll');
    if (n === 200 && fs.length > 2) fs[fs.length - 1].hp = 1;
  };
  p.maxHp = p.hp = 1e6;
  const come = async () => {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const [i, id] of FIGHT.entries()) { const [x, z] = PLACE[i], sp = G.spawnFoe(id, { x: p.pos[0] + x * c + z * s, z: p.pos[2] - x * s + z * c, yaw: yaw + Math.PI, trait: false }); await sp.ready; if (sp.foe) fs.push(sp.foe); }
    for (const f of fs) { f.dormant = false; f.hp = f.maxHp = 9000; }
  };
  const turn = () => { const t0 = performance.now(); G.update(DT); Snd.update(DT); return t0; };
  const busy = () => (Opus.asked ? Opus.asked.size : 0) + (Snd.busy ? Snd.busy() : 0);
  if (o.mode === 'mixed') {
    const calm = async () => { for (let i = 0, q = 0; i < 4000 && q < 3; i++) { await rest(busy() ? 1 : 0); q = busy() ? 0 : q + 1; } };
    await Snd.ready;
    await settle();
    await calm();
    window.RNG = 77;
    let mixing = 0, at = 0, went = 0, i = 0;
    const N = Math.floor((o.secs + 3) / DT) - 2;
    await new Promise((yes, no) => {
      const next = () => { ctx.suspend(++i * DT).then(async () => {
        mixing += performance.now() - went;
        try {
          if (i === 125) await come();
          if (i > 125) hands();
          turn();
          await settle();
          await calm();
        } catch (e) { return no(e); }
        if (i < N) next();
        went = performance.now();
        ctx.resume();
      }, no); };
      next();
      went = performance.now();
      ctx.startRendering().then(b => { window.MIX = b; yes(); }, no);
    });
    const L = MIX.getChannelData(0), Q = MIX.getChannelData(1), w = 12800, loud = [], bands = [];
    let pk = 0;
    for (let k = 0; k + w <= L.length; k += w) { let s = 0; for (let j = k; j < k + w; j++) s += L[j] * L[j] + Q[j] * Q[j]; loud.push(s / w); }
    // thirds of octaves, by a filter for each
    for (let hz = 50; hz < 14000; hz *= Math.cbrt(2)) {
      const W = (2 * Math.PI * hz) / 32000, al = Math.sin(W) / 8.6, a0 = 1 + al, b0 = al / a0, a1 = (-2 * Math.cos(W)) / a0, a2 = (1 - al) / a0;
      let e = 0;
      for (const X of [L, Q]) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let j = 0; j < X.length; j++) { const y = b0 * (X[j] - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = X[j]; y2 = y1; y1 = y; e += y * y; } }
      bands.push(e / L.length);
    }
    return { thread: mixing / (o.secs + 3), heard: { loud, bands, n: nodes } };
  }
  await Snd.ready;
  // two seconds of quiet, and then they are there
  const go = async (k, f) => {
    const l = [];
    let due = performance.now();
    for (let i = 0; i < k; i++) {
      by.clear();
      sum = 0;
      const t0 = f();
      Work.turn(t0);
      due = Math.max(due + 16.7, performance.now());
      await rest(Math.max(0, due - performance.now()));
      l.push([sum, i, [...by].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, v]) => k + ' ' + v.toFixed(1)).join(', ')]);
    }
    return l;
  };
  await go(120, turn);
  await come();
  all.clear();
  let alive = 0, held = 0;
  nodes = bytes = 0;
  opened = Snd.opened;
  const f = () => { hands(); alive = Math.max(alive, Snd.live.size); held = Math.max(held, Snd.held.size); return turn(); };
  const first = await go(60, f), then = await go(Math.round(o.secs * 60), f), S = (l, s = l.map(x => x[0]).sort((x, y) => x - y)) => [s.reduce((x, y) => x + y) / s.length, s[Math.floor(s.length * 0.99)], s[s.length - 1]], T = o.secs + 1;
  return {
    first: S(first), then: S(then), opened: (Snd.opened - opened) / T, mb: bytes / 1e6 / T, made: nodes / T, alive, held, state: Snd.ctx.state, rate: Snd.ctx.sampleRate,
    long: [...first.map(x => ['first', ...x]), ...then.map(x => ['then', ...x])].sort((x, y) => y[1] - x[1]).slice(0, 5).map(x => `${x[0]} #${x[2]} ${x[1].toFixed(2)} ms: ${x[3]}`),
    by: [...all].sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, v]) => `${k} ${(v / (T * 60)).toFixed(4)}`),
  };
}
