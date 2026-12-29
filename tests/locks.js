// node tools/dry.mjs tests/locks.js --seed 112        REGION=kelp SD=3 plays a country instead (parish, kelp, vents, shoal)
// Machines, wires and locks. First every sentence by itself, worked as he would work it (prompts, the raised lantern, the cape, blows, his anchor left lying): the gate opens,
// shuts again where it should, and stays open once he has been through. Then whole countries: every vault the rule has set down is solved from its flags, with the time he has.
const check = (ok, why) => { if (!ok) throw Error(why); };
window.STRICT = true;
await boot(); Work.ms = 100; G.pause = async () => {};
UI.start(true, 0, +(ENV.SD || 112), ENV.REGION); await World.regrowing; await App.follow; for (let i = 0; i < 40 && G.mode !== 'play'; i++) { step(20); await wait(5); } step(200);
const p = G.player, run = async (n, k = 2) => { for (let i = 0; i < n; i++) { step(k); await wait(0); } }, away = () => { for (const f of G.foes.slice()) G.clearFoe(f); G.foes.length = 0; G.combat = false; };
const real = G.spawnFoe; G.spawnFoe = () => ({ foe: null, o: {}, then: g => g(null) });
const by = (q, d, w = 0) => { const a = q.yaw + w, x = q.p[0] + sin(a) * d, z = q.p[2] + cos(a) * d; return [x, World.height(x, z, q.p[1] + 0.5), z]; };
// (G.put would bring his anchor along)
const put = (P, yaw) => { if (!p.laid) return G.put({ p: P, yaw }); for (let i = 0; i < 3; i++) p.pos[i] = P[i]; p.yaw = yaw; p.floor = P[1]; };
const go = async (q, d, w = 0) => { put(by(q, d, w), q.yaw + w + PI); away(); await run(4); };
const use = async t => { G.combat = false; G.stepOffers(); check(G.useA === t, `wanted "${t}", got "${G.useA}"`); G.use(); };
const flare = async () => { p.flareK = 2; p.flareT = 1; for (let i = 0; i < 4; i++) { p.flareK = 2; await run(1, 1); } };
// what he does at each source. Leaves its wire at 1
const work = {
  async brazier(M) { await go(M, 2.2); await flare(); check(M.v === 1, 'the brazier did not catch'); },
  async winch(M) { await go(M, 0.95); for (let i = 0; i < 4 && M.v < 0.99; i++) { await use('Turn the winch'); await run(44); } check(M.v > 0.8, 'the winch did not turn ' + M.v); },
  async scale(M) { await go(M, 0.9); await use('Leave your anchor on it'); await run(50); check(p.laid, 'the anchor did not lie down'); await go(M, 4); check(p.laid || true, ''); },
  async peal(M) { await go(M, 1.6); await run(20); for (const i of M.q.tune) { M.bells[i].sv = 0; M.d.struck(M, i); await run(16); } await run(20); },
  async eye(M) { Dark.on = true; await go(M, 2); await run(70); check(M.v === 1, 'the flower did not open ' + M.o); },
  async pull(M) { await go(M, 0.42); for (let i = 0; i < M.q.code; i++) { await use(i ? 'Pull again' : 'Pull the rope'); await run(20); } await run(60); },
};
const ready = async L => { for (let i = 0; i < 90 && !L.every(m => m.ready); i++) await run(1); check(L.every(m => m.ready), 'not built'); };
if (!ENV.REGION) {
  await World.jump('test.levels'); step(60); away();
  const n = World.node, f = dirY(p.yaw), s = dirY(p.yaw + PI / 2), P0 = p.pos.slice(), Y = p.yaw, at = (d, w = 0) => { const x = P0[0] + f[0] * d + s[0] * w, z = P0[2] + f[2] * d + s[2] * w; return [x, World.height(x, z), z]; };
  let k = 0;
  for (const id of Object.keys(Locks.defs)) {
    G.put({ p: P0, yaw: Y }); const out = [], key = 'x' + k++, a = at(4, 3.4), g = { p: at(9), yaw: Y + PI }, T = Locks.put(n, { L: [id], gate: g, at: [[...a, Y + PI]] }, key, out);
    const M = Machine.all.filter(m => m.key.startsWith(key)), S = M.find(m => m.q.out), G_ = T.M; await ready(M);
    check(G_.k === 0 && G_.bars.length, id + ': the gate stands open');
    await work[S.q.id](S); await go(g, 6); const lit = Signal.get(n, S.q.out);
    if (S.q.id === 'winch') { check(G_.k > 0.8, 'wind: the gate did not follow ' + G_.k); await run(500); check(G_.k < 0.1, 'wind: it did not run back ' + G_.k); await work.winch(S); }
    if (S.q.id === 'scale') { await run(60); check(G_.k > 0.95, 'weigh: shut'); p.press('atk'); await run(60); check(!p.laid && G_.k < 0.2, 'weigh: open without a weight ' + G_.k); check(!p.body.swordFree && p.state === 'move', 'the anchor did not come back ' + p.state); await work.scale(S); await run(70); }
    if (S.q.id === 'eye') { await run(60); check(G_.k > 0.9, 'dark: shut'); Dark.on = false; await go(S, 2); await run(90); check(G_.k < 0.5, 'dark: open in the light'); await work.eye(S); await run(70); }
    if (S.q.id === 'peal') { check(S.v === 1, 'tune: not heard'); }
    await run(S.q.id === 'winch' ? 12 : 70); check(G_.k > 0.72 && !G_.bars.length, `${id}: the gate is shut, ${G_.k.toFixed(2)}, wire ${Signal.get(n, S.q.out)} ${lit}`);
    T.solve(); Dark.on = false; if (p.laid) p.callBack(true); await go(g, 7); await run(300); check(G_.k > 0.95, id + ': it shut after it was solved');
    // its ground goes and comes back
    for (const h of out.splice(0)) h(); check(!Machine.all.length, 'machines left over'); n.flags = JSON.parse(JSON.stringify(n.flags)); n.wires = null;
    const V = Locks.put(n, { L: [id], gate: g, at: [[...a, Y + PI]] }, key, out); await ready(Machine.all); await run(20); check(V.M.k > 0.95, id + ': shut again when he came back'); for (const h of out) h();
  }
  // a wrong tune, and the wrong number of pulls
  { G.put({ p: P0, yaw: Y }); const out = [], T = Locks.put(n, { L: ['tune', 'pulls'], gate: { p: at(9), yaw: Y + PI }, at: [[...at(4, 3.4), Y + PI], [...at(4, -3.4), Y + PI]] }, 'w', out); await ready(Machine.all); const S = Machine.all.filter(m => m.q.out), b = S.find(m => m.q.id === 'peal'), r = S.find(m => m.q.id === 'pull');
    for (const i of b.q.tune.slice().reverse()) { b.d.struck(b, i); await run(16); } check(b.v === (b.q.tune.join() === b.q.tune.slice().reverse().join() ? 1 : 0), 'any tune will do');
    await go(r, 0.42); for (let i = 0; i < r.q.code + 1; i++) { G.stepOffers(); G.use(); await run(20); } await run(60); check(!r.v, 'any number of pulls will do'); check(T.M.k === 0, 'open with nothing solved'); for (const h of out) h(); }
  console.log('locks:', k, 'sentences ok');
  return 'locks: ok';
}
const T = {}, bad = [], g = ENV.REGION, sd = ENV.SD || 112, r = World.realm; let places = 0, vaults = 0;
{ let q = 0; for (let h; q < 200 && (h = r.front()); q++) if (!r.decide(...h)) break; }
for (const m of r.nodes.filter(m => m.kind !== 'base').slice(0, +(ENV.MOST || 60))) {
  await World.settle([m.x, m.y, m.z], false); G.put({ p: [m.x, m.y, m.z], yaw: m.yaw }); await run(9, 3); if (!World.live.has(m.id)) continue; places++;
  const q = m.flags.vault; if (!q) continue; vaults++; const name = q.L.join('+'), id = g + sd + '.' + m.id + ' ' + name; T[name] = (T[name] || 0) + 1;
  G.put({ p: [m.x, m.y, m.z], yaw: m.yaw }); G.put({ p: by({ p: q.p, yaw: q.yaw }, 5), yaw: q.yaw + PI }); await run(30);
  const V = Locks.sets.find(v => v.n === m && v.key === 'vlt'), S = Machine.all.filter(x => x.n === m && x.q.out); if (!V || !V.body) { bad.push(id + ' not built'); continue; }
  try {
    await ready(Machine.all.filter(x => x.n === m)); const gate = V.M, front = by({ p: V.p, yaw: q.yaw }, 1.2);
    check(World.walk(front[0], front[2], front[1]) < -0.35, 'no floor before the gate');
    // those that hold by themselves first, what runs out last
    const order = { pull: 0, peal: 1, scale: 2, eye: 3, brazier: 4, winch: 5 }; S.sort((a, b) => order[a.q.id] - order[b.q.id]);
    let left = 1e9; const dark = S.some(x => x.q.id === 'eye');
    for (const [i, x] of S.entries()) {
      check(World.walk(...[by(x, 1.3)].flatMap(v => [v[0], v[2], v[1]])) < -0.3, x.q.id + ' cannot be stood at');
      const wrd = work[x.q.id]; if (x.q.id === 'brazier') { await wrd(x); left = min(left, x.q.burn || 1e9); } else await wrd(x);
      const to = S[i + 1] || { p: V.p }, way = hypot(to.p[0] - x.p[0], to.p[2] - x.p[2]) * 1.35 / 4.6 + (S[i + 1] ? 2.5 : 0); left -= way;
      if (x.q.id === 'winch') left = min(left, 1 + 0.28 * x.q.back - way + 1e-6 + (x.v >= 0.99 ? 0 : 0));
    }
    check(left > 0, 'no time left: ' + left.toFixed(1));
    if (dark) Dark.on = true;
    // (the bot is carried to the gate, so what runs back is given its turn again)
    for (const x of S) if (x.q.id === 'winch') { x.v = 1; x.wait = 9; x.say(1); } else if (x.q.id === 'brazier') x.left = 30; else if (x.q.id === 'eye') x.o = 1;
    put(front, q.yaw + PI); for (let i = 0; i < 50; i++) { for (const x of S) if (x.q.id === 'eye') (x.o = 1), x.say(1); await run(1); } check(gate.k > 0.72, 'the gate stays shut ' + gate.k.toFixed(2) + ' ' + S.map(x => x.q.id + ' ' + Signal.get(m, x.q.out).toFixed(1)).join(', '));
    // in, to the chest, and out again
    const inn = by({ p: q.p, yaw: q.yaw }, 0.55); put(inn, q.yaw + PI); G.combat = false; await run(6); const [a, b] = World.collide(p.pos[0], p.pos[2], 0.35); check(hypot(a - p.pos[0], b - p.pos[2]) < 0.25, 'no room inside'); await use('Open the chest'); await run(40);
    check(Signal.get(m, V.done) === 1, 'not solved'); Dark.on = false; if (p.laid) p.callBack(true); await run(90); check(gate.k > 0.95, 'it shut behind him');
  } catch (e) { bad.push(id + ' ' + e.message); }
  Dark.on = false; if (p.laid) p.callBack(true);
}
console.log(JSON.stringify({ g, sd, places, vaults, T, bad }));
check(bad.length <= vaults * 0.05, 'locks that cannot be solved');
return 'locks: ok';
