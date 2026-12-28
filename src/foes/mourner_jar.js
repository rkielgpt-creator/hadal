// ───────────────────────── the jar: glass, old seawater, and somebody asleep in it ─────────────────────────
// One draw. The fragment follows its ray in through the glass, bends it, swims it past a sleeper kept as a small solid of distances
// (made on the graphics card when the creature arrives, so that no two are the same person), and out of the far side, where the world is upside down.
// The water is sea, and wants to rise like the rest of it: it is held in by the top of the glass, and its surface is underneath.
const JAR = { R: 0.204, C: 0.345, D: 0.215, foot: 3.758 }; // radius, height of the straight part, height of the dome. As in baker/foe_mourner.cpp
const GLSL_JAR_SDF = `
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k*(1./6.);}
float sx(float a,float b,float k){return -sm(-a,-b,k);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-5);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*h)-mix(r1,r2,h);}
float hh(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
`;
// box of each solid, in the sleeper's own metres
const SLEEPER = {
  fc: [0, 0.002, 0.006],
  fe: [0.084, 0.118, 0.07],
  fn: [72, 100, 60],
  hc: [0, 0.055, -0.03],
  he: [0.15, 0.19, 0.14],
  hn: [64, 80, 60],
};
const FS_SLEEPER = `in vec2 uv;out vec4 o;uniform float uW;uniform vec3 uC;uniform vec3 uE;uniform vec4 uA;uniform float uK;
${GLSL_JAR_SDF}
// a face, lids shut. Metres; origin between the cheekbones; +z out of it. uA: width, nose, lips, years
float face(vec3 p){p.x*=1.-.10*uA.x;p.y*=1.+.05*uA.x;float yr=uA.w;vec3 q=vec3(abs(p.x),p.yz);
 float d=ell(p-vec3(0.,.031,-.032),vec3(.0690,.0920,.0840));
 d=sm(d,ell(p-vec3(0.,-.030,-.008),vec3(.0510,.0660,.0560)),.040);
 d=sm(d,ell(p-vec3(0.,-.0835,.0215),vec3(.0190,.0130,.0160)),.030);
 d=sm(d,ell(q-vec3(.0350,-.0230,.0130),vec3(.0215,.0250,.0250)*(1.-.12*yr)),.030);
 d=sm(d,ell(q-vec3(.0465,.0085,.0125),vec3(.0160,.0090,.0180)),.022);
 d=sm(d,cap(q,vec3(.0110,.0445,.0410),vec3(.0440,.0430,.0215),.0080,.0065),.022);
 d=sx(d,-ell(q-vec3(.0300,.0250,.0540),vec3(.0180,.0120,.0170)),.016);
 d=sx(d,-ell(q-vec3(.0420,-.0200,.0480),vec3(.0140,.0180,.0120)),.026*(.55+.45*yr)+.004);
 float lid=ell(q-vec3(.0302,.0232,.0240),vec3(.0160,.0122,.0145));d=sm(d,lid,.0050);
 d=sx(d,-cap(q,vec3(.0165,.0325,.0420),vec3(.0440,.0310,.0300),.0011,.0009),.0035); // fold above the lid
 float nl=uA.y*.004;
 d=sm(d,cap(p,vec3(0.,.0350,.0430),vec3(0.,-.0040-nl,.0600+nl*.6),.0052,.0074),.0130);
 d=sm(d,length(p-vec3(0.,-.0088-nl,.0612+nl*.6))-.0084,.0070);
 d=sm(d,ell(q-vec3(.0104,-.0112-nl,.0512),vec3(.0062,.0058,.0082)),.0055);
 d=sx(d,-ell(q-vec3(.0056,-.0172-nl,.0545),vec3(.0030,.0026,.0050)),.0028);
 d=sm(d,ell(p-vec3(0.,-.0315,.0430),vec3(.0200,.0120,.0120)),.0140);
 d=sx(d,-cap(p,vec3(0.,-.0215,.0615),vec3(0.,-.0290,.0600),.0024,.0020),.0040);
 float lp=.85+.35*uA.z;
 d=sm(d,cap(q,vec3(.0030,-.0345,.0538),vec3(.0205,-.0388,.0432),.0042*lp,.0018),.0040);
 d=sm(d,cap(q,vec3(.0,-.0442,.0520),vec3(.0168,-.0408,.0440),.0054*lp,.0020),.0045);
 d=sx(d,-cap(q,vec3(0.,-.0392,.0590),vec3(.0215,-.0394,.0462),.0011,.0007),.0022);
 d=sx(d,-ell(p-vec3(0.,-.0565,.0540),vec3(.0150,.0055,.0080)),.0100);
 d=sm(d,ell(q-vec3(.0670,.0100,-.0270),vec3(.0070,.0210,.0120)),.0070);
 // years: a line from nose to mouth, and one between the brows
 d=sx(d,-cap(q,vec3(.0165,-.0130,.0490),vec3(.0290,-.0380,.0400),.0012,.0009),.0060*yr+.0005);
 // only a face: a shell, thinning, with a torn edge
 float an=atan(p.x,p.y);float ed=-.020+.007*sin(an*3.+1.)+.005*sin(an*5.+2.6)+.0025*sin(an*11.+1.7*sin(an*4.))+.022*smoothstep(-.03,-.11,p.y);
 float th=mix(.0022,.0085,smoothstep(ed,ed+.05,p.z));d=sx(d,-(d+th),.0020);return sx(d,ed-p.z,.0030);}
// hair: some twenty locks, rooted along the edge of the face, let go in water. r how solid, g across the lock (for the fine lines), b nearness to the root
vec3 hair(vec3 p){float best=1e3,ac=0.,rt=0.;for(int i=0;i<36;i++){float f=float(i),a=hh(f+uK*31.),b=hh(f*1.7+9.+uK*17.),c=hh(f*2.3+4.+uK*7.);float th=(f+.8*a)/36.*TAU2-PI2;
  // roots go round the edge of the face, thick at the crown, none at the chin. Each lock then goes where the water takes it, and its neighbours nearly with it
  float up=cos(th);if(up<-.42)continue;vec3 N=normalize(vec3(sin(th)*1.1,up,-.55-.5*b));vec3 x=vec3(sin(th)*(.062+.007*b),.030+up*.082,-.016-.030*b);float L=mix(.10,.255,c*c)*(.85+.2*up)/8.;float side=smoothstep(.45,.95,abs(sin(th)))*step(up,.45)*step(.35,a);vec3 lift=mix(vec3(sin(th)*.15,.75,-.25),vec3(sin(th)*.25,-.85,.30+.5*b),side);
  float w0=.0046+.0034*b;for(int j=0;j<8;j++){float t=float(j)/8.,t2=t+.125;vec3 g=vec3(sin(x.y*30.+uK*2.+x.z*12.)+.6*sin(x.z*41.+f*.35),.7*sin(x.x*27.+uK*5.+f*.2),cos(x.y*25.+uK*3.+x.x*17.)+.5*sin(f*1.7));vec3 d=normalize(N*max(0.,1.3-3.2*t)+lift*(.35+.9*t)+g*(.25+1.05*t));
   float ra=length(x.xz-vec2(0.,-.012));d.xz-=(x.xz-vec2(0.,-.012))/max(ra,.01)*smoothstep(.095,.140,ra)*1.6;d.y-=smoothstep(.13,.19,x.y)*1.5;vec3 y=x+normalize(d)*L;vec3 u=p-x,v=y-x;float h=clamp(dot(u,v)/dot(v,v),0.,1.);vec3 e=u-v*h;float tt=mix(t,t2,h);float R=w0*pow(1.-tt,.55)*(1.+.25*sin(f*3.+tt*11.))+.0003;float q=length(e)-R;if(q<best){best=q;vec3 sd=normalize(cross(v,vec3(.3,.2,1.)));ac=dot(e,sd)/max(R,.0008)+f*.37;rt=1.-tt;}x=y;}}
 // and lies close over the crown
 float cr=ell(p-vec3(0.,.034,-.036),vec3(.0720,.0925,.0800));cr=max(cr,-(p.y-.050-.95*p.z-.012*sin(p.x*60.)));cr=max(cr,-.052-p.z);if(cr<best){best=min(best,cr+.0015);ac=p.x*90.;rt=1.;}
 return vec3(smoothstep(.0026,-.0016,best),fract(ac*.5),rt);}
void main(){vec3 p=uC+(vec3(uv,uW)*2.-1.)*uE;if(uK<0.){float d=face(p);o=vec4(d*16.+.5,0.,0.,1.);}else o=vec4(hair(p),1.);}`;
const VS_JAR = `layout(location=0) in vec3 j_p;layout(location=1) in vec4 j_n;uniform mat4 uVP;uniform mat4 uJ;uniform float uGrow;out vec3 vP;out vec3 vQ;out vec3 vM;out float vK;
void main(){vQ=j_p;vM=j_n.xyz;vK=j_n.w;vec4 w=uJ*vec4(j_p+j_n.xyz*uGrow,1.);vP=w.xyz;gl_Position=uVP*w;}`;
const FS_JAR = `
in vec3 vP;in vec3 vQ;in vec3 vM;in float vK;out vec4 o;
uniform mat4 uJ;uniform sampler3D uFace;uniform sampler3D uHair;uniform sampler2D uZ;uniform sampler2D uVol;uniform vec2 uNF;uniform vec2 uRes;
uniform mat4 uFM;       // jar to sleeper, metres
uniform float uFS;      // how big the sleeper is
uniform vec4 uWa;       // the water's underside: slope x, slope z, height, how disturbed
uniform vec4 uSl;       // sleeper: lids open, mouth open, looking x, looking y
uniform vec4 uCk[4];    // cracks: angle, height, reach, seed
uniform vec4 uMood;     // light of the water rgb, how angry
uniform vec4 uHC;       // hair colour, and how much of it there is
uniform vec4 uSk;       // skin tint, years
uniform vec4 uBu[3];    // bubbles: jar space, radius
uniform vec2 uEnd;      // how much of the water is left to see; dissolve
const float JR=${JAR.R},JC=${JAR.C},JD=${JAR.D};
const vec3 FC=vec3(${SLEEPER.fc}),FE=vec3(${SLEEPER.fe}),HC=vec3(${SLEEPER.hc}),HE=vec3(${SLEEPER.he});
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
// from inside: how far to the glass, and its outward normal there
float outOf(vec3 q,vec3 d,out vec3 n){float t=1e3;n=vec3(0.,1.,0.);float a=dot(d.xz,d.xz),b=dot(q.xz,d.xz),c=dot(q.xz,q.xz)-JR*JR;
 if(a>1e-6){float tc=(-b+sqrt(max(b*b-a*c,0.)))/a;float y=q.y+d.y*tc;if(y<=JC){t=tc;vec2 k=(q.xz+d.xz*tc)/JR;n=vec3(k.x,0.,k.y);}}
 if(t>1e2){vec3 s=vec3(1./JR,1./JD,1./JR),p=(q-vec3(0.,JC,0.))*s,e=d*s;float A=dot(e,e),B=dot(p,e),C=dot(p,p)-1.;t=max(0.,(-B+sqrt(max(B*B-A*C,0.)))/A);n=normalize((p+e*t)*s);}
 return max(t,0.);}
float edge(vec2 p){float r=length(p);return uWa.z+dot(p,uWa.xy)+uWa.w*(.010*sin(p.x*23.+uT*5.1)+.008*sin(p.y*29.-uT*4.3))+.0012*sin(r*90.-uT*3.);}
// the sleeper: lids and jaw move by bending the space the solid is read in
vec3 bendJaw(vec3 p){float m=uSl.y;if(m>.001){float k=smoothstep(-.0385,-.0385-.012-.02*m,p.y)*smoothstep(-.03,.02,p.z);p.y+=m*.024*k;p.z+=m*.006*k;}return p;}
float solid(vec3 p){return (texture(uFace,(p-FC)/FE*.5+.5).r-.5)*.0625;}
vec3 hairAt(vec3 p){float far=smoothstep(.05,.19,length(p-vec3(0.,.03,-.03)));float t=uT*.55;p+=far*vec3(.022*sin(p.y*19.+t*1.3)+.012*sin(p.z*31.-t),.012*sin(p.x*21.+t*.9),.020*sin(p.y*17.-t*1.1+1.));p.xz+=uWa.xy*far*.25;return texture(uHair,(p-HC)/HE*.5+.5).rgb;}
vec3 sky2(vec3 d,float r){vec3 w=mat3(uJ)*d;return textureLod(uEnv,w,r).rgb;}
void main(){
 float z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);if(sz<z-.004)discard;
 vec3 V=normalize(uEye-vP);mat3 J=mat3(uJ);vec3 n=normalize(vM),d=normalize((vP-uEye)*J);float vis=visAt(vP+normalize(J*n)*.25);
 vec3 Lj=uL*J;float ang=atan(vQ.x,vQ.z);
 // old glass is not flat. Cracks: spokes and rings from where it was struck; every shard sits a little differently
 vec3 wv=vec3(texture(uCau,vec2(ang*.5,vQ.y*1.6)).b-.5,texture(uCau,vec2(ang*.6+.3,vQ.y*1.3)).a-.5,0.);n=normalize(n+wv.xyx*.045);
 float line=0.,frost=0.,wd=.0007+.00045*z;
 for(int i=0;i<4;i++){if(uCk[i].z<=0.)continue;float da=ang-uCk[i].x;da-=TAU*floor(da/TAU+.5);float ry=vQ.y>JC?(vQ.y-JC)*1.25+JC:vQ.y;vec2 p=vec2(da*JR*(vQ.y>JC?sqrt(max(0.,1.-pow((vQ.y-JC)/JD,2.))):1.),ry-uCk[i].y);
  float r=length(p),se=uCk[i].w;float wob=.16*(texture(uCau,p*1.7+se).b-.5);float a=(atan(p.x,p.y)/TAU+.5+wob*.5)*11.;float id=floor(a),fa=fract(a),off=.2+.6*h1(id+se*7.);float reach=uCk[i].z*(.45+.75*h1(id*3.1+se*5.));
  float sp=abs(fa-off)*r*TAU/11.;float sid=id+step(off,fa);line=max(line,smoothstep(wd,wd*.25,sp)*step(r,reach)*smoothstep(0.,.010,r)*(1.-.6*r/reach));
  float rr=r+wob*.05+.010*h1(sid*1.3+se);float k=rr/uCk[i].z;for(int j=0;j<3;j++){float R=(.16+.22*float(j))*(.8+.5*h1(sid+float(j)*9.+se));line=max(line,smoothstep(wd,wd*.25,abs(k-R)*uCk[i].z)*step(h1(sid*7.+float(j)*3.+se),.62)*.8);}
  float in_=smoothstep(reach,reach*.55,r);vec2 h=h2(vec2(sid,floor(k*4.5)+se*11.))-.5;n=normalize(n+vec3(h.x,h.y,h.x*.6)*.30*in_);frost=max(frost,smoothstep(.022,.003,r)*.8);}
 float nv=clamp(dot(-d,n),.02,1.);float F=.04+.96*pow(1.-nv,5.);
 vec3 R=reflect(d,n);vec3 refl=sky2(R,.6)*(.15+.85*vis);
 // light that gets in: sea-light from above, lamps from wherever they are
 float sh=shadowAt(vP,normalize(J*vM),max(dot(normalize(J*vM),uL),0.),gl_FragCoord.xy);vec3 sea=uLC*(.35+.65*sh)*cookieSoft(vP);
 vec3 jc=(uJ*vec4(0.,.28,0.,1.)).xyz;vec3 lamp=vec3(0.),ld=vec3(0.);for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-jc;float d2=dot(l,l),r=uPL[i].w;if(d2>r*r||d2<.09)continue;float w=clamp(1.-pow(d2/(r*r),2.),0.,1.);vec3 c=uPC[i].rgb*w*w/(d2+.09);lamp+=c;ld+=normalize(l)*dot(c,vec3(.4));}
 ld=length(ld)>1e-4?normalize(ld*J):vec3(0.,0.,1.);
 vec3 glow=uMood.rgb;vec3 amb=mix(uAmbD,uAmbU,.7)*(.25+.75*vis);
 vec3 SIG=vec3(4.2,1.35,1.7)*(1.+uMood.w*vec3(-.6,1.6,1.8));
 vec3 col=vec3(0.);vec3 T=vec3(1.);float cov=0.;
 vec3 q=vQ;bool wet=q.y>edge(q.xz);vec3 r=d;
 if(vK>.5){ // the knob: solid glass, a small upside-down world
  vec3 r2=refract(d,n,1./1.5);vec3 n2=normalize(n+r2*1.6);vec3 e=refract(r2,-n2,1.5);if(dot(e,e)<.1)e=reflect(r2,-n2);col=sky2(e,1.)*vec3(.45,.62,.58)*(.2+.8*vis)+glow*.10;wet=false;T=vec3(0.);}
 else{
  r=wet?refract(d,n,1./1.33):normalize(mix(d,refract(d,n,1./1.5),.12));vec3 no;float t=outOf(q,r,no);
  if(!wet){ // under the water: a hand's breadth of stale air, and the foot of the jar
   float ny=r.y-dot(r.xz,uWa.xy);float tp=ny>1e-4?(edge(q.xz)-q.y)/ny:1e3;float tf=r.y<-1e-4?-q.y/r.y:1e3;
   if(tp<t&&tp<tf){q+=r*tp;vec3 m=normalize(vec3(uWa.x,-1.,uWa.y)+.06*vec3(sin(q.x*70.+uT*3.),0.,cos(q.z*64.-uT*2.6)));float c=clamp(-dot(r,m),0.,1.);float f=.02+.98*pow(1.-c,5.);col+=f*(glow*.35+amb*.35);T*=1.-f;r=refract(r,m,1./1.33);q+=r*.001;wet=true;t=outOf(q,r,no);}
   else if(tf<t){vec3 p=q+r*tf;float rr=length(p.xz)/JR;float s=texture(uCau,p.xz*2.3).b;vec3 fl=mix(vec3(.030,.026,.020),vec3(.34,.36,.32),smoothstep(.62,.95,rr+.35*(s-.5))*.7);/*a ring lost from a finger*/float g=abs(length((p.xz-vec2(.062,.071))*vec2(1.,1.25))-.0105)-.0021;fl=mix(fl,vec3(1.1,.72,.28),smoothstep(.0012,-.0004,g));
    col+=T*fl*(glow*.75+amb*.5+lamp*.3);T=vec3(0.);}
   else{col+=T*sky2(r,1.2)*.75*(.2+.8*vis);T=vec3(0.);}}
  if(wet){ // ── through the water
   float ny=r.y-dot(r.xz,uWa.xy);float tp=ny<-1e-4?(edge(q.xz)-q.y)/ny:1e3;bool under=tp<t;if(under)t=max(tp,0.);
   vec3 fo=(uFM*vec4(q,1.)).xyz,fd=mat3(uFM)*r;float k=length(fd);fd/=k; // the sleeper's own metres
   float tm=t*k;vec3 lo=(HC-HE-fo)/fd,hi=(HC+HE-fo)/fd;vec3 a=min(lo,hi),b=max(lo,hi);float t0=max(max(a.x,max(a.y,a.z)),0.),t1=min(min(b.x,min(b.y,b.z)),tm);
   float hit=-1.;vec3 hp=vec3(0.);float ho=0.,hs=0.;vec3 hc=vec3(0.);vec3 fL=normalize(mat3(uFM)*Lj);
   if(t0<t1){float s=t0+.006*ign(gl_FragCoord.xy);for(int i=0;i<STEPS;i++){if(s>=t1||ho>.985)break;vec3 p=fo+fd*s;vec3 bp=bendJaw(p);vec3 e=abs(bp-FC)-FE*.985;float ob=max(e.x,max(e.y,e.z));float D=ob>0.?ob+.004:solid(bp);if(D<.0007&&ob<=0.){hit=s;hp=p;break;}
      vec3 h=hairAt(p);float st=clamp(D*.92,.0022,.0085);float dn=h.r*uHC.w;if(dn>.01){float al=1.-exp(-dn*st*430.);float fine=.55+.45*sin(h.g*44.+h.b*5.);float up=.5+.5*dot(normalize(p-vec3(0.,.02,-.02)),fL);vec3 sh_=uHC.rgb*(.15+1.3*fine)*(glow*.18+sea*.60*up+amb*.30+lamp*.60);hc+=(1.-ho)*al*sh_;hs+=(1.-ho)*al*s;ho+=(1.-ho)*al;}s+=st;}}
   float th_=ho>.01?hs/ho/k:0.;
   float tl=hit>0.?hit/k:t;
   // ── the water's own body: murk, light falling through it from the sea, its cold glow gathered round the face
   vec3 mid=q+r*tl*.5;vec3 fpos=(inverse(uFM)*vec4(0.,.01,0.,1.)).xyz;float bb=dot(fpos-q,r);float d2=max(dot(fpos-q,fpos-q)-bb*bb,0.);float halo=exp(-d2/(.115*.115))*smoothstep(-.10,.10,bb)*(hit>0.?.35:1.);
   float mu=texture(uCau,mid.xz*1.4+vec2(uT*.010,mid.y*1.7-uT*.013)).b*.7+texture(uCau,mid.yx*2.3-uT*.017).a*.5;float web=texture(uCau,(mid.xz+Lj.xz/max(Lj.y,.3)*(.5-mid.y))*1.9+vec2(.02,.013)*uT).r;
   float dens=mix(1.-exp(-tl*5.),1.-exp(-th_*5.),ho);vec3 scat=dens*(glow*(.012+.085*mu*mu)+(sea*(.008+.075*web*web)*(.3+.7*smoothstep(0.,.5,mid.y))+amb*.05+lamp*.014)*vec3(.55,1.,.92))+glow*halo*(.05+.17*mu)*(1.-.75*ho);
   // specks: three sheets of them, facing us
   for(int i=0;i<3;i++){float ts=(-dot(q,vec3(-d.x,0.,-d.z)*-1.)*0.+(float(i)*.10+.06));if(ts>tl)break;vec3 p=q+r*ts;vec2 u=vec2(dot(p.xz,normalize(vec2(-r.z,r.x)+1e-5)),p.y-uT*(.006+.004*float(i)))*(34.+9.*float(i));vec2 id=floor(u),f=fract(u)-.5;vec2 h=h2(id+float(i)*19.);float s=length(f-(h-.5)*.7);float on=step(.72,h.x);scat+=on*smoothstep(.10,.02,s)*(glow*.5+sea*.10)*(.4+.6*sin(uT*.8+h.y*40.));}
   vec3 tr=exp(-SIG*tl);vec3 in_;
   if(hit>0.){ // ── the sleeper
    vec3 p=bendJaw(hp);vec2 e=vec2(.0016,0.);vec3 N=normalize(vec3(solid(p+e.xyy)-solid(p-e.xyy),solid(p+e.yxy)-solid(p-e.yxy),solid(p+e.yyx)-solid(p-e.yyx))+1e-6);if(dot(N,fd)>0.)N=-N;
    float ax=abs(p.x),yr=uSk.w;float fr=smoothstep(.012,.03,p.z);float oc=clamp(solid(p+N*.010)/.010,0.,1.)*.6+.4*clamp(solid(p+N*.022)/.022,0.,1.);
    float bl=texture(uCau,p.xy*3.1+uSk.w).b;vec3 al=uSk.rgb*(.82+.36*bl);
    float vein=smoothstep(.055,.0,abs(texture(uCau,p.xy*4.3+.4).b-.5))*smoothstep(.03,.07,length(p.xy-vec2(0.,-.01)));al=mix(al,vec3(.17,.27,.31),vein*.40);
    float xl=(ax-.0302)/.0158;float yl=.0152+.0042*xl*xl;float ly=p.y-yl;float inl=smoothstep(1.12,.92,abs(xl));
    al=mix(al,uSk.rgb*vec3(.60,.50,.62),smoothstep(1.25,.55,length((vec2(ax,p.y)-vec2(.0302,.0240))/vec2(.0195,.0135)))*.75*fr); // bruised lids
    al=mix(al,uSk.rgb*vec3(.74,.62,.64),smoothstep(.030,.0,length((vec2(ax,p.y)-vec2(.036,-.018))*vec2(1.,1.2)))*.45*fr);
    float lipu=length((vec2(ax,p.y)-vec2(.0,-.0355))/vec2(.0225,.0062)),lipd=length((vec2(ax,p.y)-vec2(0.,-.0440))/vec2(.0190,.0072));float lp=smoothstep(1.1,.8,min(lipu,lipd))*fr;al=mix(al,uSk.rgb*vec3(.52,.32,.40),lp*.85);
    float brow=smoothstep(.0036,.0010,abs(p.y-(.0455-.6*pow(max(ax-.026,0.),1.35)+.10*(ax-.03))))*smoothstep(.010,.016,ax)*smoothstep(.052,.040,ax)*fr;al=mix(al,uHC.rgb*.5,brow*(.55+.3*bl));
    float op=uSl.x;float yu=yl+op*.0118*max(0.,1.-xl*xl);float lash=smoothstep(.0015,.0004,abs(p.y-mix(yl,yu,step(.05,op))))*inl;float ck=smoothstep(.34,.10,abs(fract(ax*620.+xl*2.)-.5))*smoothstep(-.0052-.002*abs(xl),-.0002,ly)*step(ly,.0002)*inl*(1.-op);al=mix(al,vec3(.010,.012,.014),max(lash,ck*.85)*fr);
    float em=0.;vec3 ec=vec3(0.);float glo=0.;
    if(op>.02&&fr>.2){float inn=step(yl,p.y)*step(p.y,yu)*step(abs(xl),1.);if(inn>0.){vec2 c=vec2(.0302*sign(p.x),.0215)+uSl.zw*.0040;float ri=length(p.xy-c);al=mix(vec3(.62,.66,.60),vec3(.30,.10,.09),smoothstep(.006,.016,ri)*.6);float ir=smoothstep(.0068,.0060,ri);ec=ir*mix(vec3(.25,.9,.95),vec3(2.8,.34,.16),uMood.w)*(.5+.5*sin(atan(p.y-c.y,p.x-c.x)*22.))*smoothstep(.0024,.0040,ri)*1.7;al=mix(al,vec3(.02),ir);al=mix(al,vec3(0.),smoothstep(.0030,.0022,ri));glo=1.;oc=1.;}}
    float my=-.0392-.012*uSl.y;float mo=smoothstep(1.,.75,length((p.xy-vec2(0.,-.0392))/vec2(.0165,.0008+.010*uSl.y)))*step(.02,uSl.y)*fr;{vec2 m2=(hp.xy-vec2(0.,my))/vec2(.0150,.0125*uSl.y+.0002);mo=smoothstep(1.05,.80,length(m2))*step(.02,uSl.y)*fr;}al=mix(al,vec3(.012,.004,.006),mo);ec+=mo*vec3(.9,.10,.06)*uMood.w*.5;
    vec3 fl=normalize(mat3(uFM)*ld);float w1=clamp(dot(N,fL)*.62+.38,0.,1.),w2=clamp(dot(N,fl)*.70+.30,0.,1.);float cw=texture(uCau,p.xz*3.4+p.y*1.3+vec2(.03,.021)*uT).r;
    vec3 li=sea*w1*w1*(.20+.62*cw)+lamp*w2*w2*.80+amb*.45*(.55+.45*N.y)+glow*(.13+.30*clamp(-N.y*.7+.1,0.,1.)+.30*pow(1.-max(dot(N,-fd),0.),2.));
    float thin=smoothstep(.03,-.02,p.z);li+=glow*thin*.6; // the torn edge lets the light through
    vec3 H=normalize(fL-fd);float sp=pow(max(dot(N,H),0.),mix(40.,160.,glo))*mix(.10,1.1,glo);
    in_=al*li*(.25+.75*oc)*1.15+sea*sp*.5+ec;in_=in_*(1.-ho)*tr+hc*exp(-SIG*th_);}
   else{ // out of the far side, where everything is the other way up
    if(under){vec3 m=normalize(vec3(uWa.x,-1.,uWa.y));vec3 e=refract(r,-m,1.33);if(dot(e,e)<.1){vec3 r2=reflect(r,m);in_=glow*.10+sky2(r2,3.)*.22;}else in_=glow*.06+vec3(.02)*amb;}
    else{vec3 e=refract(r,-no,1.33);float tir=step(dot(e,e),.1);if(tir>.5)e=reflect(r,-no);in_=mix(sky2(e,1.4)*.62*(.15+.85*vis),glow*.07+sky2(e,3.5)*.20,tir);}
    in_=in_*(1.-ho)*tr+hc*exp(-SIG*th_);}
   // breath: it is alive
   for(int i=0;i<3;i++){float R0=uBu[i].w;if(R0<=0.)continue;vec3 oc_=q-uBu[i].xyz;float B=dot(oc_,r),C=dot(oc_,oc_)-R0*R0,h=B*B-C;if(h>0.){float tb=-B-sqrt(h);if(tb>0.&&tb<tl){vec3 nb=(oc_+r*tb)/R0;float fb=pow(1.-abs(dot(nb,r)),2.);in_=mix(in_,glow*1.2+sea*.5,fb*.8)+sea*2.*pow(max(dot(nb,Lj),0.),30.);}}}
   col+=T*(in_+scat);
  }}
 // ── the glass itself
 float ed=pow(1.-nv,2.4);col=mix(col,vec3(.012,.050,.045)*(amb*2.+glow*.4)+glow*.02,smoothstep(.22,.90,ed)*.80);
 float wl=vQ.y-edge(vQ.xz);col+=(glow*.55+sea*.25)*smoothstep(.0045,.0006,abs(wl))*(1.-vK);
 float dew=(1.-smoothstep(-.004,-.012,wl)*0.)*step(wl,-.006)*(1.-vK);if(dew>0.){vec2 u=vec2(ang*JR,vQ.y)*150.;vec2 h=h2(floor(u));float s=length(fract(u)-.5-(h-.5)*.4);float on=step(.60,h.x);col+=on*(smoothstep(.36,.26,s)*(amb*.10+glow*.10)+smoothstep(.14,.04,length(fract(u)-.36-(h-.5)*.4))*sea*.35);}
 // salt and grease low down, thumb marks where it has been held
 float dirt=smoothstep(.10,.0,vQ.y)*texture(uCau,vec2(ang*.8,vQ.y*3.)).b;col=mix(col,(amb+lamp*.3+sea*.15)*vec3(.30,.30,.25),dirt*.35*(1.-vK));
 col=mix(col,(amb*1.2+sea*.55+lamp*.8+glow*.6)*vec3(.62,.80,.78),clamp(line*.80+frost*.5,0.,1.)*(1.-vK));
 col=col*(1.-F)+refl*F;
 vec3 wn=normalize(J*n),H=normalize(uL+V);float nh=max(dot(wn,H),0.);col+=uLC*sh*cookie(vP)*(dggx(nh,.018)*.010+dggx(nh,.09)*.05)*smoothstep(0.,.2,dot(wn,uL));
 for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-vP;float d2=dot(l,l),rr=uPL[i].w;if(d2>rr*rr)continue;float w=clamp(1.-pow(d2/(rr*rr),2.),0.,1.);l=normalize(l);float h=max(dot(wn,normalize(l+V)),0.);col+=uPC[i].rgb*w*w/(d2+.09)*(dggx(h,.02)*.012+dggx(h,.12)*.04)*smoothstep(0.,.2,dot(wn,l));}
 // the air between us and it
 vec4 v=texture(uVol,gl_FragCoord.xy/uRes);col=min(max(col,0.),vec3(40.))*v.a+v.rgb;float al=1.;
 if(uEnd.y>0.){float g=texture(uCau,vQ.xy*1.3+vQ.z).b*.6+.4*fract(vQ.y*3.+uT*.1);al=smoothstep(uEnd.y*1.3-.25,uEnd.y*1.3-.05,g);}
 o=vec4(col*al,al);}`;
// ───────── the draw itself. Runs after the light in the air has been laid over the picture, so it lays its own share over itself
const Jars = {
  list: [],
  kit: null,
  sleepers: {},
  // programs and glass, made once
  tools() {
    if (this.kit) return this.kit;
    const steps = R.Q.hq ? 44 : R.q ? 32 : 22,
      k = (this.kit = {
        bake: new Program('sleeper', FSV, '#define TAU2 6.2831853\n#define PI2 3.14159265\n' + FS_SLEEPER),
        draw: new Program('jar', VS_JAR, GLSL_COMMON + GLSL_SEA + GLSL_LIGHT + FS_JAR, 'STEPS=' + steps + (R.Q.hq ? ' HQ=1' : '')),
        fb: gl.createFramebuffer(),
      }),
      rows = [],
      { R: r, C, D } = JAR,
      top = C + D;
    for (let i = 0; i <= 8; i++) rows.push([r + 0.01 * exp(-(C * i) / 8 / 0.012), (C * i) / 8, 1, i ? 0 : 0.3, 0]);
    for (let i = 1; i <= 14; i++) {
      const a = ((PI / 2) * i) / 14;
      rows.push([r * cos(a) + 1e-4, C + D * sin(a), cos(a) / r, sin(a) / D, 0]);
    }
    rows.push([0.0105, top - 0.004, 1, 0.2, 1], [0.01, top + 0.018, 1, 0, 1]);
    for (let i = 0; i <= 10; i++) {
      const a = -1.1 + ((PI / 2 + 1.1) * i) / 10;
      rows.push([0.0235 * cos(a) + 1e-4, top + 0.04 + 0.0235 * sin(a), cos(a), sin(a), 1]);
    }
    const N = R.q ? 40 : 28,
      v = [],
      ix = [];
    rows.forEach(([a, y, nr, ny, kn], j) => {
      const l = hyp(nr, ny);
      for (let i = 0; i <= N; i++) {
        const t = (TAU * i) / N;
        v.push(sin(t) * a, y, cos(t) * a, (sin(t) * nr) / l, ny / l, (cos(t) * nr) / l, kn);
      }
      if (j && rows[j - 1][4] === kn)
        for (let i = 0; i < N; i++) {
          const p = (j - 1) * (N + 1) + i;
          ix.push(p, p + 1, p + N + 1, p + 1, p + N + 2, p + N + 1);
        }
    });
    k.vao = gl.createVertexArray();
    gl.bindVertexArray(k.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    k.n = ix.length;
    return k;
  },
  // somebody to be asleep in it. Six people; made a few slices at a time so that nobody notices
  sleeper(who) {
    let s = this.sleepers[who];
    if (!s) {
      const g = k => n1(who * 7.13 + k * 3.7),
        T = (n, ifmt) => texture({ w: n[0], h: n[1], d: n[2], target: gl.TEXTURE_3D, ifmt });
      s = this.sleepers[who] = {
        refs: 0,
        z: 0,
        who,
        shape: [g(1) * 0.9, g(2) * 0.9, 0.3 + 0.7 * g(3), [0.15, 0.7, 0.1, 0.45, 0.95, 0.25][who % 6]],
        face: T(SLEEPER.fn, caps.half ? gl.R16F : gl.R8),
        hair: T(SLEEPER.hn, gl.RGBA8),
        skin: [
          [0.66, 0.7, 0.62],
          [0.52, 0.55, 0.47],
          [0.7, 0.72, 0.66],
          [0.44, 0.42, 0.35],
          [0.62, 0.66, 0.62],
          [0.36, 0.33, 0.28],
        ][who % 6],
        locks: [
          [0.03, 0.021, 0.014],
          [0.2, 0.2, 0.18],
          [0.12, 0.05, 0.018],
          [0.012, 0.011, 0.011],
          [0.34, 0.34, 0.31],
          [0.016, 0.013, 0.012],
        ][who % 6],
      };
    }
    s.refs++;
    return s;
  },
  leave(s) {
    if (--s.refs > 0) return;
    s.face.free();
    s.hair.free();
    delete this.sleepers[s.who];
  },
  work(s, n) {
    const F = SLEEPER.fn[2],
      H = SLEEPER.hn[2],
      k = this.tools();
    if (s.z >= F + H || !k.bake.done()) return s.z >= F + H;
    gl.bindFramebuffer(gl.FRAMEBUFFER, k.fb);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    const p = k.bake.use();
    p.set('uA', s.shape);
    for (; n > 0 && s.z < F + H; n--, s.z++) {
      const f = s.z < F,
        d = f ? SLEEPER.fn : SLEEPER.hn,
        z = f ? s.z : s.z - F;
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, (f ? s.face : s.hair).t, 0, z);
      gl.viewport(0, 0, d[0], d[1]);
      p.set('uW', (z + 0.5) / d[2])
        .set('uC', f ? SLEEPER.fc : SLEEPER.hc)
        .set('uE', f ? SLEEPER.fe : SLEEPER.he)
        .set('uK', f ? -1 : 1 + s.who);
      fsTri();
      if (!f) n -= 1.5; // hair costs more
    }
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, null, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return false;
  },
  hook() {
    if (R.transp.indexOf(this.fn) < 0) R.transp.unshift(this.fn);
  },
  draw(c) {
    if (!this.list.length) return;
    const k = this.tools();
    if (!k.draw.done()) return;
    let p = null;
    const L = this.list.filter(j => j.seen && !j.gone);
    L.sort((a, b) => vdist(b.p, c.pos) - vdist(a.p, c.pos));
    for (const j of L) {
      if (!j.ready) continue;
      if (!p) {
        p = k.draw.use();
        R.lit(p, c.pos);
        p.set('uVP', c.VP).set('uZ', R.main.d).set('uVol', R.vol2.c).set('uNF', c.near, c.far).set('uRes', R.comp.w, R.comp.h).set('uGrow', 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.bindVertexArray(k.vao);
      }
      const far = vdist(j.p, c.pos),
        g = 0.75 + 1.5 * smooth(9, 26, far); // from a long way off it is a lamp
      p.set('uJ', j.J)
        .set('uFace', j.who.face)
        .set('uHair', j.who.hair)
        .set('uFM', j.F)
        .set('uFS', j.size)
        .set('uWa', j.water)
        .set('uSl', j.look)
        .set('uCk', j.ck)
        .set('uMood', j.glow[0] * g, j.glow[1] * g, j.glow[2] * g, j.anger)
        .set('uHC', j.who.locks[0], j.who.locks[1], j.who.locks[2], 1)
        .set('uSk', j.who.skin[0], j.who.skin[1], j.who.skin[2], j.who.shape[3])
        .set('uBu', j.bu)
        .set('uEnd', 1, j.fade);
      gl.drawElements(gl.TRIANGLES, k.n, gl.UNSIGNED_SHORT, 0);
    }
    if (p) gl.disable(gl.CULL_FACE);
  },
};
Jars.fn = c => Jars.draw(c);
// built at the start with all others, or the warm-up behind the title passes them by and the first mourner stops the picture (core/warm.js)
{
  const init = R.init;
  R.init = function (q) {
    init.call(this, q);
    Jars.tools();
  };
}

// one jar: its water, its cracks, and how the sleeper is sleeping
class Jar {
  constructor(seed = 0) {
    this.who = Jars.sleeper(floor(seed) % 6);
    this.p = [0, -50, 0];
    this.q = Q();
    this.J = m4();
    this.F = m4();
    this.size = 1.3;
    this.full = 1; // how much of the sea is still in it
    this.level = 1;
    this.awake = 0; // 0 asleep .. 1 eyes open
    this.lids = 0;
    this.jaw = 0;
    this.say = 0; // what the mouth is asked to do
    this.stir = 0; // disturbed: lids flutter, the water swings
    this.anger = 0;
    this.gaze = [0, 0];
    this.glow = [0.13, 0.55, 0.5];
    this.fade = 0;
    this.water = [0, 0, 0.055, 0];
    this.wv = [0, 0];
    this.look = [0, 0, 0, 0];
    this.ck = new Float32Array(16);
    this.nc = 0;
    this.bu = new Float32Array(12);
    this.breath = 2;
    this.turn = { x: 0.1, v: 0 };
    this.nod = { x: 0, v: 0 };
    this.roll = { x: 0.1, v: 0 };
    this.lag = [0, 0];
    this.v = [0, 0, 0];
    this.a = [0, 0];
    this.sd = seed * 3.7;
    this.t = seed;
    this.seen = true;
    this.ready = false;
    Jars.list.push(this);
    Jars.hook();
  }
  // struck at world point p: k how hard
  crack(p, k = 1) {
    const l = qrot(qconj(this.q), vsub(p, this.p)),
      i = (this.nc++ % 4) * 4;
    this.ck[i] = atan2(l[0], l[2]);
    this.ck[i + 1] = clamp(l[1], 0.1, 0.42);
    this.ck[i + 2] = 0.07 + 0.11 * k;
    this.ck[i + 3] = rnd(1, 60);
    this.knock(l, 1.2 * k);
  }
  knock(l, k) {
    this.stir = min(1.4, this.stir + 0.5 * k);
    this.wv[0] += l[0] * 9 * k;
    this.wv[1] += l[2] * 9 * k;
    this.turn.v += rnd(-1, 1) * 3 * k;
    this.nod.v += rnd(-0.6, 1) * 2.4 * k;
    this.roll.v += rnd(-1, 1) * 2 * k;
  }
  // p, q: where the foot of the glass is, and how it is held
  step(dt, p, q) {
    if (!this.ready) this.ready = Jars.work(this.who, 14);
    this.t += dt;
    const v = dt > 0 ? vmul(vsub(p, this.p), 1 / dt) : [0, 0, 0],
      jump = vlen(v) > 14,
      ax = jump ? 0 : (v[0] - this.v[0]) / max(dt, 1e-3),
      az = jump ? 0 : (v[2] - this.v[2]) / max(dt, 1e-3);
    this.a[0] = damp(this.a[0], clamp(ax, -30, 30), 14, dt);
    this.a[1] = damp(this.a[1], clamp(az, -30, 30), 14, dt);
    this.v = jump ? [0, 0, 0] : v;
    // how far the jar has turned since last time: the sleeper is slower to follow
    const f0 = qrot(this.q, [0, 0, 1]),
      f1 = qrot(q, [0, 0, 1]),
      dy = wrapA(atan2(f1[0], f1[2]) - atan2(f0[0], f0[2]));
    if (!jump) this.turn.x -= clamp(dy, -0.5, 0.5);
    this.p = p.slice();
    this.q = q;
    this.J = m4trs(p, q);
    // the water stays level, swings past it, and settles
    const u = qrot(qconj(q), [0, 1, 0]),
      al = qrot(qconj(q), [this.a[0], 0, this.a[1]]),
      tx = clamp(-u[0] / max(u[1], 0.3) + al[0] / 9.8, -0.8, 0.8),
      tz = clamp(-u[2] / max(u[1], 0.3) + al[2] / 9.8, -0.8, 0.8),
      n = max(1, Math.ceil(dt / 0.008)),
      h = dt / n,
      W = this.water;
    for (let i = 0; i < n; i++) {
      this.wv[0] += ((tx - W[0]) * 95 - this.wv[0] * 1.7) * h;
      this.wv[1] += ((tz - W[1]) * 95 - this.wv[1] * 1.7) * h;
      W[0] = clamp(W[0] + this.wv[0] * h, -0.7, 0.7);
      W[1] = clamp(W[1] + this.wv[1] * h, -0.7, 0.7);
    }
    this.level = damp(this.level, this.full, 1.4, dt);
    W[2] = lerp(0.47, 0.055, this.level);
    this.stir = max(0, this.stir - dt * 0.45);
    W[3] = min(1.2, this.stir * 0.5 + hyp(this.wv[0], this.wv[1]) * 0.12 + 0.12);
    // the sleeper turns slowly, like anything hung in water
    const s = this.t * 0.31 + this.sd,
      k = 1 - this.awake;
    spring(this.turn, (0.24 * n1(s) + 0.05) * k + this.gaze[0] * 0.45 * this.awake, 1.7, 0.42, dt);
    spring(this.nod, 0.1 + 0.12 * n1(s * 1.3 + 9) + clamp(-W[1], -0.4, 0.4) * 0.4 - this.gaze[1] * 0.3 * this.awake, 1.9, 0.4, dt);
    spring(this.roll, 0.13 * n1(s * 0.9 + 20) + clamp(W[0], -0.4, 0.4) * 0.5, 1.8, 0.4, dt);
    this.lag[0] = damp(this.lag[0], clamp(-al[0] * 0.004, -0.03, 0.03), 4, dt);
    this.lag[1] = damp(this.lag[1], clamp(-al[2] * 0.004, -0.03, 0.03), 4, dt);
    const y = min(0.36, max(0.285 + 0.008 * sin(this.t * 0.9), W[2] + 0.13)),
      fq = qmul(qmul(qaxis(0, 1, 0, clamp(this.turn.x, -1.4, 1.4)), qaxis(1, 0, 0, this.nod.x)), qaxis(0, 0, 1, this.roll.x));
    this.fp = [this.lag[0], y, 0.012 + this.lag[1]];
    this.fq = fq;
    this.F = m4inv(m4trs(this.fp, fq, this.size));
    // lids: shut, except when something nearly wakes them
    const fl =
      this.awake > 0.5
        ? 1 - (sin(this.t * 0.8 + this.sd) > 0.985 ? 1 : 0)
        : this.stir > 0.25
          ? 0.2 * max(0, n1(this.t * 9)) * sat(this.stir * 1.4)
          : 0;
    this.lids = damp(this.lids, max(this.awake * fl, fl * (1 - this.awake)), this.awake > 0.5 ? 9 : 14, dt);
    const mum = this.awake > 0.5 ? 0 : 0.1 * max(0, n1(this.t * 3.1 + 5)) * smooth(-0.1, 0.5, n1(this.t * 0.23 + this.sd)); // talks in its sleep
    this.jaw = damp(this.jaw, max(this.say, mum), 12, dt);
    this.look[0] = this.lids;
    this.look[1] = this.jaw;
    this.look[2] = this.gaze[0];
    this.look[3] = this.gaze[1];
    // breath: a bubble or two, now and then. They sink
    this.breath -= dt;
    const B = this.bu;
    for (let i = 0; i < 3; i++) {
      const o = i * 4;
      if (B[o + 3] > 0) {
        B[o + 1] -= dt * (0.07 + 9 * B[o + 3]);
        B[o] += cos(this.t * 7 + i * 2) * 0.03 * dt;
        B[o + 2] += sin(this.t * 6 + i) * 0.03 * dt;
        if (B[o + 1] < W[2] + 0.012) B[o + 3] = 0;
      } else if (this.breath < 0) {
        const m = vadd(this.fp, qrot(fq, [0, -0.055, 0.082]));
        B[o] = m[0];
        B[o + 1] = m[1];
        B[o + 2] = m[2];
        B[o + 3] = rnd(0.004, 0.0085);
        this.breath = random() < 0.4 ? 0.16 : rnd(2.2, 4.6) * (1 - 0.6 * min(1, this.stir + this.awake));
      }
    }
  }
  // a point of the glass in the world: angle round it, height
  at(a, y, out = 0) {
    const r = (y > JAR.C ? JAR.R * sqrt(max(0, 1 - pow((y - JAR.C) / JAR.D, 2))) : JAR.R) + out;
    return vadd(this.p, qrot(this.q, [sin(a) * r, y, cos(a) * r]));
  }
  free() {
    const i = Jars.list.indexOf(this);
    if (i >= 0) Jars.list.splice(i, 1);
    Jars.leave(this.who);
  }
}
