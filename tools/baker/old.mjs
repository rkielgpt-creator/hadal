// The first creatures were sculpted with a tool that is lost; only their finished meshes are left. This takes such a mesh, or a part of it, as
// something to work with: thinned out, with the full mesh standing in for the sculpture when its surface is painted (atlas.mjs).
//   old('hero', 'hero', { tris: 9000, keep: (p, q) => p[1] > 1.6, look(t, x, y, z) { … } })
// keep: which triangles, by their middle and q = { lay, bone, n }. look: as in a paint (sdf.mjs). move(p) → p: every vertex may be shifted first
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { V, clamp } from './sdf.mjs';
import { thin, blend } from './mesh.mjs';
import { decodeRaw } from './pack.mjs';
const { min, max, abs, sqrt, floor } = Math;
const here = path.dirname(fileURLToPath(import.meta.url)), packs = new Map(), root = path.resolve(here, '../..');

function pack(name) {
  if (!packs.has(name)) {
    // the scenery of the first regions was never given up: it is taken from the last release
    let f = path.join(here, 'old', name + '.json');
    if (!fs.existsSync(f)) f = path.join(root, 'v', JSON.parse(fs.readFileSync(path.join(root, 'version.json'))).hash, 'data', name + '.json');
    const j = JSON.parse(fs.readFileSync(f)), z = Buffer.concat(j.z.map(s => Buffer.from(s, 'base64')));
    packs.set(name, { meta: j.meta, bin: j.size ? zlib.inflateRawSync(z) : z });
  }
  return packs.get(name);
}
// a value the old pack kept beside its meshes: bones, grips, wicks
export const kept = (name, what) => structuredClone(pack(name).meta[what]);
export const names = name => Object.keys(pack(name).meta).filter(k => pack(name).meta[k].len);
// a mesh that stays as it was, to be written into the new pack untouched
export function same(name, what) {
  const { meta, bin } = pack(name), m = meta[what];
  if (!m || !m.len) throw new Error(`No mesh called ${what} in ${name}`);
  return { head: m, bin: bin.subarray(m.off, m.off + m.len) };
}
// everything of a pack that is not named, as it was: { ...rest('hero', ['hero']), hero: … }
export const rest = (name, but = []) => Object.fromEntries(Object.keys(pack(name).meta).filter(k => !but.includes(k)).map(k => [k, pack(name).meta[k].len ? same(name, k) : kept(name, k)]));

// the mesh as plain arrays, the way pack.mjs describes them
export function whole(name, what) {
  const { meta, bin } = pack(name), m = meta[what];
  if (!m || !m.len) throw new Error(`No mesh called ${what} in ${name}`);
  const q = decodeRaw(bin, m), n = m.v, P = m.ext / ((1 << m.pb) - 1), N = 1 / ((1 << (m.nb - 1)) - 1);
  const o = { pos: new Float32Array(n * 3), nrm: new Float32Array(n * 3), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), lay: q.lay, scl: Float32Array.from(q.scl, s => s / 16), idx: q.ix, idx2: q.ix2 };
  if (m.sk) {
    o.bi = new Uint8Array(n * 4);
    o.bw = new Float32Array(n * 4);
  }
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < 3; a++) o.pos[i * 3 + a] = m.lo[a] + q.p[a][i] * P;
    let x = q.e[0][i] * N, y = q.e[1][i] * N;
    const z = 1 - abs(x) - abs(y), t = max(-z, 0);
    x += x >= 0 ? -t : t;
    y += y >= 0 ? -t : t;
    o.nrm.set(V.norm([x, y, z]), i * 3);
    for (let c = 0; c < 4; c++) {
      o.col[i * 4 + c] = q.b[c][i] / 255;
      o.mat[i * 4 + c] = q.b[4 + c][i] / 255;
      if (m.sk) {
        o.bi[i * 4 + c] = q.b[8 + c][i];
        o.bw[i * 4 + c] = q.b[12 + c][i] / 255;
      }
    }
  }
  return o;
}

// the nearest point of a mesh that faces roughly the same way
export class Nearest {
  constructor(m, size = 0.02) {
    this.m = m;
    this.s = size;
    this.map = new Map();
    const { pos, idx } = m;
    for (let t = 0; t < idx.length / 3; t++) {
      const v = [0, 1, 2].map(k => idx[t * 3 + k] * 3), lo = [0, 1, 2].map(a => floor(min(pos[v[0] + a], pos[v[1] + a], pos[v[2] + a]) / size)), hi = [0, 1, 2].map(a => floor(max(pos[v[0] + a], pos[v[1] + a], pos[v[2] + a]) / size));
      for (let x = lo[0]; x <= hi[0]; x++)
        for (let y = lo[1]; y <= hi[1]; y++)
          for (let z = lo[2]; z <= hi[2]; z++) {
            const k = this.key(x, y, z), l = this.map.get(k);
            if (l) l.push(t);
            else this.map.set(k, [t]);
          }
    }
  }
  key(x, y, z) {
    return (x + 2048) * 16777216 + (y + 2048) * 4096 + z + 2048;
  }
  // → { t, k: [a, b, c], d }: triangle, its three shares, distance. Rings of cells outward until nothing nearer can turn up
  at(p, n, far = 6) {
    const s = this.s, c = p.map(v => floor(v / s)), { pos, idx, nrm } = this.m;
    let best = null, top = 1e9;
    const gap = (a, i) => max(0, i * s - p[a], p[a] - (i + 1) * s) ** 2; // from the point to a slab of cells
    for (let r = 0; r <= far; r++) {
      if (best && sqrt(top) < (r - 1) * s) break;
      for (let x = -r; x <= r; x++)
        for (let y = -r; y <= r; y++)
          for (let z = -r; z <= r; z++) {
            if (max(abs(x), abs(y), abs(z)) !== r || (best && gap(0, c[0] + x) + gap(1, c[1] + y) + gap(2, c[2] + z) >= top)) continue;
            const l = this.map.get(this.key(c[0] + x, c[1] + y, c[2] + z));
            if (!l) continue;
            for (const t of l) {
              const a = idx[t * 3] * 3, b = idx[t * 3 + 1] * 3, e = idx[t * 3 + 2] * 3, q = nearest(p, pos, a, b, e);
              let d = q[3];
              if (d >= top) continue;
              if (n) {
                const f = (nrm[a] + nrm[b] + nrm[e]) * n[0] + (nrm[a + 1] + nrm[b + 1] + nrm[e + 1]) * n[1] + (nrm[a + 2] + nrm[b + 2] + nrm[e + 2]) * n[2];
                if (f < 0.9) d += (0.9 - f) * 0.3 * (0.006 ** 2 + d); // facing away counts as being a few millimetres farther off
                if (f < -0.3) d += 0.012 ** 2;
              }
              if (d < top) {
                top = d;
                best = { t, k: [q[0], q[1], q[2]], d: sqrt(q[3]) };
              }
            }
          }
    }
    return best;
  }
}
// shares of the corners at the nearest point of a triangle, and the distance squared
function nearest(p, pos, A, B, C) {
  const abx = pos[B] - pos[A], aby = pos[B + 1] - pos[A + 1], abz = pos[B + 2] - pos[A + 2], acx = pos[C] - pos[A], acy = pos[C + 1] - pos[A + 1], acz = pos[C + 2] - pos[A + 2], apx = p[0] - pos[A], apy = p[1] - pos[A + 1], apz = p[2] - pos[A + 2];
  const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz, bpx = p[0] - pos[B], bpy = p[1] - pos[B + 1], bpz = p[2] - pos[B + 2], d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz, cpx = p[0] - pos[C], cpy = p[1] - pos[C + 1], cpz = p[2] - pos[C + 2], d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
  const va = d3 * d6 - d5 * d4, vb = d5 * d2 - d1 * d6, vc = d1 * d4 - d3 * d2;
  let b, c;
  if (d1 <= 0 && d2 <= 0) b = c = 0;
  else if (d3 >= 0 && d4 <= d3) (b = 1), (c = 0);
  else if (d6 >= 0 && d5 <= d6) (b = 0), (c = 1);
  else if (vc <= 0 && d1 >= 0 && d3 <= 0) (b = d1 / (d1 - d3)), (c = 0);
  else if (vb <= 0 && d2 >= 0 && d6 <= 0) (b = 0), (c = d2 / (d2 - d6));
  else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) (c = (d4 - d3) / (d4 - d3 + d5 - d6)), (b = 1 - c);
  else {
    const q = 1 / (va + vb + vc || 1e-30);
    b = vb * q;
    c = vc * q;
  }
  const x = apx - abx * b - acx * c, y = apy - aby * b - acy * c, z = apz - abz * b - acz * c;
  return [1 - b - c, b, c, x * x + y * y + z * z];
}

export function old(name, what, o = {}) {
  const m = whole(name, what), tri = [], n = m.lay.length;
  if (o.move)
    for (let i = 0; i < n; i++) m.pos.set(o.move([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]], i), i * 3);
  for (let t = 0; t < m.idx.length; t += 3) {
    const v = [m.idx[t], m.idx[t + 1], m.idx[t + 2]];
    if (o.keep) {
      const p = [0, 1, 2].map(a => (m.pos[v[0] * 3 + a] + m.pos[v[1] * 3 + a] + m.pos[v[2] * 3 + a]) / 3), bone = m.bi ? [0, 1, 2, 3].reduce((b, c) => (m.bw[v[0] * 4 + c] > m.bw[v[0] * 4 + b] ? c : b), 0) : 0;
      if (!o.keep(p, { lay: m.lay[v[0]] & 63, bone: m.bi ? m.bi[v[0] * 4 + bone] : -1, n: [m.nrm[v[0] * 3], m.nrm[v[0] * 3 + 1], m.nrm[v[0] * 3 + 2]] })) continue;
    }
    tri.push(...v);
  }
  if (!tri.length) throw new Error(`Nothing of ${what} is kept`);
  m.idx = Uint32Array.from(tri);
  const near = new Nearest(m, o.cell || 0.02), low = thin(m.pos, m.idx, o.tris || tri.length / 12, { edge: o.edge }), to = new Int32Array(n).fill(-1), P = [];
  const idx = low.idx.map(v => {
    if (to[v] < 0) {
      to[v] = P.length;
      P.push([low.pos[v * 3], low.pos[v * 3 + 1], low.pos[v * 3 + 2]]);
    }
    return to[v];
  });
  const k = P.length, out = { pos: new Float32Array(k * 3), nrm: new Float32Array(k * 3), col: new Float32Array(k * 4), mat: new Float32Array(k * 4), lay: new Uint8Array(k), scl: new Float32Array(k), idx };
  const face = new Float64Array(k * 3);
  for (let t = 0; t < idx.length; t += 3) {
    const v = [idx[t], idx[t + 1], idx[t + 2]], N = V.cross(V.sub(P[v[1]], P[v[0]]), V.sub(P[v[2]], P[v[0]]));
    for (const q of v) for (let a = 0; a < 3; a++) face[q * 3 + a] += N[a];
  }
  if (m.bi) {
    out.bi = new Uint8Array(k * 4);
    out.bw = new Float32Array(k * 4);
  }
  P.forEach((p, i) => {
    const N = V.norm([face[i * 3], face[i * 3 + 1], face[i * 3 + 2]]), h = near.at(p, N);
    out.pos.set(p, i * 3);
    out.nrm.set(N, i * 3);
    const v = [0, 1, 2].map(c => m.idx[h.t * 3 + c]), one = v[h.k.indexOf(max(...h.k))];
    for (let c = 0; c < 4; c++) for (let q = 0; q < 3; q++) {
      out.col[i * 4 + c] += m.col[v[q] * 4 + c] * h.k[q];
      out.mat[i * 4 + c] += m.mat[v[q] * 4 + c] * h.k[q];
    }
    out.lay[i] = m.lay[one];
    out.scl[i] = m.scl[one];
    if (m.bi) {
      const w = new Map();
      for (let q = 0; q < 3; q++) for (let c = 0; c < 4; c++) w.set(m.bi[v[q] * 4 + c], (w.get(m.bi[v[q] * 4 + c]) || 0) + m.bw[v[q] * 4 + c] * h.k[q]);
      const L = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((a, b) => a + b[1], 0);
      L.forEach(([b, q], c) => {
        out.bi[i * 4 + c] = b;
        out.bw[i * 4 + c] = q / s;
      });
    }
  });
  if (o.tris2 !== 0) out.idx2 = thin(out.pos, idx, o.tris2 || floor(idx.length / 12), { stay: true }).idx;
  // what atlas.mjs asks for every point of the picture
  out.ats = [
    (p, N, t, px, v, q, mesh) => {
      const h = near.at(p, N), c = h ? [0, 1, 2].map(i => m.idx[h.t * 3 + i]) : [0, 0, 0], w = h ? h.k : [1, 0, 0], mix = (a, s, i) => a[c[0] * s + i] * w[0] + a[c[1] * s + i] * w[1] + a[c[2] * s + i] * w[2];
      t.n = V.norm([mix(m.nrm, 3, 0), mix(m.nrm, 3, 1), mix(m.nrm, 3, 2)]);
      t.p = h ? [mix(m.pos, 3, 0), mix(m.pos, 3, 1), mix(m.pos, 3, 2)] : p;
      t.c = [mix(m.col, 4, 0), mix(m.col, 4, 1), mix(m.col, 4, 2)];
      t.rough = mix(m.col, 4, 3);
      t.metal = mix(m.mat, 4, 1);
      t.lay = m.lay[c[0]] & 63;
      blend(t, p, N, v, q, mesh);
      if (o.look) o.look(t, ...t.p);
      if (V.dot(t.n, N) < 0.1) t.n = V.norm(V.mad(t.n, N, 0.15 - V.dot(t.n, N)));
    },
  ];
  if (o.log !== false) console.log(`  ${o.name || what}: ${tri.length / 3} → ${idx.length / 3} → ${out.idx2 ? out.idx2.length / 3 : 0} triangles, ${k} vertices`);
  return out;
}
