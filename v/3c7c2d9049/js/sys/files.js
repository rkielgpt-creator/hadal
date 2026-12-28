// ───────────────────────── the game's files, wherever this edition keeps them ─────────────────────────
// While we work on it they lie in build/. On the web tools/build.py packs them into data/ and audio/. The one-file edition carries the
// same packed files inside the page. Everybody asks here, by the packed name, and never needs to know which it was.
const SIZES = {"data/abbess.abbessMap.astc.bin": 2796370, "data/abbess.abbessMap.bin": 2796364, "data/abbess.abbessMap.half.bin": 1614059, "data/abbess.bin": 780508, "data/brk_kelp.bin": 250318, "data/brk_parish.bin": 385000, "data/brk_shoal.bin": 199411, "data/brk_vents.bin": 309479, "data/clm_basalt.bin": 182724, "data/clm_chalk.bin": 577566, "data/clm_coral.bin": 335572, "data/clm_fen.bin": 250541, "data/clm_glass.bin": 384873, "data/clm_orchard.bin": 414331, "data/clm_pans.bin": 253831, "data/clm_pens.bin": 243130, "data/clm_quarry.bin": 344709, "data/clm_tar.bin": 187712, "data/clm_waves.bin": 307110, "data/clm_wrecks.bin": 340405, "data/common.bin": 142770, "data/env.bin": 549039, "data/env_carved.bin": 512012, "data/env_finds.bin": 28125, "data/env_forest.bin": 558862, "data/env_growth.bin": 30771, "data/env_kelp1.bin": 833135, "data/env_kelp2.bin": 195374, "data/env_loads.bin": 365482, "data/env_parish1.bin": 1650674, "data/env_parish2.bin": 166693, "data/env_shoal1.bin": 1310688, "data/env_shoal2.bin": 242527, "data/env_slag.bin": 142064, "data/env_smokers.bin": 260506, "data/env_stone.bin": 284443, "data/env_vents.bin": 252892, "data/env_works.bin": 156989, "data/env_yard.bin": 94676, "data/foe_buoyman.bin": 449731, "data/foe_buoyman.buoymanMap.bin": 1320526, "data/foe_buoyman.buoymanMap.half.bin": 476703, "data/foe_casting.bin": 618866, "data/foe_casting.castMap.astc.bin": 699209, "data/foe_casting.castMap.bin": 1536737, "data/foe_casting.castMap.half.bin": 620691, "data/foe_casting.mouldMap.astc.bin": 699209, "data/foe_casting.mouldMap.bin": 1306091, "data/foe_casting.mouldMap.half.bin": 511927, "data/foe_caulker.bin": 322884, "data/foe_caulker.caulkerMap.bin": 982559, "data/foe_caulker.caulkerMap.half.bin": 370743, "data/foe_chapel.bin": 423893, "data/foe_chapel.chapelMap.bin": 1338073, "data/foe_chapel.chapelMap.half.bin": 483109, "data/foe_chorister.bin": 633834, "data/foe_chorister.choirMap.astc.bin": 1573069, "data/foe_chorister.choirMap.bin": 1605123, "data/foe_chorister.choirMap.half.bin": 996231, "data/foe_ebb.bin": 2284265, "data/foe_fencer.bin": 641769, "data/foe_fencer.fencerMap.astc.bin": 699209, "data/foe_fencer.fencerMap.bin": 1287293, "data/foe_fencer.fencerMap.half.bin": 479013, "data/foe_gleaner.bin": 829035, "data/foe_gleaner.gleanerMap.astc.bin": 2796370, "data/foe_gleaner.gleanerMap.bin": 4603943, "data/foe_gleaner.gleanerMap.half.bin": 2120057, "data/foe_hermit.bin": 773503, "data/foe_hermit.hermitMap.astc.bin": 2796370, "data/foe_hermit.hermitMap.bin": 3617258, "data/foe_hermit.hermitMap.half.bin": 2052426, "data/foe_hollow.bin": 1066501, "data/foe_hollow.holMap.astc.bin": 2796370, "data/foe_hollow.holMap.bin": 3576126, "data/foe_hollow.holMap.half.bin": 2341244, "data/foe_hound.bin": 573029, "data/foe_hound.houndMap.astc.bin": 2796370, "data/foe_hound.houndMap.bin": 4424447, "data/foe_hound.houndMap.half.bin": 2123866, "data/foe_mourner.bin": 429460, "data/foe_mourner.mournerMap.astc.bin": 1573069, "data/foe_mourner.mournerMap.bin": 1598312, "data/foe_mourner.mournerMap.half.bin": 910738, "data/foe_penitent.bin": 266560, "data/foe_sisters.bin": 1536927, "data/foe_sisters.sisMap.astc.bin": 2796370, "data/foe_sisters.sisMap.bin": 4376606, "data/foe_sisters.sisMap.half.bin": 1642181, "data/foe_sisters.sisMap2.astc.bin": 2796370, "data/foe_sisters.sisMap2.bin": 4478896, "data/foe_sisters.sisMap2.half.bin": 1621907, "data/foe_tamsin.bin": 1217346, "data/foe_tamsin.tamBellMap.astc.bin": 699209, "data/foe_tamsin.tamBellMap.bin": 1166719, "data/foe_tamsin.tamBellMap.half.bin": 387933, "data/foe_tamsin.tamMap.astc.bin": 2796370, "data/foe_tamsin.tamMap.bin": 4612520, "data/foe_tamsin.tamMap.half.bin": 1670674, "data/foe_topman.bin": 415832, "data/foe_topman.topmanMap.bin": 1112091, "data/foe_topman.topmanMap.half.bin": 402969, "data/foe_vigil.bin": 62414, "data/foe_widow.bin": 234480, "data/hero.bin": 1117517, "data/hero.heroMap.astc.bin": 2796370, "data/hero.heroMap.bin": 3154224, "data/hero.heroMap.half.bin": 2077152, "data/hero.thingsMap.astc.bin": 699209, "data/hero.thingsMap.bin": 841107, "data/hero.thingsMap.half.bin": 499832, "data/materials.astc.bin": 8850002, "data/sky_kelp.bin": 167858, "data/sky_parish.bin": 85148, "data/sky_shoal.bin": 134222, "data/sky_vents.bin": 122651, "audio/amb_kelp.bin": 164736, "audio/amb_ossuary.bin": 151776, "audio/amb_parish.bin": 286296, "audio/amb_shoal.bin": 174912, "audio/amb_unsounded.bin": 197208, "audio/amb_vents.bin": 148656, "audio/core.bin": 1026288, "audio/ebb_1a.mp3": 89952, "audio/ebb_1b.mp3": 90672, "audio/ebb_2a.mp3": 109272, "audio/ebb_2b.mp3": 109032, "audio/foe_abbess.bin": 449424, "audio/foe_buoyman.bin": 794896, "audio/foe_casting.bin": 716727, "audio/foe_caulker.bin": 661315, "audio/foe_chapel.bin": 1012000, "audio/foe_chorister.bin": 200496, "audio/foe_deacon.bin": 149592, "audio/foe_ebb.bin": 308760, "audio/foe_fencer.bin": 139368, "audio/foe_flenser.bin": 173544, "audio/foe_gleaner.bin": 150168, "audio/foe_hermit.bin": 132672, "audio/foe_hollow.bin": 109512, "audio/foe_hound.bin": 114240, "audio/foe_mourner.bin": 160752, "audio/foe_penitent.bin": 134760, "audio/foe_sisters.bin": 1525963, "audio/foe_tamsin.bin": 1513863, "audio/foe_topman.bin": 900979, "audio/foe_unlit.bin": 100176, "audio/foe_vigil.bin": 777903, "audio/foe_widow.bin": 103536, "audio/forks.bin": 625494, "audio/hermit_a.mp3": 134784, "audio/hermit_b.mp3": 135216, "audio/in_blubber.bin": 72669, "audio/in_drowned.bin": 81131, "audio/in_hollow.bin": 94665, "audio/in_jelly.bin": 66349, "audio/in_light.bin": 109964, "audio/in_marrow.bin": 69066, "audio/in_meat.bin": 64598, "audio/in_rope.bin": 101499, "audio/in_silt.bin": 108029, "audio/in_slag.bin": 138427, "audio/in_stone.bin": 85982, "audio/in_wax.bin": 57105, "audio/in_wood.bin": 93056, "audio/index.json": 252740, "audio/ir_bells.mp3": 24660, "audio/ir_bone.mp3": 20952, "audio/ir_cabin.mp3": 7812, "audio/ir_cairn.mp3": 12024, "audio/ir_chapel.mp3": 29772, "audio/ir_cloister.mp3": 21600, "audio/ir_forest.mp3": 7128, "audio/ir_foundry.mp3": 14256, "audio/ir_hull.mp3": 13356, "audio/ir_kiln.mp3": 12492, "audio/ir_ledge.mp3": 11304, "audio/ir_nave.mp3": 16200, "audio/ir_open.mp3": 9504, "audio/ir_pool.mp3": 23616, "audio/ir_ribs.mp3": 21384, "audio/ir_void.mp3": 25704, "audio/ir_weed.mp3": 6372, "audio/ir_well.mp3": 35388, "audio/kelp_amb.mp3": 146472, "audio/kelp_bed.mp3": 349200, "audio/kelp_f1.mp3": 143496, "audio/kelp_f2.mp3": 144864, "audio/kelp_h1.mp3": 180648, "audio/kelp_h2.mp3": 150912, "audio/kelp_lean.mp3": 176256, "audio/kelp_say1.mp3": 254592, "audio/kelp_say2.mp3": 195876, "audio/kelp_say3.mp3": 222696, "audio/kelp_say4.mp3": 269532, "audio/kit_forge.bin": 62903, "audio/kit_hands.bin": 29376, "audio/kit_hull.bin": 51984, "audio/kit_reed.bin": 53761, "audio/kit_skin.bin": 38664, "audio/kit_veil.bin": 42984, "audio/moments.bin": 518568, "audio/more_amb_kelp.bin": 1874761, "audio/more_amb_parish.bin": 1844050, "audio/more_amb_shoal.bin": 1837520, "audio/more_amb_vents.bin": 1937762, "audio/more_core.bin": 7427153, "audio/more_foe_abbess.bin": 439271, "audio/more_foe_chorister.bin": 1187968, "audio/more_foe_deacon.bin": 34619, "audio/more_foe_ebb.bin": 970101, "audio/more_foe_fencer.bin": 662915, "audio/more_foe_flenser.bin": 44783, "audio/more_foe_gleaner.bin": 895114, "audio/more_foe_hermit.bin": 282263, "audio/more_foe_hollow.bin": 723335, "audio/more_foe_hound.bin": 986911, "audio/more_foe_mourner.bin": 926130, "audio/more_foe_penitent.bin": 760805, "audio/more_foe_unlit.bin": 45504, "audio/more_foe_widow.bin": 612229, "audio/more_moments.bin": 2875017, "audio/ondrel_1a.mp3": 179064, "audio/ondrel_1b.mp3": 179064, "audio/ondrel_2a.mp3": 117192, "audio/ondrel_2b.mp3": 117072, "audio/ossuary_amb.mp3": 150432, "audio/parish_amb.mp3": 156432, "audio/parish_bed.mp3": 135672, "audio/parish_f1.mp3": 65352, "audio/parish_f2.mp3": 65832, "audio/parish_h1.mp3": 65472, "audio/parish_h2.mp3": 65952, "audio/parish_lean.mp3": 77352, "audio/parish_say1.mp3": 77232, "audio/parish_say2.mp3": 85632, "audio/parish_say3.mp3": 74832, "audio/parish_say4.mp3": 70992, "audio/rare.bin": 204840, "audio/shoal_amb.mp3": 146472, "audio/shoal_bed.mp3": 157872, "audio/shoal_end.mp3": 239544, "audio/shoal_f1.mp3": 129600, "audio/shoal_f2.mp3": 130032, "audio/shoal_h1.mp3": 111276, "audio/shoal_h2.mp3": 111096, "audio/shoal_lean.mp3": 90072, "audio/shoal_say1.mp3": 98712, "audio/shoal_say2.mp3": 68232, "audio/shoal_say3.mp3": 90432, "audio/shoal_say4.mp3": 82272, "audio/shoal_say5.mp3": 88152, "audio/shoal_title.mp3": 239712, "audio/sisters_1a.mp3": 308772, "audio/sisters_1b.mp3": 334440, "audio/sisters_2a.mp3": 246060, "audio/sisters_2b.mp3": 271512, "audio/tamsin_1a.mp3": 150696, "audio/tamsin_1b.mp3": 149436, "audio/tamsin_2a.mp3": 128952, "audio/tamsin_2b.mp3": 114588, "audio/unsounded_amb.mp3": 136392, "audio/vents_amb.mp3": 156432, "audio/vents_bed.mp3": 279792, "audio/vents_f1.mp3": 117648, "audio/vents_f2.mp3": 119916, "audio/vents_h1.mp3": 115524, "audio/vents_h2.mp3": 125820, "audio/vents_lean.mp3": 173124, "audio/vents_say1.mp3": 184176, "audio/vents_say2.mp3": 228672, "audio/vents_say3.mp3": 219924, "audio/vents_say4.mp3": 226188, "voice/index.json": 1715, "voice/shoal.bin": 255672}; // tools/build.py writes the bytes of each packed file here, so the loading bar can tell the truth
const Files = {
  dev: !!window.DEV,
  got: {}, // path → how much of it is here, 0..1
  wait: s => new Promise(r => setTimeout(r, s * 1000)),
  inside: u => document.getElementById('file:' + u),
  has(u) {
    return this.dev || u in SIZES || !!this.inside(u);
  },
  // share of these files that has arrived, by size where we know it
  share(list) {
    let a = 0,
      b = 0;
    for (const u of list) {
      const w = SIZES[u] || 1;
      a += w * (this.got[u] || 0);
      b += w;
    }
    return b ? a / b : 1;
  },
  // one download: gives up on a connection that has gone quiet, tells how far it is
  async once(url, u) {
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    let t = 0;
    const alive = () => {
      clearTimeout(t);
      t = setTimeout(() => ac && ac.abort(), 25000);
    };
    alive();
    try {
      const r = await fetch(url, ac ? { signal: ac.signal } : undefined);
      if (!r.ok) throw Object.assign(new Error('answer ' + r.status), { status: r.status });
      const size = SIZES[u] || +r.headers.get('content-length') || 0;
      if (!size || !r.body || !r.body.getReader) return new Uint8Array(await r.arrayBuffer());
      const rd = r.body.getReader();
      // laid down once, where it will stay: a phone has no room for everything twice
      let out = new Uint8Array(size),
        n = 0;
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        alive();
        if (n + value.length > out.length) {
          // the length was that of a packed journey
          const more = new Uint8Array(max(n + value.length, out.length * 2));
          more.set(out);
          out = more;
        }
        out.set(value, n);
        n += value.length;
        this.got[u] = min(0.99, n / size);
      }
      if (SIZES[u] && n !== size) throw new Error('cut short');
      return n < out.length ? out.slice(0, n) : out;
    } finally {
      clearTimeout(t);
    }
  },
  // a download that keeps trying, then says so in plain words
  async fetch(url, u, read = x => x, most = 5) {
    for (let k = 0; ; k++)
      try {
        const v = read(await this.once(url, u));
        this.got[u] = 1;
        return v;
      } catch (e) {
        this.got[u] = 0;
        if (this.dev && e.status === 404) throw Object.assign(new Error(url + ' has not been made yet'), { missing: true });
        if (k >= most - 1) {
          console.warn(url + ': ' + (e.message || e));
          throw Object.assign(new Error(location.protocol === 'file:' ? this.LOCAL : this.LOST), { lost: u });
        }
        await Promise.race([this.wait([0.6, 1.5, 3.5, 7][k]), new Promise(r => addEventListener('online', r, { once: true }))]);
      }
  },
  LOST: 'Part of the game did not arrive. Check the connection and try again.',
  LOCAL: 'This page needs its other files beside it on the web. Open the single file called Hadal.html instead.',
  // only so that the browser has the files of a pack at hand: nothing is kept here
  async ahead(name) {
    for (const u of this.parts(name)) if (!this.dev && !this.inside(u)) await fetch(u).then(r => r.arrayBuffer()).catch(() => {});
  },
  // plain bytes, such as a piece of music: Files.bytes('audio/amb.mp3')
  async bytes(u, most) {
    const own = this.inside(u);
    if (own) return Work.add(unb64(own.textContent.trim().split('\n')), 0);
    return this.fetch(this.dev ? u.replace(/^audio\//, 'build/snd/') : u, u, undefined, most);
  },
  // A pack is a table of contents and one run of bytes: { meta, bin }. Each picture of a surface travels as a file of its own beside it, which is on
  // its way from here on: { pics: name → a promise of [the name it was found under, its bytes] }. On this machine they lie among the pack's own bytes
  *pack(name) {
    if (this.dev) {
      const u = 'build/' + name,
        at = this.key(name),
        [meta, bin] = yield Promise.all([this.fetch(u + '.json', at, b => JSON.parse(new TextDecoder().decode(b))), this.fetch(u + '.bin', at)]),
        pics = {};
      for (const n in meta)
        if (meta[n] && meta[n].jpg && !n.endsWith('.half')) {
          const [x, ...l] = this.ways(n),
            jpg = [[x, ...l].find(x => meta[x]), bin];
          pics[n] = x.endsWith('.astc') ? this.fetch('assets/skins/' + n + '.bin', at + n).then(b => [x, b], () => jpg) : Promise.resolve(jpg);
        }
      return { meta, bin, pics };
    }
    const pics = {},
      file = (n, most) => this.bytes(this.key(name + '.' + n), most).then(b => [n, b]);
    for (const [n, l] of Object.entries(this.pics(name))) {
      // three tries for the one that is wanted, if there is another: a phone set to Rich far from any connection shows what it has
      const from = i => (i + 1 < l.length ? file(l[i], 3).catch(() => from(i + 1)) : file(l[i]));
      pics[n] = from(0);
      pics[n].catch(() => {}); // whoever waits for it hears of it
    }
    return { ...(yield* unpack(yield this.bytes(this.key(name)))), pics };
  },
  key: name => 'data/' + name.replace(/\//g, '_') + '.bin',
  // A picture is painted twice (tools/baker/jpeg.mjs): whole for the rich level, and as "<name>.half" for the others, who show no more of it. Most cards of phones
  // take that half as it is pressed for them, "<name>.astc" (tools/astc.py). The one for this level and this card comes first; the others can stand in for it
  ways: n => (R.q > 1 ? [n, n + '.half'] : [...(caps.astc && askASTC() ? [n + '.astc'] : []), n + '.half', n]),
  // the pictures that travel beside a pack: name → those of the three that are here
  pics(name) {
    const at = this.key(name).slice(0, -3),
      out = {};
    for (const u in SIZES)
      if (u.startsWith(at) && u !== at + 'bin') {
        const n = u.slice(at.length, -4).replace(/\.(half|astc)$/, '');
        out[n] = this.ways(n).filter(x => this.has(at + x + '.bin'));
      }
    return out;
  },
  // every file that this level fetches for a pack
  parts(name) {
    return [this.key(name), ...Object.values(this.pics(name)).map(([x]) => this.key(name + '.' + x))];
  },
};
// ───────── from text back to bytes, a little at a time
function put64(s, out, o) {
  if (out.setFromBase64) return o + out.subarray(o).setFromBase64(s).written;
  const t = atob(s),
    n = t.length;
  for (let i = 0; i < n; i++) out[o + i] = t.charCodeAt(i);
  return o + n;
}
function* unb64(lines) {
  let n = 0,
    o = 0;
  for (const s of lines) n += (s.length / 4) * 3 - (s.endsWith('==') ? 2 : s.endsWith('=') ? 1 : 0);
  const out = new Uint8Array(n);
  for (const s of lines) {
    o = put64(s, out, o);
    yield;
  }
  return out;
}
// a packed file (tools/build.py): one line of text, { size?, meta }, then the bytes. They are deflated if it says how many there were
function* unpack(b) {
  const at = b.indexOf(10),
    { size, meta } = JSON.parse(new TextDecoder().decode(b.subarray(0, at))),
    z = b.subarray(at + 1);
  if (!size) return { meta, bin: z };
  if (typeof DecompressionStream === 'function')
    try {
      return { meta, bin: yield pour(z, size) };
    } catch (e) {}
  const f = new Inflate(z, size);
  while (!f.run(32768)) yield;
  return { meta, bin: f.out };
}
// by the browser itself, in small sips, each to its place
async function pour(z, size) {
  const s = new DecompressionStream('deflate-raw'),
    w = s.writable.getWriter(),
    r = s.readable.getReader(),
    out = new Uint8Array(size);
  let o = 0;
  (async () => {
    for (let i = 0; i < z.length; i += 65536) await w.write(z.subarray(i, i + 65536));
    await w.close();
  })().catch(() => {}); // the reader hears of it too
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    out.set(value, o);
    o += value.length;
  }
  if (o !== size) throw new Error('damaged data');
  return out;
}
// for browsers without DecompressionStream('deflate-raw')
class Inflate {
  constructor(src, size) {
    Object.assign(this, { src, out: new Uint8Array(size), o: 0, p: 0, b: 0, n: 0, last: 0, lt: null, dt: null });
  }
  bits(k) {
    while (this.n < k) {
      this.b |= this.src[this.p++] << this.n;
      this.n += 8;
    }
    const v = this.b & ((1 << k) - 1);
    this.b >>>= k;
    this.n -= k;
    return v;
  }
  tree(L) {
    const c = new Uint16Array(16),
      at = new Uint16Array(16),
      s = new Uint16Array(L.length);
    for (const l of L) c[l]++;
    c[0] = 0;
    for (let i = 1; i < 16; i++) at[i] = at[i - 1] + c[i - 1];
    L.forEach((l, i) => {
      if (l) s[at[l]++] = i;
    });
    return { c, s };
  }
  sym(t) {
    let code = 0,
      first = 0,
      i = 0;
    for (let l = 1; l < 16; l++) {
      code |= this.bits(1);
      const c = t.c[l];
      if (code - c < first) return t.s[i + code - first];
      i += c;
      first = (first + c) << 1;
      code <<= 1;
    }
    throw new Error('damaged data');
  }
  // the next stretch's code tables; a stored stretch is copied at once
  block() {
    this.last = this.bits(1);
    const type = this.bits(2);
    if (type === 0) {
      const { src, out } = this;
      this.b = this.n = 0;
      const len = src[this.p] | (src[this.p + 1] << 8);
      this.p += 4;
      out.set(src.subarray(this.p, this.p + len), this.o);
      this.p += len;
      this.o += len;
      return;
    }
    if (type === 1) {
      const l = [];
      for (let i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
      this.lt = this.tree(l);
      this.dt = this.tree(new Array(30).fill(5));
      return;
    }
    const nl = this.bits(5) + 257,
      nd = this.bits(5) + 1,
      nc = this.bits(4) + 4,
      cl = new Array(19).fill(0),
      l = [];
    for (let i = 0; i < nc; i++) cl[Inflate.OR[i]] = this.bits(3);
    const ct = this.tree(cl);
    while (l.length < nl + nd) {
      const s = this.sym(ct);
      if (s < 16) l.push(s);
      else {
        const v = s === 16 ? l[l.length - 1] : 0;
        let r = s === 16 ? 3 + this.bits(2) : s === 17 ? 3 + this.bits(3) : 11 + this.bits(7);
        while (r--) l.push(v);
      }
    }
    this.lt = this.tree(l.slice(0, nl));
    this.dt = this.tree(l.slice(nl));
  }
  // writes about `k` more bytes; true when all of it is out
  run(k) {
    const { out } = this,
      { LB, LX, DB } = Inflate,
      goal = this.o + k;
    while (this.o < goal) {
      if (!this.lt) {
        if (this.last) return true;
        this.block();
        continue;
      }
      const s = this.sym(this.lt);
      if (s < 256) out[this.o++] = s;
      else if (s === 256) this.lt = null;
      else {
        const len = LB[s - 257] + this.bits(LX[s - 257]),
          d = this.sym(this.dt),
          dist = DB[d] + this.bits(d < 2 ? 0 : (d >> 1) - 1);
        for (let i = 0, o = this.o; i < len; i++, o++) out[o] = out[o - dist];
        this.o += len;
      }
    }
    return false;
  }
}
Inflate.LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
Inflate.LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
Inflate.DB = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577,
];
Inflate.OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
