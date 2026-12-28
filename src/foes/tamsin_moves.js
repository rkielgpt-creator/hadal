// ───────────────────────── Tamsin: her bones, her dials, and every blow she knows ─────────────────────────
// her bones, in the order they were sculpted in (tools/baker/models/tamsin/_rig.mjs)
const TB = {};
'root hips drum chest neck head jaw lids claL armL forL twiL hanL claR armR forR twiR hanR thiL shiL fooL thiR shiR fooR thuL finL tipL hammer ladle door apr0 apr1 apr2 skiA0 skiA1 skiB0 skiB1 skiC0 skiC1 skiD0 skiD1 ker0 ker1 ring bells'
  .split(' ')
  .forEach((n, i) => (TB[n] = i));

const TAM = new Dials({
  hip: 3, // where the pelvis is against standing straight: left, up, forward
  hipR: [3, 'deg'], // nod, turn, tilt
  back: [3, 'deg'], // everything above it: + bowed, + turned to her left, + tilted to her right
  puff: 1, // the bellows between belly and breast: 1 full, -1 wrung out
  neck: [1, 'deg'],
  head: [3, 'deg'],
  jaw: [1, 'deg'],
  lids: 1, // 1 shut
  R: 3, // where the right hand has hold of the hammer, in the space of the chest as it was modelled
  ham: [3, 'deg'], // which way the hammer points from there: up (past 90 is over her shoulder), round to her left, and turned in the hand
  elR: [1, 'deg'], // which way the elbow points: 0 behind, 90 out, 180 in front
  L: 3, // the left hand
  lad: [3, 'deg'], // the ladle: + nods down, + turned to her left, + tipped out over its right lip
  elL: [1, 'deg'],
  wL: [3, 'deg'], // the left wrist, when there is nothing in the hand: nod, turn, tilt
  fist: 1, // and how far it is shut
  two: 1, // 1: it has hold of the hammer too
  lf: 3, // feet in body space, for moves that place them
  lfR: [2, 'deg'],
  rf: 3,
  rfR: [2, 'deg'],
  door: 1, // 1 open
  heat: 1, // how hard the fire is blown
});
const TAM_ALL = {
  hip: [-0.02, -0.075, -0.02], hipR: [4, -12, 0], back: [9, -8, 0], puff: 0.1, neck: 2, head: [-8, 16, 0], jaw: 0, lids: 0.12,
  R: [-0.86, 1.7, 0.24], ham: [64, -38, 0], elR: 46, L: [0.7, 1.56, 0.42], lad: [0, 14, 0], elL: 36, wL: [0, 0, 0], fist: 1, two: 0,
  lf: [0.27, 0, 0.27], lfR: [10, 0], rf: [-0.29, 0, -0.2], rfR: [-26, 0], door: 0, heat: 0,
};
// the ladle is gone, and the hand that held it is on the hammer
const TAM_ALL2 = {
  ...TAM_ALL, hip: [-0.02, -0.1, -0.03], hipR: [6, -20, 0], back: [12, -16, -2], puff: 0.2, neck: 4, head: [-14, 32, 0], jaw: 5, lids: 0,
  R: [-0.52, 2.0, 0.3], ham: [50, -148, 0], elR: 62, L: [0.2, 1.9, 0.6], elL: 66, two: 1, door: 0.85, heat: 0.5, lf: [0.28, 0, 0.32], rf: [-0.31, 0, -0.24],
};
const TAM_ON = TAM.pose(TAM_ALL),
  TAM_ON2 = TAM.pose(TAM_ALL2),
  // nobody has come. She has a mould at her feet and is filling it
  TAM_REST = {
    ...TAM_ALL, hip: [0.02, -0.03, 0], hipR: [3, 6, 0], back: [8, 6, 0], neck: 14, head: [14, 0, 0], lids: 0.36, R: [-0.94, 1.42, 0.02], ham: [-32, -152, 0], elR: 26, L: [0.53, 1.92, 0.8], lad: [0, -6, 0], elL: 46, lf: [0.23, 0, 0.1], rf: [-0.24, 0, -0.08],
  },
  TAM_EASE = TAM.pose(TAM_REST);
const TAM_MOVES = {};
{
  const all = TAM_ALL,
    al2 = TAM_ALL2,
    K = (n, d, keys, o) => (TAM_MOVES[n] = TAM.clip(n, d, TAM_ON, keys, o)),
    K2 = (n, d, keys, o) => (TAM_MOVES[n] = TAM.clip(n, d, TAM_ON2, keys, o.fire ? { swing: 'tamsinFireSwing', ...o } : o)),
    one = m => m.f.phase === 1,
    two = m => m.f.phase === 2;
  // ───── nobody has come. A little of it into the mould, a tap to settle it
  K('work', 5.2, [
    [0, TAM_REST],
    [0.7, { ...TAM_REST, hip: [0.02, -0.03, 0.04], hipR: [4, 6, 0], back: [9, 3, 0], L: [0.32, 2.1, 0.75], lad: [0, -10, 16], elL: 52 }],
    [1.5, { ...TAM_REST, hip: [0.02, -0.03, 0.05], hipR: [4, 6, 0], back: [10, 2, 0], L: [0.21, 2.25, 0.7], lad: [0, -10, 58], elL: 58 }],
    [2.6, { ...TAM_REST, hip: [0.02, -0.03, 0.05], hipR: [4, 6, 0], back: [10, 3, 0], L: [0.12, 2.3, 0.66], lad: [1, -8, 72], elL: 60 }],
    [3.1, { ...TAM_REST, hip: [0.02, -0.03, 0.02], back: [8, 4, 0], L: [0.53, 1.94, 0.77], elL: 48 }],
    // on the side of it, twice, and she listens to what it says
    [3.55, { ...TAM_REST, hip: [-0.03, -0.02, -0.02], hipR: [2, -2, 0], back: [5, -8, 0], head: [18, 4, 0], L: [0.91, 1.85, 0.51], R: [-0.66, 1.55, 0.13], ham: [-4, -12, 0], elR: 52 }],
    [3.75, { ...TAM_REST, hip: [0, -0.05, 0.03], hipR: [4, 2, 0], back: [13, 3, 0], head: [16, 4, 0], L: [0.67, 1.97, 0.67], R: [-0.76, 1.77, 0.12], ham: [-24, 8, 0], elR: 50 }],
    [3.98, { ...TAM_REST, hip: [-0.02, -0.03, -0.01], hipR: [3, 0, 0], back: [8, -3, 0], head: [16, 4, 0], L: [0.8, 1.89, 0.61], R: [-0.7, 1.67, 0.13], ham: [-14, -4, 0], elR: 52 }],
    [4.16, { ...TAM_REST, hip: [0, -0.05, 0.03], hipR: [4, 2, 0], back: [13, 3, 0], head: [16, 4, 8], L: [0.67, 1.97, 0.67], R: [-0.76, 1.77, 0.12], ham: [-24, 8, 0], elR: 50 }],
    [4.5, { ...TAM_REST, hip: [-0.01, -0.03, 0], back: [9, -2, 0], head: [14, -8, 14], L: [0.6, 1.92, 0.75], R: [-0.8, 1.6, 0.1], ham: [-26, -60, 0], elR: 40 }],
    [5.2, TAM_REST],
  ]);
  // she does not look up at once. When she does she sees what sort of morning it is going to be
  K('notice', 3.3, [
    [0, TAM_REST],
    [0.7, { ...TAM_REST, head: [2, 6, 0], lids: 0.6 }],
    [1.25, { ...TAM_REST, hip: [0, -0.03, -0.02], back: [6, 0, 0], neck: 0, head: [-6, 0, 6], lids: 0, L: [0.62, 1.5, 0.4], puff: 0.8 }],
    [1.75, { hip: [-0.04, -0.03, -0.04], hipR: [2, -10, 0], back: [2, -12, -3], puff: 1.3, neck: 0, head: [-6, 18, 0], lids: 0.4, R: [-0.98, 1.6, 0.02], ham: [-24, -110, 0], elR: 36, L: [0.72, 1.55, 0.36], heat: 0.8 }],
    [2.15, { hip: [-0.05, -0.1, -0.04], hipR: [6, -16, 0], back: [14, -14, -2], puff: -0.4, neck: 4, head: [-12, 24, 0], jaw: 8, lids: 0, R: [-0.94, 1.5, 0.24], ham: [6, -66, 0], elR: 42, heat: 1.4 }],
    [2.6, { hip: [-0.02, -0.05, -0.04], hipR: [3, -12, 0], back: [5, -10, 0], puff: 0.6, head: [-8, 18, 0], jaw: 0, R: [-0.88, 1.76, 0.2], ham: [78, -40, 0], elR: 48, heat: 0.6 }],
    [3.3, all],
  ]);
  // ───── one
  K('one', 1.95, [
    [0, all],
    [0.34, { hip: [-0.07, -0.1, -0.06], hipR: [6, -24, 0], back: [14, -26, -4], head: [-10, 40, 0], R: [-0.98, 1.94, -0.2], ham: [26, -112, 0], elR: 46, L: [0.5, 1.6, 0.62], lad: [0, 4, 0], rf: [-0.36, 0, -0.36], rfR: [-48, 0], puff: 0.7 }],
    [0.64, { hip: [-0.11, -0.15, -0.1], hipR: [6, -32, 0], back: [16, -36, -6], head: [-12, 56, 0], jaw: 6, R: [-1.0, 1.98, -0.44], ham: [20, -146, 0], elR: 38, L: [0.44, 1.64, 0.72], lad: [0, 0, 0], puff: 1.2 }],
    [0.75, { hip: [-0.03, -0.14, 0.04], hipR: [8, -8, 0], back: [16, -22, -2], head: [-12, 34, 0], R: [-0.94, 1.9, 0.16], ham: [2, -104, 0], elR: 52, lf: [0.3, 0.1, 0.5], puff: 0 }],
    [0.84, { hip: [0.04, -0.17, 0.14], hipR: [10, 12, 0], back: [17, 0, 2], head: [-12, 6, 0], jaw: 20, R: [-0.62, 1.8, 0.84], ham: [-9, -38, 0], elR: 66, L: [0.86, 1.62, 0.2], lad: [0, 50, 0], lf: [0.3, 0, 0.62], puff: -0.8 }],
    [0.93, { hip: [0.06, -0.17, 0.14], hipR: [10, 24, 0], back: [16, 20, 4], head: [-10, -14, 0], R: [-0.2, 1.8, 0.92], ham: [-8, 34, 0], elR: 74, L: [1.0, 1.6, -0.06], lad: [0, 72, 0] }],
    [1.05, { hip: [0.07, -0.15, 0.1], hipR: [8, 32, 0], back: [14, 34, 5], head: [-8, -28, 0], jaw: 8, R: [0.02, 1.86, 0.74], ham: [0, 96, 0], elR: 76, rf: [-0.3, 0, 0.0], rfR: [10, 30] }],
    [1.26, { hip: [0.06, -0.13, 0.08], hipR: [7, 32, 0], back: [14, 36, 5], R: [-0.04, 2.0, 0.62], ham: [16, 124, 0], elR: 72, L: [0.96, 1.6, 0.02], lad: [0, 60, 0] }],
    [1.95, all],
  ], { feet: 1, root: [[0, 0], [0.66, -0.12], [0.92, 1.0], [1.1, 1.12]], reach: 2.15, stop: 1.0, hit: [[0.82, 1.06]], dmg: 24, kind: 'heavy', uses: 'armR', peak: 0.63, release: 0.72, big: 1,
    use: { near: 0.8, far: 3.3, arc: 0.8, w: 1.2, cost: 16, cool: 3, tags: ['opener', 'punish'], when: one }, next: { two: 1.7, back: 0.7 }, link: 1.18 });
  // two
  K('two', 2.45, [
    [0, all],
    [0.34, { hip: [0, -0.12, -0.04], hipR: [8, 8, 0], back: [12, 10, 0], head: [-14, -8, 0], R: [-0.36, 2.4, 0.5], ham: [58, 40, 0], elR: 92, L: [0.78, 1.6, 0.3], puff: 0.6 }],
    [0.68, { hip: [0, 0.01, -0.1], hipR: [-6, -4, 0], back: [-8, -6, 0], head: [2, 8, 0], jaw: 10, R: [-0.34, 3.04, 0.06], ham: [118, 10, 0], elR: 118, L: [0.92, 1.9, 0.2], lad: [0, 34, 0], puff: 1.3, lf: [0.27, 0.1, 0.3] }],
    [0.86, { hip: [0, 0.03, -0.14], hipR: [-8, -6, 0], back: [-12, -8, 0], head: [4, 10, 0], jaw: 16, R: [-0.34, 3.1, -0.04], ham: [134, 6, 0], elR: 122, puff: 1.7, lf: [0.27, 0.2, 0.4] }],
    [0.95, { hip: [0, -0.03, 0.04], hipR: [4, 0, 0], back: [6, -2, 0], head: [-10, 0, 0], R: [-0.32, 3.04, 0.48], ham: [82, 2, 0], elR: 110, puff: 0, lf: [0.28, 0.07, 0.66] }],
    [1.02, { hip: [0.02, -0.2, 0.2], hipR: [14, 6, 0], back: [24, 6, 0], head: [-26, -6, 0], jaw: 26, R: [-0.32, 2.32, 0.96], ham: [22, 0, 0], elR: 88, L: [1.0, 1.7, -0.16], lad: [0, 60, 0], lf: [0.28, 0, 0.72] }],
    [1.07, { hip: [0.03, -0.32, 0.26], hipR: [18, 8, 0], back: [32, 8, 0], head: [-36, -8, 0], R: [-0.32, 1.76, 0.92], ham: [-14, 0, 0], elR: 70, puff: -1.1 }],
    [1.5, { hip: [0.03, -0.31, 0.25], hipR: [18, 8, 0], back: [32, 7, 0], head: [-34, -8, 0], jaw: 10, R: [-0.33, 1.74, 0.9], ham: [-14, 0, 0], elR: 66, L: [0.96, 1.66, -0.06], lad: [0, 56, 0], puff: 0.2 }],
    [2.45, all],
  ], { feet: 1, root: [[0, 0], [0.7, -0.15], [1.04, 1.3]], reach: 2.35, stop: 1.0, hit: [[1.02, 1.18]], dmg: 30, kind: 'slam', slam: 1.2, uses: 'armR', peak: 0.86, release: 0.92, big: 1.3,
    use: { near: 1.0, far: 3.6, arc: 0.6, w: 0.9, cost: 24, cool: 5, tags: ['opener', 'patient', 'chase', 'punish'], when: one }, next: { low: 0.5 }, link: 1.55 });
  // back the way it came, and up
  K('back', 1.7, [
    [0, all],
    [0.3, { hip: [0.06, -0.2, -0.02], hipR: [12, 24, 0], back: [22, 30, 4], head: [-14, -40, 0], R: [-0.06, 1.72, 0.66], ham: [-16, 108, 0], elR: 70, L: [0.9, 1.5, 0.0], lad: [0, 66, 0], puff: 0.8 }],
    [0.52, { hip: [0.08, -0.24, -0.04], hipR: [13, 30, 0], back: [25, 36, 5], head: [-14, -50, 0], R: [-0.02, 1.68, 0.6], ham: [-24, 128, 0], elR: 70, puff: 1.2 }],
    [0.63, { hip: [0.02, -0.16, 0.08], hipR: [8, 8, 0], back: [14, 12, 0], head: [-14, -14, 0], jaw: 16, R: [-0.3, 1.84, 0.92], ham: [-6, 52, 0], elR: 78, L: [0.76, 1.6, 0.36], lad: [0, 30, 0], puff: 0 }],
    [0.71, { hip: [-0.02, -0.1, 0.12], hipR: [4, -10, 0], back: [6, -12, -3], head: [-10, 14, 0], jaw: 22, R: [-0.66, 2.04, 0.88], ham: [10, -8, 0], elR: 84, puff: -0.8 }],
    [0.82, { hip: [-0.06, -0.05, 0.08], hipR: [0, -28, 0], back: [0, -30, -6], head: [-6, 40, 0], R: [-0.94, 2.62, 0.34], ham: [54, -64, 0], elR: 82, L: [0.6, 1.66, 0.6], lad: [0, 0, 0] }],
    [1.05, { hip: [-0.07, -0.06, 0.04], hipR: [0, -30, 0], back: [2, -32, -6], head: [-6, 42, 0], jaw: 6, R: [-0.98, 2.5, 0.12], ham: [74, -96, 0], elR: 70 }],
    [1.7, all],
  ], { root: [[0, 0], [0.52, -0.05], [0.76, 0.85]], reach: 2.0, stop: 0.9, hit: [[0.62, 0.8]], dmg: 22, kind: 'heavy', uses: 'armR', peak: 0.5, release: 0.56, big: 0.9,
    use: { near: 0.6, far: 2.8, arc: 1.5, w: 0.9, cost: 14, cool: 4, tags: ['answer', 'punish'], when: one }, next: { two: 1 }, link: 1.0 });
  // all the way round, low enough for the ankles
  K('low', 2.7, [
    [0, all],
    [0.4, { hip: [-0.08, -0.26, -0.06], hipR: [12, -26, 0], back: [22, -26, -6], head: [-22, 44, 0], R: [-0.98, 1.68, -0.24], ham: [-6, -122, 0], elR: 34, L: [0.5, 1.6, 0.6], lad: [0, 6, 0], puff: 0.8 }],
    [0.78, { hip: [-0.1, -0.34, -0.08], hipR: [13, -34, 0], back: [26, -34, -8], head: [-24, 58, 0], jaw: 8, R: [-0.98, 1.64, -0.42], ham: [-12, -148, 0], elR: 30, L: [0.46, 1.64, 0.7], puff: 1.3 }],
    [0.94, { hip: [0, -0.34, 0.04], hipR: [14, 0, 0], back: [24, -6, 6], head: [-22, 14, 0], jaw: 20, R: [-0.98, 1.62, 0.3], ham: [-27, -74, 0], elR: 40, L: [0.98, 1.7, 0.0], lad: [0, 60, 0], puff: 0 }],
    [1.5, { hip: [0.03, -0.33, 0.04], hipR: [14, 8, 0], back: [23, 2, 8], head: [-20, -8, 0], jaw: 14, R: [-0.94, 1.62, 0.42], ham: [-27, -66, 0], elR: 44, L: [1.02, 1.74, -0.06], lad: [0, 66, 0], puff: -0.6 }],
    [1.72, { hip: [0.08, -0.22, 0.06], hipR: [10, 22, 0], back: [18, 24, 6], head: [-16, -30, 0], R: [-0.5, 1.72, 0.72], ham: [-14, 30, 0], elR: 60 }],
    [2.02, { hip: [0.09, -0.16, 0.04], hipR: [8, 24, 0], back: [16, 28, 8], head: [-12, -30, 6], jaw: 4, R: [-0.46, 1.8, 0.66], ham: [4, 56, 0], elR: 60, L: [0.86, 1.6, 0.16], lad: [0, 36, 0] }],
    [2.7, all],
  ], { spin: [[0, 0], [0.8, -26], [0.98, 10], [1.52, 334], [1.7, 360]], root: [[0, 0], [0.8, 0], [1.6, 0.9]], reach: 1.9, stop: 0.6, hit: [[0.96, 1.62]], dmg: 20, kind: 'heavy', uses: 'armR', peak: 0.76, release: 0.86, big: 1.1, track: 0.8,
    use: { near: 0, far: 2.9, arc: 3.2, w: 0.75, cost: 26, cool: 9, tags: ['answer', 'behind', 'patient'], when: one } });
  // a clog with an iron on it
  K('stamp', 1.35, [
    [0, all],
    [0.3, { hip: [0.12, -0.03, -0.06], hipR: [-4, -4, -5], back: [2, -4, 6], head: [12, 8, 0], R: [-0.96, 1.86, 0.12], ham: [74, -50, 0], rf: [-0.2, 0.52, 0.34], rfR: [-6, -14], puff: 0.9 }],
    [0.46, { hip: [0.13, -0.01, -0.09], hipR: [-7, -4, -6], back: [-2, -4, 7], head: [18, 8, 0], jaw: 8, R: [-0.98, 1.92, 0.1], ham: [80, -56, 0], rf: [-0.2, 0.66, 0.4], rfR: [-6, -20], puff: 1.2 }],
    [0.55, { hip: [0, -0.18, 0.06], hipR: [10, -2, 0], back: [18, -4, -3], head: [8, 6, 0], jaw: 18, R: [-0.9, 1.66, 0.24], ham: [56, -40, 0], rf: [-0.22, 0, 0.42], rfR: [-6, 0], puff: -0.8 }],
    [0.78, { hip: [0, -0.18, 0.05], hipR: [10, -3, 0], back: [17, -5, -2], head: [4, 8, 0], rf: [-0.22, 0, 0.42], rfR: [-6, 0], puff: 0 }],
    [1.35, all],
  ], { feet: 1, hit: [[0.53, 0.6]], edge: false, dmg: 14, kind: 'light', parry: false, swing: false, peak: 0.44, release: 0.4, slam: 0.54, trail: false,
    use: { near: 0, far: 1.5, arc: 1.3, w: 1.1, cost: 9, cool: 5, tags: ['answer'] }, next: { back: 0.7, blast: 0.8, claw: 1.2 }, link: 0.86 });
  // stand clear
  K('pour', 2.6, [
    [0, all],
    [0.45, { hip: [0.06, -0.1, -0.05], hipR: [6, 18, 0], back: [10, 24, 3], head: [-10, -34, 0], R: [-0.92, 1.56, -0.04], ham: [32, -96, 0], elR: 36, L: [0.98, 1.7, -0.06], lad: [2, 62, 0], elL: 24, puff: 0.8 }],
    [0.82, { hip: [0.08, -0.13, -0.08], hipR: [7, 24, 0], back: [12, 34, 4], head: [-12, -46, 0], jaw: 10, L: [1.02, 1.74, -0.26], lad: [2, 90, 0], elL: 20, puff: 1.2 }],
    [0.98, { hip: [0.02, -0.12, 0.05], hipR: [7, 4, 0], back: [12, 14, 0], head: [-10, -10, 0], jaw: 18, L: [0.82, 1.74, 0.62], lad: [6, 46, 52], elL: 50, lf: [0.29, 0, 0.42] }],
    [1.18, { hip: [-0.03, -0.11, 0.08], hipR: [7, -10, 0], back: [12, -8, -2], head: [-10, 14, 0], L: [0.42, 1.76, 0.86], lad: [7, -4, 86], elL: 62, R: [-0.98, 1.64, -0.2], ham: [40, -124, 0] }],
    [1.42, { hip: [-0.07, -0.11, 0.05], hipR: [6, -24, 0], back: [11, -26, -4], head: [-10, 34, 0], jaw: 8, L: [0.02, 1.8, 0.78], lad: [6, -54, 108], elL: 72, puff: -0.8 }],
    [1.7, { hip: [-0.07, -0.11, 0.03], hipR: [6, -26, 0], back: [10, -30, -4], head: [-10, 38, 0], jaw: 2, L: [-0.04, 1.82, 0.72], lad: [2, -62, 96], elL: 72 }],
    [2.05, { L: [0.4, 1.66, 0.6], lad: [0, -16, 20] }],
    [2.6, all],
  ], { feet: 1, hit: [[0.94, 1.5]], dmg: 18, kind: 'heavy', parry: false, swing: false, peak: 0.8, release: 0.88, track: 0.9, trail: false, uses: 'armL', needs: 0.45,
    use: { near: 0.8, far: 3.9, arc: 0.9, w: 1.05, cost: 14, cool: 9, tags: ['opener', 'chase'], when: m => one(m) && m.f.full > 0.44 } });
  // three of them, by the handful
  K('lob', 2.3, [
    [0, all],
    [0.42, { hip: [0.08, -0.2, -0.08], hipR: [10, 22, 0], back: [20, 24, 5], head: [-22, -30, 0], R: [-0.9, 1.72, 0.2], ham: [58, -56, 0], L: [0.98, 1.42, -0.26], lad: [8, 84, -8], elL: 14, puff: 0.9 }],
    [0.76, { hip: [0.1, -0.25, -0.1], hipR: [11, 28, 0], back: [22, 32, 6], head: [-24, -40, 0], jaw: 6, L: [0.96, 1.38, -0.42], lad: [6, 108, -10], elL: 8, puff: 1.3 }],
    [0.93, { hip: [0.0, -0.08, 0.06], hipR: [2, 0, 0], back: [4, 6, 0], head: [-10, -2, 0], jaw: 22, L: [0.7, 1.9, 0.8], lad: [-20, 14, 12], elL: 56, lf: [0.29, 0, 0.46], puff: -0.4 }],
    [1.02, { hip: [-0.02, -0.04, 0.08], hipR: [-2, -8, 0], back: [-4, -8, -2], head: [-4, 12, 0], L: [0.6, 2.3, 0.78], lad: [-46, -4, 26], elL: 72, puff: -1 }],
    [1.3, { hip: [-0.02, -0.05, 0.06], hipR: [0, -10, 0], back: [0, -12, -2], head: [-6, 16, 0], jaw: 4, L: [0.58, 2.24, 0.72], lad: [-38, -6, 10], elL: 72 }],
    [2.3, all],
  ], { feet: 1, hit: [[0.96, 0.98]], edge: false, dmg: 0, parry: false, swing: false, peak: 0.74, release: 0.9, track: 1.4, trail: false, uses: 'armL', needs: 0.3,
    use: { near: 3, far: 12, arc: 0.8, w: 1.1, cost: 12, cool: 7, tags: ['chase', 'opener'], when: m => one(m) && m.f.full > 0.3 } });
  // she hangs her whole weight on the chain, and then takes it off
  K('toll', 3.0, [
    [0, all],
    [0.4, { hip: [0, -0.16, -0.06], hipR: [10, 0, 0], back: [24, 0, 0], neck: 10, head: [4, 0, 0], R: [-0.98, 1.66, 0.12], ham: [34, -84, 0], L: [0.96, 1.6, 0.14], lad: [0, 66, 0], lids: 0.7, puff: 0.6 }],
    [0.95, { hip: [0, -0.52, -0.1], hipR: [24, 0, 0], back: [46, 0, 0], neck: 16, head: [14, 0, 0], jaw: 0, R: [-1.02, 1.74, -0.1], ham: [16, -112, 0], elR: 60, L: [1.02, 1.74, -0.06], lad: [0, 84, 0], elL: 60, lids: 1, puff: -0.6, lf: [0.34, 0, 0.2], rf: [-0.36, 0, -0.12] }],
    [1.12, { hip: [0, -0.54, -0.1], hipR: [25, 0, 0], back: [48, 0, 0] }],
    [1.28, { hip: [0, 0.03, 0], hipR: [-6, 0, 0], back: [-16, 0, 0], neck: -10, head: [-22, 0, 0], jaw: 34, R: [-1.0, 2.5, 0.2], ham: [58, -84, 0], elR: 96, L: [1.0, 2.46, 0.2], lad: [-8, 74, 0], elL: 96, lids: 0, puff: 1.8, heat: 1 }],
    [1.62, { hip: [0, 0.0, 0], hipR: [-5, 0, 0], back: [-14, 0, 0], neck: -8, head: [-20, 0, 0], jaw: 20, R: [-1.0, 2.42, 0.18], ham: [54, -84, 0], L: [1.0, 2.38, 0.18], lad: [-6, 72, 0], puff: 1.0 }],
    [2.2, { back: [2, 0, 0], head: [-8, 6, 0], jaw: 2, puff: 0 }],
    [3.0, all],
  ], { feet: 1, hit: [[1.28, 1.3]], edge: false, dmg: 0, parry: false, swing: false, peak: 0.9, release: 1, track: 0.3, trail: false, armour: 1,
    use: { near: 1.5, far: 13, arc: 3.2, w: 0.9, cost: 18, cool: 17, tags: ['patient', 'escape'], when: m => m.f.peal.lip > 2.6, score: m => (m.f.men.some(f => f.cold && !f.dead) ? 2 : 1) } });
  // the door comes open by itself when she blows on it hard enough
  K('blast', 4.6, [
    [0, all],
    [0.4, { hip: [0, -0.05, -0.08], hipR: [-2, 0, 0], back: [-8, 0, 0], head: [6, 0, 0], jaw: 14, R: [-1.02, 1.9, 0.02], ham: [48, -96, 0], elR: 62, L: [1.0, 1.84, 0.0], lad: [0, 78, 0], elL: 62, puff: 1.2, heat: 0.8 }],
    [0.82, { hip: [0, -0.03, -0.14], hipR: [-6, 14, 0], back: [-16, 10, 0], neck: -6, head: [6, -16, 0], jaw: 26, R: [-1.02, 2.06, -0.14], ham: [54, -108, 0], elR: 74, L: [1.0, 2.0, -0.14], lad: [0, 90, 0], elL: 74, puff: 2.2, heat: 1.8, door: 0.12 }],
    [0.94, { hip: [0, -0.13, 0.1], hipR: [4, 18, 0], back: [4, 12, 0], neck: 4, head: [-14, -20, 0], jaw: 34, R: [-1.0, 1.84, -0.24], ham: [34, -118, 0], L: [1.02, 1.8, -0.24], lad: [0, 104, 0], puff: 0.6, heat: 3, door: 1.15 }],
    [1.35, { hip: [0, -0.14, 0.1], hipR: [4, -2, 0], back: [4, 0, 0], neck: 4, head: [-14, 0, 0], jaw: 30, puff: -0.8, heat: 2.8, door: 1.0 }],
    [1.75, { hip: [0, -0.13, 0.08], hipR: [4, -22, 0], back: [6, -12, 0], head: [-12, 24, 0], jaw: 24, puff: -2, heat: 1.8, door: 1 }],
    [2.05, { hip: [0, -0.17, 0], hipR: [10, -8, 0], back: [30, -4, 0], neck: 12, head: [8, 0, 0], jaw: 18, R: [-0.9, 1.5, 0.2], ham: [-22, -64, 0], elR: 30, L: [0.8, 1.5, 0.3], lad: [4, 30, 0], elL: 30, puff: -1.2, heat: 0.3, door: 1 }],
    [2.6, { back: [26, -2, 0], head: [4, 0, 0], jaw: 14, puff: 0.8, heat: 0.6, door: 1 }],
    [3.1, { back: [31, 0, 0], head: [8, 0, 0], jaw: 10, puff: -0.4, heat: 0.4, door: 1 }],
    [3.6, { back: [20, -2, 0], head: [-2, 4, 0], jaw: 6, puff: 0.5, heat: 0.5, door: 0.95 }],
    [3.92, { hip: [0, -0.1, -0.02], back: [10, -6, 0], head: [2, 8, 0], L: [0.5, 1.66, 0.62], lad: [0, 40, 0], door: 0.6 }],
    [4.08, { hip: [0, -0.1, -0.02], back: [10, -8, 0], L: [0.4, 1.66, 0.58], lad: [0, 34, 0], door: -0.03, heat: 0.1 }],
    [4.6, all],
  ], { hit: [[0.95, 1.8]], dmg: 24, kind: 'heavy', parry: false, swing: false, peak: 0.8, release: 0.9, track: 1.1, trail: false, armour: 1,
    use: { near: 0, far: 3.2, arc: 0.7, w: 0.95, cost: 20, cool: 13, tags: ['answer', 'punish'], when: one } });
  // there is always more of it, if you know where the runner comes in
  K('fill', 2.7, [
    [0, all],
    [0.5, { hip: [0.04, -0.34, 0.08], hipR: [18, 8, 0], back: [34, 4, 0], neck: 8, head: [6, -4, 0], R: [-0.96, 1.6, 0.0], ham: [40, -100, 0], L: [0.5, 1.72, 0.86], lad: [34, 0, 0], elL: 46, lf: [0.3, 0, 0.5], puff: 0.4 }],
    [0.95, { hip: [0.04, -0.44, 0.14], hipR: [22, 6, 0], back: [38, 0, 0], neck: 8, head: [4, 0, 0], L: [0.44, 1.7, 0.9], lad: [26, 0, -34], elL: 46, lf: [0.3, 0, 0.5] }],
    [1.45, { hip: [0.04, -0.44, 0.14], hipR: [22, 4, 0], back: [38, -2, 0], L: [0.4, 1.7, 0.9], lad: [10, 0, 0], elL: 46, puff: 0.8, lf: [0.3, 0, 0.5] }],
    [1.95, { hip: [0, -0.12, 0], hipR: [2, 0, 0], back: [2, 0, 0], neck: 0, head: [0, 0, 0], L: [0.62, 1.72, 0.6], lad: [-2, 6, 0], jaw: 4, lf: [0.3, 0, 0.42] }],
    [2.7, all],
  ], { feet: 1, hit: [[1.4, 1.41]], edge: false, dmg: 0, parry: false, swing: false, peak: 0.4, release: 0.5, track: 0, trail: false });
  // what goes up
  K('leap', 4.7, [
    [0, all],
    [0.42, { hip: [0, -0.34, -0.1], hipR: [18, 0, 0], back: [32, 0, 0], neck: 0, head: [-40, 0, 0], R: [-0.9, 1.6, -0.1], ham: [-8, -128, 0], elR: 20, L: [0.9, 1.6, -0.1], lad: [0, 100, 0], elL: 20, puff: -0.8 }],
    [0.78, { hip: [0, -0.5, -0.12], hipR: [22, 0, 0], back: [38, 0, 0], head: [-48, 0, 0], jaw: 10, R: [-0.88, 1.64, -0.3], ham: [-2, -146, 0], elR: 14, puff: -1.2 }],
    [0.92, { hip: [0, 0.04, 0.02], hipR: [-6, 0, 0], back: [-10, 0, 0], head: [-26, 0, 0], jaw: 24, R: [-0.9, 2.7, 0.3], ham: [72, -40, 0], elR: 110, L: [0.98, 2.3, 0.1], lad: [0, 60, 0], elL: 90, puff: 1.6, lf: [0.2, 0, 0.0], lfR: [8, 60], rf: [-0.2, 0, -0.1], rfR: [-8, 60] }],
    [1.3, { hip: [0, 0, 0], hipR: [6, 10, 0], back: [6, 14, 0], head: [6, -14, 0], jaw: 10, R: [-0.62, 2.9, 0.26], ham: [96, -10, 0], elR: 112, L: [1.02, 2.1, 0.06], lad: [0, 70, 0], puff: 0.8 }],
    [1.8, { hip: [0, 0, 0], hipR: [-10, 0, 0], back: [-16, 0, 0], neck: 10, head: [34, 0, 0], jaw: 20, R: [-0.36, 3.12, -0.06], ham: [134, 4, 0], elR: 122, L: [1.0, 2.2, 0.0], lad: [0, 76, 0], puff: 1.8 }],
    [2.08, { hip: [0, -0.02, 0], hipR: [10, 0, 0], back: [16, 0, 0], neck: 4, head: [6, 0, 0], jaw: 32, R: [-0.32, 3.0, 0.5], ham: [84, 2, 0], elR: 108, lf: [0.3, 0, 0.5], rf: [-0.3, 0, -0.2] }],
    [2.2, { hip: [0, -0.52, 0.22], hipR: [22, 6, 0], back: [36, 6, 0], neck: 0, head: [-40, -6, 0], jaw: 20, R: [-0.32, 1.84, 0.94], ham: [-13, 0, 0], elR: 70, L: [1.04, 1.9, -0.1], lad: [0, 76, 0], elL: 70, puff: -1.4, lf: [0.32, 0, 0.52], lfR: [12, 0], rf: [-0.32, 0, -0.36], rfR: [-20, 50] }],
    [3.1, { hip: [0, -0.5, 0.2], hipR: [22, 6, 0], back: [35, 6, 0], head: [-34, -6, 0], jaw: 10, R: [-0.33, 1.82, 0.92], ham: [-13, 0, 0], elR: 66, L: [0.98, 1.74, 0.0], lad: [0, 60, 0], puff: 0.4, lf: [0.32, 0, 0.52], lfR: [12, 0], rf: [-0.32, 0, -0.36], rfR: [-20, 50] }],
    [4.7, all],
  ], { feet: 1, hit: [[2.02, 2.24]], dmg: 34, kind: 'slam', parry: false, uses: 'armR', peak: 0.76, release: 0.8, track: 0.9, armour: 1, big: 2, hold: 0.25,
    use: { near: 3.4, far: 12, arc: 1.4, w: 1.15, cost: 30, cool: 19, tags: ['chase', 'opener'], when: m => m.f.canLeap() } });
  // a mould, and what comes out of it
  const pour = { neck: 6, head: [8, 0, 0], R: [-0.94, 1.56, 0], ham: [24, -114, 0], lf: [0.28, 0, 0.42], rf: [-0.3, 0, -0.12] };
  K('cast', 3.4, [
    [0, all],
    [0.5, { ...pour, hip: [0.02, -0.04, 0.02], hipR: [4, 4, 0], back: [6, 4, 0], ham: [28, -110, 0], L: [0.47, 2.01, 0.74], lad: [-2, -8, 0], elL: 50 }],
    [0.9, { ...pour, hip: [0.02, -0.06, 0.05], hipR: [5, 4, 0], back: [10, 3, 0], L: [0.22, 2.29, 0.66], lad: [-2, -10, 60], elL: 58 }],
    [1.7, { ...pour, hip: [0.02, -0.07, 0.06], hipR: [5, 4, 0], back: [12, 3, 0], head: [10, 0, 0], L: [0.1, 2.38, 0.58], lad: [0, -8, 84], elL: 62 }],
    [2.06, { ...pour, hip: [0, -0.05, 0.02], hipR: [4, 0, 0], back: [6, -2, 0], L: [0.6, 2.0, 0.6], lad: [0, 4, 6], elL: 50 }],
    [2.4, { ...pour, hip: [-0.05, -0.03, -0.04], hipR: [2, -10, 0], back: [2, -16, 2], neck: 4, head: [6, 14, 0], jaw: 14, R: [-0.51, 1.73, 0.3], ham: [22, -40, 0], elR: 58, L: [0.8, 1.9, 0.5], lad: [0, 14, 0], elL: 44 }],
    [2.62, { ...pour, hip: [0.02, -0.12, 0.06], hipR: [8, 4, 0], back: [18, 6, -2], neck: 4, head: [6, 4, 0], jaw: 8, R: [-0.76, 1.74, 0.01], ham: [-22, 8, 0], elR: 50, L: [0.8, 1.8, 0.5], lad: [0, 14, 0], elL: 44 }],
    [2.86, { ...pour, hip: [0, -0.08, 0], hipR: [5, -6, 0], back: [10, -6, 0], head: [4, 10, 0], R: [-0.8, 1.74, 0.16], ham: [10, -30, 0], elR: 50, L: [0.74, 1.7, 0.46], lad: [0, 14, 0], elL: 40 }],
    [3.4, all],
  ], { feet: 1, hit: [[1.7, 1.71]], edge: false, dmg: 0, parry: false, swing: false, peak: 0.5, release: 0.6, track: 0, trail: false });
  // ───── the ladle is dry
  K('tap', 5.6, [
    [0, all],
    [0.55, { hip: [0, -0.04, -0.03], hipR: [2, 0, 0], back: [6, 6, 0], neck: 6, head: [8, -10, 8], lids: 0.2, R: [-0.94, 1.5, 0.06], ham: [-20, -112, 0], elR: 28, L: [0.5, 1.9, 0.72], lad: [-4, -20, 0], elL: 60, puff: 0 }],
    [1.05, { L: [0.48, 1.9, 0.74], lad: [6, -20, 130], elL: 62, head: [12, -10, 12], back: [10, 6, 0] }], // turned over. Nothing
    [1.4, { hip: [0.04, -0.08, -0.06], hipR: [4, 14, 0], back: [8, 20, 0], head: [-8, -22, 0], L: [1.0, 1.9, -0.2], lad: [0, 100, 60], elL: 40, puff: 0.8 }],
    [1.62, { hip: [-0.02, -0.08, 0.06], hipR: [6, -14, 0], back: [8, -16, 0], head: [-10, 16, 0], jaw: 16, L: [0.7, 1.9, 0.72], lad: [-20, 10, 20], elL: 70, puff: -0.4 }], // away with it
    [2.05, { hip: [0, -0.06, -0.04], hipR: [2, 0, 0], back: [4, 2, 0], neck: 14, head: [16, 0, 0], jaw: 2, lids: 0.3, L: [0.34, 1.66, 0.62], elL: 74, wL: [0, 0, 0], fist: 0.3, R: [-0.9, 1.6, 0.16], ham: [-26, -70, 0], elR: 30 }],
    [2.35, { back: [2, 8, 0], L: [0.52, 1.7, 0.62], fist: 0.7, elL: 66, door: 1.05, heat: 1, puff: 1 }], // the door
    [2.7, { hip: [0, -0.04, -0.1], hipR: [-4, 0, 0], back: [-10, 0, 0], neck: 8, head: [-2, 0, 0], jaw: 6, L: [0.4, 1.74, 0.72], fist: 0, elL: 74, puff: 1.4 }],
    [2.95, { hip: [0, -0.12, 0.02], hipR: [8, 0, 0], back: [22, 6, 0], neck: 4, head: [-24, 0, 0], jaw: 40, lids: 0.8, L: [0.1, 1.68, 0.44], fist: 0, elL: 88, puff: -1.4, heat: 3.2 }], // and in
    [3.6, { hip: [0, -0.14, 0.02], hipR: [10, 2, 0], back: [28, 8, 3], neck: 4, head: [-34, 0, 6], jaw: 44, lids: 1, L: [0.1, 1.67, 0.42], fist: 0.6, elL: 88, puff: -1, heat: 3.4 }],
    [3.85, { hip: [0, 0, -0.06], hipR: [-6, 0, 0], back: [-14, 0, 0], neck: -6, head: [-14, 0, 0], jaw: 30, lids: 0, L: [0.7, 2.5, 0.62], fist: 0.1, wL: [-30, 0, 0], elL: 84, puff: 1.8, heat: 2.4 }],
    [4.3, { hip: [0, -0.04, -0.04], hipR: [0, 0, 0], back: [-4, 0, 0], neck: 2, head: [-14, -8, 0], jaw: 12, L: [0.62, 2.4, 0.66], fist: 0.7, elL: 80, R: [-0.6, 1.8, 0.5], ham: [44, 24, 0], elR: 60, puff: 0.4, heat: 1.2 }],
    [4.65, { hip: [0, -0.1, 0], hipR: [6, -6, 0], back: [12, -4, 0], head: [-14, 6, 0], jaw: 8, L: [0.2, 2.1, 0.7], two: 1, fist: 1, R: [-0.5, 1.9, 0.52], ham: [62, -20, 0], elR: 62 }],
    [5.6, al2],
  ], { hit: [[3.85, 3.86]], edge: false, dmg: 0, parry: false, swing: false, peak: 0.4, release: 0.5, hold: 0, track: 0.7, trail: false, armour: 1 });

  // ───── with both hands. It is white now, and what it touches burns
  K2('first', 1.6, [
    [0, al2],
    [0.3, { hip: [-0.08, -0.12, -0.08], hipR: [7, -30, 0], back: [16, -34, -5], head: [-14, 56, 0], R: [-0.66, 2.06, 0.08], ham: [34, -160, 0], elR: 50, puff: 0.9 }],
    [0.46, { hip: [-0.11, -0.16, -0.1], hipR: [8, -36, 0], back: [18, -42, -6], head: [-14, 68, 0], jaw: 12, R: [-0.74, 1.98, -0.04], ham: [22, -172, 0], elR: 44, puff: 1.3 }],
    [0.57, { hip: [-0.02, -0.18, 0.06], hipR: [10, -8, 0], back: [18, -20, 0], head: [-16, 30, 0], jaw: 24, R: [-0.56, 1.84, 0.46], ham: [0, -104, 0], elR: 60, lf: [0.32, 0.1, 0.56], puff: 0.2 }],
    [0.65, { hip: [0.05, -0.2, 0.16], hipR: [11, 14, 0], back: [18, 4, 3], head: [-16, 0, 0], R: [-0.26, 1.76, 0.74], ham: [-12, -26, 0], elR: 72, lf: [0.32, 0, 0.7], puff: -0.6 }],
    [0.73, { hip: [0.08, -0.2, 0.16], hipR: [10, 28, 0], back: [16, 28, 5], head: [-14, -30, 0], R: [-0.02, 1.8, 0.66], ham: [-10, 56, 0], elR: 80 }],
    [0.84, { hip: [0.09, -0.17, 0.12], hipR: [8, 36, 0], back: [14, 42, 6], head: [-12, -46, 0], jaw: 10, R: [0.08, 1.96, 0.48], ham: [6, 118, 0], elR: 80, rf: [-0.3, 0, 0.0], rfR: [16, 34] }],
    [1.02, { hip: [0.08, -0.15, 0.08], hipR: [8, 36, 0], back: [14, 42, 6], R: [0.06, 2.04, 0.42], ham: [18, 136, 0], elR: 78 }],
    [1.6, al2],
  ], { feet: 1, root: [[0, 0], [0.46, -0.1], [0.72, 1.35], [0.86, 1.45]], reach: 2.0, stop: 0.95, hit: [[0.62, 0.82]], dmg: 24, kind: 'heavy', peak: 0.44, release: 0.5, big: 1, fire: 1,
    use: { near: 0.8, far: 3.5, arc: 0.8, w: 1.3, cost: 14, cool: 2, tags: ['opener', 'punish', 'chase'], when: two }, next: { second: 2.6, claw: 0.7 }, link: 0.92 });
  K2('second', 1.55, [
    [0, al2],
    [0.24, { hip: [0.08, -0.18, 0], hipR: [10, 34, 0], back: [18, 42, 5], head: [-16, -56, 0], R: [0.1, 1.9, 0.44], ham: [4, 140, 0], elR: 78, puff: 0.9 }],
    [0.36, { hip: [0.1, -0.2, -0.02], hipR: [10, 38, 0], back: [18, 48, 6], head: [-16, -64, 0], jaw: 12, R: [0.12, 1.88, 0.38], ham: [0, 152, 0], elR: 76, puff: 1.2 }],
    [0.47, { hip: [0.02, -0.19, 0.1], hipR: [11, 10, 0], back: [18, 20, 2], head: [-16, -26, 0], jaw: 24, R: [-0.04, 1.76, 0.68], ham: [-12, 76, 0], elR: 78, rf: [-0.32, 0.1, 0.4], puff: 0 }],
    [0.55, { hip: [-0.05, -0.19, 0.16], hipR: [11, -14, 0], back: [17, -8, -3], head: [-15, 8, 0], R: [-0.3, 1.76, 0.8], ham: [-12, -4, 0], elR: 74, rf: [-0.32, 0, 0.62], rfR: [-10, 0], puff: -0.7 }],
    [0.64, { hip: [-0.09, -0.17, 0.14], hipR: [9, -32, 0], back: [14, -36, -6], head: [-13, 44, 0], R: [-0.7, 1.9, 0.5], ham: [0, -88, 0], elR: 64, lf: [0.3, 0, 0.06], lfR: [-12, 30] }],
    [0.78, { hip: [-0.1, -0.14, 0.1], hipR: [7, -36, 0], back: [12, -42, -7], head: [-12, 52, 0], jaw: 8, R: [-0.76, 2.08, 0.24], ham: [18, -134, 0], elR: 58, rf: [-0.32, 0, 0.6], rfR: [-10, 0], lf: [0.3, 0, 0.06], lfR: [-12, 30] }],
    [1.55, al2],
  ], { feet: 1, root: [[0, 0], [0.36, 0], [0.6, 1.1], [0.74, 1.2]], reach: 2.0, stop: 0.95, hit: [[0.5, 0.68]], dmg: 24, kind: 'heavy', peak: 0.35, release: 0.4, big: 1, fire: 1,
    use: { near: 0.7, far: 3.0, arc: 1.4, w: 0.8, cost: 14, cool: 3, tags: ['answer'], when: two }, next: { third: 2.4, low2: 0.8 }, link: 0.84 });
  K2('third', 2.5, [
    [0, al2],
    [0.36, { hip: [0, -0.1, -0.08], hipR: [2, -8, 0], back: [2, -8, 0], head: [-10, 14, 0], R: [-0.34, 2.8, 0.3], ham: [92, -20, 0], elR: 110, puff: 1.2 }],
    [0.66, { hip: [0, 0.03, -0.14], hipR: [-8, -4, 0], back: [-14, -4, 0], head: [2, 8, 0], jaw: 16, R: [-0.2, 3.06, 0.0], ham: [136, 0, 0], elR: 124, puff: 1.9, lf: [0.29, 0.2, 0.42] }],
    [0.77, { hip: [0, -0.04, 0.06], hipR: [6, 0, 0], back: [8, 0, 0], head: [-12, 0, 0], jaw: 34, R: [-0.18, 2.98, 0.5], ham: [82, 0, 0], elR: 112, puff: 0, lf: [0.3, 0.06, 0.74] }],
    [0.84, { hip: [0.02, -0.24, 0.24], hipR: [16, 4, 0], back: [26, 4, 0], head: [-30, -4, 0], R: [-0.16, 2.24, 0.88], ham: [18, 0, 0], elR: 86, lf: [0.3, 0, 0.8] }],
    [0.89, { hip: [0.03, -0.36, 0.3], hipR: [20, 6, 0], back: [34, 6, 0], head: [-38, -6, 0], jaw: 22, R: [-0.16, 1.74, 0.86], ham: [-13, 0, 0], elR: 66, puff: -1.4 }],
    [1.5, { hip: [0.03, -0.35, 0.28], hipR: [20, 6, 0], back: [34, 5, 0], head: [-36, -6, 0], jaw: 10, R: [-0.17, 1.72, 0.84], ham: [-13, 0, 0], elR: 60, puff: 0.6 }],
    [2.5, al2],
  ], { feet: 1, root: [[0, 0], [0.62, -0.15], [0.87, 1.5]], reach: 2.35, stop: 1.0, hit: [[0.84, 1.0]], dmg: 34, kind: 'slam', slam: 1.02, peak: 0.66, release: 0.74, big: 1.7, fire: 1,
    use: { near: 1.0, far: 3.8, arc: 0.6, w: 0.9, cost: 24, cool: 6, tags: ['patient', 'punish', 'chase'], when: two } });
  K2('low2', 2.5, [
    [0, al2],
    [0.42, { hip: [-0.1, -0.32, -0.08], hipR: [13, -34, 0], back: [26, -40, -6], head: [-26, 66, 0], jaw: 8, R: [-0.72, 1.74, -0.06], ham: [-8, -168, 0], elR: 36, puff: 1.3 }],
    [0.6, { hip: [0, -0.34, 0.06], hipR: [14, 0, 0], back: [24, -4, 4], head: [-24, 14, 0], jaw: 24, R: [-0.5, 1.62, 0.62], ham: [-24, -58, 0], elR: 56, puff: 0 }],
    [1.35, { hip: [0.03, -0.34, 0.06], hipR: [14, 6, 0], back: [23, 4, 6], head: [-22, -8, 0], jaw: 16, R: [-0.46, 1.62, 0.64], ham: [-23, -50, 0], elR: 58, puff: -0.8 }],
    [1.55, { hip: [0.08, -0.2, 0.06], hipR: [9, 30, 0], back: [16, 36, 6], head: [-14, -40, 0], R: [0.02, 1.86, 0.52], ham: [6, 104, 0], elR: 76 }],
    [1.8, { hip: [0.08, -0.16, 0.05], hipR: [8, 32, 0], back: [16, 38, 8], head: [-12, -40, 4], jaw: 4, R: [0.04, 1.96, 0.46], ham: [18, 130, 0], elR: 76 }],
    [2.5, al2],
  ], { spin: [[0, 0], [0.46, -24], [0.62, 20], [1.34, 690], [1.5, 720]], root: [[0, 0], [0.46, 0], [1.4, 2.2]], reach: 1.8, stop: 0.4, hit: [[0.6, 1.0], [1.01, 1.44]], dmg: 20, kind: 'heavy', peak: 0.42, release: 0.52, big: 1.2, fire: 1, track: 0.8,
    use: { near: 0, far: 3.2, arc: 3.2, w: 0.7, cost: 26, cool: 10, tags: ['answer', 'behind'], when: two } });
  // the hand by itself
  K2('claw', 1.35, [
    [0, al2],
    [0.26, { hip: [0.06, -0.12, -0.04], hipR: [6, 18, 0], back: [12, 30, 4], head: [-14, -36, 0], two: 0, L: [1.0, 2.2, -0.12], elL: 40, wL: [20, 0, 20], fist: 0.25, R: [-0.82, 1.7, 0.28], ham: [40, -120, 0], elR: 44, puff: 0.8 }],
    [0.4, { hip: [0.08, -0.13, -0.06], hipR: [6, 24, 0], back: [12, 38, 5], head: [-14, -46, 0], jaw: 10, two: 0, L: [1.0, 2.3, -0.24], elL: 34, wL: [28, 0, 26], fist: 0.15, R: [-0.84, 1.7, 0.26], ham: [38, -124, 0], elR: 42, puff: 1.2 }],
    [0.5, { hip: [0, -0.14, 0.08], hipR: [9, 0, 0], back: [16, 4, 0], head: [-16, -6, 0], jaw: 26, two: 0, L: [0.68, 1.96, 1.0], elL: 66, wL: [-20, 0, -10], fist: 0.25, lf: [0.29, 0, 0.5] }],
    [0.58, { hip: [-0.04, -0.14, 0.1], hipR: [9, -14, 0], back: [16, -18, -3], head: [-15, 16, 0], two: 0, L: [0.14, 1.72, 1.08], elL: 78, wL: [-30, 0, -30], fist: 0.4 }],
    [0.7, { hip: [-0.06, -0.13, 0.08], hipR: [8, -24, 0], back: [15, -32, -4], head: [-14, 34, 0], jaw: 6, two: 0, L: [-0.3, 1.6, 0.74], elL: 84, wL: [-20, 0, -30], fist: 0.5 }],
    [1.35, al2],
  ], { root: [[0, 0], [0.38, -0.05], [0.56, 0.75]], reach: 1.3, stop: 0.6, hit: [[0.51, 0.69]], dmg: 18, kind: 'light', uses: 'armL', peak: 0.38, release: 0.45, hand: 1,
    use: { near: 0, far: 1.9, arc: 1.3, w: 1.1, cost: 10, cool: 3, tags: ['answer', 'punish'], when: two }, next: { first: 0.6, third: 0.7, stamp: 0.5 }, link: 0.76 });
  // five fingers of it
  K2('fling', 1.8, [
    [0, al2],
    [0.34, { hip: [0.06, -0.1, -0.08], hipR: [4, 20, 0], back: [6, 30, 4], head: [-10, -34, 0], two: 0, L: [0.86, 2.7, -0.22], elL: 60, wL: [50, 0, 0], fist: 0.7, R: [-0.84, 1.66, 0.28], ham: [40, -116, 0], elR: 44, puff: 1 }],
    [0.54, { hip: [0.08, -0.12, -0.11], hipR: [2, 26, 0], back: [0, 38, 5], head: [-6, -44, 0], jaw: 10, two: 0, L: [0.8, 2.78, -0.34], elL: 60, wL: [60, 0, 0], fist: 1, puff: 1.4 }],
    [0.66, { hip: [0, -0.12, 0.08], hipR: [8, 0, 0], back: [14, 4, 0], head: [-14, -4, 0], jaw: 28, two: 0, L: [0.56, 2.56, 0.84], elL: 92, wL: [-10, 0, 0], fist: 0, lf: [0.29, 0, 0.5], puff: -0.4 }],
    [0.78, { hip: [-0.04, -0.15, 0.1], hipR: [11, -14, 0], back: [22, -16, -3], head: [-18, 16, 0], two: 0, L: [0.3, 1.86, 0.94], elL: 80, wL: [-50, 0, 0], fist: 0, puff: -1 }],
    [1.05, { hip: [-0.04, -0.14, 0.08], hipR: [10, -16, 0], back: [20, -18, -3], jaw: 6, two: 0, L: [0.2, 1.66, 0.8], elL: 76, wL: [-40, 0, 0], fist: 0.3 }],
    [1.8, al2],
  ], { feet: 1, hit: [[0.72, 0.73]], edge: false, dmg: 0, parry: false, swing: false, uses: 'armL', peak: 0.52, release: 0.64, track: 1.5, trail: false,
    use: { near: 2.6, far: 12, arc: 0.8, w: 1, cost: 10, cool: 5, tags: ['chase', 'opener'], when: two } });
  // it was going to come out sooner or later
  K2('stream', 4.7, [
    [0, al2],
    [0.45, { hip: [0, -0.08, -0.08], hipR: [4, 0, 0], back: [14, 0, 0], neck: 6, head: [0, 0, 0], jaw: 6, two: 0, L: [0.86, 1.76, 0.2], elL: 60, fist: 0.8, R: [-0.94, 1.74, 0.1], ham: [30, -112, 0], elR: 56, puff: -0.8, heat: 1, door: 1, lf: [0.36, 0, 0.2], rf: [-0.38, 0, -0.1] }],
    [0.95, { hip: [0, -0.02, -0.18], hipR: [-10, 0, 0], back: [-22, 0, 0], neck: -10, head: [4, 0, 0], jaw: 34, two: 0, L: [1.0, 2.0, -0.2], elL: 70, fist: 0.3, R: [-1.0, 2.0, -0.2], ham: [40, -120, 0], elR: 70, puff: 2.4, heat: 2.6, door: 1.1, lf: [0.36, 0, 0.2], rf: [-0.38, 0, -0.1] }],
    [1.12, { hip: [0, -0.2, 0.06], hipR: [-6, 0, 0], back: [-4, 0, 0], neck: 4, head: [-10, 0, 0], jaw: 44, two: 0, L: [1.02, 1.8, -0.34], elL: 60, R: [-1.02, 1.8, -0.34], ham: [22, -128, 0], elR: 60, puff: 0.4, heat: 4, door: 1.15, lf: [0.36, 0, 0.2], rf: [-0.38, 0, -0.1] }],
    [2.2, { hip: [0, -0.22, 0.06], hipR: [-6, 0, 0], back: [-4, 0, 0], jaw: 40, two: 0, puff: -0.8, heat: 3.8, door: 1.15, lf: [0.36, 0, 0.2], rf: [-0.38, 0, -0.1] }],
    [3.05, { hip: [0, -0.22, 0.04], hipR: [-4, 0, 0], back: [0, 0, 0], jaw: 30, two: 0, L: [1.0, 1.74, -0.24], R: [-1.0, 1.74, -0.24], ham: [14, -124, 0], puff: -2.2, heat: 1.6, door: 1.1, lf: [0.36, 0, 0.2], rf: [-0.38, 0, -0.1] }],
    [3.45, { hip: [0, -0.2, -0.02], hipR: [12, 0, 0], back: [38, 0, 0], neck: 14, head: [10, 0, 0], jaw: 18, two: 0, L: [0.62, 1.4, 0.4], elL: 30, fist: 0.8, R: [-0.86, 1.5, 0.24], ham: [-24, -64, 0], elR: 30, puff: -1, heat: -0.4 }],
    [4.0, { hip: [0, -0.18, -0.02], hipR: [10, 0, 0], back: [32, 2, 0], neck: 10, head: [6, 0, 0], jaw: 14, two: 0, L: [0.6, 1.44, 0.4], fist: 0.8, R: [-0.86, 1.52, 0.24], ham: [-20, -66, 0], elR: 30, puff: 0.8, heat: 0 }],
    [4.7, al2],
  ], { feet: 1, spin: [[0, 0], [0.95, -48], [1.1, -50], [3.1, 56], [4.2, 0]], hit: [[1.14, 3.1]], dmg: 22, kind: 'heavy', parry: false, swing: false, peak: 0.92, release: 0.98, track: 0.8, trail: false, armour: 1,
    use: { near: 1.4, far: 7, arc: 0.9, w: 0.95, cost: 24, cool: 15, tags: ['patient', 'chase'], when: two } });
  // she strikes the floor where it is thinnest
  K2('fissure', 2.9, [
    [0, al2],
    [0.42, { hip: [0, -0.02, -0.12], hipR: [-6, 0, 0], back: [-10, 0, 0], head: [0, 6, 0], R: [-0.26, 2.96, 0.16], ham: [108, 0, 0], elR: 118, puff: 1.4 }],
    [0.8, { hip: [0, 0.04, -0.17], hipR: [-10, 0, 0], back: [-18, 0, 0], head: [6, 8, 0], jaw: 22, R: [-0.2, 3.08, -0.06], ham: [148, 0, 0], elR: 126, puff: 2.2, heat: 1.6 }],
    [0.92, { hip: [0, -0.06, 0.04], hipR: [6, 0, 0], back: [10, 0, 0], head: [-12, 0, 0], jaw: 40, R: [-0.18, 2.94, 0.52], ham: [80, 0, 0], elR: 110, puff: 0 }],
    [1.0, { hip: [0, -0.34, 0.16], hipR: [22, 0, 0], back: [36, 0, 0], head: [-40, 0, 0], R: [-0.16, 1.78, 0.82], ham: [-14, 0, 0], elR: 66, puff: -1.8, heat: 3 }],
    [1.9, { hip: [0, -0.33, 0.15], hipR: [22, 0, 0], back: [35, 0, 0], head: [-38, 0, 0], jaw: 18, R: [-0.17, 1.76, 0.8], ham: [-14, 0, 0], elR: 60, puff: 0.4, heat: 0.8 }],
    [2.9, al2],
  ], { root: [[0, 0], [0.8, -0.1], [1.0, 0.4]], reach: 2.2, hit: [[0.98, 1.12]], dmg: 30, kind: 'slam', slam: 1.14, peak: 0.8, release: 0.88, big: 1.8, fire: 1, crack: 1, track: 1.5,
    use: { near: 2.4, far: 9, arc: 0.6, w: 1.05, cost: 24, cool: 10, tags: ['chase', 'patient', 'opener'], when: two } });

  // ───── when it goes wrong
  K('open', 3.9, [
    [0, all],
    [0.16, { hip: [0, -0.06, -0.14], hipR: [-12, 6, 4], back: [-24, 8, 7], neck: -8, head: [-16, 0, 14], jaw: 32, lids: 0.6, R: [-1.02, 2.1, -0.1], ham: [62, -110, 0], elR: 80, L: [1.0, 2.2, 0.1], lad: [-20, 60, 60], elL: 80, two: 0, puff: 1.8, door: 0.5, heat: 1.4 }],
    [0.6, { hip: [0.04, -0.5, 0.02], hipR: [18, -4, -3], back: [36, -6, -6], neck: 12, head: [6, 6, 8], jaw: 20, lids: 0.3, R: [-0.8, 1.52, 0.4], ham: [-34, -40, 0], elR: 30, L: [0.72, 1.36, 0.46], lad: [10, 20, 90], elL: 24, two: 0, fist: 0.4, puff: -1.2, door: 1, heat: 0.6, lf: [0.3, 0, 0.4], lfR: [14, 0], rf: [-0.28, 0, -0.42], rfR: [-12, 62] }],
    [1.5, { hip: [0.04, -0.52, 0.02], hipR: [18, -4, -3], back: [30, -2, -4], neck: 10, head: [10, -6, -6], jaw: 14, lids: 0.2, two: 0, puff: 0.9, door: 1, heat: 0.9, lf: [0.3, 0, 0.4], lfR: [14, 0], rf: [-0.28, 0, -0.42], rfR: [-12, 62] }],
    [2.4, { hip: [0.04, -0.53, 0.02], hipR: [19, -4, -3], back: [37, -4, -4], neck: 12, head: [6, 4, 4], jaw: 12, two: 0, puff: -0.6, door: 1, heat: 0.7, lf: [0.3, 0, 0.4], lfR: [14, 0], rf: [-0.28, 0, -0.42], rfR: [-12, 62] }],
    [3.2, { hip: [0, -0.3, 0], hipR: [12, -8, 0], back: [20, -8, 0], head: [-8, 10, 0], jaw: 4, two: 0, puff: 0.4, door: 0.7, heat: 0.4 }],
    [3.9, all],
  ], { feet: 1 });
  K('spit', 1.9, [
    [0, { hip: [0.04, -0.5, 0.02], hipR: [18, -4, -3], back: [32, -4, -4], door: 1, two: 0, lf: [0.3, 0, 0.4], lfR: [14, 0], rf: [-0.28, 0, -0.42], rfR: [-12, 62] }],
    [0.32, { hip: [0, -0.38, -0.08], hipR: [-4, 0, 4], back: [-20, 0, 8], neck: -8, head: [-20, 0, 12], jaw: 40, lids: 0.7, R: [-1.0, 1.8, 0.1], ham: [10, -96, 0], elR: 70, L: [0.7, 1.9, 0.7], lad: [0, 20, 60], elL: 80, two: 0, fist: 0, puff: 1.8, door: 1.1, heat: 2.6, lf: [0.3, 0, 0.4], lfR: [14, 0], rf: [-0.28, 0, -0.42], rfR: [-12, 62] }],
    [1.15, { hip: [0, -0.4, -0.06], hipR: [0, 0, -3], back: [-12, 4, -6], neck: -4, head: [-10, 0, -10], jaw: 34, two: 0, puff: 0, door: 1.1, heat: 2.4, lf: [0.3, 0, 0.4], lfR: [14, 0], rf: [-0.28, 0, -0.42], rfR: [-12, 62] }],
    [1.9, { hip: [0.04, -0.5, 0.02], hipR: [18, -4, -3], back: [34, -4, -4], neck: 12, jaw: 14, two: 0, door: 1, heat: 0.6, lf: [0.3, 0, 0.4], lfR: [14, 0], rf: [-0.28, 0, -0.42], rfR: [-12, 62] }],
  ], { feet: 1 });
  // the fire goes down in her. She gets as far as holding out what she has been holding, and that is how she sets
  K2('die', 8, [
    [0, al2],
    [0.25, { hip: [0, -0.04, -0.14], hipR: [-10, 4, 3], back: [-20, 6, 6], neck: -8, head: [-20, 0, 12], jaw: 36, lids: 0.4, two: 0, L: [0.8, 2.2, 0.5], fist: 0.1, R: [-1.0, 2.0, 0.1], ham: [46, -90, 0], elR: 80, elL: 84, puff: 1.8, heat: 2.6, door: 1.1 }],
    [1.0, { hip: [0.03, -0.24, 0.02], hipR: [10, -4, -2], back: [26, 0, -4], neck: 10, head: [0, 4, 4], jaw: 16, two: 0, L: [0.5, 1.6, 0.6], fist: 0.6, R: [-0.9, 1.5, 0.3], ham: [-30, -50, 0], elR: 34, elL: 50, puff: -1.2, heat: 1.2, door: 1 }],
    [1.9, { hip: [0, -0.6, 0], hipR: [8, 0, 0], back: [18, 0, 0], neck: 8, head: [6, 0, 0], jaw: 8, lids: 0.2, two: 0, L: [0.56, 1.5, 0.5], fist: 0.5, R: [-0.94, 1.46, 0.24], ham: [-38, -40, 0], elR: 30, elL: 44, puff: 0.6, heat: 0.9, door: 1, lf: [0.27, 0, 0.36], lfR: [8, 0], rf: [-0.26, 0, -0.5], rfR: [-6, 74] }],
    [3.2, { hip: [0, -0.62, 0], hipR: [6, -4, 0], back: [6, -10, 0], neck: 0, head: [-14, 8, 0], jaw: 6, lids: 0, two: 0, L: [0.42, 2.0, 0.86], fist: 0.25, wL: [-40, 0, 0], R: [-0.94, 1.44, 0.24], ham: [-39, -40, 0], elR: 28, elL: 40, puff: 0.9, heat: 0.7, door: 1, lf: [0.27, 0, 0.36], lfR: [8, 0], rf: [-0.26, 0, -0.5], rfR: [-6, 74] }],
    [5.4, { hip: [0, -0.63, 0], hipR: [7, -4, 0], back: [10, -8, 0], neck: 4, head: [-6, 6, 0], jaw: 3, lids: 0.3, two: 0, L: [0.4, 1.98, 0.88], fist: 0.2, wL: [-44, 0, 0], R: [-0.94, 1.43, 0.24], ham: [-39, -40, 0], elR: 28, elL: 40, puff: 0, heat: 0.1, door: 0.95, lf: [0.27, 0, 0.36], lfR: [8, 0], rf: [-0.26, 0, -0.5], rfR: [-6, 74] }],
    [8, { hip: [0, -0.64, 0], hipR: [8, -4, 0], back: [15, -6, 0], neck: 10, head: [6, 4, 3], jaw: 1, lids: 0.75, two: 0, L: [0.4, 1.95, 0.88], fist: 0.2, wL: [-46, 0, 0], R: [-0.94, 1.42, 0.24], ham: [-39, -40, 0], elR: 28, elL: 40, puff: -0.4, heat: -0.9, door: 0.95, lf: [0.27, 0, 0.36], lfR: [8, 0], rf: [-0.26, 0, -0.5], rfR: [-6, 74] }],
  ], { feet: 1, dead: true });
}

// ───────────────────────── what she is made of ─────────────────────────
if (typeof Wounds !== 'undefined') {
  // she has stood by the fire until she took its colour. An edge leaves the skin bright, and turns it up in a burr on both sides
  MATTER.bellskin = { look: 11, c: [0.92, 0.5, 0.19], T: 0.007, rag: 0.12, lip: 0.013, metal: 0.85, wide: 1, rough: 0.24, n: 0.7, tex: 'BRASS', s: 8, soft: 1.05, hot: 1, sound: 'cutFlesh', old: 'hitFlesh' };
  // an apron and four widths of skirt. Nothing lies right behind them: a slit in one is dark
  MATTER.hem = { look: 1, c: [0.012, 0.009, 0.008], T: 0.5, rag: 0.8, lip: 0.007, rough: 0.95, n: 1.2, tex: 'WOOL', s: 6, soft: 1, sound: 'cutCloth', old: 'hitCloth' };
  Wounds.body('tamsin', {
    blood: 'bell',
    // what moves under it is drawn like wire, and it has never cooled
    inside: { is: 'slag', tex: 'FLESH', s: 8, rings: 'ringBronze', fat: [0.55, 0.2, 0.05, 0.006], flesh: [0.2, 0.03, 0.014], deep: [0.3, 0.05, 0.015, 0.03], glow: [1.5, 0.3, 0.03], bone: [0.8, 0.46, 0.17, 0.056], fibre: 1, rough: 0.3, sss: 0.2, coat: 0.6, n: 1.6 },
    bruise: [0.5, 0.42, 0.38],
    where: { bone: Object.fromEntries(Object.keys(TB).filter(k => /^(apr|ski)/.test(k)).map(k => [TB[k], 'hem'])), layer: { SKIN: 'bellskin' } },
    tough: 1.05,
    cleave: false,
  });
}
