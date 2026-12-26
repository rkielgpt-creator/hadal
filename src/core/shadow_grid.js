// Broad phase for the *receivers* of the moving shadow map. Depth is
// cleared to 1. Outside the projected caster silhouettes (plus the entire
// filter footprint) every comparison of shadowAt returns 1. Keep the
// original map, sample locations, bias and kernel inside occupied cells.
const ShadowGrid = {
  // Virtual UV origin and power-of-two scale of the physical depth target.
  page: new Float32Array([0, 0, 1]),
  rows: new Uint32Array(32),
  work: new Float64Array(6),
  begin(matrix, resolution) {
    this.M = matrix;
    // Radius < 1.9 texels, bilinear filtering adds at most one. Allow
    // extra space for rasterization, transformed bounds and FP rounding.
    this.pad = 4 / resolution;
    this.full = false;
    this.rows.fill(0);
    this.left = this.bottom = 32;
    this.right = this.top = -1;
  },
  fallback() {
    this.rows.fill(0xffffffff);
    this.full = true;
    this.page[0] = this.page[1] = 0;
    this.page[2] = 1;
  },
  plan(r, planes) {
    this.begin(r.MD, r.Q.sh);
    for (const a of r.actors) {
      if (this.full) break;
      if (a.hide || a.noShadow || (a.skin && !PoseBounds.visible(a, planes))) continue;
      if (a.copies) {
        for (let i = 0; i < a.copies; i++) this.actor(a, i * a.stride);
      } else this.actor(a, 0);
    }
    for (const c of r.cloths) if (!c.hide) this.cloth(c);
    return this.fit();
  },
  fit() {
    if (this.full) return 32;
    // Crop only empty cells. The padded caster bounds include the whole
    // filter even where a tap falls in a neighbouring cell. Align to
    // texels so translating the viewport never changes the sample grid.
    const span = max(this.right - this.left, this.top - this.bottom) + 1,
      side = span <= 8 ? 8 : span <= 16 ? 16 : 32;
    this.page[0] = clamp((this.left + this.right + 1 - side) >> 1, 0, 32 - side) / 32;
    this.page[1] = clamp((this.bottom + this.top + 1 - side) >> 1, 0, 32 - side) / 32;
    this.page[2] = 32 / side;
    return side;
  },
  mark(b) {
    if (this.full) return;
    if (!b) return this.fallback();
    const m = this.M;
    // Project a world AABB through the same orthographic matrix as VS_MAIN.
    // Bound cancellation at large world coordinates as well as near zero.
    const x = (b[0]+b[3])*.5, y = (b[1]+b[4])*.5, z = (b[2]+b[5])*.5,
      a = (b[3]-b[0])*.5, d = (b[4]-b[1])*.5, e = (b[5]-b[2])*.5;
    if (!(a >= 0 && d >= 0 && e >= 0)) return this.fallback();
    const cx = m[0]*x + m[4]*y + m[8]*z + m[12],
      cy = m[1]*x + m[5]*y + m[9]*z + m[13],
      pad = this.pad * 2 + .00002 * (1 + abs(x) + abs(y) + abs(z) + a + d + e),
      w = abs(m[0])*a + abs(m[4])*d + abs(m[8])*e + pad,
      h = abs(m[1])*a + abs(m[5])*d + abs(m[9])*e + pad;
    if (!Number.isFinite(cx+cy+w+h)) return this.fallback();
    const x0 = max(0, floor((1+cx-w)*16)), x1 = min(31, floor((1+cx+w)*16)),
      y0 = max(0, floor((1+cy-h)*16)), y1 = min(31, floor((1+cy+h)*16));
    if (x1 < x0 || y1 < y0) return;
    this.left = min(this.left, x0); this.right = max(this.right, x1);
    this.bottom = min(this.bottom, y0); this.top = max(this.top, y1);
    const span = (-1 << x0) & (0xffffffff >>> (31-x1));
    for (let j = y0; j <= y1; j++) this.rows[j] |= span;
  },
  actor(a, offset) {
    if (this.full) return;
    // A severed or procedurally replaced body may draw additional geometry.
    if (a.skin) return this.mark(PoseBounds.box(a, offset, true));
    if (!a.mesh || (a.wnd?.on && !(a.wnd.originalDepth && a.wnd.mesh === a.mesh))) return this.fallback();
    const {lo,hi} = a.mesh, m = a.m, b = this.work;
    if (!lo || !hi || !m) return this.fallback();
    for (let i = 0; i < 3; i++) {
      let l = m[12+i], h = l;
      for (let j = 0; j < 3; j++) {
        const x = m[j*4+i]*lo[j], y = m[j*4+i]*hi[j];
        l += min(x,y); h += max(x,y);
      }
      b[i] = l-.025; b[3+i] = h+.025;
    }
    this.mark(b);
  },
  cloth(c) {
    if (this.full) return;
    // Refined vertices can overshoot simulation nodes. Bound the positions
    // that actually went to the GPU, including the outer edge of the cape.
    const v = c.vd, b = this.work;
    if (!v?.length || v.length !== c.rx*c.ry*11) return this.fallback();
    b.fill(Infinity, 0, 3); b.fill(-Infinity, 3);
    for (let i = 0; i < v.length; i += 11) {
      b[0] = min(b[0], v[i]); b[3] = max(b[3], v[i]);
      b[1] = min(b[1], v[i+1]); b[4] = max(b[4], v[i+1]);
      b[2] = min(b[2], v[i+2]); b[5] = max(b[5], v[i+2]);
    }
    this.mark(b);
  },
};
