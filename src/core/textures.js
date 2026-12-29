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
  'LIME',
  'STEEL',
  'LITTER',
  'SHINGLE',
  'WRACK',
  'CINDER',
  'SINTER',
  'BARK',
  'SALT',
];
// how strongly each layer dents the surface, and which keep their height unmixed because the shader cuts or lights by it
const LAYER_N = [3.2, 2.2, 2.6, 2.6, 2.0, 2.4, 2.4, 2.4, 2.4, 3.2, 2.8, 1.2, 3.4, 2.2, 2.6, 2.4].concat([
  0.9, 2.4, 1.6, 2.0, 1.5, 4.2, 3.0, 2.9, 2.6, 1.5, 3.2, 1.1, 4.4, 3.4, 2.6, 2.6, 1.7, 1.7, 2.2, 3.0, 2.6, 1.2, 2.6, 2.6, 2.6, 2.6, 4.2, 3.6, 3.0,
]);
const LAYER_RAW = { 1: 2, 16: 2, 18: 2, 19: 2, 20: 2, 21: 2, 22: 1, 23: 1, 25: 2, 28: 1, 29: 2, 32: 2, 33: 2, 34: 2, 36: 2, 37: 2, 38: 2, 39: 2, 40: 2, 41: 2, 42: 2, 43: 2, 44: 2 }; // 1: height as it is, 2: the painter gives the cavity itself
// These four are not surfaces but what lies about on one: b is the rank of each piece in the heap and a is its colour (FS_DETAIL_H3).
const isCoat = i => i >= 38 && i <= 41;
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
  [34, 0, 0, 0, 2],
  [35, 0.6, 0, 0, 0],
  [42, 0, 0, 0, 2],
])
  LAYER_K.set(k, i * 4);
for (const [i, ...k] of [
  [0, 0.7, 0.78, 0.62],
  [1, 0.8, 0.78, 0.72],
  [2, 0.74, 0.56, 0.38],
  [3, 1, 0.56, 0.34],
  [4, 0.42, 0.84, 0.7],
  [6, 0.62, 0.46, 0.36],
  [9, 0.74, 0.6, 0.74],
  [10, 0.86, 0.72, 0.6],
  [13, 0.72, 0.92, 0.5],
  [14, 0.72, 0.6, 0.44],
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
  [36, 0.66, 0.66, 0.56],
  [37, 0.6, 0.56, 0.54],
  [42, 0.6, 0.46, 0.38],
  [43, 0.7, 0.42, 0.4],
  [44, 0.62, 0.66, 0.74],
])
  LAYER_T.set(k, i * 3);
const HARD = [0, 1, 2, 3, 4, 9, 10]; // painted by the first program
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
// nearest cell with the vector to it: xy offset, z distance, w id
vec4 vod(vec2 p,int per,int s,float j){ivec2 i=ivec2(floor(p));vec2 f=fract(p);vec4 b=vec4(0.,0.,9.,0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 h=h2(i+ivec2(x,y),per,s);vec2 r=vec2(x,y)+.5+(h-.5)*j-f;float d=length(r);if(d<b.z)b=vec4(-r,d,h.x);}return b;}
// how far to the border between the nearest cell and the next, the same width all along it; and the id of the border
vec2 vob(vec2 p,int per,int s){ivec2 i=ivec2(floor(p)),bi=ivec2(0);vec2 f=fract(p),m=vec2(0.);float d=9.,a=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 r=vec2(x,y)+h2(i+ivec2(x,y),per,s)-f;float e=dot(r,r);if(e<d){d=e;m=r;bi=ivec2(x,y);}}
 float o=h2(i+bi,per,s).x;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 g=bi+ivec2(x,y);vec2 h=h2(i+g,per,s),r=vec2(g)+h-f;if(dot(r-m,r-m)<1e-5)continue;float e=dot(.5*(m+r),normalize(r-m));if(e<a){a=e;id=fract((h.x+o)*7.31);}}return vec2(a,id);}
float line(float x,float w){return smoothstep(w,0.,abs(x));}
// planes that do not quite meet: stone where it broke, hide where it creased
float faces(vec2 p,int per,int s){vec4 v=vod(p,per,s,1.);return dot(v.xy,h2(ivec2(int(v.w*4095.),s),4096,s+2)-.5);}
// scratches every way, each one deepest in the middle
float scratch(vec2 u,int n,int s,float w){vec2 p=u*float(n);ivec2 i=ivec2(floor(p));vec2 f=fract(p);float m=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 h=h2(i+ivec2(x,y),n,s),g=h2(i+ivec2(x,y),n,s+1);float a=g.x*PI,l=.20+.75*g.y;vec2 d=vec2(cos(a),sin(a)),r=f-vec2(x,y)-h;float t=clamp(dot(r,d),-l,l);m=max(m,smoothstep(w,0.,length(r-d*t))*(1.-abs(t)/l)*(.35+.65*fract(g.y*7.)));}return m;}
// long cracks down the grain: n columns, each with one that opens and closes again
float checks(vec2 u,int n,float bend,int s,float some,float w){float x=u.x*float(n)+fb(u,2,3,s)*bend+fb2(u,ivec2(2,18),2,s+1)*.07;vec2 e=h2(ivec2(int(floor(x)),0),n,s+2);float t=fract(u.y+e.x*5.3)/(.25+.65*e.y);float o=t<1.?sin(t*PI):0.;return step(some,fract(e.x*13.7))*smoothstep(w*o+.0005,0.,abs(fract(x)-.5))*step(.02,o);}`;
// Stone, sand, bone, metal, coral and wood. Each is painted from what happened to it, so nothing repeats evenly.
const FS_DETAIL_H =
  GLSL_TILE +
  `
in vec2 uv;out vec4 o;uniform int uL;
void main(){vec2 u=uv;float h=.5,r=.5,k=.5;vec2 w=vec2(fb(u,4,4,3),fb(u,4,4,13));
 if(uL==0){ // stone: it broke along flat faces, scaled off in thin flakes, and opened along a few straight cracks
  float n=fb(u,5,4,2),soft=smoothstep(-.02,.26,fb(u,5,3,41)),lone=smoothstep(-.02,.24,fb(u,3,3,21));vec2 q=u+w*.10,tooth=vec2(fb(u,44,2,6),fb(u,44,2,7));
  float bk=smoothstep(-.16,.14,fb(u,4,3,61)),fc=faces(q*3.,3,1)*.30+faces(q*7.+tooth*.10,7,4)*.40*(.35+.65*bk)+faces(q*16.+tooth*.16,16,8)*.26*bk+faces(q*37.+tooth*.2,37,18)*.10*bk;
  vec2 v=vob(q*3.+tooth*.030,3,1),v2=vob(q*7.+tooth*.045,7,4);float run=lone*step(.30,v.y),cr=pow(max(0.,1.-v.x/(.010+.022*run)),.7)*smoothstep(.0,.35,run),hair=pow(max(0.,1.-v2.x/.020),.7)*step(.62,v2.y)*smoothstep(.02,.20,fb(u,4,3,31));
  float fl=fb(u,6,5,51)+tooth.x*.03,flake=smoothstep(.0,.012,fl)*.5+smoothstep(.15,.162,fl)*.5;
  vec4 a=vod(q*24.,24,9,1.),b=vod(q*57.,57,12,1.);float pit=max(smoothstep(.34,.10,a.z)*step(.80,a.w)*soft,smoothstep(.40,.12,b.z)*step(.72,b.w)*(.2+.8*soft)*.55),grit=fb(u,72,3,7);
  h=.52+fc+n*.18+flake*.10-cr*.40-hair*.24-pit*.22+grit*(.13-.06*bk);r=.58+n*.24+grit*.30-flake*.07+pit*.16+cr*.2+soft*.05;}
 else if(uL==1){ // sand: ripples that fork and close, steep on the lee side, grit caught in the troughs
  vec2 p=u*6.;ivec2 c=ivec2(floor(p));vec2 f=fract(p),z=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)for(int k=0;k<3;k++){vec2 a=h2(c+ivec2(x,y),6,5+k*7),b=h2(c+ivec2(x,y),6,6+k*7),d=f-vec2(x,y)-a;float g=(b.x-.5)*.8;float t=TAU*(1.5*dot(d,vec2(sin(g),cos(g)))+9.*(float(c.y+y)+a.y)/6.+(b.y-.5)*1.05);float e=max(1.-dot(d,d),0.);z+=e*e*vec2(cos(t),sin(t));}
  float t=atan(z.y,z.x)/TAU+.5+fb(u,9,3,8)*.10,s=fract(t),am=.45+.55*smoothstep(.1,1.1,length(z)),rp=smoothstep(.0,.76,s)*smoothstep(1.,.83,s),lee=smoothstep(.83,.93,s)*smoothstep(1.,.95,s);
  vec4 g1=vod(u*43.,43,3,1.),g2=vod(u*17.,17,9,1.),g3=vod(u*97.,97,6,1.);float low=1.-rp*.75,gr=smoothstep(.36,.10,g1.z)*step(.86,g1.w)*low,gs=smoothstep(.42,.10,g3.z)*step(.62,g3.w)*(.35+.65*low),sh=smoothstep(.20,.05,g2.z)*step(.94,g2.w),n=fb(u,3,4,2),fine=fb(u,120,2,5);
  h=.36+rp*.30*am+n*.20+fine*.20+gr*.16+gs*.09+sh*.24;r=.60+fb(u,24,3,6)*.40-sh*.2+fine*.12;k=.50+(rp*.24-.09-lee*.15)*am+n*.16+fine*.44+gr*(fract(g1.w*37.)-.45)*.75+gs*(fract(g3.w*53.)-.5)*.42+sh*.35;}
 else if(uL==2){ // bone: fine lines down its length, small holes where vessels went in, sponge where the shell has worn through
  float n=fb2(u,ivec2(44,3),4,3),n2=fb2(u,ivec2(120,8),2,7);vec2 q=u*vec2(24.,24.);vec4 p=vod(vec2(q.x+w.x*.6,q.y),24,5,1.);vec2 e=p.xy*vec2(1.5,.62);float hole=smoothstep(.30,.10,length(e))*step(.80,p.w);
  float worn=smoothstep(.14,.27,fb(u,4,4,22));vec3 c=vor(u*31.+w,31,6,1.);float sp=smoothstep(.0,.30,c.y-c.x);float ck=checks(u,7,.9,11,.35,.07);
  h=.60+n*.17+n2*.09+fb(u,4,4,1)*.34-hole*.36-ck*.42-worn*(.12+sp*.26)+fb(u,60,2,4)*.06;r=.44+n*.30+worn*.24+ck*.2+hole*.2;}
 else if(uL==3){ // iron: hammered once, then scale and rust in leaves, deepest where they have fallen off
  vec3 v=vor(u*6.+w*.6,6,2,1.);float d=smoothstep(.0,.8,v.x),b=fb(u,6,5,12)+.30*fb(u,22,3,9),l1=smoothstep(.015,.045,b),l2=smoothstep(.17,.20,b),bl=max(l1*.55,l2);vec4 p=vod(u*33.+w*2.,33,3,1.),p2=vod(u*71.,71,6,1.);
  float pit=max(smoothstep(.42,.12,p.z)*step(.66,p.w)*(.3+.7*l1),smoothstep(.44,.10,p2.z)*step(.6,p2.w)*.45*(.4+.6*l1)),s=scratch(u,6,24,.018)*(1.-l1*.8);
  h=.50+d*.16+bl*.17+fb(u,20,4,5)*(.12+.30*l1)-pit*.34-s*.16-smoothstep(.03,.0,abs(b-.03))*.05;r=.38+l1*.24+l2*.10+fb(u,9,4,8)*.6+pit*.25-s*.1;}
 else if(uL==4){ // brass: cast smooth, handled bright, eaten here and there by many small mouths, so that no patch is known again where the pattern repeats
  vec2 q=u+vec2(fb(u,7,3,21),fb(u,7,3,22))*.10;float b=fb(q,9,4,12)+.24*fb(u,34,3,9),e=smoothstep(.00,.30,b);vec4 p=vod(u*43.+w,43,3,1.),p2=vod(u*79.,79,6,1.);float pit=max(smoothstep(.40,.08,p.z)*step(.80-.45*e,p.w)*(.25+.75*e),smoothstep(.40,.10,p2.z)*step(.72-.3*e,p2.w)*.5*e),s=max(scratch(u,6,14,.012),scratch(u,14,17,.022)*.6);
  h=.56+fb(u,5,4,5)*.16+fb(u,13,3,15)*.10-pit*.32-e*(.03+fb(u,50,2,4)*.20)-s*.12;r=.36+e*.30+fb(u,8,4,3)*.36+pit*.2+s*.08;}
 else if(uL==9){ // reef: cups of stone, each with its star of blades, small ones budding between them
  h=.16+fb(u,18,4,4)*.34;r=.72;for(int j=0;j<2;j++){int n=j==0?9:22;vec4 v=vod(u*float(n)+w*(j==0?.8:1.6),n,3+j*5,.86);float s=(j==0?.50:.46)*(.78+.34*v.w),d=v.z/s;if(j==1&&v.w<.35)continue;if(d<1.){float an=atan(v.y,v.x),sp=.5+.5*cos(an*(j==0?14.:9.)+v.w*9.),rim=exp(-pow((d-.66)/.17,2.)),cup=smoothstep(.60,.08,d);
   float z=smoothstep(1.,.70,d)*.42+rim*(.26+.12*sp)-cup*(.40-.16*sp)+smoothstep(.16,.04,d)*.20;z*=j==0?1.:.62;if(.22+z>h){h=.20+z*.86+fb(u,40,2,6)*.10;r=.60+.16*sp-.1*cup;}}}}
 else { // wood: rings bent round its knots, soft years worn deeper than hard ones, splits, and the odd shipworm
  vec4 k=vod(u*3.,3,7,.7);float has=step(.55,k.w);vec2 e=k.xy*vec2(1.,.40);float d=length(e)/.15;float x=u.x*9.+fb2(u,ivec2(3,2),3,6)*1.5+has*k.x/(abs(k.x)+.04)*exp(-k.x*k.x*14.-k.y*k.y*8.)*.85;float core=has*smoothstep(1.12,.90,d);
  float t=fract(x),t2=fract(d*2.2+fb(u,9,2,3)*.6),ring=mix(smoothstep(.0,.78,t)*smoothstep(1.,.90,t),smoothstep(.0,.78,t2)*smoothstep(1.,.86,t2),core);float n=fb2(u,ivec2(70,3),3,3),n2=fb2(u,ivec2(150,9),2,8);float ck=checks(u,6,1.1,11,.30,.055)+core*smoothstep(.10,.0,abs(k.x+k.y*.2)/max(d,.3))*.7;
  vec4 wo=vod(u*19.,19,31,1.);float worm=smoothstep(.22,.13,wo.z)*step(.955,wo.w);h=.50+(ring-.5)*.20+n*.26+n2*.15+fb(u,4,3,2)*.14-min(ck,1.)*.44-worm*.5+core*.05;r=.60+n*.30-ring*.08+ck*.12;}
 o=vec4(clamp(h,0.,1.),clamp(r,0.,1.),clamp(k,0.,1.),1.);}`;
// cloth, hide, weed and flesh: a program of its own, so that neither takes long to compile
const FS_DETAIL_H1 =
  GLSL_TILE +
  `
in vec2 uv;out vec4 o;uniform int uL;
void main(){vec2 u=uv;float h=.5,r=.5;vec2 w=vec2(fb(u,4,4,3),fb(u,4,4,13));
 if(uL==5){ // cloth: hand-spun, so some threads are fat, some thin, and some have worn through
  vec2 q=u*44.+vec2(fb(u,8,2,1),fb(u,8,2,2))*.6;ivec2 c=ivec2(floor(q));vec2 f=fract(q)-.5;bool ov=((c.x+c.y)&1)==0;float a=ov?abs(f.x):abs(f.y),b=ov?abs(f.y):abs(f.x);vec2 sl=h2(ov?ivec2(c.x,0):ivec2(0,c.y),44,3);float slub=sl.x+.6*fb2(ov?u:u.yx,ivec2(44,7),2,7);
  float wd=3.9-1.5*slub,th=sqrt(max(0.,1.-a*a*wd))*(1.-b*b*1.5),worn=smoothstep(.16,.34,fb(u,5,4,12)),tw=sin(((ov?f.y+f.x*1.6:f.x+f.y*1.6))*TAU*1.5);
  h=.16+th*(.40+.16*slub)*(1.-worn*.45)+tw*.045*th+fb(u,5,4,9)*.34+fb(u,90,2,5)*.10*worn;r=.62+fb(u,30,2,4)*.4+worn*.1;}
 else if(uL==6){ // leather: grain that is fine on the flat and coarse in the folds, creased where it bends
  float fo=smoothstep(.0,.30,fb(u,4,3,17));vec2 p=vec2(fb(u,9,2,7),fb(u,9,2,8));vec3 a=vor(u*23.+p*1.1,23,1,1.),b=vor(u*49.+p*1.4,49,4,1.);float g=mix(smoothstep(.0,.42,b.y-b.x)*.20,smoothstep(.0,.40,a.y-a.x)*.22+smoothstep(.0,.4,b.y-b.x)*.10,fo);
  float cr=0.,am=1.;vec2 q=u+w*.05;for(int k=0;k<2;k++){float z=abs(fb(q,k==0?3:7,3,31+k*5));cr=max(cr,smoothstep(.030,.0,z)*am);am*=.6;}vec3 po=vor(u*60.,60,9,1.);h=.48+g+fb(u,4,4,3)*.40-cr*.26-smoothstep(.24,.06,po.x)*step(.7,po.z)*.12-scratch(u,5,23,.014)*.12;r=.46+fb(u,8,3,2)*.6+cr*.15-g*.2;}
 else if(uL==7){ // skin: a net of fine lines crossing two ways, pores, older folds and the veins under it
  vec2 q=u+w*.035;float a=1.-abs(fb2(vec2(q.x+q.y,q.x-q.y),ivec2(20,20),2,3))*3.4,b=1.-abs(fb2(vec2(q.x-q.y,q.x+q.y),ivec2(26,26),2,9))*3.4;float net=max(max(a,b),0.);vec3 v=vor(u*38.+w*2.5,38,1,1.);float cell=smoothstep(.0,.34,v.y-v.x);
  vec4 p=vod(u*27.+w*1.6,27,6,1.);float pore=smoothstep(.20,.05,p.z)*step(.45,p.w),fold=smoothstep(.040,.0,abs(fb(q,3,4,8))),vein=smoothstep(.060,.0,abs(fb(q,4,3,28)))*smoothstep(-.1,.2,fb(u,3,2,33));
  h=.50+cell*.10+fb(u,7,4,3)*.36-net*.05-pore*.24-fold*.20+vein*.20;r=.44+fb(u,12,3,2)*.55-cell*.05+pore*.1+fold*.12;}
 else if(uL==8){ // slime: it slid, gathered in beads and set with bubbles in it
  float x=fb2(u+vec2(w.x*.10,0.),ivec2(13,3),4,3);float run=1.-abs(x)*2.4;run=max(run,0.);vec4 a=vod(u*7.+w*1.5,7,2,1.),b=vod(u*19.+w*2.,19,5,1.);float ba=sqrt(max(0.,1.-pow(a.z/.46,2.)))*step(.45,a.w),bb=sqrt(max(0.,1.-pow(b.z/.40,2.)))*step(.62,b.w);
  h=.34+run*run*.28+max(ba*.34,bb*.18)+fb(u,5,4,4)*.34;r=.30+fb(u,9,3,4)*.55+run*.08-ba*.08;}
 else if(uL==11){ // mother of pearl: the terraces it grew by, close together and far apart, and here and there a chip
  float g=u.y*7.+fb(u,3,4,1)*2.6+fb(u,11,3,5)*.22,t=fract(g),st=smoothstep(.0,.9,t)*smoothstep(1.,.93,t),f=.5+.5*sin(g*TAU*4.+fb(u,9,2,7)*3.);float ch=smoothstep(.27,.31,fb(u,6,4,22));vec4 b=vod(u*9.+w,9,8,1.);float bl=smoothstep(.34,.0,b.z)*step(.86,b.w);
  h=.52+st*.13+f*.030+fb(u,6,4,3)*.22-ch*.26+bl*.20;r=.36+fb(u,8,3,4)*.42+ch*.42;}
 else if(uL==12){ // mail
  vec2 q=u*vec2(20.,24.);h=0.;float id=0.;for(int k=0;k<4;k++){vec2 off=vec2(k&1,k>>1)*vec2(.5,.5);vec2 g=q+off;vec2 c=floor(g);vec2 f=fract(g)-.5;float e=abs(length(f*vec2(1.,1.12))-.40);float ring=sqrt(max(0.,1.-pow(e/.125,2.)));float tilt=((k==0||k==3)?f.y:-f.y)*.5+.5;float rv=smoothstep(.10,.04,length(f-vec2(.39,.0)));float z=ring*(.45+.5*tilt)+rv*.14;if(z>h){h=z;id=h2(ivec2(int(c.x)%20,int(c.y)%24),4096,k+3).x;}}
  float ru=smoothstep(.05,.22,fb(u,6,4,2));h=h*.9+fb(u,8,3,2)*.12+fb(u,60,2,5)*.16*ru;r=.38+(id-.5)*.20+fb(u,12,3,5)*.45+ru*.25;}
 else if(uL==13){ // kelp: wrinkled down the blade, blistered between the wrinkles, laced over in places by sea mat
  float n=fb2(u+vec2(w.x*.05,0.),ivec2(15,2),4,3),n2=fb2(u,ivec2(52,5),3,8),b=smoothstep(.10,.42,fb(u,8,3,2)+.12*n),m=smoothstep(.17,.23,fb(u,4,4,15));vec3 c=vor(u*50.,50,6,.8);float e=smoothstep(.30,.08,c.y-c.x);float mid=1.-abs(n)*4.;
  h=.44+n*.38+n2*.15+b*.24+max(mid,0.)*.05+m*(.05+e*.16);r=.32+n*.30+fb(u,9,4,2)*.40+m*.34;}
 else if(uL==14){ // rope: three strands laid one way, their yarns twisted the other, and hair standing off it
  float a=(u.x+u.y)*5.+fb(u,6,2,3)*.16,s=fract(a)-.5,st=sqrt(max(0.,1.-s*s*4.));float y=(u.x*3.-u.y)*TAU*6.+s*4.;float yn=.5+.5*sin(y);float hair=scratch(u,13,4,.045);h=.06+st*.68*(.86+.14*yn)+fb(u,40,3,5)*.22+hair*.12-(1.-smoothstep(.0,.35,st))*.06;r=.72+fb(u,20,2,4)*.3;}
 else { // flesh: bundles of fibre, the pale sheath between them, fat and torn ends
  vec2 q=u+vec2(fb(u,3,3,2)*.10,fb(u,4,2,9)*.04);float x=q.x*7.+fb2(q,ivec2(3,2),2,5)*.9;float c=floor(x),f=fract(x)-.5,z=sqrt(max(0.,1.-f*f*3.4));float n=fb2(q,ivec2(56,3),3,3),n2=fb2(q,ivec2(110,7),2,6),s1=smoothstep(.07,.0,.5-abs(f)),nk=smoothstep(.16,.30,fb(u,6,4,18));
  vec4 g=vod(u*17.+w*2.,17,8,1.);float fat=smoothstep(.55,.20,g.z)*nk;float fs=smoothstep(.040,.0,abs(fb(u+w*.05,4,4,6)));h=.28+z*.30+n*.30+n2*.12-s1*.08+fat*.26+fs*.10+fb(u,8,3,8)*.24;r=.30+fb(u,12,3,3)*.55+fat*.10+n*.15;}
 o=vec4(clamp(h,0.,1.),clamp(r,0.,1.),0.,1.);}`;
// the second set, painted by a program of its own so neither takes long to compile
const FS_DETAIL_H2 =
  GLSL_TILE +
  `
in vec2 uv;out vec4 o;uniform int uL;
float scr(vec2 u,int s,float ang,float w){vec2 q=vec2(u.x*3.+u.y*ang,u.y*24.);float n=fb2(vec2(u.x+u.y*ang*0.+vn(u*3.,3,s)*.02,u.y),ivec2(4,96),2,s);return smoothstep(.32,.5,n);}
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
 else if(uL==23){ // cooled slag: a skin that wrinkled into ropes while it still ran, tore open as it shrank, and let its bubbles out. Its cracks open and close along their way, and their depth decides how they glow
  vec2 w1=vec2(fb(u,3,4,1),fb(u,3,4,9)),tooth=vec2(fb(u,38,3,6),fb(u,38,3,7)),q=u+w1*.17+tooth*.012;vec2 e=vob(q*4.,4,5),e2=vob(q*10.+w1*.6,10,11);
  float wide=smoothstep(-.20,.26,fb(u,4,3,21)+(e.y-.5)*.42),c1=e.y<.16?0.:pow(max(0.,1.-e.x/(.018+.17*wide)),.75)*(.45+.55*wide),near=smoothstep(.34,.04,e.x);
  float wide2=smoothstep(.02,.26,fb(u,7,2,27)+(e2.y-.55)*.4)*(.35+.65*near),c2=pow(max(0.,1.-e2.x/(.012+.13*wide2)),.8)*wide2;
  float calm=smoothstep(-.10,.16,fb(u,3,3,33)),run=q.y*11.+fb(u,2,3,35)*11.,rope=mix(.5-.5*cos(fract(run)*TAU),sqrt(1.-pow(abs(fract(run)*2.-1.),2.6)),.35*smoothstep(-.05,.25,fb(u,4,2,36))),fold=fb2(u+w1*.2,ivec2(3,22),3,8);
  vec4 b1=vod(u*17.+w1*2.,17,41,1.),b2=vod(u*39.+w1*3.,39,43,1.);float many=smoothstep(.0,.24,fb(u,5,2,51)),d1=b1.z/(.16+.26*fract(b1.w*7.)),d2=b2.z/(.18+.2*fract(b2.w*5.)),h1=step(.72,b1.w)*(.3+.7*many),h2b=step(.6,b2.w)*many;
  float pit=max(smoothstep(1.,.62,d1)*h1,smoothstep(1.,.5,d2)*h2b*.7),lip=smoothstep(1.7,1.08,d1)*smoothstep(.8,1.08,d1)*h1;
  h=.70+(rope-.6)*.24*(1.-calm*.75)+fold*.22+fb(u,5,4,2)*.20+lip*.07-pit*.30+tooth.x*.05;h=mix(h,.06+.10*fb(u,14,3,4),clamp(max(c1,c2*.82),0.,1.));r=.40+calm*-.10+pit*.25+fb(u,12,4,2)*.42+c1*.35;}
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
 else if(uL==29){ // moss: cushions, and all over them small leaves that lean out from the middle, three deep
  vec4 c=vod(u*6.+vec2(fb(u,6,3,2),fb(u,6,3,12))*.8,6,3,1.);float cu=1.-smoothstep(.0,.80,c.z),n=fb(u,9,3,6),top=0.;h=.10+.36*cu+n*.20;k=.07+.16*cu;r=.70;
  for(int j=0;j<3;j++){int N=38+j*17;vec2 p=u*float(N);ivec2 i=ivec2(floor(p));vec2 f=fract(p);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 a=h2(i+ivec2(x,y),N,21+j*3),b=h2(i+ivec2(x,y),N,22+j*3),d=f-vec2(x,y)-a;float lev=.12+fract(a.x*7.3+b.y*3.1)*.88;if(lev<top)continue;
   float g=atan(c.y,c.x)+(b.x-.5)*2.6-PI*.5,l=.62+.36*b.y;d=vec2(d.x*cos(g)+d.y*sin(g),d.y*cos(g)-d.x*sin(g))/l;d.x+=(b.x-.5)*.5*d.y*d.y;float w=.20*pow(max(1.-d.y*d.y,0.),.8),q=abs(d.x)/max(w,1e-3);if(q<1.&&abs(d.y)<1.){top=lev;float tip=d.y*.5+.5;h=.12+.34*cu+n*.18+lev*(.16+.16*tip)+.10*(1.-q*q);k=clamp(.08+.20*cu+lev*(.12+.46*tip)*(1.-.35*q)+n*.24,0.,1.);r=.62+.12*q-.10*tip;}}}}
 else if(uL==30){ // leaves lapped like shingles, each with a rib and side veins
  vec2 q=u*vec2(8.,12.);h=.08;r=.5;for(int k=0;k<4;k++){float row=floor(q.y)+1.-float(k);float of=mod(row,2.)*.5;float c=floor(q.x-of)+of+.5;vec2 e=h2(ivec2(int(c*2.),int(row)),4096,7);if(int(c*2.)<=1||int(c*2.)>=16)e=vec2(.5);vec2 p=vec2(q.x-c,q.y-row+.5+.2*e.y);float a=(e.x-.5)*.7;p=vec2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a));float y=clamp(p.y/2.1+.02,0.,1.);float w=.60*pow(y,.55)*pow(1.-y,.42)*1.75;float d=abs(p.x)/max(w,.001);if(d<1.&&p.y>0.){float rib=smoothstep(.10,.0,d);float sv=.5+.5*cos((p.y*7.5-abs(p.x)*6.)*TAU*.5);h=.34+.30*(1.-d*d)*(.7+.3*y)+rib*.14-.10*pow(sv,6.)+(.24-.07*float(k))+fb(u,16,3,4)*.16;r=.44+.16*sv+(e.x-.5)*.2;break;}}}
 else if(uL==31){ // oilskin: canvas proofed until it creases instead of folding
  h=.5;float a=.42;int n=4;for(int k=0;k<4;k++){vec4 v=vod(u*float(n)+vec2(fb(u,n,2,k),fb(u,n,2,k+9))*.7,n,3+k*7,1.);vec2 d=h2(ivec2(int(v.w*4095.),k),4096,2)-.5;h+=dot(v.xy,d*2.)*a;a*=.62;n*=2;}h+=.05*sin(u.x*TAU*90.)*sin(u.y*TAU*90.);r=.40+fb(u,6,4,3)*.7+(h-.5)*.25;}
 else if(uL==32){ // silver: planished with a hammer, scratched by polishing, tarnish creeping back
  vec2 q=u+vec2(fb(u,6,3,21),fb(u,6,3,22))*.10;vec4 v=vod(u*17.+vec2(fb(u,17,2,4),fb(u,17,2,6))*.35,17,3,1.);float s=max(scratch(u,7,14,.014),scratch(u,15,17,.024)*.6),dish=smoothstep(.0,.62,v.z);h=.46+.22*dish+fb(u,24,3,5)*.08-s*.14;float t=smoothstep(-.10,.32,fb(q,7,5,8)+.10*fb(u,40,2,9));r=.36+t*.40+s*.08+fb(u,12,3,2)*.2;k=mix(.60,.20,t)+dish*.08-s*.06;}
 else if(uL==33){ // membrane: wet skin over branching vessels
  vec2 q=u+vec2(fb(u,3,3,4),fb(u,3,3,8))*.12;float a=abs(fb(q,3,4,1)),b=abs(fb(q,8,3,5)),c=abs(fb(q,19,2,9));float v1=smoothstep(.055,.0,a),v2=smoothstep(.05,.0,b)*.6,v3=smoothstep(.05,.0,c)*.3;h=.36+max(v1,max(v2,v3))*.42+fb(u,6,4,2)*.42;r=.40+fb(u,10,3,3)*.45;k=.60+fb(u,5,4,7)*.30-max(v1,max(v2,v3*1.4))*.36;}
 else if(uL==34){ // limewash and salt: skin of plaster, blistered and fallen in places
  float n=fb(u,5,5,1);vec3 v=vor(u*7.+fb(u,7,3,3)*1.3,7,4,1.);float cr=smoothstep(.05,.0,v.y-v.x)*step(.45,v.z);float fall=smoothstep(.10,.16,n+.35*fb(u,19,3,5));h=.66-fall*.26-cr*.30*(1.-fall)+fb(u,30,4,2)*(.12+.30*fall)+n*.14;r=.62+fall*.12+fb(u,14,3,6)*.25;k=mix(.56+n*.2,.16+fb(u,40,2,8)*.2,max(fall,cr*.8));}
 else if(uL==35){ // plates of scale, fish and dragon both: bevelled, keeled, chipped
  vec2 q=u*vec2(10.,14.);for(int k=0;k<3;k++){float row=floor(q.y)+1.-float(k);float of=mod(row,2.)*.5;float c=floor(q.x-of)+of+.5;vec2 e=vec2(q.x-c,(q.y-row)*.66);float l=max(length(e),(abs(e.x)+max(-e.y,0.))*.86);if(l<.58){float d=l/.58;float id=h2(ivec2(int(c*2.)%20,int(row)%14),4096,3).x;h=.24+.44*smoothstep(1.,.72,d)+.12*smoothstep(.16,.0,abs(e.x))*(1.-d)+(e.y)*.34+(id-.5)*.10+fb(u,24,4,2)*.18;r=.40+.24*d+(id-.5)*.22+fb(u,20,3,4)*.3;break;}}}
 else if(uL==36){ // limestone that a chisel left smooth: sugar grain, pits where the sea found it soft, thin skins fallen away, a crack or two, runnels down the grain
  float n=fb(u,4,4,1),soft=smoothstep(.02,.24,fb(u,4,4,11)),g=fb(u,60,3,7),run=fb2(u+vec2(fb(u,5,2,12)*.07,0.),ivec2(22,3),3,9);vec2 q=u+vec2(fb(u,5,3,3),fb(u,5,3,4))*.09,t=vec2(fb(u,48,2,6),fb(u,48,2,8));
  vec4 a=vod(u*15.+t*.10,15,5,1.),b=vod(u*34.+t*.14,34,8,1.);float pit=max(smoothstep(.40,.06,a.z)*step(.74,a.w)*soft,smoothstep(.44,.10,b.z)*step(.60,b.w)*(.12+.88*soft)*.62);
  float f=fb(u,5,5,21)+t.x*.05,fall=smoothstep(.115,.135,f),lip=smoothstep(.085,.12,f)*(1.-fall);vec2 v=vob(q*3.+t*.035,3,2);float cr=smoothstep(.013,.0,v.x)*step(.66,v.y)*smoothstep(.0,.16,fb(u,3,3,31));
  h=.60+n*.10+run*.10+g*(.09+.16*fall)-fall*.13+lip*.03-pit*.30-cr*.30;r=.50+n*.24+g*.22+fall*.12+pit*.14;k=.55+n*.16+run*.14+g*.10-fall*.07-pit*.26-cr*.40;}
 else if(uL==42){ // sinter: what hot water leaves where it meets the cold. Grapes upon grapes that ran together, thin crusts, and the pores it came out of
  vec2 q=u+vec2(fb(u,5,3,1),fb(u,5,3,9))*.09;float run=fb2(q,ivec2(8,2),3,4),n=fb(u,4,4,2),sm=smoothstep(-.10,.22,fb(u,4,3,17));h=.20+run*.20+n*.22;float up=0.;
  for(int j=0;j<3;j++){int c=j==0?7:j==1?16:35;vec4 v=vod(q*float(c)+vec2(fb(u,c,2,j+3),fb(u,c,2,j+13))*.45,c,5+j*7,1.);float s=.50+.22*v.w,d=v.z/s;if(d>=1.)continue;float z=sqrt(1.-d*d)*(j==0?.30:j==1?.21*(.4+.6*sm):.12*(.25+.75*sm))*(.7+.3*v.w);h+=z;up+=z;}
  vec4 a=vod(q*9.+3.,9,41,1.);float e=a.z/.20,pore=step(.80,a.w)*smoothstep(1.,.55,e),lip=step(.80,a.w)*smoothstep(1.9,1.05,e)*smoothstep(.7,1.,e);float fine=fb(u,64,3,7);
  h+=lip*.12-pore*.42+fine*.07;r=.60+n*.2+fine*.3-up*.35+pore*.2;k=clamp(.10+up*1.25+run*.14+n*.12+lip*.18-pore*.5+fine*.12,0.,1.);}
 else if(uL==43){ // bark of the great kelp: cords that climb, part round an eye and close again, split into plates that lift at their lower end, all of it fibre
  #define HL(q) h2(ivec2((q.x%n.x+n.x)%n.x,(q.y%n.y+n.y)%n.y),4096,s)
  float tone=0.,seam=1.,open=smoothstep(-.16,.22,fb(u,4,3,71));h=0.;for(int j=0;j<2;j++){ivec2 n=j==0?ivec2(8,2):ivec2(21,5);int s=j==0?3:11;vec2 q=u*vec2(n)+vec2(fb2(u,j==0?ivec2(3,3):ivec2(6,7),j==0?2:3,s+20)*(j==0?1.35:.8),fb(u,4,2,s+30)*.6);
   ivec2 i=ivec2(floor(q)),c=ivec2(0);vec2 f=fract(q),m=vec2(0.);float d=9.,a=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y)+HL((i+ivec2(x,y)))-f;float e=dot(g,g);if(e<d){d=e;m=g;c=ivec2(x,y);}}
   vec2 id=HL((i+c));for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 w=c+ivec2(x,y);vec2 g=vec2(w)+HL((i+w))-f;if(dot(g-m,g-m)>1e-5){vec2 t=normalize(g-m);a=min(a,dot(.5*(m+g),t)+.11*t.y*t.y*t.y*t.y);}}
   float own=fract(id.x*7.3+id.y*3.1),wide=j==0?.05+.13*open:.10,edge=smoothstep(wide*.35,wide+.05,a),dome=1.-pow(1.-min(a/.48,1.),2.);float amp=j==0?.42:.17*(.5+.5*seam);
   h+=amp*edge*(.62+.38*dome+(own-.5)*.5-m.y*(j==0?.34:.10)*own);seam*=mix(j==0?.0:.45,1.,edge);tone+=(own-.5)*(j==0?.34:.16);}
  float fib=fb2(u+vec2(fb(u,5,3,51)*.03,0.),ivec2(66,4),3,41),n=fb(u,4,4,61);h=.12+h+fib*.10*(.4+.6*seam)+n*.06;r=.60-.22*seam+n*.3+fib*.12;k=clamp(.05+(.42+tone+fib*.40+n*.22)*seam,0.,1.);}
 else if(uL==44){ // salt: a crust that dried in plates, each with a rim where it pushed against the next, crystals all over it, and the brine that is still wet in the cracks
  vec2 q=u+vec2(fb(u,5,3,1),fb(u,5,3,9))*.05;vec2 a=vob(q*3.,3,5),b=vob(q*8.+3.,8,11);float n=fb(u,5,4,2),g=fb(u,60,3,7),f=faces(u*38.,38,7)+.5*faces(u*71.,71,3);
  float rim=smoothstep(.20,.03,a.x),cr=smoothstep(.030,.004,a.x),sub=smoothstep(.12,.02,b.x)*(1.-rim)*smoothstep(-.12,.2,n);
  h=.42+rim*(.28+.22*n)+sub*.12-cr*.36+f*.20+n*.10+g*.07;r=.52-.10*rim+n*.2+f*.22-cr*.3;k=.50+.30*rim-cr*.52+sub*.12+f*.16+g*.12+n*.14;}
 else { // steel, ground flat and polished along the plate: strokes that cross at narrow angles, hairlines from use, pinpricks. Even all over, so that a plate shows no patch twice
  #define ST(a,b,p,q,s) fb2(vec2(u.x*a+u.y*b,u.y*a-u.x*b),ivec2(p,q),2,s)
  float lay=ST(1.,0.,3,128,3)*.55+ST(4.,1.,1,31,5)*.45+ST(4.,-1.,1,29,7)*.40+ST(3.,-2.,1,26,9)*.22,hair=max(scratch(u,9,14,.016),max(scratch(u,13,17,.020)*.7,scratch(u,21,24,.030)*.45));vec4 a=vod(u*31.,31,5,1.),b=vod(u*53.,53,8,1.);
  float pin=max(smoothstep(.15,.05,a.z)*step(.984,a.w),smoothstep(.20,.07,b.z)*step(.988,b.w)*.7),hand=fb(u,3,3,31);h=.60+lay*.13-hair*.15-pin*.36;r=.40+lay*.10+hair*.12+pin*.25+hand*.16;k=.57+lay*.05-hair*.07-pin*.28;}
 o=vec4(clamp(h,0.,1.),clamp(r,0.,1.),clamp(k,0.,1.),1.);}`;
// the third set is laid over the ground (LITTER, SHINGLE, WRACK, CINDER)
const FS_DETAIL_H3 =
  GLSL_TILE +
  `
in vec2 uv;out vec4 o;uniform int uL;
// What lies about on the ground, every piece whole and in its own place. k: its rank in the heap, so that a thin scatter shows the topmost pieces
// alone and a drift shows them all (under .2 there is only the shade they throw between them). r: which of the region's four colours it has.
vec4 T; // relief, colour, rank, shade
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
bool over(float k){return k>T.z;}
void shade(float d,float w,float k){if(k>T.w)T.w=max(T.w,k*smoothstep(w,0.,d));}
// one leaf: d from its middle in half-lengths, y along it
void leaf(vec2 d,vec2 b,vec2 e,float k,float fat,float torn){
 float bend=(b.y-.5)*.9;d.x+=bend*d.y*d.y-bend*.25;float y=d.y;if(abs(y)>1.25)return;float w=(fat+fat*.7*e.y)*pow(max(1.-y*y,0.),.72)*(1.-.32*y);w*=1.+.09*sin(y*11.+e.x*40.)+.05*sin(y*23.+e.y*30.);
 float s=d.x>0.?1.:-1.,q=abs(d.x)/max(w,1e-3);float bite=torn*smoothstep(.55,1.,sin(y*7.+e.x*50.+s*2.))*smoothstep(.3,1.,abs(y+.2));shade(max(abs(d.x)-w,abs(y)-1.),.16,k);
 if(q>1.-bite*.6||abs(y)>=1.)return;if(!over(k))return;
 float rib=smoothstep(.09,.0,q),v=.5+.5*cos((y*9.-q*3.2)*TAU),up=(b.x-.5)*s*q;
 T.x=.30+k*.30+.20*(1.-q*q)*(1.-.5*y*y)+up*.34+rib*.10-.05*pow(v,5.)*(1.-q)+.10*abs(y)*step(.5,e.x);
 T.y=clamp(.12+.80*pow(e.y,1.25)+.10*rib-.05*pow(v,4.)-.26*smoothstep(.35,1.05,abs(y)+q*.35)*step(.3,e.x)+fb(uv,21,2,4)*.26,0.,1.);T.z=k;}
// a stick, a straw, a bone: from its middle, half-length l and width w
void rod(vec2 d,float l,float w,float k,float hue,float knots){d.x+=.06*l*sin(d.y/l*3.+k*40.);float e=length(vec2(d.x,max(abs(d.y)-l,0.)));float ww=w*(1.+knots*.5*smoothstep(.75,1.,cos(d.y/l*11.+k*60.)));shade(e-ww,w*4.,k);if(e<ww&&over(k)){float z=sqrt(1.-e*e/(ww*ww));T=vec4(.34+k*.30+z*.26,clamp(hue+.10*sin(d.x/w*2.6+k*9.)+fb(uv,60,2,3)*.14,0.,1.),k,T.w);}}
// a stone the sea has rolled
void pebble(vec2 d,vec2 e,float R,float k,float hue){d=rot(e.x*TAU)*d;d.y*=1.+.7*e.y;float a=atan(d.y,d.x),r=R*(1.+.09*sin(a*2.+e.y*20.)+.05*sin(a*5.+e.x*31.)),q=length(d)/r;shade(q*r-r,R*.75,k);
 if(q<1.&&over(k)){float z=pow(max(1.-q*q,0.),.42),vein=smoothstep(.10,.03,abs(d.x/R+.3*sin(d.y/R*2.+e.x*9.)+.3-.6*e.y))*step(.72,fract(e.x*7.7));T=vec4(.26+k*.24+z*.44+fb(uv,70,2,9)*.05,clamp(hue+vein*.34+fb(uv,34,3,6)*.16,0.,1.),k,T.w);}}
// a fan shell, hinge at the bottom; cut: how much of it has broken away
void fan(vec2 d,vec2 e,float R,float k,float hue,float cut){d=rot(e.x*TAU)*d;d.y+=R*.52;float r=length(d),a=atan(d.x,d.y),A=1.02,n=11.+floor(e.y*5.);float rib=.5+.5*cos(a*n*2.),rr=R*(1.+.030*rib-.10*a*a),q=r/rr;
 float ear=max(abs(d.x)-R*.34,abs(d.y-R*.05)-R*.07);bool in_=q<1.&&abs(a)<A;float lost=d.x*sin(e.y*9.)+(d.y-R*.6)*cos(e.y*9.)+R*.05*sin(atan(d.y,d.x)*13.)-R*(1.-1.7*cut);shade(max(r-rr,(abs(a)-A)*r),R*.5,k*step(lost,0.));
 if(lost>0.||!over(k))return;
 if(in_){float dome=pow(max(1.-pow(q,3.),0.),.5)*pow(max(1.-pow(a/A,4.),0.),.4),ring=.5+.5*cos(q*q*34.+e.x*9.);T=vec4(.34+k*.22+dome*.26+rib*.14*smoothstep(.12,.4,q)*dome+.02*ring,clamp(hue+.24*smoothstep(.2,1.,fract(q*2.6+e.y))*smoothstep(.2,.9,q)-.12*(1.-rib)+.05*ring,0.,1.),k,T.w);}
 else if(ear<0.)T=vec4(.40+k*.22-ear*2.,hue,k,T.w);}
// a whelk, its mouth to one side
void whelk(vec2 d,vec2 e,float R,float k,float hue){d=rot(e.x*TAU)*d;float y=d.y/R,t=clamp((y+.75)/1.75,0.,1.),wh=fract(pow(t,1.35)*5.2+d.x/R*.42),w=R*.46*pow(max(1.-t,0.),.8)*smoothstep(-.02,.16,t)*(.88+.16*sin(wh*PI)),q=abs(d.x)/max(w,1e-4);shade(max(abs(d.x)-w,abs(d.y)-R),R*.4,k);
 if(q<1.&&y>-.75&&y<1.&&over(k)){float z=sqrt(1.-q*q),st=smoothstep(.0,.14,wh)*smoothstep(1.,.90,wh),mouth=smoothstep(.34,.16,length((d/R-vec2(.12,-.36))*vec2(1.5,.82)));T=vec4(.32+k*.22+z*.40*(.72+.28*st)-mouth*.26,clamp(hue-.22*(1.-st)+.16*sin(wh*9.+y*3.)*st-mouth*.1+fb(uv,40,2,7)*.12,0.,1.),k,T.w);}}
// a sea biscuit with its flower
void biscuit(vec2 d,vec2 e,float R,float k,float hue){d=rot(e.x*TAU)*d;float r=length(d)/R,a=atan(d.y,d.x),p=cos(a*5.);shade(length(d)-R,R*.4,k);if(r<1.&&over(k)){float pet=smoothstep(.10,.0,abs(r-.46*(.35+.65*sqrt(max(p,0.))))/max(r,.2))*step(.0,p);T=vec4(.34+k*.22+.22*sqrt(max(1.-r*r*r*r,0.))+.08*(1.-r)-pet*.12-.1*smoothstep(.06,.0,r),clamp(hue-pet*.30+fb(uv,30,3,8)*.12,0.,1.),k,T.w);}}
// a mussel, one half of it: blue outside, pearl where it lies open. Pointed at the hinge, broad at the lip
void mussel(vec2 d,vec2 e,float R,float k,float open){d=rot(e.x*TAU)*d;float y=d.y/R;if(abs(y)>1.4)return;float t=clamp(y*.5+.5,0.,1.),w=R*.62*pow(t,.62)*pow(max(1.-t*t*t,0.),.5),x=d.x+R*.16*(1.-t)*(1.-t)-R*.05,q=abs(x)/max(w,1e-4);shade(max(abs(x)-w,abs(d.y)-R),R*.4,k);
 if(q<1.&&abs(y)<1.&&over(k)){float z=pow(max(1.-q*q*q,0.),.5)*smoothstep(0.,.5,t)*(1.-.45*t*t),g=fb(vec2(length(vec2(x*.8,d.y+R))/R,e.x),7,3,8);T=vec4(open>.5?.54+k*.2-z*.22+smoothstep(.82,1.,q)*.10:.34+k*.22+z*.34+g*.05,clamp(open>.5?.60+.16*z*(1.-t):.02+.10*z+.22*max(g,0.)+.30*smoothstep(.22,.0,t),0.,1.),k,T.w);}}
// a piece of crockery: straight breaks, a painted line under the glaze
void sherd(vec2 d,vec2 e,float R,float k,float hue){d=rot(e.x*TAU)*d;float q=-9.;for(int i=0;i<5;i++){float a=(float(i)+.8*fract(e.y*float(i*7+3)))*TAU/5.;q=max(q,dot(d,vec2(cos(a),sin(a)))-R*(.52+.42*fract(e.x*float(i*5+11))));}shade(q,R*.5,k);
 if(q<0.&&over(k)){float ln=smoothstep(.10,.05,abs(length(d-vec2(R*1.6,R*.7))/R-1.7))+smoothstep(.05,.02,abs(length(d-vec2(R*1.6,R*.7))/R-1.42));T=vec4(.36+k*.22+.10*smoothstep(0.,-R*.10,q)+.10*d.x/R,mix(hue,.02,min(ln,1.)*.85),k,T.w);}}
// a lump the furnace threw out: angular, full of holes
void clinker(vec2 d,vec2 e,float R,float k,float hue,float flat_){d=rot(e.x*TAU)*d;float q=-9.,f=0.;for(int i=0;i<7;i++){float a=(float(i)+.7*fract(e.y*float(i*7+3)))*TAU/7.,s=dot(d,vec2(cos(a),sin(a)))-R*(.58+.36*fract(e.x*float(i*5+11)));if(s>q){q=s;f=fract(e.y*float(i*3+5));}}
 vec4 v=vod(uv*61.,61,9,1.),v2=vod(uv*33.,33,4,1.);q+=fb(uv,44,2,7)*R*.20;shade(q,R*.6,k);if(q<0.&&over(k)){float t=clamp(-q/R*1.5,0.,1.),hole=max(smoothstep(.36,.16,v.z)*step(.45,v.w),smoothstep(.34,.14,v2.z)*step(.55,v2.w)*step(.02,R))*(1.-flat_);T=vec4(.28+k*.24+mix(.36*pow(t,.6)+f*.10*t,.12*smoothstep(0.,.2,t),flat_)-hole*.20+fb(uv,40,3,3)*.12,clamp(hue-hole*.26+f*.08+fb(uv,26,3,5)*.24,0.,1.),k,T.w);}}
#define NEAR(n,S) vec2 p=u*float(n);ivec2 i=ivec2(floor(p));vec2 f=fract(p);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=i+ivec2(x,y);vec2 a=h2(c,n,S),b=h2(c,n,S+1),e=h2(c,n,S+2),d=(f-vec2(x,y)-a);float z=fract(a.x*17.31+b.y*7.73+e.x*3.1);
void main(){vec2 u=uv;float g=fb(u,64,3,5),m=fb(u,9,4,3);T=vec4(.10+m*.22+g*.14,clamp(.10+m*.5+g*.25,0.,1.),0.,0.);
 if(uL==38){ // under a forest of weed: leaves gone to every colour, the stalks they hung on, bladders
  {NEAR(41,71)if(z>.45){float r=.22+.2*b.x;shade(length(d)-r,.3,.24);if(length(d)<r&&over(.22+.05*z))T=vec4(.30+.2*b.y,clamp(.05+.7*e.y*e.y,0.,1.),.22+.05*z,T.w);}}}
  {NEAR(19,41)leaf(rot(b.x*TAU)*d/(.52+.40*e.x),b,e,.28+.30*z,.24,1.);}}
  {NEAR(11,31)leaf(rot(b.x*TAU)*d/(.56+.40*e.x),b,e,.36+.38*z,.20,.7);}}
  {NEAR(7,21)leaf(rot(b.x*TAU)*d/(.60+.38*e.x),b,e,.46+.50*z,.15,.5);}}
  {NEAR(6,51)if(z>.35)rod(rot(b.x*TAU)*d,.35+.55*e.x,.022+.018*e.y,.40+.52*z,.14+.24*b.y,1.);}}
  {NEAR(9,61)if(z>.72)pebble(d,e,.10+.07*b.x,.86+.10*b.y,.80);}}}
 else if(uL==39){ // where the tide sorts: shingle, and the houses of those who died in it
  {NEAR(57,11)pebble(d,e,.26+.18*b.x,.21+.14*z,.10+.62*b.y*b.y);}}
  {NEAR(31,21)if(z>.12)pebble(d,e,.27+.20*b.x,.24+.34*z,.08+.62*b.y*b.y);}}
  {NEAR(17,31)if(z>.25)pebble(d,e,.28+.20*b.x,.30+.42*z,.06+.58*b.y*b.y);}}
  {NEAR(9,41)if(z>.45)pebble(d,e,.28+.18*b.x,.40+.40*z,.04+.50*b.y);}}
  {NEAR(13,51)if(z>.60)fan(d,e,.20+.20*b.x,.52+.32*b.y,.70,step(.45,fract(z*13.))*.62);}}
  {NEAR(8,61)if(z>.40){float s=fract(z*7.7),k=.66+.30*b.y;if(s<.42)fan(d,e,.26+.16*b.x,k,.66+.18*fract(z*31.),step(.7,fract(z*19.))*.5);else if(s<.70)whelk(d,e,.24+.18*b.x,k,.62+.16*fract(z*31.));else if(s<.84)biscuit(d,e,.17+.10*b.x,k,.66);else rod(rot(b.x*TAU)*d,.10+.22*e.x,.020,k,.92,0.);}}}}
 else if(uL==40){ // the mud of a drowned town keeps its kitchens and its boats
  {NEAR(53,11)if(z>.25)pebble(d,e,.24+.18*b.x,.21+.12*z,.12+.45*b.y*b.y);}}
  {NEAR(23,21)if(z>.35)pebble(d,e,.24+.20*b.x,.24+.30*z,.10+.40*b.y*b.y);}}
  {NEAR(13,31)if(z>.25)rod(rot(b.x*TAU)*d,.30+.50*e.x,.020+.030*e.y*e.y,.30+.36*z,.28+.42*b.y,.4);}}
  {NEAR(8,41)if(z>.30)rod(rot(b.x*TAU)*d,.40+.50*e.x,.022+.040*e.y,.36+.44*z,.24+.36*b.y,1.);}}
  {NEAR(11,51)if(z>.46)mussel(d,e,.24+.16*b.x,.42+.50*b.y,step(.74,fract(z*9.)));}}
  {NEAR(9,61)if(z>.72)sherd(d,e,.17+.14*b.x,.58+.38*b.y,.64+.10*e.y);}}
  {NEAR(6,71)if(z>.955){vec2 q=rot(b.x*TAU)*d;float L=.42+.22*e.x,k=.80+.16*b.y;rod(q,L,.018,k,.72,0.);float t=q.y/L,s=abs(q.x),ribs=abs(fract(t*7.+s*3.)-.5)/7.*L;if(t>-.62&&t<.80&&s<.20*(1.-abs(t+.1))&&ribs<.012&&over(k-.02))T=vec4(.52+k*.1,.70,k-.02,T.w);if(length((q-vec2(0.,-L*.86))*vec2(1.25,.9))<.085&&over(k))T=vec4(.60+k*.1-smoothstep(.035,.015,length(q-vec2(.022,-L*.88)))*.3,.72,k,T.w);}}}}
 else { // what a foundry lets fall: clinker, scale, beads of metal, and the yellow that the water leaves on them
  {NEAR(61,11)clinker(d,e,.30+.18*b.x,.21+.14*z,.06+.40*b.y*b.y,0.);}}
  {NEAR(33,21)if(z>.20)clinker(d,e,.32+.20*b.x,.24+.30*z,.06+.44*b.y*b.y,step(.7,b.x));}}
  {NEAR(18,31)if(z>.35)clinker(d,e,.32+.20*b.x,.32+.40*z,.04+.44*b.y*b.y,step(.6,b.x));}}
  {NEAR(10,41)if(z>.52)clinker(d,e,.32+.20*b.x,.44+.46*z,.06+.36*b.y,step(.75,b.x));}}
  {NEAR(27,51)if(z>.70)pebble(d,e,.13+.10*b.x,.50+.40*b.y,.30);}}
  float s=fb(u,5,4,12)+.4*fb(u,23,3,8),y=smoothstep(.13,.24,s);T.y=mix(T.y,.94+.1*g,y*(.35+.65*smoothstep(.45,.7,T.x)));T.x+=y*g*.16;}
 float k=T.z>0.?T.z:.19*clamp(T.w,0.,1.);o=vec4(clamp(T.x,0.,1.),clamp(T.y,0.,1.),clamp(k,0.,1.),1.);}`;
const FS_DETAIL_N = `in vec2 uv;out vec4 o;uniform sampler2D uH;uniform float uS;uniform float uRaw;void main(){vec2 e=1./vec2(textureSize(uH,0));
 #define T(x,y) texture(uH,uv+vec2(x,y)*e).r
 float dx=(T(1,0)-T(-1,0))*2.+(T(1,1)-T(-1,1))+(T(1,-1)-T(-1,-1)),dy=(T(0,1)-T(0,-1))*2.+(T(1,1)-T(1,-1))+(T(-1,1)-T(-1,-1));vec2 n=-vec2(dx,dy)*uS;n/=sqrt(1.+dot(n,n));vec3 h=texture(uH,uv).rgb;
 float bl=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;bl+=texture(uH,uv+vec2(cos(a),sin(a))*(7./512.)).r;}float cv=clamp(.5+(h.r-bl/8.)*1.6,0.,1.);o=vec4(n*.5+.5,uRaw>1.5?h.b:mix(h.r,cv,.6*(1.-uRaw)),h.g);}`;
// each smaller copy remembers how rough the relief was that it can no longer show, as gloss: far wet stone glows evenly instead of glittering
const FS_DETAIL_M = `out vec4 o;uniform sampler2DArray uD;uniform int uLay;uniform int uLv;uniform float uGl;void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2;vec4 s=vec4(0.);float v=0.;for(int i=0;i<4;i++){vec4 t=texelFetch(uD,ivec3(p+ivec2(i&1,i>>1),uLay),uLv);vec2 n=t.xy*2.-1.;s+=t;v+=dot(n,n);}s*=.25;vec2 m=s.xy*2.-1.;v=max(v*.25-dot(m,m),0.);s.a=min(s.a+min(v*3.2,.30)*uGl,1.);o=s;}`;
// Light through a rippled sea. A sheet of rays goes down, each is turned aside by the slope of the water it meets, and it is bright where many land
// together. The ripples are whole waves across the tile, so the picture joins up with itself. It is two texels larger all round: rays that land across
// the border are folded back in by FS_CAUSTIC.
const RAYS = 1024;
const VS_RAYS = `out vec2 vA;void main(){vec2 u=(vec2(float(gl_VertexID%${RAYS}),float(gl_VertexID/${RAYS}))+.5)/${RAYS}.,d=vec2(0.);
 for(int i=0;i<30;i++){float f=float(i),a=2.39996*f+.8*fract(f*.7548777+.5)-.1;vec2 k=round(vec2(cos(a),sin(a))*(2.+14.*pow(f/29.,.7)));d+=k*.105*pow(dot(k,k),-1.3)*cos(TAU*(dot(k,u)+fract(f*.5698403+.4)));}
 vA=fract(u+d)*512.+2.;gl_Position=vec4(vA/516.*2.-1.,0.,1.);gl_PointSize=2.;}`;
const FS_RAYS = `in vec2 vA;out vec4 o;uniform float uI;void main(){vec2 w=max(1.-abs(gl_FragCoord.xy-vA),0.);o=vec4(w.x*w.y*uI);}`;
// r: the light, as its square root; g: soft cloud; b, a: noise that tiles
const FS_CAUSTIC =
  GLSL_TILE +
  `in vec2 uv;out vec4 o;uniform sampler2D uR;uniform float uI;
 float ray(ivec2 p){p&=511;float s=0.;for(int y=-512;y<=512;y+=512)for(int x=-512;x<=512;x+=512){ivec2 q=p+2+ivec2(x,y);if(all(greaterThanEqual(q,ivec2(0)))&&all(lessThan(q,ivec2(516))))s+=texelFetch(uR,q,0).r;}return s;}
 void main(){ivec2 p=ivec2(gl_FragCoord.xy);float w=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)w+=ray(p+ivec2(x,y))*float((2-abs(x))*(2-abs(y)));w/=16.*uI;
 float soft=.5+.9*fb(uv,4,4,20);w=(1.-exp(-.45*max(w-.40,0.)))*(.55+soft*.9);o=vec4(sqrt(w),soft,fb(uv,8,5,31)*.9+.5,fb(uv,16,4,44)*.9+.5);}`;
const TEX = {};
// programs first, so they compile side by side with the rest; the painting itself waits for the first picture (see R.warm)
function texturePrograms(P) {
  const DEF = '#define PI 3.14159265\n#define TAU 6.2831853\n';
  P.detH = new Program('detailH', FSV, DEF + FS_DETAIL_H);
  P.detH1 = new Program('detailH1', FSV, DEF + FS_DETAIL_H1);
  P.detH2 = new Program('detailH2', FSV, DEF + FS_DETAIL_H2);
  P.detH3 = new Program('detailH3', FSV, DEF + FS_DETAIL_H3);
  P.detN = new Program('detailN', FSV, FS_DETAIL_N);
  P.detM = new Program('detailM', FSV, FS_DETAIL_M);
  P.rays = new Program('rays', DEF + VS_RAYS, FS_RAYS);
  P.cau = new Program('caustic', FSV, DEF + FS_CAUSTIC);
}
function makeTextures(size, P) {
  const n = LAYERS.length,
    lv = floor(Math.log2(size)) + 1;
  const fb = gl.createFramebuffer();
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  // as they come from a file, if it is here already; else painted now, layer by layer
  let arr = Materials.now();
  if (!arr) {
    arr = texture({ w: size, h: size, d: n, target: gl.TEXTURE_2D_ARRAY, ifmt: gl.RGBA8, wrap: gl.REPEAT, levels: lv, aniso: 4 });
    const tmp = new Target(size, size, { color: caps.half ? { ifmt: gl.RGBA16F } : { ifmt: gl.RGBA8 }, wrap: gl.REPEAT });
    for (let i = 0; i < n; i++) {
      tmp.bind();
      (isCoat(i) ? P.detH3 : i > 15 ? P.detH2 : HARD.includes(i) ? P.detH : P.detH1).use().set('uL', i);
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
        P.detM.set('uLay', i).set('uGl', isCoat(i) ? 0 : 1);
        fsTri();
      }
    }
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr.t);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_BASE_LEVEL, 0);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAX_LEVEL, lv - 1);
    tmp.free();
  }
  const cs = 512,
    ca = texture({ w: cs, h: cs, ifmt: gl.RGBA8, wrap: gl.REPEAT, levels: 10 }),
    rays = new Target(cs + 4, cs + 4, { filter: gl.NEAREST }),
    each = caps.half ? 1 : 5 / 255; // what one ray adds. Eight bits hold far less light
  rays.bind();
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  P.rays.use().set('uI', each);
  gl.bindVertexArray(null);
  gl.drawArrays(gl.POINTS, 0, RAYS * RAYS);
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ca.t, 0);
  gl.viewport(0, 0, cs, cs);
  P.cau.use().set('uR', rays.c).set('uI', (each * RAYS * RAYS) / (cs * cs));
  fsTri();
  rays.free();
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D, ca.t);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.deleteFramebuffer(fb);
  TEX.det = arr;
  TEX.cau = ca; // caustic: r light as a square root, g soft cloud, b/a tiling noise
}
