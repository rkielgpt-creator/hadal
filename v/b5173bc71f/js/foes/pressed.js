// ───────────────────────── pressed ─────────────────────────
// A body that two tons have come down on stays the shape they left it. Bones that lay under the weight lose their height and gain breadth, what was in
// them is driven out all round it, and what stuck out from under its edge comes off there.
//   Pressed.under(f, lid)      it is on its way down onto f: lid(x, z) says how high its underside is there. The ragdoll gives way beneath it
//   Pressed.flat(f, x, z, r)   it has met the ground at (x, z), r metres wide
//   Pressed.burst(f, x, z, r)  and this is what comes out from under it
const Pressed = {
  LEFT: 0.12, // metres of its height that are left where the weight was greatest
  under(f, lid, o = {}) {
    const F = f.fall;
    f.lid = lid;
    if (!F || !f.drop0) return; // a Beast dies its own way, and is only flattened: lay() keeps all of it under
    if (!F.on) f.drop0({ p: f.core(), dir: [0, -1, 0] }, o.f === undefined ? 3 : o.f, { tone: 0.05, fade: 8, knees: 0 });
    F.tone = min(F.tone, 0.05);
    F.lid = lid;
  },
  // lift: the weight does not stay. The body keeps its shape all the same
  flat(f, x, z, r, lift) {
    if (!f.flat) f.flat = { x, z, r, t: 0, k: [] };
    f.lies = max(f.lies || 1.5, 7); // long enough to be looked at when what lay on it has rolled away
    if (lift && f.fall) f.fall.lid = null;
  },
  // after the creature has put its bones where it wants them, and only if it has
  lay(f, dt) {
    const F = f.flat,
      P = (f.rig && f.rig.P) || (f.sk && f.sk.P),
      n = R.rowNew[f.row],
      lid = f.lid; // dying, it still moves, and the weight may roll on over what stood or was held beside it
    F.t += dt;
    if (f.act) f.act.em *= exp(-5 * F.t); // and the light in it goes out
    if (!P || !n) return;
    const B = R.bones,
      u = smooth(0, 0.06, F.t);
    for (let i = 0; i < min(n, P.length); i++) {
      const p = P[i];
      if (!p) continue;
      let k = F.k[i];
      if (k === undefined) k = F.k[i] = 1 - smooth(F.r * 0.8, F.r * 1.2, hyp(p[0] - F.x, p[2] - F.z));
      const g = World.height(p[0], p[2]),
        h = max(0, p[1] - g),
        low = min(0.45, this.LEFT / (h + 0.06));
      if (lid && h > 0.1) {
        // as low as the weight is over it now, and it does not get up again
        const y = max(0, lid(p[0], p[2]) - g - 0.08);
        if (y < h) k = F.k[i] = max(k, sat((1 - y / h) / (1 - low)));
      }
      k *= u;
      if (k < 0.02) continue;
      const sy = lerp(1, low, k),
        sx = 1 + 0.26 * k,
        o = (f.row * MAXB + i) * 12;
      for (let c = 0; c < 4; c++) {
        B[o + c] *= sx;
        B[o + 4 + c] *= sy;
        B[o + 8 + c] *= sx;
      }
      B[o + 3] += p[0] * (1 - sx);
      B[o + 7] += g * (1 - sy);
      B[o + 11] += p[2] * (1 - sx);
    }
  },
  // the weight is down. k: how much of it there is to be seen
  burst(f, x, z, r, k = 1) {
    const d = Wounds.facts(f),
      s = d.blood,
      g = World.height(x, z),
      y = max(g, 0) + 0.07,
      P = (f.rig && f.rig.P) || (f.sk && f.sk.P) || [],
      p = G.player,
      big = clamp(0.7 + 0.3 * (f.r || 0.4) * 2, 0.8, 1.5) * k,
      wet = g < -0.01;
    if (Wounds.level === 'none') {
      for (let i = 0; i < 5; i++) Spill.none([x + rnd(-r, r), y, z + rnd(-r, r)], [0, 1, 0], { amount: 1.5 });
      return;
    }
    // it goes out all round, low and fast, more to one side than to the other: a body does not lie in the middle
    const c = f.core(),
      off = hyp(c[0] - x, c[2] - z),
      a0 = off > 0.05 ? atan2(c[0] - x, c[2] - z) : rnd(TAU),
      N = R.q === 0 ? 8 : 12;
    for (let i = 0; i < N; i++) {
      const a = a0 + (i / N) * TAU + rnd(-0.2, 0.2),
        w = 0.65 + 0.5 * max(0, cos(a - a0)) * sat(off * 3),
        e = [sin(a), rnd(0.04, 0.3), cos(a)];
      Spill.burst([x + e[0] * r * 0.92, y, z + e[2] * r * 0.92], e, { blood: s, amount: 0.62 * big * w, speed: rnd(3.2, 7.5) * w, wide: 0.2 });
      if (s.dust || wet) continue;
      const l = rnd(0.35, 1.25) * w * big,
        b = rnd(0.035, 0.085);
      Stains.add(x + e[0] * (r * 0.9 + l * 0.5), z + e[2] * (r * 0.9 + l * 0.5), b, { kind: 'drag', blood: s, dir: atan2(e[2], e[0]), long: l / b / 2, k: rnd(0.55, 1) });
    }
    if (s.run && !s.dust) {
      if (wet)
        for (let i = 0; i < 9; i++)
          G.after(i * 0.13, () => {
            // it wells up all round, and goes on doing so
            const a = a0 + i * 2.4,
              l = r * (0.5 + 0.55 * random());
            BloodWater.cloud(x + sin(a) * l, z + cos(a) * l, 0.42 * big, s);
          });
      else
        G.after(0.25, () => {
          Stains.pool(x + sin(a0) * r * 0.5, z + cos(a0) * r * 0.5, min(1.1, r * 0.75 * d.blood.spread + 0.25), s, 4);
        });
    }
    // and up into the face of whoever stood by
    for (const e of [[sin(a0), 0.9, cos(a0)], [-cos(a0), 0.7, sin(a0)]]) Spill.sheet([x + e[0] * r * 0.9, y + 0.1, z + e[2] * r * 0.9], vnorm(e), s, 1.3 * big);
    if (s.run && p && dist2(p.pos, [x, 0, z]) < r + 3) GoreHero.spatter(s, [x, 1, z], 1.4 * big);
    LensDrops.splash([x, 1, z], [0, 1, 0], s, 2);
    const kind = d.inside.is || d.inside,
      hard = { slag: 'slag', stone: 'stone', wood: 'wood', hollow: 'iron', rope: 0, wax: 'wax', light: 'glass', jelly: 0 }[kind];
    for (let i = 0; i < 3; i++) {
      const a = rnd(TAU);
      if (hard !== 0) Debris.throwChips([x + sin(a) * r * 0.8, y, z + cos(a) * r * 0.8], [sin(a), 0.5, cos(a)], hard || 'bone', 5);
    }
    // the bones that took it are broken open where they lie
    const L = [];
    for (let i = 1; i < P.length; i++) if (P[i]) L.push([hyp(P[i][0] - x, P[i][2] - z), i]);
    L.sort((a, b) => a[0] - b[0]);
    let n = 0;
    for (const [e, i] of L) {
      if (e > r || n > 4) break;
      if (Passing.crack(f, i, { kind: 'crush', size: rnd(1.3, 2) })) n++;
    }
    // what stood out from under the rim
    let off_ = 0;
    if (Wounds.level === 'full')
      for (const q of d.parts || []) {
        const b = q.bone !== undefined && P[q.bone];
        if (!b || f.lost[q.id] || off_ > 2) continue;
        const e = hyp(b[0] - x, b[2] - z);
        if (e < r * 0.72 || e > r * 1.7 || random() > 0.85) continue;
        const v = vnorm([b[0] - x, 0.35, b[2] - z]);
        if (Wounds.sever(f, q.id, { dir: v, force: rnd(0.45, 0.9), soon: true })) off_++;
      }
  },
};
