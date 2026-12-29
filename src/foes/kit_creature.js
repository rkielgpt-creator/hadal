// ───────────────────────── creature kit, part 3: a whole creature ─────────────────────────
// Creature: everything the director expects of a foe, for any body. It notices, fights through its Mind, plays moves on a clock
// that is never quite the same twice, aims and stretches at you until it commits, is shoved, broken open, killed.
// You give it stats, moves, a weapon and a pose. For two-legged bodies start from Walker (kit_walker.js) instead.
const DIVE = { kind: 'heavy', heavy: 1, hit: [[0.55, 1.4]], dur: 1.6 }; // for whoever asks what kind of a move a jump from a ledge is
const LIGHT_SHAKES = 0.6; // of its poise is what a light blow does to a foe's balance. A heavy one does it whole: that is what heavy ones are for
class Creature extends Foe {
  constructor(assets, row, o) {
    // o.stance is the pose it stands in; this.stance is how much of its balance is gone
    super({ stanceMax: 58, mass: 1, flinch: 12, stagger: 3, ...o, stance: 0, hp: o.hp || 90, maxHp: o.hp || 90 });
    this.kindName = o.kind || this.kindName || 'foe';
    this.a = assets;
    this.row = row;
    this.seed = o.seed === undefined ? random() * 1000 : o.seed % 1000;
    this.moves = o.moves || {};
    // metres and radians a second; accel says how fast this body can change its mind
    this.speed = { walk: 1.4, run: 3.2, side: 1.2, back: 1.1, accel: 7, turn: 4.6, ...(o.speed || {}) };
    this.sway = new Sway(this.seed, o.sway);
    this.mind = new Mind(this, o.mind);
    this.want = { x: 0, z: 0, yaw: this.yaw, turn: 1 }; // what the mind asks of the body
    this.w = 0; // how fast it is turning
    this.lean = [0, 0]; // sideways and forward, in its own frame, from its changes of speed
    this.push = [0, 0]; // speed given to it by blows
    this.stuck = 0;
    this.roused = false;
    this.role = 'press';
    this.gaze = 0;
    this.clip = null; // the move being played, and where in it we are
    this.ct = 0;
    this.ev = {}; // what has already happened in it (at)
    this.warp = { wind: 1, hold: 0, rec: 1, held: 0 };
    this.aim = { yaw: 0, up: 0, gap: 0, k: 0, reach: 1 };
    this.vary = new Float32Array(8);
    this.act = { mesh: assets[o.mesh], skin: 1, row, em: 1, emc: [1, 1, 1], rim: 0.4 };
    this.flashK = 0;
    this.effort = 0;
    this.lungs = 0.6; // so many seconds before a blow it begins to shout: as long as its longest shout takes to be at its loudest
    this.fed = 0; // how sick it is of being hit
    this.dormant = !!o.sleep;
    this.state = this.dormant ? 'idle' : 'calm';
  }
  // back to how it was before anyone came (the director calls this when the player falls)
  reset() {
    this.hp = this.ghost = this.maxHp;
    this.stance = this.open = this.fed = this.effort = 0;
    this.pos = [this.home.x, World.height(this.home.x, this.home.z, this.home.y), this.home.z];
    this.yaw = this.home.yaw;
    this.v[0] = this.v[1] = this.push[0] = this.push[1] = 0;
    this.roused = false;
    this.crouch = this.airs = this.prey = null;
    this.clip = null;
    this.dormant = !!this.sleep;
    this.mind.reset();
    this.set(this.dormant ? 'idle' : 'calm');
    this.stand();
  }
  stand() {} // bodies put their feet and loose parts in place here
  // ───── what your creature fills in
  pose(dt) {} // work out the bones and upload them
  weapon(m, i) {
    return null; // [a, b, radius] in the world for blow i of move m, or a list of them
  }
  calm(dt) {
    // what it does when it thinks it is alone. Here: potter about near home
    const w = this.want;
    this.idleT = (this.idleT || 0) - dt;
    if (this.idleT < 0) {
      this.idleT = rnd(2, 7);
      this.idleGo = random() < 0.45 ? [this.home.x + rnd(-2.2, 2.2), 0, this.home.z + rnd(-2.2, 2.2)] : null;
      if (!this.idleGo) w.yaw = this.yaw + rnd(-1.2, 1.2);
    }
    const g = this.idleGo;
    if (g && dist2(g, this.pos) > 0.4) {
      const a = yawOf(this.pos, g);
      w.yaw = a;
      w.x = sin(a) * this.speed.walk * 0.55;
      w.z = cos(a) * this.speed.walk * 0.55;
      if (this.stuck > 0.4) this.idleGo = null;
    } else {
      w.x = w.z = 0;
    }
    w.turn = 0.35;
  }
  // 'notice' 'wind' 'attack' 'hurt' 'open' 'die' 'stab': make the noise. Sounds named after the creature are found by themselves (docs/SOUND.md).
  // 'wind' is the breath it draws at the start of a move, 'attack' the cry that goes with the blow: o.top says in how many seconds that is to be loudest
  voice(what, m, o) {
    Snd.voice(this, what === 'attack' && Creature.heavy(m, o && o.i) ? 'heavy' : what, o);
  }
  // is it a heavy one? i: its i-th blow
  static heavy(m, i) {
    const k = m && (Array.isArray(m.kind) && i !== undefined ? m.kind[i] : m.kind);
    return !!m && (!!m.heavy || /heavy|slam/.test(k || ''));
  }
  // ───── moves
  // begin a move by name. o.wind, o.hold, o.rec override the timing the mind would choose
  perform(name, o) {
    const m = this.moves[name];
    if (!m) return console.warn(this.kindName + ' has no move ' + name);
    this.warp = { held: 0, ...this.mind.timing(m), ...(o || {}) };
    this.set('attack');
    this.play(m, m.w || 11);
    this.move = name;
    this.struck = false;
    this.landed = 0;
    this.aim.k = 0;
    this.aim.reach = 1;
    this.peak = m.peak || max(0.05, m.hit[0][0] - 0.14); // the top of the wind-up
    this.release = m.release || m.hit[0][0] - 0.07; // after this it is committed: no more turning, no more reaching
    for (let i = 0; i < 8; i++) this.vary[i] = rnd(-1, 1);
    this.feint = m.feint && !(o && o.sure) && this.mind.feints(m); // it may think better of it at the top
    this.mind.began(name);
    Troupe.began(this);
    // what strikes nothing says at once what it has to say
    if (m.swing === false) this.voice('attack', m);
    else if (Creature.heavy(m) || this.until(m.hit[0][0]) > 0.38) this.voice('wind', m);
    if (this.onMove) this.onMove(name, m);
  }
  // play any clip from its start, keeping the momentum of whatever came before
  play(clip, w = 12) {
    this.clip = clip;
    this.ct = 0;
    this.rootL = this.spinL = this.sideL = 0;
    this.sideK = this.goesTo || 1; // `goesTo` −1 plays the ground of a move that goes aside to the other side
    this.hitOn = {};
    this.ev = {};
    this.la = null;
    if (this.blend) this.blend.switch(w);
  }
  // something that should happen once in this move, at time t
  at(t, key, fn) {
    if (this.ct >= t && !this.ev[key]) {
      this.ev[key] = 1;
      fn();
    }
  }
  // a clip knows when its body meets the floor, and how heavily. lands: [[seconds, weight, a sound of its own, how loud], …]
  lands(m) {
    m.lands.forEach(([t, w, snd, v], i) => this.at(t, 'land' + i, () => Impact.land(this.pos, w, { snd, v })));
  }
  clock(dt) {
    const m = this.clip,
      W = this.warp;
    if (this.state !== 'attack') {
      this.ct = min(this.ct + dt, m.dur + 0.01);
      return;
    }
    const last = m.hit[m.hit.length - 1][1];
    if (this.ct < this.peak) {
      const n = this.ct + dt / W.wind;
      if (n >= this.peak && W.held < W.hold) {
        // held at the top. The pose goes on straining (see `strain`)
        W.held += dt;
        this.ct = this.peak - 1e-4;
      } else this.ct = n;
    } else if (this.ct > last + 0.08) this.ct += dt / W.rec;
    else this.ct += dt;
  }
  // how many seconds until its clip gets to t, if nothing comes between
  until(t) {
    const W = this.warp,
      c = this.ct;
    return c < this.peak && t >= this.peak ? (this.peak - c) * W.wind + max(0, W.hold - W.held) + t - this.peak : t - c;
  }
  get strain() {
    return this.state === 'attack' ? sat(this.warp.held * 4) * (this.ct < this.peak ? 1 : 0) : 0;
  }
  attack(dt) {
    const m = this.clip,
      p = this.prey || G.player,
      A = this.aim,
      w = this.want,
      n = m.hit.length;
    w.x = w.z = 0;
    this.effort = 1;
    // aim: free to follow through the wind-up, less and less, then set
    // (`wide`: it does not mean to go through him but past him, by so many metres)
    const d = dist2(this.pos, p.pos),
      yaw = yawOf(this.pos, p.pos) + (m.wide ? atan2(m.wide * this.sideK, max(d, 0.8)) : 0);
    let track = 0;
    if (this.ct < this.release) track = (m.track === undefined ? 1.25 : m.track) * (1 - 0.72 * smooth(0.25 * this.release, this.release, this.ct));
    else
      for (let i = 0; i + 1 < n; i++)
        if (this.ct > m.hit[i][1] && this.ct < m.hit[i + 1][0] - 0.06) track = (m.track === undefined ? 1.25 : m.track) * 0.75;
    w.turn = track;
    w.yaw = track > 0 ? yaw : this.yaw;
    if (this.ct < this.release) {
      A.yaw = damp(A.yaw, clamp(wrapA(yaw - this.yaw), -0.6, 0.6), 10, dt);
      A.up = damp(A.up, clamp(p.pos[1] - this.pos[1], -0.6, 0.8), 10, dt);
      A.gap = d;
      // cover the ground there really is, within what this body could do
      if (m.root && m.reach) {
        const z0 = m.rootAt(this.ct),
          z1 = m.rootAt((m.hit[0][0] + m.hit[0][1]) / 2),
          t = z1 - max(z0, 0);
        if (t > 0.1) A.reach = clamp((d - m.reach) / t, m.least === undefined ? 0.35 : m.least, m.most || 1.35);
      }
      A.k = smooth(0, this.release * 0.8, this.ct);
    } else if (this.ct > m.hit[n - 1][1]) A.k = damp(A.k, 0, 5, dt);
    if (this.feint && this.ct >= this.peak - 0.03) {
      // it was never going to fall. What follows has a wind-up of its own
      Snd.broke(this.pos);
      const k = this.mind.turnInto(m.feint);
      this.feint = false;
      Troupe.struck(this);
      this.mind.feinted = G.time;
      if (k) {
        this.mind.linked = true;
        this.perform(k, { sure: true });
      } else {
        this.mind.ended();
        this.mind.cool = rnd(0.25, 0.8);
        this.ready(8);
      }
      return;
    }
    // blows
    for (let i = 0; i < n; i++) {
      const h = m.hit[i];
      // it cries out with the blow, and again with a later one if there is time to draw breath
      if (m.swing !== false && !this.ev['c' + i] && (!i || (this.ct > m.hit[i - 1][1] && h[0] - m.hit[i - 1][1] > 0.35))) {
        const left = this.until(h[0]);
        if (left < this.lungs) {
          this.ev['c' + i] = 1;
          this.voice('attack', m, { top: max(0, left - 0.05), i });
        }
      }
      // its sound sets out as soon as the weapon does, and is loudest when that is fastest
      if (m.swing !== false && !this.ev['s' + i] && this.ct > (i ? m.hit[i - 1][1] : this.peak) && h[0] - this.ct < 0.3) {
        this.ev['s' + i] = 1;
        Snd.swung(this, m, i, h[0] - this.ct);
      }
      if (this.ct > h[0] - 0.03 && !this.ev['w' + i]) {
        this.ev['w' + i] = 1;
        this.hitOn = {};
        this.la = null;
      }
      if (this.ct >= h[0] && this.ct <= h[1]) this.bite(m, i);
    }
    if (this.ct > m.hit[n - 1][1] && !this.struck) {
      Troupe.struck(this);
      if (!this.landed) this.mind.tell('missed');
    }
    // go on into another blow, or stop
    const link = m.link || lerp(m.hit[n - 1][1], m.dur, 0.35);
    if (this.ct > link && !this.ev.link) {
      this.ev.link = 1;
      const k = this.mind.follow(this.move);
      if (k) {
        this.mind.linked = true;
        this.perform(k);
        return;
      }
    }
    if (this.ct >= m.dur) {
      this.mind.ended();
      this.ready(9);
    }
  }
  // sweep the weapon from where it was to where it is, against the player
  bite(m, i) {
    if (m.edge === false) return; // its harm is done some other way (a ring, a shot, a cry)
    const W = this.weapon(m, i),
      p = this.prey || G.player;
    if (!W) return;
    const L = typeof W[2] === 'number' ? [W] : W;
    if (!this.la) this.la = L.map(w => [w[0].slice(), w[1].slice()]);
    else if (L[0]) Snd.passes(m, i, this.ct - m.hit[i][0], vdist(L[0][1], this.la[0][1]));
    L.forEach((w, k) => this.la && this.la[k] && Break.sweep(this.la[k][0], this.la[k][1], w[0], w[1], w[2], { by: this, hard: BREAK.foe[0] * clamp(sqrt(this.mass), 0.7, 1.6), wide: BREAK.foe[1] }));
    if (!this.la) return; // what it broke has thrown it out of its blow
    for (let k = 0; k < L.length && !this.hitOn.p; k++) {
      const w = L[k],
        o = this.la[k] || w,
        h = G.sweep(o[0], o[1], w[0], w[1], p.caps(), w[2]);
      if (h) this.touch(m, i);
      if (!this.la) return; // it has him, and has gone on to what it does with him
    }
    if (this.la) L.forEach((w, k) => (this.la[k] = [w[0].slice(), w[1].slice()])); // a parry ends the blow inside touch()
  }
  // the blow has met the player
  touch(m, i) {
    const pick = v => (Array.isArray(v) ? v[min(i, v.length - 1)] : v),
      r = (this.prey || G.player).takeHit({
        dmg: pick(m.dmg) * (this.might || 1),
        kind: pick(m.kind) || 'light',
        foe: this,
        parry: m.parry !== false,
        from: this.pos,
      });
    if (r === 'none' || r === 'dodge') return r;
    this.hitOn.p = 1;
    if (r === 'hit') {
      this.landed++;
      this.mind.tell('landed');
      if (this.prey) return r; // what it does with him it does with nobody else
      if (m.over) Place.over(this, m);
      if (this.onLanded) this.onLanded(m, i);
    }
    return r;
  }
  // Takes hold of him for as long as it plays a move with the fact `holds`: whatever ends that lets go of him. o as for Player.hold. If he breaks loose it is
  // thrown back and has lost some of its balance, unless o.onFree has other plans
  grips(o) {
    const p = G.player, own = o.onFree;
    if (!p.hold({ yaw: () => this.yaw + PI, dur: 2, need: 7, ...o, by: this, onFree: broke => (own ? own(broke) : broke && this.shaken()) })) return false;
    if (p.lock !== this && !p.lock && Input.auto) G.lockOn(this);
    return true;
  }
  get holding() {
    const h = G.player.held;
    return !!h && h.by === this;
  }
  shaken(k = 26) {
    if (this.dead || this.state !== 'attack') return;
    this.stance += k;
    if (this.stance >= this.stanceMax) this.breakOpen(this.stagger);
    else this.reel({ dir: dirY(yawOf(G.player.pos, this.pos)), p: this.core() }, 1.4);
  }
  // a blow over an area rather than along an edge
  blast(p, r, h) {
    const q = G.player;
    if (dist2(p, q.pos) < r + q.r && abs(p[1] - q.pos[1]) < 2.2) return q.takeHit({ kind: 'heavy', foe: this, parry: false, from: p, ...h });
    return 'none';
  }
  // a ring that runs out over ground and water from p. o: {speed 6, max 5 metres, dmg, kind, w how strong it looks}. Roll through it
  shock(p, o = {}) {
    const i = FX.ring(p[0], p[2], o.w || 1.2);
    (this.shocks = this.shocks || []).push({
      i,
      at: [R.rings[i], R.rings[i + 1]],
      r: 0.3,
      x: p[0],
      z: p[2],
      o: { speed: 6, max: 5, dmg: 10, kind: 'light', w: 1.2, ...o },
      hit: false,
    });
  }
  ripple(dt) {
    const A = R.rings,
      p = G.player;
    for (const w of this.shocks) {
      w.r += w.o.speed * dt;
      if (A[w.i] === w.at[0] && A[w.i + 1] === w.at[1]) {
        // still its own ring: there are only four
        A[w.i + 2] = w.r;
        A[w.i + 3] = max(0, w.o.w * (1 - w.r / w.o.max));
      }
      if (!w.hit && w.o.dmg && abs(hyp(p.pos[0] - w.x, p.pos[2] - w.z) - w.r) < 0.38 && w.r < w.o.max * 0.92 && abs(p.pos[1] - this.pos[1]) < 1.7) {
        const r = p.takeHit({ dmg: w.o.dmg, kind: w.o.kind, foe: this, parry: false, from: [w.x, 0, w.z] });
        if (r === 'hit' || r === 'dodge') w.hit = true;
      }
    }
    this.shocks = this.shocks.filter(w => w.r < w.o.max);
  }
  ready(w = 9) {
    // back on guard
    this.clip = null;
    this.struck = true;
    if (G.token === this) G.token = null;
    this.set(this.roused ? 'fight' : this.mind.hunt ? 'wary' : 'calm');
    if (this.blend) this.blend.switch(w);
  }
  // ───── being hurt
  hurt(d, poise, h) {
    this.hitT = 0.5;
    this.seen = 6;
    if (this.dormant || this.dead) return 'none';
    if (this.state === 'spit') return 'flesh'; // run through: the finish does the harm (onBurn), not the blade going in
    const spat = !!(h && h.feud), dark = !spat && !this.roused && Dark.unseen();
    if (!this.roused && !spat) {
      this.rouse(true);
      d *= 1.5; // it never saw it coming
    }
    const crit = this.open > 0;
    if (crit) d *= 1.4;
    this.hp -= d;
    if (this.state !== 'open' && !spat) this.stance += h.heavy ? poise : poise * LIGHT_SHAKES; // one that has lost its balance has none to lose
    this.effort = 1;
    this.bleed(h);
    this.mind.tell('hurt', d / this.maxHp);
    const f = (poise / 22) * (h.heavy ? 1.25 : 1) * (1 + 0.5 * (h.shove || 0));
    // it is thrown the way the blade was going, more than straight away from the hero
    if (h.swing) h = { ...h, dir: vnorm(vadd(vmul(h.dir, 0.6), vmul(vnorm(h.swing), 0.75))) };
    this.shove(h, f);
    if (this.hp <= 0) {
      this.hp = 0;
      this.die(h);
      return 'flesh';
    }
    if (dark && Dark.taken(this)) return 'flesh';
    if (this.state === 'down' || this.state === 'slung' || this.crawling) return 'flesh';
    if (this.state === 'rise' && h.heavy && this.fell(h, f)) return 'flesh';
    // a blow that throws it off its feet does that, whatever is left of its balance. A lesser one leaves it standing, and open if that was the last of it
    if (this.topple && (poise / this.mass) * (1 + 0.6 * (h.lift || 0)) >= this.topple && !crit && this.fell(h, f)) return 'flesh';
    if (this.stance >= this.stanceMax && !crit) {
      this.breakOpen(this.stagger);
      return 'flesh';
    }
    const m = this.clip,
      committed = this.state === 'attack' && ((this.ct > m.hit[0][0] - 0.22 && this.ct < m.hit[m.hit.length - 1][1]) || m.armour),
      gives = poise / this.mass >= this.flinch;
    this.fed += 1;
    if (!crit && !committed && gives && this.fed < 4.2) this.reel(h, f);
    return 'flesh';
  }
  // another creature has struck it. That hurts less than his anchor does, and is never the end of it
  takeHit(h) {
    if (this.dead || this.dormant || this.within || this.airs || !h.foe) return 'none';
    const big = h.kind === 'heavy';
    this.hurt(clamp((h.dmg || 0) * 0.5, 0, max(0, this.hp - this.maxHp * 0.3)), big ? 26 : 15, { p: this.core(), dir: dirY(yawOf(h.foe.pos, this.pos)), heavy: big, part: 'body', by: h.foe, feud: 1 });
    return 'hit';
  }
  bleed(h) {
    FX.ichor(h.p, h.dir, h.heavy ? 34 : 20, this.blood); // what it sounds like: src/audio/strikes.js
  }
  // thrown back, and round the place it was struck. Bodies add their own part
  shove(h, f) {
    const k = (f * 2.7) / this.mass;
    this.push[0] += h.dir[0] * k;
    this.push[1] += h.dir[2] * k;
  }
  // knocked off its feet. Bodies that can fall say how, and return true
  fell(h, f) {
    return false;
  }
  reel(h, f) {
    this.set('hit', 0.4 + 0.12 * min(f, 2.5));
    this.hitDir = wrapA(atan2(h.dir[0], h.dir[2]) - this.yaw); // which way it is knocked, in its own frame
    this.hitF = f;
    for (let i = 0; i < 8; i++) this.vary[i] = rnd(-1, 1);
    this.voice('hurt');
    if (G.token === this) G.token = null;
    this.struck = true;
    this.clip = null;
    if (this.moves.hit) this.play(this.moves.hit, 22);
    else if (this.blend) this.blend.switch(20);
  }
  // ───── the hero's other tricks: his anchor bites, hauls it in; he puts his shoulder to it
  onHook(h) {
    if (this.dormant || this.dead) return 'slip';
    if (!this.roused) this.rouse(true);
    this.shove({ dir: vmul(h && h.dir ? h.dir : dirY(yawOf(G.player.pos, this.pos)), -0.6), p: this.core() }, 1);
    return this.heft ? 'go' : 'come';
  }
  onHaul(dt, o) {
    if (this.dead || this.state === 'open' || this.state === 'spit') return;
    if (this.state !== 'hauled') {
      this.struck = true;
      this.clip = null;
      if (G.token === this) G.token = null;
      if (this.moves.hauled) this.play(this.moves.hauled, 16);
      else if (this.blend) this.blend.switch(16);
      this.set('hauled', 0.3);
      this.voice('hurt');
    }
    this.st = 0;
    this.haul = o;
    this.want.yaw = yawOf(this.pos, G.player.pos);
    this.want.turn = 0.8;
  }
  onShove(o) {
    if (this.dead || this.dormant || this.state === 'open' || this.state === 'spit') return;
    if (!this.roused) this.rouse(true);
    const h = { dir: o.dir, p: this.core(), heavy: true };
    this.shove(h, 1.9);
    this.stance += 26;
    if (this.stance >= this.stanceMax) this.breakOpen(this.stagger);
    else if (this.mass < 3) this.reel(h, 1.6);
  }
  breakOpen(t) {
    this.stance = 0;
    this.open = t - 0.35;
    this.set('open', t);
    this.struck = true;
    this.clip = null;
    if (this.moves.open) this.play(this.moves.open, 20);
    if (G.token === this) G.token = null;
    Snd.play('stance', { p: this.pos });
    this.voice('open');
    FX.stagger(this.core());
    G.stanceBroken(this);
  }
  parried() {
    this.mind.tell('parried');
    if (this.crawling) {
      this.ready();
      this.mind.cool = 1.6;
      return;
    }
    this.breakOpen(this.stagger);
    const d = dirY(yawOf(G.player.pos, this.pos));
    this.shove({ dir: d, p: this.core() }, 1.5);
  }
  onRiposte(p) {
    this.set('spit');
    this.open = 0;
    this.about = [this.yaw, wrapA(yawOf(this.pos, p.pos) - this.yaw)]; // he pulls it round to face him while he draws back for the thrust
    this.pulled = (p.clip && p.clip.rip) || 1.12; // when the blade comes out again
    if (this.moves.spit) this.play(this.moves.spit, 14);
  }
  onStab() {
    this.shove({ dir: dirY(this.yaw + PI), p: this.core() }, 0.6);
    this.voice('stab');
  }
  onBurn(p, d) {
    this.hp -= d;
    this.hitT = 0.8;
    this.burn = 1;
    this.diePend = this.hp <= 0;
  }
  // It sees something heavy come flying at it (Flail.seen). side: the way out of its path that has room, t: seconds until it is here → does it get out of the way?
  // The cunning do. Bodies that can do better say how
  evade(side, t) {
    if (random() > 0.95 * this.mind.te.cunning) return false;
    this.slip(side);
    return true;
  }
  // aside, all at once, the head first
  slip(side) {
    this.shove({ dir: side, p: G.headOf(this) }, 1.1);
    const d = this.push[0] * side[0] + this.push[1] * side[2];
    this.push[0] += side[0] * max(0, 8.6 - d);
    this.push[1] += side[2] * max(0, 8.6 - d);
    this.effort = 1;
    Snd.play('roll', { p: this.pos, v: 0.45, r: 1.1 });
  }
  // it has outlived a finish. Nobody is run through twice for one opening: it stays down for a breath, and gets up the way it gets up out of standing open
  outlive() {
    const m = this.moves.open,
      t = m ? min(m.dur, 1.2) : 0.8;
    this.open = this.stance = 0;
    this.set('open', t);
    this.clip = null;
    if (!m) return;
    this.play(m, 12);
    this.ct = m.dur - t;
    if (m.root) this.rootL = m.rootAt(this.ct);
  }
  die(h) {
    this.dead = true;
    this.deadT = 0;
    this.deathBy = h || null;
    this.struck = true;
    this.clip = null;
    this.set('die');
    if (this.moves.die) this.play(this.moves.die, 9);
    this.voice('die');
    if (G.token === this) G.token = null;
    for (const f of Troupe.all)
      if (f !== this) {
        f.mind.tell('friend');
        if (f.onFriend) f.onFriend(this);
      }
    G.onKill(this);
  }
  // ───── noticing
  rouse(sudden) {
    if (this.roused) return;
    this.roused = true;
    this.prey = null;
    this.mind.hunt = null;
    this.mind.alert = 1;
    this.mind.cool = sudden ? rnd(0.3, 0.7) : rnd(0.5, 1.3);
    this.role = 'flank';
    Troupe.next = 0;
    if (sudden) {
      if (this.state === 'calm' || this.state === 'wary') this.ready(8);
    } else {
      this.set('notice', this.noticeT || rnd(0.7, 1.1));
      if (this.moves.notice) this.play(this.moves.notice, 10);
      this.voice('notice');
      Troupe.cry(this);
    }
  }
  // Out of hiding (creatures that lie in wait play `emerge`). sure: it knows who is there. In the dark it only knows that somebody is, and comes out to look
  wake(sure = Dark.vis > 0.4 || Dark.known(G.player)) {
    this.dormant = false;
    this.roused = sure;
    this.mind.alert = sure ? 1 : 0.4;
    if (!sure) Dark.seek(this, G.player.pos);
    this.set('emerge');
    this.stand();
    if (this.moves.emerge) this.play(this.moves.emerge, 30);
    if (this.blend) this.blend.fresh = true;
    if (sure) Troupe.cry(this);
  }
  // something overhead: it stops where it is, and looks up at p for t seconds. One that is busy does not hear it
  gape(p, t) {
    if (this.dormant || this.dead || !/^(calm|wary|notice|fight)$/.test(this.state)) return;
    this.gapeAt = p;
    this.upT = G.time + t;
    this.mind.cool = max(this.mind.cool, t);
  }
  // ───── each frame
  update(dt) {
    if (this.dormant) {
      if (off3(this.pos, G.player.pos) < Dark.wakes(this.trig || 7.5) && !G.cut && !G.player.dead) this.wake();
      this.act.hide = this.dormant;
      if (this.dormant) return;
    }
    this.act.hide = false;
    Watch.tick();
    Troupe.tick();
    this.tickCommon(dt);
    this.fed = max(0, this.fed - dt * 0.8);
    this.effort = max(0, this.effort - dt * 0.12);
    this.sway.step(dt, this.dead ? 0 : max(this.effort * 0.8, 1 - this.mind.breath / 70, this.hp < this.maxHp * 0.35 ? 0.5 : 0));
    Perf.mark('minds');
    const S = this.state,
      w = this.want,
      c = this.clip;
    if (c) this.clock(dt);
    if (c && c.lands) this.lands(c);
    // and what else is heard of it on the way, whatever state it is in
    if (c && c.cues) for (const q of c.cues) this.at(q.at, 'cue' + q.snd + q.at, () => Snd.play(q.snd, { p: this.pos, v: q.v || 1, r: (q.r || 1) * rnd(0.95, 1.06) }));
    if (S !== 'fight') this.crouch = null;
    if (this.holding && !(S === 'attack' && c && c.holds)) G.player.release(false);
    this.feels(dt);
    if (this.airs && !this.dead) w.x = w.z = w.turn = 0; // on its way down
    else if (S === 'attack') this.attack(dt);
    else if (S === 'fight') this.beside(dt) || this.comesDown(dt) || this.fight(dt);
    else if (S === 'calm') {
      if (!this.prey || !Feud.step(this, dt)) this.calm(dt);
      const a = this.mind.sense(this.prey ? dt * 0.45 : dt); // whoever quarrels hears less
      if (a >= 1) this.rouse();
      else if (a > 0.32) {
        this.set('wary');
        Troupe.hint(this);
      }
    } else if (S === 'wary') {
      // something is there. It stops, and turns to look. Those beside it lift their heads as well. If it is not sure after a while it goes to see
      w.x = w.z = 0;
      w.turn = 0.45;
      const M = this.mind;
      if (M.lurk || (M.hunt && Lurk.begins(this))) Lurk.step(this, dt);
      else if (M.hunt) Dark.hunt(this, dt);
      else if (M.at && this.st > 0.35) {
        w.yaw = yawOf(this.pos, M.at);
        if (this.st > 1.6 + 1.6 * M.te.patient && M.alert > 0.2 && this.goesToSee !== false) Dark.seek(this, M.at);
      }
      const a = M.sense(dt);
      if (a >= 1) this.rouse();
      else if (a < 0.08 && this.st > 1.5 && !M.hunt && !M.lurk) this.set('calm');
    } else if (S === 'notice') {
      w.x = w.z = 0;
      w.yaw = yawOf(this.pos, G.player.pos);
      w.turn = smooth(0.1, 0.5, this.st) * 1.2;
      if (c ? this.ct >= c.dur : this.st > this.dur) this.ready(8);
    } else {
      w.x = w.z = 0;
      if (S !== 'hauled') w.turn = 0;
      this.other(dt, S);
    }
    if (this.gapeAt && G.time > this.upT) this.gapeAt = null;
    if (this.gapeAt) w.x = w.z = w.turn = 0;
    Perf.end(), Perf.mark('collide');
    this.travel(dt);
    this.legs3(dt);
    Perf.end(), Perf.mark('poses');
    if (!Perf.off.poses) this.pose(dt);
    Perf.end();
    if (this.shocks && this.shocks.length) this.ripple(dt);
    this.finish(dt);
  }
  // something worse than the hero has hold of it, and it thinks of nothing else: it burns (src/game/soak.js), or crabs are at it (src/game/cling.js)
  beside(dt) {
    return false;
  }
  fight(dt) {
    if (G.player.dead) {
      // it has what it wanted. It stands over it, then forgets
      this.want.x = this.want.z = 0;
      this.want.yaw = yawOf(this.pos, G.player.pos);
      this.want.turn = 0.3;
      return;
    }
    if (G.cut) {
      this.want.x = this.want.z = 0;
      return;
    }
    // he is on another floor, or there is a gulf between them
    const way = this.mind.plan === 'perch' && this.mind.pt < this.mind.pd ? null : Chase.lead(this, dt); // (or it is on its way up to where it can jump at him from)
    if (way && Chase.follow(this, way, dt)) {
      if (this.mind.gone <= 5) return;
      this.roused = false;
      this.mind.reset();
      return void this.set('calm');
    }
    Perf.mark('minds');
    const n = Perf.off.minds ? null : this.mind.think(dt);
    Perf.end();
    if (n) this.perform(n);
    else if (this.mind.gone > 5) {
      this.roused = false;
      this.mind.reset();
      this.set('calm');
    }
  }
  // hit, open, spit, die, emerge, down
  other(dt, S) {
    const c = this.clip;
    if (S === 'hit') {
      if (this.st > this.dur) {
        this.mind.cool = min(this.mind.cool, this.fed > 2.5 ? 0 : 0.4);
        this.ready(10);
      }
    } else if (S === 'hauled') {
      if (this.st > this.dur) this.ready(10);
    } else if (S === 'open') {
      if (this.st > this.dur) {
        this.mind.cool = 0.5;
        this.ready(9);
      }
    } else if (S === 'spit') {
      this.brought();
      if (this.diePend && this.st > this.pulled) this.die();
      else if (this.st > (c ? c.dur : 1.6)) this.outlive();
    } else if (S === 'emerge') {
      if (!c || this.ct >= c.dur) this.ready(9);
    } else if (S === 'die') this.dying(dt);
  }
  brought() {
    if (this.about) this.yaw = this.about[0] + this.about[1] * smooth(0, 0.24, this.st);
  }
  dying(dt) {
    this.deadT += dt;
    const T = this.lies || 0.7;
    this.disv = smooth(T, T + 2.2, this.deadT);
    if (random() < dt * 70 && this.disv > 0.02 && this.disv < 0.95) Passing.motes(this, this.core(), 0.5, 2);
    if (this.deadT > T + 2.4) this.gone = true;
  }
  // Where it wants to go lies behind something: it goes round that, by the side that is open, and stays with that side until the way is clear again.
  // Looked at eight times a second, and only while it is on its way
  around(dt) {
    const w = this.want,
      l = hyp(w.x, w.z);
    // what it can slide along does not hold it up, and whoever only strolls about looks for another place to go to
    if (l < 0.35 || this.astray || this.state === 'calm' || (!this.bent && this.stuck < 0.12)) return void (this.bent = 0);
    if ((this.feel = (this.feel || 0) - dt) <= 0) {
      this.feel = 0.11 + random() * 0.04;
      const a = atan2(w.x, w.z),
        [px, , pz] = this.pos,
        free = b => {
          for (let d = 0.5; d < 1.2; d += 0.55) {
            const x = px + sin(b) * d,
              z = pz + cos(b) * d,
              c = World.collide(x, z, this.r, this.zMin || -1e9, this.zMax || 1e9);
            if (abs(c[0] - x) + abs(c[1] - z) > 0.14) return false;
          }
          return true;
        };
      let to = 0;
      if (!free(a)) {
        const s = this.bent ? sign(this.bent) : this.goes || (random() < 0.5 ? 1 : -1);
        to = null;
        for (const q of [s, -s]) for (let o = 0.45; o < 2.7 && to === null; o += 0.35) if (free(a + o * q)) to = o * q;
        if (to) this.goes = sign(to);
        this.shy = 5;
      } else if (this.shy > 0 && this.bent) {
        this.shy--; // it was behind a corner a moment ago
        to = this.bent * 0.6;
      }
      this.bent = to || 0;
    }
    if (!this.bent) return;
    const s = sin(this.bent),
      c = cos(this.bent),
      x = w.x;
    w.x = x * c + w.z * s;
    w.z = w.z * c - x * s;
  }
  // the body follows the mind as fast as its weight allows
  travel(dt) {
    if (!this.clip && !this.dead) this.around(dt);
    const w = this.want,
      v = this.v,
      sp = this.speed,
      // turning: a rate that has to build up and die away
      e = wrapA(w.yaw - this.yaw),
      top = sp.turn * w.turn,
      tw = clamp(e * 7, -top, top);
    this.w = damp(this.w, tw, 11, dt);
    this.yaw += this.w * dt;
    const ax = w.x - v[0],
      az = w.z - v[1],
      al = hyp(ax, az),
      lim = sp.accel * (w.x * v[0] + w.z * v[1] < 0 ? 1.5 : 1) * dt,
      k = al > 1e-5 && !this.airs ? min(1, max(lim / al, 1 - exp(-3 * dt))) : 0,
      dx = ax * k,
      dz = az * k;
    v[0] += dx;
    v[1] += dz;
    const s = sin(this.yaw),
      c = cos(this.yaw),
      f = dt > 0 ? 1 / dt : 0;
    this.lean[0] = damp(this.lean[0], clamp((c * dx - s * dz) * f * 0.03 + this.w * hyp(v[0], v[1]) * 0.028, -0.3, 0.3), 7, dt);
    this.lean[1] = damp(this.lean[1], clamp((s * dx + c * dz) * f * 0.03, -0.25, 0.3), 7, dt);
    let mx = (v[0] + this.push[0]) * dt,
      mz = (v[1] + this.push[1]) * dt;
    const q = exp(-7 * dt);
    this.push[0] *= q;
    this.push[1] *= q;
    // the ground a move covers by itself, and the way it turns
    const m = this.clip;
    if (m && m.spin) {
      const z = m.spinAt(this.ct);
      this.yaw += (z - (this.spinL || 0)) * D2R;
      this.spinL = z;
    }
    if (m && m.root && this.state !== 'spit' && !(this.gapeAt && this.state === 'notice')) {
      const z = m.rootAt(this.ct);
      let d = z - this.rootL;
      this.rootL = z;
      if (d > 0 && this.state === 'attack') {
        d *= this.aim.reach;
        const g = this.dist(),
          near = m.stop === undefined ? 0.45 : m.stop;
        if (g < near + 0.4) d *= sat((g - near + 0.1) / 0.5);
      }
      mx += s * d;
      mz += c * d;
    }
    if (m && m.side && this.state === 'attack') {
      const z = m.sideAt(this.ct), d = (z - this.sideL) * this.sideK;
      this.sideL = z;
      mx += c * d;
      mz -= s * d;
    }
    this.go2(mx, mz, dt);
  }
  // move by (mx, mz), out of walls and other bodies. girth: how much room it needs between walls, where its r has been made small to let it pass over somebody
  go2(mx, mz, dt) {
    const x0 = this.pos[0],
      z0 = this.pos[2],
      r = this.girth || this.r;
    let [x, z] = this.astray ? Flail.home(this, x0 + mx, z0 + mz, r, dt) : World.collide(x0 + mx, z0 + mz, r, this.zMin || -1e9, this.zMax || 1e9, this.pos[1], this.airs || this.state === 'hauled' ? 2 : this.unmoored(), 1.7 + 1.6 * (this.tall || 0));
    this.brim = World.brim;
    for (const f of G.foes)
      if (f !== this && !f.dead && !f.dormant && !f.gone && abs(f.pos[1] - this.pos[1]) < 2.4) {
        const dx = x - f.pos[0],
          dz = z - f.pos[2],
          d = hyp(dx, dz),
          m = f.r + this.r;
        if (d < m && d > 1e-4) {
          const k = min(m - d, 2.5 * dt) / d; // eased apart, never snapped
          x += dx * k;
          z += dz * k;
        }
      }
    [x, z] = this.below(x, z, dt);
    if (!this.airs && !this.astray && (x - x0) * this.mx_ + (z - z0) * this.mz_ < 0) (x = x0 + (x - x0) * 0.4), (z = z0 + (z - z0) * 0.4); // pushed to and fro it comes to rest
    this.mx_ = x - x0;
    this.mz_ = z - z0;
    const wish = hyp(mx, mz),
      got = hyp(x - x0, z - z0);
    this.stuck = wish > 0.4 * dt && got < wish * 0.35 ? this.stuck + dt : max(0, this.stuck - dt);
    this.pos[0] = x;
    this.pos[2] = z;
    if (!(this.fall && this.fall.on)) this.onFloor(x, z, dt);
  }
  // He stands below it, near, and neither can reach the other. It takes his measure, crouches, and jumps at him: whoever stands still under it is struck. The heavy
  // ones, and who guards a place, stay up there
  comesDown(dt) {
    const p = G.player, y = this.pos[1], dy = y - p.pos[1], d = dist2(this.pos, p.pos), c0 = this.crouch;
    if (c0) {
      this.want.x = this.want.z = 0;
      this.want.yaw = yawOf(this.pos, p.pos);
      this.want.turn = 1.2;
      this.effort = 1;
      if ((c0.t -= dt) > 0) return true;
      this.crouch = null;
      return this.leapsDown(dy, d);
    }
    if (!(dy > 1.1 && dy < 6.5) || d > 6.5 || p.dead || p.aloft || p.climb || this.airs || this.keeper || (this.mass || 1) > 2.15) return void (this.above = 0);
    if ((this.above = (this.above || 0) + dt) < 0.9 + 0.8 * (this.seed ? this.seed % 1 : 0.5)) return;
    this.above = 0.4; // no way down just here? Then it asks again in a moment
    if (this.wayDown(dy, d) === null) return;
    this.crouch = { t: 0.55 };
    this.voice('attack', DIVE, { top: 0.4 });
    return true;
  }
  // which way it could jump to come down by him, and how far the edge is: [heading, metres], or null
  wayDown(dy, d) {
    const to = yawOf(this.pos, G.player.pos), y = this.pos[1];
    for (const o of [0, 0.5, -0.5, 1, -1]) {
      const s = sin(to + o), c = cos(to + o);
      let edge = 0;
      for (let q = 0.4; q < 2.8 && !edge; q += 0.3) {
        const x = this.pos[0] + s * q, z = this.pos[2] + c * q, w = World.collide(x, z, this.r, -1e9, 1e9, y, 2);
        if (abs(w[0] - x) + abs(w[1] - z) > 0.25) break;
        const g = World.height(x, z, y);
        if (g < y - 1) (edge = q), World.gulf(x, z, World.land(x, z)) && (edge = -1);
      }
      if (edge > 0) return [to + o, edge];
    }
    return null;
  }
  leapsDown(dy, d) {
    this.above = 0.4;
    const way = dy > 1 && this.wayDown(dy, d);
    if (!way) return;
    // (to where he is now: he has the time of its flight to be somewhere else)
    const up = 3.1, t = (up + sqrt(up * up + 30 * dy)) / 15, far = max(way[1] + 0.6, d - 0.35 - G.player.r), s = sin(way[0]), c = cos(way[0]);
    this.v[0] = (s * far) / t;
    this.v[1] = (c * far) / t;
    this.yaw += clamp(wrapA(way[0] - this.yaw), -0.6, 0.6);
    this.airs = { v: up, top: this.pos[1], leap: true, dive: true };
    this.above = -2;
    this.mind.pd = 0;
    this.mind.cool = min(this.mind.cool || 0, 0.5);
    Snd.play('clothSnap', { p: this.pos, v: 0.7 });
    return true;
  }
  // it has come down, and its knees with it
  alights(h, a) {
    this.landK = max(this.landK || 0, sat(0.2 + h * 0.13));
    super.alights(h, a);
    if (!a || !a.dive || this.dead || this.gone || h < 1) return;
    const p = G.player, r = this.r + 0.62;
    if (dist2(this.pos, p.pos) < r + p.r && abs(p.pos[1] - this.pos[1]) < 1.3) p.takeHit({ dmg: (13 + 1.6 * min(h, 6)) * (this.might || 1), kind: 'heavy', foe: this, parry: false, from: this.pos });
  }
  // What it has been through shows in how it stands: { hurt, rage, fear }, each from 0 to 1 and slow to change. Walker.bearing uses them, and a Beast's `standing` may
  feels(dt) {
    const F = this.mien || (this.mien = { hurt: 0, rage: 0, fear: 0 }), on = this.roused && !this.dead ? 1 : 0;
    F.hurt = damp(F.hurt, on * smooth(0.45, 0.2, this.hp / this.maxHp), 1.6, dt);
    F.rage = damp(F.rage, on * smooth(0.12, 0.8, this.mind.rage), 3, dt);
    F.fear = damp(F.fear, on * smooth(0.35, 0.95, this.mind.fright) * (1 - F.rage), 4, dt);
  }
  // how far it is crouched to jump, in the air, and folded by the landing: three numbers from 0 to 1 for the body to use (Walker.leapt, Beast.pose)
  legs3(dt) {
    this.coilK = damp(this.coilK || 0, this.crouch ? 1 : this.low_ && this.state === 'wary' ? 0.55 : 0, this.crouch ? 7 : 9, dt);
    this.flyK = damp(this.flyK || 0, this.airs ? 1 : 0, this.airs ? 11 : 20, dt);
    this.landK = (this.landK || 0) > 0.01 ? damp(this.landK, 0, 5.5, dt) : 0;
  }
  // may it go over an edge now? Not of itself. A hard blow, a shoulder or the chain takes it over, and in the air there are no edges
  unmoored() {
    return !!this.airs || this.state === 'hauled' || this.state === 'slung' || hyp(this.push[0], this.push[1]) > 2.4;
  }
  // light and colour that every creature shares
  finish(dt) {
    this.burnV = damp(this.burnV || 0, this.burn ? 1 : 0, 6, dt);
    this.burn = 0;
    this.act.flash = this.flashV();
    this.act.dis = this.disv > 0 ? [this.disv, 1.3, 0, 0] : null;
    this.glow(dt);
  }
  glow(dt) {
    this.act.em = 1 + this.burnV * 20;
    this.act.emc = this.open > 0 ? [2.2, 1.1, 0.5] : [1, 1, 1];
  }
  // let go of anything shared (the director calls this when the creature leaves for good)
  dispose() {
    if (this.trail) {
      const i = FX.trails.indexOf(this.trail);
      if (i >= 0) FX.trails.splice(i, 1);
    }
  }
}
