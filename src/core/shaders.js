// ───────────────────────── shaders ─────────────────────────
const GLSL_COMMON = Shared.glsl + `
#define PI 3.14159265
#define TAU 6.2831853
#define SEA uSeaY
uniform sampler2D uCau; // the rest is in the shared block. uCur is the current: heading x z, strength, leaves overhead
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
// a shock running out over ground and water (r: where from, how far it has got, how strong): thin and bright at its front, and behind that the light it has gathered
// into threads
float shock(vec2 p,vec4 r){float q=length(p-r.xy)-r.z;if(q>.8||q<-5.)return 0.;q+=(textureLod(uCau,p*.11+r.yx*.37,1.).b-.5)*.34;float w=textureLod(uCau,p*.17+r.xy*.29,1.).r;
 return r.w*(1.15*exp(-q*q*24.)+(q<0.?exp(q*1.05)*(.05+1.5*w*w*w*smoothstep(0.,-.35,q)):0.));}
// the thing that swims above the sea: 0 inside its silhouette, 1 outside. xy pos, z heading, w scale (0 = none)
float levi(vec2 p,vec4 L,float b){if(L.w<=0.)return 1.;vec2 q=r2(L.z)*(p-L.xy)/L.w;if(abs(q.x)>42.||abs(q.y)>22.)return 1.;
 float ph=uT*.55;q.y+=sin(q.x*.11-ph)*(1.+max(q.x,0.)*.09)*1.3;float x=(q.x+26.)/52.;
 float w=x<0.?0.:7.4*pow(clamp(x,0.,1.),.42)*pow(clamp(1.-x,0.,1.),.85)*1.35+.55*(1.-smoothstep(.9,1.25,x));float d=abs(q.y)-w;if(x<0.)d=length(vec2(q.x+26.,q.y));
 vec2 f=vec2(q.x+9.,abs(q.y)-5.);f=r2(-.62+.16*sin(ph*1.3))*f;d=min(d,(length(f*vec2(.21,1.)-vec2(1.6,0.))-1.75));
 vec2 g=vec2(q.x-8.,abs(q.y)-2.6);g=r2(-.5)*g;d=min(d,length(g*vec2(.3,1.)-vec2(1.,0.))-1.);
 if(q.x>18.&&q.x<41.)for(int i=0;i<4;i++){float k=float(i)-1.5;float yy=q.y-k*.9-sin(q.x*.23-ph*1.6+k*1.9)*(q.x-18.)*.16-k*(q.x-20.)*.11;float t=clamp((q.x-20.)/21.,0.,1.);d=min(d,abs(yy)-.75*(1.-t)-.06);}
 return smoothstep(-b,b,d*L.w);}
vec2 seaP(vec3 p){return p.xz+uL.xz/uL.y*(SEA-p.y);}
// two sheets of light drift across each other, one turned so that they never fall into step: threads where either gathers it, sparks where both do
float twine(float a,float b){a*=a;b*=b;return .29*(a+b)+2.1*a*b;}
float web(vec2 s){return twine(texture(uCau,s*.050+vec2(.010,.006)*uT).r,texture(uCau,mat2(.0402,.0536,-.0536,.0402)*s-vec2(.008,.011)*uT).r);}
// a roof of leaves lets the light through in holes, and the holes wander
float roof(vec2 s){float n=texture(uCau,s*.021+uCur.xy*.03*sin(uT*.31)).b*.6+texture(uCau,s.yx*.053-uCur.yx*.022*sin(uT*.47)).a*.4;return mix(1.,smoothstep(.45,.66,n)*2.3,uCur.w);}
// and for whoever knows how coarse a look it wants: l is the mip of the wide holes, k of the small ones
float roof(vec2 s,float l,float k){float n=textureLod(uCau,s*.021+uCur.xy*.03*sin(uT*.31),l).b*.6+textureLod(uCau,s.yx*.053-uCur.yx*.022*sin(uT*.47),k).a*.4;return mix(1.,smoothstep(.45,.66,n)*2.3,uCur.w);}
// the light of the sea falls in wide pools that wander, with dark country between them: great masses of the one and the other, and not the same light everywhere
float pool(float b){return .08+1.84*smoothstep(.26,.74,b);}
float cookie(vec3 p){vec2 s=seaP(p);float big=pool(texture(uCau,s*.0075+vec2(.0021,-.0013)*uT).g);if(uCur.w>0.)big*=roof(s);return (.30+3.4*mix(.2,web(s),uNet))*big*levi(s,uLev,3.5)*levi(s,uLev2,3.5);}
// the same light for a shader that asks only where the sun reaches. It brings s=seaP(p) and l, the mip that texture() would choose for s itself (log2 of the steeper slope of s in texels), found where every pixel passes. Each tap is s scaled, so its mip is l plus the log2 of its scale
float cookieL(vec2 s,float l){float big=pool(textureLod(uCau,s*.0075+vec2(.0021,-.0013)*uT,l-7.0589).g);
 if(uCur.w>0.)big*=roof(s,l-5.5735,l-4.2379);
 float a=textureLod(uCau,s*.050+vec2(.010,.006)*uT,l-4.3219).r,b=textureLod(uCau,mat2(.0402,.0536,-.0536,.0402)*s-vec2(.008,.011)*uT,l-3.8997).r;
 return (.30+3.4*mix(.2,twine(a,b),uNet))*big*levi(s,uLev,3.5)*levi(s,uLev2,3.5);} // a fifth is what all threads together come to on the average
float cookieSoft(vec3 p){vec2 s=seaP(p);float a=textureLod(uCau,s*.030+vec2(.006,.004)*uT,2.5).r,b=textureLod(uCau,s.yx*.041-vec2(.005,.007)*uT,2.5).r;float c=a*b;c*=sqrt(c)*7.2;float big=pool(textureLod(uCau,s*.0075+vec2(.0021,-.0013)*uT,1.).g);if(uCur.w>0.)big*=roof(s,2.,3.);return (.10+2.6*c)*big*levi(s,uLev,5.)*levi(s,uLev2,5.);}
vec3 fogUp(vec3 d){float g=max(dot(d,uL),0.),g2=g*g,g8=g2*g2;g8*=g8;return mix(uFogA,uFogB,clamp(g2*g*.85+.18*smoothstep(-.1,.9,d.y),0.,1.))+uLC*(g8*g8*g8)*.035;}
// smoke that lies on the ground: it glows from the fires in it (uLow.rgb) and keeps out the light from above (uLow.a). From afar, a band along the horizon that thins upward
vec3 fogCol(vec3 d){float lo=exp(-8.*max(d.y,0.));return fogUp(d)*(1.-uLow.a*lo)+uLow.rgb*lo*.8;}
// Light from all round at a normal n, with a part v of the hanging sea in sight: from above (U) and a little more from where its light stands, from the ground below (D),
// and where walls keep the sea out the colour of the shade (uAmbS) instead of nothing
// What a thing is painted with, as this light shows it: nothing darker than coal nor whiter than bone, and by the light of the sea only a part k of its colour. The lantern
// (its first lamp) gives things their colours back
vec3 paint(vec3 c,vec3 p,float k){float l=dot(c,vec3(.25,.65,.10));vec3 q=uPL[0].xyz-p;float n=max(1.-dot(q,q)/(uPL[0].w*uPL[0].w+1e-3),0.);return mix(vec3(l),c,mix(k,1.,n*n))*((1.+.02/(l+.012))/(1.+1.7*l));}
vec3 allRound(vec3 U,vec3 D,vec3 n,float v){float s=dot(n.xz,uL.xz);return mix(uAmbS*(.82+.34*n.y+.2*s),mix(D,U,n.y*.5+.5)*(1.+.42*s),v);}
// underside of the hanging sea
vec3 sky(vec3 d,vec3 eye){vec3 fc=fogCol(normalize(vec3(d.x,max(d.y,.0),d.z)));if(d.y<.012)return fc;float t=(SEA-eye.y)/d.y;vec2 p=eye.xz+d.xz*t;
 vec2 n=(texture(uCau,p*.0105+vec2(.0035,.0021)*uT).ba-.5)*1.1+(texture(uCau,p.yx*.034-vec2(.006,.0045)*uT).ab-.5)*.62;float lod=clamp(log2(t*.02)-log2(max(d.y,.01))*smoothstep(.6,.15,d.y),0.,8.);n/=1.+lod*.55;
 vec3 N=normalize(vec3(n.x,-1.,n.y));float c=1.-clamp(dot(-d,N),0.,1.),c2=c*c;float fr=.02+.98*(c2*c2*c);
 vec3 r=refract(d,N,.7518);vec3 lw=normalize(vec3(uL.x*.75,uL.y,uL.z*.75));float s=max(dot(r,lw),0.);
 // whole powers of s by squaring: s3 s6 s8 s60 s900
 float s2=s*s,s3=s2*s,s4=s2*s2,s8=s4*s4,s16=s8*s8,s32=s16*s16,s128=s32*s32;s128*=s128;float s512=s128*s128;s512*=s512;
 float wb=twine(textureLod(uCau,p*.026+n*.05+vec2(.006,.004)*uT,lod).r,textureLod(uCau,mat2(.021,.028,-.028,.021)*p-vec2(.005,.007)*uT,lod).r);
 float lv=levi(p,uLev,1.2)*levi(p,uLev2,1.2);float lit=.035+.42*(s3*s3)+2.2*(s32*s16*s8*s4)+16.*(s512*(s128*s128)*s128*s4);
 vec3 deep=mix(uFogA*.55,uFogB*1.05,.35+.65*s3);vec3 col=deep*(.45+.8*texture(uCau,p*.006+vec2(.0012)*uT).g)+uLC*lit*(.10+wb*.95)*.36;
 col+=uLC*wb*.055*(1.+3.*s8);col*=mix(.055,1.,lv)*uSeaK;col=mix(col,uFogA*.9,fr*.75);
 float f=1.-exp(-pow(t*uFogD*.36,1.35));return mix(col,fc,f);}
`;
// becoming: a front spreads out from where the light came. 0 and below is silt, 1 and above is set for good
const GLSL_BORN = `
uniform vec4 uBorn;uniform vec4 uBorn2; // xz of the light, radius of the front, width of its band (0 = nothing is becoming) | most it may reach, gold, how much has scattered again, seed
float bec(vec3 P){vec2 u=P.xz*.043+P.y*.031+uBorn2.w;float n=textureLod(uCau,u,1.).b+.5*textureLod(uCau,P.zy*.13+P.x*.09,1.).a-.75;
 return min((uBorn.z-distance(P.xz,uBorn.xy)-max(P.y,0.)*.35-n*5.)/uBorn.w,uBorn2.x+n*.35)-uBorn2.z*(1.6+n);}
// where a grain waits before it goes home: slow veils that turn as they close
vec3 veil(vec3 P,vec3 h,float u){vec2 q=P.xz*.075+P.y*.047;vec4 a=textureLod(uCau,q+vec2(uT*.0045,uBorn2.w),1.),b=textureLod(uCau,q.yx*1.37+.37-vec2(0.,uT*.0038),1.);
 vec3 S=vec3(a.b-.5,(b.b-.5)*.75+.10,a.a-.5)*7.5+(h-.5)*1.1;float w=u*2.1+(b.a-.5)*4.;S.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*S.xz;return S;}
`;
// the windows that travel with the player, each with the one it is fading into
const GLSL_SEA = `
uniform sampler2DShadow uShS;uniform sampler2DShadow uShS2;uniform sampler3D uVis;uniform sampler3D uVis2;
bool inBox(vec3 s){return all(greaterThan(s.xy,vec2(.002)))&&all(lessThan(s,vec3(.998)));}
float seaSh1(vec3 p,float b){vec3 s=(uMS*vec4(p,1.)).xyz*.5+.5;float a=inBox(s)?texture(uShS,vec3(s.xy,s.z-b)):1.;if(uShK>0.){s=(uMS2*vec4(p,1.)).xyz*.5+.5;a=mix(a,inBox(s)?texture(uShS2,vec3(s.xy,s.z-b)):1.,uShK);}return a;}
float visAt(vec3 p){float a=texture(uVis,clamp((p-uVLo)/uVSz,.01,.99)).r;if(uVisK>0.)a=mix(a,texture(uVis2,clamp((p-uVLo2)/uVSz2,.01,.99)).r,uVisK);return a;}
`;
// Rotate one fixed disk per pixel. Emit literal offsets to avoid both
// dynamic array indexing and a trigonometric call for each shadow tap.
// moving: the map of the moving things is kept as a page cut out of the whole (ShadowGrid). The tap is worked out where it always
// was, then carried on to the page.
// between: only those of them
function shadowTaps(n, spiral, moving, between = [0, n]) {
  return Array.from({ length: n }, (_, i) => {
    if (i < between[0] || i >= between[1]) return '';
    const a = Math.fround(i * Math.fround(spiral ? 2.39996 : 1.5708)), r = spiral ? Math.sqrt((i + 0.5) / n) : 1.5;
    const v = 'vec2(' + (r * Math.cos(a)).toFixed(10) + ',' + (r * Math.sin(a)).toFixed(10) + ')';
    // four of them: two far out on either side of the middle, and two nearer to it across. If the first two agree the others would say the same, and are not asked
    const four = i < 2 ? [0.9, 0] : [0, 0.52], q = i & 1 ? -1 : 1;
    if (n === 4 && spiral) return 'r+=texture(tex,vec3(' + (moving ? '(s.xy+' : 's.xy+') + `vec2(${(four[0] * q).toFixed(2)},${(four[1] * q).toFixed(2)})` + (moving ? '*spin-uPage.xy)*uPage.z' : '*spin') + ',s.z));';
    return 'r+=texture(tex,vec3(' + (moving ? '(s.xy+' + v + '*spin-uPage.xy)*uPage.z' : 's.xy+' + v + '*spin') + ',s.z));';
  }).join('\n');
}
const GLSL_LIGHT = `
#ifdef GLOW
// every small flame round the player, gathered into one coarse box of coloured light (R.stepGlow)
uniform sampler3D uGlow;uniform vec3 uGLo;uniform vec3 uGSz;
vec3 glowAt(vec3 p){vec3 u=(p-uGLo)/uGSz;if(any(lessThan(u,vec3(0.)))||any(greaterThan(u,vec3(1.))))return vec3(0.);vec3 g=texture(uGlow,u).rgb;return g*g*4.;}
#endif
uniform samplerCube uEnv;uniform sampler2DShadow uShD;uniform float uFrm;
float dggx(float nh,float a){float a2=a*a,d=(nh*a2-nh)*nh+1.;return a2/(PI*d*d+1e-7);}
float vsm(float nv,float nl,float a){return .5/(nl*(nv*(1.-a)+a)+nv*(nl*(1.-a)+a)+1e-4);}
vec3 fsch(vec3 f0,float u){float f=clamp(1.-u,0.,1.),f2=f*f;f*=f2*f2;return f+f0*(1.-f);}
#ifdef BALLS
// the lantern has no shadow map; the bodies near it are a few balls, and a ball between here and the flame is easy to see.
// uBall: the way from the flame to each ball, and the square of its length. uBallR: .72 of its radius less two centimetres, .28 of it and four more (R.bodies)
// d: which way the flame lies, T: how far. u: how far from the flame the ball stands on that line, t: how far from here. The nearer the flame, the softer its shade
float ballSh(vec3 d,float T){float s=1.;for(int i=0;i<uBn;i++){vec4 b=uBall[i];float u=-dot(b.xyz,d),t=T-u;if(t<=.0||u<=.0)continue;
 float g=max(u,.12),q=clamp(((sqrt(max(b.w-u*u,0.))-uBallR[i].x)*g+.16*t)/(uBallR[i].y*g+.32*t),0.,1.);s=min(s,.1+.9*q*q*(3.-2.*q));}return s;}
#endif
float shadowDisk(sampler2DShadow tex,vec3 s,mat2 spin){
 float r=0.;
 #ifdef HQ
 ${shadowTaps(8,true)}
 return r*.125;
 #else
 ${shadowTaps(4,true,false,[0,2])}
 if(r<.004||r>1.996)return r*.5;
 ${shadowTaps(4,true,false,[2,4])}
 return r*.25;
 #endif
}
float shadowFade(sampler2DShadow tex,vec3 s,mat2 spin){
 float r=0.;
 ${shadowTaps(4,false)}
 return r*.25;
}
// the moving things' map: uCast has a bit for each cell of 32 by 32 that anything is drawn into or beside (row y is word y); a point
// in any other cell is lit, as the empty map would have answered. uPage: where the page that is kept begins, and how many times
// it goes into the whole
float movingDisk(sampler2DShadow tex,vec3 s,mat2 spin){
 float r=0.;
 #ifdef HQ
 ${shadowTaps(8,true,true)}
 return r*.125;
 #else
 ${shadowTaps(4,true,true,[0,2])}
 if(r<.004||r>1.996)return r*.5;
 ${shadowTaps(4,true,true,[2,4])}
 return r*.25;
 #endif
}
bool mayCast(vec2 uv){ivec2 t=clamp(ivec2(uv*32.),ivec2(0),ivec2(31));return (uCast[t.y>>2][t.y&3]&(1u<<uint(t.x)))!=0u;}
float shadowAt(vec3 p,vec3 n,float nl,vec2 fc){
 vec3 q=p+n*(.035+.05*(1.-nl)),s=(uMS*vec4(q,1.)).xyz*.5+.5;
 mat2 spin=r2((ign(fc)+uFrm)*TAU);float sh=1.;
 if(inBox(s))sh=shadowDisk(uShS,vec3(s.xy,s.z-.0008),spin*(2.2*uShT.x));
 if(uShK>0.){
  s=(uMS2*vec4(q,1.)).xyz*.5+.5;
  float s2=inBox(s)?shadowFade(uShS2,vec3(s.xy,s.z-.0008),spin*uShT.x):1.;
  sh=mix(sh,s2,uShK);
 }
 s=(uMD*vec4(p+n*.018,1.)).xyz*.5+.5;
 if(sh>0.&&all(greaterThan(s.xy,vec2(.003)))&&all(lessThan(s,vec3(.997)))&&mayCast(s.xy))
  sh*=movingDisk(uShD,vec3(s.xy,s.z-.0012),spin*(1.9*uShT.y));
 return sh;}
`;
// ─── uber vertex shader: SKIN | INST | plain, REFL / DEPTH variants
// The fourth number of the drawn picture says how a point has moved since the last one: 1 it stands in the world, n/32 with body n as a whole, nothing 0, and from TRACK on
// with bone (it - TRACK) of the table that R.track lays out, two hundred to a body
const TRACK = 64;
const VS_MAIN =
  GLSL_COMMON +
  GLSL_BORN +
  `
in vec4 a_pos;in vec2 a_nrm;in vec4 a_col;in vec4 a_mat;
#ifdef SKIN
in uvec4 a_bi;in vec4 a_bw;uniform sampler2D uBones;uniform int uRow;uniform int uOff;
#endif
#ifdef INST
in vec4 i_a;in vec4 i_b;in vec4 i_c;in vec4 i_d;
#else
uniform mat4 uM;
#endif
uniform mat4 uVP;uniform vec3 uLo;uniform float uExt;uniform float uFar;${GORE.vd}
#ifdef PIC
layout(location=12) in vec2 a_uv;out vec2 vPc;
#endif
#if defined(PLAIN)&&!defined(DEPTH)
layout(location=14) in vec4 a_q; // the frame of a board in a mesh of many (gen/works.js); nothing for all others
#endif
#ifdef BORN
out float vQ;
#endif
#ifndef DEPTH
// What goes from here to the pixels is kept small: a phone writes it to memory for every vertex of the picture and reads it back for every tile. The material's numbers
// are looked up by the pixel (SLIM in FS_MAIN), a turned thing sends four numbers for its turn instead of nine, and what stands still in the world none at all
out vec3 vP;out vec3 vN;out vec4 vC;out vec4 vK;flat out float vLs;
#ifndef TERRAIN
out vec3 vB;
#endif
#ifdef INST
flat out vec4 vQt;
// a turn as a quaternion, from the largest of its four numbers, which is never near nought
vec4 quat(mat3 m){float t=m[0][0]+m[1][1]+m[2][2];
 if(t>0.){float s=sqrt(t+1.)*2.;return vec4(m[1][2]-m[2][1],m[2][0]-m[0][2],m[0][1]-m[1][0],.25*s*s)/s;}
 if(m[0][0]>m[1][1]&&m[0][0]>m[2][2]){float s=sqrt(1.+m[0][0]-m[1][1]-m[2][2])*2.;return vec4(.25*s*s,m[0][1]+m[1][0],m[2][0]+m[0][2],m[1][2]-m[2][1])/s;}
 if(m[1][1]>m[2][2]){float s=sqrt(1.+m[1][1]-m[0][0]-m[2][2])*2.;return vec4(m[0][1]+m[1][0],.25*s*s,m[1][2]+m[2][1],m[2][0]-m[0][2])/s;}
 float s=sqrt(1.+m[2][2]-m[0][0]-m[1][1])*2.;return vec4(m[2][0]+m[0][2],m[1][2]+m[2][1],.25*s*s,m[0][1]-m[1][0])/s;}
#elif defined(SKIN)
out mat3 vR;
#ifndef REFL
flat out float vBo; // the bone it hangs on most, for whoever asks how it has moved (R.track)
#endif
#endif
#endif
// how far the water carries a stalk that stands at w, at a height of y metres: whatever is tied to it asks the same question
vec2 current(vec2 w,float y){float a=dot(w,uCur.xy)*.11-uT*.62,b=a*.37+w.x*.05;return (uCur.xy*(.55*sin(a)+.45*sin(b)+.35)+vec2(-uCur.y,uCur.x)*.5*sin(a*.73+w.y*.09))*1.15*(1.-exp(-y*y*.0035))*uCur.z;}
vec3 od(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.xy+=mix(vec2(t),vec2(-t),greaterThanEqual(n.xy,vec2(0.)));return normalize(n);}
void main(){vec3 b=uLo+a_pos.xyz*(uExt/65535.);vec3 n=od(a_nrm);mat3 R;vec3 p;${GORE.v}
#ifdef SKIN
 vec4 A=vec4(0),B=vec4(0),C=vec4(0);for(int i=0;i<4;i++){float w=a_bw[i];if(w<=0.)continue;int x=(int(a_bi[i])+uOff)*3;A+=w*texelFetch(uBones,ivec2(x,uRow),0);B+=w*texelFetch(uBones,ivec2(x+1,uRow),0);C+=w*texelFetch(uBones,ivec2(x+2,uRow),0);}
 vec4 q=vec4(b,1.);p=vec3(dot(A,q),dot(B,q),dot(C,q));R=transpose(mat3(A.xyz,B.xyz,C.xyz));
 #if !defined(DEPTH)&&!defined(REFL)
 {int j=a_bw.y>a_bw.x?1:0;if(a_bw.z>a_bw[j])j=2;if(a_bw.w>a_bw[j])j=3;vBo=float(int(a_bi[j])+uOff);}
 #endif
#elif defined(INST)
 #ifdef SWAY
 // What is stiff may have a part that goes round its hub like the vanes of a mill (soft .5), or one that nods over it (soft .4). i_d.x: below -1000 by ten times the height of the hub
 if(i_d.x<-999.&&a_mat.w>.36&&a_mat.w<.54){float hub=(-i_d.x-1000.)*.1,t=uT*uCur.z;
  if(a_mat.w>.46){mat2 m=r2(t*.55+i_d.y*TAU);b.xy=m*(b.xy-vec2(0.,hub))+vec2(0.,hub);n.xy=m*n.xy;}
  else{mat2 m=r2(min(.26,1.4/max(hub,1.))*sin(t*.8+i_d.y*TAU));b.yz=m*(b.yz-vec2(hub,0.))+vec2(hub,0.);n.yz=m*n.yz;}}
 float wake=step(1.5,i_d.w); // it keeps its light back until somebody comes near
 {float a=(i_d.w-2.*wake)*sin(uT*.23+i_d.y*TAU);mat2 t=mat2(cos(a),-sin(a),sin(a),cos(a));b.xz=t*b.xz;n.xz=t*n.xz;}
 #endif
 vec4 q=vec4(b,1.);p=vec3(dot(i_a,q),dot(i_b,q),dot(i_c,q));R=transpose(mat3(i_a.xyz,i_b.xyz,i_c.xyz));float sc=length(R[0]);R/=sc;
 #ifndef DEPTH
 if(uFar>0.){vec3 g=vec3(i_a.w,i_b.w,i_c.w);p=g+(p-g)*smoothstep(uFar,uFar*.8,distance(g.xz,uEye.xz));} // small things shrink away before they are left out
 #endif
 #ifdef SWAY
 vec3 w0=vec3(i_a.w,i_b.w,i_c.w);float up=p.y-w0.y,h=max(-up,0.);
 p.xz+=current(w0.xz,max(i_d.x+up,0.)); // ride the stalk
 p.xz+=(uCur.xy*sin(uT*.62+i_d.y*6.-h*.5)+vec2(-uCur.y,uCur.x)*.5*sin(uT*.45-h*.7+i_d.y*9.))*i_d.z*uCur.z*min(h*h*.02,.9); // free ends trail
 if(a_mat.w>.6){float f=a_mat.y*1.35,g=dot(p.xz,uCur.xy);p+=f*uCur.z*vec3(uCur.x,.34+.15*sin(uT*1.6-f*3.2-g*.8+p.y*1.7),uCur.y)*(1.+.32*sin(uT*.8-g*.34+p.y*.3));} // a leaf streams, and a ripple runs down it. a_mat.y: how much of it is free (nothing soft is metal)
 p+=max(a_mat.w-.4,0.)*.11*uCur.z*vec3(sin(uT*1.9+dot(p,vec3(2.3,1.1,1.7))),.7*sin(uT*1.5+dot(p,vec3(1.3,2.1,-1.9))),cos(uT*1.7+dot(p,vec3(-1.7,.9,2.1)))); // leaves flutter
 #endif
#else
 p=(uM*vec4(b,1.)).xyz;
 #if defined(PLAIN)&&!defined(DEPTH)
 if(a_q.w<.999){vec4 q=normalize(a_q);vec3 a=q.xyz*2.;mat3 Q=mat3(1.-a.y*q.y-a.z*q.z,a.x*q.y+a.z*q.w,a.x*q.z-a.y*q.w,a.x*q.y-a.z*q.w,1.-a.x*q.x-a.z*q.z,a.y*q.z+a.x*q.w,a.x*q.z+a.y*q.w,a.y*q.z-a.x*q.w,1.-a.x*q.x-a.y*q.y);b=b*Q;n=n*Q;R=R*Q;}
 #endif
#endif
#ifdef BORN
 vQ=2.;
 #ifdef TERRAIN
 vQ=2.-a_mat.z*2.35;
 #endif
 if(uBorn.w>0.){vQ=min(vQ,bec(p));}
 if(vQ<1.){float u=1.-smoothstep(.0,.85,vQ);vec3 f=veil(p,vec3(.5),u);p+=(f*.16+vec3(0.,-.30,0.))*u*u;}
#endif
#if defined(REFL)&&!defined(SKIN)
 if(uBorn.w>0.)p.y=mix(-1.,p.y,smoothstep(.15,.95,bec(p))); // in the water a thing that becomes simply rises
#endif
#ifdef PIC
 vPc=a_uv;
#endif
#ifndef DEPTH
 vP=p;vN=n;vC=a_col;vK=a_mat;
 #ifdef INST
 vQt=quat(R);
 #elif defined(SKIN)
 vR=R;
 #endif
 #ifdef SWAY
 if(a_mat.w>.6)vK.y=0.;
 vK.z*=mix(.5,1.25,.5-.5*cos(uT*.8976-dot(w0.xz,uCur.xy)*.05-p.y*.045)); // everything that glows on a stalk breathes together
 if(wake>0.){float e=distance(p.xz,uPL[0].xz)+p.y*.35;vK.z*=.30+3.*smoothstep(25.,3.,e)*(.7+.3*sin(e*.62-uT*2.3));} // rings of light run out from whoever carries the lantern
 #endif
 vLs=a_pos.w;
 #ifndef TERRAIN
 float la=floor(a_pos.w/256.),s=(a_pos.w-la*256.)/16.;vB=b*s;
 #endif
 #ifdef INST
 vB=vB*sc+i_d.yzx*3.;
 #endif
#endif
 gl_Position=uVP*vec4(p,1.);}`;
const FS_DEPTH = `void main(){}`;
const FS_MAIN =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `
vec3 sw(vec3 v,float a){return a<.5?v:a<1.5?v.yxz:v.xzy;}
#if !defined(TISSUE)&&(defined(SKIN)||defined(INST)||defined(PLAIN)||defined(TERRAIN)) // what lies in a wound has numbers of its own (core/tissue_glsl.js)
#define SLIM
#endif
in vec3 vP;in vec3 vN;in vec4 vC;in vec4 vK;
#ifdef SLIM
// vL: layer, metres to a tile, which way it is laid. vF: coat, fuzz, light through it, kind. vG: colour of its hollows. vR: from the model's axes to the world's
flat in float vLs;vec3 vL;vec4 vF;vec3 vG;layout(std140) uniform Layers{vec4 uMK[48];vec4 uMT[48];};
#ifdef TERRAIN
vec3 vB;
#else
in vec3 vB;
#endif
#ifdef SKIN
in mat3 vR;
#ifndef REFL
flat in float vBo;
#endif
#else
mat3 vR;
#endif
#ifdef INST
flat in vec4 vQt;
#elif !defined(SKIN)
uniform mat4 uM;
#endif
void slim(){float la=floor(vLs/256.),s=(vLs-la*256.)/16.,ax=floor(la/64.);la-=ax*64.;vL=vec3(la,s,ax);vF=uMK[int(la)];vG=uMT[int(la)].xyz;
 #ifdef INST
 vec4 q=vQt;vec3 a=q.xyz*2.,b=q.xyz*a,c=q.xxy*a.yzz,d=q.w*a;vR=mat3(1.-b.y-b.z,c.x+d.z,c.y-d.y,c.x-d.z,1.-b.x-b.z,c.z+d.x,c.y+d.y,c.z-d.x,1.-b.x-b.y);
 #elif defined(TERRAIN)
 vR=mat3(1.);vB=vP*s;
 #elif defined(PLAIN)
 vR=mat3(uM);vR/=length(vR[0]);
 #endif
}
#else
in vec3 vB;flat in vec3 vL;flat in vec4 vF;flat in vec3 vG;in mat3 vR;
#endif
#ifdef CLOTH
in vec2 vU;uniform vec4 uCl;
#endif
#ifdef ART
uniform sampler2D uArt;uniform sampler2D uArt2;
#endif
uniform float uNear; // whoever is at him just now stands out a little: more of the edge light, and of the lantern (act.near)
#ifdef SKIN
#define AT_HIM(k) (1.+k*uNear)
#else
#define AT_HIM(k) 1.
#endif
uniform sampler2DArray uDet;uniform float uMip;uniform vec4 uFx;uniform vec3 uEmC;uniform vec4 uFlash[2];uniform vec4 uDis;uniform vec3 uTint;uniform vec4 uRing[4];uniform vec3 uRgC;uniform float uWet;uniform float uRock;uniform vec4 uCoat;uniform vec4 uHues[4];uniform vec4 uWay[2];uniform float uOwn;uniform sampler2D uRef;uniform vec2 uRes;uniform vec3 uRimD[2];uniform vec3 uRimC[2];
out vec4 o;${GORE.fd}${GORE.gd}
#ifdef PIC
in vec2 vPc;uniform sampler2DArray uPic;uniform float uPicOn;
#endif
uniform vec4 uFront;uniform vec3 uBnC;
// the phone test (sys/probe.js) leaves out one part of the work at a time to see what it costs. In the game PART is always true and gone when the shader is built
#ifdef PROBE
uniform int uCut;
#define PART(n) ((uCut&n)==0)
#else
#define PART(n) true
#endif
#ifdef BORN
in float vQ;uniform vec4 uBorn;uniform vec4 uBorn2;uniform vec2 uBorn3;uniform vec3 uSilt;
// the chart draws itself on new ground: a line for every depth, a heavier one for every fifth
float isoline(float v,float px){float w=fwidth(v)*px;return (1.-smoothstep(w*.4,w,abs(fract(v+.5)-.5)))*smoothstep(.45,.12,w);}
#endif
#ifdef CLOTH
// oxblood wool: whole at the shoulders, worn to strips and threads at the hem, salted by the tide from below, stitched with a sounding-line scale
float h1(float x){return fract(sin(x*127.1+uCl.z*311.7)*43758.5453);}
void clothPaint(inout vec3 alb,inout float rough,inout float metal,inout float em,inout float sss,inout float ao){vec2 u=vec2(vU.x,1.-vU.y);vec2 q=u*uCl.xy;
 float n=texture(uCau,q*.30+uCl.z).b,n2=texture(uCau,q*.95+uCl.z).a,n3=texture(uCau,q*vec2(2.1,.5)+uCl.z).b;
 float edge=min(u.x,1.-u.x)*uCl.x,hem=(1.-u.y)*uCl.y;
 // rips climb from the hem and narrow as they go; between them hang strips of unequal length ending in points and threads. every cut depends on x alone, so no scrap is ever left floating
 float N=max(floor(uCl.x*7.5),2.),wx=q.x+.012*sin(q.y*9.+uCl.z*40.)+.004*sin(q.y*31.),sx=wx/uCl.x*N+.45*sin(wx*11.+uCl.z*9.),k=floor(sx),f=sx-k;
 float th=texture(uCau,vec2(wx*3.7,.13+uCl.z+q.y*.03)).a,wv=texture(uCau,vec2(wx*.55,.71+uCl.z)).b;
 float ln=.012+.23*pow(h1(k+3.),1.5)*min(uCl.y,1.)+(.03+.10*h1(k+9.))*abs(f-(.25+.5*h1(k+21.)))*2.+.16*max(wv-.45,0.)+(th-.5)*.11;
 float rk=floor(sx+.5),rl=(.06+.50*pow(h1(rk),1.6))*min(uCl.y,1.),rip=9.;if(rk>.5&&rk<N-.5&&hem<rl)rip=abs(sx+.5-rk-.5)/N*uCl.x-(.004+.020*h1(rk+5.))*pow(1.-hem/rl,.6)+(th-.55)*.012;
 float tear=min(hem-ln,rip*2.);if(tear<0.||edge<.012*n2+.02*max(n3-.5,0.)*smoothstep(1.,.2,hem))discard;
 float hole=n2*.55+n*.5+.13*smoothstep(.3,.7,u.y)-.735-.2*smoothstep(.30,.12,tear)-.3*smoothstep(.16,.09,edge);if(hole>.01&&u.y>.3)discard;
 float worn=max(smoothstep(.045,.0,tear),smoothstep(-.05,.01,hole)*step(.3,u.y));
 vec3 ox=mix(vec3(.085,.014,.012),vec3(.20,.040,.028),n)*mix(.8,1.25,n3);float sl=hem+n*.20-.09;float b=smoothstep(.50,.03,sl);
 float tl=smoothstep(.022,.0,abs(sl-.40))*.55+smoothstep(.014,.0,abs(sl-.27))*.8+smoothstep(.012,.0,abs(sl-.17)); // where the water stood and dried
 alb=mix(ox,vec3(.23,.205,.165),clamp(b*b*.62+tl*.42*(.25+n2),0.,.8));alb*=mix(1.,.62,smoothstep(.16,.0,hem));
 alb=mix(alb,vec3(.150,.060,.042)*(.35+1.1*th),worn*.8);alb*=mix(.6,1.,smoothstep(0.,.03,edge));
 float bd=abs(edge-.055);float line=smoothstep(.0055,.0025,bd)+smoothstep(.004,.0015,abs(edge-.075));float tk=step(abs(fract(q.y*14.)-.5),.10)*step(edge,.072)*step(.055,edge);float big=step(abs(fract(q.y*2.8)-.5),.03)*step(edge,.115)*step(.055,edge);
 float st=clamp(line+tk+big,0.,1.)*smoothstep(.25,.6,n2+.2)*(1.-.8*worn);alb=mix(alb,vec3(.42,.30,.13),st*.85);metal=st*.7;rough=mix(.93,.45,st);sss=.18;em=0.;ao*=mix(.55,1.,smoothstep(0.,.35,u.y));}
#endif
// the slopes are left to texture(): handed over by name they cost several plain looks, on phones too. p is known where every pixel passes, and where a side
// begins to count it counts for next to nothing, so a chip that guesses the slopes along that line does not show
vec4 tri(vec3 p,vec3 w,float l,out vec3 dn){vec4 r=vec4(0);dn=vec3(0);
 if(w.x>.04){vec4 a=texture(uDet,vec3(p.zy,l),uMip);vec2 t=a.xy*2.-1.;dn+=vec3(0.,t.y,t.x)*w.x;r+=a*w.x;}
 if(w.y>.04){vec4 a=texture(uDet,vec3(p.xz,l),uMip);vec2 t=a.xy*2.-1.;dn+=vec3(t.x,0.,t.y)*w.y;r+=a*w.y;}
 if(w.z>.04){vec4 a=texture(uDet,vec3(p.xy,l),uMip);vec2 t=a.xy*2.-1.;dn+=vec3(t.x,t.y,0.)*w.z;r+=a*w.z;}return r;}
void main(){
  if(!PART(64)){o=vec4(.02,.05,.06,uOwn);return;}
 #ifdef SLIM
 slim();
 #endif
 vec3 V=uEye-vP;float dist=length(V);V/=dist;vec3 n0=normalize(vN);
 vec3 alb=vC.rgb*vC.rgb*uTint;float rough=vC.a,ao=vK.r,metal=vK.g,em=vK.b;float layer=vL.x;vec3 nm=n0;
 #ifdef STONE
 const float sss=0.,coat=0.,held=0.; // nothing in the whole mesh is flesh, or wet (Mesh.stone)
 #else
 float sss=vK.a;
 #ifdef TERRAIN
 float held=sss;sss=0.; // where two landscapes meet neither lets its coat lie
 #endif
 #endif
 #ifdef PIC
 // the picture of its surface (core/picture.js): relief beside the smooth normal, colour, roughness, metal
 if(uPicOn>0.){vec4 a=texture(uPic,vec3(vPc,0.),uMip),b=texture(uPic,vec3(vPc,1.),uMip);nm=normalize(n0+(a.xyz*255.-128.)/127.);rough=a.w;alb=b.rgb*b.rgb*uTint;metal=b.w;}
 #endif
 #ifdef CLOTH
 // shade lies in its folds, whichever side of it is seen, and what stands out is worn
 float deep=gl_FrontFacing?vK.r:-vK.r;ao=1.-.72*smoothstep(-.1,.9,deep);
 #endif
 #ifdef ART
 // a cloth that brings its own picture: art = colour and coverage, art2 = rough, metal, glow, height
 vec4 a1=texture(uArt,vU),a2=texture(uArt2,vU);if(a1.a<.5)discard;alb=a1.rgb*a1.rgb*uTint;rough=max(a2.r,.06);metal=a2.g;em=a2.b;sss=.18;
 #ifdef HQ
 const float step_=1.2;
 #else
 const float step_=.6; // half as wide there (HeroArt.thinner), and the same threads
 #endif
 {vec2 e=step_/vec2(textureSize(uArt2,0));nm=n0=normalize(vec3((texture(uArt2,vU-vec2(e.x,0.)).a-texture(uArt2,vU+vec2(e.x,0.)).a)*1.6,(texture(uArt2,vU-vec2(0.,e.y)).a-texture(uArt2,vU+vec2(0.,e.y)).a)*1.6,1.));}
 #elif defined(CLOTH)
 clothPaint(alb,rough,metal,em,sss,ao);
 #endif
 #ifdef CLOTH
 alb*=1.2-.75*smoothstep(-.7,.9,deep);
 #endif
 #ifdef SKIN
 if(uFx.w>0.){ // living light: two rows of photophores with a pulse that runs down the limb
  vec3 q=vB/vL.y;float t=clamp(-q.y/2.85,0.,1.);float rr=mix(.132,.020,pow(t,.8));float s=(fract(t*24.)-.5)*.119;float g=smoothstep(.022,.008,length(vec2(abs(q.x)-rr*.66,s)))*step(0.,q.z)*step(.03,t);float pu=.35+1.6*pow(.5+.5*sin(t*13.-uT*5.5),4.);em=max(em,g*pu*uFx.w);alb=mix(alb,vec3(.30,.75,1.),g);}
 #endif
 #ifdef REFL
 vec3 N=normalize(vR*n0);float cavd=1.;
 #else
 vec3 w=abs(sw(n0,vL.z)),w2=w*w;w*=w2*w2;w/=w.x+w.y+w.z;vec3 B=sw(vB,vL.z),bx=dFdx(B),by=dFdy(B);vec3 dn=vec3(0.);vec4 dt=vec4(.5);if(PART(4))dt=tri(B,w,layer,dn);dn=sw(dn,vL.z);float ds=uFx.y;
 #ifdef CUT
 if(vF.w==1.){ // knotted net: far away the holes turn to a steady stipple instead of closing
  float fp=max(length(bx),length(by))*float(textureSize(uDet,0).x);if(dt.b<mix(.20,.62*ign(gl_FragCoord.xy)+.02,smoothstep(1.2,5.,fp)))discard;}
 #endif
 #ifdef TERRAIN
 float bare=0.,lain=0.;
 // the rock shows where its hollows are deeper than the ground's. No hollow is deeper than 1: where even that would not bring it out, do not ask for it
 if(metal+(1.-dt.b)*.55>.35){vec3 dn2;vec4 d2=tri(B*.55,w,uRock,dn2);float k=smoothstep(.35,.65,metal+(d2.b-dt.b)*.55);dt=mix(dt,d2,k);dn=mix(dn,dn2*1.2,k);bare=k;}metal=0.;
 #endif
 vec3 N=normalize(vR*(nm+dn*ds));float cavd=dt.b;alb*=mix(vG,vec3(1.),smoothstep(.12,.55,cavd))*mix(1.,.42+1.16*cavd,.85);rough=clamp(rough+(dt.a-.5)*.42,.06,1.);ao*=mix(1.,smoothstep(-.1,.55,cavd),.5);
 #ifdef TERRAIN
 // What lies about on the ground, in drifts that gather in hollows and at the foot of things. Every piece has a rank: a thin scatter shows the first
 // of them whole and leaves out the rest, down to the shade they throw. Far off, where pieces are smaller than pixels, they count by their number
 if(uCoat.z>0.){vec4 nz=texture(uCau,vP.xz*.045+.31);float cov=min(uCoat.z+((nz.b-.5)*1.5+(nz.a-.5)*.7)*uCoat.w+(1.-vK.r)*.45,1.)*(1.-bare)*(1.-held)*smoothstep(.55,.85,n0.y);
  if(cov>.01){vec2 g=vP.xz*uCoat.y,gx=bx.xz*(uCoat.y/vL.y),gy=by.xz*(uCoat.y/vL.y);vec4 c=texture(uDet,vec3(g,uCoat.x),uMip);
   float t=1.-.82*cov,la=length(gx),lb=length(gy),far=smoothstep(1.2,6.,max(min(la,lb),max(la,lb)*.35)*float(textureSize(uDet,0).x));lain=mix(clamp((c.b-t)/.035+.5,0.,1.),cov*.85,far);
   float under=clamp((c.b*5.26-t)/(1.05-t),0.,1.)*step(c.b,.2)*(1.-far);float h=clamp(c.a,0.,1.)*3.;vec4 hue=h<1.?mix(uHues[0],uHues[1],h):h<2.?mix(uHues[1],uHues[2],h-1.):mix(uHues[2],uHues[3],h-2.);
   alb=mix(alb*(1.-.55*under),mix(hue.rgb*mix(.5,1.2,smoothstep(.25,.85,c.b)),alb,.15),lain);rough=mix(rough,hue.a,lain);ao=mix(ao*(1.-.35*under),vK.r,lain);N=normalize(vR*normalize(nm+mix(dn*ds,vec3(c.x*2.-1.,0.,c.y*2.-1.),lain)));}}
 #endif
 #endif
 if(!gl_FrontFacing)N=-N;
 vec3 Ng=normalize(vR*n0);
 #ifdef BORN
 // it condenses out of the haze along veins, the veins close to a figure of sand, and a seam of the lantern's gold runs over that and leaves the real thing behind
 vec3 gold=vec3(0.);
 if(vQ<2.1){vec3 lan=(vP-uPL[0].xyz)*uBorn3.y;float seen=uBorn3.x*exp(-dot(lan,lan)); // the drawing is brightest where the lantern falls
  vec3 b3=vB*(1./max(vL.y,.4)),an=abs(n0);int ax=an.x>an.y&&an.x>an.z?0:an.y>an.z?1:2;vec2 bu=ax==0?b3.zy:ax==1?b3.xz:b3.xy;
  if(vQ<1.7){float v1=abs(texture(uCau,bu*.33+.17).b*2.-1.),v2=abs(texture(uCau,bu.yx*.87).a*2.-1.);
   // every picture has other pixels of it, and the pictures are added up
   float big=texture(uCau,bu*.21+.4).b,e=vQ*1.5-.06-(min(v1*1.5+v2*.55,1.)*.70+fract(ign(gl_FragCoord.xy)+uFrm)*.32);if(e<0.)discard;
   float q=vQ+(big-.5)*.55+(v1-.25)*.10,w=max(.013,fwidth(vQ)*1.3)*mix(2.4,1.,uBorn3.x),seam=exp(-(q-.90)*(q-.90)/(w*w)),raw=1.-smoothstep(.875,.92,q);
   vec4 sa=texture(uDet,vec3(bu*.8,1.));vec2 st=(sa.xy*2.-1.)*1.3;vec3 ns=normalize(n0+(ax==0?vec3(0.,st.y,st.x):ax==1?vec3(st.x,0.,st.y):vec3(st,0.)));
   alb=mix(alb,uSilt*(.55+.9*sa.b)*(1.15-.5*v2),raw);rough=mix(rough,.95,raw);metal*=1.-raw;em*=1.-raw;sss*=1.-raw;N=normalize(mix(N,vR*ns,raw));
   float warm=exp(-abs(q-.90)*(q>.90?9.:16.));gold=uBnC*(8.*seam*seen*(.30+1.2*v2)+(uBnC*.05+.24*warm)*mix(.5,1.,seen)+.30*exp(-e*7.)*raw)*uBorn2.y;}
  if(uBorn2.y>0.&&uBorn.w>0.&&uBorn2.x>1.){float q0=(uBorn.z-distance(vP.xz,uBorn.xy)-max(vP.y,0.)*.35)/uBorn.w,ink=smoothstep(.85,1.05,vQ)*smoothstep(mix(1.45,1.95,uBorn3.x),mix(.95,1.15,uBorn3.x),q0);
   if(ink*seen>.003){float soft=mix(3.2,1.,uBorn3.x);
   // on what stands there the gold stays in a few long veins, and cools. Too thin for a pixel, they are fainter for it
   float n1=texture(uCau,bu*.105+.63).b*2.-1.,w1=max(fwidth(n1)*.8,.012)*soft,l=exp(-n1*n1/(w1*w1))*min(1.,.045/w1);
   #ifdef TERRAIN
   // level ground is drawn like a chart for a moment, with a line for every depth
   l=mix(l,isoline(vP.y*12.5,soft)*.25+isoline(vP.y*2.5,1.4*soft)*.8,smoothstep(.72,.90,Ng.y));
   #endif
   float hot=exp(-abs(q0-1.05)*6.);gold+=uBnC*mix(uBnC*1.2,vec3(1.),hot)*(l*(.6+mix(1.,2.6,uBorn3.x)*hot))*ink*ink*seen/soft;}}}
 #endif
 // dissolve: matter turns to rising water
 #ifdef CUT
 if(uDis.w>0.&&fract(ign(gl_FragCoord.xy)+uDis.y)<uDis.w)discard; // somebody in the eye's way (R.gone)
 #if defined(BORN)&&!defined(TERRAIN)
 // Scenery that is in the eye's way opens round him, and round the foe he watches. uWay: where they are, and half as wide as it opens there. It opens as far
 // down, but farther up: what lies at their feet stays. What is right before the lens fades altogether
 if(uWay[0].w>0.){vec3 q=-V*dist;float k=1.-smoothstep(.45,1.3,dist);
  for(int i=0;i<2;i++)if(uWay[i].w>0.){vec3 a=uWay[i].xyz-uEye;float l=length(a),z=dot(q,a)/l;vec3 e=q-a*(z/l);if(e.y>0.)e.y*=.6;k=max(k,(1.-smoothstep(.4,1.,length(e)*l/(uWay[i].w*max(z,.01))))*(1.-smoothstep(l-1.2,l-.6,z)));}
  if(fract(ign(gl_FragCoord.xy)+uFrm)<k*.94)discard;}
 #endif
 if(uDis.x>0.){float q=texture(uCau,vB.xy*.35+vB.z*.21).b*.55+texture(uCau,vB.zy*.9).a*.25+.2*fract(vP.y*.5);
 #ifdef WND
 q-=geat()*.38*smoothstep(0.,.25,uDis.x);
 #endif
 float e=q-uDis.x*1.25+.12;if(e<0.)discard;float g=1.-smoothstep(0.,.10,e);vec3 dc=uDis.z<.5?vec3(.12,.5,.55):uDis.z<1.5?vec3(1.5,.36,.045):vec3(.85,.60,.28);if(uDis.z>.5&&uDis.z<1.5)alb*=.05+.95*smoothstep(.04,.36,e);alb=mix(alb,vec3(.1),g);rough=mix(rough,.2,g);sss=max(sss,g);alb+=g*dc*uDis.y;em=max(em,g*uDis.y);}
 #endif
${GORE.f}
 #if !defined(SKIN)&&!defined(CLOTH)&&!defined(REFL)
#ifdef STONE
 alb=paint(alb,vP,.8);
#else
 alb=paint(alb,vP,max(vF.y+vF.z>.05?.6:.8,min(em*4.,1.)));
#endif
 #endif
 // wetness gathers on upward faces and near the waterline
 float up=smoothstep(.1,.95,N.y);float tide=1.-smoothstep(.05,1.1,vP.y);float wet=uWet*clamp(up*.45+tide*.8,0.,1.);
 alb*=mix(1.,.55,wet*(1.-metal));rough=mix(rough,rough*.38+.03,wet);
 #ifdef TERRAIN
 float pud=smoothstep(.05,-.015,vP.y);rough=mix(rough,.09,pud*.9);alb*=mix(1.,.6,pud);
 #endif
${GORE.g}
 vec3 dnx=dFdx(N),dny=dFdy(N);float kr=min(.5*(dot(dnx,dnx)+dot(dny,dny)),.16);
 #ifdef WND
 kr=max(kr,.16*wFar*wRaw);
 #endif
 float a=rough*rough;a=sqrt(clamp(a*a+kr,.0016,1.));
 vec3 f0=mix(vec3(.04),alb,metal),df=alb*(1.-metal);float nv=clamp(dot(N,V),.02,1.);
 if(vF.w==3.){float th=.9+.9*texture(uCau,vB.xy*.13).b+.5*texture(uCau,vB.zy*.31).a;vec3 ir=.5+.5*cos(TAU*(th*vec3(1.,1.22,1.48)*sqrt(1.-(1.-nv*nv)*.45)*1.4+vec3(0.,.33,.6)));f0=mix(f0,mix(vec3(.10),ir*.55,.8),.9);df*=mix(vec3(1.),.5+ir*.7,.5);}
 vec3 col=vec3(0);
 // the light of the place, as what is drawn here takes it (GORE.fd)
 #ifndef LT
 #define LT(c) (c)
 #endif
 // clear wet skin over the surface: levels the small relief, adds its own tight highlight
 #ifndef STONE
 float coat=vF.x;
 #endif
 float fuzz=vF.y,thr=vF.z;${GORE.fc}
 #ifdef TERRAIN
 fuzz*=1.-lain;thr*=1.-lain;
 #endif
 vec3 Nc=N;float ac=.05,nvc=nv;
 #ifndef REFL
 if(coat>0.){Nc=normalize(mix(N,Ng,.55));ac=sqrt(clamp(.0009+kr*.6,.0009,.2));nvc=clamp(dot(Nc,V),.02,1.);}
 df*=1.-.55*max(thr-.5,0.);
 #endif
  #ifdef WND
  Nc=normalize(mix(Nc,N,wCn));nvc=clamp(dot(Nc,V),.02,1.);
  #endif
 float iv=1.-nv,iv3=iv*iv*iv,fzr=fuzz*iv3;
 // sea light
 float nl=dot(N,uL),wrap=sss*.45;vec3 wr3=vec3(0.),wrk=vec3(1.);
 if(sss>0.){wr3=sss*mix(vec3(.30),clamp(alb*1.5/(max(alb.r,max(alb.g,alb.b))+.02),0.,1.4)*.45,.8);wrk=1./((1.+wr3)*(1.+wr3));}
 vec3 dif=clamp((nl+wr3)*wrk,0.,1.);
 #ifdef REFL
 float sh=1.;float ck=.8;
 #else
 // in full shade the sea light adds nothing, whatever the surface: leave out its caustics and all its terms. Leaves that let light through still ask
 vec2 cs=seaP(vP),csx=dFdx(cs),csy=dFdy(cs);float cl=.5*log2(max(dot(csx,csx),dot(csy,csy)))+log2(float(textureSize(uCau,0).x));
 float sh=(nl>-wrap)?(PART(1)?shadowAt(vP,Ng,max(dot(Ng,uL),0.),gl_FragCoord.xy):1.):0.;float ck=0.;if(sh>0.||thr>0.)ck=PART(2)?cookieL(cs,cl):1.;
 #endif
  #ifdef WND
  sh*=wSh.x;
  #endif
 if(sh>0.){vec3 Lc=LT(uLC)*ck*sh;vec3 H=normalize(uL+V);float nh=clamp(dot(N,H),0.,1.),vh=clamp(dot(V,H),0.,1.);
  col+=Lc*(df*dif*(.32*3.1416/PI)+max(nl,0.)*dggx(nh,a)*vsm(nv,max(nl,0.),a)*fsch(f0,vh)*.9);
  if(sss>0.){float t=clamp(dot(V,-normalize(uL+N*.35)),0.,1.);col+=Lc*sss*alb*(t*t*t*.5);}
  if(coat>0.){float n1c=max(dot(Nc,uL),0.);col+=Lc*coat*n1c*dggx(clamp(dot(Nc,H),0.,1.),ac)*vsm(nvc,n1c,ac)*fsch(vec3(.04),vh);}
  col+=Lc*alb*fzr*(.25+.75*max(nl,0.))*.55;}
 #ifndef REFL
 if(thr>0.){float sb=shadowAt(vP+uL*.30,Ng,1.,gl_FragCoord.xy);float bk=max(-nl,0.);float t=clamp(dot(-V,uL),0.,1.),t2=t*t,t4=t2*t2;col+=uLC*ck*sb*alb*thr*(.42*bk+1.5*(t4*t4*t2)*bk+.10);}
 #endif
 // local lights
 if(PART(8))for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-vP;float d2=dot(l,l),r=uPL[i].w,ne=i==0?AT_HIM(.5):1.;r*=ne;if(d2>r*r)continue;float d=sqrt(d2);l/=d;float at=ne/(d2*.62+.36);float wq=d2/(r*r),wn=clamp(1.-wq*wq,0.,1.);at*=wn*wn;
   #ifdef WND
   at*=i==0?wSh.y:wSh.z;
   #endif
  // On an opaque uncoated surface a back light cannot add diffuse,
  // specular, fuzz or transmission. Skip even the lantern's blockers.
  float n2=dot(N,l);
  if(n2<=0.&&sss==0.&&thr==0.&&coat==0.)continue;
  #if defined(BALLS)&&!defined(SKIN)&&!defined(CLOTH)
  if(i==0&&d<8.)at*=ballSh(l,d); // farther off nobody sees whose shade it is
  #endif
  vec3 dd=clamp((n2+wr3)*wrk,0.,1.);vec3 h=normalize(l+V);
  // each part only where it can be other than nothing: the highlight on the lit side, the glow through flesh and leaf where there is any
  float gs=smoothstep(-.12,.2,dot(Ng,l)),vh=clamp(dot(V,h),0.,1.);vec3 sp=vec3(0.);if(n2>0.)sp=gs*n2*dggx(clamp(dot(N,h),0.,1.),max(a,.02))*vsm(nv,n2,a)*fsch(f0,vh);
  float ts=0.,tt=0.;if(sss>0.){ts=clamp(dot(V,-normalize(l+N*.4)),0.,1.);ts*=ts*sss*.35;}
  if(thr>0.){float t=clamp(dot(-V,l),0.,1.),t2=t*t;tt=thr*(.30*max(-n2,0.)+1.2*(t2*t2*t2)*max(-n2,0.));}
  col+=uPC[i].rgb*at*(df*dd*.32+sp+alb*(ts+fzr*dd.g*.8+tt));
  if(coat>0.){float n1c=max(dot(Nc,l),0.);col+=uPC[i].rgb*at*coat*gs*n1c*dggx(clamp(dot(Nc,h),0.,1.),max(ac,.03))*vsm(nvc,n1c,ac)*fsch(vec3(.04),vh);}}
 // ambient
 float vis=PART(16)?visAt(vP+Ng*.25):1.;vec3 amb=LT(allRound(uAmbU,uAmbD,N,vis));float aoS=clamp(pow(nv+ao,exp2(-16.*rough-1.))-1.+ao,0.,1.);
 // light goes to and fro in a fold, and takes the colour of its walls
 {float aa=.16+.84*ao;col+=df*amb*(aa/(1.-(1.-aa)*min(df*1.5,.8)));}
 #if defined(GLOW)&&!defined(REFL)
 if(PART(16)){vec3 g=glowAt(vP+N*.50);col+=g*(df*ao*.42+sss*alb*.20+fzr*alb*.5+f0*(1.-rough)*.12*ao);}
 #endif
 vec3 R=reflect(-V,N);vec3 en=PART(16)?LT(mix(uAmbS*(.7+.3*R.y),textureLod(uEnv,R,rough*5.2).rgb,.12+.88*vis)):vec3(.02);
 #if defined(WETREF)&&(defined(TERRAIN)||defined(RINGS))&&!defined(REFL)
 // wet ground near the water mirrors what stands on it, blurred and drawn out downward by how rough it is
 {float wr=clamp(wet*1.6,0.,1.)*smoothstep(1.0,.04,vP.y)*smoothstep(.55,.90,N.y)*smoothstep(.62,.16,rough);if(wr>.01){vec4 rq=uRefM*vec4(vP,1.);vec2 sc=rq.xy/rq.w*.5+.5;vec3 rx=normalize(vec3(V.z,0.,-V.x));vec2 of=vec2(dot(N,rx)*.16,-abs(dot(N,vec3(V.x,0.,V.z)))*.10-vP.y*.06/max(dist*.25,.6));float j=ign(gl_FragCoord.xy)+uFrm;vec3 rr=vec3(0.);
  for(int i=0;i<WETREF;i++){float t=fract(j+float(i)*.618);rr+=min(texture(uRef,clamp(sc+of+vec2((fract(j*7.13+float(i)*.37)-.5)*.030,-t*.13)*rough,.002,.998)).rgb,vec3(6.));}en=mix(en,rr/float(WETREF),wr);}}
 #endif
 vec4 c0=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(c0.x*c0.x,exp2(-9.28*nv))*c0.x+c0.y;vec2 ab=vec2(-1.04,1.04)*a4+c0.zw;col+=en*(f0*ab.x+ab.y)*aoS;
 col+=fzr*amb*alb*2.2*ao;
 if(coat>0.)col+=coat*LT(textureLod(uEnv,reflect(-V,Nc),1.2).rgb)*(.12+.88*vis)*(.04+.96*fsch(vec3(0.),nvc).r)*aoS;
 if(thr>0.)col+=thr*alb*textureLod(uEnv,normalize(-V+N*.25),3.).rgb*(.2+.8*vis)*.9;
 // coloured emissive (alb carries colour), character rim (the colour of the bright water of the place) and hit flash
 if(vF.w==2.){ // cooled crust: heat shows only down in the cracks, and breathes
  #ifdef REFL
  float hot=em*.25;
  #else
  float hot=em*smoothstep(.62,.10,dt.b)*(.72+.5*(texture(uCau,vP.xz*.11+vP.y*.13+uT*.018).g-.35));
  #endif
  col+=(vec3(1.5,.10,.008)*hot+vec3(3.2,1.25,.16)*hot*hot*hot*2.2)*uFx.x*uEmC;}
 else col+=alb*em*uFx.x*uEmC;${GORE.fe}
 #ifndef REFL
 #if defined(SKIN)||defined(CLOTH)
 // two lights that follow the camera round behind the subject, where the bright water is: they draw the outline of whatever is alive
 {float k=(min(uFx.z*20.,1.)+max(uFx.z-.05,0.)*1.5)*AT_HIM(.6)*(.62+.38*vis);for(int i=0;i<2;i++){vec3 l=uRimD[i],h=normalize(l+V);float n1=max(dot(N,l),0.)*smoothstep(-.25,.35,dot(Ng,l))*smoothstep(-.75,.15,N.y);if(n1<=0.)continue;float ar=max(a,.05);
  col+=LT(uRimC[i])*k*n1*(df*.5+.016+dggx(clamp(dot(N,h),0.,1.),ar)*vsm(nv,n1,ar)*fsch(f0,clamp(dot(V,h),0.,1.))+coat*dggx(clamp(dot(Nc,h),0.,1.),max(ac,.04))*vsm(nvc,n1,max(ac,.04))*.10+sss*alb*.35)*mix(.45,1.,ao);}
  col+=uFx.z*AT_HIM(.6)*iv3*mix(uFogB*.8/max(max(uFogB.r,uFogB.g),max(uFogB.b,.001)),alb,.2)*(.3+.7*vis)*ao*.6;}
 #else
 if(uFx.z>0.)col+=uFx.z*iv3*mix(uFogB*.8/max(max(uFogB.r,uFogB.g),max(uFogB.b,.001)),alb,.2)*(.3+.7*vis)*ao;
 #endif
 // struck (Impact.glow marks it with a<0): the light of the blow. [1]: a place just outside the body where the edge met it, and how far the ring has run. It is light, so
 // what is dark and red stays dark and red under it, and nearest to the wound there is none
 if(uFlash[0].a<0.){vec3 q=uFlash[1].xyz-vP;float e=length(q),g=(e-uFlash[1].w)/(.08+.26*uFlash[1].w);g=exp(-g*g*(g>0.?2.5:.7))*smoothstep(.24,.40,e);float l=max(dot(N,q/max(e,.02))*.7+.3,0.);
  col+=uFlash[0].rgb*g*(alb*l*l+(.05+.25*f0)*iv*iv*smoothstep(-.6,.2,dot(N,q/max(e,.02))));}
 else if(uFlash[0].a>0.)col=mix(col,uFlash[0].rgb,uFlash[0].a*(.25+.75*iv*sqrt(iv)));
 #endif
 #if defined(TERRAIN)||defined(RINGS)
 for(int i=0;i<4;i++)if(uRing[i].w>0.)col+=uRgC*shock(vP.xz,uRing[i]);
 #endif
 #ifdef BORN
 col+=gold;
 #endif
 #if !defined(REFL)&&defined(GLOW)
 if(uFront.w>.004){vec2 f2=vP.xz-uFront.xy;float fl=max(length(f2),.3),fd=uFront.z-3.-fl;vec3 fn=normalize(vec3(f2/fl*(fd<0.?-1.:1.),.45).xzy);
  col+=uBnC*(alb*(.25+max(dot(N,fn),0.))+fsch(f0,nv)*pow(max(dot(reflect(-V,N),fn),0.),6.)*(1.-rough))*uFront.w*1.5*smoothstep(46.,16.,uFront.z)/(1.+fd*fd*.22)*exp(-max(vP.y-1.,0.)*.28);}
 #endif
 #ifdef REFL
 float f=1.-exp(-pow(dist*uFogD*.55,1.2));col=mix(col,fogCol(-V),f);
 #endif
 float own=uOwn;
 #if defined(SKIN)&&!defined(REFL)&&!defined(TISSUE)
 if(own>1.5)own+=vBo;
 #endif
 o=vec4(min(max(col,0.),vec3(60.)),own);}`;
// ─── grains of silt: every few vertices of the very mesh that is becoming, flying home to where they belong in it
// Each is a soft point over the finished picture. uPt: size of a grain at one metre in pixels, the largest and the smallest it may be, and (z) which share of them starts out early
const GLSL_POINT = `
uniform mat4 uVP;uniform vec4 uPt;uniform vec3 uSilt;uniform vec3 uAmbU;uniform vec4 uPL[8];uniform vec4 uPC[8];uniform vec2 uRes;uniform vec2 uNF;uniform sampler2D uZ;out vec4 vG;flat out vec3 vS;flat out vec2 vK;
float hs(float n){return fract(sin(n)*43758.5453);}
void nothing(){gl_PointSize=1.;gl_Position=vec4(0.,0.,2.,1.);vG=vec4(0.);vS=vec3(1.,0.,1.);vK=vec2(0.);}
// c: where it is on the screen. on: how much of it there is. solid: how far it hides what is behind it. s: its size. hot: 1 for an ember. mv: how far it has just come on the screen
void point(vec4 c,vec3 col,float on,float solid,float s,float hot,vec2 mv){vec2 q=c.xy/c.w;if(abs(q.x)>1.05||abs(q.y)>1.05)return;
 // the depth is asked once for the whole grain, and a grain that is home already is not hidden by the ground it has become
 float z=textureLod(uZ,q*.5+.5,0.).r;z=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));float a=on*smoothstep(-.35,-.08,z-c.w)*smoothstep(.5,1.5,c.w)*exp(-pow(c.w*uFogD*.45,1.2));
 // one that is smaller than a pixel or two keeps that size and is fainter for it
 float w=uPt.x*s/c.w,sz=clamp(w,uPt.w,uPt.y);a*=min(1.,.15+.85*w/sz);if(a<.01)return;
 vec2 d=mv*uRes*.5;float l=length(d),L=min(l*.6,uPt.y);vG=vec4(col*a,a*solid*(1.-hot));gl_PointSize=sz+L;vS=vec3(d/max(l,1e-3)*vec2(1.,-1.),sz/(sz+L));vK=vec2(hot,clamp(sz*.25-.5,0.,1.));gl_Position=c;}
`;
const VS_GRAIN =
  GLSL_COMMON +
  GLSL_BORN +
  GLSL_POINT +
  `
in vec4 a_pos;in vec2 a_nrm;in vec4 a_col;in vec4 a_mat;
#ifdef INST
in vec4 i_a;in vec4 i_b;in vec4 i_c;in vec4 i_d;
#else
uniform mat4 uM;
#endif
uniform vec3 uLo;uniform float uExt;uniform vec3 uBnC;
void main(){vec3 b=uLo+a_pos.xyz*(uExt/65535.);vec3 p;
#ifdef INST
 vec4 q=vec4(b,1.);p=vec3(dot(i_a,q),dot(i_b,q),dot(i_c,q));float id=float(gl_VertexID)*1.7+float(gl_InstanceID)*91.3;
#else
 p=(uM*vec4(b,1.)).xyz;float id=float(gl_VertexID)*1.7;
#endif
 vec3 h=vec3(hs(id*.7131),hs(id*1.317+3.1),hs(id*2.113+7.7));float Q=bec(p);
 #ifdef TERRAIN
 Q=min(Q,2.-a_mat.z*2.35);
 #endif
 float t=Q-(h.x-.5)*.45,on=smoothstep(-1.05,-.35,t)*(1.-smoothstep(.72,.98,t));nothing();
 if(on<=.01||h.y>uPt.z+(1.-uPt.z)*smoothstep(-.5,.2,t))return;
 vec3 v0=veil(p,h,0.);float u=1.-smoothstep(-.6,.62,t),u1=1.-smoothstep(-.6,.62,t-.035);
 vec3 w=p+veil(p,h,u)*u*(.3+.7*u),w1=p+veil(p,h,u1)*u1*(.3+.7*u1);w.y=max(w.y,.02);w1.y=max(w1.y,.02);vec4 c=uVP*vec4(w,1.),c1=uVP*vec4(w1,1.);if(c.w<.5||c1.w<.5)return;
 float near=smoothstep(.10,.60,t),d2=dot(w-uPL[0].xyz,w-uPL[0].xyz);vec3 lamp=uPC[0].rgb*(2.4/(d2+3.));
 // far from home a grain has the light of the haze it comes out of, and takes on the silt's own colour on the way. One in nine is hot when it arrives, most of them faintly
 float hot=step(.89,h.z)*pow(fract(h.z*43.7),2.)*near;
 point(c,mix(fogCol(normalize(w-uEye))*(.7+.9*h.x),uSilt*(.5+1.2*h.x)*(uAmbU*1.7+lamp),smoothstep(-.7,.3,t))+uBnC*(near*.16+hot*2.4)*uBorn2.y,on*mix(.55,1.,near),mix(.15,.9,near),.35+h.y*h.y*1.3,hot,(c.xy/c.w-c1.xy/c1.w)*(uBorn2.x<1.?.3:1.));}`;
// ─── loose silt: grains that belong to nothing yet, hanging over ground that has not decided. No buffers, only numbers
const VS_SILT =
  GLSL_COMMON +
  GLSL_POINT +
  `
uniform vec4 uB;uniform vec4 uFront;uniform vec3 uBnD;uniform sampler2D uHgt;uniform vec4 uHR;
void main(){float i=float(gl_VertexID);vec3 h=vec3(hs(i*.7131+.3),hs(i*1.317+3.1),hs(i*2.113+7.7));nothing();
 float a=h.x*TAU+uT*.013*(h.y-.5),r=sqrt(h.y)*uB.z;vec3 w=vec3(uB.x+sin(a)*r,0.,uB.y+cos(a)*r);
 vec4 n=textureLod(uCau,w.xz*.057+vec2(uT*.0041,uT*.0023),1.),m=textureLod(uCau,w.zx*.121-vec2(uT*.0052,0.),1.);
 w.xz+=(n.ba-.5)*5.;float lift=pow(h.z,2.4)*(1.+4.*smoothstep(.3,.9,m.g));w.y=max(texture(uHgt,(w.xz-uHR.xy)/uHR.zw).r,0.)+.03+lift+.10*sin(uT*.6+i);
 float wisp=smoothstep(.30,.56,m.b*.6+n.g*.35),on=uB.w*smoothstep(1.,.7,distance(w.xz,uB.xy)/uB.z)*wisp;if(uFront.w>0.)on*=mix(1.,smoothstep(.0,3.5,distance(w.xz,uFront.xy)-uFront.z),uFront.w);on=smoothstep(0.,.25,on-.5*hs(i*3.71));if(on<=0.)return;
 vec4 c=uVP*vec4(w,1.);if(c.w<.6)return;float d2=dot(w-uPL[0].xyz,w-uPL[0].xyz),sp=step(.93,h.x);
 point(c,uSilt*(.5+h.y)*(uAmbU*1.6+uPC[0].rgb*2.6/(d2+2.))+sp*(.6+.4*sin(uT*(1.+h.z)+i))*(uPC[0].rgb*1.6/(d2+4.)+uBnD*.47),on,.5,.3+.65*h.z,sp,vec2(0.));}`;
// a grain is a small ball under a light from above, an ember has a hot heart (vK.x). The smaller, the softer (vK.y). vS: which way its flight has drawn it out, and its breadth as a
// share of its length
const FS_GRAIN = `in vec4 vG;flat in vec3 vS;flat in vec2 vK;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float al=dot(q,vS.xy);q=vec2(max(abs(al)-1.+vS.z,0.)*sign(al),dot(q,vec2(-vS.y,vS.x)))/vS.z;float r=dot(q,q);if(r>1.)discard;
 o=vec4(vG.rgb*mix(1.-.45*vK.y*(q.x*vS.y+q.y*vS.x),.6+1.2*(1.-r),vK.x),vG.a)*smoothstep(1.,.65*vK.y,r);}`;
// ─── simulated cloth: position, normal, tangent, uv come straight from the solver
const VS_CLOTH =
  GLSL_COMMON +
  `
layout(location=0) in vec3 c_s;layout(location=1) in vec3 c_l;uniform vec4 uCo;layout(location=2) in vec3 c_t;layout(location=3) in vec2 c_u;uniform mat4 uVP;uniform float uLay;
#ifndef DEPTH
uniform vec4 uCl;out vec3 vP;out vec3 vB;out vec3 vN;out vec4 vC;out vec4 vK;flat out vec3 vL;flat out vec4 vF;flat out vec3 vG;out mat3 vR;out vec2 vU;
#endif
void main(){vec3 c_p=c_s*uCo.w+uCo.xyz,c_n=c_l*1e-4;
#ifndef DEPTH
float deep=length(c_n);vec3 n=c_n/deep,t=normalize(c_t-n*dot(c_t,n));vP=c_p;vR=mat3(t,cross(n,t),n);vN=vec3(0,0,1);vU=c_u;vB=vec3(c_u*uCl.xy*5.,0.);vC=vec4(.4,.1,.1,.9);vK=vec4(deep-2.,0,0,.2);vL=vec3(uLay,5.,0.);vF=vec4(0.,1.,.0,0.);vG=vec3(1.);
#endif
gl_Position=uVP*vec4(c_p,1.);}`;
// what floats in the air (src/core/air.js): places worked out here from nothing but a number, wrapped round the camera
const VS_AMB = `uniform mat4 uVP;uniform vec3 uEye;uniform vec3 uR;uniform vec3 uU;uniform float uT;uniform vec3 uBox;uniform vec3 uV;uniform vec3 uVr;uniform vec2 uSw;uniform vec4 uSz;uniform vec4 uK4;uniform vec3 uC1;uniform vec3 uC2;out vec2 vQ;out vec4 vC;flat out vec4 vK;out vec3 vW;float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){float i=float(gl_InstanceID);vec3 s=vec3(h(i+.13),h(i+7.7),h(i+3.9));vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;
 vec3 p=s*uBox*7.31+(uV+uVr*(s.yzx-vec3(.5,0.,.5)))*uT;p.xz+=vec2(sin(uT*uSw.y+s.x*40.),cos(uT*uSw.y*.83+s.z*40.))*uSw.x;p=mod(p-uEye+uBox*.5,uBox)-uBox*.5+uEye;float gone=smoothstep(.0,.35,p.y);p.y=max(p.y,.02);float d=length(p-uEye);
 float f=smoothstep(uBox.x*.5,uBox.x*.28,length(p.xz-uEye.xz))*smoothstep(uBox.y*.5,uBox.y*.36,abs(p.y-uEye.y))*smoothstep(.4,1.6,d)*uK4.w*mix(1.,gone,step(uV.y,0.));float tw=1.-uK4.y+uK4.y*sin(uT*(1.+2.*s.y)+s.x*60.);
 vec3 c=mix(uC1,uC2,step(.8,s.y)*.7+.3*s.x)*f*tw*.8;float sz=mix(uSz.x,uSz.y,s.z*s.z)*(1.+d*.05);
 if(uSz.w>0.){vec3 fw=normalize(uEye-p);vec3 u=vec3(0,1,0);vec3 r=normalize(cross(u,fw));vW=p+r*q.x*sz+u*q.y*mix(uSz.z,uSz.w,s.z)*uSz.x;}
 else{float a=s.x*40.+uT*(s.y-.5)*1.4;vec3 r=uR*cos(a)+uU*sin(a),u=uU*cos(a)-uR*sin(a);if(uK4.x==7.)u*=.35+.65*abs(sin(uT*(.7+s.z)+s.x*30.));vW=p+(r*q.x+u*q.y)*sz;}
 vC=vec4(c,uK4.z*f);vK=vec4(uK4.x,0.,0.,s.x);gl_Position=uVP*vec4(vW,1.);}`;
// ─── embers off the seam of gold that runs over new ground. Each belongs to a place there, and how high it has got follows from how far the seam has run since: nothing is
// stored. They are laid over the finished picture, fine and soft, where the grains themselves are part of it. uFan: which way the new ground lies from the light, half the
// angle it takes up, how fast the front runs, how far behind its rim the seam follows
const VS_EMBER =
  GLSL_COMMON +
  `
uniform mat4 uVP;uniform vec2 uRes;uniform vec2 uNF;uniform float uPx;uniform sampler2D uZ;uniform vec4 uFront;uniform vec4 uFan;uniform vec3 uBnC;uniform sampler2D uHgt;uniform vec4 uHR;out vec2 vQ;flat out vec3 vC;
float hs(float n){return fract(sin(n)*43758.5453);}
void main(){gl_Position=vec4(0.,0.,2.,1.);vQ=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vC=vec3(0.);
 float i=float(gl_InstanceID)*1.7,h=hs(i+.13),life=.8+2.8*h*h,len=life*uFan.z,s=uFront.z-uFan.w*(.1+.9*sqrt(hs(i*.71+4.))),x=s/len-hs(i*1.31+7.7),u=fract(x),R=s-u*len;if(R<.5)return;
 float k=i*.913+floor(x)*17.17,a=uFan.x+(hs(k+3.9)*2.-1.)*uFan.y;vec3 p=vec3(uFront.x+sin(a)*R,0.,uFront.y+cos(a)*R);vec4 n=textureLod(uCau,p.xz*.083+.23,1.);
 // they come off in clouds, and one that has left goes the way of its neighbours
 if(hs(k*1.7+1.1)>smoothstep(.38,.60,n.g))return;
 float g=texture(uHgt,(p.xz-uHR.xy)/uHR.zw).r,b=hs(k*2.3+5.),t=u*life,up=mix(.25,2.8,b*b*b);if(g<-1.2)return;
 vec4 m=textureLod(uCau,p.zx*.21+uT*.012,1.);vec2 f=uCur.xy*uCur.z*.22+(m.ba-.5)*2.2;float w=2.1+b*2.,sw=.22*(1.-exp(-t));
 p.y=max(g,0.)+.03+up*(1.-exp(-t*1.5));p.xz+=f*t+sw*vec2(sin(t*w+k),cos(t*w*.83+k*1.3));
 vec3 v=vec3(f.x+sw*w*cos(t*w+k),up*1.5*exp(-t*1.5),f.y-sw*w*.83*sin(t*w*.83+k*1.3));
 vec4 c=uVP*vec4(p,1.),c1=uVP*vec4(p-v*.028,1.);if(c.w<.35||c1.w<.35)return;vec3 q=c.xyz/c.w;if(abs(q.x)>1.1||abs(q.y)>1.1)return;
 float z=textureLod(uZ,q.xy*.5+.5,0.).r;z=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));float seen=smoothstep(-.05,.12,z-c.w);if(seen<=0.)return;
 // most are too small for a pixel: those stay a pixel wide and are fainter for it
 float e=hs(k*3.1+9.),r=mix(.0035,.013,e*e*e)*uPx/c.w,d=max(r,.8);vec2 mv=(q.xy-c1.xy/c1.w)*uRes*.5;float l=length(mv);mv=l>.01?mv/l:vec2(0.,1.);l=min(l,14.);
 float heat=pow(hs(k*4.7+2.),5.),tw=.62+.38*sin(uT*(4.+9.*b)+k*7.),gone=(1.-u)*(1.-u)*smoothstep(0.,.04,u);
 vC=mix(uBnC*mix(vec3(1.),uBnC,.6*u),vec3(dot(uBnC,vec3(.5))),.55*heat*(1.-u))*(1.2+34.*heat)*gone*tw*seen*min(1.,r*r/(d*d)*1.6)*(d/(d+.35*l))*uFront.w*exp(-pow(c.w*uFogD*.45,1.2))*smoothstep(.35,1.4,c.w);
 vec2 o=mv*vQ.y*(d*3.+l*.5)+vec2(mv.y,-mv.x)*vQ.x*d*3.;gl_Position=vec4(q.xy+o*2./uRes,q.z,1.);}`;
const FS_EMBER = `in vec2 vQ;flat in vec3 vC;out vec4 o;void main(){float r=dot(vQ,vQ);if(r>1.)discard;o=vec4(vC*(exp(-r*9.)+.05*(1.-r)*(1.-r)),0.);}`;
// ─── the veil: a jellyfish bell worn as a nun's habit. Clear as water where one looks through it and milky where one looks along it. Fourteen canals come down
// from the crown, and each parts in two three times over before the hem. A light runs down in them, and beside them stand rows of tiny combs that break it into
// colours. At the hem a ring canal, a lamp under every lappet, and a border that is as much lace as it is skin. Torn, and torn from the inside
const FS_VEIL =
  GLSL_COMMON +
  `in vec3 vP;in vec3 vN;in vec2 vU;out vec4 o;uniform sampler2D uZ;uniform samplerCube uEnv;uniform vec2 uNF;uniform vec2 uRes;uniform vec3 uCol;uniform vec3 uCol2;uniform float uA;uniform float uPul;float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){float z=lz(gl_FragCoord.z),sz=lz(texture(uZ,gl_FragCoord.xy/uRes).r);if(sz<z)discard;float v=1.-vU.y,u=vU.x*14.,px=length(vec2(dFdx(u),dFdy(u))),pv=length(vec2(dFdx(v),dFdy(v)));
 vec4 a=texture(uCau,vec2(vU.x*.9,v*.35)+uT*.006),b=texture(uCau,vec2(vU.x*3.1,v*1.3));float n=a.b,n2=b.a;
 // the hem: a lappet under every branch, and rents that run up between the canals
 float w=u+(n-.5)*.22+(b.b-.5)*.10,f=fract(w)-.5,k=floor(w),lap=abs(cos(w*PI*4.)),h=fract(sin(k*17.3)*437.6);
 float rent=smoothstep(.10,.0,abs(abs(f)-.5)-.02*n2)*step(.62,h)*smoothstep(1.02-.55*h,1.02,v+.05*(n2-.5));
 float hem=v-.024*lap+.04*(n-.5)+rent*.6;if(hem>.972)discard;
 // the canals
 vec3 s=vec3(smoothstep(.34,.52,v),smoothstep(.60,.74,v),smoothstep(.80,.90,v));float c=abs(abs(abs(abs(f)-.25*s.x)-.125*s.y)-.0625*s.z),cw=mix(.030,.011,v),aa=px*.75;
 float can=smoothstep(cw+aa,cw*.35,c)*cw/max(cw,aa*.6)*smoothstep(.01,.12,v)*step(hem,.925);
 float ring=smoothstep(.0045+pv,.001,abs(hem-.925))*(1.-rent);
 float run=pow(.5+.5*sin(v*7.-uT*2.6+h*2.),8.);
 // combs beside the canals, one row to each side: they flicker in rainbows as the wave goes by
 float cb=smoothstep(.020+aa,.008,abs(c-cw-.026))*smoothstep(.05,.2,v)*smoothstep(.88,.7,v),rung=mix(.5,.5+.5*sin(v*900.),smoothstep(.0035,.0012,pv));
 vec3 iris=.5+.5*cos(TAU*(v*2.2-uT*.22+h+vec3(0.,.33,.67)));
 // fine rings of muscle, and little spots that crowd toward the hem
 float mus=(.5+.5*sin(v*310.+n*9.))*smoothstep(.010,.004,pv)*smoothstep(.75,.3,v);
 vec2 g=vec2(vU.x*46.,v*30.),gi=floor(g),gj=vec2(fract(sin(dot(gi,vec2(12.9,78.2)))*43758.5),fract(sin(dot(gi,vec2(39.3,11.1)))*24634.6));
 float dots=smoothstep(.05+.17*gj.x+px,.02,length((fract(g)-.5-(gj-.5)*.5)*vec2(1.,.85)))*smoothstep(.22,.8,v)*step(.45,gj.y);
 float lamp=smoothstep(.10,.02,length(vec2(fract(w*4.)-.5,(hem-.905)*16.)));
 // lace: eyelets between the ring canal and the edge
 vec2 le=vec2(vU.x*250.,(hem-.927)*118.);le.x+=.5*mod(floor(le.y),2.);float lace=smoothstep(.924,.930,hem)*(1.-rent),eye=smoothstep(.27,.40,length((fract(le)-.5)*vec2(1.,.92)));eye=mix(eye,.62,smoothstep(.2,.6,pv*118.));
 // a rolled hem with a picot down both sides of the opening before her face
 float sel=smoothstep(.0125,.0085,min(vU.x,1.-vU.x)+.0024*abs(sin(v*240.)))*smoothstep(.0,.02,v);
 vec3 N=normalize(vN);N=normalize(N+(vec3(n,n2,a.a)-.5)*.35);vec3 V=normalize(uEye-vP);float q=abs(dot(N,V)),fr=pow(1.-q,2.2);
 vec3 R=reflect(-V,N),en=textureLod(uEnv,R,2.).rgb;float gl=pow(max(dot(R,uL),0.),42.);
 float lay=.5+.5*dot(N,uL)*sign(dot(N,V));vec3 L=uCol*(.012+.42*fr+.10*n*n*n+.035*mus)*(.55+.9*lay)+uLC*.030*lay*lay*(.5+n)+uCol*can*(.32+2.1*run*uPul)+(uCol+.25*dot(uCol,vec3(.4)))*iris*cb*rung*(.10+.95*run)+uCol2*dots*(.35+1.4*run*uPul)+uCol2*lamp*(1.1+2.2*run*uPul)+uCol2*ring*.7+uCol2*lace*eye*(.10+.22*n2+.3*fr);
 L+=en*(.03+.5*fr)+uLC*(.11*gl+.045*pow(max(dot(-V,uL),0.),3.))+sel*(uCol*.22+uLC*.05*lay);
 float al=clamp(.06+.44*fr+.14*n*n+can*.3+dots*.12+mus*.04+ring*.3+lace*eye*.3+sel*.45,0.,.88)*mix(1.,eye,lace*.85);float soft=clamp((sz-z)*6.,0.,1.);o=vec4(L*uA*soft*mix(1.,eye,lace*.85),al*uA*soft);}`;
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
  GLSL_SEA +
  GLSL_LIGHT +
  `in vec3 vP;out vec4 o;uniform sampler2D uRef;uniform sampler2D uHgt;uniform vec4 uHR;uniform sampler2D uHgt2;uniform vec4 uHR2;uniform float uHgtK;uniform sampler2D uRip;uniform vec4 uRR;uniform vec2 uRes;uniform vec4 uRing[4];uniform vec3 uRgC;uniform float uRefOn;uniform float uRain;uniform vec4 uFront;uniform vec3 uBnC;${GORE.wd}
// rain leaves this water upward: each drop lets go with a ring
vec3 lift(vec2 p,float s){vec2 g=p*s,c=floor(g);vec3 r=vec3(0.);float a=fract(sin(dot(c,vec2(12.99,78.23)))*43758.55),b=fract(a*917.3);float t=fract(uT*(.55+.5*b)+a*9.);vec2 d=g-c-.5-(vec2(a,b)-.5)*.5;float l=length(d),q=l-t*.46;float w=exp(-q*q*900.)*(1.-t)*step(l,.5);r.xy=d/max(l,.01)*w*sin(q*70.);r.z=w;return r;}
vec3 wv(vec2 p){vec2 a=(texture(uCau,p*.085+vec2(.013,.009)*uT).ba-.5),b=(texture(uCau,p.yx*.21-vec2(.017,.021)*uT).ab-.5);return vec3(a*.075+b*.055,0.);}
float l0(vec2 p){return texture(uCau,p*.31+vec2(.02,-.013)*uT).b;}
void main(){vec2 p=vP.xz;float hg=texture(uHgt,(p-uHR.xy)/uHR.zw).r;if(uHgtK>0.)hg=mix(hg,texture(uHgt2,(p-uHR2.xy)/uHR2.zw).r,uHgtK);float dep=-hg;vec4 px=vec4(dFdx(p),dFdy(p));float climb=length(vec2(dFdx(hg),dFdy(hg)))/max(length(px),1e-4);if(dep<-.012)discard;vec3 V=uEye-vP;float dist=length(V);V/=dist;
 float chop=0.;vec2 n=wv(p).xy*(.35+.65*smoothstep(0.,.25,dep));vec2 ru=(p-uRR.xy)/uRR.z+.5;if(all(greaterThan(ru,vec2(.01)))&&all(lessThan(ru,vec2(.99)))){float e=1./float(textureSize(uRip,0).x);float hx=texture(uRip,ru+vec2(e,0.)).r-texture(uRip,ru-vec2(e,0.)).r,hy=texture(uRip,ru+vec2(0.,e)).r-texture(uRip,ru-vec2(0.,e)).r;n+=vec2(hx,hy)*1.5;chop=abs(texture(uRip,ru).r)+length(vec2(hx,hy))*1.5;}
 if(uRain>0.&&dist<13.){float k=uRain*smoothstep(13.,5.,dist);vec3 a=lift(p,2.1),b=lift(p.yx+3.7,3.3);n+=(a.xy+b.yx*.8)*.55*k;}
 float glow=0.;for(int i=0;i<4;i++){if(uRing[i].w<=0.)continue;vec2 dd=p-uRing[i].xy;float l=length(dd),q=l-uRing[i].z;float g=exp(-q*q*5.);n+=dd/max(l,.01)*q*g*1.6*uRing[i].w;glow+=shock(p,uRing[i]);}
 float fl=1./(1.+dist*.035);n*=fl;vec3 N=normalize(vec3(-n.x,1.,-n.y));float nv=clamp(dot(N,V),.001,1.),iv=1.-nv,iv2=iv*iv;float F=.022+.978*(iv2*iv2*iv);
 // where this place was on the picture when the mirror was drawn (R.mirror): that may have been the picture before
 vec4 rq=uRefM*vec4(vP,1.);vec2 sc=rq.xy/rq.w*.5+.5;vec3 rf=texture(uRef,sc+vec2(n.x,-abs(n.y))*vec2(.55,.8)).rgb;vec3 R=reflect(-V,N);if(uRefOn<.5)rf=textureLod(uEnv,vec3(R.x,abs(R.y),R.z),1.).rgb;
 // as on the ground: no caustics where the water lies in full shade
 vec2 cs=seaP(vP),csx=dFdx(cs),csy=dFdy(cs);float cl=.5*log2(max(dot(csx,csx),dot(csy,csy)))+log2(float(textureSize(uCau,0).x));
 float sh=shadowAt(vP,vec3(0,1,0),1.,gl_FragCoord.xy);float ck=0.;if(sh>0.)ck=cookieL(cs,cl);vec3 H=normalize(uL+V);float sp=dggx(clamp(dot(N,H),0.,1.),.035)*.25;vec3 sc3=uLC*sh*ck;
 float d=max(dep,0.);float trans=exp(-d*5.5);vec3 tint=mix(vec3(.012,.055,.058),uFogB*.35,.35);float vis=visAt(vP+vec3(0,.4,0));vec3 body=tint*(uAmbU*1.2*vis+sc3*.10);
 // What lies under it can be read from above. Where one can stand it is lit from within; where the ground lets go it is black, and far down there are cold lights
 float gulf=smoothstep(1.05,1.9,dep);body=body*(1.-.96*gulf)+tint*uAmbU*vis*(1.-gulf)*smoothstep(.04,.4,dep)*(.5+1.6*l0(p*.7));
 if(gulf>.01&&V.y>.05){vec2 q=mat2(.8,.6,-.6,.8)*(p-V.xz/max(V.y,.16)*5.5)*.36+vec2(.012,-.017)*uT;q.x+=fract(sin(floor(q.y)*91.7)*437.5);vec2 c=floor(q);float a=fract(sin(dot(c,vec2(12.99,78.23)))*43758.55),b=fract(a*917.3);vec2 e=q-c-.2-.6*vec2(a,b);
  float w=max(fwidth(q.x)+fwidth(q.y),.012);body+=vec3(.16,.42,.62)*step(.72,a)*(.35+.65*sin(uT*(.25+.5*b)+b*40.))*(exp(-dot(e,e)/(w*w*.6+.0007))*.9+exp(-dot(e,e)*26.)*.05)*gulf;}
 vec3 pl=vec3(0),pl0=vec3(0);for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-vP;float d2=dot(l,l),r=uPL[i].w;if(d2>r*r)continue;float dl=sqrt(d2);l/=dl;float wq=d2/(r*r),wn=clamp(1.-wq*wq,0.,1.);vec3 h=normalize(l+V);pl0+=uPC[i].rgb*wn*wn/(d2+.6)*.32;pl+=uPC[i].rgb*wn*wn/(d2+.09)*(dggx(clamp(dot(N,h),0.,1.),.05)*.10*max(dot(N,l),0.)+tint*.35);}
 float al=1.-trans*(1.-F);float shore=smoothstep(-.012,.02,dep);vec3 c=rf*F*(1.-.82*gulf)+sc3*sp*F*3.*(1.-.6*gulf)+body*(1.-trans)+pl;c+=uRgC*glow*.75;if(uFront.w>.004){float fd=distance(p,uFront.xy)-uFront.z+3.;c+=uBnC*uFront.w*smoothstep(46.,16.,uFront.z)*(F*.9+.05+chop*2.)*(.4+l0(p))/(1.+fd*fd*.35);}
 // foam: a lace that comes and goes at the edge, and what feet and tails beat up
 float ln=texture(uCau,p*.42+vec2(.011,-.007)*uT).b,l3=texture(uCau,p.yx*1.27+vec2(.02,-.012)*uT).a,l2=texture(uCau,p*3.1-vec2(.013,.017)*uT+(vec2(ln,l3)-.5)*.6).r;
 // a flat pool is all shallow and has no shore: only where the bed climbs does the water break
 float bank=smoothstep(.012,.075,climb);float wash=sin(uT*.55+ln*7.+p.x*.21)*.5+.5;
 float edge=smoothstep(.030+.050*wash,.0,abs(dep-.014-.035*wash));float foam=bank*(edge*smoothstep(.45,.95,ln*.62+l3*.34+l2*.42)*.62+smoothstep(.022,.0,abs(dep-.004))*.22*l3);float beat=smoothstep(.012,.13,chop);foam=max(foam,beat*.8*smoothstep(1.06-.58*beat,1.36-.55*beat,l2*.7+l3*.55));
 foam*=smoothstep(26.,8.,dist);c+=foam*(uAmbU*.75*vis+sc3*.16+pl0*.5);al=clamp(al+glow*.3+foam*.55,0.,1.);${GORE.w}
 o=vec4(min(c,vec3(60.))*shore,al*shore);}`;
// ripple simulation: r height, g previous height
// Two steps of the water in one picture. A step: where it stands (r) and where it stood (g) give where it will stand, half the sum of four neighbours less what was,
// a little damped, and nothing at the rim. Here that is done for this point and for its four neighbours, and once more from those five: thirteen points read, and the
// second pass with its store and load is not needed. What falls in falls in at the second step
const FS_RIPPLE = `in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uOff;uniform vec4 uD[8];uniform int uN;uniform float uE;
float rim(vec2 q){vec2 e=smoothstep(vec2(0.),vec2(.06),q)*smoothstep(vec2(1.),vec2(.94),q);return e.x*e.y;}
float nx(float s,float was,vec2 q){return clamp((s*.5-was)*.982*rim(q),-1.,1.);}
void main(){vec2 p=uv+uOff,x=vec2(uE,0.),y=vec2(0.,uE);vec2 c=texture(uS,p).rg,l=texture(uS,p-x).rg,r=texture(uS,p+x).rg,d=texture(uS,p-y).rg,u=texture(uS,p+y).rg;
 float ll=texture(uS,p-2.*x).r,rr=texture(uS,p+2.*x).r,dd=texture(uS,p-2.*y).r,uu=texture(uS,p+2.*y).r,ld=texture(uS,p-x-y).r,lu=texture(uS,p-x+y).r,rd=texture(uS,p+x-y).r,ru=texture(uS,p+x+y).r;
 float h1=nx(l.r+r.r+d.r+u.r,c.g,uv),h=((nx(ll+c.r+ld+lu,l.g,uv-x)+nx(c.r+rr+rd+ru,r.g,uv+x)+nx(ld+rd+dd+c.r,d.g,uv-y)+nx(lu+ru+c.r+uu,u.g,uv+y))*.5-c.r)*.982;
 for(int i=0;i<uN;i++){vec2 q=(uv-uD[i].xy)/uD[i].z;h+=uD[i].w*exp(-dot(q,q)*3.);}o=vec4(clamp(h*rim(uv),-1.,1.),h1,0,1);}`;
// ─── volumetric light, quarter res
const FS_VOL =
  GLSL_COMMON +
  GLSL_SEA +
  `
#ifdef GLOW
uniform sampler3D uGlow;uniform vec3 uGLo;uniform vec3 uGSz;
#endif
in vec2 uv;layout(location=0) out vec4 o;layout(location=1) out vec2 way;layout(location=2) out vec4 touch;uniform sampler2D uZ;uniform vec2 uNF;uniform mat4 uIVP;uniform vec4 uPL[8];uniform vec4 uPC[8];uniform int uPN;uniform float uJ;uniform vec3 uAmbU;uniform float uGod;uniform vec4 uMist;uniform vec3 uShaft;uniform vec4 uSl[3];uniform vec4 uFront;uniform int uSln;uniform vec3 uSilt;uniform vec3 uBnC;uniform vec4 uHalo[7];uniform vec3 uHaloC;uniform int uHn;uniform vec4 uHaze[3];
// banks of ground that has not decided: thick, slow, dark. The front of the light eats them away
float siltAt(vec3 q,float lg){float s=0.;for(int i=0;i<uSln;i++){float d=distance(q.xz,uSl[i].xy)/uSl[i].z;s=max(s,uSl[i].w*smoothstep(1.,.35,d));}
 if(s<=0.)return 0.;if(uFront.w>0.)s*=mix(1.,smoothstep(.5,5.,distance(q.xz,uFront.xy)-uFront.z),uFront.w);float n=textureLod(uCau,q.xz*.043+vec2(q.y*.052,-q.y*.061)+vec2(.0045,-.0031)*uT,lg-4.54).g,m=textureLod(uCau,q.zx*.117+vec2(-q.y*.13,q.y*.11)-vec2(.0062,.0071)*uT,lg-3.1).g;
 return s*smoothstep(.55,1.25,n*.62+m*.50+s*.55-max(q.y-2.2,0.)*.075+.35*exp(-max(q.y,0.)*1.4));}
void main(){touch=vec4(1.); // the contact shade begins white (R.touch_)

 // each small pixel stands for a square of the picture and follows its farthest corner. So a rope is never in it, here or there along its length, and FS_COMP can treat the whole rope alike
 vec2 cr=.375*vec2(dFdx(uv.x),dFdy(uv.y)),cl=vec2(cr.x,-cr.y);float z=max(max(texture(uZ,uv+cr).r,texture(uZ,uv-cr).r),max(texture(uZ,uv+cl).r,texture(uZ,uv-cl).r));
 vec4 h=uIVP*vec4(uv*2.-1.,z*2.-1.,1.);vec3 p=h.xyz/h.w;vec3 d=p-uEye;float T=length(d);d/=T;float TT=min(T,120.);
 // seen from a height the water ends the look: whatever fog would lie under its surface is not there
 if(d.y<-1e-3&&uMist.w>0.)TT=min(TT,max(.5,(uEye.y+.4+60.*(1.-uMist.w))/-d.y));
 float M=min(TT,46.);const int N=STEPS;float j=fract(ign(gl_FragCoord.xy)+uJ);vec3 acc=vec3(0);float tr=1.;float g=dot(d,uL);float ph=.32+1.15*pow(max(g,0.),5.)+.25*g*g;vec3 fc=fogCol(d),fu=fogUp(d),S=fc;float dk=1.-.8*uMist.w*smoothstep(-.03,-.45,d.y);float pt=0.,den=0.,sum=0.,far=0.;
 for(int i=0;i<N;i++){float u=(float(i)+j)/float(N);float t=M*u*u*.55+M*u*.45;float dt=t-pt,lg=log2(dt*256.);pt=t;vec3 q=uEye+d*t;den=uFogD*(uMist.x+uMist.y*exp(-max(q.y,0.)*uMist.z));float bank=.45+1.1*textureLod(uCau,q.xz*.021+vec2(q.y*.013,-q.y*.02)+vec2(.004,.002)*uT,lg-5.57).g;den*=bank;
  float sh=seaSh1(q,.0008);float vis=visAt(q);
  // no taps of the light in full shade. The mips are chosen by hand: steps of neighbouring rays lie far apart, and their slopes say nothing
  float lo=exp(-.3*max(q.y,0.)),up=1.-uLow.a*lo;S=fu*(.25+.75*vis)*.72*up+uLow.rgb*bank*lo;
  if(sh>0.)S+=uLC*uShaft*sh*cookieSoft(q)*ph*uGod*.21*mix(.2,1.,smoothstep(2.,12.,t))*up; // a shaft right before the eye would only wash out what it looks at
  S*=dk;
  #ifdef GLOW
  {vec3 u=(q-uGLo)/uGSz;if(all(greaterThan(u,vec3(0.)))&&all(lessThan(u,vec3(1.)))){vec3 g=texture(uGlow,u).rgb;S+=g*g*.55;}}
  #endif
  if(uSln>0){float sl=siltAt(q,lg);if(sl>0.){float sd=sl*1.15;vec3 l=q-uPL[0].xyz;vec3 lit=uSilt*(uAmbU*.42+uPC[0].rgb*2.6/(dot(l,l)+1.2));S=mix(S,lit,sd/(sd+den));den+=sd;}}
  // the front itself: a low wall of silt that is thrown up, rolls outward and is lit from below by the seam that follows it
  if(uFront.w>.004){float fd=distance(q.xz,uFront.xy)-uFront.z+3.,w=exp(-fd*fd*(fd>0.?.5:.06))*uFront.w*smoothstep(46.,16.,uFront.z);if(w>.02&&q.y<6.){
   float n=textureLod(uCau,q.xz*.062+vec2(q.y*.055,-uT*.021),lg-4.).g,m=textureLod(uCau,q.zx*.171+vec2(-q.y*.16,uT*.034),lg-2.55).b,b=smoothstep(.16,.75,w*(n*1.25+m*.5)-max(q.y,0.)*.17),lo=exp(-max(q.y,0.)*.9);
   float sd=b*.42;S=mix(S,uSilt*(uAmbU*.6+uLC*vis*.05)+uBnC*(.05+.30*lo),sd/(sd+den));den+=sd;}}
  float ex=exp(-den*dt);acc+=tr*(1.-ex)*S;tr*=ex;float l=acc.r+acc.g+acc.b;far+=(l-sum)*t;sum=l;}
 // the last step stands for what is left before the wall too, or every point would lose another share of the water
 {float ex=exp(-den*(M-pt));acc+=tr*(1.-ex)*S;tr*=ex;float l=acc.r+acc.g+acc.b;far+=(l-sum)*M;}
 float R=TT-M;if(R>0.){float ex=exp(-R*uFogD*uMist.x*1.31);vec3 a=tr*(1.-ex)*fc*dk;acc+=a;far+=(a.r+a.g+a.b)*(M+.4*R);tr*=ex;}
 // Haze hangs over the country in three sheets, from 25, 55 and 105 metres on, each of a colour of its own: what stands between two of them is one tone. High things rise out of it
 {float w=textureLod(uCau,p.xz*.0065+vec2(.0012,-.0008)*uT,2.).g-.5,hi=z>=.99999?exp(-9.*max(d.y,0.)):mix(1.,.35,smoothstep(3.,30.,p.y)),fw=.75+.9*max(g,0.)*max(g,0.);vec3 at=vec3(25.,55.,105.)*(1.+.5*w);
 for(int i=0;i<3;i++){float a=uHaze[i].a*hi*smoothstep(at[i],at[i]*1.45,TT)*dk;vec3 c=uHaze[i].rgb*(tr*a*fw);acc+=c;far+=(c.r+c.g+c.b)*min(at[i]*1.2,TT);tr*=1.-a;}}
 for(int i=0;i<uPN&&i<6;i++){vec3 c=uPL[i].xyz-uEye;float b=dot(c,d);float hh=sqrt(max(dot(c,c)-b*b,.012));float I=(atan((TT-b)/hh)+atan(b/hh))/hh;vec3 a=uPC[i].rgb*I*uFogD*.10*uPC[i].w;acc+=a;far+=(a.r+a.g+a.b)*clamp(b,0.,TT);}
 // the water behind whoever is alive is a little lighter than elsewhere, so that he stands out from what is behind him (G.halos)
 for(int i=0;i<uHn;i++){vec3 e=uHalo[i].xyz-uEye;float b=dot(e,d);e-=d*b;e.y*=.75;vec3 a=uHaloC*(uHalo[i].w*exp(-dot(e,e)*.62)*smoothstep(-.2,2.2,TT-b)*step(0.,b));acc+=a;far+=(a.r+a.g+a.b)*clamp(b,0.,TT);}
 o=vec4(acc,tr);
 // for FS_COMP: one over the distance of this point, and how far along the way to it the light in the water lies on the average
 way=vec2((uNF.y-z*(uNF.y-uNF.x))/(uNF.x*uNF.y),far/max((acc.r+acc.g+acc.b)*TT,1e-6));}`;
// ─── shade in corners and folds, from the depth alone (high tier). Noisy by itself; adding pictures up makes it smooth
const FS_AO = `in vec2 uv;out vec4 o;uniform sampler2D uZ;uniform mat4 uIVP;uniform vec3 uEye;uniform vec2 uPrj;uniform float uFrm;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 wp(vec2 u){vec4 h=uIVP*vec4(vec3(u,texture(uZ,u).r)*2.-1.,1.);return h.xyz/h.w;}
void main(){if(texture(uZ,uv).r>=.99995){o=vec4(1.);return;}vec3 p=wp(uv);float T=distance(p,uEye);vec2 e=2./vec2(textureSize(uZ,0));vec3 a=wp(uv+vec2(e.x,0.))-p,b=p-wp(uv-vec2(e.x,0.)),c=wp(uv+vec2(0.,e.y))-p,d=p-wp(uv-vec2(0.,e.y));
 vec3 n=normalize(cross(dot(a,a)<dot(b,b)?a:b,dot(c,c)<dot(d,d)?c:d));if(dot(n,uEye-p)<0.)n=-n;const float R=.75;float s=0.,an=(ign(gl_FragCoord.xy)+uFrm)*6.2832,st=fract(ign(gl_FragCoord.yx+7.)+uFrm*1.7);vec2 rs=min(R/T,.35)*uPrj;
 for(int i=0;i<8;i++){float t=(float(i)+st)/8.;float g=an+float(i)*2.39996;vec3 q=wp(uv+vec2(cos(g),sin(g))*t*t*rs)-p;float l=dot(q,q);s+=max(dot(q,n)-.004*T,0.)/(l+.015)*smoothstep(R*R,0.,l);}
 o=vec4(vec3(clamp(1.-s*.21,.12,1.)),1.);}`;
// ─── contact: where a body comes near the ground it takes some of the light away, whatever the light is. Boxes round the balls, read against the depth
const VS_OCC = `uniform mat4 uVP;uniform vec4 uB[48];uniform vec3 uEye;flat out vec4 vB;void main(){int i=gl_VertexID;ivec3 k=ivec3[36](ivec3(0,0,0),ivec3(1,1,0),ivec3(1,0,0),ivec3(1,1,0),ivec3(0,0,0),ivec3(0,1,0),ivec3(0,0,1),ivec3(1,0,1),ivec3(1,1,1),ivec3(1,1,1),ivec3(0,1,1),ivec3(0,0,1),ivec3(0,1,1),ivec3(0,1,0),ivec3(0,0,0),ivec3(0,0,0),ivec3(0,0,1),ivec3(0,1,1),ivec3(1,1,1),ivec3(1,0,0),ivec3(1,1,0),ivec3(1,0,0),ivec3(1,1,1),ivec3(1,0,1),ivec3(0,0,0),ivec3(1,0,0),ivec3(1,0,1),ivec3(1,0,1),ivec3(0,0,1),ivec3(0,0,0),ivec3(0,1,0),ivec3(1,1,1),ivec3(1,1,0),ivec3(1,1,1),ivec3(0,1,0),ivec3(0,1,1))[i];vB=uB[gl_InstanceID];gl_Position=uVP*vec4(vB.xyz+(vec3(k)*2.-1.)*vB.w*3.2,1.);}`;
const FS_OCC = `flat in vec4 vB;
#ifdef THIRD
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o;
#else
out vec4 o;
#endif
uniform sampler2D uZ;uniform mat4 uIVP;uniform vec2 uRes;void main(){
#ifdef THIRD
o0=vec4(0.);o1=vec4(0.);
#endif
vec2 uv=gl_FragCoord.xy/uRes;vec4 h=uIVP*vec4(uv*2.-1.,texture(uZ,uv).r*2.-1.,1.);vec3 p=h.xyz/h.w,d=vB.xyz-p;float l2=dot(d,d),R=vB.w*3.2;if(l2>R*R)discard;float l=sqrt(l2);
 float f=1.-l/R;o=vec4(vec3(clamp(.80*vB.w*vB.w/max(l2,vB.w*vB.w*.45)*clamp(d.y/l+.35,0.,1.),0.,.72)*f*f*(3.-2.*f)*1.25),1.);}`;
// the light in the water v up to a part n of the way only. far says where along the way it lies on the average: near the eye most of it stays, and of a shaft that falls behind this point little
const GLSL_SHARE = `vec4 share(vec4 v,float far,float n){return vec4(v.rgb*pow(min(n,1.),far/(1.01-min(far,1.))),pow(max(v.a,1e-4),min(n,4.)));}
`;
// ─── depth-aware blur of the light buffer, hides the march dither
const FS_VBLUR = GLSL_SHARE + `in vec2 uv;out vec4 o;uniform sampler2D uV;uniform sampler2D uI;
// uI holds one over the distance, which changes evenly along a plane. Past the reach of the shafts one distance is as good as another
float at(vec2 q){return max(texture(uI,q).r,.0167);}
void main(){vec2 e=1./vec2(textureSize(uV,0));float b=at(uv);vec4 s=texture(uV,uv);float w=1.;
 // a floor seen along its length lies deeper with every row, and would only be blurred sideways: neighbours are held against the plane through this point, if there is one
 float l=b-at(uv-vec2(e.x,0.)),r=at(uv+vec2(e.x,0.))-b,d=b-at(uv-vec2(0.,e.y)),u=at(uv+vec2(0.,e.y))-b;vec2 g=vec2(l*r>0.?(abs(l)<abs(r)?l:r):0.,d*u>0.?(abs(d)<abs(u)?d:u):0.);
 // this spiral is fitted to ign(): the pattern that scatters the steps of the march all but adds up to nothing in it
 for(int i=0;i<14;i++){float a=float(i)*2.3904+2.665;vec2 c=vec2(cos(a),sin(a))*(.338+sqrt(float(i)+.5)*.9652),q=uv+c*e,m=texture(uI,q).rg;float n=max(m.r,.0167),p=max(b+dot(g,c),.0167),k=exp(-abs(n-p)/min(n,p)*9.);vec4 v=texture(uV,q);
  // the tip of a leaf has few neighbours at its own distance and would keep its grain. What lies behind it knows the water too: it lends the share up to here, as in FS_COMP
  if(n<p*.9)v=share(v,m.g,max(m.r,.0083)/p),k=max(k,.3);
  k*=1.-float(i)*.035;s+=v*k;w+=k;}o=s/w;}`;
// ─── depth-aware upsample + composite
const FS_COMP = GLSL_SHARE + `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform sampler2D uO;uniform sampler2D uV;uniform sampler2D uZ;uniform sampler2D uI;uniform vec2 uNF;uniform vec3 uRise;uniform vec2 uTan;uniform float uVeil;uniform vec4 uOk;
void main(){vec2 r=vec2(textureSize(uV,0));vec2 q=uv*r-.5;vec2 b=floor(q),f=q-b;float d=texture(uZ,uv).r,near=max((uNF.y-d*(uNF.y-uNF.x))/(uNF.x*uNF.y),.0083);
 vec4 s=vec4(0);float w=0.;vec2 m=vec2(0);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 c=(b+vec2(x,y)+.5)/r;vec2 g=texture(uI,c).rg;float n=max(g.r,.0083);float bw=(x==0?1.-f.x:f.x)*(y==0?1.-f.y:f.y)+.03;float k=bw/(.02+abs(n-near)/min(n,near)*6.);s+=texture(uV,c)*k;m+=vec2(n,g.g)*k;w+=k;}s/=w;m/=w;vec4 c=texture(uC,min(uv*uPart.xy,uPart.zw));float ca=c.a>1.5?.5:c.a; // 1: the world. Less, or more than one: something that lives (R.track)
 // the small picture of the shafts holds all the water in front of whatever is broad enough for it. A rope that hangs nearer gets the share up to its own distance
 s=share(s,m.g,m.r/near);
 // overhead the sea is seen through clear water
 if(d>=.99999){vec2 n=uv*2.-1.;float y=dot(uRise,vec3(n,1.))/length(vec3(n*uTan,1.));s.a=mix(1.,s.a,smoothstep(.10,-.02,y));s.rgb*=mix(.75,1.,smoothstep(.25,0.,y));
  if(d<1.)s.rgb*=mix(1.,mix(uVeil,1.,smoothstep(.11,-.015,y)),1.-min((1.-ca)*80.,1.));} // the skyline: it stands before much of the light in that water, and rises out of the rest
 #ifdef AO
 #define lz(z) (uNF.x*uNF.y/(uNF.y-(z)*(uNF.y-uNF.x)))
 float z=lz(d);
 // the shade is worked out for every fourth pixel from a few guesses each: sixteen neighbours together, those at the same depth, hide the grain
 if(ca>.99){vec2 e=1./(uOk.xy*vec2(textureSize(uO,0)));float a=0.,n=0.;for(int i=0;i<4;i++){vec2 u=uv+(vec2(i&1,i>>1)*2.-1.)*e;float k=1./(.02+abs(lz(texture(uZ,u).r)-z)/max(z,.1)*8.);a+=texture(uO,min(u*uOk.xy,uOk.zw)).r*k;n+=k;}c.rgb*=a/n;}
 #else
 if(ca>.99)c.rgb*=texture(uO,min(uv*uOk.xy,uOk.zw)).r;
 #endif
 o=vec4(c.rgb*s.a+s.rgb,c.a);}`;
// ─── several pictures into one: each is shaken by less than a pixel, the last ones are carried along with the camera and kept while they agree.
// Alpha says whose pixel it is: 1 the world; a number over 32 a body, whose own movement is taken off as well; 0 nobody's, keep nothing
const FS_TAA = `in vec2 uv;layout(location=0) out vec4 o;layout(location=1) out vec4 history;uniform sampler2D uC;uniform sampler2D uH;uniform sampler2D uZ;uniform highp isampler2D uMvT;uniform vec3 uMvO;uniform mat4 uRe;uniform mat4 uIVP;uniform mat4 uPVP;uniform mat4 uMv[12];uniform vec2 uJit;uniform float uK;
vec3 a_(vec3 c){c=max(c,0.);c/=1.+max(c.r,max(c.g,c.b));return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 b_(vec3 y){float t=y.x-y.z;vec3 c=vec3(t+y.y,y.x+y.z,t-y.y);c=max(c,0.);return c/max(1.-max(c.r,max(c.g,c.b)),.015);}
void resolveHistory(){vec2 n=vec2(textureSize(uC,0)),px=1./n;vec4 c=texture(uC,uv);vec3 m=a_(c.rgb),m1=m,m2=m*m,lo=m,hi=m;float own=c.a,la=c.a;
 #ifdef HQ
 const int K=8;vec2 D[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(1,1),vec2(-1,1),vec2(1,-1),vec2(-1,-1));
 #else
 const int K=4;vec2 D[4]=vec2[4](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1));
 #endif
 float z=texture(uZ,uv).r;vec2 zo=vec2(0.);
 for(int i=0;i<K;i++){vec4 t=texture(uC,uv+D[i]*px);vec3 y=a_(t.rgb);m1+=y;m2+=y*y;lo=min(lo,y);hi=max(hi,y);own=min(own,t.a);if(i<4){float q=texture(uZ,uv+D[i]*px).r;if(q<z){z=q;zo=D[i]*px;la=t.a;}}}
 float N=float(K+1);m1/=N;vec3 sd=sqrt(max(m2/N-m1*m1,0.));
 int id=int(la*32.+.5);if(own<.01||uK<=0.||(id<32&&id>12)){o=vec4(texture(uC,uv+uJit).rgb,1.);return;}
 vec4 ndc=vec4((uv+zo)*2.-1.,z*2.-1.,1.),q;float body=0.;
 if(id<32){body=1.;vec4 w=uIVP*ndc;q=uPVP*(uMv[id-1]*vec4(w.xyz/w.w,1.));}
 else if(la>1.5){int k=int(la+.5)-${TRACK};ivec2 t=ivec2(k%200*2,k/200);vec4 w=uIVP*ndc,d=vec4(texelFetch(uMvT,t,0))/32767.;vec3 s=vec3(texelFetch(uMvT,t+ivec2(1,0),0).xyz)/8192.,e=w.xyz/w.w-uMvO;q=uPVP*vec4(e+2.*cross(d.xyz,cross(d.xyz,e)+d.w*e)+s+uMvO,1.);}
 else q=uRe*ndc;vec2 v=q.xy/q.w*.5+.5-zo;if(any(lessThan(v,vec2(0.)))||any(greaterThan(v,vec2(1.)))||q.w<=0.){o=vec4(c.rgb,1.);return;}
 vec3 h;
 #ifdef HQ
 {vec2 p=v*n-.5,f=fract(p);p=floor(p)+.5;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,t1=(p+w2/w)*px,t0=(p-1.)*px,t3=(p+2.)*px;
  vec4 a=vec4(texture(uH,vec2(t1.x,t0.y)).rgb,1.)*w.x*w0.y+vec4(texture(uH,vec2(t0.x,t1.y)).rgb,1.)*w0.x*w.y+vec4(texture(uH,t1).rgb,1.)*w.x*w.y+vec4(texture(uH,vec2(t3.x,t1.y)).rgb,1.)*w3.x*w.y+vec4(texture(uH,vec2(t1.x,t3.y)).rgb,1.)*w.x*w3.y;h=max(a.rgb/a.a,0.);}
 #else
 h=texture(uH,v).rgb;
 #endif
 vec3 y=a_(h),a=max(lo,m1-sd*mix(1.15,.85,body)),b=min(hi,m1+sd*mix(1.15,.85,body)),cc=(a+b)*.5,e=max((b-a)*.5,1e-4),d=y-cc,r=abs(d/e);float mx=max(r.x,max(r.y,r.z));if(mx>1.)y=cc+d/mx;
 float mv=length((v-uv)*n),k=uK*mix(1.,.86,clamp(mv*.12,0.,1.))*mix(1.,.80,body);o=vec4(b_(mix(m,y,k)),1.);if(!(o.r>=0.))o=vec4(c.rgb,1.);}
// Preserve identical history while the transparent pass edits only the display.
void main(){resolveHistory();history=o;}`;
// ─── the same, into a larger picture than the one that was drawn (R.up). Every pixel of the large one takes what the small one
// has near it, the nearer the more, and keeps the weight of all it has gathered in the history's alpha: a pixel that lost its past
// starts from the smooth small picture and is sharp again within a few frames. The shake has more places to stand (R.shake), and the
// history is read where the pixel itself was, not where the shaken sample was
const FS_TSR = `in vec2 uv;layout(location=0) out vec4 o;layout(location=1) out vec4 history;uniform sampler2D uC;uniform sampler2D uH;uniform sampler2D uZ;uniform highp isampler2D uMvT;uniform vec3 uMvO;uniform mat4 uRe;uniform mat4 uIVP;uniform mat4 uPVP;uniform mat4 uMv[12];uniform vec2 uJit;uniform float uK;uniform vec4 uUp;uniform vec4 uUq;
// the smooth small picture, for a pixel with little or no past. Most pixels never ask for it
// the drawn picture lies in a part of its target (R.scale): n is that part's points, and a place in the picture becomes one in the target
#define AT(u) min((u)*uPart.xy,uPart.zw)
#define SOFT textureLod(uC,AT(uv+uJit),0.).rgb
vec3 a_(vec3 c){c=max(c,0.);c/=1.+max(c.r,max(c.g,c.b));return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 b_(vec3 y){float t=y.x-y.z;vec3 c=vec3(t+y.y,y.x+y.z,t-y.y);c=max(c,0.);return c/max(1.-max(c.r,max(c.g,c.b)),.015);}
void resolveHistory(){vec2 n=uPartN.xy,px=uPartN.zw,nh=vec2(textureSize(uH,0)),ph=1./nh,rr=nh*px;
 // the sample nearest this pixel, and how far off it stands, in pixels of the large picture
 vec2 sp=(uv+uJit)*n,ce=floor(sp)+.5,d0=ce-sp,su=ce*px,e=d0*rr;vec4 c=texture(uC,AT(su));vec3 m=a_(c.rgb),m1=m,m2=m*m,lo=m,hi=m;float own=c.a,la=c.a,w=exp(-uUp.x*dot(e,e)),ws=w;vec3 cur=m*w;
 #ifdef HQ
 const int K=8;vec2 D[8]=vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(1,1),vec2(-1,1),vec2(1,-1),vec2(-1,-1));
 #else
 const int K=4;vec2 D[4]=vec2[4](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1));
 #endif
 float z=texture(uZ,su).r,al[4],ha=la;vec2 zo=vec2(0.);
 for(int i=0;i<K;i++){vec4 t=texture(uC,AT(su+D[i]*px));vec3 y=a_(t.rgb);m1+=y;m2+=y*y;lo=min(lo,y);hi=max(hi,y);own=min(own,t.a);ha=max(ha,t.a);if(i<4)al[i]=t.a;e=(d0+D[i])*rr;w=exp(-uUp.x*dot(e,e));cur+=y*w;ws+=w;}
 // whose movement is it, at an edge? That of whatever is nearest. Where all of it is of one colour there is no edge that could be seen, and nobody asks how far away it lies
 vec3 flat_=hi-lo;if(ha!=own||max(flat_.x,max(flat_.y,flat_.z))>.012)for(int i=0;i<4;i++){float q=texture(uZ,su+D[i]*px).r;if(q<z){z=q;zo=D[i]*px;la=al[i];}}
 float N=float(K+1);m1/=N;vec3 sd=sqrt(max(m2/N-m1*m1,0.));cur/=ws;
 int id=int(la*32.+.5);if(own<.01||uK<=0.||(id<32&&id>12)){o=vec4(SOFT,0.);return;}
 vec4 ndc=vec4((su+zo)*2.-1.,z*2.-1.,1.),q;float body=0.;
 if(id<32){body=1.;vec4 w=uIVP*ndc;q=uPVP*(uMv[id-1]*vec4(w.xyz/w.w,1.));}
 else if(la>1.5){int k=int(la+.5)-${TRACK};ivec2 t=ivec2(k%200*2,k/200);vec4 w=uIVP*ndc,d=vec4(texelFetch(uMvT,t,0))/32767.;vec3 s=vec3(texelFetch(uMvT,t+ivec2(1,0),0).xyz)/8192.,e=w.xyz/w.w-uMvO;q=uPVP*vec4(e+2.*cross(d.xyz,cross(d.xyz,e)+d.w*e)+s+uMvO,1.);}
 else q=uRe*ndc;vec2 v=uv+q.xy/q.w*.5+.5-su-zo+uJit;if(any(lessThan(v,vec2(0.)))||any(greaterThan(v,vec2(1.)))||q.w<=0.){o=vec4(SOFT,0.);return;}
 vec3 h;float W;
 {vec2 p=v*nh-.5,f=fract(p);p=floor(p)+.5;vec2 g=1.-f,w0=uUp.w*f*g*g,w3=uUp.w*f*f*g,w1=1.+f*f*((uUp.w+2.)*f-uUp.w-3.),w2=1.-w0-w1-w3,w=w1+w2,t1=(p+w2/w)*ph,t0=(p-1.)*ph,t3=(p+2.)*ph;vec4 mid=texture(uH,t1);W=mid.a;
  vec4 a=vec4(texture(uH,vec2(t1.x,t0.y)).rgb,1.)*w.x*w0.y+vec4(texture(uH,vec2(t0.x,t1.y)).rgb,1.)*w0.x*w.y+vec4(mid.rgb,1.)*w.x*w.y+vec4(texture(uH,vec2(t3.x,t1.y)).rgb,1.)*w3.x*w.y+vec4(texture(uH,vec2(t1.x,t3.y)).rgb,1.)*w.x*w3.y;h=max(a.rgb/a.a,0.);}
 float mv=length((v-uv)*nh);vec3 y=a_(h),sl=(sd*uUq.x+uUq.y)*(1.-body)*(1.-clamp(mv*uUq.z,0.,1.)),a=max(lo,m1-sd*mix(1.15,.85,body))-sl,b=min(hi,m1+sd*mix(1.15,.85,body))+sl,cc=(a+b)*.5,ex=max((b-a)*.5,1e-4),d=y-cc,r=abs(d/ex);float mx=max(r.x,max(r.y,r.z));if(mx>1.){y=cc+d/mx;W/=mx;}
 float k=uK*mix(1.,.86,clamp(mv*.12,0.,1.))*mix(1.,uUq.w,body);W=min(W,uUp.y*k/(1.-k));
 float fr=clamp(W*uUp.z,0.,1.);if(fr<1.)cur=mix(a_(SOFT),cur,fr);
 o=vec4(b_(mix(y,cur,ws/(W+ws))),W+ws);if(!(o.r>=0.))o=vec4(SOFT,0.);}
void main(){resolveHistory();history=o;}`;
// ─── bloom
const FS_DOWN = `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform float uFirst;vec3 s(vec2 p){return min(texture(uC,p).rgb,vec3(40.));}
void main(){vec2 e=1./vec2(textureSize(uC,0));vec3 a=s(uv+e*vec2(-1,-1)),b=s(uv+e*vec2(1,-1)),c=s(uv+e*vec2(-1,1)),d=s(uv+e*vec2(1,1));vec3 r;
 if(uFirst>.5){a/=1.+max(a.r,max(a.g,a.b));b/=1.+max(b.r,max(b.g,b.b));c/=1.+max(c.r,max(c.g,c.b));d/=1.+max(d.r,max(d.g,d.b));r=(a+b+c+d)*.25;r/=max(1.-max(r.r,max(r.g,r.b)),.02);}else{
  vec3 m=s(uv),f=s(uv+e*vec2(-2,0)),g=s(uv+e*vec2(2,0)),h=s(uv+e*vec2(0,-2)),i=s(uv+e*vec2(0,2));
  r=(a+b+c+d)*.125+m*.125+(f+g+h+i)*.09375;
 }
 if(!(r.r>=0.&&r.g>=0.&&r.b>=0.))r=vec3(0);o=vec4(r,1.);}`;
// A separable 1:2:1 tent on a linearly sampled image gives the four
// texels around the fractional position f weights (1-f, 2-f, 1+f, f)/4.
// Pair adjacent weights into one bilinear fetch along each axis. This
// keeps the same footprint even for odd sizes and clamped borders.
const FS_UP = `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform float uK;
void main(){
 vec2 n=vec2(textureSize(uC,0)),p=uv*n-.5,f=fract(p),center=floor(p)+.5;
 vec2 a=3.-2.*f,b=1.+2.*f,lo=(center-(1.-f)/a)/n,hi=(center+1.+f/b)/n;
 vec3 top=texture(uC,lo).rgb*a.x+texture(uC,vec2(hi.x,lo.y)).rgb*b.x;
 vec3 bot=texture(uC,vec2(lo.x,hi.y)).rgb*a.x+texture(uC,hi).rgb*b.x;
 o=vec4((top*a.y+bot*b.y)/16.*uK,1.);
}`;
// The same glow for a phone, in one step where those take eleven: the picture at a quarter of its size, its mips, and here five of them on one another, each through the
// tent above. Half the time of the many small passes went into beginning and ending them
const FS_GLOW = `in vec2 uv;out vec4 o;uniform sampler2D uC;
vec3 t(int l){vec2 n=vec2(textureSize(uC,l)),p=uv*n-.5,f=fract(p),center=floor(p)+.5,a=3.-2.*f,b=1.+2.*f,lo=(center-(1.-f)/a)/n,hi=(center+1.+f/b)/n;float k=float(l);
 return ((textureLod(uC,lo,k).rgb*a.x+textureLod(uC,vec2(hi.x,lo.y),k).rgb*b.x)*a.y+(textureLod(uC,vec2(lo.x,hi.y),k).rgb*a.x+textureLod(uC,hi,k).rgb*b.x)*b.y)/16.;}
void main(){o=vec4(t(1)*.85+t(2)*.8075+t(3)*.8075+t(4)*.888,1.);}`;
// …and both in one pass: this picture at a quarter of its size, and beside it the wide glow gathered from the mips of the last picture's quarter (uP). The wide part
// is one picture late, which nobody sees of something that soft; the quarter itself, which lies close round a light, is this picture's (FS_LAST adds the two)
const FS_DOWN2 = `in vec2 uv;layout(location=0) out vec4 o;layout(location=1) out vec4 wide;uniform sampler2D uC;uniform sampler2D uP;vec3 s(vec2 p){return min(texture(uC,p).rgb,vec3(40.));}
vec3 t(int l){vec2 n=vec2(textureSize(uP,l)),p=uv*n-.5,f=fract(p),center=floor(p)+.5,a=3.-2.*f,b=1.+2.*f,lo=(center-(1.-f)/a)/n,hi=(center+1.+f/b)/n;float k=float(l);
 return ((textureLod(uP,lo,k).rgb*a.x+textureLod(uP,vec2(hi.x,lo.y),k).rgb*b.x)*a.y+(textureLod(uP,vec2(lo.x,hi.y),k).rgb*a.x+textureLod(uP,hi,k).rgb*b.x)*b.y)/16.;}
void main(){vec2 e=1./vec2(textureSize(uC,0));vec3 a=s(uv+e*vec2(-1,-1)),b=s(uv+e*vec2(1,-1)),c=s(uv+e*vec2(-1,1)),d=s(uv+e*vec2(1,1));
 a/=1.+max(a.r,max(a.g,a.b));b/=1.+max(b.r,max(b.g,b.b));c/=1.+max(c.r,max(c.g,c.b));d/=1.+max(d.r,max(d.g,d.b));vec3 r=(a+b+c+d)*.25;r/=max(1.-max(r.r,max(r.g,r.b)),.02);
 if(!(r.r>=0.&&r.g>=0.&&r.b>=0.))r=vec3(0);o=vec4(r,1.);wide=vec4(t(1)*.85+t(2)*.8075+t(3)*.8075+t(4)*.888,1.);}`;
// ─── grade + tonemap. GLSL_GRADE: where the picture is read (bent), and from the colour of the scene there to the colour on the screen (grade; gk: how strong the grain is)
const GLSL_GRADE = `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform sampler2D uB;uniform sampler2D uB2;uniform sampler2D uZ;uniform vec2 uNF;uniform float uExp;uniform vec4 uDof;uniform float uSat;uniform vec4 uFade;uniform float uHurt;uniform float uT;uniform float uAb;uniform vec3 uRad;uniform float uBK;uniform float uHeat;uniform sampler2D uCau;uniform float uCon;uniform vec3 uTs;uniform vec3 uTh;
float lz(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 tm(vec3 x){ // AgX-like curve in a rotated space
 const mat3 A=mat3(.842479,.0423282,.0423757,.0784336,.878469,.0784336,.0792237,.0791661,.879143);const mat3 B=mat3(1.19688,-.0528968,-.0529716,-.0980209,1.1519,-.0980434,-.0990297,-.0989612,1.15107);
 x=A*x;x=clamp((log2(max(x,1e-6))+12.47393)/16.5,0.,1.);vec3 x2=x*x,x4=x2*x2;x=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;
 float l=dot(x,vec3(.2126,.7152,.0722));x=l+(x-l)*1.28;x=pow(max(x,0.),vec3(1.22));return clamp(B*x,0.,1.);}
vec2 bent(){vec2 u_=uv;if(uHeat>0.){float z=lz(texture(uZ,uv).r);vec2 w=texture(uCau,vec2(uv.x*2.2,uv.y*1.3-uT*.22)).ba+texture(uCau,vec2(uv.x*5.1+.3,uv.y*2.7-uT*.41)).ab*.5-.75;u_+=w*uHeat*.0075*smoothstep(3.,16.,z);}return u_;}
vec3 grade(vec3 col,vec2 u_,float r2,float gk){
 #define uv u_
 if(uRad.z>0.){vec3 s=col;for(int i=1;i<6;i++)s+=texture(uC,uv+(uRad.xy-uv)*uRad.z*float(i)*.02).rgb;col=s/6.;}
 if(uDof.z>0.){float z=lz(texture(uZ,uv).r);float k=clamp((abs(z-uDof.x)-uDof.y)/max(uDof.y,.1)*.6,0.,1.)*uDof.z;
 #ifdef GLOWM
 vec3 b1=(texture(uB,uv).rgb+textureLod(uB2,uv,0.).rgb)*.25;
 #else
 vec3 b1=texture(uB,uv).rgb*.25;
 #endif
 col=mix(col,b1,k);}

 #ifdef GLOWM
 vec3 bl=textureLod(uB2,uv,0.).rgb*1.75+texture(uB,uv).rgb*.75; // the quarter picture (uB2), and what was gathered from its mips (uB)
 #else
 vec3 bl=texture(uB2,uv).rgb;
 #endif
 col=mix(col,bl*.21,uBK*2.2);col*=uExp;col=mix(col,col*vec3(1.25,.45,.42),uHurt*smoothstep(.05,.5,r2)*1.2);
 col*=1.-smoothstep(.12,.95,r2*1.6)*.42;col=tm(col);
 // split tone: cold ink in the shadows, bone in the lights
 float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,uSat);col+=uTs*(1.-l)*(1.-l)+uTh*l*l;col+=2.*uCon*col*(1.-col)*(col-.3); // steeper round the middle, and the dark end stays open
 vec3 p3=fract(vec3(gl_FragCoord.xyx+floor(uT*24.)*vec3(17.,59.,17.))*.1031);p3+=dot(p3,p3.yzx+33.33);float g=fract((p3.x+p3.y)*p3.z)-.5;col+=g*.018*(1.-l*.6)*gk;return mix(col,uFade.rgb,uFade.a);
 #undef uv
}
`;
// …into a picture of its own, for FS_FXAA: only where no history is kept, and for a picture that is to stand alone (R.noTaa)
const FS_GRADE = GLSL_GRADE + `void main(){vec2 u=bent(),c=u-.5;float r2=dot(c,c);vec3 col=texture(uC,u).rgb;if(uAb>0.){vec2 ab=c*r2*uAb;col.r=texture(uC,u+ab).r;col.b=texture(uC,u-ab).b;}col=grade(col,u,r2,1.);o=vec4(clamp(col,0.,1.),dot(col,vec3(.299,.587,.114)));}`;
// …and straight onto the screen, with what FS_KEEN did after it in a second picture as large as the screen: one pass, and one stored picture, fewer. The steps of an edge are
// smoothed and every point is pushed away from its neighbours first, on the picture as the history gives it, in numbers that run as the screen's own do: nr is tm() for a
// grey to within a few parts in a hundred, x/(x+.3) of the light to the power of 7/8, with the light and the dark corners in it, and bk goes back. So the bright end has
// as little room to be pushed into as it had after the grade. Then the colour, as before. The grain is
// laid on after the sharpening now, so it is made as strong as the sharpening used to leave it (a point less w of each of four neighbours, over 1 - 4w)
const FS_LAST = GLSL_GRADE + `uniform float uSh;float ex;vec3 nr(vec3 c){vec3 r=sqrt(max(c,0.)*ex),x=r*sqrt(r)*sqrt(sqrt(r));return x/(x+.3);}vec3 bk(vec3 p){p=min(p,.9995);return pow(.3*p/(1.-p),vec3(1.142857))/ex;}vec3 wd(vec3 p){return clamp(mix(vec3(dot(p,vec3(.299,.587,.114))),p,1.25),0.,1.);}
void main(){vec2 u=bent(),e=1./vec2(textureSize(uC,0)),v=u-.5;float r2=dot(v,v);ex=uExp*(1.-smoothstep(.12,.95,r2*1.6)*.42);vec3 h=texture(uC,u).rgb,m=nr(h),a=nr(texture(uC,u+vec2(0.,-e.y)).rgb),b=nr(texture(uC,u+vec2(0.,e.y)).rgb),c=nr(texture(uC,u+vec2(-e.x,0.)).rgb),d=nr(texture(uC,u+vec2(e.x,0.)).rgb);
 const vec3 Y=vec3(.299,.587,.114);float my=dot(m,Y);vec2 g=vec2(dot(d-c,Y),dot(b-a,Y));float l=length(g);
 if(l>.06){vec2 t=vec2(-g.y,g.x)/l*e;vec3 p=nr(textureLod(uC,u+t,0.).rgb),q=nr(textureLod(uC,u-t,0.).rgb);float s=(dot(p,Y)-my)*(my-dot(q,Y));m=mix(m,(p+q)*.5,.75*smoothstep(0.,.0009,s));}
 // how far it may be pushed is asked of the colours as tm() spreads them, a quarter wider: a red that the screen shows with no blue in it is not pushed at all, as before
 vec3 wa=wd(a),wb=wd(b),wc=wd(c),wd_=wd(d),wm=wd(m),lo=min(min(wa,wb),min(wc,wd_)),hi=max(max(wa,wb),max(wc,wd_)),k=min(min(lo,wm)/(4.*hi+1e-3),(1.-max(hi,wm))/(4.001-4.*lo));float w=min(min(k.r,min(k.g,k.b)),.1875)*uSh;
 vec3 col=bk((m-w*(a+b+c+d))/(1.-4.*w)),dl=col-h;
 // the red and the blue are read a little to the side, and sharpened by as much as the middle is
 if(uAb>0.){vec2 ab=v*r2*uAb;col.r=max(texture(uC,u+ab).r+dl.r,0.);col.b=max(texture(uC,u-ab).b+dl.b,0.);}
 col=grade(col,u,r2,sqrt(1.+4.*w*w)/(1.-4.*w));o=vec4(clamp(col,0.,1.),1.);}`;
// The last step to the screen where several pictures were put together before it (TAA, TSR). What moves on its own has no such past: where an edge steps from one row to
// the next, the pixel is brighter than one neighbour along the edge and darker than the other, and takes the middle of the two. A small light is brighter than both and is
// left alone. Then every pixel is pushed away from its four neighbours as far as their own range allows and no farther, so nothing rings
const FS_KEEN = `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform float uSh;void main(){vec2 e=1./vec2(textureSize(uC,0));vec4 m=texture(uC,uv),a=texture(uC,uv+vec2(0.,-e.y)),b=texture(uC,uv+vec2(0.,e.y)),c=texture(uC,uv+vec2(-e.x,0.)),d=texture(uC,uv+vec2(e.x,0.));
 vec2 g=vec2(d.a-c.a,b.a-a.a);float l=length(g);
 if(l>.06){vec2 t=vec2(-g.y,g.x)/l*e;vec4 p=textureLod(uC,uv+t,0.),q=textureLod(uC,uv-t,0.);float s=(p.a-m.a)*(m.a-q.a);m=mix(m,(p+q)*.5,.75*smoothstep(0.,.0009,s));}
 vec3 lo=min(min(a,b),min(c,d)).rgb,hi=max(max(a,b),max(c,d)).rgb,k=min(min(lo,m.rgb)/(4.*hi+1e-3),(1.-max(hi,m.rgb))/(4.001-4.*lo));float w=min(min(k.r,min(k.g,k.b)),.1875)*uSh;o=vec4((m.rgb-w*(a+b+c+d).rgb)/(1.-4.*w),1.);}`;
// The same where every picture stands alone (tier 0): FXAA, but for what is brighter or darker than both its neighbours along the edge, which is a small light and would become a cross
const FS_FXAA = `in vec2 uv;out vec4 o;uniform sampler2D uC;uniform float uSh;void main(){vec2 e=1./vec2(textureSize(uC,0));vec4 m=texture(uC,uv);float a=texture(uC,uv+e*vec2(-1,-1)).a,b=texture(uC,uv+e*vec2(1,-1)).a,c=texture(uC,uv+e*vec2(-1,1)).a,d=texture(uC,uv+e*vec2(1,1)).a;float mn=min(m.a,min(min(a,b),min(c,d))),mx=max(m.a,max(max(a,b),max(c,d)));vec3 r=m.rgb;
 if(mx-mn>max(.035,mx*.11)){vec2 dir=vec2(-((a+b)-(c+d)),((a+c)-(b+d)));float re=max((a+b+c+d)*.03125,.0078);float rc=1./(min(abs(dir.x),abs(dir.y))+re);dir=clamp(dir*rc,-8.,8.)*e;vec4 p=texture(uC,uv+dir*(1./3.-.5)),q=texture(uC,uv+dir*(2./3.-.5));vec3 A=.5*(p+q).rgb;vec3 B=A*.5+.25*(texture(uC,uv-dir*.5).rgb+texture(uC,uv+dir*.5).rgb);float lb=dot(B,vec3(.299,.587,.114));r=mix(r,(lb<mn||lb>mx)?A:B,smoothstep(-.0009,0.,(p.a-m.a)*(m.a-q.a)));}
 else{vec3 s=texture(uC,uv+e*vec2(0,-1)).rgb+texture(uC,uv+e*vec2(0,1)).rgb+texture(uC,uv+e*vec2(1,0)).rgb+texture(uC,uv+e*vec2(-1,0)).rgb;r=clamp(r+(r*4.-s)*uSh,0.,1.);}o=vec4(r,1.);}`;
