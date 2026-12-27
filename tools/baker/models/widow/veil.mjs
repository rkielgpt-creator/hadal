// What is over her head is two things. A mantilla of heavy crape, laid over the comb and falling from it to her elbows. And before her face, a length of thin stuff that has
// been wet for twenty years and clings to whatever is under it: brow, lids, nose, the lower lip. The water that comes up the street has pressed it there
import { Group, N, V, VEIL, abs, cos, lerp, max, min, noise, sin, smooth } from './_rig.mjs';
import { make, join } from '../../mesh.mjs';
import { hang, strands } from '../../drape.mjs';
import { C, SIZE, comb, combHull, face, hair, local, world } from './_face.mjs';
import { trunk } from './bust.mjs';
import { puffs } from './arms.mjs';
import { crape } from './_maw.mjs';
import { blackLace } from './apron.mjs';

const flat = L => L.flat(9).flatMap(g => (g.list ? flat(g.list) : [g])), fast = !!+process.env.FAST;
const HEADS = () => [...flat(face()), ...hair()], BODY = () => [...trunk(), ...puffs()];

// ───── the thin one. It hangs from under the comb, and the current holds it against her
const THIN = 0.52, LONG = 0.66, G1 = fast ? 0.009 : 0.0062;
export const thin = () => hang({
  name: 'facecloth', body: new Group([...HEADS(), ...BODY()], { k: 0.006 }), cloth: 'wetlinen', stuff: { bend: 0.0085, thick: 0.0011, skew: 7, rub: 0.55, cling: 9, set: 0.15 }, cell: 0.0045, fine: G1, seed: 3, log: false, grow: 0, steps: [500, 700, 2400], current: [0, 0.15, -3.2],
  pieces: [{
    name: 'facecloth', nu: Math.round(THIN / G1 / 4), nv: Math.round(LONG / G1 / 4), hem: 1, out: 1,
    flat: (u, v) => [(u - 0.5) * THIN * lerp(1, 1.18, v), v * LONG],
    // round her as a hood would be, a finger's breadth off
    at: (u, v, s, t) => {
      const a = -s / 0.138, up = t < 0.12 ? 1 - t / 0.12 : 0, y = 0.29 - max(0, t - 0.1) / SIZE - 0.1 * (1 - (1 - up) ** 2) * 0;
      const p = world(sin(a) * (0.54 - 0.22 * up), y + 0.14 * up, -0.05 + cos(a) * (0.56 - 0.42 * up)), low = smooth(0.24, 0.5, t);
      return V.lerp(p, [sin(a) * 0.13, C[1] - 0.09 - (t - 0.22), 0.055 + 0.03 * cos(a)], low);
    },
    pin: (u, v) => v < 1e-6,
    gone: (u, v, s, t) => 0.008 + 0.012 * noise(s * 11, 1, 2, 8) + 0.004 * noise(s * 60, t * 60, 3, 8) - (LONG - t),
  }],
});
// ───── and the heavy one
const W = 1.62, L = 1.02, G2 = fast ? 0.017 : 0.0118;
export const heavy = under => hang({
  name: 'veil', body: new Group([...HEADS(), combHull(), ...BODY()], { k: 0.006 }), over: [under], cloth: 'silk', stuff: { bend: 0.0145, thick: 0.0019, skew: 14, rub: 0.75, cling: 2, set: 0.2 }, cell: 0.007, fine: G2, seed: 7, log: false, grow: 0, steps: [0, 0, 3400], current: [0, 0, -0.22],
  pieces: [{
    name: 'veil', nu: Math.round(W / G2 / 4), nv: Math.round(L / G2 / 4), hem: 1, out: 1,
    flat: (u, v) => [(u - 0.5) * W, v * L],
    // its front edge lies just before the comb
    at: (u, v, s, t) => {
      const top = V.add(world(0, 0.36, -0.2), [0, 0.262, -0.085]), d = t - 0.125, r = Math.hypot(s, d), fall = max(0, r - 0.05);
      return [s * (1 - 0.42 * smooth(0.06, 0.6, abs(s))), top[1] + 0.02 - 0.78 * fall * smooth(0, 0.25, fall), top[2] - d * (d > 0 ? 0.5 : 0.8) + 0.06 * smooth(0.1, 0.6, abs(s))];
    },
    // behind, it is slit where the bracket comes through
    gone: (u, v, s, t) => {
      const w = 0.006 * noise(s * 26, t * 26, 2, 8) + 0.003 * noise(s * 90, t * 90, 3, 8), slit = min(t - 0.62, 0.02 + 0.09 * smooth(0.62, 1, t) - abs(s) + w);
      return max(slit, 0.012 + 0.025 * noise(s * 6, 1, 2, 8) + w - (L - t), 0.008 + 0.02 * noise(t * 6, s > 0 ? 2 : 6, 1, 8) + w - (W / 2 - abs(s)));
    },
  }],
});
// a veil goes with what it lies on, and only what hangs free of that swings
const low = strands(VEIL.map((P, k) => P.map((p, i) => [N['veil' + k + i], p])), { root: N.chest });
export const bones = p => {
  const [, y, z] = p, h = smooth(1.41, 1.5, y + 0.12 * smooth(0.0, 0.1, z)), free = smooth(1.33, 1.17, y - 0.1 * smooth(0.0, -0.1, z + 0.2)), ch = (1 - h) * (1 - free), S = new Map(), add = (b, w) => w > 0 && S.set(b, (S.get(b) || 0) + w), n = smooth(0.0, 0.08, z) * 0.5;
  add(N.head, h);
  add(N.neck, ch * n);
  add(N.chest, ch * (1 - n));
  for (const [b, w] of low(p)) add(b, w * (1 - h) * free);
  return [...S].sort((a, b) => b[1] - a[1]);
};
// what of her can be seen through it, at a point that lies on her face: pale, and drowned round the eyes
const seen = p => {
  const [x, y, z] = local(p), e = abs(x) - 0.125, ey = y + 0.09, lid = smooth(0.014, 0.005, abs(ey + 0.018 - 2 * e * e)) * smooth(0.075, 0.05, abs(e)), socket = smooth(0.14, 0.03, Math.hypot(e, ey * 1.25)), m = y + 0.42 + 0.35 * x * x, lips = smooth(0.03, 0.014, abs(m)) * smooth(0.09, 0.055, abs(x)), gap = smooth(0.009, 0.003, abs(m)) * smooth(0.08, 0.05, abs(x)), nose = smooth(0.03, 0.012, Math.hypot(abs(x) - 0.026, (y + 0.305) * 1.4)), brow = smooth(0.014, 0.005, abs(y - 0.005 - 0.03 * cos(e * 14))) * smooth(0.085, 0.04, abs(e - 0.005));
  let c = [0.6, 0.555, 0.52];
  c = V.lerp(c, [0.27, 0.2, 0.25], socket * 0.62);
  c = V.lerp(c, [0.36, 0.2, 0.21], lips * 0.8);
  c = V.lerp(c, [0.05, 0.03, 0.035], max(lid, gap, nose * 0.8) * 0.9);
  return [V.lerp(c, [0.12, 0.085, 0.08], brow * 0.65), smooth(-0.1, 0.1, z) * smooth(0.46, 0.32, abs(x)) * smooth(0.46, 0.3, y)];
};
// chenille spots, three to a hand's breadth, each row between the last
const spots = (s, t) => { const g = 0.027, j = Math.round(t / (g * 0.866)), i = Math.round(s / g - (j % 2 ? 0.5 : 0)); return smooth(0.0042, 0.0026, Math.hypot(s - (i + (j % 2 ? 0.5 : 0)) * g, t - j * g * 0.866)); };
export default () => {
  const g = thin(), v = heavy(g), skin = new Group(flat(face()), { k: 0.006 }), CR = crape;
  return join(
    g.mesh({
      tris: 2300, tris2: 340, edge: 0.045, under: [v], bones, ...CR, wear: 0.2, damp: 0.7, hem: 0.004, stitch: false, art: [blackLace(0.04)], lining: { c: [0.03, 0.028, 0.034], rough: 0.6, sky: 0.3 }, fray: false,
      look(t, k) {
        CR.look(t, k);
        if (k.inside) return;
        const [c, on] = seen(k.p), d = skin.d(...k.p), touch = smooth(0.011, 0.0022, d), skin_ = on > 0.01 ? c : [0.5, 0.46, 0.43], a = touch * (0.3 + 0.7 * on) * 0.8;
        for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], skin_[i], a);
        const dot = spots(k.s, k.t);
        for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], [0.022, 0.02, 0.026][i], dot);
        t.rough = lerp(lerp(0.42, 0.24, touch), 0.7, dot);
      },
    }),
    v.mesh({ tris: 3200, tris2: 560, edge: 0.09, bones, ...CR, wear: 0.5, damp: 0.6, hem: 0.007, stitch: false, art: [blackLace(0.062)], lining: { c: [0.034, 0.031, 0.038], rough: 0.62, sky: 0.3 }, fray: false }),
    make(new Group([...face(), ...hair(), ...comb()], { k: 0.004 }), { h: 0.0052, tris: 900, tris2: 160, name: 'widow, her head', edge: 0.06, hue: 0 }),
  );
};
export const fine = p => (p[2] > -0.03 && p[1] > 1.38 && p[1] < 1.7 && abs(p[0]) < 0.12 ? 1.7 : 0.95);
