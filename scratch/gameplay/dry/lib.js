window.STRICT = true;
await boot(); Work.ms = 100; UI.start(true, 0, 112); step(510); G.pause = async () => {};
const p = G.player, I = { mag: 0, yaw: 0, run: false, heavyHeld: false, castHeld: false, flareHeld: false, cx: 0, cy: 0, cxr: 0 };
Input.read = () => ({ ...I }); Input.take = () => [];
const say = (...a) => console.log(...a);
G.clearFoes();
const H = [p.pos.slice(), p.yaw];
const spawn = async (id, x, z, yaw, o = {}) => { let f = null; G.spawnFoe(id, { x, z, yaw, seed: 5, trait: false, guest: true, ...o }).then(q => (f = q)); for (let i = 0; i < 3000 && !f; i++) { G.serve && G.serve(); await new Promise(r => setTimeout(r, 4)); } if (f.dormant && f.wake) f.wake(); return f; };

const go = async (region, room, seed = 112) => { if (G.region !== region) { await G.travel(region, { land: true, seed }); await App.follow; } step(16); await World.jump(room, seed); await App.follow; step(60); G.clearFoes(); };
const put = (x, z, yaw) => { p.reset([x, World.height(x, z), z], yaw); p.st = 100; p.hp = p.maxHp; p.lock = null; G.cam.yaw = yaw; };
const clear = () => { G.clearFoes(); Dark.on = false; I.mag = 0; I.run = false; I.flareHeld = false; p.dead = false; step(40); };
const cover = () => { Dark.cover(p); step(50); };
