// node tools/dry.mjs tests/ladders.js --seed 112        SHOW=1 prints numbers
// The ways between floors (src/world/climbs.js, src/actors/climb.js): up a ladder and down it, slid down, kicked down from above, struck on it; a lift; a ring over a gap.
const check = (ok, what) => {
    if (!ok) throw Error(what);
  },
  say = (...a) => ENV.SHOW && console.log(...a);
await boot();
Work.ms = 1000;
window.NO_WORKER = 1;
UI.start(true, 0, 112);
await World.regrowing;
step(30);
await World.jump('test.levels', 5);
step(5);
G.clearFoes();
const p = G.player, n = World.nodes[1], I = { mag: 0, yaw: 0, run: false, cx: 0, cy: 0, cxr: 0 };
Input.read = () => ({ ...I });
const W = (x, z, y) => {
    const q = n.world(x, z);
    q[1] = n.y + y;
    return q;
  },
  put = (x, z, y, yaw = 0) => {
    G.mode = 'play';
    G.cut = false;
    G.later.length = 0;
    I.mag = 0;
    I.run = false;
    p.reset(W(x, z, y), yaw);
    G.cam.yaw = yaw;
    step(20);
  },
  rise = () => p.pos[1] - n.y,
  until = (f, most = 900) => {
    let t = 0;
    while (!f() && t++ < most) {
      step(1);
      check(p.pos.every(Number.isFinite), 'he is nowhere');
    }
    return t;
  };
check(Climbs.ladders.length >= 2 && Climbs.lifts.length === 1, 'ways: ' + Climbs.ladders.length + ' ' + Climbs.lifts.length);
const [A, B] = Climbs.ladders;
// up: he only walks into it
put(-17, 2, 0, A.yaw);
I.mag = 1;
I.yaw = A.yaw;
let t = until(() => p.climb, 60);
check(p.climb, 'walking into a ladder does not take hold of it: ' + n.local(p.pos[0], p.pos[2]) + ' ' + p.wish);
t = until(() => !p.climb);
say('up in', (t / 60).toFixed(2), 's to', rise().toFixed(2), n.local(p.pos[0], p.pos[2]).map(v => v.toFixed(2)).join());
check(abs(rise() - 6) < 0.1 && p.state === 'move', 'not up: ' + rise());
// and over the edge down again
I.yaw = A.yaw + PI;
t = until(() => p.climb, 120);
check(p.climb, 'he does not find it from above, ' + n.local(p.pos[0], p.pos[2]) + ' ' + p.aloft);
t = until(() => !p.climb);
say('down in', (t / 60).toFixed(2), 's to', rise().toFixed(2));
check(rise() < 0.3 && !p.aloft && p.hp === p.maxHp, 'not down: ' + rise());
// slid down
put(-14.6, 2, 6, A.yaw + PI);
I.mag = 1;
I.yaw = A.yaw + PI;
until(() => p.climb, 120);
step(16);
p.press('roll');
t = until(() => !p.climb);
say('slid in', (t / 60).toFixed(2));
check(t < 75 && rise() < 0.3 && p.hp === p.maxHp, 'slide: ' + t);
// a light blow costs a few rungs, a heavy one the ladder
put(-17, 2, 0, A.yaw);
I.mag = 1;
I.yaw = A.yaw;
until(() => rise() > 4.4);
let y = rise();
p.takeHit({ dmg: 5, kind: 'light', foe: null, from: [p.pos[0], p.pos[1] + 1, p.pos[2]] });
step(12);
check(p.climb && rise() < y - 0.5 && rise() > y - 2, 'a light blow: ' + y + ' ' + rise());
until(() => rise() > 5);
p.inv = 0;
p.takeHit({ dmg: 5, kind: 'heavy', foe: null, from: [p.pos[0], p.pos[1] + 1, p.pos[2]] });
check(!p.climb && p.aloft, 'a heavy one does not take him off');
until(() => !p.aloft);
check(rise() < 0.4, 'he did not come down');
// with somebody at its foot: low down it gets him, further up it does not
for (const id of ['hollow', 'fencer', 'hound']) {
  put(-17, 2, 0, A.yaw);
  const a = W(-18.6, 1, 0), f = await G.spawnFoe(id, { x: a[0], y: a[1], z: a[2], yaw: A.yaw, seed: 5 });
  I.mag = 1;
  I.yaw = A.yaw;
  until(() => rise() > 0.9);
  I.mag = 0;
  if (f.rouse) f.rouse(true);
  t = until(() => p.hp < p.maxHp || !p.climb, 1500);
  say(id, 'gets him low down after', (t / 60).toFixed(1), 's, on it still:', !!p.climb);
  check(p.hp < p.maxHp, id + ' does nothing about a man on a ladder in front of it');
  until(() => !p.aloft && !p.held && p.state === 'move', 400);
  put(-17, 2, 0, A.yaw);
  p.inv = 1.2;
  I.mag = 1;
  until(() => rise() > 4.4, 300);
  if (!p.climb) {
    // it has him down again before he is up: that is its right
    G.clearFoes();
    continue;
  }
  I.mag = 0;
  p.hp = p.maxHp;
  step(150);
  check(p.hp === p.maxHp && p.climb, id + ' strikes him ' + rise().toFixed(1) + ' m up');
  check(abs(f.pos[1] - World.height(f.pos[0], f.pos[2], f.pos[1])) < 0.6, id + ' hangs in the air at ' + (f.pos[1] - n.y));
  I.mag = 1;
  until(() => !p.climb);
  check(rise() > 5.8, 'not up with ' + id + ' behind him: ' + rise());
  G.clearFoes();
}
// one that lies folded at the top cannot be climbed until it has been kicked down
check(!B.open, 'it is down already');
put(13, -2, 0, B.yaw);
I.mag = 1;
I.yaw = B.yaw;
step(60);
check(!p.climb, 'he climbs a ladder that is not there');
put(13, 0.1, 6, B.yaw + PI);
step(2);
check(G.useA === 'Kick the ladder down', 'no offer at the top: ' + G.useA);
G.use();
step(60);
check(B.open && n.flags.l1, 'it is not down');
put(13, -2, 0, B.yaw);
I.mag = 1;
I.yaw = B.yaw;
until(() => p.climb, 60);
check(p.climb, 'he does not climb the ladder he kicked down');
until(() => !p.climb);
check(abs(rise() - 6) < 0.1, 'not up the second: ' + rise());
// one that leans against the face of a shelf: up over the slope of it, not through it, and down again
{
  const C = Climbs.ladders.find(l => l.run > 0.2), f = Climbs.line(C, C.y0, 1.1);
  check(C, 'no ladder leans');
  const at = n.local(f[0], f[1]);
  put(at[0], at[1], 0, C.yaw);
  I.mag = 1;
  I.yaw = C.yaw;
  until(() => p.climb, 60);
  check(p.climb, 'he does not take hold of it');
  let deep = 0;
  t = until(() => (p.climb && p.climb.t > 0.3 && !p.climb.end && (deep = max(deep, World.land(p.pos[0], p.pos[2]) - p.pos[1])), !p.climb));
  say('leaning', C.run.toFixed(2), 'm over', (C.y1 - C.y0).toFixed(1), 'm, up in', (t / 60).toFixed(2), 's, in the ground by', deep.toFixed(2));
  check(deep < 0.12, 'he climbs through the land: ' + deep);
  check(abs(p.pos[1] - C.y1) < 0.15 && !p.aloft, 'not up: ' + p.pos[1] + ' ' + C.y1);
  step(40);
  check(abs(p.pos[1] - World.height(p.pos[0], p.pos[2], p.pos[1])) < 0.1 && p.pos[1] > C.y1 - 0.4, 'he does not stay up there');
  I.yaw = C.yaw + PI;
  until(() => p.climb, 200);
  check(p.climb, 'he does not find it from above');
  until(() => !p.climb);
  check(p.pos[1] < C.y0 + 0.3 && p.hp === p.maxHp, 'not down');
}
// the lift
put(-10, 19.2, 0, 0);
t = until(() => rise() > 11.9);
say('lift up in', (t / 60).toFixed(2), 's');
check(rise() > 11.9 && !p.aloft, 'the lift does not carry him: ' + rise());
step(120);
check(rise() > 11.9, 'it goes down again by itself');
put(-10, 21.2, 0, 0);
step(3);
check(G.useA === 'Call the lift', 'it cannot be called: ' + G.useA);
G.use();
t = until(() => Climbs.lifts[0].at === 0);
check(t < 800, 'it does not come');
// the ring over the gap
put(-11.6, 15.4, 12, yawOf(W(-11.6, 15.4, 12), W(-20, 15.4, 12)));
p.press('cast');
t = until(() => p.cast.flying, 120);
check(p.cast.flying, 'his anchor does not take the ring');
let low = 99;
t = until(() => ((low = min(low, rise())), !p.cast.on && p.state === 'move'));
say('swung across in', (t / 60).toFixed(2), 's, lowest', low.toFixed(2), 'to', n.local(p.pos[0], p.pos[2]).map(v => v.toFixed(2)).join(), rise().toFixed(2));
check(abs(rise() - 12) < 0.1 && n.local(p.pos[0], p.pos[2])[0] < -18, 'he did not get across: ' + n.local(p.pos[0], p.pos[2]) + ' ' + rise());
// a rotten way: a leap onto it brings one bay down, and him with it; the rest still stands, and it stays so
const bays = Collapse.bays.length;
check(bays >= 2, 'nothing is rotten here');
const bad_ = Collapse.bays[0], m0 = bad_.m;
put(0, 3, 6.4);
p.reset(m0, 0);
step(10);
check(abs(p.pos[1] - m0[1]) < 0.1, 'it does not carry him');
p.pos[1] += 4.2;
p.floor = null;
t = until(() => Collapse.bays.length < bays, 400);
say('gave way after', (t / 60).toFixed(2), 's');
check(Collapse.bays.length < bays, 'it holds a man who leaps on it');
t = until(() => !p.aloft && p.pos[1] < m0[1] - 5, 300);
check(p.pos[1] < m0[1] - 5, 'he does not fall with it');
const gone = n.flags[bad_.id], D = World.live.get(n.id).r.decks;
check(gone, 'nobody remembers');
G.mode = 'play';
World.unbuild(n.id, true);
await World.build(n.id);
check(!Collapse.bays.some(y => y.id === bad_.id) && World.height(m0[0], m0[2], m0[1] + 0.1) < m0[1] - 3, 'it stands again after he has been away');
return 'ladders ok';
