// ───────────────────────── where something could be: free floor, the foot of a cliff, both rims of a gulf ─────────────────────────
// For whatever is spread over the land by rule and not by hand. All of it goes by the ground that stands there now and by a seed, so the same place answers the same;
// whoever uses an answer writes it into the flags of its node all the same, for the ground may be another in a later version.
//   Spots.free(n, seed, { r, road, tries, wall })    [x, y, z, yaw]: level floor r wide with nothing on it, off the road; yaw looks to where one can come from
//   Spots.cliff(n, seed, { lo, hi })                  { low, high, yaw, h, d }: two floors one of which stands lo to hi metres above the other, and the way up from low
//   Spots.gulf(n, seed, { wide })                     { a, b, yaw, h, d }: two rims about as high as each other, with a drop of h metres between them
const Spots = {
  // what has a place of its own in n already: [x, z, how far to keep from it]
  taken(n) {
    const out = [];
    for (const b of G.beacons) if (b.node === n.id) out.push([b.p[0], b.p[2], 5.5]);
    for (const [L, r] of [[n.items, 2.4], [n.signs, 2.4], [n.npcs, 4], [n.triggers, 2], [n.beacons, 5.5], [n.curtains, 4]]) for (const q of L || []) out.push([q.p[0], q.p[2], r]);
    for (const o of n.doors || []) out.push([o.x, o.z, 4.2]);
    if (n.way && n.way.b) out.push([n.way.b[0], n.way.b[1], 4.2]);
    for (const q of n.kept || []) out.push(q); // and what this file has given away
    return out;
  },
  keep(n, x, z, r) {
    (n.kept = n.kept || []).push([x, z, r]);
  },
  // the road through a place, as far as it is known: from its middle to each of its ways out
  road(n, x, z) {
    let d = 99;
    for (const o of n.doors || []) d = min(d, segD(x, z, n.x, n.z, o.x, o.z));
    if (n.way && n.way.b) d = min(d, segD(x, z, n.x, n.z, n.way.b[0], n.way.b[1]));
    return d;
  },
  // level floor r wide round (x, z)? y: its height, or null
  level(n, x, z, r, T, S, tilt = 0.28) {
    if (World.at(x, z) !== n || World.shore(x, z) > -(r + 0.7)) return null;
    const g = World.land(x, z);
    if (!(g > -0.2)) return null;
    for (const q of T) if (hypot(q[0] - x, q[1] - z) < q[2] + r) return null;
    for (const s of S) if (hypot(s[0] - x, s[1] - z) < s[2] + r + 0.25) return null;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
      const u = x + sin(i * 0.785) * r * (k ? 1 : 0.55), v = z + cos(i * 0.785) * r * (k ? 1 : 0.55);
      if (!(abs(World.land(u, v) - g) < tilt)) return null;
      if (World.dk.size && (World.ceil(u, v, g) < g + 5 || World.deck(u, v, g))) return null;
    }
    return g;
  },
  solids(n) {
    const L = World.live.get(n.id);
    return L ? L.r.solids : [];
  },
  span: n => max(n.r || 0, 12) * 1.15,
  // could a way be laid along these points, w wide on either side? Nothing of the land and nothing that stands on it may come up through it
  laid(P, S, w = 1.1) {
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], l = hypot(b[0] - a[0], b[2] - a[2]) || 1, m = Math.ceil(l / 0.35), s = (b[0] - a[0]) / l, c = (b[2] - a[2]) / l;
      for (let k = 0; k <= m; k++) {
        const t = k / m, y = lerp(a[1], b[1], t);
        for (const f of [-w, 0, w]) {
          const x = lerp(a[0], b[0], t) + c * f, z = lerp(a[2], b[2], t) - s * f;
          if (World.land(x, z) > y + 0.3) return false;
          for (const q of S) if (hypot(q[0] - x, q[1] - z) < q[2] + 0.12 && (q.top === undefined ? q[3] === undefined || q[3] > 50 : q.top > y + 0.1) && !(q.lo > y + 2.2)) return false;
        }
      }
    }
    return true;
  },
  free(n, seed, o = {}) {
    const R = new Chance(gmix(n.seed, seed)), r = o.r || 1.5, T = this.taken(n), S = this.solids(n), W = this.span(n), [r0, r1] = o.road || [2.4, 14];
    let best = null, bs = -1e9;
    for (let i = 0; i < (o.tries || 70); i++) {
      const a = R.rnd(TAU), d = W * sqrt(R.rnd()), x = n.x + sin(a) * d, z = n.z + cos(a) * d, way = this.road(n, x, z), dice = R.rnd();
      if (way < r0 + r) continue;
      const y = this.level(n, x, z, r, T, S);
      if (y === null) continue;
      // a back to stand against is worth something, and so is being near enough to the road to be seen from it
      let wall = 0, front = 0, fs = -9;
      const home = yawOf([x, 0, z], [n.x, 0, n.z]);
      for (let k = 0; k < 12; k++) {
        const w = k * 0.5236, a = sin(w), c = cos(w);
        if (World.land(x + a * (r + 1.8), z + c * (r + 1.8)) > y + 1.4 || S.some(s => hypot(s[0] - x - a * (r + 1.8), s[1] - z - c * (r + 1.8)) < s[2] + 0.3)) wall++;
        // it looks to where one can come from: over open ground, towards the middle of the place if there is a choice
        let go = 0;
        for (let g = y; go < 7; go++) {
          const u = x + a * (go + 1), v = z + c * (go + 1), h = World.land(u, v);
          if (!(abs(h - g) < 0.7) || World.shore(u, v) > -0.5 || S.some(s => hypot(s[0] - u, s[1] - v) < s[2] + 0.35)) break;
          g = h;
        }
        const f = go + 1.5 * cos(w - home);
        if (f > fs) (fs = f), (front = go >= 5 ? w : null);
      }
      if (front === null) continue;
      const s = dice * 2 + min(wall, 4) * (o.wall === undefined ? 0.8 : o.wall) - max(0, way - r1) * 0.35;
      if (s > bs) (bs = s), (best = [cm(x), cm(y), cm(z), wrapA(front)]);
    }
    return best;
  },
  cliff(n, seed, o = {}) {
    const R = new Chance(gmix(n.seed, seed)), lo = o.lo || 2.8, hi = o.hi || 6.6, T = this.taken(n), S = this.solids(n), W = this.span(n);
    let best = null, bs = -1e9;
    for (let i = 0, got = 0; i < (o.tries || 170) && got < 3; i++) {
      const a = R.rnd(TAU), d = W * sqrt(R.rnd()), x = n.x + sin(a) * d, z = n.z + cos(a) * d, y0 = this.level(n, x, z, 0.9, T, S, 0.55);
      if (y0 === null) continue;
      const k0 = R.int(0, 11);
      for (let k = 0; k < 12; k++) {
        const w = (k + k0) * 0.5236, s = sin(w), c = cos(w);
        // out over the low floor, as far as a stair will want, and then the rise
        let e = 0;
        for (let q = 1; q < 13 && !e; q += 0.5) if (World.land(x + s * q, z + c * q) > y0 + lo) e = q;
        if (!e) continue;
        const u = x + s * (e + 1.2), v = z + c * (e + 1.2), y1 = this.level(n, u, v, 0.6, T, S, 0.6), h = y1 === null ? 0 : y1 - y0;
        if (!(h >= lo && h <= hi)) continue;
        const run = max(1.6, h * 1.3); // the stair's foot
        if (e < run + 0.4) continue;
        let clear = true;
        for (let q = e - run - 1.2; q <= e - 0.2 && clear; q += 0.6) for (const f of [-0.9, 0, 0.9]) {
          const A = x + s * q + c * f, B = z + c * q - s * f;
          if (World.land(A, B) > y0 + 1 || S.some(b => hypot(b[0] - A, b[1] - B) < b[2] + 0.1 && !(b.top < y0 + 0.9))) clear = false;
        }
        if (!clear) continue;
        const low = [cm(x + s * (e - run - 0.6)), cm(World.land(x + s * (e - run - 0.6), z + c * (e - run - 0.6))), cm(z + c * (e - run - 0.6))], high = [cm(u), cm(y1), cm(v)], edge = [cm(x + s * e), cm(y1), cm(z + c * e)];
        if (abs(low[1] - y0) > 0.6 || !this.laid([low, edge, high], S)) continue;
        const sc = R.rnd() * 2 - abs(this.road(n, x, z) - 5) * 0.12 + h * 0.2;
        got++;
        if (sc > bs) (bs = sc), (best = { low, high, edge, yaw: w, h, d: run });
        break;
      }
    }
    return best;
  },
  gulf(n, seed, o = {}) {
    const R = new Chance(gmix(n.seed, seed)), [w0, w1] = o.wide || [4.5, 13], T = this.taken(n), S = this.solids(n), W = this.span(n);
    let best = null, bs = -1e9;
    for (let i = 0; i < (o.tries || 110); i++) {
      const a = R.rnd(TAU), d = W * sqrt(R.rnd()), x = n.x + sin(a) * d, z = n.z + cos(a) * d, y0 = this.level(n, x, z, 0.9, T, S, 0.5);
      if (y0 === null) continue;
      const k0 = R.int(0, 11);
      for (let k = 0; k < 12; k++) {
        const w = (k + k0) * 0.5236, s = sin(w), c = cos(w);
        let e0 = 0, e1 = 0, deep = 0;
        for (let q = 0.8; q < 3 && !e0; q += 0.3) if (World.land(x + s * q, z + c * q) < y0 - 2.4) e0 = q;
        if (!e0) continue;
        for (let q = e0; q < e0 + w1 + 1 && !e1; q += 0.4) {
          const g = World.land(x + s * q, z + c * q);
          if (g > y0 - 0.9) e1 = q;
          else deep = max(deep, y0 - max(g, -3));
        }
        if (!e1 || e1 - e0 < w0 || deep < 2.6) continue;
        const u = x + s * (e1 + 1), v = z + c * (e1 + 1), g = World.land(u, v);
        if (abs(g - y0) > 1.1 || World.shore(u, v) > -0.8 || S.some(b => hypot(b[0] - u, b[1] - v) < b[2] + 0.7)) continue;
        if (World.dk.size && [0.2, 0.5, 0.8].some(t => World.ceil(lerp(x, u, t), lerp(z, v, t), y0 - 1) < y0 + 4)) continue; // there is a bridge already
        const at = q => { const X = x + s * q, Z = z + c * q; return [cm(X), cm(World.land(X, Z)), cm(Z)]; }, A = at(e0 - 0.7), B = at(e1 + 0.9), M = vlerp(A, B, 0.5);
        M[1] += 0.2;
        if (abs(A[1] - B[1]) > 1.3 || !this.laid([A, M, B], S)) continue;
        const sc = R.rnd() * 2 + min(deep, 8) * 0.15;
        if (sc > bs) (bs = sc), (best = { a: A, b: B, yaw: w, h: deep, d: e1 - e0 });
        break;
      }
    }
    return best;
  },
};
