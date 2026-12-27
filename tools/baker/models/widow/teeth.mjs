// Her teeth: glass needles, longer than they need to be, folded inward so that what has come in does not go out again. From the street they are a border of white lace.
// On some of them there is a ring. She takes those off carefully, looks inside for the names, and keeps the ones that are not his where she will not lose them
import { Group, JAW, LAY, LIP, N, PI, V, abs, clamp, cos, frame, hash, lerp, mixIn, noise, ring, rope, sin, smooth } from './_rig.mjs';
import { make } from '../../mesh.mjs';
import { brass, silver } from '../../matter.mjs';

const GLASS = (o, l) => ({
  c: [0.74, 0.71, 0.6], rough: 0.13, soft: 0.85, lay: LAY.ivory, scl: 9,
  fine: (x, y, z) => 0.00035 * noise(x * 160, y * 60, z * 160, 5),
  look(t, x, y, z) {
    // brown where it stands in the gum, clear as horn halfway, milk-white at the point
    const h = clamp(V.len(V.sub([x, y, z], o)) / l), n = noise(x * 90, y * 40, z * 90, 3);
    mixIn(t, [0.36, 0.23, 0.15], smooth(0.34, 0.04, h + 0.1 * n) * 0.85, 0.3);
    mixIn(t, [0.5, 0.52, 0.46], smooth(0.2, 0.45, h) * smooth(0.85, 0.55, h) * 0.5, 0.1);
    mixIn(t, [0.9, 0.88, 0.8], smooth(0.7, 1, h) * 0.6, 0.12);
    mixIn(t, [0.3, 0.17, 0.11], smooth(0.16, 0.03, abs(((h * 5 + 0.4 * n) % 1) - 0.5)) * 0.16);
  },
});
const GOLD = brass({ polish: 0.85, brown: 0.25, green: 0, wear: 0.7, grime: 0.35, seed: 3 }), SILVER = silver({ seed: 2 });
export const one = (p, out, down, l, r, bone, lean) => {
  // it goes out a little as it leaves the gum, then hooks back
  const q = (o, d) => V.add(V.mad(p, out, (o + lean[0] * d) * l), [lean[1] * d * l, down * d * l, 0]), P = [q(-0.02, -0.1), q(0.045, 0.22), q(0.06, 0.5), q(0.0, 0.8), q(-0.1, 1)];
  return { P, s: rope(P, [r, r * 0.92, r * 0.68, r * 0.36, r * 0.05], { n: 11, paint: GLASS(p, l), bone, k: 0.003, stiff: true }) };
};
export default () => {
  const L = [], keep = { 5: 0, 9: 1, 14: 0, 18: 2, 21: 0 };
  let no = 0;
  for (const up of [1, 0]) {
    const lip = up ? LIP : JAW, bone = up ? N.up : N.low, down = up ? -1 : 1;
    // two rows: the one that is seen, and the one that is waiting
    for (const [n, back, len] of [[up ? 31 : 27, up ? 0.016 : 0.03, 1], [17, up ? 0.062 : 0.078, 0.62]]) for (let i = 0; i < n; i++) {
      const h = (k, s = 0) => hash(i, k + up * 7, n, 60 + s), a = (((i + 0.5) / n) * 2 - 1) * 1.45 + 0.05 * (h(1) - 0.5), e = lip(a), o = [sin(a), 0, cos(a)];
      if (h(2) < 0.07) continue; // lost, and it will be back
      // a few very long ones, many short
      const l = len * (0.056 + 0.08 * h(3) ** 1.5 + (h(4) < 0.26 ? 0.062 : 0)) * (1.05 - 0.38 * smooth(0.6, 1.45, abs(a))) * (up ? 1 : 1.12), p = V.add(V.mad(e, o, -back), [0, down * 0.008, 0]);
      const t = one(p, o, down, l, 0.0042 + 0.032 * l, bone, [0.35 * (h(5) - 0.5), 0.4 * (h(6) - 0.5)]);
      L.push(t.s);
      if (len === 1 && l > 0.085 && no in keep) {
        // a ring, as far on as it would go
        const u = 0.42 + 0.16 * h(8), c = V.lerp(t.P[1], t.P[2], (u - 0.22) / 0.28), d = V.norm(V.sub(t.P[2], t.P[1])), F = frame(d, o), R = 0.0098, tip = V.norm(V.add(d, V.mul(F[0], 0.35)));
        L.push(ring(c, R, 0.0021, { to: tip, paint: keep[no] === 1 ? SILVER : GOLD, bone, k: 0.0005, stiff: true }));
        if (keep[no] === 2) L.push(ring(V.mad(c, d, 0.006), R * 0.98, 0.0017, { to: V.norm(V.add(d, V.mul(F[2], 0.3))), paint: SILVER, bone, k: 0.0005, stiff: true }));
      }
      no += len === 1 && l > 0.085;
    }
  }
  return make(new Group(L, { k: 0.002 }), { h: 0.0032, tris: 5200, tris2: 1100, name: 'widow, teeth', hue: 0, melt: 0, edge: 0.08 });
};
export const fine = 1.2;
void PI; void lerp;
