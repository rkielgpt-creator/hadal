// node tools/dry.mjs tests/wares.js --seed 112          REGION=kelp: the things of that one alone
// Whatever can be broken and is not too heavy can be thrown. A tap breaks it where it stands. Held again while the anchor flies, the thing is bitten,
// hauled in, swung round and thrown, and bursts on whoever it meets, and nothing of it hangs in the air afterwards. Its shards stick in what is soft.
// What was in it goes over whoever is near: oil that burns when fire comes to it and passes it on, water that puts out fires and lamps, coals and metal
// that burn by themselves, crabs and eels that hold on and let go again. Who is cunning and sees it coming is gone, or has his lantern in the way.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
const p = G.player,
  C = p.cast,
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 },
  out = {},
  heard = [],
  notes = [],
  told = { burst: [], broken: [], oiled: [], alight: [], evaded: [] };
Input.read = () => ({ ...I });
Input.take = () => [];
for (const k in told) Bus.on(k, e => told[k].push(e));
{
  const { play } = Snd,
    { note } = UI;
  Snd.play = function (n, o) {
    heard.push(n);
    return play.call(this, n, o);
  };
  UI.note = function (o) {
    notes.push(o.title);
    return note.call(this, o);
  };
}
const go = async room => {
  const region = room.split('.')[0];
  if (G.region !== region) check(await G.travel(region, { land: true, seed: 112 }), 'no way there');
  await App.follow;
  step(16);
  check((await World.jump(room, 112)) !== false, 'no ' + room);
  await App.follow;
  step(40);
  G.clearFoes();
  const packs = [...new Set(Break.list.map(t => t.d.pack))];
  for (let i = 0; i < 900 && !Assets.want(packs); i++) await new Promise(r => setTimeout(r, 5));
  check(packs.length && Assets.want(packs), 'nothing to throw in ' + room);
  p.inv = 1e9;
};
const fresh = () => {
  C.drop();
  Break.again();
  G.clearFoes();
  Flail.list.length = Scald.list.length = 0;
  I.mag = 0;
  I.castHeld = false;
  p.heat = 0;
  for (const k in told) told[k].length = 0;
  heard.length = 0;
};
// how much room there is round (x, z), whatever belongs to `but` left out
const room = (x, z, but) => World.solids.reduce((m, o) => (o.thing && o.thing === but ? m : min(m, hypot(o[0] - x, o[1] - z) - o[2])), 9);
// a place so far from m with nothing between, and room to swing something there: [x, y, z, the way to m]
const before = (m, dist, but) => {
  let best = null,
    bs = -1e9;
  for (let k = 0; k < 48; k++) {
    const a = (k / 48) * TAU,
      x = m[0] + sin(a) * dist,
      z = m[2] + cos(a) * dist;
    if (World.walk(x, z) > -0.35) continue;
    let s = min(2.6, room(x, z, but)) * 2 - abs(World.height(x, z) - m[1]);
    for (let d = 0.3; d < dist; d += 0.3) s -= max(0, 0.4 - room(m[0] + sin(a) * d, m[2] + cos(a) * d, but)) * 3;
    if (s > bs) {
      bs = s;
      best = [x, World.height(x, z), z, a + PI, s];
    }
  }
  return best;
};
const put = q => {
  p.reset(q.slice(0, 3), q[3]);
  p.hp = p.maxHp;
  p.st = 100;
  p.lock = null;
  G.cam.yaw = q[3];
  step(12);
  G.cam.yaw = q[3];
  p.inv = 1e9;
};
// somebody so far from him with nothing between them, looking at him, who does nothing by himself
const foe = async (id, dist, o = {}) => {
  let best = null,
    bs = -9;
  for (let k = 0; k < 48; k++) {
    const a = (k / 48) * TAU;
    let s = 9;
    for (let d = 0.6; d <= dist + 0.6; d += 0.4) s = min(s, room(p.pos[0] + sin(a) * d, p.pos[2] + cos(a) * d), -World.walk(p.pos[0] + sin(a) * d, p.pos[2] + cos(a) * d));
    if (s > bs) {
      bs = s;
      best = a;
    }
  }
  const f = await G.spawnFoe(id, { x: p.pos[0] + sin(best) * dist, z: p.pos[2] + cos(best) * dist, yaw: best + PI, guest: true, trait: false, seed: 5, ...o });
  if (f.dormant && f.wake) f.wake();
  f.maxHp = f.hp = o.hp || 1000;
  step(30);
  if (f.rouse) f.rouse(true);
  if (f.mind) f.mind.think = () => null;
  step(30);
  f.set('fight');
  f.yaw = yawOf(f.pos, p.pos);
  p.yaw = p.moveYaw = G.cam.yaw = yawOf(p.pos, f.pos);
  return f;
};
// one of a thing's things, thrown at f straight away
const hurl = (t, of, f, v = 14, up = 0.7) => {
  const l = t.lift(of, p);
  check(l, `${t.d.id} ${of} cannot be lifted`);
  const w = new Ware(t, of, l, l.x.slice()),
    from = vadd(p.pos, [0, 1.3, 0]),
    d = vnorm(vsub(f.core(), from));
  w.put(vmad(from, d, 0.6), [0, 0, 0, 1], 1 / 60);
  Flail.take(w);
  Flail.loose(w, vadd(vmul(d, v), [0, up, 0]), p, f);
  return w;
};
const wait = (n, till) => {
  for (let i = 0; i < n; i++) {
    if (till()) return i;
    step(1);
    check(!App.err, App.err);
  }
  return till() ? n : -1;
};
// nothing that has been thrown is left hanging in the air
const lies = what => {
  for (const t of Break.list) {
    if (!t.wreck) continue;
    const i = wait(1600, () => !t.wreck || (!t.wreck.awake && !(t.live && t.live.length) && !Stuck.list.length));
    if (!t.wreck) continue;
    const L = t.wreck.lots.filter(l => l.parts.length);
    check(i >= 0, `${what} never comes to rest: ${L.filter(l => l.held).length} held, ${L.filter(l => l.rest <= 0.3).length} of ${L.length} move, ${(t.live || []).length} alive`);
    check(!L.some(l => l.held), `${what}: something still has hold of a piece`);
    for (const v of [...t.wreck.x, ...t.wreck.q]) check(v === v, `${what}: NaN`);
    t.wreck.dig();
    for (const l of L) {
      const low = l.P.reduce((a, c) => { const q = vadd(l.x, qrot(l.q, c)); return q[1] < a[1] ? q : a; }, [0, 1e9, 0]),
        ground = World.height(low[0], low[2]);
      check(low[1] > ground - 0.14, `${what}: a piece lies ${(ground - low[1]).toFixed(2)} m under the ground`);
      const lie = max(...[[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].map(o => abs(World.height(low[0] + o[0], low[2] + o[1]) - ground))); // on a slope a board rests on its ends
      check(l.wet || low[1] < t.wreck.floor(low[0], low[2]) + (World.realm.v === 2 ? 0.2 : 0.14) + 0.6 * lie, `${what}: a piece hangs ${(low[1] - t.wreck.floor(low[0], low[2])).toFixed(2)} m in the air`);
    }
  }
};
// where each kind is taken from
const ROOMS = {
  shoal: { jars: 'shoal.choir' },
  parish: { cask: 'parish.lodge', creels: 'parish.refuge', pew: 'parish.nave' },
  kelp: { creel: 'kelp.ropewalk', coracle: 'kelp.boats' },
  vents: { crucibles: 'vents.gate', lamp: 'vents.gate' },
};
for (const [id, d] of Object.entries(Break.defs)) {
  check(!d.haul === !Object.values(ROOMS).some(r => r[id]), `no room here shows how a ${id} is thrown`);
  check(!d.haul || d.called, `a ${id} has no name to call it by`);
}
// ───── every kind, on the chain
for (const region of (ENV.REGION || 'shoal,parish,kelp,vents').split(',')) {
  const row = [];
  for (const [id, at] of Object.entries(ROOMS[region])) {
    await go(at);
    fresh();
    const d = Break.defs[id];
    // the one with most room about him
    let best = null;
    for (const t of Break.list.filter(t => t.d.id === id))
      for (const of of Object.keys(d.haul))
        for (const dist of [3.4, 4.4, 5.4]) {
          const m = Wares.mid(t, +of),
            q = before(m, dist, t);
          if (q && (!best || q[4] > best.q[4])) best = { t, of: +of, q, m };
        }
    check(best, `no room to throw a ${id}`);
    const { t, q } = best;
    // a tap goes through it, or into it if there is much of it
    G.did.hurled = 0;
    put(q);
    p.press('cast');
    step(9);
    let i = wait(160, () => !C.on);
    check(i > 0 && t.wreck && (told.broken.length || !d.light) && !told.burst.length && !G.did.hurled, `a tap does not break the ${id}: ${told.broken.length} broken, ${told.burst.length} thrown`);
    // held again, it comes, goes round, and flies
    fresh();
    put(q);
    p.press('cast');
    I.castHeld = true;
    step(3);
    I.castHeld = false;
    step(6);
    I.castHeld = true;
    const seen = new Set();
    let round = 0,
      high = 0,
      far = 0;
    i = wait(420, () => {
      seen.add(C.phase);
      if (C.phase === 'swing' && C.f && C.f.ware) {
        const c = C.f.core();
        round = C.came;
        high = max(high, c[1] - p.pos[1]);
        far = max(far, dist2(c, p.pos));
        if (round > PI * 1.2) I.castHeld = false;
      }
      return told.burst.length && !C.on;
    });
    check(i > 0, `the ${id} does not burst: ${[...seen]}`);
    check(seen.has('swing') && round > PI * 0.7, `the ${id} was not swung: ${[...seen]} ${round.toFixed(1)}`);
    check(high > 0.55 && far > 1.3 && far < 3.6, `the ${id} went round ${high.toFixed(2)} high, ${far.toFixed(2)} out`);
    check(told.burst.length === 1 && told.burst[0].thing.d.id === id, 'more than one burst');
    check(heard.includes(d.sound), `no ${d.sound} is heard`);
    check(G.did.hurled === 1, 'nobody remembers it');
    lies(id);
    // and each of a heap's by itself, against somebody
    const L = Object.keys(d.haul).map(Number),
      hurts = [];
    for (const of of L) {
      fresh();
      put(q);
      const f = await foe('chorister', 3.4, { part: 'tenor' }),
        o = d.haul[of],
        hp = f.hp;
      check(!f.soak, 'it is wet already');
      f.mind.te.cunning = 0; // it sees nothing coming
      const w = hurl(t, of, f);
      i = wait(120, () => w.gone);
      check(i > 0, `${id} ${of} flies for ever`);
      step(3);
      const b = told.burst[0];
      check(b && b.ware === w && (b.on === f || (o.tough > 1 && hp > f.hp)), `${id} ${of} does not strike anybody: ${b && b.on} ${hp - f.hp}`);
      hurts.push((hp - f.hp).toFixed(0));
      const s = f.soak;
      if (o.soaks === 'oil' || o.soaks === 'water') check(s && s[o.soaks] > 0.4, `${id} ${of}: no ${o.soaks} on it`);
      else if (o.soaks) check(f.alight && s.fire > 0, `${id} ${of}: ${o.soaks} does not burn it`);
      else check(!s, `${id} ${of}: it is wet with nothing`);
      if (o.fine) check(Stuck.list.length && Stuck.list.every(q => q.f === f), `${id} ${of}: nothing sticks in it`);
      check(Stuck.list.length <= STUCK.most, 'too much sticks');
      for (const q of Stuck.list) check(vdist(q.l.x, f.core()) < 1.6, `${id} ${of}: a shard is ${vdist(q.l.x, f.core()).toFixed(1)} m from who has it in him`);
      if (id === 'creels' || id === 'creel') {
        const kind = id === 'creel' ? 'eel' : 'crab';
        check(Cling.list.length && Cling.list.every(c => c.f === f && c.a.kind === kind), `no ${kind} holds on`);
        check(f.bitten > 0, 'it does not mind');
        const h1 = f.hp;
        step(150);
        check(f.hp < h1 - 1 && heard.includes(CLING[kind].sound), `the ${kind} does not bite`);
        check(wait(900, () => !Cling.list.length) >= 0 && f.hp > hp - 120, `the ${kind} never lets go, or eats it up`);
      }
      f.hp = 0.5;
      f.hurt(9, 0, { p: f.core(), dir: [0, 0, 1], part: 'body', by: p, move: 'l1' });
      check(wait(1200, () => f.gone) >= 0, 'it does not go');
      check(!Soak.list.length && !Cling.list.length, 'it has gone, and something is still on it');
      lies(`${id} ${of}`);
    }
    row.push(`${id} ${hurts.join(' ')}`);
  }
  out[region] = row.join(', ');
}
// ───── what the things do to people
if (!ENV.REGION) {
  check(notes.includes('Throw a jar') === false, 'he was told how before he had broken three');
  // three broken with the anchor, and he is told once how it is done
  G.did.hurled = 0;
  G.did.smashed = 0;
  notes.length = 0;
  await go('shoal.choir');
  const jars = () => {
    fresh();
    let best = null;
    for (const t of Break.list.filter(t => t.d.id === 'jars')) {
      const q = before(Wares.mid(t, 0), 4.4, t);
      if (q && (!best || q[4] > best.q[4])) best = { t, q };
    }
    put(best.q);
    return best.t;
  };
  for (let k = 0; k < 4; k++) {
    jars();
    p.press('cast');
    check(wait(160, () => told.broken.length && !C.on) > 0, 'the anchor breaks no jar');
  }
  check(notes.filter(n => n === 'Throw a jar').length === 1, 'the notice: ' + notes);
  // with nothing left in him he cannot hold one
  let t = jars();
  p.press('cast');
  step(8);
  I.castHeld = true;
  p.st = -5;
  wait(200, () => ((p.st = min(p.st, -1)), !C.on));
  check(!told.burst.length && told.broken.length, 'it is swung by somebody who has no strength left');
  // it leaves his hand when he is struck down, or rolls
  for (const how of ['roll', 'struck']) {
    t = jars();
    p.press('cast');
    step(8);
    I.castHeld = true;
    check(wait(200, () => C.phase === 'swing' && C.came > 1) > 0, 'no swing');
    const w = C.f;
    if (how === 'roll') p.press('roll');
    else {
      p.inv = 0;
      p.takeHit({ dmg: 1, kind: 'light', from: [p.pos[0], 0, p.pos[2] + 2] });
    }
    I.castHeld = false;
    check(wait(240, () => w.gone && !C.on) >= 0, `${how}: he still holds it: ${C.phase}`);
    p.inv = 1e9;
    lies(how);
  }
  // he rests, or goes, while it goes round
  t = jars();
  p.press('cast');
  step(8);
  I.castHeld = true;
  check(wait(200, () => C.phase === 'swing' && C.came > 1) > 0, 'no swing');
  Break.again();
  step(3);
  I.castHeld = false;
  step(120);
  check(!C.on && !Flail.list.length && !t.wreck && t.solids.every(s => s.on), 'he has it in his hand, and it stands there');

  // ───── oil
  t = jars();
  notes.length = 0;
  G.did.oiled = 0;
  const f = await foe('chorister', 3.4, { part: 'tenor' }),
    b = await foe('chorister', 4.3, { part: 'treble' });
  b.pos[0] = f.pos[0] + 1.5;
  b.pos[2] = f.pos[2];
  f.mind.te.cunning = b.mind.te.cunning = 0;
  hurl(t, 0, f);
  check(wait(120, () => told.burst.length) > 0, 'no burst');
  step(2);
  check(f.soak && f.soak.oil > 0.9 && b.soak && b.soak.oil > 0.15 && b.soak.oil < f.soak.oil, `oil on them: ${[f, b].map(f => f.soak && f.soak.oil.toFixed(2))}`);
  check(notes.includes('Covered in oil') && told.oiled.length === 2, 'he is not told');
  check(!f.alight && !b.alight, 'they burn by themselves');
  // the lantern, held up beside it. Then the other one, who is wet as well, catches it
  step(60);
  put(before(f.pos, 1.5));
  p.press('flare');
  check(wait(90, () => f.alight) > 0, `the raised lantern does not light it: ${f.state}, ${dist2(f.pos, p.pos).toFixed(1)} m`);
  check(heard.includes('oilCatch'), 'nobody hears it catch');
  const h0 = f.hp,
    from = f.pos.slice();
  let ran = 0;
  if (!b.alight) {
    b.pos[0] = f.pos[0] + 0.7;
    b.pos[2] = f.pos[2];
  }
  check(wait(60, () => b.alight) >= 0, 'it does not pass on');
  check(wait(900, () => ((ran = max(ran, dist2(f.pos, from))), !f.alight && !b.alight)) >= 0, 'they burn for ever');
  const lost = h0 - f.hp;
  check(lost > SOAK.hurts * 2.5 && lost < SOAK.hurts * 14, `it loses ${lost.toFixed(0)}`);
  check(ran > 1.2, `it does not run: ${ran.toFixed(1)}`);
  check(f.hides.some(h => h.w.some(w => w.on)), 'it is not burnt');
  out.fire = `${lost.toFixed(0)} life, ${ran.toFixed(1)} m`;
  // his anchor does it too when it glows, and nothing burns that is dry
  t = jars();
  const c = await foe('chorister', 1.6, { part: 'tenor' });
  check(!Soak.light(c, p) && !c.alight, 'it burns with nothing on it');
  p.heat = 5;
  Soak.oil(c, 0.8, c.core());
  p.lock = c;
  for (let i = 0; i < 4 && !c.alight; i++) {
    p.press('atk');
    step(40);
  }
  check(c.alight, 'a burning anchor does not light it');
  // water, and it is out
  Soak.water(c, 1, c.core());
  step(2);
  check(!c.alight && !(c.soak.fire > 0) && !(c.soak.oil > 0) && c.soak.water > 0.9, 'water does not put it out');
  check(!Soak.light(c, p), 'water burns');
  check(wait(1500, () => !c.soak) >= 0, 'it never dries');
  // a great one keeps its head, and loses less by it
  fresh();
  const [k1, k2] = [await foe('chorister', 3, { part: 'bass' }), await foe('chorister', 5, { part: 'bass' })];
  k2.keeper = 'test';
  for (const f of [k1, k2]) {
    Soak.oil(f, 1, f.core());
    Soak.light(f, p);
  }
  step(700);
  check(1000 - k2.hp < 0.45 * (1000 - k1.hp) && k2.hp < 990, `a keeper loses ${(1000 - k2.hp).toFixed(0)}, another ${(1000 - k1.hp).toFixed(0)}`);

  // ───── lamps
  fresh();
  const h = await foe('hollow', 3);
  if (h.light) h.light(1);
  step(5);
  h.hp = h.maxHp * 0.5;
  Soak.water(h, 1, h.core());
  step(30);
  check(!(h.lit > 0.05) && !h.canCatch(), `the Hollow's lantern burns on: ${h.lit}`);
  check(wait(1500, () => h.canCatch()) > 0, 'it never burns again');
  await go('kelp.ropewalk');
  fresh();
  const w = await foe('widow', 4).catch(() => null);
  if (w) {
    Soak.water(w, 1, w.core());
    step(20);
    check(w.state === 'open' || w.drowned > 0, `the Widow does not mind: ${w.state}`);
    check(wait(500, () => !(w.drowned > 0)) > 0, 'she stays in the dark');
    out.widow = 'out, and lit again';
  }

  // ───── who sees it coming
  await go('shoal.choir');
  const at = async (id, how, o = {}) => {
    const t = jars(),
      f = await foe(id, 5, o);
    f.mind.te.cunning = 2;
    if (how === 'behind') f.yaw += PI;
    if (how === 'busy') f.reel({ dir: [0, 0, 1], p: f.core() }, 1);
    const hp = f.hp,
      w = hurl(t, 1, f, 13.5, 0.9);
    wait(120, () => w.gone);
    step(20);
    return { f, hp: hp - f.hp, on: told.burst[0] && told.burst[0].on, saw: told.evaded.length };
  };
  const a = await at('chorister', '', { part: 'tenor' });
  check(a.saw === 1 && a.hp < 4 && a.on !== a.f, `it sees it coming and is struck: ${a.saw} ${a.hp}`);
  const e = await at('chorister', 'behind', { part: 'tenor' });
  check(!e.saw && e.hp > 10 && e.on === e.f, `it sees behind itself: ${e.saw} ${e.hp}`);
  const r = await at('chorister', 'busy', { part: 'tenor' });
  check(!r.saw && r.hp > 10, `it steps aside while it reels: ${r.saw} ${r.hp}`);
  // one who holds his lantern in the way
  const g = jars(),
    m = await foe('hollow', 4);
  m.evade = () => false;
  m.wards = () => true;
  const hp = m.hp;
  hurl(g, 0, m);
  wait(120, () => told.burst.length);
  step(3);
  const met = hp - m.hp;
  check(told.burst[0] && !told.burst[0].on && met < 20 && heard.includes('hitMetal') && m.state !== 'down', `the lantern does not stop it: ${met.toFixed(0)} ${m.state}`);
  check(m.soak && m.soak.oil > 0.2, 'what was in it does not reach him');
  out.saw = `${a.f.state}, ${met.toFixed(0)} on the lantern`;
  // the book has a page about each of the two
  G.did.hurled = G.did.oiled = 1;
  for (const id of ['throws', 'fire']) check(Handbook.defs[id].needs(), `no page about ${id}`);
}
return JSON.stringify(out);
