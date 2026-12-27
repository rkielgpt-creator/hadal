// KEEP=1 SIZE=640x640 COLS=5 timeout 280 node tools/stage.mjs out.jpg /tmp/w/brief4/head.js
alone();
const f = await stand('abbess', { x: HERE[0], z: HERE[2] + 5, yaw: PI });
f.dormant = false; f.set('hunt'); f.think = () => {}; f.cool = f.say = 1e9; f.maxHp = f.hp = 1e6;
f.gown.fresh(); f.beads.fresh(); f.veil.reset();
step(150);
const g = f.rig, y = () => f.yaw / D2R, on = (b, p) => g.attach(b, p);
view(on(5, [0, 4.35, 0]), y() + 14, 0, 4.6, 0.6); await snap('bust');
view(on(5, [0, 4.42, 0.1]), y() + 20, 2, 1.7, 0.6); await snap('mask');
view(on(5, [0, 4.42, 0.1]), y() + 75, 0, 1.9, 0.6); await snap('mask from the side');
view(on(3, [0, 3.75, 0.1]), y() + 35, 14, 2.4, 0.6); await snap('ruff and shells');
view(on(5, [0, 4.6, -0.2]), y() + 200, 4, 4.0, 0.6); await snap('ring and coif from behind');
f.phase2 = 1; step(240);
view(on(5, [0, 4.35, 0]), y() + 14, 0, 4.6, 0.6); await snap('second half: bust');
view(on(5, [0, 4.42, 0.1]), y() + 4, 0, 1.8, 0.6); await snap('second half: the face');
view(on(5, [0, 4.42, 0.1]), y() + 40, 6, 1.8, 0.6); await snap('second half: from her left');
view(on(5, [0, 4.42, 0.1]), y() + 75, 0, 2.0, 0.6); await snap('second half: from the side');
view(on(5, [0, 4.2, 0]), y() + 10, -8, 7, 0.6); await snap('second half: as the player sees her');
