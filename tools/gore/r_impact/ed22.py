p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("if (w.live !== false) this.burst(q.p, q.d,","this.burst(q.p, q.d,")
rep("far: { near: [0.17, 0.005, 0.0032], ab: [230, 2100, 2500], milk: 1000, dark: 1.3 }","far: { near: [0.132, 0.004, 0.0026], ab: [260, 2300, 2700], milk: 1000, dark: 1.1 }")
rep("blood: { near: [0.165, 0.0048, 0.003], ab: [230, 2100, 2500], milk: 1250, dark: 1.4,","blood: { near: [0.128, 0.0038, 0.0024], ab: [260, 2300, 2700], milk: 1250, dark: 1.15,")
open(p,'w').write(s)
