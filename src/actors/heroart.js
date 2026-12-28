// ───────────────────────── what is woven, sewn and torn on the Fathomer's cloth ─────────────────────────
// Painted once, by the graphics card, from a list of threads. The dice decide where every stitch goes in; three small programs do the rest:
//   ground   the cloth itself: oxblood twill whose nap has gone along the folds, or cracked oilskin
//   thread   every thread as a round thing with a thickness: gold laid and couched, satin stitch, soundings, patches, darns, what hangs loose; and the bites taken out
//   finish   what the sea did afterwards: tide lines, silt, the wet hem, frayed ends, shade where a thread meets the cloth
// Colour and coverage end in one picture; gloss, metal, glow and height in another. All of it is measured in metres on the cloth: x across from its
// middle, y down from the neck. So the plain level sews the same cape with coarser yarn.
const GLSL_SEWN =
  '#define PI 3.14159265\n#define TAU 6.2831853\n' +
  GLSL_TILE +
  `
uniform float uCols[17];uniform float uN;uniform vec4 uCut; // where the columns of the cut lie, 0..1, and how many | width at the neck, at the hem, length, metres a point
vec2 cloth(vec2 t){float s=t.x*uN;int c=int(clamp(floor(s),0.,uN-1.));return vec2((mix(uCols[c],uCols[c+1],s-float(c))-.5)*mix(uCut.x,uCut.y,1.-t.y),(1.-t.y)*uCut.z);}
vec2 paper(vec2 m){float v=m.y/uCut.z,u=m.x/mix(uCut.x,uCut.y,v)+.5;int c=0;for(int i=1;i<int(uN);i++)if(u>=uCols[i])c=i;return vec2((float(c)+(u-uCols[c])/(uCols[c+1]-uCols[c]))/uN,1.-v);}
uniform float uOwn; // where on the dice this cloth looks: no two have worn alike
uniform sampler2D uNz; // numbers from the dice, 64 by 64. Asked between its points with a soft step, so that no corners show
float nz(vec2 p,int s){p+=vec2(float(s*17&63),float(s*29&63))+.5;vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return texture(uNz,(i+f)*.015625)[s&3]*1.7-.85;}
vec4 nq(vec2 p){p+=.5;vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return texture(uNz,(i+f)*.015625)*1.7-.85;} // four at once
float fm(vec2 p,int o,int s){float a=.5,r=0.;for(int i=0;i<o;i++){r+=a*nz(p,s+i);p=p*2.03+7.1;a*=.5;}return r;}
`;
const FS_CLOTH_GROUND =
  GLSL_SEWN +
  `
in vec2 uv;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform int uKind;uniform vec3 uDye[5]; // the nap in its hollows, where light falls, where another dye shows; the bare threads, dark and light
void main(){vec2 m=cloth(uv);float W=mix(uCut.x,uCut.y,1.-uv.y),u=m.x/W,px=uCut.w,edge=W*.5-abs(m.x);
 vec4 A=nq(m*vec2(4.6,3.1)+3.+uOwn),B=nq(m*vec2(10.3,7.7)+31.+uOwn),C=nq(m*29.+11.+uOwn),D=nq(m*67.+5.),E=nq(m/px*.29);
 float c1=clamp(.5+.75*A.x+.45*B.x+.15*C.x,0.,1.),c2=clamp(.5+.60*B.y+.45*C.y+.2*D.y,0.,1.);
 if(uKind==1){ // oilskin: black, cracked where it folded, shining where it is wet
  float a=abs(nz(m*vec2(18.,14.)+uOwn,3)*.6+C.x*.4),b=abs(nz(m*vec2(70.,40.)+uOwn,2)*.7+D.x*.3),ck=smoothstep(.06,.0,a)+.5*smoothstep(.08,.0,b);
  vec3 col=mix(uDye[0],uDye[1],c1)*(.8+.4*c2);col=mix(col,uDye[4],ck*.35*c2);
  o0=vec4(col,1.);o1=vec4(.34+.30*c2+.2*ck,0.,.42-.16*ck+.10*(c2-.5),1.);return;}
 if(uKind==2){ // sailcloth: one over, one under, flax spun by hand, so that every thread swells and thins; grey where it was wet for long, pale where it was folded
  float P=max(.0021,px*2.3);vec2 q=m/P+.30*nq(m*33.).xy;ivec2 c=ivec2(floor(q));vec2 f=fract(q)-.5;bool up=((c.x+c.y)&1)==0;
  float a=up?f.x:f.y,b=up?f.y:f.x,i1=h2(up?ivec2(c.x,7):ivec2(c.y,9),4096,3).x,slub=.72+.5*i1+.25*D.x,th=clamp(1.-3.6*a*a/slub,0.,1.)*(1.-1.5*b*b);
  float crease=smoothstep(.07,.0,abs(nz(m*vec2(9.,5.)+vec2(m.y*3.,uOwn),5)))*smoothstep(.1,.6,B.x+.3);
  vec3 col=mix(uDye[0],uDye[1],clamp(c1*.7+c2*.4,0.,1.));col=mix(col,uDye[2],smoothstep(.15,.75,A.w+.5*B.z+.2*C.w));
  col*=(.60+.48*th)*(.84+.32*i1);col=mix(col,uDye[4],crease*.45);
  o0=vec4(col,1.);o1=vec4(.93,0.,.30+th*.12+.03*(i1-.5)+.05*crease,1.);return;}
 // twill, two over and two under, so that ribs climb across it
 float P=max(.0019,px*2.2);vec2 q=m/P+.42*nq(m*41.).xy;ivec2 c=ivec2(floor(q));vec2 f=fract(q)-.5;int k=(c.x+c.y)&3;bool up=k<2;
 float a=up?f.x:f.y,t=(float(up?k:k-2)+(up?f.y:f.x)+.5)*.5,id=h2(up?ivec2(c.x,7):ivec2(c.y,9),4096,3).x,th=(1.-4.*a*a)*(.40+.60*sin(t*PI));
 // the nap goes first where the folds stand out, over the shoulders, and along the edges
 float fold=1.-abs(nz(vec2(u*8.5+.20*B.z+uOwn,m.y*1.5+3.),11))*2.6,worn=smoothstep(.22,.92,fold*.75+.85*B.w+.55*C.z+.25*D.z+.5*smoothstep(.20,.03,m.y)+.4*smoothstep(.05,.0,edge));
 vec3 nap=mix(uDye[0],uDye[1],c1);nap=mix(nap,uDye[2],smoothstep(.0,.7,A.y+.4*B.y));nap*=.80+.40*c2;
 vec3 bare=mix(uDye[3],uDye[4],c2);
 float fz=E.x*.6+D.w*.4;
 vec3 col=mix(nap*(.90+.16*th+.16*fz),bare*(.50+.62*th),worn*.72)*(.90+.20*id);
 float h=.30+th*mix(.045,.125,worn)+.030*fz*(1.-worn)+.02*(id-.5);
 // the sides are turned over once and sewn
 float turn=smoothstep(.0148,.0132,edge+.0012*D.x);h+=turn*.11;col*=1.+.10*turn;
 o0=vec4(col,1.);o1=vec4(.94-.07*worn,0.,h,1.);}`;
// a: from, to | b: width, height, chance, turns a metre | c: colour, kind (0 thread, 1 patch, 2 bite) | d: rough, metal, dives at its ends, grain
const VS_THREAD =
  GLSL_SEWN +
  `
layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 d;out vec3 vP;flat out vec4 vB;flat out vec4 vC;flat out vec4 vD;out vec2 vM;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1),D=a.zw-a.xy;float L=length(D);D/=max(L,1e-6);float r=b.x*.5+uCut.w+(c.w>.5?.012:0.);
 vP=vec3((q.x*2.-1.)*r,mix(-r,L+r,q.y),L);vM=a.xy+D*vP.y+vec2(-D.y,D.x)*vP.x;vB=b;vC=c;vD=d;gl_Position=vec4(paper(vM)*2.-1.,0.,1.);}`;
const FS_THREAD =
  GLSL_SEWN +
  `
in vec3 vP;flat in vec4 vB;flat in vec4 vC;flat in vec4 vD;in vec2 vM;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){float px=uCut.w,r=vB.x*.5,L=vP.z,s=vB.z*91.;
 if(vC.w>1.5){ // a bite: soft at the rim, so that the last pass can leave threads standing in it. Narrow at the far end if it is a tear
  float w=r*mix(1.,.12,vD.x*clamp(vP.y/max(L,1e-4),0.,1.)),y=vP.y<0.?-vP.y:max(vP.y-L,0.);float e=length(vec2(max(abs(vP.x),0.),y))-w+(nz(vM*70.,5)*.0045+nz(vM*230.,6)*.0016)*vD.y;
  o0=o1=vec4(0.,0.,0.,smoothstep(vD.z,-vD.z*.35,e));return;}
 if(vC.w>.5){ // a patch: cut by eye, its edge turned under
  float e=min(r-abs(vP.x),L*.5-abs(vP.y-L*.5))+nz(vM*26.,int(s))*.0030+nz(vM*90.,int(s)+1)*.0008,P=max(.0021,px*2.3);vec2 q=vec2(vP.x,vP.y)/P+.3*nz(vM*40.,7);ivec2 c=ivec2(floor(q));vec2 f=fract(q)-.5;bool up=((c.x+c.y)&1)==0;
  float a=up?f.x:f.y,b=up?f.y:f.x,th=(1.-3.6*a*a)*(1.-1.6*b*b),id=h2(up?ivec2(c.x,3):ivec2(c.y,5),4096,int(s)).x,n=fm(vM*19.,3,int(s));
  vec3 col=vC.rgb*(.62+.44*th)*(.80+.40*id)*(1.+.7*n);float fold=smoothstep(.0,.004,e)*smoothstep(.0095,.0065,e);
  o0=vec4(col*(1.+.12*fold),smoothstep(-.5,.5,e/px));o1=vec4(vD.x,vD.y,vB.y+th*.085+fold*.07,o0.a);return;}
 float y=vP.y<0.?-vP.y:max(vP.y-L,0.),e=length(vec2(vP.x,y)),x=clamp(vP.x/r,-1.,1.),al=smoothstep(r+px*.45,r-px*.55,e);if(al<=0.)discard;
 float pr=sqrt(max(0.,1.-x*x)),dive=mix(1.,smoothstep(-r*.6,r*2.6,min(vP.y,L-vP.y)),vD.z),tw=vB.w>0.?sin((vP.y*vB.w+x*.34+vB.z)*TAU):0.;
 vec3 col=vC.rgb*(.56+.50*pr)*mix(.50,1.,dive)*(1.+.26*tw)*(1.+vD.w*nz(vec2(vP.y*420.,s),7));
 o0=vec4(col,al);o1=vec4(vD.x+.10*(1.-pr),vD.y,vB.y*mix(.55,1.,dive)+.17*pr*mix(.5,1.,dive)+.05*tw*pr,al);}`;
const FS_CLOTH_FINISH =
  GLSL_SEWN +
  `
in vec2 uv;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D uA;uniform sampler2D uB;uniform vec3 uFray;uniform vec4 uSea;uniform int uKind; // what it is spun of, seen where it comes apart | where the wet begins (metres from the neck), how much salt, silt, raggedness of the hem
vec4 soft4(float a,float b,vec4 x){vec4 t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
void main(){vec2 m=cloth(uv),e=1./vec2(textureSize(uA,0));vec4 A=texture(uA,uv),B=texture(uB,uv);float px=uCut.w,h=B.b,H=uCut.z,s1=0.,s2=0.;
 for(int i=0;i<4;i++){float a=float(i)*1.5708+.4;s1+=texture(uB,uv+vec2(cos(a),sin(a))*e*1.6).b;}
 for(int i=0;i<6;i++){float a=float(i)*1.0472+.1;s2+=texture(uB,uv+vec2(cos(a),sin(a))*e*4.6).b;}
 float near=h-s1*.25,far=h-s2/6.,top=texture(uB,uv-vec2(0.,e.y*1.2)).b-texture(uB,uv+vec2(0.,e.y*1.2)).b;
 vec3 col=A.rgb;float rough=B.r,metal=B.g,lit=step(rough,.12)*step(.5,A.a),em=0.;
 // light comes from above here, always: what faces the neck is brighter, and a thread keeps its own shade beside it
 col*=1.+clamp(near*2.6+far*1.5,-.55,.40)+clamp(top*1.15,-.24,.30);
 vec4 N=nq(vec2(m.x*3.1,m.y*1.3)+40.+uOwn),M=nq(m*23.+8.+uOwn),Q=nq(m*59.+2.);float n0=N.x*.6+nz(vec2(m.x*7.3,m.y*3.)+uOwn,82)*.35,n1=M.x*.6+Q.x*.4,n2=nz(m/px*.27,1);
 // what each tide left: a hard white edge above, and dust of salt fading below it
 vec4 yA=vec4(uSea.x)+vec4(-.31,-.235,-.15,-.055)+.060*nq(vec2(m.x*3.3,17.)+uOwn)+.018*nq(vec2(m.x*13.,29.)+uOwn)+.006*nq(vec2(m.x*47.,41.)),d=m.y-yA,g=soft4(-.5,.22,nq(vec2(m.x*9.,53.)+uOwn)+n1*.6);
 vec4 k=soft4(-px*.9,px*.4,d)*(.95*exp(-max(d,vec4(0.))*400.)+.50*exp(-max(d,vec4(0.))*48.))*g*vec4(.62,1.,.72,.9);
 float salt=max(max(k.x,k.y),max(k.z,k.w))*uSea.y*(.66+.60*n2)*(1.+near*5.);
 float wet=smoothstep(-.02,.06,m.y-uSea.x-.10*n0-.02*n1),mud=smoothstep(.27,-.06,H-m.y+.13*n0+.06*n1)*uSea.z+.38*uSea.z*smoothstep(.0,-.07,far)*smoothstep(.4,.9,m.y/H);
  // the lower half hangs where no light comes: years of dry salt and silt in the wool are all that shows of it there
  float dust=uSea.y*smoothstep(.34,1.02,m.y/H+.16*n0+.05*n1)*(.34+.30*n1+.22*n2);
 vec3 silt=vec3(.405,.350,.270)*(.75+.5*(n1+.5));
 col=mix(col,silt,clamp(mud,0.,.72));metal*=1.-.8*mud;
 col*=mix(1.,.86,wet);rough=mix(rough,rough*.44,wet);
 col=mix(col,vec3(.76,.725,.645),clamp(salt*(1.-.25*wet),0.,.8));rough=mix(rough,.95,clamp(salt,0.,1.));metal*=1.-clamp(salt*1.3,0.,1.);
 // gold holds a little of every light there is; the lamp in the sign more
 em=metal*metal*.25*clamp(.35+near*5.+(h-.45)*1.3,0.,1.);if(lit>.5){rough=.55;em=.8;}
  // and the hem a breath of it, or nobody would see how it is torn: down there only the floor shines on it
  em=max(em,smoothstep(.38,.92,m.y/H)*uSea.y*(.075+.12*clamp(salt,0.,1.)+.05*mud)*(1.-.5*clamp((m.y-H+.012)/.05,0.,1.)));
 // the hem and every bite: warp and weft let go one thread at a time
 vec4 J=nq(vec2(m.x*21.,3.)),J2=nq(vec2(m.x*67.,5.));
 float hem=(H-m.y-.004-uSea.w*(.030*(.5+J.x)+.012*(.5+J2.y)))/.010,cov=min(A.a,clamp(hem,0.,1.));
 float P=max(.0019,px*2.2);vec2 q=m/P+.42*nq(m*41.).xy;ivec2 c=ivec2(floor(q));vec2 f=abs(fract(q)-.5);float w0=h2(ivec2(c.x,21),4096,5).x,w1=h2(ivec2(c.y,23),4096,6).x;
 float keep=max((cov-(.06+.72*w0))*3.4+(.30-f.x)*1.9,(cov-(.12+.80*w1))*3.4+(.27-f.y)*1.9),whole=(cov-.86)*8.;float al=clamp(.5+max(keep,whole),0.,1.);if(cov<=.02)al=0.;
 float fray=smoothstep(.98,.45,cov);if(uKind==1){al=clamp(.5+(cov-.5)*6.,0.,1.);fray*=.3;}
 col=mix(col,uFray*(.7+.6*w0),fray*.62*(1.-metal));
 // colour runs on under the holes, so that no edge is drawn when the picture is seen small
 o0=vec4(clamp(col,0.,1.),al);o1=vec4(clamp(rough,.06,1.),clamp(metal,0.,1.),em,clamp(h,0.,1.));}`;
const HeroArt = {
  made: {},
  // a small steady dice, so that everybody's cape is the same cape
  dice(s) {
    return () => ((s = (s * 16807) % 2147483647) & 0xfffffff) / 0xfffffff;
  },
  // slow noise from the same dice, 0..1
  drift(r) {
    const N = 32,
      T = Float32Array.from({ length: N * N }, r);
    return (x, y) => {
      const i = floor(x),
        j = floor(y),
        u = x - i,
        v = y - j,
        a = u * u * (3 - 2 * u),
        b = v * v * (3 - 2 * v),
        t = (p, q) => T[((q % N) + N) % N * N + (((p % N) + N) % N)];
      return lerp(lerp(t(i, j), t(i + 1, j), a), lerp(t(i, j + 1), t(i + 1, j + 1), a), b);
    };
  },
  // what threads are spun of. turn: twists a metre
  GOLD: { c: [0.9, 0.67, 0.31], rough: 0.34, metal: 0.92, grain: 0.1 },
  OLD: { c: [0.56, 0.385, 0.185], rough: 0.46, metal: 0.8, grain: 0.14 },
  BROWN: { c: [0.4, 0.235, 0.115], rough: 0.54, metal: 0.5, grain: 0.12 },
  LIGHT: { c: [1, 0.86, 0.56], rough: 0.08, metal: 0, grain: 0.05 },
  INK: { c: [0.085, 0.1, 0.1], rough: 0.86, metal: 0, grain: 0.1 },
  PAD: { c: [0.2, 0.115, 0.07], rough: 0.9, metal: 0, grain: 0.2 },
  SILK: { c: [0.36, 0.17, 0.1], rough: 0.55, metal: 0, grain: 0.05 },
  CHART: { c: [0.67, 0.515, 0.3], rough: 0.52, metal: 0.45, grain: 0.15 },
  LINEN: { c: [0.58, 0.525, 0.4], rough: 0.88, metal: 0, grain: 0.2 },
  TWINE: { c: [0.36, 0.32, 0.25], rough: 0.85, metal: 0, grain: 0.3 },
  DARN: { c: [0.27, 0.165, 0.15], rough: 0.95, metal: 0, grain: 0.3 },
  RAVEL: { c: [0.3, 0.115, 0.092], rough: 0.95, metal: 0, grain: 0.3 },
  // the three programs. Whoever has a quiet moment before the hero is made may call this: the driver then compiles them meanwhile
  tools() {
    return (this.P = this.P || { ground: new Program('clothGround', FSV, FS_CLOTH_GROUND), thread: new Program('thread', VS_THREAD, FS_THREAD), finish: new Program('clothFinish', FSV, FS_CLOTH_FINISH) });
  },
  // his own oxblood wool, and the oilskin under it: five colours for the ground (uDye), and the loose thread's
  WOOL: { dye: [[0.165, 0.036, 0.048], [0.365, 0.1, 0.076], [0.235, 0.07, 0.098], [0.43, 0.185, 0.14], [0.52, 0.285, 0.215]], fray: [0.33, 0.15, 0.115] },
  OILED: { dye: [[0.075, 0.083, 0.066], [0.15, 0.15, 0.112], [0, 0, 0], [0, 0, 0], [0.36, 0.33, 0.25]], fray: [0.33, 0.15, 0.115] },
  // a sheet to sew on: size of the picture, the cut in metres, its columns. kind: 0 wool, 1 oilskin, 2 sailcloth
  sheet(w, h, cut, seed, cols, kind = 0, stuff = kind === 1 ? this.OILED : this.WOOL) {
    this.tools();
    const r = this.dice(seed),
      px = (cut[0] + cut[1]) / 2 / w;
    return { w, h, cut, cols, kind, stuff, r, px, W: y => lerp(cut[0], cut[1], y / cut[2]), on: [], bite: [], over: [], g: max(0.0014, px * 2.15), age: this.drift(r) };
  },
  // one thread from a to b: w wide, z high (0..1), of m, k as bright. end 1: it goes into the cloth at both ends, 0: it runs on
  yarn(L, r, ax, ay, bx, by, w, z, m, k = 1, end = 1, turn = 0) {
    L.push(ax, ay, bx, by, w, z, r(), turn, m.c[0] * k, m.c[1] * k, m.c[2] * k, 0, m.rough, m.metal, end, m.grain);
  },
  // the same line in even steps
  even(P, step) {
    const out = [P[0]];
    let left = step;
    for (let i = 0; i + 1 < P.length; i++) {
      const [ax, ay] = P[i],
        [bx, by] = P[i + 1],
        L = hyp(bx - ax, by - ay);
      let s = left;
      for (; s <= L; s += step) out.push([ax + ((bx - ax) * s) / L, ay + ((by - ay) * s) / L]);
      left = s - L;
    }
    return out;
  },
  // through a few points, smoothly
  bend(pts, n) {
    const out = [],
      m = pts.length - 1;
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * m,
        k = min(floor(u), m - 1),
        t = u - k,
        [a, b, c, d] = [-1, 0, 1, 2].map(j => pts[clamp(k + j, 0, m)]);
      out.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
    }
    return out;
  },
  side(P, i) {
    const a = P[max(i - 1, 0)],
      b = P[min(i + 1, P.length - 1)],
      L = hyp(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  },
  // how much is left of the work at a place, 0 gone .. 1 as new. S.lost: more of it gone than of his
  left(S, x, y) {
    const n = S.age(x * 21 + 5, y * 21) * 0.6 + S.age(x * 63, y * 63 + 9) * 0.4;
    return clamp((n - 0.2 - (S.lost || 0) - 0.2 * smooth(0.55, 1, y / S.cut[2])) * 3.2, 0, 1);
  },
  // silver-gilt goes brown where the air got at it
  dull(S, x, y) {
    return lerp(0.52, 1.06, smooth(0.25, 0.62, S.age(x * 11 + 17, y * 11 + 3) * 0.65 + S.age(x * 37, y * 37 + 21) * 0.35));
  },
  // gold laid along a line, row beside row, and held down by small stitches set like bricks
  laid(S, line, rows, m, o = {}) {
    const g = (o.g || S.g) * 1.04,
      w = g * (o.fat || 1.2),
      step = max(0.0042, S.px * 4.4),
      P = this.even(line, step),
      r = S.r,
      every = o.every || 2;
    for (let q = 0; q < rows; q++) {
      const d = (q - (rows - 1) / 2) * g;
      let from = null;
      for (let i = 0; i < P.length; i++) {
        const [nx, ny] = this.side(P, i),
          x = P[i][0] + nx * d,
          y = P[i][1] + ny * d,
          l = this.left(S, x, y);
        if (from && l > 0.05 * r()) {
          const a = atan2(y - from[1], x - from[0]);
          this.yarn(S.on, r, from[0], from[1], x, y, w, (o.z || 0.5) + 0.02 * r(), m, this.dull(S, x, y) * (0.9 + 0.16 * cos(2 * a - 0.7) + 0.12 * r()), 0, o.turn || 0);
          if ((i + q * (every >> 1)) % every === 0 && o.couch !== null)
            this.yarn(S.on, r, x - nx * w * 0.52, y - ny * w * 0.52, x + nx * w * 0.52, y + ny * w * 0.52, max(0.0009, S.px * 1.15), (o.z || 0.5) + 0.13, o.couch || this.SILK, 0.8 + 0.4 * r());
        }
        from = l > 0.03 ? [x, y] : null;
      }
    }
  },
  // straight stitches side by side from edge to edge of a shape, over a padding that shows where they have gone
  satin(S, shape, lean, m, o = {}) {
    const c = cos(lean),
      s = sin(lean),
      Q = shape.map(([x, y]) => [x * c + y * s, y * c - x * s]),
      lo = min(...Q.map(p => p[1])),
      hi = max(...Q.map(p => p[1])),
      g = S.g,
      n = max(1, round((hi - lo) / g)),
      r = S.r,
      sheen = 0.96 + 0.15 * cos(2 * lean - 0.7);
    for (let i = 0; i < n; i++) {
      const y = lo + ((i + 0.5) * (hi - lo)) / n,
        X = [];
      for (let j = 0; j < Q.length; j++) {
        const a = Q[j],
          b = Q[(j + 1) % Q.length];
        if (a[1] < y !== b[1] < y) X.push(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]));
      }
      X.sort((a, b) => a - b);
      for (let j = 0; j + 1 < X.length; j += 2) {
        const a = X[j] - g * 0.3 * r(),
          b = X[j + 1] + g * 0.3 * r(),
          mid = (a + b) / 2,
          px = mid * c - y * s,
          py = mid * s + y * c,
          l = o.whole ? 1 : this.left(S, px, py),
          z = (o.z || 0.5) + min(0.16, (b - a) * 9),
          to = q => [q * c - y * s, q * s + y * c],
          A = to(a),
          B_ = to(b);
        if (l < 0.9) this.yarn(S.on, r, ...A, ...B_, g * 1.5, z - 0.17, this.PAD, 0.8 + 0.4 * r());
        if (l < 0.12 * r()) continue;
        // one in a while has snapped: half of it is left
        const cut = l < 0.35 && r() < 0.4 ? lerp(0.3, 0.8, r()) : 1,
          E = cut < 1 ? to(lerp(a, b, cut)) : B_;
        this.yarn(S.on, r, ...A, ...E, g * 1.16, z + 0.03 * r(), m, (o.k || 1) * sheen * this.dull(S, px, py) * (0.86 + 0.28 * r()));
      }
    }
  },
  // satin stitch across a line that swells and thins like a pen's: wide(t) → metres
  swell(S, line, wide, m, o = {}) {
    const P = this.even(line, S.g * 0.98),
      n = P.length,
      r = S.r,
      t = o.lean || 0.5;
    for (let i = 0; i < n; i++) {
      const [nx, ny] = this.side(P, i),
        w = wide(i / n) / 2,
        [x, y] = P[i],
        l = this.left(S, x, y),
        dx = nx * w - ny * w * t,
        dy = ny * w + nx * w * t;
      if (l < 0.08 + 0.1 * r()) continue;
      this.yarn(S.on, r, x - dx, y - dy, x + dx, y + dy, S.g * 1.2, (o.z || 0.5) + 0.02 * r(), m, this.dull(S, x, y) * (0.94 + 0.16 * cos(2 * atan2(dy, dx) - 0.7)) * (0.86 + 0.26 * r()));
    }
  },
  // small stitches in a row, each one a little out of line
  running(S, line, m, o = {}) {
    const P = this.even(line, o.step || 0.0086),
      r = S.r,
      w = o.w || max(0.0011, S.px * 1.35);
    for (let i = 0; i + 1 < P.length; i++) {
      const [ax, ay] = P[i],
        [bx, by] = P[i + 1],
        f = o.fill || 0.66;
      if (o.skip && o.skip(ax, ay)) continue;
      if (this.left(S, ax, ay) < 0.22 + 0.25 * r()) continue;
      const j = () => (r() - 0.5) * w * 0.7;
      this.yarn(S.on, r, ax + j(), ay + j(), lerp(ax, bx, f) + j(), lerp(ay, by, f) + j(), w, o.z || 0.4, m, this.dull(S, ax, ay) * (0.8 + 0.35 * r()));
    }
  },
  circle: (x, y, R0, n = 64, sx = 1, from = 0) => Array.from({ length: n + 1 }, (_, i) => [x + sin(from + (i / n) * TAU) * R0 * sx, y - cos(from + (i / n) * TAU) * R0]),
  // figures as a sailor sews them, a stitch from corner to corner: x 0..2, y 0..4, one stroke after the other
  DIGIT: ['10212314030110', '011014;0424', '0110210424', '002012231404', '200323;2024', '20000212231404', '20020314231202', '002014;0222', '10210314230110', '04222110011222'],
  number(S, x, y, n, s, m, a = 0) {
    const t = String(n),
      c = cos(a),
      q = sin(a),
      w = max(0.0011, S.px * 1.35);
    [...t].forEach((d, i) => {
      for (const run of this.DIGIT[+d].split(';'))
        for (let k = 0; k + 3 < run.length; k += 2) {
          const X = [0, 2].map(j => (i * 3 + +run[k + j]) * s * 0.8),
            Y = [1, 3].map(j => +run[k + j] * s);
          if (this.left(S, x + X[0], y + Y[0]) < 0.2) continue;
          this.yarn(S.on, S.r, x + X[0] * c - Y[0] * q, y + X[0] * q + Y[0] * c, x + X[1] * c - Y[1] * q, y + X[1] * q + Y[1] * c, w, 0.42, m, this.dull(S, x, y) * (0.85 + 0.3 * S.r()));
        }
    });
  },
  // the sign of the order: a lamp in the middle of the winds, hung on a line, with the lead under it and the sea on both sides
  sign(S, x, y, s, o = {}) {
    const { GOLD, OLD, BROWN, INK, LIGHT } = this,
      sx = o.sx || 1.08,
      at = (a, r0, side = 0) => [x + (sin(a) * r0 + cos(a) * side) * s * sx, y + (-cos(a) * r0 + sin(a) * side) * s],
      put_ = L => L.map(([a, b]) => [x + a * s * sx, y + b * s]),
      few = o.few;
    // the line it hangs on
    if (o.line) this.laid(S, [[x + 0.012, o.line], [x + 0.004, (o.line + y - 1.8 * s) / 2], at(0, 1.72)], few ? 1 : 2, GOLD, { z: 0.5, turn: 190, fat: 1.6, every: 3, g: few ? 0 : S.g * 1.35 });
    // the card: a band of laid gold, a cord, and the thirty-two points between them
    if (!few) {
      this.laid(S, this.circle(x, y, 1.11 * s, 72, sx), 4, OLD, { z: 0.42 });
      this.laid(S, this.circle(x, y, 1.335 * s, 72, sx), 1, GOLD, { z: 0.44, turn: 240, fat: 1.5, every: 4 });
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * TAU,
          big = i % 4 === 0 ? 0 : i % 2 ? 0.055 : 0.085;
        if (big) this.satin(S, [at(a, 1.27 - big, -0.024), at(a, 1.27, -0.03), at(a, 1.27, 0.03), at(a, 1.27 - big, 0.024)], a, GOLD, { z: 0.42 });
      }
    } else this.laid(S, this.circle(x, y, 1.12 * s, 40, sx), 2, OLD, { z: 0.42 });
    // light goes out between the points
    if (!few)
      for (let i = 0; i < 8; i++)
        for (const [d, r1, rows] of [[-0.17, 0.86, 1], [0, 0.98, 2], [0.17, 0.86, 1]]) {
          const a = ((i + 0.5) / 8) * TAU + d;
          this.laid(S, [at(a, 0.6), at(a, r1)], rows, GOLD, { z: 0.4, couch: null });
        }
    // eight points of the wind, each half in shade
    for (const k of [1, 3, 5, 7, 0, 2, 4, 6]) {
      const a = (k / 8) * TAU,
        main = !(k & 1),
        R1 = main ? 1.78 : 1.1,
        wd = main ? 0.215 : 0.155,
        A = at(a, 0.42),
        T = at(a, R1);
      this.satin(S, [A, at(a, 0.6, -wd), T], a + 0.42, GOLD, { z: main ? 0.52 : 0.46 });
      this.satin(S, [A, at(a, 0.6, wd), T], a - 0.42, BROWN, { z: main ? 0.52 : 0.46, k: 1.1 });
      if (!few) {
        this.laid(S, [at(a, 0.5), T], 1, GOLD, { z: main ? 0.62 : 0.56, every: 3, fat: 1 });
        this.laid(S, [at(a, 0.5, -wd * 0.75), at(a, 0.6, -wd * 1.05), T, at(a, 0.6, wd * 1.05), at(a, 0.5, wd * 0.75)], 1, OLD, { z: main ? 0.56 : 0.5, every: 3, fat: 1 });
      }
    }
    // the lamp, on a round of night-coloured wool
    this.satin(S, this.circle(x, y, 0.5 * s, 28, sx), 0.6, INK, { z: 0.44 });
    this.laid(S, this.circle(x, y, 0.52 * s, 48, sx), few ? 1 : 3, GOLD, { z: 0.6 });
    const L = (P, a, m, z = 0.6, k = 1, whole = 0) => this.satin(S, put_(P), a, m, { z, k, whole });
    L([[0, -0.2], [0.1, -0.04], [0.105, 0.07], [0.05, 0.15], [-0.05, 0.15], [-0.105, 0.07], [-0.1, -0.04]], 1.57, LIGHT, 0.55, 1, 1);
    if (!few) {
      L([[-0.2, -0.2], [-0.1, -0.345], [0.1, -0.345], [0.2, -0.2]], 1.45, GOLD);
      L([[-0.235, 0.2], [0.235, 0.2], [0.17, 0.3], [-0.17, 0.3]], 1.7, GOLD);
      for (const q of [-1, 1]) L([[q * 0.205, -0.2], [q * 0.15, -0.2], [q * 0.165, 0.2], [q * 0.22, 0.2]], 0.2, GOLD);
      this.laid(S, this.circle(x, y - 0.4 * s, 0.055 * s, 12, sx), 1, GOLD, { z: 0.62, couch: null });
    }
    // the lead: three faces of one heavy thing
    const y0 = 2.14, y1 = 3.42, w0 = 0.115, w1 = 0.235;
    this.laid(S, [at(PI, 1.74), at(PI, 2.04)], few ? 1 : 2, GOLD, { z: 0.5, turn: 190, fat: 1.4 });
    this.laid(S, this.circle(x, y + 2.09 * s, 0.075 * s, 14, sx), 1, GOLD, { z: 0.56, couch: null });
    const face = (a, b, lean, m, k) => L([[w0 * a, y0], [w0 * b, y0], [w1 * b, y1 - 0.05], [w1 * b * 0.86, y1], [w1 * a * 0.86, y1], [w1 * a, y1 - 0.05]], lean, m, 0.54, k);
    face(-1, -0.3, 0.35, GOLD, 1.04);
    face(-0.3, 0.36, 0, OLD, 1.12);
    face(0.36, 1, -0.35, BROWN, 1.05);
    if (!few) {
      for (const q of [-1, 1]) this.laid(S, put_([[q * w0 * 1.06, y0], [q * w1 * 1.04, y1 - 0.05], [q * w1 * 0.88, y1 + 0.02], [0, y1 + 0.03]]), 1, OLD, { z: 0.56, every: 3 });
      for (const v of [0.13, 0.86]) {
        const w = lerp(w0, w1, v) * 1.1,
          Y = lerp(y0, y1, v);
        this.laid(S, put_([[-w, Y], [w, Y]]), 2, GOLD, { z: 0.7, every: 3 });
      }
    }
  },
  // a sea in one line: each wave has a body and a lip that curls over. 1 wide
  WAVE: [[-0.52, -0.05], [-0.5, 0.02], [-0.3, 0.07], [-0.12, 0.18], [0, 0.35], [0.1, 0.5], [0.24, 0.58], [0.38, 0.54], [0.45, 0.42], [0.42, 0.31], [0.35, 0.27], [0.365, 0.36], [0.35, 0.435], [0.28, 0.465], [0.21, 0.42], [0.175, 0.33], [0.18, 0.22], [0.24, 0.12], [0.36, 0.04], [0.52, 0.01], [0.52, -0.05]],
  waves(S, place, n, m, o) {
    for (let i = 0; i < n; i++) this.satin(S, this.WAVE.map(([a, b]) => place(i + 0.5 + a, b)), o.lean, m, o);
  },
  // one breaking wave of a running scroll, in its own measure: 1 wide
  CURL: [[-0.52, 0], [-0.24, 0.02], [0.02, 0.15], [0.13, 0.36], [0.02, 0.56], [-0.18, 0.56], [-0.27, 0.38], [-0.16, 0.25], [-0.02, 0.29], [-0.03, 0.4], [-0.1, 0.41]],
  // a row of them from a to b, their backs to the side of `up`
  scroll(S, place, n, wide, m) {
    const C = this.bend(this.CURL, 40);
    for (let i = 0; i < n; i++) this.swell(S, C.map(([a, b]) => place(i + 0.5 + a, b)), t => wide * (0.45 + 0.75 * sin(PI * min(1, t * 1.7)) * (t < 0.62 ? 1 : 0.6)), m);
  },
  // lines of equal depth over a sea floor nobody has seen
  chart(S, box, levels, skip) {
    const r = S.r,
      N = 30,
      M = 42,
      hills = Array.from({ length: 7 }, () => [r(), r(), 0.1 + 0.2 * r(), r() < 0.5 ? 0.5 : -0.4]),
      F = new Float32Array((N + 1) * (M + 1)),
      [x0, y0, x1, y1] = box,
      px = (i, j) => {
        const y = lerp(y0, y1, j / M);
        return [lerp(x0, x1, i / N) * S.W(y), y];
      };
    for (let j = 0; j <= M; j++)
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          v = j / M;
        let s = v * 1.15 + u * 0.35;
        for (const [a, b, c, d] of hills) s += d * exp(-((u - a) * (u - a) * 1.4 + (v - b) * (v - b)) / (2 * c * c));
        F[j * (N + 1) + i] = s;
      }
    for (let l = 0; l < levels; l++) {
      const L = -0.2 + (l * 2) / levels,
        ends = new Map(),
        segs = [];
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const o = j * (N + 1) + i,
            c = [F[o] - L, F[o + 1] - L, F[o + N + 2] - L, F[o + N + 1] - L];
          if (c[0] < 0 === c[1] < 0 && c[1] < 0 === c[2] < 0 && c[2] < 0 === c[3] < 0) continue;
          // where it crosses the four sides; a side is named by its cell, so that neighbours meet
          const cut = [];
          for (const [a, b, X, Y, dx, dy, id] of [[0, 1, i, j, 1, 0, o * 2], [1, 2, i + 1, j, 0, 1, o * 2 + 3], [3, 2, i, j + 1, 1, 0, (o + N + 1) * 2], [0, 3, i, j, 0, 1, o * 2 + 1]])
            if (c[a] < 0 !== c[b] < 0) cut.push([px(X + (dx * c[a]) / (c[a] - c[b]), Y + (dy * c[a]) / (c[a] - c[b])), id]);
          if (cut.length !== 2) continue;
          for (const q of cut) ends.has(q[1]) ? ends.get(q[1]).push(segs.length) : ends.set(q[1], [segs.length]);
          segs.push(cut);
        }
      const used = new Uint8Array(segs.length);
      for (let i = 0; i < segs.length; i++) {
        if (used[i]) continue;
        used[i] = 1;
        const line = segs[i].slice();
        for (const last of [1, 0])
          for (;;) {
            const e = last ? line[line.length - 1] : line[0],
              n = ends.get(e[1]).find(q => !used[q]);
            if (n === undefined) break;
            used[n] = 1;
            const q = segs[n][0][1] === e[1] ? segs[n][1] : segs[n][0];
            last ? line.push(q) : line.unshift(q);
          }
        if (line.length < 5) continue;
        const main = l % 4 === 1;
        this.running(S, line.map(q => q[0]), this.CHART, main ? { step: 0.0092, fill: 0.86, w: max(0.0016, S.px * 1.7), skip } : { step: 0.0098, fill: 0.58, skip });
      }
    }
  },
  // sewn on where the cloth had gone: hand is whose stitches they are
  patch(S, x, y, w, h, a, c, hand, m) {
    const r = S.r,
      s = sin(a),
      q = cos(a),
      to = (u, v) => [x + u * q - v * s, y + u * s + v * q],
      A = to(0, -h / 2),
      B_ = to(0, h / 2),
      st = max(0.0013, S.px * 1.6);
    S.on.push(...A, ...B_, w, 0.43, r(), 0, ...c, 1, 0.93, 0, 0, 0);
    const go = (ax, ay, bx, by, z = 0.56) => r() > 0.05 && this.yarn(S.on, r, ...to(ax, ay), ...to(bx, by), st, z, m, 0.8 + 0.4 * r(), 1, 260);
    for (const [L, W, f] of [[w, h, (u, v) => [u, -v]], [w, h, (u, v) => [u, v]], [h, w, (u, v) => [-v, u]], [h, w, (u, v) => [v, u]]]) {
      const gap = hand === 0 ? 0.0074 : hand === 1 ? 0.0105 : 0.0125,
        n = round(L / gap);
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n - 0.5) * L + (r() - 0.5) * 0.002,
          v = W / 2,
          j = (r() - 0.5) * 0.0022;
        if (hand === 0) go(...f(u - 0.0016 + j, v - 0.0052), ...f(u + 0.0016, v + 0.0046));
        else if (hand === 1) {
          go(...f(u, v + 0.0025), ...f(u + j, v - 0.0075));
          go(...f(u, v + 0.0025), ...f(u + gap, v + 0.0025));
        } else {
          go(...f(u - 0.004, v - 0.0062 + j), ...f(u + 0.004, v + 0.004));
          go(...f(u + 0.004, v - 0.0062), ...f(u - 0.004, v + 0.004 + j), 0.62);
        }
      }
    }
  },
  // a hole woven shut again, not quite in the right red
  darn(S, x, y, w, h) {
    const r = S.r,
      wool = S.darn || this.DARN,
      g = max(0.0022, S.px * 2.3),
      n = round(w / g),
      m = round(h / g);
    for (let i = 0; i < n; i++) {
      const X = x + (i / (n - 1) - 0.5) * w;
      this.yarn(S.on, r, X, y - h / 2 - 0.006 * r(), X + (r() - 0.5) * 0.002, y + h / 2 + 0.006 * r(), g * 0.86, 0.37, wool, 0.8 + 0.4 * r(), 1, 300);
    }
    for (let j = 0; j < m; j++)
      for (let i = j & 1; i < n; i += 2) {
        const X = x + ((i - 0.72) / (n - 1) - 0.5) * w,
          Y = y + (j / (m - 1) - 0.5) * h;
        this.yarn(S.on, r, X, Y, X + g * 1.5, Y + (r() - 0.5) * 0.001, g * 0.9, 0.46, wool, 0.9 + 0.5 * r());
      }
  },
  // taken out of the cloth. tear: it runs on and narrows upward
  hole(S, x, y, R0, a = 0, long = 1) {
    const s = sin(a) * R0 * long * 0.6,
      c = cos(a) * R0 * long * 0.6;
    S.bite.push(x - s, y - c, x + s, y + c, R0 * 2, 0, S.r(), 0, 0, 0, 0, 2, 0, 1, min(0.0045, R0 * 0.8), 0);
  },
  tear(S, x, y, w, x1, y1, soft = 0.006, rough = 0.6) {
    S.bite.push(x, y, x1, y1, w, 0, S.r(), 0, 0, 0, 0, 2, 1, rough, soft, 0);
  },
  // an end that hangs: it leaves at (x, y) and wanders down for l metres
  loose(S, x, y, l, m, w, sway = 0.5, a = 0) {
    const r = S.r,
      n = 6;
    let px = x,
      py = y,
      d = a;
    for (let i = 0; i < n; i++) {
      d = d * 0.8 + (r() - 0.5) * sway * 2;
      const qx = px + (sin(d) * l) / n,
        qy = py + (cos(d) * l) / n;
      this.yarn(S.over, r, px, py, qx, qy, w * (1 - 0.4 * (i / n)), 0.62, m, 0.75 + 0.3 * r(), 0, 240);
      px = qx;
      py = qy;
    }
  },
  // the graphics card sews it
  finish(S, sea) {
    const P = this.tools(),
      { w, h } = S,
      n = S.cols.length - 1,
      cols = new Float32Array(17).fill(1);
    cols.set(S.cols);
    S.dyes = new Float32Array(S.stuff.dye.flat());
    if (!this.P.dice) {
      const r = this.dice(99);
      this.P.dice = texture({ w: 64, h: 64, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, wrap: gl.REPEAT, data: Uint8Array.from({ length: 16384 }, () => r() * 255.99) });
    }
    const all = p => p.use().set('uCols', cols).set('uN', n).set('uCut', S.cut[0], S.cut[1], S.cut[2], S.px).set('uOwn', S.own || 0).set('uNz', this.P.dice),
      pic = levels => texture({ w, h, ifmt: gl.RGBA8, levels, aniso: levels > 1 ? 4 : 0 }),
      a = pic(1),
      b = pic(1),
      art = pic(floor(Math.log2(max(w, h))) + 1),
      art2 = pic(floor(Math.log2(max(w, h))) + 1),
      onto = (x, y) => {
        const f = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x.t, 0);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, y.t, 0);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
        gl.viewport(0, 0, w, h);
        return f;
      },
      f0 = onto(a, b),
      was = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE].filter(k => gl.isEnabled(k));
    for (const k of was) gl.disable(k);
    all(P.ground).set('uKind', S.kind).set('uDye', S.dyes);
    fsTri();
    const vao = gl.createVertexArray(),
      vb = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    all(P.thread);
    gl.enable(gl.BLEND);
    // threads leave the cover of the cloth as it is, bites take it away, and what hangs loose brings its own
    for (const [L, ...how] of [
      [S.on, gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE],
      [S.bite, gl.ZERO, gl.ONE, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA],
      [S.over, gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA],
    ]) {
      if (!L.length) continue;
      gl.blendFuncSeparate(...how);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.STREAM_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.length / 16);
    }
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    gl.deleteVertexArray(vao);
    gl.deleteBuffer(vb);
    const f1 = onto(art, art2);
    all(P.finish).set('uA', a).set('uB', b).set('uSea', sea).set('uKind', S.kind).set('uFray', S.stuff.fray);
    fsTri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f0);
    gl.deleteFramebuffer(f1);
    a.free();
    b.free();
    gl.activeTexture(gl.TEXTURE15);
    for (const t of [art, art2]) {
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    const sent = R.q < 2 ? [this.thinner(art), this.thinner(art2)] : [art, art2];
    for (const k of was) gl.enable(k);
    return { art: sent[0], art2: sent[1] };
  },
  // The threads are painted finer than any picture shows them: the largest level would only be read by an eye less than a metre and a half away. A phone lets go of it, and with it
  // of three quarters of the memory
  thinner(t) {
    const w = t.w >> 1,
      h = t.h >> 1,
      n = floor(Math.log2(max(w, h))) + 1,
      u = texture({ w, h, ifmt: gl.RGBA8, levels: n, aniso: 4 }),
      f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    for (let l = 0; l < n; l++) {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, l + 1);
      gl.activeTexture(gl.TEXTURE15);
      gl.bindTexture(gl.TEXTURE_2D, u.t);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, l, 0, 0, 0, 0, max(1, w >> l), max(1, h >> l));
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    t.free();
    return u;
  },
  cape(cols, slits, rows) {
    if (this.made.cape) return this.made.cape;
    const H = 1.09,
      w = [512, 768, 1024][R.q] || 1024,
      S = this.sheet(w, w * 2, [0.66, 1.12, H], 7, cols),
      { r, W } = S,
      { GOLD, OLD, CHART, LINEN, TWINE, RAVEL } = this,
      X = 0.0,
      Y = 0.365,
      s = 0.098,
      side = (q, d, y) => q * (W(y) / 2 - d);
    // the chart, everywhere but under the sign
    this.chart(S, [-0.44, 0.13, 0.44, 1.06], 13, (x, y) => hyp((x - X) / 1.08, y - Y) < 0.145 || (abs(x - X) < 0.05 && y > Y && y < 0.73) || (abs(x - X) < 0.25 && y > 0.575 && y < 0.69));
    for (let i = 0; i < 22; i++) {
      const y = lerp(0.16, 1.0, (i + r()) / 22),
        x = (r() - 0.5) * 0.76 * W(y);
      if (hyp(x - X, y - Y) > 0.17 && (abs(x - X) > 0.07 || y < 0.3 || y > 0.76) && (y < 0.56 || y > 0.7 || abs(x - X) > 0.27)) this.number(S, x, y, 1 + ((r() * 98) | 0), 0.0037, CHART, (r() - 0.5) * 0.3);
    }
    // along both sides: a scale of fathoms, and the sea running down between two cords
    for (const q of [-1, 1]) {
      const run = d => Array.from({ length: 41 }, (_, i) => [side(q, d, (i / 40) * H), (i / 40) * H]);
      this.laid(S, run(0.0195), 1, GOLD, { z: 0.46, turn: 200, fat: 1.35, every: 3 });
      this.laid(S, run(0.053), 2, OLD, { z: 0.44, every: 3 });
      const n = 25,
        P = H / n;
      this.scroll(S, (t, b) => [side(q, 0.0265 + b * 0.034, t * P), t * P], n, 0.0062, GOLD);
      for (let i = 1; i < 44; i++) {
        const y = (i / 44) * H,
          l = i % 4 ? 0.007 : 0.015;
        this.laid(S, [[side(q, 0.0585, y), y], [side(q, 0.0585 + l, y), y]], i % 4 ? 1 : 2, OLD, { z: 0.42, couch: null });
      }
      // whipped down where it is turned over
      for (let y = 0.004; y < H; y += 0.0082) if (r() > 0.07) this.yarn(S.on, r, side(q, 0.0165, y + 0.003), y + 0.003, side(q, 0.0105, y), y, max(0.0011, S.px * 1.35), 0.46, TWINE, 0.7 + 0.4 * r());
    }
    // the sea on both sides of the lead
    for (const q of [-1, 1]) {
      this.waves(S, (t, b) => [X + q * (0.262 - t * 0.054), 0.634 - b * 0.05], 4, GOLD, { lean: q * 1.15, z: 0.5 });
      this.waves(S, (t, b) => [X + q * (0.236 - t * 0.047), 0.664 - b * 0.034], 4, OLD, { lean: q * 1.15, z: 0.46 });
      this.swell(S, Array.from({ length: 40 }, (_, i) => [X + q * lerp(0.05, 0.2, i / 39), 0.681 + 0.0045 * sin(i * 0.5)]), t => 0.0058 * (0.4 + 0.6 * abs(cos(t * 9.5))) * smooth(1, 0.7, t) + 0.0008, OLD);
    }
    this.sign(S, X, Y, s, { line: 0.004 });
    // what others have mended
    this.patch(S, -0.252, 0.735, 0.08, 0.112, 0.1, [0.4, 0.365, 0.285], 0, LINEN);
    this.patch(S, 0.262, 0.5, 0.066, 0.058, -0.16, [0.155, 0.2, 0.19], 2, LINEN);
    this.patch(S, 0.02, 0.895, 0.102, 0.078, 0.22, [0.33, 0.285, 0.205], 1, TWINE);
    this.patch(S, 0.31, 0.83, 0.07, 0.09, -0.05, [0.24, 0.07, 0.06], 0, TWINE);
    this.darn(S, -0.055, 0.775, 0.03, 0.036);
    this.darn(S, 0.235, 0.66, 0.024, 0.03);
    this.darn(S, -0.225, 0.435, 0.026, 0.03);
    // moths, and worse than moths
    for (const [x, y, R0, l] of [[-0.29, 0.545, 0.006, 1.3], [0.07, 0.79, 0.0065, 1.2], [0.335, 0.72, 0.0065, 1.5], [-0.09, 0.96, 0.008, 1], [-0.05, 0.835, 0.004, 1]]) this.hole(S, x, y, R0, r() * 3, l);
    for (let i = 0; i < 26; i++) {
      const y = lerp(0.2, 1.04, sqrt(r())),
        x = (r() - 0.5) * 0.9 * W(y);
      if (hyp(x - X, y - Y) > 0.12) this.hole(S, x, y, 0.0012 + 0.0024 * r() * r(), r() * 3);
    }
    // torn twice from the hem, along the threads. Where the cut has a slit the cloth hangs in two parts, and nothing may be left between them: whatever
    // remained of that narrow column would be pulled wide as the slit opens, face the lantern and burn red
    for (const [c, row] of slits) {
      const y = ((row - 0.7) / (rows - 1)) * H,
        mid = (cols[c] + cols[c + 1]) / 2 - 0.5,
        w = (cols[c + 1] - cols[c]) * 1.1;
      S.bite.push(mid * W(H), H + 0.02, mid * W(y + 0.05), y + 0.05, w * W(H) * 1.0, 0, 0.3, 0, 0, 0, 0, 2, 0.24, 0.25, 0.003, 0);
      this.tear(S, mid * W(y + 0.06), y + 0.06, w * W(y) * 0.95, mid * W(y), y, 0.004, 0.35);
      // a few threads still hold it together at the top, and the rest hang from both lips
      for (let i = 0; i < 7; i++) {
        const v = y + 0.006 + 0.006 * i + 0.004 * r(),
          q = (cols[c + 1] - cols[c]) * W(v) * 0.6;
        if (r() < 0.75) this.yarn(S.over, r, mid * W(v) - q, v - 0.002 * r(), mid * W(v) + q, v + 0.003 * r(), S.px * 1.5, 0.4, RAVEL, 0.7 + 0.5 * r(), 0);
      }
    }
    // what is left of the hem, turned over once and sewn
    this.running(S, Array.from({ length: 21 }, (_, i) => [((i / 20) * 0.96 - 0.48) * W(H - 0.05), H - 0.052 + 0.002 * sin(i * 2.1)]), TWINE, { step: 0.0095, fill: 0.55 });
    // the hem is worn to ribbons
    for (let i = 0; i < 15; i++) {
      const x = ((i + 0.2 + 0.6 * r()) / 15 - 0.5) * W(H),
        d = H * (0.03 + 0.16 * r() * r() + 0.09 * abs(sin(i * 1.9 + 1)));
      this.tear(S, x, H + 0.01, 0.007 + 0.022 * r(), x + (r() - 0.5) * 0.012, H - d, 0.0045);
    }
    for (let i = 0; i < 46; i++) {
      const y = H - 0.012 - 0.13 * r() * r();
      this.loose(S, (r() - 0.5) * 0.98 * W(y), y, 0.02 + 0.05 * r(), RAVEL, S.px * 1.7, 0.45);
    }
    // gold that has let go
    for (const [x, y, l, a] of [[X + 0.108, Y + 0.07, 0.05, 0.6], [X - 0.12, Y + 0.05, 0.036, -0.4], [X + 0.02, 0.716, 0.055, 0.2], [X - 0.176, 0.63, 0.04, -0.3], [side(-1, 0.05, 0.62), 0.62, 0.05, 0.4], [side(1, 0.05, 0.44), 0.44, 0.045, -0.5], [side(1, 0.03, 0.8), 0.8, 0.06, -0.2]]) this.loose(S, x, y, l, GOLD, S.g * 0.9, 0.9, a);
    return (this.made.cape = { ...this.finish(S, [0.9, 1, 0.72, 1]), layer: 25, cl: [1.4, 2.3, 0, 0] });
  },
  // the tabard in front: the same cloth, narrower, and the sign sewn smaller by the same hand
  tab() {
    if (this.made.tab) return this.made.tab;
    const rich = R.q > 0,
      H = 0.64,
      S = this.sheet(rich ? 256 : 128, rich ? 768 : 512, [0.19, 0.24, H], 23, [0, 0.25, 0.5, 0.75, 1]),
      { r, W } = S,
      { GOLD, OLD, CHART, RAVEL, TWINE } = this,
      side = (q, d, y) => q * (W(y) / 2 - d);
    for (const q of [-1, 1]) {
      const run = d => Array.from({ length: 21 }, (_, i) => [side(q, d, (i / 20) * H), (i / 20) * H]);
      this.laid(S, run(0.0175), 1, GOLD, { z: 0.46, turn: 200, fat: 1.3, every: 3 });
      for (let i = 1; i < 32; i++) {
        const y = (i / 32) * H;
        this.laid(S, [[side(q, 0.021, y), y], [side(q, 0.021 + (i % 4 ? 0.006 : 0.013), y), y]], 1, OLD, { z: 0.42, couch: null });
      }
      for (let y = 0.004; y < H; y += 0.0085) if (r() > 0.07) this.yarn(S.on, r, side(q, 0.0155, y + 0.003), y + 0.003, side(q, 0.0095, y), y, S.px * 1.4, 0.46, TWINE, 0.7 + 0.4 * r());
    }
    this.sign(S, 0, 0.17, 0.036, { few: 1, line: 0.004 });
    for (let i = 0; i < 4; i++) this.number(S, (r() - 0.6) * 0.1, 0.36 + i * 0.05, 3 + ((r() * 90) | 0), 0.0034, CHART, (r() - 0.5) * 0.3);
    this.hole(S, -0.04, 0.5, 0.007, 0.5, 1.2);
    for (let i = 0; i < 5; i++) {
      const x = ((i + 0.2 + 0.6 * r()) / 5 - 0.5) * W(H);
      this.tear(S, x, H + 0.01, 0.006 + 0.014 * r(), x + (r() - 0.5) * 0.01, H * (0.95 - 0.13 * r()), 0.0045);
    }
    for (let i = 0; i < 12; i++) this.loose(S, (r() - 0.5) * 0.98 * W(H), H - 0.012 - 0.05 * r(), 0.015 + 0.03 * r(), RAVEL, S.px * 1.7, 0.45);
    return (this.made.tab = { ...this.finish(S, [0.56, 0.42, 0.6, 1]), layer: 25, cl: [0.44, 1.28, 0.37, 0] });
  },
  // the tail of the oilskin under it: black, cracked, shining where it is wet
  oilskin() {
    if (this.made.oil) return this.made.oil;
    const S = this.sheet(128, 512, [0.27, 0.39, 0.62], 41, [0, 0.2, 0.4, 0.6, 0.8, 1], 1),
      r = S.r;
    for (let i = 0; i < 6; i++) {
      const x = ((i + 0.2 + 0.6 * r()) / 6 - 0.5) * 0.39;
      this.tear(S, x, 0.63, 0.008 + 0.02 * r(), x + (r() - 0.5) * 0.02, 0.62 * (0.95 - 0.1 * r()), 0.003);
    }
    return (this.made.oil = { ...this.finish(S, [0.52, 0.32, 0.5, 0.8]), layer: 31 });
  },
};
