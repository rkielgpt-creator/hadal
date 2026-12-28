// node tools/dry.mjs tests/pacing.js --seed 112
// Frame pacing, the quiet states and the detail controller, against a made-up screen and a made-up graphics card.
// The screen asks at its own rate (with a wobbling clock); a frame that costs more than one refresh makes the next ask late.
const check = (x, why) => { if (!x) throw Error(why); };
await boot();
requestAnimationFrame = () => 0; // the loop is turned by hand here
const frame = App.frame, out = {};
let drawn = [], cost = () => 0, rnd = 7;
const wob = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647 - 0.5) * 1.2; // ±0.6 ms
App.frame = dt => { drawn.push([now, dt]); busy = cost(App.lv, now / 1000) * 1000; };
let now = 1000, busy = 0;
// turn the screen for s seconds at hz
const turn = (hz, s) => {
  const r = 1000 / hz, end = now + s * 1000;
  drawn = [];
  while (now < end) {
    const from = drawn.length ? drawn[drawn.length - 1][0] : -1e9;
    do now += r; while (now < from + busy - 0.01);
    busy = busy && now >= from + busy - 0.01 ? 0 : busy;
    App.loop(now + wob());
  }
  if (drawn.length < 2) return { n: drawn.length, fps: 0 };
  const gaps = drawn.slice(1).map((d, i) => d[0] - drawn[i][0]);
  return { fps: (drawn.length - 1) / ((drawn[drawn.length - 1][0] - drawn[0][0]) / 1000), lo: Math.min(...gaps), hi: Math.max(...gaps), time: drawn.reduce((a, d) => a + d[1], 0), n: drawn.length };
};
const fresh = () => { App.hz = App.ri = 0; App.rd.length = 0; App.pace(); };
Opt.set('q', 1); // a fixed level: pacing alone
G.mode = 'play';

// ── 1. even turns at every screen rate, and never fewer than were asked for
const want = { 60: { 60: 60, 90: 90, 120: 60, 144: 72, 240: 60 }, 30: { 60: 30, 90: 30, 120: 30, 144: 28.8 }, 0: { 60: 60, 120: 120 } };
out.pace = {};
for (const f of [60, 30, 0]) {
  Opt.set('fps', f);
  check(App.fps === f && Opt.get('fps') === f, 'rate not taken');
  for (const hz in want[f]) {
    fresh();
    turn(+hz, 1.5); // the screen is being measured
    const r = turn(+hz, 4), w = want[f][hz];
    check(abs(r.fps - w) < 0.5, `asked ${f} on ${hz} Hz, drew ${r.fps.toFixed(1)}`);
    check(r.hi - r.lo < 0.01, `uneven turns at ${f} on ${hz} Hz: ${r.lo.toFixed(1)} to ${r.hi.toFixed(1)} ms`);
    check(abs(r.time - 4) < 0.05, `game time ran ${r.time.toFixed(3)} s in 4 s at ${f} on ${hz} Hz`);
    out.pace[f + '@' + hz] = +r.fps.toFixed(1);
  }
}
check(Save.note('opt').fps === 0, 'rate not kept');
Opt.set('fps', 1);
check(Save.note('opt').fps === undefined, 'default rate written');
check(App.fps === 60, 'automatic does not begin at 60');
Opt.set('fps', 60);
// a gap is one capped step, not a leap
fresh(); turn(60, 1); now += 3000; turn(60, 0.1);
check(drawn[0][1] === 0.1, 'gap not capped ' + drawn[0][1]);

// ── 2. nothing is drawn that nobody sees
fresh(); turn(120, 1);
App.paused = true;
check(turn(120, 2).n === 0, 'drew while paused');
let pics = 0; const render = R.render; R.render = () => pics++;
innerWidth = 700; document.documentElement.cw = 700; App.resize();
check(pics > 0, 'a new canvas behind a pause stayed empty');
pics = 0; App.resize(); App.resize(true);
check(pics === 0, 'drew again for the same size');
document.documentElement.cw = 960; App.resize();
R.render = render;
App.paused = false;
document.hidden = true;
check(turn(60, 1).n === 0, 'drew while hidden');
document.hidden = false;
// behind a screen that hides the sea, on the title
G.mode = 'title';
const scr = cls => { const e = document.createElement('section'); e.className = 'scr ' + cls; Layer.open(e); return e; };
let e = scr('set');
turn(60, 1);
let r = turn(60, 4);
check(r.fps > 11 && r.fps < 16 && r.hi - r.lo < 0.01 && abs(r.time - 4) < 0.1, 'behind settings: ' + JSON.stringify(r));
out.veiled = +r.fps.toFixed(1);
r = turn(120, 4);
check(r.fps > 11 && r.fps < 16, 'behind settings at 120 Hz: ' + r.fps);
Layer.close(e);
check(abs(turn(60, 2).fps - 60) < 0.5, 'title stayed slow');
e = scr('by'); // a screen the sea shows through
check(abs(turn(60, 2).fps - 60) < 0.5, 'slow behind a clear screen');
Layer.close(e);
G.mode = 'play';
e = scr('set');
check(abs(turn(60, 2).fps - 60) < 0.5, 'play slowed without a pause');
Layer.close(e);

// ── 3. the detail controller
const changes = (hz, s, c) => {
  let n = 0, was = App.lv; const lv = App.level; cost = c;
  App.level = function (l) { if (l !== was) n++; was = l; return lv.call(this, l); };
  turn(hz, s - 2);
  const fps = +turn(hz, 2).fps.toFixed(1);
  App.level = lv; cost = () => 0;
  return { n, lv: App.lv, fps };
};
const px = l => App.LV[l][0];
const auto = f => { Opt.set('fps', f); Opt.set('q', 'auto'); fresh(); turn(60, 1); Opt.set('q', 'auto'); };
// a card that carries level 2 with room and level 1 not at all
auto(60);
r = changes(60, 600, l => 0.004 + 0.019 * px(l));
check(r.lv === 2 && r.fps > 59, 'did not settle where it fits: ' + JSON.stringify(r));
check(r.n <= 14, 'kept trying a level that fails: ' + r.n + ' changes in ten minutes');
out.steady = r;
// the old way let a level stand while a third of its frames came late
auto(60);
let k = 0;
r = changes(60, 60, l => (l < 1 && ++k % 3 === 0 ? 0.02 : 0.004));
check(r.lv === 1, 'one frame in three late and it stayed: ' + JSON.stringify(r));
// a phone growing warm: the same work takes 1.7 times as long after five minutes, and stays so
auto(60);
const T0 = now / 1000;
r = changes(60, 300, (l, t) => (0.004 + 0.011 * px(l)) * (1 + 0.7 * min(1, (t - T0) / 300)));
const warm = r.lv;
check(warm >= 1 && warm <= 3, 'warmth not answered: ' + JSON.stringify(r));
r = changes(60, 600, l => (0.004 + 0.011 * px(l)) * 1.7);
check(r.lv === warm || r.lv === warm + 1, 'did not hold while warm: ' + JSON.stringify(r));
check(r.n <= 12, 'swung while warm: ' + r.n + ' changes in ten minutes');
out.warm = { lv: warm, after: r };
// Cool: the same level that 60 would carry, at half the frames; not the spare time spent on detail
auto(30);
r = changes(60, 300, l => 0.004 + 0.019 * px(l));
check(r.lv === 2 && abs(r.fps - 30) < 0.5, 'Cool is not half the work: ' + JSON.stringify(r));
out.cool = r;
// a card with room for everything stays whole, at either rate
auto(30);
r = changes(120, 120, l => 0.006);
check(r.lv === 0 && abs(r.fps - 30) < 0.5 && r.n === 0, 'Cool on a strong card: ' + JSON.stringify(r));
auto(60);
r = changes(120, 120, l => 0.006);
check(r.lv === 0 && abs(r.fps - 60) < 0.5 && r.n === 0, 'Smooth on a strong card: ' + JSON.stringify(r));
// the rate is ours to choose (setting 1). A strong card stays at 60 and whole
const own = () => { App.rate = 60; App.again_ = 0; auto(1); };
own();
r = changes(60, 120, l => 0.006);
check(r.lv === 0 && abs(r.fps - 60) < 0.5 && r.n === 0, 'automatic on a strong card: ' + JSON.stringify(r));
// one that cannot hold 60 at any fair size of picture goes to an even 30 once, and stays there
own();
r = changes(60, 600, l => 0.007 + 0.016 * px(l));
check(abs(r.fps - 30) < 0.5 && r.lv <= 2 && r.n <= 4, 'automatic on a weak card: ' + JSON.stringify(r));
check(r.n && turn(60, 60).hi < 34, 'uneven at 30');
out.own = r;
// a phone growing warm at 60: less detail, then 30, and no way back and forth
own();
const T1 = now / 1000;
r = changes(60, 900, (l, t) => (0.004 + 0.0105 * px(l)) * (1 + 1.2 * min(1, (t - T1) / 600)));
check(abs(r.fps - 30) < 0.5 && r.n <= 5, 'automatic while warm: ' + JSON.stringify(r));
out.ownWarm = r;
App.rate = 60;
// low power mode: the screen itself turns 30 times a second, and that is not the card's fault
auto(60); fresh();
r = changes(30, 120, l => 0.006);
check(r.lv === 0 && App.capped, 'low power mode cost detail: ' + JSON.stringify(r));

// a card too weak for 60 at any level still gets its 30
auto(30);
r = changes(120, 60, l => 0.023);
check(r.lv === 5 && abs(r.fps - 30) < 0.5 && !App.probe, 'Cool on a weak card: ' + JSON.stringify(r));
// where the card tells its own time, a level that would not fit is not tried at all
auto(60);
const tx = App.tx, seenBy = App.frame;
App.tx = null;
App.frame = dt => { seenBy(dt); if (App.lv) App.gt.push(busy / 1000), App.gt.length > 48 && App.gt.shift(); };
r = changes(60, 600, l => 0.004 + 0.019 * px(l));
check(r.lv === 2 && r.n === 2, 'tried what the card said would not fit: ' + JSON.stringify(r));
out.timed = r;
App.frame = seenBy;
// the clock itself: answers are read back, a full card says no, nonsense is not believed
const gq = gl.getQueryParameter, gp = gl.getParameter;
let ns = 12e6;
gl.getQueryParameter = (q, k) => (k === gl.QUERY_RESULT_AVAILABLE ? true : ns);
gl.getParameter = () => false;
App.tx = { TIME_ELAPSED_EXT: 1, GPU_DISJOINT_EXT: 2 };
App.level(2);
const ask = n => { for (let i = 0; i < n; i++) App.tic(); };
ask(12);
check(App.gt.length === 11 && App.tp.length === 1 && abs(App.gt[0] - 0.012) < 1e-9, 'clock not read: ' + App.gt.length + ' ' + App.tp.length);
check(!App.room(1 / 60), 'a full card was asked for more');
App.gt.length = 0; ns = 6e6; ask(12);
check(App.room(1 / 60), 'an idle card was refused');
App.gt.length = 0; ns = 40e6; ask(12);
check(App.room(1 / 60) && App.tx === null, 'believed a clock slower than the frames');
gl.getQueryParameter = gq; gl.getParameter = gp; App.tx = tx; App.tp.length = App.gt.length = 0;

// ── 4. the setting is there to be tapped, and a broken one falls back
Opt.set('fps', 60); Opt.set('q', 'auto'); G.mode = 'title';
UI.settings();
const b = [...Layer.top.el.querySelectorAll('button[data-k="fps"]')];
check(b.length >= 2 && b.some(x => x.dataset.v === '30'), 'no frame rate in settings');
b.find(x => x.dataset.v === '30').click();
check(Opt.get('fps') === 30 && App.fps === 30, 'tap did not set the rate');
Opt.set('fps', 60);
Save.note('opt', { fps: 45 }); Opt.init();
check(Opt.get('fps') === 1, 'kept a rate that does not exist');
App.frame = frame;
return out;
