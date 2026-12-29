// node tests/skyline.mjs
// The rings on the horizon (docs/SKYLINE.md) as they lie in their packs, and what the engine draws of them. For thousands of views of every region: whatever is in the picture
// belongs to a slice that was drawn, on the way there and in the mirror.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { decodeRaw } from '../tools/baker/pack.mjs';

const root = new URL('../', import.meta.url), read = f => fs.readFileSync(new URL(f, root));
const rings = {};
for (const f of fs.readdirSync(new URL('src/regions', root))) {
  const s = read('src/regions/' + f).toString(), m = s.match(/skyline: \{ m: '(\w+)'/);
  if (!m) continue;
  assert(s.includes(`, '${m[1]}'`), `${f} has a skyline but not its pack`);
  const l = s.match(/lamp: (\[\[.*?\]), dark/);
  rings[m[1]] = { lamp: l && JSON.parse(l[1]) };
}
assert(Object.keys(rings).length > 3, 'a region has lost its skyline');

// the engine's own code, with a mesh that writes down what is asked of it
const drawn = [], R = { t: 0, P: { far: { use: () => far } }, common() {}, cam: null }, far = { set: () => far };
const { Skyline, SKYLINE, math } = vm.runInNewContext(`(function(R,Assets){${read('src/core/math.js')};const GLSL_COMMON='';${read('src/core/skyline.js')};return {Skyline,SKYLINE,math:{m4persp,m4look,m4mul}}})`, { console })(R, { all: new Proxy({}, { get: (_, k) => rings[k].mesh }) });

let seed = 5, views = 0, most = 0;
const rnd = (a, b) => a + (b - a) * ((seed = (seed * 48271) % 2147483647) / 2147483647);
for (const name in rings) {
  const head = JSON.parse(read(`build/${name}.json`))[name], q = decodeRaw(read(`build/${name}.bin`), head), P = (1 << head.pb) - 1, n = head.v, pos = new Float32Array(n * 3), [all, mirror] = head.sec, N = all.length - 2;
  for (let i = 0; i < n * 3; i++) pos[i] = head.lo[i % 3] + (q.p[i % 3][(i / 3) | 0] / P) * head.ext;
  assert.deepEqual([all[0], all[N + 1], mirror[0], mirror[N + 1]], [0, q.ix.length / 3, 0, q.ix2.length / 3], `${name}: its slices are not the whole of it`);
  // every slice from the far to the near
  for (const [S, ix] of [[all, q.ix], [mirror, q.ix2]])
    for (let k = 0; k < N; k++)
      for (let t = S[k], was = Infinity; t < S[k + 1]; t++) {
        const d = Math.max(...[0, 1, 2].map(c => Math.hypot(pos[ix[t * 3 + c] * 3], pos[ix[t * 3 + c] * 3 + 2])));
        assert(d <= was + 0.1, `${name}: slice ${k} is not in order`);
        was = d;
      }
  const flying = all[N + 1] - all[N];
  assert.equal(flying > 0, !!rings[name].lamp, `${name}: a lamp without a line, or a line without a lamp`);
  rings[name].mesh = { sec: head.sec, lo: head.lo, ext: head.ext, part: (a, b, lod) => drawn.push([a, b, lod]) };
  // where it is seen from: a step from its middle is up to 90 metres, and it follows
  for (let v = 0; v < 400; v++) {
    const yaw = rnd(-7, 7), home = [rnd(-200, 200), rnd(-200, 200)], eye = [home[0] + rnd(-64, 64), rnd(0.4, 9), home[1] + rnd(-64, 64)], a = rnd(-4, 4), up = rnd(-1.2, 1.3), tall = v % 5 === 4;
    const look = [eye[0] + Math.sin(a) * Math.cos(up), eye[1] + Math.sin(up), eye[2] + Math.cos(a) * Math.cos(up)];
    R.cam = { P: math.m4persp(tall ? 1.1 : 0.9, tall ? 0.46 : 2.16, 0.12, 260), V: math.m4look(eye, look, [0, 1, 0]) };
    const VP = math.m4mul(R.cam.P, R.cam.V), k = SKYLINE.lag, at = [eye[0] + (home[0] - eye[0]) * k, 0, eye[2] + (home[1] - eye[2]) * k], C = Math.cos(yaw), Y = Math.sin(yaw);
    Skyline.raise({ m: name, lamp: rings[name].lamp }, yaw, home);
    const inside = i => {
      const x = C * pos[i * 3] + Y * pos[i * 3 + 2] + at[0], y = pos[i * 3 + 1], z = -Y * pos[i * 3] + C * pos[i * 3 + 2] + at[2], w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15];
      return w > 0 && Math.abs(VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) < w && Math.abs(VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) < w;
    };
    for (const lod of [0, 1]) {
      drawn.length = 0;
      Skyline.draw(VP, eye, !!lod);
      assert(drawn.length <= 3 && drawn.every(d => d[2] === lod));
      const ix = lod ? q.ix2 : q.ix, on = new Uint8Array(ix.length / 3);
      for (const [a, b] of drawn) on.fill(1, a, b);
      if (!lod) most = Math.max(most, Math.abs(up) < 0.5 && !tall ? on.reduce((s, x) => s + x, 0) : 0);
      for (let t = 0; t < on.length - flying; t++) if (!on[t]) for (let c = 0; c < 3; c++) assert(!inside(ix[t * 3 + c]), `${name}: a triangle in view was left out (view ${v}, triangle ${t})`);
    }
    views++;
  }
}
console.log(`${Object.keys(rings).length} skylines, ${views} views: nothing in view is left out. At the most ${most} triangles in a level view`);
