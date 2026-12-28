p='/home/user/wt/impact/src/core/debris.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep(""" float r=1.+.26*sin(dot(d,hd(1.))*3.3+h1(5.)*6.)+.17*sin(dot(d,hd(2.))*5.7+h1(6.)*6.)+.08*sin(dot(d,hd(3.))*10.+h1(7.)*6.);vec3 p=d*r;""",
""" float r=1.+.28*sin(dot(d,hd(1.))*3.3+h1(5.)*6.)+.20*sin(dot(d,hd(2.))*5.7+h1(6.)*6.)+.12*sin(dot(d,hd(3.))*11.+h1(7.)*6.);vec3 p=d*r;float tp=smoothstep(-.4,1.1,p.x)*(.35+.6*h1(12.));p.yz*=1.-tp;p.x*=1.+tp*.9*h1(13.);p.z+=(p.x*p.x-.4)*(h1(14.)-.5)*1.3;""")
rep("""      k0 = clamp(r / 0.05, 0.6, 2.1);""","""      k0 = clamp(r / 0.05, 0.6, 1.5);""")
rep("""      const red = I.look > 2 ? I.flesh.slice(0, 3) : [lerp(I.flesh[0], l * 2.1, 0.5), lerp(I.flesh[1], l * 0.46, 0.5), lerp(I.flesh[2], l * 0.42, 0.6)],
        c = fat ? vlerp(vmul(I.fat, 0.85), red, 0.3) : red;""","""      // soaked in its own blood: dark, and red even where the flesh is grey
      const red = I.look > 2 ? I.flesh.slice(0, 3) : [lerp(I.flesh[0], l * 2.1, 0.6) * 0.62, lerp(I.flesh[1], l * 0.3, 0.8) * 0.62, lerp(I.flesh[2], l * 0.26, 0.85) * 0.62],
        c = fat ? vlerp(vmul(I.fat, 0.6), red, 0.45) : red;""")
rep("""k0 * lerp(0.55, 1.35, pow(random(), 1.5)), 11, 'flesh', { out: random() < 0.6 ? MATTER.skin.c : c, blood });""","""k0 * lerp(0.45, 1.15, pow(random(), 1.8)), 11, 'flesh', { out: random() < 0.35 ? vmul(MATTER.skin.c, 0.7) : c, blood });""")
open(p,'w').write(s)
p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
rep("th=.22+3.2*pow(clamp(st*1.05+bl*.75-.55,0.,1.),2.);","th=.10+3.1*pow(clamp(st*1.05+bl*.75-.55,0.,1.),2.);")
rep("clamp((dl * w * 1.1e-5 * th * (0.7 + 0.3 * f.pw)) / A, 0.00003 * th, 0.0014 * th);","clamp((dl * w * 0.9e-5 * th * (0.7 + 0.3 * f.pw)) / A, 0.00003 * th, 0.0011 * th);")
open(p,'w').write(s)
