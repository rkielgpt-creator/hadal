// An offer is only a glimpse. Never spend it by turning the camera or running past.
Object.assign(World, {
  preview(n, o, heads) {
    if (this.fork?.heads === heads) return;
    this.closeFork();
    const options = heads.map((c, index) => {
      const a = c.way.a[2], road = Realm.line(c);
      let metres = 0;
      for (let i = 1; i < road.length; i++) metres += hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]);
      return {
        id: c.seed, index, metres: round(metres), rise: round(c.y - o.y), region: this.region, kind: c.kind, tpl: c.tpl, rest: c.rest,
        x: o.ax + 9 * sin(a), y: o.y, z: o.az + 9 * cos(a), angle: wrapA(a - o.yaw),
      };
    }).sort((a, b) => b.angle - a.angle); // facing +z, positive x is on the left
    const f = this.fork = { n, o, heads, options };
    f.action = G.offer({
      p: [o.ax, o.y, o.az], r: 12, text: 'Choose a bearing', face: false,
      near: p => hypot(p.pos[0] - o.ax, p.pos[2] - o.az) <= 12,
      run: () => {
        if (this.fork === f && o.to < 0) UI.bearings(f);
      },
    });
    for (const q of options) R.addTile({ key: 'mist' + q.index, statics: [], silt: [q.x, q.z, 5.4] });
    Bus.emit('heading', { options });
  },
  closeFork(chosen) {
    const f = this.fork;
    if (!f) return;
    this.fork = null;
    f.action.remove();
    if (G.useO === f.action) {
      G.useO = G.useA = null;
      UI.use(null);
    }
    for (const q of f.options) R.cutTile('mist' + q.index);
    // A preview also closes when the player walks away. Only an actual
    // choice has a seed, which can be matched to the room when it loads.
    Bus.emit('headingClosed', { chosen });
  },
  takeBearing(f, i) {
    if (!f || this.fork !== f || f.o.to >= 0 || !f.heads[i]) return;
    const heads = this.realm.offer(f.n, f.o, this.hurt());
    if (heads !== f.heads) {
      this.closeFork();
      this.clock = 0;
      return;
    }
    const c = this.realm.decide(f.n, f.o, i, this.hurt());
    this.closeFork(c?.seed);
    if (c) {
      this.build(c.id);
      this.clock = 0;
    }
    return c;
  },
});
