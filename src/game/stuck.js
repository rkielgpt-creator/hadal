// ───────────────────────── what sticks in a body ─────────────────────────
// A jar that bursts on somebody leaves shards of itself in them, a cask its staves. They are the very parts that broke off it (Wreck), and each opens a wound
// where it goes in. They ride on the bone they stick in, until a heavy blow shakes one out, or they work loose, or there is no body left to hold them.
//   Stuck.into(f, w, lots, { p, d, n })     of these bodies of the wreck w, as many as n that are of the right size go into f round p, along d
const STUCK = {
  most: 14, // at once, in all bodies
  size: [0.05, 0.5, 0.24], // half the length of what can stick in somebody, metres: from, to, and half as wide as it may be
  sliver: [0.13, 0.24, 0.03, 0.06], // and what is left of it once it has: half as long, from and to, and half as wide
  never: ['melt', 'coal', 'oil'], // these kinds of part do not
  time: [9, 22], // seconds that it holds
  wide: 0.3, // metres round p
};
const Stuck = {
  list: [],
  into(f, w, lots, { p, d, n }) {
    const H = f.hides;
    if (!H || !H.length || f.gone || Wounds.level === 'none') return 0;
    // Only what the most of it is made of: neither the bung of a jar nor the hoop of a cask, and nothing that was in it. The slender ones first, and those
    // that were near: they went in with the rest of it behind them
    const kg = {};
    for (const l of lots) if (!STUCK.never.includes(w.is.kind[l.parts[0]])) kg[l.mat] = (kg[l.mat] || 0) + l.m;
    const main = Object.keys(kg).reduce((a, b) => (kg[b] > kg[a] ? b : a), lots.length ? lots[0].mat : ''),
      cost = ({ l, g }) => vdist(l.x, p) + 4 * g.w + 3 * abs(g.h - 0.17),
      L = lots
        .filter(l => l.parts.length === 1 && !l.held && l.mat === main && !STUCK.never.includes(w.is.kind[l.parts[0]]))
        .map(l => ({ l, g: this.grain(l) }))
        .filter(({ g }) => g.h > STUCK.size[0] && g.h < STUCK.size[1] && g.w < STUCK.size[2])
        .sort((a, b) => cost(a) - cost(b))
        .slice(0, n);
    let k = 0;
    for (const { l, g } of L) {
      const at = this.place(f, H, p);
      if (!at) break;
      while (this.list.length >= STUCK.most) this.out(0);
      this.stick(f, w, l, g, at, d);
      k++;
    }
    if (k) Snd.play('shardIn', { p, v: 0.6 + 0.12 * k });
    return k;
  },
  // some place on a skin round p that is soft enough: clay does not go into iron, stone or bone. any: whatever it is
  // → { h: the skin, mesh, i: its vertex there, b: the bone that has it }
  place(f, H, p, any) {
    for (let n = 0; n < 7; n++) {
      const r = STUCK.wide * (1 + 0.25 * n),
        at = vadd(p, [fxr(-r, r), fxr(-r, r) * 1.2, fxr(-r, r)]);
      let best = null;
      H.forEach((h, mesh) => {
        const s = Soak.where(h, at);
        if (!best || s.d < best.s.d) best = { h, s, mesh };
      });
      const { h, s, mesh } = best,
        i = h.near(s.c, s.b),
        A = h.an,
        b = A.dom[i];
      if ((any || !(MATTER[h.matterAt(i)].hard > 0.4)) && vdist(h.toWorld(b, [A.pos[i * 3], A.pos[i * 3 + 1], A.pos[i * 3 + 2]]), f.core()) < 2.5) return { h, mesh, i, b };
    }
    return null;
  },
  stick(f, w, l, g, { h, mesh, i, b }, d) {
    const A = h.an,
      c = [A.pos[i * 3], A.pos[i * 3 + 1], A.pos[i * 3 + 2]],
      nb = vnorm([A.nrm[i * 3], A.nrm[i * 3 + 1], A.nrm[i * 3 + 2]]);
    // it stands out of the skin there, leaning back the way it came
    const nw = vnorm(h.turnWorld(b, nb)),
      out = vnorm(vadd(vadd(nw, vmul(d, -0.55)), [fxr(-0.35, 0.35), fxr(-0.35, 0.35), fxr(-0.35, 0.35)])),
      u = vdot(g.u, out) < 0 ? vmul(g.u, -1) : g.u,
      q = qnorm(qmul(qaxis(out[0], out[1], out[2], fxr(0, TAU)), qmul(qfromTo(qrot(l.q, u), out), l.q))),
      turn = this.turn(h, b),
      [h0, h1, w0, w1] = STUCK.sliver,
      ku = min(1, fxr(h0, h1) / g.h),
      kv = min(1, fxr(w0, w1) / g.w);
    // what goes in is a sliver of it. The rest has broken off as it went
    w.slim(l, g.u, g.v, ku, kv);
    g.h *= ku;
    g.w *= kv;
    l.held = true;
    l.v = [0, 0, 0];
    l.w = [0, 0, 0];
    this.list.push({ f, w, l, h, b, c, q: qmul(qconj(turn), q), u, up: g.h * fxr(0.1, 0.55), t: fxr(...STUCK.time) });
    Wounds.open(f, b, c, { mesh, kind: 'stab', size: clamp(g.w * 13, 0.4, 0.9), dir: qrot(q, g.v) });
  },
  // which way a body of the wreck is longest (u) and next to that (v), in its own frame, and half of how long and wide it is
  grain(l) {
    const P = l.P,
      n = P.length || 1,
      c = vmul(P.reduce((a, p) => vadd(a, p), [0, 0, 0]), 1 / n),
      Q = P.map(p => vsub(p, c)),
      way = but => {
        let u = but ? vnorm(vcross(but, abs(but[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])) : [0.5, 0.7, 0.51];
        for (let k = 0; k < 8; k++) {
          let s = [0, 0, 0];
          for (const p of Q) s = vmad(s, p, vdot(p, u));
          if (but) s = vmad(s, but, -vdot(s, but));
          u = vnorm(s);
        }
        return u;
      },
      u = way(),
      v = way(u),
      far = a => Math.max(0, ...Q.map(p => abs(vdot(p, a))));
    return { u, v, h: far(u), w: far(v) };
  },
  // how a bone is turned now
  turn(h, b) {
    const B = R.bones,
      o = h.at(b);
    return qbasis(vnorm([B[o], B[o + 4], B[o + 8]]), vnorm([B[o + 1], B[o + 5], B[o + 9]]), vnorm([B[o + 2], B[o + 6], B[o + 10]]));
  },
  step(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const s = this.list[i],
        a = s.h.act;
      s.t -= dt;
      if (s.t < 0 || s.f.gone || s.h.line < 0 || (a.dis && a.dis[0] > 0.3) || !s.w.bones) {
        this.out(i);
        continue;
      }
      const q = qnorm(qmul(this.turn(s.h, s.b), s.q));
      s.w.put(s.l, vmad(s.h.toWorld(s.b, s.c), qrot(q, s.u), s.up), q);
    }
  },
  // it falls out, and lies where it falls
  out(i, v) {
    const s = this.list[i],
      l = s.l,
      f = s.f;
    this.list.splice(i, 1);
    l.held = false;
    if (!s.w.bones) return;
    l.v = v || [(f.v ? f.v[0] : 0) * 0.6 + fxr(-0.4, 0.4), fxr(0, 0.6), (f.v ? f.v[1] : 0) * 0.6 + fxr(-0.4, 0.4)];
    l.w = [fxr(-4, 4), fxr(-4, 4), fxr(-4, 4)];
    l.t = l.rest = l.still = 0;
    s.w.awake = true;
  },
};
Bus.on('hit', e => {
  if (!e.heavy || !Stuck.list.length || e.move === 'thrown') return;
  const i = Stuck.list.findIndex(s => s.f === e.foe);
  if (i >= 0 && Stuck.list[i].t < STUCK.time[1] - 0.3) Stuck.out(i, vadd(vmul(vnorm(vsub(Stuck.list[i].l.x, e.foe.core())), 2.4), [0, 1.2, 0]));
});
Bus.on('sever', e => {
  for (let i = Stuck.list.length - 1; i >= 0; i--) if (Stuck.list[i].f === e.foe) Stuck.out(i);
});
for (const ev of ['region', 'title']) Bus.on(ev, () => (Stuck.list.length = 0));
{
  const { step } = FX;
  FX.step = function (dt) {
    step.call(this, dt);
    if (Stuck.list.length) Stuck.step(dt);
  };
}
