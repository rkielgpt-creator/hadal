// node tools/dry.mjs tests/render.js --seed 4934
// Uses real assets, culling and draw submission. Run tools/tests/glsl.mjs
// separately for compilation and linking with the system GLES driver.
const check = (ok, what) => {
  if (!ok) throw Error(G.region + ': ' + what);
};
const draw = Mesh.prototype.draw;
let draws = 0, terrain = 0;
Mesh.prototype.draw = function (vao, count, lod) {
  check(this.vb && !this.vb.gone && !vao?.gone, 'drawing a released mesh or instance buffer');
  draws++;
  return draw.call(this, vao, count, lod);
};
const view = () => {
  R.render(G.player.pos);
  check(R.cost.main[1] > 0 && R.cam.VP.every(Number.isFinite), 'empty scene or invalid camera');
  check(R._groups.get('terr')?.length || R._groups.get('terrC')?.length, 'terrain missing from main pass');
  for (const s of [...R.statics, ...Array.from(R.tiles.values()).flatMap(t => t.statics)]) {
    check(s.mesh?.k && s.mesh.vb && !s.mesh.vb.gone, 'unloaded mesh ' + s.name);
    if (s.c) check(s.c.every(Number.isFinite) && s.rad >= 0, 'invalid bounds ' + s.name);
  }
};
// Observe transfer data before upload. Live tiles intentionally release the
// CPU copy of their vertices and triangles after WebGL accepts them.
const upload = World.upload, meshes = new Map();
World.upload = function* (r, ...args) {
  meshes.set(r.id, r.terr);
  yield* upload.call(this, r, ...args);
};
const region = async id => {
  meshes.clear();
  check(await G.travel(id, { seed: 351, quiet: true }), 'travel failed ' + id);
  await App.follow;
  step(3);
  view();
  for (const k of Regions.get(id).kit) check(Assets.all[k.m], 'missing scenery ' + k.m);
  for (const [key, { r }] of World.live) {
    check(!r.terr && !r.inst, 'retained a CPU copy of uploaded geometry');
    const t = meshes.get(key);
    check(t?.k > 0 && t.k % 3 === 0, 'empty generated mesh');
    const p = new Uint16Array(t.ab), st = t.st >> 1;
    for (let i = 0; i < t.k; i += 3) {
      const a = t.ix[i] * st, b = t.ix[i + 1] * st, c = t.ix[i + 2] * st;
      const area = (p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2]);
      check(area > 0, 'backwards, degenerate or out-of-range triangle');
    }
    terrain += t.k / 3;
  }
};
await boot();
Work.ms = 80;
G.pause = async () => {};
view();
const home = JSON.stringify([R.hr, R.vLo, R.vSz]);
const list = R.casters(R.sea.a), before = draws;
// The sea's shadow sends each prop by itself. Work out independently, from the corners of every box, which props the map can
// hold and at which level of detail, and compare with what is submitted. The pace must stay that of whole clusters.
const expected = [], submitted = [], cast = Mesh.prototype.draw, texel = (2 * R.sea.r) / R.Q.shS, mid = R.sea.a.c;
const old = s => (s.vao2 && s.c && dist2(s.c, mid) - s.rad > 17 ? 1 : 0),
  price = s => ((old(s) && s.mesh.k2 ? s.mesh.k2 : s.mesh.k) / 3) * (s.n || 1);
for (const s of list) {
  const inst = Batches.lists.get(s.vao);
  if (!inst || !s.n || s.kind === 'terr' || s.kind === 'plain') {
    expected.push('whole-' + s.mesh._no + '-' + (s.mesh.k2 ? old(s) : 0));
    continue;
  }
  for (let i = 0; i < inst.n; i++) {
    const b = inst.boxes, k = i * 6, r = hypot(b[k + 3], b[k + 4], b[k + 5]);
    if (2 * r < texel) continue;
    if (!list.planes.every(p => {
      for (let mask = 0; mask < 8; mask++) {
        let d = p[3];
        for (let a = 0; a < 3; a++) d += p[a] * (b[k + a] + (mask & (1 << a) ? 1 : -1) * b[k + 3 + a]);
        if (d >= 0) return true;
      }
      return false;
    })) continue;
    // what is large, or strays far from its fine shape, throws its shadow in full
    const slight = s.mesh.err ? inst.size[i] < 0.05 / s.mesh.err[0] : r < 5;
    expected.push(inst.first + i + '-' + (s.mesh.k2 && slight && hypot(b[k] - mid[0], b[k + 2] - mid[2]) - r > 17 ? 1 : 0));
  }
}
Mesh.prototype.draw = function (vao, n, lod) {
  lod = lod && this.k2 ? 1 : 0;
  let found = false;
  for (const inst of this.live) {
    const port = lod ? inst.light2 : inst.light;
    if (vao === (lod ? inst.vao2 : inst.vao)) for (let i = 0; i < n; i++) submitted.push(inst.first + i + '-' + lod);
    else if (port && vao === port.vao) for (let i = 0; i < n; i++) submitted.push(port.ids[i] + '-' + lod);
    else continue;
    check(n > 0 && n <= (port && vao === port.vao ? port.count : inst.n), 'shadow batch of the wrong length');
    found = true;
    break;
  }
  if (!found) {
    check(n === undefined, 'shadow VAO not owned by mesh');
    submitted.push('whole-' + this._no + '-' + lod);
  }
  return cast.call(this, vao, n, lod);
};
check(list.length > 1 && !R.castSome(R.sea.a, list, 1) && list.cursor === 1, 'expected a partial sea shadow');
while (list.cursor < list.length) {
  let i = list.cursor, budget = 90000;
  while (i < list.length && budget > 0) budget -= price(list[i++]);
  const done = R.castSome(R.sea.a, list, 90000);
  check(list.cursor === i && done === (i === list.length), 'shadow changed pace');
}
Mesh.prototype.draw = cast;
check(expected.length && new Set(submitted).size === submitted.length, 'a shadow caster was sent twice');
check(expected.sort().join() === submitted.sort().join(), 'shadow caster membership or detail changed');
const shadowDraws = draws - before;
check(shadowDraws < list.length, 'no shadow batches merged');
// Drawn again, nothing has changed: the lists already on the graphics card are used as they are.
check(R.castSome(R.sea.a, R.casters(R.sea.a), 1e12), 'whole sea shadow left unfinished');
const loads = gl.bufferData;
let sent = 0;
gl.bufferData = (...a) => (sent++, loads.apply(gl, a));
check(R.castSome(R.sea.a, R.casters(R.sea.a), 1e12) && !sent, 'an unchanged shadow list was uploaded again');
gl.bufferData = loads;
await region('parish');
// Contact shade must query the real ground instead of assuming sea level.
let samples = 0;
const height = World.height;
World.height = function (...args) { samples++; return height.apply(this, args); };
R.bodies(G.player.pos);
World.height = height;
check(samples, 'body contact ignored the regional ground');
// Keep an unfinished shadow job across a short move between two regions.
R.buildStaticShadow();
view();
R.shadowsChanged();
view();
check(R.sea.job, 'expected a queued shadow pass');
await region('kelp');
// Leave during a terrain fade and while the second water window is pending.
await World.windows(G.player.pos);
check(R.hgt2, 'expected a pending water height texture');
World.unbuild(World.live.keys().next().value, false);
await region('shoal');
// (of open country what stands far off is there from the beginning)
check((World.realm.v === 2 ? [...R.tiles.keys()].every(k => /^(big|far)/.test(k)) : !R.tiles.size) && !R.hgt2 && !R.vis2, 'a streamed tile or window survived travel');
for (let i = 0; i < 20; ++i) { step(6); view(); }
check(JSON.stringify([R.hr, R.vLo, R.vSz]) === home, 'old water or light returned after the fade');
// A new descent at the Shoal must restore ground at the origin, even without
// a region change or any generated tiles near the spawn.
await World.windows([352, 0, 416], true);
await World.regrow({ seed: 4934 });
check(R.hr[0] <= 0 && R.hr[0] + R.hr[2] >= 0 && R.hr[1] <= 0 && R.hr[1] + R.hr[3] >= 0,
  'new descent kept a distant water window');
return { draws, terrain, regions: 3, shadowCasters: list.length, shadowDraws };
