// node tools/dry.mjs tests/pose_bounds.js --seed 4934
const check = (v, what) => { if (!v) throw Error(what); };
await boot();
Work.ms = 80;
await Promise.all(['hero', 'abbess', 'foe_hermit', 'foe_hollow', 'foe_chorister', 'foe_ebb', 'foe_mourner', 'foe_sisters', 'foe_gleaner', 'foe_hound', 'foe_widow', 'foe_penitent', 'foe_fencer', 'foe_caulker', 'foe_buoyman', 'foe_vigil', 'foe_topman', 'foe_chapel', 'foe_wether', 'foe_tamsin', 'foe_casting']
  .map(name => Assets.load(name, { now: true })));
const row = MAXROW - 1, base = row * MAXB * 12;
check(!R.rowUsed[row], 'expected spare row');
R.rowUsed[row] = 1;
for (let b = 0; b < MAXB; b++) {
  R.bones.set([1 + b / 100, .17, .24, Math.sin(b), -.17, .88, .09, .07 * b, .12, -.3, 1.02, Math.cos(b)], base + 12 * b);
}
let meshes = 0, vertices = 0;
for (const [name, mesh] of Object.entries(Assets.all)) {
  if (!mesh?.sk || !mesh.cpu) continue;
  check(mesh.poseBounds?.length, name + ' missing bounds');
  const a = { mesh, skin: true, row };
  check(PoseBounds.visible(a, [[1, 0, 0, 10000]]), name);
  const box = PoseBounds.cache.get(a).data;
  // Compare against individual blended positions under independent shears,
  // translations and scales, including vertices only used at one LOD.
  const d = mesh.cpu, pos = new Uint16Array(d.ab), bytes = new Uint8Array(d.ab);
  for (let i = 0; i < d.n; i++) {
    const x = d.lo[0] + d.ext * pos[i * 14] / 65535,
      y = d.lo[1] + d.ext * pos[i * 14 + 1] / 65535,
      z = d.lo[2] + d.ext * pos[i * 14 + 2] / 65535;
    for (let axis = 0; axis < 3; axis++) {
      let p = 0;
      for (let k = i * 28 + 20; k < i * 28 + 24; k++) {
        if (!bytes[k + 4]) continue;
        const m = base + bytes[k] * 12 + axis * 4;
        p += (x * R.bones[m] + y * R.bones[m + 1] + z * R.bones[m + 2] + R.bones[m + 3]) * bytes[k + 4] / 255;
      }
      check(p >= box[axis] && p <= box[axis + 3], name + ' vertex ' + i);
    }
  }
  check(!PoseBounds.visible(a, [[1, 0, 0, -box[3] - 1]]), 'outside left');
  check(!PoseBounds.visible(a, [[-1, 0, 0, box[0] - 1]]), 'outside right');
  check(PoseBounds.visible(a, [[-1, 0, 0, box[0]]]), 'tangent');
  meshes++;
  vertices += d.n;
}
check(meshes >= 6, 'too few skins');
// A 1/255 influence pulls this point past the plane, even with its
// dominant bone entirely outside it.
const d = { sk: 1, st: 28, n: 1, lo: [0, 0, 0], ext: 1, ab: new ArrayBuffer(28) };
const bytes = new Uint8Array(d.ab), mesh = { sk: 1 }, a = { mesh, row, skin: true };
bytes.set([0, 1, 0, 0, 254, 1, 0, 0], 20);
PoseBounds.prepare(mesh, d);
R.bones[base + 3] = -.2;
R.bones[base + 15] = 60;
const visible = actor => PoseBounds.visible(actor, [[1, 0, 0, 0]]);
check(visible(a), 'tiny influence');
R.frame++;
R.bones[base + 15] = -1;
check(!visible(a), 'new pose');
R.rowUsed[row] = 0;
check(visible(a), 'freed row');
R.rowUsed[row] = 1;
check(!visible(a), 'reused bounds');
for (const skip of [{ copies: 2 }, { wnd: { on: 1 } }, { row: -1 }, { row: MAXROW }, { mesh: {} }])
  check(visible({ ...a, ...skip }), 'unsafe cull');
R.frame++;
R.bones[base + 15] = NaN;
check(visible(a), 'invalid pose');
bytes[24] = 253;
PoseBounds.prepare(mesh, d);
check(!mesh.poseBounds && visible(a), 'invalid weights');
bytes[24] = 254;
bytes[21] = MAXB;
PoseBounds.prepare(mesh, d);
check(!mesh.poseBounds && visible(a), 'invalid index');
return { meshes, vertices };
