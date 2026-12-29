// ───────────────────────── the moving things' shadow map, only where something moves
// The map covers 22 metres round the player and is drawn anew for every picture, though a few bodies and a cape fill a small part
// of it. Before it is drawn, everything that will be drawn into it is laid on a grid of 32 by 32 cells: the posed boxes of the
// bodies, the boxes of the rigid things, the cape's own vertices, each widened by the reach of the filter that reads the map. Then
//   rows   a bit for every cell that holds something. A point of the picture in any other cell is lit without asking the map,
//          which is what the empty map would have answered (GLSL_LIGHT, mayCast)
//   page   the square of 8, 16 or 32 cells that holds all of them: the map is drawn into a target of that size, moved by whole
//          texels, with the projection, the bias and the filter it always had. [where it begins, how often it goes into the whole]
// Whatever cannot be bounded for certain (a body that something has been cut off, a thing without a box) takes the whole map, as before.
const ShadowGrid = {
  page: new Float32Array([0, 0, 1]),
  rows: new Uint32Array(32),
  work: new Float64Array(6),
  begin(M, res) {
    this.M = M;
    // the filter reaches 1.9 texels and the card blends one more; the rest is for rounding
    this.pad = 4 / res;
    this.full = false;
    this.rows.fill(0);
    this.left = this.bottom = 32;
    this.right = this.top = -1;
  },
  whole() {
    this.rows.fill(0xffffffff);
    this.full = true;
    this.page[0] = this.page[1] = 0;
    this.page[2] = 1;
  },
  // r: the renderer, planes: the edges of the map, res: how many texels wide the whole of it is. Returns how many cells wide the page is
  plan(r, planes, res) {
    this.begin(r.MD, res);
    for (const a of r.actors) {
      if (this.full) break;
      if (a.hide || a.noShadow || (a.skin && !PoseBounds.visible(a, planes))) continue;
      if (a.copies) for (let i = 0; i < a.copies; i++) this.actor(a, i * a.stride);
      else this.actor(a, a.off || 0);
    }
    for (const c of r.cloths) if (!c.hide) this.cloth(c);
    // what brings its own program says itself where its shadows fall: f.cast(grid) marks them. One that does not say takes the whole map
    for (const f of r.living || []) {
      if (this.full) break;
      if (f.cast) f.cast(this);
      else this.whole();
    }
    return this.fit();
  },
  fit() {
    if (this.full) return 32;
    const span = max(this.right - this.left, this.top - this.bottom) + 1,
      side = span <= 8 ? 8 : span <= 16 ? 16 : 32;
    this.page[0] = clamp((this.left + this.right + 1 - side) >> 1, 0, 32 - side) / 32;
    this.page[1] = clamp((this.bottom + this.top + 1 - side) >> 1, 0, 32 - side) / 32;
    this.page[2] = 32 / side;
    return side;
  },
  // a box in the world, [low, high]
  mark(b) {
    if (this.full) return;
    if (!b) return this.whole();
    const m = this.M,
      x = (b[0] + b[3]) * 0.5, y = (b[1] + b[4]) * 0.5, z = (b[2] + b[5]) * 0.5,
      a = (b[3] - b[0]) * 0.5, d = (b[4] - b[1]) * 0.5, e = (b[5] - b[2]) * 0.5;
    if (!(a >= 0 && d >= 0 && e >= 0)) return this.whole();
    const cx = m[0] * x + m[4] * y + m[8] * z + m[12],
      cy = m[1] * x + m[5] * y + m[9] * z + m[13],
      pad = this.pad * 2 + 0.00002 * (1 + abs(x) + abs(y) + abs(z) + a + d + e),
      w = abs(m[0]) * a + abs(m[4]) * d + abs(m[8]) * e + pad,
      h = abs(m[1]) * a + abs(m[5]) * d + abs(m[9]) * e + pad;
    if (!Number.isFinite(cx + cy + w + h)) return this.whole();
    const x0 = max(0, floor((1 + cx - w) * 16)), x1 = min(31, floor((1 + cx + w) * 16)),
      y0 = max(0, floor((1 + cy - h) * 16)), y1 = min(31, floor((1 + cy + h) * 16));
    if (x1 < x0 || y1 < y0) return;
    this.left = min(this.left, x0);
    this.right = max(this.right, x1);
    this.bottom = min(this.bottom, y0);
    this.top = max(this.top, y1);
    const span = (-1 << x0) & (0xffffffff >>> (31 - x1));
    for (let j = y0; j <= y1; j++) this.rows[j] |= span;
  },
  // a ball in the world
  ball(x, y, z, r) {
    const b = this.work;
    b[0] = x - r;
    b[1] = y - r;
    b[2] = z - r;
    b[3] = x + r;
    b[4] = y + r;
    b[5] = z + r;
    this.mark(b);
  },
  // off: where in its row of bones this copy of the body begins
  actor(a, off) {
    if (this.full) return;
    // a piece that was cut off says itself how far it reaches (BodyPiece)
    if (a.ball) return this.ball(a.ball.p[0], a.ball.p[1], a.ball.p[2], a.ball.r);
    // What has been done to a body (core/wounds.js) is paint to the depth programs, which do not read it. Where something has come off, the body is a shorter
    // list of the same triangles, some of them cut (Hide.draw, k), and what closes the stump throws no shadow of its own: all of it lies within the boxes of
    // the whole body. A blade's coat is paint only. Anything else that wounds is not known here.
    const w = a.wnd && a.wnd.on ? a.wnd : null;
    if (!a.mesh || (w && !(w instanceof Hide ? w.mesh === a.mesh : w instanceof Coat))) return this.whole();
    const b = this.work;
    if (a.skin) {
      const B = a.mesh.poseBounds, row = a.row;
      if (!a.mesh.sk || !(B instanceof Float64Array) || !B.length || !Number.isInteger(row) || row < 0 || row >= MAXROW || !R.rowUsed[row] || !Number.isInteger(off) || off < 0) return this.whole();
      const bones = R.bones, base = (row * MAXB + off) * 12, end = (row + 1) * MAXB * 12;
      b.fill(Infinity, 0, 3);
      b.fill(-Infinity, 3);
      for (let o = 0; o < B.length; o += 7) {
        let m = base + B[o];
        if (m + 12 > end) return this.whole();
        for (let i = 0; i < 3; i++, m += 4) {
          const x = bones[m], y = bones[m + 1], z = bones[m + 2],
            c = x * B[o + 1] + y * B[o + 2] + z * B[o + 3] + bones[m + 3],
            r = abs(x) * B[o + 4] + abs(y) * B[o + 5] + abs(z) * B[o + 6] + 0.025;
          if (c - r < b[i]) b[i] = c - r;
          if (c + r > b[i + 3]) b[i + 3] = c + r;
        }
      }
      return this.mark(b);
    }
    const { lo, hi } = a.mesh, m = a.m;
    if (!lo || !hi || !m || a.copies) return this.whole();
    for (let i = 0; i < 3; i++) {
      let l = m[12 + i], h = l;
      for (let j = 0; j < 3; j++) {
        const x = m[j * 4 + i] * lo[j], y = m[j * 4 + i] * hi[j];
        l += min(x, y);
        h += max(x, y);
      }
      b[i] = l - 0.025;
      b[3 + i] = h + 0.025;
    }
    this.mark(b);
  },
  // the vertices that went to the graphics card, which can lie outside the knots of the sheet
  cloth(c) {
    if (this.full) return;
    if (c.box) return this.mark(c.box);
    const v = c.vd, b = this.work;
    if (!v || !v.length || v.length !== c.rx * c.ry * 11) return this.whole();
    b.fill(Infinity, 0, 3);
    b.fill(-Infinity, 3);
    for (let i = 0; i < v.length; i += 11)
      for (let k = 0; k < 3; k++) {
        if (v[i + k] < b[k]) b[k] = v[i + k];
        if (v[i + k] > b[k + 3]) b[k + 3] = v[i + k];
      }
    this.mark(b);
  },
};
