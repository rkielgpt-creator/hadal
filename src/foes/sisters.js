// ───────────────────────── Vael and Vesper, who share a lantern ─────────────────────────
// They fight with the choir's schooling (chorister.js) in bodies of their own (tools/baker/models/foe_sisters.mjs). What is theirs alone is the
// lamp and the line it hangs on. Whoever holds it sees, presses the attack and can be hurt. The other stands in the dark and waits for it.
//   passing   the lamp crosses on the line, and burns whoever stands under it
//   the haul  every second time, both take up the slack: a wet rope on the floor, then a bar at the height of the knees
//   alone     the last of them has the whole line to herself, and swings the lamp round her head
//   a flare   that shows them both at once ends the fight for as long as they look at each other

// ───── the lamp and the line. One for the two of them; the last to be updated each frame moves it
const LINE = 24;
class TwoLamp {
  constructor(assets) {
    this.row = R.takeRow();
    this.users = 0;
    this.act = { mesh: assets.sisLamp, m: m4(), em: 1.6, rim: 0.3 };
    this.line = { mesh: assets.sisLine, skin: 1, row: this.row, em: 0, noShadow: true, noRefl: true };
    this.p = null; // where its ring is
    this.b = [0, 0, 0]; // where its weight is, and was
    this.b0 = [0, 0, 0];
    this.pts = Array.from({ length: LINE }, () => [0, 0, 0]);
    this.end = null; // the free end of the line, once there is nobody to hold it
    this.sag = 1.5;
    this.taut = 0;
    this.heat = 0;
    this.lit = 1;
    this.passes = 0;
    this.haul = -1;
    this.t = 0;
  }
  // ring at p. The rest of it hangs, late
  hang(p, dt, stiff) {
    const L = 0.34;
    if (!this.p || dist2(this.p, p) > 3) {
      this.b = [p[0], p[1] - L, p[2]];
      this.b0 = this.b.slice();
    }
    const was = this.b.slice(),
      k = exp(-1.7 * dt);
    if (dt > 0) for (let i = 0; i < 3; i++) this.b[i] += (this.b[i] - this.b0[i]) * k;
    this.b[1] -= 11 * dt * dt;
    this.b0 = was;
    const d = vnorm(vsub(this.b, p)),
      q = stiff ? vnorm(vlerp(d, stiff, 0.6)) : d;
    this.b = vmad(p, q, L);
    this.p = p;
    this.act.m = m4trs(p, qfromTo([0, -1, 0], q));
  }
  flame() {
    return vlerp(this.p, this.b, 0.97);
  }
  // the line from a to b, with a hump where the lamp rides
  draw(a, b, dt, hump, at) {
    this.t += dt;
    const P = this.pts,
      n = LINE - 1,
      run = vsub(b, a),
      side = vnorm([run[2], 0, -run[0]]);
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        p = vlerp(a, b, u),
        s = sin(PI * u);
      p[1] -= this.sag * 4 * u * (1 - u);
      if (hump) p[1] += hump * exp(-(((u - at) / 0.17) ** 2)) * s ** 0.3;
      const w = 0.16 * s * (1 - this.taut) * drift(this.t * 0.8 + i * 0.35) + 0.05 * s * this.taut * sin(this.t * 70 + i * 1.3) * this.heat;
      p[0] += side[0] * w;
      p[2] += side[2] * w;
      p[1] = max(p[1], World.height(p[0], p[2]) + 0.025);
      P[i] = p;
    }
    for (let i = 0; i <= n; i++) {
      const d = vnorm(vsub(P[min(i + 1, n)], P[max(i - 1, 0)]));
      R.setBone(this.row, i, qfromTo([0, 0, 1], d), P[i], [0, 0, i / n]);
    }
    this.line.em = 0.1 + this.heat * 7;
    this.line.emc = [1.6, 0.9, 0.35];
  }
  // how near the line comes to p, on the ground
  near(p) {
    let d = 9;
    for (let i = 1; i < LINE; i++) {
      const a = this.pts[i - 1],
        b = this.pts[i],
        x = b[0] - a[0],
        z = b[2] - a[2],
        u = sat(((p[0] - a[0]) * x + (p[2] - a[2]) * z) / (x * x + z * z + 1e-9));
      d = min(d, hypot(p[0] - a[0] - x * u, p[2] - a[2] - z * u));
    }
    return d;
  }
}

const SIS_GRIP = [0.723, 1.01, 0.024];
const SIS = {
  treble: { name: 'Vael', mesh: 'sisVael', bones: 'sisVaelRig', hp: 290, stance: 170, blade: [0.25, 1.42], edge: 0.085, lens: [1, 0.72, 0.3], hair: 1.3 },
  bass: { name: 'Vesper', mesh: 'sisVesper', bones: 'sisVesperRig', hp: 360, stance: 225, blade: [0.1, 0.78], edge: 0.2, lens: [0.45, 0.72, 1.25], hair: 0.9 },
};
const SIS_PASS = 5.9, // seconds with the lamp before it leaves her hand
  SIS_HAUL = 1.25; // seconds between taking up the slack and the snap
const SIS_MOVES = {};
for (const v in SIS) {
  const B = P_CHOIR[v],
    all = CHOIR_POSE[v];
  SIS_MOVES[v] = {
    // the lamp let out on its line, twice round, at the height of the heart
    swing: new Clip(
      'swing',
      3.3,
      B,
      [
        [0, all],
        [0.45, { lh: [0.5, 0.05, -0.3], la: [20, 0], ch: [10, 40, -6], hipR: [6, 24, 0], hip: [0, -0.2, -0.06], hd: [-14, -36, 0], rh: [-0.36, -0.3, 0.3], x1: [0.7] }],
        [0.95, { lh: [0.42, 0.3, -0.34], ch: [2, 54, -8], hipR: [2, 32, 0], hip: [0, -0.14, -0.1], hd: [-8, -48, 0], x1: [1] }],
        [1.1, { lh: [0.3, 0.52, 0.16], ch: [4, 6, -4], hipR: [4, 4, 0], hip: [0, -0.2, 0.04], hd: [-10, 0, 0], x1: [0.6] }],
        [1.5, { lh: [0.06, 0.6, 0.06], ch: [-4, -14, 6], hip: [0, -0.16, 0], hipR: [2, -10, 0] }],
        [1.9, { lh: [0.26, 0.6, 0.02], ch: [-2, 14, -6], hip: [0, -0.18, 0.02], hipR: [2, 8, 0] }],
        [2.3, { lh: [0.06, 0.58, 0.1], ch: [2, -14, 6], hip: [0, -0.18, 0], hipR: [4, -10, 0] }],
        [2.6, { lh: [0.3, 0.3, 0.36], ch: [16, -20, 0], hip: [0, -0.26, 0.04], hipR: [8, -12, 0], x1: [0.2] }],
        [3.3, all],
      ],
      {
        hit: [
          [1.1, 1.72],
          [1.76, 2.38],
        ],
        peak: 0.92,
        dmg: [20, 16],
        kind: 'heavy',
        parry: false,
        trail: false,
        swing: false,
        uses: 'armL',
        track: 0.5,
        hold: 0.3,
        use: { near: 0, far: 3.6, arc: 3.2, w: 1.5, cost: 34, cool: 9, tags: ['opener', 'answer', 'chase'], score: m => (m.f.alone ? 1.7 : 0) },
      },
    ),
  };
}

class Twolight extends Chorister {
  constructor(assets, row, o) {
    const part = o.part === 'treble' ? 'treble' : 'bass',
      K = SIS[part];
    super(assets, row, {
      ...o,
      part,
      mesh: K.mesh,
      bones: K.bones,
      blade: K.blade,
      edge: K.edge,
      gripR: [-SIS_GRIP[0], SIS_GRIP[1], SIS_GRIP[2]],
      gripL: SIS_GRIP,
      moves: { ...walkerClips(P_CHOIR[part]), ...CHOIR_MOVES[part], ...SIS_MOVES[part] },
      fall: { ends: [{ b: 13, p: [-0.723, 1.01, 0.024 + (part === 'bass' ? SWUNG.eye : K.blade[1])], r: 0.02, firm: 1, heavy: part === 'bass' ? 1 : 2 }] },
    });
    // Vesper: the weight on its chain, and the clockwork that feels every link of it go
    this.load = part === 'bass' ? new ClockWeight(assets) : null;
    if (this.load) Object.assign(this.rig, { long: 0.24, belly: 0, wide: 0.03 });
    this.cog = 0; // how far the great wheel has turned
    this.whirl = 0; // the governor: how fast, 0..1
    this.brake = 0;
    this.K = K;
    this.story = 'sisters';
    this.name = K.name;
    this.hp = this.maxHp = this.ghost = K.hp;
    this.stanceMax = K.stance;
    this.blade = K.blade;
    this.act.tint = [1, 1, 1];
    this.act.rim = 0.34;
    this.acts = [this.act];
    this.wounds = Wounds.defs.sisters;
    this.cryC = [2, 1.25, 0.5];
    this.spite = 0;
    this.watch = 0;
    this.sight = 0; // her lens: 1 with the lamp in her hand
    this.armK = 0;
    this.arm = [0.4, 0, 0.3];
    this.jaw = 0;
    // loose things: the coat, whatever hangs behind it, and four locks of hair
    const b = this.rig.bind,
      out = k => {
        const a = b[39 + k * 4];
        return vnorm([a[0], 0, a[2]]);
      };
    this.cloth = new DrownedCloth(this.rig, [
      ...[0, 1, 2, 3].map(k => ({ from: 1, first: 39 + k * 4, out: out(k) })),
      { from: b[55][3], first: 55, out: [0, 0, -1] },
      ...[0, 1, 2, 3].map(k => ({ from: b[22 + k * 4][3], first: 22 + k * 4, out: vnorm([b[24 + k * 4][0], 0, b[24 + k * 4][2]]) })),
    ]);
    this.cloth.chest = 0.15;
  }
  sister() {
    return G.foes.find(f => f instanceof Twolight && f !== this && !f.dead && !f.gone);
  }
  // the one lamp there is
  get two() {
    if (this.pair) return this.pair;
    const o = G.foes.find(f => f instanceof Twolight && f !== this && f.pair && !f.gone);
    this.pair = o ? o.pair : new TwoLamp(this.a);
    this.pair.users++;
    return this.pair;
  }
  dispose() {
    if (this.load) this.load.free();
    this.load = null;
    if (this.pair && --this.pair.users === 0) R.freeRow(this.pair.row);
    this.pair = null;
  }
  reset() {
    super.reset();
    this.watch = 0;
    this.alone = this.passing = this.struckByLamp = false;
  }
  hand() {
    return this.rig.attach(9, SIS_GRIP);
  }
  eye() {
    return this.rig.attach(5, [0, 1.998, 0.11]);
  }
  takeLamp() {
    this.watch = 0;
    this.passing = this.struckByLamp = false;
    G.bossF = this;
    UI.boss(this);
    FX.embers(this.hand(), 16, 1.4);
    FX.flash(this.eye(), 1.3, this.K.lens.map(v => v * 1.6), 0.35);
    Snd.play('bell', { p: this.pos, r: this.voicePart === 'treble' ? 1.6 : 1.25, v: 0.7 });
  }
  rouse() {
    if (this.roused) return;
    super.rouse(true);
    if (G.bossF) return;
    G.bossBegin(this);
    this.sister()?.rouse();
    UI.note({ title: 'Strike the sister with the lamp', text: 'Dodge the light as it crosses.', secs: 7,
      valid: () => !this.dead && !this.gone && this.sister() && !G.player.dead });
  }
  // the lamp is about to leave her, or the line is being drawn: nobody starts anything
  get busy() {
    const L = this.two;
    return !!this.sister() && (L.haul >= 0 || this.passing || (G.bossF === this && this.watch > SIS_PASS - 1.1));
  }
  fight(dt) {
    const w = this.want,
      other = this.sister();
    if (!G.player.dead && !G.cut && other) {
      if (this.busy || (other.passing && G.bossF === other)) {
        // face to face with someone she cannot see
        w.x = w.z = 0;
        w.yaw = yawOf(this.pos, other.pos);
        w.turn = 1.5;
        this.hold = 0;
        return;
      }
      if (G.bossF !== this) {
        // round to the far side of whoever has come, so that the line between them always crosses you
        const q = G.player.pos,
          a = yawOf(other.pos, q),
          to = [q[0] + sin(a) * 4.4, 0, q[2] + cos(a) * 4.4],
          x = to[0] - this.pos[0],
          z = to[2] - this.pos[2],
          l = hypot(x, z),
          near = 1.6 * smooth(2.6, 1.2, this.dist()), // but not through you
          b = yawOf(q, this.pos),
          v = min(l * 1.4, l > 3 ? 2.4 : 1.4) / max(l, 0.01),
          side = near * (wrapA(b - a) > 0 ? -1 : 1);
        w.yaw = yawOf(this.pos, q);
        w.turn = 1.2;
        w.x = x * v + sin(b) * near + cos(b) * side;
        w.z = z * v + cos(b) * near - sin(b) * side;
        this.hold = 0;
        return;
      }
    }
    if (G.bossF === this) this.role = 'press';
    super.fight(dt);
  }
  hurt(d, poise, h) {
    return super.hurt(d * (G.bossF === this ? 1.35 : 0.55), poise, h);
  }
  // a flare. In the light of it they see each other
  pop(p, r) {
    if (this.dead || dist2(this.pos, p) > r + this.r + 1.6) return;
    const o = this.sister();
    if (o && dist2(o.pos, p) < r + o.r + 1.6) {
      if ((this.two.seenAt || -99) > G.time - 24) return;
      this.two.seenAt = G.time;
      this.two.haul = -1;
      for (const s of [this, o]) if (s.state !== 'spit') s.breakOpen(3.4);
      Story.bark('sisters', 'both', { foe: this, from: this.name.toLowerCase() });
      return;
    }
    if (this.state === 'fight' && dist2(this.pos, p) < r + this.r) this.reel({ dir: dirY(yawOf(p, this.pos)), p: this.core() }, 1.2);
  }
  onFriend() {} // see grieve
  // the other half has stopped answering
  grieve() {
    this.alone = true;
    this.speed = { ...this.speed, walk: this.speed.walk * 1.2, run: this.speed.run * 1.18, side: this.speed.side * 1.15 };
    if (this.dead || this.state === 'spit') return;
    this.set('notice', 1.6);
    Snd.play('sisterAlone', { p: this.pos, r: this.note });
    this.play(this.moves.notice, 8);
    this.mind.cool = 0.4;
    this.open = 0;
  }
  update(dt) {
    if (!this.dead && !this.roused && !G.cut && !G.player.dead && this.dist() < 12) this.rouse();
    super.update(dt);
    const L = this.two,
      other = this.sister();
    if (!this.dead && G.bossF === this && !G.cut) this.carryLamp(dt, L, other);
    this.sight = damp(this.sight, !this.dead && (G.bossF === this || (!G.bossF && this.voicePart === 'treble')) && !(this.passing && this.watch > SIS_PASS) ? 1 : 0, 7, dt);
    // the last of them on the list has everyone's hands in place
    const both = G.foes.filter(f => f instanceof Twolight && !f.gone);
    if (both[both.length - 1] === this) {
      this.acts = [this.act, L.act, L.line];
      this.string(dt, L, both);
    } else this.acts = [this.act];
    if (this.load) {
      const { act, links } = this.load;
      for (const k of ['dis', 'hide']) act[k] = links[k] = this.act[k];
      this.acts.push(act, links);
    }
  }
  carryLamp(dt, L, other) {
    if (L.haul >= 0 && other) return this.drawLine(dt, L, other);
    L.haul = -1;
    this.watch += dt;
    if (!other) return;
    if (!this.passing && this.watch >= SIS_PASS - 0.55) {
      Story.bark('sisters', 'pass', { foe: this, from: this.name.toLowerCase() });
      this.passing = true;
    }
    if (this.watch >= SIS_PASS + 1.1) {
      other.takeLamp();
      this.passing = false; // her part is done: she goes round behind you again, and the other lets her arm down
      if (++L.passes % 2 === 0) L.due = true;
      if (L.due && dist2(this.pos, other.pos) > 3.6) {
        // if they were standing too close for it the last time, it is still owed
        L.due = false;
        L.haul = 0;
      }
      return;
    }
    if (this.watch > SIS_PASS && !this.ringing) {
      this.ringing = true;
      FX.embers(this.hand(), 14, 1.35);
      Snd.play('choirWind', { p: this.pos, r: this.note * 1.2, v: 0.7 });
      Snd.play('lampAlong', { p: vlerp(this.pos, other.pos, 0.5) });
    }
    if (this.watch <= SIS_PASS) this.ringing = false;
    const u = smooth(SIS_PASS, SIS_PASS + 1.1, this.watch);
    if (u > 0.1 && u < 0.9 && !this.struckByLamp && L.p && dist2(L.p, G.player.pos) < 1.1) {
      this.struckByLamp = true;
      G.player.takeHit({ kind: 'light', foe: this, from: L.p, dmg: 12, parry: false });
    }
  }
  // they lean back on the line together
  drawLine(dt, L, other) {
    const t0 = L.haul,
      t = (L.haul += dt);
    if (t0 === 0) {
      const p = vlerp(this.pos, other.pos, 0.5);
      Snd.play('choirDrone', { p, r: 0.75, v: 0.7 });
      Snd.play('lineTaut', { p });
    }
    if (t < SIS_HAUL) {
      if (random() < dt * 40 * FX.q) {
        const p = pick(L.pts);
        FX.splash([p[0], 0, p[2]], 0.25, 2);
      }
    } else if (t0 < SIS_HAUL) {
      const n = LINE - 1;
      for (let i = 2; i < n; i += 3) FX.splash([L.pts[i][0], 0, L.pts[i][2]], 0.8, 7);
      Snd.play('lineCrack', { p: vlerp(this.pos, other.pos, 0.5) });
      Snd.play('bell', { p: L.pts[n >> 1], r: 0.8, v: 0.6 });
      G.shake(0.3);
      L.cut = false;
    }
    if (t >= SIS_HAUL && t < SIS_HAUL + 0.2 && !L.cut && L.near(G.player.pos) < 0.5) {
      const r = G.player.takeHit({ kind: 'heavy', foe: this, from: L.pts.reduce((a, p) => (dist2(p, G.player.pos) < dist2(a, G.player.pos) ? p : a)), dmg: 18, parry: false });
      if (r === 'hit' || r === 'dodge') L.cut = true;
    }
    if (t > SIS_HAUL + 0.9) L.haul = -1;
  }
  // where the lamp is, and the line
  string(dt, L, both) {
    const living = both.filter(f => !f.dead),
      holder = living.find(f => f === G.bossF) || living.find(f => f.voicePart === 'treble') || living[0],
      other = living.find(f => f !== holder);
    const pull = L.haul >= 0 && other ? 1 : 0;
    L.heat = damp(L.heat, pull && L.haul < SIS_HAUL + 0.25 ? smooth(0, SIS_HAUL, L.haul) : 0, 9, dt);
    L.taut = damp(L.taut, pull && L.haul > SIS_HAUL - 0.03 && L.haul < SIS_HAUL + 0.5 ? 1 : 0, pull ? 40 : 5, dt);
    if (!holder) {
      // it is on the floor between them, and goes out on the last word
      const f = both[0];
      L.lit = damp(L.lit, 0, 0.9, dt);
      const y = World.height(L.p[0], L.p[2]) + 0.52;
      L.hang([L.p[0], max(y, L.p[1] - 3 * dt), L.p[2]], dt, [0, -1, 0]);
      L.draw(L.p, L.end || f.hand(), dt);
    } else {
      const a = holder.hand();
      if (other) {
        const b = other.hand(),
          u = holder.passing ? smooth(SIS_PASS, SIS_PASS + 1.1, holder.watch) : 0,
          h = u > 0 && u < 1 ? 1.3 * sin(PI * u) ** 0.7 : 0,
          far = dist2(a, b);
        L.sag = damp(L.sag, h ? 0.06 : 1.3, h ? 12 : 3, dt) * (1 - L.taut);
        L.draw(a, b, dt, h, u);
        if (h) {
          const i = u * (LINE - 1),
            k = min(floor(i), LINE - 2);
          L.hang(vlerp(L.pts[k], L.pts[k + 1], i - k), dt);
          if (random() < dt * 60 * FX.q) FX.embers(L.flame(), 1, 0.5);
        } else L.hang(u >= 1 ? b : a, dt);
        L.end = b.slice();
        void far;
      } else {
        // the end that nobody holds is dragged behind her
        const swing = holder.swingAt();
        if (!L.end) L.end = a.slice();
        const d = vsub(L.end, a),
          l = hypot(d[0], d[2]);
        if (l > 2.7) {
          L.end[0] = a[0] + (d[0] / l) * 2.7;
          L.end[2] = a[2] + (d[2] / l) * 2.7;
        }
        L.end[1] = max(World.height(L.end[0], L.end[2]) + 0.03, L.end[1] - 2.5 * dt);
        L.sag = damp(L.sag, swing ? 0 : 0.7, 14, dt);
        if (swing) {
          L.hang(swing, dt, vnorm(vsub(swing, a)));
          L.draw(a, swing, dt);
        } else {
          L.hang(a, dt);
          L.draw(a, L.end, dt);
        }
      }
    }
    if (L.lit > 0.02) FX.glows.push({ p: L.flame(), c: [2.6 * L.lit, 1.65 * L.lit, 0.6 * L.lit], s: 0.5 });
    L.act.em = 1.7 * L.lit * (1 + 0.08 * drift(G.time * 9));
  }
  // round her head, on all the line there is. Null when it is in her hand
  swingAt() {
    if (this.state !== 'attack' || this.move !== 'swing') return null;
    const t = this.ct,
      r = 3.3 * smooth(0.95, 1.2, t) * (1 - smooth(2.4, 2.75, t));
    if (r < 0.3) return null;
    const a = this.swingYaw + 2.2 - ((t - 0.95) / 0.66) * TAU,
      h = this.hand();
    return [h[0] + sin(a) * r, lerp(h[1], this.pos[1] + 1.25, smooth(0, 2, r)), h[2] + cos(a) * r];
  }
  onMove(name) {
    if (name === 'swing') this.swingYaw = yawOf(this.pos, G.player.pos);
  }
  weapon(m) {
    if (m.name === 'swing') {
      const q = this.swingAt() || this.hand(),
        a = this.hand();
      return [vlerp(a, q, 0.45), [q[0], q[1] - 0.2, q[2]], 0.34];
    }
    return super.weapon(m);
  }
  // ───── the body
  over(P, dt) {
    super.over(P, dt);
    const g = GROUPS,
      L = this.pair,
      other = this.sister(),
      free = this.state === 'fight' || this.state === 'calm' || this.state === 'wary';
    let k = 0,
      t = null;
    if (this.dead || !L) k = 0;
    else if (L.haul >= 0 && other && free) {
      // back on her heels, with all her weight on the line
      const n = L.haul,
        s = smooth(0, 0.8, n) * (1 - smooth(SIS_HAUL + 0.3, SIS_HAUL + 0.9, n)),
        snap = smooth(SIS_HAUL - 0.1, SIS_HAUL + 0.06, n);
      t = [0.2 + 0.2 * snap, lerp(-0.42, 0.02, snap), lerp(0.52, -0.02, snap)];
      k = s;
      P[g.ch.o] = lerp(P[g.ch.o], lerp(0.5, -0.3, snap), s);
      P[g.hip.o + 1] -= 0.14 * s;
      P[g.hip.o + 2] -= 0.16 * snap * s;
      P[g.hd.o] = lerp(P[g.hd.o], -0.2, s);
      P[g.x1.o] = lerp(P[g.x1.o], 0.8 * snap, s);
    } else if (this.passing && this.watch < SIS_PASS + 0.45) {
      // a swing back and up, and it goes
      const u = smooth(SIS_PASS - 0.9, SIS_PASS - 0.2, this.watch),
        v = smooth(SIS_PASS - 0.12, SIS_PASS + 0.12, this.watch);
      t = vlerp(vlerp([0.42, 0.02, 0.36], [0.56, 0.02, -0.34], u), [0.24, 0.46, 0.5], v);
      k = free ? 1 : 0.5;
      if (free) {
        P[g.ch.o + 1] += (0.55 * u * (1 - v) - 0.35 * v) * k;
        P[g.ch.o] += 0.16 * v;
        P[g.hd.o + 1] -= 0.4 * u * (1 - v);
      }
    } else if (other && other.passing && other.watch > SIS_PASS - 0.2) {
      // both hands would go up, if one had not a pole in it
      const u = smooth(SIS_PASS - 0.2, SIS_PASS + 0.6, other.watch);
      t = [0.34, lerp(0, 0.5, u), 0.4];
      k = u * (free ? 1 : 0.5);
      if (free) {
        P[g.hd.o] -= 0.3 * u;
        P[g.ch.o] -= 0.14 * u;
      }
    } else if (G.bossF === this || (!G.bossF && this.voicePart === 'treble')) {
      // held up and to the side, out of her own eyes
      t = [0.44, 0.02 + 0.03 * sin(this.sway.t * 1.3), 0.34];
      k = free ? 0.9 : 0;
    }
    this.armK = damp(this.armK, k, 9, dt);
    if (t) this.arm = vdampTo(this.arm, t, 16, dt);
    if (this.armK > 0.01) {
      for (let i = 0; i < 3; i++) P[g.lh.o + i] = lerp(P[g.lh.o + i], this.arm[i], this.armK);
      P[g.x2.o] = lerp(P[g.x2.o], 0, this.armK);
    }
  }
  look() {
    const o = this.sister();
    if (o && this.roused && this.busy) return o.eye();
    if (!this.roused && o) return o.eye();
    return Walker.prototype.look.call(this);
  }
  extras(P, dt) {
    const g = this.rig,
      b = g.bind,
      G_ = GROUPS,
      A = this.curlAx;
    g.P[38] = g.attach(3, b[38]);
    g.R[38] = g.R[3];
    const c = clamp(P[G_.x2.o], -0.7, 0.3);
    g.P[59] = g.attach(9, b[59]);
    g.R[59] = qmul(g.R[9], qaxis(A[0], A[1], A[2], c * 0.75));
    this.jaw = damp(this.jaw, clamp(P[G_.x1.o], 0, 1.15) + (this.singing > 0.5 ? 0.12 * this.sway.n(44, 7) : 0), 16, dt);
    g.P[60] = g.attach(5, b[60]);
    g.R[60] = qmul(g.R[5], qaxis(1, 0, 0, max(0, this.jaw) * 0.42));
    this.cloth.step(dt, G.time, g.ground(this.pos[0], this.pos[2]), this.dead ? 0.6 : 1);
    if (this.load) this.clockwork(dt);
  }
  // the weight first, then every wheel that hangs on it. Each turns its neighbour the other way, as many times faster as it has more teeth
  clockwork(dt) {
    const g = this.rig,
      b = g.bind,
      W = this.load,
      m = this.clip,
      axis = qrot(g.R[13], [0, 0, 1]),
      eye = this.held(SWUNG.eye),
      [out, lead, aim] = this.state === 'attack' && m && m.chain ? m.chain(this.ct, this) : [damp(W.out, SWUNG.rest, 5, dt), 0];
    W.step(this, dt, eye, axis, lead, out, aim);
    W.draw(g);
    const busy = this.dead ? 0 : 1,
      wind = this.state === 'attack' && m && m.hit && (m.kind === 'heavy' || m.kind === 'slam') && this.ct < m.hit[0][1] ? smooth(0.1, 0.9, this.ct / this.peak) : 0;
    this.whirl = damp(this.whirl, busy * max(0.16, wind, clamp(abs(W.run) / 6)), wind || abs(W.run) > 1 ? 7 : 1.6, dt);
    const rate = clamp(W.run / 0.0605, -16, 16) + busy * 0.13;
    this.cog += rate * dt;
    this.fast = (this.fast || 0) + clamp(rate * 4.8, -26, 26) * dt;
    this.faster = (this.faster || 0) + clamp(rate * 18, -38, 38) * dt;
    this.spun = (this.spun || 0) + (3.2 + 40 * this.whirl) * busy * dt;
    const Q = g.R[3],
      put = (i, par, q) => {
        g.P[i] = g.attach(par, b[i]);
        g.R[i] = qmul(g.R[par], q);
      };
    void Q;
    put(61, 3, qaxis(0, 0, 1, this.cog));
    put(62, 3, qaxis(0, 0, 1, -this.fast));
    put(66, 3, qaxis(0, 0, 1, this.faster));
    put(63, 3, qaxis(0, 1, 0, this.spun));
    const up = 0.95 * smooth(0.08, 0.95, this.whirl) - 0.12;
    put(64, 63, qaxis(0, 0, 1, up));
    put(65, 63, qaxis(0, 0, 1, -up));
  }
  // a point along what is really in her hand
  held(u) {
    return Walker.prototype.along.call(this, u);
  }
  along(u) {
    return this.load && this.load.a && u > SWUNG.eye ? this.load.at((u - SWUNG.eye) / (this.blade[1] - SWUNG.eye)) : this.held(u);
  }
  glow(dt) {
    const m = this.clip,
      hot = this.state === 'attack' && m && (m.kind === 'heavy' || m.kind === 'slam' || m.name === 'wail') && this.ct < m.hit[0][0] ? smooth(0.2, 0.9, this.ct / this.peak) : 0,
      dead = this.dead ? 1 - smooth(0.4, 2.2, this.deadT) : 1,
      c = this.K.lens,
      e = (0.05 + 5 * this.sight + hot * 5 * (0.3 + this.sight)) * dead;
    this.act.em = e + this.burnV * 20;
    this.act.emc = this.open > 0 ? [2, 1.1, 0.5] : vlerp([1, 1, 1], [2.4, 0.9, 0.5], hot);
    if (this.dormant || e < 0.2) return;
    // the beam: a lens throws what the lamp gives it
    const p = this.eye(),
      d = qrot(this.rig.R[5], [0, 0.05, 1]),
      k = this.sight * dead;
    FX.glows.push({ p, s: 0.3 + 0.12 * hot, c: vmul(c, 1.3 * k) });
    for (let i = 1; i < 7; i++) FX.glows.push({ p: vmad(p, d, i * 0.1 + i * i * 0.022), s: 0.12 + i * 0.05, c: vmul(c, (0.26 * k * (1 + hot)) / (1 + i * 0.6)) });
  }
  lights(L) {
    const T = this.pair;
    if (T && T.p && this.acts.length > 1 && T.lit > 0.03) L.push({ p: T.flame(), c: [2.3 * T.lit, 1.5 * T.lit, 0.5 * T.lit], r: 7.5, v: 1 });
  }
  die(h) {
    const other = this.sister();
    this.nacre = other ? 0 : Bestiary.defs.sisters.nacre;
    if (other) {
      // A retry restores both. Only the second death counts as a keeper.
      this.spot.o.once = false;
      this.two.haul = -1;
      other.takeLamp();
      other.grieve();
      G.bossPhase(other);
    } else {
      if (G.bossF !== this) this.takeLamp();
      for (const s of G.spots) if (s.id === 'sisters' && s.o.node === this.spot.o.node) {
        s.o.once = true;
        G.slain[s.o.key] = 1;
        delete G.fell[s.o.key];
      }
    }
    super.die(h);
  }
}
const vdampTo = (a, b, k, dt) => a.map((v, i) => damp(v, b[i], k, dt));

if (typeof Wounds !== 'undefined')
  Wounds.body('sisters', {
    blood: 'brine',
    inside: 'drowned',
    tough: 1.6,
    parts: [
      { id: 'legL', bone: 15, hp: 200, only: 'dead' },
      { id: 'legR', bone: 19, hp: 200, only: 'dead' },
      { id: 'head', bone: 4, hp: 160, only: 'dead' },
    ],
    cleave: false,
  });
Bestiary.add('sisters', { name: 'The Two at the Lights', cls: Twolight, packs: ['foe_sisters'], cost: 10, regions: {}, tags: ['keeper'], nacre: 1900 });
