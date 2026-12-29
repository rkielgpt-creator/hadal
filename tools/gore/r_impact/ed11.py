p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("""  eggs(k, p, dir, sp, n) {
    for (let i = 0; i < n; i++) this.bead(k, p[0], p[1], p[2], dir[0] * sp * rnd(0.3, 0.9) + rnd(-0.8, 0.8), dir[1] * sp * 0.5 + rnd(0.4, 1.8), dir[2] * sp * rnd(0.3, 0.9) + rnd(-0.8, 0.8), rnd(0.0055, 0.0082), rnd(4, 7), 4);
  },
""","""  // a few eggs in a string of slime: they go and lie together
  eggs(k, p, dir, sp, n) {
    const a = sp * rnd(0.3, 0.9),
      vx = dir[0] * a + rnd(-0.7, 0.7),
      vy = dir[1] * sp * 0.5 + rnd(0.4, 1.6),
      vz = dir[2] * a + rnd(-0.7, 0.7),
      life = rnd(5, 8),
      B = Beads;
    let last = -1;
    for (let i = 0; i < n; i++) {
      const r = rnd(0.0036, 0.0056),
        j = 0.22,
        b = this.bead(k, p[0] + rnd(-0.006, 0.006), p[1] + rnd(-0.006, 0.006), p[2] + rnd(-0.006, 0.006), vx + rnd(-j, j), vy + rnd(-j, j), vz + rnd(-j, j), r, life + rnd(-0.6, 0.6), 4);
      if (b < 0) return;
      if (last >= 0) this.hold(b, last, (r + B.r[last]) * rnd(1, 1.9));
      if (last < 0 || random() < 0.7) last = b; // now and then two hang from the same one
    }
  },
""")
rep("if (s.roe && random() < 0.10 * am) this.eggs(k, p, vnorm(w), vlen(w), 1);","if (s.roe && random() < 0.025 * am) this.eggs(k, p, vnorm(w), vlen(w), 2 + round(rnd(0, 3)));")
rep("if (s.roe && random() < am) this.eggs(k, p, dir, sp, 1 + round(rnd(0, 3 * am)));","if (s.roe && random() < 0.5 * am) this.eggs(k, p, dir, sp, 2 + round(rnd(0, 3.5 * min(1.4, am))));")
# they hold together for as long as they are there
rep("        const old = a[i] / threadLasts(A[q], s[i], r[i]),","        const old = f[i] & 4 ? 0.2 : a[i] / threadLasts(A[q], s[i], r[i]),")
rep("""      // roe bounces, rolls, and lies there looking up
      B.y[i] = top + r;""","""      // roe is soft: it hardly bounces, and lies there sunk into itself
      B.y[i] = top + r * 0.55;""")
rep("""      B.vy[i] = B.vy[i] < -0.5 ? -B.vy[i] * 0.32 : 0;
      B.vx[i] *= 0.62;
      B.vz[i] *= 0.62;
      return;""","""      B.vy[i] = B.vy[i] < -0.8 ? -B.vy[i] * 0.16 : 0;
      B.vx[i] *= 0.55;
      B.vz[i] *= 0.55;
      return;""")
rep("r = B.r[i] * min(1, B.t[i] * (B.f[i] & 2 ? 1.2 : 6))","r = B.r[i] * min(1, B.t[i] * (B.f[i] & 6 ? 1.2 : 6))")
rep("      D[o + 10] = s.hot ? exp(-a * (0.35 + 0.0045 / r)) : 0;","      D[o + 10] = roe ? 0.02 + 0.96 * sd : s.hot ? exp(-a * (0.35 + 0.0045 / r)) : 0; // of an egg it says where its dark speck lies")
rep("        ag = a / threadLasts(this.A[k], sd, B.r[i]),\n        st = min(0.92, max((1.05 * d) / (s.hold + 0.03), 0.95 * ag * ag)),","        ag = a / threadLasts(this.A[k], sd, B.r[i]),\n        st = roe ? 0.92 : min(0.92, max((1.05 * d) / (s.hold + 0.03), 0.95 * ag * ag)),")
rep("""// eggs, amber with the light in them
const ROE_LOOK = {
  near: new Float32Array([0.95, 0.5, 0.16, 0.95, 0.5, 0.16]),
  deep: new Float32Array([0.85, 0.36, 0.09, 0.85, 0.36, 0.09]),
  ab: new Float32Array([14, 90, 330, 14, 90, 330]),
  k: new Float32Array([70, 70, 0.12, 0.05]),
  k2: new Float32Array([0, 0, 0.04, 0.5]),
  k3: new Float32Array([1, 0, 0, 0]),""","""// eggs, clear amber that gathers the light on its far side, each with a dark speck in it
const ROE_LOOK = {
  near: new Float32Array([0.9, 0.42, 0.1, 0.9, 0.42, 0.1]),
  deep: new Float32Array([0.62, 0.2, 0.035, 0.62, 0.2, 0.035]),
  ab: new Float32Array([28, 150, 620, 28, 150, 620]),
  k: new Float32Array([55, 55, 0.2, 0.012]),
  k2: new Float32Array([0, 0, 0.03, 0.6]),
  k3: new Float32Array([1, 1, 0, 0]),""")
rep(" float F=mix(uK2.z*1.6,"," if(uK3.y>.5){float sd=a.w/a.x;vec2 lq=vec2(dot(uL,uR),dot(uL,uU)),e=(vec2(fract(sd*7.3),fract(sd*17.9))-.5)*.8;float dk=smoothstep(.46,.22,length(n.xy-e)+.10*sin(sd*50.+n.x*5.)),lit=smoothstep(-.1,.9,dot(n.xy,-lq/max(length(lq),.2)));col*=.55+.45*smoothstep(1.,.6,length(n.xy));col+=near*(E*.30+thr*.8)*lit*lit*(1.-.7*dk);col*=1.-.86*dk;}\n float F=mix(uK2.z*1.6,")
open(p,'w').write(s)
