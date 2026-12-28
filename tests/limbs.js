// node tools/dry.mjs tests/limbs.js --seed 112
// Every part an ordinary creature says it can lose does come off, by asking and by real blows, and it goes on fighting without the moves that
// needed it. A Beast (gleaner, widow, hound) keeps its skeleton elsewhere than a Walker: nothing could be cut from one until this was checked.
// And the skins of a body are whole: a painted one has its corners twice along the seams of its picture, and those have to be taken for one, or a limb is
// cut into strips and has no face.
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
  out = {};
const up = async id => {
  const f = await G.spawnFoe(id, { x: p.pos[0] + 1.6, z: p.pos[2] + 1.6, yaw: PI, guest: true, trait: false, seed: 5, ...(id === 'chorister' ? { part: 'tenor' } : {}) });
  for (const h of Wounds.ready(f)) {
    const I = h.an.islands(),
      G2 = h.an.twins();
    for (let i = 0; i < h.an.n; i++) check(I[i] === I[G2[i]], `${id} is one skin at corner ${i}`);
  }
  step(4);
  f.maxHp = f.hp = 1e5;
  return f;
};
const whole = v => (Array.isArray(v) || v instanceof Float32Array ? [...v].every(Number.isFinite) : true);
// No list of a body that has lost something keeps a triangle of what is gone. The one its shadow, its mirror picture and the distance are drawn from is another than the
// one seen close by: a limb left in it would still throw its shadow
const left = Carve.left;
let lists = 0;
Carve.left = function (ix, k, gone, was) {
  const r = left.call(this, ix, k, gone, was);
  let kept = 0;
  for (let i = 0; i < r[1]; i++) if (gone[r[0][i]]) kept++;
  check(!kept, `a list of ${k / 3} triangles keeps ${kept} corners of what has come off`);
  lists++;
  return r;
};
for (const region of ['parish', 'kelp', 'vents']) {
  check(await G.travel(region, { land: true, seed: 112 }), 'travel');
  await App.follow;
  step(16);
  G.put(G.placeOf(G.beacons.find(b => b.on && b.node != null).id));
  step(5);
  p.inv = 1e9;
  for (const id of Toll.who()) {
    if (out[id]) continue;
    const parts = (Wounds.defs[id] || {}).parts || [];
    out[id] = [];
    for (const q of parts) {
      const f = await up(id);
      let told = null;
      const off = Bus.on('sever', e => e.foe === f && (told = e));
      const r = Wounds.sever(f, q.id);
      off();
      check(r && f.lost[q.id] && told && told.part.id === q.id && whole(told.p), `${id} keeps its ${q.id}`);
      f.rouse && f.rouse(true);
      step(150);
      check(!App.err && f.pos.every(Number.isFinite), `${id} without its ${q.id}: ${App.err || 'lost'}`);
      if (f.mind && f.moves && f.mind.choose)
        for (let i = 0; i < 40; i++) {
          const k = f.mind.choose();
          check(!k || !f.moves[k].uses || !f.lost[f.moves[k].uses], `${id} strikes with the ${q.id} it has lost`);
        }
      G.removeFoe(f.spot);
      out[id].push(q.id);
    }
    // cut down by a heavy blow: the body may fall in two, and must not take the hero's stroke with it
    const f = await up(id);
    f.hp = 1;
    f.hurt(500, 50, { p: f.core(), dir: [1, 0, 0], swing: [1, 0, 0], heavy: true, by: p, move: 'H1' });
    step(60);
    check(f.dead, id + ' lives');
    G.removeFoe(f.spot);
    step(2);
  }
}
check(out.gleaner.length === 6 && out.widow.length === 2 && out.hound.length === 1 && out.chorister.length === 5, 'parts ' + JSON.stringify(out));
return { limbs: 'ok', out };
