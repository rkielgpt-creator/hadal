// ───────────────────────── the four that hang overhead, and how each goes on once it is down ─────────────────────────
const turnQ = (way, a) => tiltQ(way[0] * a, way[2] * a); // over toward `way` by a radians
const wheel = (n, r, y, o = [0, 0]) => Array.from({ length: n }, (_, i) => [o[0] + sin((i / n) * TAU) * r, y, o[1] + cos((i / n) * TAU) * r]);

// ───── the Shoal: a ship's anchor. It drives into the ground and stays standing, and then its forty metres of chain come down after it
Load.add('anchor', {
  region: 'shoal',
  tells: 'In the Shoal it is a ship’s anchor. Its chain pours down after it, onto anyone who stands close.',
  mesh: 'lod_anchor',
  line: 'lod_chain',
  matter: 'iron',
  sound: 'anchorLand',
  sounds: ['chainPour'],
  pitch: 0.9,
  m: 9,
  r: 1.02,
  c: [0, 1.1, 0],
  eye: [0, 3.24, 0],
  at: [0, 1.25, 0],
  feet: [[0, -0.1, 0]],
  // its arms rise to either side, as wide across as its flukes
  under(x, z) {
    const a = abs(x);
    return a > 1.2 || abs(z) > lerp(0.24, 0.34, a) ? Infinity : a < 0.45 ? 0.02 : a < 0.85 ? lerp(0.05, 0.32, (a - 0.45) / 0.4) : lerp(0.32, 1, (a - 0.85) / 0.35);
  },
  LEAN: 0.36, // radians it heels over
  SINK: 0.38,
  land(L) {
    L.stand(L.x, L.z, 0.42, 2.5);
    L.run = 0; // metres of chain that have come down
    this.pile(L);
    this.pose(L, 0, 0);
  },
  // where the chain comes to lie: under the ring, once it has heeled over
  pile(L) {
    this.pose(L, this.LEAN, this.SINK);
    const e = L.pt(this.eye);
    L.heap = [e[0], World.height(e[0], e[2]), e[2]];
  },
  pose(L, a, sink) {
    L.q = qmul(turnQ(L.way, a), L.q1);
    L.hinge([L.x, L.g - sink, L.z], [0, 0, 0]);
  },
  after(L, dt) {
    if (L.phase === 'rest') return;
    const t = L.t;
    // it goes in up to its crown, heels over, and rocks
    this.pose(L, this.LEAN * (1 - exp(-4.4 * t) * cos(8.6 * t)), this.SINK * (1 - exp(-30 * t)));
    const was = L.run;
    if (t > 0.16) L.run = min(LOAD.line, 7 * (t - 0.16) + 10 * (t - 0.16) ** 2);
    if (L.run > was) this.pour(L, dt, was);
    if (t > 4.5) L.set('rest');
  },
  pour(L, dt, was) {
    const h = L.heap,
      u = L.run / LOAD.line,
      p = G.player;
    if (!was) {
      Snd.play('chainPour', { p: h, keep: true });
      L.stand(h[0], h[2], 0.72, 0.45);
      L.lash = 0;
    }
    G.shake(dt * 1.5);
    const a = rnd(TAU),
      r = rnd(0.2, 0.8),
      at = [h[0] + sin(a) * r, h[1] + 0.1 + 0.4 * u, h[2] + cos(a) * r];
    if (random() < dt * 24) {
      if (at[1] < 0.05) FX.splash([at[0], 0, at[2]], 0.3, 7);
      else FX.sparks(at, 5, [sin(a), 1, cos(a)], [3, 1.7, 0.6], 5, 0.13);
    }
    if (random() < dt * 22) Impact.chips([h[0], max(h[1], 0), h[2]], 0.7, 1.1);
    // nobody stays under forty metres of chain
    if ((L.lash -= dt) > 0) return;
    L.lash = 0.28;
    for (const f of G.foes) {
      if (f.gone || f.dormant || f.dead || f.within || dist2(f.pos, h) > 1.15 + f.r) continue;
      const l = dist2(f.pos, h) || 1,
        out = [(f.pos[0] - h[0]) / l, 0, (f.pos[2] - h[2]) / l];
      L.harm(f, 17, 28, { p: vadd(f.core(), [0, 0.3, 0]), dir: vnorm([out[0], -0.8, out[2]]), swing: [out[0], -1, out[2]] });
    }
    if (!p.dead && dist2(p.pos, h) < 1.3) p.takeHit({ dmg: 11, kind: 'light', parry: false, foe: null, from: h });
  },
  draw(L, M) {
    if (!L.heap) return;
    const A = (L.parts = L.parts || [{ em: 1, rim: 0.05 }, { em: 1, rim: 0.05, noRefl: true }]),
      u = L.run / LOAD.line,
      e = L.pt(this.eye),
      m = m4trs(L.heap, qaxis(0, 1, 0, L.yaw), 1),
      w = lerp(0.35, 1, sqrt(u)),
      y = pow(u, 0.7) * 1.1;
    for (let i = 0; i < 3; i++) {
      m[i] *= w;
      m[4 + i] *= y;
      m[8 + i] *= w;
    }
    A[0].mesh = M.lod_heap;
    A[0].m = m;
    if (u < 1) {
      // every other link is like the one before, so twelve metres of them do for the whole of it, until its end comes past
      const l = LOAD.line - L.run,
        top = l - 0.544 * Math.ceil(max(0, l - 9) / 0.544),
        s = 0.013 * sin(L.t * 21);
      A[1].mesh = M.lod_links;
      A[1].m = m4trs([e[0], e[1] + top - 11.97, e[2]], tiltQ(s, s * 0.7), 1);
    } else {
      // and the last of it hangs from the ring
      const t = max(0, L.gone - 2.5),
        s = 0.07 * exp(-1.1 * t) * sin(t * 5);
      A[1].mesh = M.lod_tail;
      A[1].m = m4trs(e, qmul(tiltQ(s * L.way[2], -s * L.way[0]), qaxis(0, 1, 0, L.yaw)), 1);
    }
    A[0].hide = !u;
    A[1].noShadow = u < 1;
    for (const a of A) {
      a.still = L.phase === 'rest';
      R.actors.push(a);
    }
  },
  falls: true, // the line with it: it has parted somewhere far up
  lie(L) {
    this.pile(L);
    L.run = LOAD.line;
    L.stand(L.x, L.z, 0.42, 2.5, true);
    L.stand(L.heap[0], L.heap[2], 0.72, 0.45, true);
  },
  hit(L, h) {
    Snd.play('loadCreak', { p: h.p, v: 0.4, r: 1.3 });
  },
  away: L => (L.heap = null),
});

// a bell is struck. Whoever sleeps near by wakes, and those within R metres reel from it, each once in a second and a half
Load.peal = (x, z, R) => {
  for (const f of G.foes) {
    if (f.dead || f.gone || f.dormant || f.within) continue;
    const d = dist2(f.pos, [x, 0, z]);
    if (!f.roused && f.rouse && d < 20) f.rouse(false);
    if (d > R || G.time < (f.deaf || 0) || !f.onShove) continue;
    f.deaf = G.time + 1.5;
    f.onShove({ dir: vnorm([f.pos[0] - x, 0, f.pos[2] - z]), by: G.player });
  }
};

// ───── the Parish: a bell. One who fits under it is shut in, and whoever strikes it strikes him. Those near by cannot stand the sound of it
Load.add('bell', {
  region: 'parish',
  tells: 'In the Drowned Parish it is a bell. A small foe is shut inside. Strike the bell, and the one inside feels it, and so do those close by. Leave it too long, and it breaks out.',
  mesh: 'lod_bell',
  line: 'lod_rope',
  matter: 'bronze',
  sound: 'bellLand',
  sounds: ['bellToll', 'bellThump'],
  pitch: 1,
  m: 10,
  r: 1.13,
  rim: 1,
  c: [0, 0.95, 0],
  eye: [0, 2.52, 0],
  at: [0, 0.95, 0],
  tip: [1.08, 0, 0],
  feet: [...wheel(16, 1.13, 0), ...wheel(8, 0.82, 0.86), ...wheel(8, 0.66, 1.55), ...wheel(4, 0.3, 1.88), [0.86, 2.27, 0.14], [-0.86, 2.27, 0.14], [0.86, 2.27, -0.14], [-0.86, 2.27, -0.14], [0, 2.64, 0]],
  // a lip as broad as a hand, and room for one inside
  under(x, z) {
    const d = hypot(x, z);
    return d > 1.22 ? Infinity : d > 0.86 ? 0 : 1.72 - 0.75 * d * d;
  },
  HOLD: 9, // seconds
  R: 4.8, // metres at which its voice is too much
  fits: (L, f, at) => !f.dead && !f.heft && !f.keeper && (f.mass || 1) < 1.3 && hypot(at[0] - L.o[0], at[2] - L.o[2]) < 0.66 && G.headOf(f)[1] - f.pos[1] < 2.05,
  spares(L, f, at) {
    if (L.f || !this.fits(L, f, at)) return false;
    L.hit.add(f);
    L.f = f;
    return true;
  },
  land(L) {
    L.stand(L.x, L.z, 1.12, 2);
    L.a = [L.ti[0], L.ti[1]]; // how far it leans, and how fast that changes
    L.av = [rnd(-0.5, 0.5) + L.way[0] * 1.4, rnd(-0.5, 0.5) + L.way[2] * 1.4];
    L.held = 0;
    L.over_ = 0;
    if (L.f && !L.f.dead) this.shut(L, L.f);
    this.toll(L, 1.3, null);
  },
  shut(L, f) {
    f.within = () => true; // neither thinks nor is seen (src/game/foes.js)
    f.caps = () => [];
    f.far = true;
    f.pos[0] = L.x;
    f.pos[2] = L.z;
    if (!f.roused && f.rouse) f.rouse(true);
    if (G.token === f) G.token = null;
    if (G.player.lock === f) G.unlock();
    L.knock = 1.1;
    Bus.emit('load', { kind: L.id, phase: 'shut', node: L.n, load: L, foe: f });
    if (!G.did.belled) {
      G.did.belled = 1;
      if (Opt.get('hints')) UI.note({ title: 'A foe under the bell', text: 'Strike the bell while the foe is inside. It feels every blow, and so do the others close by.', secs: 7, now: true, valid: () => L.f === f });
    }
  },
  free(L) {
    const f = L.f;
    L.f = null;
    if (!f || f.gone) return;
    f.within = null;
    delete f.caps;
    f.far = false;
    if (f.stand && !f.dead) f.stand();
  },
  toll(L, k, h) {
    const p = [L.x, L.g + 1.1, L.z],
      by = G.player;
    if (h && G.time < (L.rang || 0)) return;
    L.rang = G.time + 0.22;
    Snd.play('bellToll', { p, v: 0.6 + 0.35 * k, r: rnd(0.985, 1.015), keep: true });
    FX.dome(p, 2.2 + 2.4 * k, [0.13, 0.095, 0.045], 0.6);
    if (h) FX.wave(L.x, L.z, 0.35 + 0.35 * k, 3 + 2.4 * k);
    Impact.gust([L.x, 0, L.z], 0.7 + 0.5 * k);
    G.shake(0.16 + 0.16 * k);
    Load.peal(L.x, L.z, h ? this.R * (0.6 + 0.4 * k) : 0);
    const f = L.f;
    if (!f || !h) return;
    L.held -= 0.5; // it has to find its feet again
    const m = by.mods.dmg * by.row * by.low;
    L.harm(f, 27 * k * m * (1.6 - 0.6 * G.easy), 20, { p: f.core(), dir: vnorm([L.x - by.pos[0], 0.1, L.z - by.pos[2]]) });
    if (f.dead) this.spent(L, f);
  },
  // it has died in there: that runs out from under the rim
  spent(L, f) {
    const s = Wounds.facts(f).blood,
      a0 = yawOf([L.x, 0, L.z], G.player.pos);
    for (let i = 0; i < 5; i++) {
      const a = a0 + (i - 2) * 0.75 + rnd(-0.2, 0.2),
        q = [L.x + sin(a) * 1.14, L.g + 0.05, L.z + cos(a) * 1.14];
      if (Wounds.level === 'none') Spill.none(q, [0, 1, 0], { amount: 1 });
      else Spill.burst(q, [sin(a), 0.12, cos(a)], { blood: s, amount: 0.5, speed: rnd(1.5, 3), wide: 0.25 });
      if (s.run && !s.dust && L.g > -0.01 && Wounds.level !== 'none') G.after(0.2 + 0.25 * i, () => Stains.pool(q[0] + sin(a) * 0.15, q[2] + cos(a) * 0.15, rnd(0.25, 0.5), s, 4));
    }
    L.dead = 0;
  },
  after(L, dt) {
    const t = L.t;
    if (L.phase === 'rest' && !L.over_) return;
    if (L.over_) return this.topple(L, dt);
    // it rocks on its rim
    for (let i = 0; i < 2; i++) {
      L.av[i] += (-95 * L.a[i] - 5.5 * L.av[i]) * dt;
      L.a[i] = clamp(L.a[i] + L.av[i] * dt, -0.2, 0.2);
    }
    L.q = qmul(tiltQ(L.a[0], L.a[1]), L.q1);
    L.mid = [L.x, L.g - 0.05 - L.low(L.q), L.z];
    L.o = vsub(L.mid, qrot(L.q, this.c));
    const f = L.f;
    if (!f) {
      if (t > 3 && hypot(L.av[0], L.av[1]) < 0.02) {
        L.q = L.q1;
        L.hinge([L.x, L.g - 0.05, L.z], [0, 0, 0]);
        L.set('rest');
      }
      return;
    }
    if (f.gone) return void (L.f = null);
    if (f.dead) {
      if ((L.dead += dt) > 1.2) {
        f.within = null;
        f.gone = true;
        L.f = null;
      }
      return;
    }
    L.held += dt;
    f.pos[0] = L.x;
    f.pos[2] = L.z;
    if ((L.knock -= dt) < 0) {
      // from inside
      const u = sat(L.held / this.HOLD),
        a = rnd(TAU),
        k = lerp(1.6, 3.4, u);
      L.knock = lerp(1.5, 0.5, u) * rnd(0.7, 1.2);
      L.av[0] += sin(a) * k;
      L.av[1] += cos(a) * k;
      Snd.play('bellThump', { p: [L.x, L.g + 0.8, L.z], v: 0.6 + 0.4 * u, r: rnd(0.9, 1.1) });
      FX.dust([L.x + sin(a) * 1.1, L.g, L.z + cos(a) * 1.1], 4, 0.4);
      if (random() < 0.4 && f.voice) f.voice('hurt');
    }
    if (L.held > this.HOLD) this.heave(L);
  },
  // and over it goes, away from the hero
  heave(L) {
    const p = G.player,
      a = yawOf(p.pos, [L.x, 0, L.z]);
    let way = a;
    for (const d of [0, 0.7, -0.7, 1.5, -1.5, 2.4, -2.4, PI]) if (World.walk(L.x + sin(a + d) * 2.6, L.z + cos(a + d) * 2.6) < -0.6) {
      way = a + d;
      break;
    }
    L.w2 = [sin(way), 0, cos(way)];
    L.over_ = 1e-3;
    L.q2 = L.q1;
    L.K = [L.x + L.w2[0] * 1.13, L.g - 0.05, L.z + L.w2[2] * 1.13];
    L.kl = qrot(qconj(L.q1), [L.w2[0] * 1.13, 0, L.w2[2] * 1.13]);
    L.unstand();
    Snd.play('bellHeave', { p: [L.x, L.g + 1, L.z], keep: true });
    L.n.flags[L.key] = [L.x, L.z, L.yaw, way, 1];
  },
  LAID: 1.62, // radians to where it lies on its side
  lean(L, a) {
    L.q = qmul(turnQ(L.w2, a), L.q2);
    L.hinge(L.K, L.kl);
    // past the upright its shoulder comes down first
    let y = 9;
    for (const f of this.feet) y = min(y, L.pt(f)[1]);
    L.o[1] += L.g - 0.05 - y;
  },
  topple(L, dt) {
    if (L.over_ >= 3) return;
    const was = L.over_,
      T = 0.8;
    L.over_ += dt / T;
    const u = min(1, L.over_),
      a = this.LAID * (u < 1 ? pow(u, 2.3) : 1 - 0.1 * abs(sin((L.over_ - 1) * 9)) * exp(-(L.over_ - 1) * 4));
    this.lean(L, a);
    if (was < 0.42 && L.over_ >= 0.42 && L.f) {
      const f = L.f;
      this.free(L);
      if (!f.dead && !f.gone) {
        FX.dust([L.x, L.g, L.z], 12, 0.9);
        if (f.breakOpen) f.breakOpen(2.7); // its ears are still ringing
      }
    }
    if (was < 1 && L.over_ >= 1) {
      const c = vmad([L.x, L.g, L.z], L.w2, 2);
      Impact.land(c, 7, { r: 1, snd: 'bellLand' });
      L.hit = new Set(L.f ? [L.f] : []);
      for (const f of G.foes) if (dist2(f.pos, [L.x, 0, L.z]) < 0.6) L.hit.add(f); // the one who did it
      L.beside(c[0], c[2], 0.9, 0.8);
      this.lay(L);
    }
    if (L.over_ >= 3) {
      this.lean(L, this.LAID);
      L.set('rest');
    }
  },
  lay(L, now) {
    for (const [d, r, h] of [[1.35, 0.95, 1.9], [2.6, 0.7, 1.4]]) L.stand(L.x + L.w2[0] * d, L.z + L.w2[2] * d, r, h, now);
  },
  lie(L, way) {
    const over = L.n.flags[L.key][4];
    L.over_ = 0;
    L.a = [0, 0];
    L.av = [0, 0];
    if (!over) {
      L.hinge([L.x, L.g - 0.05, L.z], [0, 0, 0]);
      L.stand(L.x, L.z, 1.12, 2, true);
      return;
    }
    L.w2 = [sin(way), 0, cos(way)];
    L.over_ = 3;
    L.q2 = L.q1;
    L.K = [L.x + L.w2[0] * 1.13, L.g - 0.05, L.z + L.w2[2] * 1.13];
    L.kl = qrot(qconj(L.q1), [L.w2[0] * 1.13, 0, L.w2[2] * 1.13]);
    this.lean(L, this.LAID);
    this.lay(L, true);
  },
  hit(L, h) {
    if (!L.over_) {
      const d = vnorm([L.x - h.p[0], 0, L.z - h.p[2]]),
        k = h.big ? 1.6 : 1;
      L.set('down');
      L.av[0] += d[0] * 1.1 * k;
      L.av[1] += d[2] * 1.1 * k;
      this.toll(L, k, h);
    } else Snd.play('bellThump', { p: h.p, v: 0.9, r: 1.3 });
  },
  away(L) {
    if (L.f) Load.defs.bell.free(L);
    L.over_ = 0;
  },
});

// ───── the Kelp: a stone. It drops out of its roots and rolls on toward whoever drew it, over everyone in between
Load.add('stone', {
  region: 'kelp',
  tells: 'In the Long Kelp it is a stone in a hand of roots. It rolls on toward you, over anyone in its way. Step aside in time.',
  mesh: 'lod_stone',
  line: 'lod_root',
  matter: 'stone',
  sound: 'stoneLand',
  sounds: ['stoneRoll', 'stoneStop'],
  pitch: 0.8,
  m: 10,
  r: 1.06,
  rolls: true,
  c: [0, 1.12, 0],
  eye: [0, 3.5, 0],
  at: [0, 0.9, 0],
  feet: [
    ...[-1, 1].map(s => [0, 1.12 + 1.03 * s, 0]),
    ...Array.from({ length: 40 }, (_, i) => {
      // evenly round it, and no two sides of it alike
      const y = 1 - (2 * i + 1) / 40,
        r = sqrt(1 - y * y),
        a = i * 2.39996,
        k = 1 + 0.045 * sin(i * 7.3);
      return [sin(a) * r * 1.08 * k, 1.12 + y * 1.03 * k, cos(a) * r * 1.1 * k];
    }),
  ],
  under(x, z) {
    const d = x * x + z * z;
    return d > 1.17 ? Infinity : 1.08 - sqrt(max(0, 1.17 - d));
  },
  SLOW: 2.2, // metres a second, each second
  FAR: 6,
  ROLL: 2.32, // seconds: the sound of it is that of one that rolls as far as it may. A shorter way is the end of a long one
  hang: L => (L.yaw1 = undefined),
  land(L) {
    L.yaw1 = L.yaw;
    // how far it may go: not into the scenery, not off the path, not into a doorway
    const [x, z] = [L.x, L.z],
      r = this.r * L.s,
      S = World.live.get(L.n.id).r.solids;
    let D = 0;
    for (let d = 0.25; d <= this.FAR; d += 0.25) {
      const a = x + L.way[0] * d,
        b = z + L.way[2] * d;
      if (World.walk(a, b) > -(r + 0.35) || abs(World.height(a, b) - L.g) > 0.45) break;
      if (S.some(s => hypot(s[0] - a, s[1] - b) < s[2] + r + 0.08) || G.beacons.some(q => hypot(q.p[0] - a, q.p[2] - b) < 1.1 + r + 0.2) || L.n.doors.some(o => hypot(o.x - a, o.z - b) < 3.6 + r)) break;
      D = d;
    }
    L.D = D;
    L.roll = D > 0.7 ? sqrt(2 * this.SLOW * D) : 0;
    L.came = 0;
    L.wet = 0;
    L.mark = 0;
    L.n.flags[L.key] = [x + L.way[0] * D, z + L.way[2] * D, L.yaw, atan2(L.way[0], L.way[2])];
    if (!L.roll) this.stop(L);
    else Snd.play('stoneRoll', { p: L.o, on: L, from: max(0, this.ROLL - L.roll / this.SLOW), keep: true });
  },
  after(L, dt) {
    if (L.phase === 'rest') return;
    if (L.phase === 'down' && L.t < 0.05) return;
    const w = L.way;
    if (L.roll > 0) {
      const v = L.roll,
        ds = v * dt,
        R0 = 1.07 * L.s;
      L.roll = max(0, v - this.SLOW * dt);
      L.came += ds;
      L.x += w[0] * ds;
      L.z += w[2] * ds;
      L.q = qnorm(qmul(turnQ(w, ds / R0), L.q));
      this.set(L);
      G.shake(dt * 0.9 * sat(v / 4));
      if (random() < dt * 2 * v) {
        const a = rnd(-1.2, 1.2),
          e = [w[0] * cos(a) - w[2] * sin(a), w[2] * cos(a) + w[0] * sin(a)],
          at = [L.x + e[0] * 0.6 * L.s, World.height(L.x, L.z), L.z + e[1] * 0.6 * L.s];
        if (at[1] < -0.01) FX.splashOrDust([at[0], 0, at[2]], 0.4 * L.s);
        else FX.dust(at, 2, 0.3 * L.s);
        Impact.chips(at, 0.4 * L.s, 0.7);
      }
      this.plough(L, v);
      this.smear(L);
      if (L.roll <= 0.02) this.stop(L);
      return;
    }
    // back and forth, once or twice
    const u = L.t,
      a = 0.075 * exp(-2.6 * u) * sin(u * 5.2);
    L.q = qmul(turnQ(w, a), L.qe);
    this.set(L, a * 1.07 * L.s);
    if (u > 2.6) L.set('rest');
  },
  set(L, e = 0) {
    const x = L.x + L.way[0] * e,
      z = L.z + L.way[2] * e;
    L.g = World.height(x, z);
    L.mid = [x, L.g - L.low(L.q) - 0.04, z];
    L.o = vsub(L.mid, qrot(L.q, vmul(this.c, L.s)));
  },
  stop(L) {
    L.roll = 0;
    L.set('down');
    L.t = 0.06;
    L.qe = L.q;
    L.stand(L.x, L.z, 1.0 * L.s, 1.9 * L.s);
    Snd.play('stoneStop', { p: L.o, r: 1 / sqrt(L.s) });
  },
  // over(x, z) would ask where it hung: rolling, it is a ball
  ball: (L, x, z) => {
    const r = 1.08 * L.s,
      d = (x - L.x) ** 2 + (z - L.z) ** 2;
    return d > r * r ? 1e9 : L.mid[1] - sqrt(r * r - d);
  },
  plough(L, v) {
    const p = G.player,
      w = L.way,
      r = this.r * L.s,
      k = sat(v / 3.6);
    for (const f of G.foes) {
      if (f.gone || f.dormant || f.within) continue;
      const lies = f.fall && f.fall.on,
        at = lies ? f.core() : f.pos,
        dx = at[0] - L.x,
        dz = at[2] - L.z,
        on = dx * w[0] + dz * w[2],
        off = abs(dx * w[2] - dz * w[0]);
      if (!L.hit.has(f)) {
        if (v < 0.9 || on < 0 || abs(at[1] - L.g) > 2.6 || hypot(dx, dz) > r + f.r * 0.7 || off > r * 0.95) continue;
        L.hit.add(f);
        const down = off < r * 0.62;
        if (!f.dead) L.harm(f, LOAD.dmg * (0.35 + 0.65 * k) * (down ? 1 : 0.6), 120, { p: vmad(f.core(), w, -0.2), dir: vnorm([w[0], -0.35, w[2]]), swing: w });
        if (f.dead && down) {
          Pressed.under(f, (x, z) => this.ball(L, x, z), { f: 1.5 });
          (L.eaten = L.eaten || []).push(f);
        } else if (!f.dead) {
          // out of its way, to the side it stood on
          const s = dx * w[2] - dz * w[0] < 0 ? -1 : 1,
            b = World.collide(L.x + w[0] * on + w[2] * s * (r + f.r + 0.25), L.z + w[2] * on - w[0] * s * (r + f.r + 0.25), f.r);
          L.moved.push({ f, a: [f.pos[0], f.pos[2]], b, t: 0 });
          if (f.breakOpen && f.state !== 'open' && !(f.fall && f.fall.on)) f.breakOpen(2.6);
        }
      }
    }
    // the middle of it has come to where a body lies: that is when it gives
    if (L.eaten)
      L.eaten = L.eaten.filter(f => {
        const c = f.core(),
          on = (c[0] - L.x) * w[0] + (c[2] - L.z) * w[2];
        if (f.gone) return false;
        if (on > 0.12 && L.roll > 0.3) return true;
        Pressed.flat(f, c[0], c[2], r * 0.85);
        Pressed.burst(f, c[0], c[2], r * 0.62, 0.9);
        L.blood = Wounds.facts(f).blood;
        L.wet = 1;
        G.hitstop(0.05);
        G.shake(0.3);
        Dread.spread(f, 1.2);
        return false;
      });
    if (!p.dead && !L.hit.has(p) && v > 1 && hypot(p.pos[0] - L.x, p.pos[2] - L.z) < r + 0.3 && abs(p.pos[1] - L.g) < 2.2) {
      if (p.takeHit({ dmg: LOAD.hero[0] * (0.4 + 0.6 * k), kind: 'slam', parry: false, foe: null, from: [L.x, 0, L.z] }) !== 'none') L.hit.add(p);
    }
  },
  // it leaves on the ground what it has rolled through, less with every step of the way
  smear(L) {
    if (!L.blood || !L.blood.run || L.blood.dust || Wounds.level === 'none') return;
    if (!L.wet && L.killed) L.wet = 1;
    if (L.wet < 0.06 || L.came < L.mark) return;
    L.mark = L.came + 0.34 * L.s;
    const w = L.way,
      e = rnd(-0.16, 0.16) * L.s,
      x = L.x + w[2] * e,
      z = L.z - w[0] * e;
    if (World.height(x, z) < -0.01) BloodWater.cloud(x, z, 0.22, L.blood);
    else Stains.add(x, z, rnd(0.24, 0.34) * L.s, { kind: 'drag', blood: L.blood, dir: atan2(w[2], w[0]), long: rnd(1.1, 1.7), k: 0.9 * L.wet, seed: random() });
    L.wet *= 0.84;
  },
  lie(L) {
    L.q = qmul(turnQ(L.way, 1.9), L.q1); // it has rolled: another side of it is up
    L.yaw1 = L.yaw;
    this.set(L);
    L.stand(L.x, L.z, 1.0 * L.s, 1.9 * L.s, true);
  },
});

// ───── the Foundry: a ladle, full. It goes over toward whoever drew it, and what is in it burns everyone it reaches
Load.add('ladle', {
  region: 'vents',
  tells: 'In the Foundry it is a ladle full of metal. It tips over toward you, and the metal burns everyone it reaches until it has cooled.',
  mesh: 'lod_ladle',
  line: 'lod_chain',
  matter: 'iron',
  sound: 'ladleLand',
  sounds: ['meltPour'],
  pitch: 1.15,
  m: 7,
  r: 0.82,
  glow: [1.6, 0.5, 0.1],
  faces: true, // its lip comes round to him
  c: [0, 0.9, 0],
  eye: [0, 2.46, 0],
  at: [0, 1.05, 0],
  feet: [...wheel(10, 0.5, 0.04), ...wheel(10, 0.7, 0.42), ...wheel(12, 0.8, 1.2), [0, 1.24, 1.1], [1.06, 0.92, 0], [-1.06, 0.92, 0], [0.98, 1.5, 0], [-0.98, 1.5, 0], [0.7, 2.05, 0], [-0.7, 2.05, 0], [0, 2.6, 0]],
  under(x, z) {
    const d = hypot(x, z);
    return d > 0.86 ? Infinity : d < 0.6 ? 0 : (d - 0.6) * 3;
  },
  LAID: 1.7,
  DMG: 60, // to one who is caught in it as it runs out
  hang(L) {
    const p = L.pt([0, 1.3, 0]);
    if (!L.lamp) L.lamp = G.addLamp({ p, c: [2, 0.72, 0.16], r: 7, v: 0.8 });
    L.full = 1;
    L.hot = 1;
  },
  drip(L, p) {
    if (Spill.bead(Spill.id('slag'), p[0] + rnd(-0.2, 0.2), p[1] + 0.9, p[2] + rnd(-0.2, 0.2), rnd(-0.3, 0.3), -0.3, rnd(-0.3, 0.3), rnd(0.008, 0.015), 2) >= 0) FX.embers([p[0], p[1] + 1, p[2]], 2, 0.5, [2, 0.6, 0.12]);
  },
  land(L) {
    L.stand(L.x + L.way[0] * 1.1, L.z + L.way[2] * 1.1, 0.8, 1.5);
    L.K = [L.x + L.way[0] * 0.5, L.g, L.z + L.way[2] * 0.5];
    L.kl = qrot(qconj(L.q1), [L.way[0] * 0.5, 0.04, L.way[2] * 0.5]);
    L.ran = 0;
    L.yaw = atan2(L.way[0], L.way[2]);
    // some of it leaps out as it lands
    const c = L.pt([0, 1.25, 0]);
    Spill.burst(c, [0, 1, 0], { blood: 'slag', amount: 2.4, speed: 4.2, wide: 1.1 });
    FX.embers(c, 40, 3.4, [2.6, 0.8, 0.14]);
    FX.flash(c, 2.6, [2.6, 0.9, 0.2], 0.4);
    G.light(c, [6, 2.2, 0.45], 12, 0.6);
    this.puddle(L, L.x, L.z, 1.45);
  },
  puddle(L, x, z, r) {
    const p = G.player;
    Scald.pour(x, z, r, { all: true, dmg: 8, time: 5.2, spread: 0.9 });
    // it reaches them as it runs, and that is worse than standing in it
    for (const f of G.foes) {
      if (f.gone || f.dormant || f.within || (L.burnt && L.burnt.has(f)) || Scald.proof(f)) continue;
      const lies = f.fall && f.fall.on,
        q = lies ? f.core() : f.pos,
        d = hypot(q[0] - x, q[2] - z);
      if (d > r + f.r * 0.6) continue;
      (L.burnt = L.burnt || new Set()).add(f);
      const at = [q[0], World.height(q[0], q[2]) + (lies ? 0.15 : 0.35), q[2]];
      if (!f.dead) L.harm(f, this.DMG, 44, { p: at, dir: vnorm([L.way[0], 0.2, L.way[2]]) });
      Wounds.burn(f, at, lies ? 0.9 : 0.6, 1);
      Wounds.burn(f, f.core(), 0.35, 0.7);
      FX.embers(f.core(), 24, 2, [2.4, 0.75, 0.14]);
    }
    void p;
  },
  after(L, dt) {
    const t = L.t;
    if (L.hot > 0.06) {
      L.hot = max(0.06, L.hot - dt * 0.15);
      L.act.em = L.hot;
      if (L.lamp) L.lamp.c = vmul([2, 0.72, 0.16], L.hot * (L.full > 0 ? 1 : 0.45));
    }
    if (L.phase === 'rest') return;
    const u = max(0, t - 0.07) / 0.52,
      a = this.LAID * (u < 1 ? u * u : 1 - 0.06 * abs(sin((u - 1) * 7)) * exp(-(u - 1) * 2.5));
    L.q = qmul(turnQ(L.way, a), L.q1);
    L.hinge(L.K, L.kl);
    let y = 9;
    for (const f of this.feet) y = min(y, L.pt(f)[1]);
    L.o[1] += L.g - 0.03 - y;
    L.full = 1 - smooth(0.45, 1.15, u);
    if (u > 0.45 && u < 1.5) {
      const lip = L.pt([0, 1.24, 1.05]),
        k = Spill.id('slag');
      if (!L.poured) Snd.play('meltPour', { p: lip, keep: true });
      L.poured = 1;
      for (let i = 0; i < 3 * Spill.q; i++) Spill.bead(k, lip[0] + rnd(-0.3, 0.3), max(L.g + 0.08, lip[1]), lip[2] + rnd(-0.3, 0.3), L.way[0] * rnd(1, 4.6) + rnd(-0.9, 0.9), rnd(0, 1.4), L.way[2] * rnd(1, 4.6) + rnd(-0.9, 0.9), rnd(0.01, 0.02), 1.6);
    }
    // it runs out in a tongue, and a little to either side
    const run = [[1.5, 0, 0.8], [2.25, 0.35, 0.85], [2.9, -0.4, 0.8], [3.55, 0.2, 0.7], [4.2, -0.15, 0.55]];
    while (L.ran < run.length && u > 0.6 + L.ran * 0.24) {
      const [d, e, r] = run[L.ran++],
        x = L.x + L.way[0] * d + L.way[2] * e,
        z = L.z + L.way[2] * d - L.way[0] * e;
      if (World.walk(x, z) > 0.6 || World.blockers(x, z, 0.2).some(s => s.to === undefined && hypot(s[0] - x, s[1] - z) < s[2])) {
        L.ran = 9;
        break;
      }
      this.puddle(L, x, z, r);
    }
    if (u >= 1 && !L.boom) {
      L.boom = 1;
      const c = vmad([L.x, L.g, L.z], L.way, 1.3);
      Impact.land(c, 3.5, { r: 0.7, snd: 'ladleLand', c: this.glow });
      G.light([c[0], c[1] + 0.6, c[2]], [5, 1.8, 0.35], 11, 0.8);
    }
    if (t > 3) L.set('rest');
  },
  draw(L, M) {
    if (L.lamp && L.phase !== 'rest') vcopy(L.lamp.p, L.pt([0, 1.35, 0]));
    if (!(L.full > 0.02)) return;
    const A = (L.melt = L.melt || { em: 1.25, rim: 0, noShadow: true }),
      c = L.pt([0, 0.55 + 0.47 * L.full, 0]);
    A.mesh = M.lod_melt;
    A.m = m4trs(vsub(c, [0, 1.02, 0]), L.phase === 'hang' || L.phase === 'taut' ? L.q : qaxis(0, 1, 0, L.yaw), 1); // it stays level while the ladle goes over
    if (L.phase === 'hang' || L.phase === 'taut') A.m = m4trs(L.o, L.q, 1);
    R.actors.push(A);
    if (random() < G.dt * 5 * FX.q) FX.embers(L.pt([rnd(-0.5, 0.5), 1.1, rnd(-0.5, 0.5)]), 1, 0.5, [2, 0.6, 0.12]);
  },
  lie(L) {
    L.full = 0;
    L.hot = 0.06;
    L.act.em = 0.06;
    L.K = [L.x + L.way[0] * 0.5, L.g, L.z + L.way[2] * 0.5];
    L.kl = qrot(qconj(L.q1), [L.way[0] * 0.5, 0.04, L.way[2] * 0.5]);
    L.q = qmul(turnQ(L.way, this.LAID), L.q1);
    L.hinge(L.K, L.kl);
    let y = 9;
    for (const f of this.feet) y = min(y, L.pt(f)[1]);
    L.o[1] += L.g - 0.03 - y;
    L.stand(L.x + L.way[0] * 1.1, L.z + L.way[2] * 1.1, 0.8, 1.5, true);
  },
  away(L) {
    if (L.lamp) L.lamp.remove();
    L.lamp = null;
    L.burnt = null;
    L.boom = L.poured = 0;
  },
});
