// node tests/save_migration.mjs [--src | dist | site/v/<hash>] [v/46dcf82d4c]
// Three isolated boots. The shipping 0.2 game writes to localStorage, the
// candidate reads those exact shelves and writes back, then we reopen cold.
// Run from the project directory with Node 20+, Python 3 and tools/dry.mjs.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const [candidate = '--src', legacy = 'v/46dcf82d4c'] = process.argv.slice(2);
const read = name => fs.readFileSync(name, 'utf8');
const first = read(path.join(legacy, 'index.html')).match(/id="hadal-version">([^<]+)/);
assert.equal(JSON.parse(first[1]).version, '0.2');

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
      { encoding: 'utf8', timeout: 60000 });
    if (r.error) throw r.error;
    const log = r.stdout.split('\n');
    const result = log.find(s => s.startsWith('STORAGE '));
    if (r.status || !result) throw Error(release + '\n' + log.filter(s => !s.startsWith('STORAGE ')).join('\n') + r.stderr);
    return JSON.parse(result.slice(8));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const old = run(legacy, {}, `
  Opt.set('shake', 0.4);
  Opt.set('hand', 'left');
  for (let i = 0; i < 3; i++) {
    UI.start(true, i);
    // Skip the opening camera and take the same kill and beacon callbacks as in play.
    G.cine.end();
    G.cine = null;
    G.later.length = 0;
    G.put(Shoal.start());
    step(2);
    const kill = spot => { spot.foe.hp = 0; spot.foe.die(); };
    if (i > 0) {
      G.kindle(G.beacons[0]);
      kill(Shoal.c1);
      G.put({ p: [1.1, 0, 24.5], yaw: 0.7, hp: 61, flask: 2 });
      step(2);
    }
    if (i === 2) {
      for (const s of [Shoal.c2, Shoal.c3, Shoal.hermit]) kill(s);
      G.kindle(Shoal.last);
      check(Growth.raise('breath'), 'upgrade failed');
      kill(Shoal.ondrel);
      G.finish();
    }
    Save.secs = (i + 1) * 314;
    check(await Save.now('migration'), '0.2 could not save');
    await Save.leave();
    await G.restart();
  }
`);

const resume = `
  check(Opt.get('hand') === 'left' && Opt.get('shake') === 0.4, 'settings lost');
  check(Save.slots.length === 3 && Save.slots.every(Boolean), 'missing slot');
  check(new Set(Save.slots.map(s => s.run)).size === 3, 'duplicate run');
  for (let i = 0; i < 3; i++) {
    const old = Save.slots[i], game = old.parts.game[1], hero = old.parts.hero[1];
    check(Save.resume(i), 'could not resume');
    await G.resume();
    await App.follow;
    check(G.mode === 'play' && !G.cut && !G.moving && !App.err, 'game unavailable');
    check(G.region === 'shoal' && World.realm && World.baseNode, 'Shoal missing');
    check(Save.secs === old.secs && Save.secs >= (i + 1) * 314 && Save.run === old.run, 'identity or time lost');
    check(JSON.stringify(Growth.save()) === JSON.stringify(hero), 'hero changed');
    check(G.home === game.home && G.kills === game.kills, 'home or kills changed');
    for (const k of Object.keys(game.slain)) check(G.slain[k] && Shoal[k].dead, 'revived ' + k);
    for (const k of Object.keys(game.lit)) check(G.lit[k] && G.beacons.some(b => b.id === k && b.on), 'unlit ' + k);
    if (game.at) {
      check(dist2(game.at.p, G.player.pos) < 0.02, 'position changed');
      check(G.player.hp === game.at.hp && G.player.flask === game.at.flask, 'health or flask changed');
    } else check(game.home && dist2(game.lit[game.home].at.p, G.player.pos) < 0.02, 'beacon landing changed');
    check(World.walk(G.player.pos[0], G.player.pos[2]) < 0, 'landed outside the map');
    if (i > 0) check(Story.F['kills.chorister'] === (i === 1 ? 1 : 3), 'story lost');
    if (i < 2) check(!G.slain.ondrel && World.shut(World.nodes[0]), 'unearned passage');
    else {
      check(Shoal.silent && G.slain.ondrel && !World.shut(World.nodes[0]) && G.zMax > 114, '0.2 ending still closed');
      check(Growth.lv.breath === 1 && Story.F['kills.abbess'] === 1, 'ending rewards lost');
    }
`;
const save = `
    check(await Save.now('migration'), 'write failed');
    const next = Save.slots[i];
    check(!next.lost && next.seq > old.seq && next.run === old.run, 'incomplete migration');
    check(next.parts.world[1].shoal.nodes.length >= 1, 'world was not saved');
    await G.restart();
  }
`;
const migrated = run(candidate, old, resume + `
    check(!old.parts.world, 'legacy run already has a world');
    if (i === 2) {
      World.choose([0, 0, 103]);
      check(World.nodes[1]?.tpl === 'shoal.past', 'the first room failed to generate');
      check(await G.followCurrent(), 'failed to enter the new map');
      await App.follow;
      step(16);
      check(World.node?.tpl === 'shoal.past' && G.home !== 'shoal.bell', 'no landing beacon');
    }
` + save);
const reopened = run(candidate, migrated, resume + `
    const before = old.parts.world[1].shoal;
    check(World.realm.seed === before.seed, 'seed changed');
    if (i === 2) {
      check(World.nodes[1]?.seed === before.nodes[1].seed && World.live.has(1), 'generated room lost');
      check(G.lit['shoal.bell'] && G.lit['shoal.first'], 'original beacons lost');
    }
` + save);
// Check the actual writes too. An apparently successful in-memory round trip
// is insufficient if the new run or its history landed on a different shelf.
for (let i = 0; i < 3; i++) {
  const latest = disk => ['a', 'b'].map(side => disk['hadal.s' + i + side]).filter(Boolean)
    .map(text => JSON.parse(text.slice(text.indexOf('\n')))).sort((a, b) => b.seq - a.seq)[0];
  const original = latest(old), first = latest(migrated), last = latest(reopened);
  assert.ok(last.seq > first.seq && first.seq > original.seq);
  assert.equal(last.run, original.run);
  assert.deepEqual(last.parts.hero, original.parts.hero);
  assert.deepEqual(last.parts.game[1].slain, original.parts.game[1].slain);
  assert.equal(last.parts.world[1].shoal.seed, first.parts.world[1].shoal.seed);
}
console.log('0.2 → ' + (candidate === '--src' ? 'source' : candidate) +
  ' → cold restart passed for all three slots, including the road beyond Ondrel');
