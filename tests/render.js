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
check(list.length > 1 && !R.castSome(R.sea.a, list, 1), 'expected a partial sea shadow');
check(draws === before + 1 && R.castSome(R.sea.a, list, 1e12), 'sea shadow job did not progress');
check(draws === before + list.length, 'shadow job skipped or repeated geometry');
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
check(!R.tiles.size && !R.hgt2 && !R.vis2, 'a streamed tile or window survived travel');
for (let i = 0; i < 20; ++i) { step(6); view(); }
check(JSON.stringify([R.hr, R.vLo, R.vSz]) === home, 'old water or light returned after the fade');
// A new descent at the Shoal must restore ground at the origin, even without
// a region change or any generated tiles near the spawn.
await World.windows([352, 0, 416], true);
await World.regrow({ seed: 4934 });
check(R.hr[0] <= 0 && R.hr[0] + R.hr[2] >= 0 && R.hr[1] <= 0 && R.hr[1] + R.hr[3] >= 0,
  'new descent kept a distant water window');
return { draws, terrain, regions: 3, shadowCasters: list.length };
