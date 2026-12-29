// node tools/dry.mjs tests/heft.js --seed 112
// The weight of the anchor between blows (src/actors/heft.js): however he goes from one way of moving to another, it never flies; turning round at a run
// leaves it behind him; when a fight is over it goes up over the top and lies on his shoulder; he may change his mind at any moment without it jumping; and
// a blow begun with it on his shoulder does not take it through his head. EACH=1 prints every change.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
await boot();
UI.start(true, 0, 112);
step(300);
World.height = () => 0;
World.collide = (x, z) => [x, z];
G.clearFoes();
const p = G.player,
  g = p.rig,
  I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 },
  deg = 180 / PI,
  turned = v => {
    const c = cos(p.yaw),
      s = sin(p.yaw);
    return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c];
  };
Input.read = () => ({ ...I });
Input.take = () => [];
let last = null;
// one frame: where the blade points in his own frame, how fast hand and point move beside him, how far the blade turned
const tick = () => {
    p.st = 100;
    p.hp = p.maxHp;
    G.update(1 / 60);
    const d = turned(g.swordD),
      hand = turned(vsub(g.P[13], p.pos)),
      tip = vmad(hand, d, 1.25),
      l = last || { d, hand, tip };
    last = { d, hand, tip };
    return { d, hand: vdist(hand, l.hand) * 60, tip: vdist(tip, l.tip) * 60, turn: acos(clamp(vdot(d, l.d), -1, 1)) * deg };
  },
  go = (mag, run = false, yaw = 0) => Object.assign(I, { mag, run, yaw }),
  run = (n, see) => {
    let hand = 0,
      tip = 0,
      turn = 0;
    for (let i = 0; i < n; i++) {
      const q = tick();
      hand = max(hand, q.hand);
      tip = max(tip, q.tip);
      turn = max(turn, q.turn);
      if (see) see(q, i);
    }
    return { hand, tip, turn };
  };

// ───── every change from one gait to another
const GAITS = { standing: [0], walking: [0.5], jogging: [1], running: [1, true] };
let fastest = 0;
for (const wary of [0, 4])
  for (const a in GAITS)
    for (const b in GAITS) {
      if (a === b) continue;
      const on = () => (p.wary = wary);
      go(...GAITS[a]);
      run(130, on);
      go(...GAITS[b]);
      const q = run(75, on),
        what = `${wary ? 'on his guard' : 'at ease'}, from ${a} to ${b}`;
      if (ENV.EACH) console.log(what, q.hand.toFixed(1), q.tip.toFixed(1), q.turn.toFixed(1));
      check(q.tip < 17, `${what}: the point of the anchor flies at ${q.tip.toFixed(0)} m/s`);
      check(q.hand < 6, `${what}: his hand flies at ${q.hand.toFixed(1)} m/s`);
      fastest = max(fastest, q.tip);
    }

// ───── round at a run: it stays behind him
p.wary = 0;
go(1, true);
run(140);
go(1, true, 3.1);
let front = -1;
run(70, q => (front = max(front, q.d[2])));
check(front < -0.55, `turning round at a run it comes away from behind him (${front.toFixed(2)})`);

// ───── a fight is over, another begins
go(0);
p.wary = 4;
run(120, () => (p.wary = 4));
check(last.d[2] > 0.6 && last.d[1] < 0, 'on his guard it does not point ahead');
p.wary = 0;
let top = 0,
  at = 0;
run(150, (q, i) => {
  top = max(top, q.d[1]);
  if (q.d[2] > 0) at = i;
});
check(top > 0.97, `it does not go up over the top (${top.toFixed(2)})`);
check(last.d[1] > 0.55 && last.d[2] < -0.55, 'it does not lie on his shoulder');
check(at < 110, `it takes him ${(at / 60).toFixed(1)} s to shoulder it`);
top = 0;
run(45, q => {
  p.wary = 4;
  top = max(top, q.d[1]);
});
check(top > 0.97 && last.d[2] > 0.6 && last.d[1] < 0.05, 'a foe comes, and he does not have it before him');

// ───── he changes his mind on the way, again and again, at every moment
Math.random.seed(3);
let worst = 0;
for (let k = 0; k < 90; k++) {
  const w = (random() * 4) | 0,
    wary = random() < 0.5 ? 4 : 0;
  go(...Object.values(GAITS)[w], random() < 0.3 ? rnd(-3, 3) : I.yaw);
  worst = max(worst, run(4 + ((random() * 34) | 0), () => (p.wary = wary)).turn);
}
check(worst < 24, `changing his mind has the blade jump ${worst.toFixed(0)} degrees in a frame`);

// ───── a blow from the shoulder
const near = {};
for (const a of ['atk', 'heavy']) {
  go(0);
  p.wary = 0;
  run(260, () => (p.wary = 0));
  check(last.d[2] < -0.55, 'it is not on his shoulder before the blow');
  p.press(a);
  let gap = 9;
  run(15, () => {
    for (let u = 0.12; u < 1.25; u += 0.05) {
      const b = vmad(g.P[13], g.swordD, u);
      for (const h of [0, 0.07, 0.14]) gap = min(gap, vdist(b, vadd(g.P[5], qrot(g.R[5], [0, h, 0.02]))));
    }
  });
  near[a] = +gap.toFixed(3);
  check(gap > 0.13, `${a} from the shoulder: the blade passes ${(gap * 100).toFixed(0)} cm from the middle of his head`);
  run(200);
}
return (
  'heft ok, the point at most at ' + fastest.toFixed(1) + ' m/s, ' + worst.toFixed(0) + '° in a frame at worst, past his head ' + JSON.stringify(near)
);
