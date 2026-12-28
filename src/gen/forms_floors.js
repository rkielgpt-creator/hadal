// ───────────────────────── great forms that people built over the ground: floors on legs round masts, trunks and chimneys, storey over storey, and another life in the shade below ─────────────────────────
const ROUND = { parish: ['par_mast', 1.5], kelp: ['kel_trunkb', 1.6], vents: ['ven_stack', 1.35] }; // what the floors of a region are built round, and how large it is
Forms.add('floors', {
  weight: 1.7,
  tables: [1, 2],
  fits: q => (q.ports > 1 ? 1 : 0.5) * (q.lo < 2 ? 1.5 : q.lo < 5 ? 1 : 0.3),
  plan(F) {
    const R = F.R, M = F.mains.length, y = max(0.35, min(F.lo, 3.2)), H1 = cm(y + R.pick([5.4, 6, 6.6])), step = R.pick([4.2, 4.5, 4.8]), H = [H1, cm(H1 + step), cm(H1 + 2 * step)], round_ = ROUND[F.M.id], e = round_ && KIT.of(F.M.id).all[round_[0]];
    F.op(new Swell(F.blob(0, 0, 48, { wob: 0.08 }), y, 0.8, { s: F.s(), fade: 8 }));
    // where a road comes in high it comes in on a table of rock, and somebody has made use of that
    const tables = [];
    for (const p of F.ports) {
      if (p.y < y + 3.5) continue;
      const a = atan2(p.lx, p.lz), d = hypot(p.lx, p.lz) - 11;
      F.level(F.blob(sin(a) * d, cos(a) * d, 12.5, { wob: 0.13 }), p.y, { m: 1, run: 1.5 });
      const t = F.place(sin(a) * (d - 3), cos(a) * (d - 3), p.y, 5.6, { spot: true, set: 'perch' });
      F.road(p, t, { w: 2 });
      tables.push(t);
    }
    // on the ground: the main road, and somewhere off it
    const G = [], s = R.pick([-1, 1]);
    for (let i = 0; i < M; i++) G.push(F.main(i, s * (i & 1 ? -1 : 1) * R.rnd(6, 16), lerp(-33, 33, (i + 1) / (M + 1)), y, 12.5, { low: true }));
    if (!M) G.push(F.place(s * R.rnd(4, 14), R.rnd(-10, 10), y, 11, { low: true }));
    if (F.in && F.out && M) F.through(G);
    // floors: each within a gangway's length of one that is there
    const U = [], n = R.int(5, 8), gap = (p, q) => hypot(p.lx - q.lx, p.lz - q.lz) - p.r - q.r;
    for (let k = 0; k < 160 && U.length < n; k++) {
      const a = R.rnd(TAU), d = sqrt(R.next()) * 46, x = sin(a) * d, z = cos(a) * d, r = R.rnd(5.2, 8.2), me = { lx: x, lz: z, r };
      if (F.places.some(p => gap(p, me) < 2.8) || F.ports.some(p => hypot(p.lx - x, p.lz - z) < r + 8)) continue;
      const near = U.filter(q => gap(q, me) < 11.5).sort((p, q) => gap(p, me) - gap(q, me));
      if (U.length && !near.length) continue;
      const can = H.filter((h, i) => (U.length ? near.some(q => abs(q.y - h) < 0.1 + 0.66 * gap(q, me)) : i === 0));
      if (!can.length) continue;
      const h = R.pick(can), trunk = e && r > 5.6 && R.chance(0.62), p = F.place(x, z, h, r, { lift: h - y, set: 'perch', ...(trunk ? { trunk: e.r * round_[1] + 0.4, trunk_: round_[1], round: e } : {}) });
      U.push(p);
      const to = near.filter(q => abs(q.y - h) < 0.1 + 0.7 * gap(q, p));
      if (to.length) F.road(p, to[0], { w: R.rnd(1.1, 1.5) });
      if (to.length > 1 && R.chance(0.6)) F.road(p, to[1], { w: R.rnd(1, 1.4) });
    }
    if (U.length < 3) throw new Error('form: no room for floors');
    // tables join the floor that is nearest to them, and from two or three floors there is a way down
    for (const t of tables) {
      const q = U.filter(q => abs(q.y - t.y) < 0.6 * max(1, gap(q, t))).sort((a, b) => gap(a, t) - gap(b, t))[0];
      if (q && gap(q, t) < 20) F.road(q, t, { w: 1.4 });
    }
    const low = F.places.filter(p => !p.lift && !p.shy && !tables.includes(p)), down = p => {
      const g = low.slice().sort((a, b) => gap(a, p) - gap(b, p))[0] || F.gate;
      F.road(p, g, { w: 1.7 });
    }, first = U.slice().sort((a, b) => a.y - b.y || hypot(a.lx - F.gate.lx, a.lz - F.gate.lz) - hypot(b.lx - F.gate.lx, b.lz - F.gate.lz))[0], last = U.slice().sort((a, b) => hypot(b.lx - first.lx, b.lz - first.lz) - hypot(a.lx - first.lx, a.lz - first.lz))[0];
    down(first);
    down(last);
    if (U.length > 5) down(U.find(p => p !== first && p !== last));
    // something small down between the legs
    for (let k = 0, i = 0; k < 40 && i < 2; k++) {
      const a = R.rnd(TAU), d = R.rnd(18, 44), r = R.rnd(4.5, 7), me = { lx: sin(a) * d, lz: cos(a) * d, r };
      if (F.places.some(p => gap(p, me) < 2.6) || F.ports.some(p => hypot(p.lx - me.lx, p.lz - me.lz) < r + 6)) continue;
      F.place(me.lx, me.lz, y, r, { spot: true, low: true });
      i++;
    }
    F.knit(2);
  },
});
