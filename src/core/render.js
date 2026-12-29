// ───────────────────────── renderer ─────────────────────────
// tris: triangles the main view should keep to (R.spare). px: pixels of the picture, shS/shR: size of the sea-shadow map and half the width it covers in metres, sh: the moving things' map
const QUALITY = [
  { name: 'low', px: 0.5e6, sh: 1024, shS: 1024, shR: 30, vd: 5, steps: 9, rs: 0.28, hq: false, det: 256, rip: 128, balls: 4, wet: 1, taa: 0.88, up: [0.6, 1.24], tris: 80e3 },
  { name: 'medium', px: 0.85e6, sh: 1024, shS: 2048, shR: 36, vd: 4, steps: 14, rs: 0.32, hq: false, det: 384, rip: 256, balls: 10, wet: 2, taa: 0.88, up: [0.62, 1], tris: 145e3 },
  { name: 'high', px: 2.1e6, sh: 2048, shS: 4096, shR: 44, vd: 4, steps: 22, rs: 0.5, hq: true, det: 512, rip: 256, balls: 16, wet: 4, taa: 0.92 },
];
// For k bones that begin at o: into T from t on, what carries a point from where bone and all are now (B) to where they were (was), and what is now is remembered. A turn (a quaternion)
// and a shift, eight whole numbers of 16 bits, reckoned from the eye (E): in a picture nothing near it goes farther than four metres. One that has been drawn together into a point
// (pinchBone) carries it along with that point
const boneWays = (T, t, B, was, o, k, E) => {
  const X = E[0], Y = E[1], Z = E[2];
  for (const e = o + k * 12; o < e; o += 12, t += 8) {
    const a0 = B[o], a1 = B[o + 1], a2 = B[o + 2], b0 = B[o + 4], b1 = B[o + 5], b2 = B[o + 6], c0 = B[o + 8], c1 = B[o + 9], c2 = B[o + 10],
      x = X - B[o + 3], y = Y - B[o + 7], z = Z - B[o + 11], // from the bone to the eye, now
      A = b1 * c2 - b2 * c1, F = b2 * c0 - b0 * c2, G = b0 * c1 - b1 * c0, d = a0 * A + a1 * F + a2 * G;
    let qx = 0, qy = 0, qz = 0, qw = 1, sx = x, sy = y, sz = z;
    if (abs(d) > 1e-9) {
      const q = 1 / d,
        i0 = A * q, i1 = (a2 * c1 - a1 * c2) * q, i2 = (a1 * b2 - a2 * b1) * q, i3 = F * q, i4 = (a0 * c2 - a2 * c0) * q, i5 = (a2 * b0 - a0 * b2) * q, i6 = G * q, i7 = (a1 * c0 - a0 * c1) * q, i8 = (a0 * b1 - a1 * b0) * q,
        u0 = was[o], u1 = was[o + 1], u2 = was[o + 2], v0 = was[o + 4], v1 = was[o + 5], v2 = was[o + 6], w0 = was[o + 8], w1 = was[o + 9], w2 = was[o + 10],
        m0 = u0 * i0 + u1 * i3 + u2 * i6, m1 = u0 * i1 + u1 * i4 + u2 * i7, m2 = u0 * i2 + u1 * i5 + u2 * i8,
        n0 = v0 * i0 + v1 * i3 + v2 * i6, n1 = v0 * i1 + v1 * i4 + v2 * i7, n2 = v0 * i2 + v1 * i5 + v2 * i8,
        p0 = w0 * i0 + w1 * i3 + w2 * i6, p1 = w0 * i1 + w1 * i4 + w2 * i7, p2 = w0 * i2 + w1 * i5 + w2 * i8,
        tr = 1 + m0 + n1 + p2;
      // (half a turn between two pictures is no movement: it has been set somewhere else)
      if (tr > 0.05) {
        const s = 0.5 / sqrt(tr), l0 = (p1 - n2) * s, l1 = (m2 - p0) * s, l2 = (n0 - m1) * s, l3 = 0.25 / s, l = 1 / sqrt(l0 * l0 + l1 * l1 + l2 * l2 + l3 * l3);
        qx = l0 * l;
        qy = l1 * l;
        qz = l2 * l;
        qw = l3 * l;
        sx = m0 * x + m1 * y + m2 * z;
        sy = n0 * x + n1 * y + n2 * z;
        sz = p0 * x + p1 * y + p2 * z;
      }
    }
    T[t] = qx * 32767;
    T[t + 1] = qy * 32767;
    T[t + 2] = qz * 32767;
    T[t + 3] = qw * 32767;
    T[t + 4] = clamp((sx + was[o + 3] - X) * 8192, -32767, 32767);
    T[t + 5] = clamp((sy + was[o + 7] - Y) * 8192, -32767, 32767);
    T[t + 6] = clamp((sz + was[o + 11] - Z) * 8192, -32767, 32767);
    for (let r = 0; r < 12; r++) was[o + r] = B[o + r];
  }
};
const TRACKED = 8; // so many bodies have their bones followed one by one (R.track)
const MAXB = 200,
  MAXROW = 28,
  RING_HUE = [0.25, 0.95, 1];
// what the passes only read, and the edges of what each of them sees, written over from picture to picture (R.drawScene). The mirror has one more: the water
// every program's name in each pass (nothing is put together from letters while a picture is made)
const PASS = {};
for (const pre of ['', 'r', 'd']) {
  PASS[pre] = {};
  for (const k of ['skin', 'skinC', 'skinW', 'plain', 'plainC', 'plainW', 'cloth', 'clothA', 'inst', 'instC', 'instS', 'sway', 'swayC', 'terr', 'terrC', 'terrS']) PASS[pre][k] = pre + k;
}
const SKINS = { '': 'skin', C: 'skinC', W: 'skinW' },
  PLAINS = { '': 'plain', C: 'plainC', W: 'plainW' };
// ───── the part of the drawn pictures that holds this picture (R.scale). What the scene is drawn into (main, its depth, lit_, occ) is made once, at its largest;
// a smaller picture lies in the lower left corner of it, and nothing is made or freed when its size changes. Whoever reads one of them still asks with a place
// in the picture, 0 to 1: here every read of uZ (the scene's depth) and of uSc, uScn (the scene behind something clear) is rewritten, when its shader is built
// (Program), to ask that corner and to keep off the rest, which holds an older picture. A new sampler of main.d has to be called uZ: tools/tests/part.js names one that is not.
// The block: uPart = [the part of the width, of the height, the middle of its last point, both ways]; uPartN = [its points, one over them];
// uPartO: the same for occ; uPartS: for the scene behind, which is whole where the history stands in for it
const Part = {
  by: { uZ: 'uPart', uSc: 'uPartS', uScn: 'uPartS' },
  head: 'layout(std140) uniform Part{vec4 uPart;vec4 uPartN;vec4 uPartO;vec4 uPartS;};\n',
  read: /\b(texture|textureLod|texelFetch|textureSize)\(\s*(uZ|uScn?)\s*,/g,
  glsl(s) {
    const t = this.turn(s);
    return t !== s || s.includes('uPart') ? this.head + t : s;
  },
  turn(s) {
    const re = new RegExp(this.read.source, 'g');
    let out = '', at = 0, m;
    while ((m = re.exec(s))) {
      const [, f, n] = m, own = n === 'uZ';
      if ((f === 'texelFetch' || f === 'textureSize') && !own) continue;
      // the argument after the sampler: up to the comma or the bracket that ends it
      let e = re.lastIndex, d = 0;
      for (; e < s.length; e++) {
        const c = s[e];
        if (c === '(' || c === '[') d++;
        else if (c === ')' || c === ']') {
          if (!d) break;
          d--;
        } else if (c === ',' && !d) break;
      }
      const a = this.turn(s.slice(re.lastIndex, e)), k = this.by[n];
      out += s.slice(at, m.index);
      if (f === 'textureSize') (out += 'ivec2(uPartN.xy)'), (e = s.indexOf(')', e) + 1);
      else if (f === 'texelFetch') out += `texelFetch(${n},min(${a},ivec2(uPartN.xy)-1)`;
      else out += `${f}(${n},min((${a})*${k}.xy,${k}.zw)`;
      re.lastIndex = at = e;
    }
    return at ? out + s.slice(at) : s;
  },
};
const NIL4 = [0, 0, 0, 0],
  ONE4 = [1, 1, 1, 1],
  ONES = [1, 1, 1],
  PLANES = { '': [], d: [], r: [0, 1, 2, 3, 4, 5].map(() => [0, 1, 0, 0]) };
const R = {
  P: {},
  L: vnorm([0.3, 0.8, 0.52]),
  LC: [1.9, 3.5, 3.6],
  fogA: [0.0032, 0.012, 0.0165],
  fogB: [0.03, 0.108, 0.122],
  fogD: 0.0195,
  ambU: [0.115, 0.27, 0.285],
  ambD: [0.03, 0.052, 0.05],
  ambS: [0.05, 0.07, 0.11],
  seaK: 1,
  eyes: 1, // how far they have opened: whoever stands under a roof or deep between walls sees more in the dark (R.adapt)
  halo: new Float32Array(7 * 4), // light in the water behind the living: where, and how strong
  haloC: [0, 0, 0],
  haloN: 0,
  lev: [0, 0, 0, 0],
  lev2: [0, 0, 0, 0],
  exp: 1.0,
  sat: 1.06,
  dof: [5, 3, 0, 1],
  fade: [0, 0, 0, 0],
  hurt: 0,
  ab: 0.01,
  rad: [0.5, 0.5, 0],
  god: 1,
  skyK: 1,
  seaY: 44, // how high the sea hangs (G.tide, game/light.js)
  rings: new Float32Array(16),
  lights: [],
  statics: [],
  actors: [],
  cloths: [],
  transp: [],
  early: [], // called before the transparent layers: whoever draws into a picture of its own for one of them does it here
  living: [],
  bones: new Float32Array(MAXB * 3 * 4 * MAXROW),
  rowUsed: new Uint8Array(MAXROW).fill(1, 0, 1), // row 0 is always the hero's
  rowNew: new Uint16Array(MAXROW), // end of the dirty bone prefix in each row
  drops: [],
  t: 0,
  frame: 0,
  scaleMul: 1, // of the points of its level: what the drawn targets are made for (R.resize). Changing it makes them again
  scaleK: 1, // …and the part of those that is drawn into from the next picture on (R.scale). Changing it costs nothing
  outMul: 0, // the shown picture's pixels, as scaleMul is the drawn one's; 0: the same. The steps of the governor hold it, so that only what is drawn changes its size (lay)
  mip: 0,
  mipK: 1,
  UP: [2.3, 0.8, 0.5, -0.5],
  UQ: [0, 0, 2, 0.8], // how much more than the pixels around it the history may keep: [of their spread, flat, gone at 1/z pixels of movement]; w: how much of its past a body keeps
  water: [-60, -30, 60, 150],
  init(q) {
    this.q = q;
    this.Q = { ...QUALITY[q] };
    const hq = (this.probing ? 'PROBE=1 ' : '') + (this.Q.hq ? 'HQ=1 ' : '') + (this.Q.wet ? 'WETREF=' + this.Q.wet + ' GLOW=1 ' : '') + (this.Q.balls ? 'BALLS=' + this.Q.balls + ' ' : '');
    const P = this.P;
    texturePrograms(P);
    // programs with a C can throw pixels away (nets, dissolving bodies, ground that is becoming). The plain ones cannot, which lets phones skip everything hidden behind something else
    P.skin = new Program('skin', VS_MAIN, FS_MAIN, hq + 'SKIN=1 PIC=1');
    P.skinC = new Program('skinC', VS_MAIN, FS_MAIN, hq + 'SKIN=1 CUT=1 PIC=1');
    P.skinW = new Program('skinW', VS_MAIN, FS_MAIN, hq + 'SKIN=1 CUT=1 WND=1 PIC=1'); // a body with wounds on it (core/wounds.js)
    Gore.programs(P);
    P.inst = new Program('inst', VS_MAIN, FS_MAIN, hq + 'INST=1 RINGS=1');
    P.instC = new Program('instC', VS_MAIN, FS_MAIN, hq + 'INST=1 RINGS=1 CUT=1 BORN=1');
    P.sway = new Program('sway', VS_MAIN, FS_MAIN, hq + 'INST=1 SWAY=1');
    P.swayC = new Program('swayC', VS_MAIN, FS_MAIN, hq + 'INST=1 SWAY=1 CUT=1 BORN=1');
    P.plain = new Program('plain', VS_MAIN, FS_MAIN, hq + 'PLAIN=1 PIC=1');
    P.plainC = new Program('plainC', VS_MAIN, FS_MAIN, hq + 'PLAIN=1 CUT=1 BORN=1 PIC=1');
    P.terr = new Program('terrain', VS_MAIN, FS_MAIN, hq + 'TERRAIN=1');
    P.terrC = new Program('terrainC', VS_MAIN, FS_MAIN, hq + 'TERRAIN=1 CUT=1 BORN=1');
    // and those with an S are for stone, wood, metal and the moss on them (Mesh.stone), which is most of the picture. A shader that knows nothing of flesh and wet
    // skin needs half the registers, so that a phone can have twice as many pixels in hand
    P.instS = new Program('instS', VS_MAIN, FS_MAIN, hq + 'INST=1 RINGS=1 STONE=1');
    P.terrS = new Program('terrainS', VS_MAIN, FS_MAIN, hq + 'TERRAIN=1 STONE=1');
    P.grI = new Program('grainI', VS_GRAIN, FS_GRAIN, 'INST=1');
    P.grP = new Program('grainP', VS_GRAIN, FS_GRAIN, 'PLAIN=1');
    P.silt = new Program('silt', VS_SILT, FS_GRAIN);
    P.grT = new Program('grainT', VS_GRAIN, FS_GRAIN, 'TERRAIN=1');
    P.cloth = new Program('cloth', VS_CLOTH, FS_MAIN, hq + 'CLOTH=1 CUT=1');
    P.clothA = new Program('clothA', VS_CLOTH, FS_MAIN, hq + 'CLOTH=1 CUT=1 ART=1');
    P.rclothA = new Program('rclothA', VS_CLOTH, FS_MAIN, 'REFL=1 CLOTH=1 ART=1');
    P.rskin = new Program('rskin', VS_MAIN, FS_MAIN, 'REFL=1 SKIN=1');
    P.rinst = new Program('rinst', VS_MAIN, FS_MAIN, 'REFL=1 INST=1');
    P.rsway = new Program('rsway', VS_MAIN, FS_MAIN, 'REFL=1 INST=1 SWAY=1');
    P.rplain = new Program('rplain', VS_MAIN, FS_MAIN, 'REFL=1 PLAIN=1');
    P.rcloth = new Program('rcloth', VS_CLOTH, FS_MAIN, 'REFL=1 CLOTH=1');
    P.dskin = new Program('dskin', VS_MAIN, FS_DEPTH, 'DEPTH=1 SKIN=1');
    P.dinst = new Program('dinst', VS_MAIN, FS_DEPTH, 'DEPTH=1 INST=1');
    P.dplain = new Program('dplain', VS_MAIN, FS_DEPTH, 'DEPTH=1 PLAIN=1');
    P.dcloth = new Program('dcloth', VS_CLOTH, FS_DEPTH, 'DEPTH=1');
    P.spr = new Program('sprites', VS_SPR, FS_SPR);
    P.amb = new Program('ambient', VS_AMB, FS_SPR);
    P.ember = new Program('ember', VS_EMBER, FS_EMBER);
    P.fleck = new Program('flecks', VS_FLECK, FS_FLECK);
    P.trail = new Program('trail', VS_TRAIL, FS_TRAIL);
    P.fxm = new Program('fxm', VS_FXM, FS_FXM);
    P.veil = new Program(
      'veil',
      VS_CLOTH.replace('out vec2 vU;', 'out vec2 vU;out vec3 vNw;').replace('vN=vec3(0,0,1);', 'vN=n;'),
      FS_VEIL,
      'VEIL=1',
    );
    P.sky = new Program('sky', VS_SKY, FS_SKY);
    P.far = new Program('far', VS_FAR, FS_FAR);
    P.env = new Program('env', FSV, FS_ENV);
    P.water = new Program('water', VS_WATER, FS_WATER, hq + 'WATER=1');
    P.rip = new Program('ripple', FSV, FS_RIPPLE);
    P.vol = new Program('vol', FSV, FS_VOL, 'STEPS=' + this.Q.steps + (this.Q.hq ? ' GLOW=1' : ''));
    if (this.Q.hq) P.ao = new Program('ao', FSV, FS_AO);
    P.occ = new Program('contact', VS_OCC, FS_OCC);
    if (!this.Q.hq) P.occ3 = new Program('contact3', VS_OCC, FS_OCC, 'THIRD=1'); // the same as the third output of the pass that works out the light in the water (R.touch_)
    P.comp = new Program('comp', FSV, FS_COMP, this.Q.hq ? 'AO=1' : '');
    if (this.Q.taa) P.taa = new Program('taa', FSV, FS_TAA, this.Q.hq ? 'HQ=1' : '');
    if (this.Q.taa && caps.half) P.tsr = new Program('tsr', FSV, FS_TSR, this.Q.hq ? 'HQ=1' : '');
    P.vblur = new Program('vblur', FSV, FS_VBLUR);
    P.down = new Program('down', FSV, FS_DOWN);
    P.up = new Program('up', FSV, FS_UP);
    this.mips = !this.Q.hq; // how the glow is made (FS_GLOW)
    if (this.mips) P.glow = new Program('glow', FSV, FS_GLOW);
    if (this.mips) P.down2 = new Program('down2', FSV, FS_DOWN2);
    P.grade = new Program('grade', FSV, FS_GRADE, this.mips ? 'GLOWM=1' : '');
    P.fxaa = new Program('fxaa', FSV, FS_FXAA);
    Marks.init();
    if (this.Q.taa) P.keen = new Program('keen', FSV, FS_KEEN);
    if (this.Q.taa) P.last = new Program('last', FSV, FS_LAST, this.mips ? 'GLOWM=1' : ''); // grade and keen in one pass, onto the screen
    Shared.init();
    this.partF = new Float32Array(16).fill(1);
    this.partO = [1, 1, 1, 1]; // where the contact shade lies in the picture of its own (FS_COMP, uOk)
    this.partB = gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.partB);
    gl.bufferData(gl.UNIFORM_BUFFER, this.partF, gl.DYNAMIC_DRAW);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 2, this.partB);
    this.partK = -1;
    this.boneTex = texture({ w: MAXB * 3, h: MAXROW, ifmt: gl.RGBA32F, filter: gl.NEAREST });
    this.initSea();
    // the moving things' map, whole and as a half and a quarter of it: each picture takes the smallest that holds what moves (ShadowGrid)
    this.shDs = {};
    for (const side of [8, 16, 32]) this.shDs[side] = new Target((this.Q.sh * side) / 32, (this.Q.sh * side) / 32, { color: false, depth: 'shadow' });
    this.shD = this.shDs[32];
    this.vis = texture({ w: 1, h: 1, d: 1, target: gl.TEXTURE_3D, ifmt: gl.R8, fmt: gl.RED, type: gl.UNSIGNED_BYTE, data: new Uint8Array([255]) });
    this.vLo = [-50, 0, -50];
    this.vSz = [100, 40, 100];
    this.white = texture({ w: 1, h: 1, ifmt: gl.R8, fmt: gl.RED, type: gl.UNSIGNED_BYTE, data: new Uint8Array([255]) });
    this.hgt = texture({ w: 1, h: 1, ifmt: gl.R16F, fmt: gl.RED, type: gl.FLOAT, data: new Float32Array([-0.1]) });
    this.hr = [-50, -50, 100, 100];
    // the ripples keep a height and the height before it: two channels, half the bytes of four
    const f = { ifmt: caps.half ? gl.RG16F : gl.RGBA8 };
    this.ripA = new Target(this.Q.rip, this.Q.rip, { color: f });
    if (caps.half && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      this.ripA.free();
      f.ifmt = gl.RGBA16F;
      this.ripA = new Target(this.Q.rip, this.Q.rip, { color: f });
    }
    this.ripB = new Target(this.Q.rip, this.Q.rip, { color: f });
    this.pair = f.ifmt; // a format for two numbers that can be drawn to
    for (const t of [this.ripA, this.ripB]) {
      t.bind();
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    this.rr = [0, 0, 26, 0];
    this.emptyVao = gl.createVertexArray();
    const c = gl.createTexture();
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, c);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 7, caps.half ? gl.RGBA16F : gl.RGBA8, 64, 64);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.env = { t: c, target: gl.TEXTURE_CUBE_MAP };
    this.grey = texture({ w: 1, h: 1, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array([225, 0, 0, 128]) });
    this.black = texture({ w: 1, h: 1, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array([0, 0, 0, 255]) });
    this.noPic = texture({ w: 1, h: 1, d: 2, target: gl.TEXTURE_2D_ARRAY, ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array(8) });
  },
  // paint the textures the first time anything is drawn: by then every program has had time to compile
  warm() {
    if (!TEX.det) makeTextures(this.Q.det, this.P);
  },
  allPrograms() {
    return Object.values(this.P);
  },
  resize(cw, ch) {
    // cw,ch: canvas backing size
    // the picture that is shown may be larger than the one that is drawn: W,H is the shown one, gathered from several drawn ones (FS_TSR).
    // Q.up says how: [the part of the pixels that is drawn, how many times the pixels the shown one has]
    // Without the program that gathers a larger picture there is no part: the drawn picture is the shown one, and both are made again at the size R.scale asks for
    const u = this.P.tsr ? this.upK || this.Q.up : 0,
      s = min(1, sqrt((this.Q.px * this.scaleMul * (this.P.tsr ? 1 : this.scaleK) * (u ? u[0] : 1)) / (cw * ch))),
      w = max(64, round(cw * s)),
      h = max(64, round(ch * s));
    const S = this.P.tsr ? min(1, sqrt((this.Q.px * max(this.outMul || 0, this.scaleMul * (u ? u[1] : 1))) / (cw * ch))) : s,
      W = max(w, round(cw * S)),
      H = max(h, round(ch * S));
    // apart: the drawn picture has a target of its own (lit_) and is gathered into the shown one. Once it is so it stays so, for only then can its size change at no cost
    const apart = !!this.P.tsr && (W > w || H > h || this.scaleK < 1 || !!this.apart);
    if (this.main && this.dw === w && this.dh === h && this.comp.w === W && this.comp.h === H && this.cw === cw && this.ch === ch && apart === this.apart) return;
    this.cw = cw;
    this.ch = ch;
    this.dw = w;
    this.dh = h;
    // what the canvas needs to hold: the shown picture. Whoever owns the canvas makes it so (App.resize); a larger one is filled all the same
    this.ow = W;
    this.oh = H;
    this._rf = 0;
    const was = this.apart;
    this.apart = apart;
    this.up = apart ? max(1, (W * H) / (w * h)) : 0; // how many times the points of the drawn picture the shown one has (R.part_ keeps it); 0: they are one
    this.partK = -1;
    // only the drawn picture is another: what is shown, what has been added up and the glow stay as they are, and nobody sees that anything has changed
    const stay = was && apart && this.comp && this.comp.w === W && this.comp.h === H && this.shown === cw + 'x' + ch;
    this.shown = cw + 'x' + ch;
    // what does not gain from either size keeps the one it had when both pictures were one: where the coarse meshes come in, the light in the water
    const s0 = min(1, sqrt((this.Q.px * this.scaleMul) / (cw * ch))),
      w0 = max(64, round(cw * s0)),
      h0 = max(64, round(ch * s0));
    this.lodH = h0;
    if (stay) {
      for (const k of ['main', 'lit_', 'refl', 'occ']) this[k].free();
      this.main = new Target(w, h, { depth: 'tex' });
      this.lit_ = new Target(w, h);
      this.occ = new Target(w / 2, h / 2, { color: { ifmt: gl.R8 } });
      this.refl = new Target(w * this.Q.rs, h * this.Q.rs, { depth: 'rb' });
      return void this.part_();
    }
    this.vol && this.vol.o && this.vol.o.free();
    for (const k of ['main', 'comp', 'ldr', 'vol', 'vol2', 'refl', 'occ', 'hisA', 'hisB']) this[k] && this[k].free();
    this.lit_ && this.lit_ !== this.comp && this.lit_.free();
    (this.chain || []).forEach(t => t.free());
    this.main = new Target(w, h, { depth: 'tex' });
    // the glow's pictures are blurred ones whose alpha nobody reads: three small floats in 32 bits hold them in half the bytes, where the driver can draw
    // to such a picture. Its steps, 32 to 64 to a doubling of the light, are finer than the screen's. Not for a history, where small shares
    // are added up and would stall, and not for comp either: many faint sprites laid on it would each be rounded away (tried: the Parish's candle haze thinned)
    const lean = (a, b) => {
      if (caps.float) {
        const t = new Target(a, b, { color: { ifmt: gl.R11F_G11F_B10F } });
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) return t;
        t.free();
      }
      return new Target(a, b);
    };
    // comp is what the transparent layers are laid on and measure themselves by; lit_ is the drawn picture with its shade and light, the same one unless the shown picture is larger
    this.comp = new Target(W, H);
    this.lit_ = apart ? new Target(w, h) : this.comp;
    this.ldr = null; // only a picture that stands alone asks for it (R.render, 7)
    this.hisA = this.hisB = null;
    this.hisOk = 0;
    if (this.Q.taa) {
      this.hisA = new Target(W, H);
      this.hisB = new Target(W, H);
      this.dual = this.resolveTargets();
    }
    this.occ = new Target(w / 2, h / 2, { color: { ifmt: gl.R8 } });
    this.vol = new Target(w0 / this.Q.vd, h0 / this.Q.vd, { also: this.pair }); // the light in the water, and where it lies along the way
    // …and as a third output of that pass the shade bodies lay on the ground near them: one pass fewer than with a picture of its own (R.touch_). Not where
    // the shade of corners is worked out as well (P.ao), which wants more points than these
    if (this.P.occ3 && this.vol.all) {
      const o = texture({ w: this.vol.w, h: this.vol.h, ifmt: gl.R8 }), three = [...this.vol.all, gl.COLOR_ATTACHMENT2];
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.vol.f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT2, gl.TEXTURE_2D, o.t, 0);
      gl.drawBuffers(three);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) (this.vol.o = o), (this.vol.all = three);
      else {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT2, gl.TEXTURE_2D, null, 0);
        gl.drawBuffers(this.vol.all);
        o.free();
      }
    }
    this.vol2 = new Target(w0 / this.Q.vd, h0 / this.Q.vd);
    this.refl = new Target(w * this.Q.rs, h * this.Q.rs, { depth: 'rb' });
    this.chain = [];
    let a = W,
      b = H;
    if (this.mips) {
      // the glow for a phone: a quarter of the picture with its mips, and what is gathered from them
      const w4 = max(16, W >> 2), h4 = max(16, H >> 2);
      for (const ifmt of caps.float ? [gl.R11F_G11F_B10F, HDR().ifmt] : [HDR().ifmt]) {
        while (gl.getError());
        const t = new Target(w4, h4, { color: { ifmt, levels: 5 } });
        gl.activeTexture(gl.TEXTURE15);
        gl.bindTexture(gl.TEXTURE_2D, t.c.t);
        gl.generateMipmap(gl.TEXTURE_2D);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE && !gl.getError()) {
          this.chain.push(t, new Target(w4, h4, { color: { ifmt } }));
          // a second quarter with its mips: this picture's is written while the wide glow is gathered from the last one's, in one pass with two outputs (FS_DOWN2)
          const b = new Target(w4, h4, { color: { ifmt, levels: 5 } }), two = [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1];
          this.glow2 = true;
          for (const q of [t, b]) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, q.f);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.chain[1].c.t, 0);
            gl.drawBuffers(two);
            if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) this.glow2 = false;
          }
          if (this.glow2) (t.all = b.all = two), this.chain.push(b);
          else {
            gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, null, 0);
            gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
            b.free();
          }
          break;
        }
        t.free();
      }
    } else for (let i = 0; i < 6; i++) {
      a = max(2, a >> 1);
      b = max(2, b >> 1);
      this.chain.push(lean(a, b));
    }
    this.part_();
  },
  // ───── The share k of the points of the drawn picture, 0.25 to 1 of what its targets were made for (its sides shrink by the root of k), from the next picture on.
  // Nothing is made, freed or asked: the targets keep their size and the picture is drawn into a corner of them (Part). What is shown, the history, the glow, the
  // light in the water and where the coarse meshes come in stay as they are; the history takes a smaller picture after a larger one as it takes any other (FS_TSR
  // weighs every drawn point by how near it lies). R.scaleK is the value that holds. The governor's (sys/governor.js); Perf.off.scale keeps the whole picture.
  scale(k) {
    k = clamp(+k || 1, 0.25, 1);
    if (k === this.scaleK) return;
    this.scaleK = k;
    if (!this.main) return;
    // the one time that costs: a level whose drawn picture was the shown one (High) gets a target for it. Without FS_TSR the picture itself is made again
    if (!this.P.tsr) typeof App !== 'undefined' && App.resize(true);
    else if (!this.apart) this.resize(this.cw, this.ch);
  },
  // The shade bodies lay on the ground near them, as boxes into the third output of the pass that has just worked out the light in the water (FS_VOL left it white).
  // What these boxes give to the first two outputs is nothing, and the blend, what stands less its share of what comes, leaves those as they are: no mask is needed
  touch_(c) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.FRONT);
    this.P.occ3.use().set('uVP', c.VP).set('uB', this.touch).set('uZ', this.main.d).set('uIVP', c.I).set('uRes', this.vol.w, this.vol.h);
    gl.bindVertexArray(this.emptyVao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, this.touchN);
    gl.cullFace(gl.BACK);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
  },
  // the part that holds from here on, and what its readers need to know of it (Part)
  part_() {
    const k = this.apart && !Perf.off.scale ? this.scaleK : 1, q = sqrt(k), W = this.dw, H = this.dh, o = this.occ,
      w = k < 1 ? clamp(round(W * q), min(64, W), W) : W,
      h = k < 1 ? clamp(round(H * q), min(64, H), H) : H,
      whole = this.hisA && !this.noTaa && !this.dual;
    this.partK = k + (whole ? 2 : 0);
    this.main.w = w;
    this.main.h = h;
    if (this.apart) (this.lit_.w = w), (this.lit_.h = h), (this.up = max(1, (this.comp.w * this.comp.h) / (w * h)));
    const ow = (o.W = o.W || o.w), oh = (o.H = o.H || o.h), F = this.partF;
    o.w = max(1, min(ow, w >> 1));
    o.h = max(1, min(oh, h >> 1));
    F[0] = w / W;
    F[1] = h / H;
    F[2] = (w - 0.5) / W;
    F[3] = (h - 0.5) / H;
    F[4] = w;
    F[5] = h;
    F[6] = 1 / w;
    F[7] = 1 / h;
    F[8] = o.w / ow;
    F[9] = o.h / oh;
    F[10] = (o.w - 0.5) / ow;
    F[11] = (o.h - 0.5) / oh;
    for (let i = 0; i < 4; i++) (F[12 + i] = whole ? 1 : F[i]), (this.partO[i] = F[8 + i]);
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.partB);
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, F);
  },
  // Once the composite has consumed main.c, the original scene colour is
  // dead. Write the resolved image there AND into the next history in one
  // pass. Then mask off history before adding the transparent effects.
  // The scene depth texture stays on the original FBO for sampling.
  resolveTargets() {
    const both = this.both = [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1];
    this.onlyColor = [gl.COLOR_ATTACHMENT0];
    for (const t of [this.hisA, this.hisB]) {
      t.bind();
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, (this.apart ? this.comp : this.main).c.t, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, t.c.t, 0);
      gl.drawBuffers(both);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        // Keep the single-output path available for limited drivers.
        for (const target of [this.hisA, this.hisB]) {
          target.bind();
          gl.drawBuffers(this.onlyColor);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, null, 0);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.c.t, 0);
        }
        return false;
      }
    }
    return true;
  },
  setCamera(pos, look, up, fov, aspect) {
    const c = (this.cam = this.cam || {});
    c.pos = pos;
    c.look = look;
    c.fov = fov;
    c.near = 0.12;
    c.far = 260;
    c.P = m4persp(fov, aspect, c.near, c.far);
    c.V = m4look(pos, look, up);
    c.VP = m4mul(c.P, c.V);
    c.I = m4inv(c.VP);
    c.fwd = vnorm(vsub(look, pos));
    c.right = vnorm(vcross(c.fwd, up));
    c.up = vcross(c.right, c.fwd);
    return c;
  },
  updateEnv() {
    this.warm();
    const F = [
      [0, 0, -1, 0, -1, 0, 1, 0, 0],
      [0, 0, 1, 0, -1, 0, -1, 0, 0],
      [1, 0, 0, 0, 0, 1, 0, 1, 0],
      [1, 0, 0, 0, 0, -1, 0, -1, 0],
      [1, 0, 0, 0, -1, 0, 0, 0, 1],
      [-1, 0, 0, 0, -1, 0, 0, 0, -1],
    ];
    const f = (this.envF = this.envF || gl.createFramebuffer());
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    const p = this.P.env.use();
    this.common(p, [0, 1.5, 0]);
    const l = p.u.uF.l;
    for (let i = 0; i < 6; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, this.env.t, 0);
      gl.viewport(0, 0, 64, 64);
      gl.uniformMatrix3fv(l, false, F[i]);
      fsTri();
    }
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.env.t);
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
  },
  // ───── what all programs of a picture share (core/shared.js), as it is now, for whoever looks from here
  // still: the light in which the sea's shadow is drawn, where nothing sways
  share(eye, still) {
    const S = Shared,
      i = still ? 2 : this.cam && eye === this.cam.pos ? 0 : eye === this.eyeR ? 1 : 3;
    if (this.steady && S.bound === i && S.step === this.steady) return;
    S.put('uEye', eye)
      .put('uT', still ? 0 : this.t)
      .put('uL', this.L)
      .put('uLC', this.LC)
      .put('uFogA', this.fogA)
      .put('uFogB', this.fogB)
      .put('uLow', this.low)
      .put('uFogD', this.fogD)
      .put('uSeaY', this.seaY)
      .put('uLev', this.lev)
      .put('uLev2', this.lev2);
    S.data[S.at.uCur] = sin(this.sway[0]);
    S.data[S.at.uCur + 1] = cos(this.sway[0]);
    S.data[S.at.uCur + 2] = this.sway[1];
    S.data[S.at.uCur + 3] = this.canopy;
    if (!still && this.MD) this.shareLight(S);
    S.step = this.steady;
    S.send(i);
  },
  shareLight(S) {
    const n = min(8, this.lights.length),
      a = S.at.uPL,
      b = S.at.uPC,
      D = S.data,
      sea = this.sea;
    for (let i = 0, j = 0; i < 8; i++, j += 4) {
      const l = i < n ? this.lights[i] : null;
      D[a + j] = l ? l.p[0] : 0;
      D[a + j + 1] = l ? l.p[1] : 0;
      D[a + j + 2] = l ? l.p[2] : 0;
      D[a + j + 3] = l ? l.r : 0;
      D[b + j] = l ? l.c[0] : 0;
      D[b + j + 1] = l ? l.c[1] : 0;
      D[b + j + 2] = l ? l.c[2] : 0;
      D[b + j + 3] = l ? (l.v === undefined ? 1 : l.v) : 0;
    }
    S.put('uPN', n)
      .put('uAmbU', this.ambU)
      .put('uAmbD', this.ambD)
      .put('uAmbS', this.ambS)
      .put('uSeaK', this.seaK)
      .put('uMD', this.MD)
      .put('uPage', ShadowGrid.page)
      .put('uShT', 1 / this.Q.shS, 1 / this.Q.sh)
      .put('uRing', this.rings)
      .put('uRgC', this.ringC || RING_HUE)
      .put('uWet', this.wet)
      .put('uMS', sea.a.M)
      .put('uMS2', sea.b.M)
      .put('uShK', sea.k)
      .put('uVLo', this.vLo)
      .put('uNet', this.nets === undefined ? 1 : this.nets)
      .put('uVSz', this.vSz)
      .put('uVLo2', this.vis2 ? this.vLo2 : this.vLo)
      .put('uVSz2', this.vis2 ? this.vSz2 : this.vSz)
      .put('uVisK', this.visK || 0);
    S.bits.set(ShadowGrid.rows, S.at.uCast);
    if (this.ballA) S.put('uBall', this.ballA).put('uBallR', this.ballR).put('uBn', this.ballN);
    if (this.refM) S.put('uRefM', this.refM);
    if (this.glowT) S.put('uGLo', this.glowLo).put('uGSz', this.GW, this.GH, this.GW);
  },
  common(p, eye) {
    this.share(eye);
    p.set('uCau', TEX.cau);
  },
  lit(p, eye) {
    this.common(p, eye);
    const S = this.sea;
    p.set('uEnv', this.env)
      .set('uShD', this.shD.d)
      .set('uFrm', this.frm || 0)
      .set('uRef', this.refl.c)
      .set('uRes', this.main.w, this.main.h)
      .set('uMip', this.mip)
      .set('uDet', TEX.det)
      .set('uShS', S.a.t.d)
      .set('uShS2', S.b.t.d)
      .set('uVis', this.vis)
      .set('uVis2', this.vis2 || this.vis);
    if (this.glowT) p.set('uGlow', this.glowT);
  },
  lightMatrix(lo, hi, res, snap) {
    // ortho fit of a world box along the sea light
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2],
      v = m4look(vmad(c, this.L, 100), c, [0, 1, 0]);
    let a = [1e9, 1e9, 1e9],
      b = [-1e9, -1e9, -1e9];
    for (let i = 0; i < 8; i++) {
      const p = m4pt(v, [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
      for (let k = 0; k < 3; k++) {
        a[k] = min(a[k], p[k]);
        b[k] = max(b[k], p[k]);
      }
    }
    return m4mul(m4ortho(a[0], b[0], a[1], b[1], -b[2] - 60, -a[2] + 5), v);
  },
  followMatrix(c, r, res) {
    const v = m4look(this.L, [0, 0, 0], [0, 1, 0]),
      p = m4pt(v, c),
      s = (2 * r) / res;
    const x = floor(p[0] / s) * s,
      y = floor(p[1] / s) * s;
    return m4mul(m4ortho(x - r, x + r, y - r, y + r, -p[2] - 40, -p[2] + 40), v);
  },
  mesh(p, m) {
    const l = m.lo;
    p.set('uBox', l[0], l[1], l[2], m.ext);
  },
  // pl: a list from an earlier call, to be written over
  frustum(vp, pl = []) {
    const m = vp;
    for (let n = 0; n < 5; n++) {
      const i = n >> 1,
        s = n & 1 ? -1 : 1,
        a = m[3] + s * m[i],
        b = m[7] + s * m[4 + i],
        c = m[11] + s * m[8 + i],
        d = m[15] + s * m[12 + i],
        l = hyp(a, b, c);
      qset(pl[n] || (pl[n] = [0, 0, 0, 0]), a / l, b / l, c / l, d / l);
    }
    return pl;
  },
  // was a place in the last picture? r: how far round it counts
  inView(p, r) {
    const l = this.eyePl;
    if (!l) return true;
    for (const q of l) if (q[0] * p[0] + q[1] * p[1] + q[2] * p[2] + q[3] < -r) return false;
    return true;
  },
  vis_(pl, s) {
    if (!s.c) return true;
    const radius = s.drift ? s.restRadius + s.drift * abs(this.sway[1]) : s.rad;
    for (const p of pl) if (p[0] * s.c[0] + p[1] * s.c[1] + p[2] * s.c[2] + p[3] < -radius) return false;
    return true;
  },
  // A body far off takes its coarse mesh once the edges of that one are under a pixel and a half on the picture: its fine one is then
  // several triangles to the pixel, and no eye can tell the two apart. Measured to the nearest point of the body; it holds on a little before changing back.
  coarse(a, E) {
    const m = a.mesh;
    if (!m.e2 || a.copies) return 0;
    let d, s = 1;
    const b = a.skin && PoseBounds.box(a);
    if (b) d = hyp(max(0, b[0] - E[0], E[0] - b[3]), max(0, b[1] - E[1], E[1] - b[4]), max(0, b[2] - E[2], E[2] - b[5]));
    else if (a.skin) return 0;
    else {
      const M = a.m;
      s = max(hyp(M[0], M[1], M[2]), hyp(M[4], M[5], M[6]), hyp(M[8], M[9], M[10]));
      d = max(0, hyp(M[12] - E[0], M[13] - E[1], M[14] - E[2]) - (m.ext || 0) * s);
    }
    if (m.err && this.q < 2) {
      // a version whose distance from the true body is known: a third of a pixel is what nobody sees even on whom he looks at all the time (two thirds when
      // the picture has too much in it)
      const t = (max(d, 0.05) * 0.36) / (s * this.cam.P[5] * this.lodH * 0.5 * clamp(((this.lodK || 1) / 0.75) * this.thrift, 0.5, 1)), was = a._lo;
      a._d = d;
      return (a._lo = m.k4 && m.err[2] * (was === 3 ? 0.9 : 1) < t ? 3 : m.err[0] * (was ? 0.9 : 1) < t ? 1 : 0);
    }
    return (a._lo = m.e2 * s * this.cam.P[5] * this.lodH * 0.5 < max(d, 0.05) * (a._lo ? 1.65 : 1.5) ? 1 : 0);
  },
  // the version of a body that throws its shadow: on a phone the one for far away, unless a shadow would show it (a pace of the map is some two centimetres)
  casts(m) {
    return this.q < 2 && m.k4 && m.err && m.err[2] < max(0.025, m.err[0] * 1.7) ? 3 : 1;
  },
  // what each pass of the last picture cost: [triangles, draw calls]
  cost: { shadow: [0, 0], refl: [0, 0], main: [0, 0], sea: [0, 0] },
  // The main view keeps to a number of triangles (Q.tris), however much a place has standing about: when there are more, every version for the distance
  // comes in a little earlier, and when there is room again, a little later. Slowly, so that nothing jumps
  thrift: 1,
  spare() {
    const goal = this.Q.tris,
      n = this.cost.main[0];
    if (!goal) return;
    if (n > goal) this.thrift = max(n > goal * 1.35 ? 0.36 : min(0.5, this.thrift), this.thrift * max(0.93, 1 - 0.25 * (n / goal - 1))); // (the last third only for a thicket)
    else if (n < goal * 0.86 && this.thrift < 1) this.thrift = min(1, this.thrift * 1.004);
  },
  tally(k, f) {
    const t = Mesh.tris,
      c = Mesh.calls;
    f();
    this.cost[k][0] = round(Mesh.tris - t);
    this.cost[k][1] = Mesh.calls - c;
  },
  // How much of a body is not drawn: .dis, matter that dissolves, or .sheer, one that is in the eye's way (0 … 1). A sheer one loses every so many pixels,
  // other ones in every picture where pictures are added up, which comes out as glass
  gone(a) {
    const d = a.dis,
      v = a.sheer;
    if (!v) return d || this.whole;
    const o = (this._gone = this._gone || [0, 0, 0, 0]);
    o[0] = d ? d[0] : 0;
    o[1] = o[0] > 0 ? d[1] : this.hisA && !this.noTaa ? (this.frame * 0.61803) % 1 : 0;
    o[2] = d ? d[2] : 0;
    o[3] = v;
    return o;
  },
  whole: [0, 0, 0, 0],
  // Whom the scenery must not hide: two places, and how wide it opens round each, 0 for not at all (G.veils sets them, FS_MAIN and Batches read them)
  way: new Float32Array(8),
  drawScene(pre, VP, eye, clip, seen = VP) {
    // pre: '' main, 'r' reflection, 'd' depth
    const pl = this.frustum(seen, PLANES[pre]),
      P = this.P,
      Z = NIL4;
    // Only the part above the waterline survives the reflection shader.
    if (pre === 'r') pl[5][3] = -clip;
    let last = null;
    const main = pre === '',
      name = PASS[pre],
      skin = P[name.skin],
      skinC = P[name.skinC];
    if (main) this.eyePl = pl;
    const use = p => {
      p.use();
      if (last !== p) {
        last = p;
        p.set('uVP', VP);
        if (pre !== 'd') {
          this.lit(p, eye);
          if (p.u.uBorn) p.set('uBorn', Z).set('uBorn2', Z).set('uSilt', this.silt);
          if (p.u.uBnC) this.frontUniform(p); // not uFront: on Low the light of the front is left out, and with it that uniform
          Gore.ground(p);
          if (p === skin || p === skinC || p === P.skinW) p.set('uFrm', 0);
          if (p.u.uRimD) p.set('uRimD', this.rimD).set('uRimC', this.rimC);
          if (p.u.uPic) (p.u.uPicOn ? p.set('uPicOn', 0) : 0), Program.bound[p.u.uPic.slot] || p.set('uPic', this.noPic); // (any picture is good enough for whoever does not look at it)
          if (p.u.uWay) p.set('uWay', this.way);
          p.set('uOwn', p === skin || p === skinC ? 0 : 1).set('uFx', 1, 1, 0, 0).set('uFlash', Z).set('uDis', Z).set('uTint', 1, 1, 1).set('uEmC', 1, 1, 1);
        } else this.share(eye);
      }
      return p;
    };
    // which way each body has moved, before anything is drawn: the cape belongs to the first of them. A body keeps its slot in the history even if it
    // is then found outside the view. The shadow and the reflected eye use independent planes
    if (main)
      for (const a of this.actors)
        if (!a.hide) {
          const id = a.still ? 1 : a.loose ? 0 : this.follow(a),
            s = id && id < 1 && a.skin ? this.slots[a.row] : 0;
          a._own = s ? TRACK + (s - 1) * MAXB : id;
        }
    // the cape first: it hangs between the eye and the body it hides. It has holes, and a phone that has gathered hidden things must shade them all when such a thing comes
    this.drawCloths(pre, use, Z);
    // then actors (front to back-ish), then world
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    let two = false; // both sides are being drawn
    for (const a of this.actors) {
      if (a.hide || (pre === 'd' && a.noShadow) || (pre === 'r' && a.noRefl)) continue;
      if (a.skin && !PoseBounds.visible(a, pl)) continue;
      const G_ = a.wnd && a.wnd.on ? a.wnd : null, // what has been done to it (Wounds)
        cut = !main ? '' : G_ ? 'W' : a.mesh.cut || a.sheer > 0 || (a.dis && a.dis[0] > 0) ? 'C' : '',
        p = use(P[name[(a.skin ? SKINS : PLAINS)[cut]]]),
        M = G_ || a.mesh;
      if (G_ && main) G_.bind(p);
      if (a.skin) p.set('uBones', this.boneTex).set('uRow', a.row).set('uOff', a.off || 0);
      else p.set('uM', a.m);
      this.mesh(p, a.mesh);
      if (main) p.set('uOwn', a._own);
      if (pre !== 'd')
        p.set('uFx', a.em === undefined ? 1 : a.em, a.ds || 1, a.rim === undefined ? 0.05 : a.rim, a.glow || 0)
          .set('uFlash', a.flash || Z)
          .set('uDis', this.gone(a))
          .set('uTint', a.tint || ONES)
          .set('uEmC', a.emc || ONES)
          .set('uNear', a.near || 0);
      let lo = !main ? (pre === 'r' ? 4 : this.casts(a.mesh)) : a.copies ? (this.lodK < 0.5 ? 1 : 0) : this.coarse(a, eye);
      if (G_ && main && lo) lo = this.q < 2 && a._d > 9 * min(1, this.thrift + 0.25) ? 1 : 0; // a wound close by needs every corner it has moved
      const pic = !lo && a.mesh.pic;
      if (p.u.uPic) pic ? p.set('uPic', pic).set('uPicOn', 1) : p.set('uPicOn', 0);
      if (!!a.two !== two) (two = !two) ? gl.disable(gl.CULL_FACE) : gl.enable(gl.CULL_FACE);
      if (a.copies)
        for (let i = 0; i < a.copies; i++) {
          p.set('uOff', i * a.stride);
          M.draw(null, undefined, lo);
        }
      else M.draw(null, undefined, lo);
    }
    if (two) gl.enable(gl.CULL_FACE);
    last = null;
    if (main) Gore.solid(VP, eye);
    for (const f of this.living) f(pre, VP, eye); // what brings its own program (world/fish.js)
    if (pre === 'd') return gl.disable(gl.CULL_FACE);
    this.drawGround(pre, pl, use, eye);
  },
  drawCloths(pre, use, Z) {
    const main = pre === '', a = this.actors[0];
    gl.disable(gl.CULL_FACE);
    // those with the same picture one after the other: every change of it is four calls
    const L = this.cloths, turn = (this.clothTurn = (this.clothTurn || 0) + 1);
    for (let i = 0; i < L.length; i++) {
      const { art, art2 } = L[i];
      for (let j = i; j < L.length; j++) {
        const c = L[j];
        if (c.hide || c.turn === turn || (pre !== 'd' && (c.art !== art || c.art2 !== art2))) continue;
        c.turn = turn;
        const p = use(this.P[c.art && pre !== 'd' ? PASS[pre].clothA : PASS[pre].cloth]);
        p.set('uLay', c.layer).set('uCl', c.cl).set('uOwn', main && a ? a._id || 0 : 0).set('uFrm', 0);
        if (c.art && pre !== 'd') p.set('uArt', c.art).set('uArt2', c.art2 || this.grey);
        if (pre !== 'd')
          p.set('uFx', 1, 1, 0.05, 0)
            .set('uDis', this.gone(c))
            .set('uFlash', c.flash || Z);
        c.draw();
      }
    }
  },
  ripples(cx, cz) {
    const N = this.Q.rip,
      S = this.rr[2],
      px = S / N,
      nx = round(cx / px) * px,
      nz = round(cz / px) * px,
      ox = (nx - this.rr[0]) / S,
      oz = (nz - this.rr[1]) / S;
    this.rr[0] = nx;
    this.rr[1] = nz;
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    // both steps of a picture in one pass (FS_RIPPLE)
    const d = (this._rd = this._rd || new Float32Array(32));
    const D = this.drops, m = min(D.length, 8);
    let n = 0;
    for (; n < m; n++) {
      const q = D[n];
      d[n * 4] = (q[0] - nx) / S + 0.5;
      d[n * 4 + 1] = (q[1] - nz) / S + 0.5;
      d[n * 4 + 2] = q[2] / S;
      d[n * 4 + 3] = q[3];
    }
    if (m) D.splice(0, m);
    this.ripB.bind(1);
    this.P.rip
      .use()
      .set('uS', this.ripA.c)
      .set('uOff', ox, oz)
      .set('uD', d)
      .set('uN', n)
      .set('uE', 1 / N);
    fsTri();
    [this.ripA, this.ripB] = [this.ripB, this.ripA];
  },
  // ───── what stands over the water, seen from under it. On the phone levels it is drawn for every other picture, and not at all where neither water nor
  // low wet ground is in sight. Whoever reads it asks where a place was on the picture for which it was drawn (uRefM), so it does not swim when the view turns
  mirror(c) {
    const every = (this.Q.hq ? 1 : 2) + (this.half ? 1 : 0), there = this.low_(c);
    this.shore = there;
    if (this._rf && (!there || this.frame - this._rf < every)) return void (this.cost.refl[0] = this.cost.refl[1] = 0);
    this._rf = this.frame;
    const S = m4();
    S[5] = -1;
    const eR = (this.eyeR = [c.pos[0], -c.pos[1], c.pos[2]]),
      V2 = m4mul(c.V, S),
      VP2 = m4mul(c.P, V2),
      cut = VP2.slice();
    // The near edge of its view is laid into the water, so that the card drops what is under it, instead of a program that throws pixels away: with such a one a phone
    // must shade everything that is hidden as well. (Lengyel, Oblique view frustum: the row of the depth becomes the plane y = 0)
    const I = m4inv(c.P), Y = [V2[1], V2[5], V2[9], V2[13]], N = this._ob || (this._ob = [0, 0, 0, 0]), R3 = m4inv(V2);
    // the plane y = 0 in the mirrored eye's own space
    for (let i = 0; i < 4; i++) N[i] = R3[i * 4 + 1];
    const qx = sign(N[0]), qy = sign(N[1]), q = [I[0] * qx + I[4] * qy + I[8] + I[12], I[1] * qx + I[5] * qy + I[9] + I[13], I[2] * qx + I[6] * qy + I[10] + I[14], I[3] * qx + I[7] * qy + I[11] + I[15]],
      k = 2 / (N[0] * q[0] + N[1] * q[1] + N[2] * q[2] + N[3] * q[3]), P = c.P.slice();
    P[2] = N[0] * k - P[3];
    P[6] = N[1] * k - P[7];
    P[10] = N[2] * k - P[11];
    P[14] = N[3] * k - P[15];
    cut.set(m4mul(P, V2));
    this.refM = c.VP.slice();
    this.refl.bind(1);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.frontFace(gl.CW);
    this.tally('refl', () => {
      this.drawScene('r', cut, eR, 0.0, VP2);
      Skyline.draw(VP2, eR, true);
    });
    gl.frontFace(gl.CCW);
    gl.disable(gl.CULL_FACE);
    this.sky(m4inv(VP2), eR);
    gl.invalidateFramebuffer(gl.FRAMEBUFFER, (this._da = this._da || [gl.DEPTH_ATTACHMENT]));
  },
  // is there water, or ground so low that it is wet, anywhere in this view? A few looks down onto the level of the water, near and far, at the heights the water itself goes by
  low_(c) {
    const E = c.pos, V = c.V, a = 1 / c.P[0], b = 1 / c.P[5], h = this.ground;
    if (!h) return true;
    if (E[1] < 1.2) return true;
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 5; i++) {
        const x = (i / 2 - 1) * a, y = (j / 2.5 - 1) * b, dx = V[0] * x + V[1] * y - V[2], dy = V[4] * x + V[5] * y - V[6], dz = V[8] * x + V[9] * y - V[10];
        if (dy > -0.02) continue;
        const t = (0.5 - E[1]) / dy, X = E[0] + dx * t, Z = E[2] + dz * t;
        if (t * hyp(dx, dy, dz) > 70) continue;
        const u = round(((X - h.x0) / h.sx) * (h.w - 1)), v = round(((Z - h.z0) / h.sz) * (h.h - 1));
        if (u < 0 || v < 0 || u >= h.w || v >= h.h || h.data[v * h.w + u] < 1.1) return true;
      }
    return false;
  },
  splash(x, z, r = 0.3, h = 0.1) {
    if (this.drops.length < 40) this.drops.push([x, z, r, h]);
  },
  render(focus) {
    const c = this.cam,
      P = this.P;
    this.frame++;
    if ((this.apart && !Perf.off.scale ? this.scaleK : 1) + (this.hisA && !this.noTaa && !this.dual ? 2 : 0) !== this.partK) this.part_();
    this.breath = 0.5 - 0.5 * cos(this.t * 0.8976); // seven seconds; the kelp's glow keeps this time
    gl.disable(gl.BLEND);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.enable(gl.DEPTH_TEST);
    this.uploadBones();
    Gore.send(c.pos);
    this.tally('sea', () => this.stepGround(focus));
    this.bodies(focus);
    this.stepGlow(focus);
    // 1 dynamic shadows
    this.MD = this.followMatrix(focus, this.shR || 11, this.Q.sh);
    // only the page of it that holds something is drawn and kept. The view is the whole map's, moved by whole texels
    const whole = this.shDs[32].w;
    this.shD = this.shDs[ShadowGrid.plan(this, this.frustum(this.MD), whole)];
    this.steady = this.frame; // from here to the end of the picture nothing of what is shared changes
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shD.f);
    gl.viewport(-ShadowGrid.page[0] * whole, -ShadowGrid.page[1] * whole, whole, whole);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.2, 2);
    if (!Perf.off.shadows) this.tally('shadow', () => this.drawScene('d', this.MD, c.pos));
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // 2 water ripples and planar reflection
    if (this.shore !== false) this.ripples(focus[0], focus[2]);
    gl.enable(gl.DEPTH_TEST);
    if (!Perf.off.mirror) this.mirror(c);
    // 3 main pass, moved by a fraction of a pixel when pictures are being added up
    const J = this.shake(c);
    this.rims(c);
    this.track(c.pos);
    this.mvN = 0;
    this.main.bind(1);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    // a small picture that will be shown large asks its textures for the detail of the large one
    if (this.up && !this.noTaa) this.mip = -0.5 * Math.log2(this.up) * this.mipK;
    this.tally('main', () => {
      this.drawScene('', J.VP, c.pos);
      Skyline.draw(J.VP, c.pos);
    });
    this.spare();
    this.mip = 0;
    gl.disable(gl.CULL_FACE);
    this.sky(J.I, c.pos);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const w = P.water.use();
    this.lit(w, c.pos);
    w.set('uVP', J.VP)
      .set('uRect', this.water)
      .set('uRef', this.refl.c)
      .set('uHgt', this.hgt)
      .set('uHR', this.hr)
      .set('uHgt2', this.hgt2 || this.hgt)
      .set('uHR2', this.hr2 || this.hr)
      .set('uHgtK', this.hgtK || 0)
      .set('uRip', this.ripA.c)
      .set('uRR', this.rr)
      .set('uRes', this.main.w, this.main.h)
      .set('uRefOn', 1)
      .set('uRain', this.rain);
    this.frontUniform(w);
    Gore.water(w);
    gl.bindVertexArray(this.emptyVao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
    // 4 contact shade, then volumetric light
    gl.disable(gl.DEPTH_TEST);
    // nobody stands near the ground and no corners are shaded: no pass for that, and FS_COMP reads one white pixel
    // Perf.off.touch1: the shade near bodies in a pass of its own, as it was
    const shade = P.ao || this.touchN, third = !!this.vol.o && !P.ao && !Perf.off.touch1;
    if (shade && !third) this.drawContact(J);
    this.vol.bind(1);
    const v = P.vol.use(), hz = this._hz || (this._hz = new Float32Array(12));
    hz.set(this.haze);
    this.lit(v, c.pos);
    v.set('uZ', this.main.d)
      .set('uIVP', J.I)
      .set('uJ', (this.frame % 8) / 8)
      .set('uGod', this.god)
      .set('uMist', this.mist)
      .set('uShaft', this.shaft)
      .set('uNF', c.near, c.far)
      .set('uHalo', this.halo)
      .set('uHaloC', this.haloC)
      .set('uHn', this.haloN)
      .set('uHaze', hz);
    this.siltUniforms(v);
    fsTri();
    if (third && shade) this.touch_(J);
    this.vol2.bind(1);
    P.vblur.use().set('uV', this.vol.c).set('uI', this.vol.e);
    fsTri();
    for (const f of this.early) f(c); // what the transparent layers will need a picture of its own for. It binds that one, so it comes before the picture they are laid on is begun
    this.lit_.bind(1);
    const tx = 1 / c.P[0],
      ty = 1 / c.P[5];
    P.comp
      .use()
      .set('uC', this.main.c)
      .set('uO', shade ? (third ? this.vol.o : this.occ.c) : this.white)
      .set('uOk', third ? ONE4 : this.partO)
      .set('uV', this.vol2.c)
      .set('uI', this.vol.e)
      .set('uZ', this.main.d)
      .set('uNF', c.near, c.far)
      .set('uTan', tx, ty)
      .set('uVeil', Skyline.veil)
      .set('uRise', c.V[4] * tx, c.V[5] * ty, -c.V[6]); // how steeply the eye looks up at a point of the picture
    fsTri();
    const color = this.addUp(c, J);
    // 5 transparent layers: silt in the air, sprites, trails, veils
    this.drawLoose(c);
    for (const f of this.transp) f(c);
    if (this.masked) caps.dbi.colorMaskiOES(1, true, true, true, true), (this.masked = 0);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    // 6 bloom
    let src = color;
    if (this.mips && this.glow2 && !Perf.off.glow1) {
      // one pass: the quarter of this picture into the one of two that is not the last picture's, and the wide glow from the mips of that last one
      const C = this.chain, last = C[0], t = (C[0] = C[2]);
      C[2] = last;
      t.bind(1);
      P.down2.use().set('uC', src).set('uP', last.c);
      fsTri();
      gl.activeTexture(gl.TEXTURE15);
      gl.bindTexture(gl.TEXTURE_2D, t.c.t);
      gl.generateMipmap(gl.TEXTURE_2D);
    } else if (this.mips) {
      // in two passes, as it was
      const [t, u] = this.chain;
      t.bind(1);
      if (this.glow2) gl.drawBuffers(this.one0 || (this.one0 = [gl.COLOR_ATTACHMENT0, gl.NONE])); // a program with one output may not draw where two are open
      P.down.use().set('uC', src).set('uFirst', 1);
      fsTri();
      if (this.glow2) gl.drawBuffers(t.all);
      gl.activeTexture(gl.TEXTURE15);
      gl.bindTexture(gl.TEXTURE_2D, t.c.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      u.bind(1);
      P.glow.use().set('uC', t.c);
      fsTri();
    } else this.chain.forEach((t, i) => {
      t.bind(1);
      P.down
        .use()
        .set('uC', src)
        .set('uFirst', i ? 0 : 1);
      fsTri();
      src = t.c;
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const K = [0, 0.75, 0.85, 0.95, 1, 1.1];
    for (let i = this.mips ? 0 : 5; i > 0; i--) {
      this.chain[i - 1].bind();
      P.up.use().set('uC', this.chain[i].c).set('uK', K[i]);
      fsTri();
    }
    gl.disable(gl.BLEND);
    // 7 grade, antialias, present: in one pass, straight onto the screen (FS_LAST). A picture that stands alone (R.noTaa), or a level that keeps no history, is graded into
    // a picture of its own first and smoothed from there (FS_FXAA): one pass more, and that picture is given back as soon as nobody asks for it.
    // Perf.off.last1: in two passes as it was (FS_GRADE, FS_KEEN), to see on a phone what the one saves
    const keep = this.hisA && !this.noTaa, one = keep && !Perf.off.last1;
    if (one && this.ldr) this.ldr.free(), (this.ldr = null);
    if (!one) (this.ldr || (this.ldr = new Target(this.comp.w, this.comp.h, { color: { ifmt: gl.RGBA8 } }))).bind(1);
    else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT); // so that a phone does not fetch the last picture first
    }
    const g = (one ? P.last : P.grade).use();
    g.set('uC', color)
      .set('uB', this.chain[1].c)
      .set('uB2', this.chain[0].c)
      .set('uZ', this.main.d)
      .set('uNF', c.near, c.far)
      .set('uExp', this.exp * this.eyes)
      .set('uDof', this.dof)
      .set('uSat', this.sat)
      .set('uFade', this.fade)
      .set('uHurt', this.hurt)
      .set('uT', this.t)
      .set('uAb', this.ab)
      .set('uRad', this.rad);
    g.set('uBK', 0.035).set('uHeat', this.heat).set('uCau', TEX.cau).set('uCon', this.con).set('uTs', this.tintS).set('uTh', this.tintH);
    if (one) g.set('uSh', 0.65);
    fsTri();
    if (!one) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (keep) P.keen.use().set('uC', this.ldr.c).set('uSh', 0.65);
      else P.fxaa.use().set('uC', this.ldr.c).set('uSh', 0.14);
      fsTri();
    }
    Marks.draw(); // in the same pass: the bars, and what the thumbs hold
    this.steady = 0;
  },
  // where the outline lights stand: behind the subject, one on the side the sea light comes from, a weaker one on the other
  rims(c) {
    const D = (this.rimD = this.rimD || new Float32Array(6)),
      C = (this.rimC = this.rimC || new Float32Array(6)),
      s = vdot(this.L, c.right) >= 0 ? 1 : -1;
    this.rimS = damp(this.rimS === undefined ? s : this.rimS, s, 2, 1 / 60);
    for (let k = 0; k < 2; k++) {
      const f = k ? 0.75 : 0.62,
        r = (k ? -0.95 : 0.85) * this.rimS,
        x = c.fwd[0] * f + c.right[0] * r,
        y = c.fwd[1] * f + c.right[1] * r + (k ? 0.12 : 0.55),
        z = c.fwd[2] * f + c.right[2] * r,
        l = sqrt(x * x + y * y + z * z) || 1;
      D[k * 3] = x / l;
      D[k * 3 + 1] = y / l;
      D[k * 3 + 2] = z / l;
    }
    for (let i = 0; i < 3; i++) {
      C[i] = (this.LC[i] * 0.8 + this.fogB[i] * 11) * this.rimK;
      C[3 + i] = (this.fogB[i] * 6 + this.LC[i] * 0.08) * this.rimK;
    }
  },
  shake(c) {
    const J = (this._J = this._J || { VP: null, I: null, x: 0, y: 0 });
    this.frm = 0;
    if (!this.hisA || this.noTaa) {
      J.VP = c.VP;
      J.I = c.I;
      J.x = J.y = 0;
      return J;
    }
    // the larger the shown picture beside the drawn one, the more places the shake needs to fill it
    const i = (this.frame % (this.up ? min(32, round(8 * this.up)) : 8)) + 1,
      ha = (n, b) => {
        let f = 1,
          r = 0;
        for (; n > 0; n = floor(n / b)) r += (f /= b) * (n % b);
        return r;
      };
    J.x = (ha(i, 2) - 0.5) / this.main.w;
    J.y = (ha(i, 3) - 0.5) / this.main.h;
    const P = c.P.slice();
    P[8] -= 2 * J.x;
    P[9] -= 2 * J.y;
    J.VP = m4mul(P, c.V);
    J.I = m4inv(J.VP);
    this.frm = (this.frame % 8) * 0.618;
    return J;
  },
  // how a body moved since the last picture, as a matrix from here to there, so that its pixels can be found again. Returns the number its pixels carry
  mvA: new Float32Array(16 * 12),
  mvN: 0,
  follow(a) {
    if (!this.hisA || this.noTaa) return 0;
    const M = (this._fm = this._fm || new Float32Array(12)),
      B = this.bones;
    if (a.skin) for (let i = 0, r = (a.row * MAXB + (a.b0 || 0)) * 12; i < 12; i++) M[i] = B[r + i];
    else for (let i = 0; i < 12; i++) M[i] = a.m[(i % 4) * 4 + ((i / 4) | 0)];
    const L = a._pm || (a._pm = new Float32Array(13));
    let id = 0;
    if (L[12] === this.frame - 1 && this.mvN < 12 && hyp(M[3] - L[3], M[7] - L[7], M[11] - L[11]) < 0.8) {
      // before * inverse(now)
      const [a0, a1, a2, , b0, b1, b2, , c0, c1, c2] = M,
        A = b1 * c2 - b2 * c1,
        E = b2 * c0 - b0 * c2,
        F = b0 * c1 - b1 * c0,
        d = a0 * A + a1 * E + a2 * F;
      if (abs(d) > 1e-6) {
        const k = 1 / d,
          I = [A * k, (a2 * c1 - a1 * c2) * k, (a1 * b2 - a2 * b1) * k, E * k, (a0 * c2 - a2 * c0) * k, (a2 * b0 - a0 * b2) * k, F * k, (a1 * c0 - a0 * c1) * k, (a0 * b1 - a1 * b0) * k],
          o = this.mvN++ * 16,
          m = this.mvA;
        for (let r = 0; r < 3; r++) {
          let t = L[r * 4 + 3];
          for (let q = 0; q < 3; q++) {
            const v = L[r * 4] * I[q] + L[r * 4 + 1] * I[3 + q] + L[r * 4 + 2] * I[6 + q];
            m[o + q * 4 + r] = v;
            t -= v * M[q * 4 + 3];
          }
          m[o + 12 + r] = t;
          m[o + r * 4 + 3] = 0;
        }
        m[o + 15] = 1;
        id = this.mvN / 32;
      }
    }
    L.set(M);
    L[12] = this.frame;
    a._id = id;
    return id;
  },
  // ───── how every part of a body has moved. Told only where its middle was, the history lost whatever moves by itself: an arm that swings, a jaw, the edge of a wound on
  // either came out of a picture or two and shimmered. So the nearest bodies have a table with three rows of numbers for every bone, which carry a point from where it is
  // now to where it was in the last picture. A pixel says by its fourth number which bone it hangs on
  slots: new Uint8Array(MAXROW), // row of bones → its line in the table and one more; 0: it has none in this picture
  rowMost: new Uint8Array(MAXROW), // how many bones of each row have ever been set
  track(eye) {
    const S = this.slots.fill(0);
    if (!this.hisA || this.noTaa || !caps.half) return;
    const B = this.bones,
      was = this.was || (this.was = new Float32Array(B.length)),
      seen = this.wasAt || (this.wasAt = new Int32Array(MAXROW).fill(-9)),
      T = this.ways || (this.ways = new Int16Array(MAXB * 8 * TRACKED)),
      near = this.nearL || (this.nearL = new Float32Array(TRACKED)),
      rows = this.nearR || (this.nearR = new Uint8Array(TRACKED));
    if (!this.mvT) this.mvT = texture({ w: MAXB * 2, h: TRACKED, ifmt: gl.RGBA16I, filter: gl.NEAREST });
    let n = 0,
      wide = 0;
    for (const a of this.actors) {
      if (a.hide || !a.skin || a.still || a.loose || S[a.row]) continue;
      const o = (a.row * MAXB + (a.b0 || 0)) * 12,
        d = a.row ? hyp(B[o + 3] - eye[0], B[o + 7] - eye[1], B[o + 11] - eye[2]) : 0;
      if (d > 18 || (n === TRACKED && d >= near[n - 1])) continue;
      if (n === TRACKED) S[rows[--n]] = 0;
      let i = n++;
      for (; i > 0 && near[i - 1] > d; i--) (near[i] = near[i - 1]), (rows[i] = rows[i - 1]);
      near[i] = d;
      rows[i] = a.row;
      S[a.row] = 1;
    }
    for (let s = 0; s < n; s++) {
      const r = rows[s],
        o = r * MAXB * 12,
        k = this.rowMost[r];
      S[r] = seen[r] === this.frame - 1 ? s + 1 : 0;
      seen[r] = this.frame;
      if (S[r]) wide = max(wide, k);
      boneWays(T, s * MAXB * 8, B, was, o, k, eye);
    }
    const O = this.mvO || (this.mvO = [0, 0, 0]);
    for (let i = 0; i < 3; i++) O[i] = eye[i];
    if (!wide) return;
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D, this.mvT.t);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, MAXB * 2);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, wide * 2, n, gl.RGBA_INTEGER, gl.SHORT, T);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
  },
  addUp(c, J) {
    if (!this.hisA || this.noTaa) {
      if (this.up) return this.enlarge();
      this.comp.bind(); // (whoever draws after this lays it on that picture)
      return this.comp.c;
    }
    const cut = !this._pVP || vdist(this._pE, c.pos) > 2.5 || vdot(this._pF, c.fwd) < 0.6; // a cut in the film: start afresh
    this.hisB.bind(!this.dual);
    if (this.dual) {
      gl.drawBuffers(this.both);
      gl.invalidateFramebuffer(gl.FRAMEBUFFER, this.both);
    }
    (this.up ? this.P.tsr.use().set('uUp', this.UP).set('uUq', this.UQ) : this.P.taa.use())
      .set('uC', this.lit_.c)
      .set('uH', this.hisA.c)
      .set('uZ', this.main.d)
      .set('uRe', m4mul(this._pVP || c.VP, J.I))
      .set('uIVP', J.I)
      .set('uPVP', this._pVP || c.VP)
      .set('uMv', this.mvA)
      .set('uMvT', this.mvT || (this.mvT = texture({ w: MAXB * 2, h: TRACKED, ifmt: gl.RGBA16I, filter: gl.NEAREST })))
      .set('uMvO', this.mvO || NIL4)
      .set('uJit', J.x, J.y)
      .set('uK', this.hisOk && !cut ? this.Q.taa : 0);
    fsTri();
    this.hisOk = 1;
    [this.hisA, this.hisB] = [this.hisB, this.hisA];
    // The transparent layers go on the display alone. Switching the history output off with drawBuffers
    // ends the pass: a tile GPU then stores the whole picture and loads it again. Masking that one
    // output keeps the layers in the pass the resolve began (render() takes the mask off after them).
    if (this.dual && caps.dbi) caps.dbi.colorMaskiOES(1, false, false, false, false), (this.masked = 1);
    else if (this.dual) gl.drawBuffers(this.onlyColor);
    else {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.hisA.f);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.comp.f);
      gl.blitFramebuffer(0, 0, this.comp.w, this.comp.h, 0, 0, this.comp.w, this.comp.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.comp.f);
    }
    this._pVP = c.VP;
    this._pE = c.pos.slice();
    this._pF = c.fwd.slice();
    return this.dual && !this.up ? this.main.c : this.comp.c;
  },
  // no history to gather from (R.noTaa): the drawn picture is only stretched
  enlarge() {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.lit_.f);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.comp.f);
    gl.blitFramebuffer(0, 0, this.lit_.w, this.lit_.h, 0, 0, this.comp.w, this.comp.h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
    this.comp.bind();
    return this.comp.c;
  },
  sky(I, eye) {
    const p = this.P.sky.use();
    this.common(p, eye);
    p.set('uIVP', I).set('uK', this.skyK);
    fsTri();
  },
  // ───── bone rows: every skinned creature owns one line of the bone texture, MAXB bones long. Take it when it is made, free it when it is gone
  takeRow() {
    for (let r = 1; r < MAXROW; r++)
      if (!this.rowUsed[r]) {
        this.rowUsed[r] = 1;
        this.rowNew[r] = MAXB;
        this.rowMost[r] = 0;
        if (this.wasAt) this.wasAt[r] = -9;
        this.bones.fill(0, r * MAXB * 12, (r + 1) * MAXB * 12); // so nothing of the last owner shows before the first pose
        return r;
      }
    console.warn('no bone row left');
    return -1;
  },
  freeRow(r) {
    if (r > 0) this.rowUsed[r] = 0;
  },
  rowsFree() {
    let n = 0;
    for (let r = 1; r < MAXROW; r++) if (!this.rowUsed[r]) n++;
    return n;
  },
  uploadBones() {
    // Skip unused tails of short rigs. Coalesce adjacent rows with a
    // similar width. UNPACK_ROW_LENGTH keeps the original CPU stride.
    const D = this.rowNew;
    for (let r = 0; r < MAXROW; r++) if (D[r] > this.rowMost[r]) this.rowMost[r] = D[r];
    let active = false, strided = false;
    for (let a = 0; a < MAXROW;) {
      if (!D[a]) { a++; continue; }
      if (!active) {
        gl.activeTexture(gl.TEXTURE15);
        gl.bindTexture(gl.TEXTURE_2D, this.boneTex.t);
        active = true;
      }
      let width = D[a], b = a + 1;
      while (b < MAXROW && D[b] && (D[b] <= MAXB / 2) === (width <= MAXB / 2)) width = max(width, D[b++]);
      if (!strided && b > a + 1 && width < MAXB) {
        gl.pixelStorei(gl.UNPACK_ROW_LENGTH, MAXB * 3);
        strided = true;
      }
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, a, width * 3, b - a, gl.RGBA, gl.FLOAT, this.bones, a * MAXB * 12);
      D.fill(0, a, b);
      a = b;
    }
    if (strided) gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
  },
  // all that belongs to a bone drawn together into one point: how a part is left out of a body without tearing the skin it was joined to
  pinchBone(row, i, p) {
    if (this.rowNew[row] <= i) this.rowNew[row] = i + 1;
    const o = (row * MAXB + i) * 12;
    this.bones.fill(0, o, o + 12);
    this.bones[o + 3] = p[0];
    this.bones[o + 7] = p[1];
    this.bones[o + 11] = p[2];
  },
  setBone(row, i, q, p, b) {
    // rotation q about bind point b, moved to p
    if (this.rowNew[row] <= i) this.rowNew[row] = i + 1;
    const o = (row * MAXB + i) * 12,
      B = this.bones,
      x = q[0],
      y = q[1],
      z = q[2],
      w = q[3],
      m0 = 1 - 2 * (y * y + z * z),
      m1 = 2 * (x * y - w * z),
      m2 = 2 * (x * z + w * y),
      m3 = 2 * (x * y + w * z),
      m4_ = 1 - 2 * (x * x + z * z),
      m5 = 2 * (y * z - w * x),
      m6 = 2 * (x * z - w * y),
      m7 = 2 * (y * z + w * x),
      m8 = 1 - 2 * (x * x + y * y);
    B[o] = m0;
    B[o + 1] = m1;
    B[o + 2] = m2;
    B[o + 3] = p[0] - (m0 * b[0] + m1 * b[1] + m2 * b[2]);
    B[o + 4] = m3;
    B[o + 5] = m4_;
    B[o + 6] = m5;
    B[o + 7] = p[1] - (m3 * b[0] + m4_ * b[1] + m5 * b[2]);
    B[o + 8] = m6;
    B[o + 9] = m7;
    B[o + 10] = m8;
    B[o + 11] = p[2] - (m6 * b[0] + m7 * b[1] + m8 * b[2]);
  },
};
