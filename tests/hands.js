// node tools/dry.mjs tests/hands.js --seed 112
// Hands and wrists (reachGrip in anim.js): whatever he is doing, no wrist breaks and no fist turns over from one frame to the next; what he holds still
// points where the pose says; a tool that is part of a hand points there exactly; and the same goes for the creatures that hold things.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
window.STRICT = true;
await boot();
UI.start(true, 0, 112);
step(525);
G.pause = async () => {};
const p = G.player,
  home = [1.1, 0, 14.5],
  deg = 180 / PI;
// how far the hand is bent from the line of the forearm, and how it sits on it
const wrist = (g, s) => {
  const a = s ? 12 : 8,
    o = g.arms[s].offset,
    f = vnorm(vsub(g.P[a + 1], g.P[a]));
  return {
    bend: acos(clamp(vdot(qrot(g.R[a + 1], vnorm([o[0], o[1], 0])), f), -1, 1)) * deg,
    q: qmul(qconj(g.R[a]), g.R[a + 1]),
  };
};
class Watch {
  constructor() {
    this.n = this.far = this.worst = this.turn = 0;
    this.last = [null, null];
  }
  see(g, arms = [0, 1]) {
    for (const s of arms) {
      const w = wrist(g, s),
        l = this.last[s];
      this.n++;
      if (w.bend > 60) this.far++;
      this.worst = max(this.worst, w.bend);
      if (l) this.turn = max(this.turn, 2 * acos(min(1, abs(vdot(l, w.q) + l[3] * w.q[3]))) * deg);
      this.last[s] = w.q;
    }
  }
  judge(who, far, worst, turn) {
    const f = (100 * this.far) / this.n;
    check(f <= far, `${who}: a wrist is badly bent ${f.toFixed(1)}% of the time`);
    check(this.worst <= worst, `${who}: a wrist bends ${this.worst.toFixed(0)} degrees`);
    check(this.turn <= turn, `${who}: a hand turns ${this.turn.toFixed(0)} degrees in one frame`);
  }
}
const fresh = () => {
  G.clearFoes();
  p.dead = false;
  p.reset(home.slice(), 0);
  p.hp = p.maxHp;
  p.st = 100;
  p.lock = null;
  step(30);
};
// moves as they are really strung together
const all = new Watch();
for (const L of [
  ['L1', 'L2', 'L3'],
  ['L1', 'L2', 'L3w'],
  ['L1', 'H2'],
  ['L2', 'H3'],
  ['H1', 'U1', 'D2', 'L3'],
  ['RA', 'D2'],
  ['RH', 'U1'],
  ['RO', 'L2'],
  ['BA', 'L1'],
  ['SH', 'L1'],
  ['flare'],
  ['drink'],
  ['roll'],
  ['back'],
  ['down'],
  ['downK'],
  ['die'],
  ['dieK'],
  ['kneel', 'rise'],
  ['stagger'],
  ['i_lamp'],
  ['i_line'],
  ['g_grip'],
  ['g_knock'],
]) {
  fresh();
  const w = new Watch(),
    idle = /_/.test(L[0]);
  if (idle) p.mo.startFidget(L[0], L[0][0] === 'g');
  else p.start(L[0], 14);
  let k = 0;
  for (let i = 0; i < 400; i++) {
    p.inv = 9;
    p.st = 100;
    step(1);
    const c = HC[L[k]];
    if (idle ? !p.mo.fid : p.clip !== c) break;
    if (!idle && k < L.length - 1 && p.ct >= (c.chain || c.cancel)) p.start(L[++k], 18);
    w.see(p.rig);
    all.see(p.rig);
    // the anchor lies in the fist: never further out of line with it than a hand can open
    const g = p.rig,
      lie = acos(clamp(vdot(qrot(g.R[13], [0, 0, 1]), g.swordD), -1, 1)) * deg;
    check(lie < 62 || p.body.swordFree, `${L.join()}: the anchor lies ${lie.toFixed(0)} degrees across his fist`);
    all.last = [null, null];
  }
  w.judge(L.join(), 4, 70, 75);
}
all.judge('all his moves', 2, 70, 75);
{
  // standing, walking, running: easy hands
  for (const [mag, run] of [
    [0, false],
    [0.5, false],
    [1, false],
    [1, true],
  ]) {
    fresh();
    const w = new Watch(),
      read = Input.read;
    Input.read = () => ({ mag, yaw: 0.1, run, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 });
    for (let i = 0; i < 100; i++) {
      step(1);
      w.see(p.rig, [0]);
    }
    Input.read = read;
    w.judge(`the lantern hand at ${mag}${run ? ', dashing' : ''}`, 0, 30, 20);
  }
}
for (const [id, far, worst] of [
  ['hollow', 2, 66],
  ['chorister', 3, 70],
]) {
  fresh();
  const f = await G.spawnFoe(id, { x: home[0], z: home[2] + 3, yaw: PI, guest: true, trait: false, ...(id === 'chorister' ? { part: 'tenor' } : {}) }),
    w = new Watch();
  if (f.dormant) f.wake();
  for (let i = 0; i < 1200; i++) {
    p.inv = 9;
    step(1);
    const g = f.rig;
    w.see(g, id === 'hollow' ? [0, 1] : [0]);
    if (g.arms[1].fused) {
      const lie = acos(clamp(vdot(qrot(g.R[13], [0, 0, 1]), g.swordQ ? qrot(g.swordQ, [0, 0, 1]) : f.point()), -1, 1)) * deg;
      check(lie < 1, `${id}: its blade is ${lie.toFixed(1)} degrees off its blow`);
    }
  }
  w.judge(id, far, worst, 75);
}
console.log('hands ok');
