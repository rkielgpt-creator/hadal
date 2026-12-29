// ───────────────────────── the restless: in a region whose keeper has fallen, somebody comes back up in a room you have already crossed ─────────────────────────
// One at a time in each region. Resting at a beacon lets the next one rise; the chart shows the room, and a course can be laid to it. It is one
// of the region's own creatures, much harder to put down, with a trait, a name and a purse. Creatures join by being in Regions.defs.<id>.foes.
const RESTLESS = [
  'Old Tar Nell', 'Quiet Absalom', 'The Loblolly Boy', 'Salt Piers', 'The Ninth Oar', 'Mother Keel', 'Blind Ezra', 'Corporal Eel', 'Sister Ballast',
  'Tom o’ the Bilge', 'The Paid-Off Man', 'Long Nettle', 'Hob Twice-Drowned', 'The Cook’s Mate', 'Pretty Quill', 'The Last to Jump',
];
const Restless = {
  now: {}, // region → { n: node, seed: of the realm, id: creature, trait, name, rank }
  laid: 0, // to rest, in this descent
  GIFTS: { 2: 'manacle', 6: 'gravechain' },
  spot: null,
  dressed: null,
  C: [1.7, 1.9, 2.3],
  freed: r => (r === 'shoal' ? !!(G.slain.ondrel && (G.did.parish || G.did.kelp || G.did.vents)) : !!G.did[r]),
  pay: rank => 90 + 30 * min(rank, 8),
  // times the life of an ordinary one. Small creatures gain the most: a hollow diver is most of a boss already
  tough: (rank, id) => 1 + (0.7 + 0.15 * min(rank, 8)) * ((ENCOUNTER_COST[id] || 1) > 3 ? 0.45 : (ENCOUNTER_COST[id] || 1) > 1 ? 1.3 : 1.7),
  // the region's own, without the heaviest for the first two: whoever has only just felled one keeper has raised little
  who(region) {
    const L = Toll.who(region, true).filter(id => !Bestiary.defs[id].plain),
      light = L.filter(id => (ENCOUNTER_COST[id] || 1) < 4);
    return this.laid < 2 && light.length ? light : L;
  },
  // quiet ground he has walked, with room to fight, no light on it and nobody to be hurt
  rooms(realm) {
    return realm.nodes.filter(n => {
      if (!n.been || !/quiet|vista|treasure/.test(n.kind) || !(n.r >= 9) || n.rest || n === World.node) return false;
      if (Object.values(G.lit).some(b => b.region === realm.id && b.node === n.id)) return false;
      const c = new Site(realm, n).c;
      return !c.npcs.length && !c.beacons.length;
    });
  },
  rise() {
    const r = G.region,
      realm = World.realm;
    if (!r || !realm || realm.lone || this.here() || !this.freed(r)) return false;
    const L = this.rooms(realm),
      W = this.who(r);
    if (!L.length || !W.length) return false;
    const h = gmix(realm.seed, 5209 + this.laid * 31),
      T = Traits.ids().filter(t => t !== 'pearlbearing' && t !== 'bellwether'); // those two are about a crowd, or a purse
    // the heavier ones come up more often
    const w = id => ENCOUNTER_COST[id] || 1;
    let k = (gmix(h, 3) >>> 0) % W.reduce((s, id) => s + w(id), 0),
      id = W[0];
    for (const q of W)
      if ((k -= w(q)) < 0) {
        id = q;
        break;
      }
    this.now[r] = {
      n: L[(gmix(h, 1) >>> 0) % L.length].id,
      seed: realm.seed,
      id,
      trait: T[(gmix(h, 2) >>> 0) % T.length],
      name: ((gmix(realm.seed, 71) >>> 0) + this.laid * 5) % RESTLESS.length,
      rank: this.laid,
    };
    const q = this.now[r];
    UI.note({ title: `${RESTLESS[q.name]} has risen`, text: `This foe is much stronger than the rest of its kind. It’s waiting in ${this.room(q).replace(/^The /, 'the ')}, and your chart shows you where.`, secs: 7, valid: () => this.now[r] === q && G.region === r });
    return true;
  },
  // the one in this region, if it belongs to this sea and not to another of the same name
  here() {
    const q = this.now[G.region];
    return q && World.realm && q.seed === World.realm.seed && World.realm.nodes[q.n] ? q : null;
  },
  room(q) {
    const n = World.realm.nodes[q.n],
      d = Rooms.defs[n.tpl];
    return (d && d.name) || 'a clearing';
  },
  mark(realm, n) {
    const q = this.now[realm.id];
    return q && q.seed === realm.seed && q.n === n.id ? { kind: 'restless', name: RESTLESS[q.name], x: n.x, z: n.z } : null;
  },
  // put in with the ground, taken away with it
  tick(dt) {
    if (G.mode !== 'play') return;
    const q = this.here(),
      L = q && World.live.get(q.n),
      p = G.player;
    if (this.spot && (!L || this.spot.q !== q || !G.spots.includes(this.spot))) this.away();
    if (!L) return;
    if (!this.spot) {
      const at = Life.clearSpot([L.n.x, World.floorOf(L.n, L.n.x, L.n.z), L.n.z], L.r.solids, 1.1);
      this.spot = G.spawnFoe(q.id, { x: at[0], y: at[1], z: at[2], yaw: atan2(L.n.way ? L.n.way.b[0] - at[0] : 0, L.n.way ? L.n.way.b[1] - at[2] : 1), seed: gmix(q.seed, 11 + q.rank), trait: q.trait, once: true });
      this.spot.q = q;
    }
    const f = this.spot.foe;
    if (!f || f.dead || f.gone) return;
    if (this.dressed !== f) this.dress(f, q);
    const d = dist2(f.pos, p.pos);
    if (d < 45) {
      // seen from the way in: a pale light standing over it
      const c = f.core(),
        k = 0.8 + 0.2 * sin(G.time * 1.3);
      FX.glows.push({ p: vadd(c, [0, 0.4, 0]), s: 1.5, c: vmul(this.C, 0.16 * k), t: 6, r: G.time * 0.12 });
      if (random() < dt * 5 * FX.q) FX.embers(c, 1, 0.9, this.C);
    }
    if (G.bossF === f) {
      if (d > 30 && !p.dead) {
        // walked away from: it goes back to its waiting, whole
        G.bossDone(f);
        f.hp = f.ghost = f.maxHp;
      }
    } else if (!G.bossF && f.roused && d < 15 && !G.cut && !p.dead) {
      G.bossF = f; // its name and its bar, without a keeper's music or doors
      UI.boss(f);
      const t = Traits.get(q.trait);
      if (Opt.get('hints')) UI.note({ title: RESTLESS[q.name], text: `${t.name}. ${t.text}`, secs: 6, now: true, valid: () => G.bossF === f });
    }
  },
  dress(f, q) {
    this.dressed = f;
    f.name = RESTLESS[q.name];
    f.maxHp = f.hp = f.ghost = f.maxHp * this.tough(q.rank, f.spot.id);
    if (f.stanceMax) f.stanceMax *= 1.35;
    f.nacre = this.pay(q.rank);
  },
  away() {
    const s = this.spot;
    this.spot = this.dressed = null;
    if (s && G.spots.includes(s) && !s.dead) G.removeFoe(s);
  },
  fell(f) {
    const s = this.spot;
    if (!s || f.spot !== s) return;
    this.spot = this.dressed = null;
    delete this.now[G.region];
    this.laid++;
    FX.column([f.pos[0], max(0, f.pos[1]), f.pos[2]], 0.9, 9, vmul(this.C, 0.3), 1.6);
    FX.embers(f.core(), 40, 2.6, this.C);
    Snd.play('bell', { p: f.pos, v: 0.7, r: 1.25 });
    const g = this.GIFTS[this.laid];
    if (!g || !Growth.give(g)) UI.note({ title: `${f.name} is at rest`, text: 'When you next rest at a beacon, another strong foe may get up. Your chart will show you where.', secs: 6 });
    Save.soon('restless');
  },
};
Save.part('restless', {
  save: () => ({ now: Restless.now, laid: Restless.laid }),
  load(o) {
    this.fresh();
    Restless.laid = max(0, (o && o.laid) | 0);
    for (const r in (o && o.now) || {}) {
      const q = o.now[r];
      if (Regions.defs[r] && q && Bestiary.defs[q.id] && Traits.get(q.trait) && RESTLESS[q.name]) Restless.now[r] = { ...q };
    }
  },
  fresh() {
    Restless.away();
    Restless.now = {};
    Restless.laid = 0;
  },
});
Bus.on('frame', t => Restless.tick(t.dt));
Bus.on('kill', e => Restless.fell(e.foe));
Bus.on('rest', () => {
  const f = Restless.spot && Restless.spot.foe;
  if (f && !f.dead) f.hp = f.ghost = f.maxHp;
  Restless.rise();
});
