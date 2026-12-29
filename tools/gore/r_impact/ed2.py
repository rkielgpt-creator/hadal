p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("""    } else if (!(B.f[i] & 1) || r > 0.0026) {
      // how long the mark is tells how flat it came in, and its tail where it was going
      const e = min(3.4, 1 + (0.9 * sp) / (abs(B.vy[i]) + 0.4)),
        R1 = r * (2.4 + 0.32 * min(v, 7)) * s.spread * 1.25,
        in_ = Stains.feed(x, z, 4.19e6 * r * r * r, s);
      if (!in_ || r > 0.005) Stains.add(x, z, R1, { blood: s, dir: atan2(B.vz[i], B.vx[i]), long: e, tail: sat((e - 1.15) * 0.55), mm: clamp((2600 * r * r * r) / (R1 * R1 * e), 0.16, 1.5) });
""","""    } else if (B.f[i] & 1 && r <= 0.0026) {
      // the finest leave no mark of their own, but here and there one stands for the shower it came in
      if (R.q && !s.dust && G.time - (this.showT || 0) > 0.03 && random() < 0.35 && !Stains.feed(x, z, 0.02, s)) {
        this.showT = G.time;
        const e = min(2.6, 1.15 + (0.8 * sp) / (abs(B.vy[i]) + 0.5));
        Stains.add(x, z, rnd(0.07, 0.19) * s.spread, { kind: 'spray', blood: s, dir: atan2(B.vz[i], B.vx[i]), long: e, tail: sat((e - 1.1) * 0.7), mm: 0.3, grow: rnd(0.35, 1) });
      }
    } else {
      // how long the mark is tells how flat it came in, and its tail where it was going
      const e = min(4.2, 1 + (1.05 * sp) / (abs(B.vy[i]) + 0.35)),
        R1 = (r * (2.4 + 0.32 * min(v, 7)) * s.spread * 1.25) / Math.sqrt(0.6 + 0.4 * e),
        in_ = Stains.feed(x, z, 4.19e6 * r * r * r, s),
        o = B.l[i];
      if (!in_ || r > 0.005) Stains.add(x, z, R1, { blood: s, dir: atan2(B.vz[i], B.vx[i]), long: e, tail: sat((e - 1.15) * 0.55), mm: clamp((2600 * r * r * r) / (R1 * R1 * e), 0.16, 1.5) });
      if (o >= 0 && !in_ && !s.dust) {
        // it held on to another: the string between them comes down across the floor with it. Where the other is, or will be when it is down
        const up = B.y[o] - top,
          w = B.t[o] > 0 ? max(0, up) / max(0.6, -B.vy[o]) : up < 0.03 ? 0 : 9,
          dx = B.x[o] + B.vx[o] * w - x,
          dz = B.z[o] + B.vz[o] * w - z,
          l = hypot(dx, dz);
        if (w < 0.12 && l > 0.03 && l < 0.5) {
          const b = clamp(l * 0.12, 0.016, 0.034);
          Stains.add(x + dx * 0.5, z + dz * 0.5, b, { kind: 'string', blood: s, dir: atan2(dz, dx), long: (l * 0.5) / b, mm: 0.45 });
        }
      }
""")
open(p,'w').write(s)
