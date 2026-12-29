// node tests/carnage.mjs [--kills 200] [--tier 1] [--seed 112] [--near 4] [--report] [--json out.json] [--lists] [--census] [--draw] [--webkit] [--eval file.js] [--root dir]
// Kill after kill on one spot: what grows? The real game in a headless browser at an iPhone's size. Every kind of creature in turn, the blade, the lantern's fire,
// burning oil, limbs off. A line every fifteen seconds of play:
//   kills            so far
//   upd, draw        script ms a picture: the median and the most (update; drawing)
//   draws calls KB   of a picture, as they reach the card; passes; thousands of triangles
//   buf tex vao      buffers, textures and layouts alive, and the MB the buffers hold
//   heap             MB of script memory after a collection (Chrome)
//   lying            what the fight has left: the dead that are still creatures / frozen bodies / pieces that are bodies with physics / pieces at rest / flames
// and under the table every list of the engine that grew, with --census every class of which more are alive at the end (Chrome; four minutes more), and the long
// pictures of script by the part that took most of each. Nothing is rasterised (--draw does, and is ten times slower), so 200 kills take a few minutes.
// It FAILS when anything after the last kill is more than a tenth above what it was after ten: a picture must cost the same however much has happened.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const A = process.argv.slice(2), flag = k => A.includes('--' + k) && A.splice(A.indexOf('--' + k), 1).length > 0, opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; };
const wk = flag('webkit'), report = flag('report'), census_ = flag('census'), lists = flag('lists'), draw = flag('draw'), kills = +opt('kills', 200), tier = +opt('tier', 1), seed = +opt('seed', 112), near = +opt('near', 4), out = opt('json', ''), evalFile = opt('eval', '');
const base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')));
// every name a script of the game declares at its top: the lists hang on those
const names = new Set();
for (const s of JSON.parse(fs.readFileSync(path.join(base, 'src/manifest.json'), 'utf8')).scripts) {
  let open = false;
  for (const l of fs.readFileSync(path.join(base, 'src', s + '.js'), 'utf8').split('\n')) {
    const m = /^(?:const|let|var|class)\s+([A-Za-z_$][\w$]*)/.exec(l), c = open && /^  ([A-Za-z_$][\w$]*) = /.exec(l);
    if (m) names.add(m[1]); else if (c) names.add(c[1]);
    if (m || c) open = /,\s*(\/\/.*)?$/.test(l); else if (!/^\s/.test(l)) open = false;
  }
}
const { chromium, webkit } = createRequire(wk ? '/tmp/wk/x.js' : import.meta.url)('playwright');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = wk ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
let bad = 0;
const page = await browser.newPage({ viewport: { width: 852, height: 393 }, hasTouch: !wk, isMobile: !wk, deviceScaleFactor: draw ? 1 : 3 });
page.on('pageerror', e => (bad++, console.error('page error:', (e.stack || e.message).slice(0, 500))));
page.on('console', m => (m.type() === 'error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) && !/404/.test(m.text()) && (bad++, console.error(m.text().slice(0, 400))));
await page.exposeFunction('tell', s => console.log(s));
// how many things of every class of the game are alive (Chrome): asked twice, after ten kills and at the end
const censuses = [], cdp = wk ? null : await page.context().newCDPSession(page);
await page.exposeFunction('census', async () => {
  if (!cdp || !census_) return;
  const C = {};
  for (const n of names) {
    try {
      const { result: pr } = await cdp.send('Runtime.evaluate', { expression: `(()=>{try{const c=(0,eval)(${JSON.stringify(n)});return typeof c==='function'&&/^class/.test(Function.prototype.toString.call(c))?c.prototype:null}catch(e){return null}})()`, objectGroup: 'census' });
      if (!pr.objectId) continue;
      const { objects } = await cdp.send('Runtime.queryObjects', { prototypeObjectId: pr.objectId, objectGroup: 'census' });
      const { result } = await cdp.send('Runtime.callFunctionOn', { objectId: objects.objectId, functionDeclaration: 'function(){return this.length}', returnByValue: true });
      C[n] = result.value;
    } catch (e) {}
  }
  await cdp.send('Runtime.releaseObjectGroup', { objectGroup: 'census' });
  censuses.push(C);
});
await page.addInitScript(s => {
  Math.random = () => { let x = (s = (s + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}, 351);
await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
const R = await page.evaluate(CARNAGE, { kills, tier, seed, near, draw, names: [...names], hands: fs.readFileSync(path.join(base, 'tests/kit/hands.js'), 'utf8'), code: evalFile ? fs.readFileSync(evalFile, 'utf8') : '' }).catch(e => (bad++, console.error(String(e.stack || e).slice(0, 900)), null));
await browser.close();
server.close();
if (!R) process.exit(1);
if (out) fs.writeFileSync(out, JSON.stringify(R, null, 1));
// what counts: the lines of the minute after ten kills against those of the last minute
const L = R.lines, i0 = Math.max(0, L.findIndex(l => l.kills >= 10)), A0 = L.slice(i0, i0 + 4), A1 = L.slice(-4), mean = (a, f) => a.reduce((s, l) => s + (f(l) || 0), 0) / a.length;
const over = [];
// (a count of a few things may be one or two more by chance, a millisecond a tenth)
const hold = (name, f, slack) => { const a = mean(A0, f), b = mean(A1, f); if (b > a * 1.1 + slack) over.push(`${name}: ${a < 100 ? a.toFixed(1) : Math.round(a)} after ten kills, ${b < 100 ? b.toFixed(1) : Math.round(b)} after ${L[L.length - 1].kills}`); };
for (const [k, s] of [['upd', 0.25], ['draw', 0.25], ['draws', 2], ['calls', 12], ['KB', 6], ['passes', 0.3], ['tris', 3], ['heap', 4], ['bufMB', 0.5], ['dead', 1], ['bodies', 0.5], ['flames', 1]]) hold(k, l => l[k], s);
for (const k of Object.keys(L[L.length - 1].alive)) hold('alive ' + k, l => l.alive[k], 2);
const grew = [];
for (const k of new Set(L.flatMap(l => Object.keys(l.sizes)))) { const a = mean(A0, l => l.sizes[k]), b = mean(A1, l => l.sizes[k]); if (b > a * 1.1 + 2) { grew.push([k, a, b]); if (!R.ours.some(o => k.startsWith(o))) over.push(`list ${k}: ${a.toFixed(1)} after ten kills, ${b.toFixed(1)} after ${L[L.length - 1].kills}`); } }
console.log(lists || grew.length ? '\nlists that grew (the mean of a minute after ten kills -> of the last minute)' : '\nno list grew');
for (const [k, a, b] of grew.sort((x, y) => y[2] - y[1] - (x[2] - x[1])).slice(0, lists ? 400 : 24)) console.log(`  ${k}  ${a.toFixed(1)} -> ${b.toFixed(1)}`);
if (censuses.length > 1) {
  const [c0, c1] = [censuses[0], censuses[censuses.length - 1]], more = Object.keys(c1).filter(k => c1[k] > (c0[k] || 0) * 1.1 + 2).sort((a, b) => c1[b] - (c0[b] || 0) - (c1[a] - (c0[a] || 0)));
  console.log(more.length ? '\nalive of each class, after ten kills -> at the end (those that grew)' : '\nno class has more alive at the end than after ten kills');
  for (const k of more.slice(0, 30)) console.log(`  ${k}  ${c0[k] || 0} -> ${c1[k]}`);
  for (const k of more) over.push(`alive of class ${k}: ${c0[k] || 0} after ten kills, ${c1[k]} at the end`);
}
const LG = Object.entries(R.long).sort((a, b) => b[1][1] - a[1][1]);
if (LG.length) console.log('\npictures whose update took over 8 ms, by the part that took most of each: how many, ms on average, the longest\n' + LG.map(([k, v]) => `  ${k}  ${v[0]}  ${(v[1] / v[0]).toFixed(1)}  ${v[2].toFixed(1)}`).join('\n'));
const AS = Object.entries(R.asked);
if (AS.length) console.log('\ncalls that wait for the card\'s answer in play: how many, ms each on average, the longest (here; a phone waits for its own card)\n' + AS.map(([k, v]) => `  ${k}  ${v[0]}  ${(v[1] / v[0]).toFixed(2)}  ${v[2].toFixed(1)}`).join('\n'));
console.log('\nscript by part, ms a picture on average / the most: ' + R.parts.map(q => `${q[0]} ${q[1].toFixed(2)}/${q[2].toFixed(0)}`).join(' · '));
if (R.skipped.length) console.log('not there to be killed: ' + R.skipped.join(' '));
if (R.eval !== undefined) console.log(typeof R.eval === 'string' ? R.eval : JSON.stringify(R.eval));
console.log(over.length ? '\nGROWS WITH THE CARNAGE:\n  ' + over.join('\n  ') : '\nflat: nothing is more than a tenth above what it was after ten kills');
process.exit((over.length || bad) && !report ? 1 : 0);

async function CARNAGE(o) {
  window.FORCE_Q = o.tier;
  Opt.v.q = o.tier;
  Opt.v.shake = 0;
  Snd.init = () => {};
  // everything that reaches the card is counted where it leaves (core/many.js keeps what it takes from here behind its guards)
  const P = WebGL2RenderingContext.prototype, N = { calls: 0, draws: 0, sent: 0, passes: 0 }, alive = {}, bytes = new Map(), bound = {};
  let dumb = null, fb = null, drawn = true, bufB = 0; // (null: before the game stands)
  const ASK = /^(get(?!Extension|Uniform|Attrib|ContextAttributes)|is(?!Context)|check|clientWait|finish|readPixels)/, asked = {};
  const count = (k, real, a, self) => {
    N.calls++;
    if (dumb !== null && ASK.test(k) && !(k === 'readPixels' && bound[35051])) { const t = performance.now(), r = real.apply(self, a), d = performance.now() - t, q = (asked[k] = asked[k] || [0, 0, 0]); q[0]++; q[1] += d; q[2] = Math.max(q[2], d); return r; }
    if (/^(draw(?!Buffers)|multiDraw)/.test(k)) { N.draws++; if (!drawn) (drawn = true), N.passes++; if (dumb) return; }
    else if (k === 'bindFramebuffer') { if (a[0] !== 36008 && a[1] !== fb) (fb = a[1]), (drawn = false); }
    else if (k === 'bindBuffer') bound[a[0]] = a[1];
    else if (k === 'bufferData') { const b = typeof a[1] === 'number' ? a[1] : a[4] ? a[4] * a[1].BYTES_PER_ELEMENT : a[1] ? a[1].byteLength : 0, q = bound[a[0]]; if (typeof a[1] !== 'number') N.sent += b; if (q) (bufB += b - (bytes.get(q) || 0)), bytes.set(q, b); }
    else if (k === 'bufferSubData') N.sent += a[4] ? a[4] * a[2].BYTES_PER_ELEMENT : a[2].byteLength;
    else if (k === 'texSubImage2D' && a.length > 8) N.sent += a[4] * a[5] * (a[7] === 5126 ? 4 : a[7] === 5131 ? 2 : 1) * (a[6] === 6408 ? 4 : a[6] === 33319 ? 2 : 1);
    else if (k === 'texSubImage3D') N.sent += a[5] * a[6] * a[7] * (a[8] === 6408 ? 4 : 1);
    else if (/^delete/.test(k)) { const q = a[0], n = k.slice(6); if (q && !q.gone_) { q.gone_ = 1; alive[n]--; if (bytes.has(q)) (bufB -= bytes.get(q)), bytes.delete(q); } }
    else if (/^create/.test(k)) { const r = real.apply(self, a), n = k.slice(6); if (r) alive[n] = (alive[n] || 0) + 1; return r; }
    else if (dumb && /^(clear|clearBuffer\w+|blitFramebuffer|generateMipmap)$/.test(k)) return;
    return real.apply(self, a);
  };
  for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (d && typeof d.value === 'function' && k !== 'constructor') { const real = d.value; P[k] = function (...a) { return count(k, real, a, this); }; } }
  await App.boot();
  if (caps.multi) for (const k of ['multiDrawElementsWEBGL', 'multiDrawElementsInstancedWEBGL', 'multiDrawArraysWEBGL', 'multiDrawArraysInstancedWEBGL']) { const real = caps.multi[k]; if (real) caps.multi[k] = function (...a) { return count(k, real, a, caps.multi); }; }
  App.qmode = o.tier;
  const step = n => { for (let i = 0; i < n; i++) G.update(1 / 60); }, rest = ms => new Promise(r => setTimeout(r, ms));
  step(30);
  UI.start(true, 0, o.seed);
  await World.regrowing;
  step(520);
  await App.follow;
  G.pause = async () => {};
  while (G.cine) { G.cine.end(); G.cine = null; }
  while (Work.q.length || Work.waiting || World.jobs.size) await rest(4);
  step(60);
  R.render(G.focus || G.player.pos);
  Mesh.tris = 0;
  dumb = !o.draw;
  // the lists: every array, Map and Set that hangs on a name of the game, down to the third step
  const get = n => { try { return (0, eval)(n); } catch (e) { return undefined; } }, roots = o.names.map(n => [n, get(n)]).filter(x => x[1] && (typeof x[1] === 'object' || typeof x[1] === 'function'));
  const plain = v => v && typeof v === 'object' && !ArrayBuffer.isView(v) && !(v instanceof ArrayBuffer) && !(v instanceof Node) && !(v instanceof Promise) && !/^WebGL|^Audio|Node$/.test(v.constructor ? v.constructor.name : '');
  const sizes = () => {
    const S = {}, seen = new Set();
    const walk = (v, name, d) => {
      if (!plain(v) && typeof v !== 'function') return;
      if (seen.has(v)) return;
      seen.add(v);
      if (Array.isArray(v)) { if (v.length) S[name] = v.length; return; }
      if (v instanceof Map || v instanceof Set) { if (v.size) S[name] = v.size; return; }
      // (only what the name itself holds, and plain tables under it: a creature somebody points at is not a list of the engine)
      if (d >= 3 || (d && Object.getPrototypeOf(v) !== Object.prototype)) return;
      let n = 0, keys;
      try { keys = Object.keys(v); } catch (e) { return; }
      if (d && keys.length > 24) S[name + '{}'] = keys.length; // (something kept by name)
      for (const k of keys) { if (++n > 400) break; let w; try { w = v[k]; } catch (e) { continue; } if (w && typeof w === 'object') walk(w, name + '.' + k, d + 1); }
    };
    for (const [n, v] of roots) walk(v, n, 0);
    // what lies in tables of a fixed length
    let chips = 0;
    for (let i = 0; i < Chip.t.length; i++) if (Chip.t[i] > 0) chips++;
    S['chips in use'] = chips;
    S['wounds on the living and the dead'] = G.foes.reduce((s, f) => s + (f.hides || []).reduce((t, h) => t + h.w.filter(w => w.on).length, 0), 0);
    return S;
  };
  const p = G.player, home = p.pos.slice(), H = (0, eval)(o.hands)({ skill: 0.95, clumsy: 0, seed: o.seed, size: null });
  H.road = h => (Math.hypot(h.pos[0] - home[0], h.pos[2] - home[2]) > 1.2 ? { to: home } : { yaw: h.yaw, mag: 0 });
  const kinds = Bestiary.where(d => !(d.tags || []).includes('keeper')).map(d => d.id);
  const skipped = [], mine = [];
  let killed = 0, spawned = 0, turn = 0, waiting = null;
  Bus.on('kill', () => killed++);
  const live = () => mine.filter(s => !s.f.dead && !s.f.gone);
  const blow = (f, heavy) => { const c = f.core(), d = vnorm([c[0] - p.pos[0], 0, c[2] - p.pos[2]]); f.hurt(heavy ? 500 : 6, 30, { p: c, dir: d, swing: [d[2], -0.3, -d[0]], heavy, by: p, move: heavy ? 'H1' : 'L1' }); };
  const second = async t => {
    // whoever is gone gives his place back
    for (let i = mine.length - 1; i >= 0; i--) { const s = mine[i]; if (s.f.gone) { G.removeFoe(s); mine.splice(i, 1); } }
    if (!waiting && live().length < o.near && kinds.length) {
      const id = kinds[turn++ % kinds.length], a = spawned * 2.4, s = G.spawnFoe(id, { x: home[0] + 3.2 * Math.sin(a), z: home[2] + 3.2 * Math.cos(a), yaw: a + Math.PI, trait: false, guest: true });
      waiting = s;
      const t0 = performance.now();
      s.ready.then(f => { waiting = null; if (f || s.foe) { s.f = f || s.foe; mine.push(s); spawned++; s.born = G.time; } else { G.removeFoe(s); } });
      // (its pack may have to come first)
      while (waiting === s && performance.now() - t0 < 6000) { await rest(8); if (!s.foe) G.serve(); }
      if (waiting === s) { waiting = null; skipped.push(id); kinds.splice(kinds.indexOf(id), 1); G.removeFoe(s); }
    }
    for (const s of live()) {
      const f = s.f, age = G.time - s.born;
      f.dormant = false;
      // a limb off one in three, while it lives
      if (age > 2.5 && !s.cut && spawned % 3 === 0) { s.cut = 1; try { const parts = (Wounds.facts(f).parts || []).filter(q => q.only !== 'dead' && !(f.lost && f.lost[q.id])); if (parts.length) Wounds.sever(f, parts[spawned % parts.length].id); } catch (e) { tell('sever: ' + e.message); } }
      if (age > 5) f.hp = Math.min(f.hp, 1);
      // out of the blade's reach for too long: the same blow, laid on by hand
      if (age > 9) blow(f, s.id.length % 2 === 0);
    }
    // oil spilt and set alight, as when a cask bursts beside a fight
    if (t % 20 === 7) { const a = t * 1.7; Stains.pool(home[0] + 2 * Math.sin(a), home[2] + 2 * Math.cos(a), 0.5, 'oil', 30); }
    if (t % 20 === 9) G.flarePulse([home[0], home[1] + 1, home[2]], 3);
  };
  const lines = [], med = a => a.sort((x, y) => x - y)[a.length >> 1], f1 = x => (x < 10 ? x.toFixed(1) : String(Math.round(x)));
  const ours = ['G.spots', 'G.fell']; // (the test's own doing)
  tell('kills | upd ms: median most, pictures over 8 ms | draw ms: median most | draws calls KB passes ktris | buf tex vao bufMB | heap MB | dead frozen pieces(resting) flames | stains pools');
  let t = 0, more = 4, counted = 0;
  // the long pictures of script, and the part of each that took the most of it (sys/perf.js)
  const long = {}, LONG = 8;
  Perf.listen(1);
  // (the parts the game names are wide: these are named more closely, here only)
  for (const n of ['Wounds.ready', 'Wounds.watch', 'Wounds.update', 'Cuts.step', 'Soon.step', 'GoreHero.step', 'Passing.step', 'Fire.step', 'Stains.flush', 'Wounds.spent', 'Tissue.step', 'Debris.step', 'Spill.step', 'Stains.step', 'G.onKill', 'G.serve', 'G.clearFoe', 'Impact.step', 'Soak.step', 'Stuck.step', 'Lying.look', 'Stains.floor', 'Stains.stamp', 'Stains.flow', 'Stains.settle', 'Stains.small', 'Stains.dry', 'Stains.look', 'Stains.lay', 'Stains.laid', 'Hew.take', 'Gash.pack', 'Section.paint', 'Tissue.lay', 'Gore.send']) {
    const [a, b] = n.split('.'), O = get(a), f = O && O[b];
    if (typeof f === 'function') O[b] = function (...x) { Perf.mark(n); try { return f.apply(this, x); } finally { Perf.end(); } };
  }
  while (more > 0 && lines.length < 80) {
    const U = [], D = [];
    N.calls = N.draws = N.sent = N.passes = 0;
    let tris = 0, pics = 0, nLong = 0;
    for (let i = 0; i < 900; i++) {
      if (i % 60 === 0) await second(t++);
      p.hp = p.maxHp;
      H.frame();
      Perf.turn();
      let a = performance.now();
      G.update(1 / 60);
      let b = performance.now();
      U.push(b - a);
      if (b - a > LONG) { let k = 0; for (let j = 1; j < Perf.names.length; j++) if (Perf.ms[j] > Perf.ms[k]) k = j; const n = Perf.names[k] || '?', q = (long[n] = long[n] || [0, 0, 0]); q[0]++; q[1] += b - a; q[2] = Math.max(q[2], b - a); nLong++; }
      if (o.draw ? i % 6 === 5 : true) { a = performance.now(); R.render(G.focus || p.pos); D.push(performance.now() - a); tris += Mesh.tris; Mesh.tris = 0; pics++; }
    }
    await rest(0);
    if (window.gc) gc();
    const S = sizes(), Fz = typeof Frozen !== 'undefined' ? Frozen : null, pcs = Debris.pieces;
    const l = { kills: killed, t: t, upd: med(U), updMost: Math.max(...U), draw: med(D), drawMost: Math.max(...D), draws: N.draws / pics, calls: N.calls / pics, KB: N.sent / pics / 1024, passes: N.passes / pics, tris: tris / pics / 1000, alive: { ...alive }, bufMB: bufB / 1e6, heap: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0,
      long: nLong, dead: G.foes.filter(f => f.dead).length, bodies: Fz && Fz.count ? Fz.count('body') : 0, pieces: pcs.length, resting: pcs.filter(q => q.rest > 0.4).length + (Fz && Fz.count ? Fz.count('piece') : 0), flames: Fire.l.length, sizes: S };
    lines.push(l);
    tell(`${String(l.kills).padStart(5)} | ${f1(l.upd)} ${f1(l.updMost)} ${l.long} | ${f1(l.draw)} ${f1(l.drawMost)} | ${Math.round(l.draws)} ${Math.round(l.calls)} ${Math.round(l.KB)} ${f1(l.passes)} ${Math.round(l.tris)} | ${alive.Buffer} ${alive.Texture} ${alive.VertexArray} ${f1(l.bufMB)} | ${Math.round(l.heap)} | ${l.dead} ${l.bodies} ${l.pieces}(${l.resting}) ${l.flames} | ${Stains.n} ${Stains.pools.length}`);
    if (killed >= o.kills) more--;
    if ((!counted && killed >= 10) || (more === 0 && counted < 2)) { counted = (counted || 0) + 1; await census(); }
  }
  let ev;
  if (o.code) ev = await (0, eval)('(async()=>{' + o.code + '\n})()');
  return { lines, skipped, ours, long, asked, parts: Perf.take().slice(0, 28), eval: ev };
}
