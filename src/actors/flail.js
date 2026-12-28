// ───────────────────────── the flail: a foe on the end of the chain ─────────────────────────
// Haul a light foe in with the cast held and he does not tear the anchor out: he turns, and swings what is on it. It goes through everyone in
// its way, whatever stands in its way it is broken on, and when the button is let go it flies at whomever he is looking at.
// A creature can be swung if it is light enough to come to him on the chain and has weight to give up: a Walker's `fall`, or an onSling of its
// own. onSling(o) is called each frame with o {p: where its chest should be, v: [x, y, z] metres a second, out: away from the hand, held}, and
// with null once it is down. `flail: false` on a creature keeps it out of this.
const FLAIL = {
  turn: 0.66, // seconds for one round of a body of mass 1
  turns: 2,
  out: 2, // metres from the hero to its chest
  high: 0.98,
  stam: 15, // a round
  dmg: 18, // to whom it goes through
  poise: 46,
  self: 6, // to itself, each time
  throw: 13.5, // metres a second
  hit: 30, // thrown, to the one it lands on
  wall: 26, // to itself, against something that does not give
  fall: 8, // and only the ground
  brace: 9, // seconds before the same one can be swung again: it has learnt to dig its heels in
  stray: 1, // metres past the edge of the path it may come down
  sees: 0.45, // seconds before a jar is there that somebody who sees it coming can do something about it
};
const Flail = {
  list: [], // those in the air: {f, v, at, t, hit, saw, by, to}
  striking: false, // a blow is being dealt by a body on the chain, or thrown from it
  can(f) {
    if (!f || f.dead || f.gone || f.heft || f.flail === false || f.keeper || G.time < (f.braced || 0)) return false;
    return !!((f.fall && f.drop0) || f.onSling);
  },
  // it leaves the ground
  take(f) {
    this.list = this.list.filter(q => q.f !== f);
    f.struck = true;
    f.clip = null;
    f.astray = 2;
    if (G.token === f) G.token = null;
    if (f.voice && !f.dead) f.voice('hurt');
    if (f.fall && f.drop0) {
      f.set('down', 9);
      f.lie = rnd(0.5, 1.2);
      if (!f.fall.on) f.drop0(null, 0, { tone: 0.28, fade: 3 });
    } else f.set('slung', 9);
  },
  // hold its chest (a jar: its middle) at p, moving at v; out is away from the hand
  hold(f, p, v = [0, 0, 0], out = [0, 0, 1]) {
    const F = f.fall;
    f.st = 0; // nobody gets up from this
    f.push[0] = f.push[1] = f.v[0] = f.v[1] = 0;
    if (F && F.on) {
      F.pin = F.pin || { k: max(0, F.at[3]) * 3, p: null };
      F.pin.p = p.slice();
      f.landed0 = 1;
    } else if (f.onSling) f.onSling({ p, v, out, held: true });
  },
  // let it go at v. to: whom it is meant for. o.leans: how fast it turns after him, radians a second · o.done: it only falls
  loose(f, v, by, to, o) {
    const F = f.fall;
    f.braced = G.time + FLAIL.brace;
    if (F && F.on) {
      F.pin = null;
      F.hurl(v);
      f.landed0 = 0;
    }
    this.list.push({ f, v: v.slice(), t: 0, at: f.core(), hit: new Set([f, by]), saw: new Set(), by, to, leans: 3.2, ...o });
  },
  // the velocity that takes it from a to b, going over the ground at `sp`. The sea slows a body that has nothing to hold on to
  aim(f, a, b, sp) {
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      d = max(0.3, hypot(dx, dz)),
      k = f.fall && f.fall.on ? f.fall.drag : 0,
      T = k ? -Math.log(max(0.25, 1 - (k * d) / sp)) / k : d / sp,
      e = k ? (1 - exp(-k * T)) / k : T,
      up = k ? (b[1] - a[1] + (9.8 * T) / k) / e - 9.8 / k : (b[1] - a[1]) / T + 4.9 * T;
    return [(dx / d) * sp, clamp(up, -5, 5.5), (dz / d) * sp];
  },
  k: by => (by === G.player ? by.mods.dmg * by.row * by.low * (by.heat > 0 ? 1.25 : 1) : 1), // foes throw things too (src/foes/hurl.js)
  // the blow of one body on another
  strike(f, o, p, v, dmg, poise, move, by) {
    const k = this.k(by),
      his = by === G.player,
      dir = vnorm([v[0], 0.12 * vlen(v), v[2]]);
    const warded = f.ware && o.wards && o.wards(dir);
    if (warded) {
      // it breaks on what he holds in its way, and he feels a part of it. What was in it goes over him all the same
      Snd.play('hitMetal', { p, v: 1, r: rnd(0.8, 0.9) });
      FX.sparks(p, 12, vmul(dir, -1), [2.4, 1.6, 0.8], 5);
      f.burst({ p, dir });
      dmg *= 0.3;
      poise *= 0.5;
    }
    this.striking = true;
    // thrown into somebody light, both go down. Anyone heavier only feels the weight of it, and a jar knocks nobody over
    const over = move === 'thrown' && !warded && o.fall && o.drop0 && (o.mass || 1) < 1.6 && (!f.ware || f.mass > 0.9),
      res = o.hurt(dmg * k * (1.6 - 0.6 * G.easy), (over ? 0.35 : 1) * poise * (his ? by.mods.poise : 1), { p, dir, swing: dir, part: 'body', by, move, heavy: true });
    if (over && res === 'flesh' && !o.dead && o.state !== 'open' && o.state !== 'down') o.fell({ p, dir, lift: 0.6 }, 2.4);
    if (f.ware) f.worn({ p, dir, on: o, thrown: move === 'thrown' });
    else if (!f.dead) f.hurt(FLAIL.self * k, 0, { p: vlerp(f.core(), p, 0.5), dir: vmul(dir, -1), swing: vmul(dir, -1), by, move });
    this.striking = false;
    if (his) Answer.struck(by, dmg * k, res);
    Bus.emit('hit', { foe: o, dmg: dmg * k, heavy: true, part: 'body', p, move, by });
    if (his) Growth.fire('hit', { foe: o, dmg: dmg * k, heavy: true });
    Snd.play('fall', { p, v: 0.8, r: rnd(0.95, 1.15) });
    G.hitstop(0.06);
    G.shake(0.3);
    Input.buzz(35);
    return res;
  },
  // the blow of something that does not give. n: out of its face
  dash(f, p, n, speed, by) {
    const k = this.k(by) * sat(speed / 9),
      into = vmul(n, -1),
      at = vmad(p, into, 0.22),
      s = f.hides && f.hides[0] && f.hides[0].def.blood;
    if (f.ware) {
      f.burst({ p: vmad(p, into, f.r), dir: into, n });
      G.hitstop(0.04);
      Input.buzz(35);
      return Load.knock(vmad(p, into, 0.3), { v: vmul(into, speed * sqrt(f.mass)), by });
    }
    if (!f.dead) this.own(f, FLAIL.wall * k, 40, { p: at, dir: into, swing: into, by, move: 'thrown', heavy: true });
    // it leaves something of itself there
    if (s && s.run && Wounds.level !== 'none') {
      const w = vmad(p, into, 0.4);
      if (WallMarks.dirty !== undefined || WallMarks.n) WallMarks.add(w[0], w[1], w[2], n[0], n[2], 0.09, s);
      Spill.burst(at, vnorm([n[0], 0.45, n[2]]), { blood: s, amount: 1.5 * k, speed: 3.4, wide: 0.9 });
    }
    FX.splashOrDust([p[0], World.height(p[0], p[2]), p[2]], 0.8);
    Impact.chips(vmad(p, into, 0.35), 0.3, 1.6);
    Snd.play('fall', { p, v: 1.1, r: rnd(0.8, 0.9) });
    Snd.strikes(Snd.stands(p, 1.2), { p, v: 0.55, r: rnd(0.76, 0.86), layer: true });
    G.hitstop(0.07);
    G.shake(0.4);
    Input.buzz(45);
    Load.knock(vmad(p, into, 0.3), { v: vmul(into, speed), by });
  },
  // harm it comes to by itself
  own(f, dmg, poise, h) {
    this.striking = true;
    f.hurt(dmg, poise, { part: 'body', ...h });
    this.striking = false;
    Bus.emit('hit', { foe: f, dmg, heavy: !!h.heavy, part: 'body', p: h.p, move: h.move });
  },
  // everyone a body goes through as its chest moves from a to b. seen: those it has struck already
  sweep(f, a, b, out, seen, r, on) {
    const ways = f.paths ? f.paths(a, b) : [[a, vmad(a, out, 0.55), b, vmad(b, out, 0.55), r]];
    for (const o of G.foes) {
      if (seen.has(o) || o === f || o.dead || o.dormant || o.gone || o.far) continue;
      let h = null;
      for (const w of ways) h = h || G.sweep(w[0], w[1], w[2], w[3], o.caps(), w[4]);
      if (!h) continue;
      seen.add(o);
      if (on(o, h) === false) return;
    }
  },
  // is there something solid at (x, z) for a body at height y? Its face, or null. The edge of the path is not a thing: over that it can fly.
  // but: a thing that broke off there, and does not stand in its own way
  solid(x, y, z, r, but) {
    for (const s of World.blockers(x, z, r)) {
      if ((but && (s.thing === but || y > s[3])) || (s.lo !== undefined && y < 1e8 && (y > s.top || y < s.lo))) continue;
      const dx = x - s[0],
        dz = z - s[1],
        m = s[2] + r,
        q = dx * dx + dz * dz;
      if (q < m * m && q > 1e-6) return [dx / sqrt(q), 0, dz / sqrt(q)];
    }
    const [bx, bz] = G.bar(x, z, r),
      l = hypot(bx - x, bz - z);
    if (l > 0.02) return [(bx - x) / l, 0, (bz - z) / l];
    // walls, and rails, which give way
    if (World.dk.size) {
      const w = World.wallAt(x, y > 1e8 ? World.ref + 0.5 : y, z, r);
      if (w && (w.w.wall || !World.snap(w.w, w.n))) return [w.n[0], 0, w.n[1]];
    }
    if (World.height(x, z) > y + 0.15) {
      const e = 0.2,
        gx = World.height(x + e, z) - World.height(x - e, z),
        gz = World.height(x, z + e) - World.height(x, z - e),
        g = hypot(gx, gz);
      if (g > 0.4) return [-gx / g, 0, -gz / g]; // steeper than a man could walk up
    }
    return null;
  },
  // Whoever it is coming for, and sees it come, may be gone before it is there: the cunning, if they are doing nothing else, and nobody twice running
  seen(q, c, flat, sp) {
    for (const o of G.foes) {
      if (q.saw.has(o) || o.dead || o.dormant || o.gone || o.far || !o.evade) continue;
      const x = o.pos[0] - c[0],
        z = o.pos[2] - c[2],
        on = x * flat[0] + z * flat[2],
        off = x * flat[2] - z * flat[0];
      if (on < 0.4 || on > sp * FLAIL.sees || abs(off) > o.r + q.f.r + 0.4) continue;
      q.saw.add(o);
      if (o.state !== 'fight' || Soak.great(o) || o.heft || G.time < (o.sawT || 0) || abs(wrapA(yawOf(o.pos, c) - o.yaw)) > 1.1 || o.alight || o.bitten > 0) continue;
      // to the side it stands on already, if there is room
      const side = k => [flat[2] * k, 0, -flat[0] * k],
        room = k => {
          const d = side(k),
            X = o.pos[0] + d[0] * 1.3,
            Z = o.pos[2] + d[2] * 1.3,
            [a, b] = World.collide(X, Z, o.r);
          return hypot(a - X, b - Z) < 0.25;
        },
        k = off < 0 ? -1 : 1,
        way = room(k) ? k : room(-k) ? -k : 0;
      if (!way || !o.evade(side(way), on / sp)) continue;
      o.sawT = G.time + 8;
      if (q.to === o) q.to = null; // it does not turn after it
      Bus.emit('evaded', { foe: o, ware: q.f });
    }
  },
  // back from past the edge at its own pace, as if the swell brought it: where a body at (x, z) may be now
  home(f, x, z, r, dt) {
    if (f.astray === 2) return [x, z];
    const [cx, cz] = World.collide(x, z, r),
      l = hypot(cx - x, cz - z),
      m = 1.7 * dt;
    if (l <= m) {
      if (l < 0.01) f.astray = 0;
      return [cx, cz];
    }
    return [x + ((cx - x) / l) * m, z + ((cz - z) / l) * m];
  },
  tick(dt) {
    if (!this.list.length || !(dt > 0)) return;
    for (const q of this.list.slice())
      if (this.fly(q, dt)) {
        this.list = this.list.filter(o => o !== q);
        if (q.f.astray === 2) q.f.astray = 1;
      }
  },
  // one in the air. true when it is over
  fly(q, dt) {
    const f = q.f,
      F = f.fall,
      rag = !!(F && F.on);
    if (f.gone || (!rag && (f.dead || f.state !== 'slung'))) return true;
    q.t += dt;
    if (rag) {
      // where the whole of it is going, not one limb
      const u = F.drift();
      for (let i = 0; i < 3; i++) q.v[i] = u[i];
    } else q.v[1] -= 9.8 * dt;
    const c = rag ? f.core() : vmad(q.at, q.v, dt);
    World.ref = c[1] - 0.45; // the floors below it, not the one it was taken from
    q.top = max(q.top === undefined ? c[1] : q.top, c[1]);
    const
      sp = hypot(q.v[0], q.v[2]),
      flat = sp > 0.1 ? [q.v[0] / sp, 0, q.v[2] / sp] : [0, 0, 0],
      turn = (x, y, z) => {
        q.v = [x, y, z];
        if (rag) F.hurl(q.v, 0.3);
      };
    // it leans toward the one it was meant for, as the anchor does, and can be stepped out of
    const to = q.to && !q.to.dead && !q.to.gone && !q.hit.has(q.to) ? q.to.pos : null;
    if (to && sp > 5 && !q.done) {
      const e = wrapA(yawOf(c, to) - atan2(flat[0], flat[2]));
      if (abs(e) < 0.7 && dist2(c, to) > 0.7) {
        const a = clamp(e, -q.leans * dt, q.leans * dt),
          s = sin(a),
          k = cos(a);
        turn(q.v[0] * k + q.v[2] * s, q.v[1], q.v[2] * k - q.v[0] * s);
      }
    }
    if (f.ware && sp > 5 && !q.done && q.by === G.player) this.seen(q, c, flat, sp);
    // a foe has thrown it at him, and he is there, or has an answer to it (src/game/hurled.js)
    if (q.by !== G.player && sp > 3.5 && !q.done && Hurled.meets(q, c, flat)) return true;
    // something solid
    const tip = vmad(c, flat, 0.2),
      n = sp > 4 && !q.done ? this.solid(tip[0], c[1], tip[2], f.ware ? f.r * (q.by === G.player ? 1 : 0.7) : 0.22, f.T) : null;
    if (n && vdot(n, flat) < -0.35) {
      this.dash(f, c, n, sp, q.by);
      turn(n[0] * 1.5, 0.7, n[2] * 1.5);
      q.done = true;
    } else if (sp > 3.5 && !q.done)
      this.sweep(f, q.at, c, flat, q.hit, 0.34, (o, h) => {
        const M = min(2.2, f.mass || 1);
        this.strike(f, o, h.p, q.v, FLAIL.hit * (0.8 + 0.2 * M) * sat(sp / 9), 92 * (0.75 + 0.25 * M), 'thrown', q.by);
        turn(q.v[0] * 0.45, q.v[1] * 0.5 + 0.9, q.v[2] * 0.45);
        return false; // one at a time: it is slower now
      });
    if (f.gone) return true; // a jar flies no farther
    // out over the shallows, but not out of the world
    if (sp > 0.5 && c[1] < 2.5 + World.height(c[0], c[2]) && World.walk(c[0], c[2]) > FLAIL.stray && World.walk(c[0] + flat[0] * 0.2, c[2] + flat[2] * 0.2) > World.walk(c[0], c[2])) turn(q.v[0] * 0.1, q.v[1], q.v[2] * 0.1);
    const g = World.height(c[0], c[2]);
    if (!rag) {
      q.at = c;
      if ((c[1] > g + 0.42 || (q.v[1] > 0 && q.t < 0.35)) && q.t < (c[1] > g + 1.5 ? 5 : 1.6)) { // or it has only just been kicked off the ground
        f.onSling({ p: c, v: q.v, out: vmul(flat, -1), held: false });
        return false;
      }
      if (f.ware) return (f.burst({ p: [c[0], max(g, c[1] - 0.25), c[2]], dir: vnorm([q.v[0], q.v[1] * 0.4, q.v[2]]), n: [0, 1, 0] }), true);
      f.onSling(null);
      this.land(f, c, g, q);
      if (!f.dead) f.reel({ dir: flat, p: c }, 2.4);
      return true;
    }
    q.at = c;
    if (q.t > 0.1 && F.touch > 2 && c[1] < g + 0.7) {
      this.land(f, c, g, q);
      return true;
    }
    return q.t > (c[1] > g + 1.5 ? 5 : 1.8);
  },
  land(f, c, g, q) {
    const hard = sat((hypot(q.v[0], q.v[2]) + abs(q.v[1]) - 2) / 8),
      at = [c[0], g, c[2]];
    f.landed0 = 1;
    // from higher up than it was thrown: the fall does its own harm
    const deep = (q.top || c[1]) - c[1];
    f.fallTop = undefined;
    if (deep > FALL.step && f.alights) f.alights(deep, { by: q.by });
    if (hard > 0.15 && !f.dead) this.own(f, FLAIL.fall * this.k(q.by) * hard, 0, { p: [c[0], max(g, c[1] - 0.25), c[2]], dir: [0, 1, 0], swing: [0, 1, 0], by: q.by, move: 'thrown' });
    if (g < -0.01) FX.splash([c[0], 0, c[2]], 0.7 + 0.8 * hard, 14 + round(18 * hard));
    else FX.splashOrDust(at, 0.7 + 0.5 * hard);
    Snd.play('fall', { p: at, v: 0.6 + 0.5 * hard, r: rnd(0.9, 1.1) });
    G.shake(0.12 * hard);
  },
};
Bus.on('frame', t => Flail.tick(t.dt));
for (const ev of ['region', 'arrive', 'title']) Bus.on(ev, () => (Flail.list.length = 0));

// ───────────────────────── dread: what it is to see that done to another ─────────────────────────
// When one is cut apart, the living near it shrink back for a moment: the fearful most, the bold hardly at all, and nobody again soon.
const Dread = {
  R: 6.5,
  spread(from, k = 1) {
    for (const f of G.foes) {
      const m = f.mind;
      if (f === from || !m || !m.te || f.dead || f.dormant || f.gone || !f.roused || f.keeper || f === G.bossF) continue;
      const d = dist2(f.pos, from.pos);
      if (d > this.R || G.time < (f.dreadT || 0)) continue;
      const w = k * (m.te.fear * 1.3 - m.te.bold * 0.35 + 0.15) * (1 - 0.4 * (d / this.R));
      if (w < 0.12) continue;
      f.dreadT = G.time + 7;
      m.fright = min(1, m.fright + w);
      if (f.state !== 'fight') continue; // a blow begun is a blow finished
      m.cool = max(m.cool, 0.35 + 1.1 * w);
      if (m.plans.give) {
        m.plan = 'give';
        m.pt = 0;
        m.pd = 0.5 + 0.9 * w;
      }
      // the head goes back first
      const a = yawOf(from.pos, f.pos);
      f.shove({ dir: [sin(a), 0, cos(a)], p: G.headOf(f) }, 0.35 + 0.5 * w);
    }
  },
};
Bus.on('sever', e => Dread.spread(e.foe, e.foe.dead ? 0.8 : 1));
Bus.on('halve', e => Dread.spread(e.foe, 1.2));
