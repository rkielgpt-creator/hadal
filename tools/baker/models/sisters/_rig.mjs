// Vael and Vesper, who share a lantern: what their parts have in common. Two timber towers in the Long Kelp make one mark to steer by when they stand
// in line, and the Parish could pay for one lamp. Forty years of handing it across have made each of them half of a lighthouse.
//   Vael    the back light, tall and thin. The lens has grown round her head; an iron gallery stands about her neck; her tower's mark is on her cape, point down
//   Vesper  the front light, low and broad. One cracked bull's-eye, and on her back the clockwork that used to turn the light. Its weight is what she fights with.
//           Her mark is on her apron, point up. The red gloves are Vael's
import { V, clamp, fbm, field, hash, lerp, noise, smooth } from '../../sdf.mjs';
import { LAY } from '../_parts.mjs';
import { brass, glass, hemp, iron, kelp, leather, linen, oilskin, over, painted, rime, sailcloth, stain, steel, wood, wool, growth, wet } from '../../matter.mjs';
import { lip, nail, skin, tooth } from '../../anatomy.mjs';
import { strands } from '../../drape.mjs';
export { LAY, V };
const { abs, max, min, hypot } = Math;

// ───── bones. 0-21 are the choir's, whose schooling they had: their numbers and places belong to the moves
const BODY = [[0, 0, 0, -1], [0, 1.1, 0, 0], [0, 1.26, 0, 1], [0, 1.46, -0.01, 2], [0, 1.72, -0.03, 3], [0, 1.86, 0, 4], [0.04, 1.64, -0.01, 3], [0.19, 1.63, -0.02, 6], [0.42, 1.36, -0.03, 7], [0.645, 1.1, 0.01, 8], [-0.04, 1.64, -0.01, 3], [-0.19, 1.63, -0.02, 10], [-0.42, 1.36, -0.03, 11], [-0.645, 1.1, 0.01, 12], [0.095, 1.06, 0, 1], [0.125, 0.58, 0.03, 14], [0.135, 0.12, -0.04, 15], [0.145, 0.035, 0.12, 16], [-0.095, 1.06, 0, 1], [-0.125, 0.58, 0.03, 18], [-0.135, 0.12, -0.04, 19], [-0.145, 0.035, 0.12, 20]];
export const HIPS = 1, WAIST = 2, CHEST = 3, NECK = 4, HEAD = 5, JAW = 60, FINGERS = 59, TRUNK = [[1, 0], [2, 0.32], [3, 0.7]];
export const ARM = s => (s > 0 ? { cla: 6, up: 7, fore: 8, hand: 9 } : { cla: 10, up: 11, fore: 12, hand: 13 }), LEG = s => (s > 0 ? { thigh: 14, shin: 15, foot: 16, toe: 17 } : { thigh: 18, shin: 19, foot: 20, toe: 21 });
// the places of a limb's joints
export const at = b => BODY[b].slice(0, 3);
// 22-37 four locks of hair, each [from what bone, four points] · 38 the chest · 39-54 four strips of the skirts · 55-58 what hangs behind · 59 the fingers of the left hand · 60 the jaw · 61… hers alone,
// and after those the other four strips. The strips stand round the hips at eighths of a turn: degrees from the middle of the front, her left first
const ROUND = [22.5, -22.5, 157.5, -157.5, 67.5, -67.5, 112.5, -112.5].map(a => (a * Math.PI) / 180);
export const SKIRTS = ROUND.map(a => [0, 1, 2, 3].map(i => [Math.sin(a) * (0.163 + 0.036 * i), 1.075 - 0.24 * i, Math.cos(a) * (0.13 + 0.039 * i)]));
export function rig(hair, behind, more = [], root = CHEST) {
  const B = BODY.map(b => b.slice()), chain = (from, P) => P.forEach((p, i) => B.push([...p, i ? B.length - 1 : from]));
  hair.forEach(([from, P]) => chain(from, P));
  B.push([0, 1.445, -0.022, 3]);
  SKIRTS.slice(0, 4).forEach(P => chain(1, P));
  chain(root, behind);
  B.push([0.71, 1.02, 0.02, 9], [0, 1.915, 0.02, 5]);
  more.forEach(b => B.push(b));
  SKIRTS.slice(4).forEach(P => chain(1, P));
  return B;
}
// for strands() of drape.mjs: chains from the top down. own: how many bones are hers alone
export const skirts = (own = 0) => SKIRTS.map((P, k) => P.map((p, i) => [(k < 4 ? 39 + k * 4 : 61 + own + (k - 4) * 4) + i, p])), behindChain = P => [P.map((p, i) => [55 + i, p])];

// ───── how long the sea has had them: weed and dark water climb from the hem, salt stands where it dried
export const drowned = (p, o = {}) => wet(rime(p, { line: o.line || 0.86, crust: 0.25, band: 0.03, amount: 0.5 }), { below: o.below || 0.42, up: 0.35 });

// ───── what they are made of
// what the cold deep makes of whoever stays in it: the fat turns to wax. Ivory and yellow, a little clear at the edges, veins like ink under it, grey-green
// where it lies in shadow, and red only where the wind still gets at it
export const SKIN = (o = {}) => over(skin({ tone: [0.74, 0.6, 0.42], dead: 0.12, wet: 0.35, blue: 0, red: 0.35, veins: 1, wrinkles: 1.6, dirt: 0.35, seed: o.seed || 1 }), {
  fine: (x, y, z) => 0.0005 * noise(x * 120, y * 90, z * 120, 5) - 0.0009 * smooth(0.1, 0, abs(noise(x * 34, y * 15, z * 34, 6))) + 0.0007 * noise(x * 44, y * 44, z * 44, 9),
  look(t, x, y, z) {
    const n = noise(x * 16, y * 16, z * 16, 21), m = noise(x * 44, y * 44, z * 44, 22), v = smooth(0.07, 0.0, abs(noise(x * 19, y * 13, z * 19, 23) + 0.35 * noise(x * 50, y * 50, z * 50, 24))) * smooth(-0.1, 0.35, n), low = clamp(-t.edge * 0.9 - t.form * 0.7 + (1 - (t.ao === undefined ? 1 : t.ao)) * 0.6), up = clamp(t.form * 0.8 + t.edge * 0.5);
    const grave = [0.3, 0.31, 0.21], ink = [0.24, 0.24, 0.27], raw = o.raw ? clamp(o.raw(x, y, z) * (0.7 + 0.6 * m)) : 0, red_ = [0.56, 0.24, 0.17], soot = [0.06, 0.045, 0.03];
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(lerp(lerp(t.c[i] * (1 + 0.1 * n + 0.07 * m), grave[i], clamp(low * 0.6 + 0.3 * smooth(0.15, 0.5, n))), ink[i], v * 0.4), red_[i], raw * 0.65), soot[i], clamp(low - 0.35) * 0.9);
    for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.86, 0.74, 0.54][i], up * 0.35);
    t.rough = clamp(0.4 - up * 0.1 + low * 0.2 + m * 0.06, 0.2, 0.9);
  },
});
export const NAIL = nail({ c: [0.42, 0.36, 0.26], dirt: 0.8 }), TEETH = tooth({ rot: 0.75, c: [0.62, 0.54, 0.38] }), LIPS = lip({ c: [0.34, 0.235, 0.22] });
export const BRASS = brass({ polish: 0.35, brown: 0.6, green: 0.45, wear: 0.6, grime: 0.6, seed: 4 }), RIM = brass({ polish: 0.55, brown: 0.45, green: 0.3, wear: 0.8, grime: 0.6, seed: 9 });
export const IRON = iron({ rust: 0.45, wear: 0.45, pits: 0.5, seed: 3 }), RUST = iron({ rust: 0.85, wear: 0.25, pits: 0.8, seed: 7 }), STEEL = steel({ polish: 0.45, rust: 0.4, wear: 0.6, seed: 2 });
export const OIL = o => oilskin({ c: [0.52, 0.3, 0.075], cracks: 0.6, wear: 0.65, salt: 0.35, seed: 2, ...o });
export const HEMP = o => hemp({ r: 0.0105, strands: 3, fray: 0.4, tar: 0.15, salt: 0.3, seed: 5, ...o });
export const BELT = leather({ kind: 'belt', wear: 0.65, cracks: 0.5, salt: 0.35, grime: 0.6, seed: 6 }), BOOT = leather({ kind: 'black', wear: 0.55, wrinkle: 0.7, cracks: 0.5, salt: 0.5, grime: 0.6, seed: 8 });
export const NAVY = [0.075, 0.115, 0.19], RED = [0.52, 0.075, 0.05], LEAD = [0.56, 0.17, 0.07], CHALK = [0.7, 0.66, 0.56];
export { kelp, brass, glass, growth, hemp, iron, leather, linen, oilskin, over, painted, rime, sailcloth, stain, steel, wet, wood, wool };

// paper labels, tied on with thread. What one of them had to say to the other went across with the lamp
export const PAPER = { c: [0.66, 0.6, 0.46], rough: 0.85, lay: LAY.cloth, scl: 12, look(t, x, y, z, own) {
  // four lines in brown ink, and a brown edge
  const [u, v] = own(), n = noise(x * 60, y * 60, z * 60, 7), l = Math.abs(((v * 130) % 1 + 1) % 1 - 0.5), w = smooth(0.26, 0.12, l) * smooth(-0.35, 0.1, noise(u * 420, Math.floor(v * 130) * 3.1, 2, 5)) * smooth(0.012, 0.009, Math.abs(u));
  for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i] * (0.86 + 0.2 * n), [0.13, 0.075, 0.04][i], w * 0.75);
  t.rough = 0.85;
} };
export { clamp, fbm, hash, lerp, noise, smooth };

// ───── cloth: above the belt it goes with the body, below it with the strips that swing. open(p, u, v, piece): how far the cloth is slit there, 0..1, and more
// than 0 on her left of the slit, less on her right
export const hangs = (g, chains, { belt = 1.1, over = 0.1, root = HIPS, only, behind, open } = {}) => {
  const pull = g.pulls(0.07), low = strands(chains, { root }), half = open && [1, -1].map(s => strands(chains.filter(c => c[0][1][0] * s > 0), { root }));
  return (p, u, v, piece, q) => {
    if (only ? !only(piece) : piece.startsWith('sleeve')) return pull(p, u, v, piece, q);
    const k = smooth(belt, belt - over, p[1]) * (behind ? smooth(0.02, -0.12, p[2]) * smooth(0.27, 0.17, abs(p[0])) : 1);
    if (k <= 0) return pull(p, u, v, piece, q);
    const W = new Map(), add = (L, s) => s > 0 && L.forEach(([b, w]) => W.set(b, (W.get(b) || 0) + w * s)), o = half ? open(p, u, v, piece) : 0;
    add(pull(p, u, v, piece, q), 1 - k);
    add(low(p), k * (1 - abs(o)));
    if (o) add(half[o > 0 ? 0 : 1](p), k * abs(o));
    return [...W].sort((a, b) => b[1] - a[1]);
  };
};

// a flat strap along [[place, which way it faces], …], sewn along both edges. One shape to every six stretches of it, so that the baker can leave out the rest
export function strap(L, wide, thick, paint, { bone, k = 0.001, thread = [0.5, 0.42, 0.28], step = 6 } = {}) {
  const run = [0], out = [];
  for (let i = 0; i + 1 < L.length; i++) run.push(run[i] + V.len(V.sub(L[i + 1][0], L[i][0])));
  // [across it, off it, along it, past its end]
  const near = (p, from, to) => {
    let best = null, d = 1e9;
    for (let i = from; i < to; i++) {
      const [a, n] = L[i], [b, m] = L[i + 1], e = V.sub(b, a), l2 = V.dot(e, e) || 1e-9, t = clamp(V.dot(V.sub(p, a), e) / l2), c = V.lerp(a, b, t), f = V.norm(V.lerp(n, m, t)), q = V.sub(p, c), dir = V.mul(e, 1 / Math.sqrt(l2)), s = V.norm(V.cross(dir, f)), u = V.dot(q, s), w = V.dot(q, V.norm(V.cross(s, dir))), past = V.dot(q, dir), g = u * u + w * w * 4 + past * past * 4;
      if (g < d) (d = g), (best = [u, w, lerp(run[i], run[i + 1], t), past]);
    }
    return best;
  };
  for (let i = 0; i + 1 < L.length; i += step) {
    const to = min(i + step, L.length - 1), P = L.slice(i, to + 1).map(l => l[0]), c = V.mul(P.reduce((a, b) => V.add(a, b)), 1 / P.length), R = max(...P.map(q => V.len(V.sub(q, c)))) + wide + 0.004;
    const sewn = over(paint, {
      fine: (x, y, z) => { const [u, , t] = near([x, y, z], i, to), e = wide - abs(u); return -0.0007 * smooth(0.0022, 0.0008, abs(e - 0.0045)) + 0.0008 * smooth(0.0016, 0.0006, abs(e - 0.0045)) * (((t * 150) % 1) < 0.62 ? 1 : 0); },
      look(t, x, y, z) {
        const [u, , a] = near([x, y, z], i, to), e = wide - abs(u), k = smooth(0.0018, 0.0008, abs(e - 0.0045)) * (((a * 150) % 1) < 0.62 ? 1 : 0), rim = smooth(0.0026, 0.0008, e);
        for (let c = 0; c < 3; c++) t.c[c] = lerp(t.c[c] * (1 - 0.35 * rim), thread[c], k * 0.7);
      },
    });
    out.push(field([...c, R], (x, y, z) => {
      const [u, w, , past] = near([x, y, z], i, to), r = 0.0012, a = abs(u) - wide + r, b = abs(w) - thick + r, e = abs(past);
      return (min(max(a, b), 0) + hypot(max(a, 0), max(b, 0), e) - r) * 0.85;
    }, { paint: sewn, k, bone: typeof bone === 'function' ? bone((run[i] + run[to]) / 2 / run[L.length - 1]) : bone }));
  }
  return out;
}
