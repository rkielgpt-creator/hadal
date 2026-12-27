// ───────────────────────── what stands in a room can be heard: rope works, hulls knock, nets drip ─────────────────────────
// mesh: [sound, how high up it is made, seconds of rest between, at least and at most]
const HEARD = {
  // the Shoal
  ribA: ['shoalRibs', 5, 18, 50],
  ribB: ['shoalRibs', 5, 18, 50],
  ribC: ['shoalRibs', 2, 18, 50],
  vertebra: ['shoalRibs', 2, 20, 60],
  anchor: ['shoalChain', 2, 16, 48],
  ship: ['shoalShip', 0, 26, 80],
  anemone: ['shoalPolyps', 0.3, 7, 24],
  tubes: ['shoalPolyps', 0.6, 7, 24],
  fan: ['shoalPolyps', 0.6, 9, 30],
  saint: ['shoalSaint', 2.2, 30, 90],
  sho_bell: ['shoalDiver', 1.6, 12, 36],
  sho_shell: ['shoalRibs', 1, 14, 40],
  sho_orrery: ['shoalOrrery', 2, 9, 28],
  sho_jelly: ['shoalJelly', 0.4, 10, 32],
  sho_table: ['shoalPolyps', 1, 9, 30],
  // the Drowned Parish
  par_organ: ['parishOrgan', 3, 14, 44],
  par_font: ['parishFont', 0.9, 7, 22],
  par_tomb: ['parishSlab', 0.6, 20, 60],
  par_rudder: ['parishTimber', 1, 22, 64],
  par_aloft: ['parishTether', 2, 14, 40],
  par_tether: ['parishTether', 0.8, 14, 40],
  par_net: ['parishNets', 1.4, 9, 30],
  par_votive: ['parishVotive', 0, 8, 26],
  par_garland: ['parishVotive', 3, 12, 36],
  par_vault: ['parishTimber', 5, 14, 42],
  par_ribs: ['parishTimber', 3, 14, 42],
  par_bow: ['parishTimber', 3, 18, 50],
  par_oar: ['parishOars', 1, 14, 44],
  par_pegs: ['parishCoats', 1.4, 14, 40],
  par_shrine: ['parishCoats', 2, 20, 60],
  par_table: ['parishPlates', 0.9, 12, 40],
  // the Long Kelp
  kel_loom: ['kelpLoom', 1.4, 12, 36],
  kel_bloom: ['kelpBloom', 0.8, 8, 22],
  kel_sponge: ['kelpSponge', 0.6, 9, 28],
  kel_nest: ['kelpNest', 0, 14, 40],
  kel_rack: ['kelpLeaves', 1.6, 10, 30],
  kel_curtain: ['kelpLeaves', 2, 14, 44],
  kel_washing: ['kelpLeaves', 1.6, 8, 24],
  kel_coracles: ['kelpHulls', 0, 9, 30],
  kel_coracle: ['kelpHulls', 0.5, 24, 70],
  kel_lamp: ['kelpCage', 0, 12, 36],
  kel_sling: ['kelpRopes', 1.6, 12, 36],
  kel_ropewalk: ['kelpRopes', 5, 9, 28],
  kel_trestle: ['kelpRopes', 1, 12, 36],
  kel_fist: ['kelpRopes', 2, 10, 30],
  kel_urchins: ['kelpRasp', 0.1, 5, 16],
  kel_kiln: ['kelpKiln', 0.8, 14, 40],
  kel_tower: ['kelpCreak', 9, 14, 40],
  kel_log: ['kelpCreak', 0.5, 26, 80],
  // the Foundry
  ven_bell: ['ventsBells', 1.6, 12, 40],
  ven_bells: ['ventsBells', 3, 12, 40],
  ven_brokenbell: ['ventsBells', 0.6, 18, 60],
  ven_crane: ['ventsHook', 4, 12, 36],
  ven_hook: ['ventsHook', 2, 10, 32],
  ven_ladle: ['ventsHook', 2, 14, 44],
  ven_scale: ['ventsHook', 2, 14, 44],
  ven_worms: ['ventsWorms', 0.5, 7, 24],
  ven_tub: ['ventsTub', 0.8, 10, 30],
  ven_slag: ['ventsTick', 0.2, 6, 20],
  ven_slagwall: ['ventsTick', 1, 8, 26],
  ven_mould: ['ventsTick', 0.4, 8, 26],
  ven_crucibles: ['ventsTick', 0.4, 8, 26],
  ven_furnace: ['ventsTick', 1, 6, 20],
  ven_smoker: ['ventsChimney', 3, 0, 0],
  ven_smokerb: ['ventsChimney', 2, 0, 0],
};
// What things are made of, by the names of their meshes and in the words of MATTER (src/core/wounds.js). What is not here is stone. A blade that meets one of
// them rings on it (src/core/clash.js), and it sounds like it. tests/matter.js holds this against the skins of the meshes themselves
const MADE = {};
for (const [is, names] of Object.entries({
  wood: `ship par_litter par_deck par_cask par_lamp par_pew par_oar par_chart par_pegs par_table par_ogives par_ribs par_garland par_house par_shrine par_stern par_bow
    par_mast par_arch par_cradle par_belfry par_vault par_aloft par_spire par_cathedral par_rudder par_organ par_votive par_candles
    kel_creel kel_lamp kel_coracle kel_tally kel_withy kel_tower kel_rack ven_table ven_quench`,
  leather: `kelp kel_stand kel_standb kel_rootwall kel_trunk kel_trunkb kel_ladder kel_curtain kel_spire kel_canopy kel_bull kel_bullb kel_palm kel_fern kel_gate kel_line
    kel_mat kel_litter kel_turf kel_shroud kel_sling kel_stump kel_log kel_fist kel_hollow kel_bloom kel_urchins anemone sho_jelly lod_root`, // stems, leaves and what is as tough
  bone: 'bones ribA ribB ribC vertebra skull kel_rounds',
  shell: 'fan branch tubes sho_shell sho_table par_font kel_crust kel_sponge',
  iron: `anchor link ven_stack ven_gate ven_lamp ven_ladle ven_anvil ven_tub ven_scale ven_crane ven_hook ven_plate lod_anchor lod_ladle lod_chain lod_links lod_tail lod_heap`,
  bronze: 'sho_orrery sho_bell ven_bell ven_bells ven_brokenbell lod_bell',
  slag: 'ven_slag ven_slagwall ven_clinker ven_runnel lod_melt',
  rope: 'par_creels par_tether par_net par_washing kel_coracles kel_trestle kel_washing kel_loom kel_nest kel_ropewalk lod_rope',
}))
  for (const n of names.split(/\s+/)) MADE[n] = is;
// what sounds when somebody goes through it: [sound, how near]
const BRUSHED = {
  kel_curtain: ['kelpPart', 1.7],
  kel_rack: ['kelpPart', 1.5],
  kel_washing: ['kelpPart', 1.6],
  kel_bull: ['kelpFruit', 1.1],
  kel_bullb: ['kelpFruit', 0.9],
  par_net: ['parishNets', 1.6],
};
// What is heard to set when the light first gets to a room (src/audio/rising.js): the greatest things that stand there, as [x, y, z, how high, how great,
// what it is made of]. Of a hundred alike only a few are named
function setting(puts, G) {
  const seen = new Map();
  return puts
    .filter(p => !p.air && !/^(spire|path|grow)$/.test(p.role) && p.k.h * p.s > 0.7)
    .map(p => [p, Math.sqrt(p.k.h * Math.max(p.k.w, p.k.d)) * p.s])
    .sort((a, b) => b[1] - a[1] || a[0].wx - b[0].wx || a[0].wz - b[0].wz)
    .map(([p, g]) => {
      const n = seen.get(p.m) || 0;
      seen.set(p.m, n + 1);
      return [p, g, g * Math.pow(0.8, n)];
    })
    .sort((a, b) => b[2] - a[2])
    .slice(0, 18)
    .map(([p, g]) => [G(p.wx), G(p.gy), G(p.wz), G(p.k.h * p.s), G(g), MADE[p.m] || 'stone']);
}
// At most four voices to a room, each from one of the things that make it. What the room was given by hand comes before what grew there, and what
// there is least of before what there is most of: that is what the room is about. `said` are sounds the room asked for itself
function overheard(puts, G, said = []) {
  const by = new Map(),
    brush = [];
  for (const p of puts) {
    const h = HEARD[p.m],
      b = BRUSHED[p.m];
    if (p.role === 'spire') continue;
    if (h && !said.includes(h[0])) by.has(h[0]) ? by.get(h[0]).push(p) : by.set(h[0], [p]);
    if (b && !p.air) brush.push({ name: b[0], r: b[1] * p.s, p: [G(p.wx), G(p.gy), G(p.wz)] });
  }
  const sounds = [...by]
    .map(([name, l]) => {
      const own = l.filter(p => /^(own|landmark|mid)$/.test(p.role));
      return own.length ? [name, own, 1] : [name, l, 0];
    })
    .sort((a, b) => b[2] - a[2] || a[1].length - b[1].length || (a[0] < b[0] ? -1 : 1))
    .filter((q, i, l) => i < 4 && (q[2] || i < (l[0][2] ? 3 : 4)))
    .map(([name, l, own]) => {
      // the place decides which, so that it is the same one every time
      const p = l[Math.floor(gmix(l.length, Math.round(l[0].wx * 10)) / 4294967296 * l.length) % l.length],
        h = HEARD[p.m];
      return { name, p: [G(p.wx), G(p.gy + h[1] * p.s), G(p.wz)], every: own ? [h[2], h[3]] : [h[2] * 1.7, h[3] * 1.7] };
    });
  return { sounds, brush, sets: setting(puts, G) };
}
