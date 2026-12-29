// ───────────────────────── places that have not made up their mind ─────────────────────────
// In the silt some things shiver between two or three shapes. Which of them one sees hangs on where one stands; what one sees when the light of the lantern
// reaches it is what it becomes, for good. So he goes round it first, just out of his own light, and then steps closer. Raised, the lantern settles it from farther off.
// The cape is the other half: in the dark a thing that was settled loosens again, unless it has been used, and can be settled anew from another side.
//   Undecided.add(id, { name, voice, build(b, U), set(U), step(U, dt), keep })     a shape. build: as in Made (game/made.js), +z looks to where he comes from.
//      set(U) it is there now, also when its ground comes back; U.used() says that something came of it, and then it never loosens. name: a few words, or nothing
//   Undecided.use(id, { weight, at: 'free' | 'cliff' | 'gulf', in: { kind of room: weight }, of(R, n, s) → [shapes], base(b) })     a theme that is spread over the land by rule
//   c.undecided([shapes], x, z, { yaw, at, key })     in a room's build: here, for certain. And Undecided.put(n, { L, p, yaw }, key, out) for whoever makes places himself
const UNDECIDED = {
  rate: { wild: 0.3, spot: 0.22, quiet: 0.3, treasure: 0.25, vista: 0.3, end: 0.35, way: 0.08, fight: 0.12 },
  apart: 46, // metres between two of them
  see: 44, // from where its shapes are drawn
  light: 6.1, // from where the lantern settles it
  arc: 46, // degrees to go round it from one shape to the next
  loosen: 7, // and from where it loosens in the dark
};
const Undecided = Registry('undecided shape');
class Unsure {
  constructor(n, q, key) {
    this.n = n;
    this.key = key;
    this.L = q.L;
    this.q = q;
    this.p = q.p.slice();
    this.yaw = q.yaw || 0;
    // where one can come from: the place itself, or both ends of what leads somewhere
    this.poles = q.poles || [{ p: this.p, yaw: this.yaw }];
    this.f = n.flags[key] = n.flags[key] || {}; // { on: which it is, from 1; used }
    this.T = [];
    this.lean = 0;
    this.k = 0;
    this.t = 0;
    this.say = 1;
    this.R = new Chance(gmix(n.seed, gname(key)));
    this.out = [];
  }
  get on() {
    return (this.f.on || 0) - 1;
  }
  get shape() {
    return this.on < 0 ? null : Undecided.defs[this.L[this.on]];
  }
  used(how = 1) {
    this.f.used = how;
    Save.soon('undecided');
  }
  pole(p) {
    let b = this.poles[0], d = 1e9;
    for (const q of this.poles) {
      const e = dist2(q.p, p) + abs(q.p[1] - p[1]) * 0.6;
      if (e < d) (d = e), (b = q);
    }
    this.d = d;
    return b;
  }
  // which shape is seen from p, and how surely (0 right between two of them, 1)
  see(p) {
    const q = this.pole(p), N = this.L.length, A = UNDECIDED.arc * D2R, a = wrapA(yawOf(q.p, p) - q.yaw) / A + N / 2, i = floor(a), e = a - i;
    this.sure = smooth(0, 0.3, min(e, 1 - e));
    const lean = ((i % N) + N) % N;
    // (it does not flicker on the very edge)
    if (lean !== this.lean && min(e, 1 - e) > 0.05) {
      this.next = this.lean;
      this.lean = lean;
      if (this.on < 0 && this.ready && this.d < 18) Snd.play('undTurn', { p: this.p, v: 0.5 }), (this.say = 0.35);
    }
    this.other = ((e < 0.5 ? i - 1 : i + 1) % N + N) % N;
    return lean;
  }
  make(i) {
    const id = this.L[i], S = Undecided.defs[id];
    return new Made({ n: this.n, key: this.key + '.' + i, p: this.p, yaw: this.yaw, seed: gmix(this.n.seed, gname(this.key + id)), flags: (this.f.m = this.f.m || {}) }, b => S.build(b, this));
  }
  // everything it could be, one after the other
  *build() {
    this.busy = true;
    if (this.q.base && !this.B) {
      this.B = new Made({ n: this.n, key: this.key + '.b', p: this.p, yaw: this.yaw, seed: gmix(this.n.seed, 77) }, this.q.base);
      yield;
      if (this.gone) return;
      this.B.show();
      this.B.stand();
    }
    for (let i = 0; i < this.L.length; i++) {
      if (this.on >= 0 && i !== this.on) continue;
      if (this.T[i]) continue;
      const T = this.make(i);
      yield;
      if (this.gone || (this.on >= 0 && i !== this.on)) {
        T.free();
        continue;
      }
      this.T[i] = T;
      if (this.on === i) {
        T.show();
        T.stand();
        if (this.shape.set) this.shape.set(this, T);
      } else T.show({ born: 'new', hold: -0.3 });
      yield;
    }
    this.ready = true;
    this.busy = false;
  }
  step(dt) {
    const p = G.player, lit = !Dark.on && !p.dead && G.mode === 'play' && !G.cut, here = this.see(p.pos), d = this.d;
    this.t += dt;
    if (!this.ready) {
      if (d < UNDECIDED.see && !this.busy && Assets.want(FINDS.packs)) {
        this.busy = true;
        const g = this.build(), U = this;
        Work.add(function* () { yield* g; }, 1).catch(e => (console.error('undecided', U.L, e.stack || e), (U.busy = false)));
      }
      return;
    }
    for (const T of this.T) if (T) T.step(dt), T.draw();
    if (this.on >= 0) return this.kept(dt, d);
    // ───── it shivers
    const reach = (UNDECIDED.light + (p.flareK > 0.3 ? 5 * min(1, p.flareK) : 0)) * lerp(1, p.mods.lamp, 0.5), near = lit ? smooth(reach + 4, reach, d) : 0, e = 0.05 * sin(this.t * 7.3) + 0.05 * n1(this.t * 3.1);
    this.T.forEach((T, i) => {
      if (!T) return;
      const want = i === here ? lerp(0.34, 0.66, this.sure) + 0.14 * near + e : i === this.other ? lerp(0.3, -0.25, this.sure) - e : -0.3;
      T.now = damp(T.now === undefined ? -0.3 : T.now, want, 4.5, dt);
      T.cap(T.now);
      for (const s of T.statics) s.far = T.now < -0.22 ? 1e-3 : undefined; // what nobody sees is not drawn
    });
    const S = Undecided.defs[this.L[here]];
    if ((this.say -= dt) < 0 && d < 17 && !G.combat) {
      this.say = rnd(1.8, 3.2);
      if (S.voice) Snd.play(S.voice[0], { p: this.p, v: (S.voice[1] || 0.4) * smooth(19, 6, d), r: S.voice[2] || 1 });
    }
    if (d < 15) this.loop = this.loop || Snd.at('undShiver', vadd(this.p, [0, 0.8, 0]), { reach: 4 });
    else this.hush();
    if (this.loop) this.loop.vol(0.4 + 0.6 * near), this.loop.rate(1 + 0.1 * near);
    // its light: a few cold sparks that cannot settle
    if (FX.q > 0.4 && random() < dt * 7 && d < 30) {
      const a = rnd(TAU), r = rnd(0.2, 1.1);
      FX.put(3, this.p[0] + sin(a) * r, this.p[1] + rnd(0.1, 1.5), this.p[2] + cos(a) * r, -sin(a) * 0.4, rnd(-0.2, 0.5), -cos(a) * 0.4, rnd(0.7, 1.6), 0.014, 0.004, 0.2, 0.6, 0.6, 1.5, 1.7, 0, 1e6, 0.05, 0, 0, 1.8, 0.1);
    }
    this.k = lit && d < reach && (this.sure > 0.12 || this.k > 0 || d < 3.2) ? this.k + dt : 0;
    if (this.k > 0.12) this.settle(here);
  }
  hush() {
    if (this.loop) this.loop.stop();
    this.loop = null;
  }
  // his light has fallen on it
  settle(i) {
    const T = this.T[i], S = Undecided.defs[this.L[i]], c = vadd(this.p, [0, 0.9, 0]);
    this.f.on = i + 1;
    this.k = 0;
    this.hush();
    this.T.forEach((t, j) => {
      if (!t || j === i) return;
      this.T[j] = null;
      if (t.tile) t.tile.done = () => ((t.tile = null), t.free()), R.dropTile(t.key);
      else t.free();
    });
    FX.dome(c, 3.2, [2.2, 1.2, 0.4], 0.6);
    FX.flash(c, 1.7, [2.1, 1.1, 0.35], 0.5);
    FX.embers(c, 26, 1.6);
    G.kick && G.kick(0.25);
    Snd.play('undSettle', { p: this.p, keep: true });
    if (Input.buzz) Input.buzz(30);
    Undecided.seen(this);
    if (T) T.become(0.95, () => {
      if (this.gone || this.T[i] !== T) return;
      T.stand();
      if (S.set) S.set(this, T, true);
      Save.soon('undecided');
    });
    Bus.emit('decided', { place: this, id: S.id, node: this.n, p: this.p });
  }
  // ───── what it has become. In the dark it may still be otherwise
  kept(dt, d) {
    const S = this.shape, T = this.T[this.on];
    if (S.step && T && (T.up || T.hidden)) S.step(this, dt, T);
    const loose = !this.f.used && !S.keep && Dark.on && d < UNDECIDED.loosen && !this.trod(T) && T && !T.goes && this.L.length > 1;
    this.l = max(0, (this.l || 0) + (loose ? dt : -dt * 2));
    if (this.l > 1.5) this.loosen();
  }
  trod(T) {
    const D = T && T.D, p = G.player.pos;
    if (!D) return false;
    const on = q => { const k = World.deck(q[0], q[2], q[1]); return k && D.list.includes(k); };
    return on(p) || G.foes.some(f => !f.gone && on(f.pos));
  }
  loosen() {
    const i = this.on, T = this.T[i];
    for (const f of this.out.splice(0)) f();
    T.fall();
    T.parts.length = 0;
    T.loosen(0.95);
    T.now = 0.8;
    this.l = 0;
    this.f.on = 0;
    this.f.m = {};
    this.ready = false;
    Snd.play('undLoosen', { p: this.p });
    Bus.emit('loosened', { place: this, node: this.n });
  }
  free() {
    if (this.gone) return;
    this.gone = true;
    this.hush();
    for (const f of this.out.splice(0)) f();
    for (const T of [...this.T, this.B]) if (T) T.free();
    listDrop(Undecided.all, this);
  }
}
Object.assign(Undecided, {
  all: [],
  uses: {},
  last: [], // the themes he has met lately
  n: 0, // how many he has settled
  use(id, o) {
    this.uses[id] = { id, weight: 1, at: 'free', ...o };
  },
  put(n, q, key, out) {
    const U = new Unsure(n, q, key);
    this.all.push(U);
    out.push(() => U.free());
    return U;
  },
  // which theme, where, in this place: worked out once, then written down. The rule: about one in four, never two within sight of each other, not the same again soon
  place(n, out) {
    (n.maybe || []).forEach((q, i) => this.put(n, q, q.key || 'und' + i, out));
    if (n.flags.exit) this.exit(n, out);
    const F = n.flags, rate = UNDECIDED.rate[n.kind] || 0;
    if (F.undq === 0 || (n.maybe || []).length || n.kind === 'base' || World.region === undefined || (World.realm && World.realm.lone)) return;
    if (F.undq) return this.lay(n, F.undq, out);
    if (F.undq === undefined && (gmix(n.seed, 8081) >>> 0) % 1000 >= rate * 1000) return void (F.undq = 0);
    const U = this;
    Work.add(function* () {
      yield;
      if (!Life.on.has(n.id) || F.undq !== undefined) return;
      if (World.nodes.some(m => m !== n && m.flags && m.flags.undq && hypot(m.flags.undq.p[0] - n.x, m.flags.undq.p[2] - n.z) < UNDECIDED.apart)) return void (F.undq = 0);
      const R = new Chance(gmix(n.seed, 8087)), L = Object.values(U.uses), found = {};
      for (const at of ['cliff', 'gulf', 'free']) {
        if (R.chance(at === 'free' ? 0 : 0.35)) continue;
        found[at] = at === 'free' ? Spots.free(n, 8093, { r: 1.5 }) : Spots[at](n, 8093);
        yield;
        if (!Life.on.has(n.id)) return;
        if (found[at] && at !== 'free') break;
      }
      const use = R.weigh(L, u => (found[u.at] && (!u.can || u.can(n)) ? u.weight * (u.at === 'free' ? 1 : 4) * (u.in ? u.in[n.kind] || 0.25 : 1) * (U.n < 1 && u.first ? 30 : 1) * [0.02, 0.15, 0.4, 0.7][min(3, U.last.indexOf(u.id) < 0 ? 3 : U.last.indexOf(u.id))] : 0));
      if (!use) return void (F.undq = 0);
      const s = found[use.at], q = { u: use.id, L: use.of(R, n, s) };
      if (use.at === 'free') (q.p = s.slice(0, 3)), (q.yaw = s[3]);
      else {
        const [a, b] = use.at === 'cliff' ? [s.low, s.high] : [s.a, s.b];
        Object.assign(q, { p: a, yaw: wrapA(s.yaw + PI), poles: [{ p: a, yaw: wrapA(s.yaw + PI) }, { p: b, yaw: s.yaw }], to: use.at === 'cliff' ? [s.edge, b] : [b], h: cm(s.h) });
      }
      F.undq = q;
      U.last = [use.id, ...U.last.filter(x => x !== use.id)].slice(0, 5);
      U.lay(n, q, Life.on.get(n.id));
    }, 1);
  },
  lay(n, q, out) {
    const use = this.uses[q.u];
    if (!use || !out || q.L.some(id => !this.defs[id])) return;
    Spots.keep(n, q.p[0], q.p[2], 3.4);
    this.put(n, { ...q, base: use.base }, 'und', out);
  },
  seen(U) {
    this.n++;
    if (!G.did.unsure2) (G.did.unsure2 = 1), Opt.get('hints') && UI.note({ title: 'You have settled it', text: 'What you saw is what it is now. Cover your lantern beside it, and it comes loose again, as long as you haven’t used it.', secs: 9, wait: 25 });
  },
  tick(dt) {
    if (!this.all.length || G.mode === 'title' || G.mode === 'away') return;
    const p = G.player.pos;
    let best = null, bd = 13;
    for (const U of this.all.slice()) {
      if (U.f.pause) continue;
      const far = min(...U.poles.map(q => dist2(q.p, p)));
      if (far > UNDECIDED.see + 8) {
        U.hush();
        // out of sight nothing has to shiver: while there is any sand in the air every lamp asks whether its ground has set
        if (U.on < 0 && U.ready) {
          for (const T of U.T) if (T) T.free();
          U.T = [];
          U.ready = false;
        }
        continue;
      }
      try {
        U.step(dt);
      } catch (e) {
        if (window.STRICT) throw e;
        console.error('undecided', U.L, e.stack || e);
        U.free();
        continue;
      }
      if (U.on < 0 && U.ready && U.d < bd) (best = U), (bd = U.d);
    }
    this.words(best, dt);
    if (best && !G.did.unsure && !G.combat && !G.cut && G.mode === 'play' && Opt.get('hints')) {
      G.did.unsure = 1;
      UI.note({ title: 'It hasn’t made up its mind', text: 'What it looks like from where you stand is what it becomes when your light reaches it. Walk round it first.', secs: 9, now: true });
    }
  },
  // from afar: as many small pale lights as it has shapes, going round each other and never meeting. The one that is seen from here is the brightest
  light(push, c) {
    const E = c.pos, F = c.fwd, t = R.t, at = this.q_ || (this.q_ = [0, 0, 0]);
    for (const U of this.all) {
      if (U.on >= 0 || !U.ready) continue;
      const p = U.p, dx = p[0] - E[0], dy = p[1] + 1.5 - E[1], dz = p[2] - E[2], d = hypot(dx, dy, dz);
      if (d > UNDECIDED.see + 6 || dx * F[0] + dy * F[1] + dz * F[2] < 0) continue;
      const o = (d * R.fogD * 0.45) ** 1.2, k = exp(min(1.5, o * 0.75)) * (1 + min(1.4, d / 16)) * (1 - smooth(UNDECIDED.see - 4, UNDECIDED.see + 6, d)) * smooth(2.5, 7, d), N = U.L.length, s = max(0.055, d * 0.0085), r = 0.5 + 0.12 * sin(t * 0.7);
      for (let i = 0; i < N; i++) {
        const a = t * 1.15 + (i / N) * TAU + p[0], b = k * (i === U.lean ? 1 : 0.4) * (0.75 + 0.25 * sin(t * 5.1 + i * 2.4));
        at[0] = p[0] + sin(a) * r;
        at[1] = p[1] + 1.75 + 0.22 * sin(t * 1.3 + i * 2.1);
        at[2] = p[2] + cos(a) * r;
        push(at, s, 1.5 * b, 1.35 * b, 1.9 * b, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
        push(at, s * 5, 0.1 * b, 0.085 * b, 0.15 * b, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
      }
    }
  },
  // a few words let down to it, as at a fork: what it is, seen from here
  words(U, dt) {
    if (!this.e) {
      if (!U || !UI.el || !UI.el.forks) return;
      this.e = document.createElement('div');
      this.e.className = 'fork';
      this.e.innerHTML = '<i></i><span></span>';
      UI.el.forks.appendChild(this.e);
      this.wk = 0;
    }
    if (U && U !== this.of) this.of = U;
    U = this.of;
    if (!U) return;
    const live = U.on < 0 && !U.gone && !G.cut && !G.combat && G.mode === 'play' && R.cam, S = this.defs[U.L[U.lean]], v = live && m4pt(R.cam.VP, vadd(U.p, [0, 2.15, 0])), vis = v && v[3] > 0 && abs(v[0]) < 1.1;
    this.wk = damp(this.wk, vis ? smooth(14, 9.5, U.d) * lerp(0.25, 1, U.sure) : 0, 7, dt);
    this.e.style.opacity = this.wk < 0.01 ? 0 : this.wk.toFixed(2);
    if (this.wk < 0.01 && !live) return void (this.of = null);
    if (!vis) return;
    const t = S.name || '';
    if (this.said !== t) this.e.lastElementChild.textContent = this.said = t;
    this.e.classList.toggle('near', U.sure > 0.5);
    this.e.style.transform = `translate(${clamp((v[0] * 0.5 + 0.5) * Stage.w, 60, Stage.w - 60).toFixed(1)}px,${clamp((0.5 - v[1] * 0.5) * Stage.h, Stage.h * 0.2, Stage.h * 0.5).toFixed(1)}px)`;
  },
});
FX.stand.push((push, c) => Undecided.all.length && Undecided.light(push, c));
Bus.on('frame', t => Undecided.tick(t.dt));
Bus.on('restart', () => ((Undecided.last = []), (Undecided.n = 0)));
Save.part('undecided', {
  save: () => ({ last: Undecided.last, n: Undecided.n }),
  load(o) {
    Undecided.last = (o && o.last) || [];
    Undecided.n = (o && o.n) || 0;
  },
  fresh() {
    Undecided.last = [];
    Undecided.n = 0;
  },
});
