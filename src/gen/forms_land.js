// ───────────────────────── great forms made of land alone ─────────────────────────
// Wide shelves one above the other. Down is a jump anywhere; up is a road here and a cleft there
Forms.add('shelves', {
  weight: 1.1,
  fits: q => (q.hi - q.lo > 2 ? 1.6 : 0.8),
  plan(F) {
    const R = F.R, low = F.ports.filter(p => p.y < F.lo + 1), high = F.ports.filter(p => p.y > F.hi - 1), mean = l => [l.reduce((s, p) => s + p.lx, 0) / l.length, l.reduce((s, p) => s + p.lz, 0) / l.length];
    let lo = F.lo, hi = F.hi, a = R.rnd(TAU);
    if (hi - lo > 2) a = atan2(mean(high)[0] - mean(low)[0], mean(high)[1] - mean(low)[1]);
    const more = max(0, R.pick([6, 9, 9, 12]) - (hi - lo));
    if (lo - more > 0.2 && R.chance(0.6)) lo -= more;
    else hi += more;
    const n = hi - lo > 10 && R.chance(0.6) ? 4 : 3, ends = n === 4 ? [-21, 1, 23] : [-13, 14], L = [[lo, -99]], ux = sin(a), uz = cos(a);
    for (let i = 1; i < n; i++) L.push([cm(lerp(lo, hi, i / (n - 1))), ends[i - 1] + R.rnd(-3.5, 3.5)]);
    F.op(new Shelving(F.blob(0, 0, 47, { wob: 0.08 }), a + F.yaw, L, { wind: R.rnd(6, 11), s: F.s() }));
    // a place on each shelf, now left, now right, and the road goes from one to the next
    const side = R.pick([-1, 1]), P = [], mid = i => (i === 0 ? L[1][1] - 13 : i === n - 1 ? L[i][1] + 13 : (L[i][1] + L[i + 1][1]) / 2), up = F.out && F.out.y < F.gate.y - 1 ? -1 : 1;
    const order = [...Array(n).keys()].map(i => (up > 0 ? i : n - 1 - i)).filter(i => !F.in || !F.out || (L[i][0] >= min(F.gate.y, F.out.y) - 1 && L[i][0] <= max(F.gate.y, F.out.y) + 1));
    if (!order.length) order.push(L.reduce((b, l, i) => (abs(l[0] - F.gate.y) < abs(L[b][0] - F.gate.y) ? i : b), 0));
    order.forEach((i, k) => {
      if (k >= max(1, F.mains.length) && k > 1) return;
      const s = mid(i), t = side * (k & 1 ? -1 : 1) * R.rnd(9, 17);
      P.push(F.mains[k] ? F.main(k, ux * s + uz * t, uz * s - ux * t, L[i][0], n === 4 ? 10.5 : 13) : F.place(ux * s + uz * t, uz * s - ux * t, L[i][0], n === 4 ? 10 : 12));
    });
    while (P.filter(p => p.main !== undefined).length < F.mains.length) {
      const k = P.filter(p => p.main !== undefined).length, i = order[order.length - 1], s = mid(i) + R.rnd(-3, 3), t = side * (k & 1 ? -1 : 1) * 24;
      P.push(F.main(k, ux * s + uz * t, uz * s - ux * t, L[i][0], 11));
    }
    F.through(P);
    // the shelves the road leaves out
    for (let i = 0; i < n; i++) {
      const s = mid(i) + R.rnd(-2, 2), t = (P.some(p => abs(p.y - L[i][0]) < 1 && (p.lx * uz - p.lz * ux) > 0) ? -1 : 1) * R.rnd(20, 27);
      F.place(ux * s + uz * t, uz * s - ux * t, L[i][0], R.rnd(7, 11), {});
    }
    // stone that was harder than the rest
    for (let k = R.int(2, 4); k > 0; k--) {
      const i = R.int(0, n - 1), s = mid(i) + R.rnd(-9, 9), t = R.rnd(-38, 38);
      F.level(F.blob(ux * s + uz * t, uz * s - ux * t, R.rnd(2.5, 6), { a: R.rnd(1, 1.7), yaw: R.rnd(TAU), wob: 0.25 }), L[i][0] + R.rnd(2.2, 5), { m: 1, run: 1.3 });
    }
    if (F.rev > 2) F.lofts(R.int(0, 2));
    F.knit(2);
  },
});
// A hill of terraces, each pushed to one side of the one below, with a road winding up to a high place
Forms.add('stack', {
  weight: 1.1,
  fits: q => (q.lo > 10 ? 0.3 : 1.3),
  plan(F) {
    const R = F.R, b = F.lo, rise = R.pick([4.5, 6, 6]), n = b + 3 * rise < 26 ? 3 : 2, a0 = R.rnd(TAU), turn = R.pick([-1, 1]);
    let x = R.rnd(-4, 4), z = R.rnd(-4, 4), r = R.rnd(34, 38), y = b;
    const T = [{ x: 0, z: 0, r: 50, y: b }];
    F.level(F.blob(0, 0, 48, { wob: 0.06 }), b, { run: 6 });
    for (let i = 0; i < n; i++) {
      y += rise + (i ? R.pick([0, 0, 1.5]) : 0);
      T.push({ x, z, r, y: cm(y) });
      F.level(F.blob(x, z, r, { wob: 0.13, f: 0.06, a: R.rnd(0.9, 1.1), yaw: R.rnd(TAU) }), y, { m: 1, run: 1.5 });
      const a = a0 + turn * i * R.rnd(2, 2.6), d = r * 0.27;
      x += sin(a) * d;
      z += cos(a) * d;
      r *= i === n - 2 ? 0.56 : 0.66;
    }
    // on every terrace the place lies where it is widest; the road climbs beside the wall of the next
    const on = i => {
      const t = T[i], u = T[i + 1], a = atan2(t.x - u.x, t.z - u.z), wide = t.r - u.r + hypot(t.x - u.x, t.z - u.z);
      return [u.x + sin(a) * (u.r + wide / 2), u.z + cos(a) * (u.r + wide / 2), min(12.5, wide / 2 - 0.6)];
    };
    const P = [];
    for (let i = 1; i < n; i++) {
      const [px, pz, pr] = on(i), k = i - 1;
      P.push(k < F.mains.length ? F.main(k, px, pz, T[i].y, pr) : F.place(px, pz, T[i].y, pr));
    }
    const top = F.place(T[n].x, T[n].z, T[n].y, T[n].r - 1.5, { want: ['vista', 'treasure', 'quiet'], set: 'perch', top: true });
    while (F.places.filter(p => p.main !== undefined).length < F.mains.length) {
      const k = F.places.filter(p => p.main !== undefined).length, a = a0 + PI + k * 1.3;
      P.unshift(F.main(k, sin(a) * 40, cos(a) * 40, b, 9.5));
    }
    const main = F.places.filter(p => p.main !== undefined).sort((p, q) => p.main - q.main);
    F.through(main);
    // up from terrace to terrace, round the wall
    const climb = (p, q) => {
      const t = T.find(t => abs(t.y - q.y) < 0.1), a = atan2(p.lx - t.x, p.lz - t.z), e = atan2(q.lx - t.x, q.lz - t.z), way = wrapA(e - a), d = abs(way) < 0.7 ? turn * 2.2 : way;
      F.road(p, q, { via: F.arc(t.x, t.z, t.r + 2.4, a, a + d * 0.55, 2).slice(1), w: 2 });
    };
    for (let i = 0; i + 1 < P.length; i++) if (!F.links.some(l => (l.a === P[i] && l.b === P[i + 1]) || (l.b === P[i] && l.a === P[i + 1]))) climb(P[i], P[i + 1]);
    climb(P[P.length - 1], top);
    for (let k = R.int(1, 2); k > 0; k--) {
      const a = a0 + turn * (1 + k * 2) + R.rnd(-0.4, 0.4);
      F.place(sin(a) * 41, cos(a) * 41, b, R.rnd(7, 9.5));
    }
    if (F.rev > 2) F.lofts(R.int(1, 3));
    F.knit(1);
  },
});
// A great pit with a gallery winding down its wall
Forms.add('sink', {
  weight: 1.1,
  fits: q => (q.hi >= 9 ? 2 : q.hi >= 6 ? 0.8 : 0.15),
  plan(F) {
    const R = F.R, rim = max(F.hi, 9.4), deep = R.pick([9, 9, 12, 12]), low = F.ports.filter(p => p.y <= rim - 6), floor = low.length ? min(...low.map(p => p.y)) : max(0.3, rim - deep), mid = cm((rim + floor) / 2),
      r = R.rnd(20, 25), a = R.rnd(TAU), x = sin(a) * 5, z = cos(a) * 5, gx = x + sin(a + PI) * 7, gz = z + cos(a + PI) * 7;
    F.level(F.blob(0, 0, 49, { wob: 0.08 }), rim, { m: 1, run: 1.6 });
    // the upper gallery is a second, wider pit, off to one side of the lower
    F.level(F.blob(gx, gz, r + 6.5, { wob: 0.09 }), mid, { m: -1, run: 1.5 });
    F.level(F.blob(x, z, r, { wob: 0.1 }), floor, { m: -1, run: 1.5 });
    for (const p of low) F.level(F.band([[x, z, 5], [p.lx * 0.5, p.lz * 0.5, R.rnd(4, 6)], [p.lx * 1.25, p.lz * 1.25, 6]], { wob: 1.6 }), p.y, { m: -1, run: 1.5 });
    const high = F.ports.filter(p => p.y > rim - 6), bottom = F.place(x + sin(a) * 3, z + cos(a) * 3, floor, 12.5, { ...(F.mains.length && low.includes(F.out) ? { main: F.mains.length - 1 } : {}), low: true }), ang = a + PI,
      gallery = F.place(gx + sin(ang) * (r + 1), gz + cos(ang) * (r + 1), mid, 5.2, { want: ['treasure', 'quiet'], shy: true });
    const spots = [];
    for (let k = 0; k < 2; k++) {
      const b = a + (k ? -1 : 1) * R.rnd(1.1, 1.7);
      spots.push(F.place(sin(b) * 43, cos(b) * 43, rim, R.rnd(9.5, 11), k < F.mains.length - (bottom.main !== undefined ? 1 : 0) ? { main: k } : {}));
    }
    const main = F.places.filter(p => p.main !== undefined).sort((p, q) => p.main - q.main);
    // down along the wall: from the rim to the gallery, and from there round the other side to the bottom
    const s0 = spots[0], round = (p, q, rr, cx, cz, sgn, o) => {
      const e = atan2(p.lx - cx, p.lz - cz), f = atan2(q.lx - cx, q.lz - cz);
      let d = wrapA(f - e);
      if (sgn && sign(d) !== sgn) d += sgn * TAU;
      return F.road(p, q, { via: F.arc(cx, cz, rr, e + d * 0.12, e + d * 0.86), w: 1.9, ...o });
    };
    round(s0, gallery, r + 7.5, gx, gz, 0, { main: main.includes(bottom) });
    round(gallery, bottom, r - 2.6, x, z, R.pick([-1, 1]), { main: main.includes(bottom) });
    if (main.includes(bottom)) {
      if (F.in) F.road(F.in, s0, { main: true });
      F.road(bottom, F.out, { main: true });
    } else F.through(main);
    if (F.rev > 2) F.lofts(R.int(1, 3));
    F.knit(2);
  },
});
// Free ground with long sight: swells, a few tables of rock, and things worth walking to
Forms.add('open', {
  weight: 1,
  fits: q => (q.hi - q.lo < 4 ? 1.2 : 0.4),
  plan(F) {
    const R = F.R, y = F.lo < 1.5 ? max(0.45, F.lo) : (F.lo + F.hi) / 2, amp = y < 1.5 ? 0.7 : R.rnd(1.8, 3.4), a0 = R.rnd(TAU), P = [];
    F.op(new Swell(F.blob(0, 0, 46, { wob: 0.08 }), y, amp, { s: F.s(), f: R.rnd(0.016, 0.026) }));
    for (let k = R.int(2, 4); k > 0; k--) {
      const a = R.rnd(TAU), d = R.rnd(14, 42);
      F.level(F.blob(sin(a) * d, cos(a) * d, R.rnd(4, 9), { a: R.rnd(1, 1.9), yaw: R.rnd(TAU), wob: 0.2 }), y + R.pick([3, 4.5, 6]), { m: 1, run: 1.4 });
    }
    const n = F.mains.length;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / (n + 1), sx = R.pick([-1, 1]) * R.rnd(5, 14), q = lerp(-40, 40, t);
      P.push(F.main(i, sx, q, y + R.rnd(-0.3, 0.8), 13.5));
    }
    F.through(P);
    for (let k = 0, i = 0; k < 30 && i < 4; k++) {
      const a = a0 + i * 1.6 + R.rnd(-0.3, 0.3), d = R.rnd(26, 40), r = R.rnd(8, 12.5), x = sin(a) * d, z = cos(a) * d;
      if (F.places.some(p => hypot(p.lx - x, p.lz - z) < p.r + r + 6) || F.ports.some(p => hypot(p.lx - x, p.lz - z) < r + 4)) continue;
      F.place(x, z, y + R.rnd(-0.4, 1.2), r);
      i++;
    }
    if (F.rev > 2) F.lofts(R.int(0, 2));
    F.knit(3);
  },
});
// Where one comes ashore: low ground with black water behind, and the road leading in. The first cliff of the country is already in sight
Forms.add('landing', {
  first: true,
  plan(F) {
    const R = F.R, y = F.y, r = F.mains[0].def ? F.mains[0].def.r : 12, s = R.pick([-1, 1]);
    F.op(new Swell(F.blob(0, 0, 46, { wob: 0.1 }), y + 0.1, 0.5, { s: F.s(), fade: 9 }));
    const g = F.main(0, 0, -22 + (r > 18 ? 4 : 0), y, r, {}), P = [g];
    for (let i = 1; i < F.mains.length; i++) P.push(F.main(i, s * R.rnd(6, 12), 22, y + 0.1, 11.5));
    const cross = F.mains.length > 1 ? null : F.place(s * R.rnd(4, 9), 20, y + R.rnd(0, 0.5), 9.5, { want: ['quiet', 'vista', 'fight'] });
    if (cross) P.push(cross);
    if (cross) F.through([g, cross], { each: () => ({ main: true }) });
    else F.through(P);
    // a table of rock to climb on either hand, and somebody else's landing
    F.level(F.blob(-s * R.rnd(27, 34), R.rnd(4, 20), R.rnd(9, 13), { a: R.rnd(1, 1.5), yaw: R.rnd(TAU), wob: 0.2 }), y + R.pick([4.5, 6]), { m: 1, run: 1.4 });
    F.place(-s * R.rnd(26, 31), R.rnd(6, 16), y + 5, 7.5, { set: 'perch', want: ['treasure', 'vista', 'quiet'] });
    F.place(s * R.rnd(33, 38), R.rnd(-14, 0), y, R.rnd(7.5, 9.5));
    F.knit(1);
  },
});
// The end of a region: the keeper's floor alone in black water, and one road to it
Forms.add('threshold', {
  last: true,
  plan(F) {
    const y = F.gate.y, n = F.mains.length;
    F.level(F.blob(0, 0, 60, { wob: 0.05 }), DEEP2, { run: 6 });
    const P = [];
    for (let i = 0; i < n; i++) P.push(F.main(i, i === n - 1 ? 0 : 6, i === n - 1 ? 9 : -26, y, 17.5, { set: 'court' }));
    for (const p of P) F.level(F.blob(p.lx, p.lz, p.r + 6, { wob: 0.08 }), y, { m: 1, run: 5 });
    F.through(P);
  },
});
