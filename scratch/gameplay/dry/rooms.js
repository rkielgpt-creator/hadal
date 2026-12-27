// which rooms a region is made of, with their kinds
await go(ENV.R || 'shoal');
const N = [...World.realm.nodes.values ? World.realm.nodes.values() : World.realm.nodes];
say(N.length, 'rooms');
for (const n of N.slice(0, 60)) say(n.id, n.tpl, n.kind, 'way', JSON.stringify(n.way), 'r', (n.r || 0).toFixed(1), 'foes', (n.foes || []).length);
