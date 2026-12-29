// ───────────────────────── what stands about and can be broken ─────────────────────────
// Some props of a room have a twin made of its parts (tools/baker/models/brk_*.mjs). The room puts the whole one down as it puts down everything, and it is
// drawn with the rest until something strikes it. Then it is left out, and its twin comes apart in its place (Wreck, src/core/wreck.js): where it was
// struck, along the way the blow went, and further under its own weight. A blade does it, an anchor, a foe's weapon, a body that is thrown into it,
// whatever comes down from overhead, and the light things a roll. What was broken lies there until he rests; then somebody has put up another.
//   Break.add(id, { … })    kinds are in breaks_kinds.js
//     whole, parts   names of the two meshes; what the parts are is under the name of the second with 'Is' behind it · pack  where the second is
//     caps           what a blade can meet: [[x, y, z], [x, y, z], r, of], lines with a thickness in its own frame. of: which of its things (0)
//     solid          [x, z, of]: where the room has put something one cannot walk through for it, and which of its things that is (or which of them)
//     matter         what it is made of, for chips and marks · tough  how much stronger than wood it is held together (1)
//     wide, fling    how far in it a blow is felt, and how far its pieces fly, against a cask (1, 1)
//     light          a roll goes through it · frail  and so does whoever runs into it at full tilt · sound  when it gives · crack  when it only cracks
//     holds(T, h)    what comes out of it, once for each of its things: h { p, d, of, by, hard }
//     spills         how much of a thing has to be gone before it gives up what it holds (0.16)
//     core           { of, at: [x, z, r, high], bare } what does not break with the rest and stands there afterwards, met by a blade as soon as so much of
//                    the rest is gone (0.3). struck(T, h) is told of blows on it
//     cools, glows   seconds in which what is red-hot in it goes dark · [colour, how far] the light it gives until then
//     tells          a line for the handbook, once he has broken one
//     beside         { prop, luck, r, mid: [x, z], s: [from, to], turns } it is no prop of the room, but has been set down before so many (luck) of those of
//                    this name. r: how wide it is round its middle, mid. s: how large. turns: how far to one side of the prop's face, tried in that order.
//                    Its solids are its own then: [x, z, of, r]
//     about          { where, n: [from, to], in: [from, to], r, mid, s } so many stand about in every room of that region where one fights, those that are
//                    there anyhow included. in: how far out, 1 is the edge of the room. They need solids of their own as well
const BREAK = {
  see: 40, // metres. What lies farther off waits
  near: 32, // within that the parts of a thing are kept ready
  blade: [1.7, 0.44], // how hard and how wide a light strike of his is
  heavy: [3.5, 0.62], // and a heavy one
  foe: [2.4, 0.55], // a foe's weapon
  body: [3.6, 0.7], // somebody thrown into it
  roll: [1.7, 0.5],
  run: [2.4, 0.6],
  tilt: 4.6, // metres a second at which nobody stops for a jar
  cast: [2.8, 0.5],
  ring: [1.9, 0.46], // the anchor whirled
  stoops: 1.4, // how far he goes down to what lies low (1: into his knees)
  stands: 0.42, // metres of it that have to be left for it to be in the way
  dries: 90, // seconds that oil can be set alight
  burns: 6, // and for how long it burns
  fire: 4, // what it does to whoever stands in it, about twice a second; to foes more (Scald.FOE)
};
const Break = Registry('breakable');
class Thing {
  // s, i: the list of props it is drawn in, and which of them it is
  constructor(n, d, s, i) {
    const m = Batches.lists.get(s.vao).source.slice(i * 16, i * 16 + 12),
      k = (this.s = hypot(m[0], m[4], m[8]));
    Object.assign(this, { n, d, stat: s, i, m, wreck: null, by: null, at: -9, said: -9 });
    this.p = [m[3], m[7], m[11]];
    this.key = 'k' + (gname(d.whole) % 97) + '_' + round(4 * (this.p[0] - n.x)) + '_' + round(4 * (this.p[2] - n.z)); // in n.flags
    this.caps = d.caps.map(([a, b, r, of = 0]) => [this.to(a), this.to(b), r * k, of]);
    this.far = this.far0 = Math.max(...this.caps.map(c => max(vdist(c[0], this.p), vdist(c[1], this.p)) + c[2]));
    this.mid = vmul(this.caps.reduce((a, c) => vadd(a, vadd(c[0], c[1])), [0, 0, 0]), 0.5 / this.caps.length);
    this.done = new Set(); // those of its things that have given what they held
    this.shell = d.core ? this.caps.filter(c => c[3] !== d.core.of) : this.caps; // what is met of it while it is whole
    // what the room has put there because of it
    const L = Break.land(n);
    this.solids = [];
    for (const [x, z, of = 0] of d.solid || []) {
      const q = this.to([x, 0, z]);
      const o = L.r.solids.find(o => !o.thing && hypot(o[0] - q[0], o[1] - q[2]) < 0.15 * k);
      if (!o) continue;
      o.thing = this; // Clash leaves it to us
      this.solids.push({ o, of, on: true });
    }
    const near = p => this.caps.some(c => p[1] > min(c[0][1], c[1][1]) - 0.2 && p[1] < max(c[0][1], c[1][1]) + c[2] + 0.35 && Break.off(p, c) < c[2] + 0.12);
    this.flames = L.flames.filter(f => near(f.p));
    this.lamps = this.flames.length ? G.lamps.filter(l => vdist(l.p, this.mid) < this.far + 0.3) : [];
    // it was broken when he was here last: it lies as he left it, once its parts are at hand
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
  // a number that is its own, the same every time: what is in it does not change by being asked again
  luck(k = 0) {
    return gmix(Break.seed(this.n), gname(this.key) + k) / 4294967296;
  }
  // the middle of what stands of it, or null
  heart() {
    if (!this.wreck) return this.empty && !this.due ? null : this.mid;
    const L = this.left || [];
    return L.length ? vmul(L.reduce((a, c) => vadd(a, vadd(c[0], c[1])), [0, 0, 0]), 0.5 / L.length) : null;
  }
  // the ground under one of its things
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
  // the whole one gives way to its parts, or what is left of it to them again
  open() {
    if (!Assets.ready(this.d.pack)) return false;
    const A = Assets.all,
      was = this.due,
      is = A[this.d.parts + 'Is'];
    // so much is broken already that there is no room for it: what lies farthest off is cleared away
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
  // it is gone, or as good as gone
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
    World.solidsAt = null; // they are gathered anew
    if (!on) WallMarks.leave(s.o); // the blood that ran down it would stay in the air
  }
  // what does not break is in the way as soon as the rest no longer is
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
  // what is red-hot in it goes dark, and so does the light it gives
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
  // h: { p where, d which way, hard, wide, by, big } → did it give at all?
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
    // what is heard and thrown up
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
  // those of its things that have lost too much give up what they hold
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
  // one of its things goes off its place whole, on his chain (wares.js). It keeps what it holds until it bursts, wherever that is. → its body, or null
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
  // what of it is still in the way, and which of its flames still burn
  settle() {
    const w = this.wreck;
    this.left = w.lines(); // a blade meets no more of it than that
    // a splinter or two keep nobody out, and neither does what cannot be struck any more
    for (const s of this.solids) this.stand(s, w.tall(s.of, 2) > BREAK.stands * this.s && this.left.some(l => [].concat(s.of).includes(l[3])));
    this.bare();
    const core = this.d.core;
    if (core && !this.gone && w.share(this.shell[0][3]) > (core.bare || 0.3)) this.left.push(...this.caps.filter(c => c[3] === core.of));
    let lit = 0;
    for (const f of this.flames) {
      if (f.out) continue;
      // the part that is nearest carries it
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
    if (!this.d.cools) w.act.em = (this.stat.em === undefined ? 1 : this.stat.em) * lerp(0.1, 1, lit / this.flames.length); // what glowed with them goes dark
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
  // whoever walks through it sends the pieces rolling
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
  // somebody has put up another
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
  // its room goes. What lies there is remembered for as long as the game runs
  away() {
    if (this.wreck) Break.keep(this);
    this.drop();
    for (const s of this.solids) delete s.o.thing;
  }
}
Object.assign(Break, {
  list: [],
  oil: [], // on the ground: { x, z, r, t, lit }
  past: new Map(),
  walkers: [],
  strand: null, // what World.live has of a room, for the hand-made shore, which is none
  land(n) {
    return this.strand && this.strand.n === n ? this.strand : World.live.get(n.id);
  },
  // the hand-made shore has the same number in every descent, but what is about there has not
  seed: n => (n.kind === 'base' ? World.realm.seed : n.seed),
  // it comes and goes with its region, and is as new in a new descent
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
  // how far p is from the line of a cap, on the ground
  off(p, c) {
    const x = c[1][0] - c[0][0],
      z = c[1][2] - c[0][2],
      u = sat(((p[0] - c[0][0]) * x + (p[2] - c[0][2]) * z) / (x * x + z * z || 1));
    return hypot(p[0] - c[0][0] - x * u, p[2] - c[0][2] - z * u);
  },
  // the props of a room that can be broken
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
        if (!S[k] && !S[k + 2]) continue; // taken out already
        if (S[k + 7] > World.height(S[k + 3], S[k + 11], S[k + 7]) + 1.2) continue; // it hangs up there
        const t = new Thing(n, d, s, i);
        if (min(...t.caps.map(c => min(c[0][1], c[1][1]) - c[2])) > World.height(S[k + 3], S[k + 11], S[k + 7]) + 0.4) {
          t.away(); // it stands on something
          continue;
        }
        this.list.push(t);
        out.push(() => {
          listDrop(this.list, t);
          if (L === this.strand && World.baked && Batches.lists.has(s.vao)) t.mend(); // its ground stays up
          t.away();
        });
      }
    }
  },
  // { beside }: some are no props of the room, but have been set down before one by whoever was here last. From then on they are props like the others, and
  // go when its ground goes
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
  // { about }: and some stand about where one fights, against what stands there already or by themselves, and can be thrown
  strew(n, L, d) {
    const o = d.about,
      luck = k => gmix(Break.seed(n), gname(d.id) + k) / 4294967296,
      all = [];
    if (!this.bring(d)) return;
    const far = [0, 0, 0, 1e6, 0, 0, 0, 0, 0, 0, 0, 1e6]; // it is there for no prop
    // so many there are already
    let left = round(lerp(o.n[0], o.n[1], luck(0)));
    for (const s of L.statics) {
      const I = s.name === d.whole && Batches.lists.get(s.vao);
      if (I) for (let i = 0; i < I.n; i++) if (hypot(I.source[i * 16 + 3] - n.x, I.source[i * 16 + 11] - n.z) < n.r * 0.7) left--;
    }
    // round, solid things on level ground, not too near the edge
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
      if (Load.list.some(q => hypot(q.home[0] - x, q.home[1] - z) < q.d.r + o.r + 0.5)) continue; // not under what hangs there
      // and one can get at it from most sides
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
  // one more of a kind, with the middle of it at p, turned to v and s times as large. Without L: is it here at all?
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
    Undergrowth.clear(x, z, o.r * s + 0.4); // whoever brings them keeps the place clear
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
  // room for something r wide at x, z: dry, level, and nobody's place. m: the prop it is for, which may be as near as it likes → how high the ground is, or null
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
    // what lies about and is no wall: candles, bones, shells. Not what is flat, high overhead or as large as a house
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
  // something runs out on the ground. Oil waits there for a flame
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
    if (Opt.get('hints')) UI.note({ title: 'Lamp oil', text: 'Raise your lantern beside it, and it burns everybody who’s standing in it.', secs: 7, wait: 20, valid: () => this.oil.some(o => !o.lit), again: () => (G.did.oil = 0) });
  },
  // is there fire near one of these pools? Then it burns, and whoever stands in it burns too
  kindle(p, r) {
    for (const o of this.oil) if (!o.lit && hypot(o.x - p[0], o.z - p[2]) < r + o.r * sat(o.t) && abs(p[1] - o.y) < 1.6) this.light(o);
  },
  light(o) {
    o.lit = G.time;
    o.t = 0;
    if (o.q && !o.q.lit && Wounds.level !== 'none') Fire.pool(o.q);
    else if (!o.q || !o.q.lit) FX.embers([o.x, o.y + 0.1, o.z], 30, 2, [2, 0.7, 0.15]);
    Scald.list.push({ x: o.x, y: o.y, z: o.z, r: o.r, t: 0, time: BREAK.burns, spread: 0.6, dmg: BREAK.fire, foe: null, all: true });
    G.after(0.35, () => this.kindle([o.x, o.y, o.z], o.r)); // and from one to the next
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
  // the one that is missed least gives up its pieces to another: it lies still, and is the farthest from him. If the other is only to lie there again as it
  // did, it has to be the nearer one by far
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
  // an edge goes from a0–b0 to a1–b1, r thick. h: { by, hard, wide, d } → the things it met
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
      const way = h.by && (h.by.dir ?? h.by.yaw) !== undefined ? dirY(h.by.dir ?? h.by.yaw) : [0, 0, 0]; // an edge that begins its stroke inside it has come from him
      if (t.hurt({ ...h, p: q.p, of: q.part, i: q.cap[4], d: h.d || vnorm(vlen(go) > 1e-4 ? go : [way[0], -0.5, way[2]]) })) met.push(t);
    }
    return met;
  },
  // something r thick at p has been stopped by what keeps people out of a thing. It strikes what is nearest to it there → the things it met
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
  // what a blow of his would meet, when there is no foe to aim it at: the nearest thing before him, or where his stick points (y). → { pos, r }
  before(p, y, reach) {
    let best = null,
      s = 1e9;
    const x = p.pos[0],
      z = p.pos[2];
    for (const t of this.list) {
      if ((t.empty && !t.due) || dist2(t.p, p.pos) > t.far + 1.2 + reach) continue;
      for (const [a, b, r] of t.wreck ? t.left : t.shell) {
        if (min(a[1], b[1]) > p.pos[1] + 1.9 || max(a[1], b[1]) + r < p.pos[1] - 0.25) continue; // over his head, or too far down a slope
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
      best.under = 0.5 * max(0, best.low - BREAK.stoops); // metres that his blade still goes by over it: so much more it reaches
      best.low = min(best.low, BREAK.stoops); // how far he has to stoop to it
    }
    return best;
  },
  // everything within r of p, thrown outward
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
  // his blade has been in one: he feels it, and a heavy thing holds it for a moment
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
    // the parts of what he is coming near to are fetched before he strikes
    if ((this.ask = (this.ask || 0) - dt) < 0) {
      this.ask = 0.4;
      const L = this.list.filter(t => (!t.empty || t.due) && dist2(t.p, p.pos) < BREAK.near);
      Assets.want([...new Set(L.map(t => t.d.pack))]);
      // and what he broke before lies there again, the nearest first
      const D = L.filter(t => t.due);
      if (D.length) D.reduce((a, b) => (dist2(a.p, p.pos) < dist2(b.p, p.pos) ? a : b)).open();
    }
    this.walkers.length = 0;
    for (const f of [p, ...G.foes]) if (f.pos && f.v && !f.dormant && !f.gone && !f.far && !(f.fall && f.fall.on) && hypot(f.v[0], f.v[1]) > 0.9) this.walkers.push(f);
    this.thrown(dt);
    this.burn(dt);
    // a roll goes through what is light, and a run through what is frail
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
  // how fast somebody was a moment ago. Only the ground tells, and what stands in his way has stopped him before he touches it
  pace(f, dt) {
    const w = f.went || (f.went = { x: f.pos[0], z: f.pos[2], v: 0, t: 0 }),
      v = hypot(f.pos[0] - w.x, f.pos[2] - w.z) / max(dt, 1e-3);
    w.x = f.pos[0];
    w.z = f.pos[2];
    if (v > w.v || G.time - w.t > 0.1) {
      w.v = v > 20 ? 0 : v; // he has been put somewhere else
      w.t = G.time;
    }
    return w.v;
  },
  // somebody goes through what there is of one sort (light, frail) in his way, d. wait: seconds before the same thing feels him again
  through(f, d, sort, [hard, wide], wait) {
    const a = vadd(f.pos, [0, 0.3, 0]),
      b = vadd(f.pos, [0, 0.75, 0]),
      r = max(0.32, f.r || 0);
    for (const t of this.list) if (t.d[sort] && !(t.empty && !t.due) && dist2(t.p, f.pos) < t.far + 0.5 + r && !(t.by === f && G.time - t.at < wait) && G.sweep(a, b, vmad(a, d, 0.3), vmad(b, d, 0.3), t.wreck ? t.left : t.shell, r)) t.hurt({ by: f, p: vlerp(a, t.mid, 0.5), d: vnorm([d[0], 0.25, d[2]]), hard, wide });
  },
  // bodies on their way through the air, and what rolls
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
      // it has cost him most of his way
      for (const t of met.length ? met : this.against(c, blow, r + 0.12)) if (f.fall.on && !t.d.light) f.fall.hurl(vmul(f.fall.drift(), 0.55), 0.7);
    }
  },
  // the foes are back, and what was broken stands again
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
  if (e.by === G.player) G.did.breaks = G.did['broke.' + e.id] = 1; // the handbook has a page on it from then on, and a line on some of them
});
Bus.on('rest', () => G.after(0.34, () => Break.again()));
Bus.on('respawn', () => Break.again());
Bus.on('load', e => {
  if (e.phase === 'land') Break.area([e.load.x, World.height(e.load.x, e.load.z) + 0.4, e.load.z], e.load.d.r * e.load.s + 0.9, { by: e.load, hard: 5, wide: 0.9 });
});
{
  // whatever sets a creature's oil alight does the same to what has run out of a cask
  const { touch } = Fire;
  Fire.touch = function (p, r) {
    touch.call(this, p, r);
    Break.kindle(p, r);
  };
}
