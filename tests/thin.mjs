// node tests/thin.mjs     the light versions of the meshes (src/sys/thin.js), unfolded with the game's own code out of every pack: the prepared ones in build/ and, if
// there is a release in dist/, the ones that travel, which must give the very same triangles. tools/build.py runs it at its end.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f)), bad = [];
const cx = vm.createContext({ console, window: {}, TextDecoder });
vm.runInContext(['src/core/math.js', 'src/core/shared.js', 'src/core/gl.js', 'src/sys/thin.js'].map(f => read(f)).join('\n').replace(/^Shared\.lay\(\);$/m, '') + ';var R = {}; globalThis.unfold = (q, bin, m, t) => { R.q = q; const run = g => { let r; do r = g.next(); while (!r.done); return r.value; }; const d = run(meshSteps(bin, m)); if (t) run(Thin.fit(d, t, bin)); return d; };', cx);
const packs = { build: n => ({ meta: JSON.parse(read(`build/${n}.json`)), bin: read(`build/${n}.bin`) }), dist: n => { const b = read(`dist/data/${n}.bin`), at = b.indexOf(10), h = JSON.parse(b.subarray(0, at)), z = b.subarray(at + 1); return { meta: h.meta, bin: h.size ? zlib.inflateRawSync(z) : z }; } };
const sum = l => { let h = 2166136261; for (const v of l) h = Math.imul(h ^ v, 16777619); return h >>> 0; };
let meshes = 0, whole = 0, light = 0, sent = 0;
const names = fs.readdirSync(path.join(root, 'build')).filter(f => f.endsWith('.json') && fs.existsSync(path.join(root, 'build', f.replace('.json', '.bin')))).map(f => f.slice(0, -5));
for (const n of names) {
  const a = packs.build(n), T = a.meta['~thin'];
  if (!T) continue;
  const out = fs.existsSync(path.join(root, `dist/data/${n}.bin`)) ? packs.dist(n) : null;
  if (out && !out.meta['~thin']) bad.push(`${n}: its light versions did not travel`);
  for (const k in T.of) {
    const m = a.meta[k], fail = w => bad.push(`${n} ${k}: ${w}`);
    if (!m) { fail('there is no such mesh'); continue; }
    for (const q of [1, 2]) {
      const d = cx.unfold(q, a.bin, m, T.of[k]), full = m.i;
      if (d.ix.length !== d.k || d.k % 3 || (d.ix2 ? d.ix2.length : 0) !== d.k2 + (d.k3 || 0) + d.k4 + d.k5) fail(`its lists do not add up at level ${q}`);
      if (d.ab.byteLength !== d.n * d.st) fail('its vertices do not add up');
      for (const l of [d.ix, d.ix2 || []]) if (l.some(v => v >= d.n)) fail(`a corner beyond its last vertex at level ${q}`);
      if (T.of[k].b && q === 1 && !(d.k < full && d.n < m.v)) fail('its light body is no lighter');
      if (q === 1) (meshes++, (whole += full / 3), (light += d.k / 3));
      // where a version ends, the next is shorter
      if (d.k5 && !(d.k5 < d.k4) || d.k4 && d.k2 && !(d.k4 < d.k2)) fail('a version for farther off is no shorter');
      if (out && out.meta['~thin'] && out.meta[k]) {
        const e = cx.unfold(q, out.bin, out.meta[k], out.meta['~thin'].of[k]);
        if (sum(e.ix) !== sum(d.ix) || sum(e.ix2 || []) !== sum(d.ix2 || []) || sum(new Uint32Array(e.ab)) !== sum(new Uint32Array(d.ab))) fail(`is another mesh in the release at level ${q}`);
        else if (q === 1) sent++;
      }
    }
  }
}
if (!meshes) bad.push('no light versions at all: run tools/prepare.py');
console.log(bad.length ? bad.slice(0, 12).join('\n') : `${meshes} light meshes unfold, ${Math.round(whole / 1000)}k triangles → ${Math.round(light / 1000)}k on a phone${sent ? `; ${sent} the same in the release` : ''}`);
process.exit(bad.length ? 1 : 0);
