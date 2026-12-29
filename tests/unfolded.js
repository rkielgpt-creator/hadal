// node tools/dry.mjs tests/unfolded.js --seed 112
// What a phone keeps folded until it is wanted (Snd.folded) has to be there once it was asked for, also in the middle of play, where it is unfolded in the
// pauses between pictures (sys/work.js) and not behind a loading page.
const check = (ok, why) => {
  if (!ok) throw Error(why);
};
await boot();
UI.start(true, 0, 112);
step(300);
await ear({ lean: true });
Snd.offline = false; // as in play: the queue of heavy work does it
Work.ms = 6;
const packs = Object.keys(Snd.ix.packs).filter(p => /^(more_)?(core|moments|amb_|foe_(hollow|hound|widow|drum))/.test(p));
for (const p of packs) {
  Snd.need(p);
  Work.run(1e9);
  await new Promise(ok => setTimeout(ok, 0));
}
const pump = async () => {
  for (let i = 0; i < 40 && (Work.q.length || Work.waiting); i++) Work.run(1e9), await new Promise(ok => setTimeout(ok, 0));
};
await pump();
let n = 0;
const lost = [];
for (const k of Object.keys(Snd.folded)) {
  if (Snd.buf[k]) continue;
  n++;
  Snd.folded[k]();
  await pump();
  if (!Snd.buf[k]) lost.push(k);
}
check(n > 100, `only ${n} sounds were folded: this proves nothing`);
check(!lost.length, `${lost.length} of ${n} sounds are not there after they were unfolded in play: ${lost.slice(0, 8).join(' ')}`);
return { unfolded: n };
