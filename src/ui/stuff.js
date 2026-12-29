// ───────────────────────── stuff: paper, slate, brass, timber, stone. Painted once on a small canvas, used wherever something is written ─────────────────────────
const Stuff = (() => {
  const rnd = seed => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // tiling value noise, several octaves, as one Float32Array in 0…1
  function* noise(w, h, cx, cy, oct, seed) {
    const out = new Float32Array(w * h);
    let amp = 0.5,
      sum = 0;
    for (let o = 0; o < oct; o++) {
      const gx = max(1, round((w / cx) * 2 ** o)),
        gy = max(1, round((h / cy) * 2 ** o)),
        r = rnd(seed + o * 977),
        g = new Float32Array(gx * gy);
      for (let i = 0; i < g.length; i++) g[i] = r();
      octave(out, g, gx, gy, w, h, amp);
      sum += amp;
      amp *= 0.5;
      yield;
    }
    for (let i = 0; i < out.length; i++) out[i] /= sum;
    return out;
  }
  const whole = g => {
    for (;;) {
      const r = g.next();
      if (r.done) return r.value;
    }
  };
  function octave(out, g, gx, gy, w, h, amp) {
    for (let y = 0; y < h; y++) {
      const fy = (y / h) * gy,
        y0 = fy | 0,
        ty = fy - y0,
        sy = ty * ty * (3 - 2 * ty),
        a = (y0 % gy) * gx,
        b = ((y0 + 1) % gy) * gx;
      for (let x = 0; x < w; x++) {
        const fx = (x / w) * gx,
          x0 = fx | 0,
          tx = fx - x0,
          sx = tx * tx * (3 - 2 * tx),
          i = x0 % gx,
          j = (x0 + 1) % gx,
          p = g[a + i] + (g[a + j] - g[a + i]) * sx,
          q = g[b + i] + (g[b + j] - g[b + i]) * sx;
        out[y * w + x] += (p + (q - p) * sy) * amp;
      }
    }
  }
  const mix = (a, b, t) => a + (b - a) * t,
    hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  // paints w × h from a function of the noises: f(i, x, y) => [r, g, b]
  function* paint(w, h, f) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d'),
      d = g.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++) {
      if (y % 32 === 31) yield;
      for (let x = 0; x < w; x++, i++) {
        const p = f(i, x, y);
        d.data[i * 4] = p[0];
        d.data[i * 4 + 1] = p[1];
        d.data[i * 4 + 2] = p[2];
        d.data[i * 4 + 3] = p[3] === undefined ? 255 : p[3];
      }
    }
    g.putImageData(d, 0, 0);
    return c;
  }
  const N = 384,
    MAKE = {
      *paper() {
        const big = yield* noise(N, N, 190, 190, 4, 5),
          fib = yield* noise(N, N, 5, 46, 2, 9),
          fin = yield* noise(N, N, 3, 3, 1, 3),
          a = hex('#cdbd98'),
          b = hex('#e4d8bb'),
          s = hex('#a58a5c');
        const c = yield* paint(N, N, i => {
          const t = big[i],
            v = (fib[i] - 0.5) * 15 + (fin[i] - 0.5) * 11,
            st = smooth(0.62, 0.86, 1 - t) * 0.42;
          return [0, 1, 2].map(k => mix(mix(a[k], b[k], smooth(0.25, 0.7, t)), s[k], st) + v);
        });
        const g = c.getContext('2d'),
          r = rnd(4);
        g.globalAlpha = 0.16;
        for (let i = 0; i < 90; i++) {
          g.strokeStyle = r() < 0.5 ? '#6d5633' : '#fff6de';
          g.lineWidth = 0.6;
          g.beginPath();
          const x = r() * N,
            y = r() * N,
            q = r() * 7;
          g.moveTo(x, y);
          g.quadraticCurveTo(x + r() * 12 - 6, y + r() * 12 - 6, x + cos(q) * 13, y + sin(q) * 13);
          g.stroke();
        }
        return c;
      },
      *slate() {
        const a = yield* noise(N, N, 160, 40, 4, 21),
          b = yield* noise(N, N, 4, 3, 1, 8);
        return yield* paint(N, N, i => {
          const v = 30 + a[i] * 26 + (b[i] - 0.5) * 9 + (a[i] > 0.62 ? 5 : 0);
          return [v * 0.86, v * 1.0, v * 1.05];
        });
      },
      *stone() {
        const a = yield* noise(N, N, 120, 120, 5, 31),
          b = yield* noise(N, N, 4, 4, 1, 12),
          c = yield* noise(N, N, 60, 60, 3, 77);
        return yield* paint(N, N, i => {
          const pit = b[i] > 0.86 ? -26 : 0,
            li = smooth(0.6, 0.78, c[i]) * 24,
            v = 122 + (a[i] - 0.5) * 82 + (b[i] - 0.5) * 22 + pit;
          return [v * 0.98 - li * 0.4, v + li * 0.2, v * 0.95 - li * 0.6];
        });
      },
      *wood() {
        const a = yield* noise(N, N, 26, 330, 4, 41),
          b = yield* noise(N, N, 3, 60, 2, 14),
          c = yield* noise(N, N, 150, 150, 2, 6);
        return yield* paint(N, N, i => {
          const ring = 0.5 + 0.5 * sin(a[i] * 46),
            v = 0.66 + ring * 0.13 + (b[i] - 0.5) * 0.34 + (c[i] - 0.5) * 0.26;
          return [v * 172, v * 157, v * 132];
        });
      },
      *brass() {
        const a = yield* noise(N, N, 210, 4, 3, 51),
          b = yield* noise(N, N, 120, 120, 4, 17),
          c = yield* noise(N, N, 3, 3, 1, 2);
        return yield* paint(N, N, i => {
          const v = 0.8 + (a[i] - 0.5) * 0.16 + (c[i] - 0.5) * 0.06,
            g = smooth(0.56, 0.78, b[i]);
          return [mix(v * 214, 74, g * 0.55), mix(v * 168, 108, g * 0.55), mix(v * 92, 88, g * 0.55)];
        });
      },
      *tag() {
        const a = yield* noise(N, N, 130, 130, 4, 61),
          b = yield* noise(N, N, 4, 30, 2, 19);
        return yield* paint(N, N, i => {
          const v = (a[i] - 0.5) * 34 + (b[i] - 0.5) * 16;
          return [196 + v, 166 + v, 116 + v];
        });
      },
      *tar() {
        const a = yield* noise(N, N, 26, 300, 4, 71),
          b = yield* noise(N, N, 90, 90, 4, 29);
        return yield* paint(N, N, i => {
          const v = 20 + a[i] * 22 + b[i] * 14;
          return [v * 1.02, v * 0.98, v * 0.92];
        });
      },
    },
    url = {},
    can = {},
    says = (k, c) => url[k] || (url[k] = `url(${c.toDataURL('image/jpeg', 0.86)})`);
  return {
    rnd,
    noise: (...a) => whole(noise(...a)),
    // the canvas itself, for drawing with
    canvas: k => can[k] || (can[k] = whole(MAKE[k]())),
    // the same as a CSS background
    css: k => url[k] || says(k, can[k] || whole(MAKE[k]())),
    // all of them a little at a time in the first quiet minute, for a page that is picked up is read at once. No canvas is kept
    *ready() {
      for (const k in MAKE) {
        if (url[k]) continue;
        const c = can[k] || (yield* MAKE[k]());
        yield;
        if (url[k]) continue;
        const b = yield new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.86)),
          u = b && URL.createObjectURL(b),
          im = new Image();
        // unfolded now, and not when it is held before him; and where a page may not show such a picture, it is made the other way when it is wanted
        const good = u && (yield new Promise(ok => ((im.onload = () => ok(true)), (im.onerror = () => ok(false)), (im.src = u))));
        if (good && !url[k]) url[k] = `url(${u})`;
        yield;
      }
    },
  };
})();
