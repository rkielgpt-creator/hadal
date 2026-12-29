// node tools/dry.mjs tests/picture.js --seed 112
const check = (x, why) => { if (!x) throw Error(why); };
FORCE_Q = 1;
Opt.set('q', 2);
Opt.init();
await boot();
check(App.auto0 === 1 && R.q === 2 && R.Q.hq && R.P.ao && R.Q.shS === 4096 && R.Q.steps === 22,
  'saved Rich did not compile the full picture');
Opt.set('q', 2);
G.mode = 'play'; for (let i = 0; i < 900; i++) Governor.see(.04, .004), Governor.heard(38); G.mode = 'title';
check(R.scaleMul === 1 && R.lodK === LODK[2] && !R.half, 'Rich changed detail under load');
Opt.set('rate', 1);
check(App.meter && !App.meter.hidden, 'no frame meter');
UI.start(true, 0, 112);
step(525);
await App.follow;
check(G.mode === 'play' && !G.cut && !Layer.top, 'opening did not finish');
for (let i = 0; i < 65; i++) App.measure(1/60);
check(/^60 fps/.test(App.meter.textContent), 'unexpected reading ' + App.meter.textContent);
const mode = G.mode;
G.mode = 'away';
App.measure(3);
check(!App.meter.textContent && !App.meterFrames, 'menu gap kept');
G.mode = mode;
App.measure(5);
for (let i = 0; i < 33; i++) App.measure(1/30);
check(/^30 fps/.test(App.meter.textContent), 'background gap kept');
Opt.set('rate', 0);
check(!App.meter && $('#frame-rate').hidden, 'meter stayed active');
// Two clusters seen from opposite sides. Ensure the mirror never changes
// the main buffer, including when a group is replaced by one of equal size.
const mesh = R.statics.find(s => s.kind === 'sway').mesh;
const before = { ...GLN }, instances = [];
const group = (...xs) => {
  const data = new Float32Array(16 * xs.length);
  xs.forEach((x, i) => {
    const k = i * 16;
    data[k] = data[k+5] = data[k+10] = data[k+14] = 1;
    data[k+3] = x;
  });
  const I = mesh.instanced(data);
  instances.push(I);
  return { ...I, kind:'sway', c:[0,0,0], rad:1 };
};
const draw = mesh.draw, bufferData = gl.bufferData, seen = [], uploaded = [];
mesh.draw = (vao, n, lod) => { seen.push(n); };
gl.bufferData = (target, data, usage, start, len) => {
  if (data === Batches.data) {
    const xs = [];
    for (let i = start+3; i < len; i += 16) xs.push(data[i]);
    uploaded.push(xs.join(','));
  }
  return bufferData.call(gl, target, data, usage, start, len);
};
const a = group(-100,100), b = group(-160,160), c = group(-140,140);
Batches.enclose(a);
check(R.vis_([[1,0,0,-99]], a), 'coarse check rejected a visible frond');
const test = (other, mirror) => {
  const i = Batches.draw([a, other], 0, [[mirror ? -1 : 1, 0, 0, 0]], mirror, 1, [0, 0, 0], 1e6);
  check(i === 1, 'did not merge adjacent instances');
};
test(b,false); test(b,true); test(b,false); test(c,false); test(b,true);
check(seen.join(',') === '2,2,2,2,2', 'incorrect instance count');
check(uploaded.join('|') === '100,160|-100,-160|100,140', 'incorrect uploads ' + JSON.stringify(uploaded));
for (const I of instances) { I.free(); I.free(); }
check(before.Buffer === GLN.Buffer && before.VertexArray === GLN.VertexArray, 'retained a buffer or vertex array');
gl.bufferData = bufferData; mesh.draw = draw;
return { tier:R.q, uploads:uploaded, fps:[60,30] };
