// ───────────────────────── the Devil Caulker's dials and moves ─────────────────────────
// Places for his hands are given as he was sculpted: standing, arms a little out, facing +z, 2.2 m to the crown. They ride on his chest, so what the body does the arms do.
const CLK = new Dials({
  x: 1,
  y: 1, // of the hips. Under a floor: from its underside
  z: 1,
  lay: [1, 'deg'], // + falls forward on his face, − lies on his back
  pin: 1, // 1 he hinges about his feet, 0 about his hips
  turn: [1, 'deg'], // round on the spot: 90 and only his edge is to be seen
  roll: [1, 'deg'],
  nod: [3, 'deg'], // belly, chest, neck
  bow: [3, 'deg'], // the same to the side, in his own plane, + to his right
  twist: [1, 'deg'],
  head: [2, 'deg'], // nod, and tilt in his plane
  jaw: [1, 'deg'],
  L: 3, // wrists
  R: 3,
  wL: [2, 'deg'], // nod and tilt of the hand
  wR: [2, 'deg'],
  mal: [1, 'deg'], // the mallet in his fist
  legs: 1, // 1: they go with the body instead of standing
  sink: 1, // so far down through the floor
  uR: 3, // under a floor: how high the right hand stands over it, how far along, and whether it has let go (0..1)
  uL: 3,
});
const CLK_ALL = { x: 0, y: -0.03, z: 0, lay: 0, pin: 1, turn: 12, roll: 0, nod: [9, 7, -6], bow: [0, 0, 0], twist: -6, head: [4, 0], jaw: 6, L: [0.6, 0.72, 0.16], R: [-0.66, 0.82, 0.34], wL: [0, 0], wR: [-14, 0], mal: 0, legs: 0, sink: 0, uR: [-0.3, 0, 0], uL: [-0.3, 0, 0] };
const CLK_ON = CLK.pose(CLK_ALL),
  // alone he hangs from nothing, like a coat on a nail
  CLK_EASE = CLK.pose({ ...CLK_ALL, turn: 0, twist: 0, nod: [10, 16, 24], head: [22, 14], jaw: 14, L: [0.4, 0.58, 0.08], R: [-0.42, 0.58, 0.1], wR: [0, 0] }),
  CLK_FLAT = { x: 0, y: 0.045, z: 0, lay: -90, pin: 0, turn: 0, roll: 0, nod: [0, 0, 0], twist: 0, head: [0, -8], jaw: 4, L: [0.82, 1.62, 0.02], R: [-0.95, 1.5, 0.02], wL: [0, 0], wR: [0, 0], legs: 1 },
  CLK_UNDER = CLK.pose({ ...CLK_ALL, ...CLK_FLAT, y: -0.06, L: [0.95, 2.2, 0], R: [-0.95, 2.2, 0], legs: 0 }),
  CLK_MOVES = {},
  CLK_BELOW = {}; // what he does from under a floor
{
  const all = CLK_ALL,
    K = (n, d, keys, o) => (CLK_MOVES[n] = CLK.clip(n, d, CLK_ON, keys, o)),
    U = (n, d, keys, o) => (CLK_BELOW[n] = CLK.clip(n, d, CLK_UNDER, keys, o));
  // off the ground like a wet sheet, the chest first and the head last
  K('emerge', 1.5, [
    [0, { ...CLK_FLAT, pin: 1, y: 0.02 }],
    [0.3, { lay: -78, pin: 1, y: 0.03, nod: [26, 34, -30], head: [-46, 0], L: [0.8, 1.2, -0.25], R: [-0.85, 1.2, -0.25], legs: 1 }],
    [0.68, { lay: -38, nod: [34, 34, -20], head: [-52, 10], jaw: 34, L: [0.62, 0.9, -0.3], R: [-0.66, 0.9, -0.3], legs: 0.8 }],
    [0.98, { lay: 9, nod: [-14, -10, 10], head: [26, -6], jaw: 40, L: [0.8, 1.1, 0.35], R: [-0.85, 1.2, 0.5], legs: 0 }],
    [1.5, all],
  ], { cues: [{ at: 0.02, snd: 'caulkerPeel', v: 1 }] });
  K('notice', 1.0, [
    [0, { nod: [10, 16, 24], head: [22, 14], jaw: 14 }],
    [0.28, { nod: [-6, -8, -14], head: [-16, -18], jaw: 2, L: [0.5, 0.75, 0], R: [-0.55, 0.9, 0.1] }],
    [0.62, { nod: [-2, -4, -8], head: [-6, 12], jaw: 30, turn: 34 }],
    [1.0, all],
  ]);
  K('hit', 0.46, [
    [0, all],
    [0.09, { z: -0.12, nod: [-20, -26, -20], head: [-24, 14], jaw: 34, L: [0.85, 1.0, -0.3], R: [-0.9, 1.1, -0.2] }],
    [0.46, all],
  ]);
  // the irons, flat, from the side
  K('slap', 1.12, [
    [0, all],
    [0.3, { turn: -46, twist: -26, z: -0.12, nod: [2, 0, 0], bow: [6, 8, 0], R: [-1.25, 1.55, -0.5], wR: [-30, 20], L: [0.55, 0.9, 0.4], head: [0, -10] }],
    [0.42, { turn: -52, twist: -30, R: [-1.2, 1.6, -0.62], wR: [-40, 24] }],
    [0.54, { turn: 14, twist: 16, z: 0.12, nod: [14, 12, 0], bow: [-4, -6, 0], R: [-0.5, 1.28, 1.2], wR: [10, 0], jaw: 34 }],
    [0.64, { turn: 42, twist: 30, z: 0.16, R: [0.3, 1.1, 1.15], wR: [36, -10] }],
    [1.12, all],
  ], { root: [[0, 0], [0.4, -0.06], [0.64, 1.0]], reach: 1.35, hit: [[0.53, 0.7]], dmg: 13, uses: 'armR',
    use: { near: 0.2, far: 2.2, arc: 0.9, w: 1.2, cost: 12, cool: 2, tags: ['answer', 'punish', 'opener'] }, next: { mallet: 1, backlap: 0.8, edge: 0.5 }, link: 0.74 });
  K('backlap', 1.0, [
    [0, { turn: 40, twist: 24, R: [0.25, 1.12, 0.9] }],
    [0.26, { turn: 50, twist: 34, R: [0.42, 1.3, 0.5], wR: [44, -20], bow: [-8, -8, 0] }],
    [0.38, { turn: -8, twist: -14, z: 0.1, nod: [12, 10, 0], R: [-0.75, 1.36, 1.25], wR: [-20, 10], bow: [4, 4, 0], jaw: 30 }],
    [0.46, { turn: -30, twist: -24, R: [-1.3, 1.3, 0.35], wR: [-30, 16] }],
    [1.0, all],
  ], { root: [[0, 0], [0.24, 0], [0.48, 0.8]], reach: 1.2, hit: [[0.35, 0.53]], dmg: 12, uses: 'armR', peak: 0.24,
    use: { near: 0.2, far: 2.0, arc: 1.2, w: 0.3, cost: 11, cool: 3, tags: ['answer'] }, next: { mallet: 0.9, edge: 0.4 }, link: 0.62 });
  // the mallet, from as high as he can get it
  K('mallet', 1.62, [
    [0, all],
    [0.4, { y: 0.03, z: -0.12, turn: 20, twist: 20, nod: [-10, -12, -8], bow: [8, 8, 4], L: [0.66, 2.35, -0.3], wL: [-30, 0], mal: -40, head: [-10, -8], jaw: 20 }],
    [0.7, { y: 0.06, z: -0.16, turn: 24, twist: 24, nod: [-16, -16, -10], L: [0.6, 2.55, -0.42], wL: [-50, 0], mal: -60 }],
    [0.82, { y: -0.06, z: 0.12, turn: -4, twist: -10, nod: [16, 14, 6], bow: [-4, -6, 0], L: [0.24, 1.25, 1.12], wL: [10, 0], mal: 20, jaw: 40 }],
    [0.88, { y: -0.18, z: 0.18, turn: -10, twist: -14, nod: [28, 22, 8], L: [0.16, 0.5, 1.12], wL: [30, 0], mal: 34 }],
    [1.1, { y: -0.17, z: 0.18, nod: [28, 22, 8], L: [0.16, 0.5, 1.1], wL: [28, 0], mal: 30 }],
    [1.62, all],
  ], { root: [[0, 0], [0.68, -0.1], [0.9, 1.0]], reach: 1.35, hit: [[0.82, 0.96]], dmg: 23, kind: 'heavy', peak: 0.7, uses: 'armL', slam: 0.92,
    use: { near: 0.3, far: 2.5, arc: 0.55, w: 1, cost: 20, cool: 4, tags: ['punish', 'patient'] }, feint: { slap: 1, edge: 0.6, '': 0.3 } });
  // He turns, and there is nothing of him to see but an edge. Then the edge comes
  K('edge', 1.25, [
    [0, all],
    [0.24, { turn: 84, twist: 0, nod: [0, 0, 0], bow: [-6, -8, -6], L: [0.75, 1.1, 0], R: [-0.55, 1.35, 0.1], head: [0, -10], jaw: 0, wR: [0, 0] }],
    [0.46, { turn: 90, x: 0, bow: [-10, -12, -8], L: [0.95, 1.2, 0], R: [-0.42, 1.38, 0.05], wR: [0, 40] }],
    [0.56, { turn: 90, bow: [12, 12, 8], L: [1.2, 1.25, 0], R: [-1.5, 1.42, 0], wR: [0, 44], jaw: 24 }],
    [0.74, { turn: 90, bow: [14, 14, 8], R: [-1.52, 1.4, 0], wR: [0, 44] }],
    [1.25, all],
  ], { root: [[0, 0], [0.44, -0.2], [0.62, 1.9], [0.8, 2.3]], reach: 1.05, least: 0.4, most: 1.6, stop: 0.2, hit: [[0.54, 0.74]], dmg: 17, uses: 'armR', peak: 0.46, thin: [0.2, 0.8],
    use: { near: 1.3, far: 4.6, arc: 0.45, w: 1.1, cost: 17, cool: 5, tags: ['chase', 'opener', 'patient'] }, next: { backlap: 0.5 }, link: 0.95 });
  // He stops standing up. That is all he does, and it is as wide as a door and longer
  K('door', 2.9, [
    [0, all],
    [0.42, { y: 0.03, turn: 0, twist: 0, nod: [-6, -8, -10], L: [0.95, 1.9, 0], R: [-0.95, 1.9, 0], wL: [0, 0], wR: [0, 0], head: [-14, 0], jaw: 40 }],
    [0.86, { lay: -9, nod: [-8, -10, -12], L: [1.0, 2.0, -0.05], R: [-1.0, 2.0, -0.05], legs: 0.2 }],
    [1.02, { lay: 34, nod: [-4, -6, -8], legs: 0.7 }],
    [1.16, { lay: 88, y: 0.06, nod: [0, 0, 0], head: [0, 0], L: [1.0, 1.9, 0.02], R: [-1.0, 1.9, 0.02], legs: 1 }],
    [1.95, { lay: 88, y: 0.06, nod: [0, 0, 0], jaw: 8, legs: 1 }],
    [2.3, { lay: 52, nod: [-20, -26, 10], L: [0.7, 1.25, 0.5], R: [-0.7, 1.25, 0.5], legs: 0.8, jaw: 20 }],
    [2.62, { lay: 8, nod: [20, 14, 4], L: [0.6, 0.9, 0.3], R: [-0.62, 0.9, 0.4], legs: 0.1 }],
    [2.9, all],
  ], { root: [[0, 0], [0.9, 0.12], [1.16, 0.5]], reach: 1.5, hit: [[1.05, 1.2]], dmg: 27, kind: 'slam', peak: 0.86, slam: 1.16, parry: false, hold: 0.25, swing: 'caulkerGust',
    lands: [[1.16, 2.1, 'caulkerDoor', 1]],
    use: { near: 0.3, far: 2.6, arc: 0.5, w: 0.9, cost: 26, cool: 8, tags: ['punish', 'patient', 'opener'] } });
  // wide open, and shut again
  K('wrap', 1.7, [
    [0, all],
    [0.4, { turn: 0, twist: 0, y: 0.05, nod: [-10, -14, -10], L: [1.12, 1.95, -0.25], R: [-1.12, 1.95, -0.25], wR: [0, 0], head: [-14, 0], jaw: 44 }],
    [0.68, { nod: [-14, -18, -12], L: [1.15, 1.9, -0.4], R: [-1.15, 1.9, -0.4] }],
    [0.86, { z: 0.16, nod: [14, 14, 6], L: [0.42, 1.35, 0.95], R: [-0.42, 1.35, 0.95], wL: [40, 0], wR: [40, 0] }],
    [1.0, { z: 0.16, nod: [20, 20, 10], L: [0.05, 1.25, 0.62], R: [-0.05, 1.35, 0.62], wL: [60, 0], wR: [60, 0] }],
    [1.7, all],
  ], { root: [[0, 0], [0.66, -0.08], [0.98, 1.25]], reach: 0.6, most: 1.6, stop: 0.05, hit: [[0.92, 1.07]], dmg: 6, parry: true, peak: 0.68, hug: true,
    use: { near: 0.3, far: 2.6, arc: 0.45, w: 0.8, cost: 20, cool: 11, tags: ['patient', 'punish'] } });
  K('hug', 2.3, [
    [0, { z: 0.16, turn: 0, twist: 0, nod: [20, 20, 10], L: [0.05, 1.25, 0.62], R: [-0.05, 1.35, 0.62], wL: [60, 0], wR: [60, 0], jaw: 10 }],
    [0.5, { nod: [24, 26, 16], L: [-0.12, 1.2, 0.56], R: [0.12, 1.3, 0.56], jaw: 0, head: [14, 0] }],
    [1.0, { nod: [28, 30, 18], L: [-0.18, 1.12, 0.5], R: [0.18, 1.22, 0.5], roll: 5 }],
    [1.5, { nod: [24, 28, 18], L: [-0.14, 1.2, 0.54], R: [0.14, 1.3, 0.54], roll: -5 }],
    [2.0, { nod: [28, 30, 20], L: [-0.18, 1.12, 0.5], R: [0.18, 1.22, 0.5], roll: 4 }],
    [2.3, { nod: [-10, -12, -8], L: [0.9, 1.5, 0], R: [-0.9, 1.6, 0], wL: [0, 0], wR: [0, 0] }],
  ], { hit: [[2.25, 2.26]], edge: false, dmg: 0, swing: false, hold: 0, track: 0, peak: 0.05, release: 0.1, trail: false });
  // A plug of tow and pitch out of his mouth, for the leak: your lantern
  K('plug', 1.5, [
    [0, all],
    [0.34, { L: [0.18, 1.86, 0.26], wL: [30, 40], head: [-6, 10], jaw: 46, nod: [4, 4, -8], mal: 60 }],
    [0.56, { L: [0.2, 1.78, 0.32], wL: [30, 30], head: [-14, 14], jaw: 50 }],
    [0.8, { turn: 34, twist: 20, L: [0.95, 1.9, -0.45], wL: [-40, 0], nod: [-8, -8, -4], jaw: 8 }],
    [0.92, { turn: -14, twist: -16, z: 0.08, L: [0.45, 1.5, 1.05], wL: [30, 0], nod: [14, 10, 2] }],
    [1.5, all],
  ], { hit: [[0.9, 0.91]], edge: false, dmg: 0, uses: 'armL', throws: 0.9, peak: 0.8, release: 0.86, track: 1.4, swing: 'caulkerSwing',
    use: { near: 2.6, far: 8, arc: 0.6, w: 1, cost: 14, cool: 12, tags: ['patient', 'chase', 'opener'], when: m => !Dark.on } });
  // through the seam, and gone
  K('seep', 1.25, [
    [0, all],
    [0.3, { turn: 0, twist: 0, nod: [-4, -4, -4], L: [0.5, 1.7, 0], R: [-0.5, 1.7, 0], wR: [0, 0], head: [-10, 0], jaw: 4 }],
    [0.5, { sink: 0.1, L: [0.34, 2.3, 0], R: [-0.34, 2.3, 0], legs: 1, nod: [0, 0, 0] }],
    [1.25, { sink: 2.75, L: [0.2, 2.75, 0], R: [-0.2, 2.75, 0], legs: 1, nod: [0, 0, 0] }],
  ], { hit: [[1.2, 1.21]], edge: false, dmg: 0, swing: false, hold: 0, track: 0, peak: 0.1, release: 0.12, trail: false,
    use: { near: 0, far: 9, arc: 3.2, w: 1.1, cost: 6, cool: 9, tags: ['escape', 'patient'], when: m => m.f.seams(), score: m => (m.f.sealed ? 0.8 : 1.5) * (m.f.hp < m.f.maxHp * 0.6 ? 1.7 : 1) } });
  // and out of it again: a hand first, slapped down flat, and then all of him at once
  K('rise', 1.15, [
    [0, { sink: 2.75, turn: 0, twist: 0, nod: [0, 0, 0], L: [0.2, 2.75, 0], R: [-0.2, 2.75, 0], wR: [0, 0], legs: 1 }],
    [0.3, { sink: 1.9, L: [0.3, 2.7, 0], R: [-0.75, 2.0, 0], legs: 1 }],
    [0.45, { sink: 1.75, R: [-0.95, 1.85, 0.05] }],
    [0.78, { sink: -0.08, L: [0.7, 1.9, 0], R: [-0.7, 1.9, 0], legs: 0.8, nod: [-6, -8, -8], jaw: 44 }],
    [1.15, { sink: 0, legs: 0, turn: 0, nod: [6, 6, 0], L: [0.7, 1.1, 0.2], R: [-0.75, 1.2, 0.3], jaw: 20 }],
  ], { hit: [[0.6, 0.78]], edge: false, dmg: 0, swing: false, hold: 0, track: 0, peak: 0.1, release: 0.12, trail: false, cues: [{ at: 0.42, snd: 'caulkerSlap', v: 0.9 }, { at: 0.5, snd: 'caulkerPeel', v: 1, r: 1.1 }], next: { slap: 1, mallet: 0.6, door: 0.5, backlap: 0.4 }, link: 1.05 });
  K('open', 3, [
    [0, all],
    [0.16, { z: -0.1, nod: [-24, -30, -30], head: [-40, 10], jaw: 46, L: [1.05, 1.5, -0.3], R: [-1.05, 1.5, -0.3] }],
    [0.6, { y: -0.42, nod: [30, 40, 34], head: [40, 20], jaw: 34, L: [0.5, 0.5, 0.5], R: [-0.55, 0.45, 0.55], roll: 7, bow: [6, 8, 6] }],
    [2.4, { y: -0.44, nod: [32, 42, 36], head: [44, 14], jaw: 30, L: [0.5, 0.48, 0.5], R: [-0.55, 0.45, 0.55], roll: 5, bow: [5, 7, 6] }],
    [3, all],
  ], { lands: [[0.55, 0.5, 'caulkerSlap', 0.6]] });
  K('spit', 1.6, [
    [0, { y: -0.42, nod: [30, 40, 34], jaw: 30 }],
    [0.3, { y: -0.1, nod: [-16, -22, -26], head: [-34, 0], jaw: 50, L: [0.6, 1.3, 0.8], R: [-0.6, 1.3, 0.8] }],
    [1.0, { y: -0.14, nod: [-10, -16, -20], head: [-26, 8], jaw: 44, L: [0.4, 1.2, 0.9], R: [-0.4, 1.2, 0.9] }],
    [1.6, { y: -0.42, nod: [30, 40, 34], jaw: 30 }],
  ]);
  // he folds, from the knees up, like something let go of over a chair, and lies as flat as he ever was
  K('die', 2.4, [
    [0, all],
    [0.3, { nod: [-18, -24, -24], head: [-30, 10], jaw: 46, L: [0.8, 1.3, -0.3], R: [-0.8, 1.3, -0.2] }],
    [0.85, { y: -0.6, nod: [40, 30, 10], head: [20, 14], L: [0.6, 0.6, 0.4], R: [-0.6, 0.6, 0.4], jaw: 20 }],
    [1.25, { lay: 60, y: -0.05, pin: 1, nod: [30, 24, 10], legs: 0.8 }],
    [1.6, { lay: 88, y: 0.05, nod: [0, 0, 0], head: [0, 0], L: [0.9, 1.7, 0.02], R: [-0.75, 1.9, 0.02], legs: 1, jaw: 10 }],
    [2.4, { lay: 88, y: 0.045, nod: [0, 0, 0], legs: 1 }],
  ], { dead: true, lands: [[1.55, 1, 'caulkerDoor', 0.7]] });

  // ───── from under a floor. uR and uL: [height over the floor, along the seam, let go]
  // four irons up through the seam and along it
  U('reap', 1.75, [
    [0, { uR: [-0.35, -0.9, 0] }],
    [0.4, { uR: [-0.3, -0.95, 1], uL: [-0.12, 0, 0] }],
    [0.62, { uR: [-0.22, -0.95, 1] }],
    [0.72, { uR: [0.72, -0.95, 1], jaw: 30 }],
    [0.84, { uR: [0.7, -0.8, 1] }],
    [1.14, { uR: [0.66, 1.0, 1] }],
    [1.3, { uR: [0.5, 1.08, 1] }],
    [1.45, { uR: [-0.35, 0.9, 1] }],
    [1.75, { uR: [-0.35, 0.4, 0] }],
  ], { hit: [[0.7, 1.18]], dmg: 15, kind: 'light', peak: 0.62, uses: 'armR', swing: 'caulkerReap' });
  // a hand comes up and feels about on the boards
  U('ankle', 2.7, [
    [0, { uL: [-0.35, 0, 0] }],
    [0.3, { uL: [-0.2, 0, 1] }],
    [0.5, { uL: [0.34, 0, 1] }],
    [0.72, { uL: [0.1, -0.24, 1] }],
    [0.86, { uL: [0.2, -0.05, 1] }],
    [1.0, { uL: [0.08, 0.26, 1] }],
    [1.16, { uL: [0.2, 0.05, 1] }],
    [1.32, { uL: [0.08, -0.12, 1] }],
    [2.1, { uL: [0.16, 0.1, 1] }],
    [2.35, { uL: [-0.35, 0, 1] }],
    [2.7, { uL: [-0.35, 0, 0] }],
  ], { hit: [[0.66, 2.1]], dmg: 3, edge: false, peak: 0.3, uses: 'armL', swing: false });
  U('drag', 2.4, [
    [0, { uL: [0.12, 0, 1] }],
    [0.3, { uL: [0.0, 0, 1], uR: [-0.3, -0.45, 0] }],
    [0.95, { uL: [0.02, 0, 1], uR: [-0.25, -0.45, 1] }],
    [1.15, { uL: [0.0, 0, 1], uR: [-0.25, -0.42, 1] }],
    [1.25, { uR: [0.75, -0.3, 1], jaw: 40 }],
    [1.55, { uL: [0, 0, 1], uR: [0.6, -0.28, 1] }],
    [1.75, { uL: [-0.3, 0, 1], uR: [-0.35, -0.3, 1] }],
    [2.4, { uL: [-0.35, 0, 0], uR: [-0.35, 0, 0] }],
  ], { hit: [[1.2, 1.4]], dmg: 14, edge: false, peak: 0.95, swing: false, stabs: 1.25 });
  // two knocks, for luck. Then the third
  U('rap', 1.6, [
    [0, { uL: [-0.3, 0, 0] }],
    [0.3, { uL: [-0.55, 0, 1], mal: -30 }],
    [0.42, { uL: [-0.14, 0, 1], mal: 10 }],
    [0.52, { uL: [-0.5, 0, 1], mal: -30 }],
    [0.66, { uL: [-0.14, 0, 1], mal: 10 }],
    [0.98, { y: -0.2, uL: [-0.95, 0, 1], mal: -60 }],
    [1.12, { y: -0.03, uL: [-0.06, 0, 1], mal: 30, jaw: 40 }],
    [1.6, { uL: [-0.3, 0, 0] }],
  ], { hit: [[1.1, 1.16]], dmg: 14, kind: 'heavy', edge: false, peak: 0.98, uses: 'armL', swing: false, knock: [0.42, 0.66, 1.12] });
  // hot pitch, let up along the seam
  U('pay', 1.7, [
    [0, { uR: [-0.3, -1.1, 0] }],
    [0.5, { uR: [-0.08, -1.2, 1], jaw: 30 }],
    [1.35, { uR: [-0.08, 1.2, 1], jaw: 44 }],
    [1.7, { uR: [-0.3, 1.0, 0] }],
  ], { hit: [[1.34, 1.35]], dmg: 0, edge: false, peak: 0.5, swing: false, pays: [0.5, 1.35] });
  // tow in the hole, pitch over it, the thumb along it. He is as good as he was
  U('mend', 2.6, [
    [0, {}],
    [0.5, { L: [0.2, 1.5, -0.2], uL: [-0.5, 0, 1], jaw: 40 }],
    [1.0, { uL: [-0.4, 0.1, 1], jaw: 10 }],
    [1.5, { uL: [-0.5, -0.1, 1] }],
    [2.0, { uL: [-0.4, 0.1, 1] }],
    [2.6, {}],
  ], { hit: [[2.2, 2.21]], dmg: 0, edge: false, peak: 0.4, swing: false, heals: 1.9 });
}
