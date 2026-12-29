// Vesper's hands, in Vael's red gloves. She was only going to mend them. And what is left of the winding handle, with the chain shackled to it
import { Group, TAU, ball, bar, box, cut, drum, field, lathe, limb, ring, rope } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { ARM, BELT, HEMP, IRON, LAY, RIM, RUST, SKIN, STEEL, V, clamp, drowned, hash, lerp, noise, over, smooth, wood, wool } from './_rig.mjs';
import { GRIP, grasp } from './_grasp.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;

// knitted, and worn through where a hand has knuckles: what looks out of the holes is not wool
const YARN = wool({ knit: true, c: [0.36, 0.052, 0.04], worn: 0.75, dirt: 0.55, salt: 0.35, moth: 0.3, seed: 21 }), FLESH = [0.62, 0.5, 0.34];
const HOLES = [];
for (const s of [1, -1]) for (const [x, y, z, r] of [[0.775, 0.998, 0.045, 0.0115], [0.772, 1.0, 0.004, 0.0085], [0.75, 0.972, 0.03, 0.007], [0.71, 1.045, 0.045, 0.0075], [0.765, 0.985, -0.022, 0.01]]) HOLES.push([s * x, y + (s > 0 ? 0 : 0.006), z + (s > 0 ? 0 : 0.012), r]);
// under 0: a hole. Otherwise metres to the nearest
const hole = (x, y, z) => { let d = 1; for (const [a, b, c, r] of HOLES) d = min(d, hypot(x - a, y - b, z - c) - r); return d + 0.0026 * noise(x * 210, y * 210, z * 210, 31); };
const stitch = (x, y, z) => 0.5 + 0.5 * sin((x - y) * 520) * sin(z * 520 + 1.5 * sin((x - y) * 260));
export const GLOVE = over(YARN, {
  fine: (x, y, z) => 0.0007 * stitch(x, y, z) - 0.0022 * smooth(0.001, -0.001, hole(x, y, z)) + 0.0009 * smooth(0.004, 0.0005, abs(hole(x, y, z) - 0.002)),
  look(t, x, y, z) {
    const h = hole(x, y, z), inside_ = smooth(0.0006, -0.001, h), rim = smooth(0.0045, 0.0008, h) * (1 - inside_), q = stitch(x, y, z), n = noise(x * 60, y * 60, z * 60, 5), worn = clamp(0.4 + 0.8 * noise(x * 24, y * 24, z * 24, 6) + (t.form || 0));
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(t.c[i] * lerp(0.72, 1.1, q), [0.56, 0.17, 0.13][i], worn * 0.35), [0.62, 0.23, 0.17][i], rim * 0.6), FLESH[i] * (0.75 + 0.25 * n), inside_);
    // black with oil in the palm
    const k = smooth(0.034, 0.014, hypot(abs(x) - 0.723, y - 1.01)) * 0.7;
    for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.045, 0.02, 0.015][i], k);
  },
});
const R = 0.0165, G0 = GRIP(-1), at = d => [G0[0], G0[1], G0[2] + d];
export const EYE = 0.225; // where the chain begins, metres before the grip
function handle() {
  const P = { bone: ARM(-1).hand, stiff: true }, ASH = wood({ kind: 'drift', axis: 'z', worm: 0.2, checks: 0.5, wear: 0.9, c: [0.36, 0.26, 0.15], seed: 4 }), G = [
    limb(at(-0.135), at(0.135), [[0, 0.0175, 0.0175], [0.12, 0.0195, 0.0195], [0.5, R, R], [0.88, 0.0195, 0.0195], [1, 0.0175, 0.0175]], { ...P, side: [1, 0, 0], paint: ASH, k: 0.002 }),
    ...[-0.138, 0.138].map(d => lathe(at(d), [[0.0195, -0.011], [0.0205, 0], [0.0195, 0.011]], 0.0022, { ...P, to: [0, 0, 1], paint: IRON, k: 0.002 })),
    bar(at(-0.155), at(0.198), 0.0092, 0.0092, { ...P, paint: IRON, k: 0.002 }), ball(at(-0.158), 0.0135, { ...P, paint: IRON, k: 0.004 }),
    ring(at(EYE - 0.004), 0.0205, 0.0068, { ...P, to: [1, 0, 0], paint: IRON, k: 0.004 }),
    // the crank it was: bent short, and sawn through
    rope([at(-0.15), V.add(at(-0.168), [0, 0.03, 0]), V.add(at(-0.165), [0, 0.075, 0])], [0.0095, 0.009, 0.0085], { ...P, n: 8, paint: IRON, k: 0.004 }), drum(V.add(at(-0.165), [0, 0.08, 0]), 0.0155, 0.007, 0.002, { ...P, to: [0, 0, 1], paint: RUST, k: 0.004 }),
  ];
  for (const [from, to] of [[-0.095, -0.05], [0.05, 0.098]]) {
    const n = Math.round((to - from) / 0.0088);
    G.push(rope(Array.from({ length: n * 6 + 1 }, (_, i) => V.add(at(lerp(from, to, i / (n * 6))), [sin((i / 6) * TAU) * (R + 0.0032), cos((i / 6) * TAU) * (R + 0.0032), 0])), 0.0046, { ...P, n: n * 6, paint: HEMP({ r: 0.0046, tar: 0.7, seed: from > 0 ? 3 : 8 }), k: 0.0015 }));
  }
  return G;
}
// cuffs with a rib in them, and a thread that has begun to run
function cuffs() {
  const G = [];
  for (const s of [1, -1]) {
    const a = [s * 0.618, 1.131, 0.004], b = [s * 0.664, 1.079, 0.008], d = V.norm(V.sub(b, a)), side = V.norm([0.75, 0.65 * s, 0]), up = V.cross(d, side), f = (x, y, z) => { const p = V.sub([x, y, z], a); return atan2(V.dot(p, side), V.dot(p, up)); };
    G.push(limb(V.mad(a, d, -0.012), b, [[0, 0.037, 0.0425], [0.1, 0.0395, 0.045], [0.5, 0.0335, 0.0395], [1, 0.0315, 0.038]], { side, paint: GLOVE, k: 0.012, bone: [[ARM(s).fore, 0.1], [ARM(s).hand, 0.95]], amp: 0.003, bump: (x, y, z) => 0.0021 * sin(f(x, y, z) * 21) }));
    G.push(rope([V.add(a, [s * 0.012, -0.03, 0.03]), V.add(a, [s * 0.014, -0.075, 0.036]), V.add(a, [s * 0.004, -0.115, 0.03]), V.add(a, [s * 0.016, -0.16, 0.034])], [0.002, 0.0021, 0.0019, 0.001], { n: 12, k: 0.001, paint: { c: [0.43, 0.06, 0.042], rough: 0.95, lay: LAY.wool, scl: 9 }, bone: ARM(s).fore }));
  }
  return G;
}
export const fine = () => 1.3;
export default () => {
  const build = { fat: 0.55, old: 0.2, skin: GLOVE, nails: false, seed: 9, size: 0.218 };
  return join(
    make(new Group([cuffs(), grasp(1, 0.0165, build), grasp(-1, 0.0175, build)].flat(9), { k: 0.005 }), { h: 0.0034, tris: 2500, tris2: 380, name: 'vesper, gloves', edge: 0.03, hue: 0 }),
    make(new Group(handle().flat(9), { k: 0.003 }), { h: 0.0034, tris: 1000, tris2: 200, name: 'vesper, handle', edge: 0.12, hue: 0 }),
  );
};
