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
  caps.multi = gl.getExtension('WEBGL_multi_draw'); // many ranges of one mesh in one call
  if (caps.multi && !caps.multi.multiDrawElementsWEBGL) caps.multi = null;
  caps.dbi = gl.getExtension('OES_draw_buffers_indexed'); // a write mask for one colour output alone (R.addUp)
  if (caps.dbi && !caps.dbi.colorMaskiOES) caps.dbi = null;
  caps.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  caps.astc = gl.getExtension('WEBGL_compressed_texture_astc'); // pictures at a quarter of the memory (core/picture.js); askASTC says whether it keeps the promise
  for (const k of ['drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced']) {
    const f = gl[k];
    gl[k] = (a, b, c, d, e) => {
      Program.flush();
      f.call(gl, a, b, c, d, e);
    };
  }
  // A flat varying takes its value from the last corner of a triangle unless told otherwise. Metal knows only the first: there every single draw had its
  // indices turned round by a program of the driver's own. All three corners of ours agree, so the first will do
  const turn = gl.getExtension('WEBGL_provoking_vertex');
  if (turn && turn.provokingVertexWEBGL) turn.provokingVertexWEBGL(turn.FIRST_VERTEX_CONVENTION_WEBGL);
  Many.init();
  return true;
}
// programs compile in parallel; status is only checked on first use
const GLSL_HEAD =
  '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;precision highp sampler3D;precision highp samplerCube;\n' +
  // smoothstep with reversed edges is undefined in the spec, so use our own everywhere. Nearly every call has fixed edges: written as a product, 1/(b-a) is worked out when the shader is built and no pixel divides
  'float smst(float a,float b,float x){float t=clamp((x-a)*(1./(b-a)),0.,1.);return t*t*(3.-2.*t);}vec2 smst(vec2 a,vec2 b,vec2 x){vec2 t=clamp((x-a)*(1./(b-a)),0.,1.);return t*t*(3.-2.*t);}\n#define smoothstep smst\n';
class Program {
  constructor(name, vs, fs, defs = '') {
    this.name = name;
    // what differs from draw to draw is not a uniform here but a line in a table, so that many draws go out as one (core/many.js). Not for bodies and things in the main
    // view: each of them has colours and a picture of its own
    this.props = /\bINST=1/.test(defs);
    this.rows = !Many.on || typeof VS_MAIN === 'undefined' || vs !== VS_MAIN || !/\b(INST|TERRAIN|DEPTH|REFL)=1/.test(defs) ? 0 : /\b(TERRAIN|PLAIN)=1/.test(defs) ? 4 : 2;
    this.per = this.rows ? new Float32Array(24) : null;
    Program.by[name] = this;
    if (window.TWINS) this.made = [vs, fs, defs]; // tools/twins.mjs draws the same with other shaders
    const d = defs
      ? defs
          .split(' ')
          .map(x => '#define ' + x.replace('=', ' ') + '\n')
          .join('')
      : '';
    // Every small uniform of a program goes into one array of fours (Program.flush): a draw then tells the card all that has changed in one call, not in eight
    const pack = (this.pack = {}), size = { float: 1, int: 1, bool: 1, vec2: 2, vec3: 3, vec4: 4, mat4: 16 };
    let own = (vs + '\n' + fs).replaceAll('uniform vec3 uLo;uniform float uExt;', 'uniform vec4 uBox;');
    if (own.includes(Shared.glsl)) own = own.replaceAll(Shared.glsl, '').replace(Shared.own, '');
    if (this.rows) own = own.replace(/uniform vec4 uBox;|uniform mat4 uM;|uniform float uFar;|uniform int uRow;|uniform int uOff;/g, '');
    const names = [...own.matchAll(Program.SMALL)].filter((m, i, l) => m[2] !== 'uCut' && l.findIndex(q => q[2] === m[2]) === i).sort((a, b) => size[b[1]] - size[a[1]]);
    let rows = 0, defs_ = '';
    const room = []; // [row, floats still free in it]
    for (const [, t, k] of names) {
      const n = size[t];
      let r, c = 0;
      if (n > 4) (r = rows), (rows += 4);
      else {
        const q = room.find(q => q[1] >= n);
        if (q) (r = q[0]), (c = 4 - q[1]), (q[1] -= n);
        else room.push([(r = rows++), 4 - n]);
      }
      const at = `uPack[${r}].` + 'xyzw'.slice(c, c + n);
      defs_ += `#define ${k} ` + (n > 4 ? `mat4(uPack[${r}],uPack[${r + 1}],uPack[${r + 2}],uPack[${r + 3}])` : t === 'int' ? `int(${at})` : t === 'bool' ? `(${at}!=0.)` : `(${at})`) + '\n';
      pack[k] = [r * 4 + c, n];
    }
    const packed = rows ? `uniform vec4 uPack[${rows}];\n${defs_}` : '';
    const shares = (vs + fs).includes(Shared.glsl);
    const mk = (t, s) => {
      const o = gl.createShader(t);
      // where one half brings the shared block (GLSL_COMMON), nothing in it may be declared again, in either
      if (shares && (s.includes(Shared.glsl) || s.search(Shared.own) >= 0)) s = Shared.glsl + s.replace(Shared.glsl, '').replace(Shared.own, '');
      if (this.rows && t === gl.VERTEX_SHADER) s = Many.glsl(s, this.rows, this.props);
      s = s.replace('uniform vec3 uLo;uniform float uExt;', 'uniform vec4 uBox;\n#define uLo uBox.xyz\n#define uExt uBox.w\n'); // where a mesh lies and how large it is: told once for every draw, not twice (R.mesh)
      if (packed) s = packed + s.replace(Program.SMALL, (all, _, k) => (k in pack ? '' : all));
      gl.shaderSource(o, (this.rows && t === gl.VERTEX_SHADER ? GLSL_HEAD.replace('#version 300 es\n', '#version 300 es\n#extension GL_ANGLE_multi_draw : require\n') : GLSL_HEAD) + d + Part.glsl(s)); // whoever reads the scene's depth or the scene behind it reads the part of them that is drawn into (core/render.js, Part)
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
    this.fin = false;
  }
  // Safari stands still for the answer until the card's own process has worked off all that was sent, so nobody asks again once it was yes
  done() {
    return this.fin || (this.fin = !!this.u || !caps.par || !!gl.getProgramParameter(this.p, caps.par.COMPLETION_STATUS_KHR));
  }
  check() {
    if (this.u) return this;
    if (!gl.getProgramParameter(this.p, gl.LINK_STATUS)) {
      const m = this.name + ': ' + (gl.getShaderInfoLog(this.v) || '') + (gl.getShaderInfoLog(this.f) || '') + (gl.getProgramInfoLog(this.p) || '');
      console.error(m);
      throw new Error(m);
    }
    this.u = {};
    ['Shared', 'Layers', 'Part', 'Many'].forEach((k, i) => {
      const b = gl.getUniformBlockIndex(this.p, k);
      if (b < 64) gl.uniformBlockBinding(this.p, b, i); // a program without it answers with the largest number there is
    });
    const n = gl.getProgramParameter(this.p, gl.ACTIVE_UNIFORMS);
    // Keep the sea, shadows and material textures on the same units across
    // programs. Unit 15 is reserved for uploads. WebGL2 has at least 32
    // combined units, the rest here are per-program scratch bindings.
    let unit = 19;
    gl.useProgram(this.p);
    Program.cur = this;
    this.tex = {};
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(this.p, i),
        k = a.name.replace('[0]', ''),
        l = gl.getUniformLocation(this.p, a.name);
      if (!l) continue; // it lives in a block (core/shared.js)
      // Every field set() will ever write is here from the start, so that all uniforms of all programs have one shape, and `kind` says which
      // call uploads it without asking the context for its constants at every set.
      const t = a.type,
        kind = t === gl.FLOAT ? 1 : t === gl.FLOAT_VEC2 ? 2 : t === gl.FLOAT_VEC3 ? 3 : t === gl.FLOAT_VEC4 ? 4 : t === gl.FLOAT_MAT4 ? 5 : t === gl.INT || t === gl.BOOL ? 6 : t === gl.UNSIGNED_INT_VEC4 ? 7 : 0;
      if (k === 'uPack') {
        this.packAt = l;
        this.A = new Float32Array(a.size * 4);
        continue;
      }
      this.u[k] = { l, t, n: a.size, kind, slot: undefined, x: undefined, y: undefined, z: undefined, w: undefined, vec: false, count: 0, copy: null, at: -1 };
      if ([gl.SAMPLER_2D, gl.SAMPLER_2D_ARRAY, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_3D, gl.SAMPLER_CUBE, gl.INT_SAMPLER_2D].includes(a.type)) {
        const slot = Program.fixed[k] ?? unit++;
        gl.uniform1i(l, slot);
        this.u[k].slot = this.tex[k] = slot;
      }
    }
    // (a driver may cut the array short behind the last one that is really read)
    if (this.A) for (const k in this.pack) if (this.pack[k][0] < this.A.length) this.u[k] = { l: null, t: 0, n: this.pack[k][1], kind: 9, slot: undefined, x: undefined, y: undefined, z: undefined, w: undefined, vec: false, count: 0, copy: null, at: this.pack[k][0] };
    return this;
  }
  // a small uniform: into the array, and sent before the next draw if it is another number than before
  put(u, v, y, z, w) {
    const A = this.A, o = u.at, n = min(u.n, A.length - o);
    if (typeof v === 'number' || typeof v === 'boolean') {
      const a = fround(+v);
      if (A[o] !== a) (Many.n && Many.go(), (A[o] = a), (this.dirty = true));
      if (n > 1 && y !== undefined) {
        const b = fround(y);
        if (A[o + 1] !== b) (Many.n && Many.go(), (A[o + 1] = b), (this.dirty = true));
        if (n > 2 && z !== undefined) {
          const c = fround(z);
          if (A[o + 2] !== c) (Many.n && Many.go(), (A[o + 2] = c), (this.dirty = true));
          if (n > 3 && w !== undefined) {
            const d = fround(w);
            if (A[o + 3] !== d) (Many.n && Many.go(), (A[o + 3] = d), (this.dirty = true));
          }
        }
      }
    } else
      for (let i = 0; i < n; i++) {
        const a = fround(v[i]);
        if (A[o + i] !== a) (Many.n && Many.go(), (A[o + i] = a), (this.dirty = true));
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
    if (this.per) {
      const o = Program.PER[k];
      if (o !== undefined) {
        const A = this.per;
        if (typeof v === 'number') {
          A[o] = v;
          if (y !== undefined) (A[o + 1] = y), (A[o + 2] = z), (A[o + 3] = w);
        } else for (let i = 0; i < v.length; i++) A[o + i] = v[i];
        return this;
      }
    }
    const u = this.u[k];
    if (!u) return this;
    if (u.at >= 0) return this.put(u, v, y, z, w);
    if (u.slot !== undefined) {
      // All binds outside Program use the dedicated upload unit.
      if (Program.bound[u.slot] !== v.t) {
        if (Many.n) Many.go();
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
    if (Many.n) Many.go();
    switch (u.kind) {
      case 1:
        v.length !== undefined ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v);
        break;
      case 2:
        y !== undefined ? gl.uniform2f(u.l, v, y) : gl.uniform2fv(u.l, v);
        break;
      case 3:
        y !== undefined ? gl.uniform3f(u.l, v, y, z) : gl.uniform3fv(u.l, v);
        break;
      case 4:
        y !== undefined ? gl.uniform4f(u.l, v, y, z, w) : gl.uniform4fv(u.l, v);
        break;
      case 5:
        gl.uniformMatrix4fv(u.l, false, v);
        break;
      case 6:
        gl.uniform1i(u.l, v);
        break;
      case 7:
        gl.uniform4uiv(u.l, v);
        break;
    }
    return this;
  }
  all(o) {
    for (const k in o) this.set(k, o[k]);
    return this;
  }
}
Program.PER = { uBox: 0, uFar: 4, uRow: 5, uOff: 6, uM: 8 }; // what a draw may have of its own (core/many.js)
Program.by = {}; // name → the program, whoever keeps it (core/warm.js)
// float, vec2 … mat4 that stand alone (arrays and samplers stay what they are)
Program.SMALL = /uniform\s+(?:highp\s+|mediump\s+)?(float|int|bool|vec2|vec3|vec4|mat4)\s+(\w+)\s*;/g;
// what was set since the last draw goes to the card. Every draw call does this by itself (initGL)
Program.flush = () => {
  const p = Program.cur;
  if (p && p.dirty) {
    p.dirty = false;
    gl.uniform4fv(p.packAt, p.A);
  }
};
Program.cur = null;
Program.bound = [];
Program.fixed = Object.fromEntries(['uCau', 'uVis', 'uVis2', 'uShS', 'uShS2', 'uShD', 'uDet', 'uGlow',
  'uEnv', 'uBones', 'uStC', 'uStW', 'uRef', 'uZ', 'uRip', '', 'uInst', 'uPic', 'uSec'].map((name, i) => [name, i]));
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
    gl.texParameterf(T, caps.aniso.TEXTURE_MAX_ANISOTROPY_EXT, min(o.aniso, caps.anisoMost || (caps.anisoMost = gl.getParameter(caps.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))));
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
// Does the card really show what is pressed for it? Two layers of four blocks, each of one plain colour, put on it and read back. Asked once, behind the loading page
function askASTC() {
  const x = caps.astc;
  if (!x || caps.astcAsked) return !!x;
  caps.astcAsked = true;
  const all = new Uint8Array(128),
    hue = (i, k) => ((i * 37 + k * 71 + 20) % 200) + 25;
  for (let i = 0; i < 8; i++) {
    all.set([0xfc, 0xfd, 255, 255, 255, 255, 255, 255], i * 16);
    for (let k = 0; k < 4; k++) all[i * 16 + 8 + k * 2] = all[i * 16 + 9 + k * 2] = hue(i, k);
  }
  const t = gl.createTexture(),
    to = new Target(8, 8, { color: { ifmt: gl.RGBA8 }, filter: gl.NEAREST }),
    p = new Program('asked', FSV, 'precision highp sampler2DArray;in vec2 uv;out vec4 o;uniform sampler2DArray uA;void main(){o=textureLod(uA,vec3(uv,1.),0.);}'),
    got = new Uint8Array(256);
  let good = false;
  try {
    while (gl.getError());
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, x.COMPRESSED_RGBA_ASTC_4x4_KHR, 8, 8, 2);
    gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, 8, 8, 2, x.COMPRESSED_RGBA_ASTC_4x4_KHR, all);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    to.bind();
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    p.use().set('uA', { t, target: gl.TEXTURE_2D_ARRAY });
    fsTri();
    gl.readPixels(0, 0, 8, 8, gl.RGBA, gl.UNSIGNED_BYTE, got);
    good = !gl.getError();
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) if (abs(got[((i >> 1) * 4 + 1) * 32 + ((i & 1) * 4 + 1) * 4 + k] - hue(4 + i, k)) > 3) good = false;
  } catch (e) {}
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteTexture(t);
  Program.bound.fill(null);
  to.free();
  if (!good) caps.astc = null;
  return good;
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
      if (o.also) {
        // a second picture, written in the same pass. A driver that cannot mix the two formats gets the first one twice
        this.all = [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1];
        gl.drawBuffers(this.all);
        for (const ifmt of [o.also, (o.color || HDR()).ifmt]) {
          this.e && this.e.free();
          this.e = texture({ w, h, ifmt });
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.e.t, 0);
          if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) break;
        }
      }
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
    if (fresh && this.c) gl.invalidateFramebuffer(gl.FRAMEBUFFER, this.all || (Target.CA = Target.CA || [gl.COLOR_ATTACHMENT0]));
    return this;
  } // fresh: tile GPUs need not load the old picture
  free() {
    this.c && this.c.free();
    this.e && this.e.free();
    this.d && this.d.free();
    this.r && gl.deleteRenderbuffer(this.r);
    gl.deleteFramebuffer(this.f);
  }
}
let _tri = null; // attribute-less fullscreen triangle
const FSV = 'out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0.,1.);}';
const noVao = () => _tri || (_tri = gl.createVertexArray()); // for what makes its corners itself
const fsTri = () => {
  gl.bindVertexArray(noVao());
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
    k3 = m.i3 || 0,
    ix2 = k2 ? (big ? new Uint32Array(k2 + k3) : new Uint16Array(k2 + k3)) : null; // the coarse level, and behind it the middle one if there is one
  for (let a = 0, hw = 0; a < k; a += CH) {
    hw = unindex(src, o, k, a, min(k, a + CH), ix, hw);
    yield;
  }
  o += 3 * k;
  for (let a = 0, p = 0; a < k2; a += CH) {
    p = unindex2(src, o, k2, a, min(k2, a + CH), ix2, p);
    yield;
  }
  o += 3 * k2;
  if (k3)
    for (let a = 0, p = 0, L = ix2.subarray(k2); a < k3; a += CH) {
      p = unindex2(src, o, k3, a, min(k3, a + CH), L, p);
      yield;
    }
  o += 3 * k3;
  // where each vertex lies in the picture of its surface (core/picture.js), if it has one
  let uv = null;
  if (m.map) {
    uv = new Int16Array(n * 2);
    undelta16(src, o, n, uv, 0, 2, 1);
    undelta16(src, o + 2 * n, n, uv, 1, 2, 1);
  }
  return { ab, ix, ix2, st, big, n, k, k2, k3, lo: m.lo, ext: m.ext, hi: m.hi, sk: m.sk, cut, uv, far: m.far, sec: m.sec };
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
    few = d.n0 ? (24 * d.n) / d.n0 : 24, // the light body of a phone (sys/thin.js) has fewer vertices to a bone
    out = [];
  ballBounds(n, st, h, u16, u8, lo, hi, num);
  for (let b = 0; b < 256; b++) {
    if (num[b] < few) continue;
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
// one level of detail of a mesh measured in its own metres: [how long an edge of its triangles is on average, how much surface it has, how much of it shines]
function meshSize(d, ix, k) {
  if (!ix || !k || !d.ab) return [0, 0, 0];
  const u = new Uint16Array(d.ab, 0, (d.n * d.st) >> 1),
    m = new Uint8Array(d.ab), // the glow is the third byte of a_mat
    h = d.st >> 1,
    q = d.ext / 65535;
  let sum = 0,
    area = 0,
    glow = 0;
  for (let i = 0; i + 2 < k; i += 3) {
    const a = ix[i] * h,
      b = ix[i + 1] * h,
      c = ix[i + 2] * h,
      x = u[b] - u[a],
      y = u[b + 1] - u[a + 1],
      z = u[b + 2] - u[a + 2],
      X = u[c] - u[a],
      Y = u[c + 1] - u[a + 1],
      Z = u[c + 2] - u[a + 2];
    const e = X - x,
      f = Y - y,
      g = Z - z,
      r = y * Z - z * Y,
      s = z * X - x * Z,
      t = x * Y - y * X;
    sum += sqrt(x * x + y * y + z * z) + sqrt(X * X + Y * Y + Z * Z) + sqrt(e * e + f * f + g * g);
    const l = sqrt(r * r + s * s + t * t);
    area += l;
    glow += l * (m[ix[i] * d.st + 18] + m[ix[i + 1] * d.st + 18] + m[ix[i + 2] * d.st + 18]);
  }
  return [(sum / k) * q, area * 0.5 * q * q, ((glow / 765) * q * q) / 2];
}
// A layout of vertices that is made when it is first drawn with. A new piece of the world brings hundreds of groups of things, each layout is some thirty
// calls, and most of them are only ever drawn through the lists of Batches
class LateVao {
  constructor(mesh, buf, lod) {
    this.mesh = mesh;
    this.buf = buf;
    this.lod = lod;
    this.v = null;
  }
  get() {
    return this.v || (this.v = this.mesh.mkvao(this.buf, null, this.lod));
  }
  free() {
    if (this.v) gl.deleteVertexArray(this.v);
    this.v = null;
  }
}
LateVao.prototype.late = true;
// has it no corner that is flesh (the last byte of a_mat) or wet (LAYER_K)?
function plainStone(d) {
  if (!d.ab) return false;
  const u = new Uint16Array(d.ab, 0, (d.n * d.st) >> 1),
    h = d.st >> 1;
  for (let i = 0, a = 0; i < d.n; i++, a += h)
    if (u[a + 9] >> 8 || LAYER_K[((u[a + 3] >> 8) & 63) * 4]) return false;
  return true;
}
class Mesh {
  // common: it stays for as long as its pack does, and lies in the common buffers (core/many.js): scenery there alone, a body once more, for its shadow and the mirror
  constructor(d, common) {
    this.balls = d.sk ? boneBalls(d) : null;
    // A body may show its coarse level to the eye itself only where that level is the same body with fewer triangles: some were made
    // for shadows and mirrors alone and leave whole pieces out. e2: how long its edges are, 0 where it will not do (R.coarse).
    // far: its maker has looked at it and answers for it, though it has less surface: a net whose cords show the distance their outer side alone
    this.e2 = 0;
    this.lacks = 0; // 1 if the coarse level leaves out much of the surface or of what shines, and had better be seen only from afar (Batches.draw)
    if (d.k2) {
      const a = meshSize(d, d.ix, d.k),
        b = meshSize(d, d.ix2, d.k2);
      if (d.far || d.err || b[1] > a[1] * 0.95) this.e2 = b[0];
      if (!d.k3 && !d.far && (b[1] < a[1] * 0.92 || (a[2] > 1e-3 && b[2] < a[2] * 0.8))) this.lacks = 1;
    }
    Object.assign(this, { k: d.k, n: d.n, lo: d.lo, hi: d.hi, ext: d.ext, sk: d.sk, st: d.st, cut: d.cut, sec: d.sec, q: d.q, itype: d.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT });
    if (d.sk) PoseBounds.prepare(this, d);
    this.stone = !d.sk && plainStone(d); // R.drawGround gives it the shorter program
    this.live = new Set(); // instance lists made from this mesh
    this._no = ++Mesh.made;
    if (d.sk) this.cpu = d; // blows are worked out against the real triangles (core/wounds.js)
    this.pic = null; // the picture of its surface, set by Assets once that has arrived
    this.a = common && !d.uv ? Arena.lay(d) : common && d.sk ? Arena.lay({ ...d, uv: null }) : null;
    this.lone = !this.a || !!d.sk; // has buffers of its own
    if (this.lone) {
      this.vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
      gl.bufferData(gl.ARRAY_BUFFER, d.ab, gl.STATIC_DRAW);
      if (d.uv) {
        this.ub = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.ub);
        gl.bufferData(gl.ARRAY_BUFFER, d.uv, gl.STATIC_DRAW);
      }
      this.ib = gl.createBuffer();
      this.vao = this.mkvao(null, d.ix);
    } else {
      this.vb = this.a.P.vb;
      this.ib = this.ib2 = this.a.P.ib;
      this.itype = gl.UNSIGNED_INT;
      this.vao = this.vao2 = this.a.P.vao;
    }
    this.k2 = d.k2;
    this.k3 = d.k3 || 0;
    this.k4 = d.k4 || 0; // what is left of it far off
    this.k5 = d.k5 || 0; // …and when it is a dozen pixels tall
    this.err = d.err || null; // how far each of [the coarse, the middle, the far, the last one] strays from the mesh, in metres
    this.patch = d.patch || null; // ground in squares (gen/patches.js)
    if (this.lone && (d.k2 || d.k4)) {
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
    if (this.q) {
      gl.enableVertexAttribArray(14);
      gl.vertexAttribPointer(14, 4, gl.BYTE, true, st, 20);
    }
    if (this.ub) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ub);
      gl.enableVertexAttribArray(12);
      gl.vertexAttribPointer(12, 2, gl.SHORT, true, 4, 0);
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
      st = this.st * k,
      at = this.lone ? 0 : this.a.v * this.st;
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, false, st, at + 0);
    gl.vertexAttribPointer(1, 2, gl.SHORT, true, st, at + 8);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, st, at + 12);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, st, at + 16);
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
    const I = { vao: new LateVao(this, b, 0), vao2: this.k2 || this.k4 ? new LateVao(this, b, 1) : null, n: data.length / 16, mesh: this, buf: b };
    I.vao.of = I;
    if (I.vao2) I.vao2.of = I;
    I.slot = Slots.lay(data);
    Batches.add(I, data);
    I.free = () => {
      if (!this.live.delete(I)) return;
      Slots.free(I.slot, I.n);
      Batches.free(I);
      I.vao.free();
      if (I.vao2) I.vao2.free();
      gl.deleteBuffer(b);
    };
    this.live.add(I);
    return I;
  }
  // gives everything back to the graphics card, its instances included
  free() {
    for (const I of [...this.live]) I.free();
    if (this.lone) {
      for (const v of [this.vao, this.vao2]) gl.deleteVertexArray(v);
      for (const b of [this.vb, this.ib, this.ib2, this.ub]) if (b) gl.deleteBuffer(b);
    }
    if (this.a) Arena.drop(this.a);
    this.a = null;
    this.vao = this.vao2 = this.vb = this.ib = this.ib2 = this.ub = this.pic = null;
  }
  // the level there is for one that is asked for. 0 all of it, 1 the coarse one, 2 the middle one, 3 what is left of it far off, 4 farther still
  has(lod) {
    if (lod === 4 && !this.k5) lod = 3;
    if (lod === 3 && !this.k4) lod = 1;
    if (lod === 2 && !this.k3) lod = 1;
    return lod === 1 && !this.k2 ? 0 : lod;
  }
  // The coarse, the middle and the far one lie one behind the other in one buffer
  draw(vao, n, lod) {
    lod = lod ? this.has(lod) : 0; // whoever brings a vao has asked has() before choosing it
    const k = lod === 0 ? this.k : lod === 1 ? this.k2 : lod === 2 ? this.k3 : lod === 3 ? this.k4 : this.k5;
    Mesh.tris += (k / 3) * (n || 1);
    Mesh.calls++;
    if (Program.cur.rows) return this.gather(k, lod, n || 0, null, vao && vao.of ? vao.of.slot : 0);
    const a = this.lone ? null : this.a,
      at = (a ? (lod ? a.i2 : a.i) : 0) + this.from(lod);
    gl.bindVertexArray(vao ? (vao.late ? vao.get() : vao) : lod ? this.vao2 : this.vao);
    if (n !== undefined) gl.drawElementsInstanced(gl.TRIANGLES, k, this.itype, at * (this.itype === gl.UNSIGNED_INT ? 4 : 2), n);
    else gl.drawElements(gl.TRIANGLES, k, this.itype, at * (this.itype === gl.UNSIGNED_INT ? 4 : 2));
  }
  // where a version begins in the buffer of the coarse ones
  from(lod) {
    return lod > 1 ? this.k2 + (lod > 2 ? this.k3 : 0) + (lod > 3 ? this.k4 : 0) : 0;
  }
  // n props of it, by their numbers in the table (Slots), with a program that takes many draws at once
  list(ids, n, lod) {
    lod = lod ? this.has(lod) : 0;
    const k = lod === 0 ? this.k : lod === 1 ? this.k2 : lod === 2 ? this.k3 : lod === 3 ? this.k4 : this.k5;
    Mesh.tris += (k / 3) * n;
    Mesh.calls++;
    this.gather(k, lod, n, ids, 0);
  }
  gather(k, lod, n, ids, first) {
    const a = this.a, w = this.itype === gl.UNSIGNED_INT ? 4 : 2;
    if (a) Many.add(a.P.vao, gl.UNSIGNED_INT, k, ((lod ? a.i2 : a.i) + this.from(lod)) * 4, n, ids, first);
    else Many.add(lod ? this.vao2 : this.vao, this.itype, k, this.from(lod) * w, n, ids, first);
  }
  // Ground in squares: those in sight, each in the version its distance allows. near, far: from how many metres on the middle and the far one will do;
  // pl: the edges of the picture, E: the eye
  // b, side: the front of its becoming; 1 only the squares behind it, 2 only the others
  squares(pl, E, near, far, b = null, side = 0) {
    const P = this.patch, w = this.itype === gl.UNSIGNED_INT ? 4 : 2, C = Mesh.counts, O = Mesh.offsets;
    let n = 0, end = -1, tris = 0;
    for (let i = 0; i < P.length; i += 12) {
      const x = P[i], y = P[i + 1], z = P[i + 2], a = P[i + 3], b_ = P[i + 4], c = P[i + 5];
      let out = false;
      for (let j = 0; j < pl.length && !out; j++) {
        const p = pl[j];
        out = p[0] * x + p[1] * y + p[2] * z + p[3] + abs(p[0]) * a + abs(p[1]) * b_ + abs(p[2]) * c < 0;
      }
      if (!out && b && side) out = side === 1 ? !Front.home(b, x, y + b_, z, max(a, c) * 1.42) : Front.home(b, x, y + b_, z, max(a, c) * 1.42) || Front.silt(b, x, z, max(a, c) * 1.42);
      if (out || (Ridge.on && Ridge.hides(x, y, z, a, b_, c))) continue;
      const d = hyp(max(0, abs(x - E[0]) - a), max(0, abs(y - E[1]) - b_), max(0, abs(z - E[2]) - c)),
        l = d > far ? 4 : d > near ? 2 : 0,
        from = P[i + 6 + l], k = P[i + 7 + l];
      tris += k / 3;
      if (from === end && n) C[n - 1] += k;
      else if (n < C.length) {
        O[n] = from * w;
        C[n++] = k;
      }
      end = from + k;
    }
    if (!n) return;
    Mesh.tris += tris;
    Mesh.calls++;
    if (Program.cur.rows) {
      for (let i = 0; i < n; i++) Many.add(this.vao, this.itype, C[i], O[i]);
      return;
    }
    gl.bindVertexArray(this.vao);
    Program.flush();
    if (Many.on) Many.settle();
    if (caps.multi) caps.multi.multiDrawElementsWEBGL(gl.TRIANGLES, C, 0, this.itype, O, 0, n);
    else for (let i = 0; i < n; i++) gl.drawElements(gl.TRIANGLES, C[i], this.itype, O[i]);
  }
  // only the triangles from a up to b, of all of it or of the coarse level
  part(a, b, lod) {
    gl.bindVertexArray(lod ? this.vao2 : this.vao);
    Mesh.tris += b - a;
    Mesh.calls++;
    gl.drawElements(gl.TRIANGLES, (b - a) * 3, this.itype, (a * 3 + (this.lone ? 0 : lod ? this.a.i2 : this.a.i)) * (this.itype === gl.UNSIGNED_INT ? 4 : 2));
  }
}
Mesh.counts = new Int32Array(400);
Mesh.offsets = new Int32Array(400);
Mesh.tris = 0;
Mesh.calls = 0;
Mesh.made = 0;
