// ───────────────────────── story: what counts as a moment ─────────────────────────
// Listens to the Bus, watches the player, and turns what happens into Story.moment(name). Nothing here knows any words.
Object.assign(Story, {
  // different seats have different names for the same keeper
  KEEPER: {
    abbess: 'abbess',
    ondrel: 'abbess',
    saintebb: 'ebb',
    vael: 'sisters',
    vesper: 'sisters',
    twolight: 'sisters',
    bellfoundress: 'tamsin',
    deaconmarrow: 'marrow',
    marrowdeacon: 'marrow',
  },
  LAIR: { shoal: 'abbess', parish: 'ebb', kelp: 'sisters', vents: 'tamsin', ossuary: 'marrow', unsounded: 'unsounded' },
  // fathoms: where a region begins and ends. The three soundings take the next free stretch, in whatever order they come
  DEEP: { shoal: [1, 9], stair: [10, 10], bight: [61, 61], ossuary: [62, 90], unsounded: [91, 99] },
  LEGS: [
    [12, 24],
    [25, 38],
    [39, 58],
  ],
  fresh() {
    Object.assign(this, {
      F: {},
      H: {},
      S: {},
      at: {},
      said: {},
      busy: 0,
      depth: 0,
      sameSpot: 0,
      fell: null,
    });
    this.depart();
  },
  // Travel and respawning replace the people and lights we were watching.
  // Keep the history and the silence after the cut, even across a save.
  depart() {
    this.drop();
    this.resetWatch();
  },
  resetWatch() {
    if (this.F.hushed && this.F.hushed !== 'cut') this.set('hushed', 0);
    Object.assign(this, { calm: 9, loud: 0, quiet: 0, act2: 0, hurtBy: null });
    this.w = { flask: null, still: 0, chat: 40, low: 0, talk: 0, fight: null, fork: null, walkT: 0, notice: 30, first: 0 };
  },
  idOf(f) {
    const id = (f && (f.story || (f.spot && f.spot.id) || (f.def && f.def.id) || f.kindName)) || '';
    return this.KEEPER[id] || id;
  },
  which: f => (f.K && f.K.key) || f.who, // which of the fourteen
  // ───── fathoms
  leg(id) {
    if (this.DEEP[id]) return this.DEEP[id];
    let i = this.F['leg.' + id];
    if (!i) this.set('leg.' + id, (i = ['parish', 'kelp', 'vents'].filter(k => this.F['leg.' + k]).length + 1));
    return this.LEGS[min(i, 3) - 1];
  },
  // k: how far through the region, 0 to 1
  sound(k, region = G.region) {
    const [a, b] = this.leg(region),
      d = floor(a + (b - a) * sat(k));
    if (d <= (this.depth || 0)) return;
    this.depth = d;
    // Keep the plot markers in this stretch. The last mark before the
    // Bight falls between two regions. Don't replay old depths on arrival.
    const first = region === 'bight' ? 60 : a,
      all = this.M.count || [],
      // she never goes back to a depth she has passed, and never calls out one that is well behind him
      past = all.reduce((m, l) => (this.H[l.id] && l.at >= first && l.at <= d ? max(m, l.at) : m), 0),
      c = all.filter(l => l.at >= first && l.at <= d && l.at > past && (l.must || l.at > d - 3) && this.fits(l)).sort((x, y) => x.at - y.at);
    for (const l of c.filter((l, i) => l.must || i === c.length - 1).slice(-3))
      this.queue([l], {
        // The welcome at the Bight calls sixty-one. Say sixty first.
        pri: region === 'bight' ? 9 : l.pri,
        ttl: l.must ? 150 : 25,
        valid: () => l.must || this.depth === d,
      });
  },
  // rooms seen, of the rooms there will have been by the end of the region's chain
  through() {
    const c = (Regions.get(G.region) || {}).chain || [12],
      n = c.reduce((s, x) => s + (typeof x === 'string' ? 1 : Array.isArray(x) ? (x[0] + x[1]) / 2 : +x || 0), 0);
    return (this.F['rooms.' + G.region] || 0) / max(4, n);
  },
  // who she is, where you are and what you are here for. Whatever a fight, a death, a closed game or the current kept you from hearing is
  // still to come, until the Sounding Stair, where she says it again with the arches in front of you
  brief(wait) {
    const early = () => G.region === 'shoal' && !this.F['been.stair'] && !(Shoal.arena && !G.slain.ondrel);
    return early() && this.moment('begin', { wait, pri: 8, ttl: 240, valid: early });
  },
  // ───── watching the player, a few times a second
  watch(dt) {
    const w = this.w,
      p = G.player;
    if (G.mode !== 'play' || G.moving || !p || p.dead || this.busy) return;
    // Clear obsolete warnings, but let a recorded lesson finish once it starts.
    const r = this.run;
    if (r?.valid && ['low', 'empty', 'passed'].includes(r.lines[0].on) && !r.valid()) this.stop();
    w.low -= dt;
    // the weight a keeper leaves, if the fight has not handed it over itself
    if (w.due && !this.run && !G.cut && (w.due.t -= dt) < 0) {
      const id = w.due.id;
      w.due = null;
      if (!this.F[id]) Bus.emit('pickup', { item: id });
    }
    for (const f of G.foes) if (f.seen > 0 && f.state !== 'sleep' && !f.dormant && !f.dead) this.noticed(f);
    if (p.state === 'roll' && w.state !== 'roll') this.more('rolls');
    w.state = p.state;
    // the flask
    if (w.flask !== null && p.flask < w.flask) {
      if (w.fight) w.fight.sips++;
      if (!p.flask) this.moment('empty', { valid: () => !p.flask });
      else if (!this.H['isa.drink.1'] || this.dice.next() < 0.3) this.moment('drink', { ttl: 3 });
    }
    w.flask = p.flask;
    // a fight, from first to last
    if (G.combat) {
      w.fight = w.fight || { t: 0, hp: 1, sips: 0, kills: 0 };
      w.fight.t += dt;
      w.fight.hp = min(w.fight.hp, p.hp / p.maxHp);
      if (G.bossF && (w.talk -= dt) < 0) {
        w.talk = this.dice.rnd(15, 24);
        this.moment(`boss:${this.idOf(G.bossF)}:talk`, { foe: G.bossF, pri: 6, ttl: 3 });
      }
    } else if (w.fight && this.calm > 1.4) {
      const f = w.fight;
      w.fight = null;
      if (f.kills && !f.great && (f.hp < 0.34 || f.sips > 1 || f.kills > 3)) this.moment('won', { wait: 0.8 });
    }
    this.lamps(p, w);
    if ((w.first -= dt) < 0) {
      w.first = 0.4;
      this.firsts();
    }
    if (this.onShoal()) this.shoal(p, w);
    this.idle(dt, w, p);
  },
  // The finer points of the game: how to tell that one has come up, and for how many seconds after that it is still worth explaining. She
  // explains each once, the first time (first:<name> in text_isaude.js). Most put a notice on the screen in the same moment, which waits until
  // she has finished
  FIRSTS: {
    rally: [25, () => G.did.rally],
    slip: [25, () => G.did.slip],
    whirl: [25, () => G.did.whirl],
    swing: [25, () => G.did.hauls > 2 && !G.did.flung],
    dare: [9, () => G.did.dares],
    load: [9, () => G.did.loads],
    ambush: [4, () => G.did.ambush],
    lost: [7, () => G.did.lostHim],
    wild: [9, () => G.did.wild],
    fright: [7, () => G.did.wildFright],
    bell: [5, () => G.did.belled],
    oil: [9, () => G.did.oil],
    hurl: [25, () => G.did.smashed > 2 && !G.did.hurled],
    oiled: [6, () => G.did.oiled],
    thrown: [9, () => G.did.hurledAt > 1],
    oiledHim: [6, () => G.did.oiledHim],
    mould: [9, () => G.did['broke.mould']],
    marked: [9, () => Traits.ids().some(id => G.did['trait.' + id])],
    restless: [240, () => !!Restless.now[G.region]], // it comes up while he is still sitting by the beacon
    fish: [3, () => Story.quiet > 9 && Story.peace() && Fish.swarms.some(s => s.schools.some(g => !g.lost && dist2([g.cx, 0, g.cz], G.player.pos) < 7))],
  },
  firsts() {
    const w = this.w;
    if (G.mode !== 'play' || !G.player || G.player.dead) return;
    const fresh = !w.firsts;
    w.firsts = w.firsts || new Set(Object.keys(this.FIRSTS));
    for (const k of w.firsts) {
      const [ttl, now] = this.FIRSTS[k];
      if (!now()) continue;
      w.firsts.delete(k);
      // whatever had come up before he got here is not news. Neither is anything to somebody who has turned the hints off
      if (!fresh && Opt.get('hints')) this.moment('first:' + k, { ttl, notice: 1 });
    }
  },
  // you stood by a cold lamp and went on without lighting it
  lamps(p, w) {
    const b = w.lamp;
    if (b) {
      if (b.on || !G.beacons.includes(b)) w.lamp = null;
      else if (dist2(b.p, p.pos) > 15) {
        w.lamp = null;
        this.moment('passed', { ttl: 8, valid: () => !b.on && G.beacons.includes(b) && dist2(b.p, p.pos) > 12 });
      }
    } else w.lamp = G.beacons.find(q => !q.on && dist2(q.p, p.pos) < 5.5);
  },
  // the fixed first level, by how far along the road you are
  onShoal() {
    return G.region === 'shoal' && !Shoal.beyond && (!World.node || World.node.kind === 'base');
  },
  shoal(p, w) {
    const z = p.pos[2];
    this.sound((z - 4) / 84);
    // The player is standing still through Ondrel's descent.
    if (Shoal.met && Shoal.arena && !Shoal.fight && !this.F['met.abbess'] && Shoal.ondrel && !G.slain.ondrel) {
      this.set('met.abbess');
      this.moment('boss:abbess:intro', { wait: 8.4, foe: Shoal.ondrel.foe, ttl: 9 });
    }
    // A player can stop here while the opening lines are still playing.
    if (z > 1.5 && z < 9 && !this.H['isa.teach.lamp']) {
      const b = G.beacons.find(q => q.id === 'shoal.first');
      const nearby = () => b && !b.on && dist2(b.p, p.pos) < 6 && this.onShoal();
      if (nearby()) this.moment('teach:lamp', { ttl: 6, valid: nearby });
    }
    if (z === w.z) return;
    w.z = z;
    for (const l of this.M.walk || []) if (z > l.z && z < l.z + 9 && !G.bossF && this.fits(l))
      this.queue([l], {
        ttl: 7,
        valid: () => this.onShoal() && !G.cut && !G.bossF && p.pos[2] > l.z && p.pos[2] < l.z + 9 &&
          (!l.near || G.foes.some(f => !f.dead && !f.gone && this.idOf(f) === l.near)), // she must not point out somebody who has just fallen
      });
    const singing = () => G.combat && G.foes.filter(f => G.awake(f) && this.idOf(f) === 'chorister').length > 1;
    if (singing()) this.moment('shoal:two', { ttl: 3, valid: singing });
    // Who Ondrel is, and what she has against a lantern, takes two lines. They have to be over before the wall of water in front of her door
    if (z > 59 && z < 72 && !G.slain.ondrel && G.slain.hermit)
      this.moment('boss:abbess:before', { wait: 1.5, ttl: 16, valid: () => !G.cut && !Shoal.arena && p.pos[2] > 56 });
    if (G.did.lv && G.lev && !this.F.lev) {
      this.set('lev');
      const passing = G.lev;
      this.moment('leviathan', { wait: 1.2, valid: () => G.lev === passing });
    }
  },
  // standing still, or a long time with nothing said
  idle(dt, w, p) {
    w.still = (p.sp || 0) > 0.3 ? 0 : w.still + dt;
    w.chat -= dt;
    w.notice -= dt;
    if (this.run || this.calm < 5 || G.cut || this.quiet < 12) return;
    if (w.notice < 0) {
      w.notice = 12;
      if (this.moment('notice', { ttl: 4 })) return;
    }
    if (w.still > 13 && w.chat < 0) {
      w.chat = this.dice.rnd(45, 85);
      w.still = 0;
      this.moment('tug');
    } else if (this.quiet > 75 && w.chat < 0) {
      w.chat = this.dice.rnd(60, 120);
      this.moment(this.dice.next() < 0.35 ? 'hum' : 'tug') || this.moment('tug');
    }
  },
  // would he ask her to talk? Not while she is talking, or has only just stopped
  wouldAsk() {
    return !this.run && this.quiet > 3;
  },
  // two pulls on the line, from the hero’s own hands: talk to me. She answers, unless she has only just been talking
  tugged() {
    if (this.F.hushed) {
      if (this.F.hushed !== 'cut') return; // there are times she will not answer
      this.set('hushed', 0);
      this.moment('cut:late', { wait: 1.2 });
      this.moment('enter:' + G.region, { wait: 9 }); // what she would have said at the door
      return;
    }
    if (this.quiet > 4 && !(this.clock - this.w.pulled < 8)) {
      this.w.pulled = this.clock;
      this.w.chat = this.dice.rnd(40, 70);
      // The first time she says what two pulls mean, and then goes on to what she has to tell. With all her news told, she still answers
      const o = { wait: 0.9, pri: 4, ttl: 24 };
      if (this.moment('pull', o)) this.moment('tug', o);
      else this.moment('tug', o) || this.moment('pull:again', o);
    }
  },
  // ───── a new place, a room
  arrived(id) {
    const been = this.F['been.' + id];
    this.set('been.' + id);
    // Older saves recorded the Stair visit on a room in the Shoal. A
    // player may have saved in another region after visiting it.
    if (!this.F['been.stair']) {
      const stair = World.realms?.shoal?.nodes.find(n => n.tpl === 'shoal.stair');
      if (stair && (stair.been || this.F['room.shoal.' + stair.id])) this.set('been.stair');
    }
    this.act2 = 0;
    // you walked away from the end of the line without answering: she says nothing more until you pull twice
    if (this.F.cut && id !== 'bight' && !this.H['isa.cut.two'] && !this.H['isa.cut.late']) this.set('hushed', 'cut');
    if (id !== 'shoal') this.sound(0);
    if (been) return;
    // straight in open country: who she is, and what he is down here for, comes first
    const straight = G.did.straight === id && id !== G.START && !this.H['isa.land.1'];
    if (straight) {
      for (const k of ['isa.begin.1', 'isa.begin.2', 'isa.begin.4', 'isa.begin.6']) this.H[k] = this.H[k] || 1;
      this.moment('begin:land', { wait: 2.6, pri: 8, ttl: 240 });
    }
    this.moment('enter:' + id, straight ? { wait: 4, ttl: 240 } : { wait: 2.6 });
  },
  entered(n) {
    // Connecting paths already count as leaving the previous room.
    this.cancelCue(l => /^(room:|kind:|overheard$|back$|enter:stair$|fork$|notme$)/.test(l.on) || (n?.kind !== 'lair' && /^boss:.*:before$/.test(l.on)));
    if (n?.kind !== 'base') this.cancelCue(l => ['walk', 'shoal:two', 'teach:lamp', 'leviathan', 'kill:chorister'].includes(l.on));
    if (n?.tpl !== 'shoal.stair') this.cancelCue(l => l.id === 'isa.count.10');
    const odd = this.w.odd;
    if (odd?.taken && n?.seed === odd.id) odd.in = 1;
    else if (odd && odd.in) {
      this.w.odd = null;
      if (this.F.hushed === 'odd') this.set('hushed', 0);
      this.moment('notme:out', { wait: 2.5 });
    }
    if (!n || n.kind === 'way') return;
    const room = n.room || n.tpl,
      k = `room.${G.region}.${n.id === undefined ? room : n.id}`,
      last = this.at[k];
    this.at[k] = this.clock;
    if (room === 'shoal.stair' && !this.F['been.stair']) {
      this.set('been.stair');
      if (!this.F[k] && !this.F.cut && !this.flag('leads')) this.moment('enter:stair', { wait: 1.5, ttl: 8 });
    }
    // A keeper's fight begins a few steps behind the door. Who it is has to be said in the room before, once that is quiet
    const r = World.realm;
    if (n.slot >= 0 && Rooms.defs[r?.slots?.[n.slot + 1]]?.kind === 'lair' && !r.nodes.some(m => m.kind === 'lair' && m.flags?.fallen))
      this.moment(`boss:${this.LAIR[G.region]}:before`, { wait: 3, ttl: 300 });
    // What a room is can be told after the fight in it. What to look out for there (warn: 1) can't
    const spoke = this.moment('room:' + room, { wait: 1, ttl: this.M['room:' + room]?.[0].warn ? 9 : 75 });
    if (this.F[k]) {
      if (!(this.clock - last < 240) && this.dice.next() < 0.3) this.moment('back', { wait: 1 });
      return;
    }
    this.F[k] = 1;
    this.more('rooms.' + G.region);
    if (room === 'shoal.stair') this.sound(0, 'stair');
    else if (n.kind !== 'base') this.sound(this.through());
    if (!spoke) this.moment('kind:' + n.kind, { wait: 3, ttl: 12 });
    if (n.kind === 'quiet' && this.dice.next() < 0.5) this.moment('overheard', { wait: 5, ttl: 14, pri: 3 });
  },
  decided(n) {
    if (!n || n.kind === 'way') return;
    this.set('chart.new', 1);
    this.more('lit');
    // Streaming may finish an unrelated side room during the preview
    // or while the chosen road is loading. Seeds may be zero.
    if (this.w.fork == null) {
      if (G.mode === 'play' && !G.moving && !World.fork && this.dice.next() < 0.22) this.moment('lit', { wait: 2.5, ttl: 8 });
      return;
    }
    if (n.seed !== this.w.fork) return;
    this.w.fork = null;
    const odd = this.w.odd;
    if (odd && !odd.taken) {
      odd.taken = n.seed === odd.id;
      if (odd.taken) this.set('hushed', 'odd');
      else {
        this.w.odd = null;
        this.moment('notme:passed', { wait: 18, ttl: 60 });
      }
    }
    if (!this.H['isa.chose.1'] || this.dice.next() < 0.4) this.moment('chose', { wait: 4, ttl: 12 });
  },
  // the silt offers. Once, after the cut, one of three is not hers
  forked(d) {
    const o = d.options || [];
    this.cancelCue(l => l.on === 'lit' || l.on === 'chose' || l.on === 'notme:passed');
    if (this.F.cut && o.length > 2 && o[1].id !== undefined && this.moment('notme', { wait: 1.5, ttl: 15 })) this.w.odd = { id: o[1].id };
    else this.moment('fork', { wait: 1, ttl: 12 });
  },
  headingClosed({ chosen }) {
    this.cancelCue(l => l.on === 'fork' || l.on === 'notme');
    this.w.fork = chosen ?? null;
    if (this.w.odd && !this.w.odd.taken && (chosen == null || !this.H['isa.x.notme.1'])) this.w.odd = null;
  },
  // ───── keepers
  great({ foe, phase, n }) {
    const id = this.idOf(foe),
      o = { foe };
    this.w.talk = 12;
    if (this.w.fight) this.w.fight.great = 1;
    if (phase === 'start') {
      this.act2 = 0;
      this.cancelCue(l => l.on === `boss:${id}:before` || l.on === 'resume');
      if (this.run?.lines[this.run.i]?.calm) this.giveWay();
      // Skipping a descent also skips the wait for the keeper to land.
      const intro = this.wait.find(r => r.lines[0].on === `boss:${id}:intro`);
      if (intro) intro.hold = 0;
      this.drop(8);
      this.more('tries.' + id);
      if (this.F['tries.' + id] > 1) {
        this.moment(`boss:${id}:again`, { ...o, wait: 0.5 });
        return;
      }
      this.moment(`boss:${id}:intro`, o);
      this.moment(`boss:${id}:start`, o);
    }
    if (phase === 'phase') {
      this.act2 = n || 2;
      this.cancelCue(l => /^boss:.*:(intro|start|again)$/.test(l.on) || l.on === 'ebb:down');
      this.drop(8);
      this.moment(`boss:${id}:phase${n > 2 ? n - 1 : ''}`, o);
    }
    if (phase === 'end') {
      // The journey awards the weight before this listener runs.
      this.cancelCue(l => !/^(pickup:lead\.|leads:)/.test(l.on));
      this.set('fell.' + id);
      this.act2 = 0;
      this.moment(`boss:${id}:end`, o);
      this.brief(10);
      const lead = { ebb: 'lead.parish', sisters: 'lead.kelp', tamsin: 'lead.vents' }[id];
      if (lead && !this.F[lead]) this.w.due = { id: lead, t: 22 };
    }
  },
  killed({ foe }) {
    const id = this.idOf(foe);
    this.more('kills.' + id);
    if (this.w.fight) this.w.fight.kills++;
    if (id === 'hollow' && this.which(foe) === 'perrin') return; // Kit has his own farewell when the armour falls.
    if (id !== 'chorister' || this.onShoal()) this.moment('kill:' + id, { wait: 1.2 });
  },
  noticed(f) {
    const id = this.idOf(f);
    // Meeting any of the other thirteen must not hide Kit's identity.
    if (id === 'hollow' && this.which(f) === 'perrin') {
      if (!this.F['seen.kit']) {
        this.set('seen.hollow');
        this.set('seen.kit');
        this.cancelCue(l => l.on === 'bight:creak');
        this.moment('see:kit', { ttl: 8 });
      }
      return;
    }
    if (this.F['seen.' + id]) return;
    this.set('seen.' + id);
    this.moment('see:' + id, { ttl: 6, valid: () => !f.dead && !f.gone && !f.dormant });
  },
  died() {
    const p = G.player.pos.slice(),
      f = this.fell;
    this.sameSpot = f && f.region === G.region && dist2(f.p, p) < 9 ? 1 : 0;
    this.fell = { region: G.region, p };
    this.drop();
    const by = this.hurtBy && this.clock - this.hurtBy.t < 3 ? this.hurtBy.f : null;
    if (by) this.more('by.' + this.idOf(by));
    if (G.bossF) this.moment(`boss:${this.idOf(G.bossF)}:kill`, { foe: G.bossF, wait: 1.6, ttl: 6 });
  },
  // the coat has fallen in with nothing in it, and a notebook is left
  leave(who, foe) {
    const b = HOLLOW_BOOK[who];
    if (!b || !foe || !foe.pos) return;
    G.offer({
      p: foe.pos.slice(),
      r: 2.4,
      text: 'Read the last page',
      run: () =>
        this.paper({
          id: 'last.' + who,
          kind: 'page',
          title: who === 'last' ? 'The last page of a notebook with no name in it' : `The last page of ${b.name}’s notebook`,
          text: b.last,
        }),
    });
  },
  got(item, seed, kind) {
    const id = item && (item.id || item);
    if (!id) return;
    if (id === '*') {
      this.relic(seed);
      return;
    }
    // The rope collar is equipment. Wick alone can read the name in the coat.
    if (id !== 'collar' || kind !== 'sinker') this.set(id);
    if (/^page\./.test(id)) this.page(id);
    if (/^lead\./.test(id)) {
      // Leave the keeper's last words first.
      // The home bell counts only the first two. The Foundry's weight has nothing to add until all three are in hand.
      const count = () => (this.flag('leads') > 2 ? 3 : (this.F['lead.parish'] ? 1 : 0) + (this.F['lead.kelp'] ? 1 : 0)), n = count();
      this.moment('pickup:' + id, { wait: 4 });
      if (n && (id !== 'lead.vents' || n > 2)) this.moment('leads:' + n, { wait: 9, valid: () => count() === n });
    } else this.moment('pickup:' + id, { wait: 0.8 });
    if (kind === 'sinker' && Opt.get('hints')) this.moment('first:sinker', { wait: 2.5, ttl: 20 });
  },
});
// something precious, and the room did not say what: a sinker that belongs to this region, or if they are all found, nacre
Story.relic = function (seed) {
  if (typeof Growth === 'undefined' || typeof Sinkers === 'undefined') return;
  // The same unopened cache, with the same inventory, gives the same
  // sinker even if the game was quit or its particles used extra randomness.
  const free = Sinkers.where(s => !s.found && !Growth.own.includes(s.id) && (s.where === G.region || s.where === 'any')),
    here = free.filter(s => s.where === G.region),
    pool = here.length ? here : free,
    s = seed === undefined ? pool[floor(random() * pool.length)] : new Chance(seed).pick(pool);
  if (s) Growth.give(s.id);
  else Growth.earn(90);
};
Story.fresh();
{
  const S = Story,
    on = (ev, f) => Bus.on(ev, d => f.call(S, d || {}));
  let acc = 0;
  on('frame', d => {
    const raw = (d && d.raw) || 0.016;
    S.tick(raw);
    if ((acc += raw) > 0.2) {
      S.watch(acc);
      acc = 0;
    }
  });
  on('begin', d => {
    if (d.fresh) return d.to ? null : S.brief(8.6);
    S.moment('resume', { wait: 3 });
    S.brief(9);
  });
  on('region', d => S.arrived(d.id));
  on('room', d => S.entered(d.node));
  on('lit', d => S.decided(d.node));
  on('heading', S.forked);
  on('headingClosed', S.headingClosed);
  on('boss', S.great);
  on('kill', S.killed);
  on('hurt', d => {
    const p = G.player;
    S.hurtBy = { f: d.by, t: S.clock };
    if (d.dmg > 24) S.loud = max(S.loud, 0.7);
    if (d.by && S.idOf(d.by) === 'ebb') S.bark('ebb', 'hit', { foe: d.by });
    if (p.hp > 0 && p.hp / p.maxHp < 0.3 && S.w.low < 0) {
      S.w.low = 26;
      S.moment('low', { wait: 0.4, ttl: 3, valid: () => !p.dead && !p.healT && p.hp > 0 && p.hp < p.maxHp * 0.3 });
    }
  });
  on('parry', () => {
    S.more('parries');
    S.loud = max(S.loud, 0.6);
  });
  on('riposte', () => (S.loud = max(S.loud, 1.5)));
  for (const ev of ['kindle', 'rest']) on(ev, () => {
    S.w.lamp = null;
    S.cancelCue(l => ['teach:lamp', 'passed', 'teach:heal', 'low', 'empty'].includes(l.on));
  });
  on('kindle', () => {
    S.more('lamps');
    S.moment('kindle', { wait: 1.0 });
  });
  on('rest', () => S.dice.next() < 0.7 && S.moment('rest', { wait: 2 }));
  on('death', S.died);
  on('respawn', () => {
    S.cancelCue(l => /^boss:.*:kill$/.test(l.on));
    S.resetWatch();
    S.moment('again', { wait: 1.5, ttl: 6 });
    S.brief(5);
  });
  on('pickup', d => S.got(d.item, d.seed, d.kind));
  on('teach', ({ what }) => {
    const h = UI.T[what];
    if (h) S.moment('teach:' + what, {
      ttl: 5,
      // The move check advances the movement counter and belongs to UI.tutor.
      valid: () => UI.hintNow === what && !G.player.dead && !G.cut && h.on() && (what === 'move' || !h.ok()),
    });
  });
  on('nacre', () => S.moment('teach:nacre', { wait: 2.5, ttl: 20 }));
  on('toll', d => d.phase === 'start' && Opt.get('hints') && S.moment('first:toll', { wait: 0.5, ttl: 8 }));
  on('ownlight', () => S.moment('first:ownlight', { wait: 0.8, ttl: 8 }));
  on('growth', d => S.moment('growth:' + d.stat, { wait: 1 }));
  on('tug', S.tugged);
  on('hollow', d => {
    if (d.phase === 'laid') {
      S.set('laid.' + d.who);
      S.set('page.hollow.' + d.who);
      if (d.who === 'rafe') S.set('hushed', 0);
      S.moment(d.who === 'perrin' ? 'kill:kit' : 'laid:' + d.who, { wait: 1 });
      S.leave(d.who, d.foe);
    }
    // Kit, far off, before you can see: three pulls
    if (d.phase === 'tug' && d.who === 'perrin' && !S.F['seen.kit']) S.moment('bight:creak', { wait: 1.5 });
    if (d.phase === 'met' && d.who === 'perrin') S.noticed(d.foe);
    // she does not talk while you fight the one who left
    if (d.phase === 'met' && d.who === 'rafe') {
      S.drop(10);
      S.set('hushed', 'rafe');
    }
  });
  on('ebb', d => {
    const foe = d.foe || G.bossF;
    if (d.at === 'cut') {
      S.more('ebb.cuts'); // career total, not the number of chains in this attempt
      const cuts = foe?.cuts;
      if (cuts) S.moment('ebb:cut:' + cuts, { foe, valid: () => !foe.dead && foe.cuts === cuts });
    } else S.moment('ebb:' + d.at, { foe });
  });
  on('restart', () => S.fresh());
}
