// ───────────────────────── strikes: a blow sounds like what it met, what was inside, how deep it went and what ran out ─────────────────────────
// Nothing here is chosen by the creature. It is read from the wound (src/core/wounds.js), so a new creature sounds right once it has said what it is made of.
//   as it lands    the surface: the weight of the blow on it, and the edge opening it. Under it, what the body holds
//   as it leaves   how long and how deep the cut was: a nick, a long tear, bone; and the inside letting go of the edge
//   after that     what ran out of it reaches the floor, as many seconds later as it takes to fall
// surface: [the weight of it, the edge in it, how loud the edge is]. Those left out use the `old` and `sound` of their MATTER
const MET = {
  leather: ['hitCloth', 'cutLeather', 1],
  wax: ['hitCloth', 'cutWax', 0.9],
  tar: ['hitFlesh', 'cutTar', 1],
  silt: ['hitCloth', 'cutSilt', 0.9],
  stone: ['hitStone', 'crackStone', 0.9],
  chalk: ['hitStone', 'crackStone', 0.7],
  slag: ['hitStone', 'crackSlag', 1],
  bronze: ['hitMetal', 'ringBronze', 1],
  bellskin: ['hitFlesh', 'ringBronze', 0.6],
  dough: ['hitFlesh', 'cutTar', 1],
  rope: ['hitCloth', 'cutRope', 1],
};
// what a body most likely wears over what it holds, if the edge has not said
const OVER = { hollow: 'leather', wood: 'wood', rope: 'rope', wax: 'wax', marrow: 'bone', stone: 'stone', slag: 'slag', silt: 'silt', light: 'glass' };
// what runs out of it, as it is heard on the floor
const FALLS = { brine: 'dropsBlood', blood: 'dropsBlood', ink: 'dropsBlood', water: 'dropsWater', tar: 'dropsThick', oil: 'dropsThick', wax: 'dropsThick', silt: 'dropsSand', dust: 'dropsSand', slag: 'dropsSlag', bell: 'dropsSlag', light: 'dropsGlass' };
// what the hero is struck with
const ARMED = {
  hollow: 'metIron', fencer: 'metIron', flenser: 'metIron', deacon: 'metIron', tamsin: 'metIron', casting: 'metFist', mourner: 'metWood', gleaner: 'metWood', hound: 'metTeeth', widow: 'metClaw', chorister: 'metClaw', sisters: 'metIron', unlit: 'metClaw', abbess: 'metFist', hermit: 'metFist', ebb: 'metFist', penitent: 'metFist', caulker: 'metIron', buoyman: 'metIron', vigil: 'metFist', topman: 'metFist', chapel: 'metWood', wether: 'metWood',
}; // prettier-ignore
// What stands there, and what is underfoot. matter: [struck where it stands, an edge drawn through it, what it adds when something comes down on it]
const SOLID = {
  stone: ['strikeStone', 'scrapeStone', ''],
  wood: ['strikeWood', 'scrapeWood', 'landWood'],
  iron: ['strikeIron', 'scrapeIron', 'landIron'],
  bronze: ['strikeBronze', 'scrapeIron', 'landIron'],
  leather: ['strikeWeed', 'scrapeMoss', 'landMoss'], // the stems of the forest, and what they let fall
  bone: ['strikeBone', 'scrapeBone', 'landReef'],
  shell: ['strikeShell', 'scrapeBone', 'landReef'],
  slag: ['strikeSlag', 'scrapeSlag', 'landSlag'],
  glass: ['strikeShell', 'scrapeBone', 'landReef'],
  rope: ['strikeRope', 'scrapeRope', 'strikeRope'],
  silt: ['landSilt', 'scrapeSilt', 'landSilt'],
};
// the floors of TREAD (score.js) in the words of MATTER
const FLOOR_IS = { Silt: 'silt', Wet: 'silt', Reef: 'shell', Wood: 'wood', Rope: 'rope', Moss: 'leather', Slag: 'slag', Bone: 'bone', Metal: 'iron' };

Object.assign(Snd, {
  madeOf: floor => FLOOR_IS[TREAD[floor]] || 'stone',
  hardAt(p) {
    return !p || MATTER[this.madeOf(this.floor(p))].hard > 0.5;
  },
  // what stands within r metres of a point, and what it is made of; null if there is nothing
  stands(p, r = 0.3) {
    let m = null;
    for (const s of World.blockers(p[0], p[2], r)) {
      const d = hypot(s[0] - p[0], s[1] - p[2]) - s[2];
      if (d < r && !(p[1] > s[3])) (r = d), (m = SOLID[s[4]] ? s[4] : 'stone');
    }
    return m;
  },
  // iron meets it: a wall, a trunk, a bell. o: as for play
  strikes(m, o) {
    return this.play((SOLID[m] || SOLID.stone)[0], o);
  },
  scrapes(m, o) {
    return this.play((SOLID[m] || SOLID.stone)[1], o);
  },
  // the same iron comes down on a floor of it
  touches(m, o) {
    return this.play((SOLID[m] || SOLID.stone)[2] || 'strikeStone', o);
  },
  // what the floor adds to something of the weight m that lands on it (Impact.land)
  lands(p, m) {
    if (!this.on()) return;
    const n = SOLID[this.madeOf(this.floor(p))][2];
    if (n && !(this.lean && m < 0.8)) this.play(n, { p, v: clamp(0.25 + 0.42 * sqrt(m), 0.35, 1.25), r: pow(clamp(m, 0.3, 10), -0.1) * (0.94 + random() * 0.12), layer: true });
  },
  // what is inside it, by the name its sounds go under
  inner(f) {
    if (typeof Wounds === 'undefined' || !f.maxHp) return null;
    // one that has not said is judged by its looks, and those may not be there yet
    const def = Wounds.defs[f.kindName];
    if (!f.hides && !(def && def.inside)) return null;
    const d = Wounds.facts(f).inside,
      k = (d && d.is) || d,
      n = (INSIDE[k] && INSIDE[k].like) || k;
    return typeof n === 'string' && this.ix && this.ix.packs['in_' + n] ? n : 'drowned';
  },
  cap: n => n[0].toUpperCase() + n.slice(1),
  // every hurt() of every creature ends here. h: {matter, n, v, speed, at, part, heavy, p}, as Wounds.tell left it; r: what hurt() answered
  struck(f, h, dmg, r) {
    if (!this.on() || r === 'none' || !h || (!h.p && !f.pos)) return;
    const p = h.p || (f.core ? f.core() : f.pos),
      inside = this.inner(f),
      name = h.matter || (r === 'metal' ? 'iron' : r === 'wood' ? 'wood' : OVER[inside] || 'skin'),
      M = MATTER[name] || MATTER.skin,
      [thud, edge, loud] = MET[name] || [M.old, M.sound, 1],
      hard = M.hard || 0,
      blunt = !h.swing || h.shove > 0.5 || h.kind === 'slam',
      dry = Wounds.level === 'none',
      // how big a blow, how big a body, how squarely it met, and how far out along the edge
      k = clamp(dmg / 24, 0.45, 1.7) * (h.heavy ? 1.12 : 1),
      body = pow(clamp(f.mass || (f.maxHp > 400 ? 6 : 1), 0.4, 12), -0.075),
      square = h.n && h.v && h.speed > 0.5 ? clamp(abs(vdot(h.n, h.v)) / h.speed, 0, 1) : 0.6,
      tip = h.at === undefined ? 0.6 : clamp(h.at, 0, 1),
      hurt = f.maxHp ? 1 - clamp(f.hp / f.maxHp, 0, 1) : 0,
      low = body * (1.05 - 0.07 * (k - 1)) * (h.heavy ? 0.93 : 1),
      wob = () => 0.94 + random() * 0.12,
      // near the hand it is a dull chop, at the tip a bright one; a glancing blow has no depth to it
      tone = 5200 + 11000 * tip * (0.55 + 0.45 * (1 - hurt * 0.4));
    f.strikes = { t: this.now(), k, low, hurt, dmg };
    // the weight. What bounces off is all weight
    this.play(thud, { p, v: (0.6 + 0.36 * k) * (0.74 + 0.36 * square) * (r === 'metal' ? 1.15 : 1), r: low * wob() });
    if (r === 'metal' && !hard) this.play('hitMetal', { p, v: 0.6, r: low * wob() });
    if (blunt) this.play('bash', { p, v: 0.4 + 0.35 * k, r: low * wob(), layer: true });
    // the edge
    else if (square < 0.3 && hard < 0.5 && k < 1.1) this.play('nick', { p, v: 0.9, r: (1.15 - 0.2 * tip) * wob() });
    else this.play(edge, { p, v: loud * (0.4 + 0.34 * k) * (1.1 - 0.3 * square), r: low * (0.94 + 0.12 * tip) * wob(), tone, layer: true });
    // what is under it, more of it the more it has been opened. Nothing gets through iron or stone at the first blow
    if (inside && (inside === 'hollow' || (r !== 'metal' && (hard < 0.9 || inside === name || h.heavy))))
      this.play('in' + this.cap(inside), { p, v: (dry ? 0.5 : 1) * (0.34 + 0.3 * k + 0.3 * hurt) * (hard > 0.5 ? 0.6 : 1), r: low * wob(), layer: true });
    // a skull is a skull
    if (/head/i.test(h.part || '') && hard < 0.5 && inside !== 'jelly') this.play('hitBone', { p, v: 0.35 + 0.2 * k, r: 0.92 * wob(), layer: true });
  },
  // the edge is out of it. w: the wound, D deep, 2L long (metres); b: the stroke that made it
  parted(b, w, through) {
    const f = b.foe,
      s = f && f.strikes;
    if (!s || !this.on() || typeof Wounds === 'undefined' || Wounds.level === 'none') return;
    const t = this.now(),
      p = w.world([0, 0, 0]) || f.pos,
      M = MATTER[w.matter] || MATTER.skin,
      inside = this.inner(f),
      soft = !(M.hard > 0.5),
      less = Wounds.level === 'less' ? 0.5 : 1,
      wob = () => 0.94 + random() * 0.12;
    // one stroke may open several places. The first is heard whole, the others are small change
    const again = t - (s.parted || -9) < 0.12;
    s.parted = t;
    if (!through) return;
    const D = w.D,
      run = w.L * 2,
      d = Wounds.facts(f),
      bone = (typeof d.inside === 'string' ? INSIDE[d.inside] : d.inside.bone ? d.inside : INSIDE[d.inside.is] || {}).bone,
      rings = d.inside.rings; // what its bones sound like, if they are not bones
    if (soft && !again) {
      if (run > 0.2) this.play('tearLong', { p, v: less * clamp(0.3 + run * 1.1, 0.4, 0.95), r: clamp(1.35 - run * 0.9, 0.78, 1.2) * wob(), layer: true });
      if (D > 0.036 || f.dead) this.play('cutDeep', { p, v: less * clamp(0.3 + D * 9, 0.4, 0.9), r: s.low * wob(), layer: true });
    }
    // it reached the bone, or went through it
    if (bone && bone[3] && D > bone[3] * 0.72 && !again) this.play(rings || (D > bone[3] || f.dead ? 'boneSnap' : 'boneNick'), { p, v: 0.45 + 0.3 * s.k, r: s.low * wob(), layer: true });
    if (inside) this.play('out' + this.cap(inside), { p, v: less * clamp(0.3 + D * 11 + 0.25 * s.hurt, 0.3, 1) * (again ? 0.4 : 1), r: s.low * clamp(1.22 - D * 6, 0.85, 1.2) * wob(), at: t + 0.03 + random() * 0.05, layer: true });
    this.falls(p, d.blood, less * clamp(0.35 + D * 12 + 0.3 * s.hurt, 0.35, 1.1) * (again ? 0.5 : 1));
  },
  // what left the wound at p comes down
  falls(p, blood, v) {
    const n = FALLS[blood && blood.is],
      t = this.now();
    if (!n || t < (this.fallT || 0)) return;
    this.fallT = t + 0.16;
    const g = World.height(p[0], p[2], p[1]),
      floor = g === g ? g : p[1] - 1,
      h = max(0.05, p[1] - max(floor, 0)),
      up = 1.2 + random() * 1.2,
      late = (up + sqrt(up * up + 19.6 * h)) / 9.8,
      sea = floor < -0.02;
    this.play(sea && !blood.dust ? 'dropsWater' : n, { p: [p[0], max(floor, 0), p[2]], v, r: (sea ? 0.8 : 1) * (0.88 + random() * 0.24), at: t + late, layer: true });
  },
});
if (typeof Bus !== 'undefined')
  Bus.on('hurt', e => {
    const f = e && e.by,
      n = f && ((f.clip && f.clip.met) || ARMED[Snd.kind(f)]); // a move that strikes with something else says so
    if (n && G.player) Snd.play(n, { p: G.player.pos, v: clamp(0.45 + (e.dmg || 10) / 60, 0.5, 1), r: pow(clamp(f.mass || 1, 0.5, 10), -0.06) * (0.94 + random() * 0.12), layer: true });
  });
