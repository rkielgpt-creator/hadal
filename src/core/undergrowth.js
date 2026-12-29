// ───────────────────────── undergrowth: what is small and alive on the ground (docs/UNDERGROWTH.md) ─────────────────────────
// Every plant, shell and crystal is a bundle of twelve ribbons (six when it is far off), and every ribbon is a bow: it stands in one spot, leaves
// it at an angle, and bends by so much over its length. The vertex shader works the bow out. So a blade of grass bends instead of shearing, a fern
// can lie rolled up and unroll, and a worm can go back into its tube. All bundles have the same corners in the same order, and what makes one a
// fern and another a mussel is read from a texture. That way one call draws everything near and one more the rest, however many kinds there are.
// Where they grow is worked out with the ground (src/gen/undergrowth.js); how they look and behave is said in core/plants.js.
const UG = { fine: [12, 4], coarse: [6, 2], texels: 5, bytes: 24, looks: 8, kinds: 16, forms: 3, fronts: 4, movers: 12 };
UG.wide = (UG.fine[0] * (UG.fine[1] + 1) + UG.coarse[0] * (UG.coarse[1] + 1)) * 2 * UG.texels;
UG.from = UG.fine[0] * (UG.fine[1] + 1) * 2 * UG.texels; // where the coarse bundle begins in its row

// ───── making one bundle. Angles: `a` round the upright, `lean` away from it, `bend` more of the same over the whole length
class Bundle {
  constructor(fine, chance) {
    [this.S, this.K] = fine ? UG.fine : UG.coarse;
    this.fine = fine;
    this.c = chance;
    this.data = new Float32Array(this.S * (this.K + 1) * 2 * UG.texels * 4);
    this.at = 0; // ribbons used so far
  }
  // where the bow of o stands at t, before anything moves it: [x, y, z], and the angle it has there
  bow(o, t) {
    const l = o.lean || 0,
      b = abs(o.bend || 0) < 0.01 ? 0.01 : o.bend,
      e = l + b * t,
      h = (o.len * (cos(l) - cos(e))) / b,
      p = o.p || [0, 0, 0];
    return [p[0] + h * sin(o.a || 0), p[1] + (o.len * (sin(e) - sin(l))) / b, p[2] + h * cos(o.a || 0), e];
  }
  // one ribbon. `bold`: not of the part that is shy; `plain`: without the pattern of its kind. edge(t, side) → [across, out, the way its face looks (0 out, a quarter turn along), how far that looks up the ribbon]
  put(o, edge) {
    if (this.at >= this.S) return;
    const { K, data } = this,
      p = o.p || [0, 0, 0],
      say = (f, t, d) => (f === undefined ? d : typeof f === 'function' ? f(t) : f);
    for (let k = 0; k <= K; k++) {
      const t = o.t ? o.t(k / K) : k / K;
      for (let q = 0; q < 2; q++) {
        const side = q * 2 - 1,
          [s, n, f, up] = edge(t, side),
          i = ((this.at * (K + 1) + k) * 2 + q) * UG.texels * 4;
        data.set(
          [p[0], p[1], p[2], o.a || 0, o.len, o.lean || 0, abs(o.bend || 0) < 0.01 ? 0.01 : o.bend, t, s, n, f, up || 0,
            o.plain ? 3 : o.u ? o.u(side) : side, say(o.paint, t, t), say(o.shade, t, 0.35 + 0.65 * min(1, t * 1.6)), o.order || 0,
            say(o.flex, t, 1), o.hold || 0, say(o.glow, t, 0), o.bold ? 1 : 0],
          i,
        );
      }
    }
    this.at++;
  }
  // a flat one: w(t) is half its width, twist(t) how far it has turned on itself
  ribbon(o) {
    this.put(o, (t, side) => {
      const w = o.w(t) * side,
        a = o.twist ? o.twist(t) : 0;
      return [w * cos(a), w * sin(a), -a, 0];
    });
  }
  // m ribbons that close round the bow like staves: r(t) is the radius, `flat` how much thinner it is one way, `sharp` leaves the edges
  // between them, `in` shows the inside, `spin` turns it
  turned(o, m) {
    const a0 = o.spin || 0,
      a1 = a0 + TAU,
      e = 0.02;
    for (let i = 0; i < m; i++) {
      const A = lerp(a0, a1, i / m),
        B = lerp(a0, a1, (i + 1) / m);
      this.put({ ...o, u: o.u || (q => lerp(A, B, q * 0.5 + 0.5) / TAU) }, (t, side) => {
        const a = side < 0 ? A : B,
          r = o.r(t),
          c = o.sharp ? (A + B) / 2 : a,
          dr = (o.r(min(1, t + e)) - o.r(max(0, t - e))) / ((min(1, t + e) - max(0, t - e)) * o.len),
          k = o.flat || 1,
          f = atan2(sin(c), cos(c) / k),
          up = r < 1e-4 && t > 0.5 ? PI / 2 : -Math.atan(dr);
        return o.in ? [r * sin(a), r * cos(a) * k, f + PI, -up] : [r * sin(a), r * cos(a) * k, f, up];
      });
    }
  }
}

const VS_UNDER =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `
in vec4 i_a;in vec4 i_b;in vec4 i_c;in vec4 i_d; // where | turn, size, which bundle, rank | hue, a number of its own, shade of the ground, front | slope x z
uniform mat4 uVP;uniform sampler2D uUg;uniform vec4 uUk[128];uniform int uAt;uniform vec4 uGr[4];uniform vec4 uGq[4];uniform vec4 uMv[12];uniform int uMvn;uniform vec4 uGu[4];uniform vec4 uThin;uniform vec3 uBnC;uniform vec4 uRing[4];uniform vec4 uWay[2];uniform float uPx;uniform float uTick;
out vec3 vL;out vec3 vP;out vec3 vN;out vec4 vU;flat out vec4 vF;flat out vec4 vB;
void main(){
 gl_Position=vec4(0.,0.,2.,1.);vL=vP=vN=vec3(0.);vU=vF=vB=vec4(0.);
 vec2 w=i_a.xz;float dist=distance(i_a.xyz,uEye);
 // the farther off, the fewer: those of low rank shrink away first
 float keep=clamp((uThin.z*1.1*pow(clamp((uThin.y-dist)/(uThin.y-uThin.x),0.,1.),1.4)-i_b.w)*9.,0.,1.);if(keep<=0.)return;
 // what would hide him, or the foe he watches, keeps low (R.way)
 for(int i=0;i<2;i++)if(uWay[i].w>0.&&dist<9.){vec3 a=uWay[i].xyz-uEye,q=i_a.xyz+vec3(0.,.35,0.)-uEye;float l=length(a),z=dot(q,a)/l;if(z>0.)keep*=1.-.85*(1.-smoothstep(.45,1.1,length(q-a*(z/l))*l/(uWay[i].w*max(z,.01))))*(1.-smoothstep(l-1.6,l-.9,z));}
 // how long ago the light passed here, in seconds
 float ago=99.,gold=0.,live=1.;int S=int(i_c.w*255.+.5);
 if(S>0){vec4 f=uGr[S-1],q=uGq[S-1];live=q.w;if(q.x>0.){float n=textureLod(uCau,w*.043+i_a.y*.031+f.w,1.).b+.5*textureLod(uCau,i_a.zy*.13+w.x*.09,1.).a-.75;ago=(f.z-distance(w,f.xy)-max(i_a.y,0.)*.35-n*5.-q.y)/q.x;gold=q.z;}}
 if(ago<=0.||live<=0.)return;
 ivec2 at=ivec2(uAt+gl_VertexID*5,int(i_b.z*255.+.5));vec4 A=texelFetch(uUg,at,0),B=texelFetch(uUg,at+ivec2(1,0),0),C=texelFetch(uUg,at+ivec2(2,0),0),D=texelFetch(uUg,at+ivec2(3,0),0),E=texelFetch(uUg,at+ivec2(4,0),0);
 if(B.x<=0.)return;
 int k=int(E.w)*8;vec4 k0=uUk[k],k1=uUk[k+1],k2=uUk[k+2],k3=uUk[k+3],k4=uUk[k+4],k5=uUk[k+5],k6=uUk[k+6],k7=uUk[k+7];
 float t=B.w,sd=i_c.y;
 // who goes by, and what was struck near here
 vec2 W=vec2(0.);float by=0.;
 for(int i=0;i<uMvn;i++){vec2 d=w-uMv[i].xy;float l=max(length(d),.02),r=uMv[i].z;W+=d/l*(smoothstep(r,r*.25,l)*uMv[i].w);by=max(by,smoothstep(r*2.6,r*1.1,l)*uMv[i].w);}
 W*=k5.z;
 for(int i=0;i<4;i++){vec4 q=uGu[i];if(q.w<=0.)continue;vec2 d=w-q.xy;float l=max(length(d),.1),b=q.z-l;if(b>0.){W+=d/l*q.w*exp(-b*.30)*(1.+.7*sin(b*2.2+sd*4.));by=max(by,q.w*exp(-b*.12));}}
 for(int i=0;i<4;i++){vec4 q=uRing[i];if(q.w<=0.)continue;vec2 d=w-q.xy;float l=max(length(d),.1),b=q.z-l;W+=d/l*min(q.w,1.)*exp(-b*b*2.5)*1.3;}
 // the current: slow swells that run through the whole meadow, and a shiver of its own in every blade
 {float a=dot(w,uCur.xy),g=textureLod(uCau,w*.019-uCur.xy*(uT*.024),1.).g,h=sin(a*1.1-uT*1.25+sd*1.6)*.5+sin(a*.43-uT*.62)*.5;
  W+=uCur.z*(uCur.xy*(.10+.75*max(g-.25,0.)+.17*h)+vec2(-uCur.y,uCur.x)*(.13*sin(uT*.83+sd*9.+a*.6)+.07*sin(uT*2.3+A.w*5.+sd*31.-t*2.4)));}
 // sprouting: a spring lets go. Shy things run the same way back when somebody comes near
 float x=(ago-sd*k7.z-D.w*k4.w)/k5.x,e=x<=0.?0.:1.-exp(-4.4*x)*cos(6.*x);float open=e*(1.-k5.y*by*step(fract(E.w),.2)),shut=1.-open;
 float size=i_b.y*4.*keep*live*smoothstep(0.,.3,x);if(size<=.001)return;
 float L=B.x*size*max(mix(k4.x,1.,open),0.),lean=B.y+k4.y*shut,bend=B.z+k4.z*shut;if(abs(bend)<.01)bend=.01;
 // the bow
 float an=A.w+i_b.x*TAU,th=lean+bend*t;vec3 U=normalize(vec3(i_d.x*k7.y,1.,i_d.y*k7.y)),H=normalize(cross(vec3(cos(an),0.,-sin(an)),U)),G=cross(U,H);
 float cy=cos(i_b.x*TAU),sy=sin(i_b.x*TAU);vec3 root=vec3(A.x*cy+A.z*sy,0.,A.z*cy-A.x*sy)*(size*(E.y>0.?clamp(open,0.,1.):1.));root+=U*(A.y*size*max(open,0.)-dot(root,U)-.012*size);
 // a twig rides on what it grows from
 if(E.y>0.){vec3 r2=root+vec3(W.x,0.,W.y)*(k5.w*E.y*size);root=r2*(length(root)/max(length(r2),1e-4));}
 vec3 q=(H*(cos(lean)-cos(th))+U*(sin(th)-sin(lean)))*(L/bend),T=H*sin(th)+U*cos(th),M=H*cos(th)-U*sin(th);
 // pushed over it keeps its length, so it comes down as it gives way
 W*=k5.w*E.x;float wl=length(W);W*=min(1.,1.5/max(wl,1e-3));vec3 q2=q+vec3(W.x,0.,W.y)*(L*t*t);float l0=length(q);if(l0>1e-4)q=q2*(l0/max(length(q2),1e-4));
 T=normalize(T+vec3(W.x,0.,W.y)*(1.8*t));M=normalize(M-T*dot(M,T));vec3 X=cross(T,M);
 // no thinner than the picture can show
 float hw=max(abs(C.x),abs(C.y)),fat=hw>1e-5?clamp(uPx*dist*.55/(hw*size),1.,3.):1.;
 vec3 P=i_a.xyz+root+q+(X*C.x+M*C.y)*(size*fat*mix(1.,.15,clamp(shut,0.,1.)*k6.w));
 vec3 N=normalize((M*cos(C.z)+X*sin(C.z))*cos(C.w)+T*sin(C.w));
 vec3 V=normalize(uEye-P);
 // its colour: root, middle, tip
 vec3 alb=D.y<.5?mix(k0.rgb,k1.rgb,D.y*2.):mix(k1.rgb,k2.rgb,D.y*2.-1.);float hue=(i_c.x-.5)*2.;alb*=max(vec3(1.+.30*hue,1.+.10*hue,1.-.25*hue),0.);
 alb=paint(alb,P,.62);
 float ao=D.z*mix(.45,1.,i_c.z),tl=k1.w,rough=k0.w,gloss=k2.w;
 // light: the sea's, the lantern's and those of all flames, found at every corner
 float vis=visAt(P+vec3(0.,.25,0.)),sh=seaSh1(P,.0012);{vec3 s=(uMD*vec4(P,1.)).xyz*.5+.5;if(inBox(s))sh*=texture(uShD,vec3(s.xy,s.z-.0016));}
 vec3 Lc=sh>0.?uLC*sh*cookieL(seaP(P),max(5.2,log2(dist*uPx*1600.))):vec3(0.);
 vec3 Ns=normalize(mix(N,U*(dot(N,V)<0.?-1.:1.),k7.w));float f=clamp(dot(N,V)*5.,-1.,1.),nl=dot(Ns,uL),an2=abs(nl),re=.5*(an2+nl*f),tr=.5*(an2-nl*f),fw=max(dot(-V,uL),0.);fw*=fw;fw*=fw*fw;
 vec3 thru=alb*(.35+alb/(max(alb.r,max(alb.g,alb.b))+.02));
 vec3 col=Lc*ao*(alb*.32*(re+.12)+thru*tl*(.40*tr+1.4*fw*tr+.07));
 for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-P;float d2=dot(l,l),r=uPL[i].w;if(d2>r*r)continue;l/=sqrt(d2);float wn=1.-(d2/(r*r))*(d2/(r*r));float nn=dot(Ns,l),na=abs(nn),b=max(dot(-V,l),0.);b*=b;b*=b*b;
  col+=uPC[i].rgb*(wn*wn/(d2*.62+.36)*mix(.6,1.,ao))*(alb*.16*(na+nn*f+.2)+thru*tl*(.5*(na-nn*f))*(.30+1.2*b));}
 vec3 amb=allRound(uAmbU,uAmbD,N*f,vis);col+=amb*ao*(alb+thru*tl*.35);
 #ifdef GLOW
 col+=glowAt(P)*(alb*(.42*ao)+thru*tl*.22);
 #endif
 // the water it is wet with mirrors what is round it
 {float nv=abs(dot(N,V)),fr=1.-nv;fr*=fr*fr;col+=textureLod(uEnv,reflect(-V,N*(f<0.?-1.:1.)),rough*5.2).rgb*((.12+.88*vis)*ao*gloss*(.045+.5*fr*(1.-rough)));}
 // light of its own. Some of it wakes when something passes
 float br=mix(1.,.45+.75*(.5-.5*cos(uT*.8976-dot(w,uCur.xy)*.05)),k3.w);col+=k3.rgb*(E.z*br*(1.-min(k7.x,1.)+k7.x*by*(1.+.6*sin(uT*5.+t*6.-sd*20.)))*clamp(open,0.,1.));
 if(gold>0.)col+=uBnC*(gold*(.05+1.5*t*t)*D.z*exp(-max(x,0.)*2.8));
 float from=i_d.z*127.;from+=from<-.5?256.:0.;from=from>.5?min(mod(uTick-from+255.,255.)/15.,1.):1.;
 vL=col;vP=P;vN=N;vB=vec4(X,i_d.w>0.?-from:from);vU=vec4(D.x,t,min(max(Lc.r,max(Lc.g,Lc.b)),12.)*ao*gloss,ao*gloss);vF=vec4(k6.x,k6.y,k6.z,max(rough*rough,.03));gl_Position=uVP*vec4(P,1.);}`;

const FS_UNDER =
  `
#define PI 3.14159265
uniform vec3 uEye;uniform vec3 uL;uniform vec3 uLC;uniform vec4 uPL[8];uniform vec4 uPC[8];uniform int uPN;uniform float uTick;
in vec3 vL;in vec3 vP;in vec3 vN;in vec4 vU;flat in vec4 vF;flat in vec4 vB;out vec4 o;
void main(){
 // one level comes through the other as grain
 #ifdef CUT
 if(vB.w<1.){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+uTick*5.588,vec2(.06711056,.00583715))));if(vB.w<0.?n<-vB.w:n>=vB.w)discard;}
 #endif
 float u=vU.x,t=vU.y,e=abs(u),m=1.,bow=vF.z;int k=int(vF.x+.5);
 if(e>2.){u=e=bow=0.;}
 else if(k==0){float w=fwidth(u);m=mix(.80,1.16,e)*(1.-.34*smoothstep(.16+w,.04,e));} // a leaf with a rib down the middle
 else if(k==1){ // a feather: barbs on both sides of a quill. Too fine to be told apart they join two by two, down to three or four of them
  float q=t*vF.y-e*1.1,w=max(fwidth(q),1e-4),l=min(max(log2(w*2.6),0.),log2(vF.y*.28)),a=floor(l),s=exp2(-a),f=abs(fract(q*s)-.5)*2.,far=smoothstep(.5,1.1,w*s*.5);f=mix(f,abs(fract(q*s*.5)-.5)*2.,l-a);
  #ifdef CUT
  if(e>.13&&f>.86-.50*e+.5*far)discard;
  #endif
  m=mix(mix(.74,1.22,smoothstep(.9,.1,f)),.92,far)*(1.-.25*smoothstep(.14,.05,e));}
 else if(k==2){float q=t*vF.y,w=fwidth(q);m=mix(1.,.72+.5*smoothstep(.25,.75,abs(fract(q)-.5)*2.),1.-smoothstep(.3,.8,w));} // rings of growth
 else if(k==3){float w=fwidth(u);m=mix(.75,1.15,t)*(1.+.9*smoothstep(.86-w,1.,e));} // a crystal: light runs along its edges
 else if(k==4){vec2 q=vec2(u*vF.y*2.,t*vF.y+.5*floor(u*vF.y*2.)),w=fwidth(q),c=floor(q),h=fract(sin(vec2(dot(c,vec2(12.99,78.23)),dot(c,vec2(39.35,11.14))))*43758.55);float d=length((fract(q)-.5-(h-.5)*.5)*vec2(1.,.8));m=mix(1.,.80+.6*(.4+.8*h.x)*smoothstep(.42,.08,d),1.-smoothstep(.3,.8,max(w.x,w.y)));} // small polyps all over
 else if(k==5){float q=u*vF.y,w=fwidth(q);m=mix(1.,.62+.62*smoothstep(.15,.8,abs(fract(q)-.5)*2.),1.-smoothstep(.3,.9,w));} // ribs from the hinge to the rim
 vec3 V=normalize(uEye-vP),n0=normalize(vN),c=u*bow*vB.xyz+cross(n0,vB.xyz)*(.10*sin(t*23.+u*2.));vec3 N=normalize(n0*sqrt(max(1.-dot(c,c),.05))+c);if(dot(N,V)<0.)N=-N;float a2=vF.w*vF.w;vec3 col=vL*m;
 // a wet edge catches the sea light and the lantern
 {vec3 H=normalize(uL+V);float nh=max(dot(N,H),0.),d=(nh*a2-nh)*nh+1.;col+=normalize(uLC)*(vU.z*max(dot(N,uL),0.)*.045*min(a2/(PI*d*d+1e-6),5.));}
 if(uPN>0){vec3 l=uPL[0].xyz-vP;float d2=dot(l,l),r=uPL[0].w;if(d2<r*r){l/=sqrt(d2);vec3 H=normalize(l+V);float nh=max(dot(N,H),0.),d=(nh*a2-nh)*nh+1.,wn=1.-(d2/(r*r))*(d2/(r*r));col+=uPC[0].rgb*(wn*wn/(d2+.09)*vU.w*max(dot(N,l),0.)*.045*min(a2/(PI*d*d+1e-6),5.));}}
 o=vec4(min(max(col,0.),vec3(60.)),1.);}`;

const Undergrowth = {
  sites: new Map(), // key → what grows there: {n, bytes, cells, front, slot}
  id: null,
  all: [], // every kind that this region knows, its climes included: what the ground writes down is a number in this list
  list: [], // those that stand here just now, sixteen at the most: { kind }, or null where there is room for another
  near: 0, // drawn finely, and coarsely, in the last picture
  far: 0,
  thin: 1, // the share of them that this level can carry from here, and the share there is just now: it follows without haste
  want: 1,
  fresh: true,
  clock: 0,
  again: Infinity, // when to look again, though nothing moved
  view: { site: [], d: new Float32Array(3000), cell: new Uint16Array(3000), share: new Float32Array(3000), next: new Int16Array(3000), head: new Int16Array(40) },
  reach: [[3.4, 14], [4.4, 23], [11, 32]], // to here finely, and to here at all, by quality
  much: [0.5, 0.8, 1],
  most: [14e3, 30e3, 110e3], // triangles
  trail: new Float32Array(6 * 4),
  going: [], // those that burn
  airy: new Uint8Array(UG.kinds), // which places of `list` are feathers
  cut: [0, 0], // how many of the near and of the far ones, at the end of each lot, need the program with holes
  enter(id) {
    if (id === this.id) return;
    this.leave();
    this.id = id;
    this.all = Climes.grows(id);
    this.stale = new Set();
  },
  leave() {
    this.sites.clear();
    this.going.length = this.view.site.length = 0;
    this.id = null; // (its texture stays: half a megabyte that need not be sent again)
    this.list = [];
    this.all = [];
    this.near = this.far = 0;
    this.dirty = this.fresh = true;
  },
  // the place in `list` of a kind out of `all`. Kinds that stand nowhere any more make room for others; -1 if there is none
  seat(n) {
    const kind = this.all[n];
    if (!PLANTS[kind]) return -1;
    let i = this.list.findIndex(o => o && o.kind === kind);
    if (i >= 0) return i;
    if (this.list.length < UG.kinds) i = this.list.length;
    else {
      const used = new Set();
      for (const s of this.sites.values()) for (const k of s.kinds) used.add(k);
      i = this.list.findIndex((o, k) => !used.has(k));
      if (i < 0) return -1;
    }
    this.list = this.list.slice(); // whoever keeps something by it (audio/meadow.js) sees that it is another
    this.list[i] = { kind };
    this.stale.add(i);
    return i;
  },
  // ───── the bundles of what stands here as a texture, one row for every form of every kind, and how the kinds look as a table
  // Working one kind out takes a millisecond or two: one a picture, and until its turn has come none of it is drawn. It is asked for as its tile arrives, long before the front
  // of that lets anything sprout
  make() {
    const row = UG.wide * 4,
      looks = (this.looks = this.looks || new Float32Array(UG.kinds * UG.looks * 4));
    if (!this.tex) {
      this.tex = texture({ w: UG.wide, h: UG.kinds * UG.forms, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, filter: gl.NEAREST });
    }
    for (const i of this.stale) {
      const o = this.list[i], P = PLANTS[o.kind], a = new Float32Array(row * UG.forms);
      for (let f = 0; f < UG.forms; f++)
        for (const fine of [true, false]) {
          const b = new Bundle(fine, new Chance(gmix(gname(o.kind), f)));
          P.make(b, b.c);
          for (let k = 19; k < b.data.length; k += 20) b.data[k] = i + 0.4 * b.data[k];
          a.set(b.data, row * f + (fine ? 0 : UG.from * 4));
        }
      const c = (h, w) => [...hexRGB(h), w],
        s = P.sprout || {};
      looks.set(
        [
          c(P.colour[0], P.rough === undefined ? 0.5 : P.rough),
          c(P.colour[1], P.thin === undefined ? 0.6 : P.thin),
          c(P.colour[2], P.gloss === undefined ? 1 : P.gloss),
          [...(P.glow || [0, 0, 0]), P.breath || 0],
          [s.len === undefined ? 0.1 : s.len, s.lean || 0, s.curl || 0, s.order || 0],
          [s.time || 1.1, P.shy || 0, P.push === undefined ? 1 : P.push, P.sway === undefined ? 1 : P.sway],
          [P.paint || 0, P.lines || 0, P.round || 0, s.narrow || 0],
          [P.wakes || 0, P.hug || 0, s.late === undefined ? 0.5 : s.late, P.soft === undefined ? 0.35 : P.soft],
        ].flat(),
        i * UG.looks * 4,
      );
      gl.activeTexture(gl.TEXTURE15);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, i * UG.forms, UG.wide, UG.forms, gl.RGBA, gl.FLOAT, a);
      this.stale.delete(i);
      this.dirty = true;
      break;
    }
  },
  buffers() {
    const mk = ([S, K]) => {
      const ix = [];
      for (let s = 0; s < S; s++)
        for (let k = 0; k < K; k++) {
          const a = (s * (K + 1) + k) * 2;
          ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
        }
      const eb = gl.createBuffer();
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
      return { eb, k: ix.length };
    };
    this.cap = [1200, 3600, 8000][R.q || 0];
    this.W = new Uint32Array((this.cap * UG.bytes) / 4);
    this.X = new Uint32Array(this.W.length);
    // three in turn, so that none is written while the card still reads it
    const lv = [mk(UG.fine), mk(UG.coarse)];
    this.ring = [0, 1, 2].map(() => {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, this.W.byteLength, gl.DYNAMIC_DRAW);
      return {
        buf,
        lv: [lv[0], lv[1], lv[0], lv[1]].map(m => { // the last two for those with holes
          const v = gl.createVertexArray();
          gl.bindVertexArray(v);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.eb);
          for (let l = 6; l < 10; l++) {
            gl.enableVertexAttribArray(l);
            gl.vertexAttribDivisor(l, 1);
          }
          gl.bindVertexArray(null);
          return { v, k: m.k, from: -1 };
        }),
      };
    });
    this.turn = 0;
  },
  // ───── ground that comes and goes brings its own. s: {n, data, cells: five numbers for each cell of GROW_CELL metres: where its middle is (x, y, z), first place, how many}
  add(key, s, tile) {
    this.sites.delete(key);
    if (!s || !s.n) return;
    const m = s.cells.length / 5,
      site = { n: s.n, bytes: new Uint8Array(s.data), words: new Uint32Array(s.data), at: new Float32Array(s.data), cells: s.cells, slot: 0, front: null, tile, wait: !!(tile && tile.b) };
    site.lod = new Uint8Array(m); // drawn finely, coarsely or not at all, by cell, and since when
    site.when = new Float32Array(m).fill(-9);
    site.kinds = new Set();
    for (let i = 0, o = 14, seat = []; i < s.n; i++, o += UG.bytes) {
      const n = (site.bytes[o] / 3) | 0;
      if (seat[n] === undefined) (seat[n] = this.seat(n)), seat[n] >= 0 && site.kinds.add(seat[n]);
      if (seat[n] < 0) site.bytes[o - 1] = 0;
      else site.bytes[o] = seat[n] * 3 + (site.bytes[o] % 3);
    }
    this.sites.set(key, site);
    if (site.wait) this.follow(site);
    this.dirty = true;
  },
  // its plants keep to the front of the tile they stand on, as it comes and as it goes. The card is told of four fronts at once. Until it has
  // been told, and as long as the ground is only a sketch of what may be, nothing is drawn
  follow(site) {
    const b = site.tile.b,
      C = site.cells,
      used = [...this.sites.values()].map(q => q.slot);
    let k = 1,
      far = 0;
    while (used.includes(k)) k++;
    if (k > UG.fronts || b.cap <= 1) return;
    site.wait = false;
    for (let i = 0; i < C.length; i += 5) far = max(far, hyp(C[i] - b.x, C[i + 2] - b.z) + C[i + 1] * 0.35);
    // five seconds later the last of them stands
    site.front = { x: b.x, z: b.z, r: b.out ? 1e3 : -1, sd: b.sd, speed: b.speed, gold: b.gold, live: 1, end: far + 6 + b.speed * 5 };
    this.mark(site, k);
  },
  mark(site, slot) {
    site.slot = slot;
    for (let i = 0, o = 19; i < site.n; i++, o += UG.bytes) site.bytes[o] = slot;
    this.dirty = true;
  },
  // The hand-made ground does not come out of the generator, so what grows there is worked out here, in slices
  *home(W, run) {
    if (run !== W.run) return; // he has left already
    const b = W.nodes[0].box,
      x0 = floor(b[0]) - 4,
      z0 = floor(b[1]) - 4,
      w = (Math.ceil(b[2]) + 4 - x0) * 2 + 1,
      d = (Math.ceil(b[3]) + 4 - z0) * 2 + 1,
      L = { x0, z0, w, d, h: new Float32Array(w * d), D: new Float32Array(w * d).fill(99) },
      own = new Uint8Array(w * d),
      puts = [];
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++) {
        const o = j * w + i,
          x = x0 + i / 2,
          z = z0 + j / 2;
        L.h[o] = W.old.height.call(W, x, z);
        if (!(own[o] = W.fixedAt(x, z) ? 1 : 0)) continue;
        L.D[o] = W.old.walk.call(W, x, z);
      }
      if (j % 6 === 5) {
        yield;
        if (run !== W.run) return;
      }
    }
    for (const s of W.statics) {
      const l = s.vao && Batches.lists.get(s.vao);
      if (!l || s.name === 'spire' || s.name === 'ship') continue;
      const { lo, hi } = s.mesh,
        a = l.source,
        r = max(hi[0] - lo[0], hi[2] - lo[2]) * 0.4;
      for (let i = 0; i < a.length; i += 16) {
        const p = { m: s.name, wx: a[i + 3], wz: a[i + 11], yaw: atan2(-a[i + 8], a[i]), s: hyp(a[i], a[i + 4], a[i + 8]), k: { r, h: hi[1] }, lean: 0 };
        // what hangs high up or spans the way leaves the ground under it alone
        if (a[i + 7] + lo[1] * p.s - W.old.height.call(W, p.wx, p.wz) > 0.8 || r * p.s > 3) continue;
        puts.push(p);
      }
    }
    L.ao = shadeGround(L, puts);
    L.mine = o => own[o] === 1;
    yield;
    const [flat, round] = growRoom(puts),
      g = yield* undergrow(L, (Regions.defs[W.region] || {}).undergrowth || [], flat, round.concat((W.baked || []).map(s => [s[0], s[1], s[2] * 0.96])));
    if (run === W.run) this.add('home', g, null);
  },
  // Nothing grows within r of x, z any more, until this ground is made again: something has been set down there, or it burns. Then it goes within so
  // many seconds from the middle outwards, browned and shrivelled
  clear(x, z, r, secs = 0) {
    for (const s of this.sites.values())
      for (let i = 0, C = s.cells; i < C.length; i += 5) {
        if (abs(C[i] - x) > r + GROW_CELL / 2 || abs(C[i + 2] - z) > r + GROW_CELL / 2) continue;
        for (let k = C[i + 3], e = k + C[i + 4]; k < e; k++) {
          const o = k * UG.bytes,
            d = hyp(s.at[o / 4] - x, s.at[o / 4 + 2] - z);
          if (d > r || !s.bytes[o + 13]) continue;
          if (secs) this.going.push({ b: s.bytes, o, size: s.bytes[o + 13], shade: s.bytes[o + 18], t: (-0.4 * secs * d) / r, secs: secs * (0.45 + (0.15 * (k % 8)) / 8) });
          else s.bytes[o + 13] = 0;
          this.dirty = true;
        }
      }
  },
  shrivel(dt) {
    if ((this.wilt = (this.wilt || 0) + dt) < 0.05) return;
    for (let i = this.going.length - 1; i >= 0; i--) {
      const g = this.going[i],
        u = sat((g.t += this.wilt) / g.secs);
      if (u <= 0) continue;
      g.b[g.o + 13] = min(g.b[g.o + 13], round(g.size * (1 - u * u)));
      g.b[g.o + 16] = max(g.b[g.o + 16], round(255 * min(1, u * 4)));
      g.b[g.o + 18] = round(g.shade * (1 - min(1, u * 2.5)));
      if (u === 1) this.going.splice(i, 1);
    }
    this.wilt = 0;
    this.dirty = true;
  },
  drop(key) {
    if (this.sites.delete(key)) this.dirty = true;
  },
  // the fronts run on after their tile has set, until the last of its plants stands
  step(dt) {
    this.clock += dt;
    for (const s of this.sites.values()) {
      const b = s.tile && s.tile.b;
      if (s.wait && !b) {
        s.wait = false;
        this.dirty = true;
      } else if (s.wait || (!s.front && b && b.out)) this.follow(s);
      const f = s.front;
      if (!f) continue;
      if (b && b.out) {
        f.live = b.k === undefined ? 1 : max(0, b.k);
        continue;
      }
      f.r = b ? b.r : max(f.r, 0) + f.speed * dt;
      if (f.r > f.end) {
        s.front = null;
        this.mark(s, 0);
      }
    }
    if (abs(this.want - this.thin) > 0.004) {
      this.thin += clamp(this.want - this.thin, -0.5 * dt, 0.25 * dt);
      this.dirty = true;
    }
    this.tread(dt);
    if (this.going.length) this.shrivel(dt);
  },
  // who walks through it. What he has trodden down stands up again in a second or two
  tread(dt) {
    const pl = typeof G !== 'undefined' && G.player,
      A = (this.mv = this.mv || new Float32Array(UG.movers * 4)),
      T = this.trail;
    this.nmv = 0;
    if (!pl || !R.cam) return;
    let n = 0;
    const put = (x, z, r, k) => {
      if (n < UG.movers) A.set([x, z, r, k], n++ * 4);
    };
    put(pl.pos[0], pl.pos[2], 0.62, 1);
    for (let i = 0; i < T.length; i += 4) {
      T[i + 3] = max(0, T[i + 3] - dt / 1.8);
      if (T[i + 3] > 0.02) put(T[i], T[i + 1], 0.5, T[i + 3] * T[i + 3] * (3 - 2 * T[i + 3]) * 0.8);
    }
    const last = (this.last = this.last || [1e9, 0]);
    if (hyp(pl.pos[0] - last[0], pl.pos[2] - last[1]) > 0.55) {
      T.copyWithin(4, 0, T.length - 4);
      T.set([pl.pos[0], pl.pos[2], 0, 1]);
      last[0] = pl.pos[0];
      last[1] = pl.pos[2];
    }
    for (const f of G.foes || []) {
      if (n >= UG.movers) break;
      if (f.gone || dist2(f.pos, R.cam.pos) > this.reach[R.q || 0][0] + 3) continue;
      put(f.pos[0], f.pos[2], (f.r || 0.5) + 0.25, f.dead ? 0.8 : 1);
    }
    this.nmv = n;
  },
  // ───── what the lens can see, copied cell by cell: the fine ones first, the coarse behind them, each lot from near to far.
  // Where a cell goes from one to the other both are drawn for a quarter of a second, one coming through the other
  fill() {
    const c = R.cam,
      E = c.pos,
      q = R.q || 0,
      [near, end] = this.reach[q],
      now = this.clock,
      at = this.at || (this.at = new Float32Array([1e9, 0, 0, 0, 0, 0])),
      V = this.view;
    if (!this.dirty && now < this.again && hyp(E[0] - at[0], E[1] - at[1], E[2] - at[2]) < 0.4 && c.fwd[0] * at[3] + c.fwd[1] * at[4] + c.fwd[2] * at[5] > 0.9994) return;
    this.dirty = false;
    this.again = Infinity;
    at.set(E);
    at.set(c.fwd, 3);
    V.head.fill(-1);
    const pl = (this.planes = R.frustum(c.VP, this.planes));
    let m = 0;
    for (const s of this.sites.values()) {
      if (s.wait) continue;
      const C = s.cells;
      for (let i = 0, o = 0; i < C.length; i += 5, o++) {
        const d = hyp(C[i] - E[0], C[i + 1] - E[1], C[i + 2] - E[2]),
          r = 2.2 + 0.03 * d;
        let out = d - 1.4 > end || m === V.d.length;
        for (let k = 0; k < pl.length && !out; k++) out = pl[k][0] * C[i] + pl[k][1] * C[i + 1] + pl[k][2] * C[i + 2] + pl[k][3] < -r;
        if (out) {
          s.lod[o] = 0;
          continue;
        }
        const was = s.lod[o],
          l = d < near + (was === 1 ? 0.4 : 0) ? 1 : 2;
        if (was && was !== l) s.when[o] = now;
        s.lod[o] = l;
        V.site[m] = s;
        V.d[m] = d;
        V.cell[m] = o;
        V.share[m] = this.much[q] * 1.1 * pow(clamp((end - max(0, d - 1.4)) / (end - near), 0, 1), 1.4);
        const b = min(V.head.length - 1, floor(d));
        V.next[m] = V.head[b];
        V.head[b] = m++;
      }
    }
    // so much of it that it keeps to its triangles; on a phone to fewer where the whole picture has too many (R.spare)
    const most = this.most[q] * (1 - 0.35 * (R.foeEye || 0)) * (q < 2 ? clamp(R.thrift + 0.15, 0.55, 1) : 1);
    this.want = 1;
    for (let k = 0; k < 4; k++) {
      let t = 0;
      for (let i = 0; i < m; i++) {
        const s = V.site[i],
          o = V.cell[i];
        t += Math.ceil(s.cells[o * 5 + 4] * min(1, V.share[i] * this.want)) * (s.lod[o] === 1 ? 96 : 24);
      }
      if (t <= most) break;
      this.want *= max(0.4, (most / t) * 0.98);
    }
    if (this.fresh) this.thin = this.want;
    this.fresh = false;
    // Feathers have holes between their barbs, and what comes or goes comes as grain. Those go out last, in a program that can throw pixels away, and all the rest in one that
    // cannot: a phone then never shades what they hide
    const W = this.W,
      Z = UG.bytes / 4,
      X = this.X,
      airy = this.airy;
    for (let i = 0; i < this.list.length; i++) airy[i] = this.list[i] && PLANTS[this.list[i].kind].paint === 1 ? 1 : 0;
    let n = 0;
    const lot = level => {
      const from = n;
      let c = 0;
      for (let b = 0; b < V.head.length; b++)
        for (let i = V.head[b]; i >= 0; i = V.next[i]) {
          const s = V.site[i],
            o = V.cell[i],
            turning = now - s.when[o] < 0.25,
            here = s.lod[o] === level;
          if (!here && !turning) continue;
          const k = min(Math.ceil(s.cells[o * 5 + 4] * min(1, V.share[i] * this.thin)), this.cap - n - c),
            holes = level === 1 || V.d[i] < 9,
            // when it began, in sixtieths, and whether it is the one that goes
            sign = turning ? ((this.tick(s.when[o]) << 16) | (here ? 0 : 1 << 24)) >>> 0 : 0;
          if (turning) this.again = min(this.again, s.when[o] + 0.25);
          if (k <= 0) continue;
          for (let a = s.cells[o * 5 + 3], e = a + k; a < e; a++) {
            const seat = (s.bytes[a * UG.bytes + 14] / 3) | 0;
            if (this.stale.has(seat)) continue; // not worked out yet
            const cut = sign || (holes && airy[seat]),
              T = cut ? X : W;
            let w = (cut ? c++ : n++) * Z,
              r = a * Z;
            for (let b = 0; b < Z; b++) T[w++] = s.words[r++];
            if (sign) T[w - 1] |= sign;
          }
        }
      W.set(c * Z === X.length ? X : X.subarray(0, c * Z), n * Z);
      n += c;
      this.cut[level - 1] = c;
      return n - from;
    };
    this.near = lot(1);
    this.far = lot(2);
    if (!n || !this.ring) return;
    this.turn = (this.turn + 1) % 3;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ring[this.turn].buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, W, 0, n * Z);
  },
  tick: t => (floor(t * 60) % 255) + 1,
  run(m, buf, from, n) {
    if (!n) return;
    gl.bindVertexArray(m.v);
    if (m.from !== from) {
      m.from = from;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const o = from * UG.bytes;
      gl.vertexAttribPointer(6, 3, gl.FLOAT, false, UG.bytes, o);
      gl.vertexAttribPointer(7, 4, gl.UNSIGNED_BYTE, true, UG.bytes, o + 12);
      gl.vertexAttribPointer(8, 4, gl.UNSIGNED_BYTE, true, UG.bytes, o + 16);
      gl.vertexAttribPointer(9, 4, gl.BYTE, true, UG.bytes, o + 20);
    }
    gl.drawElementsInstanced(gl.TRIANGLES, m.k, gl.UNSIGNED_SHORT, 0, n);
    Mesh.tris += (m.k / 3) * n;
    Mesh.calls++;
  },
  draw(pre, VP, eye) {
    if (pre !== '' || !this.sites.size || !this.list.length) return;
    if (!this.ring) this.buffers();
    if (!this.tex || this.stale.size) this.make();
    this.fill();
    if (!this.near && !this.far) return;
    this.dress(R.P.under, VP, eye);
    const g = this.ring[this.turn], [c1, c2] = this.cut, p = R.P.under;
    p.set('uAt', 0);
    this.run(g.lv[0], g.buf, 0, this.near - c1);
    p.set('uAt', UG.from);
    this.run(g.lv[1], g.buf, this.near, this.far - c2);
    this.VP = VP;
    this.after = c1 + c2;
  },
  // …and after all of the land those with holes
  airs(eye) {
    if (!this.after) return;
    this.after = 0;
    this.dress(R.P.underC, this.VP, eye);
    const g = this.ring[this.turn], [c1, c2] = this.cut, p = R.P.underC;
    p.set('uAt', 0);
    this.run(g.lv[2], g.buf, this.near - c1, c1);
    p.set('uAt', UG.from);
    this.run(g.lv[3], g.buf, this.near + this.far - c2, c2);
    gl.enable(gl.CULL_FACE);
  },
  dress(p, VP, eye) {
    p.use();
    const F = (this.F = this.F || new Float32Array(UG.fronts * 4)),
      Q2 = (this.Q2 = this.Q2 || new Float32Array(UG.fronts * 4)),
      Gu = (this.Gu = this.Gu || new Float32Array(16)),
      [near, end] = this.reach[R.q || 0];
    for (const s of this.sites.values()) {
      const f = s.front;
      if (!f) continue;
      F.set([f.x, f.z, f.r, f.sd], (s.slot - 1) * 4);
      Q2.set([f.speed, 0, f.gold, f.live], (s.slot - 1) * 4);
    }
    Gu.fill(0);
    if (typeof Impact !== 'undefined') Impact.gusts.slice(0, 4).forEach((g, i) => Gu.set([g.x, g.z, g.r, g.k], i * 4));
    R.lit(p, eye);
    p.set('uVP', VP)
      .set('uUg', this.tex)
      .set('uUk', this.looks)
      .set('uGr', F)
      .set('uGq', Q2)
      .set('uMv', this.mv || (this.mv = new Float32Array(UG.movers * 4)))
      .set('uGu', Gu)
      .set('uThin', near, end, this.much[R.q || 0] * this.thin, 0)
      .set('uPx', 2 / (R.cam.P[5] * R.main.h))
      .set('uBnC', R.bornC)
      .set('uWay', R.way)
      .set('uTick', this.tick(this.clock));
    p.set('uMvn', this.nmv || 0);
    gl.disable(gl.CULL_FACE);
  },
};
{
  const init = R.init;
  R.init = function (q) {
    this.P.under = new Program('under', VS_UNDER, FS_UNDER, 'GLOW=1');
    this.P.underC = new Program('underC', VS_UNDER, FS_UNDER, 'GLOW=1 CUT=1');
    init.call(this, q);
    const f = (pre, VP, eye) => Undergrowth.draw(pre, VP, eye);
    f.cast = () => {}; // it throws no shadow of its own
    this.living.push(f);
  };
}
Bus.on('frame', t => Undergrowth.step(t.dt));
