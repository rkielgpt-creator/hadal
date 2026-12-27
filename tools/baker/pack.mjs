// Writes the packs the game loads: build/<name>.json (what is where) and build/<name>.bin (the bytes).
// The other half of this is meshSteps in src/core/gl.js. tools/baker/test.mjs re-encodes every shipped mesh and compares it byte for byte.
//
// A mesh here is plain arrays, n vertices long:
//   pos  Float32Array 3n   metres
//   nrm  Float32Array 3n   unit length
//   col  Float32Array 4n   r, g, b as seen on screen (the shader squares them), roughness; all 0..1
//   mat  Float32Array 4n   occlusion (1 open), metal, glow, softness (light under the skin); all 0..1
//   lay  Uint8Array   n    detail layer, an index into LAYERS (src/core/textures.js), + 64 for grain along X, + 128 for grain along Z
//   scl  Float32Array n    repeats of that layer a metre, up to 15.9
//   bi, bw                 skinned meshes only: Uint8Array 4n bones, Float32Array 4n weights
//   idx  Uint32Array       triangles, counter-clockwise from outside
//   idx2 Uint32Array       the same mesh with fewer triangles, for when it is far away (optional)
//   idx3 Uint32Array       and one between the two, for things seen large at a middle distance (optional, only with idx2)
//   far true               shown to the eye from afar even if idx2 has less than 95% of the surface of idx: you have looked at it, and it will do
//   uv, map                meshes with a picture of their surface only (atlas.mjs): Float32Array 2n places in it, 0..1, and the picture's name
import fs from 'node:fs';
import path from 'node:path';

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const byte = x => clamp(Math.round(x * 255), 0, 255);

// ───── a unit normal in two numbers; the shader's od() undoes it
export function octa(x, y, z) {
  const s = 1 / (Math.abs(x) + Math.abs(y) + Math.abs(z) || 1);
  let a = x * s, b = y * s;
  if (z < 0) {
    const c = (1 - Math.abs(b)) * (a >= 0 ? 1 : -1), d = (1 - Math.abs(a)) * (b >= 0 ? 1 : -1);
    a = c;
    b = d;
  }
  return [a, b];
}

// ───── triangles in an order the graphics card's small vertex memory likes (tipsify), then vertices in order of first use.
// The file needs the second: indices are stored as how far they lie behind the newest vertex.
export function cacheOrder(idx, n, size = 24) {
  const t = idx.length / 3, start = new Uint32Array(n + 1);
  for (const v of idx) start[v + 1]++;
  for (let i = 0; i < n; i++) start[i + 1] += start[i];
  const live = new Uint32Array(n), adj = new Uint32Array(idx.length), at = start.slice(0, n), done = new Uint8Array(t), stamp = new Int32Array(n);
  for (let i = 0; i < idx.length; i++) adj[at[idx[i]]++] = (i / 3) | 0;
  for (let i = 0; i < n; i++) live[i] = start[i + 1] - start[i];
  const out = new Uint32Array(idx.length), dead = [];
  let time = size + 1, cursor = 0, fan = 0, o = 0;
  while (fan >= 0) {
    const near = [];
    for (let k = start[fan]; k < start[fan + 1]; k++) {
      const q = adj[k];
      if (done[q]) continue;
      done[q] = 1;
      for (let c = 0; c < 3; c++) {
        const v = idx[q * 3 + c];
        out[o++] = v;
        dead.push(v);
        near.push(v);
        live[v]--;
        if (time - stamp[v] > size) stamp[v] = time++;
      }
    }
    let best = -1, m = -1;
    for (const v of near)
      if (live[v] > 0) {
        const p = time - stamp[v] + 2 * live[v] <= size ? time - stamp[v] : 0;
        if (p > m) {
          m = p;
          best = v;
        }
      }
    while (best < 0 && dead.length) {
      const v = dead.pop();
      if (live[v] > 0) best = v;
    }
    while (best < 0 && cursor < n) {
      if (live[cursor] > 0) best = cursor;
      cursor++;
    }
    fan = best;
  }
  return out;
}
const STRIDE = { pos: 3, nrm: 3, col: 4, mat: 4, lay: 1, scl: 1, bi: 4, bw: 4, uv: 2 };
// keeps only the vertices the triangles use, in order of first use
export function compact(m) {
  const n = m.pos.length / 3, to = new Int32Array(n).fill(-1), from = [];
  const see = v => {
    if (to[v] < 0) {
      to[v] = from.length;
      from.push(v);
    }
    return to[v];
  };
  const out = { ...m, idx: Uint32Array.from(m.idx, see) };
  if (m.idx2) out.idx2 = Uint32Array.from(m.idx2, see);
  if (m.idx3) out.idx3 = Uint32Array.from(m.idx3, see);
  for (const k in STRIDE)
    if (m[k]) {
      const s = STRIDE[k], a = new m[k].constructor(from.length * s);
      from.forEach((v, i) => {
        for (let c = 0; c < s; c++) a[i * s + c] = m[k][v * s + c];
      });
      out[k] = a;
    }
  return out;
}
export function order(m) {
  const n = m.pos.length / 3;
  return compact({ ...m, idx: cacheOrder(m.idx, n), ...(m.idx2 ? { idx2: cacheOrder(m.idx2, n) } : {}), ...(m.idx3 ? { idx3: cacheOrder(m.idx3, n) } : {}) });
}

// ───── numbers to bytes. q holds whole numbers already: p (3 lists), lay, scl, e (2 lists), b (8 or 16 byte lists), ix, ix2, ix3 if there is one, and uv (2 lists) if it has a picture
export function encodeRaw(q) {
  const n = q.lay.length, k = q.ix.length, k2 = q.ix2 ? q.ix2.length : 0, k3 = q.ix3 ? q.ix3.length : 0;
  const out = Buffer.alloc(n * (6 + 2 + 4 + q.b.length + (q.uv ? 4 : 0)) + 3 * (k + k2 + k3));
  let o = 0;
  const zig = d => (d < 0 ? -d * 2 - 1 : d * 2);
  const wide = a => {
    for (let i = 0, p = 0; i < n; i++) {
      const z = zig(a[i] - p);
      p = a[i];
      if (z > 65535) throw new Error('A step too large to store');
      out[o + i] = z & 255;
      out[o + n + i] = z >> 8;
    }
    o += 2 * n;
  };
  const thin = a => {
    for (let i = 0, p = 0; i < n; i++) {
      out[o + i] = (a[i] - p) & 255;
      p = a[i];
    }
    o += n;
  };
  const three = (i, len, z) => {
    if (z < 0 || z > 0xffffff) throw new Error('Vertices are out of order');
    out[o + i] = z & 255;
    out[o + len + i] = (z >> 8) & 255;
    out[o + 2 * len + i] = z >> 16;
  };
  q.p.forEach(wide);
  thin(q.lay);
  thin(q.scl);
  q.e.forEach(wide);
  q.b.forEach(thin);
  for (let i = 0, hw = 0; i < k; i++) {
    const z = hw - q.ix[i];
    three(i, k, z);
    if (!z) hw++;
  }
  o += 3 * k;
  for (const L of [q.ix2, q.ix3]) {
    const K = L ? L.length : 0;
    for (let i = 0, p = 0; i < K; i++) {
      three(i, K, zig(L[i] - p));
      p = L[i];
    }
    o += 3 * K;
  }
  if (q.uv) q.uv.forEach(wide);
  return out;
}

// o: pb bits of a position (14 is a millimetre in 16 m), nb bits of a normal
export function encodeMesh(mesh, o = {}) {
  const m = order(mesh), n = m.pos.length / 3, sk = m.bi ? 1 : 0, nb = o.nb || (sk ? 10 : 9), pb = o.pb || 14;
  if (!n || !m.idx.length) throw new Error('An empty mesh');
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n * 3; i++) {
    if (!Number.isFinite(m.pos[i])) throw new Error('A vertex without a place');
    lo[i % 3] = Math.min(lo[i % 3], m.pos[i]);
    hi[i % 3] = Math.max(hi[i % 3], m.pos[i]);
  }
  const ext = Math.max(...lo.map((v, a) => hi[a] - v), 1e-5), P = (1 << pb) - 1, N = (1 << (nb - 1)) - 1;
  const p = [0, 1, 2].map(a => Int32Array.from({ length: n }, (_, i) => Math.round(((m.pos[i * 3 + a] - lo[a]) / ext) * P)));
  const e = [new Int32Array(n), new Int32Array(n)];
  for (let i = 0; i < n; i++) {
    const [a, b] = octa(m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]);
    e[0][i] = Math.round(a * N);
    e[1][i] = Math.round(b * N);
  }
  const chan = (a, c) => Uint8Array.from({ length: n }, (_, i) => byte(a[i * 4 + c]));
  const b = [0, 1, 2, 3].map(c => chan(m.col, c)).concat([0, 1, 2, 3].map(c => chan(m.mat, c)));
  if (sk) {
    // the four weights must come to exactly 255 or the skin creeps toward the origin
    const W = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) {
      let s = 0, top = 0, left = 255;
      for (let c = 0; c < 4; c++) s += m.bw[i * 4 + c];
      for (let c = 0; c < 4; c++) {
        W[i * 4 + c] = Math.round((m.bw[i * 4 + c] / (s || 1)) * 255);
        left -= W[i * 4 + c];
        if (m.bw[i * 4 + c] > m.bw[i * 4 + top]) top = c;
      }
      W[i * 4 + top] += left;
    }
    for (const a of [m.bi, W]) for (let c = 0; c < 4; c++) b.push(Uint8Array.from({ length: n }, (_, i) => a[i * 4 + c]));
  }
  const uv = m.uv && [0, 1].map(c => Int32Array.from({ length: n }, (_, i) => clamp(Math.round(m.uv[i * 2 + c] * 32767), 0, 32767)));
  const bin = encodeRaw({ p, e, b, lay: m.lay, scl: Uint8Array.from(m.scl, s => clamp(Math.round(s * 16), 1, 255)), ix: m.idx, ix2: m.idx2, ix3: m.idx3, uv });
  const f = (x, d) => +x.toFixed(d);
  return {
    head: { v: n, i: m.idx.length, i2: m.idx2 ? m.idx2.length : 0, ...(m.idx3 ? { i3: m.idx3.length } : {}), lo: lo.map(x => f(x, 5)), ext: f(ext, 6), pb, nb, sk, off: 0, len: bin.length, hi: hi.map(x => f(x, 4)), ...(uv ? { map: m.map } : {}), ...(m.far ? { far: 1 } : {}) },
    bin,
  };
}

// things: { name: mesh | any plain value }. Meshes may carry { pb, nb }. Names must be unique across the whole game.
// Also { head, bin }, a mesh taken over from an old pack as it is (same in old.mjs), and { size, jpg }, a picture of a surface (wrap in atlas.mjs)
export function writePack(dir, name, things) {
  const meta = {}, bins = [];
  let off = 0;
  for (const k in things) {
    const t = things[k];
    if (t && t.pos && t.idx) {
      const { head, bin } = encodeMesh(t, t);
      meta[k] = { ...head, off };
      off += bin.length;
      bins.push(bin);
    } else if (t && t.head && t.bin) {
      meta[k] = { ...t.head, off };
      off += t.bin.length;
      bins.push(t.bin);
    } else if (t && t.jpg) {
      meta[k] = { size: t.size, jpg: t.jpg.map(b => [(off += b.length) - b.length, b.length]) };
      bins.push(...t.jpg);
    } else meta[k] = t;
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name + '.bin'), Buffer.concat(bins));
  fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify(meta));
  return meta;
}

// ───── bytes back to whole numbers, for the tests and for borrowing from old packs
export function decodeRaw(buf, m) {
  const src = buf.subarray(m.off, m.off + m.len), n = m.v;
  let o = 0;
  const zag = z => (z & 1 ? -((z + 1) >> 1) : z >> 1);
  const wide = () => {
    const a = new Int32Array(n);
    for (let i = 0, p = 0; i < n; i++) a[i] = p += zag(src[o + i] | (src[o + n + i] << 8));
    o += 2 * n;
    return a;
  };
  const thin = () => {
    const a = new Uint8Array(n);
    for (let i = 0, p = 0; i < n; i++) a[i] = p = (p + src[o + i]) & 255;
    o += n;
    return a;
  };
  const p = [wide(), wide(), wide()], lay = thin(), scl = thin(), e = [wide(), wide()], b = Array.from({ length: m.sk ? 16 : 8 }, thin);
  const get = (i, k) => src[o + i] | (src[o + k + i] << 8) | (src[o + 2 * k + i] << 16);
  const ix = new Uint32Array(m.i), ix2 = new Uint32Array(m.i2 || 0), ix3 = new Uint32Array(m.i3 || 0);
  for (let i = 0, hw = 0; i < m.i; i++) {
    const z = get(i, m.i);
    ix[i] = hw - z;
    if (!z) hw++;
  }
  o += 3 * m.i;
  for (const L of [ix2, ix3]) {
    for (let i = 0, q = 0; i < L.length; i++) L[i] = q += zag(get(i, L.length));
    o += 3 * L.length;
  }
  return { p, lay, scl, e, b, ix, ix2, ...(m.i3 ? { ix3 } : {}), ...(m.map ? { uv: [wide(), wide()] } : {}) };
}
