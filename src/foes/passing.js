// ───────────────────────── how things end. What each is made of decides it, and what killed it ─────────────────────────
// The great ones have a death of their own (Passing.of). Everything else goes by what is inside it (Passing.stuff, the words of INSIDE), and by its end:
//   burnt   the lantern was in it, or it was alight. It chars, and leaves as embers and ash
//   hewn    a heavy blow. What is in it comes out at once
//   spent   anything else. It runs out slowly
// Passing.of[name](f, t, dt): called every frame while a creature of that name lies dead, t seconds after. The name is its story's, or its own.
// It only adds to what the creature does itself; how it falls stays in its own file. tone: what the edge looks like as the body goes
// (0 water, 1 embers, 2 pale gold light)
const Passing = {
  tone: { abbess: 2, hermit: 0, ebb: 1, sisters: 2, tamsin: 1, casting: 1 },
  name: f => f.story || f.kindName,
  step(dt) {
    for (const f of G.foes) {
      if (!f.dead || f.gone) continue;
      const n = this.name(f),
        go = this.of[n];
      f.passT = (f.passT || 0) + dt;
      if (!f.passed) {
        f.passed = {};
        f.end = this.end(f);
      }
      let c = this.tone[n] || 0;
      if (go) c = go.call(this, f, f.passT, dt) || c;
      else c = this.common(f, f.passT, dt);
      if (c) for (const a of f.acts || [f.act]) if (a && a.dis) a.dis[2] = c;
    }
  },
  end(f) {
    if (f.alight || (f.burn > 0 && !f.deathBy)) return 'burnt';
    for (const h of f.hides || []) if (h.ember > 0.4) return 'burnt';
    return f.deathBy && f.deathBy.heavy ? 'hewn' : 'spent';
  },
  // returns what the edge of it looks like as it goes
  common(f, t, dt) {
    const d = Wounds.facts(f),
      is = d.inside.is || d.inside,
      go = this.stuff[is] || this.stuff.meat,
      cold = is === 'stone' || is === 'light' || is === 'slag';
    if (Wounds.level === 'none') return 0;
    if (f.end === 'burnt' && !cold) {
      this.burnt(f, t);
      return 1;
    }
    go.call(this, f, t, dt, d.blood, f.end === 'hewn');
    return is === 'light' || is === 'wax' ? 2 : is === 'slag' ? 1 : 0;
  },
  burnt(f, t) {
    this.at(f, 0.15, 'char', () => Wounds.burn(f, f.core(), 0.3, 1));
    this.at(f, 0.6, 'char2', () => Wounds.burn(f, f.core(), 0.65, 1));
    // it glows, and then it is coal: black by the time it lies still, until the edge of its going lights it again
    const k = 0.62 * smooth(0.1, 0.5, t) * (1 - 0.72 * smooth(0.7, 1.7, t)) + 0.3 * smooth(0.02, 0.4, f.disv || 0);
    for (const h of f.hides || []) if (h.on) h.ember = k;
    if (f.disv > 0.3)
      this.at(f, 0, 'ash', () => {
        const p = f.core();
        FX.dust(p, 6, 0.8, [0.022, 0.019, 0.018]);
        FX.embers(p, 18, 1.4);
        Stains.add(p[0], p[2], 0.35 + 0.4 * min(1.4, f.r || 0.5), { kind: 'scorch', col: [0.006, 0.005, 0.005], k: 0.75 });
      });
  },
  // what rises off a body while it goes. Creatures call it instead of FX.dissolve
  motes(f, p, r, n) {
    if (Wounds.level !== 'none' && f.passed && !(this.name(f) in this.tone)) {
      const d = Wounds.facts(f),
        is = d.inside.is || d.inside,
        q = [p[0] + rnd(-r, r), p[1] + rnd(-r, r) * 0.6, p[2] + rnd(-r, r)];
      if (f.end === 'burnt') return FX.embers(q, n + 1, 0.6);
      if (is === 'drowned' && random() < 0.5) return FX.embers(q, n, 0.32, [1.25, 0.6, 0.22]); // its roe drifts off
      if (is === 'light') return FX.embers(q, n + 1, 0.5, [0.7, 1.7, 1.9]);
      if (is === 'slag') return random() < 0.35 ? FX.dust(q, 1, 0.3, [0.085, 0.058, 0.045]) : FX.embers(q, n, 0.5, [1.9, 0.5, 0.1]);
      if (is === 'wax') return FX.embers(q, n, 0.4, [1.8, 1.2, 0.5]);
      if ((is === 'stone' || is === 'silt' || is === 'wood' || is === 'rope') && random() < 0.2) return FX.dust(q, 2, 0.3, [0.1, 0.09, 0.075]);
    }
    FX.dissolve(p, r, n);
  },
  at(f, t, k, go) {
    if (f.passT < t || f.passed[k]) return;
    f.passed[k] = 1;
    go();
  },
  // some place on it: a wound if it has one, or a joint
  place(f) {
    const l = [];
    for (const h of f.hides || []) if (h.line >= 0) for (const w of h.w) if (w.on) l.push(w);
    if (l.length && random() < 0.7) return pick(l).world([0, 0, 0]);
    if (!f.rig) return vadd(f.core(), [rnd(-0.7, 0.7), rnd(-0.6, 0.6), rnd(-0.7, 0.7)]);
    const P = f.rig.P;
    return P[1 + ((random() * min(14, P.length - 1)) | 0)].slice();
  },
  // a new wound somewhere on the skin that a bone moves
  crack(f, bone, o) {
    const h = f.hides && f.hides[o.mesh || 0];
    if (!h || h.line < 0 || !(h.an.ball[bone * 4 + 3] > 0)) return null;
    const b = h.an.ball,
      i = bone * 4,
      r = b[i + 3],
      d = vnorm([rnd(-1, 1), rnd(-0.6, 0.8), rnd(-1, 1)]);
    return Wounds.open(f, bone, [b[i] + d[0] * r, b[i + 1] + d[1] * r, b[i + 2] + d[2] * r], o);
  },
  of: {
    // she was nacre with light in it. The light gets out, a crack at a time, then all at once
    abbess(f, t) {
      [0.35, 1.0, 1.55, 2.0, 2.35, 2.65, 2.9, 3.1].forEach((s, i) =>
        this.at(f, s, i, () => {
          const p = this.place(f),
            d = vnorm([rnd(-1, 1), rnd(0.1, 1), rnd(-1, 1)]);
          Spill.burst(p, d, { blood: 'light', amount: 0.7 + i * 0.09, speed: 3.2 });
          Debris.throwChips(p, d, 'shell', 5);
          FX.flash(p, 0.6 + 0.12 * i, [0.9, 1.5, 1.7], 0.22);
          G.light(p, [1.2, 2.4, 2.6], 6, 0.3);
          Snd.play('nacreCrack', { p, v: 0.55 + 0.06 * i, r: 0.88 + 0.045 * i });
        }),
      );
      this.at(f, 3.5, 'all', () => {
        const p = f.core();
        FX.dome(p, 3.4, [0.7, 1.2, 1.25], 0.7);
        G.light(p, [3.4, 5.4, 5.6], 15, 0.9);
        for (let i = 0; i < 4; i++) Debris.throwChips(p, vnorm([rnd(-1, 1), 0.7, rnd(-1, 1)]), 'shell', 8);
        FX.embers(p, 46, 2.6, [1.5, 1.9, 1.7]);
        Snd.play('abbessBurst', { p, keep: true });
      });
    },
    // the bell gives before the arms do
    hermit(f, t) {
      [0.12, 0.45, 0.8].forEach((s, i) =>
        this.at(f, s, i, () => {
          const w = this.crack(f, 1, { kind: 'cut', matter: 'bronze', size: 1.6 + 0.7 * i }),
            p = w ? w.world([0, 0, 0]) : f.core();
          FX.sparks(p, 12 + 6 * i, [0, 0.4, 0], [3.2, 2, 0.8], 6);
          Snd.play('bellCrack', { p, v: 0.8 + 0.1 * i, r: 1 - 0.06 * i });
        }),
      );
      this.at(f, 1.22, 'split', () => {
        const p = f.core();
        Snd.play('bellPart', { p, keep: true });
        for (let i = 0; i < 3; i++) Debris.throwChips(p, vnorm([rnd(-1, 1), 0.8, rnd(-1, 1)]), 'bronze', 9);
        for (let i = 0; i < 3; i++) Spill.burst(this.place(f), [rnd(-0.5, 0.5), 0.8, rnd(-0.5, 0.5)], { blood: 'blood', amount: 1.2, speed: 2.6, wide: 0.8 });
      });
    },
    // let off. The fire goes down in it, the crust closes over the last of it, ticking as it cools, and then there is nothing in there to hold it up
    penitent(f, t) {
      [1.35, 1.62, 1.95, 2.2, 2.5, 2.75].forEach((s, i) =>
        this.at(f, s, i, () => {
          const p = this.place(f);
          Snd.play('drip', { p, v: 0.5, r: 1.5 - 0.12 * i });
          FX.embers(p, 3, 0.4, [1.6, 0.4, 0.08]);
        }),
      );
      for (const h of f.hides || []) h.ember = -0.93 * smooth(1.2, 2.9, t);
      const c = f.disv || 0;
      [0.04, 0.22, 0.42, 0.62].forEach((s, i) => {
        if (c < s) return;
        this.at(f, 0, 'fall' + i, () => {
          for (let k = 0; k < 2; k++) {
            const p = this.place(f);
            Debris.throwChips(p, [rnd(-0.5, 0.5), 0.35, rnd(-0.5, 0.5)], 'slag', 9);
            FX.dust(p, 3, 0.45, [0.085, 0.058, 0.045]);
          }
          Snd.play('crackStone', { p: f.core(), v: 0.6 - 0.08 * i, r: 0.75 + 0.07 * i });
          if (i === 1) Stains.add(f.pos[0], f.pos[2], 0.62, { kind: 'scorch', col: [0.008, 0.006, 0.006], k: 0.8 });
        });
      });
      return 1;
    },
    // old keels and pitch, and a crown of lit candles: he burns from inside, as ships do
    ebb(f, t, dt) {
      [0.15, 0.4, 0.7, 1.0, 1.3].forEach((s, i) =>
        this.at(f, s, i, () => {
          const w = this.crack(f, [2, 3, 1, 5, 2][i], { kind: 'crush', size: 1.1 });
          if (!w) return;
          const p = w.world([0, 0, 0]);
          w.heat = 1;
          Fire.add(p, 0.2 + 0.05 * i, 3.2, 0, w, f);
          Debris.throwChips(p, [rnd(-0.5, 0.5), 0.7, rnd(-0.5, 0.5)], 'wood', 8);
          Snd.play('keelBreak', { p, v: 0.75 + 0.06 * i, r: rnd(0.9, 1.06) });
        }),
      );
      for (const h of f.hides || []) if (h.on) h.ember = max(h.ember || 0, 0.9 * smooth(0.2, 1.6, t));
      this.at(f, 0.9, 'burn', () => {
        Wounds.burn(f, f.core(), 1.4, 1);
        Snd.play('ebbBlaze', { p: f.core(), keep: true });
      });
      this.at(f, 1.9, 'burn2', () => Wounds.burn(f, vadd(f.core(), [0, 0.8, 0]), 1.8, 1));
      if (random() < dt * 14 * FX.q) FX.embers(this.place(f), 3, 1.8);
      // he comes down on his face, and the fire goes up from under him
      this.at(f, 2.42, 'fall', () => {
        const p = f.rig.P[3].slice();
        FX.embers(p, 70, 3.6);
        for (let i = 0; i < 2; i++) Debris.throwChips(this.place(f), [rnd(-0.6, 0.6), 0.9, rnd(-0.6, 0.6)], 'wood', 10);
        FX.dust(p, 9, 1.5, [0.03, 0.026, 0.024]);
        G.light(p, [4, 1.7, 0.4], 12, 0.8);
      });
    },
    // the first to fall gives her light to the other. When the second falls there is nobody left to hand it to: the lamp breaks and its oil burns out
    sisters(f, t, dt) {
      this.at(f, 0.02, 'last', () => {
        f.lastOne = !f.sister();
        f.lampAt = [f.pos[0], 0, f.pos[2]];
        if (!f.lastOne) Snd.play('lampGiven', { p: f.core() });
      });
      if (!f.lastOne) {
        if (t < 1.5 && random() < dt * 30 * FX.q) FX.embers(f.core(), 2, 1.1, [0.6, 1.0, 1.5]);
        return;
      }
      if (f.pair && f.pair.stage) return; // it has been put down between them (story/scene_ends.js)
      this.at(f, 0.5, 'break', () => {
        const L = f.pair;
        if (L && L.p) {
          f.lampAt = [L.p[0], 0, L.p[2]];
          L.lit = 0;
        }
        const x = f.lampAt[0],
          z = f.lampAt[2],
          p = [x, World.height(x, z, f.pos[1]) + 0.2, z];
        f.lampAt[1] = p[1];
        Debris.throwChips(p, [0, 0.9, 0], 'glass', 12);
        Snd.play('lampBreaks', { p, keep: true });
        Stains.pool(x, z, 0.7, SPILLS.oil, 1);
        G.light(p, [3, 1.9, 0.6], 8, 0.5);
      });
      this.at(f, 1.1, 'light', () => Fire.touch(f.lampAt, 1.4));
      if (t > 0.6 && t < 3.4 && random() < dt * 22 * FX.q) FX.embers(vadd(f.lampAt, [rnd(-0.3, 0.3), 0.2, rnd(-0.3, 0.3)]), 2, 1.3, [2.2, 1.4, 0.5]);
    },
    // forty years of what it picked up. All of it comes down at 1.52 (GLE_MOVES.die), and then nobody holds on to anything any more
    gleaner(f, t, dt) {
      const d = Wounds.facts(f),
        full = Wounds.level !== 'none',
        burnt = full && f.end === 'burnt';
      if (burnt) this.burnt(f, t);
      else if (full) this.stuff.hollow.call(this, f, t, dt, d.blood, f.end === 'hewn');
      [1.54, 1.62, 1.76, 1.95].forEach((s, i) =>
        this.at(f, s, 'drop' + i, () => {
          const p = this.middle(f);
          for (let j = 0; j < 6 * Spill.q; j++) {
            const m = MATTER[pick(['bronze', 'bronze', 'bone', 'iron', 'wood', 'glass'])],
              a = rnd(TAU);
            Debris.chip(m.chips || 'shard', p, [sin(a) * rnd(0.8, 2.6), rnd(1, 3), cos(a) * rnd(0.8, 2.6)], m.c, m.metal, m.rough, rnd(2, 3.6));
          }
          Snd.play(['clatter', 'hitWood', 'clatter', 'hitMetal'][i], { p, v: 0.4, r: rnd(1.1, 1.4) });
        }),
      );
      return burnt ? 1 : 0;
    },
    // his colours have run (fencer.js sees to that). What is left is the ink, and the chalk he was built on
    fencer(f, t, dt) {
      const full = Wounds.level !== 'none',
        big = f.end === 'hewn';
      if (full && f.end === 'burnt') {
        this.burnt(f, t);
        return 1;
      }
      this.at(f, big ? 0.05 : f.colours + 2.1, 'ink', () => {
        f.drain(big ? 1 : 0.55);
        if (!full) return;
        const s = Wounds.facts(f).blood;
        Spill.burst(this.place(f), big ? f.deathBy.dir : [0, 0.5, 0], { blood: s, amount: big ? 1.3 : 0.6, speed: big ? 3.2 : 1.6, wide: 0.8 });
        if (big) Debris.throwChips(this.place(f), f.deathBy.dir, 'shell', 6);
      });
      if (full) this.at(f, big ? 1.3 : f.colours + 2.9, 'pool', () => Stains.pool(f.core()[0], f.core()[2], big ? 1.1 : 0.8, Wounds.facts(f).blood, 3));
    },
    // she sets. What still runs in her gets as far as it gets. The fire behind the door goes down to a red eye, and out, and then she is what she cast:
    // she ticks as she cools, slower and lower, and at the end she rings once, by herself
    tamsin(f, t) {
      const full = Wounds.level !== 'none';
      if (full)
        [0.5, 0.95, 1.5, 2.2, 3.0].forEach((s, i) =>
          this.at(f, s, i, () => {
            const p = this.place(f);
            Spill.burst(p, [rnd(-0.4, 0.4), 0.5, rnd(-0.4, 0.4)], { blood: Wounds.facts(f).blood, amount: 0.9 - 0.15 * i, speed: 2.4 - 0.35 * i, wide: 0.6 });
            FX.embers(p, 9 - i, 0.8);
          }),
        );
      for (const h of f.hides || []) h.ember = -0.97 * smooth(2, 6.4, t);
      [3.1, 3.5, 4.0, 4.7, 5.5, 6.3].forEach((s, i) => this.at(f, s, 'tick' + i, () => Snd.play('tamsinTick', { p: this.place(f), v: 0.75 - 0.05 * i, r: 1.25 - 0.09 * i })));
      this.at(f, 7.3, 'set', () => {
        const p = f.core();
        Snd.play('tamsinSet', { p, keep: true });
        FX.dust(p, 5, 0.7);
      });
      return 1;
    },
    // what comes of him he sees to himself (casting.js): he bursts, or he breaks
    casting: () => 1,
  },
  middle: f => (f.sk ? f.sk.P[2].slice() : f.core()),
  // t seconds dead, s what runs in it (SPILLS), big: it was hewn
  stuff: {
    meat(f, t, dt, s, big) {
      if (big) this.at(f, 0.06, 'burst', () => Spill.burst(this.place(f), f.deathBy.dir, { blood: s, amount: 1.1, speed: 3, wide: 0.8 }));
      // the heart goes on a little while, each beat weaker
      [0.35, 0.85, 1.45].forEach((q, i) => this.at(f, q, i, () => Spill.burst(this.place(f), [rnd(-0.4, 0.4), 0.8, rnd(-0.4, 0.4)], { blood: s, amount: 0.5 - 0.14 * i, speed: 1.7 - 0.4 * i })));
    },
    drowned(f, t, dt, s, big) {
      this.stuff.meat.call(this, f, t, dt, s, big);
      // the last air it was holding
      const m = f.rig && f.rig.P[4];
      if (m && !(f.lost && f.lost.head)) [0.5, 0.95, 1.25].forEach((q, i) => this.at(f, q, 'air' + i, () => FX.dissolve(m, 0.06, 7 - 2 * i)));
    },
    // nobody in it: the sea it was full of runs out, and the skin goes flat
    hollow(f, t, dt, s, big) {
      this.at(f, big ? 0.05 : 0.3, 'run', () => {
        for (let i = 0; i < (big ? 3 : 2); i++) Spill.burst(this.place(f), [rnd(-0.6, 0.6), 0.5, rnd(-0.6, 0.6)], { blood: s, amount: big ? 1 : 0.6, speed: 2.2, wide: 0.7 });
      });
      this.at(f, 1.5, 'out', () => {
        const p = this.middle(f),
          y = World.height(p[0], p[2], p[1]);
        FX.splash([p[0], y, p[2]], 0.5, 14);
        Stains.pool(p[0], p[2], 0.8, s, 3, 0, y);
      });
    },
    wood(f, t, dt, s, big) {
      (big ? [0.05, 0.3, 0.7] : [0.4, 0.9]).forEach((q, i) =>
        this.at(f, q, i, () => {
          const p = this.place(f);
          Debris.throwChips(p, [rnd(-0.6, 0.6), 0.7, rnd(-0.6, 0.6)], 'wood', big ? 8 : 5);
          Snd.play('gashWood', { p, v: 0.6, r: rnd(0.7, 0.95) });
        }),
      );
    },
    stone(f, t, dt, s, big) {
      (big ? [0.05, 0.25, 0.6, 1] : [0.4, 0.8, 1.2]).forEach((q, i) =>
        this.at(f, q, i, () => {
          const p = this.place(f);
          Debris.throwChips(p, [rnd(-0.6, 0.6), 0.6, rnd(-0.6, 0.6)], 'stone', 7);
          FX.dust(p, 4, 0.5, [0.11, 0.105, 0.095]);
          Snd.play('crackStone', { p, v: 0.6, r: rnd(0.8, 1) });
        }),
      );
    },
    light(f, t, dt, s, big) {
      this.at(f, big ? 0.1 : 0.7, 'out', () => {
        const p = f.core();
        FX.flash(p, 1.1, [0.8, 1.7, 1.9], 0.3);
        G.light(p, [1.2, 3, 3.2], 7, 0.6);
        FX.embers(p, 22, 1.5, [0.7, 1.7, 1.9]);
      });
    },
    wax(f, t, dt, s) {
      this.at(f, 0.5, 'melt', () => Stains.pool(f.pos[0], f.pos[2], 0.6, s, 3));
    },
    silt(f, t, dt, s) {
      [0.2, 0.7, 1.2].forEach((q, i) => this.at(f, q, i, () => FX.dust(this.place(f), 5, 0.6, [0.12, 0.112, 0.09])));
    },
  },
};
Passing.stuff.mantle = Passing.stuff.meat; // three hearts, and they give out one after another
Passing.stuff.rope = Passing.stuff.silt;
Passing.stuff.slag = Passing.stuff.stone;
