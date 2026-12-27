// What hangs on Vael's belt: scissors for the wick, a can of oil with a long spout, a tin of matches, the log, and the slack of the line in a coil
import { Group, TAU, ball, bar, box, cut, drum, field, lathe, limb, ring, rope } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { girdle } from '../../drape.mjs';
import { copper, engrave, runes } from '../../matter.mjs';
import { BELT, BRASS, HEMP, HIPS, IRON, PAPER, RIM, STEEL, V, clamp, hash, leather, lerp, noise, smooth, stain } from './_rig.mjs';
import { coat, flesh } from './vael_body.mjs';
const { sin, cos, abs, max, min, atan2, hypot, PI } = Math;

// a leather band along a closed line of points, `up` wide each way
export const band = (P, up, thick, o) => Array.from({ length: P.length - 1 }, (_, i) => limb(P[i], P[i + 1], [[0, up, thick], [1, up, thick]], { side: [0, 1, 0], k: 0.004, ...o }));
export default () => {
  const b = flesh(), c = coat(b), P = girdle({ body: b, over: [c] }, 1.112, 0.004, [0, 0], 30), H = { bone: HIPS, stiff: true }, G = [band(P, 0.0195, 0.0042, { ...H, paint: BELT })];
  // where the belt runs at an angle, `out` metres off it
  const at = (a, out = 0, dy = 0) => {
    const q = (((a / TAU) % 1) + 1) % 1 * 30, i = Math.floor(q), p = V.lerp(P[i], P[i + 1], q - i), n = V.norm([p[0], 0, p[2]]);
    return [p[0] + n[0] * out, p[1] + dy, p[2] + n[2] * out];
  }, out = a => V.norm([at(a)[0], 0, at(a)[2]]);
  // ───── the buckle: brass, with a lamp on it
  {
    const p = at(0.1, 0.005), n = out(0.1), s = V.cross([0, 1, 0], n);
    G.push(cut(box(V.mad(p, n, 0.004), [0.0145, 0.02, 0.013], 0.003, { ...H, side: s, to: [0, 1, 0], k: 0.001 })), field([...p, 0.05], (x, y, z) => {
      const q = V.sub([x, y, z], p), u = abs(V.dot(q, s)), v = abs(q[1]), w = V.dot(q, n), d = max(u - 0.026, v - 0.029), i = max(u - 0.0185, v - 0.0205);
      return max(d, -i, abs(w - 0.002) - 0.0042);
    }, { ...H, paint: RIM, k: 0.002 }), bar(V.mad(V.mad(p, s, 0.022), n, 0.006), V.mad(V.mad(p, s, -0.022), n, 0.007), 0.003, 0.0026, { ...H, paint: RIM, k: 0.001 }));
    // its tongue of leather hangs down
    G.push(limb(V.mad(V.mad(p, s, -0.03), n, 0.004), V.add(V.mad(V.mad(p, s, -0.05), n, 0.012), [0, -0.11, 0]), [[0, 0.0175, 0.0032], [0.9, 0.0165, 0.003], [1, 0.006, 0.003]], { ...H, side: s, paint: BELT, k: 0.004 }));
  }
  const loop = a => rope([at(a, 0.004, 0.026), at(a, 0.012, 0), at(a, 0.007, -0.034)], [0.0045, 0.0048, 0.0045], { ...H, paint: BELT, k: 0.002, n: 8 });
  // ───── the scissors: a box on one blade catches the snuff
  {
    const a = -0.95, n = out(a), s = V.cross([0, 1, 0], n), o = V.add(at(a, 0.014), [0, -0.075, 0]), S = { ...H, paint: STEEL, k: 0.002 }, q = (u, v, w = 0) => V.add(V.mad(V.mad(o, s, u), n, w), [0, v, 0]);
    G.push(loop(a), ring(q(0.021, 0.034), 0.0155, 0.0034, { ...S, to: n }), ring(q(-0.021, 0.034), 0.0155, 0.0034, { ...S, to: n }));
    for (const e of [1, -1]) G.push(rope([q(e * 0.018, 0.02), q(e * 0.006, -0.012, e * 0.002), q(-e * 0.004, -0.04, e * 0.002), q(-e * 0.009, -0.1, e * 0.002), q(-e * 0.004, -0.138, e * 0.002)], [0.0036, 0.0042, 0.006, 0.0062, 0.0015], { ...S, n: 14 }));
    G.push(ball(q(0, -0.026, 0.004), [0.006, 0.006, 0.0046], { ...H, paint: BRASS, k: 0.001 }), box(q(-0.012, -0.085, 0.009), [0.014, 0.021, 0.007], 0.002, { ...S, side: s, to: [0, 1, 0] }));
  }
  // ───── the oil can
  {
    const a = 1.25, n = out(a), s = V.cross([0, 1, 0], n), o = V.add(at(a, 0.056), [0, -0.12, 0]), C = { ...H, paint: stain(copper({ brown: 0.75, green: 0.35, dents: 0.7, polish: 0.25, seed: 5 }), { kind: 'soot', from: [V.add(o, [0, 0.03, 0])], long: 0.08, amount: 0.6 }), k: 0.003 };
    G.push(loop(a - 0.1), lathe(o, [[0.004, -0.052], [0.049, -0.05], [0.051, -0.035], [0.047, 0.012], [0.027, 0.036], [0.0165, 0.047], [0.018, 0.058]], 0.0035, C), ball(V.add(o, [0, -0.01, 0]), 0.04, C), drum(V.add(o, [0, 0.062, 0]), 0.0135, 0.006, 0.002, { ...H, paint: BRASS, k: 0.002 }));
    G.push(rope([V.add(V.mad(o, s, 0.03), [0, 0.0, 0]), V.add(V.mad(o, s, 0.06), [0, 0.03, 0]), V.add(V.mad(o, s, 0.084), [0, 0.095, 0]), V.add(V.mad(o, s, 0.112), [0, 0.128, 0])], [0.0088, 0.0066, 0.0046, 0.0036], { ...C, n: 14 }));
    G.push(rope([V.add(V.mad(o, s, -0.026), [0, 0.034, 0]), V.add(V.mad(o, s, -0.06), [0, 0.028, 0]), V.add(V.mad(o, s, -0.066), [0, -0.012, 0]), V.add(V.mad(o, s, -0.043), [0, -0.034, 0])], 0.0038, { ...C, n: 12 }));
    G.push(rope([V.add(o, [0, 0.05, 0]), V.add(at(a, 0.03), [0, 0.0, 0])], 0.003, { ...H, paint: HEMP({ r: 0.003 }), k: 0.002, n: 3 }));
  }
  // ───── matches in a tin, and the log: one line for each night, and there is always the same thing in it
  {
    const a = 0.72, n = out(a), s = V.cross([0, 1, 0], n), o = V.add(at(a, 0.017), [0, -0.05, 0]);
    G.push(box(o, [0.023, 0.03, 0.009], 0.003, { ...H, side: s, to: [0, 1, 0], paint: BRASS, k: 0.002 }), box(V.add(o, [0, 0.013, 0]), [0.0245, 0.0025, 0.0105], 0.001, { ...H, side: s, to: [0, 1, 0], paint: RIM, k: 0.001 }), loop(a));
    const a2 = -0.5, n2 = out(a2), s2 = V.norm(V.add(V.cross([0, 1, 0], n2), [0, 0.12, 0])), o2 = V.add(at(a2, 0.02), [0, -0.075, 0]), up = V.norm(V.cross(n2, s2));
    G.push(box(o2, [0.029, 0.041, 0.0098], 0.002, { ...H, side: s2, to: up, paint: PAPER, k: 0.001 }), box(V.mad(o2, n2, 0.0108), [0.0315, 0.0435, 0.0018], 0.0012, { ...H, side: s2, to: up, paint: leather({ kind: 'saddle', wear: 0.8, salt: 0.5, c: [0.24, 0.1, 0.05], seed: 11 }), k: 0.001 }), box(V.mad(o2, n2, -0.0108), [0.0315, 0.0435, 0.0018], 0.0012, { ...H, side: s2, to: up, paint: leather({ kind: 'saddle', wear: 0.8, salt: 0.5, c: [0.24, 0.1, 0.05], seed: 12 }), k: 0.001 }));
    G.push(rope([V.mad(o2, up, 0.044), at(a2, 0.008)], 0.0026, { ...H, paint: HEMP({ r: 0.0026 }), k: 0.001, n: 3 }), rope([V.mad(V.mad(o2, n2, 0.013), s2, -0.031), V.mad(o2, n2, 0.0135), V.mad(V.mad(o2, n2, 0.013), s2, 0.031)], 0.0018, { ...H, paint: HEMP({ r: 0.0018 }), k: 0.001, n: 4 }));
  }
  // ───── the coil at her right side, behind
  {
    const a = -1.95, n = out(a), o = V.add(at(a, 0.036), [0, -0.125, 0]), N = 7;
    for (let i = 0; i < N; i++) {
      const q = j => hash(i, j, 4, 6) - 0.5, c2 = V.add(V.mad(o, n, (i - 3) * 0.0115 + 0.004 * q(1)), [0, -0.012 * abs(i - 3) * 0.4 + 0.012 * q(2), 0]), s = V.cross([0, 1, 0], n), R = 0.098 + 0.012 * q(3);
      G.push(rope(Array.from({ length: 25 }, (_, j) => { const t = (j / 24) * TAU; return V.add(V.mad(V.mad(c2, s, sin(t) * R * 0.86), n, 0.004 * sin(t * 2 + i)), [0, cos(t) * R * 1.18, 0]); }), 0.0078, { ...H, n: 24, paint: HEMP({ r: 0.0078, tar: 0.25, seed: i }), k: 0.0015 }));
    }
    G.push(rope([at(a, 0.004, 0.028), V.add(at(a, 0.085), [0, 0.004, 0]), V.add(at(a, 0.08), [0, -0.05, 0]), V.add(at(a, 0.006), [0, -0.05, 0])], 0.0056, { ...H, n: 14, paint: BELT, k: 0.002 }));
  }
  return make(new Group(G.flat(9), { k: 0.003 }), { h: 0.0032, tris: 6400, tris2: 620, name: 'vael, belt', edge: 0.06, hue: 0 });
};
