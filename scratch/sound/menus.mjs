// what each step through the menus sounds like, in a real browser
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const {chromium,devices}=createRequire('/tmp/w/')('playwright');
const base='/home/user/hadal',phone=process.argv[2]==='phone';
const T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(base,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404).end();return}r.setHeader('Content-Type',T[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext(phone?{...devices['iPhone 13 landscape'],defaultBrowserType:undefined}:{viewport:{width:900,height:560}});
const p=await c.newPage();
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()=='error')console.log('error',m.text().slice(0,200))});
await p.goto(`http://127.0.0.1:${srv.address().port}/dev.html`);
await p.waitForFunction(()=>typeof G!=='undefined'&&G.mode==='title'&&document.querySelector('#title')&&!document.querySelector('#title').classList.contains('off'),null,{timeout:80000}).catch(async e=>{console.log('STUCK',await p.evaluate(()=>[typeof G!=='undefined'&&G.mode,document.body.className,document.body.innerText.slice(0,300)].join(' | ')));process.exit(1)});
await p.evaluate(()=>{window.LOG=[];const P=Snd.play_;Snd.play_=function(n,o){const r=P.call(this,n,o);if(Snd.UI[ALIAS[n]||n])LOG.push(n+(o&&o.r?'@'+o.r.toFixed(2):'')+(r?'':' (not heard)'));return r}});
const said=async w=>{await p.waitForTimeout(260);console.log(w.padEnd(34),(await p.evaluate(()=>LOG.splice(0))).join(', '))};
const click=async(sel,w)=>{const l=p.locator(sel).first();if(!(await l.count())){console.log('   no',sel);return}phone?await l.tap():await l.click();await said(w||sel)};
await p.evaluate(()=>Snd.unlock());await p.waitForTimeout(1500);await said('title');
if(!phone){await p.mouse.move(450,300);for(const s of ['#go','#fresh','#sets'])await p.hover(s).catch(()=>{});await said('mouse over three buttons')}
await click('#sets','settings');
await click('.scr.set .lamp','a switch');await click('.scr.set .lamp','the same again');
await click('.scr.set .pick button:last-child','a choice');
await p.evaluate(async()=>{const i=document.querySelector('.scr.set input[type=range]');for(let k=0;k<=10;k++){i.value=+i.min+(i.max-i.min)*k/10;i.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,30))}});await said('a slider, pulled across in 0.3 s');
if(!phone){await click('.scr.set .keyset button','a key');await p.keyboard.press('KeyL');await said('… is now L')}
if(!phone){for(let i=0;i<4;i++)await p.keyboard.press('ArrowDown');await said('four times down')}
await click('.scr.set .back','back');
await click('#go','go');
if(await p.locator('.scr.meet').count()){await click('.scr.meet .pick button','sound on');await click('.scr.meet .go','begin')}
await p.waitForTimeout(phone?4000:3000);
await p.evaluate(()=>{if(G.cine&&G.skipCine)G.skipCine()});await p.waitForTimeout(800);
console.log('mode',await p.evaluate(()=>G.mode+' cut '+G.cut+' cine '+!!G.cine));
await p.evaluate(()=>{G.cut=false;G.cine=null;UI.pause(true)});await said('pause');
await click('.scr.held .hang button:nth-child(1)','the chart');await p.waitForTimeout(700);await click('.scr.charted .back','back from the chart');
await click('.scr.held .hang button:nth-child(2)','the book');await click('.scr.booked .nxt','next page');await click('.scr.booked .back','back from the book');if(await p.locator('.scr.booked:not(.out)').count())await click('.scr.booked .back','and out of it');
await click('.scr.held .hang button:last-child','return to title');await click('.card .alt','cancel');
await click('.scr.held .go','resume');
await b.close();srv.close();
