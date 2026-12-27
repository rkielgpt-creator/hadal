// node tools/dry.mjs tests/widow.js --seed 112
// The rules of the Lantern Widow. Alone she kneels, with her hands in her lap, and it is he who moves her. Whatever she does, nothing of her goes through the floor and no
// arm comes out of its socket. What her blows reach is what they look as if they reach. Her open lap draws in whoever stands before it and nobody else, and holds him until he
// has fought his way out or she has seen who it is. A blow to the bare throat shakes her more, and so does one on him. Nobody stands behind her for long. She strikes with no
// hand that she has lost, and goes the slower for it.
const check = (ok, words) => {
  if (!ok) throw new Error(words);
};
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
G.clearFoes();
World.height = () => 0;
World.collide = (x, z) => [x, z];
Wounds.level = 'full';
const p = G.player,
  real = p.takeHit,
  B = WDB,
  out = {};
let hits = [];
const deaf = answer => (p.takeHit = o => (hits.push(o), answer || 'hit')),
  still = function () {
    this.want.x = this.want.z = this.want.yaw = 0;
    this.want.turn = 1;
  };
const f = await G.spawnFoe('widow', { x: 0, z: 0, yaw: 0, seed: 5 }),
  K = f.sk;
f.mind.think = () => null;
f.mind.sense = () => 0;
f.maxHp = f.hp = 1e6;
// she stands at the origin and looks along z, and he stands d metres off, a radians round to her left
const place = (d, a = 0) => {
  if (p.held) return;
  p.pos = [sin(a) * d, 0, cos(a) * d];
  p.yaw = PI + a;
  p.v[0] = p.v[1] = 0;
};
const ready = (d, a) => {
  f.set('fight');
  if (p.held) p.release();
  f.pos = [0, 0, 0];
  f.yaw = 0;
  f.v[0] = f.v[1] = f.push[0] = f.push[1] = 0;
  f.dark = f.drowned = f.stance = 0;
  f.stand();
  for (let i = 0; i < 30; i++) {
    place(d, a);
    step(1);
  }
  p.inv = 0;
  p.hp = p.maxHp;
  hits = [];
};
const act = n => f.perform(n, { sure: true, hold: 0, wind: 1, rec: 1 });
const over = (n = 400, each) => {
  while (f.state === 'attack' && n-- > 0) {
    step(1);
    if (each) each();
  }
};

// ───── alone: on her knees, her hands on her apron, and nothing of hers walks
deaf();
{
  let steps = 0;
  const was = f.step;
  f.step = function (i, q, k) {
    if (i < 2 && !(this.p('kL') + this.p('lap') > 0.5)) steps++;
    return was.call(this, i, q, k);
  };
  f.calm = function () {
    this.want.x = this.want.yaw = 0;
    this.want.z = 0.6;
    this.want.turn = 1;
  };
  step(260);
  const lap = K.attach(B.up, [0, 0.88, 0.18]);
  for (const b of [B.armL, B.armR]) check(vdist(K.P[b + 2], lap) < 0.2, 'at rest a hand is not in her lap: ' + vdist(K.P[b + 2], lap).toFixed(2));
  check(!steps, 'at rest she walks on her own hands');
  check(f.pos[2] > 1, 'at rest she is not moved about: ' + f.pos[2].toFixed(2));
  const y = K.P[B.body][1];
  delete f.calm;
  f.rouse(true);
  f.fight = still;
  for (let i = 0; i < 260; i++) {
    place(3);
    step(1);
  }
  check(K.P[B.body][1] > y + 0.2, 'woken, she does not get up');
  for (const b of [B.armL, B.armR, B.hisL, B.hisR]) check(K.P[b + 2][1] < 0.2, 'woken, a hand is not on the floor: ' + K.P[b + 2][1].toFixed(2));
}

// ───── through every move: nothing under the floor, and every arm as long as it is
{
  const points = [
      ['lap', B.low, [0, 0.285, 0.15]], ['chin', B.low, [0, 0.44, 0.49]], ['brow', B.up, [0, 0.66, 0.5]], ['lamp', B.lamp, [0, 1.41, 0.74]],
      ...[1, -1].flatMap(s => [['her fingers', s > 0 ? B.armL + 2 : B.armR + 2, [s * 0.635, 0.02, 0.72]], ['his fingers', s > 0 ? B.hisL + 2 : B.hisR + 2, [s * 0.683, 0.02, -1.02]]]),
      ...[B.head, B.hips, B.armL + 1, B.armR + 1, B.hisL + 1, B.hisR + 1].map(b => ['bone ' + b, b, K.b[b]]),
    ],
    long = [B.armL, B.armR, B.hisL, B.hisR].flatMap(b => [[b, b + 1], [b + 1, b + 2]]).map(([a, b]) => [a, b, vdist(K.b[a], K.b[b])]);
  for (const [n, m] of Object.entries(WID_MOVES)) {
    if (n === 'die') continue;
    ready(2.2);
    if (n === 'open') f.breakOpen(3.2);
    else if (n === 'spit' || n === 'notice') {
      f.set(n, 99);
      f.play(m, 14);
    } else if (n === 'hit') {
      const h = { p: f.core(), dir: [0.6, 0, -0.8] };
      f.shove(h, 1.6);
      f.reel(h, 1.6);
    } else if (n === 'waft') f.wafts([1, 0, -0.3]);
    else act(n);
    for (let i = 0; i < m.dur * 60 - 2; i++) {
      step(1);
      place(2.2 + max(0, f.pos[2]));
      for (const [w, b, q] of points) {
        const y = K.attach(b, q)[1];
        check(y > -0.07, `${n} at ${f.ct.toFixed(2)}: ${w} is ${(-y).toFixed(2)} m under the floor`);
      }
      for (const [a, b, l] of long) check(abs(vdist(K.P[a], K.P[b]) - l) < 0.03, `${n} at ${f.ct.toFixed(2)}: the arm at bone ${a} is ${vdist(K.P[a], K.P[b]).toFixed(2)} m long and not ${l.toFixed(2)}`);
      check(K.P.every(q => isFinite(q[0] + q[1] + q[2])), n + ': a bone is nowhere');
    }
    f.set('fight');
  }
}

// ───── what the blows reach. [move, he is hit at these distances, and not at these, how far round he stands]
for (const [n, near, far, a = 0] of [
  ['bite', [1, 2, 3], [5]],
  ['rush', [3, 5], [8]],
  ['rake', [0.9, 2], [3.4]],
  ['rakeR', [0.9, 2], [3.4]],
  ['flail', [1.2, 2, 3], [4.6]],
  ['sweep', [0.9, 1.6, 2.3], [3.6]],
  ['cuffL', [0.9, 1.6], [2.6], 2.5],
  ['cuffR', [0.9, 1.6], [2.6], -2.5],
]) {
  for (const d of [...near, ...far]) {
    ready(d, a);
    act(n);
    over(400, () => place(d, a));
    check(!!hits.length === near.includes(d), `${n} ${hits.length ? 'hits' : 'misses'} somebody ${d} m away`);
  }
}
// and nobody is hit in front by what is meant for behind
for (const n of ['cuffL', 'cuffR']) {
  ready(1.4);
  act(n);
  over(400, () => place(1.4));
  check(!hits.length, n + ' hits somebody in front of her');
}

// ───── her lap. It draws: who stands before it, and nobody else
p.takeHit = real.bind(p);
f.onLanded = m => void m;
for (const [d, a, drawn] of [[3, 0, true], [2.6, PI, false], [2.6, 1.4, false]]) {
  ready(d, a);
  p.takeHit = () => 'none';
  act('gulp');
  let went = 0;
  for (let i = 0; i < 84; i++) {
    const q = p.pos.slice();
    f.yaw = 0; // she would turn round to him
    step(1);
    went += hypot(q[0], q[2]) - hypot(p.pos[0], p.pos[2]);
  }
  check(drawn ? went > 0.35 && went < 1.3 : abs(went) < 0.12, `the lap draws somebody ${d} m off, ${a.toFixed(1)} round, by ${went.toFixed(2)} m`);
  out['drawn ' + a.toFixed(1)] = +went.toFixed(2);
  over();
}
delete f.onLanded;
// it holds, and lets go by itself
p.takeHit = real.bind(p);
ready(1.8);
act('gulp');
{
  let held = 0,
    first = null;
  const hp = p.hp;
  for (let i = 0; i < 420; i++) {
    step(1);
    if (p.held) {
      held++;
      first = first || p.hp;
      check(held < 25 || p.pos[1] > 0.1, 'he stands on the street, and not in her lap');
    }
  }
  check(held > 150 && held < 190, 'she holds him for ' + (held / 60).toFixed(1) + ' s');
  check(p.hp < first && p.hp > hp - 40, `it costs him ${(hp - p.hp).toFixed(0)}, of which ${(first - p.hp).toFixed(0)} in her teeth`);
  check(!f.holds && !p.held, 'she does not let go');
  out.held = [+(held / 60).toFixed(2), Math.round(hp - p.hp)];
}
// or he fights his way out, and she pays for it
ready(1.8);
act('gulp');
for (let i = 0; i < 200 && !p.held; i++) step(1);
check(p.held, 'she did not catch him');
step(20);
p.release(true);
step(2);
check(!p.held && f.stance > 25 && (f.state === 'hit' || f.state === 'open'), `he is free, and she does not mind it: ${f.state} ${f.stance}`);
// and who kills her while he is in it is free
ready(1.8);
act('gulp');
for (let i = 0; i < 200 && !p.held; i++) step(1);
f.breakOpen(1);
step(3);
check(!p.held, 'she is broken open, and holds him still');

// ───── where a blow tells: the bare throat, and him
deaf('none');
{
  const cost = (q, way, go) => {
    ready(2);
    if (go) go();
    const was = f.stance;
    f.hurt(1, 10, { p: q(), dir: [0, 0, way] });
    return f.stance - was;
  };
  const plain = cost(() => K.P[B.chest].slice(), -1),
    him = cost(() => K.P[B.hips].slice(), 1), // from behind her
    bare = cost(() => K.attach(B.low, [0, 0.6, 0.3]), -1, () => {
      act('gulp');
      for (let i = 0; i < 60; i++) step(1);
    });
  check(him > plain * 1.15, `a blow on him is worth ${him}, one on her ${plain}`);
  check(bare > plain * 1.6, `a blow into the open mouth is worth ${bare}, another ${plain}`);
  out.stance = [plain, him, bare].map(x => +x.toFixed(1));
}

// ───── her hands and his can be lost. Then she does without the blows that wanted them, and he carries her more slowly
{
  const names = ['armL', 'armR', 'hisL', 'hisR'],
    uses = { armL: 'rake', armR: 'rakeR', hisL: 'cuffL', hisR: 'cuffR' };
  check(Wounds.defs.widow.parts.map(q => q.id).join() === names.join(), 'her parts have changed');
  for (const q of names) {
    const g = await G.spawnFoe('widow', { x: 0, z: 9, yaw: PI, seed: 7 });
    g.mind.think = () => null;
    g.rouse(true);
    step(200);
    const run = g.speed.run;
    check(Wounds.sever(g, q), q + ' does not come off');
    step(60);
    check(g.lost[q], q + ' is off, and she does not know it');
    check(g.speed.run < run * 0.9, `without ${q} she is as quick as ever`);
    check(!g.can || !g.can(g.moves[uses[q]]), `without ${q} she still has ${uses[q]}`);
    check(g.sk.P.every(v => isFinite(v[0] + v[1] + v[2])), 'without ' + q + ' a bone is nowhere');
    G.removeFoe(g.spot);
    step(2);
  }
}
return { widow: 'ok', out };
