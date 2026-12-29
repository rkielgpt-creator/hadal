// Packs as phones get them: data/l-<pack>.bin beside every data/<pack>.bin with bodies that a phone draws in a lighter version (src/sys/thin.js). A phone used to fetch the whole body, a third of whose triangles it keeps, and to throw the rest away after unfolding it. Here that is done beforehand:
// the vertices the light body uses, in the order it names them, its own triangles, and the versions for farther off. And nothing in it is finer than a phone can show: places to
// a quarter of a millimetre, directions to a third of a degree, colours to a 127th, places in a picture to an eighth of a point. The triangles are the same, one for one
// (tests/thin.mjs compares them). tools/press.mjs writes them; src/sys/files.js chooses, and a device set to Rich fetches the whole packs instead.
import zlib from 'node:zlib';

const un = z => (z & 1 ? -((z + 1) >> 1) : z >> 1), zig = d => (d < 0 ? -2 * d - 1 : 2 * d);
export const open = b => {
  const at = b.indexOf(10), h = JSON.parse(b.subarray(0, at)), z = b.subarray(at + 1);
  return { meta: h.meta, bin: h.size ? zlib.inflateRawSync(z) : z };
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

// how coarse a stream of a mesh may be: its numbers on a grid of so many of their own steps, up to the most it can say; bytes in 128 shades, the first and the last as they were
export const STEP = {
  place: m => 2 ** Math.max(0, m.pb - Math.max(8, Math.ceil(Math.log2(m.ext * 4000)))),
  way: m => 2 ** Math.max(0, m.nb - 9),
  uv: () => 4,
};
const grid = (v, s, most) => (s > 1 ? v.map(x => Math.max(-most, Math.min(most, Math.round(x / s) * s))) : v),
  shade = v => v.map(x => Math.round((Math.round((x * 127) / 255) * 255) / 127));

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
    const v = m.v, whole = !(t && t.b), S = [];
    let from = null, ix, c, map, o = 0;
    if (!whole) {
      (ix = list(bin, t.b)), (c = list(bin, t.c)), (map = new Int32Array(v).fill(-1)), (from = []);
      for (const x of ix) if (map[x] < 0) (map[x] = from.length), from.push(x);
      to = x => { if (map[x] < 0) throw new Error(`${n}: a version for farther off uses a vertex that the light body does not have`); return map[x]; };
    }
    const some = r => (from ? from.map(i => r[i]) : r),
      two = (s, most) => { S.push(write16(grid(some(read16(b, o, v)), s, most))); o += 2 * v; },
      one = f => { const r = some(read8(b, o, v)); S.push(write8(f ? f(r) : r)); o += v; };
    for (let i = 0; i < 3; i++) two(STEP.place(m), 2 ** m.pb - 1);
    for (let i = 0; i < 2; i++) one(); // its layer and that one's scale
    for (let i = 0; i < 2; i++) two(STEP.way(m), 2 ** (m.nb - 1) - 1);
    for (let i = 0; i < (m.sk ? 16 : 8); i++) one(i < 8 && shade); // colour and stuff; bones and their weights stay as they are
    const lists = 3 * (m.i + (m.i2 || 0) + (m.i3 || 0)), own = b.subarray(o, o + lists), uv = S.length;
    o += lists;
    if (m.map) two(STEP.uv(), 32767), two(STEP.uv(), 32767);
    if (o !== m.len) throw new Error(`${n}: ${m.len - o} bytes that nobody knows`);
    if (whole) b = Buffer.concat([...S.slice(0, uv), own, ...S.slice(uv)]);
    else {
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
