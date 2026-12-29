// ───────────────────────── what spills: films, threads and drops in the air, and the marks they leave ─────────────────────────
// A blow throws up a film of liquid along the true path of the edge. The film stretches, holes open in it, the net between the holes parts, and drops go on
// where it was: that is how a real sheet of liquid ends. Everything smaller is a bead with a size, which may hold on to the next bead; a row of beads that hold
// on is a rope, and necks and parts as one does. In the air all of it is gathered into one picture of how thick the liquid is at every point, and lit once, so
// drops, threads and film melt into each other instead of lying on top of each other. What lands becomes a mark. It all lives in fixed arrays: nothing is
// made in a fight.
// what runs out of things. col, c2: its colour and the threads in it; glow; op: how solid it looks (brine only tints what is under it); run: how readily
// it runs down skin; g: weight; lift: small drops turn and rise after this long; hold: how far a thread stretches before it parts (m);
// spread: how wide it lies; dry: seconds until a stain is only a stain, and if it is hot, until it is cold; sheen: colours play on it where it lies thin
const SPILLS = {
  brine: { is: 'brine', col: [0.018, 0.058, 0.054], c2: [0.125, 0.0058, 0.005, 1], glow: 0.25, op: 0.45, run: 1, g: 9.5, lift: 0.5, hold: 0.16, spread: 1.2, dry: 40, roe: 0.3 },
  blood: { is: 'blood', col: [0.11, 0.0045, 0.0035], c2: [0.03, 0.0012, 0.001, 0.5], glow: 0, op: 0.94, run: 1, g: 9.8, hold: 0.18, spread: 1, dry: 60 },
  water: { is: 'water', col: [0.02, 0.04, 0.04], glow: 0, op: 0.16, run: 1.4, g: 9.8, lift: 0.7, hold: 0.09, spread: 1.7, dry: 15 },
  // water that has stood in something for a hundred years, thick with small lives that light up when it is stirred
  sea: { is: 'sea', col: [0.02, 0.17, 0.2], c2: [0.16, 0.6, 0.66, 0.3], glow: 0.12, op: 0.16, run: 0.6, g: 9.4, lift: 0.5, hold: 0.12, spread: 1.6, dry: 18 },
  tar: { is: 'tar', col: [0.006, 0.005, 0.004], c2: [0.03, 0.017, 0.008, 0.6], glow: 0, op: 1, run: 0.55, g: 9.8, hold: 0.7, spread: 0.6, dry: 500, thick: 1.5 },
  oil: { is: 'oil', col: [0.085, 0.04, 0.012], c2: [0.15, 0.075, 0.018, 0.5], glow: 0, op: 0.7, run: 1.1, g: 9.4, hold: 0.22, spread: 1.8, dry: 90, burns: 1, sheen: 1 },
  wax: { is: 'wax', col: [0.64, 0.53, 0.38], glow: 0, op: 1, rough: 0.35, run: 0.5, g: 9.8, hold: 0.3, spread: 0.5, dry: 2, thick: 1.2 },
  silt: { is: 'silt', col: [0.2, 0.19, 0.15], glow: 0, op: 1, rough: 0.95, run: 0.7, g: 8.5, hold: 0, spread: 0.9, dry: 0, dust: 1, thick: 0.6 },
  light: { is: 'light', col: [0.12, 0.42, 0.5], c2: [0.7, 0.9, 0.9, 0.7], glow: 3.2, op: 0.6, run: 0.5, g: 4, lift: 0.22, all: 1, hold: 0.3, spread: 1, dry: 12 },
  ink: { is: 'ink', col: [0.004, 0.004, 0.009], c2: [0.025, 0.012, 0.045, 0.7], glow: 0, op: 1, run: 0.8, g: 3.5, lift: 0.12, all: 1, hold: 0.5, spread: 1.3, dry: 60, cloud: 1 },
  slag: { is: 'slag', col: [1.0, 0.13, 0.012], c2: [0.036, 0.027, 0.024, 0.8], glow: 1.8, op: 1, rough: 0.5, run: 0.7, g: 9.8, hold: 0.25, spread: 0.6, dry: 7, hot: 1, thick: 1.2 },
  // what Tamsin and her work have for blood. It sets as what it is
  bell: { is: 'bell', col: [1.0, 0.2, 0.02], c2: [0.34, 0.19, 0.075, 0.8], glow: 2.1, op: 1, rough: 0.3, run: 0.85, g: 9.8, hold: 0.25, spread: 0.6, dry: 7, hot: 1, thick: 1.2 },
  dust: { is: 'dust', col: [0.42, 0.38, 0.31], glow: 0, op: 1, rough: 1, run: 0, g: 6, hold: 0, spread: 0.7, dry: 0, dust: 1, thick: 0.6 },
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
// kind; dark: how much darker it is in a thick drop than lying on something; live: seconds a film of it lasts; go: how fast it is thrown, beside blood; web: how wide the holes in it are; pull: it draws out into strings instead; f0: how it mirrors; neu: how much of the light on it
// is taken as white
const SPILL_LOOK = {
  brine: { near: [0.2, 0.31, 0.29], ab: [60, 22, 26], milk: 14, froth: 0.05, live: 0.21, web: 0.85, f0: 0.05, far: { near: [0.108, 0.0031, 0.0021], ab: [260, 2300, 2700], milk: 1000, dark: 0.95 } },
  blood: { near: [0.112, 0.0032, 0.0021], ab: [260, 2300, 2700], milk: 1250, dark: 1.02, neu: 0.7, froth: 0.03, live: 0.22, web: 0.85 },
  water: { near: [0.55, 0.7, 0.68], ab: [26, 9, 9], milk: 30, froth: 0.7, live: 0.17, web: 0.75, f0: 0.1, neu: 0.35 },
  sea: { near: [0.2, 0.78, 0.86], ab: [34, 9, 8], milk: 60, froth: 0.35, live: 0.22, web: 0.8, f0: 0.08, neu: 0.2 },
  tar: { near: [0.02, 0.0125, 0.007], ab: [1500, 2600, 4200], milk: 5000, froth: 0, live: 0.44, web: 1.1, f0: 0.055, pull: 1, go: 0.3 },
  oil: { near: [0.46, 0.23, 0.032], ab: [30, 150, 900], milk: 42, froth: 0.03, live: 0.22, web: 1.1, f0: 0.06, neu: 0.7, go: 0.85 },
  wax: { near: [0.8, 0.68, 0.5], ab: [60, 110, 220], milk: 700, froth: 0, live: 0.26, web: 1.1, wet: 0.22, neu: 0.8, pull: 0.45, go: 0.42 },
  silt: { near: [0.3, 0.28, 0.22], ab: [400, 420, 500], milk: 3000, froth: 0, live: 0.2, web: 0.6 },
  light: { near: [0.12, 0.72, 0.95], ab: [40, 12, 10], milk: 90, froth: 0, live: 0.27, web: 1, neu: 0, go: 0.6 },
  ink: { near: [0.017, 0.011, 0.03], ab: [2400, 2700, 1900], milk: 2600, froth: 0, live: 0.32, web: 1.1, f0: 0.05, go: 0.5 },
  slag: { near: [1, 0.13, 0.012], ab: [300, 900, 2000], milk: 3000, froth: 0, live: 0.21, web: 1, f0: 0.08, go: 0.6 },
  bell: { near: [1, 0.2, 0.02], ab: [250, 800, 1900], milk: 3000, froth: 0, live: 0.21, web: 1, f0: 0.2, go: 0.65 },
  dust: { near: [0.42, 0.38, 0.31], ab: [400, 420, 500], milk: 3000, froth: 0, live: 0.2, web: 0.6 },
};
// what lies on stone is not always the colour it had in a body: brine is water that blood has got into, a pale red with dark red threads, and nothing green in it; oil lets the wet
// stone through, dark amber. The rest look as they are. col, c2 as above
const SPILL_LIES = {
  brine: { col: [0.05, 0.0125, 0.0105], c2: [0.135, 0.0058, 0.0045, 1] },
  oil: { col: [0.105, 0.05, 0.006], c2: [0.2, 0.11, 0.014, 0.5] },
  light: { col: [0.1, 0.5, 0.62], c2: [0.72, 0.95, 0.95, 0.7] },
  wax: { col: [0.64, 0.56, 0.44] }, // tallow, and pale even in this light, where yellow goes green
};
const lies = s => (SPILL_LIES[s.is] && s.col === SPILLS[s.is].col ? SPILL_LIES[s.is] : s);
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
    k3: new Float32Array([F ? 0.04 : 1, 0, F ? 5 : 1, 0]), // how it glows; roe; how much a little of the second colour already does: blood in water is red and not pink
    k2: new Float32Array([L.froth, s.hot ? 1 : 0, L.f0 || 0.035, L.neu === undefined ? 0.6 : L.neu]),
    live: L.live,
    web: L.web,
    pull: L.pull || 0,
    go: L.go || 1,
    share: s.c2 ? (c2[3] === undefined ? 1 : c2[3]) : 0,
  });
}
// What is written anew in every picture goes into the smallest of a few buffers that holds it: a card may copy the whole of a buffer for the least that is written into it.
// lay: tells the card what lies in it (its vertex array and the buffer are bound), n: how many numbers each of them holds
class Feed {
  constructor(sizes, lay) {
    this.l = sizes.map(n => {
      const vb = gl.createBuffer(),
        vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, n * 4, gl.DYNAMIC_DRAW);
      lay();
      gl.bindVertexArray(null);
      return { vb, vao, n };
    });
  }
  // the first n numbers of a → what to bind for the draw
  put(a, n) {
    const q = this.l.find(q => q.n >= n) || this.l[this.l.length - 1];
    gl.bindBuffer(gl.ARRAY_BUFFER, q.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, a, 0, min(n, q.n));
    return q.vao;
  }
}
const fours = each => () => {
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16);
    if (each) gl.vertexAttribDivisor(i, 1);
  }
};
const BEADS = 900,
  SPILL_DRAW = 1500; // pieces drawn: a thread between two beads is bent into up to three
// The picture of the liquid. Every bead, thread and film adds to it: how much of it is here (1 in the middle of a drop, and where the sum falls under SPILL_EDGE
// it ends), half its thickness, how far away it is, how hot | how much of the second colour, how frothy, which way a film faces. Kept in centimetres where
// metres would be too small for half floats. Where the machine has no floats to draw into (LOW) it is squeezed into bytes, and the strongest counts instead of the sum
const GLSL_POOL = `
#define EDGE .2035
#define WIDE 1.35
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;uniform vec2 uOf;uniform vec3 uEye;uniform float uPix;
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void put(float f,float r,float z,float heat,float mx,float fr,vec2 nb){
#ifdef LOW
 f=min(f,1.);o0=vec4(f,min(r*40.,1.)*f,clamp((z-.3)/12.,0.,1.)*f,heat*f);o1=vec4(mx*f,min(fr,1.)*f,(clamp(nb,-1.,1.)*.5+.5)*f);
#else
 o0=vec4(f,r*100.*f,z*f,heat*f);o1=vec4(mx*f,fr*f,nb*f);
#endif
}`;
const VS_BEAD = `layout(location=0) in vec4 b_a;layout(location=1) in vec4 b_b;layout(location=2) in vec4 b_c;layout(location=3) in vec4 b_d;uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uFw;uniform vec3 uU;uniform float uPix;uniform float uBig;
out vec2 vQ;out float vZ;flat out vec4 vG;flat out vec4 vC;flat out vec4 vD;flat out vec4 vE;
// a: one end and its radius, b: the other. c: second colour, froth, heat, how thin the neck between them is (below nought: one long drop). d: seed, lumps, and where
// the thread of the second colour lies at either end: it winds through a stream without a break
// far off a small drop is drawn as large as it must be to be seen, near by as fine as it is: from where the player looks, a true drop is less than a pixel. What is large needs
// less help, but some even there, or from afar they would all be of one size
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 m=(b_a.xyz+b_b.xyz)*.5,f=uEye-m;float el=length(f);f/=el;float mn=uPix*el*1.2,k=clamp(.44+el*.33,.5,2.5)*uBig;k=mix(k,min(k,1.),smoothstep(.0022,.0062,max(b_a.w,b_b.w))*mix(.85,.30,smoothstep(2.2,5.,el)));float t0=b_a.w*k,t1=b_b.w*k,r0=max(t0,mn),r1=max(t1,mn);float am=min(1.,max(t0,t1)/mn);
 vec3 u=b_a.xyz-b_b.xyz;u-=f*dot(u,f);float L=length(u);u=L>1e-5?u/L:uU;vec3 s=cross(u,f);float rm=max(r0,r1)*1.12;
 vQ=vec2(q.x*rm*1.36,q.y>0.?L+r0*1.36:-r1*1.36);vG=vec4(r0,r1,max(L,1e-5),max(am*am,.42)*smoothstep(.10,.30,el));vC=b_c;vE=vec4(b_d.zw,exp(-L*L/(2.4*r0*r0)),exp(-L*L/(2.4*r1*r1)));vD=vec4(b_d.xy,mn,el);vec3 p=b_b.xyz+s*vQ.x+u*vQ.y;vZ=dot(p-uEye,uFw);gl_Position=vG.w<.2?vec4(2.,2.,2.,1.):uVP*vec4(p,1.);}`;
const FS_BEAD =
  GLSL_POOL +
  `in vec2 vQ;in float vZ;flat in vec4 vG;flat in vec4 vC;flat in vec4 vD;flat in vec4 vE;
void main(){float L=vG.z,t=clamp(vQ.y/L,0.,1.);
 // two drops on a thread keep their roundness, and between them the thread goes thin, the thinner the further it is drawn. At either end it has just the width it is told
 // there, or a thread made of short pieces has steps in it
 float a1=t*L,a0=L-a1,th=max(min(vG.x,vG.y)*(1.-vC.w),vD.z*.8),r=min(th+(vG.x-th)*clamp((exp(-a0*a0/(2.4*vG.x*vG.x))-vE.z)/max(1.-vE.z,1e-4),0.,1.)+(vG.y-th)*clamp((exp(-a1*a1/(2.4*vG.y*vG.y))-vE.w)/max(1.-vE.w,1e-4),0.,1.),max(vG.x,vG.y));
 if(vC.w<0.)r=mix(vG.y,vG.x,t)*(.50+.62*sqrt(4.*t*(1.-t)+.03)); // alone: full in the middle, drawn to a point at its ends
 r*=1.+vD.y*sin(vQ.y/(r*1.9)+vD.x*40.);
 vec2 e=vec2(vQ.x,vQ.y-a1)/(r*WIDE);float x=dot(e,e);if(x>=1.)discard;float sz=lz(texture(uZ,(gl_FragCoord.xy+uOf)/uRes).r);float s=clamp((sz-vZ)/(r*1.2)+.7,0.,1.);if(s<=0.)discard;
 float f=(1.-x)*(1.-x)*vG.w*s,mx=vC.x*smoothstep(1.,.35,abs(vQ.x/r-(mix(vE.y,vE.x,t)*1.5-.75))/(.22+.55*vC.x));put(f,r,vZ,vC.z,mx,vC.y,vec2(0.));}`;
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
const FILM_CELL = 0.046; // metres from one hole to the next
// a film: a net of points thrown by the edge, each row at its own moment (Spill.cast)
const VS_FILM = `layout(location=0) in vec4 f_a;layout(location=1) in vec4 f_b;layout(location=2) in vec4 f_c;layout(location=3) in vec4 f_d;uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uFw;out vec3 vW;out vec4 vA;out vec4 vB;out vec3 vN;out float vZ;out float vH;out float vF;
// a: place, half thickness. b: along the stroke and out from the wound (metres), how far it has opened, how far in from its ends (metres). c: normal, seed. d: metres from its front, from its root, heat, finger
void main(){vW=f_a.xyz;vF=f_d.w;vA=f_b;vB=vec4(f_d.xyz,f_c.w);vN=f_c.xyz;vH=f_a.w;vZ=dot(vW-uEye,uFw);gl_Position=uVP*vec4(vW,1.);}`;
const FS_FILM =
  GLSL_POOL +
  `in vec3 vW;in vec4 vA;in vec4 vB;in vec3 vN;in float vZ;in float vH;in float vF;uniform sampler2D uCell;uniform sampler2D uCau;uniform vec3 uR;uniform vec3 uU;uniform vec4 uWeb;uniform float uPull; // cells to a metre, share of the second colour, froth, thick
// the lesser of the two, without a corner where they meet: its own skin pulls a torn edge round
float sm(float a,float b){float h=max(.18-abs(a-b),0.)/.18;return min(a,b)-h*h*.045;}
void main(){float sz=lz(texture(uZ,(gl_FragCoord.xy+uOf)/uRes).r);float soft=clamp((sz-vZ)*40.+.6,0.,1.);if(soft<=0.)discard;float sd=vB.w,op=vA.z;
 vec2 q=vA.xy*vec2(1.+uPull*.5,1.-uPull*.78)*uWeb.x*.125+vec2(sd*7.3,sd*3.1);vec4 c=texture(uCell,q),c2=texture(uCell,q.yx*2.3+vec2(.31,sd));vec2 dx=dFdx(q),dy=dFdy(q);float px=max(length(dx),length(dy))*8.; // a pixel, in cells
 // a round hole opens in the middle of each cell, in its own time, until the holes meet: a net is left. Its threads part where they are thinnest, and what is
 // left at the corners is drops. Small holes come first where it is thin
 float at=.04+.44*c.z,wl=max(.085+uPull*.05,px*.8)*(1.-smoothstep(.56+uPull*.2,.80+uPull*.2,op)),m=max(c.y/.6-1.02*smoothstep(at,at+.42,op),wl-c.x)+.10*(1.-step(at,op));
 float a2=.10+.60*c2.z;m=sm(m,(c2.y/.6-.62*smoothstep(a2,a2+.34,op)+.08*(1.-step(a2,op)))*.43);
 // it runs out in fingers at the front, is ragged at its ends, and tears off at the root
 vec2 g=vec2(vA.x*uWeb.x*.125,sd*5.7);float all=vB.x+vB.y+.001,n0=textureLod(uCell,g*1.6,2.).w,n2=textureLod(uCell,g*.9+vec2(.3,vA.y*1.2),2.).w,ff=(vB.x-all*(.02+.52*pow(1.-vF,1.4)+(n0-.5)*.22))*uWeb.x;
 float fe=(vA.w-.05*n2)*uWeb.x,fr=(vB.y-op*all*(.12+.75*max(n0-.35,0.)))*uWeb.x;
 m=sm(m,sm(ff,min(fe,fr)))-.5*smoothstep(.72,1.,op);if(m<-.03)discard; // and the last scraps of it draw in and are gone
 float f=clamp(EDGE+m*9.,0.,1.3)*soft;
 // thick in streaks the way it was drawn out, thin between them; what drew back from a hole lies round it as a rim
 float st=texture(uCau,vec2(vA.x*3.1+sd,vA.y*.55+sd*3.)).b*.6+texture(uCau,vec2(vA.x*8.3-sd,vA.y*1.6)).a*.4,bl=textureLod(uCell,q*1.7+.2,2.).w,th=.10+3.1*pow(clamp(st*1.05+bl*.75-.55,0.,1.),2.);
 float fw=1./uWeb.x,torn=smoothstep(.10,.45,op),rim=exp(-m*m*110.)*(.35+.65*torn)+.9*exp(-ff*ff*30.)*(.5+vF);vec3 V=normalize(uEye-vW),n=normalize(vN);if(dot(n,V)<0.)n=-n;
 float r=vH*th/max(dot(n,V),.3)+rim*uWeb.w*min(fw*.060,.0040)*(1.-.4*op)*(.6+.9*bl);
 vec2 w=(texture(uCau,vA.xy*vec2(3.7,1.7)+sd).ba-.5)*.9+(texture(uCau,vA.xy*vec2(9.1,4.3)-sd).ba-.5)*.7;
 // the second colour lies in it in streaks, drawn out the way it flew
 float mx=smoothstep(.62-.34*uWeb.y,.70-.22*uWeb.y,st)*step(.001,uWeb.y);
 vec2 nb=vec2(dot(n,uR),dot(n,uU))+w*.55;float fr2=uWeb.z*(.04+.13*th+.75*rim*(1.-.75*smoothstep(.5,.85,op)))*(.6+.4*torn);
 put(f,r,vZ,vB.z,mx,fr2,nb);}`;
// the liquid lit, once for every point of the picture
const FS_FLUID =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `in vec2 uv;out vec4 o;uniform sampler2D uF0;uniform sampler2D uF1;uniform sampler2D uSc;uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;uniform vec3 uMap;uniform vec3 uR;uniform vec3 uU;uniform vec3 uFw;uniform vec3 uLens;uniform vec3 uAb[2];uniform vec3 uNear[2];uniform vec3 uDeep[2];uniform vec4 uK;uniform vec4 uK2;uniform vec4 uK3;uniform vec3 uRimD[2];uniform vec3 uRimC[2];
#define EDGE .2035
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
// half the thickness, from how much there is: a lone drop comes out as a true ball, two that touch as one with a waist
float hh(vec4 a){return a.y/max(a.x,1e-3)*.01*sqrt(max(0.,(sqrt(a.x)-.4511)*1.8218));}
// red has nothing to live on in the light of the deep, so part of every light is taken as white
vec3 nt(vec3 c){return mix(c,dot(c,vec3(.30,.50,.20))*vec3(1.18,.98,.92),uK2.w);}
// uMap: how large a point of the gathered picture is beside one of this, and where in the picture that one begins (Spill.gather)
vec4 pt(vec2 q){vec4 a=textureLod(uF0,q/vec2(textureSize(uF0,0)),0.);
#ifdef LOW
 a.y*=2.5;a.z=a.z*12.+.3*a.x;
#endif
 return a;}
void main(){vec2 q=gl_FragCoord.xy*uMap.x-uMap.yz;vec4 a=pt(q);if(a.x<.02)discard;vec4 l=pt(q-vec2(1.,0.)),r=pt(q+vec2(1.,0.)),d=pt(q-vec2(0.,1.)),u=pt(q+vec2(0.,1.));
 vec2 gf=vec2(r.x-l.x,u.x-d.x)*.5*uMap.x;float al=clamp((a.x-EDGE)/max(length(gf),.03)+.5,0.,1.);if(al<=.004)discard;
 vec4 b=textureLod(uF1,q/vec2(textureSize(uF1,0)),0.)/a.x;
#ifdef LOW
 b.zw=b.zw*2.-1.;
#endif
 float z=a.z/a.x,px=z*uLens.z,rb=a.y/a.x*.01,h=max(hh(a),rb*.22);vec2 gh=vec2(hh(r)-hh(l),hh(u)-hh(d))*uMap.x/(2.*px),bn=b.zw;bn*=min(1.,.97/max(length(bn),1e-3));
 vec2 sc=gl_FragCoord.xy/uRes*2.-1.;vec3 D=normalize(uFw+uR*sc.x*uLens.x+uU*sc.y*uLens.y),V=-D,P=uEye+D*(z/dot(D,uFw));vec3 n=normalize(vec3(bn-gh,sqrt(1.-dot(bn,bn))+.02));vec3 N=normalize(uR*n.x+uU*n.y+V*n.z);
 float mx=clamp(b.x,0.,1.),T=1.25*h,nv=clamp(dot(N,V),.03,1.),dist=length(P-uEye);float mc=1.-pow(1.-mx,max(uK3.z,1.));vec3 ab=mix(uAb[0],uAb[1],mc),near=mix(uNear[0],uNear[1],mc),deep=mix(uDeep[0],uDeep[1],mc);float milk=mix(uK.x,uK.y,mx),fro=b.y;
 // what is behind it, bent by it, and robbed of its green and blue on the way through
 vec2 off=-n.xy*min(T*1.25/px,38.);vec2 su=(gl_FragCoord.xy+off)/uRes;if(lz(texture(uZ,su).r)<z-.05)su=gl_FragCoord.xy/uRes;vec3 bg=textureLod(uSc,clamp(su,.002,.998),0.).rgb;vec3 tr=exp(-ab*T);float op=1.-exp(-milk*T);
 // what is hardly wider than a point of the picture shows its light sides and its dark ones all at once, and the light ones count for more: spray is a brighter red than a pool
 float few=1.-smoothstep(1.,3.6,rb/px);vec3 c=mix(deep,near,exp(-T*950.))*(1.+1.05*few+.35*smoothstep(1.2,4.5,dist));float w=clamp(fro,0.,1.);c=mix(c,vec3(.72,.80,.78),w*.8);op=mix(op,1.,w*.75);
 // light on it, light through it
 float sh=visAt(P+V*.05);vec3 L0=nt(uLC*cookieSoft(P)*sh),am=nt(mix(uAmbD,uAmbU,N.y*.5+.5))*(.55+.45*sh)+nt(textureLod(uEnv,N,5.).rgb)*.7;float nl=dot(N,uL),wr=clamp((nl+.55)/1.55,0.,1.);
 float thin=exp(-T*260.);float hi=N.y*.5+.5;vec3 E=L0*(wr*wr*.46+.10*thin)+am*(.45+.6*hi)+vec3(.095,.083,.078)*(.25+1.15*hi*hi)*uK2.w*(1.-thin*.5),thr=L0*(.10+.55*pow(clamp(dot(D,uL)*.5+.5,0.,1.),4.))+am*.35;
 float al2=max(uK.z*uK.z,.012);{vec3 nx=dFdx(N),ny=dFdy(N);al2=sqrt(min(al2*al2+min(.5*(dot(nx,nx)+dot(ny,ny)),.10),1.));}
 vec3 sp=vec3(0.);{vec3 H=normalize(uL+V);float nl0=max(nl,0.);sp+=L0*nl0*min(dggx(max(dot(N,H),0.),al2)*vsm(nv,nl0,al2),18.)*fsch(vec3(uK2.z),max(dot(V,H),0.));}
 // the surface of the sea overhead is one wide bright light: whatever is wet shows it in a line along its upper side
 {float t=max(reflect(D,N).y,0.);t*=t;sp+=(nt(uAmbU)*1.15+L0*.2)*(t*t*t*(.04+.5*pow(1.-nv,3.))+.35*pow(t,14.))*smoothstep(.6,2.5,rb/px);}
 for(int i=0;i<uPN&&i<4;i++){vec3 lv=uPL[i].xyz-P;float d2=dot(lv,lv),Rr=uPL[i].w;if(d2>Rr*Rr)continue;lv/=sqrt(d2);float wn=clamp(1.-pow(d2/(Rr*Rr),2.),0.,1.);vec3 lc=nt(uPC[i].rgb)*wn*wn/(d2+.09);float n2=dot(N,lv),w2=clamp((n2+.55)/1.55,0.,1.);E+=lc*w2*w2*.34;thr+=lc*pow(clamp(dot(D,lv)*.5+.5,0.,1.),3.)*.5;
  vec3 h2=normalize(lv+V);n2=max(n2,0.);sp+=lc*n2*min(dggx(max(dot(N,h2),0.),max(al2,.03))*vsm(nv,n2,al2),14.)*fsch(vec3(uK2.z),max(dot(V,h2),0.));}
 for(int i=0;i<2;i++){vec3 lv=uRimD[i],h2=normalize(lv+V);float n2=max(dot(N,lv),0.);sp+=uRimC[i]*n2*(.3+.7*sh)*min(dggx(max(dot(N,h2),0.),max(al2,.06))*vsm(nv,n2,al2),6.)*fsch(vec3(uK2.z),max(dot(V,h2),0.))*.7;thr+=nt(uRimC[i])*pow(clamp(dot(D,lv),0.,1.),2.)*.16*(.3+.7*sh);}
 vec3 col=mix(bg*tr+near*thr*exp(-ab*T*.35)*(1.-exp(-milk*T*.8))*thin,c*E,op);
 if(uK3.y>.5){float sd=a.w/a.x;vec2 lq=vec2(dot(uL,uR),dot(uL,uU)),e=vec2(cos(sd*6.2832),sin(sd*6.2832))*.30;float near_=smoothstep(2.5,7.,rb/px),dk=smoothstep(.46,.22,length(n.xy-e)+.10*sin(sd*6.+n.x*5.))*near_,lit=smoothstep(-.1,.9,dot(n.xy,-lq/max(length(lq),.2)));col*=1.-.45*near_*smoothstep(.6,1.,length(n.xy));col+=near*(E*.30+thr*.8)*lit*lit*(1.-.7*dk);col*=1.-.86*dk;}
 float F=mix(uK2.z*1.6,uK2.z+(1.-uK2.z)*pow(1.-nv,5.),smoothstep(1.,7.,rb/px));vec3 en=textureLod(uEnv,reflect(D,N),.6+al2*3.).rgb*(.25+.75*sh);col=mix(col,en,clamp(F*1.25,0.,1.))+sp;
 // what glows of itself: metal that has not cooled, brightest where it is thick, dark where a skin has formed on it. And light, which gathers at its rims and in its thick
 // places, and is only a veil where it is thin
 float full=smoothstep(EDGE,.95,a.x),heat=clamp(a.w/a.x,0.,1.);if(uK2.y>.5){float k=heat*(.45+.55*full)*(.80+.35*smoothstep(.0002,.0022,T)),cr=smoothstep(.36,.70,texture(uCau,sc*3.1+b.zw*.4).b*.7+texture(uCau,sc.yx*9.7).a*.3+k*.62-.30);vec3 bb=vec3(1.,.04+.40*k*k,.13*k*k*k*k)*(.10*k+3.4*k*k*k*k);col=mix(col*vec3(.30,.27,.26)+bb*.04,bb,cr);}
 else if(uK.w>0.)col+=mix(near,vec3(1.),smoothstep(.0012,.007,T)*full*.55)*uK.w*mix(1.,uK3.x,mx)*(.025+.17*pow(1.-nv,2.)+.30*smoothstep(.0002,.0055,T))*full;
 float fg=exp(-pow(dist*uFogD*.45,1.2));al*=smoothstep(.14,.40,dist);o=vec4(col*al*fg,al*fg);}`;
// ───── the ground remembers. One window of ground follows the hero, x and z wrap, so nothing is ever copied when it moves. What is kept is not a picture but how
// thick the liquid lies at every point, of what colour, and how wet it still is. Colour, edge, shine and the round shoulder of a pool all follow from that, so
// drops that touch run together, and it all dries: the thin parts and the edges first, the thick places last
const STAIN_M = 16, // metres across
  STAIN_T = 4, // the thickest that can be told apart (mm)
  STAIN_W = 20, // numbers to a mark
  STAIN_HOT = -0.08; // how solid what is molten looks: less than nothing, which nothing else does. It does not dry but goes cold, and shows its crust
// a drop that struck (x the way it flew, in radii): a blunt body with a raised rim, drawn out and heaviest at the end it was going to, spines round its edge, a tail that ends
// in a drop of its own, and what it threw off. The larger it is the less it is one round thing. Gives back how much of the point it covers and how thick it lies. s: seed, lo: how long, tl: tail, sf: a pixel in radii, big: worth its small drops
const GLSL_DROP = `
float h(float n){return fract(sin(n*91.3458)*47453.5453);}vec2 nz(vec2 p){return texture(uCau,p).ba-.5;}
vec2 drop(vec2 p,float s,float lo,float tl,float sf,bool big){vec2 n=nz(p*.13+vec2(s*.37,s*.71)),m=nz(p*.41+vec2(s*.13,-s*.29));float x=p.x/lo,cv,t;vec2 e=vec2(x,p.y/(1.-tl*.5*smoothstep(-.2,1.1,x)));
 float an=atan(e.y,e.x),l=length(e),N=floor(9.+h(s)*13.),c=an/6.2831853*N+h(s+1.)*5.,id=mod(floor(c),N),f=fract(c)-.5,fw=mix(1.,smoothstep(-.3,.8,cos(an)),min(1.,tl*1.6));
 float gob=smoothstep(.30,.10,sf),d=.76+n.x*(.30+.45*gob)+m.x*(.20+.16*gob)+(.05+.55*pow(h(s+id*3.7),3.5))*fw*exp(-f*f*26.)-l;cv=smoothstep(-sf*.5,sf,d);float go=smoothstep(-.8,.9,x+m.y*.5)*min(1.,tl*1.8+.1);t=cv*(.26+.85*exp(-pow((d-.11)/.11,2.))*mix(1.,.35+1.15*go,min(1.,tl*2.))+.45*(1.-smoothstep(0.,.62,l))*h(s+5.)+.40*go*smoothstep(0.,.30,d));
 if(tl>.12){float L=lo*.5+.5*tl,q=(p.x-lo*.66)/L,y=p.y-m.y*.30*max(q,0.),W=.20*(1.-.82*q);float g=smoothstep(W+sf*.5,W-sf*.5,abs(y))*step(0.,q)*step(q,1.);g=max(g,smoothstep(.13+sf*.5,.13-sf*.5,length(vec2((p.x-lo*.66-L)*.6,y))));cv=max(cv,g);t=max(t,g*.6);}
 if(big)for(int i=0;i<11;i++){float fi=float(i),b=(h(s+fi*3.1)-.5)*mix(6.2,1.3,min(1.,tl*1.4)),g=h(s+fi*7.7);vec2 c2=vec2(cos(b)*lo,sin(b))*(1.02+1.25*g*g*(1.+.5*tl));float rr=.035+.15*h(s+fi*1.7)*h(s+fi*2.3);vec2 dq=p-c2,cn=normalize(c2);float al=dot(dq,cn),ac=dot(dq,vec2(-cn.y,cn.x));float q=smoothstep(rr+sf*.4,rr-sf*.4,length(vec2(al/(1.+tl*1.8+g*.5),ac)))*min(1.,rr/(sf*.4));cv=max(cv,q);t=max(t,q*.7);}
 return vec2(cv,t);}`;
// the second colour in the first, in soft threads (w: how much of it, g: a noise), and on oil the colours of a thin skin, in bands that follow how thick it lies (T, mm)
const GLSL_TWO = `
vec3 two(vec3 a,vec4 b,float g,float T){float w=b.w>1.5?b.w-2.:b.w;vec3 c=mix(a,b.rgb,w*smoothstep(-.02-.30*w,.10,g));if(b.w>1.5){float f=smoothstep(.02,.12,T)*exp(-T*1.5);vec3 i=.5+.5*cos(6.2832*(T*2.6+g*2.2)+vec3(0.,2.1,4.2));c=mix(c,c*.55+i*vec3(.42,.36,.44),f*.6);}return c;}`;
const VS_STAMP = `layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 d;layout(location=4) in vec4 e;uniform vec2 uO;out vec2 vQ;flat out vec4 vB;flat out vec4 vC;flat out vec4 vD;flat out vec4 vE;flat out float vP;
// a: x z radius angle. b: kind, seed, growth, how wet. c: colour, strength. d: how thick (mm), how fast it dries, long, tail. e: the second colour and its share. uO: metres across, metres to a texel
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float r=max(a.z,uO.y*.8);vP=uO.y/r;vQ=q*(b.x<.5&&vP<.34?2.6:1.5)*vec2(d.z,1.);vB=b;vC=c;vD=d;vE=e;if(b.x<.5)vD.x*=min(1.,a.z*a.z/(r*r));vec2 u=vec2(cos(a.w),sin(a.w));vec2 p=a.xy+(u*vQ.x+vec2(-u.y,u.x)*vQ.y)*r;gl_Position=vec4(p/uO.x*2.-1.,0.,1.);}`;
// o: colour and how thick it lies, both as roots, so that a thin skin still has colour in eight bits. w: how wet, how fast it dries, what it is (above a half: liquid, and how
// solid it looks; below: how deep it is cut), how much of the point it covers
const FS_STAMP = `in vec2 vQ;flat in vec4 vB;flat in vec4 vC;flat in vec4 vD;flat in vec4 vE;flat in float vP;layout(location=0) out vec4 o;layout(location=1) out vec4 w;uniform sampler2D uCau;
${GLSL_DROP}
${GLSL_TWO}
void main(){vec2 p=vQ;float s=vB.y*61.,k=vB.x,lo=vD.z,tl=vD.w,cv=0.,t=0.,hh=0.,sf=clamp(vP*1.1,.03,.9);vec2 n=nz(p*.13+vec2(s*.37,s*.71)),m=nz(p*.41+vec2(s*.13,-s*.29));float r=length(p);
 if(k<.5){vec2 g=drop(p,s,lo,tl,sf,vP<.34);cv=g.x;t=g.y;}
 else if(k<1.5){ // a pool, let out from the middle. Its edge is let in over two texels and a half: where it went from nothing to all in one, the line that the ground shader finds between them was a stair
  float d=vB.z*(1.+n.x*.9+m.y*.35)-r,e=clamp(d/(vP*2.5),0.,1.);cv=min(1.,e*9.);t=sqrt(clamp(d/.13,.05,1.));t=mix(min(t,-log(1.-.96*e)/(6.*vD.x)),t,smoothstep(.5,1.,e));}
 else if(k<2.5){ // paving giving way: jagged spokes, rings between them, a crushed heart
  float an=atan(p.y,p.x)/6.2831853*tl+m.x*.55*smoothstep(0.,1.,r)+n.x*.5;float j=floor(an),f=abs(fract(an)-.5)*6.2831853/tl*r;float len=.55+.8*h(s+mod(j+99.,tl));float ln=smoothstep(max(.030*(1.2-r/len)+.006,sf*.6),.0,f-.004)*step(r,len);
  float rg=0.;for(int i=0;i<3;i++){float R=.28+.26*float(i)+.10*h(s+j*3.+float(i));rg=max(rg,smoothstep(max(.022,sf*.6),.0,abs(r-R-n.y*.12))*step(.45,h(s+j*5.+float(i)*9.))*step(r,len));}
  t=max(ln,rg);hh=-t;t=max(t*.92,smoothstep(.34,.0,r+m.y*.3)*.55);}
 else if(k<3.5){float x=p.x/lo;float wd=(.10+.06*m.x)*(1.-x*x*.42);t=smoothstep(wd,wd*.3,abs(p.y+n.x*.10))*smoothstep(1.5,1.3,abs(x));hh=-t;} // a groove cut by an edge
 else if(k<4.5){ // a boot: heel and ball, printed only where the sole touched, thickest where it was squeezed out at the edge
  vec2 q=vec2(p.x/lo,p.y);float he=length((q-vec2(-.74,.02))/vec2(.40,.37)),ba=length((q-vec2(.40,.03))/vec2(.74,.47-.07*q.x)),ar=length((q-vec2(-.25,.12))/vec2(.40,.20))+.25*(1.-vB.z);float d=1.-min(min(he,ba),ar)+m.x*.34;vec2 g=nz(p*.9+s),g3=nz(p*vec2(.5,2.3)-s);
  float tr=smoothstep(.02,.26,abs(fract(q.x*4.2+q.y*q.y*.9+g.y*.35)-.5)+g.x*.34),on=smoothstep(-.20,.16,n.x+m.y*.8+g3.x*.6-.10+.34*vB.z);cv=smoothstep(0.,max(.16,sf),d)*on*mix(1.,tr,.92-.5*vB.z*smoothstep(.3,.0,d));t=cv*(.30+.75*exp(-d*d*50.)*vB.z+.5*max(0.,g3.y));}
 else if(k<5.5){t=smoothstep(1.15,.1,r+n.x*1.3+m.x*.6);} // scorch, silt, damp
 else if(k<7.5){ // a shower of the finest: many small drops, a few not so small, close together where it began and thin where it ends, each drawn out the way it flew, and at its
  // heart so many that they have run into one torn skin
  {vec2 u=p/vec2(lo,1.);vec2 g=nz(vec2(p.x*.09/lo+s*.31,p.y*.17-s*.17)),g2=nz(vec2(p.x*.24/lo-s*.11,p.y*.55+s*.23));float d=.50*vB.z-dot(u,u)*1.25+g.x*1.5+g2.x*1.0+g2.y*.5-.22;cv=smoothstep(0.,max(.10,sf),d);t=cv*(.20+.25*smoothstep(.0,.5,d));}
  for(int o=0;o<2;o++){float c=o==0?.31:.15;vec2 q=p/c+vec2(s*3.1+float(o)*7.7,s*1.7),ip=floor(q),fp=q-ip;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(i,j),id=ip+g;float a=h(id.x*1.31+id.y*17.7+s*.013),b=h(a*31.+id.x),e=h(b*57.+id.y);vec2 dq=(fp-g-.5-(vec2(a,b)-.5)*.8)*c,at=p-dq;float den=exp(-dot(at/vec2(lo,1.),at/vec2(lo,1.))*1.7)*(at.x<-lo*.75?.4:1.);if(e>den*vB.z)continue;
    float rr=c*(.08+.27*pow(h(e*83.+a),4.));dq.y+=dq.x*(b-.5)*.4;float hd=dq.x/(rr*(1.+tl*2.6+a*.6)),v=smoothstep(rr+sf*.4,rr-sf*.4,length(vec2(hd*rr,dq.y/(1.-.55*tl*smoothstep(-.4,1.,hd))))+(m.x+n.y)*rr*.7)*min(1.,rr/(sf*.35));cv=max(cv,v);t=max(t,v*(.45+.5*a));}}}
 else if(k<8.5){ // a string of it that fell across the floor (lo: half its length, in radii): it winds, is thick in beads and thin between, and parted here and there
  float x=p.x,wv=nz(vec2(x*.016+s*.37,s*.21)).x*2.4+nz(vec2(x*.055-s*.13,s*.47)).x*.9,b=nz(vec2(x*.046+s*.7,s*.31)).x+nz(vec2(x*.13-s*.3,s*.57)).x*.6,end=smoothstep(1.,.82,abs(x)/lo),wd=(.11+.75*pow(clamp(.5+b*1.5,0.,1.),3.))*end-.18*smoothstep(.02,-.08,b+.24*vB.z);
  float d=wd-abs(p.y-wv);cv=smoothstep(-sf*.35,sf*.6,d)*min(1.,.35+wd/(sf*.6));t=cv*(.40+.9*smoothstep(0.,.35,d));}
 else {float x=p.x/lo;vec2 g=nz(vec2(p.y*.55+s,p.x*.035)),g2=nz(vec2(p.y*1.7-s,p.x*.06));float wd=.60+.30*m.x-abs(p.y+n.x*.35);cv=smoothstep(0.,.16,wd)*smoothstep(1.45,.9,abs(x)+g.y*.6)*smoothstep(-.16,.10,g.x+g2.x*.6+.05);t=cv*(.25+1.1*max(0.,g2.y+.15)+.8*exp(-wd*wd*90.));} // something dragged: hair by hair, and pushed out to its sides
 bool wet=vD.y>0.;vec3 col=vC.rgb;
 if(wet){float a=sqrt(clamp(t*vD.x/${STAIN_T}.,0.,1.));if(a<.004)discard;float g=nz(p*vec2(.21/lo,.33)+s*.7).x+m.y*.5;col=two(col,vE,g,a*a*${STAIN_T}.);cv=min(1.,cv+.02);o=vec4(col*a,a);w=vec4(vB.w,vD.y,.62+.38*vC.w,1.)*cv;}
 else{t*=vC.w;if(k>3.5&&k<4.5)t=cv*vC.w;if(t<.004)discard;o=vec4(col*t,t);w=vec4(vB.w,0.,.5+.49*hh,1.)*t;}}`;
// how it looks where it lies. c: its colour, T: how thick (mm), b: how wet still, om: how solid it looks, set: one for wax and slag, which do not dry but set, n: a noise. A thin skin
// is bright and lets the stone through, a deep place is nearly black (what is red goes dark the soonest, and starts brighter, since little of the light down here is red; wax is as pale as ever). It dries from its edges in: first the shine goes, then the red. g: its shine, and how much of it is still wet
const GLSL_LAID = `
vec4 laid(vec3 c,float T,float b,float om,float set,float n,out vec2 g){float rd=smoothstep(0.,.08,c.r-c.g*2.-c.b),full=1.-exp(-T*mix(1.15,1.9,rd)),left=smoothstep(0.,.16,b-.60*(1.-full)-.04+n*.16);vec3 wet=c*mix(mix(1.22,1.75,rd),mix(mix(.36,.95,set),.45,rd),full),dry=(c*vec3(.46,.80,.95)+vec3(.0045,.0026,.0018))*mix(1.,.55,full);
 g=vec2(mix(.07+.32*set,1.,smoothstep(0.,.8,left)),left);return vec4(mix(mix(dry,c*mix(1.,.7,full),set),wet,left),om*(1.-exp(-T*mix(5.2,12.,rd)))*mix(mix(smoothstep(.15,.8,om)*.92,1.,set),1.,left));}`;
// what the ground shader is given: how it looks as it lies there now
const FS_LAID = `in vec2 uv;layout(location=0) out vec4 o;layout(location=1) out vec4 q;uniform sampler2D uA;uniform sampler2D uW;uniform sampler2D uCau;uniform float uN;
${GLSL_LAID}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(uA,i,0),w=texelFetch(uW,i,0);if(a.a<.004||w.a<.004){o=vec4(0.);q=vec4(0.,.5,0.,0.);return;}vec3 c=a.rgb/a.a,b=w.rgb/w.a;
 if(b.z<.56){o=a;q=vec4(b.x*a.a,.5+(b.z-.5)*a.a,0.,a.a);return;} // no liquid: soot, silt, a cut in the stone
 bool hot=b.z<.609;float T=a.a*a.a*${STAIN_T}.,set=hot?1.:step(.36,b.y);vec2 g;if(set>.5&&!hot){float r=texture(uCau,gl_FragCoord.xy*uN*5.).b*.45+texture(uCau,gl_FragCoord.xy*uN*13.+.3).b*.55;T=mix(T,2.7*smoothstep(.30,.66,r)+.35,smoothstep(.5,1.6,T));}vec4 l=laid(c*c,T,hot?0.:b.x,hot?1.:clamp((b.z-.62)/.38,0.,1.),set,texture(uCau,gl_FragCoord.xy*uN*.9).a-.5,g);
 o=vec4(sqrt(l.rgb)*l.a,l.a);q=vec4(g.x*l.a,.5+.5*min(1.,T/2.6)*mix(.45+.5*set,1.,g.y),hot?b.x*(.55+.45*smoothstep(.1,1.6,T))*l.a:0.,l.a);}`; // its blue is heat
// one patch of it dries on, where it lies thick much more slowly
const FS_DRY = `in vec2 uv;out vec4 o;uniform sampler2D uA;uniform sampler2D uW;uniform vec4 uO;void main(){vec4 w=texelFetch(uW,ivec2(gl_FragCoord.xy-uO.xy),0);if(w.a>.004){float k=w.g/w.a,a=texelFetch(uA,ivec2(gl_FragCoord.xy),0).a;w.r=max(0.,w.r-k*k*uO.z*w.a*mix(1.5,.18,1.-exp(-a*a*${STAIN_T}.*.9))+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uO.w)*43758.5453)-.5)*.0036);}o=w;}`;
// A pool that is still running: how thick it lies (mm), and how thick it ever lay. It runs from where it stands higher to where it stands lower, floor and all; a dry place is only
// taken once it stands high enough before it, as a drop on a table holds its edge; and a thin skin hardly runs at all, so what drains away leaves one behind
const FS_FLOW = `in vec2 uv;out vec4 o;uniform sampler2D uS;uniform sampler2D uH;uniform sampler2D uCau;uniform vec4 uQ[4];uniform vec4 uK;uniform vec4 uO; // uQ: x y, one over the square of its width, mm at every step. uK: mm of floor to one, texels, edge, flow. uO: place, metres across
float fl(ivec2 q){vec2 p=(uO.xy+(vec2(q)+.5)/uK.y*uO.z);vec4 n=texture(uCau,p*.83),m=texture(uCau,p*2.9);return -texelFetch(uH,q,0).r*uK.x+(n.b-.5)*5.+(m.a-.5)*2.2;}
float ed(ivec2 q){vec2 p=(uO.xy+(vec2(q)+.5)/uK.y*uO.z);return uK.z*(.45+1.1*texture(uCau,p*1.7+.3).b);}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 s=texelFetch(uS,q,0);float t0=s.r,h0=fl(q),e0=ed(q),sum=0.;int N=int(uK.y)-1;
 for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){if(i==0&&j==0)continue;ivec2 c=q+ivec2(i,j);if(c.x<0||c.y<0||c.x>N||c.y>N)continue;float t1=texelFetch(uS,c,0).r;if(t0<=.004&&t1<=.004)continue;float d=h0+t0-fl(c)-t1,k=uK.w*(i*j==0?1.:.5);
  if(d>0.){if(t0>.004&&(t1>.06||d>ed(c)))sum-=min(d*.5,t0)*k*smoothstep(.02,.75,t0);}else if(t1>.004&&(t0>.06||-d>e0))sum+=min(-d*.5,t1)*k*smoothstep(.02,.75,t1);}
 float a=0.;vec2 wp=uO.xy+(vec2(q)+.5)/uK.y*uO.z,wn=(texture(uCau,wp*.31).ba-.5)*2.3+(texture(uCau,wp*1.13+.4).ba-.5)*1.3;for(int i=0;i<4;i++){if(uQ[i].w<=0.)continue;vec2 g=(vec2(q)+.5-uQ[i].xy)*sqrt(uQ[i].z)+wn;a+=uQ[i].w*2.07*max(0.,exp(-dot(g,g))-.3)*1.43;}
 float t=max(0.,t0+sum+a);o=vec4(t,max(s.g,t),0.,1.);}`;
// and that pool laid into the window
const FS_POUR = `in vec2 uv;layout(location=0) out vec4 o;layout(location=1) out vec4 w;uniform sampler2D uS;uniform sampler2D uCau;uniform vec4 uO;uniform vec4 uC;uniform vec4 uC2;uniform float uDry; // uO: texel to pool, x y times z
${GLSL_TWO}
void main(){vec2 u=(gl_FragCoord.xy-uO.xy)*uO.z;if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))discard;
 // a cell is wet or it is dry, so its edge would come out as a stair: how much of the cells round here is wet is a smooth thing, and the edge lies where it is half of them
 int N=textureSize(uS,0).x;vec2 q=u*float(N)-.5,i0=floor(q),f=q-i0,e=1.-f;vec4 wx=vec4(e.x*e.x*e.x,4.-f.x*f.x*(6.-3.*f.x),4.-e.x*e.x*(6.-3.*e.x),f.x*f.x*f.x)/6.,wy=vec4(e.y*e.y*e.y,4.-f.y*f.y*(6.-3.*f.y),4.-e.y*e.y*(6.-3.*e.y),f.y*f.y*f.y)/6.;float on=0.,T=0.;
 for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec2 s=texelFetch(uS,clamp(ivec2(i0)+ivec2(i,j)-1,ivec2(0),ivec2(N-1)),0).rg;float w=wx[i]*wy[j]*smoothstep(.012,.05,s.g);on+=w;T+=w*max(s.r,min(s.g,.09));}
 if(on<.04)discard;T/=on;float ed=smoothstep(.12,.78,on);T=mix(min(T,-log(1.-.96*ed)/6.),T,smoothstep(.5,1.,ed));if(T<.004)discard;float a=sqrt(clamp(T/${STAIN_T}.,0.,1.)),g=texture(uCau,u*vec2(.9,.6)+uC2.r).b-.5+(texture(uCau,u*2.1+uC2.r*3.).a-.5)*.5;
 vec3 c=two(uC.rgb,uC2,g,T);o=vec4(c*a,a);w=vec4(1.,uDry,.62+.38*uC.w,1.);}`;
const Stains = {
  on: false,
  N: 1024,
  c: [1e6, 0], // the middle of the window
  max: 1536,
  n: 0,
  at: 0, // a ring of everything that was stamped, so a place looks the same when you come back to it
  pools: [],
  who: [], // what each mark is made of, if a boot could pick it up
  wells: Array.from({ length: 6 }, () => ({ x: 0, z: 0, ml: 0, t: -1, s: null })), // places where something keeps dripping
  slots: [], // pools that run
  parts: [],
  init() {
    const N = (this.N = [768, 1024, 2048][R.q]);
    this.max = [512, 1024, 1536][R.q];
    const side = o => texture({ w: N, h: N, ifmt: gl.RGBA8, wrap: gl.REPEAT, ...o });
    const two = (a, b) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, a.t, 0);
      if (b) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, b.t, 0);
      gl.drawBuffers(b ? [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1] : [gl.COLOR_ATTACHMENT0]);
      return f;
    };
    this.col = side({ levels: 6 }); // what the ground shader reads
    this.wet = side({});
    this.amt = side({ filter: gl.NEAREST }); // what is really there: how much, and how wet
    this.how = side({ filter: gl.NEAREST });
    this.f = two(this.col, this.wet);
    this.fa = two(this.amt, this.how);
    this.fw = two(this.how);
    this.mf = [];
    for (let l = 0; l < 6; l++) {
      this.mf[l] = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.mf[l]);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.col.t, l);
      gl.clearBufferfv(gl.COLOR, 0, NOUGHT);
    }
    this.T = N / 8; // drying goes round in patches, one a frame
    this.bit = new Target(this.T, this.T, { color: { ifmt: gl.RGBA8 }, filter: gl.NEAREST });
    this.when = new Float32Array(64); // when each patch dried last,
    this.damp = new Float32Array(64).fill(-1); // and until when there is anything wet in it
    this.turn = 0;
    this.wetTill = -1;
    this.owed = []; // on a phone: what has changed and is not worked out yet (look)
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.clearBufferfv(gl.COLOR, 1, new Float32Array([0, 0.5, 0, 0]));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fa);
    gl.clearBufferfv(gl.COLOR, 0, NOUGHT);
    gl.clearBufferfv(gl.COLOR, 1, NOUGHT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.d = new Float32Array(this.max * STAIN_W); // see VS_STAMP
    this.tm = new Float32Array(this.max); // when it fell
    this.old = new Uint8Array(this.max); // remembered, but already lying there
    this.b = new Float32Array(256 * STAIN_W);
    this.vb = gl.createBuffer();
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.b.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 5; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, STAIN_W * 4, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    this.box = [1e9, 1e9, -1e9, -1e9]; // where new marks have fallen
    this.new_ = 0;
    this.slots.length = 0;
    if (caps.half) {
      const n = (this.pn = [128, 192, 256][R.q]),
        o = { color: { ifmt: gl.RGBA16F, fmt: gl.RGBA, type: gl.HALF_FLOAT } };
      for (let i = 0; i < [2, 4, 5][R.q]; i++) this.slots.push({ s: new Target(n, n, o), h: new Target(n, n, { color: false, depth: 'tex' }), p: null, x: 0, z: 0, M: 1, y: 0, awake: 0, src: new Float32Array(16), due: new Float32Array(4), q: 0, at: -1 });
      this.swap = new Target(n, n, o);
    }
    const P = R.P;
    P.laid = new Program('laid', FSV, FS_LAID);
    P.dry = new Program('dry', FSV, FS_DRY);
    if (caps.half) {
      P.flow = new Program('flow', FSV, FS_FLOW);
      P.pour = new Program('pour', FSV, FS_POUR);
    }
    Lying.init();
    this.on = true;
  },
  // kind: drop pool crack groove boot scorch drag. o: {blood | col, dir (radians the long way points), long, k strength, gloss, tail, grow, mm how thick}
  add(x, z, r, o = {}) {
    if (!this.on) return;
    const s = o.blood ? spillOf(o.blood) : null,
      kind = STAIN_KIND[o.kind || 'drop'],
      j = this.at,
      i = j * STAIN_W,
      d = this.d,
      as = s && lies(s),
      c = o.col || (s ? (s.hot && s.c2) || as.col : [0.01, 0.01, 0.01]), // what is molten is stamped as the crust it will be, and its heat shows through
      c2 = (as && as.c2) || c,
      long = o.long || 1,
      wet = s && !s.dust && (kindWet(o.kind) || kind === 4 || kind > 6),
      e = r * 2.7 * long;
    (this.hy = this.hy && this.hy.length === this.max ? this.hy : new Float32Array(this.max))[j] = o.y === undefined ? World.ref : o.y; // on which floor
    this.who[j] = s && kindWet(o.kind) ? s : null;
    this.tm[j] = G.time;
    this.old[j] = 0;
    this.at = (this.at + 1) % this.max;
    this.n = min(this.max, this.n + 1);
    this.new_ = min(this.new_ + 1, this.max);
    d[i] = x;
    d[i + 1] = z;
    d[i + 2] = r;
    d[i + 3] = o.dir === undefined ? random() * TAU : o.dir;
    d[i + 4] = kind;
    d[i + 5] = o.seed === undefined ? random() : o.seed;
    d[i + 6] = o.grow === undefined ? 1 : o.grow;
    d[i + 7] = wet ? 1 : o.gloss === undefined ? (s ? 1 - (s.rough || 0.08) : 0) : o.gloss;
    for (let k = 0; k < 3; k++) {
      d[i + 8 + k] = Math.sqrt(sat(c[k]));
      d[i + 16 + k] = Math.sqrt(sat(c2[k]));
    }
    d[i + 11] = wet ? stainSolid(s) * (kind === 4 || kind === 9 ? 1 : o.k === undefined ? 1 : o.k) : o.k === undefined ? (s ? 0.35 + 0.65 * s.op : 1) : o.k;
    d[i + 12] = o.mm || (kind === 1 ? 1.7 : kind === 4 ? 1.1 * (o.k === undefined ? 1 : o.k) : kind === 9 ? 0.55 * (o.k === undefined ? 1 : o.k) : 0.42) * ((s && s.thick) || 1);
    d[i + 13] = wet ? stainDries(s) : 0;
    d[i + 14] = long;
    d[i + 15] = o.tail === undefined ? (kind === 2 ? 11 : 0) : o.tail;
    d[i + 19] = as && as.c2 ? stainShare(s, as.c2) : 0;
    const B = this.box;
    B[0] = min(B[0], x - e);
    B[1] = min(B[1], z - e);
    B[2] = max(B[2], x + e);
    B[3] = max(B[3], z + e);
    if (wet) this.wetTill = max(this.wetTill, G.time + s.dry * 2);
    return i;
  },
  // is there something wet lying here that a boot would pick up? (the newest marks only)
  at_(x, z) {
    for (const p of this.pools) if (hyp(p.x - x, p.z - z) < p.r * 0.95 && G.time - p.born < p.blood.dry * 0.8 + p.time) return p.blood;
    for (let j = 1; j <= min(this.n, 90); j++) {
      const m = (this.at - j + this.max) % this.max,
        i = m * STAIN_W;
      if (this.who[m] && this.d[i + 2] > 0.06 && G.time - this.tm[m] < this.who[m].dry * 0.5 && hyp(this.d[i] - x, this.d[i + 1] - z) < this.d[i + 2] * 0.8) return this.who[m];
    }
    return null;
  },
  // a pool that spreads over some seconds
  pool(x, z, r, blood, time = 4, litres = 0, y = World.ref) {
    if (!this.on) return null;
    const s = spillOf(blood),
      V = litres || PI * r * r * 1.6;
    if (s.dust) {
      // powder does not run together: it lies as it fell, in drifts
      for (let i = 0; i < 5; i++) {
        const a = random() * TAU,
          l = r * 0.7 * sqrt(random());
        this.add(x + sin(a) * l, z + cos(a) * l, r * rnd(0.35, 0.6), { kind: 'spray', blood: s, long: rnd(1, 1.7), mm: 0.5, grow: rnd(0.7, 1) });
      }
      return null;
    }
    for (const p of this.pools)
      if (p.blood.is === s.is && p.t < p.time + 30 && hyp(p.x - x, p.z - z) < p.r * 0.8 + r * 0.3 && abs(p.y - y) < 1.6) {
        // more runs into the one that is there
        p.from = p.out;
        p.V += V;
        p.t0 = p.t;
        p.time = p.t + time;
        p.to = min(1.3, Math.sqrt(p.V / (PI * 1.6)));
        this.wake(p);
        return p;
      }
    if (this.pools.length > 11) this.pools.shift();
    const p = { x, z, y, r: 0.02, to: r, blood: s, t: 0, t0: 0, time, seed: random(), next: 0, V, out: 0, from: 0, born: G.time, slot: null };
    this.pools.push(p);
    this.wake(p);
    return p;
  },
  // give it a patch of floor to run on. What is molten lies where it was poured: it must burn where it is seen to be (foes/scald.js)
  wake(p) {
    if (!this.slots.length || p.blood.hot) return;
    let q = p.slot && p.slot.p && p.slot.k === p.blood.is ? p.slot : null;
    // the same patch as a pool beside it, if it is the same stuff: then the two can meet
    if (!q) for (const o of this.slots) if (o.p && o.k === p.blood.is && max(abs(o.x - p.x), abs(o.z - p.z)) < o.M * 0.5 - min(p.to, 0.5) * 0.9 && o.q < 4 && abs(o.y - p.y) < 1.2) q = o;
    if (!q) {
      for (const o of this.slots) if (!q || !o.p || (q.p && o.at < q.at)) q = o;
      if (q.p) this.leave(q);
      q.p = p;
      q.k = p.blood.is;
      q.M = clamp(2.7 * p.to + 0.7, 1.5, 3.6);
      q.x = p.x;
      q.z = p.z;
      q.y = World.height(p.x, p.z, p.y);
      q.fresh = true;
      q.q = 0;
      q.due.fill(0);
      q.src.fill(0);
      for (const o of this.pools) if (o.slot === q) o.slot = null;
    }
    if (p.slot !== q) {
      p.slot = q;
      p.lane = min(q.q++, 3);
      const n = this.pn,
        w = max(1.6, ((0.018 + 0.34 * min(0.8, max(0, p.to - 0.06))) / q.M) * n); // out of a hole, or out from under all of a body
      q.src[p.lane * 4] = ((p.x - q.x) / q.M + 0.5) * n;
      q.src[p.lane * 4 + 1] = ((p.z - q.z) / q.M + 0.5) * n;
      q.src[p.lane * 4 + 2] = 1 / (w * w);
    }
    q.at = G.time;
    q.awake = 1;
  },
  // its patch is needed by another: what lies there stays, and is remembered as a plain round pool
  leave(q) {
    for (const p of this.pools)
      if (p.slot === q) {
        const i = this.add(p.x, p.z, p.r, { kind: 'pool', blood: p.blood, seed: p.seed, dir: p.seed * 6, grow: 0.86 });
        this.old[i / STAIN_W] = 1;
        this.tm[i / STAIN_W] = p.born + p.time;
        p.slot = null;
      }
    q.p = null;
  },
  // something has dripped here. Where it keeps dripping a pool comes of it. True: it fell into one
  feed(x, z, ml, s, y = World.ref) {
    if (!s.hold || s.lift !== undefined || !this.on) return false;
    for (const p of this.pools)
      if (p.blood.is === s.is && hyp(p.x - x, p.z - z) < p.r * 0.9 && abs((p.y === undefined ? y : p.y) - y) < 1.6) {
        if (p.slot) {
          p.V += ml / 1000;
          p.slot.due[p.lane] += ml / 1000;
          p.slot.awake = max(p.slot.awake, 0.6);
          p.slot.at = G.time;
          p.out += ml / 1000;
          p.r = max(p.r, min(1.3, Math.sqrt(p.out / (PI * 1.7))));
        }
        return true;
      }
    let w = this.wells[0];
    for (const o of this.wells) {
      if (o.s === s && G.time - o.t < 4 && hyp(o.x - x, o.z - z) < 0.16 && abs(o.y - y) < 1.6) {
        o.x += (x - o.x) * 0.1;
        o.z += (z - o.z) * 0.1;
        o.t = G.time;
        o.ml += ml;
        if (o.ml > 16) {
          this.pool(o.x, o.z, 0.06, s, 0.7, o.ml / 1000, o.y);
          o.ml = 0;
          o.t = -9;
        }
        return false;
      }
      if (o.t < w.t) w = o;
    }
    w.x = x;
    w.y = y;
    w.z = z;
    w.s = s;
    w.t = G.time;
    w.ml = ml;
    return false;
  },
  put(d, j, n, x0, z0) {
    // copy a mark into the batch, shifted to where the window shows it, and as dry as it is by now
    const o = n * STAIN_W,
      i = j * STAIN_W;
    for (let k = 0; k < STAIN_W; k++) this.b[o + k] = d[i + k];
    this.b[o] = x0;
    this.b[o + 1] = z0;
    if (d[i + 13]) this.b[o + 7] = max(0, 1 - (G.time - this.tm[j]) * d[i + 13] * d[i + 13]);
  },
  draw(n) {
    if (!n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.b, 0, n * STAIN_W);
    R.P.stamp.use().set('uO', STAIN_M, STAIN_M / this.N).set('uCau', TEX.cau);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  },
  // there is something wet in this box until then. Counted in windows: the whole of it is one across
  wets(x, y, w, h, till) {
    if (till < G.time) return;
    for (let b = floor(max(0, y) * 8), e = min(7, floor((y + h) * 8)); b <= e; b++)
      for (let a = floor(max(0, x) * 8), f = min(7, floor((x + w) * 8)); a <= f; a++) {
        const i = b * 8 + a;
        if (this.damp[i] < G.time) this.when[i] = G.time;
        this.damp[i] = max(this.damp[i], till);
      }
  },
  // m marks from place `from` in the ring, only where they touch the box. all: also those that already lie there
  stamp(from, m, bx0, bz0, bx1, bz1, all) {
    const S = STAIN_M,
      d = this.d;
    let n = 0;
    for (let q = 0; q < m; q++) {
      const j = (from + q + this.max) % this.max,
        i = j * STAIN_W,
        r = max(0.02, d[i + 2]) * 2.7 * max(1, d[i + 14]),
        x = d[i],
        z = d[i + 1];
      if (x + r < bx0 || x - r > bx1 || z + r < bz0 || z - r > bz1 || (!all && this.old[j])) continue;
      if (World.dk.size && abs(World.height(x, z, this.lev) - World.height(x, z, this.hy[j])) > 0.6) continue; // it lies under this floor, or over it
      const u = ((x % S) + S) % S,
        v = ((z % S) + S) % S;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const p = u + a * S,
            q = v + b * S;
          if (p + r < 0 || p - r > S || q + r < 0 || q - r > S) continue;
          this.put(d, j, n++, p, q);
          if (d[i + 13]) this.wets((p - r) / S, (q - r) / S, (2 * r) / S, (2 * r) / S, this.tm[j] + 2 / (d[i + 13] * d[i + 13]));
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
      if (p.t > p.time) {
        p.t += dt;
        continue;
      }
      p.t += dt;
      const f = 1 - exp((-3.2 * (p.t - p.t0)) / max(0.05, p.time - p.t0)),
        V = p.from + (p.V - p.from) * f;
      if (p.slot) {
        p.slot.due[p.lane] += max(0, V - p.out);
        p.slot.awake = 1;
      }
      p.out = V;
      const r = Math.sqrt(V / (PI * 1.6));
      if (p.slot) p.r = r;
      else if (r > p.r + 0.012 || (p.t > p.next && r > p.r + 0.004)) {
        p.r = r;
        p.next = p.t + 0.12;
        const i = this.add(p.x, p.z, r, { kind: 'pool', blood: p.blood, seed: p.seed, dir: p.seed * 6, grow: 0.86 });
        if (i !== undefined && p.last !== undefined && this.d[p.last + 4] === 1 && this.d[p.last + 5] === this.d[i + 5]) this.d[p.last + 2] = 0; // only the last outline need be remembered
        p.last = i;
      }
      this.wetTill = max(this.wetTill, G.time + p.blood.dry * 5);
    }
    // the two newest that are still hot, or are light themselves, light what is round them
    for (let j = this.pools.length - 1, n = 0; j >= 0 && n < 2; j--) {
      const p = this.pools[j],
        b = p.blood,
        k = b.hot || b.glow > 2 ? sat(1.15 - p.t / (p.time + b.dry * 0.8)) : 0;
      if (k < 0.05 || p.r < 0.15) continue;
      n++;
      const c = b.hot ? POOL_HOT : b.col,
        e = k * k * (b.hot ? 1 : 1.3);
      G.light([p.x, World.height(p.x, p.z, p.y) + 0.3, p.z], [c[0] * e, c[1] * e, c[2] * e], 2.4 + p.r * 2, 0.06);
    }
  },
  // how the floor lies under a patch: the world seen from straight above
  floor(q) {
    const M = q.M,
      top = q.y + (q.up || 0.35),
      m = this.fm || (this.fm = m4());
    m.fill(0);
    m[0] = m[9] = 2 / M;
    m[12] = (-q.x * 2) / M;
    m[13] = (-q.z * 2) / M;
    m[6] = -2 / FLOOR_D;
    m[14] = (2 * top) / FLOOR_D - 1;
    m[15] = 1;
    q.h.bind();
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const put = s => {
      const whole = s.kind === 'terr' || s.kind === 'plain';
      if ((!whole && s.kind !== 'inst') || (s.c && hyp(s.c[0] - q.x, s.c[2] - q.z) - s.rad > M * 0.75) || (q.skip || NO_DAM).test(s.name || '') || /gravel|kelp|bones|chain/.test(s.name || '')) return;
      const p = (whole ? R.P.dplain : R.P.dinst).use();
      R.share(R.cam.pos, true);
      p.set('uVP', m);
      if (whole) p.set('uM', s.m || (R._id = R._id || m4()));
      R.mesh(p, s.mesh);
      const far = s.vao2 && s.mesh.k2 && (q.skip || !/slab|step|stair|tile|works/.test(s.name || '')) ? 1 : 0; // a pool runs along the joints of the paving; of all else the coarse body will do
      s.mesh.draw(far ? s.vao2 : s.vao, s.n, far);
    };
    for (const s of R.statics) put(s);
    if (R.tiles) for (const t of R.tiles.values()) for (const s of t.statics) put(s);
    gl.disable(gl.DEPTH_TEST);
  },
  // the pools that run, run on: two of them as fast as they can, any others by turns
  flow(step) {
    let busy = 0,
      floors = 0;
    this.tick = (this.tick || 0) + 1;
    for (let j = 0; j < this.slots.length; j++) {
      const q = this.slots[j];
      if (!q.p || q.awake <= 0) continue;
      q.dt = min(0.2, (q.dt || 0) + step);
      if (++busy > 2 && !q.fresh && (this.tick + j) % 3) continue;
      if (R.q < 2 && q !== this.next_) continue; // one of them a turn on a phone (flush)
      if (q.fresh && floors++) continue; // the floor under one new pool is enough for one picture
      const n = this.pn,
        dt = q.dt;
      q.dt = 0;
      if (q.fresh) {
        q.fresh = false;
        this.floor(q);
        q.s.bind();
        gl.clearBufferfv(gl.COLOR, 0, NOUGHT);
      }
      gl.disable(gl.BLEND);
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.DEPTH_TEST);
      const I = q.awake > 0.7 && R.q > 1 ? 4 : 2, // (each is a pass)
        a = q.M / n; // a texel
      for (let i = 0; i < 4; i++) {
        // litres over the round place it wells up in, as millimetres at every step
        const w = q.src[i * 4 + 2],
          go = q.due[i] * min(1, dt * 7);
        q.due[i] -= go;
        q.src[i * 4 + 3] = w ? (go * w) / (PI * a * a) / I : 0;
      }
      const p = R.P.flow.use();
      p.set('uH', q.h.d)
        .set('uCau', TEX.cau)
        .set('uQ', q.src)
        .set('uK', FLOOR_D * 1000, n, 1.35 * (q.p.blood.thick > 1 ? 1.5 : 1), 0.115)
        .set('uO', q.x - q.M / 2, q.z - q.M / 2, q.M, 0);
      for (let i = 0; i < I; i++) {
        (i & 1 ? q.s : this.swap).bind();
        p.set('uS', i & 1 ? this.swap.c : q.s.c);
        fsTri();
      }
      if (q.due[0] + q.due[1] + q.due[2] + q.due[3] < 1e-4) q.awake -= dt * 0.35;
      this.lay(q);
      const e = q.M / 2;
      this.look(q.x - e, q.z - e, q.x + e, q.z + e);
    }
  },
  // a running pool goes into the window
  lay(q) {
    const e = q.M / 2,
      b = q.p.blood,
      as = lies(b),
      c2 = as.c2 || as.col,
      c = b.hot ? c2 : as.col;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fa);
    gl.viewport(0, 0, this.N, this.N);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    const p = R.P.pour.use();
    p.set('uS', q.s.c)
      .set('uCau', TEX.cau)
      .set('uC', Math.sqrt(c[0]), Math.sqrt(c[1]), Math.sqrt(c[2]), stainSolid(b))
      .set('uC2', Math.sqrt(c2[0]), Math.sqrt(c2[1]), Math.sqrt(c2[2]), b.c2 ? stainShare(b, c2) : 0)
      .set('uDry', stainDries(b));
    const px = this.N / STAIN_M;
    this.pieces(q.x - e, q.z - e, q.x + e, q.z + e, (x, y, w, h, ox, oz) => {
      gl.scissor(x, y, w, h);
      this.wets(x / this.N, y / this.N, w / this.N, h / this.N, G.time + b.dry * 5);
      p.set('uO', (q.x - e) * px - ox, (q.z - e) * px - oz, 1 / (q.M * px), 0);
      fsTri();
    });
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.SCISSOR_TEST);
  },
  // the parts of the window a box of ground is in, as texels: it may lie across its seams. ox, oz: what to add to a texel to have it counted from the world's middle
  pieces(x0, z0, x1, z1, go) {
    const N = this.N,
      k = N / STAIN_M,
      h = STAIN_M / 2;
    const a0 = floor(max(x0, this.c[0] - h) * k),
      b0 = floor(max(z0, this.c[1] - h) * k),
      a1 = Math.ceil(min(x1, this.c[0] + h) * k),
      b1 = Math.ceil(min(z1, this.c[1] + h) * k);
    if (a1 <= a0 || b1 <= b0) return;
    gl.enable(gl.SCISSOR_TEST);
    for (let b = b0; b < b1; ) {
      const v = ((b % N) + N) % N,
        m = min(b1 - b, N - v);
      for (let a = a0; a < a1; ) {
        const u = ((a % N) + N) % N,
          l = min(a1 - a, N - u);
        go(u, v, l, m, a - u, b - v);
        a += l;
      }
      b += m;
    }
  },
  // work out how a box of ground looks now. A phone notes it down and does all of them in one go (flush)
  look(x0, z0, x1, z1) {
    const m = R.q < 2 ? this.owed : this.parts;
    if (R.q > 1) m.length = 0;
    this.pieces(x0, z0, x1, z1, (x, y, w, h) => m.push(x, y, w, h));
    if (R.q > 1) this.laid(m);
  },
  laid(m) {
    const N = this.N;
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.viewport(0, 0, N, N);
    gl.enable(gl.SCISSOR_TEST);
    R.P.laid.use().set('uA', this.amt).set('uW', this.how).set('uCau', TEX.cau).set('uN', 1 / 512);
    for (let i = 0; i < m.length; i += 4) {
      gl.scissor(m[i], m[i + 1], m[i + 2], m[i + 3]);
      fsTri();
    }
    gl.disable(gl.SCISSOR_TEST);
    // and the smaller pictures of it, only there. For a phone each of those would be a pass of its own that loads and stores the whole of it: there the card
    // makes all of them in one go, once for everything that has changed since (flush)
    if (R.q < 2) {
      this.stale = true;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return;
    }
    for (let l = 1; l < 6; l++) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.mf[l - 1]);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.mf[l]);
      const s = 1 << l,
        t = N >> l;
      for (let i = 0; i < m.length; i += 4) {
        const a = floor(m[i] / s),
          b = floor(m[i + 1] / s),
          c = min(t, Math.ceil((m[i] + m[i + 2]) / s)),
          d = min(t, Math.ceil((m[i + 1] + m[i + 3]) / s));
        gl.blitFramebuffer(a * 2, b * 2, c * 2, d * 2, a, b, c, d, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  },
  // before the picture is drawn
  flush(cx, cz, y = World.ref) {
    if (!this.on || !TEX.cau) return;
    Lying.look();
    // A phone's card loads and stores the whole of a target for every pass, however little of it is drawn. So there the work goes round in six pictures, of which two have nothing to do:
    // the pool that has waited longest runs on, and it and all new marks go into the window, in one pass (1); a patch dries (2); how all of that looks is
    // worked out, in one pass (3), and its smaller pictures are made (0). Nobody sees blood wait a tenth of a second
    const calm = R.q < 2,
      turn = calm ? (this.beat = ((this.beat || 0) + 1) % 6) : -1,
      step_ = calm ? 1.6 : 0.8;
    if (calm && !turn && this.stale) this.small();
    if (turn === 3 && this.owed.length) this.settle();
    // one picture holds one floor: the hero's. When he has come to another the marks of that one are drawn
    if (this.lev === undefined) this.lev = y;
    let moved = false;
    if (abs(y - this.lev) > 1.5 || (World.dk.size && !World.deck(cx, cz, y) !== !World.deck(cx, cz, this.lev))) {
      if ((this.levT = (this.levT || 0) + G.dt) > 0.25) (moved = World.dk.size > 0), (this.lev = y), (this.levT = 0);
    } else this.levT = 0;
    // most of what can be seen lies ahead of the hero
    const S = STAIN_M,
      N = this.N,
      e = Spill.ahead;
    cx += e[0] * 3.2;
    cz += e[1] * 3.2;
    const far = moved || abs(cx - this.c[0]) > S / 2 || abs(cz - this.c[1]) > S / 2,
      nx = far || abs(cx - this.c[0]) > step_ ? Math.round(cx) : this.c[0],
      nz = far || abs(cz - this.c[1]) > step_ ? Math.round(cz) : this.c[1],
      dt = clamp(G.time - (this.last || 0), 0, calm ? 0.2 : 0.1);
    if (turn < 0 || turn === 1) this.last = G.time;
    let run = false;
    for (const q of this.slots) if (q.p && q.awake > 0) run = true;
    if (!this.new_ && !run && nx === this.c[0] && nz === this.c[1] && !far && G.time > this.wetTill) return;
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    const blend = () => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fa);
        gl.viewport(0, 0, N, N);
        gl.enable(gl.BLEND);
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      },
      from = this.at - this.n,
      again = (x0, z0, x1, z1) => {
        // ground that has just come into the window
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fa);
        gl.disable(gl.BLEND);
        this.pieces(x0, z0, x1, z1, (x, y, w, h) => {
          gl.scissor(x, y, w, h);
          gl.clearBufferfv(gl.COLOR, 0, NOUGHT);
          gl.clearBufferfv(gl.COLOR, 1, NOUGHT);
        });
        blend();
        this.pieces(x0, z0, x1, z1, (x, y, w, h) => {
          gl.scissor(x, y, w, h);
          this.stamp(from, this.n, x0, z0, x1, z1, true);
        });
        gl.disable(gl.SCISSOR_TEST);
        for (const q of this.slots) if (q.p && !q.fresh && q.x + q.M / 2 > x0 && q.x - q.M / 2 < x1 && q.z + q.M / 2 > z0 && q.z - q.M / 2 < z1) this.lay(q);
        this.look(x0, z0, x1, z1);
      };
    if (!far && this.clean && !this.n && !run) {
      // not a drop has fallen yet: a window with nothing in it moves by itself
      this.c[0] = nx;
      this.c[1] = nz;
      return;
    }
    this.clean = far && !this.n;
    if (far) {
      this.c[0] = nx;
      this.c[1] = nz;
      again(nx - S / 2, nz - S / 2, nx + S / 2, nz + S / 2);
    } else {
      for (let ax = 0; ax < 2; ax++) {
        const to = ax ? nz : nx,
          was = this.c[ax];
        if (to === was) continue;
        const lo = to > was ? was + S / 2 : to - S / 2,
          hi = to > was ? to + S / 2 : was - S / 2;
        this.c[ax] = to;
        const a = this.c[0] - S / 2,
          b = this.c[1] - S / 2;
        ax ? again(a, lo, a + S, hi) : again(lo, b, hi, b + S);
      }
      if (this.new_ && turn < 0) {
        blend();
        this.stamp(this.at - this.new_, this.new_, nx - S / 2, nz - S / 2, nx + S / 2, nz + S / 2, false);
      }
    }
    const B = this.box;
    if (run && calm && turn === 1) {
      // the one that has waited longest, a new one first
      let w = null;
      for (const q of this.slots) if (q.p && q.awake > 0 && (!w || (q.fresh && !w.fresh) || (q.fresh === w.fresh && (q.when_ || 0) < (w.when_ || 0)))) w = q;
      for (const q of this.slots) if (q !== w && q.p && q.awake > 0) q.dt = min(0.2, (q.dt || 0) + dt);
      this.next_ = w;
      w.when_ = G.time;
    }
    if (run && (!calm || turn === 1)) this.flow(dt);
    if (this.new_ && turn === 1 && !far) {
      blend();
      gl.disable(gl.SCISSOR_TEST);
      this.stamp(this.at - this.new_, this.new_, nx - S / 2, nz - S / 2, nx + S / 2, nz + S / 2, false);
    }
    if (turn < 0 || turn === 1 || far) {
      if (this.new_ && !far) this.look(B[0], B[1], B[2], B[3]);
      B[0] = B[1] = 1e9;
      B[2] = B[3] = -1e9;
      this.new_ = 0;
    }
    if (G.time <= this.wetTill && (!calm || (turn === 2 && (this.lap = ((this.lap || 0) + 1) % 3) === 0))) this.dry(); // (a phone does a patch every third round: what dries takes most of a minute)
    if (far && calm) {
      this.settle();
      this.small();
    }
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  },
  // how everything looks that a phone has noted down
  settle() {
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    const m = this.parts;
    m.length = 0;
    for (const v of this.owed) m.push(v);
    this.owed.length = 0;
    this.laid(m);
  },
  small() {
    this.stale = false;
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D, this.col.t);
    gl.generateMipmap(gl.TEXTURE_2D);
  },
  dry() {
    // round the patches, but only to those with something wet in them
    let i = this.turn, k = 0;
    do i = (i + 1) & 63;
    while (this.damp[i] < G.time && ++k < 64);
    if (k > 63) return;
    this.turn = i;
    const T = this.T,
      x = (i & 7) * T,
      y = (i >> 3) * T,
      s = min(R.q < 2 ? 14 : 6, G.time - this.when[i]);
    if (s < 0.2) return;
    this.when[i] = G.time;
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fw);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.bit.f);
    gl.blitFramebuffer(x, y, x + T, y + T, 0, 0, T, T, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fw);
    gl.viewport(x, y, T, T);
    R.P.dry.use().set('uA', this.amt).set('uW', this.bit.c).set('uO', x, y, s, random() * 50);
    fsTri();
    if (R.q < 2) return void this.owed.push(x, y, T, T);
    const m = this.parts;
    m.length = 4;
    m[0] = x;
    m[1] = y;
    m[2] = m[3] = T;
    this.laid(m);
  },
  // forget it all (a new place, a new life)
  wipe() {
    this.n = this.at = this.new_ = 0;
    this.pools.length = 0;
    for (const q of this.slots) {
      q.p = null;
      q.awake = 0;
    }
    for (const w of this.wells) w.t = -1;
    this.c[0] = 1e6;
  },
};
const POOL_HOT = [2.2, 0.6, 0.1];
// What small things come to rest on. World.height is the ground that feet are reckoned on; the stones laid over it stand up to a hand higher, and a chip or an egg that lay on that
// ground would lie inside them, out of sight. So the floor round a fight is looked at from above now and then, as it is for a pool, and read back when the machine has it ready:
// nothing waits for it. Until then, and wherever nothing is known, it is World.height
// How high the floor lies where something is about to come to rest, with all that stands on it: slabs, steps, low stones. Worked out here, in the script, from the corners
// the meshes were made of (keep), a part of it a picture: the card is never asked. (It used to be drawn from above and read back: one question, and the script stood
// until the card's process had worked off everything sent before it, with every blow that threw something.)
const Lying = {
  N: 128,
  M: 6.4, // metres across
  h: null, // how high it lies, row by row
  x: 1e6,
  z: 0,
  y: 0, // and on which floor
  ask: null, // where somebody would like to know it
  wait: 0,
  when: -9,
  job: null, // a look that is being worked out
  ms: 0.4, // of a picture's time, at most
  skip: /anemone|branch|fan|tubes|spire|saint|candles|rib|pillar|ship|beacon|skull|portal|anchor|vertebra|link|gravel|kelp|bones|chain/, // nothing comes to rest on those
  init() {
    const N = this.N;
    this.h = new Float32Array(N * N).fill(-1e9);
    this.h2 = new Float32Array(N * N);
    this.v = new Float32Array(3 * 4096);
    this.job = this.ask = null;
    this.x = 1e6;
    this.when = -9;
  },
  // What the look needs of a mesh, kept beside it: the corners its coarse body uses, as they were baked (three numbers of sixteen bits), and its triangles. d: what the mesh
  // was made of (meshSteps). whole: ground, which is looked at as finely as it is drawn. A mesh nobody has kept is not there for the look, like those nothing comes to rest on
  keep(mesh, d, name = '', whole = false) {
    if (!mesh || !d || d.sk || !d.n || !d.k || this.skip.test(name)) return;
    const coarse = !whole && d.k2 > 0 && d.ix2, src = coarse ? d.ix2 : d.ix, k = coarse ? d.k2 : d.k, u = new Uint16Array(d.ab, 0, (d.n * d.st) >> 1), h = d.st >> 1;
    let p, ix, n = d.n;
    if (coarse) {
      // only the corners that body has
      const to = new Int32Array(d.n).fill(-1);
      n = 0;
      for (let i = 0; i < k; i++) if (to[src[i]] < 0) to[src[i]] = n++;
      p = new Uint16Array(n * 3);
      for (let i = 0; i < d.n; i++) {
        const j = to[i] * 3;
        if (j >= 0) (p[j] = u[i * h]), (p[j + 1] = u[i * h + 1]), (p[j + 2] = u[i * h + 2]);
      }
      ix = n > 65535 ? new Uint32Array(k) : new Uint16Array(k);
      for (let i = 0; i < k; i++) ix[i] = to[src[i]];
    } else {
      p = new Uint16Array(n * 3);
      for (let i = 0, o = 0, j = 0; i < n; i++, o += h, j += 3) (p[j] = u[o]), (p[j + 1] = u[o + 1]), (p[j + 2] = u[o + 2]);
      ix = src.slice(0, k);
    }
    mesh.low = { p, ix, n, k, lo: [d.lo[0], d.lo[1], d.lo[2]], s: d.ext / 65535, bins: null };
  },
  // something is about to fall here. The look itself waits three pictures: the one a blow lands in has enough to do, and nothing is down before the look is done
  near(x, z, y = World.ref) {
    if (max(abs(x - this.x), abs(z - this.z)) <= 1.8 && G.time - this.when <= 30 && abs(y - this.y) < 2.5) return;
    if (!this.ask) this.wait = 3;
    this.ask = [x, z, y];
  },
  at(x, z, y = World.ref) {
    const g = World.height(x, z, y),
      N = this.N,
      i = floor(((x - this.x) / this.M + 0.5) * N),
      j = floor(((z - this.z) / this.M + 0.5) * N);
    if (i < 0 || j < 0 || i >= N || j >= N) return g;
    const h = this.h[j * N + i];
    return h > g - 0.05 && h < g + 0.45 ? h : g;
  },
  // once a picture
  look() {
    if (!this.h) return;
    if (this.job) {
      const t = performance.now();
      let r = this.job.next();
      while (!r.done && performance.now() - t < this.ms) r = this.job.next();
      if (!r.done) return;
      const J = this.job;
      this.job = null;
      if (J.x === undefined) return; // (it was only sorting)
      [this.h, this.h2] = [this.h2, this.h];
      this.x = J.x;
      this.z = J.z;
      return;
    }
    if (!this.ask) return void (this.job = this.tidy());
    if (G.time - this.when < 1 || this.wait-- > 0) return;
    this.when = G.time;
    const [x, z, y] = this.ask;
    this.y = y;
    this.ask = null;
    this.job = this.work(x, z, World.height(x, z, y));
    this.job.x = x;
    this.job.z = z;
  },
  // The floor as it is drawn, seen from above: of all that lies between 0.6 m over the ground at (x, z) and FLOOR_D under that, the highest in each of N by N squares.
  // Ground and works whole, things that stand about by their coarse bodies
  *work(x, z, y) {
    const N = this.N, M = this.M, H = this.h2, top = y + 0.6, low = top - FLOOR_D, x0 = x - M / 2, z0 = z - M / 2, x1 = x0 + M, z1 = z0 + M;
    H.fill(y - 1);
    // who is near enough is asked first, in one go: the lists may change while the rest is worked out
    const L = [];
    const put = s => {
      const whole = s.kind === 'terr' || s.kind === 'plain';
      if ((!whole && s.kind !== 'inst') || !s.mesh || !s.mesh.low || (s.c && hyp(s.c[0] - x, s.c[2] - z) - s.rad > M * 0.75) || this.skip.test(s.name || '')) return;
      L.push(s);
    };
    for (const s of R.statics) put(s);
    if (R.tiles) for (const t of R.tiles.values()) for (const s of t.statics) put(s);
    yield;
    for (const s of L) {
      const W = s.mesh.low;
      if (s.kind !== 'inst') {
        const m = s.m;
        if (m && !(m[0] === 1 && m[5] === 1 && m[10] === 1 && m[1] === 0 && m[2] === 0 && m[4] === 0 && m[6] === 0 && m[8] === 0 && m[9] === 0)) {
          yield* this.body(W, H, top, low, x0, z0, m[0], m[4], m[8], m[12], m[1], m[5], m[9], m[13], m[2], m[6], m[10], m[14]);
          continue;
        }
        yield* this.ground(W, H, top, low, x0, z0, m ? m[12] : 0, m ? m[13] : 0, m ? m[14] : 0);
        continue;
      }
      const I = s.vao && s.vao.of, D = I && I.source, B = I && I.boxes;
      if (!D) continue;
      for (let i = 0; i < I.n; i++) {
        if (I.hidden && I.hidden[i]) continue;
        const b = i * 6, o = i * 16;
        if (B[b] + B[b + 3] < x0 || B[b] - B[b + 3] > x1 || B[b + 2] + B[b + 5] < z0 || B[b + 2] - B[b + 5] > z1 || B[b + 1] - B[b + 4] > top || B[b + 1] + B[b + 4] < low) continue;
        yield* this.body(W, H, top, low, x0, z0, D[o], D[o + 1], D[o + 2], D[o + 3], D[o + 4], D[o + 5], D[o + 6], D[o + 7], D[o + 8], D[o + 9], D[o + 10], D[o + 11]);
      }
    }
  },
  // one thing, where it stands (three rows of its matrix): all its corners, then its triangles
  *body(W, H, top, low, x0, z0, a, b, c, d, e, f, g, h, i, j, k, l) {
    const N = this.N, K = N / this.M, P = W.p, s = W.s, lx = W.lo[0], ly = W.lo[1], lz = W.lo[2], n = W.n;
    if (this.v.length < n * 3) this.v = new Float32Array(n * 3 + 3000);
    const V = this.v, ix = W.ix;
    for (let q = 0, o = 0; q < n; q++, o += 3) {
      const X = lx + P[o] * s, Y = ly + P[o + 1] * s, Z = lz + P[o + 2] * s;
      V[o] = (a * X + b * Y + c * Z + d - x0) * K;
      V[o + 1] = e * X + f * Y + g * Z + h;
      V[o + 2] = (i * X + j * Y + k * Z + l - z0) * K;
      if (q % 2048 === 2047) yield;
    }
    yield;
    for (let t = 0; t < W.k; t += 3) {
      const A = ix[t] * 3, B = ix[t + 1] * 3, C = ix[t + 2] * 3;
      this.tri(H, N, top, low, V[A], V[A + 1], V[A + 2], V[B], V[B + 1], V[B + 2], V[C], V[C + 1], V[C + 2]);
      if (t % 384 === 381) yield;
    }
    yield;
  },
  // ground and works stand where they were made (moved at most): only the triangles of the squares the look touches are gone through
  *ground(W, H, top, low, x0, z0, ox, oy, oz) {
    const N = this.N, K = N / this.M, P = W.p, s = W.s, lx = W.lo[0] + ox, ly = W.lo[1] + oy, lz = W.lo[2] + oz, ix = W.ix, C = 2;
    if (!W.bins && W.k > 6000) yield* this.sort(W);
    const tri = t => {
      const A = ix[t] * 3, B = ix[t + 1] * 3, E = ix[t + 2] * 3;
      this.tri(H, N, top, low, (lx + P[A] * s - x0) * K, ly + P[A + 1] * s, (lz + P[A + 2] * s - z0) * K, (lx + P[B] * s - x0) * K, ly + P[B + 1] * s, (lz + P[B + 2] * s - z0) * K, (lx + P[E] * s - x0) * K, ly + P[E + 1] * s, (lz + P[E + 2] * s - z0) * K);
    };
    const G_ = W.bins;
    if (!G_) {
      for (let t = 0; t < W.k; t += 3) {
        tri(t);
        if (t % 768 === 765) yield;
      }
      return;
    }
    const gx = x0 - W.lo[0] - ox - G_.ax, gz = z0 - W.lo[2] - oz - G_.az,
      i0 = max(0, floor(gx / C)), i1 = min(G_.w - 1, floor((gx + this.M) / C)), j0 = max(0, floor(gz / C)), j1 = min(G_.d - 1, floor((gz + this.M) / C));
    let n = 0;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++)
        for (let q = G_.from[j * G_.w + i], e = G_.from[j * G_.w + i + 1]; q < e; q++) {
          tri(G_.list[q] * 3);
          if (++n % 96 === 0) yield;
        }
  },
  // which triangles of a large mesh lie over each square of two metres: found once, in small steps, and kept with it
  *sort(W) {
    const P = W.p, s = W.s, ix = W.ix, C = 2, T = W.k / 3;
    let ax = 1e9, az = 1e9, bx = -1e9, bz = -1e9;
    for (let q = 0; q < W.n * 3; q += 3) {
      const X = P[q] * s, Z = P[q + 2] * s;
      if (X < ax) ax = X;
      if (X > bx) bx = X;
      if (Z < az) az = Z;
      if (Z > bz) bz = Z;
      if (q % 12288 === 12285) yield;
    }
    const w = max(1, Math.ceil((bx - ax) / C + 1e-6)), d = max(1, Math.ceil((bz - az) / C + 1e-6)), cnt = new Uint32Array(w * d + 1), span = new Uint16Array(T * 4);
    yield;
    for (let t = 0, q = 0; t < T; t++, q += 3) {
      const A = ix[q] * 3, B = ix[q + 1] * 3, E = ix[q + 2] * 3,
        i0 = floor((min(P[A], P[B], P[E]) * s - ax) / C), i1 = min(w - 1, floor((max(P[A], P[B], P[E]) * s - ax) / C)),
        j0 = floor((min(P[A + 2], P[B + 2], P[E + 2]) * s - az) / C), j1 = min(d - 1, floor((max(P[A + 2], P[B + 2], P[E + 2]) * s - az) / C));
      span[t * 4] = i0;
      span[t * 4 + 1] = i1;
      span[t * 4 + 2] = j0;
      span[t * 4 + 3] = j1;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cnt[j * w + i + 1]++;
      if (t % 1024 === 1023) yield;
    }
    for (let q = 0; q < w * d; q++) cnt[q + 1] += cnt[q];
    yield;
    const list = new Uint32Array(cnt[w * d]), at = cnt.slice(0, w * d);
    yield;
    for (let t = 0; t < T; t++) {
      for (let j = span[t * 4 + 2]; j <= span[t * 4 + 3]; j++) for (let i = span[t * 4]; i <= span[t * 4 + 1]; i++) list[at[j * w + i]++] = t;
      if (t % 2048 === 2047) yield;
    }
    W.bins = { ax, az, w, d, from: cnt, list };
  },
  // ground that he comes near is sorted before anything falls on it
  tidy() {
    const p = G.player && G.player.pos;
    if (!p || G.time - (this.tidied || -9) < 1) return null;
    this.tidied = G.time;
    const want = s => (s.kind === 'terr' || s.kind === 'plain') && s.mesh && s.mesh.low && !s.mesh.low.bins && s.mesh.low.k > 6000 && (!s.c || hyp(s.c[0] - p[0], s.c[2] - p[2]) - s.rad < 30);
    for (const s of R.statics) if (want(s)) return this.sort(s.mesh.low);
    if (R.tiles) for (const t of R.tiles.values()) for (const s of t.statics) if (want(s)) return this.sort(s.mesh.low);
    return null;
  },
  // a triangle, in squares of the look across and metres up: whatever of it lies between low and top is noted where it is the highest
  tri(H, N, top, low, ax, ay, az, bx, by, bz, cx, cy, cz) {
    const i0 = max(0, Math.ceil(min(ax, bx, cx) - 0.5)), i1 = min(N - 1, floor(max(ax, bx, cx) - 0.5));
    if (i0 > i1) return;
    const j0 = max(0, Math.ceil(min(az, bz, cz) - 0.5)), j1 = min(N - 1, floor(max(az, bz, cz) - 0.5));
    if (j0 > j1) return;
    const ux = bx - ax, uz = bz - az, vx = cx - ax, vz = cz - az, d = ux * vz - uz * vx;
    if (d === 0) return;
    const k = 1 / d, uy = by - ay, vy = cy - ay;
    for (let j = j0; j <= j1; j++) {
      const pz = j + 0.5 - az;
      for (let i = i0; i <= i1; i++) {
        const px = i + 0.5 - ax, s = (px * vz - pz * vx) * k, t = (ux * pz - uz * px) * k;
        if (s < 0 || t < 0 || s + t > 1) continue;
        const y = ay + uy * s + vy * t;
        if (y > top || y < low) continue;
        const o = j * N + i;
        if (y > H[o]) H[o] = y;
      }
    }
  },
};
const FLOOR_D = 1.6; // how deep a hole in the floor is still felt (m)
const NO_DAM = /anemone|branch|fan|tubes|candles/; // what grows on the floor keeps no pool back
const kindWet = k => !k || k === 'drop' || k === 'pool';
// how solid it looks when it lies thick, and how fast it dries, as a root so that eight bits will do
const stainSolid = s => (s.hot ? STAIN_HOT : s.c2 && s.op < 0.6 ? 0.62 : 0.34 + 0.66 * s.op);
const stainShare = (s, c) => (c[3] === undefined ? 1 : c[3]) + (s.sheen ? 2 : 0); // how much of the second colour; two more: colours play on it where it is thin
const stainDries = s => clamp(Math.sqrt(1 / max(0.8, s.dry)), 0.04, 1);
const STAIN_KIND = { drop: 0, pool: 1, crack: 2, groove: 3, boot: 4, scorch: 5, drag: 9, spray: 7, string: 8 };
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
  m: new Int16Array(BEADS).fill(-1), // the bead it was thrown with, though the thread may be gone; and the seed of that one, to know it by
  M: new Float32Array(BEADS),
  f: new Uint8Array(BEADS), // 1 fine (vanishes instead of staining) 2 turns and rises 4 roe 8 held in place by something else 16 comes out of a film 32 has left its mark on a wall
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
    const w = 0.0024 / r[i],
      dr = Math.exp(-(D[q] * Math.min(11, w * Math.sqrt(w) * 1.6) + (f[i] & 2 ? 1.6 : 0)) * dt);
    vx[i] *= dr;
    vy[i] = vy[i] * dr + g * dt;
    vz[i] *= dr;
    const j = l[i];
    if (j >= 0) {
      if (t[j] <= 0) l[i] = -1;
      else {
        // surface tension: draws the pair together, evens out how fast they go, and thins the thread between them until it parts, each in its own time, or sooner
        // when it is stretched too far. So a stream holds together near the wound and is lumps, then drops, further on
        const old = f[i] & 4 ? 0.2 : a[i] / threadLasts(A[q], s[i], r[i]),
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
// what runs and flies is the seasoning of the cut itself: plenty of it, but in threads and spray, and never as lumps
const FINER = 0.62;
const dropSize = (k = 1) => clamp(0.0017 * exp((random() + random() + random() - 1.5) * 1.9) * k, 0.0006, 0.0085 * max(1, k));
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
    this.spike = 0;
    const L = spillLook(s);
    this.go = L.go;
    this.life = L.live * rnd(0.85, 1.15) * (0.85 + 0.15 * pw);
    this.reach = 0.4 * clamp((L.go * L.live) / 0.17, 0.55, 1.4); // how far it will have opened by the time it breaks
    return this;
  }
  finger(l) {
    return smooth(-0.15, 0.75, n1(l * this.w1 + this.sd * 91));
  }
  // how fast it leaves at u (0 the root, 1 the front), l metres along the stroke. Most of it goes the way of the blade, the rest of it out and to the side the lip
  // turns it, faster in the fingers; and no part of it goes quite the way its neighbour does, so it billows
  leave(o, u, l, v, n, g) {
    const k = (0.6 + 0.4 * this.pw) * this.go,
      q = this.sd * 53,
      e = (0.2 + 0.9 * u) * k,
      w = 1 + u * u * (this.spike ? g * 1.9 - 0.75 : g * 1.05 - 0.38),
      a = (0.17 + 0.56 * u * this.a) * k,
      b = (0.3 + 1.05 * u * this.b * w) * k,
      c = (0.2 + 2.3 * pow(u, 1.2) * this.c * w) * k,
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
    const slow = hyp(v[0], v[1], v[2]) < 0.6 * hyp(W[0], W[1], W[2]); // held up by the hit: what it throws is still as fast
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
  brine: { c: [0.088, 0.0072, 0.0062], d: 13, drag: 5, rise: -0.3, edge: -0.34 }, // edge: how soft; below nought: it draws out into strings and veils, as blood does in water
  blood: { c: [0.088, 0.0044, 0.0034], d: 18, drag: 5, rise: -0.32, edge: -0.34 },
  water: { c: [0.12, 0.155, 0.155], d: 2.2, drag: 4.5, rise: -0.6, edge: -0.6 },
  sea: { c: [0.05, 0.22, 0.27], d: 2, drag: 4, rise: -0.4, edge: -0.5, glow: 0.3 },
  tar: { c: [0.02, 0.014, 0.009], d: 2.4, drag: 5, rise: -0.8, edge: 0.6 },
  oil: { c: [0.26, 0.15, 0.025], d: 2, drag: 5, rise: -0.6, edge: 0.7 },
  wax: { c: [0.27, 0.245, 0.2], d: 1.3, drag: 5, rise: -0.6, edge: 0.7 },
  silt: { c: [0.15, 0.14, 0.11], d: 6, drag: 3, rise: -0.06, edge: 0.5 },
  light: { c: [0.05, 0.3, 0.42], d: 1.6, drag: 2.2, rise: 0.35, edge: 0.9, glow: 0.42 },
  ink: { c: [0.024, 0.023, 0.032], d: 46, drag: 2.6, rise: 0.05, edge: 0.4 },
  slag: { c: [0.05, 0.042, 0.038], d: 4, drag: 2.5, rise: 0.9, edge: 0.6, glow: 0.1 },
  bell: { c: [0.09, 0.07, 0.05], d: 3, drag: 2.5, rise: 0.9, edge: 0.6, glow: 0.12 },
  dust: { c: [0.23, 0.21, 0.17], d: 6.5, drag: 3.2, rise: -0.05, edge: 0.5 },
};
const VS_HAZE = `layout(location=0) in vec4 h_a;layout(location=1) in vec4 h_b;layout(location=2) in vec4 h_c;layout(location=3) in vec4 h_d;uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uR;uniform vec3 uU;uniform vec3 uFw;uniform vec3 uLens;out vec3 vW;flat out vec4 vA;flat out vec4 vB;flat out vec4 vC;flat out vec4 vD;flat out vec3 vFar;
// a: middle, radius. b: colour, thickness. c: seed, churn, how far eaten away, glow. d: which way it is drawn out, softness
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vA=h_a;vB=h_b;vC=h_c;vD=h_d;vec3 f=h_a.xyz-uEye;float d=length(f);
 // its strings, large ones and small ones, are blurred before they are thinner than a point of the picture: from afar they would be nothing but grain
 {float t=uLens.z*d/h_a.w;vFar=vec3(smoothstep(.022,.060,t),smoothstep(.010,.030,t),smoothstep(.0045,.0125,t));}
 if(d<h_a.w*1.2){vW=uEye+uFw+uR*q.x*uLens.x+uU*q.y*uLens.y;gl_Position=vec4(q,0.,1.);return;} // the eye is inside it
 f/=d;vec3 r=normalize(cross(f,uU)),u=cross(r,f);vW=h_a.xyz+(r*q.x+u*q.y)*h_a.w*d/sqrt(d*d-h_a.w*h_a.w);gl_Position=uVP*vec4(vW,1.);}`;
const FS_HAZE =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `in vec3 vW;flat in vec4 vA;flat in vec4 vB;flat in vec4 vC;flat in vec4 vD;flat in vec3 vFar;out vec4 o;uniform sampler2D uZ;uniform sampler3D uNz;uniform vec2 uNF;uniform vec2 uRes;uniform vec3 uFw;uniform vec2 uHz; // how much of the light is taken as white, steps
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 nt(vec3 c){return mix(c,dot(c,vec3(.30,.50,.20))*vec3(1.18,.98,.92),uHz.x);}
// how much of it there is at u (the middle is 0, the edge 1 from it): round heads on round heads, as a cloud has, turned over slowly. Powder (softness .5) was never one ball: it is pulled out of shape and torn
float den(vec3 u,bool fine){float e0=1.-dot(u,u);if(vD.w==.5)u+=(texture(uNz,u*.33+vC.x*5.3).gba-.5)*1.5;float l=dot(vD.xyz,vD.xyz);vec3 al=vD.xyz*(dot(u,vD.xyz)/max(l,1e-4)),v=u+(u-al)*1.4*l;float e=min(1.-dot(v,v),e0*2.2);if(e<=0.)return 0.;vec3 q=(u-al*.7*l)*(.34+.34*l)+vec3(vC.x*7.3,vC.x*3.1,vC.x*5.7);
 q+=(texture(uNz,q*.55+vec3(0.,-vC.y*.05,vC.y*.02)).gba-.5)*.42;
 if(vD.w<0.){vec3 g=texture(uNz,q*1.35+vec3(vC.y*.013)).gba-.5;float s=mix(max(1.-length(g.xy)*5.2,.62-abs(g.z)*4.2),.30+.5*(texture(uNz,q*.6).r-.4),vFar.x);if(fine){float s2=.40*(1.-length(texture(uNz,q*3.1+g*.5).yz-.5)*4.2);s=s*.72+mix(s2,.11,vFar.y);}return smoothstep(0.,-vD.w+.35*vFar.x,s*1.5+e*(.75-.35*vC.z)-1.02-vC.z*.18+.12*vFar.x);}
 float b=texture(uNz,q+vec3(0.,-vC.y*.03,0.)).r;if(fine){vec4 f=texture(uNz,q*2.9+vC.y*.03);b=b*.60+mix(f.r,.5,vFar.y)*.28+mix(texture(uNz,q*7.3+f.gba*.35).r,.5,vFar.z)*.14;}else b=b*.60+.21;
 return smoothstep(0.,vD.w,e*(1.2-.5*vC.z)-(.47-b)*(vD.w==.5?3.6:2.3)-.46-vC.z*.5);}
void main(){vec3 D=normalize(vW-uEye),oc=uEye-vA.xyz;float b=dot(oc,D),h=b*b-dot(oc,oc)+vA.w*vA.w;bool in_=h>0.;h=sqrt(max(h,0.));float t0=max(-b-h,.10),t1=min(-b+h,lz(texture(uZ,gl_FragCoord.xy/uRes).r)/max(dot(D,uFw),.05));in_=in_&&t1>t0;
 float N=uHz.y,dt=(t1-t0)/N,t=t0+dt*(.25+.5*mod(floor(gl_FragCoord.y),2.)),T=1.;vec3 S=vec3(0.),P=uEye+D*(t0+t1)*.5;
 float sh=visAt(P);vec3 L0=nt(uLC*cookieSoft(P)*sh)*(.16+.30*pow(clamp(dot(D,uL)*.5+.5,0.,1.),3.)),up=nt(uAmbU)*(.5+.5*sh),dn=nt(uAmbD)*(.5+.5*sh),pl=vec3(0.);
 for(int i=0;i<uPN&&i<4;i++){vec3 lv=uPL[i].xyz-P;float d2=dot(lv,lv),r=uPL[i].w;if(d2>r*r)continue;float w=clamp(1.-pow(d2/(r*r),2.),0.,1.);pl+=nt(uPC[i].rgb)*w*w/(d2+.25)*.22;}
 float k=vB.w*vA.w;
 for(int i=0;i<12;i++){if(!in_||float(i)>=N||T<.02)break;vec3 u=(uEye+D*t-vA.xyz)/vA.w;float d=den(u,true)*smoothstep(.3,1.7,t);if(d>.004){ // nothing of it hangs right before the eye
   
   float s=den(u+uL*.34,false),a=1.-exp(-d*vB.w*dt);vec3 l=L0*exp(-s*k*.55)*2.2+mix(dn,up,u.y*.5+.5)*(1.-.55*min(1.,s*k*.15))+pl*(1.-.4*min(1.,s*k*.1));
   S+=T*a*(vB.rgb*l+vB.rgb*vC.w*(.35+1.6*d*d));T*=1.-a;}t+=dt;}

 // in every other line of the picture the steps begin half a step further on, and two lines are evened out here: as good as twice the steps. Two beginnings among four points and
 // no more, or it would not come out even: the machine only knows one difference across them and one down
 vec4 c=vec4(S,1.-T);vec2 w=(mod(floor(gl_FragCoord.xy),2.)*2.-1.)*.5;vec4 cx=dFdx(c),cy=dFdy(c);c=max(c-cx*w.x-cy*w.y,vec4(0.));float ds=length(P-uEye),fg=exp(-pow(ds*uFogD*.45,1.2));if(c.a<.003)discard;o=c*fg;}`;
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
    this.feed = new Feed([128, this.b.length], fours(true));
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
      v = hyp(vx, vy, vz) || 1,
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
    A[o + 15] = R.q ? L.edge : abs(L.edge); // four steps through it are too few to see strings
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
      .set('uLens', 1 / c.P[0], 1 / c.P[5], (2 * Math.tan(c.fov / 2)) / R.comp.h)
      .set('uZ', R.main.d)
      .set('uNF', c.near, c.far)
      .set('uRes', R.comp.w, R.comp.h)
      .set('uNz', this.nz)
      .set('uHz', 0.6, [4, 7, 11][R.q]);
    gl.bindVertexArray(this.feed.put(B, m * 16));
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
  ahead: [0, 0], // which way the camera looks, over the ground
  q: 1,
  init() {
    this.kinds = SPILL_ID.map(k => SPILLS[k]);
    this.kinds.forEach((k, i) => this.rule(i, k));
    this.cap = [280, 520, BEADS][R.q];
    this.buf = new Float32Array(SPILL_DRAW * 16);
    this.to = new Int16Array(BEADS);
    const ix = new Uint16Array(FILMS * (FILM_R - 1) * (FILM_C - 1) * 6);
    for (let f = 0, o = 0; f < FILMS; f++)
      for (let j = 0; j < FILM_R - 1; j++)
        for (let c = 0; c < FILM_C - 1; c++) {
          const a = (f * FILM_R + j) * FILM_C + c,
            b = a + FILM_C;
          ix.set([a, b, a + 1, a + 1, b, b + 1], o);
          o += 6;
        }
    gl.bindVertexArray(null);
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    const one = FILM_R * FILM_C * 16;
    this.mesh = new Float32Array(FILMS * one);
    // up to MOST kinds are in the air at once, each with its own
    this.drops = Array.from({ length: this.MOST }, () => new Feed([48, 192, 600, SPILL_DRAW].map(n => n * 16), fours(true)));
    this.veils = Array.from({ length: this.MOST }, () => new Feed([1, 3, FILMS].map(n => n * one), () => (fours(false)(), gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib))));
    const P = R.P;
    P.cells = new Program('cells', FSV, FS_CELLS);
    const low = caps.half ? '' : 'LOW=1';
    if (low) P.bead = new Program('bead', VS_BEAD, FS_BEAD, low);
    P.film = new Program('film', VS_FILM, FS_FILM, low);
    P.fluid = new Program('fluid', FSV, FS_FLUID, low);
    Haze.init();
    BloodWater.init();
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
    B.l[i] = B.m[i] = -1;
    B.f[i] = fl;
    B.u[i] = 0;
    B.s[i] = random();
    if (i >= this.n) this.n = i + 1;
    return i;
  },
  // walls near a place where something is spilling
  walls(p) {
    Lying.near(p[0], p[2], p[1]);
    if (this.wp && dist2(this.wp, p) < 1.5 && G.time - this.wt < 4) return;
    this.wp = p.slice();
    this.wt = G.time;
    const S = World.solids;
    this.solids.length = 0;
    for (const s of S) if (hyp(s[0] - p[0], s[1] - p[2]) < s[2] + 3.5 && this.solids.length < 8 && !(s.lo !== undefined && (p[1] > s.top + 0.5 || p[1] < s.lo - 0.5))) this.solids.push(s);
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
      if (!full || !s.hold || s.dust) {
        // dry stuff: grains, and a little cloud of it at every other step
        if (s.dust && random() < 0.45 * this.q)
          Haze.add(k, p, v[0] * rnd(0.12, 0.34) + back[0] * 0.5 + rnd(-0.5, 0.5), v[1] * 0.2 + rnd(-0.2, 0.7), v[2] * rnd(0.12, 0.34) + back[2] * 0.5 + rnd(-0.5, 0.5), 0.03, rnd(0.14, 0.32), rnd(0.8, 1.8), rnd(0.16, 0.4), rnd(0.9, 1.6));
        return this.flying(null, k, p, v, back, pw, less ? 0.2 : 0.6);
      }
      const up = pl[1] < -0.15 || (abs(pl[1]) <= 0.15 && random() < 0.5) ? -1 : 1;
      f = this.film().start(k, s, pw, random());
      for (let c = 0; c < 3; c++) f.s[c] = pl[c] * up;
      // a heavy stroke parts it to both sides of the blade, as a bow parts the sea
      const g = this.film().start(k, s, pw * rnd(0.45, 0.85), random());
      for (let c = 0; c < 3; c++) g.s[c] = -f.s[c];
      if (g !== f) f.pair = g.i;
      // the first bite: a small crown at the very place, so there is something to see while the hit holds time still
      const q = FILM_D,
        h = hyp(v[0], v[1], v[2]) || 1;
      for (let c = 0; c < 3; c++) q[c] = (v[c] / h) * 1.05 + back[c] * 0.5 + n[c] * 0.35 + f.s[c] * 0.25;
      this.crown(p, vnorm(q), k, 0.62 * pw, 3.1 * (0.6 + 0.4 * pw), 0.022);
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
      m = round(rnd(5, 13) * this.q * am * (0.6 + 0.4 * pw)),
      w = FILM_V,
      th = s.thick || 1;
    f = f || this.loose || (this.loose = new Film(-1).start(k, s, 1, 0.5));
    if (f === this.loose) for (let c = 0; c < 3; c++) f.s[c] = c === 1 ? 1 : 0;
    const l = f.n ? f.l[f.n - 1] : random() * 9;
    for (let i = 0; i < m; i++) {
      const u = 0.18 + 1.04 * pow(random(), 0.7),
        r = dropSize(th),
        fine = r < 0.0014,
        l_ = l + rnd(-0.02, 0.02);
      f.leave(w, u, l_, v, n, f.finger(l_));
      const j = (fine ? 0.24 : 0.13) * hyp(w[0], w[1], w[2]);
      const b = this.bead(k, p[0] + w[0] * 0.012, p[1] + w[1] * 0.012, p[2] + w[2] * 0.012, w[0] + rnd(-j, j), w[1] + rnd(-j, j), w[2] + rnd(-j, j), r, fine ? rnd(0.5, 1.1) : rnd(1.3, 2.6), (fine ? 1 : 0) | (s.lift !== undefined && (s.all || fine) ? 2 : 0));
      if (b < 0) return f.i;
      if (u < 0.95 && f !== this.loose) {
        B.a[b] = -f.life * rnd(0.25, 0.75) * (1.25 - 0.5 * u);
        B.f[b] |= 16;
      }
    }
    // a finger runs out into a thread, and the thread into drops
    if (s.hold && f !== this.loose && R.q && f.g[f.n - 1] > 0.5 && random() < 0.6) {
      const c = 4 + ((random() * 4) | 0),
        r = rnd(0.0014, 0.0034) * th;
      let last = -1;
      for (let i = 0; i < c; i++) {
        f.leave(w, 0.7 + (0.5 * i) / (c - 1), l, v, n, 1);
        const b = this.bead(k, p[0] + w[0] * 0.012, p[1] + w[1] * 0.012, p[2] + w[2] * 0.012, w[0], w[1], w[2], r * (i === c - 1 ? 1.5 : rnd(0.6, 1)), rnd(1.4, 2.4));
        if (b < 0) break;
        if (last >= 0) this.hold(b, last, 0.03);
        last = b;
      }
    }
    if (s.roe && random() < 0.025 * am) this.eggs(k, p, vnorm(w), vlen(w), 2 + round(rnd(0, 3)));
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
    const J = s.hold ? max(1, round(am * rnd(1, 2))) : 0;
    for (let j = 0; j < J; j++) {
      const m = 2 + ((random() * 4) | 0),
        v = sp * rnd(0.45, 1.1),
        d = FILM_D,
        r = (0.0042 + 0.0058 * pow(random(), 1.6)) * th * FINER;
      for (let c = 0; c < 3; c++) d[c] = (dir[c] + rnd(-w, w) * 0.9 + (c === 1 ? 0.12 : 0)) * v;
      let last = -1;
      for (let i = 0; i < m; i++) {
        const u = 0.75 + (0.4 * i) / m,
          e = 0.13 * v,
          k_ = this.bead(k, p[0] + d[0] * u * 0.008, p[1] + d[1] * u * 0.008, p[2] + d[2] * u * 0.008, d[0] * u + rnd(-e, e), d[1] * u + rnd(-e, e), d[2] * u + rnd(-e, e), r * rnd(0.55, 1.2), rnd(1.4, 2.6));
        if (k_ < 0) break;
        if (last >= 0) this.hold(k_, last, 0.012);
        last = k_;
      }
    }
    this.spray(p, dir, k, round((J ? 20 : 18) * am), sp, w);
    if (s.roe && random() < 0.5 * am) this.eggs(k, p, dir, sp, 2 + round(rnd(0, 3.5 * min(1.4, am))));
    if (s.dust || s.cloud || s.is === 'light') this.puff(p, dir, s, am);
  },
  // drops of every size: the small ones leave fastest, and the air stops them first
  spray(p, dir, k, n, sp, w) {
    const s = this.kinds[k],
      th = s.thick || 1;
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
  },
  // a few eggs in a string of slime: they go and lie together
  eggs(k, p, dir, sp, n) {
    const a = sp * rnd(0.3, 0.9),
      vx = dir[0] * a + rnd(-0.7, 0.7),
      vy = dir[1] * sp * 0.5 + rnd(0.4, 1.6),
      vz = dir[2] * a + rnd(-0.7, 0.7),
      life = rnd(5, 8),
      B = Beads;
    let last = -1;
    for (let i = 0; i < n; i++) {
      const r = rnd(0.0036, 0.0056),
        j = 0.22,
        b = this.bead(k, p[0] + rnd(-0.006, 0.006), p[1] + rnd(-0.006, 0.006), p[2] + rnd(-0.006, 0.006), vx + rnd(-j, j), vy + rnd(-j, j), vz + rnd(-j, j), r, life + rnd(-0.6, 0.6), 4);
      if (b < 0) return;
      if (last >= 0) this.hold(b, last, (r + B.r[last]) * rnd(1, 1.9));
      if (last < 0 || random() < 0.7) last = b; // now and then two hang from the same one
    }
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
    const n = max(1, round((s.cloud ? 2 : 6) * am * [0.5, 0.75, 1][R.q])),
      k = this.id(s),
      v = s.cloud ? 1.9 : s.dust ? 1.7 : 1;
    for (let i = 0; i < n; i++) {
      const u = random(),
        a = v * (0.2 + 1.1 * u),
        e = 0.4 * a;
      // the fast ones are small and torn, the slow ones large
      Haze.add(k, p, dir[0] * a + rnd(-e, e), dir[1] * a + rnd(-e * 0.4, e), dir[2] * a + rnd(-e, e), rnd(0.03, 0.06), rnd(0.8, 1.2) * (0.4 - 0.2 * u) * (0.7 + 0.3 * min(2, am)) * (s.cloud ? 0.55 : 1), rnd(0.8, 1.9) * (s.cloud ? 1.1 : 1), rnd(0.6, 1.2) * (s.dust ? 0.36 : 1), s.dust ? 0.5 + u : 0.2 + 0.5 * u);
    }
  },
  // a film with no stroke behind it: thrown out of one place, like the crown round a stone dropped in water, but only on the side d points to. v: the way the blow went, if there
  // was one. The finest of it is so light that the blade draws it along
  sheet(p, d, blood, k = 1, v) {
    if (Wounds.level !== 'full') return;
    const s = spillOf(blood);
    if (!s.hold || s.dust) return;
    this.mist(p, v ? vnorm([v[0] + d[0] * 0.7, v[1] + d[1] * 0.7, v[2] + d[2] * 0.7]) : d, s, k, true);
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
      f.w[c] = d[c] * v * 0.7;
    }
    f.w1 *= 1.7; // more and longer fingers than a film has that is drawn out by an edge
    f.spike = 1;
    f.life *= 0.8;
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
  // the finest of it hangs for a moment as a haze. fine: nothing but that; else clear water, which a haze alone hardly shows, comes with a splash of drops
  mist(p, d, s, k = 1, fine = false) {
    if (Wounds.level === 'none') return;
    if (!fine && s.op < 0.3 && s.hold && !s.dust) {
      if (Wounds.level === 'full' && R.q) this.crown(p, d, this.id(s), 0.55 + 0.3 * k, 2.4 + 0.9 * k, 0.012);
      this.spray(p, d, this.id(s), round((Wounds.level === 'less' ? 6 : 18) * this.q * (0.6 + 0.4 * k)), 2.4 + 1.2 * k, 0.5);
    }
    const n = R.q === 0 ? 2 : k > 1.1 ? 6 : 4,
      q = this.id(s),
      o = FILM_D;
    for (let i = 0; i < n; i++) {
      // drawn out the way it was thrown, the first of it furthest
      const u = (i + random()) / n,
        a = (1.2 + 3.2 * u) * (0.6 + 0.4 * k),
        e = 0.22 * a;
      for (let c = 0; c < 3; c++) o[c] = p[c] + d[c] * (0.03 + 0.05 * u);
      Haze.add(q, o, d[0] * a + rnd(-e, e), d[1] * a + rnd(-e, e), d[2] * a + rnd(-e, e), 0.035, rnd(0.15, 0.38) * (0.7 + 0.35 * k), rnd(0.5, 1.4), rnd(0.35, 0.9), 0.88);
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
    const j = 0.03 * hyp(v[0], v[1], v[2]),
      i = this.bead(k, p[0], p[1], p[2], v[0] + rnd(-j, j), v[1] + rnd(-j, j), v[2] + rnd(-j, j), r * rnd(0.75, 1.15), life, 0);
    const B = Beads;
    if (i >= 0 && prev >= 0 && B.t[prev] > 0) this.hold(i, prev, min(0.05, hyp(B.x[i] - B.x[prev], B.y[i] - B.y[prev], B.z[i] - B.z[prev]) * 0.6));
    return i;
  },
  // bead i holds on to bead j by a thread of length L
  hold(i, j, L) {
    const B = Beads;
    B.l[i] = B.m[i] = j;
    B.L[i] = L;
    B.M[i] = B.s[j];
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
      // the blade was the stopper: out of the hole after it comes a burst, then a few torn jets
      if ((q = this.tap(s, 2.4 * run, 0.24 + D * 2.2, 1.5 + D * 9, false))) {
        q.gush = 1;
        this.from(q, w, R.q ? 4 : 2);
        this.burst(q.p, q.d, { blood: s, amount: min(1.5, 0.5 + D * 7) * pw, speed: 2.4 + D * 14, wide: 0.42 });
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
    r *= s.hold > 0.4 ? 0.8 : s.hold > 0.25 ? 0.6 : 0.42; // only what is thick hangs in cords: blood and water in strings
    for (let j = 0; j < M; j++) {
      const u = j / (M - 1),
        q = this.bead(k, lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u), 0, 0, 0, r, 3, 8);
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
    WallMarks.step(dt);
    if (!this.n) return;
    const c = beadMove(Beads, this.n, dt, this.G, this.D, this.LI, this.H, this.A);
    const own = World.ref;
    for (let j = 0; j < c; j++) this.land(beadHit[j], dt);
    World.ref = own;
    if (this.solids.length) this.sides();
    while (this.n > 0 && Beads.t[this.n - 1] <= 0) this.n--;
  },
  land(i, dt) {
    const B = Beads,
      x = B.x[i],
      z = B.z[i],
      egg = B.f[i] & 4,
      g = egg ? Lying.at(x, z, B.y[i] - 0.3) : World.height(x, z, B.y[i] - 0.3),
      top = max(g, 0);
    if (B.y[i] > top + B.r[i] * (egg ? 0.8 : 0.5)) return;
    World.ref = g; // what it leaves lies on this floor
    const s = this.kinds[B.k[i]],
      r = B.r[i],
      sp = hyp(B.vx[i], B.vz[i]),
      v = hyp(sp, B.vy[i]);
    if (egg) {
      // roe is soft: it hardly bounces, and lies there sunk into itself
      B.y[i] = top + r * 0.75;
      if (g < 0) {
        B.vy[i] = B.vx[i] = B.vz[i] = 0;
        B.t[i] = min(B.t[i], 1.2);
        if (B.a[i] < 9) R.splash(x, z, 0.05, -0.02);
        B.a[i] = 9;
        return;
      }
      B.vy[i] = B.vy[i] < -0.8 ? -B.vy[i] * 0.16 : 0;
      B.vx[i] *= 0.55;
      B.vz[i] *= 0.55;
      return;
    }
    if (g < -0.004) {
      if (r > 0.004) R.splash(x, z, 0.05 + r * 5, -0.015 - r * 2.2);
      if (r > 0.003) BloodWater.cloud(x, z, r * 9 * s.op, s);
      if (s.hot && r > 0.002 && G.time - (this.hissT || 0) > 0.05) {
        // it is quenched with a hiss: a wisp of steam stands up where it went in
        this.hissT = G.time;
        Haze.add(this.id('water'), [x, 0.02, z], B.vx[i] * 0.06, rnd(0.7, 1.5), B.vz[i] * 0.06, 0.02, rnd(0.12, 0.26), rnd(0.7, 1.5), 1.6, 0.3, 0);
      }
    } else if (B.f[i] & 1 && r <= 0.0026) {
      // the finest leave no mark of their own, but here and there one stands for the shower it came in
      if (R.q && !s.dust && G.time - (this.showT || 0) > 0.02 && random() < 0.4 && !Stains.feed(x, z, 0.02, s, g)) {
        this.showT = G.time;
        const e = min(2.6, 1.15 + (0.8 * sp) / (abs(B.vy[i]) + 0.5));
        Stains.add(x, z, rnd(0.07, 0.19) * s.spread, { kind: 'spray', blood: s, dir: atan2(B.vz[i], B.vx[i]), long: e, tail: sat((e - 1.1) * 0.7), mm: 0.3, grow: rnd(0.35, 1) });
      }
    } else {
      // how long the mark is tells how flat it came in, and its tail where it was going
      const e = min(4.2, 1 + (1.05 * sp) / (abs(B.vy[i]) + 0.35)),
        R1 = (r * (2.4 + 0.32 * min(v, 7)) * s.spread * 1.25) / Math.sqrt(0.6 + 0.4 * e),
        in_ = Stains.feed(x, z, (B.f[i] & 64 ? 9.5e6 : 4.19e6) * r * r * r, s, g), // of a stream only a part is drawn
        o = B.m[i];
      if (!in_ || r > 0.005) Stains.add(x, z, R1, { blood: s, dir: atan2(B.vz[i], B.vx[i]), long: e, tail: sat((e - 1.15) * 0.55), mm: clamp((2600 * r * r * r) / (R1 * R1 * e), 0.16, 1.5) });
      if (o >= 0 && B.s[o] === B.M[i] && !in_ && !s.dust) {
        // it was thrown on one thread with another: what is left of that comes down in a line between them. Where the other is, or will be when it is down
        const up = B.y[o] - top,
          w = B.t[o] > 0 ? max(0, up) / max(0.8, -B.vy[o]) : up < 0.03 ? 0 : 9,
          dx = B.x[o] + B.vx[o] * w - x,
          dz = B.z[o] + B.vz[o] * w - z,
          l = hyp(dx, dz);
        if (w < 0.3 && l > 0.035 && l < 0.55) {
          const b = clamp(l * 0.12, 0.016, 0.03);
          Stains.add(x + dx * 0.5, z + dz * 0.5, b, { kind: 'string', blood: s, dir: atan2(dz, dx), long: (l * 0.55) / b, mm: 0.45, grow: clamp(1.35 - l / (s.hold * 1.8), 0.1, 1) });
        }
      }
      if (r > 0.0045 && v > 2.4) {
        // the rim of what it throws up goes to pieces: a ring of small drops, most of them ahead of it
        const n = min(6, 1 + round((r - 0.004) * v * 130 * random() * this.q));
        for (let k = 0; k < n; k++) {
          const a = random() * TAU,
            u = rnd(0.35, 0.95) * min(1.5, 0.3 + 0.18 * v);
          this.bead(B.k[i], x + cos(a) * R1 * 0.6, g + 0.012, z + sin(a) * R1 * 0.6, B.vx[i] * 0.28 + cos(a) * u, rnd(0.5, 1.5) * min(1.3, 0.4 + 0.15 * v), B.vz[i] * 0.28 + sin(a) * u, r * rnd(0.2, 0.42), 0.7, 0);
        }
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
  // the picture as it was before any liquid, safe to read while more is laid over it. Where the shown picture is larger than the drawn one it is the drawn one: the shown one is being written
  behind() {
    return R.hisA && !R.noTaa ? (R.dual ? R.lit_.c : R.hisA.c) : R.up ? R.lit_.c : R.main.c;
  },
  // walls and pillars near by take it too. A solid is a circle on the ground, the stone somewhere within it: what comes in through the edge leaves its mark on whatever stone it will
  // meet on its way, and flies on until it is well inside, or past
  sides() {
    const B = Beads;
    for (let i = 0; i < this.n; i++) {
      if (B.t[i] <= 0 || B.f[i] & 44 || B.a[i] < 0 || B.y[i] > 4) continue;
      for (const s of this.solids) {
        const dx = B.x[i] - s[0],
          dz = B.z[i] - s[1],
          in_ = s[2] * s[2] - dx * dx - dz * dz;
        if (in_ < 0 || (s[3] !== undefined && B.y[i] > s[3])) continue;
        const vx = B.vx[i],
          vy = B.vy[i],
          vz = B.vz[i],
          A = vx * vx + vz * vz,
          b = dx * vx + dz * vz,
          t = A < 0.01 ? 0 : min(0.06, (b + Math.sqrt(b * b + A * in_)) / A),
          x = B.x[i] - vx * t,
          z = B.z[i] - vz * t,
          l = hyp(x - s[0], z - s[1]) || 1,
          nx = (x - s[0]) / l,
          nz = (z - s[1]) / l;
        if (B.r[i] > 0.0026 || random() < 0.35) WallMarks.add(x, B.y[i] - vy * t, z, nx, nz, B.r[i], this.kinds[B.k[i]], vx, vy, vz);
        B.f[i] |= 32;
        B.t[i] = min(B.t[i], 0.5 / max(0.4, -(vx * nx + vz * nz)));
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
      this.walls(q.p);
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
        // what is driven out comes as a torn jet, no thicker than a finger, and not as a hose; what only wells up hangs together
        fast = smooth(0.7, 1.8, sp),
        r0 = (0.0028 + 0.0034 * sqrt(P)) * min(1.25, sqrt(q.rate)) * th * (q.pulse || fast > 0.3 ? 0.42 : FINER);
      for (let i = 0; i < n; i++) {
        q.due -= 1;
        const e = (i + random()) / n,
          u = q.full[q.turn],
          w = q.t * 9 + q.sd + q.turn * 2.1,
          k = sp * rnd(0.95, 1.05) * (0.45 + 0.55 * u) * (1 + 0.3 * n1(w * 1.9)); // it comes in surges, and wavers: no hose
        for (let c = 0; c < 3; c++) v[c] = q.d[c] * k + q.go[c] * 0.8 + 0.09 * k * sin(w * (1 + c * 0.37)) + 0.11 * k * n1(w * 1.7 + c * 31) + 0.025 * sin(w * 2.7 + c * 2);
        if (fast) for (let c = 0; c < 3; c++) v[c] += rnd(-0.07, 0.07) * k * fast;
        for (let c = 0; c < 3; c++) FILM_D[c] = lerp(q.was[c], q.p[c], q.lanes > 1 ? 1 : e) + v[c] * dt * (1 - e);
        if (q.t >= q.late[q.turn]) {
          const b = (q.last[q.turn] = this.rope(random() < (q.s.hot ? 0.55 : 0.2) * fast ? -1 : q.last[q.turn], q.k, FILM_D, v, r0 * sqrt(u) * lerp(rnd(0.7, 1.3), 0.4 + 1.25 * random() ** 2, fast) * (1 + 0.3 * sin(w * 2.3)), 2.6));
          if (b >= 0) Beads.f[b] = 64; // it swells once it is out: where it wells up slowly the drops would lie in a heap else, as one ball
        }
        if ((q.pulse || (q.gush && fast)) && P > 0.2 && random() < 0.85) {
          // it hisses round the edges
          const j = 0.24 * k,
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
      len = hyp(A[0] - x, A[1] - y, A[2] - z);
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
        B.r[i] = q.r * (0.6 + 0.75 * abs(2 * u - 1) ** 3) * (1.15 - 0.95 * (len / q.reach)) * (1 + 0.6 * sin(u * 19 + q.k + j * 5) * (len / q.reach));
        B.t[i] = 3;
        B.a[i] = 0;
      }
    }
  },
  // ── the picture of it ──
  // two pictures as large as the screen's, to gather the liquid in
  // the picture the liquid is gathered in. On a phone it is only as large as most splashes are on the screen, what is larger goes in smaller, and all
  // kinds that are in the air at once share it, for they are gathered in one pass: ROOM is where each has its place, as shares of the whole
  pool: null,
  MOST: 3,
  ROOM: [[[0, 0, 1, 1]], [[0, 0, 0.6, 1], [0.6, 0, 0.4, 1]], [[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]]],
  fit() {
    const small = R.q < 2,
      w = small ? Math.ceil(R.comp.w * 0.42) : R.comp.w,
      h = small ? Math.ceil(R.comp.h * 0.56) : R.comp.h,
      q = this.pool;
    if (q && q.w === w && q.h === h) return q;
    if (q) {
      q.c2.free();
      q.free();
    }
    const t = (this.pool = new Target(w, h, {}));
    t.c2 = texture({ w, h, ...HDR() });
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
      eye = this.eye,
      pix = this.pix,
      fr = L.k2[0] * 0.6;
    let m = 0;
    for (let i = 0; i < this.n; i++) {
      if (B.t[i] <= 0 || B.a[i] < 0 || B.k[i] !== k || !!(B.f[i] & 4) !== roe) continue;
      if (m > SPILL_DRAW - 4) break;
      const o = m++ * 16,
        j = B.l[i],
        a = B.a[i],
        sd = B.s[i],
        f = B.f[i],
        r = B.r[i] * min(1, B.t[i] * (f & 6 ? 1.2 : 6)) * (f & 64 ? min(1, 0.36 + a * 5) : f & 16 ? min(1, 0.3 + a * 12) : 1);
      this.sees(B.x[i], B.y[i], B.z[i], 0.05 + r * 5);
      D[o + 8] = roe ? 0 : L.share;
      D[o + 14] = D[o + 15] = sd;
      D[o + 9] = f & 72 ? fr * 0.1 : fr * exp(-a * 4); // it is white where it was torn, and clears; what runs out of a wound was never white
      D[o + 10] = roe ? 0.02 + 0.96 * sd : s.hot ? exp(-a * (0.35 + 0.0045 / r)) : 0; // of an egg it says where its dark speck lies
      D[o + 12] = sd;
      D[o + 13] = 0;
      if (j < 0 || B.t[j] <= 0 || B.a[j] < 0) {
        // a drop by itself: drawn out along its way, long when it has just torn loose, then it pulls itself together, and quivers
        const v = hyp(B.vx[i], B.vy[i], B.vz[i]),
          // smaller than a point of the picture it is no longer a drop but the streak a drop leaves while the shutter is open, and that is what a spray is made of
          far = roe ? 0 : smooth(0.5, 1.6, (hyp(B.x[i] - eye[0], B.y[i] - eye[1], B.z[i] - eye[2]) * pix) / r),
          e = roe ? 0 : min(v * sh, 2.2 * r + far) + (B.f[i] & 1 ? 0 : r * (0.6 + 3.4 * ((sd * 7.7) % 1)) * exp(-B.u[i] * 13)) + (r > 0.0035 ? r * 0.45 * sin(B.u[i] * 36 + sd * 30) * exp(-B.u[i] * 2.5) : 0),
          l = max(0, e),
          h = r * pow(1 + (0.75 * l * (1 - far)) / r, -0.3333),
          q = v > 0.05 ? l / v : 0;
        if (roe && v < 0.06) {
          // an egg that lies has sagged: wider than it is high
          const x = cos(sd * TAU) * r * 0.42,
            z = sin(sd * TAU) * r * 0.42;
          D[o] = B.x[i] + x;
          D[o + 1] = D[o + 5] = B.y[i];
          D[o + 2] = B.z[i] + z;
          D[o + 4] = B.x[i] - x;
          D[o + 6] = B.z[i] - z;
          D[o + 3] = D[o + 7] = r * 0.9;
          D[o + 11] = 0;
          continue;
        }
        D[o] = B.x[i] + B.vx[i] * q * 0.35;
        D[o + 1] = B.y[i] + B.vy[i] * q * 0.35;
        D[o + 2] = B.z[i] + B.vz[i] * q * 0.35;
        D[o + 3] = h;
        D[o + 4] = B.x[i] - B.vx[i] * q * 0.65;
        D[o + 5] = B.y[i] - B.vy[i] * q * 0.65;
        D[o + 6] = B.z[i] - B.vz[i] * q * 0.65;
        D[o + 7] = h * lerp(1, 0.16 + 0.5 * ((sd * 3.3) % 1), min(1, l / (3 * r)));
        D[o + 11] = l > 0.3 * r ? -1 : 0;
        D[o + 13] = l > 3 * r ? 0.16 * (1 - far) : 0;
        continue;
      }
      // the thread follows the curve of the whole rope, not a straight line from drop to drop
      const x0 = T[i] >= 0 ? T[i] : i,
        e = B.l[j],
        x3 = e >= 0 && B.t[e] > 0 ? e : j,
        d = hyp(B.x[i] - B.x[j], B.y[i] - B.y[j], B.z[i] - B.z[j]),
        ag = a / threadLasts(this.A[k], sd, B.r[i]),
        // drawn out it grows thin, for there is only so much in it. What runs out of a wound is fed from behind and stays full
        st = roe ? 0.92 : min(0.92, max((1.05 * d) / (s.hold + 0.03), 0.95 * ag * ag, f & 72 ? 0 : 1 - sqrt(min(1, (2.4 * r) / max(d, 1e-4))))),
        r1 = B.r[j],
        bd = d < 2.2 * (r + r1) ? 1 : bend; // two that all but touch are one piece: there is nothing to bend
      let q = o;
      D[o] = B.x[i];
      D[o + 1] = B.y[i];
      D[o + 2] = B.z[i];
      D[o + 3] = r;
      for (let h = 1; h <= bd; h++) {
        const u = h / bd,
          u2 = u * u,
          u3 = u2 * u,
          w0 = -0.5 * u + u2 - 0.5 * u3,
          w1 = 1 - 2.5 * u2 + 1.5 * u3,
          w2 = 0.5 * u + 2 * u2 - 1.5 * u3,
          w3 = -0.5 * u2 + 0.5 * u3;
        D[q + 4] = B.x[x0] * w0 + B.x[i] * w1 + B.x[j] * w2 + B.x[x3] * w3;
        D[q + 5] = B.y[x0] * w0 + B.y[i] * w1 + B.y[j] * w2 + B.y[x3] * w3;
        D[q + 6] = B.z[x0] * w0 + B.z[i] * w1 + B.z[j] * w2 + B.z[x3] * w3;
        D[q + 7] = (r + (r1 - r) * u) * (h === bd ? 1 : 1 - st * 0.8);
        D[q + 11] = bd > 1 ? st * 0.35 : st;
        D[q + 15] = lerp(sd, B.s[j], u);
        if (h === bd) break;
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
  weave(f, L, base) {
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
        const o = base + (j * C + c) * 16,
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
        D[o + 3] = clamp((dl * w * 0.9e-5 * th * (0.7 + 0.3 * f.pw)) / A, 0.00003 * th, 0.0011 * th);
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
  // What the first blow would otherwise have to wait for: the pictures the liquid is gathered in, the cells a film breaks into, and every program run once, over a single
  // point and with nothing in it, for many a driver only finishes a program when it is first drawn with
  ready(c) {
    this.fit();
    if (!this.cells) this.cell();
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    const g = this.gather(0, c, false, true);
    if (g) this.light(g, c);
    this.back();
  },
  // back to the picture everything is laid on
  back() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.hisA && !R.noTaa && R.dual ? R.hisA.f : R.comp.f);
    gl.viewport(0, 0, R.comp.w, R.comp.h);
  },
  // Everything of one kind that is in the air, gathered into picture j → what light() needs, or null. dry: only to have run it once
  // j, of: which of how many kinds this is
  gather(k, c, roe, dry, j = 0, of = 1) {
    const s = this.kinds[k],
      L = roe ? ROE_LOOK : spillLook(s),
      b = this.box,
      w = R.comp.w,
      h = R.comp.h;
    b[0] = b[1] = 9;
    b[2] = b[3] = -9;
    const m = dry ? 1 : this.fill(k, L, roe);
    let films = dry ? 1 : 0,
      rows = 0; // of the last of them
    if (dry) {
      this.buf.fill(0, 0, 16);
      b.fill(-1);
    } else if (!roe)
      for (const f of this.sheets)
        if (f.k === k && f.n > 1) {
          this.weave(f, L, films * FILM_R * FILM_C * 16);
          rows = f.n;
          films++;
        }
    if (!m && !films) return null;
    const x0 = clamp(floor((b[0] * 0.5 + 0.5) * w) - 2, 0, w),
      y0 = clamp(floor((b[1] * 0.5 + 0.5) * h) - 2, 0, h),
      x1 = clamp(Math.ceil((b[2] * 0.5 + 0.5) * w) + 2, 0, w),
      y1 = clamp(Math.ceil((b[3] * 0.5 + 0.5) * h) + 2, 0, h);
    if (x1 <= x0 || y1 <= y0) return null;
    const T = this.fit(),
      P = R.P,
      tan = Math.tan(c.fov / 2),
      room = this.ROOM[of - 1][j],
      gap = of > 1 ? 4 : 0,
      sx = Math.ceil(room[0] * T.w) + (j ? gap : 0),
      sy = Math.ceil(room[1] * T.h) + (j > 1 ? gap : 0),
      sw = floor(room[2] * T.w) - gap,
      sh = floor(room[3] * T.h) - gap,
      q = min(1, sw / (x1 - x0), sh / (y1 - y0)),
      X = floor(x0 * q) - sx,
      Y = floor(y0 * q) - sy,
      W = round(w * q),
      H = round(h * q);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.f);
    // while the transparent layers are drawn no second output is written, whatever is drawn into (R.addUp). The liquid needs both
    if (R.masked) caps.dbi.colorMaskiOES(1, true, true, true, true);
    gl.viewport(-X, -Y, W, H);
    gl.disable(gl.SCISSOR_TEST);
    if (!this.begun) {
      gl.clearBufferfv(gl.COLOR, 0, NOUGHT);
      gl.clearBufferfv(gl.COLOR, 1, NOUGHT);
    }
    if (of > 1) {
      this.begun = true;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(sx, sy, sw, sh);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    if (!caps.half) gl.blendEquation(gl.MAX);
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
        .set('uRes', W, H)
        .set('uOf', X, Y)
        .set('uPix', (2 * tan) / H);
    if (m) {
      const vao = this.drops[j].put(this.buf, m * 16);
      set(P.bead).set('uBig', 1);
      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m);
    }
    if (films) {
      const vao = this.veils[j].put(this.mesh, dry ? 48 : ((films - 1) * FILM_R + rows) * FILM_C * 16);
      set(P.film)
        .set('uCell', this.cells)
        .set('uCau', TEX.cau)
        .set('uWeb', 1 / (FILM_CELL * L.web), L.share, L.k2[0], s.thick || 1)
        .set('uPull', L.pull || 0);
      gl.bindVertexArray(vao);
      if (dry) gl.drawElements(gl.TRIANGLES, 3, gl.UNSIGNED_SHORT, 0);
      else {
        let q = 0;
        for (const f of this.sheets) if (f.k === k && f.n > 1) gl.drawElements(gl.TRIANGLES, (f.n - 1) * (FILM_C - 1) * 6, gl.UNSIGNED_SHORT, q++ * (FILM_R - 1) * (FILM_C - 1) * 12);
      }
    }
    if (!caps.half) gl.blendEquation(gl.FUNC_ADD);
    if (R.masked) caps.dbi.colorMaskiOES(1, false, false, false, false);
    return { T, L, x0, y0, x1, y1, q: W / w, X, Y, tan };
  },
  // …and lit, over the finished picture
  light(g, c) {
    const { T, L, x0, y0, x1, y1, tan } = g,
      P = R.P,
      w = R.comp.w,
      h = R.comp.h;
    this.back();
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x0, y0, x1 - x0, y1 - y0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const p = P.fluid.use();
    R.lit(p, c.pos);
    p.set('uF0', T.c)
      .set('uF1', T.c2)
      .set('uSc', this.behind())
      .set('uZ', R.main.d)
      .set('uNF', c.near, c.far)
      .set('uRes', w, h)
      .set('uMap', g.q, g.X, g.Y)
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
  // On a phone the liquid is gathered before the transparent layers begin (R.render), so that their picture need not be put away and fetched back for every kind of it
  early(c) {
    this.got = null;
    if (R.q > 1 || !(this.n || this.sheets.length)) return;
    this.got = this.all(c, true);
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
  },
  // every kind in the air. early: gather them all, the most common ones if there are too many → what light() needs of each. Otherwise each is gathered and lit in turn
  all(c, early) {
    const B = Beads,
      S = this.seen,
      T = this.to,
      out = [];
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
    this.eye = c.pos;
    this.pix = (2 * Math.tan(c.fov / 2)) / R.comp.h; // how wide a point of the picture is, a metre away
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    if (!this.cells) {
      this.cell();
      if (!early) this.back();
    }
    if (early) {
      const some = [];
      for (let k = 0; k < this.kinds.length; k++) if (S[k]) some.push(k);
      if (some.length > 1) some.sort((a, b) => S[b] - S[a]);
      if (some.length > this.MOST) some.length = this.MOST;
      const roe = eggs && some.length < this.MOST ? some.push(eggs - 1) - 1 : -1;
      this.begun = false;
      for (let i = 0; i < some.length; i++) {
        const g = this.gather(some[i], c, i === roe, false, i, some.length);
        if (g) out.push(g);
      }
      return out;
    }
    const go = (k, roe) => {
      const g = this.gather(k, c, roe, false);
      if (g) this.light(g, c);
    };
    this.begun = false;
    for (let k = 0; k < this.kinds.length; k++) if (S[k]) go(k, false);
    if (eggs) go(eggs - 1, true);
    return out;
  },
  draw(c) {
    const l = hyp(c.fwd[0], c.fwd[2]) || 1;
    this.ahead[0] = c.fwd[0] / l;
    this.ahead[1] = c.fwd[2] / l;
    BloodWater.draw(c);
    if (!this.n && !this.sheets.length) {
      const q = this.pool;
      if (!q || this.sized !== R.comp) this.ready(c);
      this.sized = R.comp;
      return this.hang(c);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    if (this.got) for (const g of this.got) this.light(g, c);
    else this.all(c, false);
    this.got = null;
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
// eggs, clear amber that gathers the light on its far side, each with a dark speck in it
const ROE_LOOK = {
  near: new Float32Array([0.9, 0.42, 0.1, 0.9, 0.42, 0.1]),
  deep: new Float32Array([0.62, 0.2, 0.035, 0.62, 0.2, 0.035]),
  ab: new Float32Array([28, 150, 620, 28, 150, 620]),
  k: new Float32Array([55, 55, 0.2, 0.012]),
  k2: new Float32Array([0, 0, 0.03, 0.6]),
  k3: new Float32Array([1, 1, 0, 0]),
  share: 0,
};
// ───── in the water it unrolls like smoke. Each plume is only remembered as it was born: a round, lumpy cloud. The water itself is a slow field of eddies, and every point of the
// picture is followed back through them to where it was when the plume was born, so the lumps are drawn out into veils and threads that get ever finer, and nothing blurs
const PLUMES = 16;
// how each lies in water. k: how much it colours, life: seconds until it is gone, film: it stays on top, with an edge; glow; thread: only the threads in it show
const PLUME_LOOK = {
  blood: { k: 1.15, life: 18 },
  brine: { k: 0.6, life: 12, thread: 1 },
  sea: { k: 0.5, life: 12, glow: 1 },
  tar: { k: 1.7, life: 45, film: 1 },
  oil: { k: 0.8, life: 34, film: 0.6, glow: -0.5 }, // half of that: colours play on it
  wax: { k: 1.5, life: 30, film: 1, glow: -1 }, // glow below nought: it sets, and lies on the water in floes
  silt: { k: 0.75, life: 12 },
  dust: { k: 0.45, life: 8 },
  light: { k: 0.5, life: 9, glow: 1 },
  ink: { k: 3.4, life: 26 },
  slag: { k: 0.9, life: 7, col: [0.045, 0.04, 0.037] }, // what was molten is quenched: grit and scale
  bell: { k: 0.6, life: 6, col: [0.06, 0.045, 0.03] },
};
const VS_DYE = `uniform mat4 uVP;uniform vec4 uBx;out vec3 vP;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vP=vec3(mix(uBx.x,uBx.z,q.x),0.,mix(uBx.y,uBx.w,q.y));gl_Position=uVP*vec4(vP,1.);}`;
const FS_DYE =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `in vec3 vP;out vec4 o;uniform sampler2D uZ;uniform sampler2D uFl;uniform sampler2D uRip;uniform vec4 uRR;uniform sampler2D uCell;uniform vec2 uRes;uniform vec2 uNF;uniform vec3 uFw;uniform vec4 uBa[${PLUMES}];uniform vec4 uBb[${PLUMES}];uniform vec4 uBd[${PLUMES}];uniform int uBM;uniform vec2 uSt;
// uBa: where, how wide at birth, how much. uBb: its colour, how old. uBd: seed, film, glow, how far off it can be by now. The youngest first. uSt: now, seconds to a step
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 nt(vec3 c){return mix(c,dot(c,vec3(.30,.50,.20))*vec3(1.18,.98,.92),.65);}
vec2 fl(vec2 p,float t){return (texture(uFl,p*.41+vec2(.013,-.009)*t).rg-.5)*.27+(texture(uFl,p*.97+vec2(-.021,.017)*t).ba-.5)*.17+vec2(.008,.005);}
void main(){vec2 p=vP.xz;float near=-1.;for(int i=0;i<uBM;i++){vec2 d=p-uBa[i].xy;near=max(near,uBd[i].w*uBd[i].w-dot(d,d));}if(near<=0.)discard; // nowhere near any of it
 vec3 V=uEye-vP;float dist=length(V);V/=dist;vec2 sc=gl_FragCoord.xy/uRes;if(lz(texture(uZ,sc).r)<dot(vP-uEye,uFw)-.05)discard;
 vec2 n=(texture(uCau,p*.085+vec2(.013,.009)*uT).ba-.5)*.075+(texture(uCau,p.yx*.21-vec2(.017,.021)*uT).ab-.5)*.055,ru=(p-uRR.xy)/uRR.z+.5;if(all(greaterThan(ru,vec2(.01)))&&all(lessThan(ru,vec2(.99)))){float e=1./float(textureSize(uRip,0).x);n+=vec2(texture(uRip,ru+vec2(e,0.)).r-texture(uRip,ru-vec2(e,0.)).r,texture(uRip,ru+vec2(0.,e)).r-texture(uRip,ru-vec2(0.,e)).r)*1.5;}
 vec3 N=normalize(vec3(-n.x,1.,-n.y));float nv=clamp(dot(N,V),.001,1.),F=.022+.978*pow(1.-nv,5.);
 vec2 q=p+n*.30,p0=q,ld=normalize(uL.xz+vec2(1e-3))*.011;float t=0.,D=0.,G=0.,top=0.,oil=0.,WA=0.,WS=0.,WD=0.;vec3 C=vec3(0.),CW=vec3(0.);
 float pw=max(length(dFdx(p)),length(dFdy(p))),lw=max(0.,log2(pw*2.6*256.)),pc=pw*2.6*8.;
 for(int i=0;i<uBM;i++){float a=uBb[i].w;for(int s=0;s<14;s++){float h1=min(uSt.y,a-t);if(h1<.002)break;vec2 k=fl(q,uSt.x-t);q-=fl(q-k*h1*.5,uSt.x-t-h1*.5)*h1;t+=h1;}
  if(uBd[i].z<-.9){ // wax sets as it meets the water: curds of all sizes that hang together where there is much of it, drift apart and hardly bend, and beads round them
   float go=1.-exp(-a*.45);vec2 e=mix(p0,q,.14)-uBa[i].xy;float R=uBa[i].z*(1.35+.65*go)+.03*go,l=dot(e,e)/(R*R);if(l>1.9)continue;
   vec2 u=e*(1.-.16*go)*2.2+uBd[i].x*7.;vec4 k=textureLod(uCell,u,lw),kl=textureLod(uCell,u+ld,lw),k2=textureLod(uCell,u*3.3+.37,lw+1.7);float de=smoothstep(1.7,.1,l+(k.w-.5)*1.3)*min(1.,uBa[i].w*1.4),ro=(.12+.66*fract(k.z*5.3))*(.35+.75*de),cr=.015+.05*go;
   float f=min(k.x-cr,ro-k.y/.6)+(k2.w-.5)*.20+(k.w-.5)*.22,fl_=min(kl.x-cr,ro-kl.y/.6)+(k2.w-.5)*.20+(kl.w-.5)*.22,m=smoothstep(-pc,pc,f)*step(.05,de),h=sqrt(clamp(f*3.4,0.,1.));
   float rb=.10+.26*fract(k2.z*7.),b=smoothstep(pc*3.3,-pc*3.3,k2.y/.6-rb)*step(k2.z,.62*de)*(1.-m),sl=clamp((h-sqrt(clamp(fl_*3.4,0.,1.)))*2.4,-1.,1.);WD=max(WD,smoothstep(-.30,0.,f)*(1.-m)*step(.05,de));
   float w=max(m,b);if(w>WA){WS=m>b?.50+.34*h+.55*sl+.20*(k2.w-.5):.92-.35*k2.y/(.6*rb);WA=w*(m>b?.60+.40*h:.95);CW=uBb[i].rgb;}continue;}
  // how far the eddies have drawn it out here: what they have pulled finer than the water can keep apart has run together again
  float R0=uBa[i].z,R=R0*(1.+1.4*(1.-exp(-a*1.9)))+.030*sqrt(a),pull=max(length(dFdx(q))/max(length(dFdx(p)),1e-5),length(dFdy(q))/max(length(dFdy(p)),1e-5));vec2 e=q-uBa[i].xy;float l=dot(e,e)/(R*R);if(l>1.6)continue;
  // it came down as a ring that rolls inside out: what is near the middle goes round more
  float sd=uBd[i].x,w=(sd-.5)*5.*(1.-exp(-a*.9))*exp(-l*2.2),cw=cos(w),sw=sin(w);e=vec2(e.x*cw-e.y*sw,e.x*sw+e.y*cw);vec2 g=e*(R0/R);
  float k1=1./(1.+pow(pull*.19,2.)),k2=1./(1.+pow(pull*.36,2.)),m=.5+(texture(uCau,g*1.1+sd*7.).b-.5)*k1*1.1+(texture(uCau,g*2.6-sd*3.).a-.5)*k2*.55;l+=(m-.5)*1.7;
  float d=smoothstep(1.25,.0,l)*(.05+1.4*smoothstep(.33,.74,m))*uBa[i].w*pow(R0/R,1.35);d=mix(d,smoothstep(.16,.24,d)*(.5+.8*d),uBd[i].y);
  C=(C*D+uBb[i].rgb*d)/max(D+d,1e-4);top=max(top,uBd[i].y*step(.01,d));oil=max(oil,step(uBd[i].z,-.1)*step(.004,d));D+=d;G+=max(uBd[i].z,0.)*d;}
 if(D<.004&&WA+WD<.004)discard;
 // a little of it is a red veil, much of it is dark
 float al=1.-exp(-D*1.35);vec3 c=C*mix(.92,.14,1.-exp(-D*.9));vec2 gr=vec2(dFdx(D),dFdy(D));float vis=visAt(vP+vec3(0.,.4,0.));
 vec3 E=nt(uAmbU)*.75*vis+nt(uLC*cookieSoft(vP))*vis*.22+.006;for(int i=0;i<uPN&&i<4;i++){vec3 l=uPL[i].xyz-vP;float d2=dot(l,l),r=uPL[i].w;if(d2<r*r){float wn=1.-pow(d2/(r*r),2.);E+=nt(uPC[i].rgb)*wn*wn/(d2+.2)*.25*max(l.y/sqrt(d2),0.);}}
 c=c*E*(1.+.22*clamp(gr.y*5.,-1.,1.))+C*G/max(D,.05)*al*1.6;float cl=al*(1.-F*(1.-.5*top)),fg=exp(-pow(dist*uFogD*.45,1.2));
 vec3 en=textureLod(uEnv,reflect(-V,N),1.5).rgb*F;c+=top*en*.7;vec4 r=vec4(c*cl,cl);
 // oil is a clear brown skin, and what is seen of it is mostly the light on it: in bands of colour where it is thin, plain where it is thick
 if(oil>0.){r*=.35+.35*smoothstep(.2,1.1,D);vec3 ir=.5+.21*cos(6.2832*(D*1.2+(texture(uCau,q*.9).b-.5)*.9+vec3(0.,.30,.62)));ir.g*=.90;float bd=smoothstep(.01,.10,D);r.rgb+=bd*mix(ir,vec3(.50,.43,.33),smoothstep(.35,1.4,D))*(en*4.5+E*.050);}
 r.a+=(1.-r.a)*WD*(1.-WA)*.38;r=mix(r,vec4(CW*vec3(.58,.73,.72)*E*WS+en*.6,1.),WA);o=r*fg;}`;
const BloodWater = {
  c: [], // what the water's own shader would draw of it: nothing any more
  p: Array.from({ length: PLUMES }, () => ({ on: false, x: 0, z: 0, r: 0, m: 0, to: 0, t: 0, s: null, L: null, sd: 0, col: [0, 0, 0] })),
  by: [], // those there are, the youngest first
  a: new Float32Array(PLUMES * 4),
  b: new Float32Array(PLUMES * 4),
  d: new Float32Array(PLUMES * 4),
  init() {
    // two fields of eddies, one slow and wide, one small, each the curl of a sum of waves: so they only stir, and never gather it or drive it apart
    const N = 128,
      D = new Uint8Array(N * N * 4),
      V = new Float32Array(N * N * 4),
      sum = [0, 0];
    let seed = 7;
    const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let f = 0; f < 2; f++)
      for (let w = 0; w < 14; w++) {
        const an = rn() * TAU,
          m = f ? 2.6 + 3 * rn() : 1 + 1.9 * rn(),
          kx = Math.round(cos(an) * m),
          ky = Math.round(sin(an) * m),
          l = hyp(kx, ky);
        if (!l) continue;
        const A = Math.pow(l, f ? -0.6 : -1.1),
          ph = rn() * TAU;
        for (let y = 0; y < N; y++)
          for (let x = 0; x < N; x++) {
            const s = A * cos(((kx * x + ky * y) / N) * TAU + ph),
              o = (y * N + x) * 4 + f * 2;
            V[o] += (s * ky) / l;
            V[o + 1] -= (s * kx) / l;
          }
      }
    for (let i = 0; i < V.length; i++) sum[(i >> 1) & 1] += V[i] * V[i];
    for (let i = 0; i < V.length; i++) D[i] = clamp(127.5 + (V[i] / Math.sqrt(sum[(i >> 1) & 1] / (N * N * 2))) * 40, 0, 255);
    this.eddies = texture({ w: N, h: N, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: D, wrap: gl.REPEAT });
    R.P.dye = new Program('dye', VS_DYE, FS_DYE);
    this.max = [7, 11, PLUMES][R.q];
    this.wipe();
  },
  // something has fallen in here
  cloud(x, z, r, s) {
    const L = PLUME_LOOK[s.is];
    if (!L || Wounds.level === 'none') return;
    let q = null;
    for (const p of this.by)
      if (p.s === s && p.t < 1.1 && hyp(p.x - x, p.z - z) < p.r * 1.3 + 0.05) {
        p.to = min(2.4, p.to + r * 3.2);
        p.grow = min(0.3, p.grow + r * 0.22);
        return;
      }
    if (this.by.length < this.max) for (const p of this.p) if (!p.on) q = q || p;
    if (!q) {
      // the one that shows least makes room
      for (const p of this.by) if (!q || p.m * (1 - p.t / p.L.life) < q.m * (1 - q.t / q.L.life)) q = p;
      this.by.splice(this.by.indexOf(q), 1);
    }
    const c2 = s.c2 || s.col,
      look = spillLook(s);
    q.on = true;
    q.x = x;
    q.z = z;
    q.r = q.grow = clamp(0.045 + r * 0.8, 0.05, 0.3);
    q.m = 0;
    q.to = min(1.7, 0.45 + r * 5);
    q.t = 0;
    q.s = s;
    q.L = L;
    q.sd = random();
    for (let c = 0; c < 3; c++) q.col[c] = L.col ? L.col[c] : L.thread ? c2[c] * 1.5 : L.glow < 0 ? lies(s).col[c] : L.film ? s.col[c] * 1.3 : s.dust ? s.col[c] : look.near[c];
    this.by.unshift(q);
  },
  step(dt) {
    if (!this.by.length) return;
    if (Wounds.level === 'none') return this.wipe();
    for (let i = this.by.length - 1; i >= 0; i--) {
      const q = this.by[i];
      q.t += dt;
      q.m = lerp(q.m, q.to, min(1, dt * 7));
      q.r = lerp(q.r, q.grow, min(1, dt * 4));
      if (q.t > q.L.life) {
        q.on = false;
        this.by.splice(i, 1);
      }
    }
  },
  // laid over the finished picture where the water can be seen
  draw(c) {
    const n = this.by.length;
    if (!n || !R.P.dye) return;
    if (!Spill.cells) {
      Spill.cell();
      Spill.back();
    }
    let x0 = 1e9,
      z0 = 1e9,
      x1 = -1e9,
      z1 = -1e9;
    for (let i = 0; i < n; i++) {
      const q = this.by[i],
        o = i * 4,
        far = q.r * 3.4 + 0.12 * sqrt(q.t) + 0.10 * min(q.t, 9) + 0.05,
        end = smooth(1, 0.45, q.t / q.L.life) * (q.L.film ? 1 : exp(-q.t / (q.L.life * 0.75)));
      this.a[o] = q.x;
      this.a[o + 1] = q.z;
      this.a[o + 2] = q.r;
      this.a[o + 3] = q.m * q.L.k * end * 1.9;
      this.b.set(q.col, o);
      this.b[o + 3] = q.t;
      this.d[o] = q.sd;
      this.d[o + 1] = q.L.film || 0;
      this.d[o + 2] = q.L.glow || 0;
      this.d[o + 3] = far;
      x0 = min(x0, q.x - far);
      z0 = min(z0, q.z - far);
      x1 = max(x1, q.x + far);
      z1 = max(z1, q.z + far);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    const p = R.P.dye.use();
    R.lit(p, c.pos);
    p.set('uVP', c.VP).set('uBx', x0, z0, x1, z1).set('uZ', R.main.d).set('uFl', this.eddies).set('uRip', R.ripA.c).set('uRR', R.rr).set('uCell', Spill.cells).set('uRes', R.comp.w, R.comp.h).set('uNF', c.near, c.far).set('uFw', c.fwd);
    p.set('uBa', this.a).set('uBb', this.b).set('uBd', this.d).set('uBM', n).set('uSt', G.time, [2.2, 1.6, 1.25][R.q]);
    gl.bindVertexArray(R.emptyVao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  },
  wipe() {
    for (const q of this.p) q.on = false;
    this.by.length = 0;
  },
};
// ───── marks on upright things: drops that struck and run down, fine spray, grooves cut by the blade. Laid over the finished picture by its depth, so any wall will do. The light
// on them is what the stone under them has, read out of the picture: so they lie in its shadows and never glow
const WALLS = 96,
  WALL_W = 28; // numbers to a mark
const VS_WALL = `layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 d;layout(location=4) in vec4 e;layout(location=5) in vec4 f;layout(location=6) in vec4 g_;uniform mat4 uVP;flat out vec4 vA;flat out vec4 vB;flat out vec4 vC;flat out vec4 vD;flat out vec4 vE;flat out vec4 vF;flat out vec4 vG;
// a: place, radius. b: which way the wall faces (x z), seed, kind. c: colour, how solid. d: which way it flew along the wall, long, tail, how thick (mm). e: when it struck, how
// fast it dries, how far it has run (m), hot. f: the second colour and its share. The place is where the drop came through the circle that stands for the wall; the stone itself may
// lie deeper. g_: how far the drop goes along the wall and up for every metre further in, and the seconds it takes: so it strikes where, and when, its path meets the stone.
// What is drawn is the far side of a box round all that, so it also works from close by
void main(){vA=a;vB=b;vC=c;vD=d;vE=e;vF=f;vG=g_;int g=1<<gl_VertexID;vec3 q=vec3((0x287a&g)!=0,(0x02af&g)!=0,(0x31e3&g)!=0)*2.-1.;vec3 N=vec3(b.x,0.,b.y),T=vec3(b.y,0.,-b.x);vec2 u=abs(vec2(cos(d.x),sin(d.x)));
 vec2 s=a.w*(b.w<.5?2.6*mix(vec2(1.),vec2(d.y),u):b.w<1.5?u*d.y+.45:mix(vec2(1.),vec2(d.y),u));float lo=b.w<.5?max(s.y,e.z+a.w+.02):s.y;vec2 k=g_.xy*.55;vec3 P=a.xyz+T*(q.x*s.x+(q.x>0.?max(k.x,0.):min(k.x,0.)))+vec3(0.,q.y>0.?s.y+max(k.y,0.):-lo+min(k.y,0.),0.)+N*(q.z>0.?.17:-.55);gl_Position=uVP*vec4(P,1.);}`;
const FS_WALL =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `flat in vec4 vA;flat in vec4 vB;flat in vec4 vC;flat in vec4 vD;flat in vec4 vE;flat in vec4 vF;flat in vec4 vG;out vec4 o;uniform sampler2D uZ;uniform sampler2D uSc;uniform vec2 uRes;uniform mat4 uIVP;uniform vec2 uW; // uW: now, metres to a point of the picture a metre away
${GLSL_DROP}
${GLSL_LAID}
vec3 nt(vec3 c){return mix(c,dot(c,vec3(.30,.50,.20))*vec3(1.18,.98,.92),.7);}
// where a point of the depth stands in the world
vec3 at(ivec2 t){vec4 w=uIVP*vec4(vec3((vec2(t)+.5)/vec2(textureSize(uZ,0)),texelFetch(uZ,t,0).r)*2.-1.,1.);return w.xyz/w.w;}
void main(){vec2 sc=gl_FragCoord.xy/uRes;float z=texture(uZ,sc).r;if(z>=.99999)discard;
 // Which way the wall faces, by the neighbours in the depth and not in the picture: that may be the larger of the two, and then dFdx finds a step at one of its points and none
 // at the next, which hatches the mark. At an edge the nearer neighbour is the one on the same thing. The point looked at is then put on that very plane
 ivec2 tx=ivec2(sc*vec2(textureSize(uZ,0)));vec3 c0=at(tx),x0=c0-at(tx-ivec2(1,0)),x1=at(tx+ivec2(1,0))-c0,y0=c0-at(tx-ivec2(0,1)),y1=at(tx+ivec2(0,1))-c0;
 vec3 Ng=normalize(cross(dot(x0,x0)<dot(x1,x1)?x0:x1,dot(y0,y0)<dot(y1,y1)?y0:y1));if(dot(Ng,uEye-c0)<0.)Ng=-Ng;
 vec4 w4=uIVP*vec4(vec3(sc,z)*2.-1.,1.);vec3 P=w4.xyz/w4.w,ray=P-uEye;P=uEye+ray*clamp(dot(c0-uEye,Ng)/min(dot(ray,Ng),-1e-4),.98,1.02);
 vec3 d=P-vA.xyz,N=vec3(vB.x,0.,vB.y),T=vec3(vB.y,0.,-vB.x),X=dFdx(P),Y=dFdy(P),V=uEye-P;float dn=dot(d,N),dist=length(V);V/=dist;
 float in_=max(-dn,0.),age=uW.x-vE.x-in_*vG.z;vec3 fl=normalize(N-T*vG.x-vec3(0.,vG.y,0.));float to=smoothstep(.12,.45,dot(Ng,fl))*smoothstep(-.55,-.46,dn);if(dn>.17||age<0.||to<.01)discard;
 float r=vA.w,s=vB.z*61.,px=dist*uW.y/max(.3,dot(Ng,V)),sf=clamp(px/r*1.2,.03,.9),t=0.,cv=0.,cl=1.-smoothstep(.46,.58,vC.w),fg=exp(-pow(dist*uFogD*.45,1.2));vec2 p=vec2(dot(d,T),d.y)-vG.xy*in_;
 if(vB.w>.5&&vB.w<1.5){ // a cut in the stone: dark at the bottom, a fresh pale lip where it chipped
  float ca=cos(vD.x),sa=sin(vD.x);vec2 q=vec2((p.x*ca+p.y*sa)/(r*vD.y),(p.y*ca-p.x*sa)/r);float n=nz(q*vec2(.7,.2)+vB.z).y,wd=(.10+.10*n)*(1.-q.x*q.x),e=q.y+n*.12,a=smoothstep(wd+sf*.4,wd*.4,abs(e))*step(abs(q.x),1.),ch=smoothstep(wd*2.1+sf*.3,wd,abs(e+n*.2))*step(abs(q.x),.9)*step(.05,n);if(a+ch<.01)discard;
  vec3 un=textureLod(uSc,sc,0.).rgb;o=vec4(un*(1.+1.6*ch)*max(a*.72,ch*.5)*fg*(1.-a*.85),max(a*.72,ch*.5)*fg);return;}
 if(vB.w<.5){float ca=cos(vD.x),sa=sin(vD.x);vec2 g=drop(vec2(p.x*ca+p.y*sa,p.y*ca-p.x*sa)/r,s,vD.y,vD.z,max(sf,.33*cl),sf<.4);cv=g.x;t=g.y*vD.w*(1.+step(.004,vE.z)*.55*clamp(-p.y/r,-.7,1.1));
  // what is too much to hold goes down the wall: a few runs, each from its own place and as far as there is liquid for it. Behind it lies a thin track with a rim on either side,
  // before it goes a round drop, which gets smaller the longer the track
  if(vE.z>.004&&p.y<r*.6)for(int i=0;i<5;i++){float fi=float(i),a=h(s+fi*3.7+2.),b=h(s+fi*5.1+7.),y=.25*r-p.y,L=vE.z*(i==0?1.:.12+.75*b*b)+.25*r;if(y<0.||y>L+.03)continue;
   float wa=smoothstep(0.,.10,y),st=smoothstep(0.,.022,y),x=p.x-(a-.5)*r*(i==0?.6:1.7)-(texture(uCau,vec2(y*.9+a*7.,b*3.)).b-.5)*.055*wa-(texture(uCau,vec2(y*3.1-b*5.,a)).a-.5)*.014*wa,w0=(.0021+.0024*h(s+fi*9.1))*min(1.5,.55+r*16.)*(1.-.35*y/L),w=max(w0,px*.6),e=abs(x)/w,k=min(1.,w0/w);
   float tr=smoothstep(1.15,.75,e)*smoothstep(L+w,L-w,y)*k*st;cv=max(cv,tr);t=max(t,tr*(.13+.42*exp(-pow((e-.72)/.26,2.)))*(.7+.6*texture(uCau,vec2(b,y*2.3)).a));
   float ws=w0*mix(2.3,1.35,clamp(vE.z*2.,0.,1.)),u=max(ws,px*.6);vec2 q=vec2(x/u,(y-L)/(u*(y>L?1.1:3.6)));float ti=(1.-dot(q,q))*st;cv=max(cv,smoothstep(0.,.3,ti)*min(1.,ws/u));t=max(t,sqrt(max(0.,ti))*1.7*min(1.,ws/u));}}
 else{ // the finest of it: a cloud of dots, thicker towards the middle of what struck here
  float ca=cos(vD.x),sa=sin(vD.x);vec2 q=vec2((p.x*ca+p.y*sa)/vD.y,p.y*ca-p.x*sa)/r;float l=dot(q,q);for(int j=0;j<3;j++){float fj=float(j),m=(9.+8.*fj)*r*5.;vec2 c=q*m+vec2(s,fj*7.3),id=floor(c),f=fract(c)-.5;float a=h(dot(id,vec2(1.7,5.3))+s),b=h(dot(id,vec2(3.1,.9))+s*2.);vec2 of=(vec2(a,b)-.5)*.5;float rr=.07+.20*a*b;
   float on=step(h(dot(id,vec2(.7,2.9))+s*3.),vD.w*exp(-l*4.5)*1.3-.03),R=max(rr,sf*m*.4),k=smoothstep(R,R*.55,length((f-of)*vec2(1./(1.+.6*(vD.y-1.)),1.)))*on*rr*rr/(R*R);cv=max(cv,k);t=max(t,k*.55);}}
 // its own shoulders, out of how thick it lies here and beside here
 vec3 r1=cross(Y,Ng),r2=cross(Ng,X);float H=min(t,2.2)*.0019,D=dot(X,r1);vec3 G=(dFdx(H)*r1+dFdy(H)*r2)*sign(D),n=normalize(abs(D)*Ng-G*step(length(X)+length(Y),px*9.));
 if(cv<.01||t<.006)discard;
 float set=vF.w<0.?1.:0.,no=texture(uCau,p*2.7+vB.z).a-.5,b=clamp(1.-age*vE.y*mix(1.5,.18,1.-exp(-t*.9)),0.,1.),sh=abs(vF.w);vec2 g;vec3 f0=vE.w>0.?max(vF.rgb*1.1,vec3(.04)):vec3(.04),c=vE.w>0.?vF.rgb*(.20+.5*(no+.5)*(no+.5)):mix(vC.rgb,vF.rgb,sh*smoothstep(-.02-.3*sh,.1,nz(p*3.1+vB.z*3.).x+no*.4));if(vG.w>.5){float f=smoothstep(.03,.2,t)*exp(-t*1.2);c=mix(c*.42,c*.3+(.5+.5*cos(6.2832*(t*2.6+nz(p*2.3).x*2.2)+vec3(0.,2.1,4.2)))*vec3(.13,.12,.14),f*.7);}vec4 la=laid(c,t,b,vC.w,set,no,g);la.rgb*=mix(vec3(1.),vec3(.52,.36,.36)*mix(1.12,.72,smoothstep(.25,1.1,t)),smoothstep(0.,.08,c.r-c.g*2.-c.b));float al=la.a*min(1.,cv*1.2)*to;
 vec2 e=vec2(5.)/uRes;vec3 un=(textureLod(uSc,sc,0.).rgb*2.+textureLod(uSc,sc+e*vec2(1.,.4),0.).rgb+textureLod(uSc,sc+e*vec2(-.4,1.),0.).rgb+textureLod(uSc,sc-e*vec2(1.,.4),0.).rgb+textureLod(uSc,sc-e*vec2(-.4,1.),0.).rgb)/6.;
 float vis=visAt(P+Ng*.2),nv=clamp(dot(n,V),.05,1.),al2=mix(.30,.010,g.x);vec3 L0=nt(uLC*cookieSoft(P)*vis),sp=vec3(0.),col=la.rgb*min(nt(un)*7.5+nt(mix(uAmbD,uAmbU,n.y*.5+.5))*.12*(.3+.7*vis),vec3(3.));{float nl=max(dot(n,uL),0.);vec3 h2=normalize(uL+V);sp+=L0*nl*min(dggx(max(dot(n,h2),0.),al2)*vsm(nv,nl,al2),14.)*fsch(f0,max(dot(V,h2),0.))*g.x;}
 // what is clear has no colour to show (cl): it soaks into the stone, which makes it half as bright however thin it lies, soft at its edge, and fades as one when it dries. A drop of it
 // gathers the light at its lower edge
 float on=min(1.,cv*1.2)*to,dr=smoothstep(0.,.6,b);if(cl>0.){al=mix(al,.56*smoothstep(0.,.10,t)*on*dr,cl);col=mix(col,un*2.6*smoothstep(.10,.6,t)*clamp((Ng.y-n.y)*1.7,0.,1.),cl);}
 for(int i=0;i<uPN&&i<4;i++){vec3 l=uPL[i].xyz-P;float d2=dot(l,l),Rr=uPL[i].w;if(d2>Rr*Rr)continue;l/=sqrt(d2);float wn=1.-pow(d2/(Rr*Rr),2.),nl=max(dot(n,l),0.);vec3 h2=normalize(l+V);sp+=nt(uPC[i].rgb)*wn*wn/(d2+.09)*nl*min(dggx(max(dot(n,h2),0.),max(al2,.03))*vsm(nv,nl,al2),14.)*fsch(f0,max(dot(V,h2),0.))*g.x;}
 {vec3 rf=reflect(-V,n);sp+=(nt(textureLod(uEnv,rf,1.+al2*8.).rgb)*(.3+.7*vis)*1.6+nt(un)*1.2)*(f0*1.1+.955*pow(1.-nv,5.))*g.x;}
 // what was molten gets a crust, or sets as the metal it is, and the last of its glow is in the cracks
 if(vE.w>.0){float k=vE.w*exp(-age*.55)*smoothstep(.02,.6,t);k*=mix(1.5*smoothstep(.50,.30,texture(uCau,p*6.1+vB.z).a),1.,smoothstep(.30,.75,k));col+=vec3(1.,.05+.4*k*k,.12*k*k*k)*(.12*k+3.*k*k*k);}
 else if(vE.w<0.){float k=-vE.w*exp(-age*vE.y*1.6);col+=mix(vC.rgb,vF.rgb,.35*smoothstep(.4,1.6,t))*k*(.10+.42*smoothstep(.05,1.3,t));al*=1.+.3*k;}
 o=vec4((col*al+sp*mix(al,on*dr,max(cl,vG.w)))*fg,al*fg);}`;
const WallMarks = {
  n: 0,
  at: 0,
  max: 96,
  d: new Float32Array(WALLS * WALL_W),
  to: new Float32Array(WALLS), // how far each will run in the end
  s: new Array(WALLS).fill(null),
  till: -1,
  init() {
    this.max = [36, 64, WALLS][R.q];
    this.vb = gl.createBuffer();
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.d.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 7; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, WALL_W * 4, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    this.wipe();
  },
  // kind: 0 a drop, 1 a groove, 2 fine spray. a: which way it flew along the wall, long, tail; mm: how thick; run: how far it will run
  put(x, y, z, r, nx, nz, s, kind, a, long, tail, mm, run) {
    const j = this.at,
      o = j * WALL_W,
      l = hyp(nx, nz) || 1,
      d = this.d,
      c = lies(s).col,
      c2 = lies(s).c2 || c;
    this.at = (j + 1) % this.max;
    this.n = min(this.max, this.n + 1);
    this.last = o;
    d[o] = x;
    d[o + 1] = y;
    d[o + 2] = z;
    d[o + 3] = r;
    d[o + 4] = nx / l;
    d[o + 5] = nz / l;
    d[o + 6] = random();
    d[o + 7] = kind;
    for (let k = 0; k < 3; k++) {
      d[o + 8 + k] = c[k];
      d[o + 20 + k] = c2[k];
    }
    d[o + 11] = kind === 1 || s.hot ? 1 : stainSolid(s);
    d[o + 12] = a;
    d[o + 13] = long;
    d[o + 14] = tail;
    d[o + 15] = mm;
    d[o + 16] = G.time;
    d[o + 17] = 1 / max(0.8, s.dry);
    d[o + 18] = 0;
    d[o + 19] = s.hot ? 1 : s.glow > 2 ? -1 : 0; // below nought: it is light, and goes out slowly
    const sh = s.c2 ? (s.c2[3] === undefined ? 1 : s.c2[3]) : 0;
    d[o + 23] = s.dry < 7 || s.hot ? -max(sh, 0.001) : sh; // below nought: it does not dry, it sets
    d[o + 24] = d[o + 25] = d[o + 26] = 0;
    d[o + 27] = s.sheen ? 1 : 0;
    this.to[j] = run;
    this.s[j] = s;
    this.till = max(this.till, G.time + 9);
    this.dirty = true;
  },
  // a drop of radius r has struck at x y z, where the wall faces nx nz, flying along v
  add(x, y, z, nx, nz, r, s, vx = 0, vy = 0, vz = 0) {
    if (s.dust) return;
    const l = hyp(nx, nz) || 1,
      vt = (vx * nz - vz * nx) / l,
      vn = max(0.3, -(vx * nx + vz * nz) / l),
      sp = hyp(vt, vy),
      fine = r < 0.0026,
      d = this.d;
    let best = -1;
    // one that is there already and still wet takes it in, and runs the further for it
    for (let j = 0; j < this.n; j++) {
      const o = j * WALL_W,
        k = d[o + 7];
      if (k !== (fine ? 2 : 0) || this.s[j] !== s || G.time - d[o + 16] > 6) continue;
      const q = hyp(d[o] - x, d[o + 1] - y, d[o + 2] - z);
      if (q < d[o + 3] * (fine ? 0.8 : 0.42)) best = j;
    }
    if (best >= 0) {
      const o = best * WALL_W;
      if (fine) d[o + 15] = min(0.95, d[o + 15] + 0.035);
      else {
        d[o + 15] = min(1.7, d[o + 15] + 9 * r);
        this.to[best] = min(1.5, this.to[best] + r * (r > 0.004 ? 14 : 5) * s.run);
      }
      this.till = max(this.till, G.time + 9);
      this.dirty = true;
      return;
    }
    const e = min(3.2, 1 + (0.75 * sp) / (vn + 0.5)),
      a = sp > 0.3 ? atan2(vy, vt) : -PI / 2;
    const R1 = r * (2.3 + 0.3 * min(7, hyp(vn, sp))) * s.spread * 1.2,
      ml = 4.19e6 * r * r * r;
    if (fine) this.put(x, y, z, rnd(0.1, 0.17), nx, nz, s, 2, a, min(1.8, e), 0, 0.12, 0);
    else this.put(x, y, z, R1, nx, nz, s, 0, a, e, sat((e - 1.2) * 0.5), clamp((ml * 0.95) / (R1 * R1 * e * 1000), 0.26, 1.6) * (s.thick || 1), ml > 0.13 ? min(0.9, 0.16 * Math.pow(ml, 0.75) * rnd(0.5, 1.5)) * s.run : 0);
    d[this.last + 24] = clamp(vt / vn, -1.1, 1.1);
    d[this.last + 25] = clamp(vy / vn, -1.1, 1.1);
    d[this.last + 26] = 1 / max(vn, 0.8);
  },
  groove(p, n, a, len) {
    this.put(p[0], p[1], p[2], 0.12, n[0], n[2], SPILLS.blood, 1, a, len / 0.12, 0, 1, 0);
  },
  // what runs creeps on, fast at first; what comes to the foot of the wall wells out on the floor there
  step(dt) {
    if (G.time > this.till) return;
    const d = this.d;
    for (let j = 0; j < this.n; j++) {
      const o = j * WALL_W,
        s = this.s[j];
      if (d[o + 7] > 0.5 || this.to[j] - d[o + 18] < 0.001) continue;
      const was = d[o + 18],
        g = max(0, World.height(d[o] + d[o + 4] * 0.1, d[o + 2] + d[o + 5] * 0.1, d[o + 1] - 0.3)),
        room = max(0, d[o + 1] - g),
        now = was + (this.to[j] - was) * (1 - exp(-dt * (s.thick > 1 ? 0.25 : 0.75)));
      d[o + 18] = min(now, room + 0.03);
      if (now > room) Stains.feed(d[o] + d[o + 4] * 0.05, d[o + 2] + d[o + 5] * 0.05, (now - was) * 6, s, g), (this.to[j] -= (now - was) * 0.5);
      this.dirty = true;
    }
  },
  draw(c) {
    if (!this.n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    if (this.dirty) gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d, 0, this.n * WALL_W);
    this.dirty = false;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.FRONT);
    const p = R.P.wall.use();
    R.lit(p, c.pos);
    p.set('uVP', c.VP).set('uZ', R.main.d).set('uSc', Spill.behind()).set('uIVP', c.I).set('uRes', R.comp.w, R.comp.h).set('uW', G.time, (2 * Math.tan(c.fov / 2)) / R.comp.h);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 14, this.n);
    gl.cullFace(gl.BACK);
    gl.disable(gl.CULL_FACE);
  },
  // what they were on is gone: o, one of World.solids. What is still in the air goes by
  leave(o) {
    listDrop(Spill.solids, o);
    for (let j = 0, k = 0; j < this.n; j++, k += WALL_W)
      if (abs(hyp(this.d[k] - o[0], this.d[k + 2] - o[1]) - o[2]) < 0.06) {
        this.d[k + 3] = this.d[k + 18] = this.to[j] = 0;
        this.s[j] = null;
        this.dirty = true;
      }
  },
  wipe() {
    this.n = this.at = 0;
    this.till = -1;
    this.s.fill(null);
  },
};
// ───── a little of it reaches the eye, but only when something is struck hard right before it. Two or three small drops, too close to be sharp, that bend the picture behind them,
// slide a little and are gone
const VS_LENS = `layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform float uAsp;out vec2 vQ;out vec2 vS;flat out vec4 vA;flat out vec4 vB;
// a: where, how large, seed. b: how it tints what is behind it, how much of it there is. The seed's whole part: how far it has slid, in tenths of its radius
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float s=floor(a.w)*.1;vQ=q*2.3;if(q.y>0.)vQ.y+=s;vA=vec4(a.xyz,fract(a.w));vB=vec4(b.rgb,b.w);vec2 p=a.xy+vQ*a.z*vec2(1./uAsp,1.);vS=vec2(s,p.y);gl_Position=vec4(p,0.,1.);}`;
const FS_LENS = `in vec2 vQ;in vec2 vS;flat in vec4 vA;flat in vec4 vB;out vec4 o;uniform sampler2D uCau;uniform sampler2D uSc;uniform vec2 uRes;
void main(){float s=vA.w*43.;vec2 n=texture(uCau,vQ*.06+vA.w*7.).ba-.5,p=vQ+n*1.1,o1=normalize(vA.xy),o2=vec2(-o1.y,o1.x),r=vec2(dot(p,o1),dot(p,o2));
 // it came flying outwards from the middle: so it is drawn out that way, and so lie the few small ones beside it
 float d=.74-length(r*vec2(r.x>0.?.62:.95,1.12+.25*r.x));for(int i=0;i<4;i++){float a=s*(1.+float(i)*1.7),b=(fract(a*2.7)-.5)*1.5;vec2 c=(o1*cos(b)+o2*sin(b))*(1.25+.75*fract(a*1.7));d=max(d,.05+.13*pow(fract(a*3.1),2.)-length(vQ-c));}
 float up=clamp(p.y/max(vS.x,.01),0.,1.),w=(.34-.22*up+n.x*.2)*step(0.,p.y)-abs(p.x);d=max(d,w*.75*(1.-up*up)); // where it slid it left a film
 float f=smoothstep(0.,.34,d);vec2 g=vec2(dFdx(d),dFdy(d));g/=max(length(g),1e-4);float e=1.-smoothstep(.02,.62,d);vec2 u=gl_FragCoord.xy/uRes;
 vec2 b=u+(g*e*2.2-vQ*.5)*vA.z*vec2(uRes.y/uRes.x,1.)*.5;vec3 c=vec3(0.);for(int i=0;i<4;i++){float a=float(i)*1.571+.7;c+=textureLod(uSc,clamp(b+vec2(cos(a),sin(a))*5./uRes,.002,.998),0.).rgb;}
 c*=.25;c=min(c,vec3(3.));float l=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(l),.45)*vB.rgb*mix(1.,.35,e)+vB.rgb*.012+vec3(.75,.85,.85)*l*smoothstep(.50,.0,length(vQ-vec2(-.22,.26)))*.5;
 float al=f*vB.w;if(al<.004)discard;o=vec4(c*al,al);}`;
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
  // a splash at p, thrown along d, k: how hard it was. Does any of it come this way?
  splash(p, d, s, k) {
    const c = R.cam;
    if (!c || !c.pos || Wounds.level !== 'full' || G.calm < 1 || s.dust || k < 1.5) return;
    const e = vsub(c.pos, p),
      l = vlen(e),
      near = 1 - l / 4.6; // the eye mostly stands further back than this
    if (near <= 0 || vdot(vnorm(e), d) < 0.1 || vdot(e, c.fwd) > 0) return;
    const n = min(4, floor(k * 2.4 * near + random() * 1.4)),
      N = spillLook(s).near,
      top = max(N[0], N[1], N[2], 0.02);
    for (let i = 0; i < n && this.d.length < 6; i++) {
      // never over the middle, where the fight is
      const a = rnd(TAU),
        r = rnd(0.62, 0.98);
      this.d.push({ x: cos(a) * r, y: sin(a) * r, r: rnd(0.2, 0.5) * rnd(0.2, 0.5) * (0.6 + 0.4 * near), s: random() * 0.998, t: 0, l: rnd(1.3, 2.4), c: [0, 1, 2].map(j => 0.82 * Math.pow(N[j] / top, 0.55) * min(1, 0.45 + top * 2)), v: 0, go: 0 });
    }
  },
  step(dt) {
    for (let i = this.d.length - 1; i >= 0; i--) {
      const q = this.d[i];
      q.t += dt;
      // sticks, lets go, sticks
      q.v = damp(q.v, q.t > 0.25 && sin(q.t * 3 + q.s * 20) > 0.1 ? 0.10 * (q.r / 0.05) : 0, 5, dt);
      q.y -= q.v * dt;
      q.go += (q.v * dt) / q.r;
      if (q.t > q.l) this.d.splice(i, 1);
    }
  },
  draw(c) {
    const n = min(8, this.d.length);
    if (!n) return;
    for (let i = 0; i < n; i++) {
      const q = this.d[i],
        o = i * 8;
      this.b[o] = q.x;
      this.b[o + 1] = q.y;
      this.b[o + 2] = q.r;
      this.b[o + 3] = floor(min(q.go, 6) * 10) + q.s;
      this.b.set(q.c, o + 4);
      this.b[o + 7] = 0.86 * min(1, q.t * 14) * smooth(1, 0.35, q.t / q.l);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.b);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    R.P.lens.use().set('uAsp', R.comp.w / R.comp.h).set('uCau', TEX.cau).set('uSc', Spill.behind()).set('uRes', R.comp.w, R.comp.h);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  },
};
