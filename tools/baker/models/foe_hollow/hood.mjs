// The hood: a fisherman's sou'wester of black oilskin, sewn in six gores, its brim long behind to keep the sea off his neck. A rope is tied round the crown. Under it
// there is no face: two stiff flaps of boiled leather, laced down the middle and torn, that open like shutters, and two dull lights where eyes would be.
// The hat is one heavy thing, soaked and slumped; the leather below it is hard. Both are thick enough to have an edge.
import { V, clamp, lerp, smooth, noise, hash, ball, box, bar, rope, ring, field, cut, Group } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { over, stain, wet, growth, rime, oilskin, stitches, n3, f3, o3, shelter } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { HIDE, ROPE, TRIM, LINEN, PLATE, hard, forge } from './frame.mjs';
import { neckOf } from './prow.mjs';
const { sin, cos, hypot, abs, max, min, floor, atan2, sqrt, round, PI } = Math;

export const fine = 1.3;

// ───── the crown: gores that swell between their seams, slumped to the right and creased across the top
const TOP = 1.866, BAND = 1.738, GORES = 6, LEAN = [-0.012, 0, -0.012];
const gore = a => { const u = (a / (2 * PI)) * GORES + 0.25, f = u - floor(u); return [sqrt(max(sin(f * PI), 0)), min(f, 1 - f) * ((2 * PI) / GORES)]; };
const CREASE = (x, y, z) => {
  // three folds that were pressed into it in some sea chest, and never came out
  let h = 0;
  for (const [ax, ay, az, b, w, d] of [[0.62, 0.5, 0.6, 0.075, 0.017, 0.0085], [-0.75, 0.3, 0.59, 0.088, 0.014, 0.007], [0.25, 0.42, -0.87, 0.092, 0.019, 0.009]]) { const q = x * ax + (y - 1.76) * ay + z * az - b + 0.008 * noise(x * 14, y * 14, z * 14, 5); h += d * smooth(w, 0, abs(q)) - d * 0.35 * smooth(w * 0.9, 0, abs(abs(q) - w * 1.25)); }
  return h;
};
const DOME = (x, y, z) => {
  const k = clamp((y - BAND) / (TOP - BAND)), X = x - LEAN[0] * k * k, Z = z - LEAN[2] * k * k, a = atan2(X, Z), [g] = gore(a), rx = 0.1165, rz = 0.1235, h = TOP - BAND;
  const p = [X / rx, max(y - BAND, 0) / h, Z / rz], e = (hypot(p[0], p[2]) ** 2.35 + p[1] ** 2.35) ** (1 / 2.35), l = hypot(X, max(y - BAND, 0), Z);
  let d = e < 1e-4 ? -0.1 : l * (1 - 1 / e);
  if (y < BAND) d = max(d, BAND - y - 0.022);
  return (d - 0.0055 * g * (1 - k * 0.5) + CREASE(x, y, z) - 0.002 * noise(x * 30, y * 30, z * 30, 8)) * 0.8;
};
// ───── the brim: a surface over the plane, r and angle → height. Turned down before the eyes, drooping at the ears, long and folded behind
const edge = a => 0.163 + 0.036 * sin(a) ** 2 + 0.152 * max(-cos(a), 0) ** 2.1 + 0.004 * sin(a * 4 + 1) + 0.003 * noise(a * 3, 1, 1, 3);
const Y = (r, a) => {
  const t = clamp((r - 0.108) / (edge(a) - 0.108), 0, 1.15), b = max(-cos(a), 0), s = sin(a) ** 2;
  return BAND + 0.004 - (0.014 * (1 - b) * (1 - s) + 0.046 * s + 0.142 * b ** 1.5 + 0.006 * sin(a) * (1 - b)) * t ** 1.35
    + 0.009 * sin(a * 5 + 0.8) * t * t * (0.35 + 0.65 * (s + b)) - 0.014 * b * smooth(0.2, 0, abs(a - PI + 0.42)) * t + 0.013 * b * smooth(0.3, 0, abs(a + PI - 0.5)) * t + 0.004 * noise(a * 4, r * 22, 2, 6) * t;
};
const BRIM = (x, y, z) => {
  const r = hypot(x, z), a = atan2(x, z), q = r - edge(a);
  if (q > 0.03 || r < 0.06) return max(q, 0.06 - r, 0.01);
  const v = (abs(y - Y(r, a)) - 0.0054) * 0.74, u = max(q * 0.95, 0.095 - r);
  // its rim is bound and rolled
  return min(min(max(u + 0.002, v + 0.002), 0) + hypot(max(u + 0.002, 0), max(v + 0.002, 0)) - 0.002, hypot(q + 0.004, (y - Y(r, a)) * 0.8) - 0.0064);
};

// ───── matter
const TAR = { c: [0.155, 0.15, 0.135], cracks: 0.62, wear: 0.55, salt: 0.35 };
const OIL = (seed, o) => growth(wet(oilskin({ ...TAR, seed, ...o }), { up: 0.45, seed }), { amount: 0.18, weed: 0.5, barnacles: 0.35, crust: 0.4, worms: 0.1, size: 0.007, seed });
// each gore is felled to the next with two rows of thread
const SEWN = over(OIL(101), {
  fine(x, y, z) { const k = clamp((y - BAND) / (TOP - BAND)), a = atan2(x - LEAN[0] * k * k, z - LEAN[2] * k * k), r = hypot(x, z), [, e] = gore(a), w = e * r; return w > 0.009 || y < BAND ? 0 : 0.0016 * smooth(0.0062, 0.0046, w) - 0.0016 * smooth(0.0016, 0, w); },
  look(t, x, y, z) {
    const k = clamp((y - BAND) / (TOP - BAND)), a = atan2(x - LEAN[0] * k * k, z - LEAN[2] * k * k), r = hypot(x, z), [, e] = gore(a), w = e * r;
    if (w > 0.0105 || y < BAND) return;
    const dash = abs(((y * 1.2 + r) / 0.0072) % 1 - 0.5) < 0.3 ? 1 : 0;
    t.c = V.lerp(t.c, [0.5, 0.45, 0.35], smooth(0.0011, 0.0004, abs(w - 0.0036)) * dash * 0.8);
    t.c = V.mul(t.c, 1 - 0.55 * smooth(0.0016, 0, w));
    t.c = V.lerp(t.c, [0.4, 0.36, 0.28], smooth(0.0016, 0.0004, abs(w - 0.0062)) * 0.3);
  },
});
const ROWS = over(OIL(102, { wear: 0.7 }), (() => {
  // the brim is stiffened with rows and rows of stitches
  const row = (x, z) => { const r = hypot(x, z), a = atan2(x, z), v = ((r - 0.115) / (edge(a) - 0.115)) * (7 + 6 * max(-cos(a), 0)); return [abs(v - round(v)), v, a, r]; };
  return {
    fine: (x, y, z) => { const [f, v] = row(x, z); return v < 0.5 ? 0 : -0.0011 * smooth(0.13, 0.02, f); },
    look(t, x, y, z) { const [f, v, a, r] = row(x, z); if (v < 0.5) return; const dash = abs(((a * r) / 0.0074) % 1 - 0.5) < 0.31 ? 1 : 0; t.c = V.lerp(V.mul(t.c, 1 - 0.35 * smooth(0.18, 0, f)), [0.47, 0.42, 0.33], smooth(0.1, 0.03, f) * dash * 0.55); },
  };
})());
const RED = HIDE(105, { kind: 'boiled', c: [0.27, 0.17, 0.115], wear: 0.8, cracks: 0.85, salt: 0.6 }), BACKED = HIDE(106, { kind: 'black', c: [0.11, 0.092, 0.075], cracks: 0.8, salt: 0.4 });
const DULL = { c: [0.95, 0.8, 0.5], rough: 0.5, metal: 0, glow: 0.55, lay: 18, scl: 4 };

// ───── the leather under it: a cowl behind, two flaps before. Seen from above: nearly flat in front, a blunt corner in the middle
const FACE = (a, y) => { const s = abs(sin(a)), c = cos(a), w = 0.1125 + 0.008 * smooth(1.68, 1.58, y), d = c > 0 ? 0.137 - 0.01 * smooth(1.65, 1.58, y) + 0.006 * smooth(1.68, 1.73, y) : 0.122 + 0.012 * smooth(1.66, 1.59, y), p = c > 0 ? 2.05 : 2.2; return ((s / w) ** p + (abs(c) / d) ** p) ** (-1 / p); };
const EAR = 1.37;
const leaf = (off, thick, inside, y0, y1, o) => {
  const s = field([0, (y0 + y1) / 2, 0, 0.21], (x, y, z) => { const a = atan2(x, z), g = off(a, y), w = (hypot(x, z) - FACE(a, y) - g) * 0.93, v = max(w, -w - thick), e = -inside(x, y, z, a); if (e > 0.02) return e * 0.9; return (min(max(e + 0.0015, v + 0.0015), 0) + hypot(max(e + 0.0015, 0), max(v + 0.0015, 0)) - 0.0015) * 0.9; }, { k: 0.0012, stiff: true, ...o });
  s.far = (x, y, z) => max(y0 - 0.004 - y, y - y1 - 0.004, hypot(x, z) - 0.165, 0);
  s.own = (x, y, z) => [atan2(x, z) * 0.125, y, hypot(x, z)];
  return s;
};
const on = (a, y, off = 0) => { const r = FACE(a, y) + off; return [sin(a) * r, y, cos(a) * r]; };
// how the leather has warped as it dried
const warped = (a, y) => 0.004 * noise(a * 2.3, y * 17, 2, 13) + 0.0022 * o3(a * 5, y * 30, 1, 14) - 0.004 * smooth(0.3, 0.1, abs(abs(a) - 0.62)) * smooth(1.6, 1.66, y);

export default () => {
  const B5 = p => hard(p, 5);
  const A = [-0.55, 1.79], hatPatch = (() => { const n = V.norm([sin(A[0]), 0.55, cos(A[0])]), u = V.norm(V.cross([0.15, 1, 0], n)), v = V.cross(n, u); let p = V.mul(n, 0.13); p = [p[0], p[1] + 1.72, p[2]]; return { n, u, v, p }; })();
  // room for whoever lives in it
  const hollow = () => cut(ball([0, 1.692, 0.002], [0.1025, 0.094, 0.11], { k: 0.003, paint: { c: [0.05, 0.045, 0.04], rough: 0.9, lay: 31, scl: 5 } }));
  const brim = new Group([Object.assign(field([0, 1.69, -0.07, 0.33], BRIM, { k: 0.007, paint: ROWS, bone: 5, stiff: true }), { far: (x, y, z) => max(1.565 - y, y - 1.775, hypot(x, z + 0.07) - 0.262, 0) }), hollow()], { k: 0.002 });
  const hat = new Group([
    field([0, 1.79, 0, 0.17], DOME, { k: 0.002, paint: SEWN, bone: 5, stiff: true }),
    // a patch, cut from another coat
    field([...V.mad([0, 1.77, 0], [sin(A[0]), 0.2, cos(A[0])], 0.11), 0.05], (x, y, z) => { const d = V.sub([x, y, z], hatPatch.p), u = V.dot(d, hatPatch.u), v = V.dot(d, hatPatch.v), s = DOME(x, y, z) - 0.0034; return max(s, abs(u + 0.004 * sin(v * 60)) - 0.029, abs(v + 0.003 * sin(u * 70)) - 0.024, -s - 0.012); }, { k: 0.0008, paint: stitches(OIL(103, { c: [0.3, 0.215, 0.115], wear: 0.8 }), { on: { c: hatPatch.p, to: hatPatch.n, side: hatPatch.u }, rows: [-0.02, 0.02], every: 0.0085, thread: [0.68, 0.6, 0.45] }), bone: 5, stiff: true }),
    hollow(),
  ], { k: 0.002 });
  // ── the rope, twice round and tied over the left temple
  const loop = (y, off, n = 40, a0 = 0.7) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (i / n) * 2 * PI; let r = 0.12; for (let k = 0; k < 14; k++) r -= DOME(sin(a) * r, y, cos(a) * r) - off; return [sin(a) * r, y + 0.0035 * sin(a * 2 + 1) - 0.006 * max(-cos(a), 0), cos(a) * r]; });
  const LINE = B5(ROPE(107, { r: 0.0068, c: [0.56, 0.49, 0.36], fray: 0.9 })), K = loop(1.755, 0.006)[0];
  const cord = new Group([
    rope(loop(1.7585, 0.0055), 0.0068, { n: 60, ...LINE }), rope(loop(1.7465, 0.0062, 40, 0.8), 0.0068, { n: 60, ...LINE }),
    rope([V.add(K, [-0.012, 0.006, 0.006]), V.add(K, [0.002, 0.01, 0.0125]), V.add(K, [0.013, 0, 0.007]), V.add(K, [0.004, -0.0115, 0.0085]), V.add(K, [-0.008, -0.002, 0.0125])], 0.0066, { n: 14, ...LINE }),
    rope([V.add(K, [0.004, -0.004, 0.008]), V.add(K, [0.014, -0.018, 0.0125]), V.add(K, [0.02, -0.038, 0.024]), V.add(K, [0.0215, -0.066, 0.0285]), V.add(K, [0.0195, -0.09, 0.0275])], [0.0064, 0.0062, 0.0062, 0.0066, 0.0074], { n: 14, ...LINE }),
    rope([V.add(K, [-0.002, -0.006, 0.01]), V.add(K, [-0.005, -0.022, 0.014]), V.add(K, [-0.003, -0.042, 0.024])], [0.0062, 0.0062, 0.0074], { n: 8, ...LINE }),
  ], { k: 0.0008 });
  // ── the cowl, from ear to ear behind
  const cowl = new Group([leaf((a, y) => warped(a, y) - 0.001 + 0.003 * sin(a * 9) * smooth(1.68, 1.6, y), 0.0082, (x, y, z, a) => min(abs(a) - EAR, 9) * 0.115 < -0.02 ? -0.02 : min((abs(a) - EAR) * 0.115, y - 1.592 - 0.006 * noise(a * 6, 3, 1, 4) - 0.004 * sin(a * 9), 1.75 - y), 1.578, 1.752, { paint: over(HIDE(108, { kind: 'boiled', c: [0.21, 0.14, 0.1], cracks: 0.8 }), {}), bone: 5 })], { k: 0.001 });
  // ── the flaps
  const EYE = [0.305, 1.6905];
  const flap = s => {
    const bone = s > 0 ? 22 : 23, tear = s > 0 ? [0.42, 1.615] : [0.85, 1.6];
    const paint = over(s > 0 ? RED : HIDE(109, { kind: 'boiled', c: [0.235, 0.155, 0.11], wear: 0.9, cracks: 0.75, salt: 0.6 }), {
      // a hem turned over and sewn all round, and a seam round the eye
      fine(x, y, z, own) { const [u, v] = own(), e = min(abs(u) - 0.004, v - 1.578, 0.168 - abs(u)), q = hypot(abs(u) / 0.125 - EYE[0], (v - EYE[1]) / 0.125) * 0.125; return -0.0012 * smooth(0.0016, 0.0004, abs(e - 0.0105)) - 0.001 * smooth(0.0013, 0.0004, abs(q - 0.0165)); },
      look(t, x, y, z, own) { const [u, v] = own(), e = min(abs(u) - 0.004, v - 1.578, 0.168 - abs(u)), q = hypot(abs(u) / 0.125 - EYE[0], (v - EYE[1]) / 0.125) * 0.125, dash = abs(((u + v) / 0.0068) % 1 - 0.5) < 0.3 ? 1 : 0, k = max(smooth(0.0013, 0.0004, abs(e - 0.0105)), smooth(0.0012, 0.0004, abs(q - 0.0165))); t.c = V.lerp(t.c, [0.58, 0.51, 0.39], k * dash * 0.85); t.c = V.lerp(t.c, [0.05, 0.04, 0.035], smooth(0.0045, 0.0005, q - 0.0085) * 0.8); },
    });
    const L = [
      // stiff; the right one laps over the left, and both stand off a little at the chin
      leaf((a, y) => warped(a, y) + (s < 0 ? 0.0032 : -0.0008) * smooth(0.2, 0, abs(a)) + 0.012 * smooth(1.62, 1.575, y) * smooth(0.5, 0.05, abs(a)) * (s > 0 ? 1 : 0.4), 0.0078, (x, y, z, a) => { const b = s * a, u = b * 0.125; return min(s < 0 ? u + 0.0045 : u - 0.0012, (EAR - b) * 0.115, y - 1.581 + 0.004 * sin(b * 11 + s) + 0.003 * noise(b * 14, 1, s, 5), 1.7455 - y); }, 1.565, 1.75, { paint, bone }),
      cut(bar(on(s * EYE[0], EYE[1], -0.03), on(s * EYE[0], EYE[1], 0.03), 0.0068, 0.0078, { k: 0.002 })),
      // torn: a wedge out of the lower edge, its lips curled
      cut(field([...on(s * tear[0], tear[1]), 0.05], (x, y, z) => { const a = s * atan2(x, z), u = (a - tear[0]) * 0.125 + 0.004 * noise(y * 90, s, 1, 3), v = tear[1] + 0.024 - y; return max((abs(u + v * 0.22 * s) - 0.17 * v - 0.0006) * 0.9, -v); }, { k: 0.0008 })),
      // hinges are loops of hide, nailed
      ...[1.615, 1.695].map(y => bar([s * 0.1135, y - 0.011, 0.018], [s * 0.1135, y + 0.011, 0.018], 0.0062, 0.0062, { ...hard(HIDE(110), bone), k: 0.003 })),
    ];
    return new Group(L, { k: 0.001 });
  };
  const left = flap(1), right = flap(-1);
  // ── the lacing: eyelets, and a cord that went from one to the next until it was torn through. Each flap keeps what hangs on it
  const LACE = ROPE(111, { r: 0.0028, c: [0.62, 0.56, 0.43], fray: 0.6 }), HO = [1.601, 1.628, 1.656, 1.684, 1.712], hole = (s, i) => on(s * 0.112, HO[i] + (s > 0 ? 0.004 : -0.002), 0.0052 + (s < 0 ? 0.0032 : 0));
  const cordOf = s => new Group([
    ...HO.map((_, i) => ring(hole(s, i), 0.0044, 0.0017, { to: V.norm([sin(s * 0.112), 0, cos(s * 0.112)]), ...hard(TRIM(112, { green: 0.6 }), s > 0 ? 22 : 23) })),
    ...[4, 3, 2].map(i => rope([hole(s, i), V.add(V.lerp(hole(s, i), hole(-s, i - 1), 0.5), [0, 0, s > 0 ? 0.0062 : 0.0094]), V.lerp(hole(s, i), hole(-s, i - 1), 0.97)], 0.0028, { n: 6, paint: LACE, bone: s > 0 ? 22 : 23, stiff: true, k: 0.0006 })),
    ...(s > 0 ? [rope([hole(1, 4), V.add(hole(1, 4), [-0.006, 0.006, 0.005]), V.add(hole(-1, 4), [0.002, 0.006, 0.0045]), hole(-1, 4)], 0.0028, { n: 7, paint: LACE, bone: 22, stiff: true, k: 0.0006 })] : []),
    // where it gave
    rope(s > 0 ? [hole(1, 1), V.add(hole(1, 1), [0.001, -0.004, 0.0065]), V.add(hole(1, 1), [-0.002, -0.024, 0.0095]), V.add(hole(1, 1), [0.003, -0.045, 0.0085])] : [hole(-1, 1), V.add(hole(-1, 1), [-0.003, -0.002, 0.0065]), V.add(hole(-1, 1), [-0.006, -0.018, 0.0095]), V.add(hole(-1, 1), [-0.004, -0.031, 0.0085])], [0.0028, 0.0028, 0.0028, 0.0036], { n: 9, paint: LACE, bone: s > 0 ? 22 : 23, stiff: true, k: 0.0006 }),
  ], { k: 0.0006 }), laceL = cordOf(1), laceR = cordOf(-1);
  // the lights, a little way in
  const lit = strips([1, -1].map(s => ({ nu: 6, nv: 1, turn: false, at: (u, v) => { const f = u * 2 * PI, c = on(s * EYE[0], EYE[1], -0.0052), n = V.norm([sin(s * EYE[0]), 0, cos(s * EYE[0])]), x = V.norm(V.cross([0, 1, 0], n)), r = 0.0074 * (1 - v); return V.add(c, V.add(V.mul(x, sin(f) * r), [0, cos(f) * r, 0])); }, flat: (u, v) => [u * 0.05, v * 0.008], paint: DULL, last(t, u, v) { t.c = V.mul([0.98, 0.8, 0.46], lerp(0.35, 1, v)); }, bones: () => [[s > 0 ? 22 : 23, 1]], far: 5, soft: 0 })), { shade: false, contact: false });
  for (let i = 0; i < lit.lay.length; i++) { lit.mat[i * 4 + 2] = lerp(0.35, 0.8, lit.par[i * 3 + 1]); lit.mat[i * 4] = 1; }
  const all = [hat, brim, cord, cowl, left, right, laceL, laceR], rest = g => new Group(all.filter(q => q !== g), { k: 0.0008 });
  return join(
    forge(hat, { name: 'crown', h: 0.0042, tris: 560, tris2: 130, shade: rest(hat) }),
    forge(brim, { name: 'brim', h: 0.0038, tris: 760, tris2: 170, shade: rest(brim) }),
    forge(cord, { name: 'rope', h: 0.0032, tris: 480, tris2: 80, shade: rest(cord) }),
    forge(cowl, { name: 'cowl', h: 0.0042, tris: 260, tris2: 70, shade: rest(cowl) }),
    forge(left, { name: 'left flap', h: 0.0036, tris: 420, tris2: 85, shade: rest(left) }),
    forge(right, { name: 'right flap', h: 0.0036, tris: 420, tris2: 85, shade: rest(right) }),
    forge(laceL, { name: 'laces', h: 0.0016, tris: 230, tris2: 40, shade: new Group([left, right], { k: 0.0008 }) }),
    forge(laceR, { name: 'laces', h: 0.0016, tris: 200, tris2: 40, shade: new Group([left, right], { k: 0.0008 }) }),
    neckOf(1.63, 0.0715, 220), lit,
  );
};
