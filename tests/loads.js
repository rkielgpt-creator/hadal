// node tools/dry.mjs tests/loads.js --seed 112
// What hangs overhead: the same rooms have it every time, never where a keeper is, with floor, doors and headroom clear of it. The anchor brings it
// down on whoever stands below, he dies flat, and then each kind does what it does: the chain follows, the bell shuts one in and lets him out again,
// the stone rolls and stops, the metal burns foes as well. It lies where it fell until a rest hauls it up, and leaves nothing behind it.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player,
  told = [];
Bus.on('load', e => told.push(e.phase));
const fights = async region => {
  check(await G.travel(region, { land: true, seed: 112 }), 'travel');
  await App.follow;
  step(16);
  if (World.realm.v === 2) World.realm.lay.cells.forEach((c, i) => c.deep || World.realm.light(i)); // open country: all of it
  else for (let k = 0; k < 40; k++) {
    let more = false;
    for (const n of World.nodes.slice())
      if (n && n.doors) n.doors.forEach((d, i) => {
        if ((d.to === undefined || d.to < 0) && World.nodes.length < 44 && World.realm.decide(n, d, i, 0)) more = true;
      });
    if (!more) break;
  }
  return World.nodes.filter(n => n && n.kind === 'fight');
};
const go = async n => {
  check(await G.travel(G.region, { node: n.id, at: { p: [n.x, n.y || 0, n.z], yaw: n.yaw }, quiet: true }), 'no way to ' + n.id);
  await App.follow;
  step(16);
  check(World.live.has(n.id), 'not there');
  for (let i = 0; i < 400 && !Assets.want(LOADS.packs); i++) await new Promise(r => setTimeout(r, 5));
  step(4);
  p.inv = 1e9;
};
let L = null;
const lowest = () => L.d.feet.reduce((y, f) => min(y, L.pt(f)[1]), 99);
// him five metres off on a clear side, and these foes about the place below it: [id, across, away from him]
const set = async foes => {
  G.clearFoes();
  Load.again();
  L.unstand();
  if (L.d.away) L.d.away(L);
  L.hang();
  Scald.list.length = 0;
  const [x, z] = L.home;
  let a = 0;
  for (let k = 0; k < 24; k++) {
    let ok = true;
    a = k * 0.2618;
    for (let d = 1.5; d <= 6.5; d += 0.25) if (World.walk(x + sin(a) * d, z + cos(a) * d) > -0.4 || World.solids.some(s => hypot(s[0] - x - sin(a) * d, s[1] - z - cos(a) * d) < s[2] + 0.4)) ok = false;
    if (ok) break;
  }
  p.reset([x + sin(a) * 6, World.height(x + sin(a) * 6, z + cos(a) * 6), z + cos(a) * 6], a + PI);
  p.hp = p.maxHp;
  p.st = 100;
  p.lock = null;
  G.cam.yaw = a + PI;
  const F = [];
  for (const [id, dx, dz] of foes) {
    const f = await G.spawnFoe(id, { x: x + dx * cos(a) + dz * sin(a), z: z - dx * sin(a) + dz * cos(a), yaw: a, guest: true, trait: false, seed: 5 });
    if (f.dormant && f.wake) f.wake();
    f.mind.think = () => null;
    F.push(f);
  }
  step(2);
  told.length = 0;
  return F;
};
const until = (f, n = 600) => {
  let i = 0;
  for (; i < n && !f(); i++) step(1);
  return i;
};
const drop = () => {
  p.press('cast');
  check(until(() => L.phase === 'down') < 200, L.id + ' did not come down: ' + L.phase);
  check(told.includes('part') && told.includes('land'), 'nobody was told');
  check(hypot(L.x - L.home[0], L.z - L.home[1]) < 0.45, 'it came down ' + hypot(L.x - L.home[0], L.z - L.home[1]).toFixed(2) + ' m from where it hung');
};
const still = () => {
  check(until(() => L.phase === 'rest', 1500) < 1500, L.id + ' never comes to rest');
  const g = World.height(L.x, L.z);
  check(lowest() - g < 0.02 && lowest() - g > (L.id === 'anchor' ? -0.6 : -0.13), L.id + ' rests ' + (lowest() - g).toFixed(2) + ' m from the ground');
  check(L.solids.length && L.solids.every(s => World.solids.includes(s) && s[2] === s.to), 'one can walk through it');
  for (const v of [...L.o, ...L.q]) check(v === v, 'NaN');
  check([3, 7, 11, 15].every(i => !R.rings[i]), 'a ring of light stays where it struck');
};
const flat = f => {
  check(f.dead && f.flat, `${f.kindName} lives: ${f.hp}`);
  step(24); // the blow stops time for a moment
  // as it is drawn: a Beast's skeleton goes on lying down while the weight holds the rest of it where it is
  const S = f.rig || f.sk;
  for (let i = 0; i < S.P.length; i++) {
    const p = S.P[i],
      b = (S.bind || S.b)[i],
      o = (f.row * MAXB + i) * 12;
    if (!p || !b) continue;
    const y = R.bones[o + 4] * b[0] + R.bones[o + 5] * b[1] + R.bones[o + 6] * b[2] + R.bones[o + 7],
      top = min(f.lid(p[0], p[2]) + 0.05, hypot(p[0] - L.x, p[2] - L.z) < L.d.r * 0.6 ? World.height(p[0], p[2]) + 0.4 : 1e9);
    check(y < max(top, World.height(p[0], p[2]) + 0.15), `bone ${i} of it stands up through ${L.id}: ${(y - top).toFixed(2)}`);
  }
};
// what each does with the one below it
const does = {
  async anchor() {
    const [a, b] = await set([['chorister', 0.05, 0], ['chorister', 1.5, 0.6]]);
    drop();
    flat(a);
    check(!b.dead && b.hp < b.maxHp && b.state === 'down', 'the one beside it stands: ' + b.state);
    until(() => L.run >= LOAD.line, 300);
    check(L.run === LOAD.line && L.heap && hypot(L.heap[0] - L.x, L.heap[2] - L.z) > 0.6, 'the chain has not come down');
    still();
    check(L.solids.length === 2, 'two things to walk round');
  },
  async bell() {
    let [a, b] = await set([['chorister', 0.05, 0], ['chorister', 1.6, 0.4]]);
    drop();
    check(L.f === a && a.within && !a.dead && a.hp === a.maxHp, 'it is not shut in');
    step(30);
    check(!R.actors.includes(a.act) && !G.nearest?.(a), 'it is seen through bronze');
    check(b.hp < b.maxHp, 'nothing happened to the other');
    const hp = a.hp,
      at = b.deaf || 0;
    b.stand();
    b.set('fight');
    b.pos[0] = L.x + 3;
    b.pos[2] = L.z;
    L.d.hit(L, { p: [L.x, 1, L.z + 1.1], v: [0, 0, -9], by: p });
    check(a.hp < hp && b.deaf > at, 'the toll does nothing');
    check(L.held < 1, 'it was not set back');
    // it gets out by itself, and the bell lies on its side then
    until(() => !L.f, 900);
    check(!a.within && !a.dead && a.open > 0 && L.over_, 'it stays in there');
    still();
    check(L.solids.length === 2 && L.n.flags[L.key][4] === 1, 'it does not lie');
    // struck until it is quiet in there
    [a] = await set([['chorister', 0.05, 0]]);
    drop();
    for (let i = 0; i < 20 && !a.dead; i++) step(20), L.d.hit(L, { p: [L.x, 1, L.z + 1.1], v: [0, 0, -9], big: true, by: p });
    check(a.dead, 'it cannot be killed in there');
    step(120);
    check(a.gone && !L.f && !G.foes.includes(a), 'it is still in there');
    still();
    // too big for it
    [a] = await set([['mourner', 0.05, 0]]);
    drop();
    check(!L.f && a.hp < a.maxHp - 100 && /^(open|fall)$/.test(a.state), 'a mourner under a bell: ' + a.hp + ' ' + a.state); // off its stilts, or open where it stands
  },
  async stone() {
    const [a, b] = await set([['chorister', 0.05, 0], ['chorister', 0.1, 2.3]]);
    drop();
    const x = L.x,
      z = L.z;
    flat(a);
    until(() => L.phase === 'rest' || b.dead, 400);
    still();
    const D = hypot(L.x - x, L.z - z);
    check(D <= L.d.FAR + 0.1 && abs(D - L.D) < 0.15, `it rolled ${D.toFixed(2)} of ${L.D} m`);
    if (L.D > 2.5) check(b.dead && b.flat, 'it went round the second');
    check(World.walk(L.x, L.z) < -0.9, 'off the path');
    check(World.live.get(L.n.id).r.solids.every(s => L.solids.includes(s) || hypot(s[0] - L.x, s[1] - L.z) > s[2] + 0.9 * L.s), 'into something');
    check(hypot(L.n.flags[L.key][0] - L.x, L.n.flags[L.key][1] - L.z) < 0.15, 'kept in the wrong place');
    // one that goes on all fours hears it as well, and stays where it is
    for (const [x, z] of [[0.05, 0], [-0.3, 0.2], [0.3, -0.2]]) {
      const [c] = await set([['hound', x, z]]);
      drop();
      flat(c);
      still();
    }
  },
  async ladle() {
    const [a, b, c] = await set([['chorister', 0.05, 0], ['chorister', 0.2, 2.2], ['hollow', 1.4, -0.4]]);
    drop();
    flat(a);
    const hp = c.hp;
    step(150);
    check(Scald.list.length >= 4, `${Scald.list.length} pools`);
    check(Scald.list.some(s => hypot(s.x - L.x, s.z - L.z) > 2.5), 'it does not run');
    check(b.hp < b.maxHp - 20 || b.dead, 'the second is not burnt: ' + b.hp);
    void hp;
    still();
    // a foe thrown into it, and one that is made of it
    const s = Scald.pour(L.home[0], L.home[1] + 3, 1.2, { all: true, dmg: 8, time: 5 });
    step(20);
    const f = await G.spawnFoe('chorister', { x: s.x, z: s.z, yaw: 0, guest: true, trait: false, seed: 3 });
    f.mind.think = () => null;
    const was = f.hp;
    step(70);
    check(f.hp < was - 25, 'molten ground does not burn foes: ' + (was - f.hp));
    Scald.list.length = 0;
    const t = Scald.pour(s.x, s.z, 1.2, { dmg: 8, time: 5 });
    const now = f.hp;
    if (f.fall) f.stand();
    f.set('fight');
    step(40);
    check(f.dead || f.hp === now || f.state === 'down', 'it walks into what one of its own has put there');
    listDrop(Scald.list, t);
    check(Scald.proof({ kindName: 'penitent' }) || Wounds.facts(f).blood.hot === undefined, 'proof');
  },
};
const out = {};
for (const region of (ENV.REGION || 'shoal,parish,kelp,vents').split(',')) {
  const F = await fights(region),
    id = Load.kind(region);
  check(id && does[id], 'nothing hangs here');
  let rooms = 0,
    has = 0,
    first = null;
  for (const n of F.slice(0, 7)) {
    await go(n);
    rooms++;
    const l = Load.in(n),
      q = Load.of(n);
    check(!!l === !!q || n.hooks.some(h => h.on === 'drop'), 'a changed mind');
    if (!l) continue;
    has++;
    check(!n.foes.some(q => q.o.keeper), 'over a keeper');
    check(World.walk(...l.home) < -(l.d.r + 1), 'over the edge at ' + n.tpl);
    check(n.doors.every(o => hypot(o.x - l.home[0], o.z - l.home[1]) > 4), 'in a doorway of ' + n.tpl);
    check(l.pt([0, 0, 0])[1] > World.height(...l.home) + 2.3, 'he knocks his head on it in ' + n.tpl);
    if (q) check(hypot(q.x - l.home[0], q.z - l.home[1]) < (World.realm.v === 2 ? 9 : 1e-6), 'it has moved'); // in open country the pieces next door have a say in where there is room
    first = first || n;
  }
  check(has > 0 && (region === 'kelp' || F[0].tpl), 'no room has one');
  await go(first);
  L = Load.in(first);
  // it hangs there and sways, and nothing falls by itself
  const o = L.o.slice();
  step(200);
  check(L.phase === 'hang' && vdist(o, L.o) < 0.6 && vdist(o, L.o) > 1e-4, 'it does not hang');
  await does[id]();
  // him, if he stands there
  const [x, z] = L.home;
  await set([]);
  p.pos[0] = x;
  p.pos[2] = z;
  p.inv = 0;
  L.set('taut');
  L.part();
  until(() => L.phase !== 'fall');
  check(p.hp < p.maxHp - 20 && !p.dead, 'it goes through him: ' + p.hp);
  still();
  // put away and come back to: it lies where it lay
  const at = [L.x, L.z],
    N = first.id,
    solids = L.solids.slice(),
    list = Load.list.length;
  check(list >= 1, 'lost');
  await go(F.find(n => n.id !== N && dist2([n.x, 0, n.z], [first.x, 0, first.z]) > 60) || F[F.length - 1]);
  if (!World.live.has(N)) {
    check(!Load.list.some(q => q.n.id === N) && !World.solids.some(s => solids.includes(s)) && !Hooks.list.some(h => h.load === L), 'left behind');
    await go(World.nodes[N]);
    const M = Load.in(World.nodes[N]);
    check(M && M !== L && M.phase === 'rest' && hypot(M.x - at[0], M.z - at[1]) < 0.15 && M.solids.length, 'not where it lay');
    L = M;
    still();
  }
  // and a rest hauls it up
  Bus.emit('rest', {});
  step(40);
  L = Load.in(World.nodes[N]);
  check(L && L.phase === 'hang' && L.hook && !L.n.flags[L.key] && !L.solids.length, 'a rest leaves it lying: ' + (L && L.phase));
  out[region] = `${id} in ${has} of ${rooms}`;
}
if (App.err) throw Error(App.err);
return { loads: 'ok', ...out };
