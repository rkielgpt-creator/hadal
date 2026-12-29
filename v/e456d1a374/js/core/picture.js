




const FS_PICTURE = `in vec2 uv;layout(location=0) out vec4 a;layout(location=1) out vec4 b;uniform sampler2D uR;uniform sampler2D uC;uniform sampler2D uM;
void main(){float e=.5/float(textureSize(uM,0).x),x=clamp(uv.x*.5,e,.5-e);a=vec4(texture(uR,uv).rgb,texture(uM,vec2(x,uv.y)).r);b=vec4(texture(uC,uv).rgb,texture(uM,vec2(x+.5,uv.y)).r);}`;
class Picture {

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



  static *unpack(bin, m, size) {
    if (typeof createImageBitmap !== 'function') return null;
    const src = [];
    for (const [o, n] of m.jpg) {
      src.push(Picture.load(yield Picture.image(new Blob([bin.subarray(o, o + n)], { type: 'image/jpeg' }))));
      yield;
    }
    return new Picture(src, size);
  }

  static *pressed(b) {
    const t = yield* Picture.lay(yield* Picture.loose(b));
    return Object.assign(Object.create(Picture.prototype), { size: t.w, t: t.t, target: t.target, free: t.free });
  }

  static head(b) {
    return JSON.parse(new TextDecoder().decode(b.subarray(0, b.indexOf(10))));
  }

  static *lay(b, wrap) {
    const { size, levels, block = 4, layers = [0, 1] } = Picture.head(b),
      d = layers.length,
      f = caps.astc[`COMPRESSED_RGBA_ASTC_${block}x${block}_KHR`],
      t = texture({ w: size, h: size, d, target: gl.TEXTURE_2D_ARRAY, ifmt: f, levels: levels.length, aniso: 4, wrap });
    let o = b.indexOf(10) + 1;
    for (const [l, n] of levels.entries()) {
      const m = max(1, size >> l),
        one = n / d,
        many = max(1, floor(1e6 / one));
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

    return createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(blob));
  }
}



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
    } catch (e) {}
  },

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
