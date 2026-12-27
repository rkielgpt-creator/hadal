// KEEP=1 SIZE=640x640 COLS=6 timeout 280 node tools/stage.mjs out.jpg /tmp/w/brief4/body.js
alone();
const f = await stand('abbess', { x: HERE[0], z: HERE[2] + 5, yaw: PI });
f.dormant = false; f.set('hunt'); f.think = () => {}; f.cool = f.say = 1e9; f.maxHp = f.hp = 1e6;
f.gown.fresh(); f.beads.fresh(); f.veil.reset();
step(150);
const g = f.rig, y = () => f.yaw / D2R, on = (b, p) => g.attach(b, p);
view(on(3, [0, 3.0, 0]), y() + 22, 2, 7, 0.6); await snap('body');
view(on(3, [0, 3.35, 0.6]), y() + 28, 4, 2.4, 0.6); await snap('praying hands');
view(on(3, [0, 3.0, 0]), y() + 75, 4, 4.2, 0.6); await snap('from the side');
view(on(9, [2.1, 1.75, 0.1]), y() + 40, 6, 2.2, 0.6); await snap('great left hand');
view(on(13, [-2.0, 1.95, 0.1]), y() - 30, 6, 2.2, 0.6); await snap('staff hand');
view(on(3, [0, 3.2, -0.1]), y() + 195, 6, 4.6, 0.6); await snap('back');
view(on(1, [0, 2.0, 0.4]), y() + 12, 4, 4.4, 0.6); await snap('stole on the gown');
view(on(1, [-0.3, 2.2, 0.2]), y() - 55, 4, 3.0, 0.6); await snap('right hip');
f.attack('sweep'); let k = 0; while (f.ct < 0.88 && k++ < 600) step(1); view(on(3, [0, 2.9, 0]), y() + 30, 3, 9, 0.62); await snap('sweep, drawn back');
f.set('hunt'); step(120); f.attack('slam'); k = 0; while (f.ct < 1.2 && k++ < 600) step(1); view(on(3, [0, 2.9, 0]), y() + 40, 3, 9, 0.62); await snap('slam');
f.set('hunt'); f.cool = 1e9; step(150); f.breakOpen(); step(110); view(on(3, [0, 2.9, 0.3]), y() + 30, 6, 6, 0.62); await snap('broken, limp');
view(on(3, [0, 2.9, 0.3]), y() - 40, 6, 6, 0.62); await snap('broken, from her right');
