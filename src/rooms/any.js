// ───────────────────────── rooms any region can use, made only from what its kit offers by role ─────────────────────────
Rooms.add('any.glade', {
  region: '*',
  kind: 'fight',
  r: [10, 13],
  exits: [0, 3],
  build(c) {
    c.landmark(null, c.rnd(-2.5, 2.5), c.r * 0.35);
    c.cluster(c.r * 0.45, -c.r * 0.25, { mid: c.kit('mid') });
    c.foes();
  },
});
Rooms.add('any.nook', {
  region: '*',
  kind: 'end',
  r: [5, 6],
  exits: [0, 0],
  wayLen: [5, 10],
  build(c) {
    c.landmark(c.kit('lamp'), 0, c.r * 0.4);
  },
});
Rooms.add('any.start', {
  region: '*',
  kind: 'gate',
  anchor: true,
  r: 6,
  exits: [1, 1],
  dress: { gate: false, lamp: false },
  build() {},
});
