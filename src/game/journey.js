// The Sounding Stair is an interchange. Each way through it has a physical
// threshold and a return light. A crossing never depends on a one-shot trigger.
Object.assign(G, {
  async followCurrent() {
    if (this.moving || this.region !== this.START || !World.realm) return false;
    const base = World.nodes[0], door = base.doors[0];
    const landing = World.nodes[door.to] || World.realm.decide(base, door, 0, World.hurt());
    if (!landing || landing.tpl !== 'shoal.past') {
      App.note('The current is not running just now. Rest here and try again.');
      return false;
    }
    const ok = await this.travel(this.START, { node: landing.id, land: true, quiet: true });
    if (ok) {
      UI.place('Beyond the Jaw', 'The pilgrim road');
      Story.brief(3.2);
      this.after(3.7, () => UI.note({ title: 'Follow the lamps to the Sounding Stair', text: 'Two warm lamps mark the road on. To go back to the first shore, rest at a beacon and choose Travel.', secs: 9,
        valid: () => G.region === G.START && Shoal.beyond && !Story.F['been.stair'] }));
    }
    return ok;
  },
  stairLight() {
    return Object.keys(this.lit).find(id => {
      const b = this.lit[id];
      return b && b.region === this.START && World.realms[this.START]?.nodes[b.node]?.tpl === 'shoal.stair';
    });
  },
  bothWeights() {
    return !!(this.did.parish && this.did.kelp);
  },
  // A player may have taken the long way without ever lighting the first beacon.
  returnLight() {
    return this.lit['shoal.first'] ? 'shoal.first' : 'shoal.bell';
  },
  passage(n, t, out) {
    const to = t.fn.slice(3);
    const text = () => {
      if (this.moving) return null;
      if (to === 'stair') return n.flags.fallen && this.stairLight() ? 'Return to the Sounding Stair' : null;
      if (to === 'home') return this.bothWeights() ? 'Ring the bell for home' : 'Go back to the first shore';
      const r = Regions.defs[to];
      return r && (this.did[to] ? 'Go back to ' : 'Cross to ') + r.name.replace(/^The /, 'the ');
    };
    const run = () => {
      if (!text()) return;
      if (to === 'stair') return this.toBeacon(this.stairLight());
      // Remember the way back even if the player ran straight past the lamp.
      const b = this.beacons.find(b => b.node === n.id);
      if (b) {
        b.on = 1;
        this.keep(b);
      }
      if (to === 'home') return this.bothWeights() ? this.ringHome() : this.toBeacon(this.returnLight());
      Bus.emit('sounding', { to });
      return this.travel(to, { land: true, seed: gmix(World.realm.seed, gname(to)) });
    };
    const o = this.offer({ p: t.p, r: t.r, text, run, over: 1 });
    out.push(() => o.remove());
    // The cold lamps ask for a weight. Gold marks a journey made. Use live
    // lights here so that collecting a weight never changes the world seed.
    const back = to === 'stair', warm = back || (to === 'home' ? this.bothWeights() : this.did[to]),
      p = vadd(t.p, [0, 1.25, 0]), mark = { p, s: back ? 0.38 : 0.27, cold: !warm, on: !back || n.flags.fallen ? 1 : 0 };
    FX.flames.push(mark);
    out.push(() => (FX.flames = FX.flames.filter(f => f !== mark)));
    const light = () => {
      mark.on = 1;
      out.push(this.addLamp({ p, c: warm ? [2.3, 1.16, 0.32] : [0.35, 1.42, 1.72], r: 6 }).remove);
    };
    if (mark.on) light();
    else {
      out.push(Bus.on('boss', e => {
        if (e.phase === 'end' && n.flags.fallen && !mark.on) light();
      }));
    }
  },
  ringHome() {
    this.did.sounded = Object.values(World.realms).reduce((s, r) => s + r.nodes.filter(n => n.been && n.r).length, 0);
    this.did.returned = 1;
    Save.now('home');
    const p = this.player.pos.slice(), a = this.cam.yaw;
    Snd.music('end');
    Snd.play('bell', { p, v: 1.1 });
    FX.embers(p, 52, 3);
    this.scene({
      d: 6.5,
      f(t) {
        const k = smooth(0, 6.5, t);
        return { p: [p[0] - sin(a - 0.6 * k) * (4 + 6 * k), p[1] + 2 + k * 9, p[2] - cos(a - 0.6 * k) * (4 + 6 * k)], l: vadd(p, [0, 1.4, 0]), f: 0.87 };
      },
      beats: [[0.6, () => UI.say('You pull the rope twice.', 2.5)], [3.4, () => UI.say('Two gentle pulls come back.', 2.6)]],
      skip: () => {},
      end: () => this.finish(),
    });
  },
});

Bus.on('kindle', ({ beacon }) => {
  if (beacon.id === 'shoal.first' && !G.slain.ondrel)
    UI.note({ title: 'Your first beacon', text: 'Walk on to learn how to fight. Or rest here and choose Follow the current, to skip ahead.', secs: 8,
      valid: () => !Shoal.beyond && G.player.pos[2] < 14 });
});
Bus.on('room', ({ node: n }) => {
  if (n.tpl !== 'shoal.stair') return;
  let text = 'The bell for home needs two weights. One is in the Drowned Parish, through the left arch. The other is in the Long Kelp, straight ahead.';
  if (G.bothWeights()) text = 'You have both weights. Ring the bell in the right-hand arch to go home.';
  else if (G.did.parish) text = 'One weight to go. It is in the Long Kelp, straight ahead.';
  else if (G.did.kelp) text = 'One weight to go. It is in the Drowned Parish, through the left arch.';
  UI.note({ title: 'The Sounding Stair', text, secs: 9, valid: () => World.node === n });
});
// Whoever stands in for a keeper still on the way falls like the keeper would.
Bus.on('kill', ({ foe }) => {
  const s = foe.spot;
  if (s && s.o.keeper && s.o.stand === s.id) Bus.emit('boss', { foe, phase: 'end' });
});
// The keepers carry the sounding weights. The last blow marks the floor as
// well as the save, so rebuilding the room restores its open passage.
Bus.on('boss', ({ foe, phase }) => {
  if (phase !== 'end' || !foe.spot || !foe.spot.o.keeper) return;
  const n = World.nodes[foe.spot.o.node];
  if (!n || n.kind !== 'lair' || n.flags.fallen) return;
  n.flags.fallen = 1;
  G.did[G.region] = 1;
  Bus.emit('pickup', { item: 'lead.' + G.region, node: n });
  G.after(1.5, () => {
    UI.victory({ parish: 'The saint is free', vents: 'The Foundry falls quiet' }[G.region] || 'The sisters are at rest');
    Snd.music('explore');
  });
  const region = G.region;
  G.after(6.5, () => UI.note({ title: 'The way back', text: 'A light has come up across the water. It takes you back to the Sounding Stair.', secs: 9,
    valid: () => G.region === region && !G.player.dead }));
}, -1);
