// ───────────────────────── the Cork Saviour's dials and moves ─────────────────────────
// Places for his hands are given as he was sculpted: hanging, 1.95 m from boots to crown, facing +z. They ride on his chest.
const BUO = new Dials({
  y: 1, // of the hips
  z: 1,
  pitch: [1, 'deg'], // + forward, about where he is hung
  roll: [1, 'deg'],
  twist: [1, 'deg'],
  nod: [2, 'deg'], // belly, chest
  head: [2, 'deg'], // nod, turn
  L: 3,
  R: 3,
  kL: 1, // 0: that hand is on his line
  aim: 1, // how far the gun follows you
  gun: 1, // how far it has run back, metres
  legs: [3, 'deg'], // both thighs forward, how far apart, knees bent
  dive: 1, // 1: he lets his line shorten until he is level with you
});
const BUO_ALL = { y: 0, z: 0, pitch: 4, roll: 0, twist: 0, nod: [4, 6], head: [4, 0], L: [0.36, 1.2, 0.42], R: [-0.52, 1.22, 0.3], kL: 0, aim: 0.35, gun: 0, legs: [6, 4, 14], dive: 0 };
const BUO_ON = BUO.pose(BUO_ALL),
  BUO_EASE = BUO.pose({ ...BUO_ALL, pitch: 0, nod: [8, 14], head: [26, 0], R: [-0.4, 0.98, 0.06], aim: 0, legs: [0, 2, 6] }),
  BUO_MOVES = {};
{
  const all = BUO_ALL, still = { hold: 0, swing: false, edge: false, trail: false },
    K = (n, d, keys, o) => (BUO_MOVES[n] = BUO.clip(n, d, BUO_ON, keys, o));
  // He has seen you, and he says so the way it was always said: with a red light, held up. Help is coming
  K('notice', 1.9, [
    [0, { head: [26, 0], nod: [8, 14], aim: 0 }],
    [0.3, { head: [-10, 0], nod: [-4, -6], L: [0.24, 1.2, 0.24], kL: 1, aim: 0 }],
    [0.55, { head: [4, -14], nod: [8, 8], L: [0.1, 1.42, 0.36], kL: 1, R: [-0.2, 1.4, 0.36] }],
    [0.72, { L: [0.3, 1.7, 0.4], kL: 1, R: [-0.4, 1.2, 0.3] }],
    [0.95, { head: [-20, 0], nod: [-10, -12], pitch: -8, L: [0.42, 2.42, 0.18], kL: 1, legs: [-8, 6, 8] }],
    [1.6, { head: [-14, 0], nod: [-8, -10], pitch: -6, L: [0.46, 2.4, 0.14], kL: 1, legs: [-4, 6, 8] }],
    [1.9, all],
  ], { lights: 0.62 });
  K('hit', 0.5, [
    [0, all],
    [0.09, { pitch: -18, nod: [-12, -14], head: [-20, 10], legs: [34, 14, 30], L: [0.6, 1.7, 0.2], kL: 0.8 }],
    [0.5, all],
  ]);
  // the shot, and the line after it
  K('shot', 2.2, [
    [0, all],
    [0.35, { twist: -14, nod: [2, -4], head: [-4, 8], aim: 0.7, L: [0.1, 1.5, 0.45], kL: 1, legs: [10, 6, 24] }],
    [0.7, { twist: -18, nod: [4, 2], head: [2, 10], aim: 1, L: [-0.16, 1.52, 0.5], kL: 1, legs: [16, 8, 34] }],
    [1.12, { twist: -18, nod: [4, 3], aim: 1, L: [-0.16, 1.52, 0.5], kL: 1, legs: [18, 8, 36] }],
    [1.2, { twist: -26, pitch: -26, nod: [-16, -12], head: [-10, 0], aim: 1, gun: 0.2, legs: [44, 14, 20], L: [0.3, 1.7, 0.4], kL: 1 }],
    [1.45, { twist: -20, pitch: -16, nod: [-8, -6], aim: 0.8, gun: 0.1, legs: [-14, 8, 30] }],
    [2.2, all],
  ], { ...still, root: [[0, 0], [1.14, 0], [1.6, -1.4]], hit: [[1.14, 1.15]], dmg: 11, fires: 1.14, peak: 0.95, release: 1.06, track: 1.6, hold: 0.35, uses: 'armR',
    use: { near: 3.6, far: 19, arc: 0.5, w: 1.25, cost: 26, cool: 6, tags: ['opener', 'chase', 'patient'], when: m => !m.f.rope } });
  // while he hauls: hand over hand
  K('haul', 3.1, [
    [0, { pitch: -14, aim: 0.6, L: [0.2, 1.5, 0.6], kL: 1, legs: [30, 14, 20] }],
    [0.4, { pitch: -20, nod: [-8, -8], L: [0.16, 1.4, 0.2], R: [-0.3, 1.5, 0.62], aim: 0, kL: 1 }],
    [0.8, { pitch: -14, nod: [2, 0], L: [0.2, 1.5, 0.64], R: [-0.3, 1.3, 0.2], aim: 0, kL: 1 }],
    [1.2, { pitch: -20, nod: [-8, -8], L: [0.16, 1.4, 0.2], R: [-0.3, 1.5, 0.62], aim: 0, kL: 1 }],
    [1.6, { pitch: -14, nod: [2, 0], L: [0.2, 1.5, 0.64], R: [-0.3, 1.3, 0.2], aim: 0, kL: 1 }],
    [2.0, { pitch: -20, nod: [-8, -8], L: [0.16, 1.4, 0.2], R: [-0.3, 1.5, 0.62], aim: 0, kL: 1 }],
    [2.5, { pitch: -6, nod: [10, 6], L: [0.24, 1.3, 0.5], R: [-0.3, 1.3, 0.5], aim: 0, kL: 1 }],
    [3.1, all],
  ], { ...still, hit: [[3, 3.01]], dmg: 0, peak: 0.05, release: 0.1, track: 1 });
  // the ring, thrown flat like a quoit
  K('ring', 1.6, [
    [0, all],
    [0.42, { twist: 40, nod: [4, 6], pitch: -6, L: [0.72, 1.42, -0.42], kL: 1, aim: 0, legs: [-14, 8, 20] }],
    [0.68, { twist: 48, nod: [6, 8], pitch: -8, L: [0.74, 1.46, -0.5], kL: 1, aim: 0, legs: [-20, 8, 24] }],
    [0.84, { twist: -20, nod: [4, 4], pitch: 6, L: [0.34, 1.56, 0.72], kL: 1, aim: 0, legs: [18, 8, 12] }],
    [1.0, { twist: -34, L: [-0.05, 1.5, 0.66], kL: 1, aim: 0 }],
    [1.6, all],
  ], { ...still, hit: [[0.82, 0.83]], dmg: 4, quoit: 0.82, peak: 0.68, release: 0.78, track: 1.5, uses: 'armL', swing: 'buoymanWhirr',
    use: { near: 2.4, far: 9.5, arc: 0.6, w: 1, cost: 18, cool: 9, tags: ['patient', 'opener', 'answer'], when: m => !m.f.quoit } });
  // up and back on his line, and down through you, boots first
  K('swoop', 2.3, [
    [0, all],
    [0.5, { pitch: 16, nod: [8, 6], aim: 0, R: [-0.3, 1.9, 0.2], legs: [-24, 6, 40] }],
    [0.86, { pitch: 26, nod: [10, 8], aim: 0, R: [-0.2, 2.2, 0.15], legs: [-34, 6, 54] }],
    [1.0, { pitch: 0, dive: 1 }],
    [1.12, { pitch: -34, nod: [6, 10], aim: 0, R: [-0.2, 2.25, 0.2], legs: [70, 5, 24], dive: 1 }],
    [1.5, { pitch: -44, nod: [10, 14], aim: 0, R: [-0.2, 2.2, 0.25], legs: [82, 5, 4], dive: 1 }],
    [1.8, { pitch: -14, aim: 0, legs: [20, 10, 30], dive: 0 }],
    [2.3, all],
  ], { root: [[0, 0], [0.8, -1.3], [1.05, -0.6], [1.62, 6.6], [2.1, 8]], reach: 0.5, least: 0.5, most: 1.6, stop: -9, hit: [[1.14, 1.72]], dmg: 16, kind: 'heavy', peak: 0.86, release: 1.05, shoves: 6, swing: 'buoymanSwoop',
    use: { near: 3, far: 8, arc: 0.45, w: 1.15, cost: 24, cool: 7, tags: ['chase', 'patient', 'opener'] }, next: { away: 0.6 }, link: 1.9 });
  K('kick', 1.25, [
    [0, all],
    [0.34, { pitch: 18, nod: [10, 6], legs: [62, 6, 116], aim: 0.2 }],
    [0.46, { pitch: 16, legs: [66, 6, 124], aim: 0.2 }],
    [0.57, { pitch: -30, nod: [-6, -6], legs: [86, 6, 6], dive: 0.6 }],
    [0.72, { pitch: -26, legs: [80, 8, 8], dive: 0.6 }],
    [1.25, all],
  ], { root: [[0, 0], [0.44, -0.1], [0.64, 0.95], [1.0, -0.5]], reach: 0.8, stop: 0.2, hit: [[0.55, 0.73]], dmg: 10, kind: 'heavy', peak: 0.46, shoves: 5, swing: 'buoymanSwoop',
    use: { near: 0, far: 1.9, arc: 0.6, w: 1, cost: 18, cool: 5, tags: ['answer', 'punish'] }, next: { butt: 0.5, away: 0.6 }, link: 0.95 });
  // the gun has a butt, and a muzzle that is hot
  K('butt', 1.2, [
    [0, all],
    [0.36, { twist: -46, nod: [2, 0], R: [-0.95, 1.55, -0.4], aim: 0, legs: [-10, 8, 20], dive: 0.6 }],
    [0.46, { twist: -52, R: [-0.95, 1.6, -0.5], aim: 0, dive: 1 }],
    [0.6, { twist: 14, nod: [8, 6], pitch: 8, R: [-0.35, 1.3, 0.8], aim: 0, legs: [14, 8, 50], dive: 1 }],
    [0.74, { twist: 42, R: [0.14, 1.16, 0.66], aim: 0, dive: 1 }],
    [1.2, all],
  ], { root: [[0, 0], [0.45, -0.05], [0.7, 1.3]], reach: 0.55, stop: 0.05, hit: [[0.56, 0.8]], dmg: 13, uses: 'armR', peak: 0.46,
    use: { near: 0, far: 1.8, arc: 0.9, w: 1, cost: 12, cool: 3, tags: ['answer', 'punish', 'group'] }, next: { kick: 0.8, blank: 0.4 }, link: 0.84 });
  // powder, and no shot
  K('blank', 1.9, [
    [0, all],
    [0.34, { L: [-0.3, 1.32, 0.42], kL: 1, R: [-0.36, 1.5, 0.3], nod: [10, 10], head: [18, 8] }],
    [0.6, { L: [-0.2, 1.4, 0.5], kL: 1, aim: 0.9, nod: [2, 2], twist: -12 }],
    [0.92, { aim: 1, twist: -16, L: [0.3, 1.7, 0.2], kL: 1 }],
    [1.0, { pitch: -34, nod: [-18, -14], aim: 1, gun: 0.2, legs: [56, 16, 12], L: [0.6, 1.9, 0], kL: 1 }],
    [1.3, { pitch: -20, aim: 0.6, gun: 0.1, legs: [-10, 8, 30] }],
    [1.9, all],
  ], { ...still, root: [[0, 0], [0.96, 0], [1.4, -2.4]], hit: [[0.96, 0.97]], dmg: 17, kind: 'heavy', blasts: 0.96, peak: 0.8, release: 0.92, track: 1.6, uses: 'armR', shoves: 7,
    use: { near: 0, far: 3.0, arc: 0.5, w: 0.9, cost: 22, cool: 8, tags: ['punish', 'escape', 'patient'] } });
  // the other red light, thrown
  K('torch', 1.6, [
    [0, all],
    [0.3, { L: [0.2, 1.2, 0.26], kL: 1, head: [16, -10] }],
    [0.55, { L: [0.52, 2.2, -0.2], kL: 1, twist: 24, nod: [-10, -10], pitch: -8, aim: 0 }],
    [0.76, { L: [0.4, 2.1, 0.5], kL: 1, twist: -10, nod: [8, 8], pitch: 8, aim: 0 }],
    [0.9, { L: [0.16, 1.5, 0.7], kL: 1, twist: -18, aim: 0 }],
    [1.6, all],
  ], { ...still, hit: [[0.74, 0.75]], dmg: 6, tosses: 0.74, lights: 0.28, peak: 0.56, release: 0.7, track: 1.5, uses: 'armL',
    use: { near: 2.6, far: 10, arc: 0.7, w: 0.7, cost: 14, cool: 14, tags: ['patient', 'group', 'finish'] } });
  // lead out of his pockets. Each that goes lets him up a little
  K('ballast', 1.6, [
    [0, all],
    [0.3, { nod: [26, 20], head: [30, 0], L: [0.3, 1.05, 0.3], kL: 1, R: [-0.3, 1.0, 0.3], aim: 0, legs: [-20, 12, 40] }],
    [1.1, { nod: [28, 22], head: [34, 0], L: [0.34, 1.0, 0.34], kL: 1, R: [-0.34, 0.96, 0.34], aim: 0, legs: [-24, 14, 44] }],
    [1.6, all],
  ], { ...still, root: [[0, 0], [0.4, 0.8], [1.2, 2.4]], hit: [[1.05, 1.06]], dmg: 13, sinks: [0.5, 0.78, 1.06], peak: 0.4, release: 1.0, track: 1.2,
    use: { near: 0, far: 3.4, arc: 3.2, w: 0.9, cost: 16, cool: 9, tags: ['answer', 'patient'], when: m => m.f.pos[1] - G.player.pos[1] > 1.2 } });
  // a new line, and off along it
  K('away', 1.15, [
    [0, all],
    [0.3, { twist: 20, L: [0.6, 2.0, -0.1], kL: 1, nod: [-6, -6], aim: 0, legs: [-12, 8, 20] }],
    [0.44, { twist: -16, L: [0.4, 1.95, 0.66], kL: 1, pitch: 14, aim: 0, legs: [10, 8, 12] }],
    [0.8, { pitch: 30, nod: [0, -8], L: [0.1, 2.2, 0.4], kL: 1, aim: 0, legs: [-40, 6, 20] }],
    [1.15, { pitch: 20, L: [0.12, 2.1, 0.4], kL: 1, aim: 0, legs: [-30, 6, 16] }],
  ], { ...still, hit: [[0.44, 0.45]], dmg: 0, casts: 0.44, peak: 0.3, release: 0.36, track: 0.2,
    use: { near: 0, far: 30, arc: 3.2, w: 0.7, cost: 8, cool: 5, tags: ['escape'], score: m => m.f.wantsAway() } });
  // his line is cut, and there is a great deal of up
  K('adrift', 3.0, [
    [0, all],
    [0.2, { pitch: 14, nod: [-20, -22], head: [-34, 0], L: [0.75, 1.9, 0.1], kL: 1, R: [-0.8, 1.8, 0], aim: 0, legs: [30, 20, 50] }],
    [0.6, { pitch: -16, L: [0.6, 1.2, 0.4], kL: 1, R: [-0.6, 2.1, 0.2], aim: 0, legs: [-30, 24, 60] }],
    [1.0, { pitch: 18, L: [0.8, 2.0, 0.2], kL: 1, R: [-0.7, 1.2, 0.3], aim: 0, legs: [40, 10, 40] }],
    [1.4, { pitch: -14, L: [0.6, 1.3, 0.4], kL: 1, R: [-0.6, 2.0, 0.3], aim: 0, legs: [-20, 26, 60] }],
    [1.9, { pitch: 8, nod: [20, 16], head: [20, 0], aim: 1, L: [-0.1, 1.5, 0.5], kL: 1, legs: [10, 8, 30] }],
    [2.4, { pitch: 8, nod: [22, 18], head: [22, 0], aim: 1, L: [-0.12, 1.5, 0.5], kL: 1 }],
    [2.52, { pitch: -14, aim: 1, gun: 0.2, legs: [50, 14, 10], L: [0.3, 1.7, 0.3], kL: 1 }],
    [3.0, { pitch: 0, aim: 0.5, legs: [70, 6, 90], L: [0.1, 1.5, 0.5], kL: 1 }],
  ], { ...still, hit: [[2.5, 2.51]], dmg: 9, catches: 2.5, peak: 0.05, release: 2.3, track: 1.4 });
  // and down that line again as fast as it will come, with both boots
  K('plummet', 1.7, [
    [0, { legs: [60, 6, 96], aim: 0, L: [0.12, 1.3, 0.5], kL: 1 }],
    [0.3, { legs: [40, 6, 20], pitch: -14, nod: [10, 10], aim: 0, L: [0.1, 1.2, 0.5], kL: 1 }],
    [0.6, { legs: [20, 8, 60], pitch: 10, nod: [30, 24], aim: 0, y: -0.2 }],
    [1.7, all],
  ], { hit: [[0.05, 0.9]], dmg: 20, kind: 'slam', edge: false, peak: 0.02, release: 0.03, track: 0, hold: 0, swing: 'buoymanSwoop' });
  K('open', 2.8, [
    [0, all],
    [0.16, { pitch: -24, nod: [-20, -24], head: [-36, 8], L: [0.8, 1.7, -0.1], R: [-0.85, 1.7, -0.1], kL: 1, aim: 0, legs: [30, 20, 30] }],
    [0.6, { pitch: 14, nod: [26, 30], head: [34, 10], L: [0.34, 0.92, 0.34], R: [-0.36, 0.9, 0.3], kL: 1, aim: 0, legs: [-6, 6, 10], roll: 6 }],
    [2.3, { pitch: 12, nod: [26, 32], head: [36, -6], L: [0.34, 0.9, 0.3], R: [-0.36, 0.9, 0.3], kL: 1, aim: 0, legs: [-4, 6, 10], roll: -5 }],
    [2.8, all],
  ]);
  K('spit', 1.6, [
    [0, { nod: [26, 30], kL: 1, L: [0.34, 0.92, 0.34], aim: 0 }],
    [0.3, { pitch: -20, nod: [-16, -20], head: [-34, 0], L: [0.5, 1.5, 0.5], R: [-0.5, 1.5, 0.5], kL: 1, aim: 0, legs: [40, 14, 30] }],
    [1.0, { pitch: -12, nod: [-8, -12], head: [-24, 0], L: [0.3, 1.4, 0.6], R: [-0.3, 1.4, 0.6], kL: 1, aim: 0, legs: [10, 8, 20] }],
    [1.6, { nod: [26, 30], kL: 1, L: [0.34, 0.92, 0.34], aim: 0 }],
  ]);
  // what held him up lets go of him one at a time, and he comes to stand on the bottom at last, and then he need not stand
  K('die', 3.6, [
    [0, all],
    [0.3, { pitch: -16, nod: [-16, -20], head: [-34, 0], L: [0.7, 1.6, 0.1], R: [-0.7, 1.6, 0], kL: 1, aim: 0, legs: [24, 14, 24] }],
    [1.3, { pitch: 0, nod: [14, 16], head: [20, 0], L: [0.36, 1.0, 0.2], R: [-0.36, 1.0, 0.2], kL: 1, aim: 0, legs: [0, 4, 6] }],
    [2.0, { y: -0.45, pitch: 0, nod: [20, 20], head: [26, 0], L: [0.3, 0.9, 0.3], R: [-0.34, 0.9, 0.24], kL: 1, aim: 0, legs: [84, 10, 134] }],
    [2.7, { y: -0.52, pitch: 6, nod: [34, 34], head: [40, 6], L: [0.26, 0.86, 0.36], R: [-0.3, 0.86, 0.3], kL: 1, aim: 0, legs: [88, 12, 140], roll: 4 }],
    [3.6, { y: -0.54, pitch: 7, nod: [36, 36], head: [44, 8], L: [0.26, 0.84, 0.36], R: [-0.3, 0.84, 0.3], kL: 1, aim: 0, legs: [88, 12, 140], roll: 5 }],
  ], { dead: true, lands: [[1.95, 0.9, 'buoymanFall', 0.8]] });
}
