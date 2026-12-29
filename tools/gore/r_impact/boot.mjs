import { createRequire } from 'node:module';import fs from 'node:fs';import http from 'node:http';import path from 'node:path';
const { chromium } = createRequire('/home/user/hadal/tests/x.js')('playwright');
const base=process.env.BASE||'/home/user/wt/impact';
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'};
export async function boot({w=640,h=360,q=2}={}){
const server=http.createServer((req,res)=>{const f=path.resolve(base,'.'+new URL(req.url,'http://x').pathname);if(!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return}res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const page=await b.newPage({viewport:{width:w,height:h}});
page.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').slice(0,400)));
page.on('console',m=>{if(m.type()==='error'||/INVALID/.test(m.text()))console.log('CON',m.text().slice(0,600))});
await page.addInitScript(()=>{let s=351;window.resetSeed=(v)=>{s=(v&&v!==1)?v*7919+351:351};Math.random=()=>{let x=s=s+0x6D2B79F5|0;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296}});
await page.goto(`http://127.0.0.1:${server.address().port}/dev.html?manual`);
await page.evaluate(async q=>{window.FORCE_Q=q;Opt.v.q=q;Opt.v.shake=0;Snd.init=()=>{};await App.boot();G.pause=async()=>{};window.stepFrame=n=>{for(let i=0;i<n;i++)G.update(1/60)};
 UI.start(true,0,112);stepFrame(525);await App.follow;},q);
return {page,close:async()=>{await b.close();server.close()},shot:async n=>{const u=await page.evaluate(()=>{R.render(G.focus||G.player.pos);return App.cv.toDataURL('image/jpeg',.92)});fs.writeFileSync('/tmp/r_impact/o/'+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))}};
}
export const HELP=()=>{
 window.stage=async(id,x=0,z=30,o={})=>{ // clear, stand one creature ahead of hero
  G.clearFoes();const sp=G.spawnFoe(id,{x,z:z+(o.gap||1.5),yaw:Math.PI,...o});await sp.ready;const f=sp.foe;G.put({p:[x,0,z],yaw:0});G.player.maxHp=G.player.hp=9999;window.F=f;return f};
 window.cam=(p,l,f=.5)=>{G.cine={t:0,d:1e9,f:()=>({p,l,f})};};
 window.on=(f,a,d,h,lh,fv=.5)=>{G.cine={t:0,d:1e9,f:()=>{const q=f.pos,y=a;return{p:[q[0]+Math.sin(y)*d,q[1]+h,q[2]+Math.cos(y)*d],l:[q[0],q[1]+lh,q[2]],f:fv}}}};
};
