// ───────────────────────── the lantern covered ─────────────────────────
// Held down, the button that raises his lantern draws his cape over it instead. Then the deep closes in, his eyes get used to it, and the light that is in the
// sea itself is seen (src/core/stir.js): it shows whatever moves, him as well.
//   Dark.on           he has covered it          Dark.k      how dark it is, 0 to 1
//   Dark.vis          how well he is seen, 0 to 1: by his own light, by any other that falls on him, and by the sea, if he runs
// Whoever has not noticed him sees and hears him late (Mind.sense). In a fight he can slip away: a foe that is not close to him and has no light to see him by
// loses him after a while, goes where it last saw him, looks about, and gives up. Keepers never do. What he throws draws those who have not noticed him.
// His first strike out of the dark leaves an ordinary foe open. Raised out of the dark, his lantern blinds whoever is looking at it.
// It is uncovered by the button, by a strike, a drink, a blow that lands on him, and whenever the story needs the light.
const DARK = {
  sea: [1.15, 0.22, 0.46], // the light from above: how bright it still is, whatever it was, and the least and the most that is left of it
  shade: 0.42, // what is left in the shade
  haze: 0.36, // and in the haze, the sky and the smoke
  close: 1.25, // how much sooner the haze hides things
  eyes: 1.5, // how much more he sees once he is used to it
  left: 0.05, // of his own light, with the cape over it
  hold: [0.22, 0.42], // seconds the button is held: with nobody near who knows of him, and in a fight, where the light comes first
  known: 11, // metres: so near is near
  creep: 2.5, // metres a second. Those steps are hardly heard
  soft: 0.09, // how loud they are, where a walk is 0.35 and a run 1
  sight: 0.48, // of its sight a creature has left for one who carries no light. eyes: { dark } in its mind says otherwise
  still: 0.5, // of that sight again, when he stands still under his cape
  touch: 1.05, // metres, from behind
  wakes: [0.36, 2.4], // of the distance from which one that lies in wait comes out at him, and the least of it, metres
  near: 3.4, // metres: in a fight none loses him who is as near as that
  lose: 1.7, // seconds out of its sight before it has lost him
  look: [7, 11], // seconds it looks for him
  blow: 0.75, // seconds a strike begun in the dark may take to land, and still come out of it
  blind: 5.2, // metres that the lantern blinds, raised out of the dark
};
const Dark = {
  on: false,
  k: 0,
  used: 0, // how far his eyes have got used to it
  vis: 1,
  by: 0, // light that falls on him from elsewhere
  from: -9, // when he last struck out of the dark
  since: 0, // seconds it has been covered
  still: 0, // how far he has become one of the heaps on the ground: it takes him half a second without a step
  held: false, // the button has been held since it was pressed
  bright: 0, // it is being raised out of the dark
  seen: new WeakMap(), // where each body was when it last stirred the water
  // ───── the button
  // somebody near who knows that he is there
  known(p) {
    return G.foes.some(f => f.roused && !f.dead && !f.dormant && dist2(f.pos, p.pos) < DARK.known);
  },
  pressed(p, I) {
    this.held = !!I.flareHeld && !this.on && !G.cut;
    if (!this.on) return;
    this.bright = this.since > 1.2 ? 1 : 0;
    this.show(p);
  },
  // The lantern goes up. May it flare? With nobody near who knows of him it waits until it is clear what he wants: let go, and it flares at once; held, and it never
  // does. In a fight it flares as ever, and the cape comes after
  waits(p, t, I) {
    this.held = this.held && !!I.flareHeld;
    if (!this.held) return false;
    const known = this.known(p);
    if (t < DARK.hold[known ? 1 : 0]) return !known;
    this.cover(p);
    return true;
  },
  cover(p) {
    if (this.on) return;
    this.on = true;
    this.held = false;
    this.since = 0;
    p.stop(9);
    p.flareK = 0;
    Snd.play('cover', { p: p.pos });
    Answer.tell('cover', 'Your lantern is covered', 'Foes see you much later now. Walk slowly, or they’ll hear you. Press the same button to uncover the lantern.');
    Bus.emit('dark', { on: true });
  },
  // how: 'strike', 'hurt' or whatever else brought it out
  show(p, how) {
    if (!this.on) return;
    this.on = false;
    Snd.play('uncover', { p: p.pos, v: how === 'hurt' ? 0.6 : 1 });
    Bus.emit('dark', { on: false, how });
  },
  // Somebody stands ahead who has not noticed him: now it would be of use
  chance() {
    const p = G.player;
    return (
      !this.known(p) &&
      G.foes.some(f => {
        if (!f.mind || f.roused || f.dead || f.dormant || f.gone || f.keeper || f.state !== 'calm') return false;
        const d = dist2(f.pos, p.pos);
        return d > 6 && d < 17 && abs(wrapA(yawOf(p.pos, f.pos) - p.yaw)) < 1 && abs(wrapA(yawOf(f.pos, p.pos) - f.yaw)) > 0.9;
      })
    );
  },
  // raised out of the dark: whoever was looking has it in the eyes
  dazzle(p) {
    if (!this.bright) return 1;
    this.bright = 0;
    Snd.play('dazzle', { p: p.pos });
    for (const f of G.foes) {
      if (!f.mind || f.dead || f.dormant || f.gone || f.keeper || f.heft || dist2(f.pos, p.pos) > DARK.blind + f.r) continue;
      if (abs(wrapA(yawOf(f.pos, p.pos) - f.yaw)) > 1.25 || !/^(calm|wary|notice|fight|attack)$/.test(f.state)) continue;
      const d = dirY(yawOf(p.pos, f.pos));
      if (!f.roused) f.rouse(true);
      if (f.reel) f.reel({ dir: d, p: f.core() }, 1.1);
      f.mind.cool = max(f.mind.cool, 1.3);
      Bus.emit('dazzled', { foe: f });
    }
    return 1.35;
  },
  // ───── each frame
  frame(dt, raw) {
    const p = G.player;
    if (!p || !p.body) return;
    if (this.on) this.keep(p, dt);
    this.k = 1 - smooth(0.12, 0.7, p.lampK);
    this.used = this.k > 0.5 && !p.dead ? min(1, this.used + raw / 3.5) : max(0, this.used - raw * 2.5);
    Stir.k = this.k;
    Stir.step(dt);
    this.light(p, dt);
    if (this.k > 0.02) this.stir(p, dt);
    this.sound(p);
  },
  // the music sinks, and what he stirs up can be heard as well as seen
  sound(p) {
    if (this.k < 0.3 || G.mode !== 'play' || !Snd.on()) return;
    const s = this.seen.get(p),
      t = Snd.now(),
      q = this.ducked;
    if (s && s.g > 0.12) Snd.run(this, 'sparkle', p.pos, sat(s.g * 1.2) * this.k, 0.85 + 0.35 * s.g);
    if (q && q.end > t) q.end = t + 0.6;
    else if (this.on) this.ducked = Snd.duck(0.62, 0.6, 0.3);
  },
  // what brings the lantern out again
  keep(p, dt) {
    this.since += dt;
    const s = p.state,
      c = p.clip,
      blow = c && c.atk && !c.ripo && c.win && c.win.length ? c.win[0][0] : -1;
    if (p.dead || p.held || G.cut || G.mode !== 'play') this.show(p);
    else if (p.hurtT > 0.4) this.show(p, 'hurt');
    else if (s === 'drink' || s === 'settle' || s === 'kneel' || (c && c.ripo)) this.show(p, 'light');
    else if (blow >= 0) {
      if (this.key !== p.key) {
        this.key = p.key;
        this.from = G.time;
      }
      if (p.ct > blow - 0.05) this.show(p, 'strike');
    } else if (p.cast.on && p.cast.phase !== 'wind') {
      this.from = G.time;
      this.show(p, 'strike');
    }
  },
  // how well he can be seen
  light(p, dt) {
    let k = 0;
    if (this.k > 0.02) {
      const c = [p.pos[0], p.pos[1] + 1, p.pos[2]];
      for (let i = 1; i < R.lights.length; i++) {
        const l = R.lights[i],
          d = vdist(l.p, c);
        if (!l.sea && d < l.r) k += (0.3 * l.c[0] + 0.6 * l.c[1] + 0.1 * l.c[2]) * (1 - d / l.r) ** 2;
      }
    }
    this.by = damp(this.by, k, 6, dt);
    const s = p.state,
      quick = s === 'move' ? smooth(2.8, 5.2, p.sp) * 0.75 : s === 'roll' || s === 'back' ? 0.6 : p.clip && p.clip.atk ? 1 : 0;
    this.still = this.on && s === 'move' && p.sp < 0.4 ? min(1, this.still + dt / 0.6) : 0;
    this.vis = this.k < 0.02 ? 1 : sat(max(1 - this.k, smooth(0.14, 0.6, this.by), quick, p.flareK));
  },
  // ───── what they make of it (called by their minds)
  // before a fight: how fast it becomes sure of him, a second
  sense(m, d, front, act) {
    if (G.time - this.from < DARK.blow) return 0; // it is too quick for them
    const e = m.o.eyes,
      v = this.vis,
      far = e.range * lerp((e.dark || DARK.sight) * lerp(1, DARK.still, this.still), 1, v),
      soft = this.on && act === 'walk' && G.player.sp < DARK.creep + 0.4,
      loud = act === 'run' || act === 'roll' || act === 'swing' ? 1 : soft ? DARK.soft : act === 'walk' ? 0.35 : 0.02;
    return front * sat(1.15 - d / far) * lerp(2.2, 1.5, v) + loud * sat(1 - d / (e.range * 0.62)) * 1.1 + (d < lerp(DARK.touch, 1.8, max(v, front)) ? 2.5 : 0);
  },
  // so near must he come before one that lies in wait notices him
  wakes: d => lerp(max(DARK.wakes[1], d * DARK.wakes[0]), d, Dark.vis),
  // in a fight: has it lost him?
  lost(m, dt) {
    const f = m.f;
    if (!this.on || f.keeper || f === G.bossF || f.crawling || f.coup?.still) return (m.dim = 0), false;
    if (this.vis > 0.4 || m.d < DARK.near) {
      m.dim = max(0, m.dim - 2 * dt);
      m.last = G.player.pos.slice();
      return false;
    }
    return (m.dim += dt) > DARK.lose;
  },
  lose(f) {
    const m = f.mind,
      at = m.last || G.player.pos.slice();
    f.roused = false;
    if (G.token === f) G.token = null;
    if (G.player.lock === f) G.unlock();
    m.reset();
    m.alert = 0.45;
    m.at = at;
    m.hunt = { p: at, t: rnd(DARK.look[0], DARK.look[1]), look: 0 };
    f.set('wary');
    Answer.tell('lostHim', 'It has lost you', 'It’s searching for you. Stay in the dark, and keep away from the place where it last saw you.');
    Bus.emit('lost', { foe: f });
  },
  roomy(q, r) {
    const [x, z] = World.collide(q[0], q[2], r, G.zMin, G.zMax);
    return hypot(x - q[0], z - q[2]) < 0.05;
  },
  // it goes and looks: at the place, and then here and there round it
  hunt(f, dt) {
    const m = f.mind,
      h = m.hunt,
      w = f.want;
    m.alert = max(m.alert, 0.12);
    if ((h.t -= dt) < 0 || !h.p) {
      m.hunt = null;
      m.alert = 0;
      return;
    }
    w.turn = 0.8;
    if (h.look > 0) {
      h.look -= dt;
      w.yaw = h.yaw + 1.1 * sin((h.of - h.look) * 2.6) * h.way;
      w.turn = 0.5;
      if (h.look <= 0)
        for (let i = 0; i < 8; i++) {
          const a = rnd(0, TAU),
            d = rnd(1.5, 4.5),
            q = [h.p[0] + sin(a) * d, 0, h.p[2] + cos(a) * d];
          if (World.walk(q[0], q[2]) > -0.3 && this.roomy(q, f.r)) {
            h.go = q;
            break;
          }
        }
      return;
    }
    const to = h.go || h.p,
      d = dist2(f.pos, to);
    if (d < 0.9 || f.stuck > 0.6) {
      h.look = h.of = rnd(1.2, 2.2);
      h.yaw = f.yaw;
      h.way = random() < 0.5 ? 1 : -1;
      return;
    }
    const a = yawOf(f.pos, to),
      v = f.speed.walk * smooth(1.6, 0.4, abs(wrapA(a - f.yaw))) * min(1, d);
    w.yaw = a;
    w.x = sin(a) * v;
    w.z = cos(a) * v;
  },
  // something was heard over there
  noise(p, r = 11) {
    for (const f of G.foes) {
      if (!f.mind || f.roused || f.dead || f.dormant || f.gone || !/^(calm|wary)$/.test(f.state) || dist2(f.pos, p) > r) continue;
      this.seek(f, p);
      if (f.state === 'calm') f.set('wary');
    }
  },
  // it goes there to look, as soon as it is `wary`
  seek(f, p) {
    f.mind.hunt = { p: p.slice(), t: rnd(5, 8) + dist2(f.pos, p) / max(0.6, f.speed.walk), look: 0 };
    f.mind.at = p.slice();
    f.mind.alert = max(f.mind.alert, 0.34);
  },
  // a blow lands on one that did not know of him. Did it come out of the dark?
  unseen: () => G.time - Dark.from < DARK.blow + 0.25,
  // It is thrown off its balance altogether, and the finishing blow is his. One that is too heavy for that has lost most of it
  taken(f) {
    if (f.keeper || f.state === 'open' || !f.breakOpen) return false;
    Bus.emit('ambush', { foe: f });
    Snd.play('ambush', { p: f.core() });
    if (f.heft) {
      f.stance = max(f.stance, f.stanceMax * 0.7);
      return false;
    }
    Answer.tell('ambush', 'It didn’t see you coming', 'Your first strike out of the dark staggers a foe. Strike again to finish it.');
    f.breakOpen(f.stagger);
    return true;
  },
  // ───── how it looks
  air(l) {
    const k = this.k;
    if (k < 0.01) return;
    const by = (n, to) => (l[n] = l[n].map((v, i) => (i < 3 ? v * lerp(1, to, k) : v))),
      [to, least, most] = DARK.sea;
    by('LC', clamp(to / (0.3 * l.LC[0] + 0.6 * l.LC[1] + 0.1 * l.LC[2]), least, most));
    by('ambU', DARK.shade);
    by('ambD', DARK.shade);
    by('fogA', DARK.haze);
    by('fogB', DARK.haze);
    by('low', DARK.haze);
    l.skyK *= lerp(1, 0.6, k);
    l.fogD *= lerp(1, DARK.close, k);
    l.god *= lerp(1, 0.6, k);
    l.exp *= lerp(1, lerp(1, DARK.eyes, smooth(0, 1, this.used)), k);
    l.sat *= lerp(1, 0.86, k);
  },
  // whoever moves stirs the water
  stir(p, dt) {
    this.wake(p, p.pos, 0.3, this.on && p.sp < 3 ? 0.28 : 1, dt);
    for (const f of G.foes) if (!f.dormant && !f.gone && !f.far && dist2(f.pos, p.pos) < 26) this.wake(f, f.pos, f.r || 0.4, 1, dt);
    for (const t of FX.trails) this.edge(t);
    if (p.trail) this.edge(p.trail);
  },
  wake(o, at, r, k, dt) {
    const s = this.seen.get(o);
    if (!s) return void this.seen.set(o, { p: at.slice(), t: 0, w: 0, g: 0 });
    s.t += dt;
    s.g = damp(s.g, s.w, s.w > s.g ? 9 : 2.2, dt);
    const x = at[0] - s.p[0],
      y = at[1] - s.p[1],
      z = at[2] - s.p[2],
      d = hypot(x, y, z);
    if (s.t < 0.075 || (d < 0.05 && s.t < 0.4)) return;
    const v = d / s.t;
    s.w = d < 2 ? k * smooth(0.3, 5.2, v) : 0;
    if (d < 2 && v > 0.35) {
      const q = 0.42 / s.t;
      Stir.water([at[0] - x * 0.3, at[1] + 0.14 + r * 0.35, at[2] - z * 0.3], [x * q, y * q, z * q], r, s.w);
      if (v > 3) Stir.water([at[0] - x * 0.6, at[1] + 0.95 + r * 0.4, at[2] - z * 0.6], [x * q, y * q, z * q], r * 1.1, s.w * 0.6);
      if (o !== G.player) Stir.mark(at[0], at[2], r + 0.25, 0.5 * s.w);
    }
    s.p = at.slice();
    s.t = 0;
  },
  // the water that somebody stirs throws a little light on what is round it. L: the renderer's lights, of which it takes eight
  lights(L) {
    if (this.k < 0.02) return;
    const p = G.player,
      near = [p, ...G.foes.filter(f => !f.dormant && !f.gone && !f.far && dist2(f.pos, p.pos) < 16)]
        .map(o => ({ o, s: this.seen.get(o) }))
        .filter(q => q.s && q.s.g > 0.06)
        .sort((a, b) => b.s.g / (3 + dist2(b.o.pos, p.pos)) - a.s.g / (3 + dist2(a.o.pos, p.pos)));
    for (const { o, s } of near.slice(0, min(3, 7 - L.length))) L.push({ p: [o.pos[0], o.pos[1] + 0.5, o.pos[2]], c: vmul(R.stirC, 1.5 * s.g * this.k), r: 3.4, v: 0.7, sea: 1 });
  },
  // and so does an edge: every wake in the picture is one
  edge(t) {
    const S = t.s,
      l = S[S.length - 1],
      b = S[S.length - 2];
    if (!l || !b || b.end || l === t.lit || l.t > 0.06) return;
    const n = t.lit ? S.indexOf(t.lit) : -1,
      from = n >= 0 ? S[n] : b,
      h = max(from.t - l.t, 1 / 60);
    if (from !== b && h < 0.022) return;
    t.lit = l;
    for (const w of [0.35, 0.7, 0.98]) {
      const q = vlerp(l.a, l.b, w),
        o = vlerp(from.a, from.b, w),
        v = vmul(vsub(q, o), 1 / h),
        sp = vlen(v);
      if (sp > 1.5) Stir.water(vlerp(o, q, 0.5), vmul(v, 0.22), 0.05 + 0.25 * vdist(o, q), smooth(1, 14, sp) * l.k * 0.8, { over: h, life: 0.8 });
    }
  },
};
Bus.on('frame', e => Dark.frame(e.dt, e.raw));
// what he has thrown bursts, and what hung overhead comes down: that is heard
Bus.on('burst', e => {
  Dark.noise(e.p);
  Stir.burst(e.p, 0.5, 0.8);
});
// so is what he breaks where it stands. What one of them knocks over, the others know the sound of
Bus.on('broken', e => {
  const p = e.p || e.thing.p;
  if (!e.by || !e.by.mind) Dark.noise(p, 9);
  Stir.burst(p, 0.4, 0.6);
});
Bus.on('load', e => e.phase === 'land' && Dark.noise(e.load.p || G.player.pos, 16));
