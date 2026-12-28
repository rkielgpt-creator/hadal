// ───────────────────────── creature kit, part 5: every other body ─────────────────────────
// Dials: your own named pose numbers, so that a net, a hound or a furnace can have poses and Clips just as people do.
//   const D = new Dials({ low: 1, spine: [3, 'deg'], jaw: [1, 'deg'] });   D.pose({ low: 0.1, spine: [10, 0, 0] })   D.clip('bite', 1.2, base, keys, facts)
class Dials {
  constructor(spec) {
    this.G = {};
    this.n = 0;
    for (const k in spec) {
      const [c, u] = [].concat(spec[k]);
      this.G[k] = { o: this.n, k: c, ang: u === 'deg' ? 1 : 0 };
      this.n += c;
    }
  }
  pose(o) {
    const a = new Float32Array(this.n);
    for (const k in o) {
      const g = this.G[k];
      if (!g) throw 'no dial ' + k;
      [].concat(o[k]).forEach((v, i) => (a[g.o + i] = v * (g.ang ? D2R : 1)));
    }
    return a;
  }
  clip(name, dur, base, keys, o = {}) {
    return new Clip(name, dur, base, keys, { ...o, dials: this });
  }
  // where a dial lives in the pose array
  at(k, i = 0) {
    return this.G[k].o + i;
  }
}

// Beast: a Creature with a skeleton and dials of its own. You write shape(P, dt): turn the finished pose P into bones.
class Beast extends Creature {
  // o, besides what Creature takes: mesh, bones, dials, stance (pose on guard), ease (at rest), feet (options for Feet, or none),
  // loose {dial: [stiffness, damping]} for follow-through (default 26, .6), turns [dial] whole turns of which do not count once a move is over, scale
  constructor(assets, row, o) {
    super(assets, row, o);
    this.D = o.dials;
    const n = this.D.n;
    this.guard = o.stance || new Float32Array(n);
    this.ease = o.ease || this.guard;
    this.mood = 0;
    this.weary = 0;
    this.P = new Float32Array(n);
    this.B = new Float32Array(n);
    this.blend = new Blender(n, (o.turns || []).map(k => this.D.G[k].o)); // turns: dials that may go round and round
    this.lag = new Springs(n, 26, 0.6);
    this.add = new Springs(n, 15, 0.4); // kick dials of your own in `shove`
    for (const k in o.loose || {}) {
      const g = this.D.G[k];
      this.lag.tune(g.o, g.o + g.k, ...o.loose[k]);
    }
    this.sk = new Skel(assets[o.bones]);
    this.steps = o.feet ? new Feet({ onStep: (i, f, k) => this.step(i, f, k), ...o.feet }) : null;
    this.first = true;
  }
  stand() {
    if (!this.sk) return;
    if (this.steps) this.steps.fresh = true;
    this.blend.fresh = true;
    this.first = true;
  }
  step(i, f, k) {
    const wet = f.p[1] < -0.01;
    if (wet) FX.splash([f.p[0], 0, f.p[2]], 0.16 + 0.12 * k, 2 + ((3 * k) | 0));
    Snd.play(wet ? 'stepWet' : 'step', { p: f.p, v: 0.25 * k, r: rnd(0.8, 1.05) });
  }
  // read a dial of the finished pose
  p(k, i = 0) {
    return this.P[this.D.G[k].o + i];
  }
  shove(h, f) {
    super.shove(h, f);
    if (h.p) this.sk.shove(h.p, h.dir, min(2.4, f) / this.mass);
  }
  shape(P, dt) {}
  // how fast its feet are to think it goes, x and z. What a move covers by itself is not in it, unless your creature says so (hound.js)
  pace() {
    return [this.v[0] + this.push[0] * 0.8, this.v[1] + this.push[1] * 0.8];
  }
  // where each foot should be while a move plays, in body space, or null to let Feet decide: [[x, y, z, yaw, pitch], …]
  footing(m) {
    return null;
  }
  // and in the air (a jump down, or the floor has gone): drawn up under it, every other one higher
  tucked() {
    return (this.tuck_ = this.steps.o.homes.map((h, i) => [h[0] * 0.8, 0.2 + 0.16 * (i % 2), h[1] * 0.75, 0, 0.5]));
  }
  pose(dt) {
    this.dt = dt;
    const P = this.P,
      B = this.B,
      n = this.D.n,
      m = this.clip;
    this.mood = damp(this.mood, (this.roused || this.prey) && !this.dead ? 1 : 0, 3.2, dt);
    this.weary = damp(this.weary, max(sat(1 - this.mind.breath / 45) * 0.8, sat(0.4 - this.hp / this.maxHp) * 1.6), 1.2, dt);
    for (let i = 0; i < n; i++) B[i] = lerp(this.ease[i], this.guard[i], this.mood);
    if (this.standing) this.standing(B, dt);
    if (m && m.tr.length) m.eval(this.ct, P);
    else P.set(B);
    if (this.over) this.over(P, dt);
    this.blend.apply(P, dt);
    this.lag.t.set(P);
    for (const i of this.blend.turns) this.lag.x[i] -= TAU * Math.round((this.lag.x[i] - P[i]) / TAU);
    if (this.first) {
      this.first = false;
      this.lag.still();
    }
    this.lag.step(dt);
    P.set(this.lag.x);
    this.add.step(dt);
    for (let i = 0; i < n; i++) P[i] += this.add.x[i];
    if (this.steps)
      this.steps.update(
        dt,
        this.pos,
        this.yaw,
        ...this.pace(),
        this.w,
        (x, z) => World.sole(x, z),
        this.airs ? this.tucked() : m ? this.footing(m) : null,
      );
    this.sk.settle(dt);
    this.shape(P, dt);
    this.sk.upload(this.row);
  }
}
