// ───────────────────────── Vael and Vesper, who share a lantern ─────────────────────────
// Two Walkers (kit_walker.js) with nothing in common but the lamp. How they stand and strike is in sisters_moves.js, what Vesper swings in
// sisters_weight.js, and the sculptures are tools/baker/models/foe_sisters.mjs. Here is what the two of them are together.
//   the night   while nobody has come the lamp goes from one to the other, as it has for forty years. From the water you would see two
//   the lamp    whoever holds it sees, presses the attack and can be hurt. The other stands in the dark, feels her way and waits for it
//   passing     the lamp crosses on the line, and burns whoever stands under it
//   the haul    every second time, both take up the slack: a wet rope on the floor, then a bar at the height of the knees
//   alone       the last of them has the whole line to herself, and swings the lamp round her head
//   a flare     that shows them both at once ends the fight for as long as they look at each other
//   the snuffer Vael wants your lamp. If the cone at the end of her pole comes down on it, it is out, until you strike a flare or it finds its breath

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
    this.night = null; // whose turn it is while nobody has come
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
      d = min(d, hyp(p[0] - a[0] - x * u, p[2] - a[2] - z * u));
    }
    return d;
  }
}

// where the middle of the fist is, on either side: what it holds goes through there
const SIS_GRIP = [0.723, 1.01, 0.024];
const SIS = {
  treble: {
    name: 'Vael',
    mesh: 'sisVael',
    bones: 'sisVaelRig',
    hp: 290,
    stance: 170,
    blade: [0.25, 1.42],
    edge: 0.085,
    lens: [1, 0.72, 0.3],
    shine: 0.9,
    hair: 1.3,
    note: 1.45,
    body: {
      mass: 1.1,
      flinch: 14,
      shape: { arm: 1.1, leg: 1.09, spine: 1.05, neck: 1.25, girth: 0.86, thick: 0.84, shoulder: 0.9, head: 0.94 },
      bulk: { trunk: 0.15, head: 0.15, thigh: 0.075, shin: 0.065, arm: 0.055, fore: 0.05, fist: 0.045, blade: 0.03 },
      speed: { walk: 1.7, run: 3.9, side: 1.7, back: 1.7, accel: 10, turn: 5.4 },
      gait: { stride: 0.78, lift: 1.5, width: 0.1, toe: 0.12, lurch: 0.02, sway: 0.25 },
      sway: { rate: 0.3, shift: [1.6, 3.6] },
      maxRun: 3,
    },
    mind: { near: 1.9, ring: 3.3, temper: { bold: 0.5, patient: 0.4, cunning: 0.7, fear: 0.3, tempo: 1.06 } },
  },
  bass: {
    name: 'Vesper',
    mesh: 'sisVesper',
    bones: 'sisVesperRig',
    hp: 360,
    stance: 225,
    blade: [1, 2], // from the ring of the weight to its foot, wherever that is (along)
    edge: 0.17,
    lens: [0.42, 0.7, 1.25],
    shine: 0.55, // blue burns out sooner than amber
    hair: 0.9,
    note: 0.72,
    body: {
      mass: 2.3,
      flinch: 26,
      r: 0.44,
      shape: { arm: 1.04, leg: 0.93, spine: 1.02, neck: 0.8, girth: 1.26, thick: 1.34, shoulder: 1.22, head: 1.02, hand: 1.18, tool: 1.16, foot: 1.12 },
      bulk: { trunk: 0.23, head: 0.16, thigh: 0.115, shin: 0.085, arm: 0.095, fore: 0.07, fist: 0.06, blade: 0.03 },
      speed: { walk: 1.1, run: 2.6, side: 0.9, back: 0.8, accel: 4, turn: 3 },
      gait: { stride: 0.8, lift: 0.9, width: 0.2, toe: 0.02, lurch: 0.14, sway: 0.5 },
      sway: { rate: 0.18, shift: [3.5, 8] },
      maxRun: 2,
    },
    mind: { near: 1.5, ring: 2.9, temper: { bold: 0.6, patient: 0.7, cunning: 0.25, fear: 0.1, tempo: 0.95 } },
  },
};
const SIS_PASS = 5.9, // seconds with the lamp before it leaves her hand
  SIS_HAUL = 1.25, // seconds between taking up the slack and the snap
  SIS_OUT = 7; // seconds that your lamp stays out under her snuffer

class Twolight extends Walker {
  constructor(assets, row, o) {
    const part = o.part === 'treble' ? 'treble' : 'bass',
      K = SIS[part],
      seed = o.seed === undefined ? 11 : o.seed;
    super(assets, row, {
      ...K.body,
      kind: 'sisters',
      mesh: K.mesh,
      bones: K.bones,
      blade: K.blade,
      stance: P_SIS[part].see,
      ease: P_SIS[part].ease,
      gripR: [-SIS_GRIP[0], SIS_GRIP[1], SIS_GRIP[2]],
      gripL: SIS_GRIP,
      fall: { ends: [{ b: 13, p: [-SIS_GRIP[0], SIS_GRIP[1], SIS_GRIP[2] + (part === 'bass' ? SWUNG.eye : K.blade[1])], r: 0.02, firm: 1, heavy: part === 'bass' ? 1 : 2 }] },
      ...o,
      moves: { ...walkerClips(P_SIS[part].see), ...SIS_MOVES[part] },
      hp: K.hp,
      seed,
      mind: { ...K.mind, eyes: { range: 12, wide: 1.2 } },
    });
    this.K = K;
    this.vael = part === 'treble';
    this.edge = K.edge;
    this.story = 'sisters';
    this.throat = K.name.toLowerCase(); // a voice each: tools/sound/recipes/lights.mjs
    this.name = K.name;
    this.note = K.note;
    this.stanceMax = K.stance;
    this.act.rim = 0.34;
    this.acts = [this.act];
    this.wounds = Wounds.defs.sisters;
    this.lies = 2.4;
    this.ascends = true;
    this.watch = 0;
    this.sight = 0; // her lens: 1 with the lamp in her hand
    this.snuffed = 0;
    this.armK = 0;
    this.arm = [0.4, 0, 0.3];
    this.turns = null;
    this.propK = 0;
    this.slide = 0; // how far the pole has run through her hand: forward, or back when she holds it nearer the hook
    const g = this.rig,
      b = g.bind;
    // the hand that is not a weapon closes and opens
    const d = vnorm(vsub(b[9], b[8])),
      n = vnorm(vsub([0.62, 0.55, -0.1], vmul(d, vdot([0.62, 0.55, -0.1], d))));
    this.curlAx = vcross(n, d);
    // Vesper: the weight on its chain, and the clockwork that feels every link of it go
    this.load = this.vael ? null : new ClockWeight(assets);
    if (this.load) {
      g.long = 0.26;
      // she is broader than she was modelled, and a wheel that is broader is not one: every axle keeps its place, and what turns on it is round
      const round = (i, x, y, z) => g.S.set([x, 0, 0, y, 0, z], i * 6);
      for (const i of [61, 62, 66]) round(i, 1.15, 1.15, 1.34);
      round(63, 1.2, 1.02, 1.2);
      for (const i of [64, 65]) round(i, 1.12, 1.12, 1.12);
    }
    this.cog = this.fast = this.faster = this.spun = 0; // how far the great wheel has turned, the ones it drives, and the governor
    this.whirl = 0; // how fast that is, 0..1
    // loose things: the coat or the skirt in eight strips, whatever hangs behind it, and four locks of hair (hers: a plait, a lock, her keys and a pot)
    const own = 61 + (this.vael ? 1 : 6),
      strips = [39, own, own + 8, 47, 51, own + 12, own + 4, 43],
      B = K.body.bulk,
      legs = [[14, 15, B.thigh + 0.045], [18, 19, B.thigh + 0.045], [15, 16, B.shin + 0.035], [19, 20, B.shin + 0.035]],
      trunk = [[1, 2, B.trunk * 0.8], [2, 3, B.trunk * 0.95], [3, 4, B.trunk * 0.72]];
    this.cloth = new Hangings(
      g,
      this.vael
        ? [
            // oilskin, heavy and stiff. It is open in front, and slit behind for the ladder: there it slides off a knee instead of lying over it
            { from: 1, chains: strips, ties: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7]], g: 8, air: 2.8, hold: [18, 9, 5], flap: 3, rise: -0.1, limbs: legs, over: [false, true, true, true, true, true, true, false] },
            { chains: [55], out: [[0, 0, -1]], tilt: 0.6, g: 8, air: 3, hold: [16, 8, 5], flap: 2, rise: -0.1, limbs: trunk, over: true },
            { chains: [22, 26, 30, 34], tilt: 0.5, g: 7, air: 3.6, hold: [9, 4, 2], flap: 5, rise: 0.05, limbs: trunk, over: true },
          ]
        : [
            // wool that has never been dry
            { from: 1, chains: strips, ties: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]], g: 9, air: 2.8, hold: [14, 6, 3], flap: 3, rise: 0, limbs: legs, over: true },
            { chains: [55], out: [[0, 0, -1]], g: 7, air: 3, hold: [6, 3, 2], flap: 6, rise: 0.1, limbs: legs, over: true },
            { chains: [22, 26], tilt: 0.6, g: 7, air: 3.6, hold: [9, 4, 2], flap: 4, rise: 0.05, limbs: trunk, over: true },
            { chains: [30, 34], tilt: 0.3, g: 10, air: 1.4, hold: [5, 5, 5], rise: 0, limbs: legs, over: true },
          ],
    );
  }
  stand() {
    super.stand();
    if (this.cloth) this.cloth.fresh = true;
    if (this.load) this.load.a = null;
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
  // whose turn it is
  get lit() {
    if (G.bossF === this) return true;
    if (G.bossF || this.dead) return false;
    const n = this.two.night;
    return n && !n.dead && !n.gone ? n === this : this.vael || !this.sister();
  }
  dispose() {
    super.dispose();
    if (this.load) this.load.free();
    this.load = null;
    if (this.pair && --this.pair.users === 0) R.freeRow(this.pair.row);
    this.pair = null;
  }
  reset() {
    super.reset();
    this.watch = this.snuffed = 0;
    this.alone = this.passing = this.struckByLamp = false;
    if (this.pair) this.pair.night = null;
  }
  hand() {
    return this.rig.attach(9, SIS_GRIP);
  }
  eye() {
    return this.rig.attach(5, [0, 1.998, 0.11]);
  }
  // u metres along what is in her right hand. Of Vesper's, from 1 to 2: from the ring of the weight to its foot
  along(u) {
    const W = this.load;
    if (W && u >= 1) return W.a ? vlerp(W.a, W.b, u - 1) : this.pos.slice();
    return this.held(u);
  }
  // she does not cry out at every scratch, and what she does without an edge she does without a word
  voice(what, m, o) {
    if ((what === 'hurt' && random() > 0.7) || (what === 'attack' && m.edge === false)) return;
    super.voice(what, m, o);
  }
  takeLamp() {
    this.watch = 0;
    this.passing = this.struckByLamp = false;
    G.bossF = this;
    this.two.night = this;
    UI.boss(this);
    FX.embers(this.hand(), 16, 1.4);
    FX.flash(this.eye(), 1.3, this.K.lens.map(v => v * 1.6), 0.35);
    Snd.play('bell', { p: this.pos, r: this.vael ? 1.6 : 1.25, v: 0.7 });
  }
  rouse(sudden) {
    if (this.roused) return;
    const l = this.lit || !this.sister() ? this : this.sister(), // the one with the lamp, and it is in the lamp's light that one sees her
      first = !sudden && G.meet(this, {
        omen: () => l.hand(), near: 1.5, omenS: 1.7, high: 2.7, riseS: 2.4, face: () => vadd(l.eye(), [0, -0.12, 0]), faceR: 0.62, name: ['Vael and Vesper', 'the Two at the Lights'],
        beats: [[0.4, () => Snd.play('bell', { p: l.pos, r: 1.5, v: 0.35 })]],
        stir: () => this.rouse(true),
      });
    if (first) return;
    super.rouse(true);
    // each of them says good evening in her own way
    if (this.state === 'fight' && (!G.cut || G.meeting)) {
      this.set('notice', this.moves.notice.dur);
      this.play(this.moves.notice, 10);
      this.voice('notice');
    }
    if (G.bossF) return;
    const o = this.sister();
    G.bossBegin(o && !this.lit ? o : this);
    G.bossF.watch = max(G.bossF.passing ? 0 : -1.2, min(G.bossF.watch, SIS_PASS - 3));
    o?.rouse(true);
    UI.note({ title: 'Strike the sister with the lamp', text: 'Roll out of the way when the lamp flies across.', secs: 7, now: true,
      valid: () => !this.dead && !this.gone && this.sister() && !G.player.dead });
  }
  // the lamp is about to leave her, or the line is being drawn: nobody starts anything
  get busy() {
    const L = this.two;
    return !!this.sister() && (L.haul >= 0 || this.passing || (G.bossF === this && this.watch > SIS_PASS - 1.1));
  }
  // ───── an ordinary night. The lamp goes across, somebody out there sees two lights, and it comes back
  calm(dt) {
    const w = this.want,
      o = this.sister(),
      L = this.two;
    w.x = w.z = 0;
    w.turn = 0.25;
    w.yaw = this.home.yaw;
    if (o) w.yaw += clamp(wrapA(yawOf(this.pos, o.pos) - this.home.yaw), -0.5, 0.5) * (o.passing || this.passing ? 1.5 : 0.7);
    if (!o || o.roused || o.state !== 'calm') return;
    if (!L.night || L.night.dead || L.night.gone) L.night = this.vael ? this : o;
    if (L.night !== this) {
      this.watch = 0;
      this.passing = false;
      return;
    }
    this.watch += dt;
    if (this.watch > SIS_PASS - 0.55) this.passing = true;
    if (this.watch > SIS_PASS && !this.ringing) {
      this.ringing = true;
      Snd.play('lampAlong', { p: vlerp(this.pos, o.pos, 0.5), v: 0.6 });
    }
    if (this.watch < SIS_PASS + 1.1) return;
    L.night = o;
    this.watch = o.watch = 0;
    this.passing = this.ringing = false;
    FX.embers(o.hand(), 6, 0.8);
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
        return;
      }
      if (G.bossF !== this) {
        // round to the far side of whoever has come, so that the line between them always crosses you
        const q = G.player.pos,
          a = yawOf(other.pos, q),
          to = [q[0] + sin(a) * 4.4, 0, q[2] + cos(a) * 4.4],
          x = to[0] - this.pos[0],
          z = to[2] - this.pos[2],
          l = hyp(x, z),
          near = 1.6 * smooth(2.6, 1.2, this.dist()), // but not through you
          b = yawOf(q, this.pos),
          v = min(l * 1.4, l > 3 ? 2.4 : 1.4) / max(l, 0.01),
          side = near * (wrapA(b - a) > 0 ? -1 : 1);
        w.yaw = yawOf(this.pos, q);
        w.turn = 1.2;
        w.x = x * v + sin(b) * near + cos(b) * side;
        w.z = z * v + cos(b) * near - sin(b) * side;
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
    this.snuffed = 0;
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
  // the other half has stopped answering
  grieve() {
    this.alone = true;
    this.speed = { ...this.speed, walk: this.speed.walk * 1.2, run: this.speed.run * 1.18, side: this.speed.side * 1.15 };
    if (this.dead || this.state === 'spit') return;
    this.set('notice', this.moves.notice.dur);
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
    this.sight = damp(this.sight, !this.dead && this.lit && !(this.passing && this.watch > SIS_PASS) ? 1 : 0, 7, dt);
    this.move1(dt);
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
      holder = living.find(f => f.lit) || living[0],
      other = living.find(f => f !== holder);
    if (L.stage) {
      // the scene of their end (story/scene_ends.js): it stands on the floor between them, and lights them both
      const q = L.stage, e = q.ends || [both[0], both[0]];
      L.lit = q.lit;
      L.taut = L.heat = 0;
      L.sag = 0.9;
      L.hang(q.p, dt, [0, -1, 0]);
      L.draw(e[0].hand(), q.ends ? e[1].hand() : q.p, dt);
      if (L.lit > 0.02) FX.glows.push({ p: L.flame(), c: [2.6 * L.lit, 1.65 * L.lit, 0.6 * L.lit], s: 0.5 });
      L.act.em = 1.7 * L.lit * (1 + 0.08 * drift(G.time * 9));
      return;
    }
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
          l = hyp(d[0], d[2]);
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
    const P = this.rig.P,
      W = this.load;
    if (m.name === 'swing') {
      const q = this.swingAt() || this.hand(),
        a = this.hand();
      return [vlerp(a, q, 0.45), [q[0], q[1] - 0.2, q[2]], 0.34];
    }
    if (m.boot) {
      const L = [[P[19], vlerp(P[20], P[21], 1.4), 0.15]];
      if (m.boot === 'both') L.push([P[15], vlerp(P[16], P[17], 1.4), 0.15]);
      return L;
    }
    if (m.body) return [P[7], P[2], 0.27];
    if (W) return W.a ? [W.a, vmad(W.b, W.d, 0.12), this.edge] : null;
    return [this.along(m.whole ? 0.5 : 0.25), this.along(this.blade[1]), this.edge];
  }
  onLanded(m) {
    if (m.name === 'snuff') {
      // and it is dark
      this.snuffed = SIS_OUT;
      const p = G.player.body.flame;
      Snd.play('sistersSnuffer', { p });
      Snd.play('snuff', { p, v: 0.7 });
      FX.dust(p, 9, 0.5, [0.05, 0.05, 0.055]);
      UI.note({ title: 'Your lamp is out', text: 'Strike a flare to light it again.', secs: 5, now: true, valid: () => this.snuffed > 0 && !G.player.dead });
    } else if (m.name === 'hook') {
      this.tow = { t: 0, dur: 0.3, to: 0.95 };
      Snd.play('sistersHook', { p: G.player.pos });
    }
    else if (m.name === 'kick') this.tow = { t: 0, dur: 0.3, to: 2.4 };
    else if (m.name === 'barge') this.tow = { t: 0, dur: 0.25, to: 1.9 };
  }
  // what she does to you besides hurting you: the hook brings you nearer, a boot sends you off, and the snuffer keeps your lamp from burning
  move1(dt) {
    const p = G.player,
      T = this.tow;
    if (T) {
      T.t += dt;
      if (T.t > T.dur || p.dead || p.state === 'roll' || this.dead || this.state !== 'attack') this.tow = null;
      else {
        const a = yawOf(this.pos, p.pos),
          d = dist2(this.pos, p.pos),
          k = (T.to - d) * (1 - exp(-13 * dt));
        if (T.to < 1 ? k < 0 : k > 0) {
          const [x, z] = World.collide(p.pos[0] + sin(a) * k, p.pos[2] + cos(a) * k, p.r, -1e9, 1e9);
          p.pos[0] = x;
          p.pos[2] = z;
        }
      }
    }
    if (this.snuffed > 0) {
      this.snuffed = p.dead || this.dead ? 0 : this.snuffed - dt;
      // it wants to: a spark now and then, and more of them toward the end
      const k = this.snuffed < 1.6 ? 0.25 * sat(drift(G.time * 13) + 0.4) : 0;
      p.lampK = min(p.lampK, 0.03 + k);
      if (random() < dt * 3) FX.dust(p.body.flame, 1, 0.25, [0.045, 0.045, 0.05]);
      if (this.snuffed <= 0 && !p.dead) FX.embers(p.body.flame, 8, 1);
    }
  }
  // ───── the body. How she stands follows from whether she can see
  standing(B, dt) {
    const g = GROUPS,
      D = P_SIS[this.vael ? 'treble' : 'bass'].dark,
      k = (1 - this.sight) * this.mood,
      t = this.sway.t;
    if (k > 0.001) for (let i = 0; i < NCH; i++) B[i] = lerp(B[i], D[i], k);
    const y = (n, i, v) => (B[g[n].o + i] += v);
    if (this.vael) {
      // the pole goes over the ground from side to side, and knocks on it at either end. Her ear goes the other way
      const s = sin(t * 2.3),
        u = clamp(s * 1.35, -1, 1);
      y('sw', 0, 0.5 * u * k);
      y('rh', 0, 0.05 * u * k);
      y('ch', 1, 0.1 * u * k);
      y('hd', 1, -0.2 * u * k);
      const side = u > 0.98 ? 1 : u < -0.98 ? -1 : 0;
      if (k > 0.6 && side && side !== this.felt && this.state === 'fight') Snd.play('sistersTap', { p: this.along(this.blade[1]) });
      if (side) this.felt = side;
      this.tapping = k;
    } else {
      // with the lamp she keeps it swinging, like the clock it came out of. Without, it stands on the ground, and she pulls at the line: is it coming?
      const n = this.sight * this.mood;
      y('rh', 2, 0.05 * sin(t * 4.3) * n);
      y('rh', 0, 0.02 * cos(t * 4.3) * n);
      y('ch', 2, 0.02 * sin(t * 4.3) * n);
      const pull = pow(max(0, sin(t * 0.9)), 12) * (0.6 + 0.4 * sin(t * 9));
      y('lh', 2, -0.1 * pull * k);
      y('ch', 1, 0.08 * pull * k);
    }
  }
  over(P, dt) {
    const g = GROUPS,
      m = this.clip,
      L = this.pair,
      other = this.sister(),
      hits = this.state === 'attack' && m,
      free = this.state === 'fight' || this.state === 'calm' || this.state === 'wary';
    this.rig.dig = hits && m.slam ? 0.07 : hits ? 0.03 : 0.01;
    if (hits) this.blows(m);
    // the pole on the ground: she leans on it, feels with it, goes over it
    if (this.vael) {
      const F = m && m.feed;
      this.slide = damp(this.slide, F ? F(this.ct)[0] : m || this.dead ? 0 : 0.36 * (this.mood - 1), hits ? 45 : m ? 14 : 7, dt);
      this.rig.long = this.blade[1] + this.slide;
      this.rig.butt = 0.74 - this.slide;
      const W = m && m.planted,
        on = W ? this.ct > W[0] && this.ct < W[1] : m ? m.name === 'open' || m.name === 'kneel' : !this.roused || (this.tapping || 0) > 0.5;
      this.propK = damp(this.propK, on ? 1 : 0, on ? (W ? 30 : 12) : 16, dt);
      this.rig.prop = this.propK < 0.01 ? 0 : this.propK;
    }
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
      // both hands would go up, if one had not something in it
      const u = smooth(SIS_PASS - 0.2, SIS_PASS + 0.6, other.watch);
      t = [0.34, lerp(0, 0.5, u), 0.4];
      k = u * (free ? 1 : 0.5);
      if (free) {
        P[g.hd.o] -= 0.3 * u;
        P[g.ch.o] -= 0.14 * u;
      }
    } else if (this.lit) {
      // held up and to the side, out of her own eyes. By night, first of all, up as high as it goes: here we are
      const up = this.roused ? 0 : smooth(0, 0.7, this.watch) * (1 - smooth(2.6, 3.6, this.watch));
      t = [0.44 - 0.1 * up, 0.02 + 0.03 * sin(this.sway.t * 1.3) + 0.56 * up, 0.34 - 0.06 * up];
      k = free ? 0.9 : 0;
      if (free) P[g.hd.o] -= 0.12 * up;
    }
    if (hits && m.round) {
      // the hand stirs, and the iron goes round after it. The rest of her leans the other way
      const a = this.orbit + 0.8,
        n = smooth(m.round[0], m.round[0] + 0.25, this.ct) * (1 - smooth(m.round[1], m.round[1] + 0.1, this.ct)),
        x = sin(a) * n,
        z = cos(a) * n;
      P[g.rh.o] += 0.07 * x;
      P[g.rh.o + 2] += 0.07 * z;
      P[g.sw.o] -= 0.6 * x;
      P[g.sw.o + 1] += 0.2 * z;
      P[g.ch.o] -= 0.06 * z;
      P[g.ch.o + 2] += 0.06 * x;
      P[g.hip.o] -= 0.025 * x;
      P[g.hip.o + 2] -= 0.025 * z;
    }
    this.armK = damp(this.armK, k, 9, dt);
    if (t) this.arm = vdampTo(this.arm, t, 16, dt);
    if (this.armK > 0.01) for (let i = 0; i < 3; i++) P[g.lh.o + i] = lerp(P[g.lh.o + i], this.arm[i], this.armK);
  }
  // what happens in the middle of a blow besides the blow
  blows(m) {
    const W = this.load,
      t = this.ct;
    if (m.slam)
      this.at(m.slam, 'slam', () => {
        const p = W && W.a ? W.b : this.along(1.3),
          y = World.height(p[0], p[2]),
          q = [p[0], max(y, 0) + 0.02, p[2]],
          big = m.ring ? (m.ring.max > 4 ? 1.3 : 0.9) : 0.6;
        FX.splashOrDust(q, big);
        Snd.play(!W ? 'sistersPlant' : big > 1 ? 'sistersToll' : 'sistersThud', { p: q });
        G.shake(big > 1 ? 0.5 : 0.25);
        if (m.ring) this.shock(q, m.ring);
      });
    if (m.name === 'cast') {
      this.at(1.36, 'taut', () => {
        Snd.play('sistersTaut', { p: W.b });
        FX.splashOrDust([W.b[0], max(World.height(W.b[0], W.b[2]), 0) + 0.02, W.b[2]], 0.5);
      });
    }
    if (m.round) {
      // each time it goes by in front. The air is torn for a while before it comes, so the sound begins on the far side of her
      const n = t > m.round[0] && t < m.round[1] ? floor((this.orbit + 3) / TAU) : null;
      if (n !== null && n !== this.turns) Snd.play('sistersRoundSwing', { p: W.b, r: 1 + 0.08 * n });
      this.turns = n;
    }
    if (m.lay)
      this.at(m.lay[1] - 0.005, 'lay', () => {
        W.a0 = W.a.slice(); // it does not bounce
        W.b0 = W.b.slice();
        Snd.play('sistersThud', { p: W.b, v: 0.6 });
        FX.splashOrDust([W.b[0], max(World.height(W.b[0], W.b[2]), 0) + 0.02, W.b[2]], 0.35);
      });
    if (m.planted) this.at(m.planted[0] + 0.04, 'plant', () => Snd.play('sistersPlant', { p: this.along(this.blade[1]) }));
    if (m.name === 'pike') this.at(0.77, 'runs', () => Snd.play('sistersRun', { p: this.held(0) }));
  }
  look() {
    const o = this.sister();
    if (o && this.roused && this.busy) return o.eye();
    if (!this.roused && o) {
      // out to sea, or at whoever has the lamp when it is on its way
      if (o.passing || this.passing || o.state !== 'calm') return o.eye();
      const a = this.home.yaw + 0.3 * this.sway.n(5, 0.2);
      return [this.pos[0] + sin(a) * 9, this.pos[1] + 1.7, this.pos[2] + cos(a) * 9];
    }
    const q = super.look();
    if (!q || this.sight > 0.7 || !this.roused) return q;
    // in the dark she looks where she thinks you are
    const k = 1 - this.sight;
    return [q[0] + 1.6 * k * this.sway.n(6, 0.45), q[1] + 0.4 * k, q[2] + 1.6 * k * this.sway.n(7, 0.4)];
  }
  extras(P, dt) {
    const g = this.rig,
      b = g.bind,
      A = this.curlAx;
    g.P[38] = g.attach(3, b[38]);
    g.R[38] = g.R[3];
    const c = clamp(P[GROUPS.x2.o], -0.7, 0.3);
    g.P[59] = g.attach(9, b[59]);
    g.R[59] = qmul(g.R[9], qaxis(A[0], A[1], A[2], c * 0.75));
    // the jaw drops with the effort of a blow, and with the last breath
    const m = this.clip,
      cry = this.state === 'attack' && m && m.edge !== false ? smooth(this.peak, m.hit[0][0], this.ct) * (1 - smooth(m.hit[0][1], m.hit[0][1] + 0.35, this.ct)) : this.state === 'hit' || this.state === 'open' || this.state === 'spit' ? 0.7 : this.dead ? 0.8 : 0;
    this.jaw = damp(this.jaw || 0, cry, 14, dt);
    g.P[60] = g.attach(5, b[60]);
    g.R[60] = qmul(g.R[5], qaxis(1, 0, 0, this.jaw * 0.4));
    const down = this.dead || this.fall.on || abs(P[GROUPS.body.o]) > 0.9 ? 1 : 0;
    this.slack = damp(this.slack || 0, down, down ? 9 : 5, dt);
    this.cloth.step(dt, G.time, { floor: g.ground(this.pos[0], this.pos[2]), loose: this.slack });
    if (this.load) this.clockwork(dt);
    else {
      g.P[61] = this.held(0);
      g.R[61] = g.R[13];
    }
  }
  // where a move wants the foot of the weight to be at this moment. null: along the handle
  leads(m, out) {
    const t = this.ct,
      T = m.twirl,
      s = sin(this.yaw),
      c = cos(this.yaw),
      e = this.eyeW;
    if (T && t > T[0] && t < T[1]) {
      // round in a circle at her side, faster and faster
      const u = (t - T[0]) / (T[1] - T[0]),
        a = T[2] * D2R * pow(u, 1.45),
        r = out + SWUNG.long;
      return [e[0] + s * sin(a) * r, e[1] - cos(a) * r, e[2] + c * sin(a) * r];
    }
    if (T && t >= T[1] && t < m.hit[0][1]) {
      // and away, over the ground at the height of a heart, sinking
      const y = this.yaw + this.aim.yaw * this.aim.k,
        r = out + SWUNG.long,
        u = smooth(0.4, 3.6, out);
      return [e[0] + sin(y) * r, lerp(e[1], this.pos[1] + 0.62, u), e[2] + cos(y) * r];
    }
    const L = m.lay;
    if (L && t > L[0] && t < L[1]) {
      // back past her knee, low, and down on the ground behind her
      const u = (t - L[0]) / (L[1] - L[0]),
        x = this.pos[0] + c * L[2] + s * L[3],
        z = this.pos[2] - s * L[2] + c * L[3],
        k = smooth(0, 0.85, u),
        h = this.load.b;
      return [lerp(h[0], x, k), max(World.height(x, z) + SWUNG.r, lerp(h[1], World.height(x, z) + SWUNG.r + 0.24 * sin(PI * u), k)), lerp(h[2], z, k)];
    }
    const O = m.round,
      r = out + SWUNG.long;
    if (O && t > O[0] && t < O[1]) {
      // round over her head, and it is behind her at the moment when it has to come down
      const a = this.yaw + this.orbit,
        k = smooth(O[0], O[0] + 0.24, t),
        h = this.held(SWUNG.eye + r);
      return vlerp(h, [e[0] + sin(a) * r * 0.97, e[1] - 0.22 * r, e[2] + cos(a) * r * 0.97], k);
    }
    const A = m.to;
    if (A && t > A[0] && t < A[1]) {
      // down on one spot in front of her
      const d = A[2],
        x = this.pos[0] + s * d,
        z = this.pos[2] + c * d,
        spot = [x, World.height(x, z) + SWUNG.r, z];
      if (!O) return spot;
      // over the top, slowly at first
      const u = min(1, pow((t - A[0]) / (m.slam - A[0]), 1.5)),
        q = lerp(PI + 0.22, -0.45, u);
      return vlerp([e[0] + s * cos(q) * r, e[1] + sin(q) * r, e[2] + c * cos(q) * r], spot, smooth(0.62, 1, u));
    }
    return null;
  }
  // which way from her the weight is while it goes round over her head, in her own frame. It is counted back from the top of the wind-up, however long she draws that out
  get orbit() {
    const W = this.warp,
      T = min(2.2, max(0, this.peak - this.ct) * W.wind + max(0, W.hold - W.held));
    return PI - (12.5 * T - 2 * T * T);
  }
  // the weight first, then every wheel that hangs on it. Each turns its neighbour the other way, as many times faster as it has more teeth
  clockwork(dt) {
    const g = this.rig,
      b = g.bind,
      W = this.load,
      m = this.clip,
      hits = this.state === 'attack' && m && m.hit;
    this.eyeW = this.held(SWUNG.eye);
    const [out, lead] = m && m.chain && !this.dead ? m.chain(this.ct) : [damp(W.out, this.dead ? 0.6 : lerp(0.42, SWUNG.rest, max(this.sight * this.mood, 0)), 4, dt), 0];
    W.press = hits && m.lay && this.ct > m.lay[1] - 0.1 && this.ct < m.hit[0][0] - 0.1 ? 1 : 0;
    W.step(this, dt, this.eyeW, qrot(g.R[13], [0, 0, 1]), lead, out, hits ? this.leads(m, out) : null);
    W.draw(g);
    // iron over stone
    if (W.low && W.speed > 0.35 && dt > 0) {
      Snd.run(this, 'sistersDrag', W.b, min(1.1, 0.2 + W.speed * 0.16), 0.75 + min(0.5, W.speed * 0.06));
      if (random() < dt * W.speed * 9 * FX.q) FX.splashOrDust([W.b[0], max(World.height(W.b[0], W.b[2]), 0) + 0.02, W.b[2]], 0.14 + 0.04 * W.speed);
      if (W.speed > 2.5 && World.height(W.b[0], W.b[2]) > -0.02 && random() < dt * 30 * FX.q) FX.sparks(vmad(W.b, [0, -1, 0], 0.08), 2, [0, 1, 0], [3, 1.6, 0.5], 2);
    }
    const busy = this.dead ? 0 : 1,
      wind = hits && (m.kind === 'heavy' || m.kind === 'slam') && !m.body && this.ct < m.hit[0][1] ? smooth(0.1, 0.9, this.ct / this.peak) : 0,
      loose = this.state === 'open' ? 0.75 : 0; // nothing holds it back: it runs down
    this.whirl = damp(this.whirl, busy * max(0.14, wind, loose, clamp(abs(W.run) / 5)), wind || loose || abs(W.run) > 1 ? 6 : 1.5, dt);
    const rate = clamp(W.run / 0.0605, -16, 16) + busy * 0.13 + loose * 3;
    this.cog += rate * dt;
    this.fast += clamp(rate * 4.8, -26, 26) * dt;
    this.faster += clamp(rate * 18, -38, 38) * dt;
    this.spun += (3 + 40 * this.whirl) * busy * dt;
    // and all of it can be heard: the chain over the barrel, a tooth at a time, the clock that nobody has ever stopped, and the governor when it flies
    if (busy && dt > 0) {
      const p = g.P[61],
        fast = abs(W.run);
      if (fast > 0.7) Snd.run(W, 'sistersRatchet', p, clamp(fast / 5, 0.2, 1), clamp(0.6 + fast * 0.13, 0.6, 1.8));
      if (this.whirl > 0.3) Snd.run(W.links, 'sistersGovernor', p, clamp(this.whirl * 1.1, 0.2, 1), 0.55 + 0.75 * this.whirl);
      Snd.run(W.act, 'sistersClock', p, 1, loose ? 2.2 : 1 + 0.5 * wind);
    }
    const put = (i, par, q) => {
      g.P[i] = g.attach(par, b[i]);
      g.R[i] = qmul(g.R[par], q);
    };
    put(61, 3, qaxis(0, 0, 1, this.cog));
    put(62, 3, qaxis(0, 0, 1, -this.fast));
    put(66, 3, qaxis(0, 0, 1, this.faster));
    put(63, 3, qaxis(0, 1, 0, this.spun));
    const up = 0.95 * smooth(0.08, 0.95, this.whirl) - 0.12;
    put(64, 63, qaxis(0, 0, 1, up));
    put(65, 63, qaxis(0, 0, 1, -up));
  }
  // u metres along the handle, or the pole, itself
  held(u) {
    return this.rig.attach(13, [-SIS_GRIP[0], SIS_GRIP[1], SIS_GRIP[2] + u + this.slide]);
  }
  glow(dt) {
    const m = this.clip,
      hot = this.state === 'attack' && m && (m.kind === 'heavy' || m.kind === 'slam') && this.ct < m.hit[0][0] ? smooth(0.2, 0.9, this.ct / this.peak) : 0,
      dead = this.dead ? 1 - smooth(0.4, 2.2, this.deadT) : 1,
      c = this.K.lens,
      e = (0.05 + this.K.shine * (5 * this.sight + hot * 5 * (0.3 + this.sight))) * dead;
    this.act.em = e + this.burnV * 20;
    this.act.emc = this.open > 0 ? [2, 1.1, 0.5] : vlerp([1, 1, 1], [2.4, 0.9, 0.5], hot);
    if (this.dormant || e < 0.2) return;
    // the beam: a lens throws what the lamp gives it
    const p = this.eye(),
      d = qrot(this.rig.R[5], [0, 0.05, 1]),
      k = this.sight * dead * this.K.shine;
    FX.glows.push({ p, s: 0.24 + 0.12 * hot, c: vmul(c, 1.2 * k) });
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
