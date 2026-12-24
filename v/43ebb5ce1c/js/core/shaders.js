// ───────────────────────── shaders ─────────────────────────
const GLSL_COMMON = `
#define PI 3.14159265
#define TAU 6.2831853
#define SEA 44.
uniform vec3 uEye;uniform float uT;uniform vec3 uL;uniform vec3 uLC;uniform vec3 uFogA;uniform vec3 uFogB;uniform float uFogD;
uniform sampler2D uCau;uniform vec4 uLev;uniform vec4 uLev2;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
// the thing that swims above the sea: 0 inside its silhouette, 1 outside. xy pos, z heading, w scale (0 = none)
float levi(vec2 p,vec4 L,float b){if(L.w<=0.)return 1.;vec2 q=r2(L.z)*(p-L.xy)/L.w;if(abs(q.x)>42.||abs(q.y)>22.)return 1.;
 float ph=uT*.55;q.y+=sin(q.x*.11-ph)*(1.+max(q.x,0.)*.09)*1.3;float x=(q.x+26.)/52.;
 float w=x<0.?0.:7.4*pow(clamp(x,0.,1.),.42)*pow(clamp(1.-x,0.,1.),.85)*1.35+.55*(1.-smoothstep(.9,1.25,x));float d=abs(q.y)-w;if(x<0.)d=length(vec2(q.x+26.,q.y));
 vec2 f=vec2(q.x+9.,abs(q.y)-5.);f=r2(-.62+.16*sin(ph*1.3))*f;d=min(d,(length(f*vec2(.21,1.)-vec2(1.6,0.))-1.75));
 vec2 g=vec2(q.x-8.,abs(q.y)-2.6);g=r2(-.5)*g;d=min(d,length(g*vec2(.3,1.)-vec2(1.,0.))-1.);
 for(int i=0;i<4;i++){float k=float(i)-1.5;float yy=q.y-k*.9-sin(q.x*.23-ph*1.6+k*1.9)*(q.x-18.)*.16-k*(q.x-20.)*.11;float t=clamp((q.x-20.)/21.,0.,1.);if(q.x>18.&&q.x<41.)d=min(d,abs(yy)-.75*(1.-t)-.06);}
 return smoothstep(-b,b,d*L.w);}
vec2 seaP(vec3 p){return p.xz+uL.xz/uL.y*(SEA-p.y);}
float web(vec2 s){float a=texture(uCau,s*.050+vec2(.010,.006)*uT).r,b=texture(uCau,s.yx*.067-vec2(.008,.011)*uT).r;return min(a,b);}
float cookie(vec3 p){vec2 s=seaP(p);float big=texture(uCau,s*.0075+vec2(.0021,-.0013)*uT).g;return (.30+3.4*web(s))*(.25+1.5*big)*levi(s,uLev,3.5)*levi(s,uLev2,3.5);}
float cookieSoft(vec3 p){vec2 s=seaP(p);float a=textureLod(uCau,s*.030+vec2(.006,.004)*uT,2.5).r,b=textureLod(uCau,s.yx*.041-vec2(.005,.007)*uT,2.5).r;float c=a*b*3.2;float big=textureLod(uCau,s*.0075+vec2(.0021,-.0013)*uT,1.).g;return (.10+2.6*c)*(.25+1.5*big)*levi(s,uLev,5.)*levi(s,uLev2,5.);}
vec3 fogCol(vec3 d){float g=max(dot(d,uL),0.);return mix(uFogA,uFogB,clamp(pow(g,3.)*.85+.18*smoothstep(-.1,.9,d.y),0.,1.))+uLC*pow(g,24.)*.035;}
// underside of the hanging sea
vec3 sky(vec3 d,vec3 eye){vec3 fc=fogCol(normalize(vec3(d.x,max(d.y,.0),d.z)));if(d.y<.012)return fc;float t=(SEA-eye.y)/d.y;vec2 p=eye.xz+d.xz*t;
 vec2 n=(texture(uCau,p*.0105+vec2(.0035,.0021)*uT).ba-.5)*1.1+(texture(uCau,p.yx*.034-vec2(.006,.0045)*uT).ab-.5)*.62;float lod=clamp(log2(t*.02),0.,4.);n/=1.+lod*.55;
 vec3 N=normalize(vec3(n.x,-1.,n.y));float c=clamp(dot(-d,N),0.,1.);float fr=.02+.98*pow(1.-c,5.);
 vec3 r=refract(d,N,.7518);vec3 lw=normalize(vec3(uL.x*.75,uL.y,uL.z*.75));float s=max(dot(r,lw),0.);
 float wb=min(textureLod(uCau,p*.026+n*.05+vec2(.006,.004)*uT,lod).r,textureLod(uCau,p.yx*.035-vec2(.005,.007)*uT,lod).r);
 float lv=levi(p,uLev,1.2)*levi(p,uLev2,1.2);float lit=.035+.42*pow(s,6.)+2.2*pow(s,60.)+16.*pow(s,900.);
 vec3 deep=mix(uFogA*.55,uFogB*1.05,.35+.65*pow(s,3.));vec3 col=deep*(.45+.8*texture(uCau,p*.006+vec2(.0012)*uT).g)+uLC*lit*(.10+wb*.95)*.36;
 col+=uLC*wb*.055*(1.+3.*pow(s,8.));col*=mix(.055,1.,lv);col=mix(col,uFogA*.9,fr*.75);
 float f=1.-exp(-pow(t*uFogD*.36,1.35));return mix(col,fc,f);}
`;
const GLSL_LIGHT = `
uniform vec4 uPL[8];uniform vec4 uPC[8];uniform int uPN;uniform samplerCube uEnv;uniform sampler3D uVis;uniform vec3 uVLo;uniform vec3 uVSz;uniform vec3 uAmbU;uniform vec3 uAmbD;
uniform sampler2DShadow uShS;uniform sampler2DShadow uShD;uniform mat4 uMS;uniform mat4 uMD;uniform vec2 uShT;
float dggx(float nh,float a){float a2=a*a,d=(nh*a2-nh)*nh+1.;return a2/(PI*d*d+1e-7);}
float vsm(float nv,float nl,float a){return .5/(nl*(nv*(1.-a)+a)+nv*(nl*(1.-a)+a)+1e-4);}
vec3 fsch(vec3 f0,float u){float f=pow(clamp(1.-u,0.,1.),5.);return f+f0*(1.-f);}
float shadowAt(vec3 p,vec3 n,float nl,vec2 fc){vec3 q=p+n*(.035+.05*(1.-nl));vec4 a=uMS*vec4(q,1.);vec3 s=a.xyz*.5+.5;float r=0.;
 #ifdef HQ
 const int K=8;
 #else
 const int K=4;
 #endif
 float an=ign(fc)*TAU;float sh=1.;if(all(greaterThan(s.xy,vec2(.002)))&&all(lessThan(s,vec3(.998)))){for(int i=0;i<K;i++){float t=(float(i)+.5)/float(K);vec2 o=vec2(cos(an+float(i)*2.39996),sin(an+float(i)*2.39996))*sqrt(t)*2.2*uShT.x;r+=texture(uShS,vec3(s.xy+o,s.z-.0008));}sh=r/float(K);}
 a=uMD*vec4(p+n*.018,1.);s=a.xyz*.5+.5;if(sh>0.&&all(greaterThan(s.xy,vec2(.003)))&&all(lessThan(s,vec3(.997)))){r=0.;for(int i=0;i<K;i++){float t=(float(i)+.5)/float(K);vec2 o=vec2(cos(an+float(i)*2.39996),sin(an+float(i)*2.39996))*sqrt(t)*1.9*uShT.y;r+=texture(uShD,vec3(s.xy+o,s.z-.0012));}sh*=r/float(K);}
 return sh;}
float visAt(vec3 p){vec3 u=(p-uVLo)/uVSz;return texture(uVis,clamp(u,.01,.99)).r;}
`;
// ─── uber vertex shader: SKIN | INST | plain, REFL / DEPTH variants
const VS_MAIN =
  GLSL_COMMON +
  `
in vec4 a_pos;in vec2 a_nrm;in vec4 a_col;in vec4 a_mat;
#ifdef SKIN
in uvec4 a_bi;in vec4 a_bw;uniform sampler2D uBones;uniform int uRow;uniform int uOff;
#endif
#ifdef INST
in vec4 i_a;in vec4 i_b;in vec4 i_c;in vec4 i_d;flat out vec4 vI;
#else
uniform mat4 uM;
#endif
uniform mat4 uVP;uniform vec3 uLo;uniform float uExt;
#ifndef DEPTH
out vec3 vP;out vec3 vB;out vec3 vN;out vec4 vC;out vec4 vK;flat out vec2 vL;
#ifdef INST
flat out mat3 vR;
#else
out mat3 vR;
#endif
#endif
vec3 od(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.xy+=mix(vec2(t),vec2(-t),greaterThanEqual(n.xy,vec2(0.)));return normalize(n);}
void main(){vec3 b=uLo+a_pos.xyz*(uExt/65535.);vec3 n=od(a_nrm);mat3 R;vec3 p;
#ifdef SKIN
 vec4 A=vec4(0),B=vec4(0),C=vec4(0);for(int i=0;i<4;i++){float w=a_bw[i];if(w<=0.)continue;int x=(int(a_bi[i])+uOff)*3;A+=w*texelFetch(uBones,ivec2(x,uRow),0);B+=w*texelFetch(uBones,ivec2(x+1,uRow),0);C+=w*texelFetch(uBones,ivec2(x+2,uRow),0);}
 vec4 q=vec4(b,1.);p=vec3(dot(A,q),dot(B,q),dot(C,q));R=transpose(mat3(A.xyz,B.xyz,C.xyz));
#elif defined(INST)
 #ifdef SWAY
 float h=max(b.y,0.)*i_d.x;float ph=i_d.y*TAU;b.xz+=vec2(sin(uT*.7+ph+h*.55),cos(uT*.53+ph*1.7+h*.48))*(h*h*.018+h*.03)*i_d.z;
 #endif
 vec4 q=vec4(b,1.);p=vec3(dot(i_a,q),dot(i_b,q),dot(i_c,q));R=transpose(mat3(i_a.xyz,i_b.xyz,i_c.xyz));float sc=length(R[0]);R/=sc;vI=i_d;
#else
 p=(uM*vec4(b,1.)).xyz;R=mat3(uM);R/=length(R[0]);
#endif
#ifndef DEPTH
 vP=p;vN=n;vR=R;vC=a_col;vK=a_mat;float la=floor(a_pos.w/256.),s=(a_pos.w-la*256.)/16.;vL=vec2(la,s);vB=b*s;
 #ifdef INST
 vB=b*s*sc+i_d.yzx*3.;
 #endif
#endif
 gl_Position=uVP*vec4(p,1.);}`;
const FS_DEPTH = `void main(){}`;
const FS_MAIN =
  GLSL_COMMON +
  GLSL_LIGHT +
  `
in vec3 vP;in vec3 vB;in vec3 vN;in vec4 vC;in vec4 vK;flat in vec2 vL;
#ifdef CLOTH
in vec2 vU;uniform vec4 uCl;
#endif
#ifdef INST
flat in mat3 vR;flat in vec4 vI;
#else
in mat3 vR;
#endif
uniform sampler2DArray uDet;uniform vec4 uFx;uniform vec3 uEmC;uniform vec4 uFlash;uniform vec4 uDis;uniform vec3 uTint;uniform vec4 uRing[4];uniform vec3 uRgC;uniform float uWet;uniform float uClipY;
out vec4 o;
#ifdef CLOTH
// oxblood wool, salt-bleached at the hem, stitched with a sounding-line scale; torn by a noise mask
void clothPaint(inout vec3 alb,inout float rough,inout float metal,inout float em,inout float sss,inout float ao){vec2 u=vU;vec2 q=u*uCl.xy;
 float n=texture(uCau,q*.30+uCl.z).b,n2=texture(uCau,q*.95+uCl.z).a,n3=texture(uCau,q*vec2(2.1,.5)+uCl.z).b;
 float edge=min(u.x,1.-u.x)*uCl.x;float hem=(1.-u.y)*uCl.y;float tear=hem-(.02+.30*max(n-.42,0.)*2.+.10*abs(fract(u.x*7.+n*.8)-.5)*(1.+n2));if(tear<0.||edge<.012*n2+.02*max(n3-.5,0.))discard;
 float hole=smoothstep(.70,.72,n2*.55+n*.5+.16*smoothstep(.45,1.,u.y));if(hole>.5&&u.y>.25)discard;
 vec3 ox=mix(vec3(.085,.014,.012),vec3(.20,.040,.028),n)*mix(.8,1.25,n3);float b=smoothstep(.46,.04,hem+n*.22-.10);alb=mix(ox,vec3(.20,.185,.155),b*.55);
 alb*=mix(.35,1.,smoothstep(.0,.05,tear))*mix(.6,1.,smoothstep(0.,.03,edge));
 float bd=abs(edge-.055);float line=smoothstep(.0055,.0025,bd)+smoothstep(.004,.0015,abs(edge-.075));float tk=step(abs(fract(q.y*14.)-.5),.10)*step(edge,.072)*step(.055,edge);float big=step(abs(fract(q.y*2.8)-.5),.03)*step(edge,.115)*step(.055,edge);
 float st=clamp(line+tk+big,0.,1.)*smoothstep(.25,.6,n2+.2);alb=mix(alb,vec3(.42,.30,.13),st*.85);metal=st*.7;rough=mix(.93,.45,st);sss=.18;em=0.;ao=mix(.55,1.,smoothstep(0.,.35,u.y));}
#endif
vec4 tri(vec3 p,vec3 w,float l,out vec3 dn){vec4 r=vec4(0);dn=vec3(0);vec3 dx=dFdx(p),dy=dFdy(p);
 if(w.x>.04){vec4 a=textureGrad(uDet,vec3(p.zy,l),dx.zy,dy.zy);vec2 t=a.xy*2.-1.;dn+=vec3(0.,t.y,t.x)*w.x;r+=a*w.x;}
 if(w.y>.04){vec4 a=textureGrad(uDet,vec3(p.xz,l),dx.xz,dy.xz);vec2 t=a.xy*2.-1.;dn+=vec3(t.x,0.,t.y)*w.y;r+=a*w.y;}
 if(w.z>.04){vec4 a=textureGrad(uDet,vec3(p.xy,l),dx.xy,dy.xy);vec2 t=a.xy*2.-1.;dn+=vec3(t.x,t.y,0.)*w.z;r+=a*w.z;}return r;}
void main(){
 #ifdef REFL
 if(vP.y<uClipY)discard;
 #endif
 vec3 V=uEye-vP;float dist=length(V);V/=dist;vec3 n0=normalize(vN);
 vec3 alb=vC.rgb*vC.rgb*uTint;float rough=vC.a,ao=vK.r,metal=vK.g,em=vK.b,sss=vK.a;float layer=vL.x;
 #ifdef CLOTH
 clothPaint(alb,rough,metal,em,sss,ao);
 #endif
 #ifdef SKIN
 if(uFx.w>0.){ // living light: two rows of photophores with a pulse that runs down the limb
  vec3 q=vB/vL.y;float t=clamp(-q.y/2.85,0.,1.);float rr=mix(.132,.020,pow(t,.8));float s=(fract(t*24.)-.5)*.119;float g=smoothstep(.022,.008,length(vec2(abs(q.x)-rr*.66,s)))*step(0.,q.z)*step(.03,t);float pu=.35+1.6*pow(.5+.5*sin(t*13.-uT*5.5),4.);em=max(em,g*pu*uFx.w);alb=mix(alb,vec3(.30,.75,1.),g);}
 #endif
 #ifdef REFL
 vec3 N=normalize(vR*n0);float cavd=1.;
 #else
 vec3 w=pow(abs(n0),vec3(5.));w/=w.x+w.y+w.z;vec3 dn;vec4 dt=tri(vB,w,layer,dn);float ds=uFx.y;
 #ifdef TERRAIN
 vec3 dn2;vec4 d2=tri(vB*.55,w,0.,dn2);float k=smoothstep(.35,.65,metal+(d2.b-dt.b)*.55);dt=mix(dt,d2,k);dn=mix(dn,dn2*1.2,k);metal=0.;
 #endif
 vec3 n1=normalize(n0+dn*ds);vec3 N=normalize(vR*n1);float cavd=dt.b;alb*=mix(1.,.42+1.16*cavd,.85);rough=clamp(rough+(dt.a-.5)*.42,.06,1.);ao*=mix(1.,smoothstep(-.1,.55,cavd),.5);
 #endif
 if(!gl_FrontFacing)N=-N;
 vec3 Ng=normalize(vR*n0);
 // dissolve: matter turns to rising water
 #ifndef REFL
 if(uDis.x>0.){float q=texture(uCau,vB.xy*.35+vB.z*.21).b*.55+texture(uCau,vB.zy*.9).a*.25+.2*fract(vP.y*.5);float e=q-uDis.x*1.25+.12;if(e<0.)discard;float g=1.-smoothstep(0.,.10,e);alb=mix(alb,vec3(.1),g);rough=mix(rough,.2,g);sss=max(sss,g);alb+=g*vec3(.12,.5,.55)*uDis.y;em=max(em,g*uDis.y);}
 #endif
 // wetness gathers on upward faces and near the waterline
 float up=smoothstep(.1,.95,N.y);float tide=1.-smoothstep(.05,1.1,vP.y);float wet=uWet*clamp(up*.45+tide*.8,0.,1.);
 alb*=mix(1.,.55,wet*(1.-metal));rough=mix(rough,rough*.38+.03,wet);
 #ifdef TERRAIN
 float pud=smoothstep(.05,-.015,vP.y);rough=mix(rough,.09,pud*.9);alb*=mix(1.,.6,pud);
 #endif
 vec3 dnx=dFdx(N),dny=dFdy(N);float kr=min(.5*(dot(dnx,dnx)+dot(dny,dny)),.16);float a=rough*rough;a=sqrt(clamp(a*a+kr,.0016,1.));
 vec3 f0=mix(vec3(.04),alb,metal),df=alb*(1.-metal);float nv=clamp(dot(N,V),.02,1.);
 if(layer==11.){float th=.9+.9*texture(uCau,vB.xy*.13).b+.5*texture(uCau,vB.zy*.31).a;vec3 ir=.5+.5*cos(TAU*(th*vec3(1.,1.22,1.48)*sqrt(1.-(1.-nv*nv)*.45)*1.4+vec3(0.,.33,.6)));f0=mix(f0,mix(vec3(.10),ir*.55,.8),.9);df*=mix(vec3(1.),.5+ir*.7,.5);}
 vec3 col=vec3(0);
 // sea light
 float nl=dot(N,uL);float wrap=sss*.45;float dif=clamp((nl+wrap)/((1.+wrap)*(1.+wrap)),0.,1.);
 #ifdef REFL
 float sh=1.;float ck=.8;
 #else
 float sh=(nl>-wrap)?shadowAt(vP,Ng,max(dot(Ng,uL),0.),gl_FragCoord.xy):0.;float ck=cookie(vP);
 #endif
 vec3 Lc=uLC*ck*sh;vec3 H=normalize(uL+V);float nh=clamp(dot(N,H),0.,1.),vh=clamp(dot(V,H),0.,1.);
 float cloth=(layer==5.||layer==13.)?1.:0.;
 col+=Lc*(df*dif/PI*3.1416*.32+max(nl,0.)*dggx(nh,a)*vsm(nv,max(nl,0.),a)*fsch(f0,vh)*.9);
 col+=Lc*sss*alb*pow(clamp(dot(V,-normalize(uL+N*.35)),0.,1.),3.)*.5;
 // local lights
 for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-vP;float d2=dot(l,l),r=uPL[i].w;if(d2>r*r)continue;float d=sqrt(d2);l/=d;float at=1./(d2+.09);float wn=clamp(1.-pow(d2/(r*r),2.),0.,1.);at*=wn*wn;float n2=dot(N,l);float dd=clamp((n2+wrap)/((1.+wrap)*(1.+wrap)),0.,1.);vec3 h=normalize(l+V);
  float gs=smoothstep(-.12,.2,dot(Ng,l));col+=uPC[i].rgb*at*(df*dd*.32+gs*max(n2,0.)*dggx(clamp(dot(N,h),0.,1.),max(a,.02))*vsm(nv,max(n2,0.),a)*fsch(f0,clamp(dot(V,h),0.,1.))+sss*alb*.35*pow(clamp(dot(V,-normalize(l+N*.4)),0.,1.),2.));}
 // ambient
 float vis=visAt(vP+Ng*.25);vec3 amb=mix(uAmbD,uAmbU,N.y*.5+.5)*(.18+.82*vis);float aoS=clamp(pow(nv+ao,exp2(-16.*rough-1.))-1.+ao,0.,1.);
 col+=df*amb*ao;vec3 R=reflect(-V,N);vec3 en=textureLod(uEnv,R,rough*5.2).rgb*(.12+.88*vis);
 vec4 c0=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(c0.x*c0.x,exp2(-9.28*nv))*c0.x+c0.y;vec2 ab=vec2(-1.04,1.04)*a4+c0.zw;col+=en*(f0*ab.x+ab.y)*aoS;
 col+=cloth*amb*alb*pow(1.-nv,3.)*2.2*ao;
 // coloured emissive (alb carries colour), character rim and hit flash
 col+=alb*em*uFx.x*uEmC;
 #ifndef REFL
 col+=uFx.z*pow(1.-nv,3.)*mix(vec3(.25,.75,.8),alb,.2)*(.3+.7*vis)*ao;
 col=mix(col,uFlash.rgb,uFlash.a*(.25+.75*pow(1.-nv,1.5)));
 #endif
 #if defined(TERRAIN)||defined(RINGS)
 for(int i=0;i<4;i++){if(uRing[i].w<=0.)continue;float q=length(vP.xz-uRing[i].xy)-uRing[i].z;col+=uRgC*uRing[i].w*(exp(-q*q*5.)+.25*exp(-abs(q)*1.2)*step(q,0.));}
 #endif
 #ifdef REFL
 float f=1.-exp(-pow(dist*uFogD*.55,1.2));col=mix(col,fogCol(-V),f);
 #endif
 o=vec4(min(max(col,0.),vec3(60.)),1.);}`;
// ─── simulated cloth: position, normal, tangent, uv come straight from the solver
const VS_CLOTH =
  GLSL_COMMON +
  `
layout(location=0) in vec3 c_p;layout(location=1) in vec3 c_n;layout(location=2) in vec3 c_t;layout(location=3) in vec2 c_u;uniform mat4 uVP;uniform float uLay;
#ifndef DEPTH
uniform vec4 uCl;out vec3 vP;out vec3 vB;out vec3 vN;out vec4 vC;out vec4 vK;flat out vec2 vL;out mat3 vR;out vec2 vU;
#endif
void main(){
#ifndef DEPTH
vec3 n=normalize(c_n),t=normalize(c_t-n*dot(c_t,n));vP=c_p;vR=mat3(t,cross(n,t),n);vN=vec3(0,0,1);vU=c_u;vB=vec3(c_u*uCl.xy*5.,0.);vC=vec4(.4,.1,.1,.9);vK=vec4(1,0,0,.2);vL=vec2(uLay,5.);
#endif
gl_Position=uVP*vec4(c_p,1.);}`;
// ─── sprites: every particle, flame and glow in one instanced draw, premultiplied
const VS_SPR = `layout(location=0) in vec4 s_p;layout(location=1) in vec4 s_c;layout(location=2) in vec4 s_v;layout(location=3) in vec4 s_k;uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uR;uniform vec3 uU;out vec2 vQ;out vec4 vC;flat out vec4 vK;out vec3 vW;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;vC=s_c;vK=s_k;vec3 r=uR,u=uU;float sx=s_p.w,sy=s_p.w;if(s_v.w>0.){vec3 f=normalize(uEye-s_p.xyz);vec3 d=s_v.xyz;float L=length(d);d/=max(L,1e-4);u=normalize(d-f*dot(d,f)+1e-5);r=cross(u,f);sy*=1.+s_v.w*L;}else{float a=s_k.y;r=uR*cos(a)+uU*sin(a);u=uU*cos(a)-uR*sin(a);}if(s_k.x==4.){u=vec3(0,1,0);r=normalize(cross(u,uEye-s_p.xyz));sy*=1.9;}
 if(s_k.x==5.){r=vec3(1,0,0);u=vec3(0,0,1);}
 vW=s_p.xyz+r*q.x*sx+u*q.y*sy;gl_Position=uVP*vec4(vW,1.);}`;
const FS_SPR =
  GLSL_COMMON +
  `in vec2 vQ;in vec4 vC;flat in vec4 vK;in vec3 vW;out vec4 o;uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){float ty=vK.x,sd=vK.w,life=vK.z;float r=length(vQ);float z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);float soft=clamp((sz-z)*(ty==2.||ty==3.?12.:3.),0.,1.);if(soft<=0.)discard;float a=0.;vec3 c=vC.rgb;float al=vC.a;
 if(ty==0.){a=pow(max(1.-r,0.),2.2);}
 else if(ty==1.){vec2 u=vQ*.28+vec2(sd*7.3,sd*3.1);float n=texture(uCau,u+uT*.012).b*.6+texture(uCau,u*2.3-uT*.02).a*.4;a=smoothstep(1.,.15,r+(.5-n)*.9)*n*1.3;}
 else if(ty==2.){a=pow(max(1.-abs(vQ.x),0.),3.)*pow(max(1.-abs(vQ.y),0.),1.2)*2.;}
 else if(ty==3.){float e=smoothstep(1.,.72,r);a=e*(.35+.65*smoothstep(.45,.95,r));c+=vC.rgb*2.5*smoothstep(.35,.0,length(vQ-vec2(-.3,.35)));}
 else if(ty==4.){vec2 q=vQ;q.y=q.y*.5+.5;float t=uT*2.6+sd*31.;float w=(texture(uCau,vec2(q.x*.10+sd,q.y*.18-t*.12)).b-.5)*q.y*1.5+sin(t*3.1+q.y*5.)*.06*q.y;q.x+=w;float wd=.40*pow(max(1.-q.y,0.),.62)*smoothstep(-.02,.20,q.y)+.02;float d=abs(q.x)/wd;a=smoothstep(1.,.15,d)*smoothstep(1.,.82,q.y);float core=smoothstep(.75,.0,d)*smoothstep(.75,.12,q.y);c=mix(c,vec3(1.)*dot(c,vec3(.45)),core*.75)*(1.+core*2.2);}
 else if(ty==5.){float q=r-life;a=(exp(-q*q*260.)+.35*exp(-abs(q)*9.)*step(q,0.))*step(r,1.);}
 else if(ty==6.){float an=atan(vQ.y,vQ.x);float ray=.5+.5*cos(an*6.+sd*20.)*.6+.4*cos(an*11.+sd*9.);a=pow(max(1.-r,0.),2.6)*(.5+1.6*ray*ray);}
 else if(ty==7.){float n=texture(uCau,vQ*.22+sd*5.).b;a=smoothstep(.85,.55,r+(.5-n)*.95);}
 else{float e=smoothstep(1.,.86,r)*smoothstep(.55,.95,r);a=e*.8+.9*smoothstep(.22,.05,length(vQ-vec2(-.38,.42)));}
 float dist=length(vW-uEye);float fg=exp(-pow(dist*uFogD*.45,1.2));a*=soft*smoothstep(.15,.7,dist);o=vec4(c*a*fg*(al>0.?al:1.),al*a*fg);}`;
// drifting motes and rain that falls upward: positions computed on the GPU, wrapped round the camera
const VS_AMB = `uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uR;uniform vec3 uU;uniform float uT;uniform float uKind;out vec2 vQ;out vec4 vC;flat out vec4 vK;out vec3 vW;float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){float i=float(gl_InstanceID);vec3 s=vec3(h(i+.13),h(i+7.7),h(i+3.9));vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;vec3 B=uKind<.5?vec3(22.,9.,22.):vec3(26.,16.,26.);vec3 v=uKind<.5?vec3(sin(uT*.21+s.x*40.)*.25,.10+.14*s.y,cos(uT*.17+s.z*40.)*.25)*uT*.6:vec3(0.,(3.2+3.5*s.x)*uT,0.);
 vec3 p=s*B*7.31+v;p=mod(p-uEye+B*.5,B)-B*.5+uEye;p.y=max(p.y,.02);float d=length(p-uEye);float f=smoothstep(B.x*.5,B.x*.28,length(p.xz-uEye.xz))*smoothstep(.4,1.6,d);
 if(uKind<.5){float tw=.4+.6*sin(uT*(1.+2.*s.y)+s.x*60.);float sz=mix(.006,.019,s.z*s.z)*(1.+d*.05);vW=p+(uR*q.x+uU*q.y)*sz;vC=vec4(mix(vec3(.25,.75,.72),vec3(.9,.75,.45),step(.9,s.y))*f*tw*.8,0.);vK=vec4(0.,0.,0.,s.x);}
 else{vec3 fw=normalize(uEye-p);vec3 u=vec3(0,1,0);vec3 r=normalize(cross(u,fw));vW=p+r*q.x*.0045*(1.+d*.06)+u*q.y*(.10+.16*s.z);vC=vec4(vec3(.42,.80,.82)*f*.34,0.);vK=vec4(2.,0.,0.,s.x);}
 gl_Position=uVP*vec4(vW,1.);}`;
// ─── blade trail
const VS_TRAIL = `layout(location=0) in vec4 t_p;layout(location=1) in vec2 t_u;uniform mat4 uVP;out vec3 vU;out vec3 vW;void main(){vU=vec3(t_u,t_p.w);vW=t_p.xyz;gl_Position=uVP*vec4(t_p.xyz,1.);}`;
const FS_TRAIL =
  GLSL_COMMON +
  `in vec3 vU;in vec3 vW;out vec4 o;uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;uniform vec3 uCol;uniform vec3 uCol2;uniform float uEd;float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){float z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);if(sz<z)discard;float age=vU.x,v=vU.y;float n=texture(uCau,vec2(v*.35,age*.55)+vU.z).b,n2=texture(uCau,vec2(v*1.3,age*.8)+vU.z).a;float e=smoothstep(0.,.10,v)*pow(v,1.6);float st=texture(uCau,vec2(v*1.9+vU.z*3.,vU.z*7.)).b,s2=texture(uCau,vec2(v*5.3,vU.z*5.+age*.05)).a;float a=e*pow(max(1.-age,0.),1.7)*(.10+.55*smoothstep(.30,.80,st)+.45*smoothstep(.45,.85,s2)+.35*n)*smoothstep(age*.9,age*.9+.25,n2+.25);float edge=smoothstep(uEd,.985,v)*(1.-smoothstep(.992,1.,v))*pow(max(1.-age,0.),1.1);vec3 c=mix(uCol2,uCol,pow(max(1.-age,0.),2.5))*a*.42+uCol*edge*1.9;o=vec4(c*clamp((sz-z)*8.,0.,1.),a*.05);}`;
// ─── effect surfaces: curtain, column, beam, dome. unit grid bent by parameters
const VS_FXM = `layout(location=0) in vec2 g;uniform mat4 uVP;uniform mat4 uM;uniform vec4 uS;uniform float uT;out vec2 vU;out vec3 vW;out vec3 vN;void main(){vec3 p,n;if(uS.x<.5){p=vec3((g.x-.5)*uS.y,g.y*uS.w,0.);float a=(g.x-.5)*uS.y;p.z+=sin(g.y*3.+uT*1.3+a)*.05;n=vec3(0,0,1);}else if(uS.x<2.5){float a=g.x*6.2831853,r=mix(uS.y,uS.z,g.y);p=vec3(sin(a)*r,g.y*uS.w,cos(a)*r);n=vec3(sin(a),0.,cos(a));}else{float a=g.x*6.2831853,b=(g.y-.0)*3.14159;p=vec3(sin(a)*sin(b),cos(b),cos(a)*sin(b))*uS.y;n=normalize(p);}vU=g;vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*n;gl_Position=uVP*w;}`;
const FS_FXM =
  GLSL_COMMON +
  `in vec2 vU;in vec3 vW;in vec3 vN;out vec4 o;uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;uniform vec3 uCol;uniform vec4 uS;uniform float uA;float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){float z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);if(sz<z)discard;float soft=clamp((sz-z)*2.5,0.,1.);vec3 V=normalize(uEye-vW);float fr=1.-abs(dot(normalize(vN),V));float a=0.;vec3 c=uCol;
 if(uS.x<.5){vec2 u=vec2(vU.x*uS.y*.22,vU.y*uS.w*.07);float n1=texture(uCau,vec2(u.x*1.6,u.y-uT*.16)).b,n2=texture(uCau,vec2(u.x*3.7+.3,u.y*2.-uT*.30)).a,s=texture(uCau,vec2(u.x*5.5,u.y*.5-uT*.22)).r;float edge=smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x);float big=texture(uCau,vec2(u.x*.55+.2,u.y*.35-uT*.07)).b,sheet=smoothstep(.34,.80,n1*.55+big*.55),thr=smoothstep(.55,.92,n2*.6+s*.5),near=smoothstep(2.,9.,length(vW-uEye));a=(.13+.55*sheet+mix(.16,.75,near)*thr+.35*pow(big,3.))*edge*smoothstep(1.,.55,vU.y)*(1.+2.2*exp(-vU.y*9.))*mix(.72,1.,near);c=mix(uCol,vec3(.75,1.,1.),thr*.55);}
 else if(uS.x<1.5){vec2 u=vec2(vU.x*2.,vU.y*.6);float n=texture(uCau,vec2(u.x,u.y+uT*.9)).b,n2=texture(uCau,vec2(u.x*2.,u.y*1.6+uT*1.5)).a;float n3=texture(uCau,vec2(vU.x*5.,vU.y*.35+uT*.55)).b;float ed=1.-smoothstep(.25,.95,fr);float core=pow(max(1.-fr,0.),3.);a=(core*(.16+.5*smoothstep(.42,.8,n3))+smoothstep(.50,.92,n*.62+n2*.55)*ed*.55)*smoothstep(.62,.06,vU.y+(n2-.5)*.22)*(1.+2.2*exp(-vU.y*26.));c=mix(uCol,vec3(dot(uCol,vec3(.5))),core*smoothstep(.55,.85,n3)*.6);}
 else if(uS.x<2.5){a=pow(1.-vU.y,1.6)*pow(max(1.-fr,0.),1.5)*(.65+.5*texture(uCau,vec2(vU.y*1.4-uT*.05,vU.x*2.)).b);}
 else{float n=texture(uCau,vN.xy*.5+vN.z*.3+uT*.03).b;a=pow(fr,3.6)*smoothstep(1.02,.86,fr)*(.35+1.1*n)*1.1+.012;}
 float dist=length(vW-uEye);float fg=exp(-pow(dist*uFogD*.5,1.2));o=vec4(c*a*uA*soft*fg,a*uA*soft*(uS.x<1.5?.28:0.)*fg);}`;
// ─── the veil: a jellyfish bell worn as a nun's habit
const FS_VEIL =
  GLSL_COMMON +
  `in vec3 vP;in vec3 vN;in vec2 vU;out vec4 o;uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;uniform vec3 uCol;uniform vec3 uCol2;uniform float uA;uniform float uPul;float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){float z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);if(sz<z)discard;float v=1.-vU.y;vec3 N=normalize(vN);vec3 V=normalize(uEye-vP);float fr=pow(1.-abs(dot(N,V)),1.8);float n=texture(uCau,vec2(vU.x*.9,v*.35)+uT*.008).b,n2=texture(uCau,vec2(vU.x*3.1,v*1.3)).a;
 float tear=v+.16*abs(sin(vU.x*47.))*.5+.22*(n-.5);if(tear>1.02)discard;
 float can=smoothstep(.075,.0,abs(fract(vU.x*14.+.12*sin(v*7.))-.5))*smoothstep(.02,.18,v)*smoothstep(1.,.6,v);float br=smoothstep(.05,.0,abs(fract(vU.x*28.+n2*.7+v*2.2)-.5))*smoothstep(.45,.9,v)*.6;
 float pul=pow(.5+.5*sin(v*9.-uT*3.2),6.);float dots=smoothstep(.17,.06,length(vec2(fract(vU.x*28.)-.5,(fract(v*22.)-.5)*.8)))*smoothstep(.30,.75,v)*step(.35,n2);
 float rim=smoothstep(.90,1.,tear);vec3 L=uCol*(.045+.55*fr+.10*n)+uCol*can*(.35+1.8*pul*uPul)+uCol*br*.35+uCol2*dots*(.5+2.5*pul*uPul)+uCol2*rim*.9;float back=pow(max(dot(-V,uL),0.),3.);L+=uLC*.05*back;
 float a=clamp(.16+.42*fr+.18*n+can*.2+rim*.3,0.,.85);float soft=clamp((sz-z)*6.,0.,1.);o=vec4(L*uA*soft,a*uA*soft);}`;
// ─── sky (drawn last at far plane)
const VS_SKY = `uniform mat4 uIVP;out vec3 vD;void main(){vec2 q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,1.,1.);vec4 a=uIVP*vec4(q,1.,1.);vec4 b=uIVP*vec4(q,-1.,1.);vD=a.xyz/a.w-b.xyz/b.w;}`;
const FS_SKY =
  GLSL_COMMON + `in vec3 vD;out vec4 o;uniform float uK;void main(){vec3 d=normalize(vD);vec3 c=sky(d,uEye);o=vec4(min(c*uK,vec3(60.)),1.);}`;
const FS_ENV =
  GLSL_COMMON +
  `in vec2 uv;out vec4 o;uniform mat3 uF;void main(){vec3 d=normalize(uF*vec3(uv*2.-1.,1.));vec3 c=d.y>0.?sky(d,vec3(0.,1.5,0.)):fogCol(vec3(d.x,0.,d.z))*mix(1.,.22,smoothstep(0.,-.45,d.y));o=vec4(min(c,vec3(24.)),1.);}`;
// ─── water plane at y=0
const VS_WATER = `uniform mat4 uVP;uniform vec4 uRect;out vec3 vP;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vP=vec3(mix(uRect.xy,uRect.zw,q),0.).xzy;gl_Position=uVP*vec4(vP,1.);}`;
const FS_WATER =
  GLSL_COMMON +
  GLSL_LIGHT +
  `in vec3 vP;out vec4 o;uniform sampler2D uRef;uniform sampler2D uHgt;uniform vec4 uHR;uniform sampler2D uRip;uniform vec4 uRR;uniform vec2 uRes;uniform vec4 uRing[4];uniform vec3 uRgC;uniform float uRefOn;
vec3 wv(vec2 p){vec2 a=(texture(uCau,p*.085+vec2(.013,.009)*uT).ba-.5),b=(texture(uCau,p.yx*.21-vec2(.017,.021)*uT).ab-.5);return vec3(a*.075+b*.055,0.);}
void main(){vec2 p=vP.xz;float hg=texture(uHgt,(p-uHR.xy)/uHR.zw).r;float dep=-hg;if(dep<-.012)discard;vec3 V=uEye-vP;float dist=length(V);V/=dist;
 vec2 n=wv(p).xy*(.35+.65*smoothstep(0.,.25,dep));vec2 ru=(p-uRR.xy)/uRR.z+.5;if(all(greaterThan(ru,vec2(.01)))&&all(lessThan(ru,vec2(.99)))){float e=1./float(textureSize(uRip,0).x);float hx=texture(uRip,ru+vec2(e,0.)).r-texture(uRip,ru-vec2(e,0.)).r,hy=texture(uRip,ru+vec2(0.,e)).r-texture(uRip,ru-vec2(0.,e)).r;n+=vec2(hx,hy)*1.5;}
 float glow=0.;for(int i=0;i<4;i++){if(uRing[i].w<=0.)continue;vec2 dd=p-uRing[i].xy;float l=length(dd),q=l-uRing[i].z;float g=exp(-q*q*5.);n+=dd/max(l,.01)*q*g*1.6*uRing[i].w;glow+=uRing[i].w*(g+.2*exp(-abs(q)*1.1)*step(q,0.));}
 float fl=1./(1.+dist*.035);n*=fl;vec3 N=normalize(vec3(-n.x,1.,-n.y));float nv=clamp(dot(N,V),.001,1.);float F=.022+.978*pow(1.-nv,5.);
 vec2 sc=gl_FragCoord.xy/uRes;vec3 rf=texture(uRef,vec2(sc.x,sc.y)+vec2(n.x,-abs(n.y))*vec2(.55,.8)).rgb;vec3 R=reflect(-V,N);if(uRefOn<.5)rf=textureLod(uEnv,vec3(R.x,abs(R.y),R.z),1.).rgb;
 float sh=shadowAt(vP,vec3(0,1,0),1.,gl_FragCoord.xy);float ck=cookie(vP);vec3 H=normalize(uL+V);float sp=dggx(clamp(dot(N,H),0.,1.),.035)*.25;vec3 sc3=uLC*sh*ck;
 float d=max(dep,0.);float trans=exp(-d*5.5);vec3 tint=mix(vec3(.012,.055,.058),uFogB*.35,.35);float vis=visAt(vP+vec3(0,.4,0));vec3 body=tint*(uAmbU*1.2*vis+sc3*.10);
 vec3 pl=vec3(0);for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-vP;float d2=dot(l,l),r=uPL[i].w;if(d2>r*r)continue;float dl=sqrt(d2);l/=dl;float wn=clamp(1.-pow(d2/(r*r),2.),0.,1.);vec3 h=normalize(l+V);pl+=uPC[i].rgb*wn*wn/(d2+.09)*(dggx(clamp(dot(N,h),0.,1.),.05)*.10*max(dot(N,l),0.)+tint*.35);}
 float al=1.-trans*(1.-F);float shore=smoothstep(-.012,.02,dep);vec3 c=rf*F+sc3*sp*F*3.+body*(1.-trans)+pl;c+=uRgC*glow*.75;float foam=smoothstep(.045,.0,abs(dep-.012))*texture(uCau,p*.5+vec2(.01)*uT).b;c+=foam*(uAmbU*.35*vis+sc3*.05);al=clamp(al+glow*.3+foam*.25,0.,1.);
 o=vec4(min(c,vec3(60.))*shore,al*shore);}`;
// ripple simulation: r height, g previous height
const FS_RIPPLE = `in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uOff;uniform vec4 uD[8];uniform int uN;uniform float uE;void main(){vec2 p=uv+uOff;vec2 c=texture(uS,p).rg;float s=texture(uS,p+vec2(uE,0)).r+texture(uS,p-vec2(uE,0)).r+texture(uS,p+vec2(0,uE)).r+texture(uS,p-vec2(0,uE)).r;float h=(s*.5-c.g)*.982;for(int i=0;i<uN;i++){vec2 d=(uv-uD[i].xy)/uD[i].z;h+=uD[i].w*exp(-dot(d,d)*3.);}vec2 e=smoothstep(vec2(0.),vec2(.06),uv)*smoothstep(vec2(1.),vec2(.94),uv);h*=e.x*e.y;o=vec4(clamp(h,-1.,1.),c.r,0,1);}`;
// ─── volumetric light, quarter res
const FS_VOL =
  GLSL_COMMON +
  `in vec2 uv;out vec4 o;uniform sampler2D uZ;uniform mat4 uIVP;uniform sampler2DShadow uShS;uniform mat4 uMS;uniform vec4 uPL[8];uniform vec4 uPC[8];uniform int uPN;uniform float uJ;uniform sampler3D uVis;uniform vec3 uVLo;uniform vec3 uVSz;uniform vec3 uAmbU;uniform float uGod;
void main(){float z=texture(uZ,uv).r;vec4 h=uIVP*vec4(uv*2.-1.,z*2.-1.,1.);vec3 p=h.xyz/h.w;vec3 d=p-uEye;float T=length(d);d/=T;bool skyp=z>=.99999;float TT=min(T,skyp?120.:T);
 float M=min(TT,46.);const int N=STEPS;float j=fract(ign(gl_FragCoord.xy)+uJ);vec3 acc=vec3(0);float tr=1.;float g=dot(d,uL);float ph=.32+1.15*pow(max(g,0.),5.)+.25*g*g;vec3 fc=fogCol(d);float pt=0.;
 for(int i=0;i<N;i++){float u=(float(i)+j)/float(N);float t=M*u*u*.55+M*u*.45;float dt=t-pt;pt=t;vec3 q=uEye+d*t;float den=uFogD*(.42+1.7*exp(-max(q.y,0.)*.42));den*=.45+1.1*texture(uCau,q.xz*.021+vec2(q.y*.013,-q.y*.02)+vec2(.004,.002)*uT).g;
  vec4 s=uMS*vec4(q,1.);vec3 sc=s.xyz*.5+.5;float sh=all(greaterThan(sc,vec3(.002)))&&all(lessThan(sc,vec3(.998)))?texture(uShS,vec3(sc.xy,sc.z-.0008)):1.;float vis=texture(uVis,clamp((q-uVLo)/uVSz,.01,.99)).r;
  float ex=exp(-den*dt);vec3 S=fc*(.25+.75*vis)*.72+uLC*sh*cookieSoft(q)*ph*uGod*.21;acc+=tr*(1.-ex)*S;tr*=ex;}
 float R=TT-M;if(R>0.){float ex=exp(-R*uFogD*.55);acc+=tr*(1.-ex)*fc;tr*=ex;}
 if(skyp){tr=mix(1.,tr,smoothstep(.10,-.02,d.y));acc*=mix(.75,1.,smoothstep(.25,0.,d.y));}
 for(int i=0;i<uPN&&i<6;i++){vec3 c=uPL[i].xyz-uEye;float b=dot(c,d);float hh=sqrt(max(dot(c,c)-b*b,.012));float I=(atan((TT-b)/hh)+atan(b/hh))/hh;acc+=uPC[i].rgb*I*uFogD*.10*uPC[i].w;}
 o=vec4(acc,tr);}`;
// ─── depth-aware blur of the light buffer, hides the march dither
const FS_VBLUR = `in vec2 uv;out vec4 o;uniform sampler2D uV;uniform sampler2D uZ;uniform vec2 uNF;float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){vec2 e=1./vec2(textureSize(uV,0));float z=lz(texture(uZ,uv).r);vec4 s=texture(uV,uv);float w=1.;for(int i=0;i<14;i++){float a=float(i)*2.39996,r=.9+sqrt(float(i)+.5)*.92;vec2 q=uv+vec2(cos(a),sin(a))*r*e;float zz=lz(texture(uZ,q).r);float k=exp(-abs(zz-z)/max(z,.5)*9.)*(1.-float(i)*.035);s+=texture(uV,q)*k;w+=k;}o=s/w;}`;
// ─── depth-aware upsample + composite
const FS_COMP = `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform sampler2D uV;uniform sampler2D uZ;uniform vec2 uNF;float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){vec2 r=vec2(textureSize(uV,0));vec2 q=uv*r-.5;vec2 b=floor(q),f=q-b;float z=lz(texture(uZ,uv).r);vec4 s=vec4(0);float w=0.;for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 c=(b+vec2(x,y)+.5)/r;float zz=lz(texture(uZ,c).r);float bw=(x==0?1.-f.x:f.x)*(y==0?1.-f.y:f.y)+.03;float k=bw/(.02+abs(zz-z)/max(z,.1)*6.);s+=texture(uV,c)*k;w+=k;}s/=w;o=vec4(texture(uC,uv).rgb*s.a+s.rgb,1.);}`;
// ─── bloom
const FS_DOWN = `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform float uFirst;vec3 s(vec2 p){return min(texture(uC,p).rgb,vec3(40.));}
void main(){vec2 e=1./vec2(textureSize(uC,0));vec3 a=s(uv+e*vec2(-1,-1)),b=s(uv+e*vec2(1,-1)),c=s(uv+e*vec2(-1,1)),d=s(uv+e*vec2(1,1)),m=s(uv);vec3 f=s(uv+e*vec2(-2,0)),g=s(uv+e*vec2(2,0)),h=s(uv+e*vec2(0,-2)),i=s(uv+e*vec2(0,2));vec3 r;
 if(uFirst>.5){a/=1.+max(a.r,max(a.g,a.b));b/=1.+max(b.r,max(b.g,b.b));c/=1.+max(c.r,max(c.g,c.b));d/=1.+max(d.r,max(d.g,d.b));r=(a+b+c+d)*.25;r/=max(1.-max(r.r,max(r.g,r.b)),.02);}else r=(a+b+c+d)*.125+m*.125+(f+g+h+i)*.09375;
 if(!(r.r>=0.&&r.g>=0.&&r.b>=0.))r=vec3(0);o=vec4(r,1.);}`;
const FS_UP = `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform float uK;void main(){vec2 e=1./vec2(textureSize(uC,0));vec3 r=texture(uC,uv).rgb*4.;r+=(texture(uC,uv+e*vec2(1,0)).rgb+texture(uC,uv-e*vec2(1,0)).rgb+texture(uC,uv+e*vec2(0,1)).rgb+texture(uC,uv-e*vec2(0,1)).rgb)*2.;r+=texture(uC,uv+e).rgb+texture(uC,uv-e).rgb+texture(uC,uv+e*vec2(1,-1)).rgb+texture(uC,uv+e*vec2(-1,1)).rgb;o=vec4(r/16.*uK,1.);}`;
// ─── grade + tonemap, then FXAA + sharpen to screen
const FS_GRADE = `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform sampler2D uB;uniform sampler2D uB2;uniform sampler2D uZ;uniform vec2 uNF;uniform float uExp;uniform vec4 uDof;uniform float uSat;uniform vec4 uFade;uniform float uHurt;uniform float uT;uniform float uAb;uniform vec3 uRad;uniform float uBK;
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 tm(vec3 x){ // AgX-like curve in a rotated space
 const mat3 A=mat3(.842479,.0423282,.0423757,.0784336,.878469,.0784336,.0792237,.0791661,.879143);const mat3 B=mat3(1.19688,-.0528968,-.0529716,-.0980209,1.1519,-.0980434,-.0990297,-.0989612,1.15107);
 x=A*x;x=clamp((log2(max(x,1e-6))+12.47393)/16.5,0.,1.);vec3 x2=x*x,x4=x2*x2;x=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;
 float l=dot(x,vec3(.2126,.7152,.0722));x=l+(x-l)*1.28;x=pow(max(x,0.),vec3(1.22));return clamp(B*x,0.,1.);}
void main(){vec2 c=uv-.5;float r2=dot(c,c);vec2 ab=c*r2*uAb;vec3 col=vec3(texture(uC,uv+ab).r,texture(uC,uv).g,texture(uC,uv-ab).b);
 if(uRad.z>0.){vec3 s=col;for(int i=1;i<6;i++)s+=texture(uC,uv+(uRad.xy-uv)*uRad.z*float(i)*.02).rgb;col=s/6.;}
 if(uDof.z>0.){float z=lz(texture(uZ,uv).r);float k=clamp((abs(z-uDof.x)-uDof.y)/max(uDof.y,.1)*.6,0.,1.)*uDof.z;vec3 b1=texture(uB,uv).rgb*.25;col=mix(col,b1,k);}
 vec3 bl=texture(uB2,uv).rgb;col=mix(col,bl*.21,uBK*2.2);col*=uExp;col=mix(col,col*vec3(1.25,.45,.42),uHurt*smoothstep(.05,.5,r2)*1.2);
 col*=1.-smoothstep(.12,.95,r2*1.6)*.62;col=tm(col);
 // split tone: cold ink in the shadows, bone in the lights
 float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,uSat);col+=(vec3(-.008,.006,.013)*(1.-l)*(1.-l)+vec3(.018,.008,-.014)*l*l);col=mix(col,col*col*(3.-2.*col),.55);
 float g=fract(sin(dot(floor(uv*vec2(1600.,900.)),vec2(12.9898,78.233))+uT*7.13)*43758.5453)-.5;col+=g*.022*(1.-l*.6);col=mix(col,uFade.rgb,uFade.a);o=vec4(clamp(col,0.,1.),dot(col,vec3(.299,.587,.114)));}`;
const FS_FXAA = `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform float uSh;void main(){vec2 e=1./vec2(textureSize(uC,0));vec4 m=texture(uC,uv);float a=texture(uC,uv+e*vec2(-1,-1)).a,b=texture(uC,uv+e*vec2(1,-1)).a,c=texture(uC,uv+e*vec2(-1,1)).a,d=texture(uC,uv+e*vec2(1,1)).a;float mn=min(m.a,min(min(a,b),min(c,d))),mx=max(m.a,max(max(a,b),max(c,d)));vec3 r=m.rgb;
 if(mx-mn>max(.035,mx*.11)){vec2 dir=vec2(-((a+b)-(c+d)),((a+c)-(b+d)));float re=max((a+b+c+d)*.03125,.0078);float rc=1./(min(abs(dir.x),abs(dir.y))+re);dir=clamp(dir*rc,-8.,8.)*e;vec3 A=.5*(texture(uC,uv+dir*(1./3.-.5)).rgb+texture(uC,uv+dir*(2./3.-.5)).rgb);vec3 B=A*.5+.25*(texture(uC,uv-dir*.5).rgb+texture(uC,uv+dir*.5).rgb);float lb=dot(B,vec3(.299,.587,.114));r=(lb<mn||lb>mx)?A:B;}
 else{vec3 s=texture(uC,uv+e*vec2(0,-1)).rgb+texture(uC,uv+e*vec2(0,1)).rgb+texture(uC,uv+e*vec2(1,0)).rgb+texture(uC,uv+e*vec2(-1,0)).rgb;r=clamp(r+(r*4.-s)*uSh,0.,1.);}o=vec4(r,1.);}`;
