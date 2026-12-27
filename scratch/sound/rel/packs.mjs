// node packs.mjs URL|FILE [phone]   the released form: does every sound pack arrive, unfold and have the length it should have?
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const {chromium,devices}=createRequire('/tmp/w/')('playwright');
const what=process.argv[2],phone=process.argv[3]==='phone';
const T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'};
let url=what,srv;
if(fs.statSync(what).isDirectory()){srv=http.createServer((q,r)=>{const f=path.join(what,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){console.log('404',q.url);r.writeHead(404).end();return}r.setHeader('Content-Type',T[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));url=`http://127.0.0.1:${srv.address().port}/`}
else url='file://'+path.resolve(what);
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--js-flags=--max-old-space-size=4000']});
const c=await b.newContext(phone?{...devices['iPhone 13 landscape'],defaultBrowserType:undefined}:{viewport:{width:480,height:270}});
const p=await c.newPage();
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()=='error')console.log('error',m.text().slice(0,200))});p.on('requestfailed',r=>console.log('failed',r.url().slice(0,120)));
const t0=Date.now();
await p.goto(url+(url.startsWith('file')?'?manual':'?manual'));
await p.waitForFunction(()=>typeof Snd!=='undefined'&&typeof App!=='undefined',null,{timeout:120000});
const r=await p.evaluate(async()=>{
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 await App.boot();Snd.init();await Snd.ready;Snd.unlock();
 const packs=Object.keys(Snd.ix.packs),out={lean:Snd.lean,rate:Snd.ctx.sampleRate,packs:packs.length,bad:[],takes:0,folded:0,left:0,mb:0};
 for(const p of packs){try{await Snd.need(p);await Snd.need('more_'+p)}catch(e){out.bad.push(p+': '+e.message)}
  if(!Snd.packs[p])out.bad.push(p+' did not arrive')}
 for(const p of packs)for(const n in Snd.ix.packs[p].at){
  let q=Snd.buf[n];out.takes++;
  if(!q&&Snd.folded[n]){out.folded++;try{await Snd.folded[n]()}catch(e){out.bad.push(n+': '+e.message)}q=Snd.buf[n]}
  if(!q||!q.b){if(Snd.lean&&/^more_(core|foe)/.test(p)&&/[369]$/.test(n)){out.left++;continue}out.bad.push(p+'/'+n+' is not there');continue}
  const want=Snd.ix.packs[p].at[n][4]/44100,have=q.b.duration;
  if(Math.abs(have-want)>0.09)out.bad.push(`${n} lasts ${have.toFixed(3)} s and not ${want.toFixed(3)}`);
  let m=0;const x=q.b.getChannelData(0);for(let i=0;i<x.length;i+=3)m=Math.max(m,Math.abs(x[i]));if(!(m>0.01))out.bad.push(n+' is silent');
  if(!(m<8))out.bad.push(n+' is far too loud: '+m);
  delete Snd.buf[n];
 }
 // music and airs
 out.cells=0;
 for(const k in Snd.ix.cells){out.cells++;try{const u=await Snd.bytes(Snd.ix.cells[k].f);if(!(u.length>500))out.bad.push('cell '+k+' has '+u.length+' bytes')}catch(e){out.bad.push('cell '+k+': '+e.message)}}
 out.missed=[...Snd.missed];return out});
console.log((phone?'phone ':'desktop ')+path.basename(what),'took',Math.round((Date.now()-t0)/1000),'s',JSON.stringify({...r,bad:r.bad.length}));console.log(r.bad.slice(0,30).join('\n'));
await b.close();if(srv)srv.close();process.exit(0);
