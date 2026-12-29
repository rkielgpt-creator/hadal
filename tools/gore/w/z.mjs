import {boot,HELP} from './boot.mjs';import {execSync} from 'child_process';
const tag=process.argv[2];const g=await boot({w:800,h:450});await g.page.evaluate(HELP);const ev=(f,a)=>g.page.evaluate(f,a);const names=[];
await ev(()=>{G.clearFoes();G.put({p:[0,0,28],yaw:0});stepFrame(20);window.P0=[0,1.4,30];G.put({p:[.5,0,29.2],yaw:0});cam([-1.35,1.45,28.9],[0,1.4,29.75],.75);stepFrame(2)});
for(const b of ['blood','brine','tar'])for(const n of [3,6,9]){await ev(([b,n])=>{if(n==3){Beads.t.fill(0);Spill.sheets.length=0;FX.list.length=0;const d=vnorm([.1,.35,-.9]);Spill.burst(P0,d,{blood:b,amount:1.3,speed:3.6});Spill.sheet(P0,d,SPILLS[b],1.6);}stepFrame(n)},[b,n]);await g.shot(tag+b+n);names.push(tag+b+n)}
await ev(()=>{G.put({p:[0,0,31.6],yaw:3.1});Beads.t.fill(0);['blood','brine','tar'].forEach((b,i)=>Stains.pool(-1+i,30,.45,SPILLS[b],3));cam([0,1.7,27.9],[0,0,30],.8);stepFrame(260)});await g.shot(tag+'pool');names.push(tag+'pool');
execSync(`montage ${names.map(n=>n+'.jpg').join(' ')} -tile 3x -geometry 640x360+3+3 ${tag}.jpg`);await g.close();
