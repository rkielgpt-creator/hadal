// node tools/dry.mjs tests/breaks.js --seed 112          REGION=kelp: that one alone
// What stands about and can be broken: every kind has a room here that shows it. Its twin made of parts is as large as the whole. A few strikes
// break it, the whole is left out and its walls are gone, what it held comes out, and all of it comes to rest on the ground or in the water. It lies as it
// lay when he comes back, and stands again after a rest. Whatever flies, falls or rolls does it too, but a roll only what is light and a run only what is frail. Many at once find
// room, and nothing is left when he goes.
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
  told = [],
  heard = [],
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 };
Input.read = () => ({ ...I });
Input.take = () => [];
Bus.on('broken', e => told.push(e));
const { play } = Snd;
Snd.play = function (n, o) {
  heard.push(n);
  return play.call(this, n, o);
};
// where each kind is looked at, and what is to be seen when it breaks
const ROOMS = {
  shoal: { jars: 'shoal.choir', wax: 'shoal.choir', bones: 'shoal.choir' },
  parish: { cask: 'parish.lodge', creels: 'parish.refuge', pew: 'parish.nave', candles: 'parish.nave' },
  kelp: { creel: 'kelp.ropewalk', coracle: 'kelp.boats' },
  vents: { crucibles: 'vents.gate', lamp: 'vents.gate', mould: 'vents.moulds' },
};
for (const id in Break.defs) check(Object.values(ROOMS).some(r => r[id]), `no room here shows a ${id}`);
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
  check(packs.length && Assets.want(packs), 'nothing to break in ' + room);
  p.inv = 1e9;
};
const fresh = () => {
  C.drop();
  Break.again();
  G.clearFoes();
  Scald.list.length = 0;
  I.mag = 0;
  I.run = I.castHeld = false;
  told.length = heard.length = 0;
};
// a spot dist from t with nothing between, and level ground: [x, y, z, the way to it]
const near = (t, dist) => {
  const m = t.heart() || t.mid;
  let best = null,
    bs = -3.6;
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * TAU,
      x = m[0] + sin(a) * dist,
      z = m[2] + cos(a) * dist;
    if (World.walk(x, z) > -0.35) continue;
    let s = -abs(World.height(x, z) - t.p[1]) * 3;
    if (World.walk(m[0] - sin(a) * 1.1, m[2] - cos(a) * 1.1) > -0.45) s -= 0.6; // nor through it into the water
    for (let d = 0.4; d < dist + 0.3; d += 0.3) {
      const X = m[0] + sin(a) * d,
        Z = m[2] + cos(a) * d;
      if (World.walk(X, Z) > 0.3) s -= 1;
      else if (d > 0.8 && World.walk(X, Z) > -0.3) s -= 0.5; // along the water's edge nobody gets there
      s -= max(0, abs(World.height(X, Z) - World.height(m[0], m[2])) - 0.3) * 2; // a bank or a drop on the way
      for (const q of World.solids) if (q.thing !== t) s -= max(0, q[2] + 0.35 - hypot(q[0] - X, q[1] - Z)) * 3;
      for (const o of Break.list) if (o !== t && dist2(o.p, [X, 0, Z]) < o.far + 0.25) s -= 0.7;
      for (const h of Hooks.list) if (hypot(h.p[0] - X, h.p[2] - Z) < 1) s -= 1;
    }
    if (s > bs) {
      bs = s;
      best = [x, World.height(x, z), z, a + PI];
    }
  }
  if (best) best.k = bs;
  return best;
};
// before the nearest thing that is left of it, from a side with room
const before = t => {
  const L = t.wreck ? t.left : t.shell;
  let best = null,
    bs = -1.2;
  for (const c of L.filter((_, i) => i % Math.ceil(L.length / 8) === 0)) {
    const m = vlerp(c[0], c[1], 0.5);
    if (m[1] - World.height(m[0], m[2]) > 1.9) continue;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU,
        x = m[0] + sin(a) * (0.95 + c[2]),
        z = m[2] + cos(a) * (0.95 + c[2]),
        y = World.height(x, z);
      if (World.walk(x, z) > -0.35 || y < -0.05) continue;
      let s = min(1, -World.walk(x, z)) - abs(y - t.p[1]) * 3;
      for (const q of World.solids) s -= max(0, 0.32 + q[2] - hypot(q[0] - x, q[1] - z)) * 5;
      if (s > bs) {
        bs = s;
        best = [x, y, z, a + PI];
      }
    }
  }
  return best;
};
const put = q => {
  p.reset(q.slice(0, 3), q[3]);
  p.hp = p.maxHp;
  p.st = 100;
  p.lock = null;
  Input.held.cast = 0;
  G.cam.yaw = q[3];
  step(12);
  G.cam.yaw = q[3];
  p.inv = 1e9;
};
const lots = t => t.wreck.lots.filter(l => l.parts.length);
// all of it lies still, on something
const rests = (t, what) => {
  let i = 0;
  for (; i < 1500 && (t.wreck.awake || (t.live && t.live.length)); i++) step(1);
  check(i < 1500, `${what} never comes to rest: ${lots(t).filter(l => l.rest <= 0.3).length} of ${lots(t).length}, ${t.live ? t.live.length : 0} alive`);
  const w = t.wreck;
  for (const v of [...w.x, ...w.q]) check(v === v, `${what}: NaN`);
  w.dig();
  for (const l of lots(t)) {
    const P = l.P.map(c => vadd(l.x, qrot(l.q, c))),
      deep = max(...P.map(q => World.height(q[0], q[2]) - q[1])),
      off = min(...P.map(q => q[1] - w.floor(q[0], q[2]))); // one end of it may well stand out over a step
    check(deep < 0.12, `${what}: a piece lies ${deep.toFixed(2)} m under the ground`);
    check(l.wet || off < 0.05, `${what}: a piece hangs ${off.toFixed(2)} m in the air`);
  }
};
const whole = (t, what) => {
  check(!t.wreck && !t.empty && !Batches.hidden(t.stat, t.i), `${what} is not whole`);
  for (const s of t.solids) check(s.on && Break.land(t.n).r.solids.includes(s.o), `one can walk through ${what}`);
};
const out = {};
// ───── the hand-made shore, which is no room, has some too
if (!ENV.REGION || /shoal/.test(ENV.REGION)) {
  const shore = broken => {
    const n = World.nodes[0],
      L = Break.list.filter(t => t.n === n),
      J = L.filter(t => t.d.id === 'jars').sort((a, b) => a.p[2] - b.p[2]);
    check(n.kind === 'base' && J.length > 1 && L.some(t => t.d.id === 'wax') && L.some(t => t.d.id === 'bones'), 'nothing on the shore can be broken');
    // the title has shown it with other jars: those are gone
    check(World.statics.filter(s => s.name === 'sho_jars').length === J.length, 'jars that nobody knows of');
    check(J.every(t => t.solids.length === 3) && World.baked.filter(s => s.thing && s.thing.d.id === 'jars').length === 3 * (J.length - broken), 'walls that nobody knows of');
    for (const t of L.filter(t => !broken || t !== J[0])) whole(t, t.d.id + ' on the shore');
    return J;
  };
  for (let i = 0; i < 900 && !Assets.want(['brk_shoal']); i++) await new Promise(r => setTimeout(r, 5));
  const J = shore(0),
    was = J.map(t => t.p.map(v => v.toFixed(2)).join());
  // blood runs down the first and the last of them
  WallMarks.wipe();
  for (const t of [J[0], J[J.length - 1]]) {
    const [x, z, r] = t.solids[0].o;
    WallMarks.add(x + r, t.p[1] + 0.4, z, 1, 0, 0.05, SPILLS.blood);
  }
  for (const t of J[0].shell) J[0].hurt({ by: null, p: vlerp(t[0], t[1], 0.5), d: [1, 0.2, 0], hard: 4, wide: 0.8, of: t[3] });
  check(J[0].wreck && !J[0].solids.some(s => s.on), 'jars on the shore do not break');
  check(WallMarks.n === 2 && !WallMarks.d[3] && WallMarks.d[WALL_W + 3] > 0, 'the blood on them stays in the air, or leaves the others too');
  step(200);
  // away and back
  await go('parish.nave');
  check(!Break.strand && !Break.list.some(t => t.d.id === 'jars'), 'the shore came with him');
  check(await G.travel('shoal', { land: true }), 'no way home');
  await App.follow;
  step(60);
  const K = shore(1);
  check(was.join(' ') === K.map(t => t.p.map(v => v.toFixed(2)).join()).join(' '), 'they have been moved');
  check(K[0].empty || K[0].wreck, 'somebody has mended them');
  fresh();
  shore(0);
  out.shore = `${K.length} times jars`;
}
// ───── every kind by itself
let lit = 0;
const seen = {
  jars(t) {
    check(Break.oil.length, 'no oil');
    const o = Break.oil[0];
    // unless it has run into a candle
    if (Break.oil.some(o => o.lit)) return void check(FX.flames.some(f => hypot(f.p[0] - o.x, f.p[2] - o.z) < 2.2), 'it burns by itself');
    Break.oil.length = 1;
    lit++;
    // the lantern, raised beside it
    p.reset([o.x + 0.5, World.height(o.x + 0.5, o.z), o.z], -PI / 2);
    step(40);
    p.press('flare');
    for (let i = 0; i < 90 && !o.lit; i++) step(1);
    check(o.lit && Scald.list.some(s => s.all && hypot(s.x - o.x, s.z - o.z) < 0.1), 'the raised lantern does not light it');
    void t;
  },
  wax: t => check(t.flames.length && t.flames.some(f => f.out), 'its flames burn on'),
  bones() {},
  cask(t) {
    check(Break.oil.length || World.height(t.foot(0)[0], t.foot(0)[2]) < -0.03, 'no oil');
    check(told.some(e => e.of === 1), 'the second never gave');
    check(t.wreck.is.kind.some((k, i) => k === 'fish' && t.wreck.lot[i] >= 0) || t.wreck.lots.some(l => l.wet && !l.parts.length), 'no herring'); // or the water has them
  },
  creels() {},
  pew() {},
  candles: t => check(t.flames.length > 3 && t.flames.some(f => f.out), 'its flames burn on'),
  creel() {},
  coracle() {},
  crucibles: () => check(Scald.list.length, 'the metal does not run'),
  lamp(t) {
    check(Scald.list.some(s => s.all) || World.height(t.lit[0], t.lit[2]) < -0.05, 'the coals do not burn');
    check(t.light, 'they give no light');
  },
  mould() {},
};
const ONCE = { creels: 'crab', creel: 'eel', coracle: 'crab', bones: 'crab' }; // what lives in some of them
for (const region of (ENV.REGION || 'shoal,parish,kelp,vents').split(',')) {
  const row = [];
  for (const [id, room] of Object.entries(ROOMS[region])) {
    await go(room);
    const d = Break.defs[id],
      A = Assets.all,
      is = A[d.parts + 'Is'],
      W = A[d.whole];
    check(is && W && A[d.parts], `${id} has no parts`);
    // as large as the whole
    const lo = [9, 9, 9],
      hi = [-9, -9, -9];
    for (let i = 0; i < is.of.length; i++)
      if (!is.in[i]) for (let k = 0; k < is.p[i].length; k += 3) for (let c = 0; c < 3; c++) {
        lo[c] = min(lo[c], is.c[i][c] + is.p[i][k + c]);
        hi[c] = max(hi[c], is.c[i][c] + is.p[i][k + c]);
      }
    for (let c = 0; c < 3; c++) check(abs(lo[c] - W.lo[c]) < 0.09 && abs(hi[c] - W.hi[c]) < 0.09, `the parts of ${id} are not as large as it: ${[lo, hi, W.lo, W.hi].map(v => Array.from(v, x => x.toFixed(2)).join(' ')).join(' | ')}`);
    const L = Break.list.filter(t => t.d.id === id);
    check(L.length, `no ${id} in ${room}`);
    let done = 0,
      alive = 0,
      light = 0,
      heavy = 0;
    for (const t of L.sort((a, b) => a.p[0] - b.p[0])) {
      if (done >= (ONCE[id] ? 4 : 2) || (ONCE[id] && done >= 2 && alive)) break;
      let here = 0;
      for (const big of [false, true]) {
        fresh();
        whole(t, id);
        // a few strikes, each from where there is room for it
        const most = id === 'mould' ? 24 : big ? 10 : 20,
          all = new Set(t.shell.map(c => c[3])).size;
        let k = 0,
          first = 0;
        for (; k < most && t.done.size < all; k++) {
          const q = before(t);
          if (!q) break;
          put(q);
          p.press(big ? 'heavy' : 'atk');
          step(big ? 90 : 45);
          if (!first && t.done.size) first = k + 1;
        }
        if (!t.wreck && !k) continue; // no room to stand
        check(t.wreck, `${k} ${big ? 'heavy' : 'light'} strikes do nothing to a ${id} at ${t.p.map(v => v.toFixed(1))}, he at ${p.pos.map(v => v.toFixed(1))}`);
        check(Batches.hidden(t.stat, t.i), `the whole ${id} stands in its own pieces`);
        check(t.n.flags[t.key], 'it is forgotten');
        if (!t.done.size) continue;
        check(first <= (id === 'mould' ? (big ? 8 : 16) : big ? 3 : 7), `it takes ${first} ${big ? 'heavy' : 'light'} strikes to break a ${id}`);
        check(told.some(e => e.thing === t && e.id === id), 'nobody is told');
        check(heard.includes(d.sound), `no ${d.sound} is heard`);
        here++;
        if (big) heavy += first;
        else light += first;
        if (t.live && t.live.length) alive++;
        step(30);
        if (t.done.size === all) seen[id](t);
        // what is left of it goes as well, and then nothing is in the way
        for (let i = 0; i < 24 && (t.solids.some(s => s.on) || (t.flames.length && t.left.length)); i++) {
          const c = t.left[i % t.left.length];
          check(c, `a ${id} is in the way and there is nothing to strike: ${t.solids.map(s => t.wreck.tall(s.of, 2).toFixed(2))} of ${(BREAK.stands * t.s).toFixed(2)} m, ${t.wreck.share().toFixed(2)} gone`);
          t.hurt({ by: null, p: vlerp(c[0], c[1], 0.5), d: [1, 0.2, 0], hard: 3.5, wide: 0.62, of: c[3], i: c[4] });
          step(8);
        }
        check(!t.solids.some(s => s.on || World.solids.includes(s.o)), `a ${id} is in the way for ever`);
        check(t.flames.every(f => f.out || t.wreck.lot[f.part] === -1) && (!t.lamps.length || t.flames.some(f => !f.out)), `a ${id} burns in its pieces`);
        rests(t, id);
      }
      if (here === 2) done++;
    }
    check(done, `no ${id} can be reached in ${room}`);
    if (id === 'jars') check(lit, 'the lantern was never tried on it');
    if (ONCE[id]) check(alive, `no ${ONCE[id]} in any ${id}`);
    fresh();
    whole(L[0], id);
    row.push(`${id} ${(light / done).toFixed(1)}/${(heavy / done).toFixed(1)}`);
  }
  // ───── the ways of breaking them, on one that is light and one that is not
  const [light, heavy] = [true, false].map(v => Object.entries(ROOMS[region]).find(([id]) => !!Break.defs[id].light === v));
  for (const [id, room] of [light, heavy].filter(Boolean)) {
    await go(room);
    const d = Break.defs[id],
      from = (dist, must = true) => {
        // the one that has the most room for it
        let best = null;
        for (const t of Break.list) {
          const q = t.d.id === id && near(t, dist);
          if (q && (!best || q.k > best[1].k + 1e-6)) best = [t, q];
        }
        if (best) return best;
        check(!must, `no room for ${dist} m before a ${id}`);
        return [];
      },
      ways = {
        cast() {
          const [t, q] = from(4.5, false);
          if (!t) return null;
          put(q);
          p.press('cast');
          for (let i = 0; i < 200 && !(i > 5 && !C.on); i++) step(1);
          return t;
        },
        whirl() {
          const [t, q] = from(1.9);
          if (!t) return null;
          put(q);
          I.castHeld = true;
          p.press('cast');
          for (let i = 0; i < 260 && !(i > 5 && !C.on); i++) step(1);
          return t;
        },
        roll() {
          const [t, q] = from(1.9);
          if (!t) return null;
          put(q);
          I.mag = 1;
          I.yaw = q[3];
          p.press('roll');
          step(45);
          return t;
        },
        run() {
          const [t, q] = from(2.8, false);
          if (!t) return null;
          put(q);
          I.mag = 1;
          I.yaw = q[3];
          I.run = true;
          step(52);
          const past = (p.pos[0] - t.mid[0]) * sin(q[3]) + (p.pos[2] - t.mid[2]) * cos(q[3]);
          // (where there is ground for him on the other side of it)
          if (d.frail && World.walk(t.mid[0] + sin(q[3]) * 1.2, t.mid[2] + cos(q[3]) * 1.2) < -0.45) check(past > 0, `a ${id} stops him at a run, ${-past.toFixed(2)} m before its middle`);
          return t;
        },
        async rush() {
          const [t, q] = from(3.2);
          if (!t) return null;
          put(near(t, 5) || q);
          const f = await G.spawnFoe('chorister', { x: q[0], z: q[2], yaw: q[3], guest: true, trait: false, seed: 5 });
          if (f.dormant && f.wake) f.wake();
          f.mind.think = () => null;
          for (let i = 0; i < 45; i++) {
            f.go2((sin(q[3]) * 8) / 60, (cos(q[3]) * 8) / 60, 1 / 60);
            step(1);
          }
          return t;
        },
        async thrown() {
          const [t, q] = from(3.2);
          if (!t) return null;
          put(near(t, 5) || q);
          const f = await G.spawnFoe('chorister', { x: q[0], z: q[2], yaw: q[3], guest: true, trait: false, seed: 5 });
          if (f.dormant && f.wake) f.wake();
          f.mind.think = () => null;
          step(3);
          const c = f.core(),
            v = vnorm(vsub([t.mid[0], c[1], t.mid[2]], c));
          f.fell({ dir: v, p: c, heavy: true }, 1);
          f.fall.hurl(vmul(v, 9), 0.4);
          step(80);
          return t;
        },
        load() {
          const [t, q] = from(1.9);
          if (!t) return null;
          put(near(t, 5) || q);
          Bus.emit('load', { phase: 'land', load: { x: t.mid[0] + 0.8, z: t.mid[2], s: 1, d: { r: 0.9 } } });
          return t;
        },
        leap() {
          const [t] = from(1.9);
          if (!t) return null;
          G.areaHit([t.mid[0] + 0.9, t.p[1], t.mid[2]], 2, 10, 10, new Set());
          return t;
        },
      };
    for (const way in ways) {
      fresh();
      const t = await ways[way]();
      if (!t) continue;
      if (!(way === 'roll' ? d.light : way === 'run' || way === 'rush' ? d.frail : true)) {
        check(!t.wreck, `a ${way} goes through a ${id}`);
        check(hypot(p.pos[0] - t.mid[0], p.pos[2] - t.mid[2]) > 0.3, `he has rolled into a ${id}`);
      } else check(t.wreck, `${way} does nothing to a ${id} at ${t.p.map(v => v.toFixed(1))}, he at ${p.pos.map(v => v.toFixed(1))}`);
    }
    // what a foe swings
    fresh();
    const [t, q] = from(1.3);
    put(near(t, 5) || q);
    // he stands behind it, and somebody swings at him from before it
    const at = [0, 1, 2].map(c => t.mid[c] + (c === 1 ? 0 : (c ? cos : sin)(q[3]) * 1.2)),
      f = await G.spawnFoe('chorister', { x: q[0], z: q[2], yaw: q[3], guest: true, trait: false, seed: 5 });
    at[1] = World.height(at[0], at[2]);
    if (f.dormant && f.wake) f.wake();
    f.mind.think = () => null;
    for (const k of Object.keys(f.moves).filter(k => f.moves[k].hit && f.moves[k].edge !== false)) {
      if (t.wreck) break;
      f.pos[0] = q[0];
      f.pos[2] = q[2];
      f.perform(k, { sure: true, hold: 0, wind: 1, rec: 1 });
      f.feint = false;
      for (let i = 0; i < 130 && !t.wreck; i++) {
        p.pos = at.slice();
        step(1);
      }
    }
    if (!d.light) check(t.wreck, `no blow of a chorister ever meets a ${id}`);
  }
  // ───── the bell in the mould
  if (region === 'vents') {
    await go('vents.moulds');
    fresh();
    const t = Break.list.find(t => t.d.id === 'mould' && near(t, 3)),
      f = await G.spawnFoe('chorister', { x: near(t, 2.6)[0], z: near(t, 2.6)[2], yaw: 0, guest: true, trait: false, seed: 5 });
    if (f.dormant && f.wake) f.wake();
    f.mind.think = () => null;
    const blow = (of, hard) => t.hurt({ by: p, p: [t.p[0], t.p[1] + 0.9 * t.s, t.p[2]], d: [1, 0, 0], hard, wide: 0.6, of });
    for (let i = 0; i < 9 && !t.done.size; i++) blow(0, 3.5), step(30);
    check(t.done.has(0) && t.wreck.lots.filter(l => l.parts.length).length > 4, 'the clay stays on');
    step(40);
    check(t.within.on || t.solids.some(s => s.on), 'one can walk through the bell');
    check(t.light && t.left.some(c => c[3] === 1), 'the bell does not glow, or cannot be struck');
    heard.length = 0;
    for (let i = 0; i < 4; i++) {
      check(!t.gone, `it cracks at stroke ${i}`);
      const was = f.deaf || 0;
      blow(1, 3.5);
      if (!i) check((f.deaf || 0) > was || f.state === 'open' || f.state === 'stagger', 'who stands by it hears nothing: ' + f.state);
      step(40);
    }
    check(t.gone && heard.filter(n => n === 'bornBell').length === 3 && heard.filter(n => n === 'crackedBell').length === 1, 'it does not ring three times and crack: ' + heard.filter(n => /Bell/.test(n)));
    step(1);
    check(!t.within.on && !World.solids.includes(t.within.o), 'one runs into a bell that is gone');
    rests(t, 'the bell');
    // and it goes dark
    for (let i = 0; i < 70 * 6 && !t.cold; i++) step(10);
    check(t.cold && !t.light, 'it stays red');
  }
  // ───── all of them at once; then away and back, and a rest
  const many = { shoal: 'shoal.choir', parish: 'parish.organ', kelp: 'kelp.boats', vents: 'vents.moulds' }[region];
  await go(many);
  fresh();
  const L = Break.list.slice();
  L.forEach((t, i) => {
    t.hurt({ by: null, p: vadd(t.mid, [0, 0.1, 0]), d: [1, 0.2, 0], hard: 4, wide: 0.8, of: t.shell[0][3] });
    if (i % 6 === 5) step(6);
  });
  const bones = () => Break.list.reduce((s, t) => s + (t.wreck ? t.wreck.n : 0), 0);
  check(bones() <= WreckBones.lines * MAXB, 'too many parts: ' + bones());
  check(Break.list.every(t => t.wreck || (t.empty && t.due)), 'some were left whole, or are lost');
  for (let i = 0; i < 900 && L.some(t => t.wreck && (t.wreck.awake || (t.live && t.live.length))); i++) step(1);
  // the nearest one that lies there: what it looks like now, and after he has been away
  const t = L.filter(t => t.wreck).sort((a, b) => dist2(a.p, p.pos) - dist2(b.p, p.pos))[0],
    was = { id: t.id(), x: Array.from(t.wreck.x), on: t.solids.map(s => s.on), n: t.n.id };
  const far = World.nodes.filter(n => n && n.x !== undefined && n.kind !== 'base' && World.live.has(t.n.id) && hypot(n.x - t.n.x, n.z - t.n.z) > 100)[0];
  if (far) {
    check(await G.travel(region, { node: far.id, at: { p: [far.x, far.y || 0, far.z], yaw: far.yaw }, quiet: true }), 'no way out');
    await App.follow;
    step(120);
    if (!World.live.has(was.n)) {
      check(!Break.list.some(q => q.n.id === was.n), 'it stays behind');
      const N = World.nodes[was.n];
      check(await G.travel(region, { node: N.id, at: { p: [t.p[0] + 1.5, N.y || 0, t.p[2]], yaw: 0 }, quiet: true }), 'no way back');
      await App.follow;
      p.pos[0] = t.p[0] + 1.5;
      p.pos[2] = t.p[2];
      step(90);
      const u = Break.list.find(q => q.id() === was.id);
      check(u && u !== t && u.wreck, 'it does not lie there any more');
      check(Batches.hidden(u.stat, u.i), 'and the whole one stands there');
      let off = 0;
      for (let i = 0; i < was.x.length; i++) off = max(off, abs(was.x[i] - u.wreck.x[i]));
      check(off < 0.25, `it lies ${off.toFixed(2)} m from where it lay`);
      check(u.solids.every((s, i) => s.on === was.on[i]), 'its walls have changed');
    }
  }
  // the book tells of it
  const page = Handbook.defs.breaks;
  check(page.needs() && Object.values(Break.defs).every(d => !d.tells || !G.did['broke.' + d.id] || page.text().includes(d.tells)), 'the handbook says nothing of it');
  Bus.emit('rest', {});
  step(40);
  for (const q of Break.list) whole(q, q.d.id + ' after a rest');
  check(!Break.past.size && !Break.oil.length, 'something is left of them');
  check(WreckBones.used.every(u => !u || !u.includes(1)), 'their bones are not given back');
  out[region] = row.join(', ');
}
if (App.err) throw Error(App.err);
return { breaks: 'ok', ...out };
