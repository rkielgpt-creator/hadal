// The big bell, which is what the whole descent is for. It hangs in front of the right-hand arch of the Sounding Stair, on a rope that goes up into
// the sea. Without its two weights it hangs crooked, and nobody can ring it. With both it hangs straight, and it swings when it is rung
const BigBell = {
  S: 1.6,
  HIGH: 2.35, // from the ground to its lip
  EYE: [0, 2.52, 0], // where the rope holds it, in its own frame
  at: null,
  place(c, arch, out) {
    const p = [lerp(c[0], arch[0], 0.88), 0, lerp(c[1], arch[2], 0.88)];
    p[1] = World.land(p[0], p[2]) + this.HIGH + this.S * this.EYE[1];
    const b = (this.at = { p, yaw: atan2(arch[0] - c[0], arch[2] - c[1]), a: 0, v: 0, t: 0, act: { mesh: null, m: null, em: 1, rim: 0.32 }, rope: { mesh: null, m: null, em: 1, rim: 0.12 } });
    out.push(() => this.at === b && (this.at = null));
  },
  ring() {
    if (this.at) this.at.v = 1.15;
  },
  tick(dt) {
    const b = this.at;
    if (!b || G.mode === 'title' || dist2(b.p, G.player.pos) > 60 || !Assets.want(LOADS.packs)) return;
    // it swings about the end of its rope, slower than a small one, and comes to rest straight or crooked
    const rest = G.bothWeights() ? 0 : 0.2;
    b.t += dt;
    b.v += ((rest - b.a) * 4.2 - b.v * 0.3) * dt;
    b.a += b.v * dt;
    const q = qmul(qaxis(0, 1, 0, b.yaw), qmul(qaxis(0, 0, 1, b.a), qaxis(1, 0, 0, 0.012 * sin(b.t * 0.7))));
    b.act.mesh = Assets.all.lod_bell;
    b.act.m = m4trs(vsub(b.p, qrot(q, vmul(this.EYE, this.S))), q, this.S);
    b.rope.mesh = Assets.all.lod_rope;
    b.rope.m = m4trs(b.p, qaxis(0, 1, 0, b.yaw), 1);
    R.actors.push(b.act, b.rope);
  },
};
Bus.on('frame', t => BigBell.tick(t.dt));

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
    // out in the open he comes to himself beside the lamp, between the saints, with all of it before him
    const o = landing.doors.find(o => o.main) || landing.doors[0], at = World.realm.v === 2 && o ? { p: [landing.x - o.ux * 3.2, landing.y, landing.z - o.uz * 3.2], yaw: o.yaw } : undefined;
    const ok = await this.travel(this.START, { node: landing.id, land: true, quiet: true, at });
    if (ok) {
      UI.place('Beyond the Jaw', 'The pilgrim road');
      Story.brief(3.2);
      this.after(3.7, () => UI.note({ title: 'Follow the lamps to the big bell', text: 'It’s at the Sounding Stair. Two orange lamps side by side mark the road. To go back to the first shore, rest at a beacon and choose Travel.', secs: 9,
        ahead: true, valid: () => G.region === G.START && Shoal.beyond && !Story.F['been.stair'] }));
    }
    return ok;
  },
  stairLight() {
    return Object.keys(this.lit).find(id => {
      const b = this.lit[id];
      return b && b.region === this.START && (b.unseen || World.realms[this.START]?.nodes[b.node]?.tpl) === 'shoal.stair';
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
      if (to === 'home') return this.bothWeights() ? 'Ring the big bell' : 'Go back to the first shore';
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
    if (to === 'home') BigBell.place([n.x, n.z], [n.x + (t.p[0] - n.x) / 0.77, 0, n.z + (t.p[2] - n.z) / 0.77], out);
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
  // You ring, and she hears it. You ask her to pull you up, and somebody else answers. That is said out loud before the end screen comes up, so
  // that nobody has to guess what has just happened. Ring it again, and the same one answers
  ringHome() {
    const first = !this.did.returned;
    this.did.sounded = Object.values(World.realms).reduce((s, r) => s + r.nodes.filter(n => n.been && n.r).length, 0);
    this.did.returned = 1;
    Story.set('rang');
    Save.now('home');
    const p = this.player.pos.slice(), a = this.cam.yaw, beats = [];
    let T = 1.2;
    const she = id => {
        beats.push([T, () => Story.play(id)]);
        T += Story.takes(id) + 0.9;
      },
      told = (text, secs, pulls) => {
        beats.push([T, () => UI.say(text, secs)]);
        for (let i = 0; i < pulls; i++) beats.push([T + 0.5 + i * 0.75, () => Snd.play('lineTug', { p, v: 0.8 })]);
        T += secs + 0.7;
      };
    if (first) she('isa.home.1');
    told('You pull the rope three times.', 3, 3);
    told('Two pulls come back.', 2.8, 2);
    for (const id of first ? ['isa.home.2', 'isa.home.3'] : ['isa.home.4']) she(id);
    Story.drop();
    if (first) Snd.music('end');
    Snd.play('bell', { p, v: 1.1 });
    FX.embers(p, 52, 3);
    BigBell.ring();
    this.scene({
      d: T,
      // round him and up, away from the only light there is
      f(t) {
        const k = smooth(0, T, t);
        return { p: [p[0] - sin(a - 0.9 * k) * (4 + 6 * k), p[1] + 2 + k * 9, p[2] - cos(a - 0.9 * k) * (4 + 6 * k)], l: vadd(p, [0, 1.4, 0]), f: 0.87 };
      },
      beats,
      skip: () => {},
      end: () => {
        Story.stop();
        if (first) this.finish();
      },
    });
  },
});

Bus.on('kindle', ({ beacon }) => {
  if (beacon.id === 'shoal.first' && !G.slain.ondrel)
    // the light has its moment first
    G.after(2.7, () =>
      UI.note({ title: 'Your first beacon', text: 'Walk on along the road, and you learn how to fight as you go. If you know how already, rest here and choose Skip ahead.', secs: 8, ahead: true,
      valid: () => !Shoal.beyond && G.player.pos[2] < 14 }),
    );
});
Bus.on('room', ({ node: n }) => {
  if (n.tpl !== 'shoal.stair') return;
  let text = 'The big bell is in the right-hand arch. It can’t ring without its two weights. One is in the Drowned Parish, through the left arch. The other is in the Long Kelp, straight ahead.';
  if (G.did.returned) text = G.did.vents ? '' : 'There’s a third weight in the Foundry, through the arch on the far right.';
  else if (G.bothWeights()) text = 'You have both weights. Ring the big bell in the right-hand arch, and Isaude can pull you up.';
  else if (G.did.parish) text = 'The big bell needs one more weight. It is in the Long Kelp, straight ahead.';
  else if (G.did.kelp) text = 'The big bell needs one more weight. It is in the Drowned Parish, through the left arch.';
  if (text) UI.note({ title: 'The Sounding Stair', text, secs: 9, valid: () => World.node === n });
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
  const region = G.region, item = 'lead.' + region;
  Story.set(item); // it is his from the last blow on, whatever happens to the scene
  // first how it ends (story/scene_ends.js), and then what he has won by it
  Scenes.ends(foe).then(async told => {
    if (!told) await G.wait(1.5);
    if (G.region !== region || G.player.dead) return;
    Bus.emit('pickup', { item, node: n });
    UI.victory({ parish: 'The saint is free', vents: 'The Foundry falls quiet' }[region] || 'The sisters are at rest');
    Snd.music('explore');
    G.after(5, () => UI.note({ title: 'The way back', text: 'A flame has lit up on the far side of the water. Go to it, and it takes you back to the Sounding Stair.', secs: 9,
      valid: () => G.region === region && !G.player.dead }));
  });
}, -1);
