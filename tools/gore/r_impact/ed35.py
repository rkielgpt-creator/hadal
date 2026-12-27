p='/home/user/wt/impact/src/core/shaders.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("c=mix(c,bl+uFilm.rgb*uGl*.5,al);}","float hot=thick*live*live;c=mix(c,bl+mix(uFilm.rgb,sqrt(uFilm.rgb),hot)*uGl*(.10+1.25*hot),al);}")
open(p,'w').write(s)
p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
rep("water: { c: [0.15, 0.19, 0.19], d: 1.7, drag: 4.5, rise: -1, edge: 0.9 },","water: { c: [0.12, 0.155, 0.155], d: 2.2, drag: 4.5, rise: -0.6, edge: -0.6 },")
open(p,'w').write(s)
