// ───────────────────────── where he has come to: every piece of open country tells him its name, the first time he sets foot in it ─────────────────────────
const Reaches = {
  next: null, // {name, form, wait: how long it is still news}
  entered({ node: n, first }) {
    const M = World.realm,
      F = first && M && M.v === 2 && n.form !== undefined && M.form(n.form);
    // the landing has the name of the whole region over it, and the last door speaks for itself
    if (!F || !F.rec.n || F.def.first || F.def.last || M.nodes.some(q => q !== n && q.form === n.form && q.been)) return;
    this.next = { name: F.rec.n, form: n.form, wait: 12 };
  },
  step(raw) {
    const q = this.next;
    if (!q) return;
    if (!World.node || World.node.form !== q.form || (q.wait -= raw) < 0) return void (this.next = null);
    if (G.mode !== 'play' || G.combat || G.cut || G.cine || G.player.dead || Story.busy || UI.placeTime > 0 || UI.S || Layer.top) return;
    this.next = null;
    UI.place(q.name, Clime.name()); // over the name of the landscape it lies in
  },
};
Bus.on('room', d => Reaches.entered(d));
Bus.on('frame', d => Reaches.step(d.raw));
Bus.on('region', () => (Reaches.next = null));
