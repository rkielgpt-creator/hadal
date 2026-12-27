// ───────────────────────── effects: particles, trails, flames, ambient drift, effect surfaces ─────────────────────────
const MAXP = 1500,
  FLAME_COLD = [0.2, 0.95, 1.05],
  FLAME_WARM = [1.5, 0.62, 0.16],
  FLAME_AT = [0, 0, 0],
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
      this.tb = new Float32Array(200 * 2 * 8);
      this.tvb = gl.createBuffer();
      this.tvao = gl.createVertexArray();
      gl.bindVertexArray(this.tvao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.tvb);
      gl.bufferData(gl.ARRAY_BUFFER, this.tb.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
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
    // o: {p,v,t(ype),s(ize),s1(end size),c[r,g,b],a(lpha 0=additive),l(ife),g(ravity),d(rag),st(retch),r(ot),w(spin),up(delay before gravity flips),fl(oor),cool(s from white to red),th(ickness of a thread, t 10)}
    add(o) {
      if (this.list.length > MAXP - 260) return;
      o.t0 = o.l;
      o.sd = random();
      o.r = o.r === undefined ? rnd(TAU) : o.r;
      o.p = o.p.slice();
      o.v = o.v ? o.v.slice() : [0, 0, 0];
      this.list.push(o);
      return o;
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
        B[k + 5] = c[1] * (o.cool ? f * f : f); // what burns goes from white through yellow to red
        B[k + 6] = c[2] * (o.cool ? f * f * f : f);
        B[k + 7] = (o.a || 0) * f;
        B[k + 8] = v[0];
        B[k + 9] = v[1];
        B[k + 10] = v[2];
        B[k + 11] = o.st || 0;
        B[k + 12] = o.t || 0;
        B[k + 13] = o.r;
        B[k + 14] = o.t === 5 || fire ? u : o.t === 10 ? o.th : 1;
        B[k + 15] = o.sd;
      }
      // standing flames near the camera, each with its own soft halo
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
        // a still light (glowing fruit, a lamp behind glass) has the halo without the tongue, and breathes with the kelp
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
            const t = R.t * 0.11 + sd + i / K, u = t % 1, n = Math.floor(t) + i * 7.3 + sd * 40, r = q.s * (0.75 + 5.2 * u), w = u * u * 3.4 * blow,
              p = [q.p[0] + sin(way) * w + sin(n * 5.1) * r * 0.22, q.p[1] + q.s * 0.4 + 8.5 * u * (1 - 0.3 * u), q.p[2] + cos(way) * w + cos(n * 3.7) * r * 0.22],
              hot = smooth(0.16, 0, u);
            push(p, r, 0.012 + hot * 0.5, 0.011 + hot * 0.12, 0.012 + hot * 0.016, 0.8 * k * smooth(0, 0.07, u) * smooth(1, 0.45, u), 0, 0, 0, 0, 1, n + R.t * 0.12, 1, (n * 0.377) % 1);
          }
        }
      }
      for (const g of this.glows || []) push(g.p, g.s, g.c[0], g.c[1], g.c[2], 0, 0, 0, 0, 0, g.t || 0, g.r || 0, 1, 0.5);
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
    // grains of what was struck, burning as they fly: thin, many, fast at first and soon held back, white and then red. They go the way of the blow. No star over the
    // place: a small glow, gone in three frames. Of a blow that is being struck just here Impact knows more: soft things give none at all
    sparks(p, n = 14, dir = [0, 1, 0], c = [3.2, 1.7, 0.6], sp = 6, star = 0.42) {
      const b = Impact.at(p);
      if (b) {
        if (!b.hard) return;
        dir = vnorm([dir[0] * 0.4 + b.v[0] + b.n[0] * 0.5, dir[1] * 0.4 + b.v[1] + b.n[1] * 0.5 + 0.1, dir[2] * 0.4 + b.v[2] + b.n[2] * 0.5]);
      }
      const m = (n * this.q * 1.3) | 0,
        fl = max(0, World.height(p[0], p[2])) + 0.012;
      for (let i = 0; i < m; i++) {
        const k = sp * (0.2 + 1.5 * random() ** 1.6),
          e = (0.2 + 0.5 * random()) * k, // most of them close to its way, some far off it
          s = 0.0013 + 0.0026 * random() ** 2,
          h = rnd(0.8, 2.6);
        this.add({
          p,
          v: [dir[0] * k + rnd(-e, e), dir[1] * k + rnd(-e, e) + rnd(0, 0.12 * sp), dir[2] * k + rnd(-e, e)],
          t: 2,
          s,
          c: [c[0] * h, c[1] * h, c[2] * h],
          l: 0.1 + 0.5 * random() ** 1.5,
          g: -8,
          d: rnd(2.6, 5),
          st: rnd(0.0035, 0.0085) / s,
          fl,
          cool: 1,
        });
      }
      if (n > 3) this.add({ p, t: 0, s: star * 0.24, s1: star * 0.1, c: vmul(c, 0.3), l: 0.06 });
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
    // glowing grains, most of them very small and a few not, that go out through red. A soft ball of light is what a lamp looks like, not an ember
    embers(p, n = 10, sp = 1, c = [2.6, 1.1, 0.3]) {
      n = (n * this.q) | 0;
      const cool = c[0] > c[1] && c[1] > c[2] ? 1 : 0;
      for (let i = 0; i < n; i++) {
        const s = 0.004 + 0.0065 * random() ** 3,
          h = rnd(1.4, 3);
        this.add({
          p: [p[0] + rnd(-0.1, 0.1), p[1] + rnd(-0.1, 0.1), p[2] + rnd(-0.1, 0.1)],
          v: [rnd(-1, 1) * sp, rnd(0.1, 1.4) * sp, rnd(-1, 1) * sp],
          t: 0,
          st: 0.3,
          s,
          c: [c[0] * h, c[1] * h, c[2] * h],
          cool,
          l: rnd(0.5, 1.6),
          g: 0.7,
          d: 1.8,
          sw: 3,
        });
      }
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
  // what a blade leaves in the water behind it (FS_TRAIL); sampled finely so arcs stay round
  constructor(o = {}) {
    this.s = [];
    this.o = o;
    this.on = 0;
    this.life = o.life || 0.2;
    this.c = o.c || [0.55, 1.15, 1.25];
    this.c2 = o.c2 || [0.08, 0.35, 0.42];
    this.sd = random();
    this.l = this.sd * 40; // how far it has come (m)
    this.wet = 0; // how much blood is on the blade now, and
    this.film = [0, 0, 0, 0]; // how that looks as a film: its colour, how much it hides,
    this.glow = 0; // and whether it shines by itself
  }
  add(a, b, on) {
    const S = this.s,
      q = S[S.length - 1];
    this.now = on;
    if (!on) {
      if (q && !q.end) q.end = 1;
      return;
    }
    if (q && !q.end) {
      const d = vdist(q.b, b);
      if (d < 0.006) {
        // held up by a hit it goes nowhere: no new place, the last one stays young
        vcopy(q.a, a);
        vcopy(q.b, b);
        q.t = 0;
        q.w = max(q.w, this.wet);
        return;
      }
      this.l += d;
      if (random() < min(0.9, d * 2.4) * FX.q * 0.5) this.bubble(a, b, q);
    }
    S.push({ a: a.slice(), b: b.slice(), t: 0, k: on, l: this.l, w: this.wet });
  }
  // the point of a blade tears the water: a few small bubbles are left turning where it went by
  bubble(a, b, q) {
    const u = rnd(0, 0.45) ** 1.5,
      p = vlerp(b, a, u);
    FX.add({
      p: [p[0] + rnd(-0.03, 0.03), p[1] + rnd(-0.03, 0.03), p[2] + rnd(-0.03, 0.03)],
      v: [(b[0] - q.b[0]) * 2.4 + rnd(-0.2, 0.2), (b[1] - q.b[1]) * 2.4 + rnd(-0.1, 0.3), (b[2] - q.b[2]) * 2.4 + rnd(-0.2, 0.2)],
      t: 8,
      s: rnd(0.004, 0.011),
      c: vmul(R.fogB || [0.05, 0.14, 0.15], rnd(1.2, 2.6)),
      l: rnd(0.35, 0.9),
      g: 1.3,
      d: 3.4,
      sw: 1.6,
      hold: 1,
    });
  }
  step(dt) {
    for (const q of this.s) q.t += dt;
    while (this.s.length && this.s[0].t > this.life) this.s.shift();
    // the colour it was given for this frame, before what is on the blade is mixed into it (GoreHero.step): that is a film of its own here
    this.cA = this.c;
    if (G.player && G.player.trail === this && typeof GoreHero !== 'undefined') {
      const g = GoreHero,
        b = g.redOf;
      this.wet = b ? max(min(1, max(0, g.red || 0) * 1.6), g.coat ? 0.4 * g.coat.k : 0) : 0;
      if (this.wet > 0.01) {
        const L = spillLook(b),
          k = L.share > 0.7 ? 1 : 0; // of the two kinds of thread in it the one there is more of
        for (let i = 0; i < 3; i++) this.film[i] = L.near[k * 3 + i];
        this.film[3] = min(0.95, 0.12 + L.k[k] / 900);
        this.glow = L.k[3] * (b.is === 'brine' ? 0 : 1);
      }
    }
  }
  draw(com) {
    const S = this.s,
      n = S.length;
    if (n < 2) return;
    const B = FX.tb,
      sub = 5;
    let m = 0,
      st = 0,
      p = null;
    const at = [];
    for (let e = 0; e < n; e++) {
      if (!S[e].end && e !== n - 1) continue;
      const i0 = st,
        i1 = e,
        from = m;
      st = e + 1;
      for (let i = i0; i < i1; i++)
        for (let k = 0; k < sub + (i === i1 - 1 ? 1 : 0) && m < 198; k++) {
          const t = k / sub,
            q0 = S[max(i - 1, i0)],
            q1 = S[i],
            q2 = S[i + 1],
            q3 = S[min(i + 2, i1)],
            // it comes to a point at both ends, instead of being cut off square; at the blade itself it goes on
            tip = min(1, (i - i0 + t) / 1.6 + 0.1) * (S[i1].end ? min(1, (i1 - i - t) / 2.6) : 1),
            age = 1 - (1 - lerp(q1.t, q2.t, t) / this.life) * lerp(q1.k, q2.k, t) * tip,
            l = lerp(q1.l, q2.l, t),
            w = lerp(q1.w, q2.w, t);
          for (let side = 0; side < 2; side++) {
            const o = (m * 2 + side) * 8,
              a = side ? q0.b : q0.a,
              b = side ? q1.b : q1.a,
              c = side ? q2.b : q2.a,
              d = side ? q3.b : q3.a;
            for (let x = 0; x < 3; x++)
              B[o + x] = 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t);
            B[o + 3] = l;
            B[o + 4] = age;
            B[o + 5] = side;
            B[o + 6] = w;
            B[o + 7] = 0;
          }
          m++;
        }
      if (m > from) at.push(from * 2, (m - from) * 2);
    }
    if (!m) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, FX.tvb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, B, 0, m * 16);
    p = com(R.P.trail);
    p.set('uCol', this.cA || this.c)
      .set('uFilm', this.film)
      .set('uGl', this.glow)
      .set('uSc', Spill.behind())
      .set('uLens', R.q > 0 ? 0.2 : 0);
    gl.bindVertexArray(FX.tvao);
    for (let i = 0; i < at.length; i += 2) gl.drawArrays(gl.TRIANGLE_STRIP, at[i], at[i + 1]);
  }
}
