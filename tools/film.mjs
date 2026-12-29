// node tools/film.mjs shots.js [--out dir] [--only name,name] [--root dir] [--studio 1]
// Contact sheets of motion from the real game: scripted input in, one row of frames per move out. Movement is judged by looking at it, and this is
// how to look. Needs Playwright with Chromium (CHROME=/path/to/chromium to choose one). A shot is
//   { name, at: [x, z, yaw], n, every, from, cam: [turn from behind him, distance, height, look height], size: [w, h], cols, setup, each }
// from: steps of 1/60 s before the first picture; every: steps between pictures; n: pictures. setup() and each(i, I) run in the page: i counts steps
// and I is what the player's hands are doing, to be written to. follow() says what the camera follows (the hero, unless it returns another body).
// game: the game's own camera instead, as it would stand in play. Lock on in setup (G.lockOn(foe)), as a player does.
// studio: a level grey room, plain lamps, and a floor ruled every half metre, where a foot that slides or a blade in a body has nowhere to hide. Judge
// movement there, and the look without it. alone: the hero is left out of the picture
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const A = process.argv.slice(2),
  opt = (k, d) => {
    const i = A.indexOf('--' + k);
    return i < 0 ? d : A.splice(i, 2)[1];
  };
const root = path.resolve(opt('root', path.join(path.dirname(fileURLToPath(import.meta.url)), '..'))),
  out = path.resolve(opt('out', path.join(root, 'build', 'film'))),
  only = opt('only', ''),
  studio = !!+opt('studio', 0),
  { default: all } = await import(pathToFileURL(path.resolve(A[0])));
const shots = only ? all.filter(s => only.split(',').some(o => s.name.startsWith(o))) : all;
fs.mkdirSync(out, { recursive: true });
execFileSync('python3', [path.join(root, 'tools/manifest.py')]);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
let bad = 0;
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => (bad++, console.log('ERR', e.message)));
  page.on('console', m => (m.type() === 'error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) && !/404/.test(m.text()) && (bad++, console.log('ERR', m.text().slice(0, 400))));
  await page.addInitScript(() => {
    let s = 351;
    window.reseed = () => (s = 351);
    Math.random = () => {
      let x = (s = (s + 0x6d2b79f5) | 0);
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/dev.html?manual`);
  await page.evaluate(async () => {
    window.FORCE_Q = 0;
    Opt.v.q = 0;
    Opt.v.shake = 0;
    Snd.init = () => {};
    await App.boot();
    G.pause = async () => {};
    UI.start(true, 0, 112);
    for (let i = 0; i < 525; i++) G.update(1 / 60);
    await App.follow;
    document.querySelectorAll('#stage > :not(canvas)').forEach(e => (e.style.display = 'none'));
    // hands that do what the shot says
    window.HANDS = {};
    Input.read = () => ({ mag: 0, yaw: G.player.yaw, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0, ...HANDS });
  });
  if (studio)
    await page.evaluate(() => {
      const Y = 60,
        room = new Program(
          'room',
          VS_SKY,
          `in vec3 vD;out vec4 o;uniform vec3 uEye;uniform float uY;uniform sampler2DShadow uShD;uniform mat4 uMD,uVP;
          void main(){vec3 d=normalize(vD),c=vec3(.13,.135,.14)*(1.-.45*abs(d.y));
            float t=d.y<-.001?(uY-uEye.y)/d.y:1e3;vec3 p=uEye+d*min(t,1e3);vec2 q=p.xz*2.,g=abs(fract(q-.5)-.5)/(fwidth(q)+1e-4);
            gl_FragDepth=1.;
            if(d.y<-.001){vec4 z=uVP*vec4(p,1.);gl_FragDepth=clamp(z.z/z.w*.5+.5,0.,1.);
              vec3 s=(uMD*vec4(p,1.)).xyz*.5+.5;c=mix(c,vec3(.23,.235,.24)*mix(.42,1.,texture(uShD,vec3(s.xy,s.z-.0015)))+.05*(1.-min(min(g.x,g.y),1.)),exp(-t*.05));}
            o=vec4(c,1.);}`,
        );
      World.height = () => Y;
      World.collide = (x, z) => [x, z];
      R.drawGround = () => {};
      R.sky = (I, eye) => {
        room.use().set('uIVP', I).set('uVP', m4inv(I)).set('uEye', eye).set('uY', Y).set('uShD', R.shD.d).set('uMD', R.MD);
        fsTri();
      };
      // the light from over the camera's left shoulder, a soft lamp low on the right, a cold one behind
      window.ROOM = (at, yaw, d) => {
        const side = (y, p, r) => [at[0] - Math.sin(yaw + y) * Math.cos(p) * r, at[1] + Math.sin(p) * r, at[2] - Math.cos(yaw + y) * Math.cos(p) * r],
          l = side(-0.75, 0.8, 1);
        Object.assign(R, { L: vnorm(vsub(l, at)), LC: [3.6, 3.5, 3.4], fogA: [0.1, 0.105, 0.11], fogB: [0.1, 0.105, 0.11], fogD: 0.0006 });
        Object.assign(R, { ambU: [0.3, 0.31, 0.33], ambD: [0.13, 0.12, 0.11], god: 0, exp: 1, sat: 1, con: 0.3, tintS: [0, 0, 0], tintH: [0, 0, 0] });
        Object.assign(R, { rimK: 0.35, wet: 0.25, heat: 0, rain: 0, hurt: 0, silt: [0.076, 0.078, 0.08] });
        R.lights = [
          { p: side(1.1, 0.1, d * 1.2), c: vmul([1, 0.93, 0.85], d * d * 0.5), r: d * 5, v: 0 },
          { p: side(2.6, 0.5, d * 1.1), c: vmul([0.8, 1, 1.2], d * d * 0.9), r: d * 5, v: 0 },
        ];
        G.mirror();
      };
    });
  for (const s of shots) {
    const url = await page.evaluate(
      async ({ s, setup, each, follow }) => {
        const f = c => (c ? (0, eval)('(' + c + ')') : () => {}),
          p = G.player,
          [w, h] = s.size || [230, 300],
          n = s.n || 10,
          cols = s.cols || n,
          sheet = document.createElement('canvas'),
          cx = sheet.getContext('2d'),
          E = f(each),
          who = f(follow);
        sheet.width = w * cols;
        sheet.height = h * Math.ceil(n / cols);
        cx.font = '12px monospace';
        reseed();
        App.resize = () => {};
        App.cv.width = w;
        App.cv.height = h;
        Stage.w = w;
        Stage.h = h;
        R.resize(w, h);
        G.cut = false;
        G.cine = G.rc = null;
        G.clearFoes();
        const [x, z, yaw] = s.at || [1.1, 14.5, 0.1];
        G.deaths = 0;
        p.dead = false;
        p.reset([x, 0, z], yaw);
        G.unlock();
        HANDS = {};
        for (let i = 0; i < 90; i++) G.update(1 / 60);
        await f(setup)(p);
        let c0 = null,
          k = 0;
        for (let i = 0; k < n; i++) {
          if (E) E(i, HANDS, p);
          G.update(1 / 60);
          if (i < (s.from || 0) || (i - (s.from || 0)) % (s.every || 4)) continue;
          const b = who(p) || p,
            [a, d, up, look] = s.cam || [1.2, 3.4, 1.5, 0.95],
            y = (s.world ? 0 : b.yaw) + a;
          if (!c0 || !s.fixed) c0 = b.pos.slice();
          const t = [c0[0], c0[1] + look, c0[2]],
            e = [c0[0] - Math.sin(y) * d, c0[1] + up, c0[2] - Math.cos(y) * d];
          if (!s.game) R.setCamera(e, t, [0, 1, 0], s.fov || 0.72, w / h);
          R.dof = [d, d, 0, 1];
          R.fresh = 1;
          const was = [R.exp, R.fogD];
          if (window.ROOM) ROOM(t, y, d);
          else if (s.light !== false) (R.exp *= 1.7 * (s.lamp || 1)), (R.fogD *= 0.3); // the sea is dark: enough light to judge a pose by
          if (s.alone) {
            const his = new Set(p.body.actors);
            R.actors = R.actors.filter(a => !his.has(a));
            R.cloths = R.cloths.filter(c => !p.body.cloths.includes(c));
          }
          for (let j = 0; j < 2; j++) R.render(b.pos);
          [R.exp, R.fogD] = was;
          cx.drawImage(App.cv, (k % cols) * w, Math.floor(k / cols) * h);
          cx.fillStyle = '#fff';
          cx.fillText(`${(i / 60).toFixed(2)} ${b.state || ''} ${(b.ct || 0).toFixed(2)}`, (k % cols) * w + 5, Math.floor(k / cols) * h + 14);
          k++;
        }
        return sheet.toDataURL('image/jpeg', 0.88);
      },
      { s: { ...s, setup: 0, each: 0, follow: 0 }, setup: s.setup?.toString(), each: s.each?.toString(), follow: s.follow?.toString() },
    );
    const to = path.join(out, s.name + '.jpg');
    fs.writeFileSync(to, Buffer.from(url.split(',')[1], 'base64'));
    console.log(to);
  }
} finally {
  await browser.close();
  server.close();
}
process.exit(bad ? 1 : 0);
