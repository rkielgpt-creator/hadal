






















const BREAK = {
  see: 40,
  near: 32,
  blade: [1.7, 0.44],
  heavy: [3.5, 0.62],
  foe: [2.4, 0.55],
  body: [3.6, 0.7],
  roll: [1.7, 0.5],
  run: [2.4, 0.6],
  tilt: 4.6,
  cast: [2.8, 0.5],
  ring: [1.9, 0.46],
  stoops: 1.4,
  stands: 0.42,
  dries: 90,
  burns: 6,
  fire: 4,
};
const Break = Registry('breakable');
class Thing {

  constructor(n, d, s, i) {
    const m = Batches.lists.get(s.vao).source.slice(i * 16, i * 16 + 12),
      k = (this.s = hypot(m[0], m[4], m[8]));
    Object.assign(this, { n, d, stat: s, i, m, wreck: null, by: null, at: -9, said: -9 });
    this.p = [m[3], m[7], m[11]];
    this.key = 'k' + (gname(d.whole) % 97) + '_' + round(4 * (this.p[0] - n.x)) + '_' + round(4 * (this.p[2] - n.z));
    this.caps = d.caps.map(([a, b, r, of = 0]) => [this.to(a), this.to(b), r * k, of]);
    this.far = this.far0 = Math.max(...this.caps.map(c => max(vdist(c[0], this.p), vdist(c[1], this.p)) + c[2]));
    this.mid = vmul(this.caps.reduce((a, c) => vadd(a, vadd(c[0], c[1])), [0, 0, 0]), 0.5 / this.caps.length);
    this.done = new Set();
    this.shell = d.core ? this.caps.filter(c => c[3] !== d.core.of) : this.caps;

    const L = Break.land(n);
    this.solids = [];
    for (const [x, z, of = 0] of d.solid || []) {
      const q = this.to([x, 0, z]);
      const o = L.r.solids.find(o => !o.thing && hypot(o[0] - q[0], o[1] - q[2]) < 0.15 * k);
      if (!o) continue;
      o.thing = this;
      this.solids.push({ o, of, on: true });
    }
    const near = p => this.caps.some(c => p[1] > min(c[0][1], c[1][1]) - 0.2 && p[1] < max(c[0][1], c[1][1]) + c[2] + 0.35 && Break.off(p, c) < c[2] + 0.12);
    this.flames = L.flames.filter(f => near(f.p));
    this.lamps = this.flames.length ? G.lamps.filter(l => vdist(l.p, this.mid) < this.far + 0.3) : [];

    const was = n.flags[this.key] && Break.past.get(this.id());
    if (n.flags[this.key]) this.vanish();
    if (!was) return;
    this.due = was;
    this.gone = was.gone;
    this.solids.forEach((s, i) => this.stand(s, was.on[i]));
    this.bare();
  }
  id() {
    return World.region + '.' + this.n.id + this.key;
  }

  luck(k = 0) {
    return gmix(Break.seed(this.n), gname(this.key) + k) / 4294967296;
  }

  heart() {
    if (!this.wreck) return this.empty && !this.due ? null : this.mid;
    const L = this.left || [];
    return L.length ? vmul(L.reduce((a, c) => vadd(a, vadd(c[0], c[1])), [0, 0, 0]), 0.5 / L.length) : null;
  }

  foot(of) {
    const c = this.caps.find(c => c[3] === of),
      p = vlerp(c[0], c[1], 0.5);
    p[1] = World.height(p[0], p[2], p[1]);
    return p;
  }
  to(p) {
    const m = this.m;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
  }

  open() {
    if (!Assets.ready(this.d.pack)) return false;
    const A = Assets.all,
      was = this.due,
      is = A[this.d.parts + 'Is'];

    while (!WreckBones.room(is.of.length)) if (!Break.spare(this)) return false;
    const w = new Wreck({ mesh: A[this.d.parts], is, m: this.m, fling: this.d.fling, solid: o => o.thing === this, act: { em: this.stat.em, rim: 0 } });
    this.wreck = w;
    this.empty = false;
    this.due = null;
    Batches.hide(this.stat, this.i);
    this.since = was ? -999 : G.time;
    if (was) {
      w.lay(was);
      this.settle();
    }
    this.heat();
    return true;
  }

  vanish() {
    this.drop();
    this.empty = true;
    Batches.hide(this.stat, this.i);
    for (const s of this.solids) this.stand(s, false);
    this.bare();
    for (const f of this.flames) f.out = f.was = 1, f.on = 0;
    for (const l of this.lamps.splice(0)) l.remove();
    for (const c of this.caps) this.done.add(c[3]);
  }
  stand(s, on) {
    const L = Break.land(this.n);
    if (s.on === on || !L) return;
    s.on = on;
    L.r.solids = on ? L.r.solids.concat([s.o]) : L.r.solids.filter(o => o !== s.o);
    World.solidsAt = null;
    if (!on) WallMarks.leave(s.o);
  }

  bare() {
    const c = this.d.core;
    if (!c) return;
    if (!this.within) {
      const [x, z, r, high] = c.at,
        q = this.to([x, 0, z]);
      this.within = { o: [q[0], q[2], r * this.s, q[1] + high * this.s], on: false };
      this.within.o.thing = this;
    }
    this.stand(this.within, !this.empty && !this.gone && this.solids.length > 0 && this.solids.every(s => !s.on));
  }

  heat() {
    const { cools, glows } = this.d,
      w = this.wreck;
    if (!cools || !w || this.cold) return;
    const k = exp((this.since - G.time) / cools);
    w.act.em = (this.stat.em === undefined ? 1 : this.stat.em) * k;
    const bare = sat(2.5 * w.share());
    if (glows && !this.light && k > 0.4 && bare > 0.1) this.light = G.addLamp({ p: this.lit || vadd(this.mid, [0, 0.4, 0]), c: glows[0], r: glows[1], v: 0 });
    if (this.light) this.light.v = 0.8 * k * bare;
    if (k > 0.03) return;
    this.cold = true;
    if (this.light) this.light.remove();
    this.light = null;
  }

  hurt(h) {
    const d = this.d;
    if (d.core && h.of === d.core.of) {
      if (this.wreck && !this.gone && d.struck) d.struck(this, h);
      this.at = G.time;
      this.by = h.by || null;
      return !!this.wreck;
    }
    if (!this.wreck && ((this.empty && !this.due) || !Assets.want([d.pack]) || !this.open())) return false;
    this.by = h.by || null;
    this.at = G.time;
    const w = this.wreck,
      was = w.share(),
      n = w.blow(h.p, h.d, h.hard / (d.tough || 1), h.wide * (d.wide || 1) * clamp(this.s, 0.8, 1.8), false, h.of, h.i),
      now = w.share(),
      gave = now > was + 0.01;
    this.n.flags[this.key] = 1;

    const k = sat(0.35 + h.hard * 0.16) * (gave ? 1 : 0.7);
    Snd.play(gave && (now - was > 0.12 || was === 0) ? d.sound || 'breakCrate' : d.crack || 'strikeWood', { p: h.p, v: 0.55 + 0.5 * k, r: rnd(0.93, 1.07) / sqrt(this.s) });
    Soon.add(() => {
      Debris.throwChips(h.p, vnorm(vadd(vmul(h.d, 0.6), [0, 0.7, 0])), d.matter || 'wood', round(6 + 12 * k), d.chips, vmul(h.d, 4 + 3 * k));
      FX.dust(h.p, 2 + round(5 * k), 0.25 + 0.3 * k, d.chips && vmul(d.chips, 0.6));
    });
    this.spill(h);
    this.settle();
    return gave || n > 0;
  }

  spill(h) {
    for (const [, , , of] of this.shell) {
      if (this.done.has(of) || this.wreck.share(of) < (this.d.spills || 0.16)) continue;
      this.done.add(of);
      this.give(h, of);
    }
  }
  give(h, of) {
    if (this.d.holds) this.d.holds(this, { ...h, of });
    Bus.emit('broken', { thing: this, id: this.d.id, of, p: h.p, by: h.by, node: this.n });
  }

  lift(of, by) {
    if (!this.wreck && ((this.empty && !this.due) || !Assets.want([this.d.pack]) || !this.open())) return null;
    const l = this.done.has(of) ? null : this.wreck.lift(of);
    if (!l) return null;
    this.done.add(of);
    this.by = by;
    this.at = G.time;
    this.n.flags[this.key] = 1;
    this.spill({ p: l.x.slice(), d: [0, 1, 0], hard: 1, wide: 0.4, by });
    this.settle();
    return l;
  }

  settle() {
    const w = this.wreck;
    this.left = w.lines();

    for (const s of this.solids) this.stand(s, w.tall(s.of, 2) > BREAK.stands * this.s && this.left.some(l => [].concat(s.of).includes(l[3])));
    this.bare();
    const core = this.d.core;
    if (core && !this.gone && w.share(this.shell[0][3]) > (core.bare || 0.3)) this.left.push(...this.caps.filter(c => c[3] === core.of));
    let lit = 0;
    for (const f of this.flames) {
      if (f.out) continue;

      let b = 0,
        l = 9;
      if (f.part === undefined) {
        for (let i = 0; i < w.n; i++) {
          const q = vdist(f.p, w.at(...w.is.c[i]));
          if (q < l) {
            l = q;
            b = i;
          }
        }
        f.part = b;
      }
      const on = w.lots[w.lot[f.part]];
      if (on && !on.held) Clash.snuff(f, [rnd(-1, 1), 1, rnd(-1, 1)]);
      else lit++;
    }
    if (!this.flames.length) return;
    if (!this.d.cools) w.act.em = (this.stat.em === undefined ? 1 : this.stat.em) * lerp(0.1, 1, lit / this.flames.length);
    if (!lit) for (const l of this.lamps.splice(0)) l.remove();
  }
  step(dt) {
    const w = this.wreck;
    if (!w) return;
    const far = dist2(this.p, G.player.pos);
    if (far > BREAK.see && !w.awake) return;
    w.step(dt);
    this.heat();
    if (far < 12 || this.roams) this.feet(w);
    Alive.step(this, dt);
    const cam = R.cam;
    if (cam && far > 14 && !this.roams && vdot(vsub(this.mid, cam.pos), vsub(cam.look, cam.pos)) < 0) return;
    R.actors.push(w.act);
  }

  feet(w) {
    for (const f of Break.walkers) {
      if (!this.roams && (abs(f.pos[0] - this.p[0]) > 3 || abs(f.pos[2] - this.p[2]) > 3)) continue;
      const v = hypot(f.v[0], f.v[1]);
      for (const l of w.lots) {
        if (!l.parts.length || l.held || l.t < 0.4 || G.time - (l.trod || -9) < 0.35 || abs(l.x[1] - f.pos[1]) > 0.5) continue;
        const dx = l.x[0] - f.pos[0],
          dz = l.x[2] - f.pos[2],
          d = hypot(dx, dz) || 1;
        if (d > (f.r || 0.3) * 0.7 + min(0.14, l.r * 0.5)) continue;
        l.trod = G.time;
        w.kick(l, vmul([f.v[0] * 0.3 + (dx / d) * 0.6, 0.9, f.v[1] * 0.3 + (dz / d) * 0.6], clamp(v * 0.35 * (f.mass || 1), 0.4, 1.6)), [f.pos[0], l.x[1] - 0.05, f.pos[2]]);
      }
    }
  }

  mend() {
    if (!this.wreck && !this.empty) return;
    this.drop();
    this.empty = false;
    this.due = null;
    this.gone = this.cold = this.roams = false;
    this.far = this.far0;
    this.done.clear();
    Batches.hide(this.stat, this.i, false);
    for (const s of this.solids) this.stand(s, true);
    this.bare();
    for (const f of this.flames) if (f.out) {
      f.on = f.was;
      f.out = 0;
    }
  }
  drop() {
    if (this.wreck) this.wreck.free();
    if (this.light) this.light.remove();
    this.wreck = this.live = this.light = this.lit = null;
  }

  away() {
    if (this.wreck) Break.keep(this);
    this.drop();
    for (const s of this.solids) delete s.o.thing;
  }
}
Object.assign(Break, {
  list: [],
  oil: [],
  past: new Map(),
  walkers: [],
  strand: null,
  land(n) {
    return this.strand && this.strand.n === n ? this.strand : World.live.get(n.id);
  },

  seed: n => (n.kind === 'base' ? World.realm.seed : n.seed),

  shore(n) {
    const old = this.strand;
    if (old) for (const f of old.out) f();
    this.base = n;
    this.strand = null;
    if (!n || n.kind !== 'base' || !World.baked) return;
    n.flags = n.flags || {};
    this.strand = {
      n,
      statics: World.statics,
      flames: World.flames.slice(),
      out: [],
      r: {
        get solids() {
          return World.baked;
        },
        set solids(l) {
          World.baked = l;
        },
      },
    };
    this.place(n, this.strand.out);
  },

  off(p, c) {
    const x = c[1][0] - c[0][0],
      z = c[1][2] - c[0][2],
      u = sat(((p[0] - c[0][0]) * x + (p[2] - c[0][2]) * z) / (x * x + z * z || 1));
    return hypot(p[0] - c[0][0] - x * u, p[2] - c[0][2] - z * u);
  },

  place(n, out) {
    const L = this.land(n),
      by = this.by || (this.by = new Map(Object.values(this.defs).map(d => [d.whole, d])));
    if (!L.set)
      for (const d of by.values()) {
        if (d.beside) this.set(n, L, d);
        if (d.about && d.about.where === World.region && n.kind === 'fight') this.strew(n, L, d);
      }
    L.set = true;
    for (const s of L.statics) {
      const d = by.get(s.name),
        I = d && s.vao && Batches.lists.get(s.vao);
      if (!I || !I.source) continue;
      for (let i = 0; i < I.n; i++) {
        const k = i * 16,
          S = I.source;
        if (!S[k] && !S[k + 2]) continue;
        if (S[k + 7] > World.height(S[k + 3], S[k + 11], S[k + 7]) + 1.2) continue;
        const t = new Thing(n, d, s, i);
        if (min(...t.caps.map(c => min(c[0][1], c[1][1]) - c[2])) > World.height(S[k + 3], S[k + 11], S[k + 7]) + 0.4) {
          t.away();
          continue;
        }
        this.list.push(t);
        out.push(() => {
          listDrop(this.list, t);
          if (L === this.strand && World.baked && Batches.lists.has(s.vao)) t.mend();
          t.away();
        });
      }
    }
  },


  set(n, L, d) {
    const o = d.beside;
    if (!this.bring(d)) return;
    const at = L.statics.filter(s => s.name === o.prop && Batches.lists.get(s.vao)).flatMap(s => Array.from({ length: s.n }, (_, i) => Array.from(Batches.lists.get(s.vao).source.subarray(i * 16, i * 16 + 12))));
    for (const m of at) {
      const [x0, y0, z0] = [m[3], m[7], m[11]],
        luck = k => gmix(Break.seed(n) ^ round(x0 * 4), gname(d.id) + round(z0 * 4) + k) / 4294967296;
      if (luck(0) > o.luck) continue;
      const s = lerp(o.s[0], o.s[1], luck(1)),
        wall = L.r.solids.find(q => hypot(q[0] - x0, q[1] - z0) < 0.6),
        far = (wall ? wall[2] : 0.4) + o.r * s;
      for (const t of o.turns) {
        const way = atan2(m[2], m[10]) + (luck(2) < 0.5 ? t : -t),
          x = x0 + sin(way) * far,
          z = z0 + cos(way) * far,
          y = this.space(n, L, x, z, o.r * s, m);
        if (y === null || abs(y - y0) > 0.8) continue;
        this.bring(d, L, o, [x, y, z], way + 2.4 * (luck(3) - 0.5), s, luck(4));
        break;
      }
    }
  },

  strew(n, L, d) {
    const o = d.about,
      luck = k => gmix(Break.seed(n), gname(d.id) + k) / 4294967296,
      all = [];
    if (!this.bring(d)) return;
    const far = [0, 0, 0, 1e6, 0, 0, 0, 0, 0, 0, 0, 1e6];

    let left = round(lerp(o.n[0], o.n[1], luck(0)));
    for (const s of L.statics) {
      const I = s.name === d.whole && Batches.lists.get(s.vao);
      if (I) for (let i = 0; i < I.n; i++) if (hypot(I.source[i * 16 + 3] - n.x, I.source[i * 16 + 11] - n.z) < n.r * 0.7) left--;
    }

    const by = L.r.solids.filter(q => q[2] > 0.2 && q[2] < 1.4 && hypot(q[0] - n.x, q[1] - n.z) < n.r * o.in[1]);
    for (let k = 1; k < 40 && left > 0; k++) {
      const s = lerp(o.s[0], o.s[1], luck(k * 7)),
        w = by.length && luck(k * 7 + 1) < 0.6 ? by[floor(luck(k * 7 + 2) * by.length)] : null,
        a = luck(k * 7 + 3) * TAU,
        e = w ? w[2] + o.r * s + 0.05 : n.r * lerp(o.in[0], o.in[1], sqrt(luck(k * 7 + 4))),
        x = (w ? w[0] : n.x) + sin(a) * e,
        z = (w ? w[1] : n.z) + cos(a) * e,
        y = this.space(n, L, x, z, o.r * s, far);
      if (y === null || hypot(x - n.x, z - n.z) < n.r * o.in[0] * 0.7 || all.some(q => hypot(q[0] - x, q[2] - z) < 3.5)) continue;
      if (Load.list.some(q => hypot(q.home[0] - x, q.home[1] - z) < q.d.r + o.r + 0.5)) continue;

      let shut = 0;
      for (let i = 0; i < 12; i++) {
        const u = x + sin(i * 0.5236) * (o.r * s + 0.55),
          v = z + cos(i * 0.5236) * (o.r * s + 0.55);
        if (World.shore(u, v) > -0.2 || L.r.solids.some(q => hypot(q[0] - u, q[1] - v) < q[2] + 0.42)) shut++;
      }
      if (shut > 5) continue;
      all.push([x, y, z]);
      this.bring(d, L, o, [x, y, z], luck(k * 7 + 5) * TAU, s, luck(k * 7 + 6));
      left--;
    }
  },

  bring(d, L, o, p, v, s, hue) {
    const mesh = Assets.all[d.whole];
    if (!mesh || !mesh.instanced || !L) return !!(mesh && mesh.instanced);
    const [x, y, z] = p,
      tile = R.tiles.get(L.key),
      c = cos(v) * s,
      e = sin(v) * s,
      I = mesh.instanced(Float32Array.of(c, 0, e, x - c * o.mid[0] - e * o.mid[1], 0, s, 0, y - 0.015, -e, 0, c, z + e * o.mid[0] - c * o.mid[1], 1, hue, 0, 0)),
      q = Batches.lists.get(I.vao).source,
      prop = { name: d.whole, kind: 'inst', mesh, vao: I.vao, vao2: I.vao2, free: I.free, n: 1, c: [x, y + mesh.hi[1] * 0.5 * s, z], rad: (vdist(mesh.lo, mesh.hi) / 2) * s, lod: 11, far: 48, shadow: true, em: 1.2 },
      walls = d.solid.map(([a, b, , r]) => Object.assign([q[0] * a + q[2] * b + q[3], q[8] * a + q[10] * b + q[11], r * s], { late: true, top: y + mesh.hi[1] * s }));
    L.statics.push(prop);
    Undergrowth.clear(x, z, o.r * s + 0.4);
    L.r.solids = L.r.solids.concat(walls);
    World.solidsAt = null;
    if (tile) {
      const { done } = tile;
      tile.done = () => {
        if (done) done();
        I.free();
      };
    } else if (L.out)
      L.out.push(() => {
        listDrop(L.statics, prop);
        if (World.baked) World.baked = World.baked.filter(o => !walls.includes(o));
        I.free();
      });
    return true;
  },

  space(n, L, x, z, r, m) {
    if (World.shore(x, z) > -0.3 || World.ceil(x, z, World.land(x, z)) < World.land(x, z) + 2.4) return null;
    let lo = 9,
      hi = -9;
    for (let i = 0; i < 9; i++) {
      const k = i ? r * 0.8 : 0,
        y = World.land(x + sin(i * 0.785) * k, z + cos(i * 0.785) * k);
      lo = min(lo, y);
      hi = max(hi, y);
    }
    if (lo < -0.07 || hi - lo > 0.2) return null;
    const near = (p, e) => hypot(p[0] - x, p[p.length - 1] - z) < e + r;
    if (L.r.solids.some(s => hypot(s[0] - x, s[1] - z) < s[2] + r - 0.05 && hypot(s[0] - m[3], s[1] - m[11]) > 0.6)) return null;
    if (G.beacons.some(b => near(b.p, 1.4)) || G.spots.some(q => q.o.node === n.id && near([q.o.x, q.o.z], 0.7)) || n.doors.some(o => near([o.x, o.z], 1.8))) return null;
    if ([n.items, n.signs, n.npcs, n.triggers].some(l => l && l.some(q => near(q.p, 0.9)))) return null;

    for (const s of L.statics) {
      const I = s.vao && s.kind === 'inst' && Batches.lists.get(s.vao);
      if (!I) continue;
      for (let i = 0; i < I.n; i++) {
        const [a, b, c, u, v, w] = I.boxes.subarray(i * 6, i * 6 + 6);
        if (u > 1.5 || w > 1.5 || b + v < lo + 0.3 || b - v > lo + 1 || hypot(I.source[i * 16 + 3] - m[3], I.source[i * 16 + 11] - m[11]) < 0.1) continue;
        if (hypot(max(0, abs(a - x) - u * 0.6), max(0, abs(c - z) - w * 0.6)) < r * 0.9) return null;
      }
    }
    return lo;
  },

  pour(x, z, r, blood, y0 = World.ref) {
    const y = World.height(x, z, y0);
    if (y < -0.03) {
      FX.splash([x, 0, z], r * 0.4, 8);
      return;
    }
    const q = Stains.pool(x, z, r, blood, 2.6, 0, y);
    if (!SPILLS[blood].burns) return;
    this.oil.push({ x, y, z, r, t: 0, q });
    if (G.did.oil || G.mode !== 'play') return;
    G.did.oil = 1;
    if (Opt.get('hints')) UI.note({ title: 'Lamp oil', text: 'Raise your lantern beside it, and it burns everybody who\u2019s standing in it.', secs: 7, wait: 20, valid: () => this.oil.some(o => !o.lit), again: () => (G.did.oil = 0) });
  },

  kindle(p, r) {
    for (const o of this.oil) if (!o.lit && hypot(o.x - p[0], o.z - p[2]) < r + o.r * sat(o.t) && abs(p[1] - o.y) < 1.6) this.light(o);
  },
  light(o) {
    o.lit = G.time;
    o.t = 0;
    if (o.q && !o.q.lit && Wounds.level !== 'none') Fire.pool(o.q);
    else if (!o.q || !o.q.lit) FX.embers([o.x, o.y + 0.1, o.z], 30, 2, [2, 0.7, 0.15]);
    Scald.list.push({ x: o.x, y: o.y, z: o.z, r: o.r, t: 0, time: BREAK.burns, spread: 0.6, dmg: BREAK.fire, foe: null, all: true });
    G.after(0.35, () => this.kindle([o.x, o.y, o.z], o.r));
  },
  burn(dt) {
    const O = this.oil;
    for (let i = O.length - 1; i >= 0; i--) {
      const o = O[i];
      o.t += dt;
      if (o.t > (o.lit ? BREAK.burns : BREAK.dries)) O.splice(i, 1);
      else if (!o.lit && o.t > 0.5 && (this.look = (this.look || 0) + 1) % 8 === 0) for (const f of FX.flames) if (!f.out && (f.on === undefined || f.on > 0.2) && abs(f.p[1] - o.y) < 0.6 && hypot(f.p[0] - o.x, f.p[2] - o.z) < o.r * 0.9) {
        this.light(o);
        break;
      }
    }
  },


  spare(but) {
    const far = t => dist2(t.p, G.player.pos),
      L = this.list.filter(t => t.wreck && t !== but && !t.wreck.lots.some(l => l.held) && !(but.due && (t.wreck.awake || far(t) < far(but) + 8))),
      miss = t => far(t) + (t.wreck.awake ? 0 : 1000);
    if (!L.length) return false;
    const t = L.reduce((a, b) => (miss(b) > miss(a) ? b : a));
    this.keep(t);
    t.vanish();
    t.due = this.past.get(t.id());
    return true;
  },
  keep(t) {
    this.past.set(t.id(), { ...t.wreck.kept(), on: t.solids.map(s => s.on), gone: t.gone });
    if (this.past.size > 40) this.past.delete(this.past.keys().next().value);
  },

  sweep(a0, b0, a1, b1, r, h) {
    const x = (a1[0] + b1[0]) / 2,
      z = (a1[2] + b1[2]) / 2,
      l = hypot(b1[0] - a1[0], b1[2] - a1[2]) / 2 + 0.6,
      met = [];
    for (const t of this.list) {
      if (t === h.but || (t.empty && !t.due) || abs(t.p[0] - x) > t.far + l || abs(t.p[2] - z) > t.far + l || (t.by === h.by && G.time - t.at < 0.3)) continue;
      const q = G.sweep(a0, b0, a1, b1, t.wreck ? t.left : t.shell, r),
        v = vsub(b1, b0),
        w = vsub(a1, a0),
        go = vlen(v) > vlen(w) ? v : w;
      if (t.wreck && vlen(go) > 0.05) t.wreck.swat(a1, b1, vmul(vnorm(vadd(vnorm(go), [0, 0.35, 0])), 1.2 + h.hard * 0.7));
      if (!q) continue;
      const way = h.by && (h.by.dir ?? h.by.yaw) !== undefined ? dirY(h.by.dir ?? h.by.yaw) : [0, 0, 0];
      if (t.hurt({ ...h, p: q.p, of: q.part, i: q.cap[4], d: h.d || vnorm(vlen(go) > 1e-4 ? go : [way[0], -0.5, way[2]]) })) met.push(t);
    }
    return met;
  },

  against(p, h, r = 0.2) {
    const met = [];
    for (const s of World.blockers(p[0], p[2], r)) {
      const t = s.thing;
      if (!t || (t.empty && !t.due) || hypot(s[0] - p[0], s[1] - p[2]) > s[2] + r || p[1] > t.p[1] + 2.4 || p[1] < t.p[1] - 1.2 || (t.by === h.by && G.time - t.at < 0.3)) continue;
      let c = null,
        at = null,
        d = 0.75;
      for (const q of t.wreck ? t.left : t.shell) {
        const e = vsub(q[1], q[0]),
          o = vmad(q[0], e, sat(vdot(vsub(p, q[0]), e) / (vdot(e, e) || 1))),
          l = vdist(o, p) - q[2];
        if (l < d) {
          d = l;
          c = q;
          at = o;
        }
      }
      if (c && t.hurt({ ...h, p: vlerp(at, p, 0.3), of: c[3], i: c[4] })) met.push(t);
    }
    return met;
  },

  before(p, y, reach) {
    let best = null,
      s = 1e9;
    const x = p.pos[0],
      z = p.pos[2];
    for (const t of this.list) {
      if ((t.empty && !t.due) || dist2(t.p, p.pos) > t.far + 1.2 + reach) continue;
      for (const [a, b, r] of t.wreck ? t.left : t.shell) {
        if (min(a[1], b[1]) > p.pos[1] + 1.9 || max(a[1], b[1]) + r < p.pos[1] - 0.25) continue;
        const u = sat(((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / ((b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2 || 1)),
          at = vlerp(a, b, u),
          d = dist2(at, p.pos) - r,
          w = abs(wrapA(yawOf(p.pos, at) - (y === null ? p.yaw : y)));
        if (d > 0.7 + reach || w > (y === null ? 0.9 : 0.7) || d + w * 1.1 > s) continue;
        s = d + w * 1.1;
        best = { pos: at, r, top: max(a[1], b[1]) + min(r, 0.15) - p.pos[1] };
      }
    }
    if (best) {
      best.low = clamp((0.95 - best.top) / 0.5, 0, 2.4);
      best.under = 0.5 * max(0, best.low - BREAK.stoops);
      best.low = min(best.low, BREAK.stoops);
    }
    return best;
  },

  area(p, r, h) {
    for (const t of this.list) {
      if ((t.empty && !t.due) || (t.by === h.by && G.time - t.at < 0.3)) continue;
      for (const c of t.wreck ? t.left : t.shell) {
        const e = Break.off(p, c) - c[2];
        if (e > r || abs(p[1] - t.p[1]) > 2.4) continue;
        const m = vlerp(c[0], c[1], 0.5),
          k = 1 - 0.55 * sat(e / r);
        t.hurt({ ...h, of: c[3], p: [lerp(m[0], p[0], 0.2), m[1], lerp(m[2], p[2], 0.2)], d: h.d || vnorm([m[0] - p[0], 0.5, m[2] - p[2]]), hard: h.hard * k });
        t.at = -9;
      }
    }
  },

  felt(met, big) {
    if (!met.length) return;
    const p = G.player,
      firm = met.some(t => !t.d.light);
    p.mo.recoil.v -= firm ? 4 : 1.5;
    G.hitstop(firm ? (big ? 0.06 : 0.035) : 0.02);
    G.shake(firm ? (big ? 0.26 : 0.14) : 0.08);
    Input.buzz(firm ? 30 : 14);
  },
  tick(dt) {
    if ((!this.list.length && !this.oil.length) || G.mode === 'title') return;
    const p = G.player;

    if ((this.ask = (this.ask || 0) - dt) < 0) {
      this.ask = 0.4;
      const L = this.list.filter(t => (!t.empty || t.due) && dist2(t.p, p.pos) < BREAK.near);
      Assets.want([...new Set(L.map(t => t.d.pack))]);

      const D = L.filter(t => t.due);
      if (D.length) D.reduce((a, b) => (dist2(a.p, p.pos) < dist2(b.p, p.pos) ? a : b)).open();
    }
    this.walkers.length = 0;
    for (const f of [p, ...G.foes]) if (f.pos && f.v && !f.dormant && !f.gone && !f.far && !(f.fall && f.fall.on) && hypot(f.v[0], f.v[1]) > 0.9) this.walkers.push(f);
    this.thrown(dt);
    this.burn(dt);

    const v = this.pace(p, dt);
    if (p.dead);
    else if (p.state === 'roll' && v > 1.5) this.through(p, dirY(p.moveYaw), 'light', BREAK.roll, 0.5);
    else if (p.dash && p.state === 'move' && hypot(p.v[0], p.v[1]) > BREAK.tilt) this.through(p, dirY(atan2(p.v[0], p.v[1])), 'frail', BREAK.run, 0.15);
    for (const t of this.list)
      if (t.wreck)
        try {
          t.step(dt);
        } catch (e) {
          if (window.STRICT) throw e;
          console.error('broken ' + t.d.id, e.stack || e);
          t.drop();
          t.empty = true;
        }
  },

  pace(f, dt) {
    const w = f.went || (f.went = { x: f.pos[0], z: f.pos[2], v: 0, t: 0 }),
      v = hypot(f.pos[0] - w.x, f.pos[2] - w.z) / max(dt, 1e-3);
    w.x = f.pos[0];
    w.z = f.pos[2];
    if (v > w.v || G.time - w.t > 0.1) {
      w.v = v > 20 ? 0 : v;
      w.t = G.time;
    }
    return w.v;
  },

  through(f, d, sort, [hard, wide], wait) {
    const a = vadd(f.pos, [0, 0.3, 0]),
      b = vadd(f.pos, [0, 0.75, 0]),
      r = max(0.32, f.r || 0);
    for (const t of this.list) if (t.d[sort] && !(t.empty && !t.due) && dist2(t.p, f.pos) < t.far + 0.5 + r && !(t.by === f && G.time - t.at < wait) && G.sweep(a, b, vmad(a, d, 0.3), vmad(b, d, 0.3), t.wreck ? t.left : t.shell, r)) t.hurt({ by: f, p: vlerp(a, t.mid, 0.5), d: vnorm([d[0], 0.25, d[2]]), hard, wide });
  },

  thrown(dt) {
    if (dt < 1e-3) return;
    for (const f of G.foes) {
      const goes = !f.gone && !f.dormant && !f.within && f.fall && (f.fall.on || f.state === 'slung');
      if (!goes) {
        if (f.flew) f.flew = null;
        const w = f.went;
        if (!f.gone && !f.dormant && !f.within && !f.far && !f.dead && f.pos) {
          const x = w ? f.pos[0] - w.x : 0,
            z = w ? f.pos[2] - w.z : 0;
          if (this.pace(f, dt) > BREAK.tilt) this.through(f, x || z ? vnorm([x, 0, z]) : dirY(f.yaw), 'frail', BREAK.run, 0.15);
        }
        continue;
      }
      const c = f.core(),
        o = f.flew,
        v = o ? vmul(vsub(c, o), 1 / dt) : [0, 0, 0],
        s = vlen(v);
      f.flew = c;
      if (!o || s < 3.2 || s > 40) continue;
      const r = f.r || 0.35,
        blow = { by: f, hard: BREAK.body[0] * clamp(s / 8, 0.5, 1.4) * clamp(sqrt(f.mass || 1), 0.7, 1.6), wide: BREAK.body[1], d: vnorm(v) },
        met = this.sweep(o, vadd(o, [0, 0.3, 0]), c, vadd(c, [0, 0.3, 0]), r * 0.9, blow);

      for (const t of met.length ? met : this.against(c, blow, r + 0.12)) if (f.fall.on && !t.d.light) f.fall.hurl(vmul(f.fall.drift(), 0.55), 0.7);
    }
  },

  again() {
    this.past.clear();
    this.oil.length = 0;
    for (const n of World.nodes) if (n && n.flags) for (const k in n.flags) if (/^k\d+_/.test(k)) delete n.flags[k];
    for (const t of this.list) t.mend();
  },
});
Bus.on('frame', t => {
  if (World.nodes[0] !== Break.base) Break.shore(World.nodes[0]);
  Break.tick(t.dt);
});
Bus.on('broken', e => {
  if (e.by === G.player) G.did.breaks = G.did['broke.' + e.id] = 1;
});
Bus.on('rest', () => G.after(0.34, () => Break.again()));
Bus.on('respawn', () => Break.again());
Bus.on('load', e => {
  if (e.phase === 'land') Break.area([e.load.x, World.height(e.load.x, e.load.z) + 0.4, e.load.z], e.load.d.r * e.load.s + 0.9, { by: e.load, hard: 5, wide: 0.9 });
});
{

  const { touch } = Fire;
  Fire.touch = function (p, r) {
    touch.call(this, p, r);
    Break.kindle(p, r);
  };
}
