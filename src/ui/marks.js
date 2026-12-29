// ───────────────────────── marks: all that moves over the picture, drawn into the picture ─────────────────────────
// Life, breath, the foes' bars, the eyes over those that listen, the needle, and what the thumbs hold. As elements of the page each of them made Safari
// lay out, paint and composite again in the same turn as the picture. Here they are one draw at the end of the last pass: no element changes in a steady fight.
// The elements stay where they were and say where a gauge lies (measure), but show nothing. What stands still and is read stays in the page.
//   Marks.stale = 1      the page has moved: ask it again where things lie, once, at the next picture
// A mark is three fours: [x, y, half width, half height] in the stage's points, y down; [kind, value, ghost, opacity]; [three numbers of its own, how far beyond its edges it reaches]
const MARKS = 18;
const VS_MARKS = `uniform vec4 uM[${MARKS * 3}];uniform vec4 uS;out vec2 q;flat out vec4 vA,vB,vC;
void main(){int i=gl_InstanceID*3;vA=uM[i];vB=uM[i+1];vC=uM[i+2];vec2 c=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID>3?1.:-1.);
 q=c*(vA.zw+vC.w);vec2 p=(vA.xy+q)*uS.xy;gl_Position=vec4(p.x-1.,1.-p.y,0.,1.);}`;
const FS_MARKS = `in vec2 q;flat in vec4 vA,vB,vC;out vec4 o;uniform vec4 uS;vec4 r;
float cov(float d){return clamp(.5-d*uS.z,0.,1.);}
void on(vec3 c,float a){r=vec4(c*a,a)+r*(1.-a);}
vec3 hx(int c){return vec3(c>>16&255,c>>8&255,c&255)/255.;}
// the plate cut like a prow at both ends
float prow(vec2 p,vec2 h,float t){p=abs(p);return max(p.y-h.y,((p.x-h.x)*h.y+p.y*t)/length(vec2(h.y,t)));}
void pearl(vec2 p,float R,vec3 a,vec3 b,vec3 c){float d=length(p),t=length(p-vec2(-.28,-.4)*R)/(1.95*R);on(vec3(0.),.55*(1.-smoothstep(R*.7,R+4.,d)));on(t<.35?mix(a,b,t/.35):mix(b,c,(t-.35)/.65),cov(d-R));}
void gauge(){vec2 h=vA.zw;float t=h.y*1.24,y=(q.y+h.y)/(2.*h.y),d=prow(q,h,t);
 if(vC.y>0.)on(hx(0xf3ad58),.55*vC.y*(1.-smoothstep(0.,vC.w,d)));
 on(mix(hx(0x02080a),hx(0x071417),y),mix(.8,.7,y)*cov(d));
 vec2 g=h-2.5;float in_=cov(prow(q,g,t*.72)),x=q.x+g.x,w=2.*g.x,v=clamp((q.y+g.y)/(2.*g.y),0.,1.);
 on(hx(0xf1e2bf),.8*in_*cov(x-vB.z*w)*step(.0005,vB.z));
 vec3 a,b,c;float m=.42;
 if(vC.x<.5)a=hx(0xffe0ad),b=hx(0xee9440),c=hx(0xa84c18);else if(vC.x<1.5)a=hx(0xeafcff),b=hx(0x72c5d6),c=hx(0x28697f);else if(vC.x<2.5)a=hx(0xffd3da),b=hx(0xd9466b),c=hx(0x7a1636);else a=hx(0xf0a08f),c=hx(0xb8402f),b=mix(a,c,m);
 on((v<m?mix(a,b,v/m):mix(b,c,(v-m)/(1.-m)))*(1.+.4*vC.y),in_*cov(x-vB.y*w)*step(.0005,vB.y));
 float s=.2*h.x,k=mod(q.x+h.x,s);on(hx(0x02080a),.55*cov(max(abs(k-s+.5)-.5,h.y*.1-q.y))*cov(d));}
// under a foe's bar: the line that fills from the middle as its balance goes
void line(){float w=vA.z*vB.y,x=abs(q.x)/max(w,.01),e=vC.x>.5?1.-smoothstep(.64,1.,x):1.-min(x,1.);if(vC.y>.5)on(hx(0xff9d3c),.55*(1.-smoothstep(0.,5.,max(abs(q.y)-vA.w,abs(q.x)-w))));
 on(hx(vC.y>.5?0xfff1c8:0xf6e6b0),e*cov(abs(q.y)-vA.w)*(vC.y>.5?1.:.8));}
void breath(){float h=vA.z,x=q.x+h,w=2.*h*vB.y;bool low=vC.x>.5;on(hx(0xddd6c4),.3*cov(max(abs(q.y)-2.,abs(q.x)-h-.5)));on(hx(0x02080a),.7*cov(max(abs(q.y)-1.5,abs(q.x)-h)));
 on(low?hx(0xcf5a49):mix(hx(0x4fa79b),hx(0xbdf0e2),x/max(w,1.)),cov(max(abs(q.y)-1.,max(-x,x-w))));
 if(low)pearl(q-vec2(w-h,0.),4.5,vec3(1.),hx(0xf0a08f),hx(0xa53a2b));else pearl(q-vec2(w-h,0.),4.5,vec3(1.),hx(0xc9f5e8),hx(0x4c9c90));}
void ring(){float R=vA.z,d=length(q);on(hx(0x0a1719),mix(.149,.522,clamp((d/R*.7071-.38)/.62,0.,1.))*cov(d-R));
 float a=mod(atan(q.x,-q.y)*2.546479,1.)*.392699*d;on(hx(0xddd6c4),.4*cov(max(abs(a-d*.0087)-d*.0087,abs(d-R+8.5)-3.5)));
 on(hx(0xddd6c4),mix(.333,.63,vB.y)*cov(abs(d-R+.5)-.5));}
void knob(){float R=vA.z,d=length(q),t=length(q-vec2(-.24,-.36)*R)/(1.84*R);on(hx(0xddd6c4),(t<.6?mix(.63,.25,t/.6):mix(.25,.145,(t-.6)/.4))*cov(d-R));on(hx(0xddd6c4),.5*cov(abs(d-R+.5)-.5));}
void lit(){float d=length(q)-vA.z;on(hx(0xf3ad58),.95*cov(d));}
void eye(){float z=vA.z/20.;vec2 p=q/z;float k=vB.y,u=p.x/17.,f=1.-u*u,a=-p.y-10.5*k*f,b=p.y-7.5*k*f,n=1.235*k*abs(u),m=.882*k*abs(u);
 float d=max(max(a/sqrt(1.+n*n),b/sqrt(1.+m*m)),abs(p.x)-17.)*z;vec3 s=hx(vC.x<.5?0x9fdcec:vC.x<1.5?0xffc36b:0xff7a52);
 on(vec3(0.),.35*(1.-smoothstep(0.,4.,d)));on(vC.x<1.5?hx(0x04141b):hx(0x3a0d06),.6*cov(d));on(s,cov(abs(d)-.85*z));on(vC.x<1.5?s:hx(0xffe9d6),cov((length(p-vec2(vC.y,0.))-vB.z)*z));}
void needle(){float z=vA.z/20.,d=length(q)-18.*z,c=cos(vB.y),s=sin(vB.y);vec2 p=vec2(c*q.x+s*q.y,c*q.y-s*q.x)/z;
 on(vec3(0.),.4*(1.-smoothstep(0.,4.,d)));on(hx(0x001519),.737*cov(d));on(hx(0xe1cb98),cov(abs(d)-.6*z));
 p.x=abs(p.x);float a=dot(p-vec2(0.,-16.),vec2(.9567,-.2912)),b=dot(p-vec2(0.,3.),vec2(-.4961,.8682));d=max(a,b)*z;on(hx(0xffedc9),cov(d-.62*z));on(hx(0xffca78),cov(d+.62*z));}
void main(){r=vec4(0.);int k=int(vB.x);if(k==0)gauge();else if(k==1)line();else if(k==2)breath();else if(k==3)ring();else if(k==4)knob();else if(k==5)eye();else if(k==6)lit();else needle();o=r*vB.w;}`;
const Marks = {
  A: new Float32Array(MARKS * 12),
  n: 0,
  stale: 1,
  only: false, // a picture for a book or a save has none of it
  k: { hud: 0, boss: 0, stick: 0, foe: [0, 0, 0], eye: [0, 0, 0, 0], needle: 0 }, // how far each has faded in
  hp: { x: 0, y: 0, w: 0, h: 0 }, st: { x: 0, y: 0, w: 0, h: 0 }, boss: { x: 0, y: 0, w: 0, h: 0 }, bossLine: { x: 0, y: 0, w: 0, h: 0 }, ring: { x: 0, y: 0, w: 0, h: 0 },
  foe: [0, 1, 2].map(() => ({ f: null, x: 0, y: 0 })),
  eye: [0, 1, 2, 3].map(() => ({ on: false, x: 0, y: 0, z: 1, k: 0, r: 0, c: 0, dx: 0 })),
  press: [], // one for every button: { x, y, r, on, k }
  turn: 0,
  shake: 0,
  heal: 0,
  init() {
    this.P = new Program('marks', VS_MARKS, FS_MARKS);
    this.warm = 3; // drawn a few times behind the loading page, with nothing in it
  },
  put(x, y, w, h, kind, v, g, a, c, d, e, pad) {
    if (a < 0.004 || this.n >= MARKS) return;
    const A = this.A;
    let i = this.n++ * 12;
    A[i++] = x; A[i++] = y; A[i++] = w; A[i++] = h;
    A[i++] = kind; A[i++] = v; A[i++] = g; A[i++] = a;
    A[i++] = c; A[i++] = d; A[i++] = e; A[i] = pad;
  },
  into(o, e) {
    const b = Stage.box(e);
    o.x = b.x; o.y = b.y; o.w = b.w; o.h = b.h;
  },
  measure() {
    const E = UI.el;
    this.stale = 0;
    this.into(this.hp, E.hp);
    this.into(this.st, E.st);
    this.into(this.boss, E.boss.children[1]);
    this.into(this.bossLine, E.boss.lastElementChild);
    this.into(this.ring, E.needle.firstElementChild);
  },
  // once a turn: what fades, fades
  step(dt) {
    const K = this.k,
      go = (v, on, s) => (on ? min(1, v + dt / s) : max(0, v - dt / s)),
      free = G.mode === 'play' && !G.cut;
    K.hud = go(K.hud, UI.hudOn, 0.4);
    K.boss = go(K.boss, !!UI.bf, 0.6);
    K.needle = UI.el.needle.hidden ? 0 : 1;
    K.stick = Input.touch && UI.live ? 1 : 0;
    const M = free ? G.marked() : null;
    for (let i = 0; i < 3; i++) {
      const o = this.foe[i],
        f = M && M[i];
      if (f) o.f = f;
      K.foe[i] = go(K.foe[i], !!f, 0.2);
      if (!f && !K.foe[i]) o.f = null;
    }
    for (let i = 0; i < 4; i++) K.eye[i] = go(K.eye[i], this.eye[i].on, 0.15);
    for (const b of this.press) b.k = b.on ? 1 : max(0, b.k - dt / 0.15);
    this.shake = max(0, this.shake - dt / 0.35);
    this.heal = max(0, this.heal - dt / 0.9);
  },
  // the last thing drawn, over the finished picture, into the canvas itself
  draw() {
    if (!this.P || (!UI.el && !this.warm)) return;
    this.n = 0;
    if (UI.el && !this.only && !document.body.classList.contains('held') && !Perf.off.page) this.gather();
    if (this.warm) {
      if (!this.P.done()) return;
      this.warm--;
      if (!this.n) this.A.fill(0, 0, 12), (this.n = 1);
    }
    if (!this.n) return;
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.P.use().set('uM', this.A).set('uS', 2 / Stage.w, 2 / Stage.h, gl.drawingBufferWidth / Stage.w, 0);
    Program.flush();
    gl.bindVertexArray(noVao());
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, this.n);
    gl.disable(gl.BLEND);
  },
  gather() {
    if (this.stale) this.measure();
    const K = this.k,
      p = G.player,
      see = Opt.get('btnSee');
    if (K.stick) {
      for (const b of this.press) this.put(b.x, b.y, b.r, b.r, 6, 0, 0, b.k * see, 0, 0, 0, 2);
      for (const o of Input.sticks) {
        const S = o.S,
          on = S.id !== null,
          x = on ? S.ox : o.cx,
          y = on ? S.oy : o.cy;
        this.put(x, y, o.r, o.r, 3, on ? 1 : 0, 0, see, 0, 0, 0, 1);
        this.put(x + S.x * o.r * 2 * o.m, y + S.y * o.r * 2 * o.m, o.r * 0.44, o.r * 0.44, 4, 0, 0, see, 0, 0, 0, 1);
      }
    }
    if (!K.hud || !p) return;
    const a = K.hud,
      s = this.shake,
      dx = s ? -6 * sin((1 - s) * TAU) : 0,
      { hp, st } = this;
    if (hp.w) this.put(hp.x + hp.w / 2 + dx, hp.y + hp.h / 2, hp.w / 2, hp.h / 2, 0, sat(p.hp / p.maxHp), sat(p.ghost / p.maxHp), a, 0, this.heal ? sin(PI * sqrt(1 - this.heal)) : 0, 0, this.heal ? 14 : 1);
    if (st.w) {
      const v = sat(p.st / (p.maxSt || 100));
      this.put(st.x + st.w / 2 + dx, st.y + st.h / 2, st.w / 2, 3, 2, v, 0, a, v < 0.12 ? 1 : 0, 0, 0, 9);
    }
    if (UI.bf) this.bf = UI.bf;
    if (K.boss && this.bf && this.boss.w) {
      const f = this.bf,
        b = this.boss,
        l = this.bossLine;
      this.put(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, 0, sat(f.hp / f.maxHp), sat(f.ghost / f.maxHp), a * K.boss, f.phase2 ? 2 : 1, 0, 0, 1);
      this.put(b.x + b.w / 2, l.y + 1, b.w * 0.43, 1, 1, f.open > 0 ? 1 : sat(f.stance / f.stanceMax), 0, a * K.boss, 0, 0, 0, 1);
    }
    const V = R.cam.VP;
    for (let i = 0; i < 3; i++) {
      const o = this.foe[i],
        f = o.f;
      if (!f || !K.foe[i]) continue;
      const h = G.headOf(f),
        x = h[0], y = h[1] + 0.48, z = h[2],
        w = V[3] * x + V[7] * y + V[11] * z + V[15],
        u = (V[0] * x + V[4] * y + V[8] * z + V[12]) / w;
      if (!(w > 0) || abs(u) > 1.1) continue;
      const X = (u * 0.5 + 0.5) * Stage.w,
        Y = (0.5 - ((V[1] * x + V[5] * y + V[9] * z + V[13]) / w) * 0.5) * Stage.h + 3.5,
        due = f.open > 0 || f.stanceMax - f.stance <= HC.H2.poise * p.mods.poise; // one heavy strike more will do it
      this.put(X, Y, 38, 3.5, 0, sat(f.hp / f.maxHp), sat(f.ghost / f.maxHp), a * K.foe[i], 3, 0, 0, 1);
      this.put(X, Y + 6.25, 31.9, 0.75, 1, f.open > 0 ? 1 : sat(f.stance / f.stanceMax), 0, a * K.foe[i], 1, due ? 1 : 0, 0, 6);
    }
    for (let i = 0; i < 4; i++) {
      const e = this.eye[i];
      this.put(e.x, e.y, 20 * e.z, 12 * e.z, 5, e.k, e.r, a * K.eye[i], e.c, e.dx, 0, 5);
    }
    const g = this.ring;
    if (K.needle && g.w) this.put(g.x + g.w / 2, g.y + g.h / 2, g.w / 2, g.w / 2, 7, this.turn, 0, a, 0, 0, 0, 4);
  },
};
