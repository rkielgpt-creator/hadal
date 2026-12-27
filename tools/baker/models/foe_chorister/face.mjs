// The face that is a throat, and the eight fingers that hold it shut. They stand in the rim of the hood like the teeth of a trap, four from each side,
// the right ones a finger's width lower so that they lace; when it sings the game turns each pair outward about its root (bones 22 to 37).
import { Group, V, ball, bar, clamp, fbm, lerp, limb, noise, rope, smooth } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { tooth, mark } from '../../anatomy.mjs';
import { B, P, PALE, SKIN, NAIL, FLESH, LIGHT, LAY } from './frame.mjs';
import { MOUTH } from './body.mjs';
const { abs, max, min, sin, cos, sqrt, hypot, PI } = Math, TAU = PI * 2;

export const fine = 1.6;
// the front of the coif, as body.mjs makes it
const front = (x, y) => -0.012 + 0.118 * sqrt(max(0.02, 1 - (x / 0.116) ** 2 - ((y - 1.935) / 0.148) ** 2));
// the wall of the hollow, `deep` metres behind its mouth and t round it
const wall = (t, deep, inn = 0) => {
  const z = 0.1 - deep, s = sqrt(max(0.01, 1 - ((z - MOUTH.c[2]) / MOUTH.r[2]) ** 2));
  return [(MOUTH.r[0] * s - inn) * cos(t), MOUTH.c[1] + (MOUTH.r[1] * s - inn) * sin(t), z];
};
// gum: wet, violet where the blood stands, pale where it is stretched over the roots
const GUM = { c: [0.46, 0.27, 0.31], rough: 0.2, soft: 0.6, lay: LAY.flesh, scl: 10, fine: (x, y, z) => 0.0005 * fbm(x * 160, y * 160, z * 160, 2, 3), look(t) {
  const n = fbm(t.p[0] * 30, t.p[1] * 30, t.p[2] * 30, 3, 8);
  t.c = V.lerp(V.mul(t.c, 1 + 0.6 * min(0, t.edge)), [0.7, 0.62, 0.56], smooth(0.0, 0.6, n + t.form) * 0.55);
  t.rough = clamp(0.16 + 0.2 * abs(n), 0.1, 1);
} };
// the lip of the hole: skin outside, gum inside, and no line between them
const hide = SKIN(9), LIP = { ...GUM, look(t, x, y, z, own) {
  const q = hypot(t.p[0] / 0.071, (t.p[1] - MOUTH.c[1]) / 0.1) + 0.08 * fbm(t.p[0] * 40, t.p[1] * 40, t.p[2] * 40, 2, 5), k = smooth(0.97, 1.12, q) * smooth(0.06, 0.09, t.p[2] + 0.02);
  GUM.look(t);
  if (k > 0) {
    const s = { ...t, c: hide.c.slice(), rough: hide.rough };
    hide.look(s, x, y, z, own);
    t.c = V.lerp(t.c, s.c, k);
    t.rough = lerp(t.rough, s.rough, k);
  }
} };
const TOOTH = tooth({ rot: 0.5, c: [0.7, 0.63, 0.47] });

function finger(k, s) {
  const a = (s > 0 ? 22 : 30) + k * 2, R = P(a), J = P(a + 1), y = R[1], h = (i, j) => noise(k * 3.1 + i, s * 2.3, j, 7), up = [0, 1, 0];
  // across the hole and in again: the second and third bones close the cage. No two are quite alike, and one on each side has lost its grip
  const lax = (k === 2 && s > 0) || (k === 1 && s < 0) ? 1 : 0;
  const M = [s * (0.021 + 0.007 * h(1, 2)), y - 0.0005 + 0.0012 * h(2, 2), 0.162 + 0.005 * h(3, 2) + 0.009 * lax], T = [-s * (0.03 + 0.008 * h(4, 2) - 0.012 * lax), y - 0.001 + 0.0015 * h(5, 2), 0.146 + 0.005 * h(6, 2) + 0.016 * lax];
  const d1 = V.norm(V.sub(J, R)), d2 = V.norm(V.sub(M, J)), d3 = V.norm(V.sub(T, M)), out = d => { const n = V.norm(V.cross(up, d)); return n[2] < 0 ? V.mul(n, -1) : n; }, n1 = V.mul(V.norm(V.cross(up, d1)), s), n2 = out(d2), n3 = out(d3);
  // creases across each knuckle, and the cord along the first bone
  const crease = (c, d, n, w) => [-1, 0, 1].map(i => ({ p: [V.add(V.mad(c, d, i * 0.0026), [0, w, 0]), V.add(V.mad(c, d, i * 0.0026), [0, -w, 0])], n, w: 0.0009, h: -0.0005, c: [0.72, 0.6, 0.58], deep: 0.012 }));
  const S = mark(PALE(11 + k + (s > 0 ? 0 : 4)), [...crease(J, d1, V.norm(V.add(n1, n2)), 0.007), ...crease(M, d2, V.norm(V.add(n2, n3)), 0.006), { p: [V.mad(R, n1, 0.006), V.mad(J, n1, 0.006)], n: n1, w: 0.0016, h: 0.0006, deep: 0.01 }]);
  const o = { paint: S, k: 0.0035 }, w = 1 + 0.08 * h(7, 1);
  return [
    // the root: a knuckle in a socket of gum, so that it may turn
    ball(V.add(R, [s * 0.007, 0, -0.011]), [0.019, 0.0125, 0.014], { paint: LIP, bone: 5, k: 0.008 }),
    ball(R, [0.0098 * w, 0.0092 * w, 0.0098 * w], { ...o, bone: a }),
    // thin from above and below, so that the two hands lace without touching: the game opens them one by one
    limb(R, J, [[0, 0.0066 * w, 0.0078 * w], [0.5, 0.0053 * w, 0.0064 * w], [1, 0.006 * w, 0.0072 * w]], { ...o, side: up, bone: a }),
    // a knuckle is two knobs and a hollow, not a ball
    ...[1, -1].map(v => ball(V.add(V.mad(J, n1, 0.0014), [0, v * 0.0022, 0]), [0.006 * w, 0.0045 * w, 0.0062 * w], { ...o, bone: [[a, 0], [a + 1, 1]] })),
    limb(J, M, [[0, 0.0058 * w, 0.0068 * w], [0.5, 0.0047 * w, 0.0056 * w], [1, 0.0053 * w, 0.0062 * w]], { ...o, side: up, bone: a + 1 }),
    ...[1, -1].map(v => ball(V.add(V.mad(M, n2, 0.0012), [0, v * 0.0018, 0]), [0.0052 * w, 0.0041 * w, 0.0054 * w], { ...o, bone: a + 1 })),
    limb(M, T, [[0, 0.005 * w, 0.0058 * w], [0.6, 0.0044 * w, 0.005 * w], [1, 0.0035 * w, 0.0036 * w]], { ...o, side: up, bone: a + 1 }),
    ball(V.mad(T, d3, -0.003), [0.005 * w, 0.0042 * w, 0.0046 * w], { ...o, bone: a + 1 }),
    // the nail, on the back of the last bone: long, ridged, dirty under its end
    ball(V.mad(V.lerp(M, T, 0.74), n3, 0.0036), [0.0041 * w, 0.0105, 0.0016], { to: d3, side: up, paint: NAIL, bone: a + 1, k: 0.001 }),
  ];
}

export default () => {
  const list = [];
  // the rim: where wool that became skin becomes gum. Thick at the sides where the fingers root, thin and drawn at brow and chin
  const loop = [], thick = [];
  for (let i = 0; i <= 32; i++) {
    const t = (i / 32) * TAU, x = 0.071 * cos(t), y = MOUTH.c[1] + 0.1 * sin(t);
    loop.push([x, y, front(x, y) + 0.0005]);
    thick.push(0.0062 + 0.0035 * abs(cos(t)) + 0.0016 * noise(i * 0.9, 3, 1, 4));
  }
  list.push(rope(loop, thick, { n: 64, paint: LIP, bone: 5, k: 0.005 }));
  // rings of gristle going down it, as in a windpipe, and rows of small worn teeth between them
  for (let r = 0; r < 2; r++) {
    const ringd = [], thick = [];
    for (let i = 0; i <= 24; i++) {
      ringd.push(wall((i / 24) * TAU + 0.3 * r, 0.03 + r * 0.03 + 0.006 * sin(i * 0.52 + r * 2), 0.0005));
      thick.push(0.003 + 0.0014 * noise(i * 0.8, r * 5, 2, 9));
    }
    ringd[24] = ringd[0];
    list.push(rope(ringd, thick, { n: 40, paint: FLESH(3 + r, { c: [0.21, 0.07, 0.08] }), bone: 5, k: 0.006 }));
  }
  for (let r = 0; r < 4; r++) {
    const n = 26 - r * 3, deep = 0.013 + r * 0.024;
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5 * (r % 2)) / n) * TAU, q = noise(i * 1.7, r * 3.3, 1, 5), a = wall(t, deep - 0.002, -0.003), b = wall(t + 0.05 * q, deep + 0.004, 0.0105 + 0.004 * q - r * 0.001);
      if (q < -0.4) continue; // some are gone
      list.push(bar(a, b, 0.0036 - r * 0.0003, q > 0.3 ? 0.0022 : 0.0013, { paint: TOOTH, bone: 5, k: 0.0015 }));
    }
  }
  // the light it sings with, far down: a slit, as between the cords of a voice
  list.push(ball([0, MOUTH.c[1] - 0.012, MOUTH.c[2] - MOUTH.r[2] + 0.012], [0.011, 0.04, 0.008], { paint: LIGHT, bone: 5, k: 0.004 }));
  for (const s of [1, -1]) list.push(ball([s * 0.016, MOUTH.c[1] - 0.012, MOUTH.c[2] - MOUTH.r[2] + 0.016], [0.013, 0.05, 0.012], { paint: FLESH(8, { c: [0.3, 0.1, 0.12] }), bone: 5, k: 0.006 }));
  for (const s of [1, -1]) for (let k = 0; k < 4; k++) list.push(...finger(k, s));
  return make(new Group(list), { h: 0.0028, tris: 3300, tris2: 520, melt: 0.012, hue: 0, name: 'the face' });
};
export const bones = B;
const sing = {};
for (let i = 0; i < 8; i++) {
  const s = i < 4 ? 1 : -1, a = 22 + i * 2;
  sing[a] = [0, s * 70, 0];
  sing[a + 1] = [0, s * 40, 0];
}
export const poses = { sing };
