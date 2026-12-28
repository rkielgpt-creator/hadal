// ───────────────────────── the other end: listens in the worker, builds, and hands everything over without copying ─────────────────────────
function genServe(port) {
  const realms = new Map(),
    // random numbers from the browser would make a different world every time
    chance = Math.random;
  port.onmessage = e => {
    const m = e.data;
    try {
      if (m.op === 'realm') {
        if (m.sizes) {
          MESH_BOX = m.sizes;
          KIT.cache = {};
        }
        const M = m.v === 2 ? new Country(m.id, m.seed, { v: 2, seed: m.seed, slots: m.slots, lay: m.lay, forms: [] }) : new Realm(m.id, m.seed, { slots: m.slots, nodes: [] });
        if (m.lone) M.def = { ...M.def, base: null, fork: 0 };
        M.baseField = m.base;
        realms.set(m.key, M);
      } else if (m.op === 'nodes') realms.get(m.key).adopt(m.forms ? m : m.nodes);
      else if (m.op === 'forget') realms.delete(m.key);
      else if (m.op === 'build') {
        Math.random = () => {
          throw new Error('Math.random in a room: use c.rnd()');
        };
        const r = runAll(buildNode(realms.get(m.key), m.id));
        delete r.lat;
        delete r.puts;
        const move = [r.terr.ab, r.terr.ix.buffer];
        if (r.growth) move.push(r.growth.data, r.growth.cells.buffer);
        for (const g of r.inst) move.push(g.data.buffer);
        if (r.decks) for (const m of [...r.decks.meshes, ...r.decks.lifts.map(l => l.mesh)]) if (m) move.push(m.ab, m.ix.buffer, ...(m.ix2 ? [m.ix2.buffer] : []));
        for (const g of r.grids) {
          move.push(g.h.buffer, g.w.buffer);
          if (g.p) move.push(g.p.buffer);
        }
        port.postMessage({ n: m.n, r }, move);
      } else if (m.op === 'far') {
        const r = runAll(farLand(realms.get(m.key), m.cell));
        port.postMessage({ n: m.n, r }, [r.ab, r.ix.buffer, r.own.buffer]);
      } else if (m.op === 'air') {
        const r = runAll(skyVolume(m.cx, m.cz, m.top, m.posts, m.y0, m.plates));
        port.postMessage({ n: m.n, r }, [r.data.buffer]);
      }
    } catch (err) {
      if (m.n) port.postMessage({ n: m.n, err: String((err && err.stack) || err).slice(0, 600) });
    } finally {
      Math.random = chance;
    }
  };
  port.postMessage({ ready: 1, bad: typeof BAD === 'undefined' ? [] : BAD });
}
