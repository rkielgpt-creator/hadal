// ───────────────────────── creature kit, part 2: minds ─────────────────────────
// Watch: what anyone could see of the player. Troupe: who presses and who waits when there are several. Mind: what this one wants now.
// Fair by construction: minds see the player late, by eye, and never know which button was pressed.

// ───────── Watch: a short memory of how the player looked, so a mind can react as late as eyes and muscle do
const Watch = {
  N: 96,
  s: [],
  k: 0,
  t: -1,
  greed: 0, // has been swinging a lot lately
  flares: 0, // has been trying to parry lately
  rolls: 0,
  idle: 0, // seconds since it last swung
  was: '',
  // what is it doing, in words a watcher would use
  read(p) {
    const s = p.state,
      c = p.clip,
      t = p.ct;
    if (p.dead) return 'dead';
    if (c && c.hit) return t < c.hit[0] ? (p.charge > 0.05 ? 'charge' : 'swing') : t <= c.hit[1] + 0.04 ? 'swing' : 'spent';
    if (c && c.iframe) return 'roll';
    if (s === 'drink' || s === 'flare') return s;
    if (s === 'hit' || s === 'stagger') return 'hurt';
    if (s === 'down') return 'down';
    if (s !== 'move') return 'busy';
    return p.sp > 4.9 ? 'run' : p.sp > 0.4 ? 'walk' : 'still';
  },
  tick() {
    if (this.t === G.time) return;
    const dt = min(0.1, max(0, G.time - this.t)),
      p = G.player;
    if (G.time < this.t) this.s.length = this.k = 0;
    this.t = G.time;
    const act = this.read(p),
      i = this.k++ % this.N,
      q = this.s[i] || (this.s[i] = {}),
      l = this.last || q;
    q.t = G.time;
    q.x = p.pos[0];
    q.y = p.pos[1];
    q.z = p.pos[2];
    q.yaw = p.yaw;
    q.vx = dt > 0 && l !== q ? damp(l.vx || 0, (q.x - l.x) / dt, 14, dt) : 0;
    q.vz = dt > 0 && l !== q ? damp(l.vz || 0, (q.z - l.z) / dt, 14, dt) : 0;
    q.act = act;
    q.hp = p.hp / p.maxHp;
    q.weary = p.st < 22; // it is bent over and heaving: anyone can see it
    this.last = q;
    Habits.tick(dt, act, this.was, q);
    const k = exp(-0.3 * dt);
    this.greed *= k;
    this.flares *= k;
    this.rolls *= k;
    this.idle += dt;
    if (act !== this.was) {
      if (act === 'swing') {
        this.greed++;
        this.idle = 0;
      }
      if (act === 'flare') this.flares++;
      if (act === 'roll') this.rolls++;
      this.was = act;
    }
  },
  // how it looked `ago` seconds back
  at(ago = 0) {
    const n = min(this.k, this.N);
    for (let j = 1; j <= n; j++) {
      const q = this.s[(this.k - j) % this.N];
      if (q.t <= G.time - ago) return q;
    }
    return this.last;
  },
  // could the player see this spot right now?
  shown(p) {
    const c = G.lastCam;
    if (!c) return true;
    return abs(wrapA(yawOf(c.pos, p) - G.cam.yaw)) < 0.85;
  },
};

// ───────── Troupe: several of anything become a scene, not a crowd. One presses (two in a big group), the rest go round, wait, or call
const Troupe = {
  all: [],
  t: -1,
  next: 0,
  gap: 0,
  last: null,
  tick() {
    if (this.t === G.time) return;
    const dt = max(0, G.time - this.t);
    this.t = G.time;
    this.gap -= dt;
    this.next -= dt;
    this.all = G.foes.filter(f => f.mind && !f.dead && !f.dormant && !f.gone && f.roused);
    Pact.step();
    if (this.next > 0) return;
    this.next = rnd(0.45, 0.8);
    const L = this.all,
      K = L.length > 3 ? 2 : 1;
    for (const f of L) {
      const m = f.mind;
      f._e =
        m.drive * 1.2 +
        m.breath / 160 -
        f.dist() * 0.08 +
        (f.role === 'press' ? 0.45 : 0) +
        (f.state === 'attack' ? 2 : 0) +
        (Watch.shown(f.pos) ? 0.25 : 0) -
        (this.last === f ? 0.5 : 0) -
        (f.armful ? 9 : 0) - // it is after something to throw: somebody else, then
        m.fright * 0.5;
    }
    L.sort((a, b) => b._e - a._e);
    L.forEach((f, i) => {
      const m = f.mind,
        r = i < K ? 'press' : m.o.caller && i === L.length - 1 ? 'call' : m.breath < 35 || m.fright > 0.7 ? 'wait' : 'flank';
      m.slot = null;
      if (r !== f.role) {
        f.role = r;
        if (!f.armful) m.pd = min(m.pd, 0.15); // think again soon
      }
    });
    this.places(L);
  },
  // Round him, as far apart as they can: whoever presses stays before him, and the others go where he cannot watch them all. Each has its own bearing from
  // him (`slot`), in the order in which they stand, so that nobody has to cross another's way. Where there is no floor at that place it waits behind the first
  places(L) {
    const p = G.player.pos, N = L.filter(f => f.role !== 'call' && f.dist() < 9 && abs(f.pos[1] - p[1]) < 1.6), n = N.length;
    if (n < 2) return;
    const a0 = yawOf(p, N[0].pos), S = N.slice(1).map(f => ({ f, e: wrapA(yawOf(p, f.pos) - a0) })).sort((a, b) => a.e - b.e),
      lo = S.filter(q => q.e < 0).reverse(), hi = S.filter(q => q.e >= 0);
    // as many on one side as on the other
    while (lo.length > hi.length + 1) hi.push(lo.pop());
    while (hi.length > lo.length + 1) lo.push(hi.pop());
    const gap = min(2.2, 6.0 / n);
    for (const [side, l] of [[-1, lo], [1, hi]])
      l.forEach((q, i) => {
        const m = q.f.mind, a = a0 + side * gap * (i + 1), r = m.ring() + q.f.r;
        m.slot = !World.dk.size || abs(World.height(p[0] + sin(a) * r, p[2] + cos(a) * r, p[1]) - p[1]) < 0.9 ? wrapA(a) : null;
      });
  },
  // may this one start a blow now?
  may(f) {
    if (G.cut || G.player.dead) return false;
    let busy = 0;
    for (const o of this.all) if (o !== f && o.state === 'attack' && !o.struck) busy++;
    const K = this.all.length > 3 ? 2 : 1;
    if (Pact.lets(f) && busy < 2) return true;
    if (busy >= K || this.gap > 0) return false;
    return f.role === 'press' || this.all.length < 2 || (f.mind.chance > 0.5 && f.dist() < 3);
  },
  began(f) {
    this.last = f;
    G.token = f;
    if (!f.roused) return;
    Pact.takes(f);
    Pact.offer(f, f.clip);
  },
  // its last blow is over: the next may begin after a breath
  struck(f) {
    f.struck = true;
    this.over = G.time;
    this.gap = max(this.gap, (this.all.length > 1 ? rnd(0.25, 0.7) : 0) / G.easy);
    if (G.token === f) G.token = null;
  },
  // which way round the player should f drift so as not to stand with the others? -1..1
  room(f) {
    const p = G.player.pos,
      a = yawOf(p, f.pos);
    let k = 0;
    for (const o of this.all)
      if (o !== f) {
        const e = wrapA(a - yawOf(p, o.pos)),
          w = 1 - sat(abs(e) / 1.75);
        k += (e < 0 ? -1 : 1) * w;
      }
    return clamp(k, -1, 1);
  },
  // one has stopped and looks at something: those near it look there too, one after another, and most of them forget it again
  hint(f, r = 7.5) {
    const at = f.mind.at;
    if (!at) return;
    for (const o of G.foes)
      if (o !== f && o.mind && !o.dead && !o.roused && !o.dormant && o.state === 'calm' && dist2(o.pos, f.pos) < r)
        G.after(0.25 + 0.1 * dist2(o.pos, f.pos) + rnd(0.5), () => {
          if (o.dead || o.roused || o.state !== 'calm') return;
          o.mind.alert = max(o.mind.alert, 0.24);
          o.mind.at = o.mind.at || at.slice();
        });
  },
  // one has seen the player: those near it hear, one after another
  cry(f, r = 10) {
    for (const o of G.foes)
      if (o !== f && o.mind && !o.dead && !o.roused && !o.dormant && !o.keeper) {
        const d = dist2(o.pos, f.pos);
        if (d < r) o.mind.heard = { t: 0.25 + d * 0.09 + rnd(0.4), p: f.pos.slice() };
      }
  },
};

// ───────── plans: what to do between blows. want(m) says how much it is wanted, go(m, dt) steers. A creature can add its own
const PLANS = {
  // walk (or run) to where the next blow works
  close: {
    time: [0.5, 1.4],
    want: m => 0.35 + sat((m.d - m.ideal()) / 2.5) * 1.2 + m.drive * 0.4,
    go(m) {
      const f = m.f,
        g = m.d - m.ideal(),
        far = m.d > 4.5 + 3 * m.te.patient;
      m.step(clamp(g * 1.4, -0.7, 1) * (far ? f.speed.run : f.speed.walk), m.weave * f.speed.side * 0.35 * sat(m.d - 1));
    },
  },
  // go round, at the distance it likes, toward the player's side or away from its friends
  circle: {
    time: [0.8, 2.2],
    want: m => 0.45 + 0.35 * m.te.patient + (m.f.role === 'flank' ? 0.6 : 0) - sat((m.d - m.ring() - 1.5) / 3),
    start(m) {
      const r = Troupe.room(m.f), e = m.off();
      m.way = e ? -sign(e) : abs(r) > 0.15 ? sign(r) : random() < 0.65 ? m.way : -m.way;
    },
    go(m) {
      const f = m.f, e = m.off();
      // on its way to its place it hurries. There it only shifts from foot to foot
      if (e) m.way = -sign(e);
      m.step(clamp((m.d - m.ring()) * 1.1, -1, 1) * f.speed.back, m.way * f.speed.side * (e === null ? 0.75 + 0.25 * f.sway.n(4, 0.4) : min(1.25, 0.12 + abs(e) * 1.5)));
    },
  },
  // stand and look. Menace, patience, or getting its breath back
  hold: {
    time: [0.5, 1.7],
    want: m => 0.2 + 0.45 * m.te.patient - 0.5 * m.rage + (m.f.role === 'wait' ? 0.6 : 0) + (m.breath < 30 ? 0.35 : 0) - (m.d < 1.2 ? 0.6 : 0),
    go(m) {
      m.step(m.d < m.o.near * 0.7 ? -m.f.speed.back * 0.6 : 0, 0);
    },
  },
  // give ground: hurt, winded, or drawing the player on
  give: {
    time: [0.45, 1.2],
    want: m => (m.d < 3 ? m.fright * 1.3 + (m.breath < 25 ? 0.5 : 0) + sat(Watch.greed / 4) * 0.5 * m.te.cunning : -1),
    go(m) {
      m.step(-m.f.speed.back * (m.fright > 0.6 ? 1.5 : 1.1), m.way * 0.3);
    },
    until: m => m.d > m.ring() + 1.4,
  },
  // step into reach and straight out again, so that the player swings at nothing
  bait: {
    time: [0.9, 1.3],
    want: m => (m.d < 3.4 && m.d > 1.2 && G.time - m.baited > 7 ? m.te.cunning * (0.5 + 0.5 * sat(Watch.idle / 3)) : -1),
    start(m) {
      m.baited = G.time;
    },
    go(m) {
      m.step(m.pt < 0.42 ? m.f.speed.walk * 1.3 : -m.f.speed.back * 1.7, m.way * 0.35);
    },
  },
};

// ───────── Mind
class Mind {
  // o: temper {bold, patient, cunning, fear 0..1, tempo ~1}, near, ring distances, eyes {range, wide}, react seconds, plans, caller
  constructor(f, o = {}) {
    this.f = f;
    this.o = { near: 1.4, ring: 2.8, eyes: { range: 13, wide: 1.35 }, react: 0.3, ...o };
    const s = f.seed || 0,
      r = k => n1(s * 3.7 + k * 19.1);
    // no two alike
    const T = (this.te = { bold: 0.5, patient: 0.5, cunning: 0.4, fear: 0.4, tempo: 1, ...(o.temper || {}) });
    ['bold', 'patient', 'cunning', 'fear'].forEach((k, i) => (T[k] = clamp(T[k] + r(i) * 0.22, 0.02, 1)));
    T.tempo *= 1 + r(5) * 0.09;
    if (!this.o.leash) this.o.leash = 26 - 9 * T.patient; // the bold follow him a long way. The patient have a place, and let him go
    this.plans = { ...PLANS, ...(o.plans || {}) };
    this.reset();
  }
  reset() {
    this.alert = 0; // 0 knows nothing .. 1 certain
    this.heard = null;
    this.breath = 100;
    this.drive = 0.25; // wants to strike
    this.fright = 0;
    this.used = {};
    this.lastMove = null;
    this.run = 0; // blows in a row
    this.plan = 'close';
    this.pt = 0;
    this.pd = 0;
    this.way = (this.f.seed || 0) % 2 < 1 ? 1 : -1;
    this.weave = 0;
    this.baited = -9;
    this.feinted = -99;
    this.cool = rnd(0.2, 0.9);
    this.next = null;
    this.nt = 0;
    this.d = 9;
    this.a = 0;
    this.chance = 0; // how good a moment this is, as far as it can tell
    this.gone = 0;
    this.see = null;
    this.lurk = null; // it lies in wait (Lurk in kit_wits.js)
    this.said = 0;
    this.itch = 0;
    this.rage = 0; // it has been hurt, or has lost somebody, and does not care any more what it costs
    this.fled = 0; // how often it has run from him
    this.since = 0; // when it began with him
    this.slot = null; // its bearing round him, when there are several (Troupe.places)
    this.dim = 0; // seconds since it could last see him, in the dark (src/game/dark.js)
    this.hunt = null; // where it is looking for him, or for what it has heard
  }
  // ── before a fight: eyes, ears, and being told. Returns how sure it is
  sense(dt) {
    const f = this.f,
      e = this.o.eyes,
      q = Watch.at(0.2);
    if (!q || G.player.dead) return (this.alert = max(0, this.alert - dt * 0.3));
    const d = off3(f.pos, G.player.pos),
      a = abs(wrapA(yawOf(f.pos, G.player.pos) - f.yaw - (f.gaze || 0))),
      front = 1 - smooth(e.wide * 0.6, e.wide, a),
      loud = q.act === 'run' || q.act === 'roll' || q.act === 'swing' ? 1 : q.act === 'walk' ? 0.35 : 0.05;
    let r = front * sat(1.15 - d / e.range) * 1.5 + loud * sat(1 - d / (e.range * 0.62)) * 1.1 + (d < 1.8 ? 2.5 : 0);
    if (Dark.vis < 1 || Dark.unseen()) r = Dark.sense(this, d, front, q.act);
    if (this.heard && (this.heard.t -= dt) < 0) {
      r += 40;
      this.at = this.heard.p;
      this.heard = null;
    }
    if (r > 0.05) this.at = [q.x, q.y, q.z];
    this.alert = clamp(this.alert + (r > 0.05 ? r : -0.16) * dt, 0, 1);
    return this.alert;
  }
  // ── in a fight. Steers f.want; returns the name of a move to begin, or null
  think(dt) {
    const f = this.f,
      p = G.player,
      q = (this.see = Watch.at(this.o.react));
    this.d = f.dist();
    this.a = f.ang();
    if (Dark.on && Dark.lost(this, dt)) return void Dark.lose(f);
    if (!this.since || this.since > G.time) this.since = G.time;
    this.rage = max(0, this.rage - 0.09 * dt);
    this.breath = min(100, this.breath + (13 + 5 * f.sway.deep) * dt);
    this.fright = max(0, this.fright - dt * (0.12 + 0.2 * this.te.bold));
    this.cool -= dt;
    this.drive = min(1.4, this.drive + dt * (0.1 + 0.32 * this.te.bold) * (0.6 + 0.4 * (this.breath / 100)));
    this.weave = f.sway.n(3, 0.55);
    this.gone = this.d > this.o.leash ? this.gone + dt : 0;
    if (this.gone > 0) return this.stays(); // as far as this, and no farther. It stands, and sees him off
    // is this a good moment? Seen late, as anyone would
    const s = q.act;
    this.chance = damp(this.chance, s === 'drink' || s === 'down' || p.held || G.time - (p.totters || -9) < 1.4 ? 1 : s === 'spent' ? 0.7 : s === 'hurt' ? 0.6 : q.weary ? 0.4 : 0, 9, dt);
    f.want.yaw = yawOf(f.pos, p.pos);
    f.want.turn = 1;
    // the blow it has in mind
    this.nt += dt;
    if (!this.next || this.nt > 2.6 || (this.chance > 0.55 && this.nt > 0.5)) {
      this.next = this.choose();
      this.nt = 0;
    }
    let n = this.next && f.moves[this.next];
    const ready = this.cool <= 0 || (this.chance > 0.55 && this.cool < 0.7);
    // It has been ready for a while, and what it had in mind does not work from here: then something that does
    this.itch = ready && n && !this.fits(n) && Troupe.may(f) ? (this.itch || 0) + dt : 0;
    if (this.itch > 0.75 + 0.9 * this.te.patient) {
      const k = this.choose(m => this.fits(m));
      this.itch = 0;
      if (k) (this.next = k), (this.nt = 0), (n = f.moves[k]);
    }
    if (n && ready && this.breath > (n.use.cost || 18) * 0.6 && this.fits(n) && this.drive > 0.3 && Troupe.may(f)) return this.next;
    // meanwhile
    this.pt += dt;
    const P = this.plans[this.plan];
    if (!P || this.pt > this.pd || (P.until && P.until(this))) this.replan();
    const Q = this.plans[this.plan];
    Q.go(this, dt);
    // whoever only waits edges round to its place meanwhile, whatever it is doing there
    const e = f.role === 'press' || Q.still ? null : this.off();
    if (e && abs(e) > 0.4 && hyp(f.want.x, f.want.z) < 0.45 * f.speed.side) {
      const a = yawOf(f.pos, p.pos), v = -sign(e) * f.speed.side * min(0.85, abs(e) * 0.7);
      f.want.x += cos(a) * v;
      f.want.z -= sin(a) * v;
    }
    return null;
  }
  replan() {
    let best = 'hold',
      b = -1e9;
    const was = this.plan, over = this.plans[was];
    if (over && over.end && this.pt > 0) over.end(this);
    for (const k in this.plans) {
      const w = this.plans[k].want(this) + rnd(0.28) - (k === was ? 0.3 : 0);
      if (w > b) {
        b = w;
        best = k;
      }
    }
    this.plan = best;
    const P = this.plans[best];
    this.pt = 0;
    this.pd = rnd(P.time[0], P.time[1]) / this.te.tempo;
    if (P.start) P.start(this);
  }
  stays() {
    const f = this.f;
    f.want.x = f.want.z = 0;
    f.want.yaw = yawOf(f.pos, G.player.pos);
    f.want.turn = 0.8;
    if (this.gone > 0.7 && !this.said) (this.said = 1), f.voice('notice');
    return null;
  }
  // how far it is from its place round him, as an angle (null: it has none)
  off() {
    return this.slot === null || this.d > 9 ? null : wrapA(this.slot - yawOf(G.player.pos, this.f.pos)) || 1e-3;
  }
  // how much it has made of his habits by now: the cunning see them soon, the dull hardly ever
  wit() {
    return (0.2 + 0.95 * this.te.cunning) * sat((G.time - this.since) / 7);
  }
  // steer: metres a second toward the player, and round it (+ is the creature's left)
  step(fore, side) {
    const f = this.f,
      a = yawOf(f.pos, G.player.pos),
      s = sin(a),
      c = cos(a);
    f.want.x = s * fore + c * side;
    f.want.z = c * fore - s * side;
    if (f.stuck > 0.3) {
      this.way = -this.way;
      f.stuck = 0;
    }
  }
  ring() {
    return this.o.ring * (0.85 + 0.35 * this.te.patient - 0.2 * this.rage) + (this.f.role === 'flank' || this.f.role === 'wait' ? 0.8 : 0);
  }
  ideal() {
    const n = this.next && this.f.moves[this.next];
    if (this.f.role === 'press' && n && this.cool < 0.6) return lerp(n.use.near, n.use.far, 0.55);
    return this.ring();
  }
  fits(n) {
    const u = n.use;
    if (n.uses && this.f.lost && this.f.lost[n.uses]) return false; // the arm it had in mind is on the floor
    return this.d >= u.near - 0.15 && this.d <= u.far && abs(this.a) < (u.arc || 0.6) && (!u.when || u.when(this));
  }
  // every blow it knows, weighed against this moment
  choose(only) {
    const f = this.f,
      q = this.see || Watch.last,
      now = G.time;
    let sum = 0;
    const L = [], H = Habits.side, wit = this.wit(), edge = Place.push(f);
    for (const k in f.moves) {
      const n = f.moves[k],
        u = n.use;
      if (!u || (n.uses && f.lost[n.uses]) || (only && !only(n, k)) || (u.when && !u.when(this))) continue;
      const h = this.used[k],
        t = u.tags || [],
        is = x => t.includes(x);
      // distance: best inside its band, still possible a step or two outside
      let s = (u.w || 1) * (0.15 + 0.85 * sat(1 - max(u.near - this.d, this.d - u.far, 0) / 2.2));
      if (this.breath < (u.cost || 18)) s *= 0.25;
      if (h) s *= clamp((now - h.t) / (u.cool || 7), 0.12, 1) * clamp((1 + 0.3 * h.good) / (1 + 0.35 * h.bad), 0.45, 1.7);
      if (k === this.lastMove) s *= 0.45;
      if (is('punish')) s *= 1 + 1.8 * this.chance;
      if (is('chase')) s *= q && (q.act === 'run' || this.d > 4) ? 2 : 0.8;
      if (is('patient')) s *= 1 + sat(Watch.flares / 2) * 1.3 + sat(Watch.idle / 6) * 0.6; // slow or doubtful blows for those who parry or hide
      if (is('answer')) s *= 0.7 + sat(Watch.greed / 3) * 1.6; // for those who swing too much
      if (is('escape')) s *= 0.4 + this.fright * 2.4 + (this.breath < 40 ? 0.5 : 0);
      if (is('opener')) s *= this.lastMove ? 0.5 : 2.2;
      if (is('group')) s *= Troupe.all.length > 1 ? 1.5 : 0.05;
      if (is('finish')) s *= q && q.hp < 0.35 ? 1.7 : 0.8;
      if (is('behind')) s *= abs(this.a) > 1.2 ? 3 : 0.05;
      // what he does again and again (Habits), where he stands (Place), and what he has seen of them already (Shown)
      if (is('left')) s *= max(0.35, 1 + 1.1 * H * wit);
      if (is('right')) s *= max(0.35, 1 - 1.1 * H * wit);
      if (is('catch')) s *= 0.75 + 1.5 * wit * sat(Habits.rolls / 3); // the second half of it waits for him where his roll ends
      if (is('deny')) s *= (q && q.act === 'drink' ? 2.6 : 0.8) + wit * sat(Habits.sips) * sat(1.4 - abs(this.d + f.r - Habits.sipD) / 2);
      if (is('stop')) s *= 0.7 + 1.3 * wit * sat((Habits.chain - 1.4) / 2) + 0.5 * wit * sat(Habits.quick / 2); // cuts short whoever strikes on and on
      if (is('edge')) s *= 1 + 3 * edge;
      if (is('quake')) s *= Place.frail() && f.mass > 1.2 ? 2.4 : 1;
      if (is('follows')) s *= Pact.lets(f) || (Pact.on && Pact.on.by !== f) ? 4 : is('only') ? 0 : 0.9;
      if (n.pact !== undefined) s *= Pact.with(f) && !Pact.on && now > Pact.rest ? 1.7 : n.pactOnly ? 0 : 0.8;
      if (u.score) s *= u.score(this);
      s = max(0, s) * Shown.fresh(f, k);
      s *= s; // mostly the best, sometimes the second best
      if (s > 0) L.push([k, s]);
      sum += s;
    }
    let r = random() * sum;
    for (const [k, s] of L) if ((r -= s) <= 0) return k;
    return L.length ? L[L.length - 1][0] : null;
  }
  // after a blow: go on into another? n.next is {name: weight}
  follow(name) {
    const f = this.f,
      n = f.moves[name],
      N = n && n.next;
    if (!N || this.run >= (f.maxRun || 3) || this.breath < 22) return null;
    let stop = 0.5 + 0.5 * this.te.patient + 0.35 * this.run - 0.5 * this.chance - (f.landed ? 0.35 : 0),
      sum = max(0.05, stop);
    const L = [];
    for (const k in N) {
      const m = f.moves[k];
      if (!m || (m.uses && f.lost[m.uses])) continue;
      const u = m.use || {};
      let s = N[k] * sat(1.2 - max((u.near || 0) - this.d, this.d - (u.far || 3), 0));
      if (abs(this.a) > (u.arc || 0.6) + 0.5) s *= 0.2;
      L.push([k, s]);
      sum += s;
    }
    let r = random() * sum;
    for (const [k, s] of L) if ((r -= s) <= 0) return k;
    return null;
  }
  // is this one only for show? Cunning ones do it to those who roll or parry before there is anything to roll from
  feints(n) {
    if (G.time - (this.feinted || -99) < 7 || this.breath < 35) return false;
    return random() < this.te.cunning * (0.14 + 0.5 * sat((Watch.flares + Watch.rolls) / 3) + 0.12 * sat(Watch.idle / 5));
  }
  // table: {move: weight, '': weight of simply stepping out of it}
  turnInto(table) {
    const f = this.f;
    let sum = 0;
    const L = [];
    for (const k in table) {
      const n = f.moves[k];
      if (k && (!n || (n.uses && f.lost[n.uses]))) continue;
      const u = (n && n.use) || {},
        s = table[k] * (k ? sat(1.3 - max((u.near || 0) - this.d, this.d - (u.far || 3), 0)) : 1);
      L.push([k, s]);
      sum += s;
    }
    let r = random() * sum;
    for (const [k, s] of L) if ((r -= s) <= 0) return k;
    return '';
  }
  // how it plays this blow this time: winds up slower or quicker, sometimes holds at the top. The blow itself always falls at the same speed, so it can be learnt
  timing(n) {
    const T = this.te,
      nerve = sat(Watch.flares / 2) * 0.5 + T.cunning * 0.35,
      hold = n.hold === undefined ? 0.4 : n.hold;
    return {
      wind: (rnd(0.9, 1.16) * (1 + 0.12 * this.fright)) / T.tempo,
      hold: random() < nerve ? rnd(0.3, 1) * hold : random() < 0.35 ? rnd(0.06) : 0,
      rec: rnd(0.92, 1.12) * (1 + 0.35 * sat(1 - this.breath / 45)),
    };
  }
  began(name) {
    const n = this.f.moves[name],
      h = this.used[name] || (this.used[name] = { t: 0, n: 0, good: 0, bad: 0 });
    h.t = G.time;
    h.n++;
    if (this.f.roused) Shown.note(this.f, name);
    this.run = this.lastMove && this.linked ? this.run + 1 : 1;
    this.lastMove = name;
    this.breath = max(0, this.breath - ((n.use && n.use.cost) || 18));
    this.drive = max(0, this.drive - 0.5);
    this.next = null;
  }
  ended() {
    const T = this.te;
    this.linked = false;
    this.run = 0;
    this.cool = (rnd(0.45, 1.5) * (1.45 - 0.7 * T.bold) * (1 - 0.4 * this.rage) * (this.f.slow || 1)) / (T.tempo * lerp(0.8, 1, G.easy));
    this.pd = 0;
  }
  // things that happen to it
  tell(what, k = 1) {
    const h = this.lastMove && this.used[this.lastMove];
    if (what === 'landed') {
      if (h) h.good++;
      this.drive += 0.35;
      this.fright *= 0.6;
    } else if (what === 'missed') {
      if (h) h.bad++;
    } else if (what === 'parried') {
      if (h) h.bad += 2;
      this.fright = min(1, this.fright + 0.45 * this.te.fear + 0.1);
    } else if (what === 'hurt') {
      this.fright = min(1, this.fright + k * (0.35 + this.te.fear));
      if (this.te.bold > this.te.fear + 0.1) this.rage = min(1, this.rage + k * 1.9 * this.te.bold);
      this.drive += k * (0.6 + this.te.bold);
      this.pd = min(this.pd, this.pt + 0.1);
    } else if (what === 'friend') {
      this.fright = min(1, this.fright + 0.5 * this.te.fear);
      if (this.te.bold > this.te.fear) this.rage = min(1, this.rage + 0.7 * this.te.bold);
      this.drive += 0.3 * this.te.bold;
    }
  }
}
