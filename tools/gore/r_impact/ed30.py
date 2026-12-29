p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# strings in the clouds of what mixes with water
rep("  brine: { c: [0.05, 0.012, 0.011], d: 4, drag: 5, rise: -0.35, edge: 0.5 },","  brine: { c: [0.05, 0.012, 0.011], d: 7, drag: 5, rise: -0.35, edge: -0.45 }, // edge: how soft; below nought: it draws out into strings and veils, as blood does in water")
rep("  blood: { c: [0.042, 0.0026, 0.002], d: 6, drag: 5, rise: -0.4, edge: 0.5 },","  blood: { c: [0.042, 0.0026, 0.002], d: 11, drag: 5, rise: -0.4, edge: -0.45 },")
rep(""" q+=(texture(uNz,q*.55+vec3(0.,-vC.y*.05,vC.y*.02)).gba-.5)*.42;float b=""",""" q+=(texture(uNz,q*.55+vec3(0.,-vC.y*.05,vC.y*.02)).gba-.5)*.42;
 if(vD.w<0.){vec3 g=texture(uNz,q*1.35+vec3(vC.y*.013)).gba-.5;float s=max(1.-length(g.xy)*5.2,.62-abs(g.z)*4.2);if(fine){g=texture(uNz,q*3.1+g*.5).gba-.5;s=s*.72+.40*(1.-length(g.yz)*4.2);}return smoothstep(0.,-vD.w,s*(1.1-.35*vC.z)+e*(.95-.55*vC.z)-1.02-vC.z*.10);}
 float b=""")
rep(".set('uHz', 0.6, [4, 6, 9][R.q]);",".set('uHz', 0.6, [4, 7, 11][R.q]);")
open(p,'w').write(s)
