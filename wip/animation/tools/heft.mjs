// how he takes the anchor from one place to the other. MODE: halt set turn up (fight over) down (fight begins) fstop fgo
const E = process.env, M = E.MODE || 'halt', B = +(E.BEG || 60);
const T = {
  halt: `I.mag = i < ${B} ? 1 : 0; I.run = i < ${B}; I.yaw = 0;`,
  jogon: `I.mag = 1; I.run = i < ${B}; I.yaw = 0;`,
  set: `I.mag = i < ${B} ? 0 : 1; I.run = i >= ${B}; I.yaw = 0;`,
  turn: `I.mag = 1; I.run = true; I.yaw = i < ${B} ? 0 : 3.1;`,
  up: `I.mag = 0; p.wary = i < ${B} ? 4 : 0;`,
  down: `I.mag = 0; p.wary = i < ${B} ? 0 : 4;`,
  fstop: `I.mag = i < ${B} ? 1 : 0; p.wary = 4;`,
  fgo: `I.mag = i < ${B} ? 0 : 1; p.wary = 4;`,
  blow: `I.mag = 0; if (i === ${B}) p.press('atk');`,
  heavy: `I.mag = 0; if (i === ${B}) p.press('heavy');`,
}[M];
export default [{ name: 'he', at: [1.1, 14.5, 0], size: [+(E.W || 260), +(E.HT || 330)], cols: +(E.COLS || 10), n: +(E.N || 20), every: +(E.EVERY || 2), from: +(E.FROM || B - 4), cam: [+(E.A || 1.57), +(E.D || 3.2), +(E.HC || 1.5), +(E.L || 0.95)], light: !!+(E.LIGHT || 1), setup: eval(`p => { ${E.SET || ''} }`), each: eval('(i, I, p) => { p.st = 100; ' + T + ' }') }];
