// ───────────────────────── the hero on a ladder ─────────────────────────
// He takes hold of one by walking into it, at its foot or over the edge at its head, or with the button that uses things. Stick up and down climbs, running climbs
// faster, a roll lets him slide. A light blow costs him a few rungs, a heavy one takes him off. climb: { L: the ladder, y: his feet, s: what is left of a slip, slide }
{
  const RUNG = 0.6, // metres of ladder in one round of the clip: two rungs for each hand
    OFF = 0.4; // how far he hangs from it
  HC.climb = new Clip(
    'climb',
    1,
    P_READY,
    [
      [0, { air: [1], cy: [0], body: [5], hip: [0.02, -0.03, 0.02], hipR: [4, -5, 2], ch: [2, 6, 2], hd: [-16, 0, 0], lh: [0.17, 0.44, 0.36], rh: [-0.17, 0.12, 0.38], sw: [0, 80], le: [-20], re: [30], la: [-60, 0], lf: [0.12, 0.06, 0.26], lfR: [2, 8], rf: [-0.12, 0.42, 0.26], rfR: [-2, -6] }],
      [0.1, { lh: [0.17, 0.4, 0.37], rh: [-0.17, 0.06, 0.38], lf: [0.12, 0.02, 0.26], rf: [-0.12, 0.38, 0.26] }],
      [0.32, { hip: [0, -0.02, 0.03], hipR: [4, 0, 0], ch: [2, 0, 0], lh: [0.17, 0.26, 0.38], rh: [-0.2, 0.34, 0.28], lf: [0.13, 0.26, 0.14], lfR: [2, 24], rf: [-0.12, 0.22, 0.27] }],
      [0.5, { hip: [-0.02, -0.03, 0.02], hipR: [4, 5, -2], ch: [2, -6, -2], lh: [0.17, 0.12, 0.38], rh: [-0.17, 0.44, 0.36], lf: [0.12, 0.42, 0.26], lfR: [2, -6], rf: [-0.12, 0.06, 0.26], rfR: [-2, 8] }],
      [0.6, { lh: [0.17, 0.06, 0.38], rh: [-0.17, 0.4, 0.37], lf: [0.12, 0.38, 0.26], rf: [-0.12, 0.02, 0.26] }],
      [0.82, { hip: [0, -0.02, 0.03], hipR: [4, 0, 0], ch: [2, 0, 0], lh: [0.2, 0.34, 0.28], rh: [-0.17, 0.26, 0.38], lf: [0.12, 0.22, 0.27], rf: [-0.13, 0.26, 0.14], rfR: [-2, 24] }],
      [1, { hip: [0.02, -0.03, 0.02], hipR: [4, -5, 2], ch: [2, 6, 2], lh: [0.17, 0.44, 0.36], rh: [-0.17, 0.12, 0.38], lf: [0.12, 0.06, 0.26], lfR: [2, 8], rf: [-0.12, 0.42, 0.26], rfR: [-2, -6] }],
    ],
    { loop: true, lag: 0 },
  );
  // over the edge at the top: both hands down on it, a knee, and up
  HC.climbUp = new Clip(
    'climbUp',
    0.62,
    P_READY,
    [
      [0, { air: [1], cy: [0], body: [10], hip: [0, -0.05, 0.04], hipR: [10, 0, 0], ch: [14, 0, 0], hd: [-14, 0, 0], lh: [0.26, 0.05, 0.42], rh: [-0.26, 0.05, 0.42], sw: [0, 80], le: [40], re: [40], lf: [0.12, 0.1, 0.2], rf: [-0.12, 0.34, 0.24] }],
      [0.24, { body: [22], hip: [0, -0.12, 0.06], ch: [26, 0, 0], lh: [0.28, -0.34, 0.3], rh: [-0.28, -0.34, 0.3], lf: [0.14, 0.02, -0.05], rf: [-0.14, 0.4, 0.34] }],
      [0.44, { air: [0.4], body: [8], hip: [0, -0.22, 0.02], ch: [20, 0, 0], lh: [0.3, -0.38, 0.2], rh: [-0.28, -0.3, 0.2], lf: [0.14, 0.12, 0.05], rf: [-0.14, 0, 0.26] }],
      [0.62, { air: [0], body: [0], hip: [0, -0.06, 0], ch: [6, -4, 0], hd: [0, 0, 0], lh: [0.32, -0.2, 0.26], rh: [-0.31, -0.3, 0.19], sw: [13, -25], lf: [0.15, 0, 0.16], rf: [-0.16, 0, -0.1] }],
    ],
    { lag: 0, stay: 1, cancel: 0.5 },
  );
  Object.assign(Player.prototype, {
    // he takes hold. top: he comes over the edge from above
    grab(L, top) {
      if (this.dead || this.climb || this.held || this.aloft) return;
      this.start('climb', 12);
      this.climb = { L, y: top ? L.y1 - 1.15 : max(L.y0 + 0.02, this.pos[1]), t: 0, s: 0, slide: false, from: this.pos.slice(), turn: this.yaw, d: 0, n: 0, end: 0 };
      this.climb.tilt = Math.atan2(L.run, L.y1 - L.y0);
      this.at_ = Climbs.line(L, this.climb.y, OFF);
      this.v[0] = this.v[1] = 0;
      this.eave = null;
      this.buf = null;
      this.mo.blend.switch(12);
      if (G.cam) G.cam.recenter = 0.6;
      Snd.play('handSlap', { p: this.pos, v: 0.5 });
    },
    // he lets go, or is taken off it: v, how hard he is thrown back from it
    letGo(v = 0) {
      const k = this.climb;
      if (!k) return;
      this.climb = null;
      const s = sin(k.L.yaw), c = cos(k.L.yaw);
      this.pos[0] -= s * 0.12;
      this.pos[2] -= c * 0.12;
      this.v[0] = -s * v;
      this.v[1] = -c * v;
      this.airY = this.pos[1];
      if (this.dead) (this.aloft = true), (this.fallV = 0);
      else if (this.pos[1] - World.height(this.pos[0], this.pos[2], this.pos[1]) > 0.5) this.fallOff(0);
      else this.stop(14);
    },
    climbing(dt) {
      const k = this.climb, L = k.L, I = this.I || { mag: 0, yaw: 0 };
      k.t += dt;
      const e = smooth(0, 0.24, k.t), up = cos(I.yaw - L.yaw) * I.mag, b = this.buf;
      if (b && b.a === 'roll') (k.slide = true), (this.buf = null);
      else if (b) this.buf = null;
      if (k.slide && up > 0.3) k.slide = false;
      // near its foot he steps off to the side he is pushed to
      k.aside = !k.end && k.y - L.y0 < 1.3 && abs(up) < 0.3 && abs(sin(I.yaw - L.yaw)) * I.mag > 0.6 ? (k.aside || 0) + dt : 0;
      if (k.aside > 0.3) {
        this.offAt = G.time;
        this.letGo();
        return void ((this.v[0] = sin(I.yaw) * 1.6), (this.v[1] = cos(I.yaw) * 1.6));
      }
      if (k.end) {
        // over the top
        k.end += dt;
        const u = smooth(0.05, 0.5, k.end), s = sin(L.yaw), c = cos(L.yaw);
        this.pos[0] = lerp(this.at_[0], L.x + s * L.in, u);
        this.pos[2] = lerp(this.at_[1], L.z + c * L.in, u);
        k.tilt *= 1 - u;
        this.pos[1] = lerp(k.y, L.y1, smooth(0, 0.34, k.end));
        if (k.end > 0.56) {
          this.climb = null;
          this.floor = L.y1;
          this.pos[1] = World.height(this.pos[0], this.pos[2], L.y1);
          this.stop(10);
        }
        return;
      }
      let v = 0;
      if (k.s > 0) {
        k.s -= dt;
        v = -5.5;
      } else if (k.slide) v = k.v = damp(k.v || 0, -8.5, 5, dt);
      else if (k.t > 0.2 && abs(up) > 0.25) {
        const fast = I.run && this.st > 0;
        v = up > 0 ? (fast ? 3.1 : 2.1) : fast ? -3.6 : -2.5;
        if (fast) (this.st -= 9 * dt), (this.stT = 0.3);
      }
      if (!k.slide) k.v = v;
      k.vs = damp(k.vs || 0, v, k.slide || k.s > 0 ? 20 : 11, dt);
      const y = k.y + k.vs * dt;
      k.d += k.vs * dt;
      // each hand that takes a rung is heard
      const n = floor((k.d / RUNG) * 2);
      if (n !== k.n) {
        k.n = n;
        const iron = L.kind === 'iron';
        if (!k.slide) Snd.play(iron ? 'rungIron' : 'rungWood', { p: this.pos, v: 0.9, r: rnd(0.92, 1.1) });
      }
      if (k.slide && abs(k.vs) > 2) Snd.run(this, 'scrape', this.pos, 0.2 + 0.04 * abs(k.vs), 1.2);
      k.y = y;
      if (y > L.y1 - 1.05 && v > 0) {
        k.y = L.y1 - 1.05;
        k.end = 1e-3;
        this.start('climbUp', 14);
        return;
      }
      if (y > L.y1 - 1.05) k.y = L.y1 - 1.05;
      this.at_ = Climbs.line(L, k.y, OFF);
      if (y <= L.y0 + 0.02 && k.vs < 0) {
        // down
        const hard = -k.vs;
        this.offAt = G.time;
        this.climb = null;
        this.pos[0] = this.at_[0];
        this.pos[2] = this.at_[1];
        this.pos[1] = this.floor = World.height(this.pos[0], this.pos[2], L.y0 + 0.3);
        this.stop(14);
        this.mo.drop(clamp(hard * 0.22, 0.4, 2));
        if (hard > 4) Impact.land(this.pos, 0.9, { snd: 'landHeavy', still: true });
        else Snd.play('landLight', { p: this.pos, v: 0.6 });
        return;
      }
      this.pos[0] = lerp(k.from[0], this.at_[0], e);
      this.pos[2] = lerp(k.from[2], this.at_[1], e);
      this.pos[1] = lerp(k.from[1], k.y, e);
      this.yaw = k.turn + wrapA(L.yaw - k.turn) * e;
      this.dir = this.yaw;
      // the hands go by the rungs and not by the clock
      this.ct = (((k.slide ? 0.1 : k.d / RUNG) % 1) + 1) % 1;
      this.floor = this.pos[1];
      // the anchor hangs on his back meanwhile
      const B = this.body, g = this.rig;
      if (g.attach) {
        const at = g.attach(3, [0.1, 1.62, -0.3]), dn = g.attach(3, [-0.14, 0.4, -0.27]);
        B.swordFree = B.swordFree && B.swordFree.k === 1 ? B.swordFree : { k: 1 };
        B.swordFree.p = at;
        B.swordFree.q = qlookZ(vnorm(vsub(dn, at)), dirY(this.yaw));
      }
    },
    // walking into a ladder takes hold of it
    reachFor(dt) {
      // (not the one he has only just let go of: that takes a tap)
      if (this.state !== 'move' || this.climb || (this.lock && !this.lock.dead) || !Climbs.ladders.length || !(this.wish > 0.9) || G.time - (this.offAt || -9) < 0.9) return void (this.grip = 0);
      const a = Climbs.near(this.pos, this.dir);
      this.grip = a ? (this.grip || 0) + dt : 0;
      if (a && this.grip > (a[1] ? 0.22 : 0.1)) this.grab(a[0], a[1]);
    },
  });
}
