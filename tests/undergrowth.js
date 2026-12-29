// node tools/dry.mjs tests/undergrowth.js --seed 112
// What grows on the ground: on ground of its own room, outside of everything solid and off the paving, the same every time, and without the dice of
// the rooms. In the game it comes and goes with its ground, keeps to its triangles, and gives back what it took from the card.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
const out = {};
await boot();
Work.ms = 100;
G.pause = async () => {};
UI.start(true, 0, 112);
await World.regrowing;
step(60);

const same = (a, b) => {
  const x = new Uint8Array(a.buffer || a),
    y = new Uint8Array(b.buffer || b);
  return x.length === y.length && x.every((v, i) => v === y[i]);
};
for (const region of ['shoal', 'parish', 'kelp', 'vents']) {
  check(await G.travel(region, { land: true, seed: 112 }), 'no way there');
  await App.follow;
  const M = World.realm,
    list = M.def.undergrowth,
    all = Climes.grows(region), // the kinds of the region and of every landscape in it: the ground writes down a place in this list
    kinds = {};
  check(list && list.length <= UG.kinds && all.every(k => PLANTS[k]) && all.length < 85, 'a kind nobody knows, or too many');
  for (let i = 0; i < 7 && M.front(); i++) M.decide(...M.front());
  let places = 0,
    metres = 0;
  for (const n of M.nodes) {
    if (n.kind === 'base') continue;
    const r = runAll(buildNode(M, n.id)),
      g = r.growth,
      { lat, puts } = r,
      where = n.tpl + ': ';
    if (n.form !== undefined && !(g && g.n > 40)) continue; // bare rock or water: a country has such places
    check(g && g.n > 40, where + 'nothing grows');
    check(g.n < 16000 && g.data.byteLength === g.n * UG.bytes, where + g.n + ' places');
    const f = new Float32Array(g.data),
      b = new Uint8Array(g.data),
      [flat, round] = growRoom(puts);
    let next = 0;
    for (let c = 0; c < g.cells.length; c += 5) {
      const [x, y, z, from, many] = g.cells.subarray(c, c + 5);
      check(from === next && many > 0, where + 'places left out between the cells');
      next += many;
      for (let i = from; i < next; i++) {
        const o = i * 6,
          p = [f[o], f[o + 1], f[o + 2]];
        let bad = '';
        if (!(abs(p[0] - x) <= 1.001 && abs(p[2] - z) <= 1.001 && abs(p[1] - y) < 3)) bad = 'outside of its cell';
        if (i > from && b[i * 24 + 15] < b[i * 24 - 9]) bad = 'out of order';
        const u = floor((p[0] - lat.x0) / CELL),
          v = floor((p[2] - lat.z0) / CELL),
          q = v * lat.w + u;
        const top = n.table && hypot(p[0] - n.x, p[2] - n.z) < n.table + 0.2; // a great table: it grows on top of it
        if (!top) for (const k of [q, q + 1, q + lat.w, q + lat.w + 1]) if (lat.by[k] !== lat.k) bad = 'on ground of another room';
        const lo = min(lat.h[q], lat.h[q + 1], lat.h[q + lat.w], lat.h[q + lat.w + 1]),
          hi = max(lat.h[q], lat.h[q + 1], lat.h[q + lat.w], lat.h[q + lat.w + 1]);
        if (top ? abs(p[1] - n.y) > 0.01 : p[1] < lo - 0.001 || p[1] > hi + 0.001) bad = 'off the ground';
        for (const s of round) if (hypot(p[0] - s[0], p[2] - s[1]) < s[2] * 0.99) bad = 'inside of something solid';
        for (const s of flat) {
          const dx = p[0] - s[0],
            dz = p[2] - s[1];
          if (abs(dx * s[2] - dz * s[3]) < s[4] * 0.99 && abs(dx * s[3] + dz * s[2]) < s[5] * 0.99) bad = 'on the paving';
        }
        const k = floor(b[i * 24 + 14] / UG.forms);
        if (k >= all.length || !b[i * 24 + 13]) bad = 'without a kind or a size';
        if (bad) throw Error(`${region}: ${where}a place ${bad}`);
        kinds[all[k]] = (kinds[all[k]] || 0) + 1;
      }
    }
    check(next === g.n, where + 'places left over');
    places += g.n;
    metres += (g.cells.length / 5) * 4;
    // again, and once more without: the room itself must not notice. Every third room will do
    if (n.id % 3 !== 1) continue;
    const plant = undergrow;
    undergrow = function* () { return null; };
    const bare = runAll(buildNode(M, n.id));
    undergrow = plant;
    const again = runAll(buildNode(M, n.id));
    check(!bare.growth && same(again.growth.data, g.data), where + 'something else grew the second time');
    check(same(bare.terr.ab, r.terr.ab) && bare.inst.length === r.inst.length && bare.inst.every((e, i) => e.name === r.inst[i].name && same(e.data, r.inst[i].data)), where + 'the room itself changed');
  }
  for (const o of list) check(kinds[o.kind] > places * 0.002, `hardly any ${o.kind}: ${kinds[o.kind] || 0} of ${places}`);

  // along the road: it stands on every piece of ground that is up, and no two fronts share a number
  const p = G.player,
    road = [];
  for (const n of M.nodes) if (n.way && !n.side) {
    await World.build(n.id);
    road.push(...Realm.line(n));
  }
  let k = road.reduce((b, q, i) => (hypot(q[0] - p.pos[0], q[1] - p.pos[2]) < hypot(road[b][0] - p.pos[0], road[b][1] - p.pos[2]) ? i : b), 0),
    looks = 0,
    seen = 0,
    over = 0,
    fronts = 0;
  for (let t = 0; t < 900 && k < road.length - 1; t++) {
    const q = road[k],
      dx = q[0] - p.pos[0],
      dz = q[1] - p.pos[2],
      d = hypot(dx, dz) || 1;
    if (d < 1) k++;
    p.pos[0] += (dx / d) * 0.073;
    p.pos[2] += (dz / d) * 0.073;
    p.pos[1] = World.height(p.pos[0], p.pos[2]);
    G.cam.yaw += wrapA(atan2(dx, dz) - G.cam.yaw) * 0.05;
    for (const s of G.spots.slice()) G.removeFoe(s);
    step(1);
    R.stepTiles(1 / 60);
    if (t % 15) continue;
    if (t % 60 === 0) await wait(1);
    Undergrowth.fill();
    looks++;
    seen += Undergrowth.near + Undergrowth.far > 60;
    over = max(over, Undergrowth.near * 96 + Undergrowth.far * 24);
    const slots = [...Undergrowth.sites.values()].map(s => s.slot).filter(Boolean);
    fronts = max(fronts, slots.length);
    check(new Set(slots).size === slots.length && slots.every(s => s <= UG.fronts), 'fronts share a number: ' + slots);
    for (const key of Undergrowth.sites.keys()) check(key === 'home' || R.tiles.has(key), 'plants without their ground: ' + key);
  }
  check(seen > looks * 0.9, `bare ground on ${looks - seen} of ${looks} looks`);
  check(over < Undergrowth.most[R.q] * (World.realm.v === 2 ? 2 : 1.6), over + ' triangles'); // open country grows in all directions at once
  // he stands. The fronts run out, and it settles to what this level can draw
  for (let t = 0; t < 40 && [...R.tiles.values()].some(q => q.b); t++) for (let i = 0; i < 60; i++) R.stepTiles(1 / 60);
  step(60 * 18);
  Undergrowth.fill();
  check(
    [...Undergrowth.sites.values()].every(s => !s.slot || (s.tile.b && s.tile.b.out)),
    'a front that never ends: ' + JSON.stringify([...Undergrowth.sites.values()].map(s => [s.slot, s.wait, s.front, s.tile && s.tile.b])),
  );
  const tris = Undergrowth.near * 96 + Undergrowth.far * 24;
  check(tris < Undergrowth.most[R.q] * (World.realm.v === 2 ? 1.2 : 1.11), // every square keeps at least one plant, and there are more squares
     tris + ' triangles after a while');
  // where something is set down it goes at once, and where it burns within the time that was given
  {
    const [s] = [...Undergrowth.sites.values()].filter(q => q.n > 40),
      all = r => { let n = 0; for (let i = 0; i < s.n; i++) if (hypot(s.at[i * 6] - x, s.at[i * 6 + 2] - z) < r && s.bytes[i * 24 + 13]) n++; return n; },
      most = Array.from({ length: s.cells.length / 5 }, (_, i) => s.cells.subarray(i * 5, i * 5 + 5)).reduce((a, b) => (b[4] > a[4] ? b : a)),
      [x, , z] = most,
      [had, round] = [all(0.8), all(3)];
    check(had > 2, 'nothing grows where most of it grows');
    Undergrowth.clear(x, z, 0.4);
    const left = all(0.8);
    check(all(0.4) === 0 && left < had && all(3) === round - (had - left), 'the wrong ones were cleared away');
    Undergrowth.clear(x, z, 0.8, 1.5);
    step(30);
    check(all(0.8) > 0, 'it burns in no time');
    step(75);
    check(all(0.8) === 0 && all(3) === round - had && !Undergrowth.going.length, 'the wrong ones have burnt');
  }
  out[region] = { places, perMetre: +(places / metres).toFixed(1), most: over, tris, fronts };
}
// a room that goes takes its plants along, and a region its texture
{
  R.render(G.player.pos);
  const full = GLN.Texture;
  check(Undergrowth.tex, 'nothing was drawn');
  Undergrowth.leave();
  check(GLN.Texture === full - 1 && !Undergrowth.sites.size, 'something was kept');
}
check(!App.err, 'an error: ' + App.err);
return out;
