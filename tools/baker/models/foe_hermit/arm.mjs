// An old man's arm, three times as long as it should be. It comes out under the lip of the bell, climbs to an elbow that stands above the rim like a spider's knee, worn
// bare, and goes down to a hand that stands on the stone on its finger ends, as a runner's does before the start. Six of them carry two and a half tons.
// It is anatomy drawn long: what is muscle in a man is string here, and what is bone lies directly under the skin.
import { V, clamp, lerp, smooth, TAU, ARMS, GROOVE, PALE, mixc, n3, f3, over, forge } from './frame.mjs';
import { hash, ball, bar, box, limb, rope, plate, field, only, cut, land, frame, Group } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { hand } from '../../anatomy.mjs';
import { spot, o3 } from '../../matter.mjs';
import { coarse } from '../../strips.mjs';
const { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, exp, PI } = Math;

export const SIZE = 0.47;
const AIR = 0.12;
export const fine = p => (p[1] < 0.36 ? 1.5 : p[1] < 1.1 ? 1.05 : 0.95); // the hands stand in front of the player's eyes when he looks where he steps
export const along = (A, x, y, z) => (x - A.S[0]) * A.up[0] + (y - A.S[1]) * A.up[1] + (z - A.S[2]) * A.up[2];
// the frame of an arm: X towards the thumb, Z towards the inside of the elbow. up(t, x, z) a place on the upper arm, fp(t, x, z) one on the forearm: t 0..1 along it, metres off it
export function places(k) {
  const A = ARMS[k], { S, E, W, T } = A, Yu = A.up, Yf = V.norm(V.sub(W, E)), hollow = V.sub(V.lerp(S, W, 0.5), E), flat = (v, y) => V.norm(V.sub(v, V.mul(y, V.dot(v, y)))), Zu = flat(hollow, Yu), Zf = flat(hollow, Yf);
  const on = (o, Y, Z) => (t, x, z) => V.add(V.add(V.mad(o[0], Y, t * o[1]), V.mul(T, x)), V.mul(Z, z));
  return { ...A, Yu, Yf, Zu, Zf, Po: V.norm(V.mul(V.add(Zu, Zf), -1)), FU: [T, Yu, Zu], FF: [T, Yf, Zf], up_: on([S, A.Lu], Yu, Zu), fp: on([E, A.Lf], Yf, Zf) };
}

// ───── skin, with all that a long life in one place has done to it
const SPLIT = [[0.86, 0.66, 0.34], [0.5, 0.36, 0.2]];
export function hide(P, o = {}) {
  const seed = 11 + P.k * 7, base = PALE(seed, o.skin), { E, W, S } = P, knob = V.mad(E, P.Po, 0.08);
  const own = o.look, dents = o.fine;
  return {
    ...over(base, {
      fine(x, y, z) {
        const e = hypot(x - knob[0], y - knob[1], z - knob[2]), s = along(P, x, y, z), q = [x - E[0], y - E[1], z - E[2]], f = V.dot(q, P.Yf);
        let h = 0;
        // skin that is too large for its elbow lies round it in rings; over the callus it has cracked into plates
        if (e < 0.17) h += 0.0016 * smooth(0.17, 0.06, e) * sin(e * 420 + 2.4 * n3(x * 26, y * 26, z * 26, seed)) * smooth(0.02, 0.05, e) - 0.0012 * smooth(0.075, 0.04, e) * smooth(0.16, 0.03, abs(o3(x * 62, y * 62, z * 62, seed + 1)));
        // crepe: fine folds across the limb where it hangs loose, lengthwise lines where it is stretched
        const c = f > 0 ? f : -s;
        h += 0.00055 * n3(x * 30, y * 30, z * 30, seed + 2) * sin(c * 520 + 5 * n3(x * 17, y * 17, z * 17, seed + 3)) + 0.0005 * n3(x * 95, y * 95, z * 95, seed + 4);
        const w = f - P.Lf;
        if (abs(w) < 0.1) h -= 0.0011 * smooth(0.1, 0.03, abs(w)) * smooth(0.35, 0.95, sin(w * 330 + 3 * n3(x * 22, y * 22, z * 22, seed + 5)));
        if (dents) h += dents(x, y, z, f, s);
        return h;
      },
      look(t, x, y, z) {
        const p = t.p, g = n3(x * 160, y * 160, z * 160, seed + 6), m = f3(x * 9, y * 9, z * 9, seed + 7), s = along(P, x, y, z), q = [x - E[0], y - E[1], z - E[2]], f = V.dot(q, P.Yf), e = hypot(x - knob[0], y - knob[1], z - knob[2]);
        // stretched over bone it is waxen, hanging free it is grey and violet; underneath the blood has settled
        mixc(t, [0.77, 0.71, 0.6], smooth(0.2, 0.75, t.form) * 0.45, 0.42);
        mixc(t, [0.44, 0.36, 0.4], smooth(-0.1, -0.7, t.form + 0.3 * m) * 0.55);
        mixc(t, [0.47, 0.37, 0.42], smooth(0.1, 0.55, m + 0.25 * g) * 0.32);
        // blood that has stood in them for years shows through as a net, violet and brown, as on the shins of the old
        const net = abs(o3(x * 13 + 0.35 * n3(x * 24, y * 24, z * 24, seed + 11), y * 10, z * 13, seed + 12));
        mixc(t, [0.43, 0.28, 0.33], smooth(0.15, 0.02, net) * smooth(-0.25, 0.35, n3(x * 5, y * 4, z * 5, seed + 13)) * 0.42);
        t.c = V.mul(t.c, 0.9 - 0.12 * smooth(0.9, 0.35, y));
        // raw and red round the joints
        mixc(t, [0.62, 0.36, 0.33], smooth(0.2, 0.08, e) * 0.55 * (0.7 + 0.5 * m) + smooth(0.11, 0.02, abs(f - P.Lf)) * 0.28);
        // the callus he leans it on when he sleeps: yellow, thick, cracked to the quick
        const c = smooth(0.074, 0.04, e + 0.016 * m);
        mixc(t, V.mul([0.7, 0.6, 0.39], 1 + 0.15 * g), c * 0.85, 0.66);
        mixc(t, [0.3, 0.12, 0.09], c * smooth(0.07, 0.015, abs(o3(x * 62, y * 62, z * 62, seed + 1))) * 0.8, 0.6);
        // towards the shoulder it is still the flesh of the trunk
        if (s < 0.46) mixc(t, [0.76, 0.53, 0.49], smooth(0.44, 0.1, s + 0.05 * m) * 0.72, 0.33);
        // spots of age
        const d = spot(x * 34, y * 34, z * 34, seed + 8), some = o.spots || 0.1;
        if (d < 0.36 && n3(x * 7, y * 7, z * 7, seed + 9) + 0.5 < some * 1.5) mixc(t, [0.4, 0.27, 0.17], smooth(0.36, 0.22, d + 0.07 * g) * 0.7);
        // where the lip of the bell lies in it: raw, then a green edge, then a pale scar
        const r = abs(s - GROOVE);
        if (r < 0.2) { const w = r * (s < GROOVE ? 1.3 : 1) + 0.016 * m; mixc(t, [0.17, 0.27, 0.22], smooth(0.13, 0.06, w + 0.02 * g) * (0.5 + 0.35 * m), 0.62); mixc(t, [0.36, 0.11, 0.095], smooth(0.075, 0.035, w + 0.012 * g) * 0.82, 0.3); mixc(t, [0.2, 0.05, 0.05], smooth(0.035, 0.01, w) * 0.8, 0.28); }
        if (own) own(t, x, y, z, f, s, { g, m, e });
        // the stone comes off on them: green and black to the wrist, worst in the creases and at the finger ends
        const low = smooth(0.3, 0.03, p[1] + 0.05 * m);
        mixc(t, [0.2, 0.21, 0.17], low * (0.34 + 0.4 * clamp(-t.edge - 0.4 * t.form) + 0.2 * g), 0.72);
        mixc(t, [0.085, 0.085, 0.07], smooth(0.035, 0.006, p[1] + 0.008 * g) * 0.75, 0.85);
      },
    }),
    soft: 0.62, lay: 7, scl: 11,
    // blotched round the elbow, which also tells the sculptor to spend his triangles there (see hue)
    tone: (x, y, z) => { const e = hypot(x - knob[0], y - knob[1], z - knob[2]); return e < 0.15 ? 1 + 0.2 * smooth(0.15, 0.09, e) * n3(x * 62, y * 62, z * 62, seed + 10) : 1; },
  };
}
const NAIL = { c: [0.36, 0.325, 0.25], rough: 0.46, lay: 27, scl: 9, fine: (x, y, z, own) => { const q = own(); return 0.0005 * sin(q[0] * 900 + 2 * n3(x * 60, y * 60, z * 60, 3)) + 0.0003 * n3(x * 200, y * 200, z * 200, 4); }, look(t, x, y, z, own) { const q = own(), k = n3(x * 90, y * 90, z * 90, 5); t.c = V.mul(t.c, 0.85 + 0.3 * k + 0.25 * t.edge); mixc(t, [0.1, 0.09, 0.07], smooth(-0.004, 0.02, q[1]) * 0.45 + smooth(-0.002, 0.016, -q[1]) * 0.35 + smooth(0.0, 0.6, -t.edge) * 0.8, 0.7); } };

// ───── the arm above the wrist, as shapes. The shoulder in the trunk takes the first half of it, the arm the rest
export function flesh(P, SK, o = {}) {
  const { S, E, W, T, Yu, Yf, Zu, Zf, FU, FF, Po, up_: u, upper: bu, fore: bf, hand: bh } = P, U = [], F = [], pu = { paint: SK, bone: bu }, pf = { paint: SK, bone: bf };
  // the forearm is no ruler: its two bones bow away from each other and from the line
  const fp = (t, x, z) => P.fp(t, x + 0.02 * sin(PI * clamp(t)), z - 0.024 * sin(PI * clamp(t)) - 0.007 * sin(TAU * clamp(t)));
  // upper arm: the bone in its flesh; two strings of biceps below, three heads of triceps above, running out in the flat cord that holds the elbow
  U.push(limb(S, E, [[0, 0.07, 0.076], [0.36, 0.058, 0.062], [0.66, 0.044, 0.047], [0.86, 0.041, 0.038], [1, 0.05, 0.045]], { side: T, ...pu, bone: [[bu, 0], [bu, 0.95], [bf, 1.06]], k: 0.02 }));
  U.push(ball(u(0.47, 0.024, 0.05), [0.031, 0.29, 0.042], { F: FU, ...pu, k: 0.016 }), ball(u(0.5, -0.022, 0.046), [0.028, 0.27, 0.037], { F: FU, ...pu, k: 0.014 }));
  U.push(ball(u(0.4, -0.03, -0.044), [0.042, 0.34, 0.046], { F: FU, ...pu, k: 0.018 }), ball(u(0.45, 0.038, -0.037), [0.036, 0.27, 0.043], { F: FU, ...pu, k: 0.014 }), ball(u(0.7, -0.038, -0.012), [0.022, 0.19, 0.032], { F: FU, ...pu, k: 0.016 }));
  U.push(ball(u(0.74, 0.037, 0.01), [0.021, 0.21, 0.032], { F: FU, ...pu, k: 0.015 }));
  U.push(rope([u(0.62, 0.004, -0.058), u(0.78, 0.002, -0.05), u(0.96, 0, -0.054)], [0.011, 0.016, 0.017], { n: 6, ...pu, k: 0.012 }));
  // skin with nothing in it any more: it hangs from the arm like a wet sleeve
  U.push(ball(V.add(u(0.66, -0.004, 0.05), [0, -0.03, 0]), [0.0125, 0.2, 0.056], { F: FU, ...pu, k: 0.022, bump: (x, y, z) => 0.012 * n3(x * 17, y * 17, z * 17, P.k + 3), amp: 0.013 }));
  // the lower end of the upper arm: two knobs with the ridges that run down to them
  for (const s of [1, -1]) U.push(bar(u(0.78, s * 0.031, -0.006), u(0.97, s * 0.06, -0.002), 0.01, 0.022, { ...pu, k: 0.012 }), ball(V.add(V.mad(E, T, s * 0.064), V.mul(Po, 0.004)), [0.03, 0.037, 0.034], { F: FU, ...pu, k: 0.011 }));
  // ── forearm: two bones and their strings
  F.push(limb(E, W, [[0, 0.05, 0.05], [0.1, 0.063, 0.057], [0.26, 0.058, 0.052], [0.5, 0.04, 0.035], [0.72, 0.031, 0.026], [0.9, 0.035, 0.027], [1, 0.045, 0.031]], { side: T, ...pf, bone: [[bu, -0.03], [bf, 0.05], [bf, 0.955], [bh, 1.01]], k: 0.018 }));
  // the web of skin in the crook
  F.push(ball(V.mad(E, Po, -0.085), [0.021, 0.105, 0.075], { F: [T, V.norm(V.sub(Zu, Zf)), Po], paint: SK, bone: [[bu, 0], [bf, 1]], k: 0.03 }), bar(u(0.8, 0.002, 0.05), fp(0.1, 0.004, 0.05), 0.012, 0.01, { ...pf, bone: [[bu, 0.2], [bf, 0.8]], k: 0.014 }));
  // the bellies all sit high; from halfway down there is only cord
  F.push(ball(fp(0.185, -0.03, 0.04), [0.039, 0.29, 0.046], { F: FF, ...pf, k: 0.028 }), ball(fp(0.17, 0.018, 0.05), [0.027, 0.25, 0.036], { F: FF, ...pf, k: 0.026 }), ball(fp(0.2, -0.057, 0.004), [0.026, 0.27, 0.035], { F: FF, ...pf, k: 0.026 }));
  F.push(ball(fp(0.175, 0.056, -0.02), [0.028, 0.26, 0.035], { to: V.sub(fp(0.6, 0.035, -0.02), fp(0, 0.055, -0.014)), side: T, ...pf, k: 0.026 }), ball(fp(0.22, 0.018, -0.057), [0.032, 0.3, 0.037], { to: V.sub(fp(0.6, -0.008, -0.034), fp(0, 0.036, -0.05)), side: T, ...pf, k: 0.024 }), ball(fp(0.2, -0.012, -0.058), [0.027, 0.25, 0.034], { F: FF, ...pf, k: 0.024 }));
  F.push(rope([u(0.79, 0.046, 0.012), V.add(V.mad(E, T, 0.07), V.mul(Zf, 0.02)), fp(0.15, 0.065, 0.022), fp(0.4, 0.044, 0.014), fp(0.7, 0.031, 0.01), fp(0.95, 0.043, 0.006)], [0.012, 0.026, 0.032, 0.016, 0.008, 0.007], { n: 16, ...pf, bone: [[bu, 0], [bu, 0.14], [bf, 0.3], [bf, 1]], k: 0.026 }));
  // the hollows between the bones, before and behind
  F.push(cut(rope([fp(0.52, 0.004, -0.058), fp(0.72, 0.002, -0.049), fp(0.92, 0.004, -0.049)], [0.003, 0.0105, 0.011], { n: 8 }), { k: 0.024 }), cut(rope([fp(0.44, 0.004, 0.056), fp(0.7, 0.002, 0.046), fp(0.92, 0.002, 0.049)], [0.003, 0.0115, 0.01], { n: 8 }), { k: 0.024 }));
  // the edge of the ulna, from the elbow to the knob at the wrist, and the end of the radius
  F.push(rope([fp(0.0, -0.004, -0.058), fp(0.17, -0.034, -0.052), fp(0.5, -0.036, -0.022), fp(0.78, -0.028, -0.018), fp(0.96, -0.042, -0.02)], [0.026, 0.0135, 0.0125, 0.012, 0.0145], { n: 16, ...pf, k: 0.011 }), rope([fp(0.38, 0.034, -0.012), fp(0.74, 0.029, -0.006), fp(0.985, 0.045, 0)], [0.007, 0.0125, 0.019], { n: 8, ...pf, k: 0.012 }));
  F.push(ball(fp(0.972, -0.047, -0.026), [0.029, 0.032, 0.029], { F: FF, ...pf, k: 0.006 }), ball(fp(0.985, 0.05, 0.002), [0.026, 0.034, 0.029], { F: FF, ...pf, k: 0.007 }));
  F.push(rope([fp(0.6, -0.008, -0.026), fp(0.77, 0.022, -0.026), fp(0.93, 0.05, -0.004)], [0.006, 0.0135, 0.0078], { n: 8, ...pf, k: 0.011 }));
  // cords at the wrist: three before, two behind, taut as the ropes of a tent
  for (const [x, z, r] of [[0.021, 0.034, 0.0066], [0.001, 0.04, 0.0082], [-0.027, 0.032, 0.0066]]) F.push(rope([fp(0.6, x * 0.9, 0.02), fp(0.8, x, z), fp(1.02, x, z + 0.004)], [0.003, r, r], { n: 6, ...pf, k: 0.006 }));
  for (const [x, z] of [[0.013, -0.029], [-0.015, -0.031]]) F.push(rope([fp(0.62, x, -0.022), fp(0.82, x, z), fp(1.02, x, z - 0.006)], [0.003, 0.006, 0.0055], { n: 6, ...pf, k: 0.006 }));
  // the elbow: the hook of the ulna on the end of the humerus, with nothing over it but callus
  const Q = [T, V.norm(V.cross(Po, T)), Po];
  U.push(ball(V.mad(E, Po, 0.0), [0.062, 0.052, 0.048], { F: Q, ...pu, k: 0.026 }));
  F.push(ball(V.mad(E, Po, 0.05), [0.031, 0.038, 0.042], { F: Q, ...pf, k: 0.024 }), ball(V.mad(V.mad(E, Po, 0.03), Yf, 0.055), [0.03, 0.06, 0.042], { F: [T, Yf, Zf], ...pf, k: 0.013 }), ball(V.mad(V.mad(E, Po, 0.03), Yu, -0.07), [0.026, 0.055, 0.03], { F: FU, ...pu, k: 0.014 }));
  const gu = new Group(U, { k: 0.02 }), gf = new Group(F, { k: 0.016 }), both = new Group([gu, gf]), v = [];
  // veins lie on all that, as thick as a finger is on the long way down
  const lay = (pts, out, r, b, n = 14) => v.push(rope(pts.map(p => V.mad(land(both, p, out(p), 0.16), out(p), -r * 0.28)), r, { n, paint: { ...SK, look(t, x, y, z, own) { SK.look(t, x, y, z, own); mixc(t, [0.31, 0.36, 0.43], 0.42); } }, bone: b, k: 0.006 }));
  const q = (i, j) => (hash(P.k, i, j, 61) - 0.5) * 0.034, path = (f, L) => L.map(([t, x, z], i) => f(t, x + q(i, L.length), z));
  lay(path(u, [[0.5, 0.05, 0.03], [0.6, 0.045, 0.04], [0.7, 0.05, 0.03], [0.8, 0.044, 0.04], [0.9, 0.03, 0.05]]), () => V.norm(V.add(T, V.mul(Zu, 0.6))), 0.0055, bu);
  lay(path(fp, [[0.1, 0.02, 0.05], [0.22, 0.032, 0.05], [0.34, 0.02, 0.05], [0.46, 0.03, 0.04], [0.6, 0.016, 0.04], [0.74, 0.026, 0.03], [0.9, 0.02, 0.03]]), () => V.norm(V.add(Zf, V.mul(T, 0.5))), 0.005, bf, 22);
  lay(path(fp, [[0.12, -0.05, -0.02], [0.24, -0.04, -0.04], [0.36, -0.05, -0.03], [0.5, -0.02, -0.05], [0.64, -0.01, -0.05], [0.78, 0.012, -0.05], [0.95, 0.002, -0.05]]), () => V.norm(V.add(V.mul(Zf, -1), V.mul(T, -0.45))), 0.0052, bf, 22);
  lay(path(fp, [[0.36, -0.05, -0.03], [0.46, -0.05, 0.01], [0.6, -0.045, 0.02], [0.75, -0.04, 0.01]]), () => V.mul(T, -1), 0.0042, bf);
  lay(path(fp, [[0.4, 0.05, -0.02], [0.52, 0.04, -0.03], [0.64, 0.045, -0.02], [0.78, 0.012, -0.05]]), () => V.norm(V.add(T, V.mul(Zf, -0.8))), 0.0042, bf);
  return [gu, gf, ...v];
}

// ───── the hand: tipped until its heel is high, every finger as long as it must be to reach the stone, the ends pressed flat on it
export function standing(P, SK, o = {}) {
  const { W, R, T, hand: bh } = P, f = V.norm(V.add(R, V.mul(T, o.turn === undefined ? 0.1 : o.turn))), a = o.tilt || 0.6, side = P.side, size = SIZE;
  const base = { wrist: W, to: [W[0] + f[0] * cos(a), W[1] - sin(a), W[2] + f[2] * cos(a)], palm: V.norm(V.mad([-f[0] * sin(a), -cos(a), -f[2] * sin(a)], T, 0.26)), size, pose: 'plant', spread: o.spread || 0.95, thumb: false, side, bones: bh, gaunt: 0.85, old: 0.8, muscle: 0.4, skin: SK, nails: NAIL, seed: 11 + P.k * 7, k: 0.009 };
  const long = [1.2, 1.2, 1.2, 1.2];
  for (let i = 0; i < 4; i++) { let lo = 0.8, hi = 2.7; for (let n = 0; n < 12; n++) { const m = (lo + hi) / 2; long[i] = m; if (hand({ ...base, nails: false, long }).tips[i][1] > 0.0125) lo = m; else hi = m; } }
  // (some stand so wide that they never get there: those are let down on a longer last joint, below)
  const H = hand({ ...base, long }), out = [...H], more = [], claws = [], fl = V.norm([f[0], 0, f[2]]);
  const nails = H.flatMap(g => g.list).filter(s => s.paint === NAIL);
  H.tips.forEach((p, i) => {
    // the end of the finger spreads on the stone
    more.push(ball([p[0], 0.0125, p[2]], [0.0205, 0.0125, 0.024], { F: [V.cross([0, 1, 0], fl), [0, 1, 0], fl], paint: SK, bone: bh, k: 0.009 }));
  });
  // the web between the knuckles is thicker than the hand of a book of anatomy has it: he stands on it
  { const Zp = V.mul(V.norm(base.palm), -1), Yp = V.norm(V.sub(base.to, W)); more.push(ball(V.add(V.mad(V.mad(W, Yp, 0.4 * size), Zp, -0.004), V.mul(T, -0.003)), [0.063, 0.062, 0.0145], { F: [T, Yp, Zp], paint: SK, bone: bh, k: 0.014 })); }
  // his own nails instead: long, thick, split, turned up a little where they meet the floor
  // (The parts of the library's hand reach a little further than the balls they say they lie in; neighbouring blocks then leave out different ones, and there are
  // small holes along the seam. So every ball gets some air.)
  for (const g of H) { g.list = g.list.filter(s => s.paint !== NAIL); g.amp = max(g.amp || 0, 0.02); for (const s of g.list) if (s.around && !s.airy) { s.airy = 1; s.around = [...s.around.slice(0, 3), s.around[3] + AIR]; } }
  const claw = (c, F, w, l, i) => { const h = n => hash(P.k, i, n, 62) - 0.5, y0 = -l * 0.4, y1 = l * (0.62 + 0.3 * h(1)), O = [[-w, y0], [w, y0], [w * 0.96, y1 * 0.7], [w * 0.5, y1 * (0.95 + 0.2 * h(2))], [w * (0.1 + 0.3 * h(3)), y1 * (0.62 + 0.3 * h(4))], [-w * 0.2, y1 * (1 + 0.2 * h(5))], [-w * 0.94, y1 * (0.72 + 0.2 * h(6))]]; return plate(V.mad(c, F[2], i === 7 ? 0.0006 : 0.0052), O, 0.0021, { F, bow: x => -x * x * 26, round: 0.0008, paint: NAIL, bone: bh, stiff: true, k: 0.0012, reach: 0.012 }); };
  nails.forEach((s, i) => { const F = s.F; claws.push(claw(s.around.slice(0, 3), F, 0.0132, 0.038, i)); });
  // cords and veins over the back of it
  const Z = V.mul(V.norm(base.palm), -1), Y = V.norm(V.sub(base.to, W)), X = T, at = (x, y, z) => V.add(V.add(V.mad(W, X, x * size), V.mul(Y, y * size)), V.mul(Z, z * size)), whole = new Group(H);
  const lay = (L, r, k, blue) => more.push(rope(L.map(p => V.mad(land(whole, at(p[0], p[1], 0.05), Z, 0.12), Z, r * 0.1)), r, { n: 10, paint: blue ? { ...SK, look(t, x, y, z, own) { SK.look(t, x, y, z, own); mixc(t, [0.38, 0.44, 0.5], 0.36); } } : SK, bone: bh, k }));
  [0.152, 0.049, -0.055, -0.158].forEach((x, i) => { const dx = x - 0.045; lay([[x * 0.3, 0.04], [x * 0.62, 0.26], [x * 0.98, 0.53 - 2.6 * dx * dx]], 0.0074, 0.006); });
  lay([[-0.12, 0.06], [-0.085, 0.2], [-0.1, 0.32], [-0.11, 0.45]], 0.0048, 0.004, 1);
  lay([[0.07, 0.02], [0.1, 0.16], [0.02, 0.28], [-0.005, 0.44]], 0.0048, 0.004, 1);
  lay([[-0.085, 0.2], [-0.02, 0.3], [0.02, 0.28], [0.1, 0.42]], 0.0042, 0.004, 1);
  // the thumb, set down wide of the others
  const p0 = at(0.1, 0.05, -0.03), tip = V.add(V.add(W, V.mul(fl, 0.135)), V.mul(T, 0.235)), p3 = [tip[0], 0.0135, tip[2]], p1 = V.add(V.lerp(p0, p3, 0.4), V.add(V.mul(T, 0.022), [0, 0.036, 0])), p2 = V.add(V.lerp(p0, p3, 0.72), V.add(V.mul(T, 0.026), [0, 0.04, 0])), pt = { paint: SK, bone: bh };
  more.push(limb(p0, p1, [[0, 0.036, 0.032], [0.5, 0.027, 0.028], [1, 0.0225, 0.0225]], { ...pt, k: 0.02 }), limb(p1, p2, [[0, 0.0225, 0.0215], [0.5, 0.0175, 0.0175], [1, 0.0205, 0.0195]], { ...pt, k: 0.004 }), limb(p2, p3, [[0, 0.0195, 0.019], [0.5, 0.0165, 0.0165], [1, 0.0175, 0.0155]], { ...pt, k: 0.004 }), ball(p1, 0.0262, { ...pt, k: 0.006 }), ball(p2, 0.0222, { ...pt, k: 0.005 }), ball([p3[0], 0.0135, p3[2]], [0.022, 0.0135, 0.024], { ...pt, k: 0.008 }));
  more.push(ball(at(0.135, 0.2, 0.005), [0.03, 0.05, 0.016], { F: [X, Y, Z], ...pt, k: 0.02 })); // the web between it and the forefinger
  { const d = V.norm(V.sub(p3, p2)), n = V.norm(V.sub(V.add(fl, V.mul(T, 0.5)), V.mul(d, V.dot(V.add(fl, V.mul(T, 0.5)), d)))); claws.push(claw(V.mad(V.mad(p3, d, -0.012), n, 0.0135), [V.cross(d, n), d, n], 0.0142, 0.034, 7)); }
  for (const s of more) if (s.around) s.around = [...s.around.slice(0, 3), s.around[3] + 0.05];
  return { shapes: [...out, new Group(more, { k: 0.008 })], claws, tips: H.tips, at, F: [X, Y, Z] };
}
// where round a limb a place lies: [angle, metres along the forearm, metres off its line]
export const round = (P, x, y, z) => { const q = [x - P.E[0], y - P.E[1], z - P.E[2]]; return [atan2(V.dot(q, P.T), V.dot(q, P.Zf)), V.dot(q, P.Yf), hypot(V.dot(q, P.T), V.dot(q, P.Zf))]; };
export function part(k, o = {}) {
  const P = places(k), SK = hide(P, o), H = standing(P, SK, o), extra = o.shapes ? o.shapes(P, SK, H) : [];
  const g = new Group([...flesh(P, SK, o), ...H.shapes, ...extra, only(field([...V.lerp(P.S, P.E, 0.8), 3], (x, y, z) => GROOVE - 0.002 - along(P, x, y, z), {}))], { k: 0.014 });
  const m = make(g, { name: 'arm ' + k, h: 0.0052, tris: o.tris || 2950, tris2: 460, edge: 0.056, hue: 6, ao: 0.3, melt: 0.045, reach: 0.009, log: true });
  coarse(m, 0.033, 370, { sticks: true });
  const n = forge(new Group(H.claws, { k: 0.0008 }), { name: 'nails', h: 0.0021, tris: 130, tris2: 40, reach: 0.004, shade: g });
  coarse(n, 0.02, 40);
  return join(m, n, ...(o.with ? o.with(P, SK, H, g) : []));
}
