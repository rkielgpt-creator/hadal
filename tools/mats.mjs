// node tools/mats.mjs out/        the materials as the card paints them at the level of phones (src/core/textures.js), every layer with all its levels, as raw RGBA: out/<layer>.raw
// and out/names.json. tools/astc.py presses them from there
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), out = process.argv[2], base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
const o = await page.evaluate(async () => {
  window.FORCE_Q = 1;
  Opt.v.q = 1;
  window.NO_PRESSED = 1;
  await App.boot();
  return { size: TEX.det.w, names: LAYERS };
});
fs.mkdirSync(out, { recursive: true });
for (let i = 0; i < o.names.length; i++) {
  const s = await page.evaluate(i => {
    const L = [], f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    for (let l = 0, m = TEX.det.w; ; l++, m = max(1, m >> 1)) {
      const u = new Uint8Array(m * m * 4);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, TEX.det.t, l, i);
      gl.readPixels(0, 0, m, m, gl.RGBA, gl.UNSIGNED_BYTE, u);
      L.push(u);
      if (m === 1) break;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    let s = '';
    for (const u of L) for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode(...u.subarray(k, k + 32768));
    return btoa(s);
  }, i);
  fs.writeFileSync(path.join(out, String(i).padStart(2, '0') + '.raw'), Buffer.from(s, 'base64'));
}
fs.writeFileSync(path.join(out, 'names.json'), JSON.stringify(o));
await browser.close();
server.close();
