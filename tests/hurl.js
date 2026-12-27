// node tools/dry.mjs tests/hurl.js --seed 112          REGION=kelp: that one alone
// Foes throw what stands about. On the Shoal none does until he has thrown something himself. Then a Chorister takes a jar by the rim, with its hand on it,
// lifts it over its head and throws it, and a Hollow goes round behind one and has his sole against it when it flies. One at a time, and not again at once.
// He can cut it out of the air, send it back, break it in the light of his lantern, roll, whirl the chain, or catch it, and has a quarter of a second or more
// for each. Whoever is struck while it holds one gets it over its own head. What bursts on him stays on him: oil that burns if he raises his light, crabs,
// water that puts out his anchor. Two rolls take the oil off, one the crabs, and none of it takes the last of his life.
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
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 },
  out = {},
  told = { burst: [], answered: [], hurled: [], lifts: [], overhead: [], kicks: [] };
Input.read = () => ({ ...I });
Input.take = () => [];
for (const k in told) Bus.on(k, e => told[k].push(e));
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
};
const spawn = async (id, x, z, yaw, o = {}) => {
  let f = null;
  G.spawnFoe(id, { x, z, yaw, seed: 5, trait: false, guest: true, ...o }).then(q => (f = q));
  for (let i = 0; i < 3000 && !f; i++) {
    G.serve && G.serve();
    await new Promise(r => setTimeout(r, 4));
  }
  if (f.dormant && f.wake) f.wake();
  f.hp = f.maxHp = 400;
  return f;
};
const fresh = () => {
  p.cast.drop();
  Break.again();
  G.clearFoes();
  Flail.list.length = Scald.list.length = Cling.list.length = Stuck.list.length = 0;
  Hurled.clean();
  Hurl.who = null;
  Hurl.next = 0;
  Object.assign(I, { mag: 0, heavyHeld: false, castHeld: false });
  p.heat = 0;
  for (const k in told) told[k].length = 0;
};
// a place where he can stand d metres from such a thing with nothing between, and whoever throws it on the other side
const between = (kind, of, d, way) => {
  const room = (x, z, but) => World.solids.reduce((m, s) => (s.thing === but ? m : min(m, hypot(s[0] - x, s[1] - z) - s[2])), 9);
  let best = null;
  // (what is solid is known only near him)
  for (const t of Break.list.filter(t => t.d.id === kind && Wares.whole(t, of) && dist2(t.p, p.pos) < 36)) {
    const m = Wares.mid(t, of);
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * TAU,
        at = [m[0] + sin(a) * d, 0, m[2] + cos(a) * d],
        by = [m[0] - sin(a) * 1.5, 0, m[2] - cos(a) * 1.5];
      if (World.walk(at[0], at[2]) > -0.4 || World.walk(by[0], by[2]) > -0.2) continue;
      const b = Hurl.beside({ r: 0.44, pos: by }, m, Hurl.size(t, of, m), way, at, { t, of });
      if (!b || dist2(b.at, by) > 1.1 || !Hurl.clear(way.kicks ? m : b.at, at, t, 0.3)) continue;
      let s = min(3, room(at[0], at[2], t)) + 2 * min(1.6, room(by[0], by[2], t)) + 4 * min(1.2, room(b.at[0], b.at[2], t)) - abs(World.height(at[0], at[2]) - m[1]);
      for (let e = 0.5; e < d; e += 0.3) s -= 3 * max(0, 0.6 - room(m[0] + sin(a) * e, m[2] + cos(a) * e, t));
      if (!best || s > best.s) best = { s, t, m, a, at, by, b };
    }
  }
  check(best, 'no room to throw ' + kind);
  return best;
};
// one of them, and it has just made up its mind
const scene = async (kind, of, id = 'chorister', o = {}, d = 6) => {
  fresh();
  step(20);
  const way = HURL.ways[id === 'hollow' ? 'boot' : 'claw'],
    B = between(kind, of, d, way);
  p.reset([B.at[0], World.height(B.at[0], B.at[2]), B.at[2]], B.a + PI);
  Object.assign(p, { hp: p.maxHp, st: 100, inv: 0, lock: null });
  G.cam.yaw = B.a + PI;
  step(10);
  const f = await spawn(id, B.by[0], B.by[2], B.a, o);
  check(HURL.ways[f.hurls] === way, id + ' does not know how');
  f.mind.think = () => null;
  step(20);
  if (f.rouse) f.rouse(true);
  for (let i = 0; i < 240 && f.state !== 'fight'; i++) step(1);
  const m = Wares.mid(B.t, of),
    s = Hurl.size(B.t, of, m);
  f.mind.jar = { t: B.t, of, p: m, ...s, at: (Hurl.beside(f, m, s, way, p.pos, { t: B.t, of }) || B.b).at };
  f.mind.plan = 'fetch';
  PLANS.fetch.start(f.mind);
  f.mind.think = function (dt) {
    this.d = this.f.dist();
    if (this.f.armful) PLANS.fetch.go(this, dt);
    return null;
  };
  p.hp = p.maxHp;
  G.stop = G.slowT = 0;
  return f;
};
const air = () => Flail.list.find(q => q.f.ware && q.by !== p);
// until fn says so
const till = (n, fn) => {
  for (let i = 0; i < n; i++) {
    if (fn(i)) return i;
    step(1);
  }
  return -1;
};
const clean = (f, what) => {
  till(200, () => !Flail.list.length);
  step(30);
  check(!Flail.list.length && !Hurl.who && !f.armful, what + ': something of it is left over');
};

// ───── each of them, with each thing: the hand is on the rim, it goes over the head, and it gets to him
const throws = async (kind, of, id, o, name) => {
  const f = await scene(kind, of, id, o),
    kick = id === 'hollow',
    was = p.hp;
  let off = null,
    high = 0,
    feet = 9;
  const n = till(600, () => {
    const a = f.armful;
    if (a && a.w && a.err && !off) off = vlen(a.err);
    if (a && a.w) high = max(high, a.w.core()[1] - f.pos[1]);
    if (kick && a && f.move === 'hurl' && f.ct > HURL.ways.boot.clip(f.guard).takes - 0.03) feet = min(feet, dist2(f.rig.P[f.K.left ? 16 : 20], a.rim), feet);
    return !!air();
  });
  check(n > 0, name + ' never threw it');
  if (kick) check(feet < 0.24, name + ': its foot is ' + feet.toFixed(2) + ' m from what it kicks');
  else check(off < 0.08 && high > 1.7, name + ': its hand is ' + (off || 9).toFixed(2) + ' m off the rim, or it is not over the head: ' + high.toFixed(2));
  const fly = till(200, () => !air());
  check(told.burst.length === 1 && told.burst[0].on && told.burst[0].on.hero, name + ': it did not burst on him, who stood still');
  check(was - p.hp > 4 && was - p.hp < 19, name + ': it cost him ' + (was - p.hp).toFixed(1));
  check(fly > 18, name + ': he has only ' + fly + ' frames to see it come');
  clean(f, name);
  return [kick ? feet : off, fly];
};

// ───── what he can do about it. at: frames from the moment it is let go. → how it ended
const answer = async (how, at, o = {}) => {
  const f = await scene(o.kind || 'jars', o.of === undefined ? 1 : o.of);
  if (o.lock) p.lock = f;
  const life = f.hp;
  let let_ = -1,
    done = -1;
  for (let i = 0; i < 700; i++) {
    const on = f.state === 'attack' && f.move === 'hurl' && f.armful && f.armful.w;
    if (on) f.warp.hold = 0.15;
    if (let_ < 0 && air()) let_ = i;
    const now = let_ >= 0 ? i - let_ : on ? -round(f.until(f.clip.lets) * 60) : -999;
    if (done < 0 && now >= at) {
      done = i;
      if (how === 'roll') {
        I.mag = 1;
        I.yaw = p.yaw + PI / 2;
      }
      if (how === 'whirl' || how === 'catch') I.castHeld = true;
      p.press({ whirl: 'cast', catch: 'cast' }[how] || how);
    }
    if (done >= 0 && how === 'catch') {
      if (i === done + 4) I.castHeld = false;
      if (i === done + 12) {
        p.press('cast');
        I.castHeld = true;
      }
    }
    if (told.answered.length || told.burst.length) break;
    step(1);
  }
  const a = told.answered[0],
    b = told.burst[0];
  I.mag = 0;
  return { how: a ? a.how : b && b.on && b.on.hero ? 'hit' : b ? 'missed' : 'nothing', f, life, now: let_ };
};
// how many frames there are in which pressing it is right
const window_ = async (how, want, from, to, by = 4) => {
  let n = 0;
  for (let at = from; at <= to; at += by) if ((await answer(how, at)).how === want) n += by;
  return n;
};

const R = { shoal: 'shoal.choir', parish: 'parish.refuge', kelp: 'kelp.ropewalk' };
for (const region of ENV.REGION ? [ENV.REGION] : ['shoal', 'parish', 'kelp']) {
  await go(R[region]);
  if (region === 'shoal') {
    // ───── when
    {
      fresh();
      const B = between('jars', 1, 6, HURL.ways.claw);
      p.reset([B.at[0], World.height(B.at[0], B.at[2]), B.at[2]], B.a + PI);
      const fs = [await spawn('chorister', B.by[0], B.by[2], B.a), await spawn('chorister', B.by[0] + 0.9, B.by[2], B.a, { seed: 6 })];
      for (const f of fs) f.rouse(true);
      for (let i = 0; i < 240 && fs.some(f => f.state !== 'fight'); i++) step(1);
      const can = () => (fs.forEach(f => (f.mind.d = f.dist())), fs.map(f => !!(p.reset([B.at[0], World.height(B.at[0], B.at[2]), B.at[2]], B.a + PI), Hurl.can(f, f.mind)) && !!Hurl.pick(f)));
      delete G.did.hurled;
      check(can().every(v => !v), 'they throw things before he has');
      G.did.hurled = 1;
      const now = can();
      check(now.some(v => v), 'they never think of it');
      const f = fs[now.indexOf(true)],
        o = fs.find(q => q !== f);
      f.mind.jar = Hurl.pick(f);
      PLANS.fetch.start(f.mind);
      check(!Hurl.can(o, o.mind), 'two at once');
      f.armful.end();
      G.bossF = { dead: false };
      check(!Hurl.can(f, f.mind), 'in the middle of a fight with a keeper');
      G.bossF = null;
    }
    G.did.hurled = 1;
    // ───── by itself, among others, and not all the time
    {
      fresh();
      Math.random.seed(2); // whether they think of it is luck: two to four times in this while, whatever else in the game draws lots
      const B = between('jars', 0, 6, HURL.ways.claw);
      p.reset([B.at[0], World.height(B.at[0], B.at[2]), B.at[2]], B.a + PI);
      const fs = [];
      for (let i = 0; i < 3; i++) fs.push(await spawn('chorister', B.by[0] + (i - 1) * 1.2, B.by[2] + (i % 2), B.a, { seed: 5 + i, part: ['tenor', 'treble', 'bass'][i] }));
      for (const f of fs) {
        f.rouse(true);
        f.hp = f.maxHp = 1e5;
      }
      const when = [];
      let n = 0;
      for (let i = 0; i < 60 * 75; i++) {
        const c = fs.reduce((a, f) => [a[0] + f.pos[0] / 3, a[1] + f.pos[2] / 3], [0, 0]),
          d = hypot(c[0] - p.pos[0], c[1] - p.pos[2]);
        Object.assign(I, { mag: 1, run: d < 4.5, yaw: yawOf([c[0], 0, c[1]], p.pos) + (d < 5 ? 0.4 : d > 7 ? PI : 1.6) });
        Object.assign(p, { hp: p.maxHp, st: 100 });
        step(1);
        check(fs.filter(f => f.armful).length < 2, 'two of them at once');
        if (told.hurled.length > n) {
          n = told.hurled.length;
          when.push(i / 60);
        }
      }
      check(n >= 1 && n <= 7, `in 75 seconds three of them threw ${n} jars`);
      check(when.every((t, i) => !i || t - when[i - 1] > HURL.rest[0]), 'one straight after the other: ' + when.map(t => t.toFixed(0)));
      out.byThemselves = n;
    }
    // ───── how
    for (const part of ['tenor', 'treble', 'bass']) for (const of of [0, 2]) out[part + of] = await throws('jars', of, 'chorister', { part }, part + ' with jar ' + of);
    for (const [i, who] of ['osmund', 'jory'].entries()) out[who] = await throws('jars', i, 'hollow', { who }, who);
    // ───── his answers
    out.cut = await window_('atk', 'cut', -8, 20);
    out.light = await window_('flare', 'light', 0, 32);
    out.back = await window_('heavy', 'back', -36, 0);
    check(out.cut >= 12 && out.light >= 12 && out.back >= 12, `he has too little time: ${out.cut}, ${out.light} and ${out.back} frames`);
    check((await answer('roll', 0)).how === 'missed', 'a roll does not get him out of the way');
    check((await answer('whirl', -36)).how === 'cut', 'it gets through the whirling chain');
    {
      // sent back, it is his
      const { how, f, life } = await answer('heavy', -20, { of: 0 });
      check(how === 'back', 'it does not go back');
      till(120, () => told.burst.length);
      step(5);
      check(told.burst[0] && told.burst[0].on === f && life - f.hp > 12, 'sent back, it does not hurt whoever threw it: ' + (life - f.hp).toFixed(1));
      check(f.soak && f.soak.oil > 0.3, 'and there is no oil on it');
      clean(f, 'sent back');
    }
    {
      const { how, f } = await answer('catch', -14, { lock: true });
      check(how === 'catch' && p.cast.f && p.cast.f.ware, 'he does not catch it: ' + how);
      const hp = p.hp;
      check(till(90, () => p.cast.phase === 'swing') >= 0, 'and does not swing it');
      step(70);
      I.castHeld = false;
      check(till(60, () => Flail.list.some(q => q.by === p && q.f.ware) || told.burst.length) >= 0 && p.hp === hp, 'and does not throw it');
      clean(f, 'caught');
    }
    // the oil burns in the light, and not on him
    {
      const hp = p.hp;
      await answer('flare', 14);
      step(60);
      check(Scald.list.length && p.hp >= hp - 4 && !(GoreHero.f.soak && GoreHero.f.soak.oil > 0), 'oil that burst in his light should burn on the ground, and none of it be on him');
    }
    // ───── struck while it holds one
    {
      const f = await scene('jars', 0, 'chorister', { part: 'tenor' });
      check(till(600, () => f.armful && f.armful.w && f.ct > 0.9) >= 0, 'it never held it');
      const hp = f.hp;
      f.hurt(4, 6, { p: f.core(), dir: [0, 0, 1], swing: [1, 0, 0], part: 'body', by: p, move: 'L1' });
      step(3);
      check(told.overhead.length === 1 && told.burst.length === 1 && told.burst[0].on === f, 'struck, it goes on holding it');
      check(hp - f.hp > 14 && f.soak && f.soak.oil > 0.3, 'and it does not break over its own head');
      check(f.state !== 'attack', 'and it goes on as if nothing had happened');
      clean(f, 'struck');
    }
    // it dies with it over its head
    {
      const f = await scene('jars', 1);
      till(600, () => f.armful && f.armful.w && f.ct > 0.9);
      f.hurt(1e4, 10, { p: f.core(), dir: [0, 0, 1], swing: [1, 0, 0], part: 'body', by: p, move: 'L1' });
      check(f.dead, 'it should be dead');
      clean(f, 'dead');
    }
    // somebody has broken it before it could take it
    {
      const f = await scene('jars', 1),
        a = f.armful;
      till(600, () => f.move === 'hurl' && f.ct > 0.2);
      for (let i = 0; i < 6 && Wares.whole(a.t, a.of); i++) a.t.hurt({ p: a.p, d: [0, 0, 1], hard: 6, wide: 0.5, by: p });
      check(!Wares.whole(a.t, a.of), 'it is still whole');
      step(60);
      check(!told.hurled.length && !f.armful, 'it throws what is not there any more');
      clean(f, 'broken before');
    }
    // ───── oil on him
    {
      const f = await scene('jars', 0);
      check(till(700, () => told.burst.length) >= 0, 'never thrown');
      const h = GoreHero.f;
      check(h.soak && h.soak.oil > 0.9 && G.did.oiledHim, 'there is no oil on him');
      f.gone = true;
      G.clearFoes();
      till(120, () => p.state === 'move');
      step(150);
      check(h.soak.oil > 0.9 && !(h.soak.fire > 0), 'it burns by itself, or does not last: his own lantern must not do it');
      const roll = () => {
        p.st = 100;
        Object.assign(I, { mag: 1, yaw: p.yaw + 2.2 });
        p.press('roll');
        step(12);
        I.mag = 0;
        step(48);
      };
      roll();
      check(abs(h.soak.oil - 0.5) < 0.06, 'one roll should take off half of it');
      roll();
      check(!h.soak || !(h.soak.oil > 0.01), 'and two all of it');
      // and alight
      Soak.oil(h, 1, h.core());
      const hp = p.hp;
      p.press('flare');
      check(till(60, () => h.soak.fire > 0) >= 0, 'his raised lantern does not set him alight');
      const T = till(500, () => !(h.soak && h.soak.fire > 0));
      out.burns = [round(T / 6) / 10, round((hp - p.hp) * 10) / 10];
      check(T > 90 && T < 320 && hp - p.hp > 5 && hp - p.hp < 25, 'he burns for ' + out.burns);
      // it never takes the last of his life
      p.hp = 3;
      Scald.list.length = 0;
      Soak.oil(h, 1, h.core());
      Soak.light(h);
      step(120);
      check(!p.dead && p.hp >= 1 && p.hp < 3, 'the last of his life is his: ' + p.hp);
      roll();
      roll();
      check(!(h.soak && h.soak.fire > 0), 'two rolls do not put it out');
      p.hp = p.maxHp;
      // nor is there any left after he has rested
      Soak.oil(h, 1, h.core());
      Bus.emit('rest', {});
      step(3);
      check(!h.soak, 'he rests, and is still covered in it');
    }
  }
  if (region === 'parish') {
    out.creel = await throws('creels', 0, 'chorister', { part: 'treble' }, 'treble with a creel');
    let most = 0;
    for (let n = 0; n < 6 && !most; n++) {
      const f = await scene('creels', 0, 'chorister', { seed: 5 + n });
      till(700, () => told.burst.length);
      f.gone = true;
      G.clearFoes();
      step(4);
      most = max(most, Cling.list.filter(s => s.f.hero).length);
    }
    check(most > 0 && most <= HURLED.crabs, 'crabs on him: ' + most);
    till(120, () => p.state === 'move');
    if (Cling.list.some(s => s.f.hero)) {
      Object.assign(I, { mag: 1, yaw: p.yaw + 2.2 });
      p.press('roll');
      step(20);
      I.mag = 0;
      check(!Cling.list.some(s => s.f.hero), 'he rolls, and they still hold on');
    }
    out.crabs = most;
  }
  if (region === 'kelp') {
    const f = await scene('creel', 0);
    till(700, () => air());
    p.heat = 9;
    till(200, () => told.burst.length);
    step(3);
    check(p.heat === 0 && GoreHero.f.soak && GoreHero.f.soak.water > 0.5, 'water goes over him, and his anchor still burns');
    clean(f, 'eels');
  }
}
return out;
