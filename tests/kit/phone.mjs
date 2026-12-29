// A phone that nobody here has, as far as it can be reasoned out, against the game's real pacing: App.loop, beat, doubt and pace (src/sys/main.js), the Governor and the Diary.
//   import { phone, DAY } from './kit/phone.mjs';  const r = phone({ need: 12, story: DAY });  r.fight.half, r.rows, r.text …
//   node tests/kit/phone.mjs need=13 pipe=0 clock=lazy secs=300 [trace=1] [text=1]      prints what happened, ten seconds a line
// What is modelled, and why it is believed:
//  · The screen turns 60 times a second (30 in Low Power Mode). The browser calls the game at a turn only when the page is free.
//  · Script takes its time. Then the page is held until the other process has written the picture down for the card (the hand-over), and for as long as more than `pipe`
//    pictures are still under way: a card that falls behind holds the page, and the game sees gaps of two turns.
//  · The card takes need × (a share that does not depend on the points + one that does) ÷ its clock. A phone lowers that clock until the work just fills the time between two
//    pictures (`clock`: quick, lazy, sleeper, fixed) and raises it when work is left over: so what the card "takes" says little about what it could do.
//    A page that is opened blurs what is under it, and that is work enough to bring the clock up.
//  · Heat: work done at a high clock warms the phone; warm, it is a little slower; hot, the system halves the card and keeps it so until it has cooled a good deal.
//  · A fight costs the card half as much again as walking, rising for two seconds from the moment foes notice him, and more script and calls. A great foe comes with a scene,
//    a few pictures that stall (things drawn for the first time) and costs four fifths more.
//  · The renderer draws into a part of its targets (R.scale: free, and a little more of the work stays than when they are made smaller). Targets that are made anew cost the
//    next picture `made` ms; with free=0 every change of size is such a making, as it was before R.scale.
// What it tells: what the player would have seen. A hitch is a picture that stayed on the screen longer than the pace says.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// five minutes of play: three fights, a page that is opened, a great foe
// (he stands still for a moment now and then, as everybody does)
export const DAY = [{ still: [8, 13] }, { fight: [40, 58] }, { still: [66, 70] }, { fight: [80, 92] }, { page: [110, 116] }, { fight: [130, 165] }, { still: [180, 186] }, { great: [200, 250] }, { still: [270, 276] }];
// how the card's clock follows its work. target: the share of the time it likes to be busy; up, down: how fast it follows; floor: its slowest
export const CLOCKS = {
  quick: { target: 0.85, up: 1.6, down: 0.5, floor: 0.35 },
  lazy: { target: 0.85, up: 0.4, down: 0.5, floor: 0.35 },
  eager: { target: 0.6, up: 1.6, down: 0.3, floor: 0.35 }, // one that keeps much of its time free: the only kind that holds sixty where nothing may be under way (pipe 0)
  sleeper: { sleeper: 1, floor: 0.45 }, // only a card that is nearly full speeds up, and one whose pictures come slowly slows down
  fixed: { fixed: 1, floor: 1 },
};
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export function phone(o = {}) {
  const { dir = HOME, need = 11, pipe = 1, clock: kind = 'quick', secs = 300, seed = 5, hold = 0, fps = 1, q = 1, story = DAY, heat = null, made = 30, free = true } = o;
  const { script = 3.6, hand = 1.5, title = 0, store: kept = {}, spikes = 1, setup = null } = o;
  const K = typeof kind === 'string' ? CLOCKS[kind] : kind;
  let now = 0, rnd = seed;
  const R01 = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  const timers = [], store = new Map(Object.entries(kept)), subs = {};
  const later = (f, ms) => { timers.push([now + (ms || 0), f]); timers.sort((a, b) => a[0] - b[0]); };
  let cur = { done: 0 }, holdMs = 0, asks = 0;
  const ctx = {
    console, Math, JSON, max: Math.max, min: Math.min, round: Math.round, floor: Math.floor, abs: Math.abs, sqrt: Math.sqrt, clamp, sat: x => clamp(x, 0, 1), lerp: (a, b, t) => a + (b - a) * t,
    performance: { now: () => now },
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => void store.set(k, String(v)), removeItem: k => void store.delete(k) },
    sessionStorage: { getItem: () => null, setItem() {} },
    document: { hidden: false, addEventListener() {} },
    window: { MessageChannel: 1 },
    navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1', hardwareConcurrency: 6 },
    matchMedia: () => ({ matches: false }), devicePixelRatio: 3, requestAnimationFrame: () => 0, setTimeout: later,
    MessageChannel: class { constructor() { const a = (this.port1 = {}); this.port2 = { postMessage: () => later(() => a.onmessage && a.onmessage({}), holdMs) }; } },
    G: { mode: 'play', combat: false, cut: 0, foes: [], player: { pos: [0, 0, 0], state: 'move', sp: 3, dead: false }, region: 'kelp', bossF: null },
    Layer: { top: null, stack: [] }, Work: { ms: 6, share: 8, q: [], turn() {} }, Probe: { on: false, mark() {} }, Stage: { w: 852, h: 393, fit() {} },
    Perf: { off: {}, mark() {}, end() {}, turn() {}, take: () => [] },
    R: { scaleMul: 1, outMul: 0, Q: { up: [0.62, 1], px: 0.85e6 }, main: { w: 1069, h: 493 }, ow: 1357, oh: 626 },
    Opt: { get: k => ({ hold, fps })[k] }, Bus: { on: (k, f) => void (subs[k] ||= []).push(f), emit: (k, e) => (subs[k] || []).forEach(f => f(e)) },
    Snd: { live: { size: 12 }, update() {} }, Mesh: { tris: 140e3 }, Update: { version: 'model', name: 'on a made-up phone' }, FX: {}, UI: {}, Save: {}, Input: { L: { id: null }, R: { id: null } },
    // Safari: the card has no clock of its own, a fence stands behind the last call of a picture and may be asked
    gl: { getExtension: () => null, fenceSync: () => cur, flush() {}, deleteSync() {}, getSyncParameter: s => (asks++, (now += now >= s.done ? 0.2 : 1), (mainFree = Math.max(mainFree, now)), now >= s.done ? 7 : 0) /* to ask is to wait for the other process: longer while it is busy */, SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 2, SIGNALED: 7, bindFramebuffer() {}, readPixels: () => wait() },
  };
  vm.createContext(ctx);
  const src = ['governor', 'main', 'diary'].map(f => fs.readFileSync(path.join(dir, 'src/sys', f + '.js'), 'utf8')).join('\n');
  vm.runInContext(src + '\n;globalThis.the = { App, Governor, Diary };', ctx, { filename: 'sys.js' });
  const { App, Governor, Diary } = ctx.the, { G, R, Layer } = ctx;
  if (free) R.scale = k => void (R.scaleK = clamp(k, 0.25, 1)); // as Prism makes it: a share of the points of the targets as they were made, for nothing
  Object.assign(App, { q, qmode: 'auto', auto0: q, how: 'for a model', card: 'a made-up card' });
  // ───── the world: what happens when
  const cutLen = 4, stalls = [];
  for (const e of story) if (e.great) stalls.push([e.great[0] + cutLen + 0.1, 90], [e.great[0] + cutLen + 0.5, 60], [e.great[0] + cutLen + 1, 45]);
  for (const e of story) if (e.fight && e.first) stalls.push([e.fight[0] + 2.2, 50], [e.fight[0] + 3, 40]);
  stalls.sort((a, b) => a[0] - b[0]);
  const world = s => {
    const w = { load: 1, fight: 0, cut: false, page: false, lpm: false, slow: 1, still: false };
    for (const e of story) {
      const sp = e.fight || e.great;
      if (sp) {
        const a = sp[0] + (e.great ? cutLen : 0), k = e.k || (e.great ? 1.8 : 1.5), lead = e.lead === undefined ? 2 : e.lead;
        if (e.great && s >= sp[0] && s < a) w.cut = true;
        if (s >= a && s < sp[1]) w.fight = e.great ? 2 : 1;
        if (s >= a && s < sp[1] + 3) w.load = Math.max(w.load, 1 + (k - 1) * Math.min(lead ? clamp((s - a) / lead, 0, 1) : 1, 1 - clamp((s - sp[1]) / 3, 0, 1)));
      }
      if (e.page && s >= e.page[0] && s < e.page[1]) w.page = true;
      if (e.still && s >= e.still[0] && s < e.still[1]) w.still = true;
      if (e.lpm && s >= e.lpm[0] && s < e.lpm[1]) w.lpm = true;
      if (e.slow && s >= e.slow[0] && s < e.slow[1]) w.slow = e.slow[2]; // the card is that much slower for a while, for whatever reason
    }
    return w;
  };
  // ───── the phone
  let clock = 1, util = 0.6, temp = 0.3, slowed = false, lastDone = 0, mainFree = 0, lastT0 = 0, anew = 0, lastPx = 1, W = world(0);
  const dones = [], pend = [], work = [];
  let gapMs = 16, tail = -1e9, weighedT = -1e9;
  // the fastest the card may run now: warm it is a little slower, hot the system halves it; Low Power Mode holds it down as well
  const top = () => ((slowed ? 0.55 : 1 - (heat && heat.sudden ? 0 : 0.15) * clamp((temp - 0.65) / 0.15, 0, 1)) * (W.lpm ? 0.7 : 1)) / W.slow; // (heat.sudden: no warning before the system steps in)
  const mk = () => ({ secs: 0, pics: 0, half: 0, px: 0, least: 9, hitch: 0, made: 0, mid: 0, naps: 0, hushes: 0, steps: 0, worst: 0, turns: 0 });
  const sum = { fight: mk(), rest: mk(), asks: 0, hot: 0, slowed: 0, power: 0, n: 0, dropped: 0, trace: [] };
  const reg = () => (W.fight || W.tail ? sum.fight : sum.rest);
  const px = () => R.scaleMul * (R.scaleK || 1);
  App.resize = () => { const k = R.scaleMul; if (k !== lastPx) { lastPx = k; anew = made; reg().made++; if (W.fight && now / 1000 - noticed > 1) reg().mid++; } }; // mid: in the middle of a fight, later than a second after they noticed him
  const wake = Governor.wake, set = Governor.set;
  Governor.wake = function () { (W.fight || now / 1000 - tail < 3.5 ? sum.fight : sum.rest).naps++; sum.trace.push([+(now / 1000).toFixed(1), 'nap']); return wake.call(this); };
  Governor.set = function (i, why) { const at = this.at, p = this.now.px, e = App.every, r = set.call(this, i, why); if (this.at !== at || this.now.px !== p || App.every !== e) { reg().steps++; sum.trace.push([+(now / 1000).toFixed(1), 'step ' + this.at, 'px ' + this.now.px, '1/' + App.every, why || '']); } return r; };
  // pictures drawn on end while a page is open, and the wait for their last point: the card works them off, and its clock comes up while it does
  let owed = 0, owedT = 0;
  R.render = () => { if (!owed) owedT = now; owed += need * W.load * (free ? 0.45 + 0.55 * px() : 0.36 + 0.64 * px()) * (Governor.now.eco ? 0.94 : 1); now += 2; };
  const wait = () => {
    let tt = Math.max(owedT + 2, lastDone); // (the card begins while the next picture is still being sent)
    const t0 = tt;
    while (owed > 1e-6) {
      const dt = Math.min(2, owed / clock);
      tt += dt; owed -= dt * clock;
      util += (1 - util) * (1 - Math.exp(-dt / 40));
      if (K.sleeper) clock *= util > 0.93 ? 1.03 ** (dt / 16.7) : 1;
      else if (!K.fixed) clock *= 1 + (util - K.target) * (util > K.target ? K.up : K.down) * (dt / 60);
      clock = clamp(clock, Math.min(K.floor, top()), top());
    }
    work.push([t0, tt]);
    owed = 0;
    lastDone = tt;
    now = mainFree = Math.max(now, tt);
    sum.weighs = (sum.weighs || 0) + 1;
  };
  App.frame = function () {
    const s = now / 1000, t0 = now, tick = W.lpm ? 2000 / 60 : 1000 / 60;
    const more = Governor.extra ? Governor.extra() : 0; // he stands still and the card is weighed: so many pictures more in this turn
    let S = script * (W.fight ? 1.5 : 1) * (spikes && R01() < 0.01 ? 4 : 1) + anew + more * 2;
    anew = 0;
    while (stalls.length && stalls[0][0] <= s) S += stalls.shift()[1];
    const t1 = t0 + S, p = px();
    clock = Math.min(clock, top());
    const C = ((1 + more) * need * W.load * (spikes && R01() < 0.0125 ? 1.7 : 1) * (free ? 0.45 + 0.55 * p : 0.36 + 0.64 * p) * (Governor.now.eco ? 0.94 : 1)) / clock;
    const sent = t1 + hand * (W.fight ? 1.7 : 1), from = Math.max(sent, lastDone), done = (lastDone = from + C);
    dones.push(done);
    work.push([from, done]);
    if (dones.length > 8) dones.shift();
    const wait = pipe === 0 ? done : dones.length > pipe ? dones[dones.length - 1 - pipe] : 0;
    mainFree = Math.max(sent, wait);
    holdMs = mainFree - t1;
    cur = { done };
    pend.push([done, p, !!Governor.nap]);
    const asked = Governor.begin();
    now = t1;
    if (asked) Governor.end(asked);
    App.worked = S / 1000;
    if (asked) Governor.handed();
    gapMs = t0 - lastT0;
    lastT0 = t0;
  };
  // a turn of the screen has passed: the card's clock follows its work (the share of the time it was busy), and work at a high clock warms the phone
  const card = (t, tick) => {
    let on = 0;
    while (work.length && work[0][1] <= t - tick) work.shift();
    for (const [a, b] of work) on += Math.max(0, Math.min(b, t) - Math.max(a, t - tick));
    const busy = W.page ? 0.9 : Math.min(1, on / tick), cap = top();
    util += (busy - util) * (1 - Math.exp(-tick / 40));
    if (K.sleeper) clock *= util > 0.93 ? 1.03 : util < 0.8 && gapMs > 25 ? 0.985 : 1;
    else if (!K.fixed) clock *= 1 + (util - K.target) * (util > K.target ? K.up : K.down) * (tick / 60);
    clock = K.fixed ? cap : clamp(clock, Math.min(K.floor, cap), cap);
    const power = 0.1 + 0.9 * busy * clock ** 3;
    sum.power += power * tick;
    sum.n += tick;
    if (heat) {
      temp += (power - temp) * (1 - Math.exp(-tick / 1000 / (heat.tau || 60)));
      if (temp > (heat.at || 0.8)) slowed = true;
      else if (temp < (heat.cool || 0.6)) slowed = false;
      sum.hot = Math.max(sum.hot, temp);
      if (slowed) sum.slowed += tick / 1000;
    }
  };
  App.setRate(fps === 1 ? 1 : fps);
  Governor.kept();
  if (title) Governor.weigh(title);
  if (setup) setup(ctx.the, ctx);
  // ───── time
  let t = 0, lastShown = 0, sec = 0, n = 0, pxs = 0, hit = 0, was = 0, hushed = 0, shownEvery = 1, noticed = 0;
  const rows = [], perSec = [];
  let row = { n: 0, px: 0, hit: 0, worst: 0 };
  while (t < secs * 1000) {
    const s = t / 1000;
    W = world(s);
    if (W.fight && !was) noticed = s;
    if (W.fight) tail = s;
    W.tail = s - tail < 5; // what flies about for a moment after the last one has fallen still belongs to the fight
    const tick = W.lpm ? 2000 / 60 : 1000 / 60;
    t += tick;
    // what the screen shows at this turn: the newest picture that is through the card
    let got = null;
    while (pend.length && pend[0][0] <= t) { if (got) sum.dropped++; got = pend.shift(); }
    const quiet = W.page || W.cut || hushed > 0 || Governor.nap || Governor.sw || s - weighedT < 0.3;
    if (Governor.sw) weighedT = s, sum.weighing = (sum.weighing || 0) + tick / 1000;
    if (got) {
      const turns = (t - lastShown) / tick, r = reg();
      if (!quiet && lastShown && turns > shownEvery + 0.5) { hit++; r.hitch++; row.hit++; r.worst = Math.max(r.worst, t - lastShown); row.worst = Math.max(row.worst, t - lastShown); }
      lastShown = t;
      n++; pxs += got[1]; r.pics++; r.px += got[1]; if (!got[2]) r.least = Math.min(r.least, got[1]); /* (not the small pictures that wake a card) */ row.n++; row.px += got[1];
    }
    if (t >= (sec + 1) * 1000) {
      const r = reg();
      r.secs++;
      if (!quiet && n < 0.75 * (1000 / tick)) r.half++;
      if (App.every > 1) r.turns++; // seconds in which the game itself left turns out
      perSec.push([sec + 1, n, n ? pxs / n : 0, hit, W.fight, App.every, +clock.toFixed(2), +temp.toFixed(2), Governor.at, Governor.sw ? 1 : 0]);
      sec++; n = pxs = hit = 0;
      if (sec % 10 === 0) { rows.push([sec, Math.round(row.n / 10), row.n ? Math.round((100 * row.px) / row.n) : 0, row.hit, Math.round(App.hz), +clock.toFixed(2), +temp.toFixed(2), Governor.at, Math.round(row.worst)]); row = { n: 0, px: 0, hit: 0, worst: 0 }; }
    }
    card(t, tick);
    while (timers.length && Math.max(timers[0][0], mainFree) <= t) { const [due, f] = timers.shift(); now = Math.max(due, mainFree, now); f(); }
    if (mainFree > t) continue; // the page is held: this turn passes without a call
    now = t;
    G.combat = !!W.fight; G.cut = W.cut ? 1 : 0; G.bossF = W.fight === 2 ? {} : null; G.player.sp = W.still ? 0 : 3;
    if (W.fight === 2 && was !== 2) ctx.Bus.emit('boss', { foe: G.bossF, phase: 'start' });
    was = W.fight;
    App.paused = W.page; Layer.top = W.page ? {} : null;
    const h = App.hush;
    App.loop(t + (R01() - 0.5) * 0.6);
    shownEvery = App.every;
    if (App.hush > h) (W.fight || s - tail < 3.5 ? sum.fight : sum.rest).hushes++;
    if (App.hush > h && !W.still && !W.page) sum.blinks = (sum.blinks || 0) + 1; // blinks he could see: the sea stood still while he moved
    hushed = App.hush ? 3 : hushed - 1;
  }
  sum.asks = asks;
  sum.power /= sum.n || 1;
  for (const k of ['fight', 'rest']) { const r = sum[k]; r.fps = r.secs ? +(r.pics / r.secs).toFixed(1) : 0; r.px = r.pics ? +(r.px / r.pics).toFixed(3) : 0; }
  return { ...sum, rows, perSec, text: Diary.text(), the: ctx.the, store: Object.fromEntries(store) };
}
// one line for ten seconds: pictures a second / points % / hitches [screen] [warmth]
export const lines = r => r.rows.map(x => `${x[0]}: ${x[1]}/${x[2]}/${x[3]}${x[4] < 50 ? ' (screen ' + x[4] + ')' : ''}${x[6] > 0.75 ? ' hot ' + x[6] : ''}`).join('  ');
export const brief = r => `fights: ${r.fight.fps} fps, ${r.fight.half} of ${r.fight.secs} s at half the rate, points ${Math.round(r.fight.px * 100)}% (least ${Math.round(r.fight.least * 100)}), ${r.fight.hitch} hitches (worst ${Math.round(r.fight.worst)} ms), targets made anew ${r.fight.made} (${r.fight.mid} in the middle), naps ${r.fight.naps}, blinks ${r.fight.hushes} | at rest: ${r.rest.fps} fps, ${r.rest.half} s at half, points ${Math.round(r.rest.px * 100)}%, ${r.rest.hitch} hitches, made ${r.rest.made} | power ${r.power.toFixed(2)}${r.hot ? `, warmest ${r.hot.toFixed(2)}, slowed by the system ${Math.round(r.slowed)} s` : ''}`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('=')).map(([k, v]) => [k, isNaN(+v) ? v : +v]));
  if (a.heat) a.heat = { tau: a.heat };
  if (a.story) a.story = JSON.parse(a.story);
  const r = phone(a);
  console.log(`[until s] pictures a second / points % / hitches\n${lines(r)}\n${brief(r)}`);
  if (a.trace) console.log(r.trace.map(x => x.join(' ')).join('\n'));
  if (a.text) console.log(r.text);
}
