// node w.mjs <tag> <scenario.js> [w=800] [h=600] [q=2]   runs a scenario file in the page; it calls shot(name) to save pictures; a montage <tag>.jpg is made
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,tag='w',scn='s_cut.js',W='800',H='600',q='2',tile='3']=process.argv;
const g=await boot({w:+W,h:+H,q:+q});await g.page.evaluate(LIB);const names=[];
await g.page.exposeFunction('saveShot',(n,u)=>{const f=`/tmp/r_impact/o/${tag}_${n}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));names.push(f)});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await g.page.evaluate(()=>{window.shot=async(n,k=1)=>{await saveShot(n,snap(k))};R.noTaa=true});
await g.page.evaluate(([a,o])=>{window.ARG=a;window.OPT=o},[process.env.ARG||null,JSON.parse(process.env.OPT||'{}')]);
const src=fs.readFileSync(scn,'utf8');
try{await g.page.evaluate(`(async()=>{${src}\n})()`)}catch(e){console.log('SCENARIO ERR',String(e).slice(0,1500))}
if(names.length>1)execSync(`montage ${names.join(' ')} -tile ${tile}x -geometry ${Math.round(+W*.8)}x${Math.round(+H*.8)}+3+3 /tmp/r_impact/o/${tag}.jpg`);
await g.close();
