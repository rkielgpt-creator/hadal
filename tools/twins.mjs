// node tools/twins.mjs shoal:6 kelp:12 parish:8 vents:10 --with change.js [--out shots/twins.png] [--seed 112] [--tier 1] [--n 24] [--crop 0.5] [--root dir]
// The same moment drawn twice: as it is, and with a change. For whoever makes the picture cheaper and says that nobody will see it. In each place somebody plays for so many
// seconds (tests/kit/hands.js), then time stands still and the picture is added up from --n shaken ones, three times: as it was, as it was once more, and changed.
//   --with   files with script, one change after the other, each on top of the last: worked out in the page (await allowed); what one hands back, if it is a function, takes
//            the change back again after the picture
//   --shaders  instead of --with: another version of src/core/shaders.js, whose programs take the place of ours (git show main:src/core/shaders.js > /tmp/old.js)
//   says     how far the changed picture lies from the first one, and beside it how far the second does that has not been changed at all (that much is only the shaking):
//            the mean over all pixels, the 99th of a hundred, and the worst 16 by 16 pixels, in steps of 255; and how long a software card takes for a picture before and after
//   --turn   the eye swings so many degrees from picture to picture, always to the same end, so that what is carried over from the last ones is put to the test as well
//   --out    a picture for each place: before, after and eight times the difference, at the screen's own size; --crop: only so much of the middle of each
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; };
const base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'))), seed = +opt('seed', 112), tier = +opt('tier', 1), n = +opt('n', 24), crop = +opt('crop', 1), out = opt('out', ''), turn = +opt('turn', 0), other = opt('shaders', '');
const change = opt('with', '').split(',').filter(Boolean).map(f => [path.basename(f), fs.readFileSync(f, 'utf8')]), places = A.length ? A : ['shoal:6', 'kelp:12', 'parish:8', 'vents:10'];
if (other) change.push(['other shaders', `const theirs = ${JSON.stringify(fs.readFileSync(other, 'utf8'))}, names = [...theirs.matchAll(/^const ((?:FS|VS)_\\w+) =/gm)].map(m => m[1]), old = new Function(theirs + '\\n;return {' + names.join() + '}')(), ours = (0, eval)('({' + names.filter(n => { try { (0, eval)(n); return true; } catch (e) { return false; } }).join() + '})'), was = [], like = s => { for (const n in ours) if (ours[n] === s) return old[n]; return s; };
for (const [k, p] of Object.entries(R.P)) { if (!p.made) continue; const [v, f, d] = p.made, v2 = like(v), f2 = like(f); if (v2 === v && f2 === f) continue; was.push([k, p]); R.P[k] = new Program(p.name, v2, f2, d); }
for (const [k] of was) R.P[k].check();
return () => { for (const [k, p] of was) R.P[k] = p, (Program.by[p.name] = p); Program.cur = null; };`]);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const page = await browser.newPage({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
page.on('pageerror', e => (bad++, console.error('page error:', (e.stack || e.message).slice(0, 500))));
page.on('console', m => (m.type() === 'error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) && !/404/.test(m.text()) && (bad++, console.error(m.text().slice(0, 1200))));
await page.addInitScript(() => {
  window.TWINS = 1;
  const mm = window.matchMedia;
  window.matchMedia = q => (/pointer: *coarse/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm.call(window, q));
  let s = 351;
  Math.random = () => { let x = (s = (s + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
});
await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
await page.evaluate(async o => {
  window.FORCE_Q = o.tier;
  Opt.v.q = o.tier;
  await App.boot();
  App.qmode = o.tier;
  App.ready = true;
  Input.device('touch');
  G.pause = async () => {};
  window.HANDS = (0, eval)(await (await fetch('tests/kit/hands.js')).text())({ skill: 0.6, clumsy: 0.3, seed: o.seed, size: null });
  gl.enable(gl.RASTERIZER_DISCARD);
  UI.start(true, 0, o.seed);
  await World.regrowing;
  for (let i = 0; i < 520; i++) G.update(1 / 60);
  await App.follow;
  gl.disable(gl.RASTERIZER_DISCARD);
}, { tier, seed });
const shots = [];
for (const p of places) {
  const [region, secs = 6] = p.split(':');
  const r = await page.evaluate(async ({ region, secs, seed, n, change, crop, want, turn }) => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), settle = async () => { while (Work.q.length || Work.waiting || World.jobs.size) await wait(4); };
    gl.enable(gl.RASTERIZER_DISCARD); // nobody looks yet
    if (region === 'shoal' && G.region === 'shoal') G.kindle(G.beacons.find(b => b.id === 'shoal.first')), await G.followCurrent();
    else if (G.region !== region && !(await G.travel(region, { land: true, seed }))) throw Error('no way to ' + region);
    await App.follow;
    await settle();
    for (let i = 0; i < secs * 60; i++) {
      HANDS.frame();
      if (G.player.hp < 60 && !G.player.dead) G.player.hp = G.player.maxHp;
      if (App.paused && !Layer.top) App.paused = false;
      if (!App.paused) App.frame(1 / 60);
      if (i % 2) await wait(0);
    }
    await settle();
    gl.disable(gl.RASTERIZER_DISCARD);
    App.frame(0);
    const one = new Uint8Array(4), done = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); };
    const c2 = document.createElement('canvas'), W = (c2.width = Math.round(852 * 1.5)), H = (c2.height = Math.round(393 * 1.5)), g = c2.getContext('2d', { willReadFrequently: true });
    const cam = R.cam, eye = cam.pos.slice(), dir = cam.fwd.slice(), fov = cam.fov, wide = cam.P[5] / cam.P[0];
    const face = k => { if (!turn) return; const a = (k * turn * PI) / 180; R.setCamera(eye, [eye[0] + dir[0] * cos(a) + dir[2] * sin(a), eye[1] + dir[1], eye[2] + dir[2] * cos(a) - dir[0] * sin(a)], [0, 1, 0], fov, wide); };
    // the picture as it stands after so many: read at one and a half pixels to a point, which is finer than what is drawn
    const take = () => {
      const T = [];
      for (let i = 0; i < n; i++) { face(n - i); const t = performance.now(); R.render(G.player.pos); done(); T.push(performance.now() - t); }
      face(0);
      R.render(G.player.pos);
      g.drawImage(App.cv, 0, 0, W, H);
      T.sort((a, b) => a - b);
      return { d: g.getImageData(0, 0, W, H).data, ms: T[T.length >> 1] };
    };
    const apart = (a, b) => {
      const hist = new Uint32Array(256), tw = W >> 4, th = H >> 4, tile = new Float64Array(tw * th);
      let sum = 0;
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); sum += d; hist[d]++; if (x >> 4 < tw && y >> 4 < th) tile[(y >> 4) * tw + (x >> 4)] += d / 256; }
      let q = 0, k = 255;
      for (; k > 0 && q < W * H * 0.01; k--) q += hist[k];
      return [sum / (W * H), k, Math.max(...tile)];
    };
    take();
    const a = take(), still = take(), says = [], pics = [], back = [];
    for (const [name, code] of change) { const f = await (0, eval)('(async()=>{' + code + '\n})()'); if (typeof f === 'function') back.push(f); take(); const b = take(); says.push([name, ...apart(a.d, b.d), b.ms]); pics.push(b.d); }
    for (const f of back.reverse()) await f();
    let png = null;
    if (want) {
      const cw = Math.round(W * crop), ch = Math.round(H * crop), x0 = (W - cw) >> 1, y0 = (H - ch) >> 1, all = document.createElement('canvas');
      all.width = cw;
      all.height = ch * (1 + pics.length * 2);
      const o = all.getContext('2d'), put = (d, k) => o.putImageData(new ImageData(new Uint8ClampedArray(d), W, H), -x0, k * ch - y0, x0, y0, cw, ch);
      put(a.d, 0);
      pics.forEach((b, i) => { put(b, 1 + i * 2); const d = new Uint8ClampedArray(b.length); for (let k = 0; k < b.length; k += 4) { for (let e = 0; e < 3; e++) d[k + e] = Math.abs(a.d[k + e] - b[k + e]) * 8; d[k + 3] = 255; } put(d, 2 + i * 2); });
      png = all.toDataURL('image/png');
    }
    return { still: [...apart(a.d, still.d), still.ms], ms: a.ms, says, png, foes: G.foes.filter(f => !f.far && !f.dead).length, at: G.player.pos.map(v => +v.toFixed(1)).join(' '), err: App.err || gl.getError() || 0 };
  }, { region, secs: +secs, seed, n, change, crop, want: !!out, turn });
  const f = v => v.map((x, i) => x.toFixed(i ? 0 : 2)).join(' / ');
  console.log(`${p} (at ${r.at}, ${r.foes} foes): the same again ${f(r.still.slice(0, 3))}, ${r.ms.toFixed(0)} ms a picture` + (r.err ? ' ERROR ' + r.err : ''));
  for (const [name, a, b, c, ms] of r.says) console.log(`   ${name.padEnd(22)} apart ${f([a, b, c])}, ${ms.toFixed(0)} ms (${((ms / ((r.ms + r.still[3]) / 2) - 1) * 100).toFixed(0)}%)`);
  if (r.err) bad++;
  if (out) { const file = places.length > 1 ? out.replace(/(\.\w+)$/, '_' + region + '$1') : out; fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true }); fs.writeFileSync(file, Buffer.from(r.png.split(',')[1], 'base64')); shots.push(file); }
}
await browser.close();
server.close();
process.exit(bad ? 1 : 0);
