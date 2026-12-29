// What an armourer uses: plates that are bent round a limb and cut to an outline somebody chose, sleeves, straps, buckles, hinges; and `forge`, which makes
// the mesh as make() does (mesh.mjs) but leaves out what nobody can see, keeps the grain of mail and linen from smearing where a strap crosses it, and
// makes a version for the distance that keeps 97% of the surface. Limbs are written for the left side (+X) and mirrored by `pair`.
//   const L = limbOf(shoulder, elbow, [0, 0, 1], [1, 0, 0]), r = girth([[0, .06], [.1, .07, .066], [.28, .05]]);
//   const plates = [soft(L, r, 0, .28, { paint: gambeson(), bone: 7 }), bent(L, { r: (y, q) => r(y, q) + .004, mid: 1.57, half: 1.2, from: .02, to: .2, roll: [.003, .003, 0], bone: 7 }, { paint: steel() })];
//   export default () => forge(new Group(plates, { k: .0008 }), { name: 'arm', h: .004, tris: 1200, tris2: 240 });
//
// A place on a limb is [angle round it, metres along it]. limbOf(a, b, u, v): a line from a to b; angle 0 lies towards u, a quarter turn on towards v.
// girth([[y, front, side, back, other side], …]) → (y, angle) → metres from the line: the form of the limb under its clothes, asked by everything that lies on it.
import { V, clamp, lerp, noise, box, bar, field, mirror, Group } from './sdf.mjs';
import { make, thin, join } from './mesh.mjs';
import { iron, leather } from './matter.mjs';
const { sin, cos, abs, max, min, PI, hypot, atan2, floor } = Math;

// something hard that follows one bone
export const hard = (paint, bone, more) => ({ k: 0.0008, paint, bone, stiff: true, ...more });

export function limbOf(a, b, u, v) {
  const D = V.norm(V.sub(b, a)), len = V.len(V.sub(b, a)), U = V.norm(V.sub(u, V.mul(D, V.dot(u, D)))), w = V.cross(D, U), W = V.dot(w, v) < 0 ? V.mul(w, -1) : w;
  const L = { a, b, D, U, W, len };
  L.out = q => V.add(V.mul(U, cos(q)), V.mul(W, sin(q)));
  L.side = q => V.add(V.mul(U, -sin(q)), V.mul(W, cos(q)));
  L.at = (q, y, r) => V.mad(V.mad(a, D, y), L.out(q), r);
  L.into = (x, y, z) => {
    const p = [x - a[0], y - a[1], z - a[2]], e = V.dot(p, U), f = V.dot(p, W);
    return [atan2(f, e), V.dot(p, D), hypot(e, f)];
  };
  return L;
}
// radii at the four quarters, smooth between the heights given; n: 2 an oval, 2.6 rather square
export function girth(rows, n = 2) {
  const y0 = rows[0][0], y1 = rows[rows.length - 1][0], N = 160, T = [0, 1, 2, 3].map(() => new Float64Array(N + 1));
  const R = rows.map(([y, f, s = f, b = f, i = s]) => [y, f, s, b, i]);
  for (let c = 0; c < 4; c++) {
    const m = R.map((_, i) => (i === 0 || i === R.length - 1 ? 0 : (R[i + 1][c + 1] - R[i - 1][c + 1]) / (R[i + 1][0] - R[i - 1][0])));
    if (R.length > 1) {
      m[0] = (R[1][c + 1] - R[0][c + 1]) / (R[1][0] - R[0][0]);
      m[R.length - 1] = (R[R.length - 1][c + 1] - R[R.length - 2][c + 1]) / (R[R.length - 1][0] - R[R.length - 2][0]);
    }
    for (let k = 0, i = 0; k <= N; k++) {
      const y = lerp(y0, y1, k / N);
      while (i < R.length - 2 && y > R[i + 1][0]) i++;
      const h = R[i + 1][0] - R[i][0], t = clamp((y - R[i][0]) / h), t2 = t * t, t3 = t2 * t;
      T[c][k] = (2 * t3 - 3 * t2 + 1) * R[i][c + 1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * R[i + 1][c + 1] + (t3 - t2) * h * m[i + 1];
    }
  }
  return (y, q) => {
    const u = clamp((y - y0) / (y1 - y0)) * N, k = min(floor(u), N - 1), f = u - k, c = cos(q), s = sin(q), A = T[c > 0 ? 0 : 2], B = T[s > 0 ? 1 : 3], a = A[k] + (A[k + 1] - A[k]) * f, b = B[k] + (B[k + 1] - B[k]) * f;
    if (n === 2) return 1 / Math.sqrt((c / a) ** 2 + (s / b) ** 2);
    return 1 / (abs(c / a) ** n + abs(s / b) ** n) ** (1 / n);
  };
}
const turned = q => (q > PI ? q - 2 * PI : q < -PI ? q + 2 * PI : q);
// A plate bent round a limb. r(y, angle) → metres from the line to its outer face. Its outline: from: top edge, to: bottom edge (metres, or angle → metres),
// half: how far it reaches to each side of `mid` in radians (or y → radians; left out, it goes all round). thick: metres of metal. corner: how round its corners are
// roll: [top, bottom, sides] radius of the rolled rim there (0 none), standing `proud` of the metal by that much of itself. solid: nothing hollow under it (for
// what lies tight on the body). flare: [top, bottom, over how many metres]: how far the rims stand away. bite(y, angle) → metres taken out of the outline;
// edge(y, angle) → metres inside an outline of your own, which counts as well
export function bent(L, s, o = {}) {
  const { r, mid = 0, thick = 0.003, corner = 0.006, proud = 0.55, flare, bite, edge } = s, fn = v => (typeof v === 'function' ? v : () => v), from = fn(s.from), to = fn(s.to), half = s.half === undefined ? null : fn(s.half), roll = s.roll || [0, 0, 0], big = max(...roll);
  // where it can be: the box of its rim
  let lo = 1e9, hi = -1e9, R = 0;
  for (let i = 0; i < 24; i++) {
    const q = (i / 24) * 2 * PI - PI, a = from(q), b = to(q);
    lo = min(lo, a);
    hi = max(hi, b);
    for (let k = 0; k <= 8; k++) R = max(R, r(lerp(a, b, k / 8), q));
  }
  if (flare) R += max(flare[0], flare[1], 0);
  const m = (lo + hi) / 2, wide = half ? min(half(m), PI) : PI, off = wide < 1.4 ? R * (1 + cos(wide)) / 2 * 0.9 : 0, c = L.at(mid, m, off), reach = hypot((hi - lo) / 2, wide < 1.4 ? max(R * sin(wide), (R * (1 - cos(wide))) / 2 + R * 0.1) : R) + big * 2 + thick;
  const t = thick / 2, rad = (y, q) => {
    let e = r(y, q);
    if (flare) {
      const a = y - from(q), b = to(q) - y, w = flare[2];
      if (a < w) e += flare[0] * (1 - clamp(a / w)) ** 2;
      if (b < w) e += flare[1] * (1 - clamp(b / w)) ** 2;
    }
    return e;
  };
  // asked a hundred million times: what depends on height and angle alone is written down once, every 1.5 mm, where it is needed
  const NQ = clamp(Math.ceil((2 * PI * R) / 0.0016), 48, 512), y0 = lo - 0.012, NY = Math.ceil((hi - lo + 0.024) / 0.0016) + 1, T = new Float32Array((NQ + 1) * (NY + 1)).fill(-1), rim0 = Float32Array.from({ length: NQ + 1 }, (_, i) => from((i / NQ) * 2 * PI - PI)), rim1 = Float32Array.from({ length: NQ + 1 }, (_, i) => to((i / NQ) * 2 * PI - PI));
  const cell = (i, j) => {
    const k = j * (NQ + 1) + i;
    return T[k] < 0 ? (T[k] = rad(y0 + j * 0.0016, (i / NQ) * 2 * PI - PI)) : T[k];
  };
  const f = field([...c, reach], (x, y, z) => {
    const [q, h, p] = L.into(x, y, z), u0 = clamp((q + PI) / (2 * PI)) * NQ, i0 = min(floor(u0), NQ - 1), fu = u0 - i0, v0 = clamp((h - y0) / 0.0016, 0, NY - 0.001), j0 = floor(v0), fv = v0 - j0;
    const top = h - (rim0[i0] + (rim0[i0 + 1] - rim0[i0]) * fu), low = rim1[i0] + (rim1[i0 + 1] - rim1[i0]) * fu - h;
    // far off the rim nobody asks what the metal looks like
    if (top < -0.03 || low < -0.03) return -min(top, low) - 0.004 - big;
    const g0 = cell(i0, j0), g1 = cell(i0 + 1, j0), g2 = cell(i0, j0 + 1), g3 = cell(i0 + 1, j0 + 1), a0 = g0 + (g1 - g0) * fu, sy = (g2 - g0) / 0.0016, sq = ((g1 - g0) * NQ) / (2 * PI * max(p, 0.02)), slant = 1 / Math.sqrt(1 + sy * sy + sq * sq), g = a0 + (g2 + (g3 - g2) * fu - a0) * fv, a = half ? (half(h) - abs(turned(q - mid))) * min(p, g) : 1;
    let e = min(top, low);
    if (corner) {
      if (half && a < corner && e < corner) e = corner - hypot(corner - a, corner - e);
      else e = min(e, a);
    } else e = min(e, a);
    if (bite) e -= bite(h, q);
    if (edge) e = min(e, edge(h, q));
    const w = (p - g) * slant, d = s.solid ? max(w, -w - s.solid) : abs(w + t) - t, u = -e + 0.0008, v = d + 0.0008;
    let k = min(max(u, v), 0) + hypot(max(u, 0), max(v, 0)) - 0.0008;
    if (big && k < 0.03) {
      for (let i = 0; i < 3; i++) {
        if (!roll[i]) continue;
        const E = i === 0 ? top : i === 1 ? low : a, rr = roll[i], j = hypot(w + t - (proud - 0.5) * rr * 2, E - rr * 0.6) - rr;
        k = min(k, max(j, -(e + rr * 0.45)));
      }
    }
    return k * 0.92;
  }, { bone: s.bone, stiff: true, k: 0.0008, ...o }, s.blend === undefined ? (x, y, z) => clamp((L.into(x, y, z)[1] - lo) / (hi - lo)) : () => s.blend);
  f.own = L.into;
  f.rad = rad;
  return f;
}
// a sleeve, a stocking, a pad: soft and closed all round
export const soft = (L, r, from, to, o = {}) => {
  let R = 0;
  for (let i = 0; i < 16; i++) for (let k = 0; k <= 8; k++) R = max(R, r(lerp(from, to, k / 8), (i / 16) * 2 * PI));
  const m = (from + to) / 2, f = field([...L.at(0, m, 0), hypot((to - from) / 2, R) + 0.004], (x, y, z) => {
    const [q, h, p] = L.into(x, y, z), g = r(clamp(h, from, to), q), u = p - g, v = max(from - h, h - to);
    return (min(max(u, v), 0) + hypot(max(u, 0), max(v, 0))) * 0.85;
  }, { k: 0.002, ...o }, (x, y, z) => clamp((L.into(x, y, z)[1] - from) / (to - from)));
  f.own = L.into;
  return f;
};
// a strap round a limb over whatever r() says, w wide. mid and half as for a plate; climb: metres it rises from one side to the other
export const strap = (L, r, y, w, paint, bone, o = {}) => {
  const c = o.climb || 0, line = q => y + c * sin(q - (o.mid || 0)) + 0.0012 * noise(q * 2, y * 40, 3, 5);
  return bent(L, { r: (h, q) => r(h, q) + (o.lift || 0.0028), from: q => line(q) - w / 2, to: q => line(q) + w / 2, mid: o.mid, half: o.half, solid: 0.008, corner: 0.002, bone, blend: o.blend }, { paint, k: 0.0006, stiff: o.stiff !== false });
};
// a buckle on a strap: a frame with a bar and a tongue, the strap's end pushed through it and through a loop. at p, `out` away from the body, `run` along the strap.
// paint and leather: of the frame and of the loose end (end: its length, 0 for none)
export function buckle(p, out, run, w, bone, seed, o = {}) {
  const F = (() => {
    const z = V.norm(out), x = V.norm(V.sub(run, V.mul(z, V.dot(run, z))));
    return [x, V.cross(z, x), z];
  })(), P = o.paint || iron({ wear: 0.9, rust: 0.25, seed }), h = w / 2 + 0.0035, l = h * 0.86, at = (x, y, z) => V.add(p, V.add(V.add(V.mul(F[0], x), V.mul(F[1], y)), V.mul(F[2], z))), q = hard(P, bone), S = o.leather || leather({ kind: 'belt', wear: 0.6, salt: 0.35, seed: seed + 3 }), t = o.t || 0.0023;
  const L = [bar(at(-l, -h, 0.0022), at(-l, h, 0.0022), t, t, q), bar(at(l, -h, 0.0022), at(l, h, 0.0022), t * 1.1, t * 1.1, q), bar(at(-l, h, 0.0022), at(l, h, 0.0022), t, t, q), bar(at(-l, -h, 0.0022), at(l, -h, 0.0022), t, t, q),
    bar(at(-l * 0.96, 0, 0.0034), at(l * 1.1, 0.0004, 0.0046), t * 0.82, t * 0.74, q)];
  if (o.end !== 0) {
    // the loose end, thin; it follows the limb (about o.R thick there) and lifts a little at its tip
    const e = o.end || 0.034, rad = o.R || 0.07, bow = (x, z) => {
      const f = (x / rad) * 0.86, n = V.add(V.mul(F[0], sin(f)), V.mul(F[2], cos(f))), T = V.add(V.mul(F[0], cos(f)), V.mul(F[2], -sin(f)));
      return [V.add(at(rad * sin(f), 0, -rad * (1 - cos(f))), V.mul(n, z)), [T, F[1], n]];
    };
    for (const [x, half] of [[l + e * 0.25, e * 0.27], [l + e * 0.74, e * 0.27]]) {
      const [c, G] = bow(x, 0.0012);
      L.push(box(c, [half, w / 2 - (x > l + e / 2 ? 0.0016 : 0.0008), 0.0024], 0.001, { F: G, ...hard(S, bone) }));
    }
    const [c, G] = bow(l + e * 0.36, 0.0026);
    L.push(box(c, [0.0034, w / 2 + 0.0018, 0.0029], 0.001, { F: G, ...hard(S, bone) }));
  }
  return L;
}
// a hinge along a limb: three knuckles on a pin and two leaves
export function hinge(L, q, y, r, bone, paint, k = 1) {
  const c = L.at(q, y, r + 0.0015), F = [L.side(q), L.D, L.out(q)], o = hard(paint, bone), at = (x, h, z = 0) => V.add(c, V.add(V.add(V.mul(F[0], x), V.mul(F[1], h)), V.mul(F[2], z)));
  return [box(at(-0.0085 * k, 0, -0.0008), [0.0085 * k, 0.0105 * k, 0.0018], 0.001, { F, ...o }), box(at(0.0085 * k, 0, -0.0008), [0.0085 * k, 0.0105 * k, 0.0018], 0.001, { F, ...o }), bar(at(0, -0.0125 * k), at(0, 0.0125 * k), 0.0034 * k, 0.0034 * k, o)];
}

// ───── the mesh
const WAYS = (() => {
  const L = [];
  for (let i = 0; i < 40; i++) {
    const y = 1 - (2 * (i + 0.5)) / 40, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    L.push([cos(a) * r, y, sin(a) * r]);
  }
  return L;
})();
// The fine grain (mail, linen, hide) is laid on by the corners of a triangle: each says which it is and how large. Where a strap crosses mail the corners
// disagree, and the rings would be drawn out into streaks. So every triangle is asked what it really wears in its middle, and a corner that says something
// else is doubled. Triangles stay as many as they were
export function grain(m, g) {
  const n = m.lay.length, more = new Map(), from = [];
  for (let i = 0; i < m.idx.length; i += 3) {
    const v = [m.idx[i], m.idx[i + 1], m.idx[i + 2]], q = [0, 1, 2].map(a => (m.pos[v[0] * 3 + a] + m.pos[v[1] * 3 + a] + m.pos[v[2] * 3 + a]) / 3), e = 0.0006, d = g.d(...q), N = V.norm([0, 1, 2].map(a => g.d(...q.map((x, j) => x + (j === a ? e : 0))) - d));
    let best = null, most = 0;
    for (const [s, w] of g.who(...V.mad(q, N, -d))) if (w > most) (most = w), (best = s);
    const P = best && best.paint;
    if (!P) continue;
    const lay = P.lay || 0, scl = P.scl || 4;
    for (let k = 0; k < 3; k++) {
      if (m.lay[v[k]] === lay && abs(m.scl[v[k]] - scl) < 0.02) continue;
      const key = v[k] + ' ' + lay + ' ' + scl;
      if (!more.has(key)) {
        more.set(key, n + from.length);
        from.push([v[k], lay, scl]);
      }
      m.idx[i + k] = more.get(key);
    }
  }
  for (const [k, w] of [['pos', 3], ['nrm', 3], ['col', 4], ['mat', 4], ['lay', 1], ['scl', 1], ['bi', 4], ['bw', 4]]) {
    if (!m[k]) continue;
    const a = new m[k].constructor((n + from.length) * w);
    a.set(m[k]);
    from.forEach(([v, lay, scl], i) => {
      for (let c = 0; c < w; c++) a[(n + i) * w + c] = k === 'lay' ? lay : k === 'scl' ? scl : m[k][v * w + c];
    });
    m[k] = a;
  }
}
// small things from afar: each that hangs together (a buckle, a hinge) becomes the block it fills, on eight of its own corners
export function blocks(m) {
  const n = m.lay.length, up = Int32Array.from({ length: n }, (_, i) => i), root = v => {
    while (up[v] !== v) v = up[v] = up[up[v]];
    return v;
  }, all = new Map(), out = [];
  for (let i = 0; i < m.idx.length; i += 3) for (const k of [1, 2]) up[root(m.idx[i + k])] = root(m.idx[i]);
  for (let v = 0; v < n; v++) {
    const r = root(v);
    if (!all.has(r)) all.set(r, []);
    all.get(r).push(v);
  }
  for (const L of all.values()) {
    if (L.length < 9) continue;
    const P = L.map(v => [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]]), c = V.mul(P.reduce((a, p) => V.add(a, p), [0, 0, 0]), 1 / P.length);
    // its longest line, and the longest across that
    const long = (F, d0) => P.reduce((b, p) => {
      const w = F ? V.sub(V.sub(p, c), V.mul(F, V.dot(V.sub(p, c), F))) : V.sub(p, c);
      return V.len(w) > V.len(b) ? w : b;
    }, d0), X = V.norm(long(null, [0, 0, 0])), Y = V.norm(long(X, [0, 0, 0])), Z = V.cross(X, Y), F = [X, Y, Z], ext = F.map(A => Math.max(...P.map(p => abs(V.dot(V.sub(p, c), A)))) || 1);
    const at = [0, 1, 2, 3, 4, 5, 6, 7].map(k => {
      let best = 0, most = -1e9;
      P.forEach((p, i) => {
        const w = V.sub(p, c), s = F.reduce((a, A, j) => a + ((V.dot(w, A) / ext[j]) * ((k >> j) & 1 ? 1 : -1)), 0);
        if (s > most) (most = s), (best = i);
      });
      return L[best];
    });
    for (const [a, b, d, e] of [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]]) for (const t of [[a, b, d], [a, d, e]]) {
      const v = t.map(k => at[k]);
      if (v[0] !== v[1] && v[1] !== v[2] && v[0] !== v[2]) out.push(...v);
    }
  }
  return Uint32Array.from(out);
}
export const areaOf = (m, I) => {
  let s = 0;
  for (let i = 0; i < I.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => [0, 1, 2].map(j => m.pos[I[i + k] * 3 + j]));
    s += V.len(V.cross(V.sub(b, a), V.sub(c, a))) / 2;
  }
  return s;
};
// The version for the distance, on corners of the near one. Thinning gives up where every step left would turn a triangle over; begun afresh it finds others.
// And it cuts corners, always inwards, so that a limb seen from afar would be a leaner one: each corner that is left may move to a neighbour's place further
// out, on to the rim of its plate rather than beside it, as long as that tilts nothing by much
export function distant(m, goal) {
  let I = m.idx;
  for (let i = 0, n = 0; i < 5 && I.length / 3 > goal && I.length !== n; i++) (n = I.length), (I = thin(m.pos, I, goal, { stay: true }).idx);
  I = Uint32Array.from(I);
  const at = v => [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]], near = new Map(), mine = new Map(), used = new Set(I);
  for (let i = 0; i < m.idx.length; i += 3) for (let k = 0; k < 3; k++) {
    const v = m.idx[i + k];
    if (!near.has(v)) near.set(v, new Set());
    near.get(v).add(m.idx[i + ((k + 1) % 3)]).add(m.idx[i + ((k + 2) % 3)]);
  }
  I.forEach((v, i) => mine.has(v) ? mine.get(v).push(i) : mine.set(v, [i]));
  const goalArea = areaOf(m, m.idx) * 0.97;
  let now = areaOf(m, I);
  for (let pass = 0; pass < 6 && now < goalArea; pass++) {
    // the best move of every corner first, then the most useful of these, as many as it takes
    const moves = [];
    for (const [v, L] of mine) {
      const p = at(v), side = L.map(i => {
        const t = i - (i % 3), k = i - t, a = at(I[t + ((k + 1) % 3)]), b = at(I[t + ((k + 2) % 3)]), N = V.cross(V.sub(a, p), V.sub(b, p));
        return [a, b, N, V.len(N)];
      }), was = side.reduce((e, q) => e + q[3], 0), tried = new Set([v]);
      let best = v, most = was * 1.01;
      for (const u of near.get(v)) for (const c of [u, ...near.get(u)]) {
        if (tried.has(c) || used.has(c)) continue;
        tried.add(c);
        const q = at(c);
        let sum = 0;
        for (const [a, b, N, l] of side) {
          const M = V.cross(V.sub(a, q), V.sub(b, q)), k = V.len(M);
          if (V.dot(M, N) < 0.94 * k * l) {
            sum = -1;
            break;
          }
          sum += k;
        }
        if (sum > most) (most = sum), (best = c);
      }
      if (best !== v) moves.push([v, best, (most - was) / 2]);
    }
    if (!moves.length) break;
    moves.sort((p, q) => q[2] - p[2] || p[0] - q[0]);
    const still = new Set();
    for (const [v, c, gain] of moves) {
      if (now >= goalArea) break;
      if (used.has(c) || still.has(v)) continue;
      const L = mine.get(v);
      // its neighbours have to wait for the next round: what they reckoned with has moved
      for (const i of L) for (let k = 0; k < 3; k++) still.add(I[i - (i % 3) + k]);
      for (const i of L) I[i] = c;
      used.delete(v);
      used.add(c);
      mine.delete(v);
      mine.set(c, L);
      now += gain;
    }
  }
  return I;
}
// make(), and then what no eye can ever reach is left out: the insides of plates, the leg under the greave. tris is what is left afterwards, about
// shade: other shapes that hide it. blocks: true for buckles and other small things, which are blocks from afar. paint.slides: a plate that comes out from under
// another when the joint bends: kept, and not as dark as it lies there
export function forge(g, o) {
  if (!(g instanceof Group)) g = new Group([g]);
  const all = o.shade ? new Group([g, o.shade], { k: 0.0008 }) : g;
  const t0 = Date.now(), m = make(g, { hue: 0, ...o, tris: Math.round(o.tris * (o.waste || 1.15)), tris2: 0, log: !!process.env.LOUD }), n = m.lay.length, T = m.idx.length / 3, keep = [];
  const P = v => [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]], N = v => [m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]], cache = new Int8Array(n).fill(-1);
  const seen = (p, q) => {
    for (const w of WAYS) {
      if (V.dot(w, q) < 0.08) continue;
      let s = 0.004, ok = true;
      const a = V.mad(p, q, 0.0022);
      for (let i = 0; i < 40 && s < 0.22; i++) {
        const d = all.d(a[0] + w[0] * s, a[1] + w[1] * s, a[2] + w[2] * s);
        if (d < 0.0006) {
          ok = false;
          break;
        }
        s += max(d * 0.95, 0.0015);
      }
      if (ok) return true;
    }
    return false;
  };
  const eye = v => (cache[v] < 0 ? (cache[v] = m.mat[v * 4] > 0.22 || seen(P(v), N(v)) ? 1 : 0) : cache[v]);
  for (let t = 0; t < T; t++) {
    const v = [m.idx[t * 3], m.idx[t * 3 + 1], m.idx[t * 3 + 2]];
    if (eye(v[0]) || eye(v[1]) || eye(v[2])) keep.push(...v);
    else {
      const p = V.mul(V.add(V.add(P(v[0]), P(v[1])), P(v[2])), 1 / 3), q = V.norm(V.cross(V.sub(P(v[1]), P(v[0])), V.sub(P(v[2]), P(v[0]))));
      // what slides out from under another plate when the joint bends (paint.slides) stays, though nobody sees it while he stands straight
      if (seen(p, q) || g.who(...p).reduce((a, b) => (b[1] > a[1] ? b : a), [{}, 0])[0].paint?.slides) keep.push(...v);
    }
  }
  // what that freed goes back into the budget; then only the corners that are still used
  const less = keep.length / 3 > o.tris ? thin(m.pos, Uint32Array.from(keep), o.tris, { stay: true }).idx : keep, to = new Int32Array(n).fill(-1), from = [], idx = Array.from(less, v => {
    if (to[v] < 0) {
      to[v] = from.length;
      from.push(v);
    }
    return to[v];
  });
  for (const [k, w] of [['pos', 3], ['nrm', 3], ['col', 4], ['mat', 4], ['lay', 1], ['scl', 1], ['bi', 4], ['bw', 4]]) {
    if (!m[k]) continue;
    const a = new m[k].constructor(from.length * w);
    from.forEach((v, i) => {
      for (let c = 0; c < w; c++) a[i * w + c] = m[k][v * w + c];
    });
    m[k] = a;
  }
  m.idx = Uint32Array.from(idx);
  from.forEach((_, i) => {
    if (m.mat[i * 4] < 0.62 && g.who(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]).reduce((a, b) => (b[1] > a[1] ? b : a), [{}, 0])[0].paint?.slides) m.mat[i * 4] = 0.62;
  });
  m.idx2 = o.blocks ? blocks(m) : distant(m, o.tris2);
  grain(m, g);
  const area = I => areaOf(m, I);
  console.log(`  ${o.name}: ${T} → ${keep.length / 3} seen → ${m.idx.length / 3} → ${m.idx2.length / 3} far, ${from.length} vertices, ${area(m.idx).toFixed(3)} m², far keeps ${((100 * area(m.idx2)) / area(m.idx)).toFixed(0)}%, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  return m;
}
// A pair of limbs. one(R) → a list of groups for the left side, with R for what will be the right one: they are brothers, not twins. cast: how each group is
// made, in the same order: { name, h, tris, tris2 }, so that a buckle may be cut finer than a thigh. Each knows what the others hide from it.
// swap: { left bone: right bone }
export function pair(one, cast, { sides = [0, 1], swap = {} } = {}) {
  const L = sides.map(R => one(R).map(g => (R ? mirror(g, swap) : g))), part = cast.map((_, i) => L.map(l => l[i]));
  return join(...cast.map((o, i) => {
    const rest = part.filter((_, k) => k !== i).flat();
    return forge(new Group(part[i], { k: 0.0008 }), { ...o, tris: (o.tris * sides.length) / 2, tris2: Math.round((o.tris2 * sides.length) / 2), shade: rest.length ? new Group(rest, { k: 0.0008 }) : undefined });
  }));
}
