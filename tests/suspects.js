// node tools/dry.mjs tests/suspects.js --seed 112
// With the lantern covered he goes by his ears (src/audio/suspects.js): whoever has heard something says so once, makes himself heard while he looks, and again when he lets it be. One
// that finds him cries out and says none of that any more, and the dead say nothing. The blood in his ears runs faster the more he is suspected, and is not heard by lantern light. He
// holds his breath while somebody listens close by, creeps on soft soles, hears further, and wild jellyfish hum once they have opened. LEAN=1 listens as a phone does.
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
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 },
  lean = ENV.LEAN === '1',
  report = {};
Input.read = () => ({ ...I });
Input.take = () => [];
await G.travel('shoal', { land: true, seed: 112 });
await App.follow;
const E = await ear({ lean });
await E.go(1);
check((await World.jump('shoal.choir', 112)) !== false, 'no room');
await App.follow;
await E.go(1);
G.clearFoes();
const at = p.pos.slice(),
  come = G.spawnFoe.bind(G);
G.spawnFoe = () => ({ then() {} });
// a phone unfolds a sound when it is first wanted, so let it do that before anything is timed
const ready = async re => {
  for (const n in Snd.where) if (re.test(n)) Snd.need(Snd.where[n]).then(() => Snd.warm(n));
  await E.go(0.6);
};
const put = (x, z, yaw) => {
    p.reset([x, World.height(x, z), z], yaw);
    Object.assign(p, { st: 100, hp: p.maxHp, lock: null, inv: 9, dead: false });
    G.cam.yaw = yaw;
  },
  heard = (re, from = 0) => E.log.slice(from).filter(q => re.test(q.n)),
  fresh = async () => {
    G.clearFoes();
    Dark.on = false;
    Object.assign(I, { mag: 0, run: false });
    await E.go(1.2);
  },
  // so many seconds of it, or until f says that it is enough
  wait = async (sec, f) => {
    let n = 0;
    await E.go(sec, () => ((p.hp = p.maxHp), (p.st = 100), (p.inv = 9), n++, f && f()));
    return n;
  };
const KINDS = { shoal: ['chorister', 'hollow', 'widow'], kelp: ['hound', 'gleaner', 'fencer'], vents: ['penitent'] };

// ───── each of them has the three, in a pack that is there when it is
for (const k of Object.values(KINDS).flat())
  for (const w of ['Wary', 'Seek', 'Quit']) {
    const n = k + w;
    check(Snd.has(n), `nothing is called ${n}`);
    check(CRY.test(n), `${n} does not count as a cry: it would be heard together with others of the same throat`);
  }

// ───── something is heard, looked for, and let be
await ready(/(Wary|Seek|Quit)\d*$|^(blood|breathHeld|breathFree|creep)/);
for (const kind of Object.values(KINDS).flat()) {
  await fresh();
  put(at[0], at[2] - 7, 0);
  let f = null;
  come(kind, { x: at[0], z: at[2] + 1, yaw: 0, seed: 5, trait: false, guest: true }).then(q => (f = q));
  for (let i = 0; i < 400 && !f; i++) await E.go(0.05);
  check(f, 'no ' + kind);
  if (f.dormant && f.wake) f.wake(false);
  await ready(new RegExp('^' + kind + '(Wary|Seek|Quit)'));
  Dark.cover(p);
  for (let i = 0; i < 60 && f.state !== 'calm'; i++) await wait(0.1), f.mind.hunt && (f.mind.hunt.t = 0), (f.mind.alert = 0);
  await wait(0.5);
  const from = E.log.length;
  // a stone falls behind it
  Dark.noise([at[0] + 3, World.height(at[0] + 3, at[2] + 3), at[2] + 3], 16);
  if (f.mind.hunt) f.mind.hunt.t = 9;
  let far = 0;
  await wait(16, () => {
    p.pos[0] = at[0];
    p.pos[2] = at[2] - 9; // he keeps out of its way
    far = max(far, Snd.peril);
  });
  const W = heard(new RegExp(`^${kind}Wary`), from),
    S = heard(new RegExp(`^${kind}Seek`), from),
    Q = heard(new RegExp(`^${kind}Quit`), from);
  check(W.length === 1, `${kind} has heard something and says so ${W.length} times`);
  check(S.length >= 1 && S.length <= 5, `${kind} looks for him for nine seconds and is heard ${S.length} times`);
  check(f.state === 'calm' && Q.length === 1, `${kind} is ${f.state} again and says so ${Q.length} times`);
  check(W[0].t < S[0].t && S[S.length - 1].t < Q[0].t, `${kind}: in the wrong order`);
  const all = [...W, ...S, ...Q].sort((a, b) => a.t - b.t);
  check(all.every((q, i) => !i || q.t - all[i - 1].t > 0.8), `${kind} does not let itself finish`);
  report[kind] = `${W.length} ${S.length} ${Q.length}, peril ${far.toFixed(2)}`;
}

// ───── it finds him: then it cries out, and never says that it was nothing. And once it is dead it wonders about nothing any more
{
  await fresh();
  put(at[0], at[2] - 7, 0);
  let f = null;
  come('hollow', { x: at[0], z: at[2] + 1, yaw: 0, seed: 5, trait: false, guest: true }).then(q => (f = q));
  for (let i = 0; i < 400 && !f; i++) await E.go(0.05);
  Dark.cover(p);
  await wait(0.6);
  let from = E.log.length;
  Dark.noise([at[0], 0, at[2] + 3], 16);
  await wait(1.6);
  f.mind.hunt = null;
  f.rouse();
  await wait(1.2);
  check(heard(/^hollowNotice/, from).length === 1, 'it finds him and does not cry out');
  check(!heard(/^hollowQuit/, from).length, 'it finds him, and says that it was nothing');
  f.roused = false;
  f.set('calm');
  await wait(0.5);
  Dark.noise([at[0], 0, at[2] + 3], 16);
  await wait(0.2);
  f.hp = 0;
  f.die();
  from = E.log.length;
  await wait(6);
  check(!heard(/(Wary|Seek|Quit)\d*$/, from).length, 'the dead go on looking for him');
}

// ───── the blood in his ears, and how far he hears
{
  await fresh();
  put(at[0], at[2], 0);
  const blood = () => Snd.runs.get('blood');
  await wait(1);
  check(!blood() && Snd.ears === 1, 'by lantern light he hears his own blood');
  Dark.cover(p);
  await wait(5);
  const calm = blood();
  check(calm && Snd.ears > 1.3, `in the dark: blood ${!!calm}, and he hears ${Snd.ears.toFixed(2)} times as far`);
  const v0 = calm.v,
    r0 = calm.r;
  let f = null;
  come('hollow', { x: at[0], z: at[2] + 5, yaw: 0, seed: 5, trait: false, guest: true }).then(q => (f = q));
  for (let i = 0; i < 400 && !f; i++) await E.go(0.05);
  Dark.seek(f, [at[0], 0, at[2] + 6]);
  f.set('wary');
  f.mind.sense = () => (f.mind.alert = 0.8);
  f.mind.hunt.t = 99;
  const from = E.log.length;
  let held = 0;
  await wait(2.5, () => {
    p.pos[0] = at[0];
    p.pos[2] = at[2];
    held = max(held, Snd.held_);
  });
  check(blood().v > 3 * v0 && blood().r > r0 + 0.2, `one is looking for him close by, and his blood goes from ${v0.toFixed(2)} to ${blood().v.toFixed(2)}, from ${r0.toFixed(2)} to ${blood().r.toFixed(2)}`);
  check(heard(/^breathHeld/, from).length === 1 && held > 1, 'he does not hold his breath');
  check(!heard(/^breath(Tired|Hard|Ease|Pain)/, from).length, 'he holds his breath and breathes');
  await wait(6);
  check(heard(/^breathFree/, from).length === 1, 'he never lets go of it');
  report.blood = `${v0.toFixed(2)} to ${blood().v.toFixed(2)}, ${r0.toFixed(2)} to ${blood().r.toFixed(2)}`;
  G.clearFoes();
  Dark.show(p);
  await wait(1.5);
  check(!blood() && Snd.ears < 1.05, 'his lantern is up again, and his blood is still heard');
}

// ───── he creeps
{
  await fresh();
  put(at[0], at[2] - 6, 0);
  I.mag = 1;
  let from = E.log.length;
  await wait(2);
  check(heard(/^step[A-Z]/, from).length > 2 && !heard(/^creep/, from).length, 'by lantern light he creeps');
  I.mag = 0;
  put(at[0], at[2] - 6, 0);
  Dark.cover(p);
  await wait(1.5);
  I.mag = 1;
  from = E.log.length;
  await wait(2.5);
  const C = heard(/^creep/, from),
    lv = l => max(...l.map(q => q.lv));
  check(C.length > 2 && !heard(/^step[A-Z]/, from).length, `under his cape he creeps ${C.length} steps, and ${heard(/^step[A-Z]/, from).length} are plain ones`);
  report.creep = `${C.length} steps, ${lv(C).toFixed(0)}`;
  I.run = true;
  from = E.log.length;
  await wait(2);
  check(heard(/^step[A-Z]/, from).length > 3, 'he runs, and nobody hears it');
  I.mag = 0;
  I.run = false;
}

// ───── the wild jellyfish
{
  await fresh();
  const j = Wild.all[0];
  if (j) {
    const q = j.list[0].p;
    put(q[0] + 2.5, q[2], -PI / 2);
    await wait(1);
    check(!Snd.runs.has(j), 'shut, and it hums');
    Dark.cover(p);
    await wait(9);
    check(j.out && Snd.runs.has(j) && Snd.runs.get(j).name === 'jellyHum', `it is ${j.out ? 'open' : 'shut'}, and ${Snd.runs.has(j) ? 'hums' : 'silent'}`);
    Dark.show(p);
    await wait(4);
    check(!Snd.runs.has(j), 'it lies shut again, and hums');
    report.jelly = j.list.length;
  }
}
check(!E.lost.size, 'nothing is called ' + [...E.lost].join(', '));
return report;
