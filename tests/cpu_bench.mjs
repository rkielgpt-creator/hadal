// node --expose-gc tools/dry.mjs tests/cpu_bench.mjs --here --seed 7 [scene …] [--steps 600] [--runs 3] [--json out.json]
// … shoal_fight --prof /tmp/fight.cpuprofile     also writes a sampling profile of the timed frames only (open it in a browser's devtools)
// … shoal_fight --frames /tmp/fight.json          every timed frame by itself: [µs, frame, blow, update, draw]. The same seed plays the same frames, so the least
//                                                 of each over a few runs is what the frame costs without the machine's other work
//                                                 (with every timed frame's end and cost in it, under frames: [µs, frame, blow, update, draw])
// … shoal_fight --probe file.js                   file.js is one expression, run in the game after the warm-up (to wrap what is to be watched); it gives a
//                                                 function, and what that returns after the last frame is printed
// … shoal_fight --heap /tmp/fight.heapprofile     and who made the garbage, sampled over the same number of frames
// The cost of a frame's script, without a browser: the real game under tools/dry.mjs (WebGL and the page are stand-ins), in heavy but possible scenes.
// For each scene, after a warm-up:
//   update   median and mean milliseconds per G.update over --steps frames, the best of --runs (measured here; a phone is several times slower)
//   worst    the longest single frame (blow + update + draw), and the longest that had a blow in it: the middle one of --runs, since one
//            collection at the wrong moment makes any single run's worst a matter of luck
//   blow     what one wounding blow costs by itself (the edge swept through the body, the wound opened, what flies off): mean and longest
//   up B     bytes sent to the graphics card per frame for damage: skin rows, the wound table, stains on the ground
//   draw     the same for R.render with a stand-in graphics card: only what the script itself does to submit a frame
//   alloc    bytes of garbage made per frame (update and draw together), from V8's used heap between frames; frames in which a collection ran are left out
//   gc       collections during the timed frames, as V8 reports them (scavenges + full)
//   sum      a number made of where everybody stands and how hurt they are at the end, the next number the seeded dice would give, and a hash of
//            every bone matrix and cloth vertex of every measured frame: the same seed must give the same three in two builds that play and
//            move the same, to the bit. (Spoken lines are still timed by the wall clock: once in a while a run of either build differs from
//            its own others. Run it again before believing a difference.)
// Timings on a shared machine are noisy: compare two builds back to back and trust the median.
import v8 from 'node:v8';
import fs from 'node:fs';
import inspector from 'node:inspector';
import { PerformanceObserver } from 'node:perf_hooks';

const A = process.argv.slice(2).filter(a => !/cpu_bench\.mjs$/.test(a));
const opt = (k, d) => {
  const i = A.indexOf('--' + k);
  return i < 0 ? d : A.splice(i, 2)[1];
};
const STEPS = +opt('steps', 600), RUNS = +opt('runs', 3), JSON_OUT = opt('json', ''), PROF = opt('prof', ''), HEAP = opt('heap', ''), FRAMES = opt('frames', ''), PROBE = opt('probe', '');

// who stands where: [id, x, z] around the player, who is put at the origin of the fight
const SCENES = {
  // the first shore as it is met, nobody near: what a quiet walk costs
  shoal_walk: { walk: true },
  // a crowded fight on the first shore
  shoal_fight: { foes: [['chorister', -3, 3.5], ['chorister', 3, 3.5], ['chorister', 0, 6], ['hermit', -1.5, 5], ['mourner', 2, 5]] },
  // the Abbess come down, with two of her singers
  shoal_boss: { foes: [['abbess', 0, 9], ['chorister', -3, 4], ['chorister', 3, 4]], boss: true },
  kelp_fight: { region: 'kelp', foes: [['hollow', -2, 4], ['hollow', 2, 4], ['chorister', -4, 5], ['chorister', 4, 5], ['mourner', 0, 6]] },
  parish_fight: { region: 'parish', foes: [['mourner', -2.5, 4], ['mourner', 2.5, 4], ['chorister', -4, 5], ['chorister', 4, 5], ['hollow', 0, 5.5], ['chorister', 0, 7]] },
  // both keepers of the parish at once: more than the game ever asks
  parish_keepers: { region: 'parish', foes: [['ebb', -3, 6], ['sisters', 3, 6]] },
};

// runs inside the game. a: { scene, steps, runs, heap(), gc() }
const BODY = `
const S = a.scene, must = (x, m) => { if (!x) throw Error(m); };
// Whatever is still being built in the background (ground, skins, routes) is waited for between frames, and the dice are set again once loading is
// over, since loading takes them whenever it happens to finish: so every run plays the same frames and throws the same.
// However long it takes: giving up after so many turns let a busy machine play a frame before the ground under it had come, and the same build
// then walked two ways (BENCH_LATE counts the times the old limit would have been passed).
const settle = async () => { const t = performance.now(); for (let i = 0; Work.q.length || Work.waiting || World.jobs.size; i++) { if (i === 400) window.BENCH_LATE = (window.BENCH_LATE || 0) + 1; must(performance.now() - t < 120000, 'the work in the background never ends'); Work.run(50); await wait(0); } };
const steps = async k => { for (let i = 0; i < k; i++) { await settle(); step(1); } };
must(random.seed, 'run with --seed');
if (!window.BENCH_UP) {
  // the title's own frames leave timers behind them (who looks where next): they get their dice too
  const title = G.title;
  G.title = function () { random.seed(5); G.title = title; return title.apply(this, arguments); };
  await boot();
  Work.ms = 100;
  G.pause = async () => {};
  Snd.init = () => {};
  Opt.v.shake = 0;
  // the lantern stirs with a spoken line, by the wall clock: here it keeps still
  Voice.loud = () => 0;
  // and he listens while one is spoken, by the wall clock too: here a line lasts as long in frames as it does in seconds
  const say = Voice.say;
  Voice.say = function (id, o) { const d = say.call(this, id, o); if (this.now) this.now.g = G.time; return d; };
  Voice.left = function () { const n = this.now; return n && !n.off ? max(0, n.dur - (G.time - n.g)) : 0; };
  // what goes to the card for damage, by who sends it
  const sent = (window.BENCH_SENT = { skin: 0, table: 0, stain: 0, who: '' });
  const by = (o, k, who) => { const f = o[k]; o[k] = function () { const w = sent.who; sent.who = who; try { return f.apply(this, arguments); } finally { sent.who = w; } }; };
  by(Hide.prototype, 'flush', 'skin'); Coat.prototype.flush = Hide.prototype.flush;
  by(GoreTable, 'upload', 'table');
  by(Stains, 'flush', 'stain'); by(Stains, 'chill', 'stain');
  const sub = gl.bufferSubData, tex = gl.texSubImage2D;
  gl.bufferSubData = function (t, at, d, from, len) { if (sent.who) sent[sent.who] += len === undefined ? d.byteLength : len * d.BYTES_PER_ELEMENT; return sub.apply(this, arguments); };
  gl.texSubImage2D = function (t, l, x, y, w, h, f, ty) { if (sent.who) sent[sent.who] += w * h * (f === gl.RGBA ? 4 : f === gl.RG ? 2 : 1) * (ty === gl.FLOAT ? 4 : ty === gl.HALF_FLOAT ? 2 : 1); return tex.apply(this, arguments); };
  await settle();
  random.seed(112);
  UI.start(true, 0, 112);
  await World.regrowing;
  await steps(525);
  window.BENCH_UP = 1;
}
if (S.region && G.region !== S.region) {
  must(await G.travel(S.region, { seed: 351, quiet: true }), 'cannot travel to ' + S.region);
  await App.follow;
  await settle();
  random.seed(a.seed);
  await steps(60);
}
const p = G.player, I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 };
Input.read = () => I;
Input.take = () => [];
const view = () => R.render(G.focus || p.pos);
const fs = [];
let at = [p.pos[0], p.pos[1], p.pos[2]], yaw = p.yaw || 0;
await settle();
random.seed(a.seed);
if (S.foes) {
  G.clearFoes();
  await steps(2);
  const c = cos(yaw), s = sin(yaw);
  for (const [id, x, z] of S.foes) {
    const sp = G.spawnFoe(id, { x: at[0] + x * c + z * s, z: at[2] - x * s + z * c, yaw: yaw + PI, trait: false });
    await sp.ready;
    must(sp.foe, 'no ' + id);
    fs.push(sp.foe);
  }
  await steps(60);
  for (let i = 0; i < 2000 && !fs.every(f => f.hides && f.hides.length); i++) { await wait(5); await settle(); }
  must(fs.every(f => f.hides && f.hides.length), 'somebody cannot be hurt');
  if (S.boss) { fs[0].intro(); for (let i = 0; i < 1500 && fs[0].state === 'intro'; i++) step(1); }
  for (const f of fs) { f.dormant = false; f.hp = f.maxHp = 9000; f.stanceMax = 1e9; }
}
p.hp = p.maxHp = 1e6;
// the same blows in every build: a cut through one creature after another, as tests/wounds.js makes them
const swing = (f, h, side, heavy) => {
  const d = [side, -0.3 * side, 0.15], o = vadd(f.core(), [0, h, -1.5]), tip = q => vadd(q, [0, 0, 1.7]), a0 = vmad(o, d, -0.5), a1 = vmad(o, d, 0.5);
  Wounds.swing({ who: p, a0, b0: tip(a0), a1, b1: tip(a1), kind: 'cut', power: heavy ? 1.7 : 1, ed: [0, 1, 0], dt: 0.05, blade: u => vlerp(o, tip(o), u) });
  f.hurt(1, 1, { p: vadd(f.core(), [0, h, -0.2]), dir: [0, 0, 1], swing: vnorm(d), by: p, heavy });
};
random.seed(a.seed);
let n = 0, hit = -1;
const blows = [];
const frame = async () => {
  n++;
  hit = -1;
  await settle();
  if (S.walk) { I.mag = 1; I.yaw = yaw + 0.6 * sin(n * 0.01); I.run = n % 400 > 200; }
  else {
    p.hp = 1e6;
    if (n % 45 === 0) p.press(n % 180 === 0 ? 'heavy' : 'atk');
    if (n % 210 === 100) p.press('roll');
    const live = fs.filter(f => !f.dead && !f.gone);
    if (n % 50 === 25 && live.length) { const f = live[(n / 50 | 0) % live.length], k = n / 50 | 0, t = performance.now(); swing(f, [0.2, 0, -0.2, 0.35][k & 3], k & 1 ? 1 : -1, !(k % 3)); hit = performance.now() - t; }
    if (n % 240 === 120 && live.length) Wounds.burn(live[(n / 240 | 0) % live.length], live[0].core(), 0.6, 1);
    // one falls a third of the way in, for what a death throws about
    if (n === 200 && live.length > 2) { const f = live[live.length - 1]; f.hp = 1; f.hurt(50, 1, { p: f.core(), dir: [0, 0, 1], by: p, heavy: true }); }
  }
};
for (let i = 0; i < 240; i++) { await frame(); G.update(1 / 60); view(); }
const mid = l => l.slice().sort((x, y) => x - y)[l.length >> 1], mean = l => l.reduce((x, y) => x + y, 0) / l.length;
const up = [], dr = [], gcs = [], wf = [], wh = [], bm = [], bx = [];
const probe = a.probe ? (0, eval)(a.probe) : null;
await a.prof(1);
for (let r = 0; r < a.runs; r++) {
  const u = new Float64Array(a.steps), d = new Float64Array(a.steps);
  a.gc();
  await wait(5);
  const g0 = a.gcs();
  let w = 0, wb = 0, b = 0, bn = 0, bw = 0;
  for (let i = 0; i < a.steps; i++) {
    await frame();
    const t0 = performance.now();
    G.update(1 / 60);
    const t1 = performance.now();
    view();
    u[i] = t1 - t0; d[i] = performance.now() - t1;
    const all = u[i] + d[i] + max(0, hit);
    a.mark(n, hit, u[i], d[i]);
    if (all > w) w = all;
    if (hit >= 0) { b += hit; bn++; if (hit > bw) bw = hit; if (all > wb) wb = all; }
  }
  wf.push(w); wh.push(wb); bm.push(bn ? b / bn : 0); bx.push(bw);
  await wait(5);
  gcs.push(a.gcs() - g0);
  up.push([mid(u), mean(u)]); dr.push([mid(d), mean(d)]);
}
await a.prof(0);
// the garbage last, when everything that is going to be compiled has been: cold code makes far more of it than the game does after a minute
// every bone matrix and cloth vertex of every frame goes into one number: the picture's moving parts, to the last bit
let pic = 2166136261;
const look = u => { for (let i = 0; i < u.length; i++) pic = Math.imul(pic ^ u[i], 16777619); };
R.bones32 = new Uint32Array(R.bones.buffer, R.bones.byteOffset, R.bones.length);
a.gc();
let bytes = 0, clean = 0, h0 = a.heap();
const sent = window.BENCH_SENT;
sent.skin = sent.table = sent.stain = 0;
for (let i = 0; i < a.steps; i++) {
  await frame(); G.update(1 / 60); view();
  const h = a.heap();
  if (h >= h0) { bytes += h - h0; clean++; }
  look(R.bones32);
  for (const c of R.cloths) look(c.vd32 || (c.vd32 = new Uint32Array(c.vd.buffer)));
  h0 = a.heap();
}
const sentNow = [sent.skin / a.steps, sent.table / a.steps, sent.stain / a.steps].map(round);
if (await a.heapProf(1)) {
  for (let i = 0; i < a.steps; i++) { await frame(); G.update(1 / 60); view(); }
  await a.heapProf(0);
}
// the boxes round a body's skin and its triangles are made once (anBoxes, anRuns): nothing may have moved a vertex since
let moved = '';
for (const h of Wounds.hides) {
  const an = h.an, same = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]);
  if (an && an.box && !(same(anBoxes(an.pos, an.n), an.box) && same(anRuns(an.d.ix, an.tb, an.to, an.nb, an.pos, new Uint32Array(an.nb + 1)), an.runs))) moved = 'a body moved under its boxes';
}
let sum = p.pos[0] * 3 + p.pos[2] * 7 + p.st;
for (const f of fs) sum += f.gone ? 1 : f.pos[0] * 3 + f.pos[2] * 7 + f.hp * 0.01;
const best = l => [min(...l.map(x => x[0])), min(...l.map(x => x[1]))];
return { foes: G.foes.length, rnd: Math.random(), pic: (pic >>> 0).toString(16), update: best(up), draw: best(dr), worst: [mid(wf), mid(wh)], blow: [mid(bm), mid(bx)], sent: sentNow, alloc: clean ? bytes / clean : -1, gc: mid(gcs), sum: +sum.toFixed(4), probe: probe ? probe() : undefined, err: App.err || moved };
`;

export default async ({ js }) => {
  if (!globalThis.gc) throw Error('run node with --expose-gc');
  let gcs = 0;
  const ob = new PerformanceObserver(l => (gcs += l.getEntries().length));
  ob.observe({ entryTypes: ['gc'] });
  // what asking V8 for the heap costs by itself is taken off again
  const heap = () => v8.getHeapStatistics().used_heap_size;
  let own = 0;
  for (let k = 0; k < 5; k++) {
    let h0 = heap(), b = 0, c = 0;
    for (let i = 0; i < 2000; i++) {
      const h = heap();
      if (h >= h0) (b += h - h0), c++;
      h0 = h;
    }
    own = b / c;
  }
  const ses = PROF || HEAP ? new inspector.Session() : null, post = (m, o) => new Promise((ok, no) => ses.post(m, o, (e, r) => (e ? no(e) : ok(r))));
  if (ses) ses.connect(), await post('Profiler.enable'), await post('Profiler.setSamplingInterval', { interval: +(process.env.PROF_US || 100) });
  const prof = async on => {
    if (!PROF) return;
    if (on) return post('Profiler.start');
    fs.writeFileSync(PROF, JSON.stringify(Object.assign((await post('Profiler.stop')).profile, { frames })));
  };
  // with a profile, when each timed frame ended on the profile's own clock and what it took, so that the slow ones can be looked at alone
  let frames = [];
  const mark = PROF || FRAMES ? (n, hit, u, d) => frames.push([Number(process.hrtime.bigint() / 1000n), n, hit, u, d]) : () => {};
  const heapProf = async on => {
    if (!HEAP) return false;
    if (on) return await post('HeapProfiler.startSampling', { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }), true;
    fs.writeFileSync(HEAP, JSON.stringify((await post('HeapProfiler.stopSampling')).profile));
  };
  const names = A.filter(a => !/^--/.test(a) && SCENES[a]), out = {};
  const f1 = v => v.toFixed(3).padStart(8), row = (...c) => console.log(c.join(' '));
  row('scene'.padEnd(15), 'foes', ' upd med', 'upd mean', 'draw med', 'draw mean', '   worst', 'worst hit', 'blow mean', 'blow max', 'alloc B/frame', '  gc', ' up B/frame skin table stain', '  sum, dice, bones+cloth');
  for (const name of names.length ? names : Object.keys(SCENES)) {
    const r = await js(BODY, { scene: SCENES[name], seed: 7 + Object.keys(SCENES).indexOf(name), steps: STEPS, runs: RUNS, heap, gc: globalThis.gc, gcs: () => gcs, prof, heapProf, mark, probe: PROBE && fs.readFileSync(PROBE.split(',')[0], 'utf8'), probe2: PROBE && PROBE.split(',')[1] && fs.readFileSync(PROBE.split(',')[1], 'utf8') });
    if (r.probe !== undefined) console.log(JSON.stringify(r.probe));
    r.alloc = Math.max(0, Math.round(r.alloc - own));
    out[name] = r;
    row(name.padEnd(15), String(r.foes).padStart(4), f1(r.update[0]), f1(r.update[1]), f1(r.draw[0]), f1(r.draw[1]), f1(r.worst[0]), f1(r.worst[1]) + ' ', f1(r.blow[0]) + ' ', f1(r.blow[1]), String(r.alloc).padStart(13), String(r.gc).padStart(4), ' ', r.sent.map(x => String(x).padStart(8)).join(''), ' ', r.sum, r.rnd.toFixed(6), r.pic, r.err);
  }
  ob.disconnect();
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(out, null, 1));
  if (FRAMES) fs.writeFileSync(FRAMES, JSON.stringify(frames));
};
