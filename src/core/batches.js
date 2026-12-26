// Reject individual props inside a visible cluster. Merge adjacent draws
// in their original order. Colour, mirror and light each own a separate
// cache. Grains always use the full set of original transforms.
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
    for (let i = 0; i < I.n; i++) {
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
    for (const p of [I.view, I.mirror, I.light]) if (p) {
      Mesh.freeView(p.vao);
      Mesh.freeView(p.vao2);
      gl.deleteBuffer(p.buf);
    }
    I.source = I.boxes = I.view = I.mirror = I.light = null;
  },
  visible(pl, box, i, margin, up = margin) {
    const x = box[i], y = box[i+1], z = box[i+2],
      a = box[i+3] + margin, b = box[i+4] + up, c = box[i+5] + margin;
    for (let j = 0; j < pl.length; j++) {
      const p = pl[j];
      if (p[0]*x + p[1]*y + p[2]*z + p[3] + abs(p[0])*a + abs(p[1])*b + abs(p[2])*c < 0) return false;
    }
    return true;
  },
  port(I, key) {
    const buf = gl.createBuffer();
    const p = { buf, vao: I.mesh.indexView(0, null, buf), vao2: I.mesh.k2 ? I.mesh.indexView(1, null, buf) : null };
    I[key] = p;
    return p;
  },
  ids: new Float64Array(128),
  data: new Float32Array(128 * 16),
  draw(list, start, pl, mirror, lod, lk, lightEnd = 0) {
    const s = list[start], first = this.lists.get(s.vao);
    if (!first || first.n !== s.n || first.n > this.ids.length) {
      s.mesh.draw(lod ? s.vao2 : s.vao, s.n, lod);
      return start;
    }
    const sway = !lightEnd && s.kind === 'sway' ? abs(R.sway[1]) : 0,
      eye = R.cam.pos, far = !lightEnd && s.kind === 'inst' && s.far > 0 ? s.far + .05 : 0;
    let count = 0, end = start, I = first;
    for (;;) {
      const source = I.source;
      for (let i = 0; i < I.n; i++) {
        const at = 16 * i;
        // Past the original smoothstep endpoint every vertex of a rigid
        // instance lands on the same anchor. Keep the entire fade, and
        // never apply this to moving leaves, forming tiles or shadows.
        if (far) {
          const dx = source[at+3]-eye[0], dz = source[at+11]-eye[2];
          if (dx*dx+dz*dz > far*far) continue;
        }
        // VS_MAIN's current and free ends move only in XZ. Their maximum
        // amplitudes are 1.15*hypot(1.35,.5) and .9*hypot(1,.5).
        // Flutter adds at most .066 in XZ and .0462 in Y.
        const pad = sway ? sway * (1.75 + 1.02 * abs(source[at + 14])) : 0;
        if (!this.visible(pl, I.boxes, i * 6, pad, sway * .05)) continue;
        this.ids[count++] = I.first + i;
      }
      const t = list[end + 1];
      if (!t || t.mesh !== s.mesh || !t.n || count + t.n > this.ids.length) break;
      if (lightEnd) {
        if (end + 1 >= lightEnd || list.lods[end+1] !== lod) break;
      } else if (t.b || t.kind !== s.kind || t.two !== s.two || t.em !== s.em || t.far !== s.far ||
          (t.vao2 && (mirror || t.d > (t.lod || 24) * lk) ? 1 : 0) !== lod) break;
      I = this.lists.get(t.vao);
      if (!I || I.n !== t.n) break;
      end++;
    }
    if (!count) return end;
    if (end === start && count === s.n) {
      s.mesh.draw(lod ? s.vao2 : s.vao, s.n, lod);
      return end;
    }
    // Keep the mirror separate. When the same instances remain visible
    // the GPU already has the exact data. Tile replacements get new IDs.
    const key = lightEnd ? 'light' : mirror ? 'mirror' : 'view';
    const p = first[key] || this.port(first, key);
    let k = 0;
    if (p.count === count) while (k < count && p.ids[k] === this.ids[k]) k++;
    if (k < count) {
      if (!p.ids || p.ids.length < count) p.ids = new Float64Array(max(16, count * 2));
      for (; k < count; k++) p.ids[k] = this.ids[k];
      p.count = count;
      // Copy matrices only on a cache miss. IDs from each list occur
      // together and in source order, even when some are out of view.
      let cursor = 0;
      for (let j = start; j <= end && cursor < count; j++) {
        const group = this.lists.get(list[j].vao), src = group.source;
        while (cursor < count) {
          const i = this.ids[cursor] - group.first;
          if (i < 0 || i >= group.n) break;
          const from = i * 16, to = 16 * cursor++;
          for (let n = 0; n < 16; n++) this.data[to + n] = src[from + n];
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, p.buf);
      gl.bufferData(gl.ARRAY_BUFFER, this.data, gl.DYNAMIC_DRAW, 0, count * 16);
    }
    s.mesh.draw(lod ? p.vao2 : p.vao, count, lod);
    return end;
  },
};
