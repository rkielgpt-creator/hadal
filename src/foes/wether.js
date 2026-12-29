// ───────────────────────── the Wether ─────────────────────────
// It went in front with the bell on, and four hundred went after it. On the night of the fog it went over the edge, and they went after it. It looks where it puts its feet now.
// It means no harm to anybody, and there are few things down here of which that can be said.
//   it goes before you   along the roads, and stops where the ground does, and looks round to see whether you are there. Where it scrapes there is something
//   its lights           there are people who say it is one for each of them
//   strike it once       and it forgives you. Strike it twice and the bell cracks, the fog comes down, and the four hundred come out of it, and they are not looking where they go
//   whoever stands still they go round
const WTH_FORE = [[0.2, 2.2, 0.4], [0.205, 1.86, 0.28], [0.2, 1.04, 0.4], [0.2, 0.25, 0.385], [0.2, 0, 0.45]],
  WTH_HIND = [[0.19, 2.24, -0.46], [0.225, 1.84, -0.27], [0.205, 1.12, -0.62], [0.205, 0.25, -0.51], [0.205, 0, -0.45]],
  WTH_TUFTS = [[0.13, 2.62, 0.4], [-0.15, 2.64, 0.3], [0.2, 2.68, 0.1], [-0.17, 2.7, -0.02], [0.14, 2.7, -0.22], [-0.2, 2.67, -0.34], [0.17, 2.6, -0.52], [-0.08, 2.6, -0.62]],
  WTH_FLOCK = 14,
  WTH_STEP = 1.4; // of the squares it looks for its way on

class Wether extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'wether',
      hp: 360,
      stanceMax: 104,
      mass: 2.6,
      flinch: 13,
      r: 0.42,
      heft: 1,
      ripR: 1.5,
      coup: { by: 'ripoD', far: 1.1, near: 0.5, eye: 4 },
      stagger: 3.2,
      noticeT: 3.4,
      speed: { walk: 1.25, run: 3, side: 1, back: 1, accel: 3.2, turn: 1.7 },
      mind: { near: 4, ring: 8, react: 0.26, leash: 60, eyes: { range: 20, wide: 2.6, dark: 0.6 }, temper: { bold: 0.7, patient: 0.5, cunning: 0.6, fear: 0, tempo: 1 } },
      ...o,
      mesh: 'wether',
      bones: 'wetherRig',
      dials: WTH,
      stance: WTH_ON,
      ease: WTH_EASE,
      moves: WTH_MOVES,
      // one after another, and none of them is trusted
      feet: { homes: [[0.2, 0.45], [-0.2, 0.45], [0.205, -0.45], [-0.205, -0.45]], phase: [0.25, 0.75, 0, 0.5], stride: s => 1.15 + 0.42 * s, duty: [0.7, 0.42], run: [2.6, 5], lift: [0.26, 0.44], reach: 0.22, twist: 0.4, quick: 0.4, max: 0.9, free: 1, toe: 0, turn: [0, 0, 0, 0] },
      loose: { y: [10, 0.55], pitch: [9, 0.5], roll: [9, 0.45], neck: [10, 0.55], turn: [8, 0.55], ears: [15, 0.4], jaw: [18, 0.8], wool: [6, 0.4], shake: [16, 1], splay: [8, 0.8], fore: [15, 0.6], hind: [18, 0.6], paw: [18, 0.7], tail: [12, 0.35] },
    });
    const K = this.sk, A = assets, w = 0.92 + 0.14 * abs(n1(this.seed + 3));
    this.act.rim = 0.22;
    this.act.tint = [w, w, w * (1 + 0.06 * n1(this.seed + 5))];
    this.lies = 4;
    this.wrongs = 0; // blows it has had of you
    this.wronged = false;
    this.still = this.cold = true; // nobody’s enemy
    this.mode = 'graze';
    this.mT = rnd(3, 7);
    this.lampK = 1; // how many of its lights burn
    this.white = 0; // how far the fog has it
    this.halt = 0; // seconds you have stood still
    this.flockOf = Array.from({ length: WTH_FLOCK }, (_, i) => ({ on: 0, x: 0, z: 0, y: 0, yaw: 0, v: 0, ph: i * 0.37, s: 0.86 + 0.24 * abs(n1(i * 3.3)), act: { mesh: A.wetherLamb, m: m4(), em: 0.4, rim: 0.7, numb: 1, noShadow: true, noRefl: true, hide: true, sheer: 0.9 } }));
    this.acts = [this.act, ...this.flockOf.map(q => q.act)];
    this.embers_ = [];
    this.tufts = WTH_TUFTS.map((t, i) => {
      const b = 28 + i * 3, from = t[2] > 0.2 ? 3 : t[2] > -0.2 ? 2 : 1;
      return new Tail(K, from, K.b[b].slice(), b, 3, 0.7, { r: 0.05, grav: 7, drag: 3.2, stir: 0.05, rest: true, round: true, bind: [0, 1, 0], dir: [t[0] * 0.8, 0.9, -0.3], pull: 3.4, target: k => this.woolAt(i, k) });
    });
    const sense = this.mind.sense;
    this.mind.sense = dt => (this.wronged ? sense.call(this.mind, dt) : 0);
    this.touchP = [0, 0, 0];
    this.offer = G.offer({ p: this.touchP, r: 2.1, calm: () => !this.wronged && !this.dead && !this.petted && /look|wait|done/.test(this.mode), text: () => (this.wronged || this.dead || this.petted || !/look|wait|done/.test(this.mode) ? null : 'Put a hand in its wool'), run: () => this.touched() });
    this.bellV = 0;
    this.bellA = 0;
    this.stand();
  }
  reset() {
    super.reset();
    this.wrongs = 0;
    this.wronged = false;
    this.still = this.cold = true;
    this.mode = 'graze';
    this.mT = 4;
    this.lampK = 1;
    this.white = 0;
    this.path = null;
    this.embers_.length = 0;
    for (const q of this.flockOf) (q.on = 0), (q.act.hide = true);
  }
  dispose() {
    this.offer.remove();
    super.dispose();
  }
  stand() {
    super.stand();
    for (const t of this.tufts || []) t.s.fresh = true;
  }
  update(dt) {
    if (this.dormant) {
      this.dormant = false;
      this.act.hide = false;
      if (this.state === 'idle') this.set('calm');
    }
    const p = G.player, sp = dist2(p.pos, this.was || p.pos) / max(dt, 1e-3);
    this.was = p.pos.slice();
    this.halt = sp < 0.35 && !(p.clip && p.clip.atk) ? this.halt + dt : 0;
    super.update(dt);
    this.herd(dt);
    this.giving(dt);
    this.glowing(dt);
  }
  step(i, f, k) {
    const wet = f.p[1] < -0.01;
    if (wet) FX.splash([f.p[0], 0, f.p[2]], 0.14, 3);
    Snd.play(wet ? 'stepWet' : 'wetherStep', { p: f.p, v: 0.3 + 0.3 * k, r: rnd(0.92, 1.08) });
  }
  get slow() {
    return hyp(this.v[0], this.v[1]) < 1.7 && !this.wronged;
  }
  behind() {
    return this.dist() < 3 && abs(wrapA(yawOf(this.pos, G.player.pos) - this.yaw)) > 1.9;
  }
  rouse(sudden) {
    if (this.wronged) super.rouse(sudden);
  }
  comesDown() {
    return false;
  }
  note(v = 0.8, r = 1) {
    this.bellV += 5 * v * (random() < 0.5 ? 1 : -1);
    Snd.play(this.wronged ? 'wetherCracked' : 'wetherBell', { p: this.sk.P[9], v, r });
  }
  // ───── it means well
  calm(dt) {
    const w = this.want, p = G.player, d = dist2(this.pos, p.pos), sees = d < 17 && !G.cut && !p.dead && abs(p.pos[1] - this.pos[1]) < 5;
    w.x = w.z = w.turn = 0;
    if (this.clip && this.ct < this.clip.dur) return;
    this.clip = null;
    this.mT -= dt;
    if (this.mode === 'graze') {
      // it was here before you, and has all the time there is
      if (this.mT < 0) (this.up_ = !this.up_), (this.mT = this.up_ ? rnd(3, 6) : rnd(7, 13));
      if (sees && this.mT < 6 && World.through(vadd(this.pos, [0, 2.6, 0]), vadd(p.pos, [0, 1.4, 0])) >= 1) {
        this.mode = 'look';
        this.mT = 2.6;
        this.play(this.moves.gaze, 6);
        this.note(0.8);
        Story.noticed(this);
      }
      return;
    }
    if (this.mode === 'look') {
      w.yaw = yawOf(this.pos, p.pos);
      w.turn = 0.4;
      if (!this.ways) this.ways = { go: this.seeks(), done: false };
      for (let i = 0; i < 90 && !this.ways.done; i++) this.ways.done = this.ways.go.next().done;
      if (this.mT < 0 && this.ways.done) {
        if (!this.path) return void ((this.find_ = true), (this.mode = 'dig'), (this.mT = 2.7), this.play(this.moves.scrape, 6)); // no way on from here: then here
        this.mode = 'lead';
        this.at_ = 0;
        this.restT = 12;
        if (Story.moment) Story.moment('lead:wether', { ttl: 9, valid: () => !this.wronged && !this.gone });
      }
      return;
    }
    if (this.mode === 'lead') return this.leads(d, dt);
    if (this.mode === 'wait') {
      // It looks round. Are you there?
      w.yaw = yawOf(this.pos, p.pos);
      w.turn = d < 24 ? 0.3 : 0;
      this.up_ = true;
      if ((this.callT = (this.callT || 3) - dt) < 0) {
        this.callT = rnd(4.5, 7);
        this.note(0.9, d > 16 ? 1.06 : 1);
        if (d > 14) Snd.play('wetherBleat', { p: this.sk.P[6], v: 0.9, r: rnd(0.95, 1.05) });
      }
      this.lostT = d > 42 ? (this.lostT || 0) + dt : 0;
      if (this.lostT > 40) return void ((this.mode = 'graze'), (this.path = this.ways = null));
      if (d < 7.5 && this.mT < 0) (this.mode = 'lead'), (this.restT = rnd(9, 15));
      return;
    }
    if (this.mode === 'dig') {
      if (this.mT < 0) (this.mode = 'done'), (this.mT = 26), this.play(this.moves.bows, 5);
      return;
    }
    if (this.mode === 'done') {
      w.yaw = yawOf(this.pos, p.pos);
      w.turn = 0.25;
      this.up_ = true;
      if (this.mT < 0 || d > 22 || (this.petted && this.mT < 14)) (this.mode = 'leave'), (this.mT = 9), this.note(0.6, 0.97);
      return;
    }
    if (this.mode === 'leave') {
      // and it goes on, into the white. It has others to see to
      const a = this.goAway === undefined ? (this.goAway = this.openWay()) : this.goAway;
      w.yaw = a;
      w.turn = 0.7;
      if (abs(wrapA(a - this.yaw)) < 0.7) (w.x = sin(this.yaw) * 1.3), (w.z = cos(this.yaw) * 1.3);
      this.white = damp(this.white, smooth(6, 1, this.mT), 2, dt);
      if (this.mT < 0) this.gone = true;
    }
  }
  openWay() {
    let best = this.yaw, bs = -1;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU, e = vadd(this.pos, [sin(a) * 12, 1.5, cos(a) * 12]), t = World.through(vadd(this.pos, [0, 1.5, 0]), e), g = World.height(this.pos[0] + sin(a) * 6, this.pos[2] + cos(a) * 6, this.pos[1] + 0.8), s = t * 2 + (abs(g - this.pos[1]) < 0.8 ? 1 : 0) - 0.4 * abs(wrapA(a - yawOf(G.player.pos, this.pos)));
      if (s > bs) (bs = s), (best = a);
    }
    return best;
  }
  leads(d, dt) {
    const w = this.want, P = this.path, p = this.pos;
    this.up_ = false;
    // how far along is it?
    while (this.at_ < P.length - 1 && dist2(P[this.at_], p) < 2.1) this.at_++;
    const T = P[this.at_], last = this.at_ === P.length - 1, e = dist2(T, p);
    if (last && e < 1.5) {
      this.mode = 'dig';
      this.mT = 2.7;
      this.play(this.moves.scrape, 6);
      return;
    }
    if ((this.restT -= dt) < 0 || d > 13) {
      this.mode = 'wait';
      this.mT = d > 13 ? 0.6 : 1.6;
      this.callT = 0.5;
      if (T.brink) Snd.play('wetherTap', { p, v: 0.9 });
      return;
    }
    const a = yawOf(p, T), v = (T.brink ? 0.8 : d < 3.4 ? 1.9 : 1.3) * (this.lame ? 0.8 : 1), k = sat(1.3 - abs(wrapA(a - this.yaw)));
    w.yaw = a;
    w.turn = 0.8;
    w.x = sin(lerp(a, this.yaw, 0.3)) * v * k;
    w.z = cos(a) * v * k;
    w.x = sin(a) * v * k;
    this.stuckT = this.stuck > 0.6 ? (this.stuckT || 0) + dt : 0;
    if (this.stuckT > 2) (this.stuckT = 0), this.at_ < P.length - 1 && this.at_++;
  }
  // Where does it lead to? What lies unopened somewhere near, if there is anything; or else some place it knows, and it will scrape there until something comes to light.
  // Squares of 1.4 m, the nearest first, as far as it can walk
  *seeks() {
    const S = WTH_STEP, o = this.pos.slice(), key = (i, j) => (i + 512) * 1024 + j + 512, open = [{ i: 0, j: 0, y: o[1], c: 0, f: null }], seen = new Map([[key(0, 0), open[0]]]), finds = [], far = [];
    for (const n of World.nodes || []) {
      if (!n || !n.items) continue;
      n.items.forEach((q, i) => { if (!(n.flags && n.flags['i' + i]) && q.p && dist2(q.p, o) > 13 && dist2(q.p, o) < 95 && dist2(q.p, G.player.pos) > 9) finds.push(q.p); });
    }
    let n = 0, hit = null;
    const push = q => { let k = open.length; open.push(q); while (k > 0) { const u = (k - 1) >> 1; if (open[u].c <= q.c) break; open[k] = open[u]; k = u; } open[k] = q; };
    const pop = () => { const top = open[0], q = open.pop(); if (open.length) { let k = 0; for (;;) { let u = 2 * k + 1; if (u >= open.length) break; if (u + 1 < open.length && open[u + 1].c < open[u].c) u++; if (open[u].c >= q.c) break; open[k] = open[u]; k = u; } open[k] = q; } return top; };
    while (open.length && n++ < 5200) {
      const q = pop();
      if (q.shut) continue;
      q.shut = true;
      const x = o[0] + q.i * S, z = o[2] + q.j * S;
      const near = finds.find(f => dist2(f, [x, 0, z]) < 1.6 && abs(f[1] - q.y) < 1.6);
      if (near) {
        hit = q;
        this.find_ = null;
        break;
      }
      if (q.c > 27 && q.c < 52 && !q.brink) far.push(q);
      if (q.c > (finds.length ? 120 : 52)) break;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        if (!a && !b) continue;
        const k = key(q.i + a, q.j + b), was = seen.get(k), l = S * hyp(a, b);
        if (was && was.c <= q.c + l) continue;
        const u = x + a * S, v = z + b * S, g = World.height(u, v, q.y + 0.35);
        if (abs(g - q.y) > 0.62 * l || g < -0.55 || World.gulf(u, v, World.land(u, v))) continue;
        const c = World.collide(u, v, 0.5, -1e9, 1e9, g, 0, 2.4);
        if (hyp(c[0] - u, c[1] - v) > 0.12) continue;
        let brink = false;
        for (let e = 0; e < 4 && !brink; e++) if (World.height(u + [1.5, -1.5, 0, 0][e], v + [0, 0, 1.5, -1.5][e], g + 0.4) < g - 1.7) brink = true;
        const s = { i: q.i + a, j: q.j + b, y: g, c: q.c + l * (brink ? 2.6 : g < -0.12 ? 1.5 : 1), f: q, brink };
        seen.set(k, s);
        push(s);
      }
      yield;
    }
    if (!hit && far.length) (hit = far[floor(random() * far.length)]), (this.find_ = true);
    if (!hit) return void (this.path = null);
    const P = [];
    for (let q = hit; q; q = q.f) P.push(Object.assign([o[0] + q.i * S, q.y, o[2] + q.j * S], { brink: q.brink }));
    this.path = P.reverse().filter((q, i, l) => i % 2 === 0 || q.brink || i === l.length - 1);
  }
  // what it has scraped clear
  digs() {
    const p = vadd(this.pos, [sin(this.yaw) * 1.5, 0, cos(this.yaw) * 1.5]), n = World.node;
    p[1] = World.height(p[0], p[2], this.pos[1] + 0.6);
    FX.dust(p, 12, 0.6);
    if (this.find_ && n && typeof Life !== 'undefined') Life.lay(n, { id: 'nacre', amount: 90, p }, 'wether', (Life.on && Life.on.get(n.id)) || []);
    this.find_ = null;
    this.led = true;
    this.note(1, 1.04);
    if (Story.moment) Story.moment('led:wether', { ttl: 9, valid: () => !this.wronged });
  }
  // it is warm in there
  touched() {
    if (this.petted) return;
    this.petted = true;
    const p = G.player;
    p.healT = max(p.healT || 0, p.maxHp * 0.6);
    if (p.flask < p.maxFlask) p.flask++;
    this.lampK = 1.7;
    this.clip = null;
    this.play(this.moves.bows, 6);
    this.mT = max(this.mT, 3.6);
    Snd.play('wetherHum', { p: this.sk.P[3], v: 1 });
    this.note(0.5, 0.94);
    FX.embers(this.sk.P[2], 14, 0.8);
    if (Story.moment) Story.moment('touch:wether', { ttl: 8 });
  }
  // ───── until it is struck
  hurt(d, poise, h) {
    if (this.dead) return 'none';
    // (while the bell cracks nothing gets at it that would count)
    if (this.wronged) return super.hurt(this.state === 'notice' ? d * 0.25 : d, this.state === 'notice' ? 0 : poise, h);
    if (this.state === 'notice') return 'none';
    this.wrongs++;
    this.bleed(h);
    if (this.wrongs === 1) {
      // once
      this.hp -= min(d, this.maxHp * 0.12);
      this.lame = true;
      this.lampK = 0.86;
      this.shove(h, 1);
      this.clip = null;
      this.play(this.moves.flinch, 16);
      this.sorryT = 7;
      Snd.play('wetherBleat', { p: this.sk.P[6], v: 1.2, r: 0.9 });
      this.mode = this.mode === 'lead' ? 'wait' : this.mode;
      this.mT = max(this.mT, 6);
      return 'flesh';
    }
    this.wrong();
    return 'flesh';
  }
  wrong() {
    if (this.wronged) return;
    this.wronged = true;
    this.still = this.cold = false;
    this.mode = 'wrath';
    this.path = this.ways = null;
    this.clip = null;
    this.hp = min(this.maxHp, this.hp + this.maxHp * 0.1);
    if (Story.moment) Story.moment('wrong:wether', { ttl: 8, valid: () => !this.dead });
    super.rouse(true);
    this.set('notice');
    this.play(this.moves.notice, 10);
  }
  // It wants you to go over the edge as it did. But whoever stands there, and does nothing more to it, for as long as it takes: that it has not seen before
  forgives() {
    this.wronged = false;
    this.still = this.cold = true;
    this.roused = false;
    this.mind.reset();
    this.mode = 'leave';
    this.goAway = undefined;
    this.mT = 9;
    this.set('calm');
    if (G.token === this) G.token = null;
    if (G.player.lock === this) G.unlock();
    this.note(0.7, 0.94);
    this.lampK = 1.4;
    this.gift = { t: 0, p: this.sk.P[33].slice(), from: this.sk.P[33].slice() };
    if (Story.moment) Story.moment('spare:wether', { ttl: 9 });
  }
  // one of its lights changes sides
  giving(dt) {
    const g = this.gift, p = G.player;
    if (!g) return;
    g.t += dt;
    const k = smooth(0.6, 2.4, g.t), a = g.t * 2.2, to = [p.pos[0] + 0.5 * sin(a), p.pos[1] + 1.35 + 0.1 * sin(g.t * 3), p.pos[2] + 0.5 * cos(a)];
    g.p = vadd(vlerp(g.from, to, k), [0, 1.1 * sin(PI * k), 0]);
    const f = 1 - smooth(5.6, 6.4, g.t);
    FX.glows.push({ p: g.p, s: 0.5 * f, c: [1.0 * f, 0.68 * f, 0.26 * f] }, { p: g.p, s: 0.12, c: [2.4 * f, 1.9 * f, 1.0 * f] });
    if (k >= 1 && !g.paid) {
      g.paid = true;
      Growth.earn(round(Bestiary.defs.wether.nacre * 1.6));
      p.healT = max(p.healT || 0, p.maxHp);
      if (p.flask < p.maxFlask) p.flask++;
      Snd.play('wetherHum', { p: p.pos, v: 1 });
    }
    if (g.t > 6.4) this.gift = null;
  }
  onHook(h) {
    if (this.wronged) return super.onHook(h);
    this.hurt(1, 1, { p: this.core(), dir: dirY(yawOf(G.player.pos, this.pos)) });
    return 'slip';
  }
  onShove(o) {
    if (this.wronged) super.onShove(o);
  }
  onSling() {}
  fight(dt) {
    // it may be that you have put it down, whatever it was, and stand there
    this.meek = this.halt > 0.4 && G.time - (this.hurtAt || -9) > 5 ? (this.meek || 0) + dt : 0;
    if (this.meek > (this.balks ? 5 : 11) && !(this.clip && this.clip.name === 'balk' && this.ct < 1.4)) return this.forgives();
    super.fight(dt);
  }
  shove(h, f) {
    super.shove(h, f);
    if (!this.wronged) return;
    if (this.balkT && G.time - this.balkT < 3) (this.fooled = (this.fooled || 0) + 1), (this.balkT = 0);
    this.hurtAt = G.time;
  }
  // ───── what happens in its moves
  over(P, dt) {
    const m = this.clip, t = this.ct, p = G.player;
    if (!m) return;
    if (m.scrapes) m.scrapes.forEach((c, i) => this.at(c, 'scr' + i, () => { const q = this.steps.f[1].p; Snd.play('wetherScrape', { p: q, v: 0.9, r: rnd(0.93, 1.07) }); FX.dust(q, 6, 0.4); }));
    if (m.digs) this.at(m.digs, 'digs', () => this.digs());
    if (m.cracks) this.at(m.cracks, 'crack', () => { Snd.play('wetherCracks', { p: this.sk.P[9], v: 1.2 }); this.bellV = 9; });
    if (m.quenches) this.lampK = min(this.lampK, 1 - smooth(m.quenches[0], m.quenches[1], t));
    if (this.state !== 'attack') return;
    if (this.minds(m, t)) return;
    if (m.stamps) this.at(m.stamps, 'stamp', () => this.lands_(1.45, m, 1.1));
    if (m.lands4) this.at(m.lands4, 'land4', () => this.lands_(0, m, 1.5));
    if (m.kicks) this.at(m.kicks, 'kick', () => this.kicks_(m));
    if (m.rings) m.rings.forEach((c, i) => this.at(c, 'ring' + i, () => this.note(1, [1, 0.94, 1.02][i])));
    if (m.runs) this.at(m.runs, 'runs', () => this.call(m));
    if (m.fades) this.fading = t > m.fades[0] && t < m.fades[1];
    if (m.fades) this.at(1.5, 'goes', () => this.elsewhere());
    if (m.sheds) m.sheds.forEach((c, i) => this.at(c, 'shed' + i, () => this.sheds_(m, i)));
    if (m.name === 'charge' && t > 1.0 && t < 2.3) {
      Snd.run(this, 'wetherRush', this.pos, 1, 1);
      if (random() < dt * 20) FX.dust([this.pos[0], this.pos[1], this.pos[2]], 2, 0.4);
    }
    void p;
  }
  // Somebody stands there, and does not run. It cannot do it, then; not until it has been made a fool of twice
  minds(m, t) {
    if (this.halt < 0.45 || (this.fooled || 0) > 1 || G.time - (this.hurtAt || -9) < 5 || !m.dmg || m.runs || m.sheds) return false;
    const d = this.dist();
    if (m.name === 'charge' ? t < 0.95 || t > 2 || d > 3.6 || d < 1.6 : t < this.peak - 0.06 || t > m.hit[0][0] || d > 5) return false;
    this.balkT = G.time;
    this.balks = (this.balks || 0) + 1;
    this.perform('balk', { sure: true });
    this.want.yaw = yawOf(this.pos, G.player.pos);
    Snd.play('wetherBalk', { p: this.pos, v: 1 });
    FX.dust(this.pos, 14, 0.8);
    this.note(1, 1.03);
    return true;
  }
  lands_(ahead, m, r) {
    const q = vadd(this.pos, [sin(this.yaw) * ahead, 0, cos(this.yaw) * ahead]);
    q[1] = World.height(q[0], q[2], this.pos[1] + 0.6);
    Impact.land(q, 2, { snd: 'wetherStamp' });
    FX.dust(q, 10, 0.7);
    G.shake(0.25);
    if (this.blast(q, r, { dmg: m.dmg * (this.might || 1) }) === 'hit') this.mind.tell('landed');
  }
  kicks_(m) {
    const p = G.player, a = yawOf(this.pos, p.pos);
    if (this.dist() > 2.2 || abs(wrapA(a - this.yaw - PI)) > 0.8 || abs(p.pos[1] - this.pos[1]) > 1.6) return;
    if (p.takeHit({ dmg: m.dmg * (this.might || 1), kind: 'heavy', foe: this, parry: true, from: this.pos }) === 'hit') (this.shoving = { t: 0.34, a, v: 8 }), this.mind.tell('landed');
  }
  onLanded(m) {
    if (m.shoves) this.shoving = { t: 0.34, a: this.yaw, v: m.shoves };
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
  // four hundred lights, or a few of them
  sheds_(m, i) {
    const p = G.player, a0 = yawOf(this.pos, p.pos) + (i - 1.5) * 0.5;
    Snd.play('wetherShed', { p: this.sk.P[2], v: 0.9, r: rnd(0.94, 1.08) });
    for (const s of [-1, 1]) {
      let a = a0 + s * rnd(0.1, 1.1);
      const r = rnd(2.4, 5.6), T = rnd(0.6, 0.9);
      if (this.halt > 0.3 && abs(r - this.dist()) < 1.6 && abs(wrapA(a - yawOf(this.pos, p.pos))) * r < 1.4) a += s * 1.6 / r;
      const from = this.sk.P[28 + ((i * 6 + (s > 0 ? 3 : 0)) % 24)].slice(), to = [this.pos[0] + sin(a) * r, 0, this.pos[2] + cos(a) * r];
      to[1] = World.height(to[0], to[2], this.pos[1] + 1);
      this.embers_.push({ p: from, v: [(to[0] - from[0]) / T, (to[1] - from[1]) / T + 4.9 * T, (to[2] - from[2]) / T], t: 0, T, dmg: m.dmg, s: random() * 9 });
    }
  }
  burning(dt) {
    const p = G.player;
    for (const e of this.embers_) {
      e.t += dt;
      if (e.t < e.T) {
        e.v[1] -= 9.8 * dt;
        for (const c of [0, 1, 2]) e.p[c] += e.v[c] * dt;
      } else if (!e.on) (e.on = 0.01), FX.embers(e.p, 5, 0.5);
      else e.on += dt;
      const k = e.on ? (e.on < 0.9 ? 0.6 + 0.4 * sin(e.on * 30) : 1) * (1 - smooth(3.4, 4, e.on)) : 1;
      FX.glows.push({ p: vadd(e.p, [0, 0.1, 0]), s: 0.34 * k, c: [1.1 * k, 0.72 * k, 0.26 * k] }, { p: vadd(e.p, [0, 0.1, 0]), s: 0.09, c: [2.2 * k, 1.7 * k, 0.9 * k] });
      if (e.on > 0.25 && !e.done && dist2(e.p, p.pos) < 0.8 && abs(e.p[1] - p.pos[1]) < 1.2) {
        e.done = true;
        FX.flash(e.p, 1.4, [2.4, 1.6, 0.6], 0.14);
        p.takeHit({ dmg: e.dmg * (this.might || 1), kind: 'light', foe: this, parry: false, from: e.p });
      }
    }
    this.embers_ = this.embers_.filter(e => !e.done && !(e.on > 4));
  }
  // where is the bell now?
  elsewhere() {
    const p = G.player, back = G.cam.yaw + PI;
    let best = null;
    for (let i = 0; i < 14; i++) {
      const a = back + rnd(-1.5, 1.5), r = rnd(7.5, 11), x = p.pos[0] + sin(a) * r, z = p.pos[2] + cos(a) * r, g = World.height(x, z, p.pos[1] + 0.8), c = World.collide(x, z, 0.6, -1e9, 1e9, g, 0, 2.4);
      if (abs(g - p.pos[1]) > 1.2 || World.gulf(x, z, World.land(x, z)) || hyp(c[0] - x, c[1] - z) > 0.1 || World.through([x, g + 1.2, z], [p.pos[0], p.pos[1] + 1.2, p.pos[2]]) < 1) continue;
      const s = random() - 0.4 * abs(wrapA(a - back));
      if (!best || s > best.s) best = { s, x, z, g };
    }
    if (!best) return;
    this.pos = [best.x, best.g, best.z];
    this.yaw = this.want.yaw = yawOf(this.pos, p.pos);
    this.v[0] = this.v[1] = 0;
    this.stand();
    for (let i = 0; i < 3; i++) G.after(0.1 + i * 0.42, () => !this.dead && !this.gone && Snd.play('wetherCracked', { p: vadd(this.pos, [rnd(-6, 6) * (2 - i), 2, rnd(-6, 6) * (2 - i)]), v: 0.8, r: rnd(0.94, 1.04) }));
  }
  // ───── the four hundred
  call(m) {
    const p = G.player, b = typeof Place !== 'undefined' && Place.brink(), a = b ? atan2(b.n[0], b.n[1]) : yawOf(this.pos, p.pos) + rnd(-0.4, 0.4);
    this.runA = a;
    this.runT = 0;
    this.runM = m;
    Snd.play('wetherFlock', { p: p.pos, v: 1.2 });
    if (Story.moment) Story.moment('flock:wether', { ttl: 4, valid: () => this.runT < 3 });
    this.flockOf.forEach((q, i) => {
      const side = ((i % 5) - 2) * 1.55 + rnd(-0.5, 0.5), back = 13 + floor(i / 5) * 2.4 + rnd(-0.8, 0.8);
      q.on = 1;
      q.kind = 'run';
      q.yaw = a;
      q.v = rnd(7.4, 8.6);
      q.x = p.pos[0] - sin(a) * back + cos(a) * side;
      q.z = p.pos[2] - cos(a) * back - sin(a) * side;
      q.y = World.height(q.x, q.z, p.pos[1] + 1);
      q.hit = false;
      q.t = 0;
      q.life = rnd(3.6, 4.3);
    });
  }
  herd(dt) {
    const p = G.player, gentle = !this.wronged && !this.dead && /lead|wait|dig|done/.test(this.mode);
    this.runT = (this.runT || 0) + dt;
    // Follow it for long enough, and you are not the only one who does
    if (gentle && (this.addT = (this.addT === undefined ? 14 : this.addT) - dt) < 0) {
      this.addT = rnd(4, 7);
      const q = this.flockOf.find(q => !q.on);
      if (q && this.flockOf.filter(q => q.on).length < 8) {
        const a = G.cam.yaw + PI + rnd(-0.9, 0.9), r = rnd(5, 8);
        Object.assign(q, { on: 1, kind: 'walk', x: p.pos[0] + sin(a) * r, z: p.pos[2] + cos(a) * r, yaw: p.yaw, v: 0, t: 0, life: 1e9, side: rnd(-2.6, 2.6), back: rnd(1.4, 5) });
        q.y = World.height(q.x, q.z, p.pos[1] + 1);
      }
    }
    let n = 0;
    for (const q of this.flockOf) {
      if (!q.on) continue;
      q.t += dt;
      let sheer = 1;
      if (q.kind === 'run') {
        const dx = p.pos[0] - q.x, dz = p.pos[2] - q.z, s = sin(q.yaw), c = cos(q.yaw), on = dx * s + dz * c, off = dx * c - dz * s;
        // whoever stands still they go round
        if (this.halt > 0.25 && on > -0.5 && on < 4 && abs(off) < 1.5) { const k = -sign(off || 1) * 5.2 * (1 - on / 5) * dt; q.x += c * k; q.z -= s * k; }
        else if (this.halt <= 0.25 && on > 0 && on < 5 && abs(off) < 3) { const k = clamp(off, -1, 1) * 1.6 * dt; q.x += c * k; q.z -= s * k; }
        q.x += s * q.v * dt;
        q.z += c * q.v * dt;
        if (!q.hit && this.halt <= 0.25 && hyp(dx, dz) < 0.62 && abs(p.pos[1] - q.y) < 1.3 && this.runM) {
          q.hit = true;
          const r = p.takeHit({ dmg: this.runM.dmg * (this.might || 1), kind: 'light', foe: this, parry: false, from: [q.x, q.y, q.z] });
          if (r === 'hit') this.shoving = { t: 0.4, a: q.yaw, v: 6.5 };
        }
        sheer = 1 - 0.62 * smooth(0, 0.5, q.t) * (1 - smooth(q.life - 0.7, q.life, q.t));
        if (q.t > q.life) q.on = 0;
      } else {
        // beside you, and a little behind
        const T = [p.pos[0] - sin(p.yaw) * q.back + cos(p.yaw) * q.side, p.pos[2] - cos(p.yaw) * q.back - sin(p.yaw) * q.side], dx = T[0] - q.x, dz = T[1] - q.z, l = hyp(dx, dz), want = l > 0.8 ? min(3.4, l * 0.8) : 0;
        q.v = damp(q.v, want, 3, dt);
        if (q.v > 0.1) q.yaw += clamp(wrapA(atan2(dx, dz) - q.yaw), -2.4 * dt, 2.4 * dt);
        q.x += sin(q.yaw) * q.v * dt;
        q.z += cos(q.yaw) * q.v * dt;
        q.fade = damp(q.fade === undefined ? 0 : q.fade, gentle ? 1 : 0, gentle ? 0.6 : 3, dt);
        sheer = 1 - 0.34 * q.fade * (this.mode === 'done' ? 1.35 : 1);
        if (!gentle && q.fade < 0.03) (q.on = 0), (q.fade = 0);
      }
      const g = World.height(q.x, q.z, q.y + 0.8);
      q.y = damp(q.y, g, 12, dt);
      q.ph += dt * (0.6 + q.v * 0.42);
      const hop = q.v > 4 ? abs(sin(q.ph * PI)) * 0.26 : 0.03 * abs(sin(q.ph * PI * 2)), nod = q.v > 4 ? 0.26 * cos(q.ph * PI) : 0.04 * sin(q.ph * PI * 2);
      q.act.hide = false;
      q.act.sheer = clamp(sheer, 0.3, 0.97);
      q.act.m = m4trs([q.x, q.y + hop, q.z], qmul(qaxis(0, 1, 0, q.yaw), qaxis(1, 0, 0, nod)), q.s);
      if (q.kind === 'run' && q.t < q.life - 0.4) FX.glows.push({ p: [q.x + sin(q.yaw) * 0.5, q.y + 0.85 + hop, q.z + cos(q.yaw) * 0.5], s: 0.2, c: [0.5, 0.36, 0.16] });
      n++;
    }
    for (const q of this.flockOf) if (!q.on) q.act.hide = true;
    if (n && this.runT < 3.4 && this.wronged) Snd.run(this.act, 'wetherHooves', p.pos, 1, 1);
  }
  // ───── how it goes
  travel(dt) {
    this.lit = this.lit === undefined ? 1 : this.lit;
    super.travel(dt);
    // nobody bumps into it by accident
  }
  die(h) {
    super.die(h);
    this.still = false;
    this.quiet = true;
    // whatever was in its wool goes up, one after another
    this.lampK = 0;
    for (let i = 0; i < 16; i++) G.after(0.6 + i * 0.16, () => !this.gone && FX.embers(this.sk.P[28 + ((i * 5) % 24)], 3, 0.9));
  }
  breakOpen(t) {
    if (!this.wronged) return;
    super.breakOpen(t);
  }
  // ───── the body
  core() {
    return this.sk.P[2].slice();
  }
  vital() {
    return this.sk.P[3].slice();
  }
  headP() {
    return this.sk.P[6];
  }
  lockP() {
    return vlerp(this.sk.P[3], this.sk.P[6], 0.4);
  }
  reaches() {
    return true;
  }
  caps() {
    const K = this.sk, P = K.P, L = [[P[1], P[3], 0.3, 'body'], [P[4], P[5], 0.13, 'neck'], [P[6], K.attach(6, [0, 3.06, 1.2]), 0.13, 'head']];
    [['legFL', 12], ['legFR', 16], ['legHL', 20], ['legHR', 24]].forEach(([id, b]) => !this.lost[id] && L.push([P[b + 1], P[b + 2], 0.1, id], [P[b + 2], P[b + 3], 0.09, id]));
    return L;
  }
  weapon(m) {
    const K = this.sk;
    if (m.horns) return [K.attach(6, [0.16, 3.2, 0.92]), K.attach(6, [-0.16, 3.2, 0.92]), m.name === 'charge' ? 0.42 : 0.3];
    return [K.P[3], K.P[6], 0.3];
  }
  standing(B, dt) {
    const S = this.sway, at = (k, i = 0) => WTH.at(k, i), g = !this.wronged && this.mode === 'graze' && !this.up_ && this.state === 'calm' ? 1 : 0, l = !this.wronged && (this.mode === 'wait' || this.mode === 'look' || this.mode === 'done' || (this.mode === 'graze' && this.up_)) ? 1 : 0;
    this.gz = damp(this.gz || 0, g, 1.6, dt);
    this.lk = damp(this.lk || 0, l, 2.6, dt);
    if (this.gz > 0.003) for (let i = 0; i < B.length; i++) B[i] = lerp(B[i], WTH_GRAZE[i], this.gz);
    if (this.lk > 0.003) for (let i = 0; i < B.length; i++) B[i] = lerp(B[i], WTH_LOOK[i], this.lk);
    B[at('ears')] += 0.16 * S.n(3, 0.7);
    B[at('ears', 1)] += 0.14 * S.n(4, 0.9);
    B[at('neck')] += 0.03 * S.n(5, 0.3) + (this.gz > 0.5 ? 0.07 * max(0, sin(G.time * 2.3)) : 0);
    B[at('neck', 2)] += 0.05 * S.n(6, 0.4);
    B[at('jaw')] += this.gz > 0.5 ? 0.3 * max(0, sin(G.time * 5.2)) : 0;
    B[at('tail')] += 0.3 * S.n(7, 1.2);
    if (this.slow && this.mode === 'lead') B[at('neck')] += 0.22 + 0.1 * S.n(8, 0.2); // it looks where it treads
  }
  // where a joint of its wool would be if nothing blew: up, and with every breath a little apart
  woolAt(i, k) {
    const K = this.sk, b = 28 + i * 3, w = this.p('wool'), sh = this.p('shake'), from = K.par[b], a = K.attach(from, K.b[b + k]), base = K.attach(from, K.b[b]), t = G.time;
    return [lerp(base[0], a[0], w) + (0.05 * k) * sin(t * 0.9 + i) + sh * 0.16 * k * sin(t * 31 + i * 2), lerp(base[1], a[1], w) + 0.02 * k * sin(t * 0.7 + i * 1.7), lerp(base[2], a[2], w) + (0.05 * k) * cos(t * 0.8 + i * 1.3) + sh * 0.16 * k * cos(t * 29 + i)];
  }
  shape(P, dt) {
    const K = this.sk, p = (k, i = 0) => P[WTH.at(k, i)], S = this.sway, y = this.yaw, s = sin(y), c = cos(y), F = this.steps.f, sh = p('shake'), t = G.time;
    this.shoved(dt);
    this.burning(dt);
    const sp = hyp(this.v[0], this.v[1]), ph = this.steps.ph * TAU, bob = 0.03 * min(1, sp) * sin(ph * 2) + 0.012 * S.b, rk = sh * 0.09 * sin(t * 27);
    // its back lies on its legs: what one foot does goes through all of it
    const q = qmul(qaxis(0, 1, 0, y), qmul(qaxis(1, 0, 0, p('pitch') + this.lean[1] * 0.5), qaxis(0, 0, 1, p('roll') + rk - this.lean[0] * 0.6 + 0.02 * min(1, sp) * sin(ph)))), H = [0, 2.3, 0], o = qrot(q, H);
    K.root([this.pos[0] - o[0] + s * p('z'), this.pos[1] + 2.3 + p('y') + bob - o[1], this.pos[2] - o[2] + c * p('z')], q);
    const e = this.wronged || /look|wait|done/.test(this.mode) ? clamp(wrapA(yawOf(this.pos, G.player.pos) - y), -1.9, 1.9) : 0;
    this.gazeA = damp(this.gazeA || 0, this.dead || this.state === 'open' || (this.state === 'attack' && this.clip && this.clip.horns) ? 0 : e, 3.2, dt);
    const tn = p('turn') + this.gazeA * 0.62, th = p('turn', 1) + this.gazeA * 0.38, br = 0.02 * S.b;
    K.bend(1, 0, -this.w * 0.06);
    K.bend(2, br, this.w * 0.05 + tn * 0.05);
    K.bend(3, -br, this.w * 0.05 + tn * 0.06);
    K.bend(4, p('neck'), tn * 0.45, rk);
    K.bend(5, p('neck', 1), tn * 0.45, rk * 2);
    K.bend(6, p('neck', 2) + 0.03 * sin(ph * 2) * min(1, sp), th + tn * 0.05, rk * 3);
    K.bend(7, 0, -p('ears'), -p('ears', 1));
    K.bend(8, 0, p('ears'), p('ears', 1));
    K.bend(11, 0.5 * max(0, p('jaw')));
    K.bend(10, 0.1 * S.n(9, 0.5), p('tail'));
    // the bell hangs, and swings with what it does
    this.bellV += (-22 * sin(this.bellA) - 1.6 * this.bellV + clamp(this.w * 1.4 + (this.lean[1] - (this.leanO || 0)) / max(dt, 1e-3) * 1.2, -9, 9)) * dt;
    this.leanO = this.lean[1];
    const was = this.bellA;
    this.bellA = clamp(this.bellA + this.bellV * dt, -1, 1);
    if (was * this.bellA < 0 && abs(this.bellV) > 1.5 && G.time - (this.rung || 0) > 0.9 && !this.dead) (this.rung = G.time), Snd.play(this.wronged ? 'wetherCracked' : 'wetherBell', { p: K.P[9], v: min(0.5, abs(this.bellV) * 0.07), r: rnd(0.985, 1.015) });
    K.fk(1, 12);
    const pit = -p('neck') - p('pitch');
    K.R[9] = qmul(qaxis(0, 1, 0, y), qaxis(1, 0, 0, this.bellA));
    void pit;
    // four legs
    const lead = this.slow && sp > 0.15;
    for (let i = 0; i < 4; i++) {
      const hind = i > 1, sg = i % 2 ? -1 : 1, b = 12 + i * 4, L = hind ? WTH_HIND : WTH_FORE, f = F[i], up = hind ? p('hind') : p('fore') + (i === 1 ? p('paw') : 0), on = hind ? -p('hind', 1) : p('fore', 1) + (i === 1 ? p('paw', 1) : 0), spl = hind ? 0 : p('splay');
      let g = [f.p[0], f.p[1], f.p[2]];
      // it tries the ground first, and then it trusts it
      if (lead && !f.on && !hind) {
        const u = f.u, k = u < 0.55 ? 1 : u < 0.7 ? 1 - smooth(0.55, 0.68, u) : 0.45 * sin(PI * smooth(0.7, 1, u)), gy = World.sole(f.p[0], f.p[2]);
        g[1] = gy + max(0, f.p[1] - gy) * k;
        if (u > 0.66 && !f.tried) (f.tried = true), Snd.play('wetherTap', { p: g, v: 0.35, r: rnd(0.95, 1.1) });
      } else if (f.on) f.tried = false;
      if (up || on || spl) g = [g[0] + s * (on + spl * 0.55) + c * sg * spl * 0.42, g[1] + max(0, up), g[2] + c * (on + spl * 0.55) - s * sg * spl * 0.42];
      this.leg(i, b, L, sg, g, f, hind, up, dt);
    }
    for (const t_ of this.tufts) t_.step(dt, t, -99);
    // it stands in the white, or the white in it
    const w = this.state === 'attack' && this.clip && this.clip.fades ? (this.fading ? 1 : 0) : this.mode === 'leave' ? this.white : 0;
    this.white = this.mode === 'leave' ? this.white : damp(this.white, w, 4, dt);
    this.act.sheer = this.white > 0.02 ? min(0.98, this.white) : 0;
    this.act.noShadow = this.white > 0.7;
  }
  leg(i, b, L, sg, g, f, hind, up, dt) {
    const K = this.sk, B = K.b, par = K.par[b], S = K.attach(par, B[b]), Rp = K.R[0], q = v => qrot(Rp, [v[0] * sg, v[1], v[2]]), sub = (a, c) => [L[a][0] - L[c][0], L[a][1] - L[c][1], L[a][2] - L[c][2]];
    const lu = vlen(sub(1, 0)), ll = vlen(sub(2, 1)), lc = vlen(sub(3, 2)), air = sat(1 - (f.on ? 1 : 0) + (up > 0.05 ? 1 : 0));
    this.airs4 = this.airs4 || [0, 0, 0, 0];
    this.airs4[i] = damp(this.airs4[i], air, 12, dt);
    const a = this.airs4[i], s = sin(this.yaw), c = cos(this.yaw), foot = [g[0] - s * 0.06 * (1 - a), g[1] + 0.25 - 0.03 * a, g[2] - c * 0.06 * (1 - a)];
    // the cannon stands over the foot, leans with the leg, and folds when it is lifted
    let up_ = vnorm(vlerp(vnorm(q(sub(2, 3))), vnorm(vsub(S, foot)), 0.62));
    if (a > 0.01) up_ = vnorm(vadd(up_, [s * 0.55 * a * (hind ? -0.4 : 1), 0, c * 0.55 * a * (hind ? -0.4 : 1)]));
    let J = vmad(foot, up_, lc), D = vsub(J, S), l = vlen(D);
    const most = (lu + ll) * 0.995;
    if (l > most) (J = vmad(S, D, most / l)), (l = most);
    const least = abs(lu - ll) + 0.05;
    if (l < least) (J = vmad(S, l > 1e-3 ? D : [0, -1, 0], least / (l || 1))), (l = least);
    const d = vmul(vsub(J, S), 1 / l), x = (lu * lu - ll * ll + l * l) / (2 * l), h = sqrt(max(0, lu * lu - x * x)), pole = qrot(Rp, [0.12 * sg, 0, hind ? 1 : -1]), n = vnorm(vsub(pole, vmul(d, vdot(pole, d)))), E = vmad(vmad(S, d, x), n, h), Ft = vadd(foot, [0, 0, 0]);
    const set = (j, P_, bind, way) => { vcopy(K.P[j], P_); K.R[j] = qmul(qfromTo(vnorm(q(bind)), vnorm(way)), Rp); };
    set(b, S, sub(1, 0), vsub(E, S));
    set(b + 1, E, sub(2, 1), vsub(J, E));
    set(b + 2, J, sub(3, 2), vsub(Ft, J));
    vcopy(K.P[b + 3], vmad(J, vnorm(vsub(Ft, J)), lc));
    K.R[b + 3] = qmul(qaxis(0, 1, 0, this.yaw), qaxis(1, 0, 0, 0.9 * a + (f.pit || 0) * 0.5));
  }
  // ───── what shines
  glowing(dt) {
    const K = this.sk, k0 = this.dead ? 0 : this.wronged ? min(this.lampK, 1) : this.lampK;
    this.lit = damp(this.lit === undefined ? 1 : this.lit, k0, this.wronged ? 9 : 1.6, dt);
    this.act.em = 2.1 * max(0.06, this.lit) * (0.92 + 0.08 * n1(G.time * 2.1 + this.seed)) + this.burnV * 20;
    this.act.emc = [1, 0.86, 0.62];
    const vis = 1 - this.white;
    if (this.act.hide || this.gone) return;
    if (this.lit > 0.03 && vis > 0.05) for (let i = 0; i < 8; i++) {
      // (they go out one after another)
      const f = sat(this.lit * 8 - i) * vis * (0.8 + 0.2 * n1(G.time * 1.7 + i * 5));
      if (f > 0.02) FX.glows.push({ p: vadd(K.P[30 + i * 3], [0, 0.34, 0]), s: 0.42, c: [0.4 * f, 0.27 * f, 0.1 * f] });
    }
    // two slots in the dark
    const e = this.wronged ? 1.4 : 0.6;
    for (const s of [1, -1]) FX.glows.push({ p: K.attach(6, [s * 0.11, 3.254, 0.98]), s: this.wronged ? 0.17 : 0.09, c: [0.9 * e * vis, 0.45 * e * vis, 0.1 * e * vis] });
    // and it brings the weather with it
    if (this.wronged && !this.dead) G.murk = max(G.murk || 0, min(1.9, (this.fogT = min(3, (this.fogT || 0) + dt)) * 0.7));
  }
  lights(L) {
    const k = this.lit * (1 - this.white);
    if (k > 0.05) L.push({ p: vadd(this.sk.P[2], [0, 1.4, 0]), c: [3.2 * k, 2.15 * k, 0.85 * k], r: 9, v: 1 });
  }
  voice(what, m, o) {
    if (!this.wronged && what !== 'hurt') return;
    super.voice(what, m, o);
  }
}
if (typeof Wounds !== 'undefined')
  Wounds.body('wether', {
    blood: 'brine',
    inside: 'drowned',
    tough: 1,
    where: { layer: { FELT: 'cloth', NACRE: 'shell' } },
    parts: [
      { id: 'legFL', bone: 14, hp: 90 },
      { id: 'legFR', bone: 18, hp: 90 },
      { id: 'legHL', bone: 22, hp: 90 },
      { id: 'legHR', bone: 26, hp: 90 },
      { id: 'head', bone: 6, only: 'dead' },
    ],
    cleave: false,
  });
Bestiary.add('wether', {
  name: 'Wether',
  cls: Wether,
  packs: ['foe_wether'],
  cost: 4,
  regions: { shoal: 1, parish: 1, kelp: 1, vents: 1 },
  tags: ['elite'],
  nacre: 64,
});
