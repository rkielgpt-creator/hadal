// node tools/dry.mjs tests/crossings.js
// CROSSING_SEED=168 BEARING=1 node tools/dry.mjs tests/crossings.js
// A moving collision probe with the hero's radius. No ability, AI or combat
// can distort the measurement. The world, door choices and streaming are live.
if (ENV.OLD) Regions.defs.shoal.land = false; // the old string of rooms
const seed = Number(ENV.CROSSING_SEED ?? 112), pickIndex = Number(ENV.BEARING ?? 0);
World.dice = () => seed;
await boot();
Work.ms = 100;
G.pause = async () => {};
UI.start(true, 0);
await World.regrowing;
step(500);
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
const need = (v, msg) => {
  if (!v) throw new Error(G.region + ' ' + msg);
};
need(await G.followCurrent(), 'no landing');
const r = G.player.r, grid = 0.25;
const stats = { seed, pickIndex, crossings: 0, forks: 0, seals: 0, metres: 0, maxRise: 0, maxCentreRise: 0, samples: 0, centreObstructions: 0 };
const point = p => [p[0], p[2]];
const pt = a => [a[0], World.height(a[0], a[1]), a[1]];
const here = () => point(G.player.pos);
const near = (p, q) => hypot(p[0] - q[0], p[1] - q[1]);
const format = p => p.map(x => x.toFixed(2)).join(',');
const stream = async a => {
  G.player.pos = pt(a);
  World.clock = 0;
  World.update(0.16, G.player.pos);
  await Promise.all([...World.jobs.values()]);
  World.gather(G.player.pos);
};
const valid = (x, z) => {
  if (World.walk(x, z) > -r * 0.5) return false;
  World.ref = World.height(x, z);
  const [a, b] = World.collide(x, z, r, G.zMin, G.zMax);
  return abs(a - x) + abs(b - z) < 1e-5 && Number.isFinite(World.height(x, z));
};
// A locally bounded breadth-first search. Keep away from solids, including
// standing lamps, and reject a single step high enough to trigger a fall.
function findPath(A, B, radius, testingSeal = false) {
  const width = 14;
  const size = Math.ceil((near(A, B) + width * 2) / grid) + 1;
  const x0 = A[0] - grid * floor(size / 2) + grid * round((B[0] - A[0]) / (grid * 2));
  const z0 = A[1] - grid * floor(size / 2) + grid * round((B[1] - A[1]) / (grid * 2));
  const loc = i => [x0 + (i % size) * grid, z0 + floor(i / size) * grid];
  const prev = new Int32Array(size * size).fill(-1), h = new Float32Array(size * size);
  const a = round((A[1] - z0) / grid) * size + round((A[0] - x0) / grid), queue = [a];
  prev[a] = a;
  h[a] = World.height(...A);
  let best = A;
  for (let j = 0; j < queue.length; ++j) {
    let i = queue[j];
    const q = loc(i);
    if (near(q, B) < near(best, B)) best = q;
    if (near(q, B) <= radius) {
      const route = [];
      while (i !== a) {
        route.push(loc(i));
        i = prev[i];
      }
      return route.reverse();
    }
    for (const n of [i - 1, i + 1, i - size, i + size]) {
      if (prev[n] !== -1 || abs(n % size - i % size) > 1) continue;
      const [x, z] = loc(n);
      if (!valid(x, z)) {
        prev[n] = -2;
        continue;
      }
      h[n] = World.height(x, z);
      if (abs(h[n] - h[i]) >= 0.46) continue;
      prev[n] = i;
      queue.push(n);
    }
  }
  if (testingSeal) return null;
  throw Error('stopped at ' + format(best) + ' ' + near(best, B).toFixed(2) + 'm short of ' + format(B) + ' from ' + format(A));
}
const checkSeal = (c, a, b, what) => {
  need(c.closed && !valid(...point(c.p)), what + ' lock had no effect');
  need(!findPath(a, b, 1.2, true), what + ' lock can be walked around');
  c.shut(false);
  need(findPath(a, b, 1.2, true), what + ' remains blocked when open');
  stats.seals++;
};
let label = '';
async function walkTo(goal, radius = 1) {
  const start = here();
  World.gather(pt([(start[0] + goal[0]) / 2, (start[1] + goal[1]) / 2]));
  try {
    const path = findPath(start, goal, radius);
    let at = start, moved = 0;
    for (const p of path) {
      const h = World.height(...at), rise = abs(World.height(...p) - h);
      stats.maxRise = max(stats.maxRise, rise);
      need(valid(...p) && rise < 0.46, 'walk changed at ' + format(p));
      moved += grid;
      stats.metres += grid;
      at = p;
      if (moved >= 5) {
        await stream(at);
        moved = 0;
      }
    }
    await stream(at);
  } catch (e) {
    throw Error(label + ' ' + e.message);
  }
}
function probe(n, door) {
  const line = [[door.x, door.z], ...(n.form === undefined ? Realm.line(n) : World.realm.forms[n.form].links[0].parts[0].slice(0, -2))];
  let worstWalk = -100, worstRise = 0, whereWalk, whereRise, last, blocked;
  for (let k = 1; k < line.length; k++) {
    const a = line[k - 1], b = line[k], steps = max(1, Math.ceil(near(a, b) / 0.15));
    for (let j = 0; j <= steps; j++) {
      const x = lerp(a[0], b[0], j / steps), z = lerp(a[1], b[1], j / steps);
      const w = World.walk(x, z), h = World.height(x, z);
      need(Number.isFinite(w + h), 'non-finite road at ' + format([x, z]));
      if (last !== undefined && abs(h - last) > worstRise) {
        worstRise = abs(h - last);
        whereRise = [x, z, last, h];
      }
      if (w > worstWalk) {
        worstWalk = w;
        whereWalk = [x, z];
      }
      if (!valid(x, z)) {
        stats.centreObstructions++;
        if (!blocked) blocked = {
          p: [x, z],
          solids: World.solids.filter(([a,b,d]) => hypot(a - x, b - z) < d + r),
          beacons: G.beacons.filter(b => near(point(b.p), [x, z]) < 1.1 + r).map(b => b.id),
        };
      }
      last = h;
      stats.samples++;
    }
  }
  if (blocked || worstRise >= 0.46)
    console.log(label, 'centre', worstWalk.toFixed(2), format(whereWalk), 'rise', worstRise.toFixed(2), format(whereRise || []), blocked || {});
  need(worstWalk <= -r / 2 && worstRise < 0.46, label + ' interrupted ground');
  stats.maxCentreRise = max(stats.maxCentreRise, worstRise);
  stats.crossings++;
}
async function links(n) {
  await stream(here());
  while (n.doors.some(o => o.main)) {
    const o = n.doors.find(o => o.main);
    label = (n.tpl || 'base') + ' exit';
    await walkTo([o.x, o.z]);
    if (o.to < 0 && o.fork) {
      await walkTo([o.ax, o.az]);
      const f = World.fork;
      need(f?.o === o && f.action.near(G.player), label + ' inaccessible bearing');
      need(World.takeBearing(f, pickIndex % f.heads.length), 'no selection');
      stats.forks++;
    }
    need(o.to >= 0, label + ' never opened');
    await stream(here());
    const next = World.nodes[o.to];
    label = (n.tpl || 'base') + ' -> ' + next.tpl;
    probe(next, o);
    const road = Realm.line(next);
    await walkTo(road.at(-1), 1.45);
    n = next;
    console.log(label, 'ok');
  }
  return n;
}
const landing = here(), base = World.nodes[0], door = base.doors[0], first = World.nodes[1];
need(World.realm.seed === seed, 'unpinned seed');
await stream(landing);
need(World.shut(base) && Shoal.jaw.closed && (World.realm.v === 2 || !valid(door.ex, door.ez)), 'unearned crossing');
need(!findPath(landing, [0, 95], 1.2, true), 'back door to the arena');
stats.seals++;
// Occupy the far side of the same seam as if the keeper had fallen.
G.slain.ondrel = 1;
Shoal.ondrel.dead = true;
Shoal.bounds();
await stream([0, 95]);
label = 'authored seam';
need(!World.shut(base) && !Shoal.jaw.closed, 'sealed after victory');
await walkTo([door.x, door.z]);
probe(first, door);
await walkTo(Realm.line(first).at(-1));
await walkTo(landing, 0.55);
console.log('authored seam ok');
delete G.slain.ondrel;
Shoal.ondrel.dead = false;
Shoal.bounds();
let stair;
if (World.realm.v === 2) {
  // open country is walked by tests/country_walk.js. Here: the interchange at its end
  const M = World.realm;
  while (M.front()) need(M.decide(...M.front()), 'no way on');
  stair = M.nodes.find(n => n.tpl === 'shoal.stair');
  const a = stair.way.b[2], q = [stair.x - sin(a) * stair.r * 0.6, 0, stair.z - cos(a) * stair.r * 0.6];
  await World.settle(q, false);
  G.put({ p: [q[0], World.land(q[0], q[2]), q[2]], yaw: a });
  await stream(here());
} else stair = await links(first);
need(stair.tpl === 'shoal.stair', 'did not reach stair');
for (const region of ['home', 'parish', 'kelp']) {
  label = 'stair -> ' + region;
  const gate = World.node.triggers.find(t => t.fn === 'to_' + region);
  await walkTo(point(gate.p), gate.r * 0.6);
  if (region === 'home') continue;
  const offer = G.offers.find(o => o.p === gate.p);
  need(await offer.run(), 'crossing failed to ' + region);
  let end;
  if (World.realm.v === 2) {
    // open country is walked by tests/country_walk.js. Here: its keeper's floor, which has one way in and one lock
    const M = World.realm;
    while (M.front()) need(M.decide(...M.front()), 'no way on');
    end = M.nodes.find(n => n.kind === 'lair');
    const a = end.way.b[2], q = [end.x - sin(a) * end.r * 0.5, 0, end.z - cos(a) * end.r * 0.5];
    await World.settle(q, false);
    G.put({ p: [q[0], World.land(q[0], q[2]), q[2]], yaw: a });
    await stream(here());
  } else end = await links(World.nodes[0]);
  need(end.kind === 'lair' && World.shut(end), 'unsealed lair');
  label = end.tpl + ' floor';
  const t = end.triggers.find(t => t.fn === 'to_stair');
  await walkTo(point(t.p), t.r * 0.5);
  const exit = G.offers.find(o => o.p === t.p);
  need(!exit.text(), 'early exit');
  const seal = G.curtains.find(c => c.node === end.id);
  const line = World.realm.v === 2 ? World.realm.forms[end.form].links.find(l => l.main && l.b.id === end.id).pts : Realm.line(end);
  seal.shut(true);
  checkSeal(seal, here(), line[Math.floor(line.length * 0.6)], end.tpl);
  end.flags.fallen = 1;
  need(exit.text() && await exit.run(), 'no return trip');
  await stream(here());
}
return stats;
