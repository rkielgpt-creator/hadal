// ───────────────────────── machines: things in the world that are worked with the hands he has, and one wire between them ─────────────────────────
// A machine that is worked (a source) puts a number from 0 to 1 on a wire; one that moves (a sink) follows what is on its wire. That is all they know of each other:
//   Signal.set(n, 'a', 0.6)   Signal.get(n, 'a')   Signal.on(n, 'a', v => …) → off     n: the node both stand in. A wire called '=a' is kept in its flags for good
//   Machine.add(id, { build(b, q), set(M), step(M, dt), v … })      build: what of it stands still, as in Made; set: its moving parts, prompts, hooks; step: every frame near by
//   c.machine('winch', x, z, { yaw, out: 'a', … })     in a room. Machine.put(n, { id, p, yaw, out, in, … }, key, out) for whoever makes places in play
// Sources    winch  haul: turned by hand or by the anchor on its ring, and it runs back (back: seconds, 0: it stays)
//            scale  weigh: down while enough lies on it (need: 1 is a grown man): he, a foe, a cask, or his anchor, which he can leave there
//            brazier light: lit by the raised lantern or a burning thing near it, for so many seconds (burn; 0: for good)
//            eye    cover: a flower that opens only in the dark, and shuts when light comes near
//            peal   ring: some bells of several sizes, struck in the order in which they play by themselves (tune: [0, 2, 1])
//            pull   pull the rope: as many pulls as there are notches on the board (code: 1 to 3), then a pause
//            stay   haul: a ring that comes away from its wall for good, once the anchor has torn at it
// Sinks      gate   a grating in a frame w wide: up as far as its wire says, with one lamp for each wire that leads to it
//            steps  slabs that come out of a wall, or a leaf of planks that comes down over a gap (bridge)
const Signal = {
  of: n => n.wires || (n.wires = { v: {}, on: [] }),
  get(n, w) {
    return w[0] === '=' ? (n.flags['w' + w] || 0) : this.of(n).v[w] || 0;
  },
  set(n, w, v, by) {
    if (!w) return;
    const was = this.get(n, w);
    v = clamp(v, 0, 1);
    if (abs(v - was) < 1e-4) return;
    if (w[0] === '=') n.flags['w' + w] = v;
    else this.of(n).v[w] = v;
    for (const q of this.of(n).on.slice()) if (q.w === w) q.f(v, was, by);
  },
  on(n, w, f) {
    const q = { w, f }, L = this.of(n).on;
    L.push(q);
    return () => listDrop(L, q);
  },
};
const MACHINE = { see: 46, near: 30 };
const Machine = Registry('machine');
class Worked {
  constructor(n, q, key) {
    Object.assign(this, { n, q, key, d: Machine.defs[q.id], p: q.p.slice(), yaw: q.yaw || 0, v: 0, t: 0, far: 99, out: [] });
    this.f = n.flags[key] = n.flags[key] || {};
    this.v = this.f.v || 0;
  }
  // what is on its own wire. keep: it stays there when he comes back another day
  say(v, keep) {
    this.v = v;
    if (keep) this.f.v = v;
    Signal.set(this.n, this.q.out, v, this);
  }
  make() {
    const d = this.d;
    // q.in_: somebody else has built what of it stands still into something larger (locks.js)
    this.T = new Made({ n: this.n, key: this.key, p: this.p, yaw: this.yaw, seed: gmix(this.n.seed, gname(this.key)) }, this.q.in_ || !d.build ? null : b => d.build(b, this.q, this));
    this.T.show();
    this.T.stand();
    this.ready = true;
    if (d.set) d.set(this, this.T);
    if (this.v) Signal.set(this.n, this.q.out, this.v, this);
  }
  offer(o) {
    const q = G.offer({ p: this.p, r: 1.7, ...o });
    this.out.push(() => q.remove());
    return q;
  }
  hook(o) {
    const h = Hooks.add({ r: 0.7, kind: 'pull', ...o });
    this.out.push(() => h.remove());
    return h;
  }
  free() {
    if (this.gone) return;
    this.gone = true;
    for (const f of this.out.splice(0)) f();
    if (this.T) this.T.free();
    listDrop(Machine.all, this);
  }
}
Object.assign(Machine, {
  all: [],
  put(n, q, key, out) {
    const M = new Worked(n, q, key);
    if (!M.d) return null;
    this.all.push(M);
    out.push(() => M.free());
    return M;
  },
  place(n, out) {
    (n.machines || []).forEach((q, i) => this.put(n, q, q.key || 'mach' + i, out));
  },
  tick(dt) {
    if (!this.all.length || G.mode === 'title' || G.mode === 'away') return;
    const p = G.player.pos;
    let made = false;
    for (const M of this.all.slice()) {
      M.far = dist2(M.p, p);
      if (M.far > MACHINE.see) continue;
      try {
        if (!M.ready) {
          if (made || (M.q.in_ && !M.q.in_.body)) continue; // one a picture
          made = true;
          M.make();
          continue;
        }
        M.t += dt;
        if (M.d.step) M.d.step(M, dt, M.T);
        M.T.draw();
      } catch (e) {
        if (window.STRICT) throw e;
        console.error('machine', M.q.id, e.stack || e);
        M.free();
      }
    }
  },
  light(push, c) {
    for (const M of this.all) if (M.ready && M.far < MACHINE.see && M.d.light) M.d.light(M, push, c);
  },
  // how heavily something bears on the ground within r of p: he, whoever fights here, what was thrown there, and his anchor
  weight(p, r, M) {
    let w = 0;
    const on = (q, y = 0.7) => dist2(q, p) < r && abs(q[1] - p[1]) < y, P = G.player;
    if (!P.dead && !P.aloft && on(P.pos)) w += 1;
    for (const f of G.foes) if (!f.gone && !f.airs && !f.within && on(f.pos, 0.9)) w += clamp(f.mass || 1, 0.4, 4);
    if (P.laid && on(P.laid.p, 1)) w += 1.2;
    if (typeof Ware !== 'undefined' && Flail.list) for (const f of Flail.list) if (f.ware && on(f.pos, 1)) w += 0.7;
    for (const l of Load.list || []) if (l.phase !== 'hang' && l.o && on(l.o, 2)) w += 4;
    if (typeof Break !== 'undefined' && Break.lying) w += Break.lying(p, r);
    return w;
  },
});
{
  const BLACK = { l: 0, s: 1, r: 1, c: '#070605' }, BRONZE = { l: 4, s: 3, r: 0.34, m: 0.92, c: '#94703a' }, GLOW = { l: 16, s: 1, r: 0.3, c: '#ffc978', e: 0.7 }, BUD = { l: 16, s: 1, r: 0.22, c: '#8fc8ff', e: 0.32, sss: 0.6 }, STEM = { l: 13, s: 1.4, r: 0.4, c: '#27403c' },
    CHAIN = { l: 3, s: 2, r: 0.5, m: 0.7, c: '#4c4440' }, X3 = [1, 0, 0], Y3 = [0, 1, 0], Z3 = [0, 0, 1],
    // round the raised lantern: does its light reach p?
    lights = (p, r) => { const q = G.player; return q.flareK > 0.35 && !q.dead && vdist(q.body.flame, p) < r * q.mods.flare; };

  // ═════════ sources ═════════
  Machine.add('winch', {
    build(b) {
      const c = b.works;
      for (const s of [-1, 1]) {
        for (const f of [-1, 1]) c.beam([s * 0.6, -0.15, f * 0.5], [s * 0.6, 1.0, f * 0.05], 0.06, 0.07, 'dark', 1.15, { far: true });
        c.beam([s * 0.6, 0.18, -0.46], [s * 0.6, 0.18, 0.46], 0.045, 0.05, 'dark', 1);
      }
      c.beam([-0.72, 0.1, -0.5], [0.72, 0.1, -0.5], 0.06, 0.06, 'wood', 0.9);
      b.solid(-0.35, 0, 0.34, 1.2, 'wood');
      b.solid(0.35, 0, 0.34, 1.2, 'wood');
    },
    set(M, T) {
      const drum = (M.drum = T.part((m, S, R) => {
        m.paint(S.wood, 1.05);
        m.tube([[-0.5, 0, 0], [0.5, 0, 0]], 0.15, 9);
        m.paint(S.rope, 1.1);
        for (let i = 0; i < 9; i++) m.tube([[-0.3 + i * 0.066, 0, 0], [-0.24 + i * 0.066, 0, 0]], 0.182, 9, { cap: false });
        m.paint(S.iron, 1.3);
        for (const s of [-1, 1]) {
          m.tube([[s * 0.44, 0, 0], [s * 0.5, 0, 0]], 0.27, 12);
          for (let i = 0; i < 4; i++) m.beam([s * 0.47, 0, 0], [s * 0.47, sin((i * PI) / 2 + s) * 0.46, cos((i * PI) / 2 + s) * 0.46], 0.022, 0.022);
        }
        m.tube([[-0.68, 0, 0], [0.68, 0, 0]], 0.045, 6);
      }, [0, 0.94, 0]));
      M.turn = M.v * 7;
      drum.q = qaxis(1, 0, 0, M.turn);
      M.wait = 0;
      const heave = k => {
        const v = min(1, M.v + k);
        M.wait = 1;
        M.to = v;
        Snd.play('winchTurn', { p: T.at(0, 0.9, 0) });
        G.shake(0.08);
        if (v >= 1) M.held = 0, Snd.play('winchStop', { p: T.at(0, 0.9, 0), v: 0.8 });
      };
      this.busy = null;
      M.offer({ p: T.at(0, 0, 0.95), r: 1.35, over: 1, calm: () => true, text: () => ((M.to || M.v) >= 1 ? null : 'Turn the winch'), run: () => {
        const p = G.player;
        p.yaw = M.yaw + PI;
        p.start('heave', 14);
        G.after(0.42, () => !M.gone && p.state === 'heave' && heave(0.34));
      } });
      M.hook({ p: T.at(0, 1.1, 0.2), on: () => heave(0.5) });
    },
    step(M, dt) {
      const back = M.q.back === undefined ? 9 : M.q.back;
      let v = M.v;
      if (M.to !== undefined) {
        v = min(M.to, v + dt * 1.1);
        if (v >= M.to) M.to = undefined;
      } else if ((M.wait -= dt) < 0 && v > 0 && back && !Signal.get(M.n, M.q.done || '-')) {
        v = max(0, v - dt / back);
        Snd.run(M, 'chainRun', M.p, 0.3, 0.6);
      }
      if (v === M.v) return;
      M.turn = v * 7;
      M.drum.q = qaxis(1, 0, 0, M.turn);
      M.say(v, !back);
    },
  });

  Machine.add('scale', {
    build(b) {
      const c = b.works;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        c.box([sin(a) * 1.2, 0.04, cos(a) * 1.2], [0.38, 0.1, 0.13], a, i % 3 ? 'stone' : 'pale', b.R0.rnd(0.85, 1.1), { jit: 0.03, far: !(i & 1) });
      }
      // the column with its hand that shows how much is wanted
      c.beam([0, -0.1, -1.42], [0, 1.72, -1.42], 0.075, 0.075, 'dark', 1.1, { far: true });
      c.box([0, 1.38, -1.36], [0.3, 0.3, 0.03], 0, 'pale', 1.1, { far: true });
      c.box([0.19, 1.47, -1.32], [0.075, 0.02, 0.012], 0.0, GLOW, 1);
      b.solid(0, -1.42, 0.16, 1.7, 'wood');
    },
    set(M, T) {
      M.pan = T.part((m, S, R) => {
        m.paint(BRONZE, 0.7);
        m.tube([[0, -0.05, 0], [0, 0, 0], [0, 0.03, 0]], [0.96, 1.02, 0.98], 18);
        m.paint(BRONZE, 1.15);
        m.tube([[0, 0.028, 0], [0, 0.045, 0]], [0.62, 0.6], 18);
        m.paint(S.iron, 1.2);
        for (let i = 0; i < 6; i++) m.box([sin(i * 1.047) * 0.82, 0.035, cos(i * 1.047) * 0.82], X3, Z3, Y3, [0.045, 0.045, 0.014]);
      }, [0, 0.12, 0]);
      M.hand = T.part((m, S) => (m.paint(S.iron, 1.6), m.beam([0, -0.05, 0], [0, 0.25, 0], 0.02, 0.012, { taper: 0.3 })), [0, 1.38, -1.31]);
      M.offer({ p: M.p, r: 1.5, calm: () => true, text: () => (G.player.laid || G.player.cast.on ? null : 'Leave your anchor on it'), run: () => {
        const p = G.player, at = [M.p[0], M.p[1] + 0.13, M.p[2]];
        p.yaw = yawOf(p.pos, M.p);
        p.layDown(at, qmul(qaxis(0, 1, 0, p.yaw + 0.5), qaxis(1, 0, 0, 0.06)));
      } });
      M.w = 0;
    },
    step(M, dt) {
      if ((M.look = (M.look || 0) - dt) < 0) (M.look = 0.12), (M.w = Machine.weight(M.p, 1.02, M));
      const need = M.q.need || 1, want = sat(M.w / need), v = damp(M.u || 0, want, 6, dt), down = v > 0.97 ? 1 : v < 0.9 ? 0 : M.v;
      M.u = v;
      M.pan.p[1] = 0.12 - 0.09 * v;
      M.hand.q = qaxis(0, 0, 1, 0.9 - 1.75 * v);
      if (down !== M.v) {
        Snd.play(down ? 'scaleDown' : 'scaleUp', { p: M.p });
        G.shake(0.1);
        M.say(down);
      }
      if (G.player.laid && dist2(G.player.laid.p, M.p) < 1) G.player.laid.p[1] = M.p[1] + 0.2 - 0.09 * v;
    },
  });

  Machine.add('brazier', {
    build(b) {
      const c = b.works;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.4;
        c.beam([sin(a) * 0.4, -0.1, cos(a) * 0.4], [sin(a) * 0.17, 1.0, cos(a) * 0.17], 0.03, 0.03, 'iron', 1.2, { far: true });
      }
      c.tube([[0, 0.92, 0], [0, 0.98, 0], [0, 1.12, 0], [0, 1.24, 0]], [0.1, 0.24, 0.35, 0.4], 12, 'iron', 1.1, { far: true });
      c.box([0, 1.2, 0], [0.24, 0.01, 0.24], 0.4, BLACK, 1);
      for (let i = 0; i < 5; i++) c.beam([sin(i * 1.9) * 0.2, 1.2, cos(i * 1.9) * 0.2], [sin(i * 1.9 + 2.6) * 0.2, 1.3, cos(i * 1.9 + 2.6) * 0.2], 0.035, 0.035, 'dark', 0.7);
      b.solid(0, 0, 0.36, 1.3, 'iron');
    },
    set(M, T) {
      M.top = T.at(0, 1.34, 0);
      M.lamp = G.addLamp({ p: vadd(M.top, [0, 0.3, 0]), c: [0, 0, 0], r: 8, v: 1 });
      M.fl = { p: M.top, s: 0.42, bowl: 1, on: 0 };
      FX.flames.push(M.fl);
      M.out.push(() => (M.lamp.remove(), (FX.flames = FX.flames.filter(f => f !== M.fl))));
      M.offer({ r: 1.5, calm: () => true, text: () => (M.v || Dark.on ? null : 'Light it'), run: () => (G.player.start('kindle', 9), G.after(0.95, () => !M.gone && this.catch(M))) });
    },
    catch(M) {
      if (M.v) return void (M.left = M.q.burn || 1e9);
      M.left = M.q.burn || 1e9;
      M.say(1, !M.q.burn);
      Snd.play('kindle', { p: M.top, v: 0.8, r: 1.15 });
      FX.flash(M.top, 1.6, [2.4, 1.3, 0.45], 0.5);
      FX.embers(M.top, 24, 1.8);
    },
    out(M) {
      M.say(0, true);
      Snd.play('snuff', { p: M.top, v: 1 });
    },
    step(M, dt) {
      if (lights(M.top, 4.6)) this.catch(M);
      if (M.v && M.left === undefined) M.left = M.q.burn || 1e9;
      // it burns lower towards the end, and that can be seen from afar
      const last = M.v && M.q.burn ? sat(M.left / min(M.q.burn, 5)) : 1, k = (M.k = damp(M.k || 0, M.v ? 0.35 + 0.65 * last : 0, 4, dt));
      if (M.v && !Signal.get(M.n, M.q.done || '-') && (M.left -= dt) < 0) this.out(M);
      M.fl.on = k;
      M.lamp.c = [3.4 * k, 1.8 * k, 0.65 * k];
      if (k > 0.1 && random() < dt * 6 * k) FX.embers(M.top, 1, 0.9);
    },
  });

  Machine.add('eye', {
    build(b) {
      const c = b.works;
      c.tube([[0, -0.1, 0], [0.03, 0.25, 0.02], [-0.02, 0.6, 0], [0, 0.92, 0]], [0.09, 0.06, 0.05, 0.08], 6, STEM, 1.2, { far: true });
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; c.beam([0, 0.02, 0], [sin(a) * 0.7, 0.16, cos(a) * 0.7], 0.13, 0.012, STEM, 0.9 + 0.1 * (i % 3), { taper: 0.15 }); }
      b.solid(0, 0, 0.18, 1.4, 'leather');
    },
    set(M, T) {
      // petals of two rows, folded up into a bud or laid out flat: stretched, not bent
      const row = (n, r, l, k) => T.part((m, S) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + k, s = sin(a), c = cos(a), w = (r * PI) / n;
          m.paint(BUD, 0.85 + 0.25 * k);
          const at = (u, v) => { const R = r * sin(u * 1.35) ** 0.8, x = w * v * sin(PI * min(1, u * 0.92 + 0.08)) ** 0.7; return [s * R + c * x, l * u, c * R - s * x]; };
          for (let j = 0; j < 4; j++) m.leaf(at((j + 1) / 4, -1), at((j + 1) / 4, 1), at(j / 4, 1), at(j / 4, -1), [1, 0.8]);
        }
      }, [0, 0.92, 0], { two: true });
      M.a = row(7, 0.42, 0.62, 0);
      M.b = row(6, 0.3, 0.55, 0.45);
      M.core = T.at(0, 1.1, 0);
      M.lamp = G.addLamp({ p: M.core, c: [0, 0, 0], r: 6, v: 1 });
      M.out.push(() => M.lamp.remove());
      M.o = M.v;
    },
    step(M, dt) {
      const P = G.player, near = !P.dead && !Dark.on && P.lampK > 0.1 && vdist(P.body.flame, M.core) < 7.5, lit = near || G.beacons.some(b => b.on && dist2(b.p, M.p) < 7) || Machine.all.some(m => m.fl && m.fl.on > 0.2 && dist2(m.p, M.p) < 6.5),
        dark = !lit && M.far < 26 && (Dark.on || M.o > 0);
      M.o = clamp(M.o + (dark ? dt / 1.6 : -dt / 0.5), 0, 1);
      const e = M.o * M.o * (3 - 2 * M.o);
      for (const [q, k] of [[M.a, 1], [M.b, 0.8]]) (q.wide = lerp(0.42, 1.65 * k + 0.2, e)), (q.high = lerp(1.25, 0.42, e)), (q.act.emc = [1 + 3 * e, 1 + 3.2 * e, 1 + 3.6 * e]);
      M.lamp.c = [0.5 * e, 1.1 * e, 2.2 * e];
      const v = M.o > 0.98 ? 1 : M.o < 0.3 ? 0 : M.v;
      if (v !== M.v) Snd.play(v ? 'eyeOpens' : 'eyeShuts', { p: M.core }), M.say(v);
    },
    light(M, push, c) {
      const e = M.o || 0, t = R.t, s = 0.75 + 0.25 * sin(t * 1.7);
      push(M.core, 0.5 + 1.1 * e, 0.05 + 0.16 * e * s, 0.09 + 0.3 * e * s, 0.16 + 0.55 * e * s, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
    },
  });

  // bells in a row from great to small. Struck out of turn they fall silent and he begins again
  Machine.add('peal', {
    n: q => max(...q.tune) + 1,
    at: (i, n) => (i - (n - 1) / 2) * 0.86,
    build(b, q) {
      const c = b.works, n = this.n(q), w = this.at(n - 1, n) + 0.62;
      for (const s of [-1, 1]) {
        c.beam([s * w, -0.15, 0.36], [s * (w - 0.1), 2.16, 0], 0.06, 0.06, 'dark', 1.1, { far: true });
        c.beam([s * w, -0.15, -0.36], [s * (w - 0.1), 2.16, 0], 0.06, 0.06, 'dark', 1.05);
        b.solid(s * w, 0, 0.17, 2.1, 'wood');
      }
      c.beam([-w - 0.12, 2.2, 0], [w + 0.12, 2.2, 0], 0.075, 0.08, 'wood', 1, { far: true });
    },
    set(M, T) {
      const n = this.n(M.q), D = Machine.get('peal');
      M.bells = Array.from({ length: n }, (_, i) => {
        const s = lerp(1, 0.62, n > 1 ? i / (n - 1) : 0), x = this.at(i, n), q = T.part(m => {
          m.paint(BRONZE, 1);
          m.tube([[0, 0, 0], [0, -0.14, 0], [0, -0.17, 0], [0, -0.25, 0], [0, -0.45, 0], [0, -0.62, 0], [0, -0.7, 0], [0, -0.73, 0]], [0.02, 0.02, 0.11, 0.155, 0.17, 0.215, 0.27, 0.26].map(r => r), 14);
          m.paint(BLACK, 1);
          m.tube([[0, -0.3, 0], [0, -0.78, 0]], [0.015, 0.04], 6);
        }, [x, 2.13, 0], { s });
        const S = T.bump(x, 0, 0.25 * s, 2.13, true, 'bronze');
        S.lo = M.p[1] + 2.13 - 0.95 * s; // one can walk under none of them, but the blade has to reach the bell itself
        S.hit = h => D.struck(M, i, h);
        M.out.push(() => T.unbump(S));
        return { q, s, x, sw: 0, sv: 0, glow: 0, p: T.at(x, 1.65, 0) };
      });
      M.did = 0;
      M.next = 2.5;
      M.i = -1;
    },
    ring(M, i, v = 1) {
      const b = M.bells[i];
      b.sv += 5 * v;
      b.glow = v;
      Snd.play('peal', { p: b.p, v: 0.35 + 0.65 * v, r: [1, 1.189, 1.335, 1.587, 1.782][i] });
    },
    struck(M, i) {
      if (G.time - (M.last || -9) < 0.28) return;
      M.last = G.time;
      this.ring(M, i);
      FX.wave(M.bells[i].p[0], M.bells[i].p[2], 0.3, 4);
      M.i = -1;
      M.next = 7;
      if (M.v) return;
      const t = M.q.tune;
      if (t[M.did] !== i) {
        M.did = t[0] === i ? 1 : 0;
        if (!M.did || t.length < 2) M.wrong = 1;
        M.next = 1.8; // it says it once more
        return;
      }
      if (++M.did < t.length) return;
      G.after(0.45, () => {
        if (M.gone) return;
        M.say(1, true);
        t.forEach((_, k) => G.after(k * 0.09, () => !M.gone && this.ring(M, k % M.bells.length, 0.7)));
      });
    },
    step(M, dt) {
      const t = M.q.tune;
      M.bells.forEach(b => {
        b.sv += -b.sw * 60 * dt - b.sv * 1.6 * dt;
        b.sw += b.sv * dt;
        b.q.q = qaxis(1, 0, 0, b.sw * 0.3);
        b.glow = damp(b.glow, 0, 2.2, dt);
        b.q.act.emc = [1 + 9 * b.glow, 1 + 6 * b.glow, 1 + 2 * b.glow];
        b.q.act.glow = b.glow * 0.5;
      });
      // it plays by itself what it wants to hear
      if (M.v || M.far > 11 || G.combat) return;
      if ((M.next -= dt) > 0) return;
      if (M.i < 0) M.did = 0;
      if (++M.i < t.length) this.ring(M, t[M.i], 0.42), (M.next = 0.62);
      else (M.i = -1), (M.next = 6.5);
    },
    light(M, push) {
      for (const b of M.bells) if (b.glow > 0.03) push(b.p, 0.9 * b.s, 0.55 * b.glow, 0.36 * b.glow, 0.1 * b.glow, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
    },
  });

  // a rope from a high arm, and a board with notches beside it
  Machine.add('pull', {
    build(b, q) {
      const c = b.works;
      c.beam([0, -0.2, -0.3], [0, 2.95, -0.3], 0.085, 0.085, 'dark', 1.1, { far: true });
      c.beam([0, 2.8, -0.42], [0, 2.86, 0.4], 0.055, 0.06, 'dark', 1.1);
      c.beam([0, 2.2, -0.28], [0, 2.78, 0.14], 0.035, 0.04, 'dark', 1);
      c.box([0, 1.5, -0.2], [0.26, 0.17, 0.02], 0, 'worn', 1.15, { far: true });
      for (let i = 0; i < q.code; i++) c.box([(i - (q.code - 1) / 2) * 0.13, 1.5, -0.178], [0.018, 0.115, 0.004], 0.0, GLOW, 1.1);
      b.solid(0, -0.3, 0.16, 2.9, 'wood');
    },
    set(M, T) {
      M.rope = T.part((m, S) => {
        m.paint(S.rope, 1.2);
        m.tube([[0, 0, 0], [0, -0.7, 0.01], [0, -1.3, 0]], 0.019, 5);
        m.paint(S.wood, 1.2);
        m.tube([[-0.13, -1.34, 0], [0.13, -1.34, 0]], 0.028, 6);
        m.paint(BRONZE, 1);
        m.tube([[0, -0.04, 0], [0, -0.1, 0], [0, -0.22, 0], [0, -0.24, 0]], [0.03, 0.07, 0.11, 0.1], 9);
      }, [0, 2.84, 0.3]);
      M.y = 0;
      M.n_ = 0;
      const pull = () => {
        M.n_++;
        M.idle = 0;
        M.vy = -2.6;
        Snd.play('ropePull', { p: T.at(0, 2.4, 0.3) });
      };
      M.offer({ p: T.at(0, 0, 0.42), r: 1.3, calm: () => true, text: () => (M.v ? null : M.n_ ? 'Pull again' : 'Pull the rope'), run: () => {
        const p = G.player;
        p.yaw = M.yaw + PI;
        p.start('pullR', 18);
        G.after(0.2, () => !M.gone && pull());
      } });
      M.hook({ p: T.at(0, 1.5, 0.3), r: 0.5, on: pull });
    },
    step(M, dt) {
      M.vy = (M.vy || 0) - (M.y * 90 + (M.vy || 0) * 9) * dt;
      M.y += M.vy * dt;
      M.rope.p[1] = 2.84 + M.y;
      if (!M.n_ || M.v) return;
      M.idle += dt;
      if (M.idle < 1.5) return;
      const right = M.n_ === M.q.code;
      M.n_ = 0;
      if (right) M.say(1, true), Snd.play('peal', { p: M.p, v: 0.7, r: 1.335 });
      else Snd.play('ropeSlack', { p: M.p, v: 0.8 });
    },
  });

  // ═════════ sinks ═════════
  Machine.add('gate', {
    build(b, q) {
      const c = b.works, w = q.w || 1.1, h = q.h || 2.5;
      if (q.frame === false) return;
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) c.box([s * (w + 0.24), (h / 4) * (i + 0.5), 0], [0.24 + (i & 1 ? 0.02 : 0), h / 8 - 0.01, 0.3], 0, i & 1 ? 'stone' : 'pale', b.R0.rnd(0.9, 1.1), { jit: 0.02, far: true });
        b.solid(s * (w + 0.24), 0, 0.3, h + 0.6, 'stone');
      }
      c.box([0, h + 0.24, 0], [w + 0.62, 0.25, 0.34], 0, 'pale', 1.05, { jit: 0.03, far: true });
    },
    set(M, T) {
      const w = M.q.w || 1.1, h = M.q.h || 2.5, n = max(3, round(w * 3.4)), W = (M.wires = [].concat(M.q.in));
      M.leaf = T.part((m, S) => {
        m.paint(S.iron, 1.25);
        for (let i = 0; i <= n; i++) { const x = lerp(-w + 0.06, w - 0.06, i / n); m.beam([x, 0.12, 0], [x, h, 0], 0.028, 0.028); m.beam([x, 0.12, 0], [x, -0.03, 0], 0.03, 0.03, { taper: 0.1 }); }
        for (const y of [0.3, h * 0.42, h * 0.72, h - 0.12]) m.beam([-w, y, 0.012], [w, y, 0.012], 0.022, 0.04);
      }, [0, 0, 0]);
      M.bars = [];
      M.k = this.want(M);
      M.leaf.p[1] = M.k * (h - 0.25);
      this.block(M, M.k < 0.72);
      M.lamps = W.map((_, i) => T.at((i - (W.length - 1) / 2) * 0.42, h + 0.27, 0.38));
      M.lit = W.map(x => (Signal.get(M.n, x) > 0.97 ? 1 : 0));
      M.wide = w;
    },
    // all of its wires together. Once done, it stays up
    want: M => (M.q.done && Signal.get(M.n, M.q.done) ? 1 : M.wires.reduce((v, w) => min(v, Signal.get(M.n, w)), 1)),
    block(M, on) {
      if (on === M.bars.length > 0) return;
      const T = M.T, w = M.q.w || 1.1;
      for (const S of M.bars.splice(0)) T.unbump(S);
      if (on) for (let x = -w + 0.2; x <= w - 0.15; x += 0.42) M.bars.push(T.bump(x, 0, 0.24, M.q.h || 2.5, true, 'iron'));
      if (typeof Chase !== 'undefined') Chase.forget();
    },
    step(M, dt) {
      const h = M.q.h || 2.5, v = this.want(M), was = M.k, y0 = M.leaf.p[1];
      M.k = v > M.k ? min(v, M.k + dt * 0.75) : max(v, M.k - dt * (M.q.fall || 1.4));
      M.leaf.p[1] = M.k * (h - 0.25);
      if (M.k !== was) {
        Snd.run(M, 'gateRun', vadd(M.p, [0, 1.6, 0]), 0.5, M.k > was ? 1 : 1.25);
        if (M.k <= 0) Snd.play('gateDown', { p: M.p }), G.shake(0.2 * smooth(14, 4, M.far)), FX.dust(M.p, 8, 0.8);
        if (M.k >= 1) Snd.play('gateUp', { p: M.p, v: 0.8 });
      }
      this.block(M, M.k < 0.72);
      M.wires.forEach((w, i) => {
        const on = Signal.get(M.n, w) > 0.97 || (M.q.done && Signal.get(M.n, M.q.done)) ? 1 : 0;
        if (on > 0.5 && M.was && !M.was[i]) Snd.play('lampOn', { p: M.lamps[i], v: 0.8, r: 1 + 0.12 * i }), FX.flash(M.lamps[i], 0.5, [1.8, 1.1, 0.4], 0.4);
        (M.was = M.was || [])[i] = on;
        M.lit[i] = damp(M.lit[i], on, 7, dt);
      });
    },
    // over the lintel one light for every wire: which of them still want something can be seen from afar
    light(M, push) {
      const s = max(0.05, M.far * 0.006);
      M.lamps.forEach((p, i) => {
        const k = M.lit[i], f = 1 - k;
        push(p, s, 0.25 * f + 2.4 * k, 0.32 * f + 1.35 * k, 0.42 * f + 0.42 * k, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
        push(p, s * 5, 0.012 * f + 0.2 * k, 0.018 * f + 0.11 * k, 0.026 * f + 0.03 * k, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
      });
    },
  });

  // ═════════ the wire itself: a line on poles from one to the other, and light that runs along it as long as something is on it ═════════
  // q: { a: from, b: to (points in the world, or keys of machines), w }
  Machine.add('wire', {
    build(b, q, M) {
      const c = b.works, A = q.a, B = q.b, l = hypot(B[0] - A[0], B[2] - A[2]), n = max(1, Math.ceil(l / 5.5)), W = { world: true }, P = [A];
      for (let i = 1; i < n; i++) {
        const x = lerp(A[0], B[0], i / n) + b.R0.rnd(-0.3, 0.3), z = lerp(A[2], B[2], i / n) + b.R0.rnd(-0.3, 0.3), g = World.height(x, z, max(A[1], B[1]) + 1), y = g + b.R0.rnd(2.45, 2.7);
        c.beam([x, g - 0.3, z], [x + b.R0.rnd(-0.1, 0.1), y + 0.1, z + b.R0.rnd(-0.1, 0.1)], 0.045, 0.045, 'dark', 1.1, W);
        P.push([x, y, z]);
      }
      P.push(B);
      const line = [];
      for (let i = 1; i < P.length; i++) for (let k = i === 1 ? 0 : 1; k <= 5; k++) {
        const t = k / 5, p = vlerp(P[i - 1], P[i], t);
        p[1] -= 4 * t * (1 - t) * 0.045 * vdist(P[i - 1], P[i]);
        line.push(p);
      }
      c.tube(line, 0.017, 4, CHAIN, 1.2, { ...W, cap: false });
      M.line = line;
      M.len = line.reduce((s, p, i) => s + (i ? vdist(p, line[i - 1]) : 0), 0);
    },
    along(M, s) {
      const L = M.line;
      for (let i = 1; i < L.length; i++) {
        const l = vdist(L[i], L[i - 1]);
        if (s <= l) return vlerp(L[i - 1], L[i], s / l);
        s -= l;
      }
      return L[L.length - 1];
    },
    light(M, push) {
      const v = Signal.get(M.n, M.q.w), on = v > 0.97, t = R.t, s = max(0.035, M.far * 0.0042);
      // a slow pale one shows where it leads; when it carries something, gold ones run
      const k = on ? 1 : 0.35 + 0.5 * v, gap = on ? 2.2 : 7, c = on || v > 0.02 ? [2.2, 1.25, 0.4] : [0.55, 0.75, 1.05];
      for (let q = (t * (on ? 5 : 1.6)) % gap; q < M.len; q += gap) {
        const p = this.along(M, q);
        push(p, s, c[0] * k, c[1] * k, c[2] * k, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
        push(p, s * 5, c[0] * 0.08 * k, c[1] * 0.08 * k, c[2] * 0.08 * k, 0, 0, 0, 0, 0, 0, 0, 1, 0.5);
      }
    },
  });
}
FX.stand.push((push, c) => Machine.all.length && Machine.light(push, c));
Bus.on('frame', t => Machine.tick(t.dt));
