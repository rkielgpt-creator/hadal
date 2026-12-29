// What he was poured into: a flask of loam in two halves, bound with iron, the shape of somebody standing in a shroud. When it falls open he is in it twice,
// hollow. Its bones: 0 the foot, 1 his left half and 2 his right, each turning on the floor outside itself
import { Group, box, cut, drum, land, lathe, put, recast } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { LAY, TAU, V, abs, ball, bar, cells, clamp, fbm, field, hash, hypot, lerp, limb, max, min, noise, ring, rope, sin, smooth, stain } from './_rig.mjs';
import { man } from './man.mjs';

export const mouldBones = [[0, 0, 0], [0.54, 0.05, 0, 0], [-0.54, 0.05, 0, 0]];
const LIFT = 0.42; // how high his waist is in it
const fired = (x, y, z) => smooth(0.05, 0.5, fbm(x * 3.2, y * 2.4, z * 3.2, 4, 9)), soot = (x, y, z) => clamp(smooth(1.25, 1.62, y + 0.12 * noise(x * 7, y * 4, z * 7, 2)) + smooth(0.16, 0.02, y + 0.05 * noise(x * 9, 1, z * 9, 3)) * 0.7);
// somebody has written on it with chalk: how many there have been, and which way up a bell goes
const CHALK = [];
for (let i = 0; i < 4; i++) CHALK.push([0.1 + i * 0.045, 0.965 + 0.008 * hash(i, 1, 1), 0.108 + i * 0.044, 0.85 + 0.012 * hash(i, 2, 1)]);
CHALK.push([0.075, 0.872, 0.27, 0.942], [-0.27, 0.85, -0.24, 0.94], [-0.24, 0.94, -0.2, 0.965], [-0.2, 0.965, -0.16, 0.94], [-0.16, 0.94, -0.125, 0.85], [-0.29, 0.85, -0.105, 0.846], [-0.2, 0.85, -0.198, 0.828]);
const chalk = (x, y) => CHALK.reduce((m, [a, b, c, d]) => {
  const ex = c - a, ey = d - b, t = clamp(((x - a) * ex + (y - b) * ey) / (ex * ex + ey * ey));
  return min(m, hypot(x - a - ex * t, y - b - ey * t));
}, 9);
export const LOAM = {
  c: [0.39, 0.285, 0.195], rough: 0.95, lay: LAY.plaster, scl: 4, tone: stain(0.45, 5, 6),
  fine: (x, y, z) => {
    // put on by hand, a palm's breadth at a time; here and there it cracked as it dried
    const w = 0.5 * noise(x * 7, y * 7, z * 7, 7), [a, b] = cells(x * 3.6 + w, y * 2.6 - w, z * 3.6 + w, 8), some = smooth(-0.1, 0.3, noise(x * 3, y * 3, z * 3, 31)), smear = noise(x * 3 + z * 3, y * 21 + 6 * noise(x * 3, y * 2, z * 3, 5), z * 3 - x * 3, 12), [g] = cells(x * 60, y * 60, z * 60, 5);
    return 0.0042 * smear + 0.0012 * noise(x * 90, y * 90, z * 90, 4) - 0.008 * smooth(0.028, 0.002, b - a) * some - 0.0022 * smooth(0.25, 0.1, g) * smooth(0, 0.4, noise(x * 6, y * 6, z * 6, 9));
  },
  look: (t, x, y, z) => {
    const f = fired(x, y, z), s = soot(x, y, z), w = 0.5 * noise(x * 7, y * 7, z * 7, 7), [a, b] = cells(x * 3.6 + w, y * 2.6 - w, z * 3.6 + w, 8), some = smooth(-0.1, 0.3, noise(x * 3, y * 3, z * 3, 31)), line = smooth(0.03, 0.004, b - a) * 0.8 * some, straw = smooth(0.66, 0.86, noise(x * 22 + y * 70, y * 30, z * 22 + y * 50, 19)) * 0.6, ck = z > 0 ? smooth(0.0085, 0.0045, chalk(x, y) + 0.0045 * noise(x * 130, y * 130, z * 130, 3)) * (0.35 + 0.65 * clamp(0.5 + noise(x * 60, y * 60, z * 60, 5))) : 0;
    // damp below, scorched above, and grey all over where hands have been
    const damp = smooth(0.42, 0.08, y + 0.1 * noise(x * 6, 2, z * 6, 3)) * 0.45, low = smooth(-0.05, -0.5, t.edge) * 0.35;
    for (let i = 0; i < 3; i++) {
      let c = lerp(t.c[i], [0.42, 0.2, 0.105][i], f * 0.6);
      c = lerp(c, [0.6, 0.48, 0.29][i], straw) * (1 - damp) * (1 - low);
      c *= 1 - line;
      c = lerp(c, [0.045, 0.036, 0.032][i], s * 0.78);
      t.c[i] = lerp(c, [0.74, 0.7, 0.62][i], ck * 0.75);
    }
  },
};
// the face where the halves met: smoothed with a wet board, dusted with bone ash
const FACE = { c: [0.34, 0.23, 0.16], rough: 0.88, lay: LAY.plaster, scl: 5, tone: stain(0.35, 9, 3), fine: (x, y, z) => 0.0012 * noise(x * 40, y * 40, z * 40, 3), look: (t, x, y, z) => { const n = smooth(0.0, 0.4, fbm(x * 8, y * 8, z * 8, 3, 6)); for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.46, 0.41, 0.35][i], n * 0.5); } };
// and where he was: burnt red, glazed black in places, bright as long as it is hot
export const HOLLOW = { c: [0.62, 0.2, 0.055], rough: 0.8, glow: 1, lay: LAY.stone, scl: 6, fine: (x, y, z) => 0.0014 * noise(x * 60, y * 60, z * 60, 3) + 0.002 * fbm(x * 19, y * 19, z * 19, 3, 16), look: (t, x, y, z) => {
  // brightest where it is deepest. A skin of slag has come away with him in some places and stayed in others, and it has torn
  const w = 0.35 * noise(x * 21, y * 21, z * 21, 8), n = fbm(x * 9 + w, y * 9, z * 9 - w, 5, 6), deep = smooth(0.0, 0.09, abs(x)), k = clamp(smooth(-0.02, 0.2, n) * (1 - 0.35 * deep)), r = smooth(0.05, 0.0, abs(n - 0.02)), g = 0.8 + 0.35 * fbm(x * 40, y * 40, z * 40, 3, 7);
  for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp([0.6, 0.15, 0.03][i], [0.98, 0.46, 0.11][i], deep) * g, [0.085, 0.032, 0.02][i], k * 0.92) + [0.42, 0.13, 0.02][i] * r * 0.8;
} };
const IRON = { c: [0.085, 0.066, 0.056], rough: 0.68, metal: 0.6, lay: LAY.iron, scl: 5, tone: stain(0.7, 14, 3), fine: (x, y, z) => 0.0012 * noise(x * 60, y * 60, z * 60, 6), look: (t, x, y, z) => { const r = smooth(0.05, 0.4, fbm(x * 15, y * 15, z * 15, 4, 8)); for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.2, 0.085, 0.035][i], r * 0.7); t.metal *= 1 - 0.7 * r; t.rough = min(1, t.rough + 0.2 * r); } };
const BRICK = { c: [0.32, 0.14, 0.075], rough: 0.92, lay: LAY.stone, scl: 6, tone: stain(0.6, 12, 5), fine: (x, y, z) => 0.002 * fbm(x * 50, y * 50, z * 50, 3, 4) };

const lump = (x, y, z) => 0.011 * noise(x * 5, y * 5, z * 5, 21) + 0.006 * noise(x * 14, y * 11, z * 14, 22);
const loam = () => {
  const o = { paint: LOAM, bump: lump, amp: 0.017 };
  return [
    limb([0, 0.0, 0], [0, 1.13, -0.005], [[0, 0.575, 0.36], [0.25, 0.575, 0.345], [0.6, 0.5, 0.31], [0.86, 0.49, 0.295], [1, 0.4, 0.26]], { ...o, k: 0.05 }), // whoever stands in it has shoulders
    limb([0, 1.16, 0.0], [0.004, 1.53, 0.006], [[0, 0.215, 0.215], [0.4, 0.2, 0.215], [0.8, 0.19, 0.205], [1, 0.12, 0.125]], { ...o, k: 0.07 }), // and a head
    limb([0, 1.5, -0.005], [0.01, 1.7, -0.01], [[0, 0.11], [0.5, 0.115], [1, 0.155]], { ...o, k: 0.05 }),
  ];
};
// a hoop follows the body g at height y
const hoop = (g, y, w, h, o) => field([0, y, 0, 0.75], (x, Y, z) => {
  const d = g.d(x, Y, z), e = abs(Y - y - 0.02 * noise(x * 3, y, z * 3, 5)) - w, f = abs(d - h * 0.5) - h, X = max(e, 0), Z = max(f, 0);
  return (min(max(e, f), 0) + Math.sqrt(X * X + Z * Z)) * 0.8 - 0.002;
}, { k: 0.002, paint: IRON, ...o });

const HOOPS = [0.28, 0.7, 1.03];
// the iron of the half on side s, hoop by hoop
export const irons = (s, b, ys = HOOPS) => {
  const o = { bone: b }, g = new Group(loam(), { k: 0.05 }), L = [];
  for (const y of ys) {
    L.push(hoop(g, y, y > 1 ? 0.02 : 0.026, 0.0085, o));
    for (const z of [1, -1]) { // a lug each side of the join, and the wedge through the pair of them
      const p = land(g, [s * 0.034, y, z * 0.05], [0, 0, z], 0.5);
      L.push(box(V.add(p, [0, 0, z * 0.022]), [0.0115, 0.036, 0.034], 0.004, { paint: IRON, bone: b, k: 0.004 }), ball(V.add(p, [s * 0.016, 0.004, z * 0.03]), [0.013, 0.016, 0.016], { paint: IRON, bone: b, k: 0.003 }));
    }
  }
  return L;
};
// the other half is not this one's business
export const parting = (s, b) => cut(field([0, 0.9, 0, 3], (x, y, z) => s * x - 0.0016 - 0.0016 * noise(x * 8, y * 8, z * 8, 6), { k: 0.002, paint: FACE, bone: b }));
export const him = put(new Group(man().L, { k: 0.006 }), [0, LIFT, 0]);
// iron: false for the clay alone
export function half(s, iron = true) {
  const b = s > 0 ? 1 : 2, g = new Group(loam(), { k: 0.05 }), L = [recast(g, { bone: b })];
  // flues from his shoulders, for the air
  L.push(limb([s * 0.3, 1.08, -0.07], [s * 0.335, 1.45, -0.085], [[0, 0.05], [0.5, 0.041], [1, 0.046]], { paint: LOAM, bone: b, k: 0.03, bump: lump, amp: 0.017 }), cut(bar([s * 0.322, 1.32, -0.08], [s * 0.338, 1.52, -0.086], 0.024, 0.026, { k: 0.003, paint: { ...LOAM, c: [0.03, 0.022, 0.018], look: undefined }, bone: b })));
  if (iron) L.push(...irons(s, b));
  // eyes to lift it by
  const e = land(g, [s * 0.3, 0.88, 0], [s, 0.1, 0], 0.4);
  L.push(ring(V.add(e, [s * 0.034, -0.02, 0]), 0.036, 0.0085, { to: [0, 0.15, 1], paint: IRON, bone: b, k: 0.002 }), box(e, [0.012, 0.022, 0.03], 0.004, { paint: IRON, bone: b, k: 0.004 }));
  // thumbs have been pushed into it round the neck
  for (let i = 0; i < 5; i++) {
    const a = 0.35 + 0.56 * i, d = [s * sin(a), 0.1, Math.cos(a)];
    L.push(cut(ball(land(g, [d[0] * 0.05, 1.27, d[2] * 0.05], d, 0.4), [0.026, 0.02, 0.02], { k: 0.012 })));
  }
  // the cup
  L.push(cut(limb([0.008, 1.62, -0.01], [0.012, 1.78, -0.012], [[0, 0.06], [0.5, 0.09], [1, 0.125]], { k: 0.006, paint: HOLLOW, bone: b })));
  L.push(cut(field([0, 1.75, 0, 0.3], (x, y, z) => 1.715 + 0.012 * noise(x * 20, 3, z * 20, 5) - y, { k: 0.004, paint: LOAM, bone: b })));
  // it stands on the floor
  L.push(cut(field([0, 0.3, 0, 1.2], (x, y, z) => y - 0.004 + 0.008 * noise(x * 9, 1, z * 9, 7), { k: 0.004, paint: LOAM, bone: b })));
  L.push(parting(s, b));
  // and here he was
  L.push(cut(recast(him, { paint: HOLLOW, bone: b }), { k: 0.004, paint: HOLLOW }));
  // keys, so that the halves go together one way only
  for (const [y, z] of [[0.24, 0.2], [0.62, -0.235], [1.3, 0.145], [0.98, -0.2]]) L.push(s > 0 ? ball([0.002, y, z], [0.022, 0.026, 0.026], { paint: FACE, bone: b, k: 0.004 }) : cut(ball([-0.002, y, z], [0.024, 0.028, 0.028], { paint: FACE, bone: b, k: 0.003 })));
  return new Group(L, { k: 0.004 });
}
// the clay next to him is soaked with it, and so is the whole of the thin neck
export const warm = v => {
  if (v.glow > 0.5) return;
  v.glow = 0.5 * smooth(0.055, 0, him.d(...v.p)) + (abs(v.p[0]) < 0.006 ? 0.05 : 0);
};
export const fine = (p, n) => (abs(n[0]) > 0.8 && abs(p[0]) < 0.3 ? 0.8 : 1);
export default () => {
  const halves = [1, -1].map(s => make(half(s), { h: 0.0105, tris: 3300, tris2: 420, name: s > 0 ? 'the left half' : 'the right half', edge: 0.12, hue: 0.05, ao: 0.4, touch: warm }));
  // what it stood on
  const L = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU, r = 0.63 + 0.02 * hash(i, 1, 3), p = [sin(a) * r * 1.03, 0.024 + 0.006 * hash(i, 3, 3), Math.cos(a) * r * 0.7];
    L.push(box(p, [0.085, 0.036, 0.052], 0.008, { to: [0.05 * (hash(i, 4, 3) - 0.5), 1, 0.05 * (hash(i, 5, 3) - 0.5)], side: [Math.cos(a), 0, -sin(a)], paint: BRICK, bone: 0, k: 0.002 }));
  }
  L.push(limb([-0.42, 0.0, 0], [0.42, 0.0, 0], [[0, 0.02, 0.24], [0.5, 0.034, 0.36], [1, 0.02, 0.24]], { side: [0, 1, 0], paint: { ...HOLLOW, c: [0.3, 0.11, 0.045], glow: 0.35 }, bone: 0, k: 0.02, bump: lump, amp: 0.017 }));
  return join(...halves, make(new Group(L, { k: 0.004 }), { h: 0.0105, tris: 700, tris2: 160, name: 'what it stood on', edge: 0.12, hue: 0.05, ao: 0.4 }));
};
