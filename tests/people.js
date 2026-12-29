// node tools/dry.mjs tests/people.js --seed 112
// He does not speak: what he answers in a conversation is heard as what he does (src/audio/people.js), and what he reads as what it is written on. Every button
// of every conversation is pressed here once.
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
  // what is heard of something in the two seconds after it, leaving out what the place itself does
  after = async f => {
    const n = E.log.length;
    const r = f();
    await E.go(1.4);
    return { r, l: E.log.slice(n).filter(q => /^(knock|bell|tap|heel|sleeve|basket|read|page|armor|lineTug|ui|hover|.*Does)/.test(q.name)) };
  },
  names = l => l.map(q => q.name).join(' ');
Input.read = () => ({ mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 });
Input.take = () => [];
await E.go(1);

// ───── every answer there is
const said = {};
for (const who in Story.tree)
  for (const n of Story.tree[who])
    for (const a of n.ask || []) {
      let t = a.t;
      if (typeof t === 'function')
        try {
          t = t();
        } catch (e) {
          t = 'Give him the washed page';
        }
      if (said[t] !== undefined) continue;
      const { r, l } = await after(() => Snd.answers(t));
      check(!r === !l.length, `"${t}" says ${r}, and what is heard is: ${names(l)}`);
      said[t] = names(l);
    }
for (const [t, want] of [
  ['Knock', 'knockOnce'],
  ['Ring once for yes', 'bell'],
  ['Ring twice for no', 'bell bell'],
  ['Stay silent', ''],
])
  check(said[t] === want, `"${t}" sounds like: ${said[t]}`);
for (const t in said) if (/^(Yes|No),/.test(t)) check(said[t] === (t[0] === 'Y' ? 'knockOnce' : 'knockTwice'), `"${t}" sounds like: ${said[t]}`);
const mute = Object.keys(said).filter(t => !said[t]);
check(mute.length < Object.keys(said).length * 0.45, 'most answers make no sound: ' + mute.join(' | '));
// two strokes of the bell are two
const two = (await after(() => Snd.answers('Ring twice for no'))).l;
check(two.length === 2 && Math.abs(two[1].t - two[0].t - 0.62) < 0.08, 'the second stroke comes ' + (two[1] && (two[1].t - two[0].t).toFixed(2)) + ' s after the first');

// ───── what is written down
const kinds = { post: 'readWood', stone: 'readStone', slate: 'readSlate', brass: 'readBrass', paper: 'page', hymn: 'page', tag: 'page', thing: 'readThing' };
for (const k in kinds) {
  const { l } = await after(() => Snd.reads(k));
  check(names(l) === kinds[k], `something on ${k} sounds like: ${names(l) || 'nothing'}`);
}

// ───── those he talks to: often heard, never twice at once, and nobody who is only a voice on the rope
for (const who of ['wick', 'corrow']) {
  const n = E.log.length;
  for (let i = 0; i < 30; i++) {
    Snd.does(who);
    await E.go(1);
  }
  const l = E.log.slice(n).filter(q => q.name === who + 'Does');
  check(l.length >= 5 && l.length <= 13, `${who} is heard ${l.length} times in half a minute`);
  check(l.every((q, i) => !i || q.t - l[i - 1].t > 2.3), who + ' does two things at once');
  check(new Set(l.map(q => q.n)).size >= Math.min(l.length, 6) - 1, who + ' does the same thing over and over');
}
check(!(await after(() => Snd.does('isaude'))).l.length, 'she is up at the winch, and is heard down here');
check(!E.lost.size, 'nothing is called ' + [...E.lost].join(', '));
console.log(JSON.stringify(said, null, 1));
