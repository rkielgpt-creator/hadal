// node tools/twins.mjs shoal:6 kelp:12 --with tools/tests/part.js     (and tools/tests/part_jump.js: does the picture jump when the size changes?)
// The picture at half its points (R.scale), beside the whole one; and it fails where a program is given a drawn picture under a name whose reads are not led to the part of it.
// every sampler that is given one of the drawn pictures must be one whose reads go to the part of it (Part in core/render.js)
const parts = new Set([R.main.c, R.main.d, R.lit_.c, R.occ.c]), ok = { uZ: 1, uSc: 1, uScn: 1 }, mine = { comp: { uC: 1, uO: 1 }, tsr: { uC: 1 } }, bad = {}, seen = {};
const set = Program.prototype.set;
Program.prototype.set = function (k, v) { if (parts.has(v)) { seen[this.name + '.' + k] = 1; if (!ok[k] && !(mine[this.name] || {})[k]) bad[this.name + '.' + k] = 1; } return set.apply(this, arguments); };
R.scale(0.5);
return () => { Program.prototype.set = set; R.scale(1); const l = Object.keys(bad); console.error(l.length ? 'READ WHOLE: ' + l.join(' ') : 'note: parts read by ' + Object.keys(seen).join(' ') + '; drawn ' + R.main.w + 'x' + R.main.h + ' of ' + R.dw + 'x' + R.dh + ', shown ' + R.comp.w + 'x' + R.comp.h); };
