// ───────────────────────── dares: a violet lamp by the way into a fight, and a condition to win it under ─────────────────────────
// Some rooms where foes stand have one. Lighting it is a choice, failing costs nothing but the light, and a rest that brings the foes back
// brings the dare back too. Won once, it is done. The room's seed says whether there is one and which, so a map holds the same dares for good.
// Dare.add(id, { name, text(d), pay, can(n, cost), able(n): could it be won as things stand, start(d), tick(d, dt), hit(d, e), kill(d, e), slip(d), hurt(d), end(d) → won? })
// d is the dare that is on: { n, id, def, cost, left: foes still standing, fail(why), show: a few words for the corner of the picture }
const Dare = Registry('dare');
Object.assign(Dare, {
  RATE: 0.6, // of the fights that could have one
  AWAY: 34, // metres from the room's foes' middle at which it is given up
  C: [1.5, 0.6, 2.7],
  on: null,
  won: 0,
  GIFTS: { 3: 'swivel', 8: 'die' }, // the third and the eighth dare give a sinker
  costOf: n => (n.foes || []).reduce((s, q) => s + (ENCOUNTER_COST[q.id] || 1), 0),
  // which dare this room has, or none
  of(n) {
    if (n.kind !== 'fight' || !n.way || this.costOf(n) < 2 || n.foes.some(q => q.o.keeper)) return null;
    if ((gmix(n.seed, 6121) >>> 0) % 1000 >= this.RATE * 1000) return null;
    const cost = this.costOf(n),
      L = Object.values(this.defs).filter(t => !t.can || t.can(n, cost));
    return L[(gmix(n.seed, 733) >>> 0) % L.length];
  },
  pay(n, t) {
    return round((this.costOf(n) * 20 * t.pay) / 5) * 5;
  },
  mine: n => G.spots.filter(s => s.o.node === n.id),
  up: s => !s.dead && !(s.foe && (s.foe.dead || s.foe.gone)),
  // nobody here has noticed him
  calm: n => !Dare.mine(n).some(s => s.foe && Dare.up(s) && s.foe.roused),
  // by the way in, clear of the road and as far from them as the room allows
  spot(n) {
    const avoid = World.live.get(n.id).r.solids.slice();
    for (const s of this.mine(n)) avoid.push([s.o.x, s.o.z, 2.5]);
    for (const b of G.beacons) if (b.node === n.id) avoid.push([b.p[0], b.p[2], 2]);
    const side = gmix(n.seed, 17) & 1 ? 1 : -1,
      [x, , z] = n.world(side * 2.3, -n.r * 0.68);
    return Life.clearSpot([x, World.floorOf(n, x, z), z], avoid, 0.7);
  },
  place(n, out) {
    const t = this.of(n);
    if (!t || n.flags.dare) return;
    const p = this.spot(n),
      mark = { p: vadd(p, [0, 0.95, 0]), s: 0.2, cold: 1, still: 0, col: this.C },
      lamp = G.addLamp({ p: mark.p, c: vmul(this.C, 0.6), r: 4 }),
      pay = this.pay(n, t);
    let lit = true;
    const show = v => {
      if (v === lit) return;
      lit = v;
      if (v) FX.flames.push(mark);
      else FX.flames = FX.flames.filter(f => f !== mark);
      lamp.c = vmul(this.C, v ? 0.6 : 0);
    };
    const o = G.offer({
      p,
      r: 2.4,
      calm: () => this.calm(n),
      text: () => (this.open(n) ? `Dare: ${t.name.toLowerCase()}, for ${pay} nacre` : null),
      run: () => this.open(n) && this.take(n, t, pay, mark.p),
    });
    FX.flames.push(mark);
    const e = { n, p, show, pay, t };
    this.lamps.push(e);
    out.push(() => {
      if (this.on && this.on.n === n) this.end('gone');
      listDrop(this.lamps, e);
      o.remove();
      lamp.remove();
      FX.flames = FX.flames.filter(f => f !== mark);
    });
  },
  lamps: [],
  // nobody may have fallen yet
  open(n) {
    if (this.on || n.flags.dare || Toll.on) return false;
    const L = this.mine(n),
      e = this.lamps.find(e => e.n === n);
    return !!e && L.length > 0 && L.every(this.up) && (!e.t.able || e.t.able(n));
  },
  take(n, t, pay, p) {
    const L = this.mine(n),
      d = (this.on = { n, id: t.id, def: t, cost: this.costOf(n), pay, p, all: L, mid: [0, 0, 0], t: 0, show: '', flask: G.player.flask, begun: false });
    for (const s of L) d.mid = vadd(d.mid, vmul([s.o.x, 0, s.o.z], 1 / L.length));
    d.fail = why => this.end('lost', why);
    if (t.start) t.start(d);
    Snd.play('dareTake', { p });
    FX.flash(p, 2.4, this.C, 0.5);
    FX.embers(p, 18, 1.6, this.C);
    UI.note({ title: t.name, text: t.text(d), secs: 6, now: true, valid: () => this.on === d });
    Bus.emit('dare', { phase: 'taken', id: t.id, node: n });
  },
  // why: won, lost, gone (the room was put away, or he walked off)
  end(how, why) {
    const d = this.on;
    if (!d) return;
    this.on = null;
    this.chip('');
    if (how === 'won') {
      d.n.flags.dare = 1;
      this.won++;
      Growth.earn(d.pay);
      Snd.play('dareWon');
      FX.embers(G.player.chest, 34, 2.6, this.C);
      FX.dome(G.player.chest, 3, vmul(this.C, 0.3), 0.7);
      const gift = this.GIFTS[this.won];
      if (!gift || !Growth.give(gift)) UI.note({ title: 'Dare won', text: `You win ${d.pay} nacre.`, secs: 5 });
      Save.soon('dare');
    } else if (how === 'lost') {
      Snd.play('dareLost');
      if (!G.player.dead) UI.note({ title: 'Dare lost', text: `${why} Rest at a beacon, and you can try again.`, secs: 5 });
    }
    Bus.emit('dare', { phase: how, id: d.id, node: d.n });
  },
  chip(s) {
    const e = UI.el && UI.el.dare;
    if (!e || this._s === s) return;
    this._s = s;
    if (s) e.textContent = s;
    UI.vis('dare', s ? 1 : 0);
  },
  tick(dt) {
    if (G.mode !== 'play') return;
    const p = G.player,
      d = this.on;
    for (const e of this.lamps) {
      const near = dist2(e.p, p.pos);
      if (near > 40) continue;
      e.show(!!(d && d.n === e.n) || this.open(e.n));
      if (near < 7 && !G.did.dares && !G.cut && this.calm(e.n) && this.open(e.n)) {
        G.did.dares = 1;
        if (Opt.get('hints')) UI.note({ title: 'A violet lamp', text: 'This lamp is a dare. Light it, and win this fight by its rule, and you earn nacre. If you fail, you lose nothing.', secs: 7, wait: 12, again: () => (G.did.dares = 0) });
      }
    }
    if (!d || p.dead || G.cut) return;
    if (dist2(d.mid, p.pos) > this.AWAY + d.n.r) return this.end('gone');
    if (!d.begun && (!this.calm(d.n) || !d.all.every(this.up))) d.begun = true;
    if (d.begun) d.t += dt;
    if (p.flask > d.flask) d.flask = p.flask;
    if (d.def.tick) d.def.tick(d, dt);
    if (this.on !== d) return;
    this.chip(d.def.name + (d.show ? ' · ' + d.show : ''));
    if (!d.all.some(this.up)) {
      if (!d.def.end || d.def.end(d)) this.end('won');
      else d.fail(d.def.short);
    }
  },
  tell(ev, e) {
    const d = this.on;
    if (d && d.def[ev]) d.def[ev](d, e);
  },
});
Dare.add('unhurt', {
  name: 'Take no blow',
  text: () => 'Fell every foe here without being hurt.',
  pay: 1.6,
  can: (n, c) => c <= 6,
  hurt: d => d.fail('You were hit.'),
});
Dare.add('swift', {
  name: 'Beat the flame',
  text: d => `Fell every foe here within ${d.limit} seconds of the first alarm.`,
  pay: 1.2,
  start(d) {
    d.limit = 8 + 4 * d.cost + 2 * d.all.length;
    d.show = d.limit + 's';
  },
  tick(d) {
    d.show = max(0, Math.ceil(d.limit - d.t)) + 's';
    if (d.t > d.limit) d.fail('Too slow.');
  },
});
Dare.add('dry', {
  name: 'Nothing to drink',
  text: () => 'Fell every foe here without healing from your flask.',
  pay: 0.8,
  can: (n, c) => c >= 3,
  tick(d) {
    if (G.player.flask < d.flask) d.fail('You drank.');
  },
});
Dare.add('turned', {
  name: 'Turn two blows',
  text: () => 'Parry, or roll at the last instant, twice before the last foe here falls.',
  short: 'You did not turn two blows in time.',
  pay: 1.3,
  start(d) {
    d.n2 = 0;
    d.show = '0 of 2';
  },
  slip(d) {
    d.n2 = min(2, d.n2 + 1);
    d.show = d.n2 + ' of 2';
  },
  end: d => d.n2 >= 2,
});
Dare.add('chain', {
  name: 'One on the chain',
  text: () => 'Kill at least one foe here with the thrown anchor, or with a foe swung on its chain.',
  short: 'Nobody fell to the chain.',
  pay: 1.1,
  start: d => (d.show = '0 of 1'),
  kill(d) {
    const p = G.player;
    if (!p.cast.on && p.state !== 'castR' && !Flail.striking && !Load.striking) return;
    d.did = true;
    d.show = 'done';
  },
  end: d => d.did,
});
Dare.add('above', {
  name: 'From above',
  text: () => 'Something hangs over this room. Bring it down, and let it kill at least one foe.',
  short: 'None died by it.',
  pay: 1.2,
  can: n => !!Load.in(n), // it is placed before the dare is chosen (src/world/life.js)
  able: n => !!(Load.in(n) || 0).hook,
  start: d => (d.show = '0 of 1'),
  kill(d) {
    if (!Load.striking) return;
    d.did = true;
    d.show = 'done';
  },
  end: d => d.did,
});
Dare.add('heavy', {
  name: 'Heavy hands',
  text: () => 'Use only heavy strikes. You may still throw the anchor, and shove with the lantern.',
  pay: 1.2,
  hit(d, e) {
    if (!e.heavy && !/^cast|^SH$|^swung$|^thrown$/.test(e.move)) d.fail('That was a light blow.');
  },
});
Dare.add('together', {
  name: 'All in one breath',
  text: d => `Once one falls, the rest must follow within ${d.limit} seconds.`,
  pay: 1.4,
  can: (n, c) => n.foes.length >= 2 && n.foes.length <= 4 && c <= 6,
  start(d) {
    d.limit = 4 + 3 * d.cost;
  },
  tick(d, dt) {
    if (d.all.every(Dare.up)) return;
    d.since = (d.since || 0) + dt;
    d.show = max(0, Math.ceil(d.limit - d.since)) + 's';
    if (d.since > d.limit) d.fail('They fell too far apart.');
  },
});
Save.part('dares', {
  save: () => ({ won: Dare.won }),
  load(o) {
    Dare.end('gone');
    Dare.won = max(0, (o && o.won) | 0);
  },
  fresh() {
    Dare.end('gone');
    Dare.won = 0;
  },
});
Bus.on('frame', t => Dare.tick(t.dt));
Bus.on('hit', e => Dare.tell('hit', e));
Bus.on('hurt', e => Dare.tell('hurt', e));
Bus.on('slip', e => Dare.tell('slip', e));
Bus.on('parry', e => Dare.tell('slip', e));
Bus.on('kill', e => Dare.on && Dare.on.all.includes(e.foe.spot) && Dare.tell('kill', e));
Bus.on('death', () => Dare.end('lost', ''));
for (const ev of ['rest', 'region', 'arrive', 'title']) Bus.on(ev, () => Dare.end('gone'));
