// ───────────────────────── wounds: where the blade truly met the body, and what it did there ─────────────────────────
// Creatures say what they are made of with Wounds.body(id, {...}); everything else follows from the blow. See docs/WOUNDS.md
const Wounds = {
  level: 'full',
  defs: {},
  body(id, def) {
    this.defs[id] = def;
    return def;
  },
  sever() {},
  open() {},
  mend() {},
};
const Spill = { burst() {}, pour() {} };
const Stains = { add() {} };
const Debris = { land() {}, throwChips() {}, breakable() {} };
