// node tools/dry.mjs tests/wrung.js --seed 112     WHO=hermit,widow for some of them
// A joint between two bones that are turned half round against each other shrinks to a thread, because what is drawn there is the mean of both.
// Nothing measures that but the eye, and for a year the Hermit stood on six hands that hung from his arms by a string. So: every creature stands,
// walks for a while, and what is solid about it has to keep some of its girth between any two bones. Cloth, rope and weed may fold as they like.
const SOFT = ['CLOTH', 'VELVET', 'WOOL', 'OILSKIN', 'MEMBRANE', 'KELP', 'NET', 'ROPE', 'LEAF'].map(k => LAYERS.indexOf(k));
// known, and to be mended with the body it belongs to: her upper arms are turned half round while she works
// (the Casting's throw takes both arms over its head, further than its shoulders are bound for: whether it throws at all while it is watched is chance)
const OWED = ['widow 1-16', 'widow 1-19', 'casting 3-12', 'casting 3-7'];
await boot();
UI.start(true, 0, 112);
step(525);
G.pause = async () => {};
const p = G.player,
  home = [1.1, 0, 14.5],
  out = [];
const det = m => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
for (const id of ENV.WHO ? ENV.WHO.split(',') : Bestiary.ids()) {
  G.clearFoes();
  p.reset(home.slice(), 0);
  const f = await G.spawnFoe(id, { x: home[0], z: home[2] + 5, yaw: PI, guest: true, trait: false }),
    frames = 24,
    thin = new Map();
  step(60);
  for (let n = 0; n < frames; n++) {
    if (n === 12 && f.state === 'sleep' && f.wake) f.wake();
    step(6);
    p.hp = p.maxHp;
    R.frame++;
    for (const a of f.acts || [f.act]) {
      const d = a && a.skin && !a.hide && a.mesh && a.mesh.cpu;
      if (!d) continue;
      const by = new Uint8Array(d.ab),
        at = new Uint16Array(d.ab),
        base = a.row * MAXB * 12,
        bones = new Map();
      for (let i = 0; i < d.n; i++) {
        if (SOFT.includes((at[(i * d.st) / 2 + 3] >> 8) & 63)) continue;
        const o = i * d.st + d.st - 8,
          m = [0, 0, 0, 0, 0, 0, 0, 0, 0];
        let own = 0,
          big = 0;
        for (let k = 0; k < 4; k++) {
          const w = by[o + 4 + k] / 255;
          if (!w) continue;
          big = max(big, w);
          const b = base + by[o + k] * 12;
          let D = bones.get(b);
          if (!D) bones.set(b, (D = det([0, 1, 2, 4, 5, 6, 8, 9, 10].map(q => R.bones[b + q]))));
          own += w * D;
          for (let q = 0; q < 9; q++) m[q] += w * R.bones[b + ((q / 3) | 0) * 4 + (q % 3)];
        }
        if (big > 0.97 || own < 1e-6 || det(m) > own * 0.1) continue;
        // the two bones that pull hardest at it
        const s = [0, 1, 2, 3].sort((x, y) => by[o + 4 + y] - by[o + 4 + x]).slice(0, 2).map(k => by[o + k]).sort((x, y) => x - y),
          key = id + ' ' + s.join('-');
        thin.set(key, (thin.get(key) || 0) + 1 / frames);
      }
    }
  }
  for (const [k, n] of thin) if (n >= 3 && !OWED.includes(k)) out.push(`${k}: ${n.toFixed(0)} vertices`);
}
if (out.length) throw Error('wrung to a thread, bone by bone:\n' + out.join('\n'));
return 'nobody is wrung';
