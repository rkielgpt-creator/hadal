// top-level names are shared by every script of the game: finds any declared twice
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process';
const H = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'); execFileSync('python3', [H + '/tools/manifest.py']); const at = {}; let bad = 0;
for (const s of JSON.parse(fs.readFileSync(H + '/src/manifest.json', 'utf8')).scripts) {
  const t = fs.readFileSync(`${H}/src/${s}.js`, 'utf8').replace(/`(?:\\[\s\S]|[^`\\])*`/g, '``').replace(/\/\*[\s\S]*?\*\//g, '').replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''").replace(/\/\/[^\n]*/g, ''); let depth = 0, out = ''; for (const ch of t) { if ('({['.includes(ch)) { depth++; out += depth === 1 ? '#' : ''; } else if (')}]'.includes(ch)) depth--; else if (!depth) out += ch; }
  for (const m of out.matchAll(/(?:^|[;\n}#])\s*(?:async\s+)?(const|let|class|function\*?)\s+([^;]*?)(?=;|\n\s*(?:const|let|class|function|async)\b|$)/g)) { const names = m[1] === 'const' || m[1] === 'let' ? m[2].split(',').map(x => x.trim().split(/[\s=#]/)[0]) : [m[2].trim().split(/[\s#(]/)[0]]; for (const n of names) if (/^[A-Za-z_$][\w$]*$/.test(n)) { if (at[n] && at[n] !== s) { console.log(`"${n}" in ${at[n]} and ${s}`); bad++; } at[n] = s; } }
}
console.log(bad ? bad + ' clashes' : 'no clashes in ' + Object.keys(at).length + ' names'); process.exit(bad ? 1 : 0);
