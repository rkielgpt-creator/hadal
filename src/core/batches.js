// Reject individual props inside a visible cluster. Merge adjacent draws
// in their original order. Shadows and grains keep the original buffers.
// from how far on a cluster q leaves its first level. two: 0 there is no second, 1 the mirror takes that always, 2 it lacks something and all of the cluster takes it or none
const coarseFrom = (two, q, lk, near2) => (two === 0 ? 1e9 : two === 1 ? -1 : two === 2 ? (q.d > (q.lod || 24) * lk ? -1 : 1e9) : min(near2, (q.lod || 24) * lk));
const Batches = {
  lists: new WeakMap(),
  next: 1,
  add(I, data) {
    const { lo, hi } = I.mesh;
    I.source = data;
    I.first = Many.on ? I.slot : this.next;
    this.next += I.n;
    this.lists.set(I.vao, I);
    // Include the anchor since uFar shrinks a prop towards it. A rotating
    // plant can move a point by at most radius times angle in radians.
    const bounds = I.boxes = new Float32Array(I.n * 6);
    const r = hyp(max(abs(lo[0]), abs(hi[0])), max(abs(lo[2]), abs(hi[2])));
    I.size = new Float32Array(I.n); // how much larger than its model each one is
    I.level = new Uint8Array(I.n); // the level of detail its distance gave it in the last picture
    for (let i = 0; i < I.n; i++) {
      I.size[i] = max(0.7, hyp(data[16 * i], data[16 * i + 4], data[16 * i + 8]));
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
        bounds[6 * i + a + 3] = (high - low) * 0.5 + spin * hyp(data[o], data[o + 2]) + 0.025;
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
      radius = max(radius, hyp(abs(b[k] - s.c[0]) + b[k+3],
        abs(b[k+1] - s.c[1]) + b[k+4], abs(b[k+2] - s.c[2]) + b[k+5]));
      drift = max(drift, 2.25 + 1.4 * abs(I.source[i * 16 + 14]));
    }
    s.restRadius = radius;
    s.drift = drift * Math.SQRT2;
  },
  free(I) {
    this.lists.delete(I.vao);
    for (const k of ['view_', 'middle_', 'coarse_', 'sketch_', 'speck_']) if (I[k]) {
      gl.deleteVertexArray(I[k].vao);
      gl.deleteBuffer(I[k].buf);
      I[k] = null;
    }
    for (const p of [I.view, I.middle, I.coarse, I.sketch, I.speck, I.mirror, I.mirror3, I.mirror4, I.light, I.light2, I.way]) if (p) {
      gl.deleteVertexArray(p.vao);
      gl.deleteBuffer(p.buf);
    }
    I.source = I.boxes = I.size = I.level = I.hidden = I.view = I.middle = I.coarse = I.sketch = I.speck = I.mirror = I.mirror3 = I.mirror4 = I.light = I.light2 = I.way = null;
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
    if (Many.on) Slots.put(I.slot + i, v ? this.none : I.source, 1, v ? 0 : i * 16);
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
      const x = W[o] - ex, y = W[o + 1] - ey, z = W[o + 2] - ez, h = (1 - 0.6 / hyp(x, y, z)) / 12;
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
  CALL: 6000, // indices: a level that would save less goes out with the next finer one, because another draw costs more (on a phone each one crosses to another process, and its card has triangles to spare)
  ids: new Float64Array(128),
  ids2: new Float64Array(128),
  ids3: new Float64Array(128),
  ids4: new Float64Array(128),
  ids5: new Float64Array(128),
  jobs: [], // what stands in the eye's way in this picture (R.way), mesh by mesh: { list, start, end, first, ids, count }, and how many of them there are
  barred: 0,
  found: new Float64Array(128),
  as: new Uint8Array(128),
  data: new Float32Array(128 * 16),
  // can s go out prop by prop?
  parts(s) {
    const I = this.lists.get(s.vao);
    return !!I && I.n === s.n && I.n <= this.ids.length;
  },
  // Eyes on the foe: in a fight what lies beyond some 35 m goes one step coarser, and what is a speck there is left out. He looks at who wants to kill him, and there is haze over
  // the rest. The limit comes in from afar over two seconds, so that nothing changes at a stroke. R.eyes: 0 nobody near … 1 a fight. Rich leaves everything as it is
  far: 1e9,
  watch(dt) {
    const on = (G.combat || (G.player && G.player.lock)) && R.q < 2 && !Perf.off.eyes ? 1 : 0;
    R.eyes = clamp((R.eyes || 0) + (on ? dt / 2 : -dt / 4), 0, 1);
    this.far = R.eyes > 0 ? 35 + 75 * (1 - R.eyes) : 1e9;
  },
  NEXT: [1, 3, 1, 4, 4], // the level after each: 0 fine, 2 middle, 1 coarse, 3 far, 4 farther
  // s alone, whole, by the distance of its cluster: for what has no list here
  whole(s, mirror, lk) {
    const lod = s.vao2 ? s.mesh.has(mirror ? 4 : s.d > (s.lod || 24) * lk ? 1 : 0) : 0;
    s.mesh.draw(lod ? s.vao2 : s.vao, s.n, lod);
  },
  // How far a version may stray from the mesh, in pixels of the picture, before the next finer one takes its place: at that distance nobody can tell the two apart
  STRAY: 0.62,
  STRAY_MIRROR: 5,
  // …and from how many metres on that is so for an error of e metres, px pixels to the metre at one metre. What the water between greys may stray farther
  reach(e, px, stray) {
    const E = (e * px) / stray,
      f = R.fogD || 0.02;
    return (sqrt(1 + 4 * f * E) - 1) / (2 * f);
  },
  // E: the eye of this pass, px: how many pixels a metre covers at one metre from it.
  // Neighbours of one mesh go out together, in one draw for each level of detail. A prop takes its level by its own distance, measured to the
  // nearest side of it, and by its size: one three times as large keeps its fine shape three times as far. s.lod says how near the coarse
  // level may come, and MIDDLE at what share of that a mesh with a middle level goes over to it. Where the coarse level lacks ropes, netting
  // or lamps, the whole cluster is coarse or none of it, so that they go out as far away as can be. Better to bake it one that has them.
  // near: up to this far away a prop may stand in the eye's way (R.way). Such ones are left out here and kept in `jobs`, for a program that can open them
  // side: 1 only props that stand on settled ground, whatever tile they belong to; 2 only those that the front of their tile has yet to pass (Front); 0 all of them
  draw(list, start, pl, mirror, lk, E, px, near = 0, side = 0) {
    const s = list[start], first = this.lists.get(s.vao);
    if (!first || first.n !== s.n || first.n > this.ids.length) {
      this.whole(s, mirror, lk);
      return start;
    }
    const sway = s.kind === 'sway' ? abs(R.sway[1]) : 0, k2 = s.mesh.k2, far = s.far || 0,
      ex = E[0], ey = E[1], ez = E[2], k3 = s.mesh.k3, k4 = s.mesh.k4, k5 = s.mesh.k5, lacks = s.mesh.lacks, hold = this.HOLD, err = s.mesh.err,
      // from which distance on each version will do, for one of the model's own size: by how far it strays, where that is known, and never later than its lod says
      stray = mirror ? this.STRAY_MIRROR : this.STRAY, less = min(1, lk),
      // whoever made the model says from where on its coarse version will do. A farther one that strays more will do from farther away: not quite as many
      // times as far, for with every metre there is more water in between
      said = err && err[0] > 0 && err[0] < 1e6 ? (s.lod || 24) * lk * (mirror ? 0.5 : 1) : 1e9,
      far4 = k4 ? min(this.reach(err[2], px, stray) * less, said * max(1.5, pow(err[2] / err[0], 0.6))) : 1e9,
      far5 = k5 ? min(this.reach(err[3], px, stray) * less, said * max(2.2, pow(err[3] / err[0], 0.75))) : 1e9,
      near2 = err && k2 ? this.reach(err[0], px, stray) * less : 1e9,
      near3 = err && err[1] ? this.reach(err[1], px, stray) * less : 1e9,
      two = !k2 ? 0 : mirror ? 1 : lacks && !err ? 2 : 3; // from where on the second level will do (coarseFrom)
    const land = !mirror && Ridge.on;
    let all = 0, end = start, I = first, from = coarseFrom(two, s, lk, near2), n1 = 0, n2 = 0, n4 = 0, n5 = 0, job = null;
    for (;;) {
      const source = I.source, B = I.boxes, Z = I.size, L = I.level, H = I.off ? I.hidden : null, F = side ? list[end].b : null;
      for (let i = 0; i < I.n; i++) {
        const at = 16 * i, k = 6 * i;
        if (H && H[i]) continue;
        if (F) {
          const x = B[k], z = B[k + 2], r = hyp(B[k + 3], B[k + 5]), home = Front.home(F, x, B[k + 1] + B[k + 4], z, r);
          if (side === 1 ? !home : home || Front.silt(F, x, z, r)) continue;
        }
        // VS_MAIN adds the current, free ends and leaf flutter in world space.
        const pad = sway ? sway * (2.25 + 1.4 * abs(source[at + 14])) : 0;
        if (!this.visible(pl, B, k, pad)) continue;
        if (land && Ridge.hides(B[k], B[k + 1], B[k + 2], B[k + 3] + pad, B[k + 4], B[k + 5] + pad)) continue;
        // uFar has shrunk it to a point by here
        if (far && hyp(source[at + 3] - ex, source[at + 11] - ez) >= far) continue;
        const d = hyp(max(0, abs(B[k] - ex) - B[k + 3]), max(0, abs(B[k + 1] - ey) - B[k + 4]), max(0, abs(B[k + 2] - ez) - B[k + 5]));
        // less than two pixels across (in the mirror eight: there everything is stirred)
        if (hyp(B[k + 3], B[k + 4], B[k + 5]) * px < (mirror ? d * 4 : d > this.far ? d * 2.5 : d)) continue;
        if (d < near && (d < 1.3 || this.bars(B, k, ex, ey, ez))) {
          if (!job) {
            job = this.jobs[this.barred] || (this.jobs[this.barred] = { list: null, start: 0, end: 0, first: null, ids: new Float64Array(128), count: 0 });
            this.barred++;
            job.count = 0;
          }
          job.ids[job.count++] = I.first + i;
          continue;
        }
        let l = 1; // as in Mesh.draw: 0 fine, 1 coarse, 2 between them, 3 far, 4 farther
        if (!mirror) {
          const z = Z[i], own = from * z, was = L[i], h = was ? hold : 1;
          l = d > far5 * z * (was === 4 ? hold : 1) ? 4 : d > far4 * z * (was >= 3 ? hold : 1) ? 3 : d > own * (was === 1 || was >= 3 ? hold : 1) ? 1 : k3 && d > min(own * this.MIDDLE, near3 * z) * h ? 2 : 0;
          L[i] = l;
          if (d > this.far) l = this.NEXT[l];
          while (l && !(l === 1 ? k2 : l === 2 ? k3 : l === 3 ? k4 : k5)) l = l === 4 ? 3 : l === 3 ? 1 : 0;
        } else l = k5 && d > far5 * Z[i] ? 4 : k4 && d > far4 * Z[i] ? 3 : k2 ? 1 : 0;
        if (l === 1) n1++;
        else if (l === 2) n2++;
        else if (l === 3) n4++;
        else if (l) n5++;
        this.as[all] = l;
        this.found[all++] = I.first + i;
      }
      const t = list[end + 1];
      if (!t || t.mesh !== s.mesh || (side !== 1 && t.b !== s.b) || t.two !== s.two || t.em !== s.em || t.far !== s.far ||
          all + t.n > this.ids.length) break;
      I = this.lists.get(t.vao);
      if (!I || I.n !== t.n) break;
      from = coarseFrom(two, t, lk, near2);
      end++;
    }
    if (job) {
      job.list = list;
      job.start = start;
      job.end = end;
      job.first = first;
    }
    // the level in which those found coarse and those found between go out: a few small ones are not worth a draw of their own
    let coarse = 1, middle = 2, sketch = 3;
    const n0 = all - n1 - n2 - n4 - n5, k = s.mesh.k;
    let speck = 4;
    if (n5 && n4 && n5 * (k4 - k5) < this.CALL) {
      speck = 3;
      n4 += n5;
    } else if (n5 && !n4 && n1 && n5 * (k2 - k5) < this.CALL) {
      speck = 1;
      n1 += n5;
    }
    if (n4 && n1 && n4 * (k2 - k4) < this.CALL) {
      sketch = 1;
      n1 += n4;
    } else if (n4 && !n1 && !n2 && n0 && n4 * (k - k4) < this.CALL) sketch = 0;
    if (n1 && n2 && n1 * (k3 - k2) < this.CALL) {
      coarse = 2;
      n2 += n1;
    }
    if (n2 && n0 && n2 * (k - k3) < this.CALL) {
      middle = 0;
      if (coarse === 2) coarse = 0;
    }
    if (n1 && n0 && coarse === 1 && !(n2 && middle) && n1 * (k - k2) < this.CALL) coarse = 0;
    let count = 0, count2 = 0, count3 = 0, count4 = 0, count5 = 0;
    for (let i = 0; i < all; i++) {
      let l = this.as[i];
      if (l === 4) l = speck;
      if (l === 3) l = sketch;
      if (l === 2) l = middle;
      else if (l === 1) l = coarse;
      if (l === 4) this.ids5[count5++] = this.found[i];
      else if (l === 3) this.ids4[count4++] = this.found[i];
      else if (l === 1) this.ids2[count2++] = this.found[i];
      else if (l) this.ids3[count3++] = this.found[i];
      else this.ids[count++] = this.found[i];
    }
    const one = end === start;
    if (side === 2 && s.b) {
      // lists of its own: the settled props of the same clusters keep theirs
      if (count) this.send(list, start, end, first, 'view_', this.ids, count, 0, one);
      if (count3) this.send(list, start, end, first, 'middle_', this.ids3, count3, 2, one);
      if (count2) this.send(list, start, end, first, 'coarse_', this.ids2, count2, 1, one);
      if (count4) this.send(list, start, end, first, 'sketch_', this.ids4, count4, 3, one);
      if (count5) this.send(list, start, end, first, 'speck_', this.ids5, count5, 4, one);
      return end;
    }
    if (count) this.send(list, start, end, first, 'view', this.ids, count, 0, one);
    if (count3) this.send(list, start, end, first, 'middle', this.ids3, count3, 2, one);
    if (count2) this.send(list, start, end, first, mirror ? 'mirror' : 'coarse', this.ids2, count2, 1, one);
    if (count4) this.send(list, start, end, first, mirror ? 'mirror3' : 'sketch', this.ids4, count4, 3, one);
    if (count5) this.send(list, start, end, first, mirror ? 'mirror4' : 'speck', this.ids5, count5, 4, one);
    return end;
  },
  // The sea's shadow map (R.castSome): the props of one mesh from list[start] on, whatever clusters they stand in, in two draws at most.
  // pl: the edges of the map, c: its middle, texel: metres to one texel of it. A prop wholly outside the map is left out, and so is
  // one smaller than a texel, which the map could not hold. Each takes its level of detail by its own distance from the middle,
  // where the cluster used to choose for all: a cluster of rocks forty metres wide is no longer fine to its far end.
  cast(list, start, pl, c, near, texel) {
    const s = list[start], first = this.lists.get(s.vao), k2 = s.mesh.k2;
    if (!first || first.n !== s.n || first.n > this.ids.length) {
      const l = s.far_ ? s.mesh.has(1) : 0;
      s.mesh.draw(l ? s.vao2 : s.vao, s.n, l);
      return start;
    }
    // a coarse version strays from the fine one, the more the larger it is: where that is more than the map's bias allows, the fine one would lie in its shadow
    const err = s.mesh.err, true_ = err ? 0.05 / err[0] : 0;
    let count = 0, count2 = 0, end = start, I = first;
    for (;;) {
      const B = I.boxes, H = I.off ? I.hidden : null, Z = I.size;
      for (let i = 0; i < I.n; i++) {
        const k = 6 * i, r = hyp(B[k + 3], B[k + 4], B[k + 5]);
        if ((H && H[i]) || 2 * r < texel || !this.visible(pl, B, k, 0)) continue;
        if (k2 && (err ? Z[i] < true_ : r < 5) && hyp(B[k] - c[0], B[k + 2] - c[2]) - r > near) this.ids2[count2++] = I.first + i;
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
    if (Many.on) return s.mesh.list(ids, count, lod);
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
Bus.on('frame', t => Batches.watch(t.raw));
