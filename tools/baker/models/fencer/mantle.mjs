// The mantle: it hangs from his shoulders like a cape, but it grows there. Its hem and both its edges are a fin that never stops moving.
// Made of triangles from the start. b goes round him from the left front by the back (pi) to the right shoulder blade; v from the top of the collar down to
// the edge of the fin
import { cells, ridge } from '../../sdf.mjs';
import { blend } from '../../mesh.mjs';
import { LAY, V, feel, hide, mark, part } from './kit.mjs';
import { clamp, fbm, lerp, noise, smooth } from '../_parts.mjs';
const { sin, cos, abs, max, min, floor, PI, sqrt, exp } = Math;

const B0 = 0.75, B1 = 3.98, FIN = 0.9, LONG = 1.5, STRIPS = 7;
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
export function drape(b, v, plain) {
  let [y, r, s] = line(v);
  const up = smooth(1.25, 2.25, b) * smooth(B1 + 0.18, 3.5, b);
  if (v < 0.1) {
    const t = 1 - v / 0.1;
    y += t * (up * (0.14 + 0.05 * abs(sin(b)) ** 1.5 + (plain ? 0 : 0.006 * sin(b * 17) * t)) - 0.012);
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
export const joints = STRIP.map(b => JOINT.map(v => drape(b, v, true)));
// which bones move a point of it
function pull(b, v) {
  if (v <= JOINT[0]) return [[3, 1]];
  let i = 0;
  while (i < STRIPS - 2 && b > STRIP[i + 1]) i++;
  const w = smooth(0, 1, clamp((b - STRIP[i]) / (STRIP[i + 1] - STRIP[i]))), k = v < JOINT[1] ? 0 : v < JOINT[2] ? 1 : v < JOINT[3] ? 2 : 3, q = k < 3 ? clamp((v - JOINT[k]) / (JOINT[k + 1] - JOINT[k])) : 0, out = [];
  for (const [s, a] of [[i, 1 - w], [i + 1, w]]) for (const [j, c] of [[k, 1 - q], [min(3, k + 1), q]]) if (a * c > 0.004) out.push([22 + s * 4 + j, a * c]);
  return out;
}
// the number of the band at a point of it: they wave, fork a little and run straight along the hem
const bandAt = (b, v) => 1 + ((FIN - v) * LONG) / 0.158 + smooth(0.1, 0.26, v) * smooth(FIN, 0.72, v) * (0.62 * noise(b * 1.5, v * 2.2, 3, 1) + 0.3 * noise(b * 3.4, v * 4, 7, 2));

// metres to the nearer of its two front edges
const rand = (b, p) => min(b - B0, B1 - b) * sqrt(p[0] * p[0] + (p[2] + 0.01) ** 2);

// what is there. side 0 is the outside, 1 the lining; e how far out on the fin of an edge
function look(b, v, e, side) {
  const p = drape(b, v, true), [x, y, z] = p, edge = max(e, smooth(FIN, 1, v)), run = e > 0 ? v * LONG : b * 0.32, fold = sin(b * 13 + 1.1), n = fbm(x * 8, y * 8, z * 8, 3, 9);
  let c, rough, h;
  if (side) {
    // mother-of-pearl over muscle, with vessels that come down from the shoulders and divide
    const along = b * 3.1 + 0.35 * noise(b * 4, v * 7, 1, 4) + 0.1 * noise(b * 13, v * 19, 2, 4), ves = d => {
      const q = abs(part(along * d + 0.5) - 0.5) / d;
      return q;
    }, big = smooth(0.036, 0.012, ves(1) + 0.02 * v), small = smooth(0.016, 0.004, ves(2.7)) * smooth(0.3, 0.55, v), grain = noise(b * 90, v * 11, 3, 6);
    c = [0.62, 0.45, 0.5].map((q, i) => lerp(q * (0.86 + 0.34 * n + 0.12 * grain), [0.27, 0.07, 0.16][i], max(big * 0.62, small * 0.45)));
    rough = 0.3 + 0.1 * grain;
    h = 0.0007 * big + 0.0004 * small + 0.0003 * grain;
  } else {
    const s = bandAt(b, v), q = hide(s, x, y, z);
    c = q.c.map(k => k * (0.84 + 0.34 * n) * lerp(1, 0.8 + 0.2 * smooth(-0.9, 0.4, fold), smooth(0.2, 0.6, v)));
    rough = q.rough;
    h = feel(s, x, y, z) + 0.0005 * noise(b * 70, v * 24, 5, 6);
    // a row of white spots where the fin begins, as on all his kind
    const spot = (along, off) => {
      const u = part(along / 0.034) - 0.5, w = off / 0.034;
      return smooth(0.33, 0.2, sqrt(u * u + w * w) + 0.07 * noise(b * 40, v * 60, 2, 7));
    };
    if (e === 0) {
      const dot = max(spot(run, (v - (FIN - 0.022)) * LONG), v > 0.235 && v < FIN - 0.036 ? spot(v * LONG + 0.017, rand(b, p) - 0.031) : 0);
      c = c.map((k, i) => lerp(k, [0.93, 0.96, 1][i], dot * 0.9));
      h += 0.0009 * dot;
    }
  }
  const lip = smooth(0.035, 0.0, v) * smooth(1.2, 1.7, b);
  if (lip > 0) c = c.map((q, i) => lerp(q, [0.52, 0.4, 0.62][i] * (0.9 + 0.5 * n), lip * 0.85));
  if (edge > 0) {
    // the fin: thin, pale and wet. The fibres that wave it run straight out to the rim, and the rim is dark, with a thread of light in it
    const ray = noise(run * 190, 3, 5, 9) + 0.6 * noise(run * 420, edge * 3, 5, 10), rim = smooth(0.86, 0.96, edge), spot = smooth(0.62, 0.78, noise(run * 60, edge * 7, side * 9, 13));
    const f = [lerp(0.7, 0.5, edge), lerp(0.7, 0.46, edge), lerp(0.8, 0.72, edge)].map((q, i) => lerp(q * (0.88 + 0.3 * n + 0.16 * ray), [0.9, 0.9, 1][i], spot * 0.35) * lerp(1, [0.52, 0.32, 0.62][i], rim)), k = smooth(0, 0.22, edge);
    c = c.map((q, i) => lerp(q, f[i], k));
    rough = lerp(rough, 0.24 + 0.05 * ray, k);
    h = lerp(h, 0.0006 * ray, k);
  }
  // the lit line it grows from
  const root = max(e > 0 ? 0 : exp(-(((v - FIN) / 0.0042) ** 2)), smooth(0.2, 0.3, v) * smooth(FIN + 0.012, FIN, v) * exp(-(((e > 0 ? e * 0.045 : -rand(b, p)) / 0.0056) ** 2)));
  if (root > 0.01) c = c.map((q, i) => lerp(q, [0.5, 0.9, 1][i], root));
  return { c, rough, h };
}
// what stays with the points: shade, light, how deep the light goes in, which fine surface lies over it
function stay(b, v, e, side, pearl) {
  const edge = max(e, smooth(FIN, 1, v)), fold = sin(b * 13 + 1.1);
  return {
    ao: side ? 0.55 * lerp(1, 0.6 + 0.4 * smooth(0.9, -0.5, fold), smooth(0.2, 0.6, v)) : lerp(1, 0.72 + 0.28 * smooth(-0.9, 0.5, fold), smooth(0.2, 0.6, v)),
    glow: !e && (b === B0 || b === B1) && v > 0.2 ? 0.42 * smooth(0.2, 0.36, v) : e > 0 ? 0 : 0.5 * smooth(0.006, 0, abs(v - FIN)),
    soft: edge > 0 ? 0.9 : 0.55,
    lay: (side && edge < 0.2) || (pearl && !e) ? LAY.nacre : LAY.skin,
    scl: edge > 0.2 ? 11 : side ? 3 : pearl ? 2.6 : 6,
  };
}
export default () => {
  // Rows of points follow the bands, five to each, so that where the pearl begins there is an edge to begin at. `pearl` rows and plain ones lie double there
  const nb = 42, SEAM = 0.035, cols = [B0, ...Array.from({ length: nb + 1 }, (_, i) => lerp(B0 + SEAM, B1 - SEAM, i / nb)), B1], find = (b, s) => {
    let lo = 0, hi = FIN;
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2;
      if (bandAt(b, m) > s) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  const top = min(...cols.map(b => bandAt(b, 0))), last = FIN - 0.0072, rows = [{ v: cols.map(() => 0) }];
  for (let n = floor(top); n >= 1; n--)
    for (const [f, pearl] of [[0.8], [0.61], [0.43], [0.43, 1], [0.24, 1], [0.05, 1], [0.05]]) {
      const s = n + f;
      if (s > top - 0.1 || s < 1.2) continue;
      rows.push({ v: cols.map(b => find(b, s)), pearl, f });
    }
  rows.push({ v: cols.map(() => last), pearl: 1, f: 0 }, { v: cols.map(() => last), f: 0 }, { v: cols.map(() => FIN), f: 0 });
  const list = rows.map(({ v, pearl, f }) => {
    const r = cols.map((b, i) => [b, v[i], 0]);
    for (const e of [0.1, 0.5, 1]) {
      r.unshift([B0, v[0], -e]);
      r.push([B1, v[nb + 2], e]);
    }
    return Object.assign(r, { pearl, f });
  }), body = list.length;
  for (const [v, k] of [[FIN + 0.007, 84], [0.945, 84], [1, 140]]) {
    const r = [];
    for (const e of [1, 0.5, 0.1]) r.push([B0, v, -e]);
    for (let i = 0; i <= k; i++) r.push([lerp(B0, B1, i / k), v, 0]);
    for (const e of [0.1, 0.5, 1]) r.push([B1, v, e]);
    list.push(r);
  }
  // one point of either face. e: how far out on the fin of the edge it stands
  const slope = (b, v) => {
    const h = 2e-3;
    return [V.sub(drape(b + h, v), drape(b - h, v)), V.sub(drape(b, min(1, v + h)), drape(b, max(0, v - h)))].map(V.norm);
  }, point = (b, v, e) => {
    const [T, D] = slope(b, v), N = V.norm(V.cross(V.mul(T, -1), D)), a = abs(e), way = e < 0 ? -1 : 1;
    if (!e) return [drape(b, v), N];
    const w = 0.075 * smooth(0.12, 0.3, v) + 0.004, q = v * LONG * 40 + way, r = 0.02 * smooth(0.14, 0.32, v);
    return [V.add(drape(b, v), V.add(V.mul(T, way * w * a), V.mul(N, r * a * sin(q)))), V.norm(V.add(N, V.mul(D, -r * a * 24 * cos(q))))];
  };
  const place = q => q[0] + q[2] * 0.1, m = { pos: [], nrm: [], col: [], mat: [], lay: [], scl: [], bi: [], bw: [], par: [] }, S = [], id = [[], []];
  for (const side of [0, 1])
    list.forEach((r, j) => {
      id[side][j] = r.map(([b, v, e]) => {
        const [p, n] = point(b, v, e), a = abs(e), l = stay(b, v, a, side, r.pearl), thick = lerp(0.0065, 0.004, max(a, smooth(FIN, 1, v))), W = pull(b, v), sum = W.reduce((q, w) => q + w[1], 0);
        m.pos.push(...(side ? V.mad(p, n, -thick) : p));
        m.nrm.push(...V.mul(n, side ? -1 : 1));
        m.col.push(...look(b, v, a, side).c.map(q => clamp(q)), 0.4);
        m.mat.push(l.ao, 0, l.glow, l.soft);
        m.lay.push(l.lay);
        m.scl.push(l.scl);
        m.par.push(b, v, a, side);
        S.push(!side && max(a, smooth(FIN, 1, v)) < 0.3 ? bandAt(b, v) : NaN);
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
  const end_ = list.length - 1, build = (R, keep) => {
    const idx = [], row = (s, j) => list[j].map((q, i) => [id[s][j][i], place(q)]).filter((_, i) => keep(s, j)(i)), end = (s, w) => R[s].map(j => [id[s][j][w ? id[s][j].length - 1 : 0], list[j][w ? list[j].length - 1 : 0][1]]);
    for (const s of [0, 1])
      for (let i = 0; i + 1 < R[s].length; i++) {
        const [a, b] = [R[s][i], R[s][i + 1]];
        if (list[a].pearl !== list[b].pearl && abs(list[a][9][1] - list[b][9][1]) < 1e-6) continue; // the same row twice
        zip(idx, row(s, a), row(s, b), s);
      }
    zip(idx, row(0, 0), row(1, 0), 0);
    zip(idx, row(1, end_), row(0, end_), 0);
    const L = [0, 1].map(w => [end(0, w), end(1, w)].map(l => l.filter((q, i) => !i || q[1] > l[i - 1][1] + 1e-6)));
    zip(idx, L[0][1], L[0][0], 0);
    zip(idx, L[1][0], L[1][1], 0);
    return idx;
  };
  const all = list.map((_, j) => j), ends = j => j === 0 || j >= body - 1, lining = all.filter(j => ends(j) || list[j].f === 0.8 || (list[j].f === 0.24 && list[j].pearl)), every = (k, fine) => (s, j) => {
    const n = list[j].length, q = j >= body ? fine : k[s];
    return i => i < 1 || i === n - 1 || i === 3 || i === n - 4 || (i > 3 && i < n - 4 && (i - 3) % q === 0);
  };
  const nearby = build([all, lining], (s, j) => (s && j > 0 && j < end_ ? every([2, 2], 2)(s, j) : () => true)), far = build([lining, lining], every([4, 7], 6));
  console.log(`  the mantle: ${nearby.length / 3} and ${far.length / 3} triangles, ${m.lay.length} vertices, ${list.length} rows`);
  const out = { pos: Float32Array.from(m.pos), nrm: Float32Array.from(m.nrm), col: Float32Array.from(m.col), mat: Float32Array.from(m.mat), lay: Uint8Array.from(m.lay), scl: Float32Array.from(m.scl), bi: Uint8Array.from(m.bi), bw: Float32Array.from(m.bw), par: m.par, idx: Uint32Array.from(nearby), idx2: Uint32Array.from(far) };
  out.ats = [
    (p, N, t, px, v, k, mesh) => {
      const [b, u, e, side] = [0, 1, 2, 3].map(i => mesh.par[v[0] * 4 + i] * k[0] + mesh.par[v[1] * 4 + i] * k[1] + mesh.par[v[2] * 4 + i] * k[2]), l = look(b, u, e < 0.004 ? 0 : e, side > 0.5 ? 1 : 0);
      t.p = p;
      t.n = N;
      t.c = l.c;
      t.rough = l.rough;
      t.metal = 0;
      t.edge = t.form = 0;
      t.h = l.h;
      blend(t, p, N, v, k, mesh);
      // the slope of what stands out of it, along his girth and down his back
      const [T, D] = slope(b, u), r = max(0.1, V.len([drape(b, u)[0], 0, drape(b, u)[2]])), H = (i, j) => look(b + i / r, clamp(u + j / LONG), e < 0.004 ? 0 : e, side > 0.5 ? 1 : 0).h, x = (H(px, 0) - H(-px, 0)) / (2 * px), y = (H(0, px) - H(0, -px)) / (2 * px);
      t.n = V.norm(V.mad(V.mad(N, T, -x), D, -y));
    },
  ];
  return mark(out, S);
};
export const fine = (p, n) => {
  // the lining is seen less often
  const out = n[0] * p[0] + n[2] * (p[2] + 0.01) > 0;
  return out ? 1 : 0.55;
};
export const mm = 2.6;
