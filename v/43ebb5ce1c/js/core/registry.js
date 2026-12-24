// ───────────────────────── how the parts of the game find each other ─────────────────────────
// Bus: systems announce what happened, others listen. Nobody needs to edit the director to hook into it.
const Bus = {
  L: {},
  on(ev, fn, order = 0) {
    const l = (this.L[ev] = this.L[ev] || []);
    l.push({ fn, order });
    l.sort((a, b) => a.order - b.order);
    return () => l.splice(l.findIndex(x => x.fn === fn), 1);
  },
  emit(ev, data) {
    const l = this.L[ev];
    if (l)
      for (const x of l.slice())
        try {
          x.fn(data);
        } catch (e) {
          console.error('[' + ev + ']', e.stack || e);
          if (window.STRICT) throw e;
        }
    return data;
  },
};
// Registries: content adds itself at load; the generator and the save refer to ids only.
const Registry = kind => ({
  kind,
  defs: {},
  add(id, def) {
    if (this.defs[id]) console.warn(kind + ' ' + id + ' defined twice');
    def.id = id;
    this.defs[id] = def;
    return def;
  },
  get(id) {
    const d = this.defs[id];
    if (!d) console.warn('no ' + kind + ' ' + id);
    return d || null;
  },
  ids() {
    return Object.keys(this.defs);
  },
  where(f) {
    return Object.values(this.defs).filter(f);
  },
});
const Bestiary = Registry('foe'),
  Regions = Registry('region'),
  Rooms = Registry('room'),
  Items = Registry('item');
