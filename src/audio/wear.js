// ───────────────────────── what a body wears is heard as it moves ─────────────────────────
// Everybody who is near has one sound that goes on and on, what he has on and what hangs from him (`wearHollow`, `wearHound`…, tools/sound/recipes/wear.mjs), and it is open
// only as far as his limbs jerk: a turn, a stumble, an arm drawn back, somebody getting to his feet. Nobody has to ask for it, so nothing that is seen to move is silent. How
// heavy and how hard a blow is, other sounds say. A new creature called `eel` needs a loop `wearEel` in its pack, and until it has one it wears what the one wears whose voice it
// borrows (Snd.lent).
const WEAR = {
    // how much speed its limbs must gain or lose, in metres a second within a twentieth of one, for it to be as loud as it gets. A large body is quick without meaning to be
    ...{ hero: 3, hollow: 2.6, chorister: 3, widow: 2.6, hound: 3.4, fencer: 3.2, penitent: 1.8, gleaner: 2.8, mourner: 2.4, vael: 2.4, vesper: 2.4 },
    ...{ tamsin: 3, casting: 1.6, abbess: 7, hermit: 6, ebb: 9 },
  },
  JOINTS = 12, // so many places on it are watched
  // The anchor between blows (src/actors/heft.js, tools/sound/recipes/heft.mjs): for each way from one place to another, [seconds into it, what is heard, how loud]
  HEFTED = {
    trailrest: [[0.1, 'heftLift', 1], [0.61, 'heftLand', 1]],
    frontrest: [[0.12, 'heftLift', 0.8], [0.64, 'heftLand', 1]],
    restfront: [[0.04, 'heftLift', 0.55], [0.31, 'heftCatch', 1]],
    resttrail: [[0.05, 'heftSlide', 1], [0.34, 'heftCatch', 0.6]],
    fronttrail: [[0.05, 'heftBy', 1]],
    trailfront: [[0.18, 'heftBy', 1], [0.57, 'heftCatch', 0.75]],
  };

Object.assign(Snd, {
  bodies: new Map(), // whoever is near → { P: where his joints are, at, u: where they were and how fast they went, e: how much of that changes, h: the sound }
  bodyT: 0,
  laid: new WeakSet(), // the dead who lie still
  wears(dt) {
    if (typeof G === 'undefined' || !G.player || !G.player.rig) return;
    if ((this.bodyT -= dt) < 0) {
      this.bodyT = 0.2;
      this.nearest();
    }
    // the game stands still over a hard blow, and goes slowly over a great one
    const s = G.time - (this.wornAt || 0);
    this.wornAt = G.time;
    for (const [f, q] of this.bodies) {
      const e = s > 0 && s < 0.1 ? this.jerks(q, s) : 0;
      q.e = s < 0.25 * dt ? q.e * Math.exp(-dt / 0.05) : Math.max(e, q.e * Math.exp(-s / 0.07));
      // what is left of the dead may tremble for ever: once they lie still they are not listened to any more
      const v = q.e < (f.dead ? 0.25 : 0.1) * q.k ? 0 : Math.min(1.2, Math.pow(q.e / q.k, 1.3)) * (f === G.player && Dark.on ? 0.55 : 1); // under his cape he holds it all together
      q.o[0] = f.pos[0];
      q.o[1] = f.pos[1] + 1;
      q.o[2] = f.pos[2];
      if (q.h && q.h.dead) q.h = null;
      if (v > 0) {
        if (!q.h) (q.h = this.at(q.name, q.o, { v, r: q.r, quick: 0.012 })), (q.v = v);
        q.still = 0;
      } else if ((q.still += dt) > (f.dead ? 0.7 : 2)) {
        if (q.h) q.h.stop(0.05);
        q.h = null;
        if (f.dead && f !== G.player) this.laid.add(f), this.bodies.delete(f);
      }
      // it opens at once, and falls shut a little more slowly
      if (q.h && Math.abs(v - q.v) > 0.07 * q.v) q.h.vol(v, v > q.v ? 0.012 : 0.04), (q.v = v);
    }
  },
  jerks(q, s) {
    const P = q.P,
      n = q.at.length / 3,
      ease = 1 - Math.exp(-s / 0.06);
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const p = P[Math.floor(((i + 0.5) * P.length) / n)];
      for (let j = i * 3, a = 0; a < 3; j++, a++) {
        const v = q.fresh ? 0 : (p[a] - q.at[j]) / s;
        q.at[j] = p[a];
        q.u[j] += (v - q.u[j]) * ease;
        sum += (v - q.u[j]) ** 2;
      }
    }
    q.fresh = false;
    const e = Math.sqrt(sum / n);
    if (e < 8 * q.k) return e;
    // it was put somewhere else
    q.u.fill(0);
    return 0;
  },
  nearest() {
    const far = f => Math.hypot(f.pos[0] - this.pos[0], f.pos[2] - this.pos[2]),
      play = G.mode !== 'title' && G.mode !== 'away',
      l = play ? G.foes.filter(f => f.pos && !f.gone && !this.laid.has(f) && far(f) < 15).sort((a, b) => far(a) - far(b)).slice(0, this.lean ? 1 : 4) : [];
    if (play) l.push(G.player);
    for (const [f, q] of this.bodies)
      if (!l.includes(f)) {
        if (q.h) q.h.stop(0.08);
        this.bodies.delete(f);
      }
    for (const f of l) {
      if (this.bodies.has(f)) continue;
      const P = (f.rig || f.sk || f).P,
        own = f === G.player ? ['hero'] : [f.throat, this.kind(f), this.lent(f)],
        who = own.find(k => k && this.has(this.wearing(k)));
      if (!who || !P || !P[0] || P[0].length !== 3) continue;
      const n = 3 * Math.min(JOINTS, P.length);
      this.bodies.set(f, { P, name: this.wearing(who), k: WEAR[who] || 3, at: new Float32Array(n), u: new Float32Array(n), fresh: true, e: 0, v: 0, still: 0, o: [0, 0, 0], h: null, r: f === G.player ? 1 : 0.93 + 0.14 * (((((f.seed || 0) * 3.7) % 1) + 1) % 1) });
    }
  },
  wearing: k => 'wear' + k[0].toUpperCase() + k.slice(1),
  // Each part of it is played when it happens: a blow may cut in at any time, and then the anchor does not come down
  hefts(p, way, from, to) {
    if (this.on()) for (const [t, n, v] of HEFTED[way] || []) if (from < t && to >= t) this.play(n, { p, v: v * (Dark.on ? 0.55 : 1) });
  },
});
