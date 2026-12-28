// Short lines shown outside conversations.
Story.small = {
  load: [
    'Letting down the rope',
    'Checking the knots',
    'Putting the kettle on',
    'Trimming the lamp',
    'Counting the bells',
    'Waiting for the mud to settle',
    'Looking for the other glove',
    'Opening the chart',
    'Finding a good place for the anchor',
    'Measuring how deep it is',
    'Waking the bell-ringer',
    'Asking the statues to hold still',
    'Measuring the rope',
    'Tying a second knot, to be sure',
    'Lighting the first beacon',
  ],
  // under “You drowned”. Each says that it isn't over
  died: [
    'But your lantern is still burning.',
    'But something pulls on your rope, and brings you back.',
    'But the rope tightens round your waist.',
    'But somebody is calling you.',
    'But a light finds you in the dark.',
    'But somewhere a bell rings, and you open your eyes.',
  ],
  // beside the fire
  rest: [
    'The flame rises and falls, as if it were breathing.',
    'Your shadow stretches out beside you.',
    'You warm your hands through your gloves.',
    'Far above, a boat drifts past.',
    'You try to count the sparks, and lose count.',
    'The jellyfish in your lantern turns over in its sleep.',
    'You tighten a strap on your boot.',
    'For a moment, nothing is trying to kill you.',
    'You check the knot at your waist. It’s a good one. You don’t remember tying it.',
    'You tip the sand out of your boots.',
  ],
  restCut: [
    'For a while, neither of you says anything.',
    'You feel two small pulls on the rope. You answer with two of your own.',
    'You take off one of your gloves. There’s nothing in it but light.',
    'The ground is warm where you sit. It’s doing that for you.',
    'Far above, a boat turns round and goes home.',
  ],
};

// A glimpse of something the room actually builds. Keep these short enough
// for three paths across a phone. The same hint appears on the choice button.
Story.glimpses = {
  'shoal.anchorage': ['A broken chapel', 'A buried anchor'],
  'shoal.choir': ['A ring of saints', 'An empty seat'],
  'shoal.wreck': ['A fallen mast', 'A wreck on its side'],
  'shoal.nave': ['A roof of ribs', 'Fallen bones'],
  'shoal.terraces': ['Winding steps', 'Pillars on a rise'],
  'shoal.belvedere': ['A sinking ship', 'A broken parapet'],
  'shoal.shrine': ['A towering saint', 'A ring of candles'],
  'shoal.spine': ['A crooked spine', 'A path of bones'],
  'shoal.colonnade': ['Broken columns', 'A fallen pillar'],
  'shoal.pools': ['Still pools', 'Shallow water'],
  'shoal.markers': ['Rows of stones', 'An unfinished grave'],
  'shoal.sound': ['A pool of bones', 'A whale’s spine'],
  'shoal.watch': ['A trail of candles', 'One last flame'],
  'shoal.sounding': ['A chained well', 'A chain in the dark'],
  'shoal.scales': ['Hanging weights', 'Uneven scales'],
  'shoal.shell': ['A vast shell', 'Drifting lights'],
  'shoal.orrery': ['Rings of brass', 'A bright sphere'],
  'shoal.bell': ['A lit porthole', 'A slack chain'],

  'parish.keelyard': ['An unfinished boat', 'A bare keel'],
  'parish.square': ['A mast of bells', 'A belfry'],
  'parish.nets': ['Rows of nets', 'A net stirs'],
  'parish.oars': ['Oars over graves', 'Oars in the earth'],
  'parish.supper': ['A table set for nine', 'A candlelit meal'],
  'parish.loose': ['A floating house', 'A taut mooring'],
  'parish.ropewalk': ['Five arches', 'A lit ropewalk'],
  'parish.saintsrow': ['Empty coats', 'A fallen shrine'],
  'parish.slip': ['A sloping quay', 'A stranded bow'],
  'parish.chandler': ['A candlelit shop', 'Bottled letters'],
  'parish.lodge': ['A row of pegs', 'The Mourners’ book'],
  'parish.aisle': ['Pews on the banks', 'A flooded aisle'],
  'parish.rose': ['A rose window', 'An offering'],
  'parish.tideclock': ['A ring of oars', 'A leaning mast'],
  'parish.customs': ['A cargo of casks', 'Lamps by the desk'],
  'parish.organ': ['Tall tin pipes', 'Pews in rows'],
  'parish.yard': ['Rudders over graves', 'A captain in stone'],
  'parish.font': ['An open clam', 'Still, bright water'],

  'kelp.rackyard': ['Drying racks', 'Rows of cut kelp'],
  'vents.moulds': ['Rows of clay', 'A listening wall'],
  'vents.tip': ['A slag heap', 'Tipping carts'],
  'vents.runners': ['Running metal', 'Bright channels'],
  'vents.chimneys': ['Black smoke', 'A roaring flue'],
  'vents.hook': ['A swinging hook', 'A swept floor'],
  'vents.weighbridge': ['A brass dial', 'A creaking scale'],
  'vents.names': ['Bells in a ring', 'A low hum'],
  'vents.garden': ['Red plumes', 'A warm pool'],
  'vents.ledge': ['Hanging bells', 'Two cold cups'],
  'vents.answer': ['A warm mould', 'A muffled reply'],
  'vents.scrap': ['Cracked bells', 'A heap of spoons'],
  'vents.nook': ['Banked coals', 'An empty stool'],
  'kelp.shelf': ['A high ledge', 'A fallen trunk'],
  'kelp.curtains': ['Parting leaves', 'A veil of kelp'],
  'kelp.ropewalk': ['Coils of rope', 'A rope stirs'],
  'kelp.barren': ['Bare pink rock', 'Gnawed stumps'],
  'kelp.stones': ['Hanging boulders', 'Stones on strings'],
  'kelp.falselight': ['A fallen figure', 'Unlit lamps'],
  'kelp.sleepers': ['A family tree', 'Knotted slings'],
  'kelp.washing': ['A washing line', 'An empty camp'],
  'kelp.kiln': ['A glass kiln', 'Cold ashes'],
  'kelp.window': ['A gap in the kelp', 'Boats overhead'],
  'kelp.heldstone': ['A root grips stone', 'A glint below rock'],
  'kelp.boats': ['Upturned boats', 'Light under a boat'],
  'kelp.kept': ['A waiting lamp', 'An empty sling'],
  'kelp.nursery': ['A spiral of lamps', 'Young lanterns'],
  'kelp.reel': ['Three high boats', 'A circular pool'],
  'kelp.shears': ['Cut stalks', 'A row of stumps'],
  'kelp.salt': ['Salt pans', 'A crust of salt'],
  'kelp.bloom': ['An enormous flower', 'A sweet smell'],
  'kelp.loom': ['A half-made cloth', 'Knocking loom stones'],
  'kelp.upstairs': ['Lit windows overhead', 'Ladders drawn up'],
};

// New rooms can start with a cue from their region or kind. Do not promise
// a beacon or a particular reward here. The route planner decides those.
Story.half = {
  any: {
    fight: ['Heavy footsteps', 'A blade drawn'],
    quiet: ['A sheltered hollow', 'Still air'],
    vista: ['An open view', 'A distant horizon'],
    treasure: ['A hidden cache', 'A glint in the silt'],
    refuge: ['A place to rest'],
    lair: ['A keeper waits'],
    gate: ['An open passage'],
    end: ['A small alcove'],
    way: ['A winding road'],
  },
  parish: {
    fight: ['A dragging net', 'Oars scrape stone'],
    quiet: ['A candlelit window', 'A supper bell'],
    vista: ['Wind in the rigging', 'Bells far below'],
    treasure: ['A sealed cask', 'A brass clasp'],
    lair: ['Heavy chains'],
  },
  kelp: {
    fight: ['Coils shift', 'Leaves rustle'],
    quiet: ['A soft hum', 'Dripping leaves'],
    vista: ['A shaft of light', 'Figures rising'],
    treasure: ['A hidden glow', 'A hollow trunk'],
    lair: ['A passing lamp'],
  },
  vents: {
    fight: ['Rolling iron', 'A blade on stone'],
    quiet: ['A cup on iron', 'Banked coals'],
    vista: ['Distant bells', 'A copper sky'],
    treasure: ['Cooling metal', 'A brass lid'],
    lair: ['A steady hammer'],
  },
  ossuary: {
    fight: ['Following footsteps', 'A single note'],
    quiet: ['A heartbeat', 'A sweeping brush'],
    vista: ['Arching ribs', 'High vaults'],
    treasure: ['Red petals', 'A humming bone'],
    lair: ['A low organ note'],
  },
  unsounded: {
    fight: ['Echoing footsteps', 'A familiar blade'],
    quiet: ['A warm stove', 'A kitchen chair'],
    vista: ['An empty horizon', 'Distant lights'],
    treasure: ['A lost trinket', 'A golden glint'],
    lair: ['An enormous shadow'],
  },
};
// one line of a kind, never the same twice running
Story.small.last = {};
Story.little = function (kind) {
  const list = this.small[kind === 'rest' && this.F.cut ? 'restCut' : kind] || [''];
  let i = floor(this.dice.next() * list.length);
  if (i === this.small.last[kind]) i = (i + 1) % list.length;
  this.small.last[kind] = i;
  return list[i];
};
// Story.heading({ id, tpl, region, kind }): always the same words for the same half-shape
Story.heading = function (n) {
  const r = this.glimpses[n.tpl] || this.half[n.region]?.[n.kind] || this.half.any[n.kind] || this.half.any.way,
    k = String(n.id ?? '')
      .split('')
      .reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  return r[k % r.length];
};
