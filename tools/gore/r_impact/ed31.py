p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("    d[o + 24] = d[o + 25] = d[o + 26] = 0;\n    this.to[j] = run;","    d[o + 24] = d[o + 25] = d[o + 26] = 0;\n    d[o + 27] = s.sheen ? 1 : 0;\n    this.to[j] = run;")
rep("smoothstep(-.02-.3*sh,.1,nz(p*3.1+vB.z*3.).x+no*.4));vec4 la=laid(","smoothstep(-.02-.3*sh,.1,nz(p*3.1+vB.z*3.).x+no*.4));if(vG.w>.5){float f=smoothstep(.03,.2,t)*exp(-t*1.2);c=mix(c,c*.6+(.5+.5*cos(6.2832*(t*2.6+nz(p*2.3).x*2.2)+vec3(0.,2.1,4.2)))*vec3(.16,.14,.17),f*.6);}vec4 la=laid(")
open(p,'w').write(s)
