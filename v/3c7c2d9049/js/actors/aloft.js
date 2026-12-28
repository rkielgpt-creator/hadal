// ───────────────────────── the hero and the edge: brinks, falling, landing, and what it costs (docs/LEVELS.md) ─────────────────────────
// aloft: he is in the air. airY: how high he was at the most, fallV: how fast he goes up. safe: the last floor that carried him, where his light stays if he falls to his death.
// eave: { n: the way that leads off, y: how far down it goes, k: how much he minds it (0 … 1), t: how long he has been leaning out } while he stands at a brink
Object.assign(Player.prototype, {
  // walls, other bodies, and the floor, which may not be there
  settleGround(dt) {
    const h0 = this.held;
    if (h0) {
      h0.t += dt;
      h0.push = damp(h0.push, 0, 6, dt);
      const a = h0.at(),
        y = typeof h0.yaw === 'function' ? h0.yaw() : h0.yaw;
      this.pos[0] = damp(this.pos[0], a[0], 24, dt);
      this.pos[1] = damp(this.pos[1], a[1] - 1.3, 24, dt);
      this.pos[2] = damp(this.pos[2], a[2], 24, dt);
      if (y !== undefined) this.yaw = dampA(this.yaw, y, 14, dt);
      this.v[0] = this.v[1] = 0;
      if (h0.k >= h0.need) this.release(true);
      else if (h0.t >= h0.dur) this.release(false);
      return;
    }
    if (this.sunk) return this.sink(dt);
    // on the chain he goes where the chain takes him: a post on the way would throw him to its side and the chain back again
    if (this.cast.flying) return void ((this.floor = null), (this.was = [this.pos[0], 0, this.pos[2]]));
    if (this.climb) return this.climbing(dt);
    const over = this.aloft ? 2 : this.daring(dt), at = this.was || this.pos;
    World.gentle = this.aloft ? 0.02 + 3 * dt : 0.04 + 9 * dt;
    let [nx, nz] = World.collide(this.pos[0] + this.v[0] * dt, this.pos[2] + this.v[1] * dt, this.r, G.zMin, G.zMax, this.pos[1], over, 1.75);
    World.gentle = 0;
    const c = this.clip,
      went = hyp(nx - at[0], nz - at[2]);
    if (!(c && c.ripo) && !this.cast.flying)
      for (const f of G.foes)
        if (!f.dead && !f.dormant && f.r && abs(f.pos[1] - this.pos[1]) < 2) {
          const dx = nx - f.pos[0],
            dz = nz - f.pos[2],
            d = hyp(dx, dz),
            m = f.r + this.r;
          if (d < m && d > 1e-4) {
            // what he runs into stops him. What comes down on top of him shoves him aside, and does not put him somewhere else
            const k = min(m - d, went + 5 * dt) / d;
            nx += dx * k;
            nz += dz * k;
          }
        }
    // nobody turns right about from one picture to the next: where two sides push him by turns, he comes to rest between them and does not tremble
    const mx = nx - at[0], mz = nz - at[2], b4 = abs(this.pos[0] - at[0]) + abs(this.pos[2] - at[2]) < 1e-3 ? this.moved : null; // (unless something else has put him elsewhere)
    if (b4 && !this.aloft && mx * b4[0] + mz * b4[1] < 0) (nx = at[0] + mx * 0.4), (nz = at[2] + mz * 0.4);
    this.moved = [nx - at[0], nz - at[2]];
    this.eaves(dt, nx, nz);
    this.pos[0] = nx;
    this.pos[2] = nz;
    // against a wall he does not go on running: his legs slow down to what he really gets on, and along it he keeps his pace
    if (this.state === 'move' && dt > 1e-4) {
      const rx = (nx - at[0]) / dt, rz = (nz - at[2]) / dt, v = this.v;
      this.against = hyp(rx, rz) < hyp(v[0], v[1]) * 0.75 ? min(1, (this.against || 0) + dt * 1.6) : 0;
      if (this.against) {
        const k = 3 + 22 * this.against * this.against; // not at once: whatever hangs from him would fly up
        v[0] = damp(v[0], rx, k, dt);
        v[1] = damp(v[1], rz, k, dt);
      }
    }
    const g = World.height(nx, nz, this.pos[1]),
      gap = this.pos[1] - g;
    if (this.aloft) {
      const plunge = this.state === 'PLa' && this.ct > 0.12;
      this.fallV = max(-20, this.fallV - 15 * this.mods.fall * dt * (plunge ? 1.8 : 1));
      this.pos[1] += this.fallV * dt;
      this.airY = max(this.airY, this.pos[1]);
      if (this.fallV < -4.5) Snd.run(this, 'windFall', this.pos, 0.1 + 0.9 * smooth(4, 17, -this.fallV), 0.72 + 0.034 * -this.fallV);
      if (this.pos[1] <= g) {
        this.pos[1] = g;
        this.touchDown(g);
      } else if (this.pos[1] < -0.1 && World.gulf(nx, nz)) this.sink(dt);
    } else if (gap > 0.46 && !(c && c.ripo) && (gap > 0.95 || this.floor === null || this.floor === undefined || this.floor - g > 0.3)) {
      // the way he was going when the floor ended
      if (dt > 0 && c && c.root) (this.v[0] = clamp((nx - at[0]) / dt, -7, 7)), (this.v[1] = clamp((nz - at[2]) / dt, -7, 7));
      this.fallOff(0);
    } else {
      // on a slope he goes up and down with it, only steps are taken softly
      const rise = this.floor === null || this.floor === undefined ? 1 : g - this.floor;
      const v = dt > 0 && abs(rise) < 0.24 ? rise / dt : 0;
      this.gv = damp(this.gv || 0, clamp(v - clamp(v, -2.6, 2.6), -7, 7), 8, dt); // his legs take up the small dips
      const y = damp(this.pos[1] + this.gv * dt, g, gap > 0 ? 15 : 17, dt);
      this.pos[1] = this.gv > 0 ? min(y, max(g + 0.03, this.pos[1])) : max(y, min(g - 0.03, this.pos[1]));
      if (!over || this.sp < 0.5) this.keep(nx, g, nz);
    }
    this.floor = g;
    this.was = [nx, 0, nz];
    if (!this.aloft) this.reachFor(dt);
    this.unpin(dt);
  },
  // where he stood last with solid floor all round
  keep(x, y, z) {
    this.safe = [x, y, z];
  },
  // May he go over an edge now? Who rolls or sprints does, and who is thrown. At a walk, in a duel and at every blow he stops there.
  // At a run a drop that does no harm is taken in his stride; before a deep one he catches himself, and goes only if he means it
  daring(dt) {
    this.goT = max(0, (this.goT || 0) - dt);
    const s = this.state, e = this.eave;
    if (this.aloft || s === 'roll' || this.dash || s.startsWith('down') || this.goT > 0) return true;
    if (!e || !(e.on > 0) || s !== 'move' || this.wish < 2.5 || (this.lock && !this.lock.dead)) return false;
    const harm = fallHarm(e.y * this.mods.fall);
    if (e.t < (harm <= 0 ? 0 : harm * this.maxHp >= this.hp ? 0.85 : 0.45)) return false;
    this.goT = 0.4;
    return true;
  },
  // He stands at an edge: how deep is it, and is he leaning out?
  eaves(dt, x, z) {
    const e = this.eave;
    if (this.tee && (this.tee.t += dt) > 1.25) this.tee = null;
    let b = World.brim;
    // he has stopped short of it, but there it still is
    if (!b && e && World.height(x + e.n[0] * 0.5, z + e.n[1] * 0.5, this.pos[1]) < this.pos[1] - LEDGE) b = e.n;
    if (b && !this.aloft) {
      const at = [x + b[0] * 0.8, 0, z + b[1] * 0.8], g = World.height(at[0], at[2], this.pos[1]),
        n = this.eave || (this.eave = { n: b, y: 0, k: 0, t: 0 });
      n.n = b;
      n.y = World.gulf(at[0], at[2]) && g < -1 ? 99 : this.pos[1] - g;
      n.on = 0.25;
      n.t = this.wish > 0 && sin(this.dir) * b[0] + cos(this.dir) * b[1] > 0.5 ? n.t + dt : 0;
      if (!n.said && n.y > FALL.heavy && this.sp > 2.4) {
        n.said = 1;
        this.skid(this.sp);
        if (sin(this.yaw) * b[0] + cos(this.yaw) * b[1] > 0.4) {
          this.tee = { t: 0, k: clamp((this.sp - 1.4) / 3, 0.5, 1) };
          Snd.breath(this.rig.P[5], 0.9, 0, 1.12);
        }
      }
    } else if (e) {
      e.on -= dt;
      e.t = 0;
    }
    if (!this.eave) return;
    this.eave.k = damp(this.eave.k, this.eave.on > 0 && !this.aloft ? smooth(1.2, 5, this.eave.y) : 0, 5, dt);
    if (this.eave.on < -0.8 && this.eave.k < 0.02) this.eave = null;
  },
  fallOff(v) {
    if (!this.aloft) this.airY = this.pos[1];
    this.aloft = true;
    this.tee = null;
    this.fallV = v;
    // how deep it goes where he will come down, for the camera
    this.drops = this.pos[1] - World.height(this.pos[0] + this.v[0] * 0.5, this.pos[2] + this.v[1] * 0.5, this.pos[1]);
    if (this.dead) return;
    if (this.cast.on) this.cast.drop();
    this.charge = 0;
    this.last = null;
    this.start('fall', 9);
    Snd.play('clothSnap', { p: this.pos, v: 0.5 });
  },
  touchDown(g) {
    const up = max(0, this.airY - g),
      h = up * this.mods.fall, // the sinker that lets him fall slowly lets him land softly too
      hard = -this.fallV,
      plunge = this.state === 'PLa',
      deep = g < -1,
      b = this.buf,
      rolled = !plunge && !!b && b.a === 'roll' && G.time - b.t < HWAIT.roll;
    this.aloft = false;
    this.fallV = 0;
    if (this.dead) return this.jolt(up, hard, deep);
    let harm = fallHarm(h) * (deep ? 0.5 : 1) * (rolled ? 0.67 : 1), on = null;
    if (plunge) {
      for (const f of G.foes) if (!f.dead && !f.dormant && !f.within && dist2(f.pos, this.pos) < f.r + 1.15 && abs(f.pos[1] - g) < 2.4) on = f;
      if (on) harm *= 0.5;
    }
    Bus.emit('land', { h: up, harm, on });
    if (harm > 0 && this.bruise(harm, h >= FALL.death)) return;
    if (plunge) {
      const y = this.yaw;
      this.start('PLb', 26);
      this.moveYaw = y;
      this.drop_ = up;
      this.mo.drop(2.2);
      this.slam(1 + clamp(up * 0.13, 0, 0.9), 34 + min(up, 14) * 11, 2.0 + this.mods.shock);
      Impact.land(this.body.blade(1.2), clamp(1.6 + up * 0.35, 1.6, 5.5), { snd: 'plunge', still: up < 1.5 });
      return;
    }
    this.jolt(up, hard, deep);
    if (rolled) {
      // rolled out of it: he keeps his way and his speed
      this.buf = null;
      const s = hyp(this.v[0], this.v[1]);
      this.start('roll', 22);
      this.moveYaw = this.rollTurn = s > 0.8 ? atan2(this.v[0], this.v[1]) : this.yaw;
      Snd.play('roll', { p: this.pos });
      return;
    }
    if (up > FALL.step + 0.4 && HC.landH) this.start('landH', 22);
    else this.stop(15);
  },
  // how a landing is felt: by him, by the eye, by the hand, and by the floor
  jolt(h, hard, deep) {
    const k = smooth(1, 13, h);
    if (h > FALL.step) Impact.land(this.pos, lerp(0.8, 4.6, k), { snd: 'landHeavy', still: h < FALL.heavy });
    else {
      FX.splashOrDust(this.pos, clamp(0.35 + hard * 0.06, 0.4, 1.2));
      Snd.play('landLight', { p: this.pos });
    }
    if (deep) FX.splash([this.pos[0], 0, this.pos[2]], 1 + 1.6 * k, 40);
    this.mo.drop(clamp(hard * 0.33, 0.8, 3.4));
    if (h > FALL.heavy) {
      G.hitstop(0.05 + 0.07 * k);
      G.shake(0.5 + 0.6 * k);
      Input.buzz(60 + 140 * k);
      Snd.play('fallBreak', { p: this.pos, v: 0.45 + 0.55 * k, r: 1.06 - 0.16 * k });
    }
    if (G.cam) G.cam.dip = max(G.cam.dip || 0, 0.12 + 0.5 * k);
  },
  // harm: the share of a full life that the floor takes. True if that was all of it
  bruise(harm, sure) {
    let dmg = harm * this.maxHp;
    if (sure) dmg = max(dmg, this.maxHp);
    if (dmg >= this.hp && !sure) {
      const d = Growth.fire('dying', { by: null });
      if (d.spare) {
        dmg = max(0, this.hp - 1);
        this.inv = 1.2;
      }
    }
    this.hp -= dmg;
    this.hurtT = 0.45;
    this.healT = 0;
    this.wary = 5;
    Answer.took(this, dmg);
    G.hurtFx();
    Growth.fire('hurt', { dmg, foe: null });
    Bus.emit('hurt', { dmg, by: null, kind: 'fall' });
    if (this.hp > 0) {
      Snd.play(harm < 0.3 ? 'hurt' : 'hurtBig', { p: this.pos });
      return false;
    }
    this.jolt(16, 20, false);
    this.perish('dieB');
    return true;
  },
  perish(clip) {
    this.hp = 0;
    this.dead = true;
    this.aloft = false;
    this.lostAt = this.safe;
    if (this.held) this.release();
    this.cast.drop();
    this.v[0] = this.v[1] = 0;
    if (clip) this.start(clip, 26);
    Snd.play('death', {});
    G.onDeath();
  },
  // The black water has him. He goes on down, his light with him, and the picture stays above
  sink(dt) {
    if (!this.sunk) {
      this.sunk = { t: 0, y: this.pos[1] };
      this.lampK = 1;
      FX.splash([this.pos[0], 0, this.pos[2]], 2.4, 60);
      FX.wave && FX.wave(this.pos[0], this.pos[2], 1.1, 5);
      Snd.play('plungeDeep', { p: [this.pos[0], 0, this.pos[2]] });
      Impact.land([this.pos[0], 0, this.pos[2]], 4, { still: true });
      G.shake(0.8);
      Input.buzz(180);
      this.perish(null);
      if (this.state !== 'fall') this.start('fall', 9);
      this.aloft = false;
    }
    const s = this.sunk;
    s.t += dt;
    this.v[0] = damp(this.v[0], 0, 3, dt);
    this.v[1] = damp(this.v[1], 0, 3, dt);
    this.fallV = damp(this.fallV, -1.5, 3.2, dt);
    this.pos[1] += this.fallV * dt;
    if (s.t < 2.6 && random() < dt * 22) FX.add({ p: vadd(this.pos, [rnd(-0.4, 0.4), 1.3, rnd(-0.4, 0.4)]), v: [0, rnd(0.8, 2), 0], t: 1, s: rnd(0.02, 0.07), c: [0.3, 0.5, 0.45], l: 1.2 });
  },
});
