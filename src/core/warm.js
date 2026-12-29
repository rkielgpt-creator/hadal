// ───────────────────────── every program is drawn with once before the game needs it ─────────────────────────
// A driver finishes a program only when it is first drawn with, for that very layout of vertices, those formats of the picture and that way of blending: on a phone
// up to a tenth of a second, in the middle of the first blow. core/warm_list.js holds every such combination the game was ever seen to use (tests/budget.mjs --warm
// writes it, and the same test says when a new one is missing). Here each is drawn once, three vertices into a picture of four by four pixels, behind the title.
const Warm = {
  done: new Set(),
  busy: false,
  targets: new Map(),
  vaos: new Map(),
  left: null,
  // a framebuffer with these formats: 'colour,colour|depth'
  target(sig) {
    let f = this.targets.get(sig);
    if (f) return f;
    const [c, d] = sig.split('|'),
      own = [];
    f = { f: gl.createFramebuffer(), own };
    gl.bindFramebuffer(gl.FRAMEBUFFER, f.f);
    const on = (at, ifmt) => {
      const t = texture({ w: 4, h: 4, ifmt, filter: gl.NEAREST });
      own.push(t);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, t.t, 0);
    };
    const C = c ? c.split(',').map(Number) : [];
    C.forEach((x, i) => x && on(gl.COLOR_ATTACHMENT0 + i, x));
    if (d) on(gl.DEPTH_ATTACHMENT, +d);
    gl.drawBuffers(C.length ? C.map((x, i) => (x ? gl.COLOR_ATTACHMENT0 + i : gl.NONE)) : [gl.NONE]);
    f.ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    this.targets.set(sig, f);
    return f;
  },
  // vertices laid out like this: 'location size type normalised stride divisor whole; …'
  layout(sig) {
    let v = this.vaos.get(sig);
    if (v) return v;
    v = { v: gl.createVertexArray(), b: gl.createBuffer(), i: gl.createBuffer() };
    gl.bindVertexArray(v.v);
    gl.bindBuffer(gl.ARRAY_BUFFER, v.b);
    gl.bufferData(gl.ARRAY_BUFFER, 1024, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, v.i);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(3), gl.STATIC_DRAW);
    for (const a of sig ? sig.split(';') : []) {
      const [l, n, t, norm, st, div, whole] = a.split(' ').map(Number);
      gl.enableVertexAttribArray(l);
      whole ? gl.vertexAttribIPointer(l, n, t, st, 0) : gl.vertexAttribPointer(l, n, t, !!norm, st, 0);
      if (div) gl.vertexAttribDivisor(l, div);
    }
    this.vaos.set(sig, v);
    return v;
  },
  // something to read for every sampler, of its own kind: an empty unit is no trouble, one that holds the wrong kind, or the picture drawn into, is
  feed(p) {
    const any = {
      [gl.SAMPLER_2D]: R.white,
      [gl.SAMPLER_2D_ARRAY]: R.noPic,
      [gl.SAMPLER_3D]: R.vis,
      [gl.SAMPLER_CUBE]: R.env,
      [gl.SAMPLER_2D_SHADOW]: R.sea.a.t.d,
      [gl.INT_SAMPLER_2D]: R.mvT || null,
    };
    for (const k in p.u) if (p.u[k].slot !== undefined && any[p.u[k].t]) p.set(k, any[p.u[k].t]);
  },
  one([name, tar, lay, blend, mask, mode]) {
    const p = Program.by[name];
    if (!p) return false;
    const T = this.target(tar);
    if (!T.ok) return true;
    p.use();
    this.feed(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.f);
    gl.viewport(0, 0, 4, 4);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.SCISSOR_TEST);
    if (tar.endsWith('|')) gl.disable(gl.DEPTH_TEST);
    else gl.enable(gl.DEPTH_TEST);
    if (blend) {
      const [e, a, b, f, c, d] = blend.split(' ').map(Number);
      gl.enable(gl.BLEND);
      gl.blendEquationSeparate(e, f);
      gl.blendFuncSeparate(a, b, c, d);
    } else gl.disable(gl.BLEND);
    if (mask && caps.dbi) caps.dbi.colorMaskiOES(1, false, false, false, false);
    gl.bindVertexArray(this.layout(lay).v);
    if (mode > 1) gl.drawElementsInstanced(gl.TRIANGLES, 3, gl.UNSIGNED_SHORT, 0, 1);
    else if (mode) gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, 1);
    else gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (mask && caps.dbi) caps.dbi.colorMaskiOES(1, true, true, true, true);
    return true;
  },
  // the state everything else begins from
  rest() {
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  },
  // As many as fit into so many milliseconds, those that every picture needs first. False when there is nothing left to do. A driver works on its own time behind
  // the page, so now and then it is asked whether it has kept up
  step(ms) {
    if (!this.left) this.left = WARM_LIST.filter(r => !this.done.has(r));
    const end = performance.now() + ms, wait = [];
    let n = 0;
    this.busy = true;
    R.share(R.cam.pos);
    while (this.left.length && performance.now() < end) {
      const r = this.left.shift();
      if (this.one(r)) this.done.add(r);
      else wait.push(r); // a program that comes with a region or a creature
      if (++n % 3 === 0) gl.getError();
    }
    this.rest();
    this.busy = false;
    this.late = [...(this.late || []), ...wait];
    return this.left.length > 0;
  },
  // new ground brings new programs
  again() {
    this.left = [...(this.left || []), ...(this.late || [])];
    this.late = [];
  },
};
