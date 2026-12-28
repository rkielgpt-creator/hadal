// ───────────────────────── a jellyfish, all light and hardly any body ─────────────────────────
// A bell of two skins with sixteen furrows, four horseshoes of light where its heart would be, four frilled arms and a ring of threads. None of it is sculpted:
// the card works out every beat of the bell, and draws the threads after it, from thirty-two numbers for each of them. src/game/wild.js says how they live.
//   Medusa.list      those that are to be seen: { p, r, up, ph, near, far, open, seed, glow, ripe, fright, since, lit, a, spin, len, shut }
const MEDUSA = {
  sides: [36, 18], // of the bell, for one that is near and for one that is far off
  rings: [13, 7],
  threads: [16, 6],
  joints: [13, 7],
  near: 9, // metres
  heart: [2.3, 1.2, 0.4], // the light that a grown one holds, which is what burns in his lantern
};
const VS_MEDUSA =
  GLSL_COMMON +
  `
// a: what it is, round (0 to 1, or which), along (0 to 1), and which side
layout(location=0) in vec4 a;uniform mat4 uVP;uniform vec2 uRes;uniform float uPx;
// 0 where, how wide its bell; 1 its own up, and how many beats so far; 2 where the water draws what trails from it, and how far open it is; 3 the same farther down, and a seed
// 4 how bright, how much of a heart, how frightened, for how long; 5 light that falls on it, and how much of it there is; 6 turned how far, how long its threads, how tightly drawn together, how many points of the picture its bell is wide
uniform vec4 uJ[7];out vec3 vW;out vec3 vN;out vec4 vA;out float vI;
float hs(float n){return fract(sin(n)*43758.5453);}
float beat(float t){t=fract(t);return smoothstep(0.,.20,t)*(1.-smoothstep(.22,.80,t));}
// the bell, for one that is a metre wide, in its own space
vec3 bell(float th,float v,float t,float skin){float o=uJ[2].w,c=max(beat(t-.11*v)*o,uJ[6].z),f=v*1.80,r=pow(max(sin(f),0.),.88),y=.80*cos(f),l=smoothstep(.78,1.,v),m=abs(cos(th*8.));
 r*=(1.-.42*c*smoothstep(.1,1.,v))*(1.+.022*cos(th*16.)*smoothstep(.3,.9,v));y=y*(1.+.25*c)-.07*c*v;
 r*=mix(.62*mix(1.,.3,v*v*v),1.,o);y=mix(y*1.2+.1,y,o);y-=l*.12*(m-.25)*mix(.3,1.,o);r+=l*.03*m;if(skin>.5){r*=.89;y=y*.82-.05;}
 return vec3(r*cos(th),y,r*sin(th));}
mat3 B;
vec3 put(vec3 q){return uJ[0].xyz+B*q*uJ[0].w;}
// what hangs from it: near the bell it goes where the bell sends it, farther down where the water has drawn it
vec3 strand(vec3 p,vec3 d0,float L,float s,float id,float w){for(int i=0;i<12;i++){float k=clamp(s*12.-float(i),0.,1.);if(k<=0.)break;float q=(float(i)+.5)/12.;
  vec3 d=normalize(mix(d0,mix(uJ[2].xyz,uJ[3].xyz,q),smoothstep(0.,.45,q)))+w*q*vec3(sin(q*6.5-uT*1.7+id*2.4),.35*sin(q*9.-uT*2.3+id),cos(q*5.7-uT*1.4+id*1.7));p+=normalize(d)*(L*k/12.);}
 return p;}
void main(){float R=uJ[0].w,t=uJ[1].w,k=a.x,sd=uJ[3].w,o=uJ[2].w;vec3 A=uJ[1].xyz,X=vec3(cos(uJ[6].x),0.,sin(uJ[6].x));X=normalize(X-A*dot(X,A));B=mat3(X,A,cross(X,A));
 vA=a;vI=1.;vN=vec3(0.,1.,0.);vec3 p;
 if(k<1.5){float th=a.y*TAU,v=max(a.z,.02);vec3 m=bell(th,v,t,k),u=bell(th+.05,v,t,k)-m,w=bell(th,v+.03,t,k)-m,n=normalize(cross(u,w));n*=sign(dot(n,vec3(cos(th),.35,sin(th)))+1e-5);vN=B*n;p=put(bell(th,a.z,t,k))+uJ[2].xyz*.10*R*v*v;}
 else if(k<2.5){float j=floor(a.y),s=a.y-j,b=(s-.5)*5.1,g=j*PI*.5+.785,c=beat(t-.04)*o,w=a.z*TAU;vec2 d=vec2(cos(g),sin(g)),e=vec2(-d.y,d.x),r=cos(b)*d+sin(b)*e,q=(d*.29+r*.135)*(1.-.25*c)*mix(.55,1.,o);
  float h=.046*(.55+.45*sin(s*PI))*(1.+.10*sin(s*40.));vec3 n=vec3(r.x*cos(w),sin(w),r.y*cos(w));p=put(vec3(q.x,.40+.10*c-.05*cos(b),q.y)+n*h);vN=B*n;}
 else if(k<3.5){float s=a.z,g=a.y*PI*.5+.2,L=R*uJ[6].y*.60*mix(.12,1.,o);vec3 d=B*vec3(cos(g),0.,sin(g)),r=put(vec3(cos(g)*.09,.12,sin(g)*.09)),d0=normalize(d*.25-A);
  p=strand(r,d0,L,s,g+sd*7.,.42);vec3 T=normalize(strand(r,d0,L,s+.05,g+sd*7.,.42)-p),S=normalize(cross(T,d)),U=cross(T,S);float w=s*2.6+.6*sin(uT*.7+g),W=R*.19*smoothstep(0.,.14,s)*(1.-.8*s)*mix(.5,1.,o);
  vec3 Q=S*cos(w)+U*sin(w),N=cross(T,Q);float ru=s*31.+a.w*1.9+g*3.-uT*.9;p+=Q*a.w*W*(1.+.25*sin(ru*.5))+N*(sin(ru)+.5*sin(ru*1.6+1.))*W*.42*abs(a.w);vN=normalize(N-T*cos(ru)*.9*a.w);}
 else if(k<4.5){float s=a.z,id=a.y*TAU+sd*9.,th=a.y*TAU+.19635,L=R*uJ[6].y*(.62+.75*hs(id))*mix(.05,1.,o*o);vec3 r=put(bell(th,1.,t,0.)),d0=normalize(B*vec3(cos(th)*.45,-1.,sin(th)*.45));
  // a beat runs down each thread after the bell has made it
  vec3 l=put(bell(th,1.,t-.45*s,0.))-r;p=strand(r,d0,L,s,id,.5)+l;vec3 q=strand(r,d0,L,s+.04,id,.5)+l;vec4 c=uVP*vec4(p,1.),e=uVP*vec4(q,1.);vW=p;if(c.w<.15){gl_Position=vec4(0.,0.,2.,1.);return;}
  vec2 m=(e.xy/max(e.w,.1)-c.xy/c.w)*uRes;m=length(m)>.001?normalize(m):vec2(0.,1.);float w=R*.013*(1.-.7*s)*uPx/c.w,w0=max(w,.8);vI=w/w0;c.xy+=vec2(m.y,-m.x)*a.w*w0*2./uRes*c.w;gl_Position=c;return;}
 else{vec4 c=uVP*vec4(put(vec3(0.,.32,0.)),1.);vW=put(vec3(0.,.32,0.));c.xy+=a.yz*R*(a.w>.5?.75:3.4)*uPx/c.w*2./uRes*c.w;gl_Position=c;return;}
 vW=p;gl_Position=uVP*vec4(p,1.);}`;
const FS_MEDUSA =
  GLSL_COMMON +
  `in vec3 vW;in vec3 vN;in vec4 vA;in float vI;out vec4 o;uniform sampler2D uZ;uniform vec2 uNF;uniform vec2 uRes;uniform vec4 uJ[7];uniform vec3 uC;uniform vec3 uH;
void main(){vec3 e=uEye-vW;float d=length(e),z=texture(uZ,gl_FragCoord.xy/uRes).r,q=gl_FragCoord.z,k=vA.x;z=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));q=uNF.x*uNF.y/(uNF.y-q*(uNF.y-uNF.x));
 float seen=smoothstep(k>4.5?-.4:-.004,k>4.5?.5:.03,z-q)*uJ[5].w*exp(-pow(d*uFogD*.4,1.2))*smoothstep(.2,.7,d);if(seen<=.002)discard;
 float t=uJ[1].w,g=uJ[4].x,ripe=uJ[4].y,open=uJ[2].w,f=1.-abs(dot(normalize(vN),e/d)),b=0.;vec3 c,H=mix(uC*vec3(1.2,1.,.95),uH,ripe),L=uJ[5].rgb;
 if(k<1.5){float v=vA.z,r=max(sin(v*1.8),.05),u=vA.y*16.+.5,w=abs(fract(u)-.5)*2.,soft=1.-smoothstep(.84,1.,f),rim=f*f,run=pow(.5+.5*cos((v*.85-t)*TAU),7.);
  // canals from the crown to the edge, and finer ones between them. Light runs along them with every beat
  float can=exp(-pow(w*r*6.5,2.))*smoothstep(.12,.3,v),fine=exp(-pow(abs(fract(u*3.)-.5)*r*5.,2.))*smoothstep(.45,.85,v),ring=exp(-pow((v-.90)*34.,2.)),eye=exp(-pow((v-.955)*26.,2.)-pow(w*r*5.,2.));
  vec4 n=texture(uCau,vec2(vA.y*4.,v*1.3)+uJ[3].w);float near=smoothstep(14.,44.,uJ[6].w),wart=mix(.10,smoothstep(.62,.78,n.a),near)*(1.-v*.5);can=mix(.30,can,near);fine=mix(.12,fine,near);
  float wheel=uJ[4].z*pow(.5+.5*cos(vA.y*TAU*2.-uJ[4].w*15.),5.)*(.25+.75*smoothstep(.2,1.,v));
  c=uC*(.02+.55*rim*f+.08*n.b*f+(.10+.95*run)*(can*.9+fine*.35+ring*.7)+.14*wart+2.4*eye*(.45+.8*run))*g;
  c+=mix(uC,vec3(.45,.35,1.),.6)*.20*f*(1.-v)*g+H*.17*exp(-v*v*7.)*g; // the heart shines up through the crown
  c+=mix(uC,vec3(1.),.35)*wheel*(1.2+3.5*eye+1.3*can);c+=L*(.05+.30*rim+.10*can+.10*wart);b=(.04+.26*rim+.12*can+.07*wart)*mix(1.8,1.,open);c*=soft;b*=soft;if(k>.5){c*=.5;b*=.4;}}
 else if(k<2.5){float m=1.-f;c=H*(.30+1.25*m*m)*(.72+.55*pow(.5+.5*cos(t*TAU-.8),2.))*g+L*.2*m;b=.25+.45*m;}
 else if(k<3.5){float s=vA.z,w=abs(vA.w),m=smoothstep(.35,.86,w),z1=1.-smoothstep(.80,1.,w);m*=z1;c=mix(uC*vec3(1.1,.95,1.),H*.8,(1.-s)*(1.-s)*.8)*(.035+.30*m+.13*f*f)*pow(1.-s,.8)*g+L*(.05+.16*m)*(1.-s);b=(.03+.13*m)*(1.-s)*(1.-s);c*=mix(1.,z1,.8);b*=z1;}
 else if(k<4.5){float s=vA.z,m=pow(.5+.5*sin(s*75.+vA.y*40.),9.),run=pow(.5+.5*cos((s*.45+.85-t)*TAU),5.);c=uC*(.16+.8*m*(.35+run)+uJ[4].z*.8)*pow(1.-s,.75)*g+L*.08*(1.-s);b=.10*(1.-s);float w=1.-vA.w*vA.w;c*=vI*w*1.25;b*=vI*w;}
 else{float r=dot(vA.yz,vA.yz);if(r>1.)discard;c=vA.w>.5?H*.42*exp(-r*5.)*(1.-r)*g*mix(.5,1.,open):mix(uC*vec3(.4,.8,1.),H*.35,ripe*.45)*.05*exp(-r*4.)*(1.-r)*(g+2.*uJ[4].z)*open;}
 o=vec4(c*seen,b*seen);}`;
const Medusa = {
  list: [],
  meshes: [],
  buf: new Float32Array(28),
  // every corner says what it is a corner of. The numbers follow in the order in which they are laid over one another
  make(far) {
    const v = [],
      ix = [],
      put = (...a) => v.push(...a) / 4 - 1,
      net = (k, nu, nv, at) => {
        const b = v.length / 4;
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) put(k, ...at(i / nu, j / nv));
        for (let j = 0; j < nv; j++)
          for (let i = 0; i < nu; i++) {
            const o = b + j * (nu + 1) + i,
              q = o + nu + 1;
            ix.push(o, q, o + 1, o + 1, q, q + 1);
          }
      },
      S = MEDUSA.sides[far],
      N = MEDUSA.rings[far],
      J = MEDUSA.joints[far];
    for (const w of [0, 1]) {
      const b = v.length / 4;
      for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(5, x, y, w);
      ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    }
    if (!far) net(1, S, 8, (u, s) => [u, s, 0]);
    for (let i = 0; i < 4; i++) net(2, far ? 6 : 12, far ? 4 : 7, (u, s) => [i + u * 0.9999, s, 0]);
    for (let i = 0; i < 4; i++) net(3, far ? 2 : 4, far ? 8 : 46, (u, s) => [i, s, u * 2 - 1]);
    for (let i = 0; i < MEDUSA.threads[far]; i++) net(4, 1, J, (u, s) => [i / MEDUSA.threads[far], s, u * 2 - 1]);
    net(0, S, N, (u, s) => [u, s, 0]);
    const m = { vao: gl.createVertexArray(), n: ix.length };
    gl.bindVertexArray(m.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return m;
  },
  draw(c) {
    if (!this.list.length) return;
    const L = [];
    for (const j of this.list) {
      const d = vsub(j.p, c.pos),
        z = -(c.V[2] * j.p[0] + c.V[6] * j.p[1] + c.V[10] * j.p[2] + c.V[14]),
        reach = j.r * (1 + j.len * j.open);
      if (j.a < 0.01 || z < -reach || vlen(d) > 34) continue;
      j.z = vlen(d);
      L.push(j);
    }
    if (!L.length) return;
    const P = R.P;
    if (!P.medusa.done()) return;
    L.sort((a, b) => b.z - a.z);
    const p = P.medusa.use(),
      A = this.buf;
    R.common(p, c.pos);
    p.set('uVP', c.VP)
      .set('uZ', R.main.d)
      .set('uNF', c.near, c.far)
      .set('uRes', R.comp.w, R.comp.h)
      .set('uPx', c.P[5] * R.comp.h * 0.5)
      .set('uC', R.stirC)
      .set('uH', MEDUSA.heart);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    for (const j of L) {
      const far = j.z > MEDUSA.near * (R.q ? 1 : 0.7) * (0.4 + j.r * 2.6) ? 1 : 0,
        m = this.meshes[far] || (this.meshes[far] = this.make(far));
      A.set(j.p, 0);
      A[3] = j.r;
      A.set(j.up, 4);
      A[7] = j.ph;
      A.set(j.near, 8);
      A[11] = j.open;
      A.set(j.far, 12);
      A[15] = j.seed;
      A[16] = j.glow;
      A[17] = j.ripe;
      A[18] = j.fright;
      A[19] = j.since;
      A.set(j.lit, 20);
      A[23] = j.a;
      A[24] = j.spin;
      A[25] = j.len;
      A[26] = j.shut;
      A[27] = (j.r * c.P[5] * R.comp.h) / max(j.z, 0.3);
      p.set('uJ', A);
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindVertexArray(null);
  },
};
// built at the start with all others, or the warm-up behind the title passes it by (core/warm.js)
{
  const init = R.init;
  R.init = function (q) {
    init.call(this, q);
    this.P.medusa = new Program('medusa', VS_MEDUSA, FS_MEDUSA);
  };
}
