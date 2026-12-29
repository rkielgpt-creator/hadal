p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("rnd(0.8, 1.9) * (s.cloud ? 2 : 1), rnd(0.6, 1.2), 0.2 + 0.5 * u);","rnd(0.8, 1.9) * (s.cloud ? 2 : 1), rnd(0.6, 1.2) * (s.dust ? 0.36 : 1), s.dust ? 0.5 + u : 0.2 + 0.5 * u);")
open(p,'w').write(s)
