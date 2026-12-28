// A ribcage stripped by the tide. The intact ribs alternate sides, a stump
// opposite each one. Their feet follow the bank even round a bend.
Rooms.add('shoal.arcade', {
  region: 'shoal',
  kind: 'way',
  len: [18, 30],
  w: [2.2, 2.8],
  bend: [0.1, 0.7],
  dress: { wall: 0.25, bank: 0.36, grow: 0.25, lamp: false },
  build(c) {
    let side = c.pick([-1, 1]);
    const spans = clamp(round((c.len - 10) / 4.8), 2, 6);
    for (let i = 0; i < spans; i++) {
      const t = lerp(6, c.len - 3.6, i / (spans - 1)),
        rise = sin((i * PI) / (spans - 1)),
        half = c.w + 1.35 + rise * 0.45,
        s = half / 9.8;
      for (const hand of [side, -side]) {
        const p = c.at(t, hand * half);
        c.place(hand === side ? c.pick(['ribA', 'ribB']) : 'ribC', p.x, p.z, {
          s,
          foot: 1.25,
          yaw: p.yaw + (hand < 0 ? PI : 0),
          lean: c.rnd(-0.055, 0.055),
          sink: 0.25,
          solid: [[0.7, 0, 1.4]],
        });
      }
      const q = c.at(t - 0.65, side * (c.w + 0.48));
      c.place(i % 2 ? 'tubes' : 'anemone', q.x, q.z, { s: 1.3, yaw: q.yaw, solid: false });
      side = -side;
    }
  },
});

// The line of lights marks the old low-water crossing. Only one statue
// still faces the road. The others watch for the return of the fleet.
Rooms.add('shoal.vigil', {
  region: 'shoal',
  kind: 'way',
  len: [16, 28],
  w: [2, 2.5],
  bend: [0.3, 1],
  dress: { wall: 0, bank: 0.18, grow: 0, lamp: false },
  build(c) {
    c.open();
    const side = c.pick([-1, 1]),
      count = clamp(round(c.len / 7), 2, 5),
      keeper = c.int(0, count - 1);
    for (let i = 0; i < count; i++) {
      const t = lerp(6.5, c.len - 3.5, i / (count - 1)),
        p = c.at(t, side * (c.w + 0.82)),
        q = c.at(t + 0.5, -side * (c.w + 0.32));
      c.place('saint', p.x, p.z, { s: i === keeper ? 1.18 : 0.95, yaw: p.yaw + (i === keeper ? -side : side) * PI * 0.5, sink: 0.05 });
      c.place('candles', q.x, q.z, { yaw: q.yaw, s: c.rnd(1, 1.3), solid: false });
      if (i === keeper) {
        const a = c.at(t, -side * (c.w + 1.65));
        c.place('anchor', a.x, a.z, { s: 0.86, yaw: a.yaw - side * 0.35, roll: side * 0.38, sink: 0.18 });
      }
    }
  },
});
