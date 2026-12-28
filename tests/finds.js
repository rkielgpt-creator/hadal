// node tools/dry.mjs tests/finds.js --seed 112
// What lies on the ground: every kind comes to his hand from two metres and does what it is for; a full flask, a fight and a wall keep it where it is;
// what falls out of a body or a chest comes to rest on the floor; nothing is left behind of what was taken.
const check = (ok, why) => { if (!ok) throw Error(why); };
await boot(); UI.start(true); step(300);
await World.jump('test.levels'); step(60);
const p = G.player, away = () => { for (const f of G.foes.slice()) G.clearFoe(f); G.foes.length = 0; };
away();
const spawn = G.spawnFoe; G.spawnFoe = async () => null;
const at = (d, w = 0) => { const f = dirY(p.yaw), x = p.pos[0] + f[0] * d + f[2] * w, z = p.pos[2] + f[2] * d - f[0] * w; return [x, World.height(x, z), z]; };
const lamps = G.lamps.length, offers = G.offers.length, out = [];
const n = World.node, lay = (id, o = {}) => (delete n.flags.tf, Finds.lay(n, { id, p: at(6), ...o }, 'tf', out));
const walk = T => { G.put({ p: vlerp(p.pos, T.p, 0.72), yaw: yawOf(p.pos, T.p) }); away(); step(80); };
// nacre
let T = lay('nacre', { amount: 40 }), was = Growth.nacre;
step(60); check(Finds.all.includes(T) && T.u < 0, 'it came from six metres');
walk(T); check(!Finds.all.includes(T) && Growth.nacre === was + 40 && n.flags.tf, 'nacre did not come');
// a drink, needed and not needed
p.flask = p.maxFlask; T = lay('flask'); walk(T); step(60);
check(Finds.all.includes(T) && !n.flags.tf, 'a full flask took it');
p.flask = 1; step(50); check(p.flask === 2 && n.flags.tf, 'the drink did not come');
// gear waits for the end of a fight
T = lay('collar'); const real = G.steer; G.steer = function (I, q) { real.call(this, I, q); this.combat = true; };
walk(T); check(Finds.all.includes(T), 'gear came in a fight');
G.steer = real; step(60); check(n.flags.tf, 'gear did not come after the fight');
// a page waits for the button, and rises
T = lay('page.kelp'); walk(T); check(Finds.all.includes(T) && T.lift > 0.5, 'the page did not rise'); check(G.offers.includes(T.o), 'no prompt'); T.take(); step(4); while (Layer.top) Layer.top.back(), await wait(1); step(30);
check(!Finds.all.includes(T) && !G.offers.includes(T.o), 'the page is still there');
// out of a chest
was = Growth.nacre; T = Finds.drop('nacre', vadd(at(5), [0, 0.6, 0]), { amount: 25 }); let top = 0;
for (let i = 0; i < 90; i++) step(1), top = max(top, T.p[1]);
check(!T.v && abs(T.p[1] - World.height(T.p[0], T.p[2])) < 0.05 && top > p.pos[1] + 0.9, 'it did not fall and lie');
walk(T); check(Growth.nacre === was + 25, 'what fell did not come');
// pearls find him wherever he is, and none is left over
Finds.pearls(at(7), 120); step(240); check(!Finds.motes.length, 'pearls left over');
// a wall between
const wall = World.collide; T = lay('nacre', { p: at(1.6) }); World.collide = (x, z, r, a, b) => (r < 0.1 ? [x + 1, z] : wall.call(World, x, z, r, a, b)); step(60);
check(Finds.all.includes(T), 'through a wall'); World.collide = wall; step(60); check(!Finds.all.includes(T), 'and it stayed');
for (const f of out) f();
check(G.lamps.length <= lamps && G.offers.length <= offers, 'lamps or prompts left over');
G.spawnFoe = spawn;
return 'finds: ok';
