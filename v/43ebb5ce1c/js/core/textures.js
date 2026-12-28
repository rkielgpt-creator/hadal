// ───────────────────────── procedural textures, painted on the GPU at load ─────────────────────────
// 16 tiling detail layers: rg = tangent normal, b = height/cavity, a = roughness offset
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
];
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
const FS_DETAIL_N = `in vec2 uv;out vec4 o;uniform sampler2D uH;uniform float uS;void main(){vec2 e=1./vec2(textureSize(uH,0));
 #define T(x,y) texture(uH,uv+vec2(x,y)*e).r
 float dx=(T(1,0)-T(-1,0))*2.+(T(1,1)-T(-1,1))+(T(1,-1)-T(-1,-1)),dy=(T(0,1)-T(0,-1))*2.+(T(1,1)-T(1,-1))+(T(-1,1)-T(-1,-1));vec2 n=-vec2(dx,dy)*uS;n/=sqrt(1.+dot(n,n));vec2 h=texture(uH,uv).rg;
 float bl=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;bl+=texture(uH,uv+vec2(cos(a),sin(a))*e*7.).r;}float cv=clamp(.5+(h.r-bl/8.)*1.6,0.,1.);o=vec4(n*.5+.5,mix(h.r,cv,.6),h.g);}`;
const FS_CAUSTIC =
  GLSL_TILE +
  `in vec2 uv;out vec4 o;float cell(vec2 u,int n,int s){vec2 q=u*float(n)+vec2(fb(u,n/2+1,2,s+3),fb(u,n/2+1,2,s+9))*1.15;ivec2 i=ivec2(floor(q));vec2 f=fract(q);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 r=vec2(x,y)+h2(i+ivec2(x,y),n,s)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
 void main(){float a=cell(uv,7,1),b=cell(uv,13,5);float w=pow(1.-smoothstep(0.,.42,a),3.2)+.45*pow(1.-smoothstep(0.,.45,b),3.);float soft=.5+.9*fb(uv,4,4,20);o=vec4(w*(.55+soft*.6),soft,fb(uv,8,5,31)*.9+.5,fb(uv,16,4,44)*.9+.5);}`;
const TEX = {};
function makeTextures(size) {
  const DEF = '#define PI 3.14159265\n#define TAU 6.2831853\n';
  const pH = new Program('detailH', FSV, DEF + FS_DETAIL_H),
    pN = new Program('detailN', FSV, FS_DETAIL_N),
    pC = new Program('caustic', FSV, DEF + FS_CAUSTIC);
  const n = LAYERS.length,
    lv = floor(Math.log2(size)) + 1;
  const arr = texture({ w: size, h: size, d: n, target: gl.TEXTURE_2D_ARRAY, ifmt: gl.RGBA8, wrap: gl.REPEAT, levels: lv, aniso: 4 });
  const tmp = new Target(size, size, { color: caps.half ? { ifmt: gl.RGBA16F } : { ifmt: gl.RGBA8 }, wrap: gl.REPEAT });
  const fb = gl.createFramebuffer(),
    str = [3.2, 2.2, 2.6, 2.6, 2.0, 2.4, 2.4, 2.4, 2.4, 3.2, 2.8, 1.2, 3.4, 2.2, 2.6, 2.4];
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  for (let i = 0; i < n; i++) {
    tmp.bind();
    pH.use().set('uL', i);
    fsTri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, arr.t, 0, i);
    gl.viewport(0, 0, size, size);
    pN.use()
      .set('uH', tmp.c)
      .set('uS', (str[i] * size) / 512);
    fsTri();
  }
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr.t);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  const cs = 512,
    ca = texture({ w: cs, h: cs, ifmt: gl.RGBA8, wrap: gl.REPEAT, levels: 10 });
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ca.t, 0);
  gl.viewport(0, 0, cs, cs);
  pC.use();
  fsTri();
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D, ca.t);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.deleteFramebuffer(fb);
  tmp.free();
  TEX.det = arr;
  TEX.cau = ca; // caustic: r web, g soft cloud, b/a tiling noise
}
