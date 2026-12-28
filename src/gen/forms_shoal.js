// ───────────────────────── the Shoal's own great forms ─────────────────────────
// Where one leaves the first level: up a tongue of rock with black water on either hand, between the neck bones of the leviathan whose jaw lies behind, on to a
// table from which all of it can be seen for the first time. The road goes on through her ribs, high over the shallows, as pilgrims have hung it there; and
// whoever goes down walks under them.
Forms.add('leviathan', {
  first: true,
  region: 'shoal',
  plan(F) {
    const R = F.R, I = F.in, O = F.out, x0 = I.lx, z0 = I.lz, L = O.lz - z0, hi = cm(R.rnd(9.7, 10.7)), sea = 0.45, tb = 47, s = x0 < 0 ? 1 : -1, at = (t, o) => [x0 + o, z0 + t]; // s: the side with more room
    // shallows from shore to shore, with pools in them
    F.level(F.blob(0, 0, 84, { wob: 0.05 }), sea, { run: 5 });
    F.op(new Swell(F.blob(0, 0, 70, { wob: 0.1 }), sea, 0.62, { s: F.s(), f: 0.05, fade: 9 }));
    // the far side: a long cliff with the road on its top
    F.level(F.band([[...at(L + 8, -66), 17], [...at(L + 2, -24), 15], [...at(L + 2, 24), 15], [...at(L + 8, 66), 17]], { wob: 1.8, f: 0.08 }), O.y, { m: 1, run: 1.6 });
    for (const p of F.ports) if (p !== I && p !== O) F.level(F.band([[p.lx * 0.45, p.lz * 0.45, 8], [p.lx, p.lz, 8], [p.lx * 1.3, p.lz * 1.3, 9]], { wob: 1.5 }), p.y, { m: -1, run: 1.6 });
    // the tongue. It sets out the way the gate looks, and bends into the line of the road
    const a = I.yaw - F.yaw, line = Form.curve([[x0, z0], [x0 + sin(a) * 7, z0 + cos(a) * 7], [x0 + sin(a) * 15, z0 + cos(a) * 15], at(tb - 13, 0)], 2.2), n = line.length - 1;
    F.op(new Track(line.map((p, i) => [...F.world(...p), lerp(0.12, hi, smooth(0.04, 0.98, i / n))]), 3.9, { soft: 4.6, seed: F.s() | 0 }));
    F.level(F.blob(...at(tb, 0), 14.6, { wob: 0.1 }), hi, { m: 1, run: 1.4 });
    const past = F.main(0, ...at(tb, 0), hi, 13, { set: 'perch' });
    // heads of reef in the shallows: some to climb on, one as high as the road's end
    const E = at(tb + R.rnd(20, 30), -s * R.rnd(33, 38)), D = at(tb + R.rnd(4, 14), s * R.rnd(34, 40));
    F.level(F.blob(...E, 10.5, { wob: 0.2, a: R.rnd(1, 1.3), yaw: R.rnd(TAU) }), O.y + 3, { m: 1, run: 1.5 });
    F.level(F.blob(E[0] + R.rnd(-3, 3), E[1] + R.rnd(8, 12), 11, { wob: 0.25 }), 6.6, { m: 1, run: 1.6 });
    for (let k = 0; k < 9; k++) {
      const x = R.rnd(-56, 56), z = R.rnd(-34, 48), r = R.rnd(3, 6.5);
      if (abs(x - x0) < 21 + r || hypot(x - D[0], z - D[1]) < 13 + r || hypot(x - E[0], z - E[1]) < 15) continue;
      F.level(F.blob(x, z, r, { wob: 0.28, a: R.rnd(1, 1.8), yaw: R.rnd(TAU) }), R.pick([1.9, 3.2, 3.2, 4.6, 6.2]), { m: 1, run: 1.3 });
    }
    const C = F.place(...at(tb + 37, s * R.rnd(0, 3)), sea, 12.5, { low: true, want: ['fight', 'fight', 'vista'] }),
      far = F.place(...at(L - 1, s * R.rnd(19, 24)), O.y, 8.5, { want: ['quiet', 'vista', 'fight'] }), tide = F.place(...D, sea, 10, { low: true, want: ['treasure', 'fight', 'quiet'] }), perch = F.place(...E, O.y + 3, 7, { set: 'perch', want: ['vista', 'treasure'] });
    F.place(...at(tb + 58, -s * R.rnd(26, 32)), sea, 6, { spot: true, low: true });
    F.road(I, past, { main: true, w: 2.4, as: line }); // along the back of the tongue
    F.bridge(past, O, { main: true, w: 1.9, of: 'bone', rail: 0.8, posts: false, sag: 0.022, name: 'leviathan' });
    F.bridge(past, perch, { w: 1.1, of: 'rope', sag: 0.05 });
    F.road(past, C, { w: 1.8, stairs: true });
    F.road(C, far, { w: 1.8, stairs: true });
    F.road(far, O, { w: 1.7 });
    F.road(C, tide, { w: 1.9 });
    F.keep = [[...at(tb, 0), ...at(L, 0), 22], [x0, z0, ...at(tb, 0), 9]]; // the great view, and the road up to it
    F.knit(1);
    F.views = [{ at: at(tb - 6, 0), to: at(L, 0), half: 0.78, far: 88 }]; // what one sees on coming to oneself beside the lamp
    // her bones. Every rib is a quarter of a round 21 metres high: two and two they meet over the road
    // the first pair stands beyond the rope bridge, so that nothing is in its way
    const t0 = tb + max(17, (perch.lz - past.lz) * min(1, 19.6 / max(1, abs(perch.lx - past.lx))) + 2.8), t1 = L - 9, m = max(5, Math.round((t1 - t0) / 5.7)), bones = (F.bones = []), gone = new Set([R.int(1, m - 1)]);
    for (let i = 0; i <= m; i++) {
      const u = i / m, k = 0.72 + 0.3 * sin(PI * min(1, u * 0.82 + 0.1)) ** 0.8, t = lerp(t0, t1, u);
      for (const g of [-1, 1]) {
        if (gone.has(i) && g === (i & 1 ? 1 : -1)) continue;
        const e = k * R.rnd(0.97, 1.03);
        bones.push({ m: i % 3 === 1 ? 'ribB' : 'ribA', at: at(t + R.rnd(-0.4, 0.4), g * 18.7 * e), y: sea - 0.5, s: e, yaw: g > 0 ? 0 : PI, roll: R.rnd(-0.02, 0.02), lean: R.rnd(-0.03, 0.03), hold: true });
      }
    }
    // her back lies along the top of them, down to the head behind us and on over the cliff
    const v = 3.3, nv = Math.round((t1 - t0 + 8) / v);
    for (let i = 0; i <= nv; i++) {
      const u = (i * v - 4) / (t1 - t0), k = 0.72 + 0.3 * sin(PI * clamp(u * 0.82 + 0.1, 0, 1)) ** 0.8;
      bones.push({ m: 'vertebra', at: at(t0 - 4 + i * v, R.rnd(-0.2, 0.2)), y: sea + 20.4 * k - 0.6, s: 1.32 * k, yaw: 0, roll: R.rnd(-0.05, 0.05), lean: R.rnd(-0.05, 0.05), hold: true, air: true });
    }
    // her tail comes down on the cliff and lies along the road
    for (let j = 1; j < 6; j++) {
      const k = 0.98 ** j;
      bones.push({ m: 'vertebra', at: at(t1 + 4 + j * v * 0.92, -s * min(5.2, 0.5 * j * j)), y: max(O.y + 0.15, sea + 20.4 * 0.8 - 0.62 * j * j), s: 1.05 * k - j * 0.07, yaw: s * 0.16 * j, roll: j > 2 ? -s * 0.5 : 0, lean: 0.12 * j, hold: true, air: j < 3 });
    }
    // what has fallen lies beside the tongue
    for (let i = 3, g = R.pick([-1, 1]); i < n - 3; i += 2, g = -g) {
      const p = line[i], q = line[i + 1], l = hypot(q[0] - p[0], q[1] - p[1]) || 1, o = g * R.rnd(5.2, 6.4);
      bones.push({ m: 'vertebra', at: [p[0] + ((q[1] - p[1]) / l) * o, p[1] - ((q[0] - p[0]) / l) * o], s: R.rnd(1, 1.45), yaw: atan2(q[0] - p[0], q[1] - p[1]) + R.rnd(-0.5, 0.5), roll: g * R.rnd(0.2, 0.6), lean: R.rnd(-0.2, 0.2), sink: 0.5 });
    }
  },
});
