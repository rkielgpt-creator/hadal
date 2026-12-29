p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("this.rope(random() < 0.2 * fast ? -1 : q.last[q.turn]","this.rope(random() < (q.s.hot ? 0.55 : 0.2) * fast ? -1 : q.last[q.turn]")
open(p,'w').write(s)
p='/home/user/wt/impact/src/core/fx.js';s=open(p).read()
rep("""        const k = sp * (0.25 + 1.45 * random() ** 1.6),
          e = 0.34 * k,
          s = rnd(0.0016, 0.0034),
          h = rnd(1.1, 2.4);""","""        const k = sp * (0.2 + 1.5 * random() ** 1.6),
          e = (0.2 + 0.5 * random()) * k, // most of them close to its way, some far off it
          s = 0.0013 + 0.0026 * random() ** 2,
          h = rnd(0.8, 2.6);""")
rep("""          l: rnd(0.12, 0.5),
          g: -8,
          d: 3.4,
          st: 0.0075 / s,""","""          l: 0.1 + 0.5 * random() ** 1.5,
          g: -8,
          d: rnd(2.6, 5),
          st: rnd(0.0035, 0.0085) / s,""")
open(p,'w').write(s)
