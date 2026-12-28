// The land of a country, drawn quickly without the game: from above, and from somebody's eyes.
//   node tools/country.mjs OUT.png region [seed] [--form kind] [--cell n] [--px 1.6] [--eye x,y,z,yaw°,pitch°]... [--seeds a,b,c,d]
//   --form kind     one cell alone, of that kind, with the cells round it left dark; --cell n takes that cell instead of the first that fits
//   --eyes          four views of that form: from its main way in, from its highest place, from the middle of the road, from the lowest place
import fs from 'fs'; import zlib from 'zlib'; import { load, sizes, envField } from './genload.mjs';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, has = k => A.includes('--' + k);
const [out, region, seed0 = '1'] = A, G = load(',Country,Lay,Terra,Forms,Form,Patch,Trail'); G.setSizes(sizes());
const { Country, Lay, Forms } = G, px = +opt('px', has('form') ? 4 : 1.5);
function png(w, h, rgb) {
  const crc = b => { let c, n = 0xffffffff; for (let i = 0; i < b.length; i++) { c = (n ^ b[i]) & 255; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; n = (n >>> 8) ^ c; } return (n ^ 0xffffffff) >>> 0; },
    ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(12 + d.length); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), 8 + d.length); return o; },
    raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, y * w * 3 + w * 3);
  const I = Buffer.alloc(13); I.writeUInt32BE(w, 0); I.writeUInt32BE(h, 4); I[8] = 8; I[9] = 2; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', I), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))]);
}
const FONT = { 0: '757557', 1: '262227', 2: '717477', 3: '717177', 4: '557111', 5: '747177', 6: '747577', 7: '711222', 8: '757577', 9: '757177', '-': '007000', '.': '000002' };
class Pic {
  constructor(w, h) { this.w = w; this.h = h; this.b = Buffer.alloc(w * h * 3); }
  dot(x, y, c, k = 1) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const o = (y * this.w + x) * 3; for (let i = 0; i < 3; i++) this.b[o + i] = this.b[o + i] * (1 - k) + c[i] * k; }
  line(x0, y0, x1, y1, c, r = 0, k = 1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5) + 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) this.dot(x + a, y + b, c, k); } }
  ring(x, y, r, c) { for (let a = 0; a < 6.3; a += 0.6 / Math.max(2, r)) this.dot(x + Math.cos(a) * r, y + Math.sin(a) * r, c); }
  text(x, y, s, c) { for (const q of String(s)) { const g = FONT[q]; if (g) for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) if (parseInt(g[j], 16) & (4 >> i)) this.dot(x + i, y + j, c); x += 4; } }
  put(p, x, y) { for (let j = 0; j < p.h; j++) p.b.copy(this.b, ((y + j) * this.w + x) * 3, j * p.w * 3, j * p.w * 3 + p.w * 3); }
}
const ramp = h => { const S = [[-3, 8, 14, 20], [-0.35, 14, 26, 34], [-0.02, 40, 66, 74], [0.1, 74, 80, 62], [3, 104, 104, 78], [6, 130, 122, 90], [9, 152, 138, 104], [12, 172, 156, 122], [15, 190, 176, 146], [20, 210, 200, 178], [30, 240, 236, 226]]; let i = 1; while (i < S.length - 1 && h > S[i][0]) i++; const a = S[i - 1], b = S[i], t = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t); };
// the height of any point of a country
const heights = M => { const cache = new Map(), C = M.lay.cells; return (x0, z0, w, d, step) => { const h = new Float32Array(w * d), B = 24; for (let bj = 0; bj < d; bj += B) for (let bi = 0; bi < w; bi += B) { const X = x0 + bi * step, Z = z0 + bj * step, E = B * step, near = C.filter(c => !c.deep && M.form(c.n)).map(c => [Math.hypot(c.x - X - E / 2, c.z - Z - E / 2), c.n]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(q => q[1]), P = new Map(near.map(n => [n, M.terra.patch(X, Z, X + E, Z + E, M.form(n))])), any = M.terra.patch(X, Z, X + E, Z + E, null); for (let j = bj; j < Math.min(d, bj + B); j++) for (let i = bi; i < Math.min(w, bi + B); i++) { const x = x0 + i * step, z = z0 + j * step; let c = -1, b = 1e18; for (const q of C) { const e = (q.x - x) ** 2 + (q.z - z) ** 2; if (e < b) { b = e; c = q.n; } } h[j * w + i] = C[c].deep ? -3 : (P.get(c) || any).land(x, z); } } return h; }; };
function map(M, x0, z0, x1, z1) {
  const w = Math.round((x1 - x0) * px), d = Math.round((z1 - z0) * px), t0 = performance.now(), H = heights(M)(x0, z0, w, d, 1 / px), P = new Pic(w, d), X = x => (x - x0) * px, Z = z => d - 1 - (z - z0) * px;
  console.log(`${w * d} heights in ${Math.round(performance.now() - t0)} ms, ${((performance.now() - t0) * 1e3 / (w * d)).toFixed(1)} us each`);
  for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { const h = H[j * w + i], e = H[j * w + Math.min(w - 1, i + 1)] - H[j * w + Math.max(0, i - 1)], n = H[Math.min(d - 1, j + 1) * w + i] - H[Math.max(0, j - 1) * w + i], gx = e * px / 2, gz = n * px / 2, l = 1 / Math.hypot(gx, 1, gz), s = Math.max(0.25, (-gx * -0.6 + 1.2 + gz * -0.45) * l * 0.85), c = ramp(h), steep = Math.hypot(gx, gz); for (let k = 0; k < 3; k++) c[k] = Math.min(255, c[k] * s * (steep > 1 ? 0.55 : 1)); P.dot(i, d - 1 - j, c); }
  const C = M.lay.cells;
  for (const c of C) if (!c.deep) { const p = Lay.poly(M.lay, c); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; P.line(X(a[0]), Z(a[1]), X(b[0]), Z(b[1]), [70, 110, 120], 0, 0.35); }); P.text(X(c.x) - 6, Z(c.z) - 3, c.road >= 0 ? c.n : '-' + c.n, [120, 230, 240]); }
  for (const f of M.forms) { for (const p of f.places) if (has('form') && p.poly) p.poly.forEach((a, i) => { const b = p.poly[(i + 1) % p.poly.length]; P.line(X(a[0]), Z(a[1]), X(b[0]), Z(b[1]), [200, 120, 220], 0, 0.25); }); for (const l of f.links) for (let i = 1; i < l.pts.length; i++) P.line(X(l.pts[i - 1][0]), Z(l.pts[i - 1][1]), X(l.pts[i][0]), Z(l.pts[i][1]), l.kind !== 'road' ? [90, 170, 255] : l.slope > 0.62 ? [255, 0, 255] : l.main ? [255, 90, 60] : [240, 190, 70], l.kind !== 'road' ? 1 : 0); for (const q of f.decks) q.draw && q.draw.forEach((a, i, L) => i && P.line(X(L[i - 1][0]), Z(L[i - 1][1]), X(a[0]), Z(a[1]), [90, 170, 255], 1)); for (const p of f.places) if (!p.wild) { P.ring(X(p.x), Z(p.z), p.r * px, p.fixed ? [255, 255, 255] : p.spot ? [255, 160, 220] : [255, 220, 120]); P.text(X(p.x) - 5, Z(p.z) - 3, p.y.toFixed(px > 2 ? 1 : 0), [255, 255, 255]); } }
  P.X = X; P.Z = Z; P.H = H; return P;
}
// from an eye: rays stepped over a lattice of heights
function eye(M, e, w = 420, h = 236, fov = 1.05) {
  const R = 120, st = 0.5, n = 2 * R / st, x0 = e[0] - R, z0 = e[2] - R, H = heights(M)(x0, z0, n, n, st), P = new Pic(w, h), at = (x, z) => { const u = (x - x0) / st, v = (z - z0) / st, i = u | 0, j = v | 0; if (i < 0 || j < 0 || i >= n - 1 || j >= n - 1) return -3; const a = u - i, b = v - j, o = j * n + i; return (H[o] * (1 - a) + H[o + 1] * a) * (1 - b) + (H[o + n] * (1 - a) + H[o + n + 1] * a) * b; }, yaw = e[3], pit = e[4] || 0, f = 1 / Math.tan(fov / 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const sx = (i - w / 2) / (h / 2) / f, sy = (h / 2 - j) / (h / 2) / f, cy = Math.cos(pit), sp = Math.sin(pit), dy = sy * cy + sp, df = cy - sy * sp, dx = Math.sin(yaw) * df + Math.cos(yaw) * -sx * -1, dz = Math.cos(yaw) * df - Math.sin(yaw) * -sx * -1, l = Math.hypot(dx, dy, dz); let t = 0.6, hit = 0, y = 0; const X = dx / l, Y = dy / l, Z = dz / l; for (let k = 0; k < 420 && t < R - 2; k++) { y = e[1] + Y * t; const g = Math.max(at(e[0] + X * t, e[2] + Z * t), 0); if (y < g) { hit = 1; break; } t += Math.max(0.12, Math.min(2.2, (y - g) * 0.45)) * (1 + t * 0.006); if (Y > 0 && y > 40) break; }
    let c = [44, 84, 82]; if (hit) { const x = e[0] + X * t, z = e[2] + Z * t, g = at(x, z), q = 0.35, gx = (at(x + q, z) - at(x - q, z)) / (2 * q), gz = (at(x, z + q) - at(x, z - q)) / (2 * q), m = 1 / Math.hypot(gx, 1, gz), s = 0.22 + 0.8 * Math.max(0, (gx * 0.5 + 0.9 - gz * 0.35) * m), b = g < 0 ? [10, 22, 26] : Math.hypot(gx, gz) > 1 ? [104, 100, 96] : [116, 112, 84], k = 1 - Math.exp(-t * 0.0155); c = b.map((v, i) => v * s * (1 - k) + c[i] * k); } P.dot(i, j, c); }
  return P;
}
const seeds = String(opt('seeds', seed0)).split(',').map(Number), pics = [];
for (const seed of seeds) {
  const kind = opt('form', ''), t0 = performance.now(); let M;
  if (kind) {
    // a country in which one cell may be tried on its own
    const b = Country.prototype.begin; Country.prototype.begin = () => {}; let s = seed; for (;;) { M = new Country(region, s); const d = Forms.defs[kind], n = opt('cell') !== undefined ? +opt('cell') : M.lay.cells.filter(c => !c.deep && c.road !== 0 && !!d.last === (c.road >= 0 && c.slots[0] + c.slots[1] === M.slots.length)).map(c => { const P = M.lay.ties.filter(t => t.pass && (t.a === c.n || t.b === c.n)), y = P.map(t => t.y); return P.length ? [d.fits ? d.fits({ y: c.y, lo: Math.min(...y), hi: Math.max(...y), ports: P.length, road: c.road, mains: c.slots ? c.slots[1] : 0 }) * (P.length > 1 ? 1 : 0.3) : 1, c.n] : [0, c.n]; }).sort((a, b) => b[0] - a[0])[0][1]; M.focus = M.light(n, 0, { kind }); if (M.focus.rec.k === kind || s > seed + 20) break; s++; } Country.prototype.begin = b;
    const f = M.focus; console.log(region, 'seed', M.seed, 'cell', f.cell, f.rec.k, 'ports', f.ports.map(p => p.y).join(' '), 'plan', (performance.now() - t0).toFixed(1), 'ms; roads too steep:', f.links.filter(l => l.kind === 'road' && l.slope > 0.62).length, f.warn.join('; '));
    console.log(f.places.filter(p => !p.wild).map(p => `${p.tpl || '-'}@${p.y.toFixed(1)}`).join(' '));
    const m = map(M, f.X - 68, f.Z - 68, f.X + 68, f.Z + 68); pics.push(m);
    if (has('eyes')) { const hi = f.places.filter(p => !p.wild).sort((a, b) => b.y - a.y), pt = (x, z, y, yaw, p) => [x - Math.sin(yaw) * 3.5, y + 2.4, z - Math.cos(yaw) * 3.5, yaw, p], I = f.in || f.out, look = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), top = hi[0], low = hi[hi.length - 1], c = { x: f.X, z: f.Z }, far = [...f.places].sort((a, b) => Math.hypot(b.x - top.x, b.z - top.z) - Math.hypot(a.x - top.x, a.z - top.z))[0], V = [pt(I.x, I.z, I.y, look(I, c), -0.05), pt(top.x, top.z, top.y, look(top, far), -0.3), pt(low.x, low.z, low.y, look(low, top), 0.08)], S = new Pic(m.w + 420, Math.max(m.h, 236 * 3)); S.put(m, 0, 0); V.forEach((v, i) => S.put(eye(M, v), m.w, i * 236)); pics[pics.length - 1] = S; }
  } else {
    M = new Country(region, seed); const land = M.lay.cells.filter(c => !c.deep); for (const c of land.filter(c => c.road >= 0).concat(land.filter(c => c.road < 0))) M.light(c.n);
    const t1 = performance.now(), B = [1e9, 1e9, -1e9, -1e9]; for (const c of land) { B[0] = Math.min(B[0], c.x - 74); B[1] = Math.min(B[1], c.z - 74); B[2] = Math.max(B[2], c.x + 74); B[3] = Math.max(B[3], c.z + 74); }
    console.log(region, 'seed', seed, M.lay.kind, M.lay.gait, land.length, 'cells, planned in', (t1 - t0).toFixed(0), 'ms;', M.nodes.length, 'places;', M.forms.map(f => f.cell + ' ' + f.rec.k).join(', '), '; too steep', M.forms.reduce((s, f) => s + f.links.filter(l => l.kind === 'road' && l.slope > 0.62).length, 0)); pics.push(map(M, ...B));
  }
}
const cols = Math.ceil(Math.sqrt(pics.length)), W = Math.max(...pics.map(p => p.w)), Hh = Math.max(...pics.map(p => p.h)), S = new Pic(cols * W, Math.ceil(pics.length / cols) * Hh); pics.forEach((p, i) => S.put(p, (i % cols) * W, ((i / cols) | 0) * Hh)); fs.writeFileSync(out, png(S.w, S.h, S.b)); console.log(out, S.w + 'x' + S.h);
