// node tools/baker/test.mjs     needs the shipped packs: python3 tools/prepare.py
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeRaw, encodeRaw } from './pack.mjs';

const build = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../build');
let n = 0, bytes = 0;
for (const f of fs.readdirSync(build).filter(f => f.endsWith('.json'))) {
  const meta = JSON.parse(fs.readFileSync(path.join(build, f))), bin = fs.readFileSync(path.join(build, f.replace('.json', '.bin')));
  for (const [k, m] of Object.entries(meta)) {
    if (!m || !m.v || !m.len) continue;
    const q = decodeRaw(bin, m);
    assert.ok(encodeRaw(q).equals(bin.subarray(m.off, m.off + m.len)), `${f} ${k} does not survive the round trip`);
    assert.ok(q.ix.every(i => i < m.v) && q.ix2.every(i => i < m.v), `${f} ${k} points past its vertices`);
    if (m.sk) for (let i = 0; i < m.v; i++) assert.equal(q.b[12][i] + q.b[13][i] + q.b[14][i] + q.b[15][i], 255, `${f} ${k} weights`);
    n++;
    bytes += m.len;
  }
}
assert.ok(n, 'no packs in build/');
console.log(`${n} meshes, ${(bytes / 1e6).toFixed(1)} MB: decoded and encoded again without a byte of difference`);
