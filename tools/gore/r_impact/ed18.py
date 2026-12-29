import re
p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("water: { near: [0.55, 0.7, 0.68], ab: [26, 9, 9], milk: 70, froth: 0.95,","water: { near: [0.55, 0.7, 0.68], ab: [26, 9, 9], milk: 30, froth: 0.95,")
rep("""        r = B.r[i] * min(1, B.t[i] * (B.f[i] & 6 ? 1.2 : 6)) * (B.f[i] & 16 ? min(1, 0.3 + a * 12) : 1);""",
"""        f = B.f[i],
        r = B.r[i] * min(1, B.t[i] * (f & 6 ? 1.2 : 6)) * (f & 64 ? min(1, 0.36 + a * 5) : f & 16 ? min(1, 0.3 + a * 12) : 1);""")
rep("""      D[o + 9] = fr;
      D[o + 10] = roe""","""      D[o + 9] = f & 64 ? fr * 0.12 : fr * exp(-a * 5); // it is white where it was torn, and clears; what runs out of a wound was never white
      D[o + 10] = roe""")
rep("""        if (q.t >= q.late[q.turn]) q.last[q.turn] = this.rope(q.last[q.turn], q.k, FILM_D, v, r0 * sqrt(u) * rnd(0.7, 1.3) * (1 + 0.3 * sin(w * 2.3)), 2.6);""",
"""        if (q.t >= q.late[q.turn]) {
          const b = (q.last[q.turn] = this.rope(q.last[q.turn], q.k, FILM_D, v, r0 * sqrt(u) * rnd(0.7, 1.3) * (1 + 0.3 * sin(w * 2.3)), 2.6));
          if (b >= 0) Beads.f[b] = 64; // it swells once it is out: where it wells up slowly the drops would lie in a heap else, as one ball
        }""")
open(p,'w').write(s)
p='/home/user/wt/impact/src/core/fx.js';s=open(p).read()
rep("""    embers(p, n = 10, sp = 1, c = [2.6, 1.1, 0.3]) {
      n = (n * this.q) | 0;
      for (let i = 0; i < n; i++)
        this.add({
          p: [p[0] + rnd(-0.1, 0.1), p[1] + rnd(-0.1, 0.1), p[2] + rnd(-0.1, 0.1)],
          v: [rnd(-1, 1) * sp, rnd(0.1, 1.4) * sp, rnd(-1, 1) * sp],
          t: 0,
          s: rnd(0.01, 0.03),
          c,
          l: rnd(0.5, 1.6),""","""    // glowing grains, most of them very small and a few not, that go out through red. A soft ball of light is what a lamp looks like, not an ember
    embers(p, n = 10, sp = 1, c = [2.6, 1.1, 0.3]) {
      n = (n * this.q) | 0;
      const cool = c[0] > c[1] && c[1] > c[2] ? 1 : 0;
      for (let i = 0; i < n; i++) {
        const s = 0.0026 + 0.0068 * random() ** 3,
          h = rnd(1.2, 2.6);
        this.add({
          p: [p[0] + rnd(-0.1, 0.1), p[1] + rnd(-0.1, 0.1), p[2] + rnd(-0.1, 0.1)],
          v: [rnd(-1, 1) * sp, rnd(0.1, 1.4) * sp, rnd(-1, 1) * sp],
          t: 2,
          st: 0.6,
          s,
          c: [c[0] * h, c[1] * h, c[2] * h],
          cool,
          l: rnd(0.5, 1.6),""")
rep("""          d: 1.8,
          sw: 3,
        });
    },
    dissolve(""","""          d: 1.8,
          sw: 3,
        });
      }
    },
    dissolve(""")
open(p,'w').write(s)
p='/home/user/wt/impact/src/core/impact.js';s=open(p).read()
rep("cloth: { thread: [8, 0.9, 0.02, 0.15], dust: [2, 0.12], c: [0.36, 0.33, 0.28] }","cloth: { thread: [13, 1.4, 0.03, 0.2], dust: [2, 0.12], c: [0.46, 0.43, 0.37] }")
rep("rope: { thread: [9, 1.1, 0.032, 0.9]","rope: { thread: [11, 1.3, 0.04, 0.8]")
rep("c: vmul(c, lum * rnd(0.5, 1.15)), a: 0.95, l: rnd(1.2, 2.8)","c: vmul(c, lum * rnd(0.6, 1.5)), a: 0.95, l: rnd(1.2, 2.8)")
open(p,'w').write(s)
