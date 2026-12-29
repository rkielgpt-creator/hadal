// The head. The face has been torn open from the brow to the chin, and each half is still there, drawn outward and sewn into the edge of the hood with
// black thread: high up, either side of a crack in the forehead, two closed eyes with lashes, asleep; under them half a nose folded flat; at the bottom half a
// mouth with its corner pulled down, and the two ends of a sawn jaw. Between them is no face, only the throat, held shut by the fingers of face.mjs.
// The hood above the chin is sculpted here with the skull, as one solid: wool at the crown, skin at the face, and no edge between.
import { Group, V, ball, bar, box, clamp, cut, fbm, field, lerp, limb, noise, only, rope, smooth } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { mark, tooth } from '../../anatomy.mjs';
import { B, P, SKIN, BONE, FLESH, LIGHT, tidy, spend } from './frame.mjs';
import { hide, HIDE, seam, SKULL, GRAIN, matter, hang } from './hide.mjs';
const { abs, max, min, sin, cos, sqrt, PI } = Math;

export const fine = (p, n) => (p[2] > 0.02 ? 1.9 : 0.9);
// One half of the face lies on the front of the skull, turned a little outward. z of its skin at (x from the middle, y), and the way out of it
const PAGE = { c: [0.058, 1.918, 0.028], r: [0.061, 0.138, 0.058] };
export const page = (x, y) => PAGE.c[2] + PAGE.r[2] * sqrt(max(0.04, 1 - ((x - PAGE.c[0]) / PAGE.r[0]) ** 2 - ((y - PAGE.c[1]) / PAGE.r[1]) ** 2));
const out = (s, x, y) => V.norm([(s * (x - PAGE.c[0])) / PAGE.r[0] ** 2, (y - PAGE.c[1]) / PAGE.r[1] ** 2, (page(x, y) - PAGE.c[2]) / PAGE.r[2] ** 2]);
// half the width of the hole by height: a crack in the brow, wide at once below the eyes, narrowing to the split chin. The edges are torn, not cut
const GAP = [[1.755, 0.003], [1.775, 0.0095], [1.795, 0.0125], [1.808, 0.021], [1.826, 0.037], [1.85, 0.05], [1.9, 0.0565], [1.935, 0.0545], [1.955, 0.047], [1.966, 0.031], [1.974, 0.0135], [1.99, 0.0075], [2.008, 0.0058], [2.026, 0.0028], [2.042, 0]];
export const gap = (y, s = 0) => {
  let i = 0;
  while (i < GAP.length - 2 && y > GAP[i + 1][0]) i++;
  const w = lerp(GAP[i][1], GAP[i + 1][1], smooth(GAP[i][0], GAP[i + 1][0], y));
  return max(0, w + min(w * 0.3, 0.0042) * fbm(y * 62, s * 3.3 + 1, 2, 2, 7));
};
// the throat behind it: hollowed out under the edges, then narrowing as it goes in and down
export const gullet = (y, z, s = 0) => gap(y + 0.22 * max(0, 0.075 - z), s) * lerp(0.42, 1.16, smooth(-0.045, 0.05, z)) * lerp(1, 0.86, smooth(0.062, 0.08, z));
// ridges across the roof of a mouth, going on down as the rings of a windpipe
const palate = (x, y, z) => 0.0017 * sin(z * 270 + 14 * abs(x) + 1.6 * noise(x * 16, y * 9, z * 14, 2)) * smooth(0.066, 0.045, z) * (0.7 + 0.5 * noise(x * 22, y * 18, z * 18, 12));
const DARK = { c: [0.05, 0.025, 0.03], rough: 0.4, lay: 7, scl: GRAIN };
const PART = seed => ({ ...SKIN(seed), c: [0.36, 0.24, 0.27], rough: 0.3 }); // lips: thin, violet

const TOOTH = { ...tooth({ rot: 0.55, c: [0.74, 0.67, 0.5] }), scl: GRAIN };

function half(s, list, lines) {
  const at = (x, y, up = 0) => [s * x, y, page(x, y) + up], T = (x, y) => { const n = out(s, x, y); return V.norm([n[2], 0, -n[0]]); }, low = s > 0 ? 0 : -0.007;
  const sk = q => (list.push(q), q);
  // the brow: what is left of the ridge, drawn up and outward by the hood it is sewn to
  sk(bar(at(0.028, 2.004, 0.0005), at(0.098, 2.0035 + low, -0.004), 0.0095, 0.0085, { bone: 5, k: 0.014 }));
  // the eye: a sunken socket, the ball under its lids, the upper lid swollen and hanging over the lower
  const ex = 0.0655, ey = 1.9825 + low, en = out(s, ex, ey), et = T(ex, ey), turn = { to: V.norm([-s * 0.1, 1, 0]), side: et };
  list.push(cut(ball(at(ex, ey - 0.002, 0.008), [0.0245, 0.0185, 0.0155], turn), { k: 0.011, bone: 5 }));
  sk(ball(at(ex, ey - 0.001, -0.0085), [0.0178, 0.0146, 0.0145], { ...turn, bone: 5, k: 0.003 }));
  sk(ball(at(ex, ey + 0.0035, -0.0065), [0.0182, 0.0105, 0.0138], { ...turn, bone: 5, k: 0.002 }));
  sk(ball(at(ex, ey - 0.0155, -0.004), [0.015, 0.0048, 0.0062], { ...turn, bone: 5, k: 0.007 }));
  const lid = u => at(ex + u * 0.0172, ey - 0.0042 - 0.0042 * (1 - u * u) + 0.0018 * u, 0.004);
  lines.push({ p: [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map(lid), n: en, w: 0.0029, h: -0.0016, c: [0.07, 0.045, 0.055], deep: 0.025 });
  // lashes, stuck together in threes, lying on the cheek
  for (let i = 0; i < 11; i++) { const u = -0.86 + i * 0.172, a = lid(u); lines.push({ p: [a, V.add(a, [s * 0.0022 * u + s * 0.0012 * (i % 3 - 1), -0.0046 - 0.0014 * (i % 2), 0])], n: en, w: 0.0011, h: 0.0003, c: [0.15, 0.11, 0.12], deep: 0.025 }); }
  // the fold of the lid, the bag under the eye, the livid ring round it, and what has run out of it for thirty years
  lines.push({ p: [at(ex - 0.017, ey + 0.006), at(ex - 0.006, ey + 0.0112), at(ex + 0.007, ey + 0.0112), at(ex + 0.018, ey + 0.004)], n: en, w: 0.0027, h: -0.0012, c: [0.46, 0.33, 0.39], deep: 0.02 });
  lines.push({ p: [at(ex - 0.015, ey - 0.018), at(ex, ey - 0.0225), at(ex + 0.016, ey - 0.017)], n: en, w: 0.0075, h: -0.001, c: [0.48, 0.34, 0.44], deep: 0.02 });
  lines.push({ p: [at(ex - 0.02, ey - 0.003), at(ex - 0.021, ey - 0.018), at(ex - 0.012, ey - 0.055), at(ex - 0.009, ey - 0.1), at(ex + 0.004, ey - 0.15)], n: en, w: 0.0034, h: -0.0003, c: [0.5, 0.42, 0.45], deep: 0.03 });
  for (const [dy, k] of [[0.026, 0.7], [0.0315, 0.85]]) lines.push({ p: [at(ex - 0.03, ey + dy - 0.003), at(ex, ey + dy + 0.001), at(ex + 0.028, ey + dy - 0.004)], n: en, w: 0.0014, h: -0.0007, c: [k, k * 0.9, k * 0.92], deep: 0.02 });
  // half a nose: the bone, the wing, half a nostril, laid flat against the cheek beside the tear
  const nx = y => gap(y, s) + 0.0085;
  sk(limb(at(0.022, 1.984 + low * 0.5, 0.0005), at(nx(1.93) + 0.002, 1.93 + low, 0.004), [[0, 0.005, 0.0045], [0.6, 0.0058, 0.0085], [1, 0.007, 0.0115]], { side: T(0.06, 1.94), bone: 5, k: 0.006 }));
  sk(ball(at(nx(1.925) + 0.0085, 1.9235 + low, 0.002), [0.0085, 0.0078, 0.0062], { to: [0, 1, 0], side: T(0.07, 1.91), bone: 5, k: 0.004 }));
  list.push(cut(ball(at(nx(1.92) + 0.002, 1.9155 + low, 0.005), [0.0042, 0.0032, 0.0065], { paint: DARK }), { k: 0.002, bone: 5 }));
  // half a mouth: both lips shut, torn through where the hole is, the corner drawn down by the weight of the jaw
  const my = 1.8095 + low * 0.6, mx = gap(my, s) + 0.001, LIP = PART(71 + s);
  list.push(rope([at(mx, my + 0.0048, 0.002), at(mx + 0.016, my + 0.0056, 0.0025), at(mx + 0.036, my - 0.001, 0.0005), at(mx + 0.05, my - 0.0105, -0.002)], [0.0056, 0.0056, 0.0044, 0.0024], { n: 10, paint: LIP, bone: 5, k: 0.004 }));
  list.push(rope([at(mx - 0.002, my - 0.005, 0.0015), at(mx + 0.015, my - 0.0048, 0.0025), at(mx + 0.034, my - 0.0105, 0.0), at(mx + 0.048, my - 0.0155, -0.003)], [0.006, 0.0062, 0.0046, 0.0024], { n: 10, paint: LIP, bone: 5, k: 0.004 }));
  lines.push({ p: [at(mx - 0.004, my), at(mx + 0.016, my + 0.0002), at(mx + 0.035, my - 0.0065), at(mx + 0.052, my - 0.016)], n: out(s, mx + 0.02, my), w: 0.0019, h: -0.0012, c: [0.24, 0.15, 0.17], deep: 0.03 });
  // folds from the wing of the nose down past the corner of the mouth, and from the corner to the jaw
  lines.push({ p: [at(nx(1.92) + 0.02, 1.915), at(mx + 0.056, 1.862), at(mx + 0.062, my - 0.012)], n: out(s, 0.09, 1.86), w: 0.0034, h: -0.0013, c: [0.72, 0.62, 0.64], deep: 0.03 });
  lines.push({ p: [at(mx + 0.052, my - 0.015), at(mx + 0.05, my - 0.03)], n: out(s, 0.09, 1.8), w: 0.003, h: -0.001, c: [0.76, 0.66, 0.68], deep: 0.03 });
  // the jaw: sawn through at the chin. Each half hangs in its own skin, and the bone stands out of it, flat at the saw cut, with two teeth still in it
  sk(rope([[s * 0.095, 1.85, 0.002], [s * 0.08, 1.8, 0.048], [s * 0.055, 1.781 + low * 0.5, 0.077], [s * 0.034, 1.777 + low * 0.7, 0.09]], [0.014, 0.013, 0.012, 0.0095], { n: 10, bone: 5, k: 0.013 }));
  const J0 = [s * 0.04, 1.776 + low * 0.7, 0.086], J1 = [s * 0.0125, 1.7845 + low * 0.9, 0.0975], JB = BONE({ c: [0.68, 0.63, 0.52] }), jaw = { ...JB, scl: GRAIN, look(t) { JB.look(t); const c = V.sub(t.p, J1), end = smooth(0.003, 0.0005, abs(V.dot(c, V.norm(V.sub(J0, J1))) + 0.004)); t.c = V.lerp(t.c, [0.21, 0.06, 0.055], end * smooth(0.0065, 0.004, V.len(c))); t.c = V.lerp(t.c, [0.3, 0.1, 0.09], smooth(0.008, 0.018, V.len(c) + 0.004 * noise(t.p[0] * 200, t.p[1] * 200, 1, 3)) * 0.9); } };
  list.push(rope([J0, V.lerp(J0, J1, 0.55), J1], [[0.0055, 0.0092], [0.0052, 0.0095], [0.005, 0.0088]].map(r => (r[0] + r[1]) / 2), { n: 6, paint: jaw, bone: 5, k: 0.002 }));
  list.push(box(V.lerp(J0, J1, 0.62), [0.0046, 0.0115, 0.0083], 0.0032, { to: V.sub(J1, J0), side: [0, 0, 1], paint: jaw, bone: 5, k: 0.003 }));
  // raw gum about the roots, and the teeth: one worn, one broken
  list.push(rope([V.add(J0, [0, 0.0085, 0]), V.add(V.lerp(J0, J1, 0.5), [0, 0.0088, 0.0006]), V.add(J1, [s * 0.004, 0.0078, 0.0006])], [0.0036, 0.0042, 0.003], { n: 6, paint: FLESH(74 + s, { c: [0.27, 0.085, 0.09] }), bone: 5, k: 0.002 }));
  for (const [q, h, r, tilt] of [[0.3, 0.0105, 0.0037, -0.2], [0.62, 0.0125, 0.0041, 0.12], [0.9, 0.006, 0.0036, 0.25]]) { const c = V.add(V.lerp(J0, J1, q), [0, 0.0065, 0.0006]); list.push(bar(c, V.add(c, [-s * tilt * h, h, 0.0008]), r, r * (h < 0.007 ? 0.8 : 0.62), { paint: TOOTH, bone: 5, k: 0.0007 })); }
  // the bone of the face looks out of the torn edge: a rim of it all down the side, and in it what is left of his own teeth
  const edge = [];
  for (let i = 0; i <= 9; i++) { const y = 1.822 + i * 0.0158, x = gap(y, s); edge.push([s * (x + 0.0012), y, page(max(x, 0.02), y) - 0.0085 - 0.003 * noise(i * 1.7, s * 2, 3, 6)]); }
  list.push(rope(edge, edge.map((_, i) => 0.0046 + 0.0016 * noise(i * 2.1, s * 3, 1, 8)), { n: 22, paint: BONE({ c: [0.72, 0.63, 0.5] }), bone: 5, k: 0.003 }));
  // the knuckles the fingers grow from, where the cheekbone was, and the cords that pull them, running back under the skin to the ear
  for (let k = 0; k < 4; k++) {
    const R = P((s > 0 ? 22 : 30) + k * 2), e = [s * 0.117, lerp(1.905, R[1], 0.62), 0.012];
    sk(ball(V.add(R, [s * 0.004, 0, -0.006]), [0.0135, 0.0105, 0.012], { bone: 5, k: 0.007 }));
    sk(rope([V.add(R, [s * 0.008, 0, -0.003]), V.add(V.lerp(R, e, 0.5), [s * 0.006, 0, 0.009]), e], [0.0052, 0.0043, 0.003], { n: 6, bone: 5, k: 0.004 }));
    lines.push({ p: [V.add(R, [s * 0.016, 0.009, 0]), V.add(R, [s * 0.01, 0.0105, 0.004]), V.add(R, [-s * 0.006, 0.0095, 0.004])], n: out(s, 0.085, R[1]), w: 0.0022, h: -0.0008, c: [0.62, 0.42, 0.45], deep: 0.03 });
  }
  // black thread, drawing the skin of the face into the edge of the hood: big stitches, some torn out
  for (let i = 0; i < 13; i++) {
    const y = 1.822 + i * 0.0155, q = noise(i * 2.7, s * 3.1, 1, 9);
    if (q > 0.5) continue;
    const x = 0.0845 + 0.013 * sin(clamp((y - 1.8) / 0.25) * PI) + 0.003 * q, a = at(x, y + 0.004 * q), b = at(x + 0.017, y + 0.003 - 0.008 * q), n = out(s, x + 0.004, y);
    lines.push({ p: [a, [b[0], b[1], b[2] - 0.004]], n, w: 0.0017, h: 0.0011, c: [0.1, 0.09, 0.09], deep: 0.03 });
    // the hole each one has pulled
    lines.push({ p: [a, V.add(a, [0, 0.0006, 0])], n, w: 0.0036, h: -0.0012, c: [0.55, 0.36, 0.38], deep: 0.03 });
  }
}
// teeth: rings of them, small and worn, going down one behind the other
function teeth() {
  const L = [];
  for (let r = 0; r < 4; r++) for (const s of [1, -1]) for (let i = 0; i < 7 - r; i++) {
    const q = noise(i * 1.7 + r, r * 3.3, s, 5), z = 0.069 - r * 0.021 + 0.003 * q, y = 1.826 - r * 0.008 + (i + 0.4 * (r % 2)) * 0.0205 + 0.003 * q, x = gullet(y, z, s) + 0.0025;
    if (q < -0.5 || x < 0.012) continue;
    const a = [s * x, y, z], d = V.norm([-s, 0.18 * noise(i, r, s, 3), r ? -0.55 : 0.05]), l = 0.0125 - r * 0.0012 + 0.003 * q;
    L.push(bar(a, V.mad(a, d, l), 0.0039 - r * 0.0004, q > 0.25 ? 0.0024 : 0.0013, { paint: TOOTH, bone: 5, k: 0.0012 }));
  }
  return L;
}

export default () => {
  const list = [], lines = [];
  list.push(ball(SKULL.c, [0.1, 0.139, 0.112], { bone: 5, k: 0.01 }));
  // the neck's upper end, so that nothing looks in under the chin
  list.push(limb([0, 1.87, -0.02], [0, 1.72, -0.032], [[0, 0.066, 0.075], [0.72, 0.046, 0.05], [1, 0.026, 0.03]], { bone: [[5, 0], [4, 1]], k: 0.02 }));
  for (const s of [1, -1]) {
    list.push(ball([s * PAGE.c[0], PAGE.c[1], PAGE.c[2]], PAGE.r, { bone: 5, k: 0.018 }));
    half(s, list, lines);
  }
  // the palest thing about him: waxen where it is stretched, livid in the hollows, raw towards the tear
  const base = SKIN(9, { tone: [0.6, 0.585, 0.5], red: 0.5, wrinkles: 0.9, veins: 1, blue: 0.1 }), FACE = mark({ ...base, scl: GRAIN, look(t, x, y, z, own) {
    base.look(t, x, y, z, own);
    const [px, py, pz] = t.p, s = px > 0 ? 1 : -1, d = abs(px) - gap(py, s), f = smooth(0.02, 0.06, pz), r = smooth(0.011, -0.001, d + 0.004 * noise(py * 90, px * 90, 1, 4)) * smooth(0.045, 0.07, pz);
    t.c = V.lerp(t.c, [0.68, 0.64, 0.52], 0.4 * f * smooth(-0.2, 0.5, t.form + 0.3 * noise(px * 22, py * 22, pz * 22, 6)));
    t.c = V.lerp(t.c, [0.33, 0.25, 0.33], 0.55 * smooth(0.1, 0.65, -t.form) * f);
    // red about the knuckles of the fingers, where they pull
    let near = 1; for (let k = 0; k < 4; k++) { const R = P((s > 0 ? 22 : 30) + k * 2); near = min(near, V.len(V.sub(t.p, R))); }
    t.c = V.lerp(t.c, [0.44, 0.27, 0.27], 0.55 * smooth(0.021, 0.007, near) * f);
    t.c = V.lerp(t.c, [0.34, 0.09, 0.085], r * 0.9);
    t.rough = lerp(t.rough, 0.22, r);
  } }, lines);
  for (const q of list) if (!q.paint && q.op !== 'cut') q.paint = FACE;
  // the hood, melting into all that
  list.push(field([0, 1.88, -0.01, 0.34], hide(0.0035), { paint: HIDE, bone: 5, k: 0.011, mk: 0.02 }));
  // the hole, and the throat behind it: raw at the rim, then ridged, violet and nearly black
  const raw = FLESH(1, { c: [0.2, 0.052, 0.056] }), THROAT = { ...raw, lay: 8, scl: 7, fine: (x, y, z) => palate(x, y, z), look(t) {
    raw.look(t);
    t.rough = 0.5;
    const d = smooth(0.078, 0.0, t.p[2]);
    t.c = V.lerp(t.c, [0.075, 0.018, 0.04], d * 0.85);
    // pale gristle on the ridges
    t.c = V.lerp(t.c, [0.42, 0.24, 0.24], 0.45 * smooth(0.0009, 0.002, palate(...t.p)) * (1 - 0.6 * d));
  } };
  list.push(cut(field([0, 1.9, 0.04, 0.2], (x, y, z) => max(abs(x) - gullet(y, z, x > 0 ? 1 : -1), -0.042 - z, y - 2.045) * 0.75, { paint: THROAT }), { k: 0.003, mk: 0.006, bone: 5 }));
  // what sings: two pale cords with a slit between them; the light in it comes last
  for (const s of [1, -1]) list.push(rope([[s * 0.012, 1.835, -0.022], [s * 0.0165, 1.88, -0.028], [s * 0.008, 1.925, -0.024]], [0.008, 0.0095, 0.007], { n: 8, paint: FLESH(8, { c: [0.42, 0.16, 0.17] }), bone: 5, k: 0.006 }));
  const end = only(field([0, 1.9, 0, 0.4], seam, {}));
  // most of its triangles go to the two halves of the face, and of those most to the eyes
  const dear = ([x, y, z]) => (z < 0.03 ? 0 : 1.2 * smooth(0.05, 0.065, z) + 5 * smooth(0.036, 0.02, Math.hypot(abs(x) - 0.0655, (y - 1.975) * 1.2)) + 1.5 * smooth(0.03, 0.015, abs(y - 1.805))) * smooth(-0.004, 0.0, abs(x) - gap(y, x > 0 ? 1 : -1));
  const skull = tidy(hang(spend(make(new Group([...list, end]), { h: 0.003, tris: 12000, tris2: 0, edge: 0.03, hue: 0, melt: 0, touch: matter, name: 'the head' }), 3050, 540, dear)));
  const T = make(new Group(teeth()), { h: 0.0018, tris: 380, tris2: 60, hue: 0, ao: 0.6, name: 'the teeth' });
  // a mesh of its own, so that it still shines from afar, when the rest has been thinned
  const lamp = make(new Group([ball([0, 1.882, -0.033], [0.0085, 0.037, 0.0095], { paint: LIGHT, bone: 5 })]), { h: 0.0025, tris: 56, tris2: 24, hue: 0, ao: 0, name: 'its light' });
  return [skull, T, lamp];
};
export const bones = B;
