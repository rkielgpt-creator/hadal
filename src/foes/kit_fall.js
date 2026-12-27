// ───────────────────────── creature kit: falling ─────────────────────────
// Fall: the pose lets go and the body becomes weight. It starts from exactly how the creature stands and moves at that instant, so no two falls match.
// Points at the joints, sticks between them, limits so knees and elbows bend the right way, a floor, and some strength left in the muscles that runs out.
// In this world the drowned do not stay down: turn `grav` round and they go up to the sea, chest first, limbs trailing.

function fallMove(p, q, n, dr, gy, lift, h2) {
  for (let i = 0; i < n; i++) {
    const k = i * 3,
      x = p[k],
      y = p[k + 1],
      z = p[k + 2];
    p[k] = x + (x - q[k]) * dr;
    p[k + 1] = y + (y - q[k + 1]) * dr + gy * lift[i] * h2;
    p[k + 2] = z + (z - q[k + 2]) * dr;
    q[k] = x;
    q[k + 1] = y;
    q[k + 2] = z;
  }
}
const FALL_RUB = 0.16; // how the ground holds what slides on it
// w: how much of it the first of the two gives way. What one end takes and the other does not is shared out among the whole of it: no body pulls itself along
function fallSticks(p, a, b, lo, hi, s, w, m) {
  let sx = 0,
    sy = 0,
    sz = 0;
  for (let c = 0; c < m; c++) {
    const i = a[c],
      j = b[c],
      dx = p[j] - p[i],
      dy = p[j + 1] - p[i + 1],
      dz = p[j + 2] - p[i + 2],
      d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9,
      l = d < lo[c] ? lo[c] : d > hi[c] ? hi[c] : d;
    if (l === d) continue;
    const f = ((d - l) / d) * s[c],
      u = f * w[c],
      v = f * (1 - w[c]);
    p[i] += dx * u;
    p[i + 1] += dy * u;
    p[i + 2] += dz * u;
    p[j] -= dx * v;
    p[j + 1] -= dy * v;
    p[j + 2] -= dz * v;
    sx += dx * (v - u);
    sy += dy * (v - u);
    sz += dz * (v - u);
  }
  const n = p.length,
    e = 3 / n;
  for (let i = 0; i < n; i += 3) {
    p[i] += sx * e;
    p[i + 1] += sy * e;
    p[i + 2] += sz * e;
  }
}
// a joint at j between i and k may only bend toward (x, y, z)
function fallHinge(p, i, j, k, x, y, z, least) {
  const mx = (p[i] + p[k]) * 0.5,
    my = (p[i + 1] + p[k + 1]) * 0.5,
    mz = (p[i + 2] + p[k + 2]) * 0.5,
    d = (p[j] - mx) * x + (p[j + 1] - my) * y + (p[j + 2] - mz) * z - least;
  if (d >= 0) return;
  const f = -d * 0.5;
  p[j] += x * f;
  p[j + 1] += y * f;
  p[j + 2] += z * f;
  p[i] -= x * f * 0.5;
  p[i + 1] -= y * f * 0.5;
  p[i + 2] -= z * f * 0.5;
  p[k] -= x * f * 0.5;
  p[k + 1] -= y * f * 0.5;
  p[k + 2] -= z * f * 0.5;
}
function fallFloor(p, q, r, g, n, rub) {
  let on = 0;
  for (let i = 0; i < n; i++) {
    const k = i * 3,
      y = g[i] + r[i];
    if (p[k + 1] < y) {
      p[k + 1] = y;
      q[k] += (p[k] - q[k]) * rub;
      q[k + 2] += (p[k + 2] - q[k + 2]) * rub;
      if (q[k + 1] < y) q[k + 1] = y;
      on++;
    }
  }
  return on;
}
// A body is not only lines: a forearm or a shaft from k to j comes no nearer to the line from a to b than `deep`, or `wide` where it lies to the side of it,
// along x. Both move, by as much: or he would row himself along the ground
function fallApart(p, a, b, k, j, x, deep, wide, s) {
  const ux = p[b] - p[a],
    uy = p[b + 1] - p[a + 1],
    uz = p[b + 2] - p[a + 2],
    vx = p[j] - p[k],
    vy = p[j + 1] - p[k + 1],
    vz = p[j + 2] - p[k + 2],
    rx = p[a] - p[k],
    ry = p[a + 1] - p[k + 1],
    rz = p[a + 2] - p[k + 2],
    A = ux * ux + uy * uy + uz * uz + 1e-9,
    E = vx * vx + vy * vy + vz * vz + 1e-9,
    B = ux * vx + uy * vy + uz * vz,
    C = ux * rx + uy * ry + uz * rz,
    F = vx * rx + vy * ry + vz * rz,
    D = A * E - B * B;
  // where they are nearest: t of the way from a to b, u from k to j
  let t = D > 1e-6 * A * E ? sat((B * F - C * E) / D) : 0,
    u = (B * t + F) / E;
  if (u < 0) (u = 0), (t = sat(-C / A));
  else if (u > 1) (u = 1), (t = sat((B - C) / A));
  const dx = vx * u - ux * t - rx,
    dy = vy * u - uy * t - ry,
    dz = vz * u - uz * t - rz,
    d = sqrt(dx * dx + dy * dy + dz * dz) + 1e-6;
  if (d >= wide) return;
  const c = (dx * x[0] + dy * x[1] + dz * x[2]) / d,
    r = deep + (wide - deep) * c * c;
  if (d >= r) return;
  const f = ((r - d) / d) * s,
    fk = f * (1 - u),
    fj = f * u,
    fa = f * (1 - t),
    fb = f * t;
  p[k] += dx * fk;
  p[k + 1] += dy * fk;
  p[k + 2] += dz * fk;
  p[j] += dx * fj;
  p[j + 1] += dy * fj;
  p[j + 2] += dz * fj;
  p[a] -= dx * fa;
  p[a + 1] -= dy * fa;
  p[a + 2] -= dz * fa;
  p[b] -= dx * fb;
  p[b + 1] -= dy * fb;
  p[b + 2] -= dz * fb;
}
const rig_floor = (g, x, z) => (g ? g(x, z) : World.height(x, z));
const vtri = (x, y) => {
  // a turn from two directions: first along x, second near y
  const a = vnorm(x),
    b = vnorm(vsub(y, vmul(a, vdot(y, a))));
  return qbasis(a, b, vcross(a, b));
};
class Fall {
  // rig: a Humanoid, or a Skel. o: bones to give weight (default all, or a person's joints), r {bone: radius}, fold how far neighbours may close (.5),
  // ends [{b: bone, p: [rest point], r, firm: 1, at}] tips with no bone of their own: a crown, claws, a blade; at() says where it is if it does not ride on
  // that bone. sticks [[a, b, least, most], …] in rest lengths
  constructor(rig, o = {}) {
    this.rig = rig;
    this.man = !!rig.arms;
    const B = rig.b,
      ids = (this.ids = o.bones || (this.man ? [1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] : B.map((_, i) => i).slice(1))),
      ends = (this.ends = (o.ends || []).slice());
    if (this.man && !ends.some(e => e.b === 5)) ends.unshift({ b: 5, p: vadd((rig.bind || B)[5], [0, 0.16, 0.02]), r: 0.11 });
    const n = (this.n = ids.length + ends.length),
      at = (this.at = new Int16Array(B.length).fill(-1));
    ids.forEach((b, i) => (at[b] = i));
    this.p = new Float32Array(n * 3);
    this.q = new Float32Array(n * 3);
    this.v = new Float32Array(n * 3);
    this.r = new Float32Array(n);
    this.g = new Float32Array(n);
    this.lift = new Float32Array(n).fill(1);
    const R0 = this.man
      ? {
          1: 0.11,
          2: 0.1,
          3: 0.12,
          4: 0.07,
          5: 0.1,
          7: 0.06,
          8: 0.045,
          9: 0.04,
          11: 0.06,
          12: 0.045,
          13: 0.04,
          14: 0.09,
          15: 0.06,
          16: 0.05,
          17: 0.03,
          18: 0.09,
          19: 0.06,
          20: 0.05,
          21: 0.03,
        }
      : {};
    ids.forEach((b, i) => (this.r[i] = (o.r && o.r[b]) || R0[b] || 0.07));
    ends.forEach((e, i) => (this.r[ids.length + i] = e.r || 0.04));
    // sticks
    const S = [],
      tip = (this.endAt = ends.map(e => (rig.rest ? rig.rest(e.b, e.p) : e.p))),
      rest = i => (i < ids.length ? B[ids[i]] : tip[i - ids.length]),
      len = (i, j) => vdist(rest(i), rest(j)),
      add = (i, j, lo = 1, hi = 1, s = 1, w = 0.5) => {
        const l = len(i, j);
        S.push([i, j, l * lo, l * hi, s, w]);
      },
      up = b => {
        let p = B[b][3];
        while (p > 0 && at[p] < 0) p = B[p][3];
        return p > 0 || at[p] >= 0 ? at[p] : -1;
      },
      par = ids.map(up),
      fold = o.fold === undefined ? 0.5 : o.fold;
    this.kids = ids.map((_, i) => par.reduce((a, p, k) => (p === i && a.push(k), a), []));
    ids.forEach((b, i) => {
      const p = par[i];
      if (p < 0) return;
      add(p, i, 1, 1, 1, 0.45);
      const g = par[p];
      if (g >= 0 && this.kids[p].length < 2) add(g, i, fold, 1, 0.6);
    });
    // brothers and sisters hold their parent's shape: hips, shoulders
    this.kids.forEach((K, i) => {
      if (K.length > 1 && K.length < 5) for (let a = 0; a < K.length; a++) for (let b = a + 1; b < K.length; b++) add(K[a], K[b]);
    });
    ends.forEach((e, i) => {
      const k = ids.length + i,
        j = at[e.b];
      add(j, k, 1, 1, 1, 0.35);
      if (par[j] >= 0) add(par[j], k, e.firm ? 1 : 0.8, e.firm ? 1 : 1.1, e.firm ? 1 : 0.5, 0.35);
    });
    if (this.man) {
      const A = (a, b, lo, hi, s) => at[a] >= 0 && at[b] >= 0 && add(at[a], at[b], lo, hi, s);
      A(1, 3, 0.86, 1.02);
      A(1, 4, 0.86, 1.03, 0.8);
      A(7, 14, 0.78, 1.14, 0.6);
      A(11, 18, 0.78, 1.14, 0.6);
      A(7, 18, 0.8, 1.12, 0.6);
      A(11, 14, 0.8, 1.12, 0.6);
      A(5, 7, 0.8, 1.2, 0.6);
      A(5, 11, 0.8, 1.2, 0.6);
      A(8, 1, 0.55, 9, 0.5);
      A(12, 1, 0.55, 9, 0.5);
      A(9, 3, 0.3, 9, 0.5);
      A(13, 3, 0.3, 9, 0.5);
      A(15, 19, 0.6, 4, 0.5);
      A(16, 20, 0.6, 9, 0.5);
      A(15, 3, 0.5, 9, 0.5);
      A(19, 3, 0.5, 9, 0.5);
      A(15, 17, 0.92, 1.12, 0.5);
      A(19, 21, 0.92, 1.12, 0.5);
    }
    for (const [a, b, lo, hi] of o.sticks || []) if (at[a] >= 0 && at[b] >= 0) add(at[a], at[b], lo, hi, 0.7);
    const m = (this.m = S.length);
    this.sa = Int32Array.from(S, s => s[0] * 3);
    this.sb = Int32Array.from(S, s => s[1] * 3);
    this.lo = Float32Array.from(S, s => s[2]);
    this.hi = Float32Array.from(S, s => s[3]);
    this.sk = Float32Array.from(S, s => s[4]);
    this.sw = Float32Array.from(S, s => s[5]);
    // muscles: pairs that try to keep the distance they had when it let go. They hold its shape, not its balance
    const M = this.man
      ? [
          [14, 16],
          [18, 20],
          [7, 9],
          [11, 13],
          [15, 19],
          [4, 1],
          [5, 3],
          [7, 14],
          [11, 18],
          [7, 18],
          [11, 14],
          [9, 1],
          [13, 1],
          [15, 3],
          [19, 3],
          [17, 15],
          [21, 19],
        ]
      : ids.map((b, i) => [b, par[i] >= 0 && par[par[i]] >= 0 ? ids[par[par[i]]] : -1]).filter(x => x[1] >= 0);
    this.mm = M.length;
    this.ma = Int32Array.from(M, x => at[x[0]] * 3);
    this.mb = Int32Array.from(M, x => at[x[1]] * 3);
    this.ml = new Float32Array(M.length);
    this.ms = new Float32Array(M.length);
    this.mw = new Float32Array(M.length).fill(0.5);
    this.legs = this.man ? [0, 1, 4, 15, 16] : []; // which of those are legs, so they can give way first
    this.r1 = new Float32Array(n);
    if (this.man) {
      // what may not go through what: [a, b, k, j, how near before and behind, how near to the side]
      const u = rig.build,
        w = u
          ? Object.fromEntries(Object.entries(u).map(([k, v]) => [k, v * u.size]))
          : { trunk: vdist(B[7], B[11]) * 0.42, head: 0.11, thigh: 0.075, shin: 0.06, fore: 0.035, blade: 0.02 },
        L = (this.away = []),
        i = ends.findIndex(e => e.b === 9 || e.b === 13),
        k = a => a * 3,
        T = [k(at[1]), k(at[4])],
        H = [k(at[4]), k(ids.length)], // the crown is the first of the ends
        limbs = [[k(at[8]), k(at[9]), w.fore], [k(at[12]), k(at[13]), w.fore]],
        legs = [[k(at[14]), k(at[15]), w.thigh], [k(at[18]), k(at[19]), w.thigh], [k(at[15]), k(at[16]), w.shin], [k(at[19]), k(at[20]), w.shin]];
      if (i >= 0) limbs.push([k(at[ends[i].b]), k(ids.length + i), max(w.blade, ends[i].r || 0)]);
      for (const [a, b, r] of limbs) {
        L.push(...T, a, b, w.trunk * 0.85 + r, w.trunk * 1.05 + r, ...H, a, b, w.head + r, w.head + r);
        for (const g of legs) L.push(g[0], g[1], a, b, g[2] + r, g[2] + r);
      }
      L.push(limbs[0][0], limbs[0][1], limbs[1][0], limbs[1][1], w.fore * 2, w.fore * 2);
    }
    this.on = false;
    this.grav = -9.8;
    this.drag = 0.5;
    this.tone = 0;
    this.fade = 2;
    this.t = 0;
    this.speed = 9;
    this.touch = 0;
    this.nn = [];
    if (this.man) {
      this.restP = vtri(vsub(B[14], B[18]), vsub(B[2], B[1]));
      this.restC = vtri(vsub(B[7], B[11]), vsub(B[4], B[3]));
    }
  }
  // call every frame while the creature is up, so that it knows how it was moving when it lets go
  watch(dt) {
    const { p, v, rig, ids, n } = this,
      k = dt > 1e-4 ? 1 / dt : 0,
      e = 1 - exp(-22 * dt);
    for (let i = 0; i < n; i++) {
      const E = i < ids.length ? null : this.ends[i - ids.length],
        a = !E ? rig.P[ids[i]] : E.at ? E.at() : rig.attach(E.b, E.p),
        o = i * 3;
      for (let c = 0; c < 3; c++) {
        const s = clamp((a[c] - p[o + c]) * k, -9, 9);
        v[o + c] += (s - v[o + c]) * e;
        p[o + c] = a[c];
      }
    }
  }
  // let go. h: the blow {p, dir}, f its strength (metres a second given to what it struck). o: tone strength left (0 none .. 1), fade how fast it goes, up a lift
  start(h, f = 2, o = {}) {
    const { p, q, v, n, rig } = this;
    this.on = true;
    this.lid = null;
    this.rub = FALL_RUB;
    this.t = 0;
    this.tone = o.tone === undefined ? 0.35 : o.tone;
    this.fade = o.fade || 2.2;
    this.grav = o.grav === undefined ? -9.8 : o.grav;
    this.drag = o.drag || 0.5;
    this.lift.fill(1);
    this.ends.forEach((e, i) => (this.lift[this.ids.length + i] = e.heavy || (e.firm ? 2.2 : 1))); // a long blade is heavy at its end
    this.speed = 9;
    const H = 1 / 120;
    this.h = H;
    for (let i = 0; i < n; i++) {
      const k = i * 3;
      let s = 0;
      if (h) {
        const d = h.p ? hypot(p[k] - h.p[0], p[k + 1] - h.p[1], p[k + 2] - h.p[2]) : 0.4;
        s = f * (0.55 + 0.75 * exp(-pow(d / 0.45, 2)));
      }
      const u = (o.up || 0) * s;
      q[k] = p[k] - (v[k] * 0.85 + (h ? h.dir[0] * s : 0)) * H;
      q[k + 1] = p[k + 1] - (v[k + 1] * 0.85 + (h ? h.dir[1] * s * 0.5 : 0) + u) * H;
      q[k + 2] = p[k + 2] - (v[k + 2] * 0.85 + (h ? h.dir[2] * s : 0)) * H;
      this.r1[i] = clamp(p[k + 1] - rig_floor(o.ground, p[k], p[k + 2]), 0.004, this.r[i]); // whatever is already in the ground is let out slowly
    }
    for (let i = 0; i < this.mm; i++) {
      const a = this.ma[i],
        b = this.mb[i];
      this.ml[i] = hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]);
    }
    this.roll = 0;
    this.knees = o.knees === undefined ? 1 : o.knees; // strength of the legs against the rest: 0 gives way at once
    this.reach = o.reach || 0; // puts out its hands to save itself
    this.r2 = this.r2 || new Float32Array(n);
    if (this.man) {
      const R_ = rig.R;
      this.handL = qmul(qconj(R_[8]), R_[9]);
      this.handR = qmul(qconj(R_[12]), R_[13]);
      this.nn = [null, null, null, null];
      this.neck = qmul(qconj(R_[3]), R_[4]);
      this.nod = qmul(qconj(R_[4]), R_[5]);
    }
    this.acc = 0;
  }
  // push part of it: bone, velocity [x, y, z]
  kick(b, vel) {
    const k = this.at[b] * 3;
    if (k < 0) return;
    for (let c = 0; c < 3; c++) this.q[k + c] -= vel[c] * this.h;
  }
  // its feet are taken from under it: they go off along d at s metres a second, and head and chest as much the other way, so that the whole of it goes on as it did
  sweep(d, s) {
    const legs = [15, 16, 17, 19, 20, 21],
      top = [2, 3, 4, 5, 7, 11],
      up = 0.34;
    for (const b of legs) this.kick(b, [d[0] * s, up * s, d[2] * s]);
    for (const b of top) this.kick(b, [-d[0] * s, -up * s, -d[2] * s]);
  }
  // how the whole of it is moving, metres a second
  drift() {
    const { p, q, n, h } = this,
      u = [0, 0, 0];
    for (let i = 0; i < n * 3; i++) u[i % 3] += (p[i] - q[i]) / (n * h);
    const s = min(1, 22 / (vlen(u) + 1e-6)); // nothing here goes faster than that, whatever it was pulled out of
    return vmul(u, s);
  }
  // from now on the whole of it moves at v. own: how much of what each limb was doing beside that is left to it
  hurl(v, own = 0.15) {
    const { p, q, n, h } = this,
      u = this.drift();
    for (let i = 0; i < n * 3; i++) {
      const c = i % 3;
      q[i] = p[i] - (v[c] + clamp((p[i] - q[i]) / h - u[c], -14, 14) * own) * h;
    }
    this.speed = 9;
  }
  // `pin` {k: first of its three numbers in p, p: where it is held}: one point carried by something stronger, and the rest hangs from it
  step(dt, ground) {
    const { p, q, n, g, at, pin } = this,
      r = this.r2,
      h = this.h;
    this.t += dt;
    this.acc = min(this.acc + dt, 0.05);
    const ease = smooth(0, 0.5, this.t);
    for (let i = 0; i < n; i++) {
      g[i] = ground(p[i * 3], p[i * 3 + 2]);
      r[i] = lerp(this.r1[i], this.r[i], ease);
    }
    let N = 0;
    const all = max(1, min(6, floor(this.acc / h))),
      from = pin && [p[pin.k], p[pin.k + 1], p[pin.k + 2]],
      held = u => {
        for (let c = 0; c < 3; c++) p[pin.k + c] = lerp(from[c], pin.p[c], u);
      };
    while (this.acc >= h && N++ < 6) {
      this.acc -= h;
      // once it is down the water and its own slack flesh bring it to rest: it does not go on rolling about on what it holds
      fallMove(p, q, n, exp(-(this.drag + (this.touch > 2 ? 3 * smooth(0.8, 1.7, this.t) : 0)) * h), this.grav, this.lift, h * h);
      const tone = this.tone;
      if (tone > 0.004) {
        this.ms.fill(tone);
        for (const k of this.legs) this.ms[k] = tone * this.knees;
        fallSticks(p, this.ma, this.mb, this.ml, this.ml, this.ms, this.mw, this.mm);
        if (this.reach && this.man && this.touch < 5) {
          // hands go out toward the ground it is falling to, and the rest of it gives way by as much: nobody can pull himself along through the air
          const c = at[3] * 3,
            vx = (p[c] - q[c]) * 0.25 * this.reach,
            vy = -9 * h * h * this.reach,
            vz = (p[c + 2] - q[c + 2]) * 0.25 * this.reach;
          for (let i = 0; i < n; i++) {
            const w = i === at[9] || i === at[13] ? 1 : -2 / (n - 2);
            p[i * 3] += vx * w;
            p[i * 3 + 1] += vy * w;
            p[i * 3 + 2] += vz * w;
          }
        }
        this.tone *= exp(-this.fade * h);
      }
      for (let k = 0; k < 7; k++) {
        if (pin) held(min(1, N / all));
        fallSticks(p, this.sa, this.sb, this.lo, this.hi, this.sk, this.sw, this.m);
        if (this.man && k > 2) {
          const f = this.front();
          fallHinge(p, at[14] * 3, at[15] * 3, at[16] * 3, f[0], f[1], f[2], 0.012);
          fallHinge(p, at[18] * 3, at[19] * 3, at[20] * 3, f[0], f[1], f[2], 0.012);
          fallHinge(p, at[7] * 3, at[8] * 3, at[9] * 3, -f[3], -f[4], -f[5], 0.006);
          fallHinge(p, at[11] * 3, at[12] * 3, at[13] * 3, -f[3], -f[4], -f[5], 0.006);
          this.aside();
        }
        this.touch = fallFloor(p, q, r, g, n, this.rub);
      }
      if (this.lid) this.press();
    }
    if (N) {
      let s = 0;
      for (let i = 0; i < n * 3; i++) s += abs(p[i] - q[i]);
      this.speed = damp(this.speed, s / (n * h), 12, dt);
    }
    if (p[0] !== p[0]) {
      this.on = false;
      return false;
    }
    return true;
  }
  // his arms lie beside him and not in him, and so does what they hold
  aside() {
    const { p, at, away: L } = this,
      s = 0.5 * smooth(0.05, 0.35, this.t),
      l = at[7] * 3,
      r = at[11] * 3,
      x = this._x || (this._x = [1, 0, 0]);
    if (s <= 0) return;
    let w = 0;
    for (let c = 0; c < 3; c++) w += (x[c] = p[l + c] - p[r + c]) ** 2;
    w = 1 / (sqrt(w) + 1e-9);
    for (let c = 0; c < 3; c++) x[c] *= w;
    for (let i = 0; i < L.length; i += 6) fallApart(p, L[i], L[i + 1], L[i + 2], L[i + 3], x, L[i + 4], L[i + 5], s);
  }
  // `lid(x, z)`: something heavy lies on it, or is coming down on it, and that is how high its underside is there. It does not give, so the body does
  press() {
    const { p, q, n, g, lid } = this;
    for (let i = 0; i < n * 3; i += 3) {
      const y = max(lid(p[i], p[i + 2]) - 0.03, g[i / 3] + 0.012);
      if (p[i + 1] <= y) continue;
      p[i + 1] = y;
      q[i + 1] = max(q[i + 1], y);
      // and holds what it has caught
      q[i] += (p[i] - q[i]) * 0.7;
      q[i + 2] += (p[i + 2] - q[i + 2]) * 0.7;
    }
  }
  // which way the hips and the chest face
  front() {
    const { p, at } = this,
      o = this._f || (this._f = [0, 0, 1, 0, 0, 1]),
      a = at[14] * 3,
      b = at[18] * 3,
      s = at[2] * 3,
      l = at[1] * 3,
      c = at[7] * 3,
      d = at[11] * 3,
      e = at[4] * 3,
      f = at[3] * 3;
    const cr = (i, x1, y1, z1, x2, y2, z2) => {
      const x = y1 * z2 - z1 * y2,
        y = z1 * x2 - x1 * z2,
        z = x1 * y2 - y1 * x2,
        m = 1 / (sqrt(x * x + y * y + z * z) + 1e-9);
      o[i] = x * m;
      o[i + 1] = y * m;
      o[i + 2] = z * m;
    };
    cr(0, p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2], p[s] - p[l], p[s + 1] - p[l + 1], p[s + 2] - p[l + 2]);
    cr(3, p[c] - p[d], p[c + 1] - p[d + 1], p[c + 2] - p[d + 2], p[e] - p[f], p[e + 1] - p[f + 1], p[e + 2] - p[f + 2]);
    return o;
  }
  pt(b) {
    const k = this.at[b] * 3;
    return [this.p[k], this.p[k + 1], this.p[k + 2]];
  }
  tip(i) {
    const k = (this.ids.length + i) * 3;
    return [this.p[k], this.p[k + 1], this.p[k + 2]];
  }
  // put the bones where the weight is
  wear() {
    const g = this.rig,
      { P, R, b } = g;
    if (!this.man) {
      this.wearAny();
      return;
    }
    const q = {};
    for (const i of this.ids) P[i] = q[i] = this.pt(i);
    R[1] = qmul(vtri(vsub(q[14], q[18]), vsub(q[2], q[1])), qconj(this.restP));
    R[3] = qmul(vtri(vsub(q[7], q[11]), vsub(q[4], q[3])), qconj(this.restC));
    R[2] = qslerp(R[1], R[3], 0.5);
    P[0] = [q[1][0], q[1][1], q[1][2]];
    R[0] = R[1];
    for (const c of [6, 10]) {
      P[c] = g.attach(3, g.bind[c]);
      R[c] = R[3];
    }
    // neck and head: along the points, facing as the chest does
    const z = qrot(R[3], [0, 0, 1]),
      crown = this.tip(0);
    R[4] = qmul(qlookY(vsub(q[5], q[4]), z), qconj(qlookY(vsub(b[5], b[4]), [0, 0, 1])));
    R[5] = qmul(qlookY(vsub(crown, q[5]), z), qconj(qlookY(vsub(this.endAt[0], b[5]), [0, 0, 1])));
    const limb = (k, S, E, W, rig, iu, il) => {
      const a1 = vnorm(vsub(E, S)),
        b1 = vnorm(vsub(W, E)),
        sw = vnorm(vsub(W, S)),
        off = vsub(vsub(E, S), vmul(sw, vdot(vsub(E, S), sw))),
        l = vlen(off);
      let n = l > 0.015 ? vnorm(vcross(vmul(off, 1 / l), a1)) : null;
      const was = this.nn[k];
      if (was && (!n || vdot(n, was) < -0.2)) n = was;
      else if (was) n = vlerp(was, n, 0.35);
      if (!n) n = vcross(a1, k < 2 ? z : vmul(z, -1));
      n = vnorm(vsub(n, vmul(a1, vdot(n, a1))));
      this.nn[k] = n;
      const nb = vnorm(vsub(n, vmul(b1, vdot(n, b1))));
      R[iu] = qmul(qbasis(a1, n, vcross(a1, n)), rig.qa);
      R[il] = qmul(qbasis(b1, nb, vcross(b1, nb)), rig.qb);
    };
    limb(0, q[7], q[8], q[9], g.arms[0], 7, 8);
    limb(1, q[11], q[12], q[13], g.arms[1], 11, 12);
    limb(2, q[14], q[15], q[16], g.legs[0], 14, 15);
    limb(3, q[18], q[19], q[20], g.legs[1], 18, 19);
    R[9] = qmul(R[8], this.handL);
    R[13] = qmul(R[12], this.handR);
    this.ends.forEach((e, i) => e.firm && (e.b === 9 || e.b === 13) && this.point(e.b, this.tip(i), this.endAt[i]));
    for (const [f, t, k] of [
      [16, 17, 15],
      [20, 21, 19],
    ]) {
      R[f] = qmul(qlookZ(vsub(q[t], q[f]), vsub(q[k], q[f])), qconj(qlookZ(vsub(b[t], b[f]), vsub(b[k], b[f]))));
      R[t] = R[f];
    }
    // the hands hang from the wrist after a while
    this.handL = qslerp(this.handL, Q(), 0.02);
  }
  // what is part of hand h stands out from it to where its weight has gone, and the forearm turns half the way round with it
  point(h, to, rest) {
    const { P, R, b } = this.rig,
      d = vnorm(vsub(to, P[h])),
      f = vnorm(qrot(R[h], vsub(rest, b[h]))),
      a = vnorm(vsub(P[h], P[h - 1])),
      u = vmad(d, a, -vdot(d, a)),
      v = vmad(f, a, -vdot(f, a)),
      was = this.roll || 0,
      far = was + wrapA(atan2(vdot(vcross(v, u), a), vdot(v, u)) - was);
    this.roll = lerp(was, far, 0.4 * smooth(0.05, 0.3, min(vlen(u), vlen(v))));
    const q = qaxis(a[0], a[1], a[2], this.roll * 0.5);
    R[h - 1] = qmul(q, R[h - 1]);
    R[h] = qmul(qfromTo(qrot(q, f), d), qmul(q, R[h]));
  }
  wearAny() {
    const g = this.rig,
      { P, R, b } = g,
      { ids, kids } = this;
    ids.forEach((id, i) => {
      const was = P[id].slice(),
        now = this.pt(id),
        K = kids[i],
        e = this.ends.findIndex(x => x.b === id);
      let q = R[id];
      if (K.length > 1) {
        const a = ids[K[0]],
          c = ids[K[1]];
        q = qmul(vtri(vsub(this.pt(a), now), vsub(this.pt(c), now)), qconj(vtri(vsub(b[a], b[id]), vsub(b[c], b[id]))));
      } else if (K.length || e >= 0) {
        const o = K.length ? b[ids[K[0]]] : this.endAt[e],
          t = K.length ? this.pt(ids[K[0]]) : this.tip(e),
          d = vnorm(vsub(t, now)),
          f = vnorm(qrot(q, vsub(o, b[id])));
        q = qnorm(qmul(qfromTo(f, d), q));
      } else {
        // the last bone of a chain with no tip: turns as its parent does
        const p = b[id][3];
        if (p >= 0) q = qnorm(qmul(qmul(R[p], qconj(this.last && this.last[p] ? this.last[p] : R[p])), q));
      }
      vcopy(P[id], now);
      R[id] = q;
      void was;
    });
    this.last = R.map(q => q.slice());
    // bones without weight ride on their parents
    for (let i = 1; i < b.length; i++)
      if (this.at[i] < 0) {
        const p = b[i][3];
        vcopy(P[i], g.attach(p, (g.bind || b)[i]));
        R[i] = R[p];
      }
  }
  // lying on its back (1), its face (-1), or its side (near 0)
  get back() {
    return this.man ? this.front()[4] : 0;
  }
}
