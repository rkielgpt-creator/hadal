// node tools/baker/test.mjs     needs the shipped packs: python3 tools/prepare.py
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeRaw, encodeRaw } from './pack.mjs';
import { Group, ball, box, put, frame } from './sdf.mjs';
import { make } from './mesh.mjs';
import { charts, layout, paint, compose, split } from './atlas.mjs';

const build = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../build');
let n = 0, bytes = 0, pictures = 0;
for (const f of fs.readdirSync(build).filter(f => f.endsWith('.json'))) {
  const meta = JSON.parse(fs.readFileSync(path.join(build, f))), bin = fs.readFileSync(path.join(build, f.replace('.json', '.bin')));
  for (const [k, m] of Object.entries(meta)) {
    if (!m || !m.v || !m.len) continue;
    const q = decodeRaw(bin, m);
    assert.ok(encodeRaw(q).equals(bin.subarray(m.off, m.off + m.len)), `${f} ${k} does not survive the round trip`);
    assert.ok([q.ix, q.ix2, q.ix3 || []].every(L => L.every(i => i < m.v)), `${f} ${k} points past its vertices`);
    if (m.i3) assert.ok(m.i > m.i3 && m.i3 > m.i2 && m.i2 > 0, `${f} ${k} has its levels of detail in the wrong order`);
    if (m.sk) for (let i = 0; i < m.v; i++) assert.equal(q.b[12][i] + q.b[13][i] + q.b[14][i] + q.b[15][i], 255, `${f} ${k} weights`);
    n++;
    bytes += m.len;
  }
  // a mesh with a picture names one that lies beside it: three JPEGs, the last grey and twice as wide
  for (const [k, m] of Object.entries(meta)) {
    if (m && m.v && m.map) assert.ok(meta[m.map] && meta[m.map].jpg, `${f} ${k} has lost its picture ${m.map}`);
    if (!m || !m.jpg) continue;
    assert.equal(m.jpg.length, 3);
    m.jpg.forEach(([o, l], i) => {
      const b = bin.subarray(o, o + l), at = b.indexOf(Buffer.from([0xff, 0xc0]));
      assert.ok(b[0] === 0xff && b[1] === 0xd8 && b[l - 2] === 0xff && b[l - 1] === 0xd9, `${f} ${k} ${i} is no JPEG`);
      assert.deepEqual([b.readUInt16BE(at + 5), b.readUInt16BE(at + 7), b[at + 9]], [m.size, m.size * (i === 2 ? 2 : 1), i === 2 ? 1 : 3], `${f} ${k} ${i} has the wrong shape`);
    });
    pictures++;
  }
}
assert.ok(n, 'no packs in build/');
// what lies in the picture where a vertex points must be what the sculpture has there
{
  const paints = [[0.8, 0.1, 0.1], [0.1, 0.7, 0.2], [0.1, 0.2, 0.9]].map((c, i) => ({ c, rough: 0.2 + i * 0.3, metal: i % 2 }));
  const mesh = make(new Group([ball([0, 0, 0], 0.1, { paint: paints[0], k: 0.0001 }), ball([0.4, 0, 0], [0.1, 0.05, 0.07], { paint: paints[1], k: 0.0001 }), put(box([0, 0, 0], [0.05, 0.12, 0.03], 0.004, { paint: paints[2], k: 0.0001 }), [0, 0.4, 0.1], frame([1, 2, 0.5]))]), { h: 0.01, tris: 900, log: false });
  const L = charts(mesh).map(c => ({ ...c, fine: 1 })), size = 256, pad = 3, { scale, place } = layout(L, size, pad), sum = new Float64Array(mesh.lay.length * 6), sheets = L.map(c => paint(mesh, c, scale, pad, sum)), { val } = compose(sheets, place, size);
  const m = split(mesh, L.map((c, i) => [c, place[i], sheets[i]]), size, scale, pad, sum, 'x');
  assert.equal(m.idx.length, mesh.idx.length);
  let worst = 0;
  for (let i = 0; i < m.lay.length; i++) {
    const want = paints[m.pos[i * 3] > 0.25 ? 1 : m.pos[i * 3 + 1] > 0.2 ? 2 : 0], x = Math.min(size - 1, Math.floor(m.uv[i * 2] * size)), y = Math.min(size - 1, Math.floor(m.uv[i * 2 + 1] * size)), o = (y * size + x) * 8;
    worst = Math.max(worst, ...want.c.map((c, k) => Math.abs(val[o + 4 + k] - c)), Math.abs(val[o + 3] - want.rough), Math.abs(val[o + 7] - want.metal));
  }
  assert.ok(worst < 0.02, 'a vertex points at the wrong place in its picture: ' + worst);
}
console.log(`${n} meshes, ${(bytes / 1e6).toFixed(1)} MB: decoded and encoded again without a byte of difference${pictures ? `, ${pictures} pictures` : ''}`);
