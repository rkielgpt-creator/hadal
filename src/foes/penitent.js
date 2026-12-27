// ───────────────────────── the Slag Penitent ─────────────────────────
// They asked the Foundry whether a guilty conscience would do for payment, and it would. They were told to walk in circles until they felt better.
// The floor has been growing over them ever since. Under the crust there is a person, and in the person there is a fire that has not finished.
//   crust   its back turns nearly every blow, and its front a good part of one. Curled up it is all back
//   roll    it comes at you as a ball. It cannot stop where it likes: a wall cracks it open
//   water   puts the fire out for a while. Its crust splits, and then it turns no blade: src/game/soak.js brings it, or a ball that rolls into the sea
//   pray    after a roll it kneels, and the fire shows through its ribs. Strike then. A prayer that is let finish closes the crust again, and the heat of it goes out in a ring
const PEN = new Dials({
  hip: 3, // where the pelvis is against standing straight: left, up, forward
  hipR: [3, 'deg'], // nod, turn, tilt
  back: [3, 'deg'], // the spine above it: + bowed forward, + turned to its left, + tilted
  neck: [1, 'deg'],
  head: [3, 'deg'],
  jaw: [1, 'deg'],
  flare: [1, 'deg'], // the plates, lifted at their lower edges
  L: 3, // where the hands go, in the space of the chest as it was modelled
  R: 3,
  elL: [1, 'deg'], // which way the elbows point: 0 behind, 90 out, 180 in front
  elR: [1, 'deg'],
  wL: [2, 'deg'], // wrists: nod, tilt
  wR: [2, 'deg'],
  pray: 1, // both palms up and together
  lf: 3, // feet in body space, for moves that place them
  lfR: [2, 'deg'],
  rf: 3,
  rfR: [2, 'deg'],
  curl: 1, // 1 a ball
  fire: 1, // how far the breast is open
});
const PEN_ALL = {
  hip: [0, -0.07, -0.02], hipR: [10, 0, 0], back: [34, 0, 0], neck: 8, head: [-26, 0, 0], jaw: 4, flare: 2, L: [0.3, 1.0, 0.24], R: [-0.36, 0.9, 0.16], elL: 28, elR: 34, wL: [0, 0], wR: [0, 0], pray: 0,
  lf: [0.14, 0, 0.14], lfR: [8, 0], rf: [-0.15, 0, -0.12], rfR: [-14, 0], curl: 0, fire: 0,
};
const PEN_ON = PEN.pose(PEN_ALL),
  PEN_EASE = PEN.pose({ ...PEN_ALL, hip: [0, -0.045, -0.01], hipR: [6, 0, 0], back: [38, 0, 0], neck: 14, head: [6, 0, 0], jaw: 1, L: [0.31, 0.84, 0.1], R: [-0.34, 0.82, 0.08], elL: 20, elR: 24, lf: [0.12, 0, 0.02], rf: [-0.12, 0, -0.02] });
const PEN_KNEEL = { hip: [0, -0.43, -0.03], hipR: [-4, 0, 0], lf: [0.13, 0, -0.38], lfR: [4, 82], rf: [-0.13, 0, -0.38], rfR: [-4, 82] },
  PEN_BALL = { hip: [0, -0.07, 0], hipR: [0, 0, 0], back: [84, 0, 0], neck: 50, head: [36, 0, 0], jaw: 0, flare: 6, L: [0.1, 1.44, 0.38], R: [-0.12, 1.4, 0.42], elL: 120, elR: 120, curl: 1, fire: 0, pray: 0 };
const PEN_MOVES = {};
{
  const all = PEN_ALL,
    K = (n, d, keys, o) => (PEN_MOVES[n] = PEN.clip(n, d, PEN_ON, keys, o));
  // it had forgotten there was anybody else. Then it remembers what it is for, and beats its breast
  K('notice', 2.0, [
    [0, { hip: [0, -0.045, -0.01], back: [38, 0, 0], neck: 14, head: [6, 0, 0], L: [0.31, 0.84, 0.1], R: [-0.34, 0.82, 0.08] }],
    [0.5, { hip: [0, -0.05, -0.02], back: [30, -8, 0], neck: 2, head: [-30, 12, 8], jaw: 2 }],
    [0.92, { hip: [0, -0.02, -0.03], back: [14, -14, -4], neck: -6, head: [-20, 0, 0], jaw: 16, flare: 14, R: [-0.52, 1.24, 0.36], elR: 96, fire: 0.3 }],
    [1.06, { back: [26, 6, 0], R: [-0.1, 1.2, 0.24], elR: 88, head: [-8, 0, 0], jaw: 22, flare: 18, fire: 0.7 }],
    [1.4, { back: [28, 4, 0], R: [-0.12, 1.18, 0.25], elR: 80, head: [-20, 0, 4], jaw: 12, flare: 8, fire: 0.4 }],
    [2.0, all],
  ]);
  K('hit', 0.6, [
    [0, all],
    [0.1, { hip: [0, -0.13, -0.08], back: [16, 18, 8], head: [4, -16, 10], jaw: 26, flare: 24, L: [0.42, 1.02, 0.14], R: [-0.46, 0.94, 0.06] }],
    [0.6, all],
  ]);
  // the arm that is all slag, from over the shoulder
  K('hammer', 1.7, [
    [0, all],
    [0.42, { hip: [-0.03, -0.03, -0.1], hipR: [2, -16, 0], back: [6, -30, -10], head: [-16, 24, 0], R: [-0.5, 1.5, 0.16], elR: 100, L: [0.24, 1.12, 0.34], jaw: 8, rf: [-0.18, 0, -0.26], rfR: [-34, 18] }],
    [0.72, { hip: [-0.04, 0.0, -0.13], hipR: [-2, -20, 0], back: [-2, -38, -12], head: [-10, 32, 0], R: [-0.35, 1.88, 0.16], elR: 124, L: [0.2, 1.22, 0.42], jaw: 14, flare: 10 }],
    [0.79, { hip: [0.0, -0.05, 0.0], hipR: [6, -6, 0], back: [10, -14, -4], head: [-16, 12, 0], R: [-0.2, 2.02, 0.08], elR: 128, L: [0.3, 1.06, 0.24], lf: [0.17, 0.07, 0.3] }],
    [0.86, { hip: [0.0, -0.1, 0.1], hipR: [14, 4, 0], back: [24, 4, 0], head: [-26, 0, 0], R: [-0.17, 1.96, 0.24], elR: 120, L: [0.4, 1.0, 0.08], lf: [0.17, 0, 0.38] }],
    [0.93, { hip: [0.02, -0.2, 0.14], hipR: [22, 14, 0], back: [40, 18, 6], head: [-34, -10, 0], R: [-0.38, 1.61, 0.37], elR: 96, L: [0.46, 0.96, -0.04], jaw: 20, flare: 22 }],
    [1.02, { hip: [0.02, -0.22, 0.14], hipR: [24, 14, 0], back: [46, 18, 6], head: [-34, -10, 0], R: [-0.4, 1.5, 0.51], elR: 90, flare: 26 }],
    [1.24, { hip: [0.02, -0.21, 0.13], hipR: [23, 13, 0], back: [45, 17, 6], head: [-30, -8, 0], R: [-0.4, 1.46, 0.5], elR: 84, flare: 5 }],
    [1.7, all],
  ], { feet: 1, root: [[0, 0], [0.7, -0.12], [0.9, 1.05], [1.05, 1.1]], reach: 1.05, stop: 0.3, hit: [[0.8, 1.0]], dmg: 22, kind: 'heavy', slam: 0.98, uses: 'armR', peak: 0.7,
    use: { near: 0, far: 1.95, arc: 0.7, w: 1.1, cost: 18, cool: 3, tags: ['opener', 'punish', 'patient'] }, next: { backhand: 0.9 }, link: 1.12 });
  // and back across, letting the weight of it do the work
  K('backhand', 1.45, [
    [0, all],
    [0.3, { hip: [0.05, -0.12, -0.04], hipR: [12, 24, 0], back: [32, 36, 4], head: [-22, -36, 0], R: [-0.1, 1.38, 0.28], elR: 82, L: [0.4, 1.06, 0.0], flare: 6 }],
    [0.48, { hip: [0.06, -0.13, -0.06], hipR: [12, 28, 0], back: [32, 42, 4], head: [-22, -44, 0], R: [-0.06, 1.42, 0.25], elR: 84 }],
    [0.57, { hip: [0.02, -0.11, 0.04], hipR: [10, 6, 0], back: [24, 12, 0], head: [-20, -14, 0], R: [-0.03, 1.52, 0.54], elR: 84, jaw: 12 }],
    [0.65, { hip: [0, -0.1, 0.06], hipR: [10, -8, 0], back: [22, -12, 0], head: [-20, 6, 0], R: [-0.02, 1.58, 0.62], elR: 78, jaw: 18 }],
    [0.74, { hip: [-0.04, -0.09, 0.05], hipR: [8, -26, 0], back: [20, -42, -6], head: [-18, 34, 0], R: [-0.14, 1.54, 0.58], elR: 66, flare: 18 }],
    [0.86, { hip: [-0.05, -0.1, 0.04], hipR: [8, -30, 0], back: [22, -46, -8], head: [-18, 38, 0], R: [-0.62, 1.34, 0.26], elR: 50, flare: 12 }],
    [1.02, { hipR: [8, -24, 0], back: [26, -36, -6], head: [-18, 30, 0], R: [-0.6, 1.1, 0.1], elR: 40 }],
    [1.45, all],
  ], { root: [[0, 0], [0.46, -0.05], [0.68, 0.7]], reach: 1.0, stop: 0.28, hit: [[0.55, 0.8]], dmg: 17, uses: 'armR',
    use: { near: 0, far: 1.35, arc: 1.4, w: 0.9, cost: 14, cool: 3, tags: ['answer', 'punish'] }, next: { slam: 0.6, palm: 0.5 }, link: 0.92 });
  // the hand it still has. It is not a blow so much as being held off
  K('palm', 1.05, [
    [0, all],
    [0.26, { hip: [0, -0.1, -0.08], hipR: [8, 14, 0], back: [28, 20, 0], head: [-24, -14, 0], L: [0.25, 1.36, 0.26], elL: 40, wL: [-56, 0], R: [-0.4, 0.92, 0.2] }],
    [0.36, { hip: [0, -0.1, -0.1], hipR: [8, 18, 0], back: [28, 26, 0], head: [-24, -20, 0], L: [0.24, 1.38, 0.22], elL: 36, wL: [-66, 0] }],
    [0.46, { hip: [0, -0.1, 0.1], hipR: [12, -10, 0], back: [24, -20, 0], head: [-24, 16, 0], L: [0.38, 1.64, 0.4], elL: 74, wL: [-80, 0], jaw: 16 }],
    [0.6, { hip: [0, -0.1, 0.08], hipR: [12, -8, 0], back: [26, -18, 0], head: [-24, 14, 0], L: [0.37, 1.58, 0.42], elL: 70, wL: [-76, 0] }],
    [1.05, all],
  ], { root: [[0, 0], [0.34, -0.04], [0.48, 0.55]], reach: 1.0, stop: 0.28, hit: [[0.42, 0.6]], dmg: 10, uses: 'armL',
    use: { near: 0, far: 1.1, arc: 0.8, w: 0.9, cost: 9, cool: 2, tags: ['answer'] }, next: { hammer: 0.7 }, link: 0.72 });
  // both, and everything that is still soft in it flies
  K('slam', 2.1, [
    [0, all],
    [0.5, { hip: [0, -0.02, -0.08], hipR: [0, 0, 0], back: [0, 0, 0], head: [-22, 0, 0], L: [0.32, 1.6, 0.2], R: [-0.34, 1.62, 0.18], elL: 110, elR: 110, jaw: 14, flare: 12, lf: [0.16, 0, 0.1], rf: [-0.17, 0, -0.1] }],
    [0.86, { hip: [0, 0.02, -0.12], hipR: [-6, 0, 0], back: [-14, 0, 0], head: [-12, 0, 0], L: [0.16, 1.93, 0.14], R: [-0.18, 1.95, 0.12], elL: 128, elR: 128, jaw: 30, flare: 22, fire: 0.6 }],
    [0.94, { hip: [0, -0.08, 0.02], hipR: [8, 0, 0], back: [14, 0, 0], head: [-26, 0, 0], L: [0.12, 1.99, 0.24], R: [-0.12, 1.99, 0.24], elL: 124, elR: 124, jaw: 34, lf: [0.2, 0.06, 0.2] }],
    [1.02, { hip: [0, -0.3, 0.12], hipR: [26, 0, 0], back: [46, 0, 0], head: [-38, 0, 0], L: [0.11, 1.62, 0.55], R: [-0.1, 1.62, 0.55], elL: 98, elR: 98, jaw: 10, flare: 28, fire: 0.2, lf: [0.2, 0, 0.28], rf: [-0.22, 0, -0.16] }],
    [1.12, { hip: [0, -0.34, 0.12], hipR: [28, 0, 0], back: [49, 0, 0], head: [-38, 0, 0], L: [0.13, 1.54, 0.62], R: [-0.12, 1.54, 0.62], elL: 94, elR: 94, flare: 30 }],
    [1.5, { hip: [0, -0.32, 0.12], hipR: [27, 0, 0], back: [48, 0, 0], head: [-32, 0, 0], L: [0.13, 1.52, 0.6], R: [-0.12, 1.52, 0.6], elL: 90, elR: 90, flare: 5 }],
    [2.1, all],
  ], { feet: 1, root: [[0, 0], [0.84, -0.15], [1.02, 0.95]], reach: 1.05, stop: 0.3, hit: [[0.94, 1.1]], dmg: 25, kind: 'heavy', slam: 1.09, peak: 0.86,
    use: { near: 0, far: 1.8, arc: 0.7, w: 0.8, cost: 24, cool: 7, tags: ['patient', 'punish', 'opener'] } });
  // it is sick with it
  K('spew', 2.3, [
    [0, all],
    [0.35, { hip: [0, -0.12, -0.04], back: [46, 0, 0], neck: 22, head: [10, 0, 0], jaw: 0, L: [0.12, 1.02, 0.22], R: [-0.14, 0.98, 0.22], elL: 80, elR: 80, flare: 10 }],
    [0.6, { hip: [0, -0.1, -0.06], back: [38, 0, 0], neck: 14, head: [0, 0, 0], jaw: 4, L: [0.1, 1.06, 0.2], R: [-0.12, 1.0, 0.2], elL: 84, elR: 84, flare: 20, fire: 0.4 }],
    [0.82, { hip: [0, -0.03, -0.1], hipR: [-4, 0, 0], back: [0, 0, 0], neck: -14, head: [-22, 0, 0], jaw: 16, L: [0.4, 1.0, 0.04], R: [-0.44, 0.96, 0.0], elL: 60, elR: 60, flare: 26, fire: 0.9 }],
    [0.97, { hip: [0, -0.14, 0.08], hipR: [18, 0, 0], back: [38, 0, 0], neck: 0, head: [-46, 0, 0], jaw: 44, L: [0.46, 0.92, -0.12], R: [-0.48, 0.88, -0.14], elL: 40, elR: 40, flare: 14, fire: 0.6, lf: [0.18, 0, 0.26], rf: [-0.19, 0, -0.14] }],
    [1.25, { hip: [0, -0.15, 0.08], hipR: [19, 0, 0], back: [38, 7, 0], neck: 4, head: [-42, 6, 0], jaw: 42, flare: 10, fire: 0.45 }],
    [1.55, { hip: [0, -0.17, 0.07], hipR: [20, 0, 0], back: [42, -7, 0], neck: 8, head: [-34, -6, 0], jaw: 36, fire: 0.3 }],
    [1.8, { hip: [0, -0.14, 0.02], back: [48, 0, 0], neck: 20, head: [-2, 0, 0], jaw: 14, L: [0.2, 0.9, 0.24], R: [-0.24, 0.86, 0.22] }],
    [2.3, all],
  ], { feet: 1, root: [[0, 0], [0.8, -0.1], [0.98, 0.15]], reach: 2.1, hit: [[0.98, 1.56]], dmg: 18, kind: 'heavy', parry: false, swing: false, track: 1, peak: 0.8, release: 0.95, trail: false,
    use: { near: 0.7, far: 2.5, arc: 0.45, w: 0.8, cost: 20, cool: 10, tags: ['patient', 'chase', 'answer'], when: m => !(m.f.wetted > 0) } });
  // down on itself, and then it is a stone that somebody has let go of
  K('roll', 2.2, [
    [0, all],
    [0.3, { hip: [0, -0.2, -0.04], hipR: [14, 0, 0], back: [58, 0, 0], neck: 26, head: [10, 0, 0], L: [0.34, 0.92, 0.28], R: [-0.36, 0.9, 0.26], elL: 60, elR: 60, flare: 22 }],
    [0.6, PEN_BALL],
    [0.72, { ...PEN_BALL, flare: 0 }],
    [2.2, { ...PEN_BALL, flare: 0 }],
  ], { reach: 0, hit: [[0.74, 2.0]], dmg: 24, kind: 'heavy', swing: false, hold: 0.2, peak: 0.66, release: 0.7, track: 1.6, trail: false,
    use: { near: 2.4, far: 9, arc: 0.7, w: 1.35, cost: 26, cool: 8, tags: ['opener', 'chase', 'punish'] } });
  // it uncurls, and remembers what it was doing
  K('pray', 4.5, [
    [0, { ...PEN_BALL, ...{ hipR: [0, 0, 0] } }],
    [0.16, { ...PEN_BALL, curl: 0.9 }],
    [0.55, { ...PEN_KNEEL, back: [30, 0, 0], neck: 6, head: [0, 0, 0], jaw: 10, L: [0.44, 1.0, 0.2], R: [-0.46, 0.98, 0.18], elL: 60, elR: 60, curl: 0, flare: 26, fire: 0.7 }],
    [0.95, { ...PEN_KNEEL, back: [-6, 0, 0], neck: -14, head: [-26, 0, 0], jaw: 8, L: [0.115, 1.2, 0.3], R: [-0.01, 1.19, 0.29], elL: 84, elR: 84, pray: 1, curl: 0, flare: 10, fire: 1 }],
    [2.2, { ...PEN_KNEEL, back: [2, 0, 3], neck: -8, head: [-18, 0, -4], L: [0.115, 1.17, 0.3], R: [-0.01, 1.16, 0.29], elL: 84, elR: 84, pray: 1, fire: 1 }],
    [3.1, { ...PEN_KNEEL, back: [-10, 0, -2], neck: -16, head: [-34, 0, 3], jaw: 14, L: [0.115, 1.26, 0.3], R: [-0.01, 1.25, 0.29], elL: 86, elR: 86, pray: 1, fire: 1, flare: 16 }],
    [3.34, { ...PEN_KNEEL, back: [-22, 0, 0], neck: -20, head: [-30, 0, 0], jaw: 34, L: [0.62, 1.3, 0.06], R: [-0.64, 1.3, 0.04], elL: 90, elR: 90, pray: 0, fire: 1.3, flare: 38 }], // amen
    [3.7, { ...PEN_KNEEL, hip: [0, -0.36, 0], back: [30, 0, 0], neck: 8, head: [-20, 0, 0], jaw: 6, L: [0.4, 0.96, 0.14], R: [-0.42, 0.9, 0.12], fire: 0, flare: 0 }],
    [4.5, all],
  ], { feet: 1, hit: [[3.32, 3.34]], edge: false, dmg: 0, swing: false, hold: 0, track: 0.12, peak: 0.6, release: 0.9, trail: false,
    use: { near: 3.2, far: 9, arc: 3.2, w: 0.7, cost: 4, cool: 16, tags: ['escape', 'patient'], score: m => (m.f.hp < m.f.maxHp * 0.6 ? 1.4 : 0.2) } });
  K('open', 3.2, [
    [0, all],
    [0.14, { hip: [0, -0.06, -0.12], hipR: [-10, 0, 0], back: [-26, 10, 6], neck: -14, head: [-22, 0, 14], jaw: 40, L: [0.66, 1.34, 0.0], R: [-0.6, 1.24, -0.06], elL: 90, elR: 90, flare: 44, fire: 1, curl: 0 }],
    [0.6, { ...PEN_KNEEL, back: [20, -6, -6], neck: 16, head: [14, 8, 8], jaw: 22, L: [0.4, 0.78, 0.12], R: [-0.4, 0.72, 0.1], elL: 30, elR: 30, flare: 20, fire: 1.1, curl: 0 }],
    [1.5, { ...PEN_KNEEL, back: [12, 4, 4], neck: 12, head: [6, -8, -6], jaw: 16, L: [0.42, 0.78, 0.1], R: [-0.4, 0.72, 0.1], fire: 1, curl: 0 }],
    [2.6, { ...PEN_KNEEL, back: [24, 0, 0], neck: 14, head: [4, 0, 0], jaw: 12, L: [0.4, 0.8, 0.14], R: [-0.4, 0.74, 0.12], fire: 0.9, curl: 0 }],
    [3.2, all],
  ], { feet: 1, lands: [[0.58, 1, 'penitentKnees', 0.85]] });
  K('spit', 1.7, [
    [0, { ...PEN_KNEEL, back: [16, 0, 0], fire: 1 }],
    [0.3, { ...PEN_KNEEL, hip: [0, -0.34, -0.06], back: [-28, 0, 6], neck: -16, head: [-30, 0, 10], jaw: 44, L: [0.3, 1.2, 0.4], R: [-0.5, 1.22, 0.2], elL: 90, elR: 90, flare: 44, fire: 1.5 }],
    [1.05, { ...PEN_KNEEL, hip: [0, -0.35, -0.05], back: [-22, 0, -6], neck: -10, head: [-20, 0, -10], jaw: 36, L: [0.22, 1.16, 0.38], R: [-0.44, 1.1, 0.24], elL: 90, elR: 90, flare: 34, fire: 1.4 }],
    [1.7, { ...PEN_KNEEL, back: [24, 0, 0], neck: 14, fire: 0.9 }],
  ], { feet: 1 });
  // it kneels, and this time it is let off. The fire goes down in it, and what is left is a stone in the shape of somebody praying
  K('die', 3.6, [
    [0, all],
    [0.22, { hip: [0, -0.1, -0.1], back: [-18, 8, 4], neck: -10, head: [-24, 0, 10], jaw: 40, L: [0.6, 1.2, 0.0], R: [-0.6, 1.16, -0.04], elL: 90, elR: 90, flare: 40, fire: 1.4, curl: 0 }],
    [0.8, { ...PEN_KNEEL, back: [22, 0, 0], neck: 10, head: [8, 0, 0], jaw: 16, L: [0.34, 0.9, 0.24], R: [-0.36, 0.86, 0.22], elL: 60, elR: 60, flare: 14, fire: 1.1, curl: 0 }],
    [1.6, { ...PEN_KNEEL, back: [4, 0, 0], neck: -4, head: [-16, 0, 0], jaw: 6, L: [0.115, 1.18, 0.29], R: [-0.01, 1.17, 0.28], elL: 84, elR: 84, pray: 1, flare: 4, fire: 0.8, curl: 0 }],
    [2.5, { ...PEN_KNEEL, hip: [0, -0.45, -0.05], back: [28, 0, 0], neck: 18, head: [16, 0, 0], jaw: 0, L: [0.115, 1.2, 0.27], R: [-0.01, 1.19, 0.26], elL: 80, elR: 80, pray: 1, flare: 0, fire: 0.3, curl: 0 }],
    [3.6, { ...PEN_KNEEL, hip: [0, -0.46, -0.05], back: [30, 0, 0], neck: 20, head: [18, 0, 0], jaw: 0, L: [0.115, 1.2, 0.27], R: [-0.01, 1.19, 0.26], elL: 80, elR: 80, pray: 1, flare: 0, fire: 0, curl: 0 }],
  ], { feet: 1, dead: true, lands: [[0.78, 1.2, 'penitentKnees']] });
}
const SPEW_V = 6.4, // how fast it is sick
  PEN_R = 0.455, // how big a ball it makes
  PEN_MID = [0, 0.148, 0.127]; // where the middle of that is, from the pelvis

const PEN_TUCK = { ankle: [0.1, 0.77, 0.14], knee: [0.12, 0.35, 1], toe: 0 }; // where its heels go in the ball, and which way its knees

const PEN_WET = 11; // seconds that water keeps its fire down
class Penitent extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'penitent',
      hp: 146,
      stanceMax: 100,
      mass: 1.55,
      flinch: 17,
      r: 0.42,
      ripR: 1.4,
      heft: 1,
      coup: { by: 'ripo', far: 1.12, near: 0.42 }, // on its knees: he need not climb
      stagger: 3.2,
      noticeT: 2,
      speed: { walk: 1.0, run: 2.2, side: 0.85, back: 0.9, accel: 4.5, turn: 2.8 },
      mind: { near: 1.3, ring: 2.9, eyes: { range: 9, wide: 1.1 }, temper: { bold: 0.5, patient: 0.6, cunning: 0.15, fear: 0.1, tempo: 0.95 } },
      ...o,
      mesh: 'penitent',
      bones: 'penitentRig',
      dials: PEN,
      stance: PEN_ON,
      ease: PEN_EASE,
      moves: PEN_MOVES,
      loose: {
        hip: [17, 0.62], hipR: [16, 0.6], back: [15, 0.52], neck: [16, 0.5], head: [17, 0.45], jaw: [26, 0.5], flare: [19, 0.28], L: [24, 0.6], R: [19, 0.5], elL: [20, 0.8], elR: [18, 0.8], wL: [24, 0.6], wR: [20, 0.6],
        pray: [16, 1], curl: [26, 1], fire: [12, 0.8], lf: [60, 1], rf: [60, 1], lfR: [40, 1], rfR: [40, 1],
      },
      feet: { homes: [[0.13, 0.03], [-0.13, -0.03]], phase: [0, 0.5], stride: s => 0.62 + 0.36 * s, duty: [0.68, 0.5], lift: [0.055, 0.12], reach: 0.16, twist: 0.5, quick: 0.3, max: 0.7, toe: 0.16, span: 0.42, run: [2.2, 4] },
    });
    this.act.rim = 0.12;
    const w = 0.9 + 0.22 * abs(n1(this.seed + 2));
    this.act.tint = [w * (1 + 0.05 * n1(this.seed + 5)), w, w * (1 + 0.05 * n1(this.seed + 6))];
    this.dry = this.act.tint;
    this.lies = 3.1; // the fire has to go out first
    this.way = n1(this.seed + 9) > 0 ? 1 : -1; // which way round it was told to walk
    this.lap = 0;
    this.spin = 0; // how far round the ball has gone
    this.speedB = 0; // and how fast it is going
    this.hold = 0;
    this.heart = 0.3;
    this.wetted = 0; // seconds until the fire has come through the crust again
    this.choked = 0; // and how far out it is, for the eye
    this.mutter = rnd(1, 4);
    this.chain = new Tail(this.sk, 17, [-0.145, 0.13, -0.06], 25, 4, 0.3, { r: 0.016, grav: -10, drag: 2.2, stir: 0, round: true, dir: vnorm([0, -0.38, -0.925]), bind: vnorm([0, -0.38, -0.925]) });
    this.stand();
  }
  stand() {
    super.stand();
    this.spin = this.speedB = 0;
    if (this.chain) this.chain.s.fresh = true;
  }
  get ball() {
    return this.state === 'attack' && this.move === 'roll' && this.ct > 0.5;
  }
  // the fire can be got at
  get bare() {
    return this.open > 0 || this.state === 'open' || this.state === 'spit' || (this.state === 'attack' && this.move === 'pray' && this.ct > 0.4 && this.ct < 3.4);
  }
  core() {
    return this.p('curl') > 0.5 ? this.sk.P[1].slice() : this.sk.attach(3, [0, 1.22, 0]);
  }
  lockP() {
    return vadd(this.core(), [0, 0.06, 0]);
  }
  caps() {
    const K = this.sk,
      P = K.P;
    if (this.p('curl') > 0.5) {
      const q = this.mid || P[1];
      return [[vadd(q, [0, -0.12, 0]), vadd(q, [0, 0.12, 0]), 0.42, 'body']];
    }
    return [
      [P[1], K.attach(3, [0, 1.34, -0.04]), 0.24, 'body'],
      [K.attach(5, [0, 1.52, 0.05]), K.attach(5, [0, 1.66, 0.03]), 0.12, 'head'],
      [P[8], P[9], 0.06, 'arm'],
      [P[11], P[12], 0.1, 'arm'],
      [P[14], P[15], 0.07, 'leg'],
      [P[17], P[18] || P[17], 0.07, 'leg'],
    ];
  }
  voice(what, m, o) {
    const at = { p: this.pos, r: rnd(0.94, 1.05), ...o };
    if (what === 'wind') Snd.play('penitentWind', at);
    // it is round when the last plate shuts
    else if (what === 'attack' && m.name === 'roll') Snd.play('penitentCurl', { ...at, top: 0.6 * this.warp.wind });
    else if (what === 'attack') Snd.play(m.name === 'pray' ? 'penitentUncurl' : m.swing === false ? 'penitentWind' : 'penitentAtk', at);
    else if (what === 'notice') Snd.play('penitentNotice', at);
    else if (what === 'open') Snd.play('penitentStagger', at);
    else if (what === 'hurt' || what === 'stab') Snd.play('penitentHurt', at);
    else if (what === 'die') Snd.play('penitentDie', at);
  }
  step(i, f, k) {
    if (f.p[1] < -0.01) FX.splash([f.p[0], 0, f.p[2]], 0.18 + 0.1 * k, 3);
    else FX.dust(f.p, 1, 0.16, [0.05, 0.04, 0.036]);
    Snd.play('penitentStep', { p: f.p, v: 0.3 + 0.25 * k, r: i ? 0.94 : 1.04 });
  }
  // round, and round. Now and then it stops to ask whether it feels better yet
  calm(dt) {
    const w = this.want,
      h = this.home,
      x = this.pos[0] - h.x,
      z = this.pos[2] - h.z,
      d = hypot(x, z);
    this.lap -= dt;
    if (this.lap < 0) {
      this.rest = !this.rest;
      this.lap = this.rest ? rnd(1.6, 3.5) : rnd(6, 14);
      if (this.rest) Snd.play('penitentIdle', { p: this.pos, v: 0.8 });
    }
    if (this.rest) {
      w.x = w.z = 0;
      w.turn = 0;
      return;
    }
    const a = atan2(x, z) + (this.way * PI) / 2 + this.way * clamp((d - 1.5) * 0.9, -1, 1);
    w.yaw = d < 0.15 ? this.yaw : a;
    w.turn = 0.4;
    const v = this.speed.walk * 0.55;
    w.x = sin(this.yaw) * v;
    w.z = cos(this.yaw) * v;
    if (this.stuck > 0.5) {
      this.way = -this.way;
      this.stuck = 0;
    }
  }
  // ───── water. What was red goes black and splits, and whatever it was about to do with its fire comes to nothing
  onSoak(what, k) {
    if (what === 'water' && k >= 0.35) this.quench();
  }
  quench() {
    if (this.dead || this.dormant || this.state === 'spit') return;
    const again = this.wetted > 0,
      p = this.core();
    this.wetted = PEN_WET;
    for (let i = 0; i < (again ? 4 : 16) * FX.q; i++) Soak.steam(vadd(p, [fxr(-0.35, 0.35), fxr(-0.35, 0.4), fxr(-0.35, 0.35)]), fxr(0.8, 1.5));
    Snd.play('sizzle', { p, v: 1, r: 0.7 });
    if (this.state === 'attack' && (this.move === 'roll' || (!again && /^(pray|spew)$/.test(this.move)))) this.breakOpen(3);
    if (again) return;
    Snd.play('crustCrack', { p });
    Debris.throwChips(p, [0, 1, 0], 'slag', 14);
    this.gust = 0;
    Bus.emit('quenched', { foe: this });
  }
  rekindle() {
    this.wetted = 0;
    this.gust = 0.9;
    const p = this.core();
    Snd.play('oilCatch', { p, v: 0.7, r: 0.7 });
    FX.embers(p, 20, 1.6);
  }
  // ───── the crust
  hurt(d, poise, h) {
    if (this.dormant || this.dead || this.state === 'spit') return super.hurt(d, poise, h);
    const from = abs(wrapA(atan2(-h.dir[0], -h.dir[2]) - this.yaw)), // 0 struck from the front
      ball = this.ball && this.p('curl') > 0.6,
      back = from > 1.75;
    const whole = poise;
    let k = 1,
      turned = false;
    if (ball) {
      k = 0.12;
      poise *= 0.35;
      turned = true;
    } else if (this.bare) k = back ? 0.8 : 1.25;
    else if (back) {
      k = 0.34;
      poise *= 0.6;
      turned = true;
    } else k = 0.72;
    const split = this.wetted > 0;
    if (split) {
      k = max(k, back ? 1 : 1.2);
      poise = whole * 1.3;
      turned = false;
    }
    const r = super.hurt(d * k, poise, h);
    if (split) {
      Debris.throwChips(h.p, vmul(h.dir, -0.7), 'slag', h.heavy ? 11 : 6);
      Snd.play('crackSlag', { p: h.p, v: h.heavy ? 1 : 0.7 });
      return r;
    }
    if (turned && !this.dead) {
      // it rings, and a piece of it comes away
      FX.sparks(h.p, h.heavy ? 30 : 18, vmul(h.dir, -1), [3.2, 1.5, 0.45], 6);
      Debris.throwChips(h.p, vmul(h.dir, -0.7), 'slag', h.heavy ? 7 : 4);
      return r === 'flesh' ? 'metal' : r;
    }
    if (this.bare && !back) {
      // into the fire
      Spill.burst(h.p, vnorm(vadd(vmul(h.dir, -0.8), [0, 0.7, 0])), { blood: 'slag', amount: h.heavy ? 1.2 : 0.7, speed: 3.2, wide: 0.6 });
      FX.embers(h.p, h.heavy ? 22 : 12, 1.6);
      this.gust = 1;
    }
    return r;
  }
  breakOpen(t) {
    if (this.p('curl') > 0.3) {
      FX.dust(this.pos, 8, 0.8, [0.06, 0.05, 0.045]);
      Debris.throwChips(this.core(), [0, 1, 0], 'slag', 12);
    }
    this.speedB = 0;
    super.breakOpen(t);
  }
  // ───── the ball
  rolling(dt) {
    const p = G.player,
      yaw = yawOf(this.pos, p.pos),
      off = wrapA(yaw - this.yaw);
    this.at(0.74, 'go', () => {
      this.rollT = 0;
      this.past = 0;
      this.ending = false;
      this.speedB = 1.2;
      this.spin = 0;
      FX.splashOrDust(this.pos, 0.6);
    });
    if (this.ct < 0.74) return;
    this.ct = min(this.ct, 1.5); // it goes on for as long as it goes on
    this.rollT += dt;
    if (!this.ending) {
      this.speedB = min(6.6, this.speedB + 9.5 * dt);
      if (abs(off) < 1.5 && !p.dead) this.yaw += clamp(off * 3, -0.95, 0.95) * dt;
      else this.past += dt;
      if (this.past > 0.28 || this.rollT > 2.1 || p.dead) {
        // it has to come round the right way up, so it cannot stop just anywhere
        this.ending = true;
        this.end = Math.ceil((this.spin + 2.2) / TAU) * TAU;
      }
    }
    let v = this.speedB;
    if (this.ending) {
      const left = max(0, this.end - this.spin) * PEN_R;
      v = this.speedB = min(v, sqrt(2 * 6.5 * left) + 0.25);
      if (left < 0.02) return this.kneel();
    }
    const x = this.pos[0],
      z = this.pos[2],
      s = sin(this.yaw),
      c = cos(this.yaw),
      y = World.height(x, z);
    this.go2(s * v * dt, c * v * dt, dt);
    const got = (this.pos[0] - x) * s + (this.pos[2] - z) * c;
    this.spin += max(got, v * dt * 0.25) / PEN_R;
    this.hold = got < v * dt * 0.3 && v > 2 ? this.hold + dt : 0;
    if (this.hold > 0.05) return this.crash();
    // it grinds
    Snd.run(this, 'penitentRoll', this.pos, 0.35 + v * 0.1, 0.72 + v * 0.045);
    const q = [this.pos[0] - s * 0.1, y + 0.03, this.pos[2] - c * 0.1];
    if (y < -0.1) return this.quench(); // it has rolled into the sea
    if (y < -0.02) {
      if (random() < dt * 14) FX.splash([q[0], 0, q[2]], 0.5, 6);
    } else if (random() < dt * 34 * FX.q) FX.sparks(q, 3, [-s, 0.6, -c], [3, 1.3, 0.35], 4);
    if (random() < dt * 12) FX.dust(q, 2, 0.5, [0.06, 0.05, 0.045]);
    this.track = (this.track || 0) - v * dt;
    if (this.track < 0) {
      this.track = 0.42;
      if (y > -0.02) Stains.add(this.pos[0], this.pos[2], rnd(0.2, 0.28), { kind: 'scorch', col: [0.012, 0.009, 0.008], k: 0.55 });
    }
    this.rumble = (this.rumble || 0) - dt * v;
    if (this.rumble < 0) {
      this.rumble = 2.6;
      Snd.play('penitentStep', { p: this.pos, v: 0.9, r: rnd(0.55, 0.7) });
      if (this.dist() < 5) G.shake(0.05);
    }
  }
  // a wall does to it what a sword cannot
  crash() {
    this.hold = 0;
    const q = [this.pos[0] + sin(this.yaw) * 0.5, this.pos[1] + 0.5, this.pos[2] + cos(this.yaw) * 0.5];
    Snd.play('slam', { p: q });
    Snd.play('crustCrack', { p: q });
    G.shake(0.35);
    FX.sparks(q, 34, vmul(dirY(this.yaw), -1), [3.2, 1.4, 0.4], 7);
    Debris.throwChips(q, vadd(vmul(dirY(this.yaw), -1), [0, 0.6, 0]), 'slag', 16);
    this.push[0] -= sin(this.yaw) * 3.2;
    this.push[1] -= cos(this.yaw) * 3.2;
    this.hp = max(1, this.hp - this.maxHp * 0.06);
    this.breakOpen(3.4);
  }
  kneel() {
    this.spin = 0;
    this.speedB = 0;
    Troupe.struck(this);
    this.perform('pray', { sure: true, hold: 0, wind: 1, rec: 1 });
  }
  onMove(name) {
    this.blessed = false;
    if (name === 'pray' && this.p('curl') < 0.5) this.ct = 0.34; // it was on its feet: it only has to go down
  }
  amen() {
    this.blessed = true;
    if (this.wetted > 0) return this.rekindle(); // all that its prayer brings it now is the fire
    const p = this.core();
    this.hp = min(this.maxHp, this.hp + this.maxHp * 0.16);
    this.ghost = max(this.ghost, this.hp);
    this.stance = 0;
    Wounds.mend(this, 0.35);
    this.shock([this.pos[0], 0, this.pos[2]], { speed: 5.6, max: 4.6, dmg: 14, kind: 'heavy', w: 1.3 });
    FX.flash(p, 1.5, [2.2, 0.6, 0.1], 0.28);
    FX.embers(p, 40, 2.6, [2.2, 0.6, 0.12]);
    for (let i = 0; i < 26 * FX.q; i++) {
      // the ash on the floor stands up and leaves
      const a = rnd(TAU),
        v = rnd(2.2, 4.4);
      FX.add({ p: [this.pos[0] + sin(a) * 0.4, this.pos[1] + 0.05, this.pos[2] + cos(a) * 0.4], v: [sin(a) * v, rnd(0.1, 0.9), cos(a) * v], t: 1, s: rnd(0.08, 0.16), s1: rnd(0.4, 0.8), c: [0.075, 0.05, 0.04], a: 0.42, l: rnd(0.6, 1.1), d: 2.4, fi: 0.05 });
    }
    G.light(p, [4, 1.2, 0.25], 9, 0.5);
    G.shake(0.22);
    Snd.play('penitentPray', { p: this.pos, r: 0.8 });
    this.gust = 1.4;
  }
  footing(m) {
    if (!m.feet || this.p('curl') > 0.4) return null;
    const p = (k, i) => this.p(k, i);
    return [
      [p('lf', 0), max(0, p('lf', 1)), p('lf', 2), p('lfR', 0), p('lfR', 1)],
      [p('rf', 0), max(0, p('rf', 1)), p('rf', 2), p('rfR', 0), p('rfR', 1)],
    ];
  }
  weapon(m) {
    const K = this.sk,
      P = K.P,
      fist = () => [vlerp(P[11], P[12], 0.25), K.attach(11, [-0.375, 0.8, 0.07]), 0.12];
    if (m.name === 'roll') {
      const q = this.mid || P[1],
        s = sin(this.yaw) * 0.12,
        c = cos(this.yaw) * 0.12;
      return [[q[0] - s, q[1], q[2] - c], [q[0] + s, q[1] + 0.1, q[2] + c], 0.4];
    }
    if (m.name === 'palm') return [vlerp(P[8], P[9], 0.6), K.attach(9, [0.378, 0.74, 0.12]), 0.11];
    if (m.name === 'spew') {
      // where the front of it has got to, and it falls as it goes
      const a = K.attach(5, [0, 1.515, 0.15]),
        d = this.maw(),
        t = clamp(this.ct - 0.98, 0.02, 0.42),
        at = u => [a[0] + d[0] * SPEW_V * u, max(this.pos[1] + 0.05, a[1] + d[1] * SPEW_V * u - 4.9 * u * u), a[2] + d[2] * SPEW_V * u];
      return [[a, at(t * 0.5), 0.13], [at(t * 0.5), at(t), 0.17]];
    }
    if (m.name === 'slam') return [fist(), [vlerp(P[8], P[9], 0.4), K.attach(9, [0.378, 0.74, 0.12]), 0.11]];
    return fist();
  }
  // which way its mouth is pointing
  maw() {
    const f = qrot(this.sk.R[5], [0, -0.06, 1]);
    return vnorm([f[0], clamp(f[1], -0.3, 0.12), f[2]]);
  }
  // it comes up as a rope as thick as a wrist, breaks as it falls, and lies there burning
  spewing(dt) {
    const a = this.sk.attach(5, [0, 1.512, 0.145]),
      d = this.maw(),
      on = this.ct < 1.56,
      k = on ? smooth(0.97, 1.06, this.ct) * (1 - 0.65 * smooth(1.3, 1.56, this.ct)) : 0;
    this.at(0.97, 'retch', () => {
      Snd.play('penitentAtk', { p: this.pos, r: 0.72 });
      this.gush = [-1, -1, -1];
      this.gust = 0.8;
    });
    if (on && Wounds.level !== 'none') {
      const id = Spill.id('slag');
      for (let i = 0; i < 3; i++) {
        const w = i ? 0.35 : 0.06,
          v = SPEW_V * (i ? rnd(0.8, 1.02) : rnd(0.95, 1.05));
        this.gush[i] = Spill.rope(this.gush[i], id, [a[0] + rnd(-0.01, 0.01), a[1] + rnd(-0.006, 0.006), a[2]], [d[0] * v + rnd(-w, w), d[1] * v + rnd(-w, w), d[2] * v + rnd(-w, w)], (i ? 0.012 : 0.026) * (0.45 + 0.55 * k), 1.6);
      }
      if (random() < dt * 22) Spill.sheet(a, vnorm(vadd(d, [rnd(-0.12, 0.12), rnd(-0.04, 0.12), rnd(-0.12, 0.12)])), 'slag', 0.5);
    }
    if (on) {
      if (random() < dt * 40) FX.embers(vmad(a, d, rnd(0, 0.5)), 1, 1);
      G.light(vmad(a, d, 0.5), [2.6 * k, 0.9 * k, 0.2 * k], 5, 0.08);
      FX.glows.push({ p: a, s: 0.24, c: [0.8 * k, 0.27 * k, 0.05 * k] });
    }
    this.at(1.3, 'fall', () => {
      const n = min(1.9, max(0.8, dist2(this.pos, G.player.pos) - 0.1)),
        q = vmad([a[0], this.pos[1], a[2]], vnorm([d[0], 0, d[2]]), n);
      Scald.pour(q[0], q[2], 0.5, { foe: this, dmg: 7 });
      FX.dust(q, 3, 0.5, [0.05, 0.045, 0.04]);
    });
  }
  standing(B, dt) {
    const S = this.sway,
      at = (k, i = 0) => PEN.at(k, i),
      v = hypot(this.v[0], this.v[1]);
    B[at('hip')] += 0.035 * S.side;
    B[at('hip', 1)] += 0.008 * S.b - 0.012 * abs(S.side);
    B[at('hipR', 2)] -= 0.05 * S.side;
    B[at('back')] -= 0.07 * S.b * (0.6 + S.deep);
    B[at('back', 1)] += 0.05 * S.n(3, 0.3);
    B[at('back', 2)] += 0.05 * S.side - 0.05; // the heavy arm pulls it over
    B[at('flare')] += 0.1 * S.b * (0.5 + 1.2 * S.deep);
    B[at('head')] += 0.05 * S.n(4, 0.5);
    B[at('head', 2)] += 0.09 * S.n(5, 0.35);
    B[at('fire')] += 0.12 * S.b + 0.25 * S.deep;
    B[at('L', 2)] += 0.025 * S.n(6, 0.6);
    B[at('R', 1)] += 0.02 * S.n(7, 0.4);
    // it never stops talking under its breath
    B[at('jaw')] += 0.07 * max(0, S.n(8, 5.5)) + 0.05 * S.deep;
    if (v > 0.2 && this.steps) {
      const a = this.steps.ph * TAU,
        k = sat(v / 1.1);
      B[at('hip')] += 0.04 * k * cos(a);
      B[at('hip', 1)] += 0.022 * k * cos(2 * a) - 0.012 * k;
      B[at('hipR', 1)] += 0.1 * k * sin(a);
      B[at('hipR', 2)] += 0.06 * k * cos(a);
      B[at('back', 1)] -= 0.16 * k * sin(a);
      B[at('back')] += 0.05 * k + 0.03 * k * cos(2 * a + 0.6);
      B[at('L', 2)] -= 0.13 * k * sin(a);
      B[at('R', 2)] += 0.1 * k * sin(a - 0.5); // late: it weighs as much as the rest of it
      B[at('head')] -= 0.03 * k * cos(2 * a);
      B[at('flare')] += 0.05 * k * max(0, cos(2 * a));
    } else if (!this.roused && this.rest) {
      // a hand goes to the breast
      B[at('L')] = 0.06;
      B[at('L', 1)] = 1.16 + 0.02 * S.b;
      B[at('L', 2)] = 0.2;
      B[at('elL')] = 70 * D2R;
      B[at('neck')] += 0.12;
    }
  }
  over(P, dt) {
    const m = this.clip,
      S = this.state;
    if (S !== 'attack' || !m) {
      if (abs(this.spin) > 1e-3) this.spin = damp(wrapA(this.spin), 0, 14, dt);
      this.mutter -= dt;
      if (this.mutter < 0 && !this.dead && S !== 'open') {
        this.mutter = rnd(3.5, 8);
        Snd.play('penitentIdle', { p: this.pos, v: 0.6 });
      }
      return;
    }
    if (m.name === 'roll') this.rolling(dt);
    if (this.clip !== m) return;
    if (m.name === 'pray') {
      this.at(1.0, 'say', () => Snd.play('penitentPray', { p: this.pos }));
      this.at(3.3, 'amen', () => this.amen());
      // muttering
      P[PEN.at('jaw')] += (this.ct > 0.9 && this.ct < 3.1 ? 0.13 : 0) * max(0, sin(this.ct * 17) * (0.6 + 0.4 * sin(this.ct * 7.3)));
      const p = this.core();
      if (this.ct > 0.6 && this.ct < 3.3 && random() < dt * (10 + 14 * this.ct) * FX.q) FX.add({ p: vadd(p, [rnd(-0.12, 0.12), rnd(-0.1, 0.1), rnd(-0.12, 0.12)]), v: vadd(vmul(dirY(this.yaw), 0.35), [0, rnd(0.4, 1), 0]), t: 0, s: rnd(0.008, 0.018), c: [2.6, 0.9, 0.2], l: rnd(0.8, 1.6), g: 0.5, d: 0.8, sw: 1.6 });
    }
    if (m.name === 'spew' && this.ct > 0.97) this.spewing(dt);
    if (m.slam)
      this.at(m.slam, 'slam', () => {
        const q = this.sk.attach(11, [-0.375, 0.76, 0.08]),
          g = [q[0], World.height(q[0], q[2]) + 0.03, q[2]],
          big = m.name === 'slam';
        if (q[1] - g[1] > 0.75) return;
        Impact.land(g, big ? 2.6 : 1.2, { snd: big ? 'slam' : 'thudStone' });
        for (let i = 0; i < (big ? 5 : 2); i++) {
          const a = rnd(TAU);
          Spill.burst(vadd(g, [0, 0.06, 0]), vnorm([sin(a), 0.9, cos(a)]), { blood: 'slag', amount: 0.55, speed: big ? 3.6 : 2.4, wide: 0.5 });
        }
        FX.embers(g, big ? 26 : 12, big ? 2.2 : 1.4);
        if (big && !this.hitOn.p && this.blast(g, 1.15, { dmg: 14, kind: 'light' }) === 'hit') this.hitOn.p = 1;
      });
  }
  shape(P, dt) {
    const K = this.sk,
      p = (k, i = 0) => P[PEN.at(k, i)],
      F = this.steps.f,
      ground = (x, z) => World.height(x, z),
      s = sin(this.yaw),
      c = cos(this.yaw),
      curl = clamp(p('curl')),
      y0 = lerp(this.pos[1], (F[0].p[1] + F[1].p[1]) / 2, curl > 0.5 ? 0 : 0.8);
    if (curl > 0.5) this.steps.place(this.pos, this.yaw, ground);
    K.root([this.pos[0], y0, this.pos[2]], qaxis(0, 1, 0, this.yaw));
    // standing, the pelvis is carried by the legs. As a ball everything turns about the middle of the ball
    const lx = this.lean[0],
      lz = this.lean[1],
      q0 = qmul(qeuler(p('hipR') + lz * 0.7, p('hipR', 1), 0), qaxis(0, 0, 1, p('hipR', 2) - lx * 0.7)),
      q1 = qaxis(1, 0, 0, this.spin + p('hipR')),
      o = qrot(q1, PEN_MID),
      bob = this.ball && this.speedB > 1 ? 0.012 * abs(sin(this.spin * 1.5)) : 0;
    const at0 = [p('hip'), p('hip', 1), p('hip', 2)],
      at1 = [-o[0], PEN_R + bob - o[1] - K.b[1][1], -o[2] - K.b[1][2]];
    K.T[1] = vlerp(at0, at1, curl);
    K.L[1] = curl > 0 ? qslerp(q0, q1, curl) : q0;
    const b0 = p('back'),
      b1 = p('back', 1),
      b2 = p('back', 2);
    K.L[2] = qmul(qaxis(0, 1, 0, b1 * 0.4), qmul(qaxis(0, 0, 1, b2 * 0.45), qaxis(1, 0, 0, b0 * 0.46)));
    K.L[3] = qmul(qaxis(0, 1, 0, b1 * 0.6), qmul(qaxis(0, 0, 1, b2 * 0.55), qaxis(1, 0, 0, b0 * 0.54)));
    // it looks at you from under the hood, as far as the hood allows
    let to = 0,
      nod = 0;
    if (this.roused && !this.dead && curl < 0.2 && this.state !== 'open' && this.state !== 'spit' && this.move !== 'pray') {
      const e = G.player.core ? G.player.core() : vadd(G.player.pos, [0, 1.1, 0]),
        h = K.P[5];
      to = clamp(wrapA(yawOf(h, e) - this.yaw - b1 - p('hipR', 1)), -0.9, 0.9);
      nod = clamp(-atan2(e[1] - h[1], max(0.6, dist2(h, e))), -0.4, 0.4) * 0.6;
    }
    this.lookY = damp(this.lookY || 0, to, 6, dt);
    this.lookN = damp(this.lookN || 0, nod, 6, dt);
    K.bend(4, p('neck'), this.lookY * 0.4);
    K.L[5] = qmul(qeuler(p('head') + this.lookN, p('head', 1) + this.lookY * 0.6, 0), qaxis(0, 0, 1, p('head', 2)));
    K.bend(6, p('jaw'));
    K.fk(1, 7);
    this.mid = vadd(K.P[1], qrot(K.R[1], PEN_MID));
    // plates: each hangs on the one above it and lifts at the lip
    const fl = p('flare');
    for (let i = 0; i < 6; i++) K.bend(19 + i, fl * (0.55 + 0.11 * i) + 0.02 * this.sway.n(12 + i, 0.8), 0, 0.02 * this.sway.n(20 + i, 0.6));
    K.fk(19, 25);
    // arms
    const cq = K.R[3];
    for (const [q, i, b, sd] of [['L', 'elL', 7, 1], ['R', 'elR', 10, -1]]) {
      K.L[b] = Q();
      K.fk(b, b + 1);
      let x = p(q),
        y = p(q, 1),
        z = p(q, 2);
      if (this.state === 'attack' && this.aim.k > 0 && curl < 0.1) {
        const e = this.aim.yaw * this.aim.k * 0.7;
        [x, z] = [cos(e) * x + sin(e) * z, cos(e) * z - sin(e) * x];
        y += this.aim.up * this.aim.k * 0.5;
      }
      const W = K.attach(3, [x, y, z]),
        g = ground(W[0], W[2]) + 0.07,
        e = p(i);
      if (curl < 0.5 && W[1] < g) W[1] = g;
      K.limb(b, b + 1, b + 2, W, qrot(cq, [sin(e) * sd, -0.32, -cos(e)]));
      // hands: as the forearm has them, or up and together
      const w = sd > 0 ? 'wL' : 'wR',
        rest = vnorm(vsub(K.b[b + 2], K.b[b + 1])),
        free = qmul(K.R[b + 1], qeuler(p(w), 0, p(w, 1))),
        pr = clamp(p('pray'));
      K.R[b + 2] = pr > 0.002 ? qslerp(free, qmul(K.R[3], qfromTo(rest, vnorm([0, 0.94, 0.34]))), pr) : free;
    }
    // legs
    for (let i = 0; i < 2; i++) {
      const b = 13 + i * 3,
        f = F[i],
        sd = i ? -1 : 1,
        pit = max(0, f.pit);
      K.L[b] = Q();
      K.fk(b, b + 1);
      const fy = f.yaw,
        fq = qmul(qaxis(0, 1, 0, fy), qaxis(1, 0, 0, f.pit)),
        toe = 0.13;
      let W = [f.p[0] + sin(fy) * toe * (1 - cos(pit)) * 0.6, f.p[1] + 0.09 + (f.up || 0) + 0.115 * sin(min(pit, 1.45)), f.p[2] + cos(fy) * toe * (1 - cos(pit)) * 0.6],
        R_ = fq;
      const pole = [s * 0.9 + c * sd * 0.16, 0.25, c * 0.9 - s * sd * 0.16];
      if (curl > 0.003) {
        const T = K.attach(1, [sd * PEN_TUCK.ankle[0], PEN_TUCK.ankle[1], PEN_TUCK.ankle[2]]);
        W = vlerp(W, T, curl);
        R_ = qslerp(fq, qmul(K.R[1], qaxis(1, 0, 0, PEN_TUCK.toe)), curl);
        const up = qrot(K.R[1], [sd * PEN_TUCK.knee[0], PEN_TUCK.knee[1], PEN_TUCK.knee[2]]);
        for (let j = 0; j < 3; j++) pole[j] = lerp(pole[j], up[j], curl);
      }
      K.limb(b, b + 1, b + 2, W, pole);
      K.R[b + 2] = R_;
    }
    this.chain.step(dt, G.time, ground(this.pos[0], this.pos[2]) + 0.014);
  }
  glow(dt) {
    super.glow(dt);
    const m = this.clip,
      hot = this.state === 'attack' && m && m.dmg && this.ct < m.hit[0][0] ? smooth(0.1, 0.9, this.ct / this.peak) : 0;
    this.gust = damp(this.gust || 0, 0, 3.5, dt);
    if (this.wetted > 0 && !this.dead) {
      this.wetted -= dt;
      if (fx01() < dt * 6 * FX.q) Soak.steam(this.sk.attach(3, [fxr(-0.2, 0.2), fxr(1, 1.4), fxr(-0.2, 0.1)]), 0.55);
      if (!(this.wetted > 0)) this.rekindle();
    }
    this.choked = damp(this.choked, this.wetted > 0 ? 1 : 0, this.wetted > 0 ? 9 : 1.6, dt);
    this.heart = damp(this.heart, clamp(this.p('fire'), 0, 1.6) * (1 - this.choked), 9, dt);
    const life = (this.dead ? 1 - smooth(1.3, 3.0, this.deadT) : 1) * (1 - 0.97 * this.choked),
      beat = 0.86 + 0.14 * sin(G.time * (3 + 4 * this.sway.deep) + this.seed);
    this.lit = (0.75 + 1.9 * this.heart + 0.9 * hot + 1.6 * this.gust) * beat * life;
    this.act.em = this.lit + this.burnV * 20;
    this.act.tint = this.choked > 0.01 ? [this.dry[0] * (1 - 0.8 * this.choked), this.dry[1] * (1 - 0.66 * this.choked), this.dry[2] * (1 - 0.6 * this.choked)] : this.dry; // and what is red in its paint is gone with it
    if (!(this.open > 0)) this.act.emc = [1, 1, 1];
    const k = this.heart * life * (1 - clamp(this.p('curl'))) + this.gust * 0.5 * life;
    if (k > 0.15) FX.glows.push({ p: this.sk.attach(3, [0, 1.21, 0.14]), s: 0.34 + 0.22 * k, c: [0.85 * k, 0.27 * k, 0.05 * k] });
    // smoke, where there is air for it
    if (life > 0.2 && random() < dt * (1.6 + 5 * this.heart) * FX.q) {
      const q = this.sk.attach(random() < 0.4 ? 5 : 3, random() < 0.4 ? [0.03, 1.78, -0.05] : [rnd(-0.15, 0.15), 1.35, -0.22]);
      FX.add({ p: q, v: [rnd(-0.08, 0.08), rnd(0.25, 0.5), rnd(-0.08, 0.08)], t: 1, s: 0.05, s1: rnd(0.25, 0.42), c: [0.02, 0.018, 0.018], a: 0.3, l: rnd(1.2, 2.2), d: 0.4, fi: 0.3 });
    }
  }
  lights(L) {
    const k = max(0, this.heart - 0.3) * (this.dead ? 1 - smooth(1.3, 3.0, this.deadT) : 1) * (1 - (this.disv || 0)) + 0.6 * (this.gust || 0);
    if (k > 0.08 && L.length < 8) L.push({ p: this.sk.attach(3, [0, 1.2, 0.34]), c: [2.5 * k, 0.85 * k, 0.2 * k], r: 4.2, v: 0.5 });
  }
}

if (typeof Wounds !== 'undefined')
  Wounds.body('penitent', {
    blood: 'slag',
    // a skin of clinker, meat that has been cooked, and under that it is still burning
    inside: { is: 'slag', fat: [0.042, 0.026, 0.019, 0.007], flesh: [0.2, 0.022, 0.01], deep: [0.34, 0.045, 0.008, 0.024], glow: [1.15, 0.12, 0.008], fibre: 0.9, rough: 0.45, sss: 0.15, coat: 0.25, n: 1.8 },
    tough: 1.25,
    parts: [
      { id: 'armL', bone: 8, hp: 46 },
      { id: 'armR', bone: 10, hp: 70 },
      { id: 'head', bone: 5, hp: 40, only: 'dead' },
    ],
    cleave: true,
  });
Bestiary.add('penitent', {
  name: 'Slag Penitent',
  cls: Penitent,
  packs: ['foe_penitent'],
  cost: 3,
  regions: { vents: 2.4 },
  tags: ['common', 'large'],
  nacre: 58,
});
