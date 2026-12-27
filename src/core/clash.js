// ───────────────────────── everything else that collides: the blade against stone, ground and water; candles, jars and crates; feet; falls ─────────────────────────
// how far p is from the blade from a along d (length2 is d·d): worked out once a stroke for all the pieces and wicks it may touch
function bladeGap(p, a, d, length2) {
  const u = sat(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / length2);
  return hypot(p[0] - (a[0] + d[0] * u), p[1] - (a[1] + d[1] * u), p[2] - (a[2] + d[2] * u));
}
const Clash = {
  key: null, // the stroke going on now
  dug: null, // where its tip first touched the ground
  rung: null, // walls it has already struck
  n: 0,
  // what the ground is made of here. The world may know (World.mat); otherwise paving is stone and the shallows are silt
  ground(x, z, g) {
    const m = World.mat ? World.mat(x, z) : 0;
    return typeof m === 'string' && MATTER[m] ? m : g < -0.02 ? 'silt' : 'stone';
  },
  // the hero's edge has moved from (a0,b0) to (a1,b1) and met nothing alive
  edge(p, a0, b0, a1, b1, dt, big) {
    if (this.key !== p.hits) {
      this.key = p.hits;
      this.dug = null;
      this.rung = new Set();
      this.n = 0;
    }
    const v = vmul(vsub(b1, b0), 1 / max(dt, 1e-4)),
      s = vlen(v);
    if (s < 2.5) return;
    this.floor(b0, b1, v, s, big);
    this.walls(p, a0, b0, a1, b1, v, s, big);
    const d = vsub(b1, a1),
      length2 = vdot(d, d) || 1;
    this.wicks(a1, b1, d, length2, v);
    // things lying about are knocked on by it
    for (const q of Debris.pieces)
      if (q.t > 0.5 && !this.rung.has(q) && bladeGap(q.x, a1, d, length2) < q.r * 0.8 + 0.08) {
        this.rung.add(q);
        const k = clamp(0.25 / q.r, 0.3, 1.4);
        for (let c = 0; c < 3; c++) {
          q.v[c] += v[c] * 0.16 * k + (c === 1 ? 1.2 * k : 0);
          q.w[c] += rnd(-6, 6) * k;
        }
        q.rest = q.still_ = 0;
        if (q.wetT > 0) Spill.burst(q.x, vnorm(v), { blood: q.blood, amount: 0.5, speed: 2.5 });
        Snd.play(q.sound || 'thudFlesh', { p: q.x, v: 0.6, r: rnd(0.9, 1.1) });
      }
    for (const t of Debris.things) if (!t.broken && !this.rung.has(t) && t.near(b1, 1.6)) this.thing(t, a0, b0, a1, b1, v, big);
  },
  floor(b0, b1, v, s, big) {
    const K = 5;
    for (let k = 1; k <= K; k++) {
      const x = lerp(b0[0], b1[0], k / K),
        y = lerp(b0[1], b1[1], k / K),
        z = lerp(b0[2], b1[2], k / K),
        g = World.height(x, z);
      if (g < 0 && y < 0.02 && this.n < 26) {
        // through the water: a sheet of it goes with the blade
        this.n++;
        R.splash(x, z, 0.12, -0.05);
        const id = Spill.id('water');
        for (let i = 0; i < 2 * Spill.q; i++) Spill.bead(id, x, 0.03, z, v[0] * rnd(0.15, 0.4) + rnd(-0.5, 0.5), rnd(0.8, 2.6), v[2] * rnd(0.15, 0.4) + rnd(-0.5, 0.5), rnd(0.003, 0.009), 1.4, 2);
      }
      if (y > g + 0.035) {
        if (this.dug) this.scar(big);
        continue;
      }
      const m = this.ground(x, z, g),
        M = MATTER[m],
        at = [x, max(g, 0) + 0.02, z];
      if (!this.dug) {
        this.dug = { a: [x, z], b: [x, z], m };
        Snd.play(M.hard > 0.5 ? 'scrapeStone' : 'cutCloth', { p: at, v: 0.6, r: rnd(0.9, 1.1) });
        G.shake(0.1);
      }
      this.dug.b[0] = x;
      this.dug.b[1] = z;
      if (g < -0.05) continue;
      if (M.hard > 0.5) {
        FX.sparks(at, 3, vnorm([v[0], abs(v[1]) * 0.3 + 2, v[2]]), [3.4, 1.8, 0.6], 4 + min(6, s * 0.3));
        if (random() < 0.5) Debris.throwChips(at, [0, 1, 0], m, 1, null, v);
      } else FX.dust(at, 2, 0.3);
    }
    if (this.dug) {
      const d = this.dug;
      if (hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]) > 0.5) this.scar(big);
    }
  },
  // the line the tip has drawn becomes a groove in the ground
  scar(big) {
    const d = this.dug,
      dx = d.b[0] - d.a[0],
      dz = d.b[1] - d.a[1],
      l = hypot(dx, dz);
    this.dug = null;
    if (l < 0.05) return;
    const w = big ? 0.11 : 0.07;
    Stains.add((d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2, w, { kind: 'groove', col: d.m === 'silt' ? [0.02, 0.022, 0.02] : [0.05, 0.05, 0.048], dir: atan2(dz, dx), long: max(1.2, (l / 2 + 0.05) / w / 1.4), k: 0.9 });
  },
  // pillars, trunks, walls: World.solids are circles on the ground
  walls(p, a0, b0, a1, b1, v, s, big) {
    const dx = b1[0] - a1[0],
      dz = b1[2] - a1[2],
      A = dx * dx + dz * dz;
    if (A < 1e-6) return;
    // only what stands in the tip's square of the world and round it, in the order World.solids has them (all of them, if something breakable
    // has been added since)
    for (const q of World.blockers(b1[0], b1[2], 1.6)) {
      if (abs(q[0] - b1[0]) > q[2] + 1.6 || abs(q[1] - b1[2]) > q[2] + 1.6 || this.rung.has(q)) continue;
      const ox = a1[0] - q[0],
        oz = a1[2] - q[1],
        B = ox * dx + oz * dz,
        C = ox * ox + oz * oz - q[2] * q[2],
        D = B * B - A * C;
      if (D < 0 && C > 0) continue;
      const u = (-B - Math.sqrt(max(0, D))) / A;
      if (C > 0 && (u < 0 || u > 1)) continue;
      const w = C > 0 ? 0 : hypot(p.pos[0] - q[0], p.pos[2] - q[1]) || 1, // so close that the hilt is past its face: he struck it right in front of him
        at = C > 0 ? vlerp(a1, b1, u) : [q[0] + ((p.pos[0] - q[0]) / w) * q[2], lerp(a1[1], b1[1], 0.2), q[1] + ((p.pos[2] - q[1]) / w) * q[2]];
      if (q[3] !== undefined && at[1] > q[3]) continue; // over the top of it
      const n = vnorm([at[0] - q[0], 0, at[2] - q[1]]),
        m = q[4] && MATTER[q[4]] ? q[4] : 'stone',
        M = MATTER[m],
        T = [-n[2], 0, n[0]];
      this.rung.add(q);
      FX.sparks(at, M.hard > 0.5 ? (big ? 22 : 12) : 2, vnorm(vadd(vmul(n, 0.8), vmul(v, 0.05))), [3.6, 1.9, 0.7], 6);
      Debris.throwChips(at, n, m, big ? 9 : 5, null, v);
      FX.dust(at, 3, 0.25);
      WallMarks.groove(at, n, atan2(v[1], vdot(v, T)), clamp(s * 0.022, 0.12, 0.4));
      Snd.play(m === 'wood' ? 'strikeWood' : 'strikeStone', { p: at, v: big ? 1 : 0.7, r: rnd(0.92, 1.08) });
      G.shake(big ? 0.3 : 0.16);
      if (Input.buzz) Input.buzz(big ? 45 : 22);
      const r = (p.mo && p.mo.recoil) || p.recoil;
      if (r) r.v -= big ? 9 : 6;
      if (q.hit) q.hit({ p: at, v, big, by: p }); // some of them have an answer
    }
  },
  // candle flames in the way go out, with a thread of smoke and a splash of wax
  wicks(a1, b1, d, length2, v) {
    for (const f of FX.flames) {
      if (f.s > 0.1 || f.out || abs(f.p[0] - b1[0]) > 1.7 || abs(f.p[2] - b1[2]) > 1.7) continue;
      if (bladeGap(f.p, a1, d, length2) > 0.17) continue;
      f.out = 1;
      f.was = f.on === undefined ? 1 : f.on;
      f.on = 0;
      for (let i = 0; i < 3; i++) FX.add({ p: f.p, v: [v[0] * 0.03 + rnd(-0.1, 0.1), rnd(0.3, 0.7), v[2] * 0.03 + rnd(-0.1, 0.1)], t: 1, s: 0.03, s1: rnd(0.12, 0.2), c: [0.08, 0.085, 0.09], a: 0.35, l: rnd(1, 2), d: 1, sw: 1.5 });
      Spill.burst(f.p, vnorm([v[0], 3, v[2]]), { blood: 'wax', amount: 0.25, speed: 2 });
      Snd.play('snuff', { p: f.p, v: 0.6, r: rnd(0.9, 1.2) });
    }
  },
  thing(t, a0, b0, a1, b1, v, big) {
    // a breakable: does the edge cross its middle?
    const h = Math.min(0.5, t.h / 2),
      c = [t.p[0], t.p[1] + t.h / 2, t.p[2]],
      r = G.sweep(a0, b0, a1, b1, [[[c[0], c[1] - h, c[2]], [c[0], c[1] + h, c[2]], t.r]], 0.05);
    if (!r) return;
    this.rung.add(t);
    t.hurt(big ? 40 : 20, { p: r.p, v, big });
  },
  // the edge is done with this stroke
  rest() {
    if (this.dug) this.scar(false);
  },
};
// ───────────────────────── breakable things ─────────────────────────
class Breakable {
  // o: {mesh, m | p + yaw + s, r, h, matter, hp, em, holds: what spills from it, on(h): when it breaks}
  constructor(o) {
    Object.assign(this, { r: 0.3, h: 0.6, matter: 'wood', hp: 18, em: 1, yaw: 0, s: 1 }, o);
    this.m = o.m || m4trs(this.p, qaxis(0, 1, 0, this.yaw), this.s);
    this.p = o.p || [this.m[12], this.m[13], this.m[14]];
    this.act = { mesh: this.mesh, m: this.m, em: this.em, rim: 0.05 };
    this.jolt = 0;
    if (o.solid !== false) World.solids.push((this.solid = [this.p[0], this.p[2], this.r * 0.8, this.p[1] + this.h, this.matter]));
  }
  near(p, d) {
    return abs(p[0] - this.p[0]) < this.r + d && abs(p[2] - this.p[2]) < this.r + d;
  }
  hurt(d, h) {
    const M = MATTER[this.matter] || MATTER.wood;
    this.hp -= d;
    Debris.throwChips(h.p, vnorm(vmul(h.v, -1)), this.matter, 5);
    if (this.hp > 0) {
      Snd.play(M.old, { p: h.p, v: 0.7 });
      this.jolt = 1;
      return;
    }
    this.break(h);
  }
  // it comes apart along planes that pass near where it was struck
  break(h) {
    if (this.broken) return;
    this.broken = true;
    if (this.solid) {
      const i = World.solids.indexOf(this.solid);
      if (i >= 0) World.solids.splice(i, 1);
    }
    const name = { wood: 'breakCrate', glass: 'breakJar', wax: 'breakCandle', shell: 'breakPot', stone: 'breakPot', bone: 'breakPot' }[this.matter] || 'breakCrate';
    Snd.play(name, { p: this.p, v: 0.9, r: rnd(0.92, 1.08) });
    Shatter.go(this, h);
    Debris.throwChips(h.p, vnorm(h.v), this.matter, 14, null, h.v);
    if (this.holds) {
      const c = [this.p[0], this.p[1] + this.h * 0.4, this.p[2]];
      Spill.burst(c, vnorm(h.v), { blood: this.holds, amount: 2, speed: 2.2, wide: 0.8 });
      Stains.pool(this.p[0], this.p[2], this.r * 1.6, this.holds, 3);
    }
    FX.dust(this.p, 6, this.r * 1.4);
    if (this.on) this.on(h);
  }
  remove() {
    this.broken = true;
    if (this.solid) {
      const i = World.solids.indexOf(this.solid);
      if (i >= 0) World.solids.splice(i, 1);
      this.solid = null;
    }
    const i = Debris.things.indexOf(this);
    if (i >= 0) Debris.things.splice(i, 1);
  }
}
// ───── parting a plain mesh into lumps
const Shatter = {
  // the baker's vertices of a static mesh, given one bone so the rest of the machinery can use them
  soup(mesh) {
    if (mesh.soup) return mesh.soup;
    const n = mesh.n,
      st = mesh.st,
      u = new Uint8Array(n * st),
      big = mesh.itype === gl.UNSIGNED_INT,
      ix = big ? new Uint32Array(mesh.k) : new Uint16Array(mesh.k),
      o = new Uint8Array(n * 28);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb);
    gl.getBufferSubData(gl.ARRAY_BUFFER, 0, u);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
    gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, ix);
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < 20; c++) o[i * 28 + c] = u[i * st + c];
      o[i * 28 + 24] = 255;
    }
    return (mesh.soup = { u8: o, ix, n, k: mesh.k, lo: mesh.lo, ext: mesh.ext });
  },
  // one lump in two along side = 0; both get a face there
  halve(s, side, o) {
    const A = new CarveMesh(s.lo, s.ext),
      B = new CarveMesh(s.lo, s.ext),
      ta = new Map(),
      tb = new Map(),
      loops = new Map(),
      put = (X, m, v) => {
        let q = m.get(v);
        if (q === undefined) m.set(v, (q = X.copy(s.u8, v)));
        return q;
      };
    for (let t = 0; t < s.k; t += 3) {
      let a = s.ix[t],
        b = s.ix[t + 1],
        c = s.ix[t + 2];
      const m = (side[a] > 0 ? 1 : 0) + (side[b] > 0 ? 1 : 0) + (side[c] > 0 ? 1 : 0);
      if (m === 3) B.tri(put(B, tb, a), put(B, tb, b), put(B, tb, c));
      else if (m === 0) A.tri(put(A, ta, a), put(A, ta, b), put(A, ta, c));
      else {
        const lone = m === 1 ? (side[a] > 0 ? 0 : side[b] > 0 ? 1 : 2) : side[a] <= 0 ? 0 : side[b] <= 0 ? 1 : 2;
        if (lone === 1) [a, b, c] = [b, c, a];
        else if (lone === 2) [a, b, c] = [c, a, b];
        const u = side[a] / (side[a] - side[b]),
          v = side[a] / (side[a] - side[c]),
          X = m === 1 ? B : A,
          Y = m === 1 ? A : B,
          tx = m === 1 ? tb : ta,
          ty = m === 1 ? ta : tb,
          e = X.mid(s.u8, a, b, u),
          f = X.mid(s.u8, a, c, v);
        X.tri(put(X, tx, a), e, f);
        const g = Y.mid(s.u8, a, b, u),
          h = Y.mid(s.u8, a, c, v),
          b2 = put(Y, ty, b),
          c2 = put(Y, ty, c);
        Y.tri(g, b2, c2);
        Y.tri(g, c2, h);
        Carve.seg(loops, 0, X, e, f);
      }
    }
    for (const p of loops.values()) {
      Carve.face(A, p, o.c, o.n, 0, o, 1);
      Carve.face(B, p, o.c, vmul(o.n, -1), 0, o, -1);
    }
    const out = [A, B].map(X => ({ u8: X.b.slice(0, X.n * 28), ix: X.ix.slice(0, X.ni), n: X.n, k: X.ni, lo: s.lo, ext: s.ext }));
    A.done();
    B.done();
    return out;
  },
  go(t, h) {
    const s = this.soup(t.mesh),
      M = t.m,
      sc = hypot(M[0], M[1], M[2]) || 1,
      // the blow as the thing itself sees it
      inv = v => [(M[0] * v[0] + M[1] * v[1] + M[2] * v[2]) / (sc * sc), (M[4] * v[0] + M[5] * v[1] + M[6] * v[2]) / (sc * sc), (M[8] * v[0] + M[9] * v[1] + M[10] * v[2]) / (sc * sc)],
      p = inv([h.p[0] - M[12], h.p[1] - M[13], h.p[2] - M[14]]),
      d = vnorm(inv(h.v)),
      inside = { wood: 'wood', glass: 'hollow', wax: 'wax', stone: 'stone', shell: 'stone', bone: 'marrow' }[t.matter] || 'wood',
      room = max(2, min(6, Debris.maxPieces - 2));
    let L = [s];
    const cuts = room > 4 ? 3 : 2;
    for (let i = 0; i < cuts; i++) {
      // the first runs the way the blade went, the others fan out from the same place
      const r = vnorm([rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)]),
        n = vnorm(vcross(d, i === 0 ? vnorm(vadd(r, [0, 0.6, 0])) : r)),
        c = vadd(p, vmul(vadd(vmul(d, rnd(0.02, t.r * 0.9)), vmul(r, t.r * 0.3)), 1 / sc)),
        next = [];
      for (const q of L) {
        if (next.length + 1 >= room) {
          next.push(q);
          continue;
        }
        const side = new Float32Array(q.n),
          W = CarveMesh.w16(q.u8),
          e = q.ext / 65535;
        let a = 0;
        for (let v = 0; v < q.n; v++) {
          const x = q.lo[0] + W[v * 14] * e,
            y = q.lo[1] + W[v * 14 + 1] * e,
            z = q.lo[2] + W[v * 14 + 2] * e;
          side[v] = (x - c[0]) * n[0] + (y - c[1]) * n[1] + (z - c[2]) * n[2] + (Math.sin(x * 31 + i) * Math.sin(y * 29) * Math.sin(z * 33) * 0.02) / sc;
          if (side[v] > 0) a++;
        }
        if (a < 4 || a > q.n - 4) next.push(q);
        else next.push(...this.halve(q, side, { c, n, inside: { is: inside }, matter: t.matter, seed: random() }));
      }
      L = next;
    }
    for (const q of L) this.lump(t, q, h, M, sc);
  },
  lump(t, q, h, M, sc) {
    if (q.k < 12) return;
    while (Debris.pieces.length >= Debris.maxPieces) Debris.pieces.shift().free();
    const slot = PieceBones.take(1);
    if (!slot) return;
    const B = new CarveMesh(q.lo, q.ext);
    B.b.set(q.u8);
    B.n = q.n;
    B.ix.set(q.ix);
    B.ni = q.k;
    const W = B.u16,
      e = q.ext / 65535,
      X = [0, 0, 0],
      P = [];
    for (let v = 0; v < q.n; v++) {
      B.b[v * 28 + 20] = slot.from;
      const p = m4pt(M, [q.lo[0] + W[v * 14] * e, q.lo[1] + W[v * 14 + 1] * e, q.lo[2] + W[v * 14 + 2] * e]);
      P.push(p);
      for (let c = 0; c < 3; c++) X[c] += p[c] / q.n;
    }
    const pts = [];
    let r = 0;
    for (const d of PIECE_CORNERS) {
      let b = P[0],
        bv = -1e9;
      for (const p of P) {
        const v = (p[0] - X[0]) * d[0] + (p[1] - X[1]) * d[1] + (p[2] - X[2]) * d[2];
        if (v > bv) {
          bv = v;
          b = p;
        }
      }
      pts.push(b[0] - X[0], b[1] - X[1], b[2] - X[2]);
      r += bv / PIECE_CORNERS.length;
    }
    r = max(0.02, r);
    // lend its matrix to the bone line for the moment the piece reads it
    const o = (slot.row * MAXB + slot.from) * 12,
      R_ = R.bones;
    for (let k = 0; k < 3; k++) {
      R_[o + k * 4] = M[k];
      R_[o + k * 4 + 1] = M[4 + k];
      R_[o + k * 4 + 2] = M[8 + k];
      R_[o + k * 4 + 3] = M[12 + k];
    }
    const mesh = B.mesh(q.ext, null);
    B.done();
    const away = vnorm([X[0] - h.p[0] + 0.001, 0.15, X[2] - h.p[2]]),
      s = clamp(0.25 / r, 0.5, 1.6);
    Debris.pieces.push(
      new BodyPiece({
        mesh,
        hide: null,
        bones: slot,
        map: [slot.from],
        src: slot.row,
        x: X,
        pts,
        r,
        v: [h.v[0] * 0.14 * s + away[0] * rnd(0.6, 1.8), rnd(0.8, 2.2) * s, h.v[2] * 0.14 * s + away[2] * rnd(0.6, 1.8)],
        w: [rnd(-7, 7) * s, rnd(-7, 7) * s, rnd(-7, 7) * s],
        matter: t.matter,
        sound: { wood: 'thudWood', stone: 'thudStone', shell: 'thudShell', bone: 'thudShell', glass: 'thudShell' }[t.matter] || 'thudWood',
        blood: SPILLS.dust,
        wetT: 0,
        floats: t.matter === 'wood' || t.matter === 'wax' ? 1.6 : 0.4,
        life: 30,
        act: { mesh, skin: 1, row: slot.row, b0: slot.from, em: t.em, rim: 0.05, two: 1 },
      }),
    );
  },
};
