// ───────────────────────── the mirror, only where the picture reads it
// The planar reflection is read by the water, and by the wet ground and the wet props up to a metre above it (FS_WATER, and WETREF in
// FS_MAIN): each at its own place on the picture, moved a little by ripples, by the lie of the ground and by the streak a rough
// surface draws downward. So before the mirror is drawn, the low ground that the eye can see is laid on a grid of 48 by 24 cells of
// the picture:
//   need   cells that hold ground below a metre: World.height along rays fanned out from under the eye, each patch between four
//          samples taken as the column from its lowest ground up to one metre, which also holds the water and any prop standing in
//          it. Ground that nearer ground hides is left out; props hide nothing here
//   read   need, each patch widened by how far its own lookups reach (`reach`): the texels of the mirror this picture can ask for
//   good   read, and a cell more all round where the mirror is drawn every other picture: what the mirror is drawn for
//   box    the rectangle round `good`. The mirror is drawn inside it and nowhere else (scissor), its four edges are handed to
//          drawScene as planes beside the waterline, and a body or a cluster whose mirrored box touches no cell of `good` is left out
// No cell at all: no mirror at all. Texels outside `good` keep whatever they held; nothing asks for them.
// Where the mirror is drawn every other picture (R.half), it is drawn at once if the picture in between reads a texel that was not
// covered: the camera has turned towards water. Whatever cannot be bounded for certain takes the whole mirror, as before.
const Mirror = {
  W: 48,
  H: 24,
  RAYS: 20,
  LOW: 1.35, // the shader stops at one metre; the rest is for ground that dips between two samples
  OVER: 0.4, // and ground that hides is taken this much lower than the samples say
  need: new Uint8Array(48 * 24),
  read: new Uint8Array(48 * 24),
  good: new Uint8Array(48 * 24), // what the mirror that was last drawn is good for
  sum: new Uint16Array(49 * 25),
  dn: new Int16Array(50 * 26), // rectangles being added up: need, read
  dr: new Int16Array(50 * 26),
  box: [0, 0, 48, 24],
  planes: [],
  any: false, // whether this picture reads the mirror at all
  REST: 7,
  rest: 0,
  on: false, // whether the mirror that was last drawn left anything out
  node: new Float32Array(0),
  whole() {
    this.need.fill(1);
    this.read.fill(1);
    return (this.any = true);
  },
  // How far a lookup lands from the point that makes it, in parts of the picture: [to either side, downward, upward].
  // d: metres from the eye at the least, wet: the ground mirrors (WETREF), water: the patch may lie under water, stir: how much the
  // water's slope can be beyond its swell (rain within 13 m, ripples round the player, shock rings).
  // The water looks up 0.55 of its slope to the side and 0.8 of it downward, flatter with distance. The wet ground 0.134 to the side
  // by its bumps and 0.009 by its grain; downward 0.084 by its bumps, 0.08 by its streak, and by its height over the water when the
  // eye is near; upward by its depth under it, of which a metre is all that shows.
  reach(d, wet, water, stir) {
    const A = this.arm,
      near = 0.06 / max(d * 0.25, 0.6),
      n = water ? (0.065 + stir) / (1 + d * 0.035) : 0;
    // and two texels more: the mirror is not shaken as the picture is, and the card blends neighbours
    A[0] = max(wet ? 0.143 : 0, 0.55 * n) + 0.005;
    A[1] = max(wet ? 0.164 + near : 0, 0.8 * n) + 0.01;
    A[2] = (wet && water ? near : 0) + 0.01;
    return A;
  },
  arm: [0, 0, 0],
  // Lays the low ground in view on the grid, and how far it reaches. c: the camera. True if the picture reads the mirror anywhere.
  look(r, c) {
    const W = this.W,
      H = this.H,
      E = c.pos,
      V = c.V,
      m = c.VP;
    // an eye in among the wet things sees them at any height of the picture
    if (r.mirAll || !(E[1] > this.LOW + 0.3) || !(c.far > 1)) return this.whole();
    // where nearly all of it is read there is nothing to gain by asking: the whole mirror, and the question again a little later
    if (this.rest > 0) return this.rest-- && this.whole();
    const dn = this.dn,
      dr = this.dr,
      K = W + 2;
    dn.fill(0);
    dr.fill(0);
    this.any = false;
    // the fan: as wide as the picture's corners reach round the eye, and all the way round when it looks down past its own feet
    const fx = -V[2],
      fz = -V[10],
      tx = 1 / c.P[0],
      ty = 1 / c.P[5],
      a0 = atan2(fx, fz);
    let half = 0,
      steep = 0;
    for (let i = 0; i < 4; i++) {
      const x = i & 1 ? tx : -tx,
        y = i & 2 ? ty : -ty,
        dx = V[0] * x + V[1] * y - V[2],
        dy = V[4] * x + V[5] * y - V[6],
        dz = V[8] * x + V[9] * y - V[10];
      let a = abs(atan2(dx, dz) - a0);
      if (a > PI) a = TAU - a;
      half = max(half, a);
      steep = max(steep, -dy / max(hypot(dx, dz), 1e-6));
    }
    // nothing below a metre lies above the horizon of an eye that stands higher
    if (steep <= 0) return this.sumUp();
    half = half * 1.04 + 0.03;
    if (hypot(fx, fz) < 0.02 || (V[6] > 0 && abs(V[4]) <= tx * V[6] * 1.1 && abs(V[5]) <= ty * V[6] * 1.1) || half > 2.6) half = PI;
    const n = half === PI ? this.RAYS * 3 : this.RAYS,
      far = min(c.far, 260),
      D = this.dist;
    let steps = 0;
    for (let q = 0.3; q < far; q = q * 1.12 + 0.15) D[steps++] = q;
    D[steps++] = far;
    if (this.node.length < (n + 1) * steps * 9) {
      this.node = new Float32Array((n + 1) * steps * 9);
      this.hor = new Float32Array((n + 1) * steps);
      this.low = new Float32Array((n + 1) * steps);
    }
    // each sample: the height of the ground; where its column stands at the height of the water, before the divide (x, y, w); the
    // height its column is seen from; and where that foot and its top at one metre stand on the picture (x, y, x, y)
    const N = this.node,
      Hz = this.hor,
      hr = r.hr,
      h2 = r.hgt2 ? r.hr2 : hr,
      wx0 = max(hr[0], h2[0]) + 0.5,
      wz0 = max(hr[1], h2[1]) + 0.5,
      wx1 = min(hr[0] + hr[2], h2[0] + h2[2]) - 0.5,
      wz1 = min(hr[1] + hr[3], h2[1] + h2[3]) - 0.5,
      LOW = this.LOW,
      OVER = this.OVER,
      NEAR = 8,
      WIDE = 1.5,
      P = this.pts,
      e = E[1],
      wet = !!(r.Q.wet && r.wet > 0),
      rain = r.rain > 0 ? 1 : 0;
    // how far from the eye the water can be stirred: the ripples' window round the player, and the shock rings
    let stirred = hypot(r.rr[0] - E[0], r.rr[1] - E[2]) + r.rr[2] * 0.71;
    for (let i = 0; i < 16; i += 4) if (r.rings[i + 3] > 0) stirred = max(stirred, hypot(r.rings[i] - E[0], r.rings[i + 1] - E[2]) + r.rings[i + 2] + 2);
    let nearest = 1e9;
    for (let i = 0; i <= n; i++) {
      const a = a0 - half + (2 * half * i) / n,
        sx = sin(a),
        sz = cos(a);
      for (let j = 0, o = i * steps * 9; j < steps; j++, o += 9) {
        const x = E[0] + sx * D[j],
          z = E[2] + sz * D[j];
        // past the end of the height window the water goes by the window's last value
        let h = World.height(x, z);
        if (x < wx0 || z < wz0 || x > wx1 || z > wz1) h = min(h, World.height(min(max(x, wx0), wx1), min(max(z, wz0), wz1)));
        Hz[i * steps + j] = h >= -2 ? h : -2; // deeper than that the water shows nothing of the ground
        N[o + 1] = m[0] * x + m[8] * z + m[12];
        N[o + 2] = m[1] * x + m[9] * z + m[13];
        N[o + 3] = m[3] * x + m[11] * z + m[15];
        if (D[j] < NEAR && h < nearest) nearest = h;
      }
    }
    // The ground that is drawn is a mesh of one-metre cells, and beside a drop it can lie a cell's width from where the heights say.
    // So each sample takes the lowest height within a metre and a half of it, along its ray and across the rays; round the eye,
    // where the rays stand closer than that, the lowest of all that is near.
    const da = (2 * half) / n,
      T = this.low;
    for (let i = 0; i <= n; i++)
      for (let j = 0, q = i * steps; j < steps; j++) {
        let h = Hz[q + j];
        for (let k = j - 1; k >= 0 && (k === j - 1 || D[j] - D[k] <= WIDE); k--) h = min(h, Hz[q + k]);
        for (let k = j + 1; k < steps && (k === j + 1 || D[k] - D[j] <= WIDE); k++) h = min(h, Hz[q + k]);
        T[q + j] = D[j] < NEAR ? min(h, nearest) : h;
      }
    for (let j = 0; j < steps; j++) {
      const k = D[j] < NEAR ? 0 : min(3, Math.ceil(WIDE / (D[j] * da)));
      for (let i = 0; i <= n; i++) {
        let h = T[i * steps + j];
        for (let l = max(0, i - k); l <= min(n, i + k); l++) h = min(h, T[l * steps + j]);
        N[(i * steps + j) * 9] = h;
      }
    }
    // what the ground itself hides: along each ray, the steepest line of sight that any nearer ground has reached. The ground is
    // taken lower again than it says, by OVER. Props hide nothing here
    for (let i = 0; i <= n; i++)
      for (let j = 0, q = i * steps, top = -1e9; j < steps; j++) {
        Hz[q + j] = top;
        top = max(top, (N[(q + j) * 9] - OVER - e) / D[j]);
      }
    for (let i = 0; i <= n; i++)
      for (let j = 0, o = i * steps * 9, q = i * steps, l = (i ? i - 1 : 0) * steps, g = (i < n ? i + 1 : n) * steps; j < steps; j++, o += 9) {
        // a column is seen from where the lowest of its own ray's line and its two neighbours' lets it be
        const y1 = e + min(Hz[q + j], Hz[l + j], Hz[g + j]) * D[j],
          y = y1 > 1 ? 1 : max(N[o], y1) > 1 ? 1 : max(N[o], y1),
          w0 = N[o + 3] + m[7] * y,
          w1 = N[o + 3] + m[7];
        N[o + 4] = y1 > 1 ? 2 : y; // 2: wholly hidden
        if (w0 < 0.05 || w1 < 0.05) {
          N[o + 5] = NaN; // behind the eye's own plane
          continue;
        }
        N[o + 5] = (N[o + 1] + m[4] * y) / w0;
        N[o + 6] = (N[o + 2] + m[5] * y) / w0;
        N[o + 7] = (N[o + 1] + m[4]) / w1;
        N[o + 8] = (N[o + 2] + m[5]) / w1;
      }
    const S = steps * 9;
    for (let i = 0; i < n; i++)
      for (let j = 0, o = i * S; j < steps - 1; j++, o += 9) {
        const b = o + 9,
          c2 = o + S,
          d2 = c2 + 9,
          lowest = min(N[o], N[b], N[c2], N[d2]);
        if (lowest >= LOW || (N[o + 4] === 2 && N[b + 4] === 2 && N[c2 + 4] === 2 && N[d2 + 4] === 2)) continue;
        let x0, x1, y0, y1;
        if (N[o + 5] === N[o + 5] && N[b + 5] === N[b + 5] && N[c2 + 5] === N[c2 + 5] && N[d2 + 5] === N[d2 + 5]) {
          x0 = min(N[o + 5], N[o + 7], N[b + 5], N[b + 7], N[c2 + 5], N[c2 + 7], N[d2 + 5], N[d2 + 7]);
          x1 = max(N[o + 5], N[o + 7], N[b + 5], N[b + 7], N[c2 + 5], N[c2 + 7], N[d2 + 5], N[d2 + 7]);
          y0 = min(N[o + 6], N[o + 8], N[b + 6], N[b + 8], N[c2 + 6], N[c2 + 8], N[d2 + 6], N[d2 + 8]);
          y1 = max(N[o + 6], N[o + 8], N[b + 6], N[b + 8], N[c2 + 6], N[c2 + 8], N[d2 + 6], N[d2 + 8]);
        } else {
          // the patch as a column of eight corners, cut where it passes behind the eye
          x0 = y0 = 1e9;
          x1 = y1 = -1e9;
          for (let k = 0; k < 4; k++) {
            const q = k === 0 ? o : k === 1 ? b : k === 2 ? c2 : d2,
              y = min(N[q + 4], 1);
            P[k * 6] = N[q + 1] + m[4] * y;
            P[k * 6 + 1] = N[q + 2] + m[5] * y;
            P[k * 6 + 2] = N[q + 3] + m[7] * y;
            P[k * 6 + 3] = N[q + 1] + m[4];
            P[k * 6 + 4] = N[q + 2] + m[5];
            P[k * 6 + 5] = N[q + 3] + m[7];
          }
          for (let k = 0; k < 24; k += 3) {
            const w = P[k + 2];
            if (w >= 0.05) {
              const u = P[k] / w,
                v = P[k + 1] / w;
              x0 = min(x0, u);
              x1 = max(x1, u);
              y0 = min(y0, v);
              y1 = max(y1, v);
            } else
              for (let l = 0; l < 24; l += 3) {
                // an edge that leaves through the eye's own plane: as far as it can be followed
                const w2 = P[l + 2];
                if (w2 < 0.05) continue;
                const t = (w2 - 0.05) / (w2 - w),
                  u = (P[l] + (P[k] - P[l]) * t) / 0.05,
                  v = (P[l + 1] + (P[k + 1] - P[l + 1]) * t) / 0.05;
                x0 = min(x0, u);
                x1 = max(x1, u);
                y0 = min(y0, v);
                y1 = max(y1, v);
              }
          }
          if (!(x1 >= x0)) continue;
        }
        if (x1 < -1.5 || x0 > 1.5 || y1 < -1.1 || y0 > 2.2) continue; // out of the picture and out of reach of it
        x0 = x0 * 0.5 + 0.5;
        x1 = x1 * 0.5 + 0.5;
        y0 = y0 * 0.5 + 0.5;
        y1 = y1 * 0.5 + 0.5;
        const cx0 = max(0, floor(x0 * W)),
          cx1 = min(W - 1, floor(x1 * W)),
          cy0 = max(0, floor(y0 * H)),
          cy1 = min(H - 1, floor(y1 * H));
        if (cx0 <= cx1 && cy0 <= cy1) {
          dn[cy0 * K + cx0]++;
          dn[cy0 * K + cx1 + 1]--;
          dn[(cy1 + 1) * K + cx0]--;
          dn[(cy1 + 1) * K + cx1 + 1]++;
        }
        // the same patch, as far as its lookups reach: a point of the picture that is not on it reads the mirror's edge
        const d = D[j],
          A = this.reach(d, wet, lowest < 0.36, (d < 13 ? rain : 0) + (d < stirred ? 0.7 : 0)),
          rx0 = max(0, floor((max(x0, 0) - A[0]) * W)),
          rx1 = min(W - 1, floor((min(x1, 1) + A[0]) * W)),
          ry0 = max(0, floor((max(y0, 0) - A[1]) * H)),
          ry1 = min(H - 1, floor((min(y1, 1) + A[2]) * H));
        if (cx0 > cx1 || cy0 > cy1 || rx0 > rx1 || ry0 > ry1) continue;
        dr[ry0 * K + rx0]++;
        dr[ry0 * K + rx1 + 1]--;
        dr[(ry1 + 1) * K + rx0]--;
        dr[(ry1 + 1) * K + rx1 + 1]++;
      }
    return this.sumUp();
  },
  sumUp() {
    const W = this.W,
      H = this.H,
      K = W + 2,
      dn = this.dn,
      dr = this.dr,
      need = this.need,
      read = this.read;
    let any = 0;
    for (let y = 0, p = 0; y < H; y++)
      for (let x = 0, o = y * K; x < W; x++, o++, p++) {
        if (x) (dn[o] += dn[o - 1]), (dr[o] += dr[o - 1]);
        if (y) (dn[o] += dn[o - K]), (dr[o] += dr[o - K]);
        if (x && y) (dn[o] -= dn[o - K - 1]), (dr[o] -= dr[o - K - 1]);
        need[p] = dn[o] > 0 ? 1 : 0;
        any += read[p] = dr[o] > 0 ? 1 : 0;
      }
    if (any > 0.8 * W * H) this.rest = this.REST;
    return (this.any = !!any);
  },
  dist: new Float32Array(96),
  hor: new Float32Array(0),
  low: new Float32Array(0),
  pts: new Float64Array(24),
  // whether the mirror as it was last drawn holds all that this picture reads
  covers() {
    const read = this.read,
      good = this.good;
    for (let i = 0; i < read.length; i++) if (read[i] && !good[i]) return false;
    return true;
  },
  // Before the mirror is drawn. VP: the mirrored eye's matrix, spare: cells to add all round, for the picture that will read this
  // mirror after the camera has moved on. False if there is nothing to draw.
  plan(VP, spare) {
    const W = this.W,
      H = this.H,
      good = this.good,
      read = this.read,
      S = this.sum,
      B = this.box;
    good.fill(0);
    this.planes.length = 0;
    this.on = false;
    if (!this.any) return false;
    let x0 = W,
      x1 = -1,
      y0 = H,
      y1 = -1,
      count = 0;
    for (let y = 0, p = 0; y < H; y++)
      for (let x = 0; x < W; x++, p++) {
        if (!read[p]) continue;
        for (let v = max(0, y - spare); v <= min(H - 1, y + spare); v++) for (let u = max(0, x - spare); u <= min(W - 1, x + spare); u++) good[v * W + u] = 1;
      }
    for (let y = 0, p = 0; y < H; y++)
      for (let x = 0; x < W; x++, p++) {
        S[(y + 1) * (W + 1) + x + 1] = good[p] + S[y * (W + 1) + x + 1] + S[(y + 1) * (W + 1) + x] - S[y * (W + 1) + x];
        if (!good[p]) continue;
        count++;
        x0 = min(x0, x);
        x1 = max(x1, x);
        y0 = min(y0, y);
        y1 = max(y1, y);
      }
    B[0] = x0;
    B[1] = y0;
    B[2] = x1 + 1;
    B[3] = y1 + 1;
    this.VP = VP;
    if (count === W * H) return true;
    this.on = true;
    // the box as four planes, a texel wider than the scissor
    const m = VP,
      e = 0.01;
    for (const [i, s, k] of [
      [0, 1, 1 - (2 * x0) / W + e],
      [0, -1, (2 * (x1 + 1)) / W - 1 + e],
      [1, 1, 1 - (2 * y0) / H + e],
      [1, -1, (2 * (y1 + 1)) / H - 1 + e],
    ]) {
      const a = k * m[3] + s * m[i],
        b = k * m[7] + s * m[4 + i],
        c = k * m[11] + s * m[8 + i],
        d = k * m[15] + s * m[12 + i],
        l = hypot(a, b, c);
      this.planes.push([a / l, b / l, c / l, d / l]);
    }
    return true;
  },
  // the box in texels of a target w by h: [x, y, width, height]
  rect(w, h) {
    const B = this.box,
      x = floor((B[0] * w) / this.W),
      y = floor((B[1] * h) / this.H);
    return [x, y, Math.ceil((B[2] * w) / this.W) - x, Math.ceil((B[3] * h) / this.H) - y];
  },
  // Whether the mirror shows any of a box (lx..hz, in the world, the right way up) where the picture reads it.
  // Only what stands above the water is mirrored. A box that reaches behind the mirrored eye is taken as seen.
  sees(lx, ly, lz, hx, hy, hz) {
    if (!this.on) return true;
    if (hy <= 0) return false;
    if (ly < 0) ly = 0;
    const m = this.VP,
      W = this.W,
      H = this.H;
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const x = i & 1 ? hx : lx,
        y = i & 2 ? hy : ly,
        z = i & 4 ? hz : lz,
        w = m[3] * x + m[7] * y + m[11] * z + m[15];
      if (w < 0.05) return true;
      const u = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
        v = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
      x0 = min(x0, u);
      x1 = max(x1, u);
      y0 = min(y0, v);
      y1 = max(y1, v);
    }
    // half a cell more than the box: the mirror has fewer texels than the picture, and the card blends two of them
    const a = max(0, floor((x0 * 0.5 + 0.5) * W - 0.5)),
      b = min(W, floor((x1 * 0.5 + 0.5) * W + 0.5) + 1),
      c = max(0, floor((y0 * 0.5 + 0.5) * H - 0.5)),
      d = min(H, floor((y1 * 0.5 + 0.5) * H + 0.5) + 1);
    if (a >= b || c >= d) return false;
    const S = this.sum,
      k = W + 1;
    return S[d * k + b] - S[c * k + b] - S[d * k + a] + S[c * k + a] > 0;
  },
  // a body: by its posed box, or by its mesh's box where it stands. One that has neither is drawn
  body(a) {
    if (!this.on || a.copies) return true;
    const b = a.skin ? PoseBounds.box(a) : null;
    if (b) return this.sees(b[0], b[1], b[2], b[3], b[4], b[5]);
    const m = a.m,
      lo = a.mesh.lo,
      hi = a.mesh.hi;
    if (a.skin || !m || !lo || !hi) return true;
    const x = (lo[0] + hi[0]) / 2,
      y = (lo[1] + hi[1]) / 2,
      z = (lo[2] + hi[2]) / 2,
      i = (hi[0] - lo[0]) / 2,
      j = (hi[1] - lo[1]) / 2,
      k = (hi[2] - lo[2]) / 2,
      cx = m[0] * x + m[4] * y + m[8] * z + m[12],
      cy = m[1] * x + m[5] * y + m[9] * z + m[13],
      cz = m[2] * x + m[6] * y + m[10] * z + m[14],
      ex = abs(m[0]) * i + abs(m[4]) * j + abs(m[8]) * k,
      ey = abs(m[1]) * i + abs(m[5]) * j + abs(m[9]) * k,
      ez = abs(m[2]) * i + abs(m[6]) * j + abs(m[10]) * k;
    if (!(ex + ey + ez < 1e6)) return true;
    return this.sees(cx - ex, cy - ey, cz - ez, cx + ex, cy + ey, cz + ez);
  },
  // a cluster of the ground's props, by the ball that R.vis_ goes by. sway: how far the current has leant what sways
  cluster(s, sway) {
    if (!this.on || !s.c) return true;
    const c = s.c,
      r = s.drift ? s.restRadius + s.drift * abs(sway) : s.rad;
    return this.sees(c[0] - r, c[1] - r, c[2] - r, c[0] + r, c[1] + r, c[2] + r);
  },
};
