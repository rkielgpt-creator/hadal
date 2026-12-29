// ───────────────────────── locks: small problems made of verbs ─────────────────────────
// A lock is a sentence: something he can do, a wire that can be followed with the eye, and something that opens. Never a key. Every sort of sentence knows what it
// needs so that it can always be solved: how far apart its things may stand, how long they hold, what may not stand beside it. Over the gate hangs one lamp for each wire.
//   Locks.add(id, { verb, src(R, d, q) → { id, … } for Machine.put, near: [least, most] metres from the gate, not: [others it cannot stand with], hard })
//   Locks.draw(R, { verbs, hard, n }) → [ids]        a sentence nobody has seen lately
//   Locks.put(n, { L, gate: { p, yaw, w, h, frame }, at: [[x, y, z, yaw], …] }, key, out, solved)     the machines and wires for it. solved() once, when he has been through
//   c.lock(x, z, { yaw, w, h, at: [[x, z, yaw], …], verbs, hard, key })      in a room's build: a gate here, its sources on the spots given, as many as are needed
// By rule the land gets vaults: a small house with a gate, a chest in it, and its lock round about (Locks.place).
const LOCKS = { rate: { treasure: 0.4, wild: 0.14, quiet: 0.16, end: 0.4, spot: 0.1, vista: 0.15 }, apart: 90, near: 34 };
const Locks = Registry('lock');
Object.assign(Locks, {
  last: [],
  n: 0,
  draw(R, o = {}) {
    const verbs = o.verbs, hard = o.hard === undefined ? 0.4 : o.hard, all = Object.values(this.defs).filter(d => !verbs || verbs.includes(d.verb)), L = [], n = o.n || (hard > 0.7 && R.chance(0.7) ? 3 : hard > 0.3 && R.chance(0.6) ? 2 : 1);
    while (L.length < n) {
      const d = R.weigh(all.filter(d => (!L.includes(d.id) || d.many) && !L.some(x => (d.not || []).includes(x) || (this.defs[x].not || []).includes(d.id))), d => (L.includes(d.id) ? 0.5 : 1) * [0.08, 0.2, 0.5, 0.8][min(3, this.last.indexOf(d.id) < 0 ? 3 : this.last.indexOf(d.id))] * (n > 1 && d.alone ? 0.35 : 1));
      if (!d) break;
      L.push(d.id);
    }
    return L;
  },
  put(n, q, key, out, solved, more) {
    const g = q.gate, R = new Chance(gmix(n.seed, gname(key) & 0xffff)), done = '=' + key, wires = q.L.map((_, i) => key + i), T = { n, q, key, done, ms: [], p: g.p, more, body: null }, set = (o, k) => {
      const M = Machine.put(n, { ...o, in_: T }, key + k, out);
      T.ms.push(M);
      return M;
    };
    q.L.forEach((id, i) => {
      const d = this.defs[id], a = q.at[i];
      if (!d || !a) return;
      const s = d.src(R, hypot(a[0] - g.p[0], a[2] - g.p[2]), q, i);
      set({ ...s, p: a.slice(0, 3), yaw: a[3] || 0, out: wires[i], done }, '.s' + i);
      // from its top to its lamp
      const co = cos(g.yaw), si = sin(g.yaw), x = (i - (q.L.length - 1) / 2) * 0.42, h = (g.h || 2.5) + 0.42, A = [a[0], a[1] + (s.top || 1.5), a[2]], B = [g.p[0] + x * co + 0.3 * si, g.p[1] + h, g.p[2] - x * si + 0.3 * co];
      set({ id: 'wire', p: vlerp(A, B, 0.5), a: A, b: B, w: wires[i] }, '.w' + i);
    });
    T.M = set({ id: 'gate', p: g.p.slice(0, 3), yaw: g.yaw, w: g.w, h: g.h, frame: g.frame, in: wires, done }, '.g');
    T.solve = () => {
      if (Signal.get(n, done)) return;
      Signal.set(n, done, 1);
      this.n++;
      this.last = [...new Set([...q.L, ...this.last])].slice(0, 6);
      Save.soon('lock');
      if (solved) solved();
      Bus.emit('unlocked', { lock: T, node: n, p: g.p });
    };
    this.sets.push(T);
    out.push(() => (T.body && T.body.free(), T.coming && T.coming.free(), listDrop(this.sets, T)));
    return T;
  },
  // all of a lock that stands still is one body: what works it, the gate's frame, the chains and what is behind it
  build(T) {
    const g = T.q.gate;
    const body = (T.coming = new Made({ n: T.n, key: T.key + 'b', p: g.p, yaw: g.yaw, slow: true, seed: gmix(T.n.seed, gname(T.key)) }, b => {
      for (const M of T.ms) if (M.d.build) Made.fold(b, M.p, M.yaw, u => M.d.build(u, M.q, M));
      if (T.more) T.more(b);
    }));
    body.made.then(() => {
      if (body.gone) return;
      T.coming = null;
      T.body = body;
      body.show();
      body.stand();
    });
  },
  sets: [],
  // a sentence for a gate that a room has asked for, and which of its spots each part of it gets
  fit(n, q, key) {
    const R = new Chance(gmix(n.seed, gname(key) & 0xffff) + 1), g = q.gate.p, S = q.spots || [], want = q.L || this.draw(R, { verbs: q.verbs, hard: q.hard, n: q.L ? 0 : S.length < 2 ? 1 : undefined }), L = [], at = [];
    for (const id of want) {
      const d = this.defs[id], free = S.filter(s => !at.includes(s)), l = s => hypot(s[0] - g[0], s[2] - g[2]);
      // the spot that suits it best: within its reach if there is one, else the nearest to that
      const s = free.sort((a, b) => max(0, l(a) - d.near[1], d.near[0] - l(a)) - max(0, l(b) - d.near[1], d.near[0] - l(b)))[0];
      if (s) L.push(id), at.push(s);
    }
    return { L, at: at.map(a => a.map(cm)) };
  },
  place(n, out) {
    (n.locks || []).forEach((q, i) => {
      const key = q.key || 'lk' + i, K = key + 'q', F = n.flags;
      F[K] = F[K] || this.fit(n, q, key);
      const T = this.put(n, { ...F[K], gate: q.gate }, key, out);
      // through the gate is as good as solved: it never shuts behind him
      out.push(this.watch(T, q));
    });
    const F = n.flags, rate = LOCKS.rate[n.kind] || 0;
    if (F.vault === 0 || n.kind === 'base' || (World.realm && World.realm.lone)) return;
    if (F.vault) return void this.vault(n, F.vault, out);
    if ((gmix(n.seed, 8161) >>> 0) % 1000 >= rate * 1000) return void (F.vault = 0);
    const K = this;
    Work.add(function* () {
      yield;
      if (!Life.on.has(n.id) || F.vault !== undefined) return;
      if (World.nodes.some(m => m !== n && m.flags && m.flags.vault && hypot(m.x - n.x, m.z - n.z) < LOCKS.apart)) return void (F.vault = 0);
      const R = new Chance(gmix(n.seed, 8167)), v = Spots.free(n, 8171, { r: 2.6, road: [3, 18], wall: 1.4, tries: 110 });
      yield;
      if (!v || !Life.on.has(n.id)) return void (F.vault = 0);
      Spots.keep(n, v[0], v[2], 4.6);
      const hard = clamp(0.15 + 0.12 * K.n + 0.1 * (World.realm.order || 0), 0, 0.95), L = K.draw(R, { hard }), at = [], front = [v[0] + sin(v[3]) * 2.2, v[1], v[2] + cos(v[3]) * 2.2];
      for (const [i, id] of L.entries()) {
        const d = K.defs[id];
        let best = null;
        for (let k = 0; k < 5 && !best; k++) {
          const s = Spots.free(n, 8179 + i * 31 + k * 7, { r: d.r || 1.2, road: [1.2, 30], wall: 0.2, tries: 46 });
          yield;
          if (!Life.on.has(n.id)) return;
          const l = s && hypot(s[0] - front[0], s[2] - front[2]);
          // where it can be seen from the gate, on about the same floor, and not round the back of the house
          if (s && l > d.near[0] && l < d.near[1] && abs(s[1] - v[1]) < 2.2 && Spots.laid([[front[0], v[1] + 3.2, front[2]], [s[0], s[1] + 3, s[2]]], Spots.solids(n), 0.1)) best = s;
        }
        if (!best) continue;
        Spots.keep(n, best[0], best[2], (d.r || 1.2) + 1.2);
        at.push([id, best]);
      }
      if (!at.length) return void (F.vault = 0);
      F.vault = { p: v.slice(0, 3), yaw: cm(v[3]), L: at.map(a => a[0]), at: at.map(a => a[1].map(cm)) };
      K.vault(n, F.vault, Life.on.get(n.id));
    }, 1);
  },
  // the house. Its walls stand in the region's stone, its roof carries what grows here
  vault(n, q, out) {
    if (!out || q.L.some(id => !this.defs[id])) return;
    Spots.keep(n, q.p[0], q.p[2], 4.6);
    const W = 1.75, D = 1.7, H = 2.95, s = sin(q.yaw), c = cos(q.yaw), front = [q.p[0] + s * D, q.p[1], q.p[2] + c * D], box = { p: [q.p[0] - s * 0.75, q.p[1] + 0.06, q.p[2] - c * 0.75], yaw: q.yaw, rich: 1 };
    const T = this.put(n, { ...q, gate: { p: front, yaw: q.yaw, w: 0.82, h: 2.25 } }, 'vlt', out, null, B => (Made.fold(B, box.p, box.yaw, b => Coffer.box(b)), Made.fold(B, q.p, q.yaw, b => {
      const k = b.works, R = b.R0, mat = () => (R.chance(0.3) ? 'pale' : 'stone'), rows = 5, h = H / rows;
      // three walls in courses, and what is left of the fourth beside the gate
      for (let r = 0; r < rows; r++) {
        for (const [ax, az, bx, bz] of [[-W, -D, W, -D], [-W, -D, -W, D], [W, -D, W, D]]) {
          const l = hypot(bx - ax, bz - az), m = max(2, round(l / 0.95)), o = r & 1 ? 0.5 : 0, yaw = atan2(bx - ax, bz - az) + PI / 2;
          for (let i = 0; i < m + (r & 1); i++) {
            const t0 = clamp((i - o) / m, 0, 1), t1 = clamp((i + 1 - o) / m, 0, 1), t = (t0 + t1) / 2;
            if (t1 - t0 < 0.05) continue;
            k.box([lerp(ax, bx, t) + R.rnd(-0.02, 0.02), h * (r + 0.5), lerp(az, bz, t) + R.rnd(-0.02, 0.02)], [((t1 - t0) * l) / 2 - 0.012, h / 2 - 0.01, 0.25 + R.rnd(-0.03, 0.03)], yaw, mat(), R.rnd(0.85, 1.12), { jit: 0.025, moss: r < 2 ? 0.35 : 0.1, far: true });
          }
        }
        for (const g of [-1, 1]) k.box([g * (W - 0.17), h * (r + 0.5), D], [0.33, h / 2 - 0.01, 0.26], 0, mat(), R.rnd(0.85, 1.1), { jit: 0.025, far: true });
      }
      for (let i = 0; i < 4; i++) k.box([-W - 0.05 + (i + 0.5) * ((2 * W + 0.1) / 4), H + 0.12, 0], [(2 * W + 0.1) / 8 - 0.01, 0.14 + R.rnd(0, 0.04), D + 0.42], 0, mat(), R.rnd(0.85, 1.05), { jit: 0.03, moss: 0.6, far: true });
      k.box([0, 0.0, 0], [W, 0.06, D], 0, 'stone', 0.75, { far: true });
      for (const [a, z] of [[[-W, -D], [W, -D]], [[-W, -D], [-W, D]], [[W, -D], [W, D]], [[-W, D], [-0.86, D]], [[0.86, D], [W, D]]]) k.wall(a, z, -0.4, H + 0.6, 0.27, { kind: 'stone' });
    })));
    Coffer.put(n, { ...box, in_: T }, 'vltc', out, () => T.solve());
    return T;
  },
  // through the gate of a lock that has nothing behind it that would say so
  watch(T, q) {
    const g = q.gate, s = sin(g.yaw), c = cos(g.yaw);
    return Bus.on('frame', () => {
      if (Signal.get(T.n, T.done) || T.M.far > 5 || !T.M.ready) return;
      const p = G.player.pos, z = (p[0] - g.p[0]) * s + (p[2] - g.p[2]) * c, x = (p[0] - g.p[0]) * c - (p[2] - g.p[2]) * s;
      if (z < -0.7 && z > -4 && abs(x) < (g.w || 1.1) + 0.6 && abs(p[1] - g.p[1]) < 1.5) T.solve();
    });
  },
  tick() {
    const p = G.player.pos;
    if (!G.did.lock && !G.combat && !G.cut && G.mode === 'play' && Opt.get('hints') && Machine.all.some(m => m.q.id === 'gate' && m.ready && m.far < 9 && m.k < 0.1)) {
      G.did.lock = 1;
      UI.note({ title: 'The gate is shut', text: 'Follow the chain from the lamp over it to what opens it.', secs: 8, wait: 20 });
    }
    for (const T of this.sets) if (!T.body && !T.coming && dist2(T.p, p) < 46) return void this.build(T); // one a picture
  },
});
// ───── the sentences
Locks.add('burn', { verb: 'light', near: [3, 15], many: true, not: ['dark'], src: (R, d, q, i) => ({ id: 'brazier', burn: q.L.filter(x => x === 'burn').length > 1 || q.L.length > 1 ? round(14 + d * 1.6 + 7 * q.L.length) : 0, top: 1.2 }) });
Locks.add('wind', { verb: 'haul', near: [3.5, 12], alone: true, src: (R, d) => ({ id: 'winch', back: +(3.2 + d * 0.62).toFixed(1), top: 0.95 }) });
Locks.add('weigh', { verb: 'weigh', near: [3, 14], r: 1.6, src: () => ({ id: 'scale', need: 1, top: 1.6 }) });
Locks.add('tune', { verb: 'ring', near: [3, 13], r: 1.9, src: R => {
  const n = R.int(3, 4), t = [];
  while (t.length < n) { const x = R.int(0, 2); if (t[t.length - 1] !== x) t.push(x); }
  if (!t.includes(2)) t[n - 1] = t[n - 2] === 2 ? 1 : 2;
  return { id: 'peal', tune: t, top: 2.2 };
} });
Locks.add('dark', { verb: 'cover', near: [2.5, 9], not: ['burn'], src: () => ({ id: 'eye', top: 0.6 }) });
Locks.add('pulls', { verb: 'pull', near: [2.5, 13], src: R => ({ id: 'pull', code: R.int(1, 3), top: 2.8 }) });
Bus.on('frame', () => (Locks.sets.length || Machine.all.length) && G.mode !== 'title' && G.mode !== 'away' && Locks.tick());
Bus.on('restart', () => ((Locks.n = 0), (Locks.last = [])));
Save.part('locks', { save: () => ({ n: Locks.n, last: Locks.last }), load: o => ((Locks.n = (o && o.n) || 0), (Locks.last = (o && o.last) || [])), fresh: () => ((Locks.n = 0), (Locks.last = [])) });
