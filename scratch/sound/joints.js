await boot();
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = 0;
const p = G.player;
p.inv = 1e9;
Input.read = () => ({ mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 });
Input.take = () => [];
await G.travel('kelp', { land: true, seed: 112 });
await App.follow;
step(60);
for (const f of G.foes) f.dormant = true;
const isV = v => v && v.length === 3 && typeof v[0] === 'number';
const look = (o, name, depth, seen, out) => {
  if (!o || typeof o !== 'object' || seen.has(o) || depth > 3) return;
  seen.add(o);
  for (const k of Object.keys(o)) {
    let v; try { v = o[k]; } catch (e) { continue; }
    if (!v || typeof v !== 'object') continue;
    if (Array.isArray(v) && v.length > 5 && v.filter(isV).length > v.length * 0.6) { const q = v.find(isV); out.push(`${name}.${k}[${v.length}] ~${dist2(q, WHO.pos).toFixed(1)}m`); continue; }
    if (['mind', 'moves', 'lock', 'a', 'clip', 'spot', 'node'].includes(k)) continue;
    if (!Array.isArray(v) && !ArrayBuffer.isView(v)) look(v, name + '.' + k, depth + 1, seen, out);
  }
};
let WHO = p;
{ const out = []; look(p, 'hero', 0, new Set(), out); console.log('hero', out.join(' ')); }
for (const [id, part] of [...Object.keys(Bestiary.defs).map(i => [i]), ['sisters', 'bass']]) {
  const f = await G.spawnFoe(id, { x: p.pos[0] + 2.4, z: p.pos[2] + 2.4, yaw: PI, guest: true, trait: false, seed: 4, part });
  if (!f) { console.log(id, 'none'); continue; }
  f.dormant = false;
  step(60);
  WHO = f.core && f.pos ? f : f.foe || f;
  const out = [];
  look(WHO, 'f', 0, new Set([G, World]), out);
  console.log(id, WHO.constructor.name, WHO.kindName, out.join(' ').slice(0, 420));
  G.clearFoes();
}
