import { Group, ball, box, limb } from '/home/user/hadal/tools/baker/sdf.mjs';
import { make } from '/home/user/hadal/tools/baker/mesh.mjs';
import * as F from '/home/user/hadal/tools/baker/models/ebb/frame.mjs';
const list = [F.OAK(1), F.RAW(2), F.LIME(3), F.FLESH(4), F.FLESH(5, { gone: 0.5, red: 0.7 }), F.GOLD(6), F.BLUE(7), F.IRON(8), F.PITCH(9), F.WAX(10), F.VELVET(11)];
export default () => make(new Group([
  ...list.map((paint, i) => limb([i * 0.36 - 1.8, 0.05, 0], [i * 0.36 - 1.8, 1.1, 0], [[0, 0.13], [0.45, 0.15, 0.12], [0.75, 0.1], [1, 0.13]], { k: 0.001, paint, bone: 0 })),
  box([0, 1.75, 0], [1.9, 0.45, 0.04], 0.02, { k: 0.001, paint: F.stars(F.BLUE(12), (x, y) => [x, y], { each: 0.2, r: 0.06 }), bone: 0 }),
]), { h: 0.012, tris: 9000, hue: 0 });
