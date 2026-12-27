// node tools/sharp.mjs [region] --cfg '{"today":{},"up":{"scaleMul":0.66,"outMul":1}}' [--case still,turn,run,fight] [--ref 24] [--out dir] [--tier 1] [--size 844x390] [--dpr 3]
// How good is the picture? Several ways of making it (--cfg: fields laid on R; px is the tier's pixel count) are given the SAME
// moments of the game, frame for frame, each with its own buffers and history, and each is held against a reference: the frozen
// moment drawn at the full size of the screen --ref times, shaken to a different place within the pixel each time, and averaged.
// Run python3 tools/prepare.py and python3 tools/manifest.py first.
//
// The cases (camera and game are the same every run; the Shoal's fish are not quite):
//   still   16 frames after a cut, camera at rest (the world still sways and breathes)
//   turn    the camera swings 0.7 degrees a frame for 24 frames
//   run     the hero runs for 30 frames, the camera following
//   fight   a hollow in front of him, three blows, blood and sparks
// What it reports for every way and case, all against the reference, in 8-bit steps of the finished picture:
//   rmse    root mean square error (lower is better)        psnr  the same in dB
//   edge    how much edge the picture holds beside the reference's (1 = as sharp; less = softer; more = harsher or noisy)
//   flick   mean change between the last two frames (shimmer; read it beside the other ways', the world moves too)
//   px      pixels shaded in the main pass, and the pixels of the picture gathered from them
// Measured in headless Chromium on a software GPU. The numbers compare two ways on the same frames; they are not a phone's.
// Pictures go to --out as case-way.png, with case-ref.png beside them.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = process.argv.slice(2);
const opt = (k, d) => {
  const i = A.indexOf('--' + k);
  return i < 0 ? d : A.splice(i, 2)[1];
};
const tier = +opt('tier', 1), refN = +opt('ref', 24), out = opt('out', ''), dpr = +opt('dpr', 3);
const cfgs = JSON.parse(opt('cfg', '{"today":{}}')), cases = opt('case', 'still').split(',');
const [width, height] = opt('size', '844x390').split('x').map(Number);
const region = A[0] || '';
if (out) fs.mkdirSync(out, { recursive: true });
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
  await page.exposeFunction('keep', (name, url) => {
    if (out) fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  });
  await page.exposeFunction('say', s => console.error(s));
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
  const res = await page.evaluate(
    async ({ tier, region, cfgs, cases, refN }) => {
      window.FORCE_Q = tier;
      Opt.v.q = tier;
      Opt.v.shake = 0;
      Snd.init = () => {};
      const px = QUALITY[tier].px;
      QUALITY[tier].px = 2e4;
      await App.boot();
      App.qmode = tier;
      const step = n => {
        for (let i = 0; i < n; i++) G.update(1 / 60);
      };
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
      for (let i = 0; i < 40; i++) {
        step(1);
        R.render(G.focus || G.player.pos);
      }
      // ── every way keeps its own buffers, history and memory of where things were
      const KEYS = ['main', 'comp', 'lit_', 'ldr', 'hisA', 'hisB', 'chain', 'occ', 'vol', 'vol2', 'refl', 'dual', 'both', 'onlyColor', 'up', 'hisOk', '_pVP', '_pE', '_pF', 'scaleMul', 'outMul', 'upK', 'UP', 'UQ', 'mipK', 'noTaa', 'masked', '_rf', 'two'];
      const take = c => KEYS.forEach(k => (c[k] = R[k])), give = c => (KEYS.forEach(k => (R[k] = c[k])), (R.Q.px = c.px));
      const first = {};
      take(first);
      const make = (name, o) => {
        for (const k of KEYS.slice(0, 11)) R[k] = null;
        R.chain = [];
        Object.assign(R, { scaleMul: 1, outMul: 0, upK: [1, 1], UP: first.UP, UQ: first.UQ, mipK: first.mipK, noTaa: 0, two: 0, hisOk: 0, _pVP: null }, o);
        R.Q.px = o.px || px;
        delete R.px;
        R.resize(R.cw, R.ch);
        const c = { name, px: R.Q.px };
        take(c);
        return c;
      };
      const ways = Object.entries(cfgs).map(([k, o]) => make(k, o)), ref = make('ref', { px: 1e9, noTaa: 1, two: 1 }); // two: the reference is the graded picture before FXAA and sharpening (R.ldr)
      let cur = '', fresh = true, shot = 0;
      const follow = R.follow, shake = R.shake;
      R.follow = function (a) {
        const m = a._pms || (a._pms = {});
        a._pm = m[cur];
        const id = follow.call(this, a);
        m[cur] = a._pm;
        return id;
      };
      // the sea, the ripples and the glow take one step for every picture: let them take it once for each moment of the game
      for (const k of ['ripples', 'stepGround', 'stepGlow']) {
        const f = R[k];
        if (f) R[k] = function (...a) { if (fresh) return f.apply(this, a); };
      }
      const ha = (n, b) => {
        let f = 1, r = 0;
        for (; n > 0; n = floor(n / b)) r += (f /= b) * (n % b);
        return r;
      };
      R.shake = function (c) {
        if (cur !== 'ref') return shake.call(this, c);
        const J = (this._J = this._J || { VP: null, I: null, x: 0, y: 0 }), P = c.P.slice();
        J.x = (ha(shot + 1, 2) - 0.5) / this.main.w;
        J.y = (ha(shot + 1, 3) - 0.5) / this.main.h;
        P[8] -= 2 * J.x;
        P[9] -= 2 * J.y;
        J.VP = m4mul(P, c.V);
        J.I = m4inv(J.VP);
        this.frm = (shot % 8) * 0.618;
        return J;
      };
      const W = R.cw, H = R.ch, raw = new Uint8Array(W * H * 4);
      const draw = c => {
        const f = R.frame;
        give(c);
        cur = c.name;
        R.render(G.focus || G.player.pos);
        take(c);
        return f;
      };
      // a way's picture as the page shows it: the canvas is as large as the shown picture, and is stretched over the full size (bilinear, as a compositor does)
      const cv3 = document.createElement('canvas'), g3 = cv3.getContext('2d', { willReadFrequently: true });
      cv3.width = W;
      cv3.height = H;
      g3.imageSmoothingQuality = 'low';
      const fit = c => {
        if (App.cv.width !== c.comp.w) App.cv.width = c.comp.w;
        if (App.cv.height !== c.comp.h) App.cv.height = c.comp.h;
      };
      const grab = () => {
        g3.drawImage(App.cv, 0, 0, W, H);
        const d = g3.getImageData(0, 0, W, H).data, o = new Uint8Array(W * H * 4);
        for (let y = 0; y < H; y++) o.set(d.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
        return o;
      };
      const cv2 = document.createElement('canvas'), g2 = cv2.getContext('2d');
      cv2.width = W;
      cv2.height = H;
      const png = async (name, d) => {
        const im = g2.createImageData(W, H);
        for (let y = 0; y < H; y++) im.data.set(d.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
        for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
        g2.putImageData(im, 0, 0);
        await keep(name, cv2.toDataURL('image/png'));
      };
      // every way draws the moment; the frame counter is the same for all of them
      const frame = (move, last) => {
        if (move) move();
        step(1);
        const f = R.frame, got = [];
        fresh = true;
        for (const c of ways) {
          R.frame = f;
          if (last) fit(c);
          draw(c);
          fresh = false;
          if (last) got.push(grab());
        }
        return got;
      };
      const truth = () => {
        const sum = new Float64Array(W * H * 4), f = R.frame;
        fresh = false;
        const t = performance.now();
        for (shot = 0; shot < refN; shot++) {
          draw(ref);
          gl.bindFramebuffer(gl.FRAMEBUFFER, ref.ldr.f);
          gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, raw);
          for (let i = 0; i < sum.length; i++) sum[i] += raw[i];
        }
        R.frame = f;
        const d = new Uint8Array(W * H * 4);
        for (let i = 0; i < d.length; i++) d[i] = round(sum[i] / refN);
        return [d, (performance.now() - t) / refN];
      };
      const lum = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const edge = d => {
        let s = 0;
        for (let y = 1; y < H - 1; y += 1)
          for (let x = 1; x < W - 1; x += 1) {
            const i = (y * W + x) * 4;
            s += abs(lum(d, i + 4) - lum(d, i - 4)) + abs(lum(d, i + W * 4) - lum(d, i - W * 4));
          }
        return s / (W * H);
      };
      const I = { mag: 0, yaw: 0, run: false, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 };
      const read = Input.read, p = G.player;
      const CASES = {
        still: { n: 16, cut: 1 },
        turn: { n: 24, move: () => (G.cam.yaw += 0.7 * PI / 180) },
        run: {
          n: 30,
          start() {
            Input.read = () => ({ ...I });
            I.mag = 1;
            I.run = true;
            I.yaw = p.yaw + 0.5;
          },
          end() {
            I.mag = 0;
            Input.read = read;
          },
        },
        fight: {
          n: 34,
          async start() {
            G.clearFoes();
            const a = p.yaw;
            this.f = await G.spawnFoe('hollow', { x: p.pos[0] + sin(a) * 1.7, z: p.pos[2] + cos(a) * 1.7, yaw: a + PI });
            for (let i = 0; i < 20; i++) frame();
            this.i = 0;
          },
          move() {
            const f = this.f, i = this.i++;
            if (i % 11 === 0) p.start('L1');
            if (i % 11 === 6 && !f.dead) f.hurt(6, 2, { p: f.core(), dir: [sin(p.yaw), 0, cos(p.yaw)], swing: [cos(p.yaw), 0.3, -sin(p.yaw)] });
          },
        },
      };
      const rows = [];
      for (const name of cases) {
        const C = CASES[name];
        if (!C) throw Error('no case ' + name);
        if (C.start) await C.start();
        if (C.cut) for (const c of ways) c.hisOk = 0;
        const t0 = performance.now();
        let a, b;
        for (let i = 0; i < C.n; i++) {
          const g = frame(C.move && (() => C.move()), i >= C.n - 2);
          if (i === C.n - 2) a = g;
          else if (i === C.n - 1) b = g;
        }
        const ms = (performance.now() - t0) / C.n;
        const [T, refMs] = truth();
        if (C.end) C.end();
        const eT = edge(T);
        await png(name + '-ref', T);
        for (let k = 0; k < ways.length; k++) {
          const d = b[k], q = a[k];
          let se = 0, fl = 0;
          for (let i = 0; i < d.length; i += 4) {
            for (let j = 0; j < 3; j++) se += (d[i + j] - T[i + j]) ** 2;
            fl += abs(lum(d, i) - lum(q, i));
          }
          const rmse = sqrt(se / (W * H * 3)), c = ways[k];
          rows.push({ case: name, way: c.name, rmse: +rmse.toFixed(3), psnr: +(20 * Math.log10(255 / rmse)).toFixed(2), edge: +(edge(d) / eT).toFixed(3), flick: +(fl / (W * H)).toFixed(3), px: [c.main.w * c.main.h, c.comp.w * c.comp.h], size: [c.main.w, c.main.h, c.comp.w, c.comp.h] });
          await png(name + '-' + c.name, d);
        }
        await say(name + ': ' + ms.toFixed(0) + ' ms a frame for all ways, reference ' + refMs.toFixed(0) + ' ms a shot');
      }
      // software time of each way alone, finished frames
      const one = new Uint8Array(4), soft = {};
      for (const c of ways) {
        const t = [];
        for (let i = 0; i < 4; i++) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
          const s = performance.now();
          fresh = true;
          draw(c);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
          if (i) t.push(performance.now() - s);
        }
        soft[c.name] = round(t.sort((x, y) => x - y)[1]);
      }
      return { region: G.region, canvas: [W, H], rows, soft, err: App.err || gl.getError() || 0 };
    },
    { tier, region, cfgs, cases, refN },
  );
  if (res.err) failed = true;
  console.log('region ' + res.region + ', canvas ' + res.canvas.join('x') + ', software ms a frame: ' + JSON.stringify(res.soft));
  console.log('case   way          rmse   psnr   edge  flick   drawn -> shown');
  for (const r of res.rows) console.log(r.case.padEnd(7) + r.way.padEnd(12) + String(r.rmse).padStart(6) + String(r.psnr).padStart(7) + String(r.edge).padStart(7) + String(r.flick).padStart(7) + '   ' + r.size[0] + 'x' + r.size[1] + ' -> ' + r.size[2] + 'x' + r.size[3]);
  if (out) fs.writeFileSync(path.join(out, 'sharp-' + (res.region || 'shoal') + '.json'), JSON.stringify(res, null, 1));
} finally {
  await browser.close();
  server.close();
}
if (failed) process.exit(1);
