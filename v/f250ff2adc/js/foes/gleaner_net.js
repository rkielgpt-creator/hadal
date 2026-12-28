// ───────────────────────── the net a Gleaner throws ─────────────────────────
// Lead round its edge, and a line to its middle. In the hand it hangs like a wet sleeve. Thrown it turns, and opens because it turns, and comes down over whatever is
// there: cord by cord, over his head and down round him. Then the line comes tight. The sculpture is tools/baker/models/gleaner/cast.mjs: its middle, three rings of
// eight joints, and fourteen links of line, which are drawn out to any length.
const NET_JOINTS = 25,
  NET_TIES = (() => {
    const at = (ring, i) => (ring < 0 ? 0 : 1 + ring * 8 + (i & 7)),
      L = [];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) L.push([at(k - 1, i), at(k, i), 0.45], [at(k, i), at(k, i + 1), 2 * 0.45 * (k + 1) * sin(PI / 8)]);
    return L;
  })();
class CastNet {
  constructor(foe, assets) {
    this.foe = foe;
    this.rest = assets.gleanerCastRig;
    this.act = { mesh: assets.gleanerCast, skin: 1, row: -1, em: 0, rim: 0.6, hide: true, numb: true, noRefl: true };
    this.act.two = true;
    this.p = this.rest.map(p => p.slice());
    this.q = this.rest.map(p => p.slice()); // where each joint was a moment ago
    this.hand = [0, 0, 0]; // the end of the line
    this.how = ''; // put away. Then: fist, flies, lies, home
    this.t = 0;
    this.grow = 0;
    this.has = false; // the hero is in it
    this.miss = 0; // seconds in which it goes round nobody
  }
  get free() {
    return !this.how && R.rowsFree() > 3;
  }
  become(how) {
    this.how = how;
    this.t = 0;
  }
  // out of the folds of the big one, into the hand
  take(hand) {
    if (!this.free) return false;
    this.act.row = R.takeRow();
    this.grow = 0.1;
    this.miss = 0;
    vcopy(this.hand, hand);
    for (let i = 0; i < this.p.length; i++) {
      vcopy(this.p[i], hand);
      vcopy(this.q[i], hand);
    }
    this.become('fist');
    return true;
  }
  // at a place on the floor
  throwTo(at) {
    if (this.how !== 'fist') return false;
    this.from = this.p[0].slice();
    this.to = at;
    const d = dist2(this.from, at);
    this.fly = 0.4 + 0.055 * d;
    this.turn = rnd(TAU);
    this.become('flies');
    return true;
  }
  // the hero is out of it
  lose() {
    if (!this.has) return;
    this.has = false;
    this.miss = 1.2;
    if (G.player.mired && G.player.mired.by === this) G.player.mired = null;
  }
  // hauled home, if anyone still has the other end
  home() {
    if (this.how !== 'lies') return;
    this.lose();
    this.reach = max(0.6, vdist(this.p[0], this.hand));
    this.become('home');
  }
  put() {
    this.lose();
    this.how = '';
    this.act.hide = true;
    if (this.act.row > 0) R.freeRow(this.act.row);
    this.act.row = -1;
  }
  // where joint i is on its way through the air, a share u of it
  aloft(i, u) {
    const A = this.from,
      B = this.to,
      // up and over, and it is above his head when it is open
      x = lerp(A[0], B[0], u),
      z = lerp(A[2], B[2], u),
      y = lerp(A[1], B[1] + 1.5, u) + 0.75 * sin(PI * min(1, u * 1.05)),
      r = this.rest[i],
      ring = i ? 1 + ((i - 1) >> 3) : 0,
      wide = lerp(0.13, 1.02, smooth(0.02, 0.8, u - 0.03 * ring)),
      a = this.turn + 6.5 * u - 0.16 * ring,
      dir = vnorm([B[0] - A[0], 0, B[2] - A[2]]),
      px = (cos(a) * r[0] + sin(a) * r[2]) * wide,
      pz = (cos(a) * r[2] - sin(a) * r[0]) * wide,
      along = px * dir[0] + pz * dir[2],
      late = ring * 0.13 * (1 - u); // the leads trail
    return [x + px - dir[0] * late, y - along * 0.3 * (1 - 0.5 * u) - 0.05 * ring * u + 0.05 * sin(u * 14 + i * 2.1) * u, z + pz - dir[2] * late];
  }
  step(dt, hand, dead) {
    if (!this.how || dt <= 0) return;
    const p = this.p,
      q = this.q,
      hero = G.player,
      N = dt > 0.018 ? 3 : 2,
      h = min(dt, 0.04) / N;
    this.t += dt;
    if (!dead) for (let i = 0; i < 3; i++) this.hand[i] = damp(this.hand[i], hand[i], 40, dt);
    else {
      const f = World.height(this.hand[0], this.hand[2]) + 0.02;
      this.hand[1] = max(f, this.hand[1] - 3.5 * dt);
    }
    if (this.how === 'fist') this.grow = min(1, this.grow + dt * 2.6);
    if (this.how === 'flies') {
      const u = min(1, this.t / this.fly),
        k = 1 - exp(-(10 + 60 * u) * dt);
      for (let i = 0; i < NET_JOINTS; i++) {
        const a = this.aloft(i, u),
          o = p[i].slice();
        for (let j = 0; j < 3; j++) p[i][j] += (a[j] - p[i][j]) * k;
        // so that it goes on the way it went
        for (let j = 0; j < 3; j++) q[i][j] = p[i][j] - clamp((p[i][j] - o[j]) / dt, -7, 7) * h;
      }
      if (u >= 0.86) {
        this.become('lies');
        this.met();
      }
    } else {
      const caps = this.has || (this.miss -= dt) <= 0 ? hero.caps() : [],
        mv = [hero.v[0] * h, hero.v[1] * h],
        fist = this.how === 'fist',
        away = this.how === 'home',
        size = fist ? this.grow : away ? lerp(0.35, 1, sat((this.reach - 0.5) / 1.2)) : 1,
        dr = exp(-(fist ? 2.6 : 1.5) * h);
      if (away) {
        // hand over hand
        this.reach = max(0.1, this.reach - dt * (2.2 + 3.4 * abs(sin(this.t * 7))));
        if (this.reach <= 0.3) return this.put();
      }
      const top = this.has ? vadd(hero.rig.P[5], [0, 0.24, 0]) : null,
        low = p.slice(0, NET_JOINTS).map(v => World.height(v[0], v[2]) + 0.014);
      for (let n = 0; n < N; n++) {
        for (let i = 0; i < NET_JOINTS; i++)
          for (let j = 0; j < 3; j++) {
            const v = (p[i][j] - q[i][j]) * dr;
            q[i][j] = p[i][j];
            p[i][j] += v - (j === 1 ? 9.8 * h * h : 0);
          }
        if (fist) vcopy(p[0], this.hand);
        // it is caught on the crown of his helm, and hangs down round him
        if (this.has) for (let j = 0; j < 3; j++) p[0][j] += (top[j] - p[0][j]) * 0.45;
        if (away) {
          const d = vsub(p[0], this.hand),
            l = vlen(d);
          if (l > this.reach) vcopy(p[0], vmad(this.hand, d, this.reach / l));
        }
        const pinned = fist || away;
        for (let it = 0; it < 4; it++) {
          for (const [a, b, long] of NET_TIES) {
            const A = p[a],
              B = p[b],
              dx = B[0] - A[0],
              dy = B[1] - A[1],
              dz = B[2] - A[2],
              l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6,
              L = long * size;
            if (l <= L) continue; // a net only ever holds, it does not push
            const e = (l - L) / l,
              ka = pinned && a === 0 ? 0 : 0.62,
              kb = pinned && a === 0 ? 1 : 0.38;
            A[0] += dx * e * ka;
            A[1] += dy * e * ka;
            A[2] += dz * e * ka;
            B[0] -= dx * e * kb;
            B[1] -= dy * e * kb;
            B[2] -= dz * e * kb;
          }
          // and is never quite nothing, however it is bunched up
          for (let k = 0; k < 3; k++)
            for (let i = 0; i < 4; i++) {
              const A = p[1 + k * 8 + i],
                B = p[5 + k * 8 + i],
                d = [B[0] - A[0] + 1e-4 * (i - 1.5), B[1] - A[1], B[2] - A[2] + 1e-4 * (i - 0.5)],
                l = vlen(d) || 1e-6,
                L = (0.1 + 0.07 * k) * lerp(0.5, 1, size);
              if (l < L) {
                const e = (0.5 * (l - L)) / l;
                for (let j = 0; j < 3; j++) {
                  A[j] += d[j] * e;
                  B[j] -= d[j] * e;
                }
              }
            }
        }
        // over whoever is under it, and on the floor
        for (let i = 0; i < NET_JOINTS; i++) {
          const v = p[i];
          for (const [a, b, r] of caps) {
            const ab = vsub(b, a),
              t = sat(vdot(vsub(v, a), ab) / max(1e-6, vdot(ab, ab))),
              c = vmad(a, ab, t),
              d = vsub(v, c),
              l = vlen(d),
              R0 = r + 0.075;
            if (l < R0 && l > 1e-5) {
              const e = R0 / l;
              v[0] = c[0] + d[0] * e + mv[0] * 0.6;
              v[1] = c[1] + d[1] * e;
              v[2] = c[2] + d[2] * e + mv[1] * 0.6;
              for (let j = 0; j < 3; j++) q[i][j] = lerp(q[i][j], v[j], 0.4);
            }
          }
          if (v[1] < low[i]) {
            v[1] = low[i];
            const grip = away ? 0.12 : 0.5;
            q[i][0] = lerp(q[i][0], v[0], grip);
            q[i][2] = lerp(q[i][2], v[2], grip);
          }
        }
      }
    }
    if (this.has && (hero.dead || hero.held || hero.state === 'roll' || hero.state === 'back' || this.t > 2.1)) {
      if (hero.state === 'roll' || hero.state === 'back') Snd.play('gleanerSlip', { p: hero.pos, v: 0.7 });
      this.lose();
    }
    this.show(dt);
  }
  // it has come down. On whom?
  met() {
    const p = G.player,
      f = this.foe,
      c = this.p[0];
    Snd.play('gleanerNetLand', { p: [c[0], World.height(c[0], c[2]), c[2]] });
    if (dist2(c, p.pos) > 1.08 || abs(p.pos[1] - this.to[1]) > 1.2) return;
    const r = p.takeHit({ dmg: f.moves.cast.dmg * (f.might || 1), kind: 'light', foe: f, parry: false, from: f.pos });
    if (r === 'dodge') this.miss = 1.2;
    if (r !== 'hit' || p.dead) return;
    f.landed++;
    f.mind.tell('landed');
    this.has = true;
    p.mired = { by: this, k: 0.66 };
    Snd.play('gleanerWrap', { p: p.pos, v: 0.8 });
  }
  show(dt) {
    const p = this.p,
      row = this.act.row,
      t = this.t,
      base = this.rest;
    this.act.hide = row < 1;
    if (row < 1) return;
    const out = [0, 0, 0],
      at = (ring, i) => (ring < 0 ? p[0] : p[1 + ring * 8 + (i & 7)]);
    // which way each knot of it lies, from those round it
    const lie = (x, z, spoke) => {
      let y = vcross(z, x);
      if (vlen(y) < 1e-5) y = [0, 1, 0];
      y = vnorm(y);
      let r = vsub(z, vmul(y, vdot(z, y)));
      if (vlen(r) < 1e-5) r = [sin(spoke), 0, cos(spoke)];
      r = vnorm(r);
      return qmul(qbasis(vcross(y, r), y, r), qaxis(0, 1, 0, -spoke));
    };
    R.setBone(row, 0, lie(vsub(at(0, 2), at(0, 6)), vsub(at(0, 0), at(0, 4)), 0), p[0], base[0]);
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 8; i++) {
        const b = 1 + k * 8 + i;
        R.setBone(row, b, lie(vsub(at(k, i + 1), at(k, i + 7)), vsub(at(min(2, k + 1), i), at(k - 1, i)), (i / 8) * TAU), p[b], base[b]);
      }
    // the line, from the net to the hand
    const M = base.length - NET_JOINTS,
      a = p[0],
      b = this.hand,
      l = vdist(a, b),
      sag = this.how === 'lies' ? 0.16 * l : this.how === 'flies' ? 0.07 * l : 0.02,
      wave = this.how === 'flies' ? 0.16 * (1 - 0.6 * min(1, t / this.fly)) : 0.012,
      side = vnorm([b[2] - a[2], 0, a[0] - b[0] + 1e-5]);
    let was = a;
    const L = [];
    for (let i = 1; i <= M; i++) {
      const u = i / M,
        s = 4 * u * (1 - u),
        w = wave * sin(u * 13 - t * 19) * min(1, s * 1.4);
      out[0] = lerp(a[0], b[0], u) + side[0] * w;
      out[2] = lerp(a[2], b[2], u) + side[2] * w;
      out[1] = max(lerp(a[1], b[1], u) - sag * s + w * 0.7, World.height(out[0], out[2]) + 0.012);
      L.push(out.slice());
    }
    for (let i = 0; i < M; i++) {
      const d = vsub(L[min(M - 1, i + 1)], was);
      R.setBone(row, NET_JOINTS + i, qfromTo([0, 1, 0], vlen(d) > 1e-5 ? vnorm(d) : [0, 1, 0]), L[i], base[NET_JOINTS + i]);
      was = L[i];
    }
    void dt;
  }
}
