// ───────────────────────── many draws in one call ─────────────────────────
// On an iPhone every call crosses to another process, and a picture was a thousand of them: for each mesh its layout, its small numbers and the draw. So
//   Arena   baked meshes lie in common buffers, with one layout for all
//   Slots   where every prop stands is kept in one table on the card (a texture, four texels each), written when its tile comes. A draw only says which
//   Many    what follows with one program, the same textures and the same state is gathered, and goes out as one call. What differs from draw to draw (Program.PER) is read by
//           gl_DrawID from a small table that goes with it. Only corners read that; for a pixel nothing is dearer than it was
// Whatever changes the state in between sends out first what has been gathered (Many.guard, Program.set and use). A browser without WEBGL_multi_draw has none of this
class Room {
  // stretches of a length that is given once: the first that is long enough
  constructor(n) {
    this.n = n;
    this.free = [[0, n]];
  }
  take(k) {
    const i = this.free.findIndex(f => f[1] >= k);
    if (i < 0) return -1;
    const f = this.free[i], at = f[0];
    f[0] += k;
    if (!(f[1] -= k)) this.free.splice(i, 1);
    return at;
  }
  give(at, k) {
    const F = this.free;
    let i = 0;
    while (i < F.length && F[i][0] < at) i++;
    F.splice(i, 0, [at, k]);
    if (F[i + 1] && at + k === F[i + 1][0]) (F[i][1] += F[i + 1][1]), F.splice(i + 1, 1);
    if (i && F[i - 1][0] + F[i - 1][1] === at) (F[i - 1][1] += F[i][1]), F.splice(i, 1);
  }
  get empty() {
    return this.free.length === 1 && this.free[0][1] === this.n;
  }
}
const Arena = {
  V: 110e3, // corners and indices of one page
  I: 520e3,
  pages: [],
  // a place for the mesh d; null where there is none of this
  lay(d) {
    if (!Many.on || d.q) return null;
    const k2 = d.ix2 ? d.ix2.length : 0, k = d.ix.length + k2;
    let v = -1, i = -1, P = null;
    for (const p of this.pages) {
      if (p.st !== d.st || (v = p.v.take(d.n)) < 0) continue;
      if ((i = p.i.take(k)) >= 0) {
        P = p;
        break;
      }
      p.v.give(v, d.n);
    }
    if (!P) {
      P = this.page(d.st, max(this.V, d.n), max(this.I, k));
      v = P.v.take(d.n);
      i = P.i.take(k);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, P.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, v * d.st, new Uint8Array(d.ab, 0, d.n * d.st));
    const ix = new Uint32Array(k);
    for (let j = 0; j < d.ix.length; j++) ix[j] = d.ix[j] + v;
    for (let j = 0, o = d.ix.length; j < k2; j++) ix[o + j] = d.ix2[j] + v;
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, P.ib);
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, i * 4, ix);
    return { P, v, n: d.n, i, k, i2: i + d.ix.length };
  },
  page(st, V, I) {
    const P = { st, v: new Room(V), i: new Room(I), vb: gl.createBuffer(), ib: gl.createBuffer(), vao: null };
    gl.bindBuffer(gl.ARRAY_BUFFER, P.vb);
    gl.bufferData(gl.ARRAY_BUFFER, V * st, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, P.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I * 4, gl.STATIC_DRAW);
    P.vao = gl.createVertexArray();
    gl.bindVertexArray(P.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, P.vb);
    corners(st, st === 28);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, P.ib);
    gl.bindVertexArray(null);
    this.pages.push(P);
    return P;
  },
  drop(a) {
    const P = a.P;
    P.v.give(a.v, a.n);
    P.i.give(a.i, a.k);
    if (!P.v.empty) return;
    gl.deleteVertexArray(P.vao);
    gl.deleteBuffer(P.vb);
    gl.deleteBuffer(P.ib);
    this.pages.splice(this.pages.indexOf(P), 1);
  },
};
// the layout of a baked vertex (meshSteps in gl.js), from the buffer that is bound
function corners(st, skin, at = 0, step = st) {
  for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, false, step, at);
  gl.vertexAttribPointer(1, 2, gl.SHORT, true, step, at + 8);
  gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, step, at + 12);
  gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, step, at + 16);
  if (!skin) return;
  gl.enableVertexAttribArray(4);
  gl.enableVertexAttribArray(5);
  gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_BYTE, step, at + 20);
  gl.vertexAttribPointer(5, 4, gl.UNSIGNED_BYTE, true, step, at + 24);
}
const Slots = {
  W: 256, // so many props in a row of the table
  H: 128,
  room: null,
  tex: null,
  // data: sixteen numbers for each. Returns the first one's number
  lay(data) {
    if (!Many.on) return -1;
    if (!this.tex) {
      this.tex = texture({ w: this.W * 4, h: this.H, ifmt: gl.RGBA32F, filter: gl.NEAREST });
      this.room = new Room(this.W * this.H);
    }
    const at = this.room.take(data.length / 16);
    if (at < 0) throw new Error('more props than there are places (Slots.H)');
    this.put(at, data, data.length / 16);
    return at;
  },
  put(at, data, n, from = 0) {
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D, this.tex.t);
    while (n > 0) {
      const x = at % this.W, k = min(n, this.W - x);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, x * 4, floor(at / this.W), k * 4, 1, gl.RGBA, gl.FLOAT, data, from);
      at += k;
      n -= k;
      from += k * 16;
    }
  },
  free(at, n) {
    if (at >= 0) this.room.give(at, n);
  },
};
const Many = {
  on: false,
  MOST: 16, // draws in one call
  IDS: 96, // and props in all of them
  n: 0, // gathered so far
  ids: 0,
  p: null, // the program, and the layout they share
  vao: null,
  type: 0,
  why: null, // told of every sending (tests/budget.mjs --who)
  init() {
    this.on = !!caps.multi && !!caps.multi.multiDrawElementsInstancedWEBGL && !window.NO_MANY && !(window.Perf && Perf.off.many) && this.holds();
    this.n = 0;
    this.p = this.vao = null;
    Arena.pages.length = 0;
    Slots.tex = null;
    if (!this.on) return;
    this.data = new Float32Array((this.MOST * 4 + this.IDS / 4) * 4);
    this.bits = new Uint32Array(this.data.buffer);
    this.k = new Int32Array(this.MOST);
    this.at = new Int32Array(this.MOST);
    this.much = new Int32Array(this.MOST);
    this.buf = gl.createBuffer();
    this.full();
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 3, this.buf);
    this.guard();
  },
  // Does this card keep the promise? Two points in one call, each with a colour of its own from the table, and one with its second prop: looked at once, behind the loading page
  holds() {
    const make = (t, s) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        return o;
      },
      p = gl.createProgram(), t = gl.createTexture(), f = gl.createFramebuffer(), u = gl.createBuffer(), i = gl.createBuffer(), px = new Uint8Array(16);
    gl.attachShader(p, make(gl.VERTEX_SHADER, '#version 300 es\n#extension GL_ANGLE_multi_draw : require\nprecision highp float;layout(std140) uniform Many{vec4 mD[4];uvec4 mI[2];};flat out vec4 c;void main(){int k=int(mD[gl_DrawID*2+1].y)+gl_InstanceID;gl_Position=vec4(float(int(mI[k>>2][k&3]))*.5-.75,0,0,1);gl_PointSize=1.;c=mD[gl_DrawID*2];}'));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;flat in vec4 c;out vec4 o;void main(){o=c;}'));
    gl.linkProgram(p);
    let good = !!gl.getProgramParameter(p, gl.LINK_STATUS);
    if (good) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 4, 1);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, 4, 1);
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(2), gl.STATIC_DRAW);
      const D = new Float32Array(24), I = new Uint32Array(D.buffer);
      D.set([1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0]);
      I.set([3, 0, 2], 16);
      gl.bindBufferBase(gl.UNIFORM_BUFFER, 3, u);
      gl.bufferData(gl.UNIFORM_BUFFER, D, gl.STREAM_DRAW);
      gl.uniformBlockBinding(p, gl.getUniformBlockIndex(p, 'Many'), 3);
      gl.useProgram(p);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      caps.multi.multiDrawElementsInstancedWEBGL(gl.POINTS, new Int32Array([1, 1]), 0, gl.UNSIGNED_INT, new Int32Array([0, 4]), 0, new Int32Array([1, 2]), 0, 2);
      gl.readPixels(0, 0, 4, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      // the red one at 3; the green ones at 0 and 2
      good = px.join() === '0,255,0,255,0,0,0,0,0,255,0,255,255,0,0,255' && !gl.getError();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.useProgram(null);
    for (const [k, o] of [['Program', p], ['Texture', t], ['Framebuffer', f], ['Buffer', u], ['Buffer', i]]) gl['delete' + k](o);
    if (!good) console.warn('many draws in one call do not come out right here: they go out one by one');
    return good;
  },
  // as large as any program may ask for, for whoever draws without having gathered anything (Warm)
  full() {
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.buf);
    gl.bufferData(gl.UNIFORM_BUFFER, this.data, gl.STREAM_DRAW);
  },
  // Every call that changes what a draw looks like, or draws, waits for what has been gathered. And what is so already is not said again
  raw: {}, // the calls themselves, behind the guards
  // whoever wants to stand at the card's door (tests, the probe) puts his function in place of door(k)[k], and puts back what was there: in front of the guards he would switch them off
  door: k => (Many.on && k in Many.raw ? Many.raw : gl),
  guard() {
    const raw = (this.raw = {});
    const go = k => {
      if (!gl[k]) return;
      raw[k] = gl[k];
      const draws = /^(draw(?!Buffers)|clear|blit)/.test(k);
      gl[k] = (...a) => (this.n && this.go(), draws && this.settle(), raw[k].apply(gl, a));
    };
    for (const k of ['bindFramebuffer', 'blendFunc', 'blendFuncSeparate', 'blendEquation', 'blendEquationSeparate', 'bufferSubData', 'texSubImage2D', 'colorMask', 'depthFunc', 'frontFace', 'viewport', 'scissor', 'polygonOffset', 'clear', 'clearBufferfv',
      'invalidateFramebuffer', 'blitFramebuffer', 'drawBuffers', 'drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced', 'drawRangeElements', 'readPixels', 'finish', 'flush', 'fenceSync', 'bindBufferBase', 'bindBufferRange', 'useProgram']) go(k);
    // Switches are thrown when something is about to be drawn, and only those that are set otherwise by then: many a one is turned on and off again with nothing in between
    const KEYS = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.POLYGON_OFFSET_FILL], N = KEYS.length, want = new Int32Array(N + 2).fill(-1), is = want.slice();
    let any = false;
    for (const k of ['enable', 'disable', 'depthMask', 'cullFace']) raw[k] = gl[k];
    const turn = (v, on) => {
      const i = KEYS.indexOf(v);
      if (i < 0) return raw[on ? 'enable' : 'disable'].call(gl, v);
      want[i] = on;
      any = true;
    };
    gl.enable = v => turn(v, 1);
    gl.disable = v => turn(v, 0);
    gl.depthMask = v => ((want[N] = v ? 1 : 0), (any = true));
    gl.cullFace = v => ((want[N + 1] = v), (any = true));
    gl.isEnabled = v => (i => (want[i] >= 0 ? want[i] : is[i]) === 1)(KEYS.indexOf(v)); // (to ask the card would hold the page)
    this.settle = () => {
      if (!any) return;
      any = false;
      let sent = false;
      for (let i = 0; i < N + 2; i++) {
        const v = want[i];
        want[i] = -1;
        if (v < 0 || v === is[i]) continue;
        if (this.n && !sent) this.go();
        sent = true;
        is[i] = v;
        if (i < N) raw[v ? 'enable' : 'disable'].call(gl, KEYS[i]);
        else if (i === N) raw.depthMask.call(gl, !!v);
        else raw.cullFace.call(gl, v);
      }
    };
    // one buffer is bound as often as it is written: again and again the same
    raw.bindBuffer = gl.bindBuffer;
    const held = new Map(), lost = gl.deleteBuffer, base = gl.bindBufferBase;
    gl.bindBuffer = (t, b) => {
      if (t !== gl.ELEMENT_ARRAY_BUFFER) {
        if (held.get(t) === b) return;
        held.set(t, b);
      }
      raw.bindBuffer.call(gl, t, b);
    };
    gl.bindBufferBase = (t, i, b) => (held.set(t, b), base(t, i, b));
    gl.deleteBuffer = b => {
      for (const [t, x] of held) if (x === b) held.delete(t);
      lost.call(gl, b);
    };
    raw.bindVertexArray = gl.bindVertexArray;
    const gone = gl.deleteVertexArray;
    let cur = null;
    gl.bindVertexArray = v => {
      if (v === cur) return;
      if (this.n) this.go();
      cur = v;
      raw.bindVertexArray.call(gl, v);
    };
    gl.deleteVertexArray = v => {
      if (v && v === cur) gl.bindVertexArray(null);
      gone.call(gl, v);
    };
    if (caps.dbi) {
      const f = caps.dbi.colorMaskiOES;
      caps.dbi.colorMaskiOES = (...a) => (this.n && this.go(), f.apply(caps.dbi, a));
    }
    // somebody's own buffers under a program that expects a table: they are gathered as well
    for (const [k, props] of [['drawElements', 0], ['drawElementsInstanced', 1]]) {
      const f = gl[k];
      gl[k] = (m, n, t, at, much) => (Program.cur && Program.cur.rows ? this.add(cur, t, n, at, props ? much : 0) : f(m, n, t, at, much));
    }
    raw.activeTexture = gl.activeTexture;
    let unit = -1;
    gl.activeTexture = u => {
      if (u !== unit) raw.activeTexture.call(gl, (unit = u));
    };
  },
  // One draw: k indices of vao from byte `at` on, with the program in use. n: how many props (0: it is none), and which: numbers in the table of Slots, from `first` on or as listed
  add(vao, type, k, at, n = 0, list = null, first = 0) {
    const p = Program.cur, R = p.rows;
    if (p.props) p.set('uInst', Slots.tex);
    this.settle();
    let from = 0;
    do {
      if (this.n && (this.n === this.MOST || this.vao !== vao || this.type !== type || this.p !== p || (n && this.ids >= this.IDS))) this.go();
      const i = this.n, D = this.data, o = i * R * 4, m = n ? min(n - from, this.IDS - this.ids) : 0, A = p.per;
      this.p = p;
      this.vao = vao;
      this.type = type;
      for (let j = 0; j < 4; j++) D[o + j] = A[j];
      if (R === 4) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) D[o + 4 + r * 4 + c] = A[8 + c * 4 + r];
      else {
        D[o + 4] = A[4];
        D[o + 5] = n ? this.ids : A[5];
        D[o + 6] = A[6];
      }
      if (n) for (let j = 0, b = this.MOST * R * 4 + this.ids; j < m; j++) this.bits[b + j] = list ? list[from + j] : first + from + j;
      this.ids += m;
      from += m;
      this.k[i] = k;
      this.at[i] = at;
      this.much[i] = m || 1;
      this.n++;
    } while (from < n);
  },
  settle() {},
  go() {
    const n = this.n, p = this.p;
    if (!n) return;
    if (this.why) this.why(n);
    this.n = 0; // first, for all that is called here is guarded
    this.ids = 0;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.buf);
    gl.bufferData(gl.UNIFORM_BUFFER, this.data, gl.STREAM_DRAW, 0, this.MOST * p.rows * 4 + (p.props ? this.IDS : 0));
    Program.flush();
    if (p.props) caps.multi.multiDrawElementsInstancedWEBGL(gl.TRIANGLES, this.k, 0, this.type, this.at, 0, this.much, 0, n);
    else caps.multi.multiDrawElementsWEBGL(gl.TRIANGLES, this.k, 0, this.type, this.at, 0, n);
  },
  // the corner's half of a program, told where to find what differs from draw to draw. R: how many fours a draw has
  glsl(s, R, props) {
    const m = r => `mD[gl_DrawID*${R}+${r}]`;
    s = s
      .replace(/uniform mat4 uM;/, '')
      .replace(/uniform float uFar;/, '')
      .replace(/uniform int uRow;uniform int uOff;/, '')
      .replace('uniform vec3 uLo;uniform float uExt;', `\n#define uLo ${m(0)}.xyz\n#define uExt ${m(0)}.w\n`);
    const head = `layout(std140) uniform Many{vec4 mD[${this.MOST * R}];${props ? `uvec4 mI[${this.IDS / 4}];` : ''}};\n#define uFar ${m(1)}.x\n#define uRow int(${m(1)}.y)\n#define uOff int(${m(1)}.z)\n` + (R === 4 ? `#define uM transpose(mat4(${m(1)},${m(2)},${m(3)},vec4(0,0,0,1)))\n` : '');
    if (props)
      s = s
        .replace('in vec4 i_a;in vec4 i_b;in vec4 i_c;in vec4 i_d;', 'uniform sampler2D uInst;vec4 i_a,i_b,i_c,i_d;')
        .replace('void main(){', `void main(){{int k=int(${m(1)}.y)+gl_InstanceID,q=int(mI[k>>2][k&3]);ivec2 t=ivec2((q&255)*4,q>>8);i_a=texelFetch(uInst,t,0);i_b=texelFetch(uInst,t+ivec2(1,0),0);i_c=texelFetch(uInst,t+ivec2(2,0),0);i_d=texelFetch(uInst,t+ivec2(3,0),0);}`);
    return head + s;
  },
};
