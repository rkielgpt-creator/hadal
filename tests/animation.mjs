// node tests/animation.mjs [timed frames=360] [paired runs=3]
// Set CLOTH_JS=1 to emulate a policy blocking WebAssembly compilation.
// Set BASELINE=0.5 to compare against the original animation implementation.
// Set CHROME=/path/to/chromium to repeat the workload in Playwright.
// Exercise both solvers with identical full-detail hero, gear and enemy bones.
// Compare every cloth vertex (including normals, UVs and tangents) before
// the GPU. Timings are diagnostic only and exclude GL driver and drawing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const [frames = 360, runs = 3] = process.argv.slice(2).map(Number);
assert(Number.isInteger(frames) && frames > 0 && Number.isInteger(runs) && runs >= 0);
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const version = process.env.BASELINE || '0.6';
assert(['0.5','0.6'].includes(version));
const old = version === '0.5' ? 'v/9e6aa27d13/' : 'v/3483cb1d46/';
const assets = JSON.parse(read(old + 'data/hero.json')).meta;
function load(path) {
  // Hold renderer, math, clips and data constant to isolate animation changes.
  const files = [old+'js/core/math', old+'js/core/render', path+'core/anim', old+'js/actors/clips',
    path+'actors/rig', path+'actors/cape', path+'actors/herobody'];
  const src = files.map(f => read(f + '.js')).join('\n');
  return src + '\nreturn {R, MAXB, HeroBody, Humanoid, Cloth, Strand, HC, NCH, GROUPS, qaxis};';
}
const input = { assets, frames, runs, version, fallback:!!process.env.CLOTH_JS, scripts: [load(old+'js/'),load('src/')] };

// Self-contained so exactly the same workload runs in Node and Chromium.
function bench({assets, frames, runs, version, fallback, scripts}, strict) {
  const noop = () => {};
  const gl = { createBuffer: () => ({}), createVertexArray: () => ({}), bindBuffer: noop, bindVertexArray: noop,
    bufferData: noop, enableVertexAttribArray: noop, vertexAttribPointer: noop, bufferSubData: noop };

  const blocked = { Module: class { constructor() { throw Error('WebAssembly blocked'); } } };
  const [before, after] = scripts.map(s =>
    new Function('gl', 'window', 'WebAssembly', s)(gl, {}, fallback ? blocked : WebAssembly));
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
  for (const c of b.cloths) {
    if (!!c.threads.scratch !== !fallback) throw Error('unexpected cloth solver');
  }
  let vertices = 0;
  function same(A,B,name) {
    if (A.byteLength !== B.byteLength) throw Error(name + ' changed length');
    const bytes = a => new Uint32Array(a.buffer,a.byteOffset,a.length);
    const x = bytes(A), y = bytes(B);
    for (let i = 0; i < x.length; i++)
      if (x[i] !== y[i] || !Number.isFinite(A[i])) throw Error(name + ' at offset ' + i);
  }
  // Check edge clamping and row wrap for other subdivision factors too.
  for (const [nx,ny,sub] of [[2,2,1], [2,4,2], [5,11,3], [9,6,4]]) {
    const make = X => {
      const c = new X.Cloth({nx,ny,sub,w:0.8,h:1.5,pin:i=>[i,0,0],colliders:()=>[]});
      for (let i = 0; i < c.p.length; i++) c.p[i] = sin(1.18*i) * 1337;
      c.upload();
      return c.vd;
    };
    same(make(before), make(after), 'refinement of '+[nx,ny,sub]);
  }
  // No threads and a grid larger than the 64 KiB page must both stay
  // on the JS path. Also test two similarly sized sheets interleaved, so
  // switching back and forth cannot leave stale constraints in scratch.
  const sheets = [[3,3,3], [30,31,2], [7,9,1], [9,7,2]].map(([nx,ny,pr]) =>
    [before,after].map(X => new X.Cloth({nx,ny,pr,w:1,h:1.5,
      pin:(i,j)=>[i*0.02,2-j*0.1,0], colliders:()=>[]})));
  for (let i = 0; i < 12; i++) for (const [j,[u,v]] of sheets.entries()) {
    if (!!v.threads.scratch !== (!fallback && j >= 2)) throw Error('incorrect scratch allocation');
    for (const c of [u,v]) {
      if (!i) c.p[0] = -0;
      c.step(1/60,i/60,0);
      c.upload();
    }
    for (const k of ['p','q','vd']) same(u[k],v[k],k+' extra sheet '+j+' at '+i);
  }
  const steps = 12*a.clips.length;
  for (let i = 0; i < steps; i++) {
    a.step(i); b.step(i);
    a.upload(); b.upload();
    same(a.palette,b.palette,'skin matrices at frame '+i);
    if (strict) {
      for(const [u,v] of [[a.hero.rig,b.hero.rig],[a.foe,b.foe]])
        for(const k of ['P','R','swordP','swordD','swordQ','lampP','lampD','fDir']) strict.deepEqual(u[k],v[k],k+' at '+i);
      strict.deepEqual(a.hero.rig.sw,b.hero.rig.sw,'hanging gear at '+i);
      for (const k of ['tip','tipO','flame']) strict.deepEqual(a.hero[k],b.hero[k],k+' at '+i);
      for (const k of ['p','q']) {
        strict.deepEqual(a.hero.chain[k],b.hero.chain[k],'chain '+k+' at '+i);
        strict.deepEqual(a.strand[k],b.strand[k],'strand '+k+' at '+i);
      }
    }
    for (const [j,c] of a.cloths.entries()) {
      if (c.F) same(c.F,b.cloths[j].F,'back frames at '+i);
      for (const k of ['p','q','vd']) same(c[k],b.cloths[j][k],k+' cloth '+j+' at '+i);
      vertices += c.vd.length/11;
    }
  }
  const result = { solver:fallback?'JS':'Wasm', clips:a.clips.length, steps, vertices, frames, runs };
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
    const samples = new Map([[before,[]],[after,[]]]);
    for(let r=0;r<runs;r++) for(const X of r%2?[before,after]:[after,before]) samples.get(X).push(time(X));
    for(const [X,s] of samples) {
      const mean = i => +(s.reduce((t,q)=>t+q[i],0)/s.length).toFixed(1);
      result[X===before?version:'current'] = {simulationUs:mean(0), refinementUs:mean(1), totalUs:mean(2)};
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
