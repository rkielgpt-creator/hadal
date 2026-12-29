


const GORE_H = 128,
  WOUND_MAX = 16,
  GORE_W = WOUND_MAX * WOUND_T;




const MATTER = {
  skin: { look: 0, live: 1, c: [0.62, 0.5, 0.44], T: 0.0035, rag: 0.3, lip: 0.009, rough: 0.35, n: 0.7, tex: 'FLESH', s: 7, soft: 1, sound: 'cutFlesh', old: 'hitFlesh' },
  flesh: { look: 0, live: 1, c: [0.4, 0.16, 0.14], T: 0.002, rag: 0.36, lip: 0.008, rough: 0.25, n: 0.9, tex: 'FLESH', s: 7, soft: 1.2, sound: 'cutFlesh', old: 'hitFlesh' },
  cloth: { look: 1, c: [0.1, 0.09, 0.08], T: 0.003, rag: 0.75, lip: 0.004, rough: 0.95, n: 1.2, tex: 'WOOL', s: 6, soft: 1, sound: 'cutCloth', old: 'hitCloth' },
  leather: { look: 2, c: [0.3, 0.19, 0.12], T: 0.006, rag: 0.34, lip: 0.007, rough: 0.6, n: 0.8, tex: 'LEATHER', s: 6, soft: 0.8, sound: 'cutCloth', old: 'hitCloth' },
  rope: { look: 3, c: [0.62, 0.5, 0.32], T: 0.02, rag: 0.95, lip: 0.013, rough: 0.9, n: 1.8, tex: 'ROPE', s: 7, soft: 0.8, sound: 'cutRope', old: 'hitCloth' },
  wood: { look: 4, c: [0.46, 0.29, 0.15], T: 0.5, rag: 0.9, lip: 0.006, crack: 0.1, rough: 0.72, n: 1.7, tex: 'WOOD', s: 3, soft: 0.42, hard: 0.35, chips: 'splinter', sound: 'gashWood', old: 'hitWood' },
  wax: { look: 5, c: [0.8, 0.63, 0.38], T: 0.5, rag: 0.35, lip: 0.007, crack: 0.05, rough: 0.38, n: 0.7, tex: 'WAX', s: 4, soft: 0.9, chips: 'flake', sound: 'cutFlesh', old: 'hitCloth' },
  tar: { look: 6, c: [0.02, 0.016, 0.012], T: 0.03, rag: 0.2, lip: 0.012, rough: 0.12, n: 0.8, tex: 'TAR', s: 4, soft: 1.2, sound: 'cutFlesh', old: 'hitFlesh' },
  shell: { look: 7, c: [0.72, 0.66, 0.58], T: 0.013, rag: 0.8, lip: 0, crack: 0.13, rough: 0.4, n: 1.3, tex: 'NACRE', s: 5, soft: 0.42, hard: 0.6, chips: 'shard', sound: 'crackShell', old: 'hitShell' },
  bone: { look: 8, c: [0.72, 0.62, 0.46], T: 0.028, rag: 0.55, lip: 0, crack: 0.12, rough: 0.55, n: 1.6, tex: 'MARROW', s: 9, soft: 0.36, hard: 0.6, chips: 'shard', sound: 'crackBone', old: 'hitBone' },
  stone: { look: 9, c: [0.3, 0.31, 0.3], T: 0.5, rag: 0.85, lip: 0, crack: 0.14, rough: 0.9, n: 2.0, tex: 'STONE', s: 3, soft: 0.22, hard: 1, chips: 'stone', sound: 'crackStone', old: 'hitShell' },
  glass: { look: 10, c: [0.2, 0.32, 0.26], T: 0.01, rag: 0.7, lip: 0, crack: 0.34, rough: 0.06, n: 0.6, tex: 'GLASS', s: 3, soft: 0.4, hard: 0.7, chips: 'shard', sound: 'crackGlass', old: 'hitShell' },
  iron: { look: 11, c: [0.6, 0.64, 0.66], T: 0.0055, rag: 0.12, lip: 0.004, metal: 1, rough: 0.24, n: 0.35, tex: 'IRON', s: 9, soft: 0.2, hard: 1, hot: 1, chips: 'flake', sound: 'gougeMetal', old: 'hitMetal' },
  bronze: { look: 11, c: [0.92, 0.62, 0.3], T: 0.045, rag: 0.16, lip: 0.005, metal: 1, rough: 0.2, n: 0.4, tex: 'BRASS', s: 8, soft: 0.2, hard: 1, hot: 1, chips: 'flake', sound: 'gougeMetal', old: 'hitMetal' },
  slag: { look: 12, c: [0.05, 0.04, 0.035], T: 0.014, rag: 0.9, lip: 0, crack: 0.1, rough: 0.8, n: 2, tex: 'SLAG', s: 3, soft: 0.4, hard: 0.8, hot: 1, chips: 'stone', sound: 'crackStone', old: 'hitShell' },
  silt: { look: 13, c: [0.2, 0.19, 0.15], T: 0.5, rag: 0.8, lip: 0.004, rough: 0.98, n: 1, tex: 'SAND', s: 4, soft: 1.2, sound: 'cutCloth', old: 'hitCloth' },

  chalk: { look: 14, c: [0.9, 0.88, 0.82], T: 0.03, rag: 0.7, lip: 0, crack: 0.05, rough: 0.92, n: 1.5, tex: 'SAND', s: 22, soft: 0.5, hard: 0.55, chips: 'flake', sound: 'crackShell', old: 'hitShell' },
};




const INSIDE = {
  meat: { look: 0, fat: [0.8, 0.6, 0.38, 0.0036], flesh: [0.36, 0.034, 0.028], deep: [0.17, 0.014, 0.013, 0.05], bone: [0.72, 0.66, 0.52, 0.05], organ: [0.2, 0.035, 0.04], fibre: 1, rough: 0.26, sss: 0.5, coat: 0.8, n: 1.3, tex: 'FLESH', s: 8 },
  drowned: { look: 1, fat: [0.6, 0.56, 0.47, 0.0032], flesh: [0.33, 0.07, 0.085], deep: [0.14, 0.022, 0.034, 0.042], glow: [0.012, 0.004, 0.003], bone: [0.56, 0.6, 0.52, 0.056], organ: [0.13, 0.1, 0.15], fibre: 0.85, roe: 0.14, eggs: [0.95, 0.62, 0.3], eggGlow: 0.06, rough: 0.2, sss: 0.8, coat: 1, n: 1.2, tex: 'FLESH', s: 8 },
  blubber: { look: 2, fat: [0.86, 0.74, 0.52, 0.05], flesh: [0.42, 0.07, 0.06], deep: [0.2, 0.02, 0.02, 0.09], organ: [0.22, 0.04, 0.05], fibre: 0.7, rough: 0.2, sss: 0.9, coat: 1, n: 1.1, tex: 'SLIME', s: 5 },
  jelly: { look: 3, fat: [0.24, 0.42, 0.46, 0.014], flesh: [0.1, 0.24, 0.32], deep: [0.03, 0.1, 0.16, 0.05], glow: [0.03, 0.22, 0.34], rough: 0.08, sss: 1, coat: 1, n: 0.8, tex: 'MEMBRANE', s: 4 },
  hollow: { look: 4, fat: [0.02, 0.018, 0.016, 0.004], flesh: [0.004, 0.004, 0.004], deep: [0, 0, 0, 0.02], rough: 0.9, sss: 0, coat: 0, n: 0.5, tex: 'IRON', s: 6 },
  wood: { look: 5, fibre: 0.9, fat: [0.52, 0.36, 0.2, 0.02], flesh: [0.34, 0.19, 0.09], deep: [0.1, 0.05, 0.025, 0.06], rough: 0.7, sss: 0.1, coat: 0, n: 1.8, tex: 'WOOD', s: 3 },
  rope: { look: 6, fibre: 1, fat: [0.4, 0.31, 0.2, 0.02], flesh: [0.23, 0.17, 0.1], deep: [0.03, 0.022, 0.015, 0.06], rough: 0.9, sss: 0, coat: 0.1, n: 2, tex: 'ROPE', s: 8 },
  wax: { look: 7, fat: [0.85, 0.68, 0.42, 0.03], flesh: [0.72, 0.44, 0.2], deep: [0.4, 0.17, 0.06, 0.07], glow: [0.05, 0.02, 0.004], rough: 0.32, sss: 1, coat: 0.5, n: 0.7, tex: 'WAX', s: 4 },
  marrow: { look: 8, fat: [0.72, 0.6, 0.42, 0.012], flesh: [0.42, 0.08, 0.06], deep: [0.12, 0.012, 0.012, 0.05], rough: 0.4, sss: 0.5, coat: 0.7, n: 2, tex: 'MARROW', s: 9 },
  stone: { look: 9, fat: [0.3, 0.31, 0.3, 0.02], flesh: [0.22, 0.23, 0.23], deep: [0.1, 0.11, 0.11, 0.08], rough: 0.92, sss: 0, coat: 0, n: 2, tex: 'STONE', s: 3 },
  slag: { look: 10, fat: [0.05, 0.035, 0.03, 0.006], flesh: [0.1, 0.02, 0.008], deep: [0.3, 0.05, 0.01, 0.03], glow: [2.4, 0.5, 0.05], rough: 0.6, sss: 0, coat: 0, n: 1.8, tex: 'SLAG', s: 3 },
  silt: { look: 11, fat: [0.2, 0.19, 0.15, 0.02], flesh: [0.13, 0.125, 0.1], deep: [0.03, 0.03, 0.027, 0.05], rough: 1, sss: 0, coat: 0, n: 1, tex: 'SAND', s: 5 },
  light: { look: 12, fat: [0.4, 0.6, 0.62, 0.006], flesh: [0.2, 0.5, 0.55], deep: [0.1, 0.4, 0.5, 0.03], glow: [0.4, 2.0, 2.4], rough: 0.2, sss: 1, coat: 0.5, n: 0.5, tex: 'MEMBRANE', s: 4 },

  mantle: { look: 13, like: 'blubber', fat: [0.8, 0.76, 0.74, 0.003], flesh: [0.74, 0.7, 0.7], deep: [0.5, 0.42, 0.46, 0.05], organ: [0.16, 0.1, 0.13], fibre: 0.5, rough: 0.22, sss: 1, coat: 0.9, n: 0.6, tex: 'MEMBRANE', s: 6 },
};

const LAYER_IS = {
  STONE: 'stone', SAND: 'silt', BONE: 'bone', IRON: 'iron', BRASS: 'bronze', CLOTH: 'cloth', LEATHER: 'leather', SKIN: 'skin', SLIME: 'skin', REEF: 'shell',
  WOOD: 'wood', NACRE: 'shell', MAIL: 'iron', KELP: 'leather', ROPE: 'rope', FLESH: 'flesh', GLASS: 'glass', FISHSKIN: 'leather', WAX: 'wax', TAR: 'tar', GILT: 'wood',
  BARNACLE: 'shell', NET: 'rope', SLAG: 'slag', SOOT: 'stone', VELVET: 'cloth', WOOL: 'cloth', IVORY: 'bone', MARROW: 'bone', MOSS: 'leather', LEAF: 'leather',
  OILSKIN: 'cloth', SILVER: 'bronze', MEMBRANE: 'flesh', PLASTER: 'stone', SCALE: 'skin', LIME: 'stone', STEEL: 'iron', SINTER: 'stone', BARK: 'wood', SALT: 'stone',
};

const MADE_OF = {
  skin: ['drowned', 'brine'], flesh: ['drowned', 'brine'], bone: ['marrow', 'blood'], shell: ['jelly', 'brine'], wood: ['wood', 'tar'], rope: ['rope', 'water'],
  wax: ['wax', 'wax'], tar: ['drowned', 'tar'], stone: ['stone', 'dust'], glass: ['light', 'light'], iron: ['hollow', 'water'], bronze: ['hollow', 'water'], slag: ['slag', 'slag'], silt: ['silt', 'silt'],
};

const GoreTable = {
  d: new Float32Array(GORE_W * GORE_H * 4),
  lo: 0,
  hi: GORE_H,
  new_: new Uint8Array(GORE_H).fill(1),
  next: GORE_LINES + 2,
  used: new Uint8Array(GORE_LINES),
  rows: {},
  tex: null,
  touch(r) {
    this.new_[r] = 1;
    if (r < this.lo) this.lo = r;
    if (r >= this.hi) this.hi = r + 1;
  },
  take() {
    for (let i = 0; i < GORE_LINES; i++)
      if (!this.used[i]) {
        this.used[i] = 1;
        return i;
      }
    return -1;
  },
  free(i) {
    if (i >= 0) this.used[i] = 0;
  },
  put(r, i, a, b, c, d) {
    const o = (r * GORE_W + i) * 4,
      t = this.d;
    t[o] = a;
    t[o + 1] = b;
    t[o + 2] = c;
    t[o + 3] = d;
  },
  row(key, fill) {

    if (this.rows[key] === undefined) {
      const r = this.next < GORE_H - 1 ? this.next++ : GORE_H - 1;
      this.rows[key] = r;
      fill(r);
      this.touch(r);
    }
    return this.rows[key];
  },
  outer(m) {
    const o = typeof m === 'string' ? MATTER[m] || MATTER.skin : m,
      key = 'o' + (typeof m === 'string' ? m : JSON.stringify(m));
    return this.row(key, r => {
      this.put(r, 0, o.c[0], o.c[1], o.c[2], o.T);
      this.put(r, 1, o.rag, o.lip || 0, o.look || 0, o.crack || 0);
      this.put(r, 2, o.n, o.metal || 0, o.rough, max(0, LAYERS.indexOf(o.tex)));
      this.put(r, 3, o.live || 0, o.hard || 0, o.soft || 0, o.s);
    });
  },
  inner(m, sp) {
    const base = typeof m === 'string' ? { is: m } : m,
      o = { ...INSIDE[base.is || 'meat'], ...base };
    return this.row('i' + JSON.stringify(base) + sp.is + sp.op, r => {
      const D = INSIDE[base.is || 'meat'],
        g = o.glow || [0, 0, 0],
        e = o.eggs || [0.9, 0.6, 0.3],
        q = o.organ || o.deep;
      this.put(r, 0, o.fat[0], o.fat[1], o.fat[2], o.fat[3] === undefined ? D.fat[3] : o.fat[3]);
      this.put(r, 1, o.flesh[0], o.flesh[1], o.flesh[2], o.n);
      this.put(r, 2, o.deep[0], o.deep[1], o.deep[2], o.deep[3] === undefined ? D.deep[3] : o.deep[3]);
      this.put(r, 3, g[0], g[1], g[2], max(0, LAYERS.indexOf(o.tex)));
      this.put(r, 4, o.rough, o.sss, o.coat, o.s);
      this.put(r, 5, o.roe || 0, sp.op === undefined ? 0.9 : sp.op, sp.rough || 0.1, o.fibre || 0);
      const bo = o.bone || [0.7, 0.64, 0.5, 0];
      this.put(r, 8, bo[0], bo[1], bo[2], bo[3]);
      this.put(r, 6, e[0], e[1], e[2], o.eggGlow || 0);
      const c = sp.c2 || [0, 0, 0, 0];
      this.put(r, 7, c[0], c[1], c[2], c[3] === undefined ? 1 : c[3]);
      this.put(r, 9, o.look || 0, sp.dry === undefined ? 40 : sp.dry, sp.hot || 0, sp.dust || 0);
      this.put(r, 10, q[0], q[1], q[2], 0);
      const w = o.own || [0, 0, 0, 0],
        v = o.beat || [0, 1];
      this.put(r, 11, w[0], w[1], w[2], w[3] === undefined ? 0.6 : w[3]);
      this.put(r, 12, v[0] * 0.2, v[1] * 0.25, v[2] || 0.012, 0);
    });
  },
  upload() {
    if (!this.tex) {
      this.tex = texture({ w: GORE_W, h: GORE_H, ifmt: gl.RGBA32F, filter: gl.NEAREST });
      this.lo = 0;
      this.hi = GORE_H;
      this.new_.fill(1);
    }
    if (this.hi > this.lo) {
      gl.activeTexture(gl.TEXTURE15);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      for (let r = this.lo; r < this.hi; r++) {
        if (!this.new_[r]) continue;
        let e = r;
        while (e < this.hi && this.new_[e]) this.new_[e++] = 0;
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, r, GORE_W, e - r, gl.RGBA, gl.FLOAT, this.d, r * GORE_W * 4);
        r = e;
      }
      this.lo = GORE_H;
      this.hi = 0;
    }
    return this.tex;
  },
};

LAYERS.forEach((l, i) => {
  const m = MATTER[LAYER_IS[l] || 'skin'];
  GoreTable.put(GORE_LINES, i, m.look, m.live || 0, m.metal || 0, 0);
});

function anPositions(u16, n, h, lo, k, out) {
  for (let i = 0, o = 0, p = 0; i < n; i++, o += h, p += 3) {
    out[p] = lo[0] + u16[o] * k;
    out[p + 1] = lo[1] + u16[o + 1] * k;
    out[p + 2] = lo[2] + u16[o + 2] * k;
  }
}
function anNormals(i16, n, h, out) {
  for (let i = 0, o = 4, p = 0; i < n; i++, o += h, p += 3) {
    let x = i16[o] / 32767,
      y = i16[o + 1] / 32767;
    const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1);
      y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1);
      x = a;
    }
    const l = 127 / Math.sqrt(x * x + y * y + z * z);
    out[p] = x * l;
    out[p + 1] = y * l;
    out[p + 2] = z * l;
  }
}
function anDominant(u8, n, st, out) {
  let nb = 0;
  for (let i = 0, o = 20; i < n; i++, o += st) {
    let b = u8[o],
      w = u8[o + 4];
    for (let k = 1; k < 4; k++)
      if (u8[o + 4 + k] > w) {
        w = u8[o + 4 + k];
        b = u8[o + k];
      }
    out[i] = b;
    if (b >= nb) nb = b + 1;
  }
  return nb;
}
function anRoot(p, a) {
  while (p[a] !== a) {
    p[a] = p[p[a]];
    a = p[a];
  }
  return a;
}
function anJoin(ix, k, p) {
  for (let i = 0; i < k; i += 3) {
    const a = anRoot(p, ix[i]),
      b = anRoot(p, ix[i + 1]),
      c = anRoot(p, ix[i + 2]);
    if (a !== b) p[a] = b;
    if (c !== b) p[c] = b;
  }
}
function anIslands(ix, k, n, out, ring) {

  const p = new Uint32Array(n),
    id = new Int32Array(n).fill(-1);
  for (let i = 0; i < n; i++) p[i] = i;
  anJoin(ix, k, p);
  if (ring)
    for (let i = 0; i < n; i++) {
      if (ring[i] === i) continue;
      const a = anRoot(p, i),
        b = anRoot(p, ring[i]);
      if (a !== b) p[a] = b;
    }
  let c = 0;
  for (let i = 0; i < n; i++) {
    const r = anRoot(p, i);
    if (id[r] < 0) id[r] = c++;
    out[i] = id[r];
  }
  return c;
}
function anSort(ix, nt, dom, at, w, tb) {
  for (let t = 0; t < nt; t++) at[dom[ix[t * 3]] + 1]++;
  for (let b = 1; b < at.length; b++) at[b] += at[b - 1];
  for (let b = 0; b < w.length; b++) w[b] = at[b];
  for (let t = 0; t < nt; t++) tb[w[dom[ix[t * 3]]]++] = t * 3;
}
function anBalls(ix, k, dom, P, nb, L, H) {
  for (let i = 0; i < k; i += 3) {
    const b = dom[ix[i]] * 3;
    for (let c = 0; c < 3; c++) {
      const v = ix[i + c] * 3,
        x = P[v],
        y = P[v + 1],
        z = P[v + 2];
      if (x < L[b]) L[b] = x;
      if (y < L[b + 1]) L[b + 1] = y;
      if (z < L[b + 2]) L[b + 2] = z;
      if (x > H[b]) H[b] = x;
      if (y > H[b + 1]) H[b + 1] = y;
      if (z > H[b + 2]) H[b + 2] = z;
    }
  }
}


const CUT = 32;
function anRuns(ix, tb, to, nb, P, at) {
  for (let b = 0; b < nb; b++) at[b + 1] = at[b] + Math.ceil((to[b + 1] - to[b]) / CUT);
  const B = new Float32Array(at[nb] * 6);
  for (let b = 0; b < nb; b++)
    for (let j = to[b], o = at[b] * 6; j < to[b + 1]; j += CUT, o += 6) {
      B[o] = B[o + 1] = B[o + 2] = Infinity;
      B[o + 3] = B[o + 4] = B[o + 5] = -Infinity;
      for (let e = Math.min(to[b + 1], j + CUT), i = j; i < e; i++)
        for (let c = 0; c < 3; c++) {
          const v = ix[tb[i] + c] * 3;
          for (let a = 0; a < 3; a++) {
            const x = P[v + a];
            if (x < B[o + a]) B[o + a] = x;
            if (x > B[o + 3 + a]) B[o + 3 + a] = x;
          }
        }
    }
  return B;
}



function anBoxes(P, n) {
  const B = new Float32Array(Math.ceil(n / 64) * 6);
  for (let i = 0, o = 0; i < n; i += 64, o += 6)
    for (let a = 0; a < 3; a++) {
      let lo = Infinity,
        hi = -Infinity;
      for (let e = Math.min(n, i + 64) * 3, p = i * 3 + a; p < e; p += 3) {
        if (P[p] < lo) lo = P[p];
        if (P[p] > hi) hi = P[p];
      }
      B[o + a] = lo;
      B[o + 3 + a] = hi;
    }
  return B;
}


function anBlockBones(u8, n, st) {
  const B = new Uint32Array(Math.ceil(n / 64) * 8);
  for (let i = 0, o = 20; i < n; i++, o += st)
    for (let k = 0; k < 4; k++)
      if (u8[o + 4 + k]) {
        const b = u8[o + k];
        B[(i >> 6) * 8 + (b >> 5)] |= 1 << (b & 31);
      }
  return B;
}
function anTriBlocks(ix, k) {
  const T = new Uint32Array(Math.ceil(k / 192) * 2);
  for (let t = 0, r = 0; t < k; t += 192, r += 2) {
    let lo = 0xffffffff,
      hi = 0;
    for (let e = Math.min(k, t + 192), i = t; i < e; i++) {
      const v = ix[i];
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    T[r] = lo >> 6;
    T[r + 1] = hi >> 6;
  }
  return T;
}
function anBoxD(B, o, x, y, z) {
  const dx = x < B[o] ? B[o] - x : x > B[o + 3] ? x - B[o + 3] : 0,
    dy = y < B[o + 1] ? B[o + 1] - y : y > B[o + 4] ? y - B[o + 4] : 0,
    dz = z < B[o + 2] ? B[o + 2] - z : z > B[o + 5] ? z - B[o + 5] : 0;
  return dx * dx + dy * dy + dz * dz;
}
function anNear(P, dom, n, x, y, z, bone, BX) {
  let b = 0,
    bd = 1e9;
  for (let i = 0, p = 0; i < n; i++, p += 3) {
    if (BX && !(i & 63) && anBoxD(BX, (i >> 6) * 6, x, y, z) >= bd) {
      i += 63;
      p += 189;
      continue;
    }
    if (bone >= 0 && dom[i] !== bone) continue;
    const dx = P[p] - x,
      dy = P[p + 1] - y,
      dz = P[p + 2] - z,
      d = dx * dx + dy * dy + dz * dz;
    if (d < bd) {
      bd = d;
      b = i;
    }
  }
  return b;
}

function anThick(ix, k, P, isl, ni) {
  const V = new Float64Array(ni + 1),
    A = new Float64Array(ni + 1),
    C = new Float64Array((ni + 1) * 3),
    T = new Float32Array(ni + 1);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < k; i += 3) {
      const a = ix[i] * 3,
        b = ix[i + 1] * 3,
        c = ix[i + 2] * 3,
        x = P[a],
        y = P[a + 1],
        z = P[a + 2],
        ux = P[b] - x,
        uy = P[b + 1] - y,
        uz = P[b + 2] - z,
        vx = P[c] - x,
        vy = P[c + 1] - y,
        vz = P[c + 2] - z,
        nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx,
        j = isl[ix[i]],
        o = j * 3;
      if (pass) V[j] += ((x - C[o]) * nx + (y - C[o + 1]) * ny + (z - C[o + 2]) * nz) / 6;
      else {
        const q = Math.sqrt(nx * nx + ny * ny + nz * nz) / 2;
        A[j] += q;
        C[o] += (x + (ux + vx) / 3) * q;
        C[o + 1] += (y + (uy + vy) / 3) * q;
        C[o + 2] += (z + (uz + vz) / 3) * q;
      }
    }
    if (!pass) for (let j = 0; j <= ni; j++) for (let c = 0; c < 3; c++) C[j * 3 + c] /= A[j] || 1;
  }
  for (let j = 0; j <= ni; j++) T[j] = A[j] > 0 ? Math.max(0.002, (2 * Math.abs(V[j])) / A[j]) : 1;
  return T;
}
class Anatomy {
  constructor(mesh) {
    const d = mesh.cpu,
      n = (this.n = d.n);
    this.d = d;
    this.u8 = new Uint8Array(d.ab);
    CarveMesh.w16(this.u8);
    CarveMesh.w32(this.u8);
    this.pos = new Float32Array(n * 3);
    this.nrm = new Int8Array(n * 3);
    this.dom = new Uint8Array(n);
    this.isl = null;
  }

  *steps() {
    const { d, n } = this,
      st = d.st,
      nt = (d.k / 3) | 0;
    anPositions(new Uint16Array(d.ab), n, st >> 1, d.lo, d.ext / 65535, this.pos);
    this.box = anBoxes(this.pos, n);
    yield;
    anNormals(new Int16Array(d.ab), n, st >> 1, this.nrm);
    yield;
    const nb = (this.nb = anDominant(this.u8, n, st, this.dom));
    yield;

    this.to = new Uint32Array(nb + 1);
    this.tb = new Uint32Array(nt);
    anSort(d.ix, nt, this.dom, this.to, new Uint32Array(nb), this.tb);
    yield;
    this.ball = new Float32Array(nb * 4);
    const L = new Float32Array(nb * 3).fill(1e9),
      H = new Float32Array(nb * 3).fill(-1e9);
    anBalls(d.ix, d.k, this.dom, this.pos, nb, L, H);
    for (let b = 0; b < nb; b++) {
      const o = b * 3;
      if (H[o] < L[o]) continue;
      for (let c = 0; c < 3; c++) this.ball[b * 4 + c] = (L[o + c] + H[o + c]) / 2;
      this.ball[b * 4 + 3] = hyp(H[o] - L[o], H[o + 1] - L[o + 1], H[o + 2] - L[o + 2]) / 2 + 0.01;
    }
    this.runAt = new Uint32Array(nb + 1);
    this.runs = anRuns(d.ix, this.tb, this.to, nb, this.pos, this.runAt);
    this.vb = anBlockBones(this.u8, n, st);
    this.tr = anTriBlocks(d.ix, d.k);
    this.tr2 = d.k2 ? anTriBlocks(d.ix2, d.k2) : null;
    this.none = new Uint8Array(n);
    yield;
    this.rehearse();
    yield;
    this.twins();
    yield;
    this.islands();
    yield;
    if (n < 60000) this.web();
  }



  rehearse() {
    const L = gEdgeL,
      a = this.ball;
    for (let b = 0; b < this.nb; b++) {
      if (this.to[b + 1] === this.to[b]) continue;
      const g = b * 4,
        r = a[g + 3];
      for (let way = 0; way < 3; way++) {
        const K = way ? 6 : 1,
          dx = way === 1 ? 0.2 : 1,
          dy = way === 1 ? 1 : 0.3,
          dz = way === 2 ? 1 : 0.1,
          l = Math.sqrt(dx * dx + dy * dy + dz * dz),

          mx = dy,
          my = -dx,
          ml = Math.sqrt(mx * mx + my * my),
          nx = (-dz * dx) / l / ml,
          ny = (-dz * dy) / l / ml,
          nz = (dx * dx + dy * dy) / l / ml;
        for (let k = 0; k < K; k++) {
          const o = k * 6,
            u = ((k + 0.5) / K - 0.5) * r * 0.6;
          L[o] = a[g] - (dx / l) * r * 1.5 + (mx / ml) * u;
          L[o + 1] = a[g + 1] - (dy / l) * r * 1.5 + (my / ml) * u;
          L[o + 2] = a[g + 2] - (dz / l) * r * 1.5;
          L[o + 3] = a[g] + (dx / l) * r * 1.5 + (mx / ml) * u;
          L[o + 4] = a[g + 1] + (dy / l) * r * 1.5 + (my / ml) * u;
          L[o + 5] = a[g + 2] + (dz / l) * r * 1.5;
          gHu[k] = 2;
          gHo[k] = -1;
        }
        cutTriangles(this.pos, this.d.ix, this.tb, this.to[b], this.to[b + 1], L, K, nx, ny, nz, nx * L[3] + ny * L[4] + nz * L[5], 0.004, b, this.none, this.runs, this.runAt[b] * 6);
      }
    }
  }
  islands() {
    if (!this.isl) {
      this.isl = new Uint16Array(this.n);
      this.ni = anIslands(this.d.ix, this.d.k, this.n, this.isl, this.twins());
      this.thick = anThick(this.d.ix, this.d.k, this.pos, this.isl, this.ni);
    }
    return this.isl;
  }



  twins() {
    if (this.ring) return this.ring;
    const { n, pos: P, nrm: N } = this,
      m = (1 << Math.ceil(Math.log2(n * 2 + 2))) - 1,
      T = new Int32Array(m + 1).fill(-1),
      G = (this.ring = new Uint32Array(n)),
      H = (this.hard = new Uint8Array(n));
    let any = false;
    for (let i = 0; i < n; i++) {
      const p = i * 3;
      let k = (Math.imul((P[p] * 65536) | 0, 0x9e3779b1) ^ Math.imul((P[p + 1] * 65536) | 0, 0x85ebca77) ^ Math.imul((P[p + 2] * 65536) | 0, 0xc2b2ae3d)) >>> 0;
      G[i] = i;
      for (k = (k ^ (k >>> 15)) & m; ; k = (k + 1) & m) {
        const j = T[k];
        if (j < 0) {
          T[k] = i;
          break;
        }
        const q = j * 3;
        if (P[q] !== P[p] || P[q + 1] !== P[p + 1] || P[q + 2] !== P[p + 2]) continue;
        G[i] = G[j];
        G[j] = i;
        if (N[q] * N[p] + N[q + 1] * N[p + 1] + N[q + 2] * N[p + 2] < 15700) H[i] = any = 1;
        break;
      }
    }
    if (any) for (let i = 0; i < n; i++) if (H[i]) for (let t = G[i]; !H[t]; t = G[t]) H[t] = 1;
    return G;
  }

  web() {
    if (this.wo) return;
    const { n, d } = this,
      ix = d.ix,
      k = d.k,
      o = (this.wo = new Uint32Array(n + 1));
    for (let i = 0; i < k; i++) o[ix[i] + 1] += 2;
    for (let i = 0; i < n; i++) o[i + 1] += o[i];
    const w = o.slice(),
      l = (this.wl = n > 65535 ? new Uint32Array(k * 2) : new Uint16Array(k * 2));
    for (let i = 0; i < k; i += 3) {
      const a = ix[i],
        b = ix[i + 1],
        c = ix[i + 2];
      l[w[a]++] = b;
      l[w[a]++] = c;
      l[w[b]++] = c;
      l[w[b]++] = a;
      l[w[c]++] = a;
      l[w[c]++] = b;
    }

    const G = this.twins();
    let more = 0;
    for (let i = 0; i < n; i++) for (let t = G[i]; t !== i; t = G[t]) more += o[t + 1] - o[t] + 1;
    if (!more) return;
    const O = new Uint32Array(n + 1),
      M = new l.constructor(l.length + more);
    let e = 0;
    for (let i = 0; i < n; i++) {
      for (let j = o[i]; j < o[i + 1]; j++) M[e++] = l[j];
      for (let t = G[i]; t !== i; t = G[t]) {
        M[e++] = t;
        for (let j = o[t]; j < o[t + 1]; j++) M[e++] = l[j];
      }
      O[i + 1] = e;
    }
    this.wo = O;
    this.wl = M;
  }

  static of(mesh) {
    if (!mesh.anat && mesh.cpu) {
      const a = new Anatomy(mesh);
      for (const _ of a.steps());
      mesh.anat = a;
    }
    return mesh.anat || null;
  }

  static soon(mesh) {
    if (mesh.anat || !mesh.cpu) return true;
    if (typeof Work === 'undefined' || !Work.add) return !!Anatomy.of(mesh);
    if (!mesh.anatJob) {
      const a = new Anatomy(mesh);
      mesh.anatJob = Work.add(a.steps()).then(() => (mesh.anat = mesh.anat || a));
    }
    return false;
  }
}



const SWEEP = 40,
  gEdge = new Float64Array(SWEEP * 6),
  gEdgeL = new Float64Array(SWEEP * 6),
  gHu = new Float64Array(SWEEP),
  gHo = new Float64Array(SWEEP),
  gHb = new Int32Array(SWEEP),
  gHt = new Int32Array(SWEEP),
  gHv = new Float64Array(SWEEP),
  gHw = new Float64Array(SWEEP);
function edgeToBone(B, o, K, S, L) {
  const a = B[o],
    b = B[o + 1],
    c = B[o + 2],
    tx = B[o + 3],
    d = B[o + 4],
    e = B[o + 5],
    f = B[o + 6],
    ty = B[o + 7],
    g = B[o + 8],
    h = B[o + 9],
    i = B[o + 10],
    tz = B[o + 11],
    s = 1 / (a * a + d * d + g * g || 1);
  for (let k = 0; k < K * 2; k++) {
    const x = S[k * 3] - tx,
      y = S[k * 3 + 1] - ty,
      z = S[k * 3 + 2] - tz;
    L[k * 3] = (a * x + d * y + g * z) * s;
    L[k * 3 + 1] = (b * x + e * y + h * z) * s;
    L[k * 3 + 2] = (c * x + f * y + i * z) * s;
  }
}
function edgeNear(S, K, x, y, z, r) {

  for (let k = 0; k < K; k++) {
    const o = k * 6,
      dx = S[o + 3] - S[o],
      dy = S[o + 4] - S[o + 1],
      dz = S[o + 5] - S[o + 2],
      px = x - S[o],
      py = y - S[o + 1],
      pz = z - S[o + 2];
    let u = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz + 1e-9);
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    const ex = px - dx * u,
      ey = py - dy * u,
      ez = pz - dz * u;
    if (ex * ex + ey * ey + ez * ez < r * r) return true;
  }
  return false;
}








const gEd = new Float64Array(SWEEP * 3),
  gEi = new Float64Array(SWEEP * 4),
  gKs = new Uint8Array(SWEEP),
  CUT_PAD = (512 * Number.EPSILON) / 1e-13;
function cutTriangles(P, ix, tb, from, to, L, K, nx, ny, nz, nd, mar, bone, skip, RB, ro) {
  let lx = Infinity,
    ly = Infinity,
    lz = Infinity,
    hx = -Infinity,
    hy = -Infinity,
    hz = -Infinity;
  for (let k = 0; k < K; k++) {
    const o = k * 6,
      e = k * 3;
    gEd[e] = L[o + 3] - L[o];
    gEd[e + 1] = L[o + 4] - L[o + 1];
    gEd[e + 2] = L[o + 5] - L[o + 2];
    gEi[k * 4] = 1 / gEd[e];
    gEi[k * 4 + 1] = 1 / gEd[e + 1];
    gEi[k * 4 + 2] = 1 / gEd[e + 2];
    gEi[k * 4 + 3] = Math.max(Math.abs(gEd[e]), Math.abs(gEd[e + 1]), Math.abs(gEd[e + 2]));
    gKs[k] = k;
    for (let c = o; c < o + 6; c += 3) {
      const x = L[c],
        y = L[c + 1],
        z = L[c + 2];
      if (x < lx) lx = x;
      if (x > hx) hx = x;
      if (y < ly) ly = y;
      if (y > hy) hy = y;
      if (z < lz) lz = z;
      if (z > hz) hz = z;
    }
  }
  lx -= 0.002;
  ly -= 0.002;
  lz -= 0.002;
  hx += 0.002;
  hy += 0.002;
  hz += 0.002;
  const cx = nx < 0 ? 3 : 0,
    cy = ny < 0 ? 4 : 1,
    cz = nz < 0 ? 5 : 2;
  let nk = K;
  for (let j = from; j < to; j++) {
    if (RB && (j - from) % CUT === 0) {
      const q = ro + ((j - from) / CUT) * 6,
        ax = RB[q],
        ay = RB[q + 1],
        az = RB[q + 2],
        bx = RB[q + 3],
        by = RB[q + 4],
        bz = RB[q + 5];
      nk = 0;
      if (
        !(
          nx * RB[q + cx] + ny * RB[q + cy] + nz * RB[q + cz] - nd > mar ||
          nx * RB[q + 3 - cx] + ny * RB[q + 5 - cy] + nz * RB[q + 7 - cz] - nd < -mar ||
          bx < lx ||
          ax > hx ||
          by < ly ||
          ay > hy ||
          bz < lz ||
          az > hz
        )
      ) {
        const h = Math.max(bx - ax, by - ay, bz - az);
        for (let k = 0; k < K; k++) {
          const e = k * 6,
            i = k * 4,
            x0 = ax - L[e],
            x1 = bx - L[e],
            y0 = ay - L[e + 1],
            y1 = by - L[e + 1],
            z0 = az - L[e + 2],
            z1 = bz - L[e + 2],
            g = Math.max(Math.abs(x0), Math.abs(x1), Math.abs(y0), Math.abs(y1), Math.abs(z0), Math.abs(z1)),
            pad = CUT_PAD * h * h * gEi[i + 3] * g + 1e-10 * (1 + g + gEi[i + 3]),


            tx0 = (x0 - pad) * gEi[i],
            tx1 = (x1 + pad) * gEi[i],
            ty0 = (y0 - pad) * gEi[i + 1],
            ty1 = (y1 + pad) * gEi[i + 1],
            tz0 = (z0 - pad) * gEi[i + 2],
            tz1 = (z1 + pad) * gEi[i + 2];
          if (Math.max(0, Math.min(tx0, tx1), Math.min(ty0, ty1), Math.min(tz0, tz1)) > Math.min(1, Math.max(tx0, tx1), Math.max(ty0, ty1), Math.max(tz0, tz1))) continue;
          gKs[nk++] = k;
        }
      }
      if (!nk) {
        j += CUT - 1;
        continue;
      }
    }
    const t = tb[j],
      i0 = ix[t] * 3,
      i1 = ix[t + 1] * 3,
      i2 = ix[t + 2] * 3,
      x0 = P[i0],
      y0 = P[i0 + 1],
      z0 = P[i0 + 2],
      x1 = P[i1],
      y1 = P[i1 + 1],
      z1 = P[i1 + 2],
      x2 = P[i2],
      y2 = P[i2 + 1],
      z2 = P[i2 + 2],
      d0 = nx * x0 + ny * y0 + nz * z0 - nd,
      d1 = nx * x1 + ny * y1 + nz * z1 - nd,
      d2 = nx * x2 + ny * y2 + nz * z2 - nd;
    if ((d0 > mar && d1 > mar && d2 > mar) || (d0 < -mar && d1 < -mar && d2 < -mar)) continue;
    if (skip && skip[ix[t]]) continue;
    if (
      (x0 < lx && x1 < lx && x2 < lx) ||
      (x0 > hx && x1 > hx && x2 > hx) ||
      (y0 < ly && y1 < ly && y2 < ly) ||
      (y0 > hy && y1 > hy && y2 > hy) ||
      (z0 < lz && z1 < lz && z2 < lz) ||
      (z0 > hz && z1 > hz && z2 > hz)
    )
      continue;
    const ax = x1 - x0,
      ay = y1 - y0,
      az = z1 - z0,
      bx = x2 - x0,
      by = y2 - y0,
      bz = z2 - z0;
    for (let s = 0; s < nk; s++) {
      const k = gKs[s],
        o = k * 6,
        e = k * 3,
        ox = L[o] - x0,
        oy = L[o + 1] - y0,
        oz = L[o + 2] - z0,
        dx = gEd[e],
        dy = gEd[e + 1],
        dz = gEd[e + 2],
        px = dy * bz - dz * by,
        py = dz * bx - dx * bz,
        pz = dx * by - dy * bx,
        det = ax * px + ay * py + az * pz;
      if (det < 1e-13 && det > -1e-13) continue;
      const id = 1 / det,
        u = (ox * px + oy * py + oz * pz) * id;
      if (u < 0 || u > 1) continue;
      const qx = oy * az - oz * ay,
        qy = oz * ax - ox * az,
        qz = ox * ay - oy * ax,
        v = (dx * qx + dy * qy + dz * qz) * id;
      if (v < 0 || u + v > 1) continue;
      const w = (bx * qx + by * qy + bz * qz) * id;
      if (w < 0 || w > 1) continue;
      if (det > 0) {
        if (w < gHu[k]) {
          gHu[k] = w;
          gHb[k] = bone;
          gHt[k] = t;
          gHv[k] = u;
          gHw[k] = v;
        }
      } else if (w > gHo[k]) gHo[k] = w;
    }
  }
}

class Hide {
  constructor(foe, act, def) {
    this.foe = foe;
    this.act = act;
    this.mesh = act.mesh;
    this.def = def;
    this.an = Anatomy.of(act.mesh);
    this.line = GoreTable.take();
    this.on = false;
    this.n = 0;
    this.w = [];
    for (let i = 0; i < WOUND_MAX; i++) this.w.push(new Wound(this, i));
    this.inner = GoreTable.inner(def.inside, def.blood);
    this.bruise = def.bruise || [0.62, 0.5, 0.55];
    this.dm = null;
    this.gone = null;
    this.k = this.k2 = this.k4 = this.k5 = 0;
    this.v0 = 1e9;
    this.v1 = 0;
  }

  prepare() {
    if (this.dm) return;
    const n = this.an.n,
      m = this.mesh;
    this.dm = new Uint8Array(n * 8);
    this.ds = new Int8Array(this.dm.buffer);
    this.vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.dm, gl.DYNAMIC_DRAW);
    this.vao = this.dress(m.mkvao(null, null, 0));
    this.vao2 = m.k2 ? this.dress(m.mkvao(null, null, 1)) : null;
  }
  dress(v) {
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.enableVertexAttribArray(10);
    gl.enableVertexAttribArray(11);
    gl.vertexAttribPointer(10, 4, gl.BYTE, true, 8, 0);
    gl.vertexAttribPointer(11, 4, gl.UNSIGNED_BYTE, true, 8, 4);
    gl.bindVertexArray(null);
    return v;
  }
  touched(a, b) {
    if (a < this.v0) this.v0 = a;
    if (b > this.v1) this.v1 = b;
  }
  flush() {
    if (this.v1 <= this.v0 || R.frame - (this.sentAt || -9) < 4) return;
    this.sentAt = R.frame;
    const A = this.dm,
      at = A.byteOffset,
      a = this.v0 * 2,
      b = min(A.byteLength >> 2, this.v1 * 2);
    this.v0 = 1e9;
    this.v1 = 0;
    if (!this.now_ || this.now_.buffer !== A.buffer) {
      this.now_ = new Uint32Array(A.buffer, at, A.byteLength >> 2);
      this.was_ = null;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    if (!this.was_) {
      this.was_ = this.now_.slice();
      return void gl.bufferSubData(gl.ARRAY_BUFFER, 0, A);
    }

    const N = this.now_,
      O = this.was_;
    let from = -1,
      to = -1,
      n = 0;
    const go = () => (n++, gl.bufferSubData(gl.ARRAY_BUFFER, from * 4, N, from, to - from));
    for (let i = a & ~255; i < b; i += 256) {
      const e = min(N.length, i + 256);
      let k = i;
      while (k < e && N[k] === O[k]) k++;
      if (k === e) continue;
      for (; k < e; k++) O[k] = N[k];
      if (from >= 0 && i - to > (n < 4 ? 1024 : 1e9)) (go(), (from = i));
      else if (from < 0) from = i;
      to = e;
    }
    if (from >= 0) go();
  }

  bind(p) {
    const b = this.spill;
    p.set('uGT', GoreTable.tex || GoreTable.upload()).set('uGR', this.line).set('uGN', this.n);
    const j = this.jolt;
    if (j && j.t < 0.7) p.set('uGS', j.p[0], j.p[1], j.p[2], j.t).set('uGJ', j.d[0], j.d[1], j.d[2], j.k);
    else p.set('uGJ', 0, 0, 0, 0);
    p.set('uGE', this.ember || 0);
    p.set('uGB', b.col[0], b.col[1], b.col[2], b.glow).set('uGC', this.bruise[0], this.bruise[1], this.bruise[2], this.inner);
  }
  draw(vao, n, lod) {
    if (this.open !== undefined && Program.cur.u.uGV) Program.cur.set('uGV', lod ? 0 : this.open);
    if (this.k) {

      const l = lod && this.k2,
        far = l && lod > 1 && this.k4,
        last = far && lod > 3 && this.k5,
        k = last || far || (l ? this.k2 : this.k);
      gl.bindVertexArray(l ? this.cut2 : this.cut);
      Mesh.tris += k / 3;
      gl.drawElements(gl.TRIANGLES, k, this.mesh.itype, (last ? this.k2 + this.k4 : far ? this.k2 : 0) * (this.mesh.itype === gl.UNSIGNED_INT ? 4 : 2));
      if (lod > 2) return;
      if (this.extra) this.open_();
      return;
    }
    this.mesh.draw(lod && this.mesh.k2 ? this.vao2 : this.vao, n, lod);
    if (!lod && this.extra && this.extra.length) this.open_();
  }

  open_() {
    if (this.pack) this.pack.draw();
  }
  free() {
    GoreTable.free(this.line);
    this.line = -1;
    if (this.act.wnd === this) this.act.wnd = null;
    if (!this.dm) return;
    for (const v of [this.vao, this.vao2, this.cut, this.cut2]) if (v) gl.deleteVertexArray(v);
    for (const b of [this.vb, this.cutB, this.cutB2]) if (b) gl.deleteBuffer(b);
    for (const x of this.extra || []) Gash.lose(x);
    this.extra = null;
    if (this.pack) this.pack.free();
    this.pack = null;
    this.dm = null;
  }
  get spill() {
    return this.smear || this.def.blood;
  }

  at(b) {
    return (this.act.row * MAXB + b) * 12;
  }
  toWorld(b, p, out = [0, 0, 0]) {
    const B = R.bones,
      o = this.at(b);
    const x = p[0],
      y = p[1],
      z = p[2];
    out[0] = B[o] * x + B[o + 1] * y + B[o + 2] * z + B[o + 3];
    out[1] = B[o + 4] * x + B[o + 5] * y + B[o + 6] * z + B[o + 7];
    out[2] = B[o + 8] * x + B[o + 9] * y + B[o + 10] * z + B[o + 11];
    return out;
  }
  turnWorld(b, v, out = [0, 0, 0]) {
    const B = R.bones,
      o = this.at(b);
    const x = v[0],
      y = v[1],
      z = v[2];
    out[0] = B[o] * x + B[o + 1] * y + B[o + 2] * z;
    out[1] = B[o + 4] * x + B[o + 5] * y + B[o + 6] * z;
    out[2] = B[o + 8] * x + B[o + 9] * y + B[o + 10] * z;
    return out;
  }
  turnBind(b, v, out = [0, 0, 0]) {
    const B = R.bones,
      o = this.at(b);
    const x = v[0],
      y = v[1],
      z = v[2];
    out[0] = B[o] * x + B[o + 4] * y + B[o + 8] * z;
    out[1] = B[o + 1] * x + B[o + 5] * y + B[o + 9] * z;
    out[2] = B[o + 2] * x + B[o + 6] * y + B[o + 10] * z;
    return out;
  }

  matterAt(v, bone = this.an.dom[v], p = this.an.pos.subarray(v * 3, v * 3 + 3)) {
    const w = this.def.where,
      l = LAYERS[this.an.u8[v * this.an.d.st + 7] & 63];
    return (w && ((w.at && w.at(p)) || (w.bone && w.bone[bone]) || (w.layer && w.layer[l]))) || LAYER_IS[l] || 'skin';
  }
  matter(t, bone, p) {
    return this.matterAt(this.an.d.ix[t], bone, p);
  }

  posed(v) {
    const P = this.an.pos;
    return this.toWorld(this.an.dom[v], [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]);
  }

  near(p, bone) {
    return anNear(this.an.pos, this.an.dom, this.an.n, p[0], p[1], p[2], bone === undefined ? -1 : bone, this.an.box);
  }
  mend(k) {
    if (!this.on) return;
    const e = 1 - k,
      A = this.dm,
      S = this.ds;
    for (let i = 0; i < A.length; i += 8) {
      for (let c = 0; c < 4; c++) S[i + c] *= e;
      for (let c = 4; c < 8; c++) A[i + c] *= e;
    }
    this.touched(0, this.an.n);
    for (const w of this.w)
      if (w.on) {
        w.W *= e;
        w.L *= 0.5 + 0.5 * e;
        w.D *= e;
        w.wet *= e;
        w.br *= e;
        w.run = w.runTo = w.run * e;
        if (w.W < 0.002) w.on = false;
        const g = w.gash;
        if (g) Gash.drop(this, w);
        w.write();
        if (g && this.foe) BodyParts.opens(this.foe, this, w);
      }
    if (k >= 1 && !this.k) {
      this.on = false;
      this.n = 0;
    }
  }

  take() {
    const cap = min(WOUND_MAX, Wounds.cap);
    let w = null;
    for (let i = 0; i < cap; i++) {
      const q = this.w[i];
      if (!q.on) {
        w = q;
        break;
      }
      if (!w || q.weight() < w.weight()) w = q;
    }
    if (w.on) w.melt();
    this.n = max(this.n, w.i + 1);
    this.on = true;
    w.reset();
    return w;
  }
}














const WIDER = [1.35, 1.3, 1.1];
const WOUND_STEPS = 8;


const WOUND_KIND = {
  cut: { id: 0, end: 0.8, wall: 0.85, rag: 1, teeth: 0, ties: 0 },
  stab: { id: 1, end: 1.15, wall: 4, rag: 0.6, teeth: 0, ties: 0 },
  crush: { id: 2, end: 0.5, wall: 1.7, rag: 2.3, teeth: 0, ties: 3 },
  tear: { id: 3, end: 0.6, wall: 1.1, rag: 2, teeth: 0, ties: 4 },
  bite: { id: 4, end: 0.45, wall: 1.5, rag: 1.6, teeth: 4, ties: 1 },
};
class Wound {
  constructor(hide, i) {
    this.h = hide;
    this.i = i;
    this.c = [0, 0, 0];
    this.t = [1, 0, 0];
    this.nn = [0, 0, 1];
    this.g = [0, -1, 0];
    this.grain = [0, 1, 0];
    this.on = false;
    this.pw = [0, 0, 0];
    this.deep = new Float32Array(WOUND_STEPS);
    this.off = new Float32Array(WOUND_STEPS);
    this.up = new Float32Array(WOUND_STEPS);
    this.rim = new Float32Array(4);
    this.bite = new Float32Array(WOUND_BONES);
    this.bones = [];
    this.reach = null;
  }
  reset() {
    this.on = true;
    this.L = this.W = this.D = 0.01;
    this.bend = 0;
    this.gape = 0;
    this.gv = 0;
    this.age = 0;
    this.heat = 0;
    this.char = 0;
    this.wet = 0;
    this.dry = 0;
    this.run = 0;
    this.runTo = 0;
    this.br = 0;
    this.kind = 'cut';
    this.seed = random();
    this.set_ = false;
    this.bone = 0;
    this.matter = 'skin';
    this.out = 0;
    this.live = true;
    this.drip = 0;
    this.dent = this.dentR = 0;
    this.lean = this.tilt = 0;
    this.rag = 1;
    this.hole = this.plate = 0;
    if (this.gash) Gash.drop(this.h, this);
    this.gash = null;
    this.spread = 0;
    this.deep.fill(1);
    this.off.fill(0);
    this.up.fill(0);
    this.bite.fill(0);
    this.bones.length = 0;
    this.reach = null;
    vcopy(this.grain, [0, 1, 0]);
    const s = this.seed;
    this.rim[0] = 4 + 5 * ((s * 7.13) % 1);
    this.rim[1] = s * 40;
    this.rim[2] = 11 + 9 * ((s * 3.71) % 1);
    this.rim[3] = s * 91;
  }

  side() {
    return vcrossTo(this.s_ || (this.s_ = [0, 0, 0]), this.nn, this.t);
  }
  weight() {

    return this.L * this.D * (this.live ? 9 : 1) * (1.4 - min(1, this.age / 40));
  }


  at(a, u) {
    const f = clamp(u * 0.5 + 0.5, 0, 1) * (WOUND_STEPS - 1),
      i = min(floor(f), WOUND_STEPS - 2),
      x = f - i,
      p0 = a[max(i - 1, 0)],
      p1 = a[i],
      p2 = a[i + 1],
      p3 = a[min(i + 2, WOUND_STEPS - 1)];
    return p1 + 0.5 * x * (p2 - p0 + x * (2 * p0 - 5 * p1 + 4 * p2 - p3 + x * (3 * (p1 - p2) + p3 - p0)));
  }

  line(u) {
    return this.at(this.off, u);
  }

  depth(u) {
    const K = WOUND_KIND[this.kind] || WOUND_KIND.cut;
    let d = clamp(this.at(this.deep, u), 0, 1.25);
    if (K.teeth) d *= 0.3 + 0.7 * (0.5 + 0.5 * cos(u * K.teeth * PI + this.rim[1])) ** 2;
    return this.D * d;
  }

  half(u, sd, gape = this.gape) {
    const K = WOUND_KIND[this.kind] || WOUND_KIND.cut,
      q = this.rim,
      rag = MATTER[this.matter].rag * this.rag * K.rag,
      w = max(0.0015, this.W * gape) * pow(max(0, 1 - u * u), K.end) * (0.3 + 0.7 * smooth(0, 0.45, this.at(this.deep, u)));
    return w * (1 + min(0.6, rag * 0.3) * (0.55 * sin(q[0] * u + q[1] + sd * 1.7) + 0.3 * sin(q[2] * u + q[3] - sd * 2.3)));
  }

  edge(u, sd, out = [0, 0, 0]) {
    const y = u * this.L,
      x = this.line(u) + sd * this.half(u, sd),
      z = this.at(this.up, u),
      s = this.side();
    for (let k = 0; k < 3; k++) out[k] = this.c[k] + this.t[k] * y + s[k] * x + this.nn[k] * z;
    return out;
  }

  floor(u, out = [0, 0, 0], e = 1) {
    const d = this.depth(u) * e,
      y = u * this.L + this.tilt * d,
      x = this.line(u) + this.lean * d,
      z = this.at(this.up, u) - d,
      s = this.side();
    for (let k = 0; k < 3; k++) out[k] = this.c[k] + this.t[k] * y + s[k] * x + this.nn[k] * z;
    return out;
  }

  form() {
    const S = WOUND_STEPS,
      sd = this.seed * 97;
    for (let k = 0; k < S; k++) {
      const u = (2 * k) / (S - 1) - 1;
      this.deep[k] = this.kind === 'stab' ? 1 - 0.5 * pow(abs(u), 1.3) : this.kind === 'cut' ? 1 - 0.75 * u * u : (1 - 0.8 * u * u) * (0.6 + 0.4 * sin(sd + k * 2.4));
      this.off[k] = this.kind === 'cut' || this.kind === 'stab' ? 0 : this.L * 0.16 * sin(sd * 1.3 + k * 1.9) * (1 - u * u);
    }
    this.settle();
  }

  settle() {
    const { pos: P, nrm: N, n } = this.h.an,
      S = WOUND_STEPS,
      c = this.c,
      t = this.t,
      q = this.nn,
      s = this.side(),
      R2 = (this.L * 1.2 + 0.03) ** 2,
      near = [];
    this.up.fill(0);

    for (let i = 0, p = 0; i < n; i++, p += 3) {
      const dx = P[p] - c[0],
        dy = P[p + 1] - c[1],
        dz = P[p + 2] - c[2];
      if (dx * dx + dy * dy + dz * dz > R2 || N[p] * q[0] + N[p + 1] * q[1] + N[p + 2] * q[2] < 30) continue;
      near.push(dx * s[0] + dy * s[1] + dz * s[2], dx * t[0] + dy * t[1] + dz * t[2], dx * q[0] + dy * q[1] + dz * q[2]);
    }

    for (let j = 0; j < S; j++) {
      const k = j & 1 ? (S >> 1) + (j >> 1) : (S >> 1) - 1 - (j >> 1),
        from = k < S >> 1 ? k + 1 : k - 1,
        z0 = j < 2 ? 0 : this.up[from],
        y0 = ((2 * k) / (S - 1) - 1) * this.L;
      let best = 1e9,
        z = z0;
      for (let i = 0; i < near.length; i += 3) {
        const x = near[i] - this.off[k],
          y = near[i + 1] - y0,
          h = near[i + 2] - z0,
          d = x * x + y * y + h * h * 1.5;
        if (d < best) {
          best = d;
          z = near[i + 2];
        }
      }
      this.up[k] = z;
    }
  }


  found(power = 1) {
    const h = this.h,
      S = WOUND_STEPS,
      F = 24,
      n = this.nn,
      s = this.side(),
      r = (this.reach = { bone: null, rib: 0, cut: 0, plate: false, organ: false, artery: false, tendon: false }),
      empty = (INSIDE[h.def.inside.is || h.def.inside] || INSIDE.meat).look === 4,
      B = (this.bones = empty ? [] : Skeleton.along(h, this, WOUND_BONES)),
      lim = new Float32Array(F).fill(1e9),
      p = [0, 0, 0],
      st = 0.0015;
    this.bite.fill(0);
    this.hole = empty ? MATTER[this.matter].T : 0;

    const long = B.find(b => !b.rib),
      b = h.foe && Skeleton.rig(h.foe),
      j = this.bone;
    if (long) vcopy(this.grain, vnorm(vsub(long.b, long.a)));
    else if (b && b[j] && b[j][3] >= 0 && b[b[j][3]]) vcopy(this.grain, vnorm(vsub(b[j], b[b[j][3]])));

    for (const q of B)
      if (q.rib) {
        const d = vdot(vsub(this.c, vlerp(q.a, q.b, 0.5)), n) + q.ra * 1.2;
        if (d > 0.004 && (!this.hole || d < this.hole)) this.hole = d;
      }

    const pl = Skeleton.plate(h, this.bone);
    this.plate = pl;
    if (pl > 0 && this.D > pl) {
      r.plate = true;
      const into = 0.003 * power * power;
      if (power < 2.2) for (let i = 0; i < F; i++) lim[i] = pl + into;
    }

    for (let i = 0; i < F && B.length; i++) {
      const u = ((i + 0.5) / F) * 2 - 1,
        d = this.depth(u);
      this.floor(u, p, 0);
      const x0 = p[0],
        y0 = p[1],
        z0 = p[2],
        dx = s[0] * this.lean + this.t[0] * this.tilt - n[0],
        dy = s[1] * this.lean + this.t[1] * this.tilt - n[1],
        dz = s[2] * this.lean + this.t[2] * this.tilt - n[2];
      let hit = -1,
        e0 = 0,
        e = st;
      for (; e < d + 0.04; e += st) {
        p[0] = x0 + dx * e;
        p[1] = y0 + dy * e;
        p[2] = z0 + dz * e;
        if (hit < 0) {
          if (e > d) break;
          for (let k = 0; k < B.length; k++)
            if (Skeleton.gap(B[k], p) < 0) {
              hit = k;
              e0 = e;
              break;
            }
        } else if (Skeleton.gap(B[hit], p) > 0) break;
      }
      if (hit < 0) continue;
      const q = B[hit],
        thick = max(st, e - e0),
        into = min(d - e0, (0.004 * power * power * 0.6) / max(0.2, MATTER[q.is] ? MATTER[q.is].hard || 0.6 : 0.6)),
        share = min(1, into / thick);
      if (share < 1) lim[i] = e0 + into;
      this.bite[hit] = max(this.bite[hit], min(into, thick));
      if (share >= r.cut) {
        r.cut = share;
        r.bone = q;
        r.rib = q.rib || 0;
      }

      if (!q.rib && !q.spine) {
        if (abs(q.ra - q.rb) > 0.2 * max(q.ra, q.rb)) r.tendon = true;
        else if (this.D > 0.02) r.artery = true;
      }
    }

    for (let k = 0; k < S; k++) {
      let m = 1e9;
      for (let i = 0; i < F; i++) if (abs(((i + 0.5) / F) * 2 - 1 - ((2 * k) / (S - 1) - 1)) <= 1.2 / (S - 1)) m = min(m, lim[i]);
      if (m < 1e8) this.deep[k] = min(this.deep[k], m / this.D);
    }
    if (this.hole) for (let i = 0; i < F; i++) if (this.depth(((i + 0.5) / F) * 2 - 1) > this.hole) r.organ = true;
    if (r.organ && !empty) r.artery = true;
    return r;
  }
  write() {
    const T = GoreTable,
      r = this.h.line,
      k = this.i * WOUND_T,
      m = MATTER[this.matter],
      K = WOUND_KIND[this.kind] || WOUND_KIND.cut,
      g = this.gape,
      W = max(0.0015, this.W * g),
      { c, t, nn: n, off: o, deep: d, up: z, rim: q, g: dn } = this;
    const R_ = max(this.L, this.W) * 1.25 + 0.05 + max(this.run * 1.02, (m.crack || 0) * 1.35);
    if (!this.on && this.gash) Gash.drop(this.h, this);
    T.put(r, k, c[0], c[1], c[2], this.on ? R_ : 0);
    T.put(r, k + 1, t[0], t[1], t[2], this.L);
    T.put(r, k + 2, n[0], n[1], n[2], W);
    T.put(r, k + 3, this.D, this.lean, min(0.6, m.rag * this.rag * K.rag * 0.3), (m.lip || 0) * min(1.3, g));
    T.put(r, k + 4, this.out, this.h.inner, this.seed, this.char);
    T.put(r, k + 5, dn[0], dn[1], dn[2], this.run);
    T.put(r, k + 6, this.heat, this.wet, this.dry, this.br);
    T.put(r, k + 7, K.id, this.hole, this.plate, this.pool());
    T.put(r, k + 8, o[0], o[1], o[2], o[3]);
    T.put(r, k + 9, o[4], o[5], o[6], o[7]);
    T.put(r, k + 10, d[0], d[1], d[2], d[3]);
    T.put(r, k + 11, d[4], d[5], d[6], d[7]);
    T.put(r, k + 12, z[0], z[1], z[2], z[3]);
    T.put(r, k + 13, z[4], z[5], z[6], z[7]);
    T.put(r, k + 14, this.grain[0], this.grain[1], this.grain[2], this.spread);
    T.put(r, k + 15, q[0], q[1], q[2], q[3]);
    T.put(r, k + 16, K.end, K.wall, K.teeth, K.ties);
    const B = this.bones,
      nb = min(B.length, WOUND_BONES);
    T.put(r, k + 17, nb, this.tilt, 0, 0);
    for (let i = 0; i < WOUND_BONES; i++) {
      const a = k + 20 + i * 3,
        b = B[i];
      if (i < nb) {
        T.put(r, a, b.a[0], b.a[1], b.a[2], b.ra);
        T.put(r, a + 1, b.b[0], b.b[1], b.b[2], b.rb);
        T.put(r, a + 2, this.bite[i], T.outer(MATTER[b.is] ? b.is : 'bone'), b.rib || 0, b.spine ? 1 : 0);
      } else T.put(r, a, 0, 0, 0, 0);
    }
    T.touch(r);
  }

  pool() {
    const g = this.g,
      s = this.side(),
      gx = vdot(g, s),
      gy = vdot(g, this.t),
      ge = -vdot(g, this.nn),
      fill = clamp(this.wet * 1.3 - 0.2, 0, 1) * (1 - 0.35 * this.dry),
      spill = max(abs(gx) * max(0.0015, this.W * this.gape) * 0.8, abs(gy) * this.L * 0.85);
    if (fill <= 0) return 1e3;
    let low = -1e9;
    for (let i = -2; i <= 2; i++) {
      const u = i * 0.3,
        d = this.depth(u);
      low = max(low, gx * (this.line(u) + this.lean * d) + gy * (u * this.L + this.tilt * d) + ge * d);
    }
    return low > spill + 0.002 ? low - (low - spill) * fill * 0.85 : 1e3;
  }

  step(dt) {
    this.age += dt;
    let ch = false;
    if (this.gape !== 1 || this.gv !== 0) {
      const w = 34;
      this.gv += ((1 - this.gape) * w * w - 2 * 0.42 * w * this.gv) * dt;
      this.gape += this.gv * dt;
      if (abs(1 - this.gape) < 0.004 && abs(this.gv) < 0.05) {
        this.gape = 1;
        this.gv = 0;
      }
      ch = true;
    }
    if (this.heat > 0) {

      if (!MATTER[this.matter].metal) this.char = max(this.char, min(1, this.heat * 1.2));
      this.heat = max(0, this.heat - dt * (this.heat > 0.6 ? 0.9 : 0.32));
      ch = true;
    }
    if (this.run < this.runTo) {
      this.run = min(this.runTo, this.run + dt * (0.03 + 0.4 * (this.runTo - this.run)));
      if (this.age < 2.5) this.fall(1 - exp(-3 * dt));
      ch = true;
    }
    const hot = this.h.def.blood.hot ? this.h.def.blood.dry : 0;
    if (this.age > (hot ? 0.6 : 6) && this.dry < 1) {
      this.dry = min(1, this.dry + dt / (hot || 40));
      if (!hot) this.wet = max(0.12, this.wet - dt / 50);
      ch = true;
    }

    const sp = this.br > 0 ? 1 - exp(-this.age / 14) : 0;
    if (sp - this.spread > 0.02) {
      this.spread = sp;
      ch = true;
    }
    if (this.drip && this.wet > 0.15 && (this.drip -= dt) <= 0) {

      this.drip = (0.25 + this.age * 0.16) * rnd(0.7, 1.5) * (this.age > 25 ? 1e3 : 1);
      const p = this.h.toWorld(this.bone, vmad(this.c, this.g, this.run * rnd(0.5, 0.95)), this.pw);
      Spill.bead(Spill.id(this.h.def.blood), p[0], p[1], p[2], 0, -0.1, 0, rnd(0.005, 0.0085) * (this.h.def.blood.thick || 1), 3);
    }
    if (!this.live && !this.set_ && this.gape > 0.85) {
      this.set_ = true;
      pressWound(this.h, this);
    }
    if (ch) this.owes = true;
    if (!this.owes) return;
    if (this.gape === 1 && this.gv === 0 && this.set_) {
      const beat = this.age < 5 || this.heat > 0 ? 9 : 2,
        t = G.time * beat + this.h.line * 0.37;
      if (floor(t) === floor(t - dt * beat)) return;
    }
    this.owes = false;
    this.write();
  }

  fall(k) {
    const g = this.h.turnBind(this.bone, WDOWN, this.pw);
    for (let i = 0; i < 3; i++) this.g[i] = lerp(this.g[i], g[i], k);
    const l = 1 / (vlen(this.g) || 1);
    for (let i = 0; i < 3; i++) this.g[i] *= l;
  }
  world(out) {
    return this.h.toWorld(this.bone, this.c, out);
  }

  melt() {
    paintWound(this.h, this);
    this.on = false;
    this.write();
  }
}
const WDOWN = [0, -1, 0];


function bumpAt(x, x0, y, L, W, D, W0, lip, dent, dr) {
  const u = y / L,
    v = x / W;
  let o = 0;
  if (dent > 0) {
    const q = (x0 * x0 + y * y * 0.6) / (dr * dr);
    if (q < 1) o -= dent * (1 - q) * (1 - q);
    else if (q < 2.2) o += dent * 0.16 * (q - 1) * (2.2 - q) * 2;
  }
  if (v > -1 && v < 1 && u > -1 && u < 1) o -= Math.min(D * 0.3, W * 0.7) * (1 - v * v);
  if (lip > 0 && u > -1.3 && u < 1.3) {
    const e = (Math.abs(v) - 1) * W,
      q = (e - W0 * 0.35) / (W0 * 0.75 + 0.004);
    o += lip * Math.exp(-q * q) * (1 - Math.min(1, (u * u) / 1.6));
  }
  return o;
}
function push8(A, i, d) {
  const v = A[i] + d;
  A[i] = v > 127 ? 127 : v < -127 ? -127 : v;
}
const gPR = [0, 0];

function pressSkin(P, N, n, A, w, lip, dent, dr, R, isl, thick, BX, hard) {
  const cx = w.c[0],
    cy = w.c[1],
    cz = w.c[2],
    tx = w.t[0],
    ty = w.t[1],
    tz = w.t[2],
    nx = w.nn[0],
    ny = w.nn[1],
    nz = w.nn[2],
    L = w.L,
    W0 = w.W,
    D = w.D,
    R2 = R * R,
    sx = ny * tz - nz * ty,
    sy = nz * tx - nx * tz,
    sz = nx * ty - ny * tx,
    e = 0.003;
  let lo = 1e9,
    hi = -1;
  for (let i = 0, p = 0; i < n; i++, p += 3) {
    if (BX && !(i & 63) && anBoxD(BX, (i >> 6) * 6, cx, cy, cz) > R2) {
      i += 63;
      p += 189;
      continue;
    }
    const dx = P[p] - cx,
      dy = P[p + 1] - cy,
      dz = P[p + 2] - cz;
    if (dx * dx + dy * dy + dz * dz > R2 || (hard && hard[i])) continue;
    if (dx * nx + dy * ny + dz * nz < -D - 0.03 || N[p] * nx + N[p + 1] * ny + N[p + 2] * nz < 12) continue;
    const y = dx * tx + dy * ty + dz * tz,
      u = y / L,
      x0 = dx * sx + dy * sy + dz * sz,
      x = x0 - w.line(u),
      W = Math.max(0.002, w.half(u, x < 0 ? -1 : 1, 1)),
      d = w.depth(u),
      a = i * 8,
      o0 = bumpAt(x, x0, y, L, W, d, W0, lip, dent, dr),

      th = thick ? thick[isl[i]] * 0.5 : 1,
      had = A[a] / 793.75,
      o = o0 + had < -th ? Math.min(0, -th - had) : o0;
    if (o > -0.0004 && o < 0.0004) continue;
    const s1 = 9525 * (o === o0 ? 1 : o / o0),
      gx = (bumpAt(x + e, x0 + e, y, L, W, d, W0, lip, dent, dr) - bumpAt(x - e, x0 - e, y, L, W, d, W0, lip, dent, dr)) * s1,
      gy = (bumpAt(x, x0, y + e, L, W, d, W0, lip, dent, dr) - bumpAt(x, x0, y - e, L, W, d, W0, lip, dent, dr)) * s1;
    push8(A, a, Math.round(o * 793.75));
    push8(A, a + 1, Math.round(-(gx * sx + gy * tx)));
    push8(A, a + 2, Math.round(-(gx * sy + gy * ty)));
    push8(A, a + 3, Math.round(-(gx * sz + gy * tz)));
    if (i < lo) lo = i;
    if (i > hi) hi = i;
  }
  gPR[0] = lo;
  gPR[1] = hi;
}
function pressWound(h, w) {
  const m = MATTER[w.matter],
    dent = w.dent || 0,
    dr = w.dentR || 0.08;
  pressSkin(h.an.pos, h.an.nrm, h.an.n, h.ds, w, (m.lip || 0) * (m.metal ? 0.6 : 1.1), dent, dr, max(w.L * 1.35, w.W * 3 + 0.02, dent > 0 ? dr * 1.5 : 0), h.an.isl, h.an.thick, h.an.box, h.an.hard);
  if (gPR[1] >= gPR[0]) h.touched(gPR[0], gPR[1] + 1);
}
function scorchSkin(h, bone, c, r, k) {
  const { pos: P, dom, n } = h.an,
    A = h.dm;
  let lo = 1e9,
    hi = -1;
  for (let i = 0, p = 0; i < n; i++, p += 3) {
    if (!(i & 63) && Math.sqrt(anBoxD(h.an.box, (i >> 6) * 6, c[0], c[1], c[2])) / r > 1) {
      i += 63;
      p += 189;
      continue;
    }
    if (dom[i] !== bone) continue;
    const dx = P[p] - c[0],
      dy = P[p + 1] - c[1],
      dz = P[p + 2] - c[2],
      d = Math.sqrt(dx * dx + dy * dy + dz * dz) / r;
    if (d > 1) continue;
    const o = i * 8 + 4,
      q = (1 - d) * (0.7 + 0.6 * Math.sin(P[p] * 71 + P[p + 1] * 53) * Math.sin(P[p + 2] * 67)) * k * 255;
    A[o + 3] = Math.min(255, A[o + 3] + Math.max(0, q));
    A[o] *= 0.4;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
  }
  if (hi >= lo) h.touched(lo, hi + 1);
}

function paintSkin(h, c, r, ch, k, nx = 0, ny = 0, nz = 0) {
  const { pos: P, nrm: N, n } = h.an,
    A = h.dm,
    r2 = r * r;
  let lo = 1e9,
    hi = -1;
  for (let i = 0, p = 0; i < n; i++, p += 3) {
    if (!(i & 63) && anBoxD(h.an.box, (i >> 6) * 6, c[0], c[1], c[2]) > r2) {
      i += 63;
      p += 189;
      continue;
    }
    const dx = P[p] - c[0],
      dy = P[p + 1] - c[1],
      dz = P[p + 2] - c[2],
      d = dx * dx + dy * dy + dz * dz;
    if (d > r2) continue;
    if (nx * N[p] + ny * N[p + 1] + nz * N[p + 2] < 0) continue;
    const q = 1 - d / r2,
      o = i * 8 + 4 + ch,
      v = A[o] + k * 255 * q * q;
    A[o] = v > 255 ? 255 : v;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
  }
  if (hi >= lo) h.touched(lo, hi + 1);
}
function paintWound(h, w) {
  const { pos: P, n } = h.an,
    A = h.dm,
    c = w.c,
    t = w.t,
    q = w.nn,
    sx = q[1] * t[2] - q[2] * t[1],
    sy = q[2] * t[0] - q[0] * t[2],
    sz = q[0] * t[1] - q[1] * t[0],
    R2 = (w.L * 1.3) ** 2,
    W = max(w.W, 0.012);
  let lo = 1e9,
    hi = -1;
  for (let i = 0, p = 0; i < n; i++, p += 3) {
    if (!(i & 63) && anBoxD(h.an.box, (i >> 6) * 6, c[0], c[1], c[2]) > R2) {
      i += 63;
      p += 189;
      continue;
    }
    const dx = P[p] - c[0],
      dy = P[p + 1] - c[1],
      dz = P[p + 2] - c[2];
    if (dx * dx + dy * dy + dz * dz > R2) continue;
    if (dx * q[0] + dy * q[1] + dz * q[2] < -w.D) continue;
    const u = (dx * t[0] + dy * t[1] + dz * t[2]) / w.L,
      v = (dx * sx + dy * sy + dz * sz) / W,
      r = 1.5 - u * u - v * v * 0.8;
    if (r <= 0) continue;
    const o = i * 8 + 4,
      k = min(1, w.D / 0.04);
    A[o + 2] = min(255, A[o + 2] + r * 210 * (0.5 + 0.5 * k));
    A[o + 1] = min(255, A[o + 1] + r * 80);
    if (i < lo) lo = i;
    if (i > hi) hi = i;
  }
  if (hi >= lo) h.touched(lo, hi + 1);
}
const UPWARD = [0, 1, 0];

class Blow {
  constructor() {
    this.px = new Float32Array(3 * 64);
    this.nx = new Float32Array(3 * 64);
    this.dp = new Float32Array(64);
    this.on = false;
    this.pl = [0, 0, 0];
    this.mv = [0, 0, 0];
    this.p = [0, 0, 0];
    this.v = [0, 0, 0];
    this.n = [0, 0, 0];
    this.b = [0, 0, 0];
  }
  start(foe, hide, o) {
    this.told = this.hung = false;
    this.pa = this.pb = this.ax = null;
    this.owed = 0;
    this.sever = this.cleave = null;
    this.took = 0;
    this.foe = foe;
    this.hide = hide;
    this.o = o;
    this.m = 0;
    this.on = true;
    this.t = 0;
    this.idle = 0;
    this.w = null;
    this.bone = -1;
    this.cuts = 0;
    this.last = this.last2 = -1;
    this.far = 0;
    this.k = Spill.id(hide.def.blood);
  }

  follow(K, len, dt) {
    const h = this.hide,
      an = h.an,
      P = an.pos,
      N = an.nrm,
      ix = an.d.ix;
    let got = 0;
    for (let k = 0; k < K; k++) {
      if (gHu[k] > 1) continue;
      const t = gHt[k],
        i0 = ix[t] * 3,
        i1 = ix[t + 1] * 3,
        i2 = ix[t + 2] * 3,
        u = gHv[k],
        v = gHw[k],
        q = 1 - u - v,
        x = P[i0] * q + P[i1] * u + P[i2] * v,
        y = P[i0 + 1] * q + P[i1 + 1] * u + P[i2 + 1] * v,
        z = P[i0 + 2] * q + P[i1 + 2] * u + P[i2 + 2] * v,
        m = this.m,
        j = (m - 1) * 3;
      got++;
      if (m) {
        const d = hyp(x - this.px[j], y - this.px[j + 1], z - this.px[j + 2]);
        if (d < 0.005 || (this.o.kind === 'stab' && this.w)) {

          this.dp[m - 1] = max(this.dp[m - 1], min(1 - gHu[k], max(0.05, gHo[k] - gHu[k])) * len);
          continue;
        }
        if (d > 0.1) this.close();
      }
      if (this.m >= 64) continue;
      const o = this.m * 3;
      this.px[o] = x;
      this.px[o + 1] = y;
      this.px[o + 2] = z;
      for (let a = 0; a < 3; a++) this.nx[o + a] = (N[i0 + a] * q + N[i1 + a] * u + N[i2 + a] * v) / 127;
      this.dp[this.m] = min(1 - gHu[k], gHo[k] > gHu[k] ? gHo[k] - gHu[k] : 1) * len;
      if (this.m === 0) {
        this.bone = gHb[k];
        this.tri = t;
        this.matter = h.matter(t, gHb[k], [x, y, z]);

        const e = k * 6;
        this.ax = vnorm(h.turnBind(gHb[k], [gEdge[e + 3] - gEdge[e], gEdge[e + 4] - gEdge[e + 1], gEdge[e + 5] - gEdge[e + 2]]));

        const q = this.cuts && !this.sever && this.o.tell && BodyParts.struck(this.foe, h, this.bone, t);
        if (q && !q.dry && q !== this.o.tell.h.piece) Wounds.enough(this.foe, this.o.tell.h, this.o.tell.dmg * 0.8, q, this);
      }
      this.m++;
      this.at = gHu[k];
      this.shed(k, o);
    }
    if (got) {
      this.idle = 0;
      this.fit();
      if (!this.hung && this.m > 1) this.threads();
    } else if ((this.idle += dt) > 0.05 && this.m) this.close();
    return got;
  }

  shed(k, at) {
    const M = MATTER[this.matter],
      o = this.o,
      j = k * 6,
      u = gHu[k],
      f = 1 / (o.dt || 1 / 60),
      p = this.p,
      v = this.v,
      n = this.hide.turnWorld(this.bone, [this.nx[at], this.nx[at + 1], this.nx[at + 2]], this.n);
    for (let c = 0; c < 3; c++) {
      p[c] = gEdge[j + c] + (gEdge[j + 3 + c] - gEdge[j + c]) * u;
      v[c] = lerp(o.va[c], o.vb[c], u) * f;
    }
    const fast = vlen(v),
      sp = min(fast, 11),
      cl = fast > 11 ? 11 / fast : 1;
    for (let c = 0; c < 3; c++) v[c] *= cl;
    if (this.m === 1 && !this.told) {
      this.told = true;
      o.p = p.slice();
      o.n = n.slice();
      o.v = v.slice();
      o.speed = sp;
      o.matter = this.matter;
      o.bone = this.bone;
    }
    if (M.hard > 0.5) {
      if (M.metal || M.hot) FX.sparks(p, M.metal ? 5 : 2, vnorm(vadd(vmul(n, 0.6), vmul(v, 0.12))), [3.4, 1.9, 0.7], 5 + min(6, sp * 0.4), 0);
      Debris.throwChips(p, n, this.matter, 1, null, v);
      if (this.last >= 0) this.last = Spill.cast(this.last, this.k, p, v, n, this.back(j), o.pl || UPWARD, 0.6 * (o.power || 1));
      return;
    }
    if (M.chips) Debris.throwChips(p, n, this.matter, 1, null, v);
    const s = this.hide.def.blood;
    if (Wounds.level === 'none' || !s.run) return;

    this.far += 1;
    this.last = Spill.cast(this.last, this.k, p, v, n, this.back(j), o.pl || UPWARD, o.power || 1);
  }

  back(j) {
    const b = this.b;
    for (let c = 0; c < 3; c++) b[c] = gEdge[j + c] - gEdge[j + 3 + c];
    const l = hyp(b[0], b[1], b[2]) || 1;
    for (let c = 0; c < 3; c++) b[c] /= l;
    return b;
  }

  fit() {
    const h = this.hide,
      m = this.m,
      X = this.px,
      Y = this.nx,
      o = this.o;
    if (!m) return;
    if (!this.w) {
      if (this.cuts > (o.kind === 'stab' ? 0 : 3)) return;
      this.w = h.take();
      this.w.bone = this.bone;
      this.w.matter = this.matter;
      this.w.out = GoreTable.outer(this.matter);
      this.cuts++;
    }
    const w = this.w,
      M = MATTER[this.matter],
      e = (m - 1) * 3;
    let nx = 0,
      ny = 0,
      nz = 0,
      dmx = 0,
      len = 0;
    for (let i = 0; i < m; i++) {
      nx += Y[i * 3];
      ny += Y[i * 3 + 1];
      nz += Y[i * 3 + 2];
      dmx = max(dmx, this.dp[i]);
      if (i) len += hyp(X[i * 3] - X[i * 3 - 3], X[i * 3 + 1] - X[i * 3 - 2], X[i * 3 + 2] - X[i * 3 - 1]);
    }

    let s = len / 2,
      c = w.c,
      i = 1;
    vcopy(c, X);
    for (; i < m; i++) {
      const a = i * 3,
        d = hyp(X[a] - X[a - 3], X[a + 1] - X[a - 2], X[a + 2] - X[a - 1]);
      if (d >= s || i === m - 1) {
        const f = d > 1e-6 ? min(1, s / d) : 0;
        for (let k = 0; k < 3; k++) c[k] = lerp(X[a - 3 + k], X[a + k], f);
        break;
      }
      s -= d;
    }

    const pl = h.turnBind(this.bone, o.pl, this.pl),
      mv = h.turnBind(this.bone, o.mv, this.mv);
    let n = vnorm([nx, ny, nz]),
      t = [X[e] - X[0], X[e + 1] - X[1], X[e + 2] - X[2]];
    const run = vlen(t),
      stab = o.kind === 'stab',
      nick = !stab && run < 0.014;
    if (stab) t = h.turnBind(this.bone, o.ed, [0, 0, 0]);
    else if (nick) t = mv.slice();
    let ob = vdot(n, pl);
    if (!stab && abs(ob) < 0.75) {
      t = vmad(t, pl, -vdot(t, pl));
      n = vnorm(vmad(n, pl, -ob * 0.8));
    }
    t = vnorm(vmad(t, n, -vdot(t, n)));
    vcopy(w.t, t);
    vcopy(w.nn, n);
    const sx = vcross(n, t);

    let ax = 0,
      ay = 0,
      sxy = 0,
      syy = 0;
    if (m > 4 && !stab) {
      for (let i = 0; i < m; i++) {
        const a = i * 3,
          p = [X[a] - c[0], X[a + 1] - c[1], X[a + 2] - c[2]],
          y = vdot(p, t);
        ax += vdot(p, sx);
        ay += y * y;
      }
      ax /= m;
      ay /= m;
      for (let i = 0; i < m; i++) {
        const a = i * 3,
          p = [X[a] - c[0], X[a + 1] - c[1], X[a + 2] - c[2]],
          y = vdot(p, t),
          q = y * y - ay;
        sxy += (vdot(p, sx) - ax) * q;
        syy += q * q;
      }
    }

    const soft = M.soft * (h.def.tough || 1),
      pw = o.power,
      deep = min(dmx, (stab ? 0.13 : nick ? 0.016 : 0.042) * soft * pw * (0.75 + 0.5 * w.seed));
    w.kind = stab ? 'stab' : o.kind || 'cut';
    w.D = max(0.006, deep);
    if (stab) {
      w.L = 0.034 + 0.012 * pw;
      w.W = (0.008 + 0.006 * pw) * min(1.4, 0.6 + 0.5 * soft);
      w.bend = 0;
    } else {
      w.L = run / 2 + 0.012 + w.D * 0.5;
      w.bend = clamp(syy > 1e-12 ? sxy / syy : 0, -0.35 / w.L, 0.35 / w.L);

      const along = abs(vdot(t, this.grain()));

      w.W = clamp((0.009 + 0.4 * w.D) * lerp(1.25, 0.75, along * along) * (M.wide || (M.metal ? 0.5 : 1)) * WIDER[R.q], 0.004, 0.05);
    }
    this.trace(w, stab || nick, sx, vnorm([nx, ny, nz]), dmx);
    w.write();
  }

  trace(w, short, sx, skin, dmx) {
    const S = WOUND_STEPS,
      X = this.px,
      m = this.m,
      c = w.c,
      t = w.t,
      n = w.nn;

    let b = vcross(t, this.pl);
    if (vdot(b, skin) > 0) b = vmul(b, -1);
    if (w.kind === 'stab' && this.ax) b = this.ax;
    const dn = max(0.35, -vdot(b, w.nn));
    w.lean = short && w.kind !== 'stab' ? 0 : clamp(vdot(b, sx) / dn, -1.6, 1.6);
    w.tilt = w.kind === 'stab' ? clamp(vdot(b, t) / dn, -1.6, 1.6) : 0;
    w.D = max(0.006, w.D / hyp(1, w.lean, w.tilt));
    if (short || m < 3) {
      w.off.fill(0);
      w.up.fill(0);

      for (let k = 0; k < S; k++) w.deep[k] = w.kind === 'stab' ? 1 - 0.5 * pow(abs((2 * k) / (S - 1) - 1), 1.3) : 1 - 0.55 * ((2 * k) / (S - 1) - 1) ** 2;
      return;
    }
    const at = i => (X[i * 3] - c[0]) * t[0] + (X[i * 3 + 1] - c[1]) * t[1] + (X[i * 3 + 2] - c[2]) * t[2],
      to = i => (X[i * 3] - c[0]) * sx[0] + (X[i * 3 + 1] - c[1]) * sx[1] + (X[i * 3 + 2] - c[2]) * sx[2],
      hi = i => (X[i * 3] - c[0]) * n[0] + (X[i * 3 + 1] - c[1]) * n[1] + (X[i * 3 + 2] - c[2]) * n[2];
    for (let k = 0, i = 0; k < S; k++) {
      const y = ((2 * k) / (S - 1) - 1) * w.L;
      while (i < m - 2 && at(i + 1) < y) i++;
      const y0 = at(i),
        y1 = at(i + 1),
        f = clamp((y - y0) / (y1 - y0 || 1), 0, 1),
        end = max(0, y0 - y, y - y1);
      w.deep[k] = (lerp(this.dp[i], this.dp[i + 1], f) / (dmx || 1)) * clamp(1 - end / (0.012 + w.D * 0.5), 0, 1);
      w.off[k] = lerp(to(i), to(i + 1), f);
      w.up[k] = lerp(hi(i), hi(i + 1), f);
    }
  }
  grain() {

    const b = this.foe && Skeleton.rig(this.foe),
      j = this.bone;
    if (b && b[j] && b[j][3] !== undefined && b[j][3] >= 0) return vnorm(vsub(b[j], b[b[j][3]]));
    return [0, 1, 0];
  }

  close() {
    const w = this.w;
    this.m = 0;
    if (!w) return;
    this.w = null;
    const f = this.foe,
      h = this.hide,
      o = this.o;
    if (this.sever && (w.bone === this.sever.at || !this.sever.def.bone)) {
      const q = this.sever,
        n = this.pl.slice(),
        cleave = this.cleave;
      this.sever = this.cleave = null;

      w.live = false;
      w.gape = 0.35;
      w.gv = 14;
      w.tis = w.seed;
      w.tisL = w.L;
      return Cuts.add(f, q.def.id, BodyParts.offing(f, h, q.def, { c: w.c.slice(), n, bone: w.bone, matter: w.matter, v: o.v, h: q.h }), r => {
        if (!r) return w.on && w.h === h && this.shut(w, f, h, o, n, cleave);
        w.on = false;
        w.write();
      });
    }
    const cleave = this.cleave;
    this.cleave = null;
    if (!cleave && Hew.wants(f, h, w, o.power || 1, this.took)) {
      this.took = 1;

      const v = o.v,
        k = o.power || 1;
      this.shut(w, f, h, o, this.pl, null, true);
      return BodyParts.takes(f, h, w, k, v, o);
    }
    this.shut(w, f, h, o, this.pl, cleave);
  }

  shut(w, f, h, o, pl, cleave, bare) {
    const M = MATTER[w.matter],
      s = h.spill;
    w.live = false;
    w.gape = 0.35;
    w.gv = 14;
    w.br = M.live ? 0.9 : 0;
    w.heat = M.hot ? 1 : 0;
    const through = w.D > M.T;
    if (through && s.run) {
      w.wet = min(1, 0.35 + w.D * 14);
      w.fall(1);
      w.runTo = clamp((0.05 + w.D * 6.5) * s.run * (0.65 + 0.7 * w.seed), 0, 0.6);
    }
    const rest = () => {
      w.found(o.power || 1);
      if (o.dent) {
        w.dent = o.dent;
        w.dentR = o.dentR;
      }
      w.write();
      if (through) this.drain(w, s, o);
      if (typeof Tissue !== 'undefined' && !bare) Tissue.wound(w, { o });
      Snd.parted({ hide: h, foe: f, o, pl }, w, through);
      if (o.onWound) o.onWound(w);
      if (!bare) BodyParts.opens(f, h, w);
    };

    if (!cleave) return Soon.add(() => w.on && w.h === h && h.line >= 0 && rest());
    const q = cleave;
    w.tis = w.seed;
    w.tisL = w.L;
    Cuts.add(f, 'half', BodyParts.cleaving(f, h, q.p, q.n, { bone: w.bone, matter: w.matter, v: o.v }), r => {
      if (!r) return w.on && w.h === h && rest();
      w.on = false;
      w.write();
      if (f.onLose) f.onLose({ id: 'half' }, q.h);
      Bus.emit('halve', { foe: f });
    });
  }

  threads() {
    const o = this.o,
      w = this.w,
      s = this.hide.def.blood,
      h = this.hide;
    this.hung = true;
    if (!w || !o.blade || s.hold < 0.05 || Wounds.level !== 'full' || MATTER[this.matter].hard > 0.5) return;
    const n = 2 + (s.hold > 0.3 ? 1 : 0) + (o.power > 1.4 ? 1 : 0),
      b = this.bone,
      m = this.m - 1;
    for (let i = 0; i < n; i++) {
      const u = clamp((this.at || 0.6) + rnd(-0.1, 0.16), 0.1, 1),
        k = max(0, m - i * 2) * 3,
        c = [this.px[k], this.px[k + 1], this.px[k + 2]];
      Spill.tie(
        out => vcopy(out, o.blade(u)),
        out => h.line >= 0 && h.toWorld(b, c, out),
        s,
        rnd(0.0045, 0.0085) * (s.thick || 1),
        0.62,
      );
    }
  }

  drain(w, s, o) {
    if (Wounds.level === 'none' || !s.run || MATTER[w.matter].hard > 0.5) return;
    if (!s.dust) Spill.bleed(w, s, o.power || 1);
    w.drip = 0.4;
    Runs.from(w, s);
  }
  end() {
    this.close();
    this.on = false;
    this.hide = this.foe = this.o = null;
  }
}


const Cuts = {
  q: [],
  add(f, id, g, then) {
    if (this.has(f, id)) return g.return();
    this.q.push({ f, id, g, then, n: 0 });
  },
  has(f, id) {
    return this.q.some(j => j.f === f && j.id === id);
  },

  piece() {
    const j = this.q[0];
    let r;
    try {
      r = j.g.next();
    } catch (e) {
      console.error('[cut]', e.stack || e);
      r = { done: true, value: null };
    }
    if (!r.done) return false;
    this.q.shift();
    j.then(r.value || null);
    return true;
  },
  step() {
    const j = this.q[0];
    if (!j) return;
    j.n++;


    if (Wounds.hitT === G.time && j.n < 3) return;
    const t = performance.now(),
      most = this.q.length > 3 ? 1.6 : 1;
    while ((!this.piece() || this.q.length) && performance.now() - t < most && (j.n > 6 || Purse.left() > 0));
    this.spent = performance.now() - t;
  },
  spent: 0,

  finish() {
    while (this.q.length) this.piece();
  },
  whole(make) {
    this.finish();
    const g = make();
    for (;;) {
      const r = g.next();
      if (r.done) return r.value;
    }
  },
};


const Runs = {
  l: [],
  from(w, s) {
    if (Wounds.level === 'none' || !s.run || w.h.an.n > 60000) return;
    const an = w.h.an,
      n = clamp(round(1 + w.D * 60 * s.run), 1, 5);
    an.web();

    const g = w.g,
      c = vmad(w.c, g, 0.03 + w.W);
    paintSkin(w.h, c, s.hot ? 0.02 + w.L * 0.2 : 0.05 + w.L * 0.45, 0, 0.95 * min(1, 0.4 + w.D * 14), w.nn[0], w.nn[1], w.nn[2]);
    for (let i = 0; i < n; i++) {
      if (this.l.length > 39) this.l.shift();
      const e = vmad(vmad(w.c, w.t, w.L * rnd(-0.85, 0.85)), g, w.W * 0.8);
      this.l.push({ h: w.h, v: w.h.near(e), a: rnd(0.7, 1), go: rnd(0, 0.5), sp: rnd(12, 34) * s.run, left: rnd(16, 60) * (0.5 + w.D * 14) * s.run, wide: rnd(0.4, 1), s });
    }
  },
  step(dt) {
    for (let i = this.l.length - 1; i >= 0; i--) {
      const q = this.l[i],
        h = q.h;
      if (h.line < 0 || (h.gone && h.gone[q.v])) {
        this.l.splice(i, 1);
        continue;
      }
      q.go += dt * q.sp * (0.35 + 0.65 * min(1, q.left / 20));
      let end = false;
      while (q.go > 1 && !end) {
        q.go -= 1;
        const w = runDown(h, q.v);
        if (w < 0) {

          const p = h.posed(q.v);
          Spill.bead(Spill.id(q.s), p[0], p[1], p[2], 0, -0.05, 0, rnd(0.005, 0.0085) * (q.s.thick || 1), 3);
          q.left -= 7;
          q.go = -rnd(4, 14);
          if (q.left < 0) end = true;
          break;
        }
        q.v = w;
        runWet(h, w, 235 * q.a, 235 * q.a * q.wide);
        if (--q.left < 0) end = true;
      }
      if (end) this.l.splice(i, 1);
    }

    for (const h of Wounds.hides) {
      if (!h.on || !h.foe || h.foe.kindName === 'hero') continue;
      const s = h.def.blood;
      h.dryT = (h.dryT || 0) + dt;
      if (h.dryT < (s.hot ? 0.2 : 1)) continue;
      washSkin(h.dm, h.an.pos, h.an.n, 255 * h.dryT * (s.hot ? 0.9 / s.dry : 0.012), -99, 0, h);
      h.dryT = 0;
    }
  },
};
function runDown(h, v) {

  const an = h.an,
    P = an.pos,
    B = R.bones,
    o = h.at(an.dom[v]),
    gx = -B[o + 4],
    gy = -B[o + 5],
    gz = -B[o + 6],
    x = P[v * 3],
    y = P[v * 3 + 1],
    z = P[v * 3 + 2];
  let b = -1,
    bd = 0.22;
  for (let j = an.wo[v]; j < an.wo[v + 1]; j++) {
    const w = an.wl[j],
      dx = P[w * 3] - x,
      dy = P[w * 3 + 1] - y,
      dz = P[w * 3 + 2] - z,
      l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-7,
      d = (dx * gx + dy * gy + dz * gz) / l;
    if (d > bd) {
      bd = d;
      b = w;
    }
  }
  return b;
}
function runWet(h, v, k, k2) {
  const A = h.dm,
    an = h.an;
  let lo = v,
    hi = v;
  if (A[v * 8 + 4] < k) A[v * 8 + 4] = k;
  for (let j = an.wo[v]; j < an.wo[v + 1]; j++) {
    const w = an.wl[j];
    if (A[w * 8 + 4] < k2) A[w * 8 + 4] = k2;
    if (w < lo) lo = w;
    if (w > hi) hi = w;
  }
  h.touched(lo, hi + 1);
}

const Wounds = {
  level: 'full',
  cap: 12,
  defs: {},
  hides: [],
  blows: [0, 1, 2, 3, 4, 5].map(() => new Blow()),
  body(id, def) {
    this.defs[id] = def;
    return def;
  },

  facts(f) {
    const d = f.wounds || this.defs[f.kindName] || {};
    if (d.done) return d;
    const g = d.inside && d.blood ? {} : this.guess(f),
      b = d.blood || (f.blood && f.blood[0] > 0.5 ? 'blood' : g.blood || 'brine'),
      q = typeof b === 'string' ? { is: b } : b,
      r = { tough: 1, inside: g.inside || 'drowned', ...d, blood: { ...SPILLS[q.is || 'brine'], ...q }, done: true };
    if (this.defs[f.kindName] === d) this.defs[f.kindName] = r;
    else f.wounds = r;
    return r;
  },

  guess(f) {
    const c = {};
    for (const a of f.acts || [f.act]) {
      const d = a && a.skin && a.mesh && a.mesh.cpu;
      if (!d) continue;
      const u = new Uint8Array(d.ab);
      for (let i = 7; i < d.n * d.st; i += d.st * 7) {
        const m = LAYER_IS[LAYERS[u[i] & 63]];
        if (MADE_OF[m]) c[m] = (c[m] || 0) + 1;
      }
    }
    const m = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    return m ? { inside: MADE_OF[m][0], blood: MADE_OF[m][1] } : {};
  },

  ready(f) {
    if (f.hides) return f.hides;
    const def = this.facts(f),
      l = [];
    for (const a of f.acts || [f.act])
      if (a && a.skin && a.mesh && a.mesh.cpu && !a.copies && !a.numb) {
        const h = new Hide(f, a, def);
        if (h.line < 0) continue;
        h.prepare();
        a.wnd = h;
        l.push(h);
        this.hides.push(h);
      }
    f.hides = l;
    if (typeof Tissue !== 'undefined') for (const h of l) Tissue.meet(h);

    if (l[0] && l[0].def.parts && f !== G.player) BodyParts.ahead(f, l[0], l[0].def.parts);
    return l;
  },

  watch(f) {
    if (f.watched) return;
    f.watched = true;
    const hurt = f.hurt,
      stab = f.onStab,
      burn = f.onBurn,
      gone = f.dispose;
    if (hurt)
      f.hurt = function (d, poise, h = {}) {
        if (this.dormant || this.dead) return hurt.call(this, d, poise, h);
        const r = Wounds.hurt(this, h, d, () => hurt.call(this, d, poise, h));
        Snd.struck(this, h, d, r);
        return r;
      };
    if (stab)
      f.onStab = function (p) {
        stab.call(this, p);
        Wounds.run(this, p);
      };
    if (burn)
      f.onBurn = function (p, d) {
        burn.call(this, p, d);
        Wounds.burn(this, this.core(), 0.3, 1);
      };
    f.dispose = function () {
      Wounds.drop(this);
      if (gone) gone.call(this);
    };
  },

  run(f, p) {
    const c = f.core(),
      d = p && p.body ? vnorm(vsub(p.body.blade(1.3), p.body.blade(0.1))) : dirY(p ? p.yaw : f.yaw),
      e = { a0: vmad(c, d, -1.9), b0: vmad(c, d, -0.7), a1: vmad(c, d, -1.2), b1: vmad(c, d, 0.25), kind: 'stab', power: 1.6, ed: p && p.rig && p.rig.edge ? p.rig.edge : [0, 1, 0], dt: 0.04, blade: p && p.body ? u => p.body.blade(lerp(0.12, 1.32, u)) : null };
    let r = null;
    for (const x of this.ready(f)) {
      if (this.level === 'none' || !this.probe(x, e.a0, e.b0, e.a1, e.b1, 8)) continue;
      const b = this.blows.find(b => !b.on);
      if (!b) break;
      b.start(f, x, { pl: this.plane.slice(), mv: d, va: [0, 0, 0], vb: [0, 0, 0], v: vmul(d, 9), ...e });
      this.go(b, e.a0, e.b0, e.a1, e.b1, e.dt);
      r = b.w;
      b.end();
      break;
    }
    f.pierced = r;
    return r;
  },

  rip(f, dir) {
    const w = f.pierced;
    f.pierced = null;
    const p = w && w.on ? w.world([0, 0, 0]) : f.core();
    if (w && w.on) {
      w.W *= 2.4;
      w.L *= 1.9;
      w.kind = 'tear';
      w.form();
      w.gape = 0.5;
      w.gv = 20;
      w.set_ = false;
      w.wet = 1;
      w.runTo = 0.5 * w.h.def.blood.run;
      w.write();
    }
    Spill.burst(p, dir, { blood: this.facts(f).blood, amount: 1.8, speed: 4.4, wide: 0.5 });
    const k = Spill.id(this.facts(f).blood);
    let a = -1;
    for (let i = 0; i < 9; i++) a = Spill.rope(a, k, p, [dir[0] * (2 + i * 0.35) + rnd(-0.2, 0.2), 1.2 + i * 0.22, dir[2] * (2 + i * 0.35) + rnd(-0.2, 0.2)], rnd(0.006, 0.011), 2.5);
  },

  burn(f, p, r = 0.3, k = 1) {
    for (const h of f.hides || []) {
      if (this.level === 'none') return;
      let any = false;
      for (let b = 0; b < h.an.nb; b++) {
        if (h.an.to[b + 1] === h.an.to[b]) continue;
        const g = b * 4,
          q = h.toWorld(b, [h.an.ball[g], h.an.ball[g + 1], h.an.ball[g + 2]]);
        if (vdist(q, p) > r + h.an.ball[g + 3]) continue;

        const o = h.at(b),
          B = R.bones,
          c = h.turnBind(b, [p[0] - B[o + 3], p[1] - B[o + 7], p[2] - B[o + 11]]);
        scorchSkin(h, b, c, r, k);
        any = true;
      }
      if (any) {
        h.on = true;
        h.ember = max(h.ember || 0, min(1, 0.45 + 0.6 * k));
        for (const w of h.w) if (w.on && vdist(w.world([0, 0, 0]), p) < r * 1.3) w.heat = max(w.heat, k * 0.9);
      }
    }
  },
  drop(f) {
    if (!f.hides) return;
    if (Cuts.q.some(j => j.f === f)) Cuts.finish();
    Tissue.clear(f);
    for (const h of f.hides) {
      h.free();
      const i = this.hides.indexOf(h);
      if (i >= 0) this.hides.splice(i, 1);
    }
    for (const b of this.blows)
      if (b.on && b.foe === f) {
        b.w = b.sever = null;
        b.end();
      }
    f.hides = null;
  },

  probe(h, a0, b0, a1, b1, K) {
    const an = h.an,
      B = R.bones,
      d0 = vsub(b0, a0),
      ext = 0.35 / (vlen(d0) || 1);
    for (let k = 0; k < K; k++) {
      const u = (k + 1) / K,
        o = k * 6;
      for (let c = 0; c < 3; c++) {
        const a = a0[c] + (a1[c] - a0[c]) * u,
          b = b0[c] + (b1[c] - b0[c]) * u;
        gEdge[o + c] = a - (b - a) * ext;
        gEdge[o + 3 + c] = b;
      }
      gHu[k] = 2;
      gHo[k] = -1;
    }

    let mx = b1[0] - b0[0] + (a1[0] - a0[0]),
      my = b1[1] - b0[1] + (a1[1] - a0[1]),
      mz = b1[2] - b0[2] + (a1[2] - a0[2]);
    let pl = vcross(d0, [mx, my, mz]);
    const flat = vlen(pl) > 0.02 * vlen(d0) * hyp(mx, my, mz) && hyp(mx, my, mz) > 1e-5;
    pl = flat ? vnorm(pl) : vnorm(vcross(d0, abs(d0[1]) < 0.9 * vlen(d0) ? [0, 1, 0] : [1, 0, 0]));
    const pd = vdot(pl, b0);
    let mar = 0.002;
    for (let k = 0; k < K * 2; k++) mar = max(mar, abs(gEdge[k * 3] * pl[0] + gEdge[k * 3 + 1] * pl[1] + gEdge[k * 3 + 2] * pl[2] - pd) + 0.002);
    this.plane = pl;
    const q = [0, 0, 0],
      r = [0, 0, 0];
    for (let b = 0; b < an.nb; b++) {
      if (an.to[b + 1] === an.to[b]) continue;
      const g = b * 4,
        o = h.at(b);
      q[0] = an.ball[g];
      q[1] = an.ball[g + 1];
      q[2] = an.ball[g + 2];
      h.toWorld(b, q, r);
      const sc = Math.sqrt(B[o] * B[o] + B[o + 4] * B[o + 4] + B[o + 8] * B[o + 8]);
      if (!edgeNear(gEdge, K, r[0], r[1], r[2], an.ball[g + 3] * sc)) continue;
      edgeToBone(B, o, K, gEdge, gEdgeL);
      const n = h.turnBind(b, pl, q),
        l = sc * sc || 1;

      const nx = n[0] / sc,
        ny = n[1] / sc,
        nz = n[2] / sc,
        nd = nx * gEdgeL[3] + ny * gEdgeL[4] + nz * gEdgeL[5];
      cutTriangles(an.pos, an.d.ix, an.tb, an.to[b], an.to[b + 1], gEdgeL, K, nx, ny, nz, nd, (mar * 2) / sc, b, h.gone || an.none, an.runs, an.runAt[b] * 6);
    }
    let c = 0;
    for (let k = 0; k < K; k++) if (gHu[k] <= 1) c++;
    return c;
  },


  meet(f, h, a0, b0, a1, b1, o) {
    const H = this.ready(f);
    if (!H.length || this.level === 'none') return null;
    let blow = null,
      best = null,
      bk = 0;
    for (const x of H) {
      const K = clamp(Math.ceil(max(vdist(b0, b1), vdist(a0, a1)) / 0.03), 2, 24),
        c = this.probe(x, a0, b0, a1, b1, K);
      if (c > bk) {
        bk = c;
        best = x;
      }
    }
    if (!best) return null;
    const mv = vsub(b1, b0);
    blow = this.blows.find(b => !b.on) || this.blows[0];
    if (blow.on) blow.end();
    blow.start(f, best, { pl: this.plane.slice(), mv: vlen(mv) > 1e-5 ? vnorm(mv) : [1, 0, 0], power: 1, kind: 'cut', ed: [0, 1, 0], va: [0, 0, 0], vb: [0, 0, 0], ...o });
    this.go(blow, a0, b0, a1, b1, o.dt || 1 / 60);
    return blow;
  },
  go(b, a0, b0, a1, b1, dt) {
    b.miss = 0;
    if (b.pa) {

      a0 = b.pa;
      b0 = b.pb;
      dt += b.owed;
      if (vdist(b0, b1) + vdist(a0, a1) < 0.008) {
        b.owed = dt;
        return;
      }
    }
    b.pa = a1;
    b.pb = b1;
    b.owed = 0;
    if (b.o.lean) {
      const l = b.o.lean;
      a0 = vadd(a0, l);
      b0 = vadd(b0, l);
      a1 = vadd(a1, l);
      b1 = vadd(b1, l);
    }
    for (let c = 0; c < 3; c++) {
      b.o.va[c] = a1[c] - a0[c];
      b.o.vb[c] = b1[c] - b0[c];
    }
    b.o.dt = max(dt, 1e-4);
    const K = clamp(Math.ceil(max(vdist(b0, b1), vdist(a0, a1)) / 0.025), 1, 24);
    this.probe(b.hide, a0, b0, a1, b1, K);
    if (vdist(b0, b1) > 0.01) {
      vcopy(b.o.pl, this.plane);
      vcopy(b.o.mv, vnorm(vsub(b1, b0)));
    }
    return b.follow(K, vdist(a1, b1) + 0.35, dt);
  },

  follow(f, a0, b0, a1, b1, dt) {
    for (const b of this.blows) if (b.on && b.foe === f) this.go(b, a0, b0, a1, b1, dt);
  },
  finish() {
    for (const b of this.blows) if (b.on) b.end();
  },
  update(dt) {

    for (const b of this.blows) if (b.on && ++b.miss > 2) b.end();
    for (const h of this.hides) {
      if (!h.on) continue;
      if (h.jolt) h.jolt.t += dt;
      if (h.ember > 0) h.ember = max(0, h.ember - dt * (h.ember > 0.5 ? 0.45 : 0.12));
      for (let i = 0; i < h.n; i++) if (h.w[i].on) h.w[i].step(dt);
    }
    Runs.step(dt);
  },

  setLevel(v) {
    if (v !== 'full' && v !== 'less' && v !== 'none') return;
    this.level = v;
    if (typeof Save !== 'undefined' && Save.note) Save.note('gore', v);
    if (v === 'none') {

      for (const h of this.hides) h.mend(1);
      while (Debris.pieces.length) Debris.pieces.shift().free();
      Beads.t.fill(0);
      Spill.pours.length = Spill.ties.length = 0;
      Stains.wipe();
      WallMarks.wipe();
      BloodWater.c.length = LensDrops.d.length = 0;
    }
    Bus.emit('gore', { level: v });
  },


  edge: null,
  pending: null,
  hurt(f, h, dmg, say) {
    const E = this.edge && this.edge.who === h.by ? this.edge : null,
      H = this.ready(f);
    let e = E,
      best = null,
      bk = 0;
    if (!H.length) return say();
    if (!e) {

      const d = vnorm(h.swing || h.dir || [0, 0, 1]),
        p = h.p || f.core();
      e = { a0: vmad(p, d, -1.6), b0: vmad(p, d, -0.5), a1: vmad(p, d, -1.5), b1: vmad(p, d, h.hook ? 0.12 : 0.5), kind: h.hook ? 'stab' : 'slam', power: h.hook ? 0.8 : clamp(dmg / 26, 0.4, 1.6), ed: [0, 1, 0], dt: 0.03 };
    }
    for (const x of H) {
      const K = clamp(Math.ceil(max(vdist(e.b0, e.b1), vdist(e.a0, e.a1)) / 0.03), 2, 24),
        c = this.probe(x, e.a0, e.b0, e.a1, e.b1, K);
      if (c > bk) {
        bk = c;
        best = x;
        this.kf = K;
      }
    }
    if (!best && E) {

      const d = vnorm(h.dir || [0, 0, 1]),
        go = (s, v) => vmad(v, d, s);
      for (const s of [0.07, 0.15, 0.25, 0.36]) {
        e = { ...E, a0: go(s, E.a0), b0: go(s, E.b0), a1: go(s, E.a1), b1: go(s, E.b1) };
        for (const x of H)
          if (this.probe(x, e.a0, e.b0, e.a1, e.b1, 14)) {
            best = x;
            break;
          }
        if (best) {
          this.lean = vmul(d, s);
          break;
        }
      }
    } else this.lean = null;
    let q = null;
    if (best) {
      if (H.length > 1) this.probe(best, e.a0, e.b0, e.a1, e.b1, this.kf);
      this.tell(best, h, e);
      q = BodyParts.struck(f, best, h.bone, h.tri);
      if (q) h.part = q.id;
      h.piece = q;
    }
    const was = this.now;
    this.now = f;
    this.hitT = G.time;
    this.told = !!best;
    const r = say();
    this.now = was;
    if (r === 'none') return r;
    Soon.add(() => f.hides && this.batter(f));
    if (this.level === 'none') {
      Spill.none(h.p, h.dir || [0, 1, 0], { amount: 1 });
      return r;
    }
    if (best) this.begin(f, h, dmg, best, e, E);
    else if (E) this.pending = { f, h, dmg, n: 0, lean: null };
    return r;
  },

  begin(f, h, dmg, best, e, E) {
    const q = h.piece;

    const b = this.blows.find(b => !b.on) || this.blows[0],
      mv = vsub(e.b1, e.b0);
    if (b.on) b.end();
    b.start(f, best, { pl: this.plane.slice(), mv: vlen(mv) > 1e-5 ? vnorm(mv) : [1, 0, 0], va: [0, 0, 0], vb: [0, 0, 0], kind: e.kind, power: e.power || 1, ed: e.ed || [0, 1, 0], blade: e.blade, dt: e.dt, dent: e.dent, dentR: e.dentR, v: h.v, lean: this.lean });
    if (e.kind === 'slam') this.bash(f, best, h, e, b);
    else {
      const g = this.lean ? E : e;
      this.go(b, g.a0, g.b0, g.a1, g.b1, e.dt || 1 / 60);
      b.new_ = !!E;
      b.o.tell = { h, dmg };
      if (q && !q.dry) this.enough(f, h, dmg, q, b);
      if (E && !b.sever && !b.cleave) b.took = BodyParts.across(f, best, h, dmg, e, q);
      if (b.sever || b.cleave) b.took = 1;
      if (Worn.struck(f, best, h, dmg, q)) b.took = 1;
      if (f.dead && h.heavy && best.def.cleave && !b.sever) b.cleave = { h, p: h.p.slice(), n: this.plane.slice() };
      if (E) {
        const M = MATTER[h.matter] || MATTER.skin,
          hard = M.hard || 0,
          gone = b.sever || b.cleave ? 1 : 0;
        E.on = { stop: 0.85 + 0.25 * hard + 0.6 * gone, shake: 1 + 0.35 * hard + 0.5 * gone, buzz: 14 + 22 * hard + (h.heavy ? 26 : 0) + 40 * gone };
        Soon.add(() => LensDrops.splash(h.p, vnorm(vadd(h.n, [0, 0.3, 0])), best.def.blood, (h.heavy ? 1.6 : 0.7) + gone));
      } else b.end();
    }
    if (h.by === G.player && G.player && GoreHero.f && !(MATTER[h.matter] && MATTER[h.matter].hard > 0.5)) {
      const s = best.def.blood,
        u = gHu[0] <= 1 ? gHu[0] : 0.6;
      Soon.add(() => {
        if (GoreHero.coat && s.run) GoreHero.coat.dip(lerp(0.12, 1.32, clamp(u, 0.1, 1)), s, h.heavy ? 1 : 0.7);
        if (s.run && G.player && dist2(f.pos, G.player.pos) < 2.6) GoreHero.spatter(s, h.p, h.heavy ? 1.6 : 0.8);
      });
    }
    this.jolt(best, h, e, f);
  },

  jolt(x, h, e, f) {
    const M = MATTER[h.matter] || MATTER.skin,
      i = x.an.d.ix[h.tri] * 3,
      d = x.turnBind(h.bone, h.swing || h.dir || WDOWN),
      l = vlen(d) || 1,
      pw = (e.power || 1) * (h.heavy ? 1.3 : 1);
    if (M.soft > 0.6) x.jolt = { t: 0, p: x.an.pos.slice(i, i + 3), d: vmul(d, 1 / l), k: min(0.04, 0.017 * pw * M.soft) * (this.level === 'less' ? 0.5 : 1) };
    const s = x.def.blood;
    if (!s.run || !h.p || !h.n) return;
    if (M.hard > 0.5) {

      if (s.op < 0.3 && this.level !== 'none') Spill.mist(h.p, vnorm([h.n[0], h.n[1] + 0.5, h.n[2]]), s, pw);
      return;
    }
    const v = vnorm(h.v || h.swing || h.dir || [0, 0, 1]);
    Soon.add(() => Spill.sheet(h.p, vnorm([v[0] * 0.8 + h.n[0], v[1] * 0.45 + h.n[1] + 0.3, v[2] * 0.8 + h.n[2]]), s, pw * (f.dead ? 1.5 : 1), v));
  },

  batter(f) {
    if (this.level !== 'full' || !f.maxHp || !f.hides) return;
    const n = f.hp <= f.maxHp * 0.33 ? 2 : f.hp <= f.maxHp * 0.66 ? 1 : 0;
    if (n <= (f.battered || 0)) return;
    f.battered = n;
    for (const h of f.hides) {
      if (!h.on) continue;
      const { pos: P, nrm: N, n: m } = h.an;
      for (let i = 0; i < 4 + n * 2; i++) {
        const v = (random() * m) | 0,
          c = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]],
          k = MATTER[h.matterAt(v)].hard > 0.5 ? 0 : 1;
        if (k) paintSkin(h, c, rnd(0.035, 0.085), 2, rnd(0.4, 0.75), N[v * 3], N[v * 3 + 1], N[v * 3 + 2]);
        paintSkin(h, c, rnd(0.08, 0.2), 1, rnd(0.3, 0.6), N[v * 3], N[v * 3 + 1], N[v * 3 + 2]);
      }
    }
  },

  spent(f) {
    const d = f.hides && f.hides[0] && f.hides[0].def.blood;
    if (!d || this.level === 'none' || !d.run || d.dust || !f.hides.some(h => h.on)) return;
    const r = (0.3 + 0.35 * min(1.6, f.r || 0.5)) * d.spread * (this.level === 'less' ? 0.4 : 1);
    G.after(0.9, () => {
      const [x, , z] = f.pos;
      if (World.height(x, z) < -0.004) for (let i = 0; i < 4; i++) BloodWater.cloud(x + rnd(-r, r), z + rnd(-r, r), 0.2, d);
      else Stains.pool(x, z, min(1.1, r), d, 7);
    });
  },

  tell(x, h, e) {
    let k = 0;
    while (gHu[k] > 1) k++;
    const t = gHt[k],
      i = x.an.d.ix[t] * 3,
      N = x.an.nrm,
      u = gHu[k],
      f = 1 / (e.dt || 1 / 60),
      o = k * 6,
      dir = [gEdge[o + 3] - gEdge[o], gEdge[o + 4] - gEdge[o + 1], gEdge[o + 5] - gEdge[o + 2]],
      v = [0, 0, 0];
    for (let c = 0; c < 3; c++) v[c] = lerp(e.a1[c] - e.a0[c], e.b1[c] - e.b0[c], u) * f;
    h.p = [gEdge[o] + dir[0] * u, gEdge[o + 1] + dir[1] * u, gEdge[o + 2] + dir[2] * u];
    h.n = vnorm(x.turnWorld(gHb[k], [N[i], N[i + 1], N[i + 2]]));
    h.v = v;
    h.speed = min(24, vlen(v));
    h.bone = gHb[k];
    h.at = u;
    h.tri = t;
    h.matter = x.matter(t, gHb[k], x.an.pos.subarray(i, i + 3));
  },

  enough(f, h, dmg, q, b) {
    if (this.gives(f, h, dmg, q)) b.sever = { def: q, h, at: b.bone };
  },
  gives(f, h, dmg, q) {
    if (this.level !== 'full' || f.lost[q.id] || Cuts.has(f, q.id)) return false;
    if (!f.dead && (q.only === 'dead' || (q.needs === 'heavy' && !h.heavy))) return false;
    const P = (f.partHp = f.partHp || {});

    if (P[q.id] === undefined) P[q.id] = (q.hp || f.maxHp / 3) * rnd(0.28, 0.66);
    P[q.id] -= dmg * (h.heavy ? 1.7 : 1);
    return P[q.id] <= 0 || (f.dead && random() < (h.heavy ? 1 : 0.75));
  },

  bash(f, x, h, e, b) {
    const k = gHu.findIndex(u => u <= 1);
    b.on = false;
    if (k < 0) return;
    const w = this.open(f, h.bone, x.an.pos.subarray(x.an.d.ix[h.tri] * 3, x.an.d.ix[h.tri] * 3 + 3), { kind: 'crush', size: 0.6 + 0.5 * (e.power || 1), mesh: f.hides.indexOf(x), dir: h.dir });
    if (w && !(MATTER[w.matter].hard > 0.5)) Spill.burst(h.p, vnorm(vadd(h.n, [0, 0.4, 0])), { blood: x.def.blood, amount: 0.8 * (e.power || 1), speed: 2.6 });
    else if (w) Debris.throwChips(h.p, h.n, w.matter, 5);
  },

  swing(e) {
    this.edge = e;
  },
  still(dt) {
    const e = this.edge;
    if (e)
      for (const b of this.blows)
        if (b.on) {
          if (b.new_) b.new_ = false;
          else this.go(b, e.a0, e.b0, e.a1, e.b1, dt);
        }
    const w = this.pending;
    if (e && w) {
      if (w.n++ > 12 || w.f.gone) this.graze();
      else if (w.n > 1 || w.hold !== undefined)
        for (const x of w.f.hides || []) {
          const K = clamp(Math.ceil(vdist(e.b0, e.b1) / 0.03), 2, 24);
          if (!this.probe(x, e.a0, e.b0, e.a1, e.b1, K)) continue;
          this.pending = null;
          this.lean = null;
          this.tell(x, w.h, e);
          w.h.piece = BodyParts.struck(w.f, x, w.h.bone, w.h.tri);
          this.begin(w.f, w.h, w.dmg, x, e, e);
          for (const b of this.blows) b.new_ = false;
          break;
        }
    } else if (w && !e) this.graze();
    this.edge = null;
  },

  graze() {
    const w = this.pending,
      f = w.f,
      p = w.h.p;
    this.pending = null;
    if (!p || f.gone || !f.hides || this.level === 'none') return;
    let at = null,
      d = 0.45;
    for (const x of f.hides)
      for (let b = 0, a = x.an.ball; b < x.an.nb; b++) {
        if (x.line < 0 || x.an.to[b + 1] === x.an.to[b]) continue;
        const c = x.toWorld(b, [a[b * 4], a[b * 4 + 1], a[b * 4 + 2]], [0, 0, 0]),
          l = vdist(c, p) - a[b * 4 + 3];
        if (l < d) ((d = l), (at = { x, b }));
      }
    if (!at) return;
    const { x, b } = at,
      o = x.at(b),
      B = R.bones,
      q = x.turnBind(b, [p[0] - B[o + 3], p[1] - B[o + 7], p[2] - B[o + 11]], [0, 0, 0]),
      u = this.open(f, b, q, { kind: 'cut', size: w.h.heavy ? 1.5 : 1.05, mesh: f.hides.indexOf(x), dir: w.h.swing || w.h.dir });
    if (!u) return;
    if (Hew.wants(f, x, u, w.h.heavy ? 1.6 : 1, 0)) BodyParts.takes(f, x, u, w.h.heavy ? 1.6 : 1, w.h.v || vmul(w.h.dir || [0, 0, 1], 5));
    else BodyParts.opens(f, x, u);
  },
  sever(f, id, o = {}) {
    const H = this.ready(f),
      q = (this.facts(f).parts || []).find(p => p.id === id);
    if (!q || !H.length || f.lost[id]) return null;
    const h = H[q.mesh || 0],
      B = BodyParts.bones(f, h),
      j = q.bone;
    let c = [0, 0, 0],
      n = [0, 1, 0];
    if (j !== undefined) {
      n = BodyParts.axis(h, B, j);
      c = vmad([B[j][0], B[j][1], B[j][2]], n, BodyParts.reach(h, j, B, n) * (o.where === undefined ? 0.35 : o.where));
    }
    const at = { c, n, bone: j, matter: o.matter || 'skin', v: vmul(o.dir || [0, 0.3, 0], (o.force || 1) * 6), h: o };

    if (o.soon) return Cuts.add(f, id, BodyParts.offing(f, h, q, at), () => 0), true;
    return BodyParts.off(f, h, q, at);
  },

  open(f, bone, p, o = {}) {
    const H = this.ready(f);
    if (!H.length || this.level === 'none') return null;
    const h = H[o.mesh || 0],
      i = h.near(p, bone),
      N = h.an.nrm,
      n = vnorm([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]),
      w = h.take(),
      k = o.size || 1,
      m = o.matter || h.matterAt(i);
    let t = o.dir ? h.turnBind(bone, o.dir) : vcross(n, [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)]);
    t = vnorm(vmad(t, n, -vdot(t, n)));
    vcopy(w.c, h.an.pos.subarray(i * 3, i * 3 + 3));
    vcopy(w.t, t);
    vcopy(w.nn, n);
    w.bone = bone;
    w.matter = m;
    w.out = GoreTable.outer(m);
    w.kind = o.kind || 'cut';
    w.D = (o.kind === 'stab' ? 0.09 : 0.035) * k;
    w.L = (o.kind === 'stab' ? 0.04 : o.kind === 'crush' ? 0.06 : 0.11) * k;
    w.W = (o.kind === 'crush' ? 0.05 : 0.02) * k;
    if (o.kind === 'crush') {
      w.dent = 0.04 * k;
      w.dentR = 0.11 * k;
    }
    w.live = false;
    w.gape = 0.35;
    w.gv = 14;
    w.br = MATTER[m].live ? 0.9 : 0;
    w.wet = 0.7;
    w.fall(1);
    w.runTo = 0.2 * k * h.def.blood.run;
    w.form();
    w.found(k);
    w.write();
    return w;
  },

  mend(f, k = 1) {
    if (k >= 1) Tissue.clear(f);
    for (const h of f.hides || []) h.mend(k);
  },
};


const BodyParts = {

  bones(f, h) {

    return (f.rig && f.rig.b) || (f.sk && f.sk.b) || f.b || (Array.isArray(f.bones) ? f.bones : []);
  },
  under(B, j, k) {

    for (let i = 0; k >= 0 && k !== undefined && i < 40; i++) {
      if (k === j) return true;
      k = B[k] ? B[k][3] : -1;
    }
    return false;
  },
  struck(f, h, bone, tri) {

    const L = h.def.parts;
    if (!L) return null;
    this.ahead(f, h, L);
    const B = this.bones(f, h);
    let best = null,
      bd = -1;
    for (const q of L) {
      if ((q.mesh || 0) !== f.hides.indexOf(h) || (f.lost && f.lost[q.id])) continue;
      if (q.bone !== undefined) {
        if (!(q.bones ? q.bones.includes(bone) : this.under(B, q.bone, bone))) continue;
        let d = 0;
        for (let k = q.bone; k > 0 && B[k] && d < 40; k = B[k][3]) d++;
        if (d > bd) {
          bd = d;
          best = q;
        }
      } else if (q.at ? this.shell(h, q).includes(h.an.islands()[h.an.d.ix[tri]]) : q.dry) return q;
    }
    return best;
  },


  ahead(f, h, L) {
    const K = this.known || (this.known = new WeakMap()),
      t = K.get(h.an);
    if (Wounds.level !== 'full' || typeof Work === 'undefined' || !Work.add || (t !== undefined && G.time - this.warm < 100 && G.time >= this.warm)) return;
    K.set(h.an, 1);
    this.warm = G.time;
    const q = L.find(q => q.bone !== undefined && !q.dry && !(f.lost && f.lost[q.id]));
    if (q) Work.add(this.rehearse(f, h, q, t === undefined ? 3 : 2)).catch(() => 0);
  },
  *rehearse(f, h, q, times) {
    const an = h.an,
      n = an.n,
      P = an.pos,
      B = this.bones(f, h),
      j = q.bone;
    if (!B.length || !B[j]) return;
    an.islands();
    yield;
    Skeleton.of(h);
    yield;

    Carve.room(n, an.d.k);
    yield;
    for (let i = CarveMesh.pool.length; i < 2; i++) {
      CarveMesh.pool.push(CarveMesh.make());
      yield;
    }
    for (const x of f.hides)
      if (x.an) {
        Section.hangs(x, h);
        yield;
      }
    const ax = this.axis(h, B, j),
      c = vmad([B[j][0], B[j][1], B[j][2]], ax, this.reach(h, j, B, ax) * 0.4),
      set = new Uint8Array(an.nb),
      side = new Float32Array(n),
      inside = typeof h.def.inside === 'string' ? { is: h.def.inside } : h.def.inside,
      late = B => {
        if (h.line >= 0) new Cloud().add(B, an.d.ext / 65535, h.act.row * MAXB * 12, new Uint8Array(256), this.limp(B, h, h), 700).done();
      };
    for (let b = 0; b < an.nb; b++) set[b] = this.under(B, j, b) ? 1 : 0;
    const kin = this.kin(B, j, an.nb);
    for (let k = 0; k < times && h.line >= 0; k++) {
      while (Cuts.q.length) yield 'rest';
      yield* Carve.limbing(h, set, c, ax, ax, k * 9, side, 0, 0, () => Cuts.q.length > 0);
      yield;
      if (Cuts.q.length) continue;
      Carve.tidy(h, side, c, ax);
      yield;
      if (Cuts.q.length) continue;
      yield* Carve.steps(h, side, { c, n: ax, bone: j, inside, matter: 'skin', seed: 0.13 + 0.29 * k, id: q.id, kin, v: [1, 0, 0], with: late }, true);
      yield;
      if (!k || !h.def.cleave || Cuts.q.length) continue;

      const b = B[1] ? 1 : 0,
        o = an.ball,
        t = [o[b * 4], o[b * 4 + 1] + o[b * 4 + 3] * 0.4, o[b * 4 + 2]];
      for (let i = 0; i < n; i++) side[i] = P[i * 3 + 1] - t[1] + (P[i * 3] - t[0]) * 0.2;
      yield* Carve.steps(h, side, { c: t, n: vnorm([0.2, 1, 0]), bone: b, inside, matter: 'skin', seed: 0.41 * k, id: 'half', whole: 1, v: [1, 0, 0], with: late }, true);
      yield;
    }
  },

  shell(h, q) {
    if (q.isl === undefined) q.isl = (Array.isArray(q.at[0]) ? q.at : [q.at]).map(p => h.an.islands()[h.near(p)]);
    return q.isl;
  },

  worn(h, set, side) {
    const an = h.an,
      I = an.islands(),
      all = new Map();
    for (let i = 0; i < an.n; i++) {
      const q = all.get(I[i]) || all.set(I[i], [0, 0]).get(I[i]);
      q[0]++;
      if (set[an.dom[i]]) q[1]++;
    }
    let n = 0;
    for (let i = 0; i < an.n; i++) {
      const q = all.get(I[i]);
      side[i] = q[1] > q[0] * 0.6 ? (n++, 1) : -1;
    }
    return n;
  },

  stuff(h, side) {
    const n = {};
    let b = 'skin';
    for (let i = 0; i < h.an.n; i += 3) {
      if (side[i] <= 0) continue;
      const m = h.matterAt(i);
      n[m] = (n[m] || 0) + 1;
      if (n[m] > (n[b] || 0)) b = m;
    }
    return b;
  },

  kin(B, j, nb) {
    const K = new Uint8Array(256);
    for (let b = 0; b < nb; b++) K[b] = this.under(B, j, b) || this.under(B, b, j) ? 1 : 0;
    return K;
  },
  axis(h, B, j) {

    const c = B.findIndex((b, i) => b && b[3] === j && i !== j),
      a = h.an.ball,
      to = c > 0 ? B[c] : [a[j * 4], a[j * 4 + 1], a[j * 4 + 2]],
      d = [to[0] - B[j][0], to[1] - B[j][1], to[2] - B[j][2]];
    return vlen(d) > 0.01 ? vnorm(d) : [0, -1, 0];
  },
  reach(h, j, B, n) {
    const a = h.an.ball;
    return max(0.03, abs(vdot([a[j * 4] - B[j][0], a[j * 4 + 1] - B[j][1], a[j * 4 + 2] - B[j][2]], n)) * 2);
  },


  off(f, h, q, at) {
    return Cuts.whole(() => this.offing(f, h, q, at));
  },
  cleave(f, h, p, nrm, o) {
    return Cuts.whole(() => this.cleaving(f, h, p, nrm, o));
  },
  part(f, h, side, o) {
    return Cuts.whole(() => this.parting(f, h, side, o));
  },
  *offing(f, h, q, at) {
    if (Wounds.level !== 'full' && !q.dry) return null;
    const an = h.an,
      n = an.n,
      P = an.pos,
      side = this.side && this.side.length >= n ? this.side : (this.side = new Float32Array(n)),
      sd = random();
    let c = at.c,
      nn = null,
      j = at.bone,
      sb,
      other,
      kin,
      mid;
    if (q.bone !== undefined) {
      const B = this.bones(f, h);
      if (!B.length) return null;
      if (q.dry || !this.under(B, q.bone, j)) j = q.bone;
      let ax = this.axis(h, B, j);
      const J = [B[j][0], B[j][1], B[j][2]],
        rc = this.reach(h, j, B, ax),
        up = q.id === 'head' && B[B[j][3]] ? vsub(J, B[B[j][3]]) : null,
        l = up ? vlen(up) : 0;
      const set = new Uint8Array(an.nb);
      for (let b = 0; b < an.nb; b++) set[b] = (q.bones ? q.bones.includes(b) && this.under(B, j, b) : this.under(B, j, b)) ? 1 : 0;

      const whole = q.dry && this.worn(h, set, side) >= 20;

      if (whole) c = J;
      else if (l > 0.02) {
        const m = [0, 0, 0];
        for (let i = 0, k = 0; i < n; i++)
          if (set[an.dom[i]] && ++k) for (let e = 0; e < 3; e++) m[e] += (P[i * 3 + e] - m[e]) / k;
        ax = vnorm(vsub(m, B[B[j][3]]));
        c = vmad(J, ax, this.neck(h, J, ax, -l * rnd(0.16, 0.32)));
        sb = B[j][3];
      } else {
        const s = q.dry ? 0 : vdot(vsub(c, J), ax);
        c = vmad(q.dry ? J : c, ax, clamp(s, rc * 0.14 + 0.012, rc * 0.92) - s);
      }
      if (!whole) {
        nn = at.n;
        if (vdot(nn, ax) < 0) nn = vmul(nn, -1);
        const k = vdot(nn, ax);
        if (k < 0.8) nn = vnorm(vadd(vmul(ax, 0.8 - k + 0.25), nn));
        yield;
        const rip = this.torn(at.h),
          girth = yield* Carve.limbing(h, set, c, nn, ax, sd * 50, side, 0, rip);
        other = (x, s) => Carve.limb(x, set, c, nn, ax, sd * 50, s, girth, rip);
        kin = this.kin(B, j, an.nb);
        mid = vmad(J, ax, vdot(vsub(c, J), ax));
      }
    } else {
      const ids = q.at && this.shell(h, q),
        I = an.islands();
      for (let i = 0; i < n; i++) side[i] = !ids || ids.includes(I[i]) ? 1 : -1;
    }
    yield;
    const r = yield* this.parting(f, h, side, { c, n: nn, mid, bone: j, sbone: sb, other, kin, tear: this.torn(at.h), hang: !q.dry && !f.dead && q.id !== 'head' && at.v && random() < (at.h && at.h.heavy ? 0.15 : 0.45), matter: q.dry ? this.stuff(h, side) : at.matter, seed: sd, v: at.v, id: q.id, life: q.life, dry: q.dry });
    if (!r) return null;
    f.lost[q.id] = true;
    if (f.onLose) f.onLose(q, at.h || {});
    Bus.emit('sever', { foe: f, part: q, p: r.x.slice() });
    return r;
  },

  torn(h) {
    return !h ? 0 : h.tear !== undefined ? +h.tear : { tear: 1, crush: 0.8, slam: 0.8, bite: 0.7 }[h.kind] || 0;
  },

  neck(h, J, ax, s) {
    const an = h.an,
      P = an.pos,
      own = Section.own(h);
    let lo = 1;
    for (let i = 0, p = 0; i < an.n; i++, p += 3) {
      const x = P[p] - J[0],
        y = P[p + 1] - J[1],
        z = P[p + 2] - J[2],
        d = x * ax[0] + y * ax[1] + z * ax[2];
      if (d < lo && d > s - 0.05 && x * x + y * y + z * z - d * d < 0.02 && own[Section.matter(h, i)]) lo = d;
    }
    return lo > s - 0.015 && lo < 0.02 ? min(lo + 0.035, 0) : s;
  },

  *cleaving(f, h, p, nrm, o = {}) {
    if (Wounds.level !== 'full') return null;
    const an = h.an,
      n = an.n,
      side = this.side && this.side.length >= n ? this.side : (this.side = new Float32Array(n)),
      b = o.bone,
      B = this.bones(f, h),
      root = B[1] ? 1 : 0,
      hip = h.toWorld(root, [B[root][0], B[root][1], B[root][2]]);
    let N = nrm;
    if (vdot(vsub(hip, p), N) > 0) N = vmul(N, -1);

    const rule = (this.rule = this.rule || new Int8Array(256)).fill(0);
    if (B.length)
      for (let k = 0; k < an.nb; k++) {
        if (!B[k] || k === root || this.under(B, k, b)) continue;
        let q = k;
        while (B[q][3] > root && !this.under(B, B[q][3], b)) q = B[q][3];
        const j = h.toWorld(q, B[q]);
        rule[k] = (j[0] - p[0]) * N[0] + (j[1] - p[1]) * N[1] + (j[2] - p[2]) * N[2] > 0 ? 1 : -1;
      }
    planeSide(an.pos, an.dom, n, R.bones, h.act.row * MAXB * 12, p, N, rule, side);
    const Q = R.bones,
      a = h.at(b),
      q = vsub(p, [Q[a + 3], Q[a + 7], Q[a + 11]]);
    const other = (x, s) => planeSide(x.an.pos, x.an.dom, x.an.n, R.bones, x.act.row * MAXB * 12, p, N, rule, s);
    yield;
    return yield* this.parting(f, h, side, { c: h.turnBind(b, q), n: vnorm(h.turnBind(b, N)), bone: b, other, matter: o.matter || 'skin', seed: random(), v: o.v, id: 'half', life: o.life, whole: 1 });
  },

  launch(h, o, r) {
    const v = o.v || [0, 0, 0],
      out = o.n ? h.turnWorld(o.bone, o.n) : [0, 0.5, 0],
      small = clamp(0.32 / r, 0.4, 1.6);
    if (o.whole) {
      let s = [out[0] * out[1], out[1] * out[1] - 1, out[2] * out[1]];
      const l = vlen(s);
      s = l > 0.12 ? vmul(s, 1 / l) : vnorm([v[0], 0, v[2] + 1e-4]);
      const k = 0.7 + 0.5 * l,
        t = rnd(1, 1.7);
      return {
        v: [s[0] * k + v[0] * 0.09 + out[0] * 0.25, s[1] * k * 0.5 + 0.35 + out[1] * 0.2, s[2] * k + v[2] * 0.09 + out[2] * 0.25],
        w: [s[2] * t + rnd(-0.3, 0.3), rnd(-0.6, 0.6), -s[0] * t + rnd(-0.3, 0.3)],
      };
    }
    const a = vnorm([out[2] + v[2] * 0.12 + rnd(-0.2, 0.2), rnd(-0.35, 0.35), -out[0] - v[0] * 0.12 + rnd(-0.2, 0.2)]),
      t = rnd(2.4, 6) * small * (random() < 0.75 ? 1 : -1);
    return {
      v: [v[0] * 0.2 * small + out[0] * 0.9 + rnd(-0.35, 0.35), v[1] * 0.16 * small + out[1] * 0.6 + rnd(0.7, 1.7) * min(1.2, small), v[2] * 0.2 * small + out[2] * 0.9 + rnd(-0.35, 0.35)],
      w: vadd(vmul(a, t), [rnd(-1, 1), rnd(-1.5, 1.5), rnd(-1, 1)]),
    };
  },
  *parting(f, h, side, o) {
    if (o.n && !o.bowl) Carve.tidy(h, side, o.mid, o.n);
    yield;
    const an = h.an,
      seen = (this.seen = this.seen || new Uint8Array(256)),
      loc = (this.loc = this.loc || new Uint8Array(256)),
      map = [];
    seen.fill(0);

    const nq = (an.n + 63) >> 6,
      hit = this.hit && this.hit.length > nq ? this.hit : (this.hit = new Uint32Array(nq + 1));
    hit.fill(0, 0, nq + 1);
    const cnt = goneBones(an.u8, side, an.n, seen, hit);
    goneSums(hit, nq);
    if (cnt < (o.bowl ? 5 : 20) || cnt > CARVE_MAX - 2000) return null;
    if (o.bone !== undefined) seen[o.bone] = 1;

    const gear = [];
    if (o.other)
      for (const x of f.hides || []) {
        if (x === h || !x.act || x.act.row !== h.act.row || !x.an) continue;
        const s = new Float32Array(x.an.n);
        o.other(x, s);
        if (o.n && !o.bowl) Carve.tidy(x, s, o.mid, o.n);
        const k = goneBones(x.an.u8, s, x.an.n, seen);
        if (k && k < CARVE_MAX - 2000) gear.push({ x, s });
        yield;
      }
    for (let b = 0; b < MAXB; b++)
      if (seen[b]) {
        loc[b] = map.length;
        map.push(b);
      }

    for (let b = 0; b < 256; b++) if (!seen[b]) loc[b] = o.bone === undefined ? 0 : loc[o.bone];
    while (Debris.pieces.length >= Debris.maxPieces) Debris.pieces.shift().free();
    const slot = PieceBones.take(map.length);
    if (!slot) return null;
    const inside = typeof h.def.inside === 'string' ? { is: h.def.inside } : h.def.inside,
      B0 = this.bones(f, h),
      how = {
        ...o,
        inside,
        hit,
        takes: o.bowl ? x => !!x.c && Hew.in(o.bowl, x.c[0], x.c[1], x.c[2]) > 0 : x => x.bone !== undefined && x.bone !== o.bone && this.under(B0, o.bone, x.bone),
      },
      cut = [[h, yield* Carve.steps(h, side, how)]],
      plan = how.plan;
    for (const g of gear) {
      yield;
      cut.push([g.x, yield* Carve.steps(g.x, g.s, { ...how, plan: null, takes: null, hit: null, gear: 1 })]);
    }

    const row = h.act.row * MAXB * 12,
      heft = new Cloud(),
      lead = row + map[0] * 12,
      was = [R.bones[lead + 3], R.bones[lead + 7], R.bones[lead + 11]],
      skins = [];
    for (const [g, B] of cut) {
      yield;
      const soft = o.dry ? null : this.limp(B, g, h);
      yield;
      heft.add(B, g.an.d.ext / 65535, row, loc, soft, g === h ? 700 : 200);
      yield;
      const dm = (this.dm = this.dm || new Uint8Array(CARVE_MAX * 8));
      B.damage(dm, o.n && !o.dry && g === h ? 60 : 0);
      for (let v = 0, s = 20; v < B.n; v++, s += 28) for (let k = 0; k < 4; k++) B.b[s + k] = slot.from + loc[B.b[s + k]];
      yield;
      const M = B.mesh(g.an.d.ext, dm);
      M.pic = B.tex ? g.mesh.pic : null;
      B.done();
      skins.push(M);
    }
    yield;

    for (const [g, B] of cut) {
      B.fit();
      g.on = true;
    }
    const mesh = skins[0];
    mesh.more.push(...skins.slice(1));
    const body = heft.done(),
      r = (body.r = max(0.03, body.r));
    for (let k = 0; k < 3; k++) body.x[k] += R.bones[lead + 3 + k * 4] - was[k];

    const line = GoreTable.take(),
      hide = Object.create(PieceHide);
    Object.assign(hide, { def: h.def, bruise: h.bruise, inner: h.inner, line, n: 0, on: line >= 0, mesh });
    if (line >= 0) {
      const T = GoreTable;
      for (const w of h.w) {
        if (!w.on || !seen[w.bone]) continue;
        const i = h.near(w.c, w.bone);
        if (side[i] <= 0) continue;
        T.d.copyWithin((line * GORE_W + hide.n * WOUND_T) * 4, (h.line * GORE_W + w.i * WOUND_T) * 4, (h.line * GORE_W + (w.i + 1) * WOUND_T) * 4);
        hide.n++;
        w.on = false;
        w.write();
      }
      T.touch(line);
    }
    h.on = true;
    const a = h.act;
    const pc = new BodyPiece({
      mesh,
      hide,
      bones: slot,
      map,
      tree: B0.length && !o.dry ? B0 : null,
      src: a.row,
      ...body,
      ...this.launch(h, o, r),
      matter: o.matter,
      sound: { iron: 'thudIron', bronze: 'thudIron', wood: 'thudWood', shell: 'thudShell', bone: 'thudShell', stone: 'thudStone', glass: 'thudShell' }[o.matter] || 'thudFlesh',
      blood: h.def.blood,
      wetT: 0,
      life: o.life,
      act: { mesh, skin: 1, row: slot.row, b0: slot.from, em: (a.em || 1) * 0.3, rim: a.rim, ds: a.ds, tint: a.tint, wnd: hide, two: 1, noRefl: r < 0.15, noShadow: r < (R.q < 2 ? 0.17 : 0.05) },
    });
    Debris.pieces.push(pc);

    const o0 = Debris.pieces[0];
    if (Debris.pieces.length >= Debris.maxPieces && o0 !== pc) o0.t = max(o0.t, o0.life || 24);
    if (o.hang && plan) this.hangs(pc, h, o, plan);
    if (o.dry) this.shed(pc);
    else if (o.n) this.bleed(f, h, o, pc, plan);
    return pc;
  },

  limp(B, g, h) {
    const I = g.an.islands(),
      rag = Section.hangs(g, h),
      S = this.soft || (this.soft = new Uint8Array(CARVE_MAX));
    let k = 0,
      m = 0;
    for (let v = 0; v < B.n; v++) {
      const f = B.from[v],
        i = f >= 0 ? f : f < -1 ? B.mi[(-2 - f) * 2] : -1;
      S[v] = i < 0 ? (B.sc[v * 4 + 2] === 8192 ? 1 : 0) : rag[I[i]];
      if (i >= 0) m++, (k += S[v]);
    }
    return k > m * 0.8 ? null : S;
  },

  shed(pc) {
    const p = pc.x.slice(),
      m = MATTER[pc.matter] || MATTER.cloth;
    Snd.play(pc.sound, { p, v: 0.5, r: clamp(1.7 - pc.r * 1.4, 0.9, 1.6) });
    if (m.hard > 0.5) Debris.throwChips(p, vnorm(pc.v), pc.matter, 3, null, pc.v);
    else FX.dust(p, 3, 0.2);
  },

  runs(h, S, s, k) {
    const an = h.an,
      g = h.gone,
      L = [];
    if (!an.wo || an.n > 60000) return;
    for (let e = 0; e < S.ne; e++) {
      const a = S.E.v[S.src[e] * 5];
      let v = g[a] ? -1 : a;
      for (let j = an.wo[a]; v < 0 && j < an.wo[a + 1]; j++) if (!g[an.wl[j]]) v = an.wl[j];
      if (v < 0 || L.includes(v)) continue;
      const w = runDown(h, v);
      if (w >= 0 && !g[w]) L.push(v);
    }
    for (let i = 0; i < k && L.length; i++) {
      const v = L.splice(floor(random() * L.length), 1)[0];
      if (Runs.l.length > 39) Runs.l.shift();
      Runs.l.push({ h, v, a: rnd(0.75, 1), go: rnd(-3, 0.5), sp: rnd(9, 26) * s.run, left: rnd(14, 46) * s.run, wide: rnd(0.35, 1), s });
    }
  },


  bleed(f, h, o, pc, plan) {
    const s = spillOf(h.def.blood),
      b = o.bone,
      sb = o.sbone === undefined ? b : o.sbone,
      n = o.n.slice(),
      S = plan,
      big = clamp(pc.r * 4, 0.5, 2.2),
      n1_ = vmul(n, -1),
      stump = h.extra && h.extra[h.extra.length - 1],

      spot = S ? (x, y) => [0, 1, 2].map(i => S.c[i] + S.U[i] * x + S.V[i] * y + S.n[i] * S.zm) : () => o.c.slice(),
      mid = S ? spot(S.mx, S.my) : o.c.slice(),
      R_ = S ? S.R : clamp(pc.r * 0.3, 0.02, 0.1),
      p = h.toWorld(b, mid),
      d = h.turnWorld(b, n),
      down = h.turnBind(sb, [0, -1, 0]);
    Snd.play(o.whole ? 'cleave' : 'sever', { p, v: 0.7 + 0.2 * big, r: 1.2 - 0.12 * big });

    const low = (q, k) => {
      const L = [];
      if (S)
        for (let e = 0; e < S.ne; e++) {
          const x = S.F[e * 8],
            y = S.F[e * 8 + 1];
          L.push([x * vdot(S.U, q) + y * vdot(S.V, q), x, y]);
        }
      if (!L.length) return [mid];
      L.sort((i, j) => j[0] - i[0]);
      const out = [L[0]];
      for (const e of L) if (out.length < k && L[0][0] - e[0] < R_ * 0.8 && out.every(z => hyp(z[1] - e[1], z[2] - e[2]) > R_ * 0.45)) out.push(e);
      return out.map(e => spot(e[1], e[2]));
    };
    const heart = (s.is === 'blood' || s.is === 'brine' || s.is === 'ink' || s.is === 'light') && S && S.fleshy,
      here = P => (q, e) => {
        if (h.line < 0 || f.gone || (stump && !h.extra.includes(stump))) return false;
        h.toWorld(sb, P, q);
        h.turnWorld(sb, n, e);
        e[1] += 0.12;
      },
      k = pc.map.indexOf(b),
      there = (P, long) => (q, e) => {
        pc.carry(k, P, q);
        if (e) pc.carry(k, n1_, e, 0);
        return pc.t < long && pc.mesh !== null;
      },
      pour = (P, follow, q) => Spill.pour(P, { blood: s, ...q, follow }),

      soon = go => Soon.add(() => h.line >= 0 && !f.gone && pc.mesh !== null && go());

    const G_ = S && S.bundles.length ? S.bundles : [{ x: S ? S.mx : 0, y: S ? S.my : 0 }],
      m = o.whole ? 9 : R_ > 0.045 ? 4 : 3;
    for (let i = 0; i < m; i++) {
      const g = G_[floor(random() * G_.length)],
        q = h.toWorld(b, spot(g.x, g.y)),
        w = o.v || [0, 0, 0];
      Spill.burst(q, vnorm([d[0] * 0.6 + w[0] * 0.09 + rnd(-0.4, 0.4), d[1] * 0.5 + w[1] * 0.06 + rnd(0.1, 0.6), d[2] * 0.6 + w[2] * 0.09 + rnd(-0.4, 0.4)]), { blood: s, amount: min((o.whole ? 0.5 : 0.42) * rnd(0.6, 1.05), 0.44 / (Spill.q || 1)), speed: rnd(1.4, 3.2), wide: 0.55 });
    }
    const from = () => {
        const g = G_[floor(random() * G_.length)];
        return h.toWorld(b, spot(g.x, g.y));
      },
      stuff = S && { wood: 'wood', stone: 'stone', slag: 'slag', wax: 'wax', marrow: 'bone', silt: null }[S.o.inside.is];
    if (S && S.fleshy && S.look !== 10) soon(() => Debris.gobs(h, from, d, o.whole ? 7 : R_ > 0.045 ? 3 : 2, R_, o.v));
    if (stuff) soon(() => [0, 1, 2].forEach(() => Debris.throwChips(from(), d, stuff, o.whole ? 4 : 2, null, o.v)));
    if (!s.run) {
      Spill.burst(p, d, { blood: s, amount: 1, speed: 1.2, wide: 0.8 });
      return;
    }
    const V = heart ? S.vessels.filter(v => v.ty === 0).sort((i, j) => j.r - i.r) : [],
      life = f.dead || o.whole ? 0.42 : 1;
    V.slice(0, o.whole ? 1 : 2).forEach((v, i) => {
      const P = spot(v.x, v.y);
      soon(() => {
        pour(P, here(P), { rate: (1.1 + 260 * v.r) * (i ? 0.6 : 1), time: (3.6 + 2.6 * v.sd) * life * (i ? 0.7 : 1), speed: (1.5 + 330 * min(v.r, 0.004)) * (0.6 + 0.4 * life), pulse: 1 });
        if (!i) pour(P, there(P, 1.6), { rate: 0.9 + 120 * v.r, time: 1.3, speed: 0.7 });
      });
    });
    const A = low(down, s.hot ? 3 : s.is === 'water' ? 3 : 2),
      B = low(h.turnBind(b, [0, -1, 0]), 2);
    soon(() => {
      if (S && S.look === 4) {

        A.forEach((P, i) => {
          const q = pour(P, here(P), { rate: (2.1 - 0.5 * i) * big, time: rnd(0.7, 1.5), speed: rnd(0.7, 1.3) });
          if (q) q.gush = 1;
        });
      } else if (s.hot) A.forEach((P, i) => pour(P, here(P), { rate: rnd(0.7, 1.3), time: rnd(2.4, 5) * (i ? 0.7 : 1), speed: rnd(0.08, 0.2) }));
      else if (A[1]) {
        const q = pour(A[1], here(A[1]), { rate: 1.1 * big, time: 0.9, speed: 0.5 });
        if (q) q.gush = 1;
      }
      pour(A[0], here(A[0]), { rate: (s.is === 'water' ? 0.35 : 0.55) * s.run, time: s.hot ? 3 : rnd(6, 9), speed: 0.1 });
      pour(B[0], there(B[0], 3), { rate: 0.7 * s.run, time: 2.4, speed: 0.25 });
    });

    if (k >= 0 && !s.dust)
      soon(() => {
        for (let i = 0; i < (o.whole ? 4 : 3); i++) {
          const g = G_[floor(random() * G_.length)],
            u = spot(g.x, g.y),
            a = there(u, 3);
          Spill.tie(
            out => h.line >= 0 && !f.gone && h.toWorld(sb, u, out),
            out => (a(out), out),
            s,
            rnd(0.0025, 0.0055) * (s.thick || 1),
            0.75,
          );
        }
      });
    if (S && s.run > 0.5 && !s.hot && !s.dust) this.runs(h, S, s, o.whole ? 10 : 5);

    pc.open = { k, p: mid, r: R_, out: n1_ };
    pc.wetT = s.dust ? 0 : clamp(R_ * 9, 0.3, 1.4) * (s.run < 0.8 ? 0.6 : 1);
  }
};

const GORE_HERO = Wounds.body('hero', {
  blood: { is: 'light', col: [0.9, 0.36, 0.07], c2: [1, 0.7, 0.3, 0.5], glow: 2.2, run: 0 },
  inside: { is: 'hollow', glow: [0.2, 0.06, 0.008] },
  tough: 0.9,
});
const GoreHero = {
  f: null,
  coat: null,
  ready(p) {
    if (this.f && this.f.p === p) return this.f;
    if (this.f) Wounds.drop(this.f);
    if (this.coat) this.coat.free();
    const b = p.body;
    this.f = { p, kindName: 'hero', act: b.a, acts: [b.a], rig: b.rig, lost: {}, pos: p.pos, core: () => b.rig.attach(3, [0, 1.35, 0.1]) };
    Wounds.ready(this.f);
    this.coat = b.sword && b.sword.mesh ? new Coat(b.sword) : null;
    return this.f;
  },

  hit(p, h) {
    const f = this.ready(p),
      x = f.hides[0];
    if (!x || Wounds.level === 'none') return;
    const S = h.foe && h.foe.trail && h.foe.trail.s,
      n = S ? S.length : 0;
    let e = null;
    if (n > 1) {
      const a = S[max(0, n - 4)],
        b = S[n - 1];
      e = { a0: a.a, b0: a.b, a1: vmad(b.a, vsub(b.a, a.a), 0.8), b1: vmad(b.b, vsub(b.b, a.b), 0.8) };
      if (!Wounds.probe(x, e.a0, e.b0, e.a1, e.b1, 20)) e = null;
    }
    if (!e) {
      const from = h.from || (h.foe && h.foe.pos) || vmad(p.pos, dirY(p.yaw), 1),
        c = [p.pos[0] + rnd(-0.12, 0.12), p.pos[1] + rnd(0.7, 1.55), p.pos[2] + rnd(-0.12, 0.12)],
        d = vnorm([c[0] - from[0], 0, c[2] - from[2]]),
        r = [d[2] * rnd(-1, 1), rnd(-0.9, 0.9), -d[0] * rnd(-1, 1)];
      e = { a0: vmad(vmad(c, d, -1.4), r, -0.3), b0: vmad(vmad(c, d, 0.08), r, -0.35), a1: vmad(vmad(c, d, -1.4), r, 0.3), b1: vmad(vmad(c, d, 0.08), r, 0.35) };
      if (!Wounds.probe(x, e.a0, e.b0, e.a1, e.b1, 20)) return;
    }
    const b = Wounds.blows.find(b => !b.on);
    if (!b) return;
    const big = h.kind !== 'light',
      mv = vsub(e.b1, e.b0);
    b.start(f, x, { pl: Wounds.plane.slice(), mv: vlen(mv) > 1e-4 ? vnorm(mv) : [1, 0, 0], va: [0, 0, 0], vb: [0, 0, 0], kind: 'cut', power: big ? 1.3 : 0.8, ed: [0, 1, 0], dt: 0.05, dent: big ? 0.035 : 0.014, dentR: big ? 0.12 : 0.07 });
    Wounds.go(b, e.a0, e.b0, e.a1, e.b1, 0.05);
    const m = MATTER[b.matter] || MATTER.iron;
    if (b.told) Snd.play(big ? 'dentMetal' : m.sound, { p: b.o.p, v: 0.7, r: rnd(0.9, 1.1) });
    b.end();
  },

  spatter(blood, from, k = 1) {
    const p = G.player,
      f = this.ready(p),
      x = f.hides[0];
    if (!x || Wounds.level === 'none') return;
    if (x.def.blood.is !== blood.is || x.smear !== blood) {

      x.smear = blood;
      x.inner = GoreTable.inner(x.def.inside, blood);
    }
    x.on = true;
    const an = x.an,
      d = vnorm(vsub(from, p.body.rig.P[3])),
      n = round((3 + rnd(3)) * k);
    for (let i = 0; i < n; i++) {
      const v = (random() * an.n) | 0,
        b = an.dom[v],
        N = x.turnWorld(b, [an.nrm[v * 3] / 127, an.nrm[v * 3 + 1] / 127, an.nrm[v * 3 + 2] / 127]);
      if (vdot(N, d) < 0.15) continue;
      const c = [an.pos[v * 3], an.pos[v * 3 + 1], an.pos[v * 3 + 2]];
      paintSkin(x, c, rnd(0.03, 0.09) * (0.7 + 0.5 * k), 0, rnd(0.35, 0.8), an.nrm[v * 3], an.nrm[v * 3 + 1], an.nrm[v * 3 + 2]);
    }
  },
  step(dt) {
    const p = G.player;
    if (!p || !p.body || !p.body.a || !p.body.a.mesh.cpu) return;
    this.ready(p);
    const x = this.f.hides[0];
    this.t = (this.t || 0) + dt;
    if (this.coat) this.coat.step(dt, p);
    if (x && x.n && (this.lt = (this.lt || 0) - dt) < 0) {

      this.lt = 0.08;
      const low = sat(1.15 - (1.5 * p.hp) / (p.maxHp || 1)),
        k = p.dead ? 0 : 0.72 * low * (0.8 + 0.2 * sin(G.time * 2.6) + 0.12 * n1(G.time * 7));
      for (let i = 0; i < x.n; i++) if (x.w[i].on && k > x.w[i].heat) (x.w[i].heat = k), x.w[i].write();
    }
    if (this.t < (x && World.height(p.pos[0], p.pos[2]) < -0.05 ? 0.35 : 1.2) || !x) return;
    const t = this.t;
    this.t = 0;
    if (!x.on) return;

    const g = World.height(p.pos[0], p.pos[2]),
      deep = clamp(-g * 3, 0, 1) + (p.state === 'roll' && g < 0 ? 1 : 0),
      full = washSkin(x.dm, x.an.pos, x.an.n, 255 * t * (0.02 + 0.5 * deep), deep > 0 ? 0.35 + deep : -1, 255 * t * 0.4 * deep, x);
    if (!full && !x.n) x.on = false;
  },

  foot(x, g, z, yaw) {
    if (g < -0.01) {
      this.sole = 0;
      return;
    }
    const s = Stains.at_(x, z);
    if (s) {
      this.sole = 1;
      this.soleOf = s;
    }
    if (this.sole > 0.08) {
      Stains.add(x, z, 0.13, { kind: 'boot', blood: this.soleOf, dir: atan2(cos(yaw), sin(yaw)), long: 1.05, k: 0.75 * this.sole, grow: this.sole });
      if (!s) this.sole *= 0.68;
    } else if (Clash.ground(x, z, g) === 'silt') Stains.add(x, z, 0.13, { kind: 'boot', col: [0.012, 0.014, 0.013], gloss: 0.5, dir: atan2(cos(yaw), sin(yaw)), long: 1.05, k: 0.4 });
  },

  mend() {
    if (this.f) Wounds.mend(this.f, 1);
    if (this.coat) this.coat.wipe();
  },
};



function washSkin(A, P, n, dry, line, wash, hide) {
  let any = 0,
    lo = n,
    hi = -1;
  for (let i = 0, o = 4, p = 1; i < n; i++, o += 8, p += 3) {
    const f = A[o],
      s = A[o + 1];
    if (!f && !s) {
      any |= A[o + 2] | A[o + 3] | A[o - 4];
      continue;
    }
    const w = P[p] < line ? wash : 0,
      d = f > dry ? dry : f,
      g = f - d - w,
      t = s + d * 0.55 - w;
    A[o] = g > 0 ? g : 0;
    A[o + 1] = t > 255 ? 255 : t > 0 ? t : 0;
    if (A[o] !== f || A[o + 1] !== s) {
      if (i < lo) lo = i;
      hi = i;
    }
    any = 1;
  }
  if (hi >= lo) hide.touched(lo, hi + 1);
  return any;
}

class Coat {
  constructor(act) {
    const m = (this.mesh = act.mesh),
      n = (this.n_ = m.n);
    this.act = act;

    if (!m.at) {
      const u = new Uint8Array(n * m.st);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
      gl.getBufferSubData(gl.ARRAY_BUFFER, 0, u);
      anPositions(new Uint16Array(u.buffer), n, m.st >> 1, m.lo, m.ext / 65535, (m.at = new Float32Array(n * 3)));
    }
    this.pos = m.at;
    this.dm = new Uint8Array(n * 8);
    this.line = GoreTable.take();
    this.inner = GoreTable.inner('hollow', SPILLS.brine);
    this.bruise = [1, 1, 1];
    this.blood = SPILLS.brine;
    this.n = 0;
    this.on = false;
    this.k = 0;
    this.v0 = 1e9;
    this.v1 = 0;
    this.vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, this.dm, gl.DYNAMIC_DRAW);
    this.vao = this.dress(m.mkvao(null, null, 0));
    this.vao2 = m.k2 ? this.dress(m.mkvao(null, null, 1)) : null;
    act.wnd = this;
    this.drip = 0;
    this.last = null;
  }

  dip(u, blood, k = 1) {
    const P = this.pos,
      A = this.dm;
    if (blood !== this.blood) {
      this.blood = blood;
      this.inner = GoreTable.inner('hollow', blood);
    }
    for (let i = 0, p = 2, o = 4; i < this.n_; i++, p += 3, o += 8) {
      const z = P[p];
      if (z < u - 0.12 || z < 0.18) continue;
      const q = smooth(u - 0.12, u + 0.05, z) * (0.55 + 0.45 * Math.sin(z * 41 + P[p - 1] * 160 + u * 9)) * k;
      A[o] = min(255, A[o] + 235 * q);
    }
    this.k = min(1, this.k + 0.5 * k);
    this.on = true;
    this.touched(0, this.n_);
  }
  step(dt, p) {
    if (!this.on) return;
    const tip = p.body.blade(1.28),
      mid = p.body.blade(0.9);
    if (this.last && this.k > 0.05 && dt > 1e-4) {
      const v = vmul(vsub(tip, this.last), 1 / dt),
        s = vlen(v);
      if (s > 7 && s < 40 && Wounds.level === 'full') {

        const n = s * dt * 3.2 * this.k * Spill.q;
        for (let i = 0; i < n || random() < n - i; i++) {
          const q = vlerp(mid, tip, random());
          const k = min(0.2, 5.5 / s);
          Spill.bead(Spill.id(this.blood), q[0], q[1], q[2], v[0] * k + rnd(-0.5, 0.5), v[1] * k + rnd(-0.2, 0.8), v[2] * k + rnd(-0.5, 0.5), rnd(0.0025, 0.006), 2, 0);
          if (i > 5) break;
        }
        this.k -= dt * 1.1;
      } else if ((this.drip -= dt) < 0) {
        this.drip = rnd(0.25, 0.6) / (0.2 + this.k);
        const low = tip[1] < p.body.blade(0.3)[1] ? tip : p.body.blade(0.32);
        Spill.bead(Spill.id(this.blood), low[0], low[1] - 0.02, low[2], 0, -0.1, 0, rnd(0.0035, 0.006), 3, 0);
        this.k -= 0.02;
      }
    }
    this.last = tip;
    this.t = (this.t || 0) + dt;
    if (this.t > 0.3) {
      const wet = tip[1] < 0.05 && World.height(tip[0], tip[2]) < 0,
        left = washSkin(this.dm, this.pos, this.n_, 255 * this.t * 0.05, wet ? 99 : -99, 255 * this.t * 1.5, this);
      this.t = 0;
      if (!left) {
        this.on = false;
        this.k = 0;
      }
    }
  }
  wipe() {
    this.dm.fill(0);
    this.touched(0, this.n_);
    this.on = false;
    this.k = 0;
  }
  draw(vao, n, lod) {
    this.mesh.draw(lod && this.mesh.k2 ? this.vao2 : this.vao, n, lod);
  }
  free() {
    GoreTable.free(this.line);
    if (this.act.wnd === this) this.act.wnd = null;
    for (const v of [this.vao, this.vao2]) if (v) gl.deleteVertexArray(v);
    gl.deleteBuffer(this.vb);
  }
  get spill() {
    return this.blood;
  }
}
for (const k of ['dress', 'touched', 'flush', 'bind']) Coat.prototype[k] = Hide.prototype[k];

const Fire = {
  l: [],
  touch(p, r) {
    if (Wounds.level === 'none') return;
    for (const q of Stains.pools) if (q.blood.burns && !q.lit && hyp(q.x - p[0], q.z - p[2]) < r + q.r) this.pool(q);
    for (const f of G.foes) {
      const s = f.hides && f.hides[0] && f.hides[0].def.blood;
      if (!s || !s.burns || f.dead || f.alight || vdist(f.core(), p) > r) continue;
      if (f.hides.some(h => h.w.some(w => w.on && w.wet > 0.3))) this.catch_(f);
    }
  },
  pool(q) {
    q.lit = true;
    const n = clamp(round(q.r * 9), 2, 6);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rnd(1),
        d = q.r * rnd(0.1, 0.75);
      this.add([q.x + sin(a) * d, max(0, World.height(q.x, q.z)) + 0.01, q.z + cos(a) * d], rnd(0.12, 0.26) * (0.6 + q.r), rnd(4, 9), rnd(0, 0.5));
    }
    Snd.play('oilCatch', { p: [q.x, 0.1, q.z], v: 0.8 });
    Stains.add(q.x, q.z, q.r * 1.1, { kind: 'scorch', col: [0.004, 0.0035, 0.003], k: 0.8 });
  },
  catch_(f) {
    f.alight = true;
    Snd.play('oilCatch', { p: f.pos, v: 1 });
    const W = [];
    for (const h of f.hides) for (const w of h.w) if (w.on && w.wet > 0.2 && W.length < 4) W.push(w);
    for (const w of W) this.add(w.world([0, 0, 0]), 0.13, rnd(2.4, 4), rnd(0, 0.3), w, f);
  },
  add(p, s, life, wait, w, f) {
    if (this.l.length > 13) return;
    const q = { p, s: s * 0.2, on: 0, col: [1.5, 0.62, 0.16], sd: random() };
    FX.flames.push(q);
    this.l.push({ q, s, t: -wait, life, w, f });
  },
  step(dt) {
    for (let i = this.l.length - 1; i >= 0; i--) {
      const a = this.l[i];
      const act = a.f && (a.f.act || (a.f.acts && a.f.acts[0]));
      a.t += act && act.dis && act.dis[0] > 0.45 && a.t > 0 ? dt * 8 : dt;
      const u = a.t / a.life;
      if (u >= 1 || (a.w && (!a.w.on || a.w.h.line < 0))) {
        const k = FX.flames.indexOf(a.q);
        if (k >= 0) FX.flames.splice(k, 1);
        this.l.splice(i, 1);
        if (a.f) a.f.alight = false;
        continue;
      }
      if (a.t < 0) continue;
      a.q.on = smooth(0, 0.12, u) * (1 - smooth(0.7, 1, u));
      a.q.s = a.s * (0.4 + 0.6 * smooth(0, 0.25, u));
      if (a.w) {
        a.w.world(a.q.p);
        a.w.heat = max(a.w.heat, 0.5 * a.q.on);
        a.w.wet = max(0, a.w.wet - dt * 0.25);
        if (a.f && !a.f.dead) a.f.hp = max(1, a.f.hp - 1.6 * dt);
      }
      if (random() < dt * 5) FX.embers(a.q.p, 1, 0.6);
    }
  },
};

const PIECE_CORNERS = [];
for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) PIECE_CORNERS.push(vnorm([x, y, z]));
const PieceHide = {
  bind: Hide.prototype.bind,
  flush() {},
  draw() {
    this.mesh.draw();
  },
  free() {
    if (this.line >= 0) GoreTable.free(this.line);
    this.line = -1;
  },
  get spill() {
    return this.def.blood;
  },
};
function goneBones(u8, side, n, seen, hit = null, from = 0) {
  let c = 0;
  for (let i = from, s = 20 + from * 28; i < n; i++, s += 28)
    if (side[i] > 0) {
      c++;
      if (hit) hit[(i >> 6) + 1] = 1;
      for (let k = 0; k < 4; k++) if (u8[s + 4 + k]) seen[u8[s + k]] = 1;
    }
  return c;
}

function goneSums(hit, nq) {
  for (let b = 0; b < nq; b++) hit[b + 1] += hit[b];
}
function posedPoints(b, u16, n, lo, e, B, row, W, X) {

  let m = 0;
  for (let v = 0; v < n; v += 3, m++) {
    const u = v * 14,
      o = row + b[v * 28 + 20] * 12,
      x = lo[0] + u16[u] * e,
      y = lo[1] + u16[u + 1] * e,
      z = lo[2] + u16[u + 2] * e,
      a = m * 3;
    W[a] = B[o] * x + B[o + 1] * y + B[o + 2] * z + B[o + 3];
    W[a + 1] = B[o + 4] * x + B[o + 5] * y + B[o + 6] * z + B[o + 7];
    W[a + 2] = B[o + 8] * x + B[o + 9] * y + B[o + 10] * z + B[o + 11];
    X[0] += W[a];
    X[1] += W[a + 1];
    X[2] += W[a + 2];
  }
  X[0] /= m;
  X[1] /= m;
  X[2] /= m;
  return m;
}
function pieceSkin(b, from, n, loc, at, src, dm, wet) {
  for (let v = 0, s = 20, d = 0; v < n; v++, s += 28, d += 8) {
    for (let k = 0; k < 4; k++) b[s + k] = at + loc[b[s + k]];
    const f = from[v] * 8;
    if (f >= 0) for (let k = 0; k < 8; k++) dm[d + k] = src[f + k];
    else {
      for (let k = 0; k < 8; k++) dm[d + k] = 0;
      dm[d + 4] = wet;
    }
  }
}
function farthest(W, m, X, dx, dy, dz) {
  let b = 0,
    bv = -1e9;
  for (let i = 0, a = 0; i < m; i++, a += 3) {
    const v = (W[a] - X[0]) * dx + (W[a + 1] - X[1]) * dy + (W[a + 2] - X[2]) * dz;
    if (v > bv) {
      bv = v;
      b = i;
    }
  }
  return b;
}

const ragged = (x, y, z, sd) =>
  Math.sin(x * 61 + sd) * Math.sin(y * 57 + sd * 1.7) * Math.sin(z * 63 - sd) * 0.007 + Math.sin(x * 173 - sd) * Math.sin(y * 151 + z * 167) * 0.003;

function limbRuns(V, set, n, rg) {
  let a = 0,
    b = 0,
    c = 0,
    d = 0,
    e = 0,
    f = 0,
    g = 0,
    h = 0,
    m = 0;
  for (let k = 0; k < set.length && k < 256; k++)
    if (set[k]) {
      const q = 1 << (k & 31);
      if (k < 32) a |= q;
      else if (k < 64) b |= q;
      else if (k < 96) c |= q;
      else if (k < 128) d |= q;
      else if (k < 160) e |= q;
      else if (k < 192) f |= q;
      else if (k < 224) g |= q;
      else h |= q;
    }
  for (let i = 0, o = 0; i < n; i += 64, o += 8) {
    if (!((V[o] & a) | (V[o + 1] & b) | (V[o + 2] & c) | (V[o + 3] & d) | (V[o + 4] & e) | (V[o + 5] & f) | (V[o + 6] & g) | (V[o + 7] & h))) continue;
    if (m && rg[m - 1] === i) rg[m - 1] = Math.min(n, i + 64);
    else {
      rg[m++] = i;
      rg[m++] = Math.min(n, i + 64);
    }
  }
  return m;
}
function planeSide(P, dom, n, B, row, p, N, rule, out) {
  for (let i = 0, k = 0; i < n; i++, k += 3) {
    if (rule[dom[i]]) {
      out[i] = rule[dom[i]];
      continue;
    }
    const o = row + dom[i] * 12,
      x = P[k],
      y = P[k + 1],
      z = P[k + 2],
      a = B[o] * x + B[o + 1] * y + B[o + 2] * z + B[o + 3] - p[0],
      b = B[o + 4] * x + B[o + 5] * y + B[o + 6] * z + B[o + 7] - p[1],
      c = B[o + 8] * x + B[o + 9] * y + B[o + 10] * z + B[o + 11] - p[2];
    const d = a * N[0] + b * N[1] + c * N[2];
    out[i] = d > 0.03 || d < -0.03 ? d : d + ragged(x, y, z, 5);
  }
}

const Gore = {
  programs(P) {
    P.bead = new Program('bead', VS_BEAD, FS_BEAD);
    P.stamp = new Program('stamp', VS_STAMP, FS_STAMP);
    P.chip = new Program('chip', VS_CHIP, FS_CHIP, R.Q.hq ? 'HQ=1' : '');
    P.wall = new Program('wall', VS_WALL, FS_WALL);
    P.lens = new Program('lens', VS_LENS, FS_LENS);
    P.plainW = new Program('plainW', VS_MAIN, FS_MAIN, (R.Q.hq ? 'HQ=1 ' : '') + 'PLAIN=1 CUT=1 WND=1');
  },
  init() {
    Wounds.cap = [8, 12, 16][R.q];
    Spill.cap = [160, 320, 640][R.q];
    Spill.q = [0.55, 0.85, 1.25][R.q];
    Debris.maxPieces = [5, 7, 18][R.q];
    Debris.cap = [50, 100, 160][R.q];
    Spill.init();
    Stains.init();
    Debris.init();
    Tissue.init();
    const l = typeof Save !== 'undefined' && Save.note && Save.note('gore');
    if (l) Wounds.level = l;
    WallMarks.init();
    LensDrops.init();
  },

  hook() {
    if (this.hooked || typeof Player === 'undefined') return;
    this.hooked = true;
    const strike = Player.prototype.strike;
    Player.prototype.strike = function (c, ...r) {
      let a0 = this.lastA,
        b0 = this.lastB;
      const P = this.body,
        body = !!c.body,
        a1 = P.blade(c.from === undefined ? 0.12 : c.from),
        b1 = P.blade(1.32),
        big = !!(c.heavy || this.state === 'H1');
      if (!a0 || !b0 || vdist(b0, b1) > 1.6) {

        const w = [-sin(this.yaw) * 0.05, 0.09, -cos(this.yaw) * 0.05];
        a0 = vadd(a1, vmul(w, 0.3));
        b0 = vadd(b1, w);
      }
      const go = !body;
      Wounds.swing(
        go
          ? { who: this, a0, b0, a1, b1, dt: max(1e-4, G.dt), kind: c.thrust ? 'stab' : 'cut', power: (big ? 1.7 : c.big || this.state === 'L3' ? 1.2 : 1) * (1 + 0.5 * (this.charge || 0)), dent: big ? 0.045 : 0, dentR: 0.13, ed: this.rig.edge, blade: u => P.blade(lerp(0.12, 1.32, u)) }
          : null,
      );
      const x = strike.call(this, c, ...r),
        w = Wounds.edge && Wounds.edge.on;
      Wounds.still(max(1e-4, G.dt));
      if (w) {

        G.stop *= w.stop;
        G.trauma = min(1.25 * G.calm, G.trauma * w.shake);
        if (Input.buzz) Input.buzz(round(w.buzz));
      }
      if (go && !Wounds.blows.some(b => b.on)) Clash.edge(this, a0, b0, a1, b1, max(1e-4, G.dt), big);
      return x;
    };
    const step = Player.prototype.step;
    if (step)
      Player.prototype.step = function (f, ...r) {
        const x = step.call(this, f, ...r),
          a = this.mo && this.mo.steps && this.mo.steps.f && this.mo.steps.f[f],
          b = !a && this.rig.feet && this.rig.feet[f];
        if (a) GoreHero.foot(a.x, a.gy, a.z, this.yaw);
        else if (b) GoreHero.foot(b.w[0], b.gy, b.w[2], this.yaw);
        return x;
      };

    if (typeof Impact !== 'undefined') {
      const land = Impact.land;
      Impact.land = function (p, m = 1, o = {}) {
        land.call(this, p, m, o);
        Debris.scar(p, m, o);
      };
      Impact.chips = (p, r, s) => Debris.grit(p, r, s);
    }

    const flare = G.flarePulse;
    G.flarePulse = function (p, r) {
      flare.call(this, p, r);
      for (const f of this.foes) {
        if (f.dead || f.dormant || !f.hides) continue;
        const c = f.core(),
          d = vdist(c, p) - f.r;
        if (d > 1.7) continue;
        const k = 1 - max(0, d) / 1.7;
        Wounds.burn(f, vmad(c, vnorm(vsub(p, c)), f.r * 0.9), 0.24 + 0.12 * k, 0.55 * k);
      }
      Fire.touch(p, 2.4);
    };
    Bus.on('kill', d => d.foe && Wounds.spent(d.foe));
    const take = Player.prototype.takeHit;
    if (take)
      Player.prototype.takeHit = function (h) {
        const r = take.call(this, h);
        if (r === 'hit') GoreHero.hit(this, h);
        return r;
      };
  },
  step(dt) {
    this.hook();
    for (const f of G.foes) {
      if (!f.watched) Wounds.watch(f);
      if (!f.hides && !f.gone && (f.act || f.acts) && G.player && dist2(f.pos, G.player.pos) < 34) {
        let ok = true;
        for (const a of f.acts || [f.act]) if (a && a.skin && a.mesh && !a.copies && !a.numb && !Anatomy.soon(a.mesh)) ok = false;
        if (ok) {
          Wounds.ready(f);
          break;
        }
      }
    }
    Perf.mark('soon');
    Soon.step();
    Perf.end(), Perf.mark('cuts');
    Cuts.spent = 0;
    Cuts.step();
    Perf.end(), Perf.mark('wounds');
    Wounds.update(dt);
    Passing.step(dt);
    Perf.end(), Perf.mark('blood');
    if (!Perf.off.blood) Spill.step(dt), Stains.step(dt);
    Perf.end(), Perf.mark('pieces');
    if (!Perf.off.pieces) Debris.step(dt);
    Perf.end(), Perf.mark('tissue');
    if (!Perf.off.pieces) Tissue.step(dt);
    Perf.end(), Perf.mark('blood');
    if (!Perf.off.blood) BloodWater.step(dt);
    Fire.step(dt);
    if (!Perf.off.blood) LensDrops.step(dt);
    Perf.end();
    GoreHero.step(dt);

    for (const h of Wounds.hides) if (h.on && h.act.flash) h.act.flash[3] *= 0.3;
    const eye = G.lastCam ? G.lastCam.pos : G.player && G.player.pos;
    if (!Perf.off.pieces) for (const q of Debris.pieces) if (q.r > 0.16 || !eye || dist2(q.x, eye) < 11) R.actors.push(q.act);
    const p = G.focus || (G.player && G.player.pos);
    if (p && !Perf.off.blood) Stains.flush(p[0], p[2], p[1]);
  },
  water(p) {
    const C = BloodWater.c,
      a = (this.wa = this.wa || new Float32Array(56)),
      b = (this.wb = this.wb || new Float32Array(56));
    for (let i = 0; i < C.length; i++) {
      const q = C[i],
        s = q.s,
        c2 = s.c2;
      a[i * 4] = q.x;
      a[i * 4 + 1] = q.z;
      a[i * 4 + 2] = q.r * 1.5;
      a[i * 4 + 3] = q.k * (0.4 + 0.6 * s.op);
      for (let c = 0; c < 3; c++) b[i * 4 + c] = (c2 ? lerp(s.col[c], c2[c], 0.6) : s.col[c]) * 1.4;
      b[i * 4 + 3] = q.sd;
    }
    p.set('uBN', C.length);
    if (C.length) p.set('uBC', a).set('uBK', b);
  },


  send(eye) {
    GoreTable.upload();
    for (const h of Wounds.hides) if (h.dm) h.flush();
    if (!Perf.off.pieces) Tissue.lay(eye);
  },

  solid(VP, eye) {
    if (Perf.off.pieces) return;
    Debris.draw(VP, eye);
    Tissue.draw(VP, eye);
  },

  ground(p) {
    if (p.u.uSec) p.set('uSec', Section.all || R.noPic);
    if (p.u.uStR) p.set('uStC', Stains.col).set('uStW', Stains.wet).set('uStR', Stains.c[0], Stains.c[1], STAIN_M, Stains.on ? 1 : 0);
  },
};
{
  const { init, step, draw } = FX;
  FX.init = function () {
    init.call(this);
    Gore.init();
  };
  FX.step = function (dt) {
    step.call(this, dt);
    Gore.step(dt);
  };

  FX.ichor = function (p, dir, n = 20, c) {
    const f = Wounds.now || G.foes.find(f => f.blood === c);
    if (Wounds.now && Wounds.told) return;
    if (f && f.pierced) return Wounds.rip(f, dir);
    if (f && f.state === 'spit' && Wounds.level !== 'none') return Spill.burst(p, dir, { blood: Wounds.facts(f).blood, amount: n / 26, speed: 3.6 });
    Spill.burst(p, dir, { blood: f ? Wounds.facts(f).blood : 'brine', amount: n / 20, speed: 3 });
  };
  R.early.push(c => Perf.off.blood || Spill.early(c));
  FX.draw = function (c) {
    draw.call(this, c);
    if (Perf.off.blood) return;
    WallMarks.draw(c);
    Spill.draw(c);
    LensDrops.draw(c);
  };
}
