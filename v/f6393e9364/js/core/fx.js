

const MAXP = 1500,
  FLECK = 24,
  FLAME_COLD = [0.2, 0.95, 1.05],
  FLAME_WARM = [1.5, 0.62, 0.16],
  FLAME_AT = [0, 0, 0],

  chance = { s: 0x6d2b79f5 },
  fx01 = () => {
    let x = (chance.s = (chance.s + 0x9e3779b9) | 0);
    x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
    x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
    return ((x ^ (x >>> 15)) >>> 0) / 4294967296;
  },
  fxr = (a, b) => a + fx01() * (b - a),
  FX = {
    trails: [],
    surf: [],
    flames: [],
    stand: [],
    smoke: [],
    steady: [],
    waves: [],
    q: 1,
    n: 2048,
    head: 0,
    tail: 0,
    sent: 0,
    now: 0,
    shocks: [],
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
      this.air = new Float32Array(this.n * FLECK);
      this.until = new Float32Array(this.n);
      this.avb = gl.createBuffer();
      this.avao = gl.createVertexArray();
      gl.bindVertexArray(this.avao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.avb);
      gl.bufferData(gl.ARRAY_BUFFER, this.air.byteLength, gl.DYNAMIC_DRAW);
      for (let i = 0; i < 6; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribDivisor(i, 1);
      }
      this.first = -1;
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
      const N = 64,
        M = 12,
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







    put(t, x, y, z, vx, vy, vz, life, s0, s1, g, d, r, gr, b, a, turn, st, angle, spin, sw, fi) {
      if (this.head - this.tail >= this.n) this.tail++;
      const i = this.head++ % this.n,
        k = i * FLECK,
        B = this.air;
      this.until[i] = this.now + life;
      B[k] = x;
      B[k + 1] = y;
      B[k + 2] = z;
      B[k + 3] = this.now;
      B[k + 4] = vx;
      B[k + 5] = vy;
      B[k + 6] = vz;
      B[k + 7] = life;
      B[k + 8] = s0;
      B[k + 9] = s1;
      B[k + 10] = g;
      B[k + 11] = d;
      B[k + 12] = r;
      B[k + 13] = gr;
      B[k + 14] = b;
      B[k + 15] = a;
      B[k + 16] = t;
      B[k + 17] = fx01();
      B[k + 18] = turn;
      B[k + 19] = st;
      B[k + 20] = angle;
      B[k + 21] = spin;
      B[k + 22] = sw;
      B[k + 23] = fi;
    },


    add(o) {
      const p = o.p,
        v = o.v || FLAME_AT,
        g = o.g || 0,
        d = o.d || 0,
        turn = o.fl !== undefined ? this.lands(p[1], v[1], g, d, o.l, o.fl) : o.up !== undefined ? -max(o.up, 0.001) : 1e6;
      this.put(o.t || 0, p[0], p[1], p[2], v[0], v[1], v[2], o.l, o.s, o.s1 === undefined ? o.s : o.s1, g, d, o.c[0], o.c[1], o.c[2], o.a || 0, turn, o.st || 0, o.r === undefined ? fxr(0, TAU) : o.r, o.w || 0, o.sw || 0, (o.fi || 0) + (o.hold ? 2 : 0));
    },

    lands(y, vy, g, d, life, floor) {
      if (y <= floor) return 0.001;
      if (!(g < 0) && vy >= 0) return 1e6;
      d = max(d, 0.03);
      const at = t => {
        const k = (1 - exp(-d * t)) / d;
        return y + vy * k + (g * (t - k)) / d;
      };
      if (at(life) > floor) return 1e6;
      let a = vy > 0 ? Math.log(1 - (vy * d) / g) / d : 0,
        b = life;
      for (let i = 0; i < 14; i++) {
        const m = (a + b) / 2;
        at(m) > floor ? (a = m) : (b = m);
      }
      return b;
    },
    clear() {
      this.head = this.tail = this.sent = this.now = this.shocks.length = 0;
      for (const t of this.trails) t.s.length = 0;
    },

    fly(dt) {
      const n = this.n,
        T = this.until;
      this.now += dt;
      while (this.tail < this.head && T[this.tail % n] <= this.now) this.tail++;

      if (this.tail === this.head) this.head = this.tail = this.sent = this.now = this.shocks.length = 0;
      else if (this.now > 2048) {
        for (let i = 0; i < n; i++) (this.air[i * FLECK + 3] -= this.now), (T[i] -= this.now);
        this.now = this.sent = 0;
      }
    },
    step(dt) {
      this.fly(max(dt, 0.3 * (G.raw || 0)));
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


    scene() {
      return R.hisA && !R.noTaa ? (R.dual ? R.lit_.c : R.hisA.c) : R.up ? R.lit_.c : null;
    },

    drawFlecks(com, c, shock) {
      const n = this.n,
        S = this.shocks;
      if (shock) while (S.length && (S[0] < this.tail || this.until[S[0] % n] <= this.now)) S.shift();
      if (shock ? !S.length : this.tail === this.head) return;
      gl.bindVertexArray(this.avao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.avb);
      for (let a = max(this.sent, this.head - n); a < this.head; ) {
        const i = a % n,
          m = min(n - i, this.head - a);
        gl.bufferSubData(gl.ARRAY_BUFFER, i * FLECK * 4, this.air, i * FLECK, m * FLECK);
        a += m;
      }
      this.sent = this.head;
      const p = com(R.P.fleck);
      R.lit(p, c.pos);
      p.set('uRes', R.comp.w, R.comp.h).set('uNow', this.now).set('uShock', shock);
      if (shock) for (const a of S) this.from(a % n, 82, 1);
      else

        for (let a = max(0, this.head - n, this.tail - (this.tail % 64)); a < this.head; ) {
          const m = min(n - (a % n), this.head - a);
          this.from(a % n, 4, m);
          a += m;
        }
    },

    from(i, corners, m) {
      if (this.first !== i) {
        this.first = i;
        for (let k = 0; k < 6; k++) gl.vertexAttribPointer(k, 4, gl.FLOAT, false, FLECK * 4, (i * FLECK + k * 4) * 4);
      }
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, corners, m);
    },
    draw(c) {
      const B = this.buf;
      let n = 0;
      const push = (p, s, r, g, b, a, vx, vy, vz, st, ty, ro, life, sd) => {
        if (n >= MAXP) return;
        const o = n++ * 16;
        B[o] = p[0];
        B[o + 1] = p[1];
        B[o + 2] = p[2];
        B[o + 3] = s;
        B[o + 4] = r;
        B[o + 5] = g;
        B[o + 6] = b;
        B[o + 7] = a;
        B[o + 8] = vx;
        B[o + 9] = vy;
        B[o + 10] = vz;
        B[o + 11] = st;
        B[o + 12] = ty;
        B[o + 13] = ro;
        B[o + 14] = life;
        B[o + 15] = sd;
      };

      const E = c.pos,
        F = c.fwd,
        at = FLAME_AT;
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

        if (f.still) {
          const b = k * lerp(0.55, 1.2, R.breath || 0.5);
          push(f.p, f.s * 6 * b, col[0] * 0.14, col[1] * 0.14, col[2] * 0.14, 0, 0, 0, 0, 0, 0, 0, 1, sd);
          continue;
        }
        at[0] = f.p[0];
        at[1] = f.p[1] + f.s * 0.95;
        at[2] = f.p[2];
        push(at, f.s * k, col[0] * 1.6, col[1] * 1.6, col[2] * 1.6, 0, 0, 0, 0, 0, 4, 0, 1, sd);
        const h = f.bowl ? 5.5 : 7;
        at[1] = f.p[1] + f.s * 0.6;
        push(at, f.s * h * k, col[0] * 0.11, col[1] * 0.11, col[2] * 0.11, 0, 0, 0, 0, 0, 0, 0, 1, sd);
      }

      const thin = clamp(R.mist[0] / 0.42, 0.3, 1);
      for (const q of this.lanterns || []) {
        const dx = q.p[0] - E[0], dy = q.p[1] - E[1], dz = q.p[2] - E[2], d = sqrt(dx * dx + dy * dy + dz * dz);
        if (d < 36 || dx * F[0] + dy * F[1] + dz * F[2] < 0) continue;
        const sd = (q.p[0] * 7.13 + q.p[2] * 3.7) % 1, o = d * R.fogD * 0.45, k = smooth(36, 52, d) * (1 + 0.16 * n1(R.t * 3 + sd * 50)) * min(1.4, q.s) * exp(o ** 1.2 - (o * thin) ** 1.2), s = max(0.42 * q.s, d * 0.0062 * sqrt(q.s));
        push(q.p, s, q.c[0] * 0.9 * k, q.c[1] * 0.9 * k, q.c[2] * 0.9 * k, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
        push(q.p, s * 4.5, q.c[0] * 0.05 * k, q.c[1] * 0.05 * k, q.c[2] * 0.05 * k, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
      }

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
            const t = R.t * 0.11 + sd + i / K, u = t % 1, n = Math.floor(t) + i * 7.3 + sd * 40, r = q.s * (0.75 + 5.2 * u), w = u * u * 3.4 * blow,
              p = [q.p[0] + sin(way) * w + sin(n * 5.1) * r * 0.22, q.p[1] + q.s * 0.4 + 8.5 * u * (1 - 0.3 * u), q.p[2] + cos(way) * w + cos(n * 3.7) * r * 0.22],
              hot = smooth(0.16, 0, u);
            push(p, r, 0.012 + hot * 0.5, 0.011 + hot * 0.12, 0.012 + hot * 0.016, 0.8 * k * smooth(0, 0.07, u) * smooth(1, 0.45, u), 0, 0, 0, 0, 1, n + R.t * 0.12, 1, (n * 0.377) % 1);
          }
        }
      }
      for (const f of this.stand) f(push, c);
      for (const g of this.glows || []) push(g.p, g.s, g.c[0], g.c[1], g.c[2], 0, 0, 0, 0, 0, g.t || 0, g.r || 0, 1, g.sd === undefined ? 0.5 : g.sd);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      const P = R.P,
        see = this.scene(),
        fine = 2 / (c.P[5] * R.comp.h),
        com = p => {
          p.use();
          R.common(p, c.pos);
          return p.set('uVP', c.VP).set('uZ', R.main.d).set('uNF', c.near, c.far).set('uRes', R.comp.w, R.comp.h).set('uR', c.right).set('uU', c.up).set('uScn', see || R.black).set('uBend', see ? 1 : 0).set('uPx', fine);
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

          if (s.k >= 4) {
            R.lit(p, c.pos);
            gl.enable(gl.CULL_FACE);
            gl.cullFace(gl.FRONT);
            gl.drawElements(gl.TRIANGLES, this.gn, gl.UNSIGNED_SHORT, 0);
            gl.cullFace(gl.BACK);
          }
          gl.drawElements(gl.TRIANGLES, this.gn, gl.UNSIGNED_SHORT, 0);
          gl.disable(gl.CULL_FACE);
        }
      }
      R.drawAir(com, this.q > 1 ? 1 : 0.5);
      if (this.shocks.length) this.drawFlecks(com, c, 1);
      for (const t of this.trails) t.draw(com);
      if (n) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, B, 0, n * 16);
        com(P.spr);
        gl.bindVertexArray(this.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      }
      this.drawFlecks(com, c, 0);
    },



    sparks(p, n = 14, dir = [0, 1, 0], c = [3.2, 1.7, 0.6], sp = 6, star = 0.42) {
      const on = Impact.at(p);
      if (on) {
        if (!on.hard) return;
        dir = vnorm([dir[0] * 0.4 + on.v[0] + on.n[0] * 0.5, dir[1] * 0.4 + on.v[1] + on.n[1] * 0.5 + 0.1, dir[2] * 0.4 + on.v[2] + on.n[2] * 0.5]);
        star *= 0.35;
      }
      const N = max(1, round(n * 1.8 * this.q)),
        g = World.height(p[0], p[2], p[1]),
        wet = g < -0.02;
      for (let i = 0; i < N; i++) {
        const k = fx01(),
          f = sp * (0.18 + 1.25 * k * k),
          a = fxr(0, TAU),
          h = fxr(-0.45, 1),
          w = sqrt(max(0, 1 - h * h)) * 0.75,
          u = fxr(0.35, 1.05),
          vx = (dir[0] * u + sin(a) * w) * f,
          vy = (dir[1] * u + h * 0.62) * f,
          vz = (dir[2] * u + cos(a) * w) * f,
          d = fxr(0.9, 2.2);
        let life = fxr(0.18, 0.5) + 0.5 * k * fx01(),
          t = this.lands(p[1], vy, -9, d, life, max(g, 0) + 0.012);
        if (wet && t < life) (life = max(t, 0.02)), (t = 1e6);
        this.put(10, p[0], p[1], p[2], vx, vy, vz, life, fxr(0.0022, 0.0042) * (1 + 0.6 * k), 0.0012, -9, d, c[0], c[1], c[2], 0, t, 0, 0, 0, 0, 0);
      }
      if (star > 0) this.put(14, p[0], p[1], p[2], 0, 0, 0, 0.075 + 0.05 * star, star * 1.35, star * 1.1, 0, 0, c[0] * 1.5, c[1] * 1.5, c[2] * 1.5, 0, 1e6, 0, fxr(0, TAU), 0, 0, 0);
      if (n >= 12) {
        this.shine(p, c, 3.4, 0.11, 0.5);
        this.put(1, p[0], p[1], p[2], dir[0] * 0.4, dir[1] * 0.4 + 0.15, dir[2] * 0.4, fxr(0.5, 0.9), 0.05, fxr(0.22, 0.34), 0.2, 1.6, 0.05, 0.052, 0.052, 0.32, 1e6, 0, fxr(0, TAU), fxr(-1, 1), 0, 0.06);
      }
    },

    shine(p, c, r = 5, l = 0.2, k = 1) {
      if (G.fxl.length < 2) G.light(p, [c[0] * k, c[1] * k, c[2] * k], r, l);
    },


    lick(p, v, s = 0.4, l = 0.5, o = {}) {
      this.add({ p, v, t: 9, a: 0.82, s: s * 0.22, s1: s, c: [1, 1, 1], l, d: 1.7, g: 1.8, w: fxr(-2.4, 2.4), ...o });
    },


    tongue(p, v, ax, s, l = 0.5) {
      this.put(12, p[0], p[1], p[2], v[0], v[1], v[2], l, s * 0.7, s, 0.9, 0, 1, 1, 1, 0.86, 1e6, 0, ax[0], ax[1], ax[2], 0);
    },

    dust(p, n = 8, r = 0.5, c) {
      if (!c) c = R.dust[0] > 0 ? R.dust : vmul(R.silt, 0.228 / (R.silt[0] + R.silt[1] + R.silt[2] + 1e-6));
      const N = max(2, round(n * 0.9 * this.q)),
        w = r + 0.3;
      for (let i = 0; i < N; i++) {
        const a = fxr(0, TAU),
          v = fxr(0.5, 2.6) * r,
          k = fxr(0.85, 1.15);
        this.put(1, p[0] + sin(a) * r * 0.35, p[1] + 0.06 * w, p[2] + cos(a) * r * 0.35, sin(a) * v, fxr(0.15, 0.9) * w, cos(a) * v, fxr(0.7, 1.5) + 0.35 * r, fxr(0.12, 0.26) * w, fxr(0.5, 0.95) * w, 0.06, 2.6, c[0] * k, c[1] * k, c[2] * k, 0.34, 1e6, 0, fxr(0, TAU), fxr(-0.7, 0.7), 0, 0.05);
      }
      const M = round(n * 1.2 * this.q * min(1, r));
      for (let i = 0; i < M; i++) {
        const a = fxr(0, TAU),
          v = fxr(0.4, 2.2) * w,
          vy = fxr(0.8, 2.9) * sqrt(w),
          k = fxr(0.5, 1.2),
          life = fxr(0.5, 1.1);
        this.put(16, p[0] + sin(a) * r * 0.3, p[1] + 0.03, p[2] + cos(a) * r * 0.3, sin(a) * v, vy, cos(a) * v, life, fxr(0.003, 0.0085) * (0.7 + 0.5 * r), 0.003, -8, 0.8, c[0] * k, c[1] * k, c[2] * k, 1, this.lands(p[1] + 0.03, vy, -8, 0.8, life, p[1] + 0.005), 0, fxr(0, TAU), 0, 0, 0);
      }
    },

    splash(p, r = 0.5, n = 12) {
      R.splash(p[0], p[2], r, -0.1 * min(1.4, r * 1.6));
      this.drops(p, r, n);
      if (n >= 10 && r >= 0.4) this.crown(p, r * 0.75, 0.32 + 0.42 * r, 0.42 + 0.2 * r);
    },

    drops(p, r, n, k = 1) {
      n = round(n * 2.4 * this.q);
      for (let i = 0; i < n; i++) {
        const a = fxr(0, TAU),
          h = fx01(),
          s = fxr(0.3, 1.3) * (0.5 + r) * k,
          vy = (1 + 3.4 * h * h) * (0.55 + 0.7 * r) * k;
        this.put(13, p[0] + sin(a) * r * 0.55, 0.02, p[2] + cos(a) * r * 0.55, sin(a) * s, vy, cos(a) * s, fxr(0.45, 1.05), fxr(0.0035, 0.0105) * (1 + 0.5 * r), 0.003, -9, 0.7, 1, 1, 1, 0.55, -fxr(0.4, 0.75), 0.11, 0, 0, 0, 0);
      }
      const m = round((1 + r * 3) * this.q);
      for (let i = 0; i < m; i++) {
        const a = fxr(0, TAU);
        this.put(1, p[0] + sin(a) * r * 0.5, 0.05, p[2] + cos(a) * r * 0.5, sin(a) * r * 0.8, fxr(0.5, 1.2) * (0.4 + r), cos(a) * r * 0.8, fxr(0.35, 0.8), 0.1 + 0.12 * r, 0.25 + 0.5 * r, -0.6, 2, 0.1, 0.15, 0.15, 0.26, 1e6, 0, fxr(0, TAU), fxr(-1, 1), 0, 0.08);
      }
    },

    crown(p, r, h, life = 0.5) {

      const s = { k: 4 + clamp(round(5 + r * 11), 7, 26) / 32, m: m4trs([p[0], 0, p[2]], qaxis(0, 1, 0, fxr(0, TAU))), r0: r, r1: r, h: 0.01, c: vmad(R.ambU, R.LC, 0.05), t: 0, life };
      s.fade = u => {
        s.h = h * 4 * u * (1.06 - u);
        s.r0 = r * (0.7 + 0.5 * u);
        s.r1 = r * (0.95 + 1.9 * u);
        return 1 - u;
      };
      this.surf.push(s);
    },
    embers(p, n = 10, sp = 1, c = [2.6, 1.1, 0.3]) {
      n = max(1, round(n * 1.3 * this.q));
      for (let i = 0; i < n; i++) {
        const k = fxr(0.3, 1.1);
        this.put(11, p[0] + fxr(-0.1, 0.1), p[1] + fxr(-0.1, 0.1), p[2] + fxr(-0.1, 0.1), fxr(-1, 1) * sp * k, fxr(0.05, 1.4) * sp * k, fxr(-1, 1) * sp * k, fxr(0.5, 1.9), fxr(0.01, 0.025), 0.008, 0.7, 1.8, c[0], c[1], c[2], 0, 1e6, 0, 0, 0, 2.6, 0);
      }
    },
    dissolve(p, r = 0.5, n = 6) {
      n = max(1, (n * 1.3 * this.q) | 0);
      for (let i = 0; i < n; i++)
        this.put(i % 3 ? (i % 2 ? 3 : 11) : 8, p[0] + fxr(-r, r), p[1] + fxr(-r, r), p[2] + fxr(-r, r), fxr(-0.3, 0.3), fxr(0.3, 1.2), fxr(-0.3, 0.3), fxr(0.9, 2.2), fxr(0.008, 0.026), 0.006, 1.9, 0.5, 0.2, 0.75, 0.78, 0, 1e6, 0.1, 0, 0, 1.4, 0.06);
    },

    flash(p, s, c, l = 0.2, t = 6) {
      this.put(t, p[0], p[1], p[2], 0, 0, 0, l, s, s * (t === 6 ? 1.15 : 0.5), 0, 0, c[0], c[1], c[2], 0, 1e6, 0, fxr(0, TAU), 0, 0, 0);
      if (t === 6 && s > 1) this.shine(p, c, 2.5 + 2 * s, l * 1.2, 0.5);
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
      this.put(15, p[0], p[1], p[2], 0, 0, 0, life, r * 0.08, r * 1.08, 0, 0, c[0], c[1], c[2], 0, 1e6, 0, 0, 0, 0, 0);
      this.shocks.push(this.head - 1);
    },

    stagger(p, c = [0.6, 1.5, 1.4]) {
      this.dome(p, 1.9, vmul(c, 0.5), 0.45);
      this.flash(p, 1.3, vmul(c, 1.1), 0.42);
      this.put(14, p[0], p[1], p[2], 0, 0, 0, 0.11, 0.62, 0.55, 0, 0, c[0] * 1.7, c[1] * 1.7, c[2] * 1.7, 0, 1e6, 0, fxr(0, TAU), 0, 0, 0);
      const n = round(34 * this.q);
      for (let i = 0; i < n; i++) {
        const a = fxr(0, TAU),
          h = fxr(-0.6, 1),
          w = sqrt(max(0, 1 - h * h)),
          k = fxr(0.8, 5);
        this.put(i % 3 ? 11 : 10, p[0], p[1], p[2], sin(a) * w * k, h * k, cos(a) * w * k, fxr(0.35, 1.25), fxr(0.004, 0.009), 0.003, -0.5, 3.4, c[0] * 1.5, c[1] * 1.5, c[2] * 1.5, 0, 1e6, 0, 0, 0, 1.2, 0);
      }
    },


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

    wave(x, z, w = 1, end = 5, v = 11, fade = 1.5) {
      const i = this.ring(x, z, w);
      this.waves.push({ i, x: R.rings[i], z: R.rings[i + 1], w, r: 0.1, end, v, fade });
    },
    runOut(dt) {
      const a = R.rings;
      this.waves = this.waves.filter(q => {
        if (a[q.i] !== q.x || a[q.i + 1] !== q.z) return false;
        q.r += q.v * (1 - (0.75 * q.r) / q.end) * dt;
        const u = q.r / q.end;
        a[q.i + 2] = q.r;
        a[q.i + 3] = u < 1 ? q.w * (1 - u) ** q.fade : 0;
        return u < 1;
      });
    },
  };

const WAKE = [new Float32Array(3), new Float32Array(3)];
class Trail {
  constructor(o = {}) {
    this.s = [];
    this.life = o.life || 0.2;
    this.c = o.c || [0.55, 1.15, 1.25];
    this.c2 = o.c2 || [0.08, 0.35, 0.42];
    this.sd = random();
  }
  add(a, b, on) {
    const S = this.s,
      l = S[S.length - 1];
    if (on) {
      if (l && !l.end && on > 0.4) this.shed(l, a, b);
      S.push({ a: a.slice(), b: b.slice(), t: 0, k: on, end: 0 });
    } else if (l && !l.end) l.end = 1;
  }

  shed(l, a, b) {
    const h = G.dt || 1 / 60,
      x = b[0] - l.b[0],
      y = b[1] - l.b[1],
      z = b[2] - l.b[2],
      way = hyp(x, y, z);
    if (way < 9 * h || way > 60 * h) return;
    const n = way * 9 * FX.q + fx01();
    for (let i = 1; i < n; i++) {
      const t = fx01(),
        w = 1 - 0.45 * fx01() ** 2,
        v = fxr(0.1, 0.3) / h;
      FX.put(13, lerp(a[0], b[0], w) - x * t, lerp(a[1], b[1], w) - y * t, lerp(a[2], b[2], w) - z * t, x * v + fxr(-0.5, 0.5), y * v + fxr(-0.3, 0.7), z * v + fxr(-0.5, 0.5), fxr(0.2, 0.6), fxr(0.002, 0.0055), 0.0015, -5, 2.6, 1, 1, 1, 0.6, -0.22, 0.09, 0, 0, 0, 0);
    }
  }
  step(dt) {
    for (const q of this.s) q.t += dt;
    while (this.s.length && this.s[0].t > this.life) this.s.shift();
  }

  at(w, i, t, i0, i1, r) {
    const S = this.s,
      a = S[max(i - 1, i0)][w],
      b = S[i][w],
      c = S[min(i + 1, i1)][w],
      d = S[min(i + 2, i1)][w];
    for (let k = 0; k < 3; k++) r[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
  }
  draw(com) {
    const S = this.s,
      n = S.length,
      B = FX.tb,
      [a, b] = WAKE;
    let m = 0,
      p = null;
    for (let i0 = 0, i1 = 0; i0 < n - 1; i0 = i1 + 1) {
      for (i1 = i0; i1 < n - 1 && !S[i1].end; ) i1++;
      const from = m,
        last = S[i1],
        gone = last.end ? 1.6 * min(1, last.t / 0.05) : 0;
      for (let i = i0; i < i1; i++)
        for (let k = 0; k < (i === i1 - 1 ? 6 : 5) && m < 200; k++, m++) {
          const t = k / 5,
            o = m * 12,

            tip = min(1, (i - i0 + t) / 1.6 + 0.1) * (gone > 0 ? min(1, (i1 - i - t) / gone) : 1);
          this.at('a', i, t, i0, i1, a);
          this.at('b', i, t, i0, i1, b);
          B[o] = a[0];
          B[o + 1] = a[1];
          B[o + 2] = a[2];
          B[o + 6] = b[0];
          B[o + 7] = b[1];
          B[o + 8] = b[2];
          B[o + 3] = B[o + 9] = this.sd;
          B[o + 4] = B[o + 10] = 1 - (1 - lerp(S[i].t, S[i + 1].t, t) / this.life) * lerp(S[i].k, S[i + 1].k, t) * tip;
          B[o + 5] = 0;
          B[o + 11] = 1;
        }
      if (m - from < 2) continue;
      if (!p) {
        p = com(R.P.trail).set('uCol', this.c).set('uCol2', this.c2);
        gl.bindVertexArray(FX.tvao);
        gl.bindBuffer(gl.ARRAY_BUFFER, FX.tvb);
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, from * 48, B, from * 12, (m - from) * 12);
      gl.drawArrays(gl.TRIANGLE_STRIP, from * 2, (m - from) * 2);
    }
  }
}
