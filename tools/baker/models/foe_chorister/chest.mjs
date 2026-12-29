// The opened breast. Somebody cut it down the middle, sawed the ribs through at the breastbone and bent them outward like the lids of a chest; what was between
// them is torn, and the skin has been folded back over their roots and hemmed with coarse stitches. In the dark behind them, tied into wet red flesh, stands a
// small organ like an altar in a carcass: a case of black wood, seven slender pipes of dull tin, a carved stay, and the lungs, pleated into bellows, on both
// sides of it (bone 38, which the game swells by 40% from its own point when it sings: nothing stands in their way). Light comes only out of the pipes' mouths.
import { Group, V, ball, bar, box, clamp, cut, fbm, field, lerp, limb, noise, plate, rope, smooth } from '../../sdf.mjs';
import { make, sheet, join } from '../../mesh.mjs';
import { lead, over, wood } from '../../matter.mjs';
import { mark } from '../../anatomy.mjs';
import { B, P, SKIN, BONE, FLESH, LIGHT, LAY, loft, rib, breast } from './frame.mjs';
const { abs, max, min, sin, cos, sqrt, hypot, PI } = Math;

export const fine = 1.6;
// metres off the skin of the trunk, and the place on it at a height, so far from its middle
const skinAt = (x, y, z) => { const [rx, rz, cz] = loft(y), Z = z - cz, k0 = hypot(x / rx, Z / rz), k1 = hypot(x / (rx * rx), Z / (rz * rz)); return k1 < 1e-6 ? -rz : (k0 * (k0 - 1)) / k1; };
const on = (x, y, out = 0) => { const [rx, rz, cz] = loft(y), q = sqrt(max(0.02, 1 - (x / rx) ** 2)), n = V.norm([x / (rx * rx), 0, q / rz]); return [x + n[0] * out, y, cz + rz * q + n[2] * out]; };
const MID = 1.468, HIGH = 0.122;
// how wide the skin is folded back: here more, there less, for it was torn and not cut
const leaf = (y, s) => (0.03 * sqrt(max(0, 1 - ((y - MID) / HIGH) ** 2)) + 0.004) * (1 + 0.42 * noise(y * 21, s * 1.7, 2, 8) + 0.14 * noise(y * 62, s, 2, 8));

// ───── the skin, folded back: its inside is out, red and violet, with beads of fat; its edge rolled in and sewn down
const raw = FLESH(5, { c: [0.235, 0.068, 0.07] });
const LEAF = { ...raw, look(t) {
  raw.look(t);
  const [x, y, z] = t.p, f = smooth(0.12, 0.4, fbm(x * 95, y * 95, z * 95, 2, 6)) * smooth(0.0, 0.3, noise(x * 24, y * 24, z * 24, 7));
  t.c = V.lerp(t.c, [0.17, 0.075, 0.15], 0.6 * smooth(0.0, 0.4, noise(x * 31, y * 25, z * 31, 13)));
  t.c = V.lerp(t.c, [0.5, 0.4, 0.22], f * 0.7);
  t.c = V.lerp(t.c, [0.12, 0.03, 0.05], 0.7 * smooth(0.006, -0.001, abs(x) - breast(y)));
} };
function flaps(s) {
  const L = [], hem = [], hemPaint = SKIN(23, { red: 0.9, tone: [0.5, 0.45, 0.37] });
  L.push(field([s * 0.09, MID, 0.05, 0.15], (x, y, z) => {
    const lat = s * x - breast(y), w = leaf(y, s), u = clamp(lat / w), d = skinAt(x, y, z) - 0.0035 - 0.0035 * u * u - 0.0016 * noise(y * 46, x * 30, s, 9);
    return max(abs(d) - 0.0036, -0.004 - lat, lat - w, abs(y - MID) - HIGH) * 0.75;
  }, { paint: LEAF, bone: 3, k: 0.002 }));
  for (let i = 0; i <= 11; i++) { const y = MID + HIGH * cos(PI * (0.03 + 0.94 * (i / 11))); hem.push(on(s * (breast(y) + leaf(y, s)), y, 0.0058 + 0.0022 * noise(i * 1.9, s, 5, 3))); }
  L.push(rope(hem, hem.map((_, i) => 0.005 + 0.0021 * noise(i * 1.3, s, 4, 3)), { n: 24, paint: hemPaint, bone: 3, k: 0.0025 }));
  return L;
}
// each stitch goes in through the hem and out through the skin beside it; crooked, and two have torn out
function stitch(s) {
  const L = [], T = { c: [0.09, 0.075, 0.06], rough: 0.7, lay: LAY.rope, scl: 15 };
  for (let i = 0; i < 9; i++) {
    const y = MID + HIGH * cos(PI * (0.09 + 0.103 * i)), q = noise(i * 2.3, s * 3, 1, 12), x = breast(y) + leaf(y, s);
    if (i === (s > 0 ? 6 : 2)) continue;
    L.push(rope([on(s * (x - 0.0095), y + 0.003 * q, 0.0065), on(s * (x + 0.0005), y + 0.001, 0.0128), on(s * (x + 0.011), y - 0.004 * q - 0.002, 0.001)], 0.0016, { n: 4, paint: T, bone: 3, k: 0.001 }));
  }
  return L;
}

// ───── the ribs. They come on through the skin where body.mjs leaves them, and are bent out from there, each a little further than it wanted to go
// how long, how far out, whether it snapped, how far its end goes up or down
const SAWN = [[0.8, 1.0, 0, 0.012], [1.16, 1.06, 1, 0.021], [0.92, 1.16, 0, 0.002], [1.1, 0.9, 1, -0.006], [0.72, 1.06, 0, -0.02], [0.42, 0.9, 1, -0.012]];
const bentRib = (i, s) => {
  const [long, wide, , up] = SAWN[s > 0 ? i : (i + 2) % 6], q = noise(i * 2.1, s * 3.7, 2, 4), n = i + 1, h = rib(n, 0.8, s, 0.003), k = 1 - 0.22 * abs(i - 2.3) / 2.3;
  return [rib(n, 1.32, s, -0.001), rib(n, 1.02, s, 0.001), h, V.add(h, [s * 0.026 * wide * k, 0.002 + 0.3 * up + 0.004 * q, 0.02]), V.add(h, [s * 0.042 * wide * k, 0.004 + 0.75 * up + 0.006 * q, 0.044 * min(1, long)]), V.add(h, [s * (0.045 + 0.006 * q) * wide * k, 0.006 + 1.3 * up + 0.008 * q, 0.07 * long * k])].slice(0, long < 0.5 ? 5 : 6);
};
const doors = [];
for (const s of [1, -1]) for (let i = 0; i < 6; i++) doors.push({ s, i, P: bentRib(i, s) });
function ribs() {
  const base = BONE({ c: [0.66, 0.62, 0.52] });
  return doors.map(({ s, i, P }) => {
    const end = P[P.length - 1], paint = over(base, { look(t) {
      // the marrow at the cut end, meat still on the root
      const d = V.len(V.sub(t.p, end)), r = smooth(0.034, 0.075, abs(t.p[2] - P[0][2]) + 0.012 * noise(t.p[0] * 90, t.p[1] * 90, t.p[2] * 90, i));
      t.c = V.lerp(t.c, [0.3, 0.07, 0.06], 0.85 * smooth(0.0052, 0.003, d));
      t.c = V.lerp(t.c, [0.27, 0.09, 0.085], 0.85 * (1 - r));
      // brown water has run along it, and dried blood sits in its grain
      t.c = V.lerp(t.c, [0.25, 0.17, 0.1], 0.6 * smooth(0.0, 0.45, noise(t.p[0] * 70, t.p[1] * 160, t.p[2] * 70, i + 9)));
      t.rough = lerp(0.3, t.rough, r);
    } });
    const snap = SAWN[s > 0 ? i : (i + 2) % 6][2];
    return rope(P, snap && P.length > 5 ? [0.0068, 0.0066, 0.0064, 0.0062, 0.0058, 0.0021] : [0.0068, 0.0066, 0.0064, 0.0062, 0.006, 0.0057], { n: 12, paint, bone: 3, k: 0.0012 });
  });
}
// what was between them, torn: thin, wet, dark; it hangs from the upper of the two and has a ragged edge
function webs() {
  const at = (P, t) => { const x = clamp(t) * (P.length - 1), i = min(P.length - 2, x | 0); return V.lerp(P[i], P[i + 1], x - i); };
  const out = [];
  for (const d of doors) {
    const e = doors.find(q => q.s === d.s && q.i === d.i + 1);
    if (!e) continue;
    const far = 0.62 + 0.2 * noise(d.i * 2.7, d.s, 1, 14);
    const f = (u, v) => { const t = lerp(0.26, far * (1 - 0.35 * sin(PI * v) * (0.6 + 0.4 * noise(v * 7, d.i, d.s, 3))), d.s > 0 ? u : 1 - u), p = V.lerp(at(d.P, t), at(e.P, t), v); return V.add(p, [-d.s * 0.004 * sin(PI * v), -0.003 * sin(PI * v), 0]); };
    // from afar its front is enough
    const web = sheet(2, 3, f, (u, v) => { const n = fbm(u * 5, v * 6, d.i, 2, 5); return { c: V.lerp([0.3, 0.08, 0.08], [0.13, 0.04, 0.09], smooth(-0.3, 0.3, n)), rough: 0.24, soft: 0.8, lay: LAY.membrane, scl: 9, bones: [[3, 1]], h: 0.0008 * n }; }, 0.0016);
    web.idx2 = web.idx.slice(0, web.idx.length / 2);
    out.push(web);
  }
  return out;
}

// ───── the organ
const TIN = seed => over(lead({ bloom: 0.7, dents: 0.8, wear: 0.55, c: [0.47, 0.49, 0.48], seed }), { look(t) { t.c = V.mul(t.c, lerp(0.55, 1, smooth(1.37, 1.45, t.p[1]))); } });
const OAK = seed => over(wood({ kind: 'black', worm: 0.5, checks: 0.6, green: 0.25, wear: 0.5, c: [0.17, 0.105, 0.07], seed }), { look(t) { t.rough = min(t.rough, 0.42); } });
const PIPE = [[0.0054, 0.08], [0.0061, 0.097], [0.0071, 0.113], [0.0084, 0.13], [0.0074, 0.108], [0.0061, 0.092], [0.0053, 0.075]].map(([r, h], i) => ({ r, h, x: (i - 3) * 0.0129, y: 1.413 + 0.0016 * sin(i * 2.7), z: 0.036 + 0.003 * cos(i * 1.7) }));
function organ() {
  const L = [], hard = { bone: 3, k: 0.0008, stiff: true };
  PIPE.forEach(({ r, h, x, y, z }, i) => {
    const o = { ...hard, paint: TIN(20 + i) }, lean = i === 5 ? 0.0075 : 0.0012 * sin(i * 4), top = [x + lean, y + h, z + (i === 1 ? 0.005 : 0)], mid = [x + (i === 5 ? 0.0004 : lean * 0.5), y + h * 0.55, z];
    // foot, body; the fifth was bent once and has kept the crease
    L.push(bar([x, y - 0.027, z], [x, y, z], 0.0021, r * 0.98, o), bar([x, y, z], mid, r, r, o), bar(mid, top, r, r, o));
    // the mouth, a slot cut across it between two flattened lips, and the light in it; the end is open and dark
    L.push(cut(box([x, y + 0.0105, z + r], [r * 0.72, 0.0036, r * 0.75], 0.0006, { paint: LIGHT }), { k: 0.0006, bone: 3 }));
    L.push(plate([x, y + 0.0195, z + r * 0.86], [[-r * 0.8, -0.0045], [r * 0.8, -0.0045], [r * 0.45, 0.004], [0, 0.0085], [-r * 0.45, 0.004]], 0.0009, { ...o, round: 0.0004 }));
    L.push(cut(ball(top, [r * 0.72, 0.008, r * 0.72], { paint: { c: [0.03, 0.05, 0.05], rough: 0.8, lay: 3, scl: 8 } }), { k: 0.0006, bone: 3 }));
  });
  // the case: a chest of wind they stand on, two turned posts, a gable with a trefoil, a board behind; and the stay, carved like a row of little pointed windows
  const W = { ...hard, paint: OAK(3) }, PALE = { ...hard, paint: OAK(5) };
  L.push(box([0, 1.377, 0.031], [0.05, 0.0085, 0.0175], 0.0015, W), box([0, 1.3885, 0.032], [0.0535, 0.003, 0.0205], 0.0014, PALE), box([0, 1.3665, 0.032], [0.0545, 0.0035, 0.0215], 0.0014, PALE));
  for (const s of [1, -1]) {
    L.push(bar([s * 0.049, 1.388, 0.041], [s * 0.0475, 1.527, 0.04], 0.0041, 0.0034, W));
    for (const y of [1.4, 1.452, 1.508, 1.527]) L.push(ball([s * 0.0484, y, 0.0405], [0.0058, 0.0032, 0.0058], PALE));
    L.push(bar([s * 0.0475, 1.527, 0.04], [s * 0.021, 1.5505, 0.041], 0.0036, 0.0034, W), bar([s * 0.021, 1.5505, 0.041], [0, 1.578, 0.041], 0.0034, 0.0028, W), ball([s * 0.029, 1.55, 0.041], [0.0045, 0.0045, 0.0034], PALE));
  }
  L.push(ball([0, 1.581, 0.0415], [0.0042, 0.0075, 0.0042], PALE));
  const teeth = []; for (let i = 0; i <= 28; i++) teeth.push([-0.048 + i * 0.096 / 28, 0.0025 + 0.0046 * abs(sin((i / 28) * 7 * PI)) ** 0.7]);
  L.push(plate([0, 1.462, 0.0455], [...teeth, [0.048, -0.0045], [-0.048, -0.0045]], 0.0017, { ...PALE, round: 0.0006, to: [0.035, 1, 0] }));
  return L;
}
// the light that finds its way between the feet of the pipes, dim
const between = () => [ball([0, 1.424, 0.017], [0.04, 0.0085, 0.004], { paint: { ...LIGHT, c: [0.2, 0.5, 0.46], glow: 0.55 }, bone: 3, k: 0.002 })];

// ───── the lungs, pleated; and the flesh that holds all this: cords, vessels, the red walls
const pleat = y => { const v = y / 0.0138, f = abs(v - Math.floor(v) - 0.5) * 2; return 0.0062 * (f - 0.5); };
const LUNG = { c: [0.44, 0.27, 0.26], rough: 0.26, soft: 0.6, lay: LAY.membrane, scl: 9, bump: (x, y, z) => pleat(y + 0.004 * noise(x * 26, y * 12, z * 26, 3)), amp: 0.005,
  fine: (x, y, z) => 0.0004 * fbm(x * 120, y * 120, z * 120, 2, 4),
  look(t) {
    const [x, y, z] = t.p, g = pleat(y + 0.004 * noise(x * 26, y * 12, z * 26, 3));
    t.c = V.lerp(t.c, [0.2, 0.075, 0.13], smooth(0.0012, -0.0026, g) * 0.9);
    t.c = V.lerp(t.c, [0.6, 0.47, 0.42], smooth(0.0016, 0.003, g) * 0.6);
  } };
function flesh() {
  const L = [], wet = seed => FLESH(seed, { c: [0.3, 0.07, 0.065] }), o = { bone: 3, k: 0.004 };
  for (const [a, m, b, r, i] of [[[0.066, 1.53, 0.045], [0.056, 1.516, 0.05], [0.046, 1.52, 0.04], 0.0032, 1], [[-0.068, 1.5, 0.045], [-0.057, 1.478, 0.054], [-0.046, 1.484, 0.042], 0.0036, 2], [[-0.05, 1.372, 0.05], [-0.03, 1.352, 0.052], [-0.012, 1.364, 0.05], 0.0042, 3], [[0.054, 1.382, 0.05], [0.03, 1.36, 0.056], [0.004, 1.366, 0.052], 0.0034, 4], [[0.03, 1.582, 0.05], [0.012, 1.566, 0.054], [-0.016, 1.558, 0.045], 0.003, 5]]) L.push(rope([a, m, b], [r * 1.3, r, r * 1.2], { n: 8, paint: wet(40 + i), ...o }));
  L.push(ball([0.02, 1.352, 0.034], [0.034, 0.014, 0.022], { paint: wet(46), ...o, k: 0.008 }), ball([-0.022, 1.35, 0.03], [0.026, 0.017, 0.024], { paint: wet(47), ...o, k: 0.008 }), ball([-0.006, 1.594, 0.03], [0.034, 0.014, 0.02], { paint: wet(48), ...o, k: 0.006 }));
  return L;
}

export default () => join(
  make(new Group([...flaps(1), ...flaps(-1)]), { h: 0.003, tris: 420, tris2: 100, edge: 0.042, hue: 0, name: 'the skin of the breast' }),
  make(new Group([...stitch(1), ...stitch(-1)]), { h: 0.0016, tris: 140, tris2: 20, hue: 0, name: 'its stitches' }),
  make(new Group(ribs()), { h: 0.0026, tris: 460, tris2: 120, hue: 0, name: 'the ribs' }),
  make(new Group(organ()), { h: 0.0017, tris: 700, tris2: 120, hue: 0, name: 'the organ' }),
  make(new Group(between()), { h: 0.0016, tris: 44, tris2: 20, hue: 0, ao: 0, name: 'its light' }),
  make(new Group([...[1, -1].map(s => ball([s * 0.066, 1.447, 0.011], [0.0195, 0.066, 0.03], { paint: LUNG, bone: 38, k: 0.001 }))]), { h: 0.003, tris: 220, tris2: 50, hue: 0, name: 'the bellows' }),
  make(new Group(flesh()), { h: 0.003, tris: 150, tris2: 40, hue: 0, name: 'the vessels' }),
  ...webs(),
);
export const bones = B;
