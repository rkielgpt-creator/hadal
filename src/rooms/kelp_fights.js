// ───────────────────────── the Long Kelp: places where something is waiting ─────────────────────────
// ── cover: a drying yard. Rows of hung leaf, and something runs between them
Rooms.add('kelp.rackyard', {
  region: 'kelp',
  kind: 'fight',
  name: 'The Drying Yard',
  r: [12.5, 15],
  outline: 'oval',
  exits: [1, 3],
  foes: [3, 5],
  build(c) {
    const R = c.r,
      side = c.chance(0.5) ? 1 : -1;
    c.landmark('kel_kiln', side * 2.2, R * 0.46, { yaw: atan2(c.in.x - side * 2.2, c.in.z - R * 0.46) });
    c.place('kel_creel', side * 4.6, R * 0.4, { yaw: 1 });
    // three rows, each broken somewhere else, so there is always a gap to be come through
    for (let r = 0; r < 3; r++)
      for (let i = -1; i <= 1; i++) {
        if ((i + 1 + r * 2) % 3 === 0) continue;
        const x = i * 4.5 + (r & 1 ? 1.3 : -0.9),
          z = -R * 0.42 + r * 3.7;
        if (c.inWay(x, z, 0.9) || hypot(x, z) > R * 0.74) continue;
        c.place('kel_rack', x, z, { yaw: c.rnd(-0.13, 0.13) + (c.chance(0.5) ? PI : 0), s: c.rnd(0.95, 1.08) });
      }
    c.place('kel_stump', -side * R * 0.5, R * 0.25, { yaw: c.rnd(TAU) });
    c.scatter('kel_litter', 9, 0, -1, R * 0.7, { solid: false });
    c.foes(0, -1, R * 0.62);
  },
});

// ── height: a shelf round a great stalk. The way up is behind you, and the short way down is over the edge
Rooms.add('kelp.shelf', {
  region: 'kelp',
  kind: 'fight',
  name: 'The Shelf',
  r: [12.5, 14.5],
  exits: [1, 3],
  foes: [3, 5],
  build(c) {
    const R = c.r,
      s = c.chance(0.5) ? 1 : -1, // the shelf lies to this side
      h = 1.75;
    c.ledge(h, s * R * 0.46, R * 0.08, R * 0.36, R * 0.46, 0);
    c.ramp(s * R * 0.5, -R * 0.86, 0, s * R * 0.5, -R * 0.3, h, 1.9);
    c.landmark('kel_trunk', s * R * 0.42, R * 0.3, { yaw: 1, s: 1.2 });
    // a fallen one leans up against it
    c.place('kel_log', s * R * 0.02, R * 0.22, { yaw: s > 0 ? 0.35 : PI - 0.35, roll: 0, s: 0.9 });
    c.place('kel_rootwall', s * R * 0.12, -R * 0.12, { yaw: s * -PI * 0.5, s: 0.62, sink: 0.3 });
    c.place('kel_bullb', s * R * 0.2, R * 0.52, { yaw: 1 });
    Kelp.tuft(c, s * R * 0.16, -R * 0.34, 4, 0.9);
    c.cluster(-s * R * 0.56, R * 0.12, { big: 'kel_boulder', mid: 'kel_palm', small: 'kel_fern' });
    c.foe('hound', s * R * 0.42, -R * 0.02, { drawn: true });
    c.foes(-s * R * 0.2, R * 0.1, R * 0.5);
  },
});

// ── ambush: a clearing hung with leaf. You hear it before you see it
Rooms.add('kelp.curtains', {
  region: 'kelp',
  kind: 'fight',
  name: 'Not at Home',
  r: [11.5, 13.5],
  exits: [1, 3],
  foes: [3, 5],
  dress: { lamp: false },
  build(c) {
    const R = c.r;
    // drapes cut the floor into four; none of them stops a body, or a blade
    const a0 = c.rnd(0.5, 0.9);
    for (let i = 0; i < 4; i++) {
      const a = a0 + (i * TAU) / 4;
      for (const d of [0.44, 0.78]) {
        const x = sin(a) * R * d,
          z = cos(a) * R * d;
        if (!c.inWay(x, z, 0.6)) c.place('kel_curtain', x, z, { yaw: a + PI / 2 + c.rnd(-0.2, 0.2), s: c.rnd(0.95, 1.06) });
      }
    }
    c.landmark('kel_trunkb', c.rnd(-1, 1), R * 0.12, { s: 1.15 });
    // someone lived here: supper for one, a second bowl turned down
    const q = Kelp.aside(c, 2.2);
    c.place('kel_things', sin(q) * R * 0.6, cos(q) * R * 0.6, { yaw: q });
    c.place('kel_creel', sin(q + 0.5) * R * 0.62, cos(q + 0.5) * R * 0.62, { yaw: 2 });
    Kelp.lamp(c, sin(q) * R * 0.52, cos(q) * R * 0.52, 2.5);
    c.foe(Bestiary.defs.gleaner ? 'gleaner' : 'hound', -c.rnd(1, 3), R * 0.5, { hang: true });
    c.foes(0, 1, R * 0.6);
  },
});

// ── a long room cut down the middle by rope. Some of the coils are asleep
Rooms.add('kelp.ropewalk', {
  region: 'kelp',
  kind: 'fight',
  name: 'The Rope Walk',
  r: [15, 18],
  outline: 'long',
  exits: [1, 2],
  foes: [3, 5],
  level: [0.16, 1.2],
  build(c) {
    const R = c.r,
      n = 5,
      gone = c.int(1, 3), // one length is missing: that is how you change sides
      x = c.rnd(-0.6, 0.6);
    for (let i = 0; i < n; i++) if (i !== gone) c.place('kel_trestle', x, -R * 0.62 + i * 4.05, { yaw: 0 });
    c.place('kel_trestle', x, -R * 0.62 + n * 4.05, { yaw: PI });
    c.landmark('kel_trunk', -R * 0.1 * (x > 0 ? 1 : -1), R * 0.7, { s: 1.1 });
    for (let i = 0; i < 4; i++) c.place('kel_creel', (i & 1 ? 1 : -1) * R * 0.3, -R * 0.5 + i * R * 0.32, { yaw: c.rnd(TAU), s: 1.05 });
    c.place('kel_coracle', R * 0.33, R * 0.16, { yaw: 1, roll: PI - 0.12, y: 0.55 });
    Kelp.lamp(c, x, -R * 0.62 + gone * 4.05 + 2, 2.6);
    const far = Bestiary.defs.hound ? 'hound' : null;
    if (far) for (let i = 0; i < 2; i++) c.foe(far, (i ? 1 : -1) * R * 0.24, R * 0.1 + i * 3, { sleep: true, coil: true });
    c.foes(0, R * 0.2, R * 0.5);
  },
});

// ── the barren: urchins have eaten the forest down to pink rock. Nowhere to hide, for either of you
Rooms.add('kelp.barren', {
  region: 'kelp',
  kind: 'fight',
  name: 'The Barren',
  r: [12, 13.5],
  outline: 'round',
  exits: [1, 2],
  weight: 0.7,
  foes: [3, 5],
  level: [0.2, 2.2],
  dress: { path: false, edge: 0, bank: 0.35, floor: 0, hang: 0, lamp: false },
  build(c) {
    const R = c.r;
    c.clear(0, 0, R * 0.8);
    // crust, thickest in the middle
    for (let i = 0; i < 42; i++) {
      const a = i * 2.39996,
        d = R * 0.98 * sqrt((i + 0.4) / 42);
      c.place('kel_crust', sin(a) * d, cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(1.05, 1.5), y: 0.004 * (i % 5), solid: false });
    }
    // urchins hold a ring, and are eating inward
    for (let i = 0; i < 26; i++) {
      const a = c.rnd(TAU),
        d = R * c.rnd(0.7, 1.05);
      if (!c.inWay(sin(a) * d, cos(a) * d, -0.5)) c.place('kel_urchins', sin(a) * d, cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(0.9, 1.5), y: 0.03, solid: false });
    }
    // two stumps gnawed through, and the last stalk in the place
    const q = Kelp.aside(c, 0.9);
    c.place('kel_stump', sin(q) * R * 0.8, cos(q) * R * 0.8, { s: 1.2 });
    c.place('kel_stump', sin(q + 2.3) * R * 0.86, cos(q + 2.3) * R * 0.86, { s: 0.9 });
    c.landmark('kel_sling', 0.4, R * 0.62, {});
    c.open(q + 0.4, 1.6);
    if (Bestiary.defs.fencer) c.foe('fencer', 0, R * 0.34, { duel: true });
    else c.foes(0, 2, R * 0.5);
  },
});

// ── stones on strings: boulders that came up with their roots hang over the floor. Fluke can bring one down
Rooms.add('kelp.stones', {
  region: 'kelp',
  kind: 'fight',
  name: 'What the Roots Kept',
  r: [13, 15],
  exits: [1, 3],
  foes: [3.5, 5.5],
  dress: { hang: 0 },
  build(c) {
    const R = c.r,
      a0 = c.rnd(TAU);
    const at = [];
    for (let i = 0; i < 3; i++) {
      let a = a0 + (i * TAU) / 3 + c.rnd(-0.3, 0.3),
        d = R * [0.34, 0.5, 0.62][i];
      at.push([sin(a) * d, cos(a) * d, [3.3, 2.7, 4.4][i], [1, 0.8, 1.25][i]]);
    }
    for (const [x, z, y, s] of at) {
      c.place('kel_fist', x, z, { y, s, yaw: c.rnd(TAU), solid: false, air: true, live: 'stone' });
      c.flood(0.12, 1.1 * s, 1.6, x, z); // the hole each one left
      c.hook(x, y + 2.9 * s, z, { r: 0.9, kind: 'pull', on: 'drop' });
      for (let k = 0; k < 3; k++) Kelp.tuft(c, x + sin(k * 2.1) * 2.3 * s, z + cos(k * 2.1) * 2.3 * s, 2, 0.6);
    }
    c.focus(at[0][0], at[0][1]);
    c.cluster(-R * 0.6, R * 0.3, { big: 'kel_boulder', mid: 'kel_boulder', small: 'kel_palm' });
    c.foes(0, 0, R * 0.6);
  },
});

// ── the false beacon. It is a good place to rest. All the fruit round it is dark
Rooms.add('kelp.falselight', {
  region: 'kelp',
  kind: 'fight',
  name: 'A Good Place to Rest',
  r: [11.5, 13],
  exits: [1, 2],
  weight: Bestiary.defs.widow ? 1.1 : 0,
  once: false,
  foes: [3, 4],
  dress: { lamp: false, gate: true },
  build(c) {
    const R = c.r;
    c.floor(0.3, 3, 2, 0, R * 0.24);
    c.focus(0, R * 0.24);
    c.pave(c.in.x, c.in.z, 0, R * 0.1, 1.1);
    if (Bestiary.defs.widow) c.foe('widow', 0, R * 0.24, { keepsBeacon: true });
    // every lamp near it has been drunk
    for (const q of [-1, 1]) c.place('kel_bull', q * 5.2, R * 0.3, { yaw: q * 2, flames: false, em: 0 });
    c.place('kel_things', -3.4, R * 0.1, { yaw: 1 });
    c.place('kel_things', 3.6, R * 0.34, { yaw: 4 });
    c.place('kel_sling', 4.4, -R * 0.18, { yaw: -2.2 });
    Kelp.drape(c, 0, R * 0.8, 0, 1);
    c.ring('kel_trunkb', 5, R * 0.98, { jitter: 0.15, s: 1.1 });
  },
});
