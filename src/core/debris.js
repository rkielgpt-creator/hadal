// ───────────────────────── what comes off, and where it goes: pieces of bodies, chips, splinters; things that break; heavy landings ─────────────────────────
const CHIPS = 160;
// One ball of a hundred and sixty corners becomes every bit that flies: i_e.y says which form it takes, i_e.x is its own number, so no two are alike.
// 0 broken along planes (stone, slag), 1 a splinter, 2 a thin plate with a broken rim (shell, bone, glass, metal), 3 a soft lump with a side of skin.
// i_d colour inside, roughness with metal and rest; i_e number, form, look and detail layer, heat; i_f colour of its old outer side, how wet it is
const VS_CHIP =
  GLSL_COMMON +
  `layout(location=0) in vec3 k_p;layout(location=6) in vec4 i_a;layout(location=7) in vec4 i_b;layout(location=8) in vec4 i_c;layout(location=9) in vec4 i_d;layout(location=10) in vec4 i_e;layout(location=11) in vec4 i_f;uniform mat4 uVP;out vec3 vP;out vec3 vN;out vec3 vL;out float vO;flat out vec4 vC;flat out vec4 vE;flat out vec4 vF;
float h1(float n){return fract(sin(n*127.1+i_e.x*311.7)*43758.5453);}
vec3 hd(float n){return normalize(vec3(h1(n),h1(n+.31),h1(n+.73))*2.-1.+.001);}
vec3 form(vec3 d){
 if(i_e.y<.5){float r=1.25;for(int i=0;i<9;i++){float f=float(i),c=dot(d,hd(f));if(c>.05)r=min(r,(.50+.42*h1(f+.5))/c);}return d*r;}
 if(i_e.y<1.5){float an=atan(d.z,d.x),y=d.y*(.72+.28*sin(an*3.+h1(1.)*6.3)),w=min(1.,(1.-abs(d.y))*5.)*(1.-.62*pow(abs(d.y),1.2+h1(2.)*2.))*(.8+.2*sin(d.y*11.+an*2.+h1(3.)*6.3));vec2 q=normalize(d.xz+vec2(1e-4))*w;q.x+=(y*y-.3)*(h1(4.)-.5)*3.;return vec3(q.x,y,q.y);}
 if(i_e.y<2.5){vec2 q=normalize(d.xy+vec2(1e-4));float r=1.15;for(int i=0;i<6;i++){float f=float(i),a=(f+h1(f+7.)*.9)*1.0472;float c=dot(q,vec2(cos(a),sin(a)));if(c>.05)r=min(r,(.45+.55*h1(f+9.))/c);}float m=length(d.xy);vec2 xy=q*r*min(1.,m*1.35);float th=(.45+.55*smoothstep(-1.,1.,dot(xy,vec2(cos(h1(20.)*6.3),sin(h1(20.)*6.3)))))*(m<.74?1.:max(.0,(1.-m)/.26*.8+.2));return vec3(xy,sign(d.z)*th+dot(xy,xy)*(h1(21.)-.3)*1.6);}
 float r=1.+.26*sin(dot(d,hd(1.))*3.3+h1(5.)*6.)+.17*sin(dot(d,hd(2.))*5.7+h1(6.)*6.)+.08*sin(dot(d,hd(3.))*10.+h1(7.)*6.);vec3 p=d*r;float t=.36+.12*sin(p.x*3.+h1(8.)*6.)+.09*sin(p.z*4.+h1(9.)*6.),u=clamp(.5+.5*(t-p.y)/.42,0.,1.);p.y=mix(t,p.y,u)-.42*u*(1.-u);return p;}
void main(){vec3 d=normalize(k_p),p=form(d),a=normalize(cross(d,abs(d.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(d,a);vec3 n=cross(form(normalize(d+a*.1))-form(normalize(d-a*.1)),form(normalize(d+b*.1))-form(normalize(d-b*.1)));if(dot(n,d)<0.)n=-n;
 vec4 q=vec4(p,1.);vP=vec3(dot(i_a,q),dot(i_b,q),dot(i_c,q));mat3 R=mat3(i_a.xyz,i_b.xyz,i_c.xyz);vec3 s=vec3(length(vec3(i_a.x,i_b.x,i_c.x)),length(vec3(i_a.y,i_b.y,i_c.y)),length(vec3(i_a.z,i_b.z,i_c.z)));vN=n/(s*s)*R;vL=p*s;
 vO=i_e.y>2.5?smoothstep(.12,.26,p.y)*smoothstep(.2,.6,d.y):i_e.y>1.5?step(0.,d.z)*step(length(d.xy),.80):i_e.y>.5?step(.86,h1(11.))*step(0.,d.x):step(.5,dot(d,hd(0.)));vC=i_d;vE=i_e;vF=i_f;gl_Position=uVP*vec4(vP,1.);}`;
const FS_CHIP =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `in vec3 vP;in vec3 vN;in vec3 vL;in float vO;flat in vec4 vC;flat in vec4 vE;flat in vec4 vF;out vec4 o;uniform float uWet;uniform sampler2DArray uDet;
float sat1(float x){return clamp(x,0.,1.);}
void main(){vec3 V=normalize(uEye-vP),G=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(G,V)<0.)G=-G;bool cr=vE.y<.5||vE.y>1.5&&vE.y<2.5;vec3 N=cr?G:normalize(vN);if(dot(N,G)<0.)N=-N;float fl=floor(vC.a),me=mod(fl,4.)*.5,ro=fract(vC.a),lk=floor(vE.z/64.),ly=vE.z-lk*64.,wet=vF.a;
 // its own grain, from the picture of its stuff, laid on whichever side of it faces us
 vec3 A=abs(normalize(cross(dFdx(vL),dFdy(vL))+1e-9));vec2 P=A.x>A.y&&A.x>A.z?vL.zy:A.y>A.z?vL.xz:vL.xy;P+=vE.x;float fp=max(length(dFdx(vL)),length(dFdy(vL))),sc=lk==4.?26.:lk==0.?30.:20.;vec4 g=textureLod(uDet,vec3(P*sc,ly),log2(max(fp*sc*float(textureSize(uDet,0).x),.001)));float n=texture(uCau,vL.xy*7.+vL.z*5.+vE.x).b,n2=texture(uCau,vL.zy*23.+vL.x*9.+vE.x*3.).a;
 vec3 T=normalize(cross(N,vec3(.13,.31,.94))),B=cross(N,T);N=normalize(N+(T*(g.x-.5)+B*(g.y-.5))*(lk==10.||me>.4?.25:.9));
 float O=smoothstep(.35,.65,vO+(n-.5)*.5);vec3 alb=mix(vC.rgb*(.5+.95*g.b),vF.rgb*(.55+.8*g.b),O),em=vec3(0.);ro=clamp(ro+(g.a-.5)*.3,.05,1.);
 if(lk==4.){float s=texture(uCau,vec2(vL.x*40.+vL.z*31.,vL.y*1.7)+vE.x).b;alb*=.45+1.1*s;ro=.8;} // split along the grain
 else if(lk==0.){float n3=texture(uCau,vL.xz*61.+vL.y*37.+vE.x).b,f=smoothstep(.56,.70,n+.35*(n3-.5));alb*=mix(.62,.30,smoothstep(.40,.62,n2+.4*(n3-.5))*(1.-O*.6));alb=mix(alb,vec3(.58,.40,.27)*(.6+.5*g.b),f*(1.-O)*.6);
  // skin is pale and pored, sore round its edge, and blood has run over some of it
  float e=1.-abs(vO*2.-1.);alb=mix(alb,vC.rgb*.30,sat1(e*1.2+smoothstep(.5,.64,n3+.3*(n2-.5))*.8)*O*.85);ro=mix(.36,.12,wet*(1.-.6*O));N=normalize(N+(T*(n3-.5)+B*(n2-.5))*.5);}
 else if(lk==12.){float c=smoothstep(.10,.0,abs(n-.5+.4*(n2-.5)))+.25,h=vE.w*c*(1.-O*.7);em=vec3(3.4,1.5*h,.42*h*h)*h*h;alb*=1.-.6*h;}
 ro=clamp(ro*(1.-.35*uWet),.05,1.);float a=max(ro*ro,.02);vec3 f0=mix(vec3(.04),alb,me),df=alb*(1.-me);float nv=clamp(dot(N,V),.03,1.),nl=max(dot(N,uL),0.),vis=visAt(vP);
 float sh=nl>0.?shadowAt(vP,G,max(dot(G,uL),0.),gl_FragCoord.xy):0.;vec3 Lc=uLC*cookie(vP)*sh,H=normalize(uL+V);vec3 col=Lc*(df*nl*.32+nl*dggx(max(dot(N,H),0.),a)*vsm(nv,nl,a)*fsch(f0,max(dot(V,H),0.))*.9);
 for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-vP;float d2=dot(l,l),r=uPL[i].w;if(d2>r*r)continue;l/=sqrt(d2);float wn=clamp(1.-pow(d2/(r*r),2.),0.,1.);float n2=max(dot(N,l),0.);vec3 h=normalize(l+V);col+=uPC[i].rgb*wn*wn/(d2+.09)*(df*n2*.32+n2*dggx(max(dot(N,h),0.),max(a,.03))*vsm(nv,n2,a)*fsch(f0,max(dot(V,h),0.)));}
 vec3 am=mix(uAmbD,uAmbU,N.y*.5+.5);col+=df*am*(.18+.82*vis);if(lk==0.){float w=dot(am,vec3(.3,.5,.2));col+=df*max(vec3(w*1.18,w,w*.92)-am,-am*.9)*.6*(.18+.82*vis);} // red needs some white light to live
 vec3 en=textureLod(uEnv,reflect(-V,N),ro*5.).rgb*(.12+.88*vis);col+=en*mix(vec3(.04+.5*wet*pow(1.-nv,4.)),alb,me)*.9;
 if(lk==10.)col=col*.6+textureLod(uEnv,refract(-V,N,.7),1.).rgb*(vC.rgb*.8+.15)*(.2+.8*vis);
 o=vec4(min(col+em,vec3(60.)),step(3.5,fl));}`;
const Chip = {
  t: new Float32Array(CHIPS), // life left
  p: new Float32Array(CHIPS * 3),
  v: new Float32Array(CHIPS * 3),
  q: new Float32Array(CHIPS * 4),
  w: new Float32Array(CHIPS * 3),
  s: new Float32Array(CHIPS * 3),
  c: new Float32Array(CHIPS * 4),
  f: new Uint8Array(CHIPS), // 1 at rest, 2 in water
  e: new Float32Array(CHIPS * 4), // its number, its form, look and layer of its stuff, whether it was hot
  o: new Float32Array(CHIPS * 4), // the colour of its old outer side, and how wet it is
  a: new Float32Array(CHIPS), // for how long it has been out
  b: new Array(CHIPS).fill(null), // what it leaves where it lands
};
const CHIP_SHAPE = {
  // half sizes in metres: least, most; then its form and, if nobody says what it is made of, its stuff
  splinter: [0.0018, 0.0042, 0.02, 0.075, 0.0016, 0.0036, 1, 'wood'],
  flake: [0.005, 0.016, 0.004, 0.014, 0.0009, 0.0022, 2, 'shell'],
  shard: [0.006, 0.02, 0.008, 0.026, 0.0016, 0.0044, 2, 'shell'],
  stone: [0.006, 0.022, 0.006, 0.018, 0.005, 0.016, 0, 'stone'],
  gob: [0.007, 0.018, 0.004, 0.0105, 0.006, 0.015, 3, 'flesh'],
};
function chipMove(C, n, dt) {
  const { t, p, v, q, w, f } = C;
  for (let i = 0; i < n; i++) {
    if (t[i] <= 0) continue;
    t[i] -= dt;
    if (f[i] & 1) continue;
    const a = i * 3,
      b = i * 4,
      wet = f[i] & 2,
      dr = wet ? Math.exp(-5 * dt) : Math.exp(-0.25 * dt);
    v[a] *= dr;
    v[a + 1] = v[a + 1] * dr - (wet ? 2 : 9.8) * dt;
    v[a + 2] *= dr;
    p[a] += v[a] * dt;
    p[a + 1] += v[a + 1] * dt;
    p[a + 2] += v[a + 2] * dt;
    const x = w[a] * dt * 0.5,
      y = w[a + 1] * dt * 0.5,
      z = w[a + 2] * dt * 0.5,
      qx = q[b],
      qy = q[b + 1],
      qz = q[b + 2],
      qw = q[b + 3];
    let nx = qx + x * qw + y * qz - z * qy,
      ny = qy + y * qw + z * qx - x * qz,
      nz = qz + z * qw + x * qy - y * qx,
      nw = qw - x * qx - y * qy - z * qz;
    const l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz + nw * nw);
    q[b] = nx * l;
    q[b + 1] = ny * l;
    q[b + 2] = nz * l;
    q[b + 3] = nw * l;
  }
}
const Debris = {
  cap: 100,
  next: 0,
  pieces: [],
  maxPieces: 10,
  things: [], // breakable things standing about
  init() {
    Section.init();
    // one ball: the shader makes of it every chip there is
    const P = [],
      ph = (1 + Math.sqrt(5)) / 2,
      V0 = [
        [-1, ph, 0],
        [1, ph, 0],
        [-1, -ph, 0],
        [1, -ph, 0],
        [0, -1, ph],
        [0, 1, ph],
        [0, -1, -ph],
        [0, 1, -ph],
        [ph, 0, -1],
        [ph, 0, 1],
        [-ph, 0, -1],
        [-ph, 0, 1],
      ].map(a => vnorm(a)),
      F = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
    const split = (a, b, c, k) => {
      if (!k) return void P.push(...a, ...b, ...c);
      const d = vnorm(vadd(a, b)),
        e = vnorm(vadd(b, c)),
        f = vnorm(vadd(c, a));
      split(a, d, f, k - 1);
      split(d, b, e, k - 1);
      split(f, e, c, k - 1);
      split(d, e, f, k - 1);
    };
    for (let i = 0; i < 60; i += 3) split(V0[F[i]], V0[F[i + 1]], V0[F[i + 2]], R.q > 1 ? 2 : 1);
    this.nv = P.length / 3;
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    this.buf = new Float32Array(CHIPS * 24);
    this.vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 6; i++) {
      gl.enableVertexAttribArray(6 + i);
      gl.vertexAttribPointer(6 + i, 4, gl.FLOAT, false, 96, i * 16);
      gl.vertexAttribDivisor(6 + i, 1);
    }
    gl.bindVertexArray(null);
    this.ready = true;
  },
  // matter: the name of its stuff. o: { out: colour of its old side, blood: what it leaves where it lands, wet }
  chip(shape, p, v, col, metal, rough, k = 1, life = 7, matter, o) {
    const C = Chip,
      i = this.next,
      S = CHIP_SHAPE[shape] || CHIP_SHAPE.shard,
      m = MATTER[matter || (metal ? 'iron' : S[7])] || MATTER.stone,
      out = (o && o.out) || col,
      old = o && o.out ? 1 : 0.62, // its old side is weathered
      a = i * 3,
      b = i * 4;
    this.next = (i + 1) % this.cap;
    C.t[i] = life * rnd(0.7, 1.2);
    const li = rnd(0.78, 1.18);
    for (let c = 0; c < 3; c++) {
      C.p[a + c] = p[c];
      C.v[a + c] = v[c];
      C.w[a + c] = rnd(-16, 16);
      C.s[a + c] = lerp(S[c * 2], S[c * 2 + 1], pow(random(), 1.6)) * k;
      C.c[b + c] = col[c] * li * rnd(0.95, 1.05);
    }
    C.c[b + 3] = (metal ? 2 : 0) + clamp(rough, 0.05, 0.95);
    C.e[b] = random() * 9;
    C.e[b + 1] = S[6];
    C.e[b + 2] = (shape === 'gob' ? 0 : m.look) * 64 + max(0, LAYERS.indexOf(m.tex));
    C.e[b + 3] = m.look === 12 ? 1 : 0;
    for (let c = 0; c < 3; c++) C.o[b + c] = out[c] * old * li;
    C.o[b + 3] = o && o.blood ? 1 : 0;
    C.a[i] = 0;
    C.b[i] = (o && o.blood) || null;
    const q = qnorm([rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)]);
    for (let c = 0; c < 4; c++) C.q[b + c] = q[c];
    C.f[i] = 0;
    return i;
  },
  // splinters, flakes and shards off something struck. from: velocity of the blow, if it is known
  throwChips(p, dir, matter, n = 6, col, from) {
    if (!this.ready) return;
    const m = MATTER[matter] || MATTER.stone,
      c = col || m.c;
    n = Math.ceil(n * Spill.q);
    for (let i = 0; i < n; i++) {
      const s = rnd(1, 3.4),
        v = [dir[0] * s + rnd(-1.3, 1.3), dir[1] * s + rnd(0.2, 2.2), dir[2] * s + rnd(-1.3, 1.3)];
      if (from) for (let k = 0; k < 3; k++) v[k] += from[k] * rnd(0.05, 0.25);
      this.chip(m.chips || 'shard', p, v, c, m.metal, m.rough, rnd(0.75, 1.9), 7, matter);
    }
  },
  // Soft lumps out of a body: few, no two of a size. h: the hide they come from; at: a function that gives the next place; r: how large the cut was
  gobs(h, at, dir, n, r, from) {
    if (!this.ready || Wounds.level !== 'full') return;
    const I = { ...(INSIDE[h.def.inside.is || h.def.inside] || INSIDE.meat), ...(h.def.inside.is ? h.def.inside : 0) },
      blood = spillOf(h.def.blood),
      k0 = clamp(r / 0.05, 0.6, 2.1);
    for (let i = 0; i < n; i++) {
      const s = rnd(0.7, 2.6),
        v = [dir[0] * s + rnd(-0.9, 0.9), dir[1] * s + rnd(0.3, 1.9), dir[2] * s + rnd(-0.9, 0.9)],
        fat = random() < 0.16,
        l = I.flesh[0] * 0.25 + I.flesh[1] * 0.68 + I.flesh[2] * 0.07;
      if (from) for (let c = 0; c < 3; c++) v[c] += from[c] * rnd(0.04, 0.18);
      const red = I.look > 2 ? I.flesh.slice(0, 3) : [lerp(I.flesh[0], l * 2.1, 0.5), lerp(I.flesh[1], l * 0.46, 0.5), lerp(I.flesh[2], l * 0.42, 0.6)],
        c = fat ? vlerp(vmul(I.fat, 0.85), red, 0.3) : red;
      this.chip('gob', at(), v, c, 0, 0.3, k0 * lerp(0.55, 1.35, pow(random(), 1.5)), 11, 'flesh', { out: random() < 0.6 ? MATTER.skin.c : c, blood });
    }
  },
  step(dt) {
    if (!this.ready) return;
    const C = Chip;
    chipMove(C, CHIPS, dt);
    for (let i = 0; i < CHIPS; i++) {
      if (C.t[i] <= 0) continue;
      C.a[i] += dt;
      if (C.f[i] & 1) continue;
      const a = i * 3,
        y = C.p[a + 1];
      if (y > 1.2) continue;
      const g = World.height(C.p[a], C.p[a + 2]);
      if (y < 0 && g < 0 && !(C.f[i] & 2)) {
        C.f[i] |= 2;
        R.splash(C.p[a], C.p[a + 2], 0.07, -0.03);
      }
      const r = min(C.s[a], C.s[a + 1], C.s[a + 2]),
        soft = C.b[i];
      if (y < g + r) {
        C.p[a + 1] = g + r * (soft ? 0.7 : 0.9);
        const vy = C.v[a + 1];
        if (soft && !(C.f[i] & 6)) {
          // it lands with a slap, and lies in what ran out of it
          C.f[i] |= 4;
          const l = hypot(C.v[a], C.v[a + 2]);
          Stains.add(C.p[a], C.p[a + 2], max(C.s[a], C.s[a + 2]) * rnd(1.5, 2.4), { blood: soft, dir: atan2(C.v[a + 2], C.v[a]), long: 1 + min(0.9, l * 0.35), tail: 0.4 });
        }
        if (vy < (soft ? -2.4 : -0.7) && !(C.f[i] & 2)) {
          C.v[a + 1] = -vy * (soft ? 0.16 : 0.38);
          C.v[a] *= soft ? 0.45 : 0.66;
          C.v[a + 2] *= soft ? 0.45 : 0.66;
          for (let c = 0; c < 3; c++) C.w[a + c] = C.w[a + c] * 0.5 + rnd(-4, 4);
        } else {
          C.f[i] |= 1;
          C.v[a] = C.v[a + 1] = C.v[a + 2] = 0;
          this.lie(i);
        }
      }
    }
    for (let i = this.pieces.length - 1; i >= 0; i--)
      if (!this.pieces[i].step(dt)) {
        this.pieces[i].free();
        this.pieces.splice(i, 1);
      }
  },
  // nothing comes to rest on its edge: turn it so that its thinnest way is up
  lie(i) {
    const C = Chip,
      a = i * 3,
      b = i * 4,
      s = [C.s[a], C.s[a + 1], C.s[a + 2]],
      k = s[0] < s[1] ? (s[0] < s[2] ? 0 : 2) : s[1] < s[2] ? 1 : 2,
      q = [C.q[b], C.q[b + 1], C.q[b + 2], C.q[b + 3]],
      e = [0, 0, 0];
    e[k] = 1;
    const u = qrot(q, e),
      up = C.b[i] && k === 1 ? 1 : u[1] < 0 ? -1 : 1, // (what has skin shows it)
      d = u[1] * up,
      // the shortest turn from u to the vertical, then the turn it had
      t = qnorm([-u[2] * up, 0, u[0] * up, 1 + d + 1e-4]);
    const [x, y, z, w] = t,
      [X, Y, Z, W] = q;
    C.q[b] = w * X + x * W + y * Z - z * Y;
    C.q[b + 1] = w * Y - x * Z + y * W + z * X;
    C.q[b + 2] = w * Z + x * Y - y * X + z * W;
    C.q[b + 3] = w * W - x * X - y * Y - z * Z;
  },
  // chips are solid: drawn with the scene, before the water and the mist
  draw(VP, eye) {
    if (!this.ready) return;
    const C = Chip,
      B = this.buf;
    let n = 0;
    for (let i = 0; i < CHIPS; i++) {
      if (C.t[i] <= 0) continue;
      const a = i * 3,
        b = i * 4,
        o = n++ * 24,
        k = min(1, C.t[i] * 1.5),
        x = C.q[b],
        y = C.q[b + 1],
        z = C.q[b + 2],
        w = C.q[b + 3],
        sx = C.s[a] * k,
        sy = C.s[a + 1] * k,
        sz = C.s[a + 2] * k;
      B[o] = (1 - 2 * (y * y + z * z)) * sx;
      B[o + 1] = 2 * (x * y - w * z) * sy;
      B[o + 2] = 2 * (x * z + w * y) * sz;
      B[o + 3] = C.p[a];
      B[o + 4] = 2 * (x * y + w * z) * sx;
      B[o + 5] = (1 - 2 * (x * x + z * z)) * sy;
      B[o + 6] = 2 * (y * z - w * x) * sz;
      B[o + 7] = C.p[a + 1];
      B[o + 8] = 2 * (x * z - w * y) * sx;
      B[o + 9] = 2 * (y * z + w * x) * sy;
      B[o + 10] = (1 - 2 * (x * x + y * y)) * sz;
      B[o + 11] = C.p[a + 2];
      for (let c = 0; c < 4; c++) B[o + 12 + c] = C.c[b + c];
      if (C.f[i] & 1) B[o + 15] += 4; // lying still: its pixels may be kept from one picture to the next
      for (let c = 0; c < 4; c++) {
        B[o + 16 + c] = C.e[b + c];
        B[o + 20 + c] = C.o[b + c];
      }
      B[o + 19] *= Math.exp(-C.a[i] * 0.55);
      B[o + 23] *= Math.exp(-C.a[i] * 0.05);
    }
    if (!n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, B, 0, n * 24);
    const p = R.P.chip.use();
    R.lit(p, eye);
    p.set('uVP', VP);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, this.nv, n);
  },
  // something heavy has come down. m: 1 the hero, 4 the Hermit, 10 Ondrel. Sound, wind, shake and light are Impact's; the marks it leaves are ours
  land(p, m = 1, o = {}) {
    Impact.land(p, m, o); // comes back here through `scar`
  },
  scar(p, m, o = {}) {
    const g = World.height(p[0], p[2]),
      s = pow(m, 0.42),
      r = o.r || 0.45 * s;
    if (g < -0.005) {
      if (m >= 0.8) this.crown(p[0], p[2], r * 0.8, min(2, 0.5 + 0.35 * s));
      return;
    }
    if (m >= 2.5 && Clash.ground(p[0], p[2], g) === 'stone')
      // paving gives way under it: a crushed heart, spokes, rings between them
      Stains.add(p[0], p[2], r * 1.15, { kind: 'crack', col: [0.004, 0.0045, 0.0045], k: 0.95, tail: 9 + round(rnd(0, 5)) });
  },
  // bits of the floor thrown up all round, the nearest highest
  grit(p, r, s) {
    const n = round(8 * s * Spill.q),
      m = Clash.ground(p[0], p[2], p[1]);
    if (m !== 'stone') return;
    for (let i = 0; i < n; i++) {
      const a = rnd(TAU),
        d = rnd(0.5, 1.5) * r,
        x = p[0] + sin(a) * d,
        z = p[2] + cos(a) * d;
      this.chip('stone', [x, max(World.height(x, z), 0) + 0.02, z], [sin(a) * rnd(0.4, 1.9) * s, rnd(1.1, 3) * Math.sqrt(s) * (1.5 - d / (1.6 * r)), cos(a) * rnd(0.4, 1.9) * s], MATTER.stone.c, 0, 0.9, rnd(0.6, 1.3) * Math.sqrt(s), 5, 'stone');
    }
  },
  // a sheet of water thrown up in a ring, breaking into drops
  crown(x, z, r, k = 1) {
    const n = round(18 * min(1.8, k) * Spill.q),
      id = Spill.id('water');
    let first = -1,
      last = -1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        j = rnd(0.85, 1.2),
        q = Spill.bead(id, x + sin(a) * r, 0.03, z + cos(a) * r, sin(a) * 1.5 * j * k, (2.1 + 0.9 * random()) * min(1.7, 0.7 + 0.4 * k), cos(a) * 1.5 * j * k, rnd(0.006, 0.013) * min(1.6, k), 1.8, 2);
      if (q < 0) break;
      if (last >= 0) {
        Beads.l[q] = last;
        Beads.L[q] = 0.06 * k;
      }
      last = q;
      if (first < 0) first = q;
    }
  },
  // a crate, a jar, a candle: see Breakable (clash.js) for what it may be told
  breakable(o) {
    const t = new Breakable(o);
    this.things.push(t);
    return t;
  },
};
// ───────────────────────── a piece of a body, thrown ─────────────────────────
// Its own small mesh (cut out of the body's, with a fresh face where it was parted), its own bones in a line shared by all pieces.
const PieceBones = {
  rows: [],
  used: [],
  take(n) {
    // n neighbours in one of the lines
    for (let r = 0; r < 3; r++) {
      if (this.rows[r] === undefined) {
        const q = R.takeRow();
        if (q < 0) return null;
        this.rows[r] = q;
        this.used[r] = new Uint8Array(MAXB);
      }
      const u = this.used[r];
      for (let i = 0, k = 0; i < MAXB; i++) {
        k = u[i] ? 0 : k + 1;
        if (k === n) {
          u.fill(1, i - n + 1, i + 1);
          return { row: this.rows[r], line: r, from: i - n + 1, n };
        }
      }
    }
    return null;
  },
  free(b) {
    if (b) this.used[b.line].fill(0, b.from, b.from + b.n);
  },
};
const SMEAR = [0, 0, 0];
class BodyPiece {
  // o: {mesh, hide, bones: slot in PieceBones, map: bone numbers of the body in order, src: line of R.bones they came from, act, matter, blood, v, w}
  constructor(o) {
    Object.assign(this, o);
    this.t = 0;
    this.q = [0, 0, 0, 1];
    this.rest = 0;
    this.sunk = false;
    const n = this.map.length;
    this.M = new Float32Array(n * 12); // each bone, relative to the middle of the piece, as it was when it parted
    this.heft();
    const c = this.x;
    for (let i = 0; i < n; i++) {
      const s = (this.src * MAXB + this.map[i]) * 12;
      for (let k = 0; k < 12; k++) this.M[i * 12 + k] = R.bones[s + k];
      this.M[i * 12 + 3] -= c[0];
      this.M[i * 12 + 7] -= c[1];
      this.M[i * 12 + 11] -= c[2];
    }
    // the joints in it go limp: each bends about its own axis, dragged by the tumbling, and comes to rest a little curled
    this.fl = new Float32Array(n * 2);
    this.up = new Int16Array(n).fill(-1);
    this.jx = new Float32Array(n * 6);
    this.E = new Float32Array(n * 12);
    const B = this.tree;
    if (B)
      for (let i = 0; i < n; i++) {
        const b = B[this.map[i]];
        if (!b) continue;
        for (let k = b[3], g = 0; k >= 0 && g < 9; k = B[k] ? B[k][3] : -1, g++) {
          const q = this.map.indexOf(k);
          if (q >= 0) {
            this.up[i] = q;
            break;
          }
        }
        const u = this.up[i];
        if (u < 0) continue;
        const m = u * 12,
          M = this.M,
          o = i * 6;
        for (let k = 0; k < 3; k++) this.jx[o + k] = M[m + k * 4] * b[0] + M[m + k * 4 + 1] * b[1] + M[m + k * 4 + 2] * b[2] + M[m + k * 4 + 3];
        const p = B[this.map[u]],
          d = vnorm([M[m] * (b[0] - p[0]) + M[m + 1] * (b[1] - p[1]) + M[m + 2] * (b[2] - p[2]), M[m + 4] * (b[0] - p[0]) + M[m + 5] * (b[1] - p[1]) + M[m + 6] * (b[2] - p[2]), M[m + 8] * (b[0] - p[0]) + M[m + 9] * (b[1] - p[1]) + M[m + 10] * (b[2] - p[2])]),
          a = vnorm(vcross(d, [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)]));
        for (let k = 0; k < 3; k++) this.jx[o + 3 + k] = a[k];
      }
    this.pose();
  }
  // How it resists being turned, from where its corners lie: what is long spins easily about its length and hardly end over end. Kept the other way round (iI),
  // as that is all that is asked for
  heft() {
    const P = this.pts,
      N = P.length / 3,
      r2 = this.r * this.r,
      A = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i],
        y = P[i + 1],
        z = P[i + 2];
      A[0] += y * y + z * z;
      A[1] += x * x + z * z;
      A[2] += x * x + y * y;
      A[3] -= x * y;
      A[4] -= x * z;
      A[5] -= y * z;
    }
    for (let k = 0; k < 6; k++) A[k] = (A[k] / N) * 0.42 + (k < 3 ? 0.07 * r2 : 0);
    const [a, b, c, d, e, f] = A,
      p = b * c - f * f,
      q = e * f - d * c,
      s = d * f - b * e,
      t = 1 / (a * p + d * q + e * s);
    this.iI = [p * t, q * t, s * t, (a * c - e * e) * t, (d * e - a * f) * t, (a * b - d * d) * t];
  }
  // the turn that a push T gives it as it lies now
  spin(T) {
    const q = this.q,
      I = this.iI,
      [x, y, z] = qrot([-q[0], -q[1], -q[2], q[3]], T);
    return qrot(q, [I[0] * x + I[1] * y + I[2] * z, I[1] * x + I[3] * y + I[4] * z, I[2] * x + I[4] * y + I[5] * z]);
  }
  // where a place told in the pose the body was made in is now, on bone k of the piece. t = 0: a direction
  carry(k, p, out, t = 1) {
    const o = (this.bones.row * MAXB + this.bones.from + max(0, k)) * 12,
      B = R.bones;
    for (let i = 0; i < 3; i++) out[i] = B[o + i * 4] * p[0] + B[o + i * 4 + 1] * p[1] + B[o + i * 4 + 2] * p[2] + B[o + i * 4 + 3] * t;
    return out;
  }
  // let the joints follow the spin of the whole
  limp(dt) {
    const n = this.map.length,
      F = this.fl,
      // some things close once more after they have fallen
      last = this.wetT > 0 ? Math.exp(-Math.pow((this.t - 1.7) / 0.35, 2)) * 0.5 + Math.exp(-Math.pow((this.t - 3.1) / 0.25, 2)) * 0.25 : 0;
    for (let i = 0; i < n; i++) {
      if (this.up[i] < 0) continue;
      const o = i * 6,
        J = this.jx,
        a = J[o + 3] * this.w[0] + J[o + 4] * this.w[1] + J[o + 5] * this.w[2],
        to = 0.22 + 0.2 * Math.sin(i * 2.4) + last;
      F[i * 2 + 1] += (-(F[i * 2] - to) * 60 - 7 * F[i * 2 + 1] - a * 9) * dt;
      F[i * 2] = clamp(F[i * 2] + F[i * 2 + 1] * dt, -0.9, 1.1);
    }
  }
  bend() {
    // each bone's own extra turn, on top of what carries it
    const n = this.map.length,
      E = this.E,
      J = this.jx;
    for (let i = 0; i < n; i++) {
      const e = i * 12,
        u = this.up[i] < 0 || this.up[i] >= i ? -1 : this.up[i] * 12,
        t = u < 0 ? 0 : this.fl[i * 2],
        o = i * 6,
        s = Math.sin(t),
        c = Math.cos(t),
        k = 1 - c,
        x = J[o + 3],
        y = J[o + 4],
        z = J[o + 5],
        px = J[o],
        py = J[o + 1],
        pz = J[o + 2],
        a0 = c + k * x * x,
        a1 = k * x * y - s * z,
        a2 = k * x * z + s * y,
        b0 = k * x * y + s * z,
        b1 = c + k * y * y,
        b2 = k * y * z - s * x,
        c0 = k * x * z - s * y,
        c1 = k * y * z + s * x,
        c2 = c + k * z * z,
        tx = px - (a0 * px + a1 * py + a2 * pz),
        ty = py - (b0 * px + b1 * py + b2 * pz),
        tz = pz - (c0 * px + c1 * py + c2 * pz);
      if (u < 0) {
        E.fill(0, e, e + 12);
        E[e] = E[e + 5] = E[e + 10] = 1;
        continue;
      }
      for (let r = 0; r < 3; r++) {
        const p0 = E[u + r * 4],
          p1 = E[u + r * 4 + 1],
          p2 = E[u + r * 4 + 2];
        E[e + r * 4] = p0 * a0 + p1 * b0 + p2 * c0;
        E[e + r * 4 + 1] = p0 * a1 + p1 * b1 + p2 * c1;
        E[e + r * 4 + 2] = p0 * a2 + p1 * b2 + p2 * c2;
        E[e + r * 4 + 3] = p0 * tx + p1 * ty + p2 * tz + E[u + r * 4 + 3];
      }
    }
  }
  pose() {
    const q = this.q,
      x = q[0],
      y = q[1],
      z = q[2],
      w = q[3],
      a = 1 - 2 * (y * y + z * z),
      b = 2 * (x * y - w * z),
      c = 2 * (x * z + w * y),
      d = 2 * (x * y + w * z),
      e = 1 - 2 * (x * x + z * z),
      f = 2 * (y * z - w * x),
      g = 2 * (x * z - w * y),
      h = 2 * (y * z + w * x),
      i = 1 - 2 * (x * x + y * y),
      B = R.bones,
      X = this.x,
      M = this.M,
      E = this.E;
    this.bend();
    for (let j = 0; j < this.map.length; j++) {
      const o = (this.bones.row * MAXB + this.bones.from + j) * 12,
        m = j * 12;
      for (let k = 0; k < 4; k++) {
        const t = k === 3 ? 1 : 0,
          p0 = M[m + k],
          r0 = M[m + 4 + k],
          s0 = M[m + 8 + k],
          p = E[m] * p0 + E[m + 1] * r0 + E[m + 2] * s0 + E[m + 3] * t,
          r = E[m + 4] * p0 + E[m + 5] * r0 + E[m + 6] * s0 + E[m + 7] * t,
          s = E[m + 8] * p0 + E[m + 9] * r0 + E[m + 10] * s0 + E[m + 11] * t;
        B[o + k] = a * p + b * r + c * s + t * X[0];
        B[o + 4 + k] = d * p + e * r + f * s + t * X[1];
        B[o + 8 + k] = g * p + h * r + i * s + t * X[2];
      }
    }
    R.rowNew[this.bones.row] = max(R.rowNew[this.bones.row], this.bones.from + this.map.length);
  }
  step(dt) {
    this.t += dt;
    const life = this.life || 24;
    if (this.t > life) {
      // it goes the way everything here goes: up
      const k = (this.t - life) / 2.5;
      this.act.dis = [min(1.05, k), 1.3, 0, 0];
      if (random() < dt * 20 * (1 - k)) FX.dissolve(this.x, this.r, 1);
      if (k >= 1.05) return false;
    }
    // feet send it rolling
    const P = G.player;
    if (P && P.pos && dist2(this.x, P.pos) < this.r * 0.7 + 0.24 && abs(this.x[1] - P.pos[1]) < 0.5 && P.v && hypot(P.v[0], P.v[1]) > 1.2 && this.t > 0.6) {
      const k = clamp(0.2 / this.r, 0.25, 1);
      this.v[0] += P.v[0] * 0.3 * k;
      this.v[2] += P.v[1] * 0.3 * k;
      this.v[1] += 0.5 * k;
      this.w[0] += rnd(-2, 2) * k;
      this.w[2] += rnd(-2, 2) * k;
      this.rest = this.still_ = 0;
    }
    if (this.rest > 0.4) {
      if (this.tree && this.t < 4) {
        this.limp(dt);
        this.pose();
      }
      return true;
    }
    if (this.tree) this.limp(min(dt, 0.033));
    const N = 2,
      h = min(dt, 0.033) / N;
    for (let s = 0; s < N; s++) this.sub(h);
    this.pose();
    this.smear();
    return true;
  }
  // the open end wipes the floor as it goes: a broken streak, wide where it presses, thinner the less is left in it
  smear() {
    const o = this.open;
    if (!o || this.wetT <= 0 || this.sunk || !this.on_) return;
    const p = this.carry(o.k, o.p, SMEAR),
      g = World.height(p[0], p[2]),
      l = this.sm || (this.sm = [p[0], p[2], 0]),
      dx = p[0] - l[0],
      dz = p[2] - l[1],
      d = hypot(dx, dz),
      up = p[1] - g - o.r * 0.9;
    if (d < 0.035 + o.r * 0.25) return;
    l[0] = p[0];
    l[1] = p[2];
    if (up > 0.05 || g < -0.004 || d > 0.5) return;
    const k = clamp(this.wetT * 1.2, 0.15, 1) * (1 - 0.6 * sat(up / 0.05));
    this.wetT -= 0.02 + d * 0.1;
    Stains.add(p[0] - dx * 0.5, p[2] - dz * 0.5, o.r * rnd(0.55, 0.85), { kind: 'drag', blood: this.blood, dir: atan2(dz, dx), long: clamp(d / o.r, 1.2, 2.6), k: 0.75 * k });
  }
  sub(h) {
    const X = this.x,
      v = this.v,
      w = this.w,
      P = this.pts,
      r = [0, 0, 0],
      wet0 = X[1] < 0.02 && World.height(X[0], X[2]) < 0;
    v[1] -= 9.8 * h;
    if (wet0) {
      const e = exp(-3.2 * h);
      for (let c = 0; c < 3; c++) {
        v[c] *= e;
        w[c] *= e;
      }
      v[1] += 9.8 * h * (this.floats || (this.matter === 'skin' || this.matter === 'flesh' ? lerp(1.35, 0.6, smooth(2, 11, this.t)) : 0.45)); // flesh swims a while before it fills
      if (!this.sunk) {
        this.sunk = true;
        const k = clamp(this.r * 4, 0.5, 2.2);
        FX.splash([X[0], 0, X[2]], 0.35 * k, round(10 * k));
        Debris.crown(X[0], X[2], this.r * 0.8, k);
        BloodWater.cloud(X[0], X[2], this.r * 2.4, this.blood);
        Snd.play('plop', { p: X.slice(), v: 0.5 * k, r: 1.35 - 0.2 * k });
      }
    }
    for (let c = 0; c < 3; c++) X[c] += v[c] * h;
    const q = this.q,
      a = 0.5 * h,
      qx = q[0],
      qy = q[1],
      qz = q[2],
      qw = q[3];
    q[0] += a * (w[0] * qw + w[1] * qz - w[2] * qy);
    q[1] += a * (w[1] * qw + w[2] * qx - w[0] * qz);
    q[2] += a * (w[2] * qw + w[0] * qy - w[1] * qx);
    q[3] -= a * (w[0] * qx + w[1] * qy + w[2] * qz);
    const l = 1 / hypot(q[0], q[1], q[2], q[3]);
    for (let c = 0; c < 4; c++) q[c] *= l;
    // each of its corners against the ground
    let on = 0;
    const im = 1;
    for (let i = 0; i < P.length; i += 3) {
      const p = qrot(q, [P[i], P[i + 1], P[i + 2]]),
        x = X[0] + p[0],
        y = X[1] + p[1],
        z = X[2] + p[2],
        g = World.height(x, z);
      if (y > g) continue;
      const e = 0.12;
      let nx = -(World.height(x + e, z) - World.height(x - e, z)) / (2 * e),
        nz = -(World.height(x, z + e) - World.height(x, z - e)) / (2 * e),
        nl = 1 / hypot(nx, 1, nz);
      const n = [nx * nl, nl, nz * nl],
        u = vadd(v, vcross(w, p)),
        vn = vdot(u, n);
      on++;
      if (g - y > 0.006) X[1] += (g - y - 0.006) * 0.35; // lifted right out, it would fall again, and rattle where it lies for as long as it is there
      if (vn > 0) continue;
      const rn = vcross(p, n),
        k = 1 / (im + vdot(rn, this.spin(rn))),
        j = -(1 + (vn < -1.2 ? (this.matter === 'flesh' ? 0.12 : 0.32) : 0)) * vn * k;
      if (vn < -1.1) this.knock(-vn, [x, g, z]);
      const ut = vmad(u, n, -vn),
        ul = vlen(ut),
        rt = vcross(p, vmul(ut, 1 / max(ul, 1e-4))),
        f = ul > 1e-4 ? min(0.62 * j, (0.8 * ul) / (im + vdot(rt, this.spin(rt)))) / ul : 0;
      const J = [n[0] * j - ut[0] * f, n[1] * j - ut[1] * f, n[2] * j - ut[2] * f];
      for (let c = 0; c < 3; c++) v[c] += J[c] * im;
      const T = this.spin(vcross(p, J));
      for (let c = 0; c < 3; c++) w[c] += T[c];
      const wl = vlen(w);
      if (wl > 16) for (let c = 0; c < 3; c++) w[c] *= 16 / wl;
    }
    this.on_ = on;
    for (const s of World.solids) {
      const dx = X[0] - s[0],
        dz = X[2] - s[1],
        m = s[2] + this.r * 0.5,
        d2 = dx * dx + dz * dz;
      if (d2 > m * m || d2 < 1e-6) continue;
      const d = Math.sqrt(d2),
        nx = dx / d,
        nz = dz / d,
        vn = v[0] * nx + v[2] * nz;
      X[0] = s[0] + nx * m;
      X[2] = s[1] + nz * m;
      if (vn < 0) {
        v[0] -= nx * vn * 1.3;
        v[2] -= nz * vn * 1.3;
        if (vn < -1.2) this.knock(-vn, X.slice());
      }
    }
    if (on) {
      const e = exp(-(2.2 + 2 * on) * h);
      for (let c = 0; c < 3; c++) w[c] *= e;
      v[0] *= exp(-1.2 * h);
      v[2] *= exp(-1.2 * h);
      // Whether it lies still is told by where it has got to and not by its speed: on a few hard corners it would tremble, and knock, for good
      if ((this.lookT = (this.lookT || 0) + h) > 0.2) {
        const o = this.lay || (this.lay = [1e9, 0, 0, 0, 0, 0, 0]),
          turn = q[0] * o[3] + q[1] * o[4] + q[2] * o[5] + q[3] * o[6],
          far = hypot(X[0] - o[0], X[1] - o[1], X[2] - o[2]) + 2 * this.r * Math.sqrt(max(0, 1 - turn * turn));
        this.still_ = far < 0.025 ? (this.still_ || 0) + this.lookT : 0;
        for (let c = 0; c < 3; c++) o[c] = X[c];
        for (let c = 0; c < 4; c++) o[3 + c] = q[c];
        this.lookT = 0;
      }
      if (this.still_ > 0.1) for (let c = 0; c < 3; c++) (v[c] *= exp(-9 * h)), (w[c] *= exp(-9 * h)); // small rockings die away
      this.rest = this.still_ > 0.35 ? this.rest + h : 0;
      if (this.rest > 0.3 && !this.lain) {
        this.lain = true;
        const o = this.open;
        if (o && this.wetT > 0 && !this.sunk) {
          // what is still in it runs out where it is open
          const p = this.carry(o.k, vmad(o.p, o.out, o.r * 0.5), [0, 0, 0]);
          Stains.pool(p[0], p[2], clamp(o.r * 1.9 * (0.5 + 0.5 * min(1, this.wetT)), 0.05, 0.5), this.blood, 9);
        }
      }
    } else this.rest = 0;
  }
  knock(v, p) {
    if (this.t - (this.kt || -1) < 0.09) return;
    this.kt = this.t;
    // thrown or kicked it is loud. What follows, as it comes to rest, is less each time, and then nothing
    this.said = v > 2.6 ? 0 : (this.said || 0) + 1;
    const k = min(1, v * 0.22) * (1 - this.said * 0.15);
    if (k <= 0) return;
    Snd.play(this.sound || 'thudFlesh', { p, v: (0.35 + 0.6 * k) * (1 - this.said * 0.1), r: clamp(1.5 - this.r * 1.4, 0.7, 1.4) * rnd(0.93, 1.07) });
    if (this.wetT > 0) {
      Spill.burst([p[0], p[1] + 0.03, p[2]], [0, 0.7, 0], { blood: this.blood, amount: 0.35 * k, speed: 1.4 * v * 0.5, wide: 0.9 });
      Stains.add(p[0], p[2], rnd(0.5, 1) * this.r * (0.4 + k), { blood: this.blood, dir: atan2(this.v[2], this.v[0]), long: 1.3, tail: 0.5 });
    } else FX.dust(p, 2, 0.2);
    if (MATTER[this.matter] && MATTER[this.matter].hard > 0.5 && k > 0.4) Debris.throwChips(p, [0, 1, 0], this.matter, 2);
  }
  free() {
    PieceBones.free(this.bones);
    if (this.hide) this.hide.free();
    this.mesh.free();
  }
}
