// ───────────────────────── names of places: every great form is called something by the people who lived and worked there ─────────────────────────
const NAMES = {
  shoal: {
    who: ['Pilgrim', 'Sounder', 'Anchoress', 'Penitent', 'Diver', 'Lamplighter', 'Stranger', 'Novice', 'Sleeper'],
    how: ['Pale', 'First Fathom', 'Lamp', 'Shell', 'Veiled', 'Nameless', 'Slack Water', 'Half Fathom', 'Wormwood', 'Salt', 'Long Breath'],
    what: { floors: ['Tables', 'Perches', 'Stands'], shelves: ['Stairs', 'Benches', 'Shelves'], stack: ['Cairn', 'Knuckle', 'Crown'], sink: ['Well', 'Sounding', 'Eye'], gorge: ['Rift', 'Gut', 'Cleft'], viaduct: ['Ribs', 'Causeway', 'Backbone'], ridge: ['Spine', 'Fin', 'Reef'], bowl: ['Shell', 'Basin', 'Cup'], warren: ['Combs', 'Cells', 'Rows'], skerries: ['Skerries', 'Stones', 'Holms'], open: ['Flats', 'Sands', 'Strand'], landing: ['Landfall', 'Hard'], threshold: ['Floor', 'Water'] },
  },
  parish: {
    who: ['Widow', 'Chandler', 'Sexton', 'Netwright', 'Caulker', 'Pilot', 'Beadle', 'Cooper', 'Verger', 'Ferryman', 'Bride', 'Almoner', 'Drummer'],
    how: ['Low', 'Tarry', 'Nine Oars', 'Cold Harbour', 'Candle', 'Sunday', 'Pitch', 'Bellrope', 'Empty Pew', 'Three Keels', 'Evensong', 'Slack Tide', 'Long Tack', 'Whistle'],
    what: { floors: ['Quays', 'Boards', 'Pier Rows', 'Lofts'], shelves: ['Stairs', 'Landings', 'Galleries', 'Terraces'], stack: ['Heap', 'Mount', 'Roofs'], sink: ['Well', 'Cistern', 'Font'], gorge: ['Cut', 'Slip', 'Lock'], viaduct: ['High Row', 'Causeway', 'Long Quay'], ridge: ['Keel', 'Ridgepole', 'Back'], bowl: ['Pews', 'Basin', 'Ring'], warren: ['Rows', 'Closes', 'Yards', 'Alleys'], skerries: ['Moorings', 'Holms', 'Buoys'], open: ['Common', 'Green', 'Flats'], landing: ['Hard', 'Slipway', 'Landing'], threshold: ['Chancel', 'Water'] },
  },
  kelp: {
    who: ['Weaver', 'Sister', 'Harvester', 'Sleeper', 'Foundling', 'Bearer', 'Mother', 'Fowler', 'Basketmaker', 'Listener', 'Gatherer'],
    how: ['Long Shade', 'Honey', 'Still', 'Violet', 'Amber', 'Slow Sway', 'Leafless', 'Braided', 'Ninefold', 'Under Leaf', 'Drowsing', 'Green Bell'],
    what: { floors: ['Slings', 'High Beds', 'Perches', 'Cradles'], shelves: ['Steps', 'Beds', 'Shelves'], stack: ['Bole', 'Knoll', 'Holt'], sink: ['Hollow', 'Drip', 'Swallow'], gorge: ['Furrow', 'Throat', 'Gill'], viaduct: ['Ropewalk', 'High Walk', 'Sling'], ridge: ['Root', 'Hogback', 'Spine'], bowl: ['Cradle', 'Dell', 'Ring'], warren: ['Tangle', 'Coppice', 'Stands'], skerries: ['Rafts', 'Mere', 'Pads'], open: ['Glade', 'Lawn', 'Clearings'], landing: ['Strand', 'Fringe'], threshold: ['Floor', 'Mere'] },
  },
  vents: {
    who: ['Founder', 'Stoker', 'Puddler', 'Moulder', 'Ringer', 'Tapper', 'Collier', 'Bellman', 'Weigher', 'Apprentice'],
    how: ['Black', 'First Pour', 'Cinder', 'Cracked', 'Sulphur', 'Cold Furnace', 'Seven Flues', 'Dross', 'Ashfall', 'Second Shift', 'Dumb Bell', 'Long Heat'],
    what: { floors: ['Gantries', 'Casting Floors', 'Stagings', 'Galleries'], shelves: ['Tips', 'Benches', 'Pours'], stack: ['Stack', 'Heap', 'Blast'], sink: ['Bell Pit', 'Sump', 'Crucible'], gorge: ['Runnel', 'Flue', 'Channel'], viaduct: ['Gantry', 'Tramway', 'Long Crane'], ridge: ['Rib', 'Seam', 'Dyke'], bowl: ['Mould', 'Cup', 'Ladle'], warren: ['Works', 'Sheds', 'Stalls'], skerries: ['Clinkers', 'Crusts'], open: ['Pan', 'Yard', 'Ashfield'], landing: ['Wharf', 'Landing'], threshold: ['Floor', 'Pouring Floor'] },
  },
  of(region, kind, R, taken = []) {
    const N = this[region] || this.shoal, l = N.what[kind] || N.what.open;
    let t = '';
    for (let i = 0; i < 20; i++) {
      const who = R.pick(N.who), how = R.pick(N.how), what = R.pick(l), k = R.next();
      t = k < 0.4 ? `The ${who}’s ${what}` : k < 0.8 ? `${how} ${what}` : `The ${what} of the ${who}`;
      const mine = [what, k < 0.4 || k >= 0.8 ? who : how];
      if (!taken.some(q => mine.some(w => q.includes(w)))) return t;
    }
    return t;
  },
};
