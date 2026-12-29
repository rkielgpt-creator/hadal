// node tools/dry.mjs tests/breath.js --seed 112
// What is heard of his breath (src/audio/breath.js): nothing while he is rested, more the less he has left, one long breath when a hard fight is over, a short
// painful one when there is little life in him, and a gasp when he wakes beside his beacon. He has one throat, so a shout cuts his breath short.
// And of what the screen tells him: that he has no strength for a blow, that something is written there, that all of it is saved.
// LEAN=1 listens as a phone does.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
for (const f of G.foes.slice()) G.removeFoe(f);
const E = await ear({ lean: ENV.LEAN === '1' }),
  p = G.player,
  M = p.mo,
  report = {},
  // so many seconds with that much strength and life in him, in a fight as hot as that: every breath that was heard
  spell = async (sec, st, hp, hot = 0) => {
    const n = E.log.length;
    M.eff = clamp((1 - max(st, 0) / 100) * 1.1, 0, 1);
    await E.go(sec, () => {
      p.st = st;
      p.stT = 1;
      p.hp = hp * p.maxHp;
      Snd.told = { t: Snd.now(), k: hot };
      Snd.hot = hot;
    });
    return E.log.slice(n).filter(q => /^breath/.test(q.name));
  },
  names = l => [...new Set(l.map(q => q.name))].join(' ');
Story.wouldAsk = () => false; // he does not tug at the line: she would answer, and a notice waits until she is done
Input.read = () => ({ mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 });
Input.take = () => [];

// ───── rested, he keeps his breath to himself
let l = await spell(12, 100, 1);
check(!l.length, 'he is rested, and yet: ' + names(l));

// ───── half of it gone, and then all
const tired = await spell(16, 40, 1, 0.6),
  hard = await spell(12, 0, 1, 0.6);
check(tired.length >= 7 && names(tired) === 'breathTired', `half spent: ${tired.length} breaths, ${names(tired)}`);
check(hard.length >= 7 && names(hard) === 'breathHard', `spent: ${hard.length} breaths, ${names(hard)}`);
const loud = l => l.reduce((s, q) => s + q.lv, 0) / l.length,
  gap = l => (l[l.length - 1].t - l[0].t) / (l.length - 1);
check(loud(hard) > loud(tired) + 1.5, `spent he is as quiet (${loud(hard).toFixed(1)}) as half spent (${loud(tired).toFixed(1)})`);
check(gap(hard) < gap(tired) - 0.1, `spent he breathes no faster (${gap(hard).toFixed(2)} s) than half spent (${gap(tired).toFixed(2)} s)`);
for (const l of [tired, hard]) {
  // no take twice running, and never two breaths at once
  check(l.every((q, i) => !i || q.n !== l[i - 1].n), 'the same breath twice running');
  check(l.every((q, i) => !i || q.t > l[i - 1].t + 0.6), 'one breath on top of the other');
}
report.tired = `${tired.length} breaths, one in ${gap(tired).toFixed(2)} s, ${loud(tired).toFixed(1)} LUFS`;
report.hard = `${hard.length} breaths, one in ${gap(hard).toFixed(2)} s, ${loud(hard).toFixed(1)} LUFS`;

// ───── it is over: one long one, and not before it is
l = await spell(9, 100, 1, 0.7);
check(!l.length, 'the fight goes on, he has his strength back, and yet: ' + names(l));
l = await spell(20, 100, 1, 0);
check(names(l) === 'breathEase' && l.length === 1, `after it: ${l.length} breaths, ${names(l)}`);
report.ease = `one, ${l[0].lv.toFixed(1)} LUFS`;

// ───── little life left
l = await spell(30, 100, 0.12);
check(names(l) === 'breathPain' && l.length >= 2 && l.length <= 5, `hurt and rested: ${l.length} breaths, ${names(l)}`);
report.hurt = `${l.length} in half a minute, ${loud(l).toFixed(1)} LUFS`;
l = await spell(8, 0, 0.12, 0.6);
check(names(l) === 'breathPain' && l.length >= 5, `hurt and spent: ${l.length} breaths, ${names(l)}`);

// ───── a shout takes the breath out of his mouth
await spell(4, 0, 1, 0.6);
let cut = 0;
for (let i = 0; i < 6; i++) {
  const n = E.log.length;
  for (let k = 0; k < 40 && !E.log.slice(n).some(q => /^breath/.test(q.name)); k++) await spell(0.1, 0, 1, 0.6);
  await spell(0.2, 0, 1, 0.6);
  const b = E.log.slice(n).find(q => /^breath/.test(q.name));
  check(b, 'he does not breathe');
  const t = E.t;
  Snd.play('effort', { p: p.pos });
  await spell(0.3, 0, 1, 0.6);
  check(b.end <= t + 0.36, 'he shouts and goes on breathing');
  const next = E.log.find(q => q.t > t && /^breath/.test(q.name));
  check(!next || next.t > t + 0.39, 'he breathes in the middle of a shout');
  cut++;
}
report.cut = cut;

// ───── he means to strike and has nothing left: that is heard, and it takes his breath too, but not at every press
{
  const press = async (a, st, stT, sec) => {
      const n = E.log.length;
      p.st = st;
      p.stT = stT;
      p.press(a);
      await E.go(sec);
      return E.log.slice(n).filter(q => q.name === 'strain').length;
    },
    calm = async () => {
      p.st = 100;
      await E.go(2.4);
    };
  for (const a of ['atk', 'heavy', 'roll', 'cast', 'shove']) {
    await calm();
    check((await press(a, -10, 0.5, 0.2)) === 1, `he has no strength for ${a}, and it is not heard`);
    check(p.state === 'move', `he has no strength for ${a}, and does it all the same`);
    check((await press(a, -10, 0.5, 0.5)) === 0, 'every press is heard');
  }
  await calm();
  check((await press('atk', 60, 0, 0.2)) === 0 && p.state !== 'move', 'he has strength enough, and struggles');
  await calm();
  // a moment later he has it: then he strikes, and it was no failure
  check((await press('atk', -3, 0.1, 0.35)) === 0 && p.state !== 'move', 'he only had to wait a moment, and it sounds as if he had failed');
  await calm();
  p.hp = p.maxHp * 0.5;
  check((await press('heal', -10, 0.5, 0.2)) === 0 && p.state === 'drink', 'he can drink without any strength');
  await E.go(3);
}

// ───── what comes up on the screen while he plays: one small sound for each, when it is seen and not before
{
  const heard = (n, k) => E.log.slice(n).filter(q => q.name === k).length;
  UI.clearWords();
  await E.go(6, () => UI.notices.length = 0);
  let n = E.log.length;
  UI.note({ title: 'One', secs: 1 });
  UI.note({ title: 'Two', secs: 1 });
  UI.note({ title: 'Two', text: 'the same once more', secs: 1 });
  await E.go(0.5);
  check(heard(n, 'note') === 1, `one notice, and ${heard(n, 'note')} sounds`);
  await E.go(2);
  check(heard(n, 'note') === 2, `two notices, and ${heard(n, 'note')} sounds`);
  n = E.log.length;
  UI.keptNow(true);
  await E.go(0.3);
  check(heard(n, 'save') === 1 && !heard(n, 'deny'), 'it is saved, and that is not heard');
  UI.keptNow(false);
  await E.go(0.3);
  check(heard(n, 'save') === 1 && heard(n, 'deny') === 1, 'it could not be saved, and sounds as if it had been');
}

// ───── the dead do not breathe, however hard they had been fighting; and the first one after that
p.dead = true;
l = await spell(8, 0, 0, 0.6);
check(!l.length, 'he is dead, and yet: ' + names(l));
p.dead = false;
const n = E.log.length;
Bus.emit('respawn');
await spell(3, 100, 1);
l = E.log.slice(n).filter(q => /^breath/.test(q.name));
check(names(l) === 'breathBack' && l.length === 1, `he wakes: ${l.length} breaths, ${names(l)}`);
report.back = l[0].lv.toFixed(1) + ' LUFS';
check(!E.lost.size, 'nothing is called ' + [...E.lost].join(', '));
console.log(JSON.stringify(report, null, 1));
