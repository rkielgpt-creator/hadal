import {boot,HELP} from './boot.mjs';const g=await boot({w:640,h:480,q:2});await g.page.evaluate(HELP);
console.log(JSON.stringify(await g.page.evaluate(async()=>{const f=await stage('chorister');stepFrame(30);const o={};const p=G.player;
 for(let i=0;i<3;i++){GoreHero.hit(p,{foe:f,p:vadd(p.pos,[0.05*i,1.2-.2*i,.2]),dir:[0,0,-1],dmg:30,heavy:true,kind:i==2?'crush':'cut'});stepFrame(20)}
 const hf=GoreHero.f;o.w=hf&&hf.hides?hf.hides.flatMap(h=>h.w.filter(w=>w.on).map(w=>w.kind+':'+w.matter+':'+(w.L*100|0))):null;
 o.items=Tissue.items.filter(x=>x.on).map(x=>x.kind+x.site.matter).join(',');
 const b=hf.hides[0].w.find(w=>w.on);if(b){G.cine={t:0,d:1e9,f:()=>{const q=b.world([0,0,0]),n=b.h.turnWorld(b.bone,b.nn);const m=vnorm([n[0],.2,n[2]]);return{p:vmad(q,m,.5),l:q.slice(),f:.5,dof:0}}};stepFrame(30)}
 return o})));await g.shot('o/hero');await g.close();
