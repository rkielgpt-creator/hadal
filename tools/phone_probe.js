// Paste once in Web Inspector on either build, after boot. This file is
// outside src and is never shipped. Run hadalProbe.stop() for the report.
(() => {
  if (window.hadalProbe?.active) throw Error('Already measuring Hadal');
  const original = App.frame, windows = [];
  const active = () => G.mode === 'play' && !G.cut && !document.hidden && !Layer.top && !App.paused;
  const hist = () => new Uint32Array(2001); // 0.25 ms bins, last bin >= 500 ms
  const percentile = (b, p) => {
    let remaining = Math.ceil(b.reduce((n, v) => n + v, 0)*p);
    for (let i=0; i<b.length; i++) if ((remaining -= b[i]) <= 0) return i/4;
  };
  const record = (b, t) => b[Math.min(b.length-1, Math.round(t*4))]++;
  let last, segment, elapsed = 0, bucket = -1;
  const reset = () => { last = undefined; };
  const sample = function(dt) {
    const start = performance.now(), before = R.frame, live = active();
    const result = original.call(this, dt);
    const end = performance.now();
    if (!live || !active() || R.frame === before || App.err) { reset(); return result; }
    if (last !== undefined) {
      const interval = start - last, index = Math.floor(elapsed/60000);
      if (index < 30) {
        if (index !== bucket) {
          bucket = index;
          segment = {frame:hist(), cpu:hist(), ms:0, count:0, slow:0, worst:0, pixels:0, shadow:0,
            lo:Infinity, hi:0, levels:new Uint32Array(App.LV.length)};
          windows.push(segment);
        }
        const s = segment, px = R.main.w*R.main.h;
        s.count++;
        s.ms += interval;
        s.slow += interval > 1000/30;
        s.worst = Math.max(s.worst, interval);
        s.lo = Math.min(s.lo, px); s.hi = Math.max(s.hi, px);
        s.pixels += px;
        s.shadow += R.shD.w*R.shD.h;
        s.levels[App.lv]++;
        record(s.frame, interval); record(s.cpu, end-start);
        elapsed += interval;
      }
      if (elapsed >= 1800000) stop();
    }
    last = start;
    return result;
  };
  const report = () => windows.map((s, i) => ({
    minute:i+1, seconds:Math.round(s.ms/100)/10, frames:s.count,
    fps:Math.round(10000*s.count/s.ms)/10, over33ms:s.slow,
    p50:percentile(s.frame,.50), p95:percentile(s.frame,.95), p99:percentile(s.frame,.99),
    worst:Math.round(s.worst*10)/10, cpuSubmitP95:percentile(s.cpu,.95),
    minPixels:s.lo, meanPixels:Math.round(s.pixels/s.count), maxPixels:s.hi,
    meanShadowTexels:Math.round(s.shadow/s.count), framesByLevel:Array.from(s.levels)
  }));
  function stop() {
    if (App.frame === sample) App.frame = original;
    document.removeEventListener('visibilitychange',reset);
    window.hadalProbe.active = false;
    return report();
  }
  document.addEventListener('visibilitychange',reset);
  window.hadalProbe = { active:true, preset:R.Q.name, mode:App.qmode, report, stop };
  App.frame = sample;
})();
