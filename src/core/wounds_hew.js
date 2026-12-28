// ───────────────────────── what a blow takes out of a body that goes on living ─────────────────────────
// A limb comes off through BodyParts.off. This is for all the rest of it: a hard blow hews a piece out of trunk, thigh or shoulder, as an axe does out of a trunk of
// wood. What the edge scooped out is a lens whose lower half lies in the body: along the way the blade went it is long, across it narrow. Carve takes
// that lens out of the mesh itself, so the outline of the creature has the notch from then on; Section lays the inside open in the bowl that is left, with the
// bones that run through it left standing as rods; and what was cut out flies off as a piece with the same face underneath and the skin still on top.
// Nothing about it is chosen: place, direction, length and depth are those of the wound the blade made (wounds.js), its ragged edge comes from its seed.
const Hew = {
  most: 5, // pieces out of one body
  // is this wound one that takes a piece with it? k: how hard the blow was, done: it has taken something off this body already
  wants(f, h, w, k, done) {
    if (Wounds.level !== 'full' || f.gone || (f.hewn || 0) >= this.most || h.an.n > 60000 || w.kind === 'stab' || w.kind === 'crush' || w.kind === 'bite') return false;
    const M = MATTER[w.matter] || MATTER.skin,
      no = h.def.hew;
    if (no === 0 || w.L < 0.03 || w.D < 0.01 || (M.metal && k < 1.5)) return false;
    // No blow shall leave the body as it was. A heavy one takes a piece, a light one mostly does, unless it has had a limb already; and what is hurt gives sooner
    const hurt = f.maxHp ? 1 - clamp(f.hp / f.maxHp, 0, 1) : 0;
    return random() < (done ? 0.2 + 0.3 * hurt : k >= 1.5 ? 1 : 0.62 + 0.38 * hurt) * (no === undefined ? 1 : no);
  },
  // how much body there is under a place: the nearest skin below it that faces the other way
  thick(h, c, n) {
    const { pos: P, nrm: N, n: m } = h.an;
    let th = 1e9;
    for (let i = 0, p = 0; i < m; i++, p += 3) {
      const x = P[p] - c[0],
        y = P[p + 1] - c[1],
        z = P[p + 2] - c[2],
        d = -(x * n[0] + y * n[1] + z * n[2]);
      if (d < 0.012 || d > th || N[p] * n[0] + N[p + 1] * n[1] + N[p + 2] * n[2] > -40) continue;
      if (x * x + y * y + z * z - d * d < 0.0012 + d * d * 0.05) th = d;
    }
    return th > 1 ? 0.2 : th;
  },
  // how far apart the corners of the skin lie there
  grain(h, w) {
    const { pos: P, wo, wl } = h.an,
      v = h.near(w.c, w.bone);
    if (!wo || v < 0) return 0.02;
    let s = 0,
      n = 0;
    for (let j = wo[v]; j < wo[v + 1]; j++) {
      const u = wl[j],
        d = hyp(P[u * 3] - P[v * 3], P[u * 3 + 1] - P[v * 3 + 1], P[u * 3 + 2] - P[v * 3 + 2]);
      if (d > 1e-5) ((s += d), n++);
    }
    return n ? s / n : 0.02;
  },
  // the lens: its middle and half axes in the wound's own directions, all in bind space
  lens(h, w, k) {
    const n = w.nn,
      s = w.side().slice(),
      t = w.t,
      c = w.c,
      M = MATTER[w.matter] || MATTER.skin,
      th = this.thick(h, c, n),
      // cloth, and whatever is no thicker than a strap, is cut right through: a piece of it goes, and what it covered is seen
      thin = M.look === 1 || th < 0.03,
      d = thin ? clamp(th < 0.03 ? th + 0.012 : 0.05, 0.024, 0.06) : min(clamp(w.D * 1.25 + 0.012 * k, 0.026, 0.085), th * 0.5),
      // (a large body is made of large pieces of skin: the notch has to be larger than one of them)
      e = this.grain(h, w),
      as = max(clamp((0.042 + 0.55 * w.D) * (0.8 + 0.25 * k), 0.034, 0.1), min(0.15, e * 1.2)),
      at = max(clamp(w.L * 1.05 + 0.02, as * 1.15, 0.2), min(0.24, e * 1.7));
    if (d < 0.014) return null;
    return { c: c.slice(), n: n.slice(), s, t: t.slice(), az: 2 * d, z0: d, as: as / 0.866, at: at / 0.866, lean: clamp(w.lean || 0, -0.9, 0.9), d, sd: w.seed * 50, th, thin };
  },
  // how far inside the lens a place lies, in metres or nearly
  in(E, x, y, z) {
    const a = x - E.c[0],
      b = y - E.c[1],
      c = z - E.c[2],
      e = a * E.n[0] + b * E.n[1] + c * E.n[2],
      u = (a * E.s[0] + b * E.s[1] + c * E.s[2] + E.lean * min(e, 0)) / E.as,
      v = (a * E.t[0] + b * E.t[1] + c * E.t[2]) / E.at,
      w = (e - E.z0) / E.az;
    return (1 - Math.sqrt(u * u + v * v + w * w)) * E.as;
  },
  // its floor over a place of its plane (p: across, along), measured from its middle along n
  floor(E, p, q) {
    let e = -E.d;
    for (let i = 0; i < 2; i++) {
      const u = (p + E.lean * e) / E.as,
        v = q / E.at;
      e = E.z0 - E.az * Math.sqrt(max(0, 1 - u * u - v * v));
      if (e > 0) return e;
    }
    return e;
  },
};
Object.assign(BodyParts, {
  // the wound is built as it stands (wounds_gash.js), when its turn comes
  opens(f, h, w) {
    if (Gash.wants(h, w)) Cuts.add(f, 'gash' + (f.gashes = (f.gashes || 0) + 1), Gash.make(h, w), () => 0);
  },
  // a piece goes with it, if there is one to take; else it stays the wound it is
  takes(f, h, w, k, v, o = {}) {
    Cuts.add(f, 'hew' + (f.hews = (f.hews || 0) + 1), this.hewing(f, h, w, k, v), r => {
      if (!r) return w.on && w.h === h && (Tissue.wound(w, { o }), this.opens(f, h, w));
      w.on = false;
      w.write();
    });
  },
  // the piece itself, in steps (Cuts)
  *hewing(f, h, w, k, v) {
    const E = Hew.lens(h, w, k);
    if (!E) return null;
    const an = h.an,
      n = an.n,
      P = an.pos,
      side = this.side && this.side.length >= n ? this.side : (this.side = new Float32Array(n)),
      B = this.bones(f, h),
      // a limb that hangs down before the place is not hewn along with it
      other = (this.stay = this.stay || new Uint8Array(256)).fill(0);
    if (B.length) for (const q of h.def.parts || []) if (q.bone !== undefined && !this.under(B, q.bone, w.bone)) for (let b = 0; b < an.nb; b++) if (this.under(B, q.bone, b)) other[b] = 1;
    let only = -1;
    const woven = (MATTER[w.matter] || MATTER.skin).look === 1;
    if (E.thin && !woven) only = an.islands()[h.near(w.c, w.bone)];
    const reach = max(E.as, E.at) * 1.05,
      set = (x, out) => {
        const p = x.an.pos,
          dom = x.an.dom,
          I = only >= 0 ? x.an.islands() : null;
        for (let i = 0, j = 0; i < x.an.n; i++, j += 3) {
          const a = p[j] - E.c[0],
            b = p[j + 1] - E.c[1],
            c = p[j + 2] - E.c[2];
          if (a > reach || a < -reach || b > reach || b < -reach || c > reach || c < -reach || other[dom[i]] || (I && (x !== h || I[i] !== only))) {
            out[i] = -1;
            continue;
          }
          const d = Hew.in(E, p[j], p[j + 1], p[j + 2]);
          if (woven && d > -0.03 && (MATTER[x.matterAt(i)] || MATTER.skin).look !== 1) {
            out[i] = -1; // the blade took the coat, and not what is in it
            continue;
          }
          out[i] = d > 0.03 || d < -0.03 ? d : d + ragged(p[j], p[j + 1], p[j + 2], E.sd) * 0.9;
        }
      };
    set(h, side);
    yield;
    const r = yield* this.parting(f, h, side, { c: E.c, n: E.n, mid: null, bone: w.bone, other: set, matter: w.matter, seed: w.seed, v, id: 'hew', life: 16, bowl: E });
    if (r) f.hewn = (f.hewn || 0) + 1;
    return r;
  },
});

// ───── a limb that is off but for a strip of hide. It hangs from the last place the blade had to go through, swings as the body moves, and falls when it has swung
// enough, or at the next blow
Object.assign(BodyParts, {
  // The skin the edge met first says little about what else lay in its way: an arm held out, a leg behind the coat. So the way of the edge is laid through the limbs as they
  // stand now: each one that it crosses near the place it struck takes the blow as well, and what has had enough comes off there, at that slant. One for a light blow, two for a heavy
  across(f, h, hit, dmg, e, q0) {
    const L = h.def.parts,
      B = this.bones(f, h),
      n = Wounds.plane,
      far = vdist(e.a1, e.b1) + 0.4;
    if (!L || !B.length || Wounds.level !== 'full') return 0;
    const C = [];
    for (const q of L) {
      if (q === q0 || q.dry || q.bone === undefined || q.mesh || f.lost[q.id] || (q.only === 'dead' && !f.dead) || Cuts.has(f, q.id)) continue;
      let best = null;
      for (let k = q.bone; k < min(B.length, h.an.nb); k++) {
        if (!B[k] || !this.under(B, q.bone, k) || !(h.an.ball[k * 4 + 3] > 0)) continue;
        const c = B.findIndex((b, i) => i > k && b && b[3] === k && hyp(b[0] - B[k][0], b[1] - B[k][1], b[2] - B[k][2]) > 0.05),
          a0 = [B[k][0], B[k][1], B[k][2]],
          a1 = c > 0 ? [B[c][0], B[c][1], B[c][2]] : [h.an.ball[k * 4], h.an.ball[k * 4 + 1], h.an.ball[k * 4 + 2]],
          p0 = h.toWorld(k, a0, [0, 0, 0]),
          p1 = h.toWorld(k, a1, [0, 0, 0]),
          d0 = vdot(vsub(p0, hit.p), n),
          d1 = vdot(vsub(p1, hit.p), n);
        if (d0 * d1 > 0 && min(abs(d0), abs(d1)) > 0.05) continue;
        const t = clamp(d0 / (d0 - d1 || 1e-6), 0.1, 0.92),
          x = vlerp(p0, p1, t),
          l = vdist(x, hit.p);
        if (l > 0.62 || vdist(x, e.a1) > far || (best && best.l < l)) continue;
        best = { q, l, k, c: vlerp(a0, a1, t) };
      }
      if (best) C.push(best);
    }
    C.sort((a, b) => a.l - b.l);
    let took = 0;
    for (const x of C.slice(0, hit.heavy ? 3 : 2)) {
      if (took >= (hit.heavy ? 2 : 1)) break;
      if (!Wounds.gives(f, hit, dmg * (0.95 - 0.5 * x.l), x.q)) continue;
      took++;
      Cuts.add(f, x.q.id, this.offing(f, h, x.q, { c: x.c, n: vnorm(h.turnBind(x.k, n)), bone: x.k, matter: 'skin', v: hit.v, h: hit }), () => 0);
    }
    return took;
  },
  hangs(pc, h, o, S) {
    if (!S.big || !S.big.s.length) return;
    // the last of it to be cut lies furthest along the way the blade went
    const d = h.turnBind(o.bone, vnorm(o.v));
    let p = null,
      b = -1e9;
    for (const i of S.big.s) {
      const q = Section.spot(S, i, 0),
        k = vdot(vsub(q, o.c), d);
      if (k > b) ((b = k), (p = q));
    }
    const at = pc.carry(pc.map.indexOf(o.bone), p, [0, 0, 0]);
    if (!at.every(Number.isFinite)) return;
    pc.hang = { h, f: h.foe, b: o.sbone === undefined ? o.bone : o.sbone, p, l: vsub(at, pc.x), at, go: [0, 0, 0], t: rnd(1.6, 5.5), n: h.foe ? h.foe.hitT : 0 };
    vcopy(pc.v, [0, 0, 0]);
    pc.w = vmul(pc.w, 0.4);
  },
  // where it hangs now; false: it hangs no more
  held(pc, dt) {
    const H = pc.hang,
      f = H.f,
      h = H.h;
    H.t -= dt;
    if (H.t < 0 || h.line < 0 || !f || f.gone || (f.dead && (H.t = min(H.t, 0.5)) < 0.05) || h.gone === null) return this.lets(pc), false;
    const p = h.toWorld(H.b, H.p, [0, 0, 0]);
    if (dt > 1e-4) for (let c = 0; c < 3; c++) H.go[c] = clamp((p[c] - H.at[c]) / dt, -9, 9);
    vcopy(H.at, p);
    pc.t = min(pc.t, 0.5);
    pc.rest = 0;
    // it lies against the body it hangs from, and not in it
    const c = f.core(),
      dx = pc.x[0] - c[0],
      dz = pc.x[2] - c[2],
      l = hyp(dx, dz) || 1,
      R_ = (f.r || 0.5) * 0.62 + pc.r * 0.5;
    if (l < R_ && abs(pc.x[1] - c[1]) < 1) {
      const k = (R_ - l) * 26 * dt * 10;
      pc.v[0] += (dx / l) * k;
      pc.v[2] += (dz / l) * k;
    }
    return true;
  },
  lets(pc) {
    pc.t = 0;
    Snd.play(pc.hang.h.def.inside === 'rope' ? 'cutRope' : 'cutFlesh', { p: pc.x.slice(), v: 0.5, r: 1.2 });
  },
});
// ───────────────────────── what it wears comes off piece by piece ─────────────────────────
// Parts with `dry` and `near` (metres): a blow whose edge passes that near to one shakes it, and when it has had enough (hp) it goes, whole, with the sound of its stuff.
// The nearest first, and no more than one to a blow
const Worn = {
  mid(h, q) {
    const K = q.mid_ || (q.mid_ = new WeakMap());
    let m = K.get(h.an);
    if (m) return m;
    const an = h.an,
      ids = q.at ? BodyParts.shell(h, q) : null,
      I = an.islands(),
      n = {};
    m = { p: [0, 0, 0], b: 0, n: 0 };
    for (let i = 0; i < an.n; i++) {
      if (ids ? !ids.includes(I[i]) : q.bone !== undefined && an.dom[i] !== q.bone) continue;
      m.n++;
      for (let c = 0; c < 3; c++) m.p[c] += (an.pos[i * 3 + c] - m.p[c]) / m.n;
      n[an.dom[i]] = (n[an.dom[i]] || 0) + 1;
    }
    for (const b in n) if (n[b] > (n[m.b] || 0)) m.b = +b;
    K.set(an, m);
    return m;
  },
  struck(f, h, hit, dmg, q0) {
    if (Wounds.level === 'none' || !hit.p) return false;
    let q = q0 && q0.dry ? q0 : null,
      d = 1e9;
    if (!q)
      for (const x of h.def.parts || []) {
        if (!x.dry || !x.near || f.lost[x.id]) continue;
        const g = f.hides[x.mesh || 0];
        if (!g || g.line < 0) continue;
        const m = this.mid(g, x);
        if (!m.n) continue;
        const p = g.toWorld(m.b, m.p, [0, 0, 0]),
          e = vsub(p, hit.p),
          off = abs(vdot(e, Wounds.plane)), // how far from the way the edge took
          l = vlen(e);
        if (off < x.near && l < x.near * 2.6 && l < d) ((d = l), (q = x));
      }
    if (!q || (q.only === 'dead' && !f.dead)) return false;
    const P = (f.partHp = f.partHp || {});
    if (P[q.id] === undefined) P[q.id] = (q.hp === undefined ? 18 : q.hp) * rnd(0.5, 1.2);
    if ((P[q.id] -= dmg * (hit.heavy ? 1.6 : 1)) > 0) return false;
    const g = f.hides[q.mesh || 0],
      m = this.mid(g, q);
    Cuts.add(f, q.id, BodyParts.offing(f, g, q, { c: m.p.slice(), n: [0, 1, 0], bone: m.b, matter: 'iron', v: hit.v ? vmul(hit.v, 0.6) : [0, 1, 0], h: hit }), () => 0);
    return true;
  },
};
