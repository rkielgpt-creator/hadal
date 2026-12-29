p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# the coarse body of a stone does for a look from above in cells of five centimetres
rep("""      s.mesh.draw(s.vao, s.n, 0);
    };
    for (const s of R.statics) put(s);""","""      const far = q.skip && s.vao2 ? 1 : 0; // cells of five centimetres: the coarse body of a stone will do
      s.mesh.draw(far ? s.vao2 : s.vao, s.n, far);
    };
    for (const s of R.statics) put(s);""")
i=s.index("        if (s.dust && random() < 0.4 * this.q) Haze.add(k, p,");j=s.index("\n",i)
print(s[i:j])
s=s[:i]+"""        if (s.dust && random() < 0.45 * this.q)
          Haze.add(k, p, v[0] * rnd(0.12, 0.34) + back[0] * 0.5 + rnd(-0.5, 0.5), v[1] * 0.2 + rnd(-0.2, 0.7), v[2] * rnd(0.12, 0.34) + back[2] * 0.5 + rnd(-0.5, 0.5), 0.03, rnd(0.14, 0.32), rnd(0.8, 1.8), rnd(0.16, 0.4), rnd(0.9, 1.6));"""+s[j:]
i=s.index("      // the fast ones are small and torn, the slow ones large");j=s.index("    }",i)
print(s[i:j])
open(p,'w').write(s)
