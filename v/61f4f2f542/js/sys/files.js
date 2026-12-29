


const SIZES = {"data/abbess.abbessMap.astc.bin": 1145848, "data/abbess.abbessMap.bin": 2796364, "data/abbess.abbessMap.half.bin": 1614059, "data/abbess.bin": 751068, "data/brk_kelp.bin": 233369, "data/brk_parish.bin": 363565, "data/brk_shoal.bin": 182782, "data/brk_vents.bin": 284403, "data/clm_basalt.bin": 175232, "data/clm_chalk.bin": 549352, "data/clm_coral.bin": 318282, "data/clm_fen.bin": 238684, "data/clm_glass.bin": 366885, "data/clm_orchard.bin": 394405, "data/clm_pans.bin": 240355, "data/clm_pens.bin": 231993, "data/clm_quarry.bin": 324304, "data/clm_tar.bin": 177001, "data/clm_waves.bin": 295714, "data/clm_wrecks.bin": 323862, "data/common.bin": 132292, "data/env.bin": 523343, "data/env_carved.bin": 481897, "data/env_finds.bin": 29918, "data/env_forest.bin": 526595, "data/env_growth.bin": 28281, "data/env_kelp1.bin": 775687, "data/env_kelp2.bin": 183662, "data/env_loads.bin": 338157, "data/env_parish1.bin": 1532599, "data/env_parish2.bin": 156376, "data/env_shoal1.bin": 1221397, "data/env_shoal2.bin": 225127, "data/env_slag.bin": 133242, "data/env_smokers.bin": 245993, "data/env_stone.bin": 261081, "data/env_story.bin": 176383, "data/env_vents.bin": 235928, "data/env_works.bin": 148673, "data/env_yard.bin": 90537, "data/foe_buoyman.bin": 427180, "data/foe_buoyman.buoymanMap.astc.bin": 287026, "data/foe_buoyman.buoymanMap.bin": 1320526, "data/foe_buoyman.buoymanMap.half.bin": 476703, "data/foe_casting.bin": 568478, "data/foe_casting.castMap.astc.bin": 296450, "data/foe_casting.castMap.bin": 1536737, "data/foe_casting.castMap.half.bin": 620691, "data/foe_casting.mouldMap.astc.bin": 294630, "data/foe_casting.mouldMap.bin": 1306091, "data/foe_casting.mouldMap.half.bin": 511927, "data/foe_caulker.bin": 300457, "data/foe_caulker.caulkerMap.astc.bin": 288686, "data/foe_caulker.caulkerMap.bin": 982559, "data/foe_caulker.caulkerMap.half.bin": 370743, "data/foe_chapel.bin": 400971, "data/foe_chapel.chapelMap.astc.bin": 292248, "data/foe_chapel.chapelMap.bin": 1338073, "data/foe_chapel.chapelMap.half.bin": 483109, "data/foe_chorister.bin": 596964, "data/foe_chorister.choirMap.astc.bin": 649891, "data/foe_chorister.choirMap.bin": 1605123, "data/foe_chorister.choirMap.half.bin": 996231, "data/foe_ebb.bin": 2138196, "data/foe_fencer.bin": 611916, "data/foe_fencer.fencerMap.astc.bin": 294204, "data/foe_fencer.fencerMap.bin": 1287293, "data/foe_fencer.fencerMap.half.bin": 479013, "data/foe_gleaner.bin": 797026, "data/foe_gleaner.gleanerMap.astc.bin": 1146750, "data/foe_gleaner.gleanerMap.bin": 4603943, "data/foe_gleaner.gleanerMap.half.bin": 2120057, "data/foe_hermit.bin": 734709, "data/foe_hermit.hermitMap.astc.bin": 1167525, "data/foe_hermit.hermitMap.bin": 3617258, "data/foe_hermit.hermitMap.half.bin": 2052426, "data/foe_hollow.bin": 985494, "data/foe_hollow.holMap.astc.bin": 1167596, "data/foe_hollow.holMap.bin": 3576126, "data/foe_hollow.holMap.half.bin": 2341244, "data/foe_hound.bin": 541340, "data/foe_hound.houndMap.astc.bin": 1142732, "data/foe_hound.houndMap.bin": 4424447, "data/foe_hound.houndMap.half.bin": 2123866, "data/foe_mourner.bin": 405911, "data/foe_mourner.mournerMap.astc.bin": 647406, "data/foe_mourner.mournerMap.bin": 1598312, "data/foe_mourner.mournerMap.half.bin": 910738, "data/foe_penitent.bin": 252065, "data/foe_sisters.bin": 1453455, "data/foe_sisters.sisMap.astc.bin": 1151887, "data/foe_sisters.sisMap.bin": 4376606, "data/foe_sisters.sisMap.half.bin": 1642181, "data/foe_sisters.sisMap2.astc.bin": 1153291, "data/foe_sisters.sisMap2.bin": 4478896, "data/foe_sisters.sisMap2.half.bin": 1621907, "data/foe_tamsin.bin": 1149913, "data/foe_tamsin.tamBellMap.astc.bin": 299058, "data/foe_tamsin.tamBellMap.bin": 1166719, "data/foe_tamsin.tamBellMap.half.bin": 387933, "data/foe_tamsin.tamMap.astc.bin": 1149715, "data/foe_tamsin.tamMap.bin": 4612520, "data/foe_tamsin.tamMap.half.bin": 1670674, "data/foe_topman.bin": 393276, "data/foe_topman.topmanMap.astc.bin": 287760, "data/foe_topman.topmanMap.bin": 1112091, "data/foe_topman.topmanMap.half.bin": 402969, "data/foe_vigil.bin": 59785, "data/foe_wether.bin": 405089, "data/foe_wether.wetherMap.astc.bin": 288285, "data/foe_wether.wetherMap.bin": 1496340, "data/foe_wether.wetherMap.half.bin": 481866, "data/foe_widow.bin": 222667, "data/hero.bin": 1059480, "data/hero.heroMap.astc.bin": 1676883, "data/hero.heroMap.bin": 3154224, "data/hero.heroMap.half.bin": 2077152, "data/hero.thingsMap.astc.bin": 292666, "data/hero.thingsMap.bin": 841107, "data/hero.thingsMap.half.bin": 499832, "data/l-abbess.bin": 302434, "data/l-brk_kelp.bin": 170531, "data/l-brk_parish.bin": 314188, "data/l-brk_vents.bin": 217434, "data/l-clm_basalt.bin": 163870, "data/l-clm_chalk.bin": 345614, "data/l-clm_coral.bin": 277522, "data/l-clm_fen.bin": 198168, "data/l-clm_glass.bin": 268174, "data/l-clm_orchard.bin": 265342, "data/l-clm_pans.bin": 186704, "data/l-clm_pens.bin": 198383, "data/l-clm_quarry.bin": 214589, "data/l-clm_tar.bin": 134730, "data/l-clm_waves.bin": 226949, "data/l-clm_wrecks.bin": 243621, "data/l-common.bin": 49862, "data/l-env_carved.bin": 185138, "data/l-env_forest.bin": 293335, "data/l-env_growth.bin": 18245, "data/l-env_kelp1.bin": 480418, "data/l-env_kelp2.bin": 90806, "data/l-env_loads.bin": 187150, "data/l-env_parish1.bin": 738206, "data/l-env_parish2.bin": 77924, "data/l-env_shoal1.bin": 618554, "data/l-env_shoal2.bin": 106407, "data/l-env_slag.bin": 58156, "data/l-env_smokers.bin": 108531, "data/l-env_stone.bin": 140352, "data/l-env_story.bin": 130498, "data/l-env_vents.bin": 152504, "data/l-env_works.bin": 88439, "data/l-env_yard.bin": 60972, "data/l-foe_buoyman.bin": 202051, "data/l-foe_casting.bin": 300254, "data/l-foe_caulker.bin": 143587, "data/l-foe_chapel.bin": 193316, "data/l-foe_chorister.bin": 360617, "data/l-foe_ebb.bin": 661123, "data/l-foe_fencer.bin": 336010, "data/l-foe_gleaner.bin": 366792, "data/l-foe_hermit.bin": 249350, "data/l-foe_hollow.bin": 796495, "data/l-foe_hound.bin": 229319, "data/l-foe_mourner.bin": 170295, "data/l-foe_penitent.bin": 93499, "data/l-foe_sisters.bin": 579262, "data/l-foe_tamsin.bin": 457940, "data/l-foe_topman.bin": 172925, "data/l-foe_vigil.bin": 33986, "data/l-foe_wether.bin": 179174, "data/l-foe_widow.bin": 70058, "data/l-hero.bin": 505542, "data/materials.astc.bin": 5282526, "data/sky_kelp.bin": 161737, "data/sky_parish.bin": 81025, "data/sky_shoal.bin": 128603, "data/sky_vents.bin": 117114, "audio/amb_kelp.bin": 110470, "audio/amb_ossuary.bin": 90462, "audio/amb_parish.bin": 163772, "audio/amb_shoal.bin": 99983, "audio/amb_unsounded.bin": 143003, "audio/amb_vents.bin": 88186, "audio/core.bin": 632938, "audio/ebb_1a.opus": 70371, "audio/ebb_1b.opus": 69432, "audio/ebb_2a.opus": 85677, "audio/ebb_2b.opus": 87758, "audio/foe_abbess.bin": 304398, "audio/foe_buoyman.bin": 350092, "audio/foe_casting.bin": 310662, "audio/foe_caulker.bin": 296697, "audio/foe_chapel.bin": 449587, "audio/foe_chorister.bin": 113525, "audio/foe_deacon.bin": 101589, "audio/foe_ebb.bin": 215653, "audio/foe_fencer.bin": 60793, "audio/foe_flenser.bin": 115424, "audio/foe_gleaner.bin": 89059, "audio/foe_hermit.bin": 86101, "audio/foe_hollow.bin": 54582, "audio/foe_hound.bin": 76337, "audio/foe_mourner.bin": 97109, "audio/foe_penitent.bin": 71766, "audio/foe_sisters.bin": 658215, "audio/foe_tamsin.bin": 627396, "audio/foe_topman.bin": 406688, "audio/foe_unlit.bin": 67514, "audio/foe_vigil.bin": 338748, "audio/foe_wether.bin": 297520, "audio/foe_widow.bin": 53532, "audio/forks.bin": 191944, "audio/hermit_a.opus": 123232, "audio/hermit_b.opus": 123222, "audio/in_blubber.bin": 30976, "audio/in_drowned.bin": 40900, "audio/in_hollow.bin": 46554, "audio/in_jelly.bin": 27360, "audio/in_light.bin": 48983, "audio/in_marrow.bin": 34050, "audio/in_meat.bin": 31366, "audio/in_rope.bin": 33297, "audio/in_silt.bin": 35126, "audio/in_slag.bin": 51179, "audio/in_stone.bin": 42491, "audio/in_wax.bin": 24399, "audio/in_wood.bin": 44369, "audio/index.json": 256838, "audio/ir_bells.opus": 16270, "audio/ir_bone.opus": 15779, "audio/ir_cabin.opus": 3982, "audio/ir_cairn.opus": 6061, "audio/ir_chapel.opus": 14341, "audio/ir_cloister.opus": 10936, "audio/ir_forest.opus": 4954, "audio/ir_foundry.opus": 9700, "audio/ir_hull.opus": 8171, "audio/ir_kiln.opus": 6442, "audio/ir_ledge.opus": 6905, "audio/ir_nave.opus": 12517, "audio/ir_open.opus": 6795, "audio/ir_pool.opus": 8994, "audio/ir_ribs.opus": 10950, "audio/ir_void.opus": 20104, "audio/ir_weed.opus": 3979, "audio/ir_well.opus": 17591, "audio/kelp_amb.opus": 112380, "audio/kelp_bed.opus": 203362, "audio/kelp_f1.opus": 83980, "audio/kelp_f2.opus": 85004, "audio/kelp_h1.opus": 99733, "audio/kelp_h2.opus": 88477, "audio/kelp_lean.opus": 121368, "audio/kelp_say1.opus": 176438, "audio/kelp_say2.opus": 146102, "audio/kelp_say3.opus": 128265, "audio/kelp_say4.opus": 188010, "audio/kit_forge.bin": 47730, "audio/kit_hands.bin": 20801, "audio/kit_hull.bin": 38255, "audio/kit_reed.bin": 29715, "audio/kit_skin.bin": 28096, "audio/kit_veil.bin": 31932, "audio/moments.bin": 384571, "audio/more_amb_kelp.bin": 1124447, "audio/more_amb_parish.bin": 1138326, "audio/more_amb_shoal.bin": 1127407, "audio/more_amb_vents.bin": 1216828, "audio/more_core.bin": 2909533, "audio/more_foe_abbess.bin": 141299, "audio/more_foe_chorister.bin": 396412, "audio/more_foe_deacon.bin": 11373, "audio/more_foe_ebb.bin": 343626, "audio/more_foe_fencer.bin": 211486, "audio/more_foe_flenser.bin": 14380, "audio/more_foe_gleaner.bin": 293377, "audio/more_foe_hermit.bin": 100903, "audio/more_foe_hollow.bin": 296981, "audio/more_foe_hound.bin": 324663, "audio/more_foe_mourner.bin": 325141, "audio/more_foe_penitent.bin": 234630, "audio/more_foe_unlit.bin": 13949, "audio/more_foe_widow.bin": 210230, "audio/more_moments.bin": 1318748, "audio/ondrel_1a.opus": 171270, "audio/ondrel_1b.opus": 172816, "audio/ondrel_2a.opus": 84284, "audio/ondrel_2b.opus": 85338, "audio/ossuary_amb.opus": 110229, "audio/parish_amb.opus": 109285, "audio/parish_bed.opus": 105599, "audio/parish_f1.opus": 45229, "audio/parish_f2.opus": 44480, "audio/parish_h1.opus": 65035, "audio/parish_h2.opus": 63907, "audio/parish_lean.opus": 55541, "audio/parish_say1.opus": 64419, "audio/parish_say2.opus": 78327, "audio/parish_say3.opus": 67958, "audio/parish_say4.opus": 61140, "audio/rare.bin": 152019, "audio/rest_core.bin": 515987, "audio/rest_foe_abbess.bin": 50788, "audio/rest_foe_chorister.bin": 117944, "audio/rest_foe_deacon.bin": 4763, "audio/rest_foe_ebb.bin": 91114, "audio/rest_foe_fencer.bin": 58133, "audio/rest_foe_flenser.bin": 7392, "audio/rest_foe_gleaner.bin": 101791, "audio/rest_foe_hermit.bin": 37784, "audio/rest_foe_hollow.bin": 64981, "audio/rest_foe_hound.bin": 111373, "audio/rest_foe_mourner.bin": 115684, "audio/rest_foe_penitent.bin": 85202, "audio/rest_foe_unlit.bin": 6827, "audio/rest_foe_widow.bin": 44560, "audio/shoal_amb.opus": 102343, "audio/shoal_bed.opus": 121628, "audio/shoal_end.opus": 206617, "audio/shoal_f1.opus": 109138, "audio/shoal_f2.opus": 110424, "audio/shoal_h1.opus": 111263, "audio/shoal_h2.opus": 113525, "audio/shoal_lean.opus": 67531, "audio/shoal_say1.opus": 87171, "audio/shoal_say2.opus": 83769, "audio/shoal_say3.opus": 88533, "audio/shoal_say4.opus": 77283, "audio/shoal_say5.opus": 70405, "audio/shoal_title.opus": 192735, "audio/sisters_1a.opus": 158024, "audio/sisters_1b.opus": 164740, "audio/sisters_2a.opus": 130326, "audio/sisters_2b.opus": 134870, "audio/tamsin_1a.opus": 78624, "audio/tamsin_1b.opus": 78433, "audio/tamsin_2a.opus": 66152, "audio/tamsin_2b.opus": 75631, "audio/things.bin": 237529, "audio/unsounded_amb.opus": 102001, "audio/vents_amb.opus": 102943, "audio/vents_bed.opus": 212851, "audio/vents_f1.opus": 75621, "audio/vents_f2.opus": 77753, "audio/vents_h1.opus": 90574, "audio/vents_h2.opus": 75132, "audio/vents_lean.opus": 127211, "audio/vents_say1.opus": 147840, "audio/vents_say2.opus": 134619, "audio/vents_say3.opus": 171801, "audio/vents_say4.opus": 121147, "voice/index.json": 1715, "voice/shoal.bin": 255672};
const Files = {
  dev: !!window.DEV,
  got: {},
  wait: s => new Promise(r => setTimeout(r, s * 1000)),
  inside: u => document.getElementById('file:' + u),
  has(u) {
    return this.dev || u in SIZES || !!this.inside(u);
  },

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

      let out = new Uint8Array(size),
        n = 0;
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        alive();
        if (n + value.length > out.length) {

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

  async ahead(name) {
    for (const u of this.parts(name)) if (!this.dev && !this.inside(u)) await fetch(u).then(r => r.arrayBuffer()).catch(() => {});
  },

  async bytes(u, most) {
    const own = this.inside(u);
    if (own) return Work.add(unb64(own.textContent.trim().split('\n')), 0);
    return this.fetch(this.dev ? u.replace(/^audio\//, 'build/snd/') : u, u, undefined, most);
  },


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

      const from = i => (i + 1 < l.length ? file(l[i], 3).catch(() => from(i + 1)) : file(l[i]));
      pics[n] = from(0);
      pics[n].catch(() => {});
    }
    const u = this.own(name),
      b = u === this.key(name) ? this.bytes(u) : this.bytes(u, 3).catch(() => this.bytes(this.key(name)));
    return { ...(yield* unpack(yield b)), pics };
  },
  key: name => 'data/' + name.replace(/\//g, '_') + '.bin',

  own(name) {
    const u = 'data/l-' + name.replace(/\//g, '_') + '.bin';
    return R.q < 2 && u in SIZES ? u : this.key(name);
  },


  ways: n => (R.q > 1 ? [n, n + '.half'] : [...(caps.astc && askASTC() ? [n + '.astc'] : []), n + '.half', n]),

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

  parts(name) {
    return [this.own(name), ...Object.values(this.pics(name)).map(([x]) => this.key(name + '.' + x))];
  },
};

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

function* unpack(b) {
  const at = b.indexOf(10),
    { size, meta } = JSON.parse(new TextDecoder().decode(b.subarray(0, at))),
    z = b.subarray(at + 1);
  return { meta, bin: size ? yield* inflate(z, size) : z };
}
function* inflate(z, size) {
  if (typeof DecompressionStream === 'function')
    try {
      return yield pour(z, size);
    } catch (e) {}
  const f = new Inflate(z, size);
  while (!f.run(32768)) yield;
  return f.out;
}

async function pour(z, size) {
  const s = new DecompressionStream('deflate-raw'),
    w = s.writable.getWriter(),
    r = s.readable.getReader(),
    out = new Uint8Array(size);
  let o = 0;
  (async () => {
    for (let i = 0; i < z.length; i += 65536) await w.write(z.subarray(i, i + 65536));
    await w.close();
  })().catch(() => {});
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    out.set(value, o);
    o += value.length;
  }
  if (o !== size) throw new Error('damaged data');
  return out;
}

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
