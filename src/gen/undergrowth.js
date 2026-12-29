// ───────────────────────── undergrowth: what grows where on a piece of ground (how it looks: core/plants.js, how it is drawn: core/undergrowth.js) ─────────────────────────
// A region says what grows in it: undergrowth: [{kind, n, …}], with whatever differs from GROWS. A place is chosen by a number made from where it is
// and nothing else: the dice of the rooms are not touched, nothing is saved, and the same ground always grows the same.
const GROWS = {
  n: 3, // how many to the square metre where there are most
  patch: [0.16, 0.02, 0.4], // how fine its patches are, and at which height of the noise they begin and are full
  y: [-0.1, 9], // how low and how high it grows. Water stands at 0
  zone: [0.3, 1, 1], // how much of it in the middle of the floor, along its edge, and beyond that
  foot: 0.8, // how much more at the foot of whatever stands there
  steep: 0.8, // the steepest ground it holds on to (up part of the slope)
  s: [0.8, 1.25], // size
  low: 0.6, // how much smaller in the middle of the floor, where people fight
  keep: 1, // above 1 it is among the last to be left out far off
};
const GROW_CELL = 2, // metres along the side of a cell: what the eye takes or leaves in one piece
  GROW_BYTES = 24;
// A piece of ground as this file wants it: {x0, z0, w, d, h, D, ao, mine(o), all: the kinds of the whole region (Climes.grows), if not those of the list; march: where
// two landscapes meet (climes.js), and then every line of the list says whose it is} on the lattice of half-metre squares, and what lies or stands on it:
// flat: [x, z, cos, sin, half width, half depth], round: [x, z, radius]
function* undergrow(L, list, flat, round) {
  const kinds = list.map((o, i) => ({ ...GROWS, ...o, no: L.all ? L.all.indexOf(o.kind) : i })),
    { x0, z0, w, d, h, D, ao } = L,
    M = kinds.length,
    out = [],
    want = new Float64Array(M),
    // where nothing can grow, by squares of two metres
    B = 2,
    bins = new Map(),
    put = (q, r) => {
      for (let j = Math.floor((q[1] - r) / B); j <= Math.floor((q[1] + r) / B); j++)
        for (let i = Math.floor((q[0] - r) / B); i <= Math.floor((q[0] + r) / B); i++) {
          const k = i * 65536 + j;
          let l = bins.get(k);
          if (!l) bins.set(k, (l = []));
          l.push(q);
        }
    },
    taken = (x, z) => {
      const l = bins.get(Math.floor(x / B) * 65536 + Math.floor(z / B));
      if (l)
        for (const q of l) {
          const dx = x - q[0],
            dz = z - q[1];
          if (q.length === 3 ? dx * dx + dz * dz < q[2] * q[2] : abs(dx * q[2] - dz * q[3]) < q[4] && abs(dx * q[3] + dz * q[2]) < q[5]) return true;
        }
      return false;
    };
  for (const q of flat) put(q, hypot(q[4], q[5]));
  for (const q of round) put(q, q[2]);
  kinds.forEach(k => (k.seed = gname('grow.' + k.kind) % 4096));
  for (let j = 0; j + 1 < d; j++) {
    for (let i = 0; i + 1 < w; i++) {
      const o = j * w + i,
        e = D[o];
      if (e > 7 || !L.mine(o) || !L.mine(o + 1) || !L.mine(o + w) || !L.mine(o + w + 1)) continue;
      const a = h[o],
        b = h[o + 1],
        c = h[o + w],
        f = h[o + w + 1],
        gx = b - a + f - c, // rise over a metre
        gz = c - a + f - b,
        up = 1 / Math.sqrt(1 + gx * gx + gz * gz);
      if (up < 0.6 || a < -0.6) continue;
      const X = x0 + i * CELL,
        Z = z0 + j * CELL,
        near = 1 - ao[o],
        mid = smooth(-1.6, -4.2, e),
        far = smooth(-0.6, 1.4, e);
      let sum = 0;
      if (L.march) L.march.at(X, Z);
      for (let k = 0; k < M; k++) {
        const K = kinds[k],
          P = K.patch,
          share = L.march ? L.march.of(K.clime) : 1;
        want[k] = 0;
        if (share < 0.02) continue;
        if (a < K.y[0] - 0.15 || a > K.y[1] + 0.3 || up < K.steep) continue;
        const v = gnoise(X * P[0] + K.seed, Z * P[0] - K.seed * 0.7) + 0.35 * gnoise(X * P[0] * 3.1 - K.seed, Z * P[0] * 3.1) + K.foot * near * 0.35,
          p = smooth(P[1], P[2], v);
        if (p <= 0) continue;
        want[k] = share * K.n * 0.25 * p * lerp(lerp(K.zone[1], K.zone[2], far), K.zone[0], mid) * (1 + K.foot * near) * smooth(K.y[0] - 0.12, K.y[0] + 0.04, a) * smooth(K.y[1] + 0.3, K.y[1], a);
        sum += want[k];
      }
      if (sum <= 0) continue;
      const seed = gmix(Math.round(X * 2) * 8191, Math.round(Z * 2) + 77),
        tries = min(6, Math.ceil(sum));
      for (let t = 0; t < tries; t++) {
        let r = gmix(seed, t * 3 + 1),
          q = ((r >>> 8) / 16777216) * tries,
          k = 0;
        while (k < M && (q -= want[k]) > 0) k++;
        if (k === M) continue;
        const K = kinds[k];
        r = gmix(seed, t * 3 + 2);
        const u = (r & 1023) / 1024,
          v = ((r >>> 10) & 1023) / 1024,
          x = X + u * CELL,
          z = Z + v * CELL;
        if (taken(x, z)) continue;
        const r2 = gmix(seed, t * 3 + 3),
          s = lerp(K.s[0], K.s[1], (r2 & 255) / 255) * lerp(1, K.low, mid) * (0.75 + 0.25 * min(1, want[k] * 4 / K.n));
        out.push({
          x,
          y: (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + f * u) * v,
          z,
          c: (Math.floor(x / GROW_CELL) + 32768) * 65536 + Math.floor(z / GROW_CELL) + 32768,
          t: L.tall ? Math.floor(((a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + f * u) * v) / 3) : 0, // above a cliff and below it are two cells
          rank: ((r2 >>> 8) & 65535) / 65536 / K.keep,
          b: [(r >>> 20) & 255, clamp(Math.round((s / 4) * 255), 1, 255), K.no * 3 + ((r2 >>> 24) % 3), 0, r2 >>> 24, (r >>> 24) ^ (r2 & 255), clamp(Math.round(ao[o] * 255), 0, 255), 0],
          gx,
          gz,
          up,
        });
      }
    }
    if (j % 24 === 23) yield;
  }
  if (!out.length) return null;
  // cell by cell, and in every cell those first that are left out last
  out.sort((p, q) => p.c - q.c || p.t - q.t || p.rank - q.rank);
  const data = new ArrayBuffer(out.length * GROW_BYTES),
    f32 = new Float32Array(data),
    u8 = new Uint8Array(data),
    i8 = new Int8Array(data),
    cells = [];
  for (let i = 0; i < out.length; ) {
    let e = i,
      lo = 1e9,
      hi = -1e9;
    while (e < out.length && out[e].c === out[i].c && out[e].t === out[i].t) {
      lo = min(lo, out[e].y);
      hi = max(hi, out[e].y);
      e++;
    }
    const p = out[i],
      luck = (gmix(p.c, 5) >>> 0) / 4294967296; // so that lonely ones are not all kept to the end
    cells.push((Math.floor(p.x / GROW_CELL) + 0.5) * GROW_CELL, (lo + hi) / 2, (Math.floor(p.z / GROW_CELL) + 0.5) * GROW_CELL, i, e - i);
    for (let k = i; k < e; k++) {
      const q = out[k],
        o = k * GROW_BYTES;
      f32.set([q.x, q.y, q.z], o / 4);
      u8.set(q.b, o + 12);
      u8[o + 15] = floor(((k - i + luck) / (e - i)) * 255);
      i8[o + 20] = Math.round(-q.gx * q.up * 127);
      i8[o + 21] = Math.round(-q.gz * q.up * 127);
    }
    i = e;
  }
  return { n: out.length, data, cells: new Float32Array(cells) };
}
// what lies flat on the ground and what stands on it, out of a list of things that were put there
function growRoom(puts) {
  const flat = [],
    round = [];
  for (const p of puts) {
    if (p.air || p.role === 'spire') continue;
    if (p.block) for (const b of p.block) round.push([b[0], b[1], b[2] * 0.96]);
    const z = MESH_BOX[p.m];
    if (!z || p.lean > 0.5) continue;
    const top = z.hi[1] * p.s;
    if (top > 0.62 && p.block) continue;
    if (top > 1.2) continue;
    // a leaf or a rope end reaches farther than what a body would call the thing
    const k = 0.9 * p.s,
      c = cos(p.yaw),
      s = sin(p.yaw),
      mx = ((z.lo[0] + z.hi[0]) / 2) * p.s,
      mz = ((z.lo[2] + z.hi[2]) / 2) * p.s;
    flat.push([p.wx + c * mx + s * mz, p.wz - s * mx + c * mz, c, s, ((z.hi[0] - z.lo[0]) / 2) * k, ((z.hi[2] - z.lo[2]) / 2) * k]);
  }
  return [flat, round];
}
