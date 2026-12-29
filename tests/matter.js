// node tools/dry.mjs tests/matter.js --seed 112
// What a thing is made of can be heard: a blade that meets a trunk, a hull, a bell or a rib sounds like it, and so does the floor under its tip and under
// whatever falls. MADE in src/gen/heard.js says what is made of what, and is held against the skins of the meshes here.
const check = (ok, why) => {
  if (!ok) throw Error(why);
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
  since = (t, re) => E.log.filter(q => q.t >= t && re.test(q.name)).map(q => q.name);

// ───── every word is a word of MATTER that something is played for, and every sound of it exists
for (const [m, is] of Object.entries(MADE)) check(MATTER[is] && SOLID[is], `${m} is made of ${is}, and nobody knows how that sounds`);
for (const l of Object.values(SOLID)) for (const n of l) check(!n || Snd.has(n), 'nothing is called ' + n);
for (const t of Object.values(TREAD)) check(MATTER[Snd.madeOf(Object.keys(TREAD).find(k => TREAD[k] === t))], t + ' is no floor of anything');

// ───── what the meshes say themselves: the matter of a thing is one of the two there is most of on it
{
  const LIKE = { cloth: 'rope', flesh: 'leather', skin: 'leather' },
    run = async g => {
      let r = g.next();
      while (!r.done) r = g.next(r.value && r.value.then ? await r.value : r.value);
      return r.value;
    },
    kinds = new Set([...Object.keys(MADE), ...Object.values(Regions.defs).flatMap(d => (d.kit || []).filter(e => e.solid).map(e => e.m))]),
    wrong = [];
  let n = 0;
  for (const pack of ['env_shoal1', 'env_shoal2', 'env_stone', 'env_carved', 'env_growth', 'env_parish1', 'env_parish2', 'env_kelp1', 'env_kelp2', 'env_vents', 'env_smokers', 'env_slag', 'env_works', 'env_yard']) {
    const { meta, bin } = await run(Files.pack(pack));
    for (const m in meta) {
      if (!kinds.has(m) || !meta[m].v) continue;
      const d = await run(meshSteps(bin, meta[m])),
        at = new Uint16Array(d.ab),
        is = new Uint8Array(d.ab),
        P = i => [0, 1, 2].map(k => at[(i * d.st) / 2 + k] * (d.hi[k] - d.lo[k])),
        c = {};
      let all = 0;
      for (let i = 0; i < d.k; i += 3) {
        const a = P(d.ix[i]),
          x = vlen(vcross(vsub(P(d.ix[i + 1]), a), vsub(P(d.ix[i + 2]), a))),
          l = LAYER_IS[LAYERS[is[d.ix[i] * d.st + 7] & 63]],
          w = LIKE[l] || l;
        c[w] = (c[w] || 0) + x;
        all += x;
      }
      const best = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 2);
      n++;
      if (!best.includes(MADE[m] || 'stone')) wrong.push(`${m}: ${MADE[m] || 'stone'}, but its skin is ${best.map(w => w + ' ' + round((100 * c[w]) / all) + '%').join(', ')}`);
    }
  }
  check(n > 100, 'only ' + n + ' meshes were looked at');
  check(!wrong.length, wrong.join('\n'));
  report.meshes = n;
}

// ───── rooms hand it on to whoever strikes what stands in them
for (const id of ['shoal', 'parish', 'kelp', 'vents']) {
  check(await G.travel(id, { land: true, seed: 112 }), 'no way to ' + id);
  await App.follow;
  for (let i = 0; i < 160 && World.jobs.size; i++) await E.go(0.25);
  const c = {};
  for (const L of World.live.values())
    for (const s of L.r.solids) {
      check(s.length === 3 || (s[3] === 99 && SOLID[s[4]]), 'a solid says ' + s);
      c[s[4] || 'stone'] = (c[s[4] || 'stone'] || 0) + 1;
    }
  report[id] = Object.entries(c).sort((a, b) => b[1] - a[1]).map(q => q.join(' ')).join(', ');
}
check(/leather/.test(report.kelp) && /iron/.test(report.vents) && /wood/.test(report.parish), JSON.stringify(report));

// ───── a stroke against each of them
for (const f of G.foes.slice()) G.removeFoe(f);
World.surface = () => 'stone';
World.gather = () => {}; // open country goes on arriving for a while; nothing but the one thing shall stand here
const solids = World.solids,
  floor = World.height(p.pos[0], p.pos[2]);
for (const m of Object.keys(SOLID)) {
  const x = p.pos[0] + 0.9,
    z = p.pos[2] + 1.5,
    y = floor + 1.1;
  World.solids = [[x, z, 0.4, 99, m]];
  p.hits = new Set();
  const t = E.t;
  for (let i = 0; i < 12; i++) {
    const a = [p.pos[0], y, p.pos[2]],
      tip = k => [p.pos[0] + 2 * sin(-0.6 + k * 0.16), y, p.pos[2] + 2 * cos(-0.6 + k * 0.16)];
    Clash.edge(p, a, tip(i), a, tip(i + 1), 1 / 60, true);
    await E.go(1 / 60);
  }
  await E.go(0.2);
  const l = since(t, /^(strike|land)[A-Z]/);
  check(l.join() === SOLID[m][0], `a wall of ${m} sounded: ${l.join(' ') || 'nothing'}`);
  check(Snd.stands([x, y, z + 0.5], 0.3) === m, 'nobody knows what stands there');
  await E.go(1);
}
World.solids = [];
check(Snd.stands(p.pos) === null, 'something stands where nothing is');

// ───── each floor, under its tip, under a body and under a keeper
const boards = { stone: 'Stone', wood: 'Wood', silt: 'Silt', moss: 'Moss', slag: 'Slag', metal: 'Metal', bone: 'Bone', reef: 'Reef', rope: 'Rope' };
for (const mat of Object.keys(boards)) {
  World.surface = () => mat;
  const m = Snd.madeOf(mat),
    q = [p.pos[0], floor, p.pos[2]];
  check(Clash.under(q[0], q[2], 0.5) === m, mat + ' is taken for ' + Clash.under(q[0], q[2], 0.5));
  let t = E.t;
  p.hits = new Set();
  for (let i = 0; i < 8; i++) {
    const at = k => [q[0] - 0.8 + k * 0.2, floor - 0.02, q[2] + 1.2],
      hand = [q[0], floor + 1.2, q[2]];
    Clash.edge(p, hand, at(i), hand, at(i + 1), 1 / 60, false);
    await E.go(1 / 60);
  }
  let l = [...new Set(since(t, /^(scrape|cutCloth)/))]; // more than once where the ground is uneven
  check(l.join() === SOLID[m][1], `a tip through ${mat} sounded: ${l.join(' ') || 'nothing'}`);
  await E.go(1.5);
  t = E.t;
  Impact.land(q, 3);
  await E.go(0.5);
  l = since(t, /^(land(?!Big)[A-Z]|strikeRope)/);
  check(l.join() === SOLID[m][2], `what fell on ${mat} sounded: ${l.join(' ') || 'nothing'}`);
  await E.go(1.5);
  t = E.t;
  Impact.land(q, 9);
  await E.go(0.5);
  check(since(t, /^floorCrack$/).length === (MATTER[m].hard > 0.5 ? 1 : 0), mat + (MATTER[m].hard > 0.5 ? ' does not crack' : ' cracks like stone'));
  if (!(MATTER[m].hard > 0.5)) check(!since(t, /^layBits$/).length, 'rubble on ' + mat);
  await E.go(2);
}
delete World.surface;
World.solids = solids;
report.lost = [...E.lost].join(' ');
check(!E.lost.size, 'nothing is called ' + report.lost);
return report;
