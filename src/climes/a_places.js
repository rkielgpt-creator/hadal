// ───────────────────────── ways to lay out a place of a clime, with whatever things it has. A clime says which things, and adds places of its own where that is not enough ─────────────────────────
//   const P = Places('vents', 'vents.tar');
//   P.avenue('nodders', 'The Nodding Row', { m: 'tar_pump', side: 4.6 });
// m, big, small…: one name or a list to draw from. All of them: kind, r, foes, set, name; nacre: how much may lie there; sign: whether something is written there
const Places = (region, clime) => {
  const one = (c, m) => (Array.isArray(m) ? c.pick(m) : m),
    add = (id, name, kind, o, build) => Rooms.add(clime + '.' + id, { region, clime, kind, name, r: o.r || [11, 14], ...(o.set ? { set: o.set } : {}), ...(o.weight ? { weight: o.weight } : {}), ...(o.outline ? { outline: o.outline } : {}), ...(o.dress ? { dress: o.dress } : {}), foes: o.foes || (kind === 'fight' ? [3, 5] : kind === 'treasure' ? [2, 5] : [0, 2]), build }),
    // something to find, more where it is a treasure
    find = (c, o, x, z) => { if (o.rich || c.chance(o.nacre === undefined ? 0.5 : o.nacre)) c.nacre(o.rich ? c.int(40, 90) : c.int(8, 28), x, z); },
    // round about it, each in a sector of its own, clear of the ways
    round = (c, l, n, r0, r1, k = [0.8, 1.1], from = c.rnd(TAU)) => { for (let i = 0; i < n && l; i++) { const a = from + (i / n) * TAU + c.rnd(-0.25, 0.25), d = c.r * c.rnd(r0, r1); if (!c.inWay(sin(a) * d, cos(a) * d, 1.1)) c.place(one(c, l), sin(a) * d, cos(a) * d, { yaw: c.rnd(TAU), s: c.rnd(...k) }); } },
    // the heading over against the way in that is clear of every way out
    far = (c, gap = 0.5) => { const a = c.in.yaw + PI; let b = a; for (let i = 0; i < 18 && !c.clearOf(b, gap); i++) b = a + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 0.22; return b; };
  return {
    add, one, find, round, far,
    // the foot of the great sight of a landscape, which is seen from two hundred metres (Climes.sight). Whoever walks there finds a lantern and something worth the way.
    // m: its model, s: how large it stands, h: how high it is, light: { h, c, s } the light on it that calls; front: it looks at whoever comes in; air: it hangs; under: the lantern stands beneath it; says: what is written there
    sight(name, o) {
      return Rooms.add(clime + '.sight', {
        region, clime, name, kind: 'vista', anchor: true, once: true, r: [14, 17], set: 'open', foes: o.foes || [2, 5], dress: { grow: 0.6, wall: 0.4 }, sight: { m: o.m, s: o.s || 1, y: o.y || 0, h: o.h, light: o.light, air: o.air, front: o.front },
        build(c) {
          const a = c.in.yaw, u = sin(a), v = cos(a), d = max(o.off || 6, c.r * 0.55);
          c.focus(0, 0);
          if (o.under) c.beacon(0, 0, a);
          else c.beacon(u * d + v * 2.6, v * d - u * 2.6, a);
          if (o.lamp) for (const q of [-1, 1]) c.place(o.lamp, u * (d + 2) + v * q * 4.4, v * (d + 2) - u * q * 4.4, { yaw: a });
          round(c, o.round, o.n || 6, 0.62, 0.9);
          // behind it, or at its feet if it has a front
          const far = o.under ? 2.4 : o.front ? (o.off || 6) * 0.8 : -(o.off || 6) - 1;
          c.nacre(c.int(60, 120), u * far, v * far);
          c.sign(o.says || '*', u * (d - 1.4) - v * 1.6, v * (d - 1.4) + u * 1.6, a + PI);
          if (o.more) o.more(c, u, v);
          c.foes(-u * 3, -v * 3, c.r * 0.6);
        },
      });
    },
    // one great thing in the middle, some that belong to it round about
    middle(id, name, o) {
      return add(id, name, o.kind || 'vista', { set: 'open', ...o }, c => {
        if (o.mound) c.floor(o.mound, c.r * 0.5, c.r * 0.45);
        c.landmark(one(c, o.m), 0, o.z === undefined ? 1.2 : o.z, { s: c.rnd(...(o.s || [1, 1.15])), yaw: (o.turn || 0) + atan2(c.in.x, c.in.z) });
        round(c, o.round, o.n || 5, 0.55, 0.82);
        if (o.lamp) for (const q of [-1, 1]) { const a = c.in.yaw + q * 0.6; c.place(o.lamp, sin(a) * c.r * 0.62, cos(a) * c.r * 0.62, { yaw: a + PI }); }
        if (o.light) c.light([0, 1.4, 0], o.light, 6);
        find(c, o, 0.4, -(o.off || 2.4));
        if (o.sign) c.sign('*', 0.8, -(o.off || 2.4) - 0.8, 0);
        c.foes(0, -c.r * 0.35, c.r * 0.5);
      });
    },
    // the road goes on between two rows of them
    avenue(id, name, o) {
      return add(id, name, o.kind || 'vista', { set: 'open', ...o }, c => {
        const a = c.out ? c.out.yaw : 0, u = sin(a), v = cos(a), n = o.n || 4, w = o.side || 4.4;
        for (let i = 0; i < n; i++) for (const q of [-1, 1]) { const t = (i - (n - 1) / 2) * c.r * (o.step || 0.42); c.place(one(c, o.m), u * t + v * q * w, v * t - u * q * w, { yaw: o.along ? a : a - (q * PI) / 2, s: c.rnd(...(o.s || [0.92, 1.12])) }); }
        c.focus(u * c.r * 0.5, v * c.r * 0.5);
        if (o.end) c.landmark(o.end, u * c.r * 0.8, v * c.r * 0.8, { yaw: a });
        find(c, o, 0, 0);
        c.foes(0, 0, c.r * 0.55);
      });
    },
    // rows with gaps, cover to fight between
    rows(id, name, o) {
      return add(id, name, 'fight', { r: [12, 15], ...o }, c => {
        const R = c.r, a = c.rnd(TAU), dx = o.dx || 4.6, dz = o.dz || 3.9;
        for (let r = -2; r <= 2; r++) for (let i = -3; i <= 3; i++) {
          const p = i * dx + (r & 1 ? dx * 0.4 : 0), q = r * dz, x = p * cos(a) + q * sin(a), z = -p * sin(a) + q * cos(a);
          if (hypot(x, z) > R * 0.8 || c.inWay(x, z, 1.1) || c.chance(o.gaps || 0.35)) continue;
          c.place(one(c, o.m), x, z, { yaw: o.any ? c.rnd(TAU) : a + c.rnd(-0.12, 0.12), s: c.rnd(...(o.s || [0.9, 1.12])) });
        }
        if (o.big) c.landmark(o.big, sin(a) * R * 0.75, cos(a) * R * 0.75, {});
        else c.focus(0, 0);
        c.foes(0, 0, R * 0.6);
      });
    },
    // against the far side: a front to walk up to
    front(id, name, o) {
      return add(id, name, o.kind || 'quiet', o, c => {
        const b = far(c), d = c.r * (o.at || 0.72);
        c.landmark(one(c, o.m), sin(b) * d, cos(b) * d, { yaw: b + PI + (o.turn || 0), s: c.rnd(...(o.s || [1, 1.12])) });
        if (o.lamp) for (const q of [-1, 1]) c.place(o.lamp, sin(b) * (d - 3) + cos(b) * q * (o.wide || 2.6), cos(b) * (d - 3) - sin(b) * q * (o.wide || 2.6), { yaw: b + PI });
        round(c, o.round, o.n || 3, 0.5, 0.75);
        if (o.light) c.light([sin(b) * (d - 2), 1.8, cos(b) * (d - 2)], o.light, 7);
        find(c, o, sin(b) * (d - (o.off || 2.4)), cos(b) * (d - (o.off || 2.4)));
        if (o.sign !== false) c.sign('*', sin(b) * (d - 3.2) + 0.8, cos(b) * (d - 3.2), b);
        c.foes(0, 0, c.r * 0.5);
      });
    },
    // they stand in a ring round something
    ring(id, name, o) {
      return add(id, name, o.kind || 'treasure', { r: [9, 13], ...o }, c => {
        const n = c.int(...(o.n || [6, 8])), r = c.r * (o.at || 0.66);
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.3; if (!c.inWay(sin(a) * r, cos(a) * r, 0.8)) c.place(one(c, o.m), sin(a) * r, cos(a) * r, { yaw: a + PI + (o.turn || 0), s: c.rnd(...(o.s || [0.95, 1.08])) }); }
        if (o.big) c.landmark(one(c, o.big), 0, 0.6, {});
        else c.focus(0, 0);
        if (o.light) c.light([0, 1, 0], o.light, 7);
        find(c, { rich: !o.kind || o.kind === 'treasure', ...o }, 0.2, -1.2);
        c.foes(0, 0, c.r * 0.45);
      });
    },
    // small: one thing somebody left, and what lies round it
    spot(id, o) {
      return add(id, '', 'spot', { r: [4, 10], foes: [0, 2.4], weight: 1.4, ...o }, c => {
        const l = c.lie(), a = o.brink && l.drop > 1 ? l.low : c.rnd(TAU), d = o.brink ? c.r * 0.3 : 0;
        c.landmark(one(c, o.m), sin(a) * d, cos(a) * d, { yaw: o.brink ? a : c.rnd(TAU), s: c.rnd(...(o.s || [0.95, 1.2])) });
        if (o.lamp) c.place(o.lamp, sin(a) * d + cos(a) * (o.gap || 1.5), cos(a) * d - sin(a) * (o.gap || 1.5), { yaw: a });
        if (o.round) for (let i = c.int(2, 4); i > 0; i--) { const b = i * 1.9 + c.rnd(-0.4, 0.4), e = c.rnd(o.from || 2.4, max((o.from || 2.4) + 0.2, c.r * 0.75)); if (!c.inWay(sin(b) * e, cos(b) * e, 0.7)) c.place(one(c, o.round), sin(b) * e, cos(b) * e, { yaw: c.rnd(TAU), s: c.rnd(0.7, 1.1) }); }
        if (o.sign && c.chance(0.5)) c.sign('*', sin(a) * (d - 1), cos(a) * (d - 1), a);
        find(c, { nacre: 0.42, ...o }, sin(a + 2.2) * 1.8, cos(a + 2.2) * 1.8);
        c.foes(0, 0, c.r * 0.6);
      });
    },
  };
};
