// What hangs overhead (src/game/loads.js): a ship's anchor, a bell, a stone in its roots, a ladle of metal, and the lines that hold them.
// Each stands on y 0, the point that meets the ground first, and is held at its top. The lines start at y 0 and go up into the sea.
import { Group, V, TAU, ball, bar, box, cells, clamp, cut, drum, fbm, hash, lathe, lerp, limb, noise, plate, ridge, ring, rope, smooth } from '../sdf.mjs';
import { join, make, sheet } from '../mesh.mjs';
import { crag } from './_rock.mjs';
import { barnacles, LAY, M as STUFF } from './_parts.mjs';
const { sin, cos, abs, max, min, PI, sqrt } = Math;
const UP = 42; // metres of line

// ───── what things are made of
const RUST = {
  c: [0.2, 0.17, 0.155], rough: 0.7, metal: 0.55, lay: LAY.iron, scl: 2.6, amp: 0.016, bump: (x, y, z) => 0.012 * fbm(x * 9, y * 9, z * 9, 3, 5) + 0.006 * ridge(x * 4, y * 14, z * 4, 2, 8),
  tone: (x, y, z) => { const r = smooth(-0.05, 0.3, fbm(x * 2.4, y * 1.5, z * 2.4, 3, 12)), k = 0.85 + 0.4 * noise(x * 7, y * 7, z * 7, 2); return [k * (1 + r * 1.35), k * (1 + r * 0.3), k * (1 - r * 0.25)]; },
};
const EDGE = { ...RUST, c: [0.36, 0.33, 0.3], rough: 0.45, metal: 0.85 };
const OAK = { c: [0.24, 0.18, 0.125], rough: 0.85, lay: LAY.wood, scl: 2.2, amp: 0.012, bump: (x, y, z) => 0.01 * ridge(x * 16, y * 16, z * 1.6, 2, 3), tone: (x, y, z) => 0.7 + 0.55 * fbm(x * 9, y * 9, z * 1.3, 3, 4) };
const HEMP = { c: [0.42, 0.33, 0.2], rough: 0.92, lay: LAY.rope, scl: 6, tone: (x, y, z) => 0.8 + 0.3 * noise(x * 9, y * 2.3, z * 9, 3) };
const WEED = (u, v, s) => ({ c: [lerp(0.13, 0.3, v) * (s ? 0.7 : 1), lerp(0.16, 0.25, v), 0.07], rough: 0.5, soft: 0.7, ao: 0.5 + 0.5 * v, lay: LAY.kelp, scl: 3 });
// a strip of weed from p, l metres long, hanging and a little curled
const weed = (p, l, a, w = 0.07) => sheet(2, 7, (u, v) => { const s = (u - 0.5) * 2 * w * Math.pow(sin(PI * min(0.97, 0.12 + v * 0.85)), 0.6), b = 0.16 * l * v * v + 0.03 * sin(v * 9 + a * 3), t = a + 0.9 * v; return [p[0] + sin(a) * b + cos(t) * s, p[1] - l * v, p[2] + cos(a) * b - sin(t) * s]; }, WEED, 0.006);
// a tube along f(v) → [x, y, z], made of triangles directly. when: 'near' or 'far' if only one of the two versions of the mesh has it
const tube = (f, r, nu, nv, look, when) => {
  const rad = typeof r === 'function' ? r : () => r, e = 1e-3;
  const m = sheet(nu, nv, (u, v) => {
    const p = f(v), t = V.norm(V.sub(f(v + e), f(v - e))), x = V.norm(V.cross(t, abs(t[1]) > 0.9 ? [0.3, 0, 1] : [0, 1, 0])), z = V.cross(t, x), a = -u * TAU, q = rad(v);
    return [0, 1, 2].map(i => p[i] + (x[i] * cos(a) + z[i] * sin(a)) * q);
  }, look);
  m.idx2 = when === 'near' ? new Uint32Array(0) : m.idx;
  if (when === 'far') m.idx = new Uint32Array(0);
  return m;
};
const iron = s => (u, v) => { const r = smooth(-0.1, 0.3, noise(v * 5 + s, u * 3, s * 1.7, 4)), k = 0.8 + 0.35 * noise(v * 11, u * 5, s, 6); return { c: [0.2 * k * (1 + r * 1.2), 0.17 * k * (1 + r * 0.25), 0.155 * k], rough: 0.62, metal: 0.6, ao: 0.8, lay: LAY.iron, scl: 4 }; };
// one link: a wire bent into a long ring. F: its middle, which way it is long, which way it is wide
const link = (c, y, x, s, k, sides = 5, n = 12) => tube(v => { const a = v * TAU, w = 0.085 * s, l = 0.085 * s; return V.add(c, V.add(V.mul(x, sin(a) * w), V.mul(y, cos(a) * w + Math.sign(cos(a)) * l * smooth(0, 0.35, abs(cos(a)))))); }, 0.032 * s, sides, n, iron(k), 'near');

const M = {};
// ───── an old anchor, crown down, a stock of oak through its neck
M.lod_anchor = () => {
  const arm = s => {
    const P = [[0, 0.13, 0], [s * 0.42, 0.17, 0], [s * 0.82, 0.42, 0], [s * 1.08, 0.86, 0], [s * 1.13, 1.12, 0]], in_ = V.norm([-s * 0.93, 0.36, 0]);
    return [rope(P, [0.15, 0.135, 0.11, 0.08, 0.022], { n: 14, k: 0.05, paint: RUST }), plate([s * 0.965, 0.8, 0], [[0, 0.36], [0.2, 0.1], [0.27, -0.12], [0.16, -0.22], [-0.16, -0.22], [-0.27, -0.12], [-0.2, 0.1]], 0.024, { to: V.norm([s * 0.36, 0.93, 0]), side: [0, 0, 1], k: 0.02, paint: EDGE })];
  };
  const iron = make(new Group([
    limb([0, 0.05, 0], [0, 2.86, 0], [[0, 0.17, 0.13], [0.12, 0.125, 0.1], [0.8, 0.09, 0.075], [1, 0.105, 0.09]], { k: 0.06, paint: RUST }), ball([0, 0.1, 0], [0.24, 0.12, 0.17], { k: 0.09, paint: RUST }), arm(1), arm(-1),
    limb([0, 2.5, -1.22], [0, 2.5, 1.22], [[0, 0.075], [0.42, 0.135, 0.15], [0.58, 0.135, 0.15], [1, 0.075]], { side: [0, 1, 0], k: 0.012, paint: OAK }), [-0.98, -0.62, -0.24, 0.24, 0.62, 0.98].map(z => ring([0, 2.5, z], 0.088 + 0.05 * smooth(1.1, 0.2, abs(z)), 0.02, { to: [0, 0, 1], paint: RUST })),
    box([0, 2.5, 0], [0.12, 0.155, 0.1], 0.02, { k: 0.01, paint: EDGE }), cut(drum([0, 2.8, 0], 0.045, 0.3, 0.005, { to: [0, 0, 1], paint: RUST })), ring([0, 3.0, 0], 0.2, 0.043, { to: [0, 0, 1], paint: EDGE }), ring([0, 3.2, 0], 0.085, 0.035, { to: [1, 0, 0], paint: RUST }),
    barnacles(26, (i, h) => { const s = h(1) < 0.5 ? -1 : 1, t = h(2), a = h(3) * TAU, x = s * (0.12 + 0.85 * t), y = 0.13 + 0.5 * t * t; return [[x + s * 0.05 * cos(a), y - 0.09 + 0.03 * t, 0.12 * sin(a) * (1 - 0.4 * t)], V.norm([s * 0.5, -0.6, sin(a)])]; }, { r: 0.05, seed: 11 }),
  ]), { name: 'lod_anchor', h: 0.024, tris: 3400, tris2: 620, ao: 0.5 });
  return join(iron, [[0.02, 2.4, 0.95, 0.85, 0.3], [-0.05, 2.38, -0.72, 0.6, 2.8], [0.05, 2.4, -0.45, 1.05, 1.4], [1.0, 0.95, 0.12, 0.55, 1.2], [-0.8, 0.42, -0.08, 0.38, 4.4], [-1.02, 0.9, 0.14, 0.75, 5.2]].map(([x, y, z, l, a]) => weed([x, y, z], l, a)));
};

// ───── a church bell. It hung in a tower that was a mast before
M.lod_bell = () => {
  const BRONZE = {
    c: [0.4, 0.28, 0.13], rough: 0.42, metal: 0.9, lay: LAY.brass, scl: 2.2, amp: 0.012, bump: (x, y, z) => 0.005 * fbm(x * 7, y * 7, z * 7, 3, 9),
    // green runs down it from the shoulder and up it from the lip, and the lip itself is worn bright
    tone: (x, y, z) => { const a = Math.atan2(x, z), run = smooth(-0.12, 0.3, fbm(a * 2.6, y * 0.35, 3, 3, 41) + 0.22 * smooth(1.0, 1.75, y) + 0.12 * smooth(0.5, 0.1, y)), lip = smooth(0.16, 0.04, y), k = 0.85 + 0.35 * noise(x * 5, y * 2, z * 5, 2), v = run * (1 - lip * 0.8); return [k * (1 - v * 0.62 + lip * 0.35), k * (1 + v * 0.42 + lip * 0.25), k * (1 + v * 1.75)]; },
  };
  const line = [[1.13, 0.03], [1.055, 0.2], [0.93, 0.48], [0.8, 0.86], [0.725, 1.24], [0.655, 1.55], [0.5, 1.76], [0.26, 1.86], [0.01, 1.88]], at = (a, y, r) => [sin(a) * r, y, cos(a) * r], R = y => { let i = 0; while (i < line.length - 2 && y > line[i + 1][1]) i++; return lerp(line[i][0], line[i + 1][0], (y - line[i][1]) / (line[i + 1][1] - line[i][1])); };
  const hoop = (y, r) => ring([0, y, 0], R(y) + 0.03, r, { k: 0.012, paint: BRONZE });
  // round the waist: a boat, a fish, a hand, three times over
  const signs = [0, 1, 2].map(i => { const b = i * TAU / 3, p = (a, y, o = 0.045) => at(b + a, y, R(y) + o); return [
    rope([p(-0.3, 0.78), p(-0.16, 0.68), p(0.06, 0.68), p(0.2, 0.79)], [0.022, 0.04, 0.04, 0.022], { k: 0.014, paint: BRONZE }), bar(p(-0.05, 0.7), p(-0.05, 1.02), 0.02, 0.014, { k: 0.01, paint: BRONZE }), rope([p(-0.05, 1), p(0.1, 0.9), p(0.08, 0.78)], 0.015, { k: 0.01, paint: BRONZE }),
    ball(p(0.72, 0.84, 0.03), [0.14, 0.05, 0.035], { side: [cos(b + 0.72), 0, -sin(b + 0.72)], k: 0.012, paint: BRONZE }), bar(p(0.87, 0.84), p(0.95, 0.9), 0.02, 0.012, { k: 0.01, paint: BRONZE }), bar(p(0.87, 0.84), p(0.95, 0.78), 0.02, 0.012, { k: 0.01, paint: BRONZE }),
    ball(p(1.45, 0.8, 0.03), [0.055, 0.06, 0.035], { side: [cos(b + 1.45), 0, -sin(b + 1.45)], k: 0.012, paint: BRONZE }), [-0.055, -0.02, 0.018, 0.055].map((d, j) => bar(p(1.45 + d, 0.83), p(1.45 + d * 1.5, 0.95 - 0.02 * abs(j - 1.5)), 0.014, 0.011, { k: 0.008, paint: BRONZE })),
  ]; });
  return make(new Group([
    lathe([0, 0, 0], line, [0.062, 0.05, 0.04, 0.036, 0.036, 0.045], { paint: BRONZE }), ring([0, 0.075, 0], 1.12, 0.05, { k: 0.03, paint: { ...BRONZE, rough: 0.24 } }), hoop(0.42, 0.018), hoop(0.5, 0.012), hoop(1.16, 0.014), hoop(1.24, 0.022), hoop(1.32, 0.014), hoop(1.58, 0.02), signs,
    // the loops it hangs by, the stock over them, its straps, and the eye the line goes through
    [0, 1, 2].map(i => ring([0, 1.98, 0], 0.15, 0.042, { to: [cos(i * 1.047), 0, sin(i * 1.047)], k: 0.03, paint: BRONZE })), box([0, 2.27, 0], [0.86, 0.13, 0.14], 0.03, { paint: { ...OAK, bump: (x, y, z) => 0.01 * ridge(x * 1.6, y * 16, z * 16, 2, 3), tone: (x, y, z) => 0.7 + 0.55 * fbm(x * 1.3, y * 9, z * 9, 3, 4) } }),
    [-0.22, 0.22].map(x => [box([x, 2.2, 0], [0.035, 0.27, 0.165], 0.012, { paint: RUST }), ball([x, 2.44, 0.1], 0.032, { paint: EDGE }), ball([x, 2.44, -0.1], 0.032, { paint: EDGE })]), [-0.78, 0.78].map(x => ring([x, 2.27, 0], 0.168, 0.02, { to: [1, 0, 0], paint: RUST })), ring([0, 2.5, 0], 0.13, 0.036, { to: [1, 0, 0], k: 0.02, paint: RUST }),
    // the tongue
    ring([0, 1.76, 0], 0.07, 0.022, { to: [0, 0, 1], paint: RUST }), limb([0, 1.7, 0], [0.05, 0.4, 0.03], [[0, 0.028], [0.7, 0.045], [1, 0.05]], { paint: RUST }), ball([0.055, 0.28, 0.03], [0.13, 0.16, 0.13], { k: 0.04, paint: EDGE }), limb([0.055, 0.2, 0.03], [0.06, 0.03, 0.03], [[0, 0.05], [1, 0.035]], { k: 0.03, paint: RUST }),
  ]), { name: 'lod_bell', h: 0.026, tris: 6200, tris2: 900, ao: 0.6 });
};

// ───── a stone that came up with the roots that held it
{
  const O = [0, 1.12, 0], K = 7, ang = i => i * TAU / K + 0.35 * noise(i * 3.1, 1, 2), fat = i => 0.8 + 0.5 * hash(i, 3, 1, 4);
  // where finger i lies, t 0 at the wrist and 1 at its tip
  const lie = (i, t, off) => { const b = lerp(1.35, -0.85 - 0.35 * hash(i, 1, 1, 9), Math.pow(t, 0.8)), a = ang(i) + 0.4 * sin(t * 4 + i * 2) * t, r = 1.13 + off + 0.05 * sin(i * 5 + t * 7); return V.add(O, [sin(a) * cos(b) * r, sin(b) * r, cos(a) * cos(b) * r]); };
  M.lod_stone = () => make(new Group([
    crag(O, [1.08, 1.04, 1.1], { s: 23, cuts: 26, bed: 0.75, ledge: 0.05, joint: 2.2, gape: 0.02, chip: 1, bite: 0.08, keep: 0.9, worn: 0.08 }),
    [[0.75, 1.75, 0.45, 0.2], [-0.85, 0.7, 0.55, 0.16], [0.2, 0.5, -0.95, 0.22], [-0.4, 1.95, -0.6, 0.17]].map(([x, y, z, r]) => ball([x, y, z], [r, r * 0.6, r], { to: V.norm(V.sub([x, y, z], O)), k: 0.08, paint: { c: [0.5, 0.27, 0.42], rough: 0.85, lay: LAY.reef, scl: 4 } })),
  ]), {
    name: 'lod_stone', h: 0.036, tris: 5000, tris2: 640, ao: 0.7, crisp: { deg: 34, flat: 0.55 },
    touch: v => {
      const [x, y, z] = v.p, up = v.n[1], a = fbm(x * 1.7, y * 1.7, z * 1.7, 3, 31), b = fbm(x * 4, y * 4, z * 4, 2, 37);
      if (v.lay !== undefined || v.who?.paint) return;
      let c = V.mul([0.36, 0.32, 0.41], 1 + 0.6 * a + 0.25 * b);
      c = V.lerp(c, [0.6, 0.55, 0.58], clamp(v.edge * 0.6) * (0.6 + 0.6 * b));
      c = V.mul(c, 1 - 0.5 * clamp(-v.edge));
      // where a root lay on it for a hundred years nothing grew
      let d = 9;
      for (let i = 0; i < K; i++) for (let t = 0; t <= 1; t += 0.05) d = min(d, V.len(V.sub(v.p, lie(i, t, 0))) / fat(i));
      const bare = smooth(0.24, 0.13, d), green = smooth(0.1, 0.7, up + 0.4 * a) * (1 - bare);
      c = V.lerp(c, [0.22, 0.27, 0.11], green * 0.8);
      c = V.lerp(c, [0.66, 0.58, 0.55], bare * 0.75);
      v.c = c;
      v.rough = 0.62 + 0.2 * b;
      v.lay = green > 0.5 ? LAY.moss : LAY.stone;
      v.scl = 1.8;
    },
  });
  const STALK = { c: [0.25, 0.21, 0.09], rough: 0.62, soft: 0.12, lay: LAY.kelp, scl: 2, amp: 0.02, bump: (x, y, z) => 0.014 * fbm(x * 6, y * 1.8, z * 6, 2, 4), tone: (x, y, z) => { const k = 0.75 + 0.5 * fbm(x * 1.7, y * 1.1, z * 1.7, 3, 3), g = smooth(0.1, 0.4, noise(x * 3, y * 0.7, z * 3, 8)); return [k * (1 + 0.1 * g), k * (1 + 0.45 * g), k]; } };
  M.lod_root = () => {
    const hand = make(new Group([
      limb([0, 2.05, 0], [0, 3.6, 0], [[0, 0.42], [0.35, 0.3], [1, 0.16]], { k: 0.14, paint: STALK }),
      Array.from({ length: K }, (_, i) => rope([[0.1 * sin(ang(i)), 2.75, 0.1 * cos(ang(i))], ...[0.12, 0.35, 0.6, 0.82, 1].map(t => lie(i, t, 0.07))], [0.15, 0.13, 0.105, 0.08, 0.055, 0.02].map(r => r * fat(i)), { n: 16, k: 0.07, paint: STALK })),
      Array.from({ length: K * 2 }, (_, j) => { const i = j % K, t = 0.35 + 0.3 * hash(j, 2, 2, 7), p = lie(i, t, 0.08), q = lie(i, min(1, t + 0.3), 0.1), s = (j < K ? 1 : -1) * 0.34, r = V.sub(q, O), o = V.add(O, [r[0] * cos(s) + r[2] * sin(s), r[1] - 0.12, r[2] * cos(s) - r[0] * sin(s)]); return rope([p, V.add(V.lerp(p, o, 0.5), [0, 0.04, 0]), o], [0.05, 0.035, 0.012], { n: 5, k: 0.04, paint: STALK }); }),
    ]), { name: 'lod_root', h: 0.034, tris: 3300, tris2: 560, ao: 0.4 });
    const stalk = v => { const y = lerp(3.4, UP, v); return [0.12 * sin(y * 0.55) * smooth(3.4, 7, y), y, 0.12 * cos(y * 0.41) * smooth(3.4, 7, y)]; };
    const look = (u, v) => { const k = 0.75 + 0.5 * noise(v * 60, u * 4, 1, 3); return { c: [0.25 * k, 0.21 * k, 0.09 * k], rough: 0.62, soft: 0.12, ao: 0.8, lay: LAY.kelp, scl: 2 }; };
    const blade = i => { const y = 4.1 + i * 1.75 + 0.5 * sin(i * 4), a = i * 2.4, p = stalk((y - 3.4) / (UP - 3.4)), l = 1.5 + 0.7 * hash(i, 2, 5, 1); return sheet(2, 7, (u, v) => { const s = (u - 0.5) * 2 * 0.17 * Math.pow(sin(PI * min(0.97, 0.1 + v * 0.87)), 0.6), out = 0.14 + l * 0.62 * sin(v * 1.5), t = a + PI / 2 + 0.7 * v * sin(i); return [p[0] + sin(a) * out + sin(t) * s, p[1] + 0.3 * v - l * 0.95 * v * v + 0.05 * sin(v * 11 + i), p[2] + cos(a) * out + cos(t) * s]; }, (u, v, s) => { const k = 0.75 + 0.35 * sin(v * 26) * abs(u - 0.5) + 0.2 * v; return { c: [0.31 * k * (s ? 0.75 : 1), 0.29 * k, 0.09 * k], rough: 0.45, soft: 0.85, ao: 0.6 + 0.4 * v, lay: LAY.leaf, scl: 2 }; }, 0.008); };
    return join(hand, tube(stalk, v => lerp(0.17, 0.1, v), 7, 34, look), Array.from({ length: 11 }, (_, i) => blade(i)));
  };
}

// ───── a founder's ladle, full. What is in it is a thing of its own (lod_melt), for it runs out
{
  const POT = { ...RUST, c: [0.16, 0.145, 0.15], rough: 0.66, metal: 0.65, lay: LAY.iron, bump: (x, y, z) => 0.012 * fbm(x * 7, y * 7, z * 7, 3, 5) }, SLAG = { c: [0.11, 0.095, 0.1], rough: 0.8, lay: LAY.slag, scl: 2.4 };
  // it has been full for hours: low down, where the metal is hottest, the iron itself has begun to glow
  const heat = (x, y, z) => 0.85 * smooth(0.95, 0.12, y + 0.34 * fbm(x * 2.1, y * 1.6, z * 2.1, 3, 71)) ** 1.5 * (0.72 + 0.5 * noise(x * 5, y * 5, z * 5, 6));
  const HOT = { ...POT, glow: heat, tone: (x, y, z) => { const k = clamp(heat(x, y, z)), t = RUST.tone(x, y, z); return [lerp(t[0], 4.6, k), lerp(t[1], 1.5, k * k), lerp(t[2], 0.35, k)]; } };
  M.lod_ladle = () => make(new Group([
    lathe([0, 0, 0], [[0.02, 0.05], [0.46, 0.07], [0.62, 0.3], [0.7, 0.7], [0.75, 1.18]], [0.06, 0.055, 0.05], { paint: HOT }), ring([0, 1.19, 0], 0.76, 0.055, { k: 0.02, paint: EDGE }), ring([0, 0.88, 0], 0.76, 0.045, { k: 0.012, paint: POT }), ring([0, 0.38, 0], 0.685, 0.035, { k: 0.012, paint: POT }),
    Array.from({ length: 14 }, (_, i) => ball([sin(i * TAU / 14) * 0.805, 0.88, cos(i * TAU / 14) * 0.805], 0.03, { k: 0.004, paint: EDGE })),
    // the lip it pours from, with what has run over it
    limb([0, 1.14, 0.68], [0, 1.24, 1.0], [[0, 0.2, 0.09], [1, 0.12, 0.06]], { k: 0.05, paint: EDGE }), cut(limb([0, 1.2, 0.5], [0, 1.31, 1.12], [[0, 0.14, 0.09], [1, 0.085, 0.06]], { k: 0.02, paint: SLAG })), [[0.02, 1.0, 0.86, 0.09, 0.2], [-0.13, 0.86, 0.79, 0.07, 0.27], [0.12, 0.72, 0.77, 0.06, 0.2], [0.02, 0.62, 0.75, 0.05, 0.16]].map(([x, y, z, r, h]) => ball([x, y, z], [r, h, r * 0.7], { k: 0.05, paint: { ...SLAG, glow: 0.14, c: [0.3, 0.1, 0.05] } })),
    // trunnions, the bail over it, the eye
    [-1, 1].map(s => [drum([s * 0.84, 0.92, 0], 0.13, 0.05, 0.012, { to: [1, 0, 0], k: 0.015, paint: EDGE }), bar([s * 0.8, 0.92, 0], [s * 1.02, 0.92, 0], 0.06, 0.06, { k: 0.01, paint: EDGE }), ring([s * 0.96, 0.92, 0], 0.105, 0.045, { to: [1, 0, 0], paint: RUST })]),
    rope([[-0.96, 1.02, 0], [-0.98, 1.5, 0], [-0.72, 2.02, 0], [0, 2.3, 0], [0.72, 2.02, 0], [0.98, 1.5, 0], [0.96, 1.02, 0]], [0.055, 0.05, 0.055, 0.075, 0.055, 0.05, 0.055], { n: 22, k: 0.03, paint: RUST }), ring([0, 2.46, 0], 0.13, 0.042, { to: [1, 0, 0], k: 0.03, paint: EDGE }),
  ]), { name: 'lod_ladle', h: 0.024, tris: 4000, tris2: 700, ao: 0.5 });
  // skin on it, broken into plates, and the light coming up between them
  const seam = (x, z) => { const [a, b] = cells(x * 3.1, 0.5, z * 3.1, 17); return smooth(0.2, 0.03, b - a); };
  M.lod_melt = () => sheet(20, 7, (u, v) => { const a = -u * TAU, r = 0.72 * v; return [sin(a) * r, 1.02 + 0.018 * noise(sin(a) * r * 5, cos(a) * r * 5, 1, 3) - 0.02 * (1 - v), cos(a) * r]; }, (u, v) => { const a = -u * TAU, r = 0.72 * v, k = max(seam(sin(a) * r, cos(a) * r), smooth(0.9, 1, v)); return { c: [lerp(0.55, 1, k), lerp(0.13, 0.52, k), lerp(0.03, 0.13, k)], rough: 0.5, glow: lerp(0.42, 1, k), ao: 1, lay: LAY.slag, scl: 2 }; });
}

// ───── lines. Close by they are links and strands; higher up, where nobody can tell, they are a pole
M.lod_chain = () => join(
  Array.from({ length: 27 }, (_, i) => link([0, 0.2 + i * 0.272, 0], [0, 1, 0], i & 1 ? [1, 0, 0] : [0, 0, 1], 1.18, i)),
  tube(v => [0, lerp(7.45, UP, v), 0], 0.055, 4, 30, (u, v) => iron(3)(u * 3, v * 9)),
  tube(v => [0, lerp(0, 7.45, v), 0], 0.055, 4, 2, iron(5), 'far'),
);
M.lod_rope = () => {
  const lay = t => (u, v) => { const k = 0.72 + 0.4 * noise(v * 40, u * 3, t, 3), wet = lerp(0.75, 1, smooth(0, 0.3, v)); return { c: [0.42 * k * wet, 0.33 * k * wet, 0.2 * k * wet], rough: 0.92, ao: 0.75, lay: LAY.rope, scl: 6 }; };
  // the end of it is what is left when it has parted: three strands that have let go of each other
  const strand = i => tube(v => { const y = 5.2 * v, a = y * 9 + i * TAU / 3, open = smooth(0.55, 0, y), r = 0.042 + 0.13 * open * open; return [sin(a) * r, y + 0.05 * i * open, cos(a) * r]; }, v => 0.046 * (1 - 0.55 * smooth(0.06, 0, v)), 5, 54, lay(i), 'near');
  return join([0, 1, 2].map(strand), tube(v => [0, lerp(5.15, UP, v), 0], 0.08, 5, 26, (u, v) => lay(4)(u, v * 6)), tube(v => [0, lerp(0, 5.15, v), 0], 0.08, 4, 2, lay(5), 'far'));
};
// twelve metres of links and nothing else: what is seen of it while it runs down (src/game/loads_kinds.js moves it by two links at a time)
M.lod_links = () => join(
  Array.from({ length: 44 }, (_, i) => link([0, 0.136 + i * 0.272, 0], [0, 1, 0], i & 1 ? [1, 0, 0] : [0, 0, 1], 1.18, i, 4, 10)),
  tube(v => [0, lerp(0, 11.97, v), 0], 0.055, 4, 2, iron(5), 'far'),
);
// links along a line: P their middles, one after the other. Every other one lies on its other side
const along = (P, roll, sides = 4, n = 10) => P.map((p, i) => {
  const y = V.norm(V.sub(P[min(P.length - 1, i + 1)], P[max(0, i - 1)])), s = V.norm(V.cross(y, abs(y[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])), u = V.cross(s, y), a = (i & 1 ? PI / 2 : 0) + roll(i);
  return link(p, y, V.add(V.mul(s, cos(a)), V.mul(u, sin(a))), 1.18, i + P.length, sides, n);
});
// the end of it, from the ring (y 0) down to where the rest of it lies
M.lod_tail = () => join(along(Array.from({ length: 11 }, (_, i) => { const y = -0.136 - i * 0.262, k = smooth(-1.7, -2.75, y); return [0.03 * sin(i * 1.3) + 0.42 * k * k, y, 0.025 * cos(i * 0.9) - 0.16 * k]; }), i => 0.12 * sin(i * 2.1), 5, 12));
// forty metres of chain, where it came down: it has gone round and round on itself, and lies on a mound of what fell before it
M.lod_heap = () => {
  const P = [], high = r => 0.42 * max(0, 1 - (r / 1.12) ** 1.7);
  let f = 0.4, x = 0, z = 0;
  for (let i = 0; i < 104; i++) {
    const turn = f / TAU, a = turn * 2.39996, m = 0.62 * sqrt(clamp(1.02 - i / 104, 0.02, 1)), r = 0.34 + 0.13 * sin(turn * 2.3 + 1), cx = m * sin(a), cz = m * cos(a), q = [cx + r * sin(f), 0, cz + r * cos(f)], d = i ? sqrt((q[0] - x) ** 2 + (q[2] - z) ** 2) : 0.272;
    f += 0.272 / r * (0.272 / max(0.15, d)) ** 0.5;
    [x, , z] = q;
    let y = high(sqrt(x * x + z * z)) + 0.05;
    for (const p of P.slice(0, -2)) { const e = sqrt((p[0] - x) ** 2 + (p[2] - z) ** 2); if (e < 0.2) y = max(y, p[1] + 0.07 * (1 - e / 0.4)); }
    P.push([x, min(y, 0.62), z]);
  }
  const mid = [0, 2].map(c => P.reduce((s, p) => s + p[c], 0) / P.length);
  for (const p of P) (p[0] -= mid[0]), (p[2] -= mid[1]);
  // it sags from one place where it lies on something to the next
  for (let k = 0; k < 2; k++) for (let i = 1; i < P.length - 1; i++) P[i][1] = (P[i - 1][1] + 2 * P[i][1] + P[i + 1][1]) / 4;
  const loose = [[0.9, 0.4], [3.4, -0.3]].flatMap(([a, b], j) => Array.from({ length: 5 }, (_, i) => { const r = 0.85 + i * 0.262, t = a + b * i * 0.42; return [sin(t) * r, 0.045 + 0.06 * max(0, 1 - i * 0.6), cos(t) * r]; }));
  return join(along(P, i => PI / 4 + 0.35 * sin(i * 1.7)), along(loose.slice(0, 5), () => 0.7), along(loose.slice(5), () => 0.9), make(new Group([ball([0, -0.08, 0], [0.84, 0.36, 0.84], { paint: { ...RUST, c: [0.05, 0.043, 0.04], amp: 0.05, bump: (x, y, z) => 0.05 * noise(x * 7, y * 7, z * 7, 4) } })]), { name: 'lod_heap', h: 0.06, tris: 360, tris2: 200, ao: 0.3 }));
};
export default () => {
  const want = (process.env.ONLY || '').split(',').filter(Boolean), out = {};
  for (const k in M) if (!want.length || want.includes(k)) out[k] = M[k]();
  return out;
};
