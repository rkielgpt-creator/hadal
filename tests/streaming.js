// node tools/dry.mjs tests/streaming.js --seed 112
// Real generated tiles, the slice scheduler and the worker's message handler.
// WebGL allocations are counted by the dry driver.
const check = (ok, what) => {
  if (!ok) throw Error(what);
};
Regions.defs.shoal.land = false; // the old string of rooms with its forks, as in a descent begun before there was open country
await boot();
Work.ms = 100;
G.pause = async () => {};
UI.start(true, 0, 112);
await World.regrowing;
step(500);
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
check(await G.followCurrent(), 'no landing');
await App.follow;
await Promise.all(World.jobs.values());
const M = World.realm, [first, door] = M.front(), next = M.decide(first, door);
const p = [door.x, door.y, door.z];
World.pos = p;
await World.build(next.id);
const tile = R.tiles.get('n' + next.id);
check(tile?.b?.gold, 'new room did not form');
const line = Realm.line(next);
for (const [x, z] of line) {
  // Even an immediate roll through a choice must not leave the player
  // walking over still invisible triangles. No animation time elapses here.
  const q = [x, World.height(x, z), z];
  R.revealFloor(q);
  check(R.stood(q) === 1 && World.walk(x, z) < 0, 'missing floor at ' + q);
}
let shared = 0;
for (const s of World.sq.values()) {
  if (s.from.size !== 1) continue;
  const g = s.from.values().next().value;
  check(s.w === g.w && (g.p || s.h === g.h), 'unnecessary grid copy');
  shared++;
}
check(shared, 'no single-owner cells exercised');

// Compare sampled coast, partial squares and open sea with a pointwise
// reference at every sky cell. Provisional heights are already in s.h.
await World.windows(p, true);
const top = skyFloor(World.depth), [cx, cz] = World.winAt;
for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
  const x = cx - 64 + i + 0.5, z = cz - 64 + j + 0.5,
    tx = floor(x / 16), tz = floor(z / 16), s = World.sq.get(sqKey(tx, tz)),
    v = s?.h[(z - tz * 16) * 2 * SQ + (x - tx * 16) * 2],
    y = Number.isFinite(v) ? v : World.fixedAt(x, z) ? World.old.height.call(World, x, z) : DEEP;
  check(top[j * 128 + i] === Math.fround(y), 'sample mismatch at ' + [x, z]);
}

// Pass messages through structured clone, including actual buffer transfers.
let sent = 0;
const port = {
  postMessage(msg, move) {
    if (msg.ready) return;
    const reply = structuredClone(msg, { transfer: move }), job = Gen.ask.get(reply.n);
    Gen.ask.delete(reply.n);
    if (reply.err) job.no(Error(reply.err));
    else job.ok(reply.r);
  },
};
genServe(port);
Gen.w = {
  postMessage(m, move) {
    check(m.op === 'air' && m.top.byteLength === 65536 && move[0] === m.top.buffer, 'incorrect transfer');
    const data = structuredClone(m, { transfer: move });
    sent++;
    queueMicrotask(() => port.onmessage({ data }));
  },
};
const textures = new Set();
for (let i = 0; i < 24; ++i) {
  await World.windows([cx - 50 + 4 * i, 0, cz]);
  for (const t of [R.vis, R.vis2, R.hgt, R.hgt2]) {
    check(t && !t.t.gone, 'released texture in a blend');
    textures.add(t);
  }
}
check(textures.size === 4 && sent === 24, 'texture churn or unexpected fallback');
const burst = [World.windows(p, true)];
await Promise.resolve(); // let the first sky job reach the worker
for (let i = 1; i <= 30; ++i) burst.push(World.windows([i * 8, 0, 0], true));
await Promise.all(burst);
check(sent === 26 && !Gen.ask.size, 'obsolete sky work was queued');
check(R.vLo[0] === 240 - 48 && R.hr[0] === 240 - 64.25, 'obsolete window won');
check(!World.ready(p), 'distant beacon kept stale windows');
Gen.w = null;

// A save near a seam must wait for its second owner. One landing, one
// upload of the final water window, even if both owners were evicted.
for (const id of [...World.live.keys()]) World.unbuild(id, true);
await World.windows(p, true);
check(!World.ready(p), 'landing on absent tiles');
let changes = 0;
const ground = R.setGround;
R.setGround = function (o) { changes++; return ground.call(this, o); };
await World.settle(p, false);
check(World.ready(p) && World.live.size >= 2 && changes === 1, 'unbatched landing');
R.setGround = ground;

// Leave in the middle of an upload, with another job about to start.
// A closed region must neither keep GPU objects nor accept late work.
const r = await Gen.build(M, first.id);
for (const id of [...World.live.keys()]) World.unbuild(id, true);
const buffers = GLN.Buffer, vaos = GLN.VertexArray;
const partial = World.raise(r, false, World.run);
check(!partial.next().done && !partial.next().done && GLN.Buffer > buffers, 'upload did not begin');
const queued = World.settle(p, false);
World.shrink();
check(GLN.Buffer === buffers && GLN.VertexArray === vaos, 'partial upload leaked on departure');
check(partial.next().done, 'continued uploading a discarded tile');
await queued;
check(!World.live.size && !World.sq.size && !World.uploads.size && !World.jobs.size && !R.tiles.size, 'obsolete job resurfaced');
check(!M.baseField && !M.sites && !World.coast && !R.spareHgt && !R.spareVis, 'stale region cache');
return { shared, skySamples: top.length, textures: textures.size, workerCalls: sent, batchedLanding: changes };
