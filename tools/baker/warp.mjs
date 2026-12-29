// One more thing that can be done to shapes (sdf.mjs), kept apart from them because every model there is would be baked anew for a change in that file
import { Group } from './sdf.mjs';

// a shape, or a list or group of them, bent or pressed: `back` says where a point p of the finished thing was before, `to` where one from before goes, k is by how much
// lengths shrink at most (so that distances never promise too much), grow by how much they grow. Paint goes with it (see models/caulker)
export function warp(s, back, to, k = 0.5, grow = 1.5) {
  if (Array.isArray(s)) return s.flat(9).filter(Boolean).map(q => warp(q, back, to, k, grow));
  if (s instanceof Group) return new Group(warp(s.list, back, to, k, grow), { k: s.k * k, mk: s.mk * k, op: s.op });
  const e = Object.assign(Object.create(s), { k: s.k * k, mk: s.mk * k, amp: (s.amp || 0) * k }), into = f => (x, y, z) => f(...back([x, y, z])), m = s.around, wrap = q => Object.assign(Object.create(e), { at: into((x, y, z) => q.at(x, y, z) * k) });
  e.at = into((x, y, z) => s.at(x, y, z) * k);
  e.along = into((x, y, z) => s.along(x, y, z));
  e.into = into((x, y, z) => (s.into ? s.into(x, y, z) : [x, y, z]));
  if (s.bump) e.bump = into((x, y, z) => s.bump(x, y, z) * k);
  if (s.paint && s.paint.tone) e.paint = { ...s.paint, tone: into(s.paint.tone) };
  e.around = [...to(m.slice(0, 3)), m[3] * grow];
  e.prune = (x, y, z, R, slack) => {
    const q = into((a, b, d) => s.prune(a, b, d, (R * 2) / k, slack / k))(x, y, z);
    return q === s ? e : q && wrap(q);
  };
  return e;
}
