// ───────────────────────── effects: particles, trails, flames, ambient drift, effect surfaces ─────────────────────────
const MAXP = 1500,
  FLAME_COLD = [0.2, 0.95, 1.05],
  FLAME_WARM = [1.5, 0.62, 0.16],
  FX = {
    n: 0,
    list: [],
    trails: [],
    surf: [],
    flames: [],
    smoke: [], // mouths of chimneys: { p, s: how wide }
    waves: [], // rings that run out by themselves: { i, x, z, w, r, end, v }
    q: 1,
    init() {
      this.buf = new Float32Array(MAXP * 16);
      this.vb = gl.createBuffer();
      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
      gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength, gl.DYNAMIC_DRAW);
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16);
        gl.vertexAttribDivisor(i, 1);
      }
      this.tb = new Float32Array(200 * 2 * 6);
      this.tvb = gl.createBuffer();
      this.tvao = gl.createVertexArray();
      gl.bindVertexArray(this.tvao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.tvb);
      gl.bufferData(gl.ARRAY_BUFFER, this.tb.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
      const N = 40,
        M = 20,
        g = [],
        ix = [];
      for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) g.push(i / N, j / M);
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const a = j * (N + 1) + i;
          ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1);
        }
      this.gvao = gl.createVertexArray();
      gl.bindVertexArray(this.gvao);
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
      const e = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
      this.gn = ix.length;
      gl.bindVertexArray(null);
    },
    // o: {p,v,t(ype),s(ize),s1(end size),c[r,g,b],a(lpha 0=additive),l(ife),g(ravity),d(rag),st(retch),r(ot),w(spin),up(delay before gravity flips),fl(oor)}
    add(o) {
      if (this.list.length > MAXP - 260) return;
      // Every particle in the list is one and the same kind of thing, whatever it was asked for with: read and counted down for each of them in every
      // frame, a number in a thing of many kinds is put on the heap anew each time it is looked at, and one in a thing of one kind is not
      const sd = random(),
        q = {
          p: o.p.slice(), v: o.v ? o.v.slice() : [0, 0, 0], c: o.c, l: o.l, t0: o.l, sd, r: o.r === undefined ? rnd(TAU) : o.r,
          t: o.t, s: o.s, s1: o.s1, a: o.a, g: o.g, d: o.d, st: o.st, w: o.w, up: o.up, fl: o.fl, sw: o.sw, fi: o.fi, hold: o.hold,
        };
      this.list.push(q);
      return q;
    },
    step(dt) {
      const L = this.list;
      let k = 0;
      for (let i = 0; i < L.length; i++) {
        const o = L[i];
        o.l -= dt;
        if (o.l <= 0) continue;
        const age = o.t0 - o.l;
        let g = o.g || 0;
        if (o.up !== undefined && age > o.up) g = -g * 0.55;
        const dr = o.d ? exp(-o.d * dt) : 1;
        o.v[0] *= dr;
        o.v[1] = o.v[1] * dr + g * dt;
        o.v[2] *= dr;
        if (o.sw) {
          o.v[0] += sin(age * 5 + o.sd * 40) * o.sw * dt;
          o.v[2] += cos(age * 4.3 + o.sd * 70) * o.sw * dt;
        }
        o.p[0] += o.v[0] * dt;
        o.p[1] += o.v[1] * dt;
        o.p[2] += o.v[2] * dt;
        if (o.fl !== undefined && o.p[1] < o.fl && o.v[1] < 0) {
          o.p[1] = o.fl;
          o.v[1] *= -0.35;
          o.v[0] *= 0.6;
          o.v[2] *= 0.6;
        }
        if (o.w) o.r += o.w * dt;
        L[k++] = o;
      }
      L.length = k;
      let spent = false;
      for (const s of this.surf) {
        s.t += dt;
        if (!s.keep && !(s.t < s.life)) spent = true;
      }
      if (spent) this.surf = this.surf.filter(s => s.keep || s.t < s.life);
      for (const t of this.trails) t.step(dt);
      if (this.waves.length) this.runOut(dt);
      Impact.step(dt);
    },
    draw(c) {
      const B = this.buf;
      let n = 0;
      for (const o of this.list) {
        const u = 1 - o.l / o.t0,
          fire = o.t === 9, // it opens fast and goes out by tearing, not by fading
          s = lerp(o.s, o.s1 === undefined ? o.s : o.s1, o.t === 5 ? 1 : fire ? u * (2 - u) : u),
          fi = o.fi ? min(1, u / o.fi) : 1,
          f = fi * (o.t === 5 ? pow(1 - u, 1.4) : fire ? 1 : o.hold ? min(1, (1 - u) * 4) : 1 - u * u);
        // written straight into the buffer: a call with fourteen numbers puts each of them on the heap first, for every particle in every frame
        if (n >= MAXP) continue;
        const k = n++ * 16,
          p = o.p,
          c = o.c,
          v = o.v;
        B[k] = p[0];
        B[k + 1] = p[1];
        B[k + 2] = p[2];
        B[k + 3] = s;
        B[k + 4] = c[0] * f;
        B[k + 5] = c[1] * f;
        B[k + 6] = c[2] * f;
        B[k + 7] = (o.a || 0) * f;
        B[k + 8] = v[0];
        B[k + 9] = v[1];
        B[k + 10] = v[2];
        B[k + 11] = o.st || 0;
        B[k + 12] = o.t || 0;
        B[k + 13] = o.r;
        B[k + 14] = o.t === 5 || fire ? u : 1;
        B[k + 15] = o.sd;
      }
      // standing flames near the camera, each with its own soft halo
      const E = c.pos,
        F = c.fwd;
      for (const f of this.flames) {
        const dx = f.p[0] - E[0],
          dy = f.p[1] - E[1],
          dz = f.p[2] - E[2],
          d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 2600 || dx * F[0] + dy * F[1] + dz * F[2] < -1) continue;
        const sd = f.sd === undefined ? (f.sd = random()) : f.sd,
          on = (f.on === undefined ? 1 : f.on) * R.stood(f.p) * (Impact.gusts.length ? Impact.flame(f.p) : 1);
        if (on <= 0.01) continue;
        const k = on * (1 + 0.12 * n1(R.t * 9 + sd * 50)),
          col = f.col || (f.cold ? FLAME_COLD : FLAME_WARM);
        // a still light (glowing fruit, a lamp behind glass) has the halo without the tongue, and breathes with the kelp
        // (j: 0 the tongue, 1 its halo, 2 the still light. Written straight into the buffer, as the particles above are and for the same reason)
        const still = f.still,
          b = still ? k * lerp(0.55, 1.2, R.breath || 0.5) : 0,
          h = f.bowl ? 5.5 : 7,
          fp = f.p,
          fs = f.s; // looked up once: flames are things of many kinds
        for (let j = still ? 2 : 0; j < (still ? 3 : 2) && n < MAXP; j++) {
          const o = n++ * 16,
            m = j === 0 ? 1.6 : j === 1 ? 0.11 : 0.14;
          B[o] = fp[0];
          B[o + 1] = j === 0 ? fp[1] + fs * 0.95 : j === 1 ? fp[1] + fs * 0.6 : fp[1];
          B[o + 2] = fp[2];
          B[o + 3] = j === 0 ? fs * k : j === 1 ? fs * h * k : fs * 6 * b;
          B[o + 4] = col[0] * m;
          B[o + 5] = col[1] * m;
          B[o + 6] = col[2] * m;
          B[o + 7] = B[o + 8] = B[o + 9] = B[o + 10] = B[o + 11] = B[o + 13] = 0;
          B[o + 12] = j === 0 ? 4 : 0;
          B[o + 14] = 1;
          B[o + 15] = sd;
        }
      }
      // The nearest chimneys smoke. A puff is worked out from the time alone, so nothing is stored and none are ever spawned
      if (this.smoke.length) {
        const near = [];
        for (const q of this.smoke) {
          const dx = q.p[0] - E[0], dy = q.p[1] - E[1], dz = q.p[2] - E[2], d = dx * dx + dz * dz;
          if (d < 3600 && dx * F[0] + dy * F[1] + dz * F[2] > -4) near.push([d, q]);
        }
        near.sort((a, b) => a[0] - b[0]);
        const K = this.q > 1 ? 7 : 4, [way, blow] = R.sway;
        for (const [d, q] of near.slice(0, this.q > 1 ? 7 : 4)) {
          const sd = q.sd === undefined ? (q.sd = random()) : q.sd, k = R.stood(q.p) * smooth(3600, 2300, d);
          if (k < 0.02) continue;
          for (let i = 0; i < K; i++) {
            if (n >= MAXP) break;
            const t = R.t * 0.11 + sd + i / K, u = t % 1, sn = Math.floor(t) + i * 7.3 + sd * 40, r = q.s * (0.75 + 5.2 * u), w = u * u * 3.4 * blow,
              hot = smooth(0.16, 0, u), o = n++ * 16;
            B[o] = q.p[0] + sin(way) * w + sin(sn * 5.1) * r * 0.22;
            B[o + 1] = q.p[1] + q.s * 0.4 + 8.5 * u * (1 - 0.3 * u);
            B[o + 2] = q.p[2] + cos(way) * w + cos(sn * 3.7) * r * 0.22;
            B[o + 3] = r;
            B[o + 4] = 0.012 + hot * 0.5;
            B[o + 5] = 0.011 + hot * 0.12;
            B[o + 6] = 0.012 + hot * 0.016;
            B[o + 7] = 0.8 * k * smooth(0, 0.07, u) * smooth(1, 0.45, u);
            B[o + 8] = B[o + 9] = B[o + 10] = B[o + 11] = 0;
            B[o + 12] = 1;
            B[o + 13] = sn + R.t * 0.12;
            B[o + 14] = 1;
            B[o + 15] = (sn * 0.377) % 1;
          }
        }
      }
      for (const g of this.glows || []) {
        if (n >= MAXP) break;
        const o = n++ * 16;
        B[o] = g.p[0];
        B[o + 1] = g.p[1];
        B[o + 2] = g.p[2];
        B[o + 3] = g.s;
        B[o + 4] = g.c[0];
        B[o + 5] = g.c[1];
        B[o + 6] = g.c[2];
        B[o + 7] = B[o + 8] = B[o + 9] = B[o + 10] = B[o + 11] = 0;
        B[o + 12] = g.t || 0;
        B[o + 13] = g.r || 0;
        B[o + 14] = 1;
        B[o + 15] = 0.5;
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      const P = R.P,
        com = p => {
          p.use();
          R.common(p, c.pos);
          return p.set('uVP', c.VP).set('uZ', R.main.d).set('uNF', c.near, c.far).set('uRes', R.comp.w, R.comp.h).set('uR', c.right).set('uU', c.up);
        };
      if (this.surf.length) {
        const p = com(P.fxm);
        gl.bindVertexArray(this.gvao);
        for (const s of this.surf) {
          const a = s.keep ? (s.a === undefined ? 1 : s.a) : s.fade ? s.fade(s.t / s.life) : 1 - s.t / s.life;
          if (a <= 0.003) continue;
          p.set('uM', s.m)
            .set('uS', s.k, s.r0 || 0, s.r1 || 0, s.h || 0)
            .set('uCol', s.c)
            .set('uA', a);
          gl.drawElements(gl.TRIANGLES, this.gn, gl.UNSIGNED_SHORT, 0);
        }
      }
      R.drawAir(com, this.q > 1 ? 1 : 0.5);
      for (const t of this.trails) t.draw(com);
      if (n) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, B, 0, n * 16);
        com(P.spr);
        gl.bindVertexArray(this.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      }
    },
    // ── recipes ──
    sparks(p, n = 14, dir = [0, 1, 0], c = [3.2, 1.7, 0.6], sp = 6, star = 0.42) {
      n = (n * this.q) | 0;
      for (let i = 0; i < n; i++) {
        const v = vadd(vmul(dir, rnd(0.3, 1) * sp * 0.6), [rnd(-1, 1) * sp * 0.5, rnd(-0.2, 1) * sp * 0.5, rnd(-1, 1) * sp * 0.5]);
        this.add({ p, v, t: 2, s: rnd(0.008, 0.018), c, l: rnd(0.18, 0.55), g: -9, d: 1.6, st: 0.9, fl: 0.02 });
      }
      this.add({ p, t: 6, s: star, s1: star * 0.24, c: vmul(c, 0.9), l: 0.13 });
    },
    // A lick of fire: white where it is thick, red where it tears, gone when it has cooled. It hides what is behind it, so many of them do not add up to
    // white. c: how bright each colour is, [1, 1, 1] is a wood fire. o: anything a particle can have
    lick(p, v, s = 0.4, l = 0.5, o = {}) {
      return this.add({ p, v, t: 9, a: 0.82, s: s * 0.22, s1: s, c: [1, 1, 1], l, d: 1.7, g: 1.8, w: rnd(-2.4, 2.4), ...o });
    },
    // creatures bleed luminous brine that falls a moment, then remembers which way is down
    ichor(p, dir, n = 22, c = [0.1, 0.85, 0.8]) {
      n = (n * this.q) | 0;
      for (let i = 0; i < n; i++) {
        const v = vadd(vmul(dir, rnd(1, 5)), [rnd(-1.6, 1.6), rnd(-0.4, 2.6), rnd(-1.6, 1.6)]);
        this.add({
          p,
          v,
          t: i % 3 ? 2 : 3,
          s: rnd(0.01, 0.028),
          c: vmul(c, rnd(0.6, 1.6)),
          l: rnd(0.7, 1.9),
          g: -9,
          d: 1.7,
          up: rnd(0.22, 0.5),
          st: 0.35,
        });
      }
      for (let i = 0; i < 5; i++)
        this.add({
          p,
          v: vadd(vmul(dir, rnd(0.6, 2)), [rnd(-0.5, 0.5), rnd(0, 0.8), rnd(-0.5, 0.5)]),
          t: 7,
          s: rnd(0.06, 0.16),
          s1: rnd(0.25, 0.42),
          c: [0.004, 0.016, 0.018],
          a: 0.8,
          l: rnd(0.35, 0.7),
          d: 3,
        });
      this.add({ p, t: 0, s: 0.5, s1: 0.15, c: vmul(c, 1.3), l: 0.16 });
    },
    // c: left out, it is what lies on the floor of this region
    dust(p, n = 8, r = 0.5, c) {
      if (!c) c = R.dust[0] > 0 ? R.dust : vmul(R.silt, 0.228 / (R.silt[0] + R.silt[1] + R.silt[2] + 1e-6));
      n = max(2, (n * this.q) | 0);
      for (let i = 0; i < n; i++) {
        const a = rnd(TAU);
        this.add({
          p: [p[0] + sin(a) * r * 0.4, p[1] + 0.05, p[2] + cos(a) * r * 0.4],
          v: [sin(a) * rnd(0.4, 1.8) * r, rnd(0.2, 0.8), cos(a) * rnd(0.4, 1.8) * r],
          t: 1,
          s: rnd(0.18, 0.4) * (r + 0.3),
          s1: rnd(0.7, 1.3) * (r + 0.3),
          c,
          a: 0.42,
          l: rnd(0.5, 1.1),
          d: 2.6,
          w: rnd(-0.6, 0.6),
        });
      }
    },
    splash(p, r = 0.5, n = 12) {
      R.splash(p[0], p[2], r, -0.1 * min(1.4, r * 1.6));
      n = (n * this.q) | 0;
      for (let i = 0; i < n; i++) {
        const a = rnd(TAU),
          s = rnd(0.4, 1.5) * (0.6 + r);
        this.add({
          p: [p[0] + sin(a) * r * 0.5, 0.02, p[2] + cos(a) * r * 0.5],
          v: [sin(a) * s * 0.8, rnd(1.2, 3.4) * (0.5 + r * 0.7), cos(a) * s * 0.8],
          t: i % 2 ? 3 : 2,
          s: rnd(0.01, 0.024) * (1 + r * 0.4),
          c: [0.32, 0.62, 0.64],
          a: 0,
          l: rnd(0.4, 0.95),
          g: -9,
          d: 0.8,
          up: rnd(0.35, 0.7),
          st: 0.22,
        });
      }
      this.add({ p: [p[0], 0.03, p[2]], t: 5, s: r * 1.9, c: [0.16, 0.34, 0.35], l: 0.7 });
    },
    embers(p, n = 10, sp = 1, c = [2.6, 1.1, 0.3]) {
      n = (n * this.q) | 0;
      for (let i = 0; i < n; i++)
        this.add({
          p: [p[0] + rnd(-0.1, 0.1), p[1] + rnd(-0.1, 0.1), p[2] + rnd(-0.1, 0.1)],
          v: [rnd(-1, 1) * sp, rnd(0.1, 1.4) * sp, rnd(-1, 1) * sp],
          t: 0,
          s: rnd(0.01, 0.03),
          c,
          l: rnd(0.5, 1.6),
          g: 0.7,
          d: 1.8,
          sw: 3,
        });
    },
    dissolve(p, r = 0.5, n = 6) {
      n = max(1, (n * this.q) | 0);
      for (let i = 0; i < n; i++)
        this.add({
          p: [p[0] + rnd(-r, r), p[1] + rnd(-r, r), p[2] + rnd(-r, r)],
          v: [rnd(-0.3, 0.3), rnd(0.3, 1.2), rnd(-0.3, 0.3)],
          t: i % 3 ? 3 : 8,
          s: rnd(0.01, 0.04),
          c: [0.2, 0.75, 0.78],
          l: rnd(0.9, 2.2),
          g: 1.9,
          d: 0.5,
          sw: 1.4,
          st: 0.12,
        });
    },
    flash(p, s, c, l = 0.2, t = 6) {
      this.add({ p, t, s, s1: s * 0.5, c, l });
    },
    column(p, r, h, c, life = 0.8) {
      this.surf.push({
        k: 1,
        m: m4trs([p[0], 0, p[2]], Q()),
        r0: r,
        r1: r * 1.25,
        h,
        c,
        t: 0,
        life,
        fade: u => smooth(0, 0.12, u) * pow(1 - u, 0.8) * 1.2,
      });
    },
    dome(p, r, c, life = 0.35) {
      const s = {
        k: 3,
        m: m4trs(p, Q()),
        r0: 1,
        h: 0,
        c,
        t: 0,
        life,
        fade: u => {
          s.m = m4trs(p, Q(), r * (1 - pow(1 - u, 3)) + 0.05);
          return pow(1 - u, 1.6);
        },
      };
      this.surf.push(s);
    },
    // A shock ring on ground and water. It stands still at its beginning until whoever holds the handle moves it (R.rings: x, z, radius, strength): for the
    // ones that hurt, which go at a pace of their own. All others: wave()
    ring(x, z, w = 1) {
      const a = R.rings;
      let k = 0;
      for (let i = 0; i < 4; i++) if (a[i * 4 + 3] < a[k * 4 + 3]) k = i;
      a[k * 4] = x;
      a[k * 4 + 1] = z;
      a[k * 4 + 2] = 0.1;
      a[k * 4 + 3] = w;
      return k * 4;
    },
    // the same, left to itself: out to `end` metres, slower and fainter as it goes (fade 0: as strong at the end as at the start). It takes 1.85 end / v seconds
    wave(x, z, w = 1, end = 5, v = 11, fade = 1.5) {
      const i = this.ring(x, z, w);
      this.waves.push({ i, x: R.rings[i], z: R.rings[i + 1], w, r: 0.1, end, v, fade });
    },
    runOut(dt) {
      const a = R.rings;
      this.waves = this.waves.filter(q => {
        if (a[q.i] !== q.x || a[q.i + 1] !== q.z) return false; // another has begun in its place
        q.r += q.v * (1 - (0.75 * q.r) / q.end) * dt;
        const u = q.r / q.end;
        a[q.i + 2] = q.r;
        a[q.i + 3] = u < 1 ? q.w * (1 - u) ** q.fade : 0;
        return u < 1;
      });
    },
  };
class Trail {
  // ribbon swept by a blade; sampled finely so arcs stay round
  constructor(o = {}) {
    this.s = [];
    this.o = o;
    this.on = 0;
    this.life = o.life || 0.2;
    this.c = o.c || [0.55, 1.15, 1.25];
    this.c2 = o.c2 || [0.08, 0.35, 0.42];
    this.sd = random();
  }
  add(a, b, on) {
    this.now = on;
    if (on) this.s.push({ a: a.slice(), b: b.slice(), t: 0, k: on });
    else if (this.s.length && !this.s[this.s.length - 1].end) this.s[this.s.length - 1].end = 1;
  }
  step(dt) {
    for (const q of this.s) q.t += dt;
    while (this.s.length && this.s[0].t > this.life) this.s.shift();
  }
  draw(com) {
    const S = this.s,
      n = S.length;
    if (n < 2) return;
    const B = FX.tb;
    let m = 0;
    const cr = (a, b, c, d, t) => {
      const r = [0, 0, 0];
      for (let i = 0; i < 3; i++)
        r[i] =
          0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t);
      return r;
    };
    const run = (i0, i1) => {
      let v = 0;
      const sub = 5;
      for (let i = i0; i < i1; i++)
        for (let k = 0; k < sub + (i === i1 - 1 ? 1 : 0); k++) {
          const t = k / sub,
            g = j => S[clamp(j, i0, i1)],
            a = cr(g(i - 1).a, g(i).a, g(i + 1).a, g(i + 2).a, t),
            b = cr(g(i - 1).b, g(i).b, g(i + 1).b, g(i + 2).b, t),
            // it comes to a point at both ends, instead of being cut off square
            tip = min(1, (i - i0 + t) / 1.6 + 0.1) * min(1, (i1 - i - t) / (S[i1].end ? 2.6 : 1.3)),
            age = 1 - (1 - lerp(g(i).t, g(i + 1).t, t) / this.life) * lerp(g(i).k, g(i + 1).k, t) * tip;
          if (m >= 198) return v;
          const o = m * 12;
          B[o] = a[0];
          B[o + 1] = a[1];
          B[o + 2] = a[2];
          B[o + 3] = this.sd;
          B[o + 4] = age;
          B[o + 5] = 0;
          B[o + 6] = b[0];
          B[o + 7] = b[1];
          B[o + 8] = b[2];
          B[o + 9] = this.sd;
          B[o + 10] = age;
          B[o + 11] = 1;
          m++;
          v++;
        }
      return v;
    };
    const segs = [];
    let st = 0;
    for (let i = 0; i < n; i++)
      if (S[i].end || i === n - 1) {
        if (i > st) {
          const o = m;
          const c = run(st, i);
          segs.push([o * 2, c * 2]);
        }
        st = i + 1;
      }
    if (!m) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, FX.tvb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, B.subarray(0, m * 12));
    const p = com(R.P.trail);
    p.set('uCol', this.c)
      .set('uCol2', this.c2)
      .set('uEd', this.o.ed || 0.9);
    gl.bindVertexArray(FX.tvao);
    for (const [o, c] of segs) gl.drawArrays(gl.TRIANGLE_STRIP, o, c);
  }
}
