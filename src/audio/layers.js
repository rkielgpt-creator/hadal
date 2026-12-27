// ───────────────────────── layers: what makes a blow heavy ─────────────────────────
// what is laid thinly over a great sound: [layer, how much of it, how often, seconds later]. Each time a different few of them
const LAID = (() => {
  const HARD = [['layIron', 0.6, 0.9], ['layAir', 0.8, 0.7], ['layBits', 0.6, 0.6, 0.02]];
  const SOFT = [['layWet', 0.8, 0.75, 0.02], ['layAir', 0.35, 0.35]];
  const GORE = [['layWet', 1.2, 1, 0.03], ['layCrunch', 0.9, 0.8], ['layLow', 0.6, 0.6], ['gush', 0.9, 0.6, 0.06], ['spatter', 1, 0.8, 0.22]];
  const FALL = [['layLow', 0.8, 0.8], ['layBits', 1, 0.9, 0.04]];
  return {
    hitFlesh: [['layWet', 0.7, 0.55, 0.02], ['layCrunch', 0.5, 0.35], ['layIron', 0.18, 0.3], ['spatter', 0.6, 0.25, 0.18]],
    cutFlesh: SOFT,
    cutDeep: GORE,
    sever: GORE,
    cleave: GORE,
    stab: GORE,
    rip: [['layWet', 1.3, 1], ['gush', 1, 0.9, 0.04], ['spatter', 1.1, 0.9, 0.25]],
    hitShell: [['layCrunch', 0.8, 0.7], ['layIron', 0.35, 0.5], ['layBits', 0.5, 0.4, 0.03]],
    hitBone: [['layCrunch', 0.9, 0.7], ['layIron', 0.3, 0.4]],
    crackShell: [['layCrunch', 1, 0.8], ['layBits', 0.7, 0.6, 0.04]],
    crackBone: [['layCrunch', 1, 0.8], ['layWet', 0.6, 0.5, 0.03]],
    crackStone: HARD,
    hitMetal: [['layIron', 0.8, 0.8], ['layAir', 0.7, 0.6]],
    gougeMetal: [['layIron', 0.6, 0.6], ['layAir', 0.8, 0.6]],
    dentMetal: [['layIron', 0.8, 0.8], ['layLow', 0.4, 0.5]],
    strikeStone: HARD,
    strikeWood: [['layIron', 0.3, 0.5], ['layCrunch', 0.7, 0.7]],
    slam: FALL,
    landBig: FALL,
    landHuge: FALL,
    bellSlam: FALL,
    floorCrack: [['layBits', 1.2, 1, 0.1], ['layLow', 0.7, 0.8]],
    whelkSlam: FALL,
    tamsinHammer: [['layLow', 0.8, 0.8], ['layIron', 0.7, 0.8], ['layBits', 1, 0.8, 0.04]],
    tamsinFalls: FALL,
    tamsinRift: [['layBits', 1, 0.7, 0.05], ['layLow', 0.5, 0.5]],
    castingShatter: HARD,
    castingBurst: [['layWet', 1, 0.8, 0.02], ['layBits', 0.7, 0.6, 0.06]],
    castingSplit: [['layBits', 1, 0.8, 0.05], ['layCrunch', 0.7, 0.6]],
    plunge: FALL,
    waterCrown: [['layRain', 1.4, 1, 0.3]],
    splash: [['layRain', 1, 0.8, 0.2]],
    mournerRow: [['layRain', 1.3, 1, 0.45]],
    mournerSpill: [['layRain', 1.5, 1, 0.4]],
    column: [['layRain', 1.6, 1, 0.5], ['layLow', 0.8, 1]],
    hurtBig: [['layIron', 0.7, 0.8], ['layLow', 0.7, 0.8]],
    hurt: [['layIron', 0.4, 0.5]],
    parry: [['layIron', 0.8, 0.8], ['layAir', 1, 0.9]],
    stance: [['layCrunch', 1.2, 1], ['layLow', 0.8, 0.8]],
    castBite: [['layIron', 0.5, 0.7], ['layWet', 0.6, 0.5, 0.02]],
    thudIron: [['clatter', 0.9, 0.5, 0.08]],
  };
})();
