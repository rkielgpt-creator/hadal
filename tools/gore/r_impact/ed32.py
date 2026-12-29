p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("return smoothstep(0.,-vD.w,s*(1.1-.35*vC.z)+e*(.95-.55*vC.z)-1.02-vC.z*.10);}","return smoothstep(0.,-vD.w,s*1.5+e*(.75-.35*vC.z)-1.02-vC.z*.18);}")
rep("brine: { c: [0.05, 0.012, 0.011], d: 7, drag: 5, rise: -0.35, edge: -0.45 }","brine: { c: [0.04, 0.0085, 0.0075], d: 11, drag: 5, rise: -0.3, edge: -0.34 }")
rep("blood: { c: [0.042, 0.0026, 0.002], d: 11, drag: 5, rise: -0.4, edge: -0.45 }","blood: { c: [0.03, 0.0019, 0.0015], d: 20, drag: 5, rise: -0.32, edge: -0.34 }")
rep("0.03, rnd(0.12, 0.26) * (0.7 + 0.3 * k), rnd(0.6, 1.4), rnd(0.6, 1.3), 0.88);","0.03, rnd(0.14, 0.3) * (0.7 + 0.3 * k), rnd(0.9, 2.2), rnd(0.6, 1.3), 0.88);")
open(p,'w').write(s)
