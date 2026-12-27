// node tools/dry.mjs tests/carry.js --seed 112
// What the creatures carry, as tests/clearance.js has it for the hero: it stays out of their bodies and out of the floor, their arms go round them, and when
// they are knocked down it goes with them, lies on the ground beside them, and comes up with them again. With the real meshes. WHO=hollow:osmund looks at
// one of them, SHOW=20 lists the worst of it.
const check = (ok, why) => {
  if (!ok) (ENV.SHOW ? console.log('FAILS', why) : bad.push(why));
};
const bad = [];
window.STRICT = true;
const Mesh0 = Mesh;
Mesh = class extends Mesh0 {
  constructor(d) {
    super(d);
    this.data = d; // else it is let go of once it is on the GPU
  }
};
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
// [x, y, z, bone, how much of it is that bone's]
const vertices = mesh => {
  const d = mesh.data,
    at = new Uint16Array(d.ab),
    by = new Uint8Array(d.ab),
    h = d.st >> 1;
  return Array.from({ length: d.n }, (_, i) => {
    const v = [0, 1, 2].map(a => d.lo[a] + (d.ext * at[i * h + a]) / 65535);
    if (!d.sk) return [...v, -1, 1];
    const o = i * d.st + 20;
    let k = 0;
    for (let j = 1; j < 4; j++) if (by[o + 4 + j] > by[o + 4 + k]) k = j;
    return [...v, by[o + k], by[o + 4 + k] / 255];
  });
};
const some = (V, n) => Array.from({ length: min(n, V.length) }, (_, i) => V[Math.floor(((i + 0.5) * V.length) / min(n, V.length))]),
  through = (m, v) => [0, 1, 2].map(i => m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2] + m[12 + i]);
// a body as a dozen tubes, each as thick at every height and on every side as its meshes are there
const ROUND = 24,
  TALL = 0.02,
  tubesOf = (f, J, skin) => {
    const top = max(...skin.filter(v => v[3] === 5 && v[4] > 0.5).map(v => v[1]));
    return [
      [1, [J[1][0], J[1][1] - 0.13, J[1][2]], 'hips'],
      [2, J[3], 'belly'],
      [3, J[4], 'chest'],
      [5, [J[5][0], top, J[5][2]], 'head'],
      [7, J[8], 'left arm'],
      [8, J[9], 'left forearm'],
      [11, J[12], 'right arm'],
      [12, J[13], 'right forearm'],
      [14, J[15], 'left thigh'],
      [15, J[16], 'left shin'],
      [18, J[19], 'right thigh'],
      [19, J[20], 'right shin'],
    ].map(([bone, end, name]) => {
      const a = vsub(end, J[bone]),
        len = vlen(a),
        ax = vmul(a, 1 / len),
        x = across(abs(ax[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0], ax, [1, 0, 0]),
        y = vcross(ax, x),
        n = Math.ceil(len / TALL),
        cells = Array.from({ length: n * ROUND }, () => []),
        off = q => hypot(vdot(q, x), vdot(q, y)),
        cell = q => {
          const u = vdot(q, ax);
          if (u < 0 || u >= len) return -1;
          return min(n - 1, (u / TALL) | 0) * ROUND + ((((atan2(vdot(q, y), vdot(q, x)) / (2 * PI) + 1) % 1) * ROUND) | 0);
        };
      for (const v of skin) {
        if (v[3] !== bone || v[4] < 0.5) continue;
        const q = vsub(v, J[bone]),
          c = cell(q);
        if (c >= 0) cells[c].push(off(q));
      }
      const R_ = cells.map(c => (c.length < 3 ? 0 : c.sort((i, j) => i - j)[(c.length * 0.8) | 0]));
      // a cell without vertices is as thick as those beside it
      for (let pass = 0; pass < 4; pass++)
        for (let i = 0; i < n; i++)
          for (let k = 0; k < ROUND; k++) {
            const c = i * ROUND + k;
            if (R_[c] > 0.02) continue;
            const by = [-1, 1].map(e => R_[i * ROUND + ((k + e + ROUND) % ROUND)]).filter(q => q > 0.02);
            R_[c] = by.length ? (by[0] + by[by.length - 1]) / 2 : max(R_[c - ROUND] || 0, R_[c + ROUND] || 0);
          }
      const t = { name, bone, depth: w => {
        const q = vsub(through(t.I, w), J[bone]),
          c = cell(q);
        return c < 0 ? -1 : (R_[c] - off(q)) * t.k;
      } };
      return t;
    });
  },
  bone = (f, b) => {
    const o = (f.row * MAXB + b) * 12,
      B = R.bones;
    return [B[o], B[o + 4], B[o + 8], 0, B[o + 1], B[o + 5], B[o + 9], 0, B[o + 2], B[o + 6], B[o + 10], 0, B[o + 3], B[o + 7], B[o + 11], 1];
  };
// centimetres deep on the average over all the frames looked at: arms, what is in the hand, the lamp. floor: how far any of it goes into that
const CAST = {
  'hollow:last': { arms: 0.9, held: 1.1, lamp: 0.6, floor: 11 },
  'hollow:osmund': { arms: 1.4, held: 1, lamp: 0.3, floor: 17 },
  'hollow:aldith': { arms: 0.9, held: 0.8, lamp: 0.6, floor: 13 },
  'chorister:tenor': { arms: 0.9, held: 0.5, lamp: 1, floor: 16 },
  'chorister:bass': { arms: 2.4, held: 1.2, lamp: 1, floor: 18 },
};
for (const spec of ENV.WHO ? ENV.WHO.split(',') : Object.keys(CAST)) {
  const [id, who] = spec.split(':'),
    most = CAST[spec] || { arms: 1, held: 1.2, lamp: 1, floor: 28 };
  p.reset([0, 0, 0], 0);
  const f = await G.spawnFoe(id, { x: 0, z: 4, yaw: PI, seed: 5, trait: false, who, part: who });
  f.mind.think = () => null;
  f.mind.follow = () => null;
  step(60);
  f.rouse(true);
  step(60);
  const g = f.rig,
    J = (f.rest0 || g.b).map(q => [q[0], q[1], q[2]]),
    skins = f.acts.filter(a => a && a.mesh && a.mesh.data && a.skin && a.row === f.row && a !== f.aMaw).flatMap(a => vertices(a.mesh)),
    tubes = tubesOf(f, J, skins),
    own = [['right fist', 13, 30], ['right forearm', 12, 40], ['left fist', 9, 30], ['left forearm', 8, 40]].map(([n, b, k]) => [n, b, some(skins.filter(v => v[3] === b && v[4] > 0.6), k)]),
    // what is part of its hand is as much in its hand
    held = f.sword ? some(vertices(f.sword.mesh).filter(v => abs(v[2]) > 0.15), 120) : some(skins.filter(v => v[3] === 13 && v[4] > 0.6 && v[2] > (g.gripR || J[13])[2] + 0.12), 120),
    lamp = f.lamp ? some(vertices(f.lamp.mesh).filter(v => v[1] < -0.06), 60) : [],
    armed = f.K && f.K.left ? 'left' : 'right',
    sum = { arms: 0, held: 0, lamp: 0 },
    rows = {};
  let frames = 0,
    under = [0, ''];
  const see = move => {
    frames++;
    for (const t of tubes) {
      t.I = m4inv(bone(f, t.bone));
      t.k = 1 / hypot(t.I[0], t.I[1], t.I[2]);
    }
    const deep = {},
      put = (kind, what, t, w) => {
        const d = t.depth(w),
          k = kind + '|' + what + ' in ' + t.name;
        if (d > 0.015 && !(deep[k] >= d)) deep[k] = d;
      };
    for (const [n, b, V] of own) {
      const M = bone(f, b),
        side = n.split(' ')[0];
      for (const v of V) {
        const w = through(M, v);
        for (const t of tubes) if (!/arm/.test(t.name) || (/fist/.test(n) && !t.name.startsWith(side))) put('arms', n, t, w);
      }
    }
    const H = f.sword ? f.sword.m : bone(f, 13);
    for (const v of held) {
      const w = through(H, v);
      if (-w[1] > under[0]) under = [-w[1], move];
      for (const t of tubes) if (t.name !== armed + ' forearm' && !(f.both > 0.3 && /forearm/.test(t.name))) put('held', 'what it holds', t, w);
    }
    for (const v of lamp) {
      const w = through(f.lamp.m, v);
      if (-w[1] > under[0]) under = [-w[1], move + ' (lamp)'];
      for (const t of tubes) if (!/forearm/.test(t.name)) put('lamp', 'the lamp', t, w);
    }
    for (const k in deep) {
      const [kind, what] = k.split('|'),
        e = (rows[move + ': ' + what] ||= { d: 0, s: 0 });
      sum[kind] += deep[k] * 100;
      e.s += deep[k] * 100;
      e.d = max(e.d, deep[k] * 100);
    }
  };
  const ready = z => {
    delete f.fight;
    delete f.other;
    f.ready();
    f.pos = [0, 0, z];
    f.yaw = PI;
    f.v = [0, 0];
    f.hp = f.maxHp = 1e6;
    f.stance = 0;
    f.stand();
    if (f.cape) f.sewn = 0;
    for (let i = 0; i < 40; i++) {
      p.pos = [0, 0, z - 4];
      step(1);
    }
  };
  // standing, and off in every direction
  for (const [n, x, z, v] of [['standing', 0, 0, 0], ['walking', 0, 1, f.speed.walk], ['backing away', 0, -1, f.speed.back], ['to its left', 1, 0, f.speed.side], ['to its right', -1, 0, f.speed.side], ['running', 0, 1, f.speed.run]]) {
    ready(6);
    f.fight = function () {
      Object.assign(this.want, { x: -x * v, z: -z * v, yaw: PI, turn: 1 });
    };
    for (let i = 0; i < 110; i++) {
      p.pos = [f.pos[0], 0, f.pos[2] - 8];
      step(1);
      if (i % 3 === 0) see(n);
    }
  }
  // every blow it knows, and what else it does with its hands: alone, and with you before it
  const acts = { ...f.moves },
    alone = id === 'hollow' ? f.K.alone : [];
  if (id === 'hollow') for (const n of [...alone, 'parry', 'catch', 'drink', 'lay']) if (HOL_ACTS[n]) acts[n] = alone.includes(n) ? HOL_ACTS[n] : Hollow.fit(HOL_ACTS[n], f.K.stance);
  f.mind.sense = () => 0;
  if ((id === 'hollow' && !alone.includes('kneel')) || who === 'bass') delete acts.kneel; // these never do
  for (const n in acts) {
    const m = acts[n];
    if (!m || !m.dur || /^(die|riseF|riseB|lash|spit|emerge)$/.test(n)) continue;
    ready(3);
    if (alone.includes(n)) {
      f.roused = false;
      f.set('calm');
      f.clip = null;
      f.calm = function () {
        Object.assign(this.want, { x: 0, z: 0, yaw: PI });
      };
      step(60);
      f.play(m, 5);
    } else if (m.hit) {
      f.perform(n, { sure: true, hold: 0, wind: m.slow || 1, rec: 1 });
      f.feint = false;
    } else if (n === 'open') f.breakOpen(3);
    else {
      f.set('act');
      f.doing = '';
      f.play(m);
      f.other = () => {};
    }
    for (let i = 0; i < 500 && f.clip && f.clip.name === m.name && f.ct < m.dur; i++) {
      p.pos = [0, 0, 0];
      p.inv = 9;
      step(1);
      if (i % 3 === 0) see(n);
    }
    delete f.calm;
    f.roused = true;
  }
  // thrown down from the front and from behind: it lies there with what it had, beside it, and takes it along when it gets up
  let far = 0,
    high = 0;
  for (const z of [1, -1]) {
    ready(3);
    f.fell({ dir: [0, 0, z], p: f.core(), heavy: true, lift: 0.5 }, 2);
    for (let i = 0; i < 420 && (f.state === 'down' || f.state === 'rise'); i++) {
      step(1);
      if (i > 45 && i % 4 === 0) see(f.state === 'down' ? 'lying there' : 'getting up');
      if (!f.sword || i > 90) continue;
      const h = g.P[armed === 'left' ? 9 : 13];
      far = max(far, vdist(vmad(g.swordP, g.swordD, clamp(vdot(vsub(h, g.swordP), g.swordD), -g.butt, g.long)), h)); // wherever along the shaft that is
      if (i === 90) for (const v of held) high = max(high, through(f.sword.m, v)[1]);
    }
  }
  const mean = Object.fromEntries(Object.entries(sum).map(([k, s]) => [k, s / frames]));
  for (const k in mean) check(mean[k] < most[k], `${spec}: ${k} ${mean[k].toFixed(2)} cm deep in it on the average`);
  check(under[0] * 100 < most.floor, `${spec}: ${(under[0] * 100).toFixed(0)} cm under the floor in ${under[1]}`);
  check(far < 0.25, `${spec}: knocked down, what it holds is ${far.toFixed(2)} m from its hand`);
  check(high < 0.75, `${spec}: it lies there with what it holds ${high.toFixed(2)} m up in the air`);
  console.log(`${spec.padEnd(14)} cm deep: arms ${mean.arms.toFixed(2)} held ${mean.held.toFixed(2)} lamp ${mean.lamp.toFixed(2)}  under the floor ${(under[0] * 100).toFixed(0)} (${under[1]})  fallen: ${far.toFixed(2)} m from the hand, ${high.toFixed(2)} m high`);
  if (ENV.SHOW)
    for (const [k, e] of Object.entries(rows).sort((a, b) => b[1].s - a[1].s).slice(0, +ENV.SHOW)) console.log('  ' + k.padEnd(48), 'at most', e.d.toFixed(1).padStart(5), ' sum', e.s.toFixed(0));
  G.clearFoes();
  step(3);
}
if (bad.length) throw Error(bad.join('; '));
console.log('carry ok');
