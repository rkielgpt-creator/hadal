// A photograph of anything in the real renderer, without playing to it.
//   node tools/stage.mjs out.jpg script.js        the script runs in the page, after boot, with the helpers below
//   node tools/stage.mjs out.jpg --mesh gleaner   the mesh as it was sculpted, from eight sides (its pack is found by name; several with commas)
//   node tools/stage.mjs out.jpg --foe gleaner    the living creature: at rest, on guard, each of its moves at the blow, broken, dead
// SIZE=480x480 of each picture, COLS=4, TIER=2 (0 plain, 2 rich), REGION=shoal|parish|kelp|vents, DIM=1 leaves the region's own light alone,
// PLAY=1 leaves the game's own camera and light alone: what the player sees (view() does nothing then)
// In a script: await stand(id, { x, z, … }) → creature · step(frames) · view([x,y,z], yaw°, pitch°, metres, fov) · await snap('words') · G, R, FX as ever
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const need = createRequire(import.meta.url), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pw;
try {
  pw = need('playwright');
} catch {
  pw = need(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'));
}
const [out, what, name] = process.argv.slice(2), env = process.env, [W, H] = (env.SIZE || '480x480').split('x').map(Number);
if (!out || !what) throw new Error('node tools/stage.mjs out.jpg script.js | --mesh name | --foe name');
execFileSync('python3', [root + '/tools/manifest.py']);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
let browser, bad = 0;
try {
  browser = await pw.chromium.launch({ executablePath: env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(600000);
  page.on('pageerror', e => (bad++, console.error('page:', e.message)));
  page.on('console', m => {
    if (m.type() === 'error' && !/404/.test(m.text())) bad++;
    if (m.type() === 'error' || m.type() === 'log' || /no creature|no move/.test(m.text())) console.log(m.text().slice(0, 600));
  });
  await page.addInitScript(() => {
    let s = 351;
    Math.random = () => {
      let x = (s = (s + 0x6d2b79f5) | 0);
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/dev.html?manual`);
  await page.evaluate(async o => {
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
    if (!o.dim && !o.play) {
      // a photographer's light from beside the camera
      const lights = G.lights;
      G.lights = function (dt) {
        lights.call(this, dt);
        const { p, yaw, d } = cam;
        R.lights = [{ p: [p[0] + sin(yaw + 0.8) * d * 0.9, p[1] + d * 0.5, p[2] + cos(yaw + 0.8) * d * 0.9], c: vmul([2.4, 2.2, 2], d * d * 0.7), r: d * 4, v: 1 }, ...R.lights].slice(0, 8);
      };
    }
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
    const cv = document.createElement('canvas'), cx = cv.getContext('2d'), shots = [];
    window.snap = async words => {
      UI.el && UI.el.root && (UI.el.root.style.display = 'none');
      if (!o.play) G.camera(0, 0, {});
      const keep = R.actors.length;
      for (let i = 0; i < 4; i++) R.render(HERE);
      const b = await createImageBitmap(App.cv);
      shots.push([b, words, keep]);
    };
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
      return cv.toDataURL('image/jpeg', 0.88);
    };
  }, { tier: +(env.TIER || 2), region: env.REGION || 'shoal', dim: !!env.DIM, play: !!env.PLAY });
  let code;
  if (what === '--mesh') {
    const names = name.split(',');
    const packs = fs.readdirSync(root + '/build').filter(f => f.endsWith('.json')).filter(f => names.some(n => n in JSON.parse(fs.readFileSync(`${root}/build/${f}`)))).map(f => f.slice(0, -5));
    code = `alone();for(const k of ${JSON.stringify(packs)})await Assets.load(k,{now:true});
      const names=${JSON.stringify(names)},row=R.takeRow(),at=[HERE[0],HERE[1]+${env.LIFT || 0},HERE[2]+3];let lo=[9,9,9],hi=[-9,-9,-9];
      for(let i=0;i<MAXB;i++)R.setBone(row,i,Q(),at,[0,0,0]);
      const L=names.map(n=>{const m=Assets.get(n);for(let c=0;c<3;c++){lo[c]=min(lo[c],m.lo[c]);hi[c]=max(hi[c],m.hi[c]);}return {mesh:m,skin:m.sk,row,m:m4trs(at,Q()),em:1,rim:.4};});
      const f=G.stepFoes;G.stepFoes=function(dt){f.call(this,dt);R.actors=R.actors.concat(L);};
      const c=[0,1,2].map(a=>at[a]+(lo[a]+hi[a])/2),r=vlen(vsub(hi,lo))*${env.ZOOM || 1};
      for(const [a,p,k] of ${env.VIEWS || '[[0,5,1],[45,5,1],[90,5,1],[135,8,1],[180,5,1],[270,5,1],[20,40,1],[0,3,.45]]'}){const t=k<1?[c[0],at[1]+hi[1]-(hi[1]-lo[1])*.16,c[2]]:c;view(t,a,p,r*1.75*k);step(1);await snap(a+'° '+p+'°');}`;
  } else if (what === '--foe')
    code = `const d=Bestiary.get('${name}');alone();const f=await stand('${name}');step(2);
      const p0=[...f.pos],eye=()=>{const c=f.core();return [f.pos[0],(f.pos[1]+c[1])/2+.25*(c[1]-f.pos[1]),f.pos[2]];},far=${env.FAR || 5},see=(a,p=6)=>view(eye(),180+a,p,far);
      f.dormant=false;step(60);see(30);await snap('at rest');see(150);await snap('from behind');
      if(f.rouse)f.rouse(true);f.mind&&(f.mind.think=()=>null);step(50);see(-35);await snap('on guard');
      for(const k of Object.keys(f.moves||{}).filter(k=>f.moves[k].use)){f.ready&&f.ready();f.pos[0]=p0[0];f.pos[2]=p0[2];step(45);f.perform(k,{sure:true,hold:0,wind:1,rec:1});const m=f.moves[k],go=t=>{for(let i=0;i<400&&f.ct<t&&f.state==='attack';i++)step(1);};
        go(f.peak);see(-40);await snap(k+' raised');go((m.hit[0][0]+m.hit[0][1])/2);see(-40);await snap(k+' falls');}
      f.ready&&f.ready();step(30);if(f.breakOpen){f.breakOpen(3);step(50);see(-30);await snap('broken');}
      f.hp=1;step(120);f.hurt(50,20,{p:f.core(),dir:[0,0,1],heavy:true});step(30);see(-30,20);await snap('falling');step(60);see(-30,30);await snap('dead');`;
  else code = fs.readFileSync(what, 'utf8');
  await page.evaluate(`(async()=>{${code}\n})()`);
  const url = await page.evaluate(c => sheet(c), +(env.COLS || 4));
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  console.log('wrote', out);
} finally {
  await browser?.close();
  server.close();
}
process.exitCode = bad ? 1 : 0;
