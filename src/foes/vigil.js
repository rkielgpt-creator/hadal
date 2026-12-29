// ───────────────────────── the Vigil ─────────────────────────
// On the night of the dead every house set a light on the water, in a shell or the lid of a tin, for whoever had not come back. Somebody always stayed to watch until the last
// of them had gone out. The year the sea went up nobody did. A light that nobody watches goes looking.
//   a hundred and sixty-seven stubs of tallow that go about together, over ledges and down walls like water, and stand up as whatever they have need of
//   what is struck goes out, and is lit again by those beside it
//   the one in the middle, in a jar, has never gone out. It burns another colour. It was lit for a diver. Put that one out
const VIG_N = 168,
  VIG = new Dials({
    up: 1, // how far it has stood up
    go: 1, // and how far it has come down again, or closed
    wide: 1,
    low: 1, // 1: the flames are small
  }),
  VIG_0 = { up: 0, go: 0, wide: 1, low: 0 },
  VIG_ON = VIG.pose(VIG_0),
  VIG_MOVES = {},
  // three numbers of its own for each of them, the way it lies in a round heap (S: how far out, A: which way)
  VIG_S = Float32Array.from({ length: VIG_N }, (_, i) => sqrt(i / VIG_N)),
  VIG_A = Float32Array.from({ length: VIG_N }, (_, i) => i * 2.39996),
  VIG_H = [1, 2, 3].map(k => Float32Array.from({ length: VIG_N }, (_, i) => 0.5 + 0.5 * n1(i * 7.31 + k * 91.7)));
{
  const K = (n, d, keys, o) => (VIG_MOVES[n] = VIG.clip(n, d, VIG_ON, keys, o)), quiet = { edge: false, swing: false, hold: 0, trail: false };
  // They have been going round. They stop. They all come together, and stand up as somebody, to see who it is
  K('notice', 2.3, [[0, VIG_0], [0.35, { low: 0.8 }], [0.7, { low: 0.5, up: 0.05 }], [1.5, { up: 1, low: 0 }], [1.95, { up: 1 }], [2.3, VIG_0]], { form: 'figure' });
  K('emerge', 1.7, [[0, { low: 0 }], [1.7, VIG_0]], { form: 'noose', lights: true });
  K('hit', 0.5, [[0, VIG_0], [0.1, { low: 0.7 }], [0.5, VIG_0]], { form: 'scatter' });
  // it gathers itself up as high as he is, leans, and comes down
  K('wave', 2.1, [[0, VIG_0], [0.75, { up: 0.92 }], [0.98, { up: 1.05, go: -0.12 }], [1.2, { up: 1, go: 0.5 }], [1.36, { up: 1, go: 1 }], [1.7, { up: 0.6, go: 1 }], [2.1, VIG_0]], {
    form: 'wave', root: [[0, 0], [0.9, -0.3], [1.36, 1.0]], reach: 1.9, hit: [[1.12, 1.38]], dmg: 15, kind: 'heavy', peak: 0.98, slam: 1.34, hold: 0.4, wax: 2.2, swing: 'vigilCrest', met: 'metFist',
    use: { near: 0.8, far: 3.7, arc: 0.55, w: 1.2, cost: 22, cool: 4, tags: ['opener', 'punish', 'patient'] }, next: { rush: 0.5, hand: 0.4 }, link: 1.75 });
  // a hand, out of all of them
  K('hand', 1.9, [[0, VIG_0], [0.62, { up: 0.95 }], [0.88, { up: 1.04, go: -0.16 }], [1.02, { up: 1, go: 0.6 }], [1.12, { up: 1, go: 1 }], [1.5, { up: 1, go: 1 }], [1.9, VIG_0]], {
    form: 'hand', root: [[0, 0], [0.86, -0.1], [1.12, 0.9]], reach: 1.6, hit: [[0.97, 1.14]], dmg: 12, kind: 'light', peak: 0.88, slam: 1.12, wax: 1.6, swing: 'vigilCrest', met: 'metFist',
    use: { near: 0.3, far: 2.7, arc: 0.45, w: 0.8, cost: 20, cool: 5, tags: ['answer', 'punish'] }, next: { hand: 0.35, spout: 0.4 }, link: 1.45 });
  // through him, and out at the other side
  K('rush', 1.55, [[0, VIG_0], [0.45, { up: 1, low: 0.3 }], [1.2, { up: 1 }], [1.55, VIG_0]], {
    form: 'spear', root: [[0, 0], [0.42, -0.7], [0.55, 0], [1.05, 5.6], [1.3, 7]], reach: 0.6, least: 0.5, most: 1.4, stop: -9, hit: [[0.56, 1.1]], dmg: 13, peak: 0.44, release: 0.52, wax: 1, swing: 'vigilRush', met: 'metFist',
    use: { near: 2, far: 7.5, arc: 0.5, w: 1.1, cost: 16, cool: 4, tags: ['chase', 'opener'] }, next: { wave: 0.6, noose: 0.3 }, link: 1.35 });
  // round him, and in
  K('noose', 3.1, [[0, VIG_0], [0.9, { up: 1, go: 0 }], [1.5, { up: 1, go: 0.12 }], [2.35, { up: 1, go: 1 }], [2.6, { up: 1, go: 1 }], [3.1, VIG_0]], {
    ...quiet, form: 'noose', hit: [[2.2, 2.45]], dmg: 14, closes: true, peak: 0.9, release: 0.1, track: 0.3, wax: 3,
    use: { near: 1, far: 6, arc: 3.2, w: 0.9, cost: 24, cool: 13, tags: ['patient', 'opener'] } });
  // burning tallow, thrown, and what it is thrown in
  K('spout', 2.0, [[0, VIG_0], [0.5, { up: 0.6 }], [0.7, { up: 0.75 }], [1.5, { up: 0.55 }], [2.0, VIG_0]], {
    ...quiet, form: 'hill', hit: [[1.45, 1.46]], dmg: 6, spits: [0.72, 1.02, 1.32], peak: 0.66, release: 1.2, track: 1.4,
    use: { near: 3, far: 11, arc: 0.7, w: 0.9, cost: 18, cool: 7, tags: ['patient', 'chase'] } });
  // Arms, and somebody to go in them
  K('figure', 3.6, [[0, VIG_0], [0.8, { up: 1 }], [2.2, { up: 1 }], [2.5, { up: 1, go: -0.1 }], [2.78, { up: 1, go: 1 }], [3.1, { up: 1, go: 1 }], [3.6, VIG_0]], {
    form: 'figure', root: [[0, 0], [0.9, 0.2], [2.5, 2.6], [2.8, 3.3]], reach: 0.85, least: 0.2, most: 1.3, stop: 0.25, hit: [[2.62, 2.84]], dmg: 5, hug: true, parry: true, peak: 2.4, release: 2.55, track: 1.2, hold: 0.3, swing: false,
    use: { near: 0.6, far: 5, arc: 0.6, w: 0.8, cost: 24, cool: 14, tags: ['patient', 'opener'] } });
  K('embrace', 2.3, [[0, { up: 1, go: 1 }], [2.0, { up: 1, go: 1 }], [2.3, { up: 0.7, go: 0.4 }]], { ...quiet, form: 'figure', hit: [[2.2, 2.21]], dmg: 0, track: 0, peak: 0.05, release: 0.1 });
  // they go out, all but one, and that one hides. When they burn again they are somewhere else
  K('snuff', 1.9, [[0, VIG_0], [0.3, { low: 1 }], [1.5, { low: 1 }], [1.9, VIG_0]], {
    ...quiet, form: 'flood', hit: [[1.6, 1.61]], dmg: 0, dark: [0.3, 1.5], peak: 0.2, release: 0.25, track: 0,
    use: { near: 0, far: 9, arc: 3.2, w: 0.7, cost: 10, cool: 12, tags: ['escape', 'patient'], score: m => (m.f.hp < m.f.maxHp * 0.7 ? 1.7 : 0.7) }, next: { wave: 1.4, hand: 1, noose: 0.6 }, link: 1.62 });
  K('open', 3.2, [[0, VIG_0], [0.2, { low: 1 }], [2.6, { low: 0.85 }], [3.2, VIG_0]], { form: 'scatter' });
  K('spit', 1.6, [[0, { low: 0.9 }], [1.6, { low: 0.9 }]], { form: 'scatter' });
  K('die', 3.4, [[0, VIG_0], [0.4, { up: 0.5 }], [1.4, { up: 0 }], [3.4, { up: 0 }]], { form: 'watch', dead: true });
}
// where light i belongs, in the creature's own space: [to its left, up from the ground, ahead]. k: how far up, g: how far gone, t: time
const VIG_FORMS = {
  // on their way
  flood(i, o, k, g, t) {
    const r = VIG_S[i], a = VIG_A[i], z = sin(a) * r * 1.75;
    o[0] = cos(a) * r * (1.05 - 0.16 * z);
    o[1] = 0.17 * (1 - r) * (1 - r) + 0.025 * sin(t * 5 - z * 4 + VIG_H[0][i] * 2);
    o[2] = z;
  },
  // nobody is there: two by two, slowly, round the one in the jar
  ring(i, o, k, g, t) {
    if (!i) return void (o[0] = o[1] = o[2] = 0);
    const s = (i - 1) >> 1, lane = (i - 1) & 1, a = (s / 84) * TAU + t * 0.1, R_ = 2.35 + lane * 0.3 + 0.14 * sin(a * 3 + t * 0.05);
    o[0] = cos(a) * R_;
    o[1] = 0;
    o[2] = -sin(a) * R_;
  },
  // a sheet of them, ten high and seventeen across
  wave(i, o, k, g, t) {
    const c = i ? i % 17 : 8, r = i ? (i / 17) | 0 : 6, q = (c + (r & 1 ? 0.25 : -0.25) + 0.7 * (VIG_H[2][i] - 0.5)) / 8 - 1, v = max(0, r + 0.9 * VIG_H[0][i] - 0.2) / 9.6, H = 1.95 * k * v * (1 - 0.32 * q * q), z = -0.3 * k * (1 - v) + 0.4 * k * v * v * v + 0.06 * sin(t * 4 + q * 3), f = max(0, g) * 1.62 + min(0, g) * 1.2, s = sin(f), co = cos(f);
    o[0] = q * 1.42 * (1 + 0.12 * max(0, g));
    o[1] = max(0, H * co - z * s) + 0.02;
    o[2] = z * co + H * s + max(0, g) * 1.0;
  },
  hand(i, o, k, g) {
    let x = 0, y = 0.98, z = 0.1;
    if (i > 0 && i < 56) {
      const j = i - 1;
      x = ((j % 7) / 6 - 0.5) * 0.7;
      y = 0.78 + (((j / 7) | 0) / 7) * 0.68;
      z = 0.05 * cos(x * 4);
    } else if (i >= 56 && i < 156) {
      const f = ((i - 56) / 20) | 0, q = ((i - 56) % 20) / 19, L = [0.62, 0.82, 0.93, 0.86, 0.66][f], a = (f - 2) * 0.15 - (f === 0 ? 0.62 : 0), side = ((i & 1) - 0.5) * 0.09;
      x = (f - 2) * 0.17 - (f === 0 ? 0.06 : 0) + sin(a) * q * L + cos(a) * side;
      y = (f === 0 ? 0.95 : 1.44) + cos(a) * q * L;
      z = 0.34 * q * q * (1 - 0.5 * max(0, g));
    } else if (i) {
      const a = VIG_A[i];
      x = cos(a) * 0.17;
      y = VIG_H[1][i] * 0.78;
      z = sin(a) * 0.13;
    }
    y *= k;
    const f = max(0, g) * 1.5 + min(0, g) * 1.1, s = sin(f), c = cos(f);
    o[0] = x;
    o[1] = max(0, y * c - z * s) + 0.02;
    o[2] = z * c + y * s;
  },
  // somebody in a long dress. Everybody who ever waited on a shore looks like that from behind
  figure(i, o, k, g, t) {
    let x = 0, y = 1.36, z = 0.12;
    if (i > 0 && i < 76) {
      const q = i / 75, a = VIG_A[i] + t * 0.12, r = lerp(0.56, 0.19, pow(q, 0.75));
      x = cos(a) * r;
      y = q * 1.14;
      z = sin(a) * r * 0.9;
    } else if (i >= 76 && i < 112) {
      const q = (i - 76) / 35, a = VIG_A[i], w = sin(q * PI);
      x = cos(a) * (0.17 + 0.09 * w);
      y = 1.14 + q * 0.47;
      z = sin(a) * (0.11 + 0.05 * w);
    } else if (i >= 112 && i < 132) {
      const q = (i - 112) / 19, a = VIG_A[i], r = sqrt(max(0, 1 - (2 * q - 1) * (2 * q - 1))) * 0.135;
      x = cos(a) * r;
      y = 1.72 + q * 0.28;
      z = sin(a) * r + 0.03 + 0.05 * k;
    } else if (i >= 132) {
      const L = i & 1 ? 1 : -1, q = ((i - 132) >> 1) / 17, e = clamp(g, -0.2, 1), hx = lerp(0.66, 0.1, e), hy = lerp(1.42, 1.28, e), hz = lerp(0.52, 0.62, e), b = sin(q * PI) * 0.16;
      x = L * (lerp(0.24, hx, q) + b * (0.4 + 0.6 * max(0, e)));
      y = lerp(1.56, hy, q) - b * 0.8;
      z = lerp(0, hz, q);
    }
    const lean = 0.1 * k + 0.16 * max(0, g), sw = 0.035 * sin(t * 0.9);
    o[0] = x + sw * y;
    o[1] = y * k;
    o[2] = z + y * y * 0.4 * lean;
  },
  spear(i, o, k, g, t) {
    const u = i ? i / VIG_N : 0.86;
    o[0] = (VIG_H[0][i] - 0.5) * lerp(1.1, 0.62, k) * (0.35 + u);
    o[1] = 0.22 * k * (1 - u) * VIG_H[1][i] * 2 + 0.03 * sin(t * 14 + u * 20);
    o[2] = lerp(0.8, 1.9, k) - 3.5 * u * lerp(0.5, 1, k);
  },
  hill(i, o, k, g, t) {
    const r = VIG_S[i], a = VIG_A[i];
    o[0] = cos(a) * r * 0.95;
    o[1] = 1.25 * k * exp(-r * r * 5.5) * (1 + 0.05 * sin(t * 9));
    o[2] = sin(a) * r * 0.95;
  },
  // (this one lies round a place in the world, and not round itself: see slot())
  noose(i, o, k, g, t) {
    const row = i % 3, u = i / VIG_N, a = 0.42 + u * (TAU - 0.84) + 0.05 * sin(t + i), r = lerp(2.75, 0.5, max(0, g)) + row * 0.17;
    o[0] = sin(a) * r;
    o[1] = 0.34 * max(0, g) * (2 - row) * VIG_H[1][i];
    o[2] = cos(a) * r;
    if (!i) (o[0] = 0), (o[1] = 0.02), (o[2] = -lerp(3.1, 1.25, max(0, g)));
  },
  // they start back from the one in the middle, or are driven from it, and there it stands
  scatter(i, o) {
    const a = VIG_A[i], r = i ? 1.35 + 1.1 * VIG_H[0][i] : 0;
    o[0] = cos(a) * r;
    o[1] = 0;
    o[2] = sin(a) * r;
  },
  // and at the end they stand round it, all of them, close, and watch
  watch(i, o) {
    const r = i ? 0.3 + VIG_S[i] * 1.25 : 0, a = VIG_A[i];
    o[0] = cos(a) * r;
    o[1] = 0;
    o[2] = sin(a) * r;
  },
};

class Vigil extends Creature {
  constructor(assets, row, o) {
    super(assets, row, {
      kind: 'vigil',
      hp: 96,
      stanceMax: 62,
      slow: 1.4,
      mass: 1.2,
      flinch: 24,
      r: 0,
      ripR: 1.3,
      heft: 1,
      coup: { by: 'ripoD', far: 1.1, near: 0.3, eye: 3 },
      stagger: 3.2,
      noticeT: 2.3,
      flail: false,
      speed: { walk: 2.3, run: 4.7, side: 2.4, back: 2.2, accel: 14, turn: 4 },
      mind: { near: 1.7, ring: 3.4, eyes: { range: 10, wide: 3.2, dark: 0.35 }, temper: { bold: 0.6, patient: 0.5, cunning: 0.4, fear: 0.3, tempo: 1 }, leash: 26 },
      ...o,
      mesh: 'vigil',
      moves: VIG_MOVES,
    });
    const n = VIG_N, s = this.seed;
    Object.assign(this.act, { two: true, rim: 0.05, noShadow: true, noRefl: true, numb: 1 });
    this.rest = assets.vigilRig;
    this.P = new Float32Array(VIG.n);
    this.sk = { P: Array.from({ length: 24 }, () => [0, 0, 0]) }; // two dozen of them stand for all, for whoever asks where its limbs are
    this.px = new Float32Array(n);
    this.py = new Float32Array(n);
    this.pz = new Float32Array(n);
    this.vy = new Float32Array(n);
    this.gy = new Float32Array(n); // the ground under each
    this.ya = new Float32Array(n); // which way it goes
    this.lit = new Float32Array(n).fill(1);
    this.want1 = new Uint8Array(n).fill(1); // 1: it burns, or means to
    this.out = new Float32Array(n); // seconds before it can be lit again
    this.kx = new Float32Array(n); // knocked away
    this.kz = new Float32Array(n);
    this.kt = new Float32Array(n);
    this.own = Float32Array.from({ length: n }, (_, i) => 0.5 + 0.5 * n1(i * 3.77 + s * 1.9));
    this.fresh = true;
    this.ire = 0; // from candle light to red
    this.held_ = 0;
    this.pours = true; // no fall does it any harm
    this.flown = []; // those thrown, on their way
    this.count = n;
    this.lies = 4.4;
    this.waxT = 0;
    this.near_ = 0;
    this.beat = (s * 60) | 0;
    this.y0 = this.pos[1];
    // some of them have gone out long ago, and are only a lot of old shells on the ground. Until somebody comes with a light
    if (this.sleep === undefined && s % 1 < 0.38) this.sleep = true;
    this.lull();
  }
  lull() {
    this.dormant = !!this.sleep;
    this.trig = 2.6;
    this.state = this.dormant ? 'idle' : 'calm';
    if (this.dormant) this.want1.fill(0), this.lit.fill(0);
    else this.want1.fill(1), this.lit.fill(1);
  }
  reset() {
    this.clean();
    super.reset();
    this.out.fill(0);
    this.kt.fill(0);
    this.flown.length = 0;
    this.lull();
    this.fresh = true;
  }
  dispose() {
    this.clean();
    super.dispose();
  }
  clean() {
    this.free();
    if (G.player.mired && G.player.mired.by === this) G.player.mired = null;
    this.waxT = 0;
  }
  free() {
    if (!this.holds) return;
    this.holds = false;
    if (G.player.held) G.player.release();
  }
  p(k) {
    return this.P[VIG.at(k)];
  }
  // ───── the whole of it
  update(dt) {
    if (this.dormant) {
      if (off3(this.pos, G.player.pos) < Dark.wakes(this.trig) && !G.cut && !G.player.dead) this.wake();
      if (this.dormant) {
        this.act.hide = false;
        this.pose(dt);
        this.finish(dt);
        return;
      }
    }
    super.update(dt);
  }
  rouse(sudden) {
    if (this.dormant || this.state === 'idle') return void this.wake(true);
    super.rouse(sudden);
  }
  wake(sure) {
    super.wake(sure);
    this.where = G.player.pos.slice();
    Snd.play('vigilWake', { p: this.pos });
  }
  // over a ledge it goes, and up a wall it goes. Only black water stops it
  go2(mx, mz, dt) {
    const p = this.pos;
    let x = p[0] + mx, z = p[2] + mz;
    const wish = hyp(mx, mz), q = G.player.pos[1];
    for (const s of World.blockers(x, z, 0.3)) {
      const dx = x - s[0], dz = z - s[1], m = s[2] + 0.25, d = hyp(dx, dz);
      if (d < m && d > 1e-4 && !(s.lo !== undefined && (p[1] >= s.top - 0.2 || p[1] + 1 <= s.lo))) (x = s[0] + (dx / d) * m), (z = s[1] + (dz / d) * m);
    }
    const near = hyp(x - G.player.pos[0], z - G.player.pos[2]) < 5, ref = near ? max(p[1], q) : p[1] + 0.3, land = World.land(x, z), h = World.height(x, z, ref);
    if (h <= land + 0.02 && World.gulf(x, z, land)) {
      this.stuck += dt;
      return;
    }
    // up a wall it goes more slowly than along
    const up = h - p[1], k = up > 0.5 ? 0.22 : 1;
    p[0] = lerp(p[0], x, k);
    p[2] = lerp(p[2], z, k);
    p[1] += clamp(h - p[1], -9 * dt, 3.4 * dt);
    const got = hyp(p[0] + 0 - x, p[2] - z);
    this.stuck = wish > 0.4 * dt && got > wish * 0.9 ? this.stuck + dt : max(0, this.stuck - dt);
  }
  comesDown() {
    return false;
  }
  fight(dt) {
    // it does not need stairs
    if (G.player.dead || G.cut) return super.fight(dt);
    const n = Perf.off.minds ? null : this.mind.think(dt);
    if (n) this.perform(n);
    else if (this.mind.gone > 5) {
      this.roused = false;
      this.mind.reset();
      this.set('calm');
    }
  }
  calm(dt) {
    this.want.x = this.want.z = this.want.turn = 0;
    const h = this.home;
    if (dist2(this.pos, [h.x, 0, h.z]) > 0.6) {
      const a = atan2(h.x - this.pos[0], h.z - this.pos[2]);
      this.want.x = sin(a) * 0.8;
      this.want.z = cos(a) * 0.8;
    }
  }
  get form() {
    const c = this.clip;
    if (c && c.form) return c.form;
    if (this.dead) return 'watch';
    if (this.dormant) return 'scatter';
    return this.state === 'open' || this.state === 'hit' || this.state === 'spit' ? 'scatter' : this.roused || this.state === 'wary' || this.state === 'fight' ? 'flood' : 'ring';
  }
  // ───── a light goes out
  snuff(i, dir, k = 1) {
    if (!this.want1[i] || !i) return false;
    this.want1[i] = 0;
    this.lit[i] = 0;
    this.out[i] = rnd(5, 9.5);
    this.count--;
    if (dir) {
      this.kx[i] = dir[0] * rnd(1.4, 4.2) * k + rnd(-0.7, 0.7);
      this.kz[i] = dir[2] * rnd(1.4, 4.2) * k + rnd(-0.7, 0.7);
      this.vy[i] = rnd(1, 3.4) * k;
      this.kt[i] = 1;
      this.py[i] += 0.03;
    }
    const p = [this.px[i], this.py[i] + 0.12, this.pz[i]];
    if (random() < 0.6 * FX.q) FX.add({ p, v: [rnd(-0.1, 0.1), rnd(0.25, 0.6), rnd(-0.1, 0.1)], t: 1, s: 0.02, s1: 0.13, c: [0.17, 0.16, 0.15], a: 0.4, l: rnd(0.8, 1.7), d: 0.5, sw: 0.4 });
    if (random() < 0.5 * FX.q) FX.add({ p, v: dir ? [this.kx[i] * 0.7, this.vy[i], this.kz[i] * 0.7] : [0, 1, 0], t: 3, s: 0.01, c: [3, 1.2, 0.3], l: rnd(0.2, 0.5), g: -5 });
    return true;
  }
  // all within r of p
  snuffAt(p, r, dir, k) {
    let n = 0;
    for (let i = 1; i < VIG_N; i++) {
      const dx = this.px[i] - p[0], dy = this.py[i] - p[1], dz = this.pz[i] - p[2];
      if (dx * dx + dy * dy + dz * dz < r * r && this.snuff(i, dir || vnorm([dx, 0, dz]), k)) n++;
    }
    if (n) this.dimmed(n);
    return n;
  }
  dimmed(n) {
    this.gut = min(1, (this.gut || 0) + n * 0.05);
    if (n > 2) Snd.play('vigilSnuff', { p: this.pos, v: min(1, 0.3 + n * 0.05), r: rnd(0.92, 1.1) });
    if (this.dead || this.state === 'open' || this.state === 'spit') return;
    this.stance += n * 0.72;
    this.hitT = max(this.hitT, 0.3);
    this.seen = 6;
    if (!this.roused && !this.dormant) this.rouse(true);
    if (this.count < VIG_N * 0.3 || this.stance >= this.stanceMax) this.breakOpen(this.stagger);
  }
  // his blade goes through them, and it is seen where it went
  mown() {
    const p = G.player, a = p.lastA, b = p.lastB;
    if (!a || !b || dist2(p.pos, this.pos) > 6) return void (this.was_ = null);
    const w = this.was_ || [a, b], A = vlerp(w[0], a, 0.5), B = vlerp(w[1], b, 0.5), dir = vnorm(vsub(b, w[1]));
    this.was_ = [a.slice(), b.slice()];
    let n = 0;
    for (const [s, e] of [[a, b], [A, B]]) {
      const ex = e[0] - s[0], ey = e[1] - s[1], ez = e[2] - s[2], L = ex * ex + ey * ey + ez * ez || 1;
      for (let i = 1; i < VIG_N; i++) {
        if (!this.want1[i]) continue;
        const qx = this.px[i] - s[0], qy = this.py[i] + 0.06 - s[1], qz = this.pz[i] - s[2], t = sat((qx * ex + qy * ey + qz * ez) / L), dx = qx - ex * t, dy = qy - ey * t, dz = qz - ez * t;
        if (dx * dx + dy * dy * 0.6 + dz * dz < 0.052 && this.snuff(i, dir, 1)) n++;
      }
    }
    if (n) this.dimmed(n);
  }
  relight(dt) {
    if (this.dead || this.state === 'open' || this.state === 'spit' || this.dormant) return;
    this.spark = (this.spark || 0) - dt;
    for (let i = 1; i < VIG_N; i++) if (this.out[i] > 0) this.out[i] -= dt;
    if (this.spark > 0) return;
    this.spark = 0.13;
    const k = 1 + ((random() * (VIG_N - 1)) | 0);
    for (let j = 0; j < VIG_N; j++) {
      const i = 1 + ((k + j) % (VIG_N - 1));
      if (this.want1[i] || this.out[i] > 0) continue;
      this.want1[i] = 1;
      this.count++;
      if (random() < 0.3) Snd.play('vigilCatch', { p: [this.px[i], this.py[i], this.pz[i]], v: 0.4, r: rnd(0.9, 1.2) });
      return;
    }
  }
  // ───── hurt
  hurt(d, poise, h) {
    const c = this.core(), heart = h.part === 'heart' || this.state === 'open' || this.state === 'spit' || h.move === 'fall' || (h.part !== 'lights' && (!h.p || vdist(h.p, c) < 0.5)) || (h.p && vdist(h.p, c) < 0.32);
    if (this.dormant) return 'none';
    if (!heart) {
      if (h.p && !G.player.lastA) this.snuffAt(h.p, 0.7, h.dir, 1.2); // something else than his blade: a jar, a body, a stone
      if (this.dead) return 'none';
      if (!this.roused) this.rouse(true);
      this.hp = max(1, this.hp - d * 0.28);
      this.hitT = max(this.hitT, 0.35);
      this.seen = 6;
      return 'flesh';
    }
    this.snuffAt([this.px[0], this.py[0], this.pz[0]], 0.8, h.dir, 1.4);
    Snd.play('vigilJar', { p: this.core(), v: 0.9, r: rnd(0.94, 1.08) });
    FX.flash(this.core(), 0.9, [0.6, 2.2, 2.4], 0.2);
    return super.hurt(d, poise, h);
  }
  bleed(h) {
    const p = h.p || this.core();
    for (let i = 0; i < 14 * FX.q; i++) FX.add({ p, v: vadd(vmul(h.dir, rnd(0.5, 3)), [rnd(-1.4, 1.4), rnd(0.4, 2.6), rnd(-1.4, 1.4)]), t: 3, s: rnd(0.012, 0.03), c: [0.7, 2.2, 2.3], l: rnd(0.3, 0.8), g: -5, d: 1 });
  }
  onHook(h) {
    this.snuffAt(h && h.p ? h.p : this.core(), 0.9, h && h.dir, 1.6);
    if (!this.roused && !this.dormant) this.rouse(true);
    return 'slip';
  }
  onSoak(what, k) {
    if (what !== 'water' || k < 0.2 || this.dead) return;
    let n = 0;
    for (let i = 1; i < VIG_N; i++) if (random() < k * 0.95 && this.snuff(i)) (this.out[i] += 5), n++;
    Snd.play('sizzle', { p: this.pos, v: 1, r: 1.1 });
    for (let i = 0; i < 12 * FX.q; i++) Soak.steam([this.px[(i * 13) % VIG_N], this.py[(i * 13) % VIG_N] + 0.2, this.pz[(i * 13) % VIG_N]], 0.7);
    this.dimmed(n);
  }
  breakOpen(t) {
    this.clean();
    // most of them have had enough
    for (let i = 1; i < VIG_N; i++) if (random() < 0.5) this.snuff(i, vnorm([this.px[i] - this.px[0], 0, this.pz[i] - this.pz[0]]), 0.6);
    super.breakOpen(t);
  }
  die(h) {
    this.clean();
    super.die(h);
    const p = this.core();
    // from the middle outward they go out, and stand about it, and it burns a little longer than they do
    for (let i = 1; i < VIG_N; i++) this.out[i] = 0.5 + hyp(this.px[i] - p[0], this.pz[i] - p[2]) * 0.42 + rnd(0.25);
  }
  onFriend() {}
  // ───── what happens in its moves
  attack(dt) {
    super.attack(dt);
    const m = this.clip, t = this.ct, p = G.player;
    if (this.state !== 'attack' || !m) return;
    if (m.form === 'noose') {
      if (t < 0.9 || !this.where) this.where = this.where ? [damp(this.where[0], p.pos[0], 5, dt), p.pos[1], damp(this.where[2], p.pos[2], 5, dt)] : p.pos.slice();
      if (m.closes && t > m.hit[0][0] && t < m.hit[0][1] && !this.hitOn.p && dist2(p.pos, this.where) < 1.05 && abs(p.pos[1] - this.where[1]) < 1) {
        const r = p.takeHit({ dmg: m.dmg * (this.might || 1), kind: 'light', foe: this, parry: false, from: [this.px[0], this.py[0], this.pz[0]] });
        if (r === 'hit') (this.hitOn.p = 1), this.landed++, this.mind.tell('landed'), this.waxed(m.wax);
      }
      // it does not come after him: its middle is where the blue one is, for that is where he and the eye should look
      this.want.x = clamp((this.px[0] - this.pos[0]) * 3, -3, 3);
      this.want.z = clamp((this.pz[0] - this.pos[2]) * 3, -3, 3);
    }
    if (m.spits) m.spits.forEach((c, i) => this.at(c, 's' + i, () => this.spew(i)));
    if (m.dark) {
      this.at(m.dark[0], 'dark', () => {
        this.dark = true;
        Snd.play('vigilSnuff', { p: this.pos, v: 1, r: 0.8 });
      });
      if (this.dark) {
        // round behind him, low, and quick
        const a = p.yaw + PI + 0.5 * sin(this.seed), x = p.pos[0] + sin(a) * 2.6, z = p.pos[2] + cos(a) * 2.6, d = hyp(x - this.pos[0], z - this.pos[2]);
        this.want.x = ((x - this.pos[0]) / (d || 1)) * min(6.4, d * 4);
        this.want.z = ((z - this.pos[2]) / (d || 1)) * min(6.4, d * 4);
      }
      this.at(m.dark[1], 'again', () => {
        this.dark = false;
        Snd.play('vigilWake', { p: this.pos, v: 0.9, r: 1.2 });
      });
    }
    if (m.slam)
      this.at(m.slam, 'slam', () => {
        const s = sin(this.yaw), c = cos(this.yaw), q = [this.pos[0] + s * 2, this.pos[1], this.pos[2] + c * 2];
        Impact.land(q, 1.5, { snd: 'vigilCrash' });
        for (let i = 0; i < 16 * FX.q; i++) {
          const w = rnd(-1.2, 1.2);
          Spill.burst([q[0] + c * w, q[1] + 0.12, q[2] - s * w], [s, 0.6, c], { blood: 'wax', amount: 0.14, speed: 2.4 });
        }
        this.snuffAt([q[0], q[1], q[2]], 0.55, [s, 0, c], 0.5); // it costs it some
      });
    if (m.name === 'embrace') {
      [0.45, 0.95, 1.45, 1.9].forEach((c, i) => this.at(c, 'b' + i, () => {
        if (!this.holds) return;
        p.takeHit({ dmg: 4 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
        Snd.play('sizzle', { p: p.pos, v: 0.5, r: 1.3 });
      }));
      this.at(2.05, 'end', () => this.free());
    }
  }
  weapon(m) {
    const q = i => [this.px[i], this.py[i] + 0.06, this.pz[i]];
    if (m.form === 'wave') return [[q(17 * 8 + 2), q(17 * 8 + 14), 0.4], [q(17 * 5 + 2), q(17 * 5 + 14), 0.35]];
    if (m.form === 'hand') return [[q(20), q(114), 0.4], [q(76), q(154), 0.24]];
    if (m.form === 'spear') return [q(4), q(120), 0.34];
    return [[q(164), q(165), 0.3], [q(100), q(166), 0.3], [q(100), q(167), 0.3]];
  }
  onLanded(m) {
    if (m.wax) this.waxed(m.wax);
    if (!m.hug || G.player.dead) return;
    const p = G.player, held = p.hold({
      at: () => [this.pos[0] + sin(this.yaw) * 0.42, this.pos[1] + 1.32 + 0.03 * sin(G.time * 3), this.pos[2] + cos(this.yaw) * 0.42],
      yaw: () => this.yaw + PI,
      dur: 2.1,
      need: 8,
      onFree: broke => {
        this.holds = false;
        if (!broke || this.dead) return;
        this.snuffAt(p.pos.slice(), 1.1, null, 1.6);
        this.stance += 26;
        if (this.state === 'attack') this.mind.ended(), this.ready(9);
      },
    });
    if (!held) return;
    this.holds = true;
    Snd.play('vigilHush', { p: this.pos, v: 1 });
    this.perform('embrace', { sure: true, hold: 0, wind: 1, rec: 1 });
  }
  // tallow sets quickly round a pair of boots
  waxed(s) {
    this.waxT = max(this.waxT, s);
    G.player.mired = { by: this, k: 0.45 };
    Snd.play('vigilDrip', { p: G.player.pos, v: 0.8 });
  }
  // six of them at a time go through the air, burning
  spew(k) {
    const p = G.player, c = this.top || this.core();
    Snd.play('vigilSpit', { p: c, v: 0.9, r: rnd(0.95, 1.1) });
    let n = 0;
    for (let j = 0; j < 40 && n < 6; j++) {
      const i = 1 + ((k * 7 + j * 5) % 60);
      if (!this.want1[i] || this.flown.some(f => f.i === i)) continue;
      n++;
      const b = [p.pos[0] + (p.v ? p.v[0] : 0) * 0.5 + rnd(-0.75, 0.75), p.pos[1], p.pos[2] + (p.v ? p.v[1] : 0) * 0.5 + rnd(-0.75, 0.75)], a = [this.px[i], this.py[i], this.pz[i]], T = clamp(dist2(a, b) / 8, 0.45, 1.25);
      this.flown.push({ i, v: [(b[0] - a[0]) / T, (b[1] - a[1]) / T + 4.9 * T, (b[2] - a[2]) / T], t: 0 });
    }
  }
  fly(dt) {
    const p = G.player;
    for (const f of this.flown) {
      const i = f.i;
      f.t += dt;
      if (f.down) continue;
      const o = [this.px[i], this.py[i], this.pz[i]];
      f.v[1] -= 9.8 * dt;
      this.px[i] += f.v[0] * dt;
      this.py[i] += f.v[1] * dt;
      this.pz[i] += f.v[2] * dt;
      const n = [this.px[i], this.py[i], this.pz[i]];
      if (random() < 0.5 * FX.q) FX.add({ p: n, v: [0, 0.2, 0], t: 3, s: 0.02, c: [2.4, 0.8, 0.2], l: 0.3 });
      if (!f.hit && G.sweep(o, o, n, n, p.caps(), 0.13)) {
        f.hit = true;
        if (p.takeHit({ dmg: 6 * (this.might || 1), kind: 'light', foe: this, parry: true, from: this.pos }) === 'hit') this.waxed(0.8);
      }
      const g = World.height(n[0], n[2], n[1] + 0.4);
      if (n[1] <= g) {
        this.py[i] = g;
        this.vy[i] = 0;
        f.down = 1;
        Spill.burst([n[0], g + 0.05, n[2]], [0, 1, 0], { blood: 'wax', amount: 0.1, speed: 1.4 });
        if (random() < 0.4) this.snuff(i);
        Snd.play('vigilDrip', { p: n, v: 0.4, r: rnd(1, 1.3) });
      }
    }
    this.flown = this.flown.filter(f => !(f.down && f.t > 2) && f.t < 4);
  }
  // to stand among them burns
  underfoot(dt) {
    const p = G.player, y = p.pos[1];
    if (this.waxT > 0 && (this.waxT -= dt) <= 0 && p.mired && p.mired.by === this) p.mired = null;
    if (p.state === 'roll' && this.waxT > 0.3) this.waxT = 0.3; // a roll cracks it off him
    if (p.dead || this.dead || dist2(p.pos, this.pos) > 5) return;
    let n = 0;
    const roll = p.state === 'roll';
    for (let i = 1; i < VIG_N; i++) {
      if (!this.want1[i]) continue;
      const dx = this.px[i] - p.pos[0], dz = this.pz[i] - p.pos[2], dy = this.py[i] - y;
      if (dy > 0.7 || dy < -0.5 || dx * dx + dz * dz > 0.16) continue;
      n++;
      if (roll && random() < dt * 14) this.snuff(i, vnorm([dx, 0, dz]), 0.7) && (this.stance += 0.4);
    }
    this.near_ = n > 7 && !roll ? this.near_ + dt : 0;
    if (this.near_ > 0.6 && this.state !== 'attack' && this.roused) {
      this.near_ = 0;
      p.takeHit({ dmg: 4 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
    }
  }
  // ───── where each of them is
  pose(dt) {
    const m = this.clip, n = VIG_N, P = this.P, px = this.px, py = this.py, pz = this.pz, o = this.o_ || (this.o_ = [0, 0, 0]), T = G.time + this.seed, name = this.form, F = VIG_FORMS[name], q = this.q_ || (this.q_ = [0, 0, 0, 1]), at = this.at_ || (this.at_ = [0, 0, 0]);
    if (m && m.tr.length) m.eval(this.ct, P);
    else P.set(VIG_ON);
    this.beat++;
    if (!this.dormant) {
      this.mown();
      this.relight(dt);
      this.underfoot(dt);
      this.fly(dt);
    }
    const k = this.p('up'), g = this.p('go'), calm = name === 'ring', round = name === 'noose', S = round && this.where ? this.where : this.pos, yaw = round ? this.ringYaw || 0 : this.yaw, s = sin(yaw), c = cos(yaw), snap = m && (g > 0.05 || (m.form === 'spear' && this.ct > 0.5)) ? 1 : 0, cap = calm ? 0.75 : snap ? 22 : m && m.form && k > 0.02 ? 6.6 : this.dark ? 8 : 5.4, slow = this.dead ? 0.8 : 1, Y0 = this.pos[1];
    if (name === 'noose' && this.last_ !== 'noose') this.ringYaw = atan2(this.pos[0] - S[0], this.pos[2] - S[2]) + PI;
    this.last_ = name;
    let hi = -1e9, cx = 0, cy = 0, cz = 0, lit = 0;
    const flown = this.flown.length ? new Set(this.flown.filter(f => !f.down).map(f => f.i)) : null;
    for (let i = 0; i < n; i++) {
      F(i, o, k, g, T);
      const own = this.own[i];
      let x = S[0] + c * o[0] + s * o[2], z = S[2] - s * o[0] + c * o[2];
      if (this.fresh) {
        px[i] = x;
        pz[i] = z;
        py[i] = this.gy[i] = World.height(x, z, Y0 + 0.6);
        this.ya[i] = own * TAU;
      }
      let dx = x - px[i], dz = z - pz[i], d = sqrt(dx * dx + dz * dz);
      if (this.kt[i] > 0) {
        // on its side, and rolling
        this.kt[i] -= dt * 0.8;
        px[i] += this.kx[i] * dt;
        pz[i] += this.kz[i] * dt;
        const e = exp(-2.4 * dt);
        this.kx[i] *= e;
        this.kz[i] *= e;
      } else if (!(flown && flown.has(i)) && !(this.dead && this.deadT > 1.3 + own * 0.5)) {
        const wall = this.gy[i] - py[i] > 0.4 ? 0.25 : 1, w = this.want1[i] || snap ? 1 : 0.7, e = 1 - exp(-(snap ? 16 : 4 + own * 5) * dt), st = max(min(d * e, cap * (0.7 + 0.5 * own) * wall * w * slow * dt), d - 3.6); // and none is ever left far behind
        if (d > 0.012) {
          px[i] += (dx / d) * st;
          pz[i] += (dz / d) * st;
          if (st > 0.004 * dt * 60) {
            const a = atan2(dx, dz), da = wrapA(a - this.ya[i]);
            this.ya[i] += da * (1 - exp(-9 * dt));
          }
        }
      }
      // each looks at the ground every third picture
      if (this.fresh || (i + this.beat) % 3 === 0) this.gy[i] = World.height(px[i], pz[i], max(py[i], min(Y0, py[i] + 3)) + 0.5);
      const base = this.gy[i], ty = base + (flown && flown.has(i) ? 0 : o[1]);
      if (!(flown && flown.has(i))) {
        if (py[i] > ty + 0.012) {
          this.vy[i] -= (snap ? 46 : 12) * dt;
          py[i] = max(ty, py[i] + this.vy[i] * dt);
          if (py[i] === ty) this.vy[i] = 0;
        } else {
          this.vy[i] = 0;
          py[i] += min(ty - py[i], (ty - base > 0.15 ? 5.2 : 3.2) * (0.7 + 0.6 * own) * dt);
        }
      }
      const L = this.want1[i] && !this.dormant ? 1 : 0;
      this.lit[i] = damp(this.lit[i], i ? L : 1, L ? 7 : 18, dt);
      if (this.lit[i] > 0.4) {
        lit++;
        cx += px[i];
        cy += py[i];
        cz += pz[i];
        if (py[i] > hi && i < 60) (hi = py[i]), (this.top = [px[i], py[i], pz[i]]);
      }
      // it leans into where it goes, and rocks from leg to leg
      const go = min(1, d * 1.4), ph = T * (9 + own * 4) + i, roll = this.kt[i] > 0 ? 1.45 : 0.11 * sin(ph) * go + 0.03 * sin(T * 1.3 + i), nod = this.kt[i] > 0 ? this.kt[i] * 9 : 0.1 * go + (base - py[i] > 0.4 ? -0.9 : 0) + (this.want1[i] || !this.dead ? 0 : 0.1);
      const hy = this.ya[i] * 0.5, sy = sin(hy), cy_ = cos(hy), sp = sin(nod * 0.5), cp = cos(nod * 0.5), sr = sin(roll * 0.5), cr = cos(roll * 0.5);
      // yaw · nod · roll, written out: there are a hundred and sixty-eight of them
      const ax = cy_ * sp, ay = sy * cp, az = -sy * sp, aw = cy_ * cp;
      q[0] = ax * cr + ay * sr;
      q[1] = ay * cr - ax * sr;
      q[2] = az * cr + aw * sr;
      q[3] = aw * cr - az * sr;
      at[0] = px[i];
      at[1] = py[i] + 0.012 * abs(sin(ph)) * go + (this.kt[i] > 0 ? 0.045 : 0);
      at[2] = pz[i];
      R.setBone(this.row, i, q, at, this.rest[i]);
    }
    for (let j = 0; j < 24; j++) vset(this.sk.P[j], px[j * 7], py[j * 7], pz[j * 7]);
    this.fresh = false;
    this.litN = lit;
    this.mid = lit ? [cx / lit, cy / lit, cz / lit] : [px[0], py[0], pz[0]];
  }
  core() {
    return [this.px[0], this.py[0] + 0.12, this.pz[0]];
  }
  headP() {
    return this.core();
  }
  lockP() {
    return [this.px[0], this.py[0] + 0.2, this.pz[0]];
  }
  caps() {
    const L = [[[this.px[0], this.py[0] + 0.02, this.pz[0]], [this.px[0], this.py[0] + 0.24, this.pz[0]], this.state === 'open' ? 0.3 : 0.17, 'heart']];
    if (this.dead || this.dormant) return L;
    for (const i of [14, 40, 66, 92, 118, 144]) if (this.want1[i]) L.push([[this.px[i], this.py[i], this.pz[i]], [this.px[i], this.py[i] + 0.12, this.pz[i]], 0.27, 'lights']);
    return L;
  }
  dying(dt) {
    super.dying(dt);
    for (let i = 1; i < VIG_N; i++) if (this.want1[i] && this.deadT > this.out[i]) this.snuff(i);
    if (this.deadT > 2.9 && !this.ev.last) {
      this.ev.last = 1;
      Snd.play('vigilLast', { p: this.core(), v: 1 });
      for (let i = 0; i < 5; i++) FX.add({ p: this.core(), v: [rnd(-0.04, 0.04), rnd(0.4, 0.8), rnd(-0.04, 0.04)], t: 1, s: 0.03, s1: 0.3, c: [0.16, 0.2, 0.21], a: 0.5, l: rnd(2, 3.6), d: 0.3, sw: 0.5 });
    }
  }
  glow(dt) {
    const open = this.state === 'open' || this.state === 'spit', low = this.p('low') + (this.dark ? 1 : 0);
    this.ire = damp(this.ire, this.roused && !this.dead && !open ? 1 : 0, 1.6, dt);
    this.gut = max(0, (this.gut || 0) - dt * 2);
    this.act.em = (0.9 + 0.5 * this.ire) * (1 - 0.7 * sat(low)) * (0.25 + 0.75 * (this.litN / VIG_N)) + this.burnV * 20;
    const r = this.ire, C = [1, lerp(0.62, 0.3, r), lerp(0.24, 0.09, r)];
    this.act.emc = [1.5, lerp(1, 0.5, r), lerp(0.6, 0.25, r)];
    // the flames. Far off there are fewer of them and each is larger
    const cam = G.lastCam, d = cam ? vdist(cam.pos, this.pos) : 9, each = d > 30 ? 4 : d > 17 ? 2 : 1, big = each === 1 ? 1 : each === 2 ? 1.35 : 1.8, T = G.time;
    for (let i = each > 1 ? this.seed_ || 1 : 1; i < VIG_N; i += each) {
      const k = this.lit[i] * (1 - 0.8 * sat(low)) * (1 - 0.6 * this.gut * n1(T * 11 + i));
      if (k < 0.08) continue;
      const s = (0.036 + 0.02 * this.own[i]) * big * (0.55 + 0.45 * k) * (1 + 0.25 * r), y = this.rise_[i];
      FX.glows.push({ p: [this.px[i], this.py[i] + y + s * 0.9, this.pz[i]], s, c: [2.6 * C[0] * k, 2.6 * C[1] * k, 2.6 * C[2] * k], t: 4, sd: this.own[i] });
      if (i % (7 * each) === 1) FX.glows.push({ p: [this.px[i], this.py[i] + y + 0.05, this.pz[i]], s: 0.42 * big, c: [0.16 * k, 0.16 * C[1] * k, 0.16 * C[2] * k] });
    }
    // and the one in the jar
    const h = this.dead ? 1 - smooth(2.2, 2.95, this.deadT) : 1, w = h * (0.9 + 0.12 * n1(T * 7 + this.seed)), p = this.core();
    this.heart = w * (this.dormant ? 0.35 : 1);
    if (w > 0.02) {
      FX.glows.push({ p: [p[0], p[1] + 0.12, p[2]], s: 0.062, c: [0.5 * w, 2.1 * w, 2.4 * w].map(v => v * (this.dormant ? 0.4 : 1)), t: 4, sd: 0.37 });
      FX.glows.push({ p: [p[0], p[1] + 0.08, p[2]], s: open ? 0.75 : 0.42, c: [0.05 * this.heart, 0.34 * this.heart, 0.4 * this.heart] });
    }
    // it sings, if a hundred and sixty small flames can be said to
    if (!this.dead && this.litN > 20 && !this.dark) Snd.run(this, 'vigilSong', this.mid || this.pos, 0.35 + 0.65 * (this.litN / VIG_N), 1 + 0.06 * r);
  }
  get rise_() {
    // how high above its feet the wick of each is: the same numbers as in the sculpture
    if (!Vigil.wicks) Vigil.wicks = Float32Array.from({ length: VIG_N }, (_, i) => this.wickOf(i));
    return Vigil.wicks;
  }
  wickOf(i) {
    const m = this.act.mesh, w = this.a.vigilWick;
    void m;
    return w ? w[i][0] : 0.11;
  }
  lights(L) {
    const k = (this.litN / VIG_N) * (1 - (this.disv || 0)) * (this.dark ? 0 : 1) * (1 - 0.6 * sat(this.p('low'))), r = this.ire, m = this.mid || this.pos;
    if (k > 0.12) L.push({ p: [m[0], m[1] + 0.55, m[2]], c: [2.5 * k, lerp(1.25, 0.55, r) * k, lerp(0.42, 0.16, r) * k], r: 6.5, v: 0.7 });
    else if (this.heart > 0.1 && !this.dormant) L.push({ p: vadd(this.core(), [0, 0.2, 0]), c: [0.3 * this.heart, 1.3 * this.heart, 1.5 * this.heart], r: 4.5, v: 0.6 });
  }
  voice(what, m, o) {
    if (what === 'attack' && m && /noose|snuff|spout|embrace|figure/.test(m.name)) return;
    super.voice(what, m, o);
  }
}
if (typeof Wounds !== 'undefined') Wounds.body('vigil', { blood: 'wax', inside: 'wax', parts: [], cleave: false });
if (typeof Skeleton !== 'undefined') Skeleton.body('vigil', { none: true });
if (typeof Passing !== 'undefined') Passing.of.vigil = () => 1; // it sees to its own end
Bestiary.add('vigil', {
  name: 'Vigil',
  cls: Vigil,
  packs: ['foe_vigil'],
  cost: 3,
  regions: { shoal: 1.2, parish: 1 },
  tags: ['common'],
  nacre: 58,
});
