// node tools/dry.mjs tests/shadow_grid.js --seed 112
// The moving things' shadow map is drawn and read only where something moves (core/shadow_grid.js). Whatever the map is asked,
// within the reach of its filter round anything drawn into it, must fall in a marked cell and on the page that is kept.
const check = (x, what) => {
  if (!x) throw Error('shadow grid: ' + what);
};
await boot();
const S = ShadowGrid, I = m4();
let tested = 0;
const covered = (u, v) => {
  if (u < 0 || v < 0 || u >= 1 || v >= 1) return;
  const x = floor(u * 32), y = floor(v * 32);
  check(S.rows[y] & (1 << x), 'a cell within reach of the filter is not marked ' + [x, y]);
  const a = (u - S.page[0]) * S.page[2], b = (v - S.page[1]) * S.page[2];
  check(a >= 0 && a < 1 && b >= 0 && b < 1, 'a marked cell is off the page');
  tested++;
};
// boxes anywhere, under any flat projection: all eight corners, and three texels round each of them
for (const res of [1024, 2048])
  for (let k = 0; k < 1600; k++) {
    const M = m4(), boxes = [];
    for (const i of [0, 1, 4, 5, 8, 9, 12, 13]) M[i] = random() * 2 - 1;
    S.begin(M, res);
    for (let j = 0; j <= k % 4; j++) {
      const b = Array.from({ length: 3 }, () => random() * 2 - 1);
      b.push(...b.map(x => x + random() ** 3));
      S.mark(b);
      boxes.push(b);
    }
    const side = S.fit();
    check(S.page[2] * side === 32 && Number.isInteger(S.page[0] * res) && Number.isInteger(S.page[1] * res), 'the page is not on whole texels');
    for (const b of boxes)
      for (let c = 0; c < 8; c++) {
        const q = m4pt(M, [b[c & 1 ? 3 : 0], b[c & 2 ? 4 : 1], b[c & 4 ? 5 : 2]]);
        for (const v of [-3 / res, 0, 3 / res]) for (const u of [-3 / res, 0, 3 / res]) covered(q[0] * 0.5 + 0.5 + u, q[1] * 0.5 + 0.5 + v);
      }
  }
const whole = () => S.full && S.fit() === 32 && S.rows.every(x => x === 0xffffffff) && S.page.join() === '0,0,1';
S.begin(I, 1024);
S.mark([-1, -1, 0, 1, 1, 0]);
check(S.fit() === 32 && S.rows.every(x => x === 0xffffffff), 'a caster as wide as the map');
S.begin(I, 1024);
check(S.fit() === 8 && S.rows.every(x => x === 0), 'an empty map');
S.begin(I, 2048);
S.cloth({ rx: 1, ry: 2, vd: new Float32Array([-0.33, 0.65, 0, 0, 0, 0, 0, 0, 0, 0, 0, -0.52, 0.73, 0, 0, 0, 0, 0, 0, 0, 0, 0]) });
check(S.fit() === 8, 'a small cloth');
covered(0.335, 0.825);
covered(0.24, 0.865);
// what cannot be bounded takes the whole map
for (const f of [() => S.cloth({}), () => S.mark([0, NaN, 1, 1, 2, 2]), () => S.mark(null), () => S.actor({ mesh: {} }, 0), () => S.actor({ mesh: { lo: [0, 0, 0], hi: [1, 1, 1] }, m: I, wnd: { on: true } }, 0), () => S.actor({ skin: true, row: 1, mesh: {} }, 0)]) {
  S.begin(I, 1024);
  f();
  check(whole(), 'something without bounds did not take the whole map');
}
// a body in two copies, each posed from its own stretch of the row
const row = R.takeRow(), base = row * MAXB * 12;
const a = { skin: true, row, mesh: { sk: true, poseBounds: new Float64Array([0, 0, 0, 0, 0.01, 0.01, 0.01]) }, copies: 2, stride: 3 };
const pose = (i, x) => R.bones.set([1, 0, 0, x, 0, 1, 0, 0, 0, 0, 1, 0], base + 12 * i);
pose(0, -0.8);
pose(3, 0.8);
S.plan({ MD: I, actors: [a], cloths: [] }, [], 1024);
check(!S.full, 'a posed body took the whole map');
covered(0.1, 0.5);
covered(0.9, 0.5);
check(!(S.rows[16] & (1 << 16)), 'the middle is marked, where nothing stands');
// one that shares its row with others and begins where it says
Object.assign(a, { copies: 0, off: 3 });
S.plan({ MD: I, actors: [a], cloths: [] }, [], 1024);
covered(0.9, 0.5);
check(!S.full && !(S.rows[16] & (1 << 3)), 'a body was looked for in the bones of another');
Object.assign(a, { copies: 2, off: 0 });
a.wnd = { on: true };
S.plan({ MD: I, actors: [a], cloths: [] }, [], 1024);
check(whole(), 'a wounded body was trusted to its boxes');
// wounds that are paint leave the body where its boxes are, and so does what has come off
for (const C of [Hide, Coat])
  for (const k of [0, 3]) {
    a.wnd = Object.assign(Object.create(C.prototype), { on: true, mesh: a.mesh, k });
    S.plan({ MD: I, actors: [a], cloths: [] }, [], 1024);
    check(!S.full && S.fit() === 32, 'a hurt body, or a wet blade, took the whole map');
    covered(0.1, 0.5);
  }
a.wnd = Object.assign(Object.create(Hide.prototype), { on: true, mesh: {}, k: 3 });
S.plan({ MD: I, actors: [a], cloths: [] }, [], 1024);
check(whole(), 'a body was trusted to the boxes of another');
a.wnd.on = false;
a.hide = true;
S.plan({ MD: I, actors: [a], cloths: [] }, [], 1024);
check(!S.full && S.rows.every(x => x === 0), 'a hidden body was marked');
a.hide = false;
a.stride = MAXB;
S.plan({ MD: I, actors: [a], cloths: [] }, [], 1024);
check(whole(), 'a copy beyond the row was read');
R.freeRow(row);
// what brings its own program: it says where it is, or takes the whole map
const f = () => {};
S.plan({ MD: I, actors: [], cloths: [], living: [f] }, [], 1024);
check(whole(), 'something with its own program was not asked, and got no map');
f.cast = s => s.ball(0.5, -0.5, 0, 0.02);
S.plan({ MD: I, actors: [], cloths: [], living: [f] }, [], 1024);
check(!S.full && S.fit() === 8, 'a small ball took too much of the map');
covered(0.75, 0.25);
// the game itself: every picture takes a page, and the page is one of the three targets
step(30);
UI.start(true);
step(520);
G.player.reset([1.1, 0, 14.5], 0.1);
step(240);
const sides = {};
let fish = 0;
for (let i = 0; i < 40; i++) {
  step(3);
  R.render(G.player.pos);
  const side = 32 / S.page[2];
  check(R.shD === R.shDs[side] && R.shD.w === (R.shDs[32].w * side) / 32, 'the map and its page disagree');
  sides[side] = (sides[side] || 0) + 1;
  // every fish that throws a shadow has its cell, from nose to tail
  for (const s of Fish.swarms)
    for (let j = 0, o = s.n * 16; j < s.nShade; j++, o += 16)
      for (const k of [-0.5, 0, 0.5]) {
        const q = m4pt(R.MD, [0, 1, 2].map(a => s.B[o + a] + s.B[o + 3] * k * s.B[o + 4 + a]));
        covered(q[0] * 0.5 + 0.5, q[1] * 0.5 + 0.5);
        fish++;
      }
}
// A creature loses its arms and its head: every corner of the pieces, as they fall and as they lie, has its cell, and the map is still cut down to what is there
{
  const c = cos(G.player.yaw), z = sin(G.player.yaw), sp = G.spawnFoe('hollow', { x: G.player.pos[0] + 1.8 * z, z: G.player.pos[2] + 1.8 * c, yaw: G.player.yaw + 3, trait: false });
  await sp.ready;
  const f = sp.foe, living = R.living, before = tested, ids = (Wounds.defs.hollow.parts || []).map(q => q.id);
  R.living = [];
  for (let i = 0; i < 30; i++) step(1);
  let small = 0, n = 0;
  for (let i = 0; i < 200; i++) {
    G.player.hp = 1e6;
    if (i % 30 === 0 && ids.length) Wounds.sever(f, ids.shift());
    step(1);
    if (i % 3) continue;
    // only him, her and what has come off her: whoever else happens to stand near throws a shadow of his own
    const ours = new Set([...G.player.body.actors, ...(f.acts || [f.act]), ...Debris.pieces.map(q => q.act)]), theirs = new Set(G.foes.filter(g => g !== f).flatMap(g => g.cloths || []));
    R.actors = R.actors.filter(a => ours.has(a));
    R.cloths = R.cloths.filter(c => !theirs.has(c));
    R.render(G.player.pos);
    n++;
    small += S.page[2] > 1;
    for (const q of Debris.pieces) {
      if (!q.act || q.act.hide || !R.actors.includes(q.act)) continue;
      const T = q.turned(), { p, b } = q.cloud;
      for (let k = 0; k < b.length; k++) {
        const o = b[k] * 12, x = p[k * 3], y = p[k * 3 + 1], w = p[k * 3 + 2],
          at = [0, 4, 8].map((r, e) => T[o + r] * x + T[o + r + 1] * y + T[o + r + 2] * w + T[o + r + 3] + q.x[e]), u = m4pt(R.MD, at);
        covered(u[0] * 0.5 + 0.5, u[1] * 0.5 + 0.5);
      }
    }
  }
  check(tested > before + 500, 'hardly any piece of it was looked at: ' + (tested - before));
  check(small > n * 0.7, `the map was drawn whole for a hurt body and its pieces: ${n - small} of ${n}`);
  R.living = living;
  G.removeFoe(f);
  step(3);
}
// a shoal overhead spreads its shadows over the whole map for as long as it stays, which can be minutes,
// and so do two foes ten metres apart. Round the diver alone the map is cut down
const living = R.living;
R.living = [];
let cut = 0;
for (let i = 0; i < 40; i++) {
  step(3);
  const his = new Set(G.player.body.actors), wear = new Set(G.foes.flatMap(f => f.cloths || []));
  R.actors = R.actors.filter(a => his.has(a));
  R.cloths = R.cloths.filter(c => !wear.has(c));
  R.render(G.player.pos);
  cut += S.page[2] > 1;
}
R.living = living;
check(cut > 20, 'the map was hardly ever cut down: ' + cut);
check(fish > 100, 'no fish threw a shadow');
return { tested, fish, sides, cut };
