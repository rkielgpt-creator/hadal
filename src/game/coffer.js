// ───────────────────────── a chest: closed, opened once, and what is in it ─────────────────────────
//   Coffer.put(n, { p, yaw, rich, locked }, key, out, then)      in play. n.flags[key].used once it has been opened. locked(): a reason why it stays shut, or nothing
//   c.coffer(x, z, { yaw, at, rich })                            in a room
// What is in it follows from its seed and from how rich it is (0 by the way, 1 behind a lock, 2 at the bottom of a hold): nacre that is worth picking up however far
// he has grown, and by luck a drink, a sinker, or stuff for his anchor.
const Coffer = {
  all: [],
  purse: (k = 1) => round(clamp((Growth.cost() === Infinity ? 600 : Growth.cost()) * 0.42, 45, 420) * k),
  // its shape, in plain pieces (c: b.works). The top of the box is black: that is the inside, seen when the lid is up
  body(c) {
    c.box([0, 0.23, 0], [0.5, 0.23, 0.3], 0, 'dark', 1.25, { far: true });
    c.box([0, 0.462, 0], [0.45, 0.004, 0.25], 0, { l: 0, s: 1, r: 1, c: '#070605' }, 1);
    for (const x of [-0.31, 0.31]) c.box([x, 0.23, 0], [0.04, 0.236, 0.318], 0, 'iron', 1.2);
    for (const y of [0.05, 0.42]) c.box([0, y, 0], [0.515, 0.022, 0.312], 0, 'iron', 1);
  },
  box(b) {
    this.body(b.works);
    b.solid(0, 0, 0.42, 0.75, 'wood');
  },
  shut(c) {
    c.tube([[-0.5, 0.47, 0], [0.5, 0.47, 0]], 0.3, 12, 'wood', 0.95, { far: true });
    for (const x of [-0.31, 0.31]) c.tube([[x - 0.04, 0.47, 0], [x + 0.04, 0.47, 0]], 0.312, 12, 'iron', 1.2);
    c.box([0, 0.45, 0.31], [0.07, 0.09, 0.02], 0, 'iron', 1.4);
  },
  // about its hinge, which is behind and on top
  lid(M, S) {
    M.paint(S.wood, 0.95);
    M.tube([[-0.5, 0, 0.3], [0.5, 0, 0.3]], 0.3, 12);
    M.paint(S.iron, 1.2);
    for (const x of [-0.31, 0.31]) M.tube([[x - 0.04, 0, 0.3], [x + 0.04, 0, 0.3]], 0.312, 12);
    M.box([0, -0.02, 0.61], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.07, 0.09, 0.02]);
  },
  put(n, q, key, out, then) {
    const f = (n.flags[key] = n.flags[key] || {}), C = { n, q, key, f, p: q.p.slice(), yaw: q.yaw || 0, then, gape: f.used ? 1 : 0, out: [] };
    this.all.push(C);
    out.push(() => this.free(C));
    return C;
  },
  free(C) {
    if (C.gone) return;
    C.gone = true;
    for (const f of C.out.splice(0)) f();
    if (C.T) C.T.free();
    listDrop(this.all, C);
  },
  make(C) {
    const T = (C.T = new Made({ n: C.n, key: C.key + '.box', p: C.p, yaw: C.yaw, seed: gmix(C.n.seed, 3) }, C.q.in_ ? null : b => this.box(b)));
    C.lid = T.part(this.lid, [0, 0.47, -0.3]);
    C.lid.q = qaxis(1, 0, 0, -1.75 * C.gape);
    T.show();
    T.stand();
    if (C.f.used) return;
    const o = G.offer({ p: C.p, r: 1.7, over: 1, text: () => (C.q.locked && C.q.locked()) || 'Open the chest', run: () => {
      if (C.q.locked && C.q.locked()) return;
      o.remove();
      C.f.used = 1;
      C.opens = 0;
      Save.soon('chest');
      Snd.play('undChest', { p: C.p });
      if (C.then) C.then(C);
      Bus.emit('opened', { chest: C, node: C.n, p: C.p });
    } });
    C.out.push(() => o.remove());
  },
  loot(C) {
    const at = vadd(C.p, [0, 0.62, 0]), f = dirY(C.yaw), rich = C.q.rich || 0, R = new Chance(gmix(C.n.seed, gname(C.key) & 65535)), out = (id, a, o) => Finds.drop(id, at, { v: [f[0] * 1.5 + f[2] * a, 3.6, f[2] * 1.5 - f[0] * a], ...o });
    FX.flash(at, 1.3, [0.9, 1.1, 1.2], 0.6);
    FX.embers(at, 14, 1.2, [1.2, 1.7, 1.8]);
    out('nacre', -0.9, { amount: this.purse(1 + 0.6 * rich) });
    if (C.q.loot) return void C.q.loot.forEach((id, i) => out(id, 0.9 - i * 0.7));
    if (R.chance([0.28, 0.55, 1][rich])) out('*', 0.9);
    else out('flask', 0.9);
    if (typeof Tempers !== 'undefined' && R.chance([0.4, 0.8, 1][rich])) out(Tempers.here(R), 0);
  },
  tick(dt) {
    const p = G.player.pos;
    for (const C of this.all.slice()) {
      const d = dist2(C.p, p);
      if (d > 42) continue;
      if (C.q.in_ && !C.q.in_.body) continue;
      if (!C.T) this.make(C);
      C.T.draw();
      if (C.opens === undefined || C.gape >= 1) continue;
      C.opens += dt;
      const u = sat(C.opens / 0.75);
      C.gape = u >= 1 ? 1 : 1.08 * sin((u * PI) / 2) - 0.08 * u;
      C.lid.q = qaxis(1, 0, 0, -1.75 * C.gape);
      if (u >= 0.45 && !C.gave) (C.gave = 1), this.loot(C);
    }
  },
  place(n, out) {
    (n.coffers || []).forEach((q, i) => this.put(n, q, q.key || 'cof' + i, out));
  },
};
Bus.on('frame', t => Coffer.all.length && G.mode !== 'title' && G.mode !== 'away' && Coffer.tick(t.dt));
