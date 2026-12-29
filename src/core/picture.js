// ───────────────────────── pictures of surfaces: all that a sculpture had, laid over a few triangles ─────────────────────────
// tools/baker/atlas.mjs unwraps a creature and paints three images: its fine relief, its colours, its roughness beside its metal. The browser unpacks
// them on its own time; here they are set together on the graphics card as one texture of two layers:
//   0  what to add to the smooth normal, in the pose the body was made in (x y z about grey), and roughness      1  colour, and metal
// A mesh whose picture has not come yet is drawn with the colours of its vertices, and so are its shadow, its reflection and its distant version.
const FS_PICTURE = `in vec2 uv;layout(location=0) out vec4 a;layout(location=1) out vec4 b;uniform sampler2D uR;uniform sampler2D uC;uniform sampler2D uM;
void main(){float e=.5/float(textureSize(uM,0).x),x=clamp(uv.x*.5,e,.5-e);a=vec4(texture(uR,uv).rgb,texture(uM,vec2(x,uv.y)).r);b=vec4(texture(uC,uv).rgb,texture(uM,vec2(x+.5,uv.y)).r);}`;
class Picture {
  // src: the three images, each on the card (load), which are let go of here. size: of the texture, which may be smaller than theirs
  constructor(src, size) {
    const P = Picture,
      t = texture({ w: size, h: size, d: 2, target: gl.TEXTURE_2D_ARRAY, ifmt: gl.RGBA8, mips: true, aniso: 4 }),
      on = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE].filter(k => gl.isEnabled(k));
    P.prog = P.prog || new Program('picture', FSV, FS_PICTURE);
    P.fbo = P.fbo || gl.createFramebuffer();
    for (const k of on) gl.disable(k);
    gl.bindFramebuffer(gl.FRAMEBUFFER, P.fbo);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t.t, 0, 0);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, t.t, 0, 1);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.viewport(0, 0, size, size);
    P.prog.use().set('uR', src[0]).set('uC', src[1]).set('uM', src[2]);
    fsTri();
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, null, 0, 0);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, null, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    for (const k of on) gl.enable(k);
    for (const s of src) s.free();
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t.t);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    this.size = size;
    this.t = t.t;
    this.target = t.target;
    this.free = t.free;
  }
  // m: { size, jpg: [[offset, length], …] } as the pack has it. size: of the texture. Painted for the rich level, half as wide everywhere else: a quarter of
  // the memory, and on a phone's screen nobody sees the difference. Runs among the other heavy work (sys/work.js)
  // One image after the other, each in a piece of its own, so that a creature can come in the middle of play and never three lie open at once
  static *unpack(bin, m, size) {
    if (typeof createImageBitmap !== 'function') return null; // no pictures here (tools/dry.mjs)
    const src = [];
    for (const [o, n] of m.jpg) {
      src.push(Picture.load(yield Picture.image(new Blob([bin.subarray(o, o + n)], { type: 'image/jpeg' }))));
      yield;
    }
    return new Picture(src, size);
  }
  // the same, pressed for the card (tools/astc.py): it goes up as it is, and stays a quarter as large. b: one line of text, then the levels, largest first
  static *pressed(b) {
    const t = yield* Picture.lay(yield* Picture.loose(b));
    return Object.assign(Object.create(Picture.prototype), { size: t.w, t: t.t, target: t.target, free: t.free });
  }
  // what that line says
  static head(b) {
    return JSON.parse(new TextDecoder().decode(b.subarray(0, b.indexOf(10))));
  }
  // → a texture (gl.js), half a megabyte at a time
  static *lay(b, wrap) {
    const { size, levels, block = 4, layers = [0, 1] } = Picture.head(b),
      d = layers.length,
      f = caps.astc[`COMPRESSED_RGBA_ASTC_${block}x${block}_KHR`], // sixteen bytes for so many points by so many
      t = texture({ w: size, h: size, d, target: gl.TEXTURE_2D_ARRAY, ifmt: f, levels: levels.length, aniso: 4, wrap });
    let o = b.indexOf(10) + 1;
    for (const [l, n] of levels.entries()) {
      const m = max(1, size >> l),
        one = n / d,
        many = max(1, floor(1e6 / one)); // so many layers at once
      for (let k = 0; k < d; k += many) {
        const e = min(d, k + many);
        gl.activeTexture(gl.TEXTURE15);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, t.t);
        gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, k, m, m, e - k, f, b.subarray(o + k * one, o + e * one));
        if (n > 1e5) yield;
      }
      o += n;
    }
    return t;
  }
  static load(i) {
    const s = texture({ w: i.width, h: i.height, ifmt: gl.RGBA8 });
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, i);
    if (i.close) i.close();
    return s;
  }
  // As they travel (tools/press.mjs) the blocks are taken apart into sixteen planes, the first byte of every block, then every second one and so on, and those are deflated:
  // seven bytes less in a hundred for nothing. z in the first line: how many there were
  static *loose(b) {
    const { z } = Picture.head(b);
    if (!z) return b;
    const at = b.indexOf(10) + 1,
      p = yield* inflate(b.subarray(at), z),
      n = z >> 4,
      out = new Uint8Array(at + z);
    out.set(b.subarray(0, at));
    for (let i = 0; i < 16; i++) {
      for (let j = i * n, e = j + n, o = at + i; j < e; j++, o += 16) out[o] = p[j];
      yield;
    }
    return out;
  }
  static image(blob) {
    // numbers, not a photograph: nobody may correct its colours
    return createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(blob));
  }
}
// ───── the materials: painted by the card itself at the start (textures.js), or pressed like the skins above (tools/astc.py materials), at a quarter of the memory and of what
// has to be fetched for a pixel. Who has the file already, as every installed game and every second visit does, begins with it. On a first visit they are painted, so that
// nobody waits for eight megabytes more, and are changed over when the first region stands
const Materials = {
  bytes: null,
  done: false,
  file: () => (Files.dev ? 'assets/skins/materials.bin' : 'data/materials.astc.bin'),
  wanted: () => R.q === 1 && !!caps.astc && !window.NO_PRESSED && Files.has('data/materials.astc.bin') && askASTC(),
  fits: b => (Picture.head(b).layers.join() === LAYERS.join() ? b : null),
  async seek() {
    if (!this.wanted()) return;
    try {
      const u = new URL(this.file(), document.baseURI).href,
        r = Files.dev ? await fetch(u) : (window.caches && (await caches.match(u))) || (await fetch(u, { cache: 'only-if-cached', mode: 'same-origin' }));
      if (!r || !r.ok || TEX.det) return;
      const g = Picture.loose(new Uint8Array(await r.arrayBuffer()));
      for (let q = g.next(); ; q = g.next(await q.value)) if (q.done) return void (this.bytes = TEX.det ? null : this.fits(q.value));
    } catch (e) {} // not here: then later
  },
  // behind the loading page, at once
  now() {
    const b = this.bytes;
    if (!b) return null;
    this.bytes = null;
    this.done = true;
    for (const g = Picture.lay(b, gl.REPEAT); ; ) {
      const r = g.next();
      if (r.done) return r.value;
    }
  },
  // in play, piece by piece (sys/work.js)
  *later() {
    if (this.done || !this.wanted()) return;
    const b = this.fits(yield* Picture.loose(yield Files.bytes(this.file())));
    if (!b) return;
    const t = yield* Picture.lay(b, gl.REPEAT),
      was = TEX.det;
    TEX.det = t;
    this.done = true;
    was.free();
  },
};
