// node tools/dry.mjs tests/mourner.js --seed 112
// The Stilt Mourner has a crutch of three and a half metres, a jar for a head and two hands to mind them with. In everything it does, on its oars and off them, the crutch and
// its arms stay out of its body and out of the glass, nothing of it is under the floor and nothing jumps. With nothing else to do its left hand rests on the top of
// its oar. Coming down it throws the crutch out, lies with it at its side, and pushes itself up on it again in two heaves. With the real mesh.
// PART=tall,low,fall looks at some of it, SHOW=20 lists the worst of it.
const bad = [],
  check = (ok, why) => {
    if (!ok) bad.push(why);
  };
window.STRICT = true;
const { keep, vertices, some, through, tube } = eval(await (await fetch('tests/kit/tubes.js')).text());
keep();
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
G.clearFoes();
G.pause = async () => {};
World.height = () => 0;
World.collide = (x, z) => [x, z];
const p = G.player;
p.takeHit = () => 'hit';
p.reset([0, 0, 0], 0);
// on the average over all the frames looked at, how many centimetres deep: its arms, its crutch, the jar. jumps: by how much its joints change speed from one frame to the
// next, where that is more than 7 cm. floor: the furthest any of it goes under
const MOST = {
  tall: { arms: 0.2, crutch: 0.4, jar: 0.03, jumps: 1.8, floor: 2 },
  low: { arms: 0.2, crutch: 0.35, jar: 0.03, jumps: 1.5, floor: 3 },
  fall: { arms: 0.25, crutch: 0.4, jar: 0.03, jumps: 2, floor: 3 }, // most of its jumps are the moment it lands
};
// what it does on the ground. (Of offer and empty it dies, and by then the crutch has gone)
const DOWN = /^(haul|jabs|chop|scythe|grasp|shoveoff|cryLow|hushLow|lull|shoes|spit|open)$/;
const JOINTS = {
  jar: MB.JAR,
  'left elbow': MB.FAL,
  'left hand': MB.HNL,
  'right elbow': MB.FAR,
  'right hand': MB.HNR,
  'left knee': MB.SHL,
  'right knee': MB.SHR,
  'left oar': MB.OAL,
  'right oar': MB.OAR,
};
for (const part of (ENV.PART || 'tall,low,fall').split(',')) {
  Math.random.seed(+(ENV.LUCK || 5)); // whatever else draws lots in the game, it does the same. LUCK=n for another go
  const f = await G.spawnFoe('mourner', { x: 0, z: 4, yaw: PI, seed: 5, trait: false, fallen: part === 'low' });
  if (f.dormant) f.wake();
  f.mind.think = f.mind.follow = () => null;
  f.mind.sense = () => 0;
  step(60);
  f.rouse(true);
  step(60);
  const k = f.sk,
    J = k.b.map(q => q.slice(0, 3)),
    skin = vertices(f.act.mesh),
    foot = b => [J[b][0], 0, J[b][2]],
    tubes = [
      [MB.PEL, J[MB.SP], 'hips'],
      [MB.SP, J[MB.CH], 'belly'],
      [MB.CH, J[MB.NK], 'chest'],
      [MB.UAL, J[MB.FAL], 'left arm'],
      [MB.FAL, J[MB.HNL], 'left forearm'],
      [MB.UAR, J[MB.FAR], 'right arm'],
      [MB.FAR, J[MB.HNR], 'right forearm'],
      [MB.THL, J[MB.SHL], 'left thigh'],
      [MB.SHL, J[MB.OAL], 'left shin'],
      [MB.THR, J[MB.SHR], 'right thigh'],
      [MB.SHR, J[MB.OAR], 'right shin'],
      [MB.OAL, foot(MB.OAL), 'left oar'],
      [MB.OAR, foot(MB.OAR), 'right oar'],
    ].map(([b, end, name]) => {
      // its coat stands off it here and there: the middle of the skin at a place, not the outermost
      const deep = tube(skin, b, J[b], end, 0.5);
      return { name, depth: w => deep(qrot(qconj(k.R[b]), vsub(w, k.P[b]))) };
    }),
    of = (b, n) => [
      b,
      some(
        skin.filter(v => v[3] === b && v[4] > 0.6),
        n,
      ),
    ],
    own = [
      ['left hand', ...of(MB.HNL, 40)],
      ['left forearm', ...of(MB.FAL, 50)],
      ['right hand', ...of(MB.HNR, 40)],
      ['right forearm', ...of(MB.FAR, 50)],
      ...[MB.IL1, MB.IL1 + 1, MB.ML1, MB.ML1 + 1, MB.TL].map(b => ['left fingers', ...of(b, 8)]),
      ...[MB.IR1, MB.IR1 + 1, MB.MR1, MB.MR1 + 1, MB.TR].map(b => ['right fingers', ...of(b, 8)]),
    ],
    crutch = of(MB.POLE, 260)[1],
    at = (b, v) => vadd(k.P[b], qrot(k.R[b], vsub(v, J[b]))),
    // how deep in the glass, which is a cylinder with half a ball on it
    glass = w => {
      const q = qrot(qconj(k.R[MB.JAR]), vsub(w, k.P[MB.JAR])),
        y = q[1] - JAR.C;
      if (q[1] < -0.02 || y > JAR.D) return -1;
      return JAR.R * (y < 0 ? 1 : sqrt(max(0, 1 - (y / JAR.D) ** 2))) - hypot(q[0], q[2]);
    },
    rim = [0, 1, 2, 3, 4, 5, 6, 7].flatMap(a => [0, 0.3].map(y => [JAR.R * sin((a * PI) / 4), y, JAR.R * cos((a * PI) / 4)]));
  const most = MOST[part],
    sum = { arms: 0, crutch: 0, jar: 0, jumps: 0 },
    rows = {};
  let frames = 0,
    time = 0,
    under = [0, ''],
    was = null,
    went = null;
  const note = (kind, what, d) => {
      const e = (rows[what] ||= { d: 0, s: 0, t: 0 });
      sum[kind] += d;
      e.s += d;
      if (d > e.d) {
        e.d = d;
        e.t = time;
      }
    },
    low = (y, what) => {
      if (-y > under[0]) under = [-y, what];
    },
    // where its joints are, in its own frame, from one frame to the next
    follow = move => {
      const now = Object.values(JOINTS).map(b => f.toMe(k.P[b])),
        go = was && now.map((q, i) => vsub(q, was[i]));
      if (went)
        Object.keys(JOINTS).forEach((n, i) => {
          const d = vdist(go[i], went[i]);
          if (d > 0.07) note('jumps', `${move}: ${n} jumps`, d * 100);
        });
      was = now;
      went = go;
    },
    look = move => {
      frames++;
      const deep = {},
        put = (kind, what, d) => {
          const key = kind + '|' + what;
          if (d > 0.012 && !(deep[key] >= d)) deep[key] = d;
        };
      for (const [n, b, V] of own) {
        const side = n.split(' ')[0];
        for (const v of V) {
          const w = at(b, v);
          low(w[1], `${move}: ${n}`);
          for (const t of tubes)
            if (!/arm/.test(t.name) || (!t.name.startsWith(side) && !/forearm/.test(n))) put('arms', `${n} in ${t.name}`, t.depth(w));
          put('arms', `${n} in the glass`, glass(w));
        }
      }
      if (!f.bits[2])
        for (const v of crutch) {
          const w = at(MB.POLE, v);
          for (const t of tubes) if (!/forearm/.test(t.name)) put('crutch', 'crutch in ' + t.name, t.depth(w));
          put('crutch', 'crutch in the glass', glass(w));
        }
      for (const v of rim) {
        const w = vadd(k.P[MB.JAR], qrot(k.R[MB.JAR], v));
        low(w[1], `${move}: jar`);
        for (const t of tubes) if (/thigh|shin|arm|hips|oar/.test(t.name)) put('jar', 'jar in ' + t.name, t.depth(w));
      }
      for (const n of ['left knee', 'right knee']) low(k.P[JOINTS[n]][1], `${move}: ${n}`);
      for (const key in deep) {
        const [kind, what] = key.split('|');
        note(kind, `${move}: ${what}`, deep[key] * 100);
      }
    },
    ready = z => {
      delete f.fight;
      delete f.other;
      f.ready();
      f.pos = [0, 0, z];
      f.yaw = PI;
      f.v = [0, 0];
      f.hp = f.maxHp;
      f.stance = 0;
      f.stand();
      if (part === 'low') {
        f.bp = [0, 0.53, z];
        f.tips = [1, -1].map(s => f.toW(s * 0.5, 0.03, -2.6));
      }
      for (let i = 0; i < 60; i++) {
        p.pos = [0, 0, 0];
        step(1);
      }
      was = went = null;
    },
    // a frame, and what there is to see in it
    turn = (move, i, back = f.pos[2]) => {
      p.pos = [f.pos[0] * (back ? 1 : 0), 0, f.pos[2] - back];
      p.inv = 9;
      step(1);
      time = i / 60;
      follow(move);
      if (i % 3 === 0) look(move);
    };
  if (part === 'fall') {
    // over, in every direction; it lies there; and up again
    for (const [n, x, z] of [
      ['backwards', 0, 1],
      ['on its face', 0, -1],
      ['to its left', -1, 0],
      ['to its right', 1, 0],
      ['askew', 0.7, 0.7],
    ]) {
      ready(3);
      f.falls = 0;
      f.oar = [70, 70];
      f.comeDown(x, z, 1);
      let out = 0,
        high = 0,
        put = 0,
        i = 0,
        slid = 0,
        held = null;
      for (; i < 700 && !f.up; i++) {
        const down = f.F && f.F.on && !f.F.rise,
          rise = f.F && f.F.on && f.F.rise,
          on = f.cane.on;
        turn(n, i, 9);
        const T = k.P[MB.POLE];
        if (down) out = hypot(T[0] - k.P[MB.CH][0], T[2] - k.P[MB.CH][2]);
        if (f.state === 'open' && f.st > 1) for (const v of crutch) high = max(high, at(MB.POLE, v)[1]);
        if (rise) {
          if (f.cane.on && !on) {
            put++;
            held = null;
          } else if (f.cane.on && f.climb === 1) slid = max(slid, vdist(T, (held ||= T.slice())));
        }
      }
      check(f.up, `it falls ${n} and does not get up`);
      check(out > 0.5, `it falls ${n} and does not throw the crutch out: ${out.toFixed(2)} m`);
      check(high < 0.55, `it has fallen ${n} and the crutch does not lie: ${high.toFixed(2)} m up`);
      check(put === 1, `it has fallen ${n} and sets the crutch down ${put} times on its way up, and not once between two heaves`);
      check(slid < 0.06, `it has fallen ${n} and the crutch slides ${slid.toFixed(2)} m as it leans on it`);
      if (ENV.SHOW)
        console.log(
          `fallen ${n}: crutch ${out.toFixed(2)} m out, ${high.toFixed(2)} m high beside it, set down again ${put} times, slid ${slid.toFixed(3)} m, up after ${(i / 60).toFixed(1)} s`,
        );
    }
  } else {
    // standing, and off in every direction
    let off = [];
    for (const [n, x, z, v] of [
      ['standing', 0, 0, 0],
      ['walking', 0, 1, f.speed.walk],
      ['backing away', 0, -1, f.speed.back],
      ['to its left', 1, 0, f.speed.side],
      ['to its right', -1, 0, f.speed.side],
    ]) {
      ready(6);
      f.fight = function () {
        Object.assign(this.want, { x: -x * v, z: -z * v, yaw: PI, turn: 1 });
      };
      for (let i = 0; i < 200; i++) {
        turn(n, i, 8);
        if (f.up && i > 60) off.push(vdist(vadd(k.P[MB.HNL], qrot(k.R[MB.HNL], f.hand[0].grip)), k.attach(MB.SHL, [0.205, 2.765, 0])));
      }
    }
    if (off.length) {
      const a = off.reduce((s, d) => s + d, 0) / off.length;
      check(a < 0.1, `its left hand is ${a.toFixed(2)} m from the top of its oar as it goes`);
    }
    // every blow it knows, and every small thing
    for (const n in f.moves) {
      const m = f.moves[n],
        u = m.use;
      if (DOWN.test(n) !== (part === 'low') || /^(offer|empty)$/.test(n)) continue;
      ready(u ? u.near + (min(u.far, 6) - u.near) * 0.35 + f.r + p.r : 2.6);
      if (m.hit) f.perform(n, { sure: true, hold: 0, wind: 1, rec: 1 });
      else {
        f.set('act');
        f.play(m);
        f.other = () => {};
      }
      f.feint = false;
      for (let i = 0; i < 500 && f.clip === m && f.ct < m.dur; i++) turn(n, i);
    }
    // struck from every side
    for (const [n, x, z] of [
      ['struck from the front', 0, 1],
      ['struck from behind', 0, -1],
      ['struck from its right', 1, 0],
      ['struck from its left', -1, 0],
    ]) {
      ready(2.6);
      f.hp = f.maxHp = 1e6;
      f.hurt(14, 10, { p: f.core(), dir: [x, 0, z], heavy: true });
      for (let i = 0; i < 70; i++) turn(n, i);
    }
  }
  const mean = Object.fromEntries(Object.entries(sum).map(([k, s]) => [k, s / frames]));
  for (const k in mean) check(mean[k] < most[k], `${part}: ${k} ${mean[k].toFixed(2)} cm on the average, which should be under ${most[k]}`);
  check(under[0] * 100 < most.floor, `${part}: ${(under[0] * 100).toFixed(1)} cm under the floor, ${under[1]}`);
  console.log(
    `${part.padEnd(5)} ${Object.entries(mean)
      .map(([k, v]) => k + ' ' + v.toFixed(2))
      .join('  ')}  under the floor ${(under[0] * 100).toFixed(1)} (${under[1]})  frames ${frames}`,
  );
  if (ENV.SHOW)
    for (const [k, e] of Object.entries(rows)
      .sort((a, b) => b[1].s - a[1].s)
      .slice(0, +ENV.SHOW))
      console.log('  ' + k.padEnd(48), 'at most', e.d.toFixed(1).padStart(5), 'after', e.t.toFixed(2), ' sum', e.s.toFixed(0));
  G.clearFoes();
  step(3);
}
if (bad.length) throw Error(bad.join('; '));
console.log('mourner ok');
