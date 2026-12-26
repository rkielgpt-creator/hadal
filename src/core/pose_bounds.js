// The shader blends up to four transformed bind positions with nonnegative
// weights. Their enclosing box also contains every blend, so it is safe to
// reject a whole skin even when bones turn, stretch or move independently.
const PoseBounds = {
  prepare(mesh, d) {
    mesh.poseBounds = null;
    if (!d?.sk || d.st !== 28 || !Number.isInteger(d.n) || d.n <= 0 ||
        !(d.ab instanceof ArrayBuffer) || d.ab.byteLength !== d.n * d.st ||
        !(d.ext > 0) || !Number.isFinite(d.ext) || !d.lo ||
        !Number.isFinite(d.lo[0] + d.lo[1] + d.lo[2])) return;
    const pos = new Uint16Array(d.ab), skin = new Uint8Array(d.ab),
      low = new Float64Array(3 * MAXB).fill(Infinity),
      high = new Float64Array(3 * MAXB).fill(-Infinity);
    let count = 0;
    for (let v = 0, k = 20; v < d.n; v++, k += 28) {
      if (skin[k + 4] + skin[k + 5] + skin[k + 6] + skin[k + 7] !== 255) return;
      // Include even a 1/255 influence, across both levels of detail.
      for (let j = 0; j < 4; j++) {
        if (!skin[k + 4 + j]) continue;
        const b = skin[k + j] * 3;
        if (b >= low.length) return;
        if (low[b] === Infinity) count++;
        for (let axis = 0; axis < 3; axis++) {
          const a = b + axis, p = pos[v * 14 + axis];
          if (p < low[a]) low[a] = p;
          if (p > high[a]) high[a] = p;
        }
      }
    }
    // Pack bone matrix offset, centre and half extents. Expand slightly
    // for the shader's single-precision decode of compressed positions.
    const boxes = new Float64Array(count * 7), unit = d.ext / 65535;
    for (let b = 0, o = 0; b < low.length; b += 3) {
      if (low[b] === Infinity) continue;
      boxes[o] = b * 4;
      for (let a = 0; a < 3; a++) {
        const l = low[b + a], h = high[b + a];
        boxes[o + 1 + a] = d.lo[a] + (l + h) * 0.5 * unit;
        boxes[o + 4 + a] = (h - l) * 0.5 * unit + (abs(d.lo[a]) + d.ext) * 0.000004;
      }
      o += 7;
    }
    mesh.poseBounds = boxes;
  },
  // Pose the boxes once per actor per frame, before testing the light,
  // reflected eye and main eye against their own clipping planes.
  cache: new WeakMap(),
  box(actor, offset = 0, depth = false) {
    const boxes = actor.mesh?.poseBounds, row = actor.row;
    if (!actor.skin || !actor.mesh?.sk || !(boxes instanceof Float64Array) || !boxes.length ||
        (actor.wnd?.on && !(depth && actor.wnd.originalDepth && actor.wnd.mesh === actor.mesh)) ||
        !Number.isInteger(row) || row < 0 || row >= MAXROW ||
        !R.rowUsed[row] || !Number.isInteger(offset) || offset < 0 ||
        offset + boxes[boxes.length - 7] / 12 >= MAXB) return null;
    let box = this.cache.get(actor);
    if (!box) {
      box = { frame: -1, row: -1, boxes: null, data: new Float64Array(6) };
      this.cache.set(actor, box);
    }
    const bounds = box.data;
    if (box.frame !== R.frame || box.row !== row || box.boxes !== boxes || box.offset !== offset) {
      const bones = R.bones, base = (row * MAXB + offset) * 12;
      bounds.fill(Infinity, 0, 3);
      bounds.fill(-Infinity, 3);
      for (let o = 0; o < boxes.length; o += 7) {
        let m = base + boxes[o];
        for (let a = 0; a < 3; a++, m += 4) {
          const x = bones[m], y = bones[m + 1], z = bones[m + 2],
            centre = x * boxes[o + 1] + y * boxes[o + 2] + z * boxes[o + 3] + bones[m + 3],
            radius = abs(x) * boxes[o + 4] + abs(y) * boxes[o + 5] + abs(z) * boxes[o + 6];
          if (!Number.isFinite(centre + radius)) {
            box.frame = -1;
            return null;
          }
          if (centre - radius < bounds[a]) bounds[a] = centre - radius;
          if (centre + radius > bounds[a + 3]) bounds[a + 3] = centre + radius;
        }
      }
      box.frame = R.frame;
      box.row = row;
      box.boxes = boxes;
      box.offset = offset;
    }
    return bounds;
  },
  visible(actor, planes) {
    if (actor.copies || !planes?.length) return true;
    const bounds = this.box(actor);
    if (!bounds) return true;
    for (let i = 0; i < planes.length; i++) {
      const p = planes[i];
      // Most positive corner along the inward normal. Leave a small
      // overlap for matrix blending and clip-space rounding near an edge.
      const x = p[0] * bounds[p[0] < 0 ? 0 : 3],
        y = p[1] * bounds[p[1] < 0 ? 1 : 4],
        z = p[2] * bounds[p[2] < 0 ? 2 : 5];
      if (x + y + z + p[3] < -0.02 - (abs(x) + abs(y) + abs(z) + abs(p[3])) * 0.00001) return false;
    }
    return true;
  },
};
