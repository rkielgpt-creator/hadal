// ───────────────────────── the Brine Choristers: what they have learnt since (chorister.js holds the first verses) ─────────────────────────
// All three   clasp   open arms, then closed ones: it sings into his helm while another strikes (dirge)
//             gout    the bellows full of brine, coughed at whoever stands off, or up on something
//             wail    is now taken up by the next of them, half a breath later
// Tenor       trip    the bill along the ground, behind his heel, and back again: he comes with it
//             mow     three swathes at a walk. Backwards is no way out of it
// Treble      flank   round to his side in one breath, and in
//             vault   over the bass's shoulders, and down on him from above
// Bass        scoop   from the ground up, under the ribs. He goes the way he stands: mind what is behind you
//             beat    the time beaten on the floor, three rings, the last one large. Rotten planks do not bear it
// And while nobody is there to hear them they go in procession, one behind another, as they did when there was somewhere to go to.
// prettier-ignore
for (const V of ['tenor', 'treble', 'bass']) {
  const M = CHOIR_MOVES[V],
    B = CHOIR_POSE[V],
    all = {};
  for (const k of ['hip', 'hipR', 'ch', 'hd', 'rh', 'sw', 'lh', 'la', 'lf', 'lfR', 'rf', 'rfR', 'x1', 'x2']) all[k] = B[k];
  const K = (n, d, keys, o) => (M[n] = new Clip(n, d, P_CHOIR[V], keys, o)),
    lowV = V === 'bass' ? 0.06 : 0;

  // ── it comes with open arms
  K('clasp', 2.0, [
    [0, all],
    [0.3, { rh: [-0.62, -0.02, 0.0], sw: [-92, 8], lh: [0.64, 0.06, 0.04], la: [84, 10], ch: [-6, 0, 0], hipR: [0, 0, 0], hip: [0, -0.1 - lowV, -0.08], hd: [-12, 0, 10], x1: [0.5], x2: [-0.7], lf: [0.15, 0, 0.16], rf: [-0.16, 0, -0.18] }],
    [0.62, { rh: [-0.68, 0.18, -0.06], sw: [-104, 24], lh: [0.7, 0.24, -0.04], la: [80, 24], ch: [-15, 0, 0], hip: [0, -0.06 - lowV, -0.14], hd: [-20, 0, 14], x1: [1.1] }],
    [0.76, { rh: [-0.5, 0.02, 0.4], sw: [-30, 14], lh: [0.5, 0.06, 0.42], la: [110, 10], ch: [10, 0, 0], hip: [0, -0.16 - lowV, 0.1], hd: [-16, 0, 12], lf: [0.15, 0.06, 0.4], rf: [-0.15, 0, -0.26], rfR: [-18, 34], x1: [0.9] }],
    [0.9, { rh: [0.06, -0.1, 0.44], sw: [74, 8], lh: [-0.02, -0.04, 0.48], la: [152, -4], ch: [22, 0, 0], hip: [0, -0.2 - lowV, 0.12], hd: [-8, 0, 20], lf: [0.15, 0, 0.42], x2: [1.1], x1: [0.6] }],
    [1.2, { rh: [0.05, -0.16, 0.36], sw: [80, 0], lh: [0, -0.12, 0.4], ch: [24, 4, 0], hip: [0, -0.22 - lowV, 0.08], x1: [0.1] }],
    [2.0, all],
  ], {
    root: [[0, 0], [0.55, -0.14], [0.9, 1.1], [1.1, 1.16]], reach: 0.62, stop: 0.2, hit: [[0.75, 0.92]], dmg: 5, kind: 'light', hug: true, trail: false, swing: false, pact: 1.0,
    use: { near: 0, far: 2.1, arc: 0.6, w: V === 'bass' ? 0.8 : 0.65, cost: 24, cool: 14, tags: ['patient', 'stop'], score: m => (Troupe.all.length > 1 ? 1.5 : 0.8) * (G.player.hp < 16 ? 0.4 : 1) },
    next: { claw: 0.5 }, link: 1.3,
  });
  // cheek to helm, and the whole chest behind it
  K('dirge', 2.7, [
    [0, { rh: [0.06, -0.1, 0.42], sw: [76, 6], lh: [-0.02, -0.04, 0.46], la: [152, -4], ch: [20, 0, 0], hipR: [8, 0, 0], hip: [0, -0.18 - lowV, 0.1], hd: [-8, 4, 20], lf: [0.17, 0, 0.36], lfR: [14, 4], rf: [-0.18, 0, -0.24], rfR: [-26, 24], x2: [1.1], x1: [0.7] }],
    [0.4, { ch: [8, 8, 5], hip: [0.03, -0.12 - lowV, 0.02], hd: [-18, -6, 24], x1: [1.15] }],
    [0.9, { ch: [14, -9, -6], hip: [-0.03, -0.16 - lowV, 0.04], hd: [-14, 8, 16], x1: [0.7] }],
    [1.4, { ch: [6, 9, 6], hip: [0.03, -0.12 - lowV, 0], hd: [-20, -6, 24], x1: [1.15] }],
    [1.85, { ch: [16, -6, -4], hip: [0, -0.2 - lowV, -0.04], rh: [0, -0.1, 0.34], lh: [0.04, -0.06, 0.36], hd: [-10, 0, 10], x1: [0.4] }],
    // and thrown off
    [2.04, { rh: [-0.2, 0.0, 0.6], sw: [-20, 6], lh: [0.24, 0.02, 0.6], la: [90, 30], ch: [26, 0, 0], hip: [0, -0.24 - lowV, 0.12], x2: [-0.6], x1: [0.9] }],
    [2.7, all],
  ], { root: [[0, 0], [1.85, -0.1], [2.05, 0.15]], hit: [[2.0, 2.06]], edge: false, dmg: 0, trail: false, swing: false, holds: true, track: 0, hold: 0 });

  // ── the bellows full, and out with it
  K('gout', 1.95, [
    [0, all],
    [0.42, { ch: [-12, 0, 0], hipR: [0, 0, 0], hd: [-26, 0, 0], hip: [0, -0.1 - lowV, -0.1], rh: [-0.46, -0.36, -0.1], sw: [-60, -30], lh: [0.24, -0.16, 0.24], la: [70, 20], x1: [-0.35], x2: [0.5] }],
    [0.76, { ch: [-23, 0, 0], hd: [-36, 0, 0], hip: [0, -0.05 - lowV, -0.17], rh: [-0.5, -0.3, -0.2], lh: [0.2, -0.12, 0.26], x1: [-0.35], x2: [0.9] }],
    [0.9, { ch: [30, 0, 0], hd: [-22, 0, 0], hip: [0, -0.26 - lowV, 0.12], rh: [-0.56, -0.24, -0.34], sw: [-140, -10], lh: [0.6, -0.22, -0.28], la: [120, 0], x1: [1.2], x2: [-0.4], lf: [0.15, 0, 0.3] }],
    [1.25, { ch: [34, 3, 0], hd: [-20, 0, 0], hip: [0, -0.27 - lowV, 0.1], x1: [1.05] }],
    [1.95, all],
  ], {
    root: [[0, 0], [0.76, -0.16], [0.92, 0.14]], hit: [[0.88, 0.92]], edge: false, trail: false, swing: false, dmg: 0, hold: 0.3, track: 1.5,
    use: { near: 2.8, far: 9.5, arc: 0.5, w: 0.75, cost: 20, cool: 11, tags: ['deny', 'chase'], score: m => (abs(G.player.pos[1] - m.f.pos[1]) > 1.2 ? 2.6 : m.f.role === 'press' ? 0.8 : 1.5) },
  });
  Object.assign(M.wail, { pact: 0.75 });
  M.wail.use.tags.push('follows', 'group');

  if (V === 'tenor') {
    K('trip', 2.35, [
      [0, all],
      [0.34, { rh: [-0.6, -0.34, -0.14], sw: [-118, -12], ch: [22, -44, 10], hipR: [10, -26, 0], hip: [-0.03, -0.34, -0.1], hd: [-26, 38, 0], lh: [0.36, -0.2, 0.42], x1: [0.4], lf: [0.17, 0, 0.26] }],
      [0.64, { rh: [-0.58, -0.4, -0.22], sw: [-140, -17], ch: [30, -56, 12], hip: [-0.04, -0.45, -0.14], hd: [-34, 50, 0], x1: [0.9] }],
      [0.78, { rh: [-0.34, -0.56, 0.34], sw: [-46, -19], ch: [38, -12, 2], hipR: [16, 0, 0], hip: [0, -0.5, 0.06], hd: [-40, 12, 0], rf: [-0.18, 0, 0.0] }],
      [0.92, { rh: [0.14, -0.57, 0.5], sw: [34, -20], ch: [40, 26, -6], hipR: [18, 16, 0], hip: [0.03, -0.5, 0.12], hd: [-42, -14, 0], lh: [0.5, -0.24, -0.1] }],
      // it has his heel. Now it straightens up, and leans back on it
      [1.08, { rh: [0.18, -0.56, 0.44], sw: [54, -18], ch: [38, 30, -6], hip: [0.03, -0.49, 0.08] }],
      [1.3, { rh: [-0.14, -0.36, 0.06], sw: [16, -24], ch: [6, -14, 6], hipR: [0, -10, 0], hip: [0, -0.24, -0.16], hd: [-14, 14, 0], lh: [0.5, -0.1, 0.2], x1: [1] }],
      [1.6, { rh: [-0.24, -0.38, 0.1], sw: [6, -26], ch: [12, -14, 4], hip: [0, -0.22, -0.12] }],
      [2.35, all],
    ], {
      root: [[0, 0], [0.62, -0.14], [0.92, 0.95], [1.1, 0.95], [1.32, 0.62]], reach: 1.25, hit: [[0.78, 0.95]], dmg: 11, kind: 'heavy', hook: true, pact: 0.35,
      use: { near: 0.5, far: 3, arc: 0.6, w: 0.85, cost: 20, cool: 9, tags: ['answer', 'left', 'stop'] }, next: { hew: 0.8, claw: 0.6 }, link: 1.5,
    });
    K('mow', 3.1, [
      [0, all],
      [0.36, { rh: [-0.46, 0.02, 0.0], sw: [-84, 26], ch: [8, -42, 6], hipR: [6, -24, 0], hip: [-0.02, -0.18, -0.08], lh: [0.34, -0.06, 0.46], hd: [-16, 38, 0], x1: [0.6] }],
      [0.66, { rh: [-0.42, 0.22, -0.16], sw: [-140, 34], ch: [0, -58, 10], hipR: [2, -34, 0], hip: [-0.02, -0.14, -0.14], hd: [-10, 52, 0], x1: [1] }],
      [0.86, { rh: [0.1, -0.28, 0.56], sw: [38, -16], ch: [30, 28, -6], hipR: [16, 18, 0], hip: [0.02, -0.3, 0.12], hd: [-32, -14, 0], rf: [-0.15, 0, 0.36], lf: [0.16, 0, -0.26], lfR: [16, 30], lh: [0.5, -0.18, -0.12], x1: [0.6] }],
      [1.02, { rh: [0.36, -0.34, 0.22], sw: [122, -18], ch: [30, 54, -8], hipR: [14, 32, 0], hip: [0.04, -0.32, 0.08], hd: [-28, -46, 0], x1: [0.9] }],
      [1.2, { rh: [0.37, -0.32, 0.18], sw: [132, -16], ch: [28, 60, -8] }],
      [1.4, { rh: [-0.1, -0.24, 0.56], sw: [-30, -10], ch: [28, -12, 4], hipR: [14, -8, 0], hip: [-0.02, -0.3, 0.12], hd: [-30, 6, 0], lf: [0.16, 0, 0.36], lfR: [10, 0], rf: [-0.16, 0, -0.26], rfR: [-22, 30], lh: [0.42, -0.2, 0.2] }],
      [1.56, { rh: [-0.52, -0.1, 0.12], sw: [-112, 8], ch: [14, -46, 8], hipR: [8, -26, 0], hip: [-0.03, -0.24, 0.02], hd: [-20, 42, 0] }],
      [1.86, { rh: [-0.38, 0.36, -0.2], sw: [-154, 58], ch: [-6, -62, 12], hipR: [0, -36, 0], hip: [-0.02, -0.1, -0.14], hd: [-8, 56, 0], x1: [1.1] }],
      [2.02, { rh: [-0.3, 0.12, 0.42], sw: [-50, 12], ch: [20, -8, 0], hip: [0, -0.24, 0.08], hipR: [10, 2, 0] }],
      [2.14, { rh: [0.24, -0.34, 0.44], sw: [80, -24], ch: [38, 42, -8], hipR: [18, 26, 0], hip: [0.03, -0.35, 0.16], hd: [-32, -28, 0], rf: [-0.15, 0, 0.42], lf: [0.16, 0, -0.3], lfR: [18, 34], lh: [0.5, -0.2, -0.12] }],
      [2.5, { rh: [0.3, -0.4, 0.34], sw: [100, -28], ch: [37, 44, -8], hip: [0.03, -0.34, 0.14], x1: [0.2] }],
      [3.1, all],
    ], {
      root: [[0, 0], [0.6, -0.1], [0.86, 0.95], [1.16, 1.05], [1.42, 1.95], [1.8, 2.05], [2.12, 3.15], [2.3, 3.2]], reach: 1.3, least: 0.6, most: 1.2,
      hit: [[0.74, 0.98], [1.26, 1.5], [1.98, 2.18]], dmg: [10, 10, 18], kind: ['light', 'light', 'heavy'], track: 0.9,
      use: { near: 1.0, far: 4.2, arc: 0.6, w: 0.62, cost: 36, cool: 15, tags: ['catch', 'chase'], score: () => 0.7 + 0.8 * sat(Habits.B / 2) }, link: 2.6, next: { claw: 0.3 },
    });
  }

  if (V === 'treble') {
    K('flank', 1.75, [
      [0, all],
      [0.14, { hip: [0, -0.24, 0], ch: [14, 10, 6], rh: [-0.2, -0.06, 0.3], sw: [10, 10], lh: [0.46, 0.16, -0.1] }],
      [0.4, { hip: [0, -0.05, 0], ch: [2, 30, -12], hipR: [0, 24, -6], rh: [-0.3, 0.12, 0.12], sw: [4, 6], lh: [0.5, 0.3, -0.1], lf: [0.2, 0.12, -0.1], rf: [-0.18, 0.05, 0.1], hd: [-8, -30, 0], x1: [0.4] }],
      [0.62, { hip: [0.02, -0.3, -0.1], ch: [12, 40, -6], hipR: [6, 32, 0], rh: [-0.38, 0.0, -0.12], sw: [0, 6], lh: [0.42, 0.1, 0.34], lf: [0.14, 0, 0.1], lfR: [30, 10], rf: [-0.12, 0, -0.26], rfR: [-10, 26], hd: [-14, -40, 4], x1: [0.9] }],
      [0.78, { hip: [0, -0.34, 0.2], ch: [26, -26, 0], hipR: [12, -16, 0], rh: [-0.04, -0.02, 0.74], sw: [0, 1], lh: [0.44, 0.0, -0.34], rf: [-0.1, 0, 0.5], rfR: [0, 0], lf: [0.14, 0, -0.34], lfR: [40, 34], hd: [-28, 20, 0], x1: [1.1] }],
      [1.0, { hip: [0, -0.34, 0.2], ch: [27, -28, 0], rh: [-0.04, -0.03, 0.73], x1: [0.5] }],
      [1.75, all],
    ], {
      root: [[0, 0], [0.5, 0.1], [0.62, 0.05], [0.8, 0.95], [1.0, 1.0]], side: [[0, 0], [0.1, 0], [0.5, 1.75], [0.62, 1.8]], reach: 1.55, stop: 0.6, hit: [[0.7, 0.84]], dmg: 17, track: 3, release: 0.68, aside: true,
      use: { near: 0.3, far: 2.8, arc: 0.7, w: 1.05, cost: 20, cool: 6, tags: ['answer', 'stop', 'catch'] }, next: { spring: 0.7, stitch: 0.5 },
    });
    K('vault', 2.6, [
      [0, all],
      [0.3, { hip: [0, -0.3, 0], ch: [26, 0, 0], rh: [-0.4, -0.1, -0.2], sw: [-20, 30], lh: [0.44, 0.0, -0.2], hd: [-24, 0, 0] }],
      [0.62, { hip: [0, -0.42, -0.02], ch: [34, 0, 0], rh: [-0.42, -0.1, -0.34], sw: [-10, 50], lh: [0.42, -0.06, -0.34], hd: [-36, 0, 0], x1: [0.6] }],
      [0.8, { air: [1], hip: [0, 0.06, 0], ch: [-12, 0, 0], rh: [-0.24, 0.5, 0.16], sw: [0, 60], lh: [0.4, 0.4, 0.1], hd: [-10, 0, 0], lf: [0.12, 0.5, 0.16], lfR: [0, 30], rf: [-0.12, 0.2, -0.3], rfR: [0, 60], x1: [1.1] }],
      [1.3, { air: [1], ch: [14, 0, 0], rh: [-0.12, 0.44, 0.4], sw: [0, -60], lh: [0.2, 0.4, 0.4], hd: [16, 0, 0], lf: [0.12, 0.44, -0.1], rf: [-0.12, 0.5, -0.24], x1: [1.1] }],
      [1.55, { air: [0], hip: [0, -0.5, 0.06], ch: [44, 0, 0], rh: [-0.06, -0.24, 0.46], sw: [0, -72], lh: [0.12, -0.2, 0.42], hd: [-20, 0, 0], lf: [0.17, 0, 0.24], rf: [-0.18, 0, -0.24], rfR: [-10, 30], x1: [0.4] }],
      [2.0, { hip: [0, -0.46, 0.04], ch: [40, 0, 0], rh: [-0.08, -0.2, 0.42], sw: [0, -68] }],
      [2.6, all],
    ], {
      hit: [[1.5, 1.52]], edge: false, dmg: 0, trail: false, swing: false, hold: 0, track: 1.2, release: 0.75, link: 2.2,
      use: { near: 2.4, far: 9.5, arc: 3.2, w: 2.2, cost: 26, cool: 15, tags: ['group', 'opener', 'follows'], when: m => !!m.f.steed() }, next: { dart: 0.4, spring: 0.4 },
    });
  }

  if (V === 'bass') {
    // both hands under her foot, and up
    K('lift', 1.7, [
      [0, all],
      [0.36, { hip: [0, -0.46, 0], ch: [44, 0, 0], hd: [-30, 0, 0], rh: [-0.16, -0.5, 0.36], sw: [40, -40], lh: [0.16, -0.5, 0.36], la: [150, 0], x2: [0.6] }],
      [0.62, { hip: [0, -0.5, 0], ch: [48, 0, 0], hd: [-36, 0, 0] }],
      [0.8, { hip: [0, 0.0, 0.02], ch: [-14, 0, 0], hd: [-34, 0, 0], rh: [-0.22, 0.42, 0.24], sw: [20, 60], lh: [0.22, 0.46, 0.24], x1: [1.1] }],
      [1.1, { ch: [-8, 0, 0], rh: [-0.26, 0.3, 0.26], lh: [0.26, 0.34, 0.24] }],
      [1.7, all],
    ], { hit: [[0.78, 0.8]], edge: false, dmg: 0, trail: false, swing: false, hold: 0, track: 0.5 });
    K('scoop', 2.35, [
      [0, all],
      [0.4, { rh: [-0.52, -0.5, -0.3], sw: [-150, -20], ch: [28, -40, 10], hipR: [12, -28, 0], hip: [-0.03, -0.36, -0.12], hd: [-30, 40, 0], lh: [0.42, -0.16, 0.36], x1: [0.4] }],
      [0.86, { rh: [-0.46, -0.54, -0.42], sw: [-164, -28], ch: [36, -52, 12], hipR: [14, -36, 0], hip: [-0.05, -0.46, -0.16], hd: [-40, 52, 0], lh: [0.44, -0.08, 0.4], x1: [1], lf: [0.24, 0, 0.3] }],
      [1.02, { rh: [-0.24, -0.62, 0.3], sw: [-24, -40], ch: [30, -10, 4], hipR: [12, 0, 0], hip: [0, -0.4, 0.06], hd: [-34, 14, 0], rf: [-0.24, 0, 0.1] }],
      [1.14, { rh: [-0.02, 0.0, 0.62], sw: [10, 34], ch: [-4, 24, -6], hipR: [0, 18, 0], hip: [0.02, -0.14, 0.16], hd: [-26, -10, 0], lh: [0.56, -0.2, -0.16] }],
      [1.28, { rh: [0.1, 0.46, 0.3], sw: [30, 84], ch: [-20, 34, -8], hipR: [-4, 24, 0], hip: [0.03, -0.04, 0.12], hd: [-22, -20, 0], x1: [0.7] }],
      [1.6, { rh: [0.1, 0.42, 0.24], sw: [34, 92], ch: [-18, 32, -8], hip: [0.03, -0.06, 0.08] }],
      [2.35, all],
    ], {
      root: [[0, 0], [0.84, -0.12], [1.14, 1.0], [1.4, 1.06]], reach: 0.95, hit: [[0.98, 1.2]], dmg: 25, kind: 'slam', over: true, armour: true,
      use: { near: 0, far: 2.5, arc: 0.5, w: 0.75, cost: 28, cool: 10, tags: ['edge', 'punish', 'patient', 'follows'] },
    });
    K('beat', 3.6, [
      [0, all],
      [0.5, { rh: [-0.3, 0.42, 0.06], sw: [-10, 100], ch: [-10, -10, 0], hip: [0, -0.08, -0.06], hipR: [0, -6, 0], hd: [-18, 8, 0], lh: [0.34, 0.24, 0.16], x1: [0.6] }],
      [0.82, { rh: [-0.28, 0.5, 0.04], sw: [-8, 112], ch: [-14, -10, 0], hip: [0, -0.04, -0.08], x1: [1] }],
      [0.96, { rh: [-0.14, -0.42, 0.52], sw: [0, -46], ch: [40, 0, 0], hip: [0, -0.4, 0.08], hipR: [14, 0, 0], hd: [-36, 0, 0], lh: [0.4, -0.3, 0.1], x1: [0.4] }],
      [1.12, { rh: [-0.14, -0.42, 0.5], sw: [0, -46], ch: [40, 0, 0], hip: [0, -0.4, 0.08] }],
      [1.4, { rh: [-0.3, 0.3, 0.14], sw: [-10, 84], ch: [0, -8, 0], hip: [0, -0.16, 0], hd: [-22, 6, 0], x1: [1] }],
      [1.56, { rh: [-0.14, -0.42, 0.52], sw: [0, -46], ch: [40, 0, 0], hip: [0, -0.4, 0.1], hd: [-36, 0, 0], x1: [0.4] }],
      [1.72, { rh: [-0.14, -0.42, 0.5], sw: [0, -46], ch: [40, 0, 0], hip: [0, -0.4, 0.1] }],
      [2.2, { rh: [-0.28, 0.52, -0.02], sw: [-8, 118], ch: [-20, -10, 0], hip: [0, 0.0, -0.1], hipR: [-6, -6, 0], hd: [-20, 6, 0], lh: [0.3, 0.44, 0.1], x1: [1.15] }],
      [2.44, { rh: [-0.26, 0.56, -0.05], sw: [-8, 124], ch: [-23, -10, 0], hip: [0, 0.02, -0.12] }],
      [2.58, { rh: [-0.12, -0.46, 0.54], sw: [0, -48], ch: [48, 0, 0], hipR: [18, 0, 0], hip: [0, -0.5, 0.12], hd: [-40, 0, 0], lh: [0.42, -0.36, 0.06], x1: [0.5] }],
      [2.95, { rh: [-0.12, -0.46, 0.52], sw: [0, -48], ch: [47, 0, 0], hip: [0, -0.5, 0.12] }],
      [3.6, all],
    ], {
      root: [[0, 0], [0.8, 0], [0.98, 0.35], [1.4, 0.35], [1.58, 0.75], [2.4, 0.75], [2.6, 1.3]], reach: 0.9, hit: [[0.9, 0.98], [1.5, 1.58], [2.52, 2.6]], dmg: [10, 10, 20], kind: ['light', 'light', 'slam'], beats: [0.97, 1.57, 2.59], track: 0.9,
      use: { near: 0, far: 3.4, arc: 0.6, w: 0.55, cost: 38, cool: 18, tags: ['quake', 'patient', 'opener'] },
    });
    Object.assign(M.shoulder, { over: true });
    M.shoulder.use.tags.push('edge');
    M.toll.use.tags.push('quake');
    Object.assign(M.toll, { over: true });
  }
}

{
  const P = Chorister.prototype, over = P.over, weapon = P.weapon, perform = P.perform, standing = P.standing, calm = P.calm, take = P.touch;
  // whose shoulders she can go up from: a bass that has its hands free, near enough
  P.steed = function () {
    return Choir.near(this, 3.6).find(o => o.voicePart === 'bass' && o.state === 'fight' && !o.armful && !o.lost.armL && abs(o.pos[1] - this.pos[1]) < 0.6);
  };
  P.perform = function (name, o) {
    const s = name === 'vault' ? this.steed() : null;
    if (name === 'vault' && !s) name = 'dart';
    // round him to the side he likes to go to, if it has seen that; else to where there is room
    this.goesTo = name === 'flank' ? (abs(Habits.side) > 0.3 && random() < 0.3 + 0.6 * this.mind.wit() ? sign(Habits.side) : random() < 0.5 ? 1 : -1) * clamp((this.dist() + 0.7) / 2.7, 0.4, 1) : 1;
    perform.call(this, name, o);
    this.back_ = s;
    if (s) {
      s.want.yaw = yawOf(s.pos, G.player.pos);
      s.perform('lift', { sure: true, wind: this.warp.wind, hold: 0 });
      Troupe.began(this);
    }
  };
  // hooked from behind, he comes forward
  P.touch = function (m, i) {
    if (!m.hook || this.prey) return take.call(this, m, i);
    const p = this.pos, q = G.player.pos;
    this.pos = [2 * q[0] - p[0], p[1], 2 * q[2] - p[2]];
    try {
      return take.call(this, m, i);
    } finally {
      this.pos = p;
    }
  };
  P.weapon = function (m, i) {
    const p = this.rig.P;
    if (m.hug) return [[p[8], p[9], 0.17], [p[12], p[13], 0.17], [p[3], vlerp(p[9], p[13], 0.5), 0.12]];
    const w = weapon.call(this, m, i);
    // it goes by too fast to be a needle, and what it wears goes round with it
    if (m.name === 'wheel' && w) return [[w[0], w[1], 0.15], [vadd(w[0], [0, -0.4, 0]), vadd(vlerp(w[0], w[1], 0.8), [0, -0.4, 0]), 0.15]];
    return w;
  };
  P.onLanded = function (m) {
    if (m.name !== 'clasp' || G.player.dead) return;
    if (!this.grips({ at: () => this.rig.attach(3, [0, this.rig.bind[3][1] + 0.02, 0.4]), dur: 1.95, need: 7 })) return;
    this.perform('dirge', { sure: true, wind: 1, hold: 0, rec: 1 });
    Snd.play('choirDrone', { p: this.pos, r: this.note, v: 1 });
    if (Pact.on && Pact.on.by === this) (Pact.on.t = G.time + 0.25), (Pact.on.till = G.time + 2.4);
  };
  P.over = function (P_, dt) {
    over.call(this, P_, dt);
    const m = this.clip, g = GROUPS;
    if (this.state !== 'attack' || !m) return;
    if (m.name === 'dirge') {
      this.singing = this.ct < 1.9 ? 1 : 0.2;
      const k = smooth(0, 0.3, this.ct) * (1 - smooth(1.7, 1.95, this.ct));
      P_[g.ch.o] += 0.02 * sin(this.sway.t * 39) * k;
      for (const [i, t] of [0.45, 1.0, 1.55].entries())
        this.at(t, 'verse' + i, () => {
          if (!this.holding) return;
          G.player.takeHit({ dmg: 5, kind: 'light', foe: this, parry: false, from: this.pos });
          FX.dome(this.rig.attach(5, [0, 1.9, 0.2]), 1.5, [0.4, 1.4, 1.3], 0.35);
          G.shake(0.12);
        });
    } else if (m.name === 'gout') {
      this.singing = this.ct < 0.8 ? smooth(0.1, 0.75, this.ct) : damp(this.singing, 0.1, 5, dt);
      // it fills: a light grows in the throat before it comes
      if (this.ct < 0.88) {
        const a = this.rig.attach(5, [0, 1.86, 0.18]), k = smooth(0.2, 0.85, this.ct);
        FX.glows.push({ p: a, s: 0.12 + 0.12 * k, c: vmul([0.5, 1.8, 1.7], k) }, { p: a, s: 0.5 * k, c: vmul([0.12, 0.4, 0.38], k), t: 6, r: this.sway.t });
      }
      const n = { bass: 3, tenor: 1, treble: 2 }[this.voicePart];
      for (let i = 0; i < n; i++)
        this.at(0.88 + i * 0.09, 'gob' + i, () => {
          const a = this.rig.attach(5, [0, 1.84, 0.26]), p = G.player.pos, w = n > 1 ? (i - (n - 1) / 2) * 0.62 : 0, c = cos(this.yaw), s = sin(this.yaw);
          Snd.play('choirCry', { p: this.pos, r: this.note * 1.1, v: i ? 0.35 : 0.8 });
          FX.splash(a, 0.3, 5);
          Gobs.throw(this, a, { at: [p[0] + c * w, p[1], p[2] - s * w], speed: { tenor: 8.5, treble: 11, bass: 7.5 }[this.voicePart], r: { tenor: 0.15, treble: 0.1, bass: 0.13 }[this.voicePart], dmg: { tenor: 10, treble: 6, bass: 6 }[this.voicePart] * (this.might || 1), c: [0.42, 1.65, 1.5], slow: [0.4, 1.3] });
        });
    } else if (m.beats) {
      m.beats.forEach((t, i) =>
        this.at(t, 'beat' + i, () => {
          const p = this.along(this.blade[1] * 0.9), q = [p[0], max(World.height(p[0], p[2], this.pos[1] + 0.4), 0) + 0.02, p[2]], big = i === m.beats.length - 1;
          FX.splashOrDust(q, big ? 1.4 : 0.8);
          Snd.play(big ? 'whelkSlam' : 'slam', { p: q, r: big ? 0.95 : 1.15, v: big ? 1 : 0.7 });
          G.shake(big ? 0.55 : 0.3);
          Impact.land(q, big ? 3 : 1.6, { still: true });
          this.shock(q, { speed: big ? 7 : 5.5, max: big ? 4.6 : 2.7, dmg: big ? 13 : 5, kind: big ? 'heavy' : 'light', w: big ? 1.5 : 0.9 });
        }),
      );
    } else if (m.name === 'vault') this.vaults(dt);
  };
  // up to him, on to his hands, and away
  P.vaults = function (dt) {
    const s = this.back_, p = G.player;
    if (this.ct < 0.7 && s && !s.dead && s.state === 'attack') {
      const to = vadd(s.pos, vmul(dirY(yawOf(s.pos, this.pos)), 0.55)), d = dist2(to, this.pos), k = min(1, (6.2 * dt) / max(d, 1e-3));
      this.pos[0] += (to[0] - this.pos[0]) * k * smooth(0.05, 0.25, this.ct);
      this.pos[2] += (to[2] - this.pos[2]) * k * smooth(0.05, 0.25, this.ct);
    }
    this.at(0.72, 'up', () => {
      const y = yawOf(this.pos, p.pos), d = clamp(dist2(this.pos, p.pos) - 0.3, 0.5, 10), up = 6.6, t = (2 * up) / 15 + 0.02, c = dirY(y);
      this.yaw = y;
      this.v[0] = (c[0] * d) / t;
      this.v[1] = (c[2] * d) / t;
      this.airs = { v: up, top: this.pos[1], leap: true, dive: true };
      Snd.play('choirCry', { p: this.pos, r: this.note * 1.15 });
      Snd.play('leap', { p: this.pos, v: 0.8 });
      Bus.emit('vault', { foe: this, by: s });
    });
  };
  // ───── nobody is there. They go in procession, one behind another, singing: round by the way they came
  Choir.file = null; // { who: [...], way: [[x, z], …], i, t, rest }
  Choir.march = function (f) {
    const F = this.file;
    if (F) return F.who.includes(f) ? F : null;
    if (G.time < (this.next || 0) || f.voicePart === undefined) return null;
    this.next = G.time + 6;
    const L = this.near(f, 11).filter(o => !o.roused && o.state === 'calm' && !o.prey && !o.only);
    if (!L.length || f.only || random() < 0.5) return null;
    const way = [];
    for (let i = 0, a = random() * TAU, q = f.pos; i < 5; i++, a += rnd(0.7, 1.5)) {
      const x = f.home.x + sin(a) * rnd(3, 6.5), z = f.home.z + cos(a) * rnd(3, 6.5), y = World.height(x, z, q[1]);
      if (World.walk(x, z, q[1]) > -0.5 || abs(y - f.pos[1]) > 0.7) continue;
      const [u, v] = World.collide(x, z, 0.5, -1e9, 1e9, y);
      if (hyp(u - x, v - z) < 0.05) way.push([x, y, z]);
    }
    if (way.length < 3) return null;
    way.push([f.home.x, f.home.y, f.home.z]);
    this.file = { who: [f, ...L.sort((a, b) => dist2(a.pos, f.pos) - dist2(b.pos, f.pos)).slice(0, 3)], way, i: 0, t: 0 };
    Snd.play('choristerCall', { p: f.pos, r: f.note, v: 0.8 });
    return this.file;
  };
  P.calm = function (dt) {
    const F = Choir.march(this);
    if (!F) return calm.call(this, dt);
    const w = this.want, n = F.who.indexOf(this), lead = F.who[0];
    if (!n) {
      F.t += dt;
      const q = F.way[F.i];
      if (dist2(q, this.pos) < 0.7 || this.stuck > 0.6) F.i++;
      if (F.i >= F.way.length || F.t > 60 || F.who.some(o => o.dead || o.gone || o.roused || o.dormant || o.prey || o.state !== 'calm')) {
        Choir.file = null;
        Choir.next = G.time + rnd(25, 60);
        return calm.call(this, dt);
      }
    }
    // the one before, and a pace and a half between them
    const to = n ? F.who[n - 1].pos : F.way[F.i], d = dist2(to, this.pos), a = yawOf(this.pos, to), v = n ? clamp((d - 1.5) * 1.1, 0, 1.2) : 0.72 * smooth(1.4, 0.5, abs(wrapA(a - this.yaw)));
    this.singing = damp(this.singing, lead.beat > 0.5 ? 0.9 : 0.45, 2, dt);
    this.beat = damp(this.beat, lead.beat, 3, dt);
    this.line = 'march';
    if (!n && (this.hum = (this.hum || 0) - dt) < 0) (this.hum = rnd(4.5, 6)), Snd.play('choirHum', { p: this.pos, r: this.note, v: 0.9 });
    w.yaw = a;
    w.turn = 0.5;
    w.x = sin(a) * v;
    w.z = cos(a) * v;
  };
  P.standing = function (B, dt) {
    standing.call(this, B, dt);
    if (this.roused || this.line !== 'march' || !Choir.file) return;
    // hands before the breast, head bowed, swaying with the step
    const g = GROUPS, b = sin(this.beat * TAU);
    B[g.ch.o] = lerp(B[g.ch.o], 0.16, 0.7);
    B[g.hd.o] = lerp(B[g.hd.o], 0.1 - 0.2 * this.singing, 0.7);
    B[g.ch.o + 2] += 0.05 * b;
    B[g.lh.o] = lerp(B[g.lh.o], 0.08, 0.8);
    B[g.lh.o + 1] = lerp(B[g.lh.o + 1], -0.24, 0.8);
    B[g.lh.o + 2] = lerp(B[g.lh.o + 2], 0.34, 0.8);
  };
}
