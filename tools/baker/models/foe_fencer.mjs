// Captain Sepp, the Mantle Fencer: a gentleman duellist who has been mostly cuttlefish for some time and hopes nobody has noticed.
//   the mantle   hangs from his shoulders like a cape, but it grows there. Its hem and both its edges are a fin that never stops moving
//   the face     two big eyes with pupils like a W, and eight short arms round the beak, worn as a moustache and a pointed beard
//   the coat     half of a captain's coat. The right sleeve is gone; the arm that holds the sword is his own skin
//   the left hand is kept behind his back. It is not a hand
// His skin is banded, and the bands are numbered (`live`), from the hem up over the shoulders and down the sword arm. bands() lifts every fifth one off
// into a mesh of its own, so that light can run along them.
import { Group, field, mirror, noise } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { LAY, M, TAU, V, ball, bar, barnacles, box, clamp, cut, drum, fbm, fist, hash, hung, lathe, lerp, limb, mix, ring, rope, rumple, smooth, stain } from './_parts.mjs';
const { sin, cos, abs, max, min, atan2, hypot, floor, PI, sqrt } = Math;

const BODY = [[0, 0, 0, -1], [0, 1.1, 0, 0], [0, 1.26, 0, 1], [0, 1.46, -0.01, 2], [0, 1.72, -0.03, 3], [0, 1.86, 0, 4], [0.04, 1.64, -0.01, 3], [0.19, 1.63, -0.02, 6], [0.42, 1.36, -0.03, 7], [0.645, 1.1, 0.01, 8], [-0.04, 1.64, -0.01, 3], [-0.19, 1.63, -0.02, 10], [-0.42, 1.36, -0.03, 11], [-0.645, 1.1, 0.01, 12], [0.095, 1.06, 0, 1], [0.125, 0.58, 0.03, 14], [0.135, 0.12, -0.04, 15], [0.145, 0.035, 0.12, 16], [-0.095, 1.06, 0, 1], [-0.125, 0.58, 0.03, 18], [-0.135, 0.12, -0.04, 19], [-0.145, 0.035, 0.12, 20]];
const chain = (B, from, pts) => pts.forEach((p, i) => B.push([...p, i ? B.length - 1 : from]));
// 22-49 the mantle, seven strips of four from his left front round the back · 50-61 four arms of the face: the moustache left and right, the beard left and right
// 62-66 what he keeps behind his back · 67 the hat
const STRIPS = 7, HAT = 67;
const WHISK = [
  [[0.018, 1.938, 0.104], [0.07, 1.927, 0.124], [0.121, 1.944, 0.1]],
  [[-0.018, 1.938, 0.104], [-0.07, 1.927, 0.124], [-0.121, 1.944, 0.1]],
  [[0.012, 1.905, 0.107], [0.017, 1.83, 0.117], [0.014, 1.755, 0.1]],
  [[-0.012, 1.905, 0.107], [-0.017, 1.83, 0.117], [-0.014, 1.755, 0.1]],
];
const OUT = V.norm([0.225, -0.26, 0.04]), HAND = [0.645, 1.1, 0.01], reach = d => V.mad(HAND, OUT, d);

// ───── bands
const PALE = [0.75, 0.69, 0.59], DARK = [0.19, 0.095, 0.085], band = f => smooth(0, 0.1, f) * smooth(0.48, 0.38, f), part = s => s - floor(s);
const skinAt = (s, x, y, z) => {
  // pale and dark by turns, never quite evenly; the dark is full of small brown sacs, the pale of white ones
  const w = band(part(s)) * (0.72 + 0.28 * smooth(-0.5, 0.1, noise(x * 9, y * 9, z * 9, 11))), k = 1 + 0.35 * fbm(x * 21, y * 21, z * 21, 3, 5), d = 1 + 0.9 * max(0, noise(x * 70, y * 70, z * 70, 6));
  return [0, 1, 2].map(i => lerp(DARK[i] * k * d, PALE[i] * (0.94 + 0.12 * k - 0.06), w));
};
const live = (S, o = {}) => ({ c: [1, 1, 1], rough: 0.36, soft: 0.65, lay: LAY.skin, scl: 7, live: S, tone: (x, y, z) => skinAt(S(x, y, z), x, y, z), ...o });
const wob = (x, y, z, a = 0.32) => a * noise(x * 13, y * 13, z * 13, 3) + a * 0.5 * noise(x * 31, y * 31, z * 31, 4);
const FROM = 11; // the number of the band that crosses his shoulders
const armS = (x, y, z) => FROM + hypot(abs(x) - 0.19, y - 1.63) / 0.072 + wob(x, y, z), bodyS = (x, y, z) => (y - 0.1) / 0.14 + wob(x, y, z), headS = (x, y, z) => FROM + (y - 1.66 - 0.35 * z) / 0.052 + wob(x, y, z, 0.4), legS = (x, y, z) => y / 0.064 + wob(x, y, z);

// ───── the mantle. b goes round him from the left front (0.75) by the back (pi) to the right shoulder blade; v from the top of the collar to the edge of the fin
const B0 = 0.75, B1 = 3.98, FIN = 0.9, LONG = 1.5;
const LINE = [
  // v, y, radius behind him, and how much more at his sides
  [0, 1.735, 0.115, 0.035], [0.1, 1.712, 0.088, 0.018], [0.16, 1.694, 0.13, 0.055], [0.24, 1.585, 0.168, 0.088], [0.42, 1.335, 0.19, 0.092], [0.66, 0.97, 0.236, 0.088], [FIN, 0.53, 0.315, 0.07], [1, 0.405, 0.35, 0.07],
];
const line = v => {
  let i = 0;
  while (i < LINE.length - 2 && v > LINE[i + 1][0]) i++;
  const p = j => LINE[clamp(j, 0, LINE.length - 1)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2), t = (v - b[0]) / (c[0] - b[0]);
  return [1, 2, 3].map(q => {
    const m0 = ((c[q] - a[q]) / (c[0] - a[0] || 1)) * (c[0] - b[0]), m1 = ((d[q] - b[q]) / (d[0] - b[0] || 1)) * (c[0] - b[0]), t2 = t * t, t3 = t2 * t;
    return b[q] * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + c[q] * (3 * t2 - 2 * t3) + m1 * (t3 - t2);
  });
};
function drape(b, v, plain) {
  let [y, r, s] = line(v);
  const up = smooth(1.25, 2.25, b) * smooth(B1 + 0.18, 3.5, b);
  if (v < 0.1) {
    const t = 1 - v / 0.1;
    y += t * (up * (0.14 + 0.05 * abs(sin(b - 0.0)) ** 1.5 + (plain ? 0 : 0.006 * sin(b * 17) * t)) - 0.012);
    r += t * t * (0.085 * up - 0.02) + (plain ? 0 : 0.004 * t * sin(b * 17 + 1.2) * up);
  }
  r += s * abs(sin(b));
  if (!plain) {
    const a = smooth(0.2, 0.85, v);
    r += a * (0.017 * sin(b * 13 + 1.1) + 0.008 * sin(b * 23 + v * 3 + 0.4)) + 0.004 * sin(b * 31) * smooth(0.14, 0.3, v);
    if (v > FIN) {
      const t = (v - FIN) / (1 - FIN), q = b * 37 + 1.7 * sin(b * 5);
      r += 0.022 * t * sin(q);
      y += 0.013 * t * cos(q) + 0.012 * t * sin(b * 9);
    }
  }
  return [sin(b) * r, y, cos(b) * r - 0.01];
}
const STRIP = Array.from({ length: STRIPS }, (_, k) => lerp(B0 + 0.06, B1 - 0.06, k / (STRIPS - 1))), JOINT = [0.2, 0.45, 0.69, FIN];
// which bones move a point of it
function pull(b, v) {
  if (v <= JOINT[0]) return [[3, 1]];
  let i = 0;
  while (i < STRIPS - 2 && b > STRIP[i + 1]) i++;
  const w = smooth(0, 1, clamp((b - STRIP[i]) / (STRIP[i + 1] - STRIP[i]))), k = v < JOINT[1] ? 0 : v < JOINT[2] ? 1 : v < JOINT[3] ? 2 : 3, q = k < 3 ? clamp((v - JOINT[k]) / (JOINT[k + 1] - JOINT[k])) : 0, out = [];
  for (const [s, a] of [[i, 1 - w], [i + 1, w]]) for (const [j, c] of [[k, 1 - q], [min(3, k + 1), q]]) if (a * c > 0.004) out.push([22 + s * 4 + j, a * c]);
  return out;
}
const mantleS = (b, v) => 1 + ((FIN - v) * LONG) / 0.158 + smooth(0.1, 0.26, v) * smooth(FIN, 0.76, v) * (0.75 * noise(b * 1.6, v * 2.4, 3, 1) + 0.32 * noise(b * 4.3, v * 5, 7, 2));
function mantle() {
  // rows follow the bands, so that every band has a clean edge
  const top = mantleS(2, 0), rows = [], nb = 33, SEAM = 0.035, cols = [B0, ...Array.from({ length: nb + 1 }, (_, i) => lerp(B0 + SEAM, B1 - SEAM, i / nb)), B1], find = (b, s) => {
    let lo = 0, hi = FIN;
    for (let i = 0; i < 22; i++) {
      const m = (lo + hi) / 2;
      if (mantleS(b, m) > s) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  for (let n = floor(top); n >= 1; n--) for (const f of [0.74, 0.48, 0.38, 0.1, 0]) if (n + f < top - 0.12 && n + f > 1.001) rows.push(n + f);
  const at = [cols.map(() => 0), ...rows.map(s => cols.map(b => find(b, s))), cols.map(() => FIN - 0.007), cols.map(() => FIN)], fin = [FIN + 0.007, 0.945, 1];
  const V_ = [], look = (b, v, e, inner) => {
    const [x, y, z] = drape(b, v, true), s = mantleS(b, v), edge = max(e, smooth(FIN, 1, v)), root = e > 0 ? 0 : 0.5 * smooth(0.006, 0, abs(v - FIN));
    const n = fbm(x * 8, y * 8, z * 8, 3, 9), fold = sin(b * 13 + 1.1), lip = smooth(0.035, 0.0, v) * smooth(1.2, 1.7, b);
    let c, rough = 0.36, lay = LAY.skin, scl = 5, soft = 0.55, glow = 0, ao = lerp(1, 0.72 + 0.28 * smooth(-0.9, 0.5, fold), smooth(0.2, 0.6, v));
    if (inner) {
      c = [0.62, 0.5, 0.52].map(q => q * (0.9 + 0.25 * n));
      lay = LAY.nacre;
      scl = 3;
      rough = 0.3;
      ao = 0.55 * lerp(1, 0.6 + 0.4 * smooth(0.9, -0.5, fold), smooth(0.2, 0.6, v));
    } else {
      // the pale bands are the ones that shine: there is mother-of-pearl under the skin
      const w = band(part(s));
      c = skinAt(s, x, y, z).map(q => q * (0.86 + 0.3 * n));
      if (w > 0.5) {
        lay = LAY.nacre;
        scl = 2.6;
        rough = 0.3;
      }
    }
    if (lip > 0) c = c.map((q, i) => lerp(q, [0.7, 0.72, 0.72][i], lip * 0.8));
    if (edge > 0) {
      // the fin: thin, pale and wet, with light in it where it leaves the mantle
      const p = [0.62, 0.68, 0.78].map((q, i) => q * (0.86 + 0.24 * n) * [1 + 0.12 * edge, 0.98 - 0.16 * edge, 1][i]);
      c = c.map((q, i) => lerp(q, p[i], smooth(0, 0.35, edge)));
      if (edge > 0.2) {
        lay = LAY.skin;
        scl = 11;
      }
      soft = 0.9;
      rough = 0.26;
    }
    if (root > 0) {
      glow = root;
      c = c.map((q, i) => lerp(q, [0.5, 0.86, 1][i], root * 1.5));
    }
    return { c, rough, lay, scl, soft, glow, ao, s: !inner && edge < 0.3 ? s : NaN, edge };
  };
  // one vertex of either face. e: how far out on the fin of the edge it stands, along `way`
  const point = (b, v, e, way) => {
    const h = 2e-3, a = drape(b + h, v), c = drape(b - h, v), d = drape(b, min(1, v + h)), f = drape(b, max(0, v - h)), T = V.norm(V.sub(a, c)), D = V.norm(V.sub(d, f)), N = V.norm(V.cross(V.mul(T, -1), D));
    let p = drape(b, v), n = N;
    if (e) {
      const w = 0.075 * smooth(0.12, 0.3, v) + 0.004, q = v * LONG * 40 + way, r = 0.02 * smooth(0.14, 0.32, v);
      p = V.add(p, V.add(V.mul(T, way * w * e), V.mul(N, r * e * sin(q))));
      n = V.norm(V.add(N, V.mul(D, -r * e * 24 * cos(q))));
    }
    return [p, n];
  };
  const list = [];
  at.forEach(vs => {
    const r = [];
    for (const e of [1, 0.5, 0.1]) r.push([B0, vs[0], e, -1]);
    cols.forEach((b, i) => r.push([b, vs[i], 0, 0]));
    for (const e of [0.1, 0.5, 1]) r.push([B1, vs[nb + 2], e, 1]);
    list.push(r);
  });
  for (const v of fin) {
    const r = [];
    for (const e of [1, 0.5, 0.1]) r.push([B0, v, e, -1]);
    for (let i = 0; i <= nb * 2; i++) r.push([lerp(B0, B1, i / (nb * 2)), v, 0, 0]);
    for (const e of [0.1, 0.5, 1]) r.push([B1, v, e, 1]);
    list.push(r);
  }
  const place = q => q[0] + q[3] * q[2] * 0.1; // how far round, the edges included
  const m = { pos: [], nrm: [], col: [], mat: [], lay: [], scl: [], bi: [], bw: [], S: [] }, id = [[], []];
  for (const side of [0, 1])
    list.forEach((r, j) => {
      id[side][j] = r.map(([b, v, e, way]) => {
        const [p, n] = point(b, v, e, way), l = look(b, v, e, side), thick = lerp(0.006, 0.0032, max(e, smooth(FIN, 1, v))), W = pull(b, v), sum = W.reduce((a, w) => a + w[1], 0), k = side ? -1 : 1;
        // the light where the fin begins runs up both edges too
        if (!e && (b === B0 || b === B1) && v > 0.2) {
          l.glow = max(l.glow, 0.42 * smooth(0.2, 0.36, v));
          l.c = l.c.map((q, i) => lerp(q, [0.5, 0.86, 1][i], 0.7 * smooth(0.2, 0.36, v)));
        }
        m.pos.push(...(side ? V.mad(p, n, -thick) : p));
        m.nrm.push(...V.mul(n, k));
        m.col.push(...l.c.map(q => clamp(q)), l.rough);
        m.mat.push(clamp(l.ao), 0, clamp(l.glow), l.soft);
        m.lay.push(l.lay);
        m.scl.push(l.scl);
        m.S.push(l.s);
        for (let c = 0; c < 4; c++) {
          m.bi.push(W[c] ? W[c][0] : 0);
          m.bw.push(W[c] ? W[c][1] / sum : 0);
        }
        return m.lay.length - 1;
      });
    });
  // triangles between two lines of points, however many each has
  const zip = (idx, A, C, turn) => {
    let a = 0, c = 0;
    while (a < A.length - 1 || c < C.length - 1) {
      const go = c >= C.length - 1 || (a < A.length - 1 && A[a + 1][1] - C[c][1] <= C[c + 1][1] - A[a][1]), t = go ? [A[a][0], C[c][0], A[a + 1][0]] : [A[a][0], C[c][0], C[c + 1][0]];
      idx.push(...(turn ? [t[0], t[2], t[1]] : t));
      if (go) a++;
      else c++;
    }
  };
  // R: the rows each face is made of. keep: which points of a row are used
  const last = list.length - 1, build = (R, keep) => {
    const idx = [], row = (s, j) => list[j].map((q, i) => [id[s][j][i], place(q)]).filter((_, i) => keep(j)(i)), end = (s, w) => R[s].map(j => [id[s][j][w ? id[s][j].length - 1 : 0], list[j][w ? list[j].length - 1 : 0][1]]);
    for (const s of [0, 1]) for (let i = 0; i + 1 < R[s].length; i++) zip(idx, row(s, R[s][i]), row(s, R[s][i + 1]), s);
    zip(idx, row(0, 0), row(1, 0), 0);
    zip(idx, row(1, last), row(0, last), 0);
    zip(idx, end(1, 0), end(0, 0), 0);
    zip(idx, end(0, 1), end(1, 1), 0);
    return idx;
  };
  const all = list.map((_, j) => j), some = n => all.filter(j => j === 0 || j === last || (j < at.length - 1 ? j % n === 0 : j === at.length - 1));
  const near = build([all, all.filter(j => j >= at.length - 2 || j % 3 === 0)], () => () => true), rough = some(3);
  const far = build([rough, rough], j => {
    const n = list[j].length, fine = j >= at.length ? 6 : 3;
    return i => i === 0 || i === n - 1 || i === 3 || i === n - 4 || (i > 3 && i < n - 4 && (i - 3) % fine === 0);
  });
  console.log(`  the mantle: ${near.length / 3} and ${far.length / 3} triangles, ${m.lay.length} vertices, ${list.length} rows`);
  return { pos: Float32Array.from(m.pos), nrm: Float32Array.from(m.nrm), col: Float32Array.from(m.col), mat: Float32Array.from(m.mat), lay: Uint8Array.from(m.lay), scl: Float32Array.from(m.scl), bi: Uint8Array.from(m.bi), bw: Float32Array.from(m.bw), idx: Uint32Array.from(near), idx2: Uint32Array.from(far), S: Float32Array.from(m.S) };
}

// ───── cloth and trimmings
const GOLD = { c: [0.55, 0.38, 0.13], rough: 0.36, metal: 1, lay: LAY.gilt, scl: 8, tone: (x, y, z) => {
  const g = smooth(0.1, 0.5, fbm(x * 19, y * 19, z * 19, 3, 21)); // green where the sea has been at it
  return [lerp(1, 0.42, g), lerp(1, 0.8, g), lerp(1, 1.7, g)];
} }, INDIGO = { c: [0.115, 0.125, 0.27], rough: 0.82, lay: LAY.cloth, scl: 17, tone: (x, y, z) => {
  const k = stain(0.7, 6, 2)(x, y, z), f = smooth(0.28, 0.6, fbm(x * 13, y * 7, z * 13, 4, 33)); // bleached by salt in clouds
  return [k * lerp(1, 1.75, f), k * lerp(1, 1.6, f), k * lerp(1, 1.12, f)];
} }, WINE = { c: [0.27, 0.05, 0.075], rough: 0.8, lay: LAY.velvet, scl: 6, tone: stain(0.7, 9, 5) }, LINEN = { c: [0.8, 0.76, 0.68], rough: 0.85, soft: 0.35, lay: LAY.cloth, scl: 8, tone: stain(0.36, 12, 14) },
  SATIN = { c: [0.92, 0.85, 0.7], rough: 0.42, soft: 0.25, lay: LAY.cloth, scl: 15, tone: (x, y, z) => {
    // sprigs woven into it, and what the sea has spilled on it
    const u = part(x * 19 + 0.5) - 0.5, v = part(y * 16 + (floor(x * 19 + 0.5) & 1) * 0.5) - 0.5, r = hypot(u, v), s = smooth(0.34, 0.26, r * (1 + 0.35 * sin(atan2(u, v) * 5))), k = stain(0.55, 8, 9)(x, y, z);
    return [k * lerp(1, 0.72, s), k * lerp(1, 0.74, s), k * lerp(1, 0.86, s)];
  } }, PLUM = { c: [0.17, 0.045, 0.075], rough: 0.7, lay: LAY.velvet, scl: 7, tone: stain(0.7, 8, 12) }, SILVER = { c: [0.72, 0.7, 0.66], rough: 0.27, metal: 1, lay: LAY.silver, scl: 9, tone: stain(0.6, 14, 6) }, PEARL = { c: [0.72, 0.68, 0.66], rough: 0.18, soft: 0.6, lay: LAY.nacre, scl: 4 }, SHOE = { c: [0.15, 0.105, 0.1], rough: 0.24, lay: LAY.leather, scl: 7, tone: stain(0.5, 9, 6) },
  BONE = { c: [0.76, 0.73, 0.65], rough: 0.55, soft: 0.45, lay: LAY.bone, scl: 9 };
const wear = v => {
  const gold = v.metal > 0.5, k = v.edge > 0 ? 1 + v.edge * (gold ? 1.1 : 0.4) : 1 + v.edge * 0.6;
  for (let i = 0; i < 3; i++) v.c[i] *= k;
  v.rough = clamp(v.rough - max(0, v.edge) * (gold ? 0.16 : 0.04), 0.1, 1);
  // the tide mark: weed and silt climb a little way from the ground
  const w = smooth(0.13, 0.0, v.p[1] + 0.07 * noise(v.p[0] * 9, v.p[1] * 5, v.p[2] * 9, 2)) * 0.45;
  v.c = [lerp(v.c[0], 0.075, w), lerp(v.c[1], 0.085, w), lerp(v.c[2], 0.05, w)];
  v.rough = lerp(v.rough, 0.4, w);
};
// remembers which band every vertex belongs to
const count = (S, f = wear) => v => {
  const L = v.who && v.who.paint && v.who.paint.live;
  S.push(L ? L(...v.p) : NaN);
  f(v);
};
// the five meshes of light: every fifth band of everything that lives, a hair above the skin it was copied from
function bands(L) {
  const out = [], glow = (s, k) => (s === s && ((floor(s) % 5) + 5) % 5 === k ? band(part(s)) : 0);
  for (let k = 0; k < 5; k++) {
    const m = { pos: [], nrm: [], col: [], mat: [], lay: [], scl: [], bi: [], bw: [], idx: [] };
    for (const [a, S] of L) {
      const map = new Map(), at = v => {
        if (!map.has(v)) {
          map.set(v, m.lay.length);
          const g = glow(S[v], k);
          for (let i = 0; i < 3; i++) {
            m.pos.push(a.pos[v * 3 + i] + a.nrm[v * 3 + i] * 0.0012);
            m.nrm.push(a.nrm[v * 3 + i]);
          }
          for (let i = 0; i < 4; i++) {
            m.col.push(a.col[v * 4 + i]);
            m.mat.push(i === 2 ? g : a.mat[v * 4 + i]);
            m.bi.push(a.bi[v * 4 + i]);
            m.bw.push(a.bw[v * 4 + i]);
          }
          m.lay.push(a.lay[v]);
          m.scl.push(a.scl[v]);
        }
        return map.get(v);
      };
      for (let i = 0; i < a.idx.length; i += 3) {
        const T = [a.idx[i], a.idx[i + 1], a.idx[i + 2]];
        if (max(...T.map(v => glow(S[v], k))) > 0.03) m.idx.push(...T.map(at));
      }
    }
    out.push({ pos: Float32Array.from(m.pos), nrm: Float32Array.from(m.nrm), col: Float32Array.from(m.col), mat: Float32Array.from(m.mat), lay: Uint8Array.from(m.lay), scl: Float32Array.from(m.scl), bi: Uint8Array.from(m.bi), bw: Float32Array.from(m.bw), idx: Uint32Array.from(m.idx), idx2: Uint32Array.from(m.idx) });
  }
  console.log('  the light in the bands: ' + out.map(m => m.idx.length / 3).join(', ') + ' triangles');
  return out;
}

// ───── the body
const trunk = [[1, 0], [2, 0.32], [3, 0.7]], FORM = [[0, 0.132, 0.106], [0.2, 0.11, 0.091], [0.42, 0.118, 0.098], [0.68, 0.146, 0.114], [0.88, 0.142, 0.096], [1, 0.088, 0.068]], LOW = [0, 1.02, 0], TOP = [0, 1.64, -0.012];
// how wide and deep he is at a height, and where his middle is
const waist = y => {
  const t = clamp((y - LOW[1]) / (TOP[1] - LOW[1]));
  let i = 0;
  while (i < FORM.length - 2 && t > FORM[i + 1][0]) i++;
  const u = smooth(FORM[i][0], FORM[i + 1][0], t);
  return [lerp(FORM[i][1], FORM[i + 1][1], u), lerp(FORM[i][2], FORM[i + 1][2], u), -0.012 * t];
}, on = (a, y, d) => {
  const [rx, rz, z] = waist(y);
  return [sin(a) * (rx + d), y, cos(a) * (rz + d) + z];
};
// how far round from the front the coat's edge stands
const edge = y => lerp(lerp(0.66, 0.56, smooth(1.4, 1.24, y)), 0.98, smooth(1.2, 1.0, y)) + 0.12 * smooth(1.42, 1.58, y);
// and how far up his back a point is
const up = (x, y) => clamp((y - LOW[1]) / (TOP[1] - LOW[1]));
function shoe(s) {
  const b = s > 0 ? 16 : 20, f = V.norm([s * 0.01, 0, 0.16]), side = [f[2], 0, -f[0]], F = [side, [0, 1, 0], f], at = (u, y, w = 0) => [s * (0.135 + 0.01 * ((u + 0.04) / 0.16)) + w, y, u];
  return [
    limb(at(-0.075, 0.052), at(0.095, 0.036), [[0, 0.029, 0.033], [0.3, 0.031, 0.038], [0.75, 0.039, 0.03], [1, 0.037, 0.025]], { side, k: 0.02, paint: SHOE, bone: b }),
    limb(at(0.09, 0.034), at(0.19, 0.026), [[0, 0.038, 0.025], [0.5, 0.034, 0.021], [1, 0.018, 0.014]], { side, k: 0.02, paint: SHOE, bone: b + 1 }),
    limb(at(-0.045, 0.075), at(-0.03, 0.12), [[0, 0.033, 0.04], [1, 0.034, 0.038]], { side, k: 0.02, paint: SHOE, bone: b }),
    // sole, and the red heel of somebody who has been presented at court
    box(at(0.105, 0.0075), [0.034, 0.0075, 0.055], 0.006, { F, k: 0.004, paint: M.leather, bone: b + 1 }), box(at(0.02, 0.014), [0.024, 0.007, 0.05], 0.006, { F: [side, V.norm([0, 1, 0.16]), V.norm([f[0], -0.16, f[2]])], k: 0.004, paint: M.leather, bone: b }),
    limb(at(-0.07, 0.034), at(-0.068, 0.002), [[0, 0.03, 0.03], [0.5, 0.023, 0.022], [1, 0.024, 0.024]], { k: 0.004, paint: { c: [0.42, 0.06, 0.05], rough: 0.35, lay: LAY.leather, scl: 8, tone: stain(0.6, 20, 3) }, bone: b }),
    // the tongue, and a buckle set with paste
    limb(at(0.012, 0.075), at(-0.012, 0.15), [[0, 0.029, 0.008], [0.7, 0.034, 0.006], [1, 0.028, 0.005]], { side, k: 0.006, paint: SHOE, bone: b }),
    ...[-1, 1].map(q => bar(at(0.04, 0.07, -0.024), at(0.008, 0.087, -0.024), 0.0062, 0.0062, { k: 0.002, paint: SILVER, bone: b }) && bar(at(0.024 + q * 0.018, 0.0775 - q * 0.0095, -0.026), at(0.024 + q * 0.018, 0.0775 - q * 0.0095, 0.026), 0.0064, 0.0064, { k: 0.002, paint: SILVER, bone: b })),
    ...[-1, 1].map(q => bar(at(0.042, 0.068, q * 0.026), at(0.006, 0.087, q * 0.026), 0.0064, 0.0064, { k: 0.002, paint: SILVER, bone: b })),
  ];
}
function leg(s) {
  const b = s > 0 ? 14 : 18, hole = (x, y, z) => smooth(0.24, 0.3, noise(x * 24, y * 19, z * 24, 17 + s)), seam = (x, y, z) => atan2(s * (x - s * 0.13), z + 0.01);
  const hose = { c: [1, 1, 1], rough: 0.6, soft: 0.3, lay: LAY.cloth, scl: 20, tone: (x, y, z) => {
    // silk, a clock embroidered up the ankle, and a hole or two with him behind it
    const h = s > 0 ? hole(x, y, z) : 0, k = stain(0.4, 11, 4)(x, y, z), c = skinAt(legS(x, y, z), x, y, z), a = seam(x, y, z) - 1.57, v = (y - 0.13) / 0.17, clock = v > 0 && v < 1 ? smooth(0.05, 0.02, abs(abs(a) - 0.2 * (1 - v) * (0.75 + 0.25 * cos(v * 28)))) : 0;
    return [0.98, 0.93, 0.84].map((q, i) => lerp(lerp(q * k, [0.42, 0.27, 0.09][i], clock), c[i], h));
  } }, skin = live(legS), thigh = (x, y, z) => 0.0042 * sin(y * 74 + 34 * abs(x) + 4 * noise(x * 9, y * 7, z * 9, 3)) * smooth(0.82, 0.98, y) + 0.0038 * sin(y * 105 + 4 * noise(x * 16, y * 8, z * 16, 3)) * smooth(0.76, 0.6, y) + 0.005 * noise(x * 11, y * 7, z * 11, 6);
  return [
    limb([s * 0.082, 1.07, -0.004], [s * 0.125, 0.555, 0.03], [[0, 0.09, 0.1], [0.4, 0.079, 0.089], [0.8, 0.064, 0.071], [0.95, 0.057, 0.063], [1, 0.05, 0.055]], { k: 0.03, paint: PLUM, bone: [[b, 0], [b, 0.8], [b + 1, 1.12]], bump: thigh, amp: 0.012 }),
    // gathered under the knee into a band with a buckle, and three buttons up the seam
    limb([s * 0.126, 0.548, 0.028], [s * 0.127, 0.514, 0.024], [[0, 0.054, 0.059], [1, 0.053, 0.057]], { k: 0.004, paint: { ...PLUM, c: [0.1, 0.03, 0.05] }, bone: b + 1 }),
    ...[[0.024, 0, 0.0125], [0.047, 0, 0.0125], [0.0355, 0.0125, 0], [0.0355, -0.0125, 0]].map(([z, y, l]) => bar([s * (0.18 - 0.35 * abs(z - 0.0) * 0.5), 0.531 + y - l, z + 0.004 - (l ? 0 : 0.0125)], [s * (0.18 - 0.35 * abs(z - 0.0) * 0.5), 0.531 + y + l, z + 0.004 + (l ? 0 : 0.0125)], 0.0032, 0.0032, { k: 0.001, paint: SILVER, bone: b + 1 })),
    ...[0.573, 0.603, 0.633].map((y, i) => ball([s * (0.1865 + 0.002 * i), y, 0.02 - 0.003 * i], [0.005, 0.0085, 0.0085], { k: 0.002, paint: GOLD, bone: b + (i ? 0 : 1) })),
    // the left stocking has holes in it. The right one has come down, and he has not noticed, or hopes you have not
    s > 0
      ? limb([0.125, 0.53, 0.028], [0.135, 0.1, -0.036], [[0, 0.047, 0.05], [0.3, 0.05, 0.059], [0.75, 0.033, 0.036], [1, 0.03, 0.036]], { k: 0.004, paint: hose, bone: b + 1, bump: (x, y, z) => -0.002 * hole(x, y, z) + 0.0016 * sin(y * 150 + 3 * noise(x * 20, y * 9, z * 20)) * smooth(0.25, 0.12, y), amp: 0.004 })
      : [
          limb([-0.125, 0.53, 0.028], [-0.135, 0.1, -0.036], [[0, 0.046, 0.049], [0.3, 0.048, 0.057], [0.75, 0.031, 0.034], [1, 0.027, 0.033]], { k: 0.004, paint: skin, bone: b + 1, bump: (x, y, z) => 0.0014 * sin(atan2(x + 0.13, z) * 4 + y * 14) * smooth(0.2, 0.34, y), amp: 0.003 }),
          limb([-0.1302, 0.315, -0.004], [-0.135, 0.1, -0.036], [[0, 0.0475, 0.054], [0.3, 0.045, 0.05], [0.62, 0.041, 0.045], [1, 0.034, 0.04]], { k: 0.003, paint: hose, bone: b + 1, bump: (x, y, z) => 0.0052 * abs(sin(y * 62 + 1.6 * noise(x * 13, y * 6, z * 13) + 1.2 * sin(atan2(x + 0.133, z + 0.02) + 1))) - 0.002, amp: 0.008 }),
          ring([-0.1302, 0.316, -0.004], 0.0455, 0.0062, { k: 0.004, paint: hose, bone: b + 1 }),
        ],
    shoe(s),
  ];
}
function body() {
  const S = [], core = limb(LOW, TOP, FORM, {}), arm = live(armS), sleeve = rumple(0.0058, 44);
  const front = [], ragged = (x, y, z) => 0.012 * noise(x * 38, y * 38, z * 38, 8) + 0.02 * noise(x * 15, y * 15, z * 15, 4);
  for (const s of [1, -1]) {
    const Y = [0.99, 1.06, 1.14, 1.22, 1.3, 1.38, 1.46, 1.54, 1.6];
    front.push(rope(Y.map(y => on(s * (edge(y) + 0.015), y, 0.019)), 0.0056, { n: 24, k: 0.003, paint: GOLD, bone: trunk }));
    // buttons nobody has done up for years, and the loops of lace that go with them
    [1.075, 1.155, 1.235, 1.315, 1.395, 1.47].forEach((y, i) => {
      const a = s * (edge(y) + 0.2 + (y > 1.28 ? 0.12 * smooth(1.28, 1.45, y) : 0)), p = on(a, y, y > 1.27 ? 0.03 : 0.022), n = V.norm([sin(a), 0, cos(a)]);
      if (s > 0 && i === 3) return; // one is lost
      front.push(ball(p, [0.0115, 0.006, 0.0115], { to: n, k: 0.002, paint: GOLD, bone: i < 1 ? 1 : i < 3 ? 2 : 3 }));
    });
  }
  const list = [
    leg(1), leg(-1),
    // the waistcoat and its two points
    limb(LOW, TOP, FORM, { paint: { ...SATIN, c: [1.25, 1.15, 0.95] }, k: 0.02, bone: trunk, bump: (x, y, z) => 0.0022 * noise(x * 24, y * 17, z * 24, 3) - 0.0035 * smooth(0.007, 0.002, abs(x)) * smooth(0, 0.05, z), amp: 0.005 }),
    ...[1.13, 1.195, 1.26, 1.325, 1.39, 1.455].map((y, i) => ball(on(0.03, y, 0.003), [0.0082, 0.0082, 0.005], { k: 0.0015, paint: PEARL, bone: i < 1 ? 1 : i < 3 ? 2 : 3 })),
    rope([on(0.42, 1.185, 0.004), on(0.3, 1.145, 0.007), on(0.16, 1.14, 0.007), on(0.03, 1.195, 0.006)], 0.0032, { k: 0.002, paint: GOLD, bone: 2 }),
    // the coat, open in front
    field([0, 1.32, 0, 0.42], (x, y, z) => {
      const d = core.at(x, y, z), [rx, , cz] = waist(y), a = abs(atan2(x, (z - cz) * 1.22));
      return max(d - 0.0197, (edge(y) - a) * rx * 0.85, y - 1.655, 0.985 - y);
    }, { paint: INDIGO, k: 0.003, bone: trunk, bump: (x, y, z) => 0.0035 * noise(x * 15, y * 10, z * 15, 6) + 0.0022 * sin(y * 58 + 4 * noise(x * 7, y * 5, z * 7)) * smooth(1.32, 1.14, y), amp: 0.006 }, up),
    // turned-back facings, wide at the top
    field([0, 1.42, 0.03, 0.26], (x, y, z) => {
      const d = core.at(x, y, z), [rx, , cz] = waist(y), a = abs(atan2(x, (z - cz) * 1.22)), e = edge(y), w = lerp(0.1, 0.42, smooth(1.26, 1.5, y));
      return max(d - 0.0277, (e - 0.012 - a) * rx * 0.85, (a - e - w) * rx * 0.85, y - 1.575 + (a - e) * 0.05, 1.255 - y);
    }, { paint: WINE, k: 0.003, bone: trunk, bump: (x, y, z) => 0.002 * noise(x * 24, y * 18, z * 24, 4), amp: 0.003 }, up),
    front,
    // its collar
    lathe([0, 1.64, -0.018], [[0.09, -0.012], [0.08, 0.02], [0.086, 0.085]], [0.007, 0.0065, 0.005], { paint: WINE, k: 0.012, bone: [[3, 0], [3, 0.4], [4, 1.2]], warp: a => 0.006 * sin(a * 3), reach: 0.03 }),
    cut(box([0, 1.7, 0.09], [0.046, 0.075, 0.075], 0.01), { k: 0.006 }),
    ring([0, 1.7255, -0.018], 0.0865, 0.0045, { paint: GOLD, k: 0.002, bone: [[3, 0], [4, 0.5]] }), cut(box([0, 1.725, 0.09], [0.048, 0.03, 0.075], 0.01), { k: 0.003 }),
  ];
  // the arm that is his own: long, dry muscle
  list.push(
    ball([-0.17, 1.612, -0.018], [0.062, 0.05, 0.056], { paint: arm, k: 0.025, bone: [[10, 0]] }),
    limb([-0.165, 1.625, -0.02], [-0.42, 1.36, -0.03], [[0, 0.055, 0.058], [0.36, 0.053, 0.057], [0.74, 0.042, 0.046], [1, 0.037, 0.04]], { paint: arm, k: 0.02, bone: [[10, 0], [11, 0.24], [11, 0.85], [12, 1.15]] }),
    limb([-0.42, 1.36, -0.03], [-0.652, 1.092, 0.011], [[0, 0.037, 0.04], [0.26, 0.045, 0.047], [0.7, 0.03, 0.032], [1, 0.0225, 0.0285]], { paint: arm, k: 0.018, bone: [[12, 0], [12, 0.8], [13, 1.08]], bump: (x, y, z) => 0.0018 * sin(atan2(z + 0.01, (abs(x) - 0.53) * 0.75 + (y - 1.23) * 0.65) * 4 + 1), amp: 0.003 }),
    // the sleeve was torn off at the shoulder; the epaulette stayed
    field([-0.19, 1.6, -0.02, 0.14], (() => {
      const l = limb([-0.115, 1.615, -0.017], [-0.29, 1.475, -0.026], [[0, 0.071, 0.074], [0.45, 0.071, 0.077], [1, 0.063, 0.068]]), d = V.norm([-0.175, -0.14, -0.009]);
      return (x, y, z) => max(l.at(x, y, z) - 0.001, V.dot(V.sub([x, y, z], [-0.115, 1.615, -0.017]), d) - 0.128 - 1.4 * ragged(x, y, z));
    })(), { paint: INDIGO, k: 0.012, bone: [[10, 0]] }),
    ball([-0.186, 1.684, -0.018], [0.057, 0.013, 0.05], { to: [-0.36, 1, 0], paint: GOLD, k: 0.006, bone: 10, bump: (x, y, z) => 0.0016 * sin(hypot(x + 0.186, z + 0.018) * 620), amp: 0.002 }),
    box([-0.118, 1.692, -0.019], [0.05, 0.007, 0.024], 0.004, { to: [-0.22, 1, 0], paint: GOLD, k: 0.004, bone: [[3, 0.2], [10, 0.8]].map(q => q), F: undefined }),
    // the other sleeve, with the cuff of a man who took his gloves off for dinner
    limb([0.13, 1.62, -0.018], [0.42, 1.36, -0.03], [[0, 0.07, 0.073], [0.5, 0.058, 0.061], [1, 0.05, 0.052]], { paint: INDIGO, k: 0.04, bone: [[6, 0], [7, 0.28], [7, 0.85], [8, 1.15]], bump: sleeve, amp: 0.01 }),
    limb([0.42, 1.36, -0.03], [0.58, 1.175, -0.001], [[0, 0.05, 0.053], [0.5, 0.047, 0.05], [1, 0.044, 0.048]], { paint: INDIGO, k: 0.022, bone: 8, bump: sleeve, amp: 0.01 }),
    limb([0.532, 1.231, -0.01], [0.603, 1.149, 0.003], [[0, 0.069, 0.073], [0.2, 0.066, 0.071], [1, 0.055, 0.059]], { paint: WINE, k: 0.003, bone: 8 }), cut(bar([0.585, 1.17, 0], [0.64, 1.106, 0.008], 0.046, 0.05), { k: 0.004, paint: LINEN, bone: 8 }),
    ring([0.533, 1.23, -0.01], 0.069, 0.0052, { to: OUT, paint: GOLD, k: 0.002, bone: 8 }),
    limb([0.6, 1.152, 0.002], reach(0.02), [[0, 0.029, 0.031], [1, 0.024, 0.026]], { paint: arm, k: 0.004, bone: [[8, 0], [9, 0.8]] }),
    // the cravat, and the pearl that holds its lace
    limb([0, 1.655, -0.02], [0, 1.8, -0.022], [[0, 0.06, 0.062], [0.45, 0.068, 0.07], [0.8, 0.062, 0.066], [1, 0.054, 0.058]], { paint: LINEN, k: 0.006, bone: [[3, 0], [4, 0.6]], bump: (x, y, z) => 0.0036 * sin(y * 190 + 2.4 * sin(atan2(x, z) * 2) + 1.5 * noise(x * 20, y * 20, z * 20)), amp: 0.005 }),
    ball([0, 1.706, 0.077], [0.0115, 0.0135, 0.009], { paint: PEARL, k: 0.002, bone: 3 }),
    // an order of chivalry, and it is a starfish
    box(on(0.62, 1.5, 0.031), [0.013, 0.021, 0.004], 0.002, { to: [0, 1, 0], side: [cos(0.62), 0, -sin(0.62)], paint: { c: [0.16, 0.3, 0.4], rough: 0.5, lay: LAY.cloth, scl: 12 }, k: 0.002, bone: 3 }),
    ...(() => {
      const c = on(0.62, 1.452, 0.036), n = V.norm([sin(0.62), 0, cos(0.62)]), u = [n[2], 0, -n[0]], star = { c: [0.56, 0.2, 0.09], rough: 0.7, soft: 0.3, lay: LAY.reef, scl: 12, tone: (x, y, z) => 0.8 + 0.5 * smooth(0.1, 0.5, noise(x * 170, y * 170, z * 170)) };
      return Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * TAU + 0.12, d = V.add(V.mul(u, sin(a)), [0, cos(a), 0]), d2 = V.add(V.mul(u, sin(a + 0.22)), [0, cos(a + 0.22), 0]);
        return rope([c, V.mad(c, d, 0.017), V.mad(V.mad(c, d2, 0.034), n, -0.003)], [0.0105, 0.0078, 0.0032], { n: 4, k: 0.004, paint: star, bone: 3, bump: (x, y, z) => 0.0012 * noise(x * 220, y * 220, z * 220), amp: 0.002 });
      });
    })(),
    // his mantle has a clasp and a chain, as if it could be taken off
    ...[[0.105, 1.622, 0.076], [-0.1, 1.63, 0.066]].map(p => ball(p, [0.02, 0.022, 0.011], { to: [0, 1, 0], side: [1, 0, -p[0] * 4], paint: GOLD, k: 0.003, bone: 3, bump: (x, y) => 0.0016 * sin(atan2(x - p[0], y - p[1] + 0.02) * 16), amp: 0.002 })),
    ...Array.from({ length: 15 }, (_, i) => {
      const t = i / 14, u = 2 * t - 1, p = [0.105 - 0.205 * t, 1.626 - 0.06 * (1 - u * u), 0.079 + 0.062 * (1 - u * u) ** 0.8 - 0.011 * t], q = i & 1 ? [0, 0.3, 1] : [0, 1, 0.1];
      return ring(p, 0.0062, 0.0024, { to: q, paint: GOLD, k: 0.001, bone: 3 });
    }),
    barnacles(9, (i, q) => {
      const a = 3.3 + q(1) * 1.4, y = 1.5 + 0.1 * q(2);
      return [on(a, y, 0.019), V.norm([sin(a), 0.3, cos(a)]), 3];
    }, { r: 0.012, seed: 4 }),
  );
  const m = make(new Group(list, { k: 0.006 }), { h: 0.0062, tris: 7600, tris2: 1300, name: 'the body', touch: count(S) });
  return [m, S];
}
// thin things are made as cloth is: lace, fringe, the skirts of the waistcoat
const thinner = (...a) => Object.assign(sheet(...a), { idx2: new Uint32Array(0) });
function trimmings() {
  const out = [], tint = (P, p, k = 1) => {
    const t = P.tone ? P.tone(...p) : 1;
    return P.c.map((q, i) => clamp(q * k * (typeof t === 'number' ? t : t[i])));
  };
  for (const s of [1, -1]) {
    const f = (u, v) => {
      const t0 = v, a = lerp(0.02 + 0.13 * t0 * t0, 1.4, u), y = lerp(1.128, 0.872 + 0.1 * smooth(0.45, 1.35, a) + 0.035 * smooth(0.2, 0.03, a), v), t = clamp((1.115 - y) / 0.23), [rx, rz, cz] = waist(max(y, 1.1)), w = 0.005 * sin(a * 7 + s) * t;
      return [s * (rx + 0.012 + 0.036 * t ** 0.8 + w) * sin(a), y, cz + (rz + 0.014 + 0.048 * t ** 0.8 + w) * cos(a)];
    }, F = s > 0 ? (u, v) => f(1 - u, v) : f;
    out.push(thinner(11, 6, F, (u, v, side) => {
      const p = F(u, v), a = s > 0 ? 1 - u : u, w = 0.94 * smooth(1.1, 0.99, p[1]), hem = max(smooth(0.86, 0.95, v), smooth(0.1, 0.03, a)), c = tint(SATIN, p, side ? 0.6 : 1.12);
      return { c: c.map((q, i) => lerp(q, [0.42, 0.29, 0.12][i], hem * 0.8)), rough: 0.45, soft: 0.25, ao: side ? 0.4 : 0.72 + 0.28 * smooth(0, 0.25, v), lay: LAY.cloth, scl: 15, bones: [[1, 1 - w], [s > 0 ? 14 : 18, w + 1e-4]] };
    }, 0.004));
  }
  // four falls of lace, each lying on the next
  [[1.532, 0.07, 0.121, 0.112, 6], [1.594, 0.068, 0.114, 0.108, 4], [1.65, 0.06, 0.099, 0.104, 2], [1.702, 0.047, 0.075, 0.096, 0]].forEach(([y0, w, z0, l, k]) => {
    const f = (u, v) => {
      const h = lerp(w * 0.4, w, smooth(0, 0.85, v)), x = (1 - 2 * u) * h, q = x * 165 + k * 1.3, r = 0.0105 * smooth(0.05, 0.75, v) * sin(q);
      return [x + 0.004 * v * cos(q), y0 - l * v * (0.93 + 0.1 * cos(q + 0.5)), z0 - 0.004 + 0.024 * smooth(0, 1, v) + r - x * x * 3.4];
    };
    out.push(thinner(22, 5, f, (u, v, side) => {
      const p = f(u, v), h = lerp(w * 0.4, w, smooth(0, 0.85, v)), deep = 0.5 + 0.5 * sin((1 - 2 * u) * h * 165 + k * 1.3);
      return { c: tint(LINEN, p, side ? 0.7 : 1.12), rough: 0.8, soft: 0.6, ao: (side ? 0.5 : 1) * lerp(0.5, 1, deep) * lerp(0.6, 1, smooth(0, 0.4, v)), lay: v > 0.8 ? LAY.net : LAY.cloth, scl: v > 0.8 ? 25 : 20, bones: [[3, 1]] };
    }, 0.0025));
  });
  // bullion on the epaulette
  const N = 21, fringe = (u, v) => {
    const a = 2.05 - 4.1 * u, k = 1 + 0.2 * v + 0.05 * abs(sin(a * (N / 4.1) * PI)), l = 0.058 + 0.012 * noise(a * 3, 4, 1);
    return [-0.186 - cos(a) * 0.055 * k, 1.68 - 0.021 * cos(a) - l * v, -0.018 + sin(a) * 0.049 * k];
  };
  out.push(thinner(N * 4, 2, fringe, (u, v) => {
    const p = fringe(u, v), a = 2.05 - 4.1 * u, d = abs(sin(a * (N / 4.1) * PI));
    return { c: tint(GOLD, p, 0.55 + 0.75 * d), rough: 0.34, metal: 1, ao: 0.35 + 0.65 * d, lay: LAY.gilt, scl: 11, bones: [[10, 1]] };
  }));
  // and what shows of his shirt
  const [X, Y, Z] = [V.norm(V.cross(OUT, [0, 0, 1])), OUT, V.norm(V.cross(V.norm(V.cross(OUT, [0, 0, 1])), OUT))], cuff = (u, v) => {
    const a = -u * TAU, r = lerp(0.037, 0.066, v ** 1.4) + 0.0075 * v * sin(a * 9), d = -0.026 + 0.06 * v + 0.004 * v * cos(a * 9);
    return [0, 1, 2].map(i => [0.612, 1.139, 0.004][i] + X[i] * sin(a) * r + Y[i] * d + Z[i] * cos(a) * r);
  };
  out.push(thinner(36, 3, cuff, (u, v, side) => ({ c: tint(LINEN, cuff(u, v), side ? 0.7 : 1.1), rough: 0.8, soft: 0.6, ao: (side ? 0.45 : 1) * (0.6 + 0.4 * sin(-u * TAU * 9) * v), lay: v > 0.7 ? LAY.net : LAY.cloth, scl: v > 0.7 ? 25 : 20, bones: [[8, 1]] }), 0.0025));
  return out;
}
// what is left of the tails of the coat
const TAIL = [[0.75, 14, 15], [2.4, 14, 14], [-2.4, 18, 18], [-0.75, 18, 19]].map(([a, t, s]) => ({ a, bones: [1, t, t, s], ys: [1.05, 0.9, 0.72, 0.5] }));
const tails = side => {
  const m = hung({
    strands: TAIL, root: 1, top: 1.075, foot: 0.6, from: side > 0 ? 0.78 : PI + 0.07, to: side > 0 ? PI - 0.07 : TAU - 0.78, nu: 18, nv: 8, belt: 0.09,
    radius: (v, a) => [lerp(0.146, 0.225, max(v, 0) ** 0.8), lerp(0.121, 0.2, max(v, 0) ** 0.8)], folds: (a, v) => (0.013 * sin(a * 8 + 0.6) + 0.007 * sin(a * 15 + 2)) * smooth(0.05, 0.8, v),
    hem: a => 0.09 * noise(a * 2.4, side * 3, 1) + 0.055 * abs(noise(a * 9, 2, 5)) - 0.03,
    look: (u, v, s, a) => {
      const p = [sin(a) * 0.2, 1.08 - v * 0.5, cos(a) * 0.2], t = INDIGO.tone(...p), lace = side > 0 ? smooth(0.955, 0.985, u) : smooth(0.045, 0.015, u), c = s ? WINE.c.map(q => q * 0.7) : INDIGO.c.map((q, i) => q * t[i]);
      return { c: lace > 0.5 && !s ? GOLD.c.map((q, i) => q * GOLD.tone(...p)[i]) : c, metal: lace > 0.5 && !s ? 1 : 0, rough: lace > 0.5 ? 0.4 : 0.86, ao: s ? 0.35 : 0.68 + 0.32 * smooth(-0.8, 0.6, sin(a * 8 + 0.6)), lay: lace > 0.5 && !s ? LAY.gilt : s ? LAY.velvet : LAY.cloth, scl: s ? 7 : 17 };
    },
  }), far = [];
  for (const s of [0, 1]) for (let j = 0; j < 8; j += 4) for (let i = 0; i < 18; i += 3) {
    const o = s * 19 * 9, a = o + j * 19 + i, b = a + 3, c = b + 4 * 19, d = a + 4 * 19;
    far.push(...(s ? [a, c, b, a, d, c] : [a, b, c, a, c, d]));
  }
  m.idx2 = Uint32Array.from(far);
  return m;
};

// ───── the head
const EYE = 0.033, EYES = [1, -1].map(s => [s * 0.0615, 1.982, 0.05]), GAZE = [1, -1].map(s => V.norm([s * 0.62, 0.03, 0.78]));
const SUCKER = { c: [0.72, 0.62, 0.55], rough: 0.3, soft: 0.8, lay: LAY.skin, scl: 9 };
// one arm of the face: tapering, banded finely, pale and suckered along the side `under` points to
function whisker(pts, r, bone, under, o = {}) {
  const n = o.n || 16, paint = live(headS, { tone: (x, y, z) => {
    const l = o.across ? abs(x) : y, k = part(l / 0.021 + 0.2 * noise(x * 30, y * 30, z * 30, 2)), c = band(k * 0.9 + 0.02), f = 1 + 0.4 * noise(x * 90, y * 90, z * 90, 7);
    return [0, 1, 2].map(i => lerp(DARK[i] * 1.25 * f, PALE[i], c));
  }, live: null, rough: 0.28 }), out = [rope(pts, r, { n, k: o.k || 0.01, paint, bone })], P = i => {
    // along the curve
    const m = pts.length - 1, u = i * m, k = min(floor(u), m - 1), t = u - k, q = j => pts[clamp(j, 0, m)];
    return [0, 1, 2].map(a => 0.5 * (2 * q(k)[a] + (q(k + 1)[a] - q(k - 1)[a]) * t + (2 * q(k - 1)[a] - 5 * q(k)[a] + 4 * q(k + 1)[a] - q(k + 2)[a]) * t * t + (3 * q(k)[a] - q(k - 1)[a] - 3 * q(k + 1)[a] + q(k + 2)[a]) * t * t * t));
  }, rad = t => {
    const u = clamp(t) * (r.length - 1), i = min(floor(u), r.length - 2);
    return lerp(r[i], r[i + 1], u - i);
  };
  const N = o.cups || 9;
  for (let i = 0; i < N; i++) {
    const t = 0.16 + 0.74 * (i / (N - 1)) ** 0.9, p = P(t), d = V.norm(V.sub(P(min(1, t + 0.02)), P(max(0, t - 0.02)))), u = V.norm(V.sub(under, V.mul(d, V.dot(under, d)))), w = V.cross(d, u), R = rad(t);
    out.push(ball(V.mad(V.mad(p, u, R * 0.72), w, (i & 1 ? 1 : -1) * R * 0.42), [R * 0.44, R * 0.36, R * 0.44], { to: u, k: 0.0012, paint: SUCKER, bone }));
  }
  return out;
}
function head() {
  const S = [], skin = live(headS, { rough: 0.32 }), at = (b, k = 0.012, o = {}) => ({ paint: skin, bone: b, k, ...o });
  // folds of loose skin, and warts that stand up when he is cross
  const wart = (x, y, z) => 0.0022 * smooth(0.45, 0.8, noise(x * 62, y * 62, z * 62, 12)) + 0.0011 * noise(x * 120, y * 120, z * 120, 3) + 0.0014 * sin((y * 1.2 - abs(x) * 0.5) * 300 + 4 * noise(x * 30, y * 30, z * 30)) * smooth(2.03, 1.97, y);
  const lids = EYES.flatMap((c, i) => {
    const g = GAZE[i], s = i ? -1 : 1, side = V.norm(V.cross([0, 1, 0], g)), up = V.cross(g, side), lid = (top, lean, open) => field([...c, 0.05], (x, y, z) => {
      const p = V.sub([x, y, z], c), a = V.dot(p, side), b = V.dot(p, up) * top, e = V.dot(p, g), r = V.len(p);
      return max(abs(r - EYE - 0.0022) - 0.0036, (open + lean * a * s - b * 0.93 + e * 0.12 + 6 * a * a * (top > 0 ? 0.8 : 0.5)) * 0.9, -e - 0.018);
    }, at(5, 0.005, { bump: (x, y, z) => 0.0009 * sin(V.dot(V.sub([x, y, z], c), up) * 900), amp: 0.002 }));
    return [ball(V.mad(c, g, -0.014), 0.0375, at(5, 0.02)), lid(1, -0.26, 0.0085), lid(-1, 0.1, 0.0185)];
  });
  const list = [
    // the dome, smooth where a hat has sat on it for a lifetime
    ball([0, 2.012, -0.022], [0.078, 0.094, 0.1], at(5, 0.01, { bump: (x, y, z) => wart(x, y, z) * smooth(2.09, 2.04, y), amp: 0.004 })),
    ball([0, 1.952, 0.022], [0.063, 0.062, 0.071], at(5, 0.035, { bump: wart, amp: 0.004 })),
    // cheeks, and a brow that has never been impressed
    ...[1, -1].map(s => ball([s * 0.05, 1.935, 0.045], [0.026, 0.021, 0.031], at(5, 0.022, { bump: wart, amp: 0.004 }))),
    ...[1, -1].map(s => rope([[s * 0.012, 2.012, 0.078], [s * 0.047, 2.026, 0.075], [s * 0.083, 2.021, 0.046], [s * 0.097, 2.0, 0.012]], [0.0085, 0.0115, 0.0115, 0.006], at(5, 0.012, { bump: wart, amp: 0.004 }))),
    ...[1, -1].map(s => cut(ball(EYES[s > 0 ? 0 : 1], EYE + 0.0015), { k: 0.003, paint: { c: [0.06, 0.02, 0.03], rough: 0.25, lay: LAY.flesh, scl: 8 }, bone: 5 })),
    lids,
    // where a nose would be the arms begin
    limb([0, 2.0, 0.074], [0, 1.94, 0.104], [[0, 0.012, 0.012], [0.6, 0.017, 0.019], [1, 0.024, 0.022]], at(5, 0.022, { side: [1, 0, 0], bump: wart, amp: 0.004 })),
    ball([0, 1.922, 0.086], [0.037, 0.027, 0.03], at(5, 0.02)),
    // the neck
    limb([0, 1.74, -0.024], [0, 1.91, -0.008], [[0, 0.046, 0.049], [0.5, 0.043, 0.047], [1, 0.053, 0.06]], { paint: skin, k: 0.025, bone: [[4, 0.2], [5, 0.9]], bump: (x, y, z) => 0.002 * Math.pow(abs(sin(atan2(x, z) * 5)), 5), amp: 0.004 }),
    // the beak, for whoever opens the arms to look
    limb([0, 1.921, 0.098], [0, 1.903, 0.12], [[0, 0.013, 0.013], [0.6, 0.009, 0.011], [1, 0.002, 0.002]], { paint: { c: [0.13, 0.07, 0.045], rough: 0.25, lay: LAY.ivory, scl: 10 }, k: 0.003, bone: 5 }),
    // the moustache, waxed
    [1, -1].map(s => {
      const f = p => [p[0] * s, p[1], p[2]], b = s > 0 ? 50 : 53;
      return [
        whisker([f([0.01, 1.935, 0.096]), f([0.03, 1.934, 0.115]), f([0.071, 1.925, 0.124]), f([0.118, 1.936, 0.106]), f([0.15, 1.968, 0.082]), f([0.147, 1.998, 0.07]), f([0.127, 2.0, 0.074])], [0.0125, 0.0145, 0.0128, 0.0095, 0.0066, 0.0046, 0.0022], [[5, 0], [b, 0.12], [b + 1, 0.42], [b + 2, 0.68]], [0, -1, 0.35], { across: true, n: 22, cups: 11, k: 0.008 }),
        whisker([f([0.02, 1.925, 0.094]), f([0.05, 1.908, 0.107]), f([0.088, 1.895, 0.1]), f([0.12, 1.898, 0.08]), f([0.135, 1.918, 0.064])], [0.0115, 0.0112, 0.0085, 0.006, 0.002], [[5, 0], [b, 0.2], [b + 1, 0.62], [b + 2, 1.05]], [0, -1, 0.3], { across: true, n: 14, cups: 8, k: 0.007 }),
      ];
    }),
    // the beard, brought to a point
    [1, -1].map(s => {
      const f = p => [p[0] * s, p[1], p[2]], b = s > 0 ? 56 : 59;
      return [
        whisker([f([0.011, 1.914, 0.097]), f([0.014, 1.875, 0.115]), f([0.0145, 1.825, 0.12]), f([0.011, 1.77, 0.108]), f([0.0055, 1.715, 0.103]), f([0.004, 1.685, 0.116])], [0.0125, 0.0135, 0.0118, 0.009, 0.0058, 0.002], [[5, 0], [b, 0.16], [b + 1, 0.45], [b + 2, 0.76]], [0, 0, 1], { n: 18, cups: 10, k: 0.005 }),
        whisker([f([0.028, 1.912, 0.082]), f([0.034, 1.872, 0.092]), f([0.03, 1.825, 0.1]), f([0.021, 1.785, 0.096])], [0.0115, 0.0112, 0.0082, 0.0025], [[5, 0], [b, 0.3], [b + 1, 0.8]], [0.6 * s, 0, 1], { n: 12, cups: 6, k: 0.005 }),
      ];
    }),
    // the last curls of a powdered wig, stiff with salt
    ...[1, -1].flatMap(s => [[1.965, -0.022, 0.0165], [1.93, -0.026, 0.0155]].map(([y, z, r], i) => limb([s * (0.092 - 0.004 * i), y + 0.006, z - 0.043], [s * (0.09 - 0.004 * i), y - 0.004, z + 0.043], [[0, r * 0.8, r * 0.8], [0.25, r, r], [0.75, r, r], [1, r * 0.82, r * 0.82]], { paint: { c: [0.95, 0.92, 0.86], rough: 0.9, soft: 0.3, lay: LAY.cloth, scl: 22, tone: stain(0.3, 26, 4) }, k: 0.004, bone: 5, bump: (x, q, u) => 0.0016 * sin((atan2(q - y, abs(x) - 0.09) + u * 24) * 9), amp: 0.002 }))),
  ];
  return [make(new Group(list, { k: 0.004 }), { h: 0.0037, tris: 6000, tris2: 800, name: 'the head', touch: count(S) }), S];
}
// eyes are worth triangles of their own: the pupil is a W, or an M if he is hanging upside down
function eyes() {
  const out = EYES.map((c, i) => {
    const g = GAZE[i], side = V.norm(V.cross([0, 1, 0], g)), up = V.cross(g, side), tone = (x, y, z) => {
      const p = V.sub([x, y, z], c), a = V.dot(p, side) / EYE, b = V.dot(p, up) / EYE, u = a / 0.62, r = hypot(a, b * 1.12);
      const mid = 0.17 * (abs(2 * abs(u) - 1) - 0.5) * -1.5 + 0.02, d = abs(b + mid * 0.95) - lerp(0.105, 0.075, abs(u)), pupil = smooth(0.035, -0.015, max(d, abs(u) - 1));
      const spoke = 0.75 + 0.5 * abs(noise(atan2(a, b) * 9, r * 3, i, 3)), iris = smooth(0.8, 0.72, r), ring_ = smooth(0.06, 0, abs(r - 0.76)), halo = smooth(0.2, 0.02, max(d, abs(u) - 1));
      const I = [0.74, 0.56, 0.24].map((q, k) => lerp(q * spoke, [0.95, 0.86, 0.6][k], halo * 0.6)), W = [0.5, 0.46, 0.42];
      return I.map((q, k) => lerp(lerp(lerp(W[k], q, iris), 0.05, ring_ * 0.85), 0.004, pupil));
    };
    return ball(c, EYE, { paint: { c: [1, 1, 1], rough: 0.05, soft: 0.25, lay: LAY.glass, scl: 5, tone, glow: (x, y, z) => 0.55 * smooth(0.2, 0.4, tone(x, y, z)[0]) }, bone: 5, k: 0.001 });
  });
  return out.map((e, i) => make(new Group([e]), { h: 0.0021, tris: 440, tris2: 50, ao: 0, name: 'an eye', hue: 6, touch: v => {
    const k = 0.4 + 0.6 * smooth(0.024, -0.002, V.dot(V.sub(v.p, EYES[i]), [0, 1, 0])); // under the lid it is dark
    v.ao = k;
  } }));
}

// ───── the hat, on a bone of its own because it comes off
const FELT = { c: [0.075, 0.07, 0.095], rough: 0.92, lay: LAY.velvet, scl: 5, tone: (x, y, z) => stain(0.7, 9, 7)(x, y, z) * lerp(1, 1.8, smooth(0.25, 0.6, fbm(x * 15, y * 15, z * 15, 4, 8))) };
function hat() {
  const c = [0, 2.062, -0.03], tilt = V.norm([-0.07, 1, 0.03]), F = [V.norm(V.cross(tilt, [0, 0, 1])), tilt];
  F[2] = V.cross(F[0], F[1]);
  const corner = a => (0.5 + 0.5 * cos(3 * a)) ** 1.35, brim = (a, t) => {
    // out to a point at the front and at both sides of the back, folded up against the crown between
    const k = corner(a), w = 0.0035 * sin(a * 7 + 1) + 0.004 * sin(a * 11 + 3);
    return [0.09 + t * lerp(0.03, a > -1 && a < 1 ? 0.118 : 0.106, k) + 0.012 * t * t, t ** 1.25 * lerp(0.088, 0.03, k) - 0.012 * t * (1 - t) * k + w * t];
  }, world = (a, t, d = 0) => {
    const [r, y] = brim(a, t);
    return [0, 1, 2].map(i => c[i] + F[0][i] * sin(a) * (r + d) + F[1][i] * y + F[2][i] * cos(a) * (r + d) * 1.1);
  };
  const S = [], rim = Array.from({ length: 49 }, (_, i) => world((i / 48) * TAU - PI, 0.985)), torn = a => 0.03 * smooth(0.1, 0, abs(a + 1.32)) + 0.02 * smooth(0.06, 0, abs(a - 2.62));
  const list = [
    // the end of the braid that has come off it
    rope([rim[12], rim[13], V.add(rim[13], [-0.012, -0.03, 0.006]), V.add(rim[13], [-0.004, -0.058, 0.012])], 0.0046, { n: 6, k: 0.002, paint: GOLD, bone: HAT }),
    // cockade, pearl, and a sea pen for a feather
    ...(() => {
      const a = 0.82, p = world(a, 0.66, 0.012), n = V.norm(V.add(V.mul(F[0], sin(a)), V.mul(F[2], cos(a)))), side = V.norm(V.cross([0, 1, 0], n)), up = V.cross(n, side), out = [];
      const ruff = (r, col, d) => field([...V.mad(p, n, d), r + 0.01], (x, y, z) => {
        const q = V.sub([x, y, z], V.mad(p, n, d)), X = V.dot(q, side), Y = V.dot(q, up), Z = V.dot(q, n), R = hypot(X, Y), A = atan2(X, Y);
        return max(R - r * (1 + 0.06 * sin(A * 12)), abs(Z - 0.003 * cos(A * 12) * smooth(0, r, R)) - 0.0035) * 0.7;
      }, { paint: { c: col, rough: 0.7, lay: LAY.cloth, scl: 12, tone: stain(0.4, 20, 5) }, k: 0.0015, bone: HAT });
      out.push(ruff(0.032, [0.6, 0.56, 0.48], 0.002), ruff(0.021, [0.32, 0.06, 0.08], 0.0075), ball(V.mad(p, n, 0.013), [0.008, 0.008, 0.006], { to: up, side, paint: PEARL, k: 0.001, bone: HAT }));
      const Q = [V.mad(p, n, 0.004), V.add(p, [0.026, 0.062, -0.028]), V.add(p, [0.044, 0.102, -0.092]), V.add(p, [0.05, 0.103, -0.172]), V.add(p, [0.046, 0.066, -0.236])], pen = { c: [0.66, 0.53, 0.5], rough: 0.6, soft: 0.7, lay: LAY.reef, scl: 14, tone: stain(0.4, 30, 3) };
      out.push(rope(Q, [0.0052, 0.0046, 0.004, 0.003, 0.0016], { n: 14, k: 0.002, paint: pen, bone: HAT }));
      const P = t => {
        const u = t * 4, k = min(3, floor(u)), f = u - k, q = j => Q[clamp(j, 0, 4)];
        return [0, 1, 2].map(e => 0.5 * (2 * q(k)[e] + (q(k + 1)[e] - q(k - 1)[e]) * f + (2 * q(k - 1)[e] - 5 * q(k)[e] + 4 * q(k + 1)[e] - q(k + 2)[e]) * f * f + (3 * q(k)[e] - q(k - 1)[e] - 3 * q(k + 1)[e] + q(k + 2)[e]) * f * f * f));
      };
      for (let i = 0; i < 17; i++) for (const w of [1, -1]) {
        const t = 0.14 + 0.84 * (i / 16), q = P(t), d = V.norm(V.sub(P(min(1, t + 0.03)), P(max(0, t - 0.03)))), s = V.norm(V.cross(d, [1, 0.2, 0])), l = 0.047 * sin(PI * (0.16 + 0.8 * t)) ** 0.7 * (0.85 + 0.3 * hash(i, w + 2, 6)), e = V.add(q, V.add(V.mul(s, w * l), V.mul(d, l * 0.75)));
        out.push(rope([q, V.add(V.lerp(q, e, 0.55), V.mul(d, -l * 0.1)), e], [0.0026, 0.0046, 0.0022], { n: 3, k: 0.0015, paint: pen, bone: HAT }));
      }
      return out;
    })(),
    barnacles(8, (i, q) => {
      const a = -0.75 - 0.7 * q(1), t = 0.25 + 0.6 * q(2), n = V.norm(V.add(V.mul(F[0], sin(a)), V.mul(F[2], cos(a))));
      return [world(a, t, 0.004), n, HAT];
    }, { r: 0.0085, seed: 12 }),
  ];
  // felt: a crown, and a brim with gold lace round it, torn in two places
  const T = [0, 0.24, 0.5, 0.74, 0.895, 1], step_ = v => {
    const i = min(T.length - 2, floor(v * (T.length - 1)));
    return lerp(T[i], T[i + 1], v * (T.length - 1) - i);
  }, flap = (u, v) => world(PI - u * TAU, step_(v) * (1 - torn(PI - u * TAU) * 6)), dome = (u, v) => {
    const a = PI - u * TAU, w = (v / 0.8) * 1.5707, r = (v < 0.8 ? 0.0925 * sin(max(w, 0.02)) : 0.0925) * (1 + 0.02 * sin(a * 2 + 1)), y = (v < 0.8 ? 0.024 + 0.062 * cos(w) - 0.01 * smooth(0.5, 0, v) : lerp(0.024, -0.006, (v - 0.8) / 0.2)) + 0.004 * sin(a * 3 + v * 4) * smooth(0, 0.4, v);
    return [0, 1, 2].map(i => c[i] + F[0][i] * sin(a) * r + F[1][i] * y + F[2][i] * cos(a) * r * 1.1);
  }, felt = (p, k) => FELT.c.map(q => clamp(q * k * FELT.tone(...p)));
  const brim_ = thinner(64, T.length - 1, flap, (u, v, side) => {
    const p = flap(u, v), lace = v > 0.8, g = GOLD.tone(...p);
    return { c: lace ? GOLD.c.map((q, i) => q * g[i]) : felt(p, side ? 1.15 : 0.9), metal: lace ? 1 : 0, rough: lace ? 0.36 : 0.92, ao: side ? 0.75 : lerp(0.45, 1, smooth(0, 0.8, v)), lay: lace ? LAY.gilt : FELT.lay, scl: lace ? 10 : 5, bones: [[HAT, 1]] };
  }, 0.006), crown = thinner(28, 7, dome, (u, v, side) => ({ c: felt(dome(u, v), side ? 0.6 : 1), rough: 0.92, ao: side ? 0.4 : lerp(1, 0.5, smooth(0.75, 1, v)), lay: FELT.lay, scl: 5, bones: [[HAT, 1]] }), 0.005);
  // gold piping on the edge
  const piping = (u, v) => {
    const a = PI - u * TAU, q = V.sub(flap(u - 0.004, 1), flap(u + 0.004, 1)), out = V.norm(V.sub(flap(u, 1), flap(u, 0.9))), n = V.norm(V.cross(q, out)), w = v * TAU, r = 0.0052 * (1 + 0.18 * sin(a * 90));
    return V.add(V.mad(flap(u, 1), n, -0.003), V.add(V.mul(out, r * cos(w)), V.mul(n, r * sin(w))));
  }, braid = thinner(96, 4, piping, (u, v) => {
    const p = piping(u, v), g = GOLD.tone(...p);
    return { c: GOLD.c.map((q, i) => clamp(q * g[i] * 1.25)), metal: 1, rough: 0.33, lay: LAY.gilt, scl: 12, bones: [[HAT, 1]] };
  });
  const m = make(new Group(list, { k: 0.004 }), { h: 0.0042, tris: 1250, tris2: 200, name: 'the trimmings of the hat', touch: count(S) });
  return [m, S, brim_, crown, braid];
}

// ───── the sword: a cuttlebone ground to an edge, a shell for a guard
const GRIP = [-0.723, 1.01, 0.024], zed = d => [GRIP[0], GRIP[1], GRIP[2] + d], POINT = 1.05;
const bladeS = (x, y, z) => 22.3 + (z - GRIP[2] - 0.08) / 0.088;
function sword() {
  const S = [], skin = live(armS), wide = z => 0.0135 * (1 - 0.32 * smooth(0.1, 0.8, z)) * sqrt(clamp((POINT - z) / 0.13)) + 0.0008, deep = z => 0.0052 * (1 - 0.35 * smooth(0.1, 0.9, z)) * sqrt(clamp((POINT - z) / 0.1)) + 0.0006;
  const blade = { c: [1, 1, 1], rough: 0.3, soft: 0.55, lay: LAY.nacre, scl: 3.2, live: bladeS, tone: (x, y, z) => {
    // it grew in layers, and the layers show as arrowheads; the edges are ground white
    const u = z - GRIP[2], h = abs(y - GRIP[1]) / wide(u), l = part((u - h * 0.02) * 88 + 0.3 * noise(x * 60, y * 60, z * 40)), k = 0.82 + 0.2 * smooth(0, 0.5, l) * smooth(1, 0.75, l), core = smooth(0.42, 0.18, h);
    return [lerp(0.8, 0.62, core) * k, lerp(0.77, 0.6, core) * k, lerp(0.69, 0.66, core) * k];
  } };
  const steel = { ...SILVER, c: [0.42, 0.41, 0.39] };
  const list = [
    fist(-1, GRIP, [-0.645, 1.1, 0.01], { bone: 13, paint: skin, r: 0.0118, grip: 0.0145, nails: { c: [0.16, 0.09, 0.08], rough: 0.25, lay: LAY.ivory, scl: 9 } }),
    // cups on the finger ends
    bar(zed(-0.075), zed(0.06), 0.0135, 0.0125, { paint: M.leather, bone: 13, k: 0.002, bump: (x, y, z) => 0.0013 * sin((z * 1 + atan2(x - GRIP[0], y - GRIP[1]) * 0.0022) * 620), amp: 0.002 }),
    ball(zed(-0.099), 0.0195, { paint: PEARL, bone: 13, k: 0.002 }), drum(zed(-0.078), 0.0155, 0.004, 0.002, { to: [0, 0, 1], paint: GOLD, bone: 13, k: 0.002 }), drum(zed(-0.118), 0.006, 0.003, 0.001, { to: [0, 0, 1], paint: GOLD, bone: 13, k: 0.002 }),
    // a scallop
    field([...zed(0.055), 0.085], (x, y, z) => {
      const X = x - GRIP[0], Y = y - GRIP[1] + 0.012, Z = z - GRIP[2] - 0.062, r = hypot(X, Y), a = atan2(X, -Y), R = 0.062 * (1 - 0.14 * smooth(2.0, 3.0, abs(a))) + 0.0022 * cos(a * 17), bowl = Z + r * r * 6.2 - 0.0012 * cos(a * 17) * smooth(0.012, 0.05, r);
      return max(abs(bowl) - 0.0032, r - R) * 0.72;
    }, { paint: { c: [0.62, 0.5, 0.47], rough: 0.32, soft: 0.5, lay: LAY.nacre, scl: 4, tone: (x, y) => 0.7 + 0.45 * part(hypot(x - GRIP[0], y - GRIP[1] + 0.012) * 74) }, bone: 13, k: 0.002 }),
    // quillon, knuckle bow
    rope([V.add(zed(0.05), [0, 0.012, 0]), V.add(zed(0.046), [0, 0.045, 0]), V.add(zed(0.036), [0, 0.062, 0]), V.add(zed(0.024), [0, 0.062, 0])], [0.0058, 0.0048, 0.0052, 0.0066], { n: 7, k: 0.003, paint: GOLD, bone: 13 }),
    rope([V.add(zed(0.05), [0, -0.012, 0]), V.add(zed(0.03), [0.006, -0.048, 0]), V.add(zed(-0.018), [0.008, -0.058, 0]), V.add(zed(-0.062), [0.004, -0.044, 0]), V.add(zed(-0.085), [0, -0.012, 0])], [0.0055, 0.0048, 0.0062, 0.0048, 0.005], { n: 14, k: 0.003, paint: GOLD, bone: 13 }),
    drum(zed(0.072), 0.0165, 0.01, 0.003, { to: [0, 0, 1], paint: GOLD, bone: 13, k: 0.003 }),
    // the blade stands on edge: wide along y
    field([...zed(0.56), 0.52], (x, y, z) => {
      const u = z - GRIP[2], w = wide(clamp(u, 0.07, POINT)), d = deep(clamp(u, 0.07, POINT)), X = abs(x - GRIP[0]), Y = abs(y - GRIP[1]), rib = 0.0012 * smooth(0.004, 0.001, Y);
      return max((X / d + Y / w - 1) * d * 0.8 - rib, u - POINT, 0.07 - u);
    }, { paint: blade, bone: 13, k: 0.0015 }),
    // a knot of ribbon that was a present
    ...[[0.012, -0.05, 0.03], [-0.014, -0.062, 0.02]].map((d, i) => limb(V.add(zed(-0.088), [0, -0.012, 0]), V.add(zed(-0.092), [d[0] * 2, d[1] * 1.7, -d[2]]), [[0, 0.004, 0.003], [0.5, 0.0095, 0.0024], [1, 0.0085, 0.002]], { paint: WINE, k: 0.003, bone: 13 })),
  ];
  return [make(new Group(list, { k: 0.004 }), { h: 0.0036, tris: 3000, tris2: 460, name: 'the hand and the sword', touch: count(S) }), S];
}
// ───── what he keeps behind his back
function feeler() {
  const S = [], tenS = (x, y, z) => FROM + 11.4 + V.dot(V.sub([x, y, z], HAND), OUT) / 0.058 + wob(x, y, z, 0.2), palm = V.norm([-0.756, -0.654, 0]), w = V.cross(OUT, palm), B = [[9, 0], [62, 0.1], [63, 0.28], [64, 0.46], [65, 0.64], [66, 0.82]], P = [0, 0.09, 0.18, 0.27, 0.36, 0.45, 0.5].map((d, i) => V.mad(reach(d), palm, -0.004 * sin(i * 1.3)));
  const list = [rope(P, [0.025, 0.0175, 0.0145, 0.014, 0.016, 0.018, 0.004], { n: 22, k: 0.004, paint: live(tenS), bone: B, bump: (x, y, z) => 0.0011 * noise(x * 60, y * 60, z * 60, 2), amp: 0.002 }),
    // the club: a leaf of muscle with cups on it
    limb(reach(0.335), reach(0.51), [[0, 0.012, 0.012], [0.4, 0.029, 0.0125], [0.75, 0.024, 0.0105], [1, 0.004, 0.004]], { side: w, k: 0.012, paint: live(tenS), bone: [[64, -0.4], [65, 0.14], [66, 0.66]] })];
  for (let i = 0; i < 9; i++) for (const q of [-1, 1]) {
    const t = i / 8, d = 0.35 + 0.135 * t, r = 0.0072 * sin(PI * (0.2 + 0.66 * t)), c = V.mad(V.mad(reach(d), palm, 0.0088 * sin(PI * (0.25 + 0.6 * t)) + 0.0015), w, q * (0.0125 * sin(PI * (0.12 + 0.76 * t)) + 0.001));
    list.push(ball(c, [r, r * 0.8, r], { to: palm, k: 0.0015, paint: SUCKER, bone: d < 0.4 ? 65 : 66 }), cut(ball(V.mad(c, palm, r * 0.8), r * 0.52), { k: 0.0012, paint: { c: [0.3, 0.12, 0.1], rough: 0.3, lay: LAY.flesh, scl: 8 }, bone: d < 0.4 ? 65 : 66 }));
  }
  return [make(new Group(list, { k: 0.004 }), { h: 0.0042, tris: 1500, tris2: 240, name: 'the other hand', touch: count(S) }), S];
}

function rig() {
  const B = BODY.map(b => b.slice());
  STRIP.forEach(b => chain(B, 3, JOINT.map(v => drape(b, v, true))));
  WHISK.forEach(w => chain(B, 5, w));
  chain(B, 9, [0.05, 0.14, 0.23, 0.32, 0.41].map(reach));
  B.push([0, 2.062, -0.03, 5]);
  if (B.length !== HAT + 1) throw new Error(`${B.length} bones`);
  return B;
}
// from far away nobody sees a button or a fold: there he is another, simpler shape. near: the mesh it stands in for
function afar(near, list, h, tris, name) {
  const m = make(new Group(list, { k: 0.008 }), { h, tris, tris2: tris, name });
  near.idx2 = new Uint32Array(0);
  m.idx2 = m.idx;
  m.idx = new Uint32Array(0);
  return m;
}
const farBody = () => {
  const arm = live(armS), fat = FORM.map(([t, x, z]) => [t, x + 0.017, z + 0.017]), dress = { ...INDIGO, tone: (x, y, z) => {
    const open = abs(atan2(x, z * 1.22)) < edge(y) && z > 0, k = open ? SATIN.c.map((q, i) => q / INDIGO.c[i]) : [1, 1, 1], t = INDIGO.tone(x, y, z);
    return open ? k : t;
  } };
  return [
    leg(1).flat(9).slice(0, 1), leg(-1).flat(9).slice(0, 1),
    ...[1, -1].flatMap(s => [
      limb([s * 0.125, 0.55, 0.028], [s * 0.135, 0.1, -0.036], [[0, 0.054, 0.058], [0.3, 0.05, 0.057], [0.75, 0.036, 0.039], [1, 0.033, 0.038]], { k: 0.01, paint: { c: [0.72, 0.68, 0.6], rough: 0.7, lay: LAY.cloth, scl: 20 }, bone: s > 0 ? 15 : 19 }),
      limb([s * 0.135, 0.05, -0.08], [s * 0.147, 0.03, 0.18], [[0, 0.034, 0.045], [0.5, 0.036, 0.034], [1, 0.016, 0.02]], { side: [1, 0, 0], k: 0.02, paint: SHOE, bone: [[s > 0 ? 16 : 20, 0.5], [s > 0 ? 17 : 21, 0.85]] }),
    ]),
    limb(LOW, TOP, fat, { paint: dress, k: 0.03, bone: trunk }),
    limb([0, 1.64, -0.018], [0, 1.82, -0.02], [[0, 0.084, 0.084], [0.4, 0.072, 0.075], [1, 0.055, 0.06]], { paint: LINEN, k: 0.02, bone: [[3, 0], [4, 0.6]] }),
    box([0, 1.6, 0.1], [0.055, 0.12, 0.018], 0.012, { paint: LINEN, k: 0.02, bone: 3 }),
    limb([-0.155, 1.63, -0.02], [-0.42, 1.36, -0.03], [[0, 0.06, 0.062], [0.4, 0.055, 0.059], [1, 0.039, 0.042]], { paint: arm, k: 0.02, bone: [[10, 0], [11, 0.24], [11, 0.85], [12, 1.15]] }),
    limb([-0.42, 1.36, -0.03], [-0.652, 1.092, 0.011], [[0, 0.039, 0.042], [0.26, 0.045, 0.047], [1, 0.024, 0.03]], { paint: arm, k: 0.018, bone: [[12, 0], [12, 0.8], [13, 1.08]] }),
    ball([-0.19, 1.67, -0.018], [0.066, 0.034, 0.06], { paint: GOLD, k: 0.01, bone: 10 }),
    limb([0.13, 1.62, -0.018], [0.42, 1.36, -0.03], [[0, 0.07, 0.073], [0.5, 0.058, 0.061], [1, 0.05, 0.052]], { paint: INDIGO, k: 0.04, bone: [[6, 0], [7, 0.28], [7, 0.85], [8, 1.15]] }),
    limb([0.42, 1.36, -0.03], [0.62, 1.13, 0.005], [[0, 0.05, 0.053], [0.5, 0.052, 0.055], [0.7, 0.066, 0.07], [0.95, 0.052, 0.055], [1, 0.03, 0.03]], { paint: INDIGO, k: 0.022, bone: 8 }),
  ].flat(9);
}, farHat = () => {
  // one bowl and three points
  const c = [0, 2.062, -0.03];
  return [
    limb([0, 2.055, -0.03], [0, 2.145, -0.036], [[0, 0.1, 0.11], [0.7, 0.088, 0.096], [1, 0.045, 0.05]], { paint: FELT, k: 0.01, bone: HAT }),
    field([c[0], c[1] + 0.03, c[2], 0.25], (x, y, z) => {
      const X = x - c[0], Z = (z - c[2]) / 1.1, r = hypot(X, Z), a = atan2(X, Z), k = (0.5 + 0.5 * cos(3 * a)) ** 1.35, t = clamp((r - 0.09) / lerp(0.04, 0.12, k));
      return max(abs(y - c[1] - t * lerp(0.085, 0.03, k)) - 0.012, r - 0.09 - lerp(0.038, 0.12, k)) * 0.6;
    }, { paint: FELT, k: 0.01, bone: HAT }),
    rope([[0.12, 2.12, 0.07], [0.15, 2.21, 0.03], [0.17, 2.22, -0.07], [0.16, 2.18, -0.15]], [0.02, 0.026, 0.026, 0.012], { n: 5, k: 0.01, paint: { c: [0.66, 0.53, 0.5], rough: 0.6, lay: LAY.reef, scl: 14 }, bone: HAT }),
  ];
};
export default () => {
  const cape = mantle(), L = [body(), [cape, cape.S], head(), hat(), sword(), feeler()], b = bands(L), E = eyes();
  const m = join(L.map(l => l[0]), afar(L[0][0], farBody(), 0.0125, 1300, 'the body from afar'), afar(L[3][0], farHat(), 0.0095, 260, 'the hat from afar'), tails(1), tails(-1), E, L[3].slice(2), trimmings());
  console.log(`  in all: ${m.idx.length / 3} and ${m.idx2.length / 3} triangles`);
  return { fencer: m, fencerRig: rig(), ...Object.fromEntries(b.map((q, i) => ['fencerBand' + i, q])) };
};
