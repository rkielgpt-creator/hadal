// ───────────────────────── wild: what lies about under his feet, what stirs in the rooms, what goes by, and what swims ─────────────────────────
// None of it is heard over a fight, and for a while after one it keeps still. Which things happen where stands in score.js (PLACES events, HAPPENS)
// On a phone small things have no echo (wet): that is what costs most there, and it should rest while he stands

Object.assign(Snd, {
  // ───── the ground (docs/GROUND.md): leaves, pebbles and shells, crockery and fish bones, clinker
  // The noise that the picture is painted with (GLSL_TILE in src/core/textures.js), number for number
  tile(u, v, per, octaves, seed) {
    const say = (x, y) => {
      // two numbers for a corner of the grid, as one of 32 bits
      x = Math.imul((((x % per) + per) % per) + seed * 131, 1664525) + 1013904223;
      y = Math.imul((((y % per) + per) % per) + seed * 57, 1664525) + 1013904223;
      for (let i = 0; i < 2; i++) {
        x = (x + Math.imul(y, 1664525)) | 0;
        y = (y + Math.imul(x, 1664525)) | 0;
        x ^= x >>> 16;
        y ^= y >>> 16;
      }
      return x ^ Math.imul(y, 31);
    };
    let k = 0.5,
      sum = 0;
    for (; octaves--; per *= 2, k *= 0.5, seed++) {
      const x = u * per,
        y = v * per,
        i = Math.floor(x),
        j = Math.floor(y),
        fx = x - i,
        fy = y - j,
        to = (a, b) => {
          const h = say(i + a, j + b);
          return ((h & 0xffff) / 32767.5 - 1) * (fx - a) + ((h >>> 16) / 32767.5 - 1) * (fy - b);
        },
        w = f => f * f * f * (f * (f * 6 - 15) + 10);
      sum += k * lerp(lerp(to(0, 0), to(1, 0), w(fx)), lerp(to(0, 1), to(1, 1), w(fx)), w(fy)) * 1.3;
    }
    return sum;
  },
  // How much lies about at a point, 0 to 1: the sum the picture goes by (uCoat in src/core/shaders.js), so that it crunches where it is seen to lie
  lies(c, x, z) {
    const u = x * 0.045 + 0.31,
      v = z * 0.045 + 0.31;
    return clamp(c.much + (this.tile(u, v, 8, 5, 31) * 1.35 + this.tile(u, v, 16, 4, 44) * 0.63) * c.drift + 0.04, 0, 1);
  },
  // it gives way under a foot, or under all of him
  crunch(p, v, r = 1) {
    const D = typeof Regions !== 'undefined' && Regions.defs[this.place],
      c = p && D && D.terrain && D.terrain.coat,
      name = c && 'under' + this.cap(c.m);
    if (!name || !this.has(name) || (this.lean && p !== this.his() && this.far2(p) > 36)) return;
    const k = this.lies(c, p[0], p[2]);
    if (k > 0.14) return this.play_(name, { p, v: v * (0.3 + 0.9 * Math.min(1, (k - 0.14) / 0.55)), r: r * (0.92 + Math.random() * 0.18), wet: this.lean ? 0 : 0.5, layer: true });
  },
  far2(p) {
    return (p[0] - this.pos[0]) ** 2 + (p[2] - this.pos[2]) ** 2;
  },
  // what goes over the ground with more than a foot: [seconds later, how much of it] for each time that it stirs what lies there
  STIRS: {
    roll: [[0.03, 0.8], [0.15, 1.2], [0.27, 1.1], [0.4, 0.7]],
    skid: [[0, 1], [0.09, 0.9], [0.2, 0.5]],
    landLight: [[0, 1.1], [0.05, 0.6]],
    landBig: [[0, 1.5], [0.07, 1.1], [0.16, 0.7]],
    fall: [[0, 1.4], [0.08, 1], [0.2, 0.6]],
    thudFlesh: [[0, 0.8]],
    thudIron: [[0, 0.8]],
  },
  stirred(name, p, v) {
    const lies = this.natural(p);
    this.STIRS[name].forEach(([t, k], i) => {
      const f = () => {
        if (lies) this.crunch(p, v * k, 0.86);
        if (!(this.lean && i & 1)) this.through(p, v * k, 0.84, 0.8);
      };
      t ? this.after(t, f) : f();
    });
  },
  // is it ground, and not planks, ropes or water? Terraces and steps are made of ground too
  natural(p) {
    const D = typeof Regions !== 'undefined' && Regions.defs[this.place];
    return !!(D && D.terrain && D.terrain.coat) && World.height(p[0], p[2]) > -0.02 && !/^(Wood|Rope|Metal|Wet)$/.test(TREAD[this.floor(p)]);
  },

  // ───── what goes by, far off or overhead
  // go: so many metres a second, nearest to him halfway (play_ and follow see to that). back: another of its kind answers from the other side, so many
  // seconds after. Behind walls it is dull as well as faint
  afar(e, a, again) {
    if (a === undefined) {
      if (e.at !== undefined || e.round) return this.yonder(e);
      a = Math.random() * 6.28;
    }
    const d = e.d[0] + Math.random() * (e.d[1] - e.d[0]),
      go = e.go && e.go * (Math.random() < 0.5 ? -1 : 1),
      him = this.his();
    this.play(e.n, {
      p: [this.pos[0] + Math.sin(a) * d, (him ? him[1] : 0) + (e.y === undefined ? 2 : e.y), this.pos[2] + Math.cos(a) * d],
      go: go && [Math.cos(a) * go, -Math.sin(a) * go],
      v: (e.v === undefined ? 1 : e.v) * this.sea * (again ? 0.8 : 1),
      r: e.r ? e.r[0] + Math.random() * (e.r[1] - e.r[0]) : undefined,
      tone: this.sea < 0.75 ? 800 + 6500 * this.sea : undefined,
      reach: e.reach || 30,
      wet: e.wet || 1.4,
      amb: true,
      keep: true,
    });
    if (e.back && !again) this.after(e.back[0] + Math.random() * (e.back[1] - e.back[0]), () => this.hot < 0.4 && !this.paused && this.afar(e, a + 2.2 + Math.random() * 1.9, true));
  },

  // ───── small things in the room he is in
  stirs: [], // { e, t: seconds until it happens }
  room_(kind) {
    this.stirs = (HAPPENS[kind] || []).filter(e => this.has(e[0])).map(e => ({ e, t: e[1][0] * (0.25 + Math.random()) }));
  },
  stirring(dt) {
    // a fight frightens them, and so does he if he runs
    if (this.hot > 0.45) this.shy = 4 + Math.random() * 8;
    if (this.hot > 0.2 || this.paused || (this.shy = (this.shy || 0) - dt) > 0) return;
    const him = this.his();
    if (!him) return;
    const n = typeof World !== 'undefined' && World.node,
      runs = this.gait > 3.4;
    this.fledT = (this.fledT || 0) - dt;
    for (const q of this.stirs) {
      const [name, every, up, o = {}] = q.e,
        flees = runs && o.shy && this.fledT < 0;
      if ((q.t -= dt) > 0 && !flees) continue;
      q.t = every[0] + Math.random() * (every[1] - every[0]);
      if (runs && o.shy && !flees) continue;
      // somewhere round him, but within the walls. What he has startled is ahead of him, and makes off
      const a = flees ? this.heading + (Math.random() - 0.5) * 1.2 : Math.random() * 6.28,
        d = flees ? 4 + Math.random() * 2 : 3 + Math.random() * 7;
      if (flees) this.fledT = 25 + Math.random() * 45;
      let x = him[0] + Math.sin(a) * d,
        z = him[2] + Math.cos(a) * d;
      if (n && n.r && n.kind !== 'base') {
        const k = Math.hypot(x - n.x, z - n.z) / (n.r * 0.95);
        if (k > 1 && Math.hypot(him[0] - n.x, him[2] - n.z) < n.r) (x = n.x + (x - n.x) / k), (z = n.z + (z - n.z) / k);
      }
      const b = flees ? a : Math.random() * 6.28,
        h = World.height(x, z);
      this.play(name, {
        p: [x, (h > him[1] - 2 && h < him[1] + 2 ? h : him[1]) + up, z],
        go: o.go && [Math.sin(b) * o.go, Math.cos(b) * o.go],
        r: (o.r || 1) * (KEYED.test(name) ? KEY[this.place] || 1 : 0.94 + Math.random() * 0.12),
        v: (o.v || 1) * (flees ? 1.3 : 1),
        reach: 9,
        wet: this.lean ? 0 : 1,
        amb: true,
        keep: true,
      });
    }
  },

  // ───── what swims (src/world/fish.js)
  // A school near him is a soft flutter, which goes round him when they come and circle his lamp. They bolt with a slap of tails; and a ray beats
  // its wings overhead, in time with the picture
  swim(dt) {
    if ((this.swimT = (this.swimT || 0) - dt) > 0 || typeof Fish === 'undefined') return;
    this.swimT = 0.1;
    let s0 = null,
      g0 = null,
      best = 6.5;
    const P = this.pos;
    for (const s of Fish.swarms) {
      if (s.k.wings) {
        this.wings(s);
        continue;
      }
      for (const g of s.schools) {
        if (g.lost) {
          g.fled = true;
          continue;
        }
        // are they frightened? Eight of them speak for the rest
        const n = g.b - g.a,
          d = Math.hypot(g.x - P[0], g.y - P[1], g.z - P[2]);
        let f = 0;
        for (let k = 0; k < 8; k++) f += s.fear[g.a + ((k * n) >> 3)] / 8;
        if (f > 0.35 && !g.fled) {
          g.fled = true;
          if (d < 15) this.play('fishDart', { p: [g.x, g.y, g.z], v: Math.min(1.1, 0.45 + n / 90), r: this.size(s) * (0.92 + Math.random() * 0.16), reach: 6, wet: this.lean ? 0 : 1 });
        } else if (f < 0.12) g.fled = false;
        if (d < best && f < 0.35) (best = d), (s0 = s), (g0 = g);
      }
    }
    if (g0 !== this.school) {
      if (this.flutter) this.flutter.stop(0.5);
      this.flutter = null;
      this.school = g0;
      if (g0) this.flutter = this.at('fishRound', (this.schoolAt = [g0.x, g0.y, g0.z]), { amb: true, air: true, reach: 2.6, v: 0, r: this.size(s0) });
    }
    if (!g0) return;
    // round his lamp it is one of them that is followed, not the middle of them all, which is he himself
    const n = g0.b - g0.a,
      i = g0.a * 3,
      Q = this.schoolAt;
    if (g0.ring === 1) (Q[0] = s0.p[i]), (Q[1] = s0.p[i + 1]), (Q[2] = s0.p[i + 2]);
    else (Q[0] = g0.x), (Q[1] = g0.y), (Q[2] = g0.z);
    this.flutter.vol(Math.min(1.2, 0.35 + n / 60) * (1 - 0.8 * Math.min(1, this.hot * 2)));
    if ((this.flickT = (this.flickT || 0) - 0.1) < 0 && this.hot < 0.3) {
      this.flickT = 0.5 + Math.random() * 2.2;
      const k = (g0.a + Math.floor(Math.random() * n)) * 3;
      this.play('fishFlick', { p: [s0.p[k], s0.p[k + 1], s0.p[k + 2]], v: 0.6 + Math.random() * 0.5, r: this.size(s0) * (0.85 + Math.random() * 0.3), reach: 3.5, wet: this.lean ? 0 : 1, amb: true });
    }
  },
  // a small kind has a small voice
  size: s => clamp(Math.pow(0.23 / s.k.size, 0.8), 0.6, 1.5),
  wings(s) {
    const beat = s.beats || (s.beats = new Int32Array(s.n)),
      far = i => Math.hypot(s.p[i * 3] - this.pos[0], s.p[i * 3 + 1] - this.pos[1], s.p[i * 3 + 2] - this.pos[2]);
    let near = 0;
    for (let i = 1; i < s.n; i++) if (far(i) < far(near)) near = i;
    const at = i => [s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]];
    for (let i = 0; i < s.n; i++) {
      // the sound is at its height when the wing comes down, some 0.7 s after it begins. A phone hears the nearest alone
      const k = Math.floor((s.ph[i] - 1.2) / 6.2832);
      if (k !== beat[i] && this.hot < 0.4 && far(i) < 17 && (i === near || !this.lean))
        this.play('rayBeat', { p: at(i), v: 0.25 + 0.85 * s.amp[i], r: Math.pow(2.3 / s.k.size, 0.5) * (0.93 + Math.random() * 0.14), reach: 9, wet: this.lean ? 0 : 1.2, fix: this.lean, amb: true });
      beat[i] = k;
    }
    if (far(near) > 17 || this.hot > 0.2 || (this.rayT = (this.rayT === undefined ? 14 : this.rayT) - 0.1) > 0) return;
    this.rayT = 34 + Math.random() * 60;
    this.play('rayCall', { p: at(near), r: 0.9 + Math.random() * 0.2, reach: 18, wet: 2, amb: true, keep: true });
  },
});
