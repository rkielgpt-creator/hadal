// MODE=opening|traits|toll SKILL=0.35 RUNS=10 WHERE=kelp node tools/dry.mjs tests/balance.js --seed 1
// A scripted player fights with late, imperfect hands, to compare one set of rules with another on the same script. Not a judge of fun, and its
// numbers are only worth something beside each other. SKILL: how many blows it sees coming. (Before 28 December 2026 it saw none at all, whatever SKILL said: compare numbers
// from before with SKILL=0.) PLAIN=1 turns off winning back and slack water.
// MODE=hermit|ondrel: the bigger fights of the first shore. Their tells are not read from their moves: SKILL is the share of blows rolled through.
// MODE=duel WHO=penitent,hound*3: one creature after another (or three hounds at once) by itself on open ground, which of its moves landed, and how
// often it was knocked open. chorister:bass and hollow:rafe name one of a kind, sisters:treble+sisters:bass is two at once.
// HEAVY=0.2: the share of his strikes that are heavy ones.
// MODE=rooms: the fights of a region as they stand (WHERE), one life each. Every dare is taken by a player who does nothing special to win it.
// WHIRL=1 whirls the anchor whenever two are near, WHIRL=2 whenever anyone is; the pair and trio modes are fights against two and three singers.
// FLAIL=1 swings and throws a light foe when there is another to throw it at, FLAIL=2 whenever it can.
// SNEAK=1 covers the lantern as long as nobody knows of him, and goes round behind the nearest of them for the first strike. For MODE=rooms.
await boot();
Work.ms = 100;
const MODE = ENV.MODE || 'opening', SKILL = +(ENV.SKILL || 0.5), HEAVY = +(ENV.HEAVY || 0.2), RUNS = +(ENV.RUNS || 10), WHIRL = +(ENV.WHIRL || 0), FLING = +(ENV.FLAIL || 0), SNEAK = +(ENV.SNEAK || 0), BOSS = MODE === 'hermit' || MODE === 'ondrel';
if (ENV.PLAIN) Answer.EDGE = -9, Answer.SHARE = 0;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
const p = G.player, seen = { whirls: 0, swung: 0, thrown: 0, slips: 0, back: 0, hits: 0, taken: 0, rolls: 0, opened: 0, crept: 0, ambush: 0 };
G.onDeath = () => {}; // each run is over when he falls
Bus.on('hit', e => (e.move === 'castS' && seen.whirls++, e.move === 'swung' && seen.swung++, e.move === 'thrown' && seen.thrown++));
Bus.on('slip', () => seen.slips++);
Bus.on('ambush', () => seen.ambush++);
{
  const f = G.stanceBroken;
  G.stanceBroken = (...a) => (seen.opened++, f.apply(G, a));
}
Bus.on('hurt', e => (seen.hits++, (seen.taken += e.dmg)));
{
  const f = Answer.struck;
  Answer.struck = (...a) => {
    const n = f.apply(Answer, a);
    seen.back += n;
    return n;
  };
}
const bot = { I: { mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 } };
Input.read = () => ({ ...bot.I });
Input.take = () => [];
const gauss = (m, s) => m + s * sqrt(-2 * log(1 - random())) * cos(TAU * random()), log = Math.log;
// which way to walk to get to `to`: straight, or round what stands in the way, keeping to the side it went round last
const path = { side: 1, till: 0 };
const way = to => {
  const a = yawOf(p.pos, to),
    d = min(2.6, dist2(p.pos, to) - 0.8),
    free = b => {
      for (let s = 0.3; s < d; s += 0.3) {
        const x = p.pos[0] + sin(b) * s, z = p.pos[2] + cos(b) * s;
        if (World.blockers(x, z, p.r).some(q => hypot(q[0] - x, q[1] - z) < q[2] + p.r * 0.9) || (s < 1.3 && World.walk(x, z) > 0)) return false;
      }
      return true;
    };
  if (G.time > path.till && free(a)) return a;
  for (const side of [path.side, -path.side])
    for (let o = 0.35; o < 2.5; o += 0.35)
      if (free(a + o * side)) {
        path.side = side;
        path.till = G.time + 0.35;
        return a + o * side;
      }
  return a;
};
// Nobody knows of him yet: in the dark, round behind the nearest of them, wide enough that it does not see him, and strike
const sneak = () => {
  const L = G.foes.filter(f => f.mind && !f.dead && !f.gone && !f.dormant && !f.keeper && dist2(f.pos, p.pos) < 26);
  if (!L.length || L.some(f => f.roused && dist2(f.pos, p.pos) < 14)) return (sneak.t = 0), false;
  // and he has only so much patience
  if ((sneak.t = (sneak.t || 0) + 1 / 30) > 30) return false;
  const I = bot.I;
  // an eye opens: he stands still until it closes
  const most = max(...L.map(f => f.mind.alert));
  if (Dark.on && most > (sneak.waits ? 0.06 : 0.16) && p.state === 'move' && (sneak.waits = (sneak.waits || 0) + 1 / 30) < 5) return (I.mag = 0), true;
  if (most < 0.06) sneak.waits = 0;
  const f = L.sort((a, b) => dist2(a.pos, p.pos) - dist2(b.pos, p.pos))[0], d = dist2(f.pos, p.pos) - f.r;
  if (!Dark.on && d < 15 && p.state === 'move') Dark.cover(p);
  const a = wrapA(yawOf(f.pos, p.pos) - f.yaw), ahead = (f._ahead = abs(a) < (f._ahead === false ? 1.2 : 2.3));
  if (d < 1.6 && !ahead && p.state === 'move') return (I.mag = 0), (I.yaw = yawOf(p.pos, f.pos)), p.press('atk'), seen.crept++, true;
  // where he goes next: along a circle round it, or straight for its back
  const b = f.yaw + a + (ahead ? (a > 0 ? 0.7 : -0.7) : 0), r = ahead ? max(5.5, min(d, 8)) : 0;
  I.yaw = way([f.pos[0] + sin(b) * r, 0, f.pos[2] + cos(b) * r]);
  I.mag = 1;
  return true;
};
// one decision a frame. goal: where to walk when nobody is up
const think = goal => {
  const I = bot.I;
  I.run = false;
  I.heavyHeld = false;
  if (SNEAK && !p.dead && sneak()) return;
  if (p.held) return void (random() < 0.2 && p.press('roll')); // and whoever is held struggles
  const L = G.foes.filter(f => !f.dead && !f.gone && !f.dormant && dist2(f.pos, p.pos) < (BOSS ? 40 : 14)).sort((a, b) => dist2(a.pos, p.pos) - dist2(b.pos, p.pos)), f = L[0];
  for (const o of L) {
    // sees a blow coming, or does not, and is early or late
    // (a keeper that is not a Walker has a 'wind' as long as its blow takes to land)
    const at = o.state === 'wind' ? o.st : o.ct, hit = o.state === 'wind' ? o.dur : o.state === 'attack' && o.clip && o.clip.hit && (o.clip.hit.find(h => h[0] > o.ct) || [0])[0];
    if (!hit) {
      o._sees = null;
      continue;
    }
    if (o._sees !== o.move + o.clip) {
      o._sees = o.move + o.clip;
      o._lead = random() < SKILL ? max(0.02, gauss(0.17, 0.09)) : -1;
    }
    if (o._lead > 0 && dist2(o.pos, p.pos) < (o.tall ? 7 : 4.2) && hit - at < o._lead && at < hit) {
      o._lead = -1;
      if (p.st > 5) {
        const side = random() < 0.5 ? 1 : -1;
        I.mag = 1;
        I.yaw = yawOf(p.pos, o.pos) + side * 1.3;
        p.press('roll');
        seen.rolls++;
        return;
      }
    }
  }
  if (p.hp < p.maxHp * 0.38 && p.flask > 0 && (!f || dist2(f.pos, p.pos) > 2.6 || random() < 0.02)) return void (I.mag = 0, p.state === 'move' && p.press('heal'));
  const C = p.cast;
  I.castHeld = C.on && (/^(wind|ring)$/.test(C.phase) ? !!WHIRL : FLING > 0 && (/^(bite|come)$/.test(C.phase) || (C.phase === 'swing' && C.turns < 1)));
  if (FLING && f && !C.on && p.st > 45 && p.state === 'move' && (FLING > 1 || L.length > 1) && random() < 0.06) {
    const o = L.find(o => Flail.can(o) && dist2(o.pos, p.pos) > 1.8 && dist2(o.pos, p.pos) < C.reach);
    if (o) return void ((I.mag = 0.3), (I.yaw = yawOf(p.pos, o.pos)), p.press('cast'));
  }
  if (WHIRL && f && !p.cast.on && p.st > 45 && p.state === 'move' && L.filter(o => dist2(o.pos, p.pos) < 3).length >= (WHIRL === 1 ? 2 : 1) && random() < 0.12) return void ((I.mag = 0), (I.castHeld = true), p.press('cast'));
  const to = f ? f.pos : goal;
  if (!to) return void (I.mag = 0);
  const d = dist2(to, p.pos) - (f ? f.r : 0), tired = p.st < 25;
  I.yaw = way(to);
  if (f && tired && d < 3) return void ((I.mag = 0.8), (I.yaw += PI));
  I.mag = d > (f ? 1.35 : 0.4) ? 1 : 0;
  if (f && d < 1.7 && p.st > 20 && !p.buf && random() < 0.12) p.press(f.open > 0 || random() >= HEAVY ? 'atk' : 'heavy');
};
const life = (goal, over, limit = 150) => {
  const t = G.time;
  while (!p.dead && !over() && G.time - t < limit) {
    think(goal());
    step(1, 1 / 30);
  }
  return G.time - t;
};
const fresh = (at, yaw = 0) => {
  G.later.length = 0;
  G.slowT = G.stop = 0;
  G.restage(true);
  p.reset(at, yaw);
  G.easy = 1;
  step(3);
};
if (BOSS) {
  const take = p.takeHit;
  p.takeHit = function (h) {
    if (this.dead || G.cut || this.inv > 0) return 'none';
    if (this.st > 5 && random() < SKILL) {
      this.st -= 20;
      this.inv = 0.3;
      Answer.dodged(this, random() * 0.35, h);
      seen.rolls++;
      return 'dodge';
    }
    return take.call(this, h);
  };
}
const out = { MODE, SKILL, rules: ENV.PLAIN ? 'plain' : 'new', WHIRL, FLAIL: FLING, SNEAK };
const tally = n => Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, +(v / n).toFixed(1)]));
if (BOSS) {
  let won = 0, secs = 0, left = 0;
  for (let i = 0; i < RUNS; i++) {
    G.slain = {};
    G.cine = G.bossF = null;
    G.cut = false;
    for (const s of ['c1', 'c2', 'c3', 'c4', 'hermit', 'ondrel']) Shoal[s].dead = false;
    Shoal.fight = Shoal.arena = false;
    fresh([0, 0, MODE === 'hermit' ? 49 : 90]);
    await null;
    p.flask = p.maxFlask;
    for (const s of ['c1', 'c2', 'c3', 'c4', 'hermit']) if (s !== MODE && Shoal[s].foe) Shoal[s].foe.dormant = true;
    const f = Shoal[MODE].foe;
    if (MODE === 'ondrel') {
      Shoal.met = true;
      Shoal.begin(f, true);
    }
    secs += life(() => f.pos, () => f.dead, 240);
    if (f.dead) won++;
    left += max(0, f.hp) / f.maxHp;
  }
  Object.assign(out, { won: won / RUNS, left: +(left / RUNS).toFixed(2), secs: round(secs / RUNS), ...tally(RUNS) });
} else if (MODE === 'opening') {
  // from the first light to the last singer before the bell, on one life
  let won = 0, secs = 0, far = 0, slow = 0;
  const all = () => ['c1', 'c2', 'c3', 'c4'].map(k => Shoal[k]);
  for (let i = 0; i < RUNS; i++) {
    G.slain = {};
    for (const s of all()) s.dead = false;
    fresh([0, 0, 6]);
    const left = () => all().filter(s => !s.dead);
    secs += life(() => { const s = left()[0]; return s && [s.o.x, 0, s.o.z - (s === Shoal.c1 ? 3 : 0)]; }, () => !left().length);
    if (!left().length) won++;
    else if (!p.dead) slow++;
    far += 4 - left().length;
  }
  Object.assign(out, { won: won / RUNS, slow, felled: far / RUNS, secs: round(secs / RUNS), ...tally(RUNS) });
} else {
  G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
  await G.followCurrent();
  await App.follow;
  step(16);
  const land = async id => {
    if (id !== G.region) {
      await G.travel(id, { land: true, seed: 112 });
      await App.follow;
      step(16);
    }
    return G.beacons.find(b => b.on && b.node != null);
  };
  if (MODE === 'duel') {
    // each creature by itself on open ground against a fresh hero, with as many of them as it says
    World.height = () => 0;
    World.collide = (x, z) => [x, z];
    out.duel = {};
    for (const w of (ENV.WHO || 'chorister,hollow').split(',')) {
      const who = w.split('+').flatMap(q => Array(+(q.split('*')[1] || 1)).fill(q.split('*')[0].split(':'))), by = {}, was = { ...seen };
      let won = 0, secs = 0;
      const off = Bus.on('hurt', e => e.by && e.by.move && (by[e.by.move] = (by[e.by.move] || 0) + 1));
      for (let i = 0; i < RUNS; i++) {
        fresh([0, 0, 0]);
        G.clearFoes();
        p.flask = 0;
        const L = [];
        for (const [k, [id, kind]] of who.entries()) L.push(await G.spawnFoe(id, { x: (k - (who.length - 1) / 2) * 2.4, z: 7, yaw: PI, seed: 31 * i + k, ...(kind && { part: kind, who: kind }) }));
        for (const f of L) f.rouse ? f.rouse(true) : (f.intro || f.begin || f.wake).call(f);
        secs += life(() => null, () => L.every(f => f.dead), 120);
        if (L.every(f => f.dead)) won++;
      }
      off && off();
      out.duel[w] = { won: won / RUNS, secs: round(secs / RUNS), taken: round((seen.taken - was.taken) / RUNS), hits: +((seen.hits - was.hits) / RUNS).toFixed(1), opened: +((seen.opened - was.opened) / RUNS).toFixed(1), by };
    }
  } else if (MODE === 'traits') {
    // the same pair of singers, one of them marked
    const b = await land('shoal'), at = Toll.spots(b);
    out.traits = {};
    for (const t of [false, ...Traits.ids()]) {
      let won = 0, secs = 0;
      const was = seen.taken;
      for (let i = 0; i < RUNS; i++) {
        fresh(G.placeOf(b.id).p, b.yaw);
        for (const f of G.foes) if (f.spot.o.node != null) f.dormant = true;
        const s = [t, false].map((trait, k) => G.spawnFoe('chorister', { x: at[(i * 7 + k * 5) % at.length][0], z: at[(i * 7 + k * 5) % at.length][2], guest: true, trait, part: 'tenor' }));
        step(2);
        for (const q of s) q.foe && q.foe.rouse(true);
        secs += life(() => null, () => s.every(q => q.dead), 90);
        if (s.every(q => q.dead)) won++;
      }
      out.traits[t || 'none'] = [won / RUNS, round(secs / RUNS), round((seen.taken - was) / RUNS)];
    }
  } else if (MODE === 'rooms') {
    out.rooms = {};
    out.dares = {};
    for (const id of (ENV.WHERE || 'parish,kelp,vents').split(',')) {
      await land(id);
      for (let k = 0; k < 40; k++)
        for (const n of World.nodes.slice())
          if (n && n.doors) n.doors.forEach((d, i) => (d.to === undefined || d.to < 0) && World.nodes.length < 60 && World.realm.decide(n, d, i, 0));
      for (const n of World.nodes.filter(n => n && n.kind === 'fight')) {
        await G.travel(id, { node: n.id, at: { p: [n.x, n.y || 0, n.z], yaw: n.yaw }, quiet: true });
        await App.follow;
        step(4);
        const t = Dare.of(n), who = {};
        for (const q of n.foes) who[q.id] = (who[q.id] || 0) + 1;
        let won = 0, stuck = 0, secs = 0, dared = 0;
        const was = seen.taken, off = Bus.on('dare', e => e.phase === 'won' && dared++);
        for (let i = 0; i < RUNS; i++) {
          n.flags.dare = 0;
          fresh([n.x, n.y, n.z], n.yaw);
          Life.again();
          for (let k = 0; k < 40 && Dare.mine(n).some(s => !s.foe); k++) await null, step(1);
          const [x, , z] = n.world(0, -n.r * 0.6);
          p.reset([x, World.height(x, z), z], n.yaw);
          p.flask = p.maxFlask;
          const e = Dare.lamps.find(e => e.n === n), up = () => Dare.mine(n).filter(Dare.up);
          if (e) Dare.take(n, e.t, e.pay, e.p);
          secs += life(() => up().map(s => (s.foe ? s.foe.pos : [s.o.x, 0, s.o.z])).sort((a, b) => dist2(a, p.pos) - dist2(b, p.pos))[0], () => !up().length, 120);
          step(2);
          if (!up().length) won++;
          else if (!p.dead) stuck++;
          Dare.end('gone');
        }
        if (typeof off === 'function') off();
        if (SNEAK) out.crept = tally(1);
        out.rooms[n.tpl + '.' + n.id] = `${Object.entries(who).map(([k, v]) => v + ' ' + k).join(', ')}: won ${won}/${RUNS}, stuck ${stuck}, ${round(secs / RUNS)}s, taken ${round((seen.taken - was) / RUNS)}${t ? `, ${t.id} ${dared}/${RUNS}` : ''}`;
      }
    }
  } else if (MODE === 'restless') {
    // each creature as a restless one of the first and the sixth rank, against a hero who has raised nothing (LEVEL: each measure raised so far)
    out.kinds = {};
    for (const k in Growth.lv) Growth.lv[k] = +(ENV.LEVEL || 0);
    Growth.tally();
    const b = await land(ENV.WHERE || 'kelp'), at = Toll.spots(b);
    out.LEVEL = +(ENV.LEVEL || 0);
    for (const id of ENV.ONLY ? [ENV.ONLY] : Restless.who(G.region))
      for (const rank of [-1, 0, 5]) {
        // -1: an ordinary one with the same trait, to compare with
        let won = 0, secs = 0;
        const was = seen.taken;
        for (let i = 0; i < RUNS; i++) {
          fresh(G.placeOf(b.id).p, b.yaw);
          p.flask = p.maxFlask;
          for (const f of G.foes) if (f.spot.o.node != null) f.dormant = true;
          const q = at[(i * 7) % at.length], s = G.spawnFoe(id, { x: q[0], z: q[2], guest: true, trait: ['barnacled', 'riptide', 'thirsting', 'lampdrunk'][i % 4], seed: i });
          step(2);
          await null;
          if (rank >= 0) Restless.dress(s.foe, { name: 0, rank });
          s.foe.rouse && s.foe.rouse(true);
          secs += life(() => s.foe.pos, () => s.dead, 150);
          if (s.dead) won++;
        }
        out.kinds[id + ' ' + rank] = [won / RUNS, round(secs / RUNS), round((seen.taken - was) / RUNS)];
      }
  } else if (MODE === 'pair' || MODE === 'trio') {
    const b = await land('shoal'), at = Toll.spots(b);
    let won = 0, secs = 0;
    for (let i = 0; i < RUNS; i++) {
      fresh(G.placeOf(b.id).p, b.yaw);
      for (const f of G.foes) if (f.spot.o.node != null) f.dormant = true;
      const s = ['tenor', 'treble', 'bass'].slice(0, { pair: 2, trio: 3 }[MODE]).map((part, k) => G.spawnFoe('chorister', { x: at[(i * 7 + k * 5) % at.length][0], z: at[(i * 7 + k * 5) % at.length][2], guest: true, trait: false, part }));
      step(2);
      await null;
      for (const q of s) q.foe && q.foe.rouse(true);
      secs += life(() => null, () => s.every(q => q.dead), 90);
      if (s.every(q => q.dead)) won++;
    }
    Object.assign(out, { won: won / RUNS, secs: round(secs / RUNS), ...tally(RUNS) });
  } else {
    out.waves = {};
    for (const id of (ENV.WHERE || 'shoal,parish,kelp').split(',')) {
      const b = await land(id), L = [];
      for (let i = 0; i < RUNS; i++) {
        fresh(G.placeOf(b.id).p, b.yaw);
        for (const f of G.foes) if (f.spot.o.node != null && !f.spot.o.guest) f.dormant = true;
        Toll.start(b);
        let n = 0;
        for (const t = G.time; !p.dead && Toll.on && G.time - t < 300;) {
          n = Toll.on.n;
          if (Toll.on.card) {
            const a = [...Layer.top.el.querySelectorAll('.acts button')];
            a[floor(random() * 3)].click();
          }
          think([b.p[0] + 2, b.p[1], b.p[2] + 1]);
          step(1, 1 / 30);
          await null; // whoever waits for a creature hears of it between frames, as in the game
        }
        L.push(n);
        Toll.finish('gone');
      }
      out.waves[id] = L.sort((a, b) => a - b).join(' ');
    }
  }
}
return out;
