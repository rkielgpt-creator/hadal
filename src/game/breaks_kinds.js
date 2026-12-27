// What can be broken in each region, and what comes out of it. The words are explained in breaks.js; the parts are sculptures: tools/baker/models/brk_*.mjs.
const BREAKS = { packs: ['brk_parish'] }; // for tools/build.py: Break asks for one when the first thing in it is struck

// ───── what comes out
const Inside = {
  // so much of what was in it bursts out where it gave, and spreads on the ground
  gush(T, h, blood, r, o = {}) {
    const d = vnorm([h.d[0], max(0.25, h.d[1] + 0.3), h.d[2]]),
      g = [h.p[0], World.height(h.p[0], h.p[2]), h.p[2]];
    Spill.burst([h.p[0], max(h.p[1], g[1] + 0.2), h.p[2]], d, { blood, amount: o.amount || 2.2, speed: o.speed || 3.4, wide: 0.75 });
    const at = T.foot(h.of),
      go = vnorm([h.d[0] + 1e-4, 0, h.d[2]]);
    Break.pour(at[0], at[2], r, blood);
    G.after(0.25, () => Break.pour(at[0] + go[0] * r * 0.95, at[2] + go[2] * r * 0.95, r * 0.75, blood));
  },
  // whatever of this kind was in there with it is let go
  free(T, h, kind) {
    const { is } = T.wreck,
      L = is.kind.map((k, i) => (k === kind && is.of[i] === h.of ? i : -1)).filter(i => i >= 0),
      p = [h.p[0], max(h.p[1], T.p[1] + 0.25), h.p[2]];
    return T.wreck.out(L, p, vadd(vmul(h.d, 1.6), [0, 0.8, 0]));
  },
  nacre(T, h, n) {
    G.after(0.12, () => {
      FX.embers(h.p, 14, 1.1, [0.5, 1.3, 1.35]);
      Growth.earn(n);
    });
  },
};
// ───── what is alive in it: T.live = [{ kind, l: its lot, t: seconds it has left, … }]
const ALIVE = {
  // out of water it throws itself about, less and less
  fish(T, a, dt) {
    const { wreck: w } = T,
      { l } = a,
      i = l.parts[0];
    if (l.wet) return Alive.dive(T, a, dt, 2.6);
    const k = sat(a.t / 5);
    a.beat = (a.beat || 0) + dt * (9 + 26 * a.hot);
    a.hot = damp(a.hot || 0, 0, 5, dt);
    w.bend(i + 1, [0, 1, 0], sin(a.beat) * (0.1 + 0.85 * a.hot) * k);
    if ((a.next = (a.next || 0) - dt) > 0) return;
    a.next = rnd(0.12, 0.7) + rnd(0.2, 1.6) * (1 - k);
    a.hot = 1;
    w.kick(l, [rnd(-1, 1) * k, rnd(0.9, 2.1) * (0.4 + 0.6 * k), rnd(-1, 1) * k], vadd(l.x, qrot(w.Q(i), [rnd(-0.1, 0.1), 0, 0.02])));
    l.w = [rnd(-9, 9) * k, rnd(-9, 9) * k, rnd(-9, 9) * k];
    if (rnd() < 0.6) Snd.play('slapFish', { p: l.x.slice(), v: 0.25 + 0.25 * k, r: rnd(0.95, 1.25) });
    if (rnd() < 0.4) FX.splash([l.x[0], l.x[1] - 0.03, l.x[2]], 0.06, 2);
  },
  // lands how it lands, rights itself, and makes off sideways, away from him and towards the water if there is any
  crab(T, a, dt) {
    const { wreck: w } = T,
      { l } = a,
      i = l.parts[0],
      p = G.player.pos;
    if (l.wet) return Alive.dive(T, a, dt, 1.2);
    a.age = (a.age || 0) + dt;
    if (a.age < 0.5 || !(l.rest > 0 || a.age > 1.6 || a.up)) return;
    if (!a.up) {
      a.up = 1e-3;
      a.was = w.Q(i);
      a.way = Alive.shore(l.x, p);
      a.from = l.q.slice();
      a.off = qmul(qconj(l.q), a.was); // how its body lies in its lot
    }
    a.up += dt;
    const k = smooth(0, 0.45, a.up),
      run = k * sat((a.t - 0.4) * 2) * (0.75 + 0.45 * sin(a.age * 1.7)) * (hypot(l.x[0] - p[0], l.x[2] - p[2]) < 7 ? 1 : 0.35),
      go = dirY(a.way);
    a.ph = (a.ph || 0) + dt * (4 + run * 26);
    const x = l.x[0] + go[0] * run * 1.5 * dt,
      z = l.x[2] + go[2] * run * 1.5 * dt;
    if (World.blockers(x, z, 0.12).some(s => !(l.x[1] > s[3]) && !w.own(s) && hypot(s[0] - x, s[1] - z) < s[2] + 0.1)) a.way += 2.2 * dt * (T.luck() > 0.5 ? 1 : -1) * 6;
    else {
      l.x[0] = x;
      l.x[2] = z;
    }
    const y = w.floor(l.x[0], l.x[2]) + 0.024 * w.s + 0.004 * sin(a.ph * 2);
    if (y < 0) {
      l.x[1] = 0;
      w.plop(l);
      return;
    }
    l.x[1] = damp(l.x[1], y, 14, dt);
    // its side goes first, its back stays up
    const to = qmul(qbasis([go[2], 0, -go[0]], [0, 1, 0], go), qconj(a.off));
    l.q = qnorm(qslerp(a.from, to, k));
    l.rest = 1;
    l.v = [0, 0, 0];
    l.w = [0, 0, 0];
    for (const q of l.at) w.carry(l, q);
    const s = 0.32 * min(1, run + 0.1);
    for (const [j, f] of [[2, 0], [3, PI], [6, PI], [7, 0]]) w.bend(i + j, [1, 0, 0], s * sin(a.ph + f));
    for (const j of [1, 5]) w.bend(i + j, [0, 0, 1], 0.25 * (1 - run) * max(0, sin(a.age * 3 + j)));
    if (run > 0.4 && (a.tick = (a.tick || 0) - dt) < 0) {
      a.tick = 0.13;
      Snd.play('crabStep', { p: l.x.slice(), v: 0.3, r: rnd(0.9, 1.15) });
    }
  },
};
const Alive = {
  add(T, kind, lots, t) {
    T.live = (T.live || []).concat(lots.map(l => ({ kind, l, t: t * rnd(0.7, 1.3) })));
  },
  step(T, dt) {
    const L = T.live;
    if (!L || !T.wreck || !L.length) return;
    T.wreck.act.still = false;
    T.wreck.act.loose = true;
    for (let i = L.length - 1; i >= 0; i--) {
      const a = L[i];
      if ((a.t -= dt) <= 0 || !a.l.parts.length) L.splice(i, 1);
      else ALIVE[a.kind](T, a, dt);
    }
  },
  // the way to the nearest water, not past him; failing that, away from him
  shore(x, p) {
    let best = atan2(x[0] - p[0], x[2] - p[2]) + rnd(-0.5, 0.5),
      s = 1e9;
    for (let k = 0; k < 12; k++)
      for (const d of [1.5, 3, 5]) {
        const a = (k * TAU) / 12,
          q = [x[0] + sin(a) * d, x[2] + cos(a) * d];
        if (World.height(q[0], q[1]) > -0.02) continue;
        const c = d + 2.5 * max(0, vdot(dirY(a), vnorm([p[0] - x[0], 0, p[2] - x[2]])));
        if (c < s) {
          s = c;
          best = a;
        }
        break;
      }
    return best;
  },
  // it is where it wants to be: down and away, and out of sight
  dive(T, a, dt, speed) {
    const { l } = a,
      { wreck: w } = T;
    if (!a.dive) {
      a.dive = 1e-3;
      a.t = 9;
      const o = vsub(l.x, G.player.pos);
      a.way = atan2(o[0], o[2]) + rnd(-0.7, 0.7);
    }
    a.dive += dt;
    const d = dirY(a.way),
      s = speed * sat(a.dive * 2);
    l.v = [d[0] * s, -0.35 * sat(a.dive - 0.3), d[2] * s];
    l.w = [0, 0, 0];
    l.rest = l.still = 0;
    w.awake = true;
    for (const i of l.parts) if (w.is.j[i]) w.bend(i, [0, 1, 0], sin(a.dive * 22 - i) * 0.5);
    if (l.x[1] > -0.42 && a.dive < 2.4) return;
    a.t = 0;
    w.lose(l);
  },
};

// ───────────────────────── the Drowned Parish ─────────────────────────
// Casks come in pairs. The one that stands with a rope coiled on it was filled with lamp oil; the one that lies was filled with herring
Break.add('cask', {
  whole: 'par_cask',
  parts: 'x_cask',
  pack: 'brk_parish',
  caps: [[[0, 0.1, 0], [0, 1.0, 0], 0.3, 0], [[0.82, 0.29, 0.05], [0.58, 0.3, 0.49], 0.29, 1]],
  solid: [[0, 0, 0], [0.74, 0.28, 1]],
  matter: 'wood',
  sound: 'breakCrate',
  crack: 'strikeWood',
  holds(T, h) {
    if (!h.of) Inside.gush(T, h, 'oil', 0.95);
    else {
      Inside.gush(T, h, 'water', 0.8);
      Alive.add(T, 'fish', Inside.free(T, h, 'fish'), 9);
    }
    if (T.luck() < 0.16) Inside.nacre(T, h, 8);
  },
});
// Four pots in a heap, and a crab in some of them
Break.add('creels', {
  whole: 'par_creels',
  parts: 'x_creels',
  pack: 'brk_parish',
  caps: [[[0, 0.24, -0.36], [0, 0.24, 0.34], 0.25, 0], [[0.02, 0.24, 0.3], [0.07, 0.24, 0.95], 0.25, 1], [[-0.05, 0.72, -0.1], [0.08, 0.72, 0.65], 0.25, 2], [[-1.32, 0.25, 0.36], [-0.65, 0.2, 0.68], 0.25, 3]],
  solid: [[0, 0.25, [0, 1, 2]], [-0.98, 0.5, 3]],
  matter: 'wood',
  tough: 0.75,
  light: true,
  sound: 'breakCreel',
  crack: 'breakCreel',
  holds(T, h) {
    if (T.luck(h.of) < 0.6) Alive.add(T, 'crab', Inside.free(T, h, 'crab'), 14);
    if (T.luck(9 + h.of) < 0.05) Inside.nacre(T, h, 6);
  },
});
Break.add('pew', {
  whole: 'par_pew',
  parts: 'x_pew',
  pack: 'brk_parish',
  caps: [[[-1.1, 0.42, 0.02], [1.1, 0.42, 0.02], 0.16, 0], [[-1.1, 0.72, -0.27], [1.1, 0.72, -0.27], 0.2, 0], [[-1.2, 1.06, -0.33], [1.2, 1.06, -0.33], 0.07, 0]],
  solid: [[-0.85, -0.05, 0], [0, -0.05, 0], [0.85, -0.05, 0]],
  matter: 'wood',
  sound: 'breakPew',
  crack: 'strikeWood',
});
// A boat full of burning candles. They go out as they fall, unless what they fall into burns
Break.add('candles', {
  whole: 'par_candles',
  parts: 'x_candles',
  pack: 'brk_parish',
  caps: [[[0, 0.14, -0.36], [0, 0.14, 0.36], 0.14, 0], [[-0.03, 0.28, -0.28], [0, 0.28, 0.3], 0.06, 0]],
  matter: 'wax',
  tough: 1.25,
  wide: 0.6,
  fling: 0.55,
  light: true,
  sound: 'breakCandle',
  crack: 'breakCandle',
  holds(T, h) {
    Spill.burst(h.p, vnorm([h.d[0], 1, h.d[2]]), { blood: 'wax', amount: 1.4, speed: 2.6, wide: 0.8 });
    Break.kindle(T.p, 0.7);
  },
});
