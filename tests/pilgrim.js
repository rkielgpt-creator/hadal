// REGION=kelp MIN=14 node tools/dry.mjs tests/pilgrim.js --seed 5        SKILL=0.7 CLUMSY=0.1 GOD=0 lets him die
// Somebody plays a country from its landing to its keeper by the main road, with thumbs on a phone-sized screen: over land, bridges, stairs and ladders, the way
// the survey (src/gen/survey.js) says it goes, fighting whomever he meets on his level. Somebody else watches (tests/kit/watch.js). At the end: how long each
// piece took, what he fell, where he was held up.
const MIN = +(ENV.MIN || 14), SEED = +(ENV.SEED || 5), GOD = ENV.GOD !== '0';
[document.documentElement.cw, document.documentElement.ch] = [393, 852];
await boot(); Work.ms = 100; Input.device('touch'); G.pause = async () => {};
{ const wall = setTimeout; setTimeout = window.setTimeout = (f, ms = 0, ...a) => wall(f, ms / 10, ...a); }
const W = eval(await (await fetch('tests/kit/watch.js')).text())({ skin: ENV.SKIN !== '0', trace: ENV.TRACE || '' }); W.loud = 1;
const H = eval(await (await fetch('tests/kit/hands.js')).text())({ skill: +(ENV.SKILL || 0.7), clumsy: +(ENV.CLUMSY || 0.1), seed: SEED, size: null });
UI.start(true, 0, SEED); step(520); await App.follow;
const id = ENV.REGION || 'parish', p = G.player, f2 = v => v.map(q => q.toFixed(1)).join();
await G.travel(id, { land: true, seed: SEED }); await App.follow; step(30);
let M = World.realm; const road = M.lay.cells.map((c, i) => [c.road, i]).filter(q => q[0] >= 0).sort((a, b) => a[0] - b[0]).map(q => q[1]);
const log = [], say = s => log.push(`${(t / 60).toFixed(1).padStart(6)}  ${f2(p.pos).padStart(18)}  ${s}`);
let t = 0, k = 0, S = null, held = 0, was = p.pos.slice(), top = null, low = 0, walked = 0;
// the easiest way on foot to one floor of a form, from every other: beside brinks and under cliffs only if it must be
const field = (V, goal, shut) => {
  const n = V.y.length, cost = new Float64Array(n).fill(1e9), next = new Int32Array(n).fill(-1), Q = [], toll = new Float32Array(n);
  for (let i = 0; i < n; i++) { let c = 0; for (let e = i * 8; e < i * 8 + 8; e++) if (V.to[e] < 0 || V.fall[e]) c++; toll[i] = shut[i] === 1 ? 25 : 1 + c * 0.7 + (shut[i] ? 1.5 : 0); }
  if (!V.head) V.flood([goal], 0, true);
  cost[goal] = 0; Paths.push(Q, [0, goal]);
  while (Q.length) {
    const [c, i] = Paths.pop(Q); if (c > cost[i]) continue;
    const come = (m, d) => { const q = c + d * toll[m]; if (q < cost[m] && q < 1e8) (cost[m] = q), (next[m] = i), Paths.push(Q, [q, m]); };
    for (let j = V.head[i]; j < V.head[i + 1]; j++) { const e = V.tail[j]; if (!V.fall[e]) come(e >> 3, e & 1 ? 1.414 : 1); }
    for (const [a, b] of V.extra || []) if (b === i) come(a, 6);
  }
  return { cost, next };
};
// one piece of the country: its mains in order, then the way out
const piece = (j = k) => {
  const F = M.form(road[j]); if (!F) return null;
  F.mend(); // the steps that were cut where there was no way out
  const V = new Survey(F), L = F.places.filter(q => q.main !== undefined).sort((a, b) => a.main - b.main).map(q => ({ x: q.x, z: q.z, y: q.y, name: q.tpl, r: Math.min(4, (q.r || 6) * 0.5) }));
  if (F.out) L.push({ x: F.out.x, z: F.out.z, y: F.out.y, name: 'the way out', r: 3 });
  return { F, V, L, i: 0, t0: t, f: null, off: 0, ladder: new Map((V.extra || []).map(e => [e.join(), e])) };
};
const shutBy = V => { const shut = new Uint8Array(V.y.length); for (const L of World.live.values()) for (const q of L.r.solids) { const m = q[2] + 0.9; for (let x = Math.ceil(q[0] - m); x <= q[0] + m; x++) for (let z = Math.ceil(q[1] - m); z <= q[1] + m; z++) { const c = V.cell(x, z), d = hypot(x - q[0], z - q[1]) - q[2]; if (c < 0 || d > 0.9) continue; for (let n = c; n >= 0; n = V.next[n]) if (!(q.lo !== undefined && (V.y[n] >= q.top - 0.3 || V.y[n] + 1.7 <= q.lo))) shut[n] = d < 0.25 ? 1 : shut[n] || 2; } } return shut; };
const floorAt = (V, at, f) => { let b = -1, bd = 1e9; for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const n = V.near(at[0] + dx, at[2] + dz, at[1]); if (n < 0 || f.cost[n] >= 1e8) continue; const q = V.spot(n), d = hypot(q[0] - at[0], q[1] - at[2]) + abs(q[2] - at[1]) * 1.5; if (d < bd) (bd = d), (b = n); } return b; };
H.road = h => {
  if (G.region !== id) return null;
  if (!S) { S = piece(); if (!S) return null; say(`piece ${k}: ${S.F.rec.k} “${S.F.rec.n}”, ${S.L.map(q => q.name + '@' + q.y.toFixed(0)).join(' > ')}`); }
  const g = S.L[S.i]; if (!g) { if (k + 1 < road.length && M.form(road[k + 1])) (k++, (S = null)); return null; }
  if (hypot(g.x - h.pos[0], g.z - h.pos[2]) < g.r && abs(g.y - h.pos[1]) < 2.2) { say('reaches ' + g.name); S.i++; S.f = S.aim = null; return null; }
  if (!S.f || S.again < t) { S.again = t + 6 * 60; S.f = field(S.V, S.V.near(g.x, g.z, g.y), shutBy(S.V)); }
  if (h.climb) { const L = h.climb.L, n = S.to || g; return { yaw: n.y > h.pos[1] + 0.4 ? L.yaw : L.yaw + PI }; }
  // some metres ahead along the road, and there on his own feet round whatever stands in the way
  if (S.aim && t < S.aim.t && hypot(S.aim.to[0] - h.pos[0], S.aim.to[2] - h.pos[2]) > 1.4) return S.aim;
  S.aim = null;
  let n = floorAt(S.V, h.pos, S.f);
  if (n < 0) {
    // between two pieces: on to the gate of the next. Or he has fallen back into one he had left, or woke at a beacon: through that again
    const e = S.F.gate, far = hypot(e.x - h.pos[0], e.z - h.pos[2]);
    if (++S.off % 240 === 200) for (let j = k; j >= 0; j--) { if (!M.form(road[j])) continue; const s = j === k ? S : piece(j), i = s.L.length - 1, o = s.L[i], f = field(s.V, s.V.near(o.x, o.z, o.y), shutBy(s.V)); if (floorAt(s.V, h.pos, f) < 0) continue; if (j !== k) say('is back in piece ' + j); (k = j), (S = s), (S.i = i), (S.f = f), (S.again = t + 360), (S.aim = null), (S.off = 0); return null; }
    if (S.off === 2400) { say('off the road, far from any way to ' + g.name); S.lost = (S.lost || 0) + 1; }
    if (S.off > 2400 && S.off % 1200 < 600) return null;
    return (S.aim = { to: far > 12 ? [h.pos[0] + ((e.x - h.pos[0]) / far) * 9, 0, h.pos[2] + ((e.z - h.pos[2]) / far) * 9] : [e.x, 0, e.z], t: t + 90 });
  }
  S.off = 0;
  let q = S.V.spot(n);
  for (let i = 0; i < 7; i++) {
    const m = S.f.next[n]; if (m < 0) break;
    const r = S.V.spot(m);
    if (S.ladder.has(n + ',' + m)) {
      if (hypot(q[0] - h.pos[0], q[1] - h.pos[2]) > 2.2) break;
      S.to = { y: r[2] };
      const L = Climbs.ladders.slice().sort((A, B) => hypot(A.x - q[0], A.z - q[1]) - hypot(B.x - q[0], B.z - q[1]))[0];
      if (!L || hypot(L.x - h.pos[0], L.z - h.pos[2]) > 6) break;
      const down = r[2] < h.pos[1], u = down ? [L.x + sin(L.yaw) * 0.4, 0, L.z + cos(L.yaw) * 0.4] : [L.x - sin(L.yaw) * 0.5, 0, L.z - cos(L.yaw) * 0.5];
      if (hypot(u[0] - h.pos[0], u[2] - h.pos[2]) > 0.9) return { yaw: yawOf(h.pos, u), mag: 0.8 };
      if ((S.wait = (S.wait || 0) + 1) % 80 === 40 && G.useA) G.use();
      return { yaw: down ? L.yaw + PI : L.yaw, mag: 0.8 };
    }
    // not where a stair comes round again over his head, or under his feet
    const far = hypot(r[0] - h.pos[0], r[1] - h.pos[2]), near = hypot(q[0] - h.pos[0], q[1] - h.pos[2]);
    if (i > 0 && (abs(r[2] - h.pos[1]) > 0.4 + 0.8 * far || (near > 1.5 && far < near + 0.2))) break;
    q = r; n = m;
  }
  return (S.aim = { to: [q[0], q[2], q[1]], t: t + 150 });
};
H.onStuck = at => say('held up at ' + at.map(v => v.toFixed(2)) + ' in ' + (World.node?.tpl || '') + (World.blockers(at[0], at[2], 1).length ? ' by solids' : ''));
Bus.on('boss', e => say('keeper ' + e.phase + ' ' + e.foe.name)); Bus.on('death', () => say('DROWNS')); Bus.on('freed', () => say('is drawn out of a hole')); Bus.on('kindle', () => say('lights a beacon'));
let kills = 0, over = 0; Bus.on('kill', () => kills++); Bus.on('boss', e => { if (e.phase === 'end') over = t + 600; });
const t0 = Date.now(); let paused = 0, slow = 0, mark = p.pos.slice();
// PROBE='196.9:js': what that says when he has been on his way for so many seconds
const [pt, ...pj] = (ENV.PROBE || '').split(':'); let probe = pj.length ? pj.join(':') : null;
for (t = 0; t < MIN * 3600 && !(over && t > over); t++) {
  if (probe && t >= +pt * 60) { console.log('PROBE ' + JSON.stringify(eval(probe))); probe = null; }
  H.frame(); if (GOD && p.hp < 40 && !p.dead) (p.hp = p.maxHp), low++, (p.flask = p.maxFlask);
  if (!App.paused) step(1); else if (!Layer.top) { await wait(8); if (++paused > 320) (App.paused = false), (paused = 0); }
  if (G.mode === 'title' && t % 120 === 0 && !Layer.top) { say('has left it, and takes it up again'); if (Save.resume(Save.best())) { await G.resume(); await App.follow; S = null; H.path = null; M = World.realm; } }
  if (t % 20 === 0) await wait(0); if (t % 600 === 0) { await App.follow; await Promise.all([...World.jobs.values()].map(j => j.catch(() => {}))); }
  walked += min(1, hypot(p.pos[0] - was[0], p.pos[2] - was[2])); was = p.pos.slice();
  if (p.aloft) top = max(top === null ? -1e9 : top, p.pos[1]); else if (top !== null) { if (top - p.pos[1] > 3) say(`falls ${(top - p.pos[1]).toFixed(1)} m, life ${p.hp.toFixed(0)}`); top = null; }
  if (t % 3600 === 3599) { const d = hypot(p.pos[0] - mark[0], p.pos[2] - mark[2]); if (d < 6 && !G.bossF) say(`a whole minute within ${d.toFixed(0)} m, towards ${S && S.L[S.i] ? S.L[S.i].name + ' ' + f2([S.L[S.i].x, S.L[S.i].y, S.L[S.i].z]) : ''} in ${World.node?.tpl} ${p.state}`), slow++; mark = p.pos.slice(); }
}
return [`${id} ${SEED}: ${(t / 3600).toFixed(1)} min, ${walked.toFixed(0)} m, piece ${k} of ${road.length - 1}, ${kills} killed, life given back ${low} times, held up ${H.stuck}, ${((Date.now() - t0) / 1000).toFixed(0)} s`, ...log, W.report(+(ENV.MOST || 40))].join('\n');
