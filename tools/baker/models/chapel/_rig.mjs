// The Chapel of Ease. Its legs are towers of three people, one on the shoulders of another, in a frame of their own: feet on the ground at 0, all facing +z.
// Deck at DECK, sills under it. What each person is: hips, chest, head, thighs, shins (the lowest has feet as well), upper and lower arms.
export const DECK = 4.3, SILL = 4.05, W = 1.72, FRONT = 3.15, BACK = -3.15, WALL = 0.95; // the house stands from BACK to WALL, the porch is before it
export const FEET = [[1.22, 2.1], [-1.22, 2.1], [1.22, -2.25], [-1.22, -2.25]]; // where the four towers stand
const S = [1, -1], P = (y, z = 0) => [0, y, z];
// people: heights of what matters. arms go up to the ankles of the next, or to the sill
export const MEN = [
  { foot: 0, knee: [0.13, 0.48, 0.07], hip: [0.1, 0.87, -0.02], pelvis: P(0.91, -0.03), chest: P(1.13, -0.03), neck: P(1.31, -0.02), head: P(1.36, 0.02), sh: [0.195, 1.285, -0.02], el: [0.37, 1.33, 0.13], wr: [0.235, 1.545, 0.09], an: [0.14, 0.085, -0.02] },
  { knee: [0.13, 1.76, 0.1], hip: [0.09, 2.13, 0.0], pelvis: P(2.17, -0.01), chest: P(2.39, -0.02), neck: P(2.565, -0.01), head: P(2.61, 0.03), sh: [0.18, 2.535, -0.02], el: [0.35, 2.58, 0.12], wr: [0.225, 2.79, 0.085], an: [0.155, 1.405, -0.02] },
  { knee: [0.12, 2.99, 0.1], hip: [0.085, 3.35, 0.0], pelvis: P(3.39, -0.01), chest: P(3.59, -0.02), neck: P(3.755, 0.0), head: P(3.79, 0.05), sh: [0.17, 3.725, -0.02], el: [0.36, 3.79, 0.06], wr: [0.29, 4.0, 0.0], an: [0.145, 2.65, -0.02] },
];
export const side = (p, s) => [p[0] * s, p[1], p[2]];
// bones of one tower. The second and the third stand on the chest of whoever is under them
export const TOWER = [];
export const AT = [0, 13, 24]; // where each person begins
MEN.forEach((m, k) => {
  const b = TOWER.length, below = k ? AT[k - 1] + 1 : -1;
  TOWER.push([...m.pelvis, below], [...m.chest, b], [...m.head, b + 1]);
  for (const s of S) {
    const h = TOWER.length;
    TOWER.push([...side(m.hip, s), b], [...side(m.knee, s), h]);
    if (!k) TOWER.push([...side(m.an, s), h + 1]);
  }
  for (const s of S) {
    const a = TOWER.length;
    TOWER.push([...side(m.sh, s), b + 1], [...side(m.el, s), a]);
  }
});
export const N_TOWER = TOWER.length; // 35
// the whole: 0 root · 1 the house · 2 the bell · 3 the door · 4 its clerk’s waist, 5 chest, 6 head, 7 8 and 9 10 his arms · 11 his staff · 12 the bag on its pole · 13 the vane · from 14 the towers
export const PULPIT = [0, DECK, 2.95], CLERK = [[0, DECK + 1.02, 2.95], [0, DECK + 1.2, 2.94], [0, DECK + 1.5, 2.95]], C_SH = [0.19, DECK + 1.43, 2.94], C_EL = [0.36, DECK + 1.2, 3.02], C_WR = [0.3, DECK + 1.12, 3.24];
export const BELL = [0, DECK + 5.02, 0.35], T0 = 14;
export const bones = [[0, 0, 0, -1], [0, DECK, 0, 0], [...BELL, 1], [-0.42, DECK + 0.9, WALL, 1], [...CLERK[0], 1], [...CLERK[1], 4], [...CLERK[2], 5]];
for (const s of S) bones.push([...side(C_SH, s), 5], [...side(C_EL, s), bones.length]);
bones.push([-0.3, DECK + 1.12, 3.24, 10], [0.75, DECK - 0.42, 2.4, 1], [0, DECK + 6.35, 0.35, 1]);
if (bones.length !== T0) throw new Error('bones ' + bones.length);
FEET.forEach(([x, z]) => TOWER.forEach(b => bones.push([b[0] + x, b[1], b[2] + z, b[3] < 0 ? 0 : 0])));
FEET.forEach((f, i) => TOWER.forEach((b, j) => (bones[T0 + i * N_TOWER + j][3] = b[3] < 0 ? 0 : T0 + i * N_TOWER + b[3])));
