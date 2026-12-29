// ───────────────────────── rooms on floors of their own: a stage in the trees, a gallery of iron, boards round a mast, and the country below ─────────────────────────
// Whatever stands here stands along the edge, away from where the ways come in, so that there is room to fight, and to fall. A trunk may go up through the middle.
const STAGE_ = {
  // n things along the edge, some of them missing
  rim(c, n, k = 0.85, fits = q => q.h > 0.5 && q.h < 2.4 && q.r < 1.4, role = 'bank') {
    const a0 = c.rnd(TAU), out = [];
    for (let i = 0; i < n; i++) {
      const a = a0 + ((i + c.rnd(-0.25, 0.25)) / n) * TAU, e = c.entry(role, null, fits), r = c.r - (e ? e.r * k : 0) - 0.55, x = sin(a) * r, z = cos(a) * r;
      if (e && !c.inWay(x, z, 0.9)) out.push(c.stand(e, x, z, a + PI, { role: 'mid', k: k * c.rnd(0.85, 1.1) }));
    }
    return out;
  },
  // a free heading at the edge, as far as can be from the ways
  free(c) {
    let best = 0, b = -1;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU, d = c.exits.reduce((m, e) => min(m, abs(wrapA(e.yaw - a))), 3) + c.rnd(0, 0.3);
      if (d > b) (b = d), (best = a);
    }
    return best;
  },
  lamp(c, a, o = {}) {
    const e = c.entry('lamp'), r = c.r - 0.7;
    if (e) c.stand(e, sin(a) * r, cos(a) * r, a + PI, { role: 'lamp', ...o });
  },
};
// They hold it, and see whoever comes long before he sees them
Rooms.add('high.guard', {
  region: '*', kind: 'fight', high: true, name: '', r: [5, 9], weight: 1.7, foes: [1.6, 5],
  build(c) {
    const a = STAGE_.free(c);
    STAGE_.rim(c, c.int(3, 5));
    STAGE_.lamp(c, a);
    c.focus(0, 0);
    c.foes(sin(a) * c.r * 0.35, cos(a) * c.r * 0.35, c.r * 0.45);
    if (c.chance(0.4)) c.nacre(c.int(14, 34), sin(a) * (c.r - 1.6), cos(a) * (c.r - 1.6));
  },
});
// Nothing up here but one of them. There is no way round
Rooms.add('high.stage', {
  region: '*', kind: 'fight', high: true, name: '', r: [6.2, 9], weight: 0.8, foes: [2.6, 4],
  build(c) {
    const a = STAGE_.free(c);
    for (const s of [-0.5, 0.5]) STAGE_.lamp(c, a + s);
    c.focus(0, 0);
    c.foes(sin(a) * c.r * 0.5, cos(a) * c.r * 0.5, 1.2);
    c.nacre(c.int(30, 70), sin(a) * (c.r - 1.4), cos(a) * (c.r - 1.4));
  },
});
// Somebody lived here, out of reach of whatever walks below
Rooms.add('high.home', {
  region: '*', kind: 'quiet', high: true, name: '', r: [5, 9], weight: 1.2, foes: [0, 0.8],
  build(c) {
    const a = STAGE_.free(c), d = c.r * 0.55, x = sin(a) * d, z = cos(a) * d;
    SPOT.screen(c, x, z, min(2.1, c.r * 0.36), a + PI, 4);
    c.flame(x, 0.2, z, 0.28);
    c.light([x, 0.9, z], [2.4, 1.2, 0.4], 7);
    c.focus(x, z);
    c.scatter(c.kit('floor') || c.kit('edge'), 3, x, z, 1.8, { role: 'floor', solid: false });
    if (c.chance(0.6)) c.sign('*', x - sin(a) * 1.7, z - cos(a) * 1.7, a);
    if (c.chance(0.6)) c.nacre(c.int(10, 28), x + cos(a) * 1.3, z - sin(a) * 1.3);
    c.foes(0, 0, c.r * 0.4);
  },
});
// What they would not leave on the ground
Rooms.add('high.stores', {
  region: '*', kind: 'treasure', high: true, name: '', r: [5, 9], weight: 1.1, foes: [0.6, 3],
  build(c) {
    const a = STAGE_.free(c), r = c.r - 1.7, x = sin(a) * r, z = cos(a) * r;
    c.cluster(x, z, { r: 1.2, n: [1, 2, 2] });
    STAGE_.rim(c, 4, 0.75);
    c.focus(x, z);
    c.nacre(c.int(34, 80), sin(a) * (r - 1.6), cos(a) * (r - 1.6));
    if (c.chance(0.35)) c.item('*', sin(a + 0.4) * (r - 1.2), cos(a + 0.4) * (r - 1.2));
    c.light([sin(a) * (r - 1), 0.9, cos(a) * (r - 1)], [0.35, 0.9, 0.85], 5);
    c.foes(0, 0, c.r * 0.5);
  },
});
// One goes up here to look
Rooms.add('high.lookout', {
  region: '*', kind: 'vista', high: true, name: '', r: [4.6, 9], weight: 1, foes: [0, 1.2],
  build(c) {
    const a = STAGE_.free(c), r = c.r - 1.5;
    STAGE_.lamp(c, a + 0.55);
    c.sign('*', sin(a) * r, cos(a) * r, a);
    c.focus(sin(a) * r, cos(a) * r);
    c.nacre(c.int(8, 24), sin(a - 0.5) * r, cos(a - 0.5) * r);
    c.foes(0, 0, c.r * 0.4);
  },
});
// Stones that somebody carried all the way up, one on the other
Rooms.add('high.stones', {
  region: '*', kind: 'quiet', high: true, name: '', r: [5, 9], weight: 0.7, foes: [0, 1],
  build(c) {
    const a = STAGE_.free(c), d = c.r * 0.6;
    c.focus(sin(a) * d, cos(a) * d);
    for (let i = -2; i <= 2; i++) if (i === 0 || c.chance(0.75)) SPOT.cairn(c, sin(a + i * 0.42) * d, cos(a + i * 0.42) * d, i ? c.int(3, 6) : c.int(7, 10), i ? c.rnd(0.7, 0.95) : 1.3, true);
    c.light([sin(a) * (d - 1), 0.9, cos(a) * (d - 1)], [0.4, 1.1, 1.1], 6);
    if (c.chance(0.5)) c.nacre(c.int(14, 36), sin(a) * (d - 1.4), cos(a) * (d - 1.4));
    c.foes(0, 0, c.r * 0.4);
  },
});
// It has come up through the boards, and nobody has cut it back
Rooms.add('high.green', {
  region: '*', kind: 'fight', high: true, name: '', r: [5, 9], weight: 0.8, foes: [1, 3.6],
  build(c) {
    STAGE_.rim(c, c.int(6, 9), 0.7, q => q.h > 0.3 && q.r < 1.3, c.kitted.role.grow && c.region === 'kelp' ? 'edge' : 'bank');
    c.focus(0, 0);
    const a = STAGE_.free(c);
    c.nacre(c.int(12, 40), sin(a) * (c.r - 1.6), cos(a) * (c.r - 1.6));
    c.foes(0, 0, c.r * 0.55);
  },
});
