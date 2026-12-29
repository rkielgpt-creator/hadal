// A photograph of anything in the real renderer, without playing to it.
//   node tools/stage.mjs out.jpg script.js        the script runs in the page, after boot, with the helpers below
//   node tools/stage.mjs out.jpg --mesh gleaner   the mesh as it was sculpted, from eight sides (its pack is found by name; several with commas)
//   node tools/stage.mjs out.jpg --foe gleaner    the living creature: at rest, on guard, each of its moves at the blow, broken, dead
//   node tools/stage.mjs out.jpg --file x.mjs     a sculpture straight from its source, baked for this picture alone: export default () => ({ name: mesh, … }).
//                                                 With bones: [[x, y, z, parent], …] and poses: { name: { bone: [x°, y°, z°], … } } it is photographed bent as well
// SIZE=480x480 of each picture, COLS=4, TIER=2 (0 plain, 2 rich), REGION=shoal|parish|kelp|vents, DIM=1 leaves the region's own light alone
// PLAY=1 leaves the game's own camera and light alone: what the player sees (view() does nothing then)
// STUDIO=1: no world, no fog, plain lamps, a grey room. For judging form and surface; judge the look with it off
// SHOW=name,name for --file: only these of its meshes
// VIEWS='[[yaw°, pitch°, zoom, [x, y, z]], …]' for --mesh and --file: zoom 1 is all of it, .3 close, and the point to look at in the sculpture's own metres
// KEEP=1: the stage stays open for the next picture, which then takes a few seconds. Everybody shares it, one picture after the other. It starts afresh
//         when the game's code has changed, and closes after twenty minutes alone (node tools/stage.mjs --close does it at once)
// In a script: await stand(id, { x, z, … }) → creature · step(frames) · view([x,y,z], yaw°, pitch°, metres, fov) · await snap('words') · G, R, FX as ever
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const self = fileURLToPath(import.meta.url), root = path.resolve(path.dirname(self), '..'), build = root + '/build', env = process.env;
const door = path.join(os.tmpdir(), `hadal-stage-${createHash('sha256').update(root).digest('hex').slice(0, 8)}.sock`);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const packs = () => fs.readdirSync(build).filter(f => f.endsWith('.json'));
const age = f => fs.statSync(f, { throwIfNoEntry: false })?.mtimeMs || 0;
const newest = (d, out = 0) => fs.readdirSync(d, { withFileTypes: true }).reduce((a, f) => Math.max(a, f.name === 'manifest.json' ? 0 : f.isDirectory() ? newest(d + '/' + f.name) : age(d + '/' + f.name)), out);

// ───── what runs in the page
function furnish(o) {
  const cam = {};
  window.view = (p, yaw, pitch, d, fov = 0.6) => Object.assign(cam, { p, yaw: yaw * D2R, pitch: pitch * D2R, d, fov });
  if (!o.play) G.camera = function () {
    const { p, yaw, pitch, d, fov } = cam, e = [p[0] + sin(yaw) * cos(pitch) * d, p[1] + sin(pitch) * d, p[2] + cos(yaw) * cos(pitch) * d];
    R.setCamera(e, p, [0, 1, 0], fov, App.cv.width / App.cv.height);
    R.dof = [d, d, 0, 1];
    R.rad = [0.5, 0.5, 0];
    R.ab = 0;
    this.lastCam = { pos: e, look: p };
  };
  view(HERE, 0, 10, 4);
  const lamps = f => {
    const lights = G.lights;
    G.lights = function (dt) {
      lights.call(this, dt);
      R.lights = f(cam, R.lights).slice(0, 8);
    };
  };
  if (o.studio) {
    // the sea light from over the photographer's left shoulder, a soft one low on the right, a cold one behind
    const side = (y, p, d) => [cam.p[0] + sin(cam.yaw + y) * cos(p) * d, cam.p[1] + sin(p) * d, cam.p[2] + cos(cam.yaw + y) * cos(p) * d];
    lamps(({ d }) => [{ p: side(1.1, 0.1, d * 1.2), c: vmul([1, 0.93, 0.85], d * d * 0.5), r: d * 5, v: 0 }, { p: side(2.6, 0.5, d * 1.1), c: vmul([0.8, 1, 1.2], d * d * 0.9), r: d * 5, v: 0 }]);
    G.atmos = function () {
      const w = vsub(side(-0.75, 0.75, 1), cam.p);
      Object.assign(R, { L: vnorm(w), LC: [3.6, 3.5, 3.4], fogA: [0.1, 0.105, 0.11], fogB: [0.1, 0.105, 0.11], fogD: 0.0006, ambU: [0.3, 0.31, 0.33], ambD: [0.13, 0.12, 0.11], god: 0, exp: 1, sat: 1, con: 0.3, tintS: [0, 0, 0], tintH: [0, 0, 0], skyK: 0, rimK: 0.35, wet: 0.25, heat: 0, rain: 0, hurt: 0 });
      this.mirror();
    };
    R.drawGround = () => {};
    Undergrowth.draw = Skyline.draw = () => {};
    window.wall = window.wall || new Program('studio', VS_SKY, 'in vec3 vD;out vec4 o;void main(){o=vec4(vec3(.13,.135,.14)*(1.-.45*abs(normalize(vD).y)),1.);}');
    R.sky = I => {
      wall.use().set('uIVP', I);
      fsTri();
    };
  } else if (!o.dim && !o.play)
    // a photographer's light from beside the camera. It lights the subject and not the haze between (v: 0)
    lamps(({ p, yaw, d }, L) => [{ p: [p[0] + sin(yaw + 0.8) * d * 0.9, p[1] + d * 0.5, p[2] + cos(yaw + 0.8) * d * 0.9], c: vmul([2.4, 2.2, 2], d * d * 0.7), r: d * 4, v: 0 }, ...L]);
  window.step = (n = 1) => {
    for (let i = 0; i < n; i++) G.update(1 / 60);
  };
  window.stand = async (id, q = {}) => {
    const f = await G.spawnFoe(id, { x: HERE[0], z: HERE[2] + 4, yaw: PI, seed: 5, ...q });
    if (!f) throw Error('could not stand ' + id);
    return f;
  };
  // the hero out of the picture
  window.alone = () => {
    const p = G.player;
    p.takeHit = () => 'none';
    const f = G.stepFoes;
    G.stepFoes = function (dt) {
      f.call(this, dt);
      const his = new Set(p.body.actors);
      R.actors = R.actors.filter(a => !his.has(a));
      R.cloths = R.cloths.filter(c => !p.body.cloths.includes(c));
    };
  };
  // meshes as they were sculpted, standing at HERE. bones and turns bend them: { bone: [x°, y°, z°] }
  window.show = (names, bones) => {
    const row = R.takeRow(), at = [HERE[0], HERE[1] + (o.lift || 0) + (o.studio ? 60 : 0), HERE[2] + 3], lo = [9, 9, 9], hi = [-9, -9, -9];
    const L = names.map(n => {
      const m = Assets.get(n);
      for (let c = 0; c < 3; c++) {
        lo[c] = min(lo[c], m.lo[c]);
        hi[c] = max(hi[c], m.hi[c]);
      }
      return { mesh: m, skin: m.sk, row, m: m4trs(at, Q()), em: 1, rim: 0.4 };
    });
    const bend = (turn = {}) => {
      const qs = [], ps = [];
      for (let i = 0; i < MAXB; i++) {
        const b = (bones || [])[i];
        if (!b) {
          R.setBone(row, i, Q(), at, [0, 0, 0]);
          continue;
        }
        const t = turn[i], q = t ? qeuler(t[0] * D2R, t[1] * D2R, t[2] * D2R) : Q(), up = b[3];
        qs[i] = up >= 0 ? qmul(qs[up], q) : q;
        ps[i] = up >= 0 ? vadd(ps[up], qrot(qs[up], vsub(b.slice(0, 3), bones[up].slice(0, 3)))) : vadd(at, b.slice(0, 3));
        R.setBone(row, i, qs[i], ps[i], b.slice(0, 3));
      }
      R.rowNew[row] = MAXB;
    };
    bend();
    const f = G.stepFoes;
    G.stepFoes = function (dt) {
      f.call(this, dt);
      R.actors = R.actors.concat(L);
    };
    window.HERE_ = at;
    return { at, lo, hi, bend, free: () => R.freeRow(row) };
  };
  const cv = document.createElement('canvas'), cx = cv.getContext('2d'), shots = [];
  window.snap = async words => {
    UI.el && UI.el.root && (UI.el.root.style.display = 'none');
    if (!o.play) G.camera(0, 0, {});
    for (let i = 0; i < o.passes; i++) R.render(o.studio && window.HERE_ ? HERE_ : HERE);
    shots.push([await createImageBitmap(App.cv), words]);
  };
  // any other canvas of the page, such as the chart
  window.keep = async (canvas, words) => shots.push([await createImageBitmap(canvas), words]);
  window.sheet = cols => {
    const w = shots[0][0].width, h = shots[0][0].height;
    cols = Math.min(cols, shots.length);
    cv.width = w * cols;
    cv.height = h * Math.ceil(shots.length / cols);
    cx.font = '15px sans-serif';
    shots.forEach(([b, t], i) => {
      const x = (i % cols) * w, y = Math.floor(i / cols) * h;
      cx.drawImage(b, x, y);
      cx.fillStyle = '#0009';
      cx.fillRect(x, y, cx.measureText(t).width + 12, 22);
      cx.fillStyle = '#fff';
      cx.fillText(t, x + 6, y + 16);
    });
    return cv.toDataURL('image/jpeg', 0.9);
  };
}
async function open(o) {
  window.seed = () => {
    let s = 351;
    Math.random = () => {
      let x = (s = (s + 0x6d2b79f5) | 0);
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  };
  seed();
  window.FORCE_Q = o.tier;
  Opt.v.q = o.tier;
  Opt.v.shake = 0;
  Snd.init = () => {};
  await App.boot();
  G.pause = async () => {};
  UI.start(true, 0, 112);
  for (let i = 0; i < 525; i++) G.update(1 / 60);
  await App.follow;
  if (o.region !== 'shoal') {
    await G.travel(o.region, { seed: 351, quiet: true });
    await App.follow;
  }
  for (const s of G.spots.slice()) G.removeFoe(s);
  const at = o.region === 'shoal' ? [0, 0, 52] : G.player.pos.slice();
  G.put({ p: at, yaw: 0 });
  window.HERE = [at[0], World.height(at[0], at[2]), at[2]];
  const was = { G: {}, R: {} };
  for (const k of ['camera', 'lights', 'stepFoes', 'atmos']) was.G[k] = Object.getOwnPropertyDescriptor(G, k);
  for (const k of ['drawGround', 'sky']) was.R[k] = Object.getOwnPropertyDescriptor(R, k);
  // everything as it was before the last visitor
  window.tidy = () => {
    for (const s of G.spots.slice()) G.removeFoe(s);
    for (const [t, w] of [[G, was.G], [R, was.R]]) for (const k in w) w[k] ? Object.defineProperty(t, k, w[k]) : delete t[k];
    delete G.player.takeHit;
    delete window.HERE_;
    G.fresh = true;
    seed();
    G.put({ p: at, yaw: 0, hp: 999 });
    for (let i = 0; i < 40; i++) G.update(1 / 60);
  };
  // a pack that was baked again: whoever holds the old meshes keeps them
  window.renew = async name => {
    const k = Assets.packs[name];
    if (k) for (const n of k.names) delete Assets.all[n];
    delete Assets.packs[name];
    delete Assets.gone[name];
    await Assets.load(name, { now: true });
  };
}

// ───── the stage itself
class House {
  async open(o) {
    this.o = o;
    const need = createRequire(import.meta.url);
    let pw;
    try {
      pw = need('playwright');
    } catch {
      pw = need(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'));
    }
    execFileSync('python3', [root + '/tools/manifest.py']);
    this.born = Date.now();
    this.server = this.server || (await new Promise(r => {
      const s = http.createServer((q, r) => {
        const f = path.resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
        if (!f.startsWith(root + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return r.writeHead(404).end();
        r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
        r.setHeader('Cache-Control', 'no-store');
        fs.createReadStream(f).pipe(r);
      }).listen(0, '127.0.0.1', () => r(s));
    }));
    this.browser = this.browser || (await pw.chromium.launch({ executablePath: env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }));
    if (this.page) await this.page.close();
    const page = (this.page = await this.browser.newPage({ viewport: { width: 480, height: 480 }, deviceScaleFactor: 1 }));
    page.setDefaultTimeout(600000);
    page.on('pageerror', e => (this.bad++, this.log.push('page: ' + e.message)));
    page.on('console', m => {
      const gl = /GL_INVALID|WebGL: INVALID/.test(m.text());
      if ((m.type() === 'error' || gl) && !/404/.test(m.text())) this.bad++;
      if (gl || m.type() === 'error' || m.type() === 'log' || /no creature|no move|nothing called/.test(m.text())) this.log.push(m.text().slice(0, 600));
    });
    await page.goto(`http://127.0.0.1:${this.server.address().port}/dev.html?manual`);
    await page.evaluate(`(${open})(${JSON.stringify(o)})`);
    this.used = false;
  }
  // j: { size, cols, what, name, code, … } → { jpg, log, bad }
  async take(j) {
    this.log = [];
    this.bad = 0;
    try {
      const o = { tier: j.tier, region: j.region }, stale = this.page && (JSON.stringify(o) !== JSON.stringify(this.o) || Math.max(newest(root + '/src'), age(root + '/dev.html')) > this.born);
      if (!this.page || stale) await this.open(o);
      const { page } = this;
      await page.setViewportSize({ width: j.size[0], height: j.size[1] });
      await page.evaluate(() => (App.resize(true), tidy()));
      // packs baked since they were loaded. The hero wears his, and the ground is made of others: those need a fresh start
      const mine = j.names && packs().filter(f => j.names.some(n => n in JSON.parse(fs.readFileSync(`${build}/${f}`)))).map(f => f.slice(0, -5)).filter(f => !f.startsWith('_') || f === j.pack), had = await page.evaluate(() => Object.keys(Assets.packs));
      this.seen = this.seen || {};
      const worn = /^(hero|common|env)/;
      for (const k of new Set([...had, ...(mine || [])])) {
        const t = age(`${build}/${k}.json`), was = (!j.names && worn.test(k) ? 0 : this.seen[k]) || this.born; // a picture of the mesh alone does not dress the living one
        if (had.includes(k) && t <= was) continue;
        if (had.includes(k) && !j.names && worn.test(k)) {
          this.seen = {};
          await this.open(o);
          await this.page.setViewportSize({ width: j.size[0], height: j.size[1] });
          await this.page.evaluate(() => (App.resize(true), tidy()));
          break;
        }
        await this.page.evaluate(k => renew(k), k);
        this.seen[k] = t;
      }
      await this.page.evaluate(`(${furnish})(${JSON.stringify(j)})`);
      await this.page.evaluate(`(async()=>{${j.code}\n})()`);
      const url = await this.page.evaluate(c => sheet(c), j.cols);
      return { jpg: url.split(',')[1], log: this.log, bad: this.bad };
    } catch (e) {
      const page = this.page;
      this.page = null; // whatever happened to it, the next one gets a fresh one
      if (page) await page.close().catch(() => {});
      return { log: [...this.log, String(e.stack || e)], bad: 1 };
    }
  }
  async close() {
    await this.browser?.close();
    this.server?.close();
  }
}

// ───── what is wanted, as code for the page
async function order([out, what, name]) {
  const list = env.VIEWS ? Function('return ' + env.VIEWS)() : null;
  const j = { size: (env.SIZE || '480x480').split('x').map(Number), cols: +(env.COLS || 4), tier: +(env.TIER || 2), region: env.REGION || 'shoal', dim: !!env.DIM, play: !!env.PLAY, studio: !!+(env.STUDIO || 0), lift: +(env.LIFT || 0), passes: +(env.PASSES || 4) };
  const turntable = (names, bones, poses) => `alone();const T=show(${JSON.stringify(names)},${JSON.stringify(bones || null)}),{at,lo,hi}=T,c=[0,1,2].map(a=>at[a]+(lo[a]+hi[a])/2),r=vlen(vsub(hi,lo))*${env.ZOOM || 1};
    try{for(const [a,p,k,to] of ${JSON.stringify(list || [[0, 5, 1], [45, 5, 1], [90, 5, 1], [135, 8, 1], [180, 5, 1], [270, 5, 1], [20, 40, 1], [0, 3, 0.45]])}){const t=to?vadd(at,to):k<1?[c[0],at[1]+hi[1]-(hi[1]-lo[1])*.16,c[2]]:c;view(t,a,p,r*1.75*k);step(1);await snap(a+'° '+p+'°'+(to?' at '+to:''));}
    const poses=${JSON.stringify(poses || {})};for(const n in poses){T.bend(poses[n]);view(c,poses[n].from||35,8,r*1.75);step(1);await snap(n);}}finally{T.free();}`;
  if (what === '--mesh') Object.assign(j, { names: name.split(','), code: turntable(name.split(',')) });
  else if (what === '--file') {
    // baked in a process of its own, so that every change to it and to what it imports counts
    const pack = '_' + path.basename(name, '.mjs').replace(/\W/g, ''), said = execFileSync(process.execPath, [root + '/tools/baker/bake.mjs', '--file', path.resolve(name), pack], { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8 }).toString(), i = said.lastIndexOf('\n{');
    console.log(said.slice(0, i));
    const { names: all, bones, poses } = JSON.parse(said.slice(i)), names = env.SHOW ? env.SHOW.split(',') : all;
    Object.assign(j, { names, pack, code: turntable(names, bones, poses) });
  } else if (what === '--foe')
    j.code = `const d=Bestiary.get('${name}');alone();const f=await stand('${name}');step(2);
      const p0=[...f.pos],eye=()=>{const c=f.core();return [f.pos[0],(f.pos[1]+c[1])/2+.25*(c[1]-f.pos[1]),f.pos[2]];},far=${env.FAR || 5},see=(a,p=6)=>view(eye(),180+a,p,far);
      f.dormant=false;step(60);see(30);await snap('at rest');see(150);await snap('from behind');
      if(f.rouse)f.rouse(true);f.mind&&(f.mind.think=()=>null);step(50);see(-35);await snap('on guard');
      for(const k of Object.keys(f.moves||{}).filter(k=>f.moves[k].use)){f.ready&&f.ready();f.pos[0]=p0[0];f.pos[2]=p0[2];step(45);f.perform(k,{sure:true,hold:0,wind:1,rec:1});const m=f.moves[k],go=t=>{for(let i=0;i<400&&f.ct<t&&f.state==='attack';i++)step(1);};
        go(f.peak);see(-40);await snap(k+' raised');go((m.hit[0][0]+m.hit[0][1])/2);see(-40);await snap(k+' falls');}
      f.ready&&f.ready();step(30);if(f.breakOpen){f.breakOpen(3);step(50);see(-30);await snap('broken');}
      f.hp=1;step(120);f.hurt(50,20,{p:f.core(),dir:[0,0,1],heavy:true});step(30);see(-30,20);await snap('falling');step(60);see(-30,30);await snap('dead');`;
  else j.code = fs.readFileSync(what, 'utf8');
  return j;
}
// asks the stage that is open. null: there is none
const send = (at, j) =>
  new Promise((ok, no) => {
    const q = http.request({ socketPath: door, path: at, method: 'POST' }, r => {
      const L = [];
      r.on('data', b => L.push(b)).on('end', () => ok(JSON.parse(Buffer.concat(L).toString() || '{}')));
    });
    q.on('error', e => (/ENOENT|ECONNREFUSED/.test(e.code) ? ok(null) : no(e)));
    q.end(JSON.stringify(j || {}));
  });

const args = process.argv.slice(2);
if (args[0] === '--serve') {
  // one visitor at a time
  const house = new House();
  let line = Promise.resolve(), bed;
  const rest = () => {
    clearTimeout(bed);
    bed = setTimeout(leave, 20 * 60e3);
  }, leave = async () => {
    fs.rmSync(door, { force: true });
    await house.close();
    process.exit(0);
  };
  fs.rmSync(door, { force: true });
  http
    .createServer((q, r) => {
      const L = [];
      q.on('data', b => L.push(b)).on('end', () => {
        if (q.url === '/close') return r.end('{}', leave);
        clearTimeout(bed);
        line = line.then(async () => {
          const a = await house.take(JSON.parse(Buffer.concat(L).toString()));
          r.end(JSON.stringify(a));
          rest();
        });
      });
    })
    .listen(door, rest);
} else if (args[0] === '--close') console.log((await send('/close').catch(() => null)) ? 'closed' : 'nothing was open');
else {
  if (args.length < 2) throw new Error('node tools/stage.mjs out.jpg script.js | --mesh name | --foe name | --file sculpture.mjs');
  const j = await order(args);
  let a = null;
  if (+(env.KEEP || 0)) {
    a = await send('/take', j);
    if (!a) {
      fs.rmSync(door, { force: true }); // one that died without closing leaves its door standing
      spawn(process.execPath, [self, '--serve'], { detached: true, stdio: 'ignore' }).unref();
      for (let i = 0; i < 100 && !fs.existsSync(door); i++) await new Promise(r => setTimeout(r, 100));
      a = await send('/take', j);
    }
    if (!a) throw new Error('The stage did not open');
  } else {
    const house = new House();
    a = await house.take(j);
    await house.close();
  }
  for (const l of a.log) console.log(l);
  if (a.jpg) {
    fs.writeFileSync(args[0], Buffer.from(a.jpg, 'base64'));
    console.log('wrote', args[0]);
  }
  process.exitCode = a.bad ? 1 : 0;
}
