// ───────────────────────── a place to try floors above floors in. Nothing leads here: World.jump('test.levels') in the console ─────────────────────────
Rooms.add('test.levels', {
  region: 'parish',
  kind: 'test',
  name: 'The Try-Works',
  r: 22,
  weight: 0,
  exits: [0, 1],
  outline: 'round',
  dress: { mid: 0, bank: 0, edge: 0 },
  build(c) {
    const k = this.of || 'plank';
    // a bridge over the room, a stair up to it and a landing at each end
    c.slab(-13, 2, [2.6, 2.6], 6, { kind: k, rail: true });
    c.slab(13, 2, [2.6, 2.6], 6, { kind: k, rail: true });
    c.deck([[-10.4, 2, 6, 1.3], [-4, 3, 6.4, 1.3], [4, 3, 6.4, 1.3], [10.4, 2, 6, 1.3]], { kind: k, name: 'bridge', rail: 0.6 });
    c.stairs([-13, -9.5, 0], [-13, -0.6, 6], 1.2, { kind: k });
    // a second storey over the first, without any rail
    c.stairs([13, 4.6, 6], [13, 13.4, 12], 1.1, { kind: k });
    c.slab(13, 15.4, [2.2, 2], 12, { kind: k });
    c.deck([[10.8, 15.4, 12, 0.9], [-8, 15.4, 12, 0.9]], { kind: k, name: 'high', rail: false });
    c.slab(-10, 15.4, 2.2, 12, { kind: k });
    // a rotten way between the two storeys
    c.slab(-21, -8, 1.8, 9, { kind: k });
    c.deck([[-19.4, -8, 9, 1.1], [-4.6, -8, 9, 1.1]], { kind: k, name: 'rotten', frail: true, posts: false, rail: 0.7 });
    c.slab(-3, -8, 1.8, 9, { kind: k });
    // a floor with a hole in it, low enough to be climbed to from a crate's height
    c.slab(2, -10, 4, 3, { kind: k, hole: [2, -10, 1.3] });
    c.stairs([2, -20, 0], [2, -14, 3], 1, { kind: k });
    // a ladder to the first storey, one that has to be kicked down, a lift, and a ring to swing from
    c.ladder(-16.2, 2, PI / 2, 0, 6, { kind: k });
    c.ladder(13, -1.2, 0, 0, 6, { kind: k, up: false });
    c.lift(-10, 19.2, 0, 12, { kind: k, w: 1.2 });
    c.slab(-20, 15.4, 1.7, 12, { kind: k });
    c.swing(-15.2, 15.4, 16, [-12.4, 15.4, 12], [-18.8, 15.4, 12]);
    // a tower, a winding stair and staging
    c.tower(-2, -17, 3.6, 0, 2, { kind: k, doors: [[0, 0], [1, PI / 2], [1, 0]], ruin: 0.3 });
    c.spiral(20, -3, 1.6, 0, 6, { kind: k, from: PI, to: 0 });
    c.slab(20, 0.2, [1.5, 1.5], 6, { kind: k, rail: 0.6 });
    c.scaffold(9, -18, 2.4, 1.1, 0, 2, { yaw: 0.2 });
    // shelves of land: 3 m sheer, with a ramp
    c.ledge(3, 15, -11, 4, 4);
    c.ramp(6, -15.5, 0, 12, -14, 3, 1.6);
    c.ladder(15, -6.2, PI, 0, 3, { kind: k }); // it leans
  },
});
