// node tools/dry.mjs tests/severs.mjs --seed 112
// A part cut from a body, as 0.6 cut it (every vertex and every triangle of the body asked) and as it is cut now (only where the limb can
// lie): which side each vertex is on, which bones go, the piece and the stump with their wet faces, what is left of the body at both levels
// of detail, and every byte handed to the graphics card must be the same. Limbs one after another from the same body, then the body cut
// in two by a plane, on real creatures.
import assert from 'node:assert/strict';
import fs from 'node:fs';

export default async function ({ js }) {
  const old = f => fs.readFileSync(new URL('../v/3483cb1d46/js/core/' + f, import.meta.url), 'utf8');
  const W = old('wounds.js'), grab = n => { const i = W.indexOf('\nfunction ' + n + '('); return W.slice(i, W.indexOf('\n}\n', i) + 2); };
  const r0 = W.indexOf('\nconst ragged ='), ragged = W.slice(r0, W.indexOf(';\n', r0) + 1);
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
    const Old = new Function(a.carve + a.fns + '; return { Carve, CarveMesh, limbSide, goneBones };')();
    // everything handed to the card while a body is cut
    const sent = [], data = gl.bufferData;
    gl.bufferData = function (t, d, u, off, len) { if (d && d.buffer) { const b = new Uint8Array(d.buffer, d.byteOffset, d.byteLength), o = (off || 0) * d.BYTES_PER_ELEMENT; sent.push(len === undefined ? b.slice() : b.slice(o, o + len * d.BYTES_PER_ELEMENT)); } return data.apply(this, arguments); };
    const hash = u => { const b = new Uint8Array(u.buffer, u.byteOffset, u.byteLength); let x = 2166136261; for (let i = 0; i < b.length; i++) x = Math.imul(x ^ b[i], 16777619); return (x >>> 0) + ':' + b.length; };
    const rng = new Chance(905), rnd = (a, b) => a + rng.rnd() * (b - a);
    const res = { cuts: 0, faces: 0, tris: 0, asked: 0, bodies: [] };
    const fake = an => ({ an, dress: v => v, mesh: { mkvao: () => ({}) } });
    const tell = (h, B) => { const x = [B.n, B.ni, hash(B.b.subarray(0, B.n * 28)), hash(B.ix.subarray(0, B.ni)), hash(B.from.subarray(0, B.n)), hash(h.gone), h.k, h.k2 | 0, (h.extra || []).map(e => [e.n, hash(e.src), hash(e.ix), e.bone].join()).join(';'), sent.map(hash).join(';')].join('|'); sent.length = 0; B.done(); return x; };
    for (const f of fs) for (const h of f.hides) {
      const an = h.an, n = an.n, B = BodyParts.bones(f, h);
      if (!B.length || n < 2000) continue;
      const hO = fake(an), hN = fake(an), sideO = new Float32Array(n), sideN = new Float32Array(n).fill(7), seenO = new Uint8Array(256), seenN = new Uint8Array(256);
      const rg = new Uint32Array(an.vb.length / 4 + 2), hit = new Uint32Array(((n + 63) >> 6) + 1), inside = typeof h.def.inside === 'string' ? { is: h.def.inside } : h.def.inside;
      let done = 0;
      for (let i = 0; i < 40 && done < 7; i++) {
        const plane = i > 30 || done === 6, set = new Uint8Array(an.nb);
        let j = 2 + (rng.rnd() * (an.nb - 2) | 0), nr;
        if (!B[j] || an.to[j + 1] === an.to[j]) continue;
        const c = [an.ball[j * 4] + rnd(-0.02, 0.02), an.ball[j * 4 + 1] + rnd(-0.02, 0.02), an.ball[j * 4 + 2] + rnd(-0.02, 0.02)];
        const nn = plane ? vnorm([rnd(-1, 1), rnd(-0.3, 0.3), rnd(-1, 1)]) : vnorm(vadd(BodyParts.axis(h, B, j), [rnd(-0.4, 0.4), rnd(-0.4, 0.4), rnd(-0.4, 0.4)])), sd = rng.rnd() * 50;
        if (plane) {
          const rule = new Int8Array(256), q = h.toWorld(j, c);
          planeSide(an.pos, an.dom, n, R.bones, h.act.row * MAXB * 12, q, nn, rule, sideO); sideN.set(sideO);
        } else {
          for (let b = 0; b < an.nb; b++) set[b] = BodyParts.under(B, j, b) ? 1 : 0;
          Old.limbSide(an.pos, an.u8, an.d.st, n, set, c, nn, sd, sideO);
          nr = limbRuns(an.vb, set, n, rg);
          sideN.fill(-1, 0, n);
          for (let r = 0; r < nr; r += 2) { limbSide(an.pos, an.u8, an.d.st, rg[r + 1], set, c, nn, sd, sideN, rg[r]); res.asked += rg[r + 1] - rg[r]; }
          res.tris += n;
        }
        if (hash(sideO) !== hash(sideN)) throw Error('a vertex is on another side: ' + [f.kindName, j]);
        seenO.fill(0); seenN.fill(0); hit.fill(0);
        const cO = Old.goneBones(an.u8, sideO, n, seenO);
        let cN = 0;
        if (nr === undefined) cN = goneBones(an.u8, sideN, n, seenN, hit); else for (let r = 0; r < nr; r += 2) cN += goneBones(an.u8, sideN, rg[r + 1], seenN, hit, rg[r]);
        goneSums(hit, (n + 63) >> 6);
        if (cO !== cN || hash(seenO) !== hash(seenN)) throw Error('other bones go: ' + [f.kindName, j]);
        if (cO < 20 || cO > CARVE_MAX - 2000) continue;
        const o = { c, n: plane && done % 2 ? null : nn, bone: j, matter: 'skin', seed: rng.rnd(), inside, pbone: j, takes: x => x.bone !== j && BodyParts.under(B, j, x.bone) };
        const x = tell(hO, Old.Carve.split(hO, sideO, o)), y = tell(hN, Carve.split(hN, sideN, { ...o, hit }));
        if (x !== y) throw Error('a cut came out otherwise: ' + [f.kindName, j, plane, x.slice(0, 200), y.slice(0, 200)]);
        res.cuts++; done++; res.faces += (hN.extra || []).length;
      }
      res.bodies.push(f.kindName + ' ' + n + ' ' + done);
    }
    gl.bufferData = data;
    return res;
  `, { carve: old('carve.js'), fns: ragged + grab('limbSide') + grab('goneBones') });
  assert(out.cuts >= 20, 'too few cuts: ' + out.cuts);
  assert(out.faces > 0, 'no cut left a face');
  assert(out.asked < out.tris / 2, 'the limbs were looked for everywhere');
  console.log(out);
}
