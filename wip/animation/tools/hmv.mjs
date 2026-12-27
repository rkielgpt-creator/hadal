
const E = process.env, M = E.MOVE || 'roll';
const T = {
  turn: `I.mag = i < 30 ? 1 : 1; I.yaw = i < 40 ? 0 : 3.0;`,
  round: `I.mag = 1; I.yaw = i * 0.045;`,
  stop: `I.mag = i < 60 ? 1 : 0; I.run = i < 60; I.yaw = 0;`,
  roll: `I.mag = 1; I.yaw = 0; p.st = 100; if (i === 40) p.press('roll');`,
  back: `I.mag = 0; p.st = 100; if (i === 40) p.press('roll');`,
  atk: `I.mag = 0; p.st = 100; if (i === 40 || i === 68 || i === 96) p.press('atk');`,
  heavy: `I.mag = 0; p.st = 100; if (i === 40) p.press('heavy');`,
  spin: `I.mag = 0; p.st = 100; if (i === 40 || i === 68) p.press('atk'); if (i === 92) p.press('heavy');`,
  runatk: `I.mag = 1; I.run = true; I.yaw = 0; p.st = 100; if (i === 50) p.press('atk');`,
  leap: `I.mag = 1; I.run = true; I.yaw = 0; p.st = 100; if (i === 50) p.press('heavy');`,
  die: `I.mag = 0; if (i === 40) { p.inv = 0; p.hp = 1; p.takeHit({ dmg: 50, kind: 'light', from: [p.pos[0] + Math.sin(p.yaw), 0, p.pos[2] + Math.cos(p.yaw)] }); }`,
  down: `I.mag = 0; p.hp = 100; if (i === 40) { p.inv = 0; p.takeHit({ dmg: 5, kind: 'slam', from: [p.pos[0] + Math.sin(p.yaw), 0, p.pos[2] + Math.cos(p.yaw)] }); }`,
  hit: `I.mag = 0; p.hp = 100; if (i === 40) { p.inv = 0; p.takeHit({ dmg: 5, kind: 'light', from: [p.pos[0] + Math.sin(p.yaw), 0, p.pos[2] + Math.cos(p.yaw)] }); }`,
  heal: `I.mag = 0; if (i === 40) p.press('heal');`,
  cast: `I.mag = 0; p.st = 100; if (i === 40) p.press('cast');`,
}[M];
import fs from 'node:fs';
const HOW = fs.readFileSync('/tmp/w/how.js','utf8');
export default [{ name: 'mv', at: [1.1, 14.5, 0], size: [+(E.W || 300), +(E.HT || 340)], cols: +(E.COLS || 8), n: +(E.N || 8), every: +(E.EVERY || 6), from: +(E.FROM || 40), cam: [+(E.A || 0), +(E.D || 2.8), +(E.HC || 1.5), +(E.L || 0.9)], light: !!+(E.LIGHT || 1), setup: eval(`p => { ${E.LOG ? HOW : ''} /*TABS*/ const t = p.body.tabF; if (${+(E.TD||0)}) t.drag = ${+(E.TD||0)}; if (${+(E.TG||0)}) t.grav = ${+(E.TG||0)}; const k = ${E.TS === undefined ? 1 : +E.TS}, K = t.nx * 6; for (let i = 0; i < t.a.length; i++) if (t.b[i] - t.a[i] === K) { t.wa[i] *= k; t.wb[i] *= k; } }`), each: eval('(i, I, p) => { ' + T + (E.LOG ? ' if (i % ' + E.LOG + ' === 0) console.error(i, HOW());' : '') + ' }') }];
