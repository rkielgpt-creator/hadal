// node tests/save_carry.mjs [dist | --src] [v/<hash of the release before>]
// Somebody plays the release before, in every region, and saves. The new one opens each of his saves: he stands where he stood, with what he had, everything he lit is lit, and he
// can go on. Then it is written, and read once more.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const read = name => fs.readFileSync(name, 'utf8'), [candidate = 'dist', legacy = 'v/' + fs.readdirSync('v').map(h => [h, fs.statSync('v/' + h).mtimeMs]).sort((a, b) => b[1] - a[1])[1][0]] = process.argv.slice(2);
const version = JSON.parse(read(path.join(legacy, 'index.html')).match(/id="hadal-version">([^<]+)/)[1]).version;

function run(release, disk, action) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hadal-migration-'));
  try {
    const dev = release === '--src';
    // Give dry its own manifest. No writes to the project or to either release.
    fs.mkdirSync(dir + '/tools');
    fs.writeFileSync(dir + '/tools/manifest.py', '');
    fs.copyFileSync('dev.html', dir + '/dev.html');
    fs.mkdirSync(dir + '/src');
    const scripts = dev ? JSON.parse(read('src/manifest.json')).scripts :
      [...read(path.join(release, 'index.html')).matchAll(/<script defer src="js\/(.*?)\.js"/g)].map(m => m[1]);
    assert.ok(scripts.includes('core/save') && scripts.includes('sys/main'), release);
    fs.symlinkSync(path.resolve(dev ? 'src' : release + '/js'), dir + '/src/gamejs', 'dir');
    const assets = dev ? 'build' : 'data';
    fs.symlinkSync(path.resolve(dev ? 'build' : release + '/data'), dir + '/' + assets, 'dir');
    fs.writeFileSync(dir + '/src/manifest.json', JSON.stringify({ scripts: ['restore', ...scripts.map(s => 'gamejs/' + s)] }));
    // Restore storage *before* core/save runs its initial survey.
    fs.writeFileSync(dir + '/src/restore.js', 'window.DEV=' + Number(dev) +
      ';for(const [k,v] of Object.entries(' + JSON.stringify(disk) + ')) localStorage.setItem(k,v);');
    fs.writeFileSync(dir + '/check.js', `
      const check = (c, msg) => { if (!c) throw Error(msg + ' (slot ' + Save.live + ')'); };
      await boot();
      await Save.ready;
      await App.follow;
      Work.ms = 80;
      G.pause = async () => {};
      step(2);
      ${action}
      const disk = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        disk[key] = localStorage.getItem(key);
      }
      return 'STORAGE ' + JSON.stringify(disk);
    `);
    const r = spawnSync(process.execPath, ['tools/dry.mjs', '--root', dir, '--seed', '2301', dir + '/check.js'],
      { encoding: 'utf8', timeout: 280000 });
    if (r.error) throw r.error;
    const log = r.stdout.split('\n');
    const result = log.find(s => s.startsWith('STORAGE '));
    if (r.status || !result) throw Error(release + '\n' + log.filter(s => !s.startsWith('STORAGE ')).join('\n') + r.stderr);
    return JSON.parse(result.slice(8));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}


const places = [['shoal', 0], ['parish', 1], ['kelp', 2]], more = [['vents', 0]];
const play = L => `
  for (const [region, i] of ${JSON.stringify(L)}) {
    UI.start(true, i, 4400 + i);
    await World.regrowing;
    step(520);
    await App.follow;
    if (region === 'shoal') { G.kindle(G.beacons.find(b => b.id === 'shoal.first')); await G.followCurrent(); }
    else check(await G.travel(region, { land: true, seed: 4400 + i }), 'no way to ' + region);
    await App.follow;
    Growth.nacre = 321; Growth.raise && Growth.raise('breath');
    const from = G.player.pos.slice();
    for (let k = 0; k < 600; k++) { G.player.hp = G.player.maxHp; for (const f of G.foes) f.hp = Math.min(f.hp, 1e9); step(1); }
    Save.secs = 700 + i;
    Growth.own = ['manacle', 'gravechain']; Growth.worn = ['manacle', null, 'gravechain']; // (put on at the last moment: up to 0.13.1 a worn sinker stopped the game)
    check(await Save.now('carry'), 'could not save');
    await Save.leave();
    await G.restart();
  }
`;
const look = L => `
  const said = [];
  for (const [region, i] of ${JSON.stringify(L)}) {
    const old = Save.slots[i], game = old.parts.game[1];
    check(old && !old.lost, 'lost: ' + region);
    check(Save.resume(i), 'could not resume ' + region);
    await G.resume();
    await World.regrowing;
    await App.follow;
    check(G.mode === 'play' && !G.moving && !App.err, region + ': not playable ' + (App.err || ''));
    check(G.region === region, region + ' became ' + G.region);
    check(JSON.stringify(Growth.save()) === JSON.stringify(old.parts.hero[1]), region + ': the hero changed');
    for (const k of Object.keys(game.lit)) check(G.lit[k], region + ': unlit ' + k);
    const p = G.player.pos, at = game.at ? game.at.p : game.lit[game.home].at.p;
    said.push(region + ' ' + Math.round(dist2(p, at) * 100) / 100 + ' m off');
    check(dist2(p, at) < 0.6, region + ': he stands ' + dist2(p, at).toFixed(1) + ' m from where he stood');
    check(World.walk(p[0], p[2], p[1]) < 0.3, region + ': he stands outside the map');
    for (let k = 0; k < 240; k++) { G.player.hp = G.player.maxHp; step(1); }
    check(!App.err && !G.player.dead && !Object.keys(App.faults || {}).length, region + ': it stopped ' + JSON.stringify(App.faults));
    check(G.player.rig.P.every(Boolean) && Growth.worn.join() === 'manacle,,gravechain', region + ': his sinkers ' + Growth.worn);
    check(await Save.now('carry'), 'could not write ' + region);
    await Save.leave();
    await G.restart();
  }
  console.log('SAID ' + said.join(', '));
`;
const A = run(legacy, {}, play(places)), B = run(candidate, A, look(places));
run(candidate, B, look(places));
const C = run(legacy, {}, play(more)), D = run(candidate, C, look(more));
run(candidate, D, look(more));
console.log(version + ' → ' + (candidate === '--src' ? 'source' : candidate) + ' → and again: saves of all four regions open where he stood, with everything he had');
