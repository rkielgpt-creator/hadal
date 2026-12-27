// ───────────────────────── what spills: drops, ropes, strings and drips, and the marks they leave on the ground ─────────────────────────
// Everything liquid is a bead with a size, and may hold on to the next bead. A row of beads that hold on is a rope: it stretches, thins, necks and
// parts into drops as a real one does. Beads that reach the ground become a stain there. All of it lives in fixed arrays; nothing is made in a fight.
// what runs out of things. col, c2: its colour and the threads in it; glow; op: how solid it looks (brine only tints what is under it); run: how readily
// it runs down skin; g: weight; lift: small drops turn and rise after this long; hold: how far a thread stretches before it parts (m);
// spread: how wide it lies; dry: seconds until a stain is only a stain, and if it is hot, until it is cold
const SPILLS = {
  brine: { is: 'brine', col: [0.018, 0.058, 0.054], c2: [0.125, 0.0058, 0.005, 1], glow: 0.25, op: 0.45, run: 1, g: 9.5, lift: 0.5, hold: 0.16, spread: 1.2, dry: 40, roe: 0.3 },
  blood: { is: 'blood', col: [0.11, 0.0045, 0.0035], c2: [0.03, 0.0012, 0.001, 0.5], glow: 0, op: 0.94, run: 1, g: 9.8, hold: 0.18, spread: 1, dry: 60 },
  water: { is: 'water', col: [0.02, 0.04, 0.04], glow: 0, op: 0.16, run: 1.4, g: 9.8, lift: 0.7, hold: 0.09, spread: 1.7, dry: 15 },
  tar: { is: 'tar', col: [0.006, 0.005, 0.004], c2: [0.03, 0.017, 0.008, 0.6], glow: 0, op: 1, run: 0.55, g: 9.8, hold: 0.7, spread: 0.6, dry: 500, thick: 1.5 },
  oil: { is: 'oil', col: [0.085, 0.04, 0.012], c2: [0.15, 0.075, 0.018, 0.5], glow: 0, op: 0.7, run: 1.1, g: 9.4, hold: 0.22, spread: 1.8, dry: 90, burns: 1 },
  wax: { is: 'wax', col: [0.62, 0.46, 0.25], glow: 0, op: 1, rough: 0.35, run: 0.5, g: 9.8, hold: 0.3, spread: 0.5, dry: 2, thick: 1.2 },
  silt: { is: 'silt', col: [0.2, 0.19, 0.15], glow: 0, op: 1, rough: 0.95, run: 0.7, g: 8.5, hold: 0, spread: 0.9, dry: 0, dust: 1 },
  light: { is: 'light', col: [0.12, 0.42, 0.5], c2: [0.7, 0.9, 0.9, 0.7], glow: 3.2, op: 0.6, run: 0.5, g: 4, lift: 0.22, all: 1, hold: 0.3, spread: 1, dry: 12 },
  ink: { is: 'ink', col: [0.004, 0.004, 0.009], c2: [0.025, 0.012, 0.045, 0.7], glow: 0, op: 1, run: 0.8, g: 3.5, lift: 0.12, all: 1, hold: 0.5, spread: 1.3, dry: 60, cloud: 1 },
  slag: { is: 'slag', col: [1.0, 0.13, 0.012], c2: [0.05, 0.02, 0.015, 0.8], glow: 1.8, op: 1, rough: 0.5, run: 0.7, g: 9.8, hold: 0.25, spread: 0.6, dry: 7, hot: 1, thick: 1.2 },
  // what Tamsin and her work have for blood. It sets as what it is
  bell: { is: 'bell', col: [1.0, 0.2, 0.02], c2: [0.34, 0.19, 0.075, 0.8], glow: 2.1, op: 1, rough: 0.3, run: 0.85, g: 9.8, hold: 0.25, spread: 0.6, dry: 7, hot: 1, thick: 1.2 },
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
const BEADS = 640,
  SPILL_DRAW = 1024; // pieces drawn: a thread between two beads is bent into up to three
const VS_BEAD = `layout(location=0) in vec4 b_a;layout(location=1) in vec4 b_b;layout(location=2) in vec4 b_c;layout(location=3) in vec4 b_d;uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uR;uniform vec3 uU;uniform float uPix;
out vec2 vQ;flat out vec4 vG;flat out vec4 vC;flat out vec4 vD;out vec3 vW;flat out vec3 vA;flat out vec3 vS;flat out float vM;
// far off a drop is drawn as large as it must be to be seen, near by as fine as it is: from where the player looks, a true drop is less than a pixel
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 m=(b_a.xyz+b_b.xyz)*.5,f=uEye-m;float el=length(f);f/=el;float mn=uPix*el*1.25,k=b_d.x<-1.5?1.:clamp(el*.36,.40,2.);float r0=max(b_a.w*k,mn),r1=max(b_b.w*k,b_d.x<0.?mn*.3:mn);vM=mn;
 vec3 u=b_a.xyz-b_b.xyz;u-=f*dot(u,f);float L=length(u);u=L>1e-5?u/L:uU;vec3 s=cross(u,f);float rm=max(r0,r1);
 vQ=vec2(q.x*rm*1.1,q.y>0.?L+r0*1.1:-r1*1.1);vG=vec4(r0,r1,L,min(1.,.45+(b_a.w+b_b.w)*k/(r0+r1)*.75));vC=b_c;vD=b_d;vA=u;vS=s;vW=b_b.xyz+s*vQ.x+u*vQ.y;gl_Position=uVP*vec4(vW,1.);}`;
const FS_BEAD =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `in vec2 vQ;flat in vec4 vG;flat in vec4 vC;flat in vec4 vD;in vec3 vW;flat in vec3 vA;flat in vec3 vS;flat in float vM;out vec4 o;uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){float z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);float soft=clamp((sz-z)*60.+.5,0.,1.);if(soft<=0.)discard;
 // beads on a thread: each keeps its roundness, and between them the thread goes thin, the thinner the further it is drawn. A single drop has a tail
 float L=max(vG.z,1e-5),t=clamp(vQ.y/L,0.,1.),r,sl;
 if(vD.x<0.){float q=sqrt(t+.0004);r=mix(vG.y,vG.x,q);sl=(vG.x-vG.y)*.5/(q*L);}
 else{float a1=t*L,a0=L-a1,c0=2.4*vG.x*vG.x,c1=2.4*vG.y*vG.y,th=max(min(vG.x,vG.y)*(1.-vD.x),vM),k0=(vG.x-th)*exp(-a0*a0/c0),k1=(vG.y-th)*exp(-a1*a1/c1);r=min(th+k0+k1,max(vG.x,vG.y));sl=2.*(k0*a0/c0-k1*a1/c1);}
 vec3 V=normalize(uEye-vW),N;float up,cov=1.;
 if(vD.x<-1.5){ // a sheet: thin, uneven, tearing into holes with a thicker rim round each
  float wl=vG.x,x=vQ.x/max(mix(vG.y,wl,clamp(t*1.25,0.,1.)),1e-4),yy=vQ.y/L;vec2 pp=vec2(vQ.x,vQ.y)/wl,q=pp*.085+vD.y*vec2(7.,3.);
  // fingers run out ahead of the front edge
  float fg=texture(uCau,vec2(x*.11+vD.y*5.,vD.y*9.)).b-.5,ed=length(vec2(x*.92,(yy-.42-fg*.55)*1.75));
  float hc=texture(uCau,q).b*.7,h0=hc+texture(uCau,q*2.7+.3).a*.42,hx=texture(uCau,q+vec2(.012,0.)).b*.7,hy=texture(uCau,q+vec2(0.,.012)).b*.7;
  float m=h0-(.24+.46*vD.w*vD.w+1.15*smoothstep(.3,1.,ed));if(m<0.)discard;
  up=clamp(m*4.,.05,1.);r=.014*(1.+2.2*smoothstep(.06,.0,m));N=normalize(V+vS*(hc-hx)*6.+vA*(hc-hy)*6.);cov=smoothstep(0.,.025,m)*smoothstep(1.,.7,vD.w);}
 else{vec2 e=vec2(vQ.x,vQ.y-t*vG.z)/r;float d=dot(e,e);if(d>1.)discard;up=sqrt(1.-d);cov=clamp((1.-sqrt(d))*r*1.25/vM,0.,1.);N=normalize(vS*e.x+vA*(e.y-clamp(sl,-1.5,1.5))+V*up);}
 soft*=cov;float rgh=vD.x<-1.5?.06:vD.w;float n=texture(uCau,vec2(vD.y*7.+vQ.y*9.,vD.y*3.+vQ.x*20.)).b-.5;
 float op=vD.z,nv=clamp(dot(N,V),.03,1.);vec3 c=vC.rgb*(.75+.5*fract(vD.y*13.7));float thin=exp(-up*r*260.)*(1.-rgh);c*=mix(.5,1.7,thin);op*=1.-.4*thin;float sh=visAt(vW);float dif=max(dot(N,uL),0.)*.6+.4;vec3 H=normalize(uL+V);
 vec3 L0=uLC*cookieSoft(vW)*sh;vec3 col=c*(L0*dif*.45+mix(uAmbD,uAmbU,N.y*.5+.5)*(.3+.7*sh));col+=c*(uAmbU*1.3*(.3+.7*sh)+L0*.5)*(.35+thin); // light comes through it
 float glo=1.-rgh;float sp=pow(max(dot(N,H),0.),mix(12.,160.,glo));vec3 spec=L0*sp*1.6*glo;
 for(int i=0;i<uPN&&i<4;i++){vec3 l=uPL[i].xyz-vW;float d2=dot(l,l),R_=uPL[i].w;if(d2>R_*R_)continue;l/=sqrt(d2);float wn=clamp(1.-pow(d2/(R_*R_),2.),0.,1.);vec3 lc=uPC[i].rgb*wn*wn/(d2+.09);col+=c*lc*(max(dot(N,l),0.)*.34+.12*pow(max(dot(-V,l),0.),3.)*(1.-op*.6));spec+=lc*pow(max(dot(N,normalize(l+V)),0.),mix(10.,140.,glo))*.9*glo;}
 float F=.03+.97*pow(1.-nv,5.);spec+=textureLod(uEnv,reflect(-V,N),1.5).rgb*F*(.2+.8*sh)*glo;col+=c*vC.w*(1.+n);
  // molten: gold where it is thick, sullen red at the edges, with a skin of clinker forming on it as it goes
 if(vC.w>1.5&&vC.r>vC.b*4.){float T=vD.x<-1.5?clamp(.28+up*.8,0.,1.)*(1.-.62*vD.w):.36+.64*up,cr=texture(uCau,vec2(vQ.x*3.1+vD.y*11.,vQ.y*2.3-vD.y*5.)).a+n*.5;T*=1.-.72*smoothstep(.5,.62,cr);col=(mix(vec3(.2,.007,.0006),vec3(1.5,.23,.012),T*T)+vec3(1.4,.7,.12)*pow(T,8.))*vC.r*vC.w*.6+c*.1;spec*=.35;}
 float a=mix(op,1.,F*.7*glo)*vG.w*soft;float dist=length(vW-uEye);float fg=exp(-pow(dist*uFogD*.45,1.2));a*=smoothstep(.12,.5,dist);o=vec4((col*mix(op,1.,.25)*vG.w*soft+spec*vG.w*soft)*fg,a*fg);}`;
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
// what lies there hot goes cold: a little is taken from the heat of every mark at once
// uAt: or all of it, where water has run out: the place in the window and how wide, in pixels, and how wide that is
const FS_COOL = `out vec4 o;uniform float uK;uniform vec4 uAt;void main(){float k=uK;if(uAt.z>0.){vec2 d=abs(gl_FragCoord.xy-uAt.xy);d=min(d,uAt.w-d);k*=1.-smoothstep(.75,1.,length(d)/uAt.z);}o=vec4(0.,0.,k,0.);}`;
const Stains = {
  on: false,
  heat: 0, // seconds until the last of them is cold
  wash: [], // where water has run over them
  cool: 0,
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
    this.fw = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fw);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.wet.t, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // each mark: x z radius angle | kind seed growth gloss | r g b strength | heat, when it fell, long, tail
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
      hot = s && s.hot,
      m = hot ? 0.97 + 0.03 * random() : c2 ? (kind === 1 && s.op < 0.6 ? 0.6 : 0.35) + 0.5 * random() * min(1, c2[3] === undefined ? 1 : c2[3]) : 0;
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
    d[i + 12] = hot && kindWet(o.kind) ? (kind === 1 ? 1 : min(0.95, 0.5 + r * 7)) : 0;
    d[i + 13] = G.time;
    if (d[i + 12]) this.heat = max(this.heat, SPILLS.slag.dry * d[i + 12] + 0.5);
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
    if (d[i + 12]) this.b[o + 12] = max(0, d[i + 12] - (G.time - d[i + 13]) / SPILLS.slag.dry);
  },
  chill(dt) {
    if (this.heat <= 0) return void (this.wash.length = 0);
    this.heat -= dt;
    this.cool += dt;
    const S = STAIN_M,
      px = this.N / S,
      w = this.wash.pop();
    if (w) this.take(1, [(((w[0] % S) + S) % S) * px, (((w[1] % S) + S) % S) * px, w[2] * px, this.N]);
    const k = ((this.cool / SPILLS.slag.dry) * 255) | 0; // the picture holds 255 steps
    if (k < 3) return;
    this.cool -= (k / 255) * SPILLS.slag.dry;
    this.take(k / 255, [0, 0, 0, 0]);
  },
  // water runs out over x, z: what was hot there is cold
  quench(x, z, r) {
    if (!this.on || this.heat <= 0) return;
    this.wash.push([x, z, r]);
    for (let j = 0; j < this.n; j++) {
      const i = ((this.at - 1 - j + this.max) % this.max) * 16;
      if (this.d[i + 12] && hypot(this.d[i] - x, this.d[i + 1] - z) < r) this.d[i + 12] = 0;
    }
    for (const p of this.pools) if (spillOf(p.blood).hot && hypot(p.x - x, p.z - z) < r) p.t = p.time + 99;
  },
  take(k, at) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fw);
    gl.viewport(0, 0, this.N, this.N);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT);
    gl.colorMask(false, false, true, false);
    R.P.cool.use().set('uK', k).set('uAt', ...at);
    fsTri();
    gl.colorMask(true, true, true, true);
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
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
    // the two nearest that are still hot light what is round them
    if (this.heat > 0) {
      let n = 0;
      for (let j = this.pools.length - 1; j >= 0 && n < 2; j--) {
        const p = this.pools[j],
          s = spillOf(p.blood),
          k = s.hot ? sat(1.15 - (p.t = p.t > p.time ? p.t + dt : p.t) / (p.time + s.dry * 0.8)) : 0;
        if (k < 0.05 || p.r < 0.15) continue;
        n++;
        G.light([p.x, World.height(p.x, p.z) + 0.3, p.z], [2.2 * k * k, 0.6 * k * k, 0.1 * k * k], 2.4 + p.r * 2, 0.06);
      }
    }
  },
  // before the picture is drawn
  flush(cx, cz) {
    if (!this.on) return;
    this.chill(G.dt);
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
    this.heat = this.cool = 0;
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
  a: new Float32Array(BEADS), // age
  k: new Uint8Array(BEADS), // substance
  l: new Int16Array(BEADS).fill(-1), // the bead it holds on to
  L: new Float32Array(BEADS), // how long that thread was when it was made
  f: new Uint8Array(BEADS), // 1 fine (vanishes instead of staining) 2 turns and rises 4 roe 8 held in place by something else
  s: new Float32Array(BEADS), // seed
};
// one step for all of them. Those that reached the floor are put in `hit`; returns how many
const beadHit = new Int16Array(BEADS);
function beadMove(B, n, dt, G, D, LI, H) {
  let c = 0;
  const { x, y, z, vx, vy, vz, r, t, a, k, l, L, f } = B;
  for (let i = 0; i < n; i++) {
    if (t[i] <= 0) continue;
    a[i] += dt;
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
    const dr = Math.exp(-(D[q] + (f[i] & 2 ? 1.6 : 0)) * dt);
    vx[i] *= dr;
    vy[i] = vy[i] * dr + g * dt;
    vz[i] *= dr;
    const j = l[i];
    if (j >= 0) {
      if (t[j] <= 0) l[i] = -1;
      else {
        // surface tension: draws the pair together a little and evens out how fast they go; the thread parts when it is stretched too far
        const dx = x[j] - x[i],
          dy = y[j] - y[i],
          dz = z[j] - z[i],
          d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6;
        if (d > H[q] + L[i]) l[i] = -1;
        else {
          const p = ((d - L[i]) / d) * 26 * dt,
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
  pours: [],
  ties: [], // threads held at both ends
  solids: [],
  sheets: [], // thin ones, thrown off a blow
  q: 1,
  init() {
    this.kinds = SPILL_ID.map(k => SPILLS[k]);
    this.kinds.forEach((k, i) => this.rule(i, k));
    this.buf = new Float32Array(SPILL_DRAW * 16);
    this.to = new Int16Array(BEADS);
    this.vb = gl.createBuffer();
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
  },
  rule(i, k) {
    this.G[i] = k.g;
    this.D[i] = k.dust ? 2.6 : k.cloud ? 2.4 : 0.35;
    this.LI[i] = k.lift === undefined ? 1e9 : k.lift;
    this.H[i] = k.hold;
  },
  id(b) {
    const s = spillOf(b);
    if (s.no !== undefined) return s.no;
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
    // it leaves in a few jets, fast at the tip and slow at the root, each a little bent: they stretch as they fly, neck, and part into drops
    const J = s.hold ? max(1, round(am * rnd(1.6, 3.2))) : 0,
      B = Beads;
    for (let j = 0; j < J; j++) {
      const m = 3 + ((random() * 5) | 0),
        v = sp * rnd(0.55, 1.25),
        a = [dir[0] + rnd(-w, w) * 0.8, dir[1] + rnd(-w, w) * 0.8 + 0.12, dir[2] + rnd(-w, w) * 0.8],
        b = [rnd(-0.4, 0.4), rnd(-0.25, 0.4), rnd(-0.4, 0.4)],
        r = (0.0046 + 0.0085 * pow(random(), 1.7)) * th,
        ph = rnd(TAU),
        cu = rnd(0.12, 0.34);
      let last = -1;
      for (let i = 0; i < m; i++) {
        const u = i / (m - 1),
          q = v * (0.3 + 0.9 * u),
          // no jet is straight: it leaves a moving, ragged mouth
          x = (a[0] + b[0] * u + cu * sin(ph + u * 4.3)) * q,
          y = (a[1] + b[1] * u + cu * sin(ph * 1.7 + u * 5.1)) * q,
          z = (a[2] + b[2] * u + cu * cos(ph + u * 3.7)) * q,
          k_ = this.bead(k, p[0] + x * 0.006, p[1] + y * 0.006, p[2] + z * 0.006, x, y, z, r * rnd(0.45, 1.15) * (1.2 - 0.5 * u), rnd(1.4, 2.6));
        if (k_ < 0) break;
        if (last >= 0) {
          B.l[k_] = last;
          B.L[k_] = 0.014;
        }
        last = k_;
      }
    }
    const n = round((J ? 11 : 16) * am);
    for (let i = 0; i < n; i++) {
      const v = sp * (0.25 + 0.95 * random()),
        r = (0.0021 + 0.0085 * pow(random(), 2.8)) * th,
        fine = r < 0.0044;
      this.bead(
        k,
        p[0] + rnd(-0.02, 0.02),
        p[1] + rnd(-0.02, 0.02),
        p[2] + rnd(-0.02, 0.02),
        dir[0] * v + rnd(-w, w) * sp * 0.6,
        dir[1] * v + rnd(-w, w) * sp * 0.6 + rnd(0, 0.9),
        dir[2] * v + rnd(-w, w) * sp * 0.6,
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
  puff(p, dir, s, am) {
    // things that hang in the air: ink, dust, light
    const n = max(1, round(3 * am));
    for (let i = 0; i < n; i++)
      FX.add({
        p,
        v: vadd(vmul(dir, rnd(0.3, 1.3)), [rnd(-0.4, 0.4), rnd(0, 0.5), rnd(-0.4, 0.4)]),
        t: s.is === 'light' ? 0 : 1,
        s: rnd(0.05, 0.12),
        s1: rnd(0.3, 0.6) * (s.cloud ? 1.3 : 1),
        c: s.is === 'light' ? vmul(s.col, 1.2) : vmul(s.col, 0.5),
        a: s.is === 'light' ? 0 : s.cloud ? 0.9 : 0.4,
        l: rnd(0.7, 1.6) * (s.cloud ? 1.6 : 1),
        g: s.cloud ? 0.9 : s.is === 'light' ? 1.2 : 0.1,
        d: 2.2,
        w: rnd(-0.8, 0.8),
        sw: 1,
      });
  },
  // a sheet of it, thrown off a blow: it opens like a fan, tears into holes and is gone in half a second. Works its own way, without beads
  sheet(p, d, blood, k = 1) {
    if (Wounds.level !== 'full') return;
    const s = spillOf(blood);
    if (!s.hold || s.dust) return;
    this.mist(p, d, s, k);
    if (R.q === 0 && k < 1.2) return;
    if (this.sheets.length > 5) this.sheets.shift();
    const v = (2.3 + 1.6 * k) * rnd(0.85, 1.15);
    this.sheets.push({ p: p.slice(), v: vmul(d, v), w: (0.075 + 0.06 * k) * (s.thick || 1), t: 0, life: rnd(0.34, 0.46) * (0.8 + 0.2 * k), s, sd: random() * 0.98 });
  },
  // the finest of it hangs for a moment as a haze
  mist(p, d, s, k = 1) {
    const c = s.c2 && s.c2[0] > s.col[0] ? vlerp(s.col, s.c2, 0.5) : s.col,
      n = R.q === 0 ? 1 : k > 1.2 ? 3 : 2;
    if (s.op < 0.3) {
      // clear water shows by its froth: a pale puff, and drops that catch the light
      for (let i = 0; i < n + 1; i++)
        FX.add({ p: vmad(p, d, 0.04 + 0.07 * i), v: vadd(vmul(d, rnd(0.8, 2.2) * k), [rnd(-0.4, 0.4), rnd(0, 0.5), rnd(-0.4, 0.4)]), t: 1, s: rnd(0.05, 0.1), s1: rnd(0.26, 0.46) * (0.7 + 0.3 * k), c: [0.17, 0.25, 0.25], a: 0.34, l: rnd(0.3, 0.6), d: 4.5, g: -1.4, w: rnd(-1, 1), fi: 0.05 });
      for (let i = 0; i < round(9 * k * this.q); i++)
        FX.add({ p, v: vadd(vmul(d, rnd(0.8, 3.4) * k), [rnd(-1, 1), rnd(0, 1.6), rnd(-1, 1)]), t: 2, s: rnd(0.008, 0.017), c: [0.42, 0.66, 0.66], a: 0, l: rnd(0.3, 0.7), g: -9, d: 1, st: 0.2 });
      return;
    }
    for (let i = 0; i < n; i++)
      FX.add({ p: vmad(p, d, 0.05 + 0.08 * i), v: vadd(vmul(d, rnd(0.7, 2) * k), [rnd(-0.3, 0.3), rnd(-0.1, 0.35), rnd(-0.3, 0.3)]), t: 1, s: rnd(0.05, 0.09), s1: rnd(0.24, 0.42) * (0.7 + 0.3 * k), c: vmul(c, 0.5), a: 0.3, l: rnd(0.35, 0.75), d: 4.5, g: -0.8, w: rnd(-1, 1), fi: 0.06 });
  },
  stepSheets(dt) {
    for (let i = this.sheets.length - 1; i >= 0; i--) if ((this.sheets[i].t += dt) > this.sheets[i].life) this.sheets.splice(i, 1);
  },
  // a rope of liquid: beads one after another, holding on. Call each frame with the last bead returned
  rope(prev, k, p, v, r, life = 2) {
    const j = 0.09 * hypot(v[0], v[1], v[2]),
      i = this.bead(k, p[0], p[1], p[2], v[0] + rnd(-j, j), v[1] + rnd(-j, j), v[2] + rnd(-j, j), r * rnd(0.6, 1.2), life, 0);
    if (i >= 0 && prev >= 0 && Beads.t[prev] > 0) {
      Beads.l[i] = prev;
      const B = Beads;
      B.L[i] = min(0.05, hypot(B.x[i] - B.x[prev], B.y[i] - B.y[prev], B.z[i] - B.z[prev]) * 0.6);
    }
    return i;
  },
  // let it run from a moving point for a while. follow(out) gives the point now
  pour(p, o = {}) {
    if (Wounds.level === 'none' || this.pours.length > 15) return null;
    const q = { p: p.slice(), k: this.id(o.blood), s: spillOf(o.blood), rate: (o.rate || 1) * (Wounds.level === 'less' ? 0.3 : 1), t: 0, time: o.time || 3, f: o.follow, d: o.dir || [0, 0, 0], sp: o.speed || 0.4, due: 0, last: -1, o };
    this.pours.push(q);
    return q;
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
    this.sheets.length && this.stepSheets(dt);
    this.ties.length && this.stepTies(dt);
    this.pours.length && this.stepPours(dt);
    if (!this.n) return;
    const c = beadMove(Beads, this.n, dt, this.G, this.D, this.LI, this.H);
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
        const k = s[2] / (hypot(dx, dz) || 1); // it is some way inside already
        if (B.r[i] > 0.0025) WallMarks.add(s[0] + dx * k, B.y[i], s[1] + dz * k, dx, dz, B.r[i] * 5, this.kinds[B.k[i]]);
        B.t[i] = 0;
        break;
      }
    }
  },
  stepPours(dt) {
    for (let j = this.pours.length - 1; j >= 0; j--) {
      const q = this.pours[j];
      q.t += dt;
      if (q.t > q.time) {
        this.pours.splice(j, 1);
        continue;
      }
      if (q.f && q.f(q.p, q.d) === false) {
        this.pours.splice(j, 1);
        continue;
      }
      const u = 1 - q.t / q.time,
        pulse = q.o.pulse ? 0.35 + 0.65 * pow(0.5 + 0.5 * sin(q.t * 8.5), 2) : 1;
      q.due += dt * 34 * q.rate * u * this.q;
      while (q.due > 1) {
        q.due -= 1;
        const v = q.sp * pulse * (0.4 + 0.6 * u) * rnd(0.85, 1.15);
        q.v = q.v || [0, 0, 0];
        const w = q.t * 7 + q.k;
        for (let c = 0; c < 3; c++) q.v[c] = q.d[c] * v + 0.05 * sin(w * (1 + c * 0.37)) + rnd(-0.012, 0.012);
        q.last = this.rope(q.last, q.k, q.p, q.v, rnd(0.0048, 0.0085) * (0.5 + 0.6 * min(1, q.rate)) * (q.s.thick || 1) * (0.7 + 0.5 * pulse));
      }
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
  draw(c) {
    if (!this.n && !this.sheets.length) return;
    const B = Beads,
      D = this.buf,
      T = this.to,
      bend = R.q === 0 ? 1 : R.q === 1 ? 2 : 3;
    let m = 0;
    for (const q of this.sheets) {
      // the front runs ahead, the root hangs back; both fall
      const u = q.t / q.life,
        a = (1 - Math.exp(-3 * q.t)) / 3 + 0.012,
        b = a * 0.3 - 0.02,
        f = q.s.g * 0.5 * q.t * q.t,
        o = m++ * 16;
      for (let c = 0; c < 3; c++) {
        D[o + c] = q.p[c] + q.v[c] * a - (c === 1 ? f : 0);
        D[o + 4 + c] = q.p[c] + q.v[c] * b - (c === 1 ? f * 0.5 : 0);
        D[o + 8 + c] = q.s.c2 && q.s.op < 0.6 ? lerp(q.s.col[c], q.s.c2[c], 0.75) : q.s.col[c]; // thin fluids are seen by the threads in them
      }
      D[o + 3] = q.w * (0.5 + 6.5 * a);
      D[o + 7] = q.w * (0.3 + 1.4 * a);
      D[o + 11] = q.s.op < 0.6 && q.s.glow < 1 ? 0 : q.s.glow;
      D[o + 12] = -2;
      D[o + 13] = q.sd;
      D[o + 14] = max(0.55, q.s.op);
      D[o + 15] = u;
    }
    if (bend > 1) {
      T.fill(-1, 0, this.n);
      for (let i = 0; i < this.n; i++) if (B.t[i] > 0 && B.l[i] >= 0) T[B.l[i]] = i;
    }
    for (let i = 0; i < this.n; i++) {
      if (B.t[i] <= 0) continue;
      if (m > SPILL_DRAW - 4) break;
      const s = this.kinds[B.k[i]],
        o = m++ * 16,
        j = B.l[i],
        roe = B.f[i] & 4,
        r = B.r[i] * min(1, B.t[i] * (B.f[i] & 2 ? 1.2 : 6)),
        c2 = s.c2,
        two = c2 && !roe && B.s[i] < 0.5 * (c2[3] === undefined ? 1 : c2[3]),
        C = roe ? ROE_COL : two ? c2 : s.col,
        gl_ = roe ? 0.25 : two && c2[0] > c2[2] * 4 ? s.glow * 0.1 : s.glow;
      D[o] = B.x[i];
      D[o + 1] = B.y[i];
      D[o + 2] = B.z[i];
      D[o + 3] = r;
      if (j >= 0 && B.t[j] > 0) {
        D[o + 4] = B.x[j];
        D[o + 5] = B.y[j];
        D[o + 6] = B.z[j];
        D[o + 7] = B.r[j];
        const d = hypot(D[o] - D[o + 4], D[o + 1] - D[o + 5], D[o + 2] - D[o + 6]);
        D[o + 12] = min(0.9, (1.15 * d) / (s.hold + 0.03));
      } else {
        // a single drop is drawn out along its way
        const h = roe ? 0 : 0.0075;
        D[o + 4] = B.x[i] - B.vx[i] * h;
        D[o + 5] = B.y[i] - B.vy[i] * h;
        D[o + 6] = B.z[i] - B.vz[i] * h;
        D[o + 7] = r * (roe ? 1 : 0.2);
        D[o + 12] = roe ? 0 : -1;
      }
      D[o + 8] = C[0];
      D[o + 9] = C[1];
      D[o + 10] = C[2];
      D[o + 11] = gl_;
      D[o + 13] = B.s[i];
      D[o + 14] = roe || two ? 0.95 : s.op;
      D[o + 15] = s.rough || 0.05;
      if (bend > 1 && j >= 0 && B.t[j] > 0) {
        // the thread follows the curve of the whole rope, not a straight line from drop to drop
        const a = T[i],
          e = B.l[j],
          x0 = a >= 0 ? a : i,
          x3 = e >= 0 && B.t[e] > 0 ? e : j,
          st = D[o + 12],
          r1 = B.r[j];
        let q = o;
        for (let h = 1; h <= bend; h++) {
          const u = h / bend,
            u2 = u * u,
            u3 = u2 * u,
            w0 = -0.5 * u + u2 - 0.5 * u3,
            w1 = 1 - 2.5 * u2 + 1.5 * u3,
            w2 = 0.5 * u + 2 * u2 - 1.5 * u3,
            w3 = -0.5 * u2 + 0.5 * u3,
            nr = (r + (r1 - r) * u) * (h === bend ? 1 : 1 - st * 0.8);
          D[q + 4] = B.x[x0] * w0 + B.x[i] * w1 + B.x[j] * w2 + B.x[x3] * w3;
          D[q + 5] = B.y[x0] * w0 + B.y[i] * w1 + B.y[j] * w2 + B.y[x3] * w3;
          D[q + 6] = B.z[x0] * w0 + B.z[i] * w1 + B.z[j] * w2 + B.z[x3] * w3;
          D[q + 7] = nr;
          D[q + 12] = st * 0.35;
          if (h === bend) break;
          const n = m++ * 16;
          D.copyWithin(n, q, q + 16);
          for (let c = 0; c < 4; c++) D[n + c] = D[q + 4 + c];
          q = n;
        }
      }
    }
    if (!m) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, D, 0, m * 16);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    const p = R.P.bead.use();
    R.lit(p, c.pos);
    p.set('uVP', c.VP)
      .set('uR', c.right)
      .set('uU', c.up)
      .set('uZ', R.main.d)
      .set('uNF', c.near, c.far)
      .set('uRes', R.comp.w, R.comp.h)
      .set('uPix', (2 * Math.tan(c.fov / 2)) / R.comp.h);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m);
  },
};
const ROE_COL = [0.85, 0.5, 0.2];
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
// where a point of the depth stands in the world
vec3 at(ivec2 t){vec4 w=uIVP*vec4(vec3((vec2(t)+.5)/vec2(textureSize(uZ,0)),texelFetch(uZ,t,0).r)*2.-1.,1.);return w.xyz/w.w;}
void main(){vec2 sc=gl_FragCoord.xy/uRes;float z=texture(uZ,sc).r;if(z>=.99999)discard;vec4 w=uIVP*vec4(vec3(sc,z)*2.-1.,1.);vec3 P=w.xyz/w.w,d=P-vA.xyz,N=vB.xyz;float dn=dot(d,N);if(dn>.12||dn<-.30)discard; // the wall is not quite as round as what keeps people out of it, and nobody in front of it is meant
 // Which way the wall faces, by the neighbours in the depth and not in the picture: that may be the larger of the two, and then dFdx finds a step at one of
 // its points and none at the next, which hatches the mark. At an edge the nearer neighbour is the one on the same thing
 ivec2 t=ivec2(sc*vec2(textureSize(uZ,0)));vec3 c=at(t),x0=c-at(t-ivec2(1,0)),x1=at(t+ivec2(1,0))-c,y0=c-at(t-ivec2(0,1)),y1=at(t+ivec2(0,1))-c;
 vec3 Ng=normalize(cross(dot(x0,x0)<dot(x1,x1)?x0:x1,dot(y0,y0)<dot(y1,y1)?y0:y1));if(dot(Ng,uEye-P)<0.)Ng=-Ng;if(abs(Ng.y)>.75)discard;
 if(vD.x<.5){vec3 T=normalize(cross(vec3(0,1,0),N));vec2 p=vec2(dot(d,T),d.y)/vA.w;float s=vB.w*61.;vec2 n=texture(uCau,p*.13+s*.37).ba-.5,m=texture(uCau,p*.41-s*.21).ba-.5;float an=atan(p.y,p.x),l=length(p);
  float rim=.50+.14*cos(an*floor(6.+h(s)*8.)+s)+n.x*.6+m.x*.25;float a=smoothstep(rim,rim-.10,l);for(int i=0;i<7;i++){float fi=float(i);vec2 c=vec2(cos(h(s+fi*3.1)*6.28),sin(h(s+fi*5.3)*6.28))*(.6+.75*h(s+fi*7.7));a=max(a,smoothstep(1.,.6,length(p-c)/(.05+.10*h(s+fi*1.7))));}
  float cx=p.x*3.+s,id=floor(cx),len=vD.y*(.2+h(id*3.3+s));float dr=smoothstep(.34,.14,abs(fract(cx+m.x*.5*smoothstep(0.,-1.,p.y))-.5))*step(-len-.3,p.y)*step(p.y,0.)*step(abs(p.x),.62)*step(.35,h(id+s));a=max(a,dr*.9);a*=vC.w;if(a<.01)discard;
  float vis=visAt(P+Ng*.2);vec3 L=mix(uAmbD,uAmbU,.5)*(.2+.8*vis)+uLC*max(dot(Ng,uL),0.)*cookieSoft(P)*.12;for(int i=0;i<uPN&&i<4;i++){vec3 l=uPL[i].xyz-P;float d2=dot(l,l),r=uPL[i].w;if(d2<r*r){float wn=1.-pow(d2/(r*r),2.);L+=uPC[i].rgb*wn*wn/(d2+.09)*max(dot(Ng,normalize(l)),0.)*.3;}}
  float fg=exp(-pow(length(P-uEye)*uFogD*.45,1.2));o=vec4(vC.rgb*L*a*fg,a*fg*.92);
  // metal: bright while it is new, and black from its edges inward as it sets
  if(vD.w>0.){float q=clamp(exp((vD.w-uT)*.4)*1.35-(.45+n.y*.9+m.y*.6)*.5-.25*smoothstep(rim-.3,rim,l),0.,1.);o=vec4((vec3(.055,.038,.03)*L+mix(vec3(1.1,.07,.006),vec3(3.,.95,.14),q)*q*.85)*a*fg,a*fg*.96);}}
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
  // hot: when it was poured, for what is molten
  put(x, y, z, r, nx, nz, col, k, kind, a, long, hot = 0) {
    const o = this.at * 16,
      l = hypot(nx, nz) || 1,
      d = this.d;
    this.at = (this.at + 1) % WALLS;
    this.n = min(WALLS, this.n + 1);
    d.set([x, y, z, r, nx / l, 0, nz / l, random(), col[0], col[1], col[2], k, kind, a, long, hot], o);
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
        if (s.hot) this.d[o + 15] = max(0.01, G.time);
        this.dirty = true;
        return;
      }
    }
    const c = s.c2 && random() < 0.6 ? s.c2 : s.col;
    this.put(x, y, z, clamp(r * 2.4, 0.03, 0.2), nx, nz, c, 0.4 + 0.6 * s.op, 0, 0.5 + random(), 1, s.hot ? max(0.01, G.time) : 0);
  },
  groove(p, n, a, len, c = MATTER.stone.c) {
    this.put(p[0], p[1], p[2], 0.12, n[0], n[2], c, 1, 1, a, len / 0.12);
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
    p.set('uVP', c.VP).set('uR', c.right).set('uU', c.up).set('uZ', R.main.d).set('uIVP', c.I).set('uRes', R.comp.w, R.comp.h).set('uT', G.time);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n);
  },
  // what they were on is gone: o, one of World.solids. What is still in the air goes by
  leave(o) {
    listDrop(Spill.solids, o);
    for (let k = 0; k < this.n * 16; k += 16)
      if (abs(hypot(this.d[k] - o[0], this.d[k + 2] - o[1]) - o[2]) < 0.06) {
        this.d[k + 3] = 0;
        this.dirty = true;
      }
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
