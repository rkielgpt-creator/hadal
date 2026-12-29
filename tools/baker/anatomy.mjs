// Bodies: hands, arms, legs, feet, torsos, necks and heads laid over any skeleton, as lists of shapes for a Group (sdf.mjs), with the paint of skin.
// Nothing here knows a creature. Give it the points of the skeleton in metres and the bones that move them; proportions follow from the points.
//
//   import { arm, hand, leg, foot, torso, neck, head, planted, skin, nail, bone, tooth, lip, eye, scar } from '../anatomy.mjs';
//   const S = skin({ tone: [0.6, 0.46, 0.38], dead: 0.7, wet: 0.5, veins: 0.8, seed: 3 }), build = { gaunt: 0.7, old: 0.4, skin: S, seed: 3 };
//   const body = new Group([
//     torso({ pelvis: [0, 1, 0], waist: [0, 1.15, 0], chest: [0, 1.38, 0], neck: [0, 1.56, 0], shoulders: [[0.2, 1.5, 0], [-0.2, 1.5, 0]], hips: [[0.1, 0.98, 0], [-0.1, 0.98, 0]],
//             bones: { pelvis: 1, waist: 2, chest: 3, clavicles: [6, 10] }, ...build }),
//     neck({ from: [0, 1.56, -0.01], to: [0, 1.69, -0.005], bones: { neck: 4, head: 5 }, ...build }),
//     head({ at: [0, 1.76, 0.02], size: 0.24, bones: { head: 5, jaw: 60 }, jaw: 0.3, eyes: 'sunken', teeth: true, ...build }),
//     arm({ shoulder: [0.2, 1.5, 0], elbow: [0.24, 1.2, -0.02], wrist: [0.26, 0.94, 0.04], bones: { trunk: 3, upper: 7, fore: 8, hand: 9 }, hand: { pose: 'loose' }, ...build }),
//     leg({ hip: [0.1, 0.98, 0], knee: [0.11, 0.52, 0.02], ankle: [0.11, 0.08, -0.02], bones: { pelvis: 1, thigh: 14, shin: 15 }, ...build }),
//     foot({ ankle: [0.11, 0.08, -0.02], heel: [0.11, 0, -0.07], ball: [0.115, 0, 0.1], toe: [0.12, 0, 0.17], bones: { shin: 15, foot: 16, toes: 17 }, ...build }),
//   ]);
//   make(body, { h: 0.005, tris: 9000, edge: 0.03, hue: 0 }) and then wrap() it: half of what is here is in `fine` and `look`, which only a picture shows.
//
// Every function returns a list of Groups (one for each stretch of limb, so that the baker can prune them) and takes, besides its points:
//   side    +1 for the creature's left (+X), -1 for its right. Left out, the sign of the first point's x decides. It says where the thumb, the big toe and
//           the outside of the limb are, so pass it for limbs that do not hang at the sides of a body (the Hermit's)
//   thick   how thick the limb is, 1 for a person's. Left out, it grows with length ** 0.6, so that a 2 m arm is a heavy arm and not a balloon
//   build   muscle, gaunt (bone and cord show, joints thicker than shafts, a hollow between the forearm bones), fat, swollen (drowned a week), old: each 0..1
//   seed    for the small differences between one limb and the next
//   skin    a paint from skin(). The functions add what belongs in each place themselves: veins, creases, tendons, redness. nails: a paint from nail()
//   k       how softly the whole melts into what came before it in your Group (flesh: 0.02 × thick)
//
// arm({ shoulder, elbow, wrist, fold, palm, bones: { trunk, clavicle, upper, fore, hand }, hand, deltoid, ...build })
//   fold  where the inside of the elbow faces (the biceps side). Left out: towards the hollow of the bend, or +Z for a straight arm
//   palm  where the palm faces at the wrist; the forearm twists from fold to palm as a real one does. Left out: the same as fold
//   hand  { ...what hand() takes } builds the hand on the end of it (to and palm follow the forearm). Left out, the arm ends in a wrist
//   deltoid: false for an arm that grows out of something that has no shoulder
//   arm({ shoulder: [0.3, 1.1, 0.52], elbow: [0.75, 1.7, 1.3], wrist: [0.96, 0.3, 1.66], side: 1, bones: { trunk: 1, upper: 2, fore: 3, hand: 4 }, gaunt: 0.5,
//         hand: planted([0.96, 0.3, 1.66], [0.3, 0, 1], 0.55) })
// hand({ wrist, to, palm, size, bones, pose, curl, spread, grip: { r }, fingers, long, thumb, nails, claws, ...build })
//   to      a point the middle finger's knuckle lies towards · palm: where the palm faces · size: wrist to the end of the middle finger (0.19)
//   bones   one bone, or { hand, thumb: bone or [3], fingers: bone or [bone or [3], ...] from the forefinger out }
//   pose    'loose' | 'flat' | 'claw' | 'fist' | 'plant' (walked on: fingers spread and bent, the weight on the heel of the hand and the finger ends)
//   curl    0..1, or one for each finger: overrides the pose from flat to fist · spread 0..1 · grip: { r } closes it round a bar of that radius
//   fingers how many besides the thumb (4) · long: 1, or one for each finger, stretches them · thumb: false · claws: 0..1 grows the nails to points · nails: false
//   The list it returns has .tips, the ends of the fingers in metres, for whatever they hold or stand on
//   hand({ wrist: [0, 1, 0], to: [0, 0.9, 0], palm: [0, 0, 1], size: 0.19, bones: 9, pose: 'claw', gaunt: 0.6 })
// planted(wrist, towards, size, floor = 0) → { wrist, to, palm, size, pose: 'plant' }: a hand tipped from that wrist until its finger ends stand on the floor.
//   hand({ ...planted([0.5, 0.09, 1], [0, 0, 1], 0.19), bones: 9 }), or as the `hand` of an arm. A wrist 0.45 × size above the floor gives the hand of the Hermit
// leg({ hip, knee, ankle, front, bones: { thigh, shin }, ...build })       front: where the kneecap faces (+Z, or away from the hollow of a bent knee)
// foot({ ankle, heel, ball, toe, bones: { shin, foot, toes }, toes: 5, ...build })   heel and toe are on the ground; toe is the end of the big toe (ball is not read yet) · claws: 0..1
// torso({ pelvis, waist, chest, neck, shoulders: [l, r], hips: [l, r], front, bones: { pelvis, waist, chest, clavicles: [l, r] }, breasts: 0..1, ...build })
//   pelvis, waist, chest and neck are points on the spine's line through the middle of the body; chest is the middle of the ribs. Its width follows the shoulders
// neck({ from, to, front, bones: { neck, head }, ...build })
// head({ at, face, up, size, bones: { head, jaw }, jaw: 0..1 open, eyes: 'closed' | 'open' | 'empty' | 'sewn' | 'sunken', ears, teeth, ...build })
//   teeth: true, or a paint from tooth() · lips: a paint from lip() · eye: a paint from eye() · ears: false · bones may be one bone
//   at: the middle of the skull · face: where it looks (+Z) · size: chin to crown (0.23). The neck's `to` belongs 0.3 × size below `at` and 0.1 × size behind it
//
// Paints. skin({ tone, dead, wet, blue, red, veins, wrinkles, dirt, pruned, seed }): tone as seen, dead 0..1 drains it to wax and grey-green and lets the
//   blood sink (livid below), blue chills it, red is the blood at knuckles and creases, pruned wrinkles the finger ends of whoever lay in water.
//   LIVING, DROWNED, BLOODLESS, BRUISED and WAXEN are ready-made sets of these: skin({ ...DROWNED, seed: 2 }).
//   nail({ c, dirt }), bone(), tooth({ rot }), lip({ c }), eye({ iris, blind }), scar({ fresh }). mark(paint, lines) adds lines of your own: see below
import { V, Group, ball, bar, box, clamp, cut, fbm, field, hash, lerp, limb, noise, ridge, rope, smooth } from './sdf.mjs';
const { sin, cos, abs, max, min, sqrt, atan2, PI } = Math, D = PI / 180;

// ───── small tools
const orth = (v, y) => V.norm(V.sub(v, V.mul(y, V.dot(v, y))));
const turn = (v, ax, a) => V.add(V.add(V.mul(v, cos(a)), V.mul(V.cross(ax, v), sin(a))), V.mul(ax, V.dot(ax, v) * (1 - cos(a))));
const at = (o, F, x, y, z) => [o[0] + F[0][0] * x + F[1][0] * y + F[2][0] * z, o[1] + F[0][1] * x + F[1][1] * y + F[2][1] * z, o[2] + F[0][2] * x + F[1][2] * y + F[2][2] * z];
const rnd = (seed, i) => hash(seed | 0, i, 7, 91) - 0.5;
const safe = (v, y, alt) => (V.len(V.sub(v, V.mul(y, V.dot(v, y)))) > 0.05 ? orth(v, y) : orth(alt, y));
// what the build does to flesh, muscle and bone
function shape(o) {
  const { muscle = 0.3, gaunt = 0, fat = 0, swollen = 0, old = 0 } = o;
  return {
    m: max(0.35, 1 + 0.45 * (muscle - 0.3) - 0.5 * gaunt - 0.15 * old + 0.08 * swollen), // bellies of muscle
    f: max(0.6, 1 - 0.24 * gaunt + 0.4 * fat + 0.3 * swollen - 0.05 * old), // the flesh round the bone
    b: max(0.3, 1 + 0.5 * gaunt + 0.15 * old - 0.5 * fat - 0.45 * swollen), // how far bone stands out
    soft: max(0.4, 1 + 0.9 * fat + 1.1 * swollen - 0.3 * gaunt - 0.45 * (muscle - 0.3)), // how far things melt together
    gaunt, fat, swollen, old, muscle,
  };
}
const sideOf = (o, p) => o.side || (p[0] < 0 ? -1 : 1);

// ───── paint
export const LIVING = { tone: [0.6, 0.47, 0.4], red: 0.5, veins: 0.4 };
export const DROWNED = { tone: [0.56, 0.52, 0.45], dead: 0.75, wet: 0.8, blue: 0.35, red: 0.25, veins: 0.7, pruned: 1 };
export const BLOODLESS = { tone: [0.7, 0.66, 0.6], dead: 0.5, blue: 0.15, red: 0.05, veins: 0.9 };
export const BRUISED = { tone: [0.58, 0.44, 0.38], red: 0.9, blue: 0.5, veins: 0.6, bruise: 0.8 };
export const WAXEN = { tone: [0.72, 0.64, 0.46], dead: 0.9, wet: 0.3, red: 0, veins: 0.2, wax: 1 };
export function skin(o = {}) {
  const { tone = [0.62, 0.46, 0.38], dead = 0, wet = 0, blue = 0, red = 0.5, veins = 0.5, wrinkles = 0.3, dirt = 0, pruned = 0, bruise = 0, wax = 0, seed = 1 } = o;
  const grey = (tone[0] + tone[1] + tone[2]) / 3, pale = [lerp(tone[0], grey * 0.97, dead * 0.8), lerp(tone[1], grey * 1.04, dead * 0.8), lerp(tone[2], grey * 0.98, dead * 0.8)];
  const c = [pale[0] * (1 - 0.1 * blue), pale[1] * (1 - 0.02 * blue), pale[2] * (1 + 0.1 * blue)], blood = [1.06, 0.8, 0.78], livid = [0.6, 0.5, 0.72], filth = [0.1, 0.09, 0.06];
  return {
    c, rough: lerp(0.56, 0.3, wet), soft: 0.6, lay: 7, scl: 16,
    is: { tone, dead, wet, blue, red, veins, wrinkles, dirt, pruned, seed },
    // the net of fine lines that all skin has, deeper with age
    fine: (x, y, z) => wrinkles * 0.00012 * ridge(x * 150, y * 150, z * 150, 2, seed) - wax * 0.0003 * noise(x * 30, y * 30, z * 30, seed),
    look(t) {
      const p = t.p, n = noise(p[0] * 11, p[1] * 11, p[2] * 11, seed + 3), up = max(0, t.form), down = max(0, -t.edge);
      // blood near the surface where skin is stretched over bone, and in the folds
      const r = red * (0.4 * up + 0.25 * down + 0.08 * n);
      const k = 1 + 0.1 * n - 0.3 * down;
      for (let i = 0; i < 3; i++) t.c[i] *= k * lerp(1, blood[i], clamp(r));
      // where a body has lain, the blood sinks and stains it
      const low = dead * smooth(0.25, -0.75, t.n[1] + 0.5 * n) * 0.55 + bruise * smooth(0.25, 0.6, noise(p[0] * 5, p[1] * 5, p[2] * 5, seed + 9)) * 0.7;
      if (low > 0) for (let i = 0; i < 3; i++) t.c[i] *= lerp(1, livid[i], low);
      if (dirt > 0) {
        const g = clamp(dirt * (down * 1.6 + 0.35 + 0.5 * noise(p[0] * 40, p[1] * 40, p[2] * 40, seed + 5)) - 0.25);
        for (let i = 0; i < 3; i++) t.c[i] = lerp(t.c[i], filth[i], g);
        t.rough = lerp(t.rough, 0.85, g);
      }
      // water lies in the hollows and oil on the heights
      t.rough = clamp(t.rough - wet * 0.14 * down - 0.07 * up + 0.1 * n * (1 - wet), 0.14, 1);
    },
  };
}
export const nail = (o = {}) => ({
  c: o.c || [0.66, 0.6, 0.5], rough: 0.32, lay: 27, scl: 9,
  fine: (x, y, z, own) => 0.00012 * sin(own()[0] * 260),
  look(t, x, y, z, own) {
    // the pale free edge, and dirt under it
    const e = smooth(0.2, 0.9, own()[1] * 60 + 0.5), d = o.dirt || 0;
    for (let i = 0; i < 3; i++) t.c[i] *= lerp(1, d > 0 ? 0.35 : 1.18, e * (d > 0 ? d : 1)) * (1 + 0.25 * min(0, t.edge));
  },
});
export const bone = (o = {}) => ({
  c: o.c || [0.66, 0.6, 0.47], rough: 0.62, lay: 2, scl: 8,
  fine: (x, y, z) => 0.0004 * fbm(x * 140, y * 140, z * 140, 2, 4),
  look(t) {
    const k = 1 + 0.5 * min(0, t.edge) + 0.12 * noise(t.p[0] * 30, t.p[1] * 30, t.p[2] * 30, 6);
    t.c = [t.c[0] * k, t.c[1] * k * 0.98, t.c[2] * k * 0.92];
  },
});
export const tooth = (o = {}) => ({
  c: o.c || [0.7, 0.64, 0.5], rough: 0.28, lay: 27, scl: 10,
  look(t) {
    const r = (o.rot || 0) * smooth(-0.1, 0.5, noise(t.p[0] * 160, t.p[1] * 160, t.p[2] * 160, 8)), k = 1 + 0.6 * min(0, t.edge);
    t.c = [lerp(t.c[0] * k, 0.14, r), lerp(t.c[1] * k, 0.1, r), lerp(t.c[2] * k, 0.05, r)];
  },
});
export const lip = (o = {}) => ({
  c: o.c || [0.42, 0.25, 0.25], rough: 0.36, soft: 0.6, lay: 7, scl: 9,
  fine: (x, y, z) => 0.0004 * sin(x * 900 + 3 * noise(x * 60, y * 60, z * 60, 3)),
  look(t) {
    const k = 1 + 0.5 * min(0, t.edge);
    for (let i = 0; i < 3; i++) t.c[i] *= k;
  },
});
// an eyeball: own() of the ball it is on gives the way out of the head as z
export const eye = (o = {}) => ({
  c: [0.74, 0.7, 0.62], rough: 0.16, lay: 33, scl: 6,
  look(t, x, y, z, own) {
    const q = own(), r = Math.hypot(q[0], q[1]) / (o.r || 0.012), iris = o.iris || [0.2, 0.26, 0.2], f = q[2] > 0 ? smooth(0.5, 0.42, r) : 0, pupil = q[2] > 0 ? smooth(0.2, 0.15, r) : 0, b = o.blind || 0;
    for (let i = 0; i < 3; i++) t.c[i] = lerp(lerp(t.c[i] * (1 - 0.25 * smooth(0.6, 1, r)), lerp(iris[i] * (0.6 + 0.6 * r), 0.6, b), f), lerp(0.015, 0.5, b), pupil);
    t.c[0] *= 1 + 0.2 * smooth(0.6, 1.1, r); // blood in the corners
  },
});
export const scar = (o = {}) => ({
  c: o.fresh ? [0.5, 0.2, 0.18] : [0.66, 0.56, 0.52], rough: 0.4, soft: 0.5, lay: o.fresh ? 15 : 7, scl: 9,
  fine: (x, y, z) => 0.0006 * ridge(x * 200, y * 200, z * 200, 2, 2),
});

// Lines drawn on a paint, in the metres the shapes were written in: [{ p: [points], n: the way out of the skin there, w: half width, h: metres raised (creases < 0),
// c: [r, g, b] the colour is multiplied by, or nothing }]. A line reaches 3 cm into and out of the skin along n, so that it need not lie on it exactly
export function mark(paint, lines) {
  const S = [];
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const l of lines) {
    if (!l || !(abs(l.h) > 0 || l.c)) continue;
    for (let i = 0; i + 1 < l.p.length; i++) {
      const a = l.p[i], b = l.p[i + 1], n = V.norm(l.n), ab = V.sub(b, a), e = V.sub(ab, V.mul(n, V.dot(ab, n)));
      S.push({ a, e, n, il: 1 / (V.dot(e, e) || 1e-9), w: l.w, h: l.h || 0, c: l.c, deep: l.deep || 0.03 });
      for (const q of [a, b]) for (let k = 0; k < 3; k++) {
        lo[k] = min(lo[k], q[k] - l.w - 0.03);
        hi[k] = max(hi[k], q[k] + l.w + 0.03);
      }
    }
  }
  if (!S.length) return paint;
  const each = (x, y, z, f) => {
    if (x < lo[0] || x > hi[0] || y < lo[1] || y > hi[1] || z < lo[2] || z > hi[2]) return;
    for (const s of S) {
      let px = x - s.a[0], py = y - s.a[1], pz = z - s.a[2];
      const d = px * s.n[0] + py * s.n[1] + pz * s.n[2];
      if (d > s.deep || d < -s.deep * 0.3) continue;
      px -= s.n[0] * d;
      py -= s.n[1] * d;
      pz -= s.n[2] * d;
      const u = clamp((px * s.e[0] + py * s.e[1] + pz * s.e[2]) * s.il), q = ((px - s.e[0] * u) ** 2 + (py - s.e[1] * u) ** 2 + (pz - s.e[2] * u) ** 2) / (s.w * s.w);
      if (q < 1) f(s, (1 - q) * (1 - q));
    }
  };
  return {
    ...paint,
    fine(x, y, z, own) {
      let h = paint.fine ? paint.fine(x, y, z, own) : 0;
      each(x, y, z, (s, k) => (h += s.h * k));
      return h;
    },
    look(t, x, y, z, own) {
      if (paint.look) paint.look(t, x, y, z, own);
      each(x, y, z, (s, k) => {
        if (s.c) for (let i = 0; i < 3; i++) t.c[i] *= lerp(1, s.c[i], k);
      });
    },
  };
}
const VEIN = [0.87, 0.94, 1], CREASE = [0.87, 0.78, 0.76], FLUSH = [1.03, 0.94, 0.93];
// a line that wanders as a vein does
const wander = (pts, side, amp, seed) => {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) for (let j = 0; j < 3; j++) out.push(V.mad(V.lerp(pts[i], pts[i + 1], j / 3), side, i + j ? amp * 2 * rnd(seed, i * 3 + j) : 0));
  out.push(pts[pts.length - 1]);
  return out;
};
const paints = o => {
  const S = o.skin || skin({ seed: o.seed || 1 }), is = S.is || { veins: 0.5, wrinkles: 0.3, pruned: 0, red: 0.5 };
  return { S, is, N: o.nails || nail() };
};

// ───── the hand
const POSE = {
  flat: { f: [2, 5, 3], more: 1, gap: 6, th: [30, 8, 6] },
  loose: { f: [16, 30, 16], more: 6, gap: 5, th: [34, 16, 22] },
  claw: { f: [-20, 76, 52], more: 2, gap: 15, th: [58, 12, 50] },
  fist: { f: [84, 100, 66], more: 0, gap: 0, th: [8, 40, 62] },
  plant: { f: [-34, 60, 32], more: -2, gap: 16, th: [62, -6, 26] },
};
// a hand that stands on the floor: from a wrist where the skeleton has it, the fingers towards `towards`, tipped until the finger ends reach the
// floor (y = floor). Too high a wrist for the size of the hand leaves it hanging straight down
export function planted(wrist, towards, size = 0.19, floor = 0) {
  const f = V.norm([towards[0], 0, towards[2]]), aim = a => ({ wrist, to: [wrist[0] + f[0] * cos(a), wrist[1] - sin(a), wrist[2] + f[2] * cos(a)], palm: [-f[0] * sin(a), -cos(a), -f[2] * sin(a)], size, pose: 'plant' });
  const low = a => min(...hand({ ...aim(a), nails: false }).tips.map(p => p[1])) - 0.045 * size - floor;
  let lo = -0.3, hi = 1.5;
  if (low(hi) > 0) return aim(hi);
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (low(mid) > 0) lo = mid;
    else hi = mid;
  }
  return aim((lo + hi) / 2);
}
export function hand(o) {
  const { wrist, size = 0.19, pose = 'loose', fingers = 4, claws = 0 } = o, B = shape(o), { S, is, N } = paints(o), s = size / 0.19, seed = o.seed || 1;
  const side = sideOf(o, wrist), Y = V.norm(V.sub(o.to || V.add(wrist, [0, -1, 0]), wrist)), Z = safe(o.palm || [0, 0, 1], Y, [1, 0, 0]), X = V.mul(V.cross(Z, Y), side), F = [X, Y, Z];
  const P = (x, y, z) => at(wrist, F, x * size, y * size, z * size), hb = typeof o.bones === 'object' && o.bones ? o.bones : { hand: o.bones }, HB = hb.hand;
  const chain = b => (b === undefined ? [HB, HB, HB] : Array.isArray(b) ? [b[0], b[min(1, b.length - 1)], b[b.length - 1]] : [b, b, b]);
  const Q = { ...(POSE[pose] || POSE.loose) }, fat = B.f * (1 + 0.25 * B.swollen), kn = 0.75 + 0.35 * B.b, k = 0.006 * s * B.soft;
  if (o.grip) {
    const g = clamp(1.15 - (o.grip.r / size) * 2.6, 0.35, 1);
    Object.assign(Q, { f: [70 * g, 92 * g, 58 * g], more: 0, gap: 1, th: [40, 30 * g, 48 * g] });
  }
  const lines = [], out = [], palm = [], back = V.mul(Z, -1);
  // the heel of the hand, the palm and its two pads
  const wr = [0.14 * fat, 0.096 * fat];
  palm.push(limb(P(0, -0.1, -0.005), P(0, 0.16, -0.005), [[0, wr[0], wr[1]], [0.5, wr[0] * 0.98, wr[1]], [1, 0.19, 0.085 * fat]].map(q => [q[0], q[1] * size, q[2] * size]), { side: X, paint: S, bone: HB, k }));
  palm.push(ball(P(0.012, 0.3, 0), [0.205 * size, 0.24 * size, 0.062 * fat * size], { F, paint: S, bone: HB, k: 0.02 * s }));
  palm.push(ball(P(0.105, 0.17, 0.045), [0.085 * size * fat, 0.15 * size, 0.06 * size * fat], { F: [orth(V.add(X, V.mul(Y, -0.5)), Z), orth(V.add(Y, V.mul(X, 0.5)), Z), Z], paint: S, bone: HB, k: 0.016 * s }));
  palm.push(ball(P(-0.135, 0.2, 0.03), [0.062 * size * fat, 0.17 * size, 0.055 * size * fat], { F, paint: S, bone: HB, k: 0.016 * s }));
  palm.push(ball(P(0, 0.44, 0.036), [0.19 * size, 0.05 * size, 0.035 * size * fat], { F, paint: S, bone: HB, k: 0.014 * s }));
  // the knob of the ulna and the two tendons of the wrist
  palm.push(ball(P(-0.125, -0.02, -0.07), 0.042 * size * kn, { paint: S, bone: HB, k: 0.012 * s }));
  // the fingers
  const n = max(1, fingers), spread = o.spread === undefined ? Q.gap : o.spread * 22, tips = [];
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) : 0.4, x = lerp(0.152, -0.158, u) * min(1.4, 0.7 + n * 0.075), dx = x - 0.045, long = Array.isArray(o.long) ? o.long[i] ?? 1 : o.long || 1;
    const L = (0.49 - 3.3 * dx * dx / (1 + (n - 4) * 0.2)) * long, r = (0.045 - 0.028 * abs(dx)) * (n > 4 ? 0.9 : 1), base = P(x, 0.535 - 2.6 * dx * dx, -0.012), bones = chain(Array.isArray(hb.fingers) ? hb.fingers[i] : hb.fingers);
    const a0 = (dx / 0.105) * spread * D + rnd(seed, i) * 0.05, d0 = V.norm(V.add(V.mul(Y, cos(a0)), V.mul(X, sin(a0)))), fx = V.cross(d0, Z);
    let fl = Q.f.map((a, j) => (a + Q.more * i * (j < 2 ? 1 : 0.5)) * D);
    if (o.curl !== undefined) {
      const c = Array.isArray(o.curl) ? o.curl[i] ?? 0 : o.curl;
      fl = POSE.flat.f.map((a, j) => lerp(a, POSE.fist.f[j], c) * D);
    }
    const G = [], len = [0.46, 0.29, 0.25].map(q => q * L * size), R = [1.06, 0.95, 0.85, 0.72].map(q => q * r * size * (0.9 + 0.1 * fat));
    let p = base, th = 0;
    const J = [], own = [];
    for (let j = 0; j < 3; j++) {
      th += fl[j];
      const d = V.add(V.mul(d0, cos(th)), V.mul(Z, sin(th))), dor = V.sub(V.mul(d0, sin(th)), V.mul(Z, cos(th))), q = V.mad(p, d, len[j]);
      J.push({ p, q, d, dor, r0: R[j], r1: R[j + 1] });
      p = q;
    }
    // creases across the inside of each joint, folds over the back of them, and the wrinkled ends of the drowned
    for (let j = 0; j < 3; j++) {
      const { p, d, dor, r0 } = J[j], inn = V.mul(dor, -1), across = (c, w, h, col, nn) => own.push({ p: [V.mad(c, fx, r0 * 1.2), V.mad(c, fx, -r0 * 1.2)], n: nn, w, h, c: col, deep: r0 * 1.3 });
      across(V.mad(p, d, j ? 0 : r0 * 0.5), 0.0011 * s, -0.0007 * s, CREASE, inn);
      if (j) across(V.mad(p, d, 0.0035 * s), 0.0008 * s, -0.0004 * s, CREASE, inn);
      if (j) for (const e of [-0.42, 0, 0.42]) across(V.mad(p, d, e * r0 * (j > 1 ? 0.7 : 1)), 0.0009 * s, -0.00022 * s * (1 + is.wrinkles), CREASE, V.norm(V.add(J[j - 1].dor, dor)));
    }
    const prune = is.pruned, tip = J[2].q, FP = { ...mark(S, own) };
    if (prune > 0) {
      const base_ = FP.fine, c = V.mad(tip, J[2].d, -R[3] * 0.4), dd = J[2].d;
      FP.fine = (x, y, z, o2) => {
        const e = [x - c[0], y - c[1], z - c[2]], l = V.len(e);
        return base_(x, y, z, o2) + (l < R[3] * 2.2 && V.dot(e, J[2].dor) < R[3] * 0.2 ? prune * 0.00045 * s * sin(V.dot(e, dd) * 2400 / s + 5 * noise(x * 300 / s, y * 300 / s, z * 300 / s, seed)) : 0);
      };
    }
    for (let j = 0; j < 3; j++) {
      const { p, q, dor, r0, r1 } = J[j], bn = bones[j];
      G.push(limb(p, q, [[0, r0 * 1.04, r0 * 0.92], [0.5, (r0 + r1) * 0.5 * (0.97 - 0.12 * B.gaunt), (r0 + r1) * 0.45], [1, r1 * 1.03, r1 * 0.9]], { side: fx, paint: FP, bone: bn, k: 0.003 * s }));
      // knuckles: thicker than the shafts, most of all on the starved
      if (j) G.push(ball(V.mad(p, dor, r0 * 0.2), [r0 * (0.9 + 0.12 * kn), r0 * 1.1, r0 * (0.8 + 0.1 * kn)], { F: [fx, J[j].d, dor], paint: FP, bone: bn, k: 0.004 * s }));
    }
    const last = J[2], bn = bones[2];
    G.push(ball(V.mad(V.mad(tip, last.d, -R[3] * 0.5), last.dor, -R[3] * 0.22), [R[3] * 0.94, R[3] * 1.1, R[3] * 0.8], { F: [fx, last.d, last.dor], paint: FP, bone: bn, k: 0.004 * s }));
    // the nail lies in its bed, a little proud of it; a claw grows on past the end
    const nl = R[3] * (0.95 + 2.6 * claws), nc = V.mad(V.mad(tip, last.d, -R[3] * 0.55 + nl * 0.5 - R[3] * 0.4), last.dor, R[3] * (0.66 - 0.5 * claws));
    if (o.nails !== false) G.push(claws > 0.05
      ? limb(V.mad(nc, last.d, -nl * 0.6), V.mad(V.mad(nc, last.d, nl * 0.75), last.dor, -nl * 0.3 * claws), [[0, R[3] * 0.7, R[3] * 0.3], [0.6, R[3] * 0.6, R[3] * 0.36], [1, R[3] * 0.12, R[3] * 0.1]], { side: fx, paint: N, bone: bn, k: 0.0012, stiff: true })
      : box(nc, [R[3] * 0.74, nl * 0.62, R[3] * 0.16], R[3] * 0.15, { F: [fx, last.d, last.dor], paint: N, bone: bn, k: 0.0012, stiff: true }));
    out.push(new Group(G, { k: 0.008 * s * B.soft }));
    tips.push(tip);
    // on the back of the hand: the knuckle, the bone behind it and the cord over it
    const mc = P(x * 0.34, 0.02, -0.055), kc = V.mad(base, back, r * size * 0.3);
    palm.push(bar(P(x * 0.5, 0.1, -0.03), V.mad(base, back, r * size * 0.05), 0.05 * size, r * size * 0.98, { paint: S, bone: HB, k: 0.012 * s * B.soft }));
    palm.push(ball(kc, r * size * 1.05 * kn, { paint: S, bone: HB, k: 0.008 * s }));
    lines.push({ p: [mc, V.lerp(mc, kc, 0.5), V.mad(kc, Y, -0.01 * s)], n: back, w: 0.0034 * s, h: 0.0006 * s * (0.5 + B.b), c: [1.06, 1.04, 1.02] });
    // the web to the next finger
    if (i) palm.push(ball(V.mad(V.lerp(base, out.web, 0.5), Y, 0.045 * size), [0.04 * size, 0.05 * size, 0.022 * size], { F, paint: S, bone: HB, k: 0.008 * s }));
    out.web = base;
  }
  delete out.web;
  // the thumb: its ball is half the palm, and it turns across the others
  if (o.thumb !== false) {
    const T = Q.th, bones = chain(hb.thumb), G = [], r = 0.057 * size * (0.9 + 0.1 * fat), a = T[0] * D;
    let d = V.norm(V.add(V.add(V.mul(Y, cos(a)), V.mul(X, sin(a) * 0.9)), V.mul(Z, 0.28 + (pose === 'fist' || o.grip ? 0.5 : 0)))), fz = safe(V.add(V.mul(Z, 0.75), V.mul(X, -0.65)), d, Y), fx = V.cross(d, fz);
    let p = P(0.085, 0.07, 0.03);
    const len = [0.245, 0.18, 0.165].map(q => q * size), R = [1.12, 0.98, 0.88, 0.76].map(q => q * r), own = [];
    for (let j = 0; j < 3; j++) {
      if (j) d = V.add(V.mul(d, cos(T[j] * D)), V.mul(fz, sin(T[j] * D))), fz = V.cross(fx, d);
      const q = V.mad(p, d, len[j]), dor = V.mul(fz, -1), bn = j ? bones[j] : HB;
      if (j) {
        G.push(limb(p, q, [[0, R[j] * 1.03, R[j] * 0.9], [0.5, (R[j] + R[j + 1]) * 0.47, (R[j] + R[j + 1]) * 0.42], [1, R[j + 1], R[j + 1] * 0.88]], { side: fx, paint: mark(S, own), bone: bn, k: 0.003 * s }));
        G.push(ball(V.mad(p, dor, R[j] * 0.18), [R[j] * 1.02 * kn, R[j] * 0.9, R[j] * 0.88 * kn], { F: [fx, d, dor], paint: S, bone: bn, k: 0.004 * s }));
        own.push({ p: [V.mad(p, fx, R[j] * 1.2), V.mad(p, fx, -R[j] * 1.2)], n: fz, w: 0.0012 * s, h: -0.0007 * s, c: CREASE, deep: R[j] * 1.3 });
        for (const e of [-0.4, 0, 0.4]) own.push({ p: [V.mad(V.mad(p, d, e * R[j]), fx, R[j] * 1.2), V.mad(V.mad(p, d, e * R[j]), fx, -R[j] * 1.2)], n: dor, w: 0.0009 * s, h: -0.00025 * s, c: CREASE, deep: R[j] * 1.3 });
      } else palm.push(limb(p, q, [[0, R[0] * 1.5, R[0] * 1.2], [0.5, R[0] * 1.3 * (0.8 + 0.2 * B.m), R[0] * 1.1], [1, R[1] * 1.05, R[1] * 0.95]], { side: fx, paint: S, bone: [[HB, 0], [HB, 0.6], [bones[1], 1]], k: 0.014 * s }));
      if (j === 2) {
        G.push(ball(V.mad(V.mad(q, d, -R[3] * 0.5), dor, -R[3] * 0.2), [R[3] * 1.04, R[3] * 1.1, R[3] * 0.84], { F: [fx, d, dor], paint: S, bone: bn, k: 0.004 * s }));
        const nl = R[3] * (0.95 + 2.6 * claws), nc = V.mad(V.mad(q, d, -R[3] * 0.95 + nl * 0.5), dor, R[3] * (0.68 - 0.5 * claws));
        if (o.nails !== false) G.push(claws > 0.05
          ? limb(V.mad(nc, d, -nl * 0.6), V.mad(V.mad(nc, d, nl * 0.75), dor, -nl * 0.3 * claws), [[0, R[3] * 0.7, R[3] * 0.3], [0.6, R[3] * 0.6, R[3] * 0.36], [1, R[3] * 0.12, R[3] * 0.1]], { side: fx, paint: N, bone: bn, k: 0.0012, stiff: true })
          : box(nc, [R[3] * 0.76, nl * 0.62, R[3] * 0.16], R[3] * 0.15, { F: [fx, d, dor], paint: N, bone: bn, k: 0.0012, stiff: true }));
      }
      p = q;
    }
    out.push(new Group(G, { k: 0.009 * s * B.soft }));
    // the web between thumb and forefinger
    palm.push(ball(P(0.15, 0.3, 0.012), [0.05 * size, 0.09 * size, 0.022 * size], { F, paint: S, bone: HB, k: 0.012 * s }));
  }
  // veins over the back of the hand, the three lines of the palm, the rings of the wrist
  const v = is.veins * (0.5 + 0.5 * B.b), vw = 0.0022 * s, vh = 0.00075 * s * v;
  if (v > 0.05) {
    lines.push({ p: wander([P(-0.1, -0.06, -0.09), P(-0.07, 0.16, -0.075), P(-0.015, 0.34, -0.07), P(0.0, 0.47, -0.06)], X, 0.006 * s, seed), n: back, w: vw, h: vh, c: VEIN });
    lines.push({ p: wander([P(0.09, -0.05, -0.09), P(0.05, 0.15, -0.075), P(-0.015, 0.34, -0.07)], X, 0.006 * s, seed + 1), n: back, w: vw, h: vh, c: VEIN });
    lines.push({ p: wander([P(-0.07, 0.16, -0.075), P(-0.11, 0.32, -0.06), P(-0.105, 0.44, -0.05)], X, 0.005 * s, seed + 2), n: back, w: vw * 0.8, h: vh * 0.8, c: VEIN });
    lines.push({ p: wander([P(0.05, 0.15, -0.075), P(0.1, 0.33, -0.06)], X, 0.005 * s, seed + 3), n: back, w: vw * 0.8, h: vh * 0.8, c: VEIN });
  }
  const pl = (pts, h = -0.0008) => lines.push({ p: pts.map(q => P(...q)), n: Z, w: 0.0011 * s, h: h * s, c: CREASE, deep: 0.022 * s });
  pl([[0.17, 0.4, 0.04], [0.06, 0.37, 0.05], [-0.06, 0.4, 0.05], [-0.17, 0.44, 0.04]]);
  pl([[0.18, 0.34, 0.04], [0.06, 0.3, 0.05], [-0.07, 0.26, 0.05], [-0.16, 0.2, 0.04]]);
  pl([[0.15, 0.33, 0.04], [0.04, 0.26, 0.05], [0.0, 0.13, 0.05], [0.02, 0.0, 0.05]]);
  for (const y of [-0.035, -0.012, 0.012]) pl([[0.15, y, 0.07], [0, y - 0.006, 0.09], [-0.15, y, 0.07]], -0.0006);
  for (const y of [-0.03, 0]) lines.push({ p: [P(0.14, y, -0.08), P(0, y + 0.006, -0.09), P(-0.14, y, -0.08)], n: back, w: 0.0012 * s, h: -0.0004 * s * (1 + is.wrinkles), c: CREASE, deep: 0.02 * s });
  const HP = mark(S, lines);
  for (const q of palm) q.paint = HP;
  out.unshift(new Group(palm, { k: o.k === undefined ? 0.012 * s * B.soft : o.k }));
  out.tips = tips;
  return out;
}

// ───── the arm
export function arm(o) {
  const { shoulder: Sh, elbow: E, wrist: W, bones = {} } = o, B = shape(o), { S, is } = paints(o), side = sideOf(o, Sh), seed = o.seed || 1;
  const Lu = V.len(V.sub(E, Sh)), Lf = V.len(V.sub(W, E)), u = o.thick || ((Lu + Lf) / 0.56) ** 0.6, Yu = V.norm(V.sub(E, Sh)), Yf = V.norm(V.sub(W, E));
  const hollow = V.sub(V.lerp(Sh, W, 0.5), E), Zu = safe(o.fold || (V.len(hollow) > 0.06 * (Lu + Lf) ? hollow : [0, 0, 1]), Yu, [1, 0, 0]), Xu = V.mul(V.cross(Zu, Yu), side);
  // the forearm hangs on the hinge of the elbow, and turns between there and the wrist
  const X0 = safe(Xu, Yf, Zu), Z0 = V.mul(V.cross(Yf, X0), side), Zw = safe(o.palm || Z0, Yf, Z0), Xw = V.mul(V.cross(Zw, Yf), side), twist = atan2(V.dot(V.cross(X0, Xw), Yf), V.dot(X0, Xw));
  const fr = t => [turn(X0, Yf, twist * t), Yf, turn(Z0, Yf, twist * t)], fp = (t, x, z) => at(V.lerp(E, W, t), fr(smooth(0.1, 0.9, t)), x * u, 0, z * u), up = (t, x, z) => at(V.mad(Sh, Yu, t * Lu), [Xu, Yu, Zu], x * u, 0, z * u);
  const bu = bones.upper, bf = bones.fore === undefined ? bu : bones.fore, bt = bones.clavicle === undefined ? (bones.trunk === undefined ? bu : bones.trunk) : bones.clavicle, FU = [Xu, Yu, Zu];
  const m = B.m, mu = 1 + (m - 1) * 0.65, f = B.f, kn = 0.7 + 0.4 * B.b, k = 0.02 * u * B.soft, U = [], Fo = [], lu = [], lf = [];
  // upper arm: the bone in its flesh, then what lies on it
  U.push(limb(Sh, E, [[0, 0.04 * f * u, 0.042 * f * u], [0.5, 0.034 * f * u, 0.036 * f * u], [0.85, 0.033 * f * u, 0.032 * f * u], [1, 0.035 * u, 0.03 * u]], { side: Xu, paint: S, bone: [[bu, 0], [bu, 0.82], [bf, 1.12]], k }));
  if (o.deltoid !== false) {
    // the deltoid in three parts that meet in a point halfway down the outside of the arm
    const dl = min(0.5 * Lu, 0.19 * u), tip = up(0.02, 0.03, 0);
    for (const [x, z, w] of [[0.034, 0, 1.08], [0.012, 0.034, 0.94], [0.008, -0.036, 0.96]]) {
      const c = V.mad(V.lerp(up(0, x * 1.1, z * 1.1), tip, 0.1), Yu, dl * 0.4), ax = V.norm(V.sub(V.mad(up(0, 0.036, 0), Yu, dl), up(0, x, z)));
      U.push(ball(c, [0.035 * u * w * (0.6 + 0.4 * mu), dl * 0.6, 0.032 * u * w * (0.6 + 0.4 * mu)], { to: ax, side: Xu, paint: S, bone: bu, k: 0.015 * u * B.soft }));
    }
    U.push(ball(up(-0.02, 0.012, 0), 0.054 * u * (0.5 + 0.5 * f), { paint: S, bone: bu, k: 0.03 * u }));
    U.push(ball(up(0, 0.03, 0.004), 0.022 * u * kn, { paint: S, bone: bt, k: 0.02 * u }));
  }
  // biceps and its cord into the crook; triceps and the flat plate above the elbow
  U.push(ball(up(0.5, -0.004, 0.02 + 0.01 * mu), [0.029 * u * mu, 0.31 * Lu, 0.031 * u * mu], { F: FU, paint: S, bone: bu, k: 0.014 * u * B.soft }));
  U.push(bar(up(0.74, -0.002, 0.03), fp(0.1, 0.004, 0.02), 0.012 * u, 0.008 * u, { paint: S, bone: [[bu, 0], [bf, 1]], k: 0.014 * u }));
  U.push(ball(up(0.38, 0.004, -0.018 - 0.012 * mu), [0.034 * u * mu, 0.31 * Lu, 0.031 * u * mu], { F: FU, paint: S, bone: bu, k: 0.015 * u * B.soft }));
  U.push(ball(up(0.3, 0.03, -0.022), [0.022 * u * m, 0.17 * Lu, 0.024 * u * m], { F: FU, paint: S, bone: bu, k: 0.012 * u * B.soft }));
  U.push(box(up(0.8, 0, -0.03), [0.021 * u, 0.17 * Lu, 0.009 * u], 0.007 * u, { F: FU, paint: S, bone: bu, k: 0.012 * u }));
  // the elbow's three points: both ends of the hinge on the upper arm, the hook of the ulna on the forearm, so that it keeps its point when bent
  U.push(ball(up(1, -0.034, -0.004), 0.015 * u * kn, { paint: S, bone: bu, k: 0.02 * u }));
  U.push(ball(up(1, 0.031, -0.002), 0.013 * u * kn, { paint: S, bone: bu, k: 0.02 * u }));
  Fo.push(limb(E, W, [[0, 0.036 * u * f, 0.034 * u * f], [0.22, 0.04 * u * f, 0.036 * u * f], [0.7, 0.033 * u * (0.5 + 0.5 * f), 0.025 * u * f], [1, 0.031 * u, 0.021 * u]], { side: Xw, paint: S, bone: [[bu, -0.12], [bf, 0.14], [bf, 1]], k }));
  Fo.push(bar(V.mad(fp(0, 0, -0.03), Yu, -0.012 * u), fp(0.1, -0.008, -0.026), 0.0165 * u * kn, 0.012 * u, { paint: S, bone: bf, k: 0.014 * u }));
  // the two bones, which the starved show with a hollow between them, and the knob of the ulna at the wrist
  Fo.push(bar(fp(0.08, -0.014, -0.024), fp(1, -0.02, -0.006), 0.012 * u * kn, 0.01 * u * kn, { paint: S, bone: bf, k: 0.012 * u }));
  Fo.push(bar(fp(0.3, 0.02, -0.006), fp(1, 0.021, 0), 0.01 * u * kn, 0.012 * u * kn, { paint: S, bone: bf, k: 0.012 * u }));
  Fo.push(ball(fp(0.965, -0.023, -0.013), 0.0125 * u * kn, { paint: S, bone: bf, k: 0.006 * u }));
  // the flexors inside, the extensors crossing over the back, and brachioradialis from the upper arm to the thumb side of the wrist
  Fo.push(ball(fp(0.27, -0.014, 0.012), [0.034 * u * m, 0.29 * Lf, 0.031 * u * m], { F: fr(0.27), paint: S, bone: bf, k: 0.016 * u * B.soft }));
  Fo.push(ball(fp(0.26, 0.02, -0.014), [0.029 * u * m, 0.27 * Lf, 0.026 * u * m], { to: V.sub(fp(0.6, 0.0, -0.02), fp(0, 0.03, -0.006)), side: X0, paint: S, bone: bf, k: 0.014 * u * B.soft }));
  Fo.push(rope([up(0.7, 0.026, 0.004), up(1, 0.036, 0.012), fp(0.26, 0.032, 0.012), fp(0.62, 0.024, 0.006), fp(0.96, 0.022, 0.004)], [0.01, 0.021 * m, 0.025 * m, 0.014, 0.007].map(r => r * u), { n: 10, paint: S, bone: [[bu, 0], [bu, 0.18], [bf, 0.36], [bf, 1]], k: 0.014 * u * B.soft }));
  // veins: the long one over the biceps to the crook, two down the inside of the forearm; the cords at the wrist; wrinkles over the elbow
  const v = is.veins * (0.45 + 0.55 * B.b) * (1 - 0.6 * B.fat), vw = 0.0026 * u, vh = 0.0009 * u * v;
  if (v > 0.05) {
    lu.push({ p: wander([up(0.2, 0.03, 0.03), up(0.5, 0.016, 0.05), up(0.8, 0.012, 0.04), up(1, 0.006, 0.03)], Xu, 0.004 * u, seed), n: V.add(Zu, V.mul(Xu, 0.4)), w: vw, h: vh, c: VEIN, deep: 0.045 * u });
    lf.push({ p: wander([fp(0, 0.006, 0.03), fp(0.3, 0.012, 0.035), fp(0.65, 0.008, 0.024), fp(1, 0.012, 0.02)], X0, 0.004 * u, seed + 1), n: fr(0.5)[2], w: vw, h: vh, c: VEIN, deep: 0.045 * u });
    lf.push({ p: wander([fp(0.04, -0.016, 0.03), fp(0.4, -0.014, 0.03), fp(0.7, -0.004, 0.022), fp(1, -0.01, 0.02)], X0, 0.004 * u, seed + 2), n: fr(0.5)[2], w: vw * 0.8, h: vh * 0.8, c: VEIN, deep: 0.045 * u });
    lf.push({ p: wander([fp(0.5, 0.02, -0.02), fp(0.8, 0.012, -0.02), fp(1, 0.004, -0.02)], X0, 0.004 * u, seed + 3), n: V.mul(fr(0.8)[2], -1), w: vw * 0.8, h: vh * 0.8, c: VEIN, deep: 0.04 * u });
  }
  for (const x of [-0.005, 0.006]) lf.push({ p: [fp(0.62, x * 0.6, 0.02), fp(1, x, 0.02)], n: fr(0.9)[2], w: 0.0024 * u, h: 0.0007 * u * B.b, deep: 0.03 * u });
  for (const e of [-0.014, 0, 0.014]) lu.push({ p: [V.mad(up(1, -0.03, -0.03), Yu, e * u), V.mad(up(1, 0.03, -0.03), Yu, e * u)], n: V.mul(Zu, -1), w: 0.0016 * u, h: -0.0006 * u * (1 + is.wrinkles), c: CREASE, deep: 0.03 * u });
  lf.push({ p: [fp(0, -0.02, -0.03), fp(0, 0.02, -0.03)], n: V.mul(Z0, -1), w: 0.02 * u, h: 0, c: FLUSH, deep: 0.03 * u });
  lf.push({ p: [fp(0.02, -0.03, 0.03), fp(0.02, 0.03, 0.03)], n: Z0, w: 0.0018 * u, h: -0.0007 * u, c: CREASE, deep: 0.03 * u });
  const PU = mark(S, lu), PF = mark(S, lf);
  for (const q of U) q.paint = PU;
  for (const q of Fo) q.paint = PF;
  const out = [new Group(U, { k: o.k === undefined ? k : o.k }), new Group(Fo, { k: 0.012 * u * B.soft })];
  if (o.hand) {
    const hs = o.hand.size || 0.19 * u * (0.8 + 0.2 * ((Lu + Lf) / 0.56) ** 0.4), H = hand({ ...o, ...o.hand, k: undefined, wrist: W, to: o.hand.to ? V.add(W, V.sub(o.hand.to, o.hand.wrist || W)) : V.add(W, Yf), palm: o.hand.palm || Zw, size: hs, side, bones: o.hand.bones === undefined ? bones.hand : o.hand.bones });
    out.push(...H);
    out.tips = H.tips;
  }
  return out;
}

// ───── the leg
export function leg(o) {
  const { hip: Hp, knee: K, ankle: A, bones = {} } = o, B = shape(o), { S, is } = paints(o), side = sideOf(o, Hp), seed = o.seed || 1;
  const Lt = V.len(V.sub(K, Hp)), Ls = V.len(V.sub(A, K)), u = o.thick || ((Lt + Ls) / 0.86) ** 0.6, Yt = V.norm(V.sub(K, Hp)), Ys = V.norm(V.sub(A, K));
  const point = V.sub(K, V.lerp(Hp, A, 0.5)), Zt = safe(o.front || (V.len(point) > 0.08 * (Lt + Ls) ? point : [0, 0, 1]), Yt, [1, 0, 0]), Xt = V.mul(V.cross(Zt, Yt), side), Xs = safe(Xt, Ys, Zt), Zs = V.mul(V.cross(Ys, Xs), side);
  const FT = [Xt, Yt, Zt], FS = [Xs, Ys, Zs], tp = (t, x, z) => at(V.mad(Hp, Yt, t * Lt), FT, x * u, 0, z * u), sp = (t, x, z) => at(V.mad(K, Ys, t * Ls), FS, x * u, 0, z * u);
  const bt = bones.thigh, bs = bones.shin === undefined ? bt : bones.shin, m = B.m, f = B.f, kn = 0.7 + 0.4 * B.b, k = 0.024 * u * B.soft, T = [], Sn = [], lt = [], ls = [];
  T.push(limb(Hp, K, [[0, 0.074 * f * u, 0.08 * f * u], [0.5, 0.058 * f * u, 0.064 * f * u], [0.86, 0.043 * u, 0.045 * u], [1, 0.042 * u, 0.042 * u]], { side: Xt, bone: [[bt, 0], [bt, 0.84], [bs, 1.12]], k }));
  // the four of the thigh: the straight one down the front, the outer, and the inner that ends in a drop above the knee
  T.push(ball(tp(0.42, 0.004, 0.04 + 0.01 * m), [0.036 * u * m, 0.34 * Lt, 0.034 * u * m], { F: FT, bone: bt, k: 0.02 * u * B.soft }));
  T.push(ball(tp(0.5, 0.044, 0.014), [0.034 * u * m, 0.33 * Lt, 0.042 * u * m], { F: FT, bone: bt, k: 0.02 * u * B.soft }));
  T.push(ball(tp(0.8, -0.03, 0.014), [0.024 * u * m, 0.12 * Lt, 0.023 * u * m], { F: FT, bone: bt, k: 0.02 * u * B.soft }));
  T.push(ball(tp(0.24, -0.046, -0.004), [0.04 * u * m * f, 0.25 * Lt, 0.052 * u * f], { F: FT, bone: bt, k: 0.024 * u * B.soft }));
  // the hamstrings and their two cords, with the hollow of the knee between
  for (const x of [1, -1]) {
    T.push(ball(tp(0.48, x * 0.026, -0.046), [0.031 * u * m, 0.36 * Lt, 0.034 * u * m], { F: FT, bone: bt, k: 0.02 * u * B.soft }));
    T.push(bar(tp(0.8, x * 0.034, -0.036), sp(0.07, x * 0.036, -0.026), 0.012 * u, 0.009 * u, { bone: [[bt, 0], [bs, 1]], k: 0.014 * u }));
    T.push(ball(tp(1, x * 0.03, -0.004), 0.019 * u * kn, { bone: bt, k: 0.03 * u }));
  }
  // the kneecap rides between the two bones, so that a bent knee keeps its cap; below it the tendon and the bump it holds on to
  Sn.push(limb(K, A, [[0, 0.042 * u, 0.042 * u], [0.3, 0.042 * f * u, 0.046 * f * u], [0.75, 0.03 * u, 0.032 * u], [1, 0.028 * u, 0.031 * u]], { side: Xs, bone: [[bt, -0.12], [bs, 0.14], [bs, 1]], k }));
  Sn.push(bar(V.mad(sp(0, 0, 0.036), Yt, -0.03 * u), sp(0.03, 0, 0.035), 0.0175 * u * kn, 0.016 * u * kn, { bone: [[bt, -0.4], [bs, 1.4]], k: 0.02 * u }));
  Sn.push(bar(sp(0.04, 0, 0.036), sp(0.14, 0, 0.034), 0.012 * u, 0.011 * u, { bone: bs, k: 0.012 * u }));
  Sn.push(ball(sp(0.15, 0, 0.032), 0.014 * u * kn, { bone: bs, k: 0.012 * u }));
  // the flat of the shin, bare of muscle on the inside
  Sn.push(bar(sp(0.14, -0.006, 0.034), sp(0.96, -0.008, 0.02), 0.015 * u * kn, 0.013 * u * kn, { bone: bs, k: 0.014 * u }));
  Sn.push(ball(sp(0.32, 0.024, 0.02), [0.02 * u * m, 0.25 * Ls, 0.02 * u * m], { F: FS, bone: bs, k: 0.014 * u * B.soft }));
  // the calf: the inner head lower and fuller than the outer, the flat muscle under both, and the tendon to the heel
  Sn.push(ball(sp(0.31, -0.024, -0.036), [0.031 * u * m, 0.23 * Ls, 0.033 * u * m], { F: FS, bone: bs, k: 0.014 * u * B.soft }));
  Sn.push(ball(sp(0.25, 0.024, -0.034), [0.027 * u * m, 0.19 * Ls, 0.03 * u * m], { F: FS, bone: bs, k: 0.014 * u * B.soft }));
  Sn.push(ball(sp(0.5, 0, -0.02), [0.037 * u * m, 0.22 * Ls, 0.028 * u * m], { F: FS, bone: bs, k: 0.02 * u * B.soft }));
  Sn.push(bar(sp(0.58, 0, -0.03), sp(1.02, 0, -0.036), 0.017 * u, 0.011 * u, { bone: bs, k: 0.014 * u }));
  // the ankle bones: the inner one higher and further forward than the outer
  Sn.push(ball(sp(0.975, -0.026, 0.004), 0.016 * u * kn, { bone: bs, k: 0.016 * u }));
  Sn.push(ball(sp(1.01, 0.025, -0.008), 0.014 * u * kn, { bone: bs, k: 0.016 * u }));
  const v = is.veins * (0.45 + 0.55 * B.b) * (1 - 0.6 * B.fat), vw = 0.003 * u, vh = 0.001 * u * v, med = V.add(V.mul(Xs, -1), V.mul(Zs, 0.3));
  if (v > 0.05) {
    // the long vein from the inner ankle up the inside of the calf and the thigh
    ls.push({ p: wander([sp(1, -0.034, 0.012), sp(0.7, -0.03, -0.006), sp(0.35, -0.046, -0.02), sp(0.05, -0.046, -0.02)], Zs, 0.005 * u, seed), n: med, w: vw, h: vh, c: VEIN, deep: 0.05 * u });
    lt.push({ p: wander([tp(1, -0.05, -0.02), tp(0.6, -0.066, 0.0), tp(0.2, -0.075, 0.03)], Zt, 0.006 * u, seed + 1), n: V.mul(Xt, -1), w: vw, h: vh * 0.7, c: VEIN, deep: 0.06 * u });
    ls.push({ p: wander([sp(0.5, 0.01, -0.05), sp(0.75, 0.016, -0.036), sp(1, 0.026, -0.03)], Xs, 0.005 * u, seed + 2), n: V.mul(Zs, -1), w: vw * 0.8, h: vh * 0.8, c: VEIN, deep: 0.05 * u });
  }
  ls.push({ p: [sp(0, -0.02, 0.05), sp(0, 0.02, 0.05)], n: Zs, w: 0.03 * u, h: 0, c: FLUSH, deep: 0.04 * u });
  for (const e of [-0.02, 0.02]) ls.push({ p: [V.mad(sp(0, -0.03, 0.05), Ys, e * u), V.mad(sp(0, 0.03, 0.05), Ys, e * u)], n: Zs, w: 0.002 * u, h: -0.0007 * u * (is.wrinkles * 0.5 + B.old), c: [0.92, 0.86, 0.85], deep: 0.04 * u });
  ls.push({ p: [sp(0.01, -0.04, -0.04), sp(0.01, 0.04, -0.04)], n: V.mul(Zs, -1), w: 0.002 * u, h: -0.0008 * u, c: CREASE, deep: 0.04 * u });
  const PT = mark(S, lt), PS = mark(S, ls);
  for (const q of T) q.paint = PT;
  for (const q of Sn) q.paint = PS;
  return [new Group(T, { k: o.k === undefined ? k : o.k }), new Group(Sn, { k: 0.014 * u * B.soft })];
}

// ───── the foot. heel, ball and toe are on the ground
export function foot(o) {
  const { ankle: A, heel: Hl, toe: Te, bones = {}, toes = 5, claws = 0 } = o, B = shape(o), { S, is, N } = paints(o), side = sideOf(o, A), seed = o.seed || 1;
  const L = V.len(V.sub(Te, Hl)), Y = V.norm(V.sub(Te, Hl)), U = safe(V.sub(A, Hl), Y, [0, 1, 0]), X = V.mul(V.cross(U, Y), side), F = [X, Y, U], w = (o.thick || 1) * L;
  const P = (a, x, h) => at(Hl, F, x * w, a * L, h * w), bf = bones.foot, bs = bones.shin === undefined ? bf : bones.shin, bo = bones.toes === undefined ? bf : bones.toes, kn = 0.7 + 0.4 * B.b, f = B.f, k = 0.05 * w * B.soft, G = [], lines = [];
  const ah = V.dot(V.sub(A, Hl), U) / w, aa = V.dot(V.sub(A, Hl), Y) / L;
  // the heel bone and its pad, the ankle above it, the tendon coming down behind
  G.push(ball(P(0.1, 0, 0.11), [0.115 * w * f, 0.14 * L, 0.11 * w], { F, bone: bf, k }));
  G.push(limb(V.mad(A, U, 0.1 * w), P(aa * 0.8, 0, 0.14), [[0, 0.115 * w, 0.125 * w], [1, 0.11 * w, 0.14 * w]], { side: X, bone: [[bs, 0], [bf, 0.5], [bf, 1]], k }));
  G.push(bar(V.mad(P(aa - 0.13, 0, ah + 0.16), Y, 0), P(0.03, 0, 0.17), 0.045 * w, 0.05 * w, { bone: [[bs, 0], [bf, 1]], k: 0.04 * w }));
  // the instep runs down to the heads of the long bones; the outer edge lies on the ground and the inner is an arch
  G.push(limb(P(aa + 0.08, -0.01, ah * 0.92), P(0.72, 0, 0.1), [[0, 0.13 * w, 0.1 * w], [0.5, 0.15 * w, 0.075 * w], [1, 0.185 * w, 0.05 * w]], { side: X, bone: bf, k }));
  G.push(bar(P(0.14, 0.07, 0.05), P(0.66, 0.135, 0.045), 0.05 * w * f, 0.045 * w * f, { bone: bf, k: 0.05 * w }));
  G.push(ball(P(0.72, -0.085, 0.055), [0.085 * w, 0.1 * L, 0.055 * w * f], { F, bone: bf, k: 0.04 * w }));
  G.push(ball(P(0.7, 0.04, 0.045), [0.16 * w, 0.085 * L, 0.045 * w * f], { F, bone: bf, k: 0.04 * w }));
  const n = max(1, toes);
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0, big = i === 0, x = lerp(-0.105, 0.165, t ** 0.9), a0 = 0.765 - 0.075 * t - 0.03 * t * t, len = (big ? 0.235 : lerp(0.2, 0.115, (i - 1) / max(1, n - 2))) * (1 + 0.06 * rnd(seed, i)), r = (big ? 0.052 : lerp(0.034, 0.028, t)) * w;
    const p0 = P(a0, x, big ? 0.06 : 0.058), p1 = P(a0 + len * 0.55, x * 1.02, big ? 0.06 : 0.066), p2 = P(a0 + len, x * 1.03, big ? 0.045 : 0.034), d = V.norm(V.sub(p2, p1)), dor = safe(U, d, Y), Q = [];
    Q.push(bar(p0, p1, r * 1.05, r, { bone: bo, k: 0.008 * w }));
    Q.push(bar(p1, p2, r, r * 0.92, { bone: bo, k: 0.01 * w }));
    Q.push(ball(V.mad(p1, U, r * 0.2), r * (0.9 + 0.2 * kn), { bone: bo, k: 0.01 * w }));
    Q.push(ball(V.mad(p2, U, -r * 0.15), [r * 1.12, r * 1.1, r * 0.9], { F: [X, d, dor], bone: bo, k: 0.012 * w }));
    for (const q of Q) q.paint = mark(S, [{ p: [V.mad(V.mad(p1, U, r), X, r * 1.2), V.mad(V.mad(p1, U, r), X, -r * 1.2)], n: U, w: 0.0045 * w, h: -0.0012 * w, c: CREASE, deep: r }]);
    const nl = r * (0.8 + 2.4 * claws), nc = V.mad(V.mad(p2, d, nl * 0.5 - r * 0.45), dor, r * (0.74 - 0.4 * claws));
    if (o.nails !== false) Q.push(claws > 0.05
      ? limb(V.mad(nc, d, -nl * 0.6), V.mad(V.mad(nc, d, nl * 0.75), dor, -nl * 0.3 * claws), [[0, r * 0.7, r * 0.3], [0.6, r * 0.6, r * 0.36], [1, r * 0.12, r * 0.1]], { side: X, paint: N, bone: bo, k: 0.0012, stiff: true })
      : box(nc, [r * 0.8, nl * 0.62, r * 0.16], r * 0.14, { F: [X, d, dor], paint: N, bone: bo, k: 0.0012, stiff: true }));
    G.push(new Group(Q, { k: 0.03 * w * B.soft }));
    // the cord that lifts each toe, fanned from the front of the ankle
    lines.push({ p: [P(aa + 0.12, x * 0.2, ah), P(0.55, x * 0.75, 0.14), p0].map((q, j) => (j < 2 ? q : V.mad(q, U, r))), n: U, w: 0.011 * w, h: 0.003 * w * (0.4 + 0.6 * B.b), deep: 0.2 * w });
  }
  const v = is.veins * (0.5 + 0.5 * B.b);
  if (v > 0.05) {
    lines.push({ p: wander([P(aa + 0.1, -0.11, ah * 0.7), P(0.5, -0.06, 0.2), P(0.62, 0.04, 0.15), P(0.55, 0.14, 0.12)], Y, 0.02 * w, seed), n: U, w: 0.012 * w, h: 0.0038 * w * v, c: VEIN, deep: 0.2 * w });
    lines.push({ p: wander([P(0.62, 0.04, 0.15), P(0.74, 0.02, 0.1)], X, 0.02 * w, seed + 1), n: U, w: 0.01 * w, h: 0.003 * w * v, c: VEIN, deep: 0.2 * w });
    lines.push({ p: wander([P(0.5, -0.06, 0.2), P(0.72, -0.07, 0.11)], X, 0.02 * w, seed + 2), n: U, w: 0.01 * w, h: 0.003 * w * v, c: VEIN, deep: 0.2 * w });
  }
  lines.push({ p: [P(0.04, -0.06, 0.1), P(0.04, 0.06, 0.1)], n: V.mul(Y, -1), w: 0.12 * w, h: 0, c: FLUSH, deep: 0.1 * w });
  const PF = mark(S, lines);
  for (const q of G) if (!(q instanceof Group)) q.paint = PF;
  return [new Group(G, { k: o.k === undefined ? 0.06 * w * B.soft : o.k })];
}

// ───── the trunk
export function torso(o) {
  const { pelvis: Pv, chest: Ch, neck: Nk, shoulders: Sd, hips: Hi, bones = {} } = o, Wa = o.waist || V.lerp(Pv, Ch, 0.45), B = shape(o), { S, is } = paints(o), seed = o.seed || 1;
  const U = V.norm(V.sub(Nk, Pv)), Fz = safe(o.front || [0, 0, 1], U, [1, 0, 0]), X = V.cross(U, Fz), F = [X, U, Fz], H = V.len(V.sub(Nk, Pv)), sw = V.len(V.sub(Sd[0], Sd[1])) / 2, hw = Hi ? V.len(V.sub(Hi[0], Hi[1])) / 2 : sw * 0.5;
  const u = o.thick || sw / 0.19, P = (c, x, y, z) => at(c, F, x * u, y * H, z * u), m = B.m, f = B.f, kn = 0.7 + 0.4 * B.b, g = B.gaunt, k = 0.03 * u * B.soft;
  const bp = bones.pelvis, bc = bones.chest === undefined ? bp : bones.chest, bw = bones.waist === undefined ? bc : bones.waist, cl = i => (bones.clavicles ? bones.clavicles[i] : bc), G = [], Bk = [], Lw = [], lines = [];
  // the cage of the ribs, which slant down from the spine and turn up again to the breastbone
  const rw = 0.143 * u * (0.94 + 0.06 * f), rd = 0.104 * u * (0.92 + 0.08 * f), rh = 0.3 * H, rc = P(Ch, 0, -0.02, 0.004), gap = 0.031 * u * (H / 0.56);
  const ribs = (x, y, z) => {
    const q = [x - rc[0], y - rc[1], z - rc[2]], lx = V.dot(q, X), ly = V.dot(q, U), lz = V.dot(q, Fz), ax = abs(lx);
    const ph = (ly + 0.42 * lz * (lz < 0 ? 1 : 0.75) + 0.5 * max(0, 0.075 * u - ax) * (lz > 0 ? 1 : 0) + 0.25 * ax) / gap, r = 0.5 + 0.5 * cos(ph * 2 * PI);
    return (0.0012 + 0.0075 * g + 0.002 * B.old) * u * (r * r - 0.4) * smooth(0.012 * u, 0.04 * u, ax) * smooth(-0.25 * H, -0.12 * H, ly - 0.35 * max(0, lz) * (1 - ax / rw) + (lz > 0 ? 0.5 * max(0, 0.06 * u - ax) : 0)) * smooth(0.27 * H, 0.16 * H, ly);
  };
  G.push(ball(rc, [rw, rh, rd], { F, bone: bc, k, bump: ribs, amp: 0.012 * u }));
  G.push(ball(P(Ch, 0, 0.16, -0.005), [rw * 0.8, rh * 0.62, rd * 0.86], { F, bone: bc, k }));
  // breastbone, and the arch of the lowest ribs that a sunken belly hangs from
  G.push(box(P(Ch, 0, 0.05, 0.1 * (0.92 + 0.08 * f)), [0.017 * u, 0.12 * H, 0.008 * u], 0.008 * u, { F, bone: bc, k: 0.03 * u }));
  for (const s of [1, -1]) {
    G.push(rope([[0.1, -0.42], [0.45, -0.6], [0.9, -0.74], [1.35, -0.8]].map(([a, y]) => at(rc, F, s * sin(a) * rw * sqrt(1 - y * y), y * rh, cos(a) * rd * sqrt(1 - y * y))), 0.0095 * u * kn, { n: 8, bone: bc, k: 0.022 * u }));
    // collarbone: an S from the notch of the throat to the point of the shoulder
    const sh = Sd[s > 0 ? 0 : 1], top = V.add(V.mad(sh, U, 0.022 * u), V.mul(X, -s * 0.02 * u));
    G.push(rope([P(Nk, s * 0.018, -0.07, 0.056), V.add(V.lerp(P(Nk, s * 0.018, -0.07, 0.056), top, 0.4), V.mul(Fz, 0.022 * u)), V.add(V.lerp(P(Nk, s * 0.018, -0.07, 0.056), top, 0.8), V.mul(Fz, -0.012 * u)), top], [0.011, 0.0085, 0.009, 0.012].map(r => r * u * kn), { n: 8, bone: cl(s > 0 ? 0 : 1), k: 0.02 * u }));
    // the slope from neck to shoulder, the chest muscle folding over into the armpit, and the broad muscle of the back down the side
    G.push(limb(P(Nk, s * 0.03, 0.02, -0.03), V.mad(sh, U, 0.012 * u), [[0, 0.04 * u, 0.045 * u], [1, 0.03 * u, 0.036 * u]], { bone: [[bc, 0], [cl(s > 0 ? 0 : 1), 1]], k: 0.03 * u * B.soft }));
    const pc = V.lerp(P(Ch, s * 0.05, 0.1, 0.09), V.add(sh, V.mul(Fz, 0.02 * u)), 0.42), arm_ = V.add(V.mad(sh, U, -0.07 * u), V.mul(Fz, 0.024 * u));
    G.push(ball(pc, [0.085 * u, 0.062 * u * (0.7 + 0.3 * m + 0.4 * B.fat), 0.03 * u * (0.45 + 0.55 * m + 0.6 * B.fat)], { to: U, side: V.sub(arm_, pc), bone: bc, k: 0.04 * u * B.soft }));
    G.push(bar(pc, arm_, 0.03 * u * (0.5 + 0.5 * m), 0.022 * u, { bone: [[bc, 0], [cl(s > 0 ? 0 : 1), 1]], k: 0.035 * u * B.soft }));
    if (o.breasts) G.push(ball(V.add(pc, V.add(V.mul(U, -0.045 * u), V.mul(Fz, 0.03 * u * o.breasts))), [0.06 * u, 0.062 * u, 0.045 * u * o.breasts], { F, bone: bc, k: 0.03 * u }));
    Bk.push(ball(P(Ch, s * 0.118, -0.06, -0.045), [0.045 * u * m, 0.2 * H, 0.055 * u * m], { F, bone: bc, k: 0.03 * u * B.soft }));
    // shoulder blade: a flat triangle with a ridge along its top, standing off the ribs of the starved
    const sc = P(Ch, s * 0.098, 0.1, -0.072 - 0.014 * g);
    Bk.push(ball(sc, [0.04 * u, 0.062 * u, 0.02 * u], { to: V.add(U, V.mul(X, s * 0.25)), side: V.add(X, V.mul(Fz, -s * 0.35)), bone: cl(s > 0 ? 0 : 1), k: 0.05 * u }));
    Bk.push(bar(V.add(sc, V.add(V.mul(U, 0.05 * u), V.mul(X, -s * 0.03 * u))), V.add(V.mad(sh, U, 0.02 * u), V.mul(Fz, -0.03 * u)), 0.01 * u * kn, 0.014 * u * kn, { bone: cl(s > 0 ? 0 : 1), k: 0.03 * u }));
    // the long muscle either side of the spine
    Bk.push(rope([P(Pv, s * 0.03, 0.13, -0.07), P(Wa, s * 0.036, 0, -0.07), P(Ch, s * 0.036, 0, -0.098), P(Ch, s * 0.03, 0.22, -0.085)], [0.013, 0.025 * (0.6 + 0.4 * m), 0.022, 0.015].map(r => r * u), { n: 10, bone: [[bp, 0], [bw, 0.35], [bc, 0.7], [bc, 1]], k: 0.04 * u * B.soft }));
    // the hip bone: its crest from the dimple at the back, over the side, to the point at the front
    const hx = hw / u + 0.036;
    Lw.push(rope([P(Pv, s * 0.045, 0.1, -0.078), P(Pv, s * (hx - 0.004), 0.125, -0.02), P(Pv, s * (hx - 0.012), 0.1, 0.04), P(Pv, s * (hx - 0.035), 0.05, 0.05)], [0.012, 0.014, 0.011, 0.007].map(r => r * u * kn), { n: 9, bone: bp, k: 0.05 * u }));
    Lw.push(ball(P(Pv, s * 0.062, -0.04, -0.07 + 0.03 * g), [0.068 * u * f, 0.085 * u * (0.8 + 0.2 * f), 0.07 * u * (0.25 + 0.45 * m + 0.3 * f) * (1 - 0.25 * g)], { F, bone: bp, k: 0.045 * u * B.soft }));
  }
  // the knobs of the spine in their furrow
  const line = [Pv, Wa, Ch, Nk], depth = [0.088, 0.066, 0.1, 0.05];
  for (let i = 0; i < 17; i++) {
    const t = (i + 0.5) / 17 * 3, j = min(2, t | 0), e = t - j, c = V.mad(V.lerp(line[j], line[j + 1], e), Fz, -lerp(depth[j], depth[j + 1], e) * u * (0.93 + 0.07 * f));
    Bk.push(ball(c, [0.008 * u * kn, 0.011 * u, 0.012 * u * kn], { F, bone: [bp, bw, bc][j], k: 0.008 * u }));
  }
  // waist and belly: sunken under the ribs of the starved, hanging on the fat and the drowned
  Lw.push(limb(Pv, Ch, [[0, 0.15 * u * f, 0.098 * u * f], [0.45, (0.125 - 0.02 * g) * u * f, (0.082 - 0.03 * g) * u * f], [1, 0.13 * u, 0.09 * u]], { side: X, bone: [[bp, 0], [bw, 0.45], [bc, 1]], k }));
  Lw.push(ball(V.mad(Wa, Fz, (0.035 - 0.05 * g + 0.09 * B.fat + 0.06 * B.swollen) * u), [0.105 * u * f, 0.2 * H, 0.06 * u * f], { F, bone: bw, k: 0.04 * u * B.soft }));
  Lw.push(ball(P(Pv, 0, 0.04, 0), [(hw / u + 0.068) * u * (0.9 + 0.1 * f), 0.105 * u, 0.094 * u * f], { F, bone: bp, k }));
  Lw.push(cut(ball(V.mad(Wa, Fz, (0.092 - 0.08 * g + 0.09 * B.fat + 0.06 * B.swollen) * u * f), 0.008 * u), { k: 0.012 * u }));
  // the line down the middle of the belly, the nipples, the furrow of the breastbone
  lines.push({ p: [P(Ch, 0, -0.14, 0.1), V.mad(Wa, Fz, 0.09 * u), P(Pv, 0, 0.08, 0.09)], n: Fz, w: 0.006 * u, h: -0.0012 * u, c: CREASE, deep: 0.08 * u });
  for (const s of [1, -1]) lines.push({ p: [P(Ch, s * 0.098, 0.04, 0.1), P(Ch, s * 0.1, 0.04, 0.1)], n: Fz, w: 0.012 * u, h: 0.0012 * u, c: [0.72, 0.52, 0.5], deep: 0.05 * u });
  const v = is.veins * (0.4 + 0.6 * B.b);
  if (v > 0.3) for (const s of [1, -1]) lines.push({ p: wander([P(Ch, s * 0.03, 0.2, 0.09), P(Ch, s * 0.07, 0.1, 0.1), P(Ch, s * 0.12, 0.0, 0.08)], U, 0.008 * u, seed + (s > 0)), n: Fz, w: 0.003 * u, h: 0.0006 * u * v, c: VEIN, deep: 0.05 * u });
  const PT = mark(S, lines);
  for (const q of [...G, ...Bk, ...Lw]) if (q.op !== 'cut') q.paint = PT;
  return [new Group(Lw, { k: o.k === undefined ? k : o.k }), new Group(G, { k }), new Group(Bk, { k: 0.03 * u * B.soft })];
}

// ───── the neck
export function neck(o) {
  const { from: A, to: T, bones = {} } = o, B = shape(o), { S, is } = paints(o), u = o.thick || 1, Y = V.norm(V.sub(T, A)), Fz = safe(o.front || [0, 0, 1], Y, [1, 0, 0]), X = V.cross(Y, Fz), F = [X, Y, Fz], L = V.len(V.sub(T, A));
  const P = (t, x, z) => at(V.lerp(A, T, t), F, x * u, 0, z * u), bn = bones.neck, bh = bones.head === undefined ? bn : bones.head, kn = 0.7 + 0.4 * B.b, f = B.f, G = [], lines = [], bb = [[bn, 0], [bn, 0.3], [bh, 1]];
  G.push(limb(V.mad(A, Y, -0.03 * u), V.mad(T, Y, 0.02 * u), [[0, 0.06 * u * f, 0.062 * u * f], [0.5, 0.049 * u * f, 0.052 * u * f], [1, 0.052 * u * f, 0.058 * u * f]], { side: X, bone: bb, k: 0.03 * u }));
  for (const s of [1, -1]) {
    // the cord from behind the ear to the notch of the throat, and the two at the nape
    G.push(rope([P(1.0, s * 0.048, -0.022), P(0.55, s * 0.042, 0.012), P(0, s * 0.02, 0.05), P(-0.2, s * 0.014, 0.058)], [0.012, 0.013 * (0.7 + 0.3 * B.m), 0.01, 0.008].map(r => r * u * kn), { n: 8, bone: bb, k: 0.012 * u * B.soft }));
    G.push(rope([P(1.0, s * 0.02, -0.042), P(0.5, s * 0.022, -0.04), P(-0.1, s * 0.04, -0.045)], 0.013 * u, { n: 6, bone: bb, k: 0.03 * u * B.soft }));
  }
  G.push(ball(P(0.55, 0, 0.047), [0.016 * u, 0.02 * u, 0.014 * u * kn], { F, bone: bb[0][0], k: 0.014 * u }));
  for (const t of [0.3, 0.62]) lines.push({ p: [P(t, -0.04, 0.045), P(t - 0.03, 0, 0.055), P(t, 0.04, 0.045)], n: Fz, w: 0.002 * u, h: -0.0006 * u * (0.5 + is.wrinkles + B.old), c: CREASE, deep: 0.04 * u });
  if (is.veins > 0.3) for (const s of [1, -1]) lines.push({ p: wander([P(0.95, s * 0.05, 0.0), P(0.5, s * 0.052, 0.02), P(0.05, s * 0.045, 0.035)], Fz, 0.004 * u, 3 + s), n: V.mul(X, s), w: 0.003 * u, h: 0.0008 * u * is.veins, c: VEIN, deep: 0.03 * u });
  const PN = mark(S, lines);
  for (const q of G) q.paint = PN;
  return [new Group(G, { k: o.k === undefined ? 0.03 * u * B.soft : o.k })];
}

// ───── the head. `at` is the middle of the skull; the crown is 0.4 × size above it and the chin 0.6 × size below. The neck should end (its `to`)
// at the base of the skull: 0.3 × size below `at` and 0.1 × size behind it
export function head(o) {
  const { at: C, size: s = 0.23, bones = {}, eyes = 'open', jaw = 0 } = o, B = shape(o), { S, is } = paints(o), seed = o.seed || 1;
  const Fz = V.norm(o.face || [0, 0, 1]), U = safe(o.up || [0, 1, 0], Fz, [0, 0, -1]), X = V.cross(U, Fz), F = [X, U, Fz], P = (x, y, z) => at(C, F, x * s, y * s, z * s);
  const bh = typeof bones === 'number' ? bones : bones.head, bj = typeof bones === 'number' || bones.jaw === undefined ? bh : bones.jaw, g = B.gaunt, f = B.f, kn = 0.75 + 0.3 * B.b, ja = jaw * 26 * D, hinge = [0, -0.2, -0.03];
  // the jaw swings on its hinge in front of the ears
  const J = (x, y, z) => P(x, hinge[1] + (y - hinge[1]) * cos(ja) - (z - hinge[2]) * sin(ja), hinge[2] + (z - hinge[2]) * cos(ja) + (y - hinge[1]) * sin(ja));
  const G = [], lines = [], HP = { paint: null, bone: bh }, sk = [], add = (q, into = G) => (sk.push(q), into.push(q), q), LIP = o.lips || lip({ c: [S.c[0] * lerp(0.84, 0.66, is.dead || 0), S.c[1] * lerp(0.66, 0.62, is.dead || 0), S.c[2] * lerp(0.66, 0.7, is.dead || 0)] }), sunk = eyes === 'sunken' || eyes === 'empty' ? 1 : 0;
  add(ball(P(0, 0.03, -0.07), [0.315 * s, 0.37 * s, 0.4 * s], { F, ...HP, k: 0.02 * s }));
  add(ball(P(0, -0.2, 0.1), [0.255 * s * (0.94 + 0.06 * f), 0.3 * s, 0.26 * s], { F, ...HP, k: 0.06 * s }));
  // brow, cheekbones and the arch back to the ear
  add(bar(P(-0.14, -0.012, 0.29), P(0.14, -0.012, 0.29), 0.044 * s * kn, 0.044 * s * kn, { ...HP, k: 0.07 * s }));
  for (const e of [1, -1]) {
    add(ball(P(e * 0.19, -0.185, 0.2), [0.06 * s * kn, 0.05 * s, 0.06 * s], { F, ...HP, k: 0.07 * s }));
    add(bar(P(e * 0.215, -0.17, 0.17), P(e * 0.275, -0.14, 0.0), 0.022 * s * kn, 0.022 * s, { ...HP, k: 0.06 * s }));
    // hollow temples and cheeks on the starved
    if (g > 0.05) {
      G.push(cut(ball(P(e * 0.34, 0.02, 0.17), 0.075 * s * g), { k: 0.06 * s }));
      G.push(cut(ball(P(e * 0.3, -0.36, 0.2), 0.095 * s * g), { k: 0.07 * s }));
    }
  }
  // nose: the bone, the tip, the wings and the holes
  add(limb(P(0, -0.06, 0.3), P(0, -0.25, 0.425), [[0, 0.036 * s, 0.042 * s], [0.5, 0.032 * s, 0.038 * s], [1, 0.042 * s, 0.038 * s]], { side: X, ...HP, k: 0.045 * s }));
  add(ball(P(0, -0.255, 0.437), 0.036 * s, { ...HP, k: 0.02 * s }));
  for (const e of [1, -1]) {
    add(ball(P(e * 0.048, -0.275, 0.393), [0.028 * s, 0.028 * s, 0.038 * s], { F, ...HP, k: 0.018 * s }));
    G.push(cut(ball(P(e * 0.026, -0.305, 0.412), [0.015 * s, 0.013 * s, 0.022 * s], { F }), { k: 0.008 * s }));
  }
  // the upper jaw under the lip, then the lower jaw: its angle below the ear, its body, the chin
  add(ball(P(0, -0.37, 0.3), [0.125 * s, 0.075 * s, 0.11 * s], { F, ...HP, k: 0.04 * s }));
  const JP = { paint: null, bone: bj };
  for (const e of [1, -1]) {
    add(rope([J(e * 0.245, -0.2, 0), J(e * 0.232, -0.4, 0.01), J(e * 0.155, -0.52, 0.2), J(e * 0.05, -0.565, 0.31)], [0.045, 0.045 * kn, 0.05, 0.05].map(r => r * s), { n: 8, ...JP, k: 0.08 * s }));
    // the chewing muscle fills the cheek between cheekbone and the angle of the jaw
    add(ball(P(e * 0.215, -0.3, 0.1), [0.04 * s * f, 0.11 * s, 0.07 * s], { F, ...HP, k: 0.07 * s }));
  }
  add(ball(J(0, -0.55, 0.335), [0.085 * s, 0.06 * s, 0.065 * s * kn], { F, ...JP, k: 0.04 * s }));
  add(ball(J(0, -0.47, 0.14), [0.17 * s * f, 0.085 * s, 0.2 * s], { F, ...JP, k: 0.04 * s }));
  add(ball(J(0, -0.46, 0.33), [0.1 * s, 0.045 * s, 0.07 * s], { F, ...JP, k: 0.03 * s }));
  // the mouth: a dark hollow between the lips, wider as the jaw drops
  const my = -0.418 - jaw * 0.035, dark = { c: [0.07, 0.025, 0.03], rough: 0.35, lay: 15, scl: 8 };
  G.push(ball(P(0, -0.402, 0.392), [0.07 * s, 0.016 * s, 0.026 * s], { F, paint: LIP, bone: bh, k: 0.014 * s }));
  G.push(ball(J(0, -0.44, 0.385), [0.06 * s, 0.019 * s, 0.027 * s], { F, paint: LIP, bone: bj, k: 0.014 * s }));
  G.push(cut(ball(P(0, my, 0.31), [0.085 * s, (0.006 + 0.075 * jaw) * s, 0.13 * s], { F }), { k: 0.006 * s, paint: dark, bone: bj }));
  if (o.teeth) {
    const TP = o.teeth === true ? tooth({ rot: 0.3 + 0.5 * B.old }) : o.teeth;
    for (const up of [1, 0]) for (let i = 0; i < 10; i++) {
      const a = ((i - 4.5) / 4.5) * 1.15, w = [0.017, 0.015, 0.015, 0.016, 0.018][abs(i - 4.5) | 0], gone = hash(seed, i, up, 44) < 0.12 + 0.3 * B.old * (i % 3 === 1);
      if (gone) continue;
      const p = [sin(a) * 0.088, up ? -0.4 : -0.436, 0.285 + cos(a) * 0.09 - (up ? 0 : 0.008)], c = (up ? P : J)(p[0], p[1] + (up ? -1 : 1) * 0.004, p[2]), out = V.norm(V.add(V.mul(X, sin(a)), V.mul(Fz, cos(a))));
      G.push(box(c, [w * s * 0.9, (0.024 + 0.008 * hash(seed, i, up, 45)) * s, 0.009 * s], 0.004 * s, { F: [V.cross(U, out), U, out], paint: TP, bone: up ? bh : bj, k: 0.001, stiff: true }));
    }
  }
  // the eyes: a socket, a ball in it, and lids over the ball
  for (const e of [1, -1]) {
    const ex = e * 0.125, ey = -0.09, ez = 0.245 - 0.03 * sunk - 0.015 * g, r = 0.05 * s, c = P(ex, ey, ez);
    G.push(cut(ball(P(ex, ey, ez + 0.05), [0.07 * s, 0.052 * s, 0.07 * s], { F }), { k: 0.03 * s, paint: eyes === 'empty' ? dark : undefined, bone: bh }));
    if (eyes === 'empty') continue;
    if (eyes === 'open' || eyes === 'sunken') {
      // lids: skin over the ball with an almond cut out of it, then the ball itself
      add(ball(P(ex, ey, ez + 0.002), [r * 1.2, r * 1.06, r * 1.09], { F, ...HP, k: 0.014 * s }));
      G.push(cut(ball(P(ex, ey - 0.004, ez + (r / s) * 1.04), [r * 0.98, r * (eyes === 'sunken' ? 0.2 : 0.33), r * 0.5], { F }), { k: 0.003 * s }));
      G.push(ball(c, [r, r, r], { F, paint: o.eye || eye({ r: r, blind: eyes === 'sunken' ? 0.8 : 0 }), bone: bh, k: 0.0015 }));
    } else {
      add(ball(P(ex, ey, ez + 0.003), [r * 1.2, r * 1.0, r * 1.1], { F, ...HP, k: 0.012 * s }));
      lines.push({ p: [P(ex - 0.055, ey - 0.006, ez + 0.04), P(ex, ey - 0.016, ez + 0.06), P(ex + 0.055, ey - 0.006, ez + 0.04)], n: Fz, w: 0.004 * s, h: -0.003 * s, c: [0.6, 0.5, 0.5], deep: 0.05 * s });
      // sewn shut: five stitches of dark thread, pulling the lids
      if (eyes === 'sewn') for (let i = -2; i <= 2; i++) lines.push({ p: [P(ex + i * 0.021, ey + 0.012, ez + 0.055), P(ex + i * 0.021 + 0.006, ey - 0.04, ez + 0.055)], n: Fz, w: 0.004 * s, h: 0.003 * s, c: [0.2, 0.16, 0.14], deep: 0.05 * s });
    }
    // crow's feet, and the dark under the eye
    for (const a of [-0.5, 0, 0.5]) lines.push({ p: [P(ex + e * 0.07, ey, ez), P(ex + e * 0.12, ey + a * 0.07, ez - 0.03)], n: V.add(Fz, V.mul(X, e)), w: 0.004 * s, h: -0.002 * s * (0.2 + is.wrinkles + B.old), c: CREASE, deep: 0.06 * s });
    lines.push({ p: [P(ex - 0.04, ey - 0.06, ez + 0.03), P(ex + 0.04, ey - 0.06, ez + 0.03)], n: Fz, w: 0.035 * s, h: 0, c: [0.86, 0.78, 0.84], deep: 0.06 * s });
    // the fold from nose to mouth corner, the vein at the temple
    lines.push({ p: [P(e * 0.075, -0.29, 0.4), P(e * 0.115, -0.38, 0.34), P(e * 0.12, -0.46, 0.3)], n: V.add(Fz, V.mul(X, e * 0.5)), w: 0.007 * s, h: -0.004 * s * (0.3 + 0.4 * is.wrinkles + 0.5 * B.old + 0.3 * g), c: CREASE, deep: 0.07 * s });
    if (is.veins > 0.3) lines.push({ p: wander([P(e * 0.27, 0.0, 0.2), P(e * 0.29, 0.1, 0.14), P(e * 0.27, 0.2, 0.1)], Fz, 0.02 * s, seed + e), n: V.mul(X, e), w: 0.008 * s, h: 0.003 * s * is.veins, c: VEIN, deep: 0.06 * s });
    if (o.ears !== false) {
      const E = [V.norm(V.add(V.mul(X, e), V.mul(Fz, -0.5))), V.norm(V.add(U, V.mul(Fz, -0.25))), Fz], ec = P(e * 0.325, -0.12, -0.04);
      add(ball(ec, [0.022 * s, 0.092 * s, 0.05 * s], { F: E, ...HP, k: 0.006 * s }));
      add(ball(V.mad(ec, U, -0.07 * s), [0.02 * s, 0.03 * s, 0.026 * s], { F: E, ...HP, k: 0.01 * s }));
      G.push(cut(ball(V.add(ec, V.add(V.mul(E[0], 0.022 * s), V.mul(Fz, 0.012 * s))), [0.014 * s, 0.05 * s, 0.026 * s], { F: E }), { k: 0.008 * s }));
      lines.push({ p: [V.mad(ec, U, 0.03 * s), V.mad(ec, U, -0.03 * s)], n: V.mul(X, e), w: 0.06 * s, h: 0, c: FLUSH, deep: 0.05 * s });
    }
  }
  // lines across the brow of the old
  for (const y of [0.1, 0.16, 0.22]) lines.push({ p: [P(-0.16, y, 0.27), P(0, y + 0.012, 0.31), P(0.16, y, 0.27)], n: Fz, w: 0.005 * s, h: -0.0025 * s * (is.wrinkles * 0.5 + B.old), c: CREASE, deep: 0.08 * s });
  const PH = mark(S, lines);
  for (const q of sk) q.paint = PH;
  return [new Group(G, { k: o.k === undefined ? 0.02 * s * B.soft : o.k })];
}
