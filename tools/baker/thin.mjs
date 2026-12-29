// node tools/baker/thin.mjs [pack …]            lighter bodies for phones and one more version of everything for the distance → build/.thin/<pack>.json, .bin
// node tools/baker/thin.mjs --join               all of those → assets/thin.json, assets/thin.bin, which tools/prepare.py puts among the packs
// Every list is only triangles of the mesh as it was baked, so nothing here replaces a pack. For a mesh it may hold
//   b  the whole body in fewer triangles: what the phone levels show close by, and all they keep of it (sys/thin.js drops the vertices it does not use)
//   c  its coarse level made from b, for shadows, mirrors and the middle distance
//   f  what is left of it far off, for the eye and for the mirror
//   g  what is left of that when it is a dozen pixels tall
// with, in e, how far the coarse, the middle, the far and the last version stray from the mesh, in metres. Run it where there are cores: far -t 30 "node tools/baker/thin.mjs hero & …"
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { seen, strays } from './far.mjs';
import { reduce as plain, merged } from './weld.mjs';
import { decodeRaw, cacheOrder } from './pack.mjs';
import { V } from './sdf.mjs';
import { Nearest } from './old.mjs';
const { min, max, abs, sqrt, round, hypot } = Math;
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..'), build = path.join(root, 'build'), parts = path.join(build, '.thin');
// how many triangles a body keeps on a phone: by name, or by its size
const BODY = { hero: 13500, chain: 800, lantern: 1400, jelly: 1150, fluke: 1500, lineend: 420, portal: 0 }; // 0: it stays as it is (the arch is all fine grooves, and its light jumped about)
const body = (k, m) => BODY[k] || (m.sk ? round(min(max(m.i / 3 * 0.34, 4200), 11000)) : round((m.i / 3) * (m.i / 3 > 9000 ? 0.4 : 0.55)));

function load(bin, m) {
  const q = decodeRaw(bin, m), n = m.v, P = m.ext / ((1 << m.pb) - 1), N = 1 / ((1 << (m.nb - 1)) - 1);
  const o = { pos: new Float32Array(n * 3), nrm: new Float32Array(n * 3), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), lay: q.lay, idx: q.ix, idx2: q.ix2, idx3: q.ix3 };
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < 3; a++) o.pos[i * 3 + a] = m.lo[a] + q.p[a][i] * P;
    let x = q.e[0][i] * N, y = q.e[1][i] * N;
    const z = 1 - abs(x) - abs(y), t = max(-z, 0);
    x += x >= 0 ? -t : t;
    y += y >= 0 ? -t : t;
    o.nrm.set(V.norm([x, y, z]), i * 3);
    for (let c = 0; c < 4; c++) (o.col[i * 4 + c] = q.b[c][i] / 255), (o.mat[i * 4 + c] = q.b[4 + c][i] / 255);
  }
  return o;
}
// How far a version strays from the mesh, as metres that would look as wrong: the mean distance, and for how it is lit the mean turn of its faces, which tells on a large
// thing much farther off than a shift does
function astray(m, ix, r) {
  const { pos, nrm, idx } = m, near = new Nearest({ pos, idx: ix, nrm }, r / 20);
  let all = 0, off = 0, bent = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const v = [idx[t], idx[t + 1], idx[t + 2]], P = v.map(k => [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]]), N = V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0])), s = V.len(N);
    if (s < 1e-9) continue;
    const mid = [0, 1, 2].map(c => (P[0][c] + P[1][c] + P[2][c]) / 3), n = V.norm([0, 1, 2].map(c => nrm[v[0] * 3 + c] + nrm[v[1] * 3 + c] + nrm[v[2] * 3 + c])), h = near.at(mid, N.map(x => x / s), 8);
    all += s;
    off += s * (h ? h.d : 0.1) ** 2;
    const q = h ? V.norm([0, 1, 2].map(c => h.k.reduce((g, w, i) => g + w * nrm[ix[h.t * 3 + i] * 3 + c], 0))) : [0, 0, 0];
    bent += s * ((n[0] - q[0]) ** 2 + (n[1] - q[1]) ** 2 + (n[2] - q[2]) ** 2);
  }
  return sqrt(off / all) + 0.011 * r * sqrt(bent / all);
}
const half = m => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < m.pos.length; i++) (a[i % 3] = min(a[i % 3], m.pos[i])), (b[i % 3] = max(b[i % 3], m.pos[i])); return hypot(...b.map((v, i) => v - a[i])) / 2; };

function one(k, bin, m) {
  const o = load(bin, m), near = m.i / 3, r = half(o), out = { v: m.v, i: m.i, i2: m.i2 || 0 }, L = {}, full = seen(o), say = [k.padEnd(18), String(near).padStart(6)];
  if (near < 90) return null;
  // a creature and whatever has a picture keeps the seams of that (weld); of all other things the vertices that lie on one another are taken as one, or cracks let the light behind them through
  const reduce = m.sk || m.map ? plain : merged,
    // close by an edge is told by its own vertices: they are only taken as one where there is no other way to get down to the goal
    close = (o, n, w) => {
      const ix = plain(o, n, { ...w, weld: 1 });
      return reduce === plain || ix.length / 3 < n * 1.12 ? ix : merged(o, n, w);
    };
  const err = ix => +astray(o, ix, r).toFixed(5), big = k in BODY ? BODY[k] : (m.sk ? near > 5200 : near > 2400);
  // a picture is told from close by: what is painted counts for much, and so does which way it faces
  if (big) {
    L.b = close(o, body(k, m), { weld: 1, paint: m.map ? 0.12 : 0.5, glow: 0.8, face: 0.16, stuff: m.map ? 0.05 : 0.2 });
    const s = strays(o, L.b);
    say.push(`body ${L.b.length / 3} (shape ${(s.off * 1000).toFixed(1)} mm, paint ${(s.paint * 100).toFixed(1)})`);
  }
  const from = L.b ? { ...o, idx: L.b } : o, old2 = (m.i2 || near * 3) / 3;
  // for shadows, mirrors and the middle distance, where a crack does not show but a missing side does
  if (L.b) for (const n of m.sk ? [3000, 3700, 4500, 5400] : [old2 * 0.75, old2, old2 * 1.35]) {
    L.c = m.sk ? reduce(from, round(n), { hold: 0.14, shine: 3 }) : close(from, round(n), { hold: 0.14, shine: 3, face: 0.12, soft: 0.25 });
    if (seen(o, L.c)[0] > full[0] * 0.93) break;
  }
  // far off: the thing is some fifty pixels tall there, and may stray by one of them
  const c = L.c ? { ...o, idx: L.c } : m.i2 ? { ...o, idx: o.idx2 } : o, few = c.idx.length / 3, want = r / 26;
  let lo = max(10, few * 0.08), hi = max(12, few * 0.5), best = null;
  for (let i = 0; i < 6; i++) {
    const n = round(i ? sqrt(lo * hi) : lo), ix = reduce(c, n, { paint: 0.4, glow: 0.8, face: 0.08, stuff: 0.12, hold: 0.06, shine: 3, soft: 0.8 }), kept = seen(o, ix).map((v, j) => (full[j] > 1e-3 ? v / full[j] : 1)), s = strays(o, ix), ok = s.off < want && kept[0] > 0.84 && kept[1] > 0.7;
    if (ok || !best || s.off < best.off) best = { ix, off: s.off, kept, ok };
    if (ok) hi = n;
    else lo = n;
    if (!i && ok) break;
    if (hi / lo < 1.12) break;
  }
  if (best.ix.length < c.idx.length * 0.7) L.f = best.ix;
  let last = 0;
  if (best.ix.length > 150) {
    const f = { ...o, idx: best.ix }, n = best.ix.length / 3;
    for (const share of [0.16, 0.24, 0.34, 0.46]) {
      const ix = reduce(f, max(12, round(n * share)), { paint: 0.3, glow: 0.8, face: 0.03, stuff: 0.08, hold: 0.12, shine: 3, soft: 1 }), s = strays(o, ix), kept = seen(o, ix)[0] / full[0];
      L.g = ix;
      last = +s.off.toFixed(5);
      if (s.off < r / 7 && kept > 0.62) break;
    }
    if (L.g.length > best.ix.length * 0.6) delete L.g;
    else say.push(`last ${L.g.length / 3}, ${(last * 1000).toFixed(0)} mm`);
  }
  out.e = [err(c.idx), m.i3 && !L.b ? err(o.idx3) : 0, L.f ? err(L.f) : 0, L.g ? err(L.g) : 0];
  if (L.c) say.push(`coarse ${L.c.length / 3} (was ${old2})`);
  say.push(`far ${best.ix.length / 3}${L.f ? '' : ' (not worth it)'} of ${few}, ${(best.off * 1000).toFixed(0)} mm of ${(r * 1000).toFixed(0)}, surface ${(best.kept[0] * 100).toFixed(0)}%, light ${(best.kept[1] * 100).toFixed(0)}%`);
  console.log(say.join('  '));
  return { out, L };
}
// as the packs keep their coarse lists: small steps, in three planes of bytes
const pack = L => {
  const K = L.length, b = Buffer.alloc(3 * K);
  for (let i = 0, p = 0; i < K; i++) { const d = L[i] - p, z = d < 0 ? -d * 2 - 1 : d * 2; p = L[i]; b[i] = z & 255; b[K + i] = (z >> 8) & 255; b[2 * K + i] = z >> 16; }
  return b;
};
const args = process.argv.slice(2);
if (args[0] === '--join') {
  // what was made before stays, unless it has been made anew: so a single pack can be done by itself
  const file = path.join(root, 'assets/thin.json'), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {}, was = Object.keys(old).length ? zlib.inflateRawSync(fs.readFileSync(path.join(root, 'assets/thin.bin'))) : null;
  const meta = {}, bins = [], plain = new Set(old['~plain'] || []), fresh = fs.existsSync(parts) ? fs.readdirSync(parts) : [];
  let at = 0;
  const now = new Set(fresh.filter(f => f.endsWith('.json')).flatMap(f => JSON.parse(fs.readFileSync(path.join(parts, f)))['~all'] || []));
  for (const k in old) {
    if (k[0] === '~' || now.has(k)) continue;
    meta[k] = old[k];
    for (const l of 'bcfg') if (old[k][l]) { const [o, n] = old[k][l]; bins.push(was.subarray(o, o + 3 * n)); meta[k][l] = [at, n]; at += 3 * n; }
  }
  for (const f of fresh.filter(f => f.endsWith('.json')).sort()) {
    const j = JSON.parse(fs.readFileSync(path.join(parts, f))), b = fs.readFileSync(path.join(parts, f.replace('.json', '.bin')));
    for (const k of j['~all'] || []) j[k] ? plain.delete(k) : plain.add(k);
    delete j['~all'];
    for (const k in j) { for (const l of ['b', 'c', 'f', 'g']) if (j[k][l]) j[k][l][0] += at; meta[k] = j[k]; }
    bins.push(b);
    at += b.length;
  }
  meta['~plain'] = [...plain]; // too small to be worth it
  fs.writeFileSync(file, JSON.stringify(meta));
  fs.writeFileSync(path.join(root, 'assets/thin.bin'), zlib.deflateRawSync(Buffer.concat(bins), { level: 9 }));
  console.log(Object.keys(meta).length, 'meshes', at, 'bytes', fs.statSync(path.join(root, 'assets/thin.bin')).size, 'packed');
} else {
  fs.mkdirSync(parts, { recursive: true });
  for (const name of args) {
    const j = JSON.parse(fs.readFileSync(path.join(build, name + '.json'))), bin = fs.readFileSync(path.join(build, name + '.bin')), meta = {}, bins = [];
    let at = 0;
    for (const k in j) {
      if (!j[k] || !j[k].v || !j[k].len || j[k].sec || k === 'terrain') continue; // one drawn in sections of its own list (core/skyline.js) stays as it is
      (meta['~all'] ||= []).push(k);
      const r = one(k, bin, j[k]);
      if (!r) continue;
      for (const l in r.L) { const b = pack(cacheOrder(r.L[l], j[k].v)); r.out[l] = [at, r.L[l].length]; bins.push(b); at += b.length; }
      if (Object.keys(r.L).length) meta[k] = r.out;
    }
    fs.writeFileSync(path.join(parts, name + '.json'), JSON.stringify(meta));
    fs.writeFileSync(path.join(parts, name + '.bin'), Buffer.concat(bins));
  }
}
