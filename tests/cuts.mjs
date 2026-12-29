// node tests/cuts.mjs [rounds] [nopad]
// The edge through a body's triangles (cutTriangles in src/core/wounds.js) with the boxes round every run of them, against the same question
// asked of every triangle at every moment: first way in, last way out, bone, triangle and where on it must agree to the bit. Made-up meshes
// from a millimetre to metres across, at the origin and a kilometre off; edges along axes, along a triangle's side, in its plane, through a
// corner, of no length; planes that turn nothing away. With nopad the boxes are not made larger at all, and a few answers must differ: that
// is what shows the rounds are hard enough to tell.
import fs from 'node:fs';
const SRC = new URL('../src/core/wounds.js', import.meta.url);
const grab = (file, names) => { const W = fs.readFileSync(file, 'utf8'); return names.map(n => { const i = W.indexOf('function ' + n + '('); if (i < 0) return ''; return W.slice(i, W.indexOf('\n}\n', i) + 2); }).join('\n'); };
const pre = `const SWEEP = 40, gHu = new Float64Array(SWEEP), gHo = new Float64Array(SWEEP), gHb = new Int32Array(SWEEP), gHt = new Int32Array(SWEEP), gHv = new Float64Array(SWEEP), gHw = new Float64Array(SWEEP);
const gEd = new Float64Array(SWEEP * 3), gEi = new Float64Array(SWEEP * 4), gKs = new Uint8Array(SWEEP), CUT = 32, CUT_PAD = PADK * (512 * Number.EPSILON) / 1e-13;`;
const nopad = process.argv.includes('nopad');
let srcN = grab(SRC, ['anRuns', 'cutTriangles']);
if (nopad) srcN = srcN.replace('+ 1e-10 * (1 + g + gEi[i + 3])', '');
const mk = (src, padk) => new Function(pre.replace('PADK', padk) + src + '; return { cutTriangles, anRuns: typeof anRuns === "function" ? anRuns : null, gHu, gHo, gHb, gHt, gHv, gHw };')();
const N = mk(srcN, nopad ? 0 : 1), O = mk(grab(SRC, ['cutTriangles']), 1);
let s = 12345;
const rnd = () => { s = (s + 1831565813) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = (a, b) => a + rnd() * (b - a), pick = l => l[(rnd() * l.length) | 0];
const snap = M => { const b = new Uint8Array(40 * 8 * 4 + 40 * 4 * 2); let o = 0; for (const x of [M.gHu, M.gHo, M.gHv, M.gHw, M.gHb, M.gHt]) { b.set(new Uint8Array(x.buffer), o); o += x.byteLength; } return Buffer.from(b).toString('base64'); };
const reset = M => { for (let k = 0; k < 40; k++) { M.gHu[k] = 2; M.gHo[k] = -1; M.gHb[k] = M.gHt[k] = 0; M.gHv[k] = M.gHw[k] = 0; } };
const rounds = +process.argv[2] || 3000;
let bad = 0, hits = 0, calls = 0, skipped = 0, asked = 0;
for (let r = 0; r < rounds; r++) {
  // a mesh: nv vertices in clusters, triangles between near ones or anywhere
  const scale = pick([0.001, 0.01, 0.1, 0.3, 1, 5]), off = pick([0, 0, 1, 10, 100, 1000]), nv = 30 + ((rnd() * 400) | 0), nt = 20 + ((rnd() * 600) | 0);
  const P = new Float32Array(nv * 3), mode = (rnd() * 5) | 0;
  for (let i = 0; i < nv; i++) {
    const c = mode === 0 ? 0 : ((i / 16) | 0);
    for (let a = 0; a < 3; a++) P[i * 3 + a] = off + (mode === 3 && a === 1 ? 0 : mode === 4 ? Math.round(R(-4, 4)) * 0.25 * scale : (Math.sin(c * (a + 1.3)) * 2 + R(-1, 1) * (mode === 2 ? 0.01 : 1)) * scale);
  }
  const ix = new Uint32Array(nt * 3), tb = new Uint32Array(nt);
  for (let t = 0; t < nt; t++) {
    const a = (rnd() * nv) | 0, near = rnd() < 0.8;
    ix[t * 3] = a;
    ix[t * 3 + 1] = near ? Math.min(nv - 1, a + 1 + ((rnd() * 6) | 0)) : (rnd() * nv) | 0;
    ix[t * 3 + 2] = near ? Math.max(0, a - 1 - ((rnd() * 6) | 0)) : (rnd() * nv) | 0;
    if (rnd() < 0.03) ix[t * 3 + 2] = ix[t * 3 + 1]; // a sliver of nothing
    tb[t] = t * 3;
  }
  if (rnd() < 0.5) tb.sort((x, y) => ix[x] - ix[y]);
  // bones: cut the list into nb shares
  const nb = 1 + ((rnd() * 4) | 0), to = new Uint32Array(nb + 1);
  for (let b = 1; b < nb; b++) to[b] = (rnd() * nt) | 0;
  to[nb] = nt; to.subarray(0, nb + 1).sort();
  const at = new Uint32Array(nb + 1), runs = N.anRuns(ix, tb, to, nb, P, at);
  const skip = rnd() < 0.3 ? new Uint8Array(nv).map(() => (rnd() < 0.2 ? 1 : 0)) : null;
  for (let q = 0; q < 12; q++) {
    const K = 2 + ((rnd() * 38) | 0), L = new Float64Array(K * 6), kind = (rnd() * 8) | 0;
    const t = ((rnd() * nt) | 0) * 3, V = c => [P[ix[t + c] * 3], P[ix[t + c] * 3 + 1], P[ix[t + c] * 3 + 2]], A = V(0), B = V(1), C = V(2);
    const mid = [0, 1, 2].map(a => (A[a] + B[a] + C[a]) / 3), len = pick([0.001, 0.05, 0.5, 1.7, 20]) * (rnd() < 0.5 ? scale : 1);
    const d = [R(-1, 1), R(-1, 1), R(-1, 1)], m = [R(-1, 1), R(-1, 1), R(-1, 1)];
    if (kind === 1) d[(rnd() * 3) | 0] = 0; // along a plane of the axes
    if (kind === 2) { d[0] = d[1] = 0; } // along an axis
    if (kind === 3) for (let a = 0; a < 3; a++) d[a] = B[a] - A[a]; // along an edge of a triangle
    if (kind === 4) for (let a = 0; a < 3; a++) d[a] = (B[a] - A[a]) * R(0, 1) + (C[a] - A[a]) * R(0, 1); // in its plane
    const dl = Math.hypot(...d) || 1, go = pick([0, 1e-9, 0.001, 0.03, 0.4]) * (kind === 4 && rnd() < 0.5 ? 0 : 1);
    const aim = kind === 5 ? A : kind === 6 ? [0, 1, 2].map(a => (A[a] + B[a]) / 2) : mid, back = pick([0, 0.5, 0.5, 1, R(0, 1), 3]);
    for (let k = 0; k < K; k++) {
      const u = K > 1 ? k / (K - 1) - 0.5 : 0, o = k * 6, tw = kind === 7 ? k * 0.01 : 0;
      for (let a = 0; a < 3; a++) {
        const h = aim[a] - (d[a] / dl) * len * back + m[a] * go * u;
        L[o + a] = h;
        L[o + 3 + a] = h + ((d[a] + m[a] * tw) / dl) * len;
      }
    }
    let nx = R(-1, 1), ny = R(-1, 1), nz = R(-1, 1);
    if (rnd() < 0.2) nx = 0;
    if (rnd() < 0.3) { // the plane the sweep lies in, as the game asks
      const e = [L[3] - L[0], L[4] - L[1], L[5] - L[2]], o = (K - 1) * 6, f = [L[o] - L[0], L[o + 1] - L[1], L[o + 2] - L[2]];
      nx = e[1] * f[2] - e[2] * f[1]; ny = e[2] * f[0] - e[0] * f[2]; nz = e[0] * f[1] - e[1] * f[0];
    }
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    const nd = nx * L[3] + ny * L[4] + nz * L[5], mar = pick([0, 0.002, 0.05, 1, 1e9]);
    for (let b = 0; b < nb; b++) {
      reset(N); reset(O);
      N.cutTriangles(P, ix, tb, to[b], to[b + 1], L, K, nx, ny, nz, nd, mar, b, skip, runs, at[b] * 6);
      O.cutTriangles(P, ix, tb, to[b], to[b + 1], L, K, nx, ny, nz, nd, mar, b, skip);
      calls++;
      const x = snap(N);
      if (x !== snap(O)) { bad++; if (bad < 4) console.log('differs', { r, q, b, kind, scale, off, len, go, mar, K }); }
      for (let k = 0; k < K; k++) if (O.gHu[k] <= 1 || O.gHo[k] >= 0) hits++;
    }
  }
}
console.log({ calls, hits, bad });
if (!hits || (nopad ? !bad : bad)) { console.log(nopad ? 'ERR the rounds cannot tell a box that is too small' : 'ERR the boxes changed an answer'); process.exit(1); }
