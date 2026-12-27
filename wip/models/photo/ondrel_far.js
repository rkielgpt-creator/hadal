// near and far version one after the other
alone();
const f = await stand('abbess', { x: HERE[0], z: HERE[2] + 5, yaw: PI });
f.dormant = false; f.set('hunt'); f.think = () => {}; f.cool = f.say = 1e9; f.maxHp = f.hp = 1e6;
f.gown.fresh(); f.beads.fresh(); f.veil.reset();
step(150);
const g = f.rig, y = () => f.yaw / D2R, on = (b, p) => g.attach(b, p), set = l => { for (const a of f.acts) a.lod = l; };
for (const [d, p, w] of [[7, 3.6, 'above'], [7, 1.4, 'below'], [14, 2.9, 'whole']]) for (const [l, n] of [[1e6, 'near version'], [0.001, 'far version']]) { set(l); view(on(3, [0, p, 0.1]), y() + 22, 2, d, 0.6); await snap(`${w}, ${n}`); }
