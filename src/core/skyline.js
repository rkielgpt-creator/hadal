// ───────────────────────── the skyline: great shapes far beyond any ground that one can reach ─────────────────────────
// A region names its own (`skyline` in Regions.defs): a mesh made round [0, 0, 0], in metres, with its landmark towards +z. It goes where the eye goes and lags only a little
// behind, so it seems many times as large and as far away as it is. It lies in the last sliver of the depth buffer: behind everything, in front of the sky.
const SKYLINE = { lag: 0.14, deep: 1.9e-5, wide: 320 }; // how much of a step it stays behind; how thick that sliver is, and how many metres go into it
const VS_FAR =
  GLSL_COMMON +
  `
in vec4 a_pos;in vec2 a_nrm;in vec4 a_col;in vec4 a_mat;uniform mat4 uVP;uniform vec3 uLo;uniform float uExt;uniform vec4 uAt;uniform vec4 uTurn;out vec3 vD;out vec3 vN;out vec4 vC;out vec4 vK;
vec3 od(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.xy+=mix(vec2(t),vec2(-t),greaterThanEqual(n.xy,vec2(0.)));return normalize(n);}
void main(){vec3 b=uLo+a_pos.xyz*(uExt/65535.);mat2 r=mat2(uTurn.x,-uTurn.y,uTurn.y,uTurn.x);vN=od(a_nrm);vN.xz=r*vN.xz;b.xz=r*b.xz;b+=uAt.xyz;
 vD=b-uEye;vC=vec4(a_col.rgb*a_col.rgb,1.);vK=a_mat;gl_Position=uVP*vec4(b,1.);gl_Position.z=gl_Position.w*(1.-uAt.w*(1.-min(length(vD.xz)*uTurn.z,.98)));}`;
const FS_FAR =
  GLSL_COMMON +
  `in vec3 vD;in vec3 vN;in vec4 vC;in vec4 vK;out vec4 o;uniform vec3 uAmbU;uniform vec3 uAmbD;uniform float uK;uniform vec4 uHaze;
void main(){float t=length(vD);vec3 d=vD/t,N=normalize(vN),fc=fogCol(vec3(d.x,max(d.y,0.),d.z));float up=max(vD.y+uEye.y,0.);
 vec3 c=vC.rgb*(mix(uAmbD,uAmbU,N.y*.5+.5)*vK.x+uLC*(max(dot(N,uL),0.)*uHaze.z));
 float f=1.-(1.-uHaze.x)*exp(-t*uHaze.y);f=mix(f,1.,exp(-up*uHaze.w));
 c=mix(c,fc,f)+vC.rgb*vK.z*(1.-.6*f)*3.2;o=vec4(min(c*uK,vec3(60.)),1.);}`;
const Skyline = {
  mesh: null,
  yaw: 0,
  home: [0, 0],
  haze: [0, 0.001, 0.16, 0.14], // how much of it the water hides at the least, how fast that grows with every metre, the light on it, how soon it rises out of the haze at its foot
  // the skyline of a region goes up. yaw: which way its landmark lies; home: where on the ground it was made for
  raise(name, yaw = 0, home = [0, 0]) {
    this.mesh = (name && Assets.all[name]) || null;
    this.yaw = yaw;
    this.home = home;
  },
  leave() {
    this.mesh = null;
  },
  draw(VP, eye) {
    const m = this.mesh;
    if (!m || this.off) return;
    const p = R.P.far.use(), k = SKYLINE.lag;
    R.common(p, eye);
    p.set('uVP', VP)
      .set('uLo', m.lo)
      .set('uExt', m.ext)
      .set('uAt', eye[0] + (this.home[0] - eye[0]) * k, 0, eye[2] + (this.home[1] - eye[2]) * k, SKYLINE.deep)
      .set('uTurn', cos(this.yaw), sin(this.yaw), 1 / SKYLINE.wide, 0)
      .set('uAmbU', R.ambU)
      .set('uAmbD', R.ambD)
      .set('uHaze', this.haze)
      .set('uK', R.skyK);
    m.draw(m.vao);
  },
};
