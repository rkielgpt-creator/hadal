// ───────────────────────── what goes over somebody: lamp oil, water, and fire ─────────────────────────
// Oil that bursts over a foe stays on it for a while, runs down it and drips. Fire of any kind sets it alight: his lantern, his anchor when it glows, coals,
// ground that burns, a candle it brushes against, another who burns, the lamp a Hollow carries. Then its body burns for a few seconds and chars. The bold go
// for him as they burn. Sooner or later all of them forget him: they run, and if there is water near they run into it, and that puts it out. A Hollow drops
// and rolls. Whoever else is wet with oil and is run into burns next. Water washes the oil off, and puts out what burns.
//   Soak.oil(f, k, p)     k of it (0 to 1) goes over f at p · Soak.water(f, k, p) · Soak.light(f, by) · Soak.out(f)
//   Soak.flame(p, r, by)  there is fire at p: whoever within r has oil on it, burns
//   f.soak { oil, water, fire, … }     what is on it. f.alight while it burns, which decides how it dies (src/foes/passing.js)
//   f.onSoak(what, k)     a creature may have something to say to it: what is 'oil', 'water' or 'fire'
// The great ones burn too, but shorter and less, and keep their heads. How it looks is in src/core/soak_glsl.js.
const SOAK = {
  oil: 26, // seconds it stays on, if there is enough of it
  water: 7,
  fire: [3, 5.5], // seconds it burns: these at the least, and so many more for all the oil there can be
  hurts: 8.5, // life a second
  every: 0.45, // seconds
  great: 0.45, // of the harm for the great ones, and 0.6 of the time
  runs: 1.25, // times as fast as it can go, when it thinks of nothing else
  sees: 9, // metres to water that it runs for
  near: 0.45, // metres from one body to the next that fire goes
  look: { oil: [0.34, 0.24, 0.1, 0.09], water: [0.62, 0.66, 0.68, 0.12] }, // what it does to the colour under it, and how rough it is
};
const Soak = {
  list: [], // those with something on them
  bits: [], // what has come off them, and burns on
  turn: 0,
  can: f => !!f && !f.gone && !f.dormant && !f.ware && !f.within && !!f.caps,
  of(f) {
    if (!f.soak) {
      f.soak = { is: 'oil', oil: 0, water: 0, t: 0, run: 0, seen: 0, fire: 0, hot: 0, burnt: 0, met: [], tick: 0, cry: 0, lick: 0, drip: 0, char: 0, trail: 0 };
      this.list.push(f);
      Wounds.ready(f);
    }
    return f.soak;
  },
  // something goes over it at p
  pour(f, k, p, is) {
    const s = this.of(f);
    if (s.is !== is || s[is] < 0.05) s.run = 0;
    s.is = is;
    s[is] = min(1, s[is] + k);
    s.t = SOAK[is] * (0.4 + 0.6 * s[is]);
    s.met.push({ p: (p || f.core()).slice(), at: new Map() }); // for the eye: the newest three places where it was met
    if (s.met.length > 3) s.met.shift();
    if (f.onSoak) f.onSoak(is, k);
    return s;
  },
  oil(f, k, p) {
    if (!this.can(f) || f.dead) return;
    const s = this.pour(f, k, p, 'oil');
    s.water = 0;
    if (f.hero) s.t = HURLED.oil;
    if (s.fire > 0) s.fire = min(SOAK.fire[0] + SOAK.fire[1], s.fire + (f.fires || SOAK.fire)[1] * k); // more for the fire
    Bus.emit('oiled', { foe: f, k });
  },
  water(f, k, p) {
    if (!this.can(f)) return;
    const burnt = f.soak && f.soak.fire > 0;
    if (burnt) this.out(f);
    if (f.dead) return;
    const s = this.pour(f, k, p, 'water');
    s.oil = max(0, s.oil - k * 1.4);
    G.did.doused = 1;
  },
  // it catches. by: whose doing it is
  light(f, by) {
    const s = f.soak;
    if (!s || s.fire > 0 || !(s.oil > 0.05) || f.dead || f.gone || f.dormant) return false;
    const c = f.core(),
      great = this.great(f);
    const [least, more] = f.fires || SOAK.fire;
    s.fire = (least + more * s.oil) * (great ? 0.6 : 1);
    s.by = by || G.player;
    s.age = 0;
    s.tick = 0.15;
    s.cry = 0;
    s.way = undefined;
    s.nerve = great || f.heft || !f.mind || !f.mind.te ? 99 : clamp((f.mind.te.bold - f.mind.te.fear) * 5 + 0.4, 0, 3.5);
    f.alight = true;
    Snd.play('oilCatch', { p: c, v: 1, r: rnd(0.85, 0.95) });
    FX.flash(c, 1.6 + f.r, [2.2, 0.85, 0.2], 0.25);
    // (the camera is close behind him: not so much that nothing is seen of him)
    for (let i = 0; i < (f.hero ? 8 : 16) * FX.q; i++) this.tongue(this.spot(f), f.v, f.r, f.hero ? 1.1 : 1.5);
    FX.embers(c, 26, 1.8, [2.4, 0.9, 0.2]);
    if (f.onSoak) f.onSoak('fire', s.oil);
    if (f.mind && !great) {
      if (!f.roused) f.rouse(true);
      // whatever it was about to do, unless it is doing it already
      const m = f.clip,
        sure = f.state === 'attack' && m && m.hit && f.ct > m.hit[0][0] - 0.22;
      if (!sure && !f.heft && ['calm', 'wary', 'notice', 'fight', 'attack'].includes(f.state)) f.reel({ dir: dirY(f.yaw + PI + rnd(-0.6, 0.6)), p: c }, 1);
    }
    Bus.emit('alight', { foe: f, by: s.by });
    return true;
  },
  great: f => !!f.keeper || f === G.bossF,
  // it goes out: water, or it has rolled on the ground
  out(f) {
    const s = f.soak;
    if (!s || !(s.fire > 0)) return;
    s.fire = s.oil = s.hot = 0;
    f.alight = false;
    Snd.play('sizzle', { p: f.core(), v: 1, r: 0.8 });
    for (let i = 0; i < 9 * FX.q; i++) this.steam(this.spot(f)[0], 1);
  },
  steam(p, k) {
    FX.add({ p, v: [fxr(-0.3, 0.3), fxr(0.7, 1.7), fxr(-0.3, 0.3)], t: 1, s: 0.16 * k, s1: fxr(0.6, 1.1) * k, c: [0.42, 0.44, 0.45], a: 0.34, l: fxr(0.9, 1.7), d: 1.1, w: fxr(-0.6, 0.6) });
  },
  flame(p, r, by) {
    let n = 0;
    for (const f of this.list.slice()) if (f.soak.oil > 0.05 && !(f.soak.fire > 0) && this.gap(f, p) < r && this.light(f, by)) n++;
    return n;
  },
  // how far p is from its skin
  gap(f, p) {
    let d = 1e9;
    for (const [a, b, r] of f.caps()) {
      const e = vsub(b, a),
        u = sat(vdot(vsub(p, a), e) / (vdot(e, e) || 1));
      d = min(d, vdist(p, vmad(a, e, u)) - r);
    }
    return d;
  },
  // some place on its skin, and the way out of it there. high: rather one higher up. All this is only for the eye, so it is thrown with the dice of effects:
  // there is less of it on a slower phone, and no fight may go another way for that
  spot(f, high) {
    const H = f.hides;
    if (H && H.length) {
      const h = H.reduce((a, b) => (b.an.n * fx01() > a.an.n * fx01() ? b : a)),
        at = () => {
          const i = (fx01() * h.an.n) | 0;
          return [h.posed(i), i];
        };
      let [p, i] = at();
      if (high) {
        const [q, k] = at();
        if (q[1] > p[1]) (p = q), (i = k);
      }
      const N = h.an.nrm;
      if (vdist(p, f.pos) < 9) return [p, vnorm(h.turnWorld(h.an.dom[i], [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]))]; // farther off than that it has not been posed yet
    }
    const L = f.caps();
    if (!L.length) return [f.core(), [0, 1, 0]]; // nothing can touch it just now
    const [a, b, r] = L[(fx01() * L.length) | 0],
      e = vnorm(vsub(b, a)),
      x = vnorm(vcross(e, abs(e[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])),
      t = fxr(0, TAU),
      n = vadd(vmul(x, cos(t)), vmul(vcross(e, x), sin(t)));
    return [vmad(vlerp(a, b, fx01()), n, r * 0.7), n];
  },
  // a tongue of fire stands there, leans away from where the body goes, and tears off
  tongue([p, n], v = [0, 0], r = 0.4, k = 1) {
    const h = (0.42 + 0.62 * min(1.3, r + 0.3)) * fxr(0.5, 1.25) * k,
      ax = vnorm([n[0] * 0.3 - v[0] * 0.17, 1, n[2] * 0.3 - v[1] * 0.17]);
    FX.tongue(vmad(p, ax, -0.08 * h), [v[0] * 0.95 + n[0] * 0.15, fxr(0.2, 0.6), v[1] * 0.95 + n[2] * 0.15], vmul(ax, h), h * fxr(0.24, 0.36), fxr(0.42, 0.8));
    if (fx01() < 0.25) FX.lick(vmad(p, ax, h * 0.8), [v[0] * 0.4, fxr(1.2, 2.1), v[1] * 0.4], fxr(0.06, 0.12) * k, fxr(0.25, 0.45), { g: 2 });
  },
  // ───── time
  step(dt) {
    if (!(dt > 0)) return;
    this.turn++;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const f = this.list[i],
        s = f.soak;
      if (f.gone || (s.oil <= 0 && s.water <= 0 && s.fire <= 0 && s.seen < 0.01)) {
        this.list.splice(i, 1);
        f.soak = null;
        for (const h of f.hides || []) h.soak = null;
        continue;
      }
      this.wet(f, s, dt);
      if (s.fire > 0) this.burns(f, s, dt);
      else if (s.oil > 0.05 && !f.dead) this.catches(f, s, i);
    }
    this.pieces(dt);
  },
  // it runs down, drips, and dries
  wet(f, s, dt) {
    const k = max(s.oil, s.water);
    s.run += dt * (0.18 + 0.55 * exp(-1.4 * s.run)) * (0.5 + 0.5 * k) * (s.is === 'water' ? 2 : 1);
    s.seen = damp(s.seen, k, k > s.seen ? 14 : 2.2, dt);
    if (!(s.fire > 0) && (s.t -= dt) < 0) {
      s.oil = max(0, s.oil - dt * 0.35);
      s.water = max(0, s.water - dt * 0.35);
    }
    // from now on its skin is drawn as one that something has happened to
    for (const h of f.hides || [])
      if (h.line >= 0) {
        if (!h.soak) h.soak = { s, r: f.r, at: new Float32Array(12) };
        h.on = true;
      }
    if ((s.drip -= dt * (0.4 + k)) > 0 || k < 0.15 || s.fire > 0) return;
    s.drip = fxr(0.05, 0.16) / (0.5 + 0.5 * FX.q);
    const [p] = this.spot(f),
      v = f.v || [0, 0];
    Spill.bead(Spill.id(s.is), p[0], p[1], p[2], v[0] * 0.4, -0.2, v[1] * 0.4, fxr(0.004, 0.009), 1.4, 2);
  },
  // is there anything near it that would set it alight? Each looks round every fourth frame
  catches(f, s, i) {
    if ((this.turn + i) % 4) return;
    const q = f.core(),
      h = (f.fall && f.fall.on) || f.state === 'slung' ? 0.4 : 0;
    // the lamp it carries, the hero's in its chest, or ground that burns
    if (f.burn > 0 || (f.lit > 0.2 && f.flame && random() < 0.04)) return this.light(f);
    if (q[1] - f.pos[1] < 2.5 && (Scald.at(f.pos[0], f.pos[2], f.r * 0.5 + h) || Scald.at(q[0], q[2], h))) return this.light(f);
    // candles and braziers
    const far = f.r + 1.6;
    for (const o of FX.flames) if (!o.out && !o.still && (o.on === undefined || o.on > 0.3) && abs(o.p[0] - q[0]) < far && abs(o.p[2] - q[2]) < far && this.gap(f, [o.p[0], o.p[1] + o.s, o.p[2]]) < 0.1 + o.s * 0.8) return this.light(f);
    // another who burns
    for (const o of this.list) if (o !== f && o.soak.fire > 0 && dist2(o.pos, f.pos) < o.r + f.r + SOAK.near && abs(o.pos[1] - f.pos[1]) < 1.6) return this.light(f, o.soak.by);
  },
  burns(f, s, dt) {
    const c = f.core(),
      act = f.act || (f.acts && f.acts[0]),
      left = act && act.dis ? 1 - sat(act.dis[0] * 1.6) : 1; // it goes, and there is less and less to burn
    s.age += dt;
    s.fire -= f.dead ? dt * 1.6 : dt;
    f.alight = true;
    if (!(s.fire > 0)) {
      // there is nothing left on it that would burn. If it has died of it, it goes as what is burnt goes
      s.fire = s.oil = s.hot = 0;
      f.alight = !!f.dead;
      return;
    }
    const e = (s.hot = smooth(0, 0.35, s.age) * smooth(0, 1.3, s.fire) * left), // how high it burns
      g = World.height(f.pos[0], f.pos[2], f.pos[1]),
      big = min(1.5, 0.55 + f.r);
    if (g < -0.16 && f.pos[1] < 0.1 && !f.dead) {
      FX.splash([f.pos[0], 0, f.pos[2]], 0.6 + 0.5 * f.r, 16);
      return this.water(f, 0.6, [c[0], 0.1, c[2]]);
    }
    // ───── what is seen and heard of it
    s.lick -= dt * e * (22 + 26 * big) * (0.4 + 0.6 * FX.q);
    while (s.lick < 0) {
      s.lick++;
      this.tongue(this.spot(f, fx01() < 0.6), f.v, f.r);
      if (fx01() < 0.3) FX.embers(this.spot(f)[0], 1, 1.1, [2.6, 0.95, 0.22]);
      if (fx01() < 0.24)
        FX.add({ p: vadd(c, [fxr(-0.2, 0.2), 0.4 + 0.7 * big, fxr(-0.2, 0.2)]), v: [fxr(-0.25, 0.25), fxr(1.2, 2.1), fxr(-0.25, 0.25)], t: 1, s: 0.22, s1: fxr(0.9, 1.6) * big, c: [0.016, 0.014, 0.013], a: 0.5 * e, l: fxr(1.3, 2.2), d: 0.6, w: fxr(-0.8, 0.8) });
    }
    Snd.run(s, 'bodyBurns', c, 0.35 + 0.65 * e, 1.08 - 0.12 * big);
    if ((s.char -= dt) < 0) {
      // it chars, a little more and a little deeper all the time
      s.char = 0.34;
      s.burnt = min(1, s.burnt + 0.07);
      Wounds.burn(f, this.spot(f)[0], 0.2 + 0.25 * f.r, 0.35 + 0.4 * s.burnt);
    }
    if ((s.trail -= dt) < 0) {
      // and what it goes by burns with it
      s.trail = 0.3;
      if (g > -0.05 && f.pos[1] < g + 0.4) {
        Undergrowth.clear(f.pos[0], f.pos[2], f.r + 0.25, 1.2);
        Break.kindle([f.pos[0], g, f.pos[2]], f.r + 0.15);
      }
    }
    if (f.dead) return;
    if ((s.cry -= dt) < 0) {
      s.cry = rnd(1.1, 2);
      if (f.voice && s.age > 0.3) f.voice('hurt');
      if (f.shove && !f.heft) f.shove({ dir: dirY(rnd(TAU)), p: vadd(c, [0, rnd(-0.3, 0.5), 0]) }, 0.5); // it starts, and twists
    }
    if ((s.tick -= dt) > 0) return;
    s.tick += SOAK.every;
    f.scaldT = G.time + SOAK.every; // it does not burn twice over for standing in it
    this.sear(f, SOAK.hurts * SOAK.every * (this.great(f) ? SOAK.great : 1) * this.burnsWell(f), s.by);
  },
  // what is in it: nothing to those who are made of fire, little to stone, and much to wood, rope and wax
  burnsWell(f) {
    const w = Wounds.facts(f).inside,
      is = w.is || w;
    return Scald.proof(f) ? 0 : is === 'stone' ? 0.5 : is === 'wood' || is === 'rope' || is === 'wax' ? 1.35 : 1;
  },
  // life goes without a blow: there is no wound, and it does not stagger. The last of it goes as in any death
  sear(f, d, by = G.player) {
    if (!(d > 0) || f.dead) return;
    if (f.sear) return f.sear(d); // the hero (hurled.js)
    f.seen = 6;
    if (f.hp > d + 0.5) f.hp -= d;
    else f.hurt(f.hp + d, 0, { p: f.core(), dir: [0, 1, 0], part: 'body', by, move: 'melt' });
  },
  // ───── what it does. true: it thinks of nothing else (Creature.beside)
  frantic(f, dt) {
    const s = f.soak,
      w = f.want;
    if (!s || !(s.fire > 0) || G.cut || f.crawling) return false;
    if (s.age < s.nerve && !(s.age > 0.6 && this.sea(f, s, 4))) return false; // it goes on, burning. But water so near is too much for anybody
    if (G.token === f) G.token = null;
    if (f.tumble && !this.sea(f, s, SOAK.sees) && this.roll(f, s)) return true;
    if ((s.veer = (s.veer || 0) - dt) < 0 || f.stuck > 0.2) {
      const a = this.sea(f, s, SOAK.sees);
      s.veer = a ? 0.35 : rnd(0.35, 0.85);
      s.way = a ? yawOf(f.pos, a) : this.away(f, s.way === undefined ? f.yaw + rnd(-1, 1) : s.way);
      f.stuck = 0;
    }
    const v = f.speed.run * SOAK.runs,
      a = s.way + 0.35 * sin(s.age * 7 + (f.seed || 0));
    w.x = sin(a) * v;
    w.z = cos(a) * v;
    w.yaw = a;
    w.turn = 1.8;
    f.effort = 1;
    f.mind.fright = 1;
    f.mind.cool = max(f.mind.cool, 0.5);
    f.panic = 0.1; // how it moves: Walker.ablaze
    return true;
  },
  // he knows what to do: down, and over and over, and each time there is less of it
  roll(f, s) {
    if (s.rolls === undefined) s.rolls = random() < 0.25 + 0.7 * f.mind.te.cunning ? 0 : 99;
    if (s.rolls > 5) return false;
    if (s.rolls++) {
      const left = s.fire * 0.62 - 0.5;
      if (left < 0.5) return this.out(f), true;
      s.fire = left;
      for (let i = 0; i < 4 * FX.q; i++) FX.add({ p: this.spot(f)[0], v: [fxr(-0.4, 0.4), fxr(0.3, 0.9), fxr(-0.4, 0.4)], t: 1, s: 0.15, s1: fxr(0.5, 0.9), c: [0.03, 0.028, 0.026], a: 0.4, l: fxr(0.7, 1.3), d: 1.2 });
    }
    f.tumble(this.away(f, f.yaw));
    return true;
  },
  // the nearest water it could stand in, if it is nearer than that
  sea(f, s, far) {
    if (!(G.time < s.seaT)) {
      s.seaT = G.time + 0.6;
      s.sea = null;
      let d0 = SOAK.sees;
      for (let k = 0; k < 16; k++) {
        const a = (k * TAU) / 16;
        for (let d = 0.8; d < d0; d += 0.8) {
          const x = f.pos[0] + sin(a) * d,
            z = f.pos[2] + cos(a) * d;
          if (World.walk(x, z, f.pos[1]) > -0.1) break; // no farther that way
          if (World.height(x, z, f.pos[1]) > -0.24) continue;
          d0 = d;
          s.sea = [x, 0, z];
        }
      }
    }
    return s.sea && dist2(s.sea, f.pos) < far ? s.sea : null;
  },
  // somewhere else, wherever there is room
  away(f, was) {
    let best = was,
      b = -1e9;
    for (let k = 0; k < 7; k++) {
      const a = was + rnd(-2.6, 2.6),
        x = f.pos[0] + sin(a) * 2.2,
        z = f.pos[2] + cos(a) * 2.2,
        [cx, cz] = World.collide(x, z, f.r, undefined, undefined, f.pos[1]),
        q = -3 * hypot(cx - x, cz - z) + rnd(1) - (World.walk(x, z, f.pos[1]) > -0.3 ? 2 : 0);
      if (q > b) {
        b = q;
        best = a;
      }
    }
    return best;
  },
  // ───── for the eye. What the shader is told of one skin, or of a piece that was cut from it
  tell(h, p) {
    const q = h.soak,
      s = q && q.s;
    if (!s || !(s.seen > 0.01 || s.fire > 0)) return void p.set('uSl', 0, 0, 0, 0);
    // where it was met, in the pose this skin was made in. It is looked up once, and rides on the body from then on
    if (!q.off)
      for (let i = 0; i < 3; i++) {
        const m = s.met[i];
        if (m && !m.at.has(h)) m.at.set(h, this.where(h, m.p).c);
        const c = m && m.at.get(h);
        q.at[i * 4 + 3] = c ? 0.26 + 0.5 * q.r : 0;
        if (c) for (let j = 0; j < 3; j++) q.at[i * 4 + j] = c[j];
      }
    const t = SOAK.look[s.is];
    p.set('uSk', q.at)
      .set('uSl', s.seen, s.run, s.hot, 6.5 / (0.6 + q.r))
      .set('uSt', t[0], t[1], t[2], t[3]);
  },
  // the place on a skin that is nearest to a place in the world → { b: its bone, d: how far off it is, c: where that is in the pose the skin was made in }
  where(h, p) {
    const A = h.an,
      B = R.bones;
    let b = 0,
      d = 1e9;
    for (let i = 0; i < A.nb; i++) {
      if (A.to[i + 1] === A.to[i]) continue; // it moves nothing by itself
      const l = vdist(h.toWorld(i, [A.ball[i * 4], A.ball[i * 4 + 1], A.ball[i * 4 + 2]]), p) - A.ball[i * 4 + 3];
      if (l < d) {
        d = l;
        b = i;
      }
    }
    const o = h.at(b),
      m = [A.ball[b * 4], A.ball[b * 4 + 1], A.ball[b * 4 + 2]],
      r = A.ball[b * 4 + 3],
      e = vsub(h.turnBind(b, [p[0] - B[o + 3], p[1] - B[o + 7], p[2] - B[o + 11]]), m),
      l = vlen(e);
    return { b, d, c: vmad(m, e, l > r ? r / l : 1) };
  },
  // what comes off somebody who burns goes on burning where it falls
  piece(h, pc) {
    const w = pc && pc.act.wnd,
      q = h.soak;
    if (!w || !q || !(q.s.seen > 0.05 || q.s.fire > 0)) return;
    const s = { is: q.s.is, seen: q.s.seen, run: q.s.run, hot: q.s.hot, fire: q.s.fire > 0 ? rnd(2, 3.4) : 0, lick: 0, met: [] };
    w.soak = { s, r: q.r, at: q.at.slice(), off: true };
    w.on = true;
    if (s.fire > 0) this.bits.push({ pc, s });
  },
  pieces(dt) {
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const { pc, s } = this.bits[i];
      s.fire = Debris.pieces.includes(pc) && World.height(pc.x[0], pc.x[2], pc.x[1]) > -0.05 ? s.fire - dt : 0;
      s.hot = smooth(0, 0.9, s.fire);
      if (!(s.fire > 0)) {
        this.bits.splice(i, 1);
        continue;
      }
      s.lick -= dt * s.hot * 13 * (0.4 + 0.6 * FX.q);
      while (s.lick < 0) {
        s.lick++;
        const n = vnorm([fxr(-1, 1), fxr(0, 1), fxr(-1, 1)]);
        this.tongue([vmad(pc.x, n, pc.r * fxr(0.3, 0.8)), n], [0, 0], 0.05 + 0.6 * pc.r, 0.8);
      }
    }
  },
  // they light what is round them, the two that are nearest to him
  lights() {
    const p = G.player.pos,
      L = this.list.filter(f => f.soak.hot > 0.03 && dist2(f.pos, p) < 18).sort((a, b) => dist2(a.pos, p) - dist2(b.pos, p));
    return L.slice(0, 2).map(f => {
      const s = f.soak,
        k = s.hot * (0.8 + 0.25 * n1(G.time * 11 + (f.seed || 0)) + 0.12 * n1(G.time * 27));
      return { p: vadd(f.core(), [0, 0.25, 0]), c: [10 * k, 3.9 * k, 0.95 * k], r: 8, v: 0.8 * k };
    });
  },
  // coals or molten metal go over it
  scorch(f, what, k, p) {
    const melt = what === 'melt';
    if (f.dead || Scald.proof(f)) return;
    Wounds.burn(f, p, (melt ? 0.5 : 0.35) * (0.6 + f.r), 0.9 * k);
    for (let i = 0; i < (melt ? 5 : 3); i++) Wounds.burn(f, this.spot(f)[0], 0.16 + 0.1 * f.r, 0.7 * k);
    if (melt) Spill.burst(p, [0, 0.4, 0], { blood: 'slag', amount: 1.1 * k, speed: 1.5, wide: 0.9 });
    Snd.play('sizzle', { p, v: 1, r: rnd(0.75, 0.9) });
    this.sear(f, (melt ? 26 : 12) * k * (this.great(f) ? 0.5 : 1));
    if (f.dead) return;
    // a little of it stays on, and burns what it wears
    const s = this.of(f);
    if (s.oil < 0.06) this.pour(f, 0.06 + (melt ? 0.12 : 0.05) * k, p, 'oil');
    this.light(f);
  },
};
// ───── a jar, a cask or a basket has burst (wares.js): what was in it goes over whoever is there
Bus.on('burst', e => {
  const is = e.ware.o.soaks,
    him = is && Hurled.near(e);
  if (!is) return;
  for (const f of him ? [...G.foes, him] : G.foes) {
    if (!Soak.can(f)) continue;
    const d = f === e.on ? 0 : Soak.gap(f, e.p);
    if (d > (f === him ? HURLED.beside : e.r)) continue;
    const k = f === e.on ? 1 : 0.85 * (1 - (0.6 * max(0, d)) / e.r),
      c = f.core(),
      at = f === e.on ? e.p : vmad(c, vnorm(vsub(e.p, c)), f.r);
    if (is === 'oil' || is === 'water') Soak[is](f, k, at);
    else Soak.scorch(f, is, k, at);
  }
  if (is === 'coals' || is === 'melt') Break.kindle(e.at, e.r);
});
// the first time, he is told what it is good for
Bus.on('oiled', ({ foe }) => {
  if (G.did.oiled || foe.hero) return;
  G.did.oiled = 1;
  if (Opt.get('hints')) UI.note({ title: 'Covered in oil', text: 'Raise your lantern close to that foe, and the oil on it catches fire.', secs: 7, valid: () => !!foe.soak && foe.soak.oil > 0.05 && !foe.alight && !foe.dead });
});
// his anchor, when it glows
Bus.on('hit', e => {
  const p = G.player;
  if (e.foe && e.foe.soak && p && p.heat > 0 && (e.by || p) === p) Soak.light(e.foe, p);
});
for (const ev of ['region', 'title'])
  Bus.on(ev, () => {
    for (const f of Soak.list) f.soak = null;
    Soak.list.length = Soak.bits.length = 0;
  });
{
  // every skin, and every piece of one, says what is on it: what it does not say, it would have from the one that was drawn before it
  for (const o of [Hide.prototype, Coat.prototype, PieceHide]) {
    const { bind } = o;
    o.bind = function (p) {
      bind.call(this, p);
      Soak.tell(this, p);
    };
  }
  const { parting } = BodyParts;
  BodyParts.parting = function* (f, h, side, o) {
    const pc = yield* parting.call(this, f, h, side, o);
    Soak.piece(h, pc);
    return pc;
  };
  const { beside } = Creature.prototype;
  Creature.prototype.beside = function (dt) {
    return Soak.frantic(this, dt) || beside.call(this, dt);
  };
  const { step } = FX;
  FX.step = function (dt) {
    step.call(this, dt);
    Soak.step(dt);
  };
  const { lights } = G;
  G.lights = function (dt) {
    lights.call(this, dt);
    const L = Soak.list.length ? Soak.lights() : [];
    if (L.length) R.lights = [R.lights[0], ...L, ...R.lights.slice(1)].slice(0, 8); // after his own
  };
  // his lantern, held up
  const { touch } = Fire;
  Fire.touch = function (p, r) {
    touch.call(this, p, r);
    Soak.flame(p, r * 0.8);
  };
}
