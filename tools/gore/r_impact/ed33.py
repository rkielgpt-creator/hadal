p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("brine: { c: [0.04, 0.0085, 0.0075], d: 11,","brine: { c: [0.021, 0.0042, 0.0037], d: 12,")
rep("blood: { c: [0.03, 0.0019, 0.0015], d: 20,","blood: { c: [0.0165, 0.001, 0.0008], d: 21,")
open(p,'w').write(s)
