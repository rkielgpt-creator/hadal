// ───────────────────────── the Drowned Parish: the places that are always there ─────────────────────────
// Out through two bows onto the head of the slip; Wick's house; the nave of keels; the floor where they let the saint down.
const PAR = {
  WARM: [2.4, 1.2, 0.38],
  // a house beside the way: looks at (tx, tz)
  house(c, m, x, z, tx = 0, tz = 0, o = {}) {
    return c.place(m, x, z, { yaw: atan2(tx - x, tz - z), sink: 0.08, role: 'wall', ...o });
  },
  // a loose house with its line still going down to a stone
  moored(c, x, z, y, o = {}) {
    c.place('par_tether', x, z, { yaw: c.rnd(TAU), s: o.stone || 1, role: 'bank' });
    c.place('par_aloft', x + sin(o.drift || 0) * 1.6, z + cos(o.drift || 0) * 1.6, { yaw: o.yaw === undefined ? c.rnd(TAU) : o.yaw, s: o.s || 1, y, air: true, role: 'hang', solid: false });
  },
  // the inside of an overturned ship: n lengths of it along z, the middle one at z
  nave(c, z, n, o = {}) {
    for (let i = 0; i < n; i++) c.place('par_vault', o.x || 0, z + (i - (n - 1) / 2) * 3.98, { yaw: (i & 1 ? PI : 0) + c.rnd(-0.01, 0.01), solid: false, role: 'own' });
  },
  // little ships on threads, never where somebody walks into them
  votives(c, n, x, z, w, d, lo = -1.6, hi = 1.2) {
    for (let i = 0; i < n; i++) c.place('par_votive', x + c.rnd(-w, w), z + c.rnd(-d, d), { yaw: c.rnd(TAU), y: c.rnd(lo, hi), air: true, s: c.rnd(0.9, 1.5), solid: false, role: 'own' });
  },
};

// The first sight of it. You come between two ships' bows onto the head of the slip; the town lies below you with its lamps lit
Rooms.add('parish.gate', {
  region: 'parish',
  kind: 'gate',
  name: 'The Head of the Slip',
  anchor: true,
  r: 16,
  ways: [180, 0],
  outline: 'none',
  level: [0.05, 0.3],
  dress: { hang: 0, gate: true, lamp: true, wall: 0.7, bank: 0.7 },
  build(c) {
    // a quay, a slope of old deck planks, the first yard of the street
    c.box(0, -9, 5.4, 6.5);
    c.box(0, 2, 7.2, 7);
    c.disc(0, 8.5, 7);
    c.terrace(2.5, 0, -9.5, 6.5, 6.4, 0, 0.8);
    c.ramp(0, -3.4, 2.5, 0, 5.4, 0, 4.2);
    c.open(0, 0.95);
    c.open(-0.9, 0.5);
    // the two bows, nose to nose over your head
    c.place('par_bow', -6.7, -9.6, { yaw: 1.02, s: 1.08, sink: 0.7, role: 'wall' });
    c.place('par_bow', 6.9, -8.8, { yaw: -0.92, s: 1, sink: 0.5, role: 'wall' });
    // she leans out over the town with her lamp
    c.landmark('par_figurehead', 5.4, -1.6, { yaw: -0.62, s: 1.18, y: 0.0 });
    c.place('par_tether', -5.6, -2.6, { yaw: 0.6, role: 'bank' });
    c.sign('parish.moorings', -4.5, -2.4, PI / 2);
    c.place('par_cask', -4.4, -5.2, { yaw: 1.2, role: 'bank' });
    c.place('par_creels', 4.6, -5.6, { yaw: 2.2, role: 'bank' });
    // houses that went up, at three heights and three distances, so the eye climbs
    PAR.moored(c, -10.5, 9, 15.5, { yaw: 0.9, s: 1.25, drift: 0.8 });
    PAR.moored(c, 13, 20, 20, { yaw: -0.7, s: 1.2, drift: 4 });
    PAR.moored(c, -5.5, 33, 24, { yaw: 2.4, s: 1.35, drift: 2 });
    PAR.moored(c, 20, 6, 24.5, { yaw: 1.4, s: 1.1 });
    // the first doors of the street
    PAR.house(c, 'par_stern', -11.6, 6.4, 0, 5, { s: 1.0 });
    PAR.house(c, 'par_house', 11.4, 7.6, 0, 7, { s: 1.05 });
    PAR.house(c, 'par_ogives', 9.6, 14.6, 0, 11, { s: 1.1 });
    for (const [x, z] of [
      [-3.7, -4],
      [3.4, 1.4],
      [-3.6, 6.2],
    ])
      c.place('par_lamp', x, z, { yaw: x < 0 ? 0.3 : PI - 0.3, role: 'lamp' });
    c.beacon(-2.6, -10.5, 0.35);
    c.pave(0, -15, 0, 14, 1.7);
    c.light([5.6, 2.6, 0.6], [2.8, 1.4, 0.45], 9);
    c.sound('parishBell', -20, 10, 60);
  },
});

// Wick lives under a hull with nothing on the walls but string. He knows where everything is
Rooms.add('parish.refuge', {
  region: 'parish',
  kind: 'refuge',
  name: 'The House of Knots',
  anchor: true,
  r: 11,
  ways: [180, 0],
  outline: 'none',
  level: [0.5, 1.6],
  foes: [0, 0],
  dress: { hang: 0.5, floor: 0.3, bank: 0.8, gate: false, lamp: true, path: false },
  build(c) {
    c.box(0, 0, 4.35, 9.6);
    c.terrace(0.28, 0, 0, 5.4, 8.2, 0, 0.6);
    PAR.nave(c, 0, 4);
    for (const e of c.exits) c.gate(e, 'par_arch', { at: -1.2 });
    c.pave(0, -10, 0, 10, 1.5);
    // the lamp in the middle of the floor, and what he has made of the places it has been
    c.beacon(-1.5, -1.2, 0.4);
    const H = [
      [-4.05, -5.4, 1],
      [-4.15, 2.6, 1],
      [4.1, -3.6, -1],
      [-3.9, 5.9, 1],
    ];
    for (const [x, z, s] of H) c.place('par_chart', x, z, { yaw: s > 0 ? PI / 2 - 0.12 : -PI / 2 + 0.1, solid: false });
    c.place('par_chart', 2.9, 3.4, { yaw: -2.2, s: 1.08, solid: [[0, 0, 0.4], [1.1, 0, 0.3], [-1.1, 0, 0.3]] });
    c.npc('wick', 1.7, 2.1, -2.3);
    c.place('par_cask', 3.3, 1.2, { yaw: 0.7, s: 1.05 });
    c.place('par_candles', 2.9, 2.35, { yaw: 1.2, s: 1.2 });
    c.place('par_candles', -3.4, -0.4, { yaw: 0.3 });
    c.place('par_candles', 0.3, 4.5, { yaw: 1.4 });
    c.place('par_creels', 3.7, -6.7, { yaw: 1.7 });
    // by the door, fifteen pegs
    c.place('par_pegs', 4.3, 6.2, { yaw: -PI / 2, solid: [[0, 0, 0.4], [1.6, 0, 0.4], [-1.6, 0, 0.4]] });
    c.sign('parish.pegs', 3.5, 6.2, PI / 2);
    PAR.votives(c, 7, 0, 0, 2.6, 6, 0.4, 2.4);
    c.light([2.4, 1.7, 2.4], PAR.WARM, 7);
    c.light([-3, 1.6, -1], [1.7, 0.8, 0.25], 6.5);
    c.light([0, 4.6, -6], [1.4, 0.72, 0.24], 8);
    c.sound('parishKnots', 2.5, 1.2, 2.5);
  },
});

// Walking up the inside of an overturned ship. The light comes through where the planks are gone; at the end of it, the wheel
Rooms.add('parish.nave', {
  region: 'parish',
  kind: 'vista',
  name: 'The Nave of Keels',
  anchor: true,
  r: 17,
  ways: [180, 0],
  outline: 'none',
  level: [0.25, 0.8],
  foes: [4, 6],
  dress: { hang: 0.6, gate: false, lamp: false, floor: 0.7, bank: 0.7, path: false },
  build(c) {
    c.box(0, 0, 4.7, 16.2);
    c.terrace(0.5, 0, 11.6, 5.2, 4.6, 0, 1.2); // the step up to the end of it
    PAR.nave(c, 0, 8);
    c.gate(c.in, 'par_arch', { at: -0.2 });
    c.pave(0, -17, 0, 17, 1.5);
    // the wheel stands in the gable over the way on
    c.place('par_rose', 0, 15.7, { yaw: PI, y: 5.55, s: 1.02, solid: false, air: true });
    c.focus(0, 15.7);
    c.light([0, 5.2, 12.4], [2.9, 0.5, 0.26], 13);
    c.light([0, 3.4, 5.4], [1.5, 0.42, 0.2], 10);
    // thwarts for pews, some of them thrown about
    for (let i = 0; i < 6; i++)
      for (const s of [-1, 1]) {
        const z = -10.6 + i * 3.1;
        if (c.chance(0.22)) continue;
        const off = c.chance(0.25);
        c.place('par_pew', s * (2.95 + (off ? c.rnd(-0.3, 0.2) : 0)), z + (off ? c.rnd(-0.6, 0.6) : 0), { yaw: off ? c.rnd(-0.6, 0.6) : c.rnd(-0.03, 0.03) });
      }
    for (const [x, z] of [
      [-3.7, 12.6],
      [3.8, 12.9],
      [-2.3, 14.3],
      [2.5, 14.2],
      [-4.2, -13.2],
    ])
      c.place('par_candles', x, z, { yaw: c.rnd(TAU), s: 1.2 });
    c.place('par_oar', -4.35, 10.6, { yaw: 0.4 });
    c.place('par_oar', 4.4, 10.4, { yaw: -0.5 });
    PAR.votives(c, 26, 0, -1, 3.6, 12, -0.6, 3.2);
    c.sign('parish.nineteen', -4.2, -14.4, PI / 2);
    c.sign('parish.short', 4.2, 9.4, -PI / 2);
    c.foe('mourner', -1.6, 1.4, { fallen: true });
    c.foes(0, 4, 6);
    c.sound('parishChoir', 0, 3, 14);
  },
});

// The crossing. It never had a roof: every year, at the lowest ebb, they let him down through it on five chains
Rooms.add('parish.lair', {
  region: 'parish',
  kind: 'lair',
  name: 'The Hauling Floor',
  anchor: true,
  r: 16.6,
  ways: [180, 0],
  outline: 'round',
  level: [0, 0],
  dress: { hang: 0, wall: 0, bank: 0, floor: 0, grow: 0.7, gate: false, lamp: false, path: false, edge: 0.5, shore: 0 },
  build(c) {
    c.flood(0.03, 16.8, 1.6);
    c.clear(0, 0, 15.2);
    c.focus(0, 0);
    // choir stalls: boats on end all round, each with its man's coat in it, looking at the floor
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * TAU;
      if (abs(wrapA(a - PI)) < 0.34 || abs(wrapA(a)) < 0.34) continue;
      const far = i % 3 === 1;
      c.place(far ? 'par_ogives' : 'par_shrine', sin(a) * (far ? 20.2 : 18.4), cos(a) * (far ? 20.2 : 18.4), { yaw: a + PI, s: far ? 1.25 : 1.22, sink: 0.1, role: 'wall', solid: false });
    }
    // four broken frames of the great hull, still standing over the crossing's corners
    for (const a of [PI / 4, -PI / 4, (3 * PI) / 4, (-3 * PI) / 4]) c.place('par_arch', sin(a) * 22.5, cos(a) * 22.5, { yaw: a + PI, s: 2.1, sink: 0.6, solid: false, flames: false, role: 'own' });
    // the wheel over the way on, much larger, the only thing here that is red
    c.place('par_rose', 0, 23.5, { yaw: PI, y: 7.4, s: 1.75, solid: false, air: true });
    c.place('par_cradle', 0, 23.8, { yaw: PI, s: 1.7, solid: false });
    c.light([0, 5.5, 17], [3.2, 0.5, 0.25], 16);
    c.gate(c.in, 'par_arch', { at: 1.4 });
    if (c.out) c.gate(c.out, 'par_arch', { at: 1.4 });
    // low lights round the edge; the shaft in the middle stays cold
    c.ring('par_candles', 22, 16.1, { face: 'any', jitter: 0.05, gap: 0.4, s: 1.15, solid: false });
    for (const a of [0.8, 2.3, -0.8, -2.3]) c.light([sin(a) * 15.2, 1.3, cos(a) * 15.2], [2.1, 1.0, 0.32], 9);
    c.foe('ebb', 0, 2, { keeper: true });
    c.trigger(0, 11, 3, 'to_stair');
    c.curtain(c.in);
  },
});
