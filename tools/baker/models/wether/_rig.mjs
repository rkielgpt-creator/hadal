// The Wether's bones: a sheep as tall as a door is high twice over, on legs like a wading bird's. It looks along +z.
export const B = { pelvis: [0, 2.3, -0.42], spine: [0, 2.36, 0], chest: [0, 2.32, 0.38], neck: [0, 2.5, 0.6], neck2: [0, 2.9, 0.79], head: [0, 3.24, 0.88], bell: [0, 2.42, 0.85], tail: [0, 2.42, -0.74] };
// fore legs: shoulder, elbow, knee, pastern, hoof; hind legs: hip, stifle, hock, pastern, hoof
export const FORE = [[0.2, 2.2, 0.4], [0.205, 1.86, 0.28], [0.2, 1.04, 0.4], [0.2, 0.25, 0.385], [0.2, 0, 0.45]];
export const HIND = [[0.19, 2.24, -0.46], [0.225, 1.84, -0.27], [0.205, 1.12, -0.62], [0.205, 0.25, -0.51], [0.205, 0, -0.45]];
export const side = (p, s) => [p[0] * s, p[1], p[2]];
// 0 root · 1 hips · 2 back · 3 chest · 4 5 neck · 6 head · 7 8 ears · 9 the bell · 10 tail · 11 jaw
export const bones = [[0, 0, 0, -1], [...B.pelvis, 0], [...B.spine, 1], [...B.chest, 2], [...B.neck, 3], [...B.neck2, 4], [...B.head, 5], [0.12, 3.3, 0.83, 6], [-0.12, 3.3, 0.83, 6], [...B.bell, 4], [...B.tail, 1], [0, 3.15, 0.93, 6]];
// 12-15 left fore, 16-19 right fore, 20-23 left hind, 24-27 right hind: upper, lower, cannon, foot
export const LEGS = 12;
for (const [L, par] of [[FORE, 3], [HIND, 1]]) for (const s of [1, -1]) { const b = bones.length; for (let k = 0; k < 4; k++) bones.push([...side(L[k], s), k ? b + k - 1 : par]); }
// 28-51 its fleece: eight places on its back where the wool goes up, three joints each. It is under the sea, and it wants to be nearer
export const TUFTS = [[0.13, 2.62, 0.4], [-0.15, 2.64, 0.3], [0.2, 2.68, 0.1], [-0.17, 2.7, -0.02], [0.14, 2.7, -0.22], [-0.2, 2.67, -0.34], [0.17, 2.6, -0.52], [-0.08, 2.6, -0.62]], TUFT = 28, T_LINK = 0.34;
// up, a little outwards, and trailing away behind it as smoke does from somebody who walks
export const lockAt = (t, k) => [t[0] * (1 + 0.42 * k), t[1] + T_LINK * k * (1 - 0.05 * k), t[2] - 0.09 * k - 0.05 * k * k];
for (const t of TUFTS) for (let k = 0; k < 3; k++) bones.push([...lockAt(t, k), k ? bones.length - 1 : t[2] > 0.2 ? 3 : t[2] > -0.2 ? 2 : 1]);
