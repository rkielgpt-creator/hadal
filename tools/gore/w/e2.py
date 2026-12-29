P='src/core/wounds.js';s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("    this.noise(h, dmg);\n  },\n  // what was met","""    this.jolt(best, h, e, f);
    this.noise(h, dmg);
  },
  // the blow goes on through the body as a wave, and a sheet of what was in it leaves with the edge
  jolt(x, h, e, f) {
    const M = MATTER[h.matter] || MATTER.skin,
      i = x.an.d.ix[h.tri] * 3,
      d = x.turnBind(h.bone, h.swing || h.dir || WDOWN),
      l = vlen(d) || 1,
      pw = (e.power || 1) * (h.heavy ? 1.3 : 1);
    if (M.soft > 0.6) x.jolt = { t: 0, p: x.an.pos.slice(i, i + 3), d: vmul(d, 1 / l), k: min(0.04, 0.017 * pw * M.soft) * (this.level === 'less' ? 0.5 : 1) };
    const s = x.def.blood;
    if (M.hard > 0.5 || !s.run || !h.p || !h.n) return;
    const v = vnorm(h.v || h.swing || h.dir || [0, 0, 1]);
    Spill.sheet(h.p, vnorm([v[0] * 0.8 + h.n[0], v[1] * 0.45 + h.n[1] + 0.3, v[2] * 0.8 + h.n[2]]), s, pw * (f.dead ? 1.5 : 1));
  },
  // the whole of it shows what it has been through: sores and stains that were not there at the start, thicker each time a third of its life is gone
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
  // it is over: what was left in it spreads out where it fell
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
  // what was met""")
r("    if (r === 'none') return r;\n","    if (r === 'none') return r;\n    this.batter(f);\n")
r("    for (const h of this.hides) {\n      if (!h.on) continue;\n      for","    for (const h of this.hides) {\n      if (!h.on) continue;\n      if (h.jolt) h.jolt.t += dt;\n      if (h.ember) h.ember = max(0, h.ember - dt * (h.ember > 0.5 ? 0.45 : 0.12));\n      for")
r("      if (any) {\n        h.on = true;","      if (any) {\n        h.on = true;\n        h.ember = max(h.ember || 0, min(1, 0.45 + 0.6 * k));")
# inference
r("    const b = d.blood || (f.blood && f.blood[0] > 0.5 ? 'blood' : 'brine'),","    const g = d.inside && d.blood ? {} : this.guess(f),\n      b = d.blood || (f.blood && f.blood[0] > 0.5 ? 'blood' : g.blood || 'brine'),")
r("r = { tough: 1, inside: 'drowned', ...d,","r = { tough: 1, inside: g.inside || 'drowned', ...d,")
r("  // give every skinned part of a creature somewhere","""  // a creature that has not said what it is made of is judged by most of what can be seen of it. Clothes and straps say nothing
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
  // give every skinned part of a creature somewhere""")
r("// ───── the table the shader reads","""// ───── what is likely to be inside something that looks like this, and what runs out of it (Wounds.guess)
const MADE_OF = {
  skin: ['drowned', 'brine'], flesh: ['drowned', 'brine'], bone: ['marrow', 'blood'], shell: ['jelly', 'brine'], wood: ['wood', 'tar'], rope: ['rope', 'water'],
  wax: ['wax', 'wax'], tar: ['drowned', 'tar'], stone: ['stone', 'dust'], glass: ['light', 'light'], iron: ['hollow', 'water'], bronze: ['hollow', 'water'], slag: ['slag', 'slag'], silt: ['silt', 'silt'],
}; // prettier-ignore
// ───── the table the shader reads""")
r("    const take = Player.prototype.takeHit;","    Bus.on('kill', d => d.foe && Wounds.spent(d.foe));\n    const take = Player.prototype.takeHit;")
open(P,'w').write(s)

P='src/foes/bodies.js';s=open(P).read()
r("  // an abbess of nacre","""  // the second saint, carved from old keels and caulked with pitch: he splinters, and what he weeps is black
  say('ebb', {
    blood: { is: 'tar', run: 0.7 },
    inside: { is: 'wood', n: 2.2 },
    tough: 0.9,
    bruise: [0.8, 0.74, 0.66],
    where: { layer: { SKIN: 'wood', FLESH: 'wood', IVORY: 'wood', BONE: 'wood', MEMBRANE: 'cloth' } },
  });
  // an abbess of nacre""")
open(P,'w').write(s)

P='src/core/spill.js';s=open(P).read()
r("  // a rope of liquid: beads","""  // a sheet of it, thrown off a blow: it opens like a fan, tears into holes and is gone in half a second. Works its own way, without beads
  sheet(p, d, blood, k = 1) {
    if (Wounds.level !== 'full') return;
    const s = spillOf(blood);
    if (!s.hold || s.dust) return;
    this.mist(p, d, s, k);
    if (R.q === 0 && k < 1.2) return;
    if (this.sheets.length > 5) this.sheets.shift();
    const v = (1.9 + 1.3 * k) * rnd(0.85, 1.15);
    this.sheets.push({ p: p.slice(), v: vmul(d, v), w: (0.05 + 0.035 * k) * (s.thick || 1), t: 0, life: rnd(0.34, 0.46) * (0.8 + 0.2 * k), s, sd: random() * 0.98 });
  },
  // the finest of it hangs for a moment as a haze
  mist(p, d, s, k = 1) {
    const c = s.c2 && s.c2[0] > s.col[0] ? vlerp(s.col, s.c2, 0.5) : s.col,
      n = R.q === 0 ? 1 : k > 1.2 ? 3 : 2;
    if (s.op < 0.3) return;
    for (let i = 0; i < n; i++)
      FX.add({ p: vmad(p, d, 0.05 + 0.08 * i), v: vadd(vmul(d, rnd(0.7, 2) * k), [rnd(-0.3, 0.3), rnd(-0.1, 0.35), rnd(-0.3, 0.3)]), t: 1, s: rnd(0.05, 0.09), s1: rnd(0.24, 0.42) * (0.7 + 0.3 * k), c: vmul(c, s.glow > 1 ? 0.5 : 0.8), a: 0.42, l: rnd(0.35, 0.75), d: 4.5, g: -0.8, w: rnd(-1, 1), fi: 0.06 });
  },
  stepSheets(dt) {
    for (let i = this.sheets.length - 1; i >= 0; i--) if ((this.sheets[i].t += dt) > this.sheets[i].life) this.sheets.splice(i, 1);
  },
  // a rope of liquid: beads""")
r("  solids: [],\n","  solids: [],\n  sheets: [], // thin ones, thrown off a blow\n")
r("    const i = this.bead(k, p[0], p[1], p[2], v[0], v[1], v[2], r *","    const j = 0.09 * hypot(v[0], v[1], v[2]),\n      i = this.bead(k, p[0], p[1], p[2], v[0] + rnd(-j, j), v[1] + rnd(-j, j), v[2] + rnd(-j, j), r *")
r("        r = (0.0046 + 0.0085 * pow(random(), 1.7)) * th;\n","        r = (0.0046 + 0.0085 * pow(random(), 1.7)) * th,\n        ph = rnd(TAU),\n        cu = rnd(0.12, 0.34);\n")
r("""          x = (a[0] + b[0] * u) * q,
          y = (a[1] + b[1] * u) * q,
          z = (a[2] + b[2] * u) * q,""","""          // no jet is straight: it leaves a moving, ragged mouth
          x = (a[0] + b[0] * u + cu * sin(ph + u * 4.3)) * q,
          y = (a[1] + b[1] * u + cu * sin(ph * 1.7 + u * 5.1)) * q,
          z = (a[2] + b[2] * u + cu * cos(ph + u * 3.7)) * q,""")
r("    this.ties.length && this.stepTies(dt);","    this.sheets.length && this.stepSheets(dt);\n    this.ties.length && this.stepTies(dt);")
r("    this.buf = new Float32Array(BEADS * 16);\n    this.vb = gl.createBuffer();\n    this.vao = gl.createVertexArray();\n    gl.bindVertexArray(this.vao);\n    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);\n    gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength","    this.buf = new Float32Array(SPILL_DRAW * 16);\n    this.to = new Int16Array(BEADS);\n    this.vb = gl.createBuffer();\n    this.vao = gl.createVertexArray();\n    gl.bindVertexArray(this.vao);\n    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);\n    gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength")
r("const BEADS = 640;","const BEADS = 640,\n  SPILL_DRAW = 1024; // pieces drawn: a thread between two beads is bent into up to three")
r("    if (!this.n) return;\n    const B = Beads,\n      D = this.buf;\n    let m = 0;\n","""    if (!this.n && !this.sheets.length) return;
    const B = Beads,
      D = this.buf,
      T = this.to,
      bend = R.q === 0 ? 1 : R.q === 1 ? 2 : 3;
    let m = 0;
    for (const q of this.sheets) {
      // the front runs ahead, the root hangs back; both fall
      const u = q.t / q.life,
        a = (1 - Math.exp(-3 * q.t)) / 3 + 0.012,
        b = a * 0.12,
        f = q.s.g * 0.5 * q.t * q.t,
        o = m++ * 16;
      for (let c = 0; c < 3; c++) {
        D[o + c] = q.p[c] + q.v[c] * a - (c === 1 ? f : 0);
        D[o + 4 + c] = q.p[c] + q.v[c] * b - (c === 1 ? f * 0.5 : 0);
        D[o + 8 + c] = q.s.col[c];
      }
      D[o + 3] = q.w * (0.5 + 5.5 * a);
      D[o + 7] = q.w * (0.3 + 1.4 * a);
      D[o + 11] = q.s.glow;
      D[o + 12] = -2;
      D[o + 13] = q.sd;
      D[o + 14] = max(0.55, q.s.op);
      D[o + 15] = u;
    }
    if (bend > 1) {
      T.fill(-1, 0, this.n);
      for (let i = 0; i < this.n; i++) if (B.t[i] > 0 && B.l[i] >= 0) T[B.l[i]] = i;
    }
""")
r("      if (B.t[i] <= 0) continue;\n      const s = this.kinds[B.k[i]],\n        o = m++ * 16,","      if (B.t[i] <= 0) continue;\n      if (m > SPILL_DRAW - 4) break;\n      const s = this.kinds[B.k[i]],\n        o = m++ * 16,")
r("      D[o + 15] = s.rough || 0.05;\n    }","""      D[o + 15] = s.rough || 0.05;
      if (bend > 1 && j >= 0 && B.t[j] > 0) {
        // the thread follows the curve of the whole rope, not a straight line from drop to drop
        const a = T[i],
          e = B.l[j],
          x0 = a >= 0 ? a : i,
          x3 = e >= 0 && B.t[e] > 0 ? e : j,
          st = D[o + 12],
          r1 = B.r[j];
        let q = o;
        for (let h = 1; h <= bend; h++) {
          const u = h / bend,
            u2 = u * u,
            u3 = u2 * u,
            w0 = -0.5 * u + u2 - 0.5 * u3,
            w1 = 1 - 2.5 * u2 + 1.5 * u3,
            w2 = 0.5 * u + 2 * u2 - 1.5 * u3,
            w3 = -0.5 * u2 + 0.5 * u3,
            nr = (r + (r1 - r) * u) * (h === bend ? 1 : 1 - st * 0.8);
          D[q + 4] = B.x[x0] * w0 + B.x[i] * w1 + B.x[j] * w2 + B.x[x3] * w3;
          D[q + 5] = B.y[x0] * w0 + B.y[i] * w1 + B.y[j] * w2 + B.y[x3] * w3;
          D[q + 6] = B.z[x0] * w0 + B.z[i] * w1 + B.z[j] * w2 + B.z[x3] * w3;
          D[q + 7] = nr;
          D[q + 12] = st * 0.35;
          if (h === bend) break;
          const n = m++ * 16;
          D.copyWithin(n, q, q + 16);
          for (let c = 0; c < 4; c++) D[n + c] = D[q + 4 + c];
          q = n;
        }
      }
    }""")
# shader
r("vM=mn*.55;","vM=mn*.72;")
r("vec2 e=vec2(vQ.x,vQ.y-t*vG.z)/r;float d=dot(e,e);if(d>1.)discard;float up=sqrt(1.-d);\n vec3 V=normalize(uEye-vW);vec3 N=normalize(vS*e.x+vA*(e.y-clamp(sl,-1.5,1.5))+V*up);",
"""vec3 V=normalize(uEye-vW),N;float up,cov=1.;
 if(vD.x<-1.5){ // a sheet: thin, uneven, tearing into holes with a thicker rim round each
  float x=vQ.x/max(mix(vG.y,vG.x,t),1e-4),yy=vQ.y/L;vec2 q=vec2(x*.13+vD.y*7.,yy*.17+vD.y*3.);float ed=max(abs(x),abs(yy*2.-1.));
  float h0=texture(uCau,q).b*.7+texture(uCau,q*2.9+.3).a*.42,hx=texture(uCau,q+vec2(.012,0.)).b*.7,hy=texture(uCau,q+vec2(0.,.012)).b*.7,hc=texture(uCau,q).b*.7;
  float m=h0-(.40+.40*vD.w*vD.w+.55*smoothstep(.45,1.,ed)*(.6+.6*yy));if(m<0.)discard;
  up=clamp(m*5.,.05,1.);r=.012*(1.+2.*smoothstep(.07,.0,m));N=normalize(V+vS*(hc-hx)*7.+vA*(hc-hy)*7.);cov=smoothstep(0.,.03,m)*smoothstep(1.,.75,vD.w);}
 else{vec2 e=vec2(vQ.x,vQ.y-t*vG.z)/r;float d=dot(e,e);if(d>1.)discard;up=sqrt(1.-d);cov=smoothstep(1.,.80,d);N=normalize(vS*e.x+vA*(e.y-clamp(sl,-1.5,1.5))+V*up);}
 soft*=cov;float rgh=vD.x<-1.5?.06:vD.w;""")
i=s.index("float n=texture(uCau,vec2(vD.y*7.+vQ.y*9.");j=s.index("const STAIN_M")
s=s[:i]+s[i:j].replace("1.-vD.w","1.-rgh")+s[j:]
open(P,'w').write(s)
