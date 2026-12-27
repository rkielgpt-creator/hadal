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
    const bounds = I.boxes = new Float32Array(I.n * 6);
    const r = hypot(max(abs(lo[0]), abs(hi[0])), max(abs(lo[2]), abs(hi[2])));
    I.size = new Float32Array(I.n); // how much larger than its model each one is
    I.level = new Uint8Array(I.n); // the level of detail its distance gave it in the last picture
    for (let i = 0; i < I.n; i++) {
      I.size[i] = max(0.7, hypot(data[16 * i], data[16 * i + 4], data[16 * i + 8]));
      const spin = r * min(2, abs(data[16 * i + 15]));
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
    for (const p of [I.view, I.middle, I.coarse, I.mirror, I.light, I.light2, I.way]) if (p) {
      gl.deleteVertexArray(p.vao);
      gl.deleteBuffer(p.buf);
    }
    I.source = I.boxes = I.size = I.level = I.hidden = I.view = I.middle = I.coarse = I.mirror = I.light = I.light2 = I.way = null;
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
  // Does the box at k reach into the view of him or of his foe (R.way), as seen from ex, ey, ez? Looked at in six stretches of the way there; the last bit before them is theirs
  bars(B, k, ex, ey, ez) {
    const W = R.way;
    for (let o = 0; o < 8; o += 4) {
      if (!W[o + 3]) continue;
      const x = W[o] - ex, y = W[o + 1] - ey, z = W[o + 2] - ez, h = (1 - 0.6 / hypot(x, y, z)) / 12;
      for (let t = h; t < 12 * h; t += 2 * h) {
        const r = W[o + 3] * (t + h), low = ey + y * t - B[k + 1], tall = B[k + 4] + abs(y) * h;
        if (abs(ex + x * t - B[k]) < B[k + 3] + r + abs(x) * h && abs(ez + z * t - B[k + 2]) < B[k + 5] + r + abs(z) * h && low < tall + r && low > -tall - r / 0.6) return true;
      }
    }
    return false;
  },
  // Lists of instances: three for the eye (near by, at a middle distance and far off), one for the mirror and two for the sea's light, each with the level of detail it is drawn in.
  port(I, key, lod) {
    const buf = gl.createBuffer();
    return (I[key] = { buf, vao: I.mesh.mkvao(buf, null, lod) });
  },
  MIDDLE: 0.42, // where a middle level begins, as a share of the distance at which the coarse one does
  HOLD: 0.92, // how much nearer than it began a level ends, so that nobody who stands at the limit sees a prop go back and forth
  CALL: 2700, // indices: a level that would save less goes out with the next finer one, because another draw costs more
  ids: new Float64Array(128),
  ids2: new Float64Array(128),
  ids3: new Float64Array(128),
  jobs: [], // what stands in the eye's way in this picture (R.way), mesh by mesh: { list, start, end, first, ids, count }, and how many of them there are
  barred: 0,
  found: new Float64Array(128),
  as: new Uint8Array(128),
  data: new Float32Array(128 * 16),
  // s alone, whole, by the distance of its cluster: for what has no list here
  whole(s, mirror, lk) {
    const lod = s.vao2 && (mirror || s.d > (s.lod || 24) * lk) ? 1 : 0;
    s.mesh.draw(lod ? s.vao2 : s.vao, s.n, lod);
  },
  // E: the eye of this pass, px: how many pixels a metre covers at one metre from it.
  // Neighbours of one mesh go out together, in one draw for each level of detail. A prop takes its level by its own distance, measured to the
  // nearest side of it, and by its size: one three times as large keeps its fine shape three times as far. s.lod says how near the coarse
  // level may come, and MIDDLE at what share of that a mesh with a middle level goes over to it. Where the coarse level lacks ropes, netting
  // or lamps, the whole cluster is coarse or none of it, so that they go out as far away as can be. Better to bake it one that has them.
  // near: up to this far away a prop may stand in the eye's way (R.way). Such ones are left out here and kept in `jobs`, for a program that can open them
  draw(list, start, pl, mirror, lk, E, px, near = 0) {
    const s = list[start], first = this.lists.get(s.vao);
    if (!first || first.n !== s.n || first.n > this.ids.length) {
      this.whole(s, mirror, lk);
      return start;
    }
    const sway = s.kind === 'sway' ? abs(R.sway[1]) : 0, k2 = s.mesh.k2, far = s.far || 0,
      ex = E[0], ey = E[1], ez = E[2], k3 = s.mesh.k3, half = k3 ? this.MIDDLE : 1, lacks = s.mesh.lacks, hold = this.HOLD,
      reach = q => !k2 ? 1e9 : mirror ? -1 : !lacks ? (q.lod || 24) * lk : q.d > (q.lod || 24) * lk ? -1 : 1e9;
    let all = 0, end = start, I = first, from = reach(s), n1 = 0, n2 = 0, job = null, close = 1e9;
    for (;;) {
      const source = I.source, B = I.boxes, Z = I.size, L = I.level, H = I.off ? I.hidden : null;
      for (let i = 0; i < I.n; i++) {
        const at = 16 * i, k = 6 * i;
        if (H && H[i]) continue;
        // VS_MAIN adds the current, free ends and leaf flutter in world space.
        const pad = sway ? sway * (2.25 + 1.4 * abs(source[at + 14])) : 0;
        if (!this.visible(pl, B, k, pad)) continue;
        // uFar has shrunk it to a point by here
        if (far && hypot(source[at + 3] - ex, source[at + 11] - ez) >= far) continue;
        const d = hypot(max(0, abs(B[k] - ex) - B[k + 3]), max(0, abs(B[k + 1] - ey) - B[k + 4]), max(0, abs(B[k + 2] - ez) - B[k + 5]));
        // less than two pixels across
        if (hypot(B[k + 3], B[k + 4], B[k + 5]) * px < d) continue;
        if (d < near && (d < 1.3 || this.bars(B, k, ex, ey, ez))) {
          if (!job) {
            job = this.jobs[this.barred] || (this.jobs[this.barred] = { list: null, start: 0, end: 0, first: null, ids: new Float64Array(128), count: 0 });
            this.barred++;
            job.count = 0;
          }
          job.ids[job.count++] = I.first + i;
          continue;
        }
        let l = 1; // as in Mesh.draw: 0 fine, 1 coarse, 2 between them
        if (!mirror) {
          if (d < close) close = d;
          const own = from * Z[i], was = L[i];
          L[i] = l = d > (was === 1 ? own * hold : own) ? 1 : d > (was ? own * half * hold : own * half) ? 2 : 0;
        } else if (!k2) l = 0;
        if (l === 1) n1++;
        else if (l) n2++;
        this.as[all] = l;
        this.found[all++] = I.first + i;
      }
      const t = list[end + 1];
      if (!t || t.mesh !== s.mesh || t.b || t.two !== s.two || t.em !== s.em || t.far !== s.far ||
          all + t.n > this.ids.length) break;
      I = this.lists.get(t.vao);
      if (!I || I.n !== t.n) break;
      from = reach(t);
      end++;
    }
    if (job) {
      job.list = list;
      job.start = start;
      job.end = end;
      job.first = first;
    }
    // for the order of the next picture (NEAREST); _was: what this one goes by, however often it is drawn
    if (all && !mirror) {
      const m = s.mesh;
      if (m._nf !== R.frame) {
        m._was = m._nf === R.frame - 1 ? m._n : -1;
        m._nf = R.frame;
        m._n = close;
      } else if (close < m._n) m._n = close;
    }
    // the level in which those found coarse and those found between go out: a few small ones are not worth a draw of their own
    let coarse = 1, middle = 2;
    const n0 = all - n1 - n2, k = s.mesh.k;
    if (n1 && n2 && n1 * (k3 - k2) < this.CALL) {
      coarse = 2;
      n2 += n1;
    }
    if (n2 && n0 && n2 * (k - k3) < this.CALL) {
      middle = 0;
      if (coarse === 2) coarse = 0;
    }
    if (n1 && n0 && coarse === 1 && !(n2 && middle) && n1 * (k - k2) < this.CALL) coarse = 0;
    let count = 0, count2 = 0, count3 = 0;
    for (let i = 0; i < all; i++) {
      const l = this.as[i] === 1 ? coarse : this.as[i] ? middle : 0;
      if (l === 1) this.ids2[count2++] = this.found[i];
      else if (l) this.ids3[count3++] = this.found[i];
      else this.ids[count++] = this.found[i];
    }
    const one = end === start;
    if (count) this.send(list, start, end, first, 'view', this.ids, count, 0, one);
    if (count3) this.send(list, start, end, first, 'middle', this.ids3, count3, 2, one);
    if (count2) this.send(list, start, end, first, mirror ? 'mirror' : 'coarse', this.ids2, count2, 1, one);
    return end;
  },
  // The sea's shadow map (R.castSome): the props of one mesh from list[start] on, whatever clusters they stand in, in two draws at most.
  // pl: the edges of the map, c: its middle, texel: metres to one texel of it. A prop wholly outside the map is left out, and so is
  // one smaller than a texel, which the map could not hold. Each takes its level of detail by its own distance from the middle,
  // where the cluster used to choose for all: a cluster of rocks forty metres wide is no longer fine to its far end.
  cast(list, start, pl, c, near, texel) {
    const s = list[start], first = this.lists.get(s.vao), k2 = s.mesh.k2;
    if (!first || first.n !== s.n || first.n > this.ids.length) {
      s.mesh.draw(s.far_ ? s.vao2 : s.vao, s.n, s.far_);
      return start;
    }
    let count = 0, count2 = 0, end = start, I = first;
    for (;;) {
      const B = I.boxes, H = I.off ? I.hidden : null;
      for (let i = 0; i < I.n; i++) {
        const k = 6 * i, r = hypot(B[k + 3], B[k + 4], B[k + 5]);
        if ((H && H[i]) || 2 * r < texel || !this.visible(pl, B, k, 0)) continue;
        if (k2 && hypot(B[k] - c[0], B[k + 2] - c[2]) - r > near) this.ids2[count2++] = I.first + i;
        else this.ids[count++] = I.first + i;
      }
      const t = list[end + 1];
      if (!t || t.mesh !== s.mesh || !t.n || count + count2 + t.n > this.ids.length) break;
      I = this.lists.get(t.vao);
      if (!I || I.n !== t.n) break;
      end++;
    }
    const one = end === start;
    if (count) this.send(list, start, end, first, 'light', this.ids, count, 0, one);
    if (count2) this.send(list, start, end, first, 'light2', this.ids2, count2, 1, one);
    return end;
  },
  send(list, start, end, first, key, ids, count, lod, one) {
    const s = list[start];
    if (one && count === s.n) {
      s.mesh.draw(lod ? s.vao2 : s.vao, s.n, lod);
      return;
    }
    // Keep the lists separate. When the same instances remain in one
    // the GPU already has the exact data. Tile replacements get new IDs.
    const p = first[key] || this.port(first, key, lod);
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
