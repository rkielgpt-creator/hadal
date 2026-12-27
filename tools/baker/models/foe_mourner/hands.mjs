// The hands it speaks with. White cotton gloves, wet through, a size too long in the finger: seams along the fingers, three points sewn on the back, a hem rolled at the wrist,
// brown at the ends where they have touched the lamp, green in the palm where the pole goes; the left ring finger has worn through, and there is a grey finger-end in it.
// Above them the weepers, broad linen cuffs worn by those who are paid to cry.
import { Group, V, ball, bar, clamp, cut, fbm, lathe, lerp, mirror, noise, ring, smooth } from './_s.mjs';
import { join, make } from '../../mesh.mjs';
import { hand } from '../../anatomy.mjs';
import { linen, over, silver, stitches } from '../../matter.mjs';
import { ELB, RIG, RIGHT, WRI, hard } from './frame.mjs';
const { min, abs, sin, cos } = Math;

const R = RIG.L, D = V.norm(R.d), N = V.norm(R.n), X = V.norm(R.l), W0 = V.mad(R.w, D, -0.012), SIZE = 0.235, LONG = [1.32, 1.3, 1.28, 1.26], CURL = [0.075, 0.085, 0.095, 0.11], SIDE = Math.sign(V.dot(X, V.cross(V.mul(N, -1), D)));
const into = (x, y, z) => { const q = [x - R.w[0], y - R.w[1], z - R.w[2]]; return [V.dot(q, X), V.dot(q, D), V.dot(q, N)]; }; // across, along the hand, out of its back
// each finger has a seam down both its sides and stands a little empty beyond the finger in it
const COTTON = (seed, tips, bare) => { const back = bare ? N : [-N[0], N[1], N[2]]; return {
  c: [0.8, 0.785, 0.725], rough: 0.78, soft: 0.35, lay: 5, scl: 15.9,
  fine(x, y, z) {
    const [a, l, h] = into(x, y, z);
    let q = 0.0011 * noise(x * 90, y * 90, z * 90, seed) * smooth(0.12, 0.02, l) + 0.0005 * noise(x * 240, y * 240, z * 240, seed + 1);
    // creases across the wrist and slantwise over the back
    q += 0.0016 * smooth(0.45, 0.95, sin(l * 230 + a * 40 + 3 * noise(x * 24, y * 24, z * 24, seed + 2))) * smooth(0.05, 0.005, l);
    // three points of cord, let into the back
    if (h > -0.004 && l > 0.012 && l < 0.105) for (const i of [-1, 0, 1]) { const d = abs(a - i * 0.0165 * (0.55 + 4.4 * l) + 0.003); q += 0.0021 * smooth(0.0026, 0.0009, d) * smooth(0.012, 0.02, l) * smooth(0.105, 0.095, l) - 0.0008 * smooth(0.0022, 0, abs(d - 0.0036)); }
    return q;
  },
  look(t, x, y, z) {
    const [a, l, h] = into(x, y, z), n = fbm(x * 15, y * 15, z * 15, 3, seed + 3), g = noise(x * 210, y * 210, z * 210, seed + 4);
    // wet cotton is grey where it lies on the skin, white where it stands off
    t.c = V.lerp(t.c, [0.56, 0.57, 0.545], clamp(0.32 + 0.9 * n) * 0.6);
    t.rough = lerp(0.82, 0.55, clamp(0.35 + n));
    t.c = V.mul(t.c, 1 + 0.07 * g);
    let m = 9;
    for (const p of tips) m = min(m, V.len(V.sub([x, y, z], p)));
    t.c = V.lerp(t.c, [0.37, 0.27, 0.18], smooth(0.04, 0.002, m + 0.022 * noise(x * 45, y * 45, z * 45, seed + 5)) * 0.72);
    // what the pole leaves in the palm
    t.c = V.lerp(t.c, [0.33, 0.33, 0.22], smooth(0.15, -0.65, V.dot(t.n, back)) * smooth(-0.3, 0.2, n + 0.2) * smooth(-0.02, 0.03, l) * smooth(0.052, 0.036, abs(a)) * 0.6);
    t.c = V.lerp(t.c, [0.24, 0.215, 0.18], clamp(-t.edge * 0.9 - t.form * 0.25) * 0.85);
    // the seam and its stitches
    if (h > -0.004 && l > 0.012 && l < 0.105) for (const i of [-1, 0, 1]) { const d = abs(abs(a - i * 0.0165 * (0.55 + 4.4 * l) + 0.003) - 0.0036); t.c = V.lerp(t.c, [0.36, 0.32, 0.26], smooth(0.0018, 0.0004, d) * ((l * 300) % 1 < 0.55 ? 0.75 : 0.25)); }
    if (bare) {
      const d = V.len(V.sub([x, y, z], bare)) + 0.004 * noise(x * 160, y * 160, z * 160, 8);
      if (d < 0.021) { const k = smooth(0.0205, 0.018, d); t.c = V.lerp(t.c, V.lerp([0.46, 0.45, 0.42], [0.36, 0.3, 0.33], clamp(0.4 + n)), k); t.rough = lerp(t.rough, 0.3, k); }
      else if (d < 0.0235) t.c = V.mul(t.c, 0.45);
    }
  },
}; };
export function glove(right = false, pose = {}) {
  const o = { wrist: W0, to: V.add(W0, D), palm: V.mul(N, -1), side: 1, size: SIZE, long: LONG, pose: 'loose', curl: CURL, nails: false, bones: { hand: 9, thumb: [9, 18, 18], fingers: [[14, 15, 15], [16, 17, 17], [16, 17, 17], [16, 17, 17]] }, gaunt: 0, swollen: 0.12, seed: right ? 8 : 5, spread: 0.42, ...pose };
  const tips = hand({ ...o }).tips, P = COTTON(right ? 60 : 50, tips, right ? null : tips[2]), H = hand({ ...o, skin: { ...P, is: { veins: 0, wrinkles: 0.8, pruned: 0, red: 0 } } });
  // cotton stands off at the ends of the fingers, and lies in a ring where they bend
  const S = [H];
  S.push(ring(V.mad(R.w, D, -0.029), 0.0288, 0.0046, { to: D, side: X, F: undefined, paint: P, bone: 9, k: 0.003 }));
  return new Group(S, { k: 0.004 });
}

// ───── the weepers
const AX = V.norm(V.sub(WRI, ELB)), C1 = V.norm(V.cross(AX, [0, 0, 1])), SLIT = 1.9;
const LINEN = seed => over(stitches({ ...linen({ c: [0.74, 0.725, 0.665], dirt: 0.5, salt: 0.3, seed }), soft: 0.2 }, { on: { round: 0.053 }, rows: [-0.052, -0.137], every: 0.0055, thread: [0.52, 0.48, 0.4] }), {
  look(t, x, y, z, own) {
    const q = own(), n = fbm(x * 11, y * 11, z * 11, 3, seed), r = q[1];
    // rust from the links, brown tide marks where tears and other water dried
    t.c = V.lerp(t.c, [0.42, 0.33, 0.22], 0.6 * smooth(0.05, 0.42, n) + 0.55 * smooth(0.0022, 0.0004, abs(n - 0.1)));
    t.c = V.lerp(t.c, [0.3, 0.17, 0.09], 0.7 * smooth(0.02, 0.002, abs(q[0] - SLIT) * 0.05 + 0.3 * abs(r + 0.092)));
    t.c = V.lerp(t.c, [0.4, 0.36, 0.29], 0.7 * smooth(0.25, 0.9, t.edge) + 0.5 * clamp(-t.form));
  },
});
function cuff(right) {
  const P = LINEN(right ? 66 : 65), wave = (a, y) => 0.0024 * sin(a * 3 + (right ? 2 : 0)) * smooth(-0.06, -0.15, y) + 0.0016 * sin(a * 7 + y * 40) + 0.0011 * noise(a * 3, y * 60, 3, 5);
  const S = [lathe(WRI, [[0.0475, -0.035], [0.0515, -0.09], [0.0595, -0.15]], 0.0027, { to: AX, side: C1, paint: P, bone: [[8, 0], [8, 1]], k: 0.001, warp: wave, lift: a => 0.003 * sin(a * 2 + 1), reach: 0.01 })];
  // open down one side, closed with a link of jet
  const F = [C1, AX, V.cross(C1, AX)], at = (a, y, r) => V.add(WRI, V.add(V.mul(AX, y), V.add(V.mul(F[0], sin(a) * r), V.mul(F[2], cos(a) * r))));
  S.push(cut(bar(at(SLIT, -0.17, 0.056), at(SLIT + 0.02, -0.02, 0.05), 0.0052, 0.0024, { k: 0.001, bone: 8, paint: { c: [0.2, 0.18, 0.15], rough: 0.9, lay: 5, scl: 12 } })));
  for (const s of [-1, 1]) S.push(ball(at(SLIT + s * 0.17, -0.092, 0.0545), [0.0065, 0.0065, 0.0045], { to: undefined, ...hard({ c: [0.075, 0.07, 0.075], rough: 0.12, lay: 16, scl: 6 }, 8, 0.0006) }));
  S.push(bar(at(SLIT - 0.17, -0.092, 0.053), at(SLIT + 0.17, -0.092, 0.053), 0.0017, 0.0017, hard(silver({ tarnish: 0.7, seed: 67 }), 8, 0.0006)));
  return new Group(S, { k: 0.001 });
}
// ───── The game bends a finger stiffly about lines that run through the middle of the hand, so a hand laid out flat has its fingers go through a pole and not round it. This hand is
// therefore made as one that has held a pole for thirty years: bent back a little from the wrist, its knuckles high, the fingers coming down from them, thinner towards their ends.
// (Every point is only pushed out of the back of the hand, along it, or towards the middle of its own finger: so there is a way back, which the painter needs.)
// a shaft never lies quite across it: as he holds the crutch it runs some twenty degrees aslant, further from the wrist under the little finger, which has the longest way round
const slant = (a, right) => (right ? 1 : 0.6) * clamp(0.34 * (a + 0.0114), -0.003, 0.0165) + (right ? 0 : 0.0025 * smooth(-0.01, -0.036, a));
// and the little finger of an empty glove is as long as its neighbour: it too has to come round
const REACH = 0.0165, reach = (a, l) => REACH * smooth(0.018, 0.034, a) * smooth(0.04, 0.1, l);
const out = (a, l, right) => 0.0165 * smooth(-0.005, 0.1, l) * (1 - 0.62 * smooth(0.155, 0.225, l)) * (1 - 0.85 * smooth(0.04, 0.062, -a) * smooth(0.122, 0.1, l)) + slant(a, right) * smooth(0.05, 0.112, l) * (1 - 0.5 * smooth(0.155, 0.225, l));
const ways = right => hand({ wrist: W0, to: V.add(W0, D), palm: V.mul(N, -1), side: 1, size: SIZE, long: LONG, pose: 'loose', curl: CURL, seed: right ? 8 : 5, spread: 0.42 }).tips.map((p, i) => { const e = into(...p), x = lerp(0.152, -0.158, i / 3), dx = x - 0.045; return [x * SIZE * SIDE, (0.535 - 2.6 * dx * dx) * SIZE - 0.012, e[0], e[1]]; });
// where two fingers part the mesher leaves gaps of a few millimetres: each is closed with a small fan
const closed = idx => {
  const E = new Map(), I = Array.from(idx);
  for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) { const a = I[i + k], b = I[i + ((k + 1) % 3)], back = b + ' ' + a, w = a + ' ' + b; if (E.has(back)) E.delete(back); else E.set(w, [a, b]); }
  const next = new Map(); for (const [a, b] of E.values()) next.set(b, [...(next.get(b) || []), a]);
  for (const s of next.keys()) for (let go = next.get(s).pop(); go !== undefined; go = next.get(s).pop()) { const L = [s]; while (go !== undefined && go !== s && L.length < 40) { L.push(go); go = (next.get(go) || []).pop(); } if (go === s) for (let i = 1; i < L.length - 1; i++) I.push(L[0], L[i], L[i + 1]); }
  return idx.constructor.from(I);
};
function held(m, right) {
  const axis = ways(right), slim = l => 1 - 0.2 * smooth(0.13, 0.25, l), mid = (a, l) => { let b = 0, d = 9; for (const [a0, l0, a1, l1] of axis) { const c = a0 + ((a1 - a0) * (l - l0)) / (l1 - l0), e = abs(a - c); if (e < d) d = e, b = c; } return b; };
  const to = ([a, l, h]) => { if (l > 0.128) { const c = mid(a, l); a = c + (a - c) * slim(l); } l += reach(a, l); return [a, l, h + out(a, l, right)]; }, from = ([a, l, h]) => { h -= out(a, l, right); if (a > 0.018) { const L = l; for (let i = 0; i < 14; i++) l = L - reach(a, l); } if (l > 0.128) { const c = mid(a, l); a = c + (a - c) / slim(l); } return [a, l, h]; };
  const f = right ? p => [-p[0], p[1], p[2]] : p => p, IN = p => into(...f(p)), OUT = ([a, l, h]) => f(V.add(R.w, V.add(V.mul(X, a), V.add(V.mul(D, l), V.mul(N, h))))), F = p => OUT(to(IN(p))), G = p => OUT(from(IN(p)));
  // a normal goes with the slope of the way back
  const lean = (H, p, n) => V.norm([0, 1, 2].map(i => { const a = p.slice(), b = p.slice(); a[i] += 4e-4; b[i] -= 4e-4; return V.dot(V.sub(H(a), H(b)), n); }));
  const o = { ...m, pos: m.pos.slice(), nrm: m.nrm.slice(), idx: closed(m.idx), idx2: closed(m.idx2) };
  for (let i = 0; i < o.pos.length; i += 3) { const p = [m.pos[i], m.pos[i + 1], m.pos[i + 2]], q = F(p), n = lean(G, q, [m.nrm[i], m.nrm[i + 1], m.nrm[i + 2]]); for (let k = 0; k < 3; k++) { o.pos[i + k] = q[k]; o.nrm[i + k] = n[k]; } }
  o.ats = (m.ats || []).map(at => (p, n, t, px, v, k, mesh) => { const q = G(p); at(q, lean(F, q, n), t, px, v, k, mesh); t.n = lean(G, p, t.n); t.p = p; });
  return o;
}
export const fine = 1.5;
export const pieces = pose => {
  const L = held(make(glove(false, pose), { h: 0.0027, tris: 1090, tris2: 138, hue: 0, melt: 0.012, name: 'left glove' }), false), G = held(make(mirror(glove(true, pose), RIGHT), { h: 0.0027, tris: 1090, tris2: 138, hue: 0, melt: 0.012, name: 'right glove' }), true);
  return [L, G, make(cuff(false), { h: 0.0025, tris: 290, tris2: 44, hue: 0, name: 'cuff' }), make(mirror(cuff(true), RIGHT), { h: 0.0025, tris: 290, tris2: 44, hue: 0, name: 'cuff' })];
};
export default () => join(...pieces());
