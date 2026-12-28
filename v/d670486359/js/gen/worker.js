// ───────────────────────── the other end: listens in the worker, builds, and hands everything over without copying ─────────────────────────
// the land of a region's hand-made part, as a plain question; null without one
function baseGround(realm) {
  const n = realm.nodes[0];
  if (!n || n.kind !== 'base' || !realm.baseField) return null;
  const s = realm.baseSite || (realm.baseSite = new BaseSite(realm, n));
  return (x, z) => (lockAt(n, hullD(n.hull, x, z), x, z) >= 1 ? s.base(x, z) : NaN);
}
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
        const M = new Realm(m.id, m.seed, { slots: m.slots, nodes: [] });
        if (m.lone) M.def = { ...M.def, base: null, fork: 0 };
        M.baseField = m.base;
        realms.set(m.key, M);
      } else if (m.op === 'nodes') realms.get(m.key).adopt(m.nodes);
      else if (m.op === 'forget') realms.delete(m.key);
      else if (m.op === 'build') {
        Math.random = () => {
          throw new Error('Math.random in a room: use c.rnd()');
        };
        const r = runAll(buildNode(realms.get(m.key), m.id));
        delete r.lat;
        delete r.puts;
        const move = [r.terr.ab, r.terr.ix.buffer];
        for (const g of r.inst) move.push(g.data.buffer);
        for (const g of r.grids) {
          move.push(g.h.buffer, g.w.buffer);
          if (g.p) move.push(g.p.buffer);
        }
        port.postMessage({ n: m.n, r }, move);
      } else if (m.op === 'air') {
        const r = runAll(skyVolume(m.cx, m.cz, m.squares, m.posts, baseGround(realms.get(m.key))));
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
