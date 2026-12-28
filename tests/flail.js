// node tools/dry.mjs tests/flail.js --seed 112
// A foe hauled in with the cast held is swung round on the chain and thrown: every light creature of every region goes round in one piece, strikes
// the others, lands on the one it was thrown at, breaks on what stands in its way, comes back from past the edge, and gets up again. A keeper or a
// heavy one never leaves the ground. One that lies there is dragged. Struck or rolling, the hero lets go. And those who see another cut apart shrink back.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(525);
G.pause = async () => {};
const p = G.player,
  C = p.cast,
  out = {};
let home;
const fresh = () => {
  C.drop();
  G.clearFoes();
  Flail.list.length = 0;
  p.reset(home.slice(), 0);
  p.hp = p.maxHp;
  p.st = 100;
  p.lock = null;
  p.buf = null;
  Input.held.cast = 0;
  G.cam.yaw = 0;
  step(15);
  G.cam.yaw = 0;
};
const foe = async (id, x, z, o = {}) => {
  const f = await G.spawnFoe(id, { x: home[0] + x, z: home[2] + z, yaw: PI, guest: true, trait: false, seed: 5, ...o });
  if (f.dormant && f.wake) f.wake();
  f.maxHp = f.hp = 1000;
  f.log = [];
  if (f.mind) f.mind.think = () => null;
  const hurt = f.hurt;
  f.hurt = function (d, k, h) {
    this.log.push(h.move);
    return hurt.call(this, d, k, h);
  };
  return f;
};
const has = (f, m) => f.log.filter(x => x === m).length;
// cast at f and hold on. each(phase) is told every frame; returns the phases it went through
const go = (each = () => 0, most = 420) => {
  p.press('cast');
  const seen = [];
  for (let i = 0; i < most; i++) {
    p.inv = max(p.inv, 1);
    if (C.phase === 'bite') Input.held.cast = 1;
    step(1);
    check(!App.err, App.err);
    if (C.on && seen[seen.length - 1] !== C.phase) seen.push(C.phase);
    if (each(C.phase) === false) break;
    if (i > 5 && !C.on && !Flail.list.length) break;
  }
  Input.held.cast = 0;
  return seen;
};
const whole = f => {
  const F = f.fall;
  if (!F || !F.on) return f.core().every(Number.isFinite);
  for (let c = 0; c < F.m; c++)
    if (F.sk[c] === 1) {
      const i = F.sa[c],
        j = F.sb[c];
      if (!(hypot(F.p[i] - F.p[j], F.p[i + 1] - F.p[j + 1], F.p[i + 2] - F.p[j + 2]) < F.hi[c] * 1.35 + 0.02)) return false;
    }
  return true;
};
for (const region of ENV.ONLY ? [ENV.ONLY] : ['parish', 'kelp', 'vents']) {
  check(await G.travel(region, { land: true, seed: 112 }), 'travel');
  await App.follow;
  step(16);
  const spots = Toll.spots(G.beacons.find(b => b.on));
  // the most open of them: nothing solid within reach of a body on the chain, and level
  const free = s => {
    let m = World.solids.reduce((m, q) => min(m, hypot(q[0] - s[0], q[1] - s[2]) - q[2]), 9), up = 0;
    for (let i = 0; i < 8; i++) for (const d of [3, 6.5]) up = max(up, abs(World.land(s[0] + sin(i * 0.785) * d, s[2] + cos(i * 0.785) * d) - s[1]));
    return m - 6 * max(0, up - 0.4);
  };
  // in open country any level ground round the light will do
  if (World.realm.v === 2) for (let x = -30; x <= 30; x += 3) for (let z = -30; z <= 30; z += 3) {
    const u = p.pos[0] + x, v = p.pos[2] + z, y = World.land(u, v);
    if (World.shore(u, v) < -7 && y > 0) spots.push([u, y, v]);
  }
  home = spots.map(s => [s, free(s)]).sort((a, b) => b[1] - a[1])[0][0];
  const kinds = [];
  for (const id of Toll.who()) for (const part of id === 'chorister' ? ['tenor', 'treble', 'bass'] : [null]) kinds.push([id, part]);
  for (const [id, part] of kinds) {
    const name = part || id;
    if (out[name]) continue;
    fresh();
    const a = await foe(id, 0, 2.8, part ? { part } : {});
    if (!Flail.can(a)) {
      // too heavy, or not made for it: held or not, nothing changes
      const seen = go();
      check(!seen.includes('swing') && a.state !== 'slung', name + ' was swung');
      out[name] = 'no';
      continue;
    }
    const b = await foe('chorister', -0.4, 5.6, { part: 'tenor' });
    let turns = 0,
      high = 0,
      far = 0;
    const seen = go(ph => {
      if (ph === 'swing') {
        check(whole(a), name + ' comes apart on the chain');
        turns = max(turns, C.turns);
        const c = a.core();
        high = max(high, c[1] - World.height(c[0], c[2]));
        far = max(far, dist2(c, p.pos));
        check(!p.lock || p.lock !== a, 'looks at what it swings');
      } else if (Flail.list.length) check(whole(a), name + ' comes apart in the air');
    });
    check(seen.includes('swing') && seen[seen.length - 1] === 'back' && turns >= FLAIL.turns - 1, name + ' ' + seen + ' ' + turns);
    check(high > 0.7 && far > 1.6 && far < 3.2, `${name} went round ${high.toFixed(2)} high, ${far.toFixed(2)} out`);
    check(has(b, 'thrown') === 1 && has(a, 'thrown') >= 1, `${name} missed: ${a.log} / ${b.log}`);
    check(!(p.body.swordFree && p.body.swordFree.k === 1), 'the anchor stayed away');
    step(330);
    check(a.state === 'fight' && b.state === 'fight' && !a.astray && World.walk(a.pos[0], a.pos[2]) < 0.3, `${name} did not get up: ${a.state} ${b.state} ${a.astray}`);
    check(a.floats || abs(a.pos[1] - World.height(a.pos[0], a.pos[2])) < 0.1, name + ' floats');
    // it digs its heels in now
    check(!Flail.can(a) || G.time > a.braced, name + ' is not braced');
    out[name] = high.toFixed(2);
  }
}
const light = () => foe('chorister', 0, 2.8, { part: 'tenor' });
// one that stands beside him is struck once a turn, and not the swung one by itself
fresh();
let a = await light(),
  b = await foe('chorister', -2, -0.4, { part: 'bass' });
const at = b.pos.slice();
go(ph => {
  if (ph === 'swing') vcopy(b.pos, at);
});
check(has(b, 'swung') >= 1 && has(b, 'swung') <= FLAIL.turns + 1, 'beside him: ' + b.log);
// a tap still tears it out
fresh();
a = await light();
p.press('cast');
let saw = '';
for (let i = 0; i < 150; i++) {
  step(1);
  saw += C.phase + p.state;
}
check(!saw.includes('swing') && saw.includes('castR'), 'a tap swings');
// one that lies on the ground is dragged in by what is in it. Then it is swung, or the anchor is torn out, and it gets up either way
for (const hold of [0, 1]) {
  fresh();
  a = await light();
  a.pos[2] += 2;
  step(2);
  a.fell({ p: a.core(), dir: [0, 0, 1] }, 1);
  a.lie = 9;
  step(70);
  check(a.state === 'down' && a.fall.on, 'it stands');
  const from = dist2(a.pos, p.pos);
  let near = 9,
    held = 0;
  saw = '';
  p.press('cast');
  for (let i = 0; i < 200; i++) {
    if (C.phase === 'bite') Input.held.cast = hold;
    step(1);
    saw += C.phase + ' ' + p.state + ' ';
    if (C.phase === 'come') {
      held += a.fall.pin ? 1 : 0;
      near = min(near, dist2(a.pos, p.pos));
      check(a.state === 'down' && whole(a), 'dragged, it is ' + a.state);
    }
  }
  Input.held.cast = 0;
  check(held > 3 && near < from - 0.8, `it was not dragged: ${from.toFixed(1)} to ${near.toFixed(1)}`);
  check(saw.includes(hold ? 'swing' : 'castR') && !saw.includes(hold ? 'castR' : 'swing'), 'dragged in: ' + saw.slice(-60));
  check(!a.fall.pin, 'still pinned');
  a.lie = 0;
  step(300);
  check(a.state === 'fight' && !a.fall.on, 'after being dragged it is ' + a.state);
}
// something between them that the anchor went past and the foe cannot: it breaks on that. Nobody is there one moment and here the next
for (const x of [-0.12, 0, 0.12]) {
  fresh();
  a = await light();
  a.pos[2] += 1.2;
  step(2);
  const post = [home[0] + x, home[2] + 1.6, 1.1],
    bar = G.bar;
  let last = null;
  go(ph => {
    if (ph === 'bite')
      G.bar = function (x, z, r) {
        const [bx, bz] = bar.call(this, x, z, r),
          l = hypot(bx - post[0], bz - post[1]),
          k = l < post[2] + r ? (post[2] + r) / l : 1;
        return [post[0] + (bx - post[0]) * k, post[1] + (bz - post[1]) * k];
      };
    const c = a.core();
    if (last) check(vdist(c, last) < 0.7, `it is somewhere else at once: ${vdist(c, last).toFixed(2)} m, ${ph}`);
    last = c;
  });
  G.bar = bar;
  check(!C.on && has(a, 'thrown') === 1, 'behind the post: ' + a.log);
  step(300);
  check(a.state === 'fight', 'behind the post it is ' + a.state);
}
// something solid in the way: it breaks on that, and the hero has let go
fresh();
a = await light();
const all = World.solids,
  index = World.solidIndex;
World.solids = [...all, [home[0] - 2.2, home[2] - 0.4, 0.5]];
World.solidIndex = null;
let seen = go();
World.solids = all;
World.solidIndex = index;
check(seen.includes('swing') && has(a, 'thrown') >= 1 && !has(a, 'swung'), 'through a post: ' + a.log);
check(!C.on, 'still holding on');
// thrown out past the edge it comes back
fresh();
a = await light();
Input.held.cast = 1;
Flail.take(a);
let e = null;
for (let i = 0; i < 64 && !e; i++) for (let d = 1; d < 9 && !e; d += 0.25) if (World.walk(home[0] + sin(i / 10) * d, home[2] + cos(i / 10) * d) > 0 && !Flail.solid(home[0] + sin(i / 10) * d, home[1] + 1, home[2] + cos(i / 10) * d, 0.8)) e = [i / 10, d];
if (e && World.realm.v !== 2) { // in open country the edge is black water, and that keeps what it gets (docs/LEVELS.md)
  const q = [home[0] + sin(e[0]) * (e[1] - 1), 0, home[2] + cos(e[0]) * (e[1] - 1)];
  q[1] = World.height(q[0], q[2]) + 1;
  for (let i = 0; i < 20; i++) {
    Flail.hold(a, q, [0, 0, 0], [1, 0, 0]);
    step(1);
  }
  Flail.loose(a, [sin(e[0]) * 9, 2, cos(e[0]) * 9], p, null);
  let past = -9;
  for (let i = 0; i < 400; i++) {
    const was = a.pos.slice();
    step(1);
    past = max(past, World.walk(a.pos[0], a.pos[2]));
    check(dist2(was, a.pos) < 0.4, 'snapped back by ' + dist2(was, a.pos).toFixed(2));
  }
  check(past > 0.1 && past < 2.2 && !a.astray && World.walk(a.pos[0], a.pos[2]) < 0.2 && /fight|notice|calm|wary/.test(a.state), `past the edge ${past.toFixed(2)} ${a.state} ${a.astray}`);
  out.edge = past.toFixed(2);
}
// a blow or a roll lets it go
for (const how of ['blow', 'roll']) {
  fresh();
  a = await light();
  let n = 0;
  go(ph => {
    if (ph !== 'swing' || ++n < 12) return;
    p.inv = 0;
    if (how === 'blow') p.takeHit({ dmg: 1, kind: 'light', from: home });
    else p.press('roll');
    step(3);
    return false;
  });
  check(n === 12 && !C.on && (Flail.list.length || a.landed0), how + ' did not end it');
  for (let i = 0; i < 480 && a.state !== 'fight'; i++) step(1); // some lie there longer than others
  check(a.state === 'fight' && !p.body.swordFree, how + ': ' + a.state);
}
// killed on the chain it still goes round, and its light goes with it
fresh();
a = await light();
b = await foe('chorister', -0.4, 5.6, { part: 'bass' });
let n = 0;
go(ph => {
  if (ph === 'swing' && ++n === 10) a.hurt(1e5, 1, { p: a.core(), dir: [1, 0, 0], by: p, move: 'swung' });
});
check(a.dead && has(b, 'thrown') === 1, 'a dead one is dropped: ' + b.log);
step(200);
// keepers and the heavy stay where they are
for (const id in Bestiary.defs) {
  const d = Bestiary.defs[id];
  if (!(d.tags || []).includes('keeper') || (d.packs || []).some(k => Assets.absent(k))) continue;
  check(!Flail.can({ keeper: true, fall: {}, drop0() {} }), 'keepers');
}
// dread: the fearful shrink back, the bold do not, and what is begun is finished
fresh();
a = await light();
const L = [await foe('chorister', 2.4, 3, { part: 'treble' }), await foe('chorister', -2.4, 3, { part: 'bass' }), await foe('chorister', 3, 2, { part: 'tenor' })];
for (const f of [a, ...L]) f.rouse && f.rouse(true);
step(30);
for (const f of L) {
  f.mind.fright = 0;
  f.mind.cool = 0;
  f.dreadT = 0;
  f.ready();
}
L[0].mind.te.fear = 0.7;
L[0].mind.te.bold = 0.3;
L[1].mind.te.fear = 0.05;
L[1].mind.te.bold = 0.9;
L[2].mind.te.fear = 0.7;
L[2].perform(Object.keys(L[2].moves).find(k => L[2].moves[k].hit && L[2].moves[k].use));
const lost = Wounds.sever(a, 'armL');
check(lost && a.lost.armL, 'nothing was cut off');
check(L[0].mind.fright > 0.4 && L[0].mind.plan === 'give' && L[0].mind.cool > 0.5, 'the fearful stand ' + L[0].mind.fright);
check(L[1].mind.fright < 0.05 && L[1].mind.plan !== 'give', 'the bold run');
check(L[2].state === 'attack', 'a blow was called off');
const was = L[0].mind.fright;
Wounds.sever(a, 'armR');
check(L[0].mind.fright <= was + 1e-6, 'again so soon');
delete L[0].mind.think;
const d0 = dist2(L[0].pos, p.pos);
step(30);
check(!App.err, App.err);
out.backed = (dist2(L[0].pos, p.pos) - d0).toFixed(2);
return { flail: 'ok', ...out };
