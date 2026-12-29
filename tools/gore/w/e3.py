P='src/core/wounds.js';s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("    if (this.coat) this.coat.step(dt, p);\n","""    if (this.coat) this.coat.step(dt, p);
    if (x && x.n && (this.lt = (this.lt || 0) - dt) < 0) {
      // the less there is left of him, the more of the light inside finds its way out through what was cut open
      this.lt = 0.08;
      const low = sat(1.15 - (1.5 * p.hp) / (p.maxHp || 1)),
        k = p.dead ? 0 : 0.72 * low * (0.8 + 0.2 * sin(G.time * 2.6) + 0.12 * n1(G.time * 7));
      for (let i = 0; i < x.n; i++) if (x.w[i].on && k > x.w[i].heat) (x.w[i].heat = k), x.w[i].write();
    }
""")
open(P,'w').write(s)
