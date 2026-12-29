p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("""    if (!s.hold || vdist(A, B) > reach * 0.7) return;
    for (let j = 0; j < M; j++) {""","""    if (!s.hold || vdist(A, B) > reach * 0.7) return;
    r *= s.hold > 0.4 ? 0.8 : s.hold > 0.25 ? 0.6 : 0.42; // only what is thick hangs in cords: blood and water in strings
    for (let j = 0; j < M; j++) {""")
open(p,'w').write(s)
