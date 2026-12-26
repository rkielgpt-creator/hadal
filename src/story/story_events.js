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
      wait: [],
      run: null,
      busy: 0,
      depth: 0,
      calm: 9,
      loud: 0,
      quiet: 0,
      act2: 0,
      sameSpot: 0,
      fell: null,
    });
    this.w = { flask: null, still: 0, chat: 40, low: 0, talk: 0, fight: null, fork: null, walkT: 0, notice: 30 };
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
  sound(k) {
    const [a, b] = this.leg(G.region),
      d = floor(a + (b - a) * sat(k));
    if (d <= (this.depth || 0)) return;
    this.depth = d;
    // the nearest number she has something to say at; and those that carry the plot, even if you went past them in a hurry
    const c = (this.M.count || []).filter(l => l.at <= d && (l.must || l.at > d - 5) && this.fits(l)).sort((x, y) => x.at - y.at);
    for (const l of c.filter((l, i) => l.must || i === c.length - 1).slice(-3)) this.queue([l], { ttl: l.must ? 150 : 25 });
  },
  // rooms seen, of the rooms there will have been by the end of the region's chain
  through() {
    const c = (Regions.get(G.region) || {}).chain || [12],
      n = c.reduce((s, x) => s + (typeof x === 'string' ? 1 : Array.isArray(x) ? (x[0] + x[1]) / 2 : +x || 0), 0);
    return (this.F['rooms.' + G.region] || 0) / max(4, n);
  },
  // ───── watching the player, a few times a second
  watch(dt) {
    const w = this.w,
      p = G.player;
    if (G.mode !== 'play' || !p || p.dead || this.busy) return;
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
      if (!p.flask) this.moment('empty');
      else if (!this.H['isa.drink.1'] || random() < 0.3) this.moment('drink', { ttl: 3 });
    }
    w.flask = p.flask;
    // a fight, from first to last
    if (G.combat) {
      w.fight = w.fight || { t: 0, hp: 1, sips: 0, kills: 0 };
      w.fight.t += dt;
      w.fight.hp = min(w.fight.hp, p.hp / p.maxHp);
      if (G.bossF && (w.talk -= dt) < 0) {
        w.talk = 15 + random() * 9;
        this.moment(`boss:${this.idOf(G.bossF)}:talk`, { foe: G.bossF, pri: 6, ttl: 3 });
      }
    } else if (w.fight && this.calm > 1.4) {
      const f = w.fight;
      w.fight = null;
      if (f.kills && !f.great && (f.hp < 0.34 || f.sips > 1 || f.kills > 3)) this.moment('won', { wait: 0.8 });
    }
    this.lamps(p, w);
    if (G.region === 'shoal') this.shoal(p, w);
    this.idle(dt, w, p);
  },
  // you stood by a cold lamp and went on without lighting it
  lamps(p, w) {
    const b = w.lamp;
    if (b) {
      if (b.on) w.lamp = null;
      else if (dist2(b.p, p.pos) > 15) {
        w.lamp = null;
        this.moment('passed', { ttl: 8 });
      }
    } else w.lamp = G.beacons.find(q => !q.on && dist2(q.p, p.pos) < 5.5);
  },
  // the fixed first level, by how far along the road you are
  shoal(p, w) {
    const z = p.pos[2];
    this.sound((z - 4) / 84);
    if (z === w.z) return;
    w.z = z;
    for (const l of this.M.walk || []) if (z > l.z && z < l.z + 9 && this.fits(l)) this.queue([l], { ttl: 7 });
    if (G.combat && G.foes.filter(f => G.awake(f) && this.idOf(f) === 'chorister').length > 1) this.moment('shoal:two', { ttl: 3 });
    if (z > 1.5 && z < 9 && G.beacons[0] && !G.beacons[0].on) this.moment('teach:lamp', { ttl: 6 });
    if (z > 65 && z < 72 && G.beacons[1] && G.beacons[1].on) this.moment('boss:abbess:before', { wait: 4, ttl: 12 });
    if (G.did.lv && !this.F.lev) {
      this.set('lev');
      this.moment('leviathan', { wait: 1.2 });
    }
    if (Shoal.met && !this.F['met.abbess'] && Shoal.ondrel) {
      this.set('met.abbess');
      this.moment('boss:abbess:intro', { wait: 8.4, foe: Shoal.ondrel.foe, ttl: 9 });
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
      w.chat = 45 + random() * 40;
      w.still = 0;
      this.moment('tug');
    } else if (this.quiet > 75 && w.chat < 0) {
      w.chat = 60 + random() * 60;
      this.moment(random() < 0.35 ? 'hum' : 'tug') || this.moment('tug');
    }
  },
  // two pulls on the line, from the hero’s own hands
  tugged() {
    if (this.F.hushed) {
      if (this.F.hushed !== 'cut') return; // there are times she will not answer
      this.set('hushed', 0);
      this.moment('cut:late', { wait: 1.2 });
      this.moment('enter:' + G.region, { wait: 9 }); // what she would have said at the door
      return;
    }
    if (this.quiet > 4 && this.w.chat < 25) {
      this.w.chat = 40 + random() * 30;
      this.moment('tug', { wait: 0.9, pri: 4 });
    }
  },
  // ───── a new place, a room
  arrived(id) {
    const been = this.F['been.' + id];
    this.set('been.' + id);
    this.act2 = 0;
    // you walked away from the end of the line without answering: she says nothing more until you pull twice
    if (this.F.cut && id !== 'bight' && !this.H['isa.cut.two'] && !this.H['isa.cut.late']) this.set('hushed', 'cut');
    if (id !== 'shoal') this.sound(0);
    if (!been) this.moment('enter:' + id, { wait: 2.6 });
  },
  entered(n) {
    if (!n || n.kind === 'way') return;
    const odd = this.w.odd;
    if (odd && n.seed === odd.id) odd.in = 1;
    else if (odd && odd.in) {
      this.w.odd = null;
      this.set('hushed', 0);
      this.moment('notme:out', { wait: 2.5 });
    }
    const room = n.room || n.tpl,
      k = `room.${G.region}.${n.id === undefined ? room : n.id}`,
      last = this.at[k];
    this.at[k] = this.clock;
    const spoke = this.moment('room:' + room, { wait: 1, ttl: 9 });
    if (this.F[k]) {
      if (!(this.clock - last < 240) && random() < 0.3) this.moment('back', { wait: 1 });
      return;
    }
    this.F[k] = 1;
    this.more('rooms.' + G.region);
    this.sound(this.through());
    if (!spoke) this.moment('kind:' + n.kind, { wait: 3, ttl: 12 });
    if (n.kind === 'lair') this.moment(`boss:${this.LAIR[G.region]}:before`, { wait: 0.6 });
    if (n.kind === 'quiet' && random() < 0.5) this.moment('overheard', { wait: 5, ttl: 14, pri: 3 });
  },
  decided(n) {
    if (!n || n.kind === 'way') return;
    const odd = this.w.odd;
    if (odd && !odd.taken) {
      odd.taken = n.seed === odd.id;
      if (odd.taken) this.set('hushed', 'odd');
      else {
        this.w.odd = null;
        this.moment('notme:passed', { wait: 18, ttl: 60 });
      }
    }
    this.set('chart.new', 1);
    this.more('lit');
    if (this.w.fork) {
      this.w.fork = null;
      if (!this.H['isa.chose.1'] || random() < 0.4) this.moment('chose', { wait: 4, ttl: 12 });
    } else if (random() < 0.22) this.moment('lit', { wait: 2.5, ttl: 8 });
  },
  // the silt offers. Once, after the cut, one of three is not hers
  forked(d) {
    const o = d.options || [];
    this.w.fork = 1;
    if (this.F.cut && o.length > 2 && o[1].id !== undefined && this.moment('notme', { wait: 1.5, ttl: 15 })) this.w.odd = { id: o[1].id };
    else this.moment('fork', { wait: 1, ttl: 12 });
  },
  // ───── keepers
  great({ foe, phase, n }) {
    const id = this.idOf(foe),
      o = { foe };
    this.w.talk = 12;
    if (this.w.fight) this.w.fight.great = 1;
    if (phase === 'start') {
      this.act2 = 0;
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
      this.drop(8);
      this.moment(`boss:${id}:phase${n > 2 ? n - 1 : ''}`, o);
    }
    if (phase === 'end') {
      this.drop(10);
      this.set('fell.' + id);
      this.act2 = 0;
      this.moment(`boss:${id}:end`, o);
      const lead = { ebb: 'lead.parish', sisters: 'lead.kelp', tamsin: 'lead.vents' }[id];
      if (lead && !this.F[lead]) this.w.due = { id: lead, t: 22 };
    }
  },
  killed({ foe }) {
    const id = this.idOf(foe);
    this.more('kills.' + id);
    if (this.w.fight) this.w.fight.kills++;
    this.moment('kill:' + id, { wait: 1.2 });
  },
  noticed(f) {
    const id = this.idOf(f);
    if (this.F['seen.' + id]) return;
    this.set('seen.' + id);
    if (id === 'hollow' && this.which(f) === 'perrin') this.moment('see:kit', { ttl: 8 });
    else this.moment('see:' + id, { ttl: 6 });
  },
  died() {
    const p = G.player.pos.slice(),
      f = this.fell;
    this.sameSpot = f && f.region === G.region && dist2(f.p, p) < 9 ? 1 : 0;
    this.fell = { region: G.region, p };
    this.drop(10);
    const by = this.hurtBy && this.clock - this.hurtBy.t < 3 ? this.hurtBy.f : null;
    if (by) this.more('by.' + this.idOf(by));
    if (G.bossF) this.moment(`boss:${this.idOf(G.bossF)}:kill`, { foe: G.bossF, wait: 1.6, ttl: 6 });
  },
  // the armour has fallen in with nothing in it, and the sounding book is left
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
          title: who === 'last' ? 'A sounding book. The name has been unpicked' : `${b.name}, sounding book. The last page`,
          text: b.last,
        }),
    });
  },
  got(item, seed) {
    const id = item && (item.id || item);
    if (!id) return;
    if (id === '*') {
      this.relic(seed);
      return;
    }
    this.set(id);
    if (/^page\./.test(id)) this.page(id);
    this.moment('pickup:' + id, { wait: 0.8 });
    if (/^lead\./.test(id)) this.moment('leads:' + this.flag('leads'), { wait: 9 });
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
  on('begin', d => (d.fresh ? S.moment('begin', { wait: 5.4, pri: 10 }) : S.moment('resume', { wait: 3 })));
  on('region', d => S.arrived(d.id));
  on('room', d => S.entered(d.node));
  on('lit', d => S.decided(d.node));
  on('heading', S.forked);
  on('boss', S.great);
  on('kill', S.killed);
  on('hurt', d => {
    const p = G.player;
    S.hurtBy = { f: d.by, t: S.clock };
    if (d.dmg > 24) S.loud = max(S.loud, 0.7);
    if (d.by && S.idOf(d.by) === 'ebb') S.bark('ebb', 'hit', { foe: d.by });
    if (p.hp > 0 && p.hp / p.maxHp < 0.3 && S.w.low < 0) {
      S.w.low = 26;
      S.moment('low', { wait: 0.4, ttl: 3 });
    }
  });
  on('parry', () => {
    S.more('parries');
    S.loud = max(S.loud, 0.6);
  });
  on('riposte', () => (S.loud = max(S.loud, 1.5)));
  on('kindle', () => {
    S.more('lamps');
    S.moment('kindle', { wait: 1.0 });
  });
  on('rest', () => random() < 0.7 && S.moment('rest', { wait: 2 }));
  on('death', S.died);
  on('respawn', () => S.moment('again', { wait: 1.5, ttl: 6 }));
  on('pickup', d => S.got(d.item, d.seed));
  on('teach', d => S.moment('teach:' + d.what, { ttl: 5 })); // the screens show a prompt; she says it as well, once
  on('nacre', () => S.moment('teach:nacre', { wait: 2.5, ttl: 20 }));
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
    if (d.phase === 'tug' && d.who === 'perrin') S.moment('bight:creak', { wait: 1.5 });
    // she does not talk while you fight the one who left
    if (d.phase === 'met' && d.who === 'rafe') {
      S.drop(10);
      S.set('hushed', 'rafe');
    }
  });
  on('ebb', d => {
    if (d.at === 'cut') S.more('ebb.cuts');
    S.moment('ebb:' + d.at + (d.at === 'cut' ? ':' + S.F['ebb.cuts'] : ''), { foe: d.foe || G.bossF });
  });
  on('restart', () => S.fresh());
}
