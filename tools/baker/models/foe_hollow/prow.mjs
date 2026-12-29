// The prow: a helm built by a shipwright. A skull of two riveted halves like an upturned boat, a brass keel over the top that rises to a comb of fins, most of
// them broken; a gunwale of brass for a brow. The face is a pair of doors, clinker-built, that come to a sharp stem; under the brow a line of slits with cold light
// in them. Behind the doors there is a chamber, and somebody lives in it. The hero's helm (hero/helm.mjs) is its young cousin.
// Everything is written as how far it stands off one hull (D), so that strakes lie on each other like tiles.
import { V, clamp, lerp, smooth, noise, hash, ball, box, bar, drum, ring, rope, plate, field, cut, only, Group } from '../../sdf.mjs';
import { join } from '../../mesh.mjs';
import { over, slime, n3, f3, o3, shelter } from '../../matter.mjs';
import { strips } from '../../strips.mjs';
import { PLATE, EDGE, TRIM, HIDE, hard, forge } from './frame.mjs';
const { sin, cos, hypot, abs, max, min, floor, atan2, sqrt, round, PI } = Math;

// the face of the figure: it is drawn finer than the rest, the neck and what faces inward are not
export const fine = (p, n) => (p[1] < 1.57 && hypot(p[0], p[2]) < 0.09 ? 0.6 : n[0] * p[0] + n[2] * (p[2] - 0.02) + n[1] * (p[1] - 1.7) < -0.02 ? 0.55 : 1.6);
// The engine's iron, as matter.mjs lays it on, has pits as large as rivets and drowns them. At its finest it is only grain
export const quiet = p => ({ ...p, lay: 3, scl: 15.6 });

// ───── what is seen of him between collar and helm, and what holds the helm up: the lamprey's neck, slate and olive, ringed, wet, with the seven gills his kind has
const RINGS = 0.0185, SKIN = slime({
  c: [0.27, 0.29, 0.235], rough: 0.3, metal: 0, soft: 0.5, lay: 8, scl: 6, bare: { c: [0.4, 0.4, 0.33], rough: 0.3, metal: 0 },
  fine: (x, y, z) => 0.0005 * o3(x * 70, y * 150, z * 70, 3) + 0.0004 * n3(x * 200, y * 330, z * 200, 4),
  look(t, x, y, z) {
    const a = atan2(x, z + 0.005), b = f3(x * 26, y * 26, z * 26, 5), v = (y - 1.42) / RINGS + 0.25 * sin(a * 2 + 1) + 0.3 * n3(a * 2, y * 9, 1, 6), f = abs(v - round(v)) * 2, k = smooth(0.45, 0, f);
    // livid where it is stretched, dark in the folds, olive blotches on the back and a pale throat
    t.c = V.lerp(V.lerp([0.3, 0.325, 0.255], [0.13, 0.155, 0.135], clamp(0.5 + b * 1.4 - 0.35 * cos(a))), [0.5, 0.475, 0.4], smooth(0.35, 1, cos(a)) * 0.45);
    t.c = V.lerp(t.c, [0.36, 0.2, 0.2], smooth(0.25, 0.6, n3(x * 60, y * 60, z * 60, 7)) * 0.25);
    t.c = V.mul(t.c, 1 - 0.6 * k);
    t.rough = lerp(0.24, 0.5, k);
  },
}, { amount: 0.6, c: [0.3, 0.33, 0.2], seed: 5 });
export const lamprey = (top = 1.63, wide = 0.0715) => {
  const s = field([0, (1.427 + top) / 2, -0.004, 0.16], (x, y, z) => {
    const a = atan2(x, z + 0.004), v = (y - 1.42) / RINGS + 0.25 * sin(a * 2 + 1) + 0.3 * noise(a * 2, y * 9, 1, 6), f = v - round(v), r = wide + 0.0042 * cos(f * 2 * PI) - 0.0065 * smooth(0.05, 0.0, abs(f)) + 0.003 * noise(a * 1.7, y * 21, 3, 8) + 0.004 * max(-cos(a), 0) ** 3 - 0.05 * clamp((y - top + 0.034) / 0.034) ** 2;
    // the gills: a row of seven small mouths down each side
    let g = 0;
    for (let i = 0; i < 7; i++) { const e = hypot((abs(a) - 1.15 - 0.03 * i) * wide, (y - 1.437 - i * RINGS) * 1.25); if (e < 0.0085) g = max(g, smooth(0.0085, 0.002, e)); }
    const w = (hypot(x, z + 0.004) - r + 0.009 * g) * 0.8, e = max(1.427 - y, y - top);
    return min(max(w, e), 0) + hypot(max(w, 0), max(e, 0));
  }, { k: 0.002, paint: SKIN, bone: [[3, 0.25], [5, 0.75]] }, (x, y) => clamp((y - 1.427) / (1.62 - 1.427)));
  return s;
};
export const neckOf = (top, wide, tris = 300) => forge(new Group([lamprey(top, wide)]), { name: 'neck', h: 0.0036, tris, tris2: 88 });

// ───── the hull of the helm. Below YB it is a boat's bow seen from above: a sharp stem in front, a round stern; above it closes like a boat turned over
const YB = 1.722, TALL = 0.158, WIDE = y => 0.1105 + 0.004 * smooth(1.6, 1.575, y), STEM = y => 0.128 + 0.066 * smooth(1.55, 1.71, y), BACK = y => 0.122 + 0.012 * smooth(1.615, 1.572, y) - 0.004 * smooth(1.6, 1.66, y);
const PF = 1.42, PB = 2.15;
const plan = (a, y) => { const s = abs(sin(a)), c = cos(a); return c > 0 ? ((s / WIDE(y)) ** PF + (c / STEM(y)) ** PF) ** (-1 / PF) : ((s / WIDE(y)) ** PB + (-c / BACK(y)) ** PB) ** (-1 / PB); };
const NA = 288, NY = 90, PY0 = 1.55, PDY = (YB - PY0) / NY, TAB = new Float32Array((NA + 1) * (NY + 1)), LEAN = new Float32Array((NA + 1) * (NY + 1));
for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) {
  const a = (i / NA) * 2 * PI - PI, y = PY0 + j * PDY, r = plan(a, y), sy = (plan(a, y + 0.002) - plan(a, y - 0.002)) / 0.004, sa = (plan(a + 0.01, y) - plan(a - 0.01, y)) / (0.02 * r);
  TAB[j * (NA + 1) + i] = r;
  LEAN[j * (NA + 1) + i] = 1 / sqrt(1 + sy * sy + sa * sa);
}
const ask = (A, a, y) => { const u = clamp((a + PI) / (2 * PI)) * NA, v = clamp((y - PY0) / PDY, 0, NY - 0.001), i = min(floor(u), NA - 1), j = floor(v), f = u - i, g = v - j, k = j * (NA + 1) + i; return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + NA + 1] * (1 - f) + A[k + NA + 2] * f) * g; };
export const R = (a, y) => ask(TAB, a, y);
// metres off that hull
const D = (x, y, z) => {
  const a = atan2(x, z), r = hypot(x, z);
  if (y <= YB) return (r - R(a, y)) * ask(LEAN, a, y);
  const h = (y - YB) / TALL, k = r / R(a, YB), e = (k ** 2.15 + h ** 2.15) ** (1 / 2.15), l = hypot(r, y - YB);
  return e < 1e-5 ? -TALL : l * (1 - 1 / e) * lerp(ask(LEAN, a, YB), 0.94, clamp(h * 1.6));
};
export const on = (a, y, off = 0) => { const r = R(a, y) / 1 + off; return [sin(a) * r, y, cos(a) * r]; };
// on the dome: f degrees from the brow over the top to the nape, u radians out to the side of the keel
const dome = (f, u, off = 0) => { const q = (f * PI) / 180, d = [sin(u), cos(u) * sin(q), cos(u) * cos(q)]; let l = 0.02; for (let i = 0; i < 40; i++) l -= (D(d[0] * l, YB + d[1] * l, d[2] * l) - off) * 1.0; return [d[0] * l, YB + d[1] * l, d[2] * l]; };
// a piece of its wall: outer face off(a, y) from the hull, thick metres through, and whatever else bounds it: inside(x, y, z, a) metres in from its outline
const wall = (off, thick, inside, y0, y1, o) => {
  const f = typeof off === 'function' ? off : () => off, s = field([0, (y0 + y1) / 2, 0.02, 0.24], (x, y, z) => {
    const a = atan2(x, z), d = D(x, y, z), g = f(a, y, x, z), e = -inside(x, y, z, a), w = max(d - g, g - thick - d);
    if (e > 0.02) return e * 0.9;
    const u = e + 0.0007, v = w + 0.0007;
    return (min(max(u, v), 0) + hypot(max(u, 0), max(v, 0)) - 0.0007) * 0.86;
  }, { k: 0.0008, stiff: true, ...o });
  s.far = (x, y, z) => max(y0 - 0.004 - y, y - y1 - 0.004, hypot(x, z - 0.02) - 0.2, 0);
  s.own = (x, y, z) => [atan2(x, z), y, hypot(x, z)];
  return s;
};

// ───── the strakes of the face and of the nape. Line j is the lower edge of strake j; they fan out from the hinges to the stem
const LOW = [1.584, 1.61, 1.636, 1.662, 1.688, 1.7135], RISE = [-0.021, -0.012, -0.002, 0.006, 0.0115, 0.0165];
const line = (j, a) => LOW[j] + RISE[j] * max(cos(a), 0) ** 1.3 + (j && j < 5 ? 0.002 * noise(a * 1.7, j * 4.1, 3, 9) : 0);
const proud = (j, a, y) => { const lo = line(j, a), v = clamp((y - lo) / (line(j + 1, a) - lo)); return lerp(0.0066, 0.0006, v) + 0.0016 * sin(v * PI) + 0.0012 * noise(a * 3, j * 3.3, 5, 11); };
const EAR = 1.36; // the hinges, seen from the axis

// rivet heads along an edge, some lost
const nailed = (paint, j, { up = 0.0076, every = 0.0252, r = 0.0039, high = 0.0019, lost = 0.12, seed = 1 } = {}) => {
  const of = own => { const [a, y] = own(), u = (a * 0.128) / every, i = round(u), w = y - line(j, a) - up; return [hypot((u - i) * every, w) / r, hash(i + 40, j, seed, 5) < lost, w, abs(u - i) * every]; };
  return over(paint, {
    fine(x, y, z, own) { const [d, gone] = of(own); return gone ? (d < 0.75 ? -0.0016 * smooth(0.75, 0.4, d) : 0) : d < 1 ? high * sqrt(1 - d * d * 0.94) : 0; },
    look(t, x, y, z, own) {
      const [d, gone, w, e] = of(own), [a, h] = own(), low = h - line(j, a), lap = line(j + 1, a) - h, g = n3(x * 380, y * 380, z * 380, 8);
      // bright along the lower edge, where he has run his face into everything; dirt under the lap of the next
      const m = smooth(0.0042, 0.0014, low + 0.0011 * g) * smooth(-0.25, 0.15, n3(a * 5, j * 3.1, seed, 12) + 0.35 * n3(a * 26, h * 80, j, 13)), q = smooth(0.0072, 0.0012, lap + 0.0022 * n3(a * 18, j, 5, 14));
      t.c = V.lerp(V.lerp(t.c, [0.72, 0.72, 0.7], m * 0.85), [0.04, 0.036, 0.033], q * 0.75);
      t.rough = lerp(lerp(t.rough, 0.28, m), 0.92, q);
      t.metal = lerp(t.metal, 1, m) * (1 - 0.7 * q);
      if (d < 1 && !gone) { t.c = V.lerp(t.c, [0.8, 0.64, 0.4], 0.75 * smooth(1, 0.3, d)); t.rough = lerp(t.rough, 0.36, 0.7); t.metal = lerp(t.metal, 1, 0.7); }
      else if (d < 1.8) { const k = smooth(1.8, 1.05, d) * (gone ? smooth(0.2, 0.9, d) * 0.5 + 0.5 : 1); t.c = V.lerp(t.c, [0.05, 0.042, 0.036], k * 0.85); t.rough = lerp(t.rough, 0.92, k); t.metal *= 1 - k * 0.8; }
      if (w < 0 && e < r) { const k = smooth(r, 0, e) * smooth(-0.0065, 0, w) * (gone ? 0.9 : 0.35); t.c = V.lerp(t.c, gone ? [0.42, 0.21, 0.1] : [0.24, 0.4, 0.33], k * 0.7); t.rough = lerp(t.rough, 0.9, k); t.metal *= 1 - k * 0.7; }
    },
  });
};

// ───── the skull is planked like the bottom of the boat: strakes that run from the stem over the crown to the stern, parallel to the keel. In radians out from it
const SEAM = [0, 0.27, 0.56, 0.86, 1.16, 1.75];
const plank = (x, y, z) => { const l = hypot(x, y - YB, z), u = Math.asin(min(1, abs(x) / max(l, 1e-4))) + 0.012 * noise(atan2(y - YB, z) * 2.2, x > 0 ? 1 : 2, 4, 18); let i = 0; while (i < 4 && u > SEAM[i + 1]) i++; return [i, (u - SEAM[i]) / (SEAM[i + 1] - SEAM[i]), (SEAM[i + 1] - u) * l, l]; };
// where he was struck: [degrees over the crown, radians out, metres wide, deep]
const BLOWS = [[118, 0.62, 0.036, 0.0115], [52, 0.86, 0.022, 0.006], [96, -0.95, 0.03, 0.007], [150, -0.4, 0.024, 0.005]].map(([f, u, w, d]) => { const q = (f * PI) / 180; return [[sin(u), cos(u) * sin(q), cos(u) * cos(q)], w, d]; });
const struck = (x, y, z) => { const l = hypot(x, y - YB, z); let h = 0; for (const [d, w, k] of BLOWS) { const e = hypot(x / l - d[0], (y - YB) / l - d[1], z / l - d[2]) * l; if (e < w) h += k * smooth(w, w * 0.1, e); } return h; };
const crown = lift => (a, y, x, z) => { const [i, v] = plank(x, y, z), up = smooth(0, 0.02, y - YB); return lift + (i < 4 ? lerp(-0.0012, 0.0036, v) * up : 0.0008) - struck(x, y, z); };
// a crack from the brow over the right eye to the crown. It goes right through, and what light he has stands in it: [degrees, radians, half its width]
const CRACK = [[15, -0.34, 0.0026], [25, -0.32, 0.0038], [33, -0.43, 0.003], [39, -0.385, 0.0036], [52, -0.47, 0.0024], [59, -0.41, 0.0028], [74, -0.5, 0.0016], [86, -0.47, 0.0006]].map(([f, u, w]) => { const q = (f * PI) / 180; return [[sin(u), cos(u) * sin(q), cos(u) * cos(q)], w]; });
const crack = (x, y, z) => {
  const l = hypot(x, y - YB, z);
  if (x > 0.005 || y < YB - 0.01 || l < 0.03) return 0.05;
  const p = [x / l, (y - YB) / l, z / l];
  let d = 0.05;
  for (let i = 0; i < CRACK.length - 1; i++) { const [a, w] = CRACK[i], [b, k] = CRACK[i + 1], e = V.sub(b, a), g = V.sub(p, a), t = clamp(V.dot(g, e) / V.dot(e, e)); d = min(d, V.len(V.mad(g, e, -t)) * l - lerp(w, k, t)); }
  return d;
};
const planked = (paint, seed) => over(paint, (() => {
  const rivet = (x, y, z) => { const [i, , e, l] = plank(x, y, z), s = (atan2(y - YB, z) + PI) * hypot(y - YB, z) / 0.027, k = round(s); return i > 3 ? [9] : [hypot((s - k) * 0.027, e - 0.0078) / 0.0039, hash(k, i, x > 0 ? 1 : 0, seed) < 0.13]; };
  return {
    fine(x, y, z) { const [d, gone] = rivet(x, y, z); return d > 1 ? 0 : gone ? -0.0015 * smooth(0.8, 0.4, d) : 0.0019 * sqrt(1 - d * d * 0.94); },
    look(t, x, y, z) {
      const [i, v, e] = plank(x, y, z), [d, gone] = rivet(x, y, z), f = atan2(y - YB, z), g = n3(x * 380, y * 380, z * 380, 8), m = i > 3 ? 0 : smooth(0.0042, 0.0012, e + 0.0011 * g) * smooth(-0.25, 0.15, n3(f * 5, i * 3.1, seed, 12) + 0.35 * n3(f * 26, i, seed, 13)), q = i ? smooth(0.0075, 0.001, v * (SEAM[i + 1] - SEAM[i]) * 0.14 + 0.002 * n3(f * 18, i, 5, 14)) : 0;
      t.c = V.lerp(V.lerp(V.mul(t.c, lerp(0.86, 1.12, hash(i, x > 0 ? 1 : 0, seed, 2))), [0.72, 0.72, 0.7], m * 0.8), [0.04, 0.036, 0.033], q * 0.8);
      t.rough = lerp(lerp(t.rough, 0.3, m), 0.92, q);
      t.metal = lerp(t.metal, 1, m) * (1 - 0.7 * q);
      if (d < 1 && !gone) { const k = smooth(1, 0.4, d); t.c = V.lerp(t.c, [0.56, 0.52, 0.46], 0.7 * k); t.rough = lerp(t.rough, 0.4, 0.6); t.metal = lerp(t.metal, 0.95, 0.7); }
      else if (d < 1.8) { const k = smooth(1.8, 1.05, d); t.c = V.lerp(t.c, [0.05, 0.04, 0.034], k * 0.8); t.rough = lerp(t.rough, 0.92, k); t.metal *= 1 - k * 0.8; }
      const c = crack(x, y, z), k = smooth(0.0052, 0.0004, c + 0.001 * g);
      if (k > 0) { t.c = V.lerp(t.c, c < 0.0016 ? [0.5, 0.5, 0.5] : [0.05, 0.04, 0.035], k * 0.8); t.rough = lerp(t.rough, 0.7, k); }
    },
  };
})());

// ───── matter
const SKULL = quiet(planked(PLATE(71, { rust: 0.44, wear: 0.6 }), 1)), HALF = quiet(planked(PLATE(72, { rust: 0.56, wear: 0.5, c: [0.29, 0.295, 0.305] }), 2));
const DOORS = [EDGE(73, { rust: 0.44 }), PLATE(74, { rust: 0.54 }), EDGE(75, { rust: 0.38 }), PLATE(76, { rust: 0.6 }), EDGE(77, { rust: 0.4 })].map(quiet);
const RAIL = TRIM(78, { green: 0.5, wear: 0.95, polish: 0.5 }), COMB = TRIM(79, { green: 0.72, wear: 0.9, brown: 0.6 }), STEMS = TRIM(80, { green: 0.45, wear: 1, polish: 0.5 });
// what it is lined with: hide gone black, tacked in; the sky never got in here
const DARK = { ...HIDE(81, { c: [0.1, 0.085, 0.068], salt: 0.25 }) };
const COLD = { c: [0.62, 0.95, 0.92], rough: 0.4, metal: 0, glow: 0.95, lay: 16, scl: 5 };
// the comb's foot: heads on both sides of the seam
const FOOT = over(TRIM(82, { green: 0.62, wear: 0.8 }), (() => {
  const far = (x, y, z) => { const u = atan2(y - YB, z) * 0.14, k = round(u / 0.021); return hypot(u - k * 0.021, abs(x) - 0.0098) / 0.0031; };
  return { fine: (x, y, z) => { const d = far(x, y, z); return d < 1 ? 0.0017 * sqrt(1 - d * d * 0.94) : 0; }, look(t, x, y, z) { const d = far(x, y, z); if (d < 1) { t.c = V.lerp(t.c, [0.88, 0.72, 0.45], 0.75 * smooth(1, 0.4, d)); t.rough = 0.32; t.metal = 1; } else if (d < 1.7) t.c = V.mul(t.c, lerp(0.4, 1, (d - 1) / 0.7)); } };
})());

export default () => {
  const B5 = p => hard(p, 5);
  // ── the skull: two halves, the left lapped over the right
  const skull = new Group([
    wall(crown(0.0042), 0.0105, (x, y, z) => min(y - 1.716, x + 0.004), 1.71, 1.9, B5(SKULL)),
    wall(crown(0.0024), 0.0088, (x, y, z) => min(y - 1.716, 0.006 - x), 1.71, 1.9, B5(HALF)),
    cut(field([-0.055, 1.82, 0.05, 0.13], (x, y, z) => max(crack(x, y, z), abs(D(x, y, z) + 0.001) - 0.0125), { k: 0.0006 })),
    // the nape: the same strakes run on round the back
    ...[0, 1, 2, 3, 4].map(j => wall((a, y) => proud(j, a, y) - 0.001, 0.011, (x, y, z, a) => min(y - line(j, a), line(j + 1, a) + 0.006 - y, (abs(a) - EAR) * 0.11), LOW[j] - 0.024, LOW[j + 1] + 0.03, B5(nailed(DOORS[(j * 2 + 1) % 5], j, { seed: 2 })))),
    // its doors want a post to shut against
    ...[1, -1].map(s => bar([s * 0.1075, 1.587, 0.013], [s * 0.1075, 1.716, 0.013], 0.0062, 0.0062, B5(quiet(PLATE(83))))),
  ], { k: 0.0008 });
  const lined = new Group([wall((a, y, x, z) => -0.0052 - (y > YB ? struck(x, y, z) : 0), 0.0118, (x, y, z, a) => min(y - 1.6, y > 1.712 ? 1 : (abs(a) - EAR - 0.03) * 0.11), 1.59, 1.9, B5(DARK))], { k: 0.0008 });
  // ── brass: the gunwale round the brow, the foot of the comb, the comb
  const rail = Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * 2 * PI - PI, y = 1.7205 + 0.0165 * max(cos(a), 0) ** 1.3; return on(a, min(y, YB), 0.0085 + 0.013 * max(0, 1 - abs(a) / 0.26) ** 1.4).map((v, k) => (k === 1 ? y : v)); });
  const fins = [];
  // the fin of some big perch, cast in brass: eleven spines once, a web hung between them in scallops, and both torn since. [how much of the spine stands, of the web behind it]
  const LEFT = [[0.62, 0.3], [1, 0.62], [0.96, 0.5], [0.5, 0.16], [1, 0.58], [1.02, 0.64], [0.98, 0.34], [0.42, 0.14], [0.95, 0.56], [0.9, 0.4], [0.6, 0.2]], G = 156 / LEFT.length, crest = f => 0.0095 + 0.0335 * smooth(8, 48, f) * smooth(190, 105, f);
  const P = [];
  LEFT.forEach(([k, web], i) => {
    const f0 = 14 + i * G, h = crest(f0 + G * 0.7), was = i ? LEFT[i - 1][1] : 0.2, q = n => 0.09 * (hash(i, n, 5, 3) - 0.5), T = k > 0.7;
    for (const [u, v] of [[0.05, was * 0.95 + q(1)], [0.24, was * 0.78 + q(2)], [0.42, was * 0.7 + (T ? 0 : q(3) * 2)], [0.58, lerp(was, k, 0.32)], ...(T ? [[0.72, k * 0.86], [0.84, k], [0.9, k * 0.88]] : [[0.7, k * 0.72], [0.76, k], [0.86, k * 0.8]]), [0.95, max(web + 0.1, 0.2)]]) { const f = f0 + u * G, p = dome(f, 0, 0.004 + h * v); P.push([p[2], p[1]]); }
  });
  const root = []; for (let f = 172; f >= 12; f -= 5) { const p = dome(f, 0, -0.004); root.push([p[2], p[1]]); }
  const O = [...P, ...root], cz = (min(...O.map(p => p[0])) + max(...O.map(p => p[0]))) / 2, cy = (min(...O.map(p => p[1])) + max(...O.map(p => p[1]))) / 2;
  const RAYS = over(COMB, (() => {
    // a ray stands in the front edge of every fin, a web behind it
    const ray = (x, y, z) => { const f = (atan2(y - YB, z) * 180) / PI, u = (f - 14) / G; return [(u - floor(u)), D(0, y, z)]; };
    return { fine: (x, y, z) => { const [u, d] = ray(x, y, z); return d < 0.004 ? 0 : 0.002 * smooth(0.13, 0.03, abs(u - 0.82)) + 0.0009 * smooth(0.06, 0.015, abs(u - 0.5)) + 0.0009 * smooth(0.06, 0.015, abs(u - 0.2)); },
      look(t, x, y, z) { const [u, d] = ray(x, y, z), k = smooth(0.15, 0.05, abs(u - 0.82)); if (d > 0.004) { t.c = V.lerp(V.lerp(V.mul(t.c, 0.72), [0.2, 0.33, 0.27], 0.45), [0.86, 0.71, 0.45], k * 0.6); t.rough = lerp(lerp(t.rough, 0.7, 0.4), 0.34, k * 0.6); t.metal = lerp(t.metal * 0.7, 1, k * 0.6); } } };
  })());
  fins.push(plate([0, cy, cz], O.map(([z, y]) => [z - cz, y - cy]), (u, v) => 0.0037 - 0.0008 * smooth(0.012, 0.04, D(0, v + cy, u + cz)), { to: [0, 1, 0], side: [0, 0, 1], round: 0.0012, reach: 0.02, ...B5(RAYS) }));
  const brass = new Group([
    rope(rail, 0.0068, { n: 84, ...B5(RAIL) }),
    wall(0.0075, 0.008, (x, y, z, a) => 0.0085 - abs(y - 1.7205 - 0.0165 * max(cos(a), 0) ** 1.3), 1.7, 1.75, B5(over(RAIL, {}))),
    wall(0.0085, 0.009, (x, y, z) => min(0.0158 - abs(x), y - 1.716), 1.71, 1.92, B5(FOOT)),
    ...fins,
    // the stern: the keel runs down the nape to the rim
    wall((a, y) => 0.0118, 0.012, (x, y, z) => min(0.0095 - abs(x), -z, 1.722 - y, y - 1.572), 1.57, 1.725, B5(FOOT)),
    // the mooring ring at the left temple, on an eye bolt
    drum([0.1235, 1.7235, -0.018], 0.0105, 0.004, 0.0015, { to: [1, 0, 0], ...B5(RAIL) }), bar([0.12, 1.7235, -0.018], [0.1335, 1.7235, -0.018], 0.0046, 0.0052, B5(RAIL)),
    ring([0.1345, 1.7035, -0.0165], 0.0185, 0.0036, { to: [1, 0.12, 0.18], ...B5(RAIL) }),
  ], { k: 0.001 });
  // ── the doors: five strakes each from hinge to stem; the uppermost has the slits
  const slit = (a, y) => { const w = y - (line(5, a) - 0.0125); let d = 9; for (const [p, q] of [[0.2, 0.44], [0.52, 0.8], [0.88, 1.12]]) d = min(d, hypot(max(p - a, a - q, 0) * 0.13, w) - 0.0034); return d; };
  const door = s => {
    const bone = s > 0 ? 22 : 23, B = p => hard(p, bone), gap = 0.0012;
    const leaf = [0, 1, 2, 3, 4].map(j => wall((a, y) => proud(j, a, y) + (s < 0 && j === 1 ? 0.0035 * smooth(0.5, 0.15, abs(a)) : 0), 0.0098, (x, y, z, a) => min(y - line(j, a), line(j + 1, a) + (j < 4 ? 0.006 : -0.0015) - y, (EAR - abs(a)) * 0.11, s * x - gap), LOW[j] - 0.026, LOW[j + 1] + 0.03, B(nailed(DOORS[(j + (s > 0 ? 0 : 2)) % 5], j, { seed: s > 0 ? 3 : 4 }))));
    const L = [...leaf,
      cut(field([0, 1.71, 0.08, 0.17], (x, y, z) => { const a = atan2(s * x, z); return a < 0 ? 0.02 : slit(a, y); }, { k: 0.0006 })),
      // hinges: two knuckles at the ear, a strap forged long across the leaf
      ...[1.612, 1.676].flatMap((y, i) => [bar([s * 0.1155, y - 0.012, 0.018], [s * 0.1155, y + 0.012, 0.018], 0.0056, 0.0056, B(quiet(EDGE(84)))),
        wall(0.0105, 0.012, (x, yy, z, a) => { const u = (EAR - s * a) * 0.128, w = 0.0062 * smooth(0.075, 0.02, u) + 0.0034 * smooth(0.012, 0.004, abs(u - 0.062)) + 0.001; return min(w - abs(yy - y - 0.002 - 0.06 * u * (i ? 0.7 : -0.25)), u + 0.006, 0.07 - u); }, y - 0.03, y + 0.03, B(nailed(quiet(EDGE(85, { rust: 0.5 })), 0, { lost: 2 })))]),
    ];
    if (s > 0) {
      // the stem belongs to the left door and covers the gap: sharp, bright, and struck on everything
      const S = []; for (let i = 0; i <= 16; i++) { const y = lerp(1.5625, 1.7265, i / 16); S.push([STEM(y) + 0.0155 - 0.006 * smooth(1.58, 1.5625, y) - 0.0022 * max(0, n3(y * 71, 1, 1, 3)), y]); }
      const Q = [...S, ...S.map(([, y]) => [STEM(y) - 0.012, y]).reverse()], mz = 0.17, my = 1.645;
      L.push(plate([0, my, mz], Q.map(([z, y]) => [z - mz, y - my]), 0.0055, { to: [0, 1, 0], side: [0, 0, 1], round: 0.0016, reach: 0.02, k: 0.001, paint: STEMS, bone, stiff: true }));
    }
    return new Group(L, { k: 0.0008 });
  };
  const L = door(1), Rr = door(-1), all = [skull, lined, brass, L, Rr], rest = g => new Group(all.filter(q => q !== g), { k: 0.0008 });
  // the light behind the slits, a little way in
  const lit = strips([1, -1].map(s => ({ nu: 12, nv: 1, turn: s < 0, at: (u, v) => { const a = lerp(0.17, 1.15, u); return on(a, line(5, a) - 0.0125 + (v - 0.5) * -0.011, -0.0022).map((q, k) => (k ? q : q * s)); }, flat: (u, v) => [u * 0.13, v * 0.011], paint: COLD, last(t, u) { const m = min(...[0.27, 0.62, 0.93].map(q => abs(u - 0.02 - q * 0.0) + 1)); t.c = [0.62, 0.95, 0.92]; }, bones: () => [[s > 0 ? 22 : 23, 1]], far: 6, soft: 0 })), { shade: false, contact: false });
  // and in the crack, along its whole length
  const split = strips([{ nu: 1, nv: 7, turn: true, far: 6, soft: 0, at: (u, v) => { const [d, w] = CRACK[round(v * 7)], n = CRACK[min(round(v * 7) + 1, 7)][0], b = CRACK[max(round(v * 7) - 1, 0)][0], s = V.norm(V.cross(V.sub(n, b), d)); let l = 0.1; for (let i = 0; i < 30; i++) l -= D(d[0] * l, YB + d[1] * l, d[2] * l) + 0.0044; const p = V.mad(V.mul(d, l), s, (u - 0.5) * (w * 2 + 0.006)); return [p[0], YB + p[1], p[2]]; }, flat: (u, v) => [u * 0.018, v * 0.16], paint: COLD, last(t, u, v) { t.c = V.mul([0.3, 0.52, 0.5], (1 - 0.7 * abs(u - 0.5) * 2) * lerp(0.35, 1, smooth(-0.2, 0.3, n3(v * 7, 1, 1, 21)))); }, bones: () => [[5, 1]] }], { shade: false, contact: false });
  for (const q of [lit, split]) for (let i = 0; i < q.lay.length; i++) { q.mat[i * 4 + 2] = 0.95; q.mat[i * 4] = 1; }
  return join(
    forge(skull, { name: 'skull', h: 0.0036, tris: 1080, tris2: 210, shade: rest(skull) }),
    forge(lined, { name: 'lining', h: 0.005, tris: 170, tris2: 60, shade: rest(lined) }),
    forge(brass, { name: 'brass', h: 0.0028, tris: 820, tris2: 160, shade: rest(brass) }),
    forge(L, { name: 'left door', h: 0.0031, tris: 700, tris2: 120, shade: rest(L) }),
    forge(Rr, { name: 'right door', h: 0.0031, tris: 620, tris2: 105, shade: rest(Rr) }),
    neckOf(1.64, 0.0715, 240), lit, split,
  );
};
