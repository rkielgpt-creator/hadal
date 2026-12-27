// node shot.mjs script.js outdir [tier] [w] [h]
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [,,script,out,tier='2',w='960',h='540']=process.argv;fs.mkdirSync(out,{recursive:true});
const port=process.env.PORT||8011,page0=process.env.PAGE||'dev.html';
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('pageerror',e=>console.log('PAGEERR',e.message));
p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,60000))});
await p.addInitScript(()=>{let seed=351;window.resetSeed=()=>{seed=351};Math.random=()=>{let x=seed=seed+0x6D2B79F5|0;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296}});
await p.exposeFunction('save',(n,u)=>{fs.writeFileSync(`${out}/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'));});
const t0=Date.now();
await p.goto(`http://127.0.0.1:${port}/${page0}?manual`);
await p.evaluate(async t=>{window.FORCE_Q=t;Opt.v.q=t;Opt.v.shake=0;Snd.init=()=>{};await App.boot();G.pause=async()=>{};
 window.step=n=>{for(let i=0;i<n;i++)G.update(1/60)};
 window.wait=ms=>new Promise(r=>setTimeout(r,ms));
 // several renders so TAA settles
 window.shot=async(n,k=6)=>{for(let i=0;i<k;i++){G.update(1/60);R.render(G.focus||G.player.pos)}gl.finish();await save(n,App.cv.toDataURL('image/jpeg',.92));const e=gl.getError();if(e)console.error('GL error '+e+' at '+n)};
 window.settle=async(n=3)=>{for(let i=0;i<n*4;i++){step(15);await wait(60);}await Assets.idle()};
},+tier);
console.log('boot',Date.now()-t0);
await p.evaluate(fs.readFileSync(script,'utf8'));
console.log('done',Date.now()-t0);await b.close();
