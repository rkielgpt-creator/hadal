// ───────────────────────── the Chapel of Ease ─────────────────────────
// A chapel of ease is one that is built for those who live too far from the parish church. When the water came the parish went underneath and took it on their shoulders, and
// others stood on the shoulders of those, and so they kept it dry. The Clerk knocked for them to stop, and to go on. They are still waiting for him to say that they may set it down.
//   on the ground   four towers of three people. Two of them broken, and it comes down
//   the porch       a floor like any other, though it walks: up its ladders, on the end of an anchor, off a gallery that it goes by
//   the Clerk       knocks: one, stop; two, go on. While he is there they listen to nobody else
//   the door        whoever knocks there three times when he is silent has said the word that they were waiting for
const CHA_FEET = [[1.22, 2.1], [-1.22, 2.1], [1.22, -2.25], [-1.22, -2.25]],
  CHA_DECK = 4.3,
  CHA_SILL = 4.05,
  CHA_W = 1.72,
  CHA_PORCH = [0.93, 3.2], // from the door to the edge
  CHA_T0 = 14,
  CHA_N = 35,
  CHA_AT = [0, 13, 24],
  // each person: how much of the height is theirs, from hips to top; hips, knees, ankles, shoulders, elbows, wrists of the left side
  CHA_LV = [1.33, 1.25, 1.465],
  CHA_TR = [0.42, 0.41, 0.66],
  CHA_BODY = [
    { base: 0, pel: [0, 0.91, -0.03], ch: [0, 1.13, -0.03], he: [0, 1.36, 0.02], hip: [0.1, 0.87, -0.02], kn: [0.13, 0.48, 0.07], an: [0.14, 0.085, -0.02], sh: [0.195, 1.285, -0.02], el: [0.37, 1.33, 0.13], wr: [0.235, 1.545, 0.09], top: 1.33 },
    { base: 1.33, pel: [0, 2.17, -0.01], ch: [0, 2.39, -0.02], he: [0, 2.61, 0.03], hip: [0.09, 2.13, 0], kn: [0.13, 1.76, 0.1], an: [0.155, 1.405, -0.02], sh: [0.18, 2.535, -0.02], el: [0.35, 2.58, 0.12], wr: [0.225, 2.79, 0.085], top: 2.575 },
    { base: 2.575, pel: [0, 3.39, -0.01], ch: [0, 3.59, -0.02], he: [0, 3.79, 0.05], hip: [0.085, 3.35, 0], kn: [0.12, 2.99, 0.1], an: [0.145, 2.65, -0.02], sh: [0.17, 3.725, -0.02], el: [0.36, 3.79, 0.06], wr: [0.29, 4.0, 0], top: 4.05 },
  ],
  CHA_PLANS = { keep: { time: [1, 2], want: () => 3, go: m => m.f.stand_() } };
for (const k of ['close', 'circle', 'hold', 'give', 'bait']) CHA_PLANS[k] = { time: [1, 2], want: () => -9, go: m => m.f.stand_() };
for (const b of CHA_BODY) {
  const M = (a, c) => [vsub(c, a), 0];
  // left and right: [upper bone's way, its length, lower bone's way, its length]
  b.leg = [1, -1].map(s => { const f = p => [p[0] * s, p[1], p[2]], u = vsub(f(b.kn), f(b.hip)), l = vsub(f(b.an), f(b.kn)); return { at: vsub(f(b.hip), b.pel), u, lu: vlen(u), l, ll: vlen(l), end: vsub(f(b.an), b.pel) }; });
  b.arm = [1, -1].map(s => { const f = p => [p[0] * s, p[1], p[2]], u = vsub(f(b.el), f(b.sh)), l = vsub(f(b.wr), f(b.el)); return { at: vsub(f(b.sh), b.ch), u, lu: vlen(u), l, ll: vlen(l) }; });
  void M;
}

class Chapel extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'chapel',
      hp: 420,
      stanceMax: 150,
      mass: 14,
      flinch: 99,
      r: 0,
      heft: 1,
      ripR: 1.6,
      coup: { by: 'ripoD', far: 1.05, near: 0.45, still: 1, eye: 4.6 },
      stagger: 4.4,
      noticeT: 2.6,
      speed: { walk: 1.0, run: 3.2, side: 0.8, back: 1, accel: 2.4, turn: 0.2 },
      mind: { near: 3, ring: 6, react: 0.3, leash: 60, eyes: { range: 19, wide: 3.1, dark: 0.3 }, temper: { bold: 0.6, patient: 0.6, cunning: 0.3, fear: 0, tempo: 0.95 }, plans: CHA_PLANS },
      ...o,
      mesh: 'chapelFolk',
      bones: 'chapelRig',
      dials: CHA,
      stance: CHA_ON,
      ease: CHA_EASE,
      moves: CHA_MOVES,
      // they march, all of them, left, right
      feet: { homes: CHA_FEET.flatMap(([x, z]) => [[x + 0.14, z], [x - 0.14, z]]), phase: [0, 0.5, 0, 0.5, 0, 0.5, 0, 0.5], stride: s => 0.62 + 0.42 * s, lift: [0.09, 0.2], reach: 0.16, twist: 0.5, quick: 0.3, toe: 0, turn: [0, 0, 0, 0, 0, 0, 0, 0], max: 0.7, free: 4, run: [9, 10] },
      loose: { sink: [8, 0.6], all: [8, 0.55], lift: [15, 0.6], reach: [13, 0.55], roll: [6, 0.42], pitch: [6, 0.5], y: [9, 0.5], shift: [8, 0.5], lean: [11, 0.5], staff: [14, 0.55], knock: [26, 0.8], out: [22, 0.7], palm: [10, 0.6], bag: [15, 0.7], bell: [6, 1], faces: [5, 1], lit: [6, 1] },
    });
    const K = this.sk, w = 0.92 + 0.16 * abs(n1(this.seed + 3)), v = floor(abs(n1(this.seed * 1.3 + 2)) * 7) % 3;
    this.act.rim = 0.16;
    this.house = { mesh: assets.chapelHouse, skin: 1, row, em: 1, rim: 0.08 };
    this.act.tint = [w, w, w];
    // three of them went out that night: one was whitewashed, one tarred against the weather, one painted the green of the boats
    this.house.tint = vmul([[1, 1, 1], [0.62, 0.56, 0.52], [0.74, 0.95, 0.82]][v], w);
    this.acts = [this.act, this.house];
    this.floats = true; // it stands where it stands
    this.lies = 5;
    this.pick = 0;
    this.hand = 1;
    this.out_ = [0, 0, 0, 0]; // towers that are gone
    this.fell_ = [0, 0, 0, 0];
    this.clerkHp = this.clerkMax = 84;
    this.mute = false;
    this.slump = 0;
    this.still = false; // set down
    this.knocks = 0;
    this.knockT = 0;
    this.purse = 0;
    this.fires = [];
    this.jars = [];
    this.bellA = this.bellV = 0;
    this.doorK = 0;
    this.lit = 1;
    this.hymn = 1; // how loud they sing
    this.look = [0, 0];
    this.gone4 = [];
    this.lane = this.way_(o.lane);
    this.goal = this.lane.length - 1;
    this.waitT = 0;
    this.yaw = this.want.yaw = this.lane.length > 1 ? yawOf(this.lane[0], this.lane[1]) : this.yaw;
    this.deck_ = { mat: 'wood', chapel: this, out: [] };
    this.plate = { e: new Array(16).fill(0), g: [0, 0, 0], t: 0.24, b: [0, 0, 0, 0], lo: 0, hi: 0, d: this.deck_ };
    this.walls_ = [
      { a: [-CHA_W, 1.0], b: [CHA_W, 1.0], h: 2.4, r: 0.1, wall: true },
      { a: [-1.66, 1.0], b: [-1.66, 1.45], h: 0.9, r: 0.05 }, { a: [1.66, 1.0], b: [1.66, 1.45], h: 0.9, r: 0.05 },
      { a: [-1.66, 2.19], b: [-1.66, 3.08], h: 0.9, r: 0.05 }, { a: [1.66, 2.19], b: [1.66, 3.08], h: 0.9, r: 0.05 },
      { a: [-1.66, 3.08], b: [1.66, 3.08], h: 0.95, r: 0.05 },
      { a: [-0.46, 2.52], b: [0.46, 2.52], h: 1.2, r: 0.12, wall: true }, { a: [-0.46, 2.52], b: [-0.46, 3.1], h: 1.2, r: 0.1, wall: true }, { a: [0.46, 2.52], b: [0.46, 3.1], h: 1.2, r: 0.1, wall: true },
    ].map(q => ({ ...q, x0: 0, z0: 0, x1: 0, z1: 0, y0: 0, y1: 0, d: this.deck_, firm: true }));
    this.ladders_ = [1, -1].map(s => ({ s, x: 0, z: 0, y0: 0, y1: 0, yaw: 0, run: 0.03, in: 0.46, kind: 'rope', open: true, D: this.deck_, id: 'chapel', n: { flags: {} } }));
    Climbs.ladders.push(...this.ladders_);
    void K;
    this.stand();
  }
  // ───── where it goes: to and fro along a lane, if it was given one, or the longest level way there is from here
  way_(lane) {
    const h = this.home, o = [h.x, h.y, h.z];
    if (lane && lane.length > 1) return lane.map(p => [p[0], World.height(p[0], p[1], h.y + 2), p[1]]);
    let best = null;
    for (let i = 0; i < 8; i++) {
      const s = sin((i * PI) / 8), c = cos((i * PI) / 8), ends = [0, 0];
      for (const d of [0, 1]) for (let r = 1.5; r <= 16; r += 1.5) {
        const k = d ? -1 : 1, ok = [-2.3, 0, 2.3].every(q => {
          const x = o[0] + s * r * k + c * q, z = o[2] + c * r * k - s * q, g = World.height(x, z, o[1] + 0.6), a = [o[0] + s * (r - 1.5) * k + c * q, o[1] + 1.2, o[2] + c * (r - 1.5) * k - s * q];
          return abs(g - o[1]) < 0.7 && !World.gulf(x, z, World.land(x, z)) && World.through(a, [x, o[1] + 1.2, z]) >= 1 && World.through([a[0], a[1] + 5, a[2]], [x, o[1] + 6.2, z]) >= 1;
        });
        if (!ok) break;
        ends[d] = r;
      }
      if (!best || ends[0] + ends[1] > best.l) best = { l: ends[0] + ends[1], s, c, ends };
    }
    const [a, b] = best.ends.map(r => max(0, r - 3.4));
    if (a + b < 3) return [o];
    return [[o[0] - best.s * b, o[1], o[2] - best.c * b], [o[0] + best.s * a, o[1], o[2] + best.c * a]];
  }
  reset() {
    super.reset();
    this.out_ = [0, 0, 0, 0];
    this.fell_ = [0, 0, 0, 0];
    this.clerkHp = this.clerkMax;
    this.mute = this.still = false;
    this.slump = this.knocks = this.doorK = 0;
    this.sk.without.length = 0;
    this.fires.length = this.jars.length = 0;
    this.purse = 0;
  }
  dispose() {
    this.clearDeck();
    for (const L of this.ladders_) listDrop(Climbs.ladders, L);
    super.dispose();
  }
  clearDeck() {
    if (!this.filed) return;
    this.filed = null;
    World.unfile(this.plate, 'plates');
    for (const w of this.walls_) World.unfile(w, 'walls');
  }
  update(dt) {
    // it cannot very well hide
    if (this.dormant) {
      this.dormant = false;
      this.act.hide = false;
      if (this.state === 'idle') this.set('calm');
    }
    super.update(dt);
    this.house.hide = this.act.hide;
    this.house.dis = this.act.dis;
    if (this.gone) this.clearDeck();
  }
  step(i, f, k) {
    // twelve of them, and what they carry
    const m = this.state === 'attack' && this.clip;
    if (i % 2 === 0) Snd.play('chapelTread', { p: f.p, v: 0.35 + 0.25 * k + (m && m.treads ? 0.4 : 0), r: rnd(0.94, 1.06) });
    if (f.p[1] < -0.01) FX.splash([f.p[0], 0, f.p[2]], 0.2, 3);
    if (!m || !m.treads || this.ct < m.treads[0] || this.ct > m.treads[1]) return;
    FX.dust(f.p, 3, 0.3);
    G.shake(0.06);
    if (!this.trod) {
      const p = G.player;
      if (dist2(f.p, p.pos) < 0.85 && abs(f.p[1] - p.pos[1]) < 1.4) {
        const r = p.takeHit({ dmg: m.dmg * (this.might || 1), kind: 'heavy', foe: this, parry: false, from: f.p });
        if (r === 'hit') (this.trod = 0.9), this.mind.tell('landed');
      }
    }
  }
  // ───── who is where
  get aboard() {
    const p = G.player;
    return !!this.filed && !p.climb && World.deck(p.pos[0], p.pos[2], p.pos[1]) === this.deck_;
  }
  local(q) {
    const x = q[0] - this.pos[0], z = q[2] - this.pos[2], s = sin(this.yaw), c = cos(this.yaw);
    return [x * c - z * s, z * c + x * s];
  }
  ahead() {
    const [x, z] = this.local(G.player.pos);
    return abs(x) < 2.6 && abs(z) > 3;
  }
  beside_() {
    const [x, z] = this.local(G.player.pos);
    return abs(x) > 1.3 && abs(z) < 3.4;
  }
  close_() {
    return this.aboard;
  }
  nearest(q = G.player.pos) {
    let k = 0, d = 1e9;
    CHA_FEET.forEach((f, i) => {
      const a = this.foot(i), l = dist2(a, q);
      if (!this.out_[i] && l < d) (d = l), (k = i);
    });
    return k;
  }
  foot(i) {
    const a = this.steps.f[i * 2].p, b = this.steps.f[i * 2 + 1].p;
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  }
  get left() {
    return 4 - this.out_.reduce((a, b) => a + b, 0);
  }
  stand_() {
    this.want.x = this.want.z = 0;
  }
  perform(name, o) {
    const m = this.moves[name], [x, z] = this.local(G.player.pos);
    if (m && /stamp|reach|bear/.test(name) && name !== 'bear') this.pick = this.nearest();
    this.hand = name === 'stamp' || name === 'reach' || name === 'bear' ? sign(CHA_FEET[this.pick][0]) : x > 0 ? 1 : -1;
    if (name === 'lurch') this.hand = random() < 0.5 ? 1 : -1;
    this.along_ = z > 0 ? 1 : -1;
    this.trod = 0;
    this.bagHit = false;
    super.perform(name, o);
  }
  calm(dt) {
    const w = this.want, L = this.lane, v = 0.95;
    w.turn = 0;
    w.x = w.z = 0;
    if (L.length < 2 || this.mute) return;
    const T = L[this.goal], d = dist2(this.pos, T);
    if (this.waitT > 0) {
      // One: stop. They stand and breathe. Two: go on
      if ((this.waitT -= dt) <= 0) {
        this.goal = this.goal ? 0 : L.length - 1;
        this.raps(2);
      }
      return;
    }
    if (d < 0.5) {
      this.waitT = rnd(5, 9);
      return void this.raps(1);
    }
    // the next place on the way there
    let k = 0, b = 1e9;
    L.forEach((q, i) => { const e = dist2(q, this.pos); if (e < b) (b = e), (k = i); });
    const n = L[clamp(b < 1.5 ? k + sign(this.goal - k) : k, 0, L.length - 1)], a = yawOf(this.pos, n);
    w.x = sin(a) * v;
    w.z = cos(a) * v;
    // they go backwards as well as forwards: nobody down there can see where they are going
    const back = abs(wrapA(a - this.yaw)) > PI / 2;
    w.yaw = back ? a + PI : a;
    w.turn = 0.6;
  }
  raps(n) {
    for (let i = 0; i < n; i++) G.after(0.05 + i * 0.42, () => !this.gone && !this.mute && this.rap());
  }
  rap() {
    this.rapT = 0.34;
    Snd.play('chapelKnock', { p: this.staffFoot(), v: 1, r: rnd(0.97, 1.03) });
  }
  staffFoot() {
    return this.sk.attach(1, [-0.3, CHA_DECK, 3.29]);
  }
  comesDown() {
    return false;
  }
  // it is wherever he is, above and below
  reaches() {
    return true;
  }
  fight(dt) {
    const p = G.player, m = this.mind;
    this.want.turn = 0;
    if (p.dead || G.cut || this.still) return void this.stand_();
    if (this.hushT > 0) return void ((this.hushT -= dt), this.stand_());
    const n = m.think(dt);
    // while nobody is under it, it goes on along its way towards him, or away
    const L = this.lane, up = this.aboard;
    this.stand_();
    if (!this.mute && L.length > 1 && !n) {
      const [x, z] = this.local(p.pos), far = abs(z) > 5.5, dir = up ? (this.goal ? 1 : -1) : far ? sign(z) : 0;
      if (dir) this.march(dir, up ? 0.9 : 1.1);
      void x;
    }
    if (n) this.perform(n);
    else if (m.gone > 6 && !up) {
      this.roused = false;
      m.reset();
      this.set('calm');
    }
  }
  // forward or back by v, if the lane has not come to its end there
  march(dir, v) {
    const s = sin(this.yaw) * dir, c = cos(this.yaw) * dir, L = this.lane;
    let room = false;
    for (const q of L) if ((q[0] - this.pos[0]) * s + (q[2] - this.pos[2]) * c > 0.6) room = true;
    if (!room) return false;
    this.want.x = s * v;
    this.want.z = c * v;
    return true;
  }
  // ───── how it goes
  travel(dt) {
    if (dt <= 0) return;
    const w = this.want, v = this.v, m = this.clip, t = this.ct, A = this.state === 'attack';
    if (A && m.treads && t > m.treads[0] && t < m.treads[1]) this.march(this.along_, m.treads[2]);
    if (A && m.sways && t > m.sways[0] && t < m.sways[1]) {
      const s = this.hand * 5.4;
      w.x = cos(this.yaw) * s;
      w.z = -sin(this.yaw) * s;
      v[0] = damp(v[0], w.x, 9, dt);
      v[1] = damp(v[1], w.z, 9, dt);
    }
    if (this.dead || this.state === 'open' || this.still) w.x = w.z = 0;
    const ax = w.x - v[0], az = w.z - v[1], l = hyp(ax, az), k = l > 1e-5 ? min(1, (this.speed.accel * dt) / l) : 0, e = wrapA(w.yaw - this.yaw);
    v[0] += ax * k;
    v[1] += az * k;
    this.w = damp(this.w, clamp(e, -0.16, 0.16) * w.turn, 2, dt);
    this.yaw += this.w * dt;
    this.push[0] = this.push[1] = 0;
    const x = this.pos[0] + v[0] * dt, z = this.pos[2] + v[1] * dt, g = World.height(x, z, this.pos[1] + 0.6);
    this.pos[0] = x;
    this.pos[2] = z;
    this.pos[1] = damp(this.pos[1], g, 5, dt);
    this.trod = max(0, (this.trod || 0) - dt);
    this.fend(dt);
  }
  // nobody goes through people
  fend(dt) {
    const p = G.player;
    if (p.held || p.climb || p.dead || this.dead) return;
    const m = this.state === 'attack' && this.clip, sway = m && m.sways && this.ct > m.sways[0] && this.ct < m.sways[1] + 0.05;
    for (let i = 0; i < 4; i++) {
      if (this.out_[i]) continue;
      const a = this.foot(i), dx = p.pos[0] - a[0], dz = p.pos[2] - a[2], d = hyp(dx, dz), r = sway ? 0.95 : 0.62;
      if (abs(p.pos[1] - a[1]) > 1.6 || d > r || d < 1e-4) continue;
      if (sway && !this.trod) {
        if (p.takeHit({ dmg: m.dmg * (this.might || 1), kind: 'heavy', foe: this, parry: false, from: a }) === 'hit') (this.trod = 1), this.mind.tell('landed');
      }
      const k = min(0.62 - min(d, 0.62), 5 * dt), [x, z] = World.collide(p.pos[0] + (dx / d) * k, p.pos[2] + (dz / d) * k, p.r, G.zMin, G.zMax, p.pos[1], 0, 1.75);
      p.pos[0] = x;
      p.pos[2] = z;
    }
  }
  // ───── what happens in its moves
  over(P, dt) {
    const m = this.clip, t = this.ct, p = G.player;
    if (!m) return;
    if (m.knocks) m.knocks.forEach((c, i) => this.at(c, 'k' + i, () => !this.mute && (Snd.play('chapelKnock', { p: this.staffFoot(), v: 1.2, r: rnd(0.97, 1.03) }), FX.dust(this.staffFoot(), 2, 0.15))));
    if (m.hushes) this.at(0.52, 'hush', () => (this.hymn = 0));
    if (this.state !== 'attack') return;
    if (m.stamps) this.at(m.stamps, 'stamp', () => this.stampAt(m));
    if (m.bows) this.at(m.bows, 'bow', () => this.bowAt(m));
    if (m.takes && t > m.hit[0][0] && t < m.hit[0][1]) this.takesHold(m);
    if (m.throws) m.throws.forEach((c, i) => this.at(c, 'thr' + i, () => this.lob()));
    if (m.tolls) m.tolls.forEach((c, i) => this.at(c, 'toll' + i, () => this.tollAt(m, i)));
    if (m.collects && t > m.hit[0][0] && t < m.hit[0][1]) this.collectAt(m);
    if (m.tips && this.aboard && t > m.tips[0] && t < m.tips[1]) this.slide(dt);
    if (m.jolts) this.at(m.jolts, 'jolt', () => this.joltAt(m));
    if (m.amens) this.at(m.amens, 'amen', () => this.amenAt(m));
    if (m.name === 'bear' && this.holding)
      [0.7, 1.4, 2.1, 2.8].forEach((c, i) =>
        this.at(c, 'weight' + i, () => {
          Snd.play('chapelCreak', { p: p.pos, v: 0.9, r: rnd(0.9, 1.1) });
          if (this.holding) p.takeHit({ dmg: 3.5 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
        }),
      );
  }
  hits(p, r, h, up = 2.2) {
    const q = G.player;
    if (dist2(p, q.pos) > r + q.r || abs(p[1] - q.pos[1]) > up) return 'none';
    const o = q.takeHit({ kind: 'heavy', foe: this, parry: false, from: p, ...h, dmg: h.dmg * (this.might || 1) });
    if (o === 'hit') this.mind.tell('landed');
    return o;
  }
  stampAt(m) {
    const i = this.pick, a = this.foot(i), p = G.player.pos, d = dist2(a, p), k = min(0.75, d) / (d || 1), q = [a[0] + (p[0] - a[0]) * k, 0, a[2] + (p[2] - a[2]) * k];
    q[1] = World.height(q[0], q[2], a[1] + 0.6);
    for (const j of [0, 1]) (this.steps.f[i * 2 + j].p[0] += q[0] - a[0]), (this.steps.f[i * 2 + j].p[2] += q[2] - a[2]);
    Impact.land(q, 3.4, { snd: 'chapelStamp' });
    FX.dust(q, 14, 0.8);
    G.shake(0.4);
    this.hits(q, 1.2, { dmg: m.dmg });
    this.shock(q, { speed: 5.5, max: 3.6, dmg: m.dmg * 0.35, kind: 'light', w: 1 });
  }
  bowAt(m) {
    const q = this.sk.attach(1, [0, CHA_DECK, 4.1]);
    q[1] = World.height(q[0], q[2], this.pos[1] + 0.6);
    Impact.land(q, 6, { snd: 'chapelCrash' });
    FX.dust(q, 26, 1.6);
    G.shake(0.6);
    this.ring_(0.8);
    const [x, z] = this.local(G.player.pos);
    if (abs(x) < 2.1 && z > 2.7 && z < 5.6 && abs(G.player.pos[1] - q[1]) < 1.8) this.hits(G.player.pos.slice(), 1, { dmg: m.dmg, kind: 'slam' });
  }
  takesHold(m) {
    const p = G.player, a = this.foot(this.pick), d = dist2(a, p.pos);
    if (this.grabbed === this.ev || d > 1.95 || abs(p.pos[1] - a[1]) > 1.5 || p.held) return;
    const r = p.takeHit({ dmg: m.dmg * (this.might || 1), kind: 'light', foe: this, parry: true, from: a });
    if (r === 'none' || r === 'dodge') return;
    this.grabbed = this.ev;
    if (r !== 'hit' || p.dead) return;
    this.mind.tell('landed');
    this.perform('bear', { sure: true, hold: 0, wind: 1, rec: 1 });
    const u = d > 0.1 ? [(p.pos[0] - a[0]) / d, (p.pos[2] - a[2]) / d] : [0, 1];
    Snd.play('chapelGrasp', { p: p.pos, v: 1 });
    // one more, under the sill beside them. It is very heavy, and they are singing
    this.hymn = 1.5;
    this.grips({
      at: () => { const b = this.foot(this.pick); return [b[0] + u[0] * 0.5, b[1] + 1.22 - 0.3 * smooth(0.2, 2.6, this.ct), b[2] + u[1] * 0.5]; },
      yaw: () => atan2(u[0], u[1]) + PI, dur: 3.2, need: 9,
      onFree: broke => { if (broke && !this.dead) (this.stance += 40), this.stance >= this.stanceMax ? this.breakOpen(this.stagger) : (this.mind.ended(), this.ready(9), Snd.play('chapelCreak', { p: this.pos, v: 1.2 })); },
    });
  }
  // two bottles, and there is a wick in each
  lob() {
    const p = G.player, [x, z] = this.local(p.pos), s = x > 0 ? 1 : -1, a = this.sk.attach(1, [s * 1.6, CHA_DECK + 1.2, clamp(z, -2.3, 0.2)]), k = rnd(0.2, 0.5), b = [p.pos[0] + (p.v ? p.v[0] : 0) * k, p.pos[1], p.pos[2] + (p.v ? p.v[1] : 0) * k], T = clamp(dist2(a, b) / 8.5, 0.55, 1.3);
    Snd.play('chapelOil', { p: a, v: 0.8 });
    this.jars.push({ p: a, v: [(b[0] - a[0]) / T, (b[1] - a[1]) / T + 4.9 * T, (b[2] - a[2]) / T], t: 0, r: rnd(6) });
  }
  burning(dt) {
    const p = G.player;
    for (const j of this.jars) {
      j.t += dt;
      j.v[1] -= 9.8 * dt;
      for (const c of [0, 1, 2]) j.p[c] += j.v[c] * dt;
      FX.glows.push({ p: j.p, s: 0.15, c: [1.2, 0.45, 0.1], t: 4, sd: j.r }, { p: j.p, s: 0.16, c: [1.5, 0.8, 0.3] });
      const g = World.height(j.p[0], j.p[2], j.p[1] + 0.3);
      if (j.p[1] > g + 0.05 && j.t < 3) continue;
      j.done = true;
      const q = [j.p[0], g, j.p[2]];
      Snd.play('chapelFlames', { p: q, v: 1 });
      for (let i = 0; i < 8 * FX.q; i++) Debris.chip('shard', vadd(q, [0, 0.1, 0]), [rnd(-2.4, 2.4), rnd(1, 3), rnd(-2.4, 2.4)], [0.2, 0.32, 0.2], 0, 0.06, rnd(0.5, 1.1), 3, 'glass');
      G.light(vadd(q, [0, 0.6, 0]), [9, 4, 1], 8, 0.3);
      this.fires.push({ p: q, t: 0, w: 0.1 });
    }
    this.jars = this.jars.filter(j => !j.done);
    for (const f of this.fires) {
      f.t += dt;
      f.w -= dt;
      const k = smooth(0, 0.25, f.t) * (1 - smooth(4, 5, f.t));
      for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.28 * sqrt(i) * 1.35; FX.glows.push({ p: [f.p[0] + sin(a) * r, f.p[1] + 0.12, f.p[2] + cos(a) * r], s: (0.34 - 0.024 * i) * k, c: [1.1 * k, 0.4 * k, 0.08 * k], t: 4, sd: i * 3.1 + f.p[0] }); }
      if (random() < dt * 14 * FX.q) FX.add({ p: vadd(f.p, [rnd(-0.7, 0.7), 0.4, rnd(-0.7, 0.7)]), v: [0, rnd(0.6, 1.4), 0], t: 1, s: 0.1, s1: rnd(0.4, 0.8), c: [0.06, 0.055, 0.05], a: 0.3, l: rnd(1, 2), d: 0.6 });
      if (f.t < 4.4 && f.w <= 0 && dist2(f.p, p.pos) < 1.1 && abs(f.p[1] - p.pos[1]) < 1) {
        f.w = 0.55;
        p.takeHit({ dmg: 7 * (this.might || 1), kind: 'light', foe: this, parry: false, from: f.p });
      }
      if (f.t < 4.8) Snd.run(f, 'chapelBurns', f.p, 0.7 * k, 1);
    }
    if (this.fires.length && this.fires[0].t > 5) this.fires.shift();
  }
  ring_(k) {
    this.bellV += 5.2 * k * (random() < 0.5 ? 1 : -1);
    Snd.play('chapelBell', { p: this.sk.P[2], v: 1.2 * k, r: 1 });
  }
  tollAt(m, i) {
    this.ring_(1);
    this.bellV = (i % 2 ? -1 : 1) * 7.5;
    G.shake(0.2);
    Troupe.cry(this, 26);
    if (this.aboard) return;
    this.shock([this.pos[0], this.pos[1], this.pos[2]], { speed: 7.5, max: 11, dmg: m.dmg, kind: 'light', w: 1.7 });
  }
  // he holds it out to you. One puts something in
  collectAt(m) {
    const p = G.player, q = this.bagAt || this.pos;
    if (this.bagHit || hyp(q[0] - p.pos[0], q[2] - p.pos[2]) > 0.75 || q[1] > p.pos[1] + 2.3 || p.held) return;
    const r = p.takeHit({ dmg: m.dmg * (this.might || 1), kind: 'light', foe: this, parry: true, from: q });
    if (r === 'none' || r === 'dodge') return;
    this.bagHit = true;
    if (r !== 'hit') return;
    const n = min(60, Math.ceil((Growth.nacre || 0) * 0.1));
    if (n > 0) {
      Growth.nacre -= n;
      this.purse += n;
      for (let i = 0; i < 9 * FX.q; i++) FX.add({ p: vadd(p.pos, [rnd(-0.2, 0.2), 1.1, rnd(-0.2, 0.2)]), v: vadd(vmul(vsub(q, vadd(p.pos, [0, 1.1, 0])), 2), [rnd(-1, 1), rnd(1, 3), rnd(-1, 1)]), t: 3, s: 0.016, c: [1.6, 1.7, 1.9], l: 0.6, g: -4 });
    }
    Snd.play('chapelCoins', { p: q, v: 1 });
  }
  // the floor is a hillside
  slide(dt) {
    const p = G.player, R1 = this.sk.R[1], n = qrot(R1, [0, 1, 0]), l = hyp(n[0], n[2]);
    if (l < 0.1 || p.held || (p.clip && p.clip.iframe)) return;
    const v = l * 11 * dt, [x, z] = World.collide(p.pos[0] + (n[0] / l) * v, p.pos[2] + (n[2] / l) * v, p.r, G.zMin, G.zMax, p.pos[1], 1, 1.75);
    p.pos[0] = x;
    p.pos[2] = z;
    Snd.run(this, 'chapelGroan', this.sk.P[1], 1, 1);
  }
  joltAt(m) {
    const p = G.player;
    Snd.play('chapelStamp', { p: this.pos, v: 0.9, r: 1.2 });
    this.ring_(0.4);
    G.shake(0.35);
    if (this.aboard && !p.aloft && !(p.clip && p.clip.iframe)) this.hits(p.pos.slice(), 1, { dmg: m.dmg, kind: 'heavy' });
  }
  amenAt(m) {
    const p = G.player, c = this.sk.P[5], b = this.sk.attach(1, [0, CHA_DECK + 1.1, 3.35]);
    Snd.play('chapelAmen', { p: c, v: 1.2 });
    Snd.play('chapelBook', { p: b, v: 1 });
    FX.flash(b, 2.2, [2.8, 1.9, 0.9], 0.18);
    G.light(b, [10, 7, 3], 9, 0.25);
    FX.dust(b, 12, 0.6);
    if (!this.aboard || dist2(c, p.pos) > 2.35) return;
    if (this.hits(p.pos.slice(), 1, { dmg: m.dmg, kind: 'light' }) === 'dodge') return;
    this.shoving = { t: 0.36, v: 5.5, a: yawOf(c, p.pos) };
  }
  onLanded(m) {
    if (m.shoves) this.shoving = { t: 0.3, v: m.shoves, a: yawOf(this.sk.P[5], G.player.pos) + 0.6 * this.hand };
  }
  shoved(dt) {
    const S = this.shoving, p = G.player;
    if (!S) return;
    S.t -= dt;
    if (S.t <= 0 || p.dead || p.held) return void (this.shoving = null);
    const v = S.v * dt, [x, z] = World.collide(p.pos[0] + sin(S.a) * v, p.pos[2] + cos(S.a) * v, p.r, G.zMin, G.zMax, p.pos[1], 1, 1.75);
    p.pos[0] = x;
    p.pos[2] = z;
  }
  // ───── what is done to it
  hurt(d, poise, h) {
    const part = h.part || '';
    if (this.still) return 'none';
    if (part === 'door') {
      this.knocked();
      return 'metal';
    }
    if (part === 'house') {
      if (!this.roused) this.rouse(true);
      Snd.play('chapelCreak', { p: h.p || this.pos, v: 0.6 });
      return super.hurt(d * 0.06, poise * 0.2, h);
    }
    if (part === 'clerk') {
      const r = super.hurt(d * 0.45, poise * 0.8, h);
      if (!this.mute && !this.dead) {
        this.clerkHp -= d;
        this.leanT = 0.4;
        Snd.voice(this, 'hurt');
        if (this.clerkHp <= 0) this.silenced(h);
      }
      return r;
    }
    const i = /^leg(\d)/.exec(part);
    if (i && this.state !== 'open' && !this.dead) (this.pick = this.state === 'attack' ? this.pick : +i[1]), (this.flinchT = 0.3), (this.flinchI = +i[1]);
    return super.hurt(d, poise, h);
  }
  // he falls over his book, and for once nobody says what comes next
  silenced(h) {
    this.mute = true;
    this.slumpD = h && h.dir ? h.dir : [0, 0, 1];
    Snd.play('chapelClerk', { p: this.sk.P[5], v: 1.2 });
    this.hymn = 0;
    this.ring_(0.5);
    if (this.holding) G.player.release(false);
    if (!this.dead && this.state !== 'open') this.breakOpen(3.4);
    if (typeof Story !== 'undefined' && Story.moment) Story.moment('hush:chapel', { wait: 1.4, ttl: 12, valid: () => !this.gone && !this.dead && !this.still });
  }
  // somebody is at the door
  knocked() {
    const t = G.time;
    if (t - (this.knockAt || -9) < 0.28) return;
    this.knocks = t - (this.knockAt || -9) < 2.6 ? this.knocks + 1 : 1;
    this.knockAt = t;
    this.doorV = 1.4;
    Snd.play('chapelDoor', { p: this.sk.P[3], v: 1.2, r: rnd(0.97, 1.03) });
    if (!this.roused && !this.mute) this.rouse(true);
    if (!this.mute) {
      // They stop at one. He does not like that
      this.hushT = 1.3;
      if (this.state === 'attack' && this.ct < this.release) this.mind.ended(), this.ready(8);
      G.after(0.9, () => !this.gone && !this.mute && !this.dead && G.time - this.knockAt > 0.8 && this.raps(2));
      return;
    }
    if (this.knocks >= 3) this.setDown();
  }
  // three knocks: and they set it down, and lie down beside it
  setDown() {
    if (this.dead || this.still) return;
    this.still = true;
    this.nacre = round((this.nacre === undefined ? Bestiary.defs.chapel.nacre : this.nacre) * 1.6);
    this.open = 0;
    this.hp = 0;
    if (this.holding) G.player.release(false);
    this.die({ dir: [0, 1, 0], p: this.core(), rest: true });
  }
  repay() {
    if (this.purse <= 0) return;
    Growth.nacre += this.purse;
    Snd.play('chapelCoins', { p: this.sk.P[12], v: 1 });
    this.purse = 0;
  }
  die(h) {
    if (this.holding) G.player.release(false);
    super.die(h);
    this.repay();
    if (this.still) {
      this.lies = 13;
      this.play(CHA_MOVES.rest, 3);
      this.hymn = 1;
      Snd.play('chapelRest', { p: this.sk.P[1], v: 1.3 });
      return;
    }
    this.lies = 6;
    this.mute = true;
    this.hymn = 0;
    Snd.play('chapelFalls', { p: this.pos, v: 1.3 });
    G.after(1.0, () => {
      if (this.gone) return;
      const q = [this.pos[0], World.height(this.pos[0], this.pos[2], this.pos[1] + 0.6), this.pos[2]];
      Impact.land(q, 9, { snd: 'chapelCrash' });
      this.ring_(1.1);
      G.shake(0.8);
      for (let i = 0; i < 8; i++) FX.dust(vadd(q, [rnd(-2.4, 2.4), 0.1, rnd(-3.4, 3.4)]), 9, 1.4);
    });
  }
  dying(dt) {
    super.dying(dt);
    if (!this.still) return;
    // the door opens. There was never anybody inside, only the light
    this.doorK = damp(this.doorK, smooth(6, 7.4, this.deadT), 3, dt);
    const g = smooth(6.2, 8, this.deadT) * (1 - (this.disv || 0)), q = this.sk.attach(1, [0, CHA_DECK + 0.8, CHA_PORCH[0] + 0.3]);
    if (g > 0.02) FX.glows.push({ p: q, s: 1.6 * g, c: [0.9 * g, 0.6 * g, 0.26 * g] });
  }
  onLose(part) {
    const i = /^leg(\d)/.exec(part.id);
    if (!i || this.out_[+i[1]]) return;
    this.out_[+i[1]] = 1;
    if (this.holding && this.pick === +i[1]) G.player.release(false);
    Snd.play('chapelCreak', { p: this.foot(+i[1]), v: 1.4, r: 0.8 });
    Snd.play('chapelGrasp', { p: this.foot(+i[1]), v: 1, r: 0.8 });
    if (this.dead) return;
    if (this.left <= 2) {
      this.hp = 0;
      return this.die({ dir: [0, -1, 0], p: this.core() });
    }
    this.hp = min(this.hp, this.maxHp * 0.62);
    this.stance = 0;
    if (this.state !== 'open') this.breakOpen(this.stagger);
  }
  reel() {} // it does not
  breakOpen(t) {
    if (this.holding) G.player.release(false);
    this.hymn = 0;
    this.pick = this.nearest();
    super.breakOpen(t);
    Snd.play('chapelCreak', { p: this.pos, v: 1.3, r: 0.85 });
  }
  ready(w) {
    super.ready(w);
    if (!this.dead) this.hymn = this.roused ? 0.7 : 1;
  }
  onRiposte(p) {
    // it is not turned round for that
    this.set('spit');
    this.open = 0;
    this.pulled = (p.clip && p.clip.rip) || 1.12;
    this.play(CHA_MOVES.spit, 14);
  }
  brought() {}
  // his anchor in its boards: up he goes. In its people: they hold on to one another
  onHook(h) {
    if (this.dead || this.still) return 'slip';
    if (!this.roused) this.rouse(true);
    const p = G.player, part = (h && h.part) || '';
    if (!/house|clerk|door/.test(part) || this.aboard || p.held) return 'slip';
    const s = this.local(p.pos)[0] > 0 ? 1 : -1, A = vadd(p.pos, [0, 1.3, 0]), T0 = G.time, to = () => vadd(this.sk.attach(1, [s * 1.15, CHA_DECK, 1.75]), [0, 1.3, 0]), D = 0.75;
    G.after(0.02, () => {
      if (this.dead || p.held) return;
      p.hold({
        at: () => { const u = sat((G.time - T0) / D), e = smooth(0, 1, u), b = to(); return [lerp(A[0], b[0], e), lerp(A[1], b[1], min(1, e * 1.25)) + 0.5 * sin(PI * u), lerp(A[2], b[2], e)]; },
        yaw: () => yawOf(p.pos, this.sk.P[5]), dur: D, need: 99,
        onFree: () => { const b = to(); p.pos[0] = b[0]; p.pos[1] = p.floor = b[1] - 1.3; p.pos[2] = b[2]; Snd.play('chapelBoards', { p: p.pos, v: 0.9 }); },
      });
    });
    return 'slip';
  }
  onSling() {}
  onShove() {}
  shove() {}
  // ───── the body
  core() {
    if (this.aboard && !this.dead) return (this.mute ? this.sk.attach(3, [0, CHA_DECK + 1, 1]) : this.sk.P[5]).slice();
    const i = this.nearest(), b = CHA_T0 + i * CHA_N, y = G.player.pos[1] + 1.2, a = this.sk.P[b + 1], c = this.sk.P[b + 14];
    return (abs(a[1] - y) < abs(c[1] - y) ? a : c).slice();
  }
  vital() {
    const b = CHA_T0 + this.pick * CHA_N;
    return this.sk.P[b + 14].slice();
  }
  headP() {
    return this.sk.P[6];
  }
  lockP() {
    const p = G.player;
    if (this.aboard) return this.core();
    const c = this.sk.P[1], d = dist2(c, p.pos), k = smooth(5, 9, d);
    return vlerp(this.core(), vadd(c, [0, -0.6, 0]), k);
  }
  caps() {
    const K = this.sk, P = K.P, L = [];
    if (this.dead) return [[P[1], P[1], 0.6, 'house']];
    for (let i = 0; i < 4; i++) {
      if (this.out_[i]) continue;
      const b = CHA_T0 + i * CHA_N;
      for (const k of [0, 13, 24]) L.push([P[b + k], P[b + k + 2], 0.21, 'leg' + i]);
      L.push([P[b + 4], P[b + 5], 0.1, 'leg' + i], [P[b + 7], P[b + 8], 0.1, 'leg' + i]);
    }
    const A = p => K.attach(1, p);
    if (!this.mute) L.push([P[4], P[6], 0.24, 'clerk']);
    L.push([A([-0.4, CHA_DECK + 0.5, 1.0]), A([-0.4, CHA_DECK + 1.3, 1.0]), 0.12, 'door'], [A([0.0, CHA_DECK + 0.4, 1.0]), A([0.0, CHA_DECK + 1.5, 1.0]), 0.14, 'door'], [A([0.4, CHA_DECK + 0.5, 1.0]), A([0.4, CHA_DECK + 1.3, 1.0]), 0.12, 'door']);
    L.push([A([-1.6, CHA_DECK - 0.2, 3.1]), A([1.6, CHA_DECK - 0.2, 3.1]), 0.2, 'house'], [A([1.62, CHA_DECK - 0.1, -3]), A([1.62, CHA_DECK - 0.1, 3]), 0.24, 'house'], [A([-1.62, CHA_DECK - 0.1, -3]), A([-1.62, CHA_DECK - 0.1, 3]), 0.24, 'house'], [A([-1.5, CHA_DECK - 0.1, -3.05]), A([1.5, CHA_DECK - 0.1, -3.05]), 0.24, 'house']);
    for (const s of [1, -1]) L.push([A([s * 1.55, CHA_DECK + 1.1, -2.9]), A([s * 1.55, CHA_DECK + 1.1, 0.8]), 0.3, 'house']);
    return L;
  }
  weapon(m) {
    const K = this.sk;
    if (m.pokes) return [K.attach(11, [-0.3, CHA_DECK + 0.5, 3.29]), K.attach(11, [-0.3, CHA_DECK - 0.05, 3.29]), 0.17];
    return [K.attach(11, [-0.3, CHA_DECK + 1.0, 3.29]), K.attach(11, [-0.3, CHA_DECK - 0.05, 3.29]), 0.16];
  }
  pace() {
    return [this.v[0], this.v[1]];
  }
  shape(P, dt) {
    const K = this.sk, p = (k, i = 0) => P[CHA.at(k, i)], S = this.sway, H = this.hand, y = this.yaw, s = sin(y), c = cos(y), n = G.player.pos;
    this.shoved(dt);
    this.burning(dt);
    this.flinchT = max(0, (this.flinchT || 0) - dt);
    // the sills lie on them. As high as each tower stands, so high is that corner of the floor
    const sp = hyp(this.v[0], this.v[1]), ph = this.steps.ph * TAU, all = p('all'), hs = [];
    for (let i = 0; i < 4; i++) {
      this.fell_[i] = damp(this.fell_[i], this.out_[i], 2.6, dt);
      const f = this.foot(i), k = clamp(all + p('sink', i), -0.03, 1.4), bob = 0.022 * min(1, sp) * cos(ph * 2 + i) + 0.012 * S.n(20 + i, 0.4) - (this.flinchT > 0 && this.flinchI === i ? 0.09 * sin(this.flinchT * 20) : 0);
      hs.push(f[1] + CHA_SILL * (1 - 0.66 * k) + bob);
    }
    const mean = (hs[0] + hs[1] + hs[2] + hs[3]) / 4;
    for (let i = 0; i < 4; i++) hs[i] = lerp(hs[i], min(hs[i], mean) - 0.95, this.fell_[i] * (1 - smooth(0.7, 1, all)));
    const yf = (hs[0] + hs[1]) / 2, yb = (hs[2] + hs[3]) / 2, yl = (hs[0] + hs[2]) / 2, yr = (hs[1] + hs[3]) / 2, pitch = atan2(yb - yf, 4.35) + p('pitch') * (this.along_ && this.clip && this.clip.treads ? this.along_ : 1), roll = atan2(yl - yr, 2.44) - p('roll') * H + 0.012 * S.n(30, 0.3) + 0.012 * min(1, sp) * sin(ph);
    const R1o = K.R[1].slice(), P1o = K.P[1].slice(), first = !this.shaped;
    this.shaped = true;
    K.root([this.pos[0], this.pos[1], this.pos[2]], qaxis(0, 1, 0, y));
    const sh = p('shift') * H + 0.03 * min(1, sp) * sin(ph + 0.6);
    K.P[1] = [this.pos[0] + c * sh, (hs[0] + hs[1] + hs[2] + hs[3]) / 4 + CHA_DECK - CHA_SILL + p('y'), this.pos[2] - s * sh];
    K.R[1] = qmul(K.R[0], qmul(qaxis(1, 0, 0, pitch), qaxis(0, 0, 1, roll)));
    if (!first) this.carry(P1o, R1o);
    // the bell swings by itself, and says so
    const acc = clamp((roll - (this.rollO || roll)) / max(dt, 1e-3), -3, 3);
    this.rollO = roll;
    this.bellV += (-13 * sin(this.bellA) - 0.55 * this.bellV + acc * 1.5) * dt;
    const was = this.bellA;
    this.bellA = clamp(this.bellA + this.bellV * dt, -1.5, 1.5);
    if (was * this.bellA < 0 && abs(this.bellV) > 2.4 && G.time - (this.rungAt || 0) > 0.7 && this.state !== 'attack') (this.rungAt = G.time), Snd.play('chapelBell', { p: K.P[2], v: min(0.8, abs(this.bellV) * 0.12), r: 1 });
    const set = (i, pos, q) => { vcopy(K.P[i], pos); K.R[i] = q; }, at = (b, i) => K.attach(b, K.b[i]);
    set(2, at(1, 2), qmul(K.R[1], qaxis(1, 0, 0, this.bellA)));
    this.doorV = damp(this.doorV || 0, 0, 7, dt);
    set(3, at(1, 3), qmul(K.R[1], qaxis(0, 1, 0, -1.9 * this.doorK - 0.02 * this.doorV * sin(G.time * 60))));
    this.clerk_(P, p, dt, set, at);
    // the bag on its pole: out from under the floor, and down to where one stands
    const bag = p('bag'), [lx] = this.local(n), aim = clamp((lx - 0.75) / 6, -0.42, 0.42) * smooth(0, 0.3, bag), qb = qmul(K.R[1], qmul(qaxis(0, 1, 0, aim), qaxis(1, 0, 0, 0.52 * smooth(0, 0.8, bag)))), o = K.attach(1, [0.75, CHA_DECK - 0.42, 0.6]), d = qrot(qb, [0, 0, 1.8 + 2.9 * bag]);
    set(12, vadd(o, d), qb);
    this.bagAt = vadd(K.P[12], qrot(qb, [0, -0.25, 0.13]));
    set(13, at(1, 13), qmul(K.R[1], qaxis(0, 1, 0, 0.7 * S.n(8, 0.12) + 0.2 * S.n(9, 0.9) - y)));
    const pick = this.pick, lift = max(0, p('lift')), reach = p('reach'), faces = p('faces') * (this.dead ? 0 : 1);
    for (let i = 0; i < 4; i++) if (!this.out_[i]) this.tower(i, i === pick ? lift : 0, i === pick ? reach : 0, faces, all, dt);
    this.floor_();
    this.hums(dt);
  }
  // ───── the one in the pulpit
  clerk_(P, p, dt, set, at) {
    const K = this.sk, n = G.player.pos, S = this.sway, up = this.aboard && !this.dead;
    this.rapT = max(0, (this.rapT || 0) - dt);
    this.leanT = max(0, (this.leanT || 0) - dt);
    this.slump = damp(this.slump, this.mute ? 1 : 0, 4, dt);
    const L = this.slump, seen = this.roused && !this.mute, e = seen ? wrapA(yawOf(K.P[5], n) - this.yaw) : 0;
    // he turns round for whoever is behind him. For those outside he leans over the edge
    this.look[0] = damp(this.look[0], (up ? e : clamp(e, -1.2, 1.2)) * (1 - L), up ? 6 : 3, dt);
    this.look[1] = damp(this.look[1], seen && !up ? clamp(atan2(K.P[5][1] - n[1] - 1.2, max(1.5, dist2(K.P[5], n))), 0, 0.8) : 0, 3, dt);
    const t0 = this.look[0], tw = p('lean', 1) * this.hand, R4 = qmul(K.R[1], qaxis(0, 1, 0, t0 * 0.7 + tw * 0.4));
    set(4, at(1, 4), R4);
    set(5, at(4, 5), qmul(R4, qmul(qaxis(0, 1, 0, t0 * 0.3 + tw * 0.6), qaxis(1, 0, 0, p('lean') + 0.35 * this.look[1] + 0.03 * S.n(40, 0.4) + 1.15 * L - 0.5 * this.leanT))));
    set(6, at(5, 6), qmul(K.R[5], qmul(qaxis(0, 1, 0, 0.1 * S.n(41, 0.3)), qaxis(1, 0, 0, -p('lean') * 0.7 + 0.4 * this.look[1] + 0.5 * L + 0.05 * S.n(42, 0.5)))));
    // his staff stands in a socket worn into the board, or it is in his hand and means you
    const tilt = p('staff'), k = smooth(0.15, 0.7, tilt), rap = this.rapT > 0 ? 0.3 * sin((PI * this.rapT) / 0.34) : 0, base = K.attach(1, [-0.3, CHA_DECK + 1.12 + max(0, p('knock') * (1 - k)) + rap, 3.24]), turn = this.yaw + t0 + tw * k;
    const dir = qmul(qaxis(0, 1, 0, turn + p('staff', 2) * this.hand), qaxis(1, 0, 0, 0)), held = vadd(K.attach(5, [0, K.b[5][1] + 0.1, K.b[5][2]]), qrot(dir, [-0.12, 0.06, 0.34 + p('out')]));
    const q1 = qmul(K.R[1], qmul(qaxis(1, 0, 0, L * 0.12), qaxis(0, 0, 1, -L * 0.1))), q2 = qmul(dir, qaxis(1, 0, 0, tilt + PI * smooth(0.6, 1.2, tilt) * 0 - PI * k)); // the iron end first
    set(11, vlerp(base, held, k), qslerp(q1, q2, k));
    const two = (b, A, T, len, pole, u, l, Rp) => this.two_(b, b + 1, A, T, len[0], len[1], pole, u, l, Rp);
    const B = K.b, side = (b, sgn, T, pole) => { const A = K.attach(5, B[b]), u = vsub(B[b + 1], B[b]), W = [sgn * 0.3, CHA_DECK + 1.12, 3.24], l = vsub(W, B[b + 1]); two(b, A, T, [vlen(u), vlen(l)], pole, u, l, K.R[5]); };
    side(9, -1, vlerp(K.P[11], K.attach(5, [-0.3, CHA_DECK + 1.05, 3.3]), L), qrot(R4, [-0.8, -0.5, -0.4]));
    const palm = clamp(p('palm'), 0, 1.2), book = K.attach(1, [0.14, CHA_DECK + 1.12, 3.34]), high = K.attach(5, [0.5, CHA_DECK + 1.95, 3.2]);
    side(7, 1, vlerp(vlerp(book, high, palm * (1 - L)), K.attach(1, [0.24, CHA_DECK + 1.0, 3.5]), L), qrot(R4, [0.9, -0.3, -0.4]));
  }
  // two bones from A to T: an elbow, or a knee, where the pole points
  two_(a, b, A, T, lu, ll, pole, du, dl, Rp) {
    const K = this.sk, D = vsub(T, A), L0 = vlen(D) || 1e-4, L = clamp(L0, abs(lu - ll) + 0.02, (lu + ll) * 0.999), d = vmul(D, 1 / L0), x = (lu * lu - ll * ll + L * L) / (2 * L), h = sqrt(max(0, lu * lu - x * x)), q = vsub(pole, vmul(d, vdot(pole, d))), m = vlen(q) || 1, J = vmad(vmad(A, d, x), q, h / m), E = vmad(A, d, L);
    vcopy(K.P[a], A);
    vcopy(K.P[b], J);
    K.R[a] = qmul(qfromTo(vnorm(qrot(Rp, du)), vnorm(vsub(J, A))), Rp);
    K.R[b] = qmul(qfromTo(vnorm(qrot(Rp, dl)), vnorm(vsub(E, J))), Rp);
    return E;
  }
  // ───── three people
  tower(i, lift, reach, faces, all, dt) {
    const K = this.sk, b0 = CHA_T0 + i * CHA_N, F = CHA_FEET[i], St = this.steps.f, fl = St[i * 2], fr = St[i * 2 + 1], y = this.yaw, s = sin(y), c = cos(y), sw = this.sway, hero = G.player.pos;
    const top = K.attach(1, [F[0], CHA_SILL, F[1]]), gy = (fl.p[1] + fr.p[1]) / 2, g = [(fl.p[0] + fr.p[0]) / 2, gy + lift * 0.95, (fl.p[2] + fr.p[2]) / 2], h = max(0.2, top[1] - g[1]), C = clamp(h / CHA_SILL, 0.05, 1.12), rest = smooth(1.02, 1.3, all), fell = 1 - C;
    let base = g.slice(), Rb = null, ank = null;
    for (let k = 0; k < 3; k++) {
      const M = CHA_BODY[k], b = b0 + CHA_AT[k], H_ = CHA_LV[k] * C, own = i * 3 + k, yw = y + 0.09 * n1(own * 3.7 + 1) + 0.05 * sw.n(50 + own, 0.25), U = vlerp(g, top, clamp((base[1] + H_ - g[1]) / h, 0, 1)), sway = 0.035 * sw.n(64 + own, 0.35) * (1 + sat(1 - C));
      U[0] += c * sway;
      U[2] -= s * sway;
      let up = vnorm(vsub(U, base));
      if (!(up[1] > 0.3)) up = [0, 1, 0];
      const q0 = qmul(qfromTo([0, 1, 0], up), qaxis(0, 1, 0, yw)), bend = max(0, 1 - C) * 1.2 + 0.04 + 0.03 * sw.n(80 + own, 0.5) + 0.05 * sw.b;
      let Rp = qmul(q0, qaxis(1, 0, 0, bend * 0.35)), Rc = qmul(q0, qaxis(1, 0, 0, bend));
      const oc = qrot(Rp, vsub(M.ch, M.pel)), ot = k < 2 ? vadd(oc, qrot(Rc, [0, M.top - M.ch[1], 0.0])) : vadd(oc, [0, lerp(0.3, 0.44, sat(C)), 0]), hp = max(0.15, H_ - ot[1]);
      let pel = [base[0] + up[0] * hp - s * fell * 0.2 - (k < 2 ? ot[0] * 0.5 : 0), base[1] + hp, base[2] + up[2] * hp - c * fell * 0.2 - (k < 2 ? ot[2] * 0.5 : 0)];
      if (rest > 0.001) {
        // there. Each of them finds a place
        const a = y + [0.3, 2.3, -1.9][k] * (F[0] > 0 ? 1 : -1) + n1(own * 5.1) * 0.5, r = [0.75, 0.95, 1.1][k] * rest, q = qmul(qaxis(0, 1, 0, a), qmul(qaxis(1, 0, 0, (k === 1 ? -1 : 1) * 1.5), qaxis(0, 0, 1, 0.2 * n1(own)))), P1 = [g[0] + sin(a) * r, 0, g[2] + cos(a) * r];
        P1[1] = World.height(P1[0], P1[2], gy + 0.6) + 0.13;
        pel = vlerp(pel, P1, rest);
        Rp = qslerp(Rp, q, rest);
        Rc = qslerp(Rc, q, rest);
      }
      vcopy(K.P[b], pel);
      K.R[b] = Rp;
      const ch = vadd(pel, qrot(Rp, vsub(M.ch, M.pel)));
      vcopy(K.P[b + 1], ch);
      K.R[b + 1] = Rc;
      // a face, that looks at the ground, or at you
      let ty = 0.2 * sw.n(96 + own, 0.2), tx = -bend * 0.5 + 0.06 * sin(G.time * 1.9 + k);
      if (faces > 0.01) {
        const e = wrapA(yawOf(ch, hero) - yw), v = atan2(ch[1] + 0.3 - hero[1] - 1.4, max(0.8, dist2(ch, hero)));
        ty = lerp(ty, clamp(e, -1.05, 1.05), faces);
        tx = lerp(tx, clamp(v - bend, -0.7, 0.7), faces);
      }
      vcopy(K.P[b + 2], vadd(ch, qrot(Rc, vsub(M.he, M.ch))));
      K.R[b + 2] = qmul(Rc, qmul(qaxis(0, 1, 0, ty * (1 - rest)), qaxis(1, 0, 0, tx * (1 - rest))));
      // legs
      const fwd = qrot(Rp, [0, 0, 1]);
      for (const j of [0, 1]) {
        const l = M.leg[j], a = k ? b + 3 + j * 2 : b + 3 + j * 3, A = vadd(pel, qrot(Rp, l.at));
        let T = k ? ank[j] : [St[i * 2 + j].p[0], St[i * 2 + j].p[1] + 0.085 + St[i * 2 + j].up * 0, St[i * 2 + j].p[2]];
        if (!k && lift > 0.001) T = vlerp(T, [pel[0] + c * (j ? -0.13 : 0.13) + s * 0.12, pel[1] - 0.42, pel[2] - s * (j ? -0.13 : 0.13) + c * 0.12], min(1, lift * 1.2));
        if (rest > 0.001) T = vlerp(T, vadd(pel, qrot(Rp, vmul(l.end, 0.96))), rest);
        const E = this.two_(a, a + 1, A, T, l.lu, l.ll, vadd(fwd, qrot(Rp, [j ? -0.35 : 0.35, 0, 0])), l.u, l.l, Rp);
        if (!k) {
          vcopy(K.P[a + 2], E);
          K.R[a + 2] = rest > 0.5 ? Rp : qmul(qaxis(0, 1, 0, y), qaxis(1, 0, 0, (St[i * 2 + j].pit || 0) + 0.5 * lift));
        }
      }
      // whoever stands on him: there
      if (k < 2) {
        const N = CHA_BODY[k + 1];
        base = vadd(ch, qrot(Rc, [0, M.top - M.ch[1], 0]));
        ank = [1, -1].map(q => vadd(base, qrot(Rc, [q * N.an[0], N.an[1] - N.base, N.an[2]])));
        Rb = Rc;
      }
      // hands: round the ankles of the next, flat against the sill, or out for you
      const up_ = qrot(Rc, [0, 1, 0]);
      for (const j of [0, 1]) {
        const m = M.arm[j], q = j ? -1 : 1, a = (k ? b + 7 : b + 9) + j * 2, A = vadd(ch, qrot(Rc, m.at));
        let T = k < 2 ? vadd(ank[j], qrot(Rb, [q * 0.08, 0.14, 0.11])) : K.attach(1, [F[0] + q * 0.29, CHA_SILL - 0.05, F[1]]);
        if (reach > 0.01 && (k === 0 || (k === 1 && j === (F[0] > 0 ? 0 : 1)))) T = vlerp(T, [lerp(A[0], hero[0], 0.9), hero[1] + 1.15 + 0.25 * k + 0.1 * q, lerp(A[2], hero[2], 0.9)], reach);
        if (rest > 0.001) T = vlerp(T, vadd(ch, qrot(Rc, [q * 0.36, k === 1 ? 0.1 : -0.34, 0.12])), rest);
        this.two_(a, a + 1, A, T, m.lu, m.ll, vadd(qrot(Rc, [q, -0.25, 0.35]), vmul(up_, -0.1)), m.u, m.l, Rc);
      }
    }
    void dt;
  }
  // ───── the porch is a floor. Whoever stands on it goes where it goes
  carry(P0, R0) {
    const P1 = this.sk.P[1], R1 = this.sk.R[1], back = qconj(R0), ride = (b, hero) => {
      const l = qrot(back, vsub(b.pos, P0));
      if (l[0] < -CHA_W - 0.1 || l[0] > CHA_W + 0.1 || l[2] < CHA_PORCH[0] - 0.1 || l[2] > CHA_PORCH[1] + 0.1 || l[1] < -0.7 || l[1] > (hero && b.aloft ? 3 : 0.7)) return;
      const q = vadd(P1, qrot(R1, l));
      b.pos[0] = q[0];
      b.pos[2] = q[2];
      if (!hero || !b.aloft) b.pos[1] += q[1] - (P0[1] + qrot(R0, l)[1]);
      if (hero) b.floor = b.pos[1];
      const a = this.yaw - (this.yawO === undefined ? this.yaw : this.yawO);
      b.yaw += a;
    }, p = G.player;
    if (this.filed && p && !p.climb && !p.held) ride(p, true);
    if (this.filed) for (const f of G.foes) if (f !== this && !f.dead && !f.floats) ride(f, false);
    this.yawO = this.yaw;
  }
  floor_() {
    const K = this.sk, q = this.plate, n = qrot(K.R[1], [0, 1, 0]), gone = this.gone || this.act.hide || (this.dead && (this.disv || 0) > 0.6) || abs(n[1]) < 0.5;
    if (gone) return this.clearDeck();
    const [z0, z1] = CHA_PORCH, W = [[-CHA_W, z0], [CHA_W, z0], [CHA_W, z1], [-CHA_W, z1]].map(([x, z]) => K.attach(1, [x, CHA_DECK, z])), mid = [0, 1, 2].map(c => (W[0][c] + W[1][c] + W[2][c] + W[3][c]) / 4);
    q.g[1] = -n[0] / n[1];
    q.g[2] = -n[2] / n[1];
    q.g[0] = mid[1] - q.g[1] * mid[0] - q.g[2] * mid[2];
    for (let i = 0; i < 4; i++) {
      const a = W[i], b = W[(i + 1) % 4];
      let x = b[2] - a[2], z = a[0] - b[0];
      const l = hyp(x, z) || 1;
      x /= l;
      z /= l;
      if ((mid[0] - a[0]) * x + (mid[2] - a[2]) * z > 0) (x = -x), (z = -z);
      q.e[i * 4] = x;
      q.e[i * 4 + 1] = z;
      q.e[i * 4 + 2] = x * a[0] + z * a[2];
      q.e[i * 4 + 3] = 0;
    }
    q.b = [min(W[0][0], W[1][0], W[2][0], W[3][0]), min(W[0][2], W[1][2], W[2][2], W[3][2]), max(W[0][0], W[1][0], W[2][0], W[3][0]), max(W[0][2], W[1][2], W[2][2], W[3][2])];
    q.lo = min(W[0][1], W[1][1], W[2][1], W[3][1]);
    q.hi = max(W[0][1], W[1][1], W[2][1], W[3][1]);
    for (const w of this.walls_) {
      const a = K.attach(1, [w.a[0], CHA_DECK, w.a[1]]), b = K.attach(1, [w.b[0], CHA_DECK, w.b[1]]);
      w.x0 = a[0];
      w.y0 = a[1];
      w.z0 = a[2];
      w.x1 = b[0];
      w.y1 = b[1];
      w.z1 = b[2];
    }
    // filed anew when it has gone a step
    if (!this.filed || hyp(this.filed[0] - mid[0], this.filed[1] - mid[2]) > 0.55) {
      this.clearDeck();
      World.file(q, q.b, 'plates');
      for (const w of this.walls_) World.file(w, [min(w.x0, w.x1), min(w.z0, w.z1), max(w.x0, w.x1), max(w.z0, w.z1)], 'walls');
      this.filed = [mid[0], mid[2]];
    }
    for (const L of this.ladders_) {
      const a = K.attach(1, [L.s * (CHA_W + 0.04), CHA_DECK, 1.82]);
      L.x = a[0];
      L.z = a[2];
      L.y1 = a[1];
      L.yaw = this.yaw - (L.s * PI) / 2;
      L.y0 = World.land(a[0], a[2]) > a[1] - 0.5 ? a[1] - 0.5 : World.height(a[0] + sin(L.yaw + PI) * 0.4, a[2] + cos(L.yaw + PI) * 0.4, a[1] - 1);
      L.open = L.y1 - L.y0 > 1.75 && abs(n[1]) > 0.93 && !this.dead;
    }
  }
  // ───── what is heard of it when nothing happens: they sing
  hums(dt) {
    const sp = hyp(this.v[0], this.v[1]), h = this.dead ? (this.still ? 1 - smooth(5, 8, this.deadT) : 0) : this.hymn;
    this.sung = damp(this.sung || 0, h, h > (this.sung || 0) ? 0.7 : 6, dt);
    if (this.sung > 0.03) Snd.run(this, 'chapelHymn', this.pos, this.sung, 1);
    if (sp > 0.15) Snd.run(this.house, 'chapelGroan', this.sk.P[1], min(1, sp) * 0.5, 0.92);
  }
  glow(dt) {
    super.glow(dt);
    const f = 0.9 + 0.1 * n1(G.time * 3.1 + this.seed) + 0.05 * n1(G.time * 11), k = this.dead && !this.still ? 1 - smooth(0.9, 1.4, this.deadT) : this.still ? 1 : 1;
    this.lit = damp(this.lit, max(0, this.p('lit')) * k, 5, dt);
    this.house.em = 2.3 * this.lit * f + this.burnV * 6;
    this.house.emc = [1, 0.86, 0.66];
    this.act.em = 1.2 * (this.mute ? 0 : 1) + this.burnV * 20;
    if (this.act.hide || this.gone) return;
    const e = this.lit * f * (1 - (this.disv || 0));
    for (const s of [1, -1]) FX.glows.push({ p: this.sk.attach(1, [s * (CHA_W + 0.17), CHA_DECK + 1.6, 3.3]), s: 0.75, c: [0.62 * e, 0.36 * e, 0.12 * e] });
  }
  lights(L) {
    const e = this.lit * (1 - (this.disv || 0)), K = this.sk, i = this.fires.length - 1;
    if (e < 0.03) return;
    // those before it, and those that fall out of its windows on the side where you are
    L.push({ p: K.attach(1, [0, CHA_DECK + 1.5, 3.9]), c: [4.6 * e, 2.7 * e, 1.0 * e], r: 11, v: 1 });
    if (i >= 0) L.push({ p: vadd(this.fires[i].p, [0, 0.5, 0]), c: vmul([5, 2.1, 0.5], 1 - smooth(4, 5, this.fires[i].t)), r: 7, v: 1 });
    else {
      const s = this.local(G.player.pos)[0] > 0 ? 1 : -1;
      L.push({ p: K.attach(1, [s * 2.4, CHA_DECK + 0.6, -1]), c: [3 * e, 1.9 * e, 0.7 * e], r: 9, v: 1 });
    }
  }
  voice(what, m, o) {
    if (this.mute && what !== 'open' && what !== 'die') return;
    if ((what === 'attack' || what === 'wind') && m && /reach|bear|oil|amen/.test(m.name)) return;
    super.voice(what, m, o);
  }
}
if (typeof Wounds !== 'undefined')
  Wounds.body('chapel', {
    blood: 'brine',
    inside: 'drowned',
    tough: 1.1,
    where: { layer: { WOOD: 'wood' } },
    parts: [0, 1, 2, 3].map(i => ({ id: 'leg' + i, bone: CHA_T0 + i * CHA_N, hp: 260 })),
    cleave: false,
  });
Bestiary.add('chapel', {
  name: 'Chapel of Ease',
  cls: Chapel,
  packs: ['foe_chapel'],
  cost: 6,
  regions: { parish: 1, vents: 0.4 },
  tags: ['elite'],
  nacre: 170,
});
