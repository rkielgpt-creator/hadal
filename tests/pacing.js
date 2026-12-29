// node tools/dry.mjs tests/pacing.js --seed 112
// Frame pacing, the quiet states and what gives way when a device cannot keep up (sys/governor.js), against a made-up screen, a made-up script and a made-up graphics card.
// The screen asks at its own rate (with a wobbling clock). Script holds up the next ask; the card works beside it, one picture behind at the most, and what it takes is told
// to the governor as a browser would tell it: how long after the last call of a picture its last point is there.
const check = (x, why) => { if (!x) throw Error(why); };
await boot();
requestAnimationFrame = () => 0; // the loop is turned by hand here
const frame = App.frame, out = {};
let drawn = [], card = () => 0, script = () => 2, rnd = 7;
const wob = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647 - 0.5) * 1.2; // ±0.6 ms
let now = 1000, main = 0, free = 0, tells = [];
Governor.clock = () => now;
Governor.x = null; // no clock of its own: by fences
App.frame = dt => {
  drawn.push([now, dt]);
  const t = now / 1000, S = script(t), C = card(Governor.now, t), from = Math.max(now + S * 0.5, free), P = Governor.period(Governor.now) * 1000;
  free = from + C;
  main = now + S;
  App.worked = S / 1000;
  if (Governor.begin()) tells.push([free, free - main]);
};
// turn the screen for s seconds at hz
const turn = (hz, s) => {
  const r = 1000 / hz, end = now + s * 1000;
  drawn = [];
  while (now < end) {
    // the next refresh for which script is done and the picture before the last one is through the card
    do now += r; while (now < main - 0.01 || now < free - r - 0.01);
    while (tells.length && tells[0][0] <= now) Governor.heard(tells.shift()[1]);
    App.loop(now + wob());
  }
  if (drawn.length < 2) return { n: drawn.length, fps: 0 };
  const gaps = drawn.slice(1).map((d, i) => d[0] - drawn[i][0]);
  return { fps: (drawn.length - 1) / ((drawn[drawn.length - 1][0] - drawn[0][0]) / 1000), lo: Math.min(...gaps), hi: Math.max(...gaps), time: drawn.reduce((a, d) => a + d[1], 0), n: drawn.length };
};
const fresh = () => { App.hz = App.ri = 0; App.rd.length = 0; App.pace(); };
Opt.set('q', 1); // a level somebody chose: pacing alone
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

// ── 3. what gives way, and how it comes back. First what nobody sees, then up to a fifth of the points, and then every second picture, with all the points again
const run = (hz, s, S, C, last = 5) => {
  let n = 0, least = 1, at = App.lv;
  const lay = Governor.set, up = Governor.up;
  Governor.set = function (i, w) { const r = lay.call(this, i, w); if (this.at !== at) n++; at = this.at; least = Math.min(least, this.now.px); return r; };
  script = S; card = C;
  if (s > last) turn(hz, s - last);
  const r = turn(hz, last);
  Governor.set = lay;
  script = () => 2; card = () => 0;
  return { n, at: App.lv, px: Governor.now.px, least, every: App.every, fps: +r.fps.toFixed(1), even: r.hi - r.lo < 2.6, why: Governor.why };
};
// a share of what a picture costs does not depend on its points
const cost = (ms, s) => ms * (0.36 + 0.64 * s.px) * (s.eco ? 0.95 : 1);
const auto = (hz, fps = 1, hold = 0) => {
  Opt.set('fps', fps); Opt.set('hold', hold); Opt.set('q', 'auto'); App.setPx(1); fresh(); main = free = now; tells = [];
  Governor.strong = false; Governor.more = 1; Governor.key = ''; Governor.fails = 0; Governor.failT = -1e9; Governor.triedT = -1e9; Governor.warm = 0;
  turn(hz, 1); Governor.again(); turn(hz, 4);
};
const whole = (r, why) => check(r.least === 1 && r.at === 0 && r.n === 0, why + ': ' + JSON.stringify(r));
const whole2 = (r, why) => check(r.at === 0 && r.n === 0 && r.px > 1, why + ': ' + JSON.stringify(r));
const every = (k, a, b) => { let i = 0; return () => (++i % k === 0 ? b : a); };
let r2;
// script that stumbles: one picture in ten takes 30 ms, and twice a minute something takes half a second. The card has nothing to do with it
auto(60);
whole(run(60, 600, every(10, 3, 30), s => cost(6, s)), 'spikes of script cost the picture something');
auto(60);
whole(run(60, 600, every(110, 3, 45), s => cost(9, s)), 'collections of garbage cost the picture something');
auto(60);
whole(run(60, 300, every(1700, 3, 520), s => cost(9, s)), 'a standstill now and then cost the picture something');
// a phone's card runs only as fast as it must: it takes most of the time it is given, and keeps up
auto(60);
whole(run(60, 600, () => 3, s => 15.4), 'a card that is full and keeps up was taken for a slow one');
auto(60);
whole(run(60, 600, every(30, 3, 22), s => 15.4), 'a full card that keeps up, with some spikes of script');
// screens that turn 120 and 144 times a second
for (const hz of [120, 144]) { auto(hz); const r = run(hz, 200, every(12, 3, 24), s => cost(7, s)); whole(r, 'a strong card at ' + hz + ' Hz'); check(r.fps > 55, 'too few pictures at ' + hz + ' Hz: ' + r.fps); }
// low power mode: the screen itself turns 30 times a second
auto(30);
r = run(30, 120, () => 4, s => cost(12, s));
whole(r, 'low power mode cost the picture something');
check(abs(r.fps - 30) < 0.5, 'low power mode: ' + r.fps);
// a card too slow for 60: an even 30 and the whole picture; trying again now and then does not go on for ever
auto(60);
r = out.slow = run(60, 900, () => 4, s => cost(23, s), 60);
check(r.px === 1 && r.every === 2 && r.n < 30, 'a slow card: ' + JSON.stringify(r));
turn(60, 1); card = s => cost(23, s); r2 = run(60, 8, () => 4, s => cost(23, s)); card = () => 0;
// …and on a screen of 120 an even 40, if that is enough
auto(120);
r = out.forty = run(120, 300, () => 4, s => cost(21, s), 10);
check(r.px === 1 && r.every === 3 && r.even && abs(r.fps - 40) < 0.7, 'no even 40 at 120 Hz: ' + JSON.stringify(r));
// a card far too slow for its level: 30, and the one small step. Never less
auto(60);
r = out.weak = run(60, 300, () => 4, s => cost(37, s), 10);
check(r.px < 1 && r.least === 0.82 && r.every === 2 && r.fps > 29, 'a weak card: ' + JSON.stringify(r));
auto(60);
r = run(60, 300, () => 4, s => cost(80, s), 10);
check(r.least === 0.82 && r.px === 0.82 && App.hz > 58, 'the picture fell below what it may, or a card that holds every picture up was taken for a slow screen: ' + JSON.stringify([App.hz, r]));
// smoothness first, if he wants it so: the small steps come before the slower turn
auto(60, 1, 1);
r = out.smooth = run(60, 300, () => 4, s => cost(18.2, s), 20);
check(r.every === 1 && r.px < 1 && r.px >= 0.74 && r.fps > 57, 'smoothness: ' + JSON.stringify(r));
auto(60, 1, 1);
r = run(60, 300, () => 4, s => cost(27, s), 10);
check(r.every === 2 && r.least >= 0.66, 'smoothness on a slow card: ' + JSON.stringify(r));
// the picture first, if he wants it so: every second one, and all its points
auto(60, 1, 2);
r = out.picture = run(60, 300, () => 4, s => cost(18.2, s), 20);
check(r.every === 2 && r.least === 1, 'the picture first: ' + JSON.stringify(r));
// a little too slow for sixty whole ones: sixty that are hardly softer
auto(60);
r = out.both = run(60, 300, () => 4, s => cost(18.2, s), 20);
check(r.every === 1 && r.px >= 0.82 && r.px < 1 && r.fps > 57, 'a card that is a little too slow: ' + JSON.stringify(r));
// a phone that grows warm and cools again: whole all the while, 30 while it is warm, and 60 again soon after
auto(60);
const T0 = now / 1000, heat = t => 10.5 + 13 * clamp((t - T0 - 60) / 240, 0, 1) - 13 * clamp((t - T0 - 900) / 240, 0, 1);
r = out.warm = run(60, 840, () => 4, (s, t) => cost(heat(t), s), 30);
check(r.px === 1 && r.every === 2 && r.n < 50, 'warmth: ' + JSON.stringify(r));
r = out.cooled = run(60, 480, () => 4, (s, t) => cost(heat(t), s), 10);
check(r.at === 0 && r.fps > 59, 'it did not come back when it had cooled: ' + JSON.stringify(r));
// one hard minute, and then room again: back within a minute of it, one step after the other
auto(60);
r = run(60, 60, () => 4, s => cost(24, s));
check(r.every === 2, 'a hard minute: ' + JSON.stringify(r));
r = out.back = run(60, 40 + 8 * 2 ** Governor.fails, () => 4, s => cost(8, s), 3);
check(r.at === 0 && r.fps > 58, 'slow to come back: ' + JSON.stringify(r));
// script that needs more than a turn of the screen for seconds on end: fewer pictures, none of them smaller; and back when it is done
auto(60);
r = out.script = run(60, 60, () => 19, s => cost(6, s), 5);
check(r.least === 1 && abs(r.fps - 30) < 0.5 && r.even, 'heavy script: ' + JSON.stringify(r));
r = run(60, 60, () => 5, s => cost(6, s), 5);
check(r.at === 0 && r.fps > 59, 'after heavy script: ' + JSON.stringify(r));
// four hard seconds make every gap two turns long, all of them alike. That was taken for a screen of thirty turns, and it stayed at thirty until he opened a page (0.10.3)
auto(60);
run(60, 4, () => 4, s => cost(25, s), 1);
r = out.trap = run(60, 40, () => 4, s => cost(12, s), 5);
check(App.hz > 58 && r.fps > 58 && r.at === 0, 'four hard seconds, and it never came back: ' + JSON.stringify([App.hz, r]));
// a card that sleeps: a phone lowers its clock until the work fills the time between two pictures. Pictures drawn small, one for every turn, wake it
auto(60);
{
  let clock = 1, last = 0;
  const nap = (s, t) => { const g = Math.max(1 / 60, t - last); last = t; const w = (cost(11, { ...s, px: R.scaleMul }) * (t < T1 ? 1.7 : 1)) / clock; const busy = Math.min(1, w / 1000 / g); clock = clamp(clock * (busy > 0.93 ? 1.03 : busy < 0.8 && g > 0.025 ? 0.97 : 1), 0.45, 1); return w; }, T1 = now / 1000 + 6;
  r = run(60, 6, () => 4, nap, 1);
  r = out.sleeper = run(60, 90, () => 4, nap, 5);
  check(r.fps > 57, 'a sleeping card was not woken: ' + JSON.stringify([r, clock, Governor.ways]));
}
// low power mode switched on in the middle of play, and off again
auto(60); turn(30, 12);
check(App.hz < 31, 'a screen that became slow was not noticed: ' + App.hz);
r = run(30, 60, () => 4, s => cost(9, s), 5);
check(r.every === 1 && abs(r.fps - 30) < 0.5 && r.px >= 0.9, 'low power mode in play: ' + JSON.stringify(r));
r = run(60, 60, () => 4, s => cost(9, s), 5);
check(App.hz > 58 && r.fps > 58, 'after low power mode: ' + JSON.stringify([App.hz, r]));
Governor.hotT = -1e9;
// what is not play says nothing: a menu, a scene, a loading page
for (const [on, off, name] of [[() => (G.cut = 1), () => (G.cut = 0), 'a scene'], [() => (Work.ms = 30), () => (Work.ms = 6), 'loading'], [() => (G.mode = 'title'), () => (G.mode = 'play'), 'the title']]) {
  auto(60); on();
  whole(run(60, 40, () => 4, s => 40), name + ' was taken for play');
  off();
}
// a level that he chose himself stays as it is; only the turns may be slower, if they are left to us
Opt.set('q', 2); Opt.set('fps', 1); fresh(); turn(60, 4);
r = run(60, 72, () => 4, s => 24, 8);
check(r.least === 1 && !Governor.now.eco && r.every === 2, 'a level he chose: ' + JSON.stringify(r));
Opt.set('fps', 60); turn(60, 3);
r = run(60, 60, () => 4, s => 40, 8);
check(r.at === 0, 'a level and a rate he chose: ' + JSON.stringify(r));
// a strong card on the rich level: nothing of it moves, whatever comes late
Opt.set('fps', 1); Opt.set('q', 'auto'); App.setPx(2); fresh(); Governor.weigh(4); turn(120, 3); Governor.again();
check(Governor.strong && Governor.list.every(s => s.px === 1 && !s.eco), 'Rich is not fixed on a strong card: ' + JSON.stringify(Governor.list));
whole(run(120, 300, every(9, 4, 28), s => 15.5), 'Rich on a strong card');
App.setPx(1);
// a slow title says nothing about a card: shaders are being finished, packs unfolded, the card is asleep
auto(60); const q0 = window.FORCE_Q; window.FORCE_Q = undefined;
for (const ms of [7, 13, 30, 80, 400]) { Governor.again(); Governor.weigh(ms); check(App.every === 1 && Governor.now.px === 1 && !Governor.next && !localStorage.getItem('hadal.card'), `${ms} ms for the title: ` + JSON.stringify([App.every, Governor.now, Governor.next])); }
// ── which level a device begins with, and who may ever be sent to another
{
  const ge = gl.getExtension, gp = gl.getParameter, mm = matchMedia, ua = navigator.userAgent, phone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X)';
  const as = (g, agent, coarse = true) => {
    gl.getExtension = k => (/debug_renderer/.test(k) ? { UNMASKED_RENDERER_WEBGL: 99 } : ge.call(gl, k)); gl.getParameter = k => (k === 99 ? g : gp.call(gl, k));
    matchMedia = q => ({ ...mm(q), matches: coarse && /coarse/.test(q) }); navigator.userAgent = agent;
    Governor.next = null; Governor.shorts = Governor.room = 0; Governor.shortT = -1e9;
    App.auto0 = App.detect(); auto(60); App.setPx(App.auto0);
    return App.auto0;
  };
  const says = (q, how, why) => { check(App.auto0 === q && how.test(App.how), `${why}: ${App.auto0}, ${App.how}`); };
  // what 0.10.2 wrote down after a slow start is forgotten
  localStorage.setItem('hadal.tier', JSON.stringify({ q: 0, less: 1, t: Date.now() }));
  as('Apple GPU', phone); says(1, /Apple phone/, 'an iPhone that was taken for a weak one');
  check(!localStorage.getItem('hadal.tier'), 'the old note is still there');
  // an Apple phone stays on its level whatever is measured, and whatever is written down
  r = run(60, 900, () => 4, s => cost(80, s), 10);
  check(!Governor.next && !localStorage.getItem('hadal.card'), 'an iPhone is to begin with less: ' + JSON.stringify(Governor.next));
  Governor.keep({ q: 0, n: 1, left: 3, how: 'x' }); as('Apple GPU', phone); says(1, /Apple phone/, 'an iPhone with a note');
  localStorage.removeItem('hadal.card');
  as('Apple GPU', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'); check(Governor.sure, 'an iPad was not known');
  as('Apple GPU', 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_8 like Mac OS X)'); check(!Governor.sure, 'an iPhone 7 is not a new one');
  as('Apple M5 Max', 'x', false); says(2, /computer/, 'a new Mac');
  for (const g of ['Mali-G52 MC2', 'Mali-T830', 'Adreno (TM) 506', 'PowerVR Rogue GE8320']) as(g, 'x'), says(0, /small card/, g);
  for (const g of ['Mali-G610', 'Mali-G78', 'Mali-G720', 'Adreno (TM) 619', 'Adreno (TM) 740', 'Xclipse 940']) as(g, 'x'), says(1, /for a phone/, g);
  // another phone begins with less only after its card was too slow in three different minutes of play, not because of script, a start or one hard minute
  as('Adreno (TM) 610', 'x');
  r = run(60, 600, () => 45, s => cost(9, s), 10);
  check(!Governor.next, 'script made a weak card of it');
  as('Adreno (TM) 610', 'x');
  r = run(60, 100, () => 4, s => cost(80, s), 10);
  check(!Governor.next, 'one hard minute was enough');
  r = run(60, 200, () => 4, s => cost(80, s), 10);
  check(Governor.next && Governor.next.q === 0 && App.q === 1, 'a weak card was not noticed, or something changed under his hands: ' + JSON.stringify([Governor.next, App.q]));
  out.next = Governor.tell(18, 4).split('\n').pop();
  check(/^from the next start on Low: in play the card took \d+ ms$/.test(out.next), 'the corner does not say so: ' + out.next);
  as('Adreno (TM) 610', 'x'); says(0, /in play the card took/, 'the next start');
  // …for one start; then it is asked again, and if the answer is the same it holds for two
  as('Adreno (TM) 610', 'x'); says(1, /for a phone/, 'the start after that');
  run(60, 300, () => 4, s => cost(80, s), 10);
  for (const q of [0, 0, 1]) check(as('Adreno (TM) 610', 'x') === q, 'asked again too soon or too late');
  // on Low with room to spare: the next start begins with more
  localStorage.removeItem('hadal.card'); as('Mali-G57 MC2', 'x'); check(App.q === 0, 'Mali-G57');
  run(60, 200, () => 4, s => 14, 5); check(!Governor.next, 'a full card is to do more');
  run(60, 200, () => 4, s => 6, 5); check(Governor.next && Governor.next.q === 1, 'room on Low was not seen: ' + JSON.stringify(Governor.next));
  as('Mali-G57 MC2', 'x'); says(1, /on Low the card took \d ms/, 'after room on Low');
  localStorage.removeItem('hadal.card'); gl.getExtension = ge; gl.getParameter = gp; matchMedia = mm; navigator.userAgent = ua;
  Governor.kept_ = {}; Governor.next = null; Governor.sure = false; App.auto0 = 1; App.how = 'for a test'; auto(60);
}
// a phone with power to spare draws more points than its level asks for. If it is too much for it after all that goes first, and nothing else has to
for (const [ms, more] of [[2.5, 1.6], [3.5, 1.6], [4.5, 1.5], [5.5, 1.1], [7, 1]]) { Governor.weigh(ms); check(abs(Governor.more - more) < 0.01 && Governor.now.px === more && Governor.at === 0, `${ms} ms for the title, more points: ` + Governor.more); }
Governor.weigh(3); fresh(); turn(60, 4);
whole2(run(60, 300, every(20, 3, 25), s => cost(7, s)), 'a strong phone did not keep what it can draw');
r = out.more = run(60, 200, () => 4, s => cost(15.5, s), 10);
check(r.least === 1 && r.px === 1 && r.every === 1 && r.fps > 58, 'more points than it can draw: ' + JSON.stringify(r));
check(Governor.more === 1, 'it was not given up for this session');
// a card that was asleep behind the title and has room in play: more then, a step at a time
Governor.gone = false; Governor.weigh(9); check(Governor.more === 1, 'nine ms are not little'); fresh(); turn(60, 4);
r = run(60, 200, () => 4, s => cost(6.5, s), 10);
check(Governor.more === 1.6 && r.px === 1.6 && r.fps > 58, 'room in play was not seen: ' + JSON.stringify([Governor.more, r]));
Governor.weigh(9); fresh(); turn(60, 4);
r = run(60, 200, () => 4, s => cost(12, s), 10);
check(Governor.more === 1 && r.px === 1, 'a card that is busy enough is to draw more: ' + JSON.stringify([Governor.more, r]));
Governor.more = 1; Governor.gone = false;
window.FORCE_Q = q0; Governor.again();
// ── the clocks themselves: a query is read back, nonsense is not believed, and a fence is asked until it answers
const held = App.frame;
{
  const gq = gl.getQueryParameter, gp = gl.getParameter, ge = gl.getExtension;
  let ns = 12e6;
  gl.getQueryParameter = (q, k) => (k === gl.QUERY_RESULT_AVAILABLE ? true : ns);
  gl.getParameter = () => false;
  Governor.x = { TIME_ELAPSED_EXT: 1, GPU_DISJOINT_EXT: 2 };
  Governor.cards.length = Governor.asked.length = 0; Governor.k = 0;
  for (let i = 0; i < 400; i++) { const a = Governor.begin(); if (a) Governor.end(a); }
  check(Governor.cards.length > 8 && Governor.card() === 12, 'clock not read: ' + Governor.cards.length + ' ' + Governor.card());
  ns = 150e6;
  for (let i = 0; i < 90; i++) { const a = Governor.begin(); if (a) Governor.end(a); }
  check(Governor.x === null, 'believed a clock that says more than there was');
  gl.getQueryParameter = gq; gl.getParameter = gp;
  // A fence is asked a few times in a turn and never more, however far behind the card is: every question holds up the game
  const fs = gl.fenceSync, gs = gl.getSyncParameter, sig = gl.SIGNALED, st = setTimeout;
  let doneAt = 0, questions = 0, timers = [];
  gl.fenceSync = () => ({}); gl.SIGNALED = 7; gl.getSyncParameter = () => (questions++, now >= doneAt ? 7 : 0);
  setTimeout = (f, ms) => (timers.push([now + ms, f]), timers.sort((a, b) => a[0] - b[0]), 0);
  for (const [takes, slow] of [[5, 0], [11, 0], [16, 1], [40, 1], [400, 1]]) {
    Governor.cards.length = 0; Governor.sync = null; Governor.k = 0; Governor.x = null; Governor.wait = 1e9; questions = 0; timers.length = 0;
    let asked = 0, pictures = 0;
    for (let i = 0; i < 300; i++) {
      Governor.late = Governor.tight = slow;
      const to = now + 1000 / 60;
      const a = Governor.begin();
      pictures++;
      now += 4; // script
      if (a) asked++, (doneAt = now + takes), Governor.end(a);
      while (timers.length && timers[0][0] <= to) { const [t, f] = timers.shift(); now = Math.max(now, t); f(); }
      now = to;
    }
    check(asked >= 5 && questions <= asked * (3 + takes / 16), `a card that takes ${takes} ms was asked ${questions} times about ${asked} pictures of ${pictures}`);
    check(questions < (takes > 150 ? 230 : 110), `five seconds with ${questions} questions`);
    const c = Governor.card();
    check(takes > 150 ? c >= 150 : c >= takes - 0.01 && c < takes + 13, `a card that takes ${takes} ms seems to take ${c}`);
  }
  setTimeout = st; Governor.wait = 0; Governor.late = Governor.tight = 0; Governor.sync = null; Governor.cards.length = 0;
  gl.fenceSync = fs; gl.getSyncParameter = gs; gl.SIGNALED = sig;
}
// ── what he can read out to us
Governor.again(); Governor.set(1, 'the card took 21 ms');
check(/^58 fps of 60, screen 60\nMedium \(for a test\), .*step \d of \d\nscript 3\.2 ms, (card|through the card in) .*\n0 s ago: the card took 21 ms$/.test(Governor.tell(58, 3.2)), 'the corner says: ' + Governor.tell(58, 3.2));
Governor.again();

// ── 4. the setting is there to be tapped, and a broken one falls back
Opt.set('fps', 60); Opt.set('q', 'auto'); G.mode = 'title';
UI.settings();
const b = [...Layer.top.el.querySelectorAll('button[data-k="fps"]')];
check(b.length >= 2 && b.some(x => x.dataset.v === '30'), 'no frame rate in settings');
b.find(x => x.dataset.v === '30').click();
check(Opt.get('fps') === 30 && App.fps === 30, 'tap did not set the rate');
Opt.set('fps', 60);
const h = [...Layer.top.el.querySelectorAll('button[data-k="hold"]')];
check(h.length === 3, 'nothing to hold in settings');
App.setPx(1);
h.find(x => x.dataset.v === '1').click();
check(Opt.get('hold') === 1 && Governor.list.some(s => s.px === 0.9), 'tap did not change what is held');
Save.note('opt', { fps: 45, hold: 3 }); Opt.init();
check(Opt.get('fps') === 1 && Opt.get('hold') === 0, 'kept a rate that does not exist');
App.frame = frame;
return out;
