// What can be broken in each region, and what comes out of it. The words are explained in breaks.js; the parts are sculptures: tools/baker/models/brk_*.mjs.
const BREAKS = { packs: ['brk_kelp', 'brk_parish', 'brk_shoal', 'brk_vents'] }; // for tools/build.py: Break asks for one when the first thing in it is struck

// ───── what comes out
const Inside = {
  // so much of what was in it bursts out where it gave, and spreads on the ground
  gush(T, h, blood, r, o = {}) {
    const d = vnorm([h.d[0], max(0.25, h.d[1] + 0.3), h.d[2]]),
      g = [h.p[0], World.height(h.p[0], h.p[2]), h.p[2]];
    Spill.burst([h.p[0], max(h.p[1], g[1] + 0.2), h.p[2]], d, { blood, amount: o.amount || 2.2, speed: o.speed || 3.4, wide: 0.75 });
    const at = h.at || T.foot(h.of),
      go = vnorm([h.d[0] + 1e-4, 0, h.d[2]]);
    Break.pour(at[0], at[2], r, blood);
    G.after(0.25, () => Break.pour(at[0] + go[0] * r * 0.95, at[2] + go[2] * r * 0.95, r * 0.75, blood));
    if (blood === 'water' && !h.ware) this.flood(at, go, r); // what is thrown sees to that itself (soak.js)
  },
  // it runs the way it was struck, and whoever stands there is wet to the skin
  flood(at, go, r) {
    const c = vmad(at, go, r * 0.75);
    for (const f of [...G.foes, Hurled.him()]) if (Soak.can(f) && hypot(f.pos[0] - c[0], f.pos[2] - c[2]) < r + 0.45 + f.r * 0.5) Soak.water(f, 0.7, vadd(f.core(), [0, -0.25, 0]));
  },
  // whatever of this kind was in there with it is let go
  free(T, h, kind) {
    const { is } = T.wreck,
      L = is.kind.map((k, i) => (k === kind && is.of[i] === h.of ? i : -1)).filter(i => i >= 0),
      p = [h.p[0], max(h.p[1], (h.at || T.p)[1] + 0.25), h.p[2]];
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
  // it writhes, and by that gets along over the ground, towards water if there is any
  eel(T, a, dt) {
    const { wreck: w } = T,
      { l } = a,
      i = l.parts[0],
      p = G.player.pos;
    if (l.wet) return Alive.dive(T, a, dt, 2.2);
    a.age = (a.age || 0) + dt;
    const lies = l.rest > 0 || a.age > 1.4 || a.up,
      k = sat(a.t / 6) * (0.45 + 0.55 * sat(sin(a.age * 1.3 + i) + 0.6)); // it tires, and rests now and then
    a.ph = (a.ph || 0) + dt * (2.5 + 8.5 * k);
    // a wave that runs down it from the head. In the air it knots itself up and down as well
    for (let j = 1; j < 6; j++) w.bend(i + j, lies ? [0, 1, 0] : [0, 0.8, 0.6], (0.22 + 0.42 * k) * sin(a.ph - j * 1.05));
    if (!lies) return;
    if (!a.up) {
      a.up = 1e-3;
      a.way = Alive.shore(l.x, p);
      a.from = l.q.slice();
      a.off = qmul(qconj(l.q), w.Q(i));
    }
    a.up += dt;
    const go = dirY(a.way),
      s = 0.62 * k * smooth(0.1, 0.7, a.up),
      x = l.x[0] + go[0] * s * dt,
      z = l.x[2] + go[2] * s * dt;
    if (World.blockers(x, z, 0.1).some(q => !(l.x[1] > q[3]) && !w.own(q) && hypot(q[0] - x, q[1] - z) < min(q[2] + 0.08, hypot(q[0] - l.x[0], q[1] - l.x[2])))) a.way += 8 * dt * (T.luck(i) > 0.5 ? 1 : -1);
    else {
      l.x[0] = x;
      l.x[2] = z;
    }
    const y = w.floor(l.x[0], l.x[2]) + 0.02 * w.s;
    if (y < 0) {
      l.x[1] = 0;
      w.plop(l);
      return;
    }
    l.x[1] = damp(l.x[1], y, 12, dt);
    // its head goes first, swinging from side to side; its back stays up
    const n = Alive.up(T, a, 0.16, dt),
      h = Alive.over(dirY(a.way + 0.35 * k * sin(a.ph + 1.2)), n),
      to = qmul(qbasis(h, n, vcross(h, n)), qconj(a.off));
    l.q = qnorm(qslerp(a.from, to, smooth(0, 0.5, a.up)));
    l.rest = 1;
    l.v = [0, 0, 0];
    l.w = [0, 0, 0];
    for (const q of l.at) w.carry(l, q);
    if ((a.tick = (a.tick || 0) - dt * k) < 0) {
      a.tick = rnd(0.35, 0.8);
      Snd.play('slapFish', { p: l.x.slice(), v: 0.16 + 0.12 * k, r: rnd(0.6, 0.8) });
    }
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
    // what stands in the way it goes round. Where it lands inside that, it may leave
    if (World.blockers(x, z, 0.12).some(s => !(l.x[1] > s[3]) && !w.own(s) && hypot(s[0] - x, s[1] - z) < min(s[2] + 0.1, hypot(s[0] - l.x[0], s[1] - l.x[2])))) a.way += 13 * dt * (T.luck() > 0.5 ? 1 : -1);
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
    const n = Alive.up(T, a, 0.14, dt),
      f = Alive.over(go, n),
      to = qmul(qbasis(vcross(n, f), n, f), qconj(a.off));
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
      if (a.on) continue; // it has hold of somebody (cling.js)
      if ((a.t -= dt) > 0 && a.l.parts.length) ALIVE[a.kind](T, a, dt);
      else {
        L.splice(i, 1);
        if (!a.up || !a.l.parts.length) continue;
        T.wreck.rouse(a.l); // no more will of its own: it comes to lie as anything does
        a.l.t = 5; // and soon
      }
    }
  },
  // which way is up for what lies flat there: on a bank it lies along the bank. r: how far round it that is felt
  up({ wreck: w }, a, r, dt) {
    const [x, , z] = a.l.x,
      n = vnorm([w.floor(x - r, z) - w.floor(x + r, z), 2 * r, w.floor(x, z - r) - w.floor(x, z + r)]);
    return (a.n = a.n ? vnorm(vlerp(a.n, n, 1 - exp(-14 * dt))) : n);
  },
  over: (d, n) => vnorm(vmad(d, n, -vdot(d, n))), // the way d, along that ground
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

// ───────────────────────── the Shoal ─────────────────────────
// Lamp oil that pilgrims have brought the saints: a tall jar, a jug, and a pot with a dipper's worth left in it
Break.add('jars', {
  whole: 'sho_jars',
  called: 'jar',
  tells: 'In the Shoal, the jars at the feet of the statues are full of lamp oil.',
  parts: 'x_jars',
  pack: 'brk_shoal',
  beside: { prop: 'saint', luck: 0.7, r: 0.42, mid: [0.2, 0.17], s: [0.95, 1.2], turns: [0.5, -0.5, 0.1, 0.9, -0.9] },
  about: { where: 'shoal', n: [1, 2], in: [0.3, 0.72], r: 0.42, mid: [0.2, 0.17], s: [0.9, 1.1] },
  caps: [[[0, 0.14, 0], [0, 0.68, 0], 0.19, 0], [[0.43, 0.12, 0.11], [0.43, 0.42, 0.11], 0.17, 1], [[0.12, 0.1, 0.42], [0.12, 0.22, 0.42], 0.16, 2]],
  solid: [[0, 0, 0, 0.19], [0.43, 0.11, 1, 0.17], [0.12, 0.42, 2, 0.15]],
  matter: 'stone',
  chips: [0.42, 0.29, 0.21],
  tough: 0.55,
  light: true,
  frail: true,
  sound: 'breakJug',
  crack: 'thudClay',
  haul: { 0: { m: 0.75, drips: 'oil', soaks: 'oil', shards: 5, fine: true }, 1: { m: 0.6, drips: 'oil', soaks: 'oil', shards: 4, fine: true }, 2: { m: 0.5, drips: 'oil', soaks: 'oil', shards: 3, fine: true } },
  holds(T, h) {
    if (h.of === 2) T.wreck.is.kind.forEach((k, i) => k === 'oil' && T.wreck.shed(i));
    Inside.gush(T, h, 'oil', [0.8, 0.62, 0.45][h.of], { amount: [2.4, 1.7, 1.1][h.of] });
    if (T.luck(h.of) < 0.05) Inside.nacre(T, h, 6);
  },
});
// Candles that have run together into one piece
Break.add('wax', {
  whole: 'candles',
  parts: 'x_wax',
  pack: 'brk_shoal',
  caps: [[[-0.16, 0.07, 0.08], [0.2, 0.09, 0.06], 0.2, 0], [[0.02, 0.1, -0.2], [0.02, 0.36, -0.2], 0.05, 0], [[0.09, 0.1, -0.06], [0.09, 0.38, -0.06], 0.05, 0], [[-0.04, 0.1, 0.15], [-0.04, 0.32, 0.15], 0.05, 0]],
  matter: 'wax',
  tough: 0.9,
  wide: 0.7,
  fling: 0.6,
  light: true,
  sound: 'breakCandle',
  crack: 'breakCandle',
  spills: 0.07,
  holds(T, h) {
    Spill.burst(h.p, vnorm([h.d[0], 1, h.d[2]]), { blood: 'wax', amount: 0.9, speed: 1.3, wide: 0.8 });
    Break.kindle(T.p, 0.5);
  },
});
// What is left of somebody. Now and then a crab has moved in under the ribs
Break.add('bones', {
  whole: 'bones',
  parts: 'x_bones',
  pack: 'brk_shoal',
  caps: [[[-0.1, 0.16, 0], [0.34, 0.2, 0], 0.16, 0], [[0.45, 0.08, -0.3], [0.68, 0.18, -0.38], 0.12, 0]],
  matter: 'bone',
  tough: 0.6,
  light: true,
  sound: 'breakBones',
  crack: 'thudBone',
  holds(T, h) {
    if (T.luck(1) < 0.4) Alive.add(T, 'crab', Inside.free(T, h, 'crab'), 14);
    if (T.luck(2) < 0.12) Inside.nacre(T, h, 6);
  },
});

// ───────────────────────── the Drowned Parish ─────────────────────────
// Casks come in pairs. The one that stands with a rope coiled on it was filled with lamp oil; the one that lies was filled with herring
Break.add('cask', {
  whole: 'par_cask',
  called: 'cask',
  tells: 'In the Drowned Parish, the casks that stand upright are full of lamp oil. The ones that lie on their side have fish in them.',
  parts: 'x_cask',
  pack: 'brk_parish',
  caps: [[[0, 0.1, 0], [0, 1.0, 0], 0.3, 0], [[0.82, 0.29, 0.05], [0.58, 0.3, 0.49], 0.29, 1]],
  solid: [[0, 0, 0], [0.74, 0.28, 1]],
  matter: 'wood',
  sound: 'breakCrate',
  crack: 'strikeWood',
  haul: { 0: { m: 1.25, tough: 2, soaks: 'oil' }, 1: { m: 1.15, tough: 2, drips: 'water', soaks: 'water' } },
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
  called: 'basket',
  tells: 'In the Drowned Parish, there are crabs in the baskets. Throw a basket at a foe, and the crab holds on to it and pinches. For a few seconds, the foe forgets about you.',
  parts: 'x_creels',
  pack: 'brk_parish',
  caps: [[[0, 0.24, -0.36], [0, 0.24, 0.34], 0.25, 0], [[0.02, 0.24, 0.3], [0.07, 0.24, 0.95], 0.25, 1], [[-0.05, 0.72, -0.1], [0.08, 0.72, 0.65], 0.25, 2], [[-1.32, 0.25, 0.36], [-0.65, 0.2, 0.68], 0.25, 3]],
  solid: [[0, 0.25, [0, 1, 2], 0.55], [-0.98, 0.5, 3, 0.3]],
  about: { where: 'parish', n: [1, 2], in: [0.3, 0.72], r: 0.95, mid: [-0.3, 0.3], s: [0.9, 1.05] },
  matter: 'wood',
  tough: 0.75,
  light: true,
  frail: true,
  sound: 'breakCreel',
  crack: 'breakCreel',
  haul: { 0: { m: 0.6 }, 1: { m: 0.6 }, 2: { m: 0.6 }, 3: { m: 0.6 } },
  holds(T, h) {
    if (h.ware || T.luck(h.of) < 0.6) Alive.add(T, 'crab', Inside.free(T, h, 'crab'), 14);
    if (T.luck(9 + h.of) < 0.05) Inside.nacre(T, h, 6);
  },
});
Break.add('pew', {
  whole: 'par_pew',
  called: 'pew',
  parts: 'x_pew',
  pack: 'brk_parish',
  caps: [[[-1.1, 0.42, 0.02], [1.1, 0.42, 0.02], 0.16, 0], [[-1.1, 0.72, -0.27], [1.1, 0.72, -0.27], 0.2, 0], [[-1.2, 1.06, -0.33], [1.2, 1.06, -0.33], 0.07, 0]],
  solid: [[-0.85, -0.05, 0], [0, -0.05, 0], [0.85, -0.05, 0]],
  matter: 'wood',
  sound: 'breakPew',
  crack: 'strikeWood',
  haul: { 0: { m: 1.9, tough: 4 } },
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
    Spill.burst(h.p, vnorm([h.d[0], 1, h.d[2]]), { blood: 'wax', amount: 1.3, speed: 1.5, wide: 0.9 });
    Break.kindle(T.p, 0.7);
  },
});

// ───────────────────────── the Long Kelp ─────────────────────────
// A cutter's basket with eels in it, and a coil of line beside it
Break.add('creel', {
  whole: 'kel_creel',
  called: 'basket',
  tells: 'In the Long Kelp, there are eels in the baskets, and water to keep them alive. Throw one at a foe, and the eels hold on to it and bite.',
  parts: 'x_creel',
  pack: 'brk_kelp',
  caps: [[[0.01, 0.1, 0], [0.05, 0.6, 0], 0.27, 0], [[0.62, 0.06, 0.22], [0.62, 0.17, 0.22], 0.25, 1]],
  solid: [[0, 0, 0, 0.3]],
  about: { where: 'kelp', n: [2, 3], in: [0.25, 0.72], r: 0.5, mid: [0.24, 0.08], s: [0.95, 1.1] },
  matter: 'wood',
  tough: 0.8,
  light: true,
  frail: true,
  sound: 'breakCreel',
  crack: 'breakCreel',
  haul: { 0: { m: 0.7, drips: 'water', soaks: 'water' } },
  holds(T, h) {
    if (h.of) return;
    Inside.gush(T, h, 'water', 0.5, { amount: 1.2 });
    if (h.ware || T.luck(1) < 0.75) Alive.add(T, 'eel', Inside.free(T, h, 'eel').slice(0, 9), 15);
    if (T.luck(2) < 0.08) Inside.nacre(T, h, 8);
  },
});
// A boat of hide. Whichever way up it lies, crabs live in the shade of it
Break.add('coracle', {
  whole: 'kel_coracle',
  called: 'boat',
  parts: 'x_coracle',
  pack: 'brk_kelp',
  caps: [[[-0.5, 0.16, 0], [0.5, 0.16, 0], 0.17, 0], [[-0.86, 0.46, -0.3], [-0.86, 0.46, 0.3], 0.14, 0], [[0.86, 0.46, -0.3], [0.86, 0.46, 0.3], 0.14, 0], [[-0.5, 0.46, -0.68], [0.5, 0.46, -0.68], 0.14, 0], [[-0.5, 0.46, 0.68], [0.5, 0.46, 0.68], 0.14, 0]],
  solid: [[0, 0, 0]],
  matter: 'wood',
  chips: [0.24, 0.17, 0.1],
  wide: 1.35,
  sound: 'breakHide',
  crack: 'strikeWood',
  haul: { 0: { m: 1.1, tough: 3 } },
  holds(T, h) {
    Alive.add(T, 'crab', Inside.free(T, { ...h, p: vlerp(h.p, T.mid, 0.6) }, 'crab').filter((_, i) => T.luck(i) < 0.7), 15);
  },
});

// ───────────────────────── the Foundry ─────────────────────────
// Three crucibles and one on top of them. In one the metal is still liquid, and it runs out over whoever stands there
Break.add('crucibles', {
  whole: 'ven_crucibles',
  called: 'clay pot',
  tells: 'In the Foundry, the heaps of clay pots are for melting metal, and one pot in every heap is still full. If you break it, the hot metal runs out, and it burns everybody it reaches until it’s cold.',
  parts: 'x_crucibles',
  pack: 'brk_vents',
  caps: [[[0, 0.12, 0], [0, 0.48, 0], 0.27, 0], [[0.58, 0.12, 0.12], [0.58, 0.44, 0.12], 0.25, 1], [[0.2, 0.12, 0.56], [0.2, 0.4, 0.56], 0.24, 2], [[0.24, 0.66, 0.2], [0.24, 0.96, 0.2], 0.23, 3]],
  solid: [[0.25, 0.2, [0, 1, 2], 0.55]],
  about: { where: 'vents', n: [1, 2], in: [0.3, 0.72], r: 0.62, mid: [0.25, 0.2], s: [0.9, 1.05] },
  matter: 'stone',
  chips: [0.24, 0.17, 0.14],
  tough: 0.9,
  wide: 1.1,
  sound: 'breakCrucible',
  crack: 'strikeStone',
  spills: 0.2,
  haul: { 0: { m: 0.9, shards: 4, fine: true }, 1: { m: 1, drips: 'slag', embers: true, soaks: 'melt', shards: 2, fine: true }, 2: { m: 0.8, shards: 3, fine: true }, 3: { m: 0.8, shards: 3, fine: true } },
  holds(T, h) {
    if (h.of !== 1) return void (T.luck(h.of) < 0.07 && Inside.nacre(T, h, 10));
    const { is } = T.wreck,
      at = h.at || T.foot(1),
      go = vnorm([h.d[0] + 1e-4, 0, h.d[2]]);
    is.kind.forEach((k, i) => k === 'melt' && T.wreck.shed(i));
    Spill.burst([h.p[0], max(h.p[1], at[1] + 0.25), h.p[2]], vnorm([go[0], 0.45, go[2]]), { blood: 'slag', amount: 2.4, speed: 2.8, wide: 0.6 });
    FX.embers(at, 34, 2.2, [2.6, 0.9, 0.2]);
    Scald.pour(at[0], at[2], 0.62, { all: true, dmg: 8, time: 5, spread: 0.7 });
    G.after(0.22, () => Scald.pour(at[0] + go[0] * 0.75, at[2] + go[2] * 0.75, 0.7, { all: true, dmg: 8, time: 4.6, spread: 0.9 }));
    Break.kindle(at, 0.9);
  },
});
// The smiths cool their work in it. It holds as much of the sea as two men can carry, and that is too much for anybody who burns inside
Break.add('quench', {
  whole: 'ven_quench',
  called: 'tub',
  tells: 'In the Foundry, the wooden tubs are full of water. If you break one beside a Slag Penitent, the water puts out the fire inside it. Then your blade cuts through its crust until the fire comes back.',
  parts: 'x_quench',
  pack: 'brk_vents',
  caps: [[[0, 0.1, 0], [0, 0.42, 0], 0.38, 0]],
  solid: [[0, 0, 0, 0.39]],
  about: { where: 'vents', n: [1, 2], in: [0.25, 0.72], r: 0.42, mid: [0, 0], s: [0.95, 1.12] },
  matter: 'wood',
  sound: 'breakCrate',
  crack: 'strikeWood',
  haul: { 0: { m: 1.2, tough: 2, drips: 'water', soaks: 'water' } },
  holds(T, h) {
    T.wreck.is.kind.forEach((k, i) => k === 'water' && T.wreck.shed(i));
    Inside.gush(T, h, 'water', 1.15, { amount: 3, speed: 2.8 });
    Snd.play('waterCrown', { p: h.p, v: 0.7, r: rnd(0.95, 1.05) });
    if (T.luck() < 0.1) Inside.nacre(T, h, 8);
  },
});
// Clay round a bell that was cast an hour ago. It stands there red when the clay is off. Struck, it rings like the great ones, but it is not cold yet: the
// fourth stroke cracks it
Break.add('mould', {
  whole: 'ven_mould',
  tells: 'In the Foundry, there’s a new bell inside every clay mould. Strike the clay off, and then strike the bell. The sound pushes back every foe near you. The fourth blow cracks the bell.',
  parts: 'x_mould',
  pack: 'brk_vents',
  caps: [[[0, 0.1, 0], [0, 0.75, 0], 1.0, 0], [[0, 0.75, 0], [0, 1.55, 0], 0.72, 0], [[0, 1.5, 0], [0, 1.95, 0], 0.32, 0], [[0, 0.3, 0], [0, 0.55, 0], 0.62, 1], [[0, 0.55, 0], [0, 1.25, 0], 0.44, 1]],
  solid: [[0, 0, 0]],
  core: { of: 1, at: [0, 0, 0.92, 1.6], bare: 0.12 },
  matter: 'stone',
  chips: [0.52, 0.38, 0.27],
  wide: 1.9,
  fling: 0.8,
  sound: 'breakMould',
  crack: 'strikeStone',
  spills: 0.2,
  cools: 16,
  glows: [[2.4, 0.62, 0.1], 6.5],
  RINGS: 3,
  holds(T, h) {
    if (h.of) return;
    // the clay above the lowest band has nothing to hold on to any more, and falls off the bell on every side
    const { wreck: w } = T,
      { is } = w;
    w.shatter(i => is.kind[i] === 'clay' ? is.c[i][1] > 0.62 : is.kind[i] === 'band' && is.c[i][1] > 0.7, [T.p[0], T.p[1] + 0.5 * T.s, T.p[2]], 1.3);
    Snd.play('breakMould', { p: T.mid, v: 1, r: 0.86 / sqrt(T.s), keep: true });
    G.shake(0.35);
    FX.embers([T.p[0], T.p[1] + 0.9, T.p[2]], 40, 2.4, [2.4, 0.75, 0.15]);
    for (let i = 0; i < 7; i++) FX.add({ p: [T.p[0] + rnd(-0.6, 0.6), T.p[1] + rnd(0.3, 1.4), T.p[2] + rnd(-0.6, 0.6)], v: [rnd(-0.2, 0.2), rnd(0.5, 1.2), rnd(-0.2, 0.2)], t: 1, s: 0.25, s1: rnd(0.8, 1.5), c: [0.31, 0.23, 0.16], a: 0.3, l: rnd(1.2, 2.4), d: 1 });
  },
  struck(T, h) {
    if (G.time < (T.rang || 0)) return;
    T.rang = G.time + 0.3;
    const c = [T.p[0], T.p[1] + 0.8 * T.s, T.p[2]],
      big = h.hard > 2.5,
      k = big ? 1.4 : 1,
      n = (T.rings = (T.rings || 0) + 1);
    Snd.play(n > this.RINGS ? 'crackedBell' : 'bornBell', { p: c, v: 0.65 + 0.25 * k, r: (1.12 - 0.03 * n) / sqrt(T.s), keep: true });
    FX.dome(c, 1.6 + 2 * k, [0.16, 0.1, 0.035], 0.55);
    FX.wave(c[0], c[2], 0.3 + 0.3 * k, 3 + 2 * k);
    Impact.gust([c[0], 0, c[2]], 0.5 + 0.4 * k);
    FX.embers(h.p, 10, 1.6, [2.4, 1.1, 0.3]);
    Load.peal(c[0], c[2], 3.4 + 1.6 * k);
    if (n > this.RINGS) this.crack_(T, h);
  },
  crack_(T, h) {
    const { wreck: w } = T,
      bell = i => w.is.kind[i] === 'bell';
    T.gone = true;
    for (const b of w.B) if (bell(b.a) || bell(b.b)) b.h = 0;
    for (let i = 0; i < w.n; i++) if (bell(i)) w.firm[i] = false;
    w.part({ p: h.p, d: vnorm(h.d), hard: 2.4, wide: 1.6 });
    T.settle();
    G.shake(0.3);
  },
});
// A basket of coals on three legs
Break.add('lamp', {
  whole: 'ven_lamp',
  called: 'fire basket',
  tells: 'If you knock over a fire basket, the hot coals fall out in front of you. They burn for a few seconds, and they set fire to oil.',
  parts: 'x_lamp',
  pack: 'brk_vents',
  caps: [[[0, 1.25, 0], [0, 1.48, 0], 0.32, 0], [[0, 0.05, 0], [0, 1.2, 0], 0.2, 0]],
  solid: [[0, 0, 0]],
  matter: 'iron',
  tough: 1.15,
  light: true,
  fling: 0.8,
  sound: 'breakLamp',
  crack: 'hitMetal',
  spills: 0.12,
  haul: { 0: { m: 0.95, embers: true, soaks: 'coals', loose: 'coal' } },
  cools: 11,
  glows: [[1.7, 0.5, 0.09], 3.4],
  holds(T, h) {
    const go = vnorm([h.d[0] + 1e-4, 0, h.d[2]]),
      at = h.at || T.p,
      x = at[0] + go[0] * (h.at ? 0.25 : 0.7),
      z = at[2] + go[2] * (h.at ? 0.25 : 0.7);
    T.lit = [x, World.height(x, z) + 0.35, z];
    FX.embers(h.at ? h.p : [T.p[0], T.p[1] + 1.35 * T.s, T.p[2]], 46, 2.8, [2.6, 0.95, 0.2]);
    // for as long as they are bright they burn whoever walks in them
    G.after(h.at ? 0.1 : 0.35, () => {
      if (World.height(x, z) < -0.05) return void Snd.play('sizzle', { p: [x, 0, z], v: 1 });
      Scald.list.push({ x, z, r: 0.8, t: 0.3, time: 5, spread: 0.3, dmg: 5, foe: null, all: true });
      Break.kindle([x, World.height(x, z), z], 0.9);
    });
  },
});
