// node tools/dry.mjs tests/takes.js --seed 112
// What a phone holds of its sounds (Snd.ahead, Snd.tidy): one take of each, the next to be heard, and another as soon as that one has been. None comes
// twice until all have, none comes late, and what warns of a blow is always there.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
await boot();
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
for (const f of G.foes.slice()) G.removeFoe(f);
const E = await ear({ lean: true }),
  open = name => Snd.vary[name].filter(n => Snd.buf[n]),
  report = {},
  size = () => Object.values(Snd.buf).reduce((a, s) => a + s.b.duration, 0);
await E.go(4);
report.names = Snd.few.size;
report.seconds = Math.round(size());
check(Snd.few.size > 100, 'nothing is folded');
for (const name of Snd.few) {
  check(!WARN.test(name) && !CRY.test(name), name + ' warns of something, and is folded');
  if (!Snd.last[name]) check(open(name).length === (Snd.vary[name].some(n => Snd.folded[n]) ? 1 : 0), name + ' has ' + open(name).length + ' takes open');
}
for (const name of ['swing', 'swingBig']) check(Snd.vary[name].filter(n => !Snd.skips(n)).every(n => Snd.buf[n]), 'a take of ' + name + ' is folded');
// heard again and again: all of its takes in turn, each at once
let late = 0,
  n = 0;
for (const name of ['hitFlesh', 'stepWood', 'cutFlesh', 'parry']) {
  const all = Snd.vary[name].filter(n => !Snd.skips(n));
  for (let r = 0; r < 3; r++) {
    const had = new Set();
    for (let i = 0; i < all.length; i++) {
      Snd.top = -60;
      const s = Snd.play(name, { p: G.player.pos, raw: true, keep: true });
      n++;
      if (!s) late++;
      else had.add(s.rec.n);
      await E.go(0.5);
    }
    check(had.size === all.length, `${name}: ${had.size} of ${all.length} takes in a round`);
  }
  // …and then left alone
  await E.go(75);
  check(open(name).length <= 1 + Snd.vary[name].filter(n => !Snd.folded[n]).length && open(name).length > 0, `${name} has ${open(name).length} takes open after a minute of rest`);
  check(Snd.play(name, { p: G.player.pos, raw: true, keep: true }), name + ' came late after a rest');
}
check(!late, late + ' came late');
report.heard = n;
console.log(JSON.stringify(report));
