// ───────────────────────── the skyline: great shapes far beyond any ground that one can reach ─────────────────────────
// A region names its own (`skyline: { m }` in Regions.defs): a mesh made round [0, 0, 0], in metres, with its landmark towards +z (tools/baker/models/_sky.mjs). It goes where the
// eye goes and lags only a little behind, so it seems many times as large and as far away as it is. It lies in the last sliver of the depth buffer: behind everything, in front
// of the sky. FS_COMP knows it by that, and gives it only part of the light in the water, or it would drown in it.
// What its colours do not say is in the paint (a_mat): how much of the sky light reaches it, what kind of thing it is, how it glows, how far the current moves it. The kinds: up to
// 0.2 a window, each number with a candle of its own; 0.3 and 0.4 what the lamp lights when it is at the one end or the other of its line; 0.5 the lamp; from 0.6 smoke. The last
// byte of a colour is 1 for the landmark and 0.8 for everything else
const SKYLINE = { lag: 0.14, deep: 1.9e-5, wide: 320, stay: 5.5, cross: 2.6 }; // how much of a step it stays behind; how thick that sliver is, and how many metres go into it; the lamp's seconds
const VS_FAR =
  GLSL_COMMON +
  `
in vec4 a_pos;in vec2 a_nrm;in vec4 a_col;in vec4 a_mat;uniform mat4 uVP;uniform vec3 uLo;uniform float uExt;uniform vec4 uAt;uniform vec4 uTurn;uniform vec3 uFly;uniform vec2 uOn;out vec3 vD;out vec4 vN;out vec3 vC;out vec4 vK;
vec3 od(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.xy+=mix(vec2(t),vec2(-t),greaterThanEqual(n.xy,vec2(0.)));return normalize(n);}
void main(){vec3 b=uLo+a_pos.xyz*(uExt/65535.);mat2 r=mat2(uTurn.x,-uTurn.y,uTurn.y,uTurn.x);vN=vec4(od(a_nrm),a_col.a>.9?uTurn.w:0.);vN.xz=r*vN.xz;float k=a_mat.y,on=1.;
 if(k>.55)on=1.;else if(k>.45)b+=uFly;else if(k>.35)on=uOn.y;else if(k>.25)on=uOn.x;
 else if(a_mat.z>0.){float q=k*97.;on=(1.-.2*(.5+.5*sin(uT*(5.+q)+q*40.)*sin(uT*(1.7+q*.3)+q*11.)))*smoothstep(0.,.03,abs(fract(q*13.7+uT*.004)-.5)-.03);} // a draught in the flame; and now and then somebody puts it out
 b.xz=r*b.xz;b.xz+=uCur.xy*a_mat.w*3.2*sin(uT*.55-b.y*.1+b.x*.06);b+=uAt.xyz;
 vD=b-uEye;vC=a_col.rgb*a_col.rgb;vK=vec4(a_mat.xy,a_mat.z*on,b.y);gl_Position=uVP*vec4(b,1.);gl_Position.z=gl_Position.w*(1.-uAt.w*(1.-min(length(vD.xz)*uTurn.z,.98)));}`;
const FS_FAR =
  GLSL_COMMON +
  `in vec3 vD;in vec4 vN;in vec3 vC;in vec4 vK;out vec4 o;uniform vec3 uAmbU;uniform vec3 uAmbD;uniform float uK;uniform vec4 uHaze;
void main(){if(vK.w>SEA)discard;float t=length(vD);vec3 d=vD/t,N=normalize(vN.xyz),fc=fogCol(vec3(d.x,max(d.y,0.),d.z));float up=max(vK.w,0.),solid=1.;
 vec3 c=vC*(mix(uAmbD,uAmbU,N.y*.5+.5)*vK.x+uLC*(max(dot(N,uL),0.)*uHaze.z));
 float f=1.-(1.-uHaze.x)*exp(-t*uHaze.y);f=mix(f,1.,exp(-up*uHaze.w));
 if(vK.y>.55){vec2 u=vec2(atan(N.x,N.z)*.16+vK.y*7.,up*.012-uT*.011);float n=texture(uCau,u).g*.65+texture(uCau,u*2.7-vec2(0.,uT*.012)).b*.45;solid=smoothstep(.1,.8,abs(dot(N,d))+(n-.5)*1.1)*vK.x;}
 solid*=smoothstep(0.,4.5,SEA-up)*(1.-vN.w); // where it goes up through the sea; and a landmark, for somebody who stands before the real one
 c=mix(c,fc,f)+vC*vK.z*(1.-.6*f)*3.2;c=mix(fc,c,solid);
 o=vec4(min(c*uK,vec3(60.)),1.-.012*(1.-solid));}`; // FS_COMP reads from the last number how solid it is; for everybody else it is as good as 1
const Skyline = {
  mesh: null,
  yaw: 0,
  home: [0, 0],
  line: null, // the two ends of the line that a lamp goes to and fro on, if there is one
  dark: null, // whether that lamp is out
  gone: 0, // how far the landmark has faded: 1 before the place that it stands for (World.update)
  veil: 0.42, // how much of the light in the water lies in front of it (uVeil in FS_COMP)
  plain: [0, 0.001, 0.16, 0.14], // how much of it the water hides at the least, how fast that grows with every metre, the light on it, how soon it rises out of the haze at its foot
  // the skyline of a region goes up: o.m its mesh, o.haze and o.veil as above, o.lamp the ends of the line. yaw: which way its landmark lies; home: where on the ground it was made for
  raise(o, yaw = 0, home = [0, 0]) {
    this.mesh = (o && Assets.all[o.m]) || null;
    this.haze = (o && o.haze) || this.plain;
    this.veil = (o && o.veil) || 0.42;
    this.line = (o && o.lamp) || null;
    this.dark = (o && o.dark) || null;
    this.yaw = yaw;
    this.home = home;
    this.gone = 0;
  },
  leave() {
    this.mesh = this.line = null;
  },
  at: [0, -400, 0], // the lamp
  on: [0, 0], // and how much light it gives at either end of its line
  // moves the lamp to where it is at this moment. false: there is none, or it is out
  move(t) {
    const { stay, cross } = SKYLINE,
      L = this.line,
      u = t % (2 * (stay + cross)),
      k = u < stay ? 0 : u < stay + cross ? smooth(stay, stay + cross, u) : u < 2 * stay + cross ? 1 : 1 - smooth(2 * stay + cross, 2 * (stay + cross), u),
      lit = L && !(this.dark && this.dark());
    for (let i = 0; i < 3; i++) this.at[i] = lit ? lerp(L[0][i], L[1][i], k) - (i === 1 ? L[2] * 4 * k * (1 - k) : 0) : i === 1 ? -400 : 0;
    this.on[0] = lit ? 1 - smooth(0, 0.3, k) : 0;
    this.on[1] = lit ? smooth(0.7, 1, k) : 0;
    return lit;
  },
  // how far to either side of where it looks the eye sees, as an angle. It may look up or down so far that anything is in view
  wide() {
    const { V, P } = R.cam,
      x = -V[2],
      z = -V[10];
    let a = 0;
    for (let i = 0; i < 4; i++) {
      const r = (i & 1 ? 1 : -1) / P[0],
        u = (i & 2 ? 1 : -1) / P[5],
        X = x + V[0] * r + V[1] * u,
        Z = z + V[8] * r + V[9] * u,
        on = x * X + z * Z;
      if (on < 0.15) return PI;
      a = max(a, abs(atan2(x * Z - z * X, on)));
    }
    return a;
  },
  // coarse: for a mirror. Without whatever is too thin to be missed there
  draw(VP, eye, coarse) {
    const m = this.mesh;
    if (!m) return;
    const p = R.P.far.use(),
      k = SKYLINE.lag,
      lit = this.move(R.t),
      lod = coarse ? 1 : 0;
    R.common(p, eye);
    p.set('uVP', VP)
      .set('uLo', m.lo)
      .set('uExt', m.ext)
      .set('uAt', eye[0] + (this.home[0] - eye[0]) * k, 0, eye[2] + (this.home[1] - eye[2]) * k, SKYLINE.deep)
      .set('uTurn', cos(this.yaw), sin(this.yaw), 1 / SKYLINE.wide, this.gone)
      .set('uFly', this.at)
      .set('uOn', this.on)
      .set('uAmbU', R.ambU)
      .set('uAmbD', R.ambD)
      .set('uHaze', this.haze)
      .set('uK', R.skyK);
    // the slices of it that are in view, and 9 degrees more, because a triangle belongs to the slice that its middle is in. What lies side by side goes in one draw; the last is the lamp
    const S = m.sec[lod],
      N = S.length - 2,
      V = R.cam.V,
      to = atan2(-V[2], -V[10]) - this.yaw + PI, // the first slice begins right behind the landmark, so that a view of that is a single draw
      far = this.wide() + 0.16 + min(1, (hypot(this.home[0] - eye[0], this.home[1] - eye[2]) * k) / 105) + PI / N;
    for (let i = 0, a = -1; i <= N; i++) {
      const t = (((i + 0.5) / N) * TAU - to) % TAU,
        on = i < N ? min(abs(t), TAU - abs(t)) < far : lit;
      if (on && a < 0) a = S[i];
      if (a < 0 || (on && i < N)) continue;
      const b = S[on ? i + 1 : i];
      if (b > a) m.part(a, b, lod);
      a = -1;
    }
  },
};
