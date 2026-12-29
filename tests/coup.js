// node tools/dry.mjs tests/coup.js --seed 112
// The finishing blow, on every creature there is, from in front, from its side and from behind, both ways he has of doing it:
// from the thrust until he pulls it out, the line of the blade goes through where its life is, and the point gets there; and his hands stay out of its body.
// And nobody is run through twice for one opening: one that outlives it is not open again until it has been broken again, and it is soon back in the fight.
await boot();
step(30);
UI.start(true, 0, 112);
step(525);
World.height = () => 0;
World.collide = (x, z) => [x, z];
Input.read = () => ({ mag: 0, yaw: 0, run: false, heavyHeld: false, cx: 0, cy: 0, cxr: 0 });
Input.take = () => [];
const p = G.player,
  bad = [],
  first = { ripo: 'ripo', ripoS: 'ripoS', ripoB: 'ripoB', ripoD: 'ripoD' };
let done = 0,
  worst = 0,
  slow = 0;
// Saint Ebb has a body for each half of the fight
for (const [id, half] of (ENV.WHO || Bestiary.ids().join()).split(',').flatMap(id => (id === 'ebb' ? [[id, 1], [id, 2]] : [[id, 1]]))) {
  for (const side of [0, 1.7, PI])
    for (const again of [0, 1]) {
      G.clearFoes();
      G.rc = null;
      p.reset([0, 0, 0], 0);
      p.maxHp = p.hp = 9000;
      p.st = 100;
      const f = await G.spawnFoe(id, { x: 0, z: 3, yaw: PI + side, seed: 5 + again });
      f.dormant = false;
      if (!side) f.hp = f.maxHp = 6000;
      if (f.rouse) f.rouse(true);
      if (f.mind) f.mind.think = () => null;
      step(20);
      if (half > 1) {
        f.hoist();
        for (let i = 0; i < 900 && f.state !== 'walk'; i++) step(1);
      }
      if (f.breakOpen) f.breakOpen(9);
      else {
        f.open = 9;
        f.set('open', 9);
      }
      for (let i = 0; i < 300 && (i < 50 || !(f.open > 0)); i++) step(1);
      f.yaw = PI + side;
      p.reset([f.pos[0], 0, f.pos[2] - max(1.3, f.r + 0.9)], 0);
      p.st = 100;
      p.lastRipo = again ? { ...first } : {};
      const who = `${id}${half > 1 ? ' on his feet' : ''} ${side ? (side > 2 ? 'from behind' : 'from its side') : 'from in front'}`;
      p.press('atk');
      for (let i = 0; i < 40 && !(p.clip && p.clip.ripo); i++) step(1);
      const c = p.clip;
      if (!c || !c.ripo) {
        // one that cannot be turned round has to be finished where its heart is
        if (!(f.coup && f.coup.still) || !side) bad.push(`${who}: he did not finish it (${p.state})`);
        continue;
      }
      for (const t of [c.stab + 0.02, (c.stab + c.burn) / 2, c.burn, c.rip - 0.05]) {
        while (p.clip === c && p.ct < t) step(1);
        const h = f.vital(),
          a = p.body.blade(0),
          d = vnorm(vsub(p.body.blade(1.3), a)),
          to = vsub(h, a),
          along = vdot(to, d),
          off = vlen(vsub(to, vmul(d, along)));
        worst = max(worst, off);
        if (off > 0.13) bad.push(`${who}, ${c.name} at ${t.toFixed(2)}: the blade passes ${off.toFixed(2)} m from its heart`);
        else if (along > 1.42 && t < c.rip - 0.1) bad.push(`${who}, ${c.name} at ${t.toFixed(2)}: the point stops ${(along - 1.3).toFixed(2)} m short`);
        else if (along < 0.2) bad.push(`${who}, ${c.name} at ${t.toFixed(2)}: his fist is in it, ${along.toFixed(2)} m from its heart`);
      }
      done++;
      if (side) continue;
      let up = 0;
      for (let i = 0; i < 60 * 9 && !up; i++) {
        step(1);
        if (f.open > 0) {
          bad.push(`${who}: it outlived ${c.name} and stands open again after ${(i / 60).toFixed(1)} s`);
          break;
        }
        if (!/^(spit|open|hit|stun|fall|down|rise|gather|mount)$/.test(f.state)) up = i + 1;
      }
      if (!up && !(f.open > 0)) bad.push(`${who}: nine seconds after ${c.name} it is still ${f.state}`);
      slow = max(slow, up);
    }
}
G.clearFoes();
return bad.length ? 'BAD ' + bad.length + ' of ' + done + '\n' + bad.join('\n') : `every finish goes in: ${done} looked at, ${worst.toFixed(2)} m off at the worst; who outlives one is back within ${(slow / 60).toFixed(1)} s`;
