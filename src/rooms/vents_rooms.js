// ───────────────────────── the Foundry: rooms the road can choose from ─────────────────────────
// ── cover: moulds in rows, taller than you are. The clay picks up every word
Rooms.add('vents.moulds', {
  region: 'vents',
  kind: 'fight',
  name: 'The Casting Hall',
  r: [12.5, 15],
  outline: 'oval',
  exits: [1, 3],
  foes: [3, 5],
  build(c) {
    const R = c.r, side = c.chance(0.5) ? 1 : -1;
    for (let r = 0; r < 3; r++)
      for (let i = -1; i <= 1; i++) {
        if ((i + 1 + r * 2) % 3 === 0) continue;
        const x = i * 4.6 + (r & 1 ? 1.2 : -1), z = -R * 0.4 + r * 3.9;
        if (c.inWay(x, z, 0.9) || hypot(x, z) > R * 0.74) continue;
        c.place('ven_mould', x, z, { yaw: c.rnd(TAU), s: c.rnd(0.86, 1.12) });
      }
    c.landmark('ven_furnace', side * 2.4, R * 0.62, { yaw: PI + side * 0.3 });
    c.sound('ventsBellows', side * 2.4, 1, R * 0.62);
    Vents.bench(c, -side * R * 0.46, R * 0.34, side * 1.1);
    c.sign('vents.moulds', -side * R * 0.3, R * 0.5, PI);
    c.scatter('ven_clinker', 8, 0, -1, R * 0.7, { solid: false });
    c.foes(0, -1, R * 0.62);
  },
});

// ── height: the tip. The way up is behind you, and the short way down is over the edge
Rooms.add('vents.tip', {
  region: 'vents',
  kind: 'fight',
  name: 'The Tip',
  r: [12.5, 14.5],
  exits: [1, 3],
  foes: [3, 5],
  build(c) {
    const R = c.r, s = c.chance(0.5) ? 1 : -1, h = 1.75;
    c.ledge(h, s * R * 0.46, R * 0.08, R * 0.36, R * 0.46, 0);
    c.ramp(s * R * 0.5, -R * 0.86, 0, s * R * 0.5, -R * 0.3, h, 1.9);
    c.landmark('ven_crane', s * R * 0.62, R * 0.26, { yaw: -s * 1.4 });
    c.place('ven_tub', s * R * 0.42, -R * 0.05, { yaw: s * 1.35 });
    // what has gone over the edge
    for (let i = 0; i < 3; i++) c.place('ven_slag', s * R * 0.02, -R * 0.12 + i * R * 0.21, { yaw: c.rnd(TAU), s: c.rnd(0.65, 1) });
    c.cluster(-s * R * 0.56, R * 0.12, { big: 'ven_smokerb', mid: 'ven_slag', small: 'ven_crag' });
    c.sign('vents.round', -s * R * 0.24, R * 0.42, PI);
    c.foe('chorister', s * R * 0.42, -R * 0.2, { drawn: true });
    c.foes(-s * R * 0.2, R * 0.1, R * 0.5);
  },
});

// ── the channels: metal still running from the tap to the pits. It cuts the floor in three, with a gap in each cut
Rooms.add('vents.runners', {
  region: 'vents',
  kind: 'fight',
  name: 'The Runners',
  r: [13, 15.5],
  outline: 'long',
  exits: [1, 2],
  foes: [3, 5],
  level: [0.16, 1.2],
  build(c) {
    const R = c.r, q = c.chance(0.5) ? 1 : -1;
    c.landmark('ven_furnace', q * R * 0.34, R * 0.56, { yaw: PI - q * 0.5, s: 1.1 });
    for (const s of [-1, 1]) {
      const x = s * R * 0.2, gap = s * q > 0 ? -R * 0.22 : R * 0.12;
      Vents.runnel(c, x, -R * 0.62, x, gap - 1.7);
      Vents.runnel(c, x, gap + 1.7, x, R * 0.36);
    }
    c.place('ven_ladle', -q * R * 0.34, R * 0.46, { yaw: q * 0.7 });
    c.place('ven_crucibles', -q * R * 0.36, -R * 0.2, { yaw: 1 });
    c.place('ven_lamp', q * R * 0.36, -R * 0.3, {});
    c.sign('vents.mix', -q * R * 0.32, R * 0.24, PI);
    c.foes(0, R * 0.1, R * 0.5);
  },
});

// ── ambush: a wood of chimneys, and smoke low enough to hide in
Rooms.add('vents.chimneys', {
  region: 'vents',
  kind: 'fight',
  name: 'Among the Smokers',
  r: [11.5, 14],
  exits: [1, 3],
  foes: [3, 5],
  dress: { lamp: false, grow: 1.2 },
  look: { mist: [0.6, 2.3, 0.36], soot: 1.2 },
  build(c) {
    const R = c.r, a0 = c.rnd(TAU);
    for (let i = 0; i < 6; i++) {
      const a = a0 + i * 2.4, d = R * (0.26 + 0.085 * i), x = sin(a) * d, z = cos(a) * d;
      if (c.inWay(x, z, 1.1)) continue;
      c.place(i % 3 ? 'ven_smokerb' : 'ven_smoker', x, z, { yaw: c.rnd(TAU), s: c.rnd(0.72, 1) });
      Vents.worms(c, x + sin(a + 1) * 1.7, z + cos(a + 1) * 1.7, 3, 0.7);
    }
    c.focus(0, R * 0.2);
    c.sound('ventsChimney', 0, 5, R * 0.4);
    c.foe('chorister', c.rnd(-2, 2), R * 0.55, { sleep: true, trig: 8 });
    c.foes(0, 1, R * 0.62);
  },
});

// ── a wide, bare floor under one hook. The one who waits here wants room to swing
Rooms.add('vents.hook', {
  region: 'vents',
  kind: 'fight',
  name: 'Help Wanted',
  r: [12, 13.5],
  outline: 'round',
  exits: [1, 2],
  weight: 0.7,
  foes: [3, 5],
  dress: { bank: 0.4, floor: 0.2, hang: 0, lamp: false },
  build(c) {
    const R = c.r, q = Vents.aside(c, 0.8);
    c.clear(0, 0, R * 0.72);
    c.paveRing(0, 0, 0, R * 0.5);
    c.place('ven_hook', 0, R * 0.1, { y: 2.9, s: 2.1, air: true, solid: false });
    c.landmark('ven_crane', sin(q) * R * 0.84, cos(q) * R * 0.84, { yaw: q + PI, s: 1.2 });
    c.sign('vents.wanted', sin(q) * R * 0.62, cos(q) * R * 0.62, q + PI);
    for (const a of [q + 1.9, q - 1.9]) if (c.clearOf(a, 0.4)) c.place('ven_brokenbell', sin(a) * R * 0.82, cos(a) * R * 0.82, { yaw: a });
    c.foe('hollow', 0, R * 0.34, { duel: true });
  },
});

// ── the weighbridge. Everything that leaves is weighed, less the coat
Rooms.add('vents.weighbridge', {
  region: 'vents',
  kind: 'quiet',
  name: 'The Weighbridge',
  r: [10, 12],
  exits: [1, 2],
  once: true,
  weight: 1.7,
  build(c) {
    const R = c.r, q = c.chance(0.5) ? 1 : -1;
    c.landmark('ven_scale', 0, R * 0.26, { yaw: PI, s: 1.12 });
    c.sign('vents.weigh', -1.9, R * 0.16, PI);
    c.sign('vents.needle', 0, R * 0.16, 0);
    c.place('ven_tub', q * 4.4, R * 0.04, { yaw: q * 0.3 });
    c.place('ven_tub', q * 4.9, R * 0.4, { yaw: q * 0.2 });
    c.place('ven_crucibles', -q * 4.6, R * 0.36, { yaw: 2 });
    c.sign('vents.pike', -q * 3.9, -R * 0.02, 1);
    c.place('ven_lamp', -q * 3.2, R * 0.3, {});
    Vents.worms(c, -q * R * 0.6, -R * 0.2, 5, 1.2);
    if (c.rest) c.beacon(q * R * 0.38, -R * 0.36, 0.6);
  },
});

// ── the tuning room: bells low enough to read, waiting for a patch of sea
Rooms.add('vents.names', {
  region: 'vents',
  kind: 'quiet',
  name: 'The Tuning Room',
  r: [10.5, 12.5],
  exits: [1, 2],
  once: true,
  weight: 1.5,
  dress: { hang: 0.3 },
  build(c) {
    const R = c.r, L = ['vents.agnes', 'vents.spoons', 'vents.noname', 'vents.once', 'vents.harry'];
    c.floor(-0.3, 5, 2, 0, R * 0.12);
    L.forEach((id, i) => {
      const a = -1.2 + i * 0.6, x = sin(a) * 5.4, z = R * 0.1 + cos(a) * 4.4;
      if (c.inWay(x, z, 0.8)) return;
      c.place('ven_bell', x, z, { y: 1.35 + 0.25 * (i % 2), s: [1, 0.72, 0.84, 1.1, 0.66][i], yaw: c.rnd(TAU), air: true, solid: [[0, 0, 0.8]] });
      if (i < 4) c.sign(id, x * 0.7, z - 1.2, a + PI);
    });
    c.focus(0, R * 0.44);
    Vents.bench(c, -R * 0.5, -R * 0.1, 1.2);
    c.light([0, 2.4, R * 0.1], [2.1, 1.05, 0.38], 9);
    if (c.rest) c.beacon(R * 0.34, -R * 0.32, 0.6);
  },
});

// ── what grows here: warm rock, and nobody's business
Rooms.add('vents.garden', {
  region: 'vents',
  kind: 'quiet',
  name: 'Good Hands',
  r: [9.5, 11.5],
  exits: [1, 2],
  dress: { lamp: false, hang: 0.3 },
  look: { embers: 0.3, bubbles: 1.1, mist: [0.4, 1.9, 0.4] },
  build(c) {
    const R = c.r, q = c.chance(0.5) ? 1 : -1;
    c.flood(0.3, 2.6, 2, q * 1.2, R * 0.2);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9, d = 3.7 + (i & 1) * 0.8;
      Vents.worms(c, q * 1.2 + sin(a) * d, R * 0.2 + cos(a) * d, 5, 0.9);
    }
    c.landmark('ven_smokerb', q * 1.2, R * 0.2 + 5.6, { s: 0.9 });
    c.place('ven_crag', q * 1.2, R * 0.2, { s: 1.2, y: -0.2 });
    c.place('ven_table', -q * 4.4, -R * 0.06, { yaw: q * 1.2 });
    c.sign('*', -q * 3.2, -R * 0.02, q * 1.2);
    if (c.rest) c.beacon(-q * R * 0.34, -R * 0.38, 0.6);
  },
});

// ── a ledge over the works, for whoever has five minutes
Rooms.add('vents.ledge', {
  region: 'vents',
  kind: 'vista',
  name: 'Five Minutes',
  r: [10, 12],
  exits: [1, 2],
  level: [1.4, 3],
  dress: { hang: 0, wall: 0.8 },
  build(c) {
    const R = c.r, a = Vents.aside(c, c.out ? -0.75 : 0, 0.8), U = (d, s) => [sin(a) * d + cos(a) * s, cos(a) * d - sin(a) * s];
    c.open(a, 2);
    c.place('ven_smoker', ...U(R * 0.9, -4.8), { yaw: 2, s: 1.1 });
    c.place('ven_stack', ...U(R * 0.98, 4.8), { yaw: 1 });
    c.place('ven_table', ...U(R * 0.46, 0), { yaw: a });
    c.sign('*', ...U(R * 0.3, 1.4), a);
    c.focus(...U(R * 0.9, 0));
    for (let i = 0; i < 9; i++) c.place('ven_bell', ...U(R + 8 + i * 4.5, c.rnd(-0.5, 0.5) * (12 + i * 6)), { y: c.rnd(5, 15), air: true, solid: false, yaw: c.rnd(TAU), s: c.rnd(1.2, 2.2) });
    for (let i = 0; i < 4; i++) c.place(i & 1 ? 'ven_stack' : 'ven_smoker', ...U(R + 12 + i * 8, (i & 1 ? 1 : -1) * c.rnd(5, 14)), { y: -2.5, air: true, solid: false, yaw: c.rnd(TAU), s: c.rnd(1.1, 1.5) });
    if (c.rest) c.beacon(...U(-R * 0.2, 4), a);
  },
});

// ── the largest mould, not yet broken open. If it answers you, it is not ready
Rooms.add('vents.answer', {
  region: 'vents',
  kind: 'treasure',
  name: 'Still Warm',
  r: [8.5, 10],
  exits: [0, 1],
  foes: [0, 0],
  dress: { hang: 0, lamp: false },
  build(c) {
    const R = c.r, z = R * 0.2;
    c.floor(-0.7, 3.2, 2, 0, z);
    c.landmark('ven_mould', 0, z, { s: 1.7, solid: [[0, 0, 1.1]] });
    c.item('*', 0, z - 2.7);
    c.sign('vents.answers', 1.9, z - 2.4, PI);
    for (const q of [-1, 1]) {
      c.place('ven_lamp', q * 3.4, z - 0.6, {});
      c.place('ven_slag', q * 4.4, z + 2.2, { yaw: q, s: 0.9 });
    }
    c.place('ven_hook', 0, z, { y: 5.2, s: 1.6, air: true, solid: false });
    c.light([0, 1, z - 1.9], [2, 0.6, 0.14], 5);
  },
});

// ── the scrap heap: everything that did not ring true
Rooms.add('vents.scrap', {
  region: 'vents',
  kind: 'treasure',
  name: 'Forty Spoons and a Gate',
  r: [8.5, 10.5],
  exits: [0, 1],
  foes: [0, 2],
  build(c) {
    const R = c.r;
    [[-3.3, 1.5], [-0.4, 3.4], [3, 2.3], [3.8, -1]].forEach(([x, z], i) => {
      if (!c.inWay(x, z, 0.3)) c.place(i === 1 ? 'ven_tub' : 'ven_brokenbell', x, z, { yaw: c.rnd(TAU), s: c.rnd(0.9, 1.2) });
    });
    c.focus(-0.4, 3.4);
    c.item('*', 0.8, 1.6);
    c.sign('vents.tin', -1.5, 0.8, 2.6);
    c.flame(0.9, 0.3, 2.5, 0.07);
    c.foes(0, 0, R * 0.5);
  },
});

// ── a dead end: a stool, a brazier, and nobody to hand the letter to
Rooms.add('vents.nook', {
  region: 'vents',
  kind: 'end',
  name: 'Banked Coals',
  r: [5.5, 6.5],
  exits: [0, 0],
  wayLen: [5, 10],
  dress: { lamp: false },
  build(c) {
    c.landmark('ven_lamp', 0, c.r * 0.35, {});
    c.place('ven_anvil', -1.6, c.r * 0.3, { yaw: 1 });
    c.place('ven_crucibles', 1.5, c.r * 0.45, { yaw: 2 });
    Vents.worms(c, 0.2, c.r * 0.7, 5, 1);
    c.sign('*', 0.4, c.r * 0.12, PI);
  },
});

// ───── ways worth walking
// ── a covered way: one gantry after another, each with its small bell
Rooms.add('vents.gantries', {
  region: 'vents',
  kind: 'way',
  len: [16, 26],
  w: [2, 2.5],
  bend: [0.2, 0.7],
  weight: 1.1,
  dress: { lamp: false },
  build(c) {
    for (let t = 4; t < c.len - 3; t += c.rnd(4.6, 5.8)) {
      const q = c.at(t, 0);
      c.place('ven_gate', q.x, q.z, { yaw: q.yaw, s: c.rnd(0.88, 1) });
      const l = c.at(t + 2.4, (c.chance(0.5) ? 1 : -1) * 3.1);
      c.place(c.chance(0.4) ? 'ven_lamp' : 'ven_crag', l.x, l.z, { yaw: l.yaw });
    }
  },
});
// ── beside the metal: it runs downhill the way you are going, a little faster
Rooms.add('vents.spill', {
  region: 'vents',
  kind: 'way',
  len: [18, 28],
  w: [2, 2.4],
  bend: [0, 0.5],
  weight: 1,
  dress: { lamp: false, bank: 0.6 },
  build(c) {
    const s = c.chance(0.5) ? 1 : -1;
    for (let t = 3; t < c.len - 3; t += 2.95) {
      const q = c.at(t, s * (c.w + 0.75));
      c.place('ven_runnel', q.x, q.z, { yaw: q.yaw, y: 0.03 });
    }
  },
});
// ── bells hung over the road at different heights, all of them a little out
Rooms.add('vents.peal', {
  region: 'vents',
  kind: 'way',
  len: [16, 26],
  w: [1.9, 2.4],
  bend: [0.3, 0.8],
  weight: 1,
  build(c) {
    for (let t = 4, i = 0; t < c.len - 3; t += c.rnd(2.6, 3.6), i++) {
      const q = c.at(t, (i & 1 ? 1 : -1) * c.rnd(0.6, 2.6));
      c.place(i % 3 === 2 ? 'ven_bells' : 'ven_bell', q.x, q.z, { yaw: c.rnd(TAU), y: c.rnd(4.6, 8.5), s: c.rnd(0.8, 1.4), air: true, solid: false });
    }
  },
});
