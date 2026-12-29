


const Outset = {
  grown: { breath: 3, line: 2, weight: 3, wick: 1 },
  nacre: 600,

  to: () => ['parish', 'kelp', 'vents', 'shoal'].filter(id => Regions.defs[id] && Regions.defs[id].land !== false),
  names: { parish: 'Drowned Parish', kelp: 'Long Kelp', vents: 'Foundry', shoal: 'Outer Shoal' },
};

Object.assign(G, {

  async beginAt(to) {
    if (this.mode !== 'title' || !Outset.to().includes(to)) return false;
    UI.title(false);
    UI.fade(1, 500);
    this.mode = 'away';
    this.t0 = this.time;
    this.did.straight = to;
    Object.assign(Growth.lv, Outset.grown);
    Growth.nacre = Outset.nacre;
    Growth.tally();

    const first = this.beacons.find(b => b.id === 'shoal.first');
    if (first) {
      first.on = 1;
      this.keep(first);
    }
    this.lit['shoal.far'] = { region: this.START, p: null, yaw: 0, name: Rooms.defs['shoal.stair'].name, at: null, node: null, unseen: 'shoal.stair' };
    Bus.emit('begin', { fresh: true, to });
    if (World.regrowing) await World.regrowing;
    const ok = to === this.START ? await this.followCurrent() : await this.travel(to, { land: true, seed: gmix(World.realms[this.START].seed, gname(to)) });
    if (!ok) return false;
    Save.soon('arrive');

    this.after(4, () =>
      UI.note({
        title: `${Growth.nacre} nacre to spend`,
        text: 'Rest at a beacon, and raise your life, stamina, strength or lantern.',
        secs: 6,
        wait: 120,
        valid: () => Growth.nacre >= Outset.nacre && this.region === to,
      }),
    );
    return true;
  },

  async seek(region, tpl) {
    const r = World.realms[region] || (World.realms[region] = Realm.open(region, World.dice())),
      found = () => r.nodes.find(n => n.tpl === tpl);
    for (let i = 0, f; i < 150 && !found() && (f = r.front()); i++) {
      if (!r.decide(...f)) break;
      if (i % 2) await this.pause(0.01);
    }
    const n = found();
    return n ? n.id : null;
  },
});
