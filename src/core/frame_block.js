// One shared lighting snapshot for reflection, the main scene and water.
// Consecutive vec3 fields in FrameLight use 16-byte strides. Write masks
// and counts through an integer view so all 32 bits survive the upload.
const FrameBlock = {
  data: new Float32Array(268),
  init() {
    this.words = new Uint32Array(this.data.buffer);
    this.buffers = [];
    // WebGL 2 guarantees at least 16 KiB per block. Retain the individual
    // uniforms for the reference path and incomplete implementations.
    this.enabled = !!gl.bindBufferBase && gl.getParameter(gl.MAX_UNIFORM_BLOCK_SIZE) >= this.data.byteLength;
    if (this.enabled) for (let i = 0; i < 3; i++) this.buffers.push(gl.createBuffer());
    return this.enabled ? 'FRAME_BLOCK=1 ' : '';
  },
  upload(r) {
    const n = min(8, r.lights.length), f = this.data, u = this.words, sea = r.sea;
    for (let i = 0; i < n; i++) {
      const l = r.lights[i], k = i * 4;
      f[k] = l.p[0]; f[k+1] = l.p[1]; f[k+2] = l.p[2]; f[k+3] = l.r;
      f[k+32] = l.c[0]; f[k+33] = l.c[1]; f[k+34] = l.c[2]; f[k+35] = l.v === undefined ? 1 : l.v;
    }
    if (!r._pl) {
      r._pl = f.subarray(0, 32);
      r._pc = f.subarray(32, 64);
    }
    if (!this.enabled) return;
    f.set(r.ballA, 64);
    u.set(ShadowGrid.rows, 128);
    f.set(r.MD, 160); f.set(sea.a.M, 176); f.set(sea.b.M, 192);
    f.set(r.L, 208); f.set(r.LC, 212);
    f.set(r.fogA, 216); f.set(r.fogB, 220);
    f.set(r.lev, 224); f.set(r.lev2, 228);
    f[232] = sin(r.sway[0]); f[233] = cos(r.sway[0]); f[234] = r.sway[1]; f[235] = r.canopy;
    f.set(r.ambU, 236); f.set(r.ambD, 240);
    f.set(r.vLo, 244); f.set(r.vSz, 248);
    f.set(r.vis2 ? r.vLo2 : r.vLo, 252); f.set(r.vis2 ? r.vSz2 : r.vSz, 256);
    f[260] = r.t; f[261] = r.fogD; u[262] = n; u[263] = r.ballN;
    f.set(ShadowGrid.page, 264);
    // Rotate small stores. Binding point 0 is the default for FrameLight.
    const b = this.buffers[r.frame % this.buffers.length];
    gl.bindBuffer(gl.UNIFORM_BUFFER, b);
    gl.bufferData(gl.UNIFORM_BUFFER, f, gl.STREAM_DRAW);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, b);
  },
};
