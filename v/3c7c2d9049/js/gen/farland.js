// ───────────────────────── the country beyond the light: the bare shape of the land, four metres to a step, for whoever looks out from a high place ─────────────────────────
// One light mesh a cell. Of a piece that is not decided yet it shows what the lay alone knows. World.haze (world/distance.js) leaves out what stands in full.
const FAR_STEP = 4;
// What people built there, as bare shapes: the floors of bridges and stairs, their legs, walls and roofs of towers and halls. Quads [four corners, normal, whose]
function* farWorks(M, F, P) {
  const out = [], quad = (a, b, c, d, n, own) => out.length < 900 && out.push([[a, b, c, d], n, own]),
    leg = (x, z, top, own) => {
      const g = P.land(x, z);
      if (top - g < 2 || top - g > 26) return;
      for (const [u, v] of [[0.32, 0], [0, 0.32]]) quad([x - u, top, z - v], [x + u, top, z + v], [x - u * 1.5, g - 0.3, z - v * 1.5], [x + u * 1.5, g - 0.3, z + v * 1.5], [v ? 1 : 0, 0, u ? 1 : 0], own);
    },
    floor_ = (L, y, t, own) => {
      // a flat piece with corners in order round it
      if (L.length === 4) quad([L[0][0], y, L[0][1]], [L[1][0], y, L[1][1]], [L[3][0], y, L[3][1]], [L[2][0], y, L[2][1]], [0, 1, 0], own);
      L.forEach((p, i) => {
        const q = L[(i + 1) % L.length], l = hypot(q[0] - p[0], q[1] - p[1]) || 1;
        quad([p[0], y, p[1]], [q[0], y, q[1]], [p[0], y - t, p[1]], [q[0], y - t, q[1]], [(q[1] - p[1]) / l, 0, -(q[0] - p[0]) / l], own);
      });
    },
    make = (o, own, at, y0) => {
      const steep = o.steps ? 0.3 : 0.5;
      if (o.t === 'strip')
        for (let i = 1; i < o.p.length; i++) {
          const [ax, az] = at(o.p[i - 1][0], o.p[i - 1][1]), [bx, bz] = at(o.p[i][0], o.p[i][1]), ya = y0 + (o.p[i - 1][2] || 0), yb = y0 + (o.p[i][2] || 0), l = hypot(bx - ax, bz - az) || 1, u = (bz - az) / l, v = -(bx - ax) / l, wa = o.p[i - 1][3] || 1.3, wb = o.p[i][3] || 1.3,
            A = [ax + u * wa, ya, az + v * wa], B = [ax - u * wa, ya, az - v * wa], C = [bx + u * wb, yb, bz + v * wb], D = [bx - u * wb, yb, bz - v * wb], dn = p => [p[0], p[1] - steep, p[2]];
          quad(A, B, C, D, [0, 1, 0], own);
          quad(A, C, dn(A), dn(C), [u, 0, v], own);
          quad(B, D, dn(B), dn(D), [-u, 0, -v], own);
          if (o.posts !== false && l > 3) leg((ax + bx) / 2, (az + bz) / 2, (ya + yb) / 2, own);
        }
      else if (o.t === 'slab') {
        const w = o.r ? o.r * 0.88 : o.ring ? 0 : o.w, d = o.r ? o.r * 0.88 : o.d, a = +(o.yaw || 0), y = y0 + o.y, L = o.ring ? o.ring.map(q => at(q[0], q[1])) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => at(o.x + p * w * cos(a) + q * d * sin(a), o.z - p * w * sin(a) + q * d * cos(a)));
        floor_(L, y, 0.5, own);
        if (o.posts !== false) for (const q of L) leg(q[0], q[1], y, own);
      } else if (o.t === 'wall')
        for (let i = 1; i < o.p.length; i++) {
          const [ax, az] = at(o.p[i - 1][0], o.p[i - 1][1]), [bx, bz] = at(o.p[i][0], o.p[i][1]), l = hypot(bx - ax, bz - az) || 1, y = y0 + (o.y || 0), h = (o.h || 3) * (1 - 0.5 * (o.ruin || 0));
          quad([ax, y + h, az], [bx, y + h, bz], [ax, y - 0.4, az], [bx, y - 0.4, bz], [(bz - az) / l, 0, -(bx - ax) / l], own);
        }
    };
  // a figure, a cloak and a hood
  if (F.watch) {
    const { x, y, z } = F.watch, own = F.placeAt(x, z).id;
    for (const [u, v] of [[1, 0], [0, 1]]) {
      quad([x - u * 0.2, y + 1.52, z - v * 0.2], [x + u * 0.2, y + 1.52, z + v * 0.2], [x - u * 0.34, y, z - v * 0.34], [x + u * 0.34, y, z + v * 0.34], [v, 0, u], own);
      quad([x - u * 0.07, y + 1.92, z - v * 0.07], [x + u * 0.07, y + 1.92, z + v * 0.07], [x - u * 0.17, y + 1.5, z - v * 0.17], [x + u * 0.17, y + 1.5, z + v * 0.17], [v, 0, u], own);
    }
  }
  for (const d of F.decks) make(d.o, F.placeAt(...d.mid).id, (x, z) => [x, z], 0);
  yield;
  for (const p of F.places) {
    const n = p.id !== undefined && M.nodes[p.id], t = n && n.tpl && Rooms.defs[n.tpl];
    if (!t || !n.r) continue;
    const s = new Site(M, n);
    for (const o of s.c.works) make(o, n.id, (x, z) => [s.wx(x, z), s.wz(x, z)], n.y);
    yield;
  }
  return out;
}
function* farLand(M, c) {
  const cell = M.lay.cells[c], F = M.form(c) || null, poly = Lay.poly(M.lay, cell), T = M.terra.T;
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const p of poly) (x0 = min(x0, p[0])), (z0 = min(z0, p[1])), (x1 = max(x1, p[0])), (z1 = max(z1, p[1]));
  // on one grid for the whole country, so that neighbours meet
  const S = FAR_STEP, i0 = Math.floor(x0 / S), j0 = Math.floor(z0 / S), w = Math.ceil(x1 / S) - i0 + 1, d = Math.ceil(z1 / S) - j0 + 1, P = M.terra.patch(i0 * S - S, j0 * S - S, (i0 + w) * S, (j0 + d) * S, F), h = new Float32Array(w * d).fill(NaN);
  for (let j = 0; j < d; j++) {
    for (let i = 0; i < w; i++) {
      const x = (i0 + i) * S, z = (j0 + j) * S;
      if (polyD(poly, x, z) < S * 1.5) h[j * w + i] = P.land(x, z);
    }
    if (j % 6 === 5) yield;
  }
  const index = new Int32Array(w * d).fill(-1), vx = [], ix = [], own = [], vert = o => (index[o] < 0 ? ((index[o] = vx.length), vx.push(o), index[o]) : index[o]);
  for (let j = 0; j + 1 < d; j++)
    for (let i = 0; i + 1 < w; i++) {
      const o = j * w + i, q = [o, o + 1, o + w, o + w + 1], X = (i0 + i + 0.5) * S, Z = (j0 + j + 0.5) * S;
      if (polyD(poly, X, Z) > 0 || q.some(k => h[k] !== h[k]) || q.every(k => h[k] < -0.6)) continue;
      const v = q.map(vert), at = F ? F.placeAt(X, Z) : null, id = at && at.id !== undefined ? at.id : -1;
      if (abs(h[q[0]] - h[q[3]]) <= abs(h[q[1]] - h[q[2]])) ix.push(v[0], v[2], v[3], v[0], v[3], v[1]);
      else ix.push(v[0], v[2], v[1], v[1], v[2], v[3]);
      own.push(id);
    }
  yield;
  const built = F ? yield* farWorks(M, F, P) : [], land = vx.length, n = land + built.length * 4, ab = new ArrayBuffer(n * 20), u16 = new Uint16Array(ab), i16 = new Int16Array(ab), u8 = new Uint8Array(ab), paint = new Paint(M.id, Climes.ground(M.id, cell.clime), new Marches(M, i0 * S, j0 * S, (i0 + w) * S, (j0 + d) * S)), r0 = hexRGB(T.tint.rock[0]),
    layer = paint.layer, sc = paint.sc, lo = [i0 * S - 16, 1e9, j0 * S - 16], top = [i0 * S + (w - 1) * S, j0 * S + (d - 1) * S];
  let hi = -1e9;
  for (const o of vx) (lo[1] = min(lo[1], h[o])), (hi = max(hi, h[o]));
  for (const [Q] of built) for (const q of Q) (lo[1] = min(lo[1], q[1])), (hi = max(hi, q[1])), (top[0] = max(top[0], q[0])), (top[1] = max(top[1], q[2]));
  lo[1] = n ? Math.floor(lo[1] - 1) : 0;
  vx.forEach((o, q) => {
    const i = o % w, j = (o - i) / w, y = h[o] - 0.5, v = (a, b) => (a < 0 || b < 0 || a >= w || b >= d || h[b * w + a] !== h[b * w + a] ? h[o] : h[b * w + a]);
    let nx = v(i - 1, j) - v(i + 1, j), ny = 2 * S, nz = v(i, j - 1) - v(i, j + 1);
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
    (nx /= l), (ny /= l), (nz /= l);
    const rk = smooth(0.9, 0.62, ny), t = sat(0.5 + gfbm((i0 + i) * 1.4, (j0 + j) * 1.4, 2));
    const c = paint.at((i0 + i) * S, (j0 + j) * S).hue;
    for (let a = 0; a < 3; a++) u8[q * 20 + 12 + a] = clamp(Math.sqrt(lerp(lerp(c[a], c[3 + a], t), lerp(c[9 + a], c[12 + a], t), rk * 0.85)) * 255, 0, 255);
    u8[q * 20 + 15] = 225;
    u8[q * 20 + 16] = 235;
    u8[q * 20 + 17] = rk * 255;
    u16[q * 10] = (i * S + 16) * 128;
    u16[q * 10 + 1] = max(0, (y - lo[1]) * 128);
    u16[q * 10 + 2] = (j * S + 16) * 128;
    u8[q * 20 + 19] = paint.hold * 255;
    u16[q * 10 + 3] = (paint.layer << 8) | paint.sc;
    const s = abs(nx) + abs(ny) + abs(nz);
    let ex = nx / s, ey = ny / s;
    if (nz < 0) [ex, ey] = [(1 - abs(ey)) * (ex >= 0 ? 1 : -1), (1 - abs(ex)) * (ey >= 0 ? 1 : -1)];
    i16[q * 10 + 4] = Math.round(ex * 32767);
    i16[q * 10 + 5] = Math.round(ey * 32767);
  });
  // dark against the haze, whatever they are made of
  built.forEach(([Q, N, id], k) => {
    const v0 = land + k * 4, s = abs(N[0]) + abs(N[1]) + abs(N[2]);
    let ex = N[0] / s, ey = N[1] / s;
    if (N[2] < 0) [ex, ey] = [(1 - abs(ey)) * (ex >= 0 ? 1 : -1), (1 - abs(ex)) * (ey >= 0 ? 1 : -1)];
    Q.forEach((p, i) => {
      const q = v0 + i;
      for (let a = 0; a < 3; a++) u8[q * 20 + 12 + a] = clamp(Math.sqrt(r0[a] * 0.7) * 255, 0, 255);
      u8[q * 20 + 15] = 225;
      u8[q * 20 + 16] = 210;
      u8[q * 20 + 17] = 255;
      u16[q * 10] = clamp((p[0] - lo[0]) * 128, 0, 65535);
      u16[q * 10 + 1] = clamp((p[1] - lo[1]) * 128, 0, 65535);
      u16[q * 10 + 2] = clamp((p[2] - lo[2]) * 128, 0, 65535);
      u16[q * 10 + 3] = (layer << 8) | sc;
      i16[q * 10 + 4] = Math.round(ex * 32767);
      i16[q * 10 + 5] = Math.round(ey * 32767);
    });
    // seen from both sides
    ix.push(v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2, v0, v0 + 2, v0 + 1, v0 + 1, v0 + 2, v0 + 3);
    own.push(id, id);
  });
  return { cell: c, decided: !!F, ab, ix: Uint16Array.from(ix), own: Int16Array.from(own), n, lo, hi: [top[0], hi, top[1]], ext: 65535 / 128 };
}
