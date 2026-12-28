// ───────────────────────── everything else that collides: the blade against stone, ground and water; candles, jars and crates; feet; falls ─────────────────────────
// how far p is from the blade from a along d (length2 is d·d): worked out once a stroke for all the pieces and wicks it may touch
function bladeGap(p, a, d, length2) {
  const u = sat(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / length2);
  return hypot(p[0] - (a[0] + d[0] * u), p[1] - (a[1] + d[1] * u), p[2] - (a[2] + d[2] * u));
}
const Clash = {
  key: null, // the stroke going on now
  dug: null, // where its tip first touched the ground
  rung: null, // walls it has already struck
  n: 0,
  // what the ground is made of here. The world may know (World.mat); otherwise paving is stone and the shallows are silt
  ground(x, z, g) {
    const m = World.mat ? World.mat(x, z) : 0;
    return typeof m === 'string' && MATTER[m] ? m : g < -0.02 ? 'silt' : 'stone';
  },
  // and what a blade finds there: the boards of a room, or whatever the land is
  under: (x, z, g) => (g < -0.02 ? 'silt' : Snd.madeOf(Snd.floor([x, g, z]))),
  // the hero's edge has moved from (a0,b0) to (a1,b1) and met nothing alive
  edge(p, a0, b0, a1, b1, dt, big) {
    if (this.key !== p.hits) {
      this.key = p.hits;
      this.dug = null;
      this.rung = new Set();
      this.n = 0;
    }
    const v = vmul(vsub(b1, b0), 1 / max(dt, 1e-4)),
      s = vlen(v);
    if (s < 2.5) return;
    this.floor(b0, b1, v, s, big);
    this.walls(p, a0, b0, a1, b1, v, s, big);
    const d = vsub(b1, a1),
      length2 = vdot(d, d) || 1;
    this.wicks(a1, b1, d, length2, v);
    // things lying about are knocked on by it
    for (const q of Debris.pieces)
      if (q.t > 0.5 && !this.rung.has(q) && bladeGap(q.x, a1, d, length2) < q.r * 0.8 + 0.08) {
        this.rung.add(q);
        const k = clamp(0.25 / q.r, 0.3, 1.4);
        for (let c = 0; c < 3; c++) {
          q.v[c] += v[c] * 0.16 * k + (c === 1 ? 1.2 * k : 0);
          q.w[c] += rnd(-6, 6) * k;
        }
        q.rest = q.still_ = 0;
        if (q.wetT > 0) Spill.burst(q.x, vnorm(v), { blood: q.blood, amount: 0.5, speed: 2.5 });
        Snd.play(q.sound || 'thudFlesh', { p: q.x, v: 0.6, r: rnd(0.9, 1.1) });
      }
  },
  floor(b0, b1, v, s, big) {
    const K = 5;
    for (let k = 1; k <= K; k++) {
      const x = lerp(b0[0], b1[0], k / K),
        y = lerp(b0[1], b1[1], k / K),
        z = lerp(b0[2], b1[2], k / K),
        g = World.height(x, z, y);
      if (g < 0 && y < 0.02 && this.n < 26) {
        // through the water: a sheet of it goes with the blade
        if (!this.n++) Snd.play('sliceWater', { p: [x, 0, z], v: big ? 1 : 0.7, r: rnd(0.92, 1.1) * (big ? 0.85 : 1) });
        R.splash(x, z, 0.12, -0.05);
        const id = Spill.id('water');
        for (let i = 0; i < 2 * Spill.q; i++) Spill.bead(id, x, 0.03, z, v[0] * rnd(0.15, 0.4) + rnd(-0.5, 0.5), rnd(0.8, 2.6), v[2] * rnd(0.15, 0.4) + rnd(-0.5, 0.5), rnd(0.003, 0.009), 1.4, 2);
      }
      if (y > g + 0.035) {
        if (this.dug) this.scar(big);
        continue;
      }
      const m = this.under(x, z, g),
        M = MATTER[m],
        at = [x, max(g, 0) + 0.02, z];
      if (!this.dug) {
        this.dug = { a: [x, z], b: [x, z], m };
        Snd.scrapes(m, { p: at, v: 0.6, r: rnd(0.9, 1.1) });
        G.shake(0.1);
      }
      this.dug.b[0] = x;
      this.dug.b[1] = z;
      if (g < -0.05) continue;
      if (M.hard > 0.5) {
        FX.sparks(at, 3, vnorm([v[0], abs(v[1]) * 0.3 + 2, v[2]]), [3.4, 1.8, 0.6], 4 + min(6, s * 0.3));
        if (random() < 0.5) Debris.throwChips(at, [0, 1, 0], m, 1, null, v);
      } else FX.dust(at, 2, 0.3);
    }
    if (this.dug) {
      const d = this.dug;
      if (hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]) > 0.5) this.scar(big);
    }
  },
  // the line the tip has drawn becomes a groove in the ground
  scar(big) {
    const d = this.dug,
      dx = d.b[0] - d.a[0],
      dz = d.b[1] - d.a[1],
      l = hypot(dx, dz);
    this.dug = null;
    if (l < 0.05) return;
    const w = big ? 0.11 : 0.07;
    Stains.add((d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2, w, { kind: 'groove', col: d.m === 'silt' ? [0.02, 0.022, 0.02] : [0.05, 0.05, 0.048], dir: atan2(dz, dx), long: max(1.2, (l / 2 + 0.05) / w / 1.4), k: 0.9 });
  },
  // pillars, trunks, walls: World.solids are circles on the ground
  walls(p, a0, b0, a1, b1, v, s, big) {
    const dx = b1[0] - a1[0],
      dz = b1[2] - a1[2],
      A = dx * dx + dz * dz;
    if (A < 1e-6) return;
    // only what stands in the tip's square of the world and round it, in the order World.solids has them
    for (const q of World.blockers(b1[0], b1[2], 1.6)) {
      if (abs(q[0] - b1[0]) > q[2] + 1.6 || abs(q[1] - b1[2]) > q[2] + 1.6 || q.thing || this.rung.has(q)) continue; // things that break: src/game/breaks.js
      const ox = a1[0] - q[0],
        oz = a1[2] - q[1],
        B = ox * dx + oz * dz,
        C = ox * ox + oz * oz - q[2] * q[2],
        D = B * B - A * C;
      if (D < 0 && C > 0) continue;
      const u = (-B - Math.sqrt(max(0, D))) / A;
      if (C > 0 && (u < 0 || u > 1)) continue;
      const w = C > 0 ? 0 : hypot(p.pos[0] - q[0], p.pos[2] - q[1]) || 1, // so close that the hilt is past its face: he struck it right in front of him
        at = C > 0 ? vlerp(a1, b1, u) : [q[0] + ((p.pos[0] - q[0]) / w) * q[2], lerp(a1[1], b1[1], 0.2), q[1] + ((p.pos[2] - q[1]) / w) * q[2]];
      if ((q[3] !== undefined && at[1] > q[3]) || (q.lo !== undefined && (at[1] > q.top || at[1] < q.lo))) continue; // over the top of it
      const n = vnorm([at[0] - q[0], 0, at[2] - q[1]]),
        m = q[4] && MATTER[q[4]] ? q[4] : 'stone',
        M = MATTER[m],
        T = [-n[2], 0, n[0]];
      this.rung.add(q);
      FX.sparks(at, M.hard > 0.5 ? (big ? 22 : 12) : 2, vnorm(vadd(vmul(n, 0.8), vmul(v, 0.05))), [3.6, 1.9, 0.7], 6);
      if (M.chips) Debris.throwChips(at, n, m, big ? 9 : 5, null, v);
      else if (m === 'leather') Spill.burst(at, vnorm([n[0], 0.5, n[2]]), { blood: 'water', amount: big ? 0.5 : 0.3, speed: 2.2 }); // a stem is full of the sea
      FX.dust(at, 3, 0.25);
      WallMarks.groove(at, n, atan2(v[1], vdot(v, T)), clamp(s * 0.022, 0.12, 0.4), M.c);
      Snd.strikes(m, { p: at, v: big ? 1 : 0.7, r: rnd(0.92, 1.08) });
      G.shake(big ? 0.3 : 0.16);
      if (Input.buzz) Input.buzz(big ? 45 : 22);
      const r = (p.mo && p.mo.recoil) || p.recoil;
      if (r) r.v -= big ? 9 : 6;
      if (q.hit) q.hit({ p: at, v, big, by: p }); // some of them have an answer
    }
  },
  // candle flames in the way go out, with a thread of smoke and a splash of wax
  wicks(a1, b1, d, length2, v) {
    for (const f of FX.flames) {
      if (f.s > 0.1 || f.out || abs(f.p[0] - b1[0]) > 1.7 || abs(f.p[2] - b1[2]) > 1.7) continue;
      if (bladeGap(f.p, a1, d, length2) <= 0.17) this.snuff(f, v);
    }
  },
  snuff(f, v) {
    f.out = 1;
    f.was = f.on === undefined ? 1 : f.on;
    f.on = 0;
    for (let i = 0; i < 3; i++) FX.add({ p: f.p, v: [v[0] * 0.03 + rnd(-0.1, 0.1), rnd(0.3, 0.7), v[2] * 0.03 + rnd(-0.1, 0.1)], t: 1, s: 0.03, s1: rnd(0.12, 0.2), c: [0.08, 0.085, 0.09], a: 0.35, l: rnd(1, 2), d: 1, sw: 1.5 });
    Spill.burst(f.p, vnorm([v[0], 3, v[2]]), { blood: 'wax', amount: 0.25, speed: 2 });
    Snd.play('snuff', { p: f.p, v: 0.6, r: rnd(0.9, 1.2) });
  },
  // the edge is done with this stroke
  rest() {
    if (this.dug) this.scar(false);
  },
};
