// node tools/dry.mjs tests/abbess.js --seed 112
// Ondrel goes about on twelve arms with a crozier of five and a half metres in one hand, a string of pearls in two others and a ring as wide as a door behind her head. In
// everything she does her arms, the crozier and the hands that pray stay out of her and out of one another, nothing of her is under the floor and nothing jumps. As
// she goes, a tip that is down stays where it is, two side by side are never lifted together, and the crozier stands on its foot. The pearls hang
// from her hands. With the real mesh.
// PART=go,blows,falls looks at some of it, SHOW=20 lists the worst of it.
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
// on the average over all the frames looked at, how many centimetres deep: her arms, the crozier, the hands that pray, the ring behind her head. jumps: by how much her
// joints change speed from one frame to the next, where that is more than 8 cm. floor: the furthest any of it goes under
const MOST = {
  go: { arms: 0.1, staff: 0.1, praying: 0.1, ring: 0.1, jumps: 0.3, floor: 2 },
  blows: { arms: 0.5, staff: 0.6, praying: 0.5, ring: 0.4, jumps: 11, floor: 6 }, // most of its jumps are a crozier coming down
  falls: { arms: 1.4, staff: 0.5, praying: 1.7, ring: 0.5, jumps: 3.5, floor: 4 }, // she holds her face with three hands when the mask breaks
};
const JOINTS = {
  hips: 1,
  chest: 3,
  head: 5,
  'left elbow': 8,
  'left hand': 9,
  'right elbow': 12,
  'right hand': 13,
  'left praying hand': 23,
  'right praying hand': 25,
  ring: 28,
};
for (const part of (ENV.PART || 'go,blows,falls').split(',')) {
  Math.random.seed(+(ENV.LUCK || 5)); // whatever else draws lots in the game, she does the same. LUCK=n for another go
  const f = await G.spawnFoe('abbess', { x: 0, z: 6, yaw: PI });
  f.dormant = false;
  f.set('hunt');
  f.think = () => {};
  f.cool = f.say = 1e9;
  f.maxHp = f.hp = 1e6;
  step(60);
  const g = f.rig,
    J = g.b.map(q => q.slice(0, 3)),
    skin = vertices(f.act.mesh),
    wood = vertices(f.staff.mesh);
  // how much of her there is at a height, in the model as it was made
  const tubes = [
      [1, [0, 1.25, 0], 'gown', [0, 2.5, 0]],
      [2, [0, 2.75, 0], 'waist', [0, 3.3, 0]],
      [3, [0, 3.2, 0], 'chest', [0, 3.8, 0]],
      [5, [0, 4.08, 0], 'head', [0, 4.75, 0]],
      [7, J[8], 'left arm'],
      [8, J[9], 'left forearm'],
      [11, J[12], 'right arm'],
      [12, J[13], 'right forearm'],
      [22, J[23], 'left praying arm'],
      [23, [0.06, 3.12, 0.68], 'left praying forearm'],
      [23, [0.01, 3.55, 0.75], 'left praying hand', [0.06, 3.12, 0.68]],
      [24, J[25], 'right praying arm'],
      [25, [-0.06, 3.12, 0.68], 'right praying forearm'],
      [25, [-0.01, 3.55, 0.75], 'right praying hand', [-0.06, 3.12, 0.68]],
    ].map(([b, end, name, from = J[b]]) => {
      const deep = tube(skin, b, from, end, 0.5);
      return { b, name, depth: w => deep(vadd(qrot(qconj(g.R[b]), vsub(w, g.P[b])), vsub(J[b], from))) };
    }),
    of = (b, n) =>
      some(
        skin.filter(v => v[3] === b && v[4] > 0.6),
        n,
      ),
    own = [
      ['left hand', 9, of(9, 60)],
      ['left forearm', 8, of(8, 50)],
      ['right hand', 13, of(13, 60)],
      ['right forearm', 12, of(12, 50)],
    ],
    pray = [
      ['left praying hand', 23, of(23, 60)],
      ['right praying hand', 25, of(25, 60)],
    ],
    ring = of(28, 120),
    shaft = some(wood, 420),
    at = (b, v) => vadd(g.P[b], qrot(g.R[b], vsub(v, J[b])));
  if (part === 'go') {
    const n = skin.filter(v => v[3] >= 29).length,
      d = f.act.mesh.data,
      by = new Uint8Array(d.ab);
    check(n > 3000, `only ${n} vertices of her gown ride on her arms`);
    // no pearl hangs between her breast and a hand
    let torn = 0;
    for (let i = 0; i < d.n; i++) {
      const o = i * d.st + 20,
        has = b => [0, 1, 2, 3].some(j => by[o + j] === b && by[o + 4 + j]);
      if (has(3) && (has(23) || has(25))) torn++;
    }
    check(!torn, `${torn} vertices are drawn out between her breast and a praying hand`);
  }
  const most = MOST[part],
    sum = { arms: 0, staff: 0, praying: 0, ring: 0, jumps: 0 },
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
    mine = q => {
      const s = sin(f.yaw),
        c = cos(f.yaw),
        x = q[0] - f.pos[0],
        z = q[2] - f.pos[2];
      return [c * x - s * z, q[1], s * x + c * z];
    },
    follow = move => {
      const now = Object.values(JOINTS)
          .map(b => mine(g.P[b]))
          .concat([mine(f.staffAt(-2.1)), mine(f.staffAt(3.3)), mine(f.orison.hands[0].tip), mine(f.orison.hands[1].tip), mine(f.beads.s.p[4])]),
        go = was && now.map((q, i) => vsub(q, was[i]));
      if (went)
        [...Object.keys(JOINTS), 'foot of the crozier', 'crook', 'left praying fingers', 'right praying fingers', 'pearl'].forEach((n, i) => {
          const d = vdist(go[i], went[i]);
          if (d > 0.08) note('jumps', `${move}: ${n} jumps`, d * 100);
        });
      was = now;
      went = go;
    },
    look = move => {
      frames++;
      const deep = {},
        put = (kind, what, d) => {
          const key = kind + '|' + what;
          if (d > 0.015 && !(deep[key] >= d)) deep[key] = d;
        };
      for (const [n, b, V] of own) {
        const side = n.split(' ')[0];
        for (const v of V) {
          const w = at(b, v);
          low(w[1], `${move}: ${n}`);
          for (const t of tubes)
            if (!t.name.startsWith(side) || /praying/.test(t.name) || (/hand/.test(n) && / arm/.test(t.name)))
              put('arms', `${n} in ${t.name}`, t.depth(w));
        }
      }
      for (const [n, b, V] of pray) {
        const side = n.split(' ')[0];
        for (const v of V) {
          const w = at(b, v);
          // palm to palm they are one piece, as they were made
          for (const t of tubes) {
            if (/gown|waist|chest|head/.test(t.name)) put('praying', `${n} in ${t.name}`, t.depth(w));
            else if (!t.name.startsWith(side) && /praying/.test(t.name)) put('praying', `${n} in ${t.name}`, t.depth(w) - 0.075);
          }
        }
      }
      for (const v of shaft) {
        const w = through(f.staff.m, v);
        low(w[1], `${move}: crozier`);
        for (const t of tubes) if (!/right (fore)?arm/.test(t.name)) put('staff', `crozier in ${t.name}`, t.depth(w));
      }
      for (const v of ring) {
        const w = at(28, v);
        low(w[1], `${move}: ring`);
        for (const t of tubes) if (!/head|chest|waist/.test(t.name)) put('ring', `ring in ${t.name}`, t.depth(w));
      }
      for (const key in deep) {
        const [kind, what] = key.split('|');
        note(kind, `${move}: ${what}`, deep[key] * 100);
      }
    },
    ready = () => {
      f.dead = false;
      f.disv = 0;
      f.set('hunt');
      f.open = 0;
      f.stance = 0;
      f.hp = f.maxHp;
      f.y = 0;
      f.pos = [0, 0, 5];
      f.yaw = PI;
      f.v = [0, 0];
      f.last = null;
      p.pos = [0, 0, 0];
      step(90);
      was = went = null;
    },
    turn = (move, i) => {
      p.inv = 9;
      step(1);
      time = i / 60;
      follow(move);
      if (i % 3 === 0) look(move);
    };
  if (part === 'go') {
    // after him, back from him and round him; and what stands, stands
    let slid = [0, ''],
      foot = 0,
      hangs = 9,
      pairs = 0,
      up = 0,
      n = 0;
    for (const [name, x, z] of [
      ['standing', 0, 3],
      ['coming on', 0, 30],
      ['going back', 0, 0.8],
    ]) {
      ready();
      const S = f.gown.arms,
        old = S.map(s => s.p[8].slice());
      let c0 = f.staffAt(-2.12);
      for (let i = 0; i < 400; i++) {
        p.pos = vmad(f.pos, dirY(f.yaw), z);
        turn(name, i);
        n++;
        S.forEach((s, k) => {
          const d = hypot(s.p[8][0] - old[k][0], s.p[8][2] - old[k][2]);
          const stands = s.u === 1 && s.p[8][1] < f.gy + 0.12 && (!f.gown.feel || f.gown.feel.s !== s);
          if (stands && s.stood && d > slid[0]) slid = [d, name];
          s.stood = stands;
          if (s.u < 1) {
            up++;
            if (S[(k + 1) % 12].u < 1) pairs++;
          }
          old[k] = s.p[8].slice();
          low(min(...s.p.map(q => q[1])), `${name}: an arm of her gown`);
        });
        const c = f.staffAt(-2.12);
        if (f.cro.u === 1 && f.cro.w === 1 && f.cro.wasUp === 1) foot = max(foot, hypot(c[0] - c0[0], c[2] - c0[2]));
        f.cro.wasUp = f.cro.u;
        c0 = c;
        hangs = min(hangs, f.beads.s.p[0][1] - f.beads.s.p[5][1]);
      }
    }
    check(slid[0] < 0.08, `a tip of her gown that stands is dragged ${(slid[0] * 100).toFixed(1)} cm in a frame, ${slid[1]}`);
    check(foot < 0.035, `the crozier stands, and its foot slides ${(foot * 100).toFixed(1)} cm in a frame`);
    check(!pairs, `two arms side by side are lifted together, ${pairs} times`);
    check(up / n > 1 && up / n < 6.5, `${(up / n).toFixed(1)} of her twelve arms are up at a time`);
    check(hangs > 0.8, `her pearls do not hang: ${hangs.toFixed(2)} m from her hands to the last`);
    console.log(
      `tips slide ${(slid[0] * 100).toFixed(1)} cm a frame (${slid[1]}), the crozier ${(foot * 100).toFixed(1)}; ${(up / n).toFixed(1)} up at a time, ${pairs} pairs`,
    );
  } else if (part === 'blows') {
    for (const two of [0, 1]) {
      f.phase2 = f.p2 = two;
      for (const m of ['sweep', 'sweep2', 'slam', 'glide', 'cast', 'plunge', 'sea', 'nova', 'hem', 'crook', 'take', 'kiss', 'ascend', 'rosary']) {
        if (two && !/slam|cast|nova|hem|take/.test(m)) continue;
        ready();
        p.pos = [0, 0, /glide|crook|take|kiss/.test(m) ? -2 : 1.5];
        const next = AC.sweep.next,
          then = AC.crook.next;
        AC.sweep.next = AC.crook.next = null;
        f.attack(m === 'sweep2' ? 'sweep' : m);
        // the second sweep comes out of the first
        if (m === 'sweep2') {
          while (f.ct < 1.42) step(1);
          f.attack(m, 16);
        }
        for (let i = 0; i < 500 && f.state === 'attack'; i++) turn(m + (two ? ' in red' : ''), i);
        AC.sweep.next = next;
        AC.crook.next = then;
      }
    }
  } else {
    f.phase2 = f.p2 = 0;
    for (const [n, x, z] of [
      ['struck from the front', 0, 1],
      ['struck from behind', 0, -1],
      ['struck from her right', 1, 0],
      ['struck from her left', -1, 0],
    ]) {
      ready();
      f.hurt(14, 10, { p: f.core(), dir: [x, 0, z], heavy: true });
      for (let i = 0; i < 70; i++) turn(n, i);
    }
    ready();
    f.set('reel');
    f.clipSet('reel', 14);
    for (let i = 0; i < 160 && f.state === 'reel'; i++) turn('parried', i);
    ready();
    f.breakOpen();
    for (let i = 0; i < 400 && f.state === 'open'; i++) turn('broken open', i);
    ready();
    f.breakOpen();
    step(100);
    f.onRiposte();
    for (let i = 0; i < 200 && f.state === 'spit'; i++) turn('spitted', i);
    ready();
    f.set('phase');
    f.clipSet('phase', 6);
    for (let i = 0; i < 430 && f.state === 'phase'; i++) turn('her mask breaks', i);
    ready();
    f.intro();
    for (let i = 0; i < 450 && f.state === 'intro'; i++) turn('let down', i);
    ready();
    f.die();
    for (let i = 0; i < 400; i++) turn('dying', i);
  }
  const mean = Object.fromEntries(Object.entries(sum).map(([k, s]) => [k, s / max(1, frames)]));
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
      console.log('  ' + k.padEnd(56), 'at most', e.d.toFixed(1).padStart(5), 'after', e.t.toFixed(2), ' sum', e.s.toFixed(0));
  G.clearFoes();
  step(3);
}
if (bad.length) throw Error(bad.join('; '));
console.log('abbess ok');
