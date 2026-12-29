p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("""    const M = q.M,
      top = q.y + 0.35,
      m = this.fm""","""    const M = q.M,
      top = q.y + (q.up || 0.35),
      m = this.fm""")
rep("""const POOL_HOT = [2.2, 0.6, 0.1];
""","""const POOL_HOT = [2.2, 0.6, 0.1];
// What small things come to rest on. World.height is the ground that feet are reckoned on; the stones laid over it stand up to a hand higher, and a chip or an egg that lay on that
// ground would lie inside them, out of sight. So the floor round a fight is looked at from above now and then, as it is for a pool, and read back when the machine has it ready:
// nothing waits for it. Until then, and wherever nothing is known, it is World.height
const Lying = {
  N: 128,
  M: 6.4, // metres across
  q: null, // see Stains.floor
  h: null, // how high it lies, row by row
  x: 1e6,
  z: 0,
  ask: null, // where somebody would like to know it
  when: -9,
  init() {
    const N = this.N,
      t = { h: new Target(N, N, { color: false, depth: 'tex' }), M: this.M, up: 0.6, x: 0, z: 0, y: 0 };
    this.q = t;
    this.t = new Target(N, N, { color: { ifmt: gl.RGBA8 }, filter: gl.NEAREST });
    this.px = new Uint8Array(N * N * 4);
    this.h = new Float32Array(N * N);
    this.pb = gl.createBuffer();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.pb);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, this.px.byteLength, gl.STREAM_READ);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    this.sync = null;
    this.x = 1e6;
    R.P.lying = new Program('lying', FSV, `in vec2 uv;out vec4 o;uniform sampler2D uH;void main(){float d=texelFetch(uH,ivec2(gl_FragCoord.xy),0).r*255.;o=vec4(floor(d)/255.,fract(d),0.,1.);}`);
  },
  // something is about to fall here
  near(x, z) {
    if (max(abs(x - this.x), abs(z - this.z)) > 1.5 || G.time - this.when > 30) this.ask = [x, z];
  },
  at(x, z) {
    const g = World.height(x, z),
      N = this.N,
      i = floor(((x - this.x) / this.M + 0.5) * N),
      j = floor(((z - this.z) / this.M + 0.5) * N);
    if (i < 0 || j < 0 || i >= N || j >= N) return g;
    const h = this.h[j * N + i];
    return h > g - 0.05 && h < g + 0.45 ? h : g;
  },
  // once a picture
  look() {
    const { q, N } = this;
    if (!q) return;
    if (this.sync) {
      if (gl.clientWaitSync(this.sync, 0, 0) === gl.TIMEOUT_EXPIRED && ++this.late < 60) return;
      gl.deleteSync(this.sync);
      this.sync = null;
      if (this.late >= 60) return;
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.pb);
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, this.px);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      for (let i = 0, p = this.px, h = this.h; i < N * N; i++) h[i] = q.y + q.up - ((p[i * 4] + p[i * 4 + 1] / 255) / 255) * FLOOR_D;
      this.x = q.x;
      this.z = q.z;
      return;
    }
    if (!this.ask || G.time - this.when < 0.4) return;
    this.when = G.time;
    q.x = this.ask[0];
    q.z = this.ask[1];
    q.y = World.height(q.x, q.z);
    this.ask = null;
    this.late = 0;
    Stains.floor(q);
    this.t.bind();
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    R.P.lying.use().set('uH', q.h.d);
    fsTri();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.pb);
    gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    this.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  },
};
""")
rep("""    if (!this.on || !TEX.cau) return;
    // most of what can be seen lies ahead of the hero""","""    if (!this.on || !TEX.cau) return;
    Lying.look();
    // most of what can be seen lies ahead of the hero""")
rep("""    if (caps.half) {
      P.flow = new Program('flow', FSV, FS_FLOW);
      P.pour = new Program('pour', FSV, FS_POUR);
    }
    this.on = true;""","""    if (caps.half) {
      P.flow = new Program('flow', FSV, FS_FLOW);
      P.pour = new Program('pour', FSV, FS_POUR);
    }
    Lying.init();
    this.on = true;""")
rep("""  walls(p) {
    if (this.wp""","""  walls(p) {
    Lying.near(p[0], p[2]);
    if (this.wp""")
rep("      B.y[i] = top + r * 0.8 + 0.003; // (the stones stand a little proud of the ground that is reckoned with)","      B.y[i] = top + r * 0.75;")
rep("""      z = B.z[i],
      g = World.height(x, z),
      top = max(g, 0);
    if (B.y[i] > top + B.r[i] * 0.5) return;""","""      z = B.z[i],
      egg = B.f[i] & 4,
      g = egg ? Lying.at(x, z) : World.height(x, z),
      top = max(g, 0);
    if (B.y[i] > top + B.r[i] * (egg ? 0.8 : 0.5)) return;""")
rep("    if (B.f[i] & 4) {\n      // roe is soft","    if (egg) {\n      // roe is soft")
open(p,'w').write(s)
p='/home/user/wt/impact/src/core/debris.js'
s=open(p).read()
rep("""      const g = World.height(C.p[a], C.p[a + 2]);
      if (y < 0 && g < 0 && !(C.f[i] & 2)) {""","""      const g = Lying.at(C.p[a], C.p[a + 2]);
      if (y < 0 && g < 0 && !(C.f[i] & 2)) {""")
rep("""    n = Math.ceil(n * Spill.q);
    for (let i = 0; i < n; i++) {
      const s = rnd(1, 3.4),""","""    n = Math.ceil(n * Spill.q);
    Lying.near(p[0], p[2]);
    for (let i = 0; i < n; i++) {
      const s = rnd(1, 3.4),""")
open(p,'w').write(s)
