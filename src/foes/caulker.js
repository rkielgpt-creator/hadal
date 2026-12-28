// ───────────────────────── the Devil Caulker ─────────────────────────
// The long seam next the keel is called the devil. It is payed with pitch, lying on one's back underneath, between two tides. He was at it when the ship settled.
// He has been no thicker than a hand ever since, and there is no seam too narrow for him. He goes along under floors, face to the planks, stopping leaks. You are one.
//   under a floor  he is blind down there: he goes by your steps and by the light that falls through the boards. Stand still in the dark and he has lost you.
//                  Whatever comes down hard on the planks over him goes through to him; what knocks him loose drops him as far as it is
//   on it          he turns his edge to you, and what is swung at an edge finds nothing
const Beneath = {
  // the underside over (x, z) that is nearest to height y: { y, top, q }. d: only of this deck
  at(x, z, y, d) {
    const c = World.dk.size && World.dk.get(dkKey(x, z));
    let best = null, near = 1.3;
    if (c)
      for (const q of c.plates) {
        const b = q.b;
        if ((d && q.d !== d) || x < b[0] || z < b[1] || x > b[2] || z > b[3] || !dkIn(q.e, x, z)) continue;
        const top = q.g[0] + q.g[1] * x + q.g[2] * z, u = abs(top - q.t - y);
        if (u < near) (near = u), (best = { y: top - q.t, top, q });
      }
    return best;
  },
  // boards, gratings and ribs have gaps between them. Laid stone has none
  seams: d => !!d && d.mat !== 'stone' && !d.gone,
  // which way a floor leads. Its boards lie across that, and so do the gaps between them
  along(q) {
    for (let j = 0; j < q.e.length; j += 4) if (q.e[j + 3]) return atan2(q.e[j], q.e[j + 1]);
    return q.b[2] - q.b[0] > q.b[3] - q.b[1] ? PI / 2 : 0;
  },
  seam: q => Beneath.along(q) + PI / 2,
};
const CLK_H = 1.13, // his hips, standing
  CLK_GRIP = [[0.98, 0.98], [-0.98, 0.98], [0.42, -1.02], [-0.42, -1.02]], // where hands and feet hold on to the underside
  CLK_IRON = [[-1.33, 0.83, 0], [-1.51, 0.63, 0]], // the irons, from the knuckles to the edge
  CLK_MALL = [[1.12, 0.66, 0.02], [1.44, 0.66, 0.02]];

class Caulker extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'caulker',
      hp: 158,
      stanceMax: 76,
      mass: 0.95,
      flinch: 13,
      r: 0.42,
      heft: 0,
      ripR: 1.5,
      coup: { by: 'ripo', far: 1.45, near: 0.6, eye: 3.2 },
      stagger: 3,
      noticeT: 1.0,
      speed: { walk: 1.5, run: 4.3, side: 1.5, back: 1.7, accel: 9, turn: 5 },
      mind: { near: 1.5, ring: 2.9, react: 0.26, eyes: { range: 9, wide: 1.7, dark: 0.3 }, temper: { bold: 0.55, patient: 0.5, cunning: 0.75, fear: 0.35, tempo: 1.02 }, leash: 22 },
      ...o,
      mesh: 'caulker',
      bones: 'caulkerRig',
      dials: CLK,
      stance: CLK_ON,
      ease: CLK_EASE,
      moves: { ...CLK_MOVES, ...CLK_BELOW },
      loose: { nod: [11, 0.32], bow: [10, 0.3], twist: [13, 0.4], head: [10, 0.3], jaw: [16, 0.35], L: [15, 0.42], R: [16, 0.45], wL: [13, 0.35], wR: [14, 0.35], mal: [15, 0.3], lay: [40, 1], sink: [60, 1], legs: [40, 1], pin: [60, 1], turn: [19, 0.6], uR: [26, 0.7], uL: [26, 0.7] },
      feet: { homes: [[0.34, 0.16], [-0.36, -0.14]], stride: s => 0.75 + 0.3 * s, lift: [0.1, 0.18], reach: 0.2, toe: 0, turn: [0, 0], max: 0.7 },
    });
    this.act.two = true;
    this.act.rim = 0.3;
    const w = 0.84 + 0.3 * abs(n1(this.seed + 2));
    this.act.tint = [w * (1 + 0.06 * n1(this.seed + 5)), w, w * (1 - 0.08 * abs(n1(this.seed + 9)))];
    this.legs2 = this.steps;
    this.grip = new Feet({ homes: CLK_GRIP, phase: [0, 0.5, 0.5, 0], stride: s => 0.7 + 0.34 * s, lift: [0.13, 0.2], reach: 0.3, twist: 0.5, quick: 0.2, max: 0.75, free: 2, toe: 0, run: [9, 10], onStep: (i, f, k) => this.paw(i, f, k) });
    this.beard = new Tail(this.sk, 6, this.sk.b[22].slice(), 22, 3, 0.46, { r: 0.03, grav: -6, drag: 3, stir: 0.05, hint: [0, 0, 1], round: true });
    this.lies = 1.9;
    this.deck = null; // the floor he hangs under
    this.ceil = 0;
    this.mark = null; // where he takes you to be, from below
    this.next = 1; // seconds until he does something about it
    this.sealed = 0; // how often he has gone under in this fight
    this.lit = 0.4;
    this.last = '';
    // his pot of pitch, over a pan of embers. It hangs where he works, and is seen before he is
    this.kettle = { mesh: assets.caulkerPot, m: m4(), em: 1, rim: 0.1, numb: 1 };
    this.acts = [this.act, this.kettle];
    this.hang = { p: this.pos.slice(), v: [0, 0], a: [0, 0], on: false };
    this.settleIn();
    this.stand();
  }
  // where he belongs when nobody is there: under the floor he was put on, or flat on the ground beside his pot, a stain in the shape of a man
  settleIn() {
    const p = this.pos, d = World.deck(p[0], p[2], p[1] + 0.2);
    this.deck = null;
    this.r = 0.42;
    this.dormant = false;
    if (Beneath.seams(d) && this.under(d)) {
      this.state = 'calm';
      this.hang.p = [p[0], this.ceil, p[2]];
      this.hang.on = true;
    } else {
      this.sleep = this.dormant = true;
      this.trig = 3.1;
      this.state = 'idle';
      const a = this.home.yaw + 2.2;
      this.hang.p = [p[0] + sin(a) * 1.35, World.height(p[0] + sin(a) * 1.35, p[2] + cos(a) * 1.35, p[1]), p[2] + cos(a) * 1.35];
      this.hang.on = false;
    }
  }
  reset() {
    this.leave();
    super.reset();
    this.mark = null;
    this.sealed = 0;
    this.settleIn();
    this.stand();
  }
  stand() {
    super.stand();
    if (this.grip) this.grip.fresh = true;
    if (this.beard) this.beard.s.fresh = true;
  }
  dispose() {
    if (G.player.held && this.holds) G.player.release();
    super.dispose();
  }
  // ───── under a floor and out again
  seams() {
    return this.deck || (Beneath.seams(World.deck(this.pos[0], this.pos[2], this.pos[1])) && World.walk(this.pos[0], this.pos[2], this.pos[1]) < -0.35);
  }
  under(d) {
    const u = Beneath.at(this.pos[0], this.pos[2], this.pos[1], d);
    if (!u) return false;
    this.deck = u.q.d;
    this.ceil = u.y;
    this.pos[1] = u.y - 0.1;
    this.yaw = wrapA(this.yaw + PI);
    this.v[0] = this.v[1] = this.push[0] = this.push[1] = 0;
    this.r = 0; // nobody bumps into him there
    this.steps = null;
    this.guardG = this.guard;
    this.guard = this.ease = CLK_UNDER;
    this.grip.fresh = true;
    this.mark = null;
    this.next = rnd(0.5, 1.2);
    return true;
  }
  leave() {
    if (!this.deck) return;
    this.deck = null;
    this.r = 0.42;
    this.yaw = wrapA(this.yaw + PI);
    this.steps = this.legs2;
    this.steps.fresh = true;
    this.guard = CLK_ON;
    this.ease = CLK_EASE;
  }
  // knocked loose: he comes down as flat as he hung there
  drop() {
    const y = this.ceil;
    this.leave();
    this.pos[1] = y - 0.12;
    this.airs = { v: 0, top: this.pos[1], leap: false };
    this.supine = true;
    this.clip = null;
    this.blend.switch(20);
    Snd.play('caulkerPeel', { p: this.pos, v: 1, r: 1.2 });
    FX.dust([this.pos[0], y - 0.05, this.pos[2]], 5, 0.4);
  }
  alights(h, a) {
    super.alights(h, a);
    if (!this.supine || this.dead) return;
    Snd.play('caulkerDoor', { p: this.pos, v: 0.9 });
    // he lies there for as long as it takes to be run through, and gets up as he always does
    this.set('open', 2.1);
    this.open = 1.9;
    this.stance = 0;
    this.clip = null;
  }
  // ───── what he hears through the wood
  hearken(dt) {
    const p = G.player, m = this.mark || (this.mark = [p.pos[0], p.pos[2]]),
      on = !p.dead && !p.climb && World.deck(p.pos[0], p.pos[2], p.pos[1]) === this.deck,
      loud = p.state !== 'move' || p.sp > (Dark.on ? 1.5 : 0.8), k = !on ? 0 : loud ? 8 : Dark.on ? 0 : 2.4;
    if (k) {
      m[0] = damp(m[0], p.pos[0] + (loud ? 0 : 0.35 * this.sway.n(5, 0.5)), k, dt);
      m[1] = damp(m[1], p.pos[2] + (loud ? 0 : 0.35 * this.sway.n(6, 0.5)), k, dt);
      this.lostT = 0;
    } else {
      this.lostT = (this.lostT || 0) + dt;
      if (on) {
        // he goes over it board by board, tapping
        m[0] += this.sway.n(5, 0.3) * dt * 1.1;
        m[1] += this.sway.n(6, 0.3) * dt * 1.1;
      }
    }
    this.on = on;
    this.sure = on && this.lostT < 1.2;
    // every step you take is answered from below
    if (on && loud && !this.dead) {
      this.trod = (this.trod || 0) + p.sp * dt;
      if (this.trod > 0.95 && this.state !== 'attack') {
        this.trod = 0;
        G.after(0.13, () => this.deck && !this.dead && this.tap(0.75));
      }
    }
    return m;
  }
  tap(v = 1, p) {
    const q = p || this.lid(this.mark ? this.mark[0] : this.pos[0], this.mark ? this.mark[1] : this.pos[2]);
    Snd.play('caulkerTap', { p: q, v, r: rnd(0.94, 1.06) });
    FX.dust([q[0], q[1] + 0.02, q[2]], 2, 0.16);
    this.mall = 1;
  }
  // the top of the floor over a place of his
  lid(x, z) {
    const u = Beneath.at(x, z, this.ceil, this.deck);
    return [x, u ? u.top : this.ceil + 0.15, z];
  }
  paw(i, f, k) {
    if (i === 0) Snd.play('caulkerTap', { p: f.p, v: 0.16 + 0.14 * k, r: rnd(1.2, 1.4) });
    else if (random() < 0.4) Snd.play('caulkerPeel', { p: f.p, v: 0.12 + 0.1 * k, r: rnd(1.3, 1.6) });
  }
  // along the underside toward a place, head first, and never past the edge of it
  crawl(dt, x, z, sp) {
    const p = this.pos, d = hyp(x - p[0], z - p[2]), to = atan2(x - p[0], z - p[2]), go = min(sp, d * 3.2);
    let best = null;
    for (const o of [0, 0.5, -0.5, 1.05, -1.05, 1.6, -1.6]) {
      const a = to + o, u = Beneath.at(p[0] + sin(a) * 0.55, p[2] + cos(a) * 0.55, this.ceil, this.deck);
      if (u) {
        best = a;
        break;
      }
    }
    const v = best === null || d < 0.12 ? 0 : go;
    this.v[0] = damp(this.v[0], v * sin(best || 0), 9, dt);
    this.v[1] = damp(this.v[1], v * cos(best || 0), 9, dt);
    if (d > 0.35 && v > 0.2) {
      const e = wrapA(best - this.yaw), w = clamp(e * 6, -5.5, 5.5);
      this.w = damp(this.w, w, 12, dt);
    } else this.w = damp(this.w, 0, 9, dt);
    return d;
  }
  // he holds on to what there is
  cling(dt) {
    const p = this.pos;
    this.yaw += this.w * dt;
    const x = p[0] + (this.v[0] + this.push[0] * 0.4) * dt, z = p[2] + (this.v[1] + this.push[1] * 0.4) * dt, q = exp(-7 * dt);
    this.push[0] *= q;
    this.push[1] *= q;
    let u = Beneath.at(x, z, this.ceil, this.deck);
    if (u) (p[0] = x), (p[2] = z);
    else u = Beneath.at(p[0], p[2], this.ceil, this.deck);
    if (!u) return void this.drop(); // it has gone from over him
    this.ceil = damp(this.ceil, u.y, 14, dt);
    p[1] = this.ceil - 0.1;
  }
  update(dt) {
    if (this.dormant) {
      // a stain on the ground, and its pot
      if (off3(this.pos, G.player.pos) < Dark.wakes(this.trig) && !G.cut && !G.player.dead) this.wake();
      this.act.hide = false;
      this.lit = 0;
      this.pose(dt);
      this.finish(dt);
      this.swingPot(dt);
      return;
    }
    if (!this.deck) {
      super.update(dt);
      this.swingPot(dt);
      return;
    }
    this.act.hide = false;
    Watch.tick();
    Troupe.tick();
    this.tickCommon(dt);
    this.fed = max(0, this.fed - dt * 0.8);
    this.effort = max(0, this.effort - dt * 0.12);
    this.sway.step(dt, this.effort * 0.6);
    this.mind.d = this.dist();
    this.mind.a = this.ang();
    this.mind.breath = min(100, this.mind.breath + 14 * dt);
    if (this.clip && !CLK_BELOW[this.clip.name]) this.clip = null; // what he does on his feet he does not do up there
    if (this.clip) this.clock(dt);
    const S = this.state;
    if (S === 'attack' && this.clip) this.beneath(dt);
    else if (S === 'calm' || S === 'wary') {
      this.work(dt);
      const a = this.mind.sense(dt), p = G.player;
      if (a >= 1 || (!p.dead && World.deck(p.pos[0], p.pos[2], p.pos[1]) === this.deck && dist2(p.pos, this.pos) < 9 && (p.sp > 1 || !Dark.on))) this.rouse();
    } else if (S === 'notice') {
      // the tapping stops
      this.v[0] = this.v[1] = this.w = 0;
      if (this.st > 1.1) this.ready(8);
    } else if (S === 'fight') this.hunt(dt);
    else {
      this.v[0] = this.v[1] = 0;
      if (this.st > 0.45) this.ready(8);
    }
    if (this.deck) this.cling(dt);
    this.pose(dt);
    this.finish(dt);
    this.swingPot(dt);
  }
  // alone: a yard of seam, three taps, an ear to it, on to the next
  work(dt) {
    const j = this.job || (this.job = { t: 0, n: 0, x: this.pos[0], z: this.pos[2] });
    j.t -= dt;
    const d = this.crawl(dt, j.x, j.z, 0.55);
    if (d < 0.3 || j.t < -4) {
      if (j.t < 0) {
        const u = Beneath.at(this.pos[0], this.pos[2], this.ceil, this.deck), a = u ? Beneath.along(u.q) : 0, g = j.way || (j.way = random() < 0.5 ? 1 : -1), r = rnd(0.7, 1.5) * g, x = this.pos[0] + sin(a) * r, z = this.pos[2] + cos(a) * r;
        if (Beneath.at(x, z, this.ceil, this.deck)) (j.x = x), (j.z = z);
        else j.way = -g;
        j.n = 3 + ((random() * 3) | 0);
        j.t = rnd(2.6, 5);
        j.hush = 0.5;
      } else if (j.n > 0 && (j.hush -= dt) < 0) {
        j.n--;
        j.hush = j.n ? 0.34 : 9;
        this.tap(0.55, this.lid(this.pos[0] + sin(this.yaw) * 0.8, this.pos[2] + cos(this.yaw) * 0.8));
      }
    }
  }
  rouse(sudden) {
    if (this.dormant || this.state === 'idle') return void this.wake(true);
    super.rouse(sudden);
    if (this.deck) (this.next = rnd(0.6, 1.2)), (this.downT = 0);
  }
  hunt(dt) {
    const p = G.player, m = this.hearken(dt), d = hyp(m[0] - this.pos[0], m[1] - this.pos[2]);
    if (p.dead || G.cut) return void this.crawl(dt, this.pos[0], this.pos[2], 0);
    this.next -= dt;
    this.downT = (this.downT || 0) + dt;
    this.crawl(dt, m[0], m[1], this.sure ? (d > 2.5 ? 4.4 : 2.7) : 0.9);
    if (!this.on) {
      // He has gone off it. Below, and near: down on top of him. Beside it: up and after him. Far off: back to work
      const dy = this.ceil - p.pos[1], far = dist2(this.pos, p.pos);
      if (dy > 1.9 && dy < 9 && far < 7.5) {
        const D = this.crawl(dt, p.pos[0] + (p.v ? p.v[0] * 0.35 : 0), p.pos[2] + (p.v ? p.v[1] * 0.35 : 0), 3.4);
        if (D < 0.55 && this.next < 0) return this.fallOn();
      } else if (abs(dy) < 1.9 && far < 8 && this.lostT > 1.3 && this.next < 0) return void this.climbOut(1);
      if (far > 15 || this.lostT > 9) {
        this.roused = false;
        this.mark = null;
        this.mind.reset();
        this.set('calm');
      }
      return;
    }
    if (this.next > 0 || !Troupe.may(this)) return;
    if (!this.sure) {
      // he has lost you. He taps, and listens
      this.next = rnd(0.5, 1.1);
      return void this.tap(0.9);
    }
    const slow = p.sp < 1.4, hurt = this.hp < this.maxHp * 0.55, W = {
      reap: d < 0.9 ? 1.1 : 0,
      ankle: d < 0.8 ? (slow ? 1.2 : 0.45) : 0,
      rap: d < 0.7 ? 0.8 : 0,
      pay: d < 1.4 ? 0.75 : 0,
      rise: this.downT > 5 ? 0.5 + 0.1 * (this.downT - 5) : 0.12,
      mend: hurt && !(this.mended > 1) ? 1.3 : 0,
    };
    if (this.last) W[this.last] *= 0.15;
    if (this.lost.armR) W.reap = W.pay = 0;
    if (this.lost.armL) W.ankle = W.rap = 0;
    let sum = 0;
    for (const k in W) sum += W[k];
    if (sum < 0.3) return;
    let r = random() * sum, k;
    for (k in W) if ((r -= W[k]) <= 0) break;
    this.last = k;
    if (k === 'rise') return void this.climbOut();
    this.perform(k, { sure: true });
  }
  // up through the boards
  climbOut(near) {
    const p = G.player;
    // where you can see it, for it is worth seeing. The cunning ones, now and then, behind you
    const from = (G.cam ? G.cam.yaw : p.yaw) + (random() < this.mind.te.cunning * 0.25 ? PI : 0);
    let best = null;
    for (let i = 0; i < 16; i++) {
      const a = from + (i % 2 ? 1 : -1) * (0.16 + i * 0.18), r = near ? 1.2 + i * 0.4 : 1.8 + (i % 3) * 0.4, x = p.pos[0] + sin(a) * r, z = p.pos[2] + cos(a) * r, u = Beneath.at(x, z, this.ceil, this.deck);
      if (!u || World.walk(x, z, u.top) > -0.3) continue;
      const s = -i * 0.1 - hyp(x - this.pos[0], z - this.pos[2]) * 0.15;
      if (!best || s > best.s) best = { x, z, u, s };
    }
    if (!best) return void (this.next = rnd(0.6, 1.4));
    const a = Beneath.along(best.u.q), to = atan2(p.pos[0] - best.x, p.pos[2] - best.z);
    this.leave();
    this.pos[0] = best.x;
    this.pos[1] = best.u.top;
    this.pos[2] = best.z;
    this.yaw = abs(wrapA(a - to)) < PI / 2 ? a : a + PI;
    this.sealed++;
    this.blend.fresh = true;
    this.first = true;
    this.perform('rise', { sure: true });
  }
  // swung on the chain he is a flag
  onSling(o) {
    this.slung = o;
    if (!o) return void (this.thrown = true);
    this.pos[0] = o.p[0];
    this.pos[2] = o.p[2];
    this.yaw = this.want.yaw = atan2(o.out[0], o.out[2]);
    this.w = 0;
    this.st = 0;
  }
  // up on top at once, and no questions asked (tests)
  surface() {
    if (!this.deck) return this;
    const u = Beneath.at(this.pos[0], this.pos[2], this.ceil, this.deck);
    this.leave();
    this.pos[1] = u ? u.top : this.pos[1];
    this.clip = null;
    this.blend.fresh = this.first = true;
    this.set(this.roused ? 'fight' : 'calm');
    this.stand();
    return this;
  }
  fallOn() {
    this.sealed++;
    this.drop();
    this.supine = false;
    this.pounce = true;
    this.yaw = yawOf(this.pos, G.player.pos);
    this.play(CLK_MOVES.door, 18);
    this.ct = 1.1;
    this.set('attack');
    this.move = 'door';
    this.hitOn = {};
    this.peak = this.release = 0;
    this.warp = { wind: 1, hold: 0, rec: 1, held: 0 };
  }
  // what he does through the boards
  beneath(dt) {
    const m = this.clip, t = this.ct, p = G.player, H = this.hearken(dt), n = m.name;
    this.effort = 1;
    if (!this.spot_ || t < this.peak) this.spot_ = H.slice();
    const S = this.spot_;
    // his chest under it, not his feet
    const a = this.yaw;
    this.crawl(dt, S[0] - sin(a) * 0.5, S[1] - cos(a) * 0.5, t < this.peak ? 2.4 : n === 'mend' ? 0.5 : 0.25);
    if (n === 'mend') this.v[0] = this.v[1] = 0;
    if (t < this.peak && n !== 'mend') this.weep(S, dt, 0.4 + 0.6 * sat(t / this.peak));
    if (n === 'reap') {
      this.at(0.05, 't1', () => this.tap(0.8));
      this.at(0.22, 't2', () => this.tap(0.9));
      this.at(0.39, 't3', () => this.tap(1));
      this.at(0.7, 'up', () => this.burst(this.reachUp(1)));
      if (t > 0.72 && t < 1.2 && random() < dt * 40) this.chip(this.reachUp(1));
    } else if (n === 'ankle') {
      this.at(0.42, 'up', () => this.burst(this.reachUp(0), 0.5));
      if (t > 0.62 && t < 2.1 && !p.held && !p.aloft && !p.dead) {
        const q = this.sk.P[10];
        if (dist2(q, p.pos) < 0.42 && abs(q[1] - p.pos[1]) < 0.7 && !(p.clip && p.clip.iframe)) return this.seize();
      }
      for (const [k, c] of [0.72, 1.0, 1.32].entries()) this.at(c, 'pat' + k, () => Snd.play('caulkerSlap', { p: this.sk.P[10].slice(), v: 0.35, r: rnd(1.1, 1.3) }));
    } else if (n === 'drag') {
      this.at(m.stabs, 'stab', () => {
        this.burst(this.reachUp(1), 0.8);
        if (this.holds) p.takeHit({ dmg: m.dmg * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
      });
      this.at(0.45, 'pull', () => Collapse.bear && Collapse.bear(p.pos, 0.55));
      this.at(1.7, 'lets go', () => this.letLoose());
    } else if (n === 'rap') {
      m.knock.forEach((c, i) => this.at(c, 'k' + i, () => (i < 2 ? this.tap(1) : this.knockUp(S))));
    } else if (n === 'pay') {
      const [c0, c1] = m.pays, u = Beneath.at(S[0], S[1], this.ceil, this.deck), w = u ? Beneath.seam(u.q) : 0;
      for (let i = 0; i < 6; i++)
        this.at(lerp(c0, c1, i / 5), 'p' + i, () => {
          const r = lerp(-1.25, 1.25, i / 5), x = S[0] + sin(w) * r, z = S[1] + cos(w) * r, b = Beneath.at(x, z, this.ceil, this.deck);
          if (!b) return;
          const was = World.ref;
          World.ref = b.top + 0.1;
          Scald.pour(x, z, 0.34, { dmg: 8 * (this.might || 1), foe: this, time: 2.6 });
          World.ref = was;
          FX.embers([x, b.top + 0.1, z], 5, 0.8, [2, 0.6, 0.12]);
        });
      this.at(0.45, 'h', () => Snd.play('caulkerPitch', { p: this.lid(S[0], S[1]), v: 0.9 }));
    } else if (n === 'mend')
      this.at(m.heals, 'whole', () => {
        this.mended = (this.mended || 0) + 1;
        this.hp = min(this.maxHp * 0.8, this.hp + this.maxHp * 0.22);
        Wounds.mend(this, 0.7);
        Snd.play('caulkerPitch', { p: this.pos, v: 0.7, r: 1.2 });
      });
    if (this.state !== 'attack' || this.clip !== m) return;
    if (m.edge !== false) for (let i = 0; i < m.hit.length; i++) if (t >= m.hit[i][0] && t <= m.hit[i][1]) this.bite(m, i);
    if (this.clip !== m) return;
    if (t > m.hit[0][1] && !this.struck) Troupe.struck(this);
    if (t >= m.dur) {
      this.spot_ = null;
      this.next = rnd(0.7, 1.7) / G.easy;
      this.mind.ended();
      this.ready(8);
    }
  }
  // where one of his hands comes through: 1 the right, 0 the left
  reachUp(right) {
    const S = this.spot_ || this.mark || [this.pos[0], this.pos[2]], k = right ? 'uR' : 'uL', u = Beneath.at(S[0], S[1], this.ceil, this.deck), a = u ? Beneath.seam(u.q) : this.yaw, r = this.p(k, 1), x = S[0] + sin(a) * r, z = S[1] + cos(a) * r, o = this.lid(x, z);
    return [x, o[1] + this.p(k), z, a];
  }
  // light and pitch, and the noise of it, where something is about to come through
  weep(S, dt, k) {
    const o = this.lid(S[0], S[1]), u = Beneath.at(S[0], S[1], this.ceil, this.deck), a = u ? Beneath.seam(u.q) : 0;
    for (let i = -2; i < 3; i++) FX.glows.push({ p: [o[0] + sin(a) * i * 0.24, o[1] + 0.03, o[2] + cos(a) * i * 0.24], s: 0.16 + 0.05 * k, c: [0.62 * k, 0.2 * k, 0.03 * k] });
    if (random() < dt * 26) FX.add({ p: [o[0] + sin(a) * rnd(-0.6, 0.6), o[1] + 0.02, o[2] + cos(a) * rnd(-0.6, 0.6)], v: [rnd(-0.1, 0.1), rnd(0.25, 0.8), rnd(-0.1, 0.1)], t: 1, s: 0.05, s1: 0.22, c: [0.03, 0.025, 0.02], a: 0.55, l: rnd(0.5, 1), d: 1 });
  }
  burst(q, k = 1) {
    const p = [q[0], this.lid(q[0], q[2])[1] + 0.03, q[2]];
    Snd.play('caulkerIron', { p, v: 0.9 * k });
    FX.dust(p, 6, 0.4 * k);
    this.chip(p, 5 * k);
    G.shake(0.12 * k);
  }
  chip(q, n = 1) {
    const m = MATTER.wood, y = this.lid(q[0], q[2])[1];
    for (let i = 0; i < n * FX.q; i++) Debris.chip('splinter', [q[0] + rnd(-0.1, 0.1), y + 0.05, q[2] + rnd(-0.1, 0.1)], [rnd(-1, 1), rnd(1.2, 3), rnd(-1, 1)], m.c, 0, 0.8, rnd(0.6, 1.4), 3);
    if (random() < 0.5) Spill.burst([q[0], y + 0.05, q[2]], [0, 1, 0], { blood: 'tar', amount: 0.2, speed: 1.6 });
  }
  knockUp(S) {
    const p = G.player, o = this.lid(S[0], S[1]);
    Snd.play('caulkerBoom', { p: o, v: 1 });
    Impact.land(o, 1.6, { still: true });
    G.shake(0.5);
    this.chip(o, 6);
    Collapse.bear(o, 0.7);
    if (p.dead || p.aloft || dist2(o, p.pos) > 1.05 || abs(o[1] - p.pos[1]) > 0.6) return;
    p.takeHit({ dmg: 14 * (this.might || 1), kind: 'heavy', foe: this, parry: false, from: o });
  }
  seize() {
    const p = G.player, at = [p.pos[0], p.pos[1] + 0.86, p.pos[2]];
    if (!p.hold({ at: () => at, dur: 1.75, need: 7, onFree: broke => this.freed(broke) })) return;
    this.holds = true;
    this.spot_ = [p.pos[0], p.pos[2]];
    p.takeHit({ dmg: 3 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
    Snd.play('caulkerSlap', { p: at, v: 0.9 });
    this.perform('drag', { sure: true, hold: 0, wind: 1, rec: 1 });
  }
  letLoose() {
    if (!this.holds) return;
    this.holds = false;
    if (G.player.held) G.player.release();
  }
  freed(broke) {
    this.holds = false;
    if (!broke || this.dead) return;
    // pulled the other way for once
    this.stance += 34;
    this.voice('hurt');
    if (this.stance >= this.stanceMax) return this.breakOpen(this.stagger);
    this.next = 1.4;
    this.ready(12);
  }
  // ───── hurt
  hurt(d, poise, h) {
    // broad side on he is a door, edge on he is nothing
    const c = this.state === 'attack' && this.clip;
    if (!this.deck && c && c.thin && this.ct > c.thin[0] && this.ct < c.thin[1] && !h.heavy && h.move !== 'fall') {
      Snd.play('caulkerSwing', { p: this.pos, v: 0.5, r: 1.4 });
      return 'none';
    }
    const was = this.deck, r = super.hurt(d, poise, h);
    if (was && this.deck && !this.dead && r !== 'none') {
      this.chip(h.p || this.pos, 3);
      if (this.holds) this.letLoose();
    }
    return r;
  }
  reel(h, f) {
    if (this.deck) this.spot_ = null;
    if (this.thrown) {
      // he has come down flat, and gets up as he does in the morning
      this.thrown = false;
      this.struck = true;
      Snd.play('caulkerDoor', { p: this.pos, v: 0.7, r: 1.1 });
      this.set('emerge');
      this.play(CLK_MOVES.emerge, 30);
      return;
    }
    super.reel(h, f);
  }
  breakOpen(t) {
    this.letLoose();
    if (!this.deck) return super.breakOpen(t);
    super.breakOpen(t);
    this.drop();
  }
  onHook(h) {
    if (this.dormant) this.wake(true);
    if (!this.deck) return super.onHook(h);
    // hauled off the underside, by whatever stuck out
    this.breakOpen(this.stagger);
    return 'come';
  }
  die(h) {
    this.letLoose();
    const was = this.deck || this.supine;
    if (this.deck) this.drop();
    super.die(h);
    if (was) {
      this.clip = null;
      this.supine = true;
    }
  }
  fell(h, f) {
    return false;
  }
  // the hero swings something heavy at him: he is not as wide as he was
  evade(side, t) {
    if (this.deck || random() > 0.8) return false;
    this.slip(side);
    this.thinT = 0.5;
    return true;
  }
  onLanded(m) {
    if (m.name !== 'wrap' || G.player.dead) return;
    const p = G.player, held = p.hold({
      at: () => vadd(vlerp(this.sk.P[3], vlerp(this.sk.P[9], this.sk.P[13], 0.5), 0.62), [0, 0.02, 0]),
      yaw: () => this.yaw + PI,
      dur: 2.15,
      need: 9,
      onFree: broke => {
        this.holds = false;
        if (!broke || this.dead || this.state !== 'attack') return;
        this.stance += 30;
        if (this.stance >= this.stanceMax) this.breakOpen(this.stagger);
        else this.reel({ dir: dirY(yawOf(p.pos, this.pos)), p: this.core() }, 1.3);
      },
    });
    if (!held) return;
    this.holds = true;
    this.perform('hug', { sure: true, hold: 0, wind: 1, rec: 1 });
  }
  onMove(name) {
    if (name !== 'hug' && name !== 'drag') this.letLoose();
    if (name === 'edge') Snd.play('caulkerPeel', { p: this.pos, v: 0.5, r: 1.5 });
  }
  // ───── events of the moves on top
  events(m, dt) {
    const t = this.ct, n = m.name, p = G.player;
    if (n === 'hug')
      [0.5, 1.0, 1.5, 2.0].forEach((c, i) => this.at(c, 'q' + i, () => {
        if (!this.holds) return;
        p.takeHit({ dmg: 5.5 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
        Snd.play('caulkerPeel', { p: this.pos, v: 0.5, r: 0.8 });
      })), this.at(2.2, 'end', () => this.letLoose());
    else if (n === 'plug') this.at(m.throws, 'throw', () => this.spitPlug());
    else if (n === 'seep' || n === 'rise') {
      const u = Beneath.at(this.pos[0], this.pos[2], this.pos[1], null);
      if (u && (n === 'seep' ? t > 0.05 && t < 0.6 : t < 0.8)) {
        const a = Beneath.along(u.q), b = abs(wrapA(a - this.yaw)) < PI / 2 ? a : a + PI;
        this.yaw = dampA(this.yaw, b, 12, dt);
      }
      const S = [this.pos[0], this.pos[2]];
      if (n === 'rise') {
        if (t < 0.85) this.seamAt(dt, 1);
        this.at(0.06, 'tap', () => Snd.play('caulkerTap', { p: this.pos, v: 1 }));
        this.at(0.2, 'tap2', () => Snd.play('caulkerTap', { p: this.pos, v: 1 }));
        if (t > 0.8) (this.want.yaw = yawOf(this.pos, p.pos)), (this.want.turn = 1.6);
      } else {
        if (t > 0.35) this.seamAt(dt, 0.7);
        this.at(0.36, 's', () => Snd.play('caulkerPeel', { p: this.pos.slice(), v: 0.9, r: 0.85 }));
        this.at(1.18, 'gone', () => {
          const d = u && u.q.d;
          if (Beneath.seams(d) && this.under(d)) {
            this.blend.switch(7);
            this.next = rnd(1, 2);
            this.mind.ended();
            this.ready(6);
          }
        });
      }
      void S;
    } else if (n === 'door' && this.pounce) {
      if (t > 1.3) this.pounce = false;
    }
    if (m.slam)
      this.at(m.slam, 'slam', () => {
        const q = this.sk.attach(21, CLK_MALL[0]);
        if (n === 'mallet') {
          Impact.land([q[0], this.pos[1], q[2]], 1.5, { snd: 'caulkerBoom', v: 0.7 });
          Collapse.bear([q[0], this.pos[1], q[2]], 0.3);
        } else G.shake(0.3);
      });
  }
  seamAt(dt, k) {
    const u = Beneath.at(this.pos[0], this.pos[2], this.pos[1], null), a = u ? Beneath.seam(u.q) : 0, y = u ? u.top : this.pos[1];
    for (let i = -3; i < 4; i++) FX.glows.push({ p: [this.pos[0] + sin(a) * i * 0.24, y + 0.03, this.pos[2] + cos(a) * i * 0.24], s: 0.17, c: [0.6 * k, 0.19 * k, 0.03 * k] });
    if (random() < dt * 30) FX.add({ p: [this.pos[0] + sin(a) * rnd(-0.7, 0.7), y + 0.03, this.pos[2] + cos(a) * rnd(-0.7, 0.7)], v: [0, rnd(0.3, 0.9), 0], t: 1, s: 0.05, s1: 0.25, c: [0.03, 0.025, 0.02], a: 0.5, l: 0.8, d: 1 });
  }
  // the plug flies. If it finds you, your light is stopped, until you strike or lift the lantern
  spitPlug() {
    const p = G.player, a = this.sk.P[10].slice(), b = vadd(p.pos, [(p.v ? p.v[0] : 0) * 0.4, 1.15, (p.v ? p.v[1] : 0) * 0.4]), T = clamp(vdist(a, b) / 11, 0.25, 0.9), v = [(b[0] - a[0]) / T, (b[1] - a[1]) / T + 4.9 * T, (b[2] - a[2]) / T];
    Snd.play('caulkerSlap', { p: a, v: 0.6, r: 1.3 });
    this.plug = { p: a, v, t: 0 };
  }
  flyPlug(dt) {
    const q = this.plug, p = G.player;
    if (!q) return;
    const o = q.p.slice();
    q.t += dt;
    q.v[1] -= 9.8 * dt;
    for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt;
    FX.add({ p: q.p, v: [rnd(-0.2, 0.2), 0, rnd(-0.2, 0.2)], t: 1, s: 0.13, s1: 0.05, c: [0.3, 0.23, 0.12], a: 0.9, l: 0.16 });
    FX.add({ p: q.p, v: [0, -0.4, 0], t: 1, s: 0.05, s1: 0.02, c: [0.02, 0.016, 0.012], a: 0.9, l: 0.4, g: -4 });
    const hit = G.sweep(o, o, q.p, q.p, p.caps(), 0.2), g = World.height(q.p[0], q.p[2], q.p[1] + 0.3);
    if (hit) {
      const r = p.takeHit({ dmg: 5 * (this.might || 1), kind: 'light', foe: this, parry: true, from: this.pos });
      if (r === 'dodge') return;
      if (r === 'hit') Dark.cover(p);
      if (r !== 'none') this.plug = null;
    } else if (q.p[1] < g || q.t > 2) this.plug = null;
    if (!this.plug) {
      Snd.play('caulkerSlap', { p: q.p, v: 0.7 });
      Spill.burst(q.p, [0, 1, 0], { blood: 'tar', amount: 0.5, speed: 2 });
    }
  }
  // ───── the body
  core() {
    return this.sk.P[this.deck ? 1 : 3].slice();
  }
  vital() {
    return this.sk.P[3].slice();
  }
  headP() {
    return this.sk.P[5];
  }
  lockP() {
    // through the boards one sees where he is, not him
    if (this.deck) return this.lid(this.pos[0], this.pos[2]);
    return vadd(this.sk.P[3], [0, 0.08, 0]);
  }
  caps() {
    const K = this.sk, P = K.P, low = !!this.deck, L = [
      [P[1], K.attach(4, [0, 1.8, 0]), low ? 0.31 : 0.2, 'body'],
      [K.attach(5, [-0.02, 1.96, 0]), K.attach(5, [0, 2.1, 0]), low ? 0.3 : 0.17, 'head'],
    ];
    if (!this.lost.armL) L.push([P[8], P[10], 0.09, 'arm']);
    if (!this.lost.armR) L.push([P[12], K.attach(14, CLK_IRON[1]), 0.09, 'arm']);
    if (!low) L.push([P[15], P[17], 0.1, 'leg'], [P[18], P[20], 0.1, 'leg']);
    return L;
  }
  // he hangs a hand's breadth under it, or reaches through
  reaches(q) {
    return this.deck ? true : super.reaches(q);
  }
  weapon(m) {
    const K = this.sk, n = m.name;
    if (n === 'mallet') return [K.attach(21, CLK_MALL[0]), K.attach(21, CLK_MALL[1]), 0.13];
    if (n === 'door') return [[K.P[1], K.attach(5, [0, 2.1, 0]), 0.34], [K.P[8], K.P[12], 0.2]];
    if (n === 'wrap') return [[K.P[9], K.P[8], 0.16], [K.P[13], K.P[12], 0.16]];
    return [[K.attach(14, CLK_IRON[0]), K.attach(14, CLK_IRON[1]), 0.18], [K.P[12], K.P[13], 0.12]];
  }
  standing(B) {
    const S = this.sway, at = (k, i = 0) => CLK.at(k, i), r = this.roused ? 1 : 0.6;
    if (this.deck) {
      B[at('nod')] += 0.05 * S.n(3, 0.6);
      B[at('bow', 1)] += 0.12 * S.n(4, 0.4);
      B[at('head', 1)] += 0.3 * S.n(6, 0.5);
      B[at('uL', 2)] = B[at('uR', 2)] = 0;
      if (this.mall > 0) B[at('mal')] -= 0.6 * this.mall;
      return;
    }
    if (this.state === 'open' && this.supine) for (const k in CLK_FLAT) [].concat(CLK_FLAT[k]).forEach((v, i) => (B[at(k, i)] = v * (CLK.G[k].ang ? D2R : 1)));
    B[at('y')] += 0.012 * S.b;
    for (let i = 0; i < 3; i++) B[at('nod', i)] += r * (0.05 * S.n(3 + i, 0.5) + 0.02 * (S.b - 0.5));
    B[at('bow')] += 0.05 * S.side * r;
    B[at('bow', 1)] += 0.07 * S.n(8, 0.35) * r;
    B[at('head', 1)] += 0.12 * S.n(7, 0.5);
    B[at('jaw')] += 0.1 * S.deep + 0.04 * S.n(9, 0.8);
    B[at('L', 1)] += 0.03 * S.n(10, 0.4);
    B[at('R', 1)] += 0.03 * S.n(11, 0.4);
  }
  over(P, dt) {
    if (this.dormant || this.slung || ((this.airs || this.dead) && this.supine)) for (const k in CLK_FLAT) [].concat(CLK_FLAT[k]).forEach((v, i) => (P[CLK.at(k, i)] = v * (CLK.G[k].ang ? D2R : 1)));
    if (this.state === 'attack' && this.clip && !this.deck) this.events(this.clip, dt);
  }
  footing(m) {
    return null;
  }
  shape(P, dt) {
    const K = this.sk, p = (k, i = 0) => P[CLK.at(k, i)], low = !!this.deck, S = this.sway, sp = hyp(this.v[0], this.v[1]), lay = p('lay'), pin = p('pin'), F = this.legs2.f;
    this.mall = max(0, (this.mall || 0) - dt * 6);
    this.wave = (this.wave || 0) + dt * (this.slung ? 26 : 2.2 + sp * 2.4);
    if (this.thinT > 0) this.thinT -= dt;
    const sl = this.slung, base = sl ? sl.p[1] : low ? this.ceil : this.airs || abs(lay) > 0.6 ? this.pos[1] : lerp(this.pos[1], (F[0].p[1] + F[1].p[1]) / 2, 0.7), yaw = this.yaw + (low ? PI : 0) + (this.thinT > 0 ? 1.4 * sin((this.thinT / 0.5) * PI) : 0);
    K.root(sl ? [sl.p[0] + sl.out[0] * 0.44, base, sl.p[2] + sl.out[2] * 0.44] : [this.pos[0], base, this.pos[2]], qaxis(0, 1, 0, yaw));
    K.T[1] = [p('x'), p('y') - p('sink') - pin * CLK_H * (1 - cos(lay)) - (1 - pin) * CLK_H + (this.airs ? 0.1 : 0), p('z') + pin * CLK_H * sin(lay)];
    K.L[1] = qmul(qmul(qaxis(0, 1, 0, p('turn')), qaxis(1, 0, 0, lay + (low ? 0 : this.lean[1] * 0.5))), qaxis(0, 0, 1, p('roll') - (low ? 0 : this.lean[0] * 0.5)));
    // what is thin follows itself: a wave goes up him from the hips
    const A = sl ? 0.34 : (low ? 0.05 : 0.035) + 0.05 * sat(sp / 3), w = i => A * sin(this.wave - i * 1.15), tw = p('twist') - this.w * 0.05;
    K.bend(2, p('nod') + w(0) - this.lean[1] * 0.3, tw * 0.5, p('bow'));
    K.bend(3, p('nod', 1) + w(1) - this.lean[1] * 0.3, tw * 0.5, p('bow', 1));
    K.bend(4, p('nod', 2) + w(2), 0, p('bow', 2) * 0.6 + p('head', 1) * 0.35);
    K.bend(5, p('head'), 0, p('head', 1) * 0.65);
    K.bend(6, 0, 0, -p('jaw'));
    K.fk(1, 7);
    const up = qrot(K.R[1], [0, 0, 1]), legs = sat(p('legs')), G4 = this.grip.f;
    if (low) this.grip.update(dt, this.pos, this.yaw, this.v[0], this.v[1], this.w, () => this.ceil - 0.02, null);
    for (const [s, b, k, u, g] of [[1, 7, 'L', 'uL', 1], [-1, 11, 'R', 'uR', 0]]) {
      K.fk(b, b + 1);
      let W = K.attach(3, [p(k), p(k, 1), p(k, 2)]);
      const pole = qrot(K.R[3], [s * 0.95, 0.35, -0.12]);
      if (this.state === 'attack' && !low && this.aim.k > 0) {
        // the blow goes where you are, up or down
        const h = clamp(G.player.pos[1] - this.pos[1], -0.5, 0.8) * this.aim.k * smooth(0.5, 1, p(k, 2));
        W[1] += h;
      }
      if (low) {
        const f = G4[g], t = sat(p(u, 2)), hold = [f.p[0], this.ceil - 0.02 - f.up, f.p[2]];
        W = p('L', 1) < 1.9 && k === 'L' ? W : hold;
        if (t > 0.01) {
          const q = this.reachUp(k === 'R'), e = k === 'R' ? 0.42 : 0.1;
          W = vlerp(W, [q[0], q[1] - (p(u) > -0.2 ? 0 : 0) - e + (k === 'R' ? 0 : 0), q[2]], t);
        }
      } else if (abs(lay) < 0.6 && !p('sink')) W[1] = max(W[1], World.height(W[0], W[2], this.pos[1]) + 0.12);
      K.limb(b, b + 1, b + 2, W, pole);
      K.unwring(3, b, b + 1);
      const t = low ? sat(p(u, 2)) : 0, wr = low ? null : [p('w' + k), p('w' + k, 1)];
      if (t > 0.3) {
        // the hand stands up out of the floor, and whatever it is made of with it
        const d = vnorm(vsub(K.b[b + 3], K.b[b + 2])), a = this.reachUp(k === 'R')[3], n = [cos(a), 0, -sin(a)], v = (this.p(u, 1) - (this.uWas || 0)) / max(dt, 1e-3),
          to = k === 'R' ? vnorm([sin(a) * clamp(v * 0.12, -0.35, 0.35), 1, cos(a) * clamp(v * 0.12, -0.35, 0.35)]) : vnorm([sin(a) * 0.8, 0.5 - p(u) * 2.2, cos(a) * 0.8]), m = vnorm(vsub(n, vmul(to, vdot(n, to))));
        K.R[b + 2] = qslerp(K.R[b + 1], qmul(qbasis(to, m, vcross(to, m)), qconj(qbasis(d, [0, 0, 1], vcross(d, [0, 0, 1])))), t);
        if (k === 'R') this.uWas = this.p(u, 1);
      } else K.R[b + 2] = wr ? qmul(K.R[b + 1], qeuler(wr[0], 0, wr[1])) : K.R[b + 1];
      K.bend(b + 3, low ? 0.1 : 0.25 * S.n(12 + s, 0.4), 0, 0);
      K.fk(b + 3, b + 4);
      K.L[21] = qaxis(1, 0, 0, p('mal'));
    }
    K.fk(21, 22);
    for (const [s, b, i] of [[1, 15, 0], [-1, 18, 1]]) {
      K.fk(b, b + 1);
      const own = K.attach(1, [s * 0.4, 0.13, 0.02 + 0.05 * sin(this.wave + s)]), f = F[i], g = G4[2 + i];
      let W = low ? [g.p[0], this.ceil - 0.02 - g.up, g.p[2]] : [f.p[0], f.p[1] + 0.116 + (f.up || 0), f.p[2]];
      if (this.airs || this.dormant || sl) W = own;
      else if (!low && legs > 0.004) W = vlerp(W, own, legs);
      K.limb(b, b + 1, b + 2, W, qrot(K.R[1], [s, 0.1, 0.25]));
      const flat = qaxis(0, 1, 0, this.yaw), own_ = low || legs > 0.5 || this.airs || this.dormant || sl;
      K.R[b + 2] = own_ ? qslerp(K.R[b + 1], K.R[1], 0.6) : qslerp(flat, K.R[b + 1], 0.25 + 0.5 * sat((f.up || 0) * 5));
    }
    void up;
    this.beard.step(dt, G.time, (low ? World.land(this.pos[0], this.pos[2]) : World.height(this.pos[0], this.pos[2], this.pos[1])) + 0.03);
    this.flyPlug(dt);
  }
  // ───── the pot: under his floor it goes where he goes, a little behind. Else it stays where he left it
  swingPot(dt) {
    const h = this.hang, a = this.kettle, u = this.deck && Beneath.at(this.pos[0] - sin(this.yaw) * 0.5, this.pos[2] - cos(this.yaw) * 0.5, this.ceil, this.deck);
    if (this.deck) h.on = true;
    if (u) {
      const x = this.pos[0] - sin(this.yaw) * 0.5, z = this.pos[2] - cos(this.yaw) * 0.5, px = h.p[0], pz = h.p[2];
      h.p[0] = damp(h.p[0], x, 3.4, dt);
      h.p[2] = damp(h.p[2], z, 3.4, dt);
      h.p[1] = this.ceil;
      const ax = dt > 0 ? (h.p[0] - px) / dt : 0, az = dt > 0 ? (h.p[2] - pz) / dt : 0;
      h.v[0] += (-30 * h.a[0] - 1.6 * h.v[0] - 9 * (ax - (h.wx || 0))) * dt;
      h.v[1] += (-30 * h.a[1] - 1.6 * h.v[1] - 9 * (az - (h.wz || 0))) * dt;
      h.wx = ax;
      h.wz = az;
    } else {
      h.v[0] += (-30 * h.a[0] - 1.6 * h.v[0] + 0.5 * n1(G.time * 0.7 + this.seed)) * dt;
      h.v[1] += (-30 * h.a[1] - 1.6 * h.v[1]) * dt;
    }
    h.a[0] = clamp(h.a[0] + h.v[0] * dt, -0.7, 0.7);
    h.a[1] = clamp(h.a[1] + h.v[1] * dt, -0.7, 0.7);
    const q = h.on ? qmul(qaxis(0, 0, 1, h.a[0]), qaxis(1, 0, 0, -h.a[1])) : qaxis(0, 1, 0, this.seed), o = h.on ? [h.p[0], h.p[1], h.p[2]] : [h.p[0], h.p[1] + 0.56, h.p[2]];
    a.m = m4trs(o, q);
    a.hide = (this.disv || 0) > 0.9 || this.gone;
    h.at = vadd(o, qrot(q, [0, -0.48, 0]));
    const k = (0.75 + 0.2 * n1(G.time * 6 + this.seed) + 0.1 * n1(G.time * 17)) * (1 - (this.disv || 0));
    h.k = k;
    a.em = 1.5 * k;
    if (k > 0.03) FX.glows.push({ p: h.at, s: 0.5, c: [0.55 * k, 0.2 * k, 0.04 * k] });
    if (random() < dt * 3 * FX.q && dist2(h.at, G.player.pos) < 14) FX.add({ p: vadd(h.at, [fxr(-0.08, 0.08), 0.02, fxr(-0.08, 0.08)]), v: [fxr(-0.1, 0.1), fxr(0.3, 0.7), fxr(-0.1, 0.1)], t: 3, s: 0.012, c: [2, 0.6, 0.12], l: fxr(0.6, 1.4), sw: 0.5 });
  }
  glow(dt) {
    super.glow(dt);
    const m = this.clip, hot = this.state === 'attack' && m && m.dmg && this.ct < m.hit[0][0] ? smooth(0.1, 1, this.ct / this.peak) : 0;
    this.lit = damp(this.lit, this.dead ? 0 : this.dormant ? 0.05 : this.roused ? 1.1 + 1.6 * hot : 0.4, 5, dt);
    this.act.em = this.lit + this.burnV * 20;
    if (!(this.open > 0)) this.act.emc = this.roused ? [1.5, 0.62 - 0.2 * hot, 0.3 - 0.15 * hot] : [0.8, 0.9, 0.7];
  }
  lights(L) {
    const h = this.hang;
    if (h.at && h.k > 0.05) L.push({ p: h.at, c: [2.1 * h.k, 0.78 * h.k, 0.2 * h.k], r: 5.2, v: 0.5 });
  }
  voice(what, m, o) {
    if (what === 'attack' && m && ['hug', 'seep', 'rise', 'mend', 'pay', 'rap', 'ankle', 'drag'].includes(m.name)) return;
    if (what === 'wind' && this.deck) return;
    super.voice(what, m, o);
  }
}
if (typeof Wounds !== 'undefined')
  Wounds.body('caulker', {
    blood: 'tar',
    inside: { is: 'rope', like: 'rope' },
    tough: 0.75,
    parts: [
      { id: 'armR', bone: 12, hp: 46 },
      { id: 'armL', bone: 8, hp: 46 },
      { id: 'head', bone: 4, only: 'dead' },
    ],
    cleave: true,
  });
if (typeof Skeleton !== 'undefined') Skeleton.body('caulker', { none: true });
Bestiary.add('caulker', {
  name: 'Devil Caulker',
  cls: Caulker,
  packs: ['foe_caulker'],
  cost: 2,
  regions: { parish: 2, vents: 1.5 },
  tags: ['common'],
  nacre: 40,
});
