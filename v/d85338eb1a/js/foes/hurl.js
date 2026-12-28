// ───────────────────────── what stands about, thrown at him ─────────────────────────
// He swings jars and baskets on his chain (src/game/wares.js), and they have seen him do it. A Chorister goes to one, takes it by the rim with its claw, heaves it
// over its head and throws it at him. A Hollow goes round behind one and kicks it at him. On the Shoal none of them does until he has thrown something himself.
// One at a time, never twice running, the clever ones first.
//   f.hurls = 'claw'     how a creature does it, a word of HURL.ways. Set on its class. Without it a creature leaves such things alone
//   f.armful             the thing it is going for, bending down to, holding up or about to kick: an Armful
// Whoever strikes it while it holds one breaks it over its own head. What he can do about a thing that is on its way to him, and what it does to him if he does
// nothing: src/game/hurled.js
const HURL = {
  far: 5.5, // metres it goes for one
  out: 10.5, // and one that has to wait for its turn with him anyway
  from: 3.4, // how far off he has to be, at the least and at the most. (Those who wait need only have the thing so far from him, and run to it)
  to: 11,
  near: 2.2, // when he is as near to it as that, it thinks of something better
  rest: [11, 19], // seconds until somebody does it again
  leans: 0.5, // radians a second it turns after him in the air
  ways: {
    // most: how heavy a thing can be, for a body of mass 1 · tall: and how high · off: metres from its rim to the middle of whoever takes it
    // speed: metres a second, for a thing as heavy as a man. He has to have time to see it come
    // waits: seconds it holds it up at the most, or stands on one leg, while another is in the middle of a blow
    // up: for what is tall, so many metres its hips stay higher, and so much less it bends in them and in the chest
    claw: { arm: 'armL', most: 0.82, tall: 1.05, off: 0.4, up: [0.24, 0.3, 0.3], speed: 9.2, waits: 1.6, clip: base => Hurl.claw(base) },
    // kicks: it never has it in its hands, and stands behind it, so many radians off the line to him at the most
    boot: { most: 0.8, tall: 1.1, off: 0.62, speed: 10.2, waits: 0.6, kicks: 0.5, clip: base => Hurl.boot(base) },
  },
};
class Armful {
  // j: { t, of, p: its middle, at: where to stand, top, wide } (Hurl.pick)
  constructor(f, j) {
    Object.assign(this, j, { f, way: HURL.ways[f.hurls], w: null, k: 0, look: 0, vain: 0 });
    this.rim = this.p;
  }
  get m() {
    return this.t.d.haul[this.of].m;
  }
  // ───── to it, and round to the side of it that is away from him
  walk(dt) {
    const { f, p, way } = this;
    // he does not stand still, and it has to be behind it
    if (way.kicks && (this.look -= dt) < 0) {
      this.look = 0.25;
      const b = Hurl.beside(f, p, this, way, G.player.pos, this);
      if (b && Hurl.clear(p, G.player.pos, this.t)) {
        this.at = b.at;
        this.vain = 0;
      } else if (++this.vain > 3) return this.end();
    }
    const { at } = this,
      d = dist2(f.pos, at),
      a = yawOf(f.pos, at),
      w = f.want,
      v = d > 1 ? lerp(f.speed.walk, f.speed.run, 0.8) : f.speed.walk * clamp(d * 3.4, 0.3, 1);
    w.x = sin(a) * v;
    w.z = cos(a) * v;
    w.yaw = d > 0.75 ? a : yawOf(f.pos, p);
    w.turn = 1.4;
    if (d > 0.16 && !(d < 0.4 && f.stuck > 0.15)) return f.stuck > 0.5 ? this.end() : undefined; // there is no way to it
    w.x = w.z = 0;
    if (abs(wrapA(yawOf(f.pos, p) - f.yaw)) > 0.45) return;
    // he may have got behind something in the meantime
    if (way.kicks || Hurl.clear(f.pos, G.player.pos, this.t, 0.3)) this.begin();
    else if ((this.vain += dt) > 1.2) this.end();
  }
  begin() {
    const { f, p, wide, top } = this,
      out = vnorm([f.pos[0] - p[0], 0, f.pos[2] - p[2]]);
    if (!f.moves.hurl) f.moves.hurl = this.way.clip(f.guard);
    // where the hand takes hold of it: the rim on its own side. Or the middle of it, where the sole meets it
    const g = World.height(p[0], p[2]);
    if (this.way.kicks) this.rim = [p[0] + out[0] * (wide + 0.05), g + clamp((top - g) * 0.52, 0.26, 0.52), p[2] + out[2] * (wide + 0.05)];
    else this.rim = [p[0] + out[0] * wide * 0.72, top - 0.03, p[2] + out[2] * wide * 0.72];
    // what is heavy takes longer to get up
    f.perform('hurl', { wind: rnd(0.95, 1.1) * (0.78 + 0.32 * this.m), hold: rnd(0.1, 0.3) + rnd(0.45) * f.mind.te.cunning });
    f.struck = true; // until it is over its head, nobody waits for it with a blow of his own
    this.hurt = f.hitT;
    if (this.way.kicks) Bus.emit('kicks', { foe: f });
  }
  // ───── in the move
  step(dt) {
    const { f } = this,
      c = f.clip,
      w = f.want,
      W = f.warp;
    if (f.move !== 'hurl' || f.state !== 'attack') return;
    if (!this.w) {
      // it looks at the thing and at nothing else
      w.yaw = yawOf(f.pos, this.p);
      w.turn = 1.5;
      f.aim.yaw = f.aim.up = 0;
      if (f.ct >= c.takes && !this.take()) {
        this.end();
        f.mind.ended();
        f.ready(8);
      }
    }
    if ((this.w || this.way.kicks) && f.ct >= f.peak - 0.002 && f.ct < f.peak && W.hold < this.way.waits) {
      // up there it waits until it faces him, and until nobody else is in the middle of a blow
      const q = G.player.pos;
      if (Troupe.all.some(o => o !== f && o.state === 'attack' && !o.struck) || (this.w && abs(wrapA(yawOf(f.pos, q) - f.yaw)) > 0.4 && dist2(f.pos, q) > 0.8)) W.hold = max(W.hold, W.held + 0.08);
    }
    if (this.w && f.ct >= c.lets) this.loose();
  }
  take() {
    const { t, of, f, rim } = this,
      l = !t.gone && Wares.whole(t, of) && dist2(f.pos, this.p) < this.wide + f.r + 0.9 ? t.lift(of, f) : null;
    if (!l) return false;
    const g = f.rig,
      w = (this.w = new Ware(t, of, l, rim)),
      R9 = qconj(g.R[9]);
    w.by = f;
    if (this.way.kicks) return this.booted(rim), true;
    // how it lies in the hand: as it stood at first, and then so that it is in line with what the hand points along
    this.q0 = qmul(R9, l.q);
    this.in = qrot(qconj(l.q), vsub(l.x, rim)); // from the rim to its middle, in its own frame
    this.q1 = qmul(qfromTo(qrot(this.q0, vnorm(this.in)), qrot(R9, g.lampD)), this.q0);
    this.err = vsub(rim, g.lampP); // the hand may not have got there altogether
    this.k = 0;
    Snd.play('heave', { p: rim, v: 0.6 + 0.5 * this.m, r: 1.15 - 0.2 * this.m });
    Snd.play(t.d.crack || 'strikeWood', { p: rim, v: 0.3, r: rnd(0.8, 0.9) });
    FX.dust([this.p[0], World.height(this.p[0], this.p[2]), this.p[2]], 5, 0.4);
    Bus.emit('lifts', { foe: f, ware: w });
    return true;
  }
  // his sole is against it
  booted(p) {
    const { f, t, w } = this,
      d = dirY(f.yaw),
      K = f.k || 1;
    Snd.play('bootWare', { p, v: 1, r: rnd(0.94, 1.06) });
    Snd.play(t.d.crack || 'strikeWood', { p, v: 0.6, r: rnd(0.72, 0.82) });
    FX.dust(p, 8, 0.55, t.d.chips && vmul(t.d.chips, 0.6));
    FX.splashOrDust([this.p[0], 0, this.p[2]], 0.7);
    Debris.throwChips(p, vnorm(vadd(d, [0, 0.6, 0])), t.d.matter || 'wood', 5, t.d.chips, vmul(d, 3));
    f.shove({ dir: vmul(d, -1), p }, 0.3 / K);
    G.shake(clamp(0.3 - dist2(p, G.player.pos) * 0.02, 0.06, 0.25));
    w.go = vmul(d, this.way.speed);
  }
  // ───── how it is held. The last word on the arm, or on the leg, before the body is worked out (Walker.pose)
  pose(P) {
    const { f, rim } = this,
      c = f.clip;
    if (!c || !c.takes || f.state !== 'attack') return;
    if (this.way.kicks) return this.sole(P, c);
    const k = smooth(0.2 * c.takes, 0.9 * c.takes, f.ct) * (1 - smooth(c.takes + 0.03, c.takes + 0.3, f.ct));
    if (!(k > 0)) return;
    // what is tall it need not go down to so far. Over what is small it squats, but bends less, or its own knees are in the way of its arm
    const h = this.top - World.height(this.p[0], this.p[2]),
      up = k * smooth(0.5, 0.95, h),
      less = up + 0.6 * k * smooth(0.55, 0.35, h);
    P[GROUPS.hip.o + 1] += this.way.up[0] * up;
    P[GROUPS.hipR.o] -= this.way.up[1] * less;
    P[GROUPS.ch.o] -= this.way.up[2] * less;
    // the hand goes to the rim, wherever the rest of it is
    const g = f.rig,
      s = sin(f.yaw),
      e = cos(f.yaw),
      x = rim[0] - f.pos[0] - 0.85 * g.sway[0],
      y = rim[1] - f.pos[1] - 0.85 * g.sway[1] - g.b[3][1] + (this.w ? 0.12 : 0),
      z = rim[2] - f.pos[2] - 0.85 * g.sway[2],
      o = GROUPS.lh.o,
      L = f.lag;
    [e * x - s * z, y, s * x + e * z].forEach((v, i) => {
      P[o + i] = lerp(P[o + i], v, k);
      // without the slack that follows every other movement of it
      L.x[o + i] = lerp(L.x[o + i], P[o + i], k);
      L.v[o + i] *= 1 - k;
    });
  }
  // his foot goes to the middle of it, however large it is
  sole(P, c) {
    const { f, rim } = this,
      k = smooth(c.takes - 0.13, c.takes - 0.015, f.ct) * (1 - smooth(c.takes + 0.02, c.takes + 0.12, f.ct));
    if (!(k > 0)) return;
    const s = sin(f.yaw),
      e = cos(f.yaw),
      x = rim[0] - f.pos[0],
      z = rim[2] - f.pos[2],
      o = GROUPS[f.K && f.K.left ? 'lf' : 'rf'].o,
      L = f.lag;
    [e * x - s * z, rim[1] - f.pos[1], s * x + e * z].forEach((v, i) => {
      P[o + i] = lerp(P[o + i], v, k);
      L.x[o + i] = lerp(L.x[o + i], P[o + i], k);
      L.v[o + i] *= 1 - k;
    });
  }
  // the thing goes where the hand has gone
  carry(dt) {
    const { f, w } = this,
      g = f.rig;
    this.k = min(1, this.k + dt / 0.26);
    const k = smooth(0, 1, this.k),
      q = qnorm(qmul(g.R[9], qslerp(this.q0, this.q1, k)));
    w.put(vadd(vmad(g.lampP, this.err, 1 - k), qrot(q, this.in)), q, dt);
  }
  // ───── away with it
  loose() {
    const { f, w, way } = this,
      p = G.player,
      from = w.core(),
      q = Watch.at(f.mind.o.react) || Watch.last,
      m = f.mind.te.cunning,
      v = way.speed * pow(this.m, -0.2),
      T = dist2(from, p.pos) / v,
      // it throws at where it thinks he will be. The clever ones are nearer the mark
      lead = (T + f.mind.o.react) * (0.3 + 0.5 * m),
      miss = 0.3 * (1 - m),
      to = [q.x + q.vx * lead + rnd(-miss, miss), 0, q.z + q.vz * lead + rnd(-miss, miss)];
    to[1] = World.height(to[0], to[2]) + 1;
    this.end();
    w.set('slung');
    const go = Flail.aim(w, from, to, v);
    if (way.kicks) {
      // it goes where the leg goes, more or less
      const a = f.yaw + clamp(wrapA(atan2(go[0], go[2]) - f.yaw), -way.kicks, way.kicks),
        s = hypot(go[0], go[2]);
      go[0] = sin(a) * s;
      go[2] = cos(a) * s;
    }
    Flail.loose(w, go, f, p, { leans: HURL.leans });
    f.struck = false;
    Troupe.struck(f);
    G.did.hurledAt = (G.did.hurledAt | 0) + 1;
    // the nearer it is, the louder
    Snd.play('tumbles', { p: vlerp(from, to, 0.6), r: 1.12 - 0.16 * this.m, top: max(0.05, T - 0.06) });
    Bus.emit('hurled', { foe: f, ware: w });
  }
  // it is not its any more
  end() {
    const { f } = this;
    f.armful = null;
    if (Hurl.who === f) Hurl.who = null;
    if (this.w) Hurl.next = G.time + rnd(...HURL.rest);
  }
  // something has come between. h: he has struck it
  spill(h) {
    const { f, w } = this;
    this.end();
    if (!w || w.gone) return;
    w.set('slung');
    if (!h) return Flail.loose(w, [f.v[0] + rnd(-0.5, 0.5), 0.4, f.v[1] + rnd(-0.5, 0.5)], f, null, { done: true });
    const p = vlerp(w.core(), G.headOf(f), 0.5);
    w.by = G.player;
    w.go = [0, -5, 0];
    w.burst({ p, dir: [0, -1, 0], on: f });
    if (!f.dead) Flail.own(f, HURL.own[0] * (0.5 + this.m), HURL.own[1], { p, dir: [0, -1, 0], swing: [0, -1, 0], by: G.player, move: 'thrown', heavy: true });
    Bus.emit('overhead', { foe: f, ware: w });
  }
}
HURL.own = [16, 46]; // to the one over whose head it breaks: life, for a thing of half a man's weight, and balance
const Hurl = {
  who: null, // the one that is at it
  next: 0,
  clips: new Map(),
  // does it think of it now? (PLANS.fetch.want)
  wants(m) {
    const f = m.f;
    if (!f.hurls || G.time < this.next || !this.can(f, m)) return -1;
    this.next = G.time + rnd(0.3, 0.7); // when somebody thinks of it again
    m.jar = this.pick(f);
    if (!m.jar) return -1;
    // those who wait their turn sooner than the one that is at him, and one that has lost the arm it fights with has nothing better
    if (random() < 0.2 + 0.7 * m.te.cunning + (this.waits(f) ? 0.2 : 0) + (f.lost.armR ? 0.6 : 0)) return 9;
    this.next = G.time + rnd(1.5, 3);
    return -1;
  },
  waits: f => !!f.role && f.role !== 'press',
  can(f, m) {
    const way = HURL.ways[f.hurls];
    if (this.who && !(this.who.armful && !this.who.gone)) this.who = null;
    return !this.who && f.state === 'fight' && !f.only && !f.armful && !(way.arm && f.lost[way.arm]) && !f.crawling && !f.alight && !Soak.great(f) && !(G.bossF && !G.bossF.dead) && m.d > (this.waits(f) ? 1.6 : HURL.from) && m.d < HURL.to && (G.region !== 'shoal' || !!G.did.hurled);
  },
  // how high its top is, and how far out it goes from its middle
  size(t, of, p) {
    let top = -1e9,
      wide = 0.1;
    for (const [a, b, r, o] of t.caps)
      if (o === of) {
        top = max(top, a[1] + r, b[1] + r);
        wide = max(wide, hypot(a[0] - p[0], a[2] - p[2]) + r, hypot(b[0] - p[0], b[2] - p[2]) + r);
      }
    return { top, wide };
  },
  // the thing it would take: near it, light enough, with room beside it, and nothing between that and him
  pick(f, far = this.waits(f) ? HURL.out : HURL.far) {
    const way = HURL.ways[f.hurls],
      q = G.player.pos,
      L = [];
    for (const t of Break.list) {
      const H = t.d.haul;
      if (!H || dist2(t.p, f.pos) > far + t.far || !Assets.want([t.d.pack])) continue;
      for (const k in H) {
        const { m } = H[k];
        if (m > way.most * pow(f.mass, 0.4) || !Wares.whole(t, +k)) continue;
        const p = Wares.mid(t, +k),
          d = dist2(p, q);
        if (d > HURL.from && d < HURL.to) L.push({ t, of: +k, p, m, d: dist2(p, f.pos) - m });
      }
    }
    // the nearest first, and the heaviest of those. It does not look at more than a few of them
    L.sort((a, b) => a.d - b.d);
    let best = null;
    for (const { t, of, p, m, d } of L.slice(0, 6)) {
      if (best && d - 1.2 > best.cost) break;
      const s = this.size(t, of, p);
      if (s.top - World.height(p[0], p[2]) > way.tall) continue;
      const b = this.beside(f, p, s, way, q, { t, of });
      if (!b || (best && b.cost - m > best.cost) || !this.clear(way.kicks ? p : b.at, q, t, way.kicks ? 0.8 : 0.3)) continue;
      best = { t, of, p, ...s, at: b.at, cost: b.cost - m };
    }
    return best;
  },
  // where to stand to take it: not far, and so that it need not turn round with it afterwards
  beside(f, p, s, way, q, { t, of }) {
    const others = t.caps.filter(c => c[3] !== of && min(c[0][1], c[1][1]) - c[2] < p[1] + 0.5),
      from = yawOf(q, p),
      n = way.kicks ? 5 : 12;
    let best = null;
    // what stands before it would be in its way
    if (way.kicks && [0.3, 0.7].some(e => others.some(c => Break.off(vmad(p, dirY(from), -s.wide - e), c) < c[2] + s.wide * 0.7))) return null;
    for (let k = 0; k < n; k++) {
      const a = way.kicks ? from + ((k + 1) >> 1) * (k & 1 ? 1 : -1) * way.kicks * 0.4 : (k * TAU) / 12,
        d = s.wide + way.off,
        x = p[0] + sin(a) * d,
        z = p[2] + cos(a) * d,
        [cx, cz] = World.collide(x, z, f.r),
        off = hypot(cx - p[0], cz - p[2]);
      if (hypot(cx - x, cz - z) > 0.22 || off > d + 0.12 || World.walk(cx, cz) > -0.15 || abs(World.height(cx, cz) - World.height(p[0], p[2])) > 0.4) continue;
      const at = [cx, 0, cz];
      // nor in the middle of what stands next to it, nor so that he comes down with his foot in that
      if (others.some(c => Break.off(at, c) < c[2] + f.r * 0.7)) continue;
      if (way.kicks && [0.35, 0.6, 0.85].some(e => others.some(c => Break.off(vmad(at, dirY(yawOf(at, p)), e), c) < c[2] + 0.09))) continue;
      if (!way.kicks && !this.roomy(at, q, t)) continue;
      const cost = dist2(at, f.pos) + 1.3 * abs(wrapA(yawOf(at, p) - yawOf(at, q))) + (G.foes.some(o => o !== f && !o.dead && !o.gone && dist2(o.pos, at) < o.r + f.r) ? 2 : 0);
      if (!best || cost < best.cost) best = { at, cost };
    }
    return best;
  },
  // room beside its head, to swing the thing over
  roomy(at, q, t) {
    const a = yawOf(at, q);
    return ![[0.3, -0.3], [0.32, 0.35], [0.3, 0.9], [0.22, 1.5]].some(([l, d]) => {
      const x = at[0] + cos(a) * l + sin(a) * d,
        z = at[2] - sin(a) * l + cos(a) * d;
      return Flail.solid(x, World.height(x, z) + 1.6, z, 0.42, t);
    });
  },
  // nothing solid between, from so many metres off a
  clear(a, b, t, from = 0.8) {
    const d = dist2(a, b);
    for (let s = from; s < d - 0.4; s += 0.4) {
      const x = lerp(a[0], b[0], s / d),
        z = lerp(a[2], b[2], s / d);
      if (Flail.solid(x, World.height(x, z) + 1.3, z, 0.32, t)) return false;
    }
    return true;
  },
  // ───── each frame, when every body has been worked out
  step(dt) {
    for (const f of G.foes) {
      const a = f.armful;
      if (!a) continue;
      const on = f.state === 'attack' && f.move === 'hurl';
      if (!a.w) {
        // it has thought of something else, or something has happened to it
        if (!on && !(f.state === 'fight' && f.mind.plan === 'fetch')) a.end();
        continue;
      }
      if (f.hitT > a.hurt + 1e-3 || f.alight) a.spill(true);
      else if (!on || f.gone || !a.w.on) a.spill(false);
      else if (dt > 0) a.carry(dt);
      a.hurt = f.hitT;
    }
  },
  // ───── the moves, made from the way each of them stands
  // with the left claw: down to it, up over the head, and away
  claw(base) {
    const had = this.clips.get(base);
    if (had) return had;
    const all = {};
    for (const k of ['hip', 'hipR', 'ch', 'hd', 'rh', 'sw', 'lh', 'la', 'lf', 'lfR', 'rf', 'rfR', 're', 'le', 'x1', 'x2']) {
      const g = GROUPS[k];
      all[k] = Array.from({ length: g.k }, (_, i) => base[g.o + i] / (g.ang ? D2R : 1));
    }
    // prettier-ignore
    const c = new Clip('hurl', 2.0, base, [
      [0, all],
      // down to it. What it fights with goes back out of the way
      [0.24, { hip: [0.03, -0.24, 0.02], hipR: [20, -16, 0], ch: [26, -16, 4], hd: [-4, 6, 4], rh: [-0.5, -0.34, -0.06], sw: [-120, -16], lh: [0.3, -0.42, 0.56], la: [0, -40], lf: [0.2, 0, 0.14], lfR: [10, 0], rf: [-0.22, 0, -0.14], rfR: [-24, 10], x1: [0.2], x2: [-0.7] }],
      [0.48, { hip: [0.04, -0.42, 0.06], hipR: [34, -14, 0], ch: [36, -18, 6], hd: [-14, 8, 4], lh: [0.3, -0.5, 0.62], la: [0, -62], x2: [-0.6] }],
      // the claw closes on the rim, and its legs go into it
      [0.6, { hip: [0.04, -0.45, 0.02], hipR: [32, -14, 0], ch: [34, -16, 6], x2: [1], x1: [0.1] }],
      [0.84, { hip: [0.02, -0.2, -0.02], hipR: [8, 8, 0], ch: [2, 14, -2], hd: [-10, -14, 0], lh: [0.34, -0.02, 0.56], la: [0, 10], rh: [-0.5, -0.3, 0.1], sw: [-60, -10] }],
      // over its head, and it leans back under the weight
      [1.06, { hip: [0, -0.16, -0.1], hipR: [-8, 24, 0], ch: [-14, 26, -8], hd: [-6, -40, 4], lh: [0.3, 0.46, -0.1], la: [0, 84], lf: [0.2, 0, -0.28], lfR: [40, 14], rf: [-0.16, 0, 0.16], rfR: [-6, 0], rh: [-0.42, -0.16, 0.42], sw: [6, 4], x1: [0.9] }],
      [1.1, { ch: [-15, 27, -8], hip: [0, -0.17, -0.11], lh: [0.3, 0.46, -0.12] }],
      // the whole of it goes into the throw
      [1.26, { hip: [0, -0.24, 0.1], hipR: [10, -12, 0], ch: [22, -20, 4], hd: [-26, 14, 0], lh: [0.14, 0.32, 0.5], la: [0, 30], lfR: [30, 44], rf: [-0.15, 0, 0.5], rfR: [-6, 0], x2: [-0.5], rh: [-0.5, -0.3, -0.1], sw: [-60, -20] }],
      [1.42, { hip: [-0.02, -0.34, 0.16], hipR: [20, -26, 0], ch: [40, -34, 6], lh: [-0.14, -0.3, 0.5], la: [20, -60], hd: [-36, 26, 0], x1: [0.4] }],
      [1.62, { lh: [-0.1, -0.4, 0.4], ch: [38, -32, 6], hip: [-0.02, -0.33, 0.12] }],
      [2.0, all],
    ], { hit: [[1.26, 1.3]], peak: 1.08, release: 1.18, takes: 0.52, lets: 1.24, edge: false, trail: false, swing: 'heaveLoose', uses: 'armL', track: 1.35, hold: 0.5, root: [[0, 0], [1.1, 0], [1.28, 0.34]] });
    this.clips.set(base, c);
    return c;
  },
  // the knee up, the sole against it, and all his weight behind that. His arms stay as he holds them, and swing against the leg
  boot(base) {
    const had = this.clips.get(base);
    if (had) return had;
    const all = {},
      of = k => {
        const g = GROUPS[k];
        return Array.from({ length: g.k }, (_, i) => base[g.o + i] / (g.ang ? D2R : 1));
      },
      by = (k, d) => all[k].map((v, i) => v + d[i]);
    for (const k of ['hip', 'hipR', 'ch', 'hd', 'rh', 'sw', 'lh', 'la', 'lf', 'lfR', 'rf', 'rfR', 're', 'le', 'x1', 'x2']) all[k] = of(k);
    // prettier-ignore
    const c = new Clip('hurl', 1.5, base, [
      [0, all],
      // his weight goes over to the other leg
      [0.2, { hip: [0.07, -0.13, -0.04], hipR: [10, -6, -3], ch: [16, -10, 4], hd: [2, 8, 0], lf: [0.12, 0, 0.1], lfR: [14, 0], rf: [-0.15, 0.06, -0.3], rfR: [-12, 46], rh: by('rh', [-0.06, 0.02, -0.06]), lh: by('lh', [0.08, 0.04, -0.06]) }],
      // up with the knee
      [0.42, { hip: [0.09, -0.05, -0.1], hipR: [-8, 4, -5], ch: [22, 4, 6], hd: [0, -4, 0], rf: [-0.1, 0.56, 0.16], rfR: [-4, -8], rh: by('rh', [-0.1, 0.06, -0.02]), sw: by('sw', [-10, 14]), lh: by('lh', [0.14, 0.12, -0.1]) }],
      [0.46, { hip: [0.09, -0.06, -0.12], hipR: [-10, 4, -5], ch: [24, 4, 6], rf: [-0.1, 0.58, 0.12] }],
      // and out
      [0.58, { hip: [0.06, -0.08, 0.1], hipR: [-28, 14, -4], ch: [-16, 14, 2], hd: [24, -10, 0], rf: [-0.05, 0.4, 0.66], rfR: [0, -48], lfR: [18, 10], rh: by('rh', [-0.14, -0.04, -0.16]), sw: by('sw', [-20, -6]), lh: by('lh', [0.16, 0.02, -0.2]) }],
      [0.68, { hip: [0.05, -0.09, 0.2], hipR: [-30, 18, -3], ch: [-20, 16, 0], hd: [26, -14, 0], rf: [-0.05, 0.5, 0.88], rfR: [0, -44], lfR: [20, 22] }],
      // it comes down in front of him, and he goes with it
      [0.9, { hip: [0, -0.2, 0.2], hipR: [12, 10, 0], ch: [20, 8, -2], hd: [-10, -8, 0], rf: [-0.14, 0, 0.46], rfR: [-8, -10], lf: [0.14, 0, -0.24], lfR: [24, 36], rh: by('rh', [-0.04, -0.06, 0.06]), sw: by('sw', [6, -6]), lh: by('lh', [0.1, -0.08, -0.06]) }],
      [1.04, { hip: [0, -0.22, 0.18], ch: [22, 6, -2], rfR: [-8, 0] }],
      [1.5, all],
    ], { hit: [[0.6, 0.64]], peak: 0.45, release: 0.5, takes: 0.58, lets: 0.58, edge: false, trail: false, track: 0, hold: 0.4, one: true, root: [[0, 0], [0.46, -0.03], [0.58, 0.1], [0.9, 0.42]] });
    this.clips.set(base, c);
    return c;
  },
};
// To the thing, before he is on it
PLANS.fetch = {
  time: [5, 7],
  want: m => Hurl.wants(m),
  start(m) {
    m.f.armful = new Armful(m.f, m.jar);
    Hurl.who = m.f;
  },
  go(m, dt) {
    const { f } = m;
    if (f.armful) f.armful.walk(dt);
    else m.step(0, 0);
  },
  until: ({ f }) => !f.armful || dist2(f.armful.p, G.player.pos) < HURL.near || !Wares.whole(f.armful.t, f.armful.of),
};
Chorister.prototype.hurls = 'claw';
Hollow.prototype.hurls = 'boot';
{
  const { attack } = Creature.prototype;
  Creature.prototype.attack = function (dt) {
    attack.call(this, dt);
    if (this.armful) this.armful.step(dt);
  };
  // its eyes go to what it is reaching for
  const { look } = Walker.prototype;
  Walker.prototype.look = function () {
    const a = this.armful;
    return a && !a.w && this.state === 'attack' ? a.p : look.call(this);
  };
  const { step } = FX;
  FX.step = function (dt) {
    step.call(this, dt);
    Hurl.step(dt);
  };
}
for (const ev of ['region', 'title']) Bus.on(ev, () => ((Hurl.who = null), (Hurl.next = 0)));
