// ───────────────────────── spots: small places between the rooms of a great form, made of whatever the region is made of ─────────────────────────
// Each is one thing somebody did here. All of them know how the land lies round them (c.lie()): where it falls away, and where it rises.
const SPOT = {
  // a pile of paving stones, each turned a little, with a light on top
  cairn(c, x, z, n, s = 1, cold) {
    const m = c.kit('path') || c.kit('edge');
    if (!m) return;
    const h = (MESH_BOX[m] ? MESH_BOX[m].hi[1] - min(0, MESH_BOX[m].lo[1]) : 0.12) * 0.9;
    let y = -0.04, a = c.rnd(TAU);
    for (let i = 0; i < n; i++) {
      const k = s * lerp(0.62, 0.3, i / max(1, n - 1)) * c.rnd(0.92, 1.08);
      c.place(m, x + c.rnd(-0.05, 0.05), z + c.rnd(-0.05, 0.05), { y, yaw: a, s: k, role: 'mid', solid: i ? false : [[0, 0, 0.42]], air: i > 0 ? undefined : undefined });
      y += h * k + 0.015;
      a += c.rnd(0.5, 1.6);
    }
    c.flame(x, y + 0.12, z, 0.13, { cold });
  },
  // something to lean against, in half a ring that is open towards `yaw`
  screen(c, x, z, r, yaw, n) {
    for (let i = 0; i < n; i++) {
      const a = yaw + PI + (i - (n - 1) / 2) * (2.2 / n), e = c.entry('bank', null, q => q.h > 0.6);
      if (e && !c.inWay(x + sin(a) * r, z + cos(a) * r, 0.5)) c.stand(e, x + sin(a) * r, z + cos(a) * r, a + PI, { role: 'mid', k: c.rnd(0.75, 1) });
    }
  },
};
// Where the ground ends: a light for those below, and what somebody left who used to sit here
Rooms.add('any.brow', {
  region: '*', kind: 'spot', name: '', r: [3, 9], weight: 1.4, foes: [0, 1.4],
  fits: p => p.set === 'perch' || p.y > 3,
  build(c) {
    const l = c.lie(), a = l.low, d = max(1.2, c.r - 1.5), x = sin(a) * d, z = cos(a) * d, s = c.pick([-1, 1]);
    const e = c.entry('lamp');
    if (e) c.stand(e, x + cos(a) * s * 0.8, z - sin(a) * s * 0.8, a + PI, { role: 'lamp' });
    c.focus(x, z);
    const b = c.entry('bank', null, q => q.h > 0.3 && q.h < 1.4);
    if (b) c.stand(b, x - cos(a) * s * 1.1, z + sin(a) * s * 1.1, a + c.rnd(-0.4, 0.4), { role: 'mid', k: 0.8 });
    if (c.chance(0.5)) c.sign('*', x - sin(a) * 1.3, z - cos(a) * 1.3, a);
    if (c.chance(0.55)) c.nacre(c.int(8, 26), x - sin(a) * 0.4, z - cos(a) * 0.4);
    c.foes(0, 0, c.r * 0.7);
  },
});
// A pile of stones, one from everybody who came by
Rooms.add('any.cairn', {
  region: '*', kind: 'spot', name: '', r: [3, 9], weight: 1, foes: [0, 0],
  build(c) {
    const a = c.rnd(TAU), d = c.r * 0.2;
    c.focus(sin(a) * d, cos(a) * d);
    SPOT.cairn(c, sin(a) * d, cos(a) * d, c.int(7, 11), c.rnd(1.15, 1.6), c.chance(0.4));
    for (let i = c.int(2, 4); i > 0; i--) {
      const b = a + i * 1.7 + c.rnd(-0.3, 0.3), e = c.r * c.rnd(0.35, 0.6);
      SPOT.cairn(c, sin(b) * e, cos(b) * e, c.int(2, 5), c.rnd(0.7, 1));
    }
    if (c.chance(0.35)) c.sign('*', sin(a + 0.8) * (d + 1.6), cos(a + 0.8) * (d + 1.6), a + PI);
  },
});
// Out of the current, in the lee of whatever stood here: somebody slept, or still does
Rooms.add('any.hearth', {
  region: '*', kind: 'spot', name: '', r: [4, 10], weight: 1.3, foes: [0.6, 3],
  build(c) {
    const l = c.lie(), a = l.rise > 1 ? l.high + PI : c.rnd(TAU), x = -sin(a) * c.r * 0.25, z = -cos(a) * c.r * 0.25;
    SPOT.screen(c, x, z, min(2.6, c.r * 0.45), a, c.int(3, 5));
    c.flame(x, 0.2, z, 0.3);
    c.light([x, 0.9, z], [2.4, 1.2, 0.4], 7);
    c.focus(x, z);
    c.scatter(c.kit('floor') || c.kit('edge'), c.int(3, 6), x, z, 2.6, { role: 'floor', solid: false });
    if (c.chance(0.4)) c.nacre(c.int(10, 30), x - sin(a) * 1.4, z - cos(a) * 1.4);
    c.foes(x + sin(a) * 1.8, z + cos(a) * 1.8, 2.4);
  },
});
// Pushed in under the rock, where nobody on the road would see it
Rooms.add('any.cache', {
  region: '*', kind: 'spot', name: '', r: [3, 9], weight: 1.1, foes: [0.4, 3],
  build(c) {
    const l = c.lie(), a = l.rise > 1 ? l.high : c.in ? c.in.yaw + PI : 0, d = max(1, c.r - 1.6), x = sin(a) * d, z = cos(a) * d;
    c.cluster(x, z, { r: 1.5, n: [1, 2, 3] });
    c.focus(x, z);
    c.nacre(c.int(24, 60), x - sin(a) * 1.7, z - cos(a) * 1.7);
    c.light([x - sin(a) * 1.4, 0.8, z - cos(a) * 1.4], [0.35, 0.9, 0.85], 4.5);
    c.foes(0, 0, c.r * 0.5);
  },
});
// One who is always at his post, with a light at his back
Rooms.add('any.post', {
  region: '*', kind: 'spot', name: '', r: [3, 9], weight: 1.2, foes: [1.2, 4],
  build(c) {
    const l = c.lie(), a = l.drop > 1.5 ? l.low : c.in.yaw, e = c.entry('lamp'), x = -sin(a) * c.r * 0.35, z = -cos(a) * c.r * 0.35;
    if (e) c.stand(e, x, z, a, { role: 'lamp' });
    c.focus(x, z);
    const m = c.entry('mid', null, q => q.h > 0.7);
    for (const s of [-1, 1]) if (m && c.chance(0.7)) c.stand(m, sin(a) * c.r * 0.5 + cos(a) * s * c.r * 0.42, cos(a) * c.r * 0.5 - sin(a) * s * c.r * 0.42, a + PI, { role: 'mid', k: 0.85 });
    c.foes(sin(a) * c.r * 0.2, cos(a) * c.r * 0.2, c.r * 0.4);
  },
});
// Standing stones, or whatever the people here had instead, and nothing in the middle
Rooms.add('any.ring', {
  region: '*', kind: 'spot', name: '', r: [5, 11], weight: 0.9, foes: [0, 2],
  build(c) {
    const m = c.kit('edge') || c.kit('bank'), k = c.entry('mid', null, q => q.h > 0.9) || c.entry('bank', null, q => q.h > 0.8), n = c.int(5, 9), r = c.r * 0.62, gone = c.int(0, n - 1);
    c.focus(0, 0);
    if (k) for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.2;
      if (i === gone || c.inWay(sin(a) * r, cos(a) * r, 0.7)) continue;
      c.stand(k, sin(a) * r, cos(a) * r, a + PI, { role: 'mid', k: c.rnd(0.7, 0.95), lean: c.rnd(-0.12, 0.12) });
    }
    c.flame(0, 0.1, 0, 0.16, { cold: true });
    c.light([0, 0.8, 0], [0.4, 1.1, 1.1], 6);
    if (c.chance(0.5)) c.nacre(c.int(12, 40), 0.5, 0.3);
    else if (m) c.ring(m, 5, 1.1, { face: 'any', role: 'edge', solid: false });
    c.foes(0, 0, r);
  },
});
// Too thick to see into. That is why it is worth looking
Rooms.add('any.thicket', {
  region: '*', kind: 'spot', name: '', r: [4, 9], weight: 0.9, foes: [0.6, 3],
  dress: { grow: 1.6, bank: 1.4 },
  build(c) {
    const n = c.int(6, 10);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + c.rnd(-0.2, 0.2), r = c.r * c.rnd(0.62, 0.9), e = c.entry(c.chance(0.6) ? 'grow' : 'bank');
      if (e && !c.inWay(sin(a) * r, cos(a) * r, 0.6)) c.stand(e, sin(a) * r, cos(a) * r, c.rnd(TAU), { role: e.sway ? 'grow' : 'mid', k: c.rnd(0.8, 1.1) });
    }
    c.focus(0, 0);
    c.nacre(c.int(14, 40), 0.3, -0.3);
    c.foes(0, 0, c.r * 0.5);
  },
});
