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
// echo: how the place answers, and how much of it; events: things that happen far off, seldom, `every` so many seconds, `d` metres away
const PLACES = {
  shoal: {
    echo: 'ir_open',
    wet: 0.3,
    bed: 'shoal_amb',
    pack: 'amb_shoal',
    mat: 'stone',
    events: [
      { n: 'shoalBell', every: [26, 70], d: [24, 40], y: 3 },
      { n: 'shoalBuoy', every: [40, 110], d: [14, 26], y: 18 },
      { n: 'shoalGroan', every: [35, 90], d: [16, 30], y: 16 },
      { n: 'shoalSlap', every: [14, 40], d: [10, 20], y: 20 },
      { n: 'shoalPass', every: [60, 160], d: [16, 22], y: 24 },
      { n: 'leviathan', every: [50, 130], d: [22, 34], y: 22, v: 0.8, r: [0.7, 1.15] },
      { n: 'seaBubbles', every: [9, 28], d: [5, 14], y: 0.5, r: [0.8, 1.2] },
      { n: 'seaClicks', every: [12, 34], d: [5, 13], y: 0.6, r: [0.85, 1.15] },
      { n: 'seaGust', every: [16, 48], d: [8, 18], y: 5, r: [0.8, 1.2] },
      { n: 'seaStones', every: [24, 70], d: [8, 18], y: 1, r: [0.8, 1.2] },
    ],
  },
  parish: {
    echo: 'ir_nave',
    wet: 0.36,
    bed: 'parish_amb',
    pack: 'amb_parish',
    mat: 'wood',
    events: [
      { n: 'parishGroan', every: [12, 38], d: [10, 24], y: 6 },
      { n: 'parishRope', every: [16, 50], d: [8, 18], y: 9 },
      { n: 'parishNext', every: [55, 140], d: [16, 26], y: 2 },
      { n: 'parishKnock', every: [30, 90], d: [12, 24], y: 8 },
      { n: 'parishFloats', every: [20, 60], d: [6, 14], y: 6 },
      { n: 'parishBell', every: [60, 160], d: [26, 40], y: 12 },
      { n: 'parishDoor', every: [80, 200], d: [12, 22], y: 1 },
      { n: 'parishPart', every: [240, 600], d: [26, 44], y: 14 },
      { n: 'seaBubbles', every: [16, 46], d: [5, 14], y: 0.5, r: [0.7, 1] },
      { n: 'seaDeep', every: [60, 170], d: [26, 42], y: 20, r: [0.85, 1.1] },
      { n: 'parishKettle', every: [160, 420], d: [16, 26], y: 18 },
      { n: 'parishCandle', every: [40, 110], d: [4, 9], y: 2 },
      { n: 'parishWing', every: [60, 160], d: [6, 14], y: 5 },
      { n: 'whistle', every: [300, 800], d: [24, 40], y: 22 },
    ],
  },
  kelp: {
    echo: 'ir_forest',
    wet: 0.26,
    bed: 'kelp_amb',
    pack: 'amb_kelp',
    mat: 'moss',
    events: [
      { n: 'kelpCreak', every: [10, 30], d: [8, 22], y: 9 },
      { n: 'kelpClick', every: [12, 36], d: [6, 16], y: 10 },
      { n: 'kelpSigh', every: [26, 80], d: [5, 9], y: 2 },
      { n: 'kelpLamp', every: [70, 180], d: [26, 40], y: 7 },
      { n: 'kelpWhisper', every: [22, 64], d: [4, 9], y: 1.7, r: [0.85, 1.15] },
      { n: 'kelpBladder', every: [10, 30], d: [5, 14], y: 5, r: [0.7, 1.3] },
      { n: 'seaBubbles', every: [12, 36], d: [4, 12], y: 0.5, r: [0.85, 1.25] },
      { n: 'seaGust', every: [14, 40], d: [8, 18], y: 8, r: [0.8, 1.15] },
      { n: 'seaDeep', every: [80, 200], d: [26, 42], y: 20, r: [0.8, 1.05] },
      { n: 'kelpSnap', every: [140, 320], d: [24, 40], y: 12, v: 0.5 },
      { n: 'kelpStone', every: [180, 420], d: [28, 44], y: 0, v: 0.5 },
    ],
  },
  vents: {
    echo: 'ir_foundry',
    wet: 0.34,
    bed: 'vents_amb',
    pack: 'amb_vents',
    mat: 'slag',
    events: [
      { n: 'ventsHammer', every: [18, 60], d: [22, 40], y: 2 },
      { n: 'ventsBurst', every: [10, 34], d: [8, 20], y: 1 },
      { n: 'ventsHum', every: [40, 110], d: [14, 26], y: 8 },
      { n: 'ventsSlag', every: [8, 26], d: [5, 12], y: 0 },
      { n: 'ventsFall', every: [60, 170], d: [18, 34], y: 3 },
      { n: 'ventsChain', every: [30, 90], d: [10, 24], y: 6 },
    ],
  },
  ossuary: {
    echo: 'ir_bone',
    wet: 0.42,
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
    echo: 'ir_void',
    wet: 0.55,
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
  // a saint walking
  [/^ebb(Step|Drag)$/, 15],
  // what a foot, a hand or a drop does
  [/^(step|patten|layGear|drip|drops|spatter|clothSnap|armor|breath|page|clatter|whiff|lampLife)|(Step|Tap|Mend|Lantern|Candle|Kneel)$/, 4.5],
  // what a body does as it moves
  [/^(lay|swing|plop|gush|rope|haul|skid|roll|tie|untie|out[A-Z]|thud|rip|tear|cut|handSlap)|(Swing|Creak|Drag|Stilt|Whet|Tend|Sleep|Hush|Shut|Open|Lead|Latch|Row|Spill)$/, 7],
  // cries, and what is let go of for good
  [/(Cry|Call|Wail|Howl|Notice|Die|Scream|Sing|Alone|Last|Burst)$|^(pop|column|erupt|wave|burn)$/, 15],
  // bells, falling masses, the sea itself
  [/^(bell|slam|landHuge|landBig|keelBreak|waterWall|waterCrown|abbessNova|leviathan|floorCrack|lineCrack|drown)|(Slam|Fall|Nova|Break|Breaks)$|^(anchor|stone|ladle)Land$/, 20],
];
// what comes out of a throat, of which each creature has one, and what is left to say when it is dead
const CRY = /(Idle|Notice|Atk|Hurt|Cry|Call|Wail|Howl|Die|Stagger|Wind|Heavy|Drone|Hum|Last|Scream|Sing|Pray|Moan|Wake|Lure|Alone|Hush)$|^(choirCut|gurgle)$/,
  LAST = /(Die|Last|Alone)$/;
// what says that a blow is coming, from the breath before it to the weapon in the air. The music makes room for it (Snd.way)
const WARN = /(Atk|Wind|Heavy|Swing|Bite|Lure|Curl|Howl|Pull|Row|Cry|Swipe|Slam|Heave)$|^(swing|swingBig|scrape)$/;
// what falls in showers, and how many of it a second are heard
const SPARSE = { drip: 3, dripWet: 3, spatter: 5 };
// Decoded when they are first wanted, to spare memory: these if they last longer than a breath, with everything that belongs to a place…
const LONG = /^(sea|leviathan|become|travel|felled|drown|wickLit|lampHang|dare|parish|kelp|shoal|vents)|(Idle|Die|Notice|Call|Hum|Last|Cry|ChainEnd|Tear|Wake)\d*$/;
// …and these however long they are
const SELDOM = new Set(['cutline', 'siltHiss', 'wickCough1', 'wickCough2', 'whaleHeart', 'lineLoose', 'whistleWrong', 'waterWall', 'part', 'part2', 'part3', 'raise', 'dareTake', 'dareWon', 'rest', 'drown', 'death']);
