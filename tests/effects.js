// node tools/dry.mjs tests/effects.js --seed 112
// What flies (src/core/fx.js): the graphics card hears of each fleck once and of every one that is alive, more of them than there is room for do no harm, what is to
// bounce lands on its floor, the clock behaves, and none of it touches the dice a fight is thrown with.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
let dice = 0;
{
  const roll = Math.random;
  Math.random = Object.assign(() => (dice++, roll()), { seed: roll.seed });
}
await boot();
G.pause = async () => {};
UI.start(true, 0, 112);
step(510);
G.player.reset([1.1, 0, 14.5], 0.1);
step(60);

// ── what the graphics card is told
let told = [],
  drawn = [];
gl.bufferSubData = (t, at, a, from, n) => {
  if (a === FX.air) told.push([from / FLECK, n / FLECK]);
};
const from = FX.from;
FX.from = function (i, corners, m) {
  drawn.push([i, corners, m]);
};
const frame = () => {
  told = [];
  drawn = [];
  R.render(G.player.pos);
  return told.reduce((n, t) => n + t[1], 0);
};
const alive = () => {
  const l = [];
  for (let a = FX.tail; a < FX.head; a++) if (FX.until[a % FX.n] > FX.now) l.push(a % FX.n);
  return l;
};
// every one that is alive is in a range that is drawn, and in only one
const whole = what => {
  const n = new Uint8Array(FX.n);
  for (const [i, corners, m] of drawn) if (corners === 4) for (let k = i; k < i + m; k++) n[k]++;
  for (const i of alive()) check(n[i] === 1, `${what}: fleck ${i} is drawn ${n[i]} times`);
};
FX.clear();
frame();
const p = G.player.chest;
FX.sparks(p, 20);
FX.dust(G.player.pos, 10, 1);
const born = FX.head;
check(born > 20, 'nothing flies');
check(frame() === born, 'not every new fleck reached the graphics card');
whole('a first burst');
check(frame() === 0, 'a fleck was sent twice');
FX.embers(p, 5);
check(frame() === FX.head - born, 'a second burst was not sent by itself');

// ── more than there is room for: round the end of the buffer, and past the oldest
FX.q = 1.2;
for (let i = 0; i < 40; i++) {
  FX.embers(p, 60, 3);
  if (i % 4 === 0) FX.dome(p, 3, [1, 1, 1], 0.5);
  step(1);
  frame();
  whole('burst ' + i);
  check(FX.head - FX.tail <= FX.n, 'more in the air than there is room for');
}
check(FX.head > FX.n, 'the buffer never came round: this proved nothing');
{
  FX.clear();
  const n = FX.n * 2 + 17;
  for (let i = 0; i < n; i++) FX.add({ p, l: 9, s: 0.01, c: [1, 1, 1] });
  check(frame() === FX.n, 'twice too many at once were not cut to what there is room for');
  whole('a flood');
}
// shocks are drawn for themselves, and forgotten when they are over
FX.clear();
FX.dome(p, 3, [1, 1, 1], 0.3);
frame();
check(drawn.filter(d => d[1] === 82).length === 1, 'a shock was not drawn as a band');
step(30);
frame();
check(!FX.shocks.length && !drawn.some(d => d[1] === 82), 'a shock outlived itself');

// ── the clock
step(400);
FX.clear();
check(FX.now === 0 && !FX.head, 'an empty air does not begin again at nought');
FX.embers(p, 5);
step(1);
{
  const t = FX.now;
  G.stop = 0.5;
  step(6);
  const k = (FX.now - t) / 0.1;
  check(k > 0.2 && k < 0.5, 'while a blow holds everything still, what flies goes on at ' + k.toFixed(2));
  G.stop = 0;
}
{
  // hours without a moment's pause: it is set back, and nothing that flies notices
  FX.clear();
  FX.now = 2047.99;
  FX.add({ p, l: 1, s: 0.01, c: [1, 1, 1] });
  const i = (FX.head - 1) % FX.n;
  FX.fly(0.5);
  check(FX.now === 0 && abs(FX.air[i * FLECK + 3] + 0.5) < 0.01 && abs(FX.until[i] - 0.5) < 0.01, 'setting the clock back lost a fleck');
  check(frame() === FX.head - FX.tail || FX.sent === FX.head, 'and the graphics card was not told');
}

// ── the way they go, worked out as the vertex shader does it (fly() and at() in fx_glsl.js)
const fly = (B, k, t) => {
  const d = max(B[k + 11], 0.03),
    g = B[k + 10],
    w = abs(B[k + 18]),
    way = (y, v, g, t) => {
      const e = exp(-d * t),
        q = (1 - e) / d;
      return [y + v * q + (g * (t - q)) / d, v * e + g * q];
    };
  let [y, v] = way(B[k + 1], B[k + 5], g, min(t, w));
  if (t <= w) return y;
  const y0 = y;
  if (B[k + 18] < 0) return way(y, v, -g * 0.55, t - w)[0];
  [y] = way(y, v * -0.35, g, t - w);
  return max(y, y0);
};
let landed = 0;
for (let i = 0; i < 40; i++) {
  FX.clear();
  const f = 0.3 * i - 4;
  FX.add({ p: [0, f + fxr(0.05, 3), 0], v: [1, fxr(-6, 6), 0], l: 2, s: 0.01, c: [1, 1, 1], g: -fxr(4, 12), d: fxr(0, 3), fl: f });
  const w = FX.air[18];
  if (w < 2) {
    landed++;
    check(abs(fly(FX.air, 0, w) - f) < 0.004, `it bounced ${(fly(FX.air, 0, w) - f).toFixed(3)} m from its floor`);
  }
  for (let t = 0; t < 2; t += 0.02) check(fly(FX.air, 0, t) > f - 0.004, 'it went through its floor');
}
check(landed > 25, 'hardly anything landed: ' + landed);

// ── every recipe, over land and over water, at every quality: numbers all of them, no dice but its own
const all = {
  sparks: q => FX.sparks(q, 24, [0, 1, 0], [3, 1.7, 0.6], 7),
  dust: q => FX.dust(q, 14, 1),
  splash: q => FX.splash([q[0], 0, q[2]], 0.7, 24),
  embers: q => FX.embers(q, 20, 3),
  dissolve: q => FX.dissolve(q, 0.5, 8),
  flash: q => FX.flash(q, 2, [1, 1, 1], 0.3),
  dome: q => FX.dome(q, 3, [1, 1, 1], 0.4),
  stagger: q => FX.stagger(q),
  column: q => FX.column(q, 0.5, 3, [1, 1, 1]),
  crown: q => Impact.crown([q[0], 0, q[2]], 0.6, 2),
  land: q => Impact.land(q, 7),
};
const count = {};
for (const quality of [0.6, 0.85, 1.2])
  for (const [n, f] of Object.entries(all))
    for (const q of [p, [p[0] + 3, 0.02, p[2] + 2]]) {
      FX.clear();
      FX.q = quality;
      G.fxl.length = 0;
      const d = dice;
      f(q);
      if (n !== 'land') check(dice === d, n + ' threw the dice of the game'); // a great weight coming down shakes the camera too
      for (let i = 0; i < FX.head * FLECK; i++) check(Number.isFinite(FX.air[i]), `${n} wrote something that is no number at ${i % FLECK}`);
      for (let i = 0; i < FX.head; i++) check(FX.until[i] > FX.now && FX.until[i] < FX.now + 4, `${n}: a fleck lives ${FX.until[i] - FX.now} s`);
      count[n] = max(count[n] || 0, FX.head);
      check(FX.head <= 140, `${n} is ${FX.head} flecks`);
    }
FX.from = from;

// ── a wake begins at the blade, lets go of it when it no longer cuts, and is gone in time
{
  const T = G.player.trail;
  // (nobody is to strike him meanwhile)
  G.clearFoes();
  for (let i = 0; i < 90 && G.player.state !== 'move'; i++) step(1);
  T.s.length = 0;
  G.player.press('atk');
  let gap = 9,
    most = 0;
  for (let i = 0; i < 60; i++) {
    step(1);
    const l = T.s[T.s.length - 1];
    if (l && !l.end && l.k > 0.5) gap = min(gap, 9 - hypot(...vsub(l.b, G.player.body.blade(1.3)))), (most = max(most, T.s.length));
  }
  check(most > 4 && gap > 8.99, `the wake is ${(9 - gap).toFixed(3)} m behind the blade, ${most} long`);
  check(!T.s.length, 'the wake never went');
}
return JSON.stringify({ effects: 'ok', flecks: count, room: FX.n });
