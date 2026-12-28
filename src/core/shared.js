// ───────────────────────── what all programs of a picture share, sent once ─────────────────────────
// Eye, time, light, fog, lamps, shadow windows: some forty values that some thirty programs want. As uniforms every program is told every one of them, and
// on a phone each telling crosses to another process: that was half of all calls. Here they are one block of 1.6 KB, written once for an eye.
// GLSL_COMMON brings the block and a name for each value, so shaders read uEye, uPL[i] and the rest as before, and Program takes a second declaration of any
// of them out of the text. Everything lies in fours: that is the one layout no driver has to rearrange.
const Shared = {
  // [name, floats] together make one vec4; ['name[n]'] is an array of vec4, ['mat4 name'], ['uvec4 name[n]']
  ROWS: [
    [['uEye', 3], ['uT', 1]],
    [['uL', 3], ['uFogD', 1]],
    [['uLC', 3], ['uShK', 1]],
    [['uFogA', 3], ['uVisK', 1]],
    [['uFogB', 3], ['uWet', 1]],
    [['uAmbU', 3], ['uPN', 0]], // 0: a whole number, kept as a float
    [['uAmbD', 3], ['uBn', 0]],
    [['uVLo', 3], ['uNet', 1]], // uNet: how sharply the light of the sea is drawn on what it falls on
    [['uVSz', 3], ['uSeaY', 1]], // uSeaY: how high the sea hangs
    [['uVLo2', 3]],
    [['uVSz2', 3]],
    [['uGLo', 3]],
    [['uGSz', 3]],
    [['uPage', 3]],
    [['uRgC', 3]],
    [['uShT', 2]],
    [['uAmbS', 3], ['uSeaK', 1]], // uSeaK: how bright the hanging sea itself is (Key in air.js)
    'uLow', 'uLev', 'uLev2', 'uCur',
    'mat4 uMS', 'mat4 uMS2', 'mat4 uMD', 'mat4 uRefM',
    'uPL[8]', 'uPC[8]', 'uRing[4]', 'uBall[16]', 'uBallR[16]', 'uvec4 uCast[8]',
  ],
  at: {}, // name → where it begins, in floats
  len: {}, // …and how many it has
  glsl: '',
  floats: 0,
  own: null, // finds a declaration of one of the names in a shader's own text
  lay() {
    let o = 0, body = '', names = '';
    this.ROWS.forEach((r, i) => {
      if (Array.isArray(r)) {
        let k = 0;
        body += `vec4 sh${i};`;
        for (const [n, c] of r) {
          this.at[n] = o + k;
          this.len[n] = c || 1;
          names += `#define ${n} ${c ? `(sh${i}.${'xyzw'.slice(k, k + c)})` : `int(sh${i}.${'xyzw'[k]})`}\n`;
          k += c || 1;
        }
        o += 4;
        return;
      }
      const [, type = 'vec4', n, c] = /^(?:(\w+) )?(\w+)(?:\[(\d+)\])?$/.exec(r);
      body += `${type} ${n}${c ? `[${c}]` : ''};`;
      this.at[n] = o;
      this.len[n] = (type === 'mat4' ? 16 : 4) * (c || 1);
      o += this.len[n];
    });
    this.floats = o;
    this.glsl = `layout(std140) uniform Shared{${body}};\n${names}`;
    this.own = new RegExp(`uniform\\s+(?:highp\\s+)?(?:float|int|vec[234]|uvec4|mat4)\\s+(?:${Object.keys(this.at).join('|')})(?:\\[\\w+\\])?;`, 'g');
  },
  // ───── one buffer for each point of view that a picture knows: the eye, the eye in the water, and the still light in which the sea's shadow is drawn
  bufs: [],
  bound: -1,
  data: null,
  bits: null,
  init() {
    this.data = new Float32Array(this.floats);
    this.bits = new Uint32Array(this.data.buffer);
    this.bufs = Array.from({ length: 4 }, () => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.UNIFORM_BUFFER, b);
      gl.bufferData(gl.UNIFORM_BUFFER, this.floats * 4, gl.DYNAMIC_DRAW);
      return { b, was: new Uint32Array(this.floats).fill(0xffffffff) };
    });
    this.bound = -1;
    // the table of materials never changes: a block of its own
    const t = new Float32Array(48 * 8), l = (this.layers = gl.createBuffer());
    for (let i = 0; i < 48; i++) {
      t.set(LAYER_K.subarray(i * 4, i * 4 + 4), i * 4);
      t.set(LAYER_T.subarray(i * 3, i * 3 + 3), 192 + i * 4);
    }
    gl.bindBuffer(gl.UNIFORM_BUFFER, l);
    gl.bufferData(gl.UNIFORM_BUFFER, t, gl.STATIC_DRAW);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 1, l);
  },
  put(n, v, y, z) {
    const D = this.data, o = this.at[n];
    if (typeof v === 'number') {
      D[o] = v;
      if (y !== undefined) D[o + 1] = y;
      if (z !== undefined) D[o + 2] = z;
    } else for (let i = 0, k = min(v.length, this.len[n]); i < k; i++) D[o + i] = v[i];
    return this;
  },
  // what was put becomes what programs read. i: which point of view. Sent only if a number in it is another
  send(i) {
    const B = this.bufs[i], w = B.was, d = this.bits;
    let k = 0;
    const n = this.floats;
    while (k < n && w[k] === d[k]) k++;
    if (k < n) {
      w.set(d);
      gl.bindBuffer(gl.UNIFORM_BUFFER, B.b);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, this.data);
    }
    if (this.bound !== i) {
      this.bound = i;
      gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, B.b);
    }
  },
};
Shared.lay();
