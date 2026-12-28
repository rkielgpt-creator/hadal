// ───────────────────────── the Wether: its dials and moves ─────────────────────────
// Sculpted standing: feet at 0, 2.7 m at the back, its head at 3.2, looking along +z. All angles: + is down, or forward
const WTH = new Dials({
  y: 1, // of its back
  z: 1,
  pitch: [1, 'deg'], // + forehand down
  roll: [1, 'deg'],
  neck: [3, 'deg'], // at its foot, in its middle, the head
  turn: [2, 'deg'], // neck, head
  ears: [2, 'deg'], // back, down
  jaw: 1,
  wool: 1, // how far up it stands
  shake: 1,
  splay: 1, // fore feet, apart and ahead: the only way it can reach the ground with its mouth
  fore: 2, // both fore feet: up, ahead
  hind: 2, // both hind feet: up, back
  paw: 2, // the right fore foot: up, ahead
  tail: [1, 'deg'],
});
const WTH_ALL = { y: 0, z: 0, pitch: 0, roll: 0, neck: [4, -4, 10], turn: [0, 0], ears: [0, 14], jaw: 0, wool: 1, shake: 0, splay: 0, fore: [0, 0], hind: [0, 0], paw: [0, 0], tail: 0 };
const WTH_EASE = WTH.pose(WTH_ALL),
  // down on its spread fore legs, like nothing that ever stood in a field
  WTH_GRAZE = WTH.pose({ ...WTH_ALL, y: -0.72, pitch: 31, neck: [62, 38, 12], ears: [10, 24], splay: 1, wool: 0.9 }),
  WTH_LOOK = WTH.pose({ ...WTH_ALL, neck: [-10, -14, 12], ears: [-12, 0], wool: 1.1 }),
  // and when it has been wronged
  WTH_ON = WTH.pose({ ...WTH_ALL, y: -0.12, pitch: 8, neck: [34, 26, 26], ears: [40, 10], wool: 1.45 }),
  WTH_MOVES = {};
{
  const all = { ...WTH_ALL, y: -0.12, pitch: 8, neck: [34, 26, 26], ears: [40, 10], wool: 1.45 }, up = { ...WTH_ALL, neck: [-14, -16, 6], ears: [-10, 0] },
    K = (n, d, keys, o) => (WTH_MOVES[n] = WTH.clip(n, d, WTH_ON, keys, o)), off = { hold: 0, swing: false, edge: false, trail: false };
  // One blow it will forgive: it goes back three steps, and looks at you
  K('flinch', 1.6, [[0, { ...WTH_ALL }], [0.12, { ...WTH_ALL, y: -0.2, pitch: -10, neck: [-24, -20, 24], ears: [40, 0], fore: [0.3, -0.2], wool: 1.5 }], [0.5, { ...WTH_ALL, y: -0.1, neck: [-16, -14, 14], ears: [30, 4], wool: 1.3 }], [1.6, up]], { root: [[0, 0], [0.12, -0.3], [0.7, -2.2], [1.6, -2.4]] });
  // The second it does not. The bell cracks. One after another the lights in its wool go out
  K('notice', 3.4, [
    [0, { ...WTH_ALL, neck: [-20, -16, 20], ears: [30, 0], wool: 1.3 }],
    [0.5, { ...WTH_ALL, neck: [-24, -22, 0], ears: [-10, 0], wool: 1.1 }],
    [1.3, { ...WTH_ALL, neck: [-18, -16, 6], ears: [0, 0], shake: 0.4, wool: 1.2 }],
    [2.2, { ...all, neck: [10, 14, 18], ears: [30, 6] }],
    [2.6, { ...all, paw: [0.42, 0.1] }],
    [2.75, { ...all, paw: [0, -0.25] }],
    [3.4, all],
  ], { quenches: [0.3, 2.0], cracks: 0.12 });
  K('hit', 0.45, [[0, all], [0.08, { ...all, pitch: -6, roll: 8, neck: [10, 8, 20], ears: [50, 10], wool: 1.7 }], [0.45, all]], {});
  // its head goes down, it scrapes the ground twice, and it comes
  K('charge', 3.2, [
    [0, all],
    [0.3, { ...all, paw: [0.45, 0.15], neck: [40, 32, 22] }],
    [0.45, { ...all, paw: [0, -0.3], neck: [42, 34, 22] }],
    [0.7, { ...all, paw: [0.48, 0.15], neck: [46, 36, 20] }],
    [0.88, { ...all, y: -0.24, paw: [0, -0.35], neck: [50, 40, 16], pitch: 12 }],
    [1.2, { ...all, y: -0.2, neck: [54, 40, 6], pitch: 14, wool: 0.8 }],
    [2.1, { ...all, y: -0.16, neck: [52, 38, 4], pitch: 12, wool: 0.7 }],
    [2.4, { ...all, neck: [16, 4, 10], pitch: -6, wool: 1.6 }],
    [3.2, all],
  ], { root: [[0, 0], [0.88, -0.25], [1.1, 0.4], [2.1, 9.4], [2.6, 11.2], [3.2, 11.4]], reach: 1.1, least: 0.45, most: 1.25, stop: -9, hit: [[1.12, 2.2]], dmg: 21, kind: 'heavy', parry: true, horns: true, scrapes: [0.42, 0.86], peak: 0.86, release: 1.04, track: 1.5, hold: 0.3, swing: 'wetherLunge', met: 'metWood', shoves: 7,
    use: { near: 3, far: 13, arc: 0.7, w: 1.4, cost: 22, cool: 5, tags: ['opener', 'chase', 'punish'] }, next: { kick: 0.5 }, link: 2.7 });
  // and somebody stands there, and does not run. It has been at an edge before
  K('balk', 2.1, [
    [0, { ...all, y: -0.1, neck: [50, 38, 6], pitch: 12 }],
    [0.16, { ...all, y: -0.34, pitch: -16, neck: [6, -4, 30], fore: [0, 0.6], splay: 0.5, hind: [0, -0.5], ears: [-10, 0], wool: 2 }],
    [0.42, { ...all, y: -0.3, pitch: -18, neck: [-16, -18, 26], fore: [0, 0.7], splay: 0.6, hind: [0, -0.55], ears: [-14, 0], wool: 1.7 }],
    [0.9, { ...up, y: -0.08, pitch: -4, neck: [-12, -12, 14], shake: 0.12, jaw: 0.35 }],
    [1.5, { ...up, neck: [6, 4, 20], ears: [-6, 6], wool: 1.2 }],
    [2.1, { ...all, neck: [14, 10, 24], ears: [10, 10], wool: 1.2 }],
  ], { ...off, root: [[0, 0], [0.18, 0.8], [0.45, 1.25], [2.1, 1.3]], hit: [[0.01, 0.02]], dmg: 0, peak: 0.004, release: 0.006, track: 0, stop: 1.1, use: { near: 0, far: 0, arc: 0, w: 0, cost: 0, cool: 0, tags: [] } });
  // up, and down with both
  K('rear', 2.5, [
    [0, all],
    [0.5, { ...all, y: 0.1, pitch: -34, neck: [10, 0, 20], fore: [0.9, 0.35] }],
    [0.85, { ...all, y: 0.24, pitch: -50, neck: [20, 6, 24], fore: [1.5, 0.6], wool: 1.7 }],
    [1.08, { ...all, y: -0.26, pitch: 16, neck: [40, 26, 10], fore: [0, 0.55] }],
    [1.4, { ...all, y: -0.2, pitch: 12, fore: [0, 0.4] }],
    [2.5, all],
  ], { ...off, root: [[0, 0], [0.85, 0.3], [1.08, 1.4], [2.5, 1.5]], reach: 1.5, hit: [[1.06, 1.08]], dmg: 17, stamps: 1.07, peak: 0.82, release: 0.92, track: 1.4, hold: 0.35,
    use: { near: 0, far: 4, arc: 0.7, w: 0.85, cost: 18, cool: 4, tags: ['opener', 'punish', 'answer'] }, next: { gore: 0.5 }, link: 1.6 });
  // sideways, with the horn
  K('gore', 1.6, [
    [0, all],
    [0.35, { ...all, y: -0.4, pitch: 20, turn: [-46, -20], neck: [56, 40, 10], roll: -6 }],
    [0.52, { ...all, y: -0.5, pitch: 24, turn: [-54, -26], neck: [62, 44, 6], roll: -8 }],
    [0.72, { ...all, y: -0.42, pitch: 20, turn: [50, 26], neck: [52, 32, 14], roll: 8 }],
    [0.92, { ...all, y: -0.2, pitch: 8, turn: [54, 24], neck: [22, 8, 24], roll: 6 }],
    [1.6, all],
  ], { root: [[0, 0], [0.52, -0.1], [0.74, 1.1], [1.6, 1.2]], reach: 1.5, hit: [[0.54, 0.78]], dmg: 13, kind: 'light', parry: true, horns: true, peak: 0.5, release: 0.54, track: 1.6, hold: 0.25, swing: 'wetherToss', met: 'metWood',
    use: { near: 0, far: 3.4, arc: 0.8, w: 1.2, cost: 12, cool: 2, tags: ['opener', 'answer'] }, next: { gore: 0.3, rear: 0.3 }, link: 1.05 });
  // whoever stands behind it
  K('kick', 1.5, [
    [0, all],
    [0.28, { ...all, pitch: 14, neck: [20, 20, 30], turn: [30, 40], y: -0.1 }],
    [0.42, { ...all, pitch: 30, y: 0.0, hind: [0.85, -0.2], neck: [30, 24, 20] }],
    [0.56, { ...all, pitch: 36, y: 0.02, hind: [1.25, 1.25], neck: [34, 26, 16] }],
    [0.75, { ...all, pitch: 24, hind: [0.7, 0.5] }],
    [1.5, all],
  ], { ...off, hit: [[0.5, 0.56]], dmg: 16, kicks: 0.52, peak: 0.36, release: 0.4, track: 0, hold: 0.2,
    use: { near: 0, far: 3.2, arc: 3.2, w: 1.6, cost: 10, cool: 3, tags: ['answer', 'opener'], when: m => m.f.behind() } });
  // clean over you
  K('bound', 2.4, [
    [0, all],
    [0.4, { ...all, y: -0.6, pitch: -4, neck: [26, 24, 26] }],
    [0.62, { ...all, y: -0.72, pitch: -10, neck: [20, 20, 26], wool: 0.8 }],
    [0.82, { ...all, y: 0.5, pitch: -26, fore: [0.9, 0.5], hind: [0.3, 0.7], neck: [0, 0, 16], wool: 0.5 }],
    [1.15, { ...all, y: 1.5, pitch: 0, fore: [1.6, 0.3], hind: [1.5, 0.4], neck: [6, 4, 16], wool: 0.6 }],
    [1.45, { ...all, y: 0.3, pitch: 22, fore: [0.3, 0.6], hind: [1.0, 0.2], neck: [20, 10, 12], wool: 1.8 }],
    [1.6, { ...all, y: -0.5, pitch: 14, neck: [40, 26, 10] }],
    [2.4, all],
  ], { ...off, root: [[0, 0], [0.62, -0.2], [0.82, 0.8], [1.5, 6.4], [2.4, 6.8]], reach: -1.6, least: 0.7, most: 1.4, stop: -9, hit: [[1.48, 1.5]], dmg: 15, lands4: 1.49, peak: 0.6, release: 0.74, track: 1.3, hold: 0.25,
    use: { near: 2.4, far: 7, arc: 0.6, w: 0.9, cost: 20, cool: 8, tags: ['chase', 'opener', 'escape'] }, next: { kick: 1 }, link: 1.75 });
  // It calls them. They are still coming after it, all four hundred, and they are not looking where they go
  K('flock', 3.6, [
    [0, all],
    [0.5, { ...up, neck: [-26, -22, 0], shake: 0.6, jaw: 0.6 }],
    [1.0, { ...up, neck: [-30, -26, -6], shake: 1, jaw: 1 }],
    [1.7, { ...up, neck: [-26, -22, 0], shake: 0.7, jaw: 0.6 }],
    [2.4, { ...all, paw: [0.4, 0.1] }],
    [2.55, { ...all, paw: [0, -0.2] }],
    [3.6, all],
  ], { ...off, hit: [[2.9, 2.91]], dmg: 5, runs: 1.0, rings: [0.5, 0.95, 1.4], peak: 0.9, release: 1, track: 0.6, hold: 0.1,
    use: { near: 2, far: 16, arc: 3.2, w: 1.2, cost: 22, cool: 11, tags: ['patient', 'opener', 'chase'], score: m => (Place.brink() ? 2.2 : 1) } });
  // into the white. Where is the bell?
  K('fade', 3.0, [
    [0, all],
    [0.5, { ...up, turn: [30, 20] }],
    [3.0, all],
  ], { ...off, hit: [[2.7, 2.71]], dmg: 0, fades: [0.2, 2.4], peak: 0.1, release: 0.2, track: 0, armour: true, use: { near: 0, far: 16, arc: 3.2, w: 0.9, cost: 6, cool: 12, tags: ['escape', 'patient'] }, next: { charge: 1.5, flock: 0.4 }, link: 2.8 });
  // what is caught in its wool flies out of it, and goes on burning where it falls
  K('shed', 2.4, [
    [0, all],
    [0.4, { ...all, pitch: 0, neck: [20, 10, 20], shake: 0.3 }],
    [0.6, { ...all, pitch: 0, neck: [16, 8, 20], shake: 1, wool: 1.9 }],
    [1.3, { ...all, pitch: 0, neck: [18, 8, 20], shake: 1, wool: 1.9 }],
    [2.4, all],
  ], { ...off, hit: [[1.0, 1.01]], dmg: 9, sheds: [0.62, 0.8, 0.98, 1.16], peak: 0.5, release: 0.6, track: 0.3, hold: 0.2, use: { near: 0, far: 8, arc: 3.2, w: 0.9, cost: 16, cool: 9, tags: ['answer', 'patient', 'opener'] } });
  K('open', 3.2, [
    [0, all],
    [0.3, { ...all, y: -0.7, pitch: 24, neck: [50, 40, 20], fore: [0, -0.3], roll: 6, wool: 0.6 }],
    [0.7, { ...all, y: -1.32, pitch: 20, neck: [60, 48, 14], fore: [0, -0.7], hind: [0, 0.3], roll: 4, wool: 0.4 }],
    [2.5, { ...all, y: -1.28, pitch: 20, neck: [56, 46, 18], fore: [0, -0.7], hind: [0, 0.3], roll: 2, wool: 0.5 }],
    [3.2, { ...all, y: -0.3 }],
  ], {});
  K('spit', 1.6, [[0, { ...all, y: -1.3, pitch: 20, neck: [56, 46, 18], fore: [0, -0.7] }], [0.3, { ...all, y: -1.2, pitch: 6, neck: [-10, -20, 30], fore: [0, -0.7], wool: 1.6, jaw: 1 }], [1.6, { ...all, y: -1.34, pitch: 22, neck: [58, 48, 14], fore: [0, -0.7], wool: 0.4 }]], {});
  K('die', 3.2, [
    [0, { ...all, neck: [-20, -20, 10], jaw: 0.8, wool: 1.6 }],
    [0.6, { ...all, y: -0.9, pitch: 18, neck: [30, 30, 30], fore: [0, -0.6], roll: 6, wool: 0.7 }],
    [1.3, { ...all, y: -1.7, pitch: 4, neck: [66, 40, 20], fore: [0, -0.5], hind: [0, -0.4], roll: 18, wool: 0.3 }],
    [3.2, { ...all, y: -1.86, pitch: 2, neck: [78, 30, 20], fore: [0, -0.4], hind: [0, -0.4], roll: 26, wool: 0.1 }],
  ], {});
  // ───── when nothing is wrong
  K('gaze', 2.0, [[0, { ...WTH_ALL }], [0.4, up], [2.0, up]], { rings1: 0.5 });
  K('scrape', 2.6, [
    [0, { ...WTH_ALL, neck: [30, 20, 20] }],
    [0.5, { ...WTH_ALL, neck: [40, 26, 20], paw: [0.4, 0.35], ears: [-10, 0] }],
    [0.72, { ...WTH_ALL, neck: [40, 26, 20], paw: [0, -0.2] }],
    [1.1, { ...WTH_ALL, neck: [42, 26, 20], paw: [0.42, 0.35] }],
    [1.32, { ...WTH_ALL, neck: [42, 26, 20], paw: [0, -0.2] }],
    [1.7, { ...WTH_ALL, neck: [44, 28, 20], paw: [0.42, 0.35] }],
    [1.92, { ...WTH_ALL, neck: [44, 28, 20], paw: [0, -0.2] }],
    [2.6, { ...WTH_ALL, neck: [30, 14, 20] }],
  ], { scrapes: [0.7, 1.3, 1.9], digs: 1.9 });
  // it lowers its great head, and waits
  K('bows', 3.4, [[0, { ...WTH_ALL }], [0.8, { ...WTH_ALL, y: -0.5, pitch: 18, splay: 0.7, neck: [44, 14, -6], ears: [16, 20], wool: 1.2 }], [2.6, { ...WTH_ALL, y: -0.5, pitch: 18, splay: 0.7, neck: [46, 12, -4], ears: [18, 22], wool: 1.3 }], [3.4, { ...WTH_ALL }]], {});
}
