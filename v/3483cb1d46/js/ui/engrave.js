// ───────────────────────── the engraver: turns a picture into lines cut in copper ─────────────────────────
// Engrave.cut(source, w, h, { ink, oval }) answers a canvas: ink on nothing, so it can lie on any paper. The darker the picture, the wider
// the line and the more ways it is crossed; the lines bend over whatever is bright, which is what makes a flat thing look round.
const Engrave = {
  // box blur, twice each way, on one plane of floats
  blur(a, w, h, r) {
    const b = new Float32Array(a.length),
      pass = (src, dst, n, m, sn, sm) => {
        const k = 1 / (2 * r + 1);
        for (let j = 0; j < m; j++) {
          const o = j * sm;
          let s = src[o] * r;
          for (let i = 0; i <= r; i++) s += src[o + min(n - 1, i) * sn];
          for (let i = 0; i < n; i++) {
            dst[o + i * sn] = s * k;
            s += src[o + min(n - 1, i + r + 1) * sn] - src[o + max(0, i - r) * sn];
          }
        }
      },
      out = new Float32Array(a);
    for (let k = 0; k < 2; k++) {
      pass(out, b, w, h, 1, w);
      pass(b, out, h, w, w, 1);
    }
    return out;
  },
  // the picture as one plane of light, stretched so that the darkest is dark and the brightest is paper
  light(src, w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }),
      sw = src.naturalWidth || src.width,
      sh = src.naturalHeight || src.height,
      k = max(w / sw, h / sh);
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k);
    const d = g.getImageData(0, 0, w, h).data,
      a = new Float32Array(w * h),
      hist = new Uint32Array(256);
    for (let i = 0; i < a.length; i++) {
      const v = d[i * 4] * 0.36 + d[i * 4 + 1] * 0.5 + d[i * 4 + 2] * 0.14;
      a[i] = v / 255;
      hist[v | 0]++;
    }
    let lo = 0,
      hi = 255,
      n = 0;
    while (lo < 255 && (n += hist[lo]) < a.length * 0.02) lo++;
    n = 0;
    while (hi > lo + 8 && (n += hist[hi]) < a.length * 0.012) hi--;
    const s = 255 / max(16, hi - lo);
    for (let i = 0; i < a.length; i++) a[i] = sat((a[i] - lo / 255) * s);
    return a;
  },
  cut(src, w, h, { ink = [30, 30, 34], oval = 0, period = max(3.4, w / 132), turn = -0.12, gamma = 0.72 } = {}) {
    const L = this.light(src, w, h),
      soft = this.blur(L, w, h, max(2, round(w / 90))),
      wide = this.blur(L, w, h, max(5, round(w / 22))),
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d'),
      out = g.createImageData(w, h);
    engraveRows(L, soft, wide, out.data, w, h, ink, oval, period, turn, gamma);
    g.putImageData(out, 0, 0);
    return c;
  },
};
// one long loop over typed arrays: fast in every browser
function engraveRows(L, soft, wide, D, w, h, ink, oval, P, turn, gamma) {
  const ca = Math.cos(turn),
    sa = Math.sin(turn),
    c2 = Math.cos(turn + 1.02),
    s2 = Math.sin(turn + 1.02),
    c3 = Math.cos(turn - 0.86),
    s3 = Math.sin(turn - 0.86),
    aa = 1.15 / P;
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      // a little more bite where a thing stands out from its surroundings
      let v = L[i] * 0.45 + soft[i] * 0.55;
      v = Math.pow(Math.min(1, Math.max(0, v + (v - wide[i]) * 0.55)), gamma);
      const nx = (x / w) * 2 - 1,
        ny = (y / h) * 2 - 1;
      let fade = 0;
      if (oval) {
        const r = Math.sqrt(nx * nx + ny * ny);
        fade = r > 0.78 ? Math.min(1, (r - 0.78) / 0.2) : 0;
      } else {
        const m = Math.max(Math.abs(nx), Math.abs(ny));
        fade = m > 0.84 ? Math.min(1, (m - 0.84) / 0.15) : 0;
      }
      v += (1 - v) * fade * fade * (3 - 2 * fade);
      const dark = 1 - v,
        bend = soft[i] * P * 3.1 + wide[i] * P * 2.2;
      // first set of lines
      let t = (y * ca + x * sa + bend) / P;
      t = Math.abs(t - Math.floor(t) - 0.5) * 2;
      let hw = dark * 1.04 - 0.06,
        k = hw <= 0 ? 0 : Math.min(1, Math.max(0, (hw - t) / aa + 0.5));
      // second, across it, in the half dark
      if (dark > 0.48) {
        t = (y * c2 + x * s2 + bend * 0.5) / (P * 1.04);
        t = Math.abs(t - Math.floor(t) - 0.5) * 2;
        hw = (dark - 0.48) * 1.35;
        k = Math.max(k, Math.min(1, Math.max(0, (hw - t) / aa + 0.5)));
        if (dark > 0.72) {
          t = (y * c3 + x * s3) / (P * 0.98);
          t = Math.abs(t - Math.floor(t) - 0.5) * 2;
          hw = (dark - 0.72) * 2.6;
          k = Math.max(k, Math.min(1, Math.max(0, (hw - t) / aa + 0.5)));
        }
      }
      // the outline, where light meets dark
      if (x > 0 && y > 0 && x < w - 1 && y < h - 1) {
        const gx = soft[i + 1] - soft[i - 1],
          gy = soft[i + w] - soft[i - w],
          e = Math.sqrt(gx * gx + gy * gy) * P * 1.7;
        if (e > 0.32) k = Math.max(k, Math.min(1, (e - 0.32) * 2.4) * (1 - fade));
      }
      const o = i * 4;
      D[o] = ink[0];
      D[o + 1] = ink[1];
      D[o + 2] = ink[2];
      D[o + 3] = k * 238;
    }
}
