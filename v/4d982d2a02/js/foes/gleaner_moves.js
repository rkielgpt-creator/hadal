// ───────────────────────── how a Gleaner stands, gathers and drops ─────────────────────────
// The numbers a Gleaner is posed with, and its moves. What they mean to its ropes and its hands is in gleaner_body.js and gleaner.js.
const GLE = new Dials({
  up: 1, // metres the crown is above where it hangs when it stands
  slide: 2, // and how far it leans out over its hands: to its left, forward
  tilt: [2, 'deg'], // nod, lean
  turn: [1, 'deg'],
  swing: [2, 'deg'], // the bundle pushed forward, and to its left. For the rest it swings by itself
  drop: 1, // and how far it is let down
  L: 3, // where the ends of the two front ropes go, in body space. The hands reach half a metre further
  R: 3,
  kL: 1, // and how much they do: 0 and they are legs
  kR: 1,
  elbow: [2, 'deg'], // where either of them bends: 0 over the top, as a leg does, 90 out to the side, 180 underneath
  open: 2, // the hands of either: -1 a fist, 0 at rest, 1 spread like a star
  flat: 2, // 1: those hands lie flat on the floor, wherever that end of the rope is
  cast: 1, // every rope flung wide
  wide: 1, // the ring its hands stand in, against 1
  air: 1, // off the ground
  draw: 1, // the purse line: 1 and the net is shut, below 0 it stands open
  face: 1, // she lifts her head, and turns it to you
  let: 1, // the hands that hold on to it let go
  tap: 1, // fingers drumming on the floor
});
const GLE_GUARD = { up: -0.06, slide: [0, 0], tilt: [5, 0], turn: 0, swing: [0, 0], drop: 0, L: [0.6, 0.5, 1.2], R: [-0.62, 1.42, 1.55], kL: 0, kR: 1, elbow: [0, 135], open: [0.1, 0.4], flat: [0, 0], cast: 0, wide: 1, air: 0, draw: 0, face: 0.35, let: 0, tap: 0.7 },
  GLE_ON = GLE.pose(GLE_GUARD),
  // nobody there: it stands on all of them
  GLE_EASE = GLE.pose({ up: 0.03, L: [0.6, 0.5, 1.2], R: [-0.6, 0.5, 1.2], wide: 0.96, tap: 0.15 }),
  // and for the night it hangs itself up, shut, like any net. The floats have it: its hands hang, and just do not touch the floor
  GLE_HUNG = GLE.pose({ up: 0.06, L: [0.6, 0.5, 1.2], R: [-0.6, 0.5, 1.2], wide: 0.42, air: 0.24, draw: 0.85, tilt: [2, 0], open: [-0.25, -0.25] });

const GLE_MOVES = {};
{
  const all = GLE_GUARD,
    // these are switched rather than moved: a key that says nothing of one of them leaves it as it was
    hold = ['kL', 'kR', 'flat', 'cast', 'air', 'draw', 'let'],
    stay = (keys, was = {}) => keys.map(([t, p]) => [t, (was = { ...Object.fromEntries(hold.filter(k => k in was).map(k => [k, was[k]])), ...p })]),
    K = (n, d, keys, o) => (GLE_MOVES[n] = GLE.clip(n, d, GLE_ON, stay(keys), o)),
    // both arms alike. e: which way their elbows go
    both = (x, y, z, e) => ({ L: [x, y, z], R: [-x, y, z], elbow: [e, e], kL: 1, kR: 1 });

  // it stops, and all that drumming stops. Her head comes up. Then it stands on its fingers and opens its arms, for there you are
  K('notice', 2.0, [
    [0, { kR: 0, tilt: [0, 0], up: 0.03, face: 0, tap: 0 }],
    [0.22, { up: -0.14, tilt: [3, 0], kR: 0, wide: 0.98 }],
    [0.62, { up: -0.06, tilt: [-2, 6], face: 1, kL: 0, kR: 0, wide: 0.92 }],
    [0.95, { up: 0.12, tilt: [-7, 0], ...both(1.0, 1.7, 1.15, 80), open: [0.2, 0.2], wide: 0.84 }],
    [1.28, { up: 0.2, tilt: [-10, 0], ...both(1.42, 2.35, 0.8, 60), open: [1, 1], wide: 0.82, face: 1 }],
    [1.55, { up: 0.19, tilt: [-9, 0], ...both(1.46, 2.3, 0.86, 60), open: [1, 1], wide: 0.82 }],
    [2.0, all],
  ]);
  // which way it is knocked is added in `over`
  K('hit', 0.6, [
    [0, all],
    [0.07, { up: -0.15, open: [0.9, 0.9], kR: 0.5, face: 0 }],
    [0.24, { up: -0.2, open: [0.5, 0.7], kR: 0.35, tap: 0 }],
    [0.6, all],
  ]);

  // ───── the hands
  // the right one, from over its own top
  K('slap', 1.85, [
    [0, all],
    [0.34, { up: 0.06, tilt: [-4, -7], turn: -13, R: [-1.02, 2.5, 0.65], elbow: [0, 125], open: [0.1, 0.1], slide: [0.05, -0.12], tap: 0 }],
    [0.64, { up: 0.14, tilt: [-9, -9], turn: -20, R: [-0.86, 3.45, 0.3], elbow: [0, 170], open: [0.1, 0.9], slide: [0.06, -0.16], face: 0.7 }],
    [0.73, { up: 0.15, tilt: [-10, -9], turn: -21, R: [-0.84, 3.5, 0.25], elbow: [0, 175], open: [0.1, 1] }],
    [0.83, { up: 0.02, tilt: [8, 0], turn: -3, R: [-0.45, 2.75, 1.5], elbow: [0, 140], slide: [0, 0.18], open: [0.1, 0.9] }],
    [0.92, { up: -0.24, tilt: [17, 5], turn: 9, slide: [0, 0.4], R: [-0.14, 0.4, 1.98], elbow: [0, 60], flat: [0, 1], open: [0.1, 0.5] }],
    [1.2, { up: -0.25, tilt: [16, 4], turn: 8, slide: [0, 0.4], R: [-0.14, 0.4, 1.96], elbow: [0, 40], flat: [0, 1], open: [0.1, 0.4] }],
    [1.42, { up: -0.12, tilt: [9, 0], R: [-0.3, 0.95, 1.65], elbow: [0, 80], flat: [0, 0], open: [0.1, -0.3], slide: [0, 0.18] }],
    [1.85, all],
  ], {
    root: [[0, 0], [0.7, -0.2], [0.92, 0.85], [1.1, 0.9]], reach: 1.95, hit: [[0.8, 0.94]], dmg: 19, uses: 'armR', slams: [[0.92, 1, 0.75]],
    use: { near: 0.4, far: 3.0, arc: 0.7, w: 1.1, cost: 18, cool: 3, tags: ['opener', 'punish'] }, next: { sweepL: 0.8, gather: 0.35, drum: 0.3 }, link: 1.3,
  });
  // one after the other, the way you beat on a door
  K('drum', 2.5, [
    [0, all],
    [0.2, { ...both(0.82, 1.75, 1.05, 110), open: [0, 0], up: 0.04, tap: 0, face: 0.7 }],
    [0.42, { L: [0.8, 2.9, 0.85], R: [-0.74, 2.3, 0.95], elbow: [165, 130], up: 0.1, tilt: [-7, 5], turn: 8, open: [0.9, 0.2] }],
    [0.53, { L: [0.55, 2.35, 1.5], elbow: [130, 150], tilt: [2, 2], turn: 1 }],
    [0.63, { L: [0.24, 0.4, 1.82], elbow: [50, 165], flat: [1, 0], up: -0.15, tilt: [13, -4], turn: -7, slide: [0, 0.26], R: [-0.8, 2.85, 0.85], open: [0.5, 0.9] }],
    [0.75, { L: [0.24, 0.4, 1.82], flat: [1, 0], R: [-0.8, 2.95, 0.8], up: -0.12 }],
    [0.85, { R: [-0.52, 2.3, 1.5], L: [0.42, 0.95, 1.55], elbow: [80, 130], flat: [0, 0] }],
    [0.94, { R: [-0.24, 0.4, 1.86], elbow: [125, 50], flat: [0, 1], tilt: [14, 4], turn: 8, slide: [0, 0.3], up: -0.17, L: [0.82, 2.3, 0.95], open: [0.2, 0.5] }],
    [1.14, { R: [-0.24, 0.4, 1.86], elbow: [170, 40], flat: [0, 1], L: [0.88, 3.3, 0.5], tilt: [3, 5], turn: 15, up: 0, slide: [0, 0.1], open: [0.9, 0.4] }],
    [1.34, { L: [0.86, 3.5, 0.3], R: [-0.5, 0.9, 1.5], elbow: [175, 80], flat: [0, 0], tilt: [-8, 8], turn: 18, up: 0.13, slide: [0, -0.1], open: [1, 0.2] }],
    [1.45, { L: [0.5, 2.7, 1.55], elbow: [140, 100], tilt: [6, 0], turn: 2 }],
    [1.54, { L: [0.1, 0.4, 2.04], elbow: [60, 120], flat: [1, 0], tilt: [18, -5], turn: -10, up: -0.27, slide: [0, 0.46], R: [-0.72, 1.0, 1.2], open: [0.5, 0.1] }],
    [1.84, { L: [0.1, 0.4, 2.02], elbow: [40, 130], flat: [1, 0], tilt: [17, -4], turn: -9, up: -0.27, slide: [0, 0.45] }],
    [2.05, { L: [0.3, 0.9, 1.6], elbow: [80, 135], flat: [0, 0], open: [-0.3, 0.2], up: -0.12, slide: [0, 0.15] }],
    [2.5, all],
  ], {
    root: [[0, 0], [0.42, -0.1], [0.63, 0.35], [0.94, 0.75], [1.3, 0.72], [1.54, 1.35], [1.7, 1.4]], reach: 1.85, hit: [[0.52, 0.65], [0.83, 0.96], [1.43, 1.56]], dmg: [10, 10, 17], kind: ['light', 'light', 'heavy'],
    uses: 'armL', slams: [[0.63, 0, 0.5], [0.94, 1, 0.5], [1.54, 0, 0.85]],
    use: { near: 0.5, far: 3.1, arc: 0.6, w: 0.8, cost: 28, cool: 7, tags: ['opener', 'punish'] }, next: { drop: 0.4, gather: 0.3 }, link: 1.9,
  });
  // the left, low and across. You have been raked together
  K('sweepL', 1.7, [
    [0, all],
    [0.36, { L: [1.5, 1.05, 0.7], kL: 1, R: [-0.72, 1.0, 1.1], elbow: [50, 100], turn: 20, tilt: [2, 8], open: [-0.2, 0.2], up: -0.06, tap: 0 }],
    [0.6, { L: [1.78, 0.9, -0.05], elbow: [30, 100], turn: 33, tilt: [3, 12], up: -0.12, open: [0.2, 0.2], slide: [-0.08, -0.1], face: 0.6 }],
    [0.7, { L: [1.62, 0.58, 0.8], turn: 15, tilt: [6, 6], up: -0.2, open: [0.8, 0.2] }],
    [0.78, { L: [0.85, 0.48, 1.62], turn: -5, tilt: [9, 0], up: -0.25, slide: [0, 0.18] }],
    [0.88, { L: [-0.38, 0.52, 1.75], turn: -25, tilt: [9, -9], up: -0.24, slide: [0.05, 0.22] }],
    [0.99, { L: [-1.16, 0.75, 1.05], elbow: [40, 110], turn: -33, tilt: [6, -11], up: -0.16, open: [0.4, 0.1], slide: [0.08, 0.1] }],
    [1.18, { L: [-1.05, 0.95, 1.0], turn: -28, tilt: [5, -8], open: [0, 0.2] }],
    [1.7, all],
  ], {
    root: [[0, 0], [0.58, -0.1], [0.88, 0.55], [1.05, 0.6]], reach: 1.8, hit: [[0.68, 0.94]], dmg: 15, uses: 'armL',
    use: { near: 0, far: 2.5, arc: 1.5, w: 0.9, cost: 14, cool: 3, tags: ['answer', 'punish'] }, next: { sweepR: 0.9, slap: 0.5, gather: 0.4 }, link: 1.12,
  });
  // and back again with the right
  K('sweepR', 1.6, [
    [0, all],
    [0.34, { R: [-1.6, 1.0, 0.55], elbow: [0, 50], kL: 0, turn: -22, tilt: [2, -9], open: [0.1, -0.2], up: -0.08, tap: 0 }],
    [0.52, { R: [-1.8, 0.95, -0.05], elbow: [0, 30], turn: -33, tilt: [3, -12], up: -0.12, open: [0.1, 0.2], slide: [0.08, -0.1], face: 0.6 }],
    [0.62, { R: [-1.62, 0.6, 0.8], turn: -15, tilt: [6, -6], up: -0.2, open: [0.1, 0.8] }],
    [0.7, { R: [-0.85, 0.5, 1.62], turn: 5, tilt: [9, 0], up: -0.25, slide: [0, 0.18] }],
    [0.8, { R: [0.38, 0.54, 1.75], turn: 25, tilt: [9, 9], up: -0.24, slide: [-0.05, 0.22] }],
    [0.91, { R: [1.16, 0.8, 1.05], elbow: [0, 40], turn: 33, tilt: [6, 11], up: -0.16, open: [0.1, 0.4], slide: [-0.08, 0.1] }],
    [1.1, { R: [1.0, 1.0, 1.0], elbow: [0, 70], turn: 27, tilt: [5, 8], open: [0.1, 0] }],
    [1.6, all],
  ], {
    root: [[0, 0], [0.5, -0.1], [0.8, 0.55], [0.97, 0.6]], reach: 1.8, hit: [[0.6, 0.86]], dmg: 15, uses: 'armR',
    use: { near: 0, far: 2.5, arc: 1.5, w: 0.7, cost: 14, cool: 3, tags: ['answer'] }, next: { sweepL: 0.5, drum: 0.5, gather: 0.5 }, link: 1.05,
  });
  // both of them, to gather you in. What it does when it has you is `cradle`
  K('gather', 2.3, [
    [0, all],
    [0.5, { up: 0.05, tilt: [-6, 0], ...both(1.38, 1.6, 1.0, 70), open: [0.6, 0.6], swing: [-6, 0], face: 1, tap: 0 }],
    [0.88, { up: 0.12, tilt: [-11, 0], ...both(1.7, 1.75, 0.45, 60), open: [1, 1], slide: [0, -0.18] }],
    [0.99, { up: 0.02, tilt: [2, 0], ...both(1.42, 1.4, 1.35, 70), slide: [0, 0.05] }],
    [1.09, { up: -0.12, tilt: [12, 0], ...both(0.72, 1.12, 1.95, 85), open: [0.6, 0.6], slide: [0, 0.32] }],
    [1.18, { up: -0.16, tilt: [15, 0], ...both(0.24, 1.08, 1.85, 95), open: [-0.5, -0.5], slide: [0, 0.34], swing: [12, 0] }],
    [1.5, { up: -0.14, tilt: [13, 0], ...both(0.26, 1.15, 1.45, 100), open: [-0.8, -0.8], slide: [0, 0.2], swing: [0, 0] }],
    [2.3, all],
  ], {
    root: [[0, 0], [0.9, -0.3], [1.18, 1.35], [1.32, 1.45]], reach: 1.65, hit: [[1.02, 1.2]], dmg: 9, kind: 'heavy',
    use: { near: 0.4, far: 3.4, arc: 0.6, w: 0.9, cost: 26, cool: 8, tags: ['patient', 'punish'] },
  });
  // it means well. It rocks you
  K('cradle', 3.3, [
    [0, { ...all, ...both(0.26, 1.12, 1.6, 100), open: [-0.5, -0.5], up: -0.14, tilt: [13, 0], face: 1, tap: 0 }],
    [0.45, { ...both(0.27, 1.28, 1.12, 105), open: [-0.7, -0.7], up: -0.05, tilt: [9, 0], draw: 0.25, wide: 0.94, face: 1 }],
    [0.95, { ...both(0.27, 1.34, 1.02, 105), tilt: [8, 7], slide: [0.1, 0], turn: 5 }],
    [1.5, { ...both(0.27, 1.28, 1.02, 105), tilt: [8, -7], slide: [-0.1, 0], turn: -5 }],
    [2.05, { ...both(0.27, 1.34, 1.02, 105), tilt: [8, 6], slide: [0.08, 0], turn: 4 }],
    [2.5, { ...both(0.27, 1.26, 1.05, 105), tilt: [10, 0], slide: [0, 0], turn: 0, up: -0.12, open: [-0.6, -0.6], draw: 0.2 }],
    [2.75, { ...both(0.95, 1.35, 1.5, 80), open: [0.9, 0.9], tilt: [2, 0], up: 0, draw: 0 }],
    [3.3, all],
  ], { hit: [[2.62, 2.63]], edge: false, dmg: 0, swing: false, trail: false, track: 0, peak: 0.02, release: 0.01, armour: true, parry: false });

  // ───── all of it
  // it lets go of the floor. The floats take it up over you, it opens, and the lead brings it down
  K('drop', 3.3, [
    [0, all],
    [0.42, { up: -0.42, tilt: [0, 0], wide: 0.84, kR: 0, drop: 0.03, tap: 0, face: 0.2 }],
    [0.68, { up: -0.58, wide: 0.76, kR: 0, draw: 0.35 }],
    [0.84, { up: 0.02, air: 0.42, wide: 0.7, kR: 0 }],
    [1.02, { up: 0.1, air: 1.3, cast: 0.25, wide: 0.8, kR: 0, draw: 0 }],
    [1.28, { up: 0.1, air: 1.95, cast: 0.95, wide: 1.1, kR: 0, draw: -0.4, drop: -0.05 }],
    [1.48, { up: 0.1, air: 1.98, cast: 1, wide: 1.25, kR: 0, draw: -0.5, tilt: [0, 0] }],
    [1.68, { up: -0.5, air: 0, cast: 0.12, wide: 1.32, kR: 0, draw: 0, drop: 0.1 }],
    [1.76, { up: -0.74, air: 0, cast: 0, wide: 1.32, kR: 0, drop: 0.16 }],
    [2.3, { up: -0.78, wide: 1.3, kR: 0, tilt: [2, 4], draw: 0.6, drop: 0.1 }],
    [2.6, { up: -0.6, wide: 1.15, kR: 0, draw: 0.3 }],
    [3.3, all],
  ], {
    root: [[0, 0], [0.72, 0], [1.35, 3.4], [1.5, 3.5]], reach: 0.2, least: 0, most: 1.5, stop: -2, release: 1.38, peak: 0.68, armour: false,
    hit: [[1.62, 1.75]], edge: false, dmg: 28, kind: 'heavy', parry: false, trail: false, track: 1.4,
    use: { near: 1.2, far: 6, arc: 0.7, w: 0.9, cost: 34, cool: 11, tags: ['chase', 'patient'] },
  });
  // whoever stands under it when the purse line is pulled is catch
  K('purse', 2.1, [
    [0, all],
    [0.34, { up: 0.1, wide: 1.1, draw: -0.4, tilt: [0, 0], kR: 0, face: 0.9, tap: 0 }],
    [0.62, { up: 0.15, wide: 1.14, draw: -0.6, tilt: [-2, 0], kR: 0 }],
    [0.76, { up: 0, wide: 0.9, draw: 0.3, kR: 0 }],
    [0.86, { up: -0.42, wide: 0.66, draw: 1, kR: 0, drop: 0.06 }],
    [1.3, { up: -0.44, wide: 0.64, draw: 1, kR: 0, tilt: [3, 4] }],
    [1.55, { up: -0.2, wide: 0.85, draw: 0.3, kR: 0 }],
    [2.1, all],
  ], {
    hit: [[0.78, 0.9]], edge: false, dmg: 18, kind: 'heavy', parry: false, trail: false, peak: 0.6, track: 0.5,
    use: { near: 0, far: 1.25, arc: 3.2, w: 1.3, cost: 20, cool: 6, tags: ['answer', 'punish'] }, next: { back: 0.6, sweepL: 0.4 }, link: 1.5,
  });
  // both arms down, and forward, over whatever there is
  K('trawl', 2.4, [
    [0, all],
    [0.36, { up: -0.14, tilt: [9, 0], ...both(0.9, 0.55, 1.25, 20), flat: [0.7, 0.7], open: [1, 1], wide: 1.04, tap: 0, face: 0.8 }],
    [0.64, { up: -0.2, tilt: [-3, 0], ...both(0.95, 0.5, 1.05, 20), flat: [0.7, 0.7], slide: [0, -0.34] }],
    [0.8, { up: -0.24, tilt: [14, 0], ...both(0.8, 0.5, 1.5, 20), flat: [0.6, 0.6], slide: [0, 0.24] }],
    [1.45, { up: -0.24, tilt: [12, 0], ...both(0.72, 0.5, 1.55, 20), flat: [0.6, 0.6], slide: [0, 0.22] }],
    [1.7, { up: -0.04, tilt: [-4, 0], ...both(0.36, 1.45, 1.6, 100), flat: [0, 0], open: [-0.3, -0.3], slide: [0, -0.05], swing: [10, 0] }],
    [2.4, all],
  ], {
    root: [[0, 0], [0.64, -0.3], [0.8, 0.35], [1.45, 4.3], [1.7, 4.75], [1.8, 4.75]], reach: 1.55, least: 0.3, most: 1.3, hit: [[0.8, 1.55]], dmg: 17, kind: 'heavy', track: 1.1,
    use: { near: 3.0, far: 7, arc: 0.5, w: 1, cost: 26, cool: 8, tags: ['chase', 'opener'] }, next: { slap: 0.4, purse: 0.4 }, link: 1.85,
  });
  // it feels inside itself, and what it brings out is a net
  K('cast', 2.9, [
    [0, all],
    [0.3, { R: [-0.24, 1.72, 0.72], elbow: [0, 110], open: [0.1, -0.5], tilt: [7, -2], turn: 5, face: 0.7, tap: 0 }],
    [0.5, { R: [-0.8, 1.9, 0.72], elbow: [0, 100], open: [0.1, -0.9], turn: -12, tilt: [3, -5] }],
    [0.84, { R: [-1.58, 1.85, -0.3], elbow: [0, 60], turn: -34, tilt: [-3, -10], up: 0.04, open: [0.1, -0.9], slide: [0.08, -0.1] }],
    [0.96, { R: [-1.62, 1.95, -0.4], turn: -37, tilt: [-4, -11], up: 0.05, open: [0.1, -0.9] }],
    [1.06, { R: [-1.2, 2.15, 1.0], elbow: [0, 110], turn: -10, tilt: [6, 0] }],
    [1.14, { R: [-0.2, 1.95, 1.78], elbow: [0, 90], turn: 16, tilt: [12, 3], slide: [0, 0.25], open: [0.1, 1], up: -0.06 }],
    [1.32, { R: [0.35, 1.6, 1.65], turn: 24, tilt: [11, 4], open: [0.1, 0.5], slide: [0, 0.22] }],
    [1.7, { R: [-0.3, 1.25, 1.5], turn: 3, tilt: [6, 0], open: [0.1, -0.9], slide: [0, 0.1] }],
    [2.05, { R: [-0.62, 1.4, 0.7], elbow: [0, 115], turn: -10, tilt: [-6, -3], open: [0.1, -0.9], slide: [0, -0.14] }],
    [2.3, { R: [-0.35, 1.25, 1.35], turn: 0, tilt: [4, 0], open: [0.1, -0.9] }],
    [2.9, all],
  ], {
    hit: [[1.1, 1.12]], edge: false, dmg: 6, peak: 0.94, release: 1.04, trail: false, track: 1.5, uses: 'armR', parry: false,
    use: { near: 1.9, far: 6.4, arc: 0.6, w: 1.1, cost: 20, cool: 9, tags: ['chase', 'opener', 'patient'], when: m => m.f.net && m.f.net.free }, next: { trawl: 0.8, drop: 0.6, gather: 0.5 }, link: 2.2,
  });
  // the floats lift it away from you
  K('back', 1.15, [
    [0, all],
    [0.13, { up: -0.28, wide: 0.92, kR: 0.4, tap: 0 }],
    [0.28, { up: 0.08, air: 0.26, cast: 0.16, kR: 0, open: [0.6, 0.6] }],
    [0.5, { up: 0.05, air: 0.3, cast: 0.2, kR: 0 }],
    [0.68, { up: -0.2, air: 0, cast: 0, kR: 0, wide: 1.05 }],
    [1.15, all],
  ], {
    root: [[0, 0], [0.15, 0.03], [0.62, -2.3], [0.76, -2.45]], hit: [[0.4, 0.41]], edge: false, dmg: 0, swing: false, trail: false, peak: 0.02, release: 0.1, track: 0.8, parry: false,
    use: { near: 0, far: 1.7, arc: 3.2, w: 0.5, cost: 8, cool: 6, tags: ['escape'] }, next: { cast: 0.9, trawl: 0.4 }, link: 0.9,
  });
  // knots, tied by feel
  K('mend', 3.5, [
    [0, all],
    [0.5, { up: -0.26, tilt: [14, 0], ...both(0.32, 1.3, 0.92, 100), open: [-0.6, -0.4], wide: 1.06, tap: 0, face: 0 }],
    [1.0, { up: -0.28, tilt: [16, 4], L: [0.12, 1.5, 0.86], R: [-0.38, 1.1, 0.92], open: [-1, 0] }],
    [1.5, { up: -0.26, tilt: [14, -4], L: [0.42, 1.1, 0.92], R: [-0.1, 1.5, 0.84], open: [0, -1] }],
    [2.0, { up: -0.28, tilt: [16, 4], L: [0.12, 1.45, 0.86], R: [-0.42, 1.15, 0.92], open: [-1, 0] }],
    [2.5, { up: -0.2, tilt: [9, 0], ...both(0.5, 1.3, 1.05, 100), open: [-1, -1] }], // and pulls it tight
    [2.75, { up: 0.02, tilt: [-3, 0], ...both(1.05, 1.42, 0.9, 80), open: [-1, -1], draw: 0.2 }],
    [3.5, all],
  ], {
    hit: [[2.6, 2.61]], edge: false, dmg: 0, peak: 0.5, release: 0.6, trail: false, swing: false, hold: 0, track: 0.2,
    use: { near: 2.6, far: 9, arc: 3.2, w: 1.4, cost: 10, cool: 15, tags: ['escape'], score: m => (m.f.hp < m.f.maxHp * 0.62 && !G.player.dead ? 2.2 : 0) },
  });

  // ───── the worst of it
  K('open', 3.1, [
    [0, all],
    [0.13, { up: 0.12, tilt: [-16, 7], ...both(1.25, 1.95, 0.6, 70), open: [1, 1], swing: [-18, 0], tap: 0, face: 0 }],
    [0.5, { up: -0.98, tilt: [8, 9], kL: 0, kR: 0, wide: 1.4, let: 0.35, open: [0.3, 0.3], swing: [10, 8] }],
    [0.72, { up: -0.88, tilt: [5, 5], kL: 0, kR: 0, wide: 1.4, swing: [0, 0] }],
    [2.45, { up: -0.94, tilt: [6, 7], kL: 0, kR: 0, wide: 1.38, let: 0.25 }],
    [3.1, all],
  ], { lands: [[0.5, 0.6, 'gleanerDrop', 0.6]] });
  K('spit', 1.7, [
    [0, { up: -0.88, wide: 1.36, kR: 0, tilt: [4, 5], let: 0.25, tap: 0 }],
    [0.28, { up: -0.56, tilt: [-13, 0], ...both(1.0, 1.55, 1.15, 90), open: [1, 1], swing: [-16, 0], wide: 1.3, face: 1 }],
    [1.02, { up: -0.6, tilt: [-10, 6], ...both(0.75, 1.35, 1.25, 100), open: [1, 1], wide: 1.3, face: 1 }],
    [1.22, { up: -0.72, tilt: [2, 0], ...both(1.0, 1.2, 1.1, 70), open: [0.4, 0.4], face: 0.4 }],
    [1.7, { up: -0.88, wide: 1.36, kR: 0, kL: 0, tilt: [4, 5], let: 0.25 }],
  ]);
  // everyone who had hold of it lets go
  K('die', 3.0, [
    [0, all],
    [0.28, { up: 0.12, tilt: [-8, -5], ...both(1.05, 2.3, 0.75, 70), open: [1, 1], swing: [-10, 0], face: 1, tap: 0 }],
    [0.78, { up: 0.08, tilt: [-3, 5], ...both(0.85, 2.0, 1.0, 90), open: [0.5, 0.5], let: 0.6, face: 1 }],
    [1.0, { up: -0.06, tilt: [0, 9], let: 1, kL: 0.6, kR: 0.6, face: 0.6 }],
    [1.56, { up: -1.72, tilt: [5, 17], let: 1, face: 0, open: [0.2, 0.2], swing: [0, 0] }],
    [1.72, { up: -1.66, tilt: [4, 15], let: 1 }],
    [1.95, { up: -1.76, tilt: [4, 16], let: 1, kL: 0, kR: 0 }],
    [3.0, { up: -1.8, tilt: [3, 15], let: 1, kL: 0, kR: 0, open: [0.2, 0.2], face: 0 }],
  ], { dead: true, lands: [[1.52, 1.4, 'gleanerDrop']] });
}
