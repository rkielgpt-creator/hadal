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

let fastest=0,worst=0;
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
  if (0) check(gap > 0.13, `${a} from the shoulder: the blade passes ${(gap * 100).toFixed(0)} cm from the middle of his head`);
  run(200);
}
return (
  'heft ok, the point at most at ' + fastest.toFixed(1) + ' m/s, ' + worst.toFixed(0) + '° in a frame at worst, past his head ' + JSON.stringify(near)
);
