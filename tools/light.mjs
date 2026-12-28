// node tools/light.mjs dist/data     packs as phones get them: data/l-<pack>.bin beside every data/<pack>.bin with bodies that a phone draws in a lighter version
// (src/sys/thin.js). A phone used to fetch the whole body, a third of whose triangles it keeps, and to throw the rest away after unfolding it. Here that is done beforehand:
// the vertices the light body uses, in the order it names them, its own triangles, and the versions for farther off. What comes out of it is the same to the last bit
// (tests/thin.mjs compares them). tools/build.py runs it; src/sys/files.js chooses, and a device set to Rich fetches the whole packs instead.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';

const un = z => (z & 1 ? -((z + 1) >> 1) : z >> 1), zig = d => (d < 0 ? -2 * d - 1 : 2 * d);
export const open = b => {
  const at = b.indexOf(10), h = JSON.parse(b.subarray(0, at)), z = b.subarray(at + 1);
  return { meta: h.meta, bin: h.size ? zlib.inflateRawSync(z) : z };
};
const seal = (meta, bin) => {
  const z = zlib.deflateRawSync(bin, { level: 9, memLevel: 9 }), small = z.length < bin.length * 0.97;
  return Buffer.concat([Buffer.from(JSON.stringify({ ...(small ? { size: bin.length } : {}), meta }) + '\n'), small ? z : bin]);
};
// the streams of a mesh (meshSteps in src/core/gl.js) as plain numbers, and back
function read16(b, o, n) {
  const out = new Int32Array(n);
  for (let i = 0, p = 0; i < n; i++) out[i] = p += un(b[o + i] | (b[o + n + i] << 8));
  return out;
}
function read8(b, o, n) {
  const out = new Uint8Array(n);
  for (let i = 0, p = 0; i < n; i++) out[i] = p = (p + b[o + i]) & 255;
  return out;
}
function write16(v) {
  const n = v.length, out = Buffer.alloc(2 * n);
  for (let i = 0, p = 0; i < n; p = v[i++]) {
    const z = zig(v[i] - p);
    out[i] = z & 255;
    out[n + i] = z >> 8;
  }
  return out;
}
function write8(v) {
  const out = Buffer.alloc(v.length);
  for (let i = 0, p = 0; i < v.length; p = v[i++]) out[i] = (v[i] - p) & 255;
  return out;
}
// a list of corners: each from the one before it, as three planes of bytes
const list = (b, [o, k]) => {
  const out = new Uint32Array(k);
  for (let i = 0, p = 0; i < k; i++) out[i] = p += un(b[o + i] | (b[o + k + i] << 8) | (b[o + 2 * k + i] << 16));
  return out;
};
function planes(k, z) {
  const out = Buffer.alloc(3 * k);
  for (let i = 0; i < k; i++) {
    const v = z(i);
    out[i] = v & 255;
    out[k + i] = (v >> 8) & 255;
    out[2 * k + i] = v >> 16;
  }
  return out;
}
const lay = l => { let p = 0; return planes(l.length, i => { const d = zig(l[i] - p); p = l[i]; return d; }); };

export function light({ meta, bin }) {
  const T = (meta['~thin'] || { of: {} }).of;
  if (!Object.entries(T).some(([n, t]) => t.b && meta[n])) return null;
  const parts = [], tail = [], out = {}, of = {};
  let at = 0, far = 0;
  for (const [n, m] of Object.entries(meta)) {
    if (n === '~thin') continue;
    const t = T[n];
    if (!m || !m.len) { out[n] = m; continue; }
    let b = bin.subarray(m.off, m.off + m.len), e = { ...m }, to = x => x;
    if (t && t.b) {
      const v = m.v, ix = list(bin, t.b), c = list(bin, t.c), map = new Int32Array(v).fill(-1), from = [], S = [];
      for (const x of ix) if (map[x] < 0) (map[x] = from.length), from.push(x);
      to = x => { if (map[x] < 0) throw new Error(`${n}: a version for farther off uses a vertex that the light body does not have`); return map[x]; };
      let o = 0;
      const two = () => { const r = read16(b, o, v); o += 2 * v; S.push(write16(from.map(i => r[i]))); }, one = () => { const r = read8(b, o, v); o += v; S.push(write8(from.map(i => r[i]))); };
      for (let i = 0; i < 3; i++) two(); // where it is
      for (let i = 0; i < 2; i++) one(); // its layer and that one's scale
      for (let i = 0; i < 2; i++) two(); // which way it looks
      for (let i = 0; i < (m.sk ? 16 : 8); i++) one();
      o += 3 * (m.i + (m.i2 || 0) + (m.i3 || 0));
      const uv = S.length;
      if (m.map) two(), two();
      let hw = 0;
      const tri = planes(ix.length, i => { const x = map[ix[i]], z = hw - x; if (!z) hw++; return z; });
      b = Buffer.concat([...S.slice(0, uv), tri, lay(c.map(to)), ...S.slice(uv)]);
      e = { ...m, v: from.length, i: ix.length, i2: c.length };
      delete e.i3;
    }
    out[n] = { ...e, off: at, len: b.length };
    parts.push(b);
    at += b.length;
    if (t) {
      of[n] = { ...t };
      delete of[n].b;
      delete of[n].c;
      for (const k of 'fg') if (t[k]) { const q = lay(list(bin, t[k]).map(to)); of[n][k] = [far, t[k][1]]; tail.push(q); far += q.length; }
    }
  }
  for (const t of Object.values(of)) for (const k of 'fg') if (t[k]) t[k][0] += at;
  out['~thin'] = { at, of };
  return { meta: out, bin: Buffer.concat([...parts, ...tail]) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const dir = path.resolve(process.argv[2]);
  let was = 0, now = 0, k = 0;
  for (const f of fs.readdirSync(dir)) {
    if (!/^(?!l-)[^.]+\.bin$/.test(f)) continue;
    const b = fs.readFileSync(path.join(dir, f)), l = light(open(b));
    if (!l) continue;
    const s = seal(l.meta, l.bin);
    fs.writeFileSync(path.join(dir, 'l-' + f), s);
    k++, (was += b.length), (now += s.length);
  }
  console.log(`${k} packs for phones: ${(was / 1e6).toFixed(1)} → ${(now / 1e6).toFixed(1)} MB`);
}
