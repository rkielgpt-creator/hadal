// ───────────────────────── what lies on the ground ─────────────────────────
// One look tells what it is, from thirty metres: nacre is a low shimmer of mother of pearl, gear a tall thin flame of gold, whatever belongs to the story a blue light
// that wanders, food for the lantern a red one that beats like a heart, and what is worked into the anchor three sparks going round, in the colour of the stuff.
// Each has a shape that lies there, a voice of its own when he is near, and a chime. Within two metres it comes to his hand by itself; a page waits to be read.
//   Finds.lay(n, q, key, out)      q: { id, p, amount, … } of a room, node n; n.flags[key] once it is taken. Life calls it
//   Finds.drop(id, p, o)           something falls out of a chest or a body at p: o { amount, v, run }. It lies there until he takes it or the ground goes
//   Finds.pearls(p, n)             nacre leaves a body at p and comes to him. The sum is his already: this is only what is seen and heard of it
//   Finds.kinds                    how each kind looks; Finds.is(id) says which kind something is
const FINDS = {
  packs: ['env_finds'],
  hand: 2, // metres from which it comes to him
  see: 46, // and from which its light is seen
  near: 24, // and its shape
  fly: 0.46, // seconds on its way to his hand
};
const Finds = {
  // m: its shape · c: its light · lamp: what it throws on the ground round it, for the rare ones · chime, call: when he takes it, and what it says while he is near
  kinds: {
    nacre: { m: 'fnd_nacre', c: [0.72, 0.95, 1.05], chime: 'findNacre', call: 'callNacre', s: 1.25 },
    gear: { m: 'fnd_gear', c: [1.5, 0.98, 0.34], lamp: [0.62, 0.4, 0.13], chime: 'findGear', call: 'callGear', s: 1.2 },
    story: { m: 'fnd_page', c: [0.34, 0.86, 2.1], lamp: [0.2, 0.62, 1.55], chime: 'findStory', call: 'callStory', s: 1.15 },
    flask: { m: 'fnd_flask', c: [1.7, 0.3, 0.1], lamp: [0.55, 0.1, 0.03], chime: 'findFlask', call: 'callFlask', s: 1.2 },
    matter: { m: 'fnd_salt', c: [1, 1, 1], chime: 'findMatter', call: 'callNacre', s: 1.2 },
  },
  all: [],
  motes: [], // nacre on its way to him: { p, v, t, i }
  say: 3,
  is: id => (id === 'nacre' || id === 'flask' ? id : /^(page|letter|lead|tinwhistle|key|kettle|word)\b/.test(id) ? 'story' : /^temper\./.test(id) ? 'matter' : 'gear'),
  // something precious may turn out to be a pocket of nacre, when every sinker has been found: then it looks like one
  spent: () => typeof Sinkers !== 'undefined' && !Sinkers.where(s => !s.found && !Growth.own.includes(s.id) && (s.where === G.region || s.where === 'any')).length,
  make(q) {
    const id = q.id, k = (id === '*' || id === 'sinker') && this.spent() ? 'nacre' : this.is(id), K = this.kinds[k], stuff = k === 'matter' && typeof Tempers !== 'undefined' && Tempers.defs[id.slice(7)];
    const T = { id, q, kind: k, K, c: (stuff && stuff.c) || K.c, m: q.mesh || (stuff && stuff.m) || K.m, p: q.p.slice(), yaw: q.yaw === undefined ? (q.p[0] * 7.3 + q.p[2] * 3.1) % TAU : q.yaw, sd: abs(q.p[0] * 1.37 + q.p[2] * 2.11) % 1, on: 0, t: 0, u: -1, page: /^(page|letter)\./.test(id) };
    T.act = { mesh: null, m: m4(), em: 1, rim: 0.3, still: 1, noRefl: true, noShadow: true };
    this.all.push(T);
    if (K.lamp) T.lamp = G.addLamp({ p: vadd(T.p, [0, 0.55, 0]), c: K.lamp, r: 3.8 });
    return T;
  },
  gone(T) {
    listDrop(this.all, T);
    if (T.lamp) T.lamp.remove();
    if (T.o) T.o.remove();
    T.lamp = T.o = null;
  },
  lay(n, q, k, out) {
    if (n.flags[k]) return;
    const T = this.make(q);
    T.take = () => {
      if (n.flags[k]) return;
      n.flags[k] = 1;
      this.got(T, n, k);
    };
    // whoever reads has to stand still for it, so a page is taken with the button
    if (T.page) T.o = G.offer({ p: T.p, r: 1.7, text: 'Take the folded page', over: 2, run: T.take });
    out.push(() => this.gone(T));
    return T;
  },
  drop(id, p, o = {}) {
    const T = this.make({ id, p, amount: o.amount, mesh: o.mesh });
    T.v = o.v || [rnd(-1.1, 1.1), 3.4, rnd(-1.1, 1.1)];
    T.wait = 0.75;
    T.lain = 0;
    T.take = () => {
      this.got(T, World.node, 'drop');
      if (o.run) o.run(T);
    };
    return T;
  },
  // it is in his hand
  got(T, n, k) {
    const { id, q } = T, at = G.player.body.flame;
    this.gone(T);
    FX.flash(T.page ? T.p : at, T.page ? 1.6 : 0.8, vmul(T.c, 0.8), 0.5);
    FX.embers(T.page ? T.p : at, 10, 0.9, vmul(T.c, 1.5));
    Snd.play(T.K.chime, { v: 0.9 });
    if (id === 'nacre') Growth.earn(q.amount || 30);
    if (id === 'flask') G.player.flask = min(G.player.maxFlask, G.player.flask + 1);
    const item = id === 'sinker' ? '*' : id;
    Bus.emit('pickup', { item, seed: item === '*' ? gmix(n ? n.seed : 1, gname(k)) : undefined, amount: q.amount, node: n, p: T.p, laid: true });
  },
  // may it come to him now?
  wants(T) {
    const p = G.player, dy = T.p[1] - p.pos[1];
    if (T.page || p.dead || G.cut || G.mode !== 'play' || T.wait > 0 || dy < -1.3 || dy > 2.1 || dist2(T.p, p.pos) > FINDS.hand) return false;
    if (T.kind === 'flask' && p.flask >= p.maxFlask) return false; // it lies there until he has need of it
    if (G.combat && (T.kind === 'gear' || T.kind === 'story' || T.kind === 'matter')) return false; // nothing that has to be read, in a fight
    // not through a wall: halfway there somebody thin would have to stand free
    const x = (T.p[0] + p.pos[0]) / 2, z = (T.p[2] + p.pos[2]) / 2, [u, v] = World.collide(x, z, 0.06, undefined, undefined, p.pos[1]);
    return hypot(u - x, v - z) < 0.3;
  },
  step(dt) {
    if (this.motes.length) this.fall(dt);
    if (!this.all.length) return;
    const p = G.player, M = Assets.want(FINDS.packs) ? Assets.all : null;
    let near = null, nd = 13;
    for (const T of this.all.slice()) {
      const d = dist2(T.p, p.pos);
      T.t += dt;
      if (T.v) this.tumble(T, dt);
      if (T.wait > 0 && !T.v) T.wait -= dt;
      T.on = damp(T.on, R.stood(T.p), 5, dt);
      T.act.mesh = M && M[T.m];
      if (T.u < 0) {
        if (d < 3 && this.wants(T)) {
          T.u = 0;
          T.from = T.p.slice();
          T.act.still = 0;
          Snd.play('findLift', { p: T.p, v: 0.5 });
        } else if (d < nd && !G.combat) (near = T), (nd = d);
        T.lift = damp(T.lift || 0, T.page && d < 3.2 && !G.combat ? 1 : 0, 4, dt); // a page rises when he comes near, and turns before him
        if (T.lamp) T.lamp.v = 0.8 * T.on;
        this.pose(T, T.p, T.lift, 1);
        continue;
      }
      // up, over, and into the light in his hand
      T.u = min(1, T.u + dt / FINDS.fly);
      const u = T.u, e = u * u * (3 - 2 * u), h = p.body.flame, a = T.from, up = 0.75 * sin(PI * min(1, u * 1.15));
      T.p = [lerp(a[0], h[0], e), lerp(a[1], h[1] - 0.12, e) + up * (1 - u), lerp(a[2], h[2], e)];
      if (T.lamp) (T.lamp.p = T.p), (T.lamp.v = 0.8);
      this.pose(T, T.p, 1, 1 - 0.62 * u * u);
      if (u >= 1) T.take();
    }
    // the nearest of them can be heard, now and then
    if ((this.say -= dt) < 0) {
      this.say = near ? rnd(3.4, 6) : 1.2;
      if (near) Snd.play(near.K.call, { p: near.p, v: 0.7, reach: 5 });
    }
  },
  // thrown out of something: it falls, jumps twice and lies
  tumble(T, dt) {
    const v = T.v, g = World.rest(T.p[0], T.p[2], T.p[1] + 0.3);
    v[1] -= 13 * dt;
    T.p = vadd(T.p, vmul(v, dt));
    T.yaw += dt * v[1];
    const [x, z] = World.collide(T.p[0], T.p[2], 0.15, G.zMin, G.zMax);
    (T.p[0] = x), (T.p[2] = z);
    if (T.p[1] > g || v[1] > 0) return;
    T.p[1] = g;
    if (T.lain++ > 1 || g < -0.6) (T.v = null), T.lamp && (T.lamp.p = vadd(T.p, [0, 0.5, 0]));
    else (v[1] = 2.1 / T.lain), (v[0] *= 0.4), (v[2] *= 0.4), Snd.play('findLift', { p: T.p, v: 0.4, r: 0.8 });
  },
  pose(T, p, k, s) {
    if (T.u < 0 && !T.v && T.set === k && !k) return;
    T.set = k;
    T.act.still = !k && !T.v;
    const a = T.yaw + (k ? G.time * 0.9 * k + T.t * (T.u >= 0 ? 7 : 0) : 0), q = k ? qmul(qaxis(0, 1, 0, a), qaxis(1, 0, 0, (T.page ? 1.1 : 0.35) * k)) : qaxis(0, 1, 0, a);
    m4trsTo(T.act.m, k && T.u < 0 ? [p[0], p[1] + k * (0.92 + 0.05 * sin(G.time * 1.7)), p[2]] : p, q, T.K.s * s);
  },
  // ───── nacre leaves whoever carried it
  pearls(p, n, r = 0.3) {
    const k = min(9, 2 + round(sqrt(n) * 0.75));
    for (let i = 0; i < k && this.motes.length < 40; i++) {
      const a = rnd(TAU), v = rnd(0.8, 2.2);
      this.motes.push({ p: vadd(p, [sin(a) * r * rnd(), rnd(-0.2, 0.3), cos(a) * r * rnd()]), v: [sin(a) * v, rnd(2, 3.8), cos(a) * v], t: -0.55 - i * 0.07, i, s: rnd(0.8, 1.3) });
    }
  },
  fall(dt) {
    const h = G.player.body.flame, L = this.motes;
    for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i], v = q.v;
      q.t += dt;
      if (q.t < 0) {
        v[1] -= 11 * dt;
        const g = World.rest(q.p[0], q.p[2], q.p[1] + 0.2) + 0.05;
        if (q.p[1] < g && v[1] < 0) (q.p[1] = g), (v[1] *= -0.45), (v[0] *= 0.6), (v[2] *= 0.6);
      } else {
        // the lantern draws it: slowly at first, and at last nothing could hold it
        const w = vsub(h, q.p), d = vlen(w), go = min(24, 2.5 + 20 * q.t * q.t + d * 0.7), k = 1 - exp(-(4 + 12 * q.t) * dt);
        for (let j = 0; j < 3; j++) v[j] += ((w[j] / (d + 1e-3)) * go - v[j]) * k;
        if (d < 0.22 + go * dt || q.t > 2.6) {
          L.splice(i, 1);
          FX.put(0, h[0], h[1], h[2], 0, 0, 0, 0.22, 0.2, 0.1, 0, 0, 0.35, 0.5, 0.55, 0, 1e6, 0, 0, 0, 0, 0);
          if (G.time - (this.rang || 0) > 0.045) Snd.play('pearl', { v: 0.55, r: 0.94 + 0.06 * min(this.rung = G.time - (this.rang || 0) > 0.7 ? 0 : (this.rung || 0) + 1, 9) }), (this.rang = G.time);
          continue;
        }
      }
      for (let j = 0; j < 3; j++) q.p[j] += v[j] * dt;
    }
  },
  // ───── their light. Laid over the picture with the flames: what stands before it hides it (FX.stand)
  light(push, c) {
    const E = c.pos, F = c.fwd, t = R.t, at = FINDS_AT, up = 1;
    for (const q of this.motes) {
      push(q.p, 0.05 * q.s, 1.5, 1.75, 1.8, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
      push(q.p, 0.2 * q.s, 0.12, 0.17, 0.19, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
    }
    for (const T of this.all) {
      const p = T.p, dx = p[0] - E[0], dy = p[1] - E[1], dz = p[2] - E[2], d = sqrt(dx * dx + dy * dy + dz * dz);
      if (d > FINDS.see || dx * F[0] + dy * F[1] + dz * F[2] < -1 || T.on < 0.01) continue;
      // it is never smaller than an eye can find, and the murk takes only half of what it takes from a lamp
      const o = (d * R.fogD * 0.45) ** 1.2, far = max(1, d / 11) ** 0.75, k = T.on * exp(min(1.6, o * 0.75)) * (1 + min(1.6, d / 14)) * (1 - smooth(FINDS.see - 8, FINDS.see, d)), [r, g, b] = T.c, least = d * 0.0085, fly = T.u >= 0 ? 1 : 0, sd = T.sd;
      const y = p[1], P = (a, h, w = 0) => ((at[0] = p[0] + sin(a) * w), (at[1] = y + h), (at[2] = p[2] + cos(a) * w), at);
      if (fly) {
        push(P(0, 0.05), 0.42, r * 0.3, g * 0.3, b * 0.3, 0, 0, 0, 0, 0, 0, 0, 1, sd);
        push(p, 0.1, r * 1.6, g * 1.6, b * 1.6, 0, 0, 0, 0, 0, 0, 0, 1, sd);
        if (FX.q > 0.9) FX.put(0, p[0], p[1], p[2], 0, 0, 0, 0.35, 0.09, 0.02, 0, 0, r * 0.5, g * 0.5, b * 0.5, 0, 1e6, 0, 0, 0, 0, 0);
        continue;
      }
      if (T.kind === 'nacre') {
        push(P(0, 0.09), 0.62 * far, r * 0.4 * k, g * 0.4 * k, b * 0.4 * k, 0, 0, 0, 0, 0, 10, 0, 1, sd);
        push(P(0, 0.16 * far), 0.62 * far, r * 0.17 * k, g * 0.17 * k, b * 0.17 * k, 0, 0, 0, 0, 0, 0, 0, 1, sd);
        for (let i = 0; i < 3; i++) {
          const w = max(0, sin(t * (1.1 + 0.23 * i) + i * 2.1 + sd * 20)) ** 10 * k;
          if (w > 0.02) push(P(i * 2.4 + sd * 9, 0.1 + 0.06 * i, 0.16), max(0.085 * far, least * 1.3), 2 * w * (i ? 1 : 1.25), 1.9 * w, 2.2 * w, 0, 0, 0, 0, 0, 11, 0, 1, sd);
        }
      } else if (T.kind === 'gear') {
        const h = 0.98 * (1 + 0.05 * sin(t * 2.3 + sd * 9)) * far ** 0.6, w = max(0.085, least);
        push(P(0, 0.16 + h), w, r * 0.95 * k, g * 0.95 * k, b * 0.95 * k, 0, 0, up, 0, h / w - 1, 9, 0, 1, sd);
        push(P(0, 0.3), 0.75 * far, r * 0.12 * k, g * 0.12 * k, b * 0.12 * k, 0, 0, 0, 0, 0, 0, 0, 1, sd);
      } else if (T.kind === 'story') {
        const l = T.lift || 0;
        push(P(0, 0.45 + 0.6 * l), 0.62 * far, r * 0.3 * k, g * 0.3 * k, b * 0.3 * k, 0, 0, 0, 0, 0, 6, 0, 1, sd);
        for (let i = 0; i < 2; i++) push(P(t * (0.7 + 0.3 * i) + i * 2.6 + sd * 9, 0.62 + 0.34 * sin(t * 0.9 + i * 2) + 0.4 * l, 0.42), max((i ? 0.05 : 0.085) * far, least * (i ? 0.7 : 1)), r * 1.2 * k, g * 1.3 * k, b * 1.3 * k, 0, 0, 0, 0, 0, 0, 0, 1, sd);
      } else if (T.kind === 'flask') {
        // two beats and a rest
        const q = (t * 0.95 + sd) % 1, b2 = 0.45 + 0.75 * exp(-(((q - 0.1) / 0.06) ** 2)) + 0.5 * exp(-(((q - 0.32) / 0.07) ** 2));
        push(P(0, 0.3), (0.6 + 0.18 * b2) * far, r * 0.2 * b2 * k, g * 0.2 * b2 * k, b * 0.2 * b2 * k, 0, 0, 0, 0, 0, 0, 0, 1, sd);
        push(P(0, 0.24), max(0.17 * far, least), r * 0.75 * b2 * k, g * 0.8 * b2 * k, b * 0.8 * b2 * k, 0, 0, 0, 0, 0, 0, 0, 1, sd);
      } else {
        for (let i = 0; i < 3; i++) push(P(t * 1.5 + (i * TAU) / 3 + sd * 9, 0.42 + 0.09 * sin(t * 1.1 + i), 0.3), max(0.075 * far, least * 0.7), r * 1.2 * k, g * 1.2 * k, b * 1.2 * k, 0, 0, 0, 0, 0, 0, 0, 1, sd);
        push(P(0, 0.3), 0.6 * far, r * 0.13 * k, g * 0.13 * k, b * 0.13 * k, 0, 0, 0, 0, 0, 0, 0, 1, sd);
      }
    }
  },
  // their shapes, those that are near enough to be made out
  draw() {
    const p = G.player.pos;
    for (const T of this.all) if (T.act.mesh && T.on > 0.5 && dist2(T.p, p) < FINDS.near && Made.seen(T.p, 0.3)) R.actors.push(T.act);
  },
};
const FINDS_AT = [0, 0, 0];
FX.stand.push((push, c) => Finds.light(push, c));
Bus.on('frame', d => {
  Finds.step(d.dt);
  Finds.draw();
});
Bus.on('restart', () => {
  Finds.motes.length = 0;
  for (const T of Finds.all.slice()) if (T.lain !== undefined) Finds.gone(T);
});
Bus.on('region', () => {
  for (const T of Finds.all.slice()) if (T.lain !== undefined) Finds.gone(T);
});
