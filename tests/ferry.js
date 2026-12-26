// node tools/dry.mjs tests/ferry.js --seed 112
// Test trading, and the whistle even when a particular branch never grew.
const check = (ok, why) => { if (!ok) throw Error(G.region + ' ' + why); };
const reach = async p => {
  await World.settle(p, false);
  G.put({ p });
  step(17);
  G.stepOffers();
};
const bell = () => World.nodes.find(n => Ferry.landings[n.tpl]);
const talk = async trade => {
  const n = bell();
  await reach(n.world(...Ferry.landings[n.tpl]));
  const q = Ferry.mark(n);
  check(q && World.chart().marks.some(m => m.kind === 'npc' && m.name === q.name), 'unmarked bell');
  await reach([q.x, World.height(q.x, q.z), q.z]);
  check(G.useA === 'Ring Corrow’s bell', 'bell unreachable ' + G.useA);
  G.use();
  let traded = false;
  for (let i = 0; i < 100 && Layer.top; ++i) {
    await wait(1);
    const layer = Layer.top;
    if (!layer) break;
    if (layer.el.classList.contains('basket')) {
      check(!layer.el.querySelector('[data-sell="ticket"]'), 'ticket for sale');
      const offer = layer.el.querySelector('.ware');
      check(offer, 'empty basket');
      const id = offer.dataset.buy, funds = Growth.nacre;
      offer.click();
      Layer.top.el.querySelector('.go').click();
      check(Growth.own.includes(id) && Growth.nacre < funds, 'purchase');
      const cost = funds - Growth.nacre;
      layer.el.querySelector('[data-sell="' + id + '"]').click();
      Layer.top.el.querySelector('.go').click();
      check(!Growth.own.includes(id) && Growth.nacre === funds - cost + 60, 'sale');
      traded = true;
      layer.back();
      continue;
    }
    const buttons = [...layer.el.querySelectorAll('.answers button')];
    if (!buttons.length) layer.keep();
    else {
      const action = buttons.find(b => b.textContent === (trade ? 'See what he has' : 'Put the whistle in the basket'));
      const leave = buttons.find(b => b.textContent === 'Send it up empty');
      (action || leave || buttons[0]).click();
    }
  }
  await wait(1);
  check(!Layer.top && !G.cut && !Story.busy && traded === trade, 'unfinished conversation');
};
window.STRICT = true;
await boot();
Work.ms = 100;
G.pause = async () => {};
UI.start(true, 0, 112);
step(510);
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
check(await G.followCurrent(), 'current');
await App.follow;
step(18);
Growth.earn(500);
await talk(true);
check(Story.F['corrow.errand'], 'missing errand');
check(await G.travel('parish', { land: true, seed: 112 }), 'crossing');
await App.follow;
step(18);
const r = World.realm;
while (!r.nodes.some(n => n.tpl === 'parish.refuge')) r.decide(...r.front());
const refuge = r.nodes.find(n => n.tpl === 'parish.refuge');
await reach([refuge.x, refuge.y, refuge.z]);
await reach(refuge.signs.find(s => s.text === 'parish.pegs').p);
check(G.useA === 'Examine the low peg', 'pegs ' + G.useA);
G.use();
check(Layer.top.el.classList.contains('reading'), 'pegs unreadable');
Layer.top.back();
await wait(1);
check(Story.F.tinwhistle, 'missing whistle');
await talk(false);
check(Ferry.quiet() && Story.F['corrow.told'] && !Story.F.tinwhistle, 'handoff');
await Save.now('ferry');
await G.restart();
check(Save.resume(0), 'no slot');
await G.resume();
await App.follow;
step(20);
check(Ferry.quiet() && !Story.F.tinwhistle, 'lost errand');
check(await G.travel('kelp', { land: true, seed: 112 }), 'crossing');
await App.follow;
step(18);
await talk(true);
check(Story.F['corrow.after'] && Growth.own.includes('ticket'), 'missing ticket');
Bus.emit('wasread', { id: 'parish.whistle' });
check(!Story.F.tinwhistle, 'whistle came back');
return { ferry: 'ok' };
