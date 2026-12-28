// ───────────────────────── procedural textures, painted on the GPU at load ─────────────────────────
// tiling detail layers: rg = tangent normal, b = height/cavity, a = roughness offset. The numbers are written into every mesh: only ever add at the end.
// Grain runs along a part's own Y; the baker can turn it to X or Z (GRAIN_X, GRAIN_Z in baker/mats.h).
const LAYERS = [
  'STONE',
  'SAND',
  'BONE',
  'IRON',
  'BRASS',
  'CLOTH',
  'LEATHER',
  'SKIN',
  'SLIME',
  'REEF',
  'WOOD',
  'NACRE',
  'MAIL',
  'KELP',
  'ROPE',
  'FLESH',
  'GLASS',
  'FISHSKIN',
  'WAX',
  'TAR',
  'GILT',
  'BARNACLE',
  'NET',
  'SLAG',
  'SOOT',
  'VELVET',
  'WOOL',
  'IVORY',
  'MARROW',
  'MOSS',
  'LEAF',
  'OILSKIN',
  'SILVER',
  'MEMBRANE',
  'PLASTER',
  'SCALE',
];
// how strongly each layer dents the surface, and which keep their height unmixed because the shader cuts or lights by it
const LAYER_N = [3.2, 2.2, 2.6, 2.6, 2.0, 2.4, 2.4, 2.4, 2.4, 3.2, 2.8, 1.2, 3.4, 2.2, 2.6, 2.4].concat([
  0.9, 2.4, 1.6, 2.0, 1.5, 4.2, 3.0, 3.6, 2.6, 1.5, 3.2, 1.1, 4.4, 3.4, 2.6, 2.6, 1.7, 1.7, 2.2, 3.0,
]);
const LAYER_RAW = { 16: 2, 18: 2, 19: 2, 20: 2, 21: 2, 22: 1, 23: 1, 25: 2, 28: 1, 29: 2, 32: 2, 33: 2, 34: 2 }; // 1: height as it is, 2: the painter gives the cavity itself
// what the surface does with light beyond the usual: [coat (a clear wet skin over it), fuzz (velvet, wool, moss), through (light passes from behind), kind: 1 cut-out net, 2 glowing cracks, 3 mother of pearl]
const LAYER_K = new Float32Array(48 * 4);
// the colour that gathers in the depths of each layer (multiplies the paint there): blood in marrow, red clay under gold leaf
const LAYER_T = new Float32Array(48 * 3).fill(1);
for (const [i, ...k] of [
  [5, 0, 1, 0, 0],
  [11, 0, 0, 0, 3],
  [13, 0, 1, 0, 0],
  [16, 0.8, 0, 1, 0],
  [17, 0.25, 0, 0.9, 0],
  [18, 0.45, 0, 0.35, 0],
  [19, 1, 0, 0, 0],
  [22, 0, 0.4, 0, 1],
  [23, 0, 0, 0, 2],
  [24, 0, 0.25, 0, 0],
  [25, 0, 2.6, 0, 0],
  [26, 0, 1.5, 0, 0],
  [27, 0.25, 0, 0.12, 0],
  [28, 0, 0, 0.15, 0],
  [29, 0, 1.4, 0.2, 0],
  [30, 0.2, 0.1, 0.6, 0],
  [31, 0.7, 0, 0, 0],
  [33, 1, 0, 0.8, 0],
  [35, 0.6, 0, 0, 0],
])
  LAYER_K.set(k, i * 4);
for (const [i, ...k] of [
  [10, 0.86, 0.72, 0.6],
  [17, 0.95, 0.62, 0.36],
  [18, 1, 0.8, 0.55],
  [20, 0.55, 0.16, 0.09],
  [21, 0.62, 0.55, 0.72],
  [26, 0.75, 0.8, 0.95],
  [27, 0.7, 0.45, 0.25],
  [28, 0.85, 0.24, 0.2],
  [29, 0.5, 0.75, 0.45],
  [30, 0.6, 0.85, 0.5],
  [31, 0.8, 0.6, 0.42],
  [32, 0.42, 0.3, 0.34],
  [33, 0.72, 0.16, 0.2],
  [34, 0.6, 0.55, 0.48],
  [35, 0.6, 0.65, 0.8],
])
  LAYER_T.set(k, i * 3);
const GLSL_TILE = `
uint hu(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v.x^v.y*31u;}
vec2 h2(ivec2 p,int per,int s){ivec2 q=ivec2((p.x%per+per)%per,(p.y%per+per)%per);uint h=hu(uvec2(q.x+s*131,q.y+s*57));return vec2(float(h&0xffffu),float(h>>16u))/65535.;}
float vn(vec2 p,int per,int s){ivec2 i=ivec2(floor(p));vec2 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
 vec2 a=h2(i,per,s)*2.-1.,b=h2(i+ivec2(1,0),per,s)*2.-1.,c=h2(i+ivec2(0,1),per,s)*2.-1.,d=h2(i+ivec2(1,1),per,s)*2.-1.;
 return mix(mix(dot(a,f),dot(b,f-vec2(1,0)),u.x),mix(dot(c,f-vec2(0,1)),dot(d,f-vec2(1,1)),u.x),u.y)*1.3;}
float fb(vec2 u,int per,int o,int s){float a=.5,r=0.;for(int i=0;i<o;i++){r+=a*vn(u*float(per),per,s+i);per*=2;a*=.5;}return r;}
float fb2(vec2 u,ivec2 per,int o,int s){float a=.5,r=0.;for(int i=0;i<o;i++){vec2 p=u*vec2(per);ivec2 c=ivec2(floor(p));vec2 f=fract(p),w=f*f*(3.-2.*f);
 #define HH(q) (h2(ivec2((q.x%per.x+per.x)%per.x,(q.y%per.y+per.y)%per.y),4096,s+i).x*2.-1.)
 r+=a*mix(mix(HH((c)),HH((c+ivec2(1,0))),w.x),mix(HH((c+ivec2(0,1))),HH((c+ivec2(1,1))),w.x),w.y);per*=2;a*=.5;}return r;}
vec3 vor(vec2 p,int per,int s,float j){ivec2 i=ivec2(floor(p));vec2 f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 h=h2(i+ivec2(x,y),per,s);vec2 r=vec2(x,y)+.5+(h-.5)*j-f;float d=length(r);if(d<a){b=a;a=d;id=h.x;}else if(d<b)b=d;}return vec3(a,b,id);}
float scr(vec2 u,int s,float ang,float w){vec2 q=vec2(u.x*3.+u.y*ang,u.y*24.);float n=fb2(vec2(u.x+u.y*ang*0.+vn(u*3.,3,s)*.02,u.y),ivec2(4,96),2,s);return smoothstep(.32,.5,n);}`;
const FS_DETAIL_H =
  GLSL_TILE +
  `
in vec2 uv;out vec4 o;uniform int uL;
void main(){vec2 u=uv;float h=.5,r=.5;
 if(uL==0){vec3 v=vor(u*5.+fb(u,4,3,3)*.8,5,1,1.);float cr=smoothstep(.0,.09,v.y-v.x);float n=fb(u,6,6,2);vec3 p=vor(u*28.,28,9,1.);h=.55+n*.75-(1.-cr)*.35-smoothstep(.35,.1,p.x)*.16*step(.45,p.z);r=.5+n*.4;}
 else if(uL==1){float w=fb(u,3,3,4);float a=sin((u.y*9.+w*1.1+sin(u.x*TAU)*.18)*TAU);h=.5+.30*(1.-abs(a))*(.7+.6*fb(u,5,2,8))+fb(u,48,3,5)*.22+fb(u,7,3,6)*.25;r=.55+fb(u,24,3,6)*.5;}
 else if(uL==2){float n=fb2(u,ivec2(6,72),4,3);vec3 p=vor(u*vec2(20.,20.),20,5,1.);h=.5+n*.42+fb(u,5,4,1)*.35-smoothstep(.28,.05,p.x)*.4*step(.55,p.z);r=.5+n*.4;}
 else if(uL==3){vec3 v=vor(u*9.,9,2,1.);float d=smoothstep(.0,.75,v.x);vec3 p=vor(u*46.,46,3,1.);float pit=smoothstep(.34,.08,p.x)*step(.62,p.z);float s=scr(u,4,0.,1.)*.5+scr(u.yx,7,0.,1.)*.4;h=.5+d*.22+fb(u,20,4,5)*.30-pit*.36-s*.20;r=.45+fb(u,9,4,8)*.8+pit*.35-s*.25;}
 else if(uL==4){vec3 p=vor(u*38.,38,3,1.);float pit=smoothstep(.30,.06,p.x)*step(.72,p.z);float s=scr(u,14,0.,1.)*.5+scr(u.yx,17,0.,1.)*.35;h=.5+fb(u,7,5,5)*.35-pit*.4-s*.16;r=.45+fb(u,8,4,3)*.9+pit*.4;}
 else if(uL==5){vec2 q=u*44.+vec2(fb(u,8,2,1),fb(u,8,2,2))*.5;ivec2 c=ivec2(floor(q));vec2 f=fract(q)-.5;bool ov=((c.x+c.y)&1)==0;float a=ov?abs(f.x):abs(f.y),b=ov?abs(f.y):abs(f.x);float th=sqrt(max(0.,1.-a*a*3.6))*(1.-b*b*1.5);float sl=h2(ov?ivec2(c.x,0):ivec2(0,c.y),44,3).x;h=.18+th*.5*(.75+.5*sl)+fb(u,6,4,9)*.4;r=.6+fb(u,30,2,4)*.4;}
 else if(uL==6){vec3 v=vor(u*24.+fb(u,12,2,7)*1.2,24,1,1.);h=.45+smoothstep(.0,.35,v.y-v.x)*.38+fb(u,5,4,3)*.55+fb(u,60,2,2)*.12;r=.45+fb(u,9,3,2)*.6;}
 else if(uL==7){vec3 v=vor(u*30.+fb(u,10,3,7)*2.2,30,1,1.);float vn1=abs(fb(u,4,4,8));float vein=smoothstep(.045,.0,vn1);h=.42+smoothstep(.0,.3,v.y-v.x)*.22+fb(u,8,4,3)*.45+vein*.26;r=.42+fb(u,14,3,2)*.6;}
 else if(uL==8){vec3 v=vor(u*13.+fb(u,6,2,2),13,1,1.);float b=1.-smoothstep(.05,.5,v.x);h=.35+b*b*.38*step(.25,v.z)+fb2(u,ivec2(26,5),4,3)*.32+fb(u,40,2,3)*.12;r=.35+fb(u,10,3,4)*.6;}
 else if(uL==9){vec3 v=vor(u*15.+fb(u,8,2,2)*.7,15,1,1.);vec3 w=vor(u*34.,34,6,1.);h=.2+smoothstep(.0,.45,v.y-v.x)*.4+smoothstep(.05,.4,w.x)*.24+fb(u,9,4,4)*.4;r=.6+fb(u,20,2,3)*.5;}
 else if(uL==10){float n=fb2(u,ivec2(64,3),4,3);float g=sin((u.x*14.+fb2(u,ivec2(5,2),3,6)*2.4)*TAU);float cr=smoothstep(.42,.6,fb2(u,ivec2(36,2),3,11));h=.5+n*.45+g*.10-cr*.5;r=.6+n*.4;}
 else if(uL==11){float w=fb(u,3,4,1);float g=sin((u.y*16.+w*3.2)*TAU);h=.5+g*.10+fb(u,10,4,3)*.18;vec3 v=vor(u*9.+w,9,1,1.);h-=smoothstep(.05,.0,v.y-v.x)*.30*step(.6,v.z);r=.4+fb(u,8,3,4)*.5;}
 else if(uL==12){vec2 q=u*vec2(20.,24.);h=0.;for(int k=0;k<4;k++){vec2 off=vec2(k&1,k>>1)*vec2(.5,.5);vec2 g=q+off;vec2 c=floor(g);vec2 f=fract(g)-.5;f.x*=1.;float e=abs(length(f*vec2(1.,1.12))-.40);float ring=sqrt(max(0.,1.-pow(e/.125,2.)));float tilt=((k==0||k==3)?f.y:-f.y)*.5+.5;h=max(h,ring*(.45+.5*tilt));}h=h*.9+fb(u,8,3,2)*.12;r=.45+fb(u,12,3,5)*.6;}
 else if(uL==13){float n=fb2(u,ivec2(30,4),4,3);vec3 v=vor(u*vec2(11.,11.),11,3,1.);h=.42+n*.40+smoothstep(.35,.05,v.x)*.30*step(.6,v.z)+fb(u,6,3,2)*.3;r=.38+fb(u,9,4,2)*.7;}
 else if(uL==14){float a=(u.x+u.y)*18.;float s=abs(sin(a*PI));float n=fb2(vec2(fract(u.x-u.y),fract(u.x+u.y)),ivec2(90,6),3,2);h=.2+s*.45+n*.35;r=.7;}
 else {float n=fb2(u+vec2(0.,fb(u,3,2,2)*.12),ivec2(38,3),4,3);float f2=abs(fb(u,5,4,6));h=.42+n*.42+smoothstep(.12,.0,f2)*.28+fb(u,9,3,8)*.25;r=.35+fb(u,12,3,3)*.6;}
 o=vec4(clamp(h,0.,1.),clamp(r,0.,1.),0.,1.);}`;
// the second set, painted by a program of its own so neither takes long to compile
const FS_DETAIL_H2 =
  GLSL_TILE +
  `
in vec2 uv;out vec4 o;uniform int uL;
// nearest cell with the vector to it: xy offset, z distance, w id
vec4 vod(vec2 p,int per,int s,float j){ivec2 i=ivec2(floor(p));vec2 f=fract(p);vec4 b=vec4(0.,0.,9.,0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 h=h2(i+ivec2(x,y),per,s);vec2 r=vec2(x,y)+.5+(h-.5)*j-f;float d=length(r);if(d<b.z)b=vec4(-r,d,h.x);}return b;}
float line(float x,float w){return smoothstep(w,0.,abs(x));}
void main(){vec2 u=uv;float h=.5,r=.5,k=.5;
 if(uL==16){ // old bottle glass: sweep of the blower's pipe, seeds of trapped air
  float w=fb(u,3,3,1);vec3 v=vor(u*vec2(19.,19.),19,3,1.),v2=vor(u*vec2(43.,43.),43,8,1.);float a=smoothstep(.24,.06,v.x)*step(.80,v.z)+.6*smoothstep(.24,.05,v2.x)*step(.84,v2.z);
  h=.5+fb(u,4,3,2)*.7+.10*sin((u.y*5.+w*1.5+sin(u.x*TAU)*.3)*TAU)+a*.30;r=.46+fb(u,7,4,5)*.55+a*.12;k=.5+fb(u,3,3,6)*.25+a*.3;}
 else if(uL==17){ // fish skin stretched to dry: rows of scales, each lapping the next, with growth rings
  vec2 q=u*vec2(16.,24.);float d=9.,id=0.,tt=0.;for(int k=0;k<3;k++){float row=floor(q.y)+1.-float(k);float of=mod(row,2.)*.5;float c=floor(q.x-of)+of+.5;vec2 e=vec2(q.x-c,(q.y-row)*.74);float l=length(e);if(l<.60){d=l/.60;id=h2(ivec2(int(c*2.),int(row)),4096,5).x;tt=e.y;break;}}
  h=.30+.42*(1.-d*d*d)+.05*sin(d*26.)*(1.-d)+tt*.18+fb(u,6,4,3)*.35;r=.42+.22*d+fb(u,18,3,6)*.4+(id-.5)*.12;}
 else if(uL==18){ // wax: runnels that slowed and stopped, a thumbed bloom
  float x=u.x*9.+fb(u,3,3,7)*1.1;int c=int(floor(x));float f=fract(x)-.5;float e=h2(ivec2(c,0),9,4).x;float y=fract(u.y*2.+e*7.3);float run=sqrt(max(0.,1.-f*f*5.2))*smoothstep(0.,.06,y)*smoothstep(1.,.55,y)*(.55+.6*e);
  float bead=smoothstep(.34,.05,length(vec2(f*.62,(y-.10)*2.4)));h=.36+run*.32+bead*.22+fb(u,5,4,2)*.42;r=.42+fb(u,8,4,3)*.5+fb(u,44,2,5)*.12;k=.46+run*.10+bead*.08+fb(u,3,3,8)*.22;}
 else if(uL==19){ // tar: a skin that wrinkled as it slid
  vec2 q=u+vec2(fb(u,3,3,1),fb(u,3,3,9))*.085;float n=fb2(q,ivec2(5,17),4,3);float w=1.-abs(n)*2.6;w=max(w,0.);vec3 v=vor(q*13.,13,2,1.);float b=smoothstep(.30,.10,v.x)*step(.86,v.z);
  h=.34+w*w*.36+b*.30+fb(u,4,3,6)*.40;r=.44+fb(u,7,4,2)*.5+fb(u,60,2,8)*.10*step(.0,fb(u,5,2,7));k=.42+w*w*.16;}
 else if(uL==20){ // gilt: overlapping leaves of gold over crazed gesso
  vec2 q=u*6.+vec2(fb(u,6,3,1),fb(u,6,3,5))*.22;vec2 f=fract(q);ivec2 c=ivec2(floor(q));float t=h2(c,6,3).x;float lap=max(line(f.x-.03,.035),line(f.y-.03,.035));vec3 v=vor(u*30.+fb(u,15,2,4)*.8,30,6,1.);float cr=smoothstep(.07,.0,v.y-v.x);float cm=smoothstep(-.12,.22,fb(u,5,3,8));
  float wr=1.-abs(fb(u+t*.13,18,3,7))*3.;float gone=smoothstep(.17,.23,fb(u,6,5,12)+.25*fb(u,31,2,3));h=.52+lap*.12-cr*cm*.42-gone*.20+max(wr,0.)*.09+fb(u,7,4,2)*.26;r=.40+(t-.5)*.16+max(cr*cm,gone)*.42+fb(u,9,4,3)*.5;k=mix(.56+(t-.5)*.18+lap*.12,.12,max(cr*cm*.9,gone));}
 else if(uL==21){ // barnacles: ribbed cones with a mouth, small ones filling the gaps
  h=.10+fb(u,14,3,2)*.25;r=.62;k=.20+fb(u,20,3,6)*.25;for(int j=0;j<3;j++){int n=j==0?6:j==1?13:27;vec4 v=vod(u*float(n),n,3+j*5,1.);float s=.40+.20*v.w;if(v.w<.28&&j<2)continue;float d=v.z/s;if(d<1.){float an=atan(v.y,v.x);float rib=.5+.5*cos(an*floor(7.+v.w*6.)+v.w*9.);float cone=smoothstep(1.,.36,d)*(.82+.18*rib);float mouth=smoothstep(.36,.20,d);float lid=.38+.18*smoothstep(.06,.0,abs(v.x*cos(v.w*9.)+v.y*sin(v.w*9.)));float z=mix(cone,lid,mouth);float a=(j==0?.86:j==1?.62:.38)*z;if(a>h){h=a+.06;r=.55+.25*rib-.2*mouth;k=mix(.42+.26*cone+.10*rib,.06+.3*step(.5,lid),mouth);}}}h=min(h,1.);}
 else if(uL==22){ // net: twine knotted into diamonds. Height is also the cut-out
  vec2 w=vec2(fb(u,4,3,1),fb(u,4,3,5))*.055;vec2 q=vec2(u.x+u.y,u.x-u.y)*7.+w*vec2(7.);vec2 f=fract(q)-.5;float wd=.085;float a=abs(f.x)/wd,b=abs(f.y)/wd;float ta=.5+.5*sin((f.y+f.x*.7)*TAU*7.),tb=.5+.5*sin((f.x+f.y*.7)*TAU*7.);
  float ha=a<1.?sqrt(1.-a*a)*(.70+.24*ta):0.,hb=b<1.?sqrt(1.-b*b)*(.70+.24*tb):0.;float k=length(f*vec2(1.,1.18))/.205;float hk=k<1.?sqrt(1.-k*k)*(.92+.08*sin(atan(f.y,f.x)*3.+k*7.)):0.;h=max(max(ha,hb),hk);r=.66+.2*ta;}
 else if(uL==23){ // cooled lava: ropy plates over deep cracks. The depth of the crack decides how it glows
  vec2 q=u+vec2(fb(u,4,4,1),fb(u,4,4,9))*.10;vec3 v=vor(q*5.,5,6,1.),v2=vor(q*13.,13,4,1.);float c1=smoothstep(.0,.20,v.y-v.x),c2=smoothstep(.0,.13,v2.y-v2.x);float cm=step(.35,fract(v.z*7.));float rope=.5+.5*sin((q.y*15.+fb(u,5,3,3)*3.4+v.z*9.)*TAU);vec3 p=vor(u*48.,48,2,1.);
  float pit=smoothstep(.30,.08,p.x)*step(.62,p.z);h=c1*mix(1.,c2*.72+.28,cm*.8)*(.62+.20*rope*rope+fb(u,9,5,3)*.55-pit*.25);h=.06+h*.94;r=.52+fb(u,10,4,2)*.6-.14*rope;}
 else if(uL==24){ // soot: fur of dust, flakes that curl, threads of cobweb
  vec3 v=vor(u*19.+fb(u,9,3,3)*1.4,19,5,1.);float fl=smoothstep(.0,.22,v.y-v.x)*step(.5,v.z);float th=1.-abs(fb(u,9,4,6))*7.;h=.36+fb(u,12,5,2)*.75+fl*.16+max(th,0.)*.10;r=.72+fb(u,16,3,5)*.4;}
 else if(uL==25){ // velvet: pile, crushed this way and that
  float p=fb(u,4,4,1);float cr=1.-abs(fb(u,6,3,4))*3.2;h=.5+p*.45+max(cr,0.)*.13+fb2(u,ivec2(140,34),3,3)*.30;r=.56+p*.45+fb(u,60,2,7)*.2;k=.5+p*.55+max(cr,0.)*.10;}
 else if(uL==26){ // wool: a fisherman's knit, soaked, with a rope of cable every so often
  vec2 q=u*vec2(24.,30.);float cx=floor(q.x),fx=fract(q.x)-.5;float cb=step(8.,mod(cx,12.));if(cb>.5){float a=(mod(q.x,12.)-10.)*.5;float s=sin(q.y*TAU/10.);float d1=abs(a-s*.5),d2=abs(a+s*.5);float z1=.5+.5*cos(q.y*TAU/10.),z=0.;float s1=max(0.,1.-d1*d1*3.6)*(.66+.34*z1),s2=max(0.,1.-d2*d2*3.6)*(1.-.34*z1);z=max(s1,s2);h=.20+z*.62+.09*sin((q.y*2.6+a*3.)*TAU);}
  else{float a=abs(fx)-.25;float y=q.y-abs(fx)*1.15;float t=fract(y)-.5;h=.16+max(0.,1.-a*a*15.)*(.40+.38*(1.-t*t*3.2));}h+=fb(u,70,2,3)*.22+fb(u,6,3,2)*.24;r=.70+fb(u,20,3,4)*.3;}
 else if(uL==27){ // ivory: engine-turned grain and the long cracks of age, worn smooth
  float g=sin((u.x+u.y)*TAU*24.)*sin((u.x-u.y)*TAU*24.);float n=fb2(u,ivec2(26,2),4,3);float x=u.x*9.+fb(u,2,3,4)*1.3+fb2(u,ivec2(1,24),2,5)*.10;float c=floor(x),e=h2(ivec2(int(c),0),9,8).x,y=fract(u.y+e*5.3);float cr=smoothstep(.045,.0,abs(fract(x)-.5)/(.25+smoothstep(.0,.35,y)*smoothstep(.95,.45,y)))*smoothstep(.0,.10,y)*smoothstep(.62+.3*e,.40+.3*e,y)*step(.38,e);
  h=.58+g*.016+n*.14+fb(u,5,4,1)*.20-cr*.55;r=.42+n*.25+cr*.4+fb(u,9,3,5)*.3;}
 else if(uL==28){ // marrow: honeycomb of bone, rooms behind rooms
  vec2 q=u*9.+vec2(fb(u,5,3,1),fb(u,5,3,2))*1.2;vec3 v=vor(q,9,3,.85),v2=vor(q*2.+7.,18,7,.9),v3=vor(q*4.,36,9,.9);float e=v.y-v.x,e2=v2.y-v2.x,e3=v3.y-v3.x;float w1=smoothstep(.34,.10,e),w2=smoothstep(.24,.05,e2),w3=smoothstep(.22,.04,e3);h=max(w1*(.86+.10*fb(u,20,2,4)),max(w2*.55,w3*.28))+.02;r=.56+.2*w1+fb(u,24,3,3)*.3;}
 else if(uL==29){ // moss: cushions of small stars
  vec3 v=vor(u*8.+fb(u,6,3,2)*.8,8,3,1.);vec4 s=vod(u*46.,46,5,1.);float an=atan(s.y,s.x);float st=smoothstep(.75,.0,s.z)*(.65+.35*cos(an*6.+s.w*TAU));vec4 t=vod(u*81.+.5,81,8,1.);h=.14+.40*(1.-smoothstep(.0,.72,v.x))+st*.34+.16*smoothstep(.6,.0,t.z)+fb(u,9,3,6)*.30;r=.66+.2*st;k=clamp(.10+.55*(1.-smoothstep(.0,.78,v.x))+.30*st+fb(u,7,3,9)*.35,0.,1.);}
 else if(uL==30){ // leaves lapped like shingles, each with a rib and side veins
  vec2 q=u*vec2(8.,12.);h=.08;r=.5;for(int k=0;k<4;k++){float row=floor(q.y)+1.-float(k);float of=mod(row,2.)*.5;float c=floor(q.x-of)+of+.5;vec2 e=h2(ivec2(int(c*2.),int(row)),4096,7);if(int(c*2.)<=1||int(c*2.)>=16)e=vec2(.5);vec2 p=vec2(q.x-c,q.y-row+.5+.2*e.y);float a=(e.x-.5)*.7;p=vec2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a));float y=clamp(p.y/2.1+.02,0.,1.);float w=.60*pow(y,.55)*pow(1.-y,.42)*1.75;float d=abs(p.x)/max(w,.001);if(d<1.&&p.y>0.){float rib=smoothstep(.10,.0,d);float sv=.5+.5*cos((p.y*7.5-abs(p.x)*6.)*TAU*.5);h=.34+.30*(1.-d*d)*(.7+.3*y)+rib*.14-.10*pow(sv,6.)+(.24-.07*float(k))+fb(u,16,3,4)*.16;r=.44+.16*sv+(e.x-.5)*.2;break;}}}
 else if(uL==31){ // oilskin: canvas proofed until it creases instead of folding
  h=.5;float a=.42;int n=4;for(int k=0;k<4;k++){vec4 v=vod(u*float(n)+vec2(fb(u,n,2,k),fb(u,n,2,k+9))*.7,n,3+k*7,1.);vec2 d=h2(ivec2(int(v.w*4095.),k),4096,2)-.5;h+=dot(v.xy,d*2.)*a;a*=.62;n*=2;}h+=.05*sin(u.x*TAU*90.)*sin(u.y*TAU*90.);r=.40+fb(u,6,4,3)*.7+(h-.5)*.25;}
 else if(uL==32){ // silver: planished with a hammer, scratched by polishing, tarnish creeping back
  vec3 v=vor(u*17.,17,3,1.);float s=scr(u,24,0.,1.)*.4+scr(u.yx,27,0.,1.)*.3;h=.44+.26*smoothstep(.0,.62,v.x)+fb(u,24,3,5)*.12-s*.12;float t=smoothstep(-.05,.30,fb(u,7,5,8));r=.36+t*.42+s*.06+fb(u,12,3,2)*.25;k=mix(.60,.16,t)+smoothstep(.0,.62,v.x)*.08-s*.05;}
 else if(uL==33){ // membrane: wet skin over branching vessels
  vec2 q=u+vec2(fb(u,3,3,4),fb(u,3,3,8))*.12;float a=abs(fb(q,3,4,1)),b=abs(fb(q,8,3,5)),c=abs(fb(q,19,2,9));float v1=smoothstep(.055,.0,a),v2=smoothstep(.05,.0,b)*.6,v3=smoothstep(.05,.0,c)*.3;h=.36+max(v1,max(v2,v3))*.42+fb(u,6,4,2)*.42;r=.40+fb(u,10,3,3)*.45;k=.60+fb(u,5,4,7)*.30-max(v1,max(v2,v3*1.4))*.36;}
 else if(uL==34){ // limewash and salt: skin of plaster, blistered and fallen in places
  float n=fb(u,5,5,1);vec3 v=vor(u*7.+fb(u,7,3,3)*1.3,7,4,1.);float cr=smoothstep(.05,.0,v.y-v.x)*step(.45,v.z);float fall=smoothstep(.10,.16,n+.35*fb(u,19,3,5));h=.66-fall*.26-cr*.30*(1.-fall)+fb(u,30,4,2)*(.12+.30*fall)+n*.14;r=.62+fall*.12+fb(u,14,3,6)*.25;k=mix(.56+n*.2,.16+fb(u,40,2,8)*.2,max(fall,cr*.8));}
 else { // plates of scale, fish and dragon both: bevelled, keeled, chipped
  vec2 q=u*vec2(10.,14.);for(int k=0;k<3;k++){float row=floor(q.y)+1.-float(k);float of=mod(row,2.)*.5;float c=floor(q.x-of)+of+.5;vec2 e=vec2(q.x-c,(q.y-row)*.66);float l=max(length(e),(abs(e.x)+max(-e.y,0.))*.86);if(l<.58){float d=l/.58;float id=h2(ivec2(int(c*2.)%20,int(row)%14),4096,3).x;h=.24+.44*smoothstep(1.,.72,d)+.12*smoothstep(.16,.0,abs(e.x))*(1.-d)+(e.y)*.34+(id-.5)*.10+fb(u,24,4,2)*.18;r=.40+.24*d+(id-.5)*.22+fb(u,20,3,4)*.3;break;}}}
 o=vec4(clamp(h,0.,1.),clamp(r,0.,1.),clamp(k,0.,1.),1.);}`;
const FS_DETAIL_N = `in vec2 uv;out vec4 o;uniform sampler2D uH;uniform float uS;uniform float uRaw;void main(){vec2 e=1./vec2(textureSize(uH,0));
 #define T(x,y) texture(uH,uv+vec2(x,y)*e).r
 float dx=(T(1,0)-T(-1,0))*2.+(T(1,1)-T(-1,1))+(T(1,-1)-T(-1,-1)),dy=(T(0,1)-T(0,-1))*2.+(T(1,1)-T(1,-1))+(T(-1,1)-T(-1,-1));vec2 n=-vec2(dx,dy)*uS;n/=sqrt(1.+dot(n,n));vec3 h=texture(uH,uv).rgb;
 float bl=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;bl+=texture(uH,uv+vec2(cos(a),sin(a))*(7./512.)).r;}float cv=clamp(.5+(h.r-bl/8.)*1.6,0.,1.);o=vec4(n*.5+.5,uRaw>1.5?h.b:mix(h.r,cv,.6*(1.-uRaw)),h.g);}`;
// each smaller copy remembers how rough the relief was that it can no longer show, as gloss: far wet stone glows evenly instead of glittering
const FS_DETAIL_M = `out vec4 o;uniform sampler2DArray uD;uniform int uLay;uniform int uLv;void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2;vec4 s=vec4(0.);float v=0.;for(int i=0;i<4;i++){vec4 t=texelFetch(uD,ivec3(p+ivec2(i&1,i>>1),uLay),uLv);vec2 n=t.xy*2.-1.;s+=t;v+=dot(n,n);}s*=.25;vec2 m=s.xy*2.-1.;v=max(v*.25-dot(m,m),0.);s.a=min(s.a+min(v*3.2,.30),1.);o=s;}`;
const FS_CAUSTIC =
  GLSL_TILE +
  `in vec2 uv;out vec4 o;float cell(vec2 u,int n,int s){vec2 q=u*float(n)+vec2(fb(u,n/2+1,2,s+3),fb(u,n/2+1,2,s+9))*1.15;ivec2 i=ivec2(floor(q));vec2 f=fract(q);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 r=vec2(x,y)+h2(i+ivec2(x,y),n,s)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
 void main(){float a=cell(uv,7,1),b=cell(uv,13,5);float w=pow(1.-smoothstep(0.,.42,a),3.2)+.45*pow(1.-smoothstep(0.,.45,b),3.);float soft=.5+.9*fb(uv,4,4,20);o=vec4(w*(.55+soft*.6),soft,fb(uv,8,5,31)*.9+.5,fb(uv,16,4,44)*.9+.5);}`;
const TEX = {};
// programs first, so they compile side by side with the rest; the painting itself waits for the first picture (see R.warm)
function texturePrograms(P) {
  const DEF = '#define PI 3.14159265\n#define TAU 6.2831853\n';
  P.detH = new Program('detailH', FSV, DEF + FS_DETAIL_H);
  P.detH2 = new Program('detailH2', FSV, DEF + FS_DETAIL_H2);
  P.detN = new Program('detailN', FSV, FS_DETAIL_N);
  P.detM = new Program('detailM', FSV, FS_DETAIL_M);
  P.cau = new Program('caustic', FSV, DEF + FS_CAUSTIC);
}
function makeTextures(size, P) {
  const n = LAYERS.length,
    lv = floor(Math.log2(size)) + 1;
  const arr = texture({ w: size, h: size, d: n, target: gl.TEXTURE_2D_ARRAY, ifmt: gl.RGBA8, wrap: gl.REPEAT, levels: lv, aniso: 4 });
  const tmp = new Target(size, size, { color: caps.half ? { ifmt: gl.RGBA16F } : { ifmt: gl.RGBA8 }, wrap: gl.REPEAT });
  const fb = gl.createFramebuffer();
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  for (let i = 0; i < n; i++) {
    tmp.bind();
    (i < 16 ? P.detH : P.detH2).use().set('uL', i);
    fsTri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, arr.t, 0, i);
    gl.viewport(0, 0, size, size);
    P.detN
      .use()
      .set('uH', tmp.c)
      .set('uRaw', LAYER_RAW[i] || 0)
      .set('uS', (LAYER_N[i] * size) / 512);
    fsTri();
  }
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr.t);
  for (let l = 1; l < lv; l++) {
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr.t);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_BASE_LEVEL, l - 1); // read one size, write the next
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAX_LEVEL, l - 1);
    const m = max(1, size >> l);
    gl.viewport(0, 0, m, m);
    P.detM.use().set('uD', arr).set('uLv', 0);
    for (let i = 0; i < n; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, arr.t, l, i);
      P.detM.set('uLay', i);
      fsTri();
    }
  }
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr.t);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_BASE_LEVEL, 0);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAX_LEVEL, lv - 1);
  const cs = 512,
    ca = texture({ w: cs, h: cs, ifmt: gl.RGBA8, wrap: gl.REPEAT, levels: 10 });
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ca.t, 0);
  gl.viewport(0, 0, cs, cs);
  P.cau.use();
  fsTri();
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D, ca.t);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.deleteFramebuffer(fb);
  tmp.free();
  TEX.det = arr;
  TEX.cau = ca; // caustic: r web, g soft cloud, b/a tiling noise
}
