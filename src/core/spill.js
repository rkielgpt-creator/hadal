// ───────────────────────── what spills: films, threads and drops in the air, and the marks they leave ─────────────────────────
// A blow throws up a film of liquid along the true path of the edge. The film stretches, holes open in it, the net between the holes parts, and drops go on
// where it was: that is how a real sheet of liquid ends. Everything smaller is a bead with a size, which may hold on to the next bead; a row of beads that hold
// on is a rope, and necks and parts as one does. In the air all of it is gathered into one picture of how thick the liquid is at every point, and lit once, so
// drops, threads and film melt into each other instead of lying on top of each other. What lands becomes a mark. It all lives in fixed arrays: nothing is
// made in a fight.
// what runs out of things. col, c2: its colour and the threads in it; glow; op: how solid it looks (brine only tints what is under it); run: how readily
// it runs down skin; g: weight; lift: small drops turn and rise after this long; hold: how far a thread stretches before it parts (m);
// spread: how wide it lies; dry: seconds until a stain is only a stain
const SPILLS = {
  brine: { is: 'brine', col: [0.018, 0.058, 0.054], c2: [0.125, 0.0058, 0.005, 1], glow: 0.25, op: 0.45, run: 1, g: 9.5, lift: 0.5, hold: 0.16, spread: 1.2, dry: 40, roe: 0.3 },
  blood: { is: 'blood', col: [0.11, 0.0045, 0.0035], c2: [0.03, 0.0012, 0.001, 0.5], glow: 0, op: 0.94, run: 1, g: 9.8, hold: 0.18, spread: 1, dry: 60 },
  water: { is: 'water', col: [0.02, 0.04, 0.04], glow: 0, op: 0.16, run: 1.4, g: 9.8, lift: 0.7, hold: 0.09, spread: 1.7, dry: 15 },
  tar: { is: 'tar', col: [0.006, 0.005, 0.004], c2: [0.03, 0.017, 0.008, 0.6], glow: 0, op: 1, run: 0.55, g: 9.8, hold: 0.7, spread: 0.6, dry: 500, thick: 1.5 },
  oil: { is: 'oil', col: [0.2, 0.115, 0.02], c2: [0.32, 0.2, 0.04, 0.5], glow: 0, op: 0.55, run: 1.1, g: 9.4, hold: 0.22, spread: 1.8, dry: 90, burns: 1 },
  wax: { is: 'wax', col: [0.62, 0.46, 0.25], glow: 0, op: 1, rough: 0.35, run: 0.5, g: 9.8, hold: 0.3, spread: 0.5, dry: 2, thick: 1.2 },
  silt: { is: 'silt', col: [0.2, 0.19, 0.15], glow: 0, op: 1, rough: 0.95, run: 0.7, g: 8.5, hold: 0, spread: 0.9, dry: 0, dust: 1 },
  light: { is: 'light', col: [0.12, 0.42, 0.5], c2: [0.7, 0.9, 0.9, 0.7], glow: 3.2, op: 0.6, run: 0.5, g: 4, lift: 0.22, all: 1, hold: 0.3, spread: 1, dry: 12 },
  ink: { is: 'ink', col: [0.004, 0.004, 0.009], c2: [0.025, 0.012, 0.045, 0.7], glow: 0, op: 1, run: 0.8, g: 3.5, lift: 0.12, all: 1, hold: 0.5, spread: 1.3, dry: 60, cloud: 1 },
  slag: { is: 'slag', col: [1.0, 0.3, 0.05], c2: [0.05, 0.02, 0.015, 0.8], glow: 3, op: 1, rough: 0.5, run: 0.7, g: 9.8, hold: 0.25, spread: 0.6, dry: 5, hot: 1, thick: 1.2 },
  dust: { is: 'dust', col: [0.42, 0.38, 0.31], glow: 0, op: 1, rough: 1, run: 0, g: 6, hold: 0, spread: 0.7, dry: 0, dust: 1 },
};
const SPILL_ID = Object.keys(SPILLS);
const spillOf = b => {
  // a word, or {is, …changes}, or an old [r,g,b]
  if (!b) return SPILLS.brine;
  if (typeof b === 'string') return SPILLS[b] || SPILLS.brine;
  if (b.is) return b.g !== undefined ? b : { ...(SPILLS[b.is] || SPILLS.brine), ...b };
  return SPILLS.brine;
};
// how each looks with light in it. near: as a film a millimetre thin; ab: how fast red, green and blue are lost on the way through it (per metre); milk: how
// soon it hides what is behind it (per metre); froth: how white it goes where it is torn; far: the same for the threads in it (c2) where they are of another
// kind; dark: how much darker it is in a thick drop than lying on something; live: seconds a film of it lasts; web: how wide the holes in it are; pull: it draws out into strings instead; f0: how it mirrors; neu: how much of the light on it
// is taken as white
const SPILL_LOOK = {
  brine: { near: [0.2, 0.31, 0.29], ab: [60, 22, 26], milk: 14, froth: 0.12, live: 0.28, web: 0.85, f0: 0.05, far: { near: [0.225, 0.0062, 0.0036], ab: [230, 2100, 2500], milk: 1000, dark: 1.3 } },
  blood: { near: [0.225, 0.0062, 0.0036], ab: [230, 2100, 2500], milk: 1250, dark: 1.4, neu: 0.7, froth: 0.03, live: 0.3, web: 0.85 },
  water: { near: [0.5, 0.66, 0.64], ab: [26, 9, 9], milk: 26, froth: 0.62, live: 0.25, web: 0.75, f0: 0.1, neu: 0.2 },
  tar: { near: [0.02, 0.0125, 0.007], ab: [1500, 2600, 4200], milk: 5000, froth: 0, live: 0.62, web: 1.1, f0: 0.055, pull: 1 },
  oil: { near: [0.7, 0.32, 0.03], ab: [18, 160, 1500], milk: 95, froth: 0.05, live: 0.36, web: 1.1, f0: 0.05, neu: 0.85 },
  wax: { near: [0.8, 0.62, 0.38], ab: [60, 130, 330], milk: 700, froth: 0, live: 0.36, web: 1.1, wet: 0.22, neu: 0.8 },
  silt: { near: [0.3, 0.28, 0.22], ab: [400, 420, 500], milk: 3000, froth: 0, live: 0.2, web: 0.6 },
  light: { near: [0.12, 0.72, 0.95], ab: [40, 12, 10], milk: 90, froth: 0, live: 0.42, web: 1, neu: 0 },
  ink: { near: [0.017, 0.011, 0.03], ab: [2400, 2700, 1900], milk: 2600, froth: 0, live: 0.45, web: 1.1, f0: 0.05 },
  slag: { near: [1, 0.3, 0.05], ab: [300, 900, 2000], milk: 3000, froth: 0, live: 0.34, web: 1, f0: 0.08 },
  dust: { near: [0.42, 0.38, 0.31], ab: [400, 420, 500], milk: 3000, froth: 0, live: 0.2, web: 0.6 },
};
// a substance some creature has bent (hero's light is amber, not blue) keeps the look of its kind, in its own colour
function spillLook(s) {
  if (s.look && s.look.of === s) return s.look; // (a copy with changes carries the old one along)
  const L = SPILL_LOOK[s.is] || SPILL_LOOK.brine,
    o = SPILLS[s.is] || SPILLS.brine,
    bent = (c, was, now) => (now === was ? c : c.map((x, i) => clamp((x * now[i]) / max(was[i], 1e-3), 0, 1))),
    near = bent(L.near, o.col, s.col),
    c2 = s.c2 || s.col,
    F = L.far,
    near2 = F ? bent(F.near, o.c2, c2) : s.c2 ? near.map((x, i) => clamp(x * lerp(1, c2[i] / max(s.col[i], 1e-3), 0.5), 0, 1)) : near;
  return (s.look = {
    of: s,
    near: new Float32Array([...near, ...near2]),
    deep: new Float32Array([...s.col.map(x => x * (L.dark || 1)), ...c2.slice(0, 3).map(x => x * ((F || L).dark || 1))]),
    ab: new Float32Array([...L.ab, ...(F || L).ab]),
    k: new Float32Array([L.milk, (F || L).milk, L.wet || s.rough || 0.1, s.glow || 0]),
    k3: new Float32Array([F ? 0.04 : 1, 0, 0, 0]),
    k2: new Float32Array([L.froth, s.hot ? 1 : 0, L.f0 || 0.035, L.neu === undefined ? 0.6 : L.neu]),
    live: L.live,
    web: L.web,
    pull: L.pull || 0,
    share: s.c2 ? (c2[3] === undefined ? 1 : c2[3]) : 0,
  });
}
const BEADS = 900,
  SPILL_DRAW = 1500; // pieces drawn: a thread between two beads is bent into up to three
// The picture of the liquid. Every bead, thread and film adds to it: how much of it is here (1 in the middle of a drop, and where the sum falls under SPILL_EDGE
// it ends), half its thickness, how far away it is, how hot | how much of the second colour, how frothy, which way a film faces. Kept in centimetres where
// metres would be too small for half floats
const GLSL_POOL = `
#define EDGE .2035
#define WIDE 1.35
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;uniform vec3 uEye;uniform float uPix;
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}`;
const VS_BEAD = `layout(location=0) in vec4 b_a;layout(location=1) in vec4 b_b;layout(location=2) in vec4 b_c;layout(location=3) in vec4 b_d;uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uFw;uniform vec3 uU;uniform float uPix;uniform float uBig;
out vec2 vQ;out float vZ;flat out vec4 vG;flat out vec4 vC;flat out vec4 vD;flat out vec2 vE;
// a: one end and its radius, b: the other. c: second colour, froth, heat, how thin the neck between them is (below nought: one long drop). d: seed, lumps, and where
// the thread of the second colour lies at either end: it winds through a stream without a break
// far off a drop is drawn as large as it must be to be seen, near by as fine as it is: from where the player looks, a true drop is less than a pixel
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 m=(b_a.xyz+b_b.xyz)*.5,f=uEye-m;float el=length(f);f/=el;float mn=uPix*el*1.2,k=clamp(.44+el*.33,.5,2.5)*uBig;float t0=b_a.w*k,t1=b_b.w*k,r0=max(t0,mn),r1=max(t1,mn);float am=min(1.,max(t0,t1)/mn);
 vec3 u=b_a.xyz-b_b.xyz;u-=f*dot(u,f);float L=length(u);u=L>1e-5?u/L:uU;vec3 s=cross(u,f);float rm=max(r0,r1)*1.12;
 vQ=vec2(q.x*rm*1.36,q.y>0.?L+r0*1.36:-r1*1.36);vG=vec4(r0,r1,max(L,1e-5),max(am*am,.33)*smoothstep(.10,.30,el));vC=b_c;vE=b_d.zw;vD=vec4(b_d.xy,mn,el);vec3 p=b_b.xyz+s*vQ.x+u*vQ.y;vZ=dot(p-uEye,uFw);gl_Position=vG.w<.2?vec4(2.,2.,2.,1.):uVP*vec4(p,1.);}`;
const FS_BEAD =
  GLSL_POOL +
  `in vec2 vQ;in float vZ;flat in vec4 vG;flat in vec4 vC;flat in vec4 vD;flat in vec2 vE;
void main(){float L=vG.z,t=clamp(vQ.y/L,0.,1.);
 // two drops on a thread keep their roundness, and between them the thread goes thin, the thinner the further it is drawn
 float a1=t*L,a0=L-a1,th=max(min(vG.x,vG.y)*(1.-vC.w),vD.z*.8),r=min(th+(vG.x-th)*exp(-a0*a0/(2.4*vG.x*vG.x))+(vG.y-th)*exp(-a1*a1/(2.4*vG.y*vG.y)),max(vG.x,vG.y));
 if(vC.w<0.)r=mix(vG.y,vG.x,t)*(.50+.62*sqrt(4.*t*(1.-t)+.03)); // alone: full in the middle, drawn to a point at its ends
 r*=1.+vD.y*sin(vQ.y/(r*1.9)+vD.x*40.);
 vec2 e=vec2(vQ.x,vQ.y-a1)/(r*WIDE);float x=dot(e,e);if(x>=1.)discard;float sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);float s=clamp((sz-vZ)/(r*1.2)+.7,0.,1.);if(s<=0.)discard;
 float f=(1.-x)*(1.-x)*vG.w*s;o0=vec4(f,r*100.*f,vZ*f,vC.z*f);float mx=vC.x*smoothstep(1.,.35,abs(vQ.x/r-(mix(vE.y,vE.x,t)*1.5-.75))/(.22+.55*vC.x));o1=vec4(mx*f,vC.y*f,0.,0.);}`;
// cells that fit together, for the way a film goes to pieces: how far to the edge between two of them, how far to the middle of this one, a number for the
// cell, and soft noise. Some cells are missing, so there are large ones among the small
const FS_CELLS = `in vec2 uv;out vec4 o;
vec3 h3(vec2 p){p=mod(p,8.);vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1130,.0973)+.17);q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float hn(vec2 p,float n){p=mod(p,n);return fract(sin(dot(p,vec2(127.1,311.7))+n*3.7)*43758.5453);}
float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hn(i,n),hn(i+vec2(1.,0.),n),f.x),mix(hn(i+vec2(0.,1.),n),hn(i+vec2(1.,1.),n),f.x),f.y);}
void main(){vec2 p=uv*8.+(vec2(vn(uv*7.,7.),vn(uv*7.+3.5,7.))-.5)*.55+(vec2(vn(uv*19.,19.),vn(uv*19.+9.5,19.))-.5)*.20;vec2 ip=floor(p),fp=fract(p),mg=vec2(0.),mr=vec2(0.);float md=64.,id=0.;
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=vec2(i,j);vec3 h=h3(ip+g);if(h.z<.22)continue;vec2 r=g+h.xy-fp;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;id=fract(h.z*7.31);}}
 float d1=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j);vec3 h=h3(ip+g);if(h.z<.22)continue;vec2 r=g+h.xy-fp;if(dot(mr-r,mr-r)<1e-5)continue;d1=min(d1,dot(.5*(mr+r),normalize(r-mr)));}
 o=vec4(d1,sqrt(md)*.6,id,vn(uv*8.,8.)*.55+vn(uv*17.,17.)*.3+vn(uv*37.,37.)*.15);}`;
const FILM_CELL = 0.07; // metres from one hole to the next
// a film: a net of points thrown by the edge, each row at its own moment (Spill.cast)
const VS_FILM = `layout(location=0) in vec4 f_a;layout(location=1) in vec4 f_b;layout(location=2) in vec4 f_c;layout(location=3) in vec4 f_d;uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uFw;out vec3 vW;out vec4 vA;out vec4 vB;out vec3 vN;out float vZ;out float vH;out float vF;
// a: place, half thickness. b: along the stroke and out from the wound (metres), how far it has opened, how far in from its ends (metres). c: normal, seed. d: metres from its front, from its root, heat, finger
void main(){vW=f_a.xyz;vF=f_d.w;vA=f_b;vB=vec4(f_d.xyz,f_c.w);vN=f_c.xyz;vH=f_a.w;vZ=dot(vW-uEye,uFw);gl_Position=uVP*vec4(vW,1.);}`;
const FS_FILM =
  GLSL_POOL +
  `in vec3 vW;in vec4 vA;in vec4 vB;in vec3 vN;in float vZ;in float vH;in float vF;uniform sampler2D uCell;uniform sampler2D uCau;uniform vec3 uR;uniform vec3 uU;uniform vec4 uWeb;uniform float uPull; // cells to a metre, share of the second colour, froth, thick
void main(){float sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);float soft=clamp((sz-vZ)*40.+.6,0.,1.);if(soft<=0.)discard;float sd=vB.w,op=vA.z;
 vec2 q=vA.xy*vec2(1.+uPull*.5,1.-uPull*.78)*uWeb.x*.125+vec2(sd*7.3,sd*3.1);vec4 c=texture(uCell,q),c2=texture(uCell,q.yx*2.3+vec2(.31,sd));vec2 dx=dFdx(q),dy=dFdy(q);float px=max(length(dx),length(dy))*8.; // a pixel, in cells
 // a round hole opens in the middle of each cell, in its own time, until the holes meet: a net is left. Its threads part where they are thinnest, and what is
 // left at the corners is drops. Small holes come first where it is thin
 float at=.04+.44*c.z,wl=max(.085+uPull*.05,px*.8)*(1.-smoothstep(.56+uPull*.2,.80+uPull*.2,op)),m=max(c.y/.6-1.02*smoothstep(at,at+.42,op),wl-c.x)+.10*(1.-step(at,op));
 float a2=.10+.60*c2.z;m=min(m,(c2.y/.6-.62*smoothstep(a2,a2+.34,op)+.08*(1.-step(a2,op)))*.43);
 // it runs out in fingers at the front, is ragged at its ends, and tears off at the root
 vec2 g=vec2(vA.x*uWeb.x*.125,sd*5.7);float all=vB.x+vB.y+.001,n0=textureLod(uCell,g*1.6,2.).w,n2=textureLod(uCell,g*.9+vec2(.3,vA.y*1.2),2.).w,ff=(vB.x-all*(.02+.52*pow(1.-vF,1.4)+(n0-.5)*.22))*uWeb.x;
 float fe=(vA.w-.05*n2)*uWeb.x,fr=(vB.y-op*all*(.12+.75*max(n0-.35,0.)))*uWeb.x;
 float b=min(ff,min(fe,fr));m=min(m,b);if(m<-.03)discard;
 float f=clamp(EDGE+m*9.,0.,1.3)*soft;
 // thick in streaks the way it was drawn out, thin between them; what drew back from a hole lies round it as a rim
 float st=texture(uCau,vec2(vA.x*3.1+sd,vA.y*.55+sd*3.)).b*.6+texture(uCau,vec2(vA.x*8.3-sd,vA.y*1.6)).a*.4,bl=textureLod(uCell,q*1.7+.2,2.).w,th=.22+3.2*pow(clamp(st*1.05+bl*.75-.55,0.,1.),2.);
 float fw=1./uWeb.x,torn=smoothstep(.10,.45,op),rim=exp(-m*m*110.)*(.35+.65*torn)+.9*exp(-ff*ff*30.)*(.5+vF);vec3 V=normalize(uEye-vW),n=normalize(vN);if(dot(n,V)<0.)n=-n;
 float r=vH*th/max(dot(n,V),.3)+rim*uWeb.w*min(fw*.060,.0040)*(1.-.4*op)*(.6+.9*bl);
 vec2 w=(texture(uCau,vA.xy*vec2(3.7,1.7)+sd).ba-.5)*.9+(texture(uCau,vA.xy*vec2(9.1,4.3)-sd).ba-.5)*.7;
 // the second colour lies in it in streaks, drawn out the way it flew
 float mx=smoothstep(.62-.34*uWeb.y,.70-.22*uWeb.y,st)*step(.001,uWeb.y);
 vec2 nb=vec2(dot(n,uR),dot(n,uU))+w*.55;float fr2=uWeb.z*(.25+.75*rim)*(.6+.4*torn);
 o0=vec4(f,r*100.*f,vZ*f,vB.z*f);o1=vec4(mx*f,fr2*f,nb*f);}`;
// the liquid lit, once for every point of the picture
const FS_FLUID =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `in vec2 uv;out vec4 o;uniform sampler2D uF0;uniform sampler2D uF1;uniform sampler2D uSc;uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;uniform vec3 uR;uniform vec3 uU;uniform vec3 uFw;uniform vec3 uLens;uniform vec3 uAb[2];uniform vec3 uNear[2];uniform vec3 uDeep[2];uniform vec4 uK;uniform vec4 uK2;uniform vec4 uK3;uniform vec3 uRimD[2];uniform vec3 uRimC[2];
#define EDGE .2035
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
// half the thickness, from how much there is: a lone drop comes out as a true ball, two that touch as one with a waist
float hh(vec4 a){return a.y/max(a.x,1e-3)*.01*sqrt(max(0.,(sqrt(a.x)-.4511)*1.8218));}
// red has nothing to live on in the light of the deep, so part of every light is taken as white
vec3 nt(vec3 c){return mix(c,dot(c,vec3(.30,.50,.20))*vec3(1.18,.98,.92),uK2.w);}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(uF0,q,0);if(a.x<.02)discard;vec4 l=texelFetch(uF0,q-ivec2(1,0),0),r=texelFetch(uF0,q+ivec2(1,0),0),d=texelFetch(uF0,q-ivec2(0,1),0),u=texelFetch(uF0,q+ivec2(0,1),0);
 vec2 gf=vec2(r.x-l.x,u.x-d.x)*.5;float al=clamp((a.x-EDGE)/max(length(gf),.03)+.5,0.,1.);if(al<=.004)discard;
 vec4 b=texelFetch(uF1,q,0)/a.x;float z=a.z/a.x,px=z*uLens.z,rb=a.y/a.x*.01,h=max(hh(a),rb*.22);vec2 gh=vec2(hh(r)-hh(l),hh(u)-hh(d))/(2.*px),bn=b.zw;bn*=min(1.,.97/max(length(bn),1e-3));
 vec2 sc=gl_FragCoord.xy/uRes*2.-1.;vec3 D=normalize(uFw+uR*sc.x*uLens.x+uU*sc.y*uLens.y),V=-D,P=uEye+D*(z/dot(D,uFw));vec3 n=normalize(vec3(bn-gh,sqrt(1.-dot(bn,bn))+.02));vec3 N=normalize(uR*n.x+uU*n.y+V*n.z);
 float mx=clamp(b.x,0.,1.),T=1.25*h,nv=clamp(dot(N,V),.03,1.),dist=length(P-uEye);vec3 ab=mix(uAb[0],uAb[1],mx),near=mix(uNear[0],uNear[1],mx),deep=mix(uDeep[0],uDeep[1],mx);float milk=mix(uK.x,uK.y,mx),fro=b.y;
 // what is behind it, bent by it, and robbed of its green and blue on the way through
 vec2 off=-n.xy*min(T*1.25/px,38.);vec2 su=(gl_FragCoord.xy+off)/uRes;if(lz(texture(uZ,su).r)<z-.05)su=gl_FragCoord.xy/uRes;vec3 bg=textureLod(uSc,clamp(su,.002,.998),0.).rgb;vec3 tr=exp(-ab*T);float op=1.-exp(-milk*T);
 vec3 c=mix(deep,near,exp(-T*950.));float w=clamp(fro,0.,1.);c=mix(c,vec3(.72,.80,.78),w*.8);op=mix(op,1.,w*.75);
 // light on it, light through it
 float sh=visAt(P+V*.05);vec3 L0=nt(uLC*cookieSoft(P)*sh),am=nt(mix(uAmbD,uAmbU,N.y*.5+.5))*(.55+.45*sh)+nt(textureLod(uEnv,N,5.).rgb)*.7;float nl=dot(N,uL),wr=clamp((nl+.55)/1.55,0.,1.);
 float thin=exp(-T*260.);vec3 E=L0*(wr*wr*.46+.10*thin)+am*.95+vec3(.20,.18,.17)*(.35+.65*nv)*uK2.w*(1.-thin*.6),thr=L0*(.10+.55*pow(clamp(dot(D,uL)*.5+.5,0.,1.),4.))+am*.35;
 float al2=max(uK.z*uK.z,.012);{vec3 nx=dFdx(N),ny=dFdy(N);al2=sqrt(min(al2*al2+min(.5*(dot(nx,nx)+dot(ny,ny)),.10),1.));}
 vec3 sp=vec3(0.);{vec3 H=normalize(uL+V);float nl0=max(nl,0.);sp+=L0*nl0*min(dggx(max(dot(N,H),0.),al2)*vsm(nv,nl0,al2),18.)*fsch(vec3(uK2.z),max(dot(V,H),0.));}
 for(int i=0;i<uPN&&i<4;i++){vec3 lv=uPL[i].xyz-P;float d2=dot(lv,lv),Rr=uPL[i].w;if(d2>Rr*Rr)continue;lv/=sqrt(d2);float wn=clamp(1.-pow(d2/(Rr*Rr),2.),0.,1.);vec3 lc=nt(uPC[i].rgb)*wn*wn/(d2+.09);float n2=dot(N,lv),w2=clamp((n2+.55)/1.55,0.,1.);E+=lc*w2*w2*.34;thr+=lc*pow(clamp(dot(D,lv)*.5+.5,0.,1.),3.)*.5;
  vec3 h2=normalize(lv+V);n2=max(n2,0.);sp+=lc*n2*min(dggx(max(dot(N,h2),0.),max(al2,.03))*vsm(nv,n2,al2),14.)*fsch(vec3(uK2.z),max(dot(V,h2),0.));}
 for(int i=0;i<2;i++){vec3 lv=uRimD[i],h2=normalize(lv+V);float n2=max(dot(N,lv),0.);sp+=uRimC[i]*n2*(.3+.7*sh)*min(dggx(max(dot(N,h2),0.),max(al2,.06))*vsm(nv,n2,al2),6.)*fsch(vec3(uK2.z),max(dot(V,h2),0.))*.7;thr+=nt(uRimC[i])*pow(clamp(dot(D,lv),0.,1.),2.)*.16*(.3+.7*sh);}
 vec3 col=mix(bg*tr+near*thr*exp(-ab*T*.35)*(1.-exp(-milk*T*.8))*thin,c*E,op);
 float F=mix(uK2.z*1.6,uK2.z+(1.-uK2.z)*pow(1.-nv,5.),smoothstep(1.,7.,rb/px));vec3 en=textureLod(uEnv,reflect(D,N),.6+al2*3.).rgb*(.25+.75*sh);col=mix(col,en,clamp(F*1.25,0.,1.))+sp;
 // what glows of itself: metal that has not cooled, brightest where it is thick, dark where a skin has formed on it. And light, which gathers at its rims and in its thick
 // places, and is only a veil where it is thin
 float full=smoothstep(EDGE,.95,a.x),heat=clamp(a.w/a.x,0.,1.);if(uK2.y>.5){float k=heat*(.45+.55*full)*(.80+.35*smoothstep(.0002,.0022,T)),cr=smoothstep(.36,.70,texture(uCau,sc*3.1+b.zw*.4).b*.7+texture(uCau,sc.yx*9.7).a*.3+k*.62-.30);vec3 bb=vec3(1.,.04+.40*k*k,.13*k*k*k*k)*(.10*k+3.4*k*k*k*k);col=mix(col*vec3(.30,.27,.26)+bb*.04,bb,cr);}
 else if(uK.w>0.)col+=mix(near,vec3(1.),smoothstep(.0012,.007,T)*full*.55)*uK.w*mix(1.,uK3.x,mx)*(.025+.17*pow(1.-nv,2.)+.30*smoothstep(.0002,.0055,T))*full;
 float fg=exp(-pow(dist*uFogD*.45,1.2));al*=smoothstep(.14,.40,dist);o=vec4(col*al*fg,al*fg);}`;
// ───── the ground remembers. One window of ground follows the hero; a mark is a small picture stamped into it. x,z wrap, so nothing is ever copied
const STAIN_M = 24; // metres across
const VS_STAMP = `layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 d;uniform vec3 uO;out vec2 vQ;flat out vec4 vB;flat out vec4 vC;flat out vec4 vD;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;vB=b;vC=c;vD=d;vec2 u=vec2(cos(a.w),sin(a.w)),v=vec2(-u.y,u.x);vec2 p=a.xy+(u*q.x*d.z+v*q.y)*a.z*1.5;p=(p-uO.xy)/uO.z;gl_Position=vec4(p*2.-1.,0.,1.);}`;
// b: kind, seed, growth, gloss. c: colour, strength
const FS_STAMP = `in vec2 vQ;flat in vec4 vB;flat in vec4 vC;flat in vec4 vD;layout(location=0) out vec4 o;layout(location=1) out vec4 w;uniform sampler2D uCau;
float h(float n){return fract(sin(n*91.3458)*47453.5453);}vec2 nz(vec2 p){return texture(uCau,p).ba-.5;}
void main(){vec2 p=vQ*1.5;p.x*=vD.z;float s=vB.y*61.,k=vB.x,a=0.,hh=0.;vec2 n=nz(p*.13+vec2(s*.37,s*.71)),m=nz(p*.41+vec2(s*.13,-s*.29));float r=length(p);
 if(k<.5){ // a drop that struck: scalloped rim, long tail on the far side, satellites
  vec2 q=vec2(p.x/vD.z,p.y);float an=atan(q.y,q.x),l=length(q);float rim=.62+.16*cos(an*floor(7.+h(s)*9.)+s)*h(s+2.)+n.x*.5+m.x*.22;a=smoothstep(rim,rim-.10,l);
  for(int i=0;i<9;i++){float fi=float(i);float b=(h(s+fi*3.1)-.5)*mix(6.2,1.1,vD.w);vec2 c=vec2(cos(b),sin(b))*(.75+.7*h(s+fi*7.7)*(1.+vD.w*.4));float rr=.05+.10*h(s+fi*1.7)*h(s+fi*2.3);vec2 dq=q-c;vec2 cn=normalize(c);float al=dot(dq,cn),ac=dot(dq,vec2(-cn.y,cn.x));a=max(a,smoothstep(1.,.6,length(vec2(al/(1.+vD.w*1.8),ac))/rr));}hh=a*.35;}
 else if(k<1.5){float rim=vB.z*(1.+n.x*.9+m.y*.35);a=smoothstep(rim,rim-.16,r)*.98;hh=a;} // a pool, let out from the middle
 else if(k<2.5){ // paving giving way: jagged spokes, rings between them, a crushed heart
  float an=atan(p.y,p.x)/6.2831853*vD.w+m.x*.55*smoothstep(0.,1.,r)+n.x*.5;float j=floor(an),f=abs(fract(an)-.5)*6.2831853/vD.w*r;float len=.55+.8*h(s+mod(j+99.,vD.w));float ln=smoothstep(.030*(1.2-r/len)+.006,.0,f-.004)*step(r,len);
  float rg=0.;for(int i=0;i<3;i++){float R=.28+.26*float(i)+.10*h(s+j*3.+float(i));rg=max(rg,smoothstep(.022,.0,abs(r-R-n.y*.12))*step(.45,h(s+j*5.+float(i)*9.))*step(r,len));}
  a=max(ln,rg);hh=-a;a=max(a*.92,smoothstep(.34,.0,r+m.y*.3)*.55);}
 else if(k<3.5){float x=p.x/vD.z;float wd=(.10+.06*m.x)*(1.-x*x*.42);a=smoothstep(wd,wd*.3,abs(p.y+n.x*.10))*smoothstep(1.5,1.3,abs(x));hh=-a;} // a groove cut by an edge
 else if(k<4.5){vec2 q=vec2(p.x/vD.z,p.y);float heel=length((q-vec2(-.72,0.))/vec2(.42,.40)),ball=length((q-vec2(.42,.03))/vec2(.72,.50));a=max(smoothstep(1.,.8,heel+m.x*.5),smoothstep(1.,.85,ball+m.x*.5));a*=smoothstep(-.25,.15,n.x+m.y+.10+.25*vB.z);hh=a*.1;} // a boot
 else if(k<5.5){a=smoothstep(1.15,.1,r+n.x*1.3+m.x*.6);hh=0.;} // scorch, silt, damp
 else {float x=p.x/vD.z;float wd=.55+.25*m.x;a=smoothstep(wd,wd-.25,abs(p.y+n.x*.35))*smoothstep(1.4,1.0,abs(x))*smoothstep(-.18,.12,nz(vec2(p.y*.9+s,p.x*.05)).x+.08);hh=a*.1;} // something dragged
 a*=vC.w;if(a<.004)discard;vec3 col=vC.rgb;float br=smoothstep(-.1,.35,n.y+m.y);if(k<1.5)col*=1.-.4*br;
 o=vec4(col*a,a);w=vec4(vB.w*a,(.5+.5*hh)*a,vD.x*a,a);}`;
const Stains = {
  on: false,
  N: 1024,
  c: [0, 0],
  max: 480,
  n: 0,
  at: 0, // a ring of everything that was stamped, so a place looks the same when you come back to it
  pools: [],
  who: [], // what each mark is made of, if a boot could pick it up
  init() {
    const N = (this.N = R.q === 0 ? 512 : 1024);
    this.col = texture({ w: N, h: N, ifmt: gl.RGBA8, wrap: gl.REPEAT, levels: 5 });
    this.wet = texture({ w: N, h: N, ifmt: gl.RGBA8, wrap: gl.REPEAT });
    this.f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.col.t, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.wet.t, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.viewport(0, 0, N, N);
    this.clear(0, 0, N, N);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // each mark: x z radius angle | kind seed growth gloss | r g b strength | - - long tail
    this.d = new Float32Array(this.max * 16);
    this.e = new Float32Array(256 * 16); // small drops: stamped once and not remembered, or they would crowd out everything else
    this.en = 0;
    this.b = new Float32Array(256 * 16);
    this.vb = gl.createBuffer();
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.b.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    this.new_ = 0;
    this.on = true;
  },
  clear(x, y, w, h) {
    gl.disable(gl.SCISSOR_TEST);
    if (w < this.N || h < this.N) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x, y, w, h);
    }
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.COLOR, 1, [0, 0.5, 0, 0]);
    gl.disable(gl.SCISSOR_TEST);
  },
  // kind: drop pool crack groove boot scorch drag. o: {blood | col, dir (radians the long way points), long, k strength, gloss, tail, grow}
  add(x, z, r, o = {}) {
    if (!this.on) return;
    const s = o.blood ? spillOf(o.blood) : null,
      kind = STAIN_KIND[o.kind || 'drop'],
      small = kind === 0 && r < 0.05,
      i = (small ? this.en : this.at) * 16,
      d = small ? this.e : this.d,
      c = o.col || (s ? s.col : [0.01, 0.01, 0.01]);
    if (small) {
      if (this.en > 254) return;
      this.en++;
    } else {
      this.who[this.at] = s && kindWet(o.kind) ? s : null;
      this.at = (this.at + 1) % this.max;
      this.n = min(this.max, this.n + 1);
      this.new_ = min(this.new_ + 1, this.max);
    }
    const c2 = s && s.c2,
      m = c2 ? (kind === 1 && s.op < 0.6 ? 0.6 : 0.35) + 0.5 * random() * min(1, c2[3] === undefined ? 1 : c2[3]) : 0;
    d[i] = x;
    d[i + 1] = z;
    d[i + 2] = r;
    d[i + 3] = o.dir === undefined ? random() * TAU : o.dir;
    d[i + 4] = kind;
    d[i + 5] = o.seed === undefined ? random() : o.seed;
    d[i + 6] = o.grow === undefined ? 1 : o.grow;
    d[i + 7] = o.gloss === undefined ? (s ? 1 - (s.rough || 0.08) : 0) : o.gloss;
    const lit = kind === 1 && s && s.op < 0.6 && !s.burns ? 1.6 : 1; // a thin pool still has to be seen on black stone
    for (let k = 0; k < 3; k++) d[i + 8 + k] = Math.sqrt(sat(lit * (c2 ? lerp(c[k], c2[k], m) : c[k])));
    d[i + 11] = o.k === undefined ? (s ? 0.35 + 0.65 * s.op : 1) : o.k;
    d[i + 12] = s ? s.glow : 0;
    d[i + 14] = o.long || 1;
    d[i + 15] = o.tail === undefined ? (kind === 2 ? 11 : 0) : o.tail;
    return small ? undefined : i;
  },
  // is there something wet lying here that a boot would pick up? (the newest marks only)
  at_(x, z) {
    for (const p of this.pools) if (hypot(p.x - x, p.z - z) < p.r * 0.95) return p.blood;
    for (let j = 1; j <= min(this.n, 90); j++) {
      const i = (this.at - j + this.max) % this.max;
      if (this.who[i] && this.d[i * 16 + 2] > 0.06 && hypot(this.d[i * 16] - x, this.d[i * 16 + 1] - z) < this.d[i * 16 + 2] * 0.8) return this.who[i];
    }
    return null;
  },
  // a pool that spreads over some seconds
  pool(x, z, r, blood, time = 4) {
    if (!this.on) return null;
    for (const p of this.pools)
      if (p.t < p.time + 6 && hypot(p.x - x, p.z - z) < p.r * 0.8 + r * 0.3) {
        p.to = min(1.1, hypot(p.to, r));
        p.time = p.t + time;
        p.more = 1;
        return p;
      }
    if (this.pools.length > 11) this.pools.shift();
    const p = { x, z, r: 0.02, to: r, blood, t: 0, time, seed: random(), next: 0 };
    this.pools.push(p);
    return p;
  },
  put(d, i, n, x0, z0) {
    // copy a mark into the batch, shifted to where the window shows it
    const o = n * 16;
    for (let k = 0; k < 16; k++) this.b[o + k] = d[i + k];
    this.b[o] = x0;
    this.b[o + 1] = z0;
  },
  draw(n) {
    if (!n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.b, 0, n * 16);
    R.P.stamp.use().set('uO', 0, 0, STAIN_M).set('uCau', TEX.cau);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  },
  // all marks from index a (in the ring) for m of them, only where they touch the box
  stamp(from, m, bx0, bz0, bx1, bz1, d = this.d, max_ = this.max) {
    const S = STAIN_M;
    let n = 0;
    for (let j = 0; j < m; j++) {
      const i = ((from + j + max_) % max_) * 16,
        r = d[i + 2] * 1.6 * max(1, d[i + 14]),
        x = d[i],
        z = d[i + 1];
      if (x + r < bx0 || x - r > bx1 || z + r < bz0 || z - r > bz1) continue;
      const u = ((x % S) + S) % S,
        v = ((z % S) + S) % S;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const p = u + a * S,
            q = v + b * S;
          if (p + r < 0 || p - r > S || q + r < 0 || q - r > S) continue;
          this.put(d, i, n++, p, q);
          if (n === 256) {
            this.draw(n);
            n = 0;
          }
        }
    }
    this.draw(n);
  },
  step(dt) {
    for (const p of this.pools) {
      if (p.t > p.time) continue;
      p.t += dt;
      const r = p.to * (1 - exp((-3.2 * p.t) / p.time));
      if (r > p.r + 0.012 || (p.t > p.next && r > p.r + 0.004)) {
        p.r = r;
        p.next = p.t + 0.12;
        const i = this.add(p.x, p.z, r, { kind: 'pool', blood: p.blood, seed: p.seed, dir: p.seed * 6, grow: 0.86 });
        if (i !== undefined && p.last !== undefined && this.d[p.last + 4] === 1 && this.d[p.last + 5] === this.d[i + 5]) this.d[p.last + 2] = 0; // only the last outline need be remembered
        p.last = i;
      }
    }
  },
  // before the picture is drawn
  flush(cx, cz) {
    if (!this.on) return;
    const S = STAIN_M,
      N = this.N,
      px = S / N,
      far = abs(cx - this.c[0]) > S / 2 || abs(cz - this.c[1]) > S / 2,
      nx = Math.round(cx),
      nz = Math.round(cz);
    if (!this.new_ && !this.en && nx === this.c[0] && nz === this.c[1] && !far) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.viewport(0, 0, N, N);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    const blend = () => {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    };
    if (far) {
      this.clear(0, 0, N, N);
      this.c[0] = nx;
      this.c[1] = nz;
      blend();
      this.stamp(this.at - this.n, this.n, nx - S / 2, nz - S / 2, nx + S / 2, nz + S / 2);
    } else {
      // strips of ground that have just come into the window
      for (let ax = 0; ax < 2; ax++) {
        const to = ax ? nz : nx,
          was = this.c[ax];
        if (to === was) continue;
        const lo = to > was ? was + S / 2 : to - S / 2,
          hi = to > was ? to + S / 2 : was - S / 2;
        gl.disable(gl.BLEND);
        let a = Math.round((((lo % S) + S) % S) / px),
          l = Math.round((hi - lo) / px);
        while (l > 0) {
          const m = min(l, N - a);
          ax ? this.clear(0, a, N, m) : this.clear(a, 0, m, N);
          a = 0;
          l -= m;
        }
        this.c[ax] = to;
        blend();
        gl.enable(gl.SCISSOR_TEST);
        a = Math.round((((lo % S) + S) % S) / px);
        l = Math.round((hi - lo) / px);
        while (l > 0) {
          const m = min(l, N - a);
          ax ? gl.scissor(0, a, N, m) : gl.scissor(a, 0, m, N);
          ax
            ? this.stamp(this.at - this.n, this.n, this.c[0] - S / 2, lo, this.c[0] + S / 2, hi)
            : this.stamp(this.at - this.n, this.n, lo, this.c[1] - S / 2, hi, this.c[1] + S / 2);
          a = 0;
          l -= m;
        }
        gl.disable(gl.SCISSOR_TEST);
      }
      if (this.new_) {
        blend();
        this.stamp(this.at - this.new_, this.new_, nx - S / 2, nz - S / 2, nx + S / 2, nz + S / 2);
      }
    }
    if (this.en) {
      blend();
      this.stamp(0, this.en, nx - S / 2, nz - S / 2, nx + S / 2, nz + S / 2, this.e, 256);
    }
    this.new_ = this.en = 0;
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D, this.col.t);
    gl.generateMipmap(gl.TEXTURE_2D);
  },
  // forget it all (a new place, a new life)
  wipe() {
    this.n = this.at = this.new_ = this.en = 0;
    this.pools.length = 0;
    this.c[0] = 1e6;
  },
};
const kindWet = k => !k || k === 'drop' || k === 'pool';
const STAIN_KIND = { drop: 0, pool: 1, crack: 2, groove: 3, boot: 4, scorch: 5, drag: 6 };
// ───────────────────────── the beads ─────────────────────────
const Beads = {
  x: new Float32Array(BEADS),
  y: new Float32Array(BEADS),
  z: new Float32Array(BEADS),
  vx: new Float32Array(BEADS),
  vy: new Float32Array(BEADS),
  vz: new Float32Array(BEADS),
  r: new Float32Array(BEADS),
  t: new Float32Array(BEADS), // life left; 0 = free
  a: new Float32Array(BEADS), // age; below nought it is still part of a film, and not drawn
  k: new Uint8Array(BEADS), // substance
  l: new Int16Array(BEADS).fill(-1), // the bead it holds on to
  L: new Float32Array(BEADS), // how long that thread was when it was made
  f: new Uint8Array(BEADS), // 1 fine (vanishes instead of staining) 2 turns and rises 4 roe 8 held in place by something else 16 comes out of a film
  s: new Float32Array(BEADS), // seed
  u: new Float32Array(BEADS), // how long ago it was torn loose
};
// seconds until a thread parts by itself: a thick one takes longer
const threadLasts = (A, s, r) => A * (0.45 + 1.1 * s) * min(3, 0.12 + 2800 * r * Math.sqrt(r));
// one step for all of them. Those that reached the floor are put in `hit`; returns how many
const beadHit = new Int16Array(BEADS);
function beadMove(B, n, dt, G, D, LI, H, A) {
  let c = 0;
  const { x, y, z, vx, vy, vz, r, t, a, k, l, L, f, s, u } = B;
  for (let i = 0; i < n; i++) {
    if (t[i] <= 0) continue;
    a[i] += dt;
    u[i] += dt;
    t[i] -= dt;
    if (t[i] <= 0) {
      t[i] = 0;
      l[i] = -1;
      continue;
    }
    if (f[i] & 8) continue;
    const q = k[i];
    let g = -G[q];
    if (f[i] & 2 && a[i] > LI[q]) g = G[q] * 0.42;
    // the air stops the finest of it almost at once, and hardly touches a heavy drop
    const dr = Math.exp(-(D[q] * Math.min(6, 0.0032 / r[i]) + (f[i] & 2 ? 1.6 : 0)) * dt);
    vx[i] *= dr;
    vy[i] = vy[i] * dr + g * dt;
    vz[i] *= dr;
    const j = l[i];
    if (j >= 0) {
      if (t[j] <= 0) l[i] = -1;
      else {
        // surface tension: draws the pair together, evens out how fast they go, and thins the thread between them until it parts, each in its own time, or sooner
        // when it is stretched too far. So a stream holds together near the wound and is lumps, then drops, further on
        const old = a[i] / threadLasts(A[q], s[i], r[i]),
          dx = x[j] - x[i],
          dy = y[j] - y[i],
          dz = z[j] - z[i],
          d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6;
        if (d > H[q] + L[i] || old > 1) {
          l[i] = -1;
          u[i] = u[j] = 0;
        } else {
          const p = ((d - L[i] * (1 - 0.7 * old)) / d) * (26 + 190 * old * old) * dt,
            e = Math.min(1, 10 * dt);
          vx[i] += dx * p + (vx[j] - vx[i]) * e;
          vy[i] += dy * p + (vy[j] - vy[i]) * e;
          vz[i] += dz * p + (vz[j] - vz[i]) * e;
          if (!(f[j] & 8)) {
            vx[j] -= dx * p;
            vy[j] -= dy * p;
            vz[j] -= dz * p;
          }
        }
      }
    }
    x[i] += vx[i] * dt;
    y[i] += vy[i] * dt;
    z[i] += vz[i] * dt;
    if (y[i] < 0.6 && vy[i] < 0) beadHit[c++] = i;
  }
  return c;
}
// how large the drops are when liquid goes to pieces: a great many small ones, a few large (its logarithm is spread like any chance thing)
const dropSize = (k = 1) => clamp(0.0033 * exp((random() + random() + random() - 1.5) * 1.6) * k, 0.0009, 0.0145 * max(1, k));
// ───────────────────────── a film of it, thrown off an edge ─────────────────────────
// A net of points. Each row left the edge at its own moment and place, and flies on by itself: the root hangs back, the front runs ahead, all of it falls.
const FILMS = 10,
  FILM_R = 30, // rows along the stroke
  FILM_C = 9; // from the root of it to the front
class Film {
  constructor(i) {
    const N = FILM_R * FILM_C;
    this.i = i;
    this.x = new Float32Array(N * 3);
    this.v = new Float32Array(N * 3);
    this.t = new Float32Array(FILM_R); // how long ago the row was thrown
    this.l = new Float32Array(FILM_R); // how far along the stroke that was
    this.g = new Float32Array(FILM_R); // 1 where it runs out in a finger, 0 between two of them
    this.p = [0, 0, 0]; // where the last row was thrown
    this.q = [0, 0, 0]; // where the edge is, how fast it goes, which way is out, all of it smoothed
    this.w = [0, 0, 0];
    this.nn = [0, 1, 0];
    this.s = [0, 0, 0]; // which way it leans: to one side of the blade
    this.on = false;
  }
  start(k, s, pw, seed) {
    this.on = this.live = true;
    this.n = 0;
    this.idle = 0;
    this.k = k;
    this.sub = s;
    this.sd = seed;
    this.pw = pw;
    this.pair = -1;
    // no two leave the wound alike
    this.a = rnd(0.7, 1.3);
    this.b = rnd(0.6, 1.4);
    this.c = rnd(0.7, 1.3);
    this.w1 = rnd(12, 19); // fingers to a metre, twice over
    this.reach = 0.4; // how far it will have opened by the time it breaks
    this.life = spillLook(s).live * rnd(0.85, 1.15) * (0.85 + 0.15 * pw);
    return this;
  }
  finger(l) {
    return smooth(-0.15, 0.75, n1(l * this.w1 + this.sd * 91));
  }
  // how fast it leaves at u (0 the root, 1 the front), l metres along the stroke. A little goes with the blade, the most of it out and to the side the lip
  // turns it, faster in the fingers; and no part of it goes quite the way its neighbour does, so it billows
  leave(o, u, l, v, n, g) {
    const k = 0.6 + 0.4 * this.pw,
      q = this.sd * 53,
      e = (0.2 + 0.9 * u) * k,
      w = 1 + u * u * (g * 1.05 - 0.38),
      a = (0.1 + 0.27 * u * this.a) * k,
      b = (0.3 + 1.35 * u * this.b * w) * k,
      c = (0.25 + 3.3 * pow(u, 1.2) * this.c * w) * k,
      x = e * (n1(l * 11 + u * 2.7 + q) + 0.6 * n1(l * 7 - u * 4.9 + q * 1.7)),
      y = e * (n1(l * 9 - u * 3.1 + q * 2.3) + 0.5 * n1(l * 17 + u * 5.3 + q * 3.1)),
      z = e * (n1(l * 8 + u * 3.9 + q * 4.1) + 0.6 * n1(l * 13 - u * 4.3 + q * 0.7));
    o[0] = v[0] * a + n[0] * b + this.s[0] * c + x * 0.55;
    o[1] = v[1] * a + n[1] * b + this.s[1] * c + y * 0.55 + 0.5 * k;
    o[2] = v[2] * a + n[2] * b + this.s[2] * c + z * 0.55;
    // nothing of it goes faster than some nine metres a second, however the parts add up
    const f = 1 / Math.sqrt(1 + (o[0] * o[0] + o[1] * o[1] + o[2] * o[2]) / 81);
    o[0] *= f;
    o[1] *= f;
    o[2] *= f;
    return o;
  }
  // where the edge is now, how fast, and which way is out. Skin is rough and the edge jumps from fold to fold, so the film follows its way smoothly.
  // Gives back whether it has gone far enough for another row
  on_(p, v, n, back) {
    const P = this.q,
      W = this.w,
      N = this.nn;
    if (!this.n) {
      for (let c = 0; c < 3; c++) {
        P[c] = p[c];
        W[c] = v[c];
        N[c] = back[c] * 0.75 + n[c] * 0.25;
      }
      return true;
    }
    const slow = hypot(v[0], v[1], v[2]) < 0.6 * hypot(W[0], W[1], W[2]); // held up by the hit: what it throws is still as fast
    for (let c = 0; c < 3; c++) {
      P[c] += (p[c] - P[c]) * 0.45;
      if (!slow) W[c] += (v[c] - W[c]) * 0.25;
      N[c] += (back[c] * 0.75 + n[c] * 0.25 - N[c]) * 0.14;
    }
    return vdist(P, this.p) > 0.02;
  }
  row(t0 = 0.012) {
    const j = this.n,
      q = this.p,
      p = this.q,
      v = this.w,
      n = this.nn;
    if (j) this.l[j] = this.l[j - 1] + min(0.06, vdist(q, p));
    else this.l[0] = 0;
    vcopy(q, p);
    this.t[j] = 0;
    this.g[j] = this.finger(this.l[j]);
    for (let c = 0; c < FILM_C; c++) {
      const o = (j * FILM_C + c) * 3,
        w = this.leave(FILM_V, c / (FILM_C - 1), this.l[j], v, n, this.g[j]);
      for (let a = 0; a < 3; a++) {
        this.v[o + a] = w[a];
        this.x[o + a] = p[a] + w[a] * t0; // already a little open, so the very first moment shows it
      }
    }
    this.n++;
    this.idle = 0;
  }
  step(dt, g) {
    const N = this.n * FILM_C * 3,
      X = this.x,
      W = this.v,
      d = Math.exp(-0.9 * dt);
    for (let i = 0; i < N; i += 3) {
      W[i] *= d;
      W[i + 1] = W[i + 1] * d - g * dt;
      W[i + 2] *= d;
      X[i] += W[i] * dt;
      X[i + 1] += W[i + 1] * dt;
      X[i + 2] += W[i + 2] * dt;
    }
    let old = 1e9;
    for (let j = 0; j < this.n; j++) {
      this.t[j] += dt;
      old = min(old, this.t[j]);
    }
    if ((this.idle += dt) > 0.05) this.live = false;
    if (old > this.life * 1.7 || (!this.live && this.n < 2)) this.on = false;
  }
}
// ───────────────────────── what hangs: ink, dust, silt, light, and the finest of the blood ─────────────────────────
// A puff is a ball of noise the eye looks through in a few steps. It is thrown, the water stops it, it swells and churns, hangs, and is eaten away from its
// edges. Many of them, each with its own place in the same noise, make one cloud
const HAZES = 64;
// c: colour of it with light on it; d: how thick (per metre); drag; rise (m/s²); edge: how soft it ends
const HAZE_LOOK = {
  brine: { c: [0.13, 0.045, 0.042], d: 2, drag: 5, rise: -0.5, edge: 0.7 },
  blood: { c: [0.13, 0.0065, 0.0042], d: 3, drag: 5, rise: -0.7, edge: 0.7 },
  water: { c: [0.2, 0.25, 0.25], d: 2.4, drag: 4.5, rise: -1, edge: 0.7 },
  tar: { c: [0.02, 0.014, 0.009], d: 2.4, drag: 5, rise: -0.8, edge: 0.6 },
  oil: { c: [0.26, 0.15, 0.025], d: 2, drag: 5, rise: -0.6, edge: 0.7 },
  wax: { c: [0.36, 0.28, 0.18], d: 1.8, drag: 5, rise: -0.6, edge: 0.7 },
  silt: { c: [0.15, 0.14, 0.11], d: 6, drag: 3, rise: -0.06, edge: 0.7 },
  light: { c: [0.05, 0.3, 0.42], d: 1.6, drag: 2.2, rise: 0.35, edge: 0.9, glow: 0.42 },
  ink: { c: [0.024, 0.023, 0.032], d: 46, drag: 2.6, rise: 0.05, edge: 0.4 },
  slag: { c: [0.05, 0.042, 0.038], d: 4, drag: 2.5, rise: 0.9, edge: 0.6, glow: 0.1 },
  dust: { c: [0.23, 0.21, 0.17], d: 6.5, drag: 3.2, rise: -0.05, edge: 0.7 },
};
const VS_HAZE = `layout(location=0) in vec4 h_a;layout(location=1) in vec4 h_b;layout(location=2) in vec4 h_c;layout(location=3) in vec4 h_d;uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uR;uniform vec3 uU;uniform vec3 uFw;uniform vec3 uLens;out vec3 vW;flat out vec4 vA;flat out vec4 vB;flat out vec4 vC;flat out vec4 vD;
// a: middle, radius. b: colour, thickness. c: seed, churn, how far eaten away, glow. d: which way it is drawn out, softness
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vA=h_a;vB=h_b;vC=h_c;vD=h_d;vec3 f=h_a.xyz-uEye;float d=length(f);
 if(d<h_a.w*1.2){vW=uEye+uFw+uR*q.x*uLens.x+uU*q.y*uLens.y;gl_Position=vec4(q,0.,1.);return;} // the eye is inside it
 f/=d;vec3 r=normalize(cross(f,uU)),u=cross(r,f);vW=h_a.xyz+(r*q.x+u*q.y)*h_a.w*d/sqrt(d*d-h_a.w*h_a.w);gl_Position=uVP*vec4(vW,1.);}`;
const FS_HAZE =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `in vec3 vW;flat in vec4 vA;flat in vec4 vB;flat in vec4 vC;flat in vec4 vD;out vec4 o;uniform sampler2D uZ;uniform sampler3D uNz;uniform vec2 uNF;uniform vec2 uRes;uniform vec3 uFw;uniform vec2 uHz; // how much of the light is taken as white, steps
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 nt(vec3 c){return mix(c,dot(c,vec3(.30,.50,.20))*vec3(1.18,.98,.92),uHz.x);}
// how much of it there is at u (the middle is 0, the edge 1 from it): round heads on round heads, as a cloud has, turned over slowly
float den(vec3 u,bool fine){float l=dot(vD.xyz,vD.xyz);vec3 al=vD.xyz*(dot(u,vD.xyz)/max(l,1e-4)),v=u+(u-al)*1.4*l;float e=1.-dot(v,v);if(e<=0.)return 0.;vec3 q=(u-al*.7*l)*(.34+.34*l)+vec3(vC.x*7.3,vC.x*3.1,vC.x*5.7);
 q+=(texture(uNz,q*.55+vec3(0.,-vC.y*.05,vC.y*.02)).gba-.5)*.42;float b=texture(uNz,q+vec3(0.,-vC.y*.03,0.)).r;if(fine){vec4 f=texture(uNz,q*2.9+vC.y*.03);b=b*.60+f.r*.28+texture(uNz,q*7.3+f.gba*.35).r*.14;}else b=b*.60+.21;
 return smoothstep(0.,vD.w,e*(1.2-.5*vC.z)-(.47-b)*2.3-.46-vC.z*.5);}
void main(){vec3 D=normalize(vW-uEye),oc=uEye-vA.xyz;float b=dot(oc,D),h=b*b-dot(oc,oc)+vA.w*vA.w;if(h<=0.)discard;h=sqrt(h);float t0=max(-b-h,.10),t1=min(-b+h,lz(texture(uZ,gl_FragCoord.xy/uRes).r)/max(dot(D,uFw),.05));if(t1<=t0)discard;
 float N=uHz.y,dt=(t1-t0)/N,t=t0+dt*(.3+.4*ign(gl_FragCoord.xy)),T=1.;vec3 S=vec3(0.),P=uEye+D*(t0+t1)*.5;
 float sh=visAt(P);vec3 L0=nt(uLC*cookieSoft(P)*sh)*(.16+.30*pow(clamp(dot(D,uL)*.5+.5,0.,1.),3.)),up=nt(uAmbU)*(.5+.5*sh),dn=nt(uAmbD)*(.5+.5*sh),pl=vec3(0.);
 for(int i=0;i<uPN&&i<4;i++){vec3 lv=uPL[i].xyz-P;float d2=dot(lv,lv),r=uPL[i].w;if(d2>r*r)continue;float w=clamp(1.-pow(d2/(r*r),2.),0.,1.);pl+=nt(uPC[i].rgb)*w*w/(d2+.25)*.22;}
 float k=vB.w*vA.w;
 for(int i=0;i<12;i++){if(float(i)>=N||T<.02)break;vec3 u=(uEye+D*t-vA.xyz)/vA.w;float d=den(u,true);if(d>.004){
   float s=den(u+uL*.34,false),a=1.-exp(-d*vB.w*dt);vec3 l=L0*exp(-s*k*.55)*2.2+mix(dn,up,u.y*.5+.5)*(1.-.55*min(1.,s*k*.15))+pl*(1.-.4*min(1.,s*k*.1));
   S+=T*a*(vB.rgb*l+vB.rgb*vC.w*(.35+1.6*d*d));T*=1.-a;}t+=dt;}
 float al=1.-T,ds=length(P-uEye),fg=exp(-pow(ds*uFogD*.45,1.2));if(al<.003)discard;o=vec4(S,al)*fg;}`;
const Haze = {
  n: 0,
  cap: HAZES,
  a: new Float32Array(HAZES * 16), // what is drawn: see VS_HAZE
  x: new Float32Array(HAZES * 6), // place, speed
  r: new Float32Array(HAZES * 6), // radius at first and at last, age, life, thickness, how fast it turns over
  k: new Uint8Array(HAZES),
  g: new Uint8Array(HAZES), // 1: it is blood, and goes when no blood is wanted
  o: new Int16Array(HAZES),
  init() {
    this.cap = [22, 40, HAZES][R.q];
    this.n = 0;
    this.b = new Float32Array(HAZES * 16);
    this.far = new Float32Array(HAZES);
    // noise that fits together on all sides. r: round heads, small ones on large ones; gba: soft, for turning it over
    const N = 32,
      D = new Uint8Array(N * N * N * 4),
      hash = (x, y, z, q) => {
        let n = Math.imul(x + 1, 0x1f35 + q * 2) ^ Math.imul(y + 7, 0x3a91) ^ Math.imul(z + 13, 0x51d7) ^ Math.imul(q + 3, 0x2c1b3c6d);
        n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d);
        n = Math.imul(n ^ (n >>> 12), 0x297a2d39);
        return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
      },
      cells = C => {
        const f = new Float32Array(C * C * C * 3);
        for (let i = 0, z = 0; z < C; z++) for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) for (let c = 0; c < 3; c++) f[i++] = hash(x, y, z, C + c * 5);
        return f;
      },
      head = (F, C, x, y, z) => {
        // how near the nearest of a few scattered points is
        const u = (x / N) * C,
          v = (y / N) * C,
          w = (z / N) * C,
          X = floor(u),
          Y = floor(v),
          Z = floor(w);
        let m = 9;
        for (let c = -1; c < 2; c++)
          for (let b = -1; b < 2; b++)
            for (let a = -1; a < 2; a++) {
              const i = (((Z + c + C) % C) * C * C + ((Y + b + C) % C) * C + ((X + a + C) % C)) * 3,
                dx = X + a + F[i] - u,
                dy = Y + b + F[i + 1] - v,
                dz = Z + c + F[i + 2] - w,
                d = dx * dx + dy * dy + dz * dz;
              if (d < m) m = d;
            }
        return 1 - Math.sqrt(m);
      },
      soft = (C, x, y, z, q) => {
        const u = (x / N) * C,
          v = (y / N) * C,
          w = (z / N) * C,
          X = floor(u),
          Y = floor(v),
          Z = floor(w),
          s = t => t * t * (3 - 2 * t),
          a = s(u - X),
          b = s(v - Y),
          c = s(w - Z),
          h = (i, j, k) => hash((X + i) % C, (Y + j) % C, (Z + k) % C, q);
        return lerp(lerp(lerp(h(0, 0, 0), h(1, 0, 0), a), lerp(h(0, 1, 0), h(1, 1, 0), a), b), lerp(lerp(h(0, 0, 1), h(1, 0, 1), a), lerp(h(0, 1, 1), h(1, 1, 1), a), b), c);
      },
      F3 = cells(3),
      F7 = cells(7);
    for (let i = 0, z = 0; z < N; z++)
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          D[i++] = 255 * sat(head(F3, 3, x, y, z) * 0.72 + head(F7, 7, x, y, z) * 0.34 + 0.02);
          for (let c = 0; c < 3; c++) D[i++] = 255 * (soft(4, x, y, z, 11 + c) * 0.65 + soft(9, x, y, z, 17 + c) * 0.35);
        }
    this.nz = texture({ w: N, h: N, d: N, target: gl.TEXTURE_3D, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: D, wrap: gl.REPEAT });
    this.vb = gl.createBuffer();
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.b.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    R.P.haze = new Program('haze', VS_HAZE, FS_HAZE);
  },
  // one puff: thrown at v from p, r0 wide at first and r1 at last. k: number of the substance; thick: against what is usual; long: how much it is drawn out
  add(k, p, vx, vy, vz, r0, r1, life, thick = 1, long = 0, gore = 1) {
    if (!this.nz) return;
    let i = this.n;
    if (i >= this.cap) {
      // the one nearest its end makes room
      let m = 9;
      for (let j = 0; j < this.n; j++) {
        const u = 1 - this.r[j * 6 + 2] / this.r[j * 6 + 3];
        if (u < m) {
          m = u;
          i = j;
        }
      }
    } else this.n++;
    const s = Spill.kinds[k],
      L = HAZE_LOOK[s.is] || HAZE_LOOK.brine,
      A = this.a,
      o = i * 16,
      q = i * 6,
      v = hypot(vx, vy, vz) || 1,
      own = SPILLS[s.is] || s;
    this.x[q] = p[0];
    this.x[q + 1] = p[1];
    this.x[q + 2] = p[2];
    this.x[q + 3] = vx;
    this.x[q + 4] = vy;
    this.x[q + 5] = vz;
    this.r[q] = r0;
    this.r[q + 1] = r1;
    this.r[q + 2] = 0;
    this.r[q + 3] = life;
    this.r[q + 4] = L.d * thick;
    this.r[q + 5] = rnd(0.7, 1.4);
    this.k[i] = k;
    this.g[i] = gore;
    A[o + 12] = vx;
    A[o + 13] = vy;
    A[o + 14] = vz;
    for (let c = 0; c < 3; c++) {
      A[o + 4 + c] = own === s || own.col === s.col ? L.c[c] : min(1, (L.c[c] * s.col[c]) / max(own.col[c], 1e-3)); // some creatures bend what they bleed
      A[o + 12 + c] *= Math.sqrt(long) / v;
    }
    A[o + 8] = random();
    A[o + 11] = (L.glow || 0) * (s.glow || 0);
    A[o + 15] = L.edge;
  },
  step(dt) {
    const X = this.x,
      Q = this.r,
      A = this.a,
      gone = Wounds.level === 'none';
    for (let i = this.n - 1; i >= 0; i--) {
      const q = i * 6,
        o = i * 16,
        L = HAZE_LOOK[Spill.kinds[this.k[i]].is] || HAZE_LOOK.brine,
        t = (Q[q + 2] += dt),
        u = t / Q[q + 3];
      if (u >= 1 || (gone && this.g[i])) {
        // the last one takes its place
        const l = --this.n;
        if (l !== i) {
          X.copyWithin(q, l * 6, l * 6 + 6);
          Q.copyWithin(q, l * 6, l * 6 + 6);
          A.copyWithin(o, l * 16, l * 16 + 16);
          this.k[i] = this.k[l];
          this.g[i] = this.g[l];
        }
        continue;
      }
      const d = Math.exp(-L.drag * dt);
      X[q + 3] *= d;
      X[q + 4] = X[q + 4] * d + L.rise * dt;
      X[q + 5] *= d;
      for (let c = 0; c < 3; c++) A[o + c] = X[q + c] += X[q + 3 + c] * dt;
      // it swells fast and then slowly; what there is of it stays the same, so it thins
      const R1 = Q[q + 1],
        r = R1 - (R1 - Q[q]) * Math.exp((-3.4 * t) / Math.sqrt(Q[q + 3]));
      A[o + 1] = max(A[o + 1], 0.05);
      A[o + 3] = r;
      A[o + 7] = Q[q + 4] * min(1, t * 24) * pow(min(1, Q[q] / r + 0.25), 0.8) * min(1, (1 - u) * 3);
      A[o + 9] = t * Q[q + 5] * 1.6 + A[o + 8] * 40;
      A[o + 10] = u * u * 0.9;
    }
  },
  draw(c) {
    const n = this.n;
    if (!n) return;
    // the farthest first
    const O = this.o,
      A = this.a,
      B = this.b,
      far = this.far,
      f = c.fwd;
    for (let i = 0; i < n; i++) {
      const o = i * 16,
        z = (A[o] - c.pos[0]) * f[0] + (A[o + 1] - c.pos[1]) * f[1] + (A[o + 2] - c.pos[2]) * f[2];
      let j = i;
      while (j > 0 && far[O[j - 1]] < z) {
        O[j] = O[j - 1];
        j--;
      }
      O[j] = i;
      far[i] = z;
    }
    let m = 0;
    for (let j = 0; j < n; j++) {
      const o = O[j] * 16;
      if (far[O[j]] < -A[o + 3]) continue;
      for (let c = 0; c < 16; c++) B[m * 16 + c] = A[o + c];
      m++;
    }
    if (!m) return;
    const p = R.P.haze.use();
    R.lit(p, c.pos);
    p.set('uVP', c.VP)
      .set('uR', c.right)
      .set('uU', c.up)
      .set('uFw', c.fwd)
      .set('uLens', 1 / c.P[0], 1 / c.P[5], 0)
      .set('uZ', R.main.d)
      .set('uNF', c.near, c.far)
      .set('uRes', R.comp.w, R.comp.h)
      .set('uNz', this.nz)
      .set('uHz', 0.6, [4, 6, 9][R.q]);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, B, 0, m * 16);
    gl.bindVertexArray(this.vao);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m);
  },
};
const FILM_V = [0, 0, 0],
  FILM_D = [0, 0, 0];
const Spill = {
  n: 0, // highest bead in use + 1
  cap: 320,
  next: 0,
  live: 0,
  mine: [], // bent substances (creatures may change one) get numbers of their own
  G: new Float32Array(64),
  D: new Float32Array(64),
  LI: new Float32Array(64),
  H: new Float32Array(64),
  A: new Float32Array(64),
  pours: [],
  taps: Array.from({ length: 16 }, () => ({ p: [0, 0, 0], was: [0, 0, 0], d: [0, 0, 0], go: [0, 0, 0], u: [0, 0, 0, 0], full: [1, 1, 1, 1], side: [0, 0, 0, 0], late: [0, 0, 0, 0], last: [-1, -1, -1, -1] })), // what a pour is kept in
  ties: [], // threads held at both ends
  solids: [],
  films: Array.from({ length: FILMS }, (_, i) => new Film(i)),
  sheets: [], // the films in use
  seen: new Uint16Array(64),
  box: [0, 0, 0, 0],
  q: 1,
  init() {
    this.kinds = SPILL_ID.map(k => SPILLS[k]);
    this.kinds.forEach((k, i) => this.rule(i, k));
    this.cap = [280, 520, BEADS][R.q];
    this.buf = new Float32Array(SPILL_DRAW * 16);
    this.to = new Int16Array(BEADS);
    const net = (n, count) => {
      const vb = gl.createBuffer(),
        vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, n * 64, gl.DYNAMIC_DRAW);
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16);
        if (count) gl.vertexAttribDivisor(i, 1);
      }
      return [vb, vao];
    };
    [this.vb, this.vao] = net(SPILL_DRAW, true);
    [this.fb, this.fao] = net(FILMS * FILM_R * FILM_C, false);
    const ix = new Uint16Array(FILMS * (FILM_R - 1) * (FILM_C - 1) * 6);
    for (let f = 0, o = 0; f < FILMS; f++)
      for (let j = 0; j < FILM_R - 1; j++)
        for (let c = 0; c < FILM_C - 1; c++) {
          const a = (f * FILM_R + j) * FILM_C + c,
            b = a + FILM_C;
          ix.set([a, b, a + 1, a + 1, b, b + 1], o);
          o += 6;
        }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    this.mesh = new Float32Array(FILM_R * FILM_C * 16);
    const P = R.P;
    P.cells = new Program('cells', FSV, FS_CELLS);
    P.film = new Program('film', VS_FILM, FS_FILM);
    P.fluid = new Program('fluid', FSV, FS_FLUID);
    Haze.init();
  },
  rule(i, k) {
    this.G[i] = k.g;
    this.D[i] = k.dust ? 2.6 : k.cloud ? 2.4 : 0.35;
    this.LI[i] = k.lift === undefined ? 1e9 : k.lift;
    this.H[i] = k.hold;
    this.A[i] = 0.02 + k.hold;
  },
  id(b) {
    const s = spillOf(b);
    if (this.kinds[s.no] === s) return s.no;
    let i = this.kinds.indexOf(s);
    if (i < 0) {
      if (this.kinds.length > 60) return this.id(s.is);
      i = this.kinds.push(s) - 1;
      this.rule(i, s);
    }
    s.no = i;
    return i;
  },
  bead(k, x, y, z, vx, vy, vz, r, life, fl = 0) {
    const B = Beads,
      cap = this.cap;
    let i = -1;
    for (let j = 0; j < cap; j++) {
      const q = (this.next + j) % cap;
      if (B.t[q] <= 0) {
        i = q;
        break;
      }
    }
    if (i < 0) return -1;
    this.next = (i + 1) % cap;
    B.x[i] = x;
    B.y[i] = y;
    B.z[i] = z;
    B.vx[i] = vx;
    B.vy[i] = vy;
    B.vz[i] = vz;
    B.r[i] = r;
    B.t[i] = life;
    B.a[i] = 0;
    B.k[i] = k;
    B.l[i] = -1;
    B.f[i] = fl;
    B.u[i] = 0;
    B.s[i] = random();
    if (i >= this.n) this.n = i + 1;
    return i;
  },
  // walls near a place where something is spilling
  walls(p) {
    if (this.wp && dist2(this.wp, p) < 1.5 && G.time - this.wt < 4) return;
    this.wp = p.slice();
    this.wt = G.time;
    const S = World.solids;
    this.solids.length = 0;
    for (const s of S) if (hypot(s[0] - p[0], s[1] - p[2]) < s[2] + 3.5 && this.solids.length < 8) this.solids.push(s);
  },
  film() {
    // one that is free, or the one that has least left to show
    let f = null;
    for (const q of this.films) if (!q.on) f = f || q;
    if (!f) {
      f = this.sheets[0];
      this.sheets.shift();
    }
    this.sheets.push(f);
    return f;
  },
  // the edge has gone a little further through it: another row of the film it throws up, and the drops that fly with it.
  // n: the way the skin faces, back: along the blade towards the hand, pl: across the plane it moves in. Give back what the last call returned, -1 to begin
  cast(prev, k, p, v, n, back, pl, pw) {
    const s = this.kinds[k],
      full = Wounds.level === 'full',
      less = Wounds.level === 'less';
    if (!full && !less) return -1;
    this.walls(p);
    this.castT = G.time;
    let f = prev >= 0 ? this.films[prev] : null;
    if (f && (!f.on || !f.live || f.k !== k || f.n >= FILM_R)) f = null;
    if (!f) {
      if (!full || !s.hold || s.dust) return this.flying(null, k, p, v, back, pw, less ? 0.2 : 0.6);
      const up = pl[1] < -0.15 || (abs(pl[1]) <= 0.15 && random() < 0.5) ? -1 : 1;
      f = this.film().start(k, s, pw, random());
      for (let c = 0; c < 3; c++) f.s[c] = pl[c] * up;
      // a heavy stroke parts it to both sides of the blade, as a bow parts the sea
      const g = this.film().start(k, s, pw * rnd(0.45, 0.85), random());
      for (let c = 0; c < 3; c++) g.s[c] = -f.s[c];
      if (g !== f) f.pair = g.i;
      // the first bite: a small crown at the very place, so there is something to see while the hit holds time still
      const q = FILM_D,
        h = hypot(v[0], v[1], v[2]) || 1;
      for (let c = 0; c < 3; c++) q[c] = back[c] * 0.9 + (v[c] / h) * 0.55 + f.s[c] * 0.35;
      this.crown(p, vnorm(q), k, 0.62 * pw, 2.6 * (0.6 + 0.4 * pw), 0.03);
      for (let c = 0; c < 3; c++) q[c] = 0;
      this.flying(null, k, p, v, back, pw, 1.2);
    }
    const g = f.pair >= 0 ? this.films[f.pair] : null;
    if (f.on_(p, v, n, back)) {
      f.row();
      this.flying(f, k, f.q, f.w, f.nn, pw, 1);
    }
    if (g && g.on && g.live && g.k === k && g.n < FILM_R && g.on_(p, v, n, back)) {
      g.row();
      if (random() < 0.5) this.flying(g, k, g.q, g.w, g.nn, pw * 0.7, 0.8);
    }
    return f.i;
  },
  // the drops of one row. Those inside the film come out as it breaks, those ahead of it are there at once
  flying(f, k, p, v, n, pw, am) {
    const s = this.kinds[k],
      B = Beads,
      m = round(rnd(3, 8) * this.q * am * (0.6 + 0.4 * pw)),
      w = FILM_V,
      th = s.thick || 1;
    f = f || this.loose || (this.loose = new Film(-1).start(k, s, 1, 0.5));
    if (f === this.loose) for (let c = 0; c < 3; c++) f.s[c] = c === 1 ? 1 : 0;
    const l = f.n ? f.l[f.n - 1] : random() * 9;
    for (let i = 0; i < m; i++) {
      const u = 0.18 + 1.04 * pow(random(), 0.7),
        r = dropSize(th),
        fine = r < 0.0017,
        l_ = l + rnd(-0.02, 0.02);
      f.leave(w, u, l_, v, n, f.finger(l_));
      const j = 0.14 * hypot(w[0], w[1], w[2]);
      const b = this.bead(k, p[0] + w[0] * 0.012, p[1] + w[1] * 0.012, p[2] + w[2] * 0.012, w[0] + rnd(-j, j), w[1] + rnd(-j, j), w[2] + rnd(-j, j), r, rnd(1.3, 2.6), (fine ? 1 : 0) | (s.lift !== undefined && (s.all || fine) ? 2 : 0));
      if (b < 0) return f.i;
      if (u < 0.95 && f !== this.loose) {
        B.a[b] = -f.life * rnd(0.25, 0.75) * (1.25 - 0.5 * u);
        B.f[b] |= 16;
      }
    }
    // a finger runs out into a thread, and the thread into drops
    if (s.hold && f !== this.loose && R.q && f.g[f.n - 1] > 0.75 && random() < 0.55) {
      const c = 3 + ((random() * 3) | 0),
        r = rnd(0.0026, 0.005) * th;
      let last = -1;
      for (let i = 0; i < c; i++) {
        f.leave(w, 0.84 + (0.3 * i) / (c - 1), l, v, n, 1);
        const b = this.bead(k, p[0] + w[0] * 0.012, p[1] + w[1] * 0.012, p[2] + w[2] * 0.012, w[0], w[1], w[2], r * (i === c - 1 ? 1.5 : rnd(0.6, 1)), rnd(1.4, 2.4));
        if (b < 0) break;
        if (last >= 0) {
          B.l[b] = last;
          B.L[b] = 0.03;
        }
        last = b;
      }
    }
    if (s.roe && random() < 0.10 * am) this.eggs(k, p, vnorm(w), vlen(w), 1);
    return f.i;
  },
  // a throw of drops. o: {blood, amount 1 = a light blow, speed, wide 0..1}
  burst(p, dir, o = {}) {
    if (Wounds.level === 'none') return this.none(p, dir, o);
    const s = spillOf(o.blood),
      k = this.id(o.blood),
      am = (o.amount === undefined ? 1 : o.amount) * this.q * (Wounds.level === 'less' ? 0.35 : 1),
      sp = o.speed || 3,
      w = o.wide === undefined ? 0.45 : o.wide,
      th = s.thick || 1;
    this.walls(p);
    // the first of it is a ragged crown of film, gone in a blink
    if (s.hold && !s.dust && am > 0.45 && R.q && Wounds.level === 'full') this.crown(p, dir, k, min(1.3, 0.5 + 0.35 * am), sp * rnd(0.8, 1), 0.01).life *= 0.7;
    // short thick gouts, no two alike, that pull themselves together into heavy drops
    const J = s.hold ? max(1, round(am * rnd(1.4, 2.6))) : 0;
    for (let j = 0; j < J; j++) {
      const m = 2 + ((random() * 4) | 0),
        v = sp * rnd(0.45, 1.1),
        d = FILM_D,
        r = (0.0042 + 0.0058 * pow(random(), 1.6)) * th;
      for (let c = 0; c < 3; c++) d[c] = (dir[c] + rnd(-w, w) * 0.9 + (c === 1 ? 0.12 : 0)) * v;
      let last = -1;
      for (let i = 0; i < m; i++) {
        const u = 0.75 + (0.4 * i) / m,
          e = 0.13 * v,
          k_ = this.bead(k, p[0] + d[0] * u * 0.008, p[1] + d[1] * u * 0.008, p[2] + d[2] * u * 0.008, d[0] * u + rnd(-e, e), d[1] * u + rnd(-e, e), d[2] * u + rnd(-e, e), r * rnd(0.55, 1.2), rnd(1.4, 2.6));
        if (k_ < 0) break;
        if (last >= 0) {
          Beads.l[k_] = last;
          Beads.L[k_] = 0.012;
        }
        last = k_;
      }
    }
    // and drops of every size: the small ones leave fastest, and the air stops them first
    const n = round((J ? 20 : 18) * am);
    for (let i = 0; i < n; i++) {
      const r = dropSize(th),
        fine = r < 0.0015,
        v = sp * (0.25 + 0.85 * random()) * (fine ? 1.35 : 1);
      this.bead(
        k,
        p[0] + rnd(-0.02, 0.02),
        p[1] + rnd(-0.02, 0.02),
        p[2] + rnd(-0.02, 0.02),
        dir[0] * v + rnd(-w, w) * sp * 0.7,
        dir[1] * v + rnd(-w, w) * sp * 0.7 + rnd(0, 0.9),
        dir[2] * v + rnd(-w, w) * sp * 0.7,
        r,
        rnd(1.2, 2.6),
        (fine ? 1 : 0) | (s.lift !== undefined && (s.all || fine) ? 2 : 0),
      );
    }
    if (s.roe && random() < am) this.eggs(k, p, dir, sp, 1 + round(rnd(0, 3 * am)));
    if (s.dust || s.cloud || s.is === 'light') this.puff(p, dir, s, am);
  },
  eggs(k, p, dir, sp, n) {
    for (let i = 0; i < n; i++) this.bead(k, p[0], p[1], p[2], dir[0] * sp * rnd(0.3, 0.9) + rnd(-0.8, 0.8), dir[1] * sp * 0.5 + rnd(0.4, 1.8), dir[2] * sp * rnd(0.3, 0.9) + rnd(-0.8, 0.8), rnd(0.0055, 0.0082), rnd(4, 7), 4);
  },
  // a cloud that hangs: ink from a cuttlefish, silt out of a burst sack. It shoots out along dir, billows, hangs and thins over `time` seconds, and hides what is
  // behind it. size 1: about a metre and a half across. It is no blood, so it comes at every level of gore
  cloud(p, dir, blood = 'ink', size = 1, time = 6) {
    const s = spillOf(blood),
      k = this.id(blood),
      n = round([7, 12, 20][R.q] * clamp(size, 0.4, 1.6)),
      v = 3.4 * sqrt(size),
      w = 0.42;
    for (let i = 0; i < n; i++) {
      // the first of it gets furthest; what follows piles up behind
      const u = (i + random()) / n,
        a = v * (0.15 + 0.95 * u) * rnd(0.85, 1.15),
        e = w * a * (0.7 + 0.5 * (1 - u));
      Haze.add(k, p, dir[0] * a + rnd(-e, e), dir[1] * a + rnd(-e, e) * 0.8, dir[2] * a + rnd(-e, e), 0.07 * size, rnd(0.34, 0.56) * size * (1.15 - 0.35 * u), time * rnd(0.6, 1) * (1.1 - 0.3 * u), 1, 0, 0);
    }
    return s;
  },
  puff(p, dir, s, am) {
    // things that hang in the air: ink, dust, light
    const n = max(2, round((s.cloud ? 5 : 6) * am * [0.5, 0.75, 1][R.q])),
      k = this.id(s),
      v = s.cloud ? 1.9 : s.dust ? 1.7 : 1;
    for (let i = 0; i < n; i++) {
      const u = random(),
        a = v * (0.2 + 1.1 * u),
        e = 0.4 * a;
      // the fast ones are small and torn, the slow ones large
      Haze.add(k, p, dir[0] * a + rnd(-e, e), dir[1] * a + rnd(-e * 0.4, e), dir[2] * a + rnd(-e, e), rnd(0.03, 0.06), rnd(0.8, 1.2) * (0.4 - 0.2 * u) * (0.7 + 0.3 * min(2, am)), rnd(0.8, 1.9) * (s.cloud ? 2 : 1), rnd(0.6, 1.2), 0.2 + 0.5 * u);
    }
  },
  // a film with no stroke behind it: thrown out of one place, like the crown round a stone dropped in water, but only on the side d points to
  sheet(p, d, blood, k = 1) {
    if (Wounds.level !== 'full') return;
    const s = spillOf(blood);
    if (!s.hold || s.dust) return;
    this.mist(p, d, s, k);
    if (G.time - (this.castT || -9) < 0.12 || (R.q === 0 && k < 1.2)) return; // the edge itself has thrown one
    this.crown(p, d, this.id(blood), k, (2.1 + 1.3 * k) * rnd(0.85, 1.15), 0.012);
  },
  crown(p, d, k, pw, v, t0) {
    const f = this.film().start(k, this.kinds[k], pw, random()),
      a = vnorm(vcross(d, abs(d[1]) < 0.8 ? UPWARD : [1, 0, 0])),
      b = vcross(a, d),
      m = 11,
      n = f.nn,
      ro = rnd(-0.6, 0.6),
      wd = rnd(1, 1.5);
    for (let c = 0; c < 3; c++) {
      f.s[c] = b[c];
      f.w[c] = 0;
    }
    for (let j = 0; j < m; j++) {
      const u = ((j / (m - 1)) * 2 - 1) * wd;
      for (let c = 0; c < 3; c++) {
        n[c] = (d[c] * cos(u) + (a[c] * cos(ro) + b[c] * sin(ro)) * sin(u)) * v * 0.5;
        f.q[c] = p[c] + n[c] * 0.014;
      }
      f.row(t0);
      f.l[j] = j * 0.045;
    }
    f.live = false;
    return f;
  },
  // the finest of it hangs for a moment as a haze
  mist(p, d, s, k = 1) {
    if (Wounds.level === 'none') return;
    const n = R.q === 0 ? 1 : k > 1.1 ? 4 : 3,
      q = this.id(s),
      o = FILM_D;
    for (let i = 0; i < n; i++) {
      // drawn out the way it was thrown, the first of it furthest
      const u = (i + random()) / n,
        a = (1.4 + 2.8 * u) * (0.6 + 0.4 * k),
        e = 0.16 * a;
      for (let c = 0; c < 3; c++) o[c] = p[c] + d[c] * (0.03 + 0.05 * u);
      Haze.add(q, o, d[0] * a + rnd(-e, e), d[1] * a + rnd(-e, e), d[2] * a + rnd(-e, e), 0.06, rnd(0.26, 0.46) * (0.7 + 0.3 * k), rnd(0.4, 0.9), rnd(0.6, 1.2), 0.8);
    }
  },
  stepSheets(dt) {
    for (let i = this.sheets.length - 1; i >= 0; i--) {
      const f = this.sheets[i];
      f.step(dt, f.sub.g);
      if (!f.on) this.sheets.splice(i, 1);
    }
  },
  // a rope of liquid: beads one after another, holding on. Call each frame with the last bead returned
  rope(prev, k, p, v, r, life = 2) {
    const j = 0.03 * hypot(v[0], v[1], v[2]),
      i = this.bead(k, p[0], p[1], p[2], v[0] + rnd(-j, j), v[1] + rnd(-j, j), v[2] + rnd(-j, j), r * rnd(0.75, 1.15), life, 0);
    if (i >= 0 && prev >= 0 && Beads.t[prev] > 0) {
      Beads.l[i] = prev;
      const B = Beads;
      B.L[i] = min(0.05, hypot(B.x[i] - B.x[prev], B.y[i] - B.y[prev], B.z[i] - B.z[prev]) * 0.6);
    }
    return i;
  },
  // let it run from a moving point for a while. follow(out, dir) gives the point now, and may turn the way it goes; false: it is over. pulse: driven by a heart
  pour(p, o = {}) {
    const q = this.tap(o.blood, o.rate || 1, o.time || 3, o.speed || 0.4, !!o.pulse);
    if (!q) return null;
    q.f = o.follow || null;
    vcopy(q.p, p);
    vcopy(q.was, p);
    if (o.dir) vcopy(q.d, o.dir);
    return q;
  },
  tap(blood, rate, time, speed, pulse) {
    if (Wounds.level === 'none' || this.pours.length > 15) return null;
    let q = null;
    for (const x of this.taps) if (!this.pours.includes(x)) q = x;
    if (!q) return null;
    this.pours.push(q);
    q.k = this.id(blood);
    q.s = this.kinds[q.k];
    q.rate = rate * (Wounds.level === 'less' ? 0.3 : 1);
    q.time = time;
    q.sp = speed;
    q.pulse = pulse;
    q.w = q.f = null;
    q.t = q.due = q.turn = 0;
    q.lanes = 1;
    q.gush = 0;
    q.ph = rnd(0.02, 0.12);
    q.sd = random() * 60;
    q.last.fill(-1);
    q.u.fill(0);
    q.full.fill(1);
    q.side.fill(0);
    q.late.fill(0);
    q.d[0] = q.d[1] = q.d[2] = q.go[0] = q.go[1] = q.go[2] = 0;
    return q;
  },
  // what follows when the edge has left, as much and for as long as what it opened. w.reach, if anybody has worked it out, says what that was: {artery, organ, bone…}
  bleed(w, s, pw) {
    const r = w.reach,
      stab = w.kind === 'stab',
      D = w.D,
      run = s.run;
    if (w.kind === 'crush' || !run) return;
    const art = r ? r.artery : D > (stab ? 0.07 : 0.034) && w.seed > 0.62;
    let q;
    if (art) {
      // a heart drives it: it leaps with every beat, further than the last one at first, then less and less
      if ((q = this.tap(s, 1.9 * min(1.4, pw), 4.6 + 2 * w.seed, 2.7 + 0.5 * pw, true))) this.from(q, w, 1);
    }
    if (stab) {
      // the blade was the stopper
      if ((q = this.tap(s, 2.4 * run, 0.24 + D * 2.2, 1.5 + D * 9, false))) {
        q.gush = 1;
        this.from(q, w, R.q ? 2 : 1);
      }
      if ((q = this.tap(s, 0.5 * run, 1.6 + D * 10, 0.32, false))) this.from(q, w, 1);
    } else if (D > 0.012) {
      // all along the cut it wells over the lower lip
      if ((q = this.tap(s, min(1.7, D * 42) * run, 0.22 + D * 7, 0.55 + D * 14, false))) {
        q.gush = 1;
        this.from(q, w, R.q ? min(4, 1 + round(w.L * 26)) : 2);
      }
      if (!art && (q = this.tap(s, min(0.55, D * 12) * run, 0.9 + D * 26, 0.16, false))) this.from(q, w, 2);
    } else if ((q = this.tap(s, 0.10 * run, 1.5, 0.05, false))) this.from(q, w, 2); // a scratch: a bead or two gather, and fall
  },
  from(q, w, lanes) {
    q.w = w;
    q.lanes = lanes;
    const most = (random() * lanes) | 0;
    for (let i = 0; i < lanes; i++) {
      q.u[i] = lanes === 1 ? rnd(-0.2, 0.2) : ((i + rnd(0.1, 0.9)) / lanes) * 1.7 - 0.85;
      // one place gives the most of it, the others some, each its own way and in its own time
      if (lanes > 1) {
        q.full[i] = i === most ? 1 : rnd(0.12, 0.6);
        q.side[i] = rnd(-0.55, 0.55) + q.u[i] * 0.3;
        q.late[i] = i === most ? 0 : random() * 0.35 * q.time;
      }
    }
    if (this.mouth(q, 0)) vcopy(q.was, q.p);
  },
  // where lane i of it comes out just now, and which way that place faces
  mouth(q, i) {
    const w = q.w,
      h = w && w.h;
    if (!w) return !q.f || q.f(q.p, q.d) !== false;
    if (!w.on || !h || h.line < 0) return false;
    const a = FILM_D,
      l = w.L * q.u[i],
      g = w.kind === 'stab' ? 0 : w.W * 0.7;
    for (let c = 0; c < 3; c++) a[c] = w.c[c] + w.t[c] * l + w.g[c] * g;
    h.toWorld(w.bone, a, q.p);
    for (let c = 0; c < 3; c++) a[c] = w.nn[c] + w.t[c] * q.side[i];
    h.turnWorld(w.bone, a, q.d);
    q.d[1] += q.pulse ? 0.3 : 0.1;
    return true;
  },
  // threads from a to b (functions that give the point now): they sag, thin and part when pulled too far
  tie(a, b, blood, r = 0.003, reach = 0.6) {
    if (Wounds.level !== 'full' || this.ties.length > 7) return;
    const k = this.id(blood),
      s = spillOf(blood),
      M = 7,
      i = [],
      A = a([0, 0, 0]),
      B = b([0, 0, 0]);
    if (!s.hold || vdist(A, B) > reach * 0.7) return;
    for (let j = 0; j < M; j++) {
      const u = j / (M - 1),
        q = this.bead(k, lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u), 0, 0, 0, r * (j === 0 || j === M - 1 ? 2.2 : 1), 3, 8);
      if (q < 0) {
        for (const x of i) Beads.t[x] = 0;
        return;
      }
      i.push(q);
      if (j) {
        Beads.l[q] = i[j - 1];
        Beads.L[q] = 0.02;
      }
    }
    this.ties.push({ a, b, i, r, t: 0, reach: reach * (0.6 + 0.8 * random()) * min(2, 0.5 + s.hold * 3), k, o: i.map(x => [Beads.x[x], Beads.y[x], Beads.z[x]]) });
  },
  // nobody bleeds: a blow lets out light and silt
  none(p, dir, o) {
    FX.embers(p, round(7 * (o.amount || 1)), 1.6, [0.35, 1.1, 1.15]);
    FX.dust(p, 2, 0.25, [0.1, 0.105, 0.09]);
  },
  step(dt) {
    if (!this.kinds || dt <= 0) return;
    // a hit all but stops the clock. The liquid is let run on, slowly: it is the one thing that moves
    this.dt = dt = G.stop > 0 && G.tock.raw < 0.06 ? max(dt, G.tock.raw * 0.22) : dt;
    Haze.n && Haze.step(dt);
    this.sheets.length && this.stepSheets(dt);
    this.ties.length && this.stepTies(dt);
    this.pours.length && this.stepPours(dt);
    if (!this.n) return;
    const c = beadMove(Beads, this.n, dt, this.G, this.D, this.LI, this.H, this.A);
    for (let j = 0; j < c; j++) this.land(beadHit[j], dt);
    if (this.solids.length) this.sides();
    while (this.n > 0 && Beads.t[this.n - 1] <= 0) this.n--;
  },
  land(i, dt) {
    const B = Beads,
      x = B.x[i],
      z = B.z[i],
      g = World.height(x, z),
      top = max(g, 0);
    if (B.y[i] > top + B.r[i] * 0.5) return;
    const s = this.kinds[B.k[i]],
      r = B.r[i],
      sp = hypot(B.vx[i], B.vz[i]),
      v = hypot(sp, B.vy[i]);
    if (B.f[i] & 4) {
      // roe bounces, rolls, and lies there looking up
      B.y[i] = top + r;
      if (g < 0) {
        B.vy[i] = B.vx[i] = B.vz[i] = 0;
        B.t[i] = min(B.t[i], 1.2);
        if (B.a[i] < 9) R.splash(x, z, 0.05, -0.02);
        B.a[i] = 9;
        return;
      }
      B.vy[i] = B.vy[i] < -0.5 ? -B.vy[i] * 0.32 : 0;
      B.vx[i] *= 0.62;
      B.vz[i] *= 0.62;
      return;
    }
    if (g < -0.004) {
      if (r > 0.004) R.splash(x, z, 0.05 + r * 5, -0.015 - r * 2.2);
      if (r > 0.003) BloodWater.cloud(x, z, r * 9 * s.op, s);
    } else if (!(B.f[i] & 1) || r > 0.0026) {
      const e = min(3.2, 1 + sp / (abs(B.vy[i]) + 0.4));
      Stains.add(x, z, r * (2.6 + 0.35 * min(v, 6)) * s.spread * 1.5, { blood: s, dir: atan2(B.vz[i], B.vx[i]), long: lerp(1, e, 0.7), tail: sat((e - 1) * 0.6) });
      if (r > 0.006 && v > 2.4) {
        const n = random() < 0.5 ? 2 : 1;
        for (let k = 0; k < n; k++) this.bead(B.k[i], x, g + 0.01, z, B.vx[i] * 0.3 + rnd(-0.7, 0.7), rnd(0.5, 1.4), B.vz[i] * 0.3 + rnd(-0.7, 0.7), r * 0.33, 0.7, 1);
      }
      if (s.hot && random() < 0.4) FX.embers([x, g + 0.02, z], 1, 0.5);
      if (r > 0.007 && G.time - (this.sndT || 0) > 0.07) {
        this.sndT = G.time;
        Snd.play(g < 0 ? 'dripWet' : 'drip', { p: [x, g, z], v: min(0.6, r * 40), r: rnd(0.85, 1.2) });
      }
    }
    B.t[i] = 0;
    B.l[i] = -1;
  },
  // walls and pillars near by take the spray too
  sides() {
    const B = Beads;
    for (let i = 0; i < this.n; i++) {
      if (B.t[i] <= 0 || B.f[i] & 12 || B.y[i] > 3) continue;
      for (const s of this.solids) {
        const dx = B.x[i] - s[0],
          dz = B.z[i] - s[1];
        if (dx * dx + dz * dz > s[2] * s[2]) continue;
        if (B.r[i] > 0.0025) WallMarks.add(B.x[i], B.y[i], B.z[i], dx, dz, B.r[i] * 5, this.kinds[B.k[i]]);
        B.t[i] = 0;
        break;
      }
    }
  },
  stepPours(dt) {
    const v = FILM_V;
    for (let j = this.pours.length - 1; j >= 0; j--) {
      const q = this.pours[j],
        th = q.s.thick || 1;
      q.t += dt;
      if (q.t > q.time || !this.mouth(q, q.turn)) {
        this.pours.splice(j, 1);
        continue;
      }
      // it goes along with the body it comes from
      const jump = vdist(q.p, q.was),
        f = q.lanes > 1 || jump > 0.4 ? 0 : 1 / max(dt, 1e-3),
        left = 1 - q.t / q.time;
      for (let c = 0; c < 3; c++) q.go[c] += (clamp((q.p[c] - q.was[c]) * f, -4, 4) - q.go[c]) * min(1, dt * 20);
      // a heart: up at once, down slowly, and every beat a little later and weaker
      q.ph += dt / (0.5 + 0.42 * (1 - left));
      const x = q.ph - floor(q.ph),
        P = q.pulse ? (0.1 + 0.9 * (x < 0.12 ? x / 0.12 : exp((0.12 - x) * 4.2))) * pow(left, 0.8) : q.gush ? left * left : 0.35 + 0.65 * left,
        sp = q.sp * (q.pulse ? 0.25 + 0.75 * P : 0.35 + 0.65 * P);
      // a bead for every so much of it that comes out, however fast it runs, so near the wound it is one stream
      q.due = min(q.due + (dt * sp * q.lanes) / ((0.014 + 0.0035 * sp) * (R.q ? 1 : 1.7)), 18);
      const n = floor(q.due),
        r0 = (0.0034 + 0.0042 * sqrt(P)) * sqrt(q.rate) * th;
      for (let i = 0; i < n; i++) {
        q.due -= 1;
        const e = (i + random()) / n,
          u = q.full[q.turn],
          w = q.t * 9 + q.sd + q.turn * 2.1,
          k = sp * rnd(0.95, 1.05) * (0.45 + 0.55 * u) * (1 + 0.3 * n1(w * 1.9)); // it comes in surges, and wavers: no hose
        for (let c = 0; c < 3; c++) v[c] = q.d[c] * k + q.go[c] * 0.8 + 0.09 * k * sin(w * (1 + c * 0.37)) + 0.11 * k * n1(w * 1.7 + c * 31) + 0.025 * sin(w * 2.7 + c * 2);
        for (let c = 0; c < 3; c++) FILM_D[c] = lerp(q.was[c], q.p[c], q.lanes > 1 ? 1 : e) + v[c] * dt * (1 - e);
        if (q.t >= q.late[q.turn]) q.last[q.turn] = this.rope(q.last[q.turn], q.k, FILM_D, v, r0 * sqrt(u) * rnd(0.7, 1.3) * (1 + 0.3 * sin(w * 2.3)), 2.6);
        if (q.pulse && P > 0.3 && random() < 0.45) {
          // it hisses round the edges
          const j = 0.17 * k,
            b = this.bead(q.k, q.p[0], q.p[1], q.p[2], v[0] * rnd(0.6, 1.1) + rnd(-j, j), v[1] * rnd(0.7, 1.15) + rnd(-j, j), v[2] * rnd(0.6, 1.1) + rnd(-j, j), dropSize(0.75 * th), rnd(0.8, 1.6), 0);
          if (b < 0) break;
        }
        if (q.lanes > 1) {
          q.turn = (q.turn + 1) % q.lanes;
          if (!this.mouth(q, q.turn)) break;
        }
      }
      vcopy(q.was, q.p);
    }
  },
  stepTies(dt) {
    const B = Beads,
      A = [0, 0, 0];
    for (let j = this.ties.length - 1; j >= 0; j--) {
      const q = this.ties[j],
        M = q.i.length;
      q.t += dt;
      const free = () => {
        for (let m = 0; m < M; m++) {
          const i = q.i[m];
          B.f[i] = 0;
          B.t[i] = 1.6;
          B.vx[i] = clamp((B.x[i] - q.o[m][0]) / dt, -5, 5);
          B.vy[i] = clamp((B.y[i] - q.o[m][1]) / dt, -5, 5);
          B.vz[i] = clamp((B.z[i] - q.o[m][2]) / dt, -5, 5);
          if (m && random() < 0.55) B.l[i] = -1;
        }
        this.ties.splice(j, 1);
      };
      const e0 = q.a(A);
      let len = 0;
      if (!e0) {
        free();
        continue;
      }
      let x = A[0],
        y = A[1],
        z = A[2];
      if (!q.b(A)) {
        free();
        continue;
      }
      len = hypot(A[0] - x, A[1] - y, A[2] - z);
      if (len > q.reach || q.t > 1.4) {
        free();
        continue;
      }
      const sag = 0.05 + 0.12 * min(1, q.t * 2);
      for (let m = 0; m < M; m++) {
        const i = q.i[m],
          u = m / (M - 1),
          s = 4 * u * (1 - u);
        q.o[m][0] = B.x[i];
        q.o[m][1] = B.y[i];
        q.o[m][2] = B.z[i];
        B.x[i] = lerp(x, A[0], u);
        B.y[i] = lerp(y, A[1], u) - s * sag * (1 - len / q.reach);
        B.z[i] = lerp(z, A[2], u);
        B.r[i] = q.r * (m === 0 || m === M - 1 ? 2 : 1) * (1.15 - 0.95 * (len / q.reach)) * (1 + 0.6 * sin(u * 19 + q.k + j * 5) * (len / q.reach));
        B.t[i] = 3;
        B.a[i] = 0;
      }
    }
  },
  // ── the picture of it ──
  // two pictures as large as the screen's, to gather the liquid in
  fit() {
    const w = R.comp.w,
      h = R.comp.h,
      q = this.pool;
    if (q && q.w === w && q.h === h) return q;
    if (q) {
      q.c2.free();
      q.free();
    }
    const t = (this.pool = new Target(w, h, { filter: gl.NEAREST }));
    t.c2 = texture({ w, h, ...HDR(), filter: gl.NEAREST });
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, t.c2.t, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    return t;
  },
  cell() {
    // the cells a film breaks into are worked out once
    const n = 256,
      t = (this.cells = texture({ w: n, h: n, ifmt: gl.RGBA8, wrap: gl.REPEAT, levels: 7 })),
      f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0);
    gl.viewport(0, 0, n, n);
    gl.disable(gl.BLEND);
    R.P.cells.use();
    fsTri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D, t.t);
    gl.generateMipmap(gl.TEXTURE_2D);
  },
  // makes the box round everything that has to be drawn large enough for a ball at x y z
  sees(x, y, z, r) {
    const m = this.vp,
      b = this.box,
      w = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (w < 0.1) return;
    const q = (r * this.prj) / w + 0.01,
      u = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
      v = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
    if (u - q < b[0]) b[0] = u - q;
    if (v - q < b[1]) b[1] = v - q;
    if (u + q > b[2]) b[2] = u + q;
    if (v + q > b[3]) b[3] = v + q;
  },
  // all beads of one kind, as pieces: a lone drop, or a stretch of the thread between two
  fill(k, L, roe) {
    const B = Beads,
      D = this.buf,
      T = this.to,
      s = this.kinds[k],
      bend = R.q === 0 ? 1 : R.q === 1 ? 2 : 3,
      sh = clamp((this.dt || 0.016) * 0.5, 0, 0.0085), // how long the shutter stands open
      fr = L.k2[0] * 0.22;
    let m = 0;
    for (let i = 0; i < this.n; i++) {
      if (B.t[i] <= 0 || B.a[i] < 0 || B.k[i] !== k || !!(B.f[i] & 4) !== roe) continue;
      if (m > SPILL_DRAW - 4) break;
      const o = m++ * 16,
        j = B.l[i],
        a = B.a[i],
        sd = B.s[i],
        r = B.r[i] * min(1, B.t[i] * (B.f[i] & 2 ? 1.2 : 6)) * (B.f[i] & 16 ? min(1, 0.3 + a * 12) : 1);
      this.sees(B.x[i], B.y[i], B.z[i], 0.05 + r * 5);
      D[o + 8] = roe ? 0 : L.share;
      D[o + 14] = D[o + 15] = sd;
      D[o + 9] = fr;
      D[o + 10] = s.hot ? exp(-a * (0.35 + 0.0045 / r)) : 0;
      D[o + 12] = sd;
      D[o + 13] = 0;
      if (j < 0 || B.t[j] <= 0 || B.a[j] < 0) {
        // a drop by itself: drawn out along its way, long when it has just torn loose, then it pulls itself together, and quivers
        const v = hypot(B.vx[i], B.vy[i], B.vz[i]),
          e = roe ? 0 : min(v * sh, 2.2 * r) + (B.f[i] & 1 ? 0 : r * (0.6 + 3.4 * ((sd * 7.7) % 1)) * exp(-B.u[i] * 13)) + (r > 0.0035 ? r * 0.45 * sin(B.u[i] * 36 + sd * 30) * exp(-B.u[i] * 2.5) : 0),
          l = max(0, e),
          h = r * pow(1 + (0.75 * l) / r, -0.3333),
          q = v > 0.05 ? l / v : 0;
        D[o] = B.x[i] + B.vx[i] * q * 0.35;
        D[o + 1] = B.y[i] + B.vy[i] * q * 0.35;
        D[o + 2] = B.z[i] + B.vz[i] * q * 0.35;
        D[o + 3] = h;
        D[o + 4] = B.x[i] - B.vx[i] * q * 0.65;
        D[o + 5] = B.y[i] - B.vy[i] * q * 0.65;
        D[o + 6] = B.z[i] - B.vz[i] * q * 0.65;
        D[o + 7] = h * lerp(1, 0.45 + 0.4 * ((sd * 3.3) % 1), min(1, l / (3 * r)));
        D[o + 11] = l > 0.3 * r ? -1 : 0;
        D[o + 13] = l > 3 * r ? 0.16 : 0;
        continue;
      }
      // the thread follows the curve of the whole rope, not a straight line from drop to drop
      const x0 = T[i] >= 0 ? T[i] : i,
        e = B.l[j],
        x3 = e >= 0 && B.t[e] > 0 ? e : j,
        d = hypot(B.x[i] - B.x[j], B.y[i] - B.y[j], B.z[i] - B.z[j]),
        ag = a / threadLasts(this.A[k], sd, B.r[i]),
        st = min(0.92, max((1.05 * d) / (s.hold + 0.03), 0.95 * ag * ag)),
        r1 = B.r[j];
      let q = o;
      D[o] = B.x[i];
      D[o + 1] = B.y[i];
      D[o + 2] = B.z[i];
      D[o + 3] = r;
      for (let h = 1; h <= bend; h++) {
        const u = h / bend,
          u2 = u * u,
          u3 = u2 * u,
          w0 = -0.5 * u + u2 - 0.5 * u3,
          w1 = 1 - 2.5 * u2 + 1.5 * u3,
          w2 = 0.5 * u + 2 * u2 - 1.5 * u3,
          w3 = -0.5 * u2 + 0.5 * u3;
        D[q + 4] = B.x[x0] * w0 + B.x[i] * w1 + B.x[j] * w2 + B.x[x3] * w3;
        D[q + 5] = B.y[x0] * w0 + B.y[i] * w1 + B.y[j] * w2 + B.y[x3] * w3;
        D[q + 6] = B.z[x0] * w0 + B.z[i] * w1 + B.z[j] * w2 + B.z[x3] * w3;
        D[q + 7] = (r + (r1 - r) * u) * (h === bend ? 1 : 1 - st * 0.8);
        D[q + 11] = bend > 1 ? st * 0.35 : st;
        D[q + 15] = lerp(sd, B.s[j], u);
        if (h === bend) break;
        const n = m++ * 16;
        D.copyWithin(n, q, q + 16);
        for (let c = 0; c < 4; c++) D[n + c] = D[q + 4 + c];
        D[n + 14] = D[q + 15];
        q = n;
      }
    }
    return m;
  },
  // one film as a net of triangles: where each point is, how thin it has been drawn there, and which way it faces
  weave(f, L) {
    const D = this.mesh,
      X = f.x,
      n = f.n,
      C = FILM_C,
      len = f.l[n - 1],
      th = f.sub.thick || 1;
    for (let j = 0; j < n; j++) {
      const a = max(0, j - 1) * C,
        b = min(n - 1, j + 1) * C,
        dl = max(0.004, f.l[min(n - 1, j + 1)] - f.l[max(0, j - 1)]),
        fe = min(f.l[j] + 0.012, len - f.l[j] + (f.live ? 0.08 : 0.012));
      for (let c = 0; c < C; c++) {
        const o = (j * C + c) * 16,
          i = (j * C + c) * 3,
          p = (a + c) * 3,
          q = (b + c) * 3,
          s = (j * C + max(0, c - 1)) * 3,
          t = (j * C + min(C - 1, c + 1)) * 3,
          ax = X[q] - X[p],
          ay = X[q + 1] - X[p + 1],
          az = X[q + 2] - X[p + 2],
          bx = X[t] - X[s],
          by = X[t + 1] - X[s + 1],
          bz = X[t + 2] - X[s + 2],
          nx = ay * bz - az * by,
          ny = az * bx - ax * bz,
          nz = ax * by - ay * bx,
          A = Math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9,
          u = c / (C - 1),
          w = c === 0 || c === C - 1 ? 1 : 2;
        D[o] = X[i];
        D[o + 1] = X[i + 1];
        D[o + 2] = X[i + 2];
        // what was thrown stays the same, so it thins as it is stretched
        D[o + 3] = clamp((dl * w * 2.6e-5 * th * (0.7 + 0.3 * f.pw)) / A, 0.00005 * th, 0.0018 * th);
        D[o + 4] = f.l[j];
        D[o + 5] = u * f.reach;
        D[o + 6] = min(1, (f.t[j] / f.life) * (0.72 + 0.5 * u));
        D[o + 7] = fe;
        D[o + 8] = nx / A;
        D[o + 9] = ny / A;
        D[o + 10] = nz / A;
        D[o + 11] = f.sd;
        D[o + 12] = (1 - u) * f.reach;
        D[o + 13] = u * f.reach;
        D[o + 14] = f.sub.hot ? exp(-f.t[j] * 2.5) : 0;
        D[o + 15] = f.g[j];
        this.sees(X[i], X[i + 1], X[i + 2], 0.04);
      }
    }
  },
  // everything of one kind that is in the air: gathered, then lit
  group(k, c, roe) {
    const s = this.kinds[k],
      L = roe ? ROE_LOOK : spillLook(s),
      b = this.box,
      w = R.comp.w,
      h = R.comp.h;
    b[0] = b[1] = 9;
    b[2] = b[3] = -9;
    const m = this.fill(k, L, roe);
    let films = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.fb);
    if (!roe)
      for (const f of this.sheets)
        if (f.k === k && f.n > 1) {
          this.weave(f, L);
          gl.bufferSubData(gl.ARRAY_BUFFER, f.i * FILM_R * FILM_C * 64, this.mesh, 0, f.n * FILM_C * 16);
          films++;
        }
    if (!m && !films) return;
    const x0 = clamp(floor((b[0] * 0.5 + 0.5) * w) - 2, 0, w),
      y0 = clamp(floor((b[1] * 0.5 + 0.5) * h) - 2, 0, h),
      x1 = clamp(Math.ceil((b[2] * 0.5 + 0.5) * w) + 2, 0, w),
      y1 = clamp(Math.ceil((b[3] * 0.5 + 0.5) * h) + 2, 0, h);
    if (x1 <= x0 || y1 <= y0) return;
    const T = this.fit(),
      P = R.P,
      tan = Math.tan(c.fov / 2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.f);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x0, y0, x1 - x0, y1 - y0);
    gl.clearBufferfv(gl.COLOR, 0, NOUGHT);
    gl.clearBufferfv(gl.COLOR, 1, NOUGHT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const set = p =>
      p
        .use()
        .set('uVP', c.VP)
        .set('uEye', c.pos)
        .set('uFw', c.fwd)
        .set('uR', c.right)
        .set('uU', c.up)
        .set('uZ', R.main.d)
        .set('uNF', c.near, c.far)
        .set('uRes', w, h)
        .set('uPix', (2 * tan) / h);
    if (m) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.buf, 0, m * 16);
      set(P.bead).set('uBig', 1);
      gl.bindVertexArray(this.vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m);
    }
    if (films) {
      set(P.film)
        .set('uCell', this.cells)
        .set('uCau', TEX.cau)
        .set('uWeb', 1 / (FILM_CELL * L.web), L.share, L.k2[0], s.thick || 1)
        .set('uPull', L.pull || 0);
      gl.bindVertexArray(this.fao);
      for (const f of this.sheets) if (f.k === k && f.n > 1) gl.drawElements(gl.TRIANGLES, (f.n - 1) * (FILM_C - 1) * 6, gl.UNSIGNED_SHORT, f.i * (FILM_R - 1) * (FILM_C - 1) * 12);
    }
    // lit, over the finished picture
    const taa = R.hisA && !R.noTaa;
    gl.bindFramebuffer(gl.FRAMEBUFFER, taa && R.dual ? R.hisA.f : R.comp.f);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const p = P.fluid.use();
    R.lit(p, c.pos);
    p.set('uF0', T.c)
      .set('uF1', T.c2)
      .set('uSc', taa ? (R.dual ? R.comp.c : R.hisA.c) : R.main.c)
      .set('uZ', R.main.d)
      .set('uNF', c.near, c.far)
      .set('uRes', w, h)
      .set('uR', c.right)
      .set('uU', c.up)
      .set('uFw', c.fwd)
      .set('uLens', 1 / c.P[0], 1 / c.P[5], (2 * tan) / h)
      .set('uAb', L.ab)
      .set('uNear', L.near)
      .set('uDeep', L.deep)
      .set('uK', L.k)
      .set('uK2', L.k2)
      .set('uK3', L.k3)
      .set('uRimD', R.rimD)
      .set('uRimC', R.rimC);
    fsTri();
    gl.disable(gl.SCISSOR_TEST);
  },
  draw(c) {
    if (!this.n && !this.sheets.length) return this.hang(c);
    const B = Beads,
      S = this.seen,
      T = this.to;
    let eggs = 0;
    S.fill(0);
    T.fill(-1, 0, this.n);
    for (let i = 0; i < this.n; i++) {
      if (B.t[i] <= 0 || B.a[i] < 0) continue;
      if (B.l[i] >= 0) T[B.l[i]] = i;
      if (B.f[i] & 4) eggs = B.k[i] + 1;
      else S[B.k[i]]++;
    }
    for (const f of this.sheets) if (f.n > 1) S[f.k]++;
    this.vp = c.VP;
    this.prj = max(c.P[0], c.P[5]);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    if (!this.cells) {
      this.cell();
      gl.bindFramebuffer(gl.FRAMEBUFFER, R.hisA && !R.noTaa && R.dual ? R.hisA.f : R.comp.f);
      gl.viewport(0, 0, R.comp.w, R.comp.h);
    }
    for (let k = 0; k < this.kinds.length; k++) if (S[k]) this.group(k, c, false);
    if (eggs) this.group(eggs - 1, c, true);
    this.hang(c);
  },
  // the haze lies over it
  hang(c) {
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    Haze.draw(c);
  },
};
const NOUGHT = new Float32Array(4);
// eggs, amber with the light in them
const ROE_LOOK = {
  near: new Float32Array([0.95, 0.5, 0.16, 0.95, 0.5, 0.16]),
  deep: new Float32Array([0.85, 0.36, 0.09, 0.85, 0.36, 0.09]),
  ab: new Float32Array([14, 90, 330, 14, 90, 330]),
  k: new Float32Array([70, 70, 0.12, 0.05]),
  k2: new Float32Array([0, 0, 0.04, 0.5]),
  k3: new Float32Array([1, 0, 0, 0]),
  share: 0,
};
// ───── blood in the water: a few soft clouds that spread, thin and drift, laid just under the surface
const BloodWater = {
  c: [], // {x, z, r, k, t, s}
  cloud(x, z, r, s) {
    if (s.dust || s.is === 'water') return;
    for (const q of this.c)
      if (hypot(q.x - x, q.z - z) < q.r * 0.8 + 0.05 && q.s === s) {
        q.k = min(1, q.k + r * 0.9);
        q.r = min(1.1, q.r + r * 0.12);
        q.x = lerp(q.x, x, 0.08);
        q.z = lerp(q.z, z, 0.08);
        q.t = min(q.t, 3);
        return;
      }
    if (this.c.length > 13) this.c.shift();
    this.c.push({ x, z, r: 0.07 + r, k: min(1, 0.25 + r * 3), t: 0, s, sd: random() });
  },
  step(dt) {
    for (let i = this.c.length - 1; i >= 0; i--) {
      const q = this.c[i];
      q.t += dt;
      q.r += dt * 0.055 * (1 + 2 * exp(-q.t));
      q.k -= dt * (0.018 + 0.03 * smooth(4, 14, q.t));
      if (q.k <= 0) this.c.splice(i, 1);
    }
  },
};
// ───── marks on upright things: spatter that runs down, grooves cut by the blade. Laid over the finished picture by its depth, so any wall will do
const WALLS = 40;
const VS_WALL = `layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 d;uniform mat4 uVP;uniform vec3 uR;uniform vec3 uU;uniform vec3 uEye;flat out vec4 vA;flat out vec4 vB;flat out vec4 vC;flat out vec4 vD;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vA=a;vB=b;vC=c;vD=d;float r=a.w*1.75*max(1.,d.z);vec3 m=a.xyz;m+=normalize(uEye-m)*min(r,length(uEye-m)*.6);gl_Position=uVP*vec4(m+(uR*q.x+uU*q.y)*r*1.25,1.);}`;
const FS_WALL =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `flat in vec4 vA;flat in vec4 vB;flat in vec4 vC;flat in vec4 vD;out vec4 o;uniform sampler2D uZ;uniform vec2 uRes;uniform mat4 uIVP;float h(float n){return fract(sin(n*91.3458)*47453.5453);}
void main(){vec2 sc=gl_FragCoord.xy/uRes;float z=texture(uZ,sc).r;if(z>=.99999)discard;vec4 w=uIVP*vec4(vec3(sc,z)*2.-1.,1.);vec3 P=w.xyz/w.w,d=P-vA.xyz,N=vB.xyz;float dn=dot(d,N);if(abs(dn)>.22)discard;
 vec3 Ng=normalize(cross(dFdx(P),dFdy(P)));if(dot(Ng,uEye-P)<0.)Ng=-Ng;if(abs(Ng.y)>.75)discard;
 if(vD.x<.5){vec3 T=normalize(cross(vec3(0,1,0),N));vec2 p=vec2(dot(d,T),d.y)/vA.w;float s=vB.w*61.;vec2 n=texture(uCau,p*.13+s*.37).ba-.5,m=texture(uCau,p*.41-s*.21).ba-.5;float an=atan(p.y,p.x),l=length(p);
  float rim=.50+.14*cos(an*floor(6.+h(s)*8.)+s)+n.x*.6+m.x*.25;float a=smoothstep(rim,rim-.10,l);for(int i=0;i<7;i++){float fi=float(i);vec2 c=vec2(cos(h(s+fi*3.1)*6.28),sin(h(s+fi*5.3)*6.28))*(.6+.75*h(s+fi*7.7));a=max(a,smoothstep(1.,.6,length(p-c)/(.05+.10*h(s+fi*1.7))));}
  float cx=p.x*3.+s,id=floor(cx),len=vD.y*(.2+h(id*3.3+s));float dr=smoothstep(.34,.14,abs(fract(cx+m.x*.5*smoothstep(0.,-1.,p.y))-.5))*step(-len-.3,p.y)*step(p.y,0.)*step(abs(p.x),.62)*step(.35,h(id+s));a=max(a,dr*.9);a*=vC.w;if(a<.01)discard;
  float vis=visAt(P+Ng*.2);vec3 L=mix(uAmbD,uAmbU,.5)*(.2+.8*vis)+uLC*max(dot(Ng,uL),0.)*cookieSoft(P)*.12;for(int i=0;i<uPN&&i<4;i++){vec3 l=uPL[i].xyz-P;float d2=dot(l,l),r=uPL[i].w;if(d2<r*r){float wn=1.-pow(d2/(r*r),2.);L+=uPC[i].rgb*wn*wn/(d2+.09)*max(dot(Ng,normalize(l)),0.)*.3;}}
  float fg=exp(-pow(length(P-uEye)*uFogD*.45,1.2));o=vec4(vC.rgb*L*a*fg,a*fg*.92);}
 else{vec3 T=normalize(vec3(cos(vD.y)*cross(vec3(0,1,0),N)+vec3(0,sin(vD.y),0)));vec3 B=cross(N,T);vec2 p=vec2(dot(d,T)/(vA.w*vD.z),dot(d,B)/vA.w);float n=texture(uCau,p*vec2(.7,.2)+vB.w).a-.5;float wd=(.10+.10*n)*(1.-p.x*p.x);float e=p.y+n*.12;float a=smoothstep(wd,wd*.4,abs(e))*step(abs(p.x),1.);float ch=smoothstep(wd*2.1,wd,abs(e+n*.2))*step(abs(p.x),.9)*step(.05,n);if(a+ch<.01)discard;float fg=exp(-pow(length(P-uEye)*uFogD*.45,1.2));o=vec4(vC.rgb*(uAmbU*.5+.02)*ch*.5*fg,max(a*.72,ch*.35)*fg);}
}`;
const WallMarks = {
  n: 0,
  at: 0,
  d: new Float32Array(WALLS * 16),
  init() {
    this.vb = gl.createBuffer();
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.d.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
  },
  put(x, y, z, r, nx, nz, col, k, kind, a, long) {
    const o = this.at * 16,
      l = hypot(nx, nz) || 1,
      d = this.d;
    this.at = (this.at + 1) % WALLS;
    this.n = min(WALLS, this.n + 1);
    d.set([x, y, z, r, nx / l, 0, nz / l, random(), col[0], col[1], col[2], k, kind, a, long, 0], o);
    this.dirty = true;
  },
  add(x, y, z, nx, nz, r, s) {
    // near one that is there already: let that one grow
    for (let i = 0; i < this.n; i++) {
      const o = i * 16;
      if (this.d[o + 12] < 0.5 && hypot(this.d[o] - x, this.d[o + 1] - y, this.d[o + 2] - z) < this.d[o + 3] * 0.7) {
        this.d[o + 3] = min(0.34, this.d[o + 3] + r * 0.12);
        this.d[o + 11] = min(1, this.d[o + 11] + 0.05);
        this.d[o + 13] = min(2.6, this.d[o + 13] + 0.08);
        this.dirty = true;
        return;
      }
    }
    const c = s.c2 && random() < 0.6 ? s.c2 : s.col;
    this.put(x, y, z, clamp(r * 2.4, 0.03, 0.2), nx, nz, c, 0.4 + 0.6 * s.op, 0, 0.5 + random(), 1);
  },
  groove(p, n, a, len) {
    this.put(p[0], p[1], p[2], 0.12, n[0], n[2], MATTER.stone.c, 1, 1, a, len / 0.12);
  },
  draw(c) {
    if (!this.n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    if (this.dirty) gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d);
    this.dirty = false;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    const p = R.P.wall.use();
    R.lit(p, c.pos);
    p.set('uVP', c.VP).set('uR', c.right).set('uU', c.up).set('uZ', R.main.d).set('uIVP', c.I).set('uRes', R.comp.w, R.comp.h);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n);
  },
  wipe() {
    this.n = this.at = 0;
  },
};
// ───── a little of it reaches the eye. Few, small, soon gone
const VS_LENS = `layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform float uAsp;out vec2 vQ;flat out vec4 vA;flat out vec4 vB;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;vA=a;vB=b;gl_Position=vec4(a.xy+q*a.z*vec2(1./uAsp,1.)*vec2(1.,1.25),0.,1.);}`;
const FS_LENS = `in vec2 vQ;flat in vec4 vA;flat in vec4 vB;out vec4 o;uniform sampler2D uCau;uniform samplerCube uEnv;uniform vec3 uR;uniform vec3 uU;uniform vec3 uF;void main(){vec2 n=texture(uCau,vQ*.11+vA.w).ba-.5;float l=length(vQ*vec2(1.,vQ.y>0.?1.25:.85)+n*.35);if(l>.92)discard;float e=l/.92;vec2 g=vQ/.92;float z=sqrt(max(0.,1.-e*e));vec3 N=normalize(uR*g.x+uU*g.y-uF*z);vec3 r=refract(uF,N,.75);vec3 c=textureLod(uEnv,r,1.5).rgb*(.25+.75*z)*mix(vec3(1.),vB.rgb*3.,.7)+vB.rgb*.25;c+=vec3(.5,.6,.6)*smoothstep(.20,.05,length(g-vec2(-.35,.42)));float a=smoothstep(1.,.80,e)*vB.a;o=vec4(c*a*.55,a*(.35+.45*e*e*e));}`;
const LensDrops = {
  d: [],
  b: new Float32Array(8 * 8),
  init() {
    this.vb = gl.createBuffer();
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.b.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
  },
  // a splash at p, thrown along d: does any of it come this way?
  splash(p, d, s, k) {
    const c = R.cam;
    if (!c || !c.pos || Wounds.level !== 'full' || G.calm < 1 || s.dust) return;
    const e = vsub(c.pos, p),
      l = vlen(e);
    if (l > 5 || vdot(vnorm(e), d) < 0.25) return;
    const n = min(3, round(k * 2 * random() * (1 - l / 6)));
    for (let i = 0; i < n && this.d.length < 7; i++) {
      const a = rnd(TAU);
      this.d.push({ x: cos(a) * rnd(0.45, 0.92), y: sin(a) * rnd(0.4, 0.9), r: rnd(0.012, 0.034), s: random(), t: 0, l: rnd(1.6, 3.2), c: s.c2 && random() < 0.7 ? s.c2 : s.col, v: 0 });
    }
  },
  step(dt) {
    for (let i = this.d.length - 1; i >= 0; i--) {
      const q = this.d[i];
      q.t += dt;
      // sticks, lets go, sticks
      q.v = damp(q.v, sin(q.t * 3 + q.s * 20) > 0.3 ? 0.09 * (q.r / 0.03) : 0, 5, dt);
      q.y -= q.v * dt;
      if (q.t > q.l) this.d.splice(i, 1);
    }
  },
  draw(c) {
    const n = this.d.length;
    if (!n) return;
    this.d.forEach((q, i) => this.b.set([q.x, q.y, q.r, q.s, q.c[0], q.c[1], q.c[2], min(1, q.t * 12) * min(1, (q.l - q.t) * 1.4)], i * 8));
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.b);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    R.P.lens.use().set('uAsp', R.comp.w / R.comp.h).set('uCau', TEX.cau).set('uEnv', R.env).set('uR', c.right).set('uU', c.up).set('uF', c.fwd);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  },
};

