// node tools/dry.mjs tests/wether.js --seed 112
// The Wether means no harm: it is nobody’s enemy until it has been struck twice, it leads to what nobody has found and lies there afterwards, a hand in its wool heals,
// the flock goes round whoever stands still, so does it, and whoever kills it does not meet it again in that descent.
const bad = [], check = (ok, what) => ok || bad.push(what);
await boot();
Work.ms = 1000;
window.NO_WORKER = 1;
UI.start(true, 0, 112);
await World.regrowing;
step(30);
await World.jump('test.levels', 5);
step(5);
G.clearFoes();
const p = G.player, n = World.nodes[1], I = { mag: 0, yaw: 0, run: false, cx: 0, cy: 0, cxr: 0 }, W = (x, z) => { const q = n.world(x, z); q[1] = World.land(q[0], q[2]); return q; };
Input.read = () => ({ ...I });
const come = async (seed, x = 6, z = 6) => { const B = W(x, z); return G.spawnFoe('wether', { x: B[0], y: B[1], z: B[2], yaw: 0, seed, trait: false }); }, blow = f => f.hurt(18, 14, { p: f.core(), dir: [0, 0, 1], blade: 'cut', force: 1 });
let hits = 0;
const th = p.takeHit.bind(p);
p.takeHit = h => { const r = th(h); if (r === 'hit') hits++; p.hp = p.maxHp; return r; };
// ───── the way there, and what is there
{
  p.reset(W(0, 0), 0);
  const f = await come(7), offers = G.offers.length;
  let t = 0, asked = false;
  p.maxHp = 100;
  while (!f.gone && t++ < 60 * 130) {
    const d = dist2(p.pos, f.pos);
    I.mag = d > 4 ? 1 : 0;
    I.yaw = yawOf(p.pos, f.pos);
    check(f.still && f.cold && !(G.token === f), 'it is taken for an enemy');
    if (f.mode === 'done' && !asked) {
      const o = G.offers.find(o => typeof o.text === 'function' && /wool/.test(o.text() || ''));
      check(o, 'no hand may be put in its wool');
      asked = true;
      p.hp = 40;
      if (o) o.run();
    }
    step(1);
    if (asked && p.hp > 90) p.healed = true;
  }
  check(f.led, 'it leads nowhere: ' + f.mode);
  check(asked && p.healed, 'its wool does not heal');
  check(f.gone && !hits, 'it stays for good, or has hurt somebody');
  check(G.offers.length <= offers + 1, 'it leaves an offer behind');
  if (f.spot) G.removeFoe(f.spot);
  I.mag = 0;
}
// ───── once is forgiven, twice is not
{
  p.reset(W(0, 0), 0);
  const f = await come(5, 4, 5);
  step(30);
  blow(f);
  step(100);
  check(!f.wronged && f.still, 'it does not forgive the first blow');
  blow(f);
  check(f.wronged && !f.still, 'it forgives the second as well');
  // running from the four hundred is a mistake, standing there is none
  step(240);
  f.mind.think = () => null;
  const flock = still => {
    const h = hits;
    p.reset(W(0, 0), 0);
    f.perform('flock', { sure: true, hold: 0, wind: 1, rec: 1 });
    for (let i = 0; i < 330; i++) {
      I.mag = still ? 0 : 1;
      I.yaw = (f.runA || 0) + (i % 60 < 30 ? 1.5 : -1.5);
      step(1);
    }
    I.mag = 0;
    return hits - h;
  };
  let run = 0;
  for (let i = 0; i < 3; i++) run += flock(false);
  check(run > 0, 'the flock runs over nobody');
  check(flock(true) === 0, 'the flock runs over somebody who stands still');
  // and it cannot do it either
  f.set('fight');
  f.clip = null;
  p.reset([f.pos[0] + sin(f.yaw) * 8, f.pos[1], f.pos[2] + cos(f.yaw) * 8], f.yaw + PI);
  step(400);
  const h = hits;
  let t = 0;
  while (f.wronged && t++ < 60 * 40) {
    if (f.state === 'fight' && t % 200 === 1) f.perform(['charge', 'rear', 'gore'][floor(t / 200) % 3], { sure: true, hold: 0, wind: 1, rec: 1 });
    step(1);
  }
  check(!f.wronged, 'it never forgives whoever stands still');
  check(hits === h, 'it strikes whoever stands still');
  check(f.balks > 0, 'it does not stop before him');
  const had = Growth.nacre;
  step(300);
  check(Growth.nacre > had, 'to be forgiven is worth nothing');
  if (f.spot) G.removeFoe(f.spot);
}
// ───── there is one of it
{
  p.reset(W(0, 0), 0);
  const f = await come(9, 4, 5);
  step(20);
  blow(f);
  step(60);
  blow(f);
  step(240);
  f.hp = 1;
  f.hurt(50, 5, { p: f.core(), dir: [0, 0, 1], blade: 'cut', force: 1 });
  step(60);
  check(f.dead && G.did.wether, 'its death is not remembered');
  const was = Roaming.RATE;
  Roaming.RATE = 1;
  Roaming.spot = null;
  Roaming.place({ id: -5, seed: 4, r: 9, kind: 'quiet', x: 0, z: 0 }, []);
  check(!Roaming.spot, 'it comes again after its death');
  Roaming.RATE = was;
}
return bad.length ? bad : 'ok';
