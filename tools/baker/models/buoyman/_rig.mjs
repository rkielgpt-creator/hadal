// The Cork Saviour's bones. He hangs from what floats: his feet are at 0, and nothing of him stands on them.
export const P = {
  pelvis: [0, 1.17, 0], belly: [0, 1.33, 0], chest: [0, 1.55, 0], neck: [0, 1.74, -0.01], head: [0, 1.83, 0.03], horn: [0, 1.805, 0.13],
  sh: [0.225, 1.74, -0.01], el: [0.47, 1.43, -0.03], wr: [0.69, 1.17, 0.02], hi: [0.095, 1.12, 0], kn: [0.135, 0.63, 0.03], an: [0.15, 0.16, -0.02],
};
export const side = (p, s) => [p[0] * s, p[1], p[2]];
// 0 root · 1 pelvis · 2 belly · 3 chest · 4 neck · 5 head · 6 the trumpet · 7 8 9 left arm · 10 11 12 right arm · 13 the gun, which slides back · 14 15 16 left leg · 17 18 19 right
export const bones = [[0, 0, 0, -1], [...P.pelvis, 0], [...P.belly, 1], [...P.chest, 2], [...P.neck, 3], [...P.head, 4], [...P.horn, 5]];
for (const s of [1, -1]) {
  const b = bones.length;
  bones.push([...side(P.sh, s), 3], [...side(P.el, s), b], [...side(P.wr, s), b + 1]);
}
bones.push([...side(P.wr, -1), 11]);
for (const s of [1, -1]) {
  const b = bones.length;
  bones.push([...side(P.hi, s), 1], [...side(P.kn, s), b], [...side(P.an, s), b + 1]);
}
// 20-34 the tails of his coat, five of three
export const TAILS = [Math.PI, 2.05, -2.05, 0.95, -0.95];
for (const a of TAILS) for (let k = 0; k < 3; k++) bones.push([Math.sin(a) * (0.15 + 0.075 * k), 1.12 - 0.23 * k, Math.cos(a) * (0.12 + 0.075 * k), k ? bones.length - 1 : 1]);
// 35-55 seven floats, each on three joints of cord. HARNESS is the ring between his shoulder blades that they are made fast to
export const HARNESS = [0, 1.77, -0.17];
// [which way round, how far out, how far up, size, kind]
export const FLOATS = [[0.3, 0.1, 1.62, 0.17, 'glass'], [2.4, 0.34, 1.3, 0.125, 'cork'], [-1.9, 0.38, 1.36, 0.14, 'glass'], [0.95, 0.4, 1.02, 0.115, 'buoy'], [-0.7, 0.36, 1.05, 0.11, 'cork'], [3.5, 0.3, 0.86, 0.1, 'glass'], [-2.7, 0.12, 1.12, 0.12, 'buoy']];
export const floatAt = ([a, r, h]) => [HARNESS[0] + Math.sin(a) * r, HARNESS[1] + h, HARNESS[2] + Math.cos(a) * r];
for (const f of FLOATS) {
  const e = floatAt(f);
  for (let k = 0; k < 3; k++) bones.push([...HARNESS.map((v, i) => v + ((e[i] - v) * k) / 2), k ? bones.length - 1 : 3]);
}
