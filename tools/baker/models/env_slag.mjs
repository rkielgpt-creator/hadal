// What the Foundry throws away. A pot of slag sets from the outside in and is tipped before its heart is hard: it lies there in the shape of the pot, with the
// rings of every pour in its sides, and where one has burst its inside still glows. What was thin ran out over the edge and wrinkled into ropes.
import { Group, V, TAU, ball, cells, clamp, cut, fbm, field, hash, lerp, noise, smooth } from '../sdf.mjs';
import { join, make } from '../mesh.mjs';
import { distant } from '../far.mjs';
import { chips, fit } from './_rock.mjs';
const { sin, cos, abs, max, min, atan2, hypot, sqrt, floor, exp } = Math;
const STONE = 0, SLAG = 23;
const GLASS = [0.052, 0.05, 0.062], SCALE = [0.17, 0.142, 0.135], RUST = [0.36, 0.165, 0.075], LIME = [0.46, 0.44, 0.41], RED = [0.42, 0.035, 0.012], HOT = [1, 0.3, 0.05], WHITE = [1, 0.62, 0.2];
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// where it tore as it shrank: 0..1, and how much of that still burns
const tear = (x, y, z, f, s) => {
  const [a, b] = cells(x * f + 0.35 * noise(x * 2.3, y * 2.3, z * 2.3, s + 3), y * f * 0.8, z * f + 0.35 * noise(x * 2.3, y * 2.3, z * 2.3, s + 4), s), open = smooth(-0.22, 0.22, noise(x * 1.3, y * 1.3, z * 1.3, s + 1));
  return smooth(0.03 + 0.13 * open, 0.01, b - a) * smooth(0, 0.25, open);
};
const skin = (s, burn = 1, f = 1.7) => {
  const heat = (x, y, z) => burn * tear(x, y, z, f, s) * smooth(-0.3, 0.1, noise(x * 0.8, y * 0.8, z * 0.8, s + 9)) * smooth(1.9, 0.2, y);
  return {
    c: [1, 1, 1], rough: 0.58, lay: SLAG, scl: 1.1, amp: 0.05,
    bump: (x, y, z) => 0.035 * fbm(x * 2.6, y * 2.6, z * 2.6, 3, s + 11) - 0.05 * tear(x, y, z, f, s),
    glow: heat,
    tone: (x, y, z) => {
      const k = 0.8 + 0.45 * noise(x * 3.1, y * 3.1, z * 3.1, s + 5), a = fbm(x * 1.5, y * 1.5, z * 1.5, 3, s + 21), b = fbm(x * 1.1, y * 2.2, z * 1.1, 3, s + 23);
      const c = mix(mix(mix(GLASS, SCALE, smooth(-0.12, 0.2, a)), RUST, 0.7 * smooth(0.12, 0.42, b)), LIME, 0.28 * smooth(0.2, 0.5, -b));
      return mix(c.map(v => v * k), [1, 0.4, 0.08], clamp(heat(x, y, z) * 1.3));
    },
  };
};

// c: the middle of its open face, u: which way the bottom of the pot lay, R: how wide at the face and at the bottom, H: how deep
class Skull {
  constructor(c, u, R, H, s, o = {}) {
    const y = V.norm(u), x = V.norm(V.cross(y, [0.31, 0.2, 0.93]));
    Object.assign(this, { c, y, x, z: V.cross(x, y), R, H, s, o });
  }
  d(X, Y, Z) {
    const { c, x, y, z, R, H, s } = this, q = [X - c[0], Y - c[1], Z - c[2]], a = V.dot(q, x), t = V.dot(q, y), b = V.dot(q, z), r = hypot(a, b);
    if (r > R[0] + 0.3 || t < -0.3 || t > H + 0.3) return hypot(max(r - R[0], 0), max(-t, t - H, 0)) * 0.9;
    const A = a / (r || 1), B = b / (r || 1), l = t / 0.17 + 0.45 * noise(A * 1.4, B * 1.4, s, 1), k = floor(l), f = l - k;
    // each pour stands a little further out or in than the last, with a seam between them
    const w = lerp(R[0], R[1], clamp(t / H) ** 1.15) + 0.055 * (hash(k, 1, 0, s) - 0.5) + 0.04 * noise(A * 1.9, t * 1.6, B * 1.9, s + 3) - 0.022 * smooth(0.16, 0, min(f, 1 - f));
    // its face sank as it cooled, ring inside ring
    const u = r / R[0], sunk = 0.07 * (1 - u * u) - 0.04 * smooth(0.82, 0.95, u) + 0.02 * sin(r * 30 + 2 * noise(A, B, s, 7)) * smooth(0, 0.2, u), e = r - w + 0.05, g = max(sunk - t, t - H) + 0.05;
    return (hypot(max(e, 0), max(g, 0)) + min(max(e, g), 0) - 0.05) * 0.85;
  }
  // broken open: q a point on the edge of the break, and two directions between which everything has gone
  list(paint) {
    const { c, y, R, H, s, o } = this, mid = V.mad(c, y, H / 2), body = field([...mid, hypot(H / 2, R[0]) + 0.1], (a, b, e) => this.d(a, b, e), { k: 0.05, paint });
    if (!o.gone) return [body];
    const [q, n1, n2] = [o.gone[0], V.norm(o.gone[1]), V.norm(o.gone[2])], deep = (x, y, z) => -this.d(x, y, z) / 0.85;
    const heat = (x, y, z) => smooth(0.05, 0.21, deep(x, y, z) + 0.08 * noise(x * 4, y * 4, z * 4, s + 6));
    const heart = {
      c: [1, 1, 1], rough: 0.32, lay: STONE, scl: 2.2,
      glow: (x, y, z) => 0.8 * heat(x, y, z) ** 1.5,
      tone: (x, y, z) => {
        const d = deep(x, y, z), k = 0.75 + 0.5 * noise(d * 26, s, 0.5) + 0.3 * noise(x * 6, y * 6, z * 6, s + 8), h = heat(x, y, z);
        return mix(mix(mix(GLASS, RED, smooth(0, 0.35, h)), HOT, smooth(0.25, 0.7, h)), WHITE, 0.8 * smooth(0.75, 1, h)).map(v => v * k);
      },
    };
    return new Group([body, cut(field([...q, 1.3], (x, y, z) => {
      const v = [x - q[0], y - q[1], z - q[2]];
      return (max(-V.dot(n1, v), -V.dot(n2, v)) + 0.10 * chips(x, y, z, 0.42, s + 31) + 0.02 * chips(x, y, z, 0.13, s + 37)) * 0.75;
    }, { k: 0.012, paint: heart }))]);
  }
}
// what was thin when it was tipped. path: [[x, y, z], ...] and up: the way its skin faces at each of them, W and T how wide and thick it is (half), at its spring and at its toe
function pour(path, up, W, T, s, burn = 0.8) {
  const n = 12, P = [], N = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * (path.length - 1), k = min(floor(t), path.length - 2), f = t - k, p = L => { const g = j => L[clamp(j, 0, L.length - 1)], [a, b, c, d] = [g(k - 1), g(k), g(k + 1), g(k + 2)]; return a.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)); };
    P.push(p(path));
    N.push(V.norm(p(up)));
  }
  const L = P.reduce((a, p, i) => a + (i ? V.len(V.sub(p, P[i - 1])) : 0), 0), mid = V.mul(P.reduce((a, p) => V.add(a, p)), 1 / P.length), R = max(...P.map(p => V.len(V.sub(p, mid)))) + max(...W);
  const base = skin(s, burn, 2.3);
  // [distance, how far along it, how far to the side]
  const near = (x, y, z) => {
    let best = 1e9, u = 0;
    for (let i = 0; i < n; i++) {
      const a = P[i], b = P[i + 1], e = V.sub(b, a), q = [x - a[0], y - a[1], z - a[2]], t = clamp(V.dot(q, e) / V.dot(e, e)), d = V.sub(q, V.mul(e, t)), l = V.dot(d, d);
      if (l < best) {
        best = l;
        u = (i + t) / n;
      }
    }
    const k = min(n - 1, floor(u * n)), f = u * n - k, c = V.lerp(P[k], P[k + 1], f), m = V.norm(V.lerp(N[k], N[k + 1], f)), q = [x - c[0], y - c[1], z - c[2]], h = V.dot(q, m);
    return [u, sqrt(max(V.dot(q, q) - h * h, 0)), h];
  };
  return field([...mid, R + 0.1], (x, y, z) => {
    const [u, l, h] = near(x, y, z), toe = smooth(0.55, 0.95, u), w = lerp(W[0], W[1], u ** 0.8) * (1 + 0.22 * noise(u * L * 2.2, s, 0.5)), t = lerp(T[0], T[1], toe), k0 = hypot(l / w, h / t), k1 = hypot(l / (w * w), h / (t * t));
    if (k1 < 1e-6) return -t;
    const d = (k0 * (k0 - 1)) / k1;
    if (d > 0.3) return d * 0.8;
    // ropes: folds that bulge the way it ran
    const g = u * L * 6.5 + (l / w) ** 2 * -1.1 + 0.9 * noise(x * 2.1, y * 2.1, z * 2.1, s + 2), rope = sqrt(max(1 - abs((((g % 1) + 1) % 1) * 2 - 1) ** 2.4, 0));
    return (d - 0.036 * (rope - 0.6) * smooth(0, 0.25, u) - 0.02 * noise(x * 5, y * 5, z * 5, s + 4)) * 0.75;
  }, { k: 0.06, paint: { ...base, rough: 0.36, bump: null, amp: 0, tone: (x, y, z) => mix(base.tone(x, y, z), GLASS, 0.55 * (1 - clamp(base.glow(x, y, z) * 1.3))) } });
}
// a splinter: a block with every corner knocked about. Its faces are flat
function splinter(p, r, s) {
  const q = [0, 1, 2].map(i => hash(s, i, 3) * TAU), X = V.norm([cos(q[0]), 0.5 * sin(q[1]), sin(q[0])]), Y = V.norm(V.cross(X, [sin(q[2]), 0.2, cos(q[2])])), Z = V.cross(X, Y), half = [r * 1.2, r * lerp(0.35, 0.7, hash(s, 4)), r * lerp(0.5, 0.9, hash(s, 5))], taper = lerp(0.12, 0.6, hash(s, 12));
  const C = Array.from({ length: 8 }, (_, i) => [X, Y, Z].reduce((a, e, k) => V.mad(a, e, ((i >> k) & 1 ? 1 : -1) * half[k] * lerp(0.5, 1.15, hash(s, i, k + 6)) * (k && i & 1 ? taper : 1)), p)), pos = [], nrm = [], col = [], mat = [], F = [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]], idx = [];
  F.forEach((f, i) => {
    const m = f.reduce((a, j) => V.add(a, V.mul(C[j], 0.25)), [0, 0, 0]);
    let N = V.norm(V.cross(V.sub(C[f[2]], C[f[0]]), V.sub(C[f[3]], C[f[1]])));
    if (V.dot(N, V.sub(m, p)) < 0) N = V.mul(N, -1);
    const k = mix(GLASS, SCALE, hash(s, i, 9) ** 2).map(c => c * lerp(0.8, 1.5, hash(s, i, 10)));
    for (const j of f) {
      pos.push(...C[j]);
      nrm.push(...N);
      col.push(...k, 0.28 + 0.25 * hash(s, i, 11));
      mat.push(clamp(0.55 + (C[j][1] - p[1] + r) * 0.9 / r * 0.5), 0, 0, 0);
    }
    const o = i * 4, turn = V.dot(V.cross(V.sub(C[f[1]], C[f[0]]), V.sub(C[f[2]], C[f[0]])), N) > 0;
    idx.push(...(turn ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2]));
  });
  return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), col: Float32Array.from(col), mat: Float32Array.from(mat), lay: new Uint8Array(24).fill(STONE), scl: new Float32Array(24).fill(3), idx: Uint32Array.from(idx), idx2: Uint32Array.from(idx) };
}
// ash and dust on what lies level, a bright edge where the glass has chipped
const settle = s => v => {
  const [x, y, z] = v.p, cold = 1 - clamp(v.glow * 3), k = smooth(0.7, 0.95, v.n[1] + 0.25 * fbm(x * 2.3, y * 2.3, z * 2.3, 2, s)) * cold;
  v.c = mix(v.c, [0.27, 0.235, 0.215], 0.5 * k);
  v.rough = lerp(v.rough, 0.85, k);
  if (v.edge > 0.2) v.c = v.c.map(c => c * (1 + 0.5 * cold * smooth(0.2, 0.8, v.edge)));
};

export const M = {};
M.ven_slag = () => {
  const A = new Skull([-0.34, -0.2, -0.16], [0.07, 1, -0.05], [0.66, 0.44], 1.02, 5), B = new Skull([0.6, 0.56, 0.4], [-0.66, -0.46, -0.42], [0.55, 0.36], 0.78, 9, { gone: [[0.36, 0.4, 0.26], [0.8, 0.45, -0.35], [0.15, 0.3, 0.92]] });
  const body = make(new Group([
    A.list(skin(5)), B.list(skin(9, 0.7)),
    ball([0, -0.28, 0], [0.98, 0.34, 0.76], { k: 0.08, paint: skin(13) }),
    pour([[-0.42, 0.1, 0.2], [-0.62, 0.0, 0.46], [-0.6, -0.03, 0.72]], [[0, 0.8, 0.6], [0, 1, 0.1], [0, 1, 0]], [0.2, 0.36], [0.06, 0.075], 21),
    pour([[0.2, 0.1, -0.4], [0.5, 0.0, -0.55], [0.82, -0.02, -0.5]], [[0.2, 0.8, -0.3], [0.1, 1, 0], [0, 1, 0]], [0.2, 0.33], [0.06, 0.08], 27),
    pour([[0.1, 0.08, 0.5], [0.16, 0.02, 0.7], [0.02, -0.04, 0.84]], [[0, 1, 0.3], [0, 1, 0], [0, 1, 0]], [0.16, 0.3], [0.05, 0.07], 33),
  ]), { name: 'ven_slag', h: 0.034, tris: 3000, tris2: 600, ao: 0.5, touch: settle(3) });
  // as wide and as high as the heap that stood here before it: its rooms were laid out for that
  return fit(join(body, Array.from({ length: 9 }, (_, i) => { const a = i * 2.39996 + 0.6, r = 0.72 + 0.2 * hash(i, 2, 8), k = 0.07 + 0.08 * hash(i, 3, 8); return splinter([sin(a) * r, 0.02 + k * 0.2, cos(a) * r * 0.8], k, i * 13 + 3); })), [-1.079, -0.567, -0.853], [1.119, 1.188, 0.949]);
};

// a bank where they tipped it for longer than anybody remembers: pots of it piled like casks and grown together, and what was thin hanging down the front
M.ven_slagwall = () => {
  // x, y, z of its middle, which way its face looks (degrees round, degrees up), how wide, and two directions between which it has burst
  const pile = [
    [-2.12, 0.36, 0.32, -28, 4, 0.56], [-1.08, 0.4, 0.52, 14, 12, 0.62, [0.55, 0.8, 0.1], [0.35, 0.1, 0.95]], [0.08, 0.34, 0.5, -8, -6, 0.58], [1.18, 0.42, 0.5, 200, -14, 0.6], [2.2, 0.32, 0.28, 38, 10, 0.54],
    [-1.72, 1.2, 0.02, -14, 20, 0.5], [-0.5, 1.26, 0.26, -20, -8, 0.57], [0.74, 1.3, 0.2, 16, 10, 0.6, [-0.35, 0.95, 0.1], [0.25, 0.15, 0.95]], [1.78, 1.08, -0.02, 172, -30, 0.5],
    [-0.86, 1.78, -0.26, 30, 58, 0.5], [0.3, 1.94, -0.16, 215, -24, 0.52],
  ].map(([x, y, z, yaw, up, R, n1, n2], i) => {
    const a = (yaw * TAU) / 360, e = (up * TAU) / 360, face = [sin(a) * cos(e), sin(e), cos(a) * cos(e)], H = R * lerp(1.15, 1.5, hash(i, 3, 0, 19)), m = [x, y, z];
    return new Skull(V.mad(m, face, H / 2), V.mul(face, -1), [R, R * 0.72], H, 41 + i * 2, n1 ? { gone: [m, n1, n2] } : {});
  });
  const top = x => 1.7 * smooth(2.75, 1.5, abs(x)) + 0.2 * noise(x * 1.7, 5.1, 73) - 0.1;
  const bank = field([0, 0.5, -0.3, 3.1], (x, y, z) => {
    const l = y / 0.42 + 0.5 * noise(x * 0.9, z * 0.9, 75) + 0.18 * x, k = floor(l), f = l - k, out = 0.16 * (hash(k, floor(x / 0.9 + k * 0.37), 0, 77) - 0.5) - 0.05 * smooth(0.14, 0, min(f, 1 - f)), end = smooth(1.9, 2.8, abs(x));
    const front = 0.42 - 0.2 * y + out + 0.2 * noise(x * 1.1, y * 1.1, 79) - 0.5 * end, back = -0.84 + 0.14 * noise(x * 1.3, y, 81) + 0.22 * y + 0.5 * end, q = [max(z - front, back - z) + 0.2, max(y - top(x), -0.4 - y) + 0.2, abs(x) - 2.66 + 0.2];
    return (hypot(max(q[0], 0), max(q[1], 0), max(q[2], 0)) + min(max(...q), 0) - 0.2) * 0.65;
  }, { k: 0.1, paint: skin(83, 1, 1.35) });
  const body = make(new Group([
    bank, pile.map((p, i) => p.list(skin(p.s, i % 3 ? 0.55 : 0.9))),
    pour([[-1.3, 1.62, 0.05], [-1.2, 1.4, 0.55], [-1.62, 0.85, 0.72], [-1.6, 0.25, 0.86]], [[0, 1, 0.2], [0, 0.6, 0.8], [0, 0.1, 1], [0, 0.35, 1]], [0.15, 0.27], [0.07, 0.1], 87),
    pour([[0.12, 1.55, 0.1], [0.14, 1.3, 0.62], [0.58, 0.72, 0.72], [0.62, 0.2, 0.92]], [[0, 1, 0.2], [0, 0.6, 0.8], [0, 0.1, 1], [0, 0.3, 1]], [0.13, 0.25], [0.07, 0.1], 89),
    pour([[1.35, 1.3, -0.05], [1.5, 1.0, 0.45], [1.72, 0.55, 0.62], [1.7, 0.1, 0.78]], [[0, 1, 0.3], [0, 0.6, 0.8], [0, 0.1, 1], [0, 0.4, 1]], [0.13, 0.24], [0.07, 0.09], 91),
    pour([[-0.5, 0.12, 0.7], [-0.52, 0.0, 0.88], [-0.45, -0.05, 1.0]], [[0, 0.8, 0.5], [0, 1, 0], [0, 1, 0]], [0.2, 0.34], [0.06, 0.08], 93),
  ]), { name: 'ven_slagwall', h: 0.045, tris: 6600, tris2: 1100, ao: 0.6, touch: settle(5) });
  return join(body, Array.from({ length: 15 }, (_, i) => { const x = -2.6 + (i / 14) * 5.2 + 0.3 * (hash(i, 1, 5) - 0.5), k = 0.07 + 0.1 * hash(i, 3, 5); return splinter([x, 0.02 + k * 0.2, 0.92 - 0.3 * smooth(1.6, 2.6, abs(x)) + 0.14 * hash(i, 2, 5)], k, i * 17 + 101); }));
};

const lod = { ven_slag: 13, ven_slagwall: 16 };
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) out[k] = lod[k] ? distant(M[k](), { name: k, lod: lod[k] }) : M[k]();
  return out;
};
