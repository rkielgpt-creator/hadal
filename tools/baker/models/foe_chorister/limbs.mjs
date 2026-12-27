// What the limbs end in. The left hand is long, with grown nails; the legs end in hands with the heel of a foot, and the left of those is still tied to
// the kneeling board of its pew. Both forearms are wound with linen, one end loose.
import { Group, V, ball, bar, box, clamp, fbm, lerp, limb, noise, rope, smooth } from '../../sdf.mjs';
import { make, join } from '../../mesh.mjs';
import { hand, planted } from '../../anatomy.mjs';
import { bandage, barnacle, wood, rime } from '../../matter.mjs';
import { B, P, BUILD, NAIL, ROPE, EL, WR, ANK } from './frame.mjs';
const { abs, max, min, sin, cos, PI } = Math;

const WRAP = seed => rime(bandage({ r: 0.03, width: 0.03, seep: 0.25, dirt: 0.6, c: [0.62, 0.59, 0.49], blood: [0.2, 0.16, 0.1], seed }), { line: [1.2, 1.31], crust: 0.5, band: 0.012, amount: 0.7, seed });
function linen(i) {
  const s = i ? -1 : 1, a = V.lerp(EL[i], WR[i], 0.13), b = V.lerp(EL[i], WR[i], i ? 0.8 : 0.9), bone = i ? 12 : 8, W = WRAP(40 + i);
  // turn over turn: each lies on the one before, so the arm is stepped like a shell
  const prof = [], n = 9;
  for (let j = 0; j < n; j++) {
    const t0 = j / n, t1 = (j + 0.93) / n, r = t => lerp(0.0365, 0.0315, smooth(0.15, 1, t)) * (1 + 0.04 * noise(j * 2.7, i * 3.1, 1, 6));
    prof.push([t0, r(t0) + 0.0034, r(t0) + 0.0044], [t1, r(t1) + 0.0004, r(t1) + 0.0012]);
  }
  const list = [limb(a, b, prof, { paint: W, bone, k: 0.002 })];
  // the loose end
  const e = V.lerp(a, b, 0.72), pts = [V.add(e, [0, -0.026, 0.012]), V.add(e, [s * 0.006, -0.07, 0.02]), V.add(e, [s * 0.016, -0.125, 0.012]), V.add(e, [s * 0.012, -0.17, 0.02])];
  list.push(rope(pts, [[0.012, 0.0022], [0.013, 0.002], [0.012, 0.002], [0.009, 0.0018]].map(r => r[0]), { n: 10, paint: W, bone, k: 0.002 }));
  return list;
}

export default () => {
  const out = [];
  // Nails are solid here, grown to claws: a thin plate would come out of the baker in shards, and a hand that is cut off must be closed.
  const claw = (tip, d, under, long, bone, blunt) => rope([V.mad(tip, d, -0.008), V.mad(V.mad(tip, d, long * 0.45), under, long * 0.05), V.mad(V.mad(tip, d, long), under, long * 0.3)], blunt ? [0.0042, 0.004, 0.0032] : [0.0042, 0.0036, 0.0013], { n: 6, paint: NAIL, bone, k: 0.0016, stiff: true });
  // the left hand
  const to = V.add(WR[0], V.mul(V.norm(V.sub(P(59), WR[0])), 0.2)), palm = V.norm([-0.5, -0.1, 0.85]);
  const H = hand({ wrist: WR[0], to, palm, size: 0.235, bones: { hand: 9, fingers: 59 }, pose: 'loose', long: [1.25, 1.3, 1.28, 1.2], side: 1, spread: 1.1, ...BUILD(31), nails: false });
  out.push(make(new Group([H, ...H.tips.map((t, i) => claw(V.mad(t, palm, -0.002), V.norm(V.sub(t, P(59))), palm, 0.03 + 0.008 * noise(i * 2.3, 1, 2, 5), 59, i === 2))]), { h: 0.004, tris: 780, tris2: 180, hue: 0, name: 'the left hand' }));
  // hands for feet
  for (const s of [1, -1]) {
    const i = s > 0 ? 0 : 1, A = ANK[i], S = BUILD(33 + i), F = hand({ ...planted(A, [s * 0.1, 0, 1], 0.27), bones: { hand: 16 + i * 4, fingers: 17 + i * 4 }, side: s, long: 1.08, spread: 1.35, ...S, nails: false }), list = [
      F,
      // broken nails, worn on the stone
      ...F.tips.map((t, j) => claw([t[0], t[1] + 0.004, t[2]], V.norm([t[0] - A[0], -0.02, t[2] - A[2]]), [0, -1, 0], 0.016 + 0.006 * noise(j * 3.1, i * 2, 2, 5), 17 + i * 4, (j + i) % 2 === 0)),
      // the heel of a foot, narrow and flat below; the tendon of the calf running down into the back of it; the two knobs of the ankle
      limb([A[0], 0.19, A[2] + 0.008], [A[0], 0.075, A[2] - 0.002], [[0, 0.013, 0.015], [0.4, 0.021, 0.025], [1, 0.023, 0.032]], { paint: S.skin, bone: [[15 + i * 4, 0], [15 + i * 4, 0.5], [16 + i * 4, 1]], k: 0.014 }),
      ball([A[0], 0.031, A[2] - 0.03], [0.0225, 0.0275, 0.036], { paint: S.skin, bone: 16 + i * 4, k: 0.022 }),
      rope([[A[0], 0.31, A[2] + 0.012], [A[0], 0.2, A[2] - 0.016], [A[0], 0.11, A[2] - 0.041], [A[0], 0.045, A[2] - 0.055]], [0.009, 0.0105, 0.0095, 0.013], { n: 10, paint: S.skin, bone: [[15 + i * 4, 0], [15 + i * 4, 0.6], [16 + i * 4, 1]], k: 0.013 }),
      ball([A[0] + 0.0245, 0.122, A[2] + 0.004], [0.0105, 0.0155, 0.0135], { paint: S.skin, bone: 16 + i * 4, k: 0.009 }), ball([A[0] - 0.0245, 0.128, A[2] + 0.008], [0.0105, 0.0155, 0.0135], { paint: S.skin, bone: 16 + i * 4, k: 0.009 }),
    ];
    out.push(make(new Group(list), { h: 0.0042, tris: 700, tris2: 160, hue: 0, name: 'a foot' }));
  }
  out.push(make(new Group([linen(0), linen(1)]), { h: 0.004, tris: 260, tris2: 70, hue: 0, name: 'the linen' }));
  // the kneeling board, and the cord that ties the left foot to it
  const A = ANK[0], OAK = wood({ kind: 'oak', worm: 0.6, checks: 0.6, green: 0.4, axis: 'x', seed: 5 });
  const board = [
    box([A[0] + 0.01, 0.012, A[2] + 0.06], [0.1, 0.011, 0.062], 0.003, { paint: OAK, bone: 16, k: 0.001, stiff: true }),
    ...[0.02, 0.09].map((z, j) => rope([[A[0] - 0.1, 0.004, A[2] + z], [A[0] - 0.095, 0.03, A[2] + z], [A[0] - 0.03, 0.062 - j * 0.012, A[2] + z + 0.004], [A[0] + 0.06, 0.058 - j * 0.014, A[2] + z], [A[0] + 0.112, 0.03, A[2] + z], [A[0] + 0.115, 0.004, A[2] + z]], 0.0045, { n: 14, paint: ROPE(7 + j, { r: 0.0045 }), bone: 16, k: 0.001 })),
  ];
  // a few barnacles where nothing has moved for years: on the board, the tied ankle, the left shoulder
  [[A[0] + 0.07, 0.024, A[2] + 0.1, 0, 1, 0, 16], [A[0] - 0.05, 0.024, A[2] + 0.105, 0, 1, 0, 16], [A[0] + 0.085, 0.024, A[2] + 0.03, 0.2, 1, 0, 16], [A[0] + 0.03, 0.13, A[2] - 0.02, 0.8, 0.3, -0.5, 16], [A[0] + 0.028, 0.165, A[2] - 0.012, 0.9, 0.1, -0.3, 15], [0.2, 1.672, -0.03, 0.2, 1, -0.2, 7], [0.228, 1.662, -0.045, 0.5, 0.8, -0.4, 7], [0.176, 1.676, -0.05, 0, 1, -0.5, 6]].forEach(([x, y, z, nx, ny, nz, bone], i) => {
    const n = V.norm([nx, ny, nz]), r = 0.0085 + 0.004 * noise(i * 3.3, 1, 2, 3), p = [x, y, z];
    board.push(bar(V.mad(p, n, -0.006), V.mad(p, n, r * 0.95), r * 1.2, r * 0.5, { paint: barnacle({ seed: i, size: r }), bone, k: 0.002 }));
  });
  out.push(make(new Group(board), { h: 0.0035, tris: 340, tris2: 110, hue: 0, name: 'the board' }));
  return out;
};
export const bones = B;
