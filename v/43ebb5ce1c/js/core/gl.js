// ───────────────────────── WebGL2 helpers ─────────────────────────
let gl = null;
const caps = {};
function initGL(canvas) {
  gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  if (!gl) return false;
  caps.float = !!gl.getExtension('EXT_color_buffer_float');
  caps.half = caps.float || !!gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  caps.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  caps.par = gl.getExtension('KHR_parallel_shader_compile');
  caps.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  return true;
}
// programs compile in parallel; status is only checked on first use
const GLSL_HEAD =
  '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;precision highp sampler3D;precision highp samplerCube;\n' +
  // smoothstep with reversed edges is undefined in the spec, so use our own everywhere
  'float smst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}vec2 smst(vec2 a,vec2 b,vec2 x){vec2 t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\n#define smoothstep smst\n';
class Program {
  constructor(name, vs, fs, defs = '') {
    this.name = name;
    const d = defs
      ? defs
          .split(' ')
          .map(x => '#define ' + x.replace('=', ' ') + '\n')
          .join('')
      : '';
    const mk = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, GLSL_HEAD + d + s);
      gl.compileShader(o);
      return o;
    };
    this.v = mk(gl.VERTEX_SHADER, vs);
    this.f = mk(gl.FRAGMENT_SHADER, fs);
    this.p = gl.createProgram();
    gl.attachShader(this.p, this.v);
    gl.attachShader(this.p, this.f);
    ['a_pos', 'a_nrm', 'a_col', 'a_mat', 'a_bi', 'a_bw', 'i_a', 'i_b', 'i_c', 'i_d'].forEach((n, i) => gl.bindAttribLocation(this.p, i, n));
    gl.linkProgram(this.p);
    this.u = null;
  }
  done() {
    return !caps.par || gl.getProgramParameter(this.p, caps.par.COMPLETION_STATUS_KHR);
  }
  check() {
    if (this.u) return this;
    if (!gl.getProgramParameter(this.p, gl.LINK_STATUS)) {
      const m = this.name + ': ' + (gl.getShaderInfoLog(this.v) || '') + (gl.getShaderInfoLog(this.f) || '') + (gl.getProgramInfoLog(this.p) || '');
      console.error(m);
      throw new Error(m);
    }
    this.u = {};
    const n = gl.getProgramParameter(this.p, gl.ACTIVE_UNIFORMS);
    let unit = 0;
    gl.useProgram(this.p);
    this.tex = {};
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(this.p, i),
        k = a.name.replace('[0]', ''),
        l = gl.getUniformLocation(this.p, a.name);
      this.u[k] = { l, t: a.type, n: a.size };
      if ([gl.SAMPLER_2D, gl.SAMPLER_2D_ARRAY, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_3D, gl.SAMPLER_CUBE].includes(a.type)) {
        gl.uniform1i(l, unit);
        this.tex[k] = unit++;
      }
    }
    return this;
  }
  use() {
    this.check();
    if (Program.cur !== this) {
      gl.useProgram(this.p);
      Program.cur = this;
    }
    return this;
  }
  set(k, v, y, z, w) {
    const u = this.u[k];
    if (!u) return this;
    switch (u.t) {
      case gl.FLOAT:
        v.length !== undefined ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v);
        break;
      case gl.FLOAT_VEC2:
        y !== undefined ? gl.uniform2f(u.l, v, y) : gl.uniform2fv(u.l, v);
        break;
      case gl.FLOAT_VEC3:
        y !== undefined ? gl.uniform3f(u.l, v, y, z) : gl.uniform3fv(u.l, v);
        break;
      case gl.FLOAT_VEC4:
        y !== undefined ? gl.uniform4f(u.l, v, y, z, w) : gl.uniform4fv(u.l, v);
        break;
      case gl.FLOAT_MAT4:
        gl.uniformMatrix4fv(u.l, false, v);
        break;
      case gl.INT:
      case gl.BOOL:
        gl.uniform1i(u.l, v);
        break;
      default:
        gl.activeTexture(gl.TEXTURE0 + this.tex[k]);
        gl.bindTexture(v.target, v.t);
    }
    return this;
  }
  all(o) {
    for (const k in o) this.set(k, o[k]);
    return this;
  }
}
Program.cur = null;
function texture(o) {
  // {w,h,d,target,ifmt,fmt,type,data,filter,wrap,mips,levels}
  const T = o.target || gl.TEXTURE_2D,
    t = gl.createTexture(),
    three = T === gl.TEXTURE_2D_ARRAY || T === gl.TEXTURE_3D;
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(T, t);
  const lv = o.mips ? floor(Math.log2(max(o.w, o.h))) + 1 : o.levels || 1;
  three ? gl.texStorage3D(T, lv, o.ifmt, o.w, o.h, o.d) : gl.texStorage2D(T, lv, o.ifmt, o.w, o.h);
  if (o.data) {
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    three ? gl.texSubImage3D(T, 0, 0, 0, 0, o.w, o.h, o.d, o.fmt, o.type, o.data) : gl.texSubImage2D(T, 0, 0, 0, o.w, o.h, o.fmt, o.type, o.data);
  }
  const f = o.filter || gl.LINEAR;
  gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, f);
  gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, o.mips || o.levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : f);
  const w = o.wrap || gl.CLAMP_TO_EDGE;
  gl.texParameteri(T, gl.TEXTURE_WRAP_S, w);
  gl.texParameteri(T, gl.TEXTURE_WRAP_T, w);
  if (three) gl.texParameteri(T, gl.TEXTURE_WRAP_R, w);
  if (o.shadow) {
    gl.texParameteri(T, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(T, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  }
  if (o.aniso && caps.aniso)
    gl.texParameterf(T, caps.aniso.TEXTURE_MAX_ANISOTROPY_EXT, min(o.aniso, gl.getParameter(caps.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  if (o.mips && o.data) gl.generateMipmap(T);
  return {
    t,
    target: T,
    w: o.w,
    h: o.h,
    free() {
      gl.deleteTexture(t);
    },
  };
}
const HDR = () => (caps.half ? { ifmt: gl.RGBA16F, fmt: gl.RGBA, type: gl.HALF_FLOAT } : { ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE });
class Target {
  // framebuffer with one colour texture and optional depth texture
  constructor(w, h, o = {}) {
    this.w = w = max(1, w | 0);
    this.h = h = max(1, h | 0);
    this.f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    if (o.color !== false) {
      this.c = texture({ w, h, ...(o.color || HDR()), filter: o.filter, wrap: o.wrap });
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.c.t, 0);
    } else {
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
    }
    if (o.depth === 'tex') {
      this.d = texture({ w, h, ifmt: gl.DEPTH_COMPONENT24, filter: gl.NEAREST });
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.d.t, 0);
    } else if (o.depth === 'shadow') {
      this.d = texture({ w, h, ifmt: gl.DEPTH_COMPONENT24, filter: gl.LINEAR, shadow: true });
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.d.t, 0);
    } else if (o.depth === 'rb') {
      this.r = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.r);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.r);
    }
    const s = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (s !== gl.FRAMEBUFFER_COMPLETE) console.warn('fbo', s, w, h);
  }
  bind(fresh) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.viewport(0, 0, this.w, this.h);
    if (fresh && this.c) gl.invalidateFramebuffer(gl.FRAMEBUFFER, (Target.CA = Target.CA || [gl.COLOR_ATTACHMENT0]));
    return this;
  } // fresh: tile GPUs need not load the old picture
  free() {
    this.c && this.c.free();
    this.d && this.d.free();
    this.r && gl.deleteRenderbuffer(this.r);
    gl.deleteFramebuffer(this.f);
  }
}
let _tri = null; // attribute-less fullscreen triangle
const FSV = 'out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0.,1.);}';
const fsTri = () => {
  if (!_tri) _tri = gl.createVertexArray();
  gl.bindVertexArray(_tri);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};
// ───────────────────────── mesh decoding (see baker/core.h writeMesh) ─────────────────────────
function decodeMesh(buf, m) {
  const n = m.v,
    src = new Uint8Array(buf.buffer || buf, (buf.byteOffset || 0) + m.off, m.len);
  let o = 0;
  const s16 = () => {
    const r = new Int32Array(n),
      a = o,
      b = o + n;
    let p = 0;
    for (let i = 0; i < n; i++) {
      const z = src[a + i] | (src[b + i] << 8);
      p += z & 1 ? -((z + 1) >> 1) : z >> 1;
      r[i] = p;
    }
    o += 2 * n;
    return r;
  };
  const s8 = () => {
    const r = new Uint8Array(n);
    let p = 0;
    for (let i = 0; i < n; i++) {
      p = (p + src[o + i]) & 255;
      r[i] = p;
    }
    o += n;
    return r;
  };
  const st = m.sk ? 28 : 20,
    ab = new ArrayBuffer(n * st),
    u16 = new Uint16Array(ab),
    i16 = new Int16Array(ab),
    u8 = new Uint8Array(ab),
    h = st >> 1,
    pq = 65535 / ((1 << m.pb) - 1),
    nq = 32767 / ((1 << (m.nb - 1)) - 1);
  for (let a = 0; a < 3; a++) {
    const v = s16();
    for (let i = 0; i < n; i++) u16[i * h + a] = v[i] * pq;
  }
  const L = s8(),
    S = s8();
  for (let i = 0; i < n; i++) u16[i * h + 3] = (L[i] << 8) | S[i];
  for (let a = 0; a < 2; a++) {
    const v = s16();
    for (let i = 0; i < n; i++) i16[i * h + 4 + a] = v[i] * nq;
  }
  for (let a = 0; a < 8; a++) {
    const v = s8();
    for (let i = 0; i < n; i++) u8[i * st + 12 + a] = v[i];
  }
  if (m.sk)
    for (let a = 0; a < 8; a++) {
      const v = s8();
      for (let i = 0; i < n; i++) u8[i * st + 20 + a] = v[i];
    }
  const k = m.i,
    big = n > 65535,
    ix = big ? new Uint32Array(k) : new Uint16Array(k);
  let hw = 0;
  for (let i = 0; i < k; i++) {
    const z = src[o + i] | (src[o + k + i] << 8) | (src[o + 2 * k + i] << 16),
      v = hw - z;
    if (z === 0) hw++;
    ix[i] = v;
  }
  o += 3 * k;
  let ix2 = null;
  const k2 = m.i2 || 0;
  if (k2) {
    ix2 = big ? new Uint32Array(k2) : new Uint16Array(k2);
    let p = 0;
    for (let i = 0; i < k2; i++) {
      const z = src[o + i] | (src[o + k2 + i] << 8) | (src[o + 2 * k2 + i] << 16);
      p += z & 1 ? -((z + 1) >> 1) : z >> 1;
      ix2[i] = p;
    }
  }
  return { ab, ix, ix2, st, big, n, k, k2, lo: m.lo, ext: m.ext, hi: m.hi, sk: m.sk };
}
class Mesh {
  constructor(d) {
    Object.assign(this, { k: d.k, n: d.n, lo: d.lo, hi: d.hi, ext: d.ext, sk: d.sk, st: d.st, itype: d.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT });
    this.vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, d.ab, gl.STATIC_DRAW);
    this.ib = gl.createBuffer();
    this.vao = this.mkvao(null, d.ix);
    this.k2 = d.k2;
    if (d.k2) {
      this.ib2 = gl.createBuffer();
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib2);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.ix2, gl.STATIC_DRAW);
      this.vao2 = this.mkvao(null, null, 1);
    }
  }
  mkvao(inst, ix, lod) {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    const st = this.st;
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, false, st, 0);
    gl.vertexAttribPointer(1, 2, gl.SHORT, true, st, 8);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, st, 12);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, st, 16);
    if (this.sk) {
      gl.enableVertexAttribArray(4);
      gl.enableVertexAttribArray(5);
      gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_BYTE, st, 20);
      gl.vertexAttribPointer(5, 4, gl.UNSIGNED_BYTE, true, st, 24);
    }
    if (inst) {
      gl.bindBuffer(gl.ARRAY_BUFFER, inst);
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(6 + i);
        gl.vertexAttribPointer(6 + i, 4, gl.FLOAT, false, 64, i * 16);
        gl.vertexAttribDivisor(6 + i, 1);
      }
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lod ? this.ib2 : this.ib);
    if (ix) gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return v;
  }
  // instances: Float32Array, 16 floats each: 3 rows of an affine matrix then 4 spare
  instanced(data) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return { vao: this.mkvao(b), vao2: this.k2 ? this.mkvao(b, null, 1) : null, n: data.length / 16, mesh: this, buf: b };
  }
  draw(vao, n, lod) {
    if (!this.k2) lod = 0;
    gl.bindVertexArray(vao || (lod ? this.vao2 : this.vao));
    Mesh.tris += ((lod ? this.k2 : this.k) / 3) * (n || 1);
    if (n !== undefined) gl.drawElementsInstanced(gl.TRIANGLES, lod ? this.k2 : this.k, this.itype, 0, n);
    else gl.drawElements(gl.TRIANGLES, lod ? this.k2 : this.k, this.itype, 0);
  }
}
Mesh.tris = 0;
