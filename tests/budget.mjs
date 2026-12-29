// node tests/budget.mjs [shoal open kelp:fight …]   (open: the Shoal beyond its first level, over the leviathan's back) [--secs 10] [--webkit] [--report] [--seed 112] [--tier 1] [--json out.json] [--root dir]
// What a picture asks of a phone, counted on any machine: the real game in a headless browser at an iPhone's size, a run and a fight in every region.
// Fails when a limit below is broken (--report only prints). Nothing is rasterised: draws are counted and left out, so all of it takes a minute or two.
//   main, mirror, shadow   triangles (thousands) and draws of the pass: the mean, and the most of any picture
//   calls                  WebGL calls a picture. Each one crosses to another process on an iPhone
//   asks                   those of them that wait for the card's answer: the script stands still until the other process has caught up. None in a steady picture
//   up                     KB sent to the card a picture, and (touched) KB of the buffers those writes landed in, which Metal may copy whole
//   moved                  MB a tile renderer stores and loads again for the targets of a picture (attachments not invalidated or cleared)
//   dom                    changes to the page a picture (the meters, the words)
//   script                 ms a picture: the median, the 99th of a hundred, the worst; update + drawing. Measured here: a phone's own number comes from ?probe
//   --warm                 writes src/core/warm_list.js: every way a program was drawn with (core/warm.js). Without it the test names those that are missing there
//   --spikes               the longest pictures of script and what was in them (what is spread over functions that have nothing to do with it is the engine itself: garbage, compiling)
//   --who                  adds, for every scene, which lines of the source make the calls, the uploads and the passes
//   --prof [30]            which functions the timed pictures spend their script in: ms a picture by themselves, and with all they call
//   --heap [30]            the same for garbage: KB a picture, and who called for it. Not together with --prof
//   --parts                script by part (sys/perf.js): the mean, the 99th of a hundred and the most, in ms. In WebKit too
//   --print                a number for how the fight went (where everybody was, every bone): the same before and after means it plays the same
//   made                   KB of garbage a picture (Chrome only)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { weigh } from './size.mjs';
const A = process.argv.slice(2), flag = k => A.includes('--' + k) && A.splice(A.indexOf('--' + k), 1).length > 0,
  opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; };
const warm = flag('warm'), spikes = flag('spikes'), who = flag('who'), wk = flag('webkit'), report = flag('report'), print = flag('print'), parts = flag('parts'), prof = +opt('prof', 0), heap = +opt('heap', 0), secs = +opt('secs', 10), seed = +opt('seed', 112), tier = +opt('tier', 1), out = opt('json', ''), evalFile = opt('eval', '');
const base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')));
const want = A.length ? A : ['shoal', 'open', 'kelp', 'parish', 'vents'];
const scenes = want.flatMap(s => (s.includes(':') ? [s] : [s + ':walk', s + ':fight']));
// limits for tier 1, for a walk and for a fight: { what: [the most its mean may be, the most any picture may be] }; js: [the median, the 99th of a hundred] in ms on the
// usual machine, one that needs PACE ms for the little sum in pace()
const PACE = 7.5;
const here = path.dirname(fileURLToPath(import.meta.url)), LIMITS = JSON.parse(fs.readFileSync(path.join(here, 'budget.json'), 'utf8'));
const { chromium, webkit } = createRequire(wk ? '/tmp/wk/x.js' : import.meta.url)('playwright');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const args = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'];
const browser = wk ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROME, args });
let bad = 0;
const told = [];
const rows = [];
// the pages count side by side, but only one of them at a time is timed: four at once on four cores say twice what one alone would
let clock = Promise.resolve();
const turns = new Map();
const mine = id => { let free; const before = clock; clock = new Promise(r => (free = r)); return before.then(() => void turns.set(id, free)); }, done = id => { turns.get(id)?.(); turns.delete(id); };
const byRegion = {}, seen = new Set();
for (const s of scenes) (byRegion[s.split(':')[0]] ||= []).push(s.split(':')[1]);
const play = async (region, kinds) => {
  const page = await browser.newPage({ viewport: { width: 852, height: 393 }, hasTouch: !wk, isMobile: !wk, deviceScaleFactor: 3 });
  page.on('pageerror', e => (bad++, console.error(region, 'page error:', e.message)));
  page.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && (bad++, console.error(region, m.text().slice(0, 300))));
  const cdp = prof || heap ? await page.context().newCDPSession(page) : null;
  let timed = 0;
  await page.exposeFunction('clockMine', async () => {
    await mine(region);
    if (prof) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 }); await cdp.send('Profiler.start'); }
    if (heap) await cdp.send('HeapProfiler.startSampling', { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  });
  await page.exposeFunction('clockDone', async () => {
    const n = secs * 60, tag = region + ':' + kinds[timed++];
    if (prof) told.push(dearest(tag, (await cdp.send('Profiler.stop')).profile, n, prof));
    if (heap) told.push(garbage(tag, (await cdp.send('HeapProfiler.stopSampling')).profile, n, heap));
    done(region);
  });
  await page.addInitScript(() => {
    let s = 351;
    Math.random = () => { let x = (s = (s + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
  const some = (await page.evaluate(BUDGET, { region, kinds, secs, seed, tier, who, spikes, warm, print, parts, code: evalFile ? fs.readFileSync(evalFile, 'utf8') : '' }));
  for (const c of some[0].combos) seen.add(c);
  delete some[0].combos;
  await page.close();
  return some;
};
await Promise.all(Object.entries(byRegion).map(async ([region, kinds]) => rows.push(...(await play(region, kinds)))));
// The longest picture of a walk, on the usual machine. One that is long once is the machine or the engine; one that is long every time is the game. So a walk that had one is
// gone again, twice at most, and the best of them counts
const usual = (r, x) => (x * PACE) / Math.max(PACE * 0.7, r.pace);
if (!report)
  for (const r of rows.filter(r => r.scene.endsWith(':walk'))) {
    r.longest = [usual(r, r.js[2])];
    while (r.longest.length < 3 && Math.min(...r.longest) > LIMITS.walk.longest) { const [again] = await play(r.scene.split(':')[0], ['walk']); r.longest.push(usual(again, again.js[2])); }
  }
await browser.close();
server.close();
rows.sort((a, b) => scenes.indexOf(a.scene) - scenes.indexOf(b.scene));
const f1 = v => (v < 10 ? v.toFixed(1) : v.toFixed(0)), two = (a, k = 1) => f1(a[0] / k) + '/' + f1(a[1] / k);
const COL = [['scene', r => r.scene], ['main k', r => two(r.main, 1000)], ['draws', r => two(r.mainD)], ['mirror k', r => two(r.refl, 1000)], ['draws', r => two(r.reflD)], ['shadow k', r => two(r.shadow, 1000)], ['calls', r => two(r.calls)], ['asks', r => two(r.asks)],
  ['up KB', r => two(r.up, 1024)], ['land k', r => two(r['land tris'], 1e3)], ['draws', r => two(r['land draws'])], ['calls', r => two(r['land calls'])], ['KB', r => two(r['land sent'], 1024)], ['touched', r => two(r.touched, 1024)], ['passes', r => two(r.passes)], ['moved MB', r => two(r.moved, 1e6)], ['dom', r => two(r.dom)], ['script ms', r => r.js.map(v => v.toFixed(1)).join('/')], ['upd+draw', r => r.parts.map(v => v.toFixed(1)).join('+')], ['made KB', r => (r.made < 0 ? '?' : f1(r.made / 1024))]];
const T = [COL.map(c => c[0]), ...rows.map(r => COL.map(c => c[1](r)))], W = COL.map((_, i) => Math.max(...T.map(r => r[i].length)));
for (const r of T) console.log(r.map((c, i) => c.padEnd(W[i])).join('  '));
for (const r of rows) for (const k in r.who || {}) { console.log(`\n${r.scene} ${k}`); for (const [n, id] of r.who[k]) console.log('  ' + String(n).padStart(9) + '  ' + id); }
for (const t of told) console.log(t);
for (const r of rows) if (r.share) console.log(`${r.scene}, by part\n` + r.share.map(l => `  ${l[1].toFixed(2)} / ${l[2].toFixed(1)} / ${l[3].toFixed(1)}  ${l[0]}`).join('\n'));
for (const r of rows) if (r.print) console.log(`${r.scene} print ${r.print}`);
console.log(`this machine: ${rows.map(r => (r.pace / PACE).toFixed(1)).join(' ')} times the usual one's time`);
for (const r of rows) if (r.long) console.log(`\n${r.scene}, the longest\n  ` + r.long.join('\n  '));
for (const r of rows) if (r.eval !== undefined) console.log(r.scene, typeof r.eval === 'string' ? r.eval : JSON.stringify(r.eval));
if (out) fs.writeFileSync(out, JSON.stringify(rows, null, 1));
// every program in the source must be in that list at all. This does not hang on what a run happens to meet. Never drawn with in play on a phone: the glow and the smoothing of the
// other levels (up, taa, fxaa, ao), the sharpening, which draws the title already, and the question about pressed pictures, which is put behind the loading page
const NOT_IN_PLAY = ['up', 'taa', 'fxaa', 'keen', 'marks', 'ao', 'asked'];
if (fs.existsSync(path.join(base, 'src/core/warm_list.js'))) {
  const names = new Set(), walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.js$/.test(e.name)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/new Program\(\s*'(\w+)'/g)) names.add(m[1]); } };
  walk(path.join(base, 'src'));
  const list = new Set([...fs.readFileSync(path.join(base, 'src/core/warm_list.js'), 'utf8').matchAll(/^  \["(\w+)"/gm)].map(m => m[1])), none = [...names].filter(n => !list.has(n) && !NOT_IN_PLAY.includes(n)).sort();
  if (none.length && !warm) { console.log(`${none.length} of ${names.size} programs have no line in src/core/warm_list.js, so a phone builds them in play: ${none.join(' ')}`); if (!report) bad++; }
}
// a line helps only if its program is there behind the title. The picture of a kept descent is made at a lantern, where nothing moves
{
  const late = [...new Set(rows.flatMap(r => r.late || []))].filter(n => n !== 'picture');
  if (late.length) { console.log(`listed, but built only in play, so the warm-up passes them by: ${late.join(' ')}`); if (!report) bad++; }
}
for (const r of rows) if (r.missed && r.missed.length) console.log(`${r.scene.split(':')[0]}: these did not come: ${r.missed.join(', ')}`);
// every way a program was drawn with, against the list that is gone through behind the title
if (fs.existsSync(path.join(base, 'src/core/warm_list.js'))) {
  const file = path.join(base, 'src/core/warm_list.js'), had = fs.readFileSync(file, 'utf8').split('\n').filter(l => l.startsWith('  [')).map(l => l.trim().replace(/,$/, '')), cold = [...seen].filter(c => !had.includes(c));
  if (warm && rows.some(r => r.missed && r.missed.length)) { console.log('the list is left as it is: a picture that breaks off half way leaves the card in a state the game never draws in'); process.exit(1); }
  if (warm) {
    const all = [...new Set([...had, ...seen])].sort();
    fs.mkdirSync(path.join(base, 'build'), { recursive: true });
    const text = '// written by tests/budget.mjs --warm. [program, formats of the picture (colours|depth), layout of the vertices, blending, whether the second output is masked, kind of draw]\nconst WARM_LIST = [\n' + all.map(l => '  ' + l + ',\n').join('') + '];\n';
    fs.writeFileSync(file, text);
    fs.writeFileSync(path.join(base, 'build/warm_list.js'), text);
    console.log(`${all.length} ways to draw, ${cold.length} of them new`);
  } else if (cold.length) {
    console.log(`${cold.length} ways to draw are not in src/core/warm_list.js (node tests/budget.mjs --warm adds them): ${[...new Set(cold.map(c => JSON.parse(c)[0]))].slice(0, 20).join(' ')}`);
    if (!report) bad++;
  }
}
if (!report) {
  for (const r of rows) for (const [k, lim] of Object.entries(LIMITS[r.scene.split(':')[1]])) {
    if (k === 'longest') {
      if (Math.min(...r.longest) > lim) { bad++; console.log(`${r.scene}: one picture of script took ${r.longest.map(x => x.toFixed(0)).join(', then ')} ms in as many walks, the limit is ${lim} (--spikes names what was in it)`); }
      else if (r.longest.length > 1) console.log(`${r.scene}: a long picture (${r.longest[0].toFixed(0)} ms) that did not come back (${r.longest.slice(1).map(x => x.toFixed(0)).join(', ')})`);
      continue;
    }
    const v = k === 'js' ? r.js.map(x => usual(r, x)) : r[k];
    lim.forEach((l, i) => { if (v[i] > l) { bad++; console.log(`${r.scene}: ${k} ${i ? (k === 'js' ? 'in one picture of a hundred' : 'at most') : k === 'js' ? 'usually' : 'on average'} ${v[i] < 100 ? v[i].toFixed(1) : Math.round(v[i])}, the limit is ${l}`); } });
  }
  const { line, over } = weigh();
  console.log([line, ...over].join('\n'));
  bad += over.length;
  console.log(bad ? 'over budget' : 'within budget');
}
process.exit(bad && !report ? 1 : 0);

// self and whole time by function, for what hangs under update and render
function dearest(tag, P, n, top) {
  const by = new Map(P.nodes.map(x => [x.id, x])), ms = new Map(), F = new Map();
  for (let i = 0; i < P.samples.length; i++) ms.set(P.samples[i], (ms.get(P.samples[i]) || 0) + (P.timeDeltas[i + 1] || 0) / 1000);
  const name = x => { const c = x.callFrame; return (c.functionName || '()') + ' ' + c.url.split('/').pop() + (c.url ? ':' + (c.lineNumber + 1) : ''); };
  const walk = (x, on, up) => {
    const k = name(x), t = ms.get(x.id) || 0, first = on && !up.has(k);
    if (!on) on = /^(update game|render render)\./.test(k) ? k[0] : '';
    let sum = t;
    if (first || on) up.add(k);
    for (const c of x.children || []) sum += walk(by.get(c), on, up);
    if (on || /^\(garbage/.test(k)) { const f = F.get(k) || F.set(k, [0, 0]).get(k); f[0] += t; if (first || !up.has(k) || on) f[1] += first || x.top ? sum : 0; }
    if (first) up.delete(k);
    return sum;
  };
  walk(P.nodes[0], '', new Set());
  // the way down from the game's step, merged by name
  const tree = new Map(), all = x => { let t = ms.get(x.id) || 0; for (const c of x.children || []) t += all(by.get(c)); return t; };
  const lay = (x, path, d) => { const k = path + '>' + name(x); if (d > 11) return; tree.set(k, (tree.get(k) || 0) + all(x)); for (const c of x.children || []) lay(by.get(c), k, d + 1); };
  for (const x of P.nodes) if (/^update game\./.test(name(x))) lay(x, '', 0);
  const down = [...tree].filter(x => x[1] / n > 0.02).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => { const l = k.split('>'); return `  ${(v / n).toFixed(3)} ${' '.repeat(l.length)}${l[l.length - 1]}`; }).join('\n');
  // the long pictures: what was called in each of them, by the heaviest ways down
  const dad = new Map();
  for (const x of P.nodes) for (const c of x.children || []) dad.set(c, x.id);
  const chain = new Map(), way = id => { if (chain.has(id)) return chain.get(id); const l = []; for (let i = id; i; i = dad.get(i)) l.push(name(by.get(i))); l.reverse(); const at = l.findIndex(k => /^(update game|render render)\./.test(k)); const w = at < 0 ? (/garbage/.test(l[l.length - 1]) ? ['(garbage)'] : null) : l.slice(at); chain.set(id, w); return w; };
  const pics = [];
  let pic = null, last = '';
  for (let i = 0; i < P.samples.length; i++) {
    const w = way(P.samples[i]), t = (P.timeDeltas[i + 1] || 0) / 1000;
    if (!w) { continue; }
    if (w[0] !== '(garbage)') { if (w[0][0] === 'u' && last !== 'u') pics.push((pic = { t: 0, m: new Map() })); last = w[0][0]; }
    if (!pic) continue;
    pic.t += t;
    let path = '';
    for (const k of w) { path += '>' + k; pic.m.set(path, (pic.m.get(path) || 0) + t); }
  }
  const long = pics.slice(20).sort((a, b) => b.t - a.t).slice(0, 16).map(q => {
    const L = [...q.m].filter(x => x[1] > q.t * 0.12 && x[1] > 1).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length), out = [];
    for (const [w, t] of L) if (!L.some(([v, u]) => v.startsWith(w + '>') && u > t * 0.85)) out.push(t.toFixed(1) + ' ' + w.split('>').slice(-4).join('>').replace(/\.js/g, ''));
    return `  ${q.t.toFixed(1)} ms #${pics.indexOf(q)}: ` + out.slice(0, 5).join(' | ');
  });
  const L = [...F], row = l => l.slice(0, top).map(([k, v]) => `  ${(v[0] / n).toFixed(3)} ${(v[1] / n).toFixed(3)}  ${k}`).join('\n');
  return `\n${tag}, by itself / with all it calls, ms a picture\n${row(L.sort((a, b) => b[1][0] - a[1][0]))}\n -- whole\n${row(L.sort((a, b) => b[1][1] - a[1][1]))}\n -- the way down\n${down}\n -- the longest pictures\n${long.join('\n')}`;
}
function garbage(tag, P, n, top) {
  const F = new Map();
  let all = 0;
  const name = x => { const c = x.callFrame; return (c.functionName || '()') + ' ' + c.url.split('/').pop() + (c.url ? ':' + (c.lineNumber + 1) : ''); };
  const walk = (x, up, on) => {
    const k = name(x);
    on ||= /^(update game|render render)\./.test(k);
    if (on && x.selfSize) { all += x.selfSize; const f = F.get(k) || F.set(k, [0, {}]).get(k); f[0] += x.selfSize; f[1][up] = (f[1][up] || 0) + x.selfSize; }
    for (const c of x.children) walk(c, k, on);
  };
  walk(P.head, '', false);
  return `\n${tag}, garbage in KB a picture: ${(all / 1024 / n).toFixed(0)}\n` + [...F].sort((a, b) => b[1][0] - a[1][0]).slice(0, top).map(([k, v]) => `  ${(v[0] / 1024 / n).toFixed(1).padStart(6)}  ${k}  < ${Object.entries(v[1]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]).join(' | ')}`).join('\n');
}

async function BUDGET(o) {
  // to compare two runs number by number (--print) the clock must not have a say: every look at it is a hundredth of a millisecond later than the last
  if (o.print) { let t = 1000; performance.now = () => (t += 0.01); Date.now = () => 1.7e12 + Math.floor(t); }
  window.FORCE_Q = o.tier;
  Opt.v.q = o.tier;
  Opt.v.shake = 0;
  Snd.init = () => {};
  const P = WebGL2RenderingContext.prototype, DRAWS = ['drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced'];
  // what the next draw would be made with
  const cur = { fb: null, vao: null, blend: false, eq: [32774, 32774], fn: [1, 0, 1, 0], mask1: 0 }, vaos = new Map(), outs = new Map(), at = i => { const v = vaos.get(cur.vao) || vaos.set(cur.vao, []).get(cur.vao); return (v[i] ||= { on: 0, d: 0 }); };
  const TRACK = {
    bindVertexArray: v => (cur.vao = v), enableVertexAttribArray: i => (at(i).on = 1), disableVertexAttribArray: i => (at(i).on = 0), vertexAttribDivisor: (i, d) => (at(i).d = d),
    vertexAttribPointer: (i, n, t, z, st) => Object.assign(at(i), { s: `${n} ${t} ${z ? 1 : 0} ${st}`, w: 0 }), vertexAttribIPointer: (i, n, t, st) => Object.assign(at(i), { s: `${n} ${t} 0 ${st}`, w: 1 }),
    enable: c => c === 3042 && (cur.blend = true), disable: c => c === 3042 && (cur.blend = false), drawBuffers: l => outs.set(cur.fb, l.slice()),
    blendEquation: e => (cur.eq = [e, e]), blendEquationSeparate: (a, b) => (cur.eq = [a, b]), blendFunc: (a, b) => (cur.fn = [a, b, a, b]), blendFuncSeparate: (...a) => (cur.fn = a),
  };
  const combos = new Map(), combo = (k, a) => {
    const p = Program.cur;
    if (window.TIMED || !p || !p.name) return; // what the test counts is no part of the script's time
    const f = cur.fb ? fbs.get(cur.fb) || {} : null, out = outs.get(cur.fb) || [36064];
    if (!f) return; // the canvas itself: drawn into behind the title
    const col = out.map(c => (c && f[c] ? f[c][3] : 0)), dep = f[36096] ? f[36096][3] : '';
    while (col.length && !col[col.length - 1]) col.pop();
    const lay = (vaos.get(cur.vao) || []).map((v, i) => (v && v.on ? `${i} ${v.s} ${v.d} ${v.w}` : '')).filter(Boolean).join(';');
    const row = [p.name, col.join(',') + '|' + dep, lay, cur.blend ? [cur.eq[0], cur.fn[0], cur.fn[1], cur.eq[1], cur.fn[2], cur.fn[3]].join(' ') : '', cur.mask1 && col.length > 1 ? 1 : 0, k === 'drawArrays' ? 0 : /Arrays/.test(k) ? 1 : 2], id = JSON.stringify(row);
    combos.set(id, (combos.get(id) || 0) + 1);
  };
  const door = k => (typeof Many === 'undefined' ? gl : Many.door(k));
  const size = new Map(), real = initGL, tex = new Map(), fbs = new Map(), hold = {};
  initGL = cv => {
    const ok = real(cv);
    for (const k of DRAWS) door(k)[k] = (...a) => combo(k, a);
    if (caps.multi) (caps.multi.multiDrawElementsWEBGL = () => combo('drawElements')), (caps.multi.multiDrawElementsInstancedWEBGL = () => combo('drawElementsInstanced'));
    if (caps.dbi) { const m = caps.dbi.colorMaskiOES; caps.dbi.colorMaskiOES = function (i, ...a) { if (i === 1) cur.mask1 = a[0] ? 0 : 1; return m.call(caps.dbi, i, ...a); }; }
    // what every framebuffer carries: [width, height, bytes of colour a pixel, bytes of depth]
    const B = { [gl.RGBA32F]: 16, [gl.RGBA16F]: 8, [gl.R8]: 1, [gl.RG8]: 2, [gl.R16F]: 2, [gl.DEPTH_COMPONENT16]: 2 }, b = f => B[f] || 4;
    let fb = null;
    const own = (k, f) => (door(k)[k] = function (...a) { f(...a); return P[k].apply(gl, a); });
    own('bindTexture', (t, o) => (hold[t] = o));
    // the layout of every vertex array, and what every framebuffer draws into: what a driver builds its programs to order for (core/warm.js)
    for (const [k, f] of Object.entries(TRACK)) own(k, f);
    own('bindRenderbuffer', (t, o) => (hold[t] = o));
    own('bindFramebuffer', (t, f) => ((fb = f), t !== gl.READ_FRAMEBUFFER && (cur.fb = f)));
    own('texStorage2D', (t, l, f, w, h) => tex.set(hold[t], [w, h, b(f), f]));
    own('texStorage3D', (t, l, f, w, h) => tex.set(hold[t], [w, h, b(f), f]));
    own('texImage2D', (t, l, f, w, h) => typeof w === 'number' && tex.set(hold[t], [w, h, b(f), f]));
    own('bindBuffer', (t, o) => (hold[t] = o));
    own('bufferData', (t, d) => size.set(hold[t], typeof d === 'number' ? d : d ? d.byteLength : 0));
    own('renderbufferStorage', (t, f, w, h) => tex.set(hold[t], [w, h, b(f), f]));
    const att = (a, o, l = 0) => { const m = fbs.get(fb) || {}, t = tex.get(o); m[a] = t && [t[0] >> l, t[1] >> l, t[2], t[3]]; fbs.set(fb, m); cur.fb = fb; };
    own('framebufferTexture2D', (t, a, _, o, l) => att(a, o, l));
    own('framebufferTextureLayer', (t, a, o, l) => att(a, o, l));
    own('framebufferRenderbuffer', (t, a, _, o) => att(a, o));
    return ok;
  };
  await App.boot();
  const late = typeof WARM_LIST === 'undefined' ? [] : [...new Set(WARM_LIST.map(l => l[0]))].filter(n => !Program.by[n]);
  // from here on nothing reaches the card: only what makes things or answers questions is real
  const dumb = () => { for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (typeof d.value === 'function' && !/^(get(?!BufferSub)|is|check|create|fence|client|constructor|texStorage|renderbufferStorage|framebuffer|bindTexture|bindFramebuffer|bindRenderbuffer|compile|link|shaderSource|attach|bindAttrib|useProgram|uniform1i)/.test(k)) door(k)[k] = DRAWS.includes(k) ? (...a) => combo(k, a) : TRACK[k] || (() => {}); } };
  dumb();
  App.qmode = o.tier;
  const step = n => { for (let i = 0; i < n; i++) G.update(1 / 60); }, view = () => R.render(G.focus || G.player.pos), rest = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { while (Work.q.length || Work.waiting || World.jobs.size) await rest(4); };
  step(30);
  UI.start(true, 0, o.seed);
  await World.regrowing;
  step(520);
  G.pause = async () => {};
  let way = null;
  if (o.region === 'open') {
    G.slain.ondrel = 1;
    if (!(await G.followCurrent())) throw Error('no way into the open Shoal');
    way = World.realm.form(0).decks.find(d => d.o.name === 'leviathan').o.p;
  } else if (o.region !== G.region) { if (!(await G.travel(o.region, { seed: 351, quiet: true }))) throw Error('no way to ' + o.region); await App.follow; }
  await settle();
  step(60);
  const p = G.player, I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 };
  Input.read = () => I;
  Input.take = () => [];
  const FIGHT = { open: ['chorister', 'chorister', 'hermit', 'mourner', 'chorister'], shoal: ['chorister', 'chorister', 'hermit', 'mourner', 'chorister'], kelp: ['hollow', 'hollow', 'chorister', 'chorister', 'mourner'], parish: ['mourner', 'mourner', 'chorister', 'chorister', 'hollow'], vents: ['hollow', 'chorister', 'mourner', 'chorister', 'hollow'] };
  // how fast this machine is: the same little sum everywhere, in ms. The usual one takes PACE; what the script takes is held against that
  const pace = () => {
    const t = performance.now(), F = new Float32Array(3000);
    let s = 0;
    for (let k = 0; k < 900; k++) for (let i = 0; i < 3000; i++) { F[i] = F[i] * 0.97 + Math.sqrt(i + k) * 0.1; s += F[i] > 5 ? 1 : 0.5; }
    return performance.now() - t + s * 1e-12;
  };
  const PLACE = [[-2.5, 4], [2.5, 4], [-1, 6], [2, 5.5], [-4, 5]], rows = [], N = Math.round(o.secs * 60);
  for (const kind of o.kinds) {
    const fs = [], yaw = p.yaw || 0;
    if (kind === 'fight') {
      G.clearFoes();
      step(2);
      const c = Math.cos(yaw), s = Math.sin(yaw);
      for (const [i, id] of FIGHT[o.region].entries()) { const [x, z] = PLACE[i], sp = G.spawnFoe(id, { x: p.pos[0] + x * c + z * s, z: p.pos[2] - x * s + z * c, yaw: yaw + Math.PI, trait: false }); await sp.ready; if (sp.foe) fs.push(sp.foe); }
      await settle();
      step(60);
      for (const f of fs) { f.dormant = false; f.hp = f.maxHp = 9000; }
    }
    p.maxHp = p.hp = 1e6;
    let n = 0, on = 0;
    const hands = () => {
      n++;
      p.hp = 1e6;
      if (kind === 'walk') { I.mag = 1; I.yaw = yaw + 0.9 * Math.sin(n * 0.004); if (way) { while (on < way.length - 1 && Math.hypot(way[on][0] - p.pos[0], way[on][1] - p.pos[2]) < 2.5) on++; I.yaw = Math.atan2(way[on][0] - p.pos[0], way[on][1] - p.pos[2]); } I.run = true; if (n % 170 === 0 && !way) p.press('roll'); }
      else { I.mag = 0; if (n % 45 === 0) p.press(n % 180 === 0 ? 'heavy' : 'atk'); if (n % 210 === 100) p.press('roll'); if (n === 200 && fs.length > 2) { const f = fs[fs.length - 1]; f.hp = 1; } }
    };
    const row = { scene: o.region + ':' + kind }, S = {}, add = (k, v) => { const s = (S[k] ||= [0, 0]); s[0] += v; s[1] = Math.max(s[1], v); };
    // first by the clock alone
    const js = [], up = [], dr = [];
    let made = 0, clean = 0;
    const heap = () => performance.memory ? performance.memory.usedJSHeapSize : 0;
    let cost = null;
    if (o.spikes && !window.WRAPPED) {
      window.WRAPPED = 1;
      const wrap = (x, on) => {
        for (const k of Object.getOwnPropertyNames(x)) {
          const d = Object.getOwnPropertyDescriptor(x, k);
          if (!d || typeof d.value !== 'function' || !d.writable || /^(constructor|visible|hides|squares|set|use|put|bars|vis_|inView|share|mesh|has|send|draw|reach|height|walk|land|deck)$/.test(k) || /^class/.test(Function.prototype.toString.call(d.value).slice(0, 6))) continue;
          const f = d.value, n = on + '.' + k;
          x[k] = function (...a) { if (!window.COST) return f.apply(this, a); const t = performance.now(); try { return f.apply(this, a); } finally { const w = performance.now() - t; if (w > 0.4) window.COST.set(n, (window.COST.get(n) || 0) + w); } };
        }
      };
      const T = {};
      for (const k of 'G R FX World Wounds Spill Stains Tissue UI Story Snd Undergrowth Impact Medusa Skyline ShadowGrid PoseBounds Life Bus Voice Batches Beads Lying BloodWater'.split(' ')) try { T[k] = (0, eval)(k); } catch {}
      for (const k in T) if (T[k]) wrap(T[k], k);
      for (const k of 'Player Foe Hide HeroBody HeroCloth Creature Cape'.split(' ')) try { wrap((0, eval)(k).prototype, k); } catch {}
    }
    if (o.spikes) cost = window.COST = new Map();
    const each = [], long = [], one = [0], f1 = new Float32Array(1), u1 = new Uint32Array(f1.buffer);
    let print = 7;
    const mark = a => { for (let i = 0; i < a.length; i++) { f1[0] = a[i]; print = Math.imul(print ^ u1[0], 16777619); print ^= print >>> 13; } };
    await clockMine();
    window.TIMED = !o.warm;
    const paces = [];
    for (let i = 0; i < 4; i++) pace();
    if (window.gc) gc();
    for (let i = 0; i < N; i++) {
      hands();
      const h = heap(), a = performance.now();
      if (o.parts) { if (i > 21) for (let k = 0; k < Perf.names.length; k++) (each[k] ||= []).push(Perf.ms[k]); if (i === 20) Perf.listen(1); Perf.turn(); }
      G.update(1 / 60);
      const b = performance.now();
      view();
      const c = performance.now(), h2 = heap();
      if (cost) { if (c - a > 9 && i > 20) long.push([c - a, i, b - a, [...cost].sort((x, y) => y[1] - x[1]).filter(x => x[1] > (c - a) * 0.2).slice(0, 8).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', ')]); cost.clear(); }
      if (i > 20) { js.push(c - a); up.push(b - a); dr.push(c - b); if (h2 >= h) { made += h2 - h; clean++; } }
      if (o.print) { mark(p.pos); for (const q of p.rig.P) mark(q); for (const f of G.foes) { mark(f.pos); one[0] = f.hp; mark(one); const r = f.rig || f.sk; if (r && r.P) for (const q of r.P) mark(q); } if (i % 60 === 59) row.print = (row.print || '') + (print >>> 0).toString(36) + ' '; }
      if (o.print) for (let k = 0; k < 40 && (Work.q.length || Work.waiting || World.jobs.size); k++) await rest(1); else if (i % 4 === 3) await rest(0);
      if (i % 30 === 15) paces.push(pace());
    }
    await clockDone();
    window.TIMED = false;
    row.pace = paces.sort((x, y) => x - y)[paces.length >> 1];
    window.COST = null;
    if (o.spikes) row.long = long.sort((x, y) => y[0] - x[0]).slice(0, 14).map(l => `${l[0].toFixed(0)} ms #${l[1]} (update ${l[2].toFixed(0)}): ${l[3]}`);
    const at = (l, q) => l.slice().sort((x, y) => x - y)[Math.min(l.length - 1, Math.floor(l.length * q))];
    if (o.parts) { row.share = each.map((l, k) => [Perf.names[k], l.reduce((x, y) => x + y, 0) / l.length, at(l, 0.99), at(l, 1)]).sort((x, y) => y[1] - x[1]).slice(0, 22); Perf.listen(0); }
    row.js = [at(js, 0.5), at(js, 0.99), at(js, 1)];
    row.parts = [at(up, 0.5), at(dr, 0.5)];
    row.made = performance.memory && clean ? made / clean : -1;
    // then with every call counted
    let calls = 0, asks = 0, sent = 0, touched = 0, passes = 0, moved = 0, dom = 0, fb = null, open = null;
    let this_ = {}, peak = [0, {}];
    const bound = {}, was = {}, F = { 16: [gl.RGBA32F], 8: [gl.RGBA16F], 1: [gl.R8], 2: [gl.R16F, gl.DEPTH_COMPONENT16, gl.RG8] }, bpp = f => { for (const k in F) if (F[k].includes(f)) return +k; return 4; };
<<<<<<< HEAD
    let pass = ''; const W = { 'calls by pass': {}, 'KB sent': {}, calls: {}, asks: {}, touched: {}, passes: {}, 'MB moved': {}, 'thousand pixels': {}, dom: {}, large: {} }, blame = (k, v, id) => o.who && (W[k][id] = (W[k][id] || 0) + v);
=======
    const W = { calls: {}, asks: {}, sent: {}, touched: {}, passes: {}, 'MB moved': {}, 'thousand pixels': {}, dom: {}, large: {} }, blame = (k, v, id) => o.who && (W[k][id] = (W[k][id] || 0) + v);
>>>>>>> main
    const line = () => (new Error().stack.split('\n').slice(3, 5).map(l => (/([\w$.]+) \(.*\/([\w.]+:\d+)/.exec(l) || /()\/([\w.]+:\d+)/.exec(l) || ['', '', l.trim()]).slice(1).join(' ')).join(' < '));
    const close = () => {
      if (!open || !open.drawn) return void (open = null);
      const m = open.f ? fbs.get(open.f) || {} : { c: [gl.drawingBufferWidth, gl.drawingBufferHeight, 4] };
      passes++;
      blame('passes', 1, open.drawn);
      let by = 0, px = 0;
      for (const a in m) if (m[a]) { const n = m[a][0] * m[a][1] * m[a][2], dep = +a === gl.DEPTH_ATTACHMENT; by += n * ((dep ? open.keepD : open.keepC) + (dep ? open.loadD : open.loadC)); px = Math.max(px, m[a][0] * m[a][1]); }
      moved += by;
      blame('MB moved', by / 1e6, open.drawn);
      blame('thousand pixels', px / 1e3, open.drawn);
      open = null;
    };
    for (const k of Object.getOwnPropertyNames(P)) {
      const d = Object.getOwnPropertyDescriptor(P, k);
      if (typeof d.value !== 'function' || k === 'constructor') continue;
      // what the game's own guards let through (core/many.js) is what reaches the card
      const at = door(k);
      was[k] = Object.hasOwn(at, k) ? at[k] : null;
      const drawn = DRAWS.includes(k);
      at[k] = function (...a) {
        if (drawn && Program.flush) Program.flush();
        calls++;
        if (o.who) { const at = k + ' ' + line(); blame('calls', 1, at); blame('calls by pass', 1, (pass || (Program.cur ? 'with ' + Program.cur.name : '')) + ' · ' + k.replace(/^(uniform|vertexAttrib|bind(?=Tex|Buf|Frame)).*/, '$1…')); this_[at] = (this_[at] || 0) + 1; }
        if (/^(get(?!Extension)|is(?!Context)|check|clientWait|fenceSync|finish)/.test(k) || (k === 'readPixels' && !bound[gl.PIXEL_PACK_BUFFER])) { asks++; if (o.who) blame('asks', 1, k + ' ' + line()); }
        if (k === 'bindFramebuffer' && a[0] !== gl.READ_FRAMEBUFFER) { if (a[1] !== fb || !open) { close(); fb = a[1]; open = { f: fb, drawn: 0, keepC: 1, keepD: 1, loadC: 1, loadD: 1 }; } }
        else if (drawn || k === 'blitFramebuffer') { if (open) open.drawn ||= Program.cur ? Program.cur.name + (o.who ? ' ' + line() : '') : k; if (drawn) return combo(k, a); }
        else if (k === 'clear' && open && !open.drawn) { if (a[0] & gl.DEPTH_BUFFER_BIT) open.loadD = 0; if (a[0] & gl.COLOR_BUFFER_BIT) open.loadC = 0; }
        else if (k === 'clearBufferfv' && open && !open.drawn && !P.isEnabled.call(gl, gl.SCISSOR_TEST)) { if (a[0] === gl.COLOR) open.loadC = 0; else open.loadD = 0; }
        else if (k === 'invalidateFramebuffer' && open) { const dep = a[1].includes(gl.DEPTH_ATTACHMENT), col = a[1].some(x => x !== gl.DEPTH_ATTACHMENT); if (open.drawn) { if (dep) open.keepD = 0; if (col) open.keepC = 0; } else { if (dep) open.loadD = 0; if (col) open.loadC = 0; } }
        else if (k === 'bindBuffer') bound[a[0]] = a[1];
<<<<<<< HEAD
        else if (k === 'bufferData') { const b = typeof a[1] === 'number' ? a[1] : a[4] ? a[4] * a[1].BYTES_PER_ELEMENT : a[1] ? a[1].byteLength : 0; size.set(bound[a[0]], b); if (typeof a[1] !== 'number') { sent += b; touched += b; if (o.who) blame('KB sent', b / 1024, line()); } }
        else if (k === 'bufferSubData') { const sb = a[4] ? a[4] * a[2].BYTES_PER_ELEMENT : a[2].byteLength; sent += sb; if (o.who) blame('KB sent', sb / 1024, line()); const b = size.get(bound[a[0]]) || 0; touched += b; blame('touched', b, line()); if (b > 1e6) blame('large', 1, (b / 1e6).toFixed(1) + ' MB ' + line()); }
        else if (k === 'texSubImage2D' && a.length > 8) { const b = a[4] * a[5] * (a[7] === gl.FLOAT ? 4 : a[7] === gl.HALF_FLOAT ? 2 : 1) * (a[6] === gl.RGBA ? 4 : a[6] === gl.RG ? 2 : 1); sent += b; if (o.who) blame('KB sent', b / 1024, line()); touched += b; blame('touched', b, line()); }
        else if (k === 'texSubImage3D') { const b = a[5] * a[6] * a[7] * (a[8] === gl.RGBA ? 4 : 1); sent += b; touched += b; }
        else if (k === 'compressedTexSubImage3D' || k === 'compressedTexSubImage2D') { const b = a.find(x => ArrayBuffer.isView(x)).byteLength; sent += b; touched += b; }
=======
        else if (k === 'bufferData') { const b = typeof a[1] === 'number' ? a[1] : a[4] ? a[4] * a[1].BYTES_PER_ELEMENT : a[1] ? a[1].byteLength : 0; size.set(bound[a[0]], b); if (typeof a[1] !== 'number') { sent += b; touched += b; blame('sent', b, line()); } }
        else if (k === 'bufferSubData') { const w = a[4] ? a[4] * a[2].BYTES_PER_ELEMENT : a[2].byteLength; sent += w; blame('sent', w, line()); const b = size.get(bound[a[0]]) || 0; touched += b; blame('touched', b, line()); if (b > 1e6) blame('large', 1, (b / 1e6).toFixed(1) + ' MB ' + line()); }
        else if (k === 'texSubImage2D' && a.length > 8) { const b = a[4] * a[5] * (a[7] === gl.FLOAT ? 4 : a[7] === gl.HALF_FLOAT ? 2 : 1) * (a[6] === gl.RGBA ? 4 : a[6] === gl.RG ? 2 : 1); sent += b; touched += b; blame('sent', b, line()); blame('touched', b, line()); }
        else if (k === 'texSubImage3D') { const b = a[5] * a[6] * a[7] * (a[8] === gl.RGBA ? 4 : 1); sent += b; touched += b; blame('sent', b, line()); }
        else if (k === 'compressedTexSubImage3D' || k === 'compressedTexSubImage2D') { const b = a.find(x => ArrayBuffer.isView(x)).byteLength; sent += b; touched += b; blame('sent', b, line()); }
>>>>>>> main
        return was[k] ? was[k].apply(gl, a) : d.value.apply(gl, a);
      };
    }
    // what of it is the land's: ground, props, plants, swarms, the far country, the sea's light on them
    const L = { calls: 0, sent: 0, draws: 0, tris: 0 }, undo = [];
    for (const [x, ...l] of [[R, 'drawGround', 'stepSea', 'stepGround'], [Undergrowth, 'draw'], [Skyline, 'draw'], [Swarm.prototype, 'fill', 'draw']]) for (const k of l) if (x[k]) {
      const f = x[k];
      undo.push(() => (x[k] = f));
      x[k] = function (...a) { if (L.in) return f.apply(this, a); Program.flush && Program.flush(); const c = calls, s = sent, d = Mesh.calls, t = Mesh.tris; L.in = 1; try { return f.apply(this, a); } finally { L.in = 0; L.calls += calls - c; L.sent += sent - s; L.draws += Mesh.calls - d; L.tris += Mesh.tris - t; } };
    }
    const many = caps.multi && caps.multi.multiDrawElementsWEBGL;
    if (many) caps.multi.multiDrawElementsWEBGL = () => { calls++; if (o.who) blame('calls', 1, 'multiDraw ' + line()); if (open) open.drawn ||= Program.cur.name; combo('drawElements'); };
    const manyI = many && caps.multi.multiDrawElementsInstancedWEBGL;
    if (manyI) caps.multi.multiDrawElementsInstancedWEBGL = () => { calls++; if (o.who) { blame('calls', 1, 'multiDrawInstanced ' + line()); blame('calls by pass', 1, pass + ' · multiDraw'); } if (open) open.drawn ||= Program.cur.name; combo('drawElementsInstanced'); };
    let un = null;
    const mo = new MutationObserver(l => { dom += l.length; if (o.who) for (const m of l) blame('dom', 1, (m.target.id ? '#' + m.target.id : m.target.className || (m.target.parentElement && m.target.parentElement.className) || m.target.nodeName) + ' ' + m.type + ' ' + (m.attributeName || '')); });
    mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    // whose triangles the main view is made of
    const M = Mesh.prototype, md = M.draw, ms = M.squares, rt = R.tally;
    if (o.who) {
      const names = new Map(Object.entries(Assets.all).map(([k, v]) => [v, k]));
      let T = Mesh.tris, by = 0;
      W.triangles = {};
      W['triangles in the shadows'] = {};
      W['triangles in the mirror'] = {};
      W['how far the levels are drawn in (R.thrift; 100: not at all)'] = {};
      const own = (n, id) => pass === 'main' ? blame('triangles', n, id) : pass === 'shadow' ? blame('triangles in the shadows', n, id) : pass === 'refl' && blame('triangles in the mirror', n, id);
      // whatever draws without a Mesh counts its own (undergrowth, fish, skin with wounds in it): those go by the line that says so
      // which sampler of which program a texture is bound for
      W['textures by name'] = {};
      const ps = Program.prototype.set, bt = gl.bindTexture; let nm = '';
      Program.prototype.set = function (k, ...v) { const w = nm; nm = k + ' in ' + this.name + (pass ? ', ' + pass : ''); const r = ps.call(this, k, ...v); nm = w; return r; };
      gl.bindTexture = function (...x) { blame('textures by name', 1, nm || 'elsewhere ' + line()); return bt.apply(this, x); };
      W['what sends the gathered draws'] = {};
      if (typeof Many !== 'undefined') Many.why = n => blame('what sends the gathered draws', 1, (nm && !/^uZ|noPic/.test(nm) ? nm : line()) + (pass ? '' : ' (no pass)'));
      un = () => { if (typeof Many !== 'undefined') Many.why = null; Program.prototype.set = ps; gl.bindTexture = bt; };
      Object.defineProperty(Mesh, 'tris', { get: () => T, set: v => { if (v > T && pass && !by) own(v - T, line()); T = v; } });
      R.tally = function (k, f) { const was = pass; pass = k; rt.call(this, k, f); pass = was; };
      W['draws in the main view, by mesh'] = {};
      // by program, and in what state the land is that they belong to (docs/RENDER.md)
      W['draws of the main view'] = {}; W['thousand triangles by program'] = {};
      let bs = '';
      const bo = R.born, dg = R.drawGround;
      R.born = function (p, b) { bs = !b ? '' : b.out ? ' going' : b.cap < 1 ? ' a sketch' : b.gold ? ' coming, new' : ' coming, back'; return bo.call(this, p, b); };
      R.drawGround = function (...a) { try { return dg.apply(this, a); } finally { bs = ''; } };
      undo.push(() => { R.born = bo; R.drawGround = dg; });
      const prog = n => { if (pass === 'main') { blame('draws of the main view', 1, Program.cur.name + bs); blame('thousand triangles by program', n / 1e3, Program.cur.name + bs); } };
      M.draw = function (v, n, l) { const t = T; by++; md.call(this, v, n, l); by--; if (pass === 'main') blame('draws in the main view, by mesh', 1, names.get(this) || (this.patch ? 'ground' : 'other')); prog(T - t); own(T - t, (names.get(this) || (this.patch ? 'ground' : 'other')) + ['', ' coarse', ' middle', ' far', ' farthest'][l ? this.has(l) : 0]); };
      M.squares = function (...a) { const t = T; by++; ms.apply(this, a); by--; if (T > t) prog(T - t); own(T - t, 'ground, in squares'); };
    }
    for (let i = 0; i < Math.min(N, 300); i++) {
      hands();
      G.update(1 / 60);
      view();
      close();
      await rest(0);
      if (calls > peak[0]) peak = [calls, this_];
      this_ = {};
      add('main', R.cost.main[0]); add('mainD', R.cost.main[1]); add('refl', R.cost.refl[0]); add('reflD', R.cost.refl[1]); add('shadow', R.cost.shadow[0]);
      add('calls', calls); add('asks', asks); add('up', sent); add('touched', touched); add('passes', passes); add('moved', moved); add('dom', dom);
      for (const k of ['calls', 'sent', 'draws', 'tris']) add('land ' + k, L[k]), (L[k] = 0);
      if (o.who) blame('how far the levels are drawn in (R.thrift; 100: not at all)', R.thrift * 100, 'on average');
      calls = asks = sent = touched = passes = moved = dom = 0;
    }
    mo.disconnect();
<<<<<<< HEAD
    if (un) un();
=======
    for (const f of undo.reverse()) f();
>>>>>>> main
    M.draw = md; M.squares = ms; R.tally = rt;
    if (many) caps.multi.multiDrawElementsWEBGL = many;
    if (manyI) caps.multi.multiDrawElementsInstancedWEBGL = manyI;
    for (const k in was) { const at = door(k); was[k] ? (at[k] = was[k]) : delete at[k]; }
    for (const k in S) row[k] = [S[k][0] / Math.min(N, 300), S[k][1]];
    if (o.who) row.who = Object.fromEntries(Object.entries(W).map(([k, v]) => [k, Object.entries(v).sort((a, b) => b[1] - a[1]).slice(0, k === 'calls' || k === 'triangles' ? 40 : 22).map(([id, n]) => [Math.round((n / Math.min(N, 300)) * 10) / 10, id])]));
    if (o.who) row.who['calls, in the picture with the most of them (' + peak[0] + ')'] = Object.entries(peak[1]).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([id, n]) => [n, id]);
    if (o.code) row.eval = (0, eval)(o.code);
    row.err = App.err;
    rows.push(row);
  }
  // to learn every way to draw (--warm): every creature there is comes on once, is struck and strikes, and what only happens now and then is made to happen
  if (o.warm) {
    const missed = [];
    for (const id of Bestiary.ids()) {
      try {
        G.clearFoes();
        step(2);
        const y = p.yaw || 0, s = G.spawnFoe(id, { x: p.pos[0] + Math.sin(y) * 3, z: p.pos[2] + Math.cos(y) * 3, yaw: y + Math.PI });
        await Promise.race([s.ready, rest(15000)]);
        if (!s.foe) { missed.push(id); continue; }
        s.foe.hp = s.foe.maxHp = 1e6;
        for (let i = 0; i < 260; i++) {
          p.hp = p.maxHp = 1e6;
          if (i % 45 === 0) p.press(i % 90 ? 'heavy' : 'attack');
          G.update(1 / 60);
          // what hangs on the dark, on a splash that comes his way, on ground that is still becoming, on a cloth whose picture is not painted yet
          const f = p.pos;
          Stir.k = 1;
          if (i % 60 === 0) {
            Stir.mark(f[0] + 1, f[2] + 1, 0.4, 1);
            Stir.water([f[0], f[1] + 1, f[2]], [0, 1, 0], 0.4, 1);
            LensDrops.d.push({ x: 0.8, y: 0.3, r: 0.1, s: 0.3, t: 0, l: 1.5, v: 0, go: 0, c: [0.3, 0.01, 0.01] });
            Medusa.list.push({ p: [f[0] + 1, f[1] + 1.5, f[2] + 1], r: 0.3, up: [0, 1, 0], ph: 0, near: [0, 0, 0], far: [0, 0, 0], open: 1, seed: 0.4, glow: 1, ripe: 1, fright: 0, since: 9, lit: [0.2, 0.3, 0.3], a: 1, spin: 0, len: 4, shut: 0 });
          }
          if (s.foe.drawExtra) s.foe.dormant = false;
          const bare = i % 60 === 30 ? R.cloths.map(c => [c, c.art]) : [];
          for (const [c] of bare) c.art = null;
          const loose = R.drawLoose;
          if (i % 60 === 45) R.drawLoose = function (c) { this.nearBanks = [{ s: [f[0], f[2], 6], k: 1 }]; return loose.call(this, c); };
          view();
          R.drawLoose = loose;
          for (const [c, a] of bare) c.art = a;
          if (i % 8 === 0) await rest(0);
        }
      } catch (e) { missed.push(id + ' (' + (e.stack || e.message).split('\n').slice(0, 3).map(l => l.trim().replace(/http\S*\//, '')).join(' < ').slice(0, 170) + ')'); }
    }
    G.clearFoes();
    if (rows[0]) rows[0].missed = missed;
  }
  rows[0].combos = [...combos.keys()];
  rows[0].late = late;
  return rows;
}
