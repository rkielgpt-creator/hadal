








const Habits = {
  L: 0,
  R: 0,
  B: 0,
  F: 0,
  turn: 0,
  sips: 0,
  sipD: 4,
  hits: 0,
  chain: 1.5,
  quick: 0,
  reset() {
    this.L = this.R = this.B = this.F = this.turn = this.sips = this.hits = this.quick = 0;
    this.sipD = 4;
    this.chain = 1.5;
    this.pend = null;
  },

  whom(p) {
    if (G.token && !G.token.dead) return G.token;
    if (G.bossF && !G.bossF.dead) return G.bossF;
    let b = null, d = 9;
    for (const f of Troupe.all) if (!f.dead && dist2(f.pos, p.pos) < d) (d = dist2(f.pos, p.pos)), (b = f);
    return b;
  },
  tick(dt, act, was, q) {
    const p = G.player, k = exp(-dt / 100);
    for (const n of ['L', 'R', 'B', 'F', 'sips', 'quick']) this[n] *= k;
    if (act !== was) {
      const f = this.whom(p);
      if (act === 'roll' && f) this.pend = { t: G.time + 0.1, a: yawOf(f.pos, p.pos) };
      if (act === 'drink' && f) {
        this.sips++;
        this.sipD = lerp(this.sipD, dist2(f.pos, p.pos), 0.6);
      }
      if (act === 'swing') {
        this.hits++;
        if (G.time - (Troupe.over || -9) < 0.75) this.quick++;
      }
    }
    if (this.hits && Watch.idle > 1.1) (this.chain = lerp(this.chain, this.hits, 0.35)), (this.hits = 0);
    const e = this.pend;
    if (e && G.time > e.t) {

      this.pend = null;
      const s = sin(e.a), c = cos(e.a), v = hyp(q.vx, q.vz) || 1, side = (c * q.vx - s * q.vz) / v, on = (s * q.vx + c * q.vz) / v;
      if (abs(side) > 0.45) side > 0 ? this.L++ : this.R++;
      else on > 0 ? this.B++ : this.F++;
    }
    if (act === 'walk' && Troupe.all.length) {
      const f = Troupe.all[0], a = yawOf(f.pos, p.pos), side = cos(a) * q.vx - sin(a) * q.vz;
      this.turn = clamp(this.turn + side * 0.12 * dt, -1, 1);
    } else this.turn *= exp(-dt / 25);
  },

  get side() {
    return clamp(((this.L - this.R) / (this.L + this.R + 1)) * 1.15 + this.turn * 0.3, -1, 1);
  },
  get rolls() {
    return this.L + this.R + this.B + this.F;
  },
};


const Shown = {
  m: new Map(),
  key: (f, k) => f.kindName + '.' + k,
  note(f, k) {
    const e = this.m.get(this.key(f, k)) || { n: 0, t: G.time };
    e.n = e.n * exp((e.t - G.time) / 140) + 1;
    e.t = G.time;
    this.m.set(this.key(f, k), e);
  },

  fresh(f, k) {
    const e = this.m.get(this.key(f, k));
    return e && G.time >= e.t ? clamp(1.25 / (1 + 0.42 * e.n * exp((e.t - G.time) / 140)), 0.4, 1.25) : 1.25;
  },
};



const Picks = {
  of(f, L, d, an) {
    const lost = 1 - f.hp / f.maxHp, C = [], did = (f.did = f.did || {});
    let sum = 0;
    for (const k in L) {
      const n = L[k];
      if (d < n.near || d > n.far || an > (n.arc || 9) || lost < (n.from || 0)) continue;
      const s = n.w * clamp((G.time - (did[k] === undefined ? -99 : did[k])) / n.cool, 0.08, 1) * Shown.fresh(f, k) * (n.on ? n.on(f, an, d) : 1) * (k === f.latest ? 0.35 : 1);
      if (s > 0) C.push([k, s * s]), (sum += s * s);
    }
    let r = random() * sum;
    for (const [k, s] of C) if ((r -= s) <= 0) return k;
    return null;
  },
  did(f, k) {
    (f.did = f.did || {})[k] = G.time;
    f.latest = k;
    Shown.note(f, k);
  },
};


const Place = {
  t: -9,
  n: null,
  d: 9,
  y: 0,
  open: () => World.dk.size > 0 || World.uneven(G.player.pos[0], G.player.pos[2]),

  brink() {
    if (abs(G.time - this.t) < 0.25) return this.n && this;
    this.t = G.time;
    this.n = null;
    const p = G.player, [x, y, z] = p.pos;
    if (p.aloft || p.climb || p.held || !this.open()) return null;
    for (let i = 0, best = 2.9; i < 8; i++) {
      const s = sin((i * PI) / 4), c = cos((i * PI) / 4);
      for (let q = 0.5; q < best; q += 0.4) {
        const u = x + s * q, v = z + c * q, g = World.height(u, v, y);
        if (g > y + 0.6) break;
        if (g > y - 1.7) continue;
        if (World.through([x, y + 0.5, z], [u, y + 0.5, v], true) < 1) break;
        best = this.d = q;
        this.n = [s, c];
        this.y = World.gulf(u, v) && g < 0 ? 99 : y - g;
        break;
      }
    }
    return this.n && this;
  },

  push(f) {
    const b = this.brink();
    if (!b) return 0;
    const a = yawOf(f.pos, G.player.pos);
    return sat((sin(a) * b.n[0] + cos(a) * b.n[1] - 0.45) * 2.2) * sat(1.35 - b.d / 2.6);
  },


  over(f, m) {
    const p = G.player, b = this.brink();
    if (p.dead || p.held || !b || b.d > 1.7 || this.push(f) <= 0) return;
    if (fallHarm(b.y * p.mods.fall) * p.maxHp < p.hp * 0.9 || G.time - (p.totters || -9) < 3.2) p.goT = 0.75;
    else {
      p.totters = G.time;
      p.tee = { t: 0, k: 1 };
      p.skid(3);
    }
  },

  frail: () => (Collapse.bays.length ? Collapse.under(G.player.pos) : null),

  spots: [],
  spotT: -9,
  ledges() {
    if (G.time - this.spotT < 1.6 && G.time >= this.spotT) return this.spots;
    this.spotT = G.time;
    this.spots = [];
    Chase.asked = G.time;
    const F = Chase.field, p = G.player.pos;
    if (!F || dist2(F.at, p) > 5) return this.spots;
    for (const [k, e] of F.to) {

      if (!(e[1] > 1.5 && e[1] < 6.4) || e[2] > 34) continue;
      const a = Chase.of(k), d = hyp(a.x + 0.5 - p[0], a.z + 0.5 - p[2]);
      if (d > 1.4 && d < 6.2 && a.y - p[1] > 1.5) this.spots.push([a.x + 0.5, a.y, a.z + 0.5, k]);
    }
    return this.spots;
  },

  climb(f, most = 420) {
    const L = this.ledges(), to = Chase.node(f.pos);
    if (!L.length || to < 0) return null;
    const goal = L.slice().sort((a, b) => dist2(a, f.pos) - dist2(b, f.pos))[0], from = new Map([[goal[3], -1]]), Q = [goal[3]];
    for (let i = 0; i < Q.length && i < most; i++) {
      const k = Q[i];
      if (k === to) {
        const way = [];
        for (let n = k; n !== -1 && way.length < 80; n = from.get(n)) {
          const a = Chase.of(n);
          way.push([a.x + 0.5, a.y, a.z + 0.5]);
        }
        return way;
      }
      const a = Chase.of(k);
      for (let d = 0; d < 4; d++) {
        const x = a.x + (d === 0 ? 1 : d === 1 ? -1 : 0), z = a.z + (d === 2 ? 1 : d === 3 ? -1 : 0), s = Chase.square(floor(x / 8), floor(z / 8)), o = ((x & 7) * 8 + (z & 7)) * 4;
        if (d === 0 ? a.s.wall[a.o] & 1 : d === 2 ? a.s.wall[a.o] & 2 : 0) continue;
        for (let l = 0; l < 4; l++) {
          const y = s.h[o + l];
          if (y !== y) break;
          if (abs(y - a.y) > 1.25 || (d === 1 && s.wall[o + l] & 1) || (d === 3 && s.wall[o + l] & 2)) continue;
          const e = Chase.key(x, z, l);
          if (from.has(e) || (abs(y - a.y) > 0.5 && !Chase.slopes(a, x, z, y))) continue;
          from.set(e, k);
          Q.push(e);
        }
      }
    }
    return null;
  },
};



const Pact = {
  on: null,
  rest: 0,
  offer(f, m) {
    if (!m || m.pact === undefined || Troupe.all.length < 2 || this.on || G.time < this.rest) return;
    this.on = { by: f, t: G.time + m.pact, till: G.time + m.pact + 1.5, f: null };
    for (const o of Troupe.all) if (o !== f && o.mind && o.mind.te.cunning > 0.2) (o.mind.pd = 0), (o.mind.nt = 9);
  },
  step() {
    const e = this.on;
    if (!e) return;
    if (G.time > e.till || G.time < e.t - 9 || e.by.dead || (e.by.state !== 'attack' && !G.player.held && !e.f)) {
      this.on = null;
      this.rest = G.time + rnd(5, 9);
    }
  },

  lets(f) {
    const e = this.on;
    return !!e && f !== e.by && (!e.f || e.f === f) && G.time > e.t && f.dist() < 5 && !f.armful;
  },
  takes(f) {
    const e = this.on;
    if (e && f !== e.by && !e.f && G.time > e.t - 0.2) e.f = f;
  },

  with: f => Troupe.all.some(o => o !== f && !o.dead && o.state !== 'down' && o.dist() < 5.5),
};


const FEUDS = {
  'chorister|hound': 0.8,
  'hollow|hound': 0.7,
  'chorister|widow': 0.8,
  'hollow|penitent': 0.7,
  'chorister|penitent': 0.5,
  'gleaner|hound': 0.8,
  'gleaner|mourner': 0.4,
  'fencer|hound': 0.6,
  'hollow|mourner': 0.4,
};
const Feud = {
  t: 0,
  on: null,
  hate: (a, b) => FEUDS[[a.kindName, b.kindName].sort().join('|')] || 0,
  free: f => f.mind && !f.keeper && !f.dead && !f.dormant && !f.gone && !f.far && !f.roused && f.state === 'calm' && f.hp > f.maxHp * 0.6 && !f.mind.hunt && f.mind.alert < 0.2 && (f.spats || Feud.blows(f).length > 0),

  blows: f => f.spats || Object.keys(f.moves || {}).filter(k => { const m = f.moves[k]; return m.use && m.dmg && m.edge !== false && m.kind !== 'slam' && !m.pact && !m.holds && (m.use.near || 0) < 1.5; }),
  frame(dt) {
    const e = this.on, p = G.player;
    if (e) {
      e.t -= dt;
      if (e.t < 0 || [e.a, e.b].some(f => f.dead || f.gone || f.far || f.roused || f.hp < f.maxHp * 0.42) || dist2(e.a.pos, e.b.pos) > 14 || abs(e.a.pos[1] - e.b.pos[1]) > 1.6) this.end();
      return;
    }
    if ((this.t -= dt) > 0) return;
    this.t = 2.2;
    if (G.mode !== 'play' || G.cut || !p || p.dead || Troupe.all.length) return;
    const L = G.foes.filter(this.free);
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const a = L[i], b = L[j], k = this.hate(a, b);
        if (!k || G.time < max(a.truce || 0, b.truce || 0) || dist2(a.pos, b.pos) > 10 || abs(a.pos[1] - b.pos[1]) > 1.2 || random() > k * 0.4) continue;
        return void this.begin(a, b);
      }
  },
  begin(a, b) {
    this.on = { a, b, t: rnd(9, 17), k: 0 };
    a.prey = b;
    b.prey = a;
    for (const f of [a, b]) f.spat = { t: 0, cool: rnd(1.4, 2.8), way: random() < 0.5 ? 1 : -1 };
    a.voice('notice');
    G.after(0.5, () => b.prey === a && !b.dead && b.voice('notice'));
    Bus.emit('feud', { a, b });
  },
  end() {
    const e = this.on;
    this.on = null;
    if (!e) return;

    const lost = e.a.hp / e.a.maxHp < e.b.hp / e.b.maxHp ? e.a : e.b;
    for (const f of [e.a, e.b]) {
      f.prey = null;
      f.truce = G.time + rnd(40, 90);
      if (!f.dead && !f.roused && f.state === 'calm' && f === lost && f.mind) f.idleGo = [f.home.x, 0, f.home.z];
    }
  },

  step(f, dt) {
    const o = f.prey, s = f.spat, w = f.want;
    if (!o || o.dead || !this.on) return (f.prey = null), false;
    const d = dist2(f.pos, o.pos) - f.r - o.r, a = yawOf(f.pos, o.pos), turned = abs(wrapA(a - f.yaw));
    s.t += dt;
    s.cool -= dt;
    w.yaw = a;
    w.turn = 0.8;
    const ring = s.t < 2.4 ? 2.8 : s.cool < 0.4 ? 0.4 : 1.5, fore = clamp((d - ring) * 1.5, -1, 1) * f.speed.walk * (s.cool < 0.4 ? 1.5 : 1), side = s.way * f.speed.side * 0.5 * f.sway.n(5, 0.4);
    w.x = sin(a) * fore + cos(a) * side;
    w.z = cos(a) * fore - sin(a) * side;
    if (s.cool > 0 || s.t < 2.4 || o.state === 'attack' || o.state === 'down' || turned > 0.5 || f.clip) return true;
    const L = this.blows(f).filter(k => d <= f.moves[k].use.far + 0.6 && !(f.moves[k].uses && f.lost[f.moves[k].uses]));
    if (!L.length) return true;
    s.cool = rnd(1.4, 3.2);
    f.perform(pick(L), { sure: true, hold: 0 });
    return true;
  },
};


const Lurk = {
  begins(f) {
    const m = f.mind, h = m.hunt;
    if (m.lurked || !h || !h.p || m.te.cunning < 0.5 || (f.mass || 1) > 1.7 || f.lurks === false) return false;
    m.lurked = true;
    if (random() > 0.75 * m.te.cunning) return false;
    const p = f.pos;
    let best = null, bd = 6;
    for (let i = 0; i < 14; i++) {
      const a = i * 0.45 * (i % 2 ? 1 : -1) + yawOf(p, h.p) + 1.2, d = 1.5 + (i % 5) * 0.8, x = p[0] + sin(a) * d, z = p[2] + cos(a) * d, y = World.height(x, z, p[1]);
      if (World.walk(x, z, p[1]) > -0.3 || abs(y - p[1]) > 0.5) continue;
      const [u, v] = World.collide(x, z, f.r, -1e9, 1e9, p[1]);
      if (hyp(u - x, v - z) > 0.05) continue;

      if (World.through([h.p[0], h.p[1] + 1.4, h.p[2]], [x, y + 0.7, z]) >= 1) continue;
      if (d < bd) (bd = d), (best = [x, y, z]);
    }
    if (!best) return false;
    m.lurk = { p: best, from: h.p.slice(), t: rnd(9, 15), said: 0 };
    m.hunt = null;
    return true;
  },
  step(f, dt) {
    const m = f.mind, l = m.lurk, w = f.want, p = G.player;
    m.alert = clamp(m.alert, 0.15, 0.6);
    const d = dist2(l.p, f.pos), e = dist2(p.pos, f.pos), there = d < 0.5 || l.there;
    if (!there) {
      const a = yawOf(f.pos, l.p), v = f.speed.walk * 0.9 * smooth(1.8, 0.4, abs(wrapA(a - f.yaw))) * min(1, d + 0.2);
      w.yaw = a;
      w.turn = 1;
      w.x = sin(a) * v;
      w.z = cos(a) * v;
      if (f.stuck > 0.6) l.there = 1;
    } else {
      l.there = 1;
      w.yaw = yawOf(f.pos, l.from);
      w.turn = 0.6;
    }
    f.low_ = there ? 1 : 0;
    if (there && !l.said && e < 4.6) (l.said = 1), Snd.play('creakWood', { p: f.pos, v: 0.35, r: 1.3 });
    if ((there && e < 3 && !p.dead) || e < 1.4) {
      m.lurk = null;
      f.low_ = 0;
      f.rouse(true);
      m.cool = 0.12;
      m.drive = 1.35;
      Bus.emit('lurked', { foe: f });
      return;
    }
    if ((l.t -= dt) > 0) return;
    m.lurk = null;
    f.low_ = 0;
    m.alert = 0;
  },
};



const Rounds = {
  list: [],
  of: f => Rounds.list.find(r => r.who.includes(f)),
  free: f => f.mind && !f.dead && !f.gone && !f.dormant && !f.far && !f.roused && f.state === 'calm' && !f.prey && !f.only,

  start(who, o = {}) {
    const f = who[0], way = [], far = o.far || 14;
    let q = [f.home.x, World.height(f.home.x, f.home.z, f.home.y), f.home.z], a = random() * TAU;
    if (!Chase.straight(f.pos, q) || who.some(o => this.of(o))) return null;
    const s = random() < 0.5 ? 1 : -1;
    for (let i = 0, tries = 0; i < (o.n || 6) && tries < 26; tries++) {
      const d = rnd(3, 6.5), x = q[0] + sin(a) * d, z = q[2] + cos(a) * d, y = World.height(x, z, q[1]);
      const ok = hyp(x - f.home.x, z - f.home.z) < far && World.walk(x, z, q[1]) < -0.7 && abs(y - q[1]) < 1.3 && Chase.straight(q, [x, y, z]);
      const [u, v] = ok ? World.collide(x, z, 0.6, -1e9, 1e9, y) : [0, 0];
      if (!ok || hyp(u - x, v - z) > 0.05) {
        a += 1.1 * s;
        continue;
      }
      way.push((q = [x, y, z]));
      a += rnd(0.3, 1.1) * s;
      i++;
    }
    if (way.length < 2) return null;

    const r = { who, way: way.concat(way.slice(0, -1).reverse(), [[f.home.x, f.home.y, f.home.z]]), i: 0, t: 0, wait: 0, pace: o.pace || 0.8, gap: o.gap || 1.5, end: o.end };
    this.list.push(r);
    return r;
  },
  stop(r) {
    this.list = this.list.filter(q => q !== r);
    for (const f of r.who) if (this.free(f)) f.idleGo = [f.home.x, 0, f.home.z];
    if (r.end) r.end(r);
  },

  step(f, dt) {
    const r = this.of(f);
    if (!r) return false;
    const w = f.want, n = r.who.indexOf(f);
    if (!n) {
      r.t += dt;
      const q = r.way[r.i];
      if (r.wait > 0) r.wait -= dt;
      else if (dist2(q, f.pos) < 0.8 || f.stuck > 0.7) {
        r.i++;
        r.wait = random() < 0.35 ? rnd(1, 2.6) : 0;
        f.stuck = 0;
      }
      r.who = r.who.filter((o, i) => !i || (this.free(o) && dist2(o.pos, f.pos) < 13));
      if (r.i >= r.way.length || r.t > 200) return this.stop(r), false;
    } else if (!this.free(r.who[0])) return this.stop(r), false;
    const lead = n ? r.who[n - 1].pos : r.way[r.i], d = dist2(lead, f.pos), a = yawOf(f.pos, lead), turn = smooth(1.5, 0.4, abs(wrapA(a - f.yaw)));
    const v = n ? clamp((d - r.gap - f.r) * 1.2, 0, max(r.pace * 1.6, f.speed.walk)) : r.wait > 0 ? 0 : r.pace;
    w.yaw = r.wait > 0 && !n ? f.yaw + 0.5 * f.sway.n(9, 0.4) : a;
    w.turn = 0.6;
    w.x = sin(a) * v * turn;
    w.z = cos(a) * v * turn;
    return true;
  },
};
Bus.on('frame', () => Rounds.list.length && (Rounds.list = Rounds.list.filter(r => Rounds.free(r.who[0]) || (r.end && r.end(r), false))));


Object.assign(PLANS, {


  flee: {
    time: [2.4, 4.2],
    want: m =>
      m.fright > 0.7 && m.te.fear > 0.24 && m.fled < (m.f.flights === undefined ? 1 : m.f.flights) && m.f.hp < m.f.maxHp * 0.45 && (m.f.mass || 1) < 2.2 && !m.f.keeper && !m.f.crawling && m.d < 6 && !Troupe.all.some(o => o !== m.f && o.mind.plan === 'flee') ? 2.7 : -1,
    start(m) {
      const f = m.f, p = G.player.pos;
      m.fled++;
      m.refuge = null;
      let best = -1e9;
      for (const o of G.foes) {
        if (o === f || !o.mind || o.dead || o.dormant || o.gone || o.keeper || Feud.hate(o, f) > 0.6) continue;
        const d = dist2(o.pos, f.pos), k = (o.roused ? 0 : 6) - d * 0.4 + dist2(o.pos, p) * 0.35;
        if (d < 24 && d > 2.5 && abs(o.pos[1] - f.pos[1]) < 2.5 && k > best) (best = k), (m.refuge = o.pos.slice());
      }
      if (!m.refuge && dist2([f.home.x, 0, f.home.z], p) > 6) m.refuge = [f.home.x, 0, f.home.z];
      f.voice('hurt');
      Bus.emit('flees', { foe: f });
    },
    go(m) {
      const f = m.f, away = yawOf(G.player.pos, f.pos), w = f.want;
      let b = m.refuge ? yawOf(f.pos, m.refuge) : away + 0.4 * f.sway.n(6, 0.5);
      const e = wrapA(b - away);
      if (abs(e) > 1.2 && m.d < 5) b = away + sign(e) * 1.2;
      const v = f.speed.run * (f.legless ? 0.4 : 0.94) * smooth(2.2, 0.8, abs(wrapA(b - f.yaw)));
      w.yaw = b;
      w.turn = 1.25;
      w.x = sin(b) * v;
      w.z = cos(b) * v;
      if (f.stuck > 0.45 && m.d < 4) {
        m.fright = 0;
        m.rage = 1;
        m.drive = 1.35;
        m.cool = 0;
        m.pd = 0;
        f.stuck = 0;
      }
    },
    until: m => m.d > 10 || (!!m.refuge && dist2(m.refuge, m.f.pos) < 2.2),
    end(m) {
      m.fright = min(m.fright, 0.25);
      m.breath = min(100, m.breath + 35);
      m.drive = max(m.drive, 0.5);
      m.f.voice('notice');
      Troupe.cry(m.f, 13);
    },
  },

  perch: {
    time: [6, 9],
    want(m) {
      const f = m.f;
      if (f.role === 'press' || Troupe.all.length < 2 || m.te.cunning < 0.38 || (f.mass || 1) > 1.7 || f.climbs === false || m.d > 12 || G.time < (m.perched || 0) || !Place.open()) return -1;
      m.perched = G.time + 5;
      m.steps = Place.climb(f);
      return m.steps ? 2.2 : -1;
    },
    start(m) {
      m.stepN = 0;
      m.perched = G.time + 26;
    },
    go(m) {
      const f = m.f, L = m.steps, w = f.want;
      while (m.stepN < L.length - 1 && dist2(L[m.stepN], f.pos) < 0.85) m.stepN++;
      const q = L[m.stepN], d = dist2(q, f.pos), last = m.stepN === L.length - 1;
      if (last && d < 0.5) return m.step(0, 0);
      const a = yawOf(f.pos, q), v = f.speed.run * 0.85 * smooth(1.8, 0.5, abs(wrapA(a - f.yaw))) * (last ? min(1, d) : 1);
      w.yaw = a;
      w.turn = 1.2;
      w.x = sin(a) * v;
      w.z = cos(a) * v;
      if (f.stuck > 0.7) m.pd = 0;
    },
    until: m => m.f.role === 'press' && m.stepN < 2,
  },
});

Bus.on('frame', e => (Pact.step(), Feud.frame(e.dt)));
Bus.on('respawn', () => (Habits.reset(), (Pact.on = Feud.on = null)));
