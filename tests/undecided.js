// node tools/dry.mjs tests/undecided.js --seed 112        REGION=kelp SD=3 plays a country instead (parish, kelp, vents, shoal)
// Places that have not made up their mind. First every shape by itself: it is what was seen when the light reached it, it does what it is for, it loosens in the dark
// unless it was used, and it is the same when its ground comes back. Then whole countries: how many the rule sets down, whether each can be reached and settled, stairs and bridges walked.
const check = (ok, why) => { if (!ok) throw Error(why); };
window.STRICT = true;
await boot(); Work.ms = 100; G.pause = async () => {};
UI.start(true, 0, +(ENV.SD || 112), ENV.REGION); await World.regrowing; await App.follow; for (let i = 0; i < 40 && G.mode !== 'play'; i++) { step(20); await wait(5); } step(200);
const p = G.player, run = async (n, k = 2) => { for (let i = 0; i < n; i++) { step(k); await wait(0); } }, away = () => { for (const f of G.foes.slice()) G.clearFoe(f); G.foes.length = 0; G.combat = false; };
if (!ENV.REGION) {
await World.jump('test.levels'); step(60); away();
const f = dirY(p.yaw), s = dirY(p.yaw + PI / 2), P0 = p.pos.slice(), Y = p.yaw, at = (d, w = 0) => { const x = P0[0] + f[0] * d + s[0] * w, z = P0[2] + f[2] * d + s[2] * w; return [x, World.height(x, z), z]; };
let k = 0;
const n = World.node, put = async (L, o = {}) => { const out = [], U = Undecided.put(n, { L, p: at(9), yaw: Y + PI, ...o }, 't' + k++, out); U.outs = out; G.put({ p: at(0.5), yaw: Y }); await run(20); check(U.ready && U.on < 0, L + ' did not come up undecided'); return U; };
const near = async (U, w, d = 5) => { const a = U.yaw + w * D2R, q = [U.p[0] + sin(a) * d, 0, U.p[2] + cos(a) * d]; q[1] = World.height(q[0], q[2], U.p[1] + 0.5); G.put({ p: q, yaw: a + PI }); away(); for (let i = 0; i < 90 && (U.on < 0 || i < 40); i++) await run(1); await run(25); };
const gone = U => { for (const g of U.outs) g(); check(!Undecided.all.includes(U), 'left over'); };
// each shape from both sides
const pairs = [['chest', 'teeth'], ['drink', 'purse', 'gear'], ['friend', 'foe'], ['lamp', 'bell'], ['spring', 'door']], said = [];
const real = G.spawnFoe; const foes = []; G.spawnFoe = function (...a) { foes.push(a[0]); return real.apply(this, a); };
for (const L of pairs) for (let i = 0; i < L.length; i++) {
  const U = await put(L, { base: L.includes('drink') ? Undecided.uses.gift.base : undefined });
  const w = (i - (L.length - 1) / 2) * UNDECIDED.arc;
  { const a = U.yaw + w * D2R; check(U.L[U.see([U.p[0] + sin(a) * 9, U.p[1], U.p[2] + cos(a) * 9])] === L[i], 'seen wrong ' + L[i]); }
  p.hp = 40; p.flask = 1; G.combat = false;
  await near(U, w);
  check(U.on === i, L[i] + ' became ' + (U.shape && U.shape.id));
  const id = L[i], lies = Finds.all.filter(T => dist2(T.p, U.p) < 3);
  if (id === 'chest') {
    // the cape loosens it, and from the other side it is something else
    Dark.cover ? Dark.cover(p) : 0; Dark.on = true; await run(70); check(U.on < 0, 'the dark did not loosen it'); await run(12);
    Dark.on = false; await near(U, w); check(U.on === i, 'not settled again');
    G.put({ p: vadd(U.p, vmul(dirY(U.yaw), 1.2)), yaw: U.yaw + PI }); G.stepOffers(); check(G.useA === 'Open the chest', 'no way to open it: ' + G.useA); G.use(); const was = Growth.nacre; await run(110);
    check(U.f.used && Growth.nacre > was, 'nothing in the chest');
    Dark.on = true; await run(80); check(U.on === i, 'it loosened after use'); Dark.on = false;
  }
  if (id === 'teeth' || id === 'foe') { check(foes.length, 'nobody came out'); await run(30); const F = G.foes[0] || null; if (F) { const m = Finds.all.length; F.hurt ? (F.hp = 0.1, Bus.emit('kill', { foe: F })) : 0; await run(4); check(U.f.used && Finds.all.length > m, id + ' left nothing'); } foes.length = 0; }
  if (['drink', 'purse', 'gear'].includes(id)) { check(lies.length === 1, id + ' does not lie there: ' + lies.length); }
  if (id === 'friend') { G.put({ p: vadd(U.p, vmul(dirY(U.yaw), 1.3)), yaw: U.yaw + PI }); G.stepOffers(); check(G.useA === 'Sit with them', 'nobody to sit with'); G.use(); await run(300); check(p.hp > 60 && p.flask === p.maxFlask, 'no comfort'); }
  if (id === 'lamp') { G.put({ p: vadd(U.p, vmul(dirY(U.yaw), 2)), yaw: 0 }); p.hp = 30; await run(150); check(p.hp > 45, 'the lamp is cold'); }
  if (id === 'bell') { const S = U.T[i].solids.find(q => q.hit); check(S, 'nothing to strike'); S.hit({ p: U.p, v: [1, 0, 0] }); check(U.f.used, 'it did not ring'); }
  if (id === 'spring') { G.put({ p: vadd(U.p, vmul(dirY(U.yaw), 1.3)), yaw: 0 }); p.hp = 20; G.stepOffers(); check(G.useA === 'Drink from the spring', 'no drink'); G.use(); await run(120); check(p.hp > 60, 'dry'); }
  // its ground goes and comes back
  const F = JSON.parse(JSON.stringify(n.flags[U.key])); gone(U); n.flags[U.key] = F;
  const V = Undecided.put(n, U.q, U.key, (U.outs = [])); V.outs = U.outs; G.put({ p: at(0.5), yaw: Y }); await run(24); check(V.on === i, id + ' forgot what it was'); gone(V); away();
  for (const T of Finds.all.slice()) Finds.gone(T);
  said.push(id);
}
G.spawnFoe = real;
for (let i = 0; i < 200; i++) R.stepTiles(1 / 30); // (no pictures here, so what fades has to be told of the time)
check([...R.tiles.keys()].every(q => !/^made/.test(q)), 'tiles left over');
return 'undecided: ok';
}
// ───── whole countries
G.spawnFoe = () => { const q = { foe: null, o: {}, then: g => g(null) }; return q; };
const T = {}, bad = [], g = ENV.REGION, sd = ENV.SD || 112;
let places = 0, have = 0;
{
  const r = World.realm; let q = 0; for (let h; q < 200 && (h = r.front()); q++) if (!r.decide(...h)) break;
  for (const m of r.nodes.filter(m => m.kind !== 'base').slice(0, 45)) {
    await World.settle([m.x, m.y, m.z], false); G.put({ p: [m.x, m.y, m.z], yaw: m.yaw }); await run(7, 3); if (!World.live.has(m.id)) continue;
    places++;
    const U = Undecided.all.find(u => u.n === m && u.key === 'und'); if (!U) continue;
    have++; const use = m.flags.undq.u; T[use] = (T[use] || 0) + 1;
    const mid = (w, d) => { const a = U.yaw + w * D2R, x = U.p[0] + sin(a) * d, z = U.p[2] + cos(a) * d; return [x, World.height(x, z, U.p[1] + 0.5), z]; };
    G.put({ p: mid(0, 9), yaw: U.yaw + PI }); await run(26); if (!U.ready) { bad.push(use + ' not ready ' + g + sd + '.' + m.id); continue; }
    const way = U.L.findIndex(i => /^(stair|bridge|door)$/.test(i));
    G.put({ p: mid((max(way, 0) - (U.L.length - 1) / 2) * UNDECIDED.arc, 4.2), yaw: U.yaw + PI }); await run(40);
    if (U.on < 0) { bad.push([use, 'not settled', g + sd + '.' + m.id, U.p, 'he', p.pos.map(v => +v.toFixed(1)), U.d.toFixed(1), U.sure.toFixed(2), G.mode, !!G.cut, p.dead, Dark.on].join(' ')); continue; }
    if (way < 0 || U.on !== way) continue;
    if (U.L[way] === 'door') {
      // through it, and back again
      const from = U.p.slice(), pair = async (V, why) => { G.put({ p: vadd(V.p, vmul(dirY(V.yaw), 0.9)), yaw: V.yaw + PI }); G.combat = false; await run(20); G.combat = false; G.stepOffers(); if (G.useA !== 'Go through the door') return why + ' no way in: ' + G.useA; await Undecided.through(V); await run(12); return ''; };
      let w = await pair(U, 'out'); const far = hypot(p.pos[0] - from[0], p.pos[2] - from[2]), V = Undecided.all.find(u => u.key === 'exit');
      if (!w && (far < 50 || !V || dist2(V.p, p.pos) > 2.2 || World.walk(p.pos[0], p.pos[2]) > -0.3)) w = 'comes out nowhere ' + far.toFixed(0);
      if (!w) w = await pair(V, 'back'); if (!w && dist2(p.pos, from) > 3) w = 'does not come back';
      if (w) bad.push('door ' + g + sd + '.' + m.id + ' ' + w);
      continue;
    }
    // up the stair, over the bridge: a floor all the way, no step higher than he can take
    const A = U.q.p, L = U.q.to, line = [A, ...L]; let y = A[1], worst = 0, low = 9;
    for (let i = 1; i < line.length; i++) for (let t = 0; t <= 1; t += 0.02) { const x = lerp(line[i - 1][0], line[i][0], t), z = lerp(line[i - 1][2], line[i][2], t), h = World.height(x, z, y + 0.1), c = World.ceil(x, z, h + 0.3) - h; if (abs(h - y) > worst) worst = abs(h - y); low = min(low, c); y = h; }
    if (worst > 0.75 || abs(y - L[L.length - 1][1]) > 0.7 || low < 1.9) bad.push(use + ' cannot be walked ' + g + sd + '.' + m.id + ' step ' + worst.toFixed(2) + ' ends ' + (y - L[L.length - 1][1]).toFixed(2) + ' head ' + low.toFixed(1));
  }
}
console.log(JSON.stringify({ g, sd, places, have, T, bad }));
check(bad.length <= have * 0.04, 'too many that do not work');
return 'undecided: ok';
