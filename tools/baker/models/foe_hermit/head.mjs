// The end of the tongue, which is the clapper: a swollen thing as big as a man's chest. Its face is one callus, grey, polished, bruised green by sixty years of
// bronze, and across that it has split into a mouth, with small teeth all round it, a man's. Round about, in puffed lids, whatever eyes had room: they look at you.
import { V, clamp, lerp, smooth, TAU, mixc, n3, f3, over, forge, hard } from './frame.mjs';
import { hash, ball, bar, limb, rope, ring, field, cut, land, Group } from '../../sdf.mjs';
import { make, join, sheet } from '../../mesh.mjs';
import { spot, o3 } from '../../matter.mjs';
import { tooth } from '../../anatomy.mjs';
import { flesh, bones, girth, TONGUE, Y, Z0 } from './tongue.mjs';
import { weigh } from './trunk.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, exp, PI } = Math;

export const fine = (p, n) => (p[2] > 1.95 ? 1.9 : 1);
export const C = [0, 1.172, 2.235], R = [0.186, 0.176, 0.212];
// ───── the eyes: [angle round the axis (0 up, + his left), angle from straight ahead, radius, how far open above and below, which way it looks, kind]
const EYES = [
  [0.7, 0.86, 0.0545, 0.66, 0.44, [-0.08, -0.1]], [-0.76, 0.9, 0.047, 0.54, 0.38, [0.13, -0.05]], [-0.03, 1.1, 0.0345, 0.64, 0.42, [0.03, -0.25]], [1.78, 0.94, 0.0365, 0.58, 0.47, [-0.2, 0.1]],
  [-1.86, 0.93, 0.0345, 0.36, 0.32, [0.2, 0.15], 'blind'], [2.62, 0.98, 0.032, 0.62, 0.47, [-0.05, 0.25]], [-2.72, 1.04, 0.036, -0.2, 0.2, [0, 0], 'shut'], [-1.3, 1.4, 0.0255, 0.62, 0.52, [0.1, 0.1]],
].map(([f, q, r, hi, lo, look, kind], i) => {
  const n = V.norm([sin(f) * sin(q), cos(f) * sin(q), cos(q)]), s = 1 / hypot(n[0] / R[0], n[1] / R[1], n[2] / R[2]), c = V.mad(C, n, s - r * 0.42);
  // it lies as an eye does, its corners level, but on something round and none too straight
  const lean = 0.5 * (hash(i, 1, 2, 130) - 0.5) + (kind === 'shut' ? 0.3 : 0), e0 = V.norm(V.sub([1, 0, 0], V.mul(n, n[0]))), e1 = V.cross(n, e0), X = V.add(V.mul(e0, cos(lean)), V.mul(e1, sin(lean))), Yy = V.cross(n, X), face = V.norm(V.add(n, V.add(V.mul([0, 0, 1], 0.55), V.add(V.mul(X, look[0]), V.mul(Yy, look[1])))));
  return { n, c, r, hi, lo, X, Y: Yy, face, kind, i };
});
const GAPE = { w: 0.088, h: 0.044, tilt: -0.24 }; // the mouth: half as wide, half as high, leaning
const mouthAt = p => { const x = p[0] - C[0], y = p[1] - C[1] + 0.012, c = cos(GAPE.tilt), s = sin(GAPE.tilt), u = x * c + y * s, v = y * c - x * s; return [u, v + 0.35 * u * u / GAPE.w - 0.012 * sin(u * 60) * 0.35, hypot(u / GAPE.w, v / GAPE.h)]; };

const face = p => smooth(0.1, 0.17, p[2] - C[2] + 0.02 * n3(p[0] * 14, p[1] * 14, p[2] * 14, 131)); // how much of the striking face
const HEAD = {
  ...over(TONGUE, {
    fine(x, y, z) {
      const k = face([x, y, z]), crackle = abs(o3(x * 21, y * 21, z * 21, 132)), small = abs(o3(x * 55, y * 55, z * 55, 133));
      return k * (-0.0028 * smooth(0.075, 0.01, crackle) - 0.0012 * smooth(0.09, 0.02, small) + 0.0006 * n3(x * 200, y * 200, z * 200, 134));
    },
    look(t, x, y, z) {
      const k = face([x, y, z]), g = n3(x * 130, y * 130, z * 130, 135), m = f3(x * 12, y * 12, z * 12, 136), crackle = abs(o3(x * 21, y * 21, z * 21, 132));
      let near = 9; for (const e of EYES) near = min(near, V.len(V.sub([x, y, z], e.c)) / e.r);
      // the lids and what is round them: swollen, thin skinned, violet and pink
      mixc(t, [0.7, 0.4, 0.37], smooth(1.75, 1.2, near) * 0.55, 0.22); mixc(t, [0.38, 0.13, 0.24], smooth(1.35, 1.7, near) * smooth(2.4, 1.8, near) * 0.5, 0.2);
      if (k > 0) {
        mixc(t, V.mul([0.36, 0.345, 0.295], 1 + 0.3 * m + 0.1 * g), k * smooth(1.45, 1.9, near) * 0.9, 0.42);
        mixc(t, [0.13, 0.23, 0.175], k * smooth(-0.15, 0.35, m + 0.2 * g) * smooth(1.5, 2.1, near) * 0.75, 0.46);
        mixc(t, [0.66, 0.6, 0.47], k * smooth(0.25, 0.8, t.form) * 0.5, 0.3);
        mixc(t, [0.17, 0.045, 0.05], k * smooth(0.06, 0.012, crackle) * 0.9, 0.3);
      }
      const q = mouthAt([x, y, z])[2]; if (z > C[2]) { mixc(t, [0.5, 0.11, 0.12], smooth(1.5, 1.12, q) * 0.85, 0.2); mixc(t, [0.1, 0.012, 0.02], smooth(1.02, 0.85, q) * 0.95, 0.2); }
    },
  }), soft: 0.55, lay: 15, scl: 7,
};
const GULLET = { c: [0.12, 0.015, 0.022], rough: 0.16, lay: 15, scl: 7, soft: 0.4, fine: (x, y, z) => 0.003 * sin(z * 260 + 3 * n3(x * 30, y * 30, z * 30, 137)), look(t) { const d = clamp((C[2] + R[2] - t.p[2]) / 0.12); t.c = V.lerp([0.42, 0.09, 0.09], [0.02, 0.002, 0.006], smooth(0.05, 0.75, d)); } };

// ───── an eyeball, made of rings from the pupil out: its light sits in the vertices of the iris
const spokes = e => (e.r > 0.04 ? 16 : 12);
function eyeball(e) {
  const { c, r, kind } = e, F = V.norm(e.face), X = V.norm(V.sub(e.X, V.mul(F, V.dot(e.X, F)))), U = V.cross(F, X), Q = [0.03, 0.2, 0.245, 0.4, 0.6, 0.665, 0.95, 1.55], blind = kind === 'blind', n = spokes(e);
  const ang = v => { const u = clamp(v) * 7, i = min(floor(u), 6); return lerp(Q[i], Q[i + 1], u - i); };
  return sheet(n, 7, (u, v) => { const q = ang(v), a = -u * TAU, b = r * (1 + 0.085 * smooth(0.72, 0.2, q)); return V.add(c, V.add(V.mul(F, cos(q) * b), V.add(V.mul(X, cos(a) * sin(q) * b), V.mul(U, sin(a) * sin(q) * b)))); }, (u, v) => {
    const q = ang(v), a = u * TAU, fib = n3(cos(a) * 9, sin(a) * 9, q * 3, 138 + e.i) * 0.6 + 0.5 * n3(cos(a) * 24, sin(a) * 24, q * 5, 139 + e.i), oval = 0.222 * (1 + 0.45 * abs(sin(a)) ** 3), pup = smooth(oval + 0.02, oval - 0.015, q), iris = smooth(0.66, 0.61, q), limb_ = smooth(0.46, 0.63, q) * iris;
    let col = V.mul([0.72, 0.62, 0.46], 1 - 0.35 * smooth(0.75, 1.3, q)), glow = 0, rough = 0.09;
    const vein = smooth(0.12, 0.0, abs(n3(cos(a) * 5, sin(a) * 5, q * 4, 140 + e.i))) * smooth(0.66, 1.05, q);
    col = V.lerp(col, [0.56, 0.11, 0.07], clamp(vein * 0.8 + 0.3 * smooth(0.9, 1.3, q)));
    if (blind) { col = V.lerp(col, V.mul([0.6, 0.62, 0.55], 1 + 0.2 * fib), iris * 0.85); col = V.lerp(col, [0.72, 0.73, 0.66], pup * 0.7); }
    else {
      const flame = V.lerp([1, 0.72, 0.2], [0.8, 0.24, 0.03], smooth(0.26, 0.6, q + 0.08 * fib)); // light round the pupil, embers at the edge
      col = V.lerp(col, V.mul(flame, 0.85 + 0.5 * fib), iris); col = V.lerp(col, [0.2, 0.05, 0.01], limb_ * 0.7); col = V.lerp(col, [0.008, 0.004, 0.004], pup);
      glow = q > 0.24 && q < 0.62 ? 0.62 : q < 0.24 ? 0.0 : 0.04;
    }
    return { c: col.map(x => clamp(x)), rough, glow, soft: 0.3, lay: 16, scl: 0.5, bones: bones([0, 0, 2.3]) };
  });
}
// far away an eye is every other spoke and four of its seven rings, on the same vertices: it must still look
const closed = (m, nu) => { const L = [], J = [0, 2, 4, 6, 7]; for (let k = 0; k < 4; k++) for (let q = 0; q < nu; q += 2) { const v = (j, i) => J[j] * (nu + 1) + i, a = v(k, q), b = v(k, q + 2), c = v(k + 1, q + 2), d = v(k + 1, q); L.push(a, b, c, a, c, d); } m.idx2 = Uint32Array.from(L); return m; };

export default () => {
  const P = { paint: HEAD, bone: 27, k: 0.02 }, G = [];
  const skull = field([...C, 0.3], (x, y, z) => { const X = (x - C[0]) / R[0], Yy = (y - C[1]) / R[1], Zz = (z - C[2]) / R[2], k0 = sqrt(X * X + Yy * Yy + Zz * Zz), k1 = hypot(X / R[0], Yy / R[1], Zz / R[2]), d = k1 < 1e-5 ? -0.17 : (k0 * (k0 - 1)) / k1; return max(d, z - C[2] - 0.19) * 0.95; }, { ...P, k: 0.05, amp: 0.02, bump(x, y, z) {
    const f = atan2(x - C[0], y - C[1]), k = face([x, y, z]);
    // lobes that press on one another like the segments of something, flattened in front where it strikes
    return (1 - k) * (0.012 * n3(sin(f) * 2.6, cos(f) * 2.6, z * 5, 141) - 0.016 * smooth(0.13, 0.0, abs(n3(sin(f) * 1.9 + 7, cos(f) * 1.9, z * 3.6, 142)))) + k * 0.006 * n3(x * 16, y * 16, z * 16, 143);
  } });
  G.push(...flesh(), skull);
  // the skin of the neck lies bunched behind it, in folds that begin and end, most of them below, as on the neck of an old bull
  for (let i = 0; i < 8; i++) {
    const h = n => hash(i, n, 5, 147), mid = PI + (i % 2 ? 1 : -1) * (0.35 + 1.5 * h(1)), span = 1.1 + 0.8 * h(2), z = 1.86 + 0.022 * i, w = 0.0085 + 0.0075 * h(3), slant = 0.09 * (h(4) - 0.5);
    G.push(rope(Array.from({ length: 11 }, (_, j) => { const u = j / 5 - 1, f = mid + u * span, v = z + slant * u + 0.02 * u * u, [rx, ry] = girth(v); return [sin(f) * (rx + 0.002 - 0.012 * u * u), Y + cos(f) * (ry + 0.002 - 0.012 * u * u), v]; }), t => max(0.0022, w * sin(PI * t) ** 0.7), { n: 22, paint: HEAD, bone: 27, k: 0.013 }));
  }
  // plates of callus on the striking face, worn flat
  for (let i = 0; i < 7; i++) { const f = i * 2.4, q = 0.1 + 0.055 * hash(i, 1, 1, 144), p = [C[0] + sin(f) * q, C[1] + cos(f) * q * 0.95, 0], z = C[2] + 0.158 - 0.35 * (q - 0.09); if (EYES.some(e => hypot(p[0] - e.c[0], p[1] - e.c[1]) < e.r * 1.25 + 0.055)) continue; G.push(ball([p[0], p[1], z], [0.052, 0.046, 0.022], { ...P, k: 0.026 })); }
  // ── the eyes: a swelling, the socket, and two lids with an edge to them, over a ball that is there
  for (const e of EYES) {
    const { n, c, r, hi, lo, X, Y: U } = e, F = [X, U, n], shut = e.kind === 'shut';
    G.push(ball(V.mad(c, n, -r * 0.25), [r * 1.72, r * 1.62, r * 1.2], { F, ...P, k: r * 0.5 }), ball(V.mad(V.mad(c, U, -r * 0.95), n, r * 0.2), [r * 1.15, r * 0.52, r * 0.52], { F, ...P, k: r * 0.22 }), ball(V.mad(V.mad(c, U, r * 0.98), n, r * 0.16), [r * 1.28, r * 0.5, r * 0.55], { F, ...P, k: r * 0.22 }));
    G.push(cut(ball(c, r * 1.16, { paint: { ...HEAD, look(t, x, y, z, own) { HEAD.look(t, x, y, z, own); mixc(t, [0.3, 0.05, 0.05], 0.8, 0.12); } }, bone: 27 }), { k: 0.0015 }));
    const cu = cos(hi), su = sin(hi), cl = cos(lo), sl = sin(lo), T = r * 0.135, RL = r * 1.13;
    const lids = field([...c, r * 1.35], (x, y, z) => {
      const p = [x - c[0], y - c[1], z - c[2]], h = V.dot(p, X), v = V.dot(p, U), f = V.dot(p, n), d = V.len(p), bow = 0.06 * r * Math.cos((h / r) * 1.4);
      const top = -((v - bow) * cu - f * su), low = v * cl + f * sl + (shut ? 0.004 : 0), a = max(abs(d - RL) - T, min(top, low), -f - r * 0.35);
      return a * 0.92;
    }, { paint: { ...HEAD, look(t, x, y, z, own) {
      HEAD.look(t, x, y, z, own);
      const p = [x - c[0], y - c[1], z - c[2]], v = V.dot(p, U), f = V.dot(p, n), edge = min(-(v * cu - f * su), v * cl + f * sl);
      mixc(t, [0.74, 0.35, 0.31], smooth(-r * 0.34, -r * 0.06, edge) * 0.75, 0.12); // the wet rim
      mixc(t, [0.3, 0.09, 0.14], smooth(0.4, 0.95, sin(edge * 620 / (r * 18) + 2 * n3(x * 60, y * 60, z * 60, 145))) * 0.35);
    } }, bone: 27, k: r * 0.13 });
    G.push(lids);
  }
  // ── the mouth: split open, lips of raw flesh rolled out, a gullet behind
  const c = cos(GAPE.tilt), s = sin(GAPE.tilt), rimAt = (f, q = 1, z = 0) => { const u = sin(f) * GAPE.w * q, v = cos(f) * GAPE.h * q - 0.35 * u * u / GAPE.w * 1 + 0.004 * sin(u * 60); return [C[0] + u * c - v * s, C[1] - 0.012 + u * s + v * c, C[2] + z]; };
  const front = f => { const p = rimAt(f, 1.12); return p[2] = C[2] + 0.176 - 1.5 * ((p[0] - C[0]) ** 2 + (p[1] - C[1]) ** 2), p; };
  G.push(rope(Array.from({ length: 25 }, (_, i) => front((i / 24) * TAU)), t => 0.0135 + 0.004 * sin(t * TAU * 5) * 0.5, { n: 40, paint: HEAD, bone: 27, k: 0.01 }));
  G.push(cut(field([C[0], C[1], C[2] + 0.12, 0.16], (x, y, z) => { const p = [x, y, z], [, , q] = mouthAt(p), d = z - (C[2] - 0.02); return max((q - 1) * GAPE.h * 0.75 * (0.6 + 0.4 * clamp(d / 0.12)), -d); }, { paint: GULLET, bone: 27 }), { k: 0.008 }));
  const g = new Group(G, { k: 0.015 }), meat = weigh(make(g, { name: 'tongue', h: 0.0052, tris: 4050, tris2: 800, edge: 0.054, hue: 0, ao: 0.2, reach: 0.01, log: true }), p => bones(p[2] > 2.02 ? [0, 0, max(p[2], 2.05)] : p));
  // ── teeth all the way round, a man's, small, none straight
  const TOOTH = tooth({ c: [0.68, 0.58, 0.4], rot: 0.35 }), GUM = over(HEAD, { look(t, x, y, z) { mixc(t, [0.5, 0.17, 0.17], 0.8, 0.14); } }), T = [];
  for (let i = 0; i < 25; i++) {
    const f = (i / 25) * TAU + 0.1 * (hash(i, 1, 3, 146) - 0.5), gone = hash(i, 2, 3, 146) < 0.12, p = rimAt(f, 0.98, 0.138), inn = V.norm(V.sub(rimAt(f, 0.3, 0.138), p)), q = hash(i, 3, 3, 146) - 0.5, d = V.norm(V.add(V.add(V.mul(inn, 0.62 + 0.35 * q), [0, 0, 0.85]), V.mul(V.cross(inn, [0, 0, 1]), 0.3 * q))), side = V.cross(d, inn), l = (0.017 + 0.007 * hash(i, 4, 3, 146)) * (gone ? 0.35 : 1), w = 0.0072 + 0.0022 * hash(i, 5, 3, 146);
    T.push(limb(V.mad(p, d, -0.008), V.mad(p, d, l), [[0, w * 0.7, w * 0.62], [0.35, w * 0.92, w * 0.66], [0.8, w, w * 0.42], [1, w * 0.86, w * 0.26]], { side, ...hard(TOOTH, 27), k: 0.0012 }));
  }
  const gum = rope(Array.from({ length: 29 }, (_, i) => rimAt((i / 28) * TAU, 1.02, 0.127 + 0.002 * sin(i * 2.3))), 0.0125, { n: 44, paint: GUM, bone: 27, k: 0.005 });
  const teeth = forge(new Group([gum, ...T], { k: 0.0025 }), { name: 'teeth', h: 0.0026, tris: 700, tris2: 130, reach: 0.005, shade: g });
  const all = (m, B) => { for (let i = 0; i < m.lay.length; i++) { m.bi.set([B[0][0], B[1][0], 0, 0], i * 4); m.bw.set([B[0][1], B[1][1], 0, 0], i * 4); } return m; }, HB = bones([0, 0, 2.3]);
  return join(meat, all(teeth, HB), ...EYES.filter(e => e.kind !== 'shut').map(e => closed(all(eyeball(e), HB), spokes(e))));
};
