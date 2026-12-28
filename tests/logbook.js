// node tools/dry.mjs tests/logbook.js --seed 112
// Explore all three regions. Take real offers, click the actual read/fold
// and dialogue choices, and cross both a death and a full save boundary.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
const reload = async () => {
  await Save.now('test');
  await G.restart();
  check(Save.resume(0), 'slot');
  await G.resume();
  await App.follow;
  step(16);
};
const visit = async n => {
  await World.settle([n.x, n.y, n.z], false);
  G.put({ p: [n.x, n.y, n.z], yaw: n.yaw });
  step(14);
  check(n.been && Life.on.has(n.id), 'missing ' + n.tpl);
};
const checkSpot = p => {
  const [x, , z] = p;
  check(World.walk(x, z) < -G.player.r, 'pickup off floor');
  const [u, v] = World.collide(x, z, G.player.r, G.zMin, G.zMax);
  check(hypot(x - u, z - v) < 0.05, 'pickup inside a solid');
};
const close = async () => {
  Layer.top.back();
  await wait(1);
};
const take = async (leaf, read) => {
  const realm = World.realm;
  while (realm.front()) realm.decide(...realm.front());
  for (const n of realm.nodes) for (const d of n.doors) if (d.to < 0) realm.decide(n, d);
  const site = Logbook.site(realm);
  check(site, 'no page');
  check(Logbook.site(Realm.open(realm.id, 0, JSON.parse(JSON.stringify(realm.save())))).id === site.id, 'unstable room');
  await visit(site);
  // A tile can be put up again without restarting a descent.
  Life.again();
  const offers = G.offers.filter(o => o.text === 'Take the folded page');
  check(offers.length === 1, 'number of pages ' + offers.length);
  const o = offers[0], mark = Logbook.mark(realm, site);
  check(mark?.kind === 'page' && mark.x === o.p[0] && mark.z === o.p[2], 'page mark');
  const plan = Guide.plan(World.chart()), page = plan.places.find(q => q.kind === 'page' && q.room === site.id);
  check(page && Number.isFinite(page.m), 'page missing or unreachable on chart');
  checkSpot(o.p);
  G.put({ p: o.p, yaw: site.yaw });
  G.combat = false;
  G.stepOffers();
  check(G.useO === o, 'page masked by ' + G.useA);
  G.use();
  check(!G.offers.includes(o) && !Logbook.mark(realm, site), 'stale page');
  check(!World.chart().marks.some(q => q.kind === 'page'), 'stale chart mark');
  check(App.paused, 'reading under attack');
  Layer.top.el.querySelectorAll('.acts button')[read ? 0 : 1].click();
  await wait(1);
  if (read) {
    check(Layer.top.el.classList.contains('reading'), 'page never opened');
    await close();
  }
  check(!App.paused && !Story.busy && !Layer.top, 'could not put page away');
  check(Story.held().includes(leaf.key) && !!Story.H['page.' + leaf.key] === read, 'fold lost');
  Life.again();
  check(!G.offers.some(o => o.text === 'Take the folded page'), 'page came back');
  return site.tpl;
};
const salvage = async () => {
  const realm = World.realm, site = Logbook.site(realm);
  for (const n of realm.nodes) {
    if (n === site || !Logbook.side(n) || new Site(realm, n).c.items.length) continue;
    await visit(n);
    const mark = Logbook.mark(realm, n);
    check(mark?.kind === 'item', 'empty side chamber');
    const lies = Finds.all.find(o => o.p[0] === mark.x && o.p[2] === mark.z);
    check(lies, 'nothing lies there');
    checkSpot(lies.p);
    const funds = Growth.nacre, P = G.player, jar = lies.id === 'flask';
    G.combat = false;
    G.put({ p: lies.p, yaw: site.yaw });
    // a full flask leaves it where it is; else it comes to his hand by itself
    P.flask = P.maxFlask;
    if (jar) { step(60); check(Finds.all.includes(lies) && !n.flags.salvaged, 'taken without need'); P.flask = 1; }
    step(60);
    lies.take();
    check(!Finds.all.includes(lies) && (jar ? P.flask === 2 : Growth.nacre === funds + 35) && !Logbook.mark(realm, n), 'double salvage');
    return n.id;
  }
};
const wick = async () => {
  const leaf = Logbook.leaves.find(l => l.region === World.realm.id),
    n = World.nodes.find(n => n.tpl === leaf.refuge);
  await visit(n);
  const p = n.npcs.find(q => q.id === 'wick').p;
  G.put({ p });
  G.combat = false;
  G.stepOffers();
  check(G.useA === 'Knock', 'Wick missing ' + G.useA);
  G.use();
  check(G.cut, 'unprotected conversation');
  let offered = 0;
  for (let i = 0; i < 100 && Layer.top; ++i) {
    await wait(1);
    const layer = Layer.top;
    if (!layer) break;
    const buttons = [...layer.el.querySelectorAll('.answers button')];
    if (!buttons.length) layer.keep();
    else {
      const give = buttons.find(b => b.textContent.includes('Give him the ')),
        leave = buttons.find(b => b.textContent === 'Get up');
      if (give) {
        check(give.textContent.includes(Logbook.leaves[offered].short), 'wrong page on table');
        offered++;
      }
      (give || leave || buttons[0]).click();
    }
  }
  await wait(1);
  check(offered === 3 && !Layer.top && !Story.busy && !G.cut, 'could not finish talking');
};
// A cul-de-sac is not required. If every side road looped back,
// completion remains possible without moving a room or rerolling.
for (const leaf of Logbook.leaves) {
  const door = { to: -1 }, refuge = { slot: 2, tpl: leaf.refuge, doors: [door] },
    realm = { id: leaf.region, nodes: [refuge, { kind: 'loop', r: 0, slot: -1, doors: [] }] };
  check(!Logbook.site(realm), 'gave away a page before exploration');
  door.to = 1;
  check(Logbook.site(realm) === refuge, 'no fallback after loop');
}
window.STRICT = true;
await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
G.kindle(G.beacons.find(b => b.id === 'shoal.first'));
const first = G.beacons.find(b => b.id === 'shoal.first'),
  inMenu = () => [...Layer.top.el.querySelectorAll('.hang button')].find(b => b.textContent.includes('Wick’s lost pages'));
UI.beacon(first);
check(!inMenu(), 'the pages of somebody nobody has met');
await close();
step(50);
Story.set('wick.met');
UI.beacon(first);
const logButton = inMenu();
Story.set('wick.met', 0);
check(logButton, 'missing log');
logButton.click();
check(Layer.top.el.querySelectorAll('.lights button').length === 3, 'wrong number of leaves');
await close();
await close();
step(50);
check(await G.followCurrent(), 'current');
const pages = [];
let caches = 0;
for (const [i, leaf] of Logbook.leaves.entries()) {
  if (i) check(await G.travel(leaf.region, { land: true, seed: 112 }), 'travel');
  await App.follow;
  step(16);
  pages.push(await take(leaf, i === 1));
  const cache = await salvage();
  if (cache != null) caches++;
  if (i === 0) {
    await G.respawn();
    step(20);
    check(Story.held().includes(leaf.key), 'death lost a page');
    await reload();
    check(Story.held().includes(leaf.key), 'save lost a page');
    if (cache != null) check(World.nodes[cache].flags.salvaged && !Logbook.mark(World.realm, World.nodes[cache]), 'salvage returned');
  }
}
UI.wickLog();
Layer.top.el.querySelector('.lights button').click();
Layer.top.el.querySelector('.acts button').click();
await wait(1);
check(Layer.top.el.classList.contains('reading'), 'could not unfold page at beacon');
await close();
await close();
check(Story.held().length === 3 && Story.book().found.filter(l => l.kind === 'page').length === 2, 'read state');
const funds = Growth.nacre;
await wick();
check(!Story.held().length && Logbook.count() === 3 && Growth.nacre === funds + 240, 'incomplete return');
check(Story.H['wick.pg.yy'] && Story.H['wick.pg.yn'] && Story.H['wick.pg.3'], 'Wick did not notice the folds');
check(!Logbook.handOver('kelp') && Growth.own.filter(s => s === 'dividers').length === 1, 'repeated reward');
const reach = G.player.cast.reach;
check(Growth.tie('dividers', 0) && G.player.cast.reach >= reach * 1.19, 'cast');
G.player.hp = G.player.maxHp - 5;
Growth.fire('parry');
check(G.player.hp === G.player.maxHp, 'parry');
await reload();
check(Growth.worn[0] === 'dividers' && Logbook.count() === 3, 'lost reward');
await G.restart();
UI.start(true, 1, 0);
step(510);
check(!Logbook.count() && !Story.held().length && !Growth.own.includes('dividers'), 'leaked into new descent');
check(caches, 'did not exercise a salvage room');
Story.relic(518);
const rare = Growth.own.pop();
check(rare && !Sinkers.get(rare).found, 'rolled an exclusive sinker');
Story.relic(518);
check(Growth.own[0] === rare, 'relic rerolled');
return { pages, caches, log: 'ok' };
