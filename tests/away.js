// node tools/dry.mjs tests/away.js --seed 112
// The page is put away and comes back. What sounds is faded and stopped, then started again, and if a phone comes back with a clock that stands still, the
// sound is set going once more.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
await boot();
let T = 0;
const did = [],
  is = document.hidden,
  now = performance.now,
  c = {
    state: 'running',
    currentTime: 5,
    suspend: () => (did.push('stop'), (c.state = 'suspended'), Promise.resolve()),
    resume: () => (did.push('go'), (c.state = 'running'), Promise.resolve()),
  },
  gain = { cancelScheduledValues() {}, setValueAtTime: v => did.push('at ' + v), setTargetAtTime: v => did.push('to ' + v) },
  has = { ctx: Snd.ctx, out: Snd.out, un: Snd.un, muted: Snd.muted, offline: Snd.offline, lean: Snd.lean, silent: Snd.silent },
  said = () => did.splice(0).join(', ');
Object.assign(Snd, { ctx: c, out: { gain }, un: true, muted: false, offline: false, silent: null });
performance.now = () => T;
const later = async () => {
  T += 100;
  await null;
  await null;
};
for (const lean of [false, true]) {
  Snd.lean = lean;
  document.hidden = true;
  Snd.away(true);
  await wait(150);
  let s = said();
  check(s === 'to 0, stop', `put away (${lean ? 'phone' : 'desktop'}): ${s}`);
  document.hidden = false;
  Snd.away(false);
  s = said();
  check(s === 'at 0, to 1, go', `back again (${lean ? 'phone' : 'desktop'}): ${s}`);
}
// gone and back before the fade is over: it has to go on
Snd.lean = false;
document.hidden = true;
Snd.away(true);
document.hidden = false;
Snd.away(false);
await wait(150);
let s = said();
check(!/stop/.test(s) && c.state === 'running', 'a short glance elsewhere stopped the sound: ' + s);
// the clock runs
for (let i = 0; i < 14; i++) {
  c.currentTime += 0.1;
  Snd.wakes();
  await later();
}
s = said();
check(!s, 'all is well, and yet: ' + s);
// it stands still
for (let i = 0; i < 14; i++) {
  Snd.wakes();
  await later();
}
s = said();
check(s === 'stop, go', 'the clock stands still, and what is done about it: ' + (s || 'nothing'));
// with the sound off nobody minds
Snd.muted = true;
c.state = 'suspended';
for (let i = 0; i < 12; i++) {
  Snd.wakes();
  Snd.away(false);
  await later();
}
s = said();
check(!s, 'the sound is off, and yet: ' + s);
performance.now = now;
document.hidden = is;
Object.assign(Snd, has);
return { away: 'ok' };
