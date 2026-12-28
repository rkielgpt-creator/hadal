// ───────────────────────── the Long Kelp: ways worth walking ─────────────────────────
// ── leaves let down right across: you go through not knowing
Rooms.add('kelp.veil', {
  region: 'kelp',
  kind: 'way',
  len: [16, 26],
  w: [1.9, 2.4],
  bend: [0.35, 0.8],
  weight: 1.2,
  build(c) {
    for (let t = 7; t < c.len - 5; t += c.rnd(4.4, 6.2)) {
      const q = c.at(t, c.rnd(-0.5, 0.5));
      c.place('kel_curtain', q.x, q.z, { yaw: q.yaw + c.rnd(-0.2, 0.2), s: c.rnd(0.94, 1.05), solid: false });
    }
  },
});
// ── over a fallen one, black water either side
Rooms.add('kelp.plank', {
  region: 'kelp',
  kind: 'way',
  len: [18, 26],
  w: [1.7, 2],
  bend: [0, 0.2],
  weight: 0.8,
  dress: { bank: 0.2, wall: 0.35, edge: 0.3 },
  build(c) {
    c.open();
    for (const s of [-1, 1])
      for (let t = 4; t < c.len - 4; t += 6.4) {
        const q = c.at(t, s * 2.3);
        c.place('kel_log', q.x, q.z, { yaw: q.yaw + PI / 2 + c.rnd(-0.05, 0.05), s: 0.92, sink: 0.25 });
      }
    const m = c.at(c.len * 0.5, -3.6);
    Kelp.dead(c, m.x, m.z, 1.2, { yaw: m.yaw - PI / 2 });
  },
});
// ── roots arched low overhead, one after another
Rooms.add('kelp.throat', {
  region: 'kelp',
  kind: 'way',
  len: [15, 22],
  w: [2, 2.4],
  bend: [0.4, 0.9],
  weight: 0.9,
  dress: { lamp: false },
  build(c) {
    for (let t = 4; t < c.len - 3; t += c.rnd(4.2, 5.4)) {
      const q = c.at(t, 0);
      c.place('kel_gate', q.x, q.z, { yaw: q.yaw, s: c.rnd(0.86, 1), flames: false });
      for (const s of [-1, 1]) {
        const w = c.at(t + 2, s * 4.1);
        if (c.chance(0.7)) c.place('kel_rootwall', w.x, w.z, { yaw: w.yaw - (s * PI) / 2, s: c.rnd(0.9, 1.2) });
      }
    }
    const l = c.at(c.len * 0.5, 0.4);
    Kelp.lamp(c, l.x, l.z, 2.9);
  },
});
