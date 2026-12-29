import re,io
p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
# a drop: heavier where it was going, and a large one is no disc but several lobes
rep("float d=.76+n.x*.30+m.x*.20+(.05+.55*pow(h(s+id*3.7),3.5))*fw*exp(-f*f*26.)-l;cv=smoothstep(-sf*.5,sf,d);t=cv*(.34+.80*exp(-pow((d-.11)/.11,2.))+.45*(1.-smoothstep(0.,.62,l))*h(s+5.));",
    "float gob=smoothstep(.30,.10,sf),d=.76+n.x*(.30+.45*gob)+m.x*(.20+.16*gob)+(.05+.55*pow(h(s+id*3.7),3.5))*fw*exp(-f*f*26.)-l;cv=smoothstep(-sf*.5,sf,d);float go=smoothstep(-.8,.9,x+m.y*.5)*min(1.,tl*1.8+.1);t=cv*(.26+.85*exp(-pow((d-.11)/.11,2.))*mix(1.,.35+1.15*go,min(1.,tl*2.))+.45*(1.-smoothstep(0.,.62,l))*h(s+5.)+.40*go*smoothstep(0.,.30,d));")
rep("// a drop that struck (x the way it flew, in radii): a blunt body with a raised rim, drawn out, spines round its edge, a tail that ends in a drop of its own, and what it\n// threw off.",
    "// a drop that struck (x the way it flew, in radii): a blunt body with a raised rim, drawn out and heaviest at the end it was going to, spines round its edge, a tail that ends\n// in a drop of its own, and what it threw off. The larger it is the less it is one round thing.")
# two new marks
rep(" else {float x=p.x/lo;vec2 g=nz(vec2(p.y*.55+s,p.x*.035)),g2=nz(vec2(p.y*1.7-s,p.x*.06));",
    """ else if(k<7.5){ // a shower of the finest: many small drops, a few not so small, close together where it began and thin where it ends, each drawn out the way it flew
  for(int o=0;o<2;o++){float c=o==0?.40:.19;vec2 q=p/c+vec2(s*3.1+float(o)*7.7,s*1.7),ip=floor(q),fp=q-ip;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(i,j),id=ip+g;float a=h(id.x*1.31+id.y*17.7+s*.013),b=h(a*31.+id.x),e=h(b*57.+id.y);vec2 dq=(fp-g-.5-(vec2(a,b)-.5)*.8)*c,at=p-dq;float den=exp(-dot(at/vec2(lo,1.),at/vec2(lo,1.))*1.7)*(at.x<-lo*.75?.4:1.);if(e>den*vB.z)continue;
    float rr=c*(.07+.36*pow(h(e*83.+a),4.));float v=smoothstep(rr+sf*.4,rr-sf*.4,length(vec2(dq.x/(1.+tl*2.2+a*.5),dq.y+dq.x*(b-.5)*.3)))*min(1.,rr/(sf*.35));cv=max(cv,v);t=max(t,v*(.45+.5*a));}}}
 else if(k<8.5){ // a string of it that fell across the floor (lo: half its length, in radii): it winds, is thick in beads and thin between, and parted here and there
  float x=p.x,wv=nz(vec2(x*.016+s*.37,s*.21)).x*2.4+nz(vec2(x*.055-s*.13,s*.47)).x*.9,b=nz(vec2(x*.046+s*.7,s*.31)).x+nz(vec2(x*.13-s*.3,s*.57)).x*.6,end=smoothstep(1.,.82,abs(x)/lo),wd=(.11+.75*pow(clamp(.5+b*1.5,0.,1.),3.))*end-.16*smoothstep(-.16,-.26,b);
  float d=wd-abs(p.y-wv);cv=smoothstep(-sf*.35,sf*.6,d)*min(1.,.35+wd/(sf*.6));t=cv*(.40+.9*smoothstep(0.,.35,d));}
 else {float x=p.x/lo;vec2 g=nz(vec2(p.y*.55+s,p.x*.035)),g2=nz(vec2(p.y*1.7-s,p.x*.06));""")
rep("const STAIN_KIND = { drop: 0, pool: 1, crack: 2, groove: 3, boot: 4, scorch: 5, drag: 6 };","const STAIN_KIND = { drop: 0, pool: 1, crack: 2, groove: 3, boot: 4, scorch: 5, drag: 9, spray: 7, string: 8 };")
rep("wet = s && !s.dust && (kindWet(o.kind) || kind === 4 || kind === 6),","wet = s && !s.dust && (kindWet(o.kind) || kind === 4 || kind > 6),")
rep("stainSolid(s) * (kind === 4 || kind === 6 ? 1 : o.k === undefined ? 1 : o.k)","stainSolid(s) * (kind === 4 || kind === 9 ? 1 : o.k === undefined ? 1 : o.k)")
rep("kind === 6 ? 0.55 * (o.k === undefined ? 1 : o.k) : 0.42)","kind === 9 ? 0.55 * (o.k === undefined ? 1 : o.k) : 0.42)")
open(p,'w').write(s)
