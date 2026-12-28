// ───────────────────────── the Drowned Parish: its streets ─────────────────────────
// Houses shoulder to shoulder, then a gap with the dark in it, then houses. Something always crosses overhead
Rooms.add('parish.street', {
  region: 'parish',
  kind: 'way',
  weight: 3,
  len: [18, 26],
  w: [2.2, 2.7],
  bend: [0.15, 0.6],
  dress: { wall: 0.4, bank: 0.7, over: 1, lamp: true },
  build(c) {
    const L = c.len;
    for (const s of [-1, 1]) {
      let t = c.rnd(2.5, 5);
      while (t < L - 5) {
        if (c.chance(0.2)) {
          t += c.rnd(3, 5);
          continue;
        }
        const m = c.pick(['par_house', 'par_house', 'par_ogives', 'par_ogives', 'par_stern']),
          w = m === 'par_house' ? 8 : m === 'par_ogives' ? 5 : 6.2,
          off = m === 'par_house' ? 6.1 : m === 'par_ogives' ? 4.4 : 4.9,
          p = c.at(t + w / 2, s * (off + c.rnd(0, 0.5)));
        if (t + w > L - 2) break;
        c.place(m, p.x, p.z, { yaw: p.yaw - (s * PI) / 2 + c.rnd(-0.08, 0.08), s: c.rnd(0.94, 1.06), sink: c.rnd(0.02, 0.14), role: 'wall' });
        t += w * c.rnd(0.92, 1.05);
      }
    }
  },
});
// A plank road over black water, oars for posts. You can see where you are going and it can see you
Rooms.add('parish.causeway', {
  region: 'parish',
  kind: 'way',
  weight: 1,
  len: [16, 24],
  w: [1.9, 2.2],
  bend: [0.05, 0.35],
  dress: { wall: 0, bank: 0.25, over: 0, lamp: true, grow: 0.6, edge: 0.3 },
  build(c) {
    c.open(0, 3);
    for (let t = 2; t < c.len - 1.5; t += 2.6)
      for (const s of [-1, 1]) {
        if (c.chance(0.16)) continue;
        const p = c.at(t + s * 0.4, s * (c.w + 0.35));
        c.place('par_oar', p.x, p.z, { yaw: p.yaw + c.rnd(-0.5, 0.5), lean: c.rnd(-0.07, 0.07), roll: c.rnd(-0.07, 0.07), s: c.rnd(0.9, 1.1) });
      }
    const p = c.at(c.len * c.rnd(0.35, 0.65), c.pick([-1, 1]) * c.rnd(7, 10));
    c.place('par_ribs', p.x, p.z, { yaw: c.rnd(TAU), s: 1.5, sink: 0.5 });
  },
});
