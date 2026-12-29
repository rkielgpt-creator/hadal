// ───────────────────────── high places: hoists, winding stairs, rings over a gap, boards that no longer carry ─────────────────────────
// Small places of the open country, like those in built.js. In each the way up is half of it, and the way down is the other half: there are always two.
const HIGH = {
  // one craft for all of a place, whatever stands where: works.js takes it from `at`
  craft: c => ({ kind: 'auto', at: [c.rnd(60), c.rnd(60)] }),
  at: (a, d) => [sin(a) * d, cos(a) * d],
  // a gangway from the edge of one floor to the edge of another: {x, z, y, r}
  way(c, a, b, w, o) {
    const u = atan2(b.x - a.x, b.z - a.z), s = sin(u), k = cos(u);
    return c.deck([[a.x + s * (a.r - 0.3), a.z + k * (a.r - 0.3), a.y, w], [b.x - s * (b.r - 0.3), b.z - k * (b.r - 0.3), b.y, w]], o);
  },
  // a ladder up to floor p on the side that looks along `a` from its middle
  up(c, p, a, o) {
    c.ladder(p.x + sin(a) * (p.r + 0.55), p.z + cos(a) * (p.r + 0.55), a + PI, 0, p.y, o);
  },
  // the headings of a place that no road wants, best first: those that lie farthest from every way out
  sides(c, n = 3) {
    const l = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU + 0.07;
      l.push([c.exits.reduce((m, e) => min(m, abs(wrapA(a - e.yaw))), PI), a]);
    }
    return l.sort((p, q) => q[0] - p[0]).slice(0, n).map(q => q[1]);
  },
};
// A hoist that still runs, and a gangway from its head to where the goods went. Whoever worked it had a ladder for the way home, and drew it up behind him
Rooms.add('any.hoist', {
  region: '*', kind: 'spot', name: '', r: [8, 14], weight: 1.1, foes: [1.4, 5], built: true,
  build(c) {
    const K = HIGH.craft(c), h = c.rnd(6.8, 10.5), R = min(c.r - 2.8, c.rnd(4.6, 6.4)), a = c.pick(HIGH.sides(c)), t = c.pick([-1, 1]) * c.rnd(1.15, 1.4), r = 2.1, w = 1.15,
      [x, z] = HIGH.at(a, R), [u, v] = HIGH.at(a + t, R), head = { x, z, y: h, r }, end = { x: u, z: v, y: h + c.rnd(-1.4, 0.5), r: c.rnd(1.7, 2.1) }, [p, q] = HIGH.at(a, R - r - w - 0.35);
    c.lift(p, q, 0, h, { ...K, w, yaw: a });
    c.slab(x, z, r, h, { ...K, yaw: a, rail: 0.8 });
    c.slab(u, v, end.r, end.y, { ...K, yaw: a + t, rail: 0.75 });
    HIGH.way(c, head, end, 0.95, { ...K, rail: 0.7, posts: false, frail: c.chance(0.45) ? 0.34 : 0 });
    HIGH.up(c, end, a + t + PI + (t > 0 ? -0.6 : 0.6), { ...K, up: false });
    c.focus(p, q);
    c.lantern(x, z, h - 0.3, 0.7);
    c.nacre(c.int(28, 64), u, v, { at: end.y + 0.5 });
    const e = c.entry('bank', null, q => q.h < 1.4 && q.r < 0.9);
    if (e) for (let i = 0; i < 2; i++) c.stand(e, ...HIGH.at(a + c.rnd(-0.5, 0.5), R + c.rnd(-0.6, 0.8)), c.rnd(TAU), { role: 'mid', k: 0.8 });
    c.aloft(u, v, 0.6, end.y + 0.5);
    c.foes(-sin(a) * c.r * 0.25, -cos(a) * c.r * 0.25, c.r * 0.4);
  },
});
// A stair that winds up round a mast through one open floor after another. A line leads from the middle of it to a lookout
Rooms.add('any.winding', {
  region: '*', kind: 'spot', name: '', r: [7.5, 14], weight: 1, foes: [1.4, 5], built: true,
  build(c) {
    const K = HIGH.craft(c), n = c.pick([2, 3, 3]), h = c.rnd(4.3, 5.2), S = HIGH.sides(c), a = S[0], R = c.rnd(3, 3.6), d = max(0, min(c.r - R - 2.4, 2.4)), [x, z] = HIGH.at(a, d), t = c.pick([-1, 1]) * c.rnd(1.7, 2.3),
      T = { x, z, y: h * (n - 1), r: R * 0.84 }, l = min(c.r + 0.5, d + R + 6.2), [u, v] = HIGH.at(a + t, max(4.5, l - 2.4)), look = { x: u, z: v, y: T.y + c.rnd(-1.2, 1), r: 1.7 };
    // the stair keeps to the side away from the lookout, or the way there would run through it
    c.tower(x, z, R, 0, n, { ...K, h, open: Array.from({ length: n }, (_, i) => i), top: 0.7, stair: a + t + PI + c.rnd(-0.5, 0.5) });
    if (hypot(u - x, v - z) > R + look.r + 2.2) {
      c.slab(u, v, look.r, look.y, { ...K, rail: 0.8, yaw: a + t });
      HIGH.way(c, T, look, 0.9, { ...K, rail: 0.75, posts: false });
      if (look.y > 4) HIGH.up(c, look, atan2(u - x, v - z) + c.pick([-1.2, 1.2]), { ...K, up: c.chance(0.4) });
      c.nacre(c.int(16, 36), u, v, { at: look.y + 0.5 });
    }
    c.focus(x, z);
    c.nacre(c.int(26, 60), x + sin(a + t) * R * 0.45, z + cos(a + t) * R * 0.45, { at: n * h + 0.5 });
    c.aloft(x + sin(a + t) * R * 0.4, z + cos(a + t) * R * 0.4, 0.4, h * c.int(1, n) + 0.5);
    c.foes(-sin(a) * c.r * 0.35, -cos(a) * c.r * 0.35, c.r * 0.35);
  },
});
// Floors on posts with nothing between them but rings. The boards that joined them lie below
Rooms.add('any.rings', {
  region: '*', kind: 'spot', name: '', r: [8, 14], weight: 1, foes: [1.4, 5], built: true,
  build(c) {
    const K = HIGH.craft(c), n = c.r > 10.5 && c.chance(0.6) ? 3 : 2, h = c.rnd(5, 7), R = min(c.r - 2.4, c.rnd(5, 6.8)), step = 2 * Math.asin(min(1, c.rnd(7.4, 8.8) / (2 * R))) * c.pick([-1, 1]), a = c.pick(HIGH.sides(c)) - (step * (n - 1)) / 2, F = [];
    for (let i = 0; i < n; i++) {
      const [x, z] = HIGH.at(a + step * i, R);
      F.push({ x, z, y: h + (i ? c.rnd(-0.6, 0.9) : 0), r: c.rnd(1.6, 2) });
      c.slab(x, z, F[i].r, F[i].y, { ...K, yaw: a + step * i, rail: 0.35 });
      if (!i) continue;
      const p = F[i - 1], q = F[i], m = [(p.x + q.x) / 2, (p.z + q.z) / 2], s = atan2(q.x - p.x, q.z - p.z), e = (f, g) => [f.x + sin(s) * g * (f.r - 0.7), f.z + cos(s) * g * (f.r - 0.7), f.y];
      c.swing(...m.slice(0, 1), max(p.y, q.y) + c.rnd(3.4, 4.2), m[1], e(p, 1), e(q, -1), K);
      // what is left of the way there was
      if (c.chance(0.7)) c.deck([[p.x + sin(s) * (p.r - 0.3), p.z + cos(s) * (p.r - 0.3), p.y, 0.85], [p.x + sin(s) * (p.r + 1.3), p.z + cos(s) * (p.r + 1.3), p.y - 0.1, 0.8]], { ...K, posts: false, rail: false });
    }
    HIGH.up(c, F[0], a + c.pick([-1, 1]) * c.rnd(1.2, 1.9), K);
    HIGH.up(c, F[n - 1], a + step * (n - 1) + (step > 0 ? 1 : -1) * c.rnd(1.5, 2.1), { ...K, up: false });
    c.focus(0, 0);
    c.lantern(F[0].x, F[0].z, F[0].y - 0.3, 0.6);
    c.nacre(c.int(30, 66), F[n - 1].x, F[n - 1].z, { at: F[n - 1].y + 0.5 });
    const e = c.entry('bank', null, q => q.h < 1.5);
    if (e) c.stand(e, ...HIGH.at(a + step / 2, R * 0.75), c.rnd(TAU), { role: 'mid' });
    if (n > 2) c.aloft(F[1].x, F[1].z, 0.4, F[1].y + 0.5);
    c.foes(0, 0, c.r * 0.42);
  },
});
// A gallery on three stands that the water has been at. Some of it still carries a man, if he does not run
Rooms.add('any.rotten', {
  region: '*', kind: 'spot', name: '', r: [8, 14], weight: 1, foes: [1.6, 6], built: true,
  build(c) {
    const K = HIGH.craft(c), h = c.rnd(5.4, 8), R = min(c.r - 2.2, c.rnd(5.6, 7.6)), t = c.pick([-1, 1]), a = c.pick(HIGH.sides(c)) - t * 1.25, F = [];
    for (let i = 0; i < 3; i++) {
      const [x, z] = HIGH.at(a + t * i * 1.25, R * (i === 1 ? 1 : 0.94));
      F.push({ x, z, y: h + i * c.rnd(-0.5, 0.9), r: i === 1 ? 1.4 : c.rnd(1.6, 1.9) });
      c.slab(x, z, F[i].r, F[i].y, { ...K, yaw: a + t * i * 1.25, rail: 0.6 });
      if (i) HIGH.way(c, F[i - 1], F[i], 0.9, { ...K, posts: false, rail: c.rnd(0.3, 0.7), frail: i === 1 ? 0.4 : 0.6 });
    }
    const s = a - t * 1.1;
    if (c.chance(0.5)) HIGH.up(c, F[0], s, K);
    else {
      const e = [F[0].x + sin(s) * (F[0].r - 0.4), F[0].z + cos(s) * (F[0].r - 0.4)], g = h * 1.25, b = [e[0] + sin(s - t * 0.9) * g, e[1] + cos(s - t * 0.9) * g];
      if (hypot(...b) < c.r - 0.8 && !c.inWay(...b, 1)) c.stairs([...b, 0], [...e, F[0].y], 0.95, K);
      else HIGH.up(c, F[0], s, K);
    }
    HIGH.up(c, F[2], a + t * 2.5 + t * 1.4, { ...K, up: false });
    c.focus(0, 0);
    c.nacre(c.int(34, 72), F[2].x, F[2].z, { at: F[2].y + 0.5 });
    c.lantern(F[1].x, F[1].z, F[1].y - 0.3, 0.6);
    // they have learned to wait under it
    const [x, z] = HIGH.at(a + t * 1.25, R * 0.62);
    if (c.chance(0.5)) c.aloft(F[1].x, F[1].z, 0.3, F[1].y + 0.5);
    c.foes(x, z, c.r * 0.3);
  },
});
// Two ways that cross without meeting: one over the other, each with its own ends
Rooms.add('any.crossing', {
  region: '*', kind: 'spot', name: '', r: [8.5, 14], weight: 1, foes: [1.6, 6], built: true,
  build(c) {
    const K = HIGH.craft(c), low = c.rnd(3.4, 4.2), high = low + c.rnd(3.8, 4.8), R = c.r - 1.6, S = HIGH.sides(c, 5), a = S[0], b = a + PI / 2 + c.rnd(-0.3, 0.3), E = (w, y, r) => ({ x: sin(w) * R, z: cos(w) * R, y, r });
    const A = [E(a, low, 1.5), E(a + PI, low, 1.5)], B = [E(b, high, 1.7), E(b + PI, high + c.rnd(-0.5, 0.5), 1.7)], bent = c.rnd(-1.6, 1.6);
    for (const [P, w] of [[A, 1.15], [B, 1]]) {
      const u = atan2(P[1].x - P[0].x, P[1].z - P[0].z), g = P === A ? 0 : bent, mid = [cos(u) * g, -sin(u) * g, (P[0].y + P[1].y) / 2 + 0.25, w];
      for (const e of P) c.slab(e.x, e.z, e.r, e.y, { ...K, yaw: u, rail: 0.7 });
      c.deck([[P[0].x + sin(u) * (P[0].r - 0.3), P[0].z + cos(u) * (P[0].r - 0.3), P[0].y, w], mid, [P[1].x - sin(u) * (P[1].r - 0.3), P[1].z - cos(u) * (P[1].r - 0.3), P[1].y, w]], { ...K, rail: c.rnd(0.4, 0.8), frail: P === B && c.chance(0.35) ? 0.3 : 0 });
    }
    // up to the lower one, from the lower to the higher, and home again
    HIGH.up(c, A[0], a + PI + c.pick([-1, 1]) * c.rnd(1.1, 1.5), K);
    HIGH.up(c, A[1], a + c.pick([-1, 1]) * c.rnd(1.1, 1.5), { ...K, up: c.chance(0.5) });
    HIGH.up(c, B[0], b + PI + c.pick([-1, 1]) * c.rnd(1.1, 1.5), K);
    HIGH.up(c, B[1], b + c.pick([-1, 1]) * c.rnd(1.1, 1.5), { ...K, up: false });
    c.focus(0, 0);
    c.lantern(0, 0, low - 0.2, 0.8);
    c.nacre(c.int(28, 60), B[1].x, B[1].z, { at: B[1].y + 0.5 });
    c.aloft(0, 0, 1, low + 0.6);
    c.foes(0, 0, c.r * 0.4);
  },
});
