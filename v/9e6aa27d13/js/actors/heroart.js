// ───────────────────────── what is painted and sewn on the Fathomer's cloth ─────────────────────────
// Drawn once on a canvas: oxblood wool dried white by many tides, depth lines and soundings stitched over it like a chart, the sign of the
// order between the shoulders, sailcloth patches, a hem worn to ribbons. Colour and coverage in one picture; gloss, metal and height in another.
const HeroArt = {
  made: {},
  // a small steady dice, so that everybody's cape is the same cape
  dice(s) {
    return () => ((s = (s * 16807) % 2147483647) & 0xfffffff) / 0xfffffff;
  },
  pair(w, h) {
    const mk = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    };
    const a = mk(),
      b = mk();
    return { w, h, a, b, g: a.getContext('2d'), k: b.getContext('2d') };
  },
  // draw the same path on both sheets: colour here, (rough, metal, height) there
  thread(S, path, col, w, o = {}) {
    const { g, k } = S;
    for (const [c, dx, st] of [
      [g, 1.4, 'rgba(12,3,2,.55)'],
      [g, 0, col],
      [k, 0, o.k || 'rgba(120,175,0,1)'],
    ]) {
      c.save();
      c.translate(dx * 0.6, dx);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = st;
      c.lineWidth = w + (dx ? 1 : 0);
      if (o.dash) c.setLineDash(o.dash);
      c.beginPath();
      path(c);
      c.stroke();
      c.restore();
    }
  },
  wool(S, r, tones) {
    const { g, k, w, h } = S,
      G0 = g.createLinearGradient(0, 0, 0, h);
    tones.forEach(([at, c]) => G0.addColorStop(at, c));
    g.fillStyle = G0;
    g.fillRect(0, 0, w, h);
    k.fillStyle = 'rgb(236,0,0)';
    k.fillRect(0, 0, w, h);
    // clouds of wear and damp
    for (let i = 0; i < 70; i++) {
      const x = r() * w,
        y = r() * h,
        R0 = (0.05 + 0.2 * r()) * w,
        q = g.createRadialGradient(x, y, 0, x, y, R0),
        d = r() < 0.55;
      q.addColorStop(0, d ? 'rgba(18,4,4,.20)' : 'rgba(150,62,44,.11)');
      q.addColorStop(1, 'rgba(60,20,16,0)');
      g.fillStyle = q;
      g.fillRect(x - R0, y - R0, R0 * 2, R0 * 2);
      if (d) {
        const q2 = k.createRadialGradient(x, y, 0, x, y, R0);
        q2.addColorStop(0, 'rgba(150,0,0,.5)');
        q2.addColorStop(1, 'rgba(236,0,0,0)');
        k.fillStyle = q2;
        k.fillRect(x - R0, y - R0, R0 * 2, R0 * 2);
      }
    }
    // the weave
    for (let y = 0; y < h; y += 2) {
      g.fillStyle = `rgba(${r() < 0.5 ? '10,2,2' : '190,110,84'},${0.02 + 0.05 * r()})`;
      g.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = `rgba(${r() < 0.5 ? '10,2,2' : '190,110,84'},${0.02 + 0.045 * r()})`;
      g.fillRect(x, 0, 1, h);
    }
  },
  // the white edge every tide leaves behind
  tides(S, r, n, y0, y1) {
    const { g, k, w, h } = S;
    for (let i = 0; i < n; i++) {
      const y = lerp(y0, y1, (i + r() * 0.7) / n) * h,
        a = r() * 9,
        b = r() * 9,
        f = x => y + sin(x * 0.012 + a) * 16 + sin(x * 0.031 + b) * 9 + sin(x * 0.09 + a * b) * 3.5;
      for (const [d, al, lw] of [
        [0, 0.34, 1.6],
        [-3, 0.16, 5],
        [-9, 0.07, 14],
      ]) {
        g.strokeStyle = `rgba(214,203,178,${al * (0.55 + 0.6 * r())})`;
        g.lineWidth = lw;
        g.beginPath();
        for (let x = -4; x <= w + 4; x += 6) x < 0 ? g.moveTo(x, f(x) + d) : g.lineTo(x, f(x) + d);
        g.stroke();
      }
      k.strokeStyle = 'rgba(250,0,0,.5)';
      k.lineWidth = 5;
      k.stroke();
    }
  },
  // lines of equal depth, traced through a made-up sea floor
  chart(S, r, box, levels, gold, o = {}) {
    const { w, h } = S,
      [x0, y0, x1, y1] = box,
      N = 46,
      M = 62,
      hills = Array.from({ length: 7 }, () => [r(), r(), 0.1 + 0.2 * r(), r() < 0.5 ? 1 : -0.8]),
      f = (u, v) => {
        let s = v * 1.15 + u * 0.35;
        for (const [a, b, c, d] of hills) s += d * exp(-((u - a) * (u - a) * 1.4 + (v - b) * (v - b)) / (2 * c * c)) * 0.5;
        return s;
      },
      F = [];
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) F.push(f(i / N, j / M));
    const at = (i, j) => F[j * (N + 1) + i],
      px = (i, j) => [lerp(x0, x1, i / N) * w, lerp(y0, y1, j / M) * h];
    for (let l = 0; l < levels; l++) {
      const L = -0.25 + (l * 2.1) / levels,
        segs = [];
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)],
            p = [
              [i, j],
              [i + 1, j],
              [i + 1, j + 1],
              [i, j + 1],
            ],
            cut = [];
          for (let e = 0; e < 4; e++) {
            const a = c[e],
              b = c[(e + 1) % 4];
            if (a < L !== b < L) {
              const t = (L - a) / (b - a),
                A = p[e],
                B_ = p[(e + 1) % 4];
              cut.push(px(lerp(A[0], B_[0], t), lerp(A[1], B_[1], t)));
            }
          }
          if (cut.length === 2) segs.push(cut);
        }
      // join the pieces so that the stitches run on
      const key = q => round(q[0] * 2) + ',' + round(q[1] * 2),
        ends = new Map();
      segs.forEach((s, i) => s.forEach(q => (ends.get(key(q)) || ends.set(key(q), []).get(key(q))).push(i)));
      const used = new Set();
      for (let i = 0; i < segs.length; i++) {
        if (used.has(i)) continue;
        used.add(i);
        const line = segs[i].slice();
        for (const side of [1, 0])
          for (;;) {
            const e = side ? line[line.length - 1] : line[0],
              n = (ends.get(key(e)) || []).find(x => !used.has(x));
            if (n === undefined) break;
            used.add(n);
            const [a, b] = segs[n],
              q = key(a) === key(e) ? b : a;
            side ? line.push(q) : line.unshift(q);
          }
        if (line.length < 5) continue;
        const worn = r();
        this.thread(S, c => line.forEach((q, n) => (n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))), gold(worn), l % 4 === 0 ? 2.7 : 1.7, {
          dash: l % 4 === 0 ? [9, 2.5] : [6, 3.5 + 4 * worn],
        });
      }
    }
    // soundings: numbers nobody else can check
    const D = ['7575 31 31 1 13', '', ''];
    void D;
    for (let i = 0; i < (o.nums || 0); i++)
      this.number(
        S,
        lerp(x0, x1, 0.06 + 0.88 * r()) * w,
        lerp(y0, y1, 0.04 + 0.92 * r()) * h,
        1 + ((r() * 98) | 0),
        5.2,
        gold(0.3 * r()),
        (r() - 0.5) * 0.3,
      );
  },
  // figures made of straight stitches
  DIGIT: [
    '0020242400',
    '1014',
    '002022020424',
    '0020220222240 4'.replace(' ', ''),
    '0002222024',
    '2000022224 04'.replace(' ', ''),
    '200004242202',
    '002014',
    '0020240400;0222',
    '0424200002 22'.replace(' ', ''),
  ],
  number(S, x, y, n, s, col, a = 0) {
    const t = String(n);
    this.thread(
      S,
      c => {
        c.translate(x, y);
        c.rotate(a);
        [...t].forEach((d, i) => {
          for (const run of this.DIGIT[+d].split(';'))
            for (let k = 0; k + 1 < run.length; k += 2) {
              const X = (i * 3 + +run[k]) * s * 0.8,
                Y = +run[k + 1] * s;
              k ? c.lineTo(X, Y) : c.moveTo(X, Y);
            }
        });
      },
      col,
      1.9,
    );
  },
  // the sign of the order: a lantern on a line, a lead under it
  sign(S, x, y, s, gold, k) {
    const T = (p, w) => this.thread(S, c => p(c), gold, w * (s / 34), k ? { k } : {});
    T(c => {
      c.moveTo(x, y - 2.6 * s);
      c.lineTo(x, y - 1 * s);
      c.moveTo(x, y + 1 * s);
      c.lineTo(x, y + 2.35 * s);
    }, 3.4);
    T(c => {
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * TAU + PI / 6;
        i ? c.lineTo(x + sin(a) * s, y - cos(a) * s) : c.moveTo(x + sin(a) * s, y - cos(a) * s);
      }
    }, 4);
    T(c => c.arc(x, y, s * 0.42, 0, TAU), 3.4);
    T(c => {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + PI / 12,
          r0 = 1.3 * s,
          r1 = (i & 1 ? 1.62 : 2.0) * s;
        if (abs(sin(a)) < 0.3) continue;
        c.moveTo(x + sin(a) * r0, y - cos(a) * r0);
        c.lineTo(x + sin(a) * r1, y - cos(a) * r1);
      }
    }, 2.6);
    T(c => {
      c.moveTo(x - 0.16 * s, y + 2.35 * s);
      c.lineTo(x + 0.16 * s, y + 2.35 * s);
      c.lineTo(x + 0.4 * s, y + 3.75 * s);
      c.lineTo(x - 0.4 * s, y + 3.75 * s);
      c.closePath();
    }, 3.6);
    for (const q of [-1, 1])
      for (let i = 0; i < 2; i++)
        T(c => {
          const X = x + q * (1.0 + i * 0.1) * s,
            Y = y + (2.7 + i * 0.55) * s;
          c.moveTo(X, Y);
          for (let k = 1; k <= 3; k++) c.quadraticCurveTo(X + q * (k - 0.5) * 0.6 * s, Y + (k & 1 ? -0.3 : 0.3) * s, X + q * k * 0.6 * s, Y);
        }, 2.4);
  },
  patch(S, r, x, y, w, h, a, col) {
    const { g, k } = S;
    for (const [c, f] of [
      [g, col],
      [k, 'rgba(225,0,0,1)'],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = 'rgba(8,3,2,.5)';
      if (c === g) c.fillRect(-w / 2 + 2, -h / 2 + 3, w + 1, h + 1);
      c.fillStyle = f;
      c.beginPath();
      const P = [
        [-w / 2, -h / 2],
        [w / 2, -h / 2 + r() * 6],
        [w / 2 - r() * 7, h / 2],
        [-w / 2 + r() * 6, h / 2 - r() * 6],
      ];
      P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
      c.closePath();
      c.fill();
      if (c === g) {
        c.clip();
        for (let i = -h; i < h; i += 3) {
          c.fillStyle = `rgba(${r() < 0.5 ? '20,14,8' : '220,205,170'},${0.05 + 0.06 * r()})`;
          c.fillRect(-w, i, 2 * w, 1);
          c.fillRect(i, -h, 1, 2 * h);
        }
      }
      c.restore();
    }
    this.thread(
      S,
      c => {
        c.translate(x, y);
        c.rotate(a);
        const n = round((w + h) / 9);
        for (let i = 0; i < n; i++)
          for (const s of [-1, 1]) {
            const u = (i + 0.5) / n - 0.5;
            c.moveTo(u * w - 2, (s * h) / 2 - 5);
            c.lineTo(u * w + 2, (s * h) / 2 + 5);
            c.moveTo((s * w) / 2 - 5, u * h - 2);
            c.lineTo((s * w) / 2 + 5, u * h + 2);
          }
      },
      'rgba(196,178,132,.95)',
      1.7,
      { k: 'rgba(200,0,0,1)' },
    );
  },
  // hem and holes: cut out of the colour sheet's coverage
  cutout(S, p) {
    const g = S.g;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.strokeStyle = '#000';
    p(g);
    g.restore();
  },
  ribbons(S, r, n, deep) {
    const { g, w, h } = S;
    this.cutout(S, c => {
      c.beginPath();
      c.moveTo(-5, h + 5);
      let x = -5;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n,
          a = (w / n) * (0.35 + 0.9 * r()),
          d = deep(u) * h * (0.35 + 0.95 * r());
        // a strip left standing, ending ragged, then a bite out of the cloth
        const top = h - 4 - r() * 0.035 * h;
        for (let k = 0; k <= 4; k++) c.lineTo(x + (a * k) / 4, top - r() * 9);
        x += a;
        const b = (w / n) * (0.12 + 0.35 * r());
        c.lineTo(x + b * 0.2, h - d * 0.6);
        c.lineTo(x + b * (0.35 + 0.3 * r()), h - d);
        c.lineTo(x + b, h - d * 0.55 * r());
        x += b;
      }
      c.lineTo(w + 5, h - 6);
      c.lineTo(w + 5, h + 5);
      c.closePath();
      c.fill();
    });
    // threads still hanging in the gaps
    g.lineWidth = 1.3;
    for (let i = 0; i < n * 3; i++) {
      const X = r() * w,
        Y = h * (0.86 + 0.1 * r());
      g.strokeStyle = `rgba(${90 + 60 * r()},${40 + 30 * r()},${30 + 20 * r()},.95)`;
      g.beginPath();
      g.moveTo(X, Y);
      g.quadraticCurveTo(X + 8 * (r() - 0.5), Y + h * 0.04, X + 14 * (r() - 0.5), Y + h * (0.05 + 0.06 * r()));
      g.stroke();
    }
  },
  hole(S, r, x, y, R0) {
    const { g } = S,
      P = Array.from({ length: 11 }, (_, i) => [sin((i / 11) * TAU) * R0 * (0.6 + 0.6 * r()), cos((i / 11) * TAU) * R0 * 1.5 * (0.6 + 0.6 * r())]),
      path = (c, s) => {
        c.beginPath();
        P.forEach((q, i) => (i ? c.lineTo(x + q[0] * s, y + q[1] * s) : c.moveTo(x + q[0] * s, y + q[1] * s)));
        c.closePath();
      };
    g.fillStyle = 'rgba(14,5,4,.55)';
    path(g, 1.45);
    g.fill();
    this.cutout(S, c => {
      path(c, 1);
      c.fill();
    });
  },
  // a sheet painted in cloth measure is laid onto the columns of the cut: cols are where each thread column lies, 0..1
  lay(S, cols, slits, rows) {
    const T = this.pair(S.w, S.h),
      n = cols.length - 1;
    for (const [from, to] of [
      [S.a, T.g],
      [S.b, T.k],
    ])
      for (let c = 0; c < n; c++) {
        const s0 = cols[c] * S.w,
          s1 = cols[c + 1] * S.w;
        to.drawImage(from, s0, 0, max(1, s1 - s0), S.h, (c / n) * S.w, 0, S.w / n + 0.6, S.h);
      }
    for (const [c, r] of slits) {
      const x0 = ((c + 0.12) / n) * T.w,
        x1 = ((c + 0.88) / n) * T.w,
        y = ((r - 0.7) / (rows - 1)) * T.h;
      this.cutout(T, g => {
        g.beginPath();
        g.moveTo((x0 + x1) / 2, y);
        g.lineTo(x1, y + T.h * 0.05);
        g.lineTo(x1, T.h);
        g.lineTo(x0, T.h);
        g.lineTo(x0, y + T.h * 0.04);
        g.fill();
      });
    }
    return T;
  },
  finish(S) {
    // height lives in the second sheet's alpha. A canvas keeps colours only where it is opaque, so it is written last, by hand
    const d = S.k.getImageData(0, 0, S.w, S.h),
      p = d.data,
      q = S.g.getImageData(0, 0, S.w, S.h).data;
    for (let i = 0; i < p.length; i += 4) {
      const lum = (q[i] + q[i + 1] + q[i + 2]) / 3;
      p[i + 3] = clamp(96 + lum * 0.28 + p[i + 1] * 0.55, 1, 255);
    }
    const img = new ImageData(p, S.w, S.h);
    return { art: canvasTexture(S.a, { flip: true }), art2: rawTexture(img, { flip: true }) };
  },
  cape(cols, slits, rows) {
    if (this.made.cape) return this.made.cape;
    const S = this.pair(512, 1024),
      r = this.dice(7),
      { w, h } = S,
      gold = k => `rgba(${188 - 60 * k},${142 - 50 * k},${66 - 22 * k},${0.95 - 0.35 * k})`;
    this.wool(S, r, [
      [0, '#2a0b0b'],
      [0.2, '#4b1311'],
      [0.52, '#5f1a15'],
      [0.8, '#66281e'],
      [1, '#5d4334'],
    ]);
    this.tides(S, r, 6, 0.5, 0.97);
    this.chart(S, r, [0.07, 0.2, 0.93, 1.02], 15, gold, { nums: 26 });
    // borders with a scale of fathoms
    for (const s of [0, 1]) {
      const X = q => (s ? w - q : q);
      for (const [q, lw] of [
        [13, 2.6],
        [25, 1.8],
      ])
        this.thread(
          S,
          c => {
            c.moveTo(X(q), 0);
            c.lineTo(X(q), h);
          },
          gold(0.15),
          lw,
          { dash: [12, 2.5] },
        );
      this.thread(
        S,
        c => {
          for (let i = 1; i < 60; i++) {
            const y = (i / 60) * h;
            c.moveTo(X(13), y);
            c.lineTo(X(i % 5 ? 21 : i % 10 ? 34 : 46), y);
          }
        },
        gold(0.1),
        2.2,
      );
    }
    this.sign(S, w * 0.5, h * 0.31, w * 0.098, 'rgba(240,194,104,1)', 'rgba(105,190,70,1)');
    this.patch(S, r, w * 0.2, h * 0.62, 64, 86, 0.12, '#5a5038');
    this.patch(S, r, w * 0.77, h * 0.5, 54, 50, -0.2, '#3a4540');
    this.patch(S, r, w * 0.56, h * 0.83, 70, 58, 0.3, '#6b5d3f');
    // mud of the road at the hem
    const m = S.g.createLinearGradient(0, h * 0.8, 0, h);
    m.addColorStop(0, 'rgba(30,24,16,0)');
    m.addColorStop(1, 'rgba(30,24,16,.6)');
    S.g.fillStyle = m;
    S.g.fillRect(0, 0, w, h);
    const T = this.lay(S, cols, slits, rows);
    this.hole(T, r, T.w * 0.13, T.h * 0.44, 10);
    this.hole(T, r, T.w * 0.52, T.h * 0.69, 8);
    this.hole(T, r, T.w * 0.86, T.h * 0.74, 12);
    this.hole(T, r, T.w * 0.44, T.h * 0.88, 9);
    this.ribbons(T, r, 13, u => 0.07 + 0.16 * abs(sin(u * 7 + 1)));
    return (this.made.cape = this.finish(T));
  },
  tab() {
    if (this.made.tab) return this.made.tab;
    const S = this.pair(128, 512),
      r = this.dice(23),
      { w, h } = S;
    this.wool(S, r, [
      [0, '#40110f'],
      [0.6, '#5d1a16'],
      [1, '#5a3a2c'],
    ]);
    this.tides(S, r, 3, 0.55, 0.95);
    for (const s of [0, 1])
      this.thread(
        S,
        c => {
          c.moveTo(s ? w - 9 : 9, 0);
          c.lineTo(s ? w - 9 : 9, h);
          for (let i = 1; i < 32; i++) {
            const y = (i / 32) * h;
            c.moveTo(s ? w - 9 : 9, y);
            c.lineTo(s ? w - (i % 4 ? 15 : 23) : i % 4 ? 15 : 23, y);
          }
        },
        'rgba(186,140,66,.95)',
        2,
      );
    this.sign(S, w / 2, h * 0.36, 17, 'rgba(214,166,84,1)');
    for (let i = 0; i < 5; i++) this.number(S, w * (0.26 + 0.3 * r()), h * (0.6 + i * 0.06), 3 + ((r() * 90) | 0), 4.6, 'rgba(170,126,60,.9)');
    this.hole(S, r, w * 0.3, h * 0.78, 7);
    this.ribbons(S, r, 5, u => 0.1 + 0.08 * abs(sin(u * 5)));
    return (this.made.tab = this.finish(S));
  },
  // the tail of the oilskin under it: black, cracked, shining where it is wet
  oilskin() {
    if (this.made.oil) return this.made.oil;
    const S = this.pair(128, 512),
      r = this.dice(41),
      { g, k, w, h } = S;
    const G0 = g.createLinearGradient(0, 0, 0, h);
    G0.addColorStop(0, '#14160f');
    G0.addColorStop(0.7, '#23251a');
    G0.addColorStop(1, '#3a3526');
    g.fillStyle = G0;
    g.fillRect(0, 0, w, h);
    k.fillStyle = 'rgb(92,0,0)';
    k.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const x = r() * w,
        y = r() * h,
        a = r() * 6;
      g.strokeStyle = `rgba(${r() < 0.5 ? '4,4,3' : '120,112,84'},${0.16 + 0.24 * r()})`;
      g.lineWidth = 1 + 2 * r();
      k.strokeStyle = `rgba(${r() < 0.5 ? 200 : 60},0,0,.5)`;
      k.lineWidth = 3;
      for (const c of [g, k]) {
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + sin(a) * 26, y + cos(a) * 30, x + sin(a + 0.5) * 46, y + cos(a + 0.5) * 60);
        c.stroke();
      }
    }
    this.tides(S, r, 3, 0.6, 0.96);
    this.ribbons(S, r, 5, u => 0.07 + 0.05 * abs(sin(u * 9)));
    return (this.made.oil = this.finish(S));
  },
};
// pixels as they are, alpha and all (a canvas would have thrown away colour under low alpha)
const rawTexture = (img, o = {}) => {
  const t = texture({ w: img.width, h: img.height, ifmt: gl.RGBA8, levels: floor(Math.log2(max(img.width, img.height))) + 1, aniso: 4 }),
    d = new Uint8Array(img.data.length),
    n = img.width * 4;
  for (let y = 0; y < img.height; y++) d.set(img.data.subarray(y * n, y * n + n), (o.flip ? img.height - 1 - y : y) * n);
  gl.bindTexture(gl.TEXTURE_2D, t.t);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, img.width, img.height, gl.RGBA, gl.UNSIGNED_BYTE, d);
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
};
