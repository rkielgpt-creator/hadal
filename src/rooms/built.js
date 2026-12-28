// ───────────────────────── built places: towers, halls, stagings and ruins, out of code with free numbers, in whatever the region builds with ─────────────────────────
// They stand in the great forms between the rooms that were written by hand. Every one has floors above floors, and somebody or something on them.
const BUILT = {
  // a hall of w by d (half sizes) with a door, windows, a roof one can walk on, and a stair or a ladder up to it
  hall(c, x, z, yaw, w, d, o = {}) {
    const h = o.h || c.rnd(3.7, 4.3), at = (u, v) => [x + u * cos(yaw) + v * sin(yaw), z - u * sin(yaw) + v * cos(yaw)], ring = [at(-w, -d), at(w, -d), at(w, d), at(-w, d)], ruin = o.ruin || 0, side = c.pick([-1, 1]);
    // the front looks along yaw
    c.wall([ring[3], ring[2]], 0, h - 0.3, { kind: 'auto', at: [x, z], doors: [[w + c.rnd(-0.5, 0.5) * w * 0.6, 0.95]], windows: w > 3.4 ? [[w * 0.35, 0.36]] : [], ruin });
    c.wall([ring[1], ring[0]], 0, h - 0.3, { kind: 'auto', at: [x, z], doors: c.chance(0.4) ? [[w, 0.9]] : [], windows: [[w * 0.5, 0.36], [w * 1.5, 0.36]], ruin: ruin * 0.6 });
    for (const [a, b] of [[0, 3], [2, 1]]) c.wall([ring[a], ring[b]], 0, h - 0.3, { kind: 'auto', at: [x, z], windows: c.chance(0.6) ? [[d, 0.36]] : [], ruin: ruin * c.rnd(0.5, 1) });
    if (ruin < 0.55) c.slab(x, z, [w + 0.35, d + 0.35], h, { kind: 'auto', yaw, rail: o.rail === undefined ? 0.45 : o.rail, posts: false });
    if (ruin < 0.55) {
      const e = at(side * (w + 1.5), 0);
      if (o.stair !== false && c.chance(0.5)) {
        // along the wall, and from its head a landing leads over to the roof
        const top = max(1 - d, -d * 0.2 - h / 1.45 + 0.6);
        c.stairs([...at(side * (w + 1.45), top + (2 * h) / 1.45 - 0.6), 0], [...at(side * (w + 1.45), top), h], 0.95, { kind: 'auto', at: [x, z] });
        c.slab(...at(side * (w + 1.15), top - 0.7), [1.25, 0.95], h, { kind: 'auto', at: [x, z], yaw, rail: 0.5 });
      } else c.ladder(...at(side * (w + 0.95), c.rnd(-0.4, 0.4) * d), yaw - (side * PI) / 2, 0, h); // never drawn up: there is no other way to that roof
      return { h, e, at };
    }
    return { h, at };
  },
};
// A tower that somebody kept a watch from. The door is towards whoever comes; the stair is inside, and so is he
Rooms.add('any.tower', {
  region: '*', kind: 'spot', name: '', r: [6.4, 13], weight: 1, foes: [1.6, 5], built: true,
  build(c) {
    const l = c.lie(), a = l.rise > 2 ? l.high : c.rnd(TAU), R = min(4.7, c.rnd(3.3, 4.4), c.r * 0.55), n = c.pick([2, 2, 3]), h = c.rnd(5, 6), d = max(0, c.r - R - 2.4) * c.rnd(0.2, 0.8), x = sin(a) * d, z = cos(a) * d, to = atan2(c.in.x - x, c.in.z - z);
    c.tower(x, z, R, 0, n, { kind: 'auto', h, doors: [[0, to], [c.int(1, n - 1), to + c.rnd(-1.4, 1.4)]], ruin: c.chance(0.5) ? c.rnd(0.3, 0.9) : 0, open: c.chance(0.4) ? [n - 1] : [], top: c.rnd(0.4, 0.8), stair: to + PI + c.rnd(-0.6, 0.6) }); // the stair on the far side from the door, and what lies up there not in it
    c.focus(x, z);
    const e = c.entry('lamp');
    if (e) c.stand(e, x + sin(to + 0.5) * (R + 1.3), z + cos(to + 0.5) * (R + 1.3), to + PI, { role: 'lamp' });
    // the best of it is at the top
    c.nacre(c.int(26, 60), x + sin(to) * R * 0.3, z + cos(to) * R * 0.3, { at: n * h + 0.5 });
    c.light([x, n * h - h + 1.8, z], [2, 1, 0.35], 7);
    c.foes(x + sin(to) * (R + 3), z + cos(to) * (R + 3), 2.4);
    c.aloft(x, z, R * 0.35, h * c.int(1, n) + 0.5);
  },
});
// A hall with its back to the rock, and a roof that sees farther than its door
Rooms.add('any.hall', {
  region: '*', kind: 'spot', name: '', r: [7, 13], weight: 1.2, foes: [1.4, 5], built: true,
  build(c) {
    const l = c.lie(), a = l.rise > 2 ? l.high : c.in.yaw + PI + c.rnd(-0.5, 0.5), w = min(c.r * 0.5, c.rnd(3.4, 5.2)), d = min(c.r * 0.34, c.rnd(2.5, 3.6)), k = max(0, c.r - d - 2.2) * 0.6, x = sin(a) * k, z = cos(a) * k,
      H = BUILT.hall(c, x, z, a + PI, w, d, { ruin: c.chance(0.3) ? c.rnd(0.2, 0.8) : 0 });
    c.focus(x, z);
    c.flame(...H.at(w * 0.5, -d * 0.4).flatMap((v, i) => (i ? [0.25, v] : [v])), 0.24);
    c.light([H.at(0, 0)[0], 1.8, H.at(0, 0)[1]], [2.3, 1.15, 0.4], 8);
    const m = c.entry('bank', null, q => q.h < 1.3 && q.r < 0.8);
    if (m) for (let i = c.int(2, 3); i > 0; i--) c.stand(m, ...H.at(c.rnd(-0.7, 0.7) * w, -d * c.rnd(0.4, 0.7)), c.rnd(TAU), { role: 'mid', k: 0.7 });
    if (c.chance(0.6)) c.nacre(c.int(16, 40), ...H.at(-w * 0.5, -d * 0.3));
    else c.nacre(c.int(24, 50), ...H.at(0, 0), { at: H.h + 0.5 });
    c.foes(0, 0, c.r * 0.4);
    c.aloft(x, z, d * 0.6, H.h + 0.5);
  },
});
// Two or three houses that kept each other company, and what stood in the yard between them
Rooms.add('any.hamlet', {
  region: '*', kind: 'spot', name: '', r: [9.5, 14], weight: 1.3, foes: [2, 6], built: true, dress: { wall: 0.4 },
  build(c) {
    const n = c.r > 11.5 ? 3 : 2, a0 = c.in.yaw + PI;
    let k = 0;
    for (let i = 0; i < 9 && k < n; i++) {
      const a = a0 + (i % 2 ? -1 : 1) * (0.5 + 0.55 * i) + c.rnd(-0.2, 0.2), w = c.rnd(2.8, 3.8), d = c.rnd(2.3, 2.9), r = c.r - d - 0.9;
      if (!c.clearOf(a, 0.62) || (k && BUILT.near && abs(wrapA(a - BUILT.near)) < 1)) continue;
      BUILT.hall(c, sin(a) * r, cos(a) * r, a + PI, w, d, { ruin: c.chance(0.35) ? c.rnd(0.3, 0.9) : 0, stair: false });
      BUILT.near = a;
      if (c.chance(0.6)) c.light([sin(a) * (r - d - 0.6), 2.2, cos(a) * (r - d - 0.6)], [2, 1, 0.35], 6);
      k++;
    }
    BUILT.near = undefined;
    c.focus(0, 0);
    const e = c.entry('landmark', null, q => q.r < 1.7) || c.entry('bank');
    if (e) c.stand(e, 0, 0.6, c.rnd(TAU), { role: 'landmark' });
    c.foes(0, 0, c.r * 0.45);
  },
});
// Staging against the rock: somebody was building upwards, or digging. The boards still carry
Rooms.add('any.staging', {
  region: '*', kind: 'spot', name: '', r: [4.6, 11], weight: 1, foes: [1, 4], built: true,
  build(c) {
    const l = c.lie(), a = l.rise > 2 ? l.high : c.rnd(TAU), n = clamp(Math.round((l.rise > 3 ? l.rise : c.rnd(6, 10)) / 3.6), 2, 3), w = min(c.r * 0.5, c.rnd(2.2, 3.2)), d = 1.35, k = c.r - d - 0.4, x = sin(a) * k, z = cos(a) * k;
    c.scaffold(x, z, w, d, 0, n, { kind: 'auto', yaw: a });
    c.focus(x, z);
    c.nacre(c.int(20, 48), x, z, { at: n * 3.6 + 0.5 });
    c.lantern(x + cos(a) * w * 0.8, z - sin(a) * w * 0.8, 3.4, 0.5);
    c.cluster(-sin(a) * c.r * 0.2 + cos(a) * 1.5, -cos(a) * c.r * 0.2 - sin(a) * 1.5, { r: 1.3, n: [0, 2, 3] });
    c.foes(0, 0, c.r * 0.45);
    c.aloft(x, z, 0.8, 3.6 * c.int(1, n) + 0.5);
  },
});
// Floors hung one above another round a trunk, a mast, a chimney. One goes up from each to the next
Rooms.add('any.loft', {
  region: '*', kind: 'spot', name: '', r: [6, 13], weight: 1.3, foes: [1, 5], built: true,
  build(c) {
    const e = c.entry('landmark', null, q => q.h > 6 && q.r < 1.9) || c.entry('wall', null, q => q.h > 7 && q.r < 1.8), n = c.int(2, 3), a0 = c.rnd(TAU), turn = c.pick([-1, 1]);
    if (e) c.stand(e, 0, 0, a0, { role: 'landmark' });
    c.focus(0, 0);
    let last = null;
    const R = min(c.r - 2.6, c.rnd(3.4, 5));
    for (let i = 0; i < n + 1; i++) {
      const a = a0 + turn * i * c.rnd(1.7, 2.2), y = 3.6 + i * c.rnd(2.7, 3.4), r = c.rnd(1.7, 2.3), x = sin(a) * R, z = cos(a) * R;
      c.slab(x, z, r, y, { kind: 'auto', rail: 0.7, yaw: a });
      if (!last) c.ladder(x + sin(a) * (r + 0.55), z + cos(a) * (r + 0.55), a + PI, 0, y);
      else {
        const u = atan2(x - last.x, z - last.z), l = hypot(x - last.x, z - last.z);
        // not through what stands in the middle
        if ((y - last.y) / max(0.5, l - r - last.r + 1.2) < 0.72 && (!e || hypot(x + last.x, z + last.z) / 2 > e.r * 1.15 + 1.3)) c.stairs([last.x + sin(u) * (last.r - 0.5), last.z + cos(u) * (last.r - 0.5), last.y], [x - sin(u) * (r - 0.5), z - cos(u) * (r - 0.5), y], 0.85, { kind: 'auto' });
        else c.ladder(x - sin(u) * (r + 0.5), z - cos(u) * (r + 0.5), u, last.y, y);
      }
      last = { x, z, y, r };
    }
    c.nacre(c.int(28, 60), last.x, last.z, { at: last.y + 0.5 });
    c.lantern(last.x, last.z, last.y - 0.2, 0.6);
    c.foes(0, 0, c.r * 0.5);
    c.aloft(last.x, last.z, 0.7, last.y + 0.5);
  },
});
// What the walls were for is gone, but one still walks in by the door
Rooms.add('any.ruin', {
  region: '*', kind: 'spot', name: '', r: [6, 14], weight: 1.1, foes: [1, 5], built: true,
  build(c) {
    const w = min(c.r * 0.62, c.rnd(4, 7)), d = min(c.r * 0.5, c.rnd(3, 5)), yaw = c.in.yaw + c.rnd(-0.4, 0.4), at = (u, v) => [u * cos(yaw) + v * sin(yaw), -u * sin(yaw) + v * cos(yaw)], h = c.rnd(3.6, 6.4), P = [at(-w, -d), at(w, -d), at(w, d), at(-w, d)], up = h > 4.6;
    c.wall([P[3], P[2]], 0, h, { kind: 'auto', doors: [[w, 1.2]], windows: [[w * 0.4, 0.4], [w * 1.6, 0.4]], ruin: c.rnd(0.25, 0.8) });
    for (const [a, b, m] of [[2, 1, d], [1, 0, w], [0, 3, d]]) if (c.chance(0.85)) c.wall([P[a], P[b]], 0, h * c.rnd(0.7, 1), { kind: 'auto', doors: c.chance(0.4) ? [[m, 1]] : [], windows: [[m * 0.5, 0.4], [m * 1.5, 0.4]], ruin: c.rnd(0.35, 1) });
    // a corner of the upper floor is still there
    if (up) {
      const q = at(-w * 0.5, -d * 0.45);
      c.slab(...q, [w * 0.46, d * 0.5], 3.7, { kind: 'auto', yaw, rail: 0.4 });
      c.ladder(...at(w * 0.05 + 0.5, -d * 0.45), yaw - PI / 2, 0, 3.7);
      c.nacre(c.int(20, 44), ...q, { at: 4.2 });
      c.aloft(...q, 0.8, 4.2);
    }
    c.focus(0, 0);
    c.flame(0, 0.2, 0, 0.2, { cold: c.chance(0.5) });
    if (c.chance(0.4)) c.sign('*', ...at(w * 0.5, d * 0.5), yaw);
    c.foes(0, 0, min(w, d) * 0.7);
  },
});
