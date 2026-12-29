

const Bus = {
  L: {},

  on(ev, fn, order = 0) {
    const x = { fn, order };

    this.L[ev] = [...(this.L[ev] || []), x].sort((a, b) => a.order - b.order);
    return () => {
      this.L[ev] = this.L[ev].filter(q => q !== x);
    };
  },
  emit(ev, data) {
    const l = this.L[ev];
    if (Perf.on && l && ev === 'frame') return Perf.emit(l, data);
    if (l)
      for (let i = 0; i < l.length; i++)
        try {
          l[i].fn(data);
        } catch (e) {
          console.error('[' + ev + ']', e.stack || e);
          if (window.STRICT) throw e;
        }
    return data;
  },
};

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
