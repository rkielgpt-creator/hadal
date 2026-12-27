// What the Foundry throws away, and what it breathes through. A pot of slag sets from the outside in and is tipped before its heart is hard: it lies there in the shape of the pot, with the
// rings of every pour in its sides, and where one has burst its inside still glows. What was thin ran out over the edge and wrinkled into ropes.
import { Group, V, TAU, ball, cells, clamp, cut, fbm, field, hash, lerp, noise, smooth } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { distant } from '../far.mjs';
import { far, stalk, steps } from './_growth.mjs';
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

// ───── a stack: seven courses of iron plate, every other one inside its neighbours, riveted round and up. The fire shows between the lowest of them
{
  const IRON = 3, SOOT = 24, FE = [0.2, 0.19, 0.2], OX = [0.4, 0.17, 0.07], DEEP = [0.23, 0.09, 0.05], BLACK = [0.045, 0.043, 0.047], SIDES = 24;
  const Y = [0.78, 2.12, 3.44, 4.74, 6.02, 7.28, 8.52, 9.62], wide = y => lerp(0.85, 0.6, clamp((y - 0.78) / 8.84) ** 0.9);
  // it has begun to lean, and somebody has driven something into it
  const lean = y => [0.13 * (y / 10) ** 2 + 0.02 * sin(y * 0.9), -0.07 * (y / 10) ** 1.5];
  const dent = (a, y) => -0.07 * exp(-((((a - 2.1 + 9.42) % TAU) - 3.14) ** 2 / 0.16 + (y - 5.3) ** 2 / 0.35)) + 0.022 * noise(sin(a) * 1.7, y * 0.9, cos(a) * 1.7, 5);
  const on = (a, y, out = 0) => {
    const [x, z] = lean(y), R = wide(y) + dent(a, y) + out;
    return [x + sin(a) * R, y, z + cos(a) * R];
  };
  // rust runs down from every lap; soot thickens toward the top. d: how far below the lap above
  const paint = (a, y, d, s) => {
    const S = sin(a), C = cos(a), run = noise(S * 5.5, y * 0.35, C * 5.5, s) + 0.5 * noise(S * 12, y * 0.6, C * 12, s + 1), old = fbm(S * 1.8, y * 0.8, C * 1.8, 3, s + 3), k = 0.86 + 0.3 * noise(S * 3, y * 2.4, C * 3, s + 5);
    const ox = clamp(1.1 * smooth(-0.02, 0.4, old) + 0.9 * exp(-d / 0.6) * smooth(0.0, 0.32, run)), soot = smooth(6.2, 9.6, y + 0.8 * run);
    const c = mix(mix(FE, mix(DEEP, OX, smooth(-0.2, 0.35, run + old)), ox), BLACK, soot * 0.88).map(v => v * k);
    return { c, rough: lerp(lerp(0.5, 0.82, ox), 0.95, soot), metal: 0.8 * (1 - ox * 0.8) * (1 - soot * 0.8), lay: soot > 0.7 ? SOOT : IRON, scl: 2.4 };
  };
  const heads = L => {
    const pos = [], nrm = [], col = [], mat = [], idx = [];
    L.forEach(([a, y, out, r = 0.042], i) => {
      const o = i * 5, p = on(a, y, out), N = [sin(a), 0, cos(a)], X = [cos(a), 0, -sin(a)], q = paint(a, y, 0.3, 11);
      for (let j = 0; j < 4; j++) {
        const f = (j + 0.5) * (TAU / 4), u = V.add(V.mul(X, cos(f)), [0, sin(f), 0]);
        pos.push(...V.mad(V.mad(p, u, r), N, -0.004));
        nrm.push(...V.norm(V.mad(N, u, 1.4)));
        idx.push(o + j, o + ((j + 1) % 4), o + 4);
      }
      pos.push(...V.mad(p, N, r * 0.75));
      nrm.push(...N);
      for (let j = 0; j < 5; j++) {
        col.push(...q.c.map(v => v * (j < 4 ? 0.75 : 1.7)), 0.45);
        mat.push(j < 4 ? 0.6 : 1, q.metal, 0, 0);
      }
    });
    const n = L.length * 5, none = new Uint32Array(0);
    return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), col: Float32Array.from(col), mat: Float32Array.from(mat), lay: new Uint8Array(n).fill(IRON), scl: new Float32Array(n).fill(3), idx: Uint32Array.from(idx), idx2: none, idx3: none };
  };
  const round = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i));
  // a turned part: rows of [r beyond the stack's own, y, look]
  const turned = (rows, keep, keep3, look) => far(sheet(SIDES, rows.length - 1, (u, v) => {
    const x = clamp(v) * (rows.length - 1), i = min(rows.length - 2, floor(x)), f = x - i, a = u * TAU, o = lerp(rows[i][0], rows[i + 1][0], f), y = lerp(rows[i][1], rows[i + 1][1], f);
    return on(a, y, o);
  }, (u, v) => look(u * TAU, rows[Math.round(v * (rows.length - 1))], Math.round(v * (rows.length - 1)))), SIDES, steps(SIDES, 8), keep, steps(SIDES, 12), keep3);

  M.ven_stack = () => {
    const L = [], nail = [], n = Y.length - 1;
    for (let k = 0; k < n; k++) {
      const y0 = Y[k] - 0.05, y1 = Y[k + 1] + 0.05, out = k & 1 ? 0 : 0.045, ph = k * 1.9 + 0.4, nv = 5;
      L.push(far(sheet(SIDES, nv, (u, v) => on(u * TAU, lerp(y0, y1, v), out), (u, v) => {
        const y = lerp(y0, y1, v), q = paint(u * TAU, y, y1 - y, k * 7);
        return { ...q, ao: k & 1 ? 0.45 + 0.55 * smooth(0, 0.18, min(v, 1 - v)) : 1 };
      }), SIDES, steps(SIDES, 8), [0, nv], steps(SIDES, 12), [0, 2, nv]));
      // the edges of the outer courses. Low down, light comes out from under them
      if (!(k & 1)) for (const [y, turn] of [[y0, 1], [y1, 0]]) {
        L.push(far(sheet(SIDES, 1, (u, v) => on(u * TAU, y, turn ? out * v - 0.002 : out * (1 - v) - 0.002), (u, v) => {
          const h = turn && y < 4 ? smooth(4.2, 0.8, y) * smooth(-0.1, 0.25, noise(sin(u * TAU) * 2, y, cos(u * TAU) * 2, 17)) : 0;
          return { c: mix(FE, [1, 0.3, 0.05], h), rough: 0.6, metal: 0.4 * (1 - h), glow: 0.9 * h, ao: 0.7, lay: IRON, scl: 2 };
        }), SIDES, [0], [0], [0], [0]));
        nail.push(...round(18, a => [a + k * 0.1, y + (turn ? 0.05 : -0.05), out]));
      }
      // the seam up its side: a strap with a row of rivets on either hand
      const strap = sheet(3, 3, (u, v) => on(ph + [-0.115, -0.1, 0.1, 0.115][Math.round(u * 3)] / wide(Y[k]) + (u * 3 - Math.round(u * 3)) * 0.05, lerp(y0 + 0.1, y1 - 0.1, v), out + (abs(u - 0.5) > 0.4 ? 0 : 0.03)), (u, v) => ({ ...paint(ph, lerp(y0, y1, v), (1 - v) * 1.3, k * 7 + 3), ao: abs(u - 0.5) > 0.4 ? 0.5 : 1 }));
      L.push(far(strap, 3, [0, 1, 2, 3], [0], [0, 1, 2, 3], [0, 3]));
      for (let i = 0; i < 7; i++) for (const q of [-0.065, 0.065]) nail.push([ph + q / wide(Y[k]), lerp(y0 + 0.16, y1 - 0.16, i / 6), out + 0.029, 0.03]);
    }
    // patches, where it burnt through
    [[0.9, 3.0, 0.34, 0.3], [4.3, 1.5, 0.3, 0.36], [2.6, 6.7, 0.26, 0.3], [5.4, 5.2, 0.32, 0.26]].forEach(([a, y, w, h], i) => {
      const R = wide(y), out = 0.045, tilt = 0.12 * (hash(i, 5) - 0.5);
      L.push(far(sheet(4, 3, (u, v) => {
        const U = [-1.04, -1, 0, 1, 1.04][Math.round(u * 4)] + (u * 4 - Math.round(u * 4)) * 0.1, W = [-1, -0.95, 0.95, 1][Math.round(v * 3)] + (v * 3 - Math.round(v * 3)) * 0.1, rim = abs(U) > 1.02 || abs(W) > 0.98;
        return on(a + ((U * w) / 2 + tilt * W * h) / R, y + (W * h) / 2, rim ? 0.0 : out);
      }, (u, v) => ({ ...paint(a + u * 0.4, y + v * 0.3, 0.2 + v * 0.3, 40 + i * 3), ao: u < 0.1 || u > 0.9 || v < 0.1 || v > 0.9 ? 0.5 : 1 })), 4, [0], [0], [0, 2, 4], [0, 1, 2, 3]));
      for (const [U, W] of [[-0.8, -0.78], [0, -0.78], [0.8, -0.78], [-0.8, 0.78], [0, 0.78], [0.8, 0.78]]) nail.push([a + ((U * w) / 2) / R, y + (W * h) / 2, out, 0.034]);
    });
    // the band the stays were made fast to, and the crown
    const metal = (dark, bright = 1) => (a, [o, y]) => { const q = paint(a, y, 0.25, 61); return { ...q, c: q.c.map(v => v * bright), ao: dark ? dark(o, y) : 1 }; };
    L.push(turned([[0.02, 7.7], [0.065, 7.72], [0.07, 7.84], [0.02, 7.86]], [0, 1, 2, 3], [0, 1, 2, 3], metal(null, 1.15)));
    nail.push(...round(12, a => [a + 0.13, 7.78, 0.068, 0.045]));
    L.push(turned([[0.02, 9.5], [0.05, 9.56], [0.05, 9.68], [0.1, 9.76], [0.215, 10.02], [0.24, 10.08], [0.24, 10.2], [0.2, 10.24], [0.02, 10.22], [-0.03, 9.9], [-0.05, 9.0]], [0, 4, 6, 7, 8, 10], [0, 2, 3, 5, 6, 7, 8, 10], (a, [o, y], i) => {
      const q = paint(a, y, 0.25, 63), deep = i > 7 ? smooth(10.25, 9.0, y) : 0;
      return { ...q, c: mix(q.c, [0.9, 0.2, 0.03], deep), metal: i > 7 ? 0 : q.metal, glow: 0.75 * deep, ao: i === 3 ? 0.55 : i > 7 ? 0.5 : 1, lay: SOOT, scl: 2 };
    }));
    L.push(...round(12, (a, i) => far(sheet(3, 2, (u, v) => {
      const U = [-1, -1, 1, 1][Math.round(u * 3)] * 0.035 + (u * 3 - Math.round(u * 3)) * 0.02, side = u < 0.17 || u > 0.83 ? 0 : 1, y = lerp(9.7, 10.04, v), o = lerp(0.06, 0.2, smooth(0, 1, v));
      return on(a + 0.13 + U / 0.65, y, o + side * 0.05);
    }, (u, v) => ({ ...paint(a, 9.8, 0.2, 65 + i), ao: 0.6 + 0.4 * v })), 3, [0], [0], [0, 1, 2, 3], [0, 2])));
    L.push(far(sheet(SIDES, 1, (u, v) => on(u * TAU, 9.0, -0.05 - 0.56 * v), () => ({ c: [1, 0.27, 0.04], rough: 0.9, glow: 0.85, ao: 1, lay: SOOT, scl: 2 })), SIDES, steps(SIDES, 8), [0, 1], steps(SIDES, 12), [0, 1]));
    // rungs, two of them gone, one hanging
    const A = 0.62, foot = (s, y) => { const p = on(A + s * 0.17 / wide(y), y, 0.12); return p; }, wire = { rough: 0.55, metal: 0.6, lay: IRON, scl: 4 };
    for (const s of [-1, 1]) L.push(stalk(v => foot(s, lerp(0.7, 9.7, v)), () => 0.02, 8, (u, v) => ({ ...wire, ...paint(A, lerp(0.7, 9.7, v), 0.2, 71) })));
    for (let i = 0; i < 20; i++) {
      const y = 1.0 + i * 0.44;
      if (i === 6 || i === 13) continue;
      const a = foot(-1, y), b = foot(1, i === 14 ? y - 0.26 : y);
      L.push(far(sheet(3, 1, (u, v) => { const f = -u * TAU, p = V.lerp(a, b, v); return [p[0] + 0.014 * cos(f) * sin(A), p[1] + 0.014 * sin(f), p[2] + 0.014 * cos(f) * cos(A)]; }, () => ({ ...paint(A, y, 0.3, 73), ao: 0.9 })), 3, [0], [0], [0, 1, 2, 3], [0, 1]));
    }
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y = 1.4 + i * 2, a = foot(s, y), b = on(A + s * 0.17 / wide(y), y, 0); L.push(far(sheet(3, 1, (u, v) => { const f = -u * TAU, p = V.lerp(b, a, v); return [p[0] + 0.012 * cos(f) * cos(A), p[1] + 0.012 * sin(f), p[2] - 0.012 * cos(f) * sin(A)]; }, () => ({ ...paint(A, y, 0.3, 74), ao: 0.7 })), 3, [0], [0], [0], [0])); }
    // two of its stays: one still holds, one has parted and hangs
    const rope = (at, r, m) => stalk(at, () => r, m, () => ({ c: [0.17, 0.12, 0.1], rough: 0.75, metal: 0.4, ao: 1, lay: 14, scl: 7 }));
    { const a = on(3.7, 7.78, 0.07); L.push(rope(v => V.add(V.lerp(a, [-0.72, 0, -0.74], v), [0, -0.1 * sin(v * 3.14), 0]), 0.018, 4)); }
    { const a = on(5.6, 7.78, 0.07); L.push(rope(v => { const y = 7.78 - 4.6 * v, p = on(5.6 + 0.22 * sin(v * 4), y, 0.05 + 0.1 * v * (1 - v) * 4 * (0.4 + 0.6 * v)); return v < 0.02 ? a : p; }, 0.018, 9)); }
    L.push(heads(nail));
    // what it stands on: two rounds of cut stone, black with a hundred years of ash, and the door they feed it through
    const block = (a0, a1, y0, y1, R, i) => {
      const k = 0.75 + 0.5 * hash(i, 1, 31), warm = hash(i, 2, 31), o = 0.03 * (hash(i, 3, 31) - 0.5), chip = hash(i, 4, 31) > 0.6 ? 0.07 : 0.025;
      return far(sheet(4, 5, (u, v) => {
        const p = Math.round(u * 4), q = Math.round(v * 5), g = 0.014 / R, A = [a0 + g, a0 + g + 0.035, (a0 + a1) / 2, a1 - g - 0.035, a1 - g][p] + (u * 4 - p) * 0.1, H = [y0, y0 + 0.03, y0 + 0.05, y1 - 0.04, y1 - 0.008, y1][q] + (v * 5 - q) * (q === 5 ? 0.001 : 0.04), side = p === 0 || p === 4 ? 0.04 : 0, r = R + o - side - [0.03, 0, 0, 0, 0.03 + (p === 3 ? chip : 0), 0.3][q] - (v * 5 - q) * (q > 3 ? 0.1 : 0) + 0.012 * noise(A * 9, H * 9, 3, i);
        return [sin(A) * r, H, cos(A) * r];
      }, (u, v) => {
        const y = lerp(y0, y1, v), a = lerp(a0, a1, u), n = fbm(sin(a) * 3, y * 3, cos(a) * 3, 3, 33), ash = smooth(-0.15, 0.35, n);
        return { c: mix(mix([0.3, 0.245, 0.2], [0.34, 0.2, 0.15], warm), [0.1, 0.092, 0.095], 0.75 * ash).map(c => c * k), rough: 0.86, ao: (u < 0.1 || u > 0.9 || v < 0.1 ? 0.55 : 1) * lerp(0.6, 1, smooth(-0.05, 0.3, y)), lay: STONE, scl: 2.6 };
      }), 4, [0, 4], [0, 4, 5], [0, 2, 4], [0, 1, 4, 5]);
    };
    const gap = 0.3;
    for (const [y0, y1, R, n, s] of [[-0.2, 0.33, 1.04, 9, 0], [0.33, 0.8, 0.95, 8, 40]]) {
      let a = gap;
      const w = (TAU - gap * 2) / n;
      for (let i = 0; i < n; i++) {
        const e = i === n - 1 ? TAU - gap : gap + (i + 1) * w + 0.12 * (hash(i, s, 35) - 0.5);
        L.push(block(a, e, y0, y1, R, s + i));
        a = e;
      }
    }
    // the arch over it, the coals, and three bars
    const arch = v => { const t = v * 2.7 - 0.85, x = t < 0 ? -0.27 : t > 1 ? 0.27 : -0.27 * cos(t * 3.1416), y = t < 0 ? 0.4 + t * 0.62 : t > 1 ? 0.4 - (t - 1) * 0.62 : 0.4 + 0.27 * sin(t * 3.1416); return [x, y, 0.985 - (y > 0.36 ? 0.03 : 0)]; };
    const cast = q => ({ c: mix(FE, OX, q).map(v => v * 0.8), rough: 0.6, metal: 0.6, lay: IRON, scl: 3 });
    L.push(stalk(arch, () => 0.05, 12, (u, v) => ({ ...cast(0.3 + 0.4 * noise(v * 9, 3, 1)), ao: 0.9 })));
    L.push(far(sheet(6, 5, (u, v) => { const x = (u - 0.5) * 0.62, y = -0.12 + 0.86 * v; return [x, y, 0.86 - 0.32 * v * v - 0.02 * noise(x * 9, y * 9, 7)]; }, (u, v) => { const h = smooth(0.75, 0.1, v + 0.35 * noise(u * 5, v * 5, 37)); return { c: mix([0.06, 0.035, 0.03], [1, 0.42, 0.09], h), rough: 0.85, glow: 0.95 * h, lay: SLAG, scl: 4.5, ao: 1 }; }), 6, [0, 3, 6], [0, 2, 5], [0, 2, 4, 6], [0, 2, 5]));
    for (const x of [-0.13, 0, 0.13]) L.push(far(sheet(3, 1, (u, v) => { const f = -u * TAU; return [x + 0.018 * cos(f), lerp(-0.1, 0.64, v), 0.96 + 0.018 * sin(f) - 0.02 * v]; }, () => cast(0.5)), 3, [0], [0], [0, 1, 2, 3], [0, 1]));
    // the wall that shows between its stones
    L.push(far(sheet(16, 1, (u, v) => { const a = gap * 0.8 + u * (TAU - gap * 1.6); return [sin(a) * 0.89, lerp(-0.2, 0.79, v), cos(a) * 0.89]; }, () => ({ c: [0.06, 0.055, 0.055], rough: 0.95, ao: 0.4, lay: STONE, scl: 3 })), 16, [0, 8, 16], [0, 1], [0, 4, 8, 12, 16], [0, 1]));
    const base = make(new Group([ball([0.02, -0.06, 1.0], [0.4, 0.13, 0.2], { paint: { ...skin(15, 1, 4), scl: 2.4 } }), ball([-0.28, -0.05, 1.02], [0.2, 0.1, 0.16], { k: 0.05, paint: { ...skin(17, 1, 4), scl: 2.4 } })]), { name: 'ven_stack, ash', h: 0.025, tris: 160, tris2: 40, tris3: 80, ao: 0.2 });
    const m = join(base, L);
    console.log(`  ven_stack: ${m.idx.length / 3} → ${m.idx3.length / 3} → ${m.idx2.length / 3} triangles, ${m.lay.length} vertices`);
    return m;
  };
}

const lod = { ven_slag: 13, ven_slagwall: 16 };
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) out[k] = lod[k] ? distant(M[k](), { name: k, lod: lod[k] }) : M[k]();
  return out;
};
