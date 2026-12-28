// ───────────────────────── the country beyond the light: the bare shape of the land, four metres to a step, for whoever looks out from a high place ─────────────────────────
// One light mesh a cell. Of a piece that is not decided yet it shows what the lay alone knows. World.haze (world/distance.js) leaves out what stands in full.
const FAR_STEP = 4;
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
  const n = vx.length, ab = new ArrayBuffer(n * 20), u16 = new Uint16Array(ab), i16 = new Int16Array(ab), u8 = new Uint8Array(ab), f0 = hexRGB(T.tint.floor[0]), f1 = hexRGB(T.tint.floor[1]), r0 = hexRGB(T.tint.rock[0]), r1 = hexRGB(T.tint.rock[1]),
    layer = typeof T.mat === 'number' ? T.mat : LAYER_ID[T.mat] === undefined ? 1 : LAYER_ID[T.mat], sc = Math.round((T.matScale || 0.45) * 16), lo = [i0 * S, 1e9, j0 * S];
  let hi = -1e9;
  for (const o of vx) (lo[1] = min(lo[1], h[o])), (hi = max(hi, h[o]));
  lo[1] = n ? Math.floor(lo[1] - 1) : 0;
  vx.forEach((o, q) => {
    const i = o % w, j = (o - i) / w, y = h[o] - 0.5, v = (a, b) => (a < 0 || b < 0 || a >= w || b >= d || h[b * w + a] !== h[b * w + a] ? h[o] : h[b * w + a]);
    let nx = v(i - 1, j) - v(i + 1, j), ny = 2 * S, nz = v(i, j - 1) - v(i, j + 1);
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
    (nx /= l), (ny /= l), (nz /= l);
    const rk = smooth(0.9, 0.62, ny), t = sat(0.5 + gfbm((i0 + i) * 1.4, (j0 + j) * 1.4, 2));
    for (let a = 0; a < 3; a++) u8[q * 20 + 12 + a] = clamp(Math.sqrt(lerp(lerp(f0[a], f1[a], t), lerp(r0[a], r1[a], t), rk * 0.85)) * 255, 0, 255);
    u8[q * 20 + 15] = 225;
    u8[q * 20 + 16] = 235;
    u8[q * 20 + 17] = rk * 255;
    u16[q * 10] = i * S * 128;
    u16[q * 10 + 1] = max(0, (y - lo[1]) * 128);
    u16[q * 10 + 2] = j * S * 128;
    u16[q * 10 + 3] = (layer << 8) | sc;
    const s = abs(nx) + abs(ny) + abs(nz);
    let ex = nx / s, ey = ny / s;
    if (nz < 0) [ex, ey] = [(1 - abs(ey)) * (ex >= 0 ? 1 : -1), (1 - abs(ex)) * (ey >= 0 ? 1 : -1)];
    i16[q * 10 + 4] = Math.round(ex * 32767);
    i16[q * 10 + 5] = Math.round(ey * 32767);
  });
  return { cell: c, decided: !!F, ab, ix: Uint16Array.from(ix), own: Int16Array.from(own), n, lo, hi: [lo[0] + (w - 1) * S, hi, lo[2] + (d - 1) * S], ext: 65535 / 128 };
}
