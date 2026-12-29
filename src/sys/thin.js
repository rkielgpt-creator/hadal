// ───────────────────────── lighter versions of the baked meshes (tools/baker/thin.mjs) ─────────────────────────
// A creature is baked in twenty to sixty thousand triangles, which is one for every pixel it covers on a phone. The two phone levels take a body of a third of
// that instead, and keep only the vertices it uses, so that everything that goes over them (the card, wounds, pictures of the skin) has a third of the work.
// And every mesh gets one more version for the distance. The lists ride at the end of a pack, under '~thin': { at, of: { name: { e, b, c, f, g } } }
const Thin = {
  list(bin, [at, k], big) {
    const out = new (big ? Uint32Array : Uint16Array)(k);
    unindex2(bin, at, k, 0, k, out, 0);
    return out;
  },
  join(...l) {
    const out = new l[0].constructor(l.reduce((s, x) => s + x.length, 0));
    let o = 0;
    for (const x of l) out.set(x, o), (o += x.length);
    return out;
  },
  // d: a mesh as meshSteps unfolds it, changed in place. t: what there is for it. bin: the bytes of its pack
  *fit(d, t, bin) {
    d.err = t.e;
    let far = t.f ? this.list(bin, t.f, d.big) : null,
      last = t.g && far ? this.list(bin, t.g, d.big) : null;
    if (t.b && R.q < 2) {
      const ix = this.list(bin, t.b, d.big),
        c = this.list(bin, t.c, d.big);
      yield;
      const to = new Int32Array(d.n).fill(-1);
      let n = 0;
      for (let i = 0; i < ix.length; i++) if (to[ix[i]] < 0) to[ix[i]] = n++;
      const w = d.st >> 2,
        a = new Uint32Array(d.ab),
        b = new Uint32Array(n * w),
        u = d.uv && new Int32Array(d.uv.buffer, d.uv.byteOffset, d.n),
        v = u && new Int32Array(n);
      yield;
      for (let i = 0; i < d.n; i++) {
        const j = to[i];
        if (j < 0) continue;
        for (let k = 0, p = i * w, q = j * w; k < w; k++) b[q + k] = a[p + k];
        if (u) v[j] = u[i];
      }
      yield;
      const small = l => {
        const o = new (n > 65535 ? Uint32Array : Uint16Array)(l.length);
        for (let i = 0; i < l.length; i++) o[i] = to[l[i]];
        return o;
      };
      Object.assign(d, { n0: d.n, n, big: n > 65535, ab: b.buffer, ix: small(ix), k: ix.length, k2: c.length, k3: 0 });
      if (u) d.uv = new Int16Array(v.buffer);
      if (far) far = small(far);
      if (last) last = small(last);
      d.ix2 = small(c);
    }
    // The rich level keeps the coarse version that was baked, which may be shorter than one that was made from the light body, and strays by another measure
    if (R.q > 1) d.err = [1e9, 1e9, t.e[2], t.e[3]];
    if (far && d.k2 && far.length >= d.k2) {
      far = last && last.length < d.k2 ? last : null;
      last = null;
      d.err = [d.err[0], d.err[1], t.e[3], 0];
    }
    const more = [d.ix2, far, last].filter(Boolean);
    d.ix2 = more.length > 1 ? this.join(...more) : more[0] || null;
    d.k4 = far ? far.length : 0;
    d.k5 = last ? last.length : 0;
  },
};
