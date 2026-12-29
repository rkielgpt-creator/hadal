// node tests/soak.mjs [shoal kelp parish vents] [--mins 2.5] [--seed 112] [--tier 1] [--limit 8] [--prof] [--top 14] [--json out.json] [--root dir] [--report]
// Minutes of play on end: somebody with thumbs (tests/kit/hands.js) runs, fights, kills, loses his way and finds it, on the real page at an iPhone's size, one picture
// for every turn of the screen. Every picture's script is timed: the frame itself and whatever ran between it and the one before (work in small pieces, letters from the
// workers, timers). What is drawn is left out, what is sent to the card is not. Fails when a picture takes longer than --limit ms on the usual machine.
//   --prof    names what was in the long pictures: for the worst of them the heaviest way down, then every function by the time it took in long pictures beyond its usual
//   --under 'hurt wounds,split carve'   for each of these functions, what it does with its time in the pictures in which it takes more than 3 ms
//   --heap    afterwards a third of a minute more in which it is written down who makes the garbage: KB a picture by function, with those who called it (Chrome only)
//   --arrays  counts the typed arrays that are made in play, which the garbage above does not know of, and names the lines that make most of them
//   --work    a line for every ten seconds: script, what of it was work in small pieces (Work) and how much is still waiting, what was sent to the card, what lives; and at the
//             end which jobs it was. --breath: every two minutes he reads something for five seconds (the queue runs empty)
//   --webkit  in WebKit instead, the iPhone's own engine (far -t 25 ". tools/webkit.sh; node tests/soak.mjs kelp --webkit --prof"): its collector and its compilers. It does not say how
//             much garbage there was; what no sample was taken in, the engine kept for itself (it collects, or puts new code in place)
// Several regions run one after the other on one machine; better a machine for each: for r in shoal kelp parish vents; do far -t 12 "node tests/soak.mjs $r --prof" & done
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const A = process.argv.slice(2), flag = k => A.includes('--' + k) && A.splice(A.indexOf('--' + k), 1).length > 0, opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; };
const work = flag('work'), breath = flag('breath'), wk = flag('webkit'), prof = flag('prof'), heap = flag('heap') && !wk, arrays = flag('arrays'), under = opt('under', '').split(',').filter(Boolean).map(x => [x, new RegExp('>' + x.replace(/ (\w+)$/, ' (\\S*/)?$1:'))]), report = flag('report'), mins = +opt('mins', 2.5), seed = +opt('seed', 112), tier = +opt('tier', 1), limit = +opt('limit', 8), top = +opt('top', 14), out = opt('json', ''), every = +opt('us', 250);
const base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'))), want = A.length ? A : ['shoal', 'kelp', 'parish', 'vents'], PACE = 7.5;
const { chromium, webkit } = createRequire(wk ? '/tmp/wk/x.js' : import.meta.url)('playwright');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  // a page of its own is given a finer clock
  r.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  r.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = wk ? await webkit.launch({ env: { ...process.env, JSC_sampleInterval: String(every) } }) : await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--autoplay-policy=no-user-gesture-required', '--js-flags=--expose-gc'] });
let bad = 0, collected = [];
const all = {}, sweeps = {};
for (const region of want) {
  const page = await browser.newPage({ viewport: { width: 852, height: 393 }, hasTouch: !wk, isMobile: !wk, deviceScaleFactor: 3 });
  page.on('pageerror', e => (bad++, console.error(region, 'page error:', (e.stack || e.message).slice(0, 600))));
  page.on('console', m => (m.type() === 'error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) && !/404/.test(m.text()) && !(wk && /WebGL/.test(m.text())) && (bad++, console.error(region, m.text().slice(0, 400))));
  if (wk) await page.addInitScript(NO_CARD);
  await page.addInitScript(() => {
    const mm = window.matchMedia; // a finger, as on a phone, wherever this runs
    window.matchMedia = q => (/pointer: *coarse/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm.call(window, q));
    let s = 351;
    Math.random = () => { let x = (s = (s + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    // whatever runs outside the frame is timed too: [from, to] of every turn of the page's own clockwork, with the promises that hang on it
    const S = (window.SOAK_SPANS = []), raf = (window.SOAK_RAF = requestAnimationFrame.bind(window));
    let deep = 0;
    const tail = (t, k) => (k ? queueMicrotask(() => tail(t, k - 1)) : (deep--, S.push([t, performance.now()])));
    const timed = (window.SOAK_TIMED = f => (typeof f !== 'function' ? f : function () { if (deep) return f.apply(this, arguments); deep++; const t = performance.now(); try { return f.apply(this, arguments); } finally { tail(t, 8); } }));
    for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame']) { const o = window[k]; window[k] = function (f, ...a) { return o.call(window, timed(f), ...a); }; }
    const W = window.Worker, on = Object.getOwnPropertyDescriptor(W.prototype, 'onmessage');
    Object.defineProperty(W.prototype, 'onmessage', { get: on.get, set(f) { on.set.call(this, timed(f)); }, configurable: true });
    const add = W.prototype.addEventListener;
    W.prototype.addEventListener = function (t, f, o) { return add.call(this, t, t === 'message' ? timed(f) : f, o); };
  });
  if (arrays)
    await page.addInitScript(() => {
      const A = (window.SOAK_ARRAYS = { on: 0, n: 0, bytes: 0, by: new Map() });
      for (const k of ['Float32Array', 'Float64Array', 'Uint8Array', 'Int8Array', 'Uint8ClampedArray', 'Uint16Array', 'Int16Array', 'Uint32Array', 'Int32Array', 'ArrayBuffer', 'DataView']) {
        const T = window[k], P = new Proxy(T, { construct(t, a, nt) {
          const r = Reflect.construct(t, a, nt === P ? t : nt);
          if (A.on) { const own = k === 'ArrayBuffer' || (k !== 'DataView' && !(a[0] instanceof ArrayBuffer)) ? r.byteLength : 0; A.n++; A.bytes += own; const at = (new Error().stack.split('\n').filter(l => /\/src\//.test(l)).slice(0, 2).map(l => l.replace(/^\s*(at )?/, '').replace(/https?:\S*\/src\//, '').replace(/\?.*$/, '')).join(' < ')), q = A.by.get(at) || A.by.set(at, [0, 0]).get(at); q[0]++; q[1] += own; }
          return r;
        } });
        window[k] = P;
      }
    });
  const cdp = wk ? null : await page.context().newCDPSession(page);
  await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
  await page.evaluate(START, { region, seed, tier, wk });
  // who was at work when: begin(), then end(from the page: when its little sums began) gives [ms on the page's clock, ms it stands for, the way down to it]
  const { begin, end } = !prof ? {} : wk ? inWebKit(page) : await inChrome(cdp);
  const F = [], usualIn = new Map(), over = new Map(), long = [], trees = {};
  let calm = 0;
  const held = wk ? [holds()] : [];
  if (arrays) await page.evaluate(() => (SOAK_ARRAYS.on = 1));
  if (work) {
    await page.evaluate(() => {
      const W = (window.SOAK_WORK = { by: {}, ms: 0, up: 0, ups: 0, buf: 0, tex: 0, vao: 0 }), { put, piece } = Work;
      Work.put = function (j) {
        j.lab ||= ((new Error().stack || '').split('\n').map(l => /(\w+)\.js[^\d]*:(\d+)/.exec(l) || /(\w+)\.js:(\d+)/.exec(l)).filter(m => m && !/^(work|soak)$/.test(m[1]))[0] || ['?', '?', 0]).slice(1, 3).join(':');
        return put.call(this, j);
      };
      Work.piece = function () {
        const j = this.q[0], t = performance.now(), r = piece.call(this), d = performance.now() - t;
        if (j) { const b = (W.by[j.lab] ||= { n: 0, ms: 0, most: 0 }); b.n++; b.ms += d; b.most = Math.max(b.most, d); W.ms += d; }
        return r;
      };
      const P = WebGL2RenderingContext.prototype, bytes = (k, f) => { const o = P[k]; gl[k] = function (...a) { W.up += f(a) || 0; W.ups++; return o.apply(this, a); }; };
      bytes('bufferData', a => (typeof a[1] === 'number' ? 0 : a[4] ? a[4] * (a[1].BYTES_PER_ELEMENT || 1) : a[1] && a[1].byteLength));
      bytes('bufferSubData', a => (a[4] ? a[4] * (a[2].BYTES_PER_ELEMENT || 1) : a[2] && a[2].byteLength));
      for (const k of ['texImage2D', 'texSubImage2D', 'texSubImage3D', 'compressedTexSubImage3D', 'compressedTexSubImage2D']) bytes(k, a => { const d = a[a.length - 1]; return d && d.byteLength ? d.byteLength : 0; });
      for (const [k, w] of [['Buffer', 'buf'], ['Texture', 'tex'], ['VertexArray', 'vao']]) for (const [q, d] of [['create', 1], ['delete', -1]]) { const o = P[q + k]; gl[q + k] = function (x) { W[w] += d; return o.call(this, x); }; }
    });
    console.log('  sec  half  95%  most | work ms a picture, waiting | sent KB a picture | + buffers textures arrays | nodes foes');
  }
  for (let done = 0; done < mins * 3600; ) {
    if (prof) await begin();
    if (prof && wk) await page.evaluate(() => window.SOAK(40)); // (to be watched makes WebKit begin with its compiled code anew)
    const n = Math.min(prof ? 900 : work ? 600 : 3600, mins * 3600 - done), got = await page.evaluate(n => window.SOAK(n), n);
    done += n;
    if (work) {
      const m = got.frames.map(q => q.spans.reduce((s, x) => s + x[1] - x[0], 0)).sort((a, b) => a - b), w = await page.evaluate(() => { const W = SOAK_WORK, r = { ...W, by: 0, q: Work.q.length, wait: Work.waiting, live: World.live.size, foes: G.foes.length }; W.ms = W.up = W.ups = 0; return r; });
      console.log(`  ${String(done / 60).padStart(4)} ${m[m.length >> 1].toFixed(1).padStart(5)} ${m[Math.floor(m.length * 0.95)].toFixed(1).padStart(5)} ${m[m.length - 1].toFixed(0).padStart(4)}  | ${(w.ms / n).toFixed(2)} ms, ${w.q}+${w.wait} | ${(w.up / n / 1024).toFixed(1)} in ${(w.ups / n).toFixed(1)} | ${w.buf} ${w.tex} ${w.vao} | ${w.live} ${w.foes}`);
      if (breath && done % 7200 === 0) console.log('  he reads for five seconds; still waiting after them: ' + (await page.evaluate(async () => { const e = performance.now() + 5000; while (performance.now() < e) await new Promise(r => setTimeout(r, 20)); SOAK_WORK.ms = 0; return Work.q.length + Work.waiting; })));
    }
    if (wk) held.push(holds());
    const pace = got.pace, f = got.frames.map(q => ({ ms: (q.spans.reduce((s, x) => s + x[1] - x[0], 0) * PACE) / Math.max(PACE * 0.7, pace), raw: q.spans.reduce((s, x) => s + x[1] - x[0], 0), pace, ...q }));
    F.push(...f);
    if (!prof) continue;
    // which picture each sample belongs to
    const iv = f.flatMap((q, i) => q.spans.map(s => [s[0], s[1], i])).sort((a, b) => a[0] - b[0]), sums = f.map(() => null);
    let k = 0;
    const samples = await end(got.sums);
    for (const c of collected) { const i = f.findIndex(q => q.spans[q.spans.length - 1][1] > c[0]); (sweeps[region] ||= []).push([c[1] - c[0], c[2], done - n + (i < 0 ? n : i)]); }
    for (const [t, w, p] of samples) {
      while (k < iv.length && iv[k][1] < t) k++;
      if (k >= iv.length) break;
      if (t < iv[k][0]) continue;
      const m = (sums[iv[k][2]] ||= { n: 0, self: new Map(), ways: new Map() }), l = p[p.length - 1];
      m.n += w;
      m.self.set(l, (m.self.get(l) || 0) + w);
      let key = '';
      for (const x of p) { key += '>' + x; m.ways.set(key, (m.ways.get(key) || 0) + w); }
    }
    for (const [i, q] of f.entries()) {
      const m = sums[i];
      if (!m) continue;
      for (const [u, re] of under) { const sub = new Map(); let all = 0; for (const [x, w] of m.ways) { const k = x.search(re); if (k < 0) continue; const y = x.slice(k); if (!/>/.test(y.slice(1))) all += w; sub.set(y, (sub.get(y) || 0) + w); } if (all > 3) { const T = (trees[u] ||= { n: 0, most: 0, w: new Map() }); T.n++; T.most = Math.max(T.most, all); for (const [y, w] of sub) T.w.set(y, (T.w.get(y) || 0) + w); } }
      if (q.ms <= limit) { calm++; for (const [x, w] of m.ways) usualIn.set(x, (usualIn.get(x) || 0) + w); continue; }
      for (const [x, w] of m.ways) over.set(x, (over.get(x) || 0) + w);
      // the heaviest way down
      const way = [];
      for (let at = '>(root)', last = 1e9; ; ) { let best = null, bw = 0; for (const [x, w] of m.ways) if (w > bw && x.startsWith(at + '>') && !x.slice(at.length + 1).includes('>')) (best = x), (bw = w); if (!best || bw < Math.max(q.raw * 0.17, 1.5)) break; way.push(best.slice(at.length + 1).replace(/ \S*\/(\w+):(\d+)$/, ' $1:$2') + ' ' + bw.toFixed(1)); at = best; last = bw; }
      if (q.raw - m.n > q.raw * 0.25) way.unshift(`(no sample in ${(q.raw - m.n).toFixed(1)})`);
      for (const c of collected) for (const v of q.spans) { const o = Math.min(v[1], c[1]) - Math.max(v[0], c[0]); if (o > 0.3) way.unshift(`(collects, ${c[2]}, ${o.toFixed(1)} of ${(c[1] - c[0]).toFixed(1)})`); }
      long.push({ ms: q.ms, raw: q.raw, n: done - n + i, say: q.say, way, self: [...m.self].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([x, w]) => x.replace(/ \S*\/(\w+):(\d+)$/, ' $1:$2') + ' ' + w.toFixed(1)) });
    }
  }
  if (work) console.log('  jobs, ms in all, pieces, longest: ' + (await page.evaluate(() => Object.entries(SOAK_WORK.by).sort((a, b) => b[1].ms - a[1].ms).slice(0, 14).map(([k, b]) => `${k} ${b.ms.toFixed(0)} ${b.n} ${b.most.toFixed(0)}`).join('; '))));
  const did = await page.evaluate(() => [JSON.stringify(window.SOAK_HANDS.did), App.err || '', G.region + '/' + G.mode]);
  const ms = F.map(q => q.ms).sort((a, b) => a - b), at = q => ms[Math.min(ms.length - 1, Math.floor(ms.length * q))], n = l => F.filter(q => q.ms > l).length, made = F.filter(q => q.made >= 0).map(q => q.made).sort((a, b) => a - b), paces = F.map(q => q.pace).sort((a, b) => a - b);
  console.log(`\n${region}: ${F.length} pictures, machine ${(paces[paces.length >> 1] / PACE).toFixed(2)}; script ms: half ${at(0.5).toFixed(1)}, 95% ${at(0.95).toFixed(1)}, 99% ${at(0.99).toFixed(1)}, 99.9% ${at(0.999).toFixed(1)}, worst ${at(1).toFixed(1)}; over ${limit}: ${n(limit)}, over 12: ${n(12)}, over 16: ${n(16)}, over 25: ${n(25)}; garbage KB a picture: half ${((made[made.length >> 1] || 0) / 1024).toFixed(0)}, mean ${(made.reduce((x, y) => x + y, 0) / (made.length || 1) / 1024).toFixed(0)}`);
  { const raw = F.map(q => q.raw).sort((a, b) => a - b); console.log(`  as this machine timed them: half ${raw[raw.length >> 1].toFixed(1)}, 99% ${raw[Math.floor(raw.length * 0.99)].toFixed(1)}; over ${limit}: ${raw.filter(x => x > limit).length}, over 16: ${raw.filter(x => x > 16).length}`); }
  console.log('  ' + did.join(' ').slice(0, 700));
  if (sweeps[region]) { const g = sweeps[region].sort((a, b) => b[0] - a[0]), full = g.filter(x => x[1] === 'full'); console.log(`  collected ${g.length} times, ${full.length} of them everything; half of them under ${g[g.length >> 1][0].toFixed(1)} ms, longest ${g.slice(0, 6).map(x => x[0].toFixed(1) + (x[1] === 'full' ? ' (all)' : '')).join(', ')} ms\n  at pictures ${g.slice().sort((a, b) => a[2] - b[2]).map(x => '#' + x[2] + (x[1] === 'full' ? ' all' : '')).join(', ').slice(0, 900)}`); }
  if (wk) console.log('  its process, MB as it went: ' + held.join(' '));
  console.log('  sounds ' + (await page.evaluate(() => `asked for ${SOAK_SOUND.plays} times, unfolded ${SOAK_SOUND.n} (${SOAK_SOUND.mb.toFixed(0)} MB); lying open ${Object.keys(Snd.buf).length}`)));
  if (did[1]) bad++;
  if (arrays) { const a = await page.evaluate(() => [SOAK_ARRAYS.n, SOAK_ARRAYS.bytes, [...SOAK_ARRAYS.by].sort((x, y) => y[1][1] + y[1][0] * 100 - x[1][1] - x[1][0] * 100).slice(0, 45)]); console.log(`  typed arrays: ${(a[0] / F.length).toFixed(1)} and ${(a[1] / 1024 / F.length).toFixed(1)} KB a picture\n` + a[2].map(([k, [n, b]]) => `    ${(b / 1024 / F.length).toFixed(2)} KB, ${(n / F.length).toFixed(2)} of them  ${k}`).join('\n')); }
  if (n(limit)) bad++;
  all[region] = { half: at(0.5), p95: at(0.95), p99: at(0.99), p999: at(0.999), worst: at(1), over: n(limit), over16: n(16), n: F.length, made: made.reduce((x, y) => x + y, 0) / made.length, long: long.sort((a, b) => b.ms - a.ms).slice(0, 60) };
  if (prof) {
    for (const l of long.slice(0, top)) console.log(`  ${l.ms.toFixed(0)} ms #${l.n}${l.say ? ' [' + l.say + ']' : ''}: ${l.way.join(' > ').slice(0, 900)}\n        self: ${l.self.join(', ').slice(0, 300)}`);
    const N = long.length;
    // as a tree: what a long picture has that others have not, in ms, with everything that comes to more than a hundredth of it
    const more = new Map([...over].map(([x, w]) => [x, w / N - (usualIn.get(x) || 0) / Math.max(1, calm)])), kids = new Map();
    for (const x of more.keys()) { const k = x.lastIndexOf('>'), u = x.slice(0, k); (kids.get(u) || kids.set(u, []).get(u)).push(x); }
    let least = (more.get('>(root)') || 0) / 70;
    const short = x => x.replace(/ (?:\S*\/)?(\w+):(\d+)$/, ' $1:$2'), tell = (x, d) => { let l = short(x.slice(x.lastIndexOf('>') + 1)), at = x, K; for (;;) { K = (kids.get(at) || []).filter(y => more.get(y) > least).sort((a, b) => more.get(b) - more.get(a)); if (K.length === 1 && more.get(K[0]) > more.get(at) * 0.85) (at = K[0]), (l += ' > ' + short(at.slice(at.lastIndexOf('>') + 1))); else break; } console.log('    ' + ' '.repeat(d) + more.get(x).toFixed(2) + ' ' + l); for (const y of K) tell(y, d + 1); };
    if (N) { console.log(`  in ${N} long pictures, ms a picture beyond the usual:`); for (const y of kids.get('>(root)') || []) if (more.get(y) > least) tell(y, 0); }
    for (const u in trees) {
      const T = trees[u];
      console.log(`  ${u}: in ${T.n} pictures more than 3 ms, at most ${T.most.toFixed(1)}; ms in each of them:`);
      more.clear(); kids.clear();
      for (const [x, w] of T.w) { more.set(x, w / T.n); const k = x.lastIndexOf('>'), v = x.slice(0, k); if (k > 0) (kids.get(v) || kids.set(v, []).get(v)).push(x); }
      const tops = [...more.keys()].filter(x => x.lastIndexOf('>') === 0);
      least = tops.reduce((a, x) => a + more.get(x), 0) / 40;
      for (const y of tops) tell(y, 0);
    }
  }
  if (heap) {
    const n = 1200;
    await cdp.send('HeapProfiler.enable');
    await cdp.send('HeapProfiler.startSampling', { samplingInterval: 8192, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
    await page.evaluate(n => window.SOAK(n), n);
    const { profile } = await cdp.send('HeapProfiler.stopSampling'), by = new Map(), name = c => (c.functionName || '(anonymous)') + (/\/src\//.test(c.url) ? ' ' + c.url.replace(/.*\/src\//, '').replace(/\.js$/, '') + ':' + (c.lineNumber + 1) : '');
    let sum = 0;
    const walk = (x, up) => { const k = name(x.callFrame), w = x.selfSize / 1024 / n; if (w) { sum += w; const q = by.get(k) || by.set(k, { w: 0, from: new Map() }).get(k), f = up.slice(0, 2).join(' < '); q.w += w; q.from.set(f, (q.from.get(f) || 0) + w); } for (const c of x.children) walk(c, [k, ...up]); };
    walk(profile.head, []);
    console.log(`  garbage, ${sum.toFixed(0)} KB a picture in ${n} more of them:\n` + [...by].sort((a, b) => b[1].w - a[1].w).slice(0, 90).map(([k, q]) => `    ${q.w.toFixed(2)}  ${k}   from ${[...q.from].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([f, w]) => w.toFixed(1) + ' ' + f).join('; ')}`).join('\n'));
  }
  await page.close();
}
await browser.close();
server.close();
if (out) fs.writeFileSync(out, JSON.stringify(all, null, 1));
process.exit(bad && !report ? 1 : 0);

// what the page's own process holds of its own, in MB
function holds() {
  let most = 0;
  for (const d of fs.readdirSync('/proc')) try { if (/^\d+$/.test(d) && /WebProcess|WebKitWebProc/.test(fs.readFileSync(`/proc/${d}/cmdline`, 'utf8'))) most = Math.max(most, +/RssAnon:\s+(\d+)/.exec(fs.readFileSync(`/proc/${d}/status`, 'utf8'))[1] / 1024); } catch {}
  return Math.round(most);
}
async function inChrome(cdp) {
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: every });
  await cdp.send('Performance.enable');
  return {
    begin: () => cdp.send('Profiler.start'),
    end: async () => {
      const { profile } = await cdp.send('Profiler.stop'), { metrics } = await cdp.send('Performance.getMetrics'), nav = metrics.find(m => m.name === 'NavigationStart').value * 1e6;
      const node = new Map(profile.nodes.map(x => [x.id, x])), up = new Map(), ways = new Map();
      for (const x of profile.nodes) for (const c of x.children || []) up.set(c, x.id);
      const name = x => { const c = node.get(x).callFrame; return (c.functionName || '(anonymous)') + (c.url ? ' ' + c.url.replace(/.*\/src\//, '').replace(/\.js$/, '') + ':' + (c.lineNumber + 1) : ''); };
      const way = id => { let w = ways.get(id); if (!w) { w = []; for (let k = id; k !== undefined; k = up.get(k)) w.unshift(name(k)); ways.set(id, w); } return w; };
      let t = profile.startTime - nav;
      return profile.samples.map((id, i) => ((t += profile.timeDeltas[i]), [t / 1000, Math.min(3000, profile.timeDeltas[i + 1] || every) / 1000, way(id)]));
    },
  };
}
function inWebKit(page) {
  const im = page._connection.toImpl(page), ses = (im.delegate || im._delegate)._session;
  let swept = [];
  ses.on('Heap.garbageCollected', e => swept.push(e.collection));
  return {
    begin: async () => { swept = []; await ses.send('Heap.enable').catch(() => 0); await ses.send('ScriptProfiler.startTracking', { includeSamples: true }); },
    end: async sums => {
      const all = new Promise(r => ses.once('ScriptProfiler.trackingComplete', r));
      await ses.send('ScriptProfiler.stopTracking');
      const L = (await all).samples.stackTraces.map(q => [q.timestamp * 1000, 0, ['(root)', ...q.stackFrames.map(c => (c.name || '(anonymous)') + (c.url && /\/src\//.test(c.url) ? ' ' + c.url.replace(/.*\/src\//, '').replace(/\.js.*$/, '') + ':' + c.line : '')).reverse()]]);
      // its clock is another one: the little sum tells how far off
      const first = [];
      let was = -1e9;
      for (const q of L) if (q[2].includes('pace')) { if (q[0] - was > 400) first.push(q[0]); was = q[0]; }
      const off = first.length === sums.length ? sums.map((t, i) => t - first[i]).sort((a, b) => a - b)[sums.length >> 1] : sums[0] - first[0];
      if (first.length !== sums.length) console.log(`(the clocks may not agree: ${first.length} sums seen of ${sums.length})`);
      collected = swept.map(c => [c.startTime * 1000 + off, c.endTime * 1000 + off, c.type]);
      return L.map((q, i) => [q[0] + off, Math.min(3, i + 1 < L.length ? L[i + 1][0] - q[0] : every / 1000), q[2]]);
    },
  };
}
// WebKit on Linux has the card's driver in the page's own process: its pictures and its compiled programs come to two gigabytes there, and beyond one and a half WebKit throws all
// of its own compiled code away twice a minute. Neither happens on an iPhone. Nothing is painted here, so the card is left out altogether: programs only know their uniforms
function NO_CARD() {
  const P = WebGL2RenderingContext.prototype, T = { float: 5126, vec2: 35664, vec3: 35665, vec4: 35666, mat4: 35676, int: 5124, bool: 35670, sampler2D: 35678, sampler2DArray: 36289, sampler2DShadow: 35682, sampler3D: 35679, samplerCube: 35680, uvec4: 36296, mat3: 35675 };
  const wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return o.apply(this, f(a)); }; }, nil = () => {};
  wrap('texStorage2D', a => [a[0], 1, a[2], 1, 1]); wrap('texStorage3D', a => [a[0], 1, a[2], 1, 1, a[5]]); wrap('renderbufferStorage', a => [a[0], a[1], 1, 1]);
  const list = p => {
    if (p.list) return p.list;
    // the lines that are left once its conditions are settled, and of the uniforms in them those that are used
    const D = {}, by = new Map(), on = [], out = [], is = x => { try { return !!(0, eval)(x.replace(/defined\s*\(?\s*(\w+)\s*\)?/g, (_, n) => (n in D ? 1 : 0)).replace(/[A-Za-z_]\w*/g, n => (/^-?\d/.test(D[n]) ? D[n] : 0))); } catch { return false; } };
    for (const l of p.s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, '').split('\n')) {
      const m = /^\s*#\s*(\w+)\s*(.*)$/.exec(l), live = on.every(x => x[0]);
      if (!m) { if (live) out.push(l); continue; }
      const [, w, r] = m;
      if (w === 'if') on.push([live && is(r), 0]), (on[on.length - 1][1] = on[on.length - 1][0]);
      else if (w === 'ifdef' || w === 'ifndef') on.push([r.trim() in D === (w === 'ifdef'), 0]), (on[on.length - 1][1] = on[on.length - 1][0]);
      else if (w === 'elif' || w === 'else') { const q = on[on.length - 1]; q[0] = !q[1] && (w === 'else' || is(r)); q[1] ||= q[0]; }
      else if (w === 'endif') on.pop();
      else if (live && w === 'define') { const q = /^(\w+)(\([^)]*\))?\s*(.*)$/.exec(r); if (!(q[1] in D)) D[q[1]] = q[3].trim(); out.push(q[3]); }
    }
    const src = out.join('\n'), words = new Map();
    for (const m of src.matchAll(/[A-Za-z_]\w*/g)) words.set(m[0], (words.get(m[0]) || 0) + 1);
    for (const m of src.matchAll(/uniform\s+(?:highp\s+|mediump\s+|lowp\s+)?(\w+)\s+([^;{]+);/g)) for (const n of m[2].split(',')) { const q = /(\w+)\s*(?:\[(.+)\])?/.exec(n); if (T[m[1]] && !by.has(q[1]) && words.get(q[1]) > 1) by.set(q[1], { name: q[1] + (q[2] ? '[0]' : ''), type: T[m[1]], size: q[2] ? (0, eval)(q[2].replace(/[A-Za-z_]\w*/g, x => D[x] || 8)) : 1 }); }
    return (p.list = [...by.values()]);
  };
  Object.assign(P, {
    createShader: () => ({ s: '' }), createProgram: () => ({ s: '' }), shaderSource: (o, s) => (o.s = s), attachShader: (p, o) => (p.s += o.s), getShaderInfoLog: () => '', getProgramInfoLog: () => '', getUniformBlockIndex: () => 0,
    getProgramParameter: (p, k) => (k === 35718 ? list(p).length : true), getShaderParameter: () => true, getActiveUniform: (p, i) => list(p)[i], getUniformLocation: () => ({}), getAttribLocation: () => 0, checkFramebufferStatus: () => 36053,
  });
  for (const k of Object.getOwnPropertyNames(P)) if (/^(uniform|compileShader|linkProgram|useProgram|validate|deleteShader|deleteProgram|detachShader|bindAttrib|texSubImage|compressedTex|generateMipmap|draw(?!ingBuffer|Buffers)|clear(?!Color|Depth|Stencil)|readPixels|blit|bufferData|bufferSubData|invalidate|flush)/.test(k)) { const d = Object.getOwnPropertyDescriptor(P, k); if (typeof d.value === 'function') P[k] = nil; }
}
async function START(o) {
  window.FORCE_Q = o.tier;
  Opt.v.q = o.tier;
  if (o.wk) { const { set } = Program.prototype; Program.prototype.set = function (k, v, y, z, w) { return v === undefined ? this : set.call(this, k, v, y, z, w); }; } // (a uniform that a real driver would have left out)
  await App.boot();
  // nothing is painted: draws, clears and copies are left out. What is sent to the card is sent
  const P = WebGL2RenderingContext.prototype;
  for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (typeof d.value === 'function' && /^(draw(?!ingBuffer|Buffers)|clear(?!Color|Depth|Stencil)|blit|generateMipmap|copyTex|fenceSync)/.test(k)) (typeof Many === 'undefined' ? gl : Many.door(k))[k] = k === 'fenceSync' ? () => null : () => {}; }
  if (caps.multi) caps.multi.multiDrawElementsWEBGL = caps.multi.multiDrawElementsInstancedWEBGL = () => {};
  gl.canvas.style.display = 'none'; // and nobody puts the empty picture together on the cores that are being timed
  App.qmode = o.tier;
  App.ready = true;
  Input.device('touch');
  G.pause = async () => {};
  if (o.wk) UI.pause = () => {}; // WebKit on Linux paints a sheet of paper on the same cores: the chart and the book are left shut
  const rest = ms => new Promise(r => setTimeout(r, ms)), settle = async () => { while (Work.q.length || Work.waiting || World.jobs.size) await rest(4); };
  const H = (window.SOAK_HANDS = (0, eval)(await (await fetch('tests/kit/hands.js')).text())({ skill: 0.6, clumsy: 0.3, seed: o.seed, size: null }));
  for (let i = 0; i < 30; i++) G.update(1 / 60);
  UI.start(true, 0, o.seed);
  await World.regrowing;
  for (let i = 0; i < 520; i++) G.update(1 / 60);
  await App.follow;
  if (o.region === 'shoal') { G.kindle(G.beacons.find(b => b.id === 'shoal.first')); await G.followCurrent(); } else if (!(await G.travel(o.region, { land: true, seed: o.seed }))) throw Error('no way to ' + o.region);
  await App.follow;
  Work.add(Stuff.ready(), 2); // (as at the title of the real game)
  { const d = Snd.decode, by = (window.SOAK_SOUND = { n: 0, mb: 0, top: {} }), name = Snd.unfold; Snd.decode = function (...a) { return d.apply(this, a).then(b => { if (b) by.n++, (by.mb += (b.length * b.numberOfChannels * 4) / 1048576); return b; }); }; const play = Snd.play_; Snd.play_ = function (n, o) { by.plays = (by.plays || 0) + 1; return play.call(this, n, o); }; }
  await settle();
  const pace = () => { const t = performance.now(), F = new Float32Array(3000); let s = 0; for (let k = 0; k < 900; k++) for (let i = 0; i < 3000; i++) { F[i] = F[i] * 0.97 + Math.sqrt(i + k) * 0.1; s += F[i] > 5 ? 1 : 0.5; } return performance.now() - t + s * 1e-12; };
  for (let i = 0; i < 4; i++) pace();
  let said = [];
  for (const e of ['kill', 'hit', 'sever', 'riposte', 'lit', 'room', 'hurt', 'break', 'kindle', 'teach', 'line', 'spill', 'load', 'region', 'death', 'rest', 'boss']) Bus.on(e, q => said.push(e + (q && q.foe && q.foe.name ? ' ' + (q.foe.name.id || q.foe.name) : '')));
  const heap = () => (performance.memory ? performance.memory.usedJSHeapSize : 0);
  window.SOAK = n => new Promise((ok, no) => {
    const frames = [], paces = [], sums = [];
    let i = 0, h0 = heap();
    SOAK_SPANS.length = 0;
    const tick = () => {
      if (App.err) return no(Error('the game stopped'));
      if (i % 120 === 60) sums.push(performance.now()), paces.push(pace());
      const h = heap();
      H.frame();
      if (G.player.hp < 40 && !G.player.dead && H.dice() < 0.995) G.player.hp = G.player.maxHp;
      if (G.mode === 'title' || G.mode === 'end') UI.start(true, 0, o.seed + i);
      if (App.paused && !Layer.top) App.paused = false;
      const h1 = heap(), n0 = G.foes.filter(f => !f.far && !f.dormant).length, t = performance.now();
      if (!App.paused) App.frame(1 / 60);
      const e = performance.now();
      queueMicrotask(() => {
        const n1 = G.foes.filter(f => !f.far && !f.dormant).length, h2 = heap(), spans = SOAK_SPANS.splice(0);
        spans.push([t, performance.now()]);
        frames.push({ spans, made: h2 && h2 >= h1 && h >= h0 ? h2 - h1 + h - h0 : -1, say: [...new Set(said)].join(' ') + (n1 > n0 ? ' foe arrives' : '') });
        said = [];
        h0 = heap();
      });
      if (++i >= n) return void setTimeout(() => ok({ frames, sums, pace: paces.sort((a, b) => a - b)[paces.length >> 1] || 7.5 }), 0);
      SOAK_RAF(tick);
    };
    SOAK_RAF(tick);
  });
}
