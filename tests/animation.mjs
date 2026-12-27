// node tests/animation.mjs [timed frames=360] [paired runs=3]
// Set CHROME=/path/to/chromium to repeat the workload in Playwright.
// Exercise both solvers with identical full-detail hero, gear and enemy bones.
// Compare every cloth vertex (including normals, UVs and tangents) before
// the GPU. Timings are diagnostic only and exclude GL driver and drawing.
// Since 0.7 arms reach for what they hold differently, go round the body, and the
// lantern hangs with friction, all on purpose (tests/hands.js and tests/clearance.js
// are about them), and the kelp on his shoulders is softer. For the comparison the
// current solver is given back the arm, the lantern and the kelp of the old one, so
// that everything else must still agree to the last bit. His cape and the flap in
// front are cut anew (tests/cape.js) and only have to stay whole. A normal's length
// says since then how deep in a fold it stands: here its direction counts.
// The timings are those of the real ones.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const [frames = 360, runs = 3] = process.argv.slice(2).map(Number);
assert(Number.isInteger(frames) && frames > 0 && Number.isInteger(runs) && runs >= 0);
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const old = 'v/9e6aa27d13/';
const assets = JSON.parse(read(old + 'data/hero.json')).meta;
// Later declarations of a function win, so these take the place of the current ones.
const ARM = `
for (const q of HDANGLE) if (q.out) Object.assign(q, { k: 26, d: q.i === 26 ? 4.5 : 4.2, m: 0.5, out: null });
Bulk.prototype.off = p => p;
Bulk.prototype.lean = (G, d) => d;
HeroRig.prototype.fill = function () { this.bulk.P = this.P; };
{
  // the point of the anchor went through the floor while he tumbled
  const rest = HeroRig.prototype.rest;
  HeroRig.prototype.rest = function (G, dir, tip, k) {
    const deep = this.dig;
    if (k <= 0.5) this.dig = 99;
    dir = rest.call(this, G, dir, tip, k);
    this.dig = deep;
    return dir;
  };
}
Pendant.prototype.step = function (h, dt, floor, bulk) {
  if (!this.at || vdist(this.at, h) > 1) this.was = this.at = [h[0], h[1] - 0.25, h[2]];
  const dd = min(dt, 0.04) / 3;
  for (let i = 0; i < 3; i++) {
    const v = vmul(vsub(this.at, this.was), exp(-2.2 * dd));
    this.was = this.at;
    this.at = vadd(this.at, v);
    this.at[1] -= 9.8 * dd * dd;
    this.at = vmad(h, vnorm(vsub(this.at, h)), 0.25);
    if (this.at[1] < floor) this.at[1] = floor;
    for (const a of [14, 15]) {
      const A = bulk.P[a], ba = vsub(bulk.P[a + 1], A), u = sat(vdot(vsub(this.at, A), ba) / vdot(ba, ba)),
        d = vsub(this.at, vmad(A, ba, u)), L = vlen(d);
      if (L < 0.17 && L > 1e-4) this.at = vmad(this.at, d, (0.17 - L) / L);
    }
  }
  this.h = h;
  this.w = this.at.map((x, i) => (x - this.was[i]) / dd);
  return (this.d = vmul(vnorm(vsub(h, this.at)), -1));
};
function reachGrip(body, s, G, S, dir, pole, dt, hold, hang) {
  if (!s && hang) dir = hold > 0 ? vnorm(vlerp(hang, dir, hold)) : hang;
  const rig = body.arms[s], ua = s ? 11 : 7, back = vmul(pole, -1);
  let fd = (body.fDir || (body.fDir = [[0, -1, 0], [0, -1, 0]]))[s], q, W;
  for (let it = 0; it < 2; it++) {
    let axis = vsub(fd, vmul(dir, vdot(fd, dir)));
    if (vlen(axis) < 0.12) axis = vsub(back, vmul(dir, vdot(back, dir)));
    axis = vnorm(axis);
    q = qmul(qbasis(axis, vcross(dir, axis), dir), rig.inverse);
    W = limbIK(body, S, vsub(G, qrot(q, rig.offset)), body.len.ua, body.len.fa, pole, rig, ua, ua + 1);
    fd = vnorm(vsub(W, body.P[ua + 1]));
  }
  body.fDir[s] = fd;
  body.P[ua + 2] = W;
  body.R[ua + 2] = q;
  return vadd(W, qrot(q, rig.offset));
}
function swing(a, b, k) { return vnorm(vlerp(a, b, k)); }`;
function load(path, arm = '') {
  // Hold renderer, math, clips and data constant to isolate animation changes.
  const files = [old+'js/core/math', old+'js/core/render', path+'core/anim', old+'js/actors/clips',
    path+'actors/rig', path+'actors/cape', path+'actors/herobody'];
  const src = files.map(f => read(f + '.js')).join('\n');
  return src + arm + '\nreturn {R, MAXB, HeroBody, Humanoid, Cloth, Strand, HC, NCH, GROUPS, qaxis};';
}
const input = { assets, frames, runs, scripts: [load(old+'js/'),load('src/',ARM),load('src/')] };

// Self-contained so exactly the same workload runs in Node and Chromium.
function bench({assets, frames, runs, scripts}, strict) {
  const noop = () => {};
  const gl = { createBuffer: () => ({}), createVertexArray: () => ({}), bindBuffer: noop, bindVertexArray: noop,
    bufferData: noop, enableVertexAttribArray: noop, vertexAttribPointer: noop, bufferSubData: noop };

  const [before, after, real] = scripts.map(s => new Function('gl', 'window', s)(gl, {}));
  const {sin, cos} = Math;
  const ground = (x,z) => 0.27*sin(x*1.3) + 0.1*cos(z*0.8);
  function setup(X) {
    const hero = new X.HeroBody(assets, 0, {art:false});
    hero.jelly.ph = 0.32;
    hero.groundAt = ground;
    hero.wear(['shoe','tallow']);
    const foe = new X.Humanoid(assets.heroBones, {ground, shape:{arm:1.22, leg:1.1, shoulder:1.3, girth:1.04}});
    const pose = new Float32Array(X.NCH), clips = Object.values(X.HC);
    const strand = new X.Strand(9,2.85,{r:0.13});
    // Additional 21×17 veil with four fixed rows (Abbess dimensions).
    const veil = new X.Cloth({nx:21,ny:17,pr:4,w:1,h:3.5,grav:-3.2,drag:2.6,
      pin:(i,j)=>foe.attach(5,[(i-10)*0.05,2-j*0.1,-0.12]),
      colliders:()=>[[foe.P[1],foe.P[3],0.18],[foe.P[18],foe.P[19],0.15]],
    });
    const cloths = [...hero.cloths,veil];
    X.R.bones.fill(0);
    const palette = X.R.bones.subarray(0,2*X.MAXB*12);
    function step(i) {
      const t = i/60, dt = [1/60,1/120,1/90,1/30,0.05][i%5];
      const clip = clips[Math.floor(i/12)%clips.length];
      clip.eval(clip.dur*(i%12)/11,pose);
      const x = i >= 170 ? 86 + sin(t) : 3*sin(t), z = 1.1*t;
      const rig = hero.rig;
      for (const g of [rig,foe]) {
        g.pos = [x,ground(x,z),z];
        g.yaw = sin(t*3.2)*2.2;
        g.look = [x+cos(t),1.95,z+sin(t)];
        g.lookW = Math.abs(sin(t));
        g.react.q = X.qaxis(1,0,0,cos(t)*0.13);
      }
      for (let s = 0; s < 2; s++) {
        const f = rig.feet[s], a = X.GROUPS[s?'rf':'lf'].o;
        f.w = rig.toW(pose.subarray(a,a+3));
        f.gy = ground(f.w[0],f.w[2]);
        f.lift = pose[a+1];
        f.w[1] = f.gy + f.lift;
        f.yaw = rig.yaw + pose[a+3];
        f.pit = pose[a+4];
        f.sp = 0.22*sin(t);
        f.sr = 0.05*cos(t);
      }
      hero.line = i%72 < 9 ? [[x,1,z],[x+sin(t),1.2,z+0.25],[x+3,0.3,z+4.5]] : null;
      hero.frame(pose,dt,t,rig.feet);
      foe.solve(pose,dt);
      foe.upload(1);
      veil.step(dt,t,ground(x,z));
      strand.step(dt,foe.P[3],[0,-1,0],i%2 ? null : j=>[x+0.04*j,1.2-j*0.08,z],3,ground(x,z));
    }
    function upload() { for (const c of cloths) c.upload(); }
    return {hero,foe,cloths,strand,palette,step,upload,clips};
  }

  const a = setup(before), b = setup(after);
  let vertices = 0;
  function same(A,B,name) {
    if (A.byteLength !== B.byteLength) throw Error(name + ' changed length');
    const bytes = a => new Uint32Array(a.buffer,a.byteOffset,a.length);
    const x = bytes(A), y = bytes(B);
    for (let i = 0; i < x.length; i++)
      if (x[i] !== y[i] || !Number.isFinite(A[i])) throw Error(name + ' at offset ' + i);
  }
  // the corners of a cloth: every number, and of a normal which way it points
  function sheet(A,B,name) {
    const u = A.slice(), v = B.slice();
    for (let i = 3; i < u.length; i += 11) {
      const l = Math.hypot(u[i],u[i+1],u[i+2]), m = Math.hypot(v[i],v[i+1],v[i+2]);
      for (let k = i; k < i+3; k++) {
        if (!(Math.abs(u[k]/l - v[k]/m) < 1e-5)) throw Error(name + ' points elsewhere at ' + (i-3)/11);
        u[k] = v[k] = 0;
      }
    }
    same(u,v,name);
  }
  // Check edge clamping and row wrap for other subdivision factors too.
  for (const [nx,ny,sub] of [[2,2,1], [2,4,2], [5,11,3], [9,6,4]]) {
    const make = X => {
      const c = new X.Cloth({nx,ny,sub,w:0.8,h:1.5,pin:i=>[i,0,0],colliders:()=>[]});
      for (let i = 0; i < c.p.length; i++) c.p[i] = sin(1.18*i) * 1337;
      c.upload();
      return c.vd;
    };
    sheet(make(before), make(after), 'refinement of '+[nx,ny,sub]);
  }
  const steps = 12*a.clips.length;
  for (let i = 0; i < steps; i++) {
    a.step(i); b.step(i);
    a.upload(); b.upload();
    same(a.palette,b.palette,'skin matrices at frame '+i);
    if (strict) {
      for(const [u,v] of [[a.hero.rig,b.hero.rig],[a.foe,b.foe]])
        for(const k of ['P','R','swordP','swordD','swordQ','lampP','lampD','fDir']) strict.deepEqual(u[k],v[k],k+' at '+i);
      for (const k of ['p','q']) {
        strict.deepEqual(a.hero.chain[k],b.hero.chain[k],'chain '+k+' at '+i);
        strict.deepEqual(a.strand[k],b.strand[k],'strand '+k+' at '+i);
      }
    }
    for (const [j,c] of a.cloths.entries()) {
      const d = b.cloths[j];
      vertices += c.vd.length/11;
      if (d === b.hero.cape || d === b.hero.tabF) {
        if (!d.vd.every(Number.isFinite)) throw Error('cloth '+j+' came apart at '+i);
        continue;
      }
      if (c.F) same(c.F,d.F,'back frames at '+i);
      for (const k of ['p','q']) same(c[k],d[k],k+' cloth '+j+' at '+i);
      sheet(c.vd,d.vd,'cloth '+j+' at '+i);
    }
  }
  const result = { clips:a.clips.length, steps, vertices, frames, runs };
  const now = strict ? () => {
    const t = (process.threadCpuUsage || process.cpuUsage)();
    return t.user + t.system;
  } : () => performance.now()*1000;
  function time(X) {
    const s = setup(X);
    let sim = 0, vertices = 0;
    for (let i = 0; i < frames; i++) {
      const t = now();
      s.step(i);
      const u = now();
      s.upload();
      const v = now();
      sim += u - t;
      vertices += v - u;
    }
    return [sim,vertices,sim+vertices].map(t=>t/frames);
  }
  if (runs) {
    const samples = new Map([[before,[]],[real,[]]]);
    for(let r=0;r<runs;r++) for(const X of r%2?[before,real]:[real,before]) samples.get(X).push(time(X));
    for(const [X,s] of samples) {
      const mean = i => +(s.reduce((t,q)=>t+q[i],0)/s.length).toFixed(1);
      result[X===before?'0.5':'current'] = {simulationUs:mean(0), refinementUs:mean(1), totalUs:mean(2)};
    }
  }
  return result;
}

console.log('Node CPU', bench(input, assert));
if (process.env.CHROME) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch({executablePath:process.env.CHROME, args:['--no-sandbox']});
  try {
    const page = await browser.newPage();
    console.log('Chromium wall clock', await page.evaluate(bench,input));
  } finally {
    await browser.close();
  }
}
