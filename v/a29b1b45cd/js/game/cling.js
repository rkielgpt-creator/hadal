// ───────────────────────── what clings to a body: crabs and eels ─────────────────────────
// A basket that bursts on somebody empties itself over them. What lived in it holds on to the first thing it finds: a crab with its claws, an eel with its
// teeth. For a moment they think of nothing else, and beat at it. Every nip takes a little of their life. Sooner or later it lets go, drops, and makes for
// the water, as it does out of any broken basket (Alive, in breaks_kinds.js).
//   Cling.take(T, a, f, p)     a, one of T.live, takes hold of f near p → did it?
const CLING = {
  // for how long, how often, what one nip costs, and how large they are (half as long, metres): those that lie quiet in a basket are small beside it
  crab: { time: [4.5, 8], nip: [0.5, 1.1], harm: 1.7, r: [0.13, 0.17], sound: 'crabNip' },
  eel: { time: [3.5, 6], nip: [0.45, 0.9], harm: 2.2, r: [0.32, 0.42], sound: 'eelBite' },
  fright: [0.9, 2.6], // seconds they think of nothing else: for each that has hold of them, and for all together
  most: 9, // at once
};
const Cling = {
  list: [],
  take(T, a, f, p) {
    const H = f.hides,
      { wreck: w } = T,
      { l } = a,
      i = l.parts[0];
    if (!H || !H.length || f.gone || f.dead || Scald.proof(f) || this.list.length >= CLING.most || (f.hero && this.list.filter(s => s.f === f).length >= HURLED.crabs)) return false;
    const at = Stuck.place(f, H, p, true);
    if (!at) return false;
    const { h, mesh, b } = at,
      A = h.an,
      n = A.nrm,
      k = at.i * 3;
    let head = 0; // how far its mouth is from the middle of its head
    for (let j = 0; j < w.is.p[i].length; j += 3) head = max(head, w.is.p[i][j] * w.s * (w.big[i] || 1));
    a.on = f;
    a.t = 60;
    l.held = true;
    this.list.push({ T, w, a, f, h, mesh, b, head, c: [A.pos[k], A.pos[k + 1], A.pos[k + 2]], n: vnorm([n[k], n[k + 1], n[k + 2]]), to: null, way: fxr(0, TAU), t: rnd(...CLING[a.kind].time), nip: rnd(0.15, 0.5), ph: fxr(0, TAU), off: qmul(qconj(l.q), w.Q(i)), snap: 0, wound: false });
    if (f.hero && !G.did.bitten) Answer.tell('bitten', 'Something is biting you', 'Roll to shake it off.', { now: true, wait: 4 });
    if (f.mind && !Soak.great(f)) f.bitten = min(CLING.fright[1], (f.bitten || 0) + CLING.fright[0]) * (f.heft ? 0.4 : 1);
    return true;
  },
  step(dt) {
    for (let j = this.list.length - 1; j >= 0; j--) {
      const s = this.list[j],
        { f, w, a, h } = s,
        o = CLING[a.kind],
        act = h.act;
      s.t -= dt;
      if (s.t < 0 || f.gone || f.dead || h.line < 0 || (act.dis && act.dis[0] > 0.2) || !w.bones || s.T.wreck !== w || f.doing === 'roll' || (f.soak && f.soak.fire > 0)) {
        this.drop(j);
        continue;
      }
      s.ph += dt;
      s.snap = damp(s.snap, 0, 9, dt);
      this[a.kind](s, dt);
      if ((s.nip -= dt) > 0) continue;
      s.nip = rnd(...o.nip);
      s.snap = 1;
      const p = h.toWorld(s.b, s.c);
      Snd.play(o.sound, { p, v: 0.55, r: rnd(0.92, 1.12) });
      if (!s.wound) {
        s.wound = true;
        Wounds.open(f, s.b, s.c, { mesh: s.mesh, kind: 'cut', size: 0.35 });
      }
      if (f.shove && !f.heft) f.shove({ dir: dirY(rnd(TAU)), p }, 0.32); // it starts at every one
      Soak.sear(f, o.harm * (Soak.great(f) ? 0.5 : 1));
    }
  },
  // it sits on the skin with its back out, and shuffles about on it sideways
  crab(s, dt) {
    const { h, w, a } = s,
      { l } = a,
      i = l.parts[0];
    if (!s.to || vdist(s.c, s.to) < 0.012) {
      s.way += fxr(-1.4, 1.4);
      const x = vnorm(vcross(s.n, abs(s.n[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])),
        z = vcross(s.n, x),
        A = h.an,
        v = h.near(vadd(s.c, vadd(vmul(x, 0.1 * cos(s.way)), vmul(z, 0.1 * sin(s.way)))), s.b);
      s.to = [A.pos[v * 3], A.pos[v * 3 + 1], A.pos[v * 3 + 2]];
      s.n1 = vnorm([A.nrm[v * 3], A.nrm[v * 3 + 1], A.nrm[v * 3 + 2]]);
      s.rest = fxr(0.1, 0.9);
    }
    const go = (s.rest -= dt) > 0 ? 0 : 1 - s.snap,
      d = vsub(s.to, s.c),
      far = vlen(d);
    if (go && far > 1e-4) s.c = vmad(s.c, d, min(1, (0.22 * go * dt) / far));
    s.n = vnorm(vlerp(s.n, s.n1, 1 - exp(-6 * dt)));
    const up = vnorm(h.turnWorld(s.b, s.n)),
      t = vnorm(h.turnWorld(s.b, far > 0.004 ? vmul(d, 1 / far) : [0.3, 1, 0.2])),
      side = vnorm(vmad(t, up, -vdot(t, up))),
      q = qmul(qbasis(vcross(up, side), up, side), qconj(s.off));
    l.q = s.q0 ? qnorm(qslerp(l.q, q, 1 - exp(-14 * dt))) : q;
    s.q0 = true;
    w.put(l, vmad(h.toWorld(s.b, s.c), up, (0.02 + 0.012 * s.snap) * w.s), l.q);
    for (const [j, f] of [[2, 0], [3, PI], [6, PI], [7, 0]]) w.bend(i + j, [1, 0, 0], 0.3 * go * sin(s.ph * 24 + f) + 0.16);
    for (const j of [1, 5]) w.bend(i + j, [0, 0, 1], 0.2 * max(0, sin(s.ph * 5 + j)) + 0.55 * s.snap);
  },
  // it has its teeth in, and throws the rest of itself about
  eel(s, dt) {
    const { h, w, a } = s,
      { l } = a,
      i = l.parts[0],
      out = vnorm(h.turnWorld(s.b, s.n)),
      x = vmul(vnorm(vadd(out, [0.35 * sin(s.ph * 5.3), 0.35 * sin(s.ph * 4.1 + 1), 0.35 * sin(s.ph * 6.1 + 2)])), -1),
      u = vnorm(vcross(x, abs(x[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])),
      q = qmul(qbasis(x, vcross(u, x), u), qconj(s.off)),
      at = l.at.find(p => p.i === i);
    w.put(l, vsub(vmad(h.toWorld(s.b, s.c), out, s.head * (0.72 - 0.12 * s.snap)), qrot(q, at.d)), q);
    // as far as it hangs out from him it hangs down as well
    const down = -0.3 * clamp(vdot(x, [0, -1, 0]) + 0.6);
    for (let j = 1; j < 6; j++) w.bend(i + j, vnorm([0, 0.75, 0.66 * sin(s.ph * 1.7 + 1)]), (0.46 + 0.3 * s.snap) * sin(s.ph * 11 - j * 1.05) + down * 0.4);
  },
  // it lets go
  drop(j) {
    const [s] = this.list.splice(j, 1),
      { a, w, f } = s,
      { l } = a;
    if (f.bitten > 0.3 && !this.list.some(o => o.f === f)) f.bitten = 0.3; // that was the last of them
    a.on = null;
    a.t = rnd(8, 14);
    a.age = 0;
    a.up = 0;
    l.held = false;
    if (!w.bones) return;
    const out = s.f.gone ? [0, 0, 0] : vnorm(s.h.turnWorld(s.b, s.n));
    l.v = [out[0] * 1.6 + (f.v ? f.v[0] * 0.5 : 0), 0.9, out[2] * 1.6 + (f.v ? f.v[1] * 0.5 : 0)];
    l.w = [rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)];
    l.t = l.rest = l.still = 0;
    w.awake = true;
  },
  // both hands are at it, and he is forgotten (Creature.beside)
  frantic(f, dt) {
    if (!(f.bitten > 0) || G.cut || f.crawling) return false;
    f.bitten -= dt;
    const w = f.want;
    if (G.token === f) G.token = null;
    w.x = w.z = 0;
    w.yaw = f.yaw + 1.1 * sin(G.time * 3.3 + (f.seed || 0));
    w.turn = 1;
    f.effort = max(f.effort, 0.8);
    f.mind.cool = max(f.mind.cool, 0.35);
    f.panic = 0.1; // how it moves: Walker.ablaze
    return true;
  },
};
// a basket has burst (wares.js): each that was in it takes hold of whoever is nearest
Bus.on('burst', e => {
  for (const a of (e.thing.live || []).filter(a => CLING[a.kind] && !a.on && a.l.parts.length && a.l.t < 0.1)) {
    e.thing.wreck.grow(a.l, clamp(fxr(...CLING[a.kind].r) / a.l.r, 1, 2.2));
    const f = e.on && !e.on.dead ? e.on : G.foes.filter(f => Soak.can(f) && !f.dead && Soak.gap(f, e.p) < e.r * 0.8).sort((x, y) => dist2(x.pos, e.at) - dist2(y.pos, e.at))[0];
    if (f) Cling.take(e.thing, a, f, vlerp(e.p, f.core(), 0.3));
  }
});
for (const ev of ['region', 'title']) Bus.on(ev, () => (Cling.list.length = 0));
{
  const { step } = FX;
  FX.step = function (dt) {
    step.call(this, dt);
    if (Cling.list.length && dt > 0) Cling.step(dt);
  };
  const { beside } = Creature.prototype;
  Creature.prototype.beside = function (dt) {
    return beside.call(this, dt) || Cling.frantic(this, dt);
  };
}
