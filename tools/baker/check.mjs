// What a body needs, measured on a baked pack:   node tools/baker/check.mjs foe_chorister [mesh]
//   near and far triangles, and how much of the skin the far version keeps (95% or more, or the game does not trust it and draws the near one at any distance;
//   where less will do, say so with far: true, see pack.mjs)
//   shells: a closed one can be cut through and gets a face of flesh; one with an open edge shows its inside
//   mesh width on whatever is cut: a wound is laid in the vertices, so torso, shoulders, thighs and head want them 2 to 3 cm apart
//   what it is made of, by area. `!` marks what wants another look
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeRaw } from './pack.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const text = fs.readFileSync(root + '/src/core/textures.js', 'utf8'), from = text.indexOf('const LAYERS = ['), LAYERS = (0, eval)(text.slice(from + 15, text.indexOf('];', from) + 1));

export function measure(bin, m) {
  const q = decodeRaw(bin, m), n = m.v, k = m.ext / ((1 << m.pb) - 1), at = i => [0, 1, 2].map(a => m.lo[a] + q.p[a][i] * k);
  // vertices split for their normals or their picture count as one
  const seen = new Map(), to = new Int32Array(n);
  let u = 0;
  for (let i = 0; i < n; i++) {
    const s = q.p[0][i] + ',' + q.p[1][i] + ',' + q.p[2][i];
    let j = seen.get(s);
    if (j === undefined) seen.set(s, (j = u++));
    to[i] = j;
  }
  const up = new Int32Array(u).map((_, i) => i), top = x => { while (up[x] !== x) x = up[x] = up[up[x]]; return x; };
  const size = (a, b, c) => { const e = b.map((v, i) => v - a[i]), f = c.map((v, i) => v - a[i]); return Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) / 2; };
  const edges = new Map(), made = {}, wide = {};
  let near = 0, far = 0, lit = 0, dim = 0;
  const bone = i => { let b = 8; for (let c = 9; c < 12; c++) if (q.b[c + 4][i] > q.b[b + 4][i]) b = c; return q.b[b][i]; };
  for (let i = 0; i < m.i; i += 3) {
    const t = [q.ix[i], q.ix[i + 1], q.ix[i + 2]], P = t.map(at), A = size(...P), l = LAYERS[q.lay[t[0]] & 63];
    near += A;
    if (q.b[6][t[0]] > 40) lit += A;
    made[l] = (made[l] || 0) + A;
    if (m.sk) (wide[bone(t[0])] ||= []).push([Math.max(...[0, 1, 2].map(c => Math.hypot(...P[c].map((v, a) => v - P[(c + 1) % 3][a])))), A]);
    for (let c = 0; c < 3; c++) {
      const x = to[t[c]], y = to[t[(c + 1) % 3]];
      if (x === y) continue;
      const e = Math.min(x, y) * u + Math.max(x, y);
      edges.set(e, (edges.get(e) || 0) + 1);
      up[top(x)] = top(y);
    }
  }
  for (let i = 0; i < q.ix2.length; i += 3) {
    const t = [q.ix2[i], q.ix2[i + 1], q.ix2[i + 2]], A = size(...t.map(at));
    far += A;
    if (q.b[6][t[0]] > 40) dim += A;
  }
  // shells, and which of them gape
  const shells = {}, box = {};
  for (let i = 0; i < n; i++) { const s = top(to[i]), p = at(i), b = (box[s] ||= [p.slice(), p.slice()]); for (let a = 0; a < 3; a++) { b[0][a] = Math.min(b[0][a], p[a]); b[1][a] = Math.max(b[1][a], p[a]); } }
  for (const [e, c] of edges) if (c === 1) { const s = top(Math.floor(e / u)); shells[s] = (shells[s] || 0) + 1; }
  const open = Object.entries(shells).map(([s, edges]) => ({ edges, at: box[s][0].map((v, a) => (v + box[s][1][a]) / 2), size: Math.max(...box[s][1].map((v, a) => v - box[s][0][a])) })).sort((a, b) => b.size - a.size);
  // the longest edge that 9 of 10 parts of the skin on a bone stay below
  const width = Object.fromEntries(Object.entries(wide).map(([b, L]) => { L.sort((x, y) => x[0] - y[0]); const all = L.reduce((s, x) => s + x[1], 0); let s = 0; return [b, { mm: 1000 * (L.find(x => (s += x[1]) >= all * 0.9) || L[L.length - 1])[0], area: all }]; }));
  return { near: m.i / 3, far: q.ix2.length / 3, area: near, keeps: far / near, lit, dim, shells: Object.keys(box).length, open, width, made };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [name, only] = process.argv.slice(2), meta = JSON.parse(fs.readFileSync(`${root}/build/${name}.json`)), bin = fs.readFileSync(`${root}/build/${name}.bin`);
  for (const [k, m] of Object.entries(meta)) {
    if (!m || !m.v || !m.len || (only && only !== k)) continue;
    const r = measure(bin, m), pc = x => (x * 100).toFixed(0) + '%';
    console.log(`${k}: ${r.near} triangles near, ${r.far} far, ${r.area.toFixed(2)} m² of skin, far keeps ${pc(r.keeps)}${m.far ? ', which its maker answers for' : r.keeps < 0.95 ? ' !' : ''}${r.lit ? `, of what glows ${pc(r.dim / r.lit)}${r.dim < r.lit * 0.8 ? ' !' : ''}` : ''}`);
    console.log(`  ${r.shells} shells, ${r.open.length ? `${r.open.length} of them open ! ${r.open.slice(0, 4).map(s => `${s.edges} edges on one of ${s.size.toFixed(2)} m at ${s.at.map(v => v.toFixed(2)).join(' ')}`).join(', ')}` : 'all closed'}`);
    if (m.sk) console.log(`  mesh width (mm) by bone: ${Object.entries(r.width).filter(([, w]) => w.area > r.area * 0.01).map(([b, w]) => `${b}:${w.mm.toFixed(0)}`).join(' ')}`);
    console.log(`  made of ${Object.entries(r.made).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([l, a]) => `${l} ${pc(a / r.area)}`).join(', ')}`);
  }
}
