// ───────────────────────── what plays where: music by region and keeper, ambience by place ─────────────────────────
// Music is made of cells: pieces a few bars long, each with its own ringing tail, laid end to end on a clock.
//   bed      a still loop under everything       lean   unease, when something is near
//   says     phrases, with long rests between    fight  cells taken in turn once blows are traded
//   high     sung or blown over the fight when it gets worse     kit, beats   drums, struck as they are needed
// Tempi are in the smallest beat the bar is counted in: eighths in the Parish (six) and the Kelp (seven).
// Drum patterns: one string for each level of danger, the bar divided evenly. Letters are drums of the kit, capitals are blows.
const SCORE = {
  shoal: {
    bed: 'shoal_bed',
    lean: 'shoal_lean',
    title: 'shoal_title',
    says: ['shoal_say1', 'shoal_say2', 'shoal_say3', 'shoal_say4', 'shoal_say5'],
    fight: {
      bpm: 96,
      bar: 4,
      cells: ['shoal_f1', 'shoal_f2'],
      high: ['shoal_h1', 'shoal_h2'],
      kit: 'skin',
      beats: ['D.......d...s...', 'D..s..k.D..sd.k.', 'D.kst.kdD.ksT.kd'],
      fill: 'D.k.t.k.d.t.DtTD',
    },
  },
  parish: {
    bed: 'parish_bed',
    lean: 'parish_lean',
    says: ['parish_say1', 'parish_say2', 'parish_say3', 'parish_say4'],
    fight: {
      bpm: 252,
      bar: 6,
      cells: ['parish_f1', 'parish_f2'],
      high: ['parish_h1', 'parish_h2'],
      kit: 'hull',
      beats: ['D.....k.....', 'D...r.d...k.', 'D.k.k.O.k.dk'],
      fill: 'D.k.d.O.d.DD',
      last: 'c',
    },
  },
  kelp: {
    bed: 'kelp_bed',
    lean: 'kelp_lean',
    says: ['kelp_say1', 'kelp_say2', 'kelp_say3', 'kelp_say4'],
    fight: {
      bpm: 336,
      bar: 7,
      cells: ['kelp_f1', 'kelp_f2'],
      high: ['kelp_h1', 'kelp_h2'],
      kit: 'reed',
      beats: ['D...k...k.s...', 'D.s.k.s.D.k.k.', 'Dkskt.skDkktkt'],
      fill: 'D.ttD.ttDtDtDh',
    },
  },
  vents: {
    bed: 'vents_bed',
    lean: 'vents_lean',
    says: ['vents_say1', 'vents_say2', 'vents_say3', 'vents_say4'],
    fight: {
      bpm: 108,
      bar: 4,
      cells: ['vents_f1', 'vents_f2'],
      high: ['vents_h1', 'vents_h2'],
      kit: 'forge',
      beats: ['D.....a.....a...', 'D..s..a.D..s..a.', 'D.asd.a.H.asD.at'],
      fill: 'D.a.D.a.HtHtHHHH',
      last: 'h',
    },
  },
  ossuary: {
    bed: 'ossuary_bed',
    lean: 'ossuary_lean',
    says: ['ossuary_say1', 'ossuary_say2', 'ossuary_say3', 'ossuary_say4'],
    fight: {
      bpm: 133.33333,
      bar: 4,
      cells: ['ossuary_f1', 'ossuary_f2'],
      high: ['ossuary_h1', 'ossuary_h2'],
      kit: 'bone',
      beats: ['D.e.........s...', 'D.e.k...D.e.k.s.', 'D.ekk.skD.ekC.sk'],
      fill: 'D.e.D.e.CkCkCCCC',
      last: 'c',
    },
  },
  unsounded: {
    bed: 'unsounded_bed',
    lean: 'unsounded_lean',
    says: ['unsounded_say1', 'unsounded_say2', 'unsounded_say3'],
    fight: {
      bpm: 108,
      bar: 4,
      cells: ['unsounded_f1', 'unsounded_f2'],
      high: ['unsounded_h1'],
      kit: 'void',
      beats: ['D.......b...k...', 'D...k.k.B...k.k.', 'D.kkb.k.C.kkb.kB'],
      fill: 'D.k.D.k.CkCkBBBC',
      last: 'c',
    },
  },
};
// Keepers and their like: one entry of `form` for each act. In act two of Saint Ebb his own weight falls every five while the song pulls every
// six, so his drum pattern is five bars long.
const KEEPERS = {
  hermit: {
    form: [
      { bpm: 92, bar: 4, cells: ['hermit_a', 'hermit_b'], kit: 'hands', beats: ['D.h.k.D.h.h.D.hk', 'D.hhk.D.hkh.D.hh'], fill: 'DhhhDhhhDhhhDDDB' },
    ],
  },
  ondrel: {
    form: [
      { bpm: 104, bar: 3, cells: ['ondrel_1a', 'ondrel_1b'], kit: 'veil', beats: ['D.......k...', 'D...k...t.k.', 'D.......k...', 'D...t...T.k.'] },
      { bpm: 132, bar: 4, cells: ['ondrel_2a', 'ondrel_2b'], kit: 'veil', beats: ['D..k..D.k..kD.k.', 'D..k..D.kTkkD.TT'], fill: 'D.TTD.TTDTTTDDDG' },
    ],
  },
  ebb: {
    form: [
      {
        bpm: 180,
        bar: 6,
        cells: ['ebb_1a', 'ebb_1b'],
        kit: 'hull',
        beats: ['D.....r.....', 'C.....r...k.', 'D.....r.....', 'C...r.O...r.'],
        last: 'c',
      },
      {
        bpm: 180,
        bar: 6,
        span: 5,
        cells: ['ebb_2a', 'ebb_2b'],
        kit: 'hull',
        beats: ['D.....k.d.D.....k.D.D.....k.d.D...k.k.D.D.....k.d.D...k.O.k.'],
        last: 'c',
      },
    ],
  },
  sisters: {
    form: [
      { bpm: 138, bar: 3, cells: ['sisters_1a', 'sisters_1b'], kit: 'reed', beats: ['D...s...s...', 'D...k...s.k.'] },
      { bpm: 156, bar: 3, cells: ['sisters_2a', 'sisters_2b'], kit: 'reed', beats: ['D.k.s.k.t.k.', 'D.k.t.k.D.tk'], fill: 'D.t.D.t.DtDt' },
    ],
  },
  tamsin: {
    form: [
      { bpm: 96, bar: 4, cells: ['tamsin_1a', 'tamsin_1b'], kit: 'forge', beats: ['H.......H...a...', 'H.....a.H..s..a.'], last: 'h' },
      {
        bpm: 112,
        bar: 4,
        cells: ['tamsin_2a', 'tamsin_2b'],
        kit: 'forge',
        beats: ['H.s.d.s.H.s.d.aa', 'H.s.d.s.H.sad.aa'],
        fill: 'H.D.H.D.HDHDHHHH',
        last: 'h',
      },
    ],
  },
  marrow: {
    form: [
      { bpm: 100, bar: 3, cells: ['marrow_1a', 'marrow_1b'], kit: 'bone', beats: ['D.e.........', 'D.e.....k...'], last: 'c' },
      { bpm: 100, bar: 3, cells: ['marrow_2a', 'marrow_2b'], kit: 'bone', beats: ['D.e.k.s.k.k.', 'D.e.k.s.C.kk'], fill: 'D.k.C.k.CkCC', last: 'c' },
    ],
  },
  unsounded: {
    form: [
      { bpm: 120, bar: 4, cells: ['unsounded_1a', 'unsounded_1b'], kit: 'void', beats: ['D.....k.b...k...', 'D..k..k.B..k..k.'], last: 'c' },
      {
        bpm: 120,
        bar: 4,
        cells: ['unsounded_2a', 'unsounded_2b'],
        kit: 'void',
        beats: ['D.k.b.k.C.k.b.kk', 'D.kkb.k.C.kkB.kB'],
        fill: 'D.B.D.B.CBCBCCCC',
        last: 'c',
      },
    ],
  },
};
// which theme answers to which creature
const THEME = {
  abbess: 'ondrel',
  vael: 'sisters',
  vesper: 'sisters',
  sister: 'sisters',
  bellfoundress: 'tamsin',
  deacon_marrow: 'marrow',
  saint_ebb: 'ebb',
};
// three ways to end, the end of the prologue, and what plays over the names if you made the last thing real: the beginning, again
const ENDINGS = { light: 'end_light', dark: 'end_dark', go: 'end_go', shoal: 'shoal_end', again: 'shoal_title' };
// air: what most of the place is like (HALLS); events: things that happen far off, seldom, `every` so many seconds, `d` metres away and `y` above
// his feet. Some go by at `go` metres a second, nearest to him halfway; some are answered from the other side, `back` seconds later. `at` and `round`: it stands on the
// horizon (horizon.js), in degrees to the right of the landmark, and with `end` it is the landmark. `first`: so many seconds after he has come here
const PLACES = {
  shoal: {
    air: 'open',
    bed: 'shoal_amb',
    pack: 'amb_shoal',
    mat: 'stone',
    events: [
      { n: 'shoalBell', at: [56, 84, 127, 241, 282, 320], every: [26, 70], v: 0.75 },
      { n: 'shoalBuoy', every: [40, 110], d: [14, 26], y: 18 },
      { n: 'shoalGroan', every: [35, 90], d: [16, 30], y: 16 },
      { n: 'shoalSlap', every: [14, 40], d: [10, 20], y: 20 },
      { n: 'shoalPass', every: [60, 160], d: [16, 22], y: 24 },
      { n: 'leviathan', every: [50, 130], d: [22, 34], y: 22, v: 0.8, r: [0.7, 1.15] },
      { n: 'seaBubbles', every: [9, 28], d: [5, 14], y: 0.5, r: [0.8, 1.2] },
      { n: 'seaClicks', every: [12, 34], d: [5, 13], y: 0.6, r: [0.85, 1.15] },
      { n: 'seaGust', every: [16, 48], d: [8, 18], y: 5, r: [0.8, 1.2] },
      { n: 'seaStones', every: [24, 70], d: [8, 18], y: 1, r: [0.8, 1.2] },
      { n: 'shoalHull', every: [70, 190], d: [3, 12], y: 15, go: 3.4, reach: 13 },
      { n: 'shoalHerd', every: [80, 210], d: [2, 9], y: 11, go: 4.6, reach: 11 },
      { n: 'shoalCurtain', every: [45, 130], d: [4, 10], y: 1, go: 3.4, reach: 8 },
      { n: 'shoalStair', at: 0, every: [50, 130], first: 9, end: true },
      { n: 'shoalBones', at: 273, every: [60, 160] },
      { n: 'shoalSurf', at: [170, 185, 200], every: [35, 100] },
      { n: 'farRigging', at: [77, 247, 339], every: [45, 140] },
      { n: 'farBell', round: [56, 84, 127, 241, 282, 320], every: [70, 200] },
    ],
  },
  parish: {
    air: 'cloister',
    bed: 'parish_amb',
    pack: 'amb_parish',
    mat: 'wood',
    events: [
      { n: 'parishGroan', every: [12, 38], d: [10, 24], y: 6 },
      { n: 'parishRope', every: [16, 50], d: [8, 18], y: 9 },
      { n: 'parishNext', every: [55, 140], d: [16, 26], y: 2 },
      { n: 'parishKnock', every: [30, 90], d: [12, 24], y: 8 },
      { n: 'parishFloats', every: [20, 60], d: [6, 14], y: 6 },
      { n: 'parishBell', at: 2, every: [60, 160], end: true },
      { n: 'parishDoor', every: [80, 200], d: [12, 22], y: 1 },
      { n: 'parishPart', every: [240, 600], d: [26, 44], y: 14 },
      { n: 'seaBubbles', every: [16, 46], d: [5, 14], y: 0.5, r: [0.7, 1] },
      { n: 'seaDeep', every: [60, 170], d: [26, 42], y: 20, r: [0.85, 1.1] },
      { n: 'parishKettle', every: [160, 420], d: [16, 26], y: 18 },
      { n: 'parishCandle', every: [40, 110], d: [4, 9], y: 2 },
      { n: 'parishWing', every: [60, 160], d: [6, 14], y: 5 },
      { n: 'whistle', every: [300, 800], d: [24, 40], y: 22 },
      { n: 'parishLitany', every: [180, 460], d: [14, 22], y: 1, go: 1.7, reach: 16 },
      { n: 'parishShutter', every: [50, 140], d: [9, 19], y: 5 },
      { n: 'parishCart', every: [130, 340], d: [9, 17], y: 1, go: 2.4, reach: 13 },
      { n: 'parishPeal', at: 2, every: [60, 150], first: 10, end: true },
      { n: 'parishHymn', at: 2, every: [80, 220], end: true },
      { n: 'parishFleet', at: [118, 141, 162, 187, 214, -56], every: [40, 120] },
      { n: 'farRigging', at: [118, 141, 162, 187, 214, -56], every: [50, 150] },
      { n: 'farBell', round: [-32, 97, 203, 262, 292], every: [80, 220] },
    ],
  },
  kelp: {
    air: 'forest',
    bed: 'kelp_amb',
    pack: 'amb_kelp',
    mat: 'moss',
    events: [
      { n: 'kelpCreak', every: [10, 30], d: [8, 22], y: 9 },
      { n: 'kelpClick', every: [12, 36], d: [6, 16], y: 10 },
      { n: 'kelpSigh', every: [26, 80], d: [5, 9], y: 2 },
      { n: 'kelpLamp', at: [-13.4, 14], every: [70, 180], end: true },
      { n: 'kelpWhisper', every: [22, 64], d: [4, 9], y: 1.7, r: [0.85, 1.15] },
      { n: 'kelpBladder', every: [10, 30], d: [5, 14], y: 5, r: [0.7, 1.3] },
      { n: 'seaBubbles', every: [12, 36], d: [4, 12], y: 0.5, r: [0.85, 1.25] },
      { n: 'seaGust', every: [14, 40], d: [8, 18], y: 8, r: [0.8, 1.15] },
      { n: 'seaDeep', every: [80, 200], d: [26, 42], y: 20, r: [0.8, 1.05] },
      { n: 'kelpSnap', every: [140, 320], d: [24, 40], y: 12, v: 0.5 },
      { n: 'kelpStone', every: [180, 420], d: [28, 44], y: 0, v: 0.5 },
      { n: 'kelpRun', every: [45, 140], d: [6, 12], y: 1, go: 6.5, reach: 10 },
      { n: 'kelpDrop', every: [40, 120], d: [7, 18], y: 1 },
      { n: 'kelpPair', every: [50, 140], d: [15, 28], y: 9, back: [2.4, 5], r: [0.94, 1.06] },
      { n: 'kelpWave', every: [55, 150], d: [2, 8], y: 7, go: 5, reach: 13 },
      { n: 'kelpHorn', at: [-13.4, 14], every: [60, 160], first: 11, end: true },
      { n: 'farRigging', at: 22.5, every: [80, 220] },
      { n: 'farBell', round: [-24, 28.5, 92, 171, 262], every: [80, 220] },
    ],
  },
  vents: {
    air: 'foundry',
    bed: 'vents_amb',
    pack: 'amb_vents',
    mat: 'slag',
    events: [
      { n: 'ventsHammer', at: [-13.5, 14, 27.5], every: [18, 60], end: true },
      { n: 'ventsBurst', every: [10, 34], d: [8, 20], y: 1 },
      { n: 'ventsHum', every: [40, 110], d: [14, 26], y: 8 },
      { n: 'ventsSlag', every: [8, 26], d: [5, 12], y: 0 },
      { n: 'ventsFall', every: [60, 170], d: [18, 34], y: 3 },
      { n: 'ventsChain', every: [30, 90], d: [10, 24], y: 6 },
      { n: 'ventsCart', every: [70, 200], d: [8, 17], y: 4, go: 3.2, reach: 13 },
      { n: 'ventsTremor', every: [110, 280], d: [2, 8], y: 0 },
      { n: 'ventsGreat', every: [90, 250], d: [24, 40], y: 2 },
      { n: 'ventsWhistle', at: [-9.4, 10.6, 24.5], every: [80, 210], first: 12, end: true },
      { n: 'ventsRam', at: [-19.5, 8.8, 20.5], every: [35, 100], end: true },
      { n: 'ventsTip', at: 136, every: [50, 150] },
      { n: 'farBell', round: [52, 84, 168, 258, 286, 330], every: [90, 240] },
    ],
  },
  ossuary: {
    air: 'bone',
    heart: 1.8,
    bed: 'ossuary_amb',
    pack: 'amb_ossuary',
    mat: 'bone',
    events: [
      { n: 'ossuaryOrgan', every: [36, 100], d: [20, 34], y: 6 },
      { n: 'ossuaryRib', every: [28, 80], d: [12, 26], y: 9 },
      { n: 'ossuaryPlume', every: [8, 26], d: [4, 11], y: 1 },
      { n: 'ossuaryMoan', every: [70, 190], d: [22, 36], y: 3 },
    ],
  },
  unsounded: {
    air: 'void',
    bed: 'unsounded_amb',
    pack: 'amb_unsounded',
    mat: 'silt',
    late: true,
    events: [
      { n: 'unsoundedHum', every: [40, 110], d: [10, 20], y: 2 },
      { n: 'unsoundedPiece', every: [18, 60], d: [8, 22], y: 4 },
      { n: 'unsoundedFall', every: [70, 180], d: [26, 40], y: 10 },
    ],
  },
};
// The air of a room: how it answers, how loud that is beside what is said in it (dB, close by; from further off more of it is heard), and how
// much of what goes on outside is let in. What hangs in it is a loop called REGIONAirKIND, or the last word here instead of KIND, where there is
// one (tools/sound/recipes/airs.mjs)
const HALLS = {
  open: ['ir_open', -14, 1],
  beds: ['ir_open', -14, 0.9],
  ledge: ['ir_ledge', -18, 1],
  hull: ['ir_hull', -13.5, 0.45],
  cabin: ['ir_cabin', -12, 0.35],
  cloister: ['ir_cloister', -12, 0.85],
  chapel: ['ir_chapel', -10.5, 0.5],
  nave: ['ir_nave', -9, 0.65],
  well: ['ir_well', -12, 0.6],
  ribs: ['ir_ribs', -15, 0.8],
  rig: ['ir_cloister', -15, 0.85],
  quay: ['ir_pool', -13, 0.9, 'Hull'],
  clock: ['ir_well', -13, 0.6],
  weed: ['ir_weed', -22, 0.6],
  forest: ['ir_forest', -14, 1],
  loft: ['ir_weed', -19, 0.7],
  den: ['ir_hull', -13, 0.45, 'Loft'],
  bloom: ['ir_forest', -13.5, 0.7],
  pool: ['ir_pool', -11, 0.8],
  cairn: ['ir_cairn', -14.5, 0.7],
  foundry: ['ir_foundry', -10, 0.8],
  kiln: ['ir_kiln', -11, 0.45],
  smoke: ['ir_foundry', -12, 0.8],
  bells: ['ir_bells', -12, 0.6],
  bone: ['ir_bone', -9, 1],
  void: ['ir_void', -7, 1],
};
// Which room has which, unless it is like most of its place. A new room can say so itself instead: Rooms.add(id, { air: 'cabin', … })
const AIR_OF = {
  shoal: {
    hull: 'hull wreck',
    cloister: 'anchorage terraces colonnade markers vigil',
    chapel: 'choir shrine nave',
    well: 'sounding stair',
    ledge: 'belvedere past',
    ribs: 'sound shell arcade',
    beds: 'pools watch scales spine drift',
  },
  parish: {
    nave: 'nave lair aisle',
    chapel: 'rose font organ',
    cabin: 'refuge supper chandler lodge customs',
    hull: 'keelyard slip',
    quay: 'causeway',
    rig: 'ropewalk nets loose',
    clock: 'tideclock',
  },
  kelp: {
    weed: 'curtains veil throat sleepers washing falselight',
    pool: 'reel salt lead twolight plank',
    ledge: 'wayup window shelf upstairs',
    cairn: 'stones heldstone barren kiln',
    loft: 'loom boats rackyard ropewalk',
    den: 'hand',
    bloom: 'bloom nursery',
  },
  vents: {
    kiln: 'canteen answer nook',
    bells: 'names peal',
    smoke: 'chimneys garden',
    ledge: 'northface ledge gantries tip',
  },
};
// Small things that happen in such air, somewhere in the room he is in: [sound, seconds between, at least and at most, how high, and more]. go: it moves
// along the floor, metres a second; shy: it keeps still while he runs, and makes off if he comes running (src/audio/wild.js)
const HAPPENS = {
  open: [['nearSail', [24, 80], 4]],
  beds: [['nearClaws', [20, 66], 0.1, { r: 0.82, go: 1.6, shy: true }]],
  ledge: [['nearScree', [14, 46], -1]],
  hull: [['nearPlank', [13, 44], 4], ['nearBilge', [12, 40], 0]],
  cabin: [['nearPlank', [16, 52], 3], ['nearClaws', [22, 70], 0.1, { go: 2.2, shy: true }]],
  cloister: [['nearGutter', [16, 54], 3.5], ['nearScree', [40, 120], 2, { r: 1.15 }]],
  chapel: [['nearPew', [16, 52], 0.6], ['nearPipe', [30, 96], 4]],
  nave: [['nearPew', [14, 48], 0.6], ['nearPipe', [26, 84], 7]],
  well: [['nearPlumb', [14, 46], 0]],
  ribs: [['nearRib', [18, 60], 5]],
  rig: [['nearSail', [16, 52], 5], ['nearGutter', [30, 90], 4]],
  quay: [['nearBilge', [13, 42], -0.5], ['nearGutter', [26, 80], 2]],
  clock: [['nearGutter', [22, 70], 5], ['nearPlank', [20, 64], 5, { r: 0.85 }]],
  weed: [['nearLeaf', [7, 26], 2.5]],
  forest: [['nearLeaf', [12, 42], 4]],
  loft: [['nearPlank', [16, 52], 3.5], ['nearSail', [24, 76], 4], ['nearClaws', [30, 90], 0.1, { go: 2.2, shy: true }]],
  den: [['nearPlank', [12, 40], 3, { r: 0.86 }], ['nearClaws', [18, 56], 0.1, { go: 2.4, shy: true }]],
  bloom: [['nearGlow', [9, 30], 1], ['nearLeaf', [20, 60], 3]],
  pool: [['nearRise', [10, 34], 0], ['nearBilge', [30, 90], 0]],
  cairn: [['nearSettle', [12, 40], 1], ['nearScree', [30, 90], 1]],
  foundry: [['nearTick', [14, 46], 2]],
  kiln: [['nearTick', [12, 38], 1.5], ['nearSoot', [24, 76], 4]],
  smoke: [['nearSoot', [12, 40], 6], ['nearTick', [26, 80], 2]],
  bells: [['nearBell', [13, 42], 4], ['nearTick', [30, 96], 2]],
};
// those of them that have a note, and how far from E it is moved to be in the key of the place
const KEYED = /^near(Pipe|Bell)$/,
  KEY = { shoal: 0.8909, kelp: 0.8909 };
// The hand-made shore has no rooms, only a road going north: [up to here, the air]…
const SHORE = {
  air: [[46, 'open'], [73, 'cloister'], [999, 'ribs']],
  // …and what is heard along it, laid by hand like the rest of it: [sound, where, seconds of rest between, at least and at most (a loop has none)]
  sounds: [
    ['shoalAirBeds', [-9.5, 1, -8]],
    ['shoalAirBeds', [11, 1, 6]],
    ['shoalAirBeds', [8, 1, 38]],
    ['shoalAirCloister', [-7, 2.5, 56]],
    ['shoalAirCloister', [8, 2.5, 62]],
    ['shoalAirRibs', [-8, 4, 88]],
    ['shoalAirRibs', [9, 4, 102]],
    ['shoalSaint', [-3, 2.2, 11], 30, 90],
    ['shoalSaint', [3.5, 2.2, 35], 30, 90],
    ['shoalPolyps', [11, 0.6, 6], 7, 24],
    ['shoalPolyps', [-13, 1, 31], 9, 30],
    ['shoalPolyps', [-12, 1, 64], 9, 30],
    ['shoalShip', [2, 15, 47], 26, 80],
    ['shoalShip', [-12, 16, 84], 26, 80],
    ['shoalChain', [6, 2.5, 62], 16, 48],
    ['shoalChain', [3, 10, 57], 22, 64],
    ['shoalRibs', [-9.5, 6, 78], 18, 50],
    ['shoalRibs', [10, 6, 97], 18, 50],
    ['shoalRibs', [0, 14, 105], 24, 70],
  ],
};
// older names for things that now have a fuller set
const ALIAS = {
  breakStool: 'breakCrate',
  choirAtk: 'choristerAtk',
  choirHurt: 'choristerHurt',
  choirWind: 'choristerWind',
  choirCry: 'choristerNotice',
  choirDie: 'choristerDie',

  kelpAmb: 'kelp_amb',
};
// ground names from other seats, and the footfall each one gets
const TREAD = {
  stone: 'Stone',
  sand: 'Silt',
  silt: 'Silt',
  reef: 'Reef',
  shell: 'Reef',
  wood: 'Wood',
  plank: 'Wood',
  hull: 'Wood',
  rope: 'Rope',
  weed: 'Rope',
  moss: 'Moss',
  leaf: 'Moss',
  kelp: 'Moss',
  slag: 'Slag',
  lava: 'Slag',
  soot: 'Slag',
  bone: 'Bone',
  ivory: 'Bone',
  marrow: 'Bone',
  metal: 'Metal',
  iron: 'Metal',
  brass: 'Metal',
  wet: 'Wet',
  water: 'Wet',
};
// rooms with a floor of their own. A new room can say so itself instead: Rooms.add(id, { mat: 'wood', … })
const FLOOR_OF = id =>
  /^(parish\.(nave|aisle|rose|gate|lair|square)|shoal\.(nave|terraces|belvedere|shrine|colonnade|arcade|stair|vigil|choir|past)|kelp\.(stones|heldstone|kiln))$/.test(id)
    ? 'stone'
    : /^(parish\.(supper|customs|lodge|loose|chandler|refuge|slip|oars|keelyard)|shoal\.(hull|wreck)|kelp\.(plank|boats|window))$/.test(id)
      ? 'wood'
      : /\.(ropewalk|nets|rackyard)$/.test(id)
        ? 'rope'
        : null;
// how far a sound carries, in metres to half its strength (11 if it is not named here). First come, first served
const CARRY = [
  // a saint walking, or hauled, and a foundress
  [/^(ebb(Step|Drag|Haul|Hoist|Sway|Twist|Whirl)|tamsinStep)$/, 15],
  // their rooms are thirty metres across, and everybody in them is meant to hear
  [/^ebb(Knees|Crown|Chains|Boat|Stand)$|^tamsin(Bell|Falls|Set|Roar|Gush|Hammer|Haul)$|^casting(Burst|Shatter)$/, 20],
  [/^(tamsin(Jingle|Tick)|casting(Bit|Clod|Hand))$/, 6],
  // bodies no larger than his that come down
  [/^(hound|chorister|fencer)Fall$|^(penitentKnees|gleanerSlip|houndBite)$/, 8],
  // what a foot, a hand or a drop does, and the leaves it goes through
  [/^(thru|tread|shy|wake)[A-Z]/, 4.5],
  [/^(step|scuff|creep|under|patten|layGear|drip|drops|spatter|clothSnap|armor|breath|page|clatter|whiff|lampLife|jellyHum|blood|sparkle|cover|uncover)|(Step|Tap|Mend|Lantern|Candle|Kneel|Sniff)$/, 4.5],
  // what a body does as it moves
  [/^(lay|swing|plop|gush|gust|rope|haul|skid|roll|tie|untie|out[A-Z]|thud|clink|rip|tear|cut|slapFish|handSlap)|(Swing|Creak|Drag|Stilt|Whet|Tend|Sleep|Hush|Shut|Open|Lead|Latch|Row|Spill)$|^hound(Line|Seat|Snap|Drop|Shake|Coil|Land)$/, 7],
  // cries, and what is let go of for good
  [/(Cry|Call|Wail|Howl|Notice|Die|Scream|Sing|Alone|Last|Burst|Wary|Seek|Quit)$|^(pop|column|erupt|wave|burn)$/, 15],
  // bells, falling masses, the sea itself
  [/^(bell|slam|landHuge|landBig|keelBreak|waterWall|waterCrown|abbessNova|leviathan|floorCrack|lineCrack|drown)|(Slam|Fall|Nova|Break|Breaks)$|^((anchor|stone|ladle)Land|bornBell|crackedBell|breakMould|strikeBronze)$/, 20],
];
// what comes out of a throat, of which each creature has one, and what is left to say when it is dead
const CRY = /(Idle|Notice|Atk|Hurt|Cry|Call|Wail|Howl|Die|Stagger|Wind|Heavy|Drone|Hum|Last|Scream|Sing|Pray|Moan|Wake|Lure|Alone|Hush|Wary|Seek|Quit)$|^(choirCut|gurgle)$/,
  LAST = /(Die|Last|Alone)$/;
// what says that a blow is coming, from the breath before it to the weapon in the air. The music makes room for it (Snd.way)
const WARN = /(Atk|Wind|Heavy|Swing|Bite|Lure|Hem|Curl|Howl|Pull|Row|Cry|Swipe|Slam|Heave|Whirl|Lash)$|^(swing|swingBig|scrape|penitentRoll|ebb(Hoist|Sway|Twist))$/;
// what falls in showers, and how many of it a second are heard
const SPARSE = { drip: 3, dripWet: 3, spatter: 5 };
// Decoded when they are first wanted, to spare memory: these if they last longer than a breath, with everything that belongs to a place…
const LONG = /^(sea|leviathan|become|travel|felled|drown|wickLit|lampHang|dare|jelly|parish|kelp|shoal|vents|near|fishRound|ebbChains|ebbBoat|sets)|(Idle|Die|Notice|Call|Hum|Last|Cry|ChainEnd|Tear|Wake)\d*$/;
// …and these however long they are
const SELDOM = new Set(['cutline', 'siltHiss', 'wickCough1', 'wickCough2', 'whaleHeart', 'lineLoose', 'whistleWrong', 'waterWall', 'part', 'part2', 'part3', 'raise', 'dareTake', 'dareWon', 'rest', 'rest2', 'drown', 'death', 'death2', 'tamsinSet', 'sparkle', 'blood']);
// …and on a phone everything that may come a hundredth of a second late: what one region or another is made of (SOLID in strikes.js), what breaks, drips, burns
// and is carried, his breath. What answers a thumb is always ready: swings, blows, steps, shouts, the menus
const ASIDE = new RegExp(
  '^(?:strike(?!Stone|Wood)|scrape(?!Stone|Silt)|land(?!Body|Heavy|Light)|crack(?!Bone|Shell)|break|crust|drops|load|scuff|breath(?!Held|Free)|lamp|sea|near|fish|gust|warm|cold|wear)[A-Z]' +
    '|^(?:groundBack|bodyBurns|kindle|drink|drinkBlow|burn|wind|emerge|snuff|layRain|sizzle|waterCrown|pickup|stance|draw|tie|untie|trade|rope|save|note|floorCrack|ringBronze|oilCatch|dazzle|ambush|[a-z]+(?:Wary|Seek|Quit))\\d*$',
);
// A phone's own speaker plays next to nothing below 400 Hz. These live down there: how strong the overtones are that a phone gives them (overtones, in opus.js).
// `node tools/sound/small.mjs` says what is lost without, and how much would bring it back
const SMALL = {};
for (const [k, names] of [
  [5, 'layLow whaleHeart kit_hull_d kit_veil_d kit_skin_d kit_hands_d'],
  [3.5, 'stoneStop ebbStep heart penitentRoll inBlubber landBig crack bellBreak ebbFall flenserDie ventsHum shoalDiver unsoundedFall parishKnock'],
  [2.5, 'fallBreak plungeDeep bellThump bellSlam tamsinSet meltPour flenserStep kit_veil_t kit_skin_t kit_reed_d fall thudFlesh shoalShip kelpHulls parishNext ebbKnees ebbStand ventsRam'],
  [1.7, 'timberFall liftStop ladderDown ebbSlam dentMetal crackStone landBody landLight mournerStilt kit_forge_d kit_hands_h kit_reed_t hermitIdle beaconHum shoalPass parishTimber parishShutter kelpNest gate_home gate_parish ebbWake ebbChains parishFleet ventsTip shoalSurf'],
  [1.2, 'hermitNotice hermitWake choirHum widowIdle widowLure flenserHurt thudWood penitentStep heelTap hurtBig hitWood landHeavy strikeWood mournerStep castingKnock columnWarn ventsBells nearBell nearPew ossuaryMoan shoalStair parishHymn kelpHorn'],
])
  for (const n of names.split(' ')) SMALL[n] = k;
// what every fight asks for within its first seconds. A phone keeps some of it folded: it is opened as soon as there is danger (Snd.update)
const SOON = ['breathTired', 'landBig', 'choirCut', 'stance', 'thudStone', 'landMoss', 'landSilt', 'strikeIron', 'ringBronze', 'dropsBlood', 'layRain', 'snuff'];
