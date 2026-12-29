// node tools/dry.mjs tests/meeting.js --seed 112        WHO=ebb only one of them
// The first sight of a keeper (src/game/meeting.js): the Hermit, Saint Ebb, the two Sisters, Tamsin. Each comes on once, by himself, as he walks up to it: four pictures in which the
// eye is never in the ground, nobody jumps and nobody is hurt; then the fight, with the hands his again and the eye going on from where the scene has left it. Skipped at any moment it
// comes to the same. The second time there is none, and none for whoever has struck first.
const check = (ok, why) => { if (!ok) throw Error(`${who}: ${why} (cut ${G.cut}, scene ${!!G.cine}, ${f && f.state}, he ${G.player.state} at ${G.player.pos.map(v => v.toFixed(1))})`); };
let who = '', f = null;
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player, out = {}, settle = async () => { for (let i = 0; i < 900 && (G.moving || Work.q.length || Work.waiting || World.jobs.size || i < 60); i++) { G.update(1 / 60); await wait(3); } };
const LAIR = { ebb: 'parish', sisters: 'kelp', tamsin: 'vents' };
// at the door of its lair, the keeper whole and asleep
let door = null;
const again = async () => {
  G.cine = null;
  G.cut = false;
  if (G.bossF) G.bossDone(G.bossF);
  if (who === 'hermit') {
    door = { p: [0.3, 0, 47.5], yaw: 0 };
    G.put(door);
    if (Shoal.hermit.foe) G.clearFoe(Shoal.hermit.foe), Shoal.hermit.foe = null, Shoal.hermit.dead = false, G.queue.push(Shoal.hermit);
  } else {
    for (const s of G.spots.filter(s => s.foe && s.foe.keeper)) G.clearFoe(s.foe), (s.foe = null), (s.dead = false), G.queue.push(s);
    G.put(door);
  }
  for (let i = 0; i < 900 && !(f = who === 'hermit' ? Shoal.hermit.foe : G.foes.find(q => q.keeper)); i++) { step(1); await wait(2); }
  check(f, 'nobody there');
  p.inv = 0;
  p.hp = p.maxHp;
  step(2);
};
const walk = async until => {
  // he walks up to it, as fast as he can walk
  for (let i = 0; i < 900 && !until(); i++) {
    const a = yawOf(p.pos, f.pos);
    if (!G.cut) (p.yaw = a), (p.pos[0] += sin(a) * 0.05), (p.pos[2] += cos(a) * 0.05);
    step(1);
    if (i % 20 === 0) await wait(1);
  }
  check(until(), 'it never comes to it, ' + dist2(p.pos, f.pos).toFixed(1) + ' m off');
};
const well = how => {
  check(!G.cut && !G.cine && !G.meeting && G.mode === 'play', how + ': the hands are not his');
  check(G.bossF && !G.bossF.dead, how + ': no fight');
  check(p.state === 'move' && p.hp === p.maxHp, how + ': he is not as he was');
};
for (who of ENV.WHO ? [ENV.WHO] : ['hermit', 'ebb', 'sisters', 'tamsin']) {
  if (LAIR[who]) {
    check(await G.travel(LAIR[who], { land: true, seed: 112 }), 'travel');
    await settle();
    const r = World.realm;
    for (let i = 0; r.front() && i < 100 && !r.nodes.some(n => n.kind === 'lair'); i++) r.decide(...r.front());
    const n = r.nodes.find(n => n.kind === 'lair');
    door = { p: [n.x - sin(n.yaw) * n.r * 0.9, n.y, n.z - cos(n.yaw) * n.r * 0.9], yaw: n.yaw };
    await World.settle(door.p, false);
    G.put(door);
    await settle();
  } else {
    G.put({ p: [0.3, 0, 47.5], yaw: 0 });
    await settle();
  }
  // the whole of it
  await again();
  await walk(() => G.cine);
  check(G.meeting === f || G.meeting, 'another scene');
  let t = 0, shots = 0;
  while (G.cine && t < 20) {
    const was = G.lastCam.pos, him = p.pos.slice();
    step(1);
    t += 1 / 60;
    const e = G.lastCam.pos, l = G.lastCam.look;
    check([...e, ...l].every(Number.isFinite), 'no picture at ' + t.toFixed(2));
    check(e[1] > World.height(e[0], e[2], e[1]) + 0.1, `the eye is in the ground at ${t.toFixed(2)}: ${e.map(v => v.toFixed(1))}`);
    check(vdist(e, l) > 0.4, 'it looks at nothing at ' + t.toFixed(2));
    if (vdist(was, e) > 1) shots++;
    check(vdist(him, p.pos) < 0.05, 'he moves by himself');
  }
  check(shots >= 3 && shots <= 6 && t > 5 && t < 10, `${shots} cuts in ${t.toFixed(1)} s`);
  well('played out');
  const e = G.lastCam.pos.slice();
  step(1);
  check(vdist(e, G.lastCam.pos) < 0.3, 'the eye jumps by ' + vdist(e, G.lastCam.pos).toFixed(2));
  step(150);
  check(!App.err, App.err);
  out[who] = t.toFixed(1) + ' s';
  // once
  await again();
  await walk(() => G.bossF);
  check(!G.cine && !G.cut, 'a second time');
  // skipped
  for (const s of [0.05, 0.9, 1.8, 2.4, 3.6, 4.9, 6.2, 7.4]) {
    G.did['met.' + f.spot.id] = 0;
    await again();
    await walk(() => G.cine);
    step(round(s * 60));
    if (G.cine) G.skipCine();
    step(2);
    well(`skipped at ${s} s`);
    step(60);
  }
  // he strikes first
  G.did['met.' + f.spot.id] = 0;
  await again();
  f.hurt(3, 1, { p: f.core(), dir: [0, 0, 1], by: p, heavy: false });
  step(3);
  check(!G.cine, 'a scene for one he has struck');
  G.clearFoe(f);
}
return out;
