// node roe.mjs <tag> [tier=2] : a few strings of eggs, in the air close by, and lying
import {boot} from './boot.mjs';import {LIB} from './lib.mjs';import fs from 'fs';import {execSync} from 'child_process';
const [,,tag='ro',q='2']=process.argv;const E=process.env;const W=+(E.W||800),H=+(E.H||600);
const g=await boot({w:W,h:H,q:+q});await g.page.evaluate(LIB);const ev=(f,a)=>g.page.evaluate(f,a);
await g.page.exposeFunction('saveShot',(n,u)=>{fs.writeFileSync(`/tmp/r_impact/o/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))});
await g.page.exposeFunction('say',(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x))));
await ev(async([tag,lamp])=>{R.noTaa=true;G.clearFoes();G.cine=null;resetSeed(4);const X=-1.3,Z=30;G.put({p:[X,0,Z-3],yaw:0});for(let k=0;k<40;k++)G.update(1/60);
 const y=World.height(X,Z),k=Spill.id('brine');STUDIO=lamp;
 say('known',await warm(X,Z),'lies',Lying.at(X,Z).toFixed(3),'over',World.height(X,Z).toFixed(3));for(let i=0;i<4;i++)Spill.eggs(k,[X-.15+.1*i,y+1.1,Z],[.3,.1,.2],1.2,3+i);for(let i=0;i<9;i++)G.update(1/60);
 const eg=(on)=>{const l=[];for(let i=0;i<Spill.n;i++)if(Beads.t[i]>0&&Beads.f[i]&4&&(!on||Lying.at(Beads.x[i],Beads.z[i])>World.height(Beads.x[i],Beads.z[i])+.02))l.push([Beads.x[i],Beads.y[i],Beads.z[i]]);let best=null,bn=-1;for(const p of l){const m=l.filter(q=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<.09);if(m.length>bn){bn=m.length;best=m}}const c=[0,0,0];for(const p of best)for(let k=0;k<3;k++)c[k]+=p[k]/best.length;return[c,bn,l.length]};
 let [c,bn,al]=eg();say('air: together',bn,'of',al,c.map(v=>+v.toFixed(2)));camAt([c[0]+.05,c[1]+.08,c[2]-.4],c,.3);await saveShot(tag+'_0',snap(1));
 for(let i=0;i<110;i++)G.update(1/60);[c,bn,al]=eg(1);say('floor: together',bn,'of',al,c.map(v=>+v.toFixed(2)),'height',World.height(c[0],c[2]).toFixed(3),'stone',Lying.at(c[0],c[2]).toFixed(3));
 camAt([c[0]+.03,c[1]+.28,c[2]-.28],c,.2);await saveShot(tag+'_1',snap(1));camAt([c[0]+.05,c[1]+.9,c[2]-1.2],c,.6);await saveShot(tag+'_2',snap(1));camAt([c[0]+.03,c[1]+.12,c[2]-.36],c,.2);await saveShot(tag+'_3',snap(1));STUDIO=0;
},[tag,+(E.LAMP||.7)]);
execSync(`cd /tmp/r_impact/o && montage ${tag}_0.jpg ${tag}_1.jpg ${tag}_2.jpg ${tag}_3.jpg -tile 2x -geometry 800x+3+3 ${tag}.jpg`);
await g.close();
