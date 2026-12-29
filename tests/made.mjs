// far -t 12 "node tests/made.mjs [scene …] [--top 60] [--frames 300] [--lines] [--of file.js] [--json out.json]"
// What a picture leaves behind for the collector, counted: every list, object and function the source makes while a picture is worked out, by the line that makes it.
// Nothing hangs on the engine: V8 also puts numbers into boxes, the phone's engine does not, and both are spared what their compilers prove needless. So this is the most there can be.
// It writes a counter into every such place of a copy of the source (acorn, fetched from npm: so on a remote machine) and plays the scenes of tests/cpu_bench.mjs in node.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1]; };
const top = +opt('top', 60), frames = +opt('frames', 300), of = opt('of', ''), json = opt('json', ''), lines = A.includes('--lines') && A.splice(A.indexOf('--lines'), 1).length, scenes = A.length ? A : ['shoal_walk', 'shoal_fight', 'kelp_fight', 'parish_fight'];
const home = process.cwd(), tmp = '/tmp/made';
if (!fs.existsSync(tmp + '/node_modules/acorn')) { fs.mkdirSync(tmp, { recursive: true }); fs.writeFileSync(tmp + '/package.json', '{}'); execFileSync('npm', ['i', 'acorn', 'acorn-walk'], { cwd: tmp, stdio: 'ignore' }); }
const req = createRequire(tmp + '/x.js'), acorn = req('acorn'), walk = req('acorn-walk');
// a copy of the game with a counter in every place that makes something
const copy = tmp + '/game';
fs.rmSync(copy, { recursive: true, force: true });
fs.mkdirSync(copy);
for (const e of fs.readdirSync(home)) if (e !== 'src' && e !== '.git') fs.symlinkSync(path.join(home, e), path.join(copy, e));
fs.cpSync(home + '/src', copy + '/src', { recursive: true });
fs.unlinkSync(copy + '/tools');
fs.cpSync(home + '/tools', copy + '/tools', { recursive: true });
const sites = [], MAKES = /^(map|filter|slice|concat|flatMap|flat|entries|keys|values|splice|subarray|split|fromEntries|from|assign|sort)$/;
const each = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); e.isDirectory() ? each(f) : /\.js$/.test(e.name) && mark(f); } };
// the little sums whose answer is a new list (vadd, qmul …): what they make is laid at the door of whoever asks them
const SUMS = new Set();
for (const m of fs.readFileSync(home + '/src/core/math.js', 'utf8').matchAll(/^(?:const |  )(\w+) = (?:\([^)]*\)|\w+) => \[/gm)) SUMS.add(m[1]);
for (const k of ['vnorm', 'qfromTo', 'qslerp', 'qbasis', 'qlookY', 'qlookZ', 'qeuler', 'qrot', 'qmul', 'm4pt', 'boneRide', 'limbIK']) SUMS.add(k);
const mark = f => {
  const s = fs.readFileSync(f, 'utf8'), t = acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'script' }), put = [], name = path.relative(copy + '/src', f), lines = [0];
  for (let i = 0; i < s.length; i++) if (s[i] === '\n') lines.push(i + 1);
  const line = p => { let a = 0, b = lines.length; while (b - a > 1) { const m = (a + b) >> 1; lines[m] <= p ? (a = m) : (b = m); } return a + 1; };
  const inside = up => { let k = ''; for (let i = up.length - 1; i > 0 && !k; i--) { const x = up[i], p = up[i - 1]; if (!/Function/.test(x.type)) continue; k = x.id ? x.id.name : p.type === 'MethodDefinition' ? p.key.name : p.type === 'Property' && !p.computed ? p.key.name : p.type === 'VariableDeclarator' && up.slice(0, i - 1).every(q => !/Function/.test(q.type)) ? p.id.name : ''; } return name.replace(/\.js$/, '') + ' ' + (k || '(top)'); };
  const count = (n, kind, up) => { if (!up.some(x => /Function|Method/.test(x.type) && x !== n)) return; const id = sites.length; sites.push([kind, name + ':' + line(n.start), s.slice(n.start, n.end).replace(/\s+/g, ' ').slice(0, 70), inside(up.filter(x => x !== n))]); put.push([n.start, `(MADE__[${id}]++,`, 0], [n.end, ')', 1]); };
  walk.fullAncestor(t, (n, _, up) => {
    const p = up[up.length - 2];
    if (n.type === 'ArrayExpression') count(n, 'list', up);
    else if (n.type === 'ObjectExpression') count(n, 'object', up);
    else if ((n.type === 'ArrowFunctionExpression' || n.type === 'FunctionExpression') && !(p && (p.type === 'MethodDefinition' || (p.type === 'Property' && (p.method || p.kind !== 'init')) || p.type === 'PropertyDefinition'))) count(n, 'function', up);
    else if (n.type === 'NewExpression') count(n, 'new', up);
    else if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && !n.callee.computed && MAKES.test(n.callee.property.name) && !(p && p.type === 'ChainExpression') && !n.optional && !n.callee.optional) count(n, '.' + n.callee.property.name, up);
    else if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && SUMS.has(n.callee.name)) count(n, 'asks', up);
    else if (n.type === 'TemplateLiteral' && n.expressions.length && !(p && p.type === 'TaggedTemplateExpression')) count(n, 'string', up);
  });
  // from the back, and what lies inside another before it
  put.sort((a, b) => b[0] - a[0] || a[2] - b[2] || 0);
  let out = s;
  const by = new Map();
  for (const [at, w, end] of put) { const q = by.get(at) || by.set(at, ['', '']).get(at); end ? (q[0] += w) : (q[1] += w); }
  let r = '', last = 0;
  for (const at of [...by.keys()].sort((a, b) => a - b)) { const [e, b] = by.get(at); r += out.slice(last, at) + e + b; last = at; }
  fs.writeFileSync(f, r + out.slice(last));
};
each(copy + '/src');
fs.writeFileSync(copy + '/src/core/math.js', `const MADE__ = new Float64Array(${sites.length});\n` + fs.readFileSync(copy + '/src/core/math.js', 'utf8'));
fs.writeFileSync(tmp + '/probe.js', '(() => { const a = MADE__.slice(); let n = 0; const f = R.render; R.render = function (p) { n++; return f.call(this, p); }; return () => [n, Array.from(MADE__, (v, i) => v - a[i])]; })()');
const all = {};
for (const sc of scenes) {
  let ran;
  try { ran = execFileSync('node', ['--expose-gc', copy + '/tools/dry.mjs', copy + '/tests/cpu_bench.mjs', '--here', '--seed', '7', sc, '--runs', '1', '--steps', String(frames), '--probe', tmp + '/probe.js'], { cwd: copy, maxBuffer: 1e9 }); } catch (e) { console.log('the scene ' + sc + ' did not run:\n' + String(e.stdout || e).slice(0, 2000)); process.exit(1); }
  const out = ran.toString(), l = out.split('\n').find(x => /^\[\d+,\[/.test(x));
  if (!l) { console.log(out.slice(0, 3000)); process.exit(1); }
  const [n, M] = JSON.parse(l);
  all[sc] = M.map(v => v / n);
}
const sum = k => scenes.map(s => all[s].reduce((a, v, i) => a + ((k ? sites[i][0] === k : sites[i][0] !== 'asks') ? v : 0), 0).toFixed(0)).join(' / ');
console.log(`${scenes.join(' / ')}: ${sum()} things a picture; lists ${sum('list')}, objects ${sum('object')}, functions ${sum('function')}, new ${sum('new')}, strings ${sum('string')}`);
const mean = i => scenes.reduce((a, s) => a + all[s][i], 0) / scenes.length;
// by function: its own and what it asked the sums for
const by = new Map();
for (const [i, q] of sites.entries()) { if (/^core\/math /.test(q[3]) && SUMS.has(q[3].split(' ')[1])) continue; const b = by.get(q[3]) || by.set(q[3], scenes.map(() => 0)).get(q[3]); scenes.forEach((s, k) => (b[k] += all[s][i])); }
console.log('by function:');
for (const [k, b] of [...by].sort((x, y) => y[1].reduce((a, v) => a + v, 0) - x[1].reduce((a, v) => a + v, 0)).slice(0, top)) console.log((b.reduce((a, v) => a + v, 0) / b.length).toFixed(1).padStart(7) + '  ' + b.map(v => v.toFixed(0).padStart(5)).join(' ') + '  ' + k);
if (lines) for (const [i] of sites.map((_, i) => [i, mean(i)]).filter(q => q[1] > 0 && (!of || sites[q[0]][1].startsWith(of) || sites[q[0]][3].endsWith(' ' + of))).sort((a, b) => b[1] - a[1]).slice(0, top)) console.log(mean(i).toFixed(1).padStart(7) + '  ' + scenes.map(s => all[s][i].toFixed(1).padStart(6)).join(' ') + '  ' + sites[i][0].padEnd(9) + sites[i][1].padEnd(30) + sites[i][2]);
if (json) fs.writeFileSync(json, JSON.stringify(Object.fromEntries(scenes.map(s => [s, all[s].reduce((a, v) => a + v, 0)]))));
