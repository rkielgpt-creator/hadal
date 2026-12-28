// ───────────────────────── what comes off, and where it goes: pieces of bodies, chips, splinters; things that break; heavy landings ─────────────────────────
const CHIPS = 160;
// One ball of a hundred and sixty corners becomes every bit that flies: i_e.y says which form it takes, i_e.x is its own number, so no two are alike.
// 0 broken along planes (stone, slag), 1 a splinter: pointed where it ran out, ragged where it tore off, 2 a thin plate broken along lines that are none of them quite straight,
// thin to nothing on one side (shell, bone, glass, metal), 3 a soft lump with a side of skin.
// i_d colour inside, roughness with metal and rest; i_e number, form, look and detail layer, heat; i_f colour of its old outer side, how wet it is
const VS_CHIP =
  GLSL_COMMON +
  `layout(location=0) in vec3 k_p;layout(location=6) in vec4 i_a;layout(location=7) in vec4 i_b;layout(location=8) in vec4 i_c;layout(location=9) in vec4 i_d;layout(location=10) in vec4 i_e;layout(location=11) in vec4 i_f;uniform mat4 uVP;out vec3 vP;out vec3 vN;out vec3 vL;out float vO;flat out vec4 vC;flat out vec4 vE;flat out vec4 vF;
float h1(float n){return fract(sin(n*127.1+i_e.x*311.7)*43758.5453);}
vec3 hd(float n){return normalize(vec3(h1(n),h1(n+.31),h1(n+.73))*2.-1.+.001);}
vec3 form(vec3 d){
 if(i_e.y<.5){float r=1.25;for(int i=0;i<9;i++){float f=float(i),c=dot(d,hd(f));if(c>.05)r=min(r,(.50+.42*h1(f+.5))/c);}return d*r;}
 if(i_e.y<1.5){float an=atan(d.z,d.x),y=d.y,tu=h1(floor(an*1.27+3.99)+3.),bt=smoothstep(.2,-1.,y),w=min(1.,(1.-abs(y))*6.)*mix(1.,.10+.25*h1(2.),smoothstep(-.7,1.,y))*(.78+.22*sin(y*9.+an*2.+h1(3.)*6.3))*(1.-.45*step(.55,tu));y=y<0.?y*mix(1.,.48+.52*tu,bt):y*(.86+.14*sin(an*2.+h1(1.)*6.3));vec2 q=normalize(d.xz+vec2(1e-4))*w*vec2(1.,.35+.45*h1(5.));q.x+=(y*y-.3)*(h1(4.)-.5)*1.5+.12*sin(y*5.+h1(6.)*6.);return vec3(q.x,y,q.y);}
 if(i_e.y<2.5){vec2 q=normalize(d.xy+vec2(1e-4));float r=1.25;for(int i=0;i<5;i++){float f=float(i),a=(f+h1(f+7.)*1.15)*1.2566,c=dot(q,vec2(cos(a),sin(a))),b=dot(q,vec2(-sin(a),cos(a)));if(c>.05)r=min(r,(.36+.68*h1(f+9.))/c*(1.+.15*sin(b*(3.+5.*h1(f+13.))+h1(f+17.)*6.3)));}
  float m=length(d.xy),an=atan(q.y,q.x);r*=1.+.05*sin(an*7.+h1(22.)*6.3)+.05*sin(an*11.+h1(23.)*6.3);vec2 xy=q*r*min(1.,m*1.35);xy.x*=1.12-.75*h1(24.)*smoothstep(-.9,.9,xy.y);xy.y+=xy.x*(h1(25.)-.5)*.9;
  float th=(.10+.90*smoothstep(-1.,.9,dot(xy,vec2(cos(h1(20.)*6.3),sin(h1(20.)*6.3)))))*(m<.74?1.:max(.0,(1.-m)/.26*.85+.15));return vec3(xy,sign(d.z)*th+dot(xy,xy)*(h1(21.)-.3)*1.8);}
 float r=1.+.28*sin(dot(d,hd(1.))*3.3+h1(5.)*6.)+.20*sin(dot(d,hd(2.))*5.7+h1(6.)*6.)+.12*sin(dot(d,hd(3.))*11.+h1(7.)*6.);vec3 p=d*r;float tp=smoothstep(-.4,1.1,p.x)*(.35+.6*h1(12.));p.yz*=1.-tp;p.x*=1.+tp*.9*h1(13.);p.z+=(p.x*p.x-.4)*(h1(14.)-.5)*1.3;float t=.36+.12*sin(p.x*3.+h1(8.)*6.)+.09*sin(p.z*4.+h1(9.)*6.),u=clamp(.5+.5*(t-p.y)/.42,0.,1.);p.y=mix(t,p.y,u)-.42*u*(1.-u);return p;}
void main(){vec3 d=normalize(k_p),p=form(d),a=normalize(cross(d,abs(d.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(d,a);vec3 n=cross(form(normalize(d+a*.1))-form(normalize(d-a*.1)),form(normalize(d+b*.1))-form(normalize(d-b*.1)));if(dot(n,d)<0.)n=-n;
 vec4 q=vec4(p,1.);vP=vec3(dot(i_a,q),dot(i_b,q),dot(i_c,q));mat3 R=mat3(i_a.xyz,i_b.xyz,i_c.xyz);vec3 s=vec3(length(vec3(i_a.x,i_b.x,i_c.x)),length(vec3(i_a.y,i_b.y,i_c.y)),length(vec3(i_a.z,i_b.z,i_c.z)));vN=n/(s*s)*R;vL=p*s;
 vO=i_e.y>2.5?smoothstep(.12,.26,p.y)*smoothstep(.2,.6,d.y):i_e.y>1.5?smoothstep(-.25,.15,d.z):i_e.y>.5?step(.86,h1(11.))*step(0.,d.x):step(.5,dot(d,hd(0.)));vC=i_d;vE=i_e;vF=i_f;gl_Position=uVP*vec4(vP,1.);}`;
const FS_CHIP =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `in vec3 vP;in vec3 vN;in vec3 vL;in float vO;flat in vec4 vC;flat in vec4 vE;flat in vec4 vF;out vec4 o;uniform float uWet;uniform sampler2DArray uDet;
float sat1(float x){return clamp(x,0.,1.);}
void main(){vec3 V=normalize(uEye-vP),G=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(G,V)<0.)G=-G;bool cr=vE.y<.5||vE.y>1.5&&vE.y<2.5;vec3 N=cr?G:normalize(vN);if(dot(N,G)<0.)N=-N;float fl=floor(vC.a),me=mod(fl,4.)*.5,ro=fract(vC.a),lk=floor(vE.z/64.),ly=vE.z-lk*64.,wet=vF.a;
 // its own grain, from the picture of its stuff, laid on whichever side of it faces us
 vec3 A=abs(normalize(cross(dFdx(vL),dFdy(vL))+1e-9));vec2 P=A.x>A.y&&A.x>A.z?vL.zy:A.y>A.z?vL.xz:vL.xy;P+=vE.x;float fp=max(length(dFdx(vL)),length(dFdy(vL))),sc=lk==4.?26.:lk==0.?30.:lk==8.?64.:lk==5.||lk==7.?36.:20.;vec4 g=textureLod(uDet,vec3(P*sc,ly),log2(max(fp*sc*float(textureSize(uDet,0).x),.001)));float n=texture(uCau,vL.xy*7.+vL.z*5.+vE.x).b,n2=texture(uCau,vL.zy*23.+vL.x*9.+vE.x*3.).a;
 vec3 T=normalize(cross(N,vec3(.13,.31,.94))),B=cross(N,T);N=normalize(N+(T*(g.x-.5)+B*(g.y-.5))*(lk==10.||me>.4?.25:.9));
 float O=smoothstep(.35,.65,vO+(n-.5)*.5);if(lk==8.&&vF.r>vF.g*4.)O*=smoothstep(.40,.60,n+.5*(n2-.5))*(.75+.25*n2); // blood on bone lies in patches
vec3 alb=mix(vC.rgb*(.5+.95*g.b),vF.rgb*(.55+.8*g.b),O),em=vec3(0.);ro=clamp(ro+(g.a-.5)*.3,.05,1.);
 if(lk==4.){float s=texture(uCau,vec2(vL.x*40.+vL.z*31.,vL.y*1.7)+vE.x).b;alb*=.45+1.1*s;ro=.8;} // split along the grain
 else if(lk==0.){float n3=texture(uCau,vL.xz*61.+vL.y*37.+vE.x).b,f=smoothstep(.50,.62,n3+.6*(n2-.5))*smoothstep(.44,.62,n);alb*=mix(.62,.30,smoothstep(.40,.62,n2+.4*(n3-.5))*(1.-O*.6));alb=mix(alb,mix(vec3(.50,.33,.20),vC.rgb*2.,.35)*(.5+.5*g.b),f*(1.-O)*.55);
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
const BONE_WET = { out: [0.2, 0.022, 0.016] }; // bone comes out of a body with blood on one side
const CHIP_SHAPE = {
  // half sizes in metres: least, most; then its form and, if nobody says what it is made of, its stuff
  splinter: [0.0018, 0.005, 0.009, 0.036, 0.0014, 0.003, 1, 'wood'],
  flake: [0.003, 0.0105, 0.003, 0.0105, 0.0007, 0.0017, 2, 'shell'],
  shard: [0.003, 0.0115, 0.0045, 0.0175, 0.001, 0.003, 2, 'shell'],
  stone: [0.0045, 0.0165, 0.0045, 0.0135, 0.004, 0.012, 0, 'stone'],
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
    Lying.near(p[0], p[2]);
    for (let i = 0; i < n; i++) {
      const s = rnd(1, 3.4),
        v = [dir[0] * s + rnd(-1.3, 1.3), dir[1] * s + rnd(0.2, 2.2), dir[2] * s + rnd(-1.3, 1.3)];
      if (from) for (let k = 0; k < 3; k++) v[k] += from[k] * rnd(0.05, 0.25);
      this.chip(m.chips || 'shard', p, v, c, m.metal, m.rough, 0.6 + 1.1 * pow(random(), 2.4), 12, matter, matter === 'bone' && random() < 0.55 ? BONE_WET : null);
    }
  },
  // Soft lumps out of a body: few, no two of a size. h: the hide they come from; at: a function that gives the next place; r: how large the cut was
  gobs(h, at, dir, n, r, from) {
    if (!this.ready || Wounds.level !== 'full') return;
    const I = { ...(INSIDE[h.def.inside.is || h.def.inside] || INSIDE.meat), ...(h.def.inside.is ? h.def.inside : 0) },
      blood = spillOf(h.def.blood),
      k0 = clamp(r / 0.05, 0.6, 1.5);
    for (let i = 0; i < n; i++) {
      const s = rnd(0.7, 2.6),
        v = [dir[0] * s + rnd(-0.9, 0.9), dir[1] * s + rnd(0.3, 1.9), dir[2] * s + rnd(-0.9, 0.9)],
        fat = random() < 0.16,
        l = I.flesh[0] * 0.25 + I.flesh[1] * 0.68 + I.flesh[2] * 0.07;
      if (from) for (let c = 0; c < 3; c++) v[c] += from[c] * rnd(0.04, 0.18);
      // soaked in its own blood: dark, and red even where the flesh is grey (the skin on some is livid, and stained too: clean and tan they looked like nuts)
      const red = I.look > 2 ? I.flesh.slice(0, 3) : [lerp(I.flesh[0], l * 2.1, 0.6) * 0.62, lerp(I.flesh[1], l * 0.3, 0.8) * 0.62, lerp(I.flesh[2], l * 0.26, 0.85) * 0.62],
        c = fat ? vlerp(vmul(I.fat, 0.5), red, 0.62) : red;
      this.chip('gob', at(), v, c, 0, 0.3, k0 * lerp(0.45, 1.15, pow(random(), 1.8)), 11, 'flesh', { out: random() < 0.22 ? vlerp([0.2, 0.165, 0.155], red, 0.6) : c, blood });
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
      const g = Lying.at(C.p[a], C.p[a + 2], C.p[a + 1] - 0.3);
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
          // (the print is hardly larger than the lump; what the slap drives out of it goes on ahead in small drops)
          const l = hyp(C.v[a], C.v[a + 2]),
            r0 = max(C.s[a], C.s[a + 2]) * rnd(0.85, 1.35),
            d = atan2(C.v[a + 2], C.v[a]);
          Stains.add(C.p[a], C.p[a + 2], r0, { blood: soft, dir: d, long: 1 + min(0.9, l * 0.35), tail: 0.4, mm: 0.7 });
          for (let k = R.q + round(random()); k > 0; k--) {
            const e = d + rnd(-1, 1) * (l > 0.5 ? 0.9 : 3),
              w = r0 * rnd(1.4, 3.4);
            Stains.add(C.p[a] + cos(e) * w, C.p[a + 2] + sin(e) * w, r0 * rnd(0.08, 0.24), { blood: soft, dir: e, long: rnd(1, 2), tail: 0.3 });
          }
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
    const own = World.ref;
    for (let i = this.pieces.length - 1; i >= 0; i--) {
      World.ref = this.pieces[i].x[1] - 0.25; // each has the floor that lies under itself
      if (!this.pieces[i].step(dt)) {
        this.pieces[i].free();
        this.pieces.splice(i, 1);
      }
    }
    World.ref = own;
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
    const g = World.height(p[0], p[2], p[1]),
      s = pow(m, 0.42),
      r = o.r || 0.45 * s;
    if (g < -0.005) {
      if (m >= 0.8) this.crown(p[0], p[2], r * 0.8, min(2, 0.5 + 0.35 * s));
      return;
    }
    if (m >= 2.5 && Clash.under(p[0], p[2], g) === 'stone')
      // paving gives way under it: a crushed heart, spokes, rings between them
      Stains.add(p[0], p[2], r * 1.15, { kind: 'crack', col: [0.004, 0.0045, 0.0045], k: 0.95, tail: 9 + round(rnd(0, 5)) });
  },
  // bits of the floor thrown up all round, the nearest highest
  grit(p, r, s) {
    const n = round(8 * s * Spill.q),
      m = Clash.under(p[0], p[2], p[1]),
      shape = { stone: 'stone', slag: 'stone', wood: 'splinter', shell: 'shard', bone: 'shard' }[m];
    if (!shape) return; // moss and sand give way and throw nothing
    for (let i = 0; i < n; i++) {
      const a = rnd(TAU),
        d = rnd(0.5, 1.5) * r,
        x = p[0] + sin(a) * d,
        z = p[2] + cos(a) * d;
      this.chip(shape, [x, max(World.height(x, z, p[1]), 0) + 0.02, z], [sin(a) * rnd(0.4, 1.9) * s, rnd(1.1, 3) * Math.sqrt(s) * (1.5 - d / (1.6 * r)), cos(a) * rnd(0.4, 1.9) * s], MATTER[m].c, 0, 0.9, rnd(0.6, 1.3) * Math.sqrt(s), 5, m);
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
};
// ───────────────────────── a piece of a body, thrown ─────────────────────────
// Its own small mesh (cut out of the body's, with a fresh face where it was parted), its own bones in a line shared by all pieces.
const PieceBones = {
  lines: 3,
  rows: [],
  used: [],
  take(n) {
    // n neighbours in one of the lines
    for (let r = 0; r < this.lines; r++) {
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
    if (!b || !this.used[b.line]) return;
    const u = this.used[b.line].fill(0, b.from, b.from + b.n);
    // the last piece on a line gives it back: the next creature may need it
    if (u.includes(1)) return;
    R.freeRow(this.rows[b.line]);
    this.rows[b.line] = this.used[b.line] = undefined;
  },
};
const SMEAR = [0, 0, 0];
// for the sums of one place where a piece touches the ground (sub), and of the turn a push gives it (spin)
const DB_P = [0, 0, 0], DB_N = [0, 0, 0], DB_U = [0, 0, 0], DB_R = [0, 0, 0], DB_S = [0, 0, 0], DB_T = [0, 0, 0], DB_J = [0, 0, 0], DB_Q = [0, 0, 0, 1];
// How a thing is told for its fall: its middle, how its weight is spread, and a cloud of points over its outside. It is weighed by its skin, so that the fine mesh of a
// fresh face weighs no more than a plain one. What only hangs on it (rags, nets, threads) weighs nothing, and holds nothing up
class Cloud {
  constructor() {
    this.A = 0;
    this.m = new Float64Array(9); // area times place, and times the products of its coordinates (xx yy zz xy xz yz)
    this.p = [];
    this.b = [];
  }
  // one mesh of it as it is posed now. M: a CarveMesh; row: where its bones begin in R.bones; loc: their numbers in the piece; soft: 1 for a vertex that only hangs
  add(M, e, row, loc, soft, n) {
    const W = Cloud.W || (Cloud.W = new Float32Array(CARVE_MAX * 3)),
      s = Cloud.s,
      T = Cloud.T;
    cloudPose(M.b, M.u16, M.n, M.lo, e, R.bones, row, W);
    cloudWeigh(W, M.ix, M.ni, Math.ceil(M.ni / 12000) * 3, soft, s);
    if (!(s[0] > 1e-6)) return soft ? this.add(M, e, row, loc, null, n) : this;
    const A = s[0],
      x = s[1] / A,
      y = s[2] / A,
      z = s[3] / A,
      k = A * 0.002,
      // The points are thinned to one in each cell of a grid: the one that lies farthest out, as this body is shaped
      Q = inv3(s[4] / A - x * x + k, s[5] / A - y * y + k, s[6] / A - z * z + k, s[7] / A - x * y, s[8] / A - x * z, s[9] / A - y * z),
      c = cloudThin(W, M.n, soft, x, y, z, Math.sqrt(A / n), Q, T);
    this.A += A;
    for (let i = 0; i < 9; i++) this.m[i] += s[i + 1];
    for (let i = 0; i < c; i++) {
      const v = T.o[i];
      this.p.push(W[v * 3], W[v * 3 + 1], W[v * 3 + 2]);
      this.b.push(loc[M.b[v * 28 + 20]]);
    }
    return this;
  }
  // what a BodyPiece asks for
  done() {
    const m = this.m,
      A = this.A || 1,
      x = [m[0] / A, m[1] / A, m[2] / A],
      p = new Float32Array(this.p);
    let r = 0;
    for (let i = 0; i < p.length; i++) p[i] -= x[i % 3];
    for (const d of PIECE_CORNERS) {
      let e = 0;
      for (let i = 0; i < p.length; i += 3) e = max(e, p[i] * d[0] + p[i + 1] * d[1] + p[i + 2] * d[2]);
      r += e / PIECE_CORNERS.length;
    }
    return { x, r, cloud: { p, b: new Uint8Array(this.b) }, C: [m[3] / A - x[0] * x[0], m[4] / A - x[1] * x[1], m[5] / A - x[2] * x[2], m[6] / A - x[0] * x[1], m[7] / A - x[0] * x[2], m[8] / A - x[1] * x[2]] };
  }
}
Cloud.s = new Float64Array(10);
Cloud.T = { k: new Int32Array(8192), v: new Int32Array(8192), d: new Float32Array(8192), o: new Int32Array(8192), u: new Int32Array(8192) };
function cloudPose(b, u16, n, lo, e, B, row, W) {
  const l0 = lo[0],
    l1 = lo[1],
    l2 = lo[2];
  for (let v = 0, u = 0, a = 0, k = 20; v < n; v++, u += 14, a += 3, k += 28) {
    const o = row + b[k] * 12,
      x = l0 + u16[u] * e,
      y = l1 + u16[u + 1] * e,
      z = l2 + u16[u + 2] * e;
    W[a] = B[o] * x + B[o + 1] * y + B[o + 2] * z + B[o + 3];
    W[a + 1] = B[o + 4] * x + B[o + 5] * y + B[o + 6] * z + B[o + 7];
    W[a + 2] = B[o + 8] * x + B[o + 9] * y + B[o + 10] * z + B[o + 11];
  }
}
function cloudWeigh(W, ix, ni, st, soft, S) {
  let A = 0,
    X = 0,
    Y = 0,
    Z = 0,
    xx = 0,
    yy = 0,
    zz = 0,
    xy = 0,
    xz = 0,
    yz = 0;
  for (let t = 0; t + 2 < ni; t += st) {
    const i = ix[t];
    if (soft && soft[i]) continue;
    const a = i * 3,
      b = ix[t + 1] * 3,
      c = ix[t + 2] * 3,
      ux = W[b] - W[a],
      uy = W[b + 1] - W[a + 1],
      uz = W[b + 2] - W[a + 2],
      vx = W[c] - W[a],
      vy = W[c + 1] - W[a + 1],
      vz = W[c + 2] - W[a + 2],
      p = uy * vz - uz * vy,
      q = uz * vx - ux * vz,
      r = ux * vy - uy * vx,
      w = Math.sqrt(p * p + q * q + r * r),
      x = (W[a] + W[b] + W[c]) / 3,
      y = (W[a + 1] + W[b + 1] + W[c + 1]) / 3,
      z = (W[a + 2] + W[b + 2] + W[c + 2]) / 3;
    A += w;
    X += w * x;
    Y += w * y;
    Z += w * z;
    xx += w * x * x;
    yy += w * y * y;
    zz += w * z * z;
    xy += w * x * y;
    xz += w * x * z;
    yz += w * y * z;
  }
  const L = [A, X, Y, Z, xx, yy, zz, xy, xz, yz],
    k = st / 6; // half of each product, and it stands for all those that were passed over
  for (let i = 0; i < 10; i++) S[i] = L[i] * k;
}
function cloudThin(W, n, soft, X, Y, Z, s, Q, T) {
  const { k: K, v: V, d: D, o: O, u: U } = T,
    c = 1 / s,
    [a, b, d, e, f, g] = Q;
  let m = 0;
  for (let v = 0, i = 0; v < n && m < 4000; v++, i += 3) {
    if (soft && soft[v]) continue;
    const x = W[i] - X,
      y = W[i + 1] - Y,
      z = W[i + 2] - Z,
      p = (Math.floor(x * c) + 512) & 1023,
      q = (Math.floor(y * c) + 512) & 1023,
      r = (Math.floor(z * c) + 512) & 1023,
      key = 1 + (p | (q << 10) | (r << 20)),
      w = a * x * x + b * y * y + d * z * z + 2 * (e * x * y + f * x * z + g * y * z);
    let h = (Math.imul(p, 73856093) ^ Math.imul(q, 19349663) ^ Math.imul(r, 83492791)) & 8191;
    while (K[h] && K[h] !== key) h = (h + 1) & 8191;
    if (!K[h]) {
      K[h] = key;
      V[h] = v;
      D[h] = w;
      U[m++] = h;
    } else if (w > D[h]) {
      D[h] = w;
      V[h] = v;
    }
  }
  for (let i = 0; i < m; i++) {
    O[i] = V[U[i]];
    K[U[i]] = 0;
  }
  return m;
}
// of all points, carried by T, the lowest over a floor that slopes by gx and gz, one in each quarter: how high, and which
function cloudLow(p, b, T, gx, gz, L) {
  L[0] = L[1] = L[2] = L[3] = 1e9;
  L[4] = L[5] = L[6] = L[7] = -1;
  for (let i = 0, a = 0, n = b.length; i < n; i++, a += 3) {
    const o = b[i] * 12,
      x = p[a],
      y = p[a + 1],
      z = p[a + 2],
      X = T[o] * x + T[o + 1] * y + T[o + 2] * z + T[o + 3],
      Z = T[o + 8] * x + T[o + 9] * y + T[o + 10] * z + T[o + 11],
      d = T[o + 4] * x + T[o + 5] * y + T[o + 6] * z + T[o + 7] - gx * X - gz * Z,
      k = (X > 0 ? 1 : 0) + (Z > 0 ? 2 : 0);
    if (d < L[k]) {
      L[k] = d;
      L[k + 4] = i;
    }
  }
}
const CLOUD_L = new Float64Array(8),
  LEVERS = 8;
// a matrix that is the same across its diagonal (xx yy zz xy xz yz), the other way round
function inv3(a, b, c, d, e, f) {
  const p = b * c - f * f,
    q = e * f - d * c,
    s = d * f - b * e,
    t = 1 / (a * p + d * q + e * s);
  return [p * t, (a * c - e * e) * t, (a * b - d * d) * t, q * t, s * t, (d * e - a * f) * t];
}
class BodyPiece {
  // o: {mesh, hide, bones: slot in PieceBones, map: bone numbers of the body in order, src: line of R.bones they came from, act, matter, blood, v, w, and what a Cloud has
  // to say of its shape (x, r, cloud, C), or else x, r and a few corners: pts}
  constructor(o) {
    Object.assign(this, o);
    this.t = 0;
    this.q = [0, 0, 0, 1];
    this.rest = 0;
    this.lift = 0;
    this.sunk = false;
    Lying.near(this.x[0], this.x[2]);
    const n = this.map.length;
    if (!this.cloud) this.cloud = { p: new Float32Array(this.pts), b: new Uint8Array(this.pts.length / 3) };
    this.big = 0;
    for (let i = 0, p = this.cloud.p; i < p.length; i += 3) this.big = max(this.big, hyp(p[i], p[i + 1], p[i + 2]));
    // the room it can take up, for its shadow (ShadowGrid): what has joints may come to lie longer than it was
    if (this.act) this.act.ball = { p: this.x, r: this.big * (this.tree ? 1.35 : 1) + 0.08 };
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
    this.fl = new Float32Array(n * 4);
    this.up = new Int16Array(n).fill(-1);
    this.jx = new Float32Array(n * 14);
    this.E = new Float32Array(n * 12);
    this.T = new Float32Array(n * 12); // what carries each bone now, as `feel` last saw it
    this.hit = new Int16Array(12).fill(-1);
    this.at = new Float32Array(48);
    this.na = 0;
    this.joints();
    this.bend();
    this.pose();
  }
  // The joints in it are limp: each turns about two axes that lie across what hangs on it, held a little by what is left of its sinews
  joints() {
    const B = this.tree;
    if (!B) return;
    const n = this.map.length,
      { p, b } = this.cloud,
      J = this.jx,
      w = new Float32Array(n * 4); // the weight that hangs on each, and where
    for (let i = 0; i < n; i++) {
      const c = B[this.map[i]];
      if (!c) continue;
      for (let k = c[3], g = 0; k >= 0 && g < 9; k = B[k] ? B[k][3] : -1, g++) {
        const q = this.map.indexOf(k);
        if (q >= 0) {
          if (q < i) this.up[i] = q;
          break;
        }
      }
    }
    for (let i = 0; i < b.length; i++)
      for (let k = b[i], g = 0; k >= 0 && g < 40; k = this.up[k], g++) {
        w[k * 4] += p[i * 3];
        w[k * 4 + 1] += p[i * 3 + 1];
        w[k * 4 + 2] += p[i * 3 + 2];
        w[k * 4 + 3]++;
      }
    for (let i = 0; i < n; i++) {
      const u = this.up[i],
        m = w[i * 4 + 3],
        o = i * 14;
      J[o + 13] = m / b.length;
      if (u < 0) continue;
      const c = B[this.map[i]],
        q = u * 12,
        M = this.M;
      for (let k = 0; k < 3; k++) J[o + k] = M[q + k * 4] * c[0] + M[q + k * 4 + 1] * c[1] + M[q + k * 4 + 2] * c[2] + M[q + k * 4 + 3];
      if (!m) continue;
      const d = [w[i * 4] / m - J[o], w[i * 4 + 1] / m - J[o + 1], w[i * 4 + 2] / m - J[o + 2]],
        l = vlen(d);
      if (l < 0.004) continue;
      const a = vnorm(vcross(d, [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)])),
        e = vnorm(vcross(d, a));
      for (let k = 0; k < 3; k++) {
        J[o + 3 + k] = a[k];
        J[o + 6 + k] = e[k];
        J[o + 9 + k] = d[k];
      }
      J[o + 12] = l;
    }
  }
  // How it resists being turned: what is long spins easily about its length and hardly end over end. Kept the other way round (iI), as that is all that is asked for
  heft() {
    const P = this.pts,
      C = this.C,
      r2 = this.r * this.r;
    let A;
    if (C) A = [(C[1] + C[2]) * 0.8 + 0.02 * r2, (C[0] + C[2]) * 0.8 + 0.02 * r2, (C[0] + C[1]) * 0.8 + 0.02 * r2, -0.8 * C[3], -0.8 * C[4], -0.8 * C[5]];
    else {
      // from where its corners lie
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
      for (let k = 0; k < 6; k++) A[k] = ((A[k] * 3) / P.length) * 0.42 + (k < 3 ? 0.07 * r2 : 0);
    }
    const I = inv3(...A);
    this.iI = [I[0], I[3], I[4], I[1], I[5], I[2]];
  }
  // the turn that a push T gives it as it lies now, into o
  spin(T, o = [0, 0, 0]) {
    const q = this.q,
      I = this.iI;
    qrotTo(o, qconjTo(DB_Q, q), T);
    const x = o[0],
      y = o[1],
      z = o[2];
    o[0] = I[0] * x + I[1] * y + I[2] * z;
    o[1] = I[1] * x + I[3] * y + I[4] * z;
    o[2] = I[2] * x + I[4] * y + I[5] * z;
    return qrotTo(o, q, o);
  }
  // where a place told in the pose the body was made in is now, on bone k of the piece. t = 0: a direction
  carry(k, p, out, t = 1) {
    const o = (this.bones.row * MAXB + this.bones.from + max(0, k)) * 12,
      B = R.bones;
    for (let i = 0; i < 3; i++) out[i] = B[o + i * 4] * p[0] + B[o + i * 4 + 1] * p[1] + B[o + i * 4 + 2] * p[2] + B[o + i * 4 + 3] * t;
    return out;
  }
  // The joints follow the fall of the whole. What hangs on them feels nothing while it falls, its own weight once the piece lies, and a jolt when it strikes
  limp(dt) {
    const n = this.map.length,
      F = this.fl,
      J = this.jx,
      T = this.T,
      v = this.v,
      l = this.v0 || (this.v0 = v.slice()),
      w = this.w,
      still = this.rest > 0,
      // on the ground they soon stop swinging
      lies = (this.down = clamp((this.down || 0) + (this.on_ ? dt * 2 : -dt), 0, 1)),
      // some things close once more after they have fallen
      last = this.wetT > 0 ? Math.exp(-Math.pow((this.t - 1.7) / 0.35, 2)) * 0.5 + Math.exp(-Math.pow((this.t - 3.1) / 0.25, 2)) * 0.25 : 0;
    let fx = (l[0] - v[0]) / dt,
      fy = still ? -9.8 : -9.8 + (l[1] - v[1]) / dt,
      fz = (l[2] - v[2]) / dt;
    const k = min(1, 90 / (hyp(fx, fy, fz) + 1e-6));
    fx *= k;
    fy *= k;
    fz *= k;
    vcopy(l, v);
    for (let i = 0; i < n; i++) {
      const o = i * 14,
        R2 = J[o + 12] * J[o + 12] + 0.0036;
      if (this.up[i] < 0 || !J[o + 12]) continue;
      const u = this.up[i] * 12,
        t = i * 12,
        x = J[o + 9],
        y = J[o + 10],
        z = J[o + 11],
        rx = T[t] * x + T[t + 1] * y + T[t + 2] * z,
        ry = T[t + 4] * x + T[t + 5] * y + T[t + 6] * z,
        rz = T[t + 8] * x + T[t + 9] * y + T[t + 10] * z,
        mx = ry * fz - rz * fy,
        my = rz * fx - rx * fz,
        mz = rx * fy - ry * fx,
        K = 14 + 3 / Math.sqrt(R2),
        c = Math.sqrt(K) * (1.4 + 3 * lies),
        f = i * 4;
      for (let e = 0; e < 2; e++) {
        const a = o + 3 + e * 3,
          ax = T[u] * J[a] + T[u + 1] * J[a + 1] + T[u + 2] * J[a + 2],
          ay = T[u + 4] * J[a] + T[u + 5] * J[a + 1] + T[u + 6] * J[a + 2],
          az = T[u + 8] * J[a] + T[u + 9] * J[a + 1] + T[u + 10] * J[a + 2],
          to = e ? 0.12 * Math.sin(i * 3.7) : 0.16 + 0.14 * Math.sin(i * 2.4) + last;
        F[f + 2 + e] += ((0.7 * (ax * mx + ay * my + az * mz)) / R2 - (F[f + e] - to) * K - c * F[f + 2 + e] - (ax * w[0] + ay * w[1] + az * w[2]) * 5) * dt;
        F[f + e] += F[f + 2 + e] * dt;
      }
      this.stay(f);
    }
  }
  // no joint turns farther than a joint does
  stay(f) {
    const F = this.fl,
      l = hyp(F[f], F[f + 1]);
    if (l <= 1.25) return;
    F[f] *= 1.25 / l;
    F[f + 1] *= 1.25 / l;
    F[f + 2] *= 0.5;
    F[f + 3] *= 0.5;
  }
  bend() {
    // each bone's own extra turn, on top of what carries it
    const n = this.map.length,
      E = this.E,
      J = this.jx,
      F = this.fl;
    for (let i = 0; i < n; i++) {
      const e = i * 12,
        u = this.up[i] < 0 ? -1 : this.up[i] * 12,
        p = F[i * 4],
        r = F[i * 4 + 1],
        t = u < 0 ? 0 : Math.sqrt(p * p + r * r);
      if (u < 0) {
        E.fill(0, e, e + 12);
        E[e] = E[e + 5] = E[e + 10] = 1;
        continue;
      }
      if (t < 1e-5) {
        for (let k = 0; k < 12; k++) E[e + k] = E[u + k];
        continue;
      }
      const o = i * 14,
        s = Math.sin(t),
        c = Math.cos(t),
        k = 1 - c,
        x = (J[o + 3] * p + J[o + 6] * r) / t,
        y = (J[o + 4] * p + J[o + 7] * r) / t,
        z = (J[o + 5] * p + J[o + 8] * r) / t,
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
  // each bone as it is carried now (T), relative to the middle of the piece
  turned() {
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
      E = this.E,
      T = this.T,
      n = this.map.length * 12;
    if (!this.tree) {
      for (let m = 0; m < n; m += 12) {
        T[m] = a;
        T[m + 1] = b;
        T[m + 2] = c;
        T[m + 4] = d;
        T[m + 5] = e;
        T[m + 6] = f;
        T[m + 8] = g;
        T[m + 9] = h;
        T[m + 10] = i;
        T[m + 3] = T[m + 7] = T[m + 11] = 0;
      }
      return T;
    }
    for (let m = 0; m < n; m += 12)
      for (let k = 0; k < 4; k++) {
        const p = E[m + k],
          r = E[m + 4 + k],
          s = E[m + 8 + k];
        T[m + k] = a * p + b * r + c * s;
        T[m + 4 + k] = d * p + e * r + f * s;
        T[m + 8 + k] = g * p + h * r + i * s;
      }
    return T;
  }
  pose() {
    const B = R.bones,
      X = this.x,
      M = this.M,
      T = this.turned(),
      n = this.map.length;
    for (let j = 0; j < n; j++) {
      const o = (this.bones.row * MAXB + this.bones.from + j) * 12,
        m = j * 12;
      for (let k = 0; k < 4; k++) {
        const p = M[m + k],
          r = M[m + 4 + k],
          s = M[m + 8 + k];
        for (let e = 0; e < 12; e += 4) B[o + e + k] = T[m + e] * p + T[m + e + 1] * r + T[m + e + 2] * s + (k === 3 ? T[m + e + 3] + X[e >> 2] : 0);
      }
    }
    R.rowNew[this.bones.row] = max(R.rowNew[this.bones.row], this.bones.from + n);
  }
  // What it touches the ground with. Once a frame all its points are asked, and in each quarter of it the one that lies deepest is taken, with those that were it lately:
  // with a few corners chosen beforehand a limb lay a hand's breadth in the floor
  feel() {
    const X = this.x,
      g0 = World.height(X[0], X[2]);
    // the stones that are seen lie higher than the ground it is reckoned by. It is held up by as much as they do under its middle
    if (this.rest < 0.3) this.lift += (Lying.at(X[0], X[2]) - g0 - this.lift) * (this.na ? 0.15 : 1);
    const g = g0 + this.lift;
    this.na = 0;
    if (X[1] - g > this.big * 1.15 + 0.06) return;
    const T = this.turned(),
      { p, b } = this.cloud,
      H = this.hit,
      e = clamp(this.r * 0.7, 0.1, 0.5),
      L = CLOUD_L;
    cloudLow(p, b, T, (World.height(X[0] + e, X[2]) - World.height(X[0] - e, X[2])) / (2 * e), (World.height(X[0], X[2] + e) - World.height(X[0], X[2] - e)) / (2 * e), L);
    for (let k = 0; k < 4; k++) {
      const i = L[k + 4];
      if (i < 0 || i === H[k]) continue;
      if (H[4 + k] !== i) H[8 + k] = H[4 + k];
      H[4 + k] = H[k];
      H[k] = i;
    }
    const E = this.E,
      A = this.at;
    for (let k = 0; k < 12; k++) {
      const i = H[k];
      if (i < 0 || H.indexOf(i) < k) continue;
      const x = p[i * 3],
        y = p[i * 3 + 1],
        z = p[i * 3 + 2],
        o = b[i] * 12,
        a = this.na * 4;
      if (this.tree) {
        A[a] = E[o] * x + E[o + 1] * y + E[o + 2] * z + E[o + 3];
        A[a + 1] = E[o + 4] * x + E[o + 5] * y + E[o + 6] * z + E[o + 7];
        A[a + 2] = E[o + 8] * x + E[o + 9] * y + E[o + 10] * z + E[o + 11];
        this.lever(this.na, b[i], T[o] * x + T[o + 1] * y + T[o + 2] * z + T[o + 3], T[o + 8] * x + T[o + 9] * y + T[o + 10] * z + T[o + 11]);
      } else {
        A[a] = x;
        A[a + 1] = y;
        A[a + 2] = z;
      }
      this.na++;
    }
  }
  // Contact i lies on bone j, at x, z from the middle. How much it rises with each turn of the joints between it and the body, and how lightly each of them turns:
  // what lies on a finger bends the finger, and does not stand on it
  lever(i, j, x, z) {
    const J = this.jx,
      T = this.T,
      F = this.fl,
      L = this.lv || (this.lv = new Float32Array(12 * LEVERS * 3)),
      o0 = i * LEVERS * 3;
    let n = 0;
    for (let g = 0; j >= 0 && this.up[j] >= 0 && n < LEVERS && g < 9; j = this.up[j], g++) {
      const o = j * 14,
        u = this.up[j] * 12;
      if (!J[o + 12]) continue;
      const jx = x - (T[u] * J[o] + T[u + 1] * J[o + 1] + T[u + 2] * J[o + 2] + T[u + 3]),
        jz = z - (T[u + 8] * J[o] + T[u + 9] * J[o + 1] + T[u + 10] * J[o + 2] + T[u + 11]),
        k = 1 / ((J[o + 12] * J[o + 12] + 0.0009) * J[o + 13] + 0.00002),
        full = hyp(F[j * 4], F[j * 4 + 1]) > 1.22;
      for (let e = 0; e < 2; e++) {
        const a = o + 3 + e * 3,
          l = (T[u + 8] * J[a] + T[u + 9] * J[a + 1] + T[u + 10] * J[a + 2]) * jx - (T[u] * J[a] + T[u + 1] * J[a + 1] + T[u + 2] * J[a + 2]) * jz,
          q = o0 + n++ * 3;
        L[q] = j * 4 + e;
        L[q + 1] = l;
        L[q + 2] = full && l * F[j * 4 + e] > 0 ? 0 : k;
      }
    }
    for (; n < LEVERS; n++) L[o0 + n * 3 + 1] = L[o0 + n * 3 + 2] = 0;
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
    const P = G.player;
    // on a phone a small piece throws its shadow only near him: what lies about farther off would keep the whole map of moving things in use for a speck
    if (P && P.pos) this.act.noShadow = R.q < 2 && this.big < 0.9 && dist2(this.x, P.pos) > (this.act.noShadow ? 5.6 : 6);
    // feet send it rolling
    if (P && P.pos && dist2(this.x, P.pos) < this.r * 0.7 + 0.24 && abs(this.x[1] - P.pos[1]) < 0.5 && P.v && hyp(P.v[0], P.v[1]) > 1.2 && this.t > 0.6) {
      const k = clamp(0.2 / this.r, 0.25, 1);
      this.v[0] += P.v[0] * 0.3 * k;
      this.v[2] += P.v[1] * 0.3 * k;
      this.v[1] += 0.5 * k;
      this.w[0] += rnd(-2, 2) * k;
      this.w[2] += rnd(-2, 2) * k;
      this.rest = this.still_ = 0;
    }
    if (this.rest > 0.4 && !(this.tree && this.t < 4) && !this.hang) return true;
    const N = 2,
      h = min(dt, 0.033) / N;
    if (this.tree) {
      this.limp(h * N);
      this.bend();
    }
    this.feel();
    if (this.hang && !BodyParts.held(this, dt)) this.hang = null;
    for (let s = 0; s < N; s++) {
      this.sub(h);
      if (this.hang) this.tether(h);
    }
    this.pose();
    if (!this.hang) this.smear();
    return true;
  }
  // It still hangs by a strip of itself (hang: l the place of that on the piece as it lay when it parted, at where the body has it now, go how fast that moves)
  tether(h) {
    const { l, at, go } = this.hang,
      X = this.x,
      v = this.v,
      w = this.w,
      r = qrot(this.q, l);
    for (let it = 0; it < 2; it++)
      for (let a = 0; a < 3; a++) {
        const n = [a === 0 ? 1 : 0, a === 1 ? 1 : 0, a === 2 ? 1 : 0],
          u = v[a] + (a === 0 ? w[1] * r[2] - w[2] * r[1] : a === 1 ? w[2] * r[0] - w[0] * r[2] : w[0] * r[1] - w[1] * r[0]),
          rn = vcross(r, n),
          j = (go[a] - u) / (1 + vdot(rn, this.spin(rn)));
        v[a] += j;
        const T = this.spin(vmul(rn, j));
        for (let c = 0; c < 3; c++) w[c] += T[c];
      }
    const e = exp(-1.6 * h);
    for (let c = 0; c < 3; c++) {
      X[c] = at[c] - r[c];
      w[c] = clamp(w[c] * e, -14, 14);
    }
  }
  // the open end wipes the floor as it goes: a broken streak, wide where it presses, thinner the less is left in it
  smear() {
    const o = this.open;
    if (!o || this.wetT <= 0 || this.sunk || !this.on_) return;
    const p = this.carry(o.k, o.p, SMEAR),
      g = World.height(p[0], p[2]) + this.lift,
      l = this.sm || (this.sm = [p[0], p[2], 0]),
      dx = p[0] - l[0],
      dz = p[2] - l[1],
      d = hyp(dx, dz),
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
      A = this.at,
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
    const l = 1 / hyp(q[0], q[1], q[2], q[3]);
    for (let c = 0; c < 4; c++) q[c] *= l;
    // each place it touches with against the ground
    let on = 0;
    const F = this.fl,
      L = this.tree ? this.lv : null;
    for (let i = 0; i < this.na; i++) {
      const p = DB_P;
      p[0] = A[i * 4];
      p[1] = A[i * 4 + 1];
      p[2] = A[i * 4 + 2];
      qrotTo(p, q, p);
      const x = X[0] + p[0],
        y = X[1] + p[1],
        z = X[2] + p[2],
        g = World.height(x, z) + this.lift;
      if (y > g) continue;
      const e = 0.12;
      let nx = -(World.height(x + e, z) - World.height(x - e, z)) / (2 * e),
        nz = -(World.height(x, z + e) - World.height(x, z - e)) / (2 * e),
        nl = 1 / hyp(nx, 1, nz);
      const n = DB_N;
      n[0] = nx * nl;
      n[1] = nl;
      n[2] = nz * nl;
      const u = vaddTo(DB_U, v, vcrossTo(DB_U, w, p)),
        vn = vdot(u, n),
        l0 = i * LEVERS * 3;
      on++;
      // how lightly the joints give way here, and how fast they bring it down
      let ease = 0,
        by = 0;
      if (L)
        for (let c = l0; c < l0 + LEVERS * 3; c += 3)
          if (L[c + 2]) {
            ease += L[c + 1] * L[c + 1] * L[c + 2];
            by += L[c + 1] * F[L[c] + 2];
          }
      if (g - y > 0.004) {
        // lifted right out, it would fall again, and rattle where it lies for as long as it is there
        const d = ((g - y - 0.004) * 0.35) / (1 + ease);
        X[1] += d;
        if (ease) for (let c = l0; c < l0 + LEVERS * 3; c += 3) if (L[c + 2]) F[L[c]] += clamp(L[c + 1] * L[c + 2] * d, -0.06, 0.06);
      }
      if (vn + by > 0) continue;
      const rn = vcrossTo(DB_R, p, n),
        k = 1 / (1 + ease + vdot(rn, this.spin(rn, DB_S))),
        j = -(1 + (vn < -1.2 ? (this.matter === 'flesh' ? 0.12 : 0.32) : 0)) * (vn + by) * k;
      if (ease) for (let c = l0; c < l0 + LEVERS * 3; c += 3) if (L[c + 2]) F[L[c] + 2] += L[c + 1] * L[c + 2] * j;
      if (vn < -1.1) this.knock(-vn, [x, g, z]);
      const ut = vmadTo(DB_T, u, n, -vn),
        ul = vlen(ut),
        rt = vcrossTo(DB_R, p, vmulTo(DB_R, ut, 1 / max(ul, 1e-4))),
        f = ul > 1e-4 ? min(0.62 * j, (0.8 * ul) / (1 + vdot(rt, this.spin(rt, DB_S)))) / ul : 0;
      const J = DB_J;
      for (let c = 0; c < 3; c++) v[c] += J[c] = n[c] * j - ut[c] * f;
      const T = this.spin(vcrossTo(DB_R, p, J), DB_S);
      for (let c = 0; c < 3; c++) w[c] += T[c];
      const wl = vlen(w);
      if (wl > 16) for (let c = 0; c < 3; c++) w[c] *= 16 / wl;
    }
    this.on_ = on;
    for (const s of World.solids) {
      if (s.lo !== undefined && (X[1] > s.top + this.r || X[1] < s.lo)) continue;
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
      const e = exp(-(2.2 + 2 * min(on, 5)) * h);
      for (let c = 0; c < 3; c++) w[c] *= e;
      v[0] *= exp(-1.2 * h);
      v[2] *= exp(-1.2 * h);
      // Whether it lies still is told by where it has got to and not by its speed: on a few hard corners it would tremble, and knock, for good
      if ((this.lookT = (this.lookT || 0) + h) > 0.2) {
        const o = this.lay || (this.lay = [1e9, 0, 0, 0, 0, 0, 0]),
          turn = q[0] * o[3] + q[1] * o[4] + q[2] * o[5] + q[3] * o[6],
          far = hyp(X[0] - o[0], X[1] - o[1], X[2] - o[2]) + 2 * this.r * Math.sqrt(max(0, 1 - turn * turn));
        this.still_ = far < 0.025 ? (this.still_ || 0) + this.lookT : 0;
        for (let c = 0; c < 3; c++) o[c] = X[c];
        for (let c = 0; c < 4; c++) o[3 + c] = q[c];
        this.lookT = 0;
      }
      this.creep = vlen(v) + vlen(w) * this.r < 0.35 ? (this.creep || 0) + h : 0;
      // An arm rolls down a slope like a log. But it is soft and lies flat on what it presses: the longer it rolls at a walk without a new push, the harder it goes
      this.roll = vlen(v) < 0.9 && this.rest < 0.3 ? (this.roll || 0) + h : 0;
      const tire = max(this.still_ > 0.1 || this.creep > 1 ? 9 : 0, (this.roll - 1.2) * 5);
      if (tire > 0) for (let c = 0; c < 3; c++) (v[c] *= exp(-tire * h)), (w[c] *= exp(-tire * h)); // small rockings die away, and nothing creeps down a slope for good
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
