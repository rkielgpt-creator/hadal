// node tools/dry.mjs tests/meadow.js --seed 112
// What grows on the ground can be heard (src/audio/meadow.js), and only what is drawn: each kind when somebody goes through it, treads on it or comes near
// it, a meadow where it stands thick, and new ground as it comes up. Nothing of it on bare ground, and little of it in a fight.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
const p = G.player,
  E = await ear({ lean: ENV.LEAN === '1' }),
  report = {},
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 },
  PLANT = /^(thru|tread|shy|wake)[A-Z]/;
Input.read = () => ({ ...I });
Input.take = () => [];
p.inv = 1e9;
const since = (t, re) => E.log.filter(q => q.t >= t && re.test(q.name));

for (const id in Regions.defs) Regions.defs[id].land = false; // single rooms, one after the other, as in descents begun before there was open country
for (const id of ['shoal', 'parish', 'kelp', 'vents']) {
  check(await G.travel(id, { land: true, seed: 112 }), 'no way there');
  await App.follow;
  for (const s of G.spots.slice()) G.removeFoe(s);
  // no other ground than what is there now
  World.choose = () => {};
  for (let i = 0; i < 20 && (World.jobs.size || i < 2); i++) await E.go(0.5);
  const kinds = Undergrowth.list.map(o => o.kind),
    // every plant that is drawn, by kind, and the bare places between them
    all = kinds.map(() => []);
  for (const s of Undergrowth.sites.values()) {
    if (s.front) continue;
    for (let o = 0; o < s.cells.length; o += 5) Snd.growing(s.cells[o], s.cells[o + 2], 1, (k, d, size, x, y, z) => all[k].push([x, y, z]));
  }
  const near = q => {
      const K = Object.fromEntries(kinds.map(k => [k, 0]));
      Snd.growing(q[0], q[2], 1.7, k => K[kinds[k]]++);
      return K;
    },
    // he is set down there and stands for a moment. False if he cannot stay
    stand = async (q, s = 0.8) => {
      G.put({ p: [q[0], World.height(q[0], q[2]), q[2]], yaw: p.yaw });
      await E.go(s);
      return dist2(q, p.pos) < 0.4;
    },
    heard = {};

  // ───── each of them by its own name
  for (const [i, kind] of kinds.entries()) {
    check(all[i].length, `no ${kind} stands anywhere`);
    const K = kind[0].toUpperCase() + kind.slice(1),
      names = ['thru', 'tread', 'shy', 'wake'].map(k => k + K).filter(n => Snd.has(n));
    check(names.length, `nothing is called after ${kind}`);
    // a leg through the midst of it, at a few of its places
    for (const n of names.filter(n => /^t/.test(n))) {
      let k = 0;
      for (let j = 0; j < 40 && !k; j++) {
        const q = all[i][floor((j * all[i].length) / 40)],
          t0 = E.t;
        Snd.step([q[0], q[1], q[2]], { v: 1 });
        k = E.log.filter(e => e.t >= t0 && e.name === n).length;
        if (!k && ENV.LEAN === '1' && n.startsWith('tread')) k = Snd.through([q[0], q[1], q[2]], 1) ? 1 : 0; // a phone plays the one that there is most of
        await E.go(0.3);
      }
      check(k, `${n} is never heard, wherever one goes`);
      heard[n] = 1;
    }
    // coming near it: once, and again when he has been away. Being set down beside it is not coming near
    const m = names.find(n => /^[sw]/.test(n));
    if (!m) continue;
    let q = null;
    for (let j = 0; j < all[i].length && !q; j += 7) {
      const [x, , z] = all[i][j];
      if ([0, 0.7, 1.4, 2.4].every(d => World.walk(x + d, z) < -0.5) && (await stand([x + 2.4, 0, z], 0.1)) && (await stand(all[i][j], 0.1))) q = all[i][j];
    }
    check(q, `there is no way to any ${kind}`);
    const t0 = E.t;
    Snd.known.clear();
    await stand(q);
    check(!since(t0, new RegExp('^' + m + '$')).length, `${m}, though he only stands there`);
    const come = async () => {
      const t = E.t;
      for (const d of [2.4, 2, 1.6, 1.2, 0.9, 0.7]) {
        p.pos[0] = q[0] + d;
        p.pos[2] = q[2];
        Snd.brushT = 0;
        Snd.brushed(0.1);
        await E.go(0.12, () => ((p.pos[0] = q[0] + d), (p.pos[2] = q[2])));
      }
      return since(t, new RegExp('^' + m + '$')).length;
    };
    Snd.known.clear();
    const first = await come();
    check(first >= 1 && first <= 4, `${m} ${first} times on the way to one of them`);
    const hold = () => ((p.pos[0] = q[0] + 0.7), (p.pos[2] = q[2]));
    await E.go(0.3, hold);
    const t1 = E.t;
    await E.go(3, hold);
    check(!since(t1, new RegExp('^' + m + '$')).length, `${m} again and again, though he stands still`);
    heard[m] = first;
  }

  // ───── bare ground is silent, and says nothing of a meadow
  const places = [];
  for (const s of Undergrowth.sites.values())
    for (let o = 0; o < s.cells.length; o += 5) {
      const q = [s.cells[o], s.cells[o + 1], s.cells[o + 2]];
      if (World.walk(q[0], q[2]) < -0.8 && dist2(q, p.pos) < 45) places.push({ q, n: Object.values(near(q)).reduce((a, b) => a + b) });
    }
  places.sort((a, b) => b.n - a.n);
  let thick = null,
    bare = null;
  for (let i = 0; i < 40 && !thick; i++) if (await stand(places[i].q, 0.1)) thick = places[i];
  for (let a = 0; a < 400 && !bare && thick; a++) {
    const x = thick.q[0] + ((a % 20) - 10) * 2.3,
      z = thick.q[2] + (floor(a / 20) - 10) * 2.3;
    let n = 0;
    Snd.growing(x, z, 3.4, () => n++);
    if (!n && World.walk(x, z) < -0.5 && (await stand([x, 0, z], 0.1))) bare = [x, World.height(x, z), z];
  }
  check(thick && thick.n > 12, 'it stands thick nowhere');
  await stand(thick.q, 3);
  check(Snd.meadow && Snd.meadow.name === id + 'Meadow' && !Snd.meadow.dead, 'no meadow is heard where it stands thickest');
  const calm = Snd.meadowV;
  await E.go(1.5, () => (Snd.hot = 1));
  check(!Snd.meadow || Snd.meadowV < calm * 0.6, `a meadow rustles on in a fight: ${calm.toFixed(2)}, then ${Snd.meadowV.toFixed(2)}`);
  Snd.hot = 0;
  Snd.told = null;
  if (bare) {
    const t0 = E.t;
    await stand(bare, 4);
    check(!Snd.meadow, 'the meadow followed him to bare ground');
    Snd.step(bare, { v: 1 });
    Snd.play('roll', { p: bare });
    await E.go(0.8);
    check(!since(t0 + 0.1, /^(thru|tread)[A-Z]/).length, 'bare ground rustles');
  }

  // ───── new ground comes up with a sound of its own, once
  {
    const s = [...Undergrowth.sites.values()].find(s => s.cells.length > 100 && !s.front),
      [x, , z] = thick.q,
      front = o => {
        s.front = { x, z, r: 0, sd: 0, speed: 8.5, gold: 1, live: 1, end: 60, ...o };
        Undergrowth.mark(s, 1);
      },
      t0 = E.t;
    await stand(thick.q, 0.3);
    front();
    check(!Object.values(near([x + 6, 0, z])).some(n => n), 'what has not come up yet is heard');
    await E.go(8);
    const l = since(t0, new RegExp('^' + id + 'Grows$'));
    check(l.length >= 1 && l.length <= 2, `${id}Grows ${l.length} times`);
    for (const q of l) check(q.far < 26, id + 'Grows from the other end of the world');
    check(!s.front, 'the light never gets there');
    const t1 = E.t;
    front({ speed: 22, gold: 0 });
    await E.go(3);
    check(!since(t1, /Grows$/).length, 'ground that was only fetched again comes up with a sound');
    s.front = null;
    Undergrowth.mark(s, 0);
  }

  // ───── a blow that pushes the water away goes through the leaves
  {
    await stand(thick.q, 0.5);
    const t0 = E.t;
    Impact.gust(p.pos, 1.2);
    await E.go(0.6);
    check(since(t0, /^gustLeaves$/).length === 1, `leaves bow ${since(t0, /^gustLeaves$/).length} times to one blow`);
    Impact.gusts.length = 0;
  }
  report[id] = Object.keys(heard).join(' ');
}
check(!Snd.missed.size, 'missing: ' + [...Snd.missed]);
return report;
