// ───────────────────────── the Cork Saviour ─────────────────────────
// When a ship struck, he shot a line out to her with a brass gun, and brought the people home along it in a ring with canvas breeches sewn in, one at a time. The night the
// sea went up they were all out on the line. His jacket is cork, and cork goes up now. He is made fast to a stake, always, or he would be gone. He has seen you. Hold on.
//   the shot     a pound of iron and a line. Whom it meets is hauled off his feet and brought to where he is, over whatever lies between. Break free and you fall there
//   his stake    strike his line and he goes up like a cork, and comes down again as he can: boots first, to where you stand
//   his floats   seven. Each that goes lets him down a little. With none he is a man in lead boots who has not stood for four hundred years
//   his boots    are all that keeps him. Take both, and nothing does
const BUO_LINE = 60, // where the joints of his lines begin in his row of bones: twenty-one each
  BUO_HARN = [0, 1.77, -0.17],
  // the same numbers as in tools/baker/models/buoyman/_rig.mjs: which way round, how far out, how far up, size
  BUO_FLOATS = [[0.3, 0.1, 1.62, 0.17], [2.4, 0.34, 1.3, 0.125], [-1.9, 0.38, 1.36, 0.14], [0.95, 0.4, 1.02, 0.115], [-0.7, 0.36, 1.05, 0.11], [3.5, 0.3, 0.86, 0.1], [-2.7, 0.12, 1.12, 0.12]].map(([a, r, h, s]) => ({ o: [sin(a) * r, h, cos(a) * r], s })),
  BUO_ALLFLOATS = BUO_FLOATS.reduce((s, f) => s + f.s, 0),
  BUO_TAILS = [PI, 2.05, -2.05, 0.95, -0.95],
  BUO_PLANS = {
    // he keeps to the end of his line, and drifts there
    keep: { time: [1, 2.4], want: () => 5, go: m => m.f.keep() },
  };
for (const k of ['close', 'circle', 'hold', 'give', 'bait']) BUO_PLANS[k] = { time: [1, 2], want: () => -9, go: m => m.f.keep() };

class Buoyman extends Beast {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'buoyman',
      hp: 92,
      stanceMax: 54,
      mass: 0.6,
      flinch: 9,
      r: 0.42,
      heft: 0,
      ripR: 1.5,
      coup: { by: 'ripo', far: 1.4, near: 0.6, eye: 3.4 },
      stagger: 2.8,
      noticeT: 1.9,
      speed: { walk: 1.3, run: 2.4, side: 1.2, back: 1.5, accel: 3.4, turn: 3.2 },
      mind: { near: 4, ring: 7, react: 0.3, leash: 34, eyes: { range: 21, wide: 1.5, dark: 0.4 }, temper: { bold: 0.5, patient: 0.6, cunning: 0.5, fear: 0.45, tempo: 1 }, plans: BUO_PLANS },
      ...o,
      mesh: 'buoyman',
      bones: 'buoymanRig',
      dials: BUO,
      stance: BUO_ON,
      ease: BUO_EASE,
      moves: BUO_MOVES,
      loose: { y: [8, 0.7], z: [8, 0.5], pitch: [8, 0.4], roll: [7, 0.35], twist: [12, 0.5], nod: [12, 0.45], head: [11, 0.4], L: [15, 0.55], R: [15, 0.55], kL: [22, 1], aim: [16, 0.9], gun: [40, 0.5], legs: [11, 0.32], dive: [14, 1] },
    });
    this.act.two = true;
    this.act.rim = 0.26;
    const w = 0.86 + 0.26 * abs(n1(this.seed + 2)), K = this.sk, A = assets, thing = (mesh, more) => ({ mesh, m: m4(), em: 0, rim: 0.08, numb: 1, hide: true, ...more });
    this.act.tint = [w * (1 + 0.07 * n1(this.seed + 4)), w, w * (1 + 0.12 * n1(this.seed + 8))];
    this.lies = 3.4;
    this.floats = true; // no floor is of any interest to him
    this.fl = BUO_FLOATS.map(() => 1); // which of them he still has
    this.buoy = 1;
    this.vy = 0;
    this.pend = [0, 0]; // his legs, swinging: fore and aft, and to the side
    this.pendV = [0, 0];
    this.stake = null; // where his line is made fast
    this.station = null; // and where he hangs at the end of it
    this.crowd = 0; // seconds somebody has been too near for comfort
    this.tails = BUO_TAILS.map((a, i) => new Tail(K, 1, K.b[20 + i * 3].slice(), 20 + i * 3, 3, 0.5, { r: 0.05, grav: 0.6, drag: 2.6, stir: 0.12, dir: [sin(a) * 0.62, -0.78, cos(a) * 0.62], hint: [sin(a), 0, cos(a)] }));
    this.cords = BUO_FLOATS.map((f, i) => new Tail(K, 3, BUO_HARN, 35 + i * 3, 3, vlen(f.o), { r: 0.05, grav: 7, drag: 2.4, stir: 0.05, rest: true, round: true, pull: 5, target: k => this.above(f, k / 2) }));
    this.ropes = [0, 1].map(i => ({ mesh: A.buoyLine, skin: 1, row, off: BUO_LINE + i * 21, em: 0, rim: 0.05, numb: 1, noRefl: true, hide: true }));
    this.pin = thing(A.buoyStake);
    this.hoop = thing(A.buoyRing);
    this.balls = [0, 1, 2, 3].map(() => thing(A.buoyShot));
    this.acts = [this.act, ...this.ropes, this.pin, this.hoop, ...this.balls];
    this.sinkers = []; // lead on its way down
    this.fires = []; // red lights on the ground
    this.flareT = 0;
    this.hail = 0;
    this.hailT = rnd(3, 12);
    this.lit = 0.6;
    this.moor();
    this.stand();
  }
  // made fast near where he belongs
  moor() {
    const p = this.home, a = this.home.yaw + 1 + n1(this.seed) * 2;
    this.stake = this.ground(p.x + sin(a) * 1.7, p.z + cos(a) * 1.7, p.y) || [p.x, p.y, p.z];
    this.station = [p.x, p.y + 0.95, p.z];
    this.pos = this.station.slice();
    this.tow = this.rope = this.shot = this.quoit = null;
  }
  reset() {
    this.free();
    this.fl.fill(1);
    this.sk.without.length = 0;
    this.count();
    super.reset();
    this.moor();
    this.sinkers.length = this.fires.length = 0;
    this.flareT = 0;
  }
  stand() {
    super.stand();
    for (const t of this.tails || []) t.s.fresh = true;
    for (const t of this.cords || []) t.s.fresh = true;
  }
  dispose() {
    this.free();
    super.dispose();
  }
  free() {
    if (!this.holds) return;
    this.holds = '';
    if (G.player.held) G.player.release();
  }
  // a floor to drive a stake into, near height y
  ground(x, z, y) {
    const h = World.height(x, z, y + 0.6);
    return abs(h - y) < 2.4 && !World.gulf(x, z, World.land(x, z)) | (h > World.land(x, z) + 0.1) ? [x, h, z] : null;
  }
  above(f, k) {
    const s = sin(this.yaw), c = cos(this.yaw), H = this.harness, o = f.o;
    return [H[0] + (o[0] * c + o[2] * s) * k, H[1] + o[1] * k, H[2] + (o[2] * c - o[0] * s) * k];
  }
  count() {
    this.buoy = BUO_FLOATS.reduce((s, f, i) => s + f.s * this.fl[i], 0) / BUO_ALLFLOATS;
  }
  // one of them goes
  pop(i, h) {
    if (!this.fl[i]) return;
    this.fl[i] = 0;
    this.count();
    const b = 35 + i * 3, p = this.sk.P[b + 2].slice(), glass = i === 0 || i === 2 || i === 5;
    this.sk.without.push(b, b + 1, b + 2);
    Snd.play(glass ? 'buoymanGlass' : 'buoymanPop', { p, v: 1, r: rnd(0.92, 1.1) });
    if (glass) for (let k = 0; k < 9 * FX.q; k++) Debris.chip('shard', vadd(p, [rnd(-0.08, 0.08), rnd(-0.08, 0.08), rnd(-0.08, 0.08)]), [rnd(-2, 2), rnd(-0.5, 2.5), rnd(-2, 2)], [0.1, 0.34, 0.27], 0, 0.1, rnd(0.5, 1.2), 3, 'glass');
    // what is cork goes up, as everything of cork does now
    for (let k = 0; k < (glass ? 4 : 16) * FX.q; k++) FX.add({ p: vadd(p, [rnd(-0.1, 0.1), rnd(-0.1, 0.1), rnd(-0.1, 0.1)]), v: [rnd(-1, 1), rnd(0, 1.4), rnd(-1, 1)], t: 16, s: rnd(0.008, 0.02), c: glass ? [0.2, 0.5, 0.42] : [0.42, 0.3, 0.17], a: 1, l: rnd(1.4, 2.8), g: 1.6, d: 1.4 });
    this.stance += 15;
    this.vy -= 1.2;
    if (this.buoy < 0.02 && !this.dead) this.breakOpen(3.6);
    void h;
  }
  // ───── where to hang next: high, across something, in sight
  stations(near) {
    const p = G.player, y = p.pos[1], eye = [p.pos[0], y + 1.5, p.pos[2]];
    let best = null;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU + rnd(0.3), r = near ? rnd(4, 6) : rnd(6, 11), x = p.pos[0] + sin(a) * r, z = p.pos[2] + cos(a) * r, up = World.height(x, z, y + 3.4);
      const void_ = up < y - 2.6, Y = void_ ? y + 0.8 : max(up, y - 1) + 0.75, w = World.collide(x, z, this.r, -1e9, 1e9, Y, 2, 1.9);
      let s = rnd(1.1) - 0.05 * hyp(x - this.pos[0], z - this.pos[2]) + 0.35 * clamp(up - y, 0, 4) - (abs(w[0] - x) + abs(w[1] - z) > 0.1 ? 4 : 0);
      if (abs(wrapA(a - G.cam.yaw)) < 0.7) s += 0.9;
      if (World.through(eye, [x, Y + 1.2, z]) < 1) s -= 3.5;
      if (this.pos && hyp(x - this.pos[0], z - this.pos[2]) < 3) s -= 1.5;
      // a gulf between: what he likes best
      const m = World.height((x + p.pos[0]) / 2, (z + p.pos[2]) / 2, y + 0.5);
      if (m < y - 2.6) s += 1.3;
      // and something to be made fast to
      let g = null;
      for (let q = 1.4; q < r - 0.8 && !g; q += 0.7) g = this.ground(x - sin(a) * q, z - cos(a) * q, void_ ? y : Y - 0.75);
      if (!g) s -= 2.5;
      if (!best || s > best.s) best = { s, at: [x, Y, z], g: g || [p.pos[0], y, p.pos[2]] };
    }
    return best;
  }
  wantsAway() {
    const t = G.time - (this.since || 0);
    return this.buoy < 0.3 ? 0 : this.crowd > 2.4 ? 2.4 : t > 13 ? 1.1 : this.blind > 1.2 ? 2 : 0.08;
  }
  // at the end of his line he goes slowly round
  keep() {
    const w = this.want, S = this.station, p = G.player;
    if (!S) return;
    w.x = clamp((S[0] - this.pos[0]) * 1.3, -2, 2);
    w.z = clamp((S[2] - this.pos[2]) * 1.3, -2, 2);
    if (this.buoy < 0.3) {
      // nothing to hang from: he drags himself
      const a = yawOf(this.pos, p.pos), g = this.mind.d - 1.2;
      w.x = sin(a) * clamp(g, -0.4, 0.75);
      w.z = cos(a) * clamp(g, -0.4, 0.75);
    }
  }
  calm(dt) {
    const w = this.want, S = this.station;
    w.turn = 0.25;
    if (S) {
      w.x = clamp((S[0] - this.pos[0]) * 0.9, -1, 1) + 0.14 * this.sway.n(2, 0.13);
      w.z = clamp((S[2] - this.pos[2]) * 0.9, -1, 1) + 0.14 * this.sway.n(3, 0.13);
    }
    // He calls across the water, and listens, and nobody has answered yet
    if ((this.hailT -= dt) < 0) {
      this.hailT = rnd(13, 26);
      this.hail = 2.4;
      w.yaw = this.yaw + rnd(-1.4, 1.4);
      Snd.play('buoymanHail', { p: this.pos, v: 1, r: rnd(0.95, 1.04) });
    }
  }
  comesDown() {
    return false;
  }
  fight(dt) {
    const p = G.player, m = this.mind;
    if (p.dead || G.cut) {
      this.want.x = this.want.z = 0;
      this.want.yaw = yawOf(this.pos, p.pos);
      this.want.turn = 0.3;
      return;
    }
    this.crowd = this.dist() < 2.6 ? this.crowd + dt : max(0, this.crowd - dt * 0.7);
    if ((this.lookT = (this.lookT || 0) - dt) < 0) {
      this.lookT = 0.4;
      this.sees = World.through([this.pos[0], this.pos[1] + 1.7, this.pos[2]], [p.pos[0], p.pos[1] + 1.3, p.pos[2]]) >= 1;
    }
    this.blind = this.sees ? 0 : (this.blind || 0) + dt;
    let n = m.think(dt);
    if (n && !this.sees && /shot|ring|torch|swoop/.test(n)) n = m.next = null;
    if (!n && this.blind > 1.1 && m.cool <= 0 && this.buoy > 0.3) n = 'away'; // something is in the way: he goes where nothing is
    if (n && this.buoy < 0.3 && !/butt|kick|blank|shot/.test(n)) n = m.next = null;
    if (n) this.perform(n);
    else if (m.gone > 5) {
      this.roused = false;
      m.reset();
      this.set('calm');
    }
  }
  // ───── how he goes: not on anything
  travel(dt) {
    const w = this.want, v = this.v, sp = this.speed, e = wrapA(w.yaw - this.yaw), top = sp.turn * w.turn, x0 = v[0], z0 = v[1], T = this.tow;
    this.w = damp(this.w, clamp(e * 6, -top, top), 7, dt);
    this.yaw += this.w * dt;
    if (this.slung) return;
    if (T) {
      const d = [T.to[0] - this.pos[0], T.to[1] - this.pos[1], T.to[2] - this.pos[2]], l = vlen(d);
      T.t += dt;
      const q = min(T.fast, 1.5 + 13 * T.t, 1.2 + l * 3.4) / (l || 1);
      v[0] = damp(v[0], d[0] * q, 9, dt);
      v[1] = damp(v[1], d[2] * q, 9, dt);
      this.vy = damp(this.vy, d[1] * q, 9, dt);
      if (l < 0.5 || T.t > 3.4) this.tow = null;
    } else {
      const ax = w.x - v[0], az = w.z - v[1], al = hyp(ax, az), k = al > 1e-5 ? min(1, (sp.accel * dt) / al) : 0;
      v[0] += ax * k;
      v[1] += az * k;
    }
    let mx = (v[0] + this.push[0]) * dt, mz = (v[1] + this.push[1]) * dt;
    const q = exp(-(this.buoy < 0.3 ? 6 : 2.8) * dt), s = sin(this.yaw), c = cos(this.yaw), m = this.clip;
    this.push[0] *= q;
    this.push[1] *= q;
    if (m && m.root && this.state !== 'spit') {
      const z = m.rootAt(this.ct);
      let d = z - this.rootL;
      this.rootL = z;
      if (d > 0 && this.state === 'attack') {
        d *= this.aim.reach;
        const g = this.dist(), near = m.stop === undefined ? 0.45 : m.stop;
        if (g < near + 0.4) d *= sat((g - near + 0.1) / 0.5);
      }
      mx += s * d;
      mz += c * d;
    }
    // his legs do not come along at once
    const f = dt > 0 ? 1 / dt : 0, gx = (mx - (this.wasM ? this.wasM[0] : mx)) * f * f, gz = (mz - (this.wasM ? this.wasM[1] : mz)) * f * f, F = clamp(s * gx + c * gz, -14, 14), S = clamp(c * gx - s * gz, -14, 14), h = min(dt, 0.033);
    this.wasM = [mx, mz];
    this.pendV[0] += (-17 * this.pend[0] - 2.1 * this.pendV[0] - 1.5 * F) * h;
    this.pendV[1] += (-17 * this.pend[1] - 2.1 * this.pendV[1] - 1.5 * S) * h;
    for (const i of [0, 1]) this.pend[i] = clamp(this.pend[i] + this.pendV[i] * h, -1.1, 1.1);
    this.lean[0] = damp(this.lean[0], clamp((c * (v[0] - x0) - s * (v[1] - z0)) * f * 0.05, -0.3, 0.3), 5, dt);
    this.lean[1] = damp(this.lean[1], clamp((s * (v[0] - x0) + c * (v[1] - z0)) * f * 0.05, -0.3, 0.35), 5, dt);
    this.go2(mx, mz, dt);
  }
  go2(mx, mz, dt) {
    const [x, z] = this.astray ? Flail.home(this, this.pos[0] + mx, this.pos[2] + mz, this.r, dt) : World.collide(this.pos[0] + mx, this.pos[2] + mz, this.r, -1e9, 1e9, this.pos[1] + 0.25, 2, 1.9);
    this.pos[0] = x;
    this.pos[2] = z;
    this.float(dt);
  }
  float(dt) {
    const p = this.pos, land = World.land(p[0], p[2]), h = World.height(p[0], p[2], p[1] + 0.5), deep = h <= land + 0.02 && World.gulf(p[0], p[2], land), g = deep ? -9 : h, k = this.buoy, m = this.state === 'attack' && this.clip;
    let Y = this.station ? this.station[1] : g + 1.2, top = 2.3;
    if (k < 0.62) Y = min(Y, max(g, -0.4) + 1.6 * (k / 0.62)); // he hangs lower and lower
    if (this.state === 'open' || this.state === 'spit') Y = g + 0.1;
    if (this.state === 'hauled') Y = g + 0.5;
    const D = m ? this.p('dive') : 0;
    if (D > 0.02) (Y = lerp(Y, max(g, G.player.pos[1]) + 0.12, D)), (top = 7);
    if (m && m.name === 'adrift') (Y = p[1] + 2), (top = 1.9);
    if (this.dead) (Y = this.lost_ ? p[1] + 9 : g), (top = this.lost_ ? 0.6 + 2.2 * min(this.deadT, 4) : 1.5);
    Y = max(Y, g + 0.02);
    if (this.tow) p[1] += this.vy * dt;
    else {
      this.vy += ((Y - p[1]) * lerp(11, 70, D) - lerp(4.6, 13, D) * this.vy) * dt;
      if (k < 0.1 && p[1] > g + 0.3 && !this.lost_) this.vy = min(this.vy, 0) - 9 * dt; // nothing holds him now
      else this.vy = clamp(this.vy, -top, top);
      p[1] += this.vy * dt;
    }
    if (deep && p[1] < -0.3 && !this.lost_) return this.sinks();
    if (p[1] < g + 0.01) {
      if (this.vy < -4) this.alights(sqrt(max(0, -this.vy - 3)) * 1.2, {});
      p[1] = g + 0.01;
      this.vy = max(0, this.vy);
    }
  }
  // ───── his line is struck
  cutLine() {
    if (!this.stake || this.dead || (this.state === 'attack' && this.move === 'adrift')) return;
    const s = this.stake.slice();
    this.stake = null;
    Snd.play('buoymanSnap', { p: s, v: 1 });
    FX.dust(s, 4, 0.3);
    this.free();
    if (this.buoy < 0.45) return;
    this.tow = null;
    this.vy = 1.5;
    if (this.state === 'open' || this.state === 'spit') return;
    this.perform('adrift', { sure: true, hold: 0, wind: 1, rec: 1 });
    this.voice('hurt');
  }
  onHook(h) {
    if (h && /^float/.test(h.part || '')) {
      this.pop(+h.part.slice(5));
      return 'slip';
    }
    this.free();
    this.tow = null;
    const r = super.onHook(h);
    if (h && h.part !== 'line' && this.stake && this.buoy > 0.45) this.stake = null; // torn out, stake and all: he drives another when he can
    this.station = null;
    return r === 'slip' ? r : 'come';
  }
  onHaul(dt, o) {
    super.onHaul(dt, o);
    this.vy = damp(this.vy, clamp((G.player.pos[1] + 0.35 - this.pos[1]) * 4, -5, 5), 10, dt);
    this.pos[1] += this.vy * dt;
  }
  hurt(d, poise, h) {
    const part = h.part || '';
    if (part === 'line') {
      this.cutLine();
      return 'none';
    }
    if (/^float/.test(part)) {
      this.pop(+part.slice(5), h);
      if (this.dead || this.state === 'open') return 'flesh';
      d *= 0.4;
      if (!this.roused) this.rouse(true);
    }
    const r = super.hurt(d, poise, h);
    // cork comes off him in crumbs, and they go up
    if (r === 'flesh' && !/^leg/.test(part)) for (let i = 0; i < 7 * FX.q; i++) FX.add({ p: vadd(h.p || this.core(), [rnd(-0.1, 0.1), rnd(-0.1, 0.1), rnd(-0.1, 0.1)]), v: [rnd(-1.2, 1.2), rnd(-0.4, 1.2), rnd(-1.2, 1.2)], t: 16, s: rnd(0.007, 0.016), c: [0.42, 0.3, 0.17], a: 1, l: rnd(1.2, 2.6), g: 1.5, d: 1.5 });
    return r;
  }
  // both boots gone: up
  onLose(part) {
    if (part.id !== 'legL' && part.id !== 'legR') return;
    this.stance += 30;
    if (this.station) this.station[1] += 0.7;
    if (this.lost.legL && this.lost.legR && !this.dead && this.buoy > 0.3) {
      this.lost_ = true;
      this.stake = null;
      this.hp = 0;
      this.die({ dir: [0, 1, 0], p: this.core(), up: true });
    }
  }
  die(h) {
    this.free();
    super.die(h);
    if (this.lost_) {
      this.lies = 5.2;
      this.play(BUO_MOVES.adrift, 10);
      Snd.play('buoymanLost', { p: this.pos, v: 1.2 });
      return;
    }
    // they let go of him one after another
    this.fl.forEach((k, i) => k && G.after(0.25 + i * 0.2 + rnd(0.1), () => !this.gone && this.pop(i)));
  }
  breakOpen(t) {
    this.free();
    this.tow = null;
    super.breakOpen(t);
  }
  reel(h, f) {
    this.free();
    super.reel(h, f);
  }
  onSling(o) {
    this.slung = o;
    if (!o) return;
    this.free();
    this.stake = this.station = null;
    this.pos[0] = o.p[0];
    this.pos[1] = o.p[1] - 1.55;
    this.pos[2] = o.p[2];
    this.yaw = this.want.yaw = atan2(-o.out[0], -o.out[2]);
    this.w = this.vy = 0;
    this.st = 0;
  }
  ready(w) {
    super.ready(w);
    if (!this.station && !this.dead) {
      // wherever he has come to, he makes fast
      const p = this.pos, a = this.yaw + rnd(-0.8, 0.8), g = World.height(p[0], p[2], p[1] + 0.5);
      this.stake = this.ground(p[0] + sin(a) * 1.3, p[2] + cos(a) * 1.3, g) || this.stake;
      this.station = [p[0], max(g, G.player.pos[1] - 1) + 0.75, p[2]];
      this.since = G.time;
    }
  }
  // ───── what happens in his moves
  over(P, dt) {
    const m = this.clip, t = this.ct, p = G.player;
    if (this.slung) (P[BUO.at('pitch')] = 1.25), (P[BUO.at('legs')] = 0.1), (P[BUO.at('kL')] = 1);
    this.hail = max(0, this.hail - dt);
    if (this.hail > 0 && this.state === 'calm') {
      const k = smooth(0, 0.4, this.hail) * smooth(2.4, 2, this.hail);
      P[BUO.at('head')] -= 0.75 * k;
      P[BUO.at('nod', 1)] -= 0.4 * k;
      P[BUO.at('L')] = lerp(P[BUO.at('L')], 0.14, k);
      P[BUO.at('L', 1)] = lerp(P[BUO.at('L', 1)], 1.8, k);
      P[BUO.at('L', 2)] = lerp(P[BUO.at('L', 2)], 0.4, k);
      P[BUO.at('kL')] = max(P[BUO.at('kL')], k);
    }
    if (this.buoy < 0.3 && !this.dead) {
      // on his knees, on the gun
      P[BUO.at('y')] -= 0.5;
      P[BUO.at('legs')] = 1.45;
      P[BUO.at('legs', 2)] = 2.35;
      P[BUO.at('nod')] += 0.3;
    }
    if (m && m.lights) this.at(m.lights, 'light', () => this.strikeLight());
    if (this.state !== 'attack' || !m) return;
    if (m.fires) this.at(m.fires, 'fire', () => this.fire(m));
    if (m.quoit) this.at(m.quoit, 'quoit', () => this.throwRing());
    if (m.blasts) this.at(m.blasts, 'blast', () => this.blastAt(m));
    if (m.tosses) this.at(m.tosses, 'toss', () => this.throwLight());
    if (m.sinks) m.sinks.forEach((c, i) => this.at(c, 'sink' + i, () => this.sinker(i)));
    if (m.casts) this.at(m.casts, 'cast', () => this.goAway());
    if (m.catches) this.at(m.catches, 'catch', () => this.catchOn());
    if (m.name === 'swoop' && t > 1.05 && t < 1.7) Snd.run(this, 'buoymanRush', this.pos, 0.8, 1);
    if (m.name === 'plummet' && !this.tow && !this.ev.down) {
      this.ev.down = 1;
      this.comeDown();
    }
    if (this.holds === 'line') Snd.run(this, 'buoymanHaul', this.pos, 0.8, 1);
    void p;
  }
  strikeLight() {
    this.flareT = 7;
    Snd.play('buoymanFlare', { p: this.sk.P[9].slice(), v: 1 });
    G.light(this.sk.P[9], [5, 0.7, 0.4], 9, 0.3);
  }
  muzzle(q = 0.53) {
    const K = this.sk, W = K.P[12], d = vnorm(vsub(W, K.P[11]));
    return [vmad(vadd(K.P[13], qrot(K.R[13], [0, 0, 0])), d, q - 0.34), d];
  }
  smoke(p, d, n, k) {
    for (let i = 0; i < n * FX.q; i++) FX.add({ p: vmad(p, d, rnd(0, 0.5) * k), v: vadd(vmul(d, rnd(1, 7) * k), [rnd(-0.7, 0.7), rnd(-0.2, 0.9), rnd(-0.7, 0.7)]), t: 1, s: 0.12 * k, s1: rnd(0.6, 1.4) * k, c: [0.34, 0.35, 0.34], a: 0.5, l: rnd(0.8, 2), d: 2.6 });
    FX.sparks(p, 14, d, [3, 1.6, 0.5], 9);
    FX.flash(p, 1.1 * k, [2.6, 1.6, 0.7], 0.12);
    G.light(p, [8, 4.6, 1.8], 9 * k, 0.14);
  }
  fire(m) {
    const [p, d] = this.muzzle(), q = G.player, aim = vnorm(vsub([q.pos[0] + (q.v ? q.v[0] : 0) * 0.12, q.pos[1] + 1.05, q.pos[2] + (q.v ? q.v[1] : 0) * 0.12], p)), to = vdot(aim, d) > 0.8 ? aim : d;
    Snd.play('buoymanGun', { p: p.slice(), v: 1 });
    this.smoke(p, d, 16, 1);
    G.shake(0.25 * sat(1.4 - this.dist() / 14));
    this.push[0] -= d[0] * 2.4;
    this.push[1] -= d[2] * 2.4;
    this.shot = { p: p.slice(), v: vadd(vmul(to, 25), [0, 0.5, 0]), t: 0, dmg: m.dmg, stuck: 0 };
  }
  flyShot(dt) {
    const q = this.shot, p = G.player;
    if (!q) return;
    q.t += dt;
    if (q.stuck) {
      // it has missed. He winds it in
      q.stuck += dt;
      if (q.stuck > 0.5) {
        const a = this.sk.P[12], d = vsub(a, q.p), l = vlen(d);
        q.p = vmad(q.p, d, min(1, (13 * dt) / (l || 1)));
        if (l < 0.6) this.shot = null;
      }
      return;
    }
    const was = q.p.slice();
    q.v[1] -= 4 * dt;
    for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt;
    Snd.run(this, 'buoymanLine', q.p, 0.9, 1);
    const h = G.sweep(was, was, q.p, q.p, p.caps(), 0.17);
    if (h) {
      const r = p.takeHit({ dmg: q.dmg * (this.might || 1), kind: 'light', foe: this, parry: true, from: was });
      if (r === 'parry') this.shot = null;
      if (r === 'hit') {
        this.shot = null;
        this.bring();
      }
      if (r !== 'none' && r !== 'dodge') return;
    }
    if (q.p[1] < World.height(q.p[0], q.p[2], was[1] + 0.2) + 0.03 || World.through(was, q.p) < 1 || q.t > 1.1) {
      q.stuck = 0.01;
      q.p = was;
      FX.dust(was, 5, 0.3);
      Snd.play('buoymanStake', { p: was, v: 0.6, r: 1.2 });
    }
  }
  // the ring runs down the line, and up he comes: to where the Saviour hangs if there is a floor there, or else only as far as his own floor goes
  bring() {
    const p = G.player, A = p.pos.slice(), S = this.pos, d = max(0.1, dist2(A, S)), u = [(S[0] - A[0]) / d, (S[2] - A[2]) / d], safe = (x, z, y) => { const h = World.height(x, z, y + 0.5); return !World.gulf(x, z, World.land(x, z)) || h > World.land(x, z) + 0.1 ? h : -99; };
    let E = null, across = false;
    const far = max(0.5, d - 1.5), x = A[0] + u[0] * far, z = A[2] + u[1] * far, h = safe(x, z, S[1] + 0.3);
    if (h > S[1] - 4 && h > -50) (E = [x, h, z]), (across = true);
    for (let q = min(far, 5); q > 0.4 && !E; q -= 0.5) {
      const X = A[0] + u[0] * q, Z = A[2] + u[1] * q, H = safe(X, Z, A[1] + 1);
      if (H > A[1] - 1.5) E = [X, H, Z];
    }
    E = E || A;
    const long = max(0.5, dist2(A, E)), dur = clamp(0.55 + long / 5.2, 1.3, 3), O = (this.rope = { t: 0, dur, A, E });
    const at = () => {
      const e = smooth(0.3, dur - 0.1, O.t), y = lerp(A[1], E[1], e) + 1.3 + sin(PI * e) * min(1.5, 0.5 + long * 0.14) + 0.35 * smooth(0, 0.3, O.t) * (1 - smooth(dur - 0.3, dur, O.t));
      return [lerp(A[0], E[0], e) + 0.05 * sin(O.t * 9), y, lerp(A[2], E[2], e) + 0.05 * cos(O.t * 7)];
    };
    if (!p.hold({ at, yaw: () => yawOf(p.pos, this.pos), dur: dur + 0.3, need: across ? 9 : 7, onFree: broke => this.letGo(broke) })) return void (this.rope = null);
    this.holds = 'line';
    Snd.play('buoymanCaught', { p: A, v: 1 });
    this.perform('haul', { sure: true, hold: 0, wind: 1, rec: 1 });
  }
  letGo(broke) {
    const was = this.holds;
    this.holds = '';
    this.rope = null;
    this.ringAt = null;
    if (!was || !broke || this.dead) return;
    // the line goes slack all at once, and he goes backwards with it
    this.voice('hurt');
    const a = yawOf(G.player.pos, this.pos);
    this.push[0] += sin(a) * 4;
    this.push[1] += cos(a) * 4;
    this.stance += 18;
    if (this.state === 'attack') {
      this.mind.ended();
      this.ready(10);
    }
  }
  hauling(dt) {
    const O = this.rope, p = G.player;
    if (!O || this.holds !== 'line') return;
    O.t += dt;
    if (O.t < O.dur) return;
    this.free(); // set down, none too gently. There: safe
    this.rope = null;
    p.takeHit({ dmg: 9 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
    Impact.land(p.pos.slice(), 0.9, { still: true });
    if (this.state === 'attack') {
      this.mind.ended();
      this.mind.cool = 0.9;
      this.ready(8);
    }
  }
  throwRing() {
    const p = G.player, a = this.sk.P[9].slice(), b = vadd(p.pos, [(p.v ? p.v[0] : 0) * 0.35, 1.5, (p.v ? p.v[1] : 0) * 0.35]), T = clamp(dist2(a, b) / 9.5, 0.3, 1.1);
    this.quoit = { p: a, v: [(b[0] - a[0]) / T, (b[1] - a[1]) / T + 2.2 * T, (b[2] - a[2]) / T], t: 0, r: 0 };
  }
  flyRing(dt) {
    const q = this.quoit, p = G.player;
    if (!q) return;
    q.t += dt;
    q.r += dt * 11;
    if (q.on) {
      // it is of cork, and he is in it
      if (!p.held || this.holds !== 'ring') return void (this.quoit = null);
      return;
    }
    if (!q.down) {
      q.v[1] -= 4.4 * dt;
      for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt;
      Snd.run(this, 'buoymanWhirrs', q.p, 0.6, 1);
      const dy = q.p[1] - p.pos[1];
      if (hyp(q.p[0] - p.pos[0], q.p[2] - p.pos[2]) < 0.42 && dy > 0.2 && dy < 2 && !(p.clip && p.clip.iframe) && !p.held && !p.aloft && !p.dead) {
        const r = p.takeHit({ dmg: 4 * (this.might || 1), kind: 'light', foe: this, parry: true, from: this.pos });
        if (r === 'parry') return void ((this.quoit = null), 0);
        if (r === 'hit') return this.ringed(q);
      }
      const g = World.height(q.p[0], q.p[2], q.p[1] + 0.4);
      if (q.p[1] < g + 0.1) {
        q.p[1] = g + 0.1;
        q.down = 0.01;
        Snd.play('buoymanPop', { p: q.p.slice(), v: 0.5, r: 0.8 });
      }
      return;
    }
    // missed: it lies a moment, thinks better of it, and goes up
    q.down += dt;
    if (q.down > 1.1) q.p[1] += (q.down - 1.1) * 3 * dt * 4;
    if (q.down > 4) this.quoit = null;
  }
  ringed(q) {
    const p = G.player, A = p.pos.slice(), O = { t: 0 };
    if (!p.hold({ at: () => [A[0] + 0.1 * sin(q.t * 3), A[1] + 1.3 + 1.35 * smooth(0, 0.9, q.t - O.t) + 0.06 * sin(q.t * 4), A[2] + 0.1 * cos(q.t * 2.3)], dur: 1.8, need: 6, onFree: () => ((this.holds = ''), (this.quoit = null)) })) return;
    O.t = q.t;
    q.on = true;
    this.holds = 'ring';
    Snd.play('buoymanCaught', { p: A, v: 0.9, r: 1.1 });
    // there he hangs, and here comes help
    this.mind.cool = 0;
    this.mind.drive = 1.2;
    this.mind.next = this.dist() > 3 ? 'swoop' : 'butt';
    this.mind.nt = 0;
  }
  blastAt(m) {
    const [p, d] = this.muzzle(), q = G.player, a = yawOf(this.pos, q.pos), l = dist2(p, q.pos);
    Snd.play('buoymanGun', { p: p.slice(), v: 1, r: 1.16 });
    this.smoke(p, d, 30, 1.7);
    G.shake(0.4);
    this.push[0] -= d[0] * 3;
    this.push[1] -= d[2] * 3;
    if (l > 3.3 || abs(wrapA(a - this.yaw)) > 0.62 || abs(q.pos[1] + 1 - p[1]) > 2.2) return;
    if (q.takeHit({ dmg: m.dmg * (this.might || 1), kind: 'heavy', foe: this, parry: false, from: this.pos }) === 'hit') this.onLanded(m);
  }
  // a push that does not ask how near the edge is
  onLanded(m) {
    if (!m.shoves) return;
    const a = yawOf(this.pos, G.player.pos);
    this.shoving = { t: 0.3, v: m.shoves, a };
  }
  shoved(dt) {
    const S = this.shoving, p = G.player;
    if (!S) return;
    S.t -= dt;
    if (S.t <= 0 || p.dead || p.held) return void (this.shoving = null);
    const v = S.v * (S.t / 0.3) * dt, [x, z] = World.collide(p.pos[0] + sin(S.a) * v, p.pos[2] + cos(S.a) * v, p.r, G.zMin, G.zMax, p.pos[1], 1, 1.75);
    p.pos[0] = x;
    p.pos[2] = z;
  }
  throwLight() {
    const p = G.player, a = this.sk.P[9].slice(), b = vadd(p.pos, [(p.v ? p.v[0] : 0) * 0.5, 0.1, (p.v ? p.v[1] : 0) * 0.5]), T = clamp(dist2(a, b) / 8, 0.45, 1.2);
    this.flareT = 0;
    this.torch = { p: a, v: [(b[0] - a[0]) / T, (b[1] - a[1]) / T + 4.5 * T, (b[2] - a[2]) / T], t: 0 };
    Snd.play('buoymanWhirr', { p: a, v: 0.6 });
    Troupe.cry(this, 22); // whoever is about sees that, too
  }
  redLights(dt) {
    const q = this.torch, p = G.player;
    if (q) {
      q.v[1] -= 9 * dt;
      for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt;
      this.red(q.p, 0.7, dt);
      const g = World.height(q.p[0], q.p[2], q.p[1] + 0.4);
      if (q.p[1] < g + 0.05) {
        this.torch = null;
        if (g > -0.05) this.fires.push({ p: [q.p[0], g + 0.06, q.p[2]], t: 0, w: 0 }), Snd.play('buoymanFlare', { p: q.p, v: 0.8, r: 0.9 });
        else FX.splash([q.p[0], 0, q.p[2]], 0.4, 10);
      }
    }
    for (const f of this.fires) {
      f.t += dt;
      f.w -= dt;
      this.red(f.p, 1.25 * (1 - smooth(3.4, 4.2, f.t)), dt);
      if (f.t < 4 && f.w <= 0 && dist2(f.p, p.pos) < 0.85 && abs(f.p[1] - p.pos[1]) < 0.9) {
        f.w = 0.55;
        p.takeHit({ dmg: 6 * (this.might || 1), kind: 'light', foe: this, parry: false, from: f.p });
      }
    }
    if (this.fires.length && this.fires[0].t > 4.3) this.fires.shift();
  }
  // red light: magnesium and strontium, and it does not go out under water
  red(p, k, dt) {
    const f = k * (0.85 + 0.3 * n1(G.time * 23 + this.seed));
    FX.glows.push({ p, s: 0.8 * k, c: [1.15 * f, 0.12 * f, 0.06 * f] }, { p, s: 0.16 * k, c: [4 * f, 1.6 * f, 1.1 * f] });
    if (random() < dt * 60 * FX.q) FX.add({ p, v: [fxr(-0.8, 0.8), fxr(0.6, 2.4), fxr(-0.8, 0.8)], t: 3, s: fxr(0.008, 0.02), c: [3.4, 0.5, 0.25], l: fxr(0.3, 0.9), g: -2.4, d: 1 });
    if (random() < dt * 9 * FX.q) FX.add({ p, v: [fxr(-0.15, 0.15), fxr(0.8, 1.5), fxr(-0.15, 0.15)], t: 1, s: 0.06, s1: fxr(0.3, 0.6), c: [0.16, 0.06, 0.055], a: 0.2, l: fxr(0.8, 1.6), d: 0.7 });
  }
  sinker(i) {
    const K = this.sk, p = vadd(vlerp(K.P[16], K.P[19], i / 2), [0, 0.25, 0]);
    this.sinkers.push({ p, v: [(this.v[0] || 0) * 0.6 + sin(this.yaw) * 0.8, 0, (this.v[1] || 0) * 0.6 + cos(this.yaw) * 0.8], t: 0 });
    Snd.play('buoymanWhirr', { p, v: 0.5, r: 0.8 });
    this.vy += 0.9;
  }
  drops(dt) {
    const p = G.player;
    for (const q of this.sinkers) {
      if (q.down) {
        q.down += dt;
        continue;
      }
      q.t += dt;
      q.v[1] -= 16 * dt;
      for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt;
      const g = World.height(q.p[0], q.p[2], q.p[1] + 0.4);
      if (q.p[1] > g + 0.06) continue;
      q.p[1] = g + 0.05;
      q.down = 0.01;
      Impact.land(q.p, 1.4, { snd: 'buoymanLead' });
      Collapse.bear(q.p, 0.25);
      if (dist2(q.p, p.pos) < 0.8 && abs(g - p.pos[1]) < 1) p.takeHit({ dmg: 13 * (this.might || 1), kind: 'heavy', foe: this, parry: false, from: q.p });
    }
    this.sinkers = this.sinkers.filter(q => !(q.down > 3));
  }
  goAway() {
    const n = this.stations(this.buoy < 0.55);
    if (!n) return;
    this.stake = n.g;
    this.station = n.at;
    this.since = G.time;
    this.crowd = 0;
    this.tow = { to: this.station, t: 0, fast: 8 };
    Snd.play('buoymanStake', { p: n.g, v: 0.8 });
    Snd.play('buoymanSwoop', { p: this.pos, v: 0.7 });
    FX.dust(n.g, 4, 0.25);
  }
  // adrift: he shoots his line into the ground by your feet, and it holds
  catchOn() {
    const p = G.player, a = yawOf(p.pos, this.pos), [m, d] = this.muzzle();
    this.smoke(m, d, 16, 1);
    Snd.play('buoymanGun', { p: m, v: 1, r: 1.05 });
    const g = this.ground(p.pos[0] + sin(a) * 0.5, p.pos[2] + cos(a) * 0.5, p.pos[1]) || [p.pos[0], p.pos[1], p.pos[2]];
    this.stake = g;
    FX.dust(g, 8, 0.4);
    Snd.play('buoymanStake', { p: g, v: 1 });
    if (dist2(g, p.pos) < 0.75) p.takeHit({ dmg: 9 * (this.might || 1), kind: 'light', foe: this, parry: true, from: m });
    G.after(0.42, () => !this.dead && !this.gone && this.stake === g && this.state === 'attack' && this.perform('plummet', { sure: true, hold: 0, wind: 1, rec: 1 }));
  }
  comeDown() {
    const g = this.stake || G.player.pos.slice();
    this.tow = { to: [g[0], g[1] + 0.05, g[2]], t: 0.25, fast: 15 };
    this.falling = g;
  }
  touchdown() {
    const g = this.falling, p = G.player;
    if (!g || (this.tow && vdist(this.pos, g) > 0.75)) return;
    this.falling = this.tow = null;
    this.vy = 0;
    Impact.land([this.pos[0], g[1], this.pos[2]], 2, { snd: 'buoymanLead' });
    Collapse.bear(g, 0.6);
    G.shake(0.5);
    if (dist2(this.pos, p.pos) < 1.45 && abs(this.pos[1] - p.pos[1]) < 1.6 && p.takeHit({ dmg: 16 * (this.might || 1), kind: 'slam', foe: this, parry: false, from: this.pos }) === 'hit') this.mind.tell('landed');
    this.station = null; // for a moment he stands on his own feet, and is as surprised as anybody
    this.breakOpen(2);
  }
  // ───── the body
  core() {
    return this.sk.P[3].slice();
  }
  headP() {
    return this.sk.P[5];
  }
  lockP() {
    return vadd(this.sk.P[3], [0, -0.05, 0]);
  }
  caps() {
    const K = this.sk, P = K.P, L = [
      [P[1], P[3], 0.29, 'body'],
      [P[4], K.attach(5, [0, 1.95, 0.03]), 0.17, 'head'],
    ];
    if (!this.lost.legL) L.push([P[14], P[16], 0.11, 'legL']);
    if (!this.lost.legR) L.push([P[17], P[19], 0.11, 'legR']);
    if (!this.lost.armL) L.push([P[8], P[9], 0.09, 'armL']);
    if (!this.lost.armR) L.push([P[11], P[12], 0.12, 'armR']);
    if (!this.dead) BUO_FLOATS.forEach((f, i) => this.fl[i] && L.push([P[37 + i * 3], P[37 + i * 3], f.s * 1.25, 'float' + i]));
    if (this.stake && !this.dead && !this.tow) {
      const a = vadd(this.stake, [0, 0.25, 0]), b = K.attach(1, [0, 1.12, 0.14]), l = vdist(a, b);
      L.push([a, vlerp(a, b, min(1, 2.6 / (l || 1))), 0.09, 'line']);
    }
    return L;
  }
  weapon(m) {
    const K = this.sk, n = m.name;
    if (n === 'butt') return [K.P[11], K.attach(13, [-0.95, 0.86, 0.06]), 0.18];
    return [vlerp(K.P[15], K.P[18], 0.5), vmad(vlerp(K.P[16], K.P[19], 0.5), vnorm(vsub(K.P[16], K.P[15])), 0.22), 0.3];
  }
  standing(B) {
    const S = this.sway, at = (k, i = 0) => BUO.at(k, i), r = this.roused ? 1 : 0.7;
    B[at('pitch')] += 0.07 * S.n(3, 0.35) * r;
    B[at('roll')] += 0.08 * S.n(4, 0.3) * r;
    B[at('nod')] += 0.03 * S.b;
    B[at('head', 1)] += 0.25 * S.n(5, 0.4);
    B[at('head')] += 0.08 * S.n(6, 0.4);
    for (const k of ['L', 'R']) for (let i = 0; i < 3; i++) B[at(k, i)] += 0.03 * S.n(7 + i, 0.5);
    B[at('legs')] += 0.14 * S.n(11, 0.5);
    B[at('legs', 2)] += 0.2 * S.n(12, 0.4) + 0.1;
    if (this.state === 'fight' && this.mind.next === 'shot') B[at('aim')] = max(B[at('aim')], 0.75);
  }
  shape(P, dt) {
    const K = this.sk, p = (k, i = 0) => P[BUO.at(k, i)], S = this.sway, W0 = this.weary * 0.12;
    this.touchdown();
    this.hauling(dt);
    this.shoved(dt);
    K.root(this.pos.slice(), qaxis(0, 1, 0, this.yaw));
    // hung by the jacket: everything turns about a place between his shoulders
    const H = [0, 1.62, -0.02], q = qmul(qeuler(p('pitch') + this.lean[1] * 0.9, 0, 0), qaxis(0, 0, 1, p('roll') - this.lean[0] * 0.8)), b = K.b[1], o = qrot(q, vsub(b, H)), bob = 0.03 * S.n(14, 0.5);
    K.T[1] = [H[0] + o[0] - b[0], H[1] + o[1] - b[1] + p('y') + bob, H[2] + o[2] - b[2] + p('z')];
    K.L[1] = q;
    K.bend(2, p('nod') + W0, p('twist') * 0.45 - this.w * 0.05);
    K.bend(3, p('nod', 1) + W0, p('twist') * 0.55 - this.w * 0.05);
    let to = 0, up = 0;
    if (this.roused && !this.dead && this.state !== 'open') {
      const e = G.player.pos;
      to = clamp(wrapA(yawOf(this.pos, e) - this.yaw - p('twist')), -0.7, 0.7);
      up = clamp(atan2(this.pos[1] + 1.8 - e[1] - 1.4, max(1, dist2(this.pos, e))), -0.6, 0.7);
    }
    this.turnH = damp(this.turnH || 0, to, 6, dt);
    this.nodH = damp(this.nodH || 0, up, 6, dt);
    K.bend(4, p('head') * 0.4 + this.nodH * 0.4, p('head', 1) * 0.4 + this.turnH * 0.4);
    K.bend(5, p('head') * 0.6 + this.nodH * 0.6, p('head', 1) * 0.6 + this.turnH * 0.6);
    K.fk(1, 7);
    this.harness = K.attach(3, BUO_HARN);
    // left hand: on his line, unless it has something better to do
    K.fk(7, 8);
    const belt = K.attach(1, [0, 1.12, 0.14]);
    let W = K.attach(3, [p('L'), p('L', 1), p('L', 2)]);
    const kL = clamp(p('kL'));
    if (this.stake && kL < 0.99 && !this.dead) {
      const d = vnorm(vsub(this.stake, belt)), T = vadd(vmad(belt, d, 0.32), [0, 0.12, 0]);
      W = vlerp(vlerp(T, W, 0.15), W, kL);
    }
    K.limb(7, 8, 9, W, qrot(K.R[3], [0.7, -0.5, -0.5]));
    K.R[9] = K.R[8];
    // right arm: where the gun looks
    K.fk(10, 11);
    const aim = clamp(p('aim'));
    let V0 = K.attach(3, [p('R'), p('R', 1), p('R', 2)]), pole = qrot(K.R[3], [-0.7, -0.6, -0.4]);
    if (aim > 0.01 && !this.dead) {
      const Sh = K.P[10], e = this.state === 'attack' && this.clip.name === 'adrift' ? [G.player.pos[0], G.player.pos[1], G.player.pos[2]] : vadd(G.player.pos, [0, 1.1, 0]), d = vnorm(vsub(e, Sh)), s = sin(this.yaw), c = cos(this.yaw), E = vadd(Sh, vmul(vnorm([-c * 0.45 - s * 0.35, -0.8, s * 0.45 - c * 0.35]), vdist(K.b[10], K.b[11])));
      const G_ = vmad(E, d, vdist(K.b[11], K.b[12]) - p('gun') * 0.4);
      V0 = vlerp(V0, G_, aim);
      pole = vlerp(pole, vsub(E, Sh), aim);
    }
    K.limb(10, 11, 12, V0, pole);
    K.R[12] = K.R[11];
    K.T[13] = vmul(vnorm(vsub(K.b[12], K.b[11])), -p('gun'));
    K.fk(13, 14);
    // legs: they hang
    const fore = p('legs') + this.pend[0], wide = p('legs', 1), knee = max(0, p('legs', 2) + abs(this.pend[0]) * 0.25);
    K.bend(14, -fore, 0, wide + this.pend[1] * 0.8);
    K.bend(17, -fore * 0.94 - 0.05, 0, -wide + this.pend[1] * 0.8);
    K.bend(15, knee);
    K.bend(18, knee * 0.92 + 0.06);
    K.bend(16, 0.12 - this.pend[0] * 0.3);
    K.bend(19, 0.1 - this.pend[0] * 0.3);
    K.fk(14, 20);
    // his boots do not go into the ground
    const g = World.height(this.pos[0], this.pos[2], this.pos[1] + 0.5), low = min(K.P[16][1], K.P[19][1]) - 0.1;
    if (low < g && this.buoy > 0.3 && !this.dead) for (const i of [15, 18]) K.bend(i, knee + sat((g - low) * 2) * 1.1);
    if (low < g && this.buoy > 0.3 && !this.dead) K.fk(14, 20);
    for (const t of this.tails) t.step(dt, G.time, g + 0.03);
    this.cords.forEach((t, i) => this.fl[i] && t.step(dt, G.time, -99));
    // things that fly
    this.flyShot(dt);
    this.flyRing(dt);
    this.redLights(dt);
    this.drops(dt);
    this.lay(belt);
  }
  // his lines, and all that is not him
  lay(belt) {
    const K = this.sk, A = this.ropes, s = this.stake, q = this.shot, row = this.row;
    // the one he is made fast by
    A[0].hide = !s || this.dead || this.gone;
    if (s && !this.dead) {
      const top = vadd(s, [0.03, 0.5, 0.02]);
      this.rope_(0, belt, top, this.tow ? 0.02 : 0.05 * vdist(belt, top));
      this.pin.hide = false;
      this.pin.m = m4trs(s, qaxis(0, 1, 0, this.seed));
    } else this.pin.hide = true;
    // the one he shoots
    const hand = K.P[12], O = this.rope;
    A[1].hide = !(q || O);
    if (O) {
      const c = vadd(G.player.pos, [0, 1.25, 0]);
      this.rope_(1, hand, c, 0.02 + 0.2 * smooth(0.3, 0, O.t));
    } else if (q) this.rope_(1, hand, q.p, 0.06 * vdist(hand, q.p));
    const B = this.balls, put = (i, p, r) => ((B[i].hide = false), (B[i].m = m4trs(p, r || Q())));
    for (const b of B) b.hide = true;
    if (q) put(3, q.p, q.stuck ? Q() : qfromTo([0, -1, 0], vnorm(q.v)));
    this.sinkers.slice(-3).forEach((x, i) => put(i, x.p, x.down ? qaxis(1, 0, 0, 1.4) : Q()));
    // the ring
    const h = this.hoop, u = this.quoit;
    h.hide = !(u || O);
    if (O) {
      const c = vadd(G.player.pos, [0, 1.02, 0]), k = smooth(0, 0.32, O.t);
      h.m = m4trs(vlerp(hand, c, k), qmul(qaxis(0, 1, 0, O.t * 1.3), qaxis(1, 0, 0, 0.2 * sin(O.t * 6))));
    } else if (u) h.m = u.on ? m4trs(vadd(G.player.pos, [0, 1.1, 0]), qmul(qaxis(0, 1, 0, u.r * 0.1), qaxis(1, 0, 0, 0.12 * sin(u.t * 4)))) : m4trs(u.p, qmul(qaxis(0, 0, 1, u.down ? 0 : 0.3), qaxis(0, 1, 0, u.down ? 0 : u.r)));
    void row;
  }
  rope_(i, a, b, sag) {
    const o = BUO_LINE + i * 21, y = [0, 0, 0], L = this.pts || (this.pts = Array.from({ length: 21 }, () => [0, 0, 0]));
    for (let k = 0; k <= 20; k++) {
      const u = k / 20;
      vset(L[k], lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u));
    }
    for (let k = 0; k <= 20; k++) {
      const d = vnorm(vsub(L[min(20, k + 1)], L[max(0, k - 1)]));
      vset(y, 0, k * 0.1, 0);
      R.setBone(this.row, o + k, qfromTo([0, 1, 0], d), L[k], y);
    }
  }
  glow(dt) {
    super.glow(dt);
    this.lit = damp(this.lit, this.dead ? 0 : this.roused ? 1.5 : 1, 3, dt);
    this.act.em = this.lit * (0.85 + 0.15 * sin(G.time * 1.3 + this.seed)) + this.burnV * 20;
    this.flareT = max(0, this.flareT - dt);
    if (this.flareT > 0) this.red(this.sk.P[9], min(1, this.flareT * 1.5), dt);
    const g = this.fl[0] ? 0.3 * this.lit * (1 - (this.disv || 0)) : 0;
    if (g > 0.03) FX.glows.push({ p: this.sk.P[37], s: 0.55, c: [0.1 * g, 0.55 * g, 0.42 * g] });
  }
  lights(L) {
    const f = this.fires[this.fires.length - 1], k = this.flareT > 0 ? min(1, this.flareT * 1.5) : 0, w = 0.85 + 0.25 * n1(G.time * 23 + this.seed);
    if (this.torch) L.push({ p: this.torch.p, c: [5 * w, 0.62 * w, 0.32 * w], r: 8, v: 1 });
    else if (k) L.push({ p: this.sk.P[9], c: [5.5 * k * w, 0.7 * k * w, 0.36 * k * w], r: 9, v: 1 });
    else if (f) L.push({ p: vadd(f.p, [0, 0.4, 0]), c: vmul([5 * w, 0.62 * w, 0.32 * w], 1 - smooth(3.4, 4.2, f.t)), r: 8, v: 1 });
  }
  voice(what, m, o) {
    if (what === 'attack' && m && /haul|away|adrift|ballast|shot|blank/.test(m.name)) return;
    super.voice(what, m, o);
  }
}
if (typeof Wounds !== 'undefined')
  Wounds.body('buoyman', {
    blood: 'brine',
    inside: 'drowned',
    tough: 1,
    where: { layer: { WOOD: 'wood' } },
    parts: [
      { id: 'legL', bone: 15, hp: 26 },
      { id: 'legR', bone: 18, hp: 26 },
      { id: 'armL', bone: 8, hp: 44 },
      { id: 'armR', bone: 11, hp: 60 },
      { id: 'head', bone: 4, only: 'dead' },
    ],
    cleave: false,
  });
Bestiary.add('buoyman', {
  name: 'Cork Saviour',
  cls: Buoyman,
  packs: ['foe_buoyman'],
  cost: 3,
  regions: { kelp: 2, vents: 1 },
  tags: ['common'],
  nacre: 42,
});
