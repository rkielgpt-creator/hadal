// node tools/dry.mjs tests/scenes.js --seed 112          ONLY=ebb plays one of them alone
// The scenes (src/core/scenes.js, src/story/scene_*.js), played to their ends and then skipped at several moments, sideways and upright. In every picture whoever it is
// about is in it; the eye is above the floor and not inside anybody; nobody jumps between two cuts. Afterwards the hands are his, he stands on his feet, no lamp, sky or
// held breath of the scene is left, and what is true afterwards is true whether it was watched or skipped.
const check = (ok, why) => { if (!ok) throw Error(why); };
window.STRICT = true;
await boot();
Work.ms = 100;
const C = eval(await (await fetch('tests/kit/scene.js')).text()), only = window.ENV && ENV.ONLY, says = [], p = G.player;
await C.begin();
await Assets.load('env_story');
const size = (w, h) => { document.documentElement.cw = w; document.documentElement.ch = h; Stage.w = w; Stage.h = h; };
const SCENES = {
  hermit: { at: async () => { await home(); G.put({ p: [0, 0, 47], yaw: 0 }); step(30); const f = await C.foe('hermit'); f.wake && f.wake(); step(150); return f; }, true: () => Story.flag('fell.hermit') && Shoal.silent, most: 26 },
  abbess: { at: async () => { await home(); G.slain.hermit = 1; G.put({ p: [0, 0, 64], yaw: 0 }); const b = await C.foe('abbess'); Shoal.met = true; G.did.met = 1; Shoal.arena = true; Shoal.bounds(); G.put({ p: [1.5, 0, 88], yaw: 0 }); Shoal.begin(b, true); step(420); return b; }, true: () => Story.flag('fell.abbess') && !Shoal.arena, most: 40 },
  ebb: { at: async () => { await C.room('parish', 'parish.lair'); const f = await C.foe('ebb'), n = World.nodes[1]; f.begin(); G.put({ p: [n.x, 0, n.z - 5], yaw: 0 }); step(60); if (!f.phase2) f.part(); f.pos = [n.x, World.height(n.x, n.z), n.z]; step(40); return f; }, true: () => G.did.parish && Story.flag('lead.parish'), most: 60 },
  sisters: { at: async () => { await C.room('kelp', 'kelp.twolight'); await C.foe('sisters'); const n = World.nodes[1]; G.put({ p: [n.x, 0, n.z - 6], yaw: 0 }); G.player.inv = 99; for (const f of G.foes) f.rouse && f.rouse(); step(200); const a = G.foes.find(q => q.vael), b = G.foes.find(q => q.vael === false); a.hp = 1; a.die({ p: a.core(), dir: [0, 0, 1] }); step(420); return b; }, true: () => G.did.kelp && Story.flag('lead.kelp'), most: 40 },
  tamsin: { at: async () => { await C.room('vents', 'vents.lair'); const f = await C.foe('tamsin'), n = World.nodes[1]; G.put({ p: [n.x, 0, n.z - 6], yaw: 0 }); step(60); return f; }, true: () => G.did.vents && Story.flag('lead.vents'), most: 50 },
};
async function home() {
  if (Scenes.now) Scenes.now.finish(false);
  if (G.region !== 'shoal') await G.travel('shoal', { quiet: true });
  await G.clean();
  UI.title(false);
  G.mode = 'play';
  G.cine = null;
  G.cut = false;
  step(5);
}
// as if nobody had ever been here
const anew = () => { G.slain = {}; G.fell = {}; for (const k of ['parish', 'kelp', 'vents']) delete G.did[k], delete Story.F['lead.' + k]; for (const k in Story.F) if (/^fell\./.test(k)) delete Story.F[k]; Story.H = {}; G.player.inv = 0; };
const inside = q => { for (const f of G.foes) if (!f.gone && !f.far && f.caps) for (const c of f.caps()) { const ab = vsub(c[1], c[0]), t = sat(vdot(vsub(q, c[0]), ab) / (vdot(ab, ab) || 1)); if (vdist(q, vmad(c[0], ab, t)) < c[2] - 0.02) return f.name; } return ''; };
const well = (id, how, S) => {
  check(G.mode === 'play' && !G.cut && !Scenes.now && !G.auto && !p.gaze && p.wick === null && !Scenes.asks && !Scenes.covers, `${id}, ${how}: the hands are not his (${[G.mode, G.cut, !!Scenes.now, !!G.auto, !!p.gaze]})`);
  check(!p.dead && p.hp > 0 && World.walk(p.pos[0], p.pos[2]) < 0.4, `${id}, ${how}: he does not stand on firm ground ${p.pos.map(v => v.toFixed(1))}`);
  check(!G.sinking && !Story.busy, `${id}, ${how}: something of it goes on`);
  check(S.true(), `${id}, ${how}: what should be true afterwards is not`);
};
for (const id in SCENES) {
  if (only && only !== id) continue;
  const S = SCENES[id], long = [];
  for (const [w, h] of [[852, 393], [393, 852]]) {
    size(w, h);
    anew();
    const f = await S.at();
    await C.fell(f);
    const s = Scenes.now;
    check(s.def.id === id + '.end', 'another scene began: ' + s.def.id);
    let t = 0, cuts = 0, was = null, lost = 0, seen = 0, shot = null;
    while (Scenes.now === s) {
      const at = p.pos.slice(), sh = s.shot;
      step(1);
      t += 1 / 60;
      check(t < S.most, `${id}: it does not end (${t.toFixed(0)} s)`);
      if (!s.held || !s.shot) { was = null; continue; }
      const e = G.lastCam.pos, cut = s.shot !== shot;
      if (cut) cuts++, (shot = s.shot);
      check(e.every(Number.isFinite), id + ': the eye is nowhere');
      check(e[1] > World.height(e[0], e[2], e[1]) + 0.1, `${id}, ${w}: the eye is under the floor at ${t.toFixed(1)} s`);
      const who = inside(e);
      check(!who, `${id}, ${w}: the eye is inside ${who} at ${t.toFixed(1)} s`);
      if (!cut && was && sh === s.shot) check(vdist(at, p.pos) < 0.13, `${id}: he jumps by ${vdist(at, p.pos).toFixed(2)} m in the picture at ${t.toFixed(1)} s`);
      was = e;
      if (s.last && s.last.c && !(shot.was && shot.t < shot.o.over)) { const v = m4pt(R.cam.VP, s.last.c); seen++; if (!(v[3] > 0 && abs(v[0]) < 0.95 && abs(v[1]) < 0.95)) lost++; }
    }
    check(lost < 6, `${id}, ${w}: in ${lost} of ${seen} frames whoever it is about is not in the picture`);
    await wait(5);
    step(100);
    await wait(5);
    well(id, 'watched ' + w, S);
    long.push(t.toFixed(0) + ' s, ' + cuts + ' pictures');
  }
  for (const at of [1.2, 4.5, 9, 15]) {
    anew();
    const f = await S.at();
    await C.fell(f);
    step(round(at * 60));
    if (!Scenes.now) break;
    if (!Scenes.now.held) step(90);
    G.skipCine();
    for (let i = 0; i < 900 && Scenes.now; i++) { step(1); if (Scenes.now && Scenes.now.held) G.skipCine(); }
    await wait(5);
    step(30);
    await wait(5);
    well(id, `skipped at ${at} s`, S);
  }
  says.push(id + ': ' + long.join(' / '));
}
return says.join('; ');
