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
  Program.cur = null;
  Program.bound.length = 0;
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
    this.frameBlock = defs.includes('FRAME_BLOCK=1');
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
    // Keep the sea, shadows and material textures on the same units across
    // programs. Unit 15 is reserved for uploads. WebGL2 has at least 32
    // combined units, the rest here are per-program scratch bindings.
    let unit = 16;
    gl.useProgram(this.p);
    Program.cur = this;
    this.tex = {};
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(this.p, i),
        k = a.name.replace('[0]', ''),
        l = gl.getUniformLocation(this.p, a.name);
      if (l === null) continue; // block members have no individual location
      this.u[k] = { l, t: a.type, n: a.size };
      if ([gl.SAMPLER_2D, gl.SAMPLER_2D_ARRAY, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_3D, gl.SAMPLER_CUBE].includes(a.type)) {
        const slot = Program.fixed[k] ?? unit++;
        gl.uniform1i(l, slot);
        this.u[k].slot = this.tex[k] = slot;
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
    if (u.slot !== undefined) {
      // All binds outside Program use the dedicated upload unit.
      if (Program.bound[u.slot] !== v.t) {
        gl.activeTexture(gl.TEXTURE0 + u.slot);
        gl.bindTexture(v.target, v.t);
        Program.bound[u.slot] = v.t;
      }
      return this;
    }
    // A program keeps its uniforms across draws and switches. Remember
    // small values by content: the player, camera and lights mutate arrays
    // in place. Large per-frame arrays go straight to the driver.
    if (typeof v === 'number' || typeof v === 'boolean') {
      if (u.x === v && u.y === y && u.z === z && u.w === w && !u.vec) return this;
      u.x = v; u.y = y; u.z = z; u.w = w; u.vec = false;
    } else if (v.length <= 16) {
      const n = v.length, a = u.copy || (u.copy = new Float64Array(16));
      let i = 0;
      if (u.vec && u.count === n) {
        while (i < n && a[i] === v[i]) i++;
        if (i === n) return this;
      }
      for (; i < n; i++) a[i] = v[i];
      u.vec = true; u.count = n;
    } else {
      u.vec = true;
      u.count = -1;
    }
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
      case gl.UNSIGNED_INT_VEC4:
        gl.uniform4uiv(u.l, v);
        break;
      case gl.FLOAT_MAT4:
        gl.uniformMatrix4fv(u.l, false, v);
        break;
      case gl.INT:
      case gl.BOOL:
        gl.uniform1i(u.l, v);
        break;
    }
    return this;
  }
  all(o) {
    for (const k in o) this.set(k, o[k]);
    return this;
  }
}
Program.cur = null;
Program.bound = [];
Program.fixed = Object.fromEntries(['uCau', 'uVis', 'uVis2', 'uShS', 'uShS2', 'uShD', 'uDet', 'uGlow',
  'uEnv', 'uBones', 'uStC', 'uStW', 'uRef', 'uZ', 'uRip'].map((name, i) => [name, i]));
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
      for (let i = 0; i < Program.bound.length; i++) if (Program.bound[i] === t) Program.bound[i] = null;
      gl.deleteTexture(t);
    },
  };
}
// a picture painted on a canvas (or an image) as a texture with mipmaps. Colour is kept as it looks on screen; shaders square it
function canvasTexture(cv, o = {}) {
  const t = texture({ w: cv.width, h: cv.height, ifmt: gl.RGBA8, levels: floor(Math.log2(max(cv.width, cv.height))) + 1, aniso: 4, wrap: o.wrap });
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!o.flip);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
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
      this.d = texture({ w, h, ifmt: gl.DEPTH_COMPONENT16, filter: gl.LINEAR, shadow: true });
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
// Every stream is a run of small differences. The loops stand alone and stay small, which is what WebKit compiles well.
function undelta16(src, o, n, out, at, st, k) {
  // low bytes, then high bytes, zigzag; written every `st` places, scaled by k
  let p = 0;
  for (let i = 0; i < n; i++) {
    const z = src[o + i] | (src[o + n + i] << 8);
    p += z & 1 ? -((z + 1) >> 1) : z >> 1;
    out[at + i * st] = p * k;
  }
}
function undelta8(src, o, n, out, at, st) {
  let p = 0;
  for (let i = 0; i < n; i++) {
    p = (p + src[o + i]) & 255;
    out[at + i * st] = p;
  }
}
function unindex(src, o, k, a, b, ix, hw) {
  // indices a..b, counted back from the highest vertex seen so far
  for (let i = a; i < b; i++) {
    const z = src[o + i] | (src[o + k + i] << 8) | (src[o + 2 * k + i] << 16);
    ix[i] = hw - z;
    if (z === 0) hw++;
  }
  return hw;
}
function unindex2(src, o, k, a, b, ix, p) {
  for (let i = a; i < b; i++) {
    const z = src[o + i] | (src[o + k + i] << 8) | (src[o + 2 * k + i] << 16);
    p += z & 1 ? -((z + 1) >> 1) : z >> 1;
    ix[i] = p;
  }
  return p;
}
// one mesh in small steps, so a big one can be spread over several frames (Work.add)
function hasLayer(u8, o, st, l) {
  for (let i = o; i < u8.length; i += st) if ((u8[i] & 63) === l) return true;
  return false;
}
function* meshSteps(buf, m) {
  const n = m.v,
    src = new Uint8Array(buf.buffer || buf, (buf.byteOffset || 0) + m.off, m.len),
    st = m.sk ? 28 : 20,
    ab = new ArrayBuffer(n * st),
    u16 = new Uint16Array(ab),
    i16 = new Int16Array(ab),
    u8 = new Uint8Array(ab),
    h = st >> 1,
    pq = 65535 / ((1 << m.pb) - 1),
    nq = 32767 / ((1 << (m.nb - 1)) - 1),
    CH = 60000;
  let o = 0;
  for (let a = 0; a < 3; a++, o += 2 * n) {
    undelta16(src, o, n, u16, a, h, pq);
    yield;
  }
  // material layer goes in the high byte of the fourth word, its scale in the low byte
  undelta8(src, o, n, u8, 7, st);
  undelta8(src, o + n, n, u8, 6, st);
  const cut = u8.length > 0 && hasLayer(u8, 7, st, 22); // has a layer with holes in it (NET)
  o += 2 * n;
  for (let a = 0; a < 2; a++, o += 2 * n) {
    undelta16(src, o, n, i16, 4 + a, h, nq);
    yield;
  }
  for (let a = 0, e = m.sk ? 16 : 8; a < e; a++, o += n) {
    undelta8(src, o, n, u8, 12 + a, st);
    if (a & 1) yield;
  }
  const k = m.i,
    k2 = m.i2 || 0,
    big = n > 65535,
    ix = big ? new Uint32Array(k) : new Uint16Array(k),
    ix2 = k2 ? (big ? new Uint32Array(k2) : new Uint16Array(k2)) : null;
  for (let a = 0, hw = 0; a < k; a += CH) {
    hw = unindex(src, o, k, a, min(k, a + CH), ix, hw);
    yield;
  }
  o += 3 * k;
  for (let a = 0, p = 0; a < k2; a += CH) {
    p = unindex2(src, o, k2, a, min(k2, a + CH), ix2, p);
    yield;
  }
  return { ab, ix, ix2, st, big, n, k, k2, lo: m.lo, ext: m.ext, hi: m.hi, sk: m.sk, cut };
}
function decodeMesh(buf, m) {
  const g = meshSteps(buf, m);
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}
// rough bodies for a skinned mesh: one to three balls round the vertices each bone carries, in the pose it was made in.
// They ground a creature (contact shade) and stand in the lantern's way. Five numbers each: bone, centre, radius; biggest first
function boneBalls(d) {
  const n = d.n,
    h = d.st >> 1,
    st = d.st,
    u16 = new Uint16Array(d.ab),
    u8 = new Uint8Array(d.ab),
    q = d.ext / 65535,
    lo = new Float32Array(768).fill(1e9),
    hi = new Float32Array(768).fill(-1e9),
    num = new Int32Array(256),
    out = [];
  ballBounds(n, st, h, u16, u8, lo, hi, num);
  for (let b = 0; b < 256; b++) {
    if (num[b] < 24) continue;
    const c = [0, 1, 2].map(a => ((lo[b * 3 + a] + hi[b * 3 + a]) / 2) * q + d.lo[a]),
      e = [0, 1, 2].map(a => ((hi[b * 3 + a] - lo[b * 3 + a]) / 2) * q),
      a = e[0] > e[1] ? (e[0] > e[2] ? 0 : 2) : e[1] > e[2] ? 1 : 2,
      r = max(0.01, (e[(a + 1) % 3] + e[(a + 2) % 3]) * 0.44),
      k = clamp(round((e[a] / r) * 0.62), 1, 3);
    for (let i = 0; i < k; i++) {
      const p = c.slice();
      if (k > 1) p[a] += (e[a] - r) * ((i / (k - 1)) * 2 - 1);
      out.push([b, p[0], p[1], p[2], k > 1 ? r : min(r, e[a] * 0.95)]);
    }
  }
  return new Float32Array(out.filter(o => o[4] > 0.02).sort((x, y) => y[4] - x[4]).flat());
}
function ballBounds(n, st, h, u16, u8, lo, hi, num) {
  for (let i = 0; i < n; i++) {
    const o = i * st + 20;
    let k = 0;
    for (let j = 1; j < 4; j++) if (u8[o + 4 + j] > u8[o + 4 + k]) k = j;
    if (u8[o + 4 + k] < 110) continue;
    const b = u8[o + k];
    num[b]++;
    for (let a = 0; a < 3; a++) {
      const v = u16[i * h + a],
        z = b * 3 + a;
      if (v < lo[z]) lo[z] = v;
      if (v > hi[z]) hi[z] = v;
    }
  }
}
class Mesh {
  constructor(d) {
    this.balls = d.sk ? boneBalls(d) : null;
    Object.assign(this, { k: d.k, n: d.n, lo: d.lo, hi: d.hi, ext: d.ext, sk: d.sk, st: d.st, cut: d.cut, itype: d.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT });
    if (d.sk) PoseBounds.prepare(this, d);
    this.live = new Set(); // instance lists made from this mesh
    if (d.sk) this.cpu = d; // blows are worked out against the real triangles (core/wounds.js)
    this.vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, d.ab, gl.STATIC_DRAW);
    this.k2 = d.k2;
    this.vao = this.indices(0, d.ix);
    if (this.k2) this.vao2 = this.indices(1, d.ix2);
  }
  // Large skins have good index locality. WebGL 2 has no base-vertex
  // argument, so move the vertex attribute pointers instead. Keep exact
  // triangle order, including the provoking vertex and LOD boundaries.
  // 0xffff is reserved for fixed-index primitive restart.
  static narrow(ix) {
    const ranges = [];
    let first = 0, lo = Infinity, hi = -1;
    for (let i = 0; i < ix.length; i += 3) {
      const a = min(ix[i], ix[i+1], ix[i+2]), b = max(ix[i], ix[i+1], ix[i+2]);
      if (b - a >= 65535) return null;
      if (max(hi,b) - min(lo,a) >= 65535) {
        ranges.push({base:lo, first, count:i-first});
        if (ranges.length >= 4) return null; // bound extra submissions
        lo = a; hi = b; first = i;
      } else {
        lo = min(lo,a); hi = max(hi,b);
      }
    }
    ranges.push({base:lo, first, count:ix.length-first});
    const data = new Uint16Array(ix.length);
    for (const r of ranges)
      for (let i = r.first, end = i+r.count; i < end; i++) data[i] = ix[i] - r.base;
    return {ranges, data};
  }
  indices(lod, ix) {
    const compact = this.sk && ix instanceof Uint32Array && ix.length >= 32768 && Mesh.narrow(ix);
    if (compact) (this.parts || (this.parts = []))[lod] = compact.ranges;
    const ib = gl.createBuffer();
    if (lod) this.ib2 = ib;
    else this.ib = ib;
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, compact ? compact.data : ix, gl.STATIC_DRAW);
    return this.indexView(lod);
  }
  indexView(lod, wound = null, inst = null) {
    const ranges = this.parts?.[lod];
    const make = base => {
      const vao = this.mkvao(inst, null, lod, base);
      return wound ? wound.dress(vao, base) : vao;
    };
    return ranges ? ranges.map(r => make(r.base)) : make(0);
  }
  static freeView(v) {
    if (Array.isArray(v)) for (const a of v) gl.deleteVertexArray(a);
    else if (v) gl.deleteVertexArray(v);
  }
  mkvao(inst, ix, lod, base = 0) {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    const st = this.st, at = base * st;
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, false, st, at);
    gl.vertexAttribPointer(1, 2, gl.SHORT, true, st, at + 8);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, st, at + 12);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, st, at + 16);
    if (this.sk) {
      gl.enableVertexAttribArray(4);
      gl.enableVertexAttribArray(5);
      gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_BYTE, st, at + 20);
      gl.vertexAttribPointer(5, 4, gl.UNSIGNED_BYTE, true, st, at + 24);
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
  // the vertices as loose points, every k-th of them (for grains of silt)
  pointVao(inst, k) {
    const v = gl.createVertexArray(),
      st = this.st * k;
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, false, st, 0);
    gl.vertexAttribPointer(1, 2, gl.SHORT, true, st, 8);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, st, 12);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, st, 16);
    if (inst) {
      gl.bindBuffer(gl.ARRAY_BUFFER, inst);
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(6 + i);
        gl.vertexAttribPointer(6 + i, 4, gl.FLOAT, false, 64, i * 16);
        gl.vertexAttribDivisor(6 + i, 1);
      }
    }
    gl.bindVertexArray(null);
    return v;
  }
  // instances: Float32Array, 16 floats each: 3 rows of an affine matrix then 4 spare
  instanced(data) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const I = { vao: this.indexView(0, null, b), vao2: this.k2 ? this.indexView(1, null, b) : null, n: data.length / 16, mesh: this, buf: b };
    Batches.add(I, data);
    I.free = () => {
      if (!this.live.delete(I)) return;
      Batches.free(I);
      Mesh.freeView(I.vao);
      Mesh.freeView(I.vao2);
      gl.deleteBuffer(b);
    };
    this.live.add(I);
    return I;
  }
  // gives everything back to the graphics card, its instances included
  free() {
    for (const I of [...this.live]) I.free();
    for (const v of [this.vao, this.vao2]) Mesh.freeView(v);
    for (const b of [this.vb, this.ib, this.ib2]) gl.deleteBuffer(b);
    this.vao = this.vao2 = this.vb = this.ib = this.ib2 = null;
  }
  draw(vao, n, lod) {
    if (!this.k2) lod = 0;
    const view = vao || (lod ? this.vao2 : this.vao);
    Mesh.tris += ((lod ? this.k2 : this.k) / 3) * (n || 1);
    if (Array.isArray(view)) {
      const parts = this.parts[lod ? 1 : 0];
      Mesh.calls += parts.length;
      for (let i = 0; i < parts.length; i++) {
        const {count, first} = parts[i];
        gl.bindVertexArray(view[i]);
        if (n !== undefined) gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, first * 2, n);
        else gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, first * 2);
      }
      return;
    }
    gl.bindVertexArray(view);
    Mesh.calls++;
    if (n !== undefined) gl.drawElementsInstanced(gl.TRIANGLES, lod ? this.k2 : this.k, this.itype, 0, n);
    else gl.drawElements(gl.TRIANGLES, lod ? this.k2 : this.k, this.itype, 0);
  }
}
Mesh.tris = 0;
Mesh.calls = 0;
