// ───────────────────────── what a Lantern Widow does ─────────────────────────
// Its dials are in widow.js. Every move begins as a woman does something, and ends as what she sits on does it
const WID_MOVES = {};
{
  const all = WID_ALL,
    // these are switched rather than moved: a key that says nothing of one of them leaves it as it was
    hold = ['kL', 'kR', 'khL', 'khR', 'lap', 'cup', 'grab', 'take'],
    stay = (keys, was = {}) => keys.map(([t, p]) => [t, (was = { ...Object.fromEntries(hold.filter(k => k in was).map(k => [k, was[k]])), ...p })]),
    K = (n, d, keys, o) => (WID_MOVES[n] = WID.clip(n, d, WID_ON, stay(keys), o)),
    // both her hands alike
    both = (x, y, z, g = 0, w = [0, 0]) => ({ L: [x, y, z], R: [-x, y, z], kL: 1, kR: 1, gL: g, gR: g, wL: w, wR: w }),
    shut = { up: -8, low: -8 };

  // Somebody has come. She lifts her face, and the lamp goes out to look at his. For a moment she thinks that it is him
  K('notice', 2.7, [
    [0, { ...WID_REST }],
    [0.4, { y: -0.23, ...shut, lap: 1, el: 2, waist: [-2, 0, 0], head: [-10, 0, 0], rod: [-4, -4], swell: 0 }],
    [0.95, { y: -0.17, ...shut, lap: 0, waist: [10, 0, 0], head: [-6, 0, 8], rod: [13, 10], ...both(0.2, 0.96, 0.62, 0.1), R: [-0.12, 0.88, 0.2], el: 1.2 }],
    [1.35, { y: -0.15, pitch: 1, ...shut, waist: [14, -4, 2], head: [-8, 0, 13], rod: [16, 12], L: [0.12, 1.24, 1.06], R: [-0.08, 0.92, 0.12], gL: -0.15, wL: [-14, 20], swell: 0 }],
    [1.62, { y: -0.15, ...shut, waist: [13, -3, 2], head: [-6, 0, 15], rod: [16, 12], L: [0.12, 1.25, 1.09], gL: -0.1, wL: [-16, 20] }],
    // and it is not
    [1.78, { y: -0.2, up: -8, low: -6, waist: [20, 0, 0], head: [22, 0, 0], rod: [6, 4], L: [0.34, 0.9, 0.5], gL: 0.7, el: 0.9 }],
    [2.02, { y: 0.16, z: -0.12, pitch: -15, up: 36, low: 20, lick: [16, 0], waist: [-24, 0, 0], head: [-24, 0, 0], rod: [-26, -12], ...both(0.95, 1.05, 0.45, -1, [-25, 0]), el: 0, swell: 0.7 }],
    [2.34, { y: 0.13, z: -0.08, pitch: -12, up: 33, low: 19, lick: [18, 14], waist: [-19, 0, 0], head: [-18, 8, 0], rod: [-24, -12], ...both(0.9, 0.8, 0.6, -1, [-15, 0]), swell: 0.6 }],
    [2.7, all],
  ]);
  // which way she is knocked is added in `over`
  K('hit', 0.56, [
    [0, all],
    [0.08, { y: -0.08, up: 14, low: 12, waist: [6, 0, 0], head: [-14, 0, 0], rod: [-14, -10], kL: 0.25, L: [0.5, 0.75, 0.5], gL: -0.7, swell: 0.3 }],
    [0.24, { y: -0.12, up: 6, low: 8, waist: [12, 0, 0], head: [10, 0, 0], kL: 0 }],
    [0.56, all],
  ]);

  // ───── the lap
  // she sinks and gathers herself, goes up and back until there is nothing to see but teeth, and he throws her
  K('bite', 1.75, [
    [0, all],
    [0.26, { y: -0.14, z: -0.06, pitch: 5, ...shut, waist: [16, 0, 0], head: [14, 0, 0], rod: [4, 4], loin: [-8, 0], swell: 0 }],
    [0.6, { y: 0.14, z: -0.24, pitch: -19, up: 35, low: 19, lick: [8, 0], waist: [-24, 0, 0], head: [-18, 0, 0], rod: [-30, -14], ...both(0.86, 0.82, 0.24, -0.9, [-20, 0]), loin: [12, 0], swell: 0.6 }],
    [0.69, { y: 0.15, z: -0.27, pitch: -20, up: 38, low: 21, waist: [-26, 0, 0], head: [-20, 0, 0], rod: [-33, -16], ...both(0.9, 0.86, 0.18, -1, [-24, 0]) }],
    [0.83, { y: 0.03, z: 0.14, pitch: -3, up: 43, low: 23, lick: [14, 0], waist: [-22, 0, 0], head: [-18, 0, 0], rod: [-38, -12], ...both(0.74, 0.7, 0.74, -0.8), loin: [-6, 0], swell: 0.9 }],
    [0.9, { y: -0.07, z: 0.24, pitch: 11, up: -9, low: -8, lick: [0, 0], waist: [16, 0, 0], head: [20, 0, 0], rod: [16, 12], ...both(0.42, 0.62, 0.98, 0.5), swell: 0.1 }],
    [1.02, { y: -0.08, z: 0.22, pitch: 9, up: -3, low: -5, waist: [11, 6, 0], head: [12, 8, 0], rod: [6, 2], ...both(0.44, 0.4, 0.94, 0.3) }],
    [1.16, { y: -0.08, z: 0.18, pitch: 8, up: -8, low: -8, waist: [10, -4, 0], head: [10, -6, 0], kL: 0, kR: 0 }],
    [1.75, all],
  ], { root: [[0, 0], [0.28, -0.08], [0.68, -0.28], [0.9, 1.5], [1.05, 1.62]], reach: 0.85, least: 0.3, most: 1.5, stop: 0.1, hit: [[0.81, 0.93]], dmg: 24, kind: 'heavy', peak: 0.68, swing: 'widowBite', fast: 0.085,
    use: { near: 0, far: 3.0, arc: 0.55, w: 1.2, cost: 24, cool: 4, tags: ['punish', 'opener', 'patient'] }, next: { rake: 0.6 }, link: 1.25 });
  // her knees part, slowly, and all the water in the street begins to go in there. Turn, and get out of it: it is no good striking at the teeth, but the throat is bare
  K('gulp', 2.35, [
    [0, all],
    [0.3, { y: -0.1, z: -0.05, ...shut, waist: [10, 0, 0], head: [16, 0, 0], ...both(0.3, 0.8, 0.5, 0.1), el: 0.9, swell: 0 }],
    [0.75, { y: 0.05, z: -0.1, pitch: -9, up: 30, low: 22, lick: [6, 0], waist: [-14, 0, 0], head: [-6, 0, 5], rod: [-16, -8], ...both(0.86, 0.98, 0.62, -0.1, [-20, 60]), el: 1, loin: [6, 0], swell: 0.7 }],
    [1.2, { y: 0.07, z: -0.08, pitch: -10, up: 37, low: 25, lick: [12, 14], waist: [-17, 0, 0], head: [-8, 0, -5], rod: [-20, -10], ...both(0.8, 1.08, 0.78, -0.25, [-26, 68]), el: 1, swell: 1.1 }],
    [1.44, { y: 0.03, z: 0.06, pitch: -4, up: 40, low: 25, lick: [16, -8], waist: [-16, 0, 0], head: [-8, 0, 0], rod: [-22, -8], ...both(0.72, 1.05, 0.95, -0.5, [-14, 40]), el: 0.8, swell: 1.2 }],
    [1.54, { y: -0.06, z: 0.16, pitch: 9, up: -9, low: -8, lick: [0, 0], waist: [14, 0, 0], head: [16, 0, 0], rod: [10, 8], ...both(0.36, 0.86, 0.9, 0.4), el: 0.5, swell: 0.5 }],
    [1.78, { y: -0.08, z: 0.1, pitch: 6, up: -4, low: -6, waist: [9, 0, 0], head: [10, 0, 0], kL: 0, kR: 0, swell: 0.2 }],
    [2.35, all],
  ], { root: [[0, 0], [1.4, 0], [1.54, 0.8], [1.7, 0.85]], reach: 0.95, stop: 0.2, hit: [[1.45, 1.57]], dmg: 7, parry: false, peak: 1.18, release: 1.36, hold: 0.25, swing: 'widowShut', fast: 0.06,
    use: { near: 0.4, far: 2.8, arc: 0.5, w: 0.9, cost: 24, cool: 13, tags: ['patient', 'punish', 'opener'], when: m => !G.player.held }, link: 2.0 });
  // He is in it to the hips. She takes his helm in both hands and has the lamp come close. Then she knows
  K('keep', 3.1, [
    [0, { y: 0.02, z: 0.04, up: 34, low: 6, waist: [-6, 0, 0], head: [0, 0, 0], rod: [-6, 0], ...both(0.5, 1.5, 0.7, -0.3), el: 0.8, swell: 0.5 }],
    [0.42, { y: 0, pitch: -2, up: 30, low: 2, waist: [6, 0, 0], head: [2, 0, 6], rod: [4, 12], rodY: 20, take: 1, kL: 1, kR: 1, gL: 0.1, gR: 0.1, swell: 0.8 }],
    [1.0, { y: 0.01, pitch: -2, up: 29, low: 1, waist: [12, 2, 3], head: [-4, 0, 14], rod: [10, 18], rodY: 24, gL: 0.15, gR: 0.15 }],
    [1.45, { y: 0.01, pitch: -2, up: 29, low: 1, waist: [13, -2, -3], head: [-2, 0, -12], rod: [11, 18], rodY: 20 }],
    [1.66, { y: 0.01, up: 31, low: 3, waist: [4, 0, 0], head: [10, -14, 0], rod: [0, 6], rodY: 8, take: 0, ...both(0.55, 1.35, 0.55, 0.3), el: 0.7 }],
    [1.82, { y: 0.05, pitch: -8, up: 40, low: 14, waist: [-20, 0, 0], head: [-20, 10, 0], rod: [-24, -10], rodY: 0, ...both(0.9, 1.5, 0.3, -1, [-20, 0]), el: 0, swell: 1 }],
    [1.94, { y: -0.03, pitch: 4, up: 25, low: -5, waist: [6, 0, 0], head: [10, 0, 0], swell: 0.7 }],
    [2.24, { y: 0.05, pitch: -7, up: 40, low: 12, waist: [-16, 0, 0], head: [-14, 0, 0], rod: [-20, -8] }],
    [2.36, { y: -0.03, pitch: 4, up: 25, low: -5, waist: [6, 0, 0], head: [10, 0, 0], swell: 0.7 }],
    [2.68, { y: 0.1, z: 0.1, pitch: -12, up: 42, low: 20, lick: [40, 0], waist: [-20, 0, 0], head: [-16, 0, 0], ...both(0.9, 1.0, 0.4, -0.6), swell: -0.3 }],
    [3.1, all],
  ], { hit: [[9, 9.1]], edge: false, dmg: 0, swing: false, hold: 0, track: 0, peak: 0.1, release: 0.2, trail: false });
  // It is he who decides on this one. He puts his arms under him and throws her down the street like a net, and her lap goes over the stones with its mouth open
  K('rush', 2.5, [
    [0, all],
    [0.3, { y: -0.08, z: -0.12, pitch: 4, ...shut, waist: [10, 0, 0], head: [8, 0, 0], loin: [-16, 0], ...both(0.6, 0.5, 0.5, 0) }],
    [0.68, { y: -0.02, z: -0.3, pitch: -7, up: 22, low: 21, lick: [10, 0], waist: [-18, 0, 0], head: [-12, 0, 0], rod: [-30, -16], loin: [-22, 0], ...both(0.7, 0.95, -0.42, -0.5, [-20, 0]), swell: 0.6 }],
    [0.8, { y: -0.03, z: -0.33, pitch: -7, up: 25, low: 23, loin: [-24, 0], rod: [-32, -18], waist: [-19, 0, 0] }],
    [0.94, { y: -0.05, z: 0.12, pitch: 1, up: 36, low: 23, waist: [-8, 0, 0], head: [-14, 0, 0], rod: [-26, -4], loin: [10, 0], ...both(0.98, 0.72, 0.08, -0.9, [-10, 0]), swell: 1.1 }],
    [1.26, { y: -0.05, z: 0.14, pitch: 2, up: 38, low: 23, waist: [-4, 0, 0], head: [-12, 0, 0], rod: [-20, 0], loin: [8, 0], ...both(1.02, 0.66, 0.0, -0.9, [-6, 0]), swell: 1.25 }],
    [1.36, { y: -0.1, z: 0.12, pitch: 9, up: -8, low: -8, lick: [0, 0], waist: [18, 0, 0], head: [20, 0, 0], rod: [14, 10], ...both(0.5, 0.4, 0.9, 0.3), loin: [0, 0], swell: 0.4 }],
    [1.6, { y: -0.14, pitch: 9, up: 0, low: -4, waist: [14, 8, 4], head: [14, 6, 0], rod: [16, 12], kL: 0, kR: 0, swell: 0.2 }],
    [2.0, { y: -0.1, pitch: 6, up: -5, low: -6, waist: [10, 0, 0], head: [10, 0, 0], rod: [6, 4] }],
    [2.5, all],
  ], { root: [[0, 0], [0.3, -0.05], [0.8, -0.32], [1.0, 1.9], [1.3, 4.0], [1.5, 4.25]], reach: 0.8, least: 0.35, most: 1.25, stop: -1.2, hit: [[0.93, 1.35]], dmg: 19, kind: 'heavy', peak: 0.78, release: 0.9, uses: 'hisL', swing: 'widowRush', fast: 0.1, armour: true,
    use: { near: 3.0, far: 6.4, arc: 0.4, w: 1.2, cost: 26, cool: 9, tags: ['chase', 'opener', 'patient'], when: m => !m.f.lost.hisR }, link: 2.1 });

  // ───── her hands
  // a slap, as one is given in a kitchen, and then there are the nails
  K('rake', 1.2, [
    [0, all],
    [0.2, { y: -0.03, turn: 5, roll: 3, waist: [4, 8, -4], head: [0, -6, 0], L: [0.9, 0.75, 0.42], kL: 1, gL: 0.2, wL: [30, 0] }],
    [0.4, { y: 0.05, pitch: -4, turn: 12, roll: 7, waist: [-10, 30, -9], head: [-4, -20, 0], L: [1.02, 1.62, 0.02], kL: 1, gL: -0.7, wL: [-34, 0], rod: [-8, 0], rodY: -8 }],
    [0.49, { y: 0.06, turn: 14, waist: [-12, 34, -10], head: [-4, -23, 0], L: [1.0, 1.72, -0.12], gL: -1, wL: [-42, 0] }],
    [0.56, { y: 0.02, pitch: 1, turn: 6, waist: [2, 10, 0], head: [2, -6, 0], L: [0.95, 1.32, 0.86], gL: -1, wL: [-20, 0] }],
    [0.62, { y: -0.03, pitch: 5, turn: -6, roll: -4, waist: [10, -14, 6], head: [6, 8, 0], L: [0.28, 0.92, 1.38], gL: -0.9, wL: [14, 0], rodY: 10 }],
    [0.7, { y: -0.05, pitch: 6, turn: -12, roll: -6, waist: [13, -32, 9], head: [6, 18, 0], L: [-0.42, 0.55, 1.08], gL: -0.6, wL: [34, 0], rodY: 14 }],
    [0.84, { turn: -11, waist: [12, -34, 8], head: [6, 18, 0], L: [-0.56, 0.42, 0.72], gL: 0.1, wL: [30, 0], kL: 1 }],
    [1.02, { turn: -3, waist: [6, -8, 0], L: [0.3, 0.38, 0.62], kL: 1, gL: 0 }],
    [1.2, all],
  ], { root: [[0, 0], [0.46, -0.06], [0.7, 0.62]], reach: 1.4, hit: [[0.53, 0.69]], dmg: 13, uses: 'armL',
    use: { near: 0, far: 2.1, arc: 1.2, w: 1, cost: 12, cool: 2, tags: ['answer', 'punish'] }, next: { rakeR: 1, bite: 0.5, gulp: 0.25 }, link: 0.8 });
  // the other comes up from the floor
  K('rakeR', 1.25, [
    [0, all],
    [0.2, { y: -0.08, turn: -6, roll: -3, waist: [10, -10, 4], head: [2, 8, 0], R: [-0.95, 0.4, 0.1], kR: 1, gR: 0.1, wR: [10, 0] }],
    [0.42, { y: -0.12, pitch: 4, turn: -14, roll: -6, waist: [16, -32, 12], head: [-6, 24, 0], R: [-1.05, 0.34, -0.32], kR: 1, gR: -0.7, wR: [-20, 0], rodY: 8 }],
    [0.5, { y: -0.12, turn: -15, waist: [17, -35, 13], head: [-6, 26, 0], R: [-1.02, 0.36, -0.4], gR: -1, wR: [-26, 0] }],
    [0.57, { y: -0.04, pitch: 0, turn: -4, waist: [6, -6, 4], head: [0, 6, 0], R: [-0.78, 0.55, 0.9], gR: -1, wR: [-10, 0] }],
    [0.63, { y: 0.04, pitch: -5, turn: 8, roll: 5, waist: [-6, 18, -8], head: [-4, -10, 0], R: [-0.1, 1.1, 1.36], gR: -0.9, wR: [16, 0], rodY: -8 }],
    [0.72, { y: 0.07, pitch: -7, turn: 14, roll: 8, waist: [-14, 34, -12], head: [-6, -20, 0], R: [0.55, 1.72, 0.8], gR: -0.6, wR: [30, 0], rodY: -14 }],
    [0.88, { y: 0.05, turn: 11, waist: [-10, 30, -9], head: [-4, -18, 0], R: [0.6, 1.62, 0.42], gR: 0.1, kR: 1 }],
    [1.06, { turn: 2, waist: [2, 6, 0], R: [-0.3, 0.7, 0.72], kR: 1, gR: 0 }],
    [1.25, all],
  ], { root: [[0, 0], [0.46, -0.06], [0.7, 0.66]], reach: 1.4, hit: [[0.54, 0.71]], dmg: 13, uses: 'armR',
    use: { near: 0, far: 2.1, arc: 1.2, w: 0.8, cost: 12, cool: 2, tags: ['answer', 'punish'] }, next: { bite: 0.7, flail: 0.5 }, link: 0.82 });

  // ───── the lamp
  // she lays hold of the bracket behind her head with both hands, and casts, as he taught her to
  K('flail', 2.0, [
    [0, all],
    [0.3, { y: -0.03, pitch: -3, waist: [-8, 0, 0], head: [6, 0, 0], rod: [-14, -10], grab: 0.6, kL: 1, kR: 1, gL: 0.6, gR: 0.6, L: [0.5, 1.6, 0.3], R: [-0.5, 1.6, 0.3], loin: [8, 0], cast: 0 }],
    [0.62, { y: 0.03, z: -0.12, pitch: -13, waist: [-27, 0, 0], head: [10, 0, 0], rod: [-42, -32], grab: 1, gL: 1, gR: 1, up: 8, low: 4, loin: [14, 0], cast: 0.3 }],
    [0.79, { y: 0.05, z: -0.16, pitch: -15, waist: [-31, 0, 0], head: [12, 0, 0], rod: [-48, -36], grab: 1, up: 10, low: 6, cast: 0.6 }],
    // the foot of it comes first, and bends it back. Then the end goes over
    [0.89, { y: 0, z: 0.06, pitch: 1, waist: [6, 0, 0], head: [4, 0, 0], rod: [34, -96], grab: 1, up: 0, low: 0, loin: [0, 0], cast: 1 }],
    [0.98, { y: -0.1, z: 0.16, pitch: 9, waist: [29, 0, 0], head: [-8, 0, 0], rod: [79, -86], grab: 1, ...shut, loin: [-6, 0], cast: 1 }],
    [1.1, { y: -0.12, z: 0.16, pitch: 10, waist: [32, 0, 0], head: [-12, 0, 0], rod: [70, -72], grab: 1, cast: 0.7 }],
    [1.42, { y: -0.11, z: 0.12, pitch: 9, waist: [26, 0, 0], head: [-8, 0, 0], rod: [60, -56], grab: 0.9, gL: 0.8, gR: 0.8, cast: 0.1 }],
    [1.68, { y: -0.07, pitch: 5, waist: [12, 0, 0], head: [2, 0, 0], rod: [14, 4], grab: 0, L: [0.5, 0.9, 0.7], R: [-0.5, 0.9, 0.7], kL: 1, kR: 1, gL: 0, gR: 0, cast: 0 }],
    [2.0, all],
  ], { root: [[0, 0], [0.76, -0.12], [1.0, 1.05]], reach: 1.75, hit: [[0.89, 1.04]], dmg: 21, slam: 1.0, peak: 0.79,
    use: { near: 1, far: 3.2, arc: 0.5, w: 1, cost: 20, cool: 5, tags: ['opener', 'chase', 'punish'] }, next: { rush: 0.3 }, link: 1.5 });
  // round in one great swing, from her shoulder, and the light goes over every wall there is
  K('sweep', 1.85, [
    [0, all],
    [0.34, { y: -0.05, turn: 12, roll: -4, waist: [4, 22, 0], head: [2, 4, 0], rod: [20, -10], rodY: 40, L: [0.86, 0.6, 0.1], kL: 0.8, gL: -0.2, cast: 0.1 }],
    [0.64, { y: -0.07, turn: 20, roll: -7, waist: [8, 44, -6], head: [6, 10, 0], rod: [54, -54], rodY: 68, L: [0.95, 0.55, -0.2], kL: 1, cast: 0.5 }],
    [0.7, { y: -0.07, turn: 21, waist: [9, 46, -7], head: [6, 11, 0], rod: [58, -60], rodY: 71, cast: 0.7 }],
    [0.82, { y: -0.1, turn: 2, roll: 0, waist: [18, 6, 0], head: [10, 0, 0], rod: [88, -98], rodY: 8, L: [0.8, 0.5, 0.5], kL: 0.6, cast: 1 }],
    [0.93, { y: -0.08, turn: -20, roll: 6, waist: [15, -42, 6], head: [8, -14, 0], rod: [84, -92], rodY: -64, kL: 0, R: [-0.9, 0.55, 0.0], kR: 0.7, gR: -0.2, cast: 1 }],
    [1.1, { turn: -23, roll: 7, waist: [9, -48, 6], head: [6, -16, 0], rod: [54, -52], rodY: -72, R: [-0.95, 0.55, -0.2], kR: 0.8, cast: 0.7 }],
    [1.4, { y: -0.05, turn: -12, roll: 3, waist: [6, -24, 0], head: [6, -8, 0], rod: [16, 0], rodY: -34, kR: 0, cast: 0 }],
    [1.85, all],
  ], { root: [[0, 0], [0.92, 0.35]], reach: 1.8, hit: [[0.74, 0.96]], dmg: 16, peak: 0.69,
    use: { near: 0.4, far: 2.9, arc: 1.3, w: 0.8, cost: 16, cool: 5, tags: ['answer', 'group'] }, next: { rakeR: 0.4 }, link: 1.3 });
  // it swells and it sinks, and your feet have already started. She has her hands out to you
  K('beckon', 3.4, [
    [0, all],
    [0.5, { y: -0.2, ...shut, waist: [6, 0, 0], head: [8, 0, 0], rod: [12, 6], lap: 0.4, kL: 1, kR: 1, L: [0.4, 0.8, 0.5], R: [-0.4, 0.8, 0.5], gL: 0, gR: 0, el: 1, swell: 0 }],
    [1.0, { y: -0.25, ...shut, waist: [9, 0, 4], head: [8, 6, 6], rod: [18, 8], rodY: 8, lap: 0, ...both(0.42, 0.98, 0.72, -0.1, [-20, 65]) }],
    [1.7, { y: -0.25, ...shut, waist: [9, 0, -4], head: [8, -6, -6], rod: [18, 8], rodY: -8, ...both(0.48, 1.06, 0.78, -0.2, [-24, 70]) }],
    [2.35, { y: -0.24, up: -6, low: -5, waist: [9, 0, 3], head: [6, 4, 5], rod: [18, 8], rodY: 6, ...both(0.44, 1.0, 0.76, -0.1, [-20, 65]), el: 1 }],
    [2.75, { y: -0.16, up: 16, low: 10, waist: [-10, 0, 0], head: [-8, 0, 0], rod: [-6, 0], rodY: 0, ...both(0.6, 0.8, 0.6, -0.8), el: 0.2, swell: 0.5 }],
    [3.4, all],
  ], { hit: [[2.6, 2.61]], edge: false, dmg: 0, swing: false, hold: 0, track: 1, peak: 0.6, release: 0.8, trail: false,
    use: { near: 2.8, far: 8.5, arc: 0.9, w: 1.3, cost: 12, cool: 13, tags: ['patient', 'opener', 'group'] }, next: { bite: 1.2, gulp: 1.0, rush: 0.6 }, link: 2.75 });
  // she takes it in both hands, as one takes a face, and puts it out
  K('douse', 1.05, [
    [0, all],
    [0.26, { y: 0.0, waist: [4, 0, 0], head: [0, 0, 0], rod: [16, 14], cup: 0.8, kL: 1, kR: 1, L: [0.4, 1.4, 0.7], R: [-0.4, 1.4, 0.7], gL: 0, gR: 0, el: 0.8 }],
    [0.45, { y: -0.05, waist: [12, 0, 0], head: [10, 0, 0], rod: [16, 18], cup: 1, gL: 0.55, gR: 0.55, up: -6, low: -4 }],
    [0.62, { y: -0.14, waist: [18, 0, 0], head: [16, 0, 0], rod: [4, 6], cup: 0.8, gL: 0.4, gR: 0.4, el: 0.8 }],
    [0.82, { y: -0.18, pitch: 5, waist: [16, 0, 0], head: [14, 0, 0], rod: [-14, -16], cup: 0, kL: 0.2, kR: 0.2, L: [0.6, 0.4, 0.5], R: [-0.6, 0.4, 0.5], gL: 0, gR: 0 }],
    [1.05, { y: -0.16, pitch: 5, waist: [14, 0, 0], head: [12, 0, 0], rod: [-20, -18], kL: 0, kR: 0 }],
  ], { root: [[0, 0], [0.45, 0], [0.82, -1.1], [1.05, -1.35]], hit: [[0.94, 0.95]], edge: false, dmg: 0, swing: false, hold: 0, track: 1, peak: 0.3, release: 0.4, trail: false,
    use: { near: 0.6, far: 6, arc: 3.2, w: 0.9, cost: 10, cool: 15, tags: ['escape', 'patient'], score: m => (m.f.hp < m.f.maxHp * 0.75 ? 1.3 : 0.35) } });

  // ───── his
  // nobody is to stand behind her. He does not have to see you
  for (const s of [1, -1]) {
    const h = s > 0 ? 'hL' : 'hR',
      k = s > 0 ? 'khL' : 'khR',
      g = s > 0 ? 'ghL' : 'ghR',
      H = (x, y, z) => [s * x, y, z];
    K(s > 0 ? 'cuffL' : 'cuffR', 1.25, [
      [0, all],
      [0.2, { y: -0.04, pitch: 4, loin: [10, s * 8], [h]: H(0.42, 0.62, -0.42), [k]: 1, [g]: 0.3, waist: [6, s * 12, 0], head: [6, s * 26, 0] }],
      [0.4, { y: -0.05, pitch: 6, turn: s * -5, loin: [22, s * -16], [h]: H(0.08, 1.1, -0.62), [k]: 1, [g]: 0.9, waist: [8, s * 20, 0], head: [6, s * 34, 0] }],
      [0.47, { loin: [24, s * -19], [h]: H(0.0, 1.14, -0.68), [k]: 1, [g]: 1 }],
      [0.57, { y: -0.03, turn: s * 7, loin: [12, s * 8], [h]: H(0.72, 0.92, -1.28), [k]: 1, [g]: 0.5 }],
      [0.66, { turn: s * 13, loin: [6, s * 22], [h]: H(1.02, 0.72, -0.82), [k]: 1, [g]: -0.2, waist: [6, s * 16, 0], head: [6, s * 28, 0] }],
      [0.82, { turn: s * 11, loin: [2, s * 18], [h]: H(0.98, 0.5, -0.5), [k]: 1, [g]: 0 }],
      [1.25, all],
    ], { hit: [[0.51, 0.67]], dmg: 14, kind: 'heavy', uses: s > 0 ? 'hisL' : 'hisR', track: 0.1, hold: 0.2, peak: 0.47, reach: 1.1, swing: 'widowCuff',
      use: { near: 0, far: 2.3, arc: 3.2, w: 1.1, cost: 14, cool: 3.5, tags: ['behind', 'answer'], when: m => m.a * s > 1.35 }, link: 0.8, next: s > 0 ? { cuffR: 0.5 } : { cuffL: 0.5 } });
  }
  // out of the way, all of it at once. For a moment there is nothing there but skirts
  K('waft', 0.8, [
    [0, all],
    [0.12, { y: -0.12, waist: [12, 0, 0], head: [8, 0, 0], ...shut, kL: 0, kR: 0 }],
    [0.3, { y: 0.09, pitch: -4, waist: [-6, 0, 0], head: [-4, 0, 0], ...both(0.75, 0.75, 0.3, 0, [30, 0]), swell: 0 }],
    [0.52, { y: 0.0, waist: [4, 0, 0], kL: 0.2, kR: 0.2 }],
    [0.8, all],
  ], { hit: [[0.6, 0.61]], edge: false, dmg: 0, swing: false, hold: 0, track: 0.9, peak: 0.05, release: 0.5, trail: false });

  // ───── and what is done to her
  K('open', 3, [
    [0, all],
    [0.14, { y: 0.1, pitch: -18, up: 34, low: 20, waist: [-26, 8, 0], head: [-30, 10, 0], rod: [-40, -30], ...both(1.0, 1.2, 0.3, -1), loin: [6, 0], swell: 0.5 }],
    [0.52, { y: -0.31, pitch: 10, roll: 6, up: 16, low: 8, lick: [-8, 24], waist: [38, 6, 8], head: [26, 10, 6], rod: [34, 26], rodY: 16, L: [0.56, 0.12, 0.8], R: [-0.3, 0.14, 0.86], kL: 1, kR: 1, gL: 0.1, gR: 0.2, wL: [-30, 0], wR: [-30, 0], loin: [-10, 0], swell: 0.2 }],
    [1.4, { y: -0.3, pitch: 9, roll: 5, up: 13, low: 9, lick: [-6, 18], waist: [35, 3, 7], head: [30, 4, 8], rod: [32, 25], rodY: 14 }],
    [2.3, { y: -0.3, pitch: 9, roll: 5, up: 15, low: 8, waist: [36, 5, 7], head: [24, 8, 6], rod: [32, 25], rodY: 14, L: [0.54, 0.12, 0.76], R: [-0.32, 0.14, 0.84], kL: 1, kR: 1, wL: [-30, 0], wR: [-30, 0], loin: [-9, 0] }],
    [2.62, { y: -0.14, pitch: 2, up: 4, low: 2, waist: [12, 0, 0], head: [6, 0, 0], rod: [6, 4], rodY: 0, kL: 0, kR: 0 }],
    [3, all],
  ], { lands: [[0.5, 0.7, 'widowFall', 0.55]] });
  // the blade goes in between her teeth, where there is nothing to stop it
  K('spit', 1.6, [
    [0, { y: -0.26, up: 20, low: 14, waist: [16, 0, 0], head: [14, 0, 0] }],
    [0.28, { y: -0.1, pitch: -13, up: 40, low: 22, lick: [40, 0], waist: [-26, 0, 0], head: [-32, 0, 0], rod: [-36, -20], ...both(0.52, 1.15, 0.86, -1, [-20, 0]), swell: 0.6 }],
    [0.7, { y: -0.1, pitch: -11, up: 36, low: 20, waist: [-20, 0, 6], head: [-24, 8, 0], rod: [-32, -20], ...both(0.34, 0.92, 0.98, 0.3), swell: 0.5 }],
    [1.05, { y: -0.12, pitch: -10, up: 37, low: 20, waist: [-22, 0, -5], head: [-26, -8, 0], rod: [-33, -20], ...both(0.36, 0.95, 0.96, 0.5) }],
    [1.6, { y: -0.27, up: 18, low: 12, waist: [20, 0, 0], head: [20, 0, 0], ...both(0.5, 0.4, 0.8, 0) }],
  ]);
  // She kneels again, and brings the lamp down into her lap, and holds it until it is out. Behind her his arms come round her waist
  K('die', 4.0, [
    [0, all],
    [0.22, { y: 0.09, pitch: -14, up: 34, low: 18, waist: [-24, 0, 0], head: [-28, 0, 0], rod: [-28, -18], ...both(0.9, 1.1, 0.4, -1), swell: 0.5 }],
    [0.75, { y: -0.18, pitch: 2, up: 2, low: 0, waist: [6, 0, 0], head: [8, 0, 0], rod: [12, 14], ...both(0.45, 0.95, 0.7, 0), el: 0.7, swell: 0 }],
    [1.2, { y: -0.27, pitch: 1, ...shut, waist: [12, 0, 0], head: [16, 0, 0], rod: [20, 26], cup: 1, kL: 1, kR: 1, gL: 0.45, gR: 0.45, el: 1, khL: 0, khR: 0, loin: [4, 0] }],
    [1.9, { y: -0.29, ...shut, waist: [18, 0, 0], head: [22, 4, 6], rod: [22, 34], cup: 1, hL: [0.24, 0.56, -0.02], hR: [-0.24, 0.56, -0.02], khL: 1, khR: 1, ghL: 0.4, ghR: 0.4, loin: [10, 0] }],
    [2.7, { y: -0.31, pitch: 3, ...shut, waist: [26, 0, 3], head: [30, 6, 8], rod: [24, 40], cup: 1, hL: [0.2, 0.55, 0.06], hR: [-0.2, 0.55, 0.06], khL: 1, khR: 1, loin: [12, 0] }],
    [3.3, { y: -0.34, pitch: 5, roll: 2, ...shut, waist: [36, 0, 6], head: [36, 8, 10], rod: [26, 44], cup: 1, khL: 1, khR: 1 }],
    [4.0, { y: -0.36, pitch: 6, roll: 3, ...shut, waist: [42, 0, 8], head: [40, 8, 12], rod: [28, 46], cup: 1, el: 1, hL: [0.2, 0.5, 0.06], hR: [-0.2, 0.5, 0.06], khL: 1, khR: 1, loin: [13, 0] }],
  ], { dead: true, lands: [[1.1, 0.9, 'widowFall']] });
}
const WID_PLANS = {
  // while the lamp is out: round to your back, quickly, on her hands
  stalk: {
    time: [1.2, 2.2],
    want: m => (m.f.dark > 0 ? 9 : -1),
    start(m) {
      m.way = wrapA(yawOf(G.player.pos, m.f.pos) - G.player.yaw) > 0 ? 1 : -1;
    },
    go(m) {
      const q = G.player,
        b = yawOf(q.pos, m.f.pos),
        off = abs(wrapA(b - q.yaw - PI)),
        r = clamp(m.d - 2.6, -1, 1),
        v = m.f.speed.run * 1.25;
      if (off < 0.35 && abs(r) < 0.5) return m.step(0, 0);
      m.f.want.x = (cos(b) * m.way * sat(off * 1.5) - sin(b) * r) * v;
      m.f.want.z = (-sin(b) * m.way * sat(off * 1.5) - cos(b) * r) * v;
    },
    until: m => !(m.f.dark > 0),
  },
};
