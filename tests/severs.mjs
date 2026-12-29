// node tools/dry.mjs tests/severs.mjs --seed 112
// A part cut from a body. Only what the cut can reach is asked: the stretches of skin that the limb's bones move (limbRuns), the triangles that touch anything that
// goes (hit), and what was never cut is taken as it stands (carveKept). Here every cut is made twice on the same body: that way, and with every vertex and every
// triangle asked. Which side each vertex is on, which bones go, the piece and the stump with their faces, what is left of the body at both levels of detail, the painted
// cut and every byte handed to the graphics card must be the same. Limbs one after another from the same body, then the body cut in two by a plane, on real creatures.
import assert from 'node:assert/strict';

export default async function ({ js }) {
  const out = await js(`
    await boot(); Work.ms = 100; G.pause = async () => {}; Snd.init = () => {};
    const settle = async () => { for (let i = 0; i < 400 && (Work.q.length || Work.waiting || World.jobs.size); i++) { Work.run(50); await wait(0); } };
    await settle(); UI.start(true, 0, 112); await World.regrowing; for (let i = 0; i < 525; i++) { await settle(); step(1); }
    const p = G.player, fs = [];
    G.clearFoes(); step(2);
    for (const [id, x, z] of [['chorister', -3, 3.5], ['hermit', -1.5, 5], ['mourner', 2, 5], ['hollow', 0, 7]]) {
      const sp = G.spawnFoe(id, { x: p.pos[0] + x, z: p.pos[2] + z, yaw: PI, trait: false });
      await sp.ready; fs.push(sp.foe);
    }
    for (let i = 0; i < 60; i++) { await settle(); step(1); }
    for (let i = 0; i < 2000 && !fs.every(f => f.hides && f.hides.length); i++) { await wait(5); await settle(); }
    R.render(p.pos);
    // everything handed to the card while a body is cut
    const sent = [], keep = (d, off, len) => { if (d && d.buffer) { const b = new Uint8Array(d.buffer, d.byteOffset, d.byteLength), o = (off || 0) * d.BYTES_PER_ELEMENT; sent.push(hash(len === undefined ? b : b.subarray(o, o + len * d.BYTES_PER_ELEMENT))); } };
    const data = gl.bufferData, sub = gl.texSubImage2D;
    gl.bufferData = function (t, d, u, off, len) { keep(d, off, len); };
    gl.texSubImage2D = function (...a) { keep(a[8]); };
    const hash = u => { const b = new Uint8Array(u.buffer, u.byteOffset, u.byteLength); let x = 2166136261; for (let i = 0; i < b.length; i++) x = Math.imul(x ^ b[i], 16777619); return (x >>> 0) + ':' + b.length; };
    const rng = new Chance(905), rnd = (a, b) => a + rng.rnd() * (b - a);
    const res = { cuts: 0, faces: 0, painted: 0, tris: 0, asked: 0, bodies: [] };
    // the same body, whole, to be cut without the creature losing anything
    const again = h => Object.assign(Object.create(h), { mesh: { mkvao: () => ({}) }, dress: v => v, gone: null, was: null, extra: null, cut: null, cut2: null, k: 0, k2: 0 });
    const few = limbRuns, all = (V, set, n, rg) => ((rg[0] = 0), (rg[1] = n), 2);
    const tell = (h, B) => { const x = [B.n, B.ni, hash(B.b.subarray(0, B.n * 28)), hash(B.ix.subarray(0, B.ni)), hash(B.from.subarray(0, B.n)), hash(B.sc.subarray(0, B.n * 4)), hash(B.uv.subarray(0, B.n * 2)), B.parts.map(q => [q.from, q.to]).join(), hash(h.gone), h.k, h.k2 | 0, (h.extra || []).map(e => [e.n, hash(e.src), hash(e.ix), hash(e.sc), hash(e.uv), e.bone].join()).join('|'), sent.splice(0).join()]; B.done(); return x.join(' '); };
    for (const f of fs) for (const h of f.hides) {
      const an = h.an, n = an.n, B = BodyParts.bones(f, h);
      if (!B.length || n < 2000) continue;
      const hO = again(h), hN = again(h), sideO = new Float32Array(n), sideN = new Float32Array(n).fill(7), seenO = new Uint8Array(256), seenN = new Uint8Array(256);
      const hit = new Uint32Array(((n + 63) >> 6) + 1), inside = typeof h.def.inside === 'string' ? { is: h.def.inside } : h.def.inside;
      let done = 0;
      for (let i = 0; i < 40 && done < 7; i++) {
        const plane = i > 30 || done === 6, set = new Uint8Array(an.nb);
        let j = 2 + (rng.rnd() * (an.nb - 2) | 0);
        if (!B[j] || an.to[j + 1] === an.to[j]) continue;
        const c = [an.ball[j * 4] + rnd(-0.02, 0.02), an.ball[j * 4 + 1] + rnd(-0.02, 0.02), an.ball[j * 4 + 2] + rnd(-0.02, 0.02)], ax = BodyParts.axis(h, B, j);
        const nn = plane ? vnorm([rnd(-1, 1), rnd(-0.3, 0.3), rnd(-1, 1)]) : vnorm(vadd(ax, [rnd(-0.4, 0.4), rnd(-0.4, 0.4), rnd(-0.4, 0.4)])), sd = rng.rnd() * 50, tear = rng.rnd() < 0.3 ? rng.rnd() : 0;
        if (plane) {
          const rule = new Int8Array(256), q = h.toWorld(j, c);
          planeSide(an.pos, an.dom, n, R.bones, h.act.row * MAXB * 12, q, nn, rule, sideO); sideN.set(sideO);
        } else {
          for (let b = 0; b < an.nb; b++) set[b] = BodyParts.under(B, j, b) ? 1 : 0;
          limbRuns = all;
          const rO = Carve.limb(h, set, c, nn, ax, sd, sideO, 0, tear);
          limbRuns = (V, s, n, rg) => { const m = few(V, s, n, rg); for (let r = 0; r < m; r += 2) res.asked += rg[r + 1] - rg[r]; res.tris += n; return m; };
          const rN = Carve.limb(h, set, c, nn, ax, sd, sideN, 0, tear);
          limbRuns = few;
          if (rO !== rN) throw Error('another girth: ' + [f.kindName, j, rO, rN]);
        }
        if (hash(sideO) !== hash(sideN)) throw Error('a vertex is on another side: ' + [f.kindName, j]);
        Carve.tidy(h, sideO, c, nn); sideN.set(sideO);
        seenO.fill(0); seenN.fill(0); hit.fill(0);
        const cO = goneBones(an.u8, sideO, n, seenO), cN = goneBones(an.u8, sideN, n, seenN, hit);
        goneSums(hit, (n + 63) >> 6);
        if (cO !== cN || hash(seenO) !== hash(seenN)) throw Error('other bones go: ' + [f.kindName, j]);
        if (cO < 20 || cO > CARVE_MAX - 2000) continue;
        const o = { c, n: plane && done % 2 ? null : nn, bone: j, matter: 'skin', seed: rng.rnd(), inside, kin: BodyParts.kin(B, j, an.nb), tear, v: [1, 0, 0], takes: x => x.bone !== j && BodyParts.under(B, j, x.bone) };
        sent.length = 0;
        const x = tell(hO, Carve.split(hO, sideO, { ...o, hit: null })), y = tell(hN, Carve.split(hN, sideN, { ...o, hit }));
        if (x !== y) throw Error('a cut came out otherwise: ' + [f.kindName, j, plane, x.slice(0, 300), y.slice(0, 300)]);
        res.cuts++; done++; res.faces += (hN.extra || []).length; res.painted += (hN.extra || []).reduce((a, e) => a + e.mesh.parts.length, 0);
      }
      res.bodies.push(f.kindName + ' ' + n + ' ' + done);
    }
    gl.bufferData = data; gl.texSubImage2D = sub;
    return res;
  `);
  assert(out.cuts >= 20, 'too few cuts: ' + out.cuts);
  assert(out.faces > 0, 'no cut left a face');
  assert(out.painted > 0, 'no face was painted');
  assert(out.asked < out.tris / 2, 'the limbs were looked for everywhere');
  console.log(out);
}
