p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("float dk=smoothstep(.46,.22,length(n.xy-e)+.10*sin(sd*50.+n.x*5.)),","float near_=smoothstep(2.5,7.,rb/px),dk=smoothstep(.46,.22,length(n.xy-e)+.10*sin(sd*50.+n.x*5.))*near_,")
rep("col*=.55+.45*smoothstep(1.,.6,length(n.xy));","col*=1.-.45*near_*smoothstep(.6,1.,length(n.xy));")
open(p,'w').write(s)
