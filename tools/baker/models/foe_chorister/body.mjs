// The starved body of a novice, and the veil that has grown into it. Everything here is one closed solid: the hood is wool at the crown and skin at the
// collarbones, and nobody can say where. The face and the chest are hollowed out here and furnished in face.mjs and chest.mjs.
import { Group, V, ball, bar, box, clamp, cut, fbm, field, lerp, limb, noise, rope, smooth } from '../../sdf.mjs';
import { make } from '../../mesh.mjs';
import { arm, leg, neck, torso } from '../../anatomy.mjs';
import { over } from '../../matter.mjs';
import { B, P, BUILD, SKIN, HOOD, FLESH, LAY } from './frame.mjs';
const { abs, max, min, sin, cos, atan2, hypot, PI } = Math;

export const SH = [P(7), P(11)], EL = [P(8), P(12)], WR = [P(9), P(13)], HIP = [P(14), P(18)], KNEE = [P(15), P(19)], ANK = [P(16), P(20)];
// the hollow of the face: a tall egg behind the rim the fingers stand in
export const MOUTH = { c: [0, 1.902, 0.07], r: [0.066, 0.098, 0.098] };
// the opened chest: from under the collarbones to the arch of the ribs
export const CHEST = { c: [0, 1.468, 0.075], r: [0.074, 0.118, 0.082] };

// heavy wool that hangs in pleats from the crown, and is skin where it reaches the face and the breast
const pleat = (x, y, z) => {
  const a = atan2(x, -z - 0.02), back = smooth(0.25, -0.1, z), low = smooth(1.98, 1.7, y);
  return 0.0065 * back * low * sin(a * 13 + 2.2 * noise(x * 6, y * 3, z * 6, 4) + y * 3) + 0.004 * fbm(x * 12, y * 7, z * 12, 3, 9) * low;
};
// where the veil has become skin: round the face, and down the front to the collarbones
const grown = (x, y, z) => clamp(max(smooth(0.085, 0.045, hypot(x * 0.9, (y - MOUTH.c[1]) * 0.62) - 0.02 + 0.02 * fbm(x * 30, y * 30, z * 30, 3, 5)) * smooth(0.02, 0.06, z), smooth(0.03, 0.09, z + 0.03 * fbm(x * 14, y * 14, z * 14, 3, 6)) * smooth(1.75, 1.6, y)));
// ridges across the roof of it, as in the mouth of anything that swallows whole
const palate = (x, y, z) => 0.0022 * sin(y * 300 + 26 * abs(x) + 2 * noise(x * 30, y * 8, z * 30, 2)) * smooth(0.09, 0.05, z);
const wool = HOOD(3), hide = SKIN(9);
const VEIL = over({ ...wool, soft: 0.3 }, {
  look(t, x, y, z, own) {
    const g = grown(...t.p);
    if (g <= 0) return;
    const s = { ...t, c: hide.c.slice(), rough: hide.rough };
    hide.look(s, x, y, z, own);
    // the weave shows through for a while, as a scar keeps the stitches
    t.c = V.lerp(t.c, V.mul(s.c, lerp(0.75, 1, g)), g);
    t.rough = lerp(t.rough, s.rough, g);
  },
});

export default () => {
  const S = BUILD(1), T = torso({ pelvis: P(1), waist: P(2), chest: P(3), neck: [0, 1.66, -0.03], shoulders: SH, hips: HIP, bones: { pelvis: 1, waist: 2, chest: 3, clavicles: [6, 10] }, thick: 0.85, ...S, gaunt: 1, muscle: 0.05 });
  const cowl = { paint: VEIL, bump: pleat, amp: 0.012 };
  const list = [
    T,
    neck({ from: [0, 1.66, -0.03], to: [0, 1.84, -0.012], bones: { neck: 4, head: 5 }, thick: 0.84, ...BUILD(2) }),
    arm({ shoulder: SH[0], elbow: EL[0], wrist: WR[0], bones: { trunk: 3, clavicle: 6, upper: 7, fore: 8, hand: 9 }, thick: 0.98, ...BUILD(3) }),
    arm({ shoulder: SH[1], elbow: EL[1], wrist: WR[1], bones: { trunk: 3, clavicle: 10, upper: 11, fore: 12, hand: 13 }, thick: 0.98, ...BUILD(4) }),
    leg({ hip: HIP[0], knee: KNEE[0], ankle: ANK[0], bones: { pelvis: 1, thigh: 14, shin: 15 }, thick: 0.93, ...BUILD(5) }),
    leg({ hip: HIP[1], knee: KNEE[1], ankle: ANK[1], bones: { pelvis: 1, thigh: 18, shin: 19 }, thick: 0.93, ...BUILD(6) }),
    // the hood: a skull's height of wool, drawn in at the neck, lying on the shoulders and down the back
    ball([0, 1.935, -0.012], [0.116, 0.148, 0.118], { ...cowl, bone: 5, k: 0.02 }),
    // round the face it is skin outright: the wounds must find skin there, and bleed
    ball([0, 1.9, 0.014], [0.103, 0.133, 0.097], { paint: hide, bone: 5, k: 0.012, mk: 0.03 }),
    limb([0, 1.9, -0.03], [0, 1.6, -0.06], [[0, 0.1, 0.1], [0.45, 0.092, 0.088], [0.75, 0.14, 0.085], [1, 0.19, 0.06]], { ...cowl, bone: [[5, 0], [4, 0.45], [3, 0.8]], k: 0.03 }),
    // the belly, hanging hollow from the arch of the lowest ribs
    cut(ball([0, 1.235, 0.125], [0.062, 0.085, 0.05]), { k: 0.035, bone: 2 }),
    // the two hollows
    cut(ball(MOUTH.c, MOUTH.r, { paint: { ...FLESH(1), bump: palate, amp: 0.004 } }), { k: 0.006, bone: 5 }),
    cut(ball(CHEST.c, CHEST.r, { paint: FLESH(2) }), { k: 0.008, bone: 3 }),
  ];
  return make(new Group(list), { h: 0.005, tris: 7600, tris2: 1300, edge: 0.036, hue: 0, name: 'the body' });
};
// the face and the breast are looked at closely
export const fine = p => (hypot(p[0], p[1] - 1.9, p[2] - 0.08) < 0.14 || hypot(p[0], p[1] - 1.47, p[2] - 0.08) < 0.15 ? 1.5 : 1);
export const bones = B;
