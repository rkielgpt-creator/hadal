// Fewer triangles for a mesh that is seen small. Edges are folded up, cheapest first, each onto one of its own two ends, so the
// vertices stay the ones the mesh has and a level is nothing but another, shorter list of triangles. The order of the folds comes
// from the planes of the triangles round each end (Garland and Heckbert); how far a level may stray is not left to that estimate
// but measured: no point of the mesh it was made from lies farther than the level's `err` metres from the level. A level is shown
// only where that distance is less than half a pixel of the picture (R.thin, Batches.draw), which is why none can be told from
// the mesh it stands for. Levels are made while the game runs, a little in every picture, for the meshes that are seen far enough off.
const Thin = {
  // how far the levels made from the fine triangles of a mesh may stray, and those made from its coarse ones, in metres
  bounds: [[0.004, 0.012, 0.035], [0.025, 0.08, 0.25]],
  // of a pixel: how far a level may stray on the picture, and in the mirror, which is a small picture seen through moving water
  eye: 0.5,
  mirror: 1,
  queue: [],
  job: null,
  // Levels for mesh m, of its fine triangles (base 0) or its coarse ones (base 1), are wanted: they come later. null until then
  want(m, base) {
    const T = m.thin || (m.thin = [null, null]);
    if (T[base] || !m.vb) return;
    T[base] = { levels: null };
    if ((base ? m.k2 : m.k) >= 180) this.queue.push([m, base]);
  },
  // a little of the work, once a picture: `units` is how many distances may be measured (some 16000 to the millisecond on a phone)
  work(units = 12000) {
    while (units > 0 && (this.job || this.queue.length)) {
      if (!this.job) {
        const [m, base] = this.queue.shift(),
          d = m.vb && this.data(m, base);
        if (!d) continue;
        this.job = { m, base, d, run: this.steps(d, base ? d.ix2 : d.ix, base ? d.k2 : d.k, this.bounds[base], 4000) };
      }
      const J = this.job,
        r = J.run.next();
      units -= 4000;
      if (!r.done) continue;
      this.job = null;
      if (J.m.vb) J.m.thin[J.base].levels = r.value.map(l => this.level(J.m, l));
    }
  },
  // everything that is waiting, at once: for tools that measure
  flush() {
    while (this.job || this.queue.length) this.work(1e9);
  },
  // the vertices and triangles of a mesh, read back from the graphics card where the mesh has not kept them
  data(m, base) {
    if (m.cpu) return m.cpu;
    const d = { n: m.n, st: m.st, ext: m.ext, sk: m.sk, k: m.k, k2: m.k2, ab: new ArrayBuffer(m.n * m.st) },
      A = m.itype === gl.UNSIGNED_INT ? Uint32Array : Uint16Array;
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
    gl.getBufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(d.ab));
    const ix = new A(base ? m.k2 : m.k);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, base ? m.ib2 : m.ib);
    gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, ix);
    d[base ? 'ix2' : 'ix'] = ix;
    if (m.ub) {
      d.uv = new Int16Array(m.n * 2);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.ub);
      gl.getBufferSubData(gl.ARRAY_BUFFER, 0, d.uv);
    }
    return d;
  },
  level(m, l) {
    const L = { k: l.k, err: l.err, ib: gl.createBuffer(), vao: null };
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, L.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, l.ix, gl.STATIC_DRAW);
    L.vao = m.mkvao(null, null, L);
    return L;
  },
  free(m) {
    for (const f of m.thin || []) for (const L of (f && f.levels) || []) {
      gl.deleteVertexArray(L.vao);
      gl.deleteBuffer(L.ib);
    }
    m.thin = null;
  },
  // Which level of `levels` fits something d metres off: the coarsest whose straying, times k (the size of the thing, times pixels
  // to the metre at one metre, by the part of a pixel allowed), is still less than d. 0: none, the mesh itself. was: the level it had
  // in the last picture, which it keeps a little longer than it would take it, so that nothing goes to and fro.
  pick(levels, d, k, was) {
    let j = levels.length;
    for (; j > 0; j--) if (levels[j - 1].err * k * (j > was ? 1.08 : 1) < d) break;
    return j;
  },
  // d: a mesh as meshSteps gives it, ix: the triangles to start from, k: how many indices of them, bounds: metres, rising.
  // Gives back a level for each bound that is worth having, [{ix, k, err}]; pauses after every `slice` distances measured.
  *steps(d, ix, k, bounds, slice = 1e9) {
    const st = d.st, h = st >> 1, P = new Uint16Array(d.ab, 0, (d.n * st) >> 1), I = new Int16Array(d.ab, 0, (d.n * st) >> 1),
      B = new Uint8Array(d.ab), U = d.uv, q = d.ext / 65535, nt = (k / 3) | 0, tol = 20;
    // places: vertices that lie at one point (a seam in the normals or the colours) are one place and move as one
    const place = new Int32Array(d.n).fill(-1), size = 1 << (32 - Math.clz32(max(16, nt * 2))), table = new Int32Array(size).fill(-1),
      mask = size - 1, px = [], T = new Int32Array(nt * 3), V = ix.slice(0, nt * 3);
    let np = 0;
    for (let i = 0; i < nt * 3; i++) {
      const v = V[i];
      if (place[v] < 0) {
        const x = P[v * h], y = P[v * h + 1], z = P[v * h + 2];
        let s = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & mask;
        for (; table[s] >= 0; s = (s + 1) & mask) {
          const o = table[s] * 3;
          if (px[o] === x && px[o + 1] === y && px[o + 2] === z) break;
        }
        if (table[s] < 0) {
          table[s] = np++;
          px.push(x, y, z);
        }
        place[v] = table[s];
      }
      T[i] = place[v];
    }
    yield;
    const X = Float64Array.from(px, v => v * q), ring = [], kept = [], alive = new Uint8Array(nt).fill(1),
      first = new Int32Array(np).fill(-1), stamp = new Int32Array(np), seen = new Int32Array(np).fill(-1);
    for (let p = 0; p < np; p++) ring.push([]), kept.push(null);
    for (let i = nt * 3 - 1; i >= 0; i--) first[T[i]] = V[i];
    // which way each place faces (the normal of its first vertex, as VS_MAIN unfolds it)
    const F = new Float32Array(np * 3), turn = 0.966;
    for (let p = 0; p < np; p++) {
      const v = first[p] * h;
      if (v < 0) continue;
      let x = I[v + 4] / 32767, y = I[v + 5] / 32767;
      const z = 1 - abs(x) - abs(y), t = max(-z, 0);
      x += x >= 0 ? -t : t;
      y += y >= 0 ? -t : t;
      const l = sqrt(x * x + y * y + z * z) || 1;
      F[p * 3] = x / l; F[p * 3 + 1] = y / l; F[p * 3 + 2] = z / l;
    }
    // the planes round each place: ten numbers
    const Q = new Float64Array(np * 10), N = new Float64Array(3);
    const plane = (p, a, b, c, dd, w) => {
      const o = p * 10;
      Q[o] += a * a * w; Q[o + 1] += a * b * w; Q[o + 2] += a * c * w; Q[o + 3] += a * dd * w;
      Q[o + 4] += b * b * w; Q[o + 5] += b * c * w; Q[o + 6] += b * dd * w;
      Q[o + 7] += c * c * w; Q[o + 8] += c * dd * w; Q[o + 9] += dd * dd * w;
    };
    const normal = (a, b, c) => {
      const ax = X[a * 3], ay = X[a * 3 + 1], az = X[a * 3 + 2],
        ux = X[b * 3] - ax, uy = X[b * 3 + 1] - ay, uz = X[b * 3 + 2] - az,
        vx = X[c * 3] - ax, vy = X[c * 3 + 1] - ay, vz = X[c * 3 + 2] - az;
      N[0] = uy * vz - uz * vy; N[1] = uz * vx - ux * vz; N[2] = ux * vy - uy * vx;
      return sqrt(N[0] * N[0] + N[1] * N[1] + N[2] * N[2]);
    };
    let left = 0;
    const edges = new Map(); // the one triangle at an edge, or -1 where there are more: to find the open rims
    for (let t = 0; t < nt; t++) {
      const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
      if (a === b || b === c || a === c) {
        alive[t] = 0;
        continue;
      }
      left++;
      ring[a].push(t); ring[b].push(t); ring[c].push(t);
      const l = normal(a, b, c);
      if (l > 0) {
        const nx = N[0] / l, ny = N[1] / l, nz = N[2] / l, dd = -(nx * X[a * 3] + ny * X[a * 3 + 1] + nz * X[a * 3 + 2]), w = l * 0.5;
        plane(a, nx, ny, nz, dd, w); plane(b, nx, ny, nz, dd, w); plane(c, nx, ny, nz, dd, w);
      }
      for (let e = 0; e < 3; e++) {
        const u = T[t * 3 + e], v = T[t * 3 + ((e + 1) % 3)], key = u < v ? u * np + v : v * np + u;
        edges.set(key, edges.has(key) ? -1 : t * 3 + e);
      }
    }
    // an open rim is held by a plane through the edge, square to its triangle, and heavy
    for (const g of edges.values()) {
      if (g < 0) continue;
      const t = (g / 3) | 0, e = g % 3, u = T[t * 3 + e], v = T[t * 3 + ((e + 1) % 3)], l = normal(T[t * 3], T[t * 3 + 1], T[t * 3 + 2]);
      if (!l) continue;
      const ex = X[v * 3] - X[u * 3], ey = X[v * 3 + 1] - X[u * 3 + 1], ez = X[v * 3 + 2] - X[u * 3 + 2],
        nx = ey * N[2] - ez * N[1], ny = ez * N[0] - ex * N[2], nz = ex * N[1] - ey * N[0], m = sqrt(nx * nx + ny * ny + nz * nz);
      if (!m) continue;
      const w = (ex * ex + ey * ey + ez * ez) * 4, a = nx / m, b = ny / m, c = nz / m, dd = -(a * X[u * 3] + b * X[u * 3 + 1] + c * X[u * 3 + 2]);
      plane(u, a, b, c, dd, w); plane(v, a, b, c, dd, w);
    }
    edges.clear();
    yield;
    // what folding place a onto place b would cost: only the order of the folds is taken from this
    const cost = (a, b) => {
      const o = a * 10, x = X[b * 3], y = X[b * 3 + 1], z = X[b * 3 + 2];
      return x * x * Q[o] + 2 * x * y * Q[o + 1] + 2 * x * z * Q[o + 2] + 2 * x * Q[o + 3] + y * y * Q[o + 4] + 2 * y * z * Q[o + 5] + 2 * y * Q[o + 6] + z * z * Q[o + 7] + 2 * z * Q[o + 8] + Q[o + 9];
    };
    // a heap of folds: cost, the place that goes, the place that stays, and how often each had changed when the fold was offered.
    // A fold whose ends have changed since is thrown away when it comes up
    let cap = max(64, nt * 8), hn = 0, HC = new Float64Array(cap), HA = new Int32Array(cap * 4);
    const push = (a, b) => {
      if (hn === cap) {
        cap *= 2;
        const c = new Float64Array(cap), l = new Int32Array(cap * 4);
        c.set(HC);
        l.set(HA);
        HC = c;
        HA = l;
      }
      const c = cost(a, b);
      let i = hn++;
      while (i > 0) {
        const j = (i - 1) >> 1;
        if (HC[j] <= c) break;
        HC[i] = HC[j];
        HA.copyWithin(i * 4, j * 4, j * 4 + 4);
        i = j;
      }
      HC[i] = c;
      HA[i * 4] = a; HA[i * 4 + 1] = b; HA[i * 4 + 2] = stamp[a]; HA[i * 4 + 3] = stamp[b];
    };
    const top = new Int32Array(4);
    const pop = () => {
      top[0] = HA[0]; top[1] = HA[1]; top[2] = HA[2]; top[3] = HA[3];
      hn--;
      const c = HC[hn], o = hn * 4;
      let i = 0;
      for (;;) {
        let j = i * 2 + 1;
        if (j >= hn) break;
        if (j + 1 < hn && HC[j + 1] < HC[j]) j++;
        if (HC[j] >= c) break;
        HC[i] = HC[j];
        HA.copyWithin(i * 4, j * 4, j * 4 + 4);
        i = j;
      }
      HC[i] = c;
      HA.copyWithin(i * 4, o, o + 4);
    };
    let lim = 0, tight = 0, spent = 0;
    // squared distance from place p to the triangle of places a, b, c (Ericson)
    const far2 = (p, a, b, c) => {
      const ax = X[a * 3], ay = X[a * 3 + 1], az = X[a * 3 + 2],
        ux = X[b * 3] - ax, uy = X[b * 3 + 1] - ay, uz = X[b * 3 + 2] - az,
        vx = X[c * 3] - ax, vy = X[c * 3 + 1] - ay, vz = X[c * 3 + 2] - az,
        wx = X[p * 3] - ax, wy = X[p * 3 + 1] - ay, wz = X[p * 3 + 2] - az,
        d1 = ux * wx + uy * wy + uz * wz, d2 = vx * wx + vy * wy + vz * wz;
      let s = 0, t = 0;
      spent++;
      if (d1 > 0 || d2 > 0) {
        const uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz,
          d3 = d1 - uu, d4 = d2 - uv, d5 = d1 - uv, d6 = d2 - vv;
        if (d3 >= 0 && d4 <= d3) s = 1;
        else if (d6 >= 0 && d5 <= d6) t = 1;
        else {
          const vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
          if (vc <= 0 && d1 >= 0 && d3 <= 0) s = d1 / (d1 - d3);
          else if (vb <= 0 && d2 >= 0 && d6 <= 0) t = d2 / (d2 - d6);
          else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) (t = (d4 - d3) / (d4 - d3 + (d5 - d6))), (s = 1 - t);
          else (s = vb / (va + vb + vc)), (t = vc / (va + vb + vc));
        }
      }
      const ex = wx - s * ux - t * vx, ey = wy - s * uy - t * vy, ez = wz - s * uz - t * vz;
      return ex * ex + ey * ey + ez * ez;
    };
    // The bound is kept by measuring. Every place that has gone is remembered by the place that took it, and a fold is made only if
    // all of these, with the place that goes, will still lie within the bound of the triangles round the place that keeps them;
    // and are like it in colour, stuff and bone, and face much the same way, for a fold along a flat wall moves what is painted on
    // the wall, and a fold over a gentle rise takes the light off it.
    const alike = (p, b) => {
      const u = first[p] * st, v = first[b] * st;
      if (B[u + 7] !== B[v + 7] || abs(B[u + 6] - B[v + 6]) > tol) return false;
      for (let i = 12; i < 20; i++) if (abs(B[u + i] - B[v + i]) > tol) return false;
      if (d.sk && (B[u + 20] !== B[v + 20] || abs(B[u + 24] - B[v + 24]) > 24)) return false;
      return F[p * 3] * F[b * 3] + F[p * 3 + 1] * F[b * 3 + 1] + F[p * 3 + 2] * F[b * 3 + 2] > turn;
    };
    // how far place p will be from the triangles round place c once a has folded onto b (squared; no further than `tight` is near enough to stop looking)
    const held = (p, c, a, b) => {
      let best = Infinity;
      for (const t of ring[c]) {
        const o = t * 3, i = T[o], j = T[o + 1], m = T[o + 2], has = i === a || j === a || m === a;
        if (has && (i === b || j === b || m === b)) continue;
        const e = has ? far2(p, i === a ? b : i, j === a ? b : j, m === a ? b : m) : far2(p, i, j, m);
        if (e < best && (best = e) <= tight) break;
      }
      return best;
    };
    // the same for what b will keep: its own triangles and those it takes over from a
    const round2 = (p, a, b) => {
      const e = held(p, a, a, b);
      return e <= tight ? e : min(e, held(p, b, a, b));
    };
    // of the vertices at place b, the one whose normal, stuff, bone and place in the picture are nearest to vertex v's
    const like = (v, b) => {
      let best = v, bd = Infinity;
      for (const t of ring[b]) for (let e = 0; e < 3; e++) {
        const u = V[t * 3 + e];
        if (T[t * 3 + e] !== b || u === best) continue;
        const dx = I[u * h + 4] - I[v * h + 4], dy = I[u * h + 5] - I[v * h + 5];
        let s = dx * dx + dy * dy + (B[u * st + 7] !== B[v * st + 7] ? 4e9 : 0);
        if (d.sk && B[u * st + 20] !== B[v * st + 20]) s += 1e9;
        if (U) s += ((U[u * 2] - U[v * 2]) ** 2 + (U[u * 2 + 1] - U[v * 2 + 1]) ** 2) * 16;
        if (s < bd) (bd = s), (best = u);
      }
      return best;
    };
    const out = [];
    let err = 0, last = nt, next = slice;
    for (const bound of bounds) {
      lim = bound * bound;
      tight = lim * 0.04;
      // every edge that is left is offered again: what the last bound forbade this one may allow
      hn = 0;
      for (let a = 0; a < np; a++) for (const t of ring[a]) for (let e = 0; e < 3; e++) {
        const c = T[t * 3 + e];
        if (c <= a || seen[c] === a) continue;
        seen[c] = a;
        push(a, c);
        push(c, a);
      }
      seen.fill(-1);
      let la = -1, lb = -1;
      while (hn && left > 12) {
        if (spent > next) {
          next = spent + slice;
          yield;
        }
        pop();
        const a = top[0], b = top[1];
        spent++;
        if (stamp[a] !== top[2] || stamp[b] !== top[3] || (a === la && b === lb)) continue;
        la = a;
        lb = b;
        if (!alike(a, b)) continue;
        // no triangle that stays may turn over or shut
        let ok = true, gone = 0;
        for (const t of ring[a]) {
          const o = t * 3, i = T[o], j = T[o + 1], m = T[o + 2];
          if (i === b || j === b || m === b) {
            gone++;
            continue;
          }
          const l0 = normal(i, j, m), x = N[0], y = N[1], z = N[2],
            l1 = normal(i === a ? b : i, j === a ? b : j, m === a ? b : m);
          if (l1 <= l0 * 1e-3 || x * N[0] + y * N[1] + z * N[2] < 0.2 * l0 * l1) {
            ok = false;
            break;
          }
        }
        if (!ok || left - gone < 12) continue;
        const ka = kept[a], kb = kept[b];
        let worst = round2(a, a, b);
        if (ka) for (let i = 0; i < ka.length && worst <= lim; i++) worst = alike(ka[i], b) ? max(worst, round2(ka[i], a, b)) : Infinity;
        if (kb) for (let i = 0; i < kb.length && worst <= lim; i++) worst = max(worst, round2(kb[i], a, b));
        // and so do those that the neighbours keep; a neighbour whose every triangle lies at this edge would be left with none
        for (const t of ring[a]) {
          if (worst > lim) break;
          for (let e = 0; e < 3; e++) {
            const c = T[t * 3 + e], kc = kept[c];
            if (c === a || c === b || seen[c] === a) continue;
            seen[c] = a;
            let stays = 0;
            for (const u of ring[c]) {
              const o = u * 3, i = T[o], j = T[o + 1], m = T[o + 2];
              if (!((i === a || j === a || m === a) && (i === b || j === b || m === b))) stays++;
            }
            if (!stays) worst = Infinity;
            if (kc) for (let n = 0; n < kc.length && worst <= lim; n++) worst = max(worst, held(kc[n], c, a, b));
          }
        }
        for (const t of ring[a]) for (let e = 0; e < 3; e++) seen[T[t * 3 + e]] = -1;
        if (worst > lim) continue;
        if (worst > err) err = worst;
        const kk = kb || (kept[b] = []);
        kk.push(a);
        if (ka) for (let i = 0; i < ka.length; i++) kk.push(ka[i]);
        kept[a] = null;
        // each corner that moves takes the vertex at b that is most like the one it had
        for (const t of ring[a]) {
          const o = t * 3, i = T[o], j = T[o + 1], m = T[o + 2];
          if (i === b || j === b || m === b) continue;
          const e = i === a ? 0 : j === a ? 1 : 2;
          V[o + e] = like(V[o + e], b);
        }
        for (const t of ring[a]) {
          const o = t * 3, i = T[o], j = T[o + 1], m = T[o + 2];
          if (i === b || j === b || m === b) {
            alive[t] = 0;
            left--;
            for (let e = 0; e < 3; e++) {
              const r = ring[T[o + e]];
              if (r === ring[a]) continue;
              r[r.indexOf(t)] = r[r.length - 1];
              r.length--;
            }
            continue;
          }
          T[o + (i === a ? 0 : j === a ? 1 : 2)] = b;
          ring[b].push(t);
        }
        ring[a] = [];
        for (let i = 0; i < 10; i++) Q[b * 10 + i] += Q[a * 10 + i];
        stamp[a]++;
        stamp[b]++;
        // every fold round b costs something else now
        for (const t of ring[b]) for (let e = 0; e < 3; e++) {
          const c = T[t * 3 + e];
          if (c === b || seen[c] === b) continue;
          seen[c] = b;
          push(b, c);
          push(c, b);
        }
        for (const t of ring[b]) for (let e = 0; e < 3; e++) seen[T[t * 3 + e]] = -1;
      }
      // a level that saves less than three triangles in ten of the one before it is not worth a list of its own
      if (left > last * 0.7) continue;
      last = left;
      const l = new ix.constructor(left * 3);
      let n = 0;
      for (let t = 0; t < nt; t++) if (alive[t]) {
        l[n++] = V[t * 3]; l[n++] = V[t * 3 + 1]; l[n++] = V[t * 3 + 2];
      }
      out.push({ ix: l, k: n, err: sqrt(err) });
    }
    return out;
  },
};
