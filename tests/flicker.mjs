// node tests/flicker.mjs [--tier 0,1,2] [--who hollow,hound] [--n 12] [--laid 1] [--webkit] [--angle metal] [--out shots/flicker.png] [--root dir] [--all 1]
// Nothing that has been struck may flicker. Four things are looked at, on every level, 1 and 2 also without a history (R.noTaa):
//   laid    after a blow, with blood in the air and dripping: a small light that never changes stands beside the body, and has to be as bright in every picture.
//           (On Low all that is laid over the picture went out for as long as a drop was in the air, up to 0.10.2: the blood's own picture was still bound.)
//   refused no call of any picture is turned down by the card
//   grain   without a history: the same moment sixteen times, each moved by another part of one point. How far a point strays from its own mean is how much it will twinkle
//           as soon as the body or the eye moves at all: what is finer than a point, or too bright for its size, comes and goes. Measured where the wounds are, against the
//           same points of the same body before it was struck
//   still   with a history: nothing moves at all, only the renderer's own shake
//   30      the eye stands still and the clock runs: what lives in a wound (strands, runs, drops)
//   alive   it lives on after some blows, and knows of nobody; the eye goes with it. How much every patch of it jumps to and fro in brightness from picture to picture, and
//           how much all of it does at once, for three seconds, against the same before it was struck: whoever flashes, pulses or blinks because he has been hurt is found here
// And no number that is none may be anywhere in the picture. What is drawn is a piece of a phone's screen, with points as large as they are there.
//   --laid 1  only the first two, a minute for each level; --n how many pictures in a row the others take
//   --case grain --d 2.6,7 --k 1,8  only this, from so far away, after so many blows
//   --try file  script that hands back { name: function, … }: the struck body is measured once after each of them (another shader, a setting), all in the same pose
//   --webkit  in WebKit (. tools/webkit.sh first); --angle  which of Chrome's ways to the card (metal on a Mac)
//   --out     for the worst case of each level: three pictures in a row and eight times what changed; --all 1: a line for every case, not only for those that fail
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; };
const wk = A.includes('--webkit') && A.splice(A.indexOf('--webkit'), 1), all = !!opt('all', ''), out = opt('out', ''), angle = opt('angle', 'swiftshader'), n = +opt('n', 12), short = !!opt('laid', ''), attempt = opt('try', ''), pick = { how: opt('case', ''), d: opt('d', '2.6,7').split(',').map(Number), k: opt('k', '1,8').split(',').map(Number) };
const size = [360, 280], full = [852, 393]; // the piece that is drawn, and the screen it is a piece of
const tiers = opt('tier', '0,1,2').split(',').map(Number), who = opt('who', 'hollow').split(','), base = path.resolve(opt('root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')));
const pw = wk ? createRequire('/tmp/wk/x.js')('playwright') : createRequire(import.meta.url)('playwright');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(base + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return void r.writeHead(404).end();
  r.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = wk ? await pw.webkit.launch() : await pw.chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=' + angle, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const wrong = (...l) => (bad++, console.log('NOT RIGHT', ...l));
for (const tier of tiers) {
  const page = await browser.newPage({ viewport: { width: size[0], height: size[1] }, hasTouch: true, ...(wk ? {} : { isMobile: true }), deviceScaleFactor: 3 }), told = new Map();
  page.on('pageerror', e => wrong('page error:', (e.stack || e.message).slice(0, 500)));
  page.on('console', m => { if ((m.type() === 'error' || /GL_INVALID|WebGL: INVALID/.test(m.text())) && !/404/.test(m.text())) { const k = m.text().replace(/0x\w+/g, '').slice(0, 300); told.set(k, (told.get(k) || 0) + 1); } });
  await page.addInitScript(() => {
    const mm = window.matchMedia;
    window.matchMedia = q => (/pointer: *coarse/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm.call(window, q));
    let s = 351;
    Math.random = () => { let x = (s = (s + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/dev.html?manual');
  const card = await page.evaluate(async ([tier, part]) => {
    window.FORCE_Q = tier;
    QUALITY[tier].px *= part;
    Opt.v.q = tier;
    await App.boot();
    App.qmode = tier;
    App.ready = true;
    Input.device('touch');
    G.pause = async () => {};
    gl.enable(gl.RASTERIZER_DISCARD);
    UI.start(true, 0, 112);
    await World.regrowing;
    for (let i = 0; i < 520; i++) G.update(1 / 60);
    await App.follow;
    gl.disable(gl.RASTERIZER_DISCARD);
    const x = gl.getExtension('WEBGL_debug_renderer_info');
    return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : '';
  }, [tier, (size[0] * size[1]) / (full[0] * full[1])]);
  if (tier === tiers[0]) console.log('on ' + card);
  for (const id of who) {
    const r = await page.evaluate(async ({ id, n, tier, want, tall, short, pick, code }) => {
      const wait = ms => new Promise(r => setTimeout(r, ms)), run = (k, dt = 1 / 60) => { for (let i = 0; i < k; i++) G.update(dt); };
      G.clearFoes();
      G.veils = () => {};
      const p = G.player, at = p.pos.slice(), y0 = p.yaw;
      p.maxHp = p.hp = 1e6;
      p.inv = 1e9;
      const f = await G.spawnFoe(id, { x: at[0] + Math.sin(y0) * 1.6, z: at[2] + Math.cos(y0) * 1.6, yaw: y0 + Math.PI, guest: true, trait: false, seed: 5 });
      for (let i = 0; i < 400 && !(f.hides && f.hides.length); i++) run(2), await wait(3);
      f.dormant = false;
      f.maxHp = f.hp = 1e6;
      f.stanceMax = 1e9;
      Wounds.batter = () => {}; // (sores come by chance and are paint)
      run(30);
      f.update = () => {}; // it holds this pose from here on
      G.unlock();
      G.noAuto = true;
      const c = f.core(), fw = vnorm([at[0] - f.pos[0], 0, at[2] - f.pos[2]]), sd = [fw[2], 0, -fw[0]], ground = World.height(f.pos[0], f.pos[2]);
      // he himself, his lamp and his shadow are somewhere else
      G.put({ p: [f.pos[0] + fw[0] * 11 + sd[0] * 3, at[1], f.pos[2] + fw[2] * 11 + sd[2] * 3], yaw: 0 });
      run(4);
      p.update = () => {};
      const fov = 2 * Math.atan(Math.tan(0.4) * tall);
      let E = null, L = null, D = 1;
      const eye = d => {
        D = d;
        E = [c[0] + fw[0] * d + sd[0] * d * 0.15, max(ground, World.height(c[0] + fw[0] * d, c[2] + fw[2] * d)) + 1.2 + d * 0.08, c[2] + fw[2] * d + sd[2] * d * 0.15];
        L = [c[0], c[1] + 0.05, c[2]];
        G.cine = { t: 0, d: 1e9, f: () => ({ p: E, l: L, f: fov }) };
        G.trauma = 0;
        run(6);
      };
      const W = App.cv.width, H = App.cv.height, buf = [new Uint8Array(W * H * 4), new Uint8Array(W * H * 4)];
      const shot = b => {
        R.render(f.pos);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b);
        return b;
      };
      // → the mean picture, and for every point how much it changes from one picture to the next, on an average
      const look = (how, bare, keep) => {
        R.noTaa = bare;
        R.half = tier === 0;
        let k = 0;
        const next = b => {
          if (how === '30') G.update(1 / 30);
          else {
            const c = R.setCamera(E, L, [0, 1, 0], fov, W / H);
            if (how === 'grain') {
              c.P[8] -= (2 * (((k & 3) + 0.5) / 4 - 0.5)) / R.main.w;
              c.P[9] -= (2 * (((k >> 2) + 0.5) / 4 - 0.5)) / R.main.h;
              c.VP = m4mul(c.P, c.V);
              c.I = m4inv(c.VP);
              k = (k + 1) & 15;
            }
          }
          return shot(b);
        };
        for (let i = R.hisA && !bare ? 12 : 2; i > 0; i--) next(buf[0]);
        const mean = new Float32Array(W * H), way = new Float32Array(W * H), pics = [];
        if (how === 'grain') {
          k = 0;
          const sum = new Float32Array(W * H * 3), sq = new Float32Array(W * H * 3);
          for (let i = 0; i < 16; i++) {
            const b = next(buf[0]);
            if (keep && i < 3) pics.push(b.slice());
            for (let i = 0, j = 0, q = 0; i < W * H; i++, j += 4) for (let e = 0; e < 3; e++, q++) (sum[q] += b[j + e]), (sq[q] += b[j + e] * b[j + e]);
          }
          for (let i = 0, q = 0; i < W * H; i++) for (let e = 0; e < 3; e++, q++) {
            const m = sum[q] / 16;
            mean[i] += m / 3;
            way[i] = max(way[i], Math.sqrt(max(0, sq[q] / 16 - m * m)));
          }
          R.noTaa = false;
          return { mean, way, pics };
        }
        for (let i = 0; i < n; i++) {
          const a = buf[i & 1], b = next(buf[(i + 1) & 1]);
          if (keep && i < 3) pics.push(b.slice());
          for (let i = 0, j = 0; i < W * H; i++, j += 4) {
            way[i] += max(abs(a[j] - b[j]), abs(a[j + 1] - b[j + 1]), abs(a[j + 2] - b[j + 2])) / n;
            mean[i] += (b[j] + b[j + 1] + b[j + 2]) / 3 / n;
          }
        }
        R.noTaa = false;
        return { mean, way, pics };
      };
      // numbers that are none, in the picture as it was drawn and in what was added up
      const nan = () => {
        let k = 0;
        for (const t of [R.main, R.comp, R.hisA]) {
          if (!t || !caps.float) continue;
          gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
          const d = new Float32Array(t.w * t.h * 4);
          gl.readPixels(0, 0, t.w, t.h, gl.RGBA, gl.FLOAT, d);
          for (let i = 0; i < d.length; i++) if (!(abs(d[i]) < 65000)) k++;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return k;
      };
      // blows across the side that is seen, each along its own line
      const slash = i => {
        const u = (i * 0.618) % 1, up = lerp(-0.42, 0.42, u), a = (i % 2 ? 1 : -1) * (0.25 + 0.5 * ((i * 0.37) % 1)), q = [c[0], c[1] + up * 0.9, c[2]], w = 0.75,
          at_ = s => vadd(q, vadd(vmul(sd, s * w * Math.cos(a)), [0, s * w * Math.sin(a), 0])), P0 = at_(-1), P1 = at_(1), into = vmul(fw, -1), N = 6;
        for (let k = 0; k < N; k++) {
          const A0 = vlerp(P0, P1, k / N), B0 = vlerp(P0, P1, (k + 1) / N), e = { who: p, a0: vmad(A0, into, -1.1), b0: vmad(A0, into, 0.16), a1: vmad(B0, into, -1.1), b1: vmad(B0, into, 0.16), kind: 'cut', power: 1, ed: [0, 1, 0], dt: 0.05 / N, dent: 0, dentR: 0.13, blade: s => vlerp(vmad(B0, into, -1.1), vmad(B0, into, 0.16), s) };
          Wounds.swing(e);
          if (!k) f.hurt(1, 1, { p: q, dir: into, swing: vnorm(vsub(P1, P0)), by: p, heavy: false });
          Wounds.still(1 / 60);
        }
        Wounds.finish();
        Wounds.swing(null);
        G.stop = 0;
        G.slowT = 0;
      };
      const cases = [...(R.hisA ? [['still', false]] : []), ['grain', true], ['30', false], ['alive', false]].filter(c => !pick.how || c[0] === pick.how), far = short ? [] : pick.d, before = {}, rows = [];
      if (pick.how === 'alive') far.length = 0;
      const box = {}; // how much of the picture the creature takes up, before it is hurt
      for (const d of far) {
        eye(d);
        for (const [how, bare] of cases) if (how !== 'alive') before[d + how + bare] = look(how, bare);
        const B = (box[d] = [1e9, 1e9, -1e9, -1e9]);
        for (const a of f.acts || [f.act]) {
          const q = a && a.skin && PoseBounds.box(a);
          if (q) for (let i = 0; i < 8; i++) { const v = m4pt(R.cam.VP, [q[i & 1 ? 3 : 0], q[i & 2 ? 4 : 1], q[i & 4 ? 5 : 2]]); B[0] = min(B[0], v[0]); B[1] = min(B[1], v[1]); B[2] = max(B[2], v[0]); B[3] = max(B[3], v[1]); }
        }
      }
      // the same with nothing of the creature in it
      const without = go => {
        const L = new Set([...(f.acts || []), f.act, ...f.hides.map(h => h.act)].filter(a => a && !a.hide)), T = Tissue.draw;
        for (const a of L) a.hide = true;
        Tissue.draw = () => {};
        const r = go();
        for (const a of L) a.hide = false;
        Tissue.draw = T;
        return r;
      };
      let struck = 0, worst = null;
      const tried = [];
      const laid = [];
      for (const k of short ? [1] : pick.how === 'alive' ? [] : pick.k) {
        for (; struck < k; struck++) {
          slash(struck);
          if (struck || pick.how) { run(4); continue; }
          // a light that never changes, up beside its head: in every one of the pictures after the first blow it is as bright as in the first
          eye(2.6);
          for (const bare of tier ? [false, true] : [false]) {
            R.noTaa = bare;
            if (bare) slash(0);
            const g = { p: vadd(c, vadd([0, 0.4, 0], vmul(sd, 0.8))), s: 0.06, c: [6, 6, 6] }, m = m4pt(R.cam.VP, g.p), x = ((m[0] * 0.5 + 0.5) * W) | 0, y = ((m[1] * 0.5 + 0.5) * H) | 0, b4 = new Uint8Array(4), v = [];
            let drops = 0;
            for (let i = 0; i < 45; i++) {
              G.update(1 / 30);
              FX.glows.push(g);
              if (Spill.n || Spill.sheets.length) drops++;
              R.render(f.pos);
              gl.bindFramebuffer(gl.FRAMEBUFFER, null);
              gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b4);
              v.push(b4[1]);
            }
            laid.push({ bare, lo: Math.min(...v), hi: Math.max(...v), out: v.filter(q => q < Math.max(...v) * 0.75).length, of: v.length, drops });
            R.noTaa = false;
          }
        }
        if (short) break;
        const tries = code ? await (0, eval)('(async()=>{' + code + '\n})()') : { '': () => 0 };
        for (let i = 0; i < 40; i++) run(3), await wait(1); // what grows out of it is made a piece at a time
        const count = f.hides.reduce((s, h) => s + h.w.filter(w => w.on).length, 0);
        for (const [attempt, go] of Object.entries(tries)) for (const d of far) {
          await go();
          eye(d);
          for (const [how, bare] of cases) {
            if (how === 'alive') continue;
            const b = before[d + how + bare], a = look(how, bare, want), one = () => ((R.noTaa = true), R.setCamera(E, L, [0, 1, 0], fov, W / H), shot(new Uint8Array(W * H * 4))), its = one(), rest = without(one);
            R.noTaa = false;
            // where the wounds are: what looks another than before, as blocks of eight points
            const bw = W >> 3, bh = H >> 3, seen = new Float32Array(bw * bh), his = new Float32Array(bw * bh), now = new Float32Array(bw * bh), was = new Float32Array(bw * bh);
            for (let y = 0; y < bh * 8; y++) for (let x = 0; x < bw * 8; x++) { const i = y * W + x, j = (y >> 3) * bw + (x >> 3); seen[j] += abs(a.mean[i] - b.mean[i]) / 64; his[j] += (abs(its[i * 4] - rest[i * 4]) + abs(its[i * 4 + 1] - rest[i * 4 + 1]) + abs(its[i * 4 + 2] - rest[i * 4 + 2])) / 192; now[j] += a.way[i] / 64; was[j] += b.way[i] / 64; }
            // (only as far as the creature reaches, and only what is of it: grass and flames beside it have moved as well since then, and are nobody's wound)
            const [u0, v0, u1, v1] = box[d].map((v, i) => ((v * 0.5 + 0.5) * (i & 1 ? H : W)) / 8);
            let m = 0, s0 = 0, s1 = 0, peak = 0, pj = 0;
            for (let j = 0; j < seen.length; j++) if (seen[j] > 3 && his[j] > 3 && j % bw >= u0 - 1 && j % bw <= u1 && j / bw >= v0 - 1 && j / bw <= v1 + 1) { m++; s0 += was[j]; s1 += now[j]; if (now[j] - was[j] > peak) (peak = now[j] - was[j]), (pj = j); }
            const row = { id, count, d, name: how + (attempt && ', ' + attempt), attempt, blocks: m, was: s0 / (m || 1), now: s1 / (m || 1), peak, nan: nan() };
            rows.push(row);
            if (want && attempt && (!tried.length || tried[0].row.d === d)) tried.push({ row, pics: a.pics, way: a.way, x: tried.length ? tried[0].x : (pj % bw) * 8, y: tried.length ? tried[0].y : ((pj / bw) | 0) * 8 });
            else if (want && (!worst || peak > worst.peak)) worst = { peak, row, pics: a.pics, way: a.way, x: (pj % bw) * 8, y: ((pj / bw) | 0) * 8 };
          }
        }
      }
      // ───── alive
      let life = null;
      if (cases.some(c => c[0] === 'alive') && !short) {
        G.removeFoe(f.spot);
        const g = await G.spawnFoe(id, { x: f.pos[0], z: f.pos[2], yaw: y0 + Math.PI, guest: true, trait: false, seed: 5 });
        for (let i = 0; i < 400 && !(g.hides && g.hides.length); i++) run(2), await wait(3);
        g.dormant = false;
        g.maxHp = g.hp = 1e6;
        g.stanceMax = 1e9;
        // it knows of nobody, and stands as it does when nothing is wrong
        const calm = () => {
          if (g.mind && g.mind.sense) (g.mind.sense = () => 0), g.mind.reset && g.mind.reset();
          g.roused = false;
          if (g.kin) g.kin = null;
          if (g.want) g.want.x = g.want.z = g.want.turn = 0;
          if (g.moves && g.clip) g.clip = null;
          if (g.set && g.calm) g.set('calm');
        };
        calm();
        const d = 2.2 + 0.8 * (g.r || 0.5), bw = W >> 3, bh = H >> 3;
        const watch = secs => {
          const L = [], all = [], ring = [];
          let pics = null, top = 0;
          for (let i = 0; i < secs * 30 + 2; i++) {
            G.hp = 1e6;
            const q = g.core();
            G.cine = { t: 0, d: 1e9, f: () => ({ p: [q[0] + fw[0] * d, q[1] + 0.35, q[2] + fw[2] * d], l: q, f: fov }) };
            G.trauma = 0;
            G.update(1 / 30);
            const b = shot(want ? (ring[i % 3] = ring[i % 3] || new Uint8Array(W * H * 4)) : buf[0]), m = new Float32Array(bw * bh);
            for (let y = 0; y < bh * 8; y += 2) for (let x = 0; x < bw * 8; x += 2) { const j = (y * W + x) * 4; m[(y >> 3) * bw + (x >> 3)] += (b[j] + b[j + 1] + b[j + 2]) / 48; }
            L.push(m);
            let s = 0, k = 0;
            for (let y = bh >> 2; y < bh * 0.75; y++) for (let x = Math.floor(bw * 0.35); x < bw * 0.65; x++) (s += m[y * bw + x]), k++;
            all.push(s / k);
            const t = all.length - 1, e = t > 1 ? abs(all[t - 1] - (all[t - 2] + all[t]) / 2) : 0;
            if (want && e > top) (top = e), (pics = [ring[(i + 1) % 3], ring[(i + 2) % 3], ring[i % 3]].map(v => v.slice()));
          }
          // to and fro: how far each picture lies off the middle of the one before and the one after
          let sum = 0, k = 0, most = 0;
          const own = new Float32Array(bw * bh);
          for (let t = 1; t < L.length - 1; t++) for (let y = bh >> 3; y < bh * 0.9; y++) for (let x = Math.floor(bw * 0.25); x < bw * 0.75; x++) { const j = y * bw + x, e = abs(L[t][j] - (L[t - 1][j] + L[t + 1][j]) / 2); own[j] += e / (L.length - 2); sum += e; k++; }
          for (const v of own) most = max(most, v);
          let jump = 0, when = 0;
          for (let t = 1; t < all.length - 1; t++) { const e = abs(all[t] - (all[t - 1] + all[t + 1]) / 2); if (e > jump) (jump = e), (when = t); }
          const mean = all.reduce((a, b) => a + b, 0) / all.length;
          return { fro: sum / k, most, jump, when, mean, all, pics };
        };
        run(60);
        const a = watch(2);
        G.put({ p: vadd(g.pos, vmul(fw, 1.3 + (g.r || 0.4))), yaw: Math.atan2(-fw[0], -fw[2]) });
        delete p.update;
        for (let k = 0; k < 4; k++) {
          p.yaw = yawOf(p.pos, g.pos);
          p.press('atk');
          gl.enable(gl.RASTERIZER_DISCARD);
          run(k === 3 ? 22 : 34);
          gl.disable(gl.RASTERIZER_DISCARD);
        }
        const n = (g.hides || []).reduce((s, h) => s + h.w.filter(w => w.on).length, 0);
        G.put({ p: [g.pos[0] + fw[0] * 11 + sd[0] * 3, at[1], g.pos[2] + fw[2] * 11 + sd[2] * 3], yaw: 0 });
        run(1);
        p.update = () => {};
        for (let i = 0; i < 4; i++) calm(), run(15);
        const b = watch(3);
        life = { a, b, wounds: n, state: g.state };
        if (b.pics) tried.push({ row: { count: n, d, name: 'alive' }, pics: b.pics, way: new Float32Array(W * H), x: W / 2, y: H / 2 }), (tried.all = 1);
        delete a.pics;
        delete b.pics;
        G.removeFoe(g.spot);
      }
      let png = null;
      const list = tried.length ? tried : worst ? [worst] : [];
      if (list.length) {
        const S = tried.all ? 260 : tried.length ? 72 : 150, K = tried.all ? 1 : 3, cv = document.createElement('canvas'), o = (cv.width = S * K * 4, cv.height = S * K * list.length, cv.getContext('2d')), t = document.createElement('canvas');
        t.width = t.height = S;
        const g = t.getContext('2d');
        o.imageSmoothingEnabled = false;
        for (let l = 0; l < list.length; l++) for (let k = 0; k < 4; k++) {
          const worst = list[l], x0 = clamp(worst.x - S / 2, 0, W - S) | 0, y0 = clamp(worst.y - S / 2, 0, H - S) | 0;
          const I = g.createImageData(S, S);
          for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y0 + S - 1 - y) * W + x0 + x, j = (y * S + x) * 4; for (let e = 0; e < 3; e++) I.data[j + e] = k < 3 ? worst.pics[k][i * 4 + e] : worst.way[i] * 8; I.data[j + 3] = 255; }
          g.putImageData(I, 0, 0);
          o.drawImage(t, k * S * K, l * S * K, S * K, S * K);
        }
        png = cv.toDataURL('image/png');
      }
      G.cine = null;
      delete p.update;
      G.put({ p: at, yaw: y0 });
      return { rows, laid, life, png, worst: list.length && list[0].row, size: W + 'x' + H + ' from ' + R.main.w + 'x' + R.main.h, err: App.err || 0 };
    }, { id, n, tier, want: !!out, tall: size[1] / full[1], short, pick, code: attempt && fs.readFileSync(attempt, 'utf8') });
    if (r.err) wrong('ERROR ' + r.err);
    for (const q of r.laid) {
      const s = `level ${tier} ${id}${q.bare ? ', no history' : ''}: a light that never changes was ${q.lo} to ${q.hi} bright in ${q.of} pictures after a blow, too dark in ${q.out} (there was blood in the air in ${q.drops})`;
      if (q.out || q.hi < 60 || !q.drops) wrong(s);
      else if (all) console.log('ok        ' + s);
    }
    if (r.life) {
      const { a, b } = r.life, s = `level ${tier} ${id}, ${r.life.wounds} wounds, alive: a patch jumps by ${b.fro.toFixed(2)} (${a.fro.toFixed(2)} before it was struck), the worst by ${b.most.toFixed(1)} (${a.most.toFixed(1)}), all of it by ${b.jump.toFixed(1)} (${a.jump.toFixed(1)}) in picture ${b.when}, brightness ${b.mean.toFixed(0)} (${a.mean.toFixed(0)})`;
      if (b.jump > a.jump * 2 + 1.5 || b.most > a.most * 2 + 4 || !r.life.wounds) wrong(s + '\n     ' + b.all.map(v => v.toFixed(0)).join(' '));
      else if (all) console.log('ok        ' + s);
    }
    for (const q of r.rows) {
      const no = q.nan > 0 || q.now > q.was * 1.3 + 1 || q.peak > 14, s = `level ${tier} ${q.id}, ${q.count} wounds, ${q.d} m, ${q.name}: a point strays by ${q.now.toFixed(2)}, ${q.was.toFixed(2)} before it was struck; worst place +${q.peak.toFixed(1)}${q.nan ? `; ${q.nan} numbers that are none` : ''}`;
      if (no) wrong(s);
      else if (all) console.log('ok        ' + s);
    }
    if (out && r.png) {
      const file = out.replace(/(\.\w+)$/, `_${tier}_${id}$1`);
      fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
      fs.writeFileSync(file, Buffer.from(r.png.split(',')[1], 'base64'));
      console.log(`${file}: ${r.worst.count} wounds, ${r.worst.d} m, ${r.worst.name}`);
    }
    console.log(`level ${tier} (${r.size}) ${id}: ${r.rows.length} cases looked at`);
  }
  for (const [k, v] of told) wrong(`level ${tier}, ${v} times: ${k}`);
  await page.close();
}
await browser.close();
server.close();
console.log(bad ? `${bad} things are not right` : 'what has been struck holds still');
process.exit(bad ? 1 : 0);
