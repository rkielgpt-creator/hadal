// ───────────────────────── things of the story that simply stand about ─────────────────────────
// Things.lay('sty_sleeperA', [[x, y, z, yaw, size], …], { lod, far }) puts copies of a model into the picture, drawn all at once like any scenery, once its pack is there.
// They go with the region, or when what comes back is called.
const ROPE_D = [0, 0, 0], ROPE_Q = [0, 0, 0, 1], ROPE_Z = [0, 0, 1], ROPE_AT = [0, 0, 0]; // what the rope is worked out in
const Things = {
  PACK: { packs: ['env_story'] }, // for tools/build.py, which reads what a release has to carry
  lay(mesh, places, o = {}) {
    const run = World.run, region = G.region;
    let off = false, own = null;
    const gone = () => {
      off = true;
      if (!own) return;
      R.statics = R.statics.filter(s => s !== own);
      World.statics = World.statics.filter(s => s !== own);
      if (World.painted) World.painted = World.painted.filter(s => s !== own);
      own.free();
      own = null;
    };
    Assets.load('env_story').then(() => {
      const m = Assets.all[mesh];
      if (off || !m || G.region !== region || (World.run !== run && o.ground)) return;
      const d = new Float32Array(places.length * 16), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      places.forEach(([x, y, z, yaw = 0, s = 1, tip = 0], i) => {
        const M = m4trs([x, y, z], tip ? qmul(qaxis(0, 1, 0, yaw), qaxis(1, 0, 0, tip)) : qaxis(0, 1, 0, yaw), s);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) d[i * 16 + r * 4 + c] = M[c * 4 + r];
        d[i * 16 + 12] = 1;
        d[i * 16 + 13] = hash1(x * 7.3 + z);
        d[i * 16 + 14] = 1;
        const r = 1.1 * s * max(m.hi[0] - m.lo[0], m.hi[2] - m.lo[2]);
        [x - r, y - 0.2, z - r].forEach((v, k) => (lo[k] = min(lo[k], v)));
        [x + r, y + m.hi[1] * s, z + r].forEach((v, k) => (hi[k] = max(hi[k], v)));
      });
      const I = m.instanced(d);
      own = { name: mesh, kind: 'inst', mesh: m, vao: I.vao, vao2: I.vao2, free: I.free, n: I.n, c: vlerp(lo, hi, 0.5), rad: vdist(lo, hi) / 2, lod: 7, far: 60, shadow: false, noRefl: true, em: 1, ...o };
      R.statics.push(own);
      if (R.statics !== World.statics) World.statics.push(own);
      if (World.painted && World.painted !== World.statics) World.painted.push(own);
    });
    return gone;
  },
};
// ───── a rope that can be moved: the one round his waist, and what is at the other end of it. set([[x, y, z], …]) lays it along these points, evenly and without corners.
// pulse(k, s) is a pull that runs along it from the far end to the first point in s seconds. It is drawn as long as nobody has called free()
class Tether {
  constructor() {
    this.n = 96;
    this.row = R.takeRow();
    this.act = { mesh: null, skin: 1, row: this.row, em: 0.02, rim: 0.12, noRefl: true };
    this.P = Array.from({ length: this.n }, () => [0, 0, 0]);
    this.way = null;
    this.pulses = [];
    this.floor = true;
    if (this.row < 0) return;
    Assets.load('env_story');
    this.off = Bus.on('frame', t => this.step(t.raw));
    Tether.all.add(this);
  }
  set(points) {
    this.way = points;
    return this;
  }
  pulse(k = 1, s = 0.45) {
    this.pulses.push({ k, s, t: 0 });
  }
  step(raw) {
    const W = this.way, { P, n } = this;
    if (!W || W.length < 2) return;
    // how long it is up to each point given
    const L = [0];
    for (let i = 1; i < W.length; i++) L.push(L[i - 1] + vdist(W[i], W[i - 1]));
    const all = L[L.length - 1];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const s = (i / (n - 1)) * all;
      while (j < W.length - 2 && L[j + 1] < s) j++;
      const u = sat((s - L[j]) / (L[j + 1] - L[j] || 1)), a = W[max(0, j - 1)], b = W[j], c = W[j + 1], d = W[min(W.length - 1, j + 2)], u2 = u * u, u3 = u2 * u, p = P[i];
      for (let k = 0; k < 3; k++) p[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3);
    }
    for (const q of this.pulses) {
      q.t += raw / q.s;
      // it lifts off the ground and is flung aside where the pull is passing
      for (let i = 1; i < n - 1; i++) {
        const u = 1 - i / (n - 1), g = exp(-(((u - q.t * 1.25 + 0.1) / 0.075) ** 2)) * q.k, a = P[max(0, i - 1)], b = P[i + 1], l = hypot(b[0] - a[0], b[2] - a[2]) || 1;
        P[i][1] += 0.19 * g;
        P[i][0] += ((b[2] - a[2]) / l) * 0.1 * g * sin(i * 0.9);
        P[i][2] -= ((b[0] - a[0]) / l) * 0.1 * g * sin(i * 0.9);
      }
    }
    this.pulses = this.pulses.filter(q => q.t < 1.1);
    if (this.floor) for (const p of P) p[1] = max(p[1], World.height(p[0], p[2], p[1] + 0.4) + 0.018);
    const m = (this.act.mesh = Assets.all.sty_line);
    if (!m) return;
    for (let i = 0; i < n; i++) {
      vnormTo(ROPE_D, vsubTo(ROPE_D, P[min(i + 1, n - 1)], P[max(i - 1, 0)]));
      ROPE_AT[2] = i / (n - 1);
      R.setBone(this.row, i, qfromToTo(ROPE_Q, ROPE_Z, ROPE_D), P[i], ROPE_AT);
    }
    R.actors.push(this.act);
  }
  free() {
    if (this.gone) return;
    this.gone = true;
    Tether.all.delete(this);
    if (this.off) this.off();
    if (this.row >= 0) R.freeRow(this.row);
  }
}
// ───── his own. Until the Bight it trails behind him along the ground into the dark, and whoever turns round sees where he has walked. It is dragged, link after link,
// by the one before; what lies farther off than anybody can see is not there. After that there is only an end of it at his belt (HeroBody.end)
const Rope = {
  LINKS: 60,
  STEP: 0.42,
  t: null,
  own: null, // a scene has laid it itself
  P: [],
  shown: () => G.mode !== 'load' && G.mode !== 'away' && G.region && !Story.F.cut && !(Regions.defs[G.region] || {}).norope && Opt.get('rope') !== false,
  belt() {
    const g = G.player.rig;
    return g.attach(1, [0.13, 0.99, -0.13]);
  },
  // it starts afresh behind him: he has just been set down somewhere
  fresh() {
    const p = G.player, y = p.yaw + PI, P = (this.P = []);
    for (let i = 0; i < this.LINKS; i++) {
      const d = 0.35 + i * this.STEP, a = y + 0.55 * sin(i * 0.23) + 0.3 * sin(i * 0.61 + 1), q = i ? P[i - 1] : [p.pos[0] - sin(y) * -0.3, 0, p.pos[2] - cos(y) * -0.3];
      const n = i ? [q[0] + sin(a) * this.STEP, 0, q[2] + cos(a) * this.STEP] : q;
      n[1] = World.height(n[0], n[2], (i ? P[i - 1][1] : p.pos[1]) + 0.6);
      P.push(n);
      void d;
    }
    this.at = p.pos.slice();
  },
  // points along the ground, from him outwards; null gives it back to his feet
  lay(points) {
    this.own = points;
  },
  pull(k, s) {
    if (this.t) this.t.pulse(k, s);
  },
  step() {
    if (!this.shown()) {
      if (this.t) this.t.free();
      this.t = null;
      this.P = [];
      return;
    }
    if (!Assets.want(Things.PACK.packs)) return;
    const p = G.player;
    if (!this.t || this.t.gone) this.t = new Tether();
    if (!this.P.length || vdist(this.at, p.pos) > 3) this.fresh();
    const b = this.belt(), P = this.P, S = this.STEP;
    this.at = p.pos.slice();
    if (this.own) return void this.t.set([b, [lerp(b[0], this.own[0][0], 0.55), this.own[0][1] + 0.16, lerp(b[2], this.own[0][2], 0.55)], ...this.own]);
    // the first link hangs from his belt to the ground close behind him
    const q = P[0], dx = q[0] - b[0], dz = q[2] - b[2], l = hypot(dx, dz), most = max(0.3, 0.75 - 0.4 * (b[1] - p.pos[1]));
    if (l > most) (q[0] = b[0] + (dx / l) * most), (q[2] = b[2] + (dz / l) * most);
    q[1] = World.height(q[0], q[2], p.pos[1] + 0.5);
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], c = P[i], x = c[0] - a[0], y = c[1] - a[1], z = c[2] - a[2], d = hyp(x, y, z);
      if (d <= S * 1.001) break; // slack: the rest has not felt anything yet
      c[0] = a[0] + (x / d) * S;
      c[1] = a[1] + (y / d) * S;
      c[2] = a[2] + (z / d) * S;
      const g = World.height(c[0], c[2], c[1] + 0.35);
      c[1] = c[1] < g ? g : max(g, c[1] - 0.12);
    }
    this.t.set([b, [lerp(b[0], q[0], 0.6), lerp(b[1], q[1], 0.72), lerp(b[2], q[2], 0.6)], ...P]);
  },
};
Bus.on('frame', () => Rope.step(), -1);
Tether.all = new Set();
Bus.on('restart', () => [...Tether.all].forEach(t => t.free()));
const hash1 = v => { const q = sin(v * 12.9898) * 43758.5453; return q - floor(q); };
