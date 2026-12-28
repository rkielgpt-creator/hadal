// ───────────────────────── what hangs overhead ─────────────────────────
// Over some of the rooms where foes stand, something heavy hangs on a long line. The thrown anchor bites it, the line parts, and it comes down on
// whoever is under it. One kind to a region, and each goes on in its own way once it is down (loads_kinds.js).
// The room's seed says whether there is one and where, so a map holds the same ones for good. Where one has fallen it lies until the foes come back;
// then somebody has hauled it up again. A room that wants one for certain writes c.hook(x, y, z, { kind: 'pull', on: 'drop' }) into its build.
// Load.add(id, { region, mesh, line, … }): lengths in metres, points in the sculpture's own frame, which stands on y 0
//   r of the ground it takes up · c its middle, about which it turns · eye where the line holds it · at where the anchor bites · m for Impact.land
//   feet points that can touch the ground · under(x, z) how high its underside is there, Infinity beside it · matter
//   sound of its landing, sounds that come after it · tells: a line for the handbook, once he has seen it
//   land(L) it is down · after(L, dt) every frame from then on · lie(L, a) put back where it lay, a the way it was drawn · hit(L, h) struck by the hero
const LOAD = {
  rate: 0.5, // of the rooms that could have one. The first fight of a region has one whenever there is a place for it
  high: 3.1, // from the ground to the lowest point of it
  g: 19,
  v: 1.6, // how fast it is going when the line lets go
  dmg: 150, // to whoever is under it
  beside: 18, // to whoever is thrown over next to it
  past: 2.1, // metres beyond its edge that reaches
  hero: [42, 14], // and to him, under it and next to it
  see: 46,
  line: 42, // metres of it, as sculpted
};
const Load = Registry('load');
// the turn that carries the top of a thing toward (x, z), by as many radians as that is long
const tiltQ = (x, z) => {
  const a = hypot(x, z);
  return a < 1e-6 ? [0, 0, 0, 1] : qaxis(z / a, 0, -x / a, a);
};
class Hung {
  constructor(n, key, id, x, z, o = {}) {
    this.n = n;
    this.key = key; // in n.flags
    this.id = id;
    this.d = Load.defs[id];
    this.s = o.s || 1;
    this.high = o.high || LOAD.high;
    this.home = [x, z];
    this.yaw0 = o.yaw === undefined ? (gmix(n.seed, 41) % 628) / 100 : o.yaw;
    this.time = gmix(n.seed, 43) % 97; // no two swing together
    this.solids = [];
    this.moved = []; // those it has pushed aside: { f, a, b, t }
    this.act = { mesh: null, m: null, em: 1, rim: 0.05 };
    this.rope = { mesh: null, m: null, em: 1, rim: 0.05 };
    const was = n.flags[key];
    if (Array.isArray(was)) this.lie(was);
    else this.hang();
  }
  set(phase) {
    this.phase = phase; // hang, taut, fall, down, rest
    this.t = 0;
  }
  // ───── where it is: the origin of the sculpture in the world, and how it is turned
  pt(l) {
    return vadd(this.o, qrot(this.q, vmul(l, this.s)));
  }
  // turned as q about a point of its own, l, that stays at p
  hinge(p, l) {
    this.o = vsub(p, qrot(this.q, vmul(l, this.s)));
  }
  // how far below its middle the lowest point of it lies when it is turned as q
  low(q) {
    let y = 0;
    for (const f of this.d.feet) y = min(y, qrot(q, vsub(f, this.d.c))[1]);
    return y * this.s;
  }
  // how high its underside is over (x, z); r: for a body that wide. o: were it to stand there
  over(x, z, r = 0, o = this.o) {
    if (r) {
      let y = this.over(x, z, 0, o);
      for (let i = 0; i < 6; i++) y = min(y, this.over(x + sin(i * 1.047) * r, z + cos(i * 1.047) * r, 0, o));
      return y;
    }
    const X = (x - o[0]) / this.s,
      Z = (z - o[2]) / this.s,
      c = cos(this.yaw),
      s = sin(this.yaw);
    return o[1] + this.s * this.d.under(X * c - Z * s, X * s + Z * c);
  }
  // where it comes down when it is drawn from p: where it hung, a step nearer at most
  lands(p) {
    const [x, z] = this.home,
      a = yawOf([x, 0, z], p);
    return [x + sin(a) * 0.3, this.g, z + cos(a) * 0.3];
  }
  // ───── up there
  hang() {
    const [x, z] = this.home,
      g = (this.g = World.height(x, z));
    this.set('hang');
    this.E0 = [x, g + this.high + this.s * this.d.eye[1], z];
    this.sw = [0, 0]; // how far it has swung out, and how fast it is going
    this.sv = [0, 0];
    this.ti = [0, 0]; // it hangs a little crooked, and more when it is drawn
    this.way = [0, 0, 1]; // toward whoever draws it
    this.yaw = this.yaw0;
    this.gone = 0; // seconds since the line parted
    this.wet = 0;
    this.hit = new Set();
    this.moved.length = 0;
    this.act.em = 1;
    this.act.still = false;
    this.sway(0);
    if (this.hook) this.hook.remove();
    this.hook = Hooks.add({ p: this.pt(this.d.at), r: 0.75 * this.s, kind: 'pull', high: true, load: this, on: p => this.part(p), bit: () => this.bitten() });
    if (this.d.hang) this.d.hang(this);
  }
  sway(dt) {
    const p = G.player,
      taut = this.phase === 'taut',
      T = (this.time += dt),
      to = [0.13 * sin(T * 0.53) + 0.05 * sin(T * 1.31 + 2), 0.12 * cos(T * 0.41 + 1) + 0.05 * sin(T * 1.13)];
    if (taut) {
      const a = yawOf(this.o, p.pos),
        k = 0.3 * smooth(0, 0.35, this.t);
      this.way = [sin(a), 0, cos(a)];
      to[0] += this.way[0] * k;
      to[1] += this.way[2] * k;
      if (this.d.faces) this.yaw = dampA(this.yaw, a, 6, dt);
      if (!p.cast.on || p.cast.h !== this.hook) this.set('hang'); // he has let go of it
    } else this.yaw = dampA(this.yaw, this.yaw0 + 0.16 * sin(T * 0.23), 1.2, dt);
    const w = taut ? 80 : 1.3,
      c = taut ? 11 : 0.45;
    for (let i = 0; i < 2; i++) {
      this.sv[i] += ((to[i] - this.sw[i]) * w - this.sv[i] * c) * dt;
      this.sw[i] += this.sv[i] * dt;
      // what is drawn by its lower end leans back
      this.ti[i] = damp(this.ti[i], (taut ? -0.13 * this.way[i * 2] * smooth(0, 0.3, this.t) : 0) + 0.03 * sin(T * (0.7 + 0.2 * i) + i) - 0.06 * this.sv[i], 7, dt);
    }
    const j = taut ? 0.008 * sin(T * 61) * sat(this.t * 4) : 0;
    this.q = qmul(tiltQ(this.ti[0] + j, this.ti[1] - j), qaxis(0, 1, 0, this.yaw));
    this.hinge(vadd(this.E0, [this.sw[0], 0, this.sw[1]]), this.d.eye);
    if (this.hook) vcopy(this.hook.p, this.pt(this.d.at));
  }
  // what tells of it before anybody looks up: it drips on the place where it would land, and now and then it creaks
  tell(dt) {
    const far = dist2(this.o, G.player.pos);
    if (far > 24) return;
    if ((this.due = (this.due || 0) - dt) < 0) {
      this.due = rnd(0.45, 1.5);
      const p = this.pt(this.d.tip || [0, 0, 0]);
      if (this.d.drip) this.d.drip(this, p);
      else Spill.bead(Spill.id('water'), p[0] + rnd(-0.25, 0.25) * this.s, p[1], p[2] + rnd(-0.25, 0.25) * this.s, 0, -0.4, 0, rnd(0.007, 0.012), 2.4);
    }
    if ((this.creak = (this.creak === undefined ? rnd(1, 5) : this.creak) - dt) < 0) {
      this.creak = rnd(6, 13);
      Snd.play('loadCreak', { p: this.o, v: rnd(0.6, 0.9), r: rnd(0.85, 1.1) * this.d.pitch, reach: 12 });
    }
    // does anybody stand under it now?
    const h = this.hook;
    h.hot = false;
    for (const f of G.foes) if (!f.dead && !f.dormant && !f.gone && !f.within && Load.under(this, f)) h.hot = true;
  }
  bitten() {
    this.set('taut');
    Snd.play('loadTaut', { p: this.o, r: this.d.pitch });
    Snd.warm(this.d.sound, ...(this.d.sounds || []));
    // those below hear it, and look up. Nobody has ever been saved by that
    for (const f of G.foes) if (f.gape && !f.keeper && dist2(f.pos, this.o) < this.d.r * this.s + 1.6) f.gape(this.o, 1);
    // a hundred years of dirt come off it
    const p = this.pt(this.d.eye);
    FX.dust([p[0], p[1] - 0.3, p[2]], 9, 0.7 * this.s);
    for (let i = 0; i < 5; i++) Debris.throwChips(vadd(this.o, [rnd(-0.7, 0.7), rnd(0.3, 1.5), rnd(-0.7, 0.7)]), [0, -0.6, 0], this.d.matter, 1);
  }
  // the line gives
  part() {
    const w = this.way,
      e = this.pt(this.d.eye);
    this.hook.remove();
    this.hook = null;
    this.set('fall');
    this.mid = this.pt(this.d.c);
    const to = this.lands(G.player.pos),
      T = (sqrt(LOAD.v ** 2 + 2 * LOAD.g * max(0.1, this.mid[1] - this.g + this.low(this.q))) - LOAD.v) / LOAD.g;
    this.v = [(to[0] - this.mid[0]) / T, -LOAD.v, (to[2] - this.mid[2]) / T];
    this.E1 = e;
    Snd.play('loadPart', { p: e });
    Snd.play('loadFall', { p: this.o, r: this.d.pitch, top: T });
    Impact.hold(0.6, 0.35);
    if (this.d.line !== 'lod_root') FX.sparks(e, 22, [0, 1, 0], [3, 1.7, 0.6], 6);
    FX.dust(e, 7, 0.5);
    G.shake(0.25);
    G.did.loads = 2;
    G.did['load.' + this.id] = 1; // the handbook has a line on each kind he has brought down
    Bus.emit('load', { kind: this.id, phase: 'part', node: this.n, load: this });
  }
  // ───── on its way
  fall(dt) {
    this.v[1] -= LOAD.g * dt;
    this.mid = vmad(this.mid, this.v, dt);
    // it comes down the way it hung, and rights itself
    this.ti[0] = damp(this.ti[0], 0.05 * this.way[0], 5, dt);
    this.ti[1] = damp(this.ti[1], 0.05 * this.way[2], 5, dt);
    if (this.d.faces) this.yaw = dampA(this.yaw, atan2(this.way[0], this.way[2]), 7, dt);
    this.q = qmul(tiltQ(this.ti[0], this.ti[1]), qaxis(0, 1, 0, this.yaw));
    const [x, , z] = this.mid,
      y = World.height(x, z) - this.low(this.q),
      down = this.mid[1] <= y;
    if (down) this.mid[1] = y;
    this.o = vsub(this.mid, qrot(this.q, vmul(this.d.c, this.s)));
    this.meet();
    if (down) this.land();
  }
  // whoever it comes down on, as it reaches them
  meet() {
    const p = G.player;
    for (const f of G.foes) {
      if (f.gone || f.dormant || f.within || this.hit.has(f)) continue;
      const lies = f.fall && f.fall.on,
        at = lies ? f.core() : f.pos;
      if (hypot(at[0] - this.o[0], at[2] - this.o[2]) > 2.6 * this.s) continue;
      const y = this.over(at[0], at[2], min(0.32, f.r * 0.6)),
        top = lies ? at[1] + 0.25 : G.headOf(f)[1] + 0.1;
      if (y > top || (this.d.spares && this.d.spares(this, f, at))) continue;
      this.hit.add(f);
      this.crush(f, [at[0], min(top, y), at[2]], LOAD.dmg, [0, -1, 0]);
    }
    if (!this.hit.has(p) && !p.dead && this.over(p.pos[0], p.pos[2], 0.2) < p.pos[1] + 1.75) {
      this.hit.add(p);
      this.hurtHim(LOAD.hero[0], 'slam');
    }
  }
  hurtHim(dmg, kind) {
    const [x, , z] = this.o,
      p = G.player,
      d = dist2(p.pos, this.o);
    return p.takeHit({ dmg, kind, parry: false, foe: null, from: d > 0.1 ? [x, 0, z] : vadd(p.pos, this.way) });
  }
  // f has all of it on top of it
  crush(f, p, dmg, dir) {
    if (!f.dead) this.harm(f, dmg, 200, { p, dir, swing: dir });
    if (f.dead) Pressed.under(f, (x, z) => (this.phase === 'fall' || this.phase === 'down' ? this.over(x, z) : 1e9));
    else {
      // too much of a creature to be flattened by it: knocked out from under, and open
      const a = f.pos,
        l = hypot(a[0] - this.o[0], a[2] - this.o[2]),
        e = l > 0.12 ? [(a[0] - this.o[0]) / l, (a[2] - this.o[2]) / l] : [-this.way[2], this.way[0]],
        r = this.d.r * this.s + f.r + 0.1,
        b = World.collide(this.o[0] + e[0] * r, this.o[2] + e[1] * r, f.r);
      this.moved.push({ f, a: [a[0], a[2]], b, t: 0 });
      if (f.breakOpen && f.state !== 'open' && !(f.fall && f.fall.on)) f.breakOpen(3.2);
    }
  }
  harm(f, dmg, poise, h) {
    const p = G.player;
    Load.striking = true;
    const r = f.hurt(dmg, poise, { part: 'body', heavy: true, by: p, move: 'load', ...h });
    Load.striking = false;
    Bus.emit('hit', { foe: f, dmg, heavy: true, part: 'body', p: h.p, move: 'load' });
    return r;
  }
  // ───── down
  land() {
    const d = this.d,
      [x, , z] = this.mid,
      g = (this.g = World.height(x, z));
    this.set('down');
    this.x = x;
    this.z = z;
    this.q1 = this.q.slice();
    Impact.land([x, g, z], d.m, { r: d.r * this.s, snd: d.sound, c: d.glow });
    this.n.flags[this.key] = [x, z, this.yaw, atan2(this.way[0], this.way[2])];
    let n = 0;
    for (const f of this.hit)
      if (f !== G.player && f.dead) {
        Pressed.flat(f, x, z, d.r * this.s, d.rolls);
        Pressed.burst(f, x, z, d.r * this.s * (d.rim || 0.9), n++ ? 0.6 : 1);
        this.blood = Wounds.facts(f).blood;
        Dread.spread(f, 1.3);
      }
    this.beside(x, z, d.r * this.s);
    if (d.land) d.land(this);
    Bus.emit('load', { kind: this.id, phase: 'land', node: this.n, load: this, killed: n });
    Save.soon('load');
  }
  // the ground throws up whoever stands close
  beside(x, z, r, k = 1) {
    const p = G.player,
      at = [x, 0, z];
    for (const f of G.foes) {
      if (f.dead || f.gone || f.dormant || f.within || this.hit.has(f)) continue;
      const d = dist2(f.pos, at) - f.r * 0.5;
      if (d > r + LOAD.past) {
        if (!f.roused && f.rouse && d < 18) f.rouse(false);
        continue;
      }
      const u = 1 - sat((d - r) / LOAD.past),
        l = dist2(f.pos, at) || 1,
        out = [(f.pos[0] - x) / l, 0, (f.pos[2] - z) / l],
        h = { p: f.core(), dir: vnorm([out[0], 0.3, out[2]]), swing: out, lift: 0.8 };
      this.harm(f, LOAD.beside * k * (0.5 + 0.5 * u), 30 + 26 * u, h);
      if (!f.dead && f.fell && !/^(down|open|spit|rise)$/.test(f.state)) f.fell({ ...h, dir: out, heavy: true }, 2.2 + 2 * u);
    }
    if (!this.hit.has(p) && !p.dead && dist2(p.pos, at) < r + LOAD.past * 0.65) {
      this.hit.add(p);
      this.hurtHim(LOAD.hero[1] * k, 'heavy');
    }
  }
  // something that does not give stands at (x, z) from now on. It grows to its size, so that nobody is flung out of it
  stand(x, z, r, top, now) {
    const L = World.live.get(this.n.id);
    if (!L) return null;
    const s = [x, z, now ? r : 0.05, World.height(x, z) + top, this.d.matter];
    s.to = r;
    s.hit = h => this.d.hit && this.d.hit(this, h);
    this.solids.push(s);
    L.r.solids.push(s);
    World.solidsAt = null;
    return s;
  }
  unstand() {
    const L = World.live.get(this.n.id);
    if (L && this.solids.length) L.r.solids = L.r.solids.filter(s => !this.solids.includes(s));
    this.solids.length = 0;
    World.solidsAt = null;
  }
  // it lay here when he was last in the room
  lie([x, z, yaw, way]) {
    this.set('rest');
    this.x = x;
    this.z = z;
    this.g = World.height(x, z);
    this.yaw = yaw;
    this.q = this.q1 = qaxis(0, 1, 0, yaw);
    this.way = [sin(way), 0, cos(way)];
    this.gone = 99;
    this.hit = new Set();
    const [hx, hz] = this.home;
    this.E1 = [hx, World.height(hx, hz) + this.high + this.s * this.d.eye[1], hz];
    this.hinge([x, this.g, z], [0, 0, 0]);
    this.d.lie(this, way);
  }
  step(dt) {
    this.t += dt;
    const up = this.phase === 'hang' || this.phase === 'taut';
    if (up) {
      this.sway(dt);
      this.tell(dt);
    } else this.gone += dt;
    if (this.phase === 'fall') this.fall(dt);
    else if (!up && this.d.after) this.d.after(this, dt);
    for (const s of this.solids) if (s[2] < s.to) s[2] = min(s.to, s[2] + 3.6 * dt);
    for (const q of this.moved) {
      q.t += dt / 0.16;
      const u = smooth(0, 1, q.t);
      if (!q.f.gone) [q.f.pos[0], q.f.pos[2]] = [lerp(q.a[0], q.b[0], u), lerp(q.a[1], q.b[1], u)];
    }
    if (this.moved.length) this.moved = this.moved.filter(q => q.t < 1 && !q.f.gone);
  }
  draw() {
    const cam = G.lastCam,
      far = dist2(this.o, G.player.pos),
      M = Assets.all,
      A = this.act;
    if (far > LOAD.see) return;
    if (cam && far > 14 && vdot(vsub(this.o, cam.pos), vsub(cam.look, cam.pos)) < 0) return;
    A.mesh = M[this.d.mesh];
    A.m = m4trs(this.o, this.q, this.s);
    A.still = this.phase === 'rest';
    R.actors.push(A);
    this.drawLine();
    if (this.d.draw) this.d.draw(this, M);
  }
  // from where it is held up into the sea; and once it has parted, away
  drawLine() {
    const L = this.rope,
      t = this.d.falls ? 0 : this.gone;
    if (this.d.falls && (this.phase === 'down' || this.phase === 'rest')) return; // what there is of it to be seen then is the kind's own business
    L.mesh = Assets.all[this.d.line];
    if (this.d.line === 'lod_root') {
      // the roots keep their hold on nothing
      if (!t) L.m = m4trs(this.o, this.q, this.s);
      else {
        const k = exp(-2.4 * min(t, 9)),
          y = 0.5 * (1 - k * cos(min(t, 9) * 7)),
          a = 0.12 * k * sin(t * 4.5);
        L.m = m4trs(vadd(this.E1, [0, y - this.s * this.d.eye[1], 0]), qmul(tiltQ(this.way[0] * a, this.way[2] * a), qaxis(0, 1, 0, this.yaw1 === undefined ? this.yaw : this.yaw1)), this.s);
      }
    } else if (t > 1.1) return;
    else {
      const e = t ? vadd(this.E1, [0.5 * sin(t * 19) * t, 13 * t + 20 * t * t, 0.4 * cos(t * 16) * t]) : this.pt(this.d.eye),
        to = [this.home[0] - e[0] + 1.6 * sin(t * 13) * min(1, t * 6), LOAD.line, this.home[1] - e[2]];
      L.m = m4trs(e, qmul(qfromTo([0, 1, 0], vnorm(to)), qaxis(0, 1, 0, this.yaw)), 1);
    }
    L.noShadow = t > 0;
    R.actors.push(L);
  }
}
Object.assign(Load, {
  list: [],
  striking: false, // a blow is being dealt by one of them
  under: (L, f) => L.over(f.pos[0], f.pos[2], min(0.25, f.r * 0.5), L.lands(G.player.pos)) < 1e8,
  in: n => Load.list.find(q => q.n === n),
  // the one the hero should bring down rather than throw at f: it hangs over f, and he can reach it from here
  above(f, from, reach) {
    for (const L of this.list) if (L.hook && L.phase === 'hang' && this.under(L, f) && vdist(L.hook.p, vadd(from, [0, 1.3, 0])) < reach) return L.hook;
    return null;
  },
  kind: r => Object.keys(Load.defs).find(k => Load.defs[k].region === r),
  // which of a room's own it is to have, and where; or nothing
  of(n) {
    const id = this.kind(World.region);
    if (!id || n.kind !== 'fight' || !n.way || !n.foes.length || n.foes.some(q => q.o.keeper)) return null;
    const first = World.nodes.find(q => q && q.kind === 'fight' && q.way);
    if (first !== n && gmix(n.seed, 8807) % 1000 >= LOAD.rate * 1000) return null;
    const p = this.spot(n, this.defs[id]);
    return p && { key: 'load', id, x: p[0], z: p[1] };
  },
  place(n, out) {
    const L = [];
    n.hooks.forEach((q, i) => {
      if (q.on === 'drop') L.push({ key: 'load' + i, id: this.kind(World.region) || 'anchor', x: q.p[0], z: q.p[2], ...this.relieve(n, q) });
    });
    if (!L.length) {
      const q = this.of(n);
      if (q) L.push(q);
    }
    for (const q of L) {
      const h = new Hung(n, q.key, q.id, q.x, q.z, q);
      this.list.push(h);
      out.push(() => this.away(h));
    }
  },
  away(L) {
    listDrop(this.list, L);
    if (L.d.away) L.d.away(L);
    if (L.hook) L.hook.remove();
    L.unstand();
  },
  // a sculpture that is part of the room hangs where one of these is to hang: this one takes its place and its size
  relieve(n, q) {
    const L = World.live.get(n.id),
      o = {};
    for (const s of L.statics) {
      const I = s.vao && Batches.lists.get(s.vao);
      if (!I || !I.source || !/_fist$/.test(s.name)) continue;
      const S = I.source;
      for (let i = 0; i < I.n; i++) {
        const k = i * 16;
        if (hypot(S[k + 3] - q.p[0], S[k + 11] - q.p[2]) > 0.6) continue;
        o.s = hypot(S[k], S[k + 4], S[k + 8]);
        o.high = S[k + 7] - World.height(q.p[0], q.p[2]);
        o.yaw = atan2(S[k + 2], S[k + 10]);
        Batches.hide(s, i);
      }
    }
    return o;
  },
  // over the post of one of them, best where others stand close by, on level floor with nothing overhead and a way round it on every side
  spot(n, d) {
    const L = World.live.get(n.id),
      posts = G.spots.filter(s => s.o.node === n.id).map(s => [s.o.x, s.o.z]),
      high = this.roof(L),
      a0 = (gmix(n.seed, 91) % 628) / 100;
    let best = null,
      bs = 0;
    for (const p of posts)
      for (let k = 0; k < 17; k++) {
        const e = k === 0 ? 0 : k < 9 ? 1.2 : 2.5,
          x = p[0] + sin(a0 + k * 0.785) * e,
          z = p[1] + cos(a0 + k * 0.785) * e;
        let s = -0.12 * e;
        for (const q of posts) {
          const l = hypot(q[0] - x, q[1] - z);
          s += l < d.r + 0.25 ? 2 : l < 3.2 ? 1 : l < 5 ? 0.3 : 0;
        }
        if (s > bs && this.free(n, L, x, z, d.r, high)) {
          bs = s;
          best = [x, z];
        }
      }
    return best;
  },
  free(n, L, x, z, r, high) {
    const g = World.land(x, z);
    // nothing hangs where there is a floor between it and the ground
    if (World.shore(x, z) > -(r + 1.1) || (World.dk.size && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(q => World.ceil(x + q[0], z + q[1], g) < 1e6))) return false;
    if (g < -0.35) return false;
    for (let i = 0; i < 8; i++) if (abs(World.height(x + sin(i * 0.785) * (r + 0.3), z + cos(i * 0.785) * (r + 0.3)) - g) > 0.3) return false;
    const near = (p, m) => p && hypot(p[0] - x, p[p.length - 1] - z) < m;
    for (const s of L.r.solids) if (!s.late && hypot(s[0] - x, s[1] - z) < s[2] + r + 0.35) return false; // (late: set down when this was hanging already)
    if (G.beacons.some(b => near(b.p, 5)) || G.curtains.some(c => near(c.p, 3.5)) || n.doors.some(o => hypot(o.x - x, o.z - z) < 4.6)) return false;
    if (n.items.some(q => near(q.p, 2.2)) || n.signs.some(q => near(q.p, 2.2)) || n.npcs.some(q => near(q.p, 3.5)) || n.triggers.some(q => near(q.p, 1.5))) return false;
    // the box each thing overhead fills, turned as it is: does the line or what hangs on it go through one?
    for (const b of high) {
      const dx = x - b.p[0],
        dz = z - b.p[2];
      if (hypot(dx, dz) > b.far + r) continue;
      let t0 = 0,
        t1 = 1;
      for (let a = 0; a < 3 && t0 <= t1; a++) {
        const X = b.ax[a],
          at = y => X[0] * dx + X[1] * (y - b.p[1]) + X[2] * dz,
          u = at(g + 2.7),
          v = at(g + 24),
          lo = b.lo[a] - (r + 0.25) * b.k[a],
          hi = b.hi[a] + (r + 0.25) * b.k[a],
          e = v - u;
        if (abs(e) < 1e-6) {
          if (u < lo || u > hi) t1 = -1;
        } else {
          t0 = max(t0, min((lo - u) / e, (hi - u) / e));
          t1 = min(t1, max((lo - u) / e, (hi - u) / e));
        }
      }
      if (t0 <= t1) return false;
    }
    return true;
  },
  // everything in the room that reaches higher than a man can: { p its origin, ax its axes, lo, hi, k metres to its own measure, far }
  roof(L) {
    const out = [];
    for (const s of L.statics) {
      const I = s.vao && s.kind !== 'sway' && Batches.lists.get(s.vao);
      if (!I || !I.source) continue;
      const S = I.source,
        { lo, hi } = s.mesh;
      for (let i = 0; i < I.n; i++) {
        const o = i * 16;
        if (I.boxes[i * 6 + 1] + I.boxes[i * 6 + 4] < World.height(S[o + 3], S[o + 11]) + 2.4) continue;
        const ax = [0, 1, 2].map(a => {
          const l = S[o + a] ** 2 + S[o + 4 + a] ** 2 + S[o + 8 + a] ** 2 || 1;
          return [S[o + a] / l, S[o + 4 + a] / l, S[o + 8 + a] / l];
        });
        out.push({ p: [S[o + 3], S[o + 7], S[o + 11]], ax, lo, hi, k: ax.map(vlen), far: hypot(I.boxes[i * 6 + 3], I.boxes[i * 6 + 5]) + hypot(I.boxes[i * 6] - S[o + 3], I.boxes[i * 6 + 2] - S[o + 11]) });
      }
    }
    return out;
  },
  // something thrown has struck what stands at p
  knock(p, h) {
    for (const s of World.blockers(p[0], p[2], 0.3)) if (s.hit && hypot(p[0] - s[0], p[2] - s[1]) < s[2] + 0.35 && p[1] < s[3] + 0.3) return s.hit({ p, big: true, ...h });
  },
  tick(dt) {
    if (!this.list.length || G.mode === 'title') return;
    const p = G.player;
    for (const L of this.list.slice()) {
      const far = dist2(L.o, p.pos);
      if (!L.ready) {
        if (far > 60 || !Assets.want(['env_loads'])) continue;
        L.ready = true;
      }
      if (far < 60 || L.phase === 'fall' || L.phase === 'down') {
        try {
          L.step(dt);
        } catch (e) {
          if (window.STRICT) throw e;
          console.error('load', L.id, e.stack || e);
          this.away(L);
          continue;
        }
        L.draw();
      }
      if (L.phase === 'hang' && far < 9 && !G.did.loads && !G.cut && G.mode === 'play' && Opt.get('hints')) {
        G.did.loads = 1;
        UI.note({ title: 'Something hangs overhead', text: 'Throw your anchor at it, and it comes down on whoever is underneath.', secs: 8, wait: 20, valid: () => G.did.loads === 1, again: () => (G.did.loads = 0) });
      }
    }
  },
  // the foes are back, and somebody has hauled it up again
  again() {
    for (const n of World.nodes) if (n && n.flags) for (const k in n.flags) if (/^load\d*$/.test(k)) delete n.flags[k];
    for (const L of this.list) {
      if (L.phase === 'hang') continue;
      if (L.d.away) L.d.away(L);
      L.unstand();
      L.hang();
    }
  },
});
const LOADS = { packs: ['env_loads'] }; // for tools/build.py, which reads what a release has to carry
Bus.on('frame', t => Load.tick(t.dt));
Bus.on('rest', () => G.after(0.34, () => Load.again()));
Bus.on('respawn', () => Load.again());
