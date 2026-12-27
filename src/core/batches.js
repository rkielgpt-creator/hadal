// Reject individual props inside a visible cluster. Merge adjacent draws
// in their original order. Shadows and grains keep the original buffers.
const Batches = {
  lists: new WeakMap(),
  next: 1,
  add(I, data) {
    const { lo, hi } = I.mesh;
    I.source = data;
    I.first = this.next;
    this.next += I.n;
    this.lists.set(I.vao, I);
    // Include the anchor since uFar shrinks a prop towards it. A rotating
    // plant can move a point by at most radius times angle in radians.
    const bounds = I.boxes = new Float32Array(I.n * 6), size = I.size = new Float32Array(I.n); // size: how many times its mesh a prop is
    const r = hypot(max(abs(lo[0]), abs(hi[0])), max(abs(lo[2]), abs(hi[2])));
    for (let i = 0; i < I.n; i++) {
      const spin = r * min(2, abs(data[16 * i + 15]));
      size[i] = max(hypot(data[16 * i], data[16 * i + 1], data[16 * i + 2]), hypot(data[16 * i + 4], data[16 * i + 5], data[16 * i + 6]), hypot(data[16 * i + 8], data[16 * i + 9], data[16 * i + 10]));
      for (let a = 0; a < 3; a++) {
        const o = i * 16 + a * 4;
        let low = 0, high = 0;
        for (let j = 0; j < 3; j++) {
          const x = data[o + j] * lo[j], y = data[o + j] * hi[j];
          low += min(x, y);
          high += max(x, y);
        }
        low = min(0, low); high = max(0, high);
        bounds[6 * i + a] = data[o + 3] + (low + high) * 0.5;
        bounds[6 * i + a + 3] = (high - low) * 0.5 + spin * hypot(data[o], data[o + 2]) + 0.025;
      }
    }
  },
  // Coarse rejection must also allow the tallest fronds to move past
  // their resting cluster or tile. Leave gameplay, LOD and fades alone.
  enclose(s) {
    const I = this.lists.get(s.vao);
    if (!I || s.kind !== 'sway') return;
    const b = I.boxes;
    let radius = s.rad, drift = 0;
    for (let i = 0; i < I.n; i++) {
      const k = i * 6;
      radius = max(radius, hypot(abs(b[k] - s.c[0]) + b[k+3],
        abs(b[k+1] - s.c[1]) + b[k+4], abs(b[k+2] - s.c[2]) + b[k+5]));
      drift = max(drift, 2.25 + 1.4 * abs(I.source[i * 16 + 14]));
    }
    s.restRadius = radius;
    s.drift = drift * Math.SQRT2;
  },
  free(I) {
    this.lists.delete(I.vao);
    for (const p of [I.view, I.coarse, I.mirror, I.light, I.light2, ...(I.thin || [])]) if (p) {
      gl.deleteVertexArray(p.vao);
      gl.deleteBuffer(p.buf);
    }
    I.source = I.boxes = I.hidden = I.view = I.coarse = I.mirror = I.light = I.light2 = I.thin = I.size = I.lo = I.lm = null;
  },
  // Instance i of static s is hidden (on, the default) or shown again (on = false) in every view: the eye's, the mirror's and both
  // lights'. The lists leave it out, and where a cluster is still drawn whole (while its tile becomes, or with too many props for a
  // list) its place on the graphics card is one point far below the ground. The sea's shadow is drawn again. True if anything changed.
  hide(s, i, on = true) {
    const I = this.lists.get(s.vao);
    if (!I || !(i >= 0 && i < I.n)) return false;
    const H = I.hidden || (I.hidden = new Uint8Array(I.n)), v = on ? 1 : 0;
    if (H[i] === v) return false;
    H[i] = v;
    I.off = (I.off || 0) + (v ? 1 : -1);
    gl.bindBuffer(gl.ARRAY_BUFFER, I.buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, i * 64, v ? this.none : I.source, v ? 0 : i * 16, 16);
    R.shadowsChanged();
    return true;
  },
  hidden(s, i) {
    const I = this.lists.get(s.vao);
    return !!(I && I.hidden && I.hidden[i]);
  },
  none: Float32Array.of(0, 0, 0, 0, 0, 0, 0, -1e4, 0, 0, 0, 0, 0, 0, 0, 0),
  visible(pl, box, i, margin) {
    const x = box[i], y = box[i+1], z = box[i+2],
      a = box[i+3] + margin, b = box[i+4] + margin, c = box[i+5] + margin;
    for (let j = 0; j < pl.length; j++) {
      const p = pl[j];
      if (p[0]*x + p[1]*y + p[2]*z + p[3] + abs(p[0])*a + abs(p[1])*b + abs(p[2])*c < 0) return false;
    }
    return true;
  },
  // One list of instances for the eye near by, one for the eye far off, one for the mirror and two for the sea's light, each with the level of detail it is drawn in;
  // and one for each thinner level (key: a number), as the eye or the mirror comes to need it.
  port(I, key, lod) {
    const buf = gl.createBuffer();
    return ((key >= 0 ? I.thin || (I.thin = []) : I)[key] = { buf, vao: I.mesh.mkvao(buf, null, lod) });
  },
  ids: Array.from({ length: 8 }, () => new Float64Array(128)), // the fine ones, three thinner levels of them, the coarse ones, three of those
  data: new Float32Array(128 * 16),
  // s alone, whole, by the distance of its cluster: for what has no list here
  whole(s, mirror, lk) {
    const lod = s.vao2 && (mirror || s.d > (s.lod || 24) * lk) ? 1 : 0;
    s.mesh.draw(lod ? s.vao2 : s.vao, s.n, lod);
  },
  // E: the eye of this pass, px: how many pixels a metre covers at one metre from it, tk: the same for the picture as it is shown,
  // divided by the part of a pixel that a thinner level may stray (Thin).
  // Neighbours of one mesh go out together, the fine ones in one draw and the coarse in another. Which of the two a prop takes is
  // still its cluster's choice: the coarse meshes leave ropes and netting out, and are not fit to be seen any nearer than they were
  // made for. But of either there are thinner levels that cannot be told from it far enough off, and those each prop takes for itself.
  draw(list, start, pl, mirror, lk, E, px, tk) {
    const s = list[start], first = this.lists.get(s.vao);
    if (!first || first.n !== s.n || first.n > this.ids[0].length) {
      this.whole(s, mirror, lk);
      return start;
    }
    const sway = s.kind === 'sway' ? abs(R.sway[1]) : 0, m = s.mesh, k2 = m.k2, far = s.far || 0, N = this.counts.fill(0),
      ex = E[0], ey = E[1], ez = E[2], key = mirror ? 'lm' : 'lo', T = sway || s.kind === 'sway' ? null : m.thin;
    let total = 0, end = start, I = first, lod = k2 && (mirror || s.d > (s.lod || 24) * lk), need = 0;
    // first which props are seen at all, and the level each would take
    for (;;) {
      const source = I.source, B = I.boxes, H = I.off ? I.hidden : null, S = I[key] || (I[key] = new Uint8Array(I.n)), W = I.size,
        base = lod ? 1 : 0, F = T && T[base], L = F && F.levels, k0 = F || s.kind === 'sway' ? 1e9 : Thin.bounds[base][0] * tk;
      this.bases[end - start] = base;
      for (let i = 0; i < I.n; i++) {
        const at = 16 * i, k = 6 * i;
        S[i] |= 128;
        if (H && H[i]) continue;
        // VS_MAIN adds the current, free ends and leaf flutter in world space.
        const pad = sway ? sway * (2.25 + 1.4 * abs(source[at + 14])) : 0;
        if (!this.visible(pl, B, k, pad)) continue;
        // uFar has shrunk it to a point by here
        if (far && hypot(source[at + 3] - ex, source[at + 11] - ez) >= far) continue;
        const d = hypot(max(0, abs(B[k] - ex) - B[k + 3]), max(0, abs(B[k + 1] - ey) - B[k + 4]), max(0, abs(B[k + 2] - ez) - B[k + 5]));
        // less than two pixels across
        if (hypot(B[k + 3], B[k + 4], B[k + 5]) * px < d) continue;
        const j = L ? Thin.pick(L, d, W[i] * tk, S[i] & 7) : 0;
        if (k0 * W[i] < d) need |= 1 << base;
        S[i] = j;
        N[base * 4 + j]++;
        total++;
      }
      const t = list[end + 1];
      if (!t || t.mesh !== m || t.b || t.two !== s.two || t.em !== s.em || t.far !== s.far ||
          total + t.n > this.ids[0].length) break;
      I = this.lists.get(t.vao);
      if (!I || I.n !== t.n) break;
      lod = k2 && (mirror || t.d > (t.lod || 24) * lk);
      end++;
    }
    if (need & 1) Thin.want(m, 0);
    if (need & 2) Thin.want(m, 1);
    // a level that would save less than a draw costs goes out with the next finer one
    const to = this.to;
    for (let b = 0; b < 8; b += 4) {
      const L = T && T[b >> 2] && T[b >> 2].levels;
      for (let j = 3; j > 0; j--) {
        to[b + j] = b + j;
        if (N[b + j] && N[b + j] * ((j > 1 ? L[j - 2].k : b ? k2 : m.k) - L[j - 1].k) < 2700) {
          N[b + j - 1] += N[b + j];
          N[b + j] = 0;
          to[b + j] = -1;
        }
      }
      to[b] = b;
      for (let j = 1; j < 4; j++) if (to[b + j] < 0) to[b + j] = to[b + j - 1];
    }
    N.fill(0);
    for (let j = start; total && j <= end; j++) {
      const I = this.lists.get(list[j].vao), S = I[key], b = this.bases[j - start] * 4;
      for (let i = 0; i < I.n; i++) if (S[i] < 128) {
        const n = to[b + S[i]];
        this.ids[n][N[n]++] = I.first + i;
      }
    }
    const one = end === start;
    for (let n = 0; n < 8; n++) {
      if (!N[n]) continue;
      const L = n & 3 ? T[n >> 2].levels[(n & 3) - 1] : n >> 2;
      if (this.log) for (let i = 0; i < N[n]; i++) this.log.set(this.ids[n][i], L);
      this.send(list, start, end, first, n & 3 ? (mirror ? 8 : 0) + n : n ? (mirror ? 'mirror' : 'coarse') : 'view', this.ids[n], N[n], L, one);
    }
    return end;
  },
  counts: new Int32Array(8),
  to: new Int8Array(8),
  bases: new Uint8Array(128),
  log: null, // tests/frames.mjs: a Map that is told which level every prop went out in
  // The sea's shadow map (R.castSome): the props of one mesh from list[start] on, whatever clusters they stand in, in two draws at most.
  // pl: the edges of the map, c: its middle, texel: metres to one texel of it. A prop wholly outside the map is left out, and so is
  // one smaller than a texel, which the map could not hold. Each takes its level of detail by its own distance from the middle,
  // where the cluster used to choose for all: a cluster of rocks forty metres wide is no longer fine to its far end.
  cast(list, start, pl, c, near, texel) {
    const s = list[start], first = this.lists.get(s.vao), k2 = s.mesh.k2;
    if (!first || first.n !== s.n || first.n > this.ids[0].length) {
      s.mesh.draw(s.far_ ? s.vao2 : s.vao, s.n, s.far_);
      return start;
    }
    let count = 0, count2 = 0, end = start, I = first;
    for (;;) {
      const B = I.boxes, H = I.off ? I.hidden : null;
      for (let i = 0; i < I.n; i++) {
        const k = 6 * i, r = hypot(B[k + 3], B[k + 4], B[k + 5]);
        if ((H && H[i]) || 2 * r < texel || !this.visible(pl, B, k, 0)) continue;
        if (k2 && hypot(B[k] - c[0], B[k + 2] - c[2]) - r > near) this.ids[4][count2++] = I.first + i;
        else this.ids[0][count++] = I.first + i;
      }
      const t = list[end + 1];
      if (!t || t.mesh !== s.mesh || !t.n || count + count2 + t.n > this.ids[0].length) break;
      I = this.lists.get(t.vao);
      if (!I || I.n !== t.n) break;
      end++;
    }
    const one = end === start;
    if (count) this.send(list, start, end, first, 'light', this.ids[0], count, 0, one);
    if (count2) this.send(list, start, end, first, 'light2', this.ids[4], count2, 1, one);
    return end;
  },
  send(list, start, end, first, key, ids, count, lod, one) {
    const s = list[start];
    if (one && count === s.n && !lod.k) {
      s.mesh.draw(lod ? s.vao2 : s.vao, s.n, lod);
      return;
    }
    // Keep the lists separate. When the same instances remain in one
    // the GPU already has the exact data. Tile replacements get new IDs.
    const p = (key >= 0 ? first.thin && first.thin[key] : first[key]) || this.port(first, key, lod);
    let k = 0;
    if (p.count === count) while (k < count && p.ids[k] === ids[k]) k++;
    if (k < count) {
      if (!p.ids || p.ids.length < count) p.ids = new Float64Array(max(16, count * 2));
      for (; k < count; k++) p.ids[k] = ids[k];
      p.count = count;
      // Copy matrices only on a cache miss. IDs from each list occur
      // together and in source order, even when some are left out.
      let cursor = 0;
      for (let j = start; j <= end && cursor < count; j++) {
        const group = this.lists.get(list[j].vao), src = group.source;
        while (cursor < count) {
          const i = ids[cursor] - group.first;
          if (i < 0 || i >= group.n) break;
          const from = i * 16, to = 16 * cursor++;
          for (let n = 0; n < 16; n++) this.data[to + n] = src[from + n];
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, p.buf);
      gl.bufferData(gl.ARRAY_BUFFER, this.data, gl.DYNAMIC_DRAW, 0, count * 16);
    }
    s.mesh.draw(p.vao, count, lod);
  },
};
