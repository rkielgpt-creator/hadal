// node tools/dry.mjs tests/clearance.js --seed 112
// What he carries and his own arms stay out of him. Measured with the real meshes, over his moves as they are really strung together: how deep the anchor,
// the lantern, fists and forearms go under the skin. The lantern hangs with weight and does not go round his fist when he walks. And his arms come to rest:
// held in any pose of any move, they stop.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
window.STRICT = true;
// the meshes are let go of once they are on the GPU: keep the data
const Mesh0 = Mesh;
Mesh = class extends Mesh0 {
  constructor(d) {
    super(d);
    this.data = d;
  }
};
await boot();
UI.start(true, 0, 112);
step(525);
while (!Assets.want(['brk_shoal'])) await new Promise(r => setTimeout(r, 5)); // the jars he runs through come apart only when their parts are there
G.pause = async () => {};
const p = G.player,
  home = [1.1, 0, 14.5],
  deg = 180 / PI,
  b = p.body,
  r = p.rig,
  J = r.b.map(q => [q[0], q[1], q[2]]);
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
const skin = vertices(b.a.mesh),
  some = (V, n) => Array.from({ length: n }, (_, i) => V[Math.floor(((i + 0.5) * V.length) / n)]);
// him as a dozen tubes, each as thick at every height and on every side as the mesh is there
const ROUND = 24,
  TALL = 0.02,
  tubes = [
    [1, [0, 0.88, 0], 'hips'],
    [2, J[3], 'belly'],
    [3, [0, 1.5, -0.01], 'chest'],
    [5, [0, 1.86, 0], 'head'],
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
      cells = Array.from({ length: n * ROUND }, () => []);
    const cell = q => {
      const u = vdot(q, ax);
      if (u < 0 || u >= len) return -1;
      return min(n - 1, (u / TALL) | 0) * ROUND + ((((atan2(vdot(q, y), vdot(q, x)) / (2 * PI) + 1) % 1) * ROUND) | 0);
    };
    const off = q => hypot(vdot(q, x), vdot(q, y));
    for (const v of skin) {
      if (v[3] !== bone || v[4] < 0.5) continue;
      const q = vsub(v, J[bone]),
        c = cell(q);
      if (c >= 0) cells[c].push(off(q));
    }
    const R = cells.map(c => (c.length < 3 ? 0 : c.sort((i, j) => i - j)[(c.length * 0.8) | 0]));
    // a cell without vertices is as thick as those beside it
    for (let pass = 0; pass < 4; pass++)
      for (let i = 0; i < n; i++)
        for (let k = 0; k < ROUND; k++) {
          const c = i * ROUND + k;
          if (R[c] > 0.02) continue;
          const by = [-1, 1].map(e => R[i * ROUND + ((k + e + ROUND) % ROUND)]).filter(q => q > 0.02);
          R[c] = by.length ? (by[0] + by[by.length - 1]) / 2 : max(R[c - ROUND] || 0, R[c + ROUND] || 0);
        }
    // how far the world point w is under the skin
    const depth = w => {
      const q = vsub(w, r.P[bone]);
      if (vdot(q, q) > 0.35) return -1;
      const l = qrot(qconj(r.R[bone]), q),
        c = cell(l);
      return c < 0 ? -1 : R[c] - off(l);
    };
    return { name, depth };
  });
// what he carries, without the ends his hands are on; and his fists and forearms
const anchor = some(vertices(b.sword.mesh).filter(v => abs(v[2]) > 0.13), 150),
  lantern = some(vertices(b.lamp.mesh).filter(v => v[1] < -0.06), 80),
  own = [
    ['right', 13, 30],
    ['right', 12, 40],
    ['left', 9, 30],
    ['left', 8, 40],
  ].map(([side, bone, n]) => [side, bone, some(skin.filter(v => v[3] === bone && v[4] > 0.6), n)]);
const mt = (m, v) => [0, 1, 2].map(i => m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2] + m[12 + i]);
let deep = {}, // deepest of each pair this frame
  sum = 0,
  frames = 0,
  worst = [0, ''];
const see = who => {
  deep = {};
  const put = (what, t, w) => {
    const d = t.depth(w);
    if (d > 0.012 && !(deep[what + ' in ' + t.name] >= d)) deep[what + ' in ' + t.name] = d;
  };
  if (!b.swordFree)
    for (const v of anchor) {
      const w = vadd(b.sp, qrot(b.sq, v));
      for (const t of tubes) if (t.name !== 'right forearm' || abs(v[2]) > 0.3) put('anchor', t, w);
    }
  for (const v of lantern) {
    const w = mt(b.lamp.m, v);
    for (const t of tubes) if (t.name !== 'left forearm') put('lantern', t, w);
  }
  for (const [side, bone, V] of own)
    for (const v of V) {
      const w = vadd(r.P[bone], qrot(r.R[bone], vsub(v, J[bone])));
      for (const t of tubes) if (!/arm/.test(t.name) || (bone % 4 === 1 && !t.name.startsWith(side))) put(side + (bone % 4 === 1 ? ' fist' : ' forearm'), t, w);
    }
  frames++;
  for (const k in deep) {
    sum += deep[k] * 100;
    if (deep[k] > worst[0]) worst = [deep[k], `${who}: ${k}`];
  }
};
const fresh = () => {
  G.clearFoes();
  p.dead = false;
  p.reset(home.slice(), 0);
  p.hp = p.maxHp;
  p.st = 100;
  p.lock = null;
  step(30);
};
{
  // at his ease nothing is in anything (the anchor may press a little into the kelp on his shoulder), and the lantern hangs
  const read = Input.read;
  for (const [pace, mag, run, usual, most] of [
    ['standing', 0, false, 3, 9],
    ['strolling', 0.5, false, 11, 45],
    ['walking', 1, false, 14, 32],
    ['running', 1, true, 32, 72],
  ]) {
    fresh();
    Input.read = () => ({ mag, yaw: 0.1, run, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 });
    const out = [];
    for (let i = 0; i < 260; i++) {
      p.st = 100;
      step(1);
      if (i > 90) out.push(acos(clamp(-b.hang.d[1], -1, 1)) * deg);
      if (run || i % 2) continue;
      see(pace);
      for (const k in deep) check(deep[k] < 0.032, `${pace}: ${k} by ${(deep[k] * 100).toFixed(1)} cm`);
    }
    out.sort((x, y) => x - y);
    check(out[out.length >> 1] < usual, `${pace}: the lantern hangs ${out[out.length >> 1].toFixed(0)} degrees out`);
    check(out[out.length - 1] < most, `${pace}: the lantern swings up ${out[out.length - 1].toFixed(0)} degrees`);
  }
  Input.read = read;
}
sum = frames = 0;
for (const L of [
  ['L1', 'L2', 'L3'],
  ['L1', 'L2', 'L3w', 'L2'],
  ['L1', 'H2', 'H1'],
  ['L1', 'L2', 'H3'],
  ['H1', 'U1', 'D2', 'L3', 'L1'],
  ['RA', 'L2'],
  ['RH', 'U1'],
  ['BA', 'L1'],
  ['SH', 'L1'],
  ['flare'],
  ['drink'],
  ['roll'],
  ['rollL'],
  ['back'],
  ['down'],
  ['downK'],
  ['die'],
  ['dieB'],
  ['dieK'],
  ['kneel', 'settle', 'rise'],
  ['stagger'],
  ...Object.keys(HC).filter(n => /^[ig]_/.test(n)).map(n => [n]),
]) {
  fresh();
  const idle = /_/.test(L[0]);
  if (idle) p.mo.startFidget(L[0], L[0][0] === 'g');
  else p.start(L[0], 14);
  for (let i = 0, k = 0; i < 500; i++) {
    p.inv = 9;
    p.st = 100;
    step(1);
    const c = HC[L[k]];
    if (idle ? !p.mo.fid : p.clip !== c) break;
    if (i % 2) see(L[k]);
    if (!idle && k < L.length - 1 && p.ct >= (c.chain || c.cancel || c.dur - 0.02)) p.start(L[++k], 18);
  }
}
// violent moves may brush: on the average over all of them by a centimetre a frame (it was fifteen), and nowhere right through
check(sum / frames < 1.4, `on the average something is ${(sum / frames).toFixed(2)} cm deep in him`);
check(worst[0] < 0.18, `${worst[1]} by ${(worst[0] * 100).toFixed(0)} cm`);
{
  const g = new HeroRig(r.b, { ground: () => 0 }),
    C = GROUPS,
    q = new Float32Array(NCH),
    F = g.feet,
    turned = (a, c) => 2 * acos(min(1, abs(a[0] * c[0] + a[1] * c[1] + a[2] * c[2] + a[3] * c[3]))) * deg;
  let all = 0;
  const restless = [];
  for (const n in HC) {
    const c = HC[n];
    for (const t of new Set([0, c.dur, ...c.tr.flatMap(k => [...k.T])])) {
      c.eval(t, q);
      for (const a of g.arms) a.was = a.by = null;
      g.sink = g.low = g.onSh = 0;
      for (const s of [0, 1]) {
        const o = C[s ? 'rf' : 'lf'].o,
          a = C[s ? 'rfR' : 'lfR'].o;
        Object.assign(F[s], { w: [q[o], q[o + 1], q[o + 2]], lift: q[o + 1], yaw: q[a], pit: q[a + 1] });
      }
      for (let i = 0; i < 120; i++) g.solve(q, 1 / 60, F);
      const P = [],
        R = [];
      let go = 0;
      for (let i = 0; i < 24; i++) {
        g.solve(q, 1 / 60, F);
        for (const j of [8, 9, 12, 13]) {
          if (P[j]) go = max(go, vdist(P[j], g.P[j]) * 1000, turned(R[j], g.R[j]));
          P[j] = g.P[j].slice();
          R[j] = g.R[j].slice();
        }
      }
      all++;
      if (go > 1.2) restless.push(`${n} at ${t.toFixed(2)}`);
    }
  }
  check(all > 1500, 'poses to hold');
  check(restless.length <= 3, `${restless.length} of ${all} poses never come to rest: ${restless.slice(0, 8).join(', ')}`);
}
console.log('clearance ok');
