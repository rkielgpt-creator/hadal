// Corrow lowers his line at the landings. His basket is a conversation,
// like Wick's table. Three beads of amber show where the line comes down.
const Ferry = {
  landings: { 'shoal.past': [3.4, -1.5], 'parish.gate': [3.2, -5.6], 'kelp.lead': [3.6, 0.6], 'vents.gate': [2.6, -4.6] },
  quiet() {
    return Story.F['corrow.at'] === G.region && !Story.F['corrow.after'];
  },
  place(n, out) {
    const at = this.landings[n.tpl];
    if (!at) return;
    const avoid = World.live.get(n.id).r.solids.slice();
    for (const b of G.beacons) if (b.node === n.id) avoid.push([b.p[0], b.p[2], 4]);
    for (const q of n.signs) avoid.push([q.p[0], q.p[2], 3]);
    const p = Life.clearSpot(n.world(...at), avoid, 0.65);
    n.flags.ferry = [cm(p[0]), cm(p[2])];
    Bus.emit('npc', { id: 'corrow', p, node: n, out });
    const beads = [0.9, 1.34, 1.74].map((y, i) => ({
      p: vadd(p, [0, y, 0]), s: 0.15 - i * 0.035, still: 1, col: [2.2, 1.1, 0.28],
    }));
    FX.flames.push(...beads);
    out.push(() => { FX.flames = FX.flames.filter(t => !beads.includes(t)); });
  },
  mark(n) {
    if (!n.been || !this.landings[n.tpl]) return null;
    const [u, v] = this.landings[n.tpl],
      [x, z] = n.flags?.ferry || [n.x + u * cos(n.yaw) + v * sin(n.yaw), n.z - u * sin(n.yaw) + v * cos(n.yaw)];
    return { kind: 'npc', name: 'Corrow’s bell', x, z };
  },
};

// The lodge can be absent from a particular descent. In that case the
// bearers have left the whistle on the low peg in the House of Knots.
Bus.on('wasread', ({ id }) => {
  if (Story.F.tinwhistle || Story.F['corrow.told']) return;
  if (id === 'parish.whistle' || id === 'parish.pegs') {
    Bus.emit('pickup', { item: 'tinwhistle' });
    Save.soon('whistle');
  }
});
Bus.on('talk', ({ who, id }) => {
  if (who !== 'corrow' || id !== 'close') return;
  if (Ferry.quiet()) UI.note({ icon: 'ear', title: 'Corrow moves on', text: 'You can ring his bell again in another region, where you see three amber lights.', secs: 8 });
  else if (!Story.F.tinwhistle && !Story.F['corrow.told'])
    UI.note({ icon: 'ear', title: 'Find the tin whistle for Corrow', text: 'Look among the pegs in the House of Knots, in the Drowned Parish.', secs: 8 });
});
