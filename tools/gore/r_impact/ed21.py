p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# the second colour of brine is blood: a little of it already takes the green and blue away, so what is half mixed is red and not pink
rep("""    k3: new Float32Array([F ? 0.04 : 1, 0, 0, 0]),""","""    k3: new Float32Array([F ? 0.04 : 1, 0, F ? 5 : 1, 0]), // how it glows; roe; how much a little of the second colour already does: blood in water is red and not pink""")
rep("""vec3 ab=mix(uAb[0],uAb[1],mx),near=mix(uNear[0],uNear[1],mx),deep=mix(uDeep[0],uDeep[1],mx);""","""float mc=1.-pow(1.-mx,max(uK3.z,1.));vec3 ab=mix(uAb[0],uAb[1],mc),near=mix(uNear[0],uNear[1],mc),deep=mix(uDeep[0],uDeep[1],mc);""")
# jets
rep("""        r0 = (0.0034 + 0.0042 * sqrt(P)) * sqrt(q.rate) * th;""","""        // what is driven out comes as a torn jet, no thicker than a finger, and not as a hose; what only wells up hangs together
        fast = smooth(0.7, 1.8, sp),
        r0 = (0.0028 + 0.0034 * sqrt(P)) * min(1.25, sqrt(q.rate)) * th;""")
rep("""        for (let c = 0; c < 3; c++) FILM_D[c] = lerp(q.was[c], q.p[c], q.lanes > 1 ? 1 : e) + v[c] * dt * (1 - e);""","""        if (fast) for (let c = 0; c < 3; c++) v[c] += rnd(-0.07, 0.07) * k * fast;
        for (let c = 0; c < 3; c++) FILM_D[c] = lerp(q.was[c], q.p[c], q.lanes > 1 ? 1 : e) + v[c] * dt * (1 - e);""")
rep("""          const b = (q.last[q.turn] = this.rope(q.last[q.turn], q.k, FILM_D, v, r0 * sqrt(u) * rnd(0.7, 1.3) * (1 + 0.3 * sin(w * 2.3)), 2.6));""","""          const b = (q.last[q.turn] = this.rope(random() < 0.2 * fast ? -1 : q.last[q.turn], q.k, FILM_D, v, r0 * sqrt(u) * lerp(rnd(0.7, 1.3), 0.4 + 1.25 * random() ** 2, fast) * (1 + 0.3 * sin(w * 2.3)), 2.6));""")
rep("""        if (q.pulse && P > 0.3 && random() < 0.45) {""","""        if ((q.pulse || (q.gush && fast)) && P > 0.3 && random() < 0.5) {""")
rep("""        in_ = Stains.feed(x, z, 4.19e6 * r * r * r, s),""","""        in_ = Stains.feed(x, z, (B.f[i] & 64 ? 9.5e6 : 4.19e6) * r * r * r, s), // of a stream only a part is drawn""")
rep("""      // the blade was the stopper
      if ((q = this.tap(s, 2.4 * run, 0.24 + D * 2.2, 1.5 + D * 9, false))) {
        q.gush = 1;
        this.from(q, w, R.q ? 2 : 1);
      }""","""      // the blade was the stopper: out of the hole after it comes a burst, then a few torn jets
      if ((q = this.tap(s, 2.4 * run, 0.24 + D * 2.2, 1.5 + D * 9, false))) {
        q.gush = 1;
        this.from(q, w, R.q ? 4 : 2);
        if (w.live !== false) this.burst(q.p, q.d, { blood: s, amount: min(1.5, 0.5 + D * 7) * pw, speed: 2.4 + D * 14, wide: 0.42 });
      }""")
open(p,'w').write(s)
