// ───────────────────────── the light that is in the sea ─────────────────────────
// The water down here is full of living sparks. While his lantern burns nobody sees them; in the dark they light up wherever the water is stirred: round a
// foot, along a blade, behind whatever runs. Whoever moves says so, a few times a second, and that is all that is kept. Every spark is worked out
// from it by the card, and so is what is left glowing on the ground.
//   Stir.water(p, v, r, k, o)      water was moved here: at p, by something going v metres a second, in a ball of r metres. k: how strongly
//   Stir.mark(x, z, r, k, o)       a patch of the ground glows. o: { kind: 'sole' | 'ring', yaw, life }
//   Stir.burst(p, r, k)            something came down hard: sparks fly out, and a ring runs over the ground
//   Stir.k                         how dark it is, 0 to 1. At 0 nothing is taken down and nothing is drawn
const STIR = {
  rows: 112, // stirrings of the water that are remembered
  marks: 64, // and patches on the ground
  each: [12, 26, 46], // sparks to a stirring, by quality. The first of them is no spark but the water itself, faintly alight
  life: 1.15, // seconds, for most of them
};
const STIR_KIND = { patch: 0, sole: 1, ring: 2 };
const VS_STIR =
  GLSL_COMMON +
  `
uniform mat4 uVP;uniform vec2 uRes;uniform vec2 uNF;uniform float uPx;uniform sampler2D uZ;uniform highp sampler2D uSt;uniform vec3 uAt;uniform float uNow;uniform vec3 uC;uniform float uK;uniform sampler2D uHgt;uniform vec4 uHR;out vec2 vQ;flat out vec3 vC;
float hs(float n){return fract(sin(n)*43758.5453);}
void main(){gl_Position=vec4(0.,0.,2.,1.);vQ=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vC=vec3(0.);
 // a: where, how wide; b: how fast it went, when; d: how strongly, how long they last, over how long they come, how fast they fly apart
 ivec3 at=ivec3(uAt);int j=gl_InstanceID%at.z,s=(gl_InstanceID/at.z+at.x)%at.y;vec4 a=texelFetch(uSt,ivec2(0,s),0),b=texelFetch(uSt,ivec2(1,s),0),d=texelFetch(uSt,ivec2(2,s),0);
 float n=float(s*at.z+j)*1.37+fract(b.w*7.31)*91.7,h=hs(n+.13),life=d.y*(.28+1.25*h*h),t=uNow-b.w-d.z*hs(n+5.3);if(t<0.||t>=life)return;
 float u=t/life,far=1.-exp(-2.4*t);vec3 w=normalize(vec3(hs(n+1.9),hs(n+3.1),hs(n+7.7))*2.-1.+1e-4),p=a.xyz+w*a.w*sqrt(hs(n+9.4));
 // carried along by what went through, and round in the eddies it leaves
 vec3 v=b.xyz*(.25+.75*hs(n+2.7))+w*d.w;p+=v*far/2.4;vec4 m=textureLod(uCau,p.xz*.31+p.y*.17+uT*.013,1.);p.xz+=(m.ba-.5)*2.6*far*(.25+a.w);p.y+=(m.g-.5)*.8*far*a.w+.05*t;
 if(j==0){p=a.xyz+b.xyz*.4*far/2.4;life=d.y;u=min(t/life,1.);}
 float g=texture(uHgt,(p.xz-uHR.xy)/uHR.zw).r;p.y=max(p.y,max(g,0.)+.012);
 vec4 c=uVP*vec4(p,1.);if(c.w<.3)return;vec3 q=c.xyz/c.w;if(abs(q.x)>1.1||abs(q.y)>1.1)return;
 float z=textureLod(uZ,q.xy*.5+.5,0.).r;z=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));float seen=j==0?smoothstep(-.25,.35,z-c.w):smoothstep(-.09,.05,z-c.w);if(seen<=0.)return;
 float thin=exp(-pow(c.w*uFogD*.4,1.2))*smoothstep(.3,1.3,c.w);
 if(j==0){float R=(a.w*1.5+.12+.25*u)*uPx/c.w;vC=uC*vec3(.45,.75,1.)*.075*(1.-u)*(1.-u)*smoothstep(0.,.08,t)*d.x*uK*seen*thin*smoothstep(1.2,4.5,c.w);gl_Position=vec4(q.xy+vQ*R*2./uRes,q.z,1.);return;}
 // few are bright and many are dim. One that is smaller than a pixel stays a pixel wide and is fainter for it
 float e=hs(n+11.1),r=mix(.0028,.0115,e*e*e*e)*uPx/c.w,w0=max(r,.8),hot=pow(hs(n+4.7),6.);
 float on=(exp(-t*8.)*1.3+.75*(1.-u)*(1.-u))*(.62+.38*sin(uNow*(8.+15.*h)+n))*smoothstep(0.,.03,t);
 vec4 c1=uVP*vec4(p-v*exp(-2.4*t)*.03,1.);vec2 mv=c1.w>.2?(q.xy-c1.xy/c1.w)*uRes*.5:vec2(0.);float l=length(mv);mv=l>.01?mv/l:vec2(0.,1.);l=min(l,16.);
 vC=mix(uC,vec3(dot(uC,vec3(.6))),.45*hot*(1.-u))*(.55+13.*hot)*on*seen*d.x*uK*min(1.,r*r/(w0*w0)*1.6)*(w0/(w0+.3*l))*thin;
 vec2 o=mv*vQ.y*(w0*3.+l*.5)+vec2(mv.y,-mv.x)*vQ.x*w0*3.;gl_Position=vec4(q.xy+o*2./uRes,q.z,1.);}`;
// what is left on the ground: it is laid on whatever is there, by the depth of the picture, so that it goes over stones and round a foot
const VS_STIRRED = `uniform mat4 uVP;uniform highp sampler2D uSt;uniform vec3 uAt;uniform float uNow;uniform sampler2D uHgt;uniform vec4 uHR;flat out vec4 vA;flat out vec4 vB;
void main(){gl_Position=vec4(0.,0.,2.,1.);ivec3 at=ivec3(uAt);int s=at.z+(gl_InstanceID+at.x)%at.y;vec4 a=texelFetch(uSt,ivec2(0,s),0),b=texelFetch(uSt,ivec2(1,s),0);float t=uNow-b.y;vA=a;vB=vec4(b.x,t,b.z,b.w);if(t<0.||t>=b.z)return;
 vec2 q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*a.z*1.12;vec3 p=vec3(a.x+q.x,0.,a.y+q.y);p.y=max(texture(uHgt,(p.xz-uHR.xy)/uHR.zw).r,0.)+.05;gl_Position=uVP*vec4(p,1.);}`;
const FS_STIRRED =
  GLSL_COMMON +
  `flat in vec4 vA;flat in vec4 vB;out vec4 o;uniform sampler2D uZ;uniform mat4 uIVP;uniform vec2 uRes;uniform vec3 uC;uniform float uK;uniform sampler2D uHgt;uniform vec4 uHR;
float oval(vec2 p,vec2 c,vec2 r){vec2 q=(p-c)/r;return 1.-smoothstep(.55,1.1,length(q));}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec4 h=uIVP*vec4(uv*2.-1.,texture(uZ,uv).r*2.-1.,1.);vec3 p=h.xyz/h.w;vec2 d=p.xz-vA.xy;float R=vA.z,l=length(d);if(l>R)discard;
 float g=max(texture(uHgt,(p.xz-uHR.xy)/uHR.zw).r,0.),low=1.-smoothstep(.03,.10,abs(p.y-g));if(low<=0.)discard;
 float t=vB.y,u=t/vB.z,f;vec4 n=texture(uCau,p.xz*1.7+.31),n2=texture(uCau,p.zx*5.3);
 if(vB.x<.5)f=pow(1.-l/R,1.6);
 else if(vB.x<1.5){float c=cos(vA.w),s=sin(vA.w);vec2 q=vec2(c*d.x-s*d.y,s*d.x+c*d.y)/R; // the sole of a boot: ball, waist and heel, and a breath of light round it
  f=max(max(oval(q,vec2(.03,.24),vec2(.27,.44)),oval(q,vec2(0.,-.46),vec2(.21,.25))),oval(q,vec2(.05,-.12),vec2(.15,.4))*.8);f=f*1.35+.22*pow(1.-l/R,2.);}
 else{float w=l/R-(1.-exp(-t*4.5));f=exp(-w*w*(w>0.?900.:90.))*1.4+.3*(1.-l/R)*exp(-t*3.);}
 // it goes out grain by grain
 float gr=.28*n.g+.36*n2.b+.36*n2.a,on=smoothstep(.22+.42*u,.50+.42*u,gr);f*=mix(.25,1.,on)*(1.-u)*(1.-u)*(.5+.9*exp(-t*6.))*(.35+1.1*gr);
 o=vec4(uC*mix(vec3(.3,.62,1.),vec3(1.),min(f,1.))*f*low*vB.w*uK*exp(-pow(length(p-uEye)*uFogD*.45,1.2)),0.);}`;
const Stir = {
  k: 0,
  now: 0, // its own clock, so that the numbers it hands to the card stay small
  A: null, // three times four numbers to a row: first the stirrings, then the marks
  head: [0, 0], // rows written so far, of each kind
  dirty: [1e9, -1],
  start() {
    this.A = new Float32Array((STIR.rows + STIR.marks) * 12);
    for (let i = 0; i < STIR.rows + STIR.marks; i++) this.A[i * 12 + 7] = this.A[i * 12 + 5] = -99;
  },
  row(kind) {
    if (!this.A) this.start();
    const n = kind ? STIR.marks : STIR.rows,
      r = (kind ? STIR.rows : 0) + (this.head[kind]++ % n);
    if (r < this.dirty[0]) this.dirty[0] = r;
    if (r > this.dirty[1]) this.dirty[1] = r;
    return r * 12;
  },
  water(p, v, r = 0.3, k = 1, o = {}) {
    if (this.k < 0.02 || k < 0.03 || G.stop > 0) return;
    const i = this.row(0),
      A = this.A,
      life = (o.life || 1) * STIR.life;
    A[i] = p[0];
    A[i + 1] = p[1];
    A[i + 2] = p[2];
    A[i + 3] = r;
    A[i + 4] = v[0];
    A[i + 5] = v[1];
    A[i + 6] = v[2];
    A[i + 7] = this.now;
    A[i + 8] = k;
    A[i + 9] = life;
    A[i + 10] = o.over === undefined ? 0.12 : o.over;
    A[i + 11] = o.out || 0.15;
  },
  mark(x, z, r = 0.4, k = 1, o = {}) {
    if (this.k < 0.02 || k < 0.03) return;
    const i = this.row(1),
      A = this.A,
      life = o.life || 2.4;
    A[i] = x;
    A[i + 1] = z;
    A[i + 2] = r;
    A[i + 3] = o.yaw || 0;
    A[i + 4] = STIR_KIND[o.kind] || 0;
    A[i + 5] = this.now;
    A[i + 6] = life;
    A[i + 7] = k;
  },
  burst(p, r, k = 1) {
    for (let i = 0; i < 3; i++) this.water([p[0], p[1] + 0.1, p[2]], [0, 0.9, 0], r * 0.35, k, { out: r * (1.4 + 0.9 * i), over: 0.05, life: 1.2 });
    this.mark(p[0], p[2], r * 1.5, k, { kind: 'ring', life: 1.5 });
  },
  step(dt) {
    this.now += dt;
    if (this.now < 600) return;
    // the clock starts again, and what is under way with it
    const A = this.A;
    if (A) {
      for (let i = 0; i < STIR.rows; i++) A[i * 12 + 7] -= this.now;
      for (let i = STIR.rows; i < STIR.rows + STIR.marks; i++) A[i * 12 + 5] -= this.now;
      this.dirty = [0, STIR.rows + STIR.marks - 1];
    }
    this.now = 0;
  },
  // how many of the last rows still have something to show
  alive(kind) {
    const A = this.A,
      N = kind ? STIR.marks : STIR.rows,
      h = this.head[kind];
    let n = 0;
    for (let i = 1; i <= min(h, N); i++) {
      const o = ((kind ? STIR.rows : 0) + ((h - i) % N)) * 12;
      if (kind ? A[o + 5] + A[o + 6] > this.now : A[o + 7] + A[o + 9] * 1.55 + A[o + 10] > this.now) n = i;
    }
    return n;
  },
  draw(c) {
    if (!(this.k > 0.01) || !this.A) return;
    const some = [this.alive(0), this.alive(1)];
    if (!some[0] && !some[1]) return;
    const P = R.P;
    if (!this.tex) {
      this.tex = texture({ w: 3, h: STIR.rows + STIR.marks, ifmt: gl.RGBA32F, filter: gl.NEAREST });
      this.dirty = [0, STIR.rows + STIR.marks - 1];
    }
    if (!P.stir.done() || !P.stirred.done()) return;
    const [a, b] = this.dirty;
    if (b >= a) {
      gl.activeTexture(gl.TEXTURE15);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, a, 3, b - a + 1, gl.RGBA, gl.FLOAT, this.A, a * 12);
      this.dirty = [1e9, -1];
    }
    const com = p => {
      p.use();
      R.common(p, c.pos);
      return p
        .set('uVP', c.VP)
        .set('uZ', R.main.d)
        .set('uRes', R.comp.w, R.comp.h)
        .set('uSt', this.tex)
        .set('uNow', this.now)
        .set('uK', this.k)
        .set('uC', R.stirC)
        .set('uHgt', R.hgt2 || R.hgt)
        .set('uHR', R.hgt2 ? R.hr2 : R.hr);
    };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(R.emptyVao);
    if (some[1]) {
      com(P.stirred).set('uAt', (this.head[1] - some[1]) % STIR.marks, STIR.marks, STIR.rows).set('uIVP', c.I);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, some[1]);
    }
    if (some[0]) {
      const each = STIR.each[R.q];
      com(P.stir)
        .set('uAt', (this.head[0] - some[0]) % STIR.rows, STIR.rows, each)
        .set('uNF', c.near, c.far)
        .set('uPx', c.P[5] * R.comp.h * 0.5);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, some[0] * each);
    }
  },
};
// built at the start with all others, or the warm-up behind the title passes them by (core/warm.js)
{
  const init = R.init;
  R.init = function (q) {
    init.call(this, q);
    Stir.tex = null;
    this.P.stir = new Program('stir', VS_STIR, FS_EMBER);
    this.P.stirred = new Program('stirred', VS_STIRRED, FS_STIRRED);
  };
}
