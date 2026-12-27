// node rec.mjs ROOT scene.js OUT SECS [lean]    the game's real sound, mixed by Chromium's own audio engine, off the clock. OUT.f32 (interleaved), OUT.json
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const {chromium}=createRequire('/tmp/w/')('playwright');
const [base,scene,out,SECS,LEAN]=process.argv.slice(2);const js=fs.readFileSync(scene,'utf8');
const T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(base,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404).end();return}r.setHeader('Content-Type',T[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--max-old-space-size=4000']});
const p=await b.newPage({viewport:{width:320,height:180}});
const chunks=[];await p.exposeFunction('emit',s=>{chunks.push(Buffer.from(s,'base64'))});await p.exposeFunction('tell',s=>console.log(s));
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()=='error'||(m.type()=='warning'&&!/GL Driver|WebGL/.test(m.text())))console.log(m.type(),m.text().slice(0,300))});
await p.goto(`http://127.0.0.1:${srv.address().port}/dev.html?manual`);
const t0=Date.now();
const r=await p.evaluate(`(async()=>{window.FORCE_Q=0;const ENV=${JSON.stringify(process.env)};const wait=ms=>new Promise(r=>setTimeout(r,ms));
${process.env.SEED?`{let s=${+process.env.SEED}>>>0;Math.random=()=>{s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}`:''}
const SR=${+process.env.SR||44100},SECS=${+SECS},NAMES=['L','R','music','ambience','echo','hero','cries','creature','blows','other','wear'],N=NAMES.length;
const ctx=new OfflineAudioContext(N,Math.ceil(SR*SECS/128)*128,SR);
if(${!!LEAN}){const m=window.matchMedia.bind(window);window.matchMedia=q=>/coarse/.test(q)?{matches:true,addEventListener(){},removeEventListener(){}}:m(q)}
const I0=Snd.init;let made=0;Snd.init=function(){if(made++)return;I0.call(this,{ctx});
 const mg=ctx.createChannelMerger(N);ctx.destination.channelCount=N;ctx.destination.channelCountMode='explicit';ctx.destination.channelInterpretation='discrete';mg.channelInterpretation='discrete';mg.connect(ctx.destination);
 this.out.disconnect();const sp=ctx.createChannelSplitter(2);const two=ctx.createGain();two.channelCount=2;two.channelCountMode='explicit';this.out.connect(two);two.connect(sp);sp.connect(mg,0,0);sp.connect(mg,1,1);
 const mono=(from,i)=>{const g=ctx.createGain();g.channelCount=1;g.channelCountMode='explicit';from.connect(g);g.connect(mg,0,i)};
 mono(this.gMus,2);if(this.walls){for(const [w,i] of [[1,3],[2,4]])for(const n of [this.walls[w].past,this.walls[w].f])mono(n,i)}else{mono(this.lpA,3);mono(this.lpW,4)}
 const real=this.sfx;window.taps={};['hero','cries','creature','blows','other','wear'].forEach((k,i)=>{const g=ctx.createGain();g.connect(real);taps[k]=g;const h=ctx.createGain();h.gain.value=.84;g.connect(h);mono(h,5+i)});
};
let pend=0;const D0=Snd.decode,B0=Snd.bytes;Snd.decode=function(...a){pend++;return D0.apply(this,a).finally(()=>pend--)};Snd.bytes=function(...a){pend++;return B0.apply(this,a).finally(()=>pend--)};
const log=[];const PP=Snd.play_;const BL=/^(hit|cut|in[A-Z]|out[A-Z]|bash|nick|tear|bone|crack|drops|parry|sever|cleave|stab|rip|gush|spatter|strike|gouge|dent|ring|met[A-Z]|lay(Wet|Crunch|Iron|Low|Bits|Air)|hurt)/;
const A0=Snd.at;Snd.at=function(n,q,o){const real=this.sfx;if(o&&o.quick){this.sfx=(ENV.DARK?/^blood/:/^wear/).test(n)?taps.wear:taps.creature;log.push([+ctx.currentTime.toFixed(3),'run '+n,'creature',0,0,0])}let h;try{h=A0.call(this,n,q,o)}finally{this.sfx=real}if(o&&o.quick){const s0=h.stop;h.stop=k=>{log.push([+ctx.currentTime.toFixed(3),'end '+n,'creature',0,0,0]);s0.call(h,k)}}return h};
let deep=0;Snd.play_=function(n,o={}){const a=ALIAS[n]||n;const h=G.player&&G.player.pos;const near=o.p&&h?Math.hypot(o.p[0]-h[0],o.p[2]-h[2]):0;const k=ENV.PLANTS&&/^(thru|tread|shy|wake|gust)[A-Z]|Grows$/.test(a)?'cries':BL.test(a)?'blows':CRY.test(a)&&o.p?'cries':!o.p||near<.7?'hero':/^(step|swing)|(Step|Swing|Drag|Creak|Tap)$/.test(a)?'creature':'other';
 const real=this.sfx,own=deep===0||(ENV.PLANTS&&k==='cries');if(own)this.sfx=taps[k];deep++;let r;try{r=PP.call(this,n,o)}finally{deep--;if(own)this.sfx=real}
 if(r)log.push([+(o.at||ctx.currentTime).toFixed(3),a,k,+near.toFixed(1),o.layer?1:0,+[...this.live].pop()?.lv.toFixed(1)]);return r};
await App.boot();App.ready=true;Snd.init();await Snd.ready;Snd.un=true;Snd.muted=true;G.pause=async()=>{};
const step=(n=1,dt=1/60)=>{for(let i=0;i<n;i++)G.update(dt)};
const settle=async()=>{for(let i=0;i<600&&pend>0;i++)await wait(2)};
const EV=[];const mark=s=>EV.push([+ctx.currentTime.toFixed(2),s]);
let frame=null,over=false;const DT=1/60;
// setting out, unheard
const setup=async f=>{await f();await App.follow;await settle()};
const roll=f=>{frame=f;Snd.muted=false;
 const tick=async()=>{const t=ctx.currentTime;try{if(!over){if(frame){const r=frame(t);if(r&&r.then)await r;if(r===false)over=true}App.frame=(App.frame||0)+1;G.update(DT);Snd.update(DT)}}catch(e){tell('ERR '+(e.stack||e).toString().slice(0,600));over=true}
  if(pend>0)await settle();
  if(Math.round(t*60)%600===0){await wait(0);tell(t.toFixed(0)+' s')}
  const at=Math.ceil((t+DT)*SR/128+1e-6)*128/SR;if(at<SECS-.01)ctx.suspend(at).then(tick);ctx.resume()};
 ctx.suspend(0).then(tick);return ctx.startRendering()};
const res={};const buf=await(async()=>{${js}\n})();
const st=buf.length;const ch=[];for(let c=0;c<N;c++)ch.push(buf.getChannelData(c));
const B=65536;for(let i=0;i<st;i+=B){const n=Math.min(B,st-i),f=new Float32Array(n*N);for(let c=0;c<N;c++){const x=ch[c];for(let k=0;k<n;k++)f[k*N+c]=x[i+k]}const u=new Uint8Array(f.buffer);let s='';for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode(...u.subarray(k,k+32768));await emit(btoa(s))}
return {names:NAMES,sr:SR,log,ev:EV,res,missed:[...Snd.missed]}})()`);
fs.writeFileSync(out+'.f32',Buffer.concat(chunks));fs.writeFileSync(out+'.json',JSON.stringify(r));console.log('took',Math.round((Date.now()-t0)/1000),'s; events',r.log.length,'missed',r.missed.join(),JSON.stringify(r.res));
await b.close();srv.close();process.exit(0);
