P='src/core/spill.js';s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
i=s.index("  float x=vQ.x/max(mix(vG.y");j=s.index(" else{vec2 e=vec2(vQ.x,vQ.y-t*vG.z)/r;")
s=s[:i]+"""  float wl=vG.x,x=vQ.x/max(mix(vG.y,wl,clamp(t*1.25,0.,1.)),1e-4),yy=vQ.y/L;vec2 pp=vec2(vQ.x,vQ.y)/wl,q=pp*.085+vD.y*vec2(7.,3.);
  // fingers run out ahead of the front edge
  float fg=texture(uCau,vec2(x*.11+vD.y*5.,vD.y*9.)).b-.5,ed=length(vec2(x*.92,(yy-.42-fg*.55)*1.75));
  float hc=texture(uCau,q).b*.7,h0=hc+texture(uCau,q*2.7+.3).a*.42,hx=texture(uCau,q+vec2(.012,0.)).b*.7,hy=texture(uCau,q+vec2(0.,.012)).b*.7;
  float m=h0-(.24+.46*vD.w*vD.w+.75*smoothstep(.35,1.05,ed));if(m<0.)discard;
  up=clamp(m*4.,.05,1.);r=.014*(1.+2.2*smoothstep(.06,.0,m));N=normalize(V+vS*(hc-hx)*6.+vA*(hc-hy)*6.);cov=smoothstep(0.,.025,m)*smoothstep(1.,.7,vD.w);}
"""+s[j:]
r("float glo=1.-rgh;","col+=c*(uAmbU*1.3*(.3+.7*sh)+L0*.5)*(.35+thin); // light comes through it\n float glo=1.-rgh;")
r("c: vmul(c, s.glow > 1 ? 0.5 : 0.8), a: 0.42,","c: vmul(c, 0.5), a: 0.3,")
r("w: (0.05 + 0.035 * k)","w: (0.06 + 0.045 * k)")
r("m = c2 ? 0.35 + 0.5","m = c2 ? (kind === 1 && s.op < 0.6 ? 0.6 : 0.35) + 0.5")
r("        b = a * 0.12,","        b = a * 0.3 - 0.02,")
open(P,'w').write(s)
