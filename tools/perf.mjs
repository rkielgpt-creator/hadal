// node tools/perf.mjs [region] [--tier 1] [--frames 5] [--shot out.png] [--page out.png] [--level 0] [--root dir] [--two] [--size 844x390] [--dpr 3] [--meshes] [--turn 180] [--eval file.js] [--walk 10] [--up [0.62,1.55]] [--heading 0] [--no EXT_color_buffer_float,dual]
// Measures one repeatable view of the game from the source tree (dev.html).
// Run python3 tools/prepare.py and python3 tools/manifest.py first.
//
// What it reports, and how far each number can be trusted:
//   tris, draws    exact: triangles and draw calls per pass, from the renderer's own tally
//   gl             exact: WebGL calls per frame
//   walk           exact, with --walk: the player runs for so many seconds (--heading: which way, in radians) and every picture is
//                  tallied: average and peak triangles and draws per pass, 'sea' being the sea's shadow map, which is only drawn
//                  again as he goes; 'jobs' counts those maps and 'busy' the pictures that carried a share of one. Nothing is
//                  rasterised during the walk, so it says nothing about time, and tiles arrive when the machine has them ready.
//   js             measured here: milliseconds of script per frame (a phone is several times slower)
//   soft           measured on a software GPU: milliseconds to finish a frame at phone resolution.
//                  It moves with triangles and shaded pixels, so use it to compare two builds
//                  on the same machine. It is not a phone frame time.
// The same seed, steps and camera are used every run, so --shot pictures can be compared. --shot is the canvas as it was drawn;
// --page is the page as the browser shows it, the canvas stretched over the stage at the screen's own pixels (and the HUD on it).
// --level: the governor's level (App.level, 0 to 5). --root: another copy of the game to measure with this tool.
// --two: grade and FXAA as two passes (R.two), to hold the one pass against.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const A = process.argv.slice(2);
const opt = (k, d) => {
  const i = A.indexOf('--' + k);
  return i < 0 ? d : A.splice(i, 2)[1];
};
const base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')));
const pageShot = opt('page', ''), level = +opt('level', 0);
const two = A.includes('--two') && A.splice(A.indexOf('--two'), 1).length > 0;
const tier = +opt('tier', 1), frames = +opt('frames', 5), shot = opt('shot', ''), dpr = +opt('dpr', 3);
const meshes = A.includes('--meshes') && A.splice(A.indexOf('--meshes'), 1).length > 0; // also list which meshes carry the triangles of each pass
const walk = +opt('walk', 0), heading = +opt('heading', 0);
const no = opt('no', '').split(',').filter(Boolean); // --no: GL extensions the browser shall not have, to walk the fallbacks; 'dual' is the second colour output of the adding up
const turn = +opt('turn', 0), evalFile = opt('eval', ''), up = JSON.parse(opt('up', 'null')); // --turn: the camera swung round by so many degrees; --eval: a file whose expression is worked out in the page after the measured frames
const code = evalFile ? fs.readFileSync(evalFile, 'utf8') : '';
const [width, height] = opt('size', '844x390').split('x').map(Number);
const region = A[0] || '';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const file = path.resolve(base, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(base + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
let failed = false;
try {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => {
    failed = true;
    console.error('page error:', e.message);
  });
  page.on('console', m => {
    if (m.type() === 'error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) console.error(m.text().slice(0, 300));
  });
  await page.addInitScript(no => {
    const get = WebGL2RenderingContext.prototype.getExtension;
    WebGL2RenderingContext.prototype.getExtension = function (n) {
      return no.includes(n) ? null : get.call(this, n);
    };
    window.NO_DUAL = no.includes('dual');
  }, no);
  await page.addInitScript(() => {
    let seed = 351;
    Math.random = () => {
      let x = (seed = (seed + 0x6d2b79f5) | 0);
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
  const out = await page.evaluate(
    async ({ tier, region, frames, shot, meshes, turn, code, walk, heading, up, level, two }) => {
      window.FORCE_Q = tier;
      Opt.v.q = tier;
      Opt.v.shake = 0;
      Snd.init = () => {};
      // Everything before the measured frames runs at a tiny picture: only the measured frames need phone resolution.
      const px = QUALITY[tier].px;
      QUALITY[tier].px = 2e4;
      if (window.NO_DUAL) {
        const f = R.resolveTargets;
        R.resolveTargets = function () {
          f.call(this);
          for (const t of [this.hisA, this.hisB]) {
            t.bind();
            gl.drawBuffers(this.onlyColor);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, null, 0);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.c.t, 0);
          }
          return false;
        };
      }
      await App.boot();
      App.qmode = tier;
      const step = n => {
        for (let i = 0; i < n; i++) G.update(1 / 60);
      };
      const view = () => R.render(G.focus || G.player.pos);
      step(30);
      UI.start(true);
      step(520);
      if (region) {
        G.pause = async () => {};
        if (!(await G.travel(region, { seed: 351, quiet: true }))) throw Error('cannot travel to ' + region);
        await App.follow;
        step(60);
      } else {
        G.player.reset([1.1, 0, 14.5], 0.1);
        step(240);
      }
      G.cam.yaw += (turn * Math.PI) / 180;
      for (let i = 0; i < 60; i++) {
        step(1);
        view();
      }
      R.Q.px = px;
      if (up) R.upK = up;
      if (two) (R.two = 1), (R.main = null);
      App.resize(true);
      if (level) App.level(level);
      for (let i = 0; i < 3; i++) {
        step(1);
        view();
      }
      const one = new Uint8Array(4);
      const sync = () => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
      };
      // exact counts
      const proto = WebGL2RenderingContext.prototype, calls = {}, orig = {};
      for (const k of Object.getOwnPropertyNames(proto)) {
        const d = Object.getOwnPropertyDescriptor(proto, k);
        if (typeof d.value !== 'function') continue;
        orig[k] = d.value;
        proto[k] = function (...a) {
          calls[k] = (calls[k] || 0) + 1;
          return d.value.apply(this, a);
        };
      }
      step(1);
      view();
      for (const k in orig) proto[k] = orig[k];
      const cost = JSON.parse(JSON.stringify(R.cost));
      // which meshes carry the triangles: one more picture with every draw noted
      let by = null;
      if (meshes) {
        const names = new Map(Object.entries(Assets.all).map(([k, v]) => [v, k])), draw = Mesh.prototype.draw, tally = R.tally;
        let pass = '';
        by = {};
        R.tally = function (k, f) {
          pass = k;
          tally.call(this, k, f);
          pass = '';
        };
        Mesh.prototype.draw = function (vao, n, lod) {
          const k = pass + ' ' + (names.get(this) || 'ground') + (lod && this.k2 ? ' lod' : ''),
            e = (by[k] = by[k] || { tris: 0, draws: 0, inst: 0, each: (lod && this.k2 ? this.k2 : this.k) / 3, coarse: this.k2 ? this.k2 / 3 : 0 });
          e.tris += e.each * (n || 1);
          e.inst += n || 1;
          e.draws++;
          return draw.call(this, vao, n, lod);
        };
        step(1);
        view();
        Mesh.prototype.draw = draw;
        R.tally = tally;
        by = Object.entries(by).sort((a, b) => b[1].tris - a[1].tris).map(([k, e]) => [k, round(e.tris), e.draws, e.inst, e.each, e.coarse]);
      }
      // timings
      const soft = [], js = [];
      for (let i = 0; i < frames; i++) {
        sync();
        const a = performance.now();
        step(1);
        const b = performance.now();
        view();
        const c = performance.now();
        sync();
        soft.push(performance.now() - c);
        js.push([b - a, c - b]);
      }
      const mid = l => l.slice().sort((x, y) => x - y)[l.length >> 1];
      let png = '';
      if (shot) {
        view();
        png = App.cv.toDataURL('image/png');
      }
      // a run through the region: what every pass costs on the way, the sea's shadow map above all
      let went = null;
      if (walk) {
        const read = Input.read, n = round(walk * 60), from = G.player.pos.slice(), sum = {}, peak = {};
        let jobs = 0, busy = 0, had = false;
        for (const k in R.cost) (sum[k] = [0, 0]), (peak[k] = [0, 0]);
        Input.read = () => ({ mag: 1, yaw: heading, run: true, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 });
        gl.enable(gl.RASTERIZER_DISCARD);
        for (let i = 0; i < n; i++) {
          step(1);
          view();
          if (i % 10 === 9) await new Promise(r => setTimeout(r));
          for (const k in sum) for (let j = 0; j < 2; j++) (sum[k][j] += R.cost[k][j]), (peak[k][j] = max(peak[k][j], R.cost[k][j]));
          if (R.cost.sea[0] > 0) busy++;
          if (R.sea.job && !had) jobs++;
          had = !!R.sea.job;
        }
        gl.disable(gl.RASTERIZER_DISCARD);
        Input.read = read;
        for (const k in sum) sum[k] = sum[k].map(v => round(v / n));
        went = { secs: walk, metres: +vdist(from, G.player.pos).toFixed(1), jobs, busy, avg: sum, peak };
      }
      return {
        region: G.region,
        tier,
        picture: [R.main.w, R.main.h],
        shown: [R.comp.w, R.comp.h],
        canvas: [App.cv.width, App.cv.height],
        tris: Object.fromEntries(Object.entries(cost).map(([k, v]) => [k, v[0]])),
        draws: Object.fromEntries(Object.entries(cost).map(([k, v]) => [k, v[1]])),
        gl: Object.values(calls).reduce((s, n) => s + n, 0),
        glTop: Object.entries(calls).sort((x, y) => y[1] - x[1]).slice(0, 8),
        js: { update: +mid(js.map(x => x[0])).toFixed(2), render: +mid(js.map(x => x[1])).toFixed(2) },
        soft: +mid(soft).toFixed(0),
        softAll: soft.map(x => +x.toFixed(0)),
        err: App.err || gl.getError() || 0,
        walk: went || undefined,
        meshes: by,
        eval: code ? (0, eval)(code) : undefined,
        png,
      };
    },
    { tier, region, frames, shot, meshes, turn, code, walk, heading, up, level, two },
  );
  if (pageShot) {
    await page.waitForTimeout(2500); // the title fades by the clock, not by the game's steps
    await page.screenshot({ path: pageShot });
  }
  if (shot) fs.writeFileSync(shot, Buffer.from(out.png.split(',')[1], 'base64'));
  delete out.png;
  if (out.meshes) {
    console.log('pass mesh: triangles, draws, instances, triangles each, coarse triangles each (0: no second level)');
    for (const m of out.meshes) console.log(' ' + m[0].padEnd(28) + m.slice(1).map(v => String(v).padStart(8)).join(''));
  }
  delete out.meshes;
  if (out.eval !== undefined) console.log(typeof out.eval === 'string' ? out.eval : JSON.stringify(out.eval));
  delete out.eval;
  if (out.err) failed = true;
  console.log(JSON.stringify(out, null, 1));
} finally {
  await browser.close();
  server.close();
}
if (failed) process.exit(1);
