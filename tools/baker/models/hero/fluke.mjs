// The weapon: what is left of an anchor. The ring and the shank became pommel and grip, the crown became the guard with one arm whole and one snapped off,
// and out of the other fluke somebody has forged a blade: black slab, ground edge, the sea of the order cut into the flat and once inlaid with brass.
// The point lies at z 1.302 and the fist at 0, for the blows are reckoned from there. Y is where it cuts, X how thick it is.
import { Group, V, TAU, ball, bar, box, clamp, cut, field, hash, lerp, limb, noise, plate, ring, rope, smooth } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { barnacle, cuts, f3, growth, hemp, iron, leather, n3, over, shelter, steel } from '../../matter.mjs';
const { abs, max, min, sin, cos, sqrt, floor } = Math;

export const TIP = 1.302, ROOT = 0.15, mm = 1.2;
// half the width of the blade: it draws in behind the guard and swells toward the point, where the weight is wanted
const LINE = [[ROOT, 0.054], [0.24, 0.0505], [0.45, 0.0485], [0.7, 0.0515], [0.9, 0.059], [1.03, 0.0655], [1.1, 0.0645], [1.17, 0.0515], [1.24, 0.0295], [1.285, 0.0095], [TIP, 0.0012]];
const half = z => {
  let i = 0;
  while (i < LINE.length - 2 && z > LINE[i + 1][0]) i++;
  const [a, b] = [LINE[i], LINE[i + 1]];
  return lerp(a[1], b[1], clamp((z - a[0]) / (b[0] - a[0])));
};
// rounded off, and written down once, for it is asked a million times
const SOFT = Float64Array.from({ length: 1302 }, (_, i) => {
  const z = ROOT - 0.05 + i * 0.001;
  return (half(z - 0.02) + 2 * half(z) + half(z + 0.02)) / 4;
}), softly = z => {
  const u = clamp((z - ROOT + 0.05) * 1000, 0, 1300), i = floor(u);
  return lerp(SOFT[i], SOFT[i + 1], u - i);
};
// what it has been hit against: [where, which edge, how deep, how wide]
const NICKS = [[0.33, 1, 0.004, 0.012], [0.415, -1, 0.0055, 0.02], [0.52, 1, 0.0035, 0.009], [0.61, 1, 0.0095, 0.03], [0.68, -1, 0.004, 0.011], [0.765, 1, 0.0045, 0.013], [0.83, -1, 0.0115, 0.034], [0.905, 1, 0.005, 0.015], [0.97, -1, 0.004, 0.01], [1.045, 1, 0.0075, 0.022], [1.1, -1, 0.0045, 0.012], [1.18, 1, 0.004, 0.012]];
function edge(side) {
  const P = [];
  for (let z = ROOT; z < TIP - 0.004; z += 0.021) P.push([z, softly(z) + 0.0011 * noise(z * 31, side * 3, 0, 5)]);
  for (const [z, s, d, w] of NICKS)
    if (s === side) {
      for (let i = P.length - 1; i >= 0; i--) if (abs(P[i][0] - z) < w * 0.62) P.splice(i, 1);
      const e = softly(z);
      P.push([z - w * 0.55, e], [z - w * 0.18, e - d], [z + w * 0.12, e - d * 0.82], [z + w * 0.3, e - d * 0.3], [z + w * 0.5, e]);
    }
  return P.sort((a, b) => a[0] - b[0]).map(([z, y]) => [z, y * side]);
}
const OUT = [...edge(1), [TIP, 0], ...edge(-1).reverse()];
// the outline has a hundred and more corners; at any place only those within three centimetres count
const NEAR = Array.from({ length: 128 }, (_, i) => {
  const z = ROOT - 0.04 + i * 0.01;
  return OUT.map((a, j) => [a, OUT[(j + 1) % OUT.length]]).filter(([a, b]) => max(a[0], b[0]) > z - 0.03 && min(a[0], b[0]) < z + 0.04).map(([a, b]) => [...a, b[0] - a[0], b[1] - a[1]]);
});
const slab = (x, y, z) => {
  let d = 1e-3, s = 1;
  const L = NEAR[clamp(floor((z - ROOT + 0.04) * 100), 0, 127)], r = 0.0008;
  for (let i = 0; i < L.length; i++) {
    const [az, ay, ez, ey] = L[i], wz = z - az, wy = y - ay, t = clamp((wz * ez + wy * ey) / (ez * ez + ey * ey)), p = z >= az, q = z < az + ez;
    d = min(d, (wz - ez * t) ** 2 + (wy - ey * t) ** 2);
    if (p === q && ey * wz > ez * wy === p) s = -s;
  }
  const e = s * sqrt(d) + r, f = abs(x) - thick(z, y) + r;
  return min(max(e, f), 0) + sqrt(max(e, 0) ** 2 + max(f, 0) ** 2) - r;
};
const deep = z => lerp(0.0182, 0.0122, clamp((z - ROOT) / 1.0)); // half the thickness of the slab
const ground = z => lerp(0.02, 0.034, smooth(0.6, 1.1, z)); // how wide the bevel is
const inward = (z, y) => min(softly(z) - abs(y), (TIP - z) * 0.42);
const thick = (z, y) => {
  const e = inward(z, y), k = clamp(e / ground(z));
  return lerp(0.0019, deep(z) * (1 - 0.1 * clamp(abs(y) / 0.03) ** 2), k);
};

// ───── matter
const BLACK = iron({ rust: 0.27, pits: 0.55, hammer: 1, wear: 0.6, grime: 0.3, seed: 11, c: [0.31, 0.305, 0.31] }), GUARD = growth(iron({ rust: 0.3, pits: 0.8, hammer: 0.7, wear: 0.6, grime: 0.5, seed: 12, c: [0.29, 0.28, 0.275] }), {
  // the crown lay in the mud on one side; there the sea still sits
  weed: 0.5, barnacles: 0.95, crust: 0.35, worms: 0.4, size: 0.0085, seed: 13, where: (x, y, z) => smooth(-0.012, 0.012, x) * smooth(0.215, 0.165, z) * smooth(0.165, 0.09, y) * smooth(-0.15, -0.08, y) * (0.75 + 0.5 * n3(x * 30, y * 30, z * 30, 14)),
});
// the sea of the order, one wave of it, as it is sewn on his cape too: a place along x -0.5 .. 0.5, up y 0 .. 0.6
export const CREST = [[-0.52, -0.05], [-0.5, 0.02], [-0.3, 0.07], [-0.12, 0.18], [0, 0.35], [0.1, 0.5], [0.24, 0.58], [0.38, 0.54], [0.45, 0.42], [0.42, 0.31], [0.35, 0.27], [0.365, 0.36], [0.35, 0.435], [0.28, 0.465], [0.21, 0.42], [0.175, 0.33], [0.18, 0.22], [0.24, 0.12], [0.36, 0.04], [0.52, 0.01], [0.52, -0.05]];
// how far inside an outline a point lies, less than 0 outside
export function within(P, x, y) {
  let d = 1, s = -1;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[i], [bx, by] = P[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey));
    d = min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
    if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) s = -s;
  }
  return s * sqrt(d);
}
// cut into the flat and hammered full of brass: metres inside a wave
const LEN = 0.0535, WAVE = CREST.map(([a, b]) => [a * LEN, b * 0.044 - 0.0105]), SEA0 = 0.232, SEA1 = SEA0 + 13 * LEN;
const sea = (z, y) => (z < SEA0 - 0.004 || z > SEA1 + 0.004 || abs(y) > 0.02 ? -0.01 : min(within(WAVE, ((z - SEA0) / LEN - floor((z - SEA0) / LEN) - 0.5) * LEN, y), z - SEA0, SEA1 - z));
// two lines keep the sea in its bed
const bank = y => min(abs(y - 0.0205), abs(y + 0.0162));
const kept = (x, y, z) => smooth(-0.16, 0.1, f3(x * 12, y * 12, z * 12, 40) + 0.35 * n3(x * 70, y * 70, z * 70, 41) + 0.24) * smooth(1.0, 0.8, (z - SEA0) / (SEA1 - SEA0) + 0.3 * n3(z * 9, y * 9, 0, 42));
const BLADE = over(BLACK, {
  fine(x, y, z) {
    const e = inward(z, y), g = ground(z);
    if (e > g * 0.9 && z > SEA0 - 0.02 && z < SEA1 + 0.02) {
      const s = sea(z, y), b = bank(y), m = kept(x, y, z);
      return -0.0011 * smooth(-0.0009, 0, s) * smooth(0.0012, 0, s) - 0.0010 * smooth(0, 0.0008, s) * (1 - m) - 0.0009 * smooth(0.0011, 0.0002, b) - 0.0004 * m * smooth(0.0009, 0.0003, abs(((z * 0.8 + y) % 0.0052) - 0.0026)) * smooth(0.0008, 0.0016, s);
    }
    // the stone went across the edge, over and over
    return e < g ? 0.00013 * n3(x * 60, y * 90, z * 900, 3) - 0.0003 * cuts(x * 9, y * 14, z * 14, 77, 0.6, 0.018) : 0;
  },
  look(t, x, y, z) {
    const e = inward(z, y), g = ground(z), a = f3(x * 21, y * 30, z * 12, 31), b = n3(z * 260, y * 34, x * 20, 32), k = smooth(1.0, 0.8, e / g + a * 0.34);
    if (e > g * 0.9 && z > SEA0 - 0.02 && z < SEA1 + 0.02) {
      const s = sea(z, y), m = kept(x, y, z), i = smooth(0, 0.0007, s), dark = max(smooth(0.0014, 0.0003, abs(s)), smooth(0.0014, 0.0003, bank(y)), i * (1 - m) * 0.7);
      t.c = V.lerp(t.c, V.mul(V.lerp([0.95, 0.76, 0.42], [0.6, 0.42, 0.2], clamp(0.3 + 0.6 * f3(x * 50, y * 50, z * 50, 43))), 0.94 + 0.2 * b), i * m);
      t.rough = lerp(t.rough, 0.3 + 0.1 * b, i * m);
      t.metal = lerp(t.metal, 0.72, i * m); // a skin on it, or it would be black wherever nothing shines
      t.c = V.lerp(t.c, [0.07, 0.06, 0.052], dark * 0.85);
      t.rough = lerp(t.rough, 0.85, dark);
      t.metal *= 1 - 0.7 * dark;
    }
    if (k > 0) {
      // ground bright, and dark again where rust has had time
      const rust = smooth(0.1, 0.42, a + 0.25 * n3(x * 80, y * 80, z * 80, 33) - 0.25 * smooth(0.006, 0, e)), c = V.mul(V.lerp([0.6, 0.6, 0.59], [0.33, 0.3, 0.28], clamp(rust + 0.15 - b * 0.2)), 1 + 0.16 * b);
      t.c = V.lerp(t.c, c, k * 0.94);
      t.rough = lerp(t.rough, 0.27 + 0.2 * rust + 0.07 * b, k);
      t.metal = lerp(t.metal, 1 - 0.35 * rust, k);
    }
    const s = smooth(0.0042, 0.0012, e + 0.001 * a);
    t.c = V.lerp(t.c, [0.87, 0.86, 0.82], s * 0.9);
    t.rough = lerp(t.rough, 0.2, s);
    t.metal = lerp(t.metal, 1, s);
  },
});
// where the arm broke the iron is grey and coarse as sugar
const BROKEN = { c: [0.42, 0.4, 0.385], rough: 0.5, metal: 0.8, lay: 3, scl: 9, fine: (x, y, z) => 0.0011 * n3(x * 240, y * 240, z * 240, 8) + 0.0016 * n3(x * 90, y * 90, z * 90, 9), look(t, x, y, z) {
  const a = n3(x * 260, y * 260, z * 260, 10), r = smooth(-0.1, 0.5, f3(x * 40, y * 40, z * 40, 11) + 0.35 * shelter(t));
  t.c = V.lerp(V.mul([0.55, 0.53, 0.5], 1 + 0.3 * a), [0.36, 0.19, 0.1], r * 0.8);
  t.rough = 0.42 + 0.4 * r;
  t.metal = 1 - 0.8 * r;
} };
const HOOP = steel({ polish: 0.25, rust: 0.42, wear: 0.8, hammer: 0.8, seed: 14, lay: 3, c: [0.46, 0.45, 0.44] });
const TAR = hemp({ r: 0.0046, tar: 0.75, salt: 0.25, seed: 16, fray: 0.5, c: [0.3, 0.235, 0.155] }), TWINE = hemp({ r: 0.0036, tar: 0.5, salt: 0.3, wet: 0.3, seed: 17, c: [0.36, 0.28, 0.185] });
// a strip of hide wound from the ring to the crown, a cord wound the other way over it, both polished by one hand
const HIDE = leather({ kind: 'belt', wear: 0.5, cracks: 0.45, salt: 0.2, grime: 0.8, seed: 18, c: [0.2, 0.125, 0.09] }), LAP = 0.0265, CORD = 0.034;
const wind = (own, pitch, way) => {
  const q = own(), f = (way * q[0]) / TAU + q[1] / pitch;
  return (f - floor(f)) * pitch;
};
const held = z => smooth(0.075, 0.03, abs(z + 0.005)) + 0.6 * smooth(0.05, 0.015, abs(z + 0.115)); // where the hands lie
const GRIP = over(HIDE, {
  fine(x, y, z, own) {
    const a = wind(own, LAP, 1), b = abs(wind(own, CORD, -1) - CORD / 2), worn = held(z);
    return -0.0011 * smooth(0.0035, 0, a) + 0.0007 * (a / LAP) + (b < 0.0021 ? 0.0021 * sqrt(1 - (b / 0.0021) ** 2) * lerp(1, 0.45, worn) : -0.0005 * smooth(0.0042, 0.0021, b));
  },
  look(t, x, y, z, own) {
    const a = wind(own, LAP, 1), b = abs(wind(own, CORD, -1) - CORD / 2), worn = held(z), g = n3(x * 260, y * 260, z * 260, 19), q = own(), gone = smooth(0.1, 0.35, f3(x * 30, y * 30, z * 30, 20) + worn * 0.3 - 0.12);
    t.c = V.lerp(t.c, V.mul([0.39, 0.265, 0.17], 1 + 0.12 * g), worn * 0.5 * smooth(-0.3, 0.4, f3(x * 24, y * 24, z * 24, 21) + 0.2));
    t.rough = lerp(t.rough, 0.3, worn * 0.7);
    t.c = V.mul(t.c, 1 - 0.55 * smooth(0.0045, 0.0005, a));
    if (b < 0.0025 && gone < 0.75) {
      const tw = 0.5 + 0.5 * sin(q[1] * 2600 + q[0] * 3);
      t.c = V.lerp(t.c, V.mul(V.lerp([0.56, 0.47, 0.33], [0.3, 0.22, 0.15], worn * 0.7), 0.66 + 0.4 * tw), smooth(0.0025, 0.0017, b) * (1 - gone));
      t.rough = lerp(t.rough, lerp(0.85, 0.5, worn), 0.8);
    } else if (b < 0.0042) t.c = V.mul(t.c, 0.6);
  },
});

const SHELL = (r, i) => over(barnacle({ size: r * 1.8, ribs: 2, seed: 23 + i, c: [0.5, 0.46, 0.39] }), { look(t, x, y, z) {
  // slime and rust have got at them too
  const k = smooth(-0.1, 0.5, f3(x * 60, y * 60, z * 60, 50 + i) + 0.4 * shelter(t));
  t.c = V.lerp(t.c, [0.24, 0.21, 0.145], k * 0.85);
} });
const loop = (z, ry, rx, tilt, n = 14, from = 0, turns = 1) => Array.from({ length: Math.round(n * turns) + 1 }, (_, i) => {
  const a = from + (i / n) * TAU;
  return [sin(a) * rx, cos(a) * ry, z + tilt * cos(a + 0.6)];
});
export default function () {
  const arm = [[0, 0.02, 0.13], [0, 0.075, 0.136], [0, 0.128, 0.16], [0, 0.172, 0.202], [0, 0.199, 0.256], [0, 0.21, 0.312]], stump = [[0, -0.02, 0.13], [0, -0.075, 0.137], [0, -0.125, 0.16], [0, -0.16, 0.19]];
  const list = [
    field([0, 0, (ROOT + TIP) / 2, 0.59], slab, { paint: BLADE, k: 0.002 }),
    // the crown, where everything meets
    ball([0, 0, 0.128], [0.031, 0.044, 0.036], { paint: GUARD, k: 0.012 }),
    box([0, 0, 0.158], [0.0205, 0.045, 0.02], 0.008, { paint: GUARD, k: 0.01 }),
    limb([0, 0, 0.13], [0, 0, 0.098], [[0, 0.027], [1, 0.0225]], { paint: GUARD, k: 0.01 }),
    rope(arm, [0.0265, 0.0245, 0.0215, 0.018, 0.0135, 0.0075], { n: 16, paint: GUARD, k: 0.012 }),
    rope(stump, [0.0265, 0.0245, 0.0225, 0.021], { n: 9, paint: GUARD, k: 0.012 }),
    // the palm of the fluke that is still whole
    plate([0, 0.1745, 0.238], [[-0.046, -0.058], [0.046, -0.058], [0.05, -0.044], [0.041, -0.008], [0.024, 0.036], [0.004, 0.076], [-0.004, 0.076], [-0.024, 0.036], [-0.043, -0.008], [-0.05, -0.044]], (x, y) => 0.0052 - 0.0025 * smooth(0.028, 0.05, abs(x)), { F: [[1, 0, 0], [0, 0.46, 0.888], [0, -0.888, 0.46]], round: 0.0016, paint: GUARD, k: 0.004 }),
    // snapped off
    cut(box([0, -0.186, 0.196], [0.05, 0.05, 0.05], 0.001, { to: [0.18, -0.86, 0.5], bump: (x, y, z) => 0.006 * noise(x * 90, y * 90, z * 90, 3) + 0.003 * noise(x * 210, y * 210, z * 210, 4), amp: 0.01, paint: BROKEN, k: 0.0015 })),
    // two hoops shrunk on hot hold blade and crown together
    box([0, 0, 0.1835], [0.0222, 0.0535, 0.0088], 0.0045, { paint: HOOP, k: 0.0012 }),
    box([0, 0, 0.206], [0.0205, 0.0515, 0.0062], 0.004, { paint: HOOP, k: 0.0012 }),
    ...[-0.03, 0.03].flatMap(y => [-1, 1].map(s => ball([s * 0.0222, y, 0.1835], [0.0042, 0.0062, 0.0062], { paint: HOOP, k: 0.001 }))),
    // the grip
    limb([0, 0, -0.142], [0, 0, 0.1], [[0, 0.0168], [0.22, 0.0186], [0.5, 0.0176], [0.8, 0.0188], [1, 0.0182]], { paint: GRIP, k: 0.001 }),
    rope(loop(0.093, 0.0228, 0.0228, 0.0022, 12, 0, 2.6).map((p, i) => [p[0], p[1], p[2] - 0.0075 + i * 0.0003]), 0.0042, { n: 34, paint: TWINE, k: 0.0008 }),
    rope(loop(-0.134, 0.0205, 0.0205, -0.0016, 12, 1, 1.8).map((p, i) => [p[0], p[1], p[2] - i * 0.00032]), 0.0036, { n: 24, paint: TWINE, k: 0.0008 }),
    // the eye and its ring
    box([0, 0, -0.153], [0.0165, 0.0195, 0.012], 0.006, { paint: GUARD, k: 0.004 }),
    ball([0, 0, -0.171], [0.0125, 0.016, 0.013], { paint: GUARD, k: 0.007 }),
    ring([0, 0, -0.1975], 0.0275, 0.0069, { to: [1, 0, 0], paint: over(HOOP, {}), k: 0.002 }),
    // a lashing of tarred line round the crown and down the broken arm, with an end that has come loose
    rope([...loop(0.118, 0.04, 0.0345, 0.004, 12, 0.4, 1), [-0.012, -0.05, 0.106], [0.024, -0.066, 0.13], [0.014, -0.078, 0.163], [-0.024, -0.072, 0.146], [-0.02, -0.084, 0.118], [0.022, -0.092, 0.13], [0.02, -0.098, 0.168], [-0.02, -0.093, 0.166], [-0.027, -0.098, 0.13], [-0.021, -0.118, 0.112], [-0.017, -0.142, 0.108], [-0.021, -0.16, 0.098]], [0.0046, 0.0046, 0.0046, 0.0046, 0.0046, 0.0044, 0.0034], { n: 70, paint: TAR, k: 0.001 }),
  ];
  // and the great ones of them, in three families: [y, z, how many]
  const spots = [];
  [[0.052, 0.128, 4], [0.09, 0.146, 4], [-0.035, 0.135, 4]].forEach(([y0, z0, n], f) => {
    for (let i = 0; i < 60 && n > 0; i++) {
      const r = lerp(0.0045, 0.0105, hash(i, 1, f, 3) ** 1.6 * (n > 2 ? 1 : 0.6)), y = y0 + 0.034 * (hash(i, 2, f, 3) - 0.5), z = z0 + 0.026 * (hash(i, 3, f, 3) - 0.5);
      if (spots.some(q => Math.hypot(q.y - y, q.z - z) < (q.r + r) * 0.82)) continue;
      spots.push({ y, z, r, s: 1 });
      n--;
    }
  });
  const body = new Group(list);
  for (const { y, z, r, s } of spots) {
    // let it down onto the iron
    let x = 0.06;
    for (let i = 0; i < 24; i++) x -= max(body.d(s * x, y, z), 0.0002) * 0.8;
    if (x < 0.008 || body.d(s * x, y, z) > 0.002) continue;
    const e = 0.001, n = V.norm([body.d(s * x + e, y, z) - body.d(s * x - e, y, z), body.d(s * x, y + e, z) - body.d(s * x, y - e, z), body.d(s * x, y, z + e) - body.d(s * x, y, z - e)]), p = [s * x, y, z], h = r * lerp(0.6, 0.95, hash(floor(y * 9999), 5, 0, 1));
    // leaning a little, no two alike, open at the top
    const lean = V.norm(V.add(n, [0, 0.35 * (hash(floor(z * 9999), 6, 0, 1) - 0.5), 0.35 * (hash(floor(z * 9999), 7, 0, 1) - 0.5)])), H = h * 0.95, mouth = [r * 0.62, r * 0.5, r * 0.42];
    list.push(bar(V.mad(p, n, -r * 0.3), V.mad(p, lean, H), r * 1.2, r * 0.6, { paint: SHELL(r, floor(y * 999) & 7), k: 0.001 }), cut(ball(V.mad(p, lean, H + r * 0.46), mouth, { to: lean, side: [0, hash(floor(z * 999), 8, 0, 1) - 0.5, 0.5], k: 0.0006, paint: { c: [0.23, 0.2, 0.155], rough: 0.8, lay: 2, scl: 16 } })));
  }
  return make(new Group(list), { h: 0.0036, tris: 5000, tris2: 900, hue: 0, ao: 0.12, name: 'fluke' });
}
