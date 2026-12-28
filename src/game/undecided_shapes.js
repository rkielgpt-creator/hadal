// ───────────────────────── what an undecided place can be, and the themes that are spread over the land ─────────────────────────
// Everything here is built from beams, boards and tubes when he comes near (made.js). While it shivers only its outline of sand is seen, so an outline that is
// read at a glance is worth more than fine work. How the pieces are written: RAW in gen/works.js.
{
  const U = Undecided,
    BLACK = { l: 0, s: 1, r: 1, c: '#070605' }, GLOW = { l: 16, s: 1, r: 0.3, c: '#ffc978', e: 0.7 }, BRONZE = { l: 4, s: 3, r: 0.34, m: 0.92, c: '#94703a' }, POOL = { l: 16, s: 1, r: 0.04, c: '#4fd8cf', e: 0.3 }, TOOTH = { l: 2, s: 1, r: 0.45, c: '#d9d2bb' },
    more = () => round(clamp((Growth.cost() === Infinity ? 600 : Growth.cost()) * 0.42, 45, 420)), // a purse worth picking up, however far he has grown
    // somebody of this region who is up to so much
    who = (R, lo, hi) => {
      const F = (World.realm && Climes.over(World.realm.id, null).foes) || Regions.defs[World.region].foes || {}, ids = Object.keys(F).filter(k => Bestiary.defs[k] && (ENCOUNTER_COST[k] || 1) >= lo && (ENCOUNTER_COST[k] || 1) <= hi);
      return R.weigh(ids.length ? ids : Object.keys(F), k => F[k]) || 'gleaner';
    },
    // a foe comes out of it. then(foe) when it falls
    comes = (q, id, o, then) => {
      const s = G.spawnFoe(id, { x: q.p[0], y: q.p[1], z: q.p[2], yaw: q.yaw, seed: gmix(q.n.seed, 5), node: q.n.id, once: true, guest: true, ...o });
      s.then(f => f && f.rouse && G.after(0.4, () => !f.dead && f.rouse(true)));
      const off = Bus.on('kill', d => {
        if (d.foe !== s.foe) return;
        off();
        then && then(d.foe);
      });
      q.out.push(off, () => s.foe && !s.foe.dead && G.removeFoe(s));
      return s;
    };

  // ───── a gift on a stone: what is on it decides itself
  const table = b => {
    const c = b.works, t = b.R0;
    c.box([0, 0.66, 0], [0.62, 0.085, 0.42], t.rnd(-0.06, 0.06), 'pale', 1.05, { jit: 0.03, far: true });
    for (const s of [-1, 1]) c.box([s * 0.36, 0.28, 0], [0.13, 0.32, 0.3], t.rnd(-0.1, 0.1), 'stone', 0.85, { jit: 0.03 });
    b.solid(0, 0, 0.55, 0.75, 'stone');
  };
  const gift = (id, name, mesh, s, find) => U.add(id, {
    name, voice: ['find' + { drink: 'Flask', purse: 'Nacre', gear: 'Gear' }[id], 0.22],
    build(b) { b.set(mesh, 0, 0.75, 0, { s }); },
    set(q, T) {
      T.fall();
      if (R.tiles.has(T.key)) R.cutTile(T.key); // what lies there now can be picked up
      Finds.lay(q.n, { p: vadd(q.p, [0, 0.77, 0]), yaw: q.yaw, ...find(q) }, q.key + 'g', q.out);
      q.used();
    },
  });
  gift('drink', 'a drink', 'fnd_flask', 1.9, () => ({ id: 'flask' }));
  gift('purse', 'nacre', 'fnd_nacre', 2, q => ({ id: 'nacre', amount: q.f.sum || (q.f.sum = more()) }));
  gift('gear', 'something for the rope', 'fnd_gear', 1.8, () => ({ id: '*' }));

  // ───── a chest, and a chest that has teeth
  const body = (c, open) => {
    c.box([0, 0.23, 0], [0.5, 0.23, 0.3], 0, 'dark', 1.25, { far: true });
    c.box([0, 0.462, 0], [0.45, 0.004, 0.25], 0, BLACK, 1);
    for (const x of [-0.31, 0.31]) c.box([x, 0.23, 0], [0.04, 0.236, 0.318], 0, 'iron', 1.2);
    for (const y of [0.05, 0.42]) c.box([0, y, 0], [0.515, 0.022, 0.312], 0, 'iron', 1);
  }, lid = (M, S) => { // about its hinge, which is behind and on top
    M.paint(S.wood, 0.95);
    M.tube([[-0.5, 0, 0.3], [0.5, 0, 0.3]], 0.3, 12, { turn: 0 });
    M.paint(S.iron, 1.2);
    for (const x of [-0.31, 0.31]) M.tube([[x - 0.04, 0, 0.3], [x + 0.04, 0, 0.3]], 0.312, 12, { turn: 0 });
    M.box([0, -0.02, 0.61], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.07, 0.09, 0.02]);
  }, shut = c => {
    c.tube([[-0.5, 0.47, 0], [0.5, 0.47, 0]], 0.3, 12, 'wood', 0.95, { far: true });
    for (const x of [-0.31, 0.31]) c.tube([[x - 0.04, 0.47, 0], [x + 0.04, 0.47, 0]], 0.312, 12, 'iron', 1.2);
    c.box([0, 0.45, 0.31], [0.07, 0.09, 0.02], 0, 'iron', 1.4);
  };
  U.add('chest', {
    name: 'a chest', voice: ['knockOnce', 0.35, 0.8],
    build(b) { body(b.works); shut(b.works); b.solid(0, 0, 0.42, 0.75, 'wood'); },
    set(q, T) {
      // the same again, with a lid that moves
      const L = new Made({ n: q.n, key: q.key + '.live', p: q.p, yaw: q.yaw, seed: gmix(q.n.seed, 3) }, b => { body(b.works); b.solid(0, 0, 0.42, 0.75, 'wood'); });
      q.lid = L.part(lid, [0, 0.47, -0.3]);
      T.fall();
      T.hidden = true;
      if (R.tiles.has(T.key)) R.cutTile(T.key);
      L.show();
      L.stand();
      q.live = L;
      q.out.push(() => (L.free(), (q.live = null)));
      q.gape = q.f.used ? 1 : 0;
      this.lift(q);
      if (q.f.used) return;
      const o = G.offer({ p: q.p, r: 1.7, text: 'Open the chest', run: () => {
        o.remove();
        q.used();
        q.opens = 0;
        Snd.play('loadCreak', { p: q.p, v: 0.8, r: 1.25 });
        Snd.play('undChest', { p: q.p });
      } });
      q.out.push(() => o.remove());
    },
    lift(q) { q.lid.q = qaxis(1, 0, 0, -1.75 * q.gape); },
    step(q, dt) {
      if (!q.live) return;
      q.live.draw();
      if (q.opens === undefined || q.gape >= 1) return;
      q.opens += dt;
      const u = sat(q.opens / 0.75);
      q.gape = u >= 1 ? 1 : 1.08 * sin((u * PI) / 2) - 0.08 * u;
      this.lift(q);
      if (u < 0.45 || q.gave) return;
      q.gave = 1;
      const at = vadd(q.p, [0, 0.62, 0]), f = dirY(q.yaw), R = new Chance(gmix(q.n.seed, 9)), out = (id, a, o) => Finds.drop(id, at, { v: [f[0] * 1.5 + f[2] * a, 3.6, f[2] * 1.5 - f[0] * a], ...o });
      FX.flash(at, 1.3, [0.9, 1.1, 1.2], 0.6);
      FX.embers(at, 14, 1.2, [1.2, 1.7, 1.8]);
      out('nacre', -0.9, { amount: more() });
      if (R.chance(0.3)) out('*', 0.9);
      else if (R.chance(0.5)) out('flask', 0.9);
      if (typeof Tempers !== 'undefined' && R.chance(0.45)) out(Tempers.here(R), 0);
    },
  });
  U.add('teeth', {
    name: 'a chest', voice: ['crackBone', 0.3, 0.8], keep: true,
    build(b) {
      const c = b.works;
      body(c);
      // the lid stands open by a hand, and what is along its edge is not a lock
      c.tube([[-0.5, 0.56, 0.02], [0.5, 0.56, 0.02]], 0.3, 12, 'wood', 0.95, { far: true });
      for (let i = 0; i < 9; i++) {
        const x = -0.44 + i * 0.11, l = 0.07 + 0.05 * ((i * 7) % 3) / 2;
        c.beam([x, 0.46, 0.3], [x + 0.01, 0.46 + l, 0.33], 0.02, 0.014, TOOTH, 1, { taper: 0.15 });
        c.beam([x + 0.055, 0.6, 0.31], [x + 0.05, 0.6 - l, 0.34], 0.02, 0.014, TOOTH, 1, { taper: 0.15 });
      }
      b.solid(0, 0, 0.42, 0.8, 'wood');
    },
    set(q, T, now) {
      if (q.f.used) return void (T.fall(), R.tiles.has(T.key) && R.cutTile(T.key));
      const go = () => {
        if (q.gone) return;
        T.fall();
        if (R.tiles.has(T.key)) R.cutTile(T.key);
        const c = vadd(q.p, [0, 0.4, 0]);
        FX.dust(c, 14, 0.8);
        Debris.throwChips && Debris.throwChips(c, [0, 1, 0], 'wood', 14, null, [0, 5, 0]);
        Snd.play('woodSplit', { p: q.p });
        G.shake(0.4);
        comes(q, who(q.R, 2, 4), { elite: true }, f => {
          q.used();
          const p = f.pos ? vadd(f.pos, [0, 0.8, 0]) : c;
          Finds.drop('nacre', p, { amount: round(more() * 1.6) });
          Finds.drop(q.R.chance(0.45) ? '*' : 'flask', p);
        });
      };
      Snd.play('crackBone', { p: q.p, v: 1, r: 0.7 });
      G.after(now ? 0.35 : 0.05, go);
    },
  });

  // ───── a door that stands by itself, and another one somewhere else that is the same door
  const door = (b, leaf = true) => {
    const c = b.works;
    for (const s of [-1, 1]) c.beam([s * 0.64, -0.15, 0], [s * 0.64, 2.3, 0], 0.09, 0.1, 'dark', 1.1, { far: true });
    c.beam([-0.86, 2.36, 0], [0.86, 2.4, 0], 0.09, 0.12, 'dark', 1.15, { far: true });
    c.box([0, 0.03, 0], [0.62, 0.05, 0.2], 0, 'pale', 1);
    c.box([0, 1.17, -0.03], [0.56, 1.13, 0.008], 0, GLOW, 1); // light from the other side of it, round the edges
    if (!leaf) return;
    for (let i = 0; i < 4; i++) c.box([-0.405 + i * 0.27, 1.16, 0.02], [0.128, 1.08, 0.03], 0, 'wood', 0.85 + 0.12 * (i % 3), { far: !i });
    for (const y of [0.45, 1.85]) c.box([0, y, 0.055], [0.53, 0.045, 0.012], 0, 'iron', 1.2);
    c.tube(Array.from({ length: 9 }, (_, i) => [0.36 + 0.07 * sin((i / 8) * TAU), 1.12 + 0.07 * cos((i / 8) * TAU), 0.075]), 0.012, 4, 'iron', 1.6, { cap: false });
    b.solid(-0.4, 0, 0.18, 2.4, 'wood');
    b.solid(0.4, 0, 0.18, 2.4, 'wood');
    b.solid(0, 0, 0.18, 2.4, 'wood');
  };
  U.door = door;
  U.add('door', {
    name: 'a door', voice: ['knockTwice', 0.4],
    build: b => door(b),
    set(q, T) {
      const o = G.offer({ p: q.at ? q.at : vadd(q.p, vmul(dirY(q.yaw), 0.7)), r: 1.5, text: 'Go through the door', run: () => Undecided.through(q) });
      q.out.push(() => o.remove());
    },
  });

  // ───── ways
  U.add('stair', {
    name: 'a stair', voice: ['setsStone', 0.25, 1.2],
    build(b, q) {
      const [e, t] = q.q.to, a = q.p;
      b.deck([[a[0], a[2], a[1]], [e[0], e[2], t[1]], [t[0], t[2], t[1]]], { world: true, w: 1.15, steps: true, kind: 'auto', at: [a[0], a[2]], name: 'stair' });
    },
  });
  U.add('bridge', {
    name: 'a bridge', voice: ['creakWood', 0.4],
    build(b, q) {
      const t = q.q.to[0], a = q.p, m = vlerp(a, t, 0.5);
      b.deck([[a[0], a[2], a[1]], [m[0], m[2], m[1] + 0.22], [t[0], t[2], t[1]]], { world: true, w: 1.2, kind: 'auto', posts: q.q.h < 7, at: [a[0], a[2]], name: 'bridge' });
    },
  });

  // ───── somebody
  U.add('friend', {
    name: 'somebody', voice: ['choirHum', 0.3, 1.1],
    build(b) {
      const c = b.works, pale = 'pale';
      c.tube([[0, 0, 0], [0, 0.35, 0.01], [0, 0.8, 0], [0, 1.08, -0.01], [0, 1.3, 0], [0, 1.44, 0]], [0.31, 0.27, 0.21, 0.17, 0.2, 0.09], 9, pale, 1, { far: true });
      c.tube([[0, 1.44, 0.01], [0, 1.52, 0.02], [0, 1.62, 0.02], [0, 1.72, 0.01], [0, 1.78, 0]], [0.06, 0.1, 0.12, 0.09, 0.03], 8, pale, 1.1, { far: true });
      c.tube([[0.19, 1.33, 0], [0.31, 1.1, 0.14], [0.24, 1.12, 0.4]], [0.07, 0.055, 0.035], 6, pale, 1);
      c.tube([[-0.19, 1.33, 0], [-0.36, 1.36, 0.1], [-0.42, 1.66, 0.16]], [0.07, 0.055, 0.035], 6, pale, 1);
      c.box([0.24, 0.92, 0.42], [0.06, 0.085, 0.06], 0, GLOW, 1.2, { far: true });
      c.box([0.24, 1.02, 0.42], [0.075, 0.015, 0.075], 0, 'iron', 1);
      b.flame(0.24, 0.9, 0.42, 0.1);
      b.solid(0, 0, 0.26, 1.8, 'stone');
    },
    set(q, T) {
      T.loosen(0.86); // an outline is all there ever is of them
      T.cap(0.86);
      q.up = 0;
      if (q.f.used) return void (T.fall(), R.tiles.has(T.key) && R.cutTile(T.key));
      const o = G.offer({ p: q.p, r: 2, text: 'Sit with them', run: () => {
        o.remove();
        q.used();
        const p = G.player, L = THINGS.friend;
        p.healT = p.maxHp;
        p.flask = p.maxFlask;
        q.up = 1e-3;
        UI.sub({ name: 'Somebody', text: L[(Undecided.heard = ((Undecided.heard === undefined ? q.R.int(0, L.length - 1) : Undecided.heard) + 1) % L.length)], secs: 6 });
        Snd.play('choirHum', { p: q.p, v: 0.9 });
        FX.embers(vadd(q.p, [0, 1, 0]), 24, 0.8, [1.9, 1.3, 0.6]);
      } });
      q.out.push(() => o.remove());
    },
    step(q, dt, T) {
      // they fade as they are listened to
      if (!q.up) return void (T.tile && T.tile.b && T.cap(0.84 + 0.04 * sin(q.t * 1.6)));
      q.up += dt;
      T.cap(0.86 - 1.3 * smooth(3.5, 7.5, q.up));
      if (random() < dt * 14) FX.put(11, q.p[0] + rnd(-0.3, 0.3), q.p[1] + rnd(0.2, 1.7), q.p[2] + rnd(-0.3, 0.3), 0, rnd(0.3, 0.8), 0, rnd(1, 2), 0.02, 0.008, 0.3, 0.8, 1.8, 1.1, 0.4, 0, 1e6, 0, 0, 0, 1.5, 0.05);
      if (q.up > 7.6 && !q.left) {
        q.left = 1;
        T.fall();
        if (R.tiles.has(T.key)) R.cutTile(T.key);
        Finds.drop('nacre', vadd(q.p, [0, 0.8, 0]), { amount: more(), v: [0, 1.5, 0] });
      }
    },
  });
  U.add('foe', {
    name: 'somebody', voice: ['breathPain', 0.4, 0.55], keep: true,
    build(b) {
      const c = b.works, m = 'dark';
      c.tube([[0, 0, -0.08], [0, 0.5, -0.12], [0, 0.95, -0.02], [0, 1.22, 0.14], [0, 1.3, 0.3]], [0.2, 0.19, 0.27, 0.2, 0.09], 8, m, 1, { far: true });
      c.tube([[0, 1.3, 0.28], [0, 1.27, 0.4], [0, 1.17, 0.52]], [0.09, 0.13, 0.05], 7, m, 1.1, { far: true });
      for (const s of [-1, 1]) {
        c.tube([[s * 0.22, 1.2, 0.08], [s * 0.5, 0.86, 0.22], [s * 0.42, 0.3, 0.5]], [0.08, 0.06, 0.05], 6, m, 1);
        for (let i = -1; i < 2; i++) c.beam([s * 0.42 + i * 0.05, 0.32, 0.5], [s * 0.4 + i * 0.11, 0.05, 0.66], 0.014, 0.014, TOOTH, 0.9, { taper: 0.1 });
        c.beam([s * 0.07, 1.34, 0.3], [s * 0.2, 1.72, 0.16], 0.03, 0.03, 'bone', 0.8, { taper: 0.1 });
      }
      for (let i = 0; i < 4; i++) c.beam([0, 0.75 + i * 0.15, -0.26 + i * 0.09], [0, 0.95 + i * 0.16, -0.52 + i * 0.08], 0.012, 0.05, m, 1, { taper: 0.1 });
      b.solid(0, 0, 0.3, 1.5, 'stone');
    },
    set(q, T) {
      T.fall();
      if (R.tiles.has(T.key)) R.cutTile(T.key);
      if (q.f.used) return;
      FX.dust(vadd(q.p, [0, 0.8, 0]), 12, 0.6);
      comes(q, who(q.R, 1, 2.6), {}, f => {
        q.used();
        Finds.drop('nacre', f.pos ? vadd(f.pos, [0, 0.8, 0]) : vadd(q.p, [0, 0.8, 0]), { amount: round(more() * 0.8) });
      });
    },
  });

  // ───── by the way: a lamp to get warm by, or a bell that nobody can stand
  U.add('lamp', {
    name: 'a lamp', voice: ['beaconHum', 0.3, 1.2],
    build(b) {
      const c = b.works;
      c.box([0, 0.1, 0], [0.26, 0.12, 0.26], 0.4, 'stone', 1, { far: true });
      c.tube([[0, 0.1, 0], [0, 1.7, 0]], [0.055, 0.04], 6, 'iron', 1.2, { far: true });
      c.tube([[0, 1.7, 0], [0, 1.86, 0.05], [0, 1.9, 0.2], [0, 1.86, 0.32]], 0.025, 5, 'iron', 1.2);
      c.box([0, 1.6, 0.32], [0.13, 0.015, 0.13], 0, 'iron', 1.2);
      c.box([0, 1.82, 0.32], [0.13, 0.03, 0.13], 0, 'iron', 1.2, { taper: 0.4 });
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.box([x * 0.11, 1.7, 0.32 + z * 0.11], [0.012, 0.11, 0.012], 0, 'iron', 1.2);
      c.box([0, 1.7, 0.32], [0.07, 0.08, 0.07], 0, GLOW, 1.4, { far: true });
      b.flame(0, 1.66, 0.32, 0.2);
      b.solid(0, 0, 0.24, 2, 'iron');
    },
    set(q, T) {
      const l = G.addLamp({ p: T.at(0, 1.7, 0.36), c: [3.6, 2, 0.75], r: 9, v: 1 });
      q.out.push(() => l.remove(), Bus.on('rest', () => (q.f.warm = 0)));
    },
    step(q, dt) {
      const p = G.player, near = q.d < 4 && !G.combat && !p.dead && !Dark.on;
      if (!near || (q.f.warm || 0) > 0.75 || p.hp >= p.maxHp) return;
      const h = min(p.maxHp * 0.075 * dt, p.maxHp - p.hp);
      p.hp += h;
      q.f.warm = (q.f.warm || 0) + h / p.maxHp;
      if (!q.f.used && q.f.warm > 0.1) q.used();
      if (random() < dt * 9) FX.embers(vadd(q.p, [rnd(-0.2, 0.2), 1.6, rnd(-0.2, 0.2)]), 1, 0.6);
    },
  });
  U.add('bell', {
    name: 'a bell', voice: ['bell', 0.22, 1.3],
    build(b) {
      const c = b.works;
      for (const s of [-1, 1]) for (const f of [-1, 1]) c.beam([s * 0.72, -0.1, f * 0.34], [s * 0.56, 2.05, 0], 0.055, 0.055, 'dark', 1.1, { far: true });
      c.beam([-0.8, 2.08, 0], [0.8, 2.08, 0], 0.07, 0.075, 'wood', 1, { far: true });
      Undecided.bronze(c, 1.98);
      b.solid(-0.64, 0, 0.16, 2.1, 'wood');
      b.solid(0.64, 0, 0.16, 2.1, 'wood');
    },
    set(q, T) {
      const S = T.bump(0, 0, 0.36, 2.1, true, 'bronze');
      S.hit = h => this.ring(q, h);
      q.out.push(() => T.unbump(S));
    },
    ring(q, h) {
      if (q.rang && G.time - q.rang < 0.6) return;
      const weak = q.rang && G.time - q.rang < 12;
      q.rang = G.time;
      Snd.play('undBell', { p: vadd(q.p, [0, 1.6, 0]), v: weak ? 0.5 : 1, keep: true });
      FX.wave(q.p[0], q.p[2], weak ? 0.4 : 1, 15);
      if (weak) return;
      q.used();
      Dark.noise([q.p[0], q.p[1], q.p[2]], 30);
      for (const f of G.foes) {
        if (f.dead || f.dormant || f.gone || f.keeper || dist2(f.pos, q.p) > 15) continue;
        if (f.reel) f.reel({ dir: dirY(yawOf(q.p, f.pos)), p: f.core() }, 2.4);
        if (f.mind) f.mind.cool = max(f.mind.cool, 2.6);
        FX.stagger(f.core());
      }
    },
  });
  // a bell of bronze that hangs from y, for whoever builds one with plain pieces
  Undecided.bronze = (c, y, s = 1) => {
    c.tube([[0, y, 0], [0, y - 0.1 * s, 0], [0, y - 0.13 * s, 0], [0, y - 0.2 * s, 0], [0, y - 0.42 * s, 0], [0, y - 0.62 * s, 0], [0, y - 0.72 * s, 0], [0, y - 0.76 * s, 0]], [0.03, 0.03, 0.15, 0.2, 0.225, 0.28, 0.35, 0.34].map(r => r * s), 14, BRONZE, 1, { far: true });
    c.tube([[0, y - 0.3 * s, 0], [0, y - 0.8 * s, 0]], [0.018 * s, 0.05 * s], 6, 'iron', 1);
  };

  // ───── a spring
  U.add('spring', {
    name: 'a spring', voice: ['dropsWater', 0.4],
    build(b) {
      const c = b.works, t = b.R0;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + t.rnd(-0.1, 0.1);
        c.box([sin(a) * 0.74, 0.12, cos(a) * 0.74], [0.27, t.rnd(0.14, 0.24), 0.15], a, t.chance(0.4) ? 'pale' : 'stone', t.rnd(0.85, 1.15), { jit: 0.05, moss: 0.35, far: !(i & 1) });
      }
      c.plate(Array.from({ length: 12 }, (_, i) => [sin((i / 12) * TAU) * 0.66, cos((i / 12) * TAU) * 0.66]), 0.2, 0.05, POOL, 1, { far: true });
      b.solid(0, 0, 0.85, 0.4, 'stone');
    },
    set(q) {
      const o = G.offer({ p: q.p, r: 2, text: () => (q.f.dry ? null : 'Drink from the spring'), run: () => {
        const p = G.player;
        q.f.dry = 1;
        q.used();
        p.healT = p.maxHp;
        if (p.soak && typeof Soak !== 'undefined') Soak.out(p);
        Snd.play('drink', { p: p.pos });
        FX.splash(vadd(q.p, [0, 0.2, 0]), 0.4, 14);
        FX.embers(vadd(q.p, [0, 0.4, 0]), 18, 0.9, [0.5, 1.7, 1.6]);
      } });
      q.out.push(() => o.remove(), Bus.on('rest', () => (q.f.dry = 0)));
    },
  });

  // ═════════ what is spread over the land ═════════
  const mixed = (...L) => R => R.shuffle(L.slice());
  U.use('gift', { weight: 2.2, first: true, in: { treasure: 2, spot: 1.5, quiet: 1.2, end: 1.5, wild: 0.6 }, of: mixed('drink', 'purse', 'gear'), base: table });
  U.use('chest', { weight: 2.4, in: { treasure: 1.6, spot: 1, quiet: 0.8, end: 1.5, wild: 1 }, of: mixed('chest', 'teeth') });
  U.use('door', { weight: 1.5, in: { wild: 1.4, vista: 1.5, quiet: 0.7, spot: 0.7 }, of: R => R.shuffle(['door', R.pick(['chest', 'teeth', 'friend'])]) });
  U.use('steps', { weight: 2.2, at: 'cliff', of: mixed('stair', 'chest') });
  U.use('span', { weight: 2.4, at: 'gulf', of: R => R.shuffle(['bridge', R.pick(['chest', 'friend', 'teeth'])]) });
  U.use('stranger', { weight: 2, in: { way: 2, wild: 1.3, quiet: 1, spot: 1 }, of: mixed('friend', 'foe') });
  U.use('watch', { weight: 1.7, in: { fight: 6, way: 2, wild: 0.8 }, of: mixed('lamp', 'bell') });
  U.use('well', { weight: 1.3, in: { quiet: 1.5, spot: 1, wild: 1 }, of: mixed('spring', 'chest') });
  U.use('three', { weight: 0.9, in: { wild: 1, vista: 1.5 }, of: mixed('friend', 'teeth', 'lamp') });
}

// ───── the other side of the door. The first time it is opened it chooses where that is: a place of this region he has not been to yet, or else the farthest there is.
// From then on both doors stand, and lead to each other
Object.assign(Undecided, {
  async through(q) {
    if (G.moving || G.combat) return;
    const F = q.f;
    q.used();
    G.moving = true;
    G.frame(true);
    Snd.play('chapelDoor', { p: q.p });
    UI.fade(1, 450);
    try {
      await G.pause(0.5);
      let to = F.to;
      if (!to) {
        const here = G.player.pos, L = World.nodes.filter(m => m !== q.n && m.kind !== 'base' && m.kind !== 'lair' && m.kind !== 'gate' && !(m.flags && m.flags.exit)).map(m => [m, hypot(m.x - here[0], m.z - here[2]) + (m.been ? 0 : 400)]).filter(a => a[1] > 60).sort((a, b) => b[1] - a[1]);
        for (const [m] of L.slice(0, 6)) {
          await World.settle([m.x, m.y, m.z], false);
          const s = World.live.has(m.id) && Spots.free(m, 8111, { r: 1.2 });
          if (!s) continue;
          to = F.to = [m.id, s[0], s[1], s[2], s[3]];
          (m.flags = m.flags || {}).exit = { p: s.slice(0, 3), yaw: s[3], to: [q.n.id, q.p[0], q.p[1], q.p[2], q.yaw] };
          break;
        }
        if (!to) {
          await World.settle(here, false);
          throw new Error('the door leads nowhere');
        }
      }
      const y = to[4], P = [to[1] + sin(y) * 1.25, to[2], to[3] + cos(y) * 1.25];
      await World.settle(P, false);
      P[1] = World.height(P[0], P[2], to[2] + 0.4);
      G.put({ p: P, yaw: y });
      const m = World.nodes[to[0]];
      if (m && m.flags.exit && Life.on.get(m.id) && !this.all.some(u => u.key === 'exit' && u.n === m)) this.exit(m, Life.on.get(m.id));
      Snd.play('chapelDoor', { p: P, r: 0.9 });
      Save.soon('door');
    } catch (e) {
      console.error('[door]', e.message);
      UI.note({ title: 'The door won’t open', secs: 3 });
    } finally {
      G.frame(false);
      UI.fade(0, 700);
      G.moving = false;
    }
  },
  // the door at the far end, for as long as there is a way back through it
  exit(n, out) {
    const e = n.flags.exit;
    if (!e) return;
    const q = this.put(n, { L: ['door'], p: e.p, yaw: e.yaw }, 'exit', out);
    q.f.on = 1;
    q.f.used = 1;
    q.f.to = e.to;
    Spots.keep(n, e.p[0], e.p[2], 3);
  },
});
