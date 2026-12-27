// the cape from behind, close. MAG= stick, RUN=1, FROM= steps before, ST via --studio
const E = process.env;
const each = eval(`(i, I, p) => { I.yaw = 0; I.mag = ${+(E.MAG || 0)}; I.run = ${!!+(E.RUN || 0)}; ${E.EACH || ''} }`);
export default [{ name: 'cape', at: [1.1, 14.5, 0], size: [+(E.W || 420), +(E.HT || 560)], cols: +(E.COLS || 6), n: +(E.N || 6), every: +(E.EVERY || 6), from: +(E.FROM || 90), cam: [+(E.A || 0), +(E.D || 2.3), +(E.HC || 1.35), +(E.L || 0.95)], light: !!+(E.LIGHT || 1), each }];
