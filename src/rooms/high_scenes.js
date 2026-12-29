// ───────────────────────── what people have left on the high floors, region by region ─────────────────────────
// One scene a line. Everything is set against the free side of the floor, where no way comes in: [mesh, how far out (0 the middle, 1 the edge), how far aside,
// turned by, size, { more }]. ring: [meshes, how many, how far out, size] round the rest of it. fire: how far out, aside, how large · glow: [r, g, b], how far ·
// nacre: [from, to] · item, sign: whether there is one, by chance
const HIGH_SCENES = {
  shoal: {
    // somebody rowed him all the way up here, and turned him to the open sea
    saint: { kind: 'quiet', w: 1, r: [5, 10], foes: [0, 1], put: [['saint', 0.78, 0, PI, 1], ['candles', 0.6, 0.18, 0, 1.2], ['candles', 0.62, -0.2, 1, 0.9], ['slab1', 0.6, 0, 0.3, 1.1]], glow: [[0.4, 1.1, 1.1], 6], nacre: [10, 26], sign: 0.4 },
    // it never rang again
    bell: { kind: 'fight', w: 1, r: [6, 11], foes: [1.4, 3.4], put: [['sho_bell', 0.35, 0.1, 0.4, 0.9, { lean: 0.35, sink: 0.4 }], ['rock1', 0.75, 0.4, 1, 0.8]], ring: [['rock2', 'tubes', 'bones'], 5, 0.8, 1], nacre: [16, 40] },
    // they had only just sat down
    supper: { kind: 'quiet', w: 1, r: [5, 10], foes: [0, 1.2], put: [['sho_table', 0.45, 0, PI / 2, 0.95], ['candles', 0.8, 0.3, 0, 1], ['sho_jars', 0.8, -0.35, 1, 1]], glow: [[1.6, 0.9, 0.35], 6], nacre: [12, 30], sign: 0.55 },
    // a little temple that came down with its rock, still in a ring
    temple: { kind: 'fight', w: 1.2, r: [7, 12], foes: [2, 4], ring: [['pillarC', 'pillarB', 'pillarC', 'pillarB'], 6, 0.74, 0.85], put: [['anemone', 0, 0, 0, 1.4], ['slab2', 0.1, 0.1, 0.5, 1.2]], glow: [[0.35, 0.9, 1], 6], nacre: [20, 48] },
    // whoever lived in it left the lamp burning
    shell: { kind: 'treasure', w: 0.9, r: [6, 11], foes: [0.8, 2.6], put: [['sho_shell', 0.62, 0, PI, 0.9, { sink: 0.3 }], ['sho_jars', 0.5, 0.42, 0, 1], ['fan', 0.75, -0.5, 0, 1.2]], glow: [[1, 0.75, 0.5], 6], nacre: [30, 70], item: 0.35 },
    // the back of something that lay down here
    bones: { kind: 'fight', w: 1, r: [5.5, 11], foes: [1.2, 3.2], put: [['vertebra', 0.45, 0, 0.2, 0.75, { sink: 0.35 }], ['vertebra', 0.62, 0.32, 0.6, 0.6, { sink: 0.4 }], ['vertebra', 0.6, -0.33, -0.3, 0.62, { sink: 0.4 }]], ring: [['bones', 'anemone', 'branch'], 5, 0.75, 1.1], nacre: [14, 36] },
    // let go from very high up
    anchor: { kind: 'vista', w: 0.8, r: [6, 12], foes: [0, 1.6], put: [['anchor', 0.6, 0.1, 0.8, 0.95, { lean: 0.3, sink: 0.6 }], ['rock0', 0.7, -0.35, 1, 0.8]], ring: [['tubes', 'fan', 'rock2'], 4, 0.8, 1], nacre: [10, 24], sign: 0.3 },
  },
  parish: {
    // a chapel without its walls. They still come
    chapel: { kind: 'fight', w: 1.2, r: [6.5, 12], foes: [2, 4], put: [['par_shrine', 0.8, 0, PI, 0.8], ['par_pew', 0.2, 0.3, PI, 1], ['par_pew', 0.2, -0.3, PI, 1], ['par_pew', -0.12, 0.32, PI, 1], ['par_candles', 0.58, 0.16, 0, 1.2]], glow: [[1.5, 1, 0.45], 7], nacre: [18, 44] },
    // it will not dry
    washing: { kind: 'quiet', w: 1, r: [5, 10], foes: [0, 1], put: [['par_washing', 0.6, 0, PI / 2, 0.8], ['par_cask', 0.45, 0.4, 0, 0.9], ['par_creels', 0.62, -0.45, 1, 0.9]], nacre: [8, 24], sign: 0.4 },
    // the pilot marked every rock but this one
    pilot: { kind: 'treasure', w: 1, r: [5, 10], foes: [0.8, 2.6], put: [['par_chart', 0.72, 0, PI, 0.95], ['par_table', 0.4, 0.12, 0.2, 1], ['par_cask', 0.66, 0.42, 0, 0.9]], glow: [[1.5, 0.95, 0.4], 6], nacre: [30, 66], item: 0.35, sign: 0.4 },
    // she faces the way they came from
    figure: { kind: 'vista', w: 0.9, r: [6, 12], foes: [0, 1.4], put: [['par_figurehead', 0.72, 0, 0, 0.8], ['par_rudder', 0.5, 0.42, 0.8, 0.9, { lean: 0.2 }]], glow: [[0.5, 1.1, 0.8], 6], nacre: [10, 24], sign: 0.35 },
    // nets to mend, and nobody's hands
    netloft: { kind: 'fight', w: 1.1, r: [5.5, 11], foes: [1.4, 3.6], put: [['par_net', 0.66, 0.2, PI / 2 + 0.3, 0.9], ['par_pegs', 0.66, -0.32, PI, 0.95]], ring: [['par_creels', 'par_cask', 'par_oar', 'par_creels'], 5, 0.78, 0.95], nacre: [14, 38] },
    // three who were too important for the ground
    tombs: { kind: 'fight', w: 0.9, r: [6, 12], foes: [1.8, 3.8], put: [['par_tomb', 0.6, 0, 0, 0.95], ['par_tomb', 0.45, 0.48, 0.2, 0.95], ['par_tomb', 0.45, -0.48, -0.2, 0.95], ['par_candles', 0.36, 0, 0, 1.2]], nacre: [18, 46], sign: 0.3 },
    // the last boat. It was to be ready by spring
    boat: { kind: 'treasure', w: 0.8, r: [7.5, 12], foes: [1, 3], put: [['par_ribs', 0.45, 0, PI / 2, 1.1], ['par_oar', 0.66, 0.5, 0.4, 1], ['par_cask', 0.7, -0.5, 0, 1]], ring: [['par_kerb', 'par_creels'], 3, 0.8, 0.9], nacre: [30, 74], item: 0.3 },
  },
  kelp: {
    // the cloth goes on without her
    loom: { kind: 'fight', w: 1.1, r: [5.5, 11], foes: [1.4, 3.4], put: [['kel_loom', 0.66, 0, PI, 0.95], ['kel_things', 0.36, 0.4, 0.5, 0.9], ['kel_shroud', 0.55, -0.5, 0.6, 0.9]], glow: [[1.5, 1.2, 0.4], 6], nacre: [16, 40] },
    // hung out to dry, a long time ago
    racks: { kind: 'quiet', w: 1, r: [5, 10], foes: [0, 1.2], put: [['kel_rack', 0.66, 0.2, PI / 2, 0.95], ['kel_rack', 0.36, 0.42, PI / 2 + 0.2, 0.9], ['kel_creel', 0.55, -0.4, 0, 1]], nacre: [8, 26], sign: 0.4 },
    // still warm
    kiln: { kind: 'fight', w: 1, r: [5.5, 11], foes: [1.6, 3.6], put: [['kel_kiln', 0.62, 0, PI, 1], ['kel_log', 0.5, 0.45, 0.6, 0.8], ['kel_stump', 0.36, -0.36, 0, 1]], fire: [0.62, 0, 0.3], glow: [[2.2, 1.1, 0.35], 7], nacre: [16, 42] },
    // one notch for every one who went down
    tally: { kind: 'quiet', w: 0.9, r: [5, 10], foes: [0, 1], put: [['kel_tally', 0.74, 0.12, PI, 1], ['kel_tally', 0.7, -0.24, PI + 0.3, 0.9], ['kel_stump', 0.45, 0, 0, 1]], nacre: [10, 26], sign: 0.65 },
    // they sleep up here. Do not wake them
    slings: { kind: 'fight', w: 1.1, r: [6, 12], foes: [2, 4], ring: [['kel_sling', 'kel_sling', 'kel_shroud'], 5, 0.68, 0.95], put: [['kel_mat', 0, 0, 0, 1.2]], glow: [[1.3, 1.1, 0.4], 6], nacre: [18, 44] },
    // what grows where nobody treads
    garden: { kind: 'treasure', w: 1, r: [5.5, 11], foes: [0.6, 2.4], put: [['kel_sponge', 0.66, 0.1, 0, 1], ['kel_bloom', 0.42, 0.42, 0, 1.1], ['kel_bloom', 0.5, -0.36, 1, 0.9]], ring: [['kel_urchins', 'kel_fern', 'kel_palm'], 6, 0.78, 1.1], glow: [[0.9, 1.3, 0.5], 6], nacre: [30, 68], item: 0.3 },
    // turned over for the winter
    coracle: { kind: 'treasure', w: 0.9, r: [5, 10], foes: [0.8, 2.6], put: [['kel_trestle', 0.6, 0, PI / 2, 1], ['kel_coracle', 0.6, 0, PI / 2, 1, { y: 0.78 }], ['kel_creel', 0.45, 0.45, 0, 1]], nacre: [28, 62], item: 0.35 },
  },
  vents: {
    // the last blow is still in the iron
    smith: { kind: 'fight', w: 1.1, r: [5.5, 11], foes: [1.6, 3.6], put: [['ven_anvil', 0.4, 0, PI / 2, 1], ['ven_tub', 0.6, 0.36, 0, 0.9], ['ven_hook', 0.78, -0.25, PI, 0.8]], glow: [[2.2, 0.9, 0.3], 7], nacre: [16, 42] },
    // poured, and never opened
    moulds: { kind: 'fight', w: 1, r: [6, 12], foes: [1.8, 3.8], put: [['ven_mould', 0.62, 0, PI, 0.9], ['ven_mould', 0.5, 0.48, PI + 0.3, 0.85], ['ven_mould', 0.5, -0.48, PI - 0.3, 0.85]], ring: [['ven_clinker', 'ven_slag'], 4, 0.8, 0.9], nacre: [18, 46] },
    // small ones, for the wrists of children
    bells: { kind: 'quiet', w: 1, r: [5.5, 11], foes: [0, 1.4], put: [['ven_bells', 0.68, 0, PI / 2, 0.85], ['ven_table', 0.36, 0.36, 0.3, 0.95]], glow: [[1.8, 0.9, 0.35], 6], nacre: [10, 28], sign: 0.5 },
    // what did not go into the bell
    crucibles: { kind: 'treasure', w: 1, r: [5, 10], foes: [0.8, 2.8], put: [['ven_crucibles', 0.64, 0.12, 0, 1], ['ven_ladle', 0.6, -0.4, 1.2, 0.85], ['ven_slag', 0.74, 0.5, 0, 0.7]], glow: [[2.4, 0.8, 0.25], 6], nacre: [30, 70], item: 0.3 },
    // everything is weighed here, also whoever weighs
    scale: { kind: 'quiet', w: 0.9, r: [5.5, 11], foes: [0, 1.2], put: [['ven_scale', 0.6, 0, PI, 0.95], ['ven_tub', 0.5, 0.44, 0, 0.9], ['ven_table', 0.5, -0.42, 0.4, 0.95]], nacre: [12, 30], sign: 0.6 },
    // it cracked on a Sunday. They heard it as far as the Shoal
    broken: { kind: 'vista', w: 0.9, r: [5.5, 11], foes: [0, 1.6], put: [['ven_brokenbell', 0.58, 0, 0.5, 1.05], ['ven_plate', 0.3, 0.3, 0.7, 1]], ring: [['ven_worms', 'ven_clinker', 'ven_crag'], 4, 0.8, 0.8], nacre: [10, 26], sign: 0.45 },
    // the crane went on turning for a year
    crane: { kind: 'fight', w: 0.8, r: [7.5, 12], foes: [2, 4], put: [['ven_crane', 0.7, 0, PI, 0.85], ['ven_tub', 0.34, 0.4, 0, 0.95]], ring: [['ven_slag', 'ven_plate', 'ven_crucibles'], 4, 0.78, 0.9], nacre: [20, 48] },
  },
};
for (const region in HIGH_SCENES)
  for (const id in HIGH_SCENES[region]) {
    const S = HIGH_SCENES[region][id];
    Rooms.add('high.' + region.slice(0, 2) + '_' + id, {
      region, kind: S.kind, high: true, name: '', r: S.r, weight: S.w * 1.5, foes: S.foes,
      build(c) {
        const a = STAGE_.free(c), at = (o, q) => [(sin(a) * o + cos(a) * q) * c.r, (cos(a) * o - sin(a) * q) * c.r], had = [];
        c.focus(...at(0.3, 0));
        for (const [m, o, q, turn, s, more] of S.put || []) {
          const [x, z] = at(o, q);
          if (o > 0.25 && c.inWay(x, z, 0.4)) continue;
          had.push([x, z]);
          c.place(m, x, z, { yaw: a + turn + c.rnd(-0.12, 0.12), s: s * c.rnd(0.95, 1.06), sink: 0.03, ...more });
        }
        if (S.ring) {
          const [l, n, o, s] = S.ring, a0 = c.rnd(TAU);
          for (let i = 0; i < n; i++) {
            const b = a0 + ((i + c.rnd(-0.2, 0.2)) / n) * TAU, x = sin(b) * c.r * o, z = cos(b) * c.r * o;
            if (c.inWay(x, z, 1) || had.some(p => hypot(p[0] - x, p[1] - z) < 1.9)) continue;
            c.place(l[i % l.length], x, z, { yaw: b + PI + c.rnd(-0.5, 0.5), s: s * c.rnd(0.85, 1.12), sink: 0.05 });
          }
        }
        if (S.fire) c.flame(...(([x, z]) => [x, 0.25, z])(at(S.fire[0], S.fire[1])), S.fire[2]);
        if (S.glow) c.light((([x, z]) => [x, 1.3, z])(at(0.5, 0)), ...S.glow);
        const f = at(0.3, c.chance(0.5) ? 0.22 : -0.22), g = at(0.78, c.chance(0.5) ? 0.3 : -0.3);
        if (S.sign && c.chance(S.sign)) c.sign('*', ...f, a);
        if (S.nacre) c.nacre(c.int(...S.nacre), ...g);
        if (S.item && c.chance(S.item)) c.item('*', ...at(0.55, 0.05));
        c.foes(...at(-0.05, 0), c.r * 0.4);
      },
    });
  }
