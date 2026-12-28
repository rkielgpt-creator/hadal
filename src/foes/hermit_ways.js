// ───────────────────────── the Tolling Hermit: what else it does with a bell, six hands and a tongue (hermit.js) ─────────────────────────
//   peal    it rears, and rings. Three waves run out over the floor, one behind another: go through them, not away from them
//   snatch  the tongue, straight out along the ground, for whoever stands off. What it has by the harness it brings home (haul), and puts the bell over it
//           (under). In there it is dark, and somebody rings. Fight your way out and it is the bell that falls over
//   rush    head down and on all hands, across the whole place. It cannot stop; a wall can
//   drum    slaps, left and right and left, and then both together
//   whirl   once round and once more, with everything it has hanging out
//   spew    brine, three handfuls, for one who thinks he is out of reach
//   shut    beaten too often without an answer it is only a bell for a while. Do not lean on it
// It learns what you do (Habits), and does not show you the same thing over and over (Shown). At first it only does what it always did.
const HER_LIKES = {
  // [from, to] metres, how wide ahead, how much, seconds until it does it again, and how much of its life it must have lost first
  flail: { near: 0, far: 3.1, arc: 0.7, w: 1, cool: 2, from: 0 },
  sweep: { near: 0, far: 3.0, arc: 9, w: 0.85, cool: 2, from: 0, on: (f, an) => (an > 0.7 ? 1.6 : 1) },
  slam: { near: 0, far: 9, arc: 9, w: 0.7, cool: 5, from: 0, on: (f, an, d) => (d > 4.2 ? 1.8 : 0.8) },
  drum: { near: 0, far: 1.9, arc: 0.8, w: 0.9, cool: 8, from: 0.06 },
  rush: { near: 3, far: 9.5, arc: 0.7, w: 1, cool: 11, from: 0.12, on: () => 1 + (Watch.last && Watch.last.act === 'run' ? 0.6 : 0) },
  snatch: { near: 2.1, far: 5.4, arc: 0.6, w: 0.9, cool: 17, from: 0.2, on: () => (G.player.held || G.player.hp < 20 ? 0 : 1 + 1.4 * sat(Habits.sips) + (Watch.last && Watch.last.act === 'drink' ? 2 : 0)) },
  peal: { near: 0, far: 8, arc: 9, w: 0.6, cool: 16, from: 0.3, on: (f, an, d) => (d > 3 ? 1.4 : 1) },
  whirl: { near: 0, far: 3, arc: 9, w: 0.55, cool: 12, from: 0.35, on: (f, an) => (an > 1.2 ? 2 : 1) + 0.5 * sat(Habits.rolls / 4) },
  spew: { near: 4, far: 12, arc: 0.6, w: 0.7, cool: 9, from: 0.15, on: f => (abs(G.player.pos[1] - f.pos[1]) > 1.2 ? 3 : 1) },
  shut: { near: 0, far: 2.3, arc: 9, w: 0.1, cool: 15, from: 0.25, on: f => (f.fed > 2.4 ? 24 : 0) },
};
const HER_ACTS = {
  peal({ T, at }) {
    const S = [1.05, 1.72, 2.39], u = T - S[2], sway = sin((T - 1.05) * (PI / 0.67)) * smooth(0.7, 1.05, T) * (1 - smooth(2.5, 3, T));
    if (T < 1) this.face(1.4, 1 / 60);
    if (T > 0.35 && !this.ev.c) (this.ev.c = 1), Snd.play('hermitCry', { p: this.pos, v: 0.8, top: 0.65 });
    S.forEach((t, i) => {
      if (T < t || this.ev['b' + i]) return;
      this.ev['b' + i] = 1;
      const last = i === 2, g = World.height(this.pos[0], this.pos[2], this.pos[1]);
      this.toll(1.4 + 0.3 * i);
      Snd.play('bell', { p: this.pos, v: 1 + 0.15 * i, r: last ? 0.8 : 1 });
      if (last) Snd.play('bellSlam', { p: this.pos, v: 0.5 });
      G.shake(last ? 0.5 : 0.3);
      this.tz.v += (i % 2 ? -1 : 1) * 2.2;
      FX.dome([this.pos[0], g + 1.4, this.pos[2]], 2.4 + 0.5 * i, [1.2, 0.8, 0.4], 0.35);
      this.shock(this.pos, { speed: 7, max: last ? 9 : 7.5, dmg: (last ? 13 : 8) * (this.might || 1), kind: last ? 'heavy' : 'light', w: last ? 1.4 : 1.05 });
    });
    if (T > S[2] + 1.0) this.done(rnd(0.6, 1.1));
    const up = smooth(0, 0.85, T) * (1 - smooth(0.2, 0.9, u));
    return {
      hT: 0.34 * up, pit: -0.16 * smooth(0, 0.6, T) * (1 - smooth(0.9, 1.1, T)), rol: 0.24 * sway + 0.03 * sin(T * 31) * smooth(0.3, 1, T) * (1 - smooth(1, 1.2, T)), twist: 0.1 * sway,
      tip: at(0.15, 0.95, 0.75 * sway), k: 16, spread: 1.06, paw: (n, sd, al, fore) => (fore && T < 1 ? [0.05, 0.3 * up * (1 - smooth(0.85, 1, T)), 0.2 * up] : null),
    };
  },
  snatch({ T, d, p, at, dt }) {
    const w = 0.92, u = T - w;
    if (u < -0.12) this.face(2.8, dt);
    if (T > 0.3 && !this.ev.c) (this.ev.c = 1), Snd.play('hermitAtk', { p: this.pos, v: 1, top: w - 0.05 - T });
    if (u < 0) {
      const e = smooth(0, 0.7, T);
      return { tip: at(lerp(1.4, -0.5, e), lerp(0.9, 2.5, e), 0.5 * sin(T * 9) * (1 - e)), k: 11, pit: -0.2 * e, hT: 0.12 * e, twist: 0.1 * sin(T * 27) * e, paw: (n, sd, al, fore) => (fore ? [0.1 * e, 0.5 * e, 0.2 * e] : null) };
    }
    if (!this.ev.far) {
      this.ev.far = clamp(d + this.r + p.r + 0.7, 2.6, 6.2);
      Snd.play('swingBig', { p: this.pos, r: 1.15 });
      this.ev.hit = 0;
    }
    const go = smooth(0, 0.16, u) * (1 - smooth(0.4, 0.95, u)), a = clamp(wrapA(yawOf(this.pos, p.pos) - this.yaw), -0.12, 0.12) * (1 - smooth(0, 0.12, u));
    this.yaw += a * 0.3;
    this.trailOn = u < 0.36 ? 1 : 0;
    this.reach_ = lerp(1, max(1, (this.ev.far - 0.3) / 1.96), go); // it is a tongue: it gives
    if (u > 0.05 && u < 0.36 && !this.ev.hit) this.licks();
    if (u > 1.25) this.done(rnd(0.7, 1.2));
    return { tip: at(lerp(1.2, this.ev.far, go), lerp(1.1, 0.62, go), 0.06 * sin(T * 23)), k: 46, pit: 0.36 * go, hT: -0.16 * go, paw: (n, sd, al, fore) => (fore ? [0.3 * go, 0, 0.12 * go] : null) };
  },
  // home with it
  haul({ T, at, dt }) {
    const u = smooth(0.05, 0.72, T), up = smooth(0.5, 0.95, T);
    if (!this.holding()) return this.done(0.9);
    if (T > 1.12) {
      this.set('under');
      this.ev = {};
      this.hs.v = -9;
      Snd.play('bellSlam', { p: this.pos, v: 1.1 });
      Snd.play('leapHermit', { p: this.pos, v: 0.4 });
      Impact.land(this.pos, 4, { r: 1.2, still: true });
      FX.dust([this.pos[0], World.height(this.pos[0], this.pos[2], this.pos[1]), this.pos[2]], 18, 1.9);
      this.toll(1.6);
      G.shake(0.7);
    }
    Snd.run(this, 'scrape', G.player.pos, 0.5, 0.8);
    this.face(0.5, dt);
    this.reach_ = lerp(max(1, ((this.ev.far || 4) - 0.3) / 1.96), 1, u);
    return { tip: at(lerp(this.ev.far || 4, 0.1, u), lerp(0.62, 0.9, u), 0), k: 30, hT: 0.5 * up, pit: 0.2 * (1 - up) - 0.34 * up, spread: 1.1, paw: (n, sd, al, fore) => (fore ? [0.1, 0.9 * up, 0.35 * up] : null) };
  },
  // under the bell
  under({ T, p }) {
    const S = [0.5, 1.12, 1.74], inside = this.holding();
    S.forEach((t, i) => {
      if (T < t || this.ev['b' + i]) return;
      this.ev['b' + i] = 1;
      if (!inside) return;
      this.toll(1.7);
      this.tz.v += (i % 2 ? -1 : 1) * 1.8;
      Snd.play('bell', { p: this.pos, v: 1.25, r: 0.9 + 0.06 * i });
      G.shake(0.55);
      p.takeHit({ dmg: 6 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
    });
    if (T > 2.35 && !this.ev.out) {
      this.ev.out = 1;
      if (inside) {
        // it did not taste of anything
        const y = this.yaw, q = [this.pos[0] + sin(y) * 1.5, 0, this.pos[2] + cos(y) * 1.5], [x, z] = World.collide(q[0], q[2], p.r, -1e9, 1e9, this.pos[1]);
        p.release(false);
        p.aloft = false;
        p.pos = [x, World.height(x, z, this.pos[1] + 0.3), z];
        p.inv = 0;
        p.goT = 0.5;
        p.takeHit({ dmg: 7 * (this.might || 1), kind: 'slam', foe: this, parry: false, from: this.pos });
        Snd.play('hermitCry', { p: this.pos, r: 1.15 });
      }
    }
    if (T > 3.3) this.done(rnd(1, 1.6));
    const up = smooth(2.15, 2.5, T) * (1 - smooth(2.9, 3.3, T));
    return { hT: T < 2.15 ? -0.96 : lerp(-0.96, 0, smooth(2.15, 2.6, T)) + 0.12 * up, pit: -0.3 * up, curl: 1 - smooth(2.2, 2.7, T), rol: 0.03 * sin(T * 29) * (inside ? 1 : 0), twist: 0.04 * sin(T * 23) * (inside ? 1 : 0), spread: 0.8, slack: T < 0.3 };
  },
  rush({ T, d, p, dt, fw, at }) {
    const w = 0.78, on = 1.5, u = T - w;
    if (T > 0.15 && !this.ev.c) (this.ev.c = 1), Snd.play('hermitAtk', { p: this.pos, r: 0.85, top: w - T });
    const quick = u > 0 && u < on, step = T * (quick ? 19 : 26),
      paw = (n, sd) => (u < 0 ? [-0.12, 0.22 * max(0, sin(step + n * 2.1)) * smooth(0.1, 0.5, T), 0.1] : quick ? [0.42 * cos(step + n * 2.1), 0.34 * max(0, sin(step + n * 2.1)), 0.14] : [0.45 * (1 - smooth(on, on + 0.6, u)), 0, 0.16]);
    if (u < 0) {
      this.face(3, dt);
      this.was_ = this.pos.slice();
      return { hT: -0.42 * smooth(0, 0.6, T), pit: 0.12 - 0.26 * smooth(0.3, w, T), rol: 0.03 * sin(T * 37), tip: at(0.4, 0.9), paw, spread: 1.12 };
    }
    if (quick) {
      this.face(0.75, dt);
      const v = 6.2 * smooth(0, 0.25, u) * (1 - smooth(on - 0.25, on, u));
      Snd.run(this, 'scrape', this.pos, 0.4 + 0.1 * v, 0.7 + 0.04 * v);
      if (random() < dt * 26) FX.splashOrDust([this.pos[0] - fw[0], this.pos[1] + 0.02, this.pos[2] - fw[2]], 0.8);
      if (d < 0.32 && !this.ev.hit) {
        const r = p.takeHit({ dmg: 20 * (this.might || 1), kind: 'slam', foe: this, parry: false, from: this.pos });
        if (r === 'hit') (this.ev.hit = 1), (p.goT = 0.6);
      }
      // a wall does not move
      const got = hyp(this.pos[0] - this.was_[0], this.pos[2] - this.was_[2]);
      this.ev.slow = u > 0.3 && v > 3 && got < v * dt * 0.3 ? (this.ev.slow || 0) + dt : 0;
      this.was_ = this.pos.slice();
      if (this.ev.slow > 0.09) {
        const q = [this.pos[0] + fw[0] * this.r, this.pos[1] + 1, this.pos[2] + fw[2] * this.r];
        this.v[0] = this.v[1] = 0;
        this.toll(2);
        Snd.play('bellSlam', { p: q, v: 1.2 });
        Snd.play('bell', { p: q, r: 0.75, v: 1.2 });
        Impact.land(q, 4, { r: 1.2, still: true });
        FX.sparks(q, 40, vmul(fw, -1), [3.2, 2, 0.8], 8);
        G.shake(0.8);
        return void this.breakOpen(3.6);
      }
      return { mx: fw[0] * v, mz: fw[2] * v, hT: -0.2, pit: 0.3, rol: 0.1 * sin(step * 0.5), tip: at(1.5, 0.35, 0.5 * sin(T * 11)), k: 12, paw, spread: 1.1 };
    }
    if (u > on + 0.75) this.done(rnd(0.7, 1.2));
    return { hT: -0.1, pit: -0.22 * (1 - smooth(on, on + 0.6, u)), paw, tip: at(1.8, 0.4, 0.3 * sin(T * 5)) };
  },
  drum({ T, d, p, dt, at, fw }) {
    const S = [0.6, 1.02, 1.44, 2.1], u = T - S[3];
    if (T < 1.9) this.face(1.5, dt);
    if (T > 0.1 && !this.ev.c) (this.ev.c = 1), Snd.play('hermitWind', { p: this.pos, r: 1.1 });
    let e0 = 0, down = -1;
    for (let i = 0; i < 4; i++) if (T > S[i] - 0.42 && T < S[i] + 0.2) down = i;
    const lift = i => smooth(S[i] - 0.42, S[i] - 0.14, T) * (1 - smooth(S[i] - 0.09, S[i], T)), hit = i => smooth(S[i] - 0.1, S[i], T) * (1 - smooth(S[i] + 0.12, S[i] + 0.32, T)), side = i => (i % 2 ? -1 : 1) * this.side;
    S.forEach((t, i) => {
      if (T < t || this.ev['b' + i]) return;
      this.ev['b' + i] = 1;
      const last = i === 3;
      for (const s of last ? [-1, 1] : [side(i)]) {
        const q = at(1.35, 0, s * (last ? 0.45 : 0.55));
        q[1] = World.height(q[0], q[2], this.pos[1]) + 0.03;
        FX.splashOrDust(q, last ? 1.3 : 0.9);
        Snd.play('handSlap', { p: q, v: last ? 1.2 : 0.9, r: rnd(0.9, 1.05) - (last ? 0.12 : 0) });
        if (!this.ev['h' + i] && dist2(q, p.pos) < 0.78 + p.r && abs(p.pos[1] - q[1]) < 1.6) {
          this.ev['h' + i] = 1;
          p.takeHit({ dmg: (last ? 16 : 9) * (this.might || 1), kind: last ? 'heavy' : 'light', foe: this, parry: true, from: this.pos });
        }
      }
      if (this.state !== 'drum') return;
      if (last) Impact.land(at(1.3, 0, 0), 2.6, { still: true });
      G.shake(last ? 0.45 : 0.2);
    });
    if (this.state !== 'drum') return; // his flare has ended it
    if (u > 0.95) this.done(rnd(0.5, 1));
    const L = lift(3), H = hit(3);
    void e0, down;
    return {
      mx: fw[0] * (T < 2 ? 0.7 : 0), mz: fw[2] * (T < 2 ? 0.7 : 0), hT: 0.24 * L - 0.26 * H, pit: -0.3 * L + 0.42 * H, tip: at(0.5, 1.0), k: 9, rol: [0, 1, 2].reduce((a, i) => a + side(i) * (0.16 * lift(i) - 0.14 * hit(i)), 0),
      paw: (n, sd, al, fore) => {
        if (!fore) return null;
        let y = 1.25 * L, f = 0.1 * L + 0.5 * H;
        for (let i = 0; i < 3; i++) if (side(i) === sd) (y += 1.1 * lift(i)), (f += 0.12 * lift(i) + 0.5 * hit(i));
        return [f, y, 0.2 * (L + H)];
      },
    };
  },
  whirl({ T, dt, at }) {
    const w = 0.86, on = 1.35, u = T - w, s = this.side;
    if (T > 0.2 && !this.ev.c) (this.ev.c = 1), Snd.play('hermitAtk', { p: this.pos, r: 0.95, top: w - T });
    if (u < 0) {
      const e = smooth(0, 0.7, T);
      return { tip: at(0.6, 0.7, 1.9 * s * e), k: 9, hT: -0.2 * e, twist: 0.7 * s * e, rol: -0.16 * s * e, paw: (n, sd, al, fore) => (fore && sd === s ? [-0.2 * e, 0.4 * e, 0.1] : null) };
    }
    if (u < on) {
      const v = TAU * 2 * 0.9 * smooth(0, 0.2, u) * (1 - smooth(on - 0.35, on, u)) * 1.02;
      this.yaw -= s * v * dt;
      if (floor((u / on) * 2) !== this.ev.lap) {
        this.ev.lap = floor((u / on) * 2);
        this.ev.hit = 0;
        Snd.play('swingBig', { p: this.pos, r: 0.9 });
      }
      this.trailOn = 1;
      if (v > 2) this.lash(15, 'heavy', true);
      this.toll(0.4);
      return { tip: at(3.0, 0.55, 0), k: 44, hT: 0.06, rol: 0.16 * s, pit: 0.14, spread: 1.05, paw: n => [0.2 * sin(T * 14 + n * 1.7), 0.26 * max(0, sin(T * 14 + n * 1.7)), 0.1] };
    }
    if (u > on + 1.1) this.done(rnd(0.8, 1.3));
    const e = 1 - smooth(on + 0.2, on + 0.95, u);
    // it does not know where the floor is
    return { tip: at(1.8, 0.25, -0.9 * s * e), k: 6, rol: 0.2 * sin(u * 8) * e, pit: 0.12 * cos(u * 7) * e, twist: -0.4 * s * e, hT: -0.12 * e, paw: (n, sd, al, fore) => (fore ? [0, 0.25 * e * max(0, sin(T * 9 + sd * 2)), 0.1] : null) };
  },
  spew({ T, d, p, dt, at }) {
    const S = [0.86, 1.08, 1.3], u = T - S[2];
    if (T < S[2]) this.face(2.2, dt);
    if (T > 0.1 && !this.ev.c) (this.ev.c = 1), Snd.play('hermitWind', { p: this.pos, r: 1.2 });
    const e = smooth(0, 0.7, T), q = this.P[27];
    if (T < S[2] && q) FX.glows.push({ p: q.slice(), s: 0.16 + 0.16 * e, c: vmul([0.5, 1.5, 1.35], e) }, { p: q.slice(), s: 0.7 * e + 0.01, c: vmul([0.12, 0.35, 0.32], e), t: 6, r: T });
    S.forEach((t, i) => {
      if (T < t || this.ev['b' + i]) return;
      this.ev['b' + i] = 1;
      const a = yawOf(this.pos, p.pos), o = (i - 1) * 0.75, lead = i === 2 ? 0.55 : 0;
      Snd.play('hermitAtk', { p: this.pos, v: 0.5, r: 1.4 });
      Gobs.throw(this, q || at(1, 1.8), { at: [p.pos[0] + cos(a) * o + p.v[0] * lead, p.pos[1], p.pos[2] - sin(a) * o + p.v[1] * lead], speed: 9.5, r: 0.15, dmg: 7 * (this.might || 1), c: [0.45, 1.5, 1.35], slow: [0.4, 1.2] });
      this.tx.v += 2;
    });
    if (u > 0.9) this.done(rnd(0.6, 1.1));
    const f = S.reduce((a, t) => a + smooth(t - 0.07, t, T) * (1 - smooth(t + 0.03, t + 0.16, T)), 0);
    return { tip: at(lerp(0.9, -0.2, e) + 1.9 * f, lerp(1.2, 2.7, e) - 0.7 * f, 0), k: 30, pit: -0.18 * e + 0.3 * f, hT: 0.12 * e };
  },
  // only a bell
  shut({ T, d, p }) {
    const w = 1.5, u = T - w;
    if (!this.ev.a) {
      this.ev.a = 1;
      this.hs.v = -7;
      Snd.play('bellSlam', { p: this.pos, v: 0.6, r: 1.2 });
      this.toll(0.8);
    }
    if (u > 0 && !this.ev.b) {
      this.ev.b = 1;
      this.hs.v = 9;
      this.toll(2);
      Snd.play('bell', { p: this.pos, r: 0.85, v: 1.2 });
      Snd.play('hermitCry', { p: this.pos });
      const g = World.height(this.pos[0], this.pos[2], this.pos[1]);
      FX.dome([this.pos[0], g + 0.6, this.pos[2]], 3, [1.3, 0.85, 0.4], 0.4);
      FX.splashOrDust(this.pos, 2);
      Impact.gust(this.pos, 1.4);
      G.shake(0.6);
      this.shock(this.pos, { speed: 9, max: 3.4, dmg: 14 * (this.might || 1), kind: 'heavy', w: 1.4 });
      if (d < 0.25) p.takeHit({ dmg: 14 * (this.might || 1), kind: 'heavy', foe: this, parry: false, from: this.pos });
      this.fed = 0;
    }
    if (u > 0.95) this.done(rnd(0.5, 0.9));
    const r = smooth(0.4, w, T) * (u < 0 ? 1 : 0); // it rattles, and more and more
    return u < 0 ? { hT: -0.97, curl: 1, spread: 0.7, rol: 0.06 * r * sin(T * 43), twist: 0.05 * r * sin(T * 37), slack: T < 0.2 } : { hT: 0.3 * (1 - smooth(0.2, 0.8, u)), curl: 0, spread: 1.2, pit: -0.3 * (1 - smooth(0.1, 0.6, u)), paw: (n, sd, al, fore) => (fore ? [0.1, 0.9 * (1 - smooth(0.2, 0.6, u)), 0.4 * (1 - smooth(0.2, 0.6, u))] : null) };
  },
};
{
  const P = Hermit.prototype, update = P.update, hurt = P.hurt, go2 = P.go2, breakOpen = P.breakOpen;
  P.shock = Creature.prototype.shock;
  P.ripple = Creature.prototype.ripple;
  P.holding = () => {
    const h = G.player.held;
    return !!h && h.by instanceof Hermit;
  };
  // which of them now: what fits where he stands and what he does, rather than what it has just done
  P.chooses = function (d, an) {
    const lost = 1 - this.hp / this.maxHp, L = [];
    let sum = 0;
    this.did = this.did || {};
    for (const k in HER_LIKES) {
      const n = HER_LIKES[k];
      if (d < n.near || d > n.far || an > n.arc || lost < n.from) continue;
      const t = this.did[k] === undefined ? 99 : G.time - this.did[k];
      let s = n.w * clamp(t / n.cool, 0.08, 1) * Shown.fresh(this, k) * (n.on ? n.on(this, an, d) : 1);
      if (k === this.last) s *= 0.35;
      if (d > 3.1 && n.far < 4) s = 0;
      if (s <= 0) continue;
      L.push([k, s * s]);
      sum += s * s;
    }
    let r = random() * sum;
    for (const [k, s] of L) if ((r -= s) <= 0) return k;
    return null;
  };
  P.go2 = function (s) {
    go2.call(this, s);
    this.did = this.did || {};
    this.did[s] = G.time;
    this.last = s;
    Shown.note(this, s);
  };
  // the tongue finds him
  P.licks = function () {
    const p = G.player, B = this.P;
    for (let i = 23; i < 27; i++) {
      if (!G.sweep(B[i], B[i + 1], B[i], B[i + 1], p.caps(), 0.28)) continue;
      const r = p.takeHit({ dmg: 7 * (this.might || 1), kind: 'light', foe: this, parry: true, from: this.pos });
      if (r === 'none' || this.state !== 'snatch') return;
      this.ev.hit = 1;
      if (r !== 'hit' || p.dead) return;
      const far = dist2(this.pos, p.pos),
        at = () => {
          if (this.state === 'under') return [this.pos[0], this.pos[1] + 0.98, this.pos[2]];
          const q = this.P[27], u = smooth(0.62, 1.05, this.st), y = World.height(q[0], q[2], this.pos[1] + 0.5) + 1.0;
          return [lerp(q[0], this.pos[0], u), lerp(y, this.pos[1] + 0.98, u), lerp(q[2], this.pos[2], u)];
        };
      const held = p.hold({ by: this, at, yaw: () => this.yaw + PI, dur: 4.2, need: 11, onFree: broke => {
        if (!broke || this.dead || !/^(haul|under)$/.test(this.state)) return;
        // he has got his shoulder under the rim
        const y = this.yaw;
        if (this.state === 'under') p.pos = [this.pos[0] + sin(y) * 1.6, this.pos[1], this.pos[2] + cos(y) * 1.6];
        this.toll(2);
        this.hs.v = 7;
        this.tx.v -= 4;
        Snd.play('bell', { p: this.pos, r: 0.7, v: 1.2 });
        this.breakOpen(3.8);
      } });
      if (!held) return;
      Snd.play('thudFlesh', { p: p.pos, v: 1 });
      this.set('haul');
      this.ev = { far: far + 0.1 };
      return;
    }
  };
  P.breakOpen = function (t) {
    if (this.holding() && this.state !== 'open') G.player.release(false);
    breakOpen.call(this, t);
  };
  P.hurt = function (d, poise, h) {
    this.fed = (this.fed || 0) + 1;
    const bell = this.state === 'shut' && this.st > 0.12 && this.st < 1.5;
    const r = hurt.call(this, bell ? d * 0.1 : d, bell ? poise * 0.1 : poise, h);
    return bell ? 'metal' : r;
  };
  P.update = function (dt) {
    if (this.state !== 'sleep') Watch.tick();
    this.fed = max(0, (this.fed || 0) - dt * 0.75);
    if (this.holding() && !/^(haul|under)$/.test(this.state)) G.player.release(false);
    if (!/^(snatch|haul)$/.test(this.state)) this.reach_ = damp(this.reach_ || 1, 1, 9, dt);
    this.tong.l = (1.96 / 7) * this.reach_;
    update.call(this, dt);
    if (this.shocks && this.shocks.length) this.ripple(dt);
  };
  const dispose = P.dispose;
  P.dispose = function () {
    if (this.holding()) G.player.release(false);
    if (dispose) dispose.call(this);
  };
}
