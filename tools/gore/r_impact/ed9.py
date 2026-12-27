p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("""    // the two nearest that are still hot light what is round them
    for (let j = this.pools.length - 1, n = 0; j >= 0 && n < 2; j--) {
      const p = this.pools[j],
        k = p.blood.hot ? sat(1.15 - p.t / (p.time + p.blood.dry * 0.8)) : 0;
      if (k < 0.05 || p.r < 0.15) continue;
      n++;
      G.light([p.x, World.height(p.x, p.z) + 0.3, p.z], [2.2 * k * k, 0.6 * k * k, 0.1 * k * k], 2.4 + p.r * 2, 0.06);
    }""","""    // the two newest that are still hot, or are light themselves, light what is round them
    for (let j = this.pools.length - 1, n = 0; j >= 0 && n < 2; j--) {
      const p = this.pools[j],
        b = p.blood,
        k = b.hot || b.glow > 2 ? sat(1.15 - p.t / (p.time + b.dry * 0.8)) : 0;
      if (k < 0.05 || p.r < 0.15) continue;
      n++;
      const c = b.hot ? POOL_HOT : b.col,
        e = k * k * (b.hot ? 1 : 1.3);
      G.light([p.x, World.height(p.x, p.z) + 0.3, p.z], [c[0] * e, c[1] * e, c[2] * e], 2.4 + p.r * 2, 0.06);
    }""")
rep("const FLOOR_D = 1.6;","const POOL_HOT = [2.2, 0.6, 0.1];\nconst FLOOR_D = 1.6;")
open(p,'w').write(s)
