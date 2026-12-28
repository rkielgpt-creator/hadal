// ───────────────────────── tissue: how it is drawn ─────────────────────────
// What stands out of a wound (tissue.js) is soft and must look it, so none of it is sent to the card as finished triangles. The script keeps only a few
// knots of each piece (a net of seven by six for a flap, a line of fourteen for a strand) and writes them each frame into one small picture of numbers,
// uTis. The vertices never change after the piece is made: each says where on its piece it lies, and the vertex shader lays a smooth surface through the
// knots (cubic splines, with their true slopes for the normal), gives it its thickness and its rounded edge, and stands it in the world.
// The wound itself is a picture on the skin and has no depth, so what lies down inside it is drawn a hair in front of the skin, and only where the line to
// the eye comes out between the lips (tisOut): the rim cuts it off exactly, and the lower it lies the darker it is.
// The fragment shader is the body's own (FS_MAIN) with a few lines let in before it: what each stuff looks like is decided there, from TisPic's pictures.
const TIS_CW = 16, // the picture of knots is this many wide: a row holds a row of a flap's net, or a strand, or the frame of something stiff, or a wound's own
  TIS_LIFT = 0.0022, // what stands clear of the skin is drawn this much nearer than it is, so what lies on the skin never fights with it
  TIS_TILE = 0.064; // each of the pictures its stuffs are painted from (TisPic) covers this many metres
const GLSL_TIS = `
uniform highp sampler2D uTis;
vec4 tq(int x,int y){return texelFetch(uTis,ivec2(x,y),0);}
// the two lips of wound st at u (-1 to 1 along it): how far to the side and how high above its plane the one stands, then the other
vec4 tisLips(int st,float u){float f=clamp(u*.5+.5,0.,1.)*15.;int i=int(min(f,14.));return mix(tq(i,st+1),tq(i+1,st+1),f-float(i));}
// how high the skin lies over the wound's plane at p: between the lips straight across, outside them as it falls away there (o: how steeply, on either side)
float tisSkin(vec4 k,float x,vec2 o){return x<k.x?k.y+(k.x-x)*o.x:x>k.z?k.w+(x-k.z)*o.y:mix(k.y,k.w,(x-k.x)/max(k.z-k.x,1e-4));}
// how far P stands off the walls of wound st, under 0 if it is in the meat. The hole is the one the wound's own shader carves (gore_glsl.js, wIn): from the
// lips the walls run together towards the floor, straight or bellied
float tisWall(int st,vec3 P){vec4 X=tq(0,st);vec3 d=P-X.xyz,p=vec3(dot(d,tq(1,st).xyz),dot(d,tq(2,st).xyz),dot(d,tq(3,st).xyz));float u=p.y/X.w,f=clamp(u*.5+.5,0.,1.)*15.;int i=int(min(f,14.));
 vec4 k=mix(tq(i,st+1),tq(i+1,st+1),f-float(i)),b=mix(tq(i,st+2),tq(i+1,st+2),f-float(i));float h=mix(k.y,k.w,.5),dp=h-p.z,D=max(h-b.y,1e-4);if(dp<=0.)return 1.;
 float q=min(dp/D,1.);return min((k.z-k.x)*.5*(1.-pow(q,b.z))-abs(p.x-mix((k.x+k.z)*.5,b.x,q)),D-dp);}
// P lies in wound st, and light or a look leaves it along e. x: how far on it comes out through the skin (0: P stands outside already, -1: it never does),
// y: how far within the mouth that is (under 0: through whole skin), z: how deep P lies, w: how open the hole is there, 0 to 1
// (tisU: how far under the skin beside the mouth a thing must seem to lie to be hidden by it. The skin's fall is only guessed there)
float tisU=.0025;
vec4 tisOut(int st,vec3 P,vec3 e){vec4 X=tq(0,st),S=tq(1,st),T=tq(2,st),N=tq(3,st);vec3 d=P-X.xyz,p=vec3(dot(d,S.xyz),dot(d,T.xyz),dot(d,N.xyz)),r=vec3(dot(e,S.xyz),dot(e,T.xyz),dot(e,N.xyz));vec2 o=vec2(S.w,T.w);
 vec4 k=tisLips(st,p.y/X.w);float dp=tisSkin(k,p.x,o)-p.z,hw=max((k.z-k.x)*.5,.0015),op=hw/sqrt(hw*hw+dp*dp*1.5);
 if(dp<(p.x<k.x||p.x>k.z?tisU:.0003)||p.x<k.x-N.w||p.x>k.z+N.w||abs(p.y)>X.w+N.w)return vec4(0.,1.,min(dp,0.),1.);
 if(r.z<.05)return vec4(-1.,-1.,dp,op);float t=dp/r.z;vec3 q=p;
 for(int i=0;i<3;i++){q=p+r*t;k=tisLips(st,q.y/X.w);t=max((tisSkin(k,q.x,o)-p.z)/r.z,0.);}
 return vec4(max(t,1e-5),min(min(q.x-k.x,k.z-q.x),(X.w-abs(q.y))),dp,op);}
`;
const VS_TISSUE =
  GLSL_COMMON +
  GLSL_TIS +
  `// how much further along e than t the skin itself is, where a round limb stands out between the lips
vec3 tisB3(float v){return vec3(mod(v,128.),mod(floor(v/128.),128.),floor(v/16384.))*.00025;}
float tisBulge(int st,vec3 P,vec3 e,float t){vec4 X=tq(0,st);vec3 d=P+e*t-X.xyz;float f=clamp(dot(d,tq(2,st).xyz)/X.w*.5+.5,0.,1.)*15.;int i=int(min(f,14.));f-=float(i);vec4 k=mix(tq(i,st+1),tq(i+1,st+1),f);
 vec3 m=mix(tisB3(tq(i,st+2).w),tisB3(tq(i+1,st+2).w),f);float x=clamp((dot(d,tq(1,st).xyz)-k.x)/max(k.z-k.x,1e-4),0.,1.)*4.;return mix(mix(m.x,m.y,clamp(x-1.,0.,1.)),m.z,clamp(x-2.,0.,1.))/max(dot(e,tq(3,st).xyz),.3);}
// what has just come up between the lips may still lie under the skin that bulges there: how far on along e it is out of it
float tisOver(int st,vec3 P,vec3 e){vec4 X=tq(0,st),N=tq(3,st);vec3 d=P-X.xyz;float u=dot(d,tq(2,st).xyz)/X.w;if(abs(u)>1.)return 0.;vec4 k=tisLips(st,u);float x=(dot(d,tq(1,st).xyz)-k.x)/max(k.z-k.x,1e-4),g=max(dot(e,N.xyz),.3);
 return x<0.||x>1.?0.:max(tisBulge(st,P,e,0.)*min(1.,min(x,1.-x)*4.)-(dot(d,N.xyz)-mix(k.y,k.w,x))/g,0.);}
layout(location=0) in vec4 t_p;layout(location=1) in vec4 t_n;layout(location=2) in vec2 t_u;layout(location=3) in vec4 t_c;layout(location=4) in vec4 t_m;layout(location=5) in vec4 t_s;layout(location=6) in vec4 t_k;layout(location=7) in vec4 t_x;layout(location=8) in vec2 t_q;
uniform mat4 uVP;layout(std140) uniform Layers{vec4 uMK[48];vec4 uMT[48];};uniform float uPx;
out vec3 vP;out vec3 vB;out vec3 vN;out vec4 vC;out vec4 vK;flat out vec3 vL;flat out vec4 vF;flat out vec3 vG;out mat3 vR;out vec4 vT;flat out vec4 vTk;flat out int vSt;out vec2 vPc;
// how much of each of the four knots round knot i a place t of the way to the next takes (w), and how fast that changes (d). Past the ends lo and hi
// the knot that is not there is the last one mirrored in the one before, so the curve runs through its end knots and leaves them straight
void tw(float t,int i,int lo,int hi,out vec4 w,out vec4 d,out ivec4 k){float s=1.-t,t2=t*t,t3=t2*t;w=vec4(s*s*s,3.*t3-6.*t2+4.,-3.*t3+3.*t2+3.*t+1.,t3)/6.;d=vec4(-s*s,3.*t2-4.*t,-3.*t2+2.*t+1.,t2)*.5;k=ivec4(i-1,i,i+1,i+2);
 if(k.x<lo){w.y+=2.*w.x;w.z-=w.x;w.x=0.;d.y+=2.*d.x;d.z-=d.x;d.x=0.;k.x=lo;}
 if(k.w>hi){w.z+=2.*w.w;w.y-=w.w;w.w=0.;d.z+=2.*d.w;d.y-=d.w;d.w=0.;k.w=hi;}}
void main(){int md=int(t_k.x+.5),row=int(t_k.z+t_k.w*256.+.5);bool gu=md==1&&int(t_k.y+.5)==6;vec3 P,n,ta,tb;vec4 q2;vec2 gz=vec2(0.);float lift=${TIS_LIFT};vSt=-1;
 if(md==0){
  // a sheet: t_p is the place in its net of knots (across, from the root out), then how far off the middle of its thickness
  vec4 q=tq(8,row),q3=tq(10,row);q2=tq(9,row);vSt=int(q3.x);int nu=int(q.x+.5),nv=int(q.y+.5);float u=t_p.x,v=t_p.y*q.z;
  int i=int(clamp(floor(u),0.,float(nu-2))),j=int(clamp(floor(v),0.,float(nv-2)));vec4 wu,du,wv,dv;ivec4 ku,kv;tw(u-float(i),i,0,nu-1,wu,du,ku);tw(v-float(j),j,0,nv-1,wv,dv,kv);
  vec4 S=vec4(0.),Su=vec4(0.),Sv=vec4(0.);
  for(int b=0;b<4;b++){vec4 r=vec4(0.),ru=vec4(0.);for(int a=0;a<4;a++){vec4 K=tq(ku[a],row+kv[b]);r+=wu[a]*K;ru+=du[a]*K;}S+=wv[b]*r;Su+=wv[b]*ru;Sv+=dv[b]*r;}
  vec3 c=cross(Su.xyz,Sv.xyz);float cl=length(c);vec3 N=cl>1e-12?c/cl*q.w:vec3(0.,1.,0.);
  float ul=length(Su.xyz);vec3 t=ul>1e-9?Su.xyz/ul:vec3(1.,0.,0.),bt=cross(N,t);if(dot(bt,Sv.xyz)<0.)bt=-bt;
  n=normalize(t*t_n.x+bt*t_n.y+N*t_n.z);ta=t;tb=bt;
  // soft fat shivers when the body under it moves (q2.w, from the script), most where it hangs free
  float jg=q2.w*sin(uT*27.+t_x.x*70.+t_x.y*45.)*smoothstep(1.,3.5,v);
  // cloth falls in folds that grow from its root to its end (q3.z how deep, q3.w how close together)
  if(q3.z>0.){float fa=q3.z*smoothstep(.8,3.8,v),sd=fract(q2.x),fp=u*q3.w+sd*40.+v*.35*sin(sd*90.);jg+=fa*(sin(fp)+.35*sin(fp*2.3+v));float sl=fa*q3.w*(cos(fp)+.8*cos(fp*2.3+v))/max(ul,1e-4);
   n=normalize(t*(t_n.x-sl*t_n.z)+bt*t_n.y+N*(t_n.z+sl*t_n.x));ta=normalize(t+N*sl);}
  P=S.xyz+N*(t_p.z*q.z*q3.y+jg);lift*=S.w;
 }else if(md==1){
  // a strand: t_p is how far along its knots, the angle round it, how much of its thickness (ends close to a point), and how far along it the end is drawn out
  vec4 q=tq(14,row);q2=tq(15,row);vSt=int(q2.w);int lo=0,hi=int(q.x+.5)-1;float s=t_p.x,cut=q.y,dc=9.;
  // where it has parted each half ends at the break, in a point
  if(cut>=0.){if(s<cut+.5){hi=int(cut+.5);s=min(s,cut);dc=cut-s;}else{lo=int(cut+.5)+1;s=max(s,cut+1.);dc=s-cut-1.;}}
  vec4 C=vec4(0.),D=vec4(0.),F=vec4(0.),E=vec4(0.);vec2 oc=vec2(0.);
  if(hi>lo){int i=int(clamp(floor(s),float(lo),float(hi-1)));vec4 w,d;ivec4 k;float t=s-float(i);tw(t,i,lo,hi,w,d,k);vec4 dd=i>lo&&i<hi-1?vec4(1.-t,3.*t-2.,1.-3.*t,t):vec4(0.);
   for(int a=0;a<4;a++){vec4 K=tq(k[a],row),G=tq(k[a],row+1);if(gu){oc+=w[a]*(vec2(mod(G.w,256.),floor(G.w/256.))/127.5-1.);G.w=1.;}C+=w[a]*K;D+=d[a]*K;E+=dd[a]*K;F+=w[a]*G;}}
  else{C=tq(lo,row);D=vec4(0.,-1.,0.,0.);F=tq(lo,row+1);}
  float dl=length(D.xyz);vec3 T=dl>1e-9?D.xyz/dl:vec3(0.,-1.,0.),f=F.xyz-T*dot(F.xyz,T);float fl=length(f);f=fl>1e-5?f/fl:normalize(cross(T,vec3(.31,.2,.93)));vec3 b=cross(T,f);
  // far off a thread is drawn as wide as it must be to be seen at all (q.z). t_n.z: how much wider than thick it is there, as a string is where it spreads into what it hangs on
  float r=max(C.w,distance(uEye,C.xyz)*uPx*q.z)*max(F.w,.02),rr=r*t_p.z*q.w*mix(.1,1.,smoothstep(0.,1.3,dc)),wd=1.+3.*max(t_n.z,0.),ca=cos(t_p.y),sa=sin(t_p.y);
  vec3 rad=f*ca+b*sa*wd,rn=normalize(f*ca*wd+b*sa);
  // a gut: how sharply it bends towards this side of it (its wall is folded together there), and how much light gets in between it and what it lies against
  if(gu)gz=vec2(clamp(dot(rn,E.xyz-T*dot(E.xyz,T))/max(dl*dl,1e-8)*r*1.3,-1.,1.),1.-.80*pow(clamp(dot(vec2(ca,sa),oc),0.,1.),1.5));
  P=C.xyz+rad*rr+T*(t_p.w*r*q.w);n=normalize(rn*t_n.x+T*t_n.y+vec3(0.,1e-6,0.));ta=cross(T,rn);tb=T;
 }else{
  // something that keeps its shape: t_p is the place in its own frame, t_n the facing there; the picture holds the frame as three rows of four. What is
  // heavy and soft (a lobe of an organ) leans the way the fifth number says, the more the further it stands out
  vec4 A=tq(0,row),B=tq(1,row),C=tq(2,row),q=tq(3,row),of=tq(5,row);q2=tq(4,row);vSt=int(q.y);
  vec4 l=vec4(t_p.xyz*q.x,1.);P=vec3(dot(A,l),dot(B,l),dot(C,l))+of.xyz*t_p.w*t_p.w;vec3 ln=t_n.xyz;n=normalize(vec3(dot(A.xyz,ln),dot(B.xyz,ln),dot(C.xyz,ln))+vec3(0.,1e-6,0.));ta=vec3(A.x,B.x,C.x);tb=vec3(A.z,B.z,C.z);
 }
 ta-=n*dot(ta,n);float tl=length(ta);ta=tl>1e-4?ta/tl:normalize(cross(abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),n));vec3 bb=cross(n,ta);tb=dot(bb,tb)<0.?-bb:bb;
 vR=mat3(ta,tb,n);vN=vec3(0.,0.,1.);vP=P;vB=vec3(t_u,0.);float la=floor(t_s.w*255.+.5);vL=vec3(la,1.,0.);vF=vec4(t_s.x,t_s.y*3.,t_s.z,floor(t_n.w*127.+.5));vG=uMT[int(la)].xyz;vC=t_c;vK=t_m;
 vT=t_x;if(gu)vT.zw=gz;vTk=vec4(t_k.y,q2.xyz);vPc=t_q;
 vec3 e=uEye-P;float el=max(length(e),.02);if(t_k.y==6.)tisU=.025;
 // in a wound: up to where the line to the eye leaves it, and there the deeper things still lie behind the higher ones
 if(vSt>=0){vec4 o=tisOut(vSt,P,e/el);if(o.x>0.)lift=o.x+tisBulge(vSt,P,e/el,o.x)+${TIS_LIFT}*(1.-.8*clamp(o.z/.08,0.,1.))+.0015*smoothstep(0.,.008,o.z);else if(o.x<0.)lift=0.;else lift+=tisOver(vSt,P,e/el);}
 // a gut is thick, and its rings lie wide apart: between two of them the ridge of a lip would show through it. The skin between the legs of its loop stays behind them
 if(t_k.y==6.)lift+=md==0?.0044:.006;
 gl_Position=uVP*vec4(P+e*(lift/max(el,.3)),1.);}`;
// ───── the lines let into the body's fragment shader. vT is the place on the piece: across and along it in metres, which face (1 outside, -1 raw), and how
// far from its torn edge. vTk says what kind of thing it is and carries three numbers of its own. uTI is what the body is made of inside
const TIS_FS =
  GLSL_TIS +
  `
in vec4 vT;flat in vec4 vTk;flat in int vSt;in vec2 vPc;uniform sampler2DArray uPic;uniform float uPicOn;uniform vec4 uTI[6];uniform sampler2DArray uTP;uniform vec4 uTW;
vec4 tC,tK,tF,tFx,tA,tB;vec3 tN,tDn,tLC,tAU,tAD;float tO,tRaw,tEv,tNt,tRt,tSd,tCh,tHt,tDy;
// red has nothing to live on in the light of the deep: what is raw and wet takes part (k) of the sea's light as white, as the liquid and the cut faces do (nt, scW)
vec3 tnt(vec3 c,float k){return mix(c,dot(c,vec3(.30,.50,.20))*vec3(1.18,.98,.92),k);}
// the two pictures of stuff l at q, and the relief they give, h strong
void tp(float l,vec2 q,vec2 dx,vec2 dy,float h){tA=textureGrad(uTP,vec3(q,l*2.),dx,dy);tB=textureGrad(uTP,vec3(q,l*2.+1.),dx,dy);tDn=vec3((tB.xy-.5)*2.5*h,0.);}
// what is wet and raw: colour c, roughness r, how clear the wet skin over it is, how far light goes into it, how much of the light it takes as white
// what has white flesh (a cuttlefish) has nothing red in it: its strings and skins are as white as the rest
void raw(vec3 c,float r,float coat,float sss,float nt){float g=dot(c,vec3(.25,.68,.07));c=mix(c,(c*.25+g*vec3(1.02,.98,.99))*1.25,smoothstep(.30,.50,dot(uTI[1].rgb,vec3(.25,.68,.07))));if(uTI[2].w<.01){c*=mix(vec3(1.),vec3(.66,.50,.46),tDy);r=mix(r,r*.6+.34,tDy);coat*=1.-.65*tDy;}tC=vec4(sqrt(clamp(c,0.,1.)),r);tK=vec4(tK.r,0.,0.,sss);tF=vec4(coat,0.,tF.z,0.);tRaw=1.;tLC=tnt(uLC,nt);tAU=tnt(uAmbU,nt);tAD=tnt(uAmbD,nt);tNt=nt;}
// what it mirrors: down in a wound that is mostly the wound itself, and nowhere the whole bright sea, or it would look like glass
vec4 tisEnv(samplerCube s,vec3 c,float l){return vec4(tnt(textureLod(s,c,l).rgb,tNt)*tEv,1.);}
// blood lying on it: k how much, 0 to 1. Thin it only colours; where it stands it is itself, dark and level
void bleed(inout vec3 c,inout float r,float k,vec3 bl){float th=smoothstep(.45,.80,k),fi=smoothstep(0.,.45,k);c*=mix(vec3(1.),mix(vec3(1.),bl/max(max(bl.r,bl.g),max(bl.b,1e-4)),.70)*.80,fi);c=mix(c,bl*mix(1.15,.55,smoothstep(.6,1.,k)),th*.92);r=mix(r,.09,th);tDn*=1.-.85*th;}
// what a hot or a burning edge has done to it: brown and shrunk first, a black crust from its torn border inwards, and while it is hot, embers in the crust.
// Metal does not burn, it only glows where it was cut
void tisBurn(int kd){if(tCh+tHt<.03||kd==5||kd==15)return;
 float e=kd==6?.02:max(vT.w,0.),n=textureLod(uCau,vT.xy*27.+tSd*7.,.5).b,f=textureLod(uCau,vT.xy*83.+tSd*3.,.5).a;vec3 c=tC.rgb*tC.rgb;bool me=kd==13;float m=me?0.:smoothstep(.0,.30,tCh*1.05-.80*smoothstep(0.,.018,e)-(n-.5)*.9);
 c=mix(c,c*vec3(.58,.40,.32),me?0.:tCh*.85);c=mix(c,vec3(.017,.013,.011)*(.5+1.1*f),m);tC.a=mix(tC.a,.62+.3*f,max(m,me?0.:tCh*.4));tF.x*=1.-.9*m;tK.w*=1.-.8*m;tEv*=1.-.7*m;tDn+=vec3((n-.5)*2.,(f-.5)*2.,0.)*m*.5;
 float g=tHt*(me?smoothstep(.012,.0,e+(n-.5)*.005)*.9:max(smoothstep(.006,.0,e+(n-.4)*.012),smoothstep(.055,.0,abs(n-.52))*m*.8));if(g>.004){c=mix(c,mix(vec3(.75,.030,.006),vec3(1.,.27,.045),smoothstep(.1,.8,tHt)),sat1(g*1.6));tK.z=max(tK.z,g*(me?.25+1.1*tHt:.5+3.2*tHt));}
 tC.rgb=sqrt(c);}
// a facing q told in the plane of a and b (vT.xy), as a facing in the world
vec3 abN(vec2 gx,vec2 gy,vec3 q){vec3 n=normalize(vR[2]),px=dFdx(vP),py=dFdy(vP),x1=cross(py,n),x2=cross(n,px),ta=x1*gx.x+x2*gy.x,tb=x1*gx.y+x2*gy.y;float l=inversesqrt(max(max(dot(ta,ta),dot(tb,tb)),1e-30));return normalize(ta*l*q.x+tb*l*q.y+n*q.z);}
// slow clouds, for where the thin skin over a skein of roe is whole
float n0r(float a,float b,float z){return textureLod(uCau,vec2(a+b*.4,b)*9.+vec2(z*7.31,z*3.17),1.).b;}
void tisPre(){float tg=floor(vTk.y);tSd=vTk.y-tg;tCh=mod(tg,16.)/15.;tHt=mod(floor(tg/16.),16.)/15.;tDy=floor(tg/256.)/7.;tC=vC;tK=vK;tF=vF;tN=vec3(0.,0.,1.);tDn=vec3(0.);tFx=uFx;tLC=uLC;tAU=uAmbU;tAD=uAmbD;tO=1.;tRaw=tNt=0.;tEv=tRt=1.;float wl=1.;
 vec2 gx=dFdx(vT.xy),gy=dFdy(vT.xy),qx=dFdx(vPc),qy=dFdy(vPc);int kd=int(vTk.x+.5);float ai=1.;if(kd==6)tisU=.025;
 if(vSt>=0){vec4 o=tisOut(vSt,vP,normalize(uEye-vP));
  // it darkens by and by as it goes down between the lips
  if(o.x!=0.){if(o.y<(kd==6?-.010*smoothstep(.014,.004,o.z)-step(o.z,.004)*9.:0.))discard; // (a gut that lies over a lip presses it down)
   float dn=smoothstep(0.,.014,o.z);ai=mix(.20,1.,o.w);vec4 l=tisOut(vSt,vP,uL);tLC*=mix(1.,l.x==0.?1.:l.x<0.?.05:mix(.05,1.,smoothstep(-.003,.005,l.y)),dn);
   // and where it grows out of the wall it sinks into the wall: no edge is seen there (strings and films hold on to the wall and thin out on it, see below). What has pushed its way out of the belly presses the walls apart,
   // and a gut goes into them only where it is rooted, where it comes up out of the dark
   bool gu=kd==6||kd==7||kd==9;wl=tisWall(vSt,vP)+(gu?.013:(texture(uCau,vT.xy*23.+tSd*9.).b-.5)*.004);if(kd==6){float rt=vT.z>1.5?vT.y:min(vT.y,vTk.w-vT.y);wl+=.07*smoothstep(.012,.040,rt);ai*=mix(1.,mix(.28,1.,smoothstep(.006,.050,rt)),dn);}tRt=kd==2?1.:smoothstep(-.001,gu?.012:kd==4?.006:.005,wl);if(tRt<.03)discard;ai*=mix(1.,mix(.35,1.,smoothstep(-.001,gu?.016:.008,wl)),dn);}}
 tEv=mix(.05,.38,ai*ai);
 if(kd==0)return;
 const float T=${(1 / TIS_TILE).toFixed(3)};float a=vT.x,b=vT.y,sd=vT.z,e=vT.w,z=tSd;vec2 sh=vec2(z*7.31,z*3.17);vec3 lc=tLC;
 vec4 nz=textureGrad(uCau,vT.xy*19.+z*37.,gx*19.,gy*19.),nf=textureGrad(uCau,vT.xy*67.+z*61.,gx*67.,gy*67.);float n1=nz.b,n2=nf.a;
 vec3 fat=uTI[0].rgb,fl=uTI[1].rgb,bl=uTI[2].rgb,dp=uTI[3].rgb,org=uTI[4].rgb;float fk=uTI[0].w,gel=uTI[1].w,jl=smoothstep(.45,.65,gel),wet=uTW.x*(1.-.55*tDy);
 vec3 fa=mix(fat,vec3(.92,.77,.64)*max(fat.r,.5)*1.1,.6);vec3 c=tC.rgb*tC.rgb;float r=tC.a;
 if(kd==1){ // ── a flap of hide
  if(uPicOn>0.){vec4 pa=textureGrad(uPic,vec3(vPc,0.),qx,qy),pb=textureGrad(uPic,vec3(vPc,1.),qx,qy);c=pb.rgb*pb.rgb;r=pa.w;tK.g=pb.w;}
  if(sd>0.&&e>0.){
   // outside: the body's own skin, sore where it tore, wet with what ran over it
   float so=smoothstep(.010,0.,e)*(.35+.4*n1),wt=smoothstep(.50,.72,n1*.75+n2*.25+smoothstep(.016,0.,e)*.26+(wet-1.)*.3);
   c=mix(c,c*vec3(1.12,.60,.56),so);c=mix(c,bl*.75,wt*.86);tC=vec4(sqrt(c),mix(r,.12,wt));tF.x=max(tF.x,wt);tK.g*=1.-wt;if(wt>.01){float k=.55*wt;tNt=k;tLC=tnt(tLC,k);tAU=tnt(uAmbU,k);tAD=tnt(uAmbD,k);}return;}
  // the cut face, and underneath: under a thin pale edge of hide (e under 0: how deep under the skin) soft lobes of fat, crowded towards the edge and strewn
  // further in, half drowned in blood; and then a wet red sheet drawn out in fibres
  tp(0.,vT.xy*T*3.3+sh,gx*T*3.3,gy*T*3.3,1.);vec2 fd=tDn.xy;float w1=uTI[3].w*(.55+.8*n1),f1=sd>0.?smoothstep(w1*.75,w1*1.1,-e):1.,in_=max(e,0.)/(.0035+.0075*min(fk,1.2));
  float n0=textureLod(uCau,vec2(a+b*.7,b)*7.+sh,1.).b,th=(sd>0.?.10:mix(.24,1.16,smoothstep(.0,.8,in_+(n1-.5)*.7)))-.26*(fk-.75)+.35*smoothstep(.30,.0,fk)+(sd>0.?.35:.55)*smoothstep(.52,.36,n0)-(sd>0.?0.:.80*smoothstep(.50,.66,textureLod(uCau,vec2(a+b*.3,b)*3.7+sh.yx,1.).b)*smoothstep(.2,.7,fk)*smoothstep(.004,.016,b)),ft=smoothstep(th-.08,th+.15,tA.r+.70*(tA.g-.62))*f1*(1.-.85*jl);
  // the raw sheet: long strings drawn out from the hinge, and in places the net of thin pale skin that held it to the meat still clings to it
  vec2 qf=vec2(1.7,.6)*T,qw=vec2(1.,.55)*T*.85;float fi=textureGrad(uTP,vec3(vT.xy*qf+sh.yx,0.),gx*qf,gy*qf).b;vec4 wa=textureGrad(uTP,vec3(vT.xy*qw+sh,4.),gx*qw,gy*qw),wb=textureGrad(uTP,vec3(vT.xy*qw+sh,5.),gx*qw,gy*qw);
  vec3 m=mix(dp,fl*.82,sat1(.36+1.1*(n1-.5)+.7*(fi-.5)))*(.60+.42*fi);float fs=smoothstep(.22,.80,wa.r)*smoothstep(.40,.60,n0*.7+n2*.3);m=mix(m,mix(fl*1.35,vec3(.56,.31,.27),.5)*(.55+.55*wa.r),fs*.55);m=mix(m,dp*.55,tB.a*.7);
  vec3 fc=fa*mix(vec3(.46,.17,.11),vec3(.72,.53,.41),smoothstep(.20,.85,tA.g))*(.54+.32*tA.g);fc=mix(fc,fc*vec3(.80,.36,.28),smoothstep(.38,.68,n1*.6+tA.a*.4)*.9);
  float cl=smoothstep(.15,.45,gel);m=mix(m,mix(dp,fl,.55+.25*fi)*.8,cl*.75);fc=mix(fc,mix(fa,fl,.4)*(.5+.3*tA.g),cl*.7);c=mix(m,fc,ft);r=mix(.22,.19,ft);tDn=vec3(mix(fd*.20+(wb.xy-.5)*1.5,fd*.60,ft),0.);
  // more blood the nearer its hinge and in its hollows; it dries from the thin places in
  float bk=sat1(.44+1.1*(tA.a-.5)+.22*smoothstep(.02,.0,b)-.26*ft*smoothstep(.3,.8,tA.g)+.55*(wet-.85)+.25*(n1-.5)+.30*(n0-.5));bleed(c,r,bk*f1*(1.-.6*cl),bl);
  vec3 sk=vC.rgb*vC.rgb,pale=mix(vec3(.66,.47,.40),min(sk*1.2,vec3(.7)),.30)*(.72+.35*n2);c=mix(mix(pale,pale*vec3(.62,.20,.16),smoothstep(.35,.75,n1)*.75),c,f1);r=mix(.34,r,f1);
  c=pow(c,vec3(1.+.4*(1.-ai)))*(1.-.22*cl*(1.-jl));float wh=mix(mix(.74,.60,ft*f1)-.20*cl,.20,jl);if(jl>0.){vec3 V=normalize(uEye-vP);float ed=pow(1.-abs(dot(normalize(vR[2]),V)),2.);c=mix(c,mix(fl*.8,fa*1.1,sat1(.25+.5*fi+.6*fs+.5*ed)),jl*.85);}
  raw(c,r,mix(.35,1.,f1),mix(.55,.5,f1),wh);tLC=tnt(lc,wh);tF.z=max(gel*.4*smoothstep(.006,0.,abs(e)),jl*.8);tK.r=mix(1.,.55+.45*tA.g,ft)*ai;tK.z=jl*(.10+.30*fi*fs+.45*smoothstep(.009,0.,abs(e)));return;}
 if(kd==2){ // ── a wet string, or (sd 2) a film: what holds hide to meat, drawn out thin until it goes in slits
  bool fm=sd>1.5;tp(2.,(fm?vT.xy*T*1.45:vec2(a*T*1.2,b*T*.8))+sh,gx*T*1.45,gy*T*1.45,fm?.8:.5);
  vec3 p=mix(mix(fl*1.4,vec3(.54,.33,.30),.62*(1.-jl)),fa*.7,.2*tA.b+.5*jl);p=mix(p,vec3(.30,.03,.028),tB.a*.5*(1.-jl));tK.z=0.;
  if(fm){float k=vTk.z,ed=smoothstep(0.,.0035,e),rs=textureGrad(uTP,vec3(vec2(vT.x*T*1.45,vT.y*T*.16)+sh,4.),gx*T*1.45,gy*T*1.45).g,rk=mix(tA.g,rs,.8)+.06*(tA.b-.5)+.30*smoothstep(.008,0.,b)-.35*(1.-smoothstep(0.,.006,e));if(rk<k)discard;
   float rim=smoothstep(.10,.0,rk-k);tO=clamp((.24+.50*tA.r+.34*rim)*vTk.w,.05,.92);c=mix(p*.72,p*1.08,tA.r);r=.16;float bk=sat1(.18+.9*(tA.a-.5)+.4*(wet-.8));c=mix(c,bl*.9,smoothstep(.4,.8,bk)*.85);tO=mix(tO,max(tO,.72),smoothstep(.45,.8,bk));tO*=(ed*.5+.5)*smoothstep(0.,.006,b+.003*(n1-.5));
   float wh=mix(.72,.20,jl);raw(c*tO,r,1.,.35,wh);tLC=tnt(lc,wh);tEv*=.6;tK.r=mix(.8,1.,tA.r)*ai;tK.z=.30*jl;return;}
  float en=1.-smoothstep(0.,.010,min(e,b));c=p*(.34+.42*tA.r+.20*tA.b);c=mix(c,dp*1.3,en*.8);r=.17;bleed(c,r,sat1(.20+.95*(tA.a-.5)+.45*en+.4*(wet-.8)),bl);tO=mix(.80,1.,max(tA.r,en))*smoothstep(-.001,.007,min(e,b));c*=tO;
  float wh=mix(.68,.20,jl);raw(c,r,1.,.7,wh);tLC=tnt(lc,wh);tK.r=ai*(.75+.25*tA.r);tK.z=.30*jl;tEv*=.5;return;}
 if(kd==4){ // ── a bundle of muscle: strings of flesh in a thin pale sheath, torn or drawn back into a blunt end (e: how far that is; p1: how long the end is)
  float ms=vTk.w>0.?vTk.w:1.9;tp(1.,vec2(a,b*.7+sd*.013)*T*ms+sh,vec2(gx.x,gx.y*.7)*T*ms,vec2(gy.x,gy.y*.7)*T*ms,1.35);float en=smoothstep(vTk.z*1.3,vTk.z*.15,e+(n1-.5)*vTk.z);
  c=mix(dp*.75,fl*.80,smoothstep(.15,.85,tA.b))*(.45+.62*tA.b)*mix(.30,1.,tA.g);c=mix(c,c*1.7+vec3(.045,.020,.017),smoothstep(.35,.9,tA.r)*.55*(1.-en));c=mix(c,dp*.45,tB.a*.4);
  // its end is pulp: darker, no sheath, a little paler where the strings are cut short
  vec3 pu=mix(dp*.6,fl*.95,smoothstep(.25,.8,n2*.6+n1*.5))*(.45+.7*n2);pu=mix(pu,fa*.38,smoothstep(.62,.85,n2)*.22);c=mix(c,pu,en*.85);tDn=mix(tDn,vec3((nf.a-.5)*1.3,(nf.b-.5)*1.3,0.),en*.8);r=.25;
  bleed(c,r,sat1(.30+1.0*(tA.a-.5)+.25*en+.5*(wet-.8)-.2*tA.r+.35*(1.-ai)),bl);c=pow(c,vec3(1.+.45*(1.-ai)));raw(c,r,.95,.45,.74);tLC=tnt(lc,.74);tK.r=ai*(.50+.50*tA.g);if(sd>0.&&vTk.w<=0.)tEv*=.45;return;}
 if(kd==5){ // ── molten stuff: a bright core, and a crust that closes over it from outside and from its end as it cools (p1: 1 fresh … 0 cold)
  float h=vTk.z,cn=n1*.6+n2*.25+.35*smoothstep(.02,0.,e),cr=smoothstep(h*1.15-.22,h*1.15+.10,cn),sk=smoothstep(.12,.0,abs(cn-h*1.15+.1));h*=.45+.55*abs(dot(normalize(vR[2]),normalize(uEye-vP)));vec3 hot=mix(vec3(.80,.075,.008),vec3(1.,.36,.055),h*h*(.55+.9*n2));
  tDn=vec3(nf.a-.5,nf.b-.5,0.)*.7*cr;tC=vec4(sqrt(mix(hot,vec3(.032,.027,.025)*(.6+.8*n2),cr)),mix(.35,.85,cr));tK=vec4(1.,0.,(1.-cr)*(.5+2.6*h*h)*(1.-.45*sk),0.);tF=vec4(0.);tRaw=1.;return;}
 if(kd==6&&sd>1.5){ // ── the skin a gut hangs by: thin and clear, vessels that fan out through it to the gut, and soft fat along them and where it meets the gut
  // the vessels rise side by side from where it is rooted and lean over to the one leg and the other
  tp(0.,vT.xy*T*2.1+sh,gx*T*2.1,gy*T*2.1,1.);float px=max(length(gx),length(gy)),s=(a+(n1-.5)*.006+sign(a)*b*.22)/.0072,id=floor(s),f=fract(s)-.5,h=fract(sin(id*12.99+z*31.)*43758.5),pw=px/.0072,vs=smoothstep(.10+.08*h+pw,.05,abs(f-(h-.5)*.5-.22*sin(b*90.+id*2.)))*min(1.,.5/pw);
  float ft=smoothstep(.40,.62,tA.r*.50+.20*vs+.36*n1+.30*smoothstep(.008,.0,e)+.12*(fk-.6)-.04);
  vec3 fc=fa*vec3(.92,.70,.52)*(.14+.70*tA.g*tA.g);fc=mix(fc,fc*vec3(.80,.34,.26),smoothstep(.40,.70,n2*.5+tA.a*.5)*.7);c=mix(mix(fl*1.1,vec3(.40,.17,.15),.6)*(.55+.55*n1),fc,ft);c=mix(c,vec3(.125,.008,.012),vs*.75*(1.-.5*ft));
  tO=mix(.86,1.,max(ft,vs*.8))*smoothstep(-.001,.008,b+.004*(n1-.5));r=mix(.15,.20,ft);tDn=mix(vec3((n1-.5)*.5,(n2-.5)*.4,0.),tDn*1.3,ft);
  bleed(c,r,smoothstep(.50,.80,n1*.8+n2*.2+.25*(1.-ai))*.8,bl);c*=tO;raw(c,r,1.,.5,.66);tLC=tnt(lc,.66);tK.r=ai*(.55+.45*mix(1.,tA.g,ft));tEv*=.9;return;}
 if(kd==6){ // ── gut (sd: how sharply it is bent together on this side, e: how open to the light, p1: its thickness, p2: its length; a is told from the side away from what it hangs by)
  float ra=max(vTk.z,.004),th=abs(a)/(ra*PI),sg=a<0.?.5:0.,fo=max(sd,0.),px=max(length(gx),length(gy));tp(3.,vec2(a,b)*T+sh,gx*T,gy*T,1.1);
  // pale and tight here, swollen with dark blood there, and in it the finest net of vessels
  float cg=smoothstep(.36,.68,textureLod(uCau,vec2(b*3.3+z*3.,a*1.7+z),2.).b*.75+.25*tA.b);vec3 g=mix(c*vec3(1.22,1.42,1.50),c*vec3(.60,.34,.56),cg)*(.84+.26*tA.g);g=mix(g,vec3(.12,.010,.016),tB.a*.40*(1.-smoothstep(.0008,.002,px)));
  // the greater ones come round it from the side it hangs by, a pair for every finger's breadth, thinner as they go, and divide
  vec4 wb=textureGrad(uCau,vec2(a*8.+sg,b*4.)+sh,vec2(gx.x*8.,gx.y*4.),vec2(gy.x*8.,gy.y*4.));float s=b/.0125+(wb.b-.5)*1.7+(wb.a-.5)*.25+sg*.9,id=floor(s),f=fract(s)-.5;vec2 h=fract(sin(vec2(id*12.99+sg*7.+z*31.,id*78.23+z*17.+sg*3.))*43758.5);
  float t0=.25+.45*h.y,dv=max(t0-th,0.),dd=abs(abs(f-(h.x-.5)*.45)-dv*.5),wd=(dv>0.?.030:.040)*(.35+.80*th),pw=px/.0125,ve=smoothstep(wd+pw,wd*.4,dd)*smoothstep(-.02,.22,th-.30*h.x)*min(1.,wd*2.2/pw+.2);
  g=mix(g,mix(vec3(.21,.012,.013),vec3(.070,.012,.032),step(.55,h.x)),ve*.82);float ft=smoothstep(.86,1.02,th+.30*(tA.a-.5)+.10*(n1-.5));g=mix(g,fa*vec3(.95,.76,.60)*(.36+.36*n2),ft*.8);c=g;r=.18;
  // its wall lies in soft folds across it, deep ones where it is bent together
  float ff=b/.0062+(n1-.5)*1.8+(wb.a-.5)*.8,am=.10+.90*smoothstep(.10,.65,fo),cs=cos(ff*TAU);tDn.y+=sin(ff*TAU)*am*.42;c*=1.-.40*am*smoothstep(.2,-1.,cs);
  // blood has run over it: a thin red film nearly everywhere, and dark where it stands between the loops
  float fm=smoothstep(.25,.75,n1*.7+tA.b*.3);c*=mix(vec3(1.),vec3(.88,.40,.34),.22+.50*fm);bleed(c,r,smoothstep(.56,.86,n1*.75+n2*.2+.36*(1.-e)*(1.-e)+.12*(1.-ai)+.12*ft)*.90,bl);
  c=pow(c,vec3(1.+.45*(1.-ai)));raw(c,r,1.,.45,.68);tLC=tnt(lc,.68)*mix(.30,1.,e);tK.r=ai*e;tEv*=1.2*mix(.25,1.,e);return;}
 if(kd==7){ // ── roe: clear beads with a drop of oil and a dark germ in each. sd: which bead this is, or 0 for the heap, where they are painted as a bed of balls, p2 their size
  vec3 V=normalize(uEye-vP),m=normalize(vR[2]),co=c;vec2 h=fract(vec2(sd*7.31,sd*3.77));float gap=0.,far=0.,mb=0.;
  if(sd<.5){float s=1.72*vTk.w;vec2 p=vec2(a,b*1.1547)/s,g=floor(p);float hi=-1.;vec3 q=vec3(0.,0.,1.);far=max(smoothstep(.22,.60,max(length(gx),length(gy))/s),smoothstep(.10,-.12,e));
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 id=g+vec2(i,j),k=fract(sin(vec2(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)))+z*40.)*43758.5);vec2 d=p-id-.5-vec2(.5*mod(id.y,2.)-.25,0.)-(k-.5)*.34;d.y*=.866;
    float R=.63+.12*(k.x-.5),t=R*R-dot(d,d);if(t>0.){float l=sqrt(t)+(k.y-.5)*.36;if(l>hi){hi=l;q=vec3(d,sqrt(t))/R;h=k;}}}
   gap=smoothstep(.30,-.02,hi);mb=max(smoothstep(.47,.60,n0r(a,b,z)),smoothstep(.30,-.02,e)*.95);q=normalize(mix(q,vec3(0.,0.,1.),max(far,gap*.6)));
   m=abN(gx,gy,q);}
  // the look goes in at m, bent, and comes out at the far side: light that falls into a bead is gathered there, so that side of it glows; its middle is deep
  vec3 rd=refract(-V,m,.80),ex=m-2.*dot(m,rd)*rd,ey=normalize(tq(1,vSt).xyz*(h.x*2.-1.)+tq(2,vSt).xyz*(h.y*2.-1.)+tq(3,vSt).xyz*.55)*.42;float th=-dot(m,rd),lt=sat1(.45-.6*dot(ex,uL));
  c=co*mix(vec3(.90,.42,.17),vec3(.34,.085,.022),th*th)*(.55+.5*h.x);c+=co*vec3(1.,.46,.12)*lt*lt*lt*.75;
  c=mix(c,co*vec3(1.05,.62,.22),smoothstep(.22,.10,length(cross(vec3(-ey.y,ey.z,ey.x)*1.2-m,rd)))*.45);c=mix(c,vec3(.014,.009,.010),smoothstep(.27,.15,length(cross(ey-m,rd)))*.80);
  c=mix(c,co*vec3(.44,.16,.05),far*.8);c=mix(c,bl*.35,gap*.9);
  // the skin of the skein still lies over some of it, red and full of vessels, and blood stands between the beads
  if(mb>0.){tp(3.,vec2(a,b)*T*1.7+sh,gx*T*1.7,gy*T*1.7,1.);c=mix(c,c*vec3(.72,.34,.28)+vec3(.030,.006,.005),mb*.8);c=mix(c,vec3(.10,.006,.008),max(tA.r,tB.a*.5)*mb*.8);m=normalize(mix(m,normalize(vR[2]),mb*.55));}
  float bk=smoothstep(.44,.70,n1*.75+n2*.25+.25*(1.-ai)+gap*.16+.25*(1.-sat1(e)));r=mix(.10,.07,mb);c*=mix(vec3(1.),vec3(.80,.36,.30),smoothstep(.25,.55,n1)*.55);c=mix(c,bl*.75,bk*.85);raw(c,r,1.,.7*(1.-gap),.62);tLC=tnt(lc,.62);tF.z=.30*(1.-bk);tK.b=2.6*uTI[5].w*(1.-bk)*(.35+.65*lt)*(1.-.6*tDy);tK.r=ai*(1.-.75*gap);tEv*=1.4*(1.-.8*gap);tN=m*vR;tDn=vec3(0.);return;}
 if(kd==8){ // ── a vessel or a sinew. p1: 0 a pale tube with a wall and a dark hollow (sd under 0: inside it), 1 a flat white cord, shining along its fibres
  tp(1.,vec2(a*2.2,b*.6)*T+sh,vec2(gx.x*2.2,gx.y*.6)*T,vec2(gy.x*2.2,gy.y*.6)*T,.35);
  if(vTk.z<.5){if(sd<0.){raw(mix(vec3(.05,.004,.004),bl*.7,.5),.2,.6,.2,.6);tLC=tnt(lc,.6)*.15;tK.r=.12*ai;tEv*=.1;return;}
   c=mix(vec3(.60,.33,.28),vec3(.40,.13,.115),smoothstep(.35,.75,tA.b))*(.8+.3*tA.g);c=mix(c,vec3(.68,.44,.37),smoothstep(.0020,.0004,e));}
  else{c=mix(vec3(.64,.57,.47),vec3(.44,.34,.28),smoothstep(.35,.7,tA.b))*(.66+.44*tA.g);c=mix(c,c*vec3(.95,.52,.44),smoothstep(.45,.80,tA.a+.25*n1)*.6);}
  r=.22;bleed(c,r,sat1((vTk.z<.5?.26:.12)+1.2*(n1-.5)+.7*smoothstep(.018,.002,b)+.35*(wet-.8)),bl);raw(c,r,.95,.6,.55);tLC=tnt(lc,.55);tK.r=ai*(.7+.3*tA.g);return;}
 if(kd==9){ // ── a lobe of an organ. p1: 0 liver, dark and close; 1 lung, a pale clouded sponge
  tp(4.,vec2(a,b)*T*.9+sh,gx*T*.9,gy*T*.9,.55);float lu=vTk.z;vec3 li=c*mix(vec3(.62,.56,.60),vec3(1.16,1.06,1.0),smoothstep(.15,.85,tA.r*.7+n1*.3))*(.95+.10*tB.a);li=mix(li,li*.62,tA.g*.35);
  vec3 ln=mix(c*vec3(.62,.46,.48),c*vec3(1.12,1.06,1.04),smoothstep(.2,.8,tA.r))*(.92+.16*tB.a);ln=mix(ln,ln*vec3(.50,.40,.44),tA.g*.6);ln=mix(ln,vec3(.03,.025,.03),tA.b*.35);c=mix(li,ln,lu);r=mix(.13,.20,lu);tDn*=mix(.5,1.,lu);
  float fm=smoothstep(.3,.75,n1*.7+tA.r*.3);c*=mix(vec3(1.),vec3(.88,.34,.30),fm*.7*lu);bleed(c,r,smoothstep(.60,.78,n1*.8+n2*.2+.15*(1.-ai)+(vTk.w>.5?.28*smoothstep(.02,.0,b):.45*smoothstep(.55,.05,e)))*.9,bl);
  c=pow(c,vec3(1.+.45*(1.-ai)));float nt=mix(.60,.70,lu);raw(c,r,1.,.4,nt);tLC=tnt(lc,nt);tK.r=ai;tEv*=1.3;return;}
 // ── dry stuff. p1: how far (m) what bled has crept up it from the root
 float so=vTk.z>0.?smoothstep(vTk.z,vTk.z*.45,b+(n1-.5)*vTk.z*.9):0.;
 if(kd==3){ // cloth: woven, and at its end only the long threads are left, each as long as it is, leaning together in tufts
  tp(5.,vT.xy*T*vTk.w+sh,gx*T*vTk.w,gy*T*vTk.w,1.);float fr=.011,pf=max(length(gx),length(gy)),lod=smoothstep(.0011,.0028,pf);
  float wr=smoothstep(.70,.86,tA.b+.25*smoothstep(.012,0.,e));if(tA.r<wr*1.05*(1.-lod)&&e>.002)discard;
  if(e<.0035&&e>=0.&&tA.a<.5&&fract(sin(floor(b*1100.)*12.9+z*50.)*437.5)>.35+e*200.)discard;
  if(e<fr){float dn=900.,v=1.-e/fr,x=a*dn+(textureLod(uCau,vec2(a*5.1+z,.31),1.).b-.5)*9.*v+(textureLod(uCau,vec2(a*23.,b*4.+z),1.).a-.5)*3.*v,bb=1.,qh=0.;
   for(int i=-1;i<=1;i++){float id=floor(x)+float(i);vec2 h=fract(sin(vec2(id*12.99+z*7.,id*78.23+z*3.))*43758.5);float ln_=.18+.82*h.x*(.4+.6*fract(sin(floor(id*.21)*37.7+z)*917.3));if(v>ln_)continue;float o=x-id-.5-(h.y-.5)*1.6*v,w=max(.46*(1.-.55*v/ln_)*(.6+.7*h.y),min(pf*dn*.45,.55)),q=abs(o)/w;if(q<bb){bb=q;qh=h.x;}}
   float cut=smoothstep(.15,.45,v);if(bb>=1.&&cut>.5)discard;c*=mix(1.,(.55+.75*qh)*(1.-.45*bb*bb),cut);tDn*=1.-cut;}
  c*=mix(1.,mix(.40,1.18,tA.r)*(.80+.40*tA.g),1.-lod*.8);c=mix(c,c*1.35+.012,smoothstep(.45,.75,tA.b)*.45);c=mix(c,mix(c*.35,bl*.55,.6),so*.9);tDn*=(1.-lod)*.9;
  tC=vec4(sqrt(c),mix(.93,.55,so));tF.y=max(tF.y,.6*(1.-so));tF.x=.12*so;tF.z=.18*(1.-so);tK=vec4(tK.r*(.55+.45*tA.r)*ai,0.,0.,.1);tRaw=1.;if(so>.01){tLC=tnt(lc,.5*so);tAU=tnt(uAmbU,.5*so);tAD=tnt(uAmbD,.5*so);}return;}
 if(kd==10){ // yarn, a strand of rope come unlaid (p2: how thick it is): plies wound round each other, loose hairs, worn outside and straw within
  tp(6.,vec2(a,b)*T*1.4+sh,gx*T*1.4,gy*T*1.4,1.);float rr=max(vTk.w,.0008),ph=fract(a/(rr*TAU)*3.+b/(rr*8.)),pl=sqrt(sat1(1.-pow(ph*2.-1.,2.)));float tip=smoothstep(.030,.002,e);
  c=mix(c,mix(c,vec3(.50,.39,.24)*(.55+.7*tA.b),.72),max(tip,.35*tA.b));c*=mix(.34,1.08,pl)*(.62+.62*tA.r);tDn=vec3((ph-.5)*-1.5+tDn.x*.8,tDn.y*.8,0.);if(e<.014&&tA.b<.75*(1.-e/.014))discard;
  c=mix(c,mix(c*.3,bl*.5,.6),so*.9);tC=vec4(sqrt(c),mix(.95,.5,so));tF=vec4(.15*so,.8*(1.-so),0.,0.);tK=vec4(tK.r*mix(.45,1.,pl)*ai,0.,0.,.05);tRaw=1.;if(so>.01){tLC=tnt(lc,.5*so);tAU=tnt(uAmbU,.5*so);tAD=tnt(uAmbD,.5*so);}return;}
 if(kd==11){ // wood: outside as the body wears it, and pale where it is new: slivers side by side, their ends uneven
  tp(7.,vec2(a,b)*T*1.1+sh,gx*T*1.1,gy*T*1.1,1.4);if(e<.016*(1.-tA.b)*.8-.0015)discard;if(sd>0.){float k=smoothstep(.007,.0,e+.010*(tA.b-.5))*.8;c*=mix(.45,1.15,tA.r)*mix(.45,1.,tA.g);c=mix(c,vec3(.60,.44,.27)*(.35+.85*tA.r),k);
   tC=vec4(sqrt(mix(c,c*.35,so*.6)),mix(r,.85,k));tK=vec4(tK.r*(.5+.5*tA.g)*ai,0.,0.,.12);tF.xz*=1.-k;tRaw=1.;return;}
  c=mix(c*vec3(.62,.52,.42),c*vec3(1.25,1.28,1.3),tA.r)*(.42+.72*tA.r)*mix(.34,1.,tA.g);c=mix(c,c*vec3(.55,.45,.40),smoothstep(.016,.0,b)*.6);c=mix(c,mix(c*.3,bl,.7),so*.85);
  tC=vec4(sqrt(c),mix(.82,.3,so));tF=vec4(.6*so,0.,.08,0.);tK=vec4((.5+.5*tA.g)*ai,0.,0.,.12);tRaw=1.;return;}
 if(kd==12){ // something hard and brittle that lifted in a flake: its outer face as it was, a broken edge that shows its leaves (p2: how many in a metre), a new inner face
  if(sd>0.&&vTk.z<=0.){float k=smoothstep(.0032*(.3+1.1*n1),.0002,e+.0012*(n2-.5))*.9;tC=vec4(sqrt(mix(c,vec3(.60,.54,.46)*(.45+.7*n2),k)),mix(r,.7,k));tK.r*=ai;tK.g*=1.-k;tF.x*=1.-k;return;}
  float ed=sd<-2.5?0.:sd<-1.5?1.:smoothstep(.0028,.0009,e),lv=.5+.5*sin((e+.0007*n1)*vTk.w*TAU);c*=mix(1.05,.62+.60*lv,ed)*(.78+.34*n2)*(.85+.3*n1);tDn=vec3((nf.a-.5)*.7,(nf.b-.5)*.7+.5*ed*(lv-.5),0.);
  c=mix(c,mix(c*.4,bl*.8,.6),so*.8);tC=vec4(sqrt(c),mix(r+.1,.2,so));tF=vec4(max(tF.x,.6*so),0.,tF.z,0.);tK=vec4(ai,0.,0.,tK.a);tRaw=1.;if(vTk.z>0.){tLC=tnt(lc,.55);tAU=tnt(uAmbU,.55);tAD=tnt(uAmbD,.55);tNt=.55;}return;}
 if(kd==13){ // a lip of torn plate (p2: 0 iron, 1 bronze): what it wore outside is scraped off along the edge, the edge itself is bright, and inside it is dull
  float ln_=textureGrad(uCau,vec2(a*9.,b*130.)+z,vec2(gx.x*9.,gx.y*130.),vec2(gy.x*9.,gy.y*130.)).a,ls=textureGrad(uCau,vec2(a*170.,b*11.)+z,vec2(gx.x*170.,gx.y*11.),vec2(gy.x*170.,gy.y*11.)).b,ed=smoothstep(.0024,.0010,e),br=smoothstep(.013,.002,e+.008*(n1-.5))*(sd>0.?1.:.6);
  vec3 me=mix(vec3(.56,.58,.60),vec3(.90,.60,.29),vTk.w);if(sd>0.){c=mix(c,me*(.85+.35*ls),br);r=mix(r,.26+.2*ls,br);tK.g=mix(tK.g,1.,br);}else{c=mix(me*(.30+.35*n1),me*(.9+.3*ls),br);r=mix(.62,.28,br);tK.g=1.;}
  c=mix(c,me*1.55,ed*.8);r=mix(r,.16,ed);tDn=vec3((ls-.5)*.5*br,(ln_-.5)*.6*ed,0.);tC=vec4(sqrt(min(c,vec3(1.))),r);tK=vec4(tK.r*ai,tK.g,tK.b*(1.-br),0.);if(sd<0.||br>.5)tRaw=1.;return;}
 if(kd==14){ // wax: clouded, clear at its thin edge, with the ripples of the break
  float rp=sin((a*.8+b)*1500.+n1*9.);if(sd<0.)c*=.86+.24*n1;tDn=vec3(rp*.10,rp*.14,0.)*(sd<0.?1.:.0)+vec3((nz.a-.5)*.4,(nz.b-.5)*.4,0.);c*=mix(1.18,1.,smoothstep(0.,.004,e));
  tC=vec4(sqrt(c),.30+.15*n2);tF=vec4(.45,0.,.75*smoothstep(.010,0.,e)+.25,0.);tK=vec4(ai,0.,0.,1.);tRaw=1.;return;}
 if(kd==15){ // slag: a black crust full of holes, and under it what has not cooled (p1: how hot)
  tp(4.,vT.xy*T*.9+sh,gx*T*.9,gy*T*.9,3.);float h=vTk.z*(sd<-2.5?1.3:1.),ck=smoothstep(.30,.85,tA.g);c=vec3(.050,.041,.035)*(.5+1.1*tA.r)*(1.-.6*tA.b);if(sd>0.){c=mix(c,tC.rgb*tC.rgb,.75);h*=.45*smoothstep(.0045,.0,e+.003*(n1-.5));}
  float g=h*(sd<0.?ck*.7+.35*smoothstep(.55,.95,1.-tA.r):ck*.5);tC=vec4(sqrt(mix(c,vec3(1.,.30,.05),sat1(g))),.86);tK=vec4(ai,0.,sat1(g)*(.8+3.2*h),0.);tF=vec4(0.);tRaw=1.;return;}
}
// the layer of small relief that the body wears (tri) stays off what is raw: that has its own
vec4 tisTri(vec3 p,vec3 dx,vec3 dy,vec3 w,float l,out vec3 dn){if(tRaw>.5){dn=tDn;return vec4(.5);}return tri(p,dx,dy,w,l,dn);}
#define tri tisTri
#define vC tC
#define vK tK
#define vF tF
#define vN tN
#undef uFx
#define uFx tFx
#undef uLC
#undef uAmbU
#undef uAmbD
#define uLC tLC
#define uAmbU tAU
#define uAmbD tAD
#define textureLod tisEnv
void tisMain(){tisPre();tisBurn(int(vTk.x+.5));
 // what is raw gives a little light back by itself, the more the further off it is seen from, as the cut faces do (section_glsl.js)
 if(tRaw>.5&&vTk.x<14.5&&int(vTk.x+.5)!=5)tK.z=max(tK.z,mix(.04,.30,smoothstep(1.4,4.2,distance(uEye,vP)))*(1.-.45*tDy)*(1.-tCh));
// (from afar its wet shine is broad and even, as that of the wound it hangs from: section_glsl.js)
  if(tRaw>.5){float fa=smoothstep(.0010,.0050,max(length(dFdx(vP)),length(dFdy(vP))));tC.a=max(tC.a,.5*fa);tF.x*=1.-.4*fa;tFx.yw=vec2(1.,0.);tFx.z*=.35*tEv;}`;
// the body's shader with those lines in front of its own. If it ever changes its shape so that they cannot be let in, tissue is drawn plain rather than not at all.
// What is thin enough to see through (tO) lets the wound behind it show, and keeps its shine whole; what grows out of a wall fades into it (tRt), shine and all
const FS_TISSUE = (() => {
  const a = 'void main(){',
    i = FS_MAIN.indexOf(a);
  if (i < 0 || FS_MAIN.indexOf(a, i + 1) >= 0) {
    console.warn('tissue: the main fragment shader has changed its shape; tissue is drawn plain');
    return FS_MAIN;
  }
  return FS_MAIN.slice(0, i) + '\nfloat sat1(float x){return clamp(x,0.,1.);}' + TIS_FS + FS_MAIN.slice(i + a.length) + '\nvoid main(){tisMain();if(uTW.y>0.){o.rgb*=tRt;o.a=tO*tRt;}}';
})();
