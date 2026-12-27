window.STRICT = true;
await boot(); Work.ms = 100; UI.start(true, 0, 112); step(510); G.pause = async () => {};
const p = G.player, I = { mag: 0, yaw: 0, run: false, heavyHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 };
Input.read = () => ({ ...I }); Input.take = () => [];
const say = (...a) => console.log(...a);
G.clearFoes();
const H = [p.pos.slice(), p.yaw];
const spawn = async (id, x, z, yaw, o = {}) => { let f = null; G.spawnFoe(id, { x, z, yaw, seed: 5, trait: false, guest: true, ...o }).then(q => (f = q)); for (let i = 0; i < 3000 && !f; i++) { G.serve && G.serve(); await new Promise(r => setTimeout(r, 4)); } if (f.dormant && f.wake) f.wake(); return f; };
// a tap
const flash = []; const fp = G.flarePulse; G.flarePulse = function (a, r) { flash.push([p.ct, r]); return fp.call(this, a, r); };
I.flareHeld = true; p.press('flare'); step(1); step(4); I.flareHeld = false; step(20); say('tap: flash at', flash.map(q => q[0].toFixed(3) + ' r ' + q[1].toFixed(1)), 'covered', Dark.on); step(60);
flash.length = 0; I.flareHeld = true; p.press('flare'); let n = 0; while (!Dark.on && n < 60) { step(1); n++; } say('held: covered after', n, 'frames, flashes', flash.length, 'state', p.state); step(60); I.flareHeld = false;
say('lampK', p.lampK.toFixed(3), 'vis', Dark.vis.toFixed(2), 'k', Dark.k.toFixed(2), 'by', Dark.by.toFixed(2));
I.mag = 1; I.yaw = p.yaw; step(60); say('creeps', p.sp.toFixed(2), 'vis', Dark.vis.toFixed(2)); I.run = true; step(40); say('runs', p.sp.toFixed(2), 'vis', Dark.vis.toFixed(2)); I.run = false; I.mag = 0; step(60);
// pressed again
flash.length = 0; p.press('flare'); step(20); say('again: covered', Dark.on, 'flash', flash.map(q => q[1].toFixed(1))); step(60);
return 'ok';
