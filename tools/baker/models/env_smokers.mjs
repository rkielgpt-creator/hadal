// What the hot springs made of the Foundry's ground: chimneys, and the worms that live on their heat. They stand in the places of older models, box for box.
// A chimney is a bundle of pipes. Each grew where the water came through, against the one before it, and has a mouth of its own. Shelves stick out where the
// water found its way sideways, and stone hangs from their rims in drops.
import { Group, V, TAU, ball, cells, clamp, cut, fbm, field, hash, lerp, limb, noise, smooth } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { distant } from '../far.mjs';
import { far, stalk } from './_growth.mjs';
const { sin, cos, abs, max, min, atan2, hypot, sqrt, exp } = Math;
const SINTER = 42;

// ───── the pipes. { at: [x, z] of its foot, top: [x, y, z], r: [at the foot, at the mouth], y: where it starts, if not at the ground, s }
class Pipes {
  constructor(list) {
    this.list = list.map((p, i) => ({ y: -0.6, s: i * 7 + 3, bow: 0.1, ...p }));
  }
  // where the middle of one is at a height, and how thick it is there
  mid(p, y) {
    const t = clamp((y - p.y) / (p.top[1] - p.y)), b = p.bow * sin(t * 3.14159);
    return [lerp(p.at[0], p.top[0], t) + b * noise(y * 0.7, p.s, 1.5) * 2, lerp(p.at[1], p.top[2], t) + b * noise(y * 0.7, p.s, 8.5) * 2];
  }
  thick(p, y) {
    const t = clamp((y - p.y) / (p.top[1] - p.y)), swell = 0.17 * noise(y * 0.9, p.s, 4.5) + 0.08 * noise(y * 2.6, p.s, 9.5);
    return lerp(p.r[0], p.r[1], t ** 0.7) * (1 + swell) * (1 - 0.14 * smooth(p.top[1] - p.r[1] * 1.8, p.top[1], y));
  }
  one(p, x, y, z) {
    const Y = clamp(y, p.y, p.top[1]), [cx, cz] = this.mid(p, Y), X = x - cx, Z = z - cz, l = hypot(X, Z), r = this.thick(p, Y);
    // not round: every pipe is flattened and dented in its own way, and its lip has broken away unevenly
    const o = l > r * 3 ? 0 : noise((X / (l || 1)) * 1.3 + p.s, Y * 0.8, (Z / (l || 1)) * 1.3, 77), h = l - r * (1 + 0.17 * o), top = p.top[1] + 0.55 * p.r[1] * (l > r * 3 ? 0 : noise((X / (l || 1)) * 1.6, p.s, (Z / (l || 1)) * 1.6, 78) - 0.25);
    if (y > top - r * 0.2) return hypot(max(h + r * 0.2, 0), y - top + r * 0.2) - r * 0.2;
    return y < p.y ? hypot(max(h + r * 0.3, 0), y - p.y) - r * 0.3 : h * 0.9;
  }
  // the nearest two: [d, second d, which]
  near(x, y, z) {
    let a = 9, b = 9, q = null;
    for (const p of this.list) {
      const d = this.one(p, x, y, z);
      if (d < a) {
        b = a;
        a = d;
        q = p;
      } else if (d < b) b = d;
    }
    return [a, b, q];
  }
  // all of them grown together
  d(x, y, z, k = 0.09) {
    let d = 9;
    for (const p of this.list) {
      const e = this.one(p, x, y, z), h = max(k - abs(d - e), 0) / k;
      d = min(d, e) - h * h * k * 0.25;
    }
    return d;
  }
}
// grapes of stone: one size on another
const grape = (x, y, z, f, s) => {
  const a = cells(x * f, y * f, z * f, s)[0];
  return sqrt(max(1 - (a * 1.35) ** 2, 0));
};
const knobs = (x, y, z, s) => {
  const some = smooth(-0.3, 0.25, noise(x * 0.9, y * 0.6, z * 0.9, s + 2));
  return some * (0.1 * grape(x, y * 0.7, z, 2.1, s) + 0.045 * grape(x, y * 0.8, z, 4.6, s + 5)) + 0.06 * fbm(x * 1.7, y * 1.1, z * 1.7, 3, s + 9) - 0.045;
};

// ───── what they are made of. Black where the water still comes, brown and rust where it has gone, yellow and white where it seeps
const BLACK = [0.115, 0.105, 0.115], BROWN = [0.255, 0.19, 0.155], RUST = [0.45, 0.205, 0.09], OCHRE = [0.62, 0.42, 0.155], SULPHUR = [0.77, 0.65, 0.26], SALT = [0.72, 0.69, 0.62];
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
function ore(P, shelves, s) {
  const seam = (x, y, z) => {
    const [a, b] = P.near(x, y, z);
    return smooth(0.13, 0.02, b - a) * smooth(-0.25, 0.2, noise(x * 0.9, y * 0.45, z * 0.9, s + 31));
  };
  // how hot a place is: in the seams between pipes, and round the mouths
  const heat = (x, y, z) => {
    const p = P.near(x, y, z)[2], up = (p.top[1] - y) / p.r[1];
    return clamp(max(0.95 * seam(x, y, z) * smooth(-0.1, 0.5, y) * smooth(9, 5.5, y), 0.7 * exp(-max(up, 0) * 1.5) * smooth(-0.15, 0.3, noise(x * 2.6, y * 1.5, z * 2.6, s + 37))));
  };
  return {
    c: [1, 1, 1], rough: 0.82, lay: SINTER, scl: 1.15, amp: 0.13, bump: (x, y, z) => knobs(x, y, z, s),
    glow: heat,
    tone: (x, y, z) => {
      const p = P.near(x, y, z)[2], k = 0.78 + 0.45 * noise(x * 2.3, y * 2.3, z * 2.3, s + 3), run = fbm(x * 2.4, y * 0.45, z * 2.4, 3, s + 11), a = fbm(x * 0.8, y * 0.5, z * 0.8, 3, s + 21), up = (p.top[1] - y) / p.r[1];
      let c = mix(BROWN, RUST, smooth(-0.02, 0.34, a) * 0.9);
      c = mix(c, OCHRE, smooth(0.12, 0.42, run) * 0.75);
      c = mix(c, BLACK, max(smooth(0.02, 0.3, -a) * 0.8, smooth(9, 2.5, up)));
      // below a shelf the water ran down and left its salts
      for (const q of shelves) c = mix(c, run > 0 ? SULPHUR : SALT, 0.7 * smooth(q.y + 0.05, q.y - 0.1, y) * smooth(q.y - 1.7, q.y - 0.3, y) * smooth(0.02, 0.22, abs(run)) * smooth(0.1, 0.7, cos(atan2(x - q.c[0], z - q.c[1]) - q.a)));
      return mix(c.map(v => v * k), [1, 0.5, 0.14], clamp(heat(x, y, z) * 1.15) ** 1.4);
    },
  };
}
// a drop of stone: five sides, from p down l metres
function drop(p, l, r, c) {
  const pos = [], nrm = [], col = [], n = 11;
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 5; i++) {
      const a = ((i + j * 0.5) / 5) * TAU, R = r * (j ? 0.55 : 1);
      pos.push(p[0] + sin(a) * R, p[1] - l * (j ? 0.42 : -0.04), p[2] + cos(a) * R);
      nrm.push(sin(a) * 0.98, -0.18, cos(a) * 0.98);
      col.push(...mix(c, SALT, j ? 0.35 : 0), 0.8);
    }
  pos.push(p[0], p[1] - l, p[2]);
  nrm.push(0, -1, 0);
  col.push(...mix(c, SALT, 0.75), 0.6);
  const idx = [];
  for (let i = 0; i < 5; i++) idx.push(i, i + 5, (i + 1) % 5, (i + 1) % 5, i + 5, 5 + ((i + 1) % 5), i + 5, 10, 5 + ((i + 1) % 5));
  return {
    pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), col: Float32Array.from(col), mat: Float32Array.from(Array.from({ length: n }, (_, i) => [i < 5 ? 0.45 : 0.8, 0, 0, 0]).flat()),
    lay: new Uint8Array(n).fill(SINTER), scl: new Float32Array(n).fill(2.3), idx: Uint32Array.from(idx), idx2: Uint32Array.from(idx),
  };
}
// a shelf that hugs the bundle at height y: w how far it stands out, a which way, t how thick it is at the root
function shelf(P, o, paint, s) {
  const { y: Y, a: A, w: W, t: T = 0.3 } = o, mid = P.near(...o.from)[2], c = P.mid(mid, Y);
  o.c = c;
  const reach = (x, z) => {
    const a = atan2(x - c[0], z - c[1]);
    return W * (smooth(-0.55, 0.65, cos(a - A) + 0.35 * noise(sin(a) * 2, cos(a) * 2, s)) + 0.13 * noise(sin(a) * 5, cos(a) * 5, s + 3));
  };
  const at = (x, y, z) => {
    const d = P.d(x, Y - 0.1, z), w = reach(x, z), u = clamp(d / max(w, 0.05)), top = Y + 0.05 * u * u + 0.04 * fbm(x * 3, 0, z * 3, 2, s + 5), low = Y - lerp(T, 0.075, u ** 0.6), r = 0.035;
    const e = d - w + r, f = abs(y - (top + low) / 2) - (top - low) / 2 + r;
    return (min(max(e, f), 0) + hypot(max(e, 0), max(f, 0)) - r) * 0.8;
  };
  const drops = [];
  // drops, longest where the water is
  const n = Math.round(9 * W + 3);
  for (let i = 0; i < n; i++) {
    const a = A + ((i + 0.5) / n - 0.5) * 2.7 + 0.2 * (hash(i, 1, 0, s) - 0.5), S = sin(a), C = cos(a);
    let r = 0;
    while (r < 3 && P.d(c[0] + S * r, Y - 0.1, c[1] + C * r) < reach(c[0] + S * r, c[1] + C * r) * (0.62 + 0.25 * hash(i, 2, 0, s))) r += 0.03;
    if (reach(c[0] + S * r, c[1] + C * r) < 0.18) continue;
    const x = c[0] + S * r, z = c[1] + C * r, l = (0.16 + 0.5 * hash(i, 3, 0, s) ** 1.6) * (0.6 + 0.6 * W);
    drops.push(drop([x, Y - 0.08, z], l, 0.05 + 0.09 * l, mix(BROWN, OCHRE, hash(i, 4, 0, s))));
  }
  return [field([c[0], Y - 0.1, c[1], 2.4], at, { k: 0.1, paint }), drops];
}
// the mouths: a throat that goes down into the fire
const throats = (P, s) =>
  P.list.map((p, i) => {
    const [x, y, z] = p.top, r = p.r[1], [bx, bz] = P.mid(p, y - r * 2.6), q = P.mid(p, y);
    return cut(limb([bx, y - r * 2.4, bz], [q[0], y + r * 0.7, q[1]], [[0, r * 0.3], [0.5, r * 0.52], [1, r * 0.98]], { k: 0.04, paint: { c: [1, 0.42, 0.09], rough: 0.9, lay: SINTER, scl: 2.4, glow: (a, b, c) => 0.95 * smooth(y + r * 0.1, y - r * 0.7, b), tone: (a, b, c) => { const t = smooth(y - r * 0.7, y + r * 0.1, b); return [lerp(1, 0.13, t), lerp(1, 0.28, t), lerp(1, 1.2, t)]; } } }));
  });
// the heap they stand on: what broke off and grew together again
const heap = (R, H, paint, s, at = [0, 0]) =>
  field([at[0], 0, at[1], R + 0.4], (x, y, z) => {
    const X = x - at[0], Z = z - at[1], a = atan2(X, Z), r = hypot(X, Z) / (R * (1 + 0.16 * noise(sin(a) * 1.6, cos(a) * 1.6, s)));
    return max((y - H * (1 - smooth(0.25, 1.02, r)) + 0.12 * r) * 0.72 - 0.16 * grape(x, y * 0.5, z, 1.5, s + 3) * smooth(1.1, 0.8, r), r * R - R * 1.04, -0.55 - y);
  }, { k: 0.22, paint });

// v on a face that looks up gets what settles there, one that looks down is burnt
const settle = s => v => {
  const up = v.n[1], [x, y, z] = v.p, n = fbm(x * 1.9, y * 1.9, z * 1.9, 3, s + 51), k = smooth(0.45, 0.85, up) * (1 - clamp(v.glow * 2));
  v.c = mix(v.c, n > 0.02 ? OCHRE : SALT, 0.62 * k * smooth(0.0, 0.16, abs(n - 0.02)));
  v.c = mix(v.c, BLACK, 0.45 * smooth(-0.3, -0.8, up) * (1 - clamp(v.glow * 2)));
  if (v.edge > 0.25 && v.glow < 0.2) v.c = v.c.map(c => c * (1 + 0.35 * smooth(0.25, 0.8, v.edge)));
};

export const M = {};
const chimney = (name, o) =>
  (M[name] = () => {
    const P = new Pipes(o.pipes), S = o.shelves || [], paint = ore(P, S, o.s);
    // its box is not the bundle's own: the grapes and shelves stand out of it
    const [lo, hi] = P.list.reduce(([a, b], p) => [a.map((v, i) => min(v, [min(p.at[0], p.top[0]), p.y, min(p.at[1], p.top[2])][i] - p.r[0])), b.map((v, i) => max(v, [max(p.at[0], p.top[0]), p.top[1], max(p.at[1], p.top[2])][i] + p.r[0]))], [[9, 9, 9], [-9, -9, -9]]);
    const c = lo.map((v, i) => (v + hi[i]) / 2), body = field([...c, V.len(V.sub(hi, c)) + 0.2], (x, y, z) => P.d(x, y, z), { k: 0.1, paint });
    const shelves = S.map((q, i) => shelf(P, q, paint, o.s + 60 + i * 9));
    return join(make(new Group([body, heap(...o.heap, paint, o.s + 41), shelves.map(q => q[0]), throats(P, o.s)]), { name, h: o.h, tris: o.tris, tris2: 900, ao: 0.8, touch: settle(o.s) }), shelves.map(q => q[1]));
  });
chimney('ven_smoker', {
  s: 11, h: 0.055, tris: 9600, heap: [1.55, 0.75],
  pipes: [
    { at: [0, 0], top: [0.35, 8.5, -0.2], r: [0.98, 0.36], bow: 0.22 },
    { at: [0.55, 0.3], top: [1.5, 5.2, 0.72], r: [0.56, 0.24], bow: 0.16 },
    { at: [-0.5, 0.15], top: [-1.25, 6.35, 0.3], r: [0.58, 0.27], bow: 0.18 },
    { at: [-0.1, -0.55], top: [-0.35, 4.4, -1.25], r: [0.5, 0.22] },
    { at: [0.65, -0.5], top: [0.95, 3.3, -0.98], r: [0.42, 0.18] },
    { at: [0.1, 0.75], top: [0.25, 2.9, 1.12], r: [0.44, 0.18] },
    { at: [-0.85, 0.65], top: [-1.2, 2.1, 0.95], r: [0.36, 0.15] },
    { at: [0.42, 0.05], top: [0.82, 7.1, 0.1], r: [0.26, 0.15], y: 3.4, bow: 0.06 },
    { at: [-0.32, -0.2], top: [-0.22, 7.6, -0.35], r: [0.24, 0.14], y: 4.4, bow: 0.05 },
    { at: [-0.95, -0.4], top: [-1.4, 2.9, -0.7], r: [0.34, 0.14] },
    { at: [1.1, 0.5], top: [1.5, 1.7, 0.5], r: [0.28, 0.12] },
  ],
  shelves: [{ y: 2.85, a: 0.75, w: 0.62, from: [0.6, 2.5, 0.5] }, { y: 4.35, a: -2.3, w: 0.5, from: [0, 4.3, 0] }, { y: 6.0, a: 1.7, w: 0.42, from: [0.3, 6, 0], t: 0.24 }],
});
chimney('ven_smokerb', {
  s: 23, h: 0.045, tris: 6400, heap: [1.12, 0.6],
  pipes: [
    { at: [-0.3, 0], top: [-0.76, 5.2, 0.2], r: [0.66, 0.26], bow: 0.18 },
    { at: [0.4, 0.05], top: [0.82, 3.7, -0.15], r: [0.56, 0.23], bow: 0.12 },
    { at: [0.1, 0.45], top: [0.3, 2.35, 0.98], r: [0.4, 0.17] },
    { at: [-0.62, -0.42], top: [-0.98, 2.9, -0.72], r: [0.34, 0.15] },
    { at: [0.2, -0.5], top: [0.3, 1.9, -0.95], r: [0.32, 0.14] },
    { at: [-0.42, 0.1], top: [-0.42, 4.3, 0.42], r: [0.22, 0.13], y: 2.1, bow: 0.05 },
    { at: [-0.75, 0.45], top: [-1.02, 1.35, 0.78], r: [0.26, 0.12] },
  ],
  shelves: [{ y: 2.35, a: 0.4, w: 0.42, from: [0.2, 2.2, 0.2], t: 0.24 }, { y: 3.35, a: -1.6, w: 0.36, from: [-0.5, 3.3, 0], t: 0.2 }],
});
chimney('ven_crag', {
  s: 37, h: 0.028, tris: 2600, heap: [0.6, 0.3],
  pipes: [
    { at: [-0.24, 0.06], top: [-0.42, 1.72, 0.1], r: [0.25, 0.12], y: -0.3 },
    { at: [0.03, -0.15], top: [0.05, 1.25, -0.27], r: [0.21, 0.1], y: -0.3 },
    { at: [0.24, 0.09], top: [0.42, 0.95, 0.15], r: [0.19, 0.09], y: -0.3 },
    { at: [0, 0.27], top: [0, 0.75, 0.45], r: [0.17, 0.08], y: -0.3 },
    { at: [-0.42, -0.2], top: [-0.56, 0.62, -0.32], r: [0.15, 0.07], y: -0.3 },
  ],
  shelves: [{ y: 0.66, a: 1.1, w: 0.2, from: [0, 0.6, 0], t: 0.12 }],
});

// ───── tube worms: the only thing here that has come to live. White tubes, crowded, each with a red quill of fine blades that sifts the hot water
{
  const TUBE = 27, PLUSH = 25; // ivory for the tubes: a few long cracks. Velvet for the quills, which are all fine strokes
  const BLOOD = [[0.5, 0.012, 0.03], [0.66, 0.03, 0.03], [0.4, 0.01, 0.045]], PALE = [0.92, 0.6, 0.5];
  const worm = ({ a, r, h, reach, open }, s) => {
    const foot = [sin(a) * r, -0.06, cos(a) * r], turn = a + 0.7 * (hash(s, 1) - 0.5), out = [sin(turn), 0, cos(turn)], side = [cos(turn), 0, -sin(turn)], bend = 0.09 * (hash(s, 2) - 0.5), ph = hash(s, 3) * TAU;
    // it leaves the crust leaning outward and then turns up
    const path = t => V.mad(V.mad([foot[0], foot[1] + (h + 0.06) * t, foot[2]], out, reach * (1 - (1 - clamp(t)) ** 1.9)), side, bend * sin(t * 4.2 + ph) * t);
    const at = v => path(v < 0.75 ? v * 1.24 : 0.93 + (v - 0.75) * 0.28), R = 0.02 + 0.009 * hash(s, 4) + 0.004 * h, old = hash(s, 5), grey = 0.86 + 0.2 * hash(s, 6);
    const parts = [stalk(at, v => R * (0.86 + 0.16 * noise(v * 3, s, 1.5) * 2 + 0.34 * smooth(0.8, 1, v)), 4, (u, v) => {
      const k = grey * (0.86 + 0.3 * noise(v * 5, u * 2, s)), rust = smooth(0.62 + 0.3 * old, 0.02, v);
      return { c: mix([0.8, 0.75, 0.66], [0.36, 0.2, 0.1], rust * 0.9).map(c => c * k), rough: 0.5, soft: 0.2, ao: lerp(0.25, 1, smooth(0.05, 0.6, v)), lay: TUBE, scl: 2.2 };
    })];
    const top = path(1), T = V.norm(V.sub(top, path(0.94))), X = V.norm(V.cross(T, [0.3, 0.1, 1])), Y = V.cross(X, T);
    const ring = (f, o, y) => V.mad(V.mad(V.mad(top, T, y), X, cos(f) * o), Y, sin(f) * o);
    if (!open) return [...parts, far(sheet(5, 1, (u, v) => ring(-u * TAU, R * 1.2 * (1 - v), -0.06 * v), (u, v) => ({ c: mix([0.6, 0.5, 0.4], [0.03, 0.01, 0.01], v), rough: 0.7, soft: 0.2, ao: 1 - v, lay: TUBE })), 5, [0, 2, 4, 5], [0, 1], [0, 2, 4, 5], [0, 1])]; // drawn in: a dark mouth
    // the quill: six blades round a pale one, wound a little about each other, their tips at different heights
    const n = 7, L = (0.3 + 0.2 * hash(s, 7)) * smooth(0.1, 1.1, h + 0.25), red = BLOOD[(hash(s, 8) * 3) | 0], wind = 0.5 + 0.9 * hash(s, 9), B = R * (0.75 + 0.45 * hash(s, 10));
    for (let i = 0; i < n; i++) {
      const pale = i === 0, f0 = ((i + 0.4 * (hash(s + i, 11) - 0.5)) / n) * TAU, l = L * (pale ? 1 : lerp(0.66, 1.05, hash(s + i, 12))), W = R * (pale ? 0.42 : lerp(0.75, 1.05, hash(s + i, 13))), fray = pale ? 0 : hash(s + i, 14) ** 2, tint = 0.75 + 0.5 * hash(s + i, 15);
      parts.push(far(sheet(1, 3, (u, v) => {
        const q = clamp(v), o = R * 0.6 + B * sin(min(1, q * 1.25) * 2.2) - (R * 0.6 + B * 0.55) * smooth(0.45, 1, q) * (1 - fray * 1.5), w = W * (0.6 + 0.7 * sin(min(1, 0.12 + q * 0.95) * 3.1)) * (1 - 0.8 * smooth(0.68, 1, q)) * (u - 0.5) * 2, f = f0 + wind * q;
        return V.mad(V.mad(ring(f, o, l * v - 0.015), X, -sin(f) * w), Y, cos(f) * w);
      }, (u, v) => ({ c: (pale ? mix([0.5, 0.1, 0.08], PALE, smooth(0.1, 0.6, v)) : mix(mix([0.13, 0.004, 0.016], red, smooth(0, 0.55, v)), [0.86, 0.17, 0.1], 0.55 * smooth(0.5, 1, v))).map(c => c * tint * (u ? 1.12 : 0.8)), rough: 0.55, soft: 0.78, metal: (0.07 * v) / 1.35, glow: 0.02 + 0.03 * v, ao: lerp(0.35, 1, smooth(0, 0.6, v)), lay: PLUSH, scl: 6 })), 1, [0, 1], [0, 1, 3], [0, 1], [0, 1, 3]));
    }
    return parts;
  };
  M.ven_worms = () => {
    const L = [], n = 25;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + 0.5 * hash(i, 21), out = sqrt((i + 0.4) / n), h = lerp(1.44, 0.42, out ** 1.5) * lerp(0.76, 1.05, hash(i, 22));
      L.push(worm({ a, r: 0.36 * out, h, reach: 0.34 * out * lerp(0.55, 1.15, hash(i, 23)), open: i % 8 !== 5 }, i * 17 + 5));
    }
    // and between them the stumps of the dead ones, and the young
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39996 + 1.3, r = 0.44 * sqrt((i + 1.5) / 17), h = 0.12 + 0.34 * hash(i, 24) * (1.3 - r), R = 0.018 + 0.012 * hash(i, 25), lean = 0.5 * r + 0.12 * (hash(i, 26) - 0.5), k = 0.7 + 0.35 * hash(i, 27);
      L.push(far(sheet(3, 1, (u, v) => [sin(a) * (r + lean * h * 2 * v) + cos(-u * TAU + i) * R * (1 + 0.2 * v), -0.04 + (h + 0.04) * v + 0.03 * v * sin(u * TAU + i), cos(a) * (r + lean * h * 2 * v) + sin(-u * TAU + i) * R * (1 + 0.2 * v)], (u, v) => ({ c: mix([0.3, 0.17, 0.09], [0.66, 0.58, 0.47], v).map(c => c * k), rough: 0.65, soft: 0.1, ao: lerp(0.3, 0.9, v), lay: TUBE, scl: 2.2 })), 3, [0, 1, 2, 3], i & 1 ? [0] : [0, 1], [0, 1, 2, 3], [0, 1]));
    }
    // the crust they are rooted in
    const paint = { c: [1, 1, 1], rough: 0.85, lay: SINTER, scl: 2.4, amp: 0.05, bump: (x, y, z) => 0.05 * grape(x, y, z, 6, 5), tone: (x, y, z) => mix(mix(BROWN, BLACK, smooth(0.1, -0.2, noise(x * 4, y * 4, z * 4, 3))), SULPHUR, 0.4 * smooth(0.2, 0.5, noise(x * 5, y * 5, z * 5, 9))) };
    const crust = make(new Group([ball([0, -0.05, 0], [0.5, 0.13, 0.48], { paint }), ball([0.3, -0.05, 0.22], [0.26, 0.12, 0.22], { k: 0.08, paint }), ball([-0.28, -0.05, -0.2], [0.27, 0.1, 0.24], { k: 0.08, paint })]), { name: 'ven_worms, crust', h: 0.03, tris: 260, tris2: 60, tris3: 130, ao: 0.2 });
    const m = join(crust, L);
    console.log(`  ven_worms: ${m.idx.length / 3} → ${m.idx3.length / 3} → ${m.idx2.length / 3} triangles, ${m.lay.length} vertices`);
    return m;
  };
}

const lod = { ven_crag: 12, ven_smokerb: 17, ven_smoker: 20 };
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) out[k] = lod[k] ? distant(M[k](), { name: k, lod: lod[k] }) : M[k]();
  return out;
};
