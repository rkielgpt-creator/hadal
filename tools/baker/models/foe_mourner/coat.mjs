// The coat of a hired mourner, down to the waist: cut from two panels and two sleeves, sewn, put on and let hang. Seams at the shoulder, round the armhole, under the arm,
// one down the back and two darts; lapels, a stand of covered buttons with one gone and one on its last thread. The skirts are in skirts.mjs.
import { Group, TAU, V, ball, bar, clamp, hash, lerp, noise, rope, smooth } from '../../sdf.mjs';
import { join, make } from '../../mesh.mjs';
import { robe } from '../../drape.mjs';
import { hemp, over, wool } from '../../matter.mjs';
import { band, plate } from './pin.mjs';
import { BLACK, ELB, PLUM, SHD, WRI, arms, creased, crests, flip, lying, sheets, torso, weathered, worn } from './frame.mjs';
const { min, max, abs, sin, cos, hypot, PI } = Math;

const END = 0.79, CUFF = V.lerp(ELB, WRI, END), AX = V.norm(V.sub(WRI, ELB)); // the sleeve goes under the weeper there
const X1 = V.norm(V.cross(AX, [0, 0, 1])), X2 = V.cross(AX, X1);
// where each button pulls the cloth in
export const BUTTONS = [3.168, 3.127, 3.086, 3.045, 3.004];
const long = 0.7, arm = 0.215, down = y => { const t = 3.632 - y, ra = 4, nv = 15; return t < arm ? ((t / arm) * ra) / nv : (ra + ((nv - ra) * (t - arm)) / (long - arm)) / nv; };
export const settle = (o = {}) => {
  const nails = [];
  for (const s of [1, -1]) {
    // the ends of the sleeves are drawn together under the cuffs, and what is too long lies in folds above them
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, p = V.add(CUFF, V.add(V.mul(X1, cos(a) * 0.046), V.mul(X2, sin(a) * 0.046))); nails.push({ a: [s > 0 ? 'sleeveL' : 'sleeveR', i / 8, 1], nail: s > 0 ? p : flip(p), len: 0.012 }); }
  }
  for (const y of BUTTONS) nails.push({ a: ['front', 0.53, down(y)], nail: [0.018, y, 0.081 + 0.016 * smooth(2.98, 3.3, y)], len: 0.002 });
  return robe({
    name: 'bodice', body: new Group([...torso(0.012), ...arms(0.017, 0.9)]), neck: [0, 3.602, -0.012], shoulders: [SHD, flip(SHD)], elbows: [ELB, flip(ELB)], wrists: [CUFF, flip(CUFF)],
    hem: 2.945, long, wide: 0.53, flare: 0.455, armhole: arm, neckWide: 0.16, neckline: 0.035, sleeves: { wide: 0.365, long: 0.93 }, cloth: 'wool', stuff: { bend: 0.0175, thick: 0.0032 }, fine: 0.0115, ties: nails, seed: 5, ...o,
  });
};
// the creases of the two sleeves: they start in the crook of the elbow (s +.09 is the front of the arm, 0 its outside) and run out round it; above them the pull from the armpit, below them
// what is too long, pushed up by the cuff. The arm that leans on the pole has other habits than the one that lies on the oar
const SLEEVES = {
  sleeveL: [[0.1, 0.452, -0.005, 0.385, 0.0125, 0.0115], [0.096, 0.468, -0.04, 0.455, 0.0125, 0.013], [0.1, 0.486, -0.02, 0.527, 0.0125, 0.0115], [0.104, 0.44, 0.175, 0.37, 0.0125, 0.0095], [0.106, 0.47, 0.185, 0.462, 0.012, 0.0105], [0.1, 0.5, 0.18, 0.55, 0.0125, 0.0095],
    [0.12, 0.05, -0.02, 0.2, 0.0165, 0.009], [0.15, 0.13, 0.01, 0.3, 0.015, 0.0085], [-0.13, 0.08, -0.03, 0.29, 0.0165, 0.009], [-0.17, 0.2, -0.07, 0.37, 0.0145, 0.0075], [0.09, 0.02, 0.075, 0.16, 0.014, 0.006],
    [0.13, 0.6, -0.02, 0.69, 0.014, 0.0085], [-0.12, 0.555, 0.03, 0.63, 0.0135, 0.0085], [-0.15, 0.665, 0.0, 0.76, 0.0135, 0.0085], [0.15, 0.71, 0.0, 0.795, 0.013, 0.0085], [-0.14, 0.775, 0.06, 0.83, 0.012, 0.0085], [0.16, 0.82, -0.05, 0.873, 0.012, 0.0085]],
  sleeveR: [[0.098, 0.448, 0.0, 0.372, 0.0125, 0.0125], [0.096, 0.472, -0.05, 0.472, 0.013, 0.0125], [0.1, 0.49, 0.0, 0.548, 0.0125, 0.0115], [0.104, 0.45, 0.18, 0.39, 0.012, 0.009], [0.1, 0.48, 0.18, 0.5, 0.012, 0.0105],
    [0.14, 0.04, 0.0, 0.17, 0.0165, 0.009], [0.16, 0.16, 0.02, 0.27, 0.015, 0.0085], [-0.12, 0.05, -0.04, 0.24, 0.0165, 0.0095], [-0.16, 0.24, -0.05, 0.4, 0.0145, 0.0085], [-0.06, 0.5, -0.15, 0.6, 0.0135, 0.0075],
    [0.14, 0.58, 0.0, 0.65, 0.014, 0.0085], [-0.14, 0.62, 0.02, 0.72, 0.0135, 0.0095], [0.15, 0.67, -0.03, 0.765, 0.0135, 0.0085], [-0.15, 0.75, 0.05, 0.81, 0.012, 0.0085], [0.16, 0.79, -0.08, 0.862, 0.012, 0.0095]],
};
// pulled towards the buttons, slack at the waist, hung from the blades of the shoulders
const BODICE = {
  front: [[0.03, 0.452, 0.2, 0.345, 0.0125, 0.008], [0.036, 0.468, 0.215, 0.43, 0.012, 0.0085], [0.0, 0.455, -0.19, 0.36, 0.0125, 0.0085], [-0.004, 0.476, -0.21, 0.455, 0.012, 0.0085], [0.04, 0.53, 0.205, 0.5, 0.0115, 0.0085], [-0.01, 0.55, -0.2, 0.54, 0.0115, 0.009], [0.04, 0.59, 0.2, 0.585, 0.011, 0.008], [-0.008, 0.61, -0.19, 0.62, 0.011, 0.0075],
    [0.2, 0.09, 0.115, 0.29, 0.016, 0.007], [-0.2, 0.1, -0.12, 0.3, 0.016, 0.0075], [0.225, 0.2, 0.17, 0.36, 0.014, 0.007], [-0.225, 0.19, -0.165, 0.34, 0.014, 0.007]],
  back: [[0.2, 0.12, 0.06, 0.38, 0.018, 0.009], [-0.2, 0.13, -0.07, 0.4, 0.018, 0.009], [0.22, 0.26, 0.09, 0.47, 0.015, 0.008], [-0.22, 0.25, -0.1, 0.45, 0.015, 0.008], [-0.18, 0.5, 0.01, 0.525, 0.0125, 0.009], [-0.02, 0.56, 0.19, 0.53, 0.0125, 0.0095], [-0.2, 0.6, 0.0, 0.62, 0.012, 0.0085], [0.03, 0.635, 0.2, 0.615, 0.012, 0.0075]],
};
const FOLDS = Object.fromEntries(Object.entries({ ...SLEEVES, ...BODICE }).map(([k, L]) => [k, crests(L, 1.45, k === 'front' ? 1.05 : 1.75)])), SHARP = Object.fromEntries(Object.entries({ ...SLEEVES, ...BODICE }).map(([k, L]) => [k, crests(L, 0.8, 1)]));
// a sleeve may bag under the elbow, but only so far: the game steers these arms by how thick they are
const segment = (p, a, b) => { const u = V.sub(b, a), k = clamp(V.dot(V.sub(p, a), u) / V.dot(u, u)); return [V.len(V.sub(p, V.mad(a, u, k))), k]; };
const bag = p => { const q = [abs(p[0]), p[1], p[2]], [d, k] = segment(q, SHD, ELB), [e, l] = segment(q, ELB, CUFF); return d < e ? d - lerp(0.086, 0.062, smooth(0.1, 0.75, k)) : e - lerp(0.062, 0.058, l); };
// it was cut for him: under the arms and at the waist it may stand off a finger's breadth, no more
const slack = p => { const w = smooth(3.05, 3.3, p[1]), a = lerp(0.124, 0.157, w), b = lerp(0.095, 0.112, w); return (hypot(p[0] / a, (p[2] + 0.004) / b) - 1) * (a + b) * 0.5 * smooth(3.47, 3.4, p[1]); };
export const coat = () => worn(settle(), (piece, s, t, p) => { const h = FOLDS[piece](s, t) + 0.0016 * noise(s * 24, t * 24, 3, 83); return piece[0] === 's' ? (t > 0.12 ? min(h, 0.0145 - bag(p)) : h) : min(h, 0.013 - slack(p)); });
const leaned = p => { const e = min(hypot(p[0] - ELB[0], p[1] - ELB[1], p[2] - ELB[2] + 0.04), hypot(p[0] + ELB[0], p[1] - ELB[1], p[2] - ELB[2] + 0.04)); return smooth(0.12, 0.02, e) + 0.5 * smooth(3.5, 3.58, p[1]); };
const seamLine = (t, d, w = 0.0024) => { t.c = V.mul(t.c, 1 - 0.5 * smooth(w, 0, abs(d))); };
export const dressed = g => g.mesh({
  tris: 3030, tris2: 540, edge: 0.09, c: BLACK, rough: 0.9, lay: 5, scl: 13, lining: { c: PLUM, rough: 0.6, lay: 5 }, hem: 0.012, wear: 0.45, damp: 0.55, slub: 0.5, dirt: false, salt: false, stitch: { c: [0.27, 0.25, 0.22] },
  look(t, k) {
    if (k.inside) return;
    creased(t, SHARP[k.piece](k.s, k.t) * 1.2);
    weathered(t, k, leaned(k.p));
    // the seam down the back, and a dart either side of the front
    if (k.piece === 'back') seamLine(t, k.s);
    if (k.piece === 'front' && k.t > 0.33) { const d = abs(abs(k.s) - 0.085 - 0.03 * (k.t - 0.33)); seamLine(t, d); }
  },
  art: [(k, px) => {
    if (k.inside) return null;
    const d = k.piece === 'back' ? abs(k.s) : k.piece === 'front' && k.t > 0.33 ? abs(abs(k.s) - 0.085 - 0.03 * (k.t - 0.33)) : 9;
    const f = 0.4 * SHARP[k.piece](k.s, k.t);
    return d >= 0.02 ? { a: 1, h: f } : { a: 1, h: f - 0.0016 * smooth(0.003 + px * 0.4, 0, d) + 0.0007 * smooth(0.012, 0.006, d) + 0.0009 * noise(k.t * 55, d * 30, 2, 7) * smooth(0.02, 0.004, d) };
  }],
});

// ───── lapels, the stand of the buttons, the buttons
const WOOL = seed => ({ ...wool({ c: [0.21, 0.2, 0.2], worn: 0.7, dirt: 0.4, salt: 0.35, seed }), rough: 0.5, lay: 5, scl: 15.9 });
const track = (P, v) => { const x = clamp(v) * (P.length - 1), i = min(Math.floor(x), P.length - 2); return V.lerp(P[i], P[i + 1], x - i); };
const bonesAt = y => [[1, 1 - smooth(2.95, 3.06, y)], [2, smooth(2.95, 3.06, y) * (1 - smooth(3.1, 3.24, y))], [3, smooth(3.1, 3.24, y)]].filter(q => q[1] > 0.01);
function trims(on) {
  const L = [], put = (x, y, h) => { const q = on(x, y, h); return q.p; };
  for (const s of [1, -1]) {
    // a peaked lapel, faced with silk, that rolls over from the break below the breast
    const I = [[0.058, 3.585, 0], [0.046, 3.5, 0], [0.034, 3.41, 0], [0.022, 3.31, 0], [0.012, 3.196, 0]], O = [[0.112, 3.56, 0], [0.118, 3.512, 0], [0.142, 3.475, 0], [0.108, 3.39, 0], [0.078, 3.305, 0], [0.014, 3.192, 0]];
    const P = WOOL(80 + s), wide = v => V.len(V.sub(track(O, v), track(I, v)));
    L.push({ nu: 3, nv: 9, turn: s < 0, seed: 81 + s, under: 2, soft: 0, paint: P, sparse: [[0, 3], [0, 3, 6, 9]],
      at: (u, v) => { const a = track(I, v), b = track(O, v), q = V.lerp(a, b, u); return put(q[0] * s, q[1] + 0.002 * sin(v * 9 + s), 0.0035 + 0.011 * (1 - u) ** 2 * (1 - 0.4 * v) + 0.0022 * sin(u * 3 + v * 7)); },
      flat: (u, v) => [(u - 0.5) * wide(v), v * 0.42], bones: p => bonesAt(p[1]), edge: u => [smooth(0.93, 1, u) * 0.8, 0.3 * smooth(0.8, 1, u)],
      last(t, u, v) { const d = (1 - u) * wide(v); t.c = V.mul(t.c, lerp(0.55, 1, t.ao)); t.c = V.lerp(t.c, [0.45, 0.41, 0.35], smooth(0.004, 0, d) * 0.7); t.c = V.mul(t.c, 1 - 0.4 * smooth(0.0016, 0.0004, abs(d - 0.0075))); if (abs(d - 0.0075) < 0.0009 && (v * 60) % 1 < 0.55) t.c = [0.34, 0.31, 0.27]; } });
  }
  // the left front laps over the right as far as the buttons
  const P = WOOL(85);
  L.push({ nu: 2, nv: 8, seed: 85, under: 2, paint: P, sparse: [[0, 2], [0, 4, 8]], at: (u, v) => { const y = lerp(3.205, 2.958, v); return put(lerp(-0.012 - 0.004 * v, 0.036 + 0.003 * sin(v * 11), u), y, 0.0042 - 0.003 * abs(u - 0.5) + 0.0014 * cos(((y - 3.004) / 0.041) * TAU)); }, turn: false,
    flat: (u, v) => [(u - 0.5) * 0.05, v * 0.25], bones: p => bonesAt(p[1]), edge: u => [smooth(0.9, 1, abs(u * 2 - 1)) * 0.8, 0.2],
    last(t, u, v) { const d = (1 - abs(u * 2 - 1)) * 0.024; t.c = V.mul(t.c, lerp(0.55, 1, t.ao)); t.c = V.lerp(t.c, [0.46, 0.42, 0.36], smooth(0.0035, 0, d) * 0.7); if (abs(d - 0.006) < 0.0009) t.c = (v * 40) % 1 < 0.55 ? [0.34, 0.31, 0.27] : V.mul(t.c, 0.6); } });
  return sheets(L, { contact: true });
}
function buttons(on) {
  const S = [], CLOTH = over(wool({ c: [0.26, 0.24, 0.23], worn: 0.9, seed: 91 }), { fine: (x, y, z, own) => { const q = own(); return 0.0005 * cos(Math.atan2(q[0], q[2]) * 9) * smooth(0.004, 0.009, hypot(q[0], q[2])); } }), YARN = hemp({ r: 0.001, strands: 2, c: [0.3, 0.27, 0.22], seed: 92 });
  BUTTONS.forEach((y, i) => {
    const q = on(0.02, y, 0.004), b = y > 3.1 ? 3 : 2;
    if (i === 1) { for (const a of [0.6, 2.4, 4.4]) S.push(rope([q.p, V.add(q.p, [sin(a) * 0.004, cos(a) * 0.004 - 0.002, 0.005]), V.add(q.p, [sin(a) * 0.007, cos(a) * 0.006 - 0.009, 0.007])], 0.0011, { n: 4, k: 0.0006, paint: YARN, bone: b })); return; } // this one is gone
    let c = q.p, to = q.n;
    if (i === 3) { c = V.add(q.p, [0.006, -0.019, 0.007]); to = V.norm(V.add(q.n, [0.7, -0.5, 0])); S.push(rope([q.p, V.add(q.p, [0.003, -0.006, 0.004]), c], 0.0012, { n: 4, k: 0.0006, paint: YARN, bone: b })); }
    S.push(ball(V.mad(c, to, 0.002), [0.0112, 0.0058, 0.0112], { to, paint: CLOTH, bone: b, k: 0.0006, stiff: true }));
  });
  return make(new Group(S, { k: 0.0006 }), { h: 0.0022, tris: 190, tris2: 28, hue: 0, melt: 0, name: 'buttons' });
}

const PLATE = 3.276;
export const fine = p => (abs(p[0] + 0.008) < 0.05 && abs(p[1] - PLATE) < 0.065 && p[2] > 0.09 ? 1.5 : 1);
export default () => {
  const g = coat(), on = lying(g, 'front');
  // the plate off a coffin, and the ribbon that goes up from it to the pin of the pall
  const q = on(-0.008, PLATE, 0.0115), n = V.norm(V.add(V.mul(q.n, 0.5), [0, -0.03, 0.5]));
  return join(dressed(g), trims(on), buttons(on), band((y, x) => on(-0.004 + x - 0.1 * (3.3 - y) * 0.4, y, 0.0085), 3.57, 3.185), plate(q.p, n));
};
