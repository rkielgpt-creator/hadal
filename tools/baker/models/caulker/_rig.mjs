// The Devil Caulker's bones, and the press he went through. Limbs are made in the round, as they were, and then pressed: `flat` is the ship that settled on him.
const { tanh, exp, max, min, sin, abs } = Math;

// limbs in the round, in metres, before
const L = { sh: [0.24, 1.52, 0], el: [0.62, 1.2, 0], wr: [0.93, 0.84, 0], fi: [1.0, 0.74, 0], hi: [0.13, 0.98, 0], kn: [0.27, 0.54, 0], an: [0.31, 0.1, 0] };
export const LIMB = s => Object.fromEntries(Object.entries(L).map(([k, p]) => [k, [p[0] * s, p[1], p[2]]]));

// pressed: wider, a little longer, and hardly thicker than a hand anywhere. What stood out furthest still shows, as on a coin
const W = 1.3, H = 1.16, A = 0.015, K = 0.3, N = 4000, TOP = 0.12;
const down = z => A * tanh(z / A) + K * z, inv = new Float64Array(N + 1);
for (let i = 0, z = 0; i <= N; i++) {
  const w = (i / N) * TOP;
  for (let k = 0; k < 12; k++) z -= (down(z) - w) / (1 - tanh(z / A) ** 2 + K);
  inv[i] = z;
}
const up = w => {
  const q = abs(w), t = min((q / TOP) * N, N - 1e-6), i = Math.floor(t);
  return Math.sign(w) * (q >= TOP ? inv[N] + (q - TOP) / K : inv[i] + (inv[i + 1] - inv[i]) * (t - i));
};
export const flat = ([x, y, z]) => [x * W, y * H, down(z)];
export const round = ([x, y, z]) => [x / W, y / H, up(z)];
// the same press for what is drawn at its full width already
export const thin = ([x, y, z]) => [x, y, down(z)];
export const thick = ([x, y, z]) => [x, y, up(z)];
// where he met the planks he went into their seams, and stayed that shape
export const SEAM = [-0.735, -0.525, -0.315, -0.105, 0.105, 0.315, 0.525, 0.735];
export const seam = (x, y) => SEAM.reduce((s, q, i) => s + exp(-(((x - q - 0.007 * sin(y * 7 + i * 2)) / 0.011) ** 2)), 0);

// 0 root · 1 pelvis · 2 belly · 3 chest · 4 neck · 5 head · 6 jaw · 7 8 9 10 left arm, forearm, hand, fingers · 11 12 13 14 right · 15 16 17 left leg · 18 19 20 right · 21 the mallet · 22-24 what he keeps in his mouth
export const bones = [[0, 0, 0, -1], [0, 1.13, 0, 0], [0, 1.32, 0, 1], [0, 1.57, 0, 2], [0, 1.82, 0, 3], [-0.02, 1.95, 0, 4], [-0.01, 1.98, 0.01, 5]];
for (const s of [1, -1]) {
  const b = bones.length, l = LIMB(s);
  bones.push([...flat(l.sh), 3], [...flat(l.el), b], [...flat(l.wr), b + 1], [...flat(l.fi), b + 2]);
}
for (const s of [1, -1]) {
  const b = bones.length, l = LIMB(s);
  bones.push([...flat(l.hi), 1], [...flat(l.kn), b], [...flat(l.an), b + 1]);
}
bones.push([...flat(LIMB(1).fi), 10]);
for (let i = 0; i < 3; i++) bones.push([0.14 + 0.02 * i, 1.93 - 0.17 * i, 0.03, i ? bones.length - 1 : 6]);
