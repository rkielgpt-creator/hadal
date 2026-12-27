// the hero as the player sees him: the game's own camera, scripted hands. ONLY by name
const E = process.env;
const base = { game: 1, size: [+(E.W || 320), +(E.HT || 200)], cols: +(E.COLS || 8), n: +(E.N || 32), every: +(E.EVERY || 6), from: 0, at: [1.1, 14.5, 0], cam: [0, 5, 2, 1], light: !!+(E.LIGHT || 1) };
const foe = (id, z) => eval(`async p=>{ G.spawnFoe('${id}',{x:1.1,z:14.5+${z},yaw:Math.PI,guest:true,trait:false}); let f=null; for(let i=0;i<900&&!f;i++){G.serve();await new Promise(r=>setTimeout(r,10));f=G.foes[0]} window.FOE=f; f.rouse&&f.rouse(true); f.mind&&(f.mind.think=()=>null); for(let i=0;i<60;i++){p.inv=9;p.hp=100;G.update(1/60)} G.lockOn(f); f.maxHp=f.hp=1e5; }`);
export default [
  { ...base, name: 'walk1', each: (i, I, p) => { I.yaw = 0; I.mag = 0.5; } , from: 60 },
  { ...base, name: 'jog1', each: (i, I, p) => { I.yaw = 0; I.mag = 1; }, from: 60 },
  { ...base, name: 'run1', each: (i, I, p) => { I.yaw = 0; I.mag = 1; I.run = true; }, from: 60 },
  { ...base, name: 'idle1', each: (i, I, p) => { I.mag = 0; }, from: 60 },
  { ...base, name: 'go', each: (i, I, p) => { I.yaw = 0; I.mag = i < 20 ? 0 : i < 70 ? 0.5 : i < 130 ? 1 : i < 200 ? 1 : 0; I.run = i >= 130 && i < 200; } },
  { ...base, name: 'turns', each: (i, I, p) => { I.mag = i < 15 ? 0 : 1; I.yaw = i < 60 ? 0 : i < 100 ? 1.57 : i < 140 ? -1.57 : i < 180 ? 3.0 : 0.6; } },
  { ...base, name: 'slash', each: (i, I, p) => { p.inv = 9; p.st = 100; if (i % 22 === 10 && i < 110) p.press('atk'); if (i === 130) p.press('heavy'); } },
  { ...base, name: 'roll', each: (i, I, p) => { p.st = 100; I.mag = i < 80 ? 1 : 0; I.yaw = 0; if (i === 30) p.press('roll'); if (i === 100) p.press('roll'); if (i === 150) p.press('heal'); } },
  { ...base, name: 'halt', from: 96, each: (i, I, p) => { I.yaw = 0; I.mag = i < 108 ? 1 : 0; I.run = i < 108; } },
  { ...base, name: 'haljog', from: 96, each: (i, I, p) => { I.yaw = 0; I.mag = i < 108 ? 1 : 0; I.run = false; } },
  { ...base, name: 'setoff', from: 60, each: (i, I, p) => { I.yaw = 0; I.mag = i < 66 ? 0 : 1; I.run = i > 110; } },
  { ...base, name: 'heavyf', setup: foe('hollow', 2.6), each: (i, I, p) => { p.inv = 9; p.hp = 100; p.st = 100; I.mag = 0; if (i === 8) p.press('heavy'); if (i === 66) p.press('atk'); if (i === 84) p.press('heavy'); } },
  { ...base, name: 'fight', setup: foe('chorister', 3.2), each: (i, I, p) => { p.inv = 9; p.hp = 100; p.st = 100; I.mag = i < 60 ? 0.6 : 0; I.yaw = p.lock ? Math.atan2(p.lock.pos[0] - p.pos[0], p.lock.pos[2] - p.pos[2]) + (i < 60 ? 1.4 : 0) : 0; if (i > 66 && i % 20 === 7 && i < 150) p.press('atk'); if (i === 165) p.press('cast'); } },
];
