// node tests/sound_cost.mjs [shoal kelp parish vents] [--secs 14] [--webkit] [--desk] [--heard out.json] [--against old.json] [--who]
// What sound takes from a picture in a fight, at a phone's size and with a phone's sounds. Nothing is drawn.
//   first    the first second of a fight whose creatures have only just come: ms of the page's own thread a picture, the mean, the 99th of a hundred, the most
//   then     the rest of it
//   opened   takes unfolded a second, and MB of them;  made: nodes made a second;  alive: sounds and loops, the most at once
//   thread   what the sound thread takes of a second, in ms: the same fight again, mixed as fast as the machine can
// said: two hundred sounds in a fixed order, near and far, without a fight: how far the new mix is from the old one, sample by sample
// --heard keeps the loudness of every 0.4 s and the spectrum of that fight, --against holds this one against it
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const A = process.argv.slice(2), flag = k => A.includes('--' + k) && A.splice(A.indexOf('--' + k), 1).length > 0,
  opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; };
const over = opt('over', ''), prof = flag('profile'), only = opt('only', ''), wk = flag('webkit'), desk = flag('desk'), who = flag('who'), report = flag('report'), secs = +opt('secs', 14), keep = opt('heard', ''), against = opt('against', '');
// limits once the fight is on: ms of the page's thread a picture, on average, and what only one picture in a hundred may go over. (The longest of all is most often the
// machine or the engine: it is told, and falls elsewhere every time)
const MEAN = 0.35, MOST = 2;
const base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')));
const want = A.length ? A : ['shoal', 'kelp', 'parish', 'vents'];
const { chromium, webkit } = createRequire(wk ? '/tmp/wk/x.js' : import.meta.url)('playwright');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  let f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (over && f.includes('/src/audio/') && fs.existsSync(path.join(over, path.basename(f)))) f = path.resolve(over, path.basename(f)); // --over dir: other files of src/audio, to hold two against each other
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  // (a page that is alone gets a clock that counts in millionths)
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' });
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const args = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--js-flags=--min-semi-space-size=256 --max-semi-space-size=256'];
let bad = 0;
const heard = {}, old = against ? JSON.parse(fs.readFileSync(against, 'utf8')) : null, f2 = v => v.toFixed(2);
for (const region of want) {
  const row = {};
  for (const mode of only ? [only] : ['live', 'mixed', 'said']) {
    const browser = wk ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROME, args });
    const page = await browser.newPage({ viewport: { width: 852, height: 393 }, hasTouch: !desk, isMobile: !wk && !desk, deviceScaleFactor: 3 });
    page.on('pageerror', e => (bad++, console.error(region, 'page error:', e.message)));
    page.on('console', m => (m.type() === 'error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) && !/404/.test(m.text()) && (bad++, console.error(region, m.text().slice(0, 300))));
    await page.addInitScript(d => {
      // sound throws dice of its own, so that the fight is the same whatever is done to the sound
      window.RNG = [351, 351];
      window.DICE = 0;
      Math.random = () => { let x = (RNG[DICE] = (RNG[DICE] + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
      const m = window.matchMedia;
      window.matchMedia = q => (/pointer: coarse/.test(q) ? { matches: !d, addEventListener() {}, addListener() {} } : m.call(window, q));
    }, desk);
    await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
    if (wk && mode === 'live') await page.mouse.click(400, 200);
    let bell, cdp;
    if (prof && mode === 'live') {
      cdp = await page.context().newCDPSession(page);
      await cdp.send('Profiler.enable');
      await cdp.send('Profiler.setSamplingInterval', { interval: 100 });
      await page.exposeFunction('profileOn', () => cdp.send('Profiler.start'));
    }
    const t0 = Date.now();
    try { row[mode] = await Promise.race([page.evaluate(COST, { region, secs, mode, who }), new Promise((_, no) => (bell = setTimeout(async () => no(Error('no end to it: ' + (await Promise.race([page.evaluate(() => window.STAGE), new Promise(r => setTimeout(r, 2000, 'script stands still'))])))), 150e3)))]); } catch (e) { bad++; console.error(region, mode, e.message.slice(0, 600)); }
    clearTimeout(bell);
    if (cdp && row.live) told((await cdp.send('Profiler.stop')).profile);
    if (who) console.log(region, mode, Date.now() - t0, 'ms');
    await browser.close();
  }
  const a = row.live, b = row.mixed;
  if (row.said) {
    heard.said = row.said;
    const F = x => new Float32Array(new Uint8Array(Buffer.from(x, 'base64')).buffer), x = F(row.said), o = old && old.said && F(old.said);
    if (o) { let e = 0, d = 0; x.forEach((v, i) => ((e += o[i] * o[i]), (d += (v - o[i]) ** 2))); console.log(`   two hundred sounds: ${f2(10 * Math.log10(x.reduce((a, v) => a + v * v, 0) / e))} dB louder, and what differs lies ${f2(10 * Math.log10(d / e))} dB from the whole`); }
  }
  if (a) {
    console.log(`${region.padEnd(7)} first ${a.first.map(f2).join('/')}  then ${a.then.map(f2).join('/')}  opened ${f2(a.opened)}/s ${f2(a.mb)} MB  made ${a.made.toFixed(0)}/s  alive ${a.alive}+${a.held}  over 2 ms ${a.over} times (a sum of ${f2(a.sham[0])} ms: ${a.sham[1]})  ctx ${a.state} ${a.rate}` + (b ? `  thread ${b.thread.toFixed(1)} ms/s` : ''));
    console.log('   ' + a.late);
    for (const l of a.long) console.log('   ' + l);
    if (who) for (const l of a.by) console.log('      ' + l);
    if (!report && (a.then[0] > MEAN || a.then[1] > MOST)) bad++, console.log(`   over ${MEAN} on average, or ${MOST} in one of a hundred`);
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

// what in src/audio takes the time, and the browser's own functions called from there
function told(P) {
  const N = new Map(P.nodes.map(n => [n.id, n])), up = new Map(), own = new Map();
  for (const n of P.nodes) for (const c of n.children || []) up.set(c, n);
  const mine = n => /\/audio\//.test(n.callFrame.url);
  P.samples.forEach((id, i) => {
    let n = N.get(id), l = '', m = n;
    while (m && !mine(m)) m = up.get(m.id);
    if (!m) return;
    l = m.callFrame.functionName + ':' + (m.callFrame.lineNumber + 1) + (m === n ? '' : ' > ' + n.callFrame.functionName);
    own.set(l, (own.get(l) || 0) + P.timeDeltas[i]);
  });
  const all = [...own].sort((a, b) => b[1] - a[1]), T = all.reduce((a, x) => a + x[1], 0);
  console.log(`   profile, ${(T / 1000).toFixed(0)} ms in all: ` + all.slice(0, 45).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)}`).join(', '));
}

async function COST(o) {
  const say = w => (window.STAGE = w);
  window.FORCE_Q = 1;
  Opt.v.q = 1;
  const rest = ms => new Promise(r => setTimeout(r, ms));
  const init = Snd.init;
  Snd.init = () => {};
  say('boot');
  await App.boot();
  say('ground');
  R.render = () => {};
  const p0 = WebGL2RenderingContext.prototype;
  for (const k of ['drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced']) gl[k] = () => {};
  const DT = 0.016, step = n => { for (let i = 0; i < n; i++) G.update(DT); };
  const settle = async (most = 1e9) => { const t = performance.now(); while ((Work.q.length || Work.waiting || World.jobs.size) && performance.now() - t < most) await rest(4); };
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
  const live = o.mode === 'live';
  let deep = 0, sum = 0, nodes = 0, bytes = 0, opened = 0, by = new Map(), all = new Map();
  const count = (f, n) => function (...a) {
    if (deep) return f.apply(this, a);
    deep++;
    DICE = 1;
    if (!live) try { return f.apply(this, a); } finally { deep--; DICE = 0; }
    const t = performance.now();
    try { return f.apply(this, a); } finally { deep--; DICE = 0; const w = performance.now() - t; sum += w; by.set(n, (by.get(n) || 0) + w); all.set(n, (all.get(n) || 0) + w); }
  };
  const wrap = (x, on) => {
    for (const k of Object.getOwnPropertyNames(x)) {
      const d = Object.getOwnPropertyDescriptor(x, k);
      if (!d || !d.configurable || k === 'constructor' || k === 'thread' || k === 'loudest') continue;
      if (d.set && d.get && on !== 'Snd') Object.defineProperty(x, k, { ...d, set: count(d.set, on + '.' + k + '=') });
      else if (typeof d.value === 'function' && d.writable && !/^class|^\*|^async/.test(Function.prototype.toString.call(d.value).slice(0, 7))) x[k] = count(d.value, on + '.' + k);
    }
  };
  wrap(Snd, 'Snd');
  if (live) {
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
  if (!live) ctx = new OfflineAudioContext(2, Math.ceil((o.secs + 3) * 32000), 32000);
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
  if (!live) {
    const calm = async () => { for (let i = 0, q = 0; i < 4000 && q < 3; i++) { await rest(busy() ? 1 : 0); q = busy() ? 0 : q + 1; } };
    say('sounds');
    await Snd.ready;
    for (const p of ['core', 'more_core', 'moments', 'things', 'rare']) await Snd.need(p);
    say('settle');
    await settle();
    say('calm');
    await calm();
    window.RNG = [77, 77];
    const spent = [0, 0, 0];
    const names = [...new Set(Object.keys(Snd.ix.packs.core.at).map(n => n.replace(/\d+$/, '')))].filter(n => !/^(kit_|wear)/.test(n)).sort();
    if (o.mode === 'said') { G.clearFoes(); G.stop = G.slowT = 0; for (const k of ['around', 'small', 'wears', 'swim', 'stirring', 'suspects', 'sense', 'ahead', 'breathe', 'meadows', 'brushed']) Snd[k] = () => {}; Snd.evs = null; Snd.clock = () => {}; for (const b of Snd.bands) b.stop(0.01); for (const h of [...Snd.held]) h.stop(0.01); }
    let mixing = 0, went = 0, i = 0;
    const N = Math.floor((o.secs + 3) / DT) - 2;
    await new Promise((yes, no) => {
      const next = () => { ctx.suspend(++i * DT).then(async () => {
        mixing += performance.now() - went;
        say(`mixing ${i}: ${mixing | 0} ms, the game ${spent.map(Math.round)}`);
        try {
          if (o.mode === 'said') {
            if (i % 4 === 0 && i > 125) {
              const n = names[(i * 7) % names.length], a = i * 0.7, d = 2 + (i % 5) * 3;
              Snd.play(n, i % 3 ? { p: [Snd.pos[0] + Math.sin(a) * d, Snd.pos[1], Snd.pos[2] + Math.cos(a) * d], v: 0.8, keep: true, ...(i % 8 ? {} : { top: 0.25 }) } : { v: 0.6, keep: true });
            }
            Snd.update(DT);
            await calm();
            if (i < N) next();
            went = performance.now();
            return void ctx.resume();
          }
          if (i === 125) await come();
          if (i > 125) hands();
          const a = performance.now();
          turn();
          const b = performance.now();
          await settle(40);
          const c = performance.now();
          await calm();
          spent[0] += b - a; spent[1] += c - b; spent[2] += performance.now() - c;
        } catch (e) { return no(e); }
        if (i < N) next();
        went = performance.now();
        ctx.resume();
      }, no); };
      next();
      went = performance.now();
      ctx.startRendering().then(b => { window.MIX = b; yes(); }, no);
    });
    if (o.mode === 'said') { const u = new Uint8Array(MIX.getChannelData(0).buffer.slice(0, 4 * 32000 * 14)); let t = ''; for (let i = 0; i < u.length; i += 30000) t += String.fromCharCode(...u.subarray(i, i + 30000)); return btoa(t); }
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
  say('sounds');
  await Snd.ready;
  say('play');
  // what was asked for and did not lie open: it comes late, or not at all
  const late = new Map();
  let asked = 0;
  const pl = Snd.play_;
  Snd.play_ = function (name, q) { const pk = Snd.pick; let n = null; Snd.pick = function (...a) { return (n = pk.apply(this, a)); }; if (!q.again) asked++; try { return pl.call(this, name, q); } finally { Snd.pick = pk; if (n && !q.again && Snd.where[n] && !Snd.buf[n]) late.set(name, (late.get(name) || 0) + 1); } };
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
  if (window.profileOn) await profileOn();
  all.clear();
  let alive = 0, held = 0;
  asked = 0;
  late.clear();
  nodes = bytes = 0;
  opened = Snd.opened;
  // how often this machine itself is late: a little sum each picture, that has nothing to do with sound
  const sham = [];
  const f = () => { const z = performance.now(); let s = 0; for (let i = 0; i < 90000; i++) s += Math.sqrt(i); sham.push(performance.now() - z + s * 1e-15);
    hands(); alive = Math.max(alive, Snd.live.size); held = Math.max(held, Snd.held.size); return turn(); };
  const first = await go(60, f), then = await go(Math.round(o.secs * 60), f), S = (l, s = l.map(x => x[0]).sort((x, y) => x - y)) => [s.reduce((x, y) => x + y) / s.length, s[Math.floor(s.length * 0.99)], s[s.length - 1]], T = o.secs + 1;
  return {
    first: S(first), then: S(then), opened: (Snd.opened - opened) / T, mb: bytes / 1e6 / T, made: nodes / T, alive, held, over: [...first, ...then].filter(x => x[0] > 2).length, sham: [S(sham.map(x => [x]))[0], sham.filter(x => x > 2).length], state: Snd.ctx.state, rate: Snd.ctx.sampleRate,
    late: `${[...late.values()].reduce((x, y) => x + y, 0)} of ${asked} did not lie open: ${[...late].sort((x, y) => y[1] - x[1]).slice(0, 14).map(x => x.join(' ')).join(', ')}`,
    long: [...first.map(x => ['first', ...x]), ...then.map(x => ['then', ...x])].sort((x, y) => y[1] - x[1]).slice(0, 5).map(x => `${x[0]} #${x[2]} ${x[1].toFixed(2)} ms: ${x[3]}`),
    by: [...all].sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, v]) => `${k} ${(v / (T * 60)).toFixed(4)}`),
  };
}
