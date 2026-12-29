p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("float b=dot(oc,D),h=b*b-dot(oc,oc)+vA.w*vA.w;if(h<=0.)discard;h=sqrt(h);float t0=max(-b-h,.10),t1=min(-b+h,lz(texture(uZ,gl_FragCoord.xy/uRes).r)/max(dot(D,uFw),.05));if(t1<=t0)discard;","float b=dot(oc,D),h=b*b-dot(oc,oc)+vA.w*vA.w;bool in_=h>0.;h=sqrt(max(h,0.));float t0=max(-b-h,.10),t1=min(-b+h,lz(texture(uZ,gl_FragCoord.xy/uRes).r)/max(dot(D,uFw),.05));in_=in_&&t1>t0;")
rep("for(int i=0;i<12;i++){if(float(i)>=N||T<.02)break;","for(int i=0;i<12;i++){if(!in_||float(i)>=N||T<.02)break;")
rep(" float al=1.-T,ds=length(P-uEye),fg=exp(-pow(ds*uFogD*.45,1.2));if(al<.003)discard;o=vec4(S,al)*fg;}`;","""
 // the steps begin somewhere else in every point, so that they do not show as shells. What that leaves of grain is taken out again among four points side by side
 vec4 c=vec4(S,1.-T);vec2 w=(mod(floor(gl_FragCoord.xy),2.)*2.-1.)*.5;vec4 cx=dFdx(c),cy=dFdy(c);c=max(c-cx*w.x-cy*w.y,vec4(0.));float ds=length(P-uEye),fg=exp(-pow(ds*uFogD*.45,1.2));if(c.a<.003)discard;o=c*fg;}`;""")
open(p,'w').write(s)
