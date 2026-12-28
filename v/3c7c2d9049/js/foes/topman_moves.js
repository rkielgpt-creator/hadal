// ───────────────────────── the Shroud Topman's dials and moves ─────────────────────────
// Sculpted standing: feet at 0, crown at 2, arms out, looking along +z. In the air everything turns about his hips. `way` is where a move takes him:
// [when, metres on along the line from him to you, metres aside, metres above your floor]; with a fifth value, 's', it is counted from where he was when it began
const TOP = new Dials({
  y: 1,
  z: 1,
  pitch: [1, 'deg'], // 0 upright … 90 lying on the air, face down
  roll: [1, 'deg'],
  twist: [1, 'deg'],
  nod: [2, 'deg'], // belly, chest
  head: [2, 'deg'], // nod, turn
  fold: 1, // 0 spread … 1 wound up in himself
  flap: [2, 'deg'], // shoulders, and from the elbows out: + towards what he faces
  sweep: [1, 'deg'], // + back along his body
  feather: [1, 'deg'], // + the fore edge down
  lop: [2, 'deg'], // left wing on, right wing back; left wing down, right wing up
  beat: 1, // how hard he beats them
  wave: 1, // how much runs through the cloth
  legs: [2, 'deg'], // hips, knees
  maw: 1, // −1 the cloth drawn into his mouth … 1 blown out
  glow: 1,
  ride: 1, // 1: he lies along the way he flies
  chain: 1, // 1: he has hold of his chain, and does with it what he likes
});
const TOP_ALL = { y: 0, z: 0, pitch: 18, roll: 0, twist: 0, nod: [4, 6], head: [-8, 0], fold: 0, flap: [10, 14], sweep: 6, feather: 0, lop: [0, 0], beat: 1, wave: 1, legs: [16, 26], maw: 0, glow: 1, ride: 0, chain: 0 };
const TOP_ON = TOP.pose(TOP_ALL),
  // on his way
  TOP_FLY = TOP.pose({ ...TOP_ALL, pitch: 82, nod: [-5, -8], head: [-46, 0], flap: [2, 4], sweep: 12, beat: 0.55, legs: [3, 6], ride: 1 }),
  // moored by his own feet, asleep if they sleep
  TOP_EASE = TOP.pose({ ...TOP_ALL, pitch: 0, nod: [3, 5], head: [26, 0], fold: 1, flap: [0, 0], sweep: 0, beat: 0, wave: 0.25, legs: [0, 0], glow: 0.4 }),
  // and brought down, on his knuckles
  TOP_LOW = TOP.pose({ ...TOP_ALL, y: -0.36, pitch: 58, nod: [-6, -10], head: [-34, 0], flap: [0, 0], sweep: 0, beat: 0, wave: 0.5, legs: [10, 16], glow: 0.8 }),
  TOP_MOVES = {};
{
  const all = TOP_ALL, off = { hold: 0, swing: false, edge: false, trail: false },
    fly = { ...all, pitch: 82, nod: [-5, -8], head: [-46, 0], flap: [2, 4], sweep: 12, beat: 0.6, legs: [3, 6], ride: 1 },
    low = { ...all, y: -0.36, pitch: 58, nod: [-6, -10], head: [-34, 0], flap: [0, 0], sweep: 0, beat: 0, wave: 0.5, legs: [10, 16], glow: 0.8 },
    K = (n, d, keys, o) => (TOP_MOVES[n] = TOP.clip(n, d, TOP_ON, keys, o)), air = m => !m.f.low, down = m => m.f.low;
  // He draws a breath, and the cloth goes in at his mouth. It is the first for a very long time. Then he opens
  K('notice', 3.0, [
    [0, { pitch: 0, head: [26, 0], nod: [3, 5], fold: 1, flap: [0, 0], beat: 0, wave: 0.2, legs: [0, 0], glow: 0.4, sweep: 0 }],
    [0.55, { pitch: -4, head: [-16, 0], nod: [-4, -8], fold: 1, flap: [0, 0], beat: 0, wave: 0.2, legs: [0, 0], glow: 0.9, maw: -1, sweep: 0 }],
    [1.0, { pitch: -4, head: [-22, 0], nod: [-6, -10], fold: 0.98, flap: [0, 0], beat: 0, wave: 0.3, legs: [0, 0], glow: 1.2, maw: -1, sweep: 0 }],
    [1.45, { pitch: 14, head: [12, 0], nod: [14, 16], fold: 0.86, flap: [10, 10], beat: 0, wave: 0.6, legs: [18, 30], glow: 0.9, maw: 0.2, sweep: 0 }],
    [1.85, { y: 0.5, pitch: -14, head: [-24, 0], nod: [-16, -18], fold: 0, flap: [-26, -30], sweep: -8, beat: 0, wave: 1.6, legs: [-10, 8], glow: 2.2, maw: 1 }],
    [2.4, { y: 0.4, pitch: -6, head: [-14, 0], nod: [-8, -8], fold: 0, flap: [-14, -18], sweep: -4, beat: 0.4, wave: 1.3, glow: 1.6, maw: 0.3 }],
    [3.0, all],
  ], { breath: [0.35], lets: 1.7 });
  K('hit', 0.5, [
    [0, all],
    [0.09, { pitch: -24, nod: [-14, -16], head: [-24, 12], flap: [44, 40], sweep: 20, legs: [40, 30], maw: 1, wave: 2 }],
    [0.5, all],
  ]);
  // ───── from the air
  // Up, folded, and down on you, shot first. They go in deep, and he hangs on the end of his chain like a kite until he has them out
  K('stoop', 4.3, [
    [0, fly],
    [0.3, { ...fly, pitch: 30, beat: 1.6, flap: [-20, -16], sweep: 0, maw: -0.8, glow: 1.6 }],
    [0.78, { ...all, pitch: -26, nod: [-10, -12], head: [30, 0], flap: [-38, -34], sweep: -10, legs: [50, 60], maw: -1, glow: 2.4, beat: 0 }],
    [1.02, { ...all, pitch: 8, nod: [10, 10], head: [10, 0], flap: [-6, -10], sweep: 52, legs: [34, 20], glow: 2, beat: 0, wave: 2, chain: 1 }],
    [1.24, { ...all, pitch: -38, nod: [10, 14], head: [26, 0], flap: [-30, -40], sweep: 18, legs: [56, 16], beat: 0, wave: 2, chain: 1 }],
    [1.45, { ...all, pitch: -30, nod: [6, 10], head: [20, 0], flap: [18, 30], sweep: 0, legs: [40, 20], beat: 0.4, wave: 1.6, chain: 1 }],
    [2.0, { ...all, pitch: -14, nod: [0, 4], head: [24, 0], flap: [6, 10], sweep: -4, legs: [0, 4], beat: 1.5, chain: 1, maw: 0.6 }],
    [3.1, { ...all, pitch: -10, nod: [0, 2], head: [28, 0], flap: [6, 10], sweep: -4, legs: [0, 4], beat: 1.9, chain: 1, maw: 0.8 }],
    [3.45, { ...all, pitch: 4, flap: [-10, -14], beat: 1 }],
    [4.3, all],
  ], { ...off, way: [[0.78, -0.7, 0, 1.5, 's'], [1.24, -1.75, 0, 1.35], [1.5, -1.6, 0, 1.6], [2.3, -1.2, 0.35, 1.85], [3.1, -1.3, -0.35, 1.95], [3.5, -2.0, 0, 2.7], [4.3, -4.2, 0, 1.6]],
    hit: [[1.24, 1.26]], dmg: 19, smash: 1.24, stuck: [1.24, 3.2], pipes: 0.12, peak: 0.76, release: 0.98, track: 1.2, hold: 0.35, rush: [0.85, 1.24],
    use: { near: 2.6, far: 12, arc: 3.2, w: 1.3, cost: 28, cool: 8, tags: ['opener', 'chase', 'punish'], when: air } });
  // low over the ground, and what sews the cloth's edge is rope as hard as a stick
  K('rake', 2.7, [
    [0, fly],
    [0.36, { ...fly, pitch: 58, beat: 1.4, flap: [-22, -18], sweep: 0, maw: -0.7, glow: 1.6 }],
    [0.62, { ...fly, pitch: 74, beat: 0, flap: [-30, -30], sweep: -6, maw: -1, glow: 2 }],
    [0.9, { ...fly, beat: 0, flap: [4, 0], sweep: 22, glow: 1.6 }],
    [1.2, { ...fly, beat: 0, flap: [2, -6], sweep: 4, glow: 1.4, wave: 1.7, maw: 0.8 }],
    [1.6, { ...fly, beat: 0, flap: [-8, -16], sweep: 6 }],
    [2.1, { ...fly, pitch: 66, beat: 1.4 }],
    [2.7, fly],
  ], { ...off, edge: undefined, way: [[0.62, -0.5, 0, 0.8, 's'], [1.24, 0, 0, -0.12], [1.64, 4.4, 0, 0.5], [2.1, 7.2, 1.4, 2.6], [2.7, 8.4, 4, 3.9]], rides: true,
    hit: [[1.0, 1.44]], dmg: 14, kind: 'light', parry: true, peak: 0.6, release: 0.84, track: 1.2, hold: 0.3, rush: [0.7, 1.7], swing: 'topmanSweep', met: 'metFist',
    use: { near: 4, far: 13, arc: 3.2, w: 1.2, cost: 18, cool: 5, tags: ['opener', 'chase'], when: air }, next: { stoop: 0.5, drag: 0.4 }, link: 2.6 });
  // the same way, but it is his chain that comes for you
  K('drag', 3.0, [
    [0, fly],
    [0.4, { ...fly, pitch: 40, beat: 1.5, flap: [-14, -10], sweep: 0, maw: -0.7, legs: [-20, 40] }],
    [0.7, { ...fly, pitch: 52, beat: 0.6, flap: [-20, -16], sweep: 0, legs: [-26, 60], maw: -1, chain: 1 }],
    [1.05, { ...fly, pitch: 60, beat: 0.3, legs: [24, 6], chain: 1, wave: 1.6 }],
    [1.6, { ...fly, pitch: 62, beat: 0.5, legs: [12, 6], chain: 0.7 }],
    [2.3, { ...fly, pitch: 62, beat: 1.4 }],
    [3.0, fly],
  ], { ...off, edge: undefined, way: [[0.7, -0.4, 0, 0.7, 's'], [1.2, 0.3, 0.1, 1.85], [1.75, 4.8, 0.2, 2.1], [2.3, 7.4, 1.4, 3.2], [3.0, 8.4, 4, 4.1]], rides: true, trails: [0.75, 1.75],
    hit: [[1.02, 1.62]], dmg: 6, kind: 'light', parry: true, snags: true, peak: 0.68, release: 0.9, track: 1.2, hold: 0.3, rush: [0.8, 1.8], swing: 'topmanDrag', met: 'metFist',
    use: { near: 4, far: 13, arc: 3.2, w: 1.05, cost: 22, cool: 11, tags: ['opener', 'chase'], when: air, score: m => (Place.brink() ? 2.1 : 0.8) }, link: 2.9 });
  // over the edge with you
  K('carry', 3.2, [
    [0, { ...fly, pitch: 50, beat: 1.6, legs: [0, 6], glow: 1.8, maw: 0.6 }],
    [2.6, { ...fly, pitch: 54, beat: 1.8, legs: [0, 6], glow: 1.8, maw: 0.6 }],
    [3.2, fly],
  ], { ...off, holds: true, hit: [[3.0, 3.01]], dmg: 0, peak: 0.05, release: 0.1, track: 0, rides: true, armour: true });
  // over you. It gets dark. Then he lets himself fall
  K('drop', 4.0, [
    [0, fly],
    [0.5, { ...fly, pitch: 70, beat: 1.4, glow: 1.3 }],
    [0.95, { ...fly, pitch: 86, beat: 0.8, flap: [-10, -8], sweep: -4, ride: 0, glow: 0.7, maw: -0.6 }],
    [1.35, { ...fly, pitch: 90, beat: 0, flap: [-22, -26], sweep: -8, ride: 0, glow: 0.2, maw: -1, wave: 0.4, head: [-10, 0] }],
    [1.72, { ...fly, pitch: 90, beat: 0, flap: [-14, -20], sweep: -6, ride: 0, glow: 0.4, wave: 2, head: [-10, 0], maw: 1 }],
    [1.9, { ...fly, pitch: 90, beat: 0, flap: [0, 0], sweep: 0, ride: 0, glow: 0.5, wave: 0.7, head: [-8, 0], legs: [0, 0] }],
    [2.9, { ...fly, pitch: 90, beat: 0, flap: [0, 0], sweep: 0, ride: 0, glow: 0.7, wave: 0.35, head: [-20, 0], nod: [-10, -14], legs: [0, 0] }],
    [3.3, { ...all, pitch: 58, nod: [-14, -20], beat: 1.6, flap: [-24, -20], glow: 1.4 }],
    [4.0, all],
  ], { ...off, way: [[0.55, -2.6, 0, 3.2], [1.05, 0, 0, 2.7], [1.4, 0, 0, 2.6], [1.74, 0.1, 0, -0.93], [2.9, 0.1, 0, -0.93], [3.35, -0.8, 0, 0.5], [4.0, -2.6, 0, 1.3]],
    hit: [[1.72, 1.74]], dmg: 7, smothers: 1.72, peak: 1.3, release: 1.38, track: 0.6, hold: 0.4, dives: true,
    use: { near: 0, far: 10, arc: 3.2, w: 1.05, cost: 26, cool: 12, tags: ['opener', 'patient', 'punish'], when: air } });
  K('smother', 3.3, [
    [0, { ...all, pitch: 34, fold: 0.5, flap: [20, 20], beat: 0, legs: [0, 10], glow: 0.6 }],
    [0.35, { ...all, pitch: 6, nod: [14, 16], head: [30, 0], fold: 1, flap: [0, 0], sweep: 0, beat: 0, wave: 0.9, legs: [6, 10], glow: 1.2, maw: -1 }],
    [2.9, { ...all, pitch: 8, nod: [16, 18], head: [34, 0], fold: 1, flap: [0, 0], sweep: 0, beat: 0, wave: 0.9, legs: [6, 10], glow: 1.5, maw: -1 }],
    [3.3, all],
  ], { ...off, holds: true, hit: [[3.0, 3.01]], dmg: 0, peak: 0.05, release: 0.1, track: 0, armour: true });
  // His shot goes into the ground, and he goes round it on his chain the way boys go round a lamp-post
  K('tether', 4.4, [
    [0, fly],
    [0.4, { ...all, pitch: -10, beat: 1.5, flap: [-20, -20], legs: [40, 60], maw: -0.8, glow: 1.5 }],
    [0.8, { ...all, pitch: -34, nod: [8, 10], flap: [-20, -26], legs: [60, 10], beat: 0, chain: 1, glow: 1.8 }],
    [1.15, { ...fly, pitch: 74, roll: -34, beat: 0.5, flap: [0, 0], sweep: 0, legs: [0, 4], ride: 0, chain: 1, glow: 1.6, wave: 1.5 }],
    [2.9, { ...fly, pitch: 78, roll: -38, beat: 0.4, flap: [0, 0], sweep: 0, legs: [0, 4], ride: 0, chain: 1, glow: 1.6, wave: 1.5 }],
    [3.4, { ...fly, pitch: 60, roll: -10, beat: 1.3 }],
    [4.4, all],
  ], { ...off, edge: undefined, way: [[0.55, -2.4, 0, 1.6], [0.8, -2.0, 0, 1.3]], round: [1.0, 3.0, 5.4], hit: [[1.12, 1.78], [1.86, 2.4], [2.48, 3.0]], dmg: 12, kind: 'light', parry: false, stuck: [0.8, 3.1], smash: 0.8, small: true,
    pipes: 0.1, peak: 0.4, release: 0.62, track: 1, hold: 0.2, rush: [1.0, 3.0], swing: 'topmanSweep', met: 'metFist',
    use: { near: 1.5, far: 9, arc: 3.2, w: 0.85, cost: 26, cool: 14, tags: ['opener', 'patient'], when: m => air(m) && m.f.room(4.6) } });
  // all his lights go out. Where is he
  K('shade', 2.9, [
    [0, fly],
    [0.35, { ...fly, fold: 0.5, beat: 0, glow: 0 }],
    [0.7, { ...fly, beat: 1.5, glow: 0, pitch: 40 }],
    [2.9, { ...fly, glow: 0 }],
  ], { ...off, way: [[0.7, -0.4, 0, 2.2, 's'], [1.7, 1.5, 0.6, 6.2], [2.9, 5.2, 0, 4.4]], rides: true, darkens: true, hit: [[2.7, 2.71]], dmg: 0, peak: 0.1, release: 0.6, track: 0,
    use: { near: 3, far: 12, arc: 3.2, w: 0.7, cost: 6, cool: 17, tags: ['patient', 'escape'], when: air, score: m => (m.f.hp < m.f.maxHp * 0.75 ? 1.8 : 0.7) }, next: { stoop: 1.4, drop: 1 }, link: 2.75 });
  // The light that stood on the yards before a storm was the soul of somebody they had known. It looks for iron, and for whoever holds it
  K('corposant', 4.4, [
    [0, all],
    [0.6, { ...all, pitch: 4, nod: [-6, -8], head: [-10, 0], flap: [-10, -14], sweep: -10, legs: [0, 6], maw: -1, glow: 2.4, beat: 0.7 }],
    [1.2, { ...all, pitch: -8, nod: [-12, -16], head: [-34, 0], flap: [-20, -24], sweep: -16, legs: [-10, 8], maw: 0.6, glow: 4, beat: 0.5, wave: 2 }],
    [3.2, { ...all, pitch: -6, nod: [-10, -14], head: [-30, 0], flap: [-18, -20], sweep: -14, legs: [-8, 8], maw: 0.6, glow: 4, beat: 0.5, wave: 2 }],
    [3.7, { ...all, glow: 0.4, head: [14, 0], beat: 1.2 }],
    [4.4, all],
  ], { ...off, way: [[0.9, -1.2, 0, 1.6, 's'], [3.4, -1.0, 0.6, 1.5, 's'], [4.4, 0.4, 0, 0.2, 's']], hit: [[3.2, 3.21]], dmg: 11, sparks: [1.2, 1.75, 2.3, 2.85], peak: 0.7, release: 1.1, track: 1, hold: 0.2,
    use: { near: 2.5, far: 12, arc: 3.2, w: 0.85, cost: 26, cool: 13, tags: ['patient', 'opener', 'chase'], when: m => air(m) && m.f.hp < m.f.maxHp * 0.8 } });
  // ───── hanging before you
  // both wings, and the air between them
  K('buffet', 2.3, [
    [0, all],
    [0.5, { ...all, pitch: -12, nod: [-8, -12], head: [-10, 0], flap: [-34, -26], sweep: -6, beat: 0, maw: -1, legs: [40, 40], glow: 1.5 }],
    [0.88, { ...all, pitch: -18, nod: [-12, -16], head: [-12, 0], flap: [-46, -40], sweep: -8, beat: 0, maw: -1, legs: [46, 50], glow: 1.8 }],
    [1.04, { ...all, pitch: 24, nod: [14, 18], head: [-10, 0], flap: [58, 34], sweep: 4, beat: 0, maw: 1, legs: [-14, 16], glow: 1.6, wave: 2 }],
    [1.3, { ...all, pitch: 20, nod: [10, 14], flap: [50, 30], sweep: 6, beat: 0, maw: 0.6, legs: [-6, 20] }],
    [2.3, all],
  ], { ...off, near: [2.2, 0.35], hit: [[0.98, 1.04]], dmg: 9, gusts: 1.0, peak: 0.84, release: 0.9, track: 1.3, hold: 0.45,
    use: { near: 0.6, far: 5.4, arc: 0.7, w: 1, cost: 18, cool: 7, tags: ['answer', 'opener', 'escape'], when: air, score: m => (Place.brink() ? 2 : 0.9) }, next: { pike: 0.6, tip: 0.5, stoop: 0.3 }, link: 1.7 });
  // the shot, whirled. Under him there is nothing to fear but him
  K('swing', 4.0, [
    [0, all],
    [0.5, { ...all, pitch: -6, legs: [10, 10], beat: 1.4, chain: 1, maw: -0.8, glow: 1.4 }],
    [0.9, { ...all, pitch: 4, nod: [6, 8], head: [20, 0], legs: [6, 6], beat: 1.5, chain: 1 }],
    [3.0, { ...all, pitch: 8, nod: [6, 8], head: [22, 0], legs: [6, 6], beat: 1.6, chain: 1, glow: 1.5 }],
    [3.3, { ...all, pitch: 12, legs: [20, 30], beat: 1.4, chain: 0.4 }],
    [4.0, all],
  ], { ...off, edge: undefined, near: [0.95, 1.65], whirls: [0.42, 3.05], hit: [[0.98, 1.6], [1.68, 2.3], [2.38, 3.0]], dmg: 12, kind: 'light', parry: true, peak: 0.86, release: 0.92, track: 1.4, hold: 0.2, swing: 'topmanHeave', met: 'metFist',
    use: { near: 0, far: 5, arc: 1.5, w: 1.1, cost: 26, cool: 8, tags: ['opener', 'punish'], when: air } });
  // one edge, and then the other
  K('tip', 2.3, [
    [0, all],
    [0.42, { ...all, pitch: 34, twist: 46, roll: 16, lop: [-40, 0], flap: [0, -6], beat: 0, maw: -0.6, nod: [2, 4] }],
    [0.6, { ...all, pitch: 40, twist: 52, roll: 20, lop: [-46, 0], flap: [0, -8], beat: 0, maw: -0.8 }],
    [0.8, { ...all, pitch: 46, twist: -44, roll: -14, lop: [38, 0], flap: [6, 12], beat: 0, maw: 0.8, wave: 2 }],
    [1.14, { ...all, pitch: 42, twist: -56, roll: -20, lop: [46, 0], flap: [0, -8], beat: 0 }],
    [1.34, { ...all, pitch: 48, twist: 46, roll: 14, lop: [-38, 0], flap: [6, 12], beat: 0, maw: 0.8, wave: 2 }],
    [1.6, { ...all, pitch: 36, twist: 30, lop: [-20, 0], beat: 0.6 }],
    [2.3, all],
  ], { ...off, edge: undefined, near: [1.35, -0.25], hit: [[0.64, 0.84], [1.18, 1.38]], dmg: [11, 12], kind: 'light', parry: true, peak: 0.58, release: 0.62, track: 1.6, hold: 0.3, swing: 'topmanFlap', met: 'metFist',
    use: { near: 0, far: 3.8, arc: 0.8, w: 1.1, cost: 17, cool: 3, tags: ['opener', 'answer', 'punish'], when: air }, next: { buffet: 0.5, pike: 0.3, furl: 0.3 }, link: 1.75 });
  // the iron they hung him up by goes first
  K('pike', 2.1, [
    [0, all],
    [0.4, { ...all, pitch: 52, nod: [10, 10], head: [-30, 0], flap: [-20, -16], sweep: 10, legs: [70, 80], beat: 0, maw: -1, glow: 1.5 }],
    [0.66, { ...all, pitch: 74, nod: [6, 6], head: [-10, 0], flap: [-28, -26], sweep: 0, legs: [84, 96], beat: 0, maw: -1, glow: 1.9, ride: 0.4 }],
    [0.8, { ...fly, pitch: 88, nod: [0, 0], head: [0, 0], flap: [0, 0], sweep: 62, legs: [-6, 0], beat: 0, ride: 1, maw: 0.8, wave: 1.6 }],
    [1.02, { ...fly, pitch: 88, nod: [0, 0], head: [0, 0], flap: [0, 0], sweep: 58, legs: [-6, 0], beat: 0, ride: 1, wave: 1.6 }],
    [1.3, { ...all, pitch: 30, flap: [-30, -30], sweep: -6, beat: 0, legs: [40, 30] }],
    [2.1, all],
  ], { ...off, edge: undefined, way: [[0.62, -0.9, 0, 0.35, 's'], [0.98, -0.2, 0, 0.08], [1.3, 2.4, 0, 0.6], [2.1, 3.4, 0.4, 0.95]], hit: [[0.74, 1.04]], dmg: 14, kind: 'light', parry: true, peak: 0.62, release: 0.7, track: 1.4, hold: 0.4, rush: [0.7, 1.1],
    swing: 'topmanSweep', met: 'metFist', use: { near: 2, far: 7, arc: 0.6, w: 1.1, cost: 18, cool: 5, tags: ['chase', 'opener', 'punish'], when: air }, next: { tip: 0.5, swing: 0.3 }, link: 1.8 });
  // wound up in his own cloth there is not much to strike. And then he comes out of it
  K('furl', 2.5, [
    [0, all],
    [0.28, { ...all, pitch: 4, nod: [12, 14], head: [30, 0], fold: 1, flap: [0, 0], sweep: 0, beat: 0, legs: [4, 6], wave: 0.3, glow: 0.5, maw: -1 }],
    [1.15, { ...all, pitch: 4, nod: [16, 18], head: [34, 0], fold: 1, flap: [0, 0], sweep: 0, beat: 0, legs: [10, 16], wave: 0.3, glow: 2.2, maw: -1 }],
    [1.34, { ...all, pitch: 14, nod: [-8, -10], head: [-20, 0], fold: 0, flap: [8, -10], sweep: 0, beat: 0, legs: [0, 6], wave: 2, glow: 2.4, maw: 1 }],
    [1.75, { ...all, pitch: 12, fold: 0, flap: [0, -10], sweep: 0, beat: 0.3, wave: 1.6 }],
    [2.5, all],
  ], { ...off, edge: undefined, near: [0, -0.1], armour: true, furls: [0.14, 1.2], spins: [1.16, 1.72, 9.4], hit: [[1.22, 1.62]], dmg: 13, kind: 'heavy', parry: false, peak: 0.9, release: 1.0, track: 0.4, hold: 0.25, swing: 'topmanFlap', met: 'metFist',
    use: { near: 0, far: 3, arc: 3.2, w: 0.35, cost: 14, cool: 10, tags: ['answer'], when: air, score: m => (m.f.fed > 1.6 ? 4 : 0.5) } });
  // ───── brought down
  K('knuckle', 1.9, [
    [0, low],
    [0.45, { ...low, y: 0.1, pitch: 18, nod: [-14, -18], head: [-10, 0], flap: [-20, 10], sweep: -34, maw: -1, legs: [20, 50] }],
    [0.7, { ...low, y: 0.18, pitch: 10, nod: [-18, -22], head: [-6, 0], flap: [-26, 14], sweep: -48, maw: -1, legs: [16, 50] }],
    [0.86, { ...low, y: -0.36, pitch: 70, nod: [10, 14], head: [-30, 0], flap: [90, 20], sweep: 2, maw: 1, legs: [0, 10] }],
    [1.25, { ...low, y: -0.44, pitch: 72, nod: [8, 10], flap: [86, 20], sweep: 4 }],
    [1.9, low],
  ], { ...off, grounds: true, edge: undefined, arms: true, root: [[0, 0], [0.7, 0.2], [0.86, 1.5], [1.9, 1.7]], reach: 0.95, most: 1.5, hit: [[0.82, 1.0]], dmg: 14, kind: 'heavy', parry: true, thumps: 0.86, peak: 0.68, release: 0.74, track: 1.3, hold: 0.35, swing: 'topmanFlap', met: 'metFist',
    use: { near: 0, far: 3.4, arc: 0.7, w: 1.2, cost: 16, cool: 3, tags: ['opener', 'punish'], when: down } });
  K('lash', 2.0, [
    [0, low],
    [0.5, { ...low, y: -0.2, pitch: 48, twist: -30, legs: [-30, 60], chain: 1, maw: -0.8 }],
    [0.72, { ...low, y: -0.2, pitch: 46, twist: -36, legs: [-34, 66], chain: 1, maw: -1 }],
    [1.2, { ...low, y: -0.28, pitch: 52, twist: 0, legs: [6, 6], chain: 1, maw: 0.7 }],
    [2.0, low],
  ], { ...off, grounds: true, edge: undefined, spins: [0.7, 1.24, 6.6], lashes: [0.62, 1.32], hit: [[0.8, 1.26]], dmg: 12, kind: 'light', parry: true, peak: 0.7, release: 0.74, track: 0.6, hold: 0.25, swing: 'topmanHeave', met: 'metFist',
    use: { near: 0, far: 3.6, arc: 3.2, w: 1, cost: 16, cool: 4, tags: ['opener', 'answer'], when: m => down(m) && !m.f.lost.tail } });
  K('scrabble', 1.8, [
    [0, low],
    [0.4, { ...low, y: -0.5, pitch: 62, nod: [6, 8], head: [-40, 0], maw: -1, legs: [40, 70] }],
    [0.56, { ...low, y: -0.52, pitch: 64, nod: [8, 10], head: [-42, 0], maw: -1, legs: [46, 80] }],
    [0.78, { ...low, y: -0.22, pitch: 66, nod: [-10, -16], head: [-30, 0], maw: 1, legs: [-6, 6] }],
    [1.1, { ...low, y: -0.3 }],
    [1.8, low],
  ], { ...off, grounds: true, edge: undefined, root: [[0, 0], [0.56, -0.3], [0.8, 2.4], [1.1, 2.9], [1.8, 2.9]], reach: 0.5, least: 0.3, most: 1.3, hit: [[0.6, 0.88]], dmg: 11, kind: 'light', parry: true, peak: 0.54, release: 0.6, track: 1.4, hold: 0.3, swing: 'topmanFlap', met: 'metFist',
    use: { near: 1.4, far: 5, arc: 0.5, w: 1, cost: 14, cool: 3, tags: ['chase', 'opener'], when: down } });
  // up again, if there is enough left of him to do it with
  K('rise', 2.2, [
    [0, low],
    [0.4, { ...low, y: -0.44, pitch: 40, flap: [-40, -30], sweep: -20, maw: -1, legs: [40, 70] }],
    [0.6, { ...low, y: 0, pitch: 34, flap: [54, 30], sweep: 0, maw: 1, legs: [0, 20], wave: 2 }],
    [0.95, { ...all, pitch: 24, flap: [-36, -30], beat: 0, maw: -1 }],
    [1.2, { ...all, pitch: 30, flap: [50, 30], beat: 0, maw: 1, wave: 2 }],
    [1.6, { ...all, pitch: 20, beat: 1.8 }],
    [2.2, all],
  ], { ...off, arms: true, way: [[0.42, 0, 0, 0, 's'], [0.7, 0, 0, 0.5, 's'], [1.0, -0.4, 0, 0.7, 's'], [1.5, -1.2, 0, 1.6, 's'], [2.2, -2.4, 0, 2.0, 's']], hit: [[0.56, 0.6]], dmg: 6, gusts: 0.58, lifts: true, peak: 0.36, release: 0.5, track: 0.6, hold: 0.1,
    use: { near: 0, far: 14, arc: 3.2, w: 1.3, cost: 10, cool: 5, tags: ['escape', 'opener', 'patient'], when: m => down(m) && m.f.lowT <= 0 && !m.f.torn } });
  // his balance is gone, and so is what held him up: he sits in his own shroud like somebody who has been told something
  K('open', 3.4, [
    [0, { ...all, pitch: -10, flap: [50, 40], beat: 0, wave: 2, legs: [50, 40], glow: 0.6 }],
    [0.35, { ...all, y: -0.62, pitch: 26, nod: [16, 18], head: [34, 10], flap: [34, 30], sweep: 46, beat: 0, wave: 0.6, legs: [82, 34], glow: 0.35 }],
    [0.7, { ...all, y: -0.72, pitch: 20, nod: [12, 16], head: [40, 14], flap: [30, 24], sweep: 52, beat: 0, wave: 0.2, legs: [84, 30], glow: 0.25 }],
    [2.6, { ...all, y: -0.7, pitch: 22, nod: [14, 18], head: [36, -12], flap: [30, 24], sweep: 50, beat: 0, wave: 0.2, legs: [84, 30], glow: 0.4 }],
    [3.4, { ...all, y: -0.4, pitch: 40, nod: [0, 0], head: [-10, 0], flap: [20, 10], sweep: 20, beat: 0, legs: [40, 40], glow: 0.8 }],
  ], {});
  K('spit', 1.7, [
    [0, { ...all, y: -0.7, pitch: 14, nod: [8, 10], head: [20, 0], flap: [30, 24], sweep: 50, beat: 0, wave: 0.2, legs: [84, 30], glow: 0.5 }],
    [0.3, { ...all, y: -0.6, pitch: 6, nod: [16, 20], head: [-30, 0], flap: [54, 50], sweep: 30, beat: 0, wave: 1, legs: [70, 40], glow: 2.4, maw: 1 }],
    [1.1, { ...all, y: -0.62, pitch: 6, nod: [14, 18], head: [-24, 6], flap: [48, 44], sweep: 34, beat: 0, wave: 0.5, legs: [74, 36], glow: 1.4, maw: 0.6 }],
    [1.7, { ...all, y: -0.7, pitch: 20, nod: [12, 14], head: [30, 0], flap: [30, 24], sweep: 50, beat: 0, wave: 0.2, legs: [84, 30], glow: 0.4 }],
  ], {});
  // ───── nobody is there
  // He pulls at his mooring. Up there is where he belongs
  K('yearn', 6.5, [
    [0, { pitch: 0, head: [26, 0], nod: [3, 5], fold: 1, flap: [0, 0], beat: 0, wave: 0.2, legs: [0, 0], glow: 0.4, sweep: 0 }],
    [1.4, { y: 0.5, pitch: -2, head: [-30, 0], nod: [-4, -8], fold: 1, flap: [0, 0], beat: 0, wave: 0.3, legs: [0, 0], glow: 0.9, sweep: 0, maw: -0.7 }],
    [2.4, { y: 1.5, pitch: 0, head: [-42, 0], nod: [-6, -12], fold: 0.9, flap: [0, 0], beat: 0, wave: 0.4, legs: [0, 0], glow: 1.2, sweep: 0, maw: 0.4 }],
    [4.3, { y: 1.62, pitch: 0, head: [-46, 0], nod: [-6, -12], fold: 0.86, flap: [0, 0], beat: 0, wave: 0.5, legs: [0, 0], glow: 1.1, sweep: 0, maw: -0.6 }],
    [5.2, { y: 0.4, pitch: 2, head: [6, 0], nod: [2, 4], fold: 1, flap: [0, 0], beat: 0, wave: 0.3, legs: [6, 10], glow: 0.6, sweep: 0 }],
    [6.5, { pitch: 0, head: [26, 0], nod: [3, 5], fold: 1, flap: [0, 0], beat: 0, wave: 0.2, legs: [0, 0], glow: 0.4, sweep: 0 }],
  ], { tugs: [2.5, 3.2, 3.9], breath: [1.0], falls: 4.9 });
  // he opens, all the way, and looks at the sea above him, and shuts himself up again
  K('spread', 6, [
    [0, { pitch: 0, head: [26, 0], nod: [3, 5], fold: 1, flap: [0, 0], beat: 0, wave: 0.2, legs: [0, 0], glow: 0.4, sweep: 0 }],
    [1.6, { y: 0.5, pitch: -8, head: [-34, 0], nod: [-10, -14], fold: 0.1, flap: [-6, -8], beat: 0, wave: 0.8, legs: [-6, 4], glow: 1.5, sweep: -6, maw: -0.5 }],
    [3.6, { y: 0.6, pitch: -10, head: [-38, 0], nod: [-12, -14], fold: 0, flap: [-12, -14], beat: 0.25, wave: 0.9, legs: [-6, 4], glow: 1.7, sweep: -8, maw: 0.4 }],
    [5.0, { y: 0.1, pitch: 2, head: [10, 0], nod: [2, 4], fold: 0.8, flap: [0, 0], beat: 0, wave: 0.4, legs: [0, 0], glow: 0.7, sweep: 0 }],
    [6, { pitch: 0, head: [26, 0], nod: [3, 5], fold: 1, flap: [0, 0], beat: 0, wave: 0.2, legs: [0, 0], glow: 0.4, sweep: 0 }],
  ], { breath: [0.6], calls: 2.4 });
  // ───── and the two ways it ends
  K('die', 2.6, [
    [0, { ...all, pitch: -20, nod: [-16, -20], head: [-40, 0], flap: [-30, -36], beat: 0, wave: 2, legs: [-20, 10], glow: 3, maw: 1 }],
    [0.5, { ...all, y: -0.4, pitch: 30, nod: [10, 10], head: [10, 10], flap: [40, 30], sweep: 30, beat: 0, wave: 1, legs: [50, 60], glow: 1 }],
    [1.1, { ...all, y: -0.9, pitch: 80, nod: [2, 2], head: [0, 26], flap: [4, 2], sweep: 26, beat: 0, wave: 0.2, legs: [4, 6], glow: 0.2 }],
    [2.6, { ...all, y: -0.93, pitch: 86, nod: [0, 0], head: [4, 30], flap: [0, 0], sweep: 30, beat: 0, wave: 0, legs: [2, 2], glow: 0 }],
  ], {});
  K('freed', 7, [
    [0, { ...all, pitch: -10, nod: [-10, -12], head: [-30, 0], flap: [20, 20], beat: 0, wave: 1, legs: [30, 20], glow: 2, maw: 1 }],
    [0.8, { ...all, pitch: 0, nod: [-6, -10], head: [-36, 0], flap: [-20, -24], sweep: -10, beat: 0.4, wave: 1.2, legs: [0, 4], glow: 2.6, maw: -1 }],
    [2.2, { ...all, pitch: -14, nod: [-10, -14], head: [-44, 0], flap: [-6, -10], sweep: 0, beat: 1.1, wave: 1, legs: [-4, 4], glow: 3, maw: 0 }],
    [7, { ...all, pitch: -30, nod: [-10, -14], head: [-40, 0], flap: [-4, -8], sweep: 4, beat: 1, wave: 1, legs: [-4, 4], glow: 3 }],
  ], {});
}
