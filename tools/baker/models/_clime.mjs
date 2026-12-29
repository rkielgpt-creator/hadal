// What the packs of the climes share (docs/CLIMES.md): feathers of the great sea pens, boulders of any stone, sheets of cloth on a line, lamps on poles.
// Everything here takes a seed, so that a second one is another one.
import { TAU, V, Group, ball, clamp, fbm, hash, lathe, lerp, noise, smooth } from '../sdf.mjs';
import { make, sheet } from '../mesh.mjs';
import { distant } from '../far.mjs';
import { crag, weather } from './_rock.mjs';
import { block, one as join, turned } from './_laid.mjs';
export const { sin, cos, abs, max, min, pow, sqrt, floor, PI, atan2, exp } = Math;
export const L_ = { STONE: 0, SAND: 1, BONE: 2, IRON: 3, BRASS: 4, CLOTH: 5, LEATHER: 6, SKIN: 7, SLIME: 8, REEF: 9, WOOD: 10, NACRE: 11, KELP: 13, ROPE: 14, FLESH: 15, GLASS: 16, FISHSKIN: 17, WAX: 18, TAR: 19, GILT: 20, BARNACLE: 21, NET: 22, SLAG: 23, SOOT: 24, IVORY: 27, MARROW: 28, MOSS: 29, LEAF: 30, OILSKIN: 31, SILVER: 32, MEMBRANE: 33, PLASTER: 34, SCALE: 35, LIME: 36, STEEL: 37, SINTER: 42, BARK: 43 };
export const mixc = (a, b, t) => a.map((v, i) => lerp(v, b[i], clamp(t)));
export const ramp3 = (a, b, c, t) => (t < 0.5 ? mixc(a, b, t * 2) : mixc(b, c, t * 2 - 1));
export const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);

// a line in space with a frame: at(v) → [place, along, side, face], for v from 0 to 1
export function spine(f, side = [1, 0, 0]) {
  return v => {
    const p = f(clamp(v)), T = V.norm(V.sub(f(clamp(v + 0.004)), f(clamp(v - 0.004)))), Z = V.norm(V.cross(side, T)), X = V.cross(T, Z);
    return [p, T, X, Z];
  };
}
// a stalk along such a line, as thick as r(v)
export const stem = (at, r, look, { sides = 7, rows = 12, from = 0, to = 1 } = {}) => sheet(sides, rows, (u, v0) => {
  const v = lerp(from, to, v0), [p, , X, Z] = at(v), a = -u * TAU, k = r(v, a);
  return V.mad(V.mad(p, X, cos(a) * k), Z, sin(a) * k);
}, (u, v) => look(lerp(from, to, v), u));

// A feather: the leaves of a sea pen on either hand of its stalk, each a crescent that overlaps the next like a slate. at: its line, len(v): how long the leaf is there,
// n: how many on a side, hue(v, u): its colour from the stalk (u 0) to the tip (1), glow(v, u): light along its lip, free: how far its tips stream in the current
export function vane(at, { n = 16, from = 0.18, to = 0.985, len, hue, glow = () => 0, free = 0.2, rise = 0.62, curl = 0.5, over = 1.9, cup = 0.35, s = 1, gone = 0, nu = 4, nv = 2, lay = L_.MEMBRANE, scl = 1.4, rough = 0.35, soft = 0.74 } = {}) {
  const out = [];
  for (let i = 0; i < n; i++) for (const q of [-1, 1]) {
    if (hash(i, q + 3, 7, s) < gone) continue;
    const v = lerp(from, to, (i + (q > 0 ? 0.25 : -0.25)) / (n - 0.5)), [p, T, X, Z] = at(clamp(v)), L = len(v) * lerp(0.9, 1.1, hash(i, q + 3, 1, s)), w = ((to - from) / n) * over * V.len(V.sub(at(1)[0], at(0)[0])) * lerp(0.75, 1, L / (len(0.4) || 1)),
      ph = hash(i, q + 3, 2, s) * TAU, e0 = rise + 0.12 * (hash(i, q + 3, 3, s) - 0.5) + 0.35 * smooth(0.8, 1, v);
    out.push(sheet(nu, nv, (u, k) => {
      const e = e0 + curl * u * u, x = L * (u - 0.16 * u * u * curl), h = k - 0.5, shape = pow(sin(PI * clamp(0.12 + 0.83 * u)), 0.62), up = L * u * sin(e) * 0.9 + w * h * shape;
      const y = cup * w * h * 1.6 + 0.12 * L * u * u + 0.05 * L * sin(u * 7 + ph) * smooth(0.2, 0.9, k) * u;
      return V.mad(V.mad(V.mad(p, X, q * (x * cos(e) + 0.02 * L)), T, up), Z, y);
    }, (u, k) => {
      const c = hue(v, u), lip = smooth(0.55, 1, k) * smooth(0.1, 0.45, u);
      return { c: V.mul(c, 0.72 + 0.4 * k + 0.12 * sin(u * 26 + ph)), rough, ao: lerp(0.45, 1, clamp(u * 1.6)), glow: glow(v, u) * (0.12 + 0.88 * lip), soft, metal: clamp((free * pow(u, 1.6)) / 1.35), lay, scl };
    }));
  }
  return join(...out);
}

// a boulder of any stone. paint: words for weather() in _rock.mjs. h: half its size
export const boulder = (half, o = {}) => {
  const { s = 1, tris = 900, h = 0.07, paint = {}, lay, scl = 2.2, extra = [], ...q } = o, g = [crag([0, half[1] * 0.72, 0], half, { s, worn: 0.06, ...q, paint: { c: [0.5, 0.5, 0.5], lay: lay === undefined ? 0 : lay, scl } }), ...extra];
  return make(new Group(g), { h, tris, ao: 0.5, crisp: { deg: 34, flat: 0.6 }, touch: weather({ s, bed: q.bed, ...paint }) });
};
// cloth, paper or hide pegged to a line from a to b: it hangs down by drop and its foot is free in the current
export const sheetOn = (a, b, drop, look, { s = 1, belly = 0.12, nu = 5, nv = 5, free = 0.5 } = {}) => sheet(nu, nv, (u, v) => {
  const p = V.lerp(a, b, u), n = V.norm([-(b[2] - a[2]), 0, b[0] - a[0]]), w = belly * drop * (sin(v * 2.6 + s) * 0.6 + 0.5 * sin(u * 5 + s * 3) * v);
  return V.mad([p[0], p[1] - drop * v * (1 - 0.03 * sin(u * 9 + s)) - 0.05 * sin(u * PI) * v, p[2]], n, w);
}, (u, v) => ({ soft: 0.7, metal: clamp((free * pow(v, 1.4)) / 1.35), ...look(u, v) }));
export const shifted = (m, d) => {
  for (let i = 0; i < m.pos.length; i++) m.pos[i] += d[i % 3];
  return m;
};
// the same thing standing at p, turned by yaw (and leaned over by lean towards where it looks)
export const stood = (m, p, yaw = 0, lean = 0, k = 1) => {
  const c = cos(yaw), t = sin(yaw), a = cos(lean), b = sin(lean), go = (A, i, move) => {
    const x = A[i] * (move ? k : 1), y0 = A[i + 1] * (move ? k : 1), z0 = A[i + 2] * (move ? k : 1), y = y0 * a - z0 * b, z = y0 * b + z0 * a;
    A[i] = c * x + t * z + (move ? p[0] : 0);
    A[i + 1] = y + (move ? p[1] : 0);
    A[i + 2] = -t * x + c * z + (move ? p[2] : 0);
  };
  for (let i = 0; i < m.pos.length; i += 3) go(m.pos, i, true), go(m.nrm, i, false);
  return m;
};
// ───── doors. A leaf of planks in a frame, painted by whoever lived behind it: w, h half as wide and as high as the leaf, hue its paint, lit: a light behind the pane over it
export function door({ w = 0.46, h = 1.02, hue = [0.4, 0.1, 0.08], s = 1, lit = 0.9, step = true, stone = [0.62, 0.6, 0.53], pane = [1, 0.72, 0.34], open = 0, knocker = true } = {}) {
  const J = 0.11, look = (k, i) => p => ({ c: V.mul(stone, k * (0.8 + 0.4 * fbm(p[0] * 4 + i, p[1] * 4, p[2] * 4, 2, s))), rough: 0.75, lay: L_.STONE, scl: 2.4 }),
    paint = i => p => { const worn = smooth(0.12, 0.4, fbm(p[0] * 7 + i * 3, p[1] * 1.6, p[2] * 7, 3, s + 3) + 0.25 * smooth(0.5, 0, p[1])); return { c: V.mul(mixc(hue, [0.3, 0.25, 0.2], worn), 0.86 + 0.25 * hash(i, 3, s)), rough: lerp(0.45, 0.8, worn), lay: L_.WOOD, scl: 2 }; };
  const leaf = [], n = 4, y0 = 0.16;
  for (let i = 0; i < n; i++) leaf.push(block([(-1 + (2 * i + 1) / n) * w, y0 + h, 0], [w / n - 0.006, h, 0.03], paint(i), { bev: 0.012 }));
  for (const y of [0.35, 1.05, 1.75]) leaf.push(block([0, y0 + y * h, 0.035], [w * 0.94, 0.055, 0.018], paint(9), { bev: 0.01 }));
  if (knocker) leaf.push(shifted(turned([[-0.02, 0.012], [0, 0.05], [0.02, 0.04], [0.035, 0.012]].map(q => q), 8, () => ({ c: [0.72, 0.5, 0.2], rough: 0.3, metal: 0.95, lay: L_.BRASS, scl: 2 })), [w * 0.62, y0 + h * 1.02, 0.07]));
  const L = join(leaf);
  if (open) { shifted(L, [w, 0, 0]); stood(L, [-w, 0, 0], -open); }
  return join(L, [-1, 1].map(q => block([q * (w + J), y0 + h * 1.0, -0.02], [J, h + 0.04, 0.1], look(1, q + 2), { bev: 0.03 })), block([0, y0 + 2 * h + 0.34 + 0.14, 0], [w + 2.6 * J, 0.13, 0.14], look(1.05, 7), { bev: 0.035 }), block([0, y0 + 2 * h + 0.03, 0], [w, 0.035, 0.08], look(0.95, 8), { bev: 0.015 }),
    block([0, y0 + 2 * h + 0.2, -0.04], [w - 0.02, 0.14, 0.012], () => ({ c: lit ? pane : [0.1, 0.12, 0.12], rough: 0.25, glow: lit, lay: L_.GLASS, scl: 2 }), { bev: 0.004 }), [-0.5, 0, 0.5].map(q => block([q * w, y0 + 2 * h + 0.2, -0.02], [0.014, 0.15, 0.014], look(0.4, 3), { bev: 0.004 })),
    open ? block([0, y0 + h, -0.1], [w, h, 0.01], () => ({ c: V.mul(pane, 0.8), rough: 0.9, glow: lit * 0.8, lay: L_.PLASTER, scl: 2 }), { bev: 0.002 }) : null,
    step ? [block([0, 0.06, 0.26], [w + 0.22, 0.1, 0.24], look(1.08, 4), { bev: 0.035, knocked: 0.03 }), block([0, -0.08, 0.52], [w + 0.4, 0.1, 0.28], look(1, 5), { bev: 0.04, knocked: 0.04 })] : null);
}
// a window with a light behind it. w, h: half its size
export const pane_ = ({ w = 0.3, h = 0.4, lit = 0.9, hue = [1, 0.74, 0.36], stone = [0.62, 0.6, 0.53], bars = 1, s = 1 } = {}) => join(
  block([0, 0, -0.03], [w, h, 0.012], () => ({ c: lit ? hue : [0.09, 0.11, 0.12], rough: 0.25, glow: lit, lay: L_.GLASS, scl: 2 }), { bev: 0.004 }), [-1, 1].map(q => block([q * (w + 0.05), 0, 0], [0.055, h + 0.1, 0.07], () => ({ c: stone, rough: 0.8, lay: L_.STONE, scl: 2.4 }), { bev: 0.018 })), [-1, 1].map(q => block([0, q * (h + 0.05), q < 0 ? 0.03 : 0], [w + 0.12, 0.05, q < 0 ? 0.11 : 0.07], () => ({ c: stone, rough: 0.8, lay: L_.STONE, scl: 2.4 }), { bev: 0.018 })),
  Array.from({ length: bars }, (_, i) => block([(-1 + (2 * (i + 1)) / (bars + 1)) * w, 0, -0.005], [0.014, h, 0.014], () => ({ c: [0.16, 0.13, 0.11], lay: L_.WOOD, scl: 2 }), { bev: 0.004 })), block([0, 0.1 * h, -0.005], [w, 0.014, 0.014], () => ({ c: [0.16, 0.13, 0.11], lay: L_.WOOD, scl: 2 }), { bev: 0.004 }));
// every mesh of a pack with its versions for the distance. lods: name → how far off it takes the far one (the lod of its kit entry)
export const pack = (M, lods, own = {}) => () => Object.fromEntries(Object.entries(M).map(([k, f]) => [k, distant(f(), { name: k, lod: lods[k] || 14, ...own[k] })]));
export { TAU, V, Group, ball, clamp, fbm, hash, lathe, lerp, noise, smooth, join, make, sheet, distant };
// every corner of a mesh as soft as this: .5 turns round the hub that its kit names, .4 nods over it (VS_MAIN in src/core/shaders.js)
export const softly = (m, k) => {
  for (let i = 3; i < m.mat.length; i += 4) m.mat[i] = k;
  return m;
};
