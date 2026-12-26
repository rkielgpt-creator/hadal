// node tests/effects.mjs [paired runs=3]
// Replay mixed bursts, blade ribbons and local damage against release 0.6.
// The fake driver records actual upload ranges. Timings exclude GPU work.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
const runs = +(process.argv[2] || 3);
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const release = 'v/3483cb1d46/';
const pack = JSON.parse(read(release + 'data/hero.json'));
const data = zlib.inflateRawSync(Buffer.from(pack.z.join(''), 'base64'));
const source = (path, name) => read(path + 'core/' + name + '.js');
const reference = name => source(release + 'js/', name);
const glCode = reference('gl');
const decode = new Function(reference('math') + glCode + '\nreturn decodeMesh;')();
const cpu = decode(data, pack.meta.hero);
const noop = () => {};
const program = {use(){return this}, set(){return this}};
function game(dir) {
  const state = {rng: 413, draw: [], bytes: 0, stride: 0, table: new Float32Array(128*128*4)};
  const math = Object.create(Math);
  math.random = () => (state.rng = Math.imul(state.rng, 1664525) + 1013904223 >>> 0) / 4294967296;
  const gl = new Proxy({
    UNPACK_ROW_LENGTH: 1, UNPACK_ALIGNMENT: 2,
    drawArrays(_, offset, count) {if (count) state.draw.push([offset, count]);},
    drawArraysInstanced(_, offset, count, n) {state.instances = n;},
    createBuffer: () => ({}),
    bindBuffer(_, b) {state.bound = b;},
    bufferSubData(_, dst, a, start = 0, len = a.length) {
      state.bytes += a.BYTES_PER_ELEMENT * len;
      if (state.bound === state.skin) state.gpu.set(a.subarray(start, start + len), dst);
    },
    pixelStorei(k,v) {if (k === this.UNPACK_ROW_LENGTH) state.stride = v;},
    texSubImage2D(_,level,x,y,w,h,fmt,type,a,off) {
      for (let i=0; i<h; i++) {
        const at = off + i*(state.stride || w)*4;
        state.table.set(a.subarray(at, at+w*4), ((i+y)*128+x)*4);
      }
      state.bytes += w*h*16;
    }
  }, {get:(t,k)=>t[k] ?? noop});
  const R = {q:2, stood:()=>1, drawAir:noop, splash:noop, common:noop,
    main:{}, comp:{}, P:{trail:program, spr:program, fxm:program}};
  const code = reference('math') + ['fx','impact','spill','wounds'].map(n=>source(dir,n)).join('\n');
  const env = new Function('Math','R','gl',`
    const G={}, MAXB=128, GLSL_COMMON='', GLSL_SEA='', GLSL_LIGHT='', LAYERS=[], texture=()=>({});
    ${code}
    Gore.init=Gore.step=()=>{};
    FX.init();
    return {FX, Trail, Wound, Hide, Wounds, hits:[gHu,gHo,gHt,gHb,gHv,gHw], GoreTable, SPILLS, paintWound, paintSkin, scorchSkin, pressWound, washSkin};
  `)(math,R,gl);
  const hide = new env.Hide({}, {row:0,mesh:{cpu,mkvao:noop,indexView:noop}}, {inside:'meat',blood:env.SPILLS.blood});
  hide.prepare();
  state.skin = hide.vb;
  state.gpu = new Uint8Array(hide.dm.length);
  return {...env, hide, R, state};
}
const both = [game(release+'js/'), game('src/')];
const [old, next] = both;
const eq = assert.deepStrictEqual;
const camera = {pos:[0,1,0], fwd:[0,0,1]};

function spray({FX, R, state, Trail}, i) {
  if (!i) {
    state.rng = 413;
    FX.list.length = 0;
    FX.surf.length = 0;
    FX.trails = [new Trail({life:0.7})];
    FX.flames = Array.from({length:40}, (_,j)=>({p:[0,j,2],s:0.12,cold:j%2,still:j%3===0}));
    FX.q = 1.25;
  }
  state.instances = 0;
  state.draw.length = 0;
  R.t = i/60;
  const dt = [1/120, 1/60, 0, 0.001, 1/30, 0.05][i%6], t = R.t;
  const p = [Math.cos(t),1,Math.sin(t)], v = [1.4,1,-0.2];
  if (i%5===0) {
    FX.sparks(p,16,v); FX.splash(p,0.6,14); FX.dust(p,11);
    FX.embers(p,12); FX.dissolve(p,0.6,9); FX.flash(p,0.3,v);
    FX.column(p,0.4,1.7,v); FX.dome(p,2.1,v);
    FX.add({p:new Float32Array(p), v:new Float32Array(v), s:1, c:v, l:1, hold:1, fi:0.3, fl:0.5, r:0});
  }
  if (i%97===0) FX.embers(p,1300);
  FX.trails[0].add(p,v,i%97 < 75 ? 0.95 : i%3);
  FX.step(dt);
  FX.draw(camera);
  return FX.list.length;
}
let sprites = 0;
for (let i=0;i<360;i++) {
  const [n,m] = both.map(env=>spray(env,i));
  eq(n,m);
  sprites += n;
  eq(old.state.rng,next.state.rng);
  eq(old.state.instances,next.state.instances);
  eq(old.state.draw,next.state.draw);
  eq(old.FX.tb,next.FX.tb);
  eq(old.FX.buf,next.FX.buf);
  if (i%29===0) {
    const snapshot = ({FX}) => FX.list.map(({p,v,l,r,sd})=>[p,v,l,r,sd]);
    eq(snapshot(old),snapshot(next));
  }
}

function damage(env,i) {
  const {hide:h} = env, an = h.an, j = (i * 13691) % an.n;
  const c = Array.from(an.pos.subarray(j*3,j*3+3)), r = 0.025+0.12*(i%12)/11;
  const pt = [c[0]+0.015, c[1]-0.035, c[2]+0.01];
  const w = {c, nn:[0,0,1], t:[1,0,0], L:r, W:0.03, D:0.04, matter:'skin', bend:0.1};
  env.paintSkin(h,c,r,i%4,0.8,1,0,0);
  env.scorchSkin(h,an.dom[j],c,r,0.3);
  env.pressWound(h,w);
  env.paintWound(h,w);
  return h.near(pt, i%3 ? undefined : an.dom[j]);
}
for (let i=0;i<160;i++) {
  eq(damage(old,i),damage(next,i));
  eq(old.hide.dm,next.hide.dm);
  eq([old.hide.v0,old.hide.v1],[next.hide.v0,next.hide.v1]);
  for (const {hide} of both) hide.flush();
}
for (const {state} of both) state.bytes=0;
for (let i=0;i<125;i++) {
  const [a,b] = both.map(({washSkin, hide:h, state})=>{
    const any = washSkin(h.dm,h.an.pos,h.an.n,5.5,i>64 ? 2 : -1,25,h);
    if (h===old.hide) h.touched(0,h.an.n);
    h.flush();
    eq(state.gpu,h.dm);
    return any;
  });
  eq(a,b);
  eq(old.hide.dm,next.hide.dm);
}
const skinBytes = both.map(({state})=>state.bytes);
assert(skinBytes[1] < skinBytes[0]);
for (const {GoreTable:T, state} of both) {T.upload(); state.bytes=0;}
for (let i=0;i<100;i++) {
  for (const {GoreTable:T, hide, state} of both) {
    for (const j of (i%4 ? [0] : [0,3])) {
      hide.line = j;
      const w = hide.w[(i+j)%16];
      w.reset();
      w.write();
    }
    if (i%25===0) T.outer(['skin','iron','slag','tar'][i/25]);
    T.upload();
    eq(state.table,T.d);
    eq(state.stride,0);
  }
  eq(old.state.table,next.state.table);
}
const tableBytes = both.map(({state})=>state.bytes);
assert(tableBytes[1]<tableBytes[0]);
eq(old.hide.an.ball,next.hide.an.ball);
for(const {R} of both) R.bones = new Float32Array(128*12);
function sweep({hide:h, Wounds, R},i) {
  const at = h.an;
  for(let b=0;b<at.nb;b++) {
    const o = 12*b, a = Math.cos(i*0.3+b)*0.1;
    R.bones[o] = R.bones[o+10] = Math.cos(a);
    R.bones[o+5] = 1;
    R.bones[o+2] = Math.sin(a); R.bones[o+8] = -Math.sin(a);
  }
  const y = (i*0.127)%1.96, x = Math.cos(i*0.31)*0.12;
  const a = [x,y-0.1,-0.6], b = [x,y+0.1,0.6];
  const c = [x+0.03,y+0.004,-0.58], d = [x+0.1,y+(i%7 ? 0.12 : 0.6),0.56];
  return Wounds.probe(h,a,b,i%17 ? c:a,i%17 ? d:b,2+(i%23));
}
let contacts = 0;
for(let i=0;i<200;i++) {
  const [a,b]=both.map(env=>sweep(env,i));
  eq(a,b); eq(old.hits,next.hits);
  contacts+=a;
}
assert(contacts>0);
// Probe directly through vertices, exactly along coordinate axes, and
// tangent to triangles. Include missing vertices after a severed part.
for(const {R} of both) {
  R.bones.fill(0);
  for(let i=0;i<R.bones.length;i+=12) R.bones[i]=R.bones[i+5]=R.bones[i+10]=1;
}
const an = next.hide.an;
const gone = Uint8Array.from({length:an.n}, (_,i)=>+(i%7<2));
for (let i=0; i<72; i++) {
  const t = ((i*12457) % an.tb.length)*3;
  const point = j => Array.from(an.pos.subarray(cpu.ix[t+j]*3,cpu.ix[t+j]*3+3));
  const a = point(0), b = i%2 ? point(1) : a.slice();
  if (i%2) b[(i+2)%3] += [1e-14,1e-10,0][i%3];
  else if (i%8) { a[i%3] -= 0.5; b[i%3] += 0.5; }
  for (const {hide,Wounds} of both) {
    hide.gone = i%5 ? null : gone;
    Wounds.probe(hide,a,b,a,b,i%4===0 ? 40 : 1);
  }
  eq(old.hits,next.hits);
}
for (const {hide} of both) hide.gone=null;
console.log({sprites,contacts,vertices:cpu.n,skinBytes,tableBytes,
  boxBytes:an.boxes.byteLength + an.triBoxes.byteLength + an.first.byteLength});
function measure(fn,n) {
  const t = [[],[]];
  const cpuTime = process.threadCpuUsage ?? process.cpuUsage;
  for (let j=-1; j<runs; j++) {
    const check = [];
    for (const index of (j%2 ? [1,0] : [0,1])) {
      const env = both[index];
      let value = 0;
      const start = cpuTime();
      for(let i=0;i<n;i++) value += fn(env,i);
      const {user,system}=cpuTime(start);
      check[index] = value;
      if (j>=0) t[index].push((user+system)/1000);
    }
    eq(...check);
  }
  return t.map(a=>+a.sort((x,y)=>x-y)[runs>>1].toFixed(2));
}
if (runs) console.log('Median CPU ms [0.6, current]',{spray360:measure(spray,360),damage160:measure(damage,160),sweep200:measure(sweep,200)});
