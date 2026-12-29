// node tests/terrain_parity.mjs [seeds, comma-separated]
// Freeze graph planning, scenery and room definitions at published 0.4.
// When the version rotates out of v/, set HADAL_04 to an archived
// v/5c41b48487 directory from commit fe9f490.
// Run the new ground builder on precisely the same records in the same VM.
// Wall times are diagnostics only. The hard assertion is exact data equality.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { HOME, sizes, envField } from '../tools/genload.mjs';

const root = process.env.HADAL_04 || HOME + '/v/5c41b48487', field = envField(), boxes = sizes();
const scripts = [...fs.readFileSync(root + '/index.html', 'utf8').matchAll(/src="js\/(.+?)\.js"/g)]
  .map(m => m[1]).filter(p => /^(core\/(math|registry)$|gen\/|regions\/|rooms\/)/.test(p) && p !== 'gen/host');
function load(current) {
  const code = scripts.map(p => {
    const dir = current && /^gen\/(ground|terrain|build)$/.test(p) ? HOME + '/src/' : root + '/js/';
    return fs.readFileSync(dir + p + '.js', 'utf8');
  }).concat(current ? fs.readFileSync(HOME + '/src/gen/heard.js', 'utf8') : []).join('\n');
  return vm.runInThisContext('(function(self,window,boxes){' + code +
    '\nMESH_BOX=boxes;return {Realm,buildNode,runAll,terrainMesh,TERRAIN,Current,values:()=>[gD,gF,gO,gB]};})')({}, {}, boxes);
}

const old = load(false), next = load(true), times = [[], []];
const seeds = (process.argv[2] || '112').split(',').map(Number);
let pieces = 0, cells = 0, vertices = 0, samples = 0;
function run(X, M, id, stats) {
  const start = performance.now();
  const { lat, puts, ...result } = X.runAll(X.buildNode(M, id));
  stats.push(performance.now() - start);
  delete result.node.heard; // what can be heard in a room is newer than 0.4
  delete result.steady; // and so is light from what glows without a flame
  result.solids = result.solids.map(s => s.slice(0, 3)); // so is what a blade is told that it hit (MADE in src/gen/heard.js), after its place and its width
  return { result, lat };
}

for (const seed of seeds) for (const region of ['shoal', 'parish', 'kelp']) {
  const a = new old.Realm(region, seed);
  while (a.front()) a.decide(...a.front(), seed % 2);
  for (const n of a.nodes) for (const d of n.doors) if (d.to < 0) a.decide(n, d);
  const b = new next.Realm(region, seed, a.save());
  if (a.def.base) a.baseField = b.baseField = field;
  for (const n of a.nodes) {
    if (n.kind === 'base') continue;
    const buildA = () => run(old, a, n.id, times[0]), buildB = () => run(next, b, n.id, times[1]);
    const [u, v] = pieces % 2 ? [buildB(), buildA()].reverse() : [buildA(), buildB()];
    const message = region + ' ' + seed + ' ' + n.id + ' ' + n.tpl;
    for (const k of ['h', 'D', 'F', 'O', 'by']) assert.deepStrictEqual(v.lat[k], u.lat[k], message + ' ' + k);
    assert.deepStrictEqual(v.result, u.result, message + ' mesh, walk grids, scenery or gameplay');
    // Sample off-grid points too, before Float32 quantization.
    for (let j = 0.125; j < u.lat.d; j += 7) for (let i = 0.375; i < u.lat.w; i += 9) {
      const x = u.lat.x0 + i * 0.5, z = u.lat.z0 + j * 0.5;
      assert.equal(v.lat.site.height(x, z), u.lat.site.height(x, z), message + ' height');
      assert.deepStrictEqual(next.values(), old.values(), message + ' fields');
      samples++;
    }
    pieces++;
    cells += u.lat.h.length;
    vertices += u.result.terr.n;
  }
}
assert.ok(pieces > 0 && vertices > 0 && samples > 0);
// A 128 m square can fit more than 65,535 vertices. Check both the
// fully subdivided case and the case that fits into 16 bits after all.
function largeMesh(X, distance) {
  const w = 257, N = w * w;
  const lat = {
    w, d: w, x0: 0, z0: 0, k: 0, owner: () => 0, land: { sites: [{}] },
    site: { current: new X.Current(new X.Realm('kelp', 112)) },
    h: new Float32Array(N), F: new Float32Array(N), D: new Float32Array(N).fill(distance),
  };
  return X.runAll(X.terrainMesh(lat, new Float32Array(N).fill(1), X.TERRAIN));
}
for (const distance of [0, 8]) {
  const mesh = largeMesh(next, distance);
  assert.equal(mesh.big, distance === 0);
  assert.deepStrictEqual(mesh, largeMesh(old, distance));
}

const metrics = times.map(t => {
  const sorted = t.slice().sort((a, b) => a - b);
  return { total: Math.round(t.reduce((a, b) => a + b)), median: +sorted[pieces >> 1].toFixed(2),
    p90: +sorted[Math.floor(pieces * 0.9)].toFixed(2) };
});
console.log({ pieces, cells, vertices, samples, ms04: metrics[0], msCurrent: metrics[1] });
