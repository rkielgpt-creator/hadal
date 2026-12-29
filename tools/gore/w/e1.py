import re
P='src/core/gore_glsl.js';s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
# vertex: a blow runs through soft matter as a wave
r("uniform int uGN;out vec4 vWb;","uniform int uGN;uniform vec4 uGS;uniform vec4 uGJ;out vec4 vWb;")
r(" b+=n*vWb.w;n=normalize(n+a_wd.yzw*2.);"," b+=n*vWb.w;n=normalize(n+a_wd.yzw*2.);\n // a blow runs out through soft matter as a wave (uGS: where, how long ago; uGJ: which way, how far). Metal and bone do not follow\n if(uGJ.w>0.){float l=distance(b,uGS.xyz),q=uGS.w*3.4-l;if(q>0.)b+=(uGJ.xyz+n*.6)*uGJ.w*(1.-a_mat.g)*exp(-l*4.5-uGS.w*7.5)*sin(q*21.)*min(1.,q*14.);}")
# fragment helpers
r("float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n#endif",
"""float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
uniform float uGE;
// what glows with heat t: dull red, orange, straw
vec3 ghot(float t){t=sat01(t);float q=t*t;return vec3(3.4*q,1.5*q*q,.42*q*q*q*t);}
// a body that is dissolving goes from its wounds outward
float geat(){float k=0.;for(int i=0;i<uGN;i++){vec4 c=texelFetch(uGT,ivec2(i*8,uGR),0);if(c.w<=0.)continue;float L=texelFetch(uGT,ivec2(i*8+1,uGR),0).w;vec3 d=vWb.xyz-c.xyz;k=max(k,exp(-dot(d,d)/(L*L*2.2+.012)));}return k;}
#endif""")
# embers in burnt skin
r("wEm+=vec3(2.6,.55,.08)*cg*uGB.w*0.;","if(uGE>0.)wEm+=ghot(uGE*(.35+.8*cg+.5*(dt.b-.5)))*sc;")
# heat in the cut: cracked coal, hottest deep down, cooling from the rim
r("if(f.x>0.)wEm+=(cm>.5?vec3(3.6,1.15,.22):vec3(2.4,.6,.1))*f.x*f.x*(.4+dd.b);",
"""{float cr_=gt(uGR,k+4).w;if(cr_>0.&&cm<.5){ca=mix(ca,vec3(.013,.010,.009)*(.5+1.4*dd.b),cr_*.9);cr=mix(cr,.88,cr_);cs*=1.-cr_;cc*=1.-cr_;}}
   if(f.x>0.){float hv=cm>.5?.55+dd.b*.35:.30+.75*smoothstep(.20,.02,abs(gn(P*7.+e.z*5.,wfp*7.).x+(dd.b-.5)*.22));wEm+=ghot(f.x*1.25*hv+(df-.7)*.35*f.x);}""")
# strands pulled across the cut, and bone at the bottom of a deep one
r("cr=clamp(i4.x+(dd.a-.5)*.35,.07,1.);cs=i4.y;Nw=normalize(Nw+vec3(dnw*i1.w,0.));cc=i4.z;",
"""cr=clamp(i4.x+(dd.a-.5)*.35,.07,1.);cs=i4.y;cc=i4.z;
    float fi=gt(ri,5).w;if(fi>0.){vec2 fq=vec2(P.x*2.2+e.z*3.,P.y*15.+pn.x*.5);float st=gn(fq,wfp*15.).x+.5*gn(fq*vec2(1.7,2.9)+.31,wfp*40.).y,sk=smoothstep(-.17,.17,st);ca*=mix(1.,.38+1.05*sk,fi);dnw.y+=(sk-.5)*1.5*fi;ca=mix(ca,i0.rgb*.75,fi*.55*smoothstep(.20,.31,st)*(1.-df*.5));}
    vec4 bo=gt(ri,8);if(bo.w>0.){float bk=smoothstep(bo.w,bo.w+.007,z+pn.x*.010+pn.y*.006);if(bk>0.){float gr=smoothstep(.10,.0,abs(gn(P*vec2(9.,3.)+e.z*9.,wfp*9.).x));vec3 bc=bo.rgb*(.62+.6*dd.b)*(1.-.5*gr);bc=mix(bc,uGB.rgb*.8,.55*smoothstep(.02,.22,pn.y+.12*f.y));ca=mix(ca,bc,bk);cr=mix(cr,.34,bk);cs=mix(cs,.25,bk);dnw*=1.-.75*bk;}}
    Nw=normalize(Nw+vec3(dnw*i1.w,0.));""")
# thick fluid at the lower lip and a dark crust as it dries
r("  Nb=normalize(Nb+ln*(1.-.5*wetk));","  // as it dries it goes dark and draws in at the edges\n  float dryk=bi>=0?gt(uGR,bi*8+6).z:0.;\n  Nb=normalize(Nb+ln*(1.-.5*wetk));")
s=s.replace("  // as it dries it goes dark and draws in at the edges\n  float dryk=bi>=0?gt(uGR,bi*8+6).z:0.;\n","")
open(P,'w').write(s)
P='src/core/shaders.js';s=open(P).read()
r("float e=q-uDis.x*1.25+.12;if(e<0.)discard;","""
 #ifdef WND
 q-=geat()*.38*smoothstep(0.,.25,uDis.x);
 #endif
 float e=q-uDis.x*1.25+.12;if(e<0.)discard;""")
open(P,'w').write(s)
P='src/core/wounds.js';s=open(P).read()
r("this.put(r, 5, o.roe || 0, sp.op === undefined ? 0.9 : sp.op, sp.rough || 0.1, 0);","this.put(r, 5, o.roe || 0, sp.op === undefined ? 0.9 : sp.op, sp.rough || 0.1, o.fibre || 0);\n      const bo = o.bone || [0, 0, 0, 0];\n      this.put(r, 8, bo[0], bo[1], bo[2], bo[3]);")
r("T.put(r, k + 4, this.out, this.h.inner, this.seed, 0);","T.put(r, k + 4, this.out, this.h.inner, this.seed, this.char);")
r("    this.heat = 0;\n    this.wet = 0;","    this.heat = 0;\n    this.char = 0;\n    this.wet = 0;")
r("    if (this.heat > 0) {\n","    if (this.heat > 0) {\n      // flesh that has been this hot stays burnt; metal only cools\n      if (!MATTER[this.matter].metal) this.char = max(this.char, min(1, this.heat * 1.2));\n")
r("this.heat > 0.4 ? 1.6 : 0.5","this.heat > 0.6 ? 0.9 : 0.32")
# insides
r("fat: [0.74, 0.55, 0.3, 0.009], flesh: [0.27, 0.028, 0.022], deep: [0.5, 0.42, 0.32, 0.05],","fat: [0.74, 0.55, 0.3, 0.009], flesh: [0.27, 0.028, 0.022], deep: [0.12, 0.012, 0.011, 0.05], bone: [0.62, 0.54, 0.4, 0.05], fibre: 1,")
r("roe: 0.85, eggs","bone: [0.5, 0.52, 0.42, 0.056], fibre: 0.85, roe: 0.42, eggs")
r("flesh: [0.42, 0.07, 0.06], deep: [0.2, 0.02, 0.02, 0.09],","flesh: [0.42, 0.07, 0.06], deep: [0.2, 0.02, 0.02, 0.09], fibre: 0.7,")
r("wood: { fat: [0.4, 0.25, 0.13, 0.02],","wood: { fibre: 0.9, fat: [0.4, 0.25, 0.13, 0.02],")
r("rope: { fat: [0.4, 0.31, 0.2, 0.02],","rope: { fibre: 1, fat: [0.4, 0.31, 0.2, 0.02],")
r("under the surface. fat [r,g,b, how thick], flesh [r,g,b], deep [r,g,b, from what depth],","under the surface. fat [r,g,b, how thick], flesh [r,g,b], fibre how stringy, bone [r,g,b, how deep it lies], deep [r,g,b, from what depth],")
# bind: the wave and the embers
r("    p.set('uGB', b.col[0]","    const j = this.jolt;\n    if (j && j.t < 0.7) p.set('uGS', j.p[0], j.p[1], j.p[2], j.t).set('uGJ', j.d[0], j.d[1], j.d[2], j.k);\n    else p.set('uGJ', 0, 0, 0, 0);\n    p.set('uGE', this.ember || 0);\n    p.set('uGB', b.col[0]")
open(P,'w').write(s)
