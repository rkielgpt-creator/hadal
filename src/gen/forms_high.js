// ───────────────────────── great forms with floors above floors ─────────────────────────
// Two rims, a floor far below, bridges from side to side, ledges half way down
Forms.add('gorge', {
  weight: 1.3,
  fits: q => (q.hi >= 9 ? 2.2 : q.hi >= 6 ? 1 : 0.25),
  plan(F) {
    const R = F.R, rim = max(F.hi, 9.6), low = F.ports.filter(p => p.y <= rim - 6.5), floor = low.length ? min(...low.map(p => p.y)) : max(0.3, rim - R.pick([9, 10.5, 12, 13.5])), ledge = cm(lerp(floor, rim, R.rnd(0.45, 0.6))),
      // it lies across the road, more or less
      g = PI / 2 + R.rnd(-0.55, 0.55), ux = sin(g), uz = cos(g), at = (t, o) => [ux * t + uz * o, uz * t - ux * o], s = R.pick([-1, 1]), bend = R.rnd(5, 10) * s, f = R.rnd(0.045, 0.07),
      mid = t => bend * sin(t * f * 2.2 + (s > 0 ? 0.6 : 2)) * 0.8 + R0(t), n0 = F.s();
    function R0(t) {
      return 4 * gnoise(t * 0.05 + n0, 3);
    }
    F.level(F.blob(0, 0, 50, { wob: 0.07 }), rim, { m: 1, run: 1.6 });
    // the cut in two steps: a wider one down to the ledges, whose width comes and goes, and the narrow one down to the floor
    const T = [];
    for (let t = -56; t <= 56; t += 7) T.push(t);
    const bulge = R.rnd(-16, 16), half = t => R.rnd(5.6, 7.2) + 6.5 * exp(-(((t - bulge) / 11) ** 2)), W1 = T.map(half);
    for (const o of [-1, 1]) F.level(F.band(T.map((t, i) => [...at(t, mid(t) + o * 3), W1[i] + max(0.6, 5.2 * gnoise(t * 0.045 + o * 50, n0) + 3)]), { wob: 1.4 }), ledge, { m: -1, run: 1.5 });
    F.level(F.band(T.map((t, i) => [...at(t, mid(t)), W1[i]]), { wob: 1.5, f: 0.09 }), floor, { m: -1, run: 1.6 });
    for (const p of low) F.level(F.band([[...at(bulge, mid(bulge)), 5], [p.lx * 0.55, p.lz * 0.55, R.rnd(4, 5.5)], [p.lx * 1.3, p.lz * 1.3, 6]], { wob: 1.4 }), p.y, { m: -1, run: 1.5 });
    // on either rim, and at the bottom where it widens
    const near = F.in ? sign((F.in.lx * uz - F.in.lz * ux) || 1) : -1, tb = bulge + R.pick([-1, 1]) * R.rnd(15, 22), rimAt = (o, t) => at(t, mid(t) + o * (W1[clamp(Math.round((t + 56) / 7), 0, 16)] + 16)),
      M = F.mains.length, outLow = low.includes(F.out), A = F.place(...rimAt(near, tb + R.rnd(-3, 3)), rim, 10.5, M > 0 ? { main: 0 } : {}), B = F.place(...rimAt(-near, tb + R.rnd(-3, 3)), rim, 10.5, M > 1 && !outLow ? { main: 1 } : {}),
      C = F.place(...at(bulge, mid(bulge)), floor, 11.5, { ...(M > 1 && outLow ? { main: 1 } : {}), low: true });
    if (outLow) {
      F.through([A, C]);
      F.bridge(A, B, { w: 1.5 });
    } else {
      if (F.in) F.road(F.in, A, { main: true });
      F.bridge(A, B, { main: true, w: 1.7 });
      if (F.out) F.road(B, F.out, { main: true });
      F.road(A, C, { w: 2 });
    }
    F.road(C, B, { w: 1.7 });
    // things on the ledges, and one more place along the bottom
    const k = -sign(bulge || 1) * R.rnd(26, 34);
    F.place(...at(k, mid(k)), floor, 6.4, { spot: true });
    for (const o of [-1, 1]) {
      const t = R.rnd(-30, 30), w = W1[clamp(Math.round((t + 56) / 7), 0, 16)];
      F.place(...at(t, mid(t) + o * (w + 3)), ledge, 3.6, { spot: true, shy: true, set: 'perch', rim: 0.6 });
    }
    F.lower = { at, mid, ledge, floor, rim, W1 };
    if (F.rev > 2) F.lofts(R.pick([1, 1, 2]));
    F.knit(1);
  },
  // a second, lower crossing where the ledges face each other
  after(F, W) {
    const { at, mid, ledge } = F.lower;
    for (const t of [-34, 34, -22, 22, 0]) {
      const c = at(t, mid(t)), ends = [-1, 1].map(o => {
        for (let d = 3; d < 17; d += 0.5) {
          const p = at(t, mid(t) + o * d), w = F.world(...p);
          if (abs(W.land(...w) - ledge) < 0.3 && abs(W.land(...F.world(...at(t, mid(t) + o * (d + 1.2)))) - ledge) < 0.3) return [...p, ledge + 0.02];
        }
        return null;
      });
      if (!ends[0] || !ends[1] || F.decks.some(d => hypot(d.mid[0] - F.world(...c)[0], d.mid[1] - F.world(...c)[1]) < 9)) continue;
      F.deck([ends[0], [...c, ledge - 0.25], ends[1]], 1.1, { kind: 'rope', rail: 0.8, posts: false, frail: 0.35 });
      break;
    }
  },
});
// A high road on piers over a drowned plain, broken in the middle, and another life underneath it. The main road takes it where it comes in high,
// and goes down and up again at the gap; where it comes in low it passes underneath
Forms.add('viaduct', {
  weight: 1.2,
  fits: q => (q.lo < 2 ? 2 : q.lo < 4 ? 0.6 : 0.05) * (q.ports > 1 ? 1 : 0.1) * (q.hi > 6 ? 1.6 : 1),
  plan(F) {
    const R = F.R, y = max(0.35, min(F.lo, 1.5)), s = R.pick([-1, 1]), M = F.mains.length, inn = F.in, out = F.out, up = p => !!p && p.y > y + 5, top = max(y + R.pick([9, 9, 10.5]), F.hi), skew = R.rnd(0.5, 0.9) * s,
      // where its two ends stand: at a road that comes in high, else out of the way of the one that comes in low
      end = (p, a0) => {
        const a = p ? atan2(p.lx, p.lz) + (up(p) ? 0 : skew) : a0, d = p && up(p) ? hypot(p.lx, p.lz) - 12 : 36;
        return [sin(a) * d, cos(a) * d, up(p) ? p.y : top, a];
      }, E = end(inn, PI), G = end(out, E[3] + PI);
    F.op(new Swell(F.blob(0, 0, 47, { wob: 0.08 }), y, 0.6, { s: F.s(), fade: 8 }));
    const foot = (e, p) => {
      F.level(F.blob(e[0], e[1], 13, { wob: 0.13, a: R.rnd(1, 1.3), yaw: e[3] }), e[2], { m: 1, run: 1.5 });
      return F.place(e[0], e[1], e[2], 8.6, { rim: 1.6, want: ['quiet', 'vista', 'treasure'] });
    };
    const A = foot(E, inn), B = foot(G, out), ax = B.lx - A.lx, az = B.lz - A.lz, l = hypot(ax, az), ux = ax / l, uz = az / l, at = (t, o) => [A.lx + ux * t + uz * o, A.lz + uz * t - ux * o];
    // below: a place on either side of the piers
    const g0 = l * R.rnd(0.4, 0.47), g1 = g0 + R.rnd(9, 12), t0 = R.rnd(0.3, 0.7),
      C = F.place(...at((g0 + g1) / 2, s * (R.rnd(15, 18) + (F.rev > 1 ? 3 : 0))), y, 12.5, { ...(M > 0 ? { main: 0 } : {}), low: true }), D = F.place(...at(l * t0, -s * R.rnd(20, 25)), y, 11, { ...(M > 1 ? { main: 1 } : {}), low: true });
    F.high = { A, B, C, at, l, g0, g1, y, s, inn: up(inn), out: up(out) };
    if (inn) F.road(inn, up(inn) ? A : C, { main: true, w: 2.2 });
    if (M > 1) F.road(C, D, { main: true });
    if (out) F.road(up(out) ? B : M > 1 ? D : C, out, { main: true, w: 2.2 });
    F.place(...at(l * (t0 < 0.5 ? 0.84 : 0.16), -s * R.rnd(16, 22)), y, 6.5, { spot: true });
    if (F.rev > 2) F.lofts(R.int(1, 2), [[A.lx, A.lz, B.lx, B.lz, 4.6]]);
    F.knit(2, [[A, C], [B, C]]);
  },
  after(F, W) {
    const { A, B, C, at, l, g0, g1, y, s, inn, out } = F.high, R = F.R, kind = ({ kelp: 'root', vents: 'iron' })[F.id] || 'stone', w = 1.9, h = t => lerp(A.y, B.y, sat((t - 9) / max(1, l - 18))) + 0.02, g = p => W.land(...F.world(...p));
    // how far out from either end its table of rock reaches
    const far = k => {
      for (let d = 3; d < 22; d += 0.5) if (g(at(k ? l - d : d, 0)) < (k ? B : A).y - 0.6) return d - 1;
      return 8;
    }, a = far(0), b = l - far(1), way = (t0, t1) => {
      const n = max(2, Math.round((t1 - t0) / 5)), p = [];
      for (let i = 0; i <= n; i++) p.push([...at(lerp(t0, t1, i / n), 0), h(lerp(t0, t1, i / n))]);
      return p;
    };
    if (g0 - a < 6 || b - g1 < 6) return;
    F.deck(way(a, g0), w, { kind, rail: 0.75, name: 'viaduct' });
    F.deck(way(g1, b), w, { kind, rail: 0.75, name: 'viaduct' });
    // From the side of a stretch down along it to the plain, with a landing half way. On either side of it, either way along it, wherever the plain is free; and the
    // two stairs never cross
    const taken = [], full = F.places.filter(p => p.r && p.tpl), drop = (t, d0) => {
      const top = h(t), rise = top - y, run = rise / 0.72, m = run / 2, free = (d, s, old) => {
        const o = s * (w + 1.35);
        if (taken.some(k => k.s === s && min(t, t + d * (run + 4)) < k.b + 1.5 && max(t, t + d * (run + 4)) > k.a - 1.5)) return false;
        for (let q = 0; q <= run + 4; q += 1.2) {
          const e = q < m ? q : q < m + 1.8 ? m : min(run, q - 1.8), l = top - e * 0.72;
          const c = at(t + d * q, o);
          if (!old && full.some(p => hypot(p.lx - c[0], p.lz - c[1]) < p.r + (Rooms.defs[p.tpl].built ? 1.4 : 0.8))) return false; // not down onto what stands in somebody's place, and there may be a tower as high as the road
          for (const v of [o - 1, o + 1]) if (g(at(t + d * q, v)) > (q > run ? y + 0.9 : max(y + 0.9, l - 0.4))) return false;
        }
        return abs(g(at(t + d * (run + 1.8), o)) - g(at(t + d * (run + 3.4), o))) < 0.6;
      }, ways = [[d0, s], [-d0, s], [d0, -s], [-d0, -s]];
      let way = ways.find(q => free(...q));
      if (!way && F.fresh) throw new Error('form: no room for a stair from the high road');
      if (!way) way = ways.find(q => free(...q, true)) || ((taken.length = 0), ways.find(q => free(...q, true)) || ways[0]); // a country that was begun long ago keeps its high road
      const [d, s_] = way, o = s_ * (w + 1.35), p2 = at(t + d * m, o), p3 = at(t + d * (m + 1.8), o), p4 = at(t + d * (run + 1.8), o);
      taken.push({ s: s_, a: min(t, t + d * (run + 4)), b: max(t, t + d * (run + 4)) });
      F.deck([[...at(t, s_ * (w - 0.2)), top], [...at(t, o), top]], 1.25, { kind: 'auto', rail: false, posts: false }); // its legs would stand in the stair
      F.deck([[...at(t - d * 1.2, o), top], [...at(t + d * 0.1, o), top], [...p2, top - rise / 2], [...p3, top - rise / 2], [...p4, g(p4) + 0.02]], 1.15, { kind: 'auto', steps: true, rail: true });
      return at(t + d * (run + 3), o);
    };
    const link = (p, main, back) => {
      const e = F.world(...p), k = { kind: 'road', a: back ? p : C, b: back ? C : p, w: 2, main: main && F.road_ >= 0, via: [], n: F.links.length };
      p[2] = cm(g(p));
      k.ha = k.hb = back ? atan2(C.x - e[0], C.z - e[1]) : atan2(e[0] - C.x, e[1] - C.z);
      C.doors.push(k);
      if (k.main && back) C.inn = k;
      else if (k.main) C.outt = k;
      F.trace(k, W);
      F.links.push(k);
      const t = F.pave(k);
      F.ways.push(...t);
      F.ops.push(...t);
    };
    link(drop(g0 - 1.6, -1), inn, true);
    link(drop(g1 + 1.6, 1), out);
    // whoever is brave takes the ring over the gap
    const c = F.world(...at((g0 + g1) / 2, 0)), p = F.world(...at(g0 - 1, 0)), q = F.world(...at(g1 + 1, 0));
    if (g1 - g0 < 13) F.decks.push({ mid: c, o: { t: 'swing', x: cm(c[0]), z: cm(c[1]), y: cm(max(h(g0), h(g1)) + 6.2), a: [cm(p[0]), cm(p[1]), cm(h(g0))], b: [cm(q[0]), cm(q[1]), cm(h(g1))] } });
  },
});
// The spine of the country: a road along the crest with a drop on either hand, and other ways along its feet
Forms.add('ridge', {
  weight: 1,
  fits: q => (q.lo > 8 ? 0.4 : 1) * (q.ports > 1 ? 1 : 0.1),
  plan(F) {
    const R = F.R, lo = max(0.35, F.lo), top = max(lo + R.pick([9, 10.5, 12]), F.hi), P = F.in || F.gate, Q = F.out || { lx: -P.lx, lz: -P.lz, y: lo }, s = R.pick([-1, 1]), n0 = F.s(), bend = R.rnd(7, 15) * s;
    F.op(new Swell(F.blob(0, 0, 47, { wob: 0.08 }), lo + 0.2, lo < 1.5 ? 0.6 : 1.4, { s: F.s(), fade: 8 }));
    const at = t => {
      const x = lerp(P.lx * 0.72, Q.lx * 0.72, t), z = lerp(P.lz * 0.72, Q.lz * 0.72, t), l = hypot(Q.lx - P.lx, Q.lz - P.lz) || 1, o = bend * sin(t * PI) + 5 * gnoise(t * 3 + n0, 1);
      return [x + ((Q.lz - P.lz) / l) * o, z - ((Q.lx - P.lx) / l) * o];
    }, T = [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 1], b0 = R.rnd(0.26, 0.38), b1 = R.rnd(0.66, 0.78), wide = t => 3.4 + 1.6 * gnoise(t * 5, n0) + 8.5 * (exp(-(((t - b0) / 0.09) ** 2)) + exp(-(((t - b1) / 0.09) ** 2)));
    // a lower shoulder along it, broken here and there, then the crest
    F.level(F.band(T.map(t => [...at(t), wide(t) + 5 + 4 * gnoise(t * 4 + 9, n0)]), { wob: 2.4 }), cm(lerp(lo, top, 0.45)), { m: 1, run: 1.5 });
    F.level(F.band(T.map(t => [...at(t), wide(t)]), { wob: 1.2 }), top, { m: 1, run: 1.5 });
    const M = F.mains.length, A = F.place(...at(b0), top, 10.5, { set: 'perch', ...(M > 0 ? { main: 0 } : {}) }), B = F.place(...at(b1), top, 10.5, { set: 'perch', ...(M > 1 ? { main: 1 } : { want: ['vista', 'quiet', 'treasure'] }) });
    if (F.in) F.road(F.in, A, { main: true });
    F.road(A, B, { main: true, w: 2 });
    if (F.out) F.road(B, F.out, { main: true });
    // under it on both sides
    const side = (t, o) => {
      const [x, z] = at(t), l = hypot(Q.lx - P.lx, Q.lz - P.lz) || 1;
      return [x + ((Q.lz - P.lz) / l) * o, z - ((Q.lx - P.lx) / l) * o];
    };
    const U = F.place(...side(R.rnd(0.3, 0.5), s * -27), lo, 11, { low: true }), V = F.place(...side(R.rnd(0.5, 0.7), s * 27), lo, 10, { low: true });
    F.road(A, U, { w: 1.8 });
    F.road(B, V, { w: 1.8 });
    if (F.rev > 2) F.lofts(R.int(1, 3));
    F.knit(1);
  },
});
// Rings of steps going down to a floor where something waits. Three metres from ring to ring: down is a leap, up is by the stairs
Forms.add('bowl', {
  weight: 0.9,
  fits: q => 1,
  plan(F) {
    const R = F.R, n = R.pick([3, 3, 4]), rim = max(F.hi, 0.4 + n * 3), floor = cm(rim - n * 3), M = F.mains.length, r0 = R.rnd(14.5, 16.5), a0 = R.rnd(TAU), ox = R.rnd(-4, 4), oz = R.rnd(-4, 4);
    F.level(F.blob(0, 0, 49, { wob: 0.08 }), rim, { m: 1, run: 1.6 });
    for (let i = n - 1; i >= 0; i--) {
      const r = r0 + i * R.rnd(6, 7.4), k = i ? R.rnd(0, 3) : 0;
      F.level(F.blob(ox + sin(a0 + i) * k, oz + cos(a0 + i) * k, r, { wob: 0.05, a: R.rnd(0.94, 1.12), yaw: a0 }), cm(floor + i * 3), { m: -1, run: 1.3 });
    }
    // part of the seats has fallen in
    const b = a0 + R.rnd(1, 4);
    F.level(F.blob(ox + sin(b) * (r0 + 10), oz + cos(b) * (r0 + 10), R.rnd(6, 9), { wob: 0.3 }), cm(floor + 3), { m: -1, run: 5 });
    const low = F.ports.filter(p => p.y < rim - 4);
    for (const p of low) F.level(F.band([[ox, oz, 4], [p.lx * 0.6, p.lz * 0.6, 4.2], [p.lx * 1.3, p.lz * 1.3, 6]], { wob: 1.2 }), max(floor, p.y), { m: -1, run: 1.5 });
    const C = F.place(ox, oz, floor, 13, { ...(M ? { main: 0 } : {}), want: ['fight'], low: true }), a1 = F.in ? atan2(F.in.lx, F.in.lz) : a0, far = R.pick([-1, 1]);
    const P = [C];
    if (M > 1) P.push(F.main(1, sin(a1 + PI + far * 0.7) * 43, cos(a1 + PI + far * 0.7) * 43, rim, 10));
    F.through(P);
    for (const a of [a1 + far * 1.5, a1 - far * 1.2]) F.place(sin(a) * 43, cos(a) * 43, rim, R.rnd(8, 10));
    F.place(ox + sin(b + PI) * (r0 + 9), oz + cos(b + PI) * (r0 + 9), cm(floor + 3), 2.9, { spot: true, shy: true, set: 'perch', rim: 0.4 });
    F.knit(2);
  },
});
// Narrow lanes between blocks as high as houses, and a second way over the tops
Forms.add('warren', {
  weight: 1.2,
  fits: q => (q.hi - q.lo < 5 ? 1.5 : 0.5),
  plan(F) {
    const R = F.R, y = max(0.4, F.lo), M = F.mains.length, s = R.pick([-1, 1]), size = R.rnd(17, 21), lane = R.rnd(1.6, 2), tops = R.pick([[4.5, 4.5, 6], [4.5, 6, 6], [6, 6, 7.5]]);
    F.maze = F.op(new Maze(F.blob(0, 0, 45, { wob: 0.08 }), size, lane, y, k => y + tops[floor(k * 2.999)], { s: F.s() }));
    const P = [];
    for (let i = 0; i < M; i++) P.push(F.main(i, s * (i & 1 ? -1 : 1) * R.rnd(4, 12), lerp(-34, 34, (i + 1) / (M + 1)), y, 12.5, { set: 'court' }));
    if (!M) P.push(F.place(0, 0, y, 12, { set: 'court' }));
    F.through(P);
    const a0 = R.rnd(TAU);
    for (let k = 0, i = 0; k < 24 && i < 3; k++) {
      const a = a0 + i * 2.1 + R.rnd(-0.5, 0.5), d = R.rnd(24, 38), r = R.rnd(6, 9.5), x = sin(a) * d, z = cos(a) * d;
      if (F.places.some(p => hypot(p.lx - x, p.lz - z) < p.r + r + 5) || F.ports.some(p => hypot(p.lx - x, p.lz - z) < r + 5)) continue;
      F.place(x, z, y, r, { set: 'court', ...(r < 7.4 ? { spot: true } : {}) });
      i++;
    }
    F.knit(3);
  },
  // planks from top to top, wherever two blocks face each other over a lane, and a few ladders up
  after(F, W) {
    const R = F.R, z = F.maze, y = z.floor, tops = [], B = z.size, seen = new Set();
    for (let x = -42; x <= 42; x += 3) for (let k = -42; k <= 42; k += 3) {
      const [a, b] = F.world(x, k), h = W.land(a, b);
      if (h < y + 3 || hypot(x, k) > 42 || [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].some(o => abs(W.land(a + o[0], b + o[1]) - h) > 0.4)) continue;
      tops.push({ x: a, z: b, h });
    }
    // which of these belong to one block: near each other at one height
    let id = 0;
    for (const t of tops) if (t.id === undefined) {
      const q = [t];
      t.id = id++;
      for (const a of q) for (const b of tops) if (b.id === undefined && hypot(a.x - b.x, a.z - b.z) < 4.4 && abs(a.h - b.h) < 0.4 && abs(W.land((a.x + b.x) / 2, (a.z + b.z) / 2) - a.h) < 0.5) (b.id = a.id), q.push(b);
    }
    const pairs = [];
    for (const a of tops) for (const b of tops) {
      if (a.id >= b.id) continue;
      const d = hypot(a.x - b.x, a.z - b.z);
      if (d < 12.5 && abs(a.h - b.h) < d * 0.3 && W.land((a.x + b.x) / 2, (a.z + b.z) / 2) < min(a.h, b.h) - 2.6) pairs.push([d + R.rnd(0, 2), a, b]);
    }
    pairs.sort((a, b) => a[0] - b[0]);
    let n = 0;
    const set = Array.from({ length: id }, (_, i) => i), root = i => (set[i] === i ? i : root(set[i]));
    for (const [, a, b] of pairs) {
      const key = a.id + ':' + b.id;
      if (n > 11 || seen.has(key) || (root(a.id) === root(b.id) && !R.chance(0.2))) continue;
      seen.add(key);
      set[root(a.id)] = root(b.id);
      const d = hypot(a.x - b.x, a.z - b.z), u = (b.x - a.x) / d, v = (b.z - a.z) / d;
      let s0 = 0, s1 = d;
      while (s0 < d && W.land(a.x + u * (s0 + 0.5), a.z + v * (s0 + 0.5)) > a.h - 0.5) s0 += 0.5;
      while (s1 > 0 && W.land(a.x + u * (s1 - 0.5), a.z + v * (s1 - 0.5)) > b.h - 0.5) s1 -= 0.5;
      s0 = max(0, s0 - 0.9);
      s1 = min(d, s1 + 0.9);
      if (s1 - s0 < 2) continue;
      F.decks.push({ mid: [a.x + (u * (s0 + s1)) / 2, a.z + (v * (s0 + s1)) / 2], o: { t: 'strip', p: [[cm(a.x + u * s0), cm(a.z + v * s0), cm(a.h + 0.03), 1], [cm(a.x + u * s1), cm(a.z + v * s1), cm(b.h + 0.03), 1]], kind: 'auto', rail: false, posts: false, frail: R.chance(0.2) ? 0.5 : undefined } });
      n++;
    }
    F.tops = { tops, root };
    // ways up: a ladder to every group of tops that is worth it
    const groups = new Map();
    for (const t of tops) groups.set(root(t.id), (groups.get(root(t.id)) || []).concat(t));
    for (const g of [...groups.values()].sort((a, b) => b.length - a.length).slice(0, 3)) {
      const l = { mend: true, w: 1 };
      let made = 0;
      for (const t of R.shuffle(g.slice())) {
        if (made > 1) break;
        for (let k = 0; k < 4 && made < 2; k++) {
          const a = R.rnd(TAU);
          for (let d = 1; d < 9; d += 0.5) {
            const x = t.x + sin(a) * d, z = t.z + cos(a) * d, h = W.land(x, z);
            if (h < y + 0.8 && h > 0) {
              const c = F.climb(l, W, [x, z], [t.x + sin(a) * (d - 2.4), t.z + cos(a) * (d - 2.4)], h, t.h);
              if (c && !F.decks.some(q => hypot(q.mid[0] - c.mid[0], q.mid[1] - c.mid[1]) < 7)) (made++, F.decks.push(c));
              break;
            }
          }
        }
      }
    }
  },
});
// Islands in black water, some joined by necks of sand, some by planks
Forms.add('skerries', {
  weight: 1.1,
  fits: q => (q.hi < 2 ? 2.4 : q.hi < 4 ? 0.6 : 0),
  plan(F) {
    const R = F.R, M = F.mains.length, a0 = R.rnd(TAU), y = 0.5;
    F.level(F.blob(0, 0, 47, { wob: 0.1 }), DEEP2, { run: 7 });
    const isle = (x, z, r, h) => {
      F.level(F.blob(x, z, r + 5.5, { wob: 0.2, a: R.rnd(1, 1.25), yaw: R.rnd(TAU) }), cm(min(h, R.rnd(0.35, 0.8))), { m: 1, run: 5 });
      if (h > 1.5) F.level(F.blob(x + R.rnd(-1, 1), z + R.rnd(-1, 1), r + 2, { wob: 0.14 }), h, { m: 1, run: 1.4 });
    };
    for (const p of F.ports) F.level(F.blob(p.lx, p.lz, 8, { wob: 0.2 }), p.y, { m: 1, run: 5 });
    const P = [];
    for (let i = 0; i < M; i++) {
      const x = R.pick([-1, 1]) * R.rnd(3, 10), z = lerp(-34, 34, (i + 1) / (M + 1));
      isle(x, z, 13, y);
      P.push(F.main(i, x, z, y, 12.5, { low: true }));
    }
    for (let k = 0, i = 0; k < 40 && i < 6; k++) {
      const a = a0 + i * 1.05 + R.rnd(-0.3, 0.3), d = R.rnd(22, 40), r = R.pick([5, 6.5, 8.5, 10.5]), x = sin(a) * d, z = cos(a) * d, h = R.pick([0.5, 0.6, 3.4, 4.6]);
      if (F.places.some(p => hypot(p.lx - x, p.lz - z) < p.r + r + 6) || F.ports.some(p => hypot(p.lx - x, p.lz - z) < r + 7)) continue;
      isle(x, z, r, h);
      F.place(x, z, h, r, { ...(r < 7 ? { spot: true } : {}), ...(h > 2 ? { set: 'perch' } : {}) });
      i++;
    }
    if (!P.length) P.push(F.places[0]);
    F.through(P);
    if (F.rev > 2) F.lofts(R.int(2, 4));
    F.knit(2);
  },
});
