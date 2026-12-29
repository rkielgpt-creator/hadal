// Shapes as distance fields. A shape answers d(x, y, z): metres to its surface, negative inside. Shapes are joined into a Group, softly or hard,
// and mesh.mjs turns the group into triangles. Every shape carries paint (what it is made of) and bones (what moves it).
//
//   const g = new Group([
//     ball([0, 1.6, 0], 0.12, { k: 0.05, paint: SKIN, bone: 5 }),
//     limb([0, 1.5, 0], [0, 1.1, 0], [[0, 0.1], [0.5, 0.14, 0.1], [1, 0.09]], { paint: SKIN, bone: [[2, 0], [1, 1]] }),
//     cut(box([0, 1.6, 0.1], [0.05, 0.01, 0.1], 0.004, { paint: MOUTH })),
//   ]);
//
// Options every shape takes:
//   k      metres over which it melts into what came before it (0.004)
//   mk     the same for its paint alone (half of k)
//   paint  { c: [r, g, b] as seen on screen, rough, metal, glow, soft, lay, scl, bump(x, y, z) metres outward, tone(x, y, z) → multiplies c }
//          and, for meshes that get a picture of their surface (atlas.mjs), asked at every point of the picture:
//          fine(x, y, z, own) relief in metres too small for triangles: scratches, stitches, pores
//          look(t, x, y, z, own) the last word on a point, changed in place: t.c, t.rough, t.metal. It may read t.p where it is (use this for what should
//          differ from side to side), t.n which way it faces, t.edge -1..1 (+ on ridges, - in creases, 3 mm across), t.form the same 14 mm across,
//          t.ao how much sky it sees, t.h its fine relief
//          x, y, z are where the shape was written, before mirror() and put(). own() gives the shape's own coordinates: a box or a plate its three
//          axes, a ball the same, and everything with a length [angle round it, metres along it, metres from its middle]
//   bone   a bone, or [[bone, t], ...] along the shape's own length, 0..1
//   stiff  true: its bones are not smoothed into its neighbours' (plates, horns, tools)
// mirror() turns fine, look and own with the shape. bump and tone it leaves where they are, unless the paint says own: true
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  mad: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => V.mul(a, 1 / (V.len(a) || 1)),
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
const { min, max, abs, sqrt, sin, cos, floor, PI } = Math;
export const TAU = PI * 2;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// ───── noise. The same numbers on every machine: whole-number hashes only
const hash = (x, y, z, s) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(s, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 16), 1103515245);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
export { hash };
export function noise(x, y, z, s = 0) {
  const i = floor(x), j = floor(y), k = floor(z), f = x - i, g = y - j, h = z - k,
    u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), H = (a, b, c) => hash(i + a, j + b, k + c, s);
  return lerp(lerp(lerp(H(0, 0, 0), H(1, 0, 0), u), lerp(H(0, 1, 0), H(1, 1, 0), u), v), lerp(lerp(H(0, 0, 1), H(1, 0, 1), u), lerp(H(0, 1, 1), H(1, 1, 1), u), v), w) * 2 - 1;
}
export function fbm(x, y, z, o = 3, s = 0) {
  let r = 0, a = 0.5;
  for (let i = 0; i < o; i++) {
    r += a * noise(x, y, z, s + i);
    x *= 2.03;
    y *= 2.03;
    z *= 2.03;
    a *= 0.5;
  }
  return r;
}
export const ridge = (x, y, z, o = 3, s = 0) => {
  let r = 0, a = 0.5;
  for (let i = 0; i < o; i++) {
    r += a * (1 - abs(noise(x, y, z, s + i)) * 2);
    x *= 2.03;
    y *= 2.03;
    z *= 2.03;
    a *= 0.5;
  }
  return r;
};
// distance to the nearest and second nearest of scattered points, and a number that belongs to the nearest
export function cells(x, y, z, s = 0) {
  const i = floor(x), j = floor(y), k = floor(z);
  let a = 9, b = 9, id = 0;
  for (let u = -1; u < 2; u++)
    for (let v = -1; v < 2; v++)
      for (let w = -1; w < 2; w++) {
        const X = i + u, Y = j + v, Z = k + w, dx = X + hash(X, Y, Z, s) - x, dy = Y + hash(X, Y, Z, s + 1) - y, dz = Z + hash(X, Y, Z, s + 2) - z, d = dx * dx + dy * dy + dz * dz;
        if (d < a) {
          b = a;
          a = d;
          id = hash(X, Y, Z, s + 3);
        } else if (d < b) b = d;
      }
  return [sqrt(a), sqrt(b), id];
}

// ───── shapes
class Shape {
  constructor(o) {
    this.k = 0.004;
    this.op = 'add';
    Object.assign(this, o);
    if (this.mk === undefined) this.mk = max(this.k * 0.5, 0.0015);
    this.bump = this.bump || (this.paint && this.paint.bump) || null;
    this.amp = this.amp || (this.paint && this.paint.amp) || (this.bump ? 0.02 : 0); // the most a bump moves the surface
  }
  // around: a ball that holds all of it
  far(x, y, z) {
    const b = this.around;
    return sqrt((x - b[0]) ** 2 + (y - b[1]) ** 2 + (z - b[2]) ** 2) - b[3];
  }
  d(x, y, z) {
    const d = this.at(x, y, z);
    return this.bump && abs(d) < this.amp * 3 + 0.01 ? d - this.bump(x, y, z) : d;
  }
  // how far along itself a point lies, 0..1, for shapes with a length
  along() {
    return 0;
  }
  own(x, y, z) {
    return [x - this.around[0], y - this.around[1], z - this.around[2]];
  }
  prune(x, y, z, R, slack) {
    return this;
  }
}
const shape = (around, at, o = {}, along, own) => {
  const s = new Shape(o);
  s.around = around;
  s.at = at;
  if (along) s.along = along;
  if (own) s.own = own;
  return s;
};
// anything of your own. around: [x, y, z, radius]
export const field = (around, at, o, along) => shape(around, at, o, along);

// three axes: `to` is where the shape's own Y points, `side` roughly where its X does
export function frame(to = [0, 1, 0], side = [1, 0, 0]) {
  const y = V.norm(to);
  let x = V.sub(side, V.mul(y, V.dot(side, y)));
  if (V.len(x) < 1e-4) x = V.cross(y, abs(y[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]);
  x = V.norm(x);
  return [x, y, V.cross(x, y)];
}
const local = (c, F, at) =>
  F
    ? (x, y, z) => {
        const a = x - c[0], b = y - c[1], e = z - c[2], [X, Y, Z] = F;
        return at(a * X[0] + b * X[1] + e * X[2], a * Y[0] + b * Y[1] + e * Y[2], a * Z[0] + b * Z[1] + e * Z[2]);
      }
    : (x, y, z) => at(x - c[0], y - c[1], z - c[2]);
const axes = o => o.F || (o.to || o.side ? frame(o.to, o.side) : null);
const flatly = (x, y, z) => [x, y, z], round_ = (x, y, z) => [Math.atan2(x, z), y, sqrt(x * x + z * z)];

// r: a radius, or three for an egg
export function ball(c, r, o = {}) {
  if (typeof r === 'number') return shape([...c, r], (x, y, z) => sqrt((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) - r, o);
  const [a, b, e] = r, small = min(a, b, e);
  return shape([...c, max(a, b, e)], local(c, axes(o), (x, y, z) => {
    const k0 = sqrt((x / a) ** 2 + (y / b) ** 2 + (z / e) ** 2), k1 = sqrt((x / (a * a)) ** 2 + (y / (b * b)) ** 2 + (z / (e * e)) ** 2);
    return k1 < 1e-6 ? -small : (k0 * (k0 - 1)) / k1;
  }), o, null, local(c, axes(o), flatly));
}
export const box = (c, h, r = 0.005, o = {}) =>
  shape([...c, V.len(h)], local(c, axes(o), (x, y, z) => {
    const a = abs(x) - h[0] + r, b = abs(y) - h[1] + r, e = abs(z) - h[2] + r;
    return sqrt(max(a, 0) ** 2 + max(b, 0) ** 2 + max(e, 0) ** 2) + min(max(a, b, e), 0) - r;
  }), o, local(c, axes(o), (x, y) => clamp(y / (2 * h[1]) + 0.5)), local(c, axes(o), flatly));
// a round bar from a to b, thicker at one end if you like
export function bar(a, b, r1, r2 = r1, o = {}) {
  const ba = V.sub(b, a), l2 = V.dot(ba, ba) || 1e-9, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  return shape([...V.lerp(a, b, 0.5), sqrt(l2) / 2 + max(r1, r2)], (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2], Y = px * ba[0] + py * ba[1] + pz * ba[2], Z = Y - l2,
      qx = px * l2 - ba[0] * Y, qy = py * l2 - ba[1] * Y, qz = pz * l2 - ba[2] * Y, x2 = qx * qx + qy * qy + qz * qz, y2 = Y * Y * l2, z2 = Z * Z * l2, k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(Z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(Y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
    return (sqrt(x2 * a2 * il2) + Y * rr) * il2 - r1;
  }, o, (x, y, z) => clamp(((x - a[0]) * ba[0] + (y - a[1]) * ba[1] + (z - a[2]) * ba[2]) / l2), local(a, frame(ba, o.side), round_));
}
// a straight limb whose thickness changes on the way: prof is [[t, rx, rz], ...], t 0 at a and 1 at b. `side` is where rx is measured
export function limb(a, b, prof, o = {}) {
  const L = V.len(V.sub(b, a)), F = frame(V.sub(b, a), o.side || [1, 0, 0]), P = prof.map(([t, x, z]) => [t, x, z === undefined ? x : z]), R = max(...P.map(p => max(p[1], p[2])));
  const size = t => {
    let i = 0;
    while (i < P.length - 2 && t > P[i + 1][0]) i++;
    const p = P[i], q = P[min(i + 1, P.length - 1)], u = smooth(p[0], q[0] + 1e-6, t);
    return [lerp(p[1], q[1], u), lerp(p[2], q[2], u)];
  };
  return shape([...V.lerp(a, b, 0.5), L / 2 + R], local(a, F, (x, y, z) => {
    const t = clamp(y / L), [rx, rz] = size(t), over = y < 0 ? -y : y > L ? y - L : 0, e = over * (min(rx, rz) / max(rx, rz));
    // the ends are rounded: past them, distance along counts like distance out
    const X = x / rx, Z = z / rz, E = e / min(rx, rz), k0 = sqrt(X * X + Z * Z + E * E), k1 = sqrt((X / rx) ** 2 + (Z / rz) ** 2 + (E / min(rx, rz)) ** 2);
    return k1 < 1e-6 ? -min(rx, rz) : ((k0 * (k0 - 1)) / k1) * 0.9;
  }), o, local(a, F, (x, y) => clamp(y / L)), local(a, F, round_));
}
// a curve through points, thickness r (number, list, or t → metres)
export function curve(pts, n) {
  const out = [], m = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * m, k = min(floor(u), m - 1), t = u - k, p = j => pts[clamp(j, 0, m)], a = p(k - 1), b = p(k), c = p(k + 1), d = p(k + 2);
    out.push([0, 1, 2].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
  }
  return out;
}
export const ramp = r =>
  typeof r === 'function' ? r : typeof r === 'number' ? () => r : t => {
    const u = clamp(t) * (r.length - 1), i = min(floor(u), r.length - 2);
    return lerp(r[i], r[i + 1], u - i);
  };
export function rope(pts, r, o = {}) {
  const n = o.n || max(4, (pts.length - 1) * 5), P = curve(pts, n), rad = ramp(r), bits = [];
  for (let i = 0; i < n; i++) bits.push(bar(P[i], P[i + 1], max(rad(i / n), 1e-4), max(rad((i + 1) / n), 1e-4)));
  const c = [0, 1, 2].map(a => (min(...P.map(p => p[a])) + max(...P.map(p => p[a]))) / 2), R = max(...P.map(p => V.len(V.sub(p, c)))) + max(...P.map((_, i) => rad(i / n)));
  let hit = 0;
  const at = (x, y, z) => {
    let d = 1e9;
    for (let i = 0; i < n; i++) {
      if (bits[i].far(x, y, z) > d) continue;
      const e = bits[i].at(x, y, z);
      if (e < d) {
        d = e;
        hit = i;
      }
    }
    return d;
  };
  // a frame that is carried along it without turning, so that a pattern can wind round it
  let frames = null, runs = null;
  const s = shape([...c, R], at, o, (x, y, z) => {
    at(x, y, z);
    return (hit + bits[hit].along(x, y, z)) / n;
  }, (x, y, z) => {
    if (!frames) {
      frames = [];
      runs = [0];
      for (let i = 0; i < n; i++) {
        const T = V.sub(P[i + 1], P[i]);
        frames.push(frame(T, i ? frames[i - 1][0] : o.side || [1, 0, 0]));
        runs.push(runs[i] + V.len(T));
      }
    }
    at(x, y, z);
    const t = bits[hit].along(x, y, z), C = V.lerp(P[hit], P[hit + 1], t), q = [x - C[0], y - C[1], z - C[2]], F = frames[hit];
    return [Math.atan2(V.dot(q, F[0]), V.dot(q, F[2])), lerp(runs[hit], runs[hit + 1], t), V.len(q)];
  });
  s.prune = (x, y, z, B, slack) => {
    // only the part of it that comes near
    const near = [];
    for (let i = 0; i < n; i++) if (bits[i].far(x, y, z) <= B + slack + s.k + s.amp) near.push(i);
    if (near.length === n || !near.length) return s;
    const t = Object.create(s);
    t.at = (x, y, z) => {
      let d = 1e9;
      for (const i of near) d = min(d, bits[i].at(x, y, z));
      return d;
    };
    return t;
  };
  return s;
}
export const ring = (c, R, r, o = {}) => shape([...c, R + r], local(c, axes(o), (x, y, z) => sqrt((sqrt(x * x + z * z) - R) ** 2 + y * y) - r), o, null, local(c, axes(o), round_));
export const drum = (c, R, h, r = 0.004, o = {}) =>
  shape([...c, sqrt(R * R + h * h)], local(c, axes(o), (x, y, z) => {
    const a = sqrt(x * x + z * z) - R + r, b = abs(y) - h + r;
    return min(max(a, b), 0) + sqrt(max(a, 0) ** 2 + max(b, 0) ** 2) - r;
  }), o, null, local(c, axes(o), round_));
// a wall turned on a wheel: line [[radius, height], ...] and how thick. shape it further with o.warp(angle, height) → metres outward, and o.lift(angle) → metres up
export function lathe(c, line, thick, o = {}) {
  const S = [];
  for (let i = 0; i + 1 < line.length; i++) S.push([line[i][0], line[i][1], line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]]);
  const ys = line.map(l => l[1]), rs = line.map(l => l[0]), my = (min(...ys) + max(...ys)) / 2, F = axes(o), up = F ? F[1] : [0, 1, 0], th = ramp(thick), warp = o.warp;
  return shape([...V.mad(c, up, my), sqrt(max(...rs) ** 2 + ((max(...ys) - min(...ys)) / 2) ** 2) + max(th(0), th(0.5), th(1)) + (o.reach || 0)], local(c, F, (x, y, z) => {
    let r = sqrt(x * x + z * z);
    if (o.lift) y -= o.lift(Math.atan2(x, z));
    if (warp) r -= warp(Math.atan2(x, z), y);
    let d = 1e9, u = 0;
    for (let i = 0; i < S.length; i++) {
      const s = S[i], a = r - s[0], b = y - s[1], t = clamp((a * s[2] + b * s[3]) / (s[2] * s[2] + s[3] * s[3] || 1)), e = (a - s[2] * t) ** 2 + (b - s[3] * t) ** 2;
      if (e < d) {
        d = e;
        u = (i + t) / S.length;
      }
    }
    return (sqrt(d) - th(u)) * (warp || o.lift ? 0.8 : 1);
  }), o, local(c, F, (x, y) => clamp((y - min(...ys)) / (max(...ys) - min(...ys)))), local(c, F, round_));
}
// a flat outline [[x, y], ...] given depth: thick (half, metres) may be a number or (x, y) → metres
export function plate(c, outline, thick, o = {}) {
  const n = outline.length, R = max(...outline.map(p => Math.hypot(p[0], p[1]))), th = typeof thick === 'function' ? thick : () => thick, r = o.round === undefined ? 0.002 : o.round, bow = o.bow, ys = outline.map(p => p[1]), y0 = min(...ys), y1 = max(...ys);
  return shape([...c, R + (o.reach || 0.05)], local(c, axes(o), (x, y, z) => {
    if (bow) z -= bow(x, y);
    let d = 1e9, s = 1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const a = outline[i], b = outline[j], ex = b[0] - a[0], ey = b[1] - a[1], wx = x - a[0], wy = y - a[1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1));
      d = min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
      const p = y >= a[1], q = y < b[1], w = ex * wy > ey * wx;
      if ((p && q && w) || (!p && !q && !w)) s = -s;
    }
    const e = s * sqrt(d) + r, f = abs(z) - th(x, y) + r;
    return (min(max(e, f), 0) + sqrt(max(e, 0) ** 2 + max(f, 0) ** 2) - r) * (bow ? 0.85 : 1);
  }), o, local(c, axes(o), (x, y) => clamp((y - y0) / (y1 - y0))), local(c, axes(o), (x, y, z) => [x, y, bow ? z - bow(x, y) : z]));
}
// a shape made hollow, its wall t metres thick each way
export function shell(s, t, o = {}) {
  const e = Object.create(s);
  Object.assign(e, o);
  const at = s.at.bind(s);
  e.at = (x, y, z) => abs(at(x, y, z)) - t;
  e.around = [...s.around.slice(0, 3), s.around[3] + t];
  return e;
}
// the same shape put to another use. What is left of it after pruning must keep that use
const used = (s, o) => {
  const e = Object.assign(Object.create(s), o);
  e.prune = (x, y, z, R, slack) => {
    const q = s.prune(x, y, z, R, slack);
    return q === s ? e : q && Object.assign(Object.create(q), o);
  };
  return e;
};
// takes away instead of adding; its paint colours the wound
export const cut = (s, o = {}) => used(s, { ...o, op: 'cut' });
// a shape, or every one in a group, with other paint, other bones: recast(man, { paint: CLAY, bone: 3 })
export const recast = (s, o) => (s instanceof Group ? new Group(s.list.map(q => recast(q, o)), { k: s.k, mk: s.mk, op: s.op }) : used(s, o));
// keeps only what lies inside it
export const only = (s, o = {}) => used(s, { ...o, op: 'only' });

// ───── the other half of a body. bones: { from: to } for those that change sides
const flipV = p => [-p[0], p[1], p[2]];
export function mirror(s, bones = {}) {
  const turn = b => (b in bones ? bones[b] : b);
  if (s instanceof Group) return Object.assign(new Group(s.list.map(q => mirror(q, bones)), {}), { k: s.k, mk: s.mk, op: s.op });
  const e = Object.create(s);
  e.at = (x, y, z) => s.at(-x, y, z);
  e.along = (x, y, z) => s.along(-x, y, z);
  e.into = (x, y, z) => (s.into ? s.into(-x, y, z) : [-x, y, z]);
  e.around = [-s.around[0], s.around[1], s.around[2], s.around[3]];
  e.prune = (x, y, z, R, slack) => {
    const q = s.prune(-x, y, z, R, slack);
    if (q === s) return e;
    const f = Object.create(e);
    f.at = (x, y, z) => q.at(-x, y, z);
    return f;
  };
  if (s.bone !== undefined) e.bone = Array.isArray(s.bone) ? s.bone.map(([b, t]) => [turn(b), t]) : turn(s.bone);
  if (s.paint && s.paint.own) {
    if (s.bump) e.bump = (x, y, z) => s.bump(-x, y, z);
    if (s.paint.tone) e.paint = { ...s.paint, tone: (x, y, z) => s.paint.tone(-x, y, z) };
  }
  return e;
}
export { flipV };

// a shape or a group picked up and set down: its own origin goes to c, its axes to F (see frame). bones: { from: to }, or one bone for all of it
export function put(s, c, F = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], bones) {
  if (Array.isArray(s)) return s.flat(9).filter(Boolean).map(q => put(q, c, F, bones));
  if (s instanceof Group) return new Group(put(s.list, c, F, bones), { k: s.k, mk: s.mk, op: s.op });
  const [X, Y, Z] = F, e = Object.create(s), into = f => (x, y, z) => {
    const a = x - c[0], b = y - c[1], d = z - c[2];
    return f(a * X[0] + b * X[1] + d * X[2], a * Y[0] + b * Y[1] + d * Y[2], a * Z[0] + b * Z[1] + d * Z[2]);
  }, wrap = q => {
    const t = Object.create(e);
    t.at = into((x, y, z) => q.at(x, y, z));
    return t;
  };
  e.at = into((x, y, z) => s.at(x, y, z));
  e.along = into((x, y, z) => s.along(x, y, z));
  e.into = into((x, y, z) => (s.into ? s.into(x, y, z) : [x, y, z]));
  if (s.bump) e.bump = into(s.bump);
  if (s.paint && s.paint.tone) e.paint = { ...s.paint, tone: into(s.paint.tone) };
  const m = s.around;
  e.around = [0, 1, 2].map(i => c[i] + m[0] * X[i] + m[1] * Y[i] + m[2] * Z[i]).concat(m[3]);
  e.prune = (x, y, z, R, slack) => {
    const q = into((a, b, d) => s.prune(a, b, d, R, slack))(x, y, z);
    return q === s ? e : wrap(q);
  };
  if (bones !== undefined && s.bone !== undefined) {
    const turn = b => (typeof bones === 'number' ? bones : b in bones ? bones[b] : b);
    e.bone = Array.isArray(s.bone) && typeof bones !== 'number' ? s.bone.map(([b, t]) => [turn(b), t]) : typeof bones === 'number' ? bones : turn(s.bone);
  }
  return e;
}

// ───── shapes joined, in order
export class Group {
  constructor(list, o = {}) {
    this.list = list.flat(9).filter(Boolean);
    this.op = 'add';
    this.k = 0.004;
    Object.assign(this, o);
    if (this.mk === undefined) this.mk = max(this.k * 0.5, 0.0015);
    const L = this.list.filter(s => s.op === 'add');
    if (!L.length) throw new Error('A group with nothing in it');
    const lo = [0, 1, 2].map(a => min(...L.map(s => s.around[a] - s.around[3]))), hi = [0, 1, 2].map(a => max(...L.map(s => s.around[a] + s.around[3]))), c = lo.map((v, a) => (v + hi[a]) / 2);
    this.lo = lo;
    this.hi = hi;
    this.around = [...c, max(...L.map(s => V.len(V.sub(s.around, c)) + s.around[3]))];
    this.amp = max(...L.map(s => s.amp || 0));
  }
  far(x, y, z) {
    return Shape.prototype.far.call(this, x, y, z);
  }
  d(x, y, z) {
    let d = 1e3;
    for (const s of this.list) {
      if (s.op === 'only') {
        d = max(d, s.d(x, y, z));
        continue;
      }
      const k = s.k, f = s.far(x, y, z) - (s.amp || 0);
      if (s.op === 'cut') {
        if (-f < d - k) continue;
        const e = -s.d(x, y, z), h = max(k - abs(d - e), 0) / k;
        d = max(d, e) + h * h * k * 0.25;
      } else {
        if (f > d + k) continue;
        const e = s.d(x, y, z), h = max(k - abs(d - e), 0) / k;
        d = min(d, e) - h * h * k * 0.25;
      }
    }
    return d;
  }
  // the same group without what cannot matter within R of a point, as long as only surfaces nearer than slack are asked about
  prune(x, y, z, R, slack) {
    const keep = [];
    for (const s of this.list) {
      const reach = R + slack + s.k + (s.amp || 0);
      if (s.op !== 'only') {
        if (s.far(x, y, z) > reach) continue;
        if (s.d(x, y, z) > reach * 1.35 + 0.01) continue;
      }
      const q = s.prune(x, y, z, R, slack + s.k);
      if (q) keep.push(q);
    }
    if (!keep.some(s => s.op === 'add')) return null;
    const g = Object.create(this);
    g.list = keep;
    return g;
  }
  // which shapes make the surface at a point, and how much of each: [[shape, share], ...]
  who(x, y, z, share = 1, out = []) {
    let d = 1e3;
    const own = [];
    for (const s of this.list) {
      if (s.op === 'only') continue;
      const e = s.op === 'cut' ? -s.d(x, y, z) : s.d(x, y, z), k = s.mk, more = s.op === 'cut' ? e - d : d - e; // how far this one is in front
      const t = clamp(0.5 + (0.5 * more) / k);
      if (s.op === 'cut') d = max(d, e);
      else d = min(d, e);
      if (t <= 0 || (s.op === 'cut' && !s.paint)) continue;
      for (const o of own) o[1] *= 1 - t;
      own.push([s, t]);
    }
    for (const [s, t] of own)
      if (t > 0.004) {
        if (s instanceof Group || s.who) s.who(x, y, z, share * t, out);
        else out.push([s, share * t]);
      }
    return out;
  }
}
// where a line from outside first meets a shape: from `far` metres out along `out`, inward past p. For laying a crack, a seam or a drip on a surface
export function land(g, p, out, far = 0.15) {
  const n = V.norm(out);
  let a = far;
  for (let i = 0; i < 60 && a > -far; i++) {
    const d = g.d(...V.mad(p, n, a));
    if (d < 0.0004) break;
    a -= max(d * 0.7, 0.0005);
  }
  return V.mad(p, n, a);
}
