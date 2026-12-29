// node tools/dry.mjs tests/rising.js --seed 112
// New ground is heard as it sets (src/audio/rising.js): the ring at once and from where the new room lies, then what stands there, each in its own matter and
// loudest in the picture in which it closes, and a tune of a few notes, great things low and small ones high. Ground that is only fetched again hardly makes
// a sound, and over a fight there is nothing but the ring. LEAN=1 listens as a phone does.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
const lean = ENV.LEAN === '1',
  E = await ear({ lean }),
  few = lean ? 1 : 0,
  report = {},
  since = (t, re) => E.log.filter(q => q.t >= t - 0.001 && re.test(q.name) && q.end > q.t),
  // the picture in which a take is at its loudest, and which one it is
  loud = q => q.t + (Snd.topOf(Snd.buf[q.n]) - q.off) / q.rate;
// nothing can be heard in what the listener plays, so every take is said to be loudest where those of its kind are
Snd.topOf = s => (/Note\d$/.test(s.b.tag) ? 0.05 : /^sets/.test(s.b.tag) ? 1.15 : /^becomeBig/.test(s.b.tag) ? 2.35 : /^become/.test(s.b.tag) ? 1.5 : 0.2);
Input.read = () => ({ mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 });
Input.take = () => [];

G.slain.ondrel = 1; // or nobody gets beyond the hand-made shore
World.realms = {};
for (const id in Regions.defs) Regions.defs[id].land = false; // single rooms, one after the other, as in descents begun before there was open country
for (const id of ['shoal', 'parish', 'kelp', 'vents']) {
  check(await G.travel(id, { land: true, seed: 112 }), 'no way there');
  G.zMax = 1e4;
  await App.follow;
  for (let i = 0; i < 20 && World.jobs.size; i++) await E.go(0.25);
  for (const f of G.foes.slice()) G.removeFoe(f);
  const M = World.realm,
    // the next room, seen from the door that leads to it
    find = async o => {
      const f = M.front();
      if (!f) return null;
      const o1 = f[1],
        next = M.decide(f[0], o1),
        // on the way out, about as far from it as he is when the way ahead is decided (World.choose)
        [x, z] = [17, 15, 19, 13, 20, 11, 9].map(d => [o1.ex - o1.ux * d, o1.ez - o1.uz * d]).find(q => World.walk(...q) < -0.6) || [o1.x, o1.z],
        p = [x, World.height(x, z), z];
      G.put({ p, yaw: 0 });
      World.pos = p;
      await E.go(1.2);
      while (World.jobs.size) await E.go(0.1);
      const was = World.live.has(next.id);
      if (was) World.unbuild(next.id, true);
      next.seen = o.back ? 1 : 0;
      Snd.ringT = Snd.backT = -99;
      Snd.hot = o.hot || 0;
      Snd.told = { t: Snd.now(), k: o.hot || 0 };
      const t0 = E.t;
      await World.build(next.id);
      const t = R.tiles.get('n' + next.id);
      check(t && t.b, 'the next room does not have to form');
      return { next, t, b: t.b, t0, p };
    },
    // …until it stands: when the ring was where
    watch = async (q, o = {}) => {
      const way = [],
        l = ((Snd.rise.get(q.t) || {}).l || []).map(e => ({ r: e.r, lead: e.lead }));
      let left = 12;
      while (q.t.b && left > 0) {
        if (o.hot) Snd.told = { t: Snd.now(), k: o.hot };
        const s = 1 / 60;
        await E.go(s);
        R.stepTiles(s);
        left -= s;
        way.push([E.t, q.b.r]);
      }
      const when = r => (way.find(w => w[1] >= r) || [Infinity])[0];
      for (const e of l) e.t = when(e.r);
      await E.go(1.5);
      return l;
    };

  // ───── found for the first time
  const q = await find({}),
    due = await watch(q),
    n = q.next,
    ring = since(q.t0, /Ring$/),
    sets = since(q.t0, /^sets/),
    notes = since(q.t0, /Note$/),
    whole = since(q.t0, /^become/);
  check(ring.length === 1 && ring[0].name === id + 'Ring' && ring[0].t - q.t0 < 0.3, `the ring: ${ring.map(r => r.name + ' ' + (r.t - q.t0).toFixed(2))}`);
  {
    const to = (Math.atan2(ring[0].p[0] - q.p[0], ring[0].p[2] - q.p[2]) - q.b.fan[0] + 5 * PI) % TAU - PI;
    check(abs(to) < 0.6, 'the ring is heard ' + to.toFixed(2) + ' beside the way it goes ' + JSON.stringify([ring[0].p, q.p, q.b.x, q.b.z, q.b.fan]));
  }
  check(sets.length >= (lean ? 1 : 2) && sets.length <= RISES.sets[few], sets.length + ' things are heard to set of ' + n.heard.sets.length);
  check(notes.length >= 2 && notes.length <= RISES.notes[few], notes.length + ' notes');
  check(whole.length === 1, whole.length + ' times the whole');
  for (const s of sets) {
    const of = n.heard.sets.find(a => hypot(a[0] - s.p[0], a[2] - s.p[2]) < 0.1);
    check(of && s.name === 'sets' + Snd.cap(of[5] === 'leather' ? 'weed' : of[5]), `${s.name} where there is ${of && of[5]}`);
  }
  // each at the moment at which something closes, unless the ring was there before it could be asked for
  for (const s of [...sets, ...notes, ...whole]) {
    const e = due.map(e => abs(e.t - loud(s))).sort((a, b) => a - b)[0];
    check(e < 0.13, `${s.n} is at its loudest ${e.toFixed(2)} s beside anything that closes`);
  }
  {
    const low = notes.map(s => Math.round(12 * Math.log2(s.rate)));
    check(low.every(v => RISES.scale.includes(v)), 'notes out of tune: ' + low);
    check(low[low.length - 1] === RISES.scale[0], 'the tune does not come to rest: ' + low);
    check(low.length < 4 || new Set(low).size > 3, 'that is no tune: ' + low);
    report[id] = { sets: sets.map(s => s.name.slice(4) + ' ' + (loud(s) - q.t0).toFixed(1)).join(', '), tune: low.join(' ') };
  }
  check(!Snd.rise.size, 'something is still waiting to set');

  // ───── fetched again, and in the midst of a fight
  const back = await find({ back: true });
  await watch(back);
  check(back.b.speed === 22 && !since(back.t0, /Ring$|^sets|Note$|^become/).length, 'ground that is only fetched again sets like new');
  check(since(back.t0, /^groundBack/).length <= 1, 'the silt draws off more than once');
  const war = await find({ hot: 0.9 });
  await watch(war, { hot: 0.9 });
  check(since(war.t0, /Ring$/).length === 1 && !since(war.t0, /^sets|Note$|^become/).length, 'things set with a sound over a fight');
  Snd.told = null;
  Snd.hot = 0;
}

// ───── a wick catches when the light gets there, and of a hundred only a few are heard
{
  const t0 = E.t,
    p = G.player.pos;
  for (let i = 0; i < 40; i++) Snd.catches({ p: [p[0] + 2 + (i % 7), p[1] + 1, p[2] + 2], s: i % 9 ? 0.03 : 0.2 }), await E.go(0.02);
  const l = since(t0, /^wickCatch/);
  check(l.length >= 3 && l.length < 14, l.length + ' of 40 wicks were heard to catch');
}
console.log(JSON.stringify(report));
