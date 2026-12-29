// ───────────────────────── roaming: who is met on the way because of where one is, and was not put there by the ground ─────────────────────────
// The Wether. There is one of it. It is on quiet ground that nobody has a claim to, one place in twelve, and never on the same ones after a rest. Once it has shown
// him something it is gone for a while. Whoever kills it will not hear that bell again before he starts another descent.
const Roaming = {
  RATE: 0.085, // of the places that would do
  AWAY: 3, // rests before it is seen again
  LETS: 75, // metres off, and it has gone about its own affairs
  turn: 0,
  until: 0,
  spot: null,
  would: n => n.r >= 6 && /quiet|vista|end|treasure|way/.test(n.kind) && !(n.foes || []).length && !(n.beacons || []).length && !(n.npcs || []).length && !n.rest && dist2([n.x, 0, n.z], G.player.pos) > 16,
  of(n) {
    return this.would(n) && (gmix(n.seed, 6101 + this.turn * 17) >>> 0) / 4294967296 < this.RATE;
  },
  place(n, out) {
    if (this.spot || G.did.wether || this.turn < this.until || !this.of(n)) return;
    const L = World.live.get(n.id), at = Life.clearSpot([n.x, World.land(n.x, n.z), n.z], L.r.solids, 1.3), s = (this.spot = G.spawnFoe('wether', { x: at[0], y: at[1], z: at[2], yaw: (gmix(n.seed, 6102) % 628) / 100, seed: gmix(n.seed, 6103), node: n.id, trait: false, once: true }));
    // (it may be a long way from here by the time this ground is let go, and somebody with it)
    out.push(() => (!s.foe || dist2(s.foe.pos, G.player.pos) > 30) && this.away(s));
  },
  away(s = this.spot) {
    if (s && G.spots.includes(s) && !s.dead) G.removeFoe(s);
    if (s === this.spot) this.spot = null;
  },
  tick() {
    const s = this.spot, f = s && s.foe;
    if (!s || G.mode !== 'play') return;
    if (!G.spots.includes(s)) return void (this.spot = null);
    if (!f) return;
    if (f.led || f.gone) this.until = this.turn + this.AWAY;
    if (f.gone || dist2(f.pos, G.player.pos) > this.LETS) this.away();
  },
};
Save.part('roaming', {
  save: () => ({ turn: Roaming.turn, until: Roaming.until }),
  load(o) {
    this.fresh();
    Roaming.turn = max(0, (o && o.turn) | 0);
    Roaming.until = max(0, (o && o.until) | 0);
  },
  fresh() {
    Roaming.away();
    Roaming.turn = Roaming.until = 0;
  },
});
Bus.on('frame', () => Roaming.tick());
Bus.on('kill', e => e.foe && e.foe.kindName === 'wether' && (G.did.wether = 1));
Bus.on('rest', () => (Roaming.away(), Roaming.turn++));
// ───────────────────────── strangers: creatures of a landscape, and those who come by, that the region itself does not keep ready ─────────────────────────
// Their packs are sent for when one of them is wanted (G.fill), and let go of once the last of them is far behind: what is left of the dead lies where they fell.
const Strangers = {
  FAR: 150,
  EVERY: 4,
  at: {}, // pack → where one of them was last
  clock: 0,
  tick(dt) {
    if ((this.clock -= dt) > 0 || G.mode !== 'play' || !G.region) return;
    this.clock = this.EVERY;
    const own = new Set(App.need(G.region)), p = G.player.pos;
    for (const s of G.spots) for (const n of (Bestiary.defs[s.id] || {}).packs || []) if (!own.has(n)) this.at[n] = s.foe ? s.foe.pos.slice() : s.o.x === undefined ? p.slice() : [s.o.x, 0, s.o.z];
    for (const n in this.at) {
      if (own.has(n) || !Assets.packs[n]) {
        delete this.at[n];
        continue;
      }
      if (dist2(this.at[n], p) < this.FAR || G.spots.some(s => ((Bestiary.defs[s.id] || {}).packs || []).includes(n))) continue;
      delete this.at[n];
      if (Assets.packs[n].state === 'ready') Assets.drop(n);
    }
  },
};
Bus.on('frame', f => Strangers.tick(f.dt));
